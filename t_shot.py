# 화면 시험: 휴대폰 크기로 열어 들판·싸움·산채·보스를 찍고 콘솔 오류를 모은다
import sys,os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1] if len(sys.argv)>1 else '/tmp/gf_'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
    errs=[];pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+D+'/field.html');pg.wait_for_timeout(1500);pg.screenshot(path=out+'1_intro.png')
    pg.click('#go');pg.wait_for_timeout(500);pg.screenshot(path=out+'2_field.png')
    pg.click('#bHelp');pg.wait_for_timeout(200);pg.screenshot(path=out+'3_help.png');pg.click('#helpX')
    # 늑대 무리까지 걸어가 싸운다
    pg.keyboard.down('ArrowUp');pg.wait_for_timeout(2600);pg.keyboard.up('ArrowUp')
    pg.keyboard.down('j');pg.wait_for_timeout(900);pg.screenshot(path=out+'4_fight.png')
    pg.keyboard.press('l');pg.wait_for_timeout(300);pg.keyboard.press('k');pg.wait_for_timeout(120);pg.screenshot(path=out+'5_fight2.png')
    pg.evaluate('__W.party.forEach(m=>m.qi=100)');pg.keyboard.up('j');pg.wait_for_timeout(300);pg.keyboard.press('i');pg.wait_for_timeout(350);pg.screenshot(path=out+'6_cutin.png')
    pg.wait_for_timeout(700);pg.screenshot(path=out+'7_ult.png');pg.wait_for_timeout(1600)
    # 교체 버튼을 손가락으로
    pg.tap('.pc[data-i="2"]');pg.wait_for_timeout(150);pg.screenshot(path=out+'8_swap.png')
    act=pg.evaluate('__W.act')
    # 산채
    pg.evaluate('startRun(__W)');pg.wait_for_timeout(1500);pg.keyboard.down('j');pg.keyboard.down('ArrowUp');pg.wait_for_timeout(1200);pg.keyboard.up('ArrowUp');pg.screenshot(path=out+'9_room.png');pg.keyboard.up('j')
    pg.evaluate('__W.run.i=2;nextRoom(__W)');pg.wait_for_timeout(2600);pg.screenshot(path=out+'10_boss.png')
    pg.evaluate('(()=>{const f=__W.foes.find(f=>f.e.boss);f.cd=0})()');pg.wait_for_timeout(1400);pg.screenshot(path=out+'11_boss2.png')
    pg.evaluate('(()=>{const f=__W.foes.find(f=>f.e.boss);f.hp=1;hurtFoe(__W,f,1,{})})()');pg.wait_for_timeout(2500);pg.screenshot(path=out+'12_clear.png')
    pg.evaluate('(()=>{__W.pl.x=__W.chest.x;__W.pl.y=__W.chest.y+12})()');pg.wait_for_timeout(1200);pg.screenshot(path=out+'13_result.png')
    vis=pg.is_visible('#pRes.on');pg.click('#resGo');pg.wait_for_timeout(600);pg.screenshot(path=out+'14_back.png')
    # 조이스틱: 왼쪽 아래를 누른 채 끈다
    x0=pg.evaluate('__W.pl.x');pg.evaluate("window.__jv=(t,x,y)=>document.getElementById('joy').dispatchEvent(new PointerEvent(t,{pointerId:7,pointerType:'touch',clientX:x,clientY:y,bubbles:true}));__jv('pointerdown',90,700);__jv('pointermove',130,700)");pg.wait_for_timeout(600);x1=pg.evaluate('__W.pl.x');pg.evaluate("__jv('pointerup',130,700)")   # 손가락으로 끄는 것을 흉내 낸다(마우스로 누르면 이제 공격이다)
    lv0=pg.evaluate('__W.party.map(m=>m.lv+":"+m.xp).join()');pg.evaluate('saveNow()');pg.reload();pg.wait_for_timeout(1300);lv1=pg.evaluate('__W.party.map(m=>m.lv+":"+m.xp).join()');pg.click('#go');pg.wait_for_timeout(300);pg.screenshot(path=out+'15_reload.png')
    print('저장 전 레벨:경험',lv0,'| 다시 연 뒤',lv1)
    print('교체 뒤 인물:',act,'| 결과 창:',vis,'| 조이스틱 이동:',round(x1-x0,1),'| 지도:',pg.evaluate('__W.map.name'),'| 오류:',errs or '없음');b.close()
