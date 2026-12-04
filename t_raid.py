# 합동 토벌 시험 (가짜 서버: 실제 Firebase에는 닿지 않는다)
import json,re,time
from playwright.sync_api import sync_playwright
D='/home/claude/gf/gangho-field';users={};docs={};ranks={};bad=[]
def ok(c,s):
    if not c:bad.append(s);print('  ✗',s)
def route(r):
    u=r.request.url;m=r.request.method;b=r.request.post_data or ''
    def js(o,st=200):r.fulfill(status=st,content_type='application/json',body=json.dumps(o))
    if 'accounts:signUp' in u or 'accounts:signInWithPassword' in u:
        d=json.loads(b);e=d['email']
        if 'signUp' in u:
            if e in users:return js({'error':{'message':'EMAIL_EXISTS'}},400)
            users[e]={'pw':d['password'],'uid':'u%d'%len(users)}
        elif e not in users or users[e]['pw']!=d['password']:return js({'error':{'message':'INVALID_LOGIN_CREDENTIALS'}},400)
        return js({'localId':users[e]['uid'],'idToken':'tok-'+users[e]['uid'],'refreshToken':'rt','expiresIn':'3600'})
    if 'firestore' in u:
        auth=r.request.headers.get('authorization','')
        if '/rank' in u:
            tail=u.split('/documents/rank')[1].split('?')[0].strip('/')
            if not auth.startswith('Bearer tok-'):return js({'error':{'status':'PERMISSION_DENIED'}},403)
            if not tail:return js({'documents':[{'name':'x/rank/'+k,'fields':v} for k,v in ranks.items()]})
            if auth!='Bearer tok-'+tail:return js({'error':{'status':'PERMISSION_DENIED'}},403)
            ranks[tail]=json.loads(b)['fields'];return js({})
        uid=u.split('/field/')[1].split('?')[0]
        if auth!='Bearer tok-'+uid:return js({'error':{'status':'PERMISSION_DENIED'}},403)
        if m=='GET':return js({'fields':docs[uid]}) if uid in docs else js({'error':{'status':'NOT_FOUND'}},404)
        docs[uid]=json.loads(b)['fields'];return js({})
    r.abort()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def dev():
        c=b.new_context(viewport={'width':390,'height':844},has_touch=True);pg=c.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)))
        pg.route(re.compile('googleapis'),route);pg.goto('file://'+D+'/field.html');pg.wait_for_timeout(1800);return pg
    def user(name):
        pg=dev();pg.click('#tLogin');pg.fill('#clId',name);pg.fill('#clPw','pw123456');pg.click('#clNew');pg.wait_for_timeout(800);pg.click('#go');pg.wait_for_timeout(1200);pg.evaluate("__W.cleared.shaanxi=1;weekTick(__W,weekKey())");return pg
    A=user('house1')
    A.tap('#bMap');A.wait_for_timeout(400);ok(A.locator('#raidGo').count()==1 and '3번 남음' in A.inner_text('#raidGo'),'지도 창에 합동 토벌');A.locator('#raidGo').scroll_into_view_if_needed();A.screenshot(path='/tmp/raid1.png')
    A.tap('#raidGo');A.wait_for_timeout(2500);ok('합동 토벌' in A.inner_text('#where'),'토벌 방에 들어감: '+A.inner_text('#where'));ok(A.evaluate('__W.raid.tn')==1,'도전 횟수 1')
    A.evaluate("(()=>{const f=__W.foes.find(x=>x.e.boss);for(let i=0;i<40;i++)hurtFoe(__W,f,3,{})})()");A.wait_for_timeout(600);tx=A.inner_text('#twT');ok('남은 시간' in tx and '피해' in tx,'남은 시간·피해 표시: '+tx.replace('\n',' '));A.screenshot(path='/tmp/raid2.png')
    ok(A.evaluate('__W.foes.find(x=>x.e.boss).hp')>9e11,'우두머리는 쓰러지지 않는다')
    A.evaluate("__W.party.forEach(m=>{m.max=m.hp=1e9});__W.run.t=RAID_SEC-1.2");A.wait_for_timeout(2600);ok(A.is_visible('#pRes') and '합동 토벌' in A.inner_text('#resT'),'2분이 지나면 결과 창: '+A.inner_text('#resT'));ok(not A.is_visible('#resAgain'),'한 번 더 단추는 숨김');A.screenshot(path='/tmp/raid3.png')
    sc=A.evaluate('raidScore(__W)');ok(sc>0,'점수 기록 %d'%sc);A.tap('#resGo');A.wait_for_timeout(1200);ok(A.evaluate('!__W.run&&!__W.map.room'),'마을로 돌아옴')
    A.evaluate("__W.raid.d[dayNum()]=450000;saveNow();cloudPush(true)");A.wait_for_timeout(700);ok(ranks['u0'].get('rd',{}).get('integerValue')=='450000' and ranks['u0']['rdk']['stringValue']==A.evaluate('__W.week.k'),'서버 순위 문서에 토벌 점수')
    # 쓰러져도 기록된다
    A.tap('#bMap');A.wait_for_timeout(300);A.tap('#raidGo');A.wait_for_timeout(2500);A.evaluate("(()=>{const f=__W.foes.find(x=>x.e.boss);for(let i=0;i<10;i++)hurtFoe(__W,f,3,{});__W.raid.d[dayNum()]=0;__W.party.forEach(m=>{m.hp=0;m.dead=true});__W.over=true;__W.ev.push({k:'over'})})()");A.wait_for_timeout(1500)
    ok(A.is_visible('#pOver') and '기록됐다' in A.inner_text('#overH'),'쓰러지면 그때까지의 피해가 기록: '+A.inner_text('#overH'));ok(A.evaluate('__W.raid.d[dayNum()]')>0,'쓰러진 판 점수 저장');A.tap('#overGo');A.wait_for_timeout(1200)
    A.evaluate("__W.raid.tn=3");A.tap('#bMap');A.wait_for_timeout(300);ok(A.locator('#raidGo').is_disabled(),'하루 3번이 끝나면 막힘');A.evaluate("show(null)")
    # 친구 둘이 더 참가
    B=user('friend2');B.evaluate("__W.raid.d[dayNum()]=6000000;saveNow();cloudPush(true)");B.wait_for_timeout(700)
    C=user('friend3');C.evaluate("__W.raid.d[dayNum()]=900000;saveNow();cloudPush(true)");C.wait_for_timeout(700)
    A.evaluate("__W.raid.d={1:450000,2:650000};saveNow();cloudPush(true)");A.wait_for_timeout(700)
    A.evaluate("bookTab='rank';rankData=null;loadRank();buildBook();show('pBook')");A.wait_for_timeout(1200);tx=A.inner_text('#bookBox');A.screenshot(path='/tmp/raid4.png',full_page=False)
    ok('1등 · friend2' in tx and '2등 · house1' in tx and '3등 · friend3' in tx,'토벌 순위 순서');ok('800만' in tx and '3명 참가' in tx,'합계 800만·3명: '+[l for l in tx.split('\n') if '합계' in l][0])
    t=A.evaluate('__W.tix');A.tap('#raidMe');A.wait_for_timeout(300);ok(A.evaluate('__W.tix')-t==10,'내 점수 110만 → 두 단계 보상 10');A.tap('#raidAll');A.wait_for_timeout(300);ok(A.evaluate('__W.tix')-t==20,'합계 800만 → 첫 목표 보상 10');ok(A.locator('#raidAll').is_disabled() and A.locator('#raidMe').is_disabled(),'받은 뒤에는 막힘')
    ok(A.locator('#raidRank').is_disabled() and A.evaluate('claimRaidRank(__W,2)')==0,'주가 끝나기 전에는 순위 보상을 못 받는다')
    D2=user('lazy4');D2.evaluate("bookTab='rank';rankData=null;loadRank();buildBook();show('pBook')");D2.wait_for_timeout(1200);ok(D2.locator('#raidAll').is_disabled(),'도전하지 않은 사람은 합계 보상을 못 받는다')
    # 주가 바뀐 뒤: 지난주 순위(friend2 600만 1등 · house1 110만 2등 · friend3 90만 3등)로 받는다. 친구들은 새 주에 아직 안 들어왔다
    A.evaluate("(()=>{const d=new Date(__W.week.k+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+7);const k=d.toISOString().slice(0,10);window.weekKey=()=>k;weekTick(__W,k);saveNow()})()");ok(A.evaluate('raidScore(__W)')==0 and A.evaluate('raidLeft(__W,dayNum())')==3 and A.evaluate('raidPrev(__W)')==1100000,'주가 바뀌면 처음부터, 지난주 점수는 남음')
    A.evaluate("cloudPush(true)");A.wait_for_timeout(600);ok(ranks['u0']['prd']['integerValue']=='1100000' and ranks['u0']['rd']['integerValue']=='0','서버에 지난주 토벌 점수(prd)')
    A.evaluate("bookTab='rank';rankData=null;loadRank();buildBook();show('pBook')");A.wait_for_timeout(1200);tx=A.inner_text('#raidRank');ok(not A.locator('#raidRank').is_disabled() and '지난주 토벌 2등' in tx,'지난주 2등 단추: '+tx)
    t=A.evaluate('__W.tix');A.tap('#raidRank');A.wait_for_timeout(300);ok(A.evaluate('__W.tix')-t==20 and A.locator('#raidRank').is_disabled(),'2등 20, 한 번만')
    errs=A.errs+B.errs+C.errs+D2.errs;ok(not errs,'오류 '+str(errs));print('합동 토벌 화면 시험 '+('실패 %d개'%len(bad) if bad else '모두 통과'));b.close()
