# 지방·지도·선택권·시험 단추 숨김 화면 시험
import os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+D+'/field.html');pg.wait_for_timeout(1800);pg.screenshot(path='/tmp/w0.png');pg.click('#go');pg.wait_for_timeout(1800)
    print('하루 보상 뒤 초빙패:',pg.evaluate('__W.tix'),'|',pg.inner_text('#toast'))
    pg.tap('#bMap');pg.wait_for_timeout(300);pg.screenshot(path='/tmp/w1.png');print('지도 단추들:',pg.locator('#mapBox [data-r]').count(),'|',pg.inner_text('#mapGo'))
    pg.tap('#mapBox [data-r="hubei"]');pg.wait_for_timeout(200);print('호북 고름:',pg.inner_text('#mapGo'));pg.screenshot(path='/tmp/w2.png');pg.tap('#mapGo');pg.wait_for_timeout(900)
    print('이동 뒤:',pg.inner_text('#where'),'| 지방',pg.evaluate('__W.reg'),'| 저장된 지방',pg.evaluate('JSON.parse(localStorage.getItem("gf_save_v2")).reg'));pg.screenshot(path='/tmp/w3.png')
    for k in ('sichuan','guizhou','henan','hunan'):
        pg.evaluate("k=>travel(__W,k)",k);pg.wait_for_timeout(700);pg.screenshot(path='/tmp/wf_%s.png'%k)
    # 던전 → 포기
    pg.evaluate("travel(__W,'guizhou');__W.party.forEach(m=>{m.lv=18;calcStats(m);m.hp=m.max});startRun(__W)");pg.wait_for_timeout(2600);print('던전 안:',pg.inner_text('#where'),'| 단추',pg.inner_text('#bMap'));pg.screenshot(path='/tmp/w4.png')
    pg.tap('#bMap');pg.wait_for_timeout(300);print(' ',pg.inner_text('#mapGo'));pg.tap('#mapGo');pg.wait_for_timeout(700);print(' 포기 뒤:',pg.inner_text('#where'),pg.evaluate('!!__W.run'))
    # 보스 방 → 결과 → 한 번 더
    pg.evaluate("startRun(__W);__W.run.i=3;enterMap(__W,roomMap(__W.run.rooms[3],3,4,18))");pg.wait_for_timeout(2500);pg.screenshot(path='/tmp/w5.png');print('보스:',pg.inner_text('#bossN'))
    pg.evaluate("for(const f of __W.foes)killFoe(__W,f,__W.party[0])");pg.wait_for_timeout(1500);pg.evaluate("__W.pl.x=__W.chest.x;__W.pl.y=__W.chest.y+8");pg.wait_for_timeout(1500)
    print('결과:',pg.inner_text('#resT'),'|',pg.inner_text('#resBox').replace('\n',' ')[-90:]);pg.screenshot(path='/tmp/w6.png');pg.tap('#resAgain');pg.wait_for_timeout(900);print(' 한 번 더:',pg.inner_text('#where'));pg.evaluate("leaveRun(__W)");pg.wait_for_timeout(500);print(' 마을로:',pg.inner_text('#where'),pg.evaluate('Math.round(__W.pl.y/16)'))
    # 시험 단추 숨김
    pg.tap('#bHelp');pg.wait_for_timeout(300);print('시험 단추 보임(처음):',pg.locator('#tAll').is_visible())
    for i in range(7):pg.click('#helpT');pg.wait_for_timeout(80)
    print('일곱 번 누른 뒤:',pg.locator('#tAll').is_visible());pg.click('#tAll');pg.click('#helpX')
    # 선택권
    pg.evaluate("(()=>{const W=__W;W.tix=60;const p=W.pl;p.x=W.map.inn[0]+14;p.y=W.map.inn[1]+6;W.foes=[]})()");pg.wait_for_timeout(300);pg.tap('#inn');pg.wait_for_timeout(300)
    for i in range(5):
        pg.tap('#gachaBox button[data-n="10"]');pg.wait_for_timeout(500);pg.tap('#gskip');pg.wait_for_timeout(250)
    print('50번 뒤 선택권:',pg.evaluate('__W.pick'),'| 쓰기 단추',pg.locator('#pkOpen').count());pg.tap('#pkOpen');pg.wait_for_timeout(200);pg.screenshot(path='/tmp/w7.png');b0=pg.evaluate('__W.own.ice5.brk');pg.tap('[data-pk="ice5"]');pg.wait_for_timeout(150);pg.tap('#pkGo');pg.wait_for_timeout(700);print(' 설리 고름 → 단계',pg.evaluate('__GA&&__GA.ph'),'돌파',b0,'→',pg.evaluate('__W.own.ice5.brk'),'남은 선택권',pg.evaluate('__W.pick'));pg.tap('#gskip');pg.wait_for_timeout(300);pg.click('#gachaX')
    # 대장간
    pg.evaluate("(()=>{const W=__W;const p=W.pl;p.x=W.map.smith[0]-14;p.y=W.map.smith[1]+6})()");pg.wait_for_timeout(300);pg.tap('#smith');pg.wait_for_timeout(300);pg.evaluate("document.getElementById('pSmith').scrollTop=99999");pg.wait_for_timeout(200);pg.screenshot(path='/tmp/w8.png');print('대장간 얻는 곳:',pg.inner_text('#smithBox')[-150:].replace('\n',' / '))
    print('오류:',errs or '없음');b.close()
