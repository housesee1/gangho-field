# 새 소식 창·진동 설정 화면 시험
import os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__));bad=[]
def ok(c,s):
    if not c:bad.append(s);print('  ✗',s)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);cx=b.new_context(viewport={'width':390,'height':844},has_touch=True);pg=cx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.add_init_script("window.__vib=[];navigator.vibrate=p=>{window.__vib.push(p);return true}")
    pg.goto('file://'+D+'/field.html');pg.wait_for_timeout(1800);pg.click('#go');pg.wait_for_timeout(1200)
    ok(pg.locator('#pNews.on').count()==0,'처음 시작한 사람에게는 소식이 안 뜬다');ok(pg.evaluate("localStorage.getItem('gf_news')")==pg.evaluate('NEWS[0].v'),'본 것으로 적힌다')
    pg.evaluate("__W.clears=3;saveNow();localStorage.removeItem('gf_news')");pg.reload();pg.wait_for_timeout(1800);pg.click('#go');pg.wait_for_timeout(1200)
    ok(pg.locator('#pNews.on').count()==1 and '합동 토벌' in pg.inner_text('#newsBox'),'하던 사람에게는 새 소식이 뜬다');pg.screenshot(path='/tmp/news.png');ok(pg.evaluate('paused'),'뜬 동안 멈춤')
    pg.tap('#newsX');pg.wait_for_timeout(300);ok(pg.locator('#pNews.on').count()==0 and not pg.evaluate('paused'),'닫으면 이어진다')
    pg.reload();pg.wait_for_timeout(1800);pg.click('#go');pg.wait_for_timeout(1200);ok(pg.locator('#pNews.on').count()==0,'한 번 본 소식은 다시 안 뜬다')
    pg.evaluate("buildHelp();show('pHelp')");pg.wait_for_timeout(300);pg.locator('#hNews').scroll_into_view_if_needed();pg.tap('#hNews');pg.wait_for_timeout(300);ok(pg.locator('#pNews.on').count()==1,'도움말 창에서 다시 볼 수 있다');pg.tap('#newsX')
    pg.evaluate("window.__vib=[];sfxEvent({k:'phit',x:0,y:0,n:5})");ok(pg.evaluate('__vib.length')==1,'맞으면 진동');pg.evaluate("setVib('off');window.__vib=[];vibLast=0;sfxEvent({k:'phit',x:0,y:0,n:5})");ok(pg.evaluate('__vib.length')==0 and pg.evaluate("localStorage.getItem('gf_vib')")=='off','끄면 안 떤다')
    ok('manifest.json' in pg.content() and 'apple-touch-icon' in pg.content(),'홈 화면 설치 설정');ok(not errs,'오류 '+str(errs));print('소식·진동 시험 '+('실패 %d개'%len(bad) if bad else '모두 통과'));b.close()
