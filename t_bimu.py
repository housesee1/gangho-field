# 비무대회 화면 시험: 열기 → 참가자 → 대진표 → 맞대결 → 관전 → 결과 → 건너뛰기 → 우승 → 새로고침 뒤 이어하기
import os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__));bad=[]
def ok(c,s):
    if not c:bad.append(s);print('  ✗',s)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for vw,vh,tag in [(390,844,'m'),(1280,800,'pc')]:
        cx=b.new_context(viewport={'width':vw,'height':vh},has_touch=vw<600,device_scale_factor=2 if vw<600 else 1);pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('file://'+D+'/field.html');pg.wait_for_timeout(1800);pg.click('#go');pg.wait_for_timeout(1200)
        pg.evaluate("__W.clears=0");pg.click('#bMap');pg.wait_for_timeout(300);ok(pg.locator('#bimuGo').count()==1,'지도 창에 비무대회');pg.click('#bimuGo');pg.wait_for_timeout(300)
        ok('네 명은 있어야' in pg.inner_text('#bimuBox'),'세 명뿐이면 못 연다');pg.click('#bmX')
        pg.evaluate("(()=>{for(const id of CHAR_IDS.slice(0,40))ownChar(__W,id);for(const id in __W.own){__W.own[id].lv=20+(id.length*7)%20;calcStats(__W.own[id])}saveNow();bimuOpen()})()");pg.wait_for_timeout(300)
        ok(pg.locator('[data-bsz="32"]').is_enabled() and pg.locator('#bmMake').is_disabled(),'규모 단추·참가자를 다 골라야 열림');pg.click('[data-bsz="8"]');pg.click('[data-bpk="top"]');pg.wait_for_timeout(200)
        ok(pg.locator('.cc.sel').count()==8,'강한 순 8명');pg.locator('.cc.sel').first.click();ok(pg.locator('.cc.sel').count()==7 and pg.locator('#bmMake').is_disabled(),'한 명 빼기');pg.locator('.cc:not(.sel)').last.click();ok(pg.locator('.cc.sel').count()==8,'직접 고르기')
        pg.fill('#bmName','망원동 <b>배</b>');pg.screenshot(path='/tmp/bm_%s_1.png'%tag);pg.click('#bmMake');pg.wait_for_timeout(300)
        tx=pg.inner_text('#bimuBox');ok('망원동 <b>배</b>' in tx and pg.locator('#bimuBox h1 b').count()==0,'대회 이름은 글자 그대로');ok(pg.locator('.bmm').count()==4,'8강 대진 4경기');o0=pg.evaluate('__W.bimu.cur.order.join()')
        pg.click('#bmShuf');pg.wait_for_timeout(200);pg.screenshot(path='/tmp/bm_%s_2.png'%tag);pg.click('#bmStart');pg.wait_for_timeout(300);ok(pg.locator('#bmShuf').count()==0 and pg.locator('.bmm.cur').count()==1,'시작 뒤: 다시 섞기 없음, 지금 경기 강조')
        pg.click('#bmGo');pg.wait_for_timeout(300);ok(pg.locator('.bmv').count()==2 and '전투력' in pg.inner_text('#bimuBox'),'맞대결 화면');pg.screenshot(path='/tmp/bm_%s_3.png'%tag)
        pg.click('#bmFight');pg.wait_for_timeout(1500);ok(pg.evaluate('__W.bimu.cur.rounds[0][0].w')in(0,1),'관전을 시작하면 결과는 이미 굳어 저장된다');w0=pg.evaluate('__W.bimu.cur.rounds[0][0].w');pg.click('[data-bspd="2"]');pg.wait_for_timeout(1800);pg.screenshot(path='/tmp/bm_%s_4.png'%tag)
        ok(pg.locator('#bmLog div').count()>=0 and pg.evaluate("parseFloat(document.getElementById('bmH0').style.width)+parseFloat(document.getElementById('bmH1').style.width)")<200,'체력이 줄어든다')
        pg.click('#bmPause');t1=pg.inner_text('#bmT');pg.wait_for_timeout(700);ok(pg.inner_text('#bmT')==t1,'멈춤');pg.click('#bmPause');pg.click('[data-bspd="4"]')
        pg.wait_for_selector('#bmToB',timeout=60000);ok('결과' in pg.inner_text('#bimuBox h1') and pg.evaluate('__W.bimu.cur.rounds[0][0].w')==w0,'끝까지 보면 결과 화면, 승자는 그대로');pg.screenshot(path='/tmp/bm_%s_5.png'%tag)
        ok(pg.evaluate("JSON.parse(localStorage.getItem('gf_save_v2')).bimu.cur.rounds[0][0].w")==w0,'저장됨')
        # 새로고침 뒤 이어하기
        pg.reload();pg.wait_for_timeout(1800);pg.click('#go');pg.wait_for_timeout(1000);pg.click('#bMap');pg.wait_for_timeout(300);ok('이어서 보기' in pg.inner_text('#bimuGo'),'지도 창에 이어서 보기');pg.click('#bimuGo');pg.wait_for_timeout(300)
        ok(pg.evaluate('__W.bimu.cur.rounds[0][0].w')==w0 and pg.evaluate('bimuNext(__W).m')==1,'새로고침 뒤에도 굳은 결과 그대로, 다음 경기부터');pg.click('#bmSkip1');pg.wait_for_timeout(300);ok('결과' in pg.inner_text('#bimuBox h1'),'건너뛰기 → 결과')
        pg.click('#bmRe');pg.wait_for_timeout(600);ok(pg.locator('#bmA').count()==1,'다시 보기');pg.click('#bmEnd');pg.wait_for_timeout(300);pg.click('#bmToB');pg.wait_for_timeout(200)
        pg.click('#bmSkipR');pg.wait_for_timeout(300);ok(pg.evaluate('__W.bimu.cur.rounds.length')==2 and pg.evaluate('bimuNext(__W).r')==1,'이 라운드 끝까지');pg.click('.bmm.fin >> nth=0');pg.wait_for_timeout(200);ok('결과' in pg.inner_text('#bimuBox h1'),'끝난 경기를 누르면 결과');pg.click('#bmToB')
        pg.click('#bmSkipA');pg.wait_for_timeout(400);tx=pg.inner_text('#bimuBox');ok('천하제일인' in tx and pg.evaluate('__W.bimu.cur.done')==1 and pg.evaluate('__W.bimu.hist.length')==1,'결승까지 한 번에 → 우승');pg.screenshot(path='/tmp/bm_%s_6.png'%tag,full_page=False)
        ok(pg.evaluate("document.querySelector('.bmb').scrollWidth")>0 and pg.evaluate("document.querySelector('#pBimu .box').getBoundingClientRect().right")<=vw+1,'대진표가 화면 밖으로 넘치지 않는다(안에서 옆으로 민다)')
        pg.click('#bmNew');pg.wait_for_timeout(300);ok('현 천하제일인' in pg.inner_text('#bimuBox') and '지난 대회' in pg.inner_text('#bimuBox'),'첫 화면에 천하제일인·지난 대회')
        pg.click('[data-bsz="4"]');pg.click('[data-bpk="rand"]');pg.click('#bmMake');pg.click('#bmStart');pg.click('#bmSkip1');pg.click('#bmToB');pg.click('#bmQuit');ok(pg.evaluate('!!__W.bimu.cur'),'포기는 한 번 더 눌러야');pg.click('#bmQuit');pg.wait_for_timeout(200)
        ok(pg.evaluate('__W.bimu.cur')is None and pg.evaluate('__W.bimu.hist.length')==1,'포기한 대회는 기록에 안 남는다');pg.click('#bmX');ok(not pg.evaluate('paused'),'닫으면 게임이 이어진다')
        t0=pg.evaluate('__W.tix');ok(pg.evaluate('__W.party.every(m=>m.hp>0)') and pg.evaluate('__W.tix')==t0,'싸움터 상태에 영향 없음');ok(not errs,tag+' 오류 '+str(errs)[:300]);cx.close()
    print('비무대회 화면 시험 '+('실패 %d개'%len(bad) if bad else '모두 통과'));b.close()
