# 움직이는 일러스트(12/16) 화면 시험: WebGL 로 30장(기본 15 + 각성 15)이 그려지고, 움직이고, 얼굴은 안 움직이고, 원래 그림과 크게 다르지 않은지. 겉화면·객잔 인물 칸·컷인·끄기 설정.
import sys,os,json,base64
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1] if len(sys.argv)>1 else '/tmp/lv_'
bad=[]
def ok(c,s):
    print(('  ✓ ' if c else '  ✗ ')+s)
    if not c:bad.append(s)
JS_MEASURE="""(id=>{const im=IM['il_'+id],w=im.naturalWidth,h=im.naturalHeight,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const grab=src=>{const c=mk(),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0);return g.getImageData(0,0,w,h).data};
  const o=grab(im),A=liveIl(id,{t:.6}),isCv=A===LV.cv,a=grab(A),b=grab(liveIl(id,{t:2.1}));
  const f=ILM[id].face,k=w/640;let dAB=0,dO=0,dF=0,nF=0,mx=0;
  for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const i=(y*w+x)*4,d=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);dAB+=d;dO+=Math.abs(a[i]-o[i])+Math.abs(a[i+1]-o[i+1])+Math.abs(a[i+2]-o[i+2]);
    if(x>(f[0]+f[2]*.25)*k&&x<(f[0]+f[2]*.75)*k&&y>(f[1]+f[3]*.3)*k&&y<(f[1]+f[3]*.8)*k){dF+=d;nF++}}
  const n=(w/2)*(h/2)*3;return {isCv,move:dAB/n,off:dO/n,face:dF/(nF*3||1),w,h}})"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
    errs=[];pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_FILE_NOT_FOUND' not in m.text else None);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+D+'/rogue.html');pg.wait_for_timeout(2500)
    ok(pg.evaluate("lvInit()&&!LV.bad"),'WebGL 준비')
    ids=pg.evaluate("RG15");ok(len(ids)==15,'15명')
    ok(pg.evaluate("RG15.every(id=>IM['lv_'+id]&&IM['lva_'+id])"),'움직임 지도 30장이 들어 있다')
    ok(pg.evaluate("!!document.querySelector('#tCh canvas.lvc')"),'겉화면 인물 그림에 캔버스가 얹혔다');pg.screenshot(path=out+'1_title.png')
    res={}
    for mode in ('b','a'):
        for id in ids:
            r=pg.evaluate("(id=>{%s;const r=(%s)(id);r.awk=!!AWK[id];return r})('%s')"%("awkSet(id,true)" if mode=='a' else "awkSet(id,false)",JS_MEASURE,id));res[mode+'_'+id]=r
            good=r['awk']==(mode=='a') and r['isCv'] and r['move']>.15 and r['off']<25 and r['face']<1.2
            ok(good,'%s %-13s 움직임 %.2f · 원본과 차이 %.2f · 얼굴 %.2f'%('각성' if mode=='a' else '기본',id,r['move'],r['off'],r['face']))
            if id in ('maeseolhwa','blood5','ice5'):
                d=pg.evaluate("(id=>{%s;const s=liveIl(id,{t:1.3}),c=document.createElement('canvas');c.width=320;c.height=480;c.getContext('2d').drawImage(s,0,0,320,480);return c.toDataURL('image/jpeg',.85)})('%s')"%("awkSet(id,true)" if mode=='a' else "awkSet(id,false)",id))
                open(out+'f_%s_%s.jpg'%(mode,id),'wb').write(base64.b64decode(d.split(',')[1]))
    pg.evaluate("RG15.forEach(id=>awkSet(id,false))");pg.click('#go');pg.wait_for_timeout(900)
    if pg.evaluate("!!document.getElementById('pNews')&&document.getElementById('pNews').classList.contains('on')"):pg.click('#newsX');pg.wait_for_timeout(200)
    pg.evaluate("(()=>{const s=__W.map.spots.find(q=>q.k==='inn');__W.pl.x=s.x-10;__W.pl.y=s.y+12})()");pg.wait_for_timeout(500);pg.screenshot(path=out+'1_town.png');pg.evaluate("document.getElementById('rgUse').click()");pg.wait_for_timeout(500)
    pg.click('#pRgHubB [data-t="go"]');pg.wait_for_timeout(300)
    ok(pg.evaluate("!!document.querySelector('.rghero canvas.lvc')"),'객잔 인물 큰 그림에 캔버스가 있다')
    px=lambda:pg.evaluate("(()=>{const c=document.querySelector('.rghero canvas.lvc'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0;for(let i=0;i<d.length;i+=97)s+=d[i];return s})()")
    a=px();pg.screenshot(path=out+'2_hero_a.png');pg.wait_for_timeout(700);b2=px();pg.screenshot(path=out+'2_hero_b.png')
    ok(a>0 and a!=b2,'객잔 인물 그림이 그려지고 시간이 지나면 달라진다')
    pg.evaluate("setLv('off')");pg.wait_for_timeout(200);ok(pg.evaluate("getComputedStyle(document.querySelector('.rghero canvas.lvc')).visibility")=='hidden' and pg.evaluate("liveIl(RG15[0])===IM['il_'+RG15[0]]"),'끄면 원래 그림으로 돌아간다')
    pg.screenshot(path=out+'3_off.png');pg.evaluate("setLv('on')");pg.wait_for_timeout(200)
    ok(pg.evaluate("localStorage.getItem('gf_lv')")=='on' and pg.evaluate("document.querySelectorAll('#lvBox button').length")==2,'설정 단추')
    ok(not errs,'콘솔 오류 없음 '+('; '.join(errs)[:300]))
    b.close()
print('실패 %d'%len(bad));sys.exit(1 if bad else 0)
