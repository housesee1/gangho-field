# 3기 15명: 화면에서 기술·궁극기를 한 번씩 써 보고(그리기 오류 잡기) 장면을 /tmp/n3_*.png 로 남긴다
import os
from PIL import Image
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True)
    errs=[];pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+D+'/field.html');pg.wait_for_timeout(2500);pg.click('#go');pg.wait_for_timeout(400)
    ids=pg.evaluate('NEW3_IDS');print('3기',len(ids),'명 | 숨김:',pg.evaluate('NEW3_IDS.every(i=>!CHAR_IDS.includes(i))') if not pg.evaluate('NEW3_LIVE') else '공개됨')
    pg.evaluate("NEW3_IDS.forEach(id=>{if(!__W.own[id])__W.own[id]=mkMember(id,{lv:30})})")
    sk=[];ul=[]
    for cid in ids:
        pg.evaluate("(id)=>{setTeam(__W,[id]);const m=__W.party[0];m.lv=30;calcStats(m);m.hp=m.max;m.qi=100;m.skCd=0;const p=__W.pl;p.x=16*16+8;p.y=30*16;__W.foes.forEach(f=>{if(!f.dead&&f.k==='wolf'){f.hp=f.max*9;f.max=f.hp;f.aggro=true}});__I.skill=true}",cid)
        pg.keyboard.down('j');pg.wait_for_timeout(330);pg.screenshot(path='/tmp/n3s_%s.png'%cid);sk.append(cid);pg.wait_for_timeout(350)
        pg.evaluate("(()=>{const p=__W.pl;p.st='idle';__W.party[0].qi=100;__I.ult=true})()");pg.wait_for_timeout(1250);pg.screenshot(path='/tmp/n3u_%s.png'%cid);pg.wait_for_timeout(900);pg.keyboard.up('j')
        pg.evaluate("(()=>{const p=__W.pl;p.st='idle';p.hide=false;__W.freeze=0;__W.party[0].hp=__W.party[0].max;__W.over=false})()")
    for kind in 'su':
        sh=Image.new('RGB',(195*5,300*3))
        for i,c in enumerate(ids):
            im=Image.open('/tmp/n3%s_%s.png'%(kind,c)).crop((0,60,390,660)).resize((195,300));sh.paste(im,((i%5)*195,(i//5)*300))
        sh.save('/tmp/n3_%s.jpg'%kind,quality=85)
    print('써 본 사람 수:',len(ids),'| 오류:',errs or '없음');b.close()
