# 비무대회 2·3단계 화면 시험: 종류(공정·신예·문파)·시드·전적·칭호·명예의 전당·지난 대회 다시 보기·인물 정보 칸
import os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__));bad=[]
def ok(c,s):
    if not c:bad.append(s);print('  ✗',s)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);cx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2);pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+D+'/field.html');pg.wait_for_timeout(1800);pg.click('#go');pg.wait_for_timeout(1200)
    pg.evaluate("(()=>{newOpen&&newOpen();for(const id of CHAR_IDS)ownChar(__W,id);for(const id in __W.own){__W.own[id].lv=20+(id.length*7)%20;calcStats(__W.own[id])}saveNow();bimuOpen()})()");pg.wait_for_timeout(300)
    def run_all():
        pg.click('#bmMake');pg.wait_for_timeout(200);pg.click('#bmStart');pg.wait_for_timeout(200);pg.click('#bmSkipA');pg.wait_for_timeout(300)
    # 일반 8강을 세 번: 전적이 쌓인다
    for i in range(3):
        pg.click('[data-bkd="normal"]');pg.click('[data-bsz="8"]');pg.click('[data-bpk="top"]')
        if i==2:
            ok(pg.locator('#bmSeedT').count()==1,'우승자가 있으면 시드 단추');pg.click('#bmSeedT');ok('켬' in pg.inner_text('#bmSeedT'),'시드 켬')
        run_all()
        if i==2:
            ok(pg.evaluate("(()=>{const c=__W.bimu.cur,H=__W.bimu.hist[1];return c.seeded===1&&c.ents[c.order[0]].id===H.champ})()"),'시드: 지난 우승자가 맨 위');ok('시드' in pg.inner_text('#bimuBox h1'),'대진표에 시드 표시')
        pg.click('#bmNew');pg.wait_for_timeout(200)
    ok(pg.evaluate("Object.values(__W.bimu.rec.ch).reduce((s,c)=>s+c.w,0)")==21,'세 대회 21경기 전적');ch=pg.evaluate('__W.bimu.champ')
    # 공정
    pg.click('[data-bkd="fair"]');pg.wait_for_timeout(200);ok('육성을 지우고' in pg.inner_text('#bimuBox') and pg.locator('#bmSeedT').count()==0,'공정 설명');pg.click('[data-bsz="4"]');pg.click('[data-bpk="top"]');pg.screenshot(path='/tmp/b2_kind.png');run_all()
    ok(pg.evaluate("__W.bimu.cur.kind")=='fair' and pg.evaluate("__W.bimu.cur.ents.every(e=>e.lv===40&&!e.arm)") and pg.evaluate('__W.bimu.champ')==ch and '공정 비무대회' not in pg.inner_text('#bimuBox h1') ,'공정 비무: 모두 Lv.40, 천하제일인 그대로');ok('공정' in pg.inner_text('#bimuBox h1'),'대진표에 종류');pg.click('#bmNew')
    # 신예
    pg.click('[data-bkd="rookie"]');pg.wait_for_timeout(200);ok(pg.evaluate("[...document.querySelectorAll('[data-bid]')].every(b=>CHARS[b.dataset.bid].star<=3)"),'신예: ★3 이하만 보인다');pg.click('[data-bst="4"]');pg.wait_for_timeout(200);ok(pg.evaluate("[...document.querySelectorAll('[data-bid]')].some(b=>CHARS[b.dataset.bid].star===4)"),'★4 이하로 바꾸기')
    pg.click('[data-bst="3"]');pg.click('[data-bsz="4"]');pg.click('[data-bpk="rand"]');run_all();rk=pg.evaluate('__W.bimu.cur.champ');ok(pg.evaluate("bimuTitles(__W,'%s').some(t=>t.k==='rising')"%rk),'신예 우승 → 무림신성');pg.click('#bmNew')
    # 문파
    pg.click('[data-bkd="sect"]');pg.wait_for_timeout(200);ok(pg.locator('#bmSectSel option').count()==16,'문파 고르기(대표전 + 15문파)');ok(pg.evaluate("new Set([...document.querySelectorAll('[data-bid]')].map(b=>CHARS[b.dataset.bid].sk0)).size")==15 and pg.locator('[data-bid]').count()==15,'대표전: 문파마다 한 사람')
    pg.select_option('#bmSectSel','hua');pg.wait_for_timeout(200);ok(pg.locator('[data-bid]').count()==5 and pg.locator('[data-bsz="8"]').is_disabled(),'화산 사람끼리: 다섯(★5 셋 + ★4 + ★3), 4강만');pg.click('[data-bpk="top"]');run_all();ok(pg.evaluate("bimuTitles(__W,__W.bimu.cur.champ).some(t=>t.k==='sect')"),'문파 우승 → 문파의 영광');pg.click('#bmNew')
    # 맞대결 화면: 전적·칭호
    pg.click('[data-bkd="normal"]');pg.click('[data-bsz="4"]');pg.click('[data-bpk="top"]');pg.click('#bmMake');pg.click('#bmStart');pg.click('#bmGo');pg.wait_for_timeout(300);tx=pg.inner_text('#bimuBox');ok('통산' in tx and ('상대 전적' in tx or '첫 대결' in tx),'맞대결 화면에 통산·상대 전적');pg.screenshot(path='/tmp/b2_vs.png')
    pg.click('#bmSkipV');pg.wait_for_timeout(300);ok('상대 전적' in pg.inner_text('#bimuBox'),'결과에 상대 전적');pg.screenshot(path='/tmp/b2_res.png');pg.click('#bmToB');pg.click('#bmSkipA');pg.wait_for_timeout(300);pg.click('#bmNew')
    # 명예의 전당 · 지난 대회
    pg.click('#bmHallGo');pg.wait_for_timeout(300);tx=pg.inner_text('#bimuBox');ok(all(k in tx for k in['현 천하제일인','최다 우승','최다 연승','최다 경기','가장 많이 겨룬 맞수','역대 우승']),'명예의 전당 항목');pg.screenshot(path='/tmp/b2_hall.png')
    pg.click('[data-bhk="fair"]');pg.wait_for_timeout(200);tx=pg.inner_text('#bimuBox');ok('최다 연승' not in tx and '공정' in tx,'종류별 보기');pg.click('[data-bhk=""]');pg.wait_for_timeout(200)
    pg.locator('[data-bhi]').first.click();pg.wait_for_timeout(300);ok(pg.locator('.bmb .bmm').count()>=3 and '다시 본다' in pg.inner_text('#bimuBox'),'지난 대회 대진표');pg.screenshot(path='/tmp/b2_past.png');pg.locator('[data-bpm]').first.click();pg.wait_for_timeout(700);ok(pg.locator('#bmA').count()==1,'지난 경기 다시 보기');pg.click('#bmEnd');pg.wait_for_timeout(300);ok(pg.locator('.bmb').count()==1,'끝나면 그 대회 대진표로');pg.click('#bmHome');pg.click('#bmX')
    # 인물 정보 칸
    ch=pg.evaluate('__W.bimu.champ')
    pg.evaluate("(()=>{teamPick='%s';teamTab='info';buildTeam();show('pTeam')})()"%ch);pg.wait_for_timeout(300);tx=pg.inner_text('#teamBox');ok('비무' in tx and '상대 전적' in tx and '천하제일인' in tx,'인물 정보에 비무 전적·칭호·상대 전적');pg.locator('[data-btitle]').first.scroll_into_view_if_needed();pg.screenshot(path='/tmp/b2_char.png')
    n=pg.locator('[data-btitle]:not([disabled])').count();pg.locator('[data-btitle]:not([disabled])').last.click();pg.wait_for_timeout(300);ok(pg.evaluate("!!__W.bimu.rec.rep['%s']"%ch),'대표 칭호 고르기 (%d개 가운데)'%n)
    pg.evaluate("(()=>{teamPick=CHAR_IDS.find(id=>!__W.bimu.rec.ch[id]);buildTeam()})()");ok('나간 적이 없다' in pg.inner_text('#teamBox'),'안 나간 사람');pg.evaluate("show(null)")
    pg.reload();pg.wait_for_timeout(1800);pg.click('#go');pg.wait_for_timeout(800);ok(pg.evaluate("Object.values(__W.bimu.rec.ch).reduce((s,c)=>s+c.w,0)")>=21+3+3+3+3 and pg.evaluate('__W.bimu.champ')!='','새로고침 뒤에도 전적 유지')
    ok(not errs,'오류 '+str(errs)[:300]);print('비무대회 2·3단계 화면 시험 '+('실패 %d개'%len(bad) if bad else '모두 통과'));b.close()
