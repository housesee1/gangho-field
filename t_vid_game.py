import sys,time
from playwright.sync_api import sync_playwright
bad=[]
def ok(c,s):
    print(('  ✓ ' if c else '  ✗ ')+s)
    if not c:bad.append(s)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True);pg=c.new_page();errs=[];reqs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('request',lambda r:reqs.append(r.url) if r.url.endswith('.mp4') else None)
    pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.click('#go');pg.wait_for_timeout(900)
    if pg.evaluate("document.getElementById('pNews').classList.contains('on')"):pg.click('#newsX');pg.wait_for_timeout(200)
    def pull(cid,tag):
        pg.evaluate("show(null);paused=true;window.__gdone=0;gachaShow([{t:'char',id:'%s',star:5,res:'new'}],()=>{window.__gdone=1})"%cid)
        seen=set();vinfo=None
        for i in range(120):
            ph=pg.evaluate("GA&&GA.ph");seen.add(ph)
            if ph=='cvideo' and vinfo is None:
                pg.wait_for_timeout(1500);vinfo=pg.evaluate("(()=>{const v=document.getElementById('gvid');return {t:v.currentTime,paused:v.paused,w:v.videoWidth,h:v.videoHeight,muted:v.muted,vol:v.volume,fit:v.style.objectFit,blob:v.src.startsWith('blob:'),disp:v.style.display}})()");pg.screenshot(path='/home/claude/chk/s15/vid_%s.png'%tag)
            if ph=='reveal' and 'cvideo' in seen:pg.wait_for_timeout(900);pg.screenshot(path='/home/claude/chk/s15/vid_%s_reveal.png'%tag);break
            if ph in('intro','video','wait') :pg.mouse.click(195,300)
            if ph=='line' and pg.evaluate("GA.lt")>.5:pg.mouse.click(195,300)
            pg.wait_for_timeout(250)
        for i in range(10):
            if pg.evaluate("window.__gdone===1"):break
            pg.mouse.click(195,300);pg.wait_for_timeout(400)
        pg.evaluate("paused=false;show(null)");return seen,vinfo
    seen,vi=pull('ice5','a');print('   phases',seen,vi)
    ok('cvideo' in seen and vi and vi['t']>0.5 and not vi['paused'] and vi['w']==1188,'영상이 실제로 재생된다');ok(vi and vi['fit']=='contain' and not vi['muted'] and abs(vi['vol']-.7)<.01 and vi['blob'],'화면 맞춤·소리(효과음 음량)·미리 받은 것으로 재생')
    n1=len([u for u in reqs if 'char_ice5' in u]);ck=pg.evaluate("caches.open('gf-vid-2').then(c=>c.keys()).then(k=>k.map(r=>r.url.split('/').pop()))");ok('char_ice5.mp4' in ck,'받은 영상이 기기에 남는다 '+str(ck))
    pg.reload();pg.wait_for_timeout(1500);pg.click('#go');pg.wait_for_timeout(900)
    reqs.clear();seen,vi=pull('ice5','b');n2=len([u for u in reqs if 'char_ice5' in u and 'blob:' not in u]);ok('cvideo' in seen and vi and vi['t']>0.5,'다시 열고 또 뽑아도 재생된다');ok(n2==0,'두 번째는 서버에서 다시 받지 않는다 (요청 %d)'%n2)
    ok(not errs,'오류 없음 '+str(errs[:2]));b.close()
print('영상 붙이기 시험 실패 %d'%len(bad) if bad else '영상 붙이기 시험 모두 통과')
