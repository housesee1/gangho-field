# 경지 탭 화면 시험
import os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);cx=b.new_context(viewport={'width':390,'height':844},has_touch=True);pg=cx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+D+'/field.html');pg.wait_for_timeout(1800);pg.click('#go');pg.wait_for_timeout(1500)
    pg.evaluate("__W.tower.best=52;REG_ORDER.forEach(r=>{__W.cleared[r]=1;__W.clearedH[r]=1});__W.sect.hua={lv:4};__W.tomb.frost=1")
    pg.tap('#bBook');pg.wait_for_timeout(300);pg.tap('[data-tab=realm]');pg.wait_for_timeout(300);pg.screenshot(path='/tmp/realm1.png')
    t=pg.evaluate('__W.tix')
    for i in range(5):pg.tap('#realmUp');pg.wait_for_timeout(250)
    print('다섯 번 오른 뒤:',pg.evaluate('realmName(realmLv(__W))'),'| 초빙패 +',pg.evaluate('__W.tix')-t,'| 더 오를 단추:',pg.locator('#realmUp').count())
    print('저장됨:',pg.evaluate('JSON.parse(localStorage.getItem("gf_save_v2")).realm'));pg.screenshot(path='/tmp/realm2.png');print('오류:',errs or '없음');b.close()
