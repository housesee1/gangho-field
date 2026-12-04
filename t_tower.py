# 무극천 높은 층 화면 시험: 시작 층 고르기, 남은 시간 표시, 시간 초과 창
import os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);cx=b.new_context(viewport={'width':390,'height':844},has_touch=True);pg=cx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+D+'/field.html');pg.wait_for_timeout(1800);pg.click('#go');pg.wait_for_timeout(1500)
    pg.evaluate("__W.tower.best=100;__W.cleared.shaanxi=1")
    pg.tap('#bMap');pg.wait_for_timeout(400);print('고를 수 있는 층:',pg.locator('#twSel option').count(),'| 첫 단추:',pg.inner_text('[data-tw]').replace('\n',' '))
    pg.locator('#twSel').scroll_into_view_if_needed();pg.screenshot(path='/tmp/tw1.png')
    pg.select_option('#twSel','51');pg.tap('#twSelGo');pg.wait_for_timeout(2500);print('들어간 곳:',pg.inner_text('#where'),'| 시간 표시:',pg.inner_text('#twT'));pg.screenshot(path='/tmp/tw2.png')
    pg.evaluate("__W.party.forEach(m=>{m.max=m.hp=1e9});__W.twT=88.5");pg.wait_for_timeout(3200)
    print('시간 초과 창:',pg.is_visible('#pOver'),pg.inner_text('#overH'));pg.screenshot(path='/tmp/tw3.png')
    pg.tap('#overGo');pg.wait_for_timeout(1500);print('돌아온 곳:',pg.inner_text('#where'),'| 시간 표시 보임:',pg.is_visible('#twT'),'| 최고 층:',pg.evaluate('__W.tower.best'))
    pg.evaluate("startTower(__W,46)");pg.wait_for_timeout(1500);print('46층 시간 표시 보임:',pg.is_visible('#twT'));print('오류:',errs or '없음');b.close()
