# 로그인·서버 저장 시험 (가짜 서버: 실제 Firebase에는 닿지 않는다)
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
    A=dev();ok('로그인' in A.inner_text('#tLogin'),'첫 화면에 로그인 단추')
    A.click('#tLogin');A.fill('#clId','ab');A.fill('#clPw','123456');A.click('#clNew');ok('3~16자' in A.inner_text('#clMsgP'),'짧은 아이디 막음')
    A.fill('#clId','house1');A.fill('#clPw','123');A.click('#clNew');ok('여섯' in A.inner_text('#clMsgP'),'짧은 비밀번호 막음')
    A.fill('#clPw','pw123456');A.click('#clNew');A.wait_for_timeout(800);ok('u0' in docs,'가입하면 기기 기록이 서버로 올라감');ok('house1' in A.inner_text('#tLogin'),'단추에 아이디가 보임')
    A.click('#go');A.wait_for_timeout(300);A.evaluate("(()=>{__W.tix=777;ownChar(__W,'maeseolhwa');saveNow()})()");A.evaluate("cloudPush(true)");A.wait_for_timeout(500)
    sv=json.loads(docs['u0']['data']['stringValue']);ok(sv['tix']==777 and 'maeseolhwa' in sv['own'],'바뀐 기록이 서버에 올라감');ok(docs['u0']['n']['integerValue']=='4','동료 수가 같이 적힘')
    # 다른 기기: 새 기기에서 로그인하면 서버 기록을 그대로 받는다
    B=dev();B.click('#tLogin');B.fill('#clId','house1');B.fill('#clPw','wrongpw1');B.click('#clIn');B.wait_for_timeout(400);ok('맞지 않는다' in B.inner_text('#clMsgP'),'틀린 비밀번호')
    B.fill('#clPw','pw123456');B.click('#clIn');B.wait_for_timeout(2600);ok(B.evaluate('__W.tix')==777 and B.evaluate("!!__W.own.maeseolhwa"),'새 기기에서 이어 하기');ok('house1' in B.inner_text('#tLogin'),'다시 열린 뒤에도 로그인 유지')
    B.click('#go');B.evaluate("(()=>{__W.tix=888;saveNow()})()");B.evaluate("cloudPush(true)");B.wait_for_timeout(500)
    # 먼저 쓰던 기기를 다시 열면 더 새 기록이 있다고 묻는다
    A.reload();A.wait_for_timeout(2200);ok(A.is_visible('#clY'),'더 새 기록이 서버에 있으면 묻는다');A.click('#clY');A.wait_for_timeout(2400);ok(A.evaluate('__W.tix')==888,'서버 기록을 불러옴')
    # 양쪽에 기록이 있는 기기에서 로그인: 고른다
    C=dev();C.click('#go');C.evaluate("(()=>{__W.tix=5;__W.pullN=3;saveNow()})()");C.reload();C.wait_for_timeout(1800);C.click('#tLogin');C.fill('#clId','house1');C.fill('#clPw','pw123456');C.click('#clIn');C.wait_for_timeout(600)
    ok(C.is_visible('#clS') and C.is_visible('#clD'),'양쪽에 기록이 있으면 고른다');C.click('#clD');C.wait_for_timeout(600);ok(json.loads(docs['u0']['data']['stringValue'])['tix']==5,'이 기기 기록을 고르면 서버를 덮어씀')
    # 계정 메뉴 · 로그아웃 · 서버가 막을 때
    C.click('#tLogin');ok(C.is_visible('#clOut'),'계정 메뉴');C.click('#clOut');C.wait_for_timeout(200);ok('로그인' in C.inner_text('#tLogin') and C.evaluate("localStorage.getItem('gf_auth')") is None,'로그아웃');ok(C.evaluate("!!localStorage.getItem('gf_save_v2')"),'로그아웃해도 기기 기록은 남음')
    B.evaluate("(()=>{const a=JSON.parse(localStorage.getItem('gf_auth'));a.tok='bad';localStorage.setItem('gf_auth',JSON.stringify(a))})()");B.evaluate("cloudPush(false)");B.wait_for_timeout(400);ok('규칙' in B.inner_text('#toast'),'서버가 막으면 까닭을 알려 줌: '+B.inner_text('#toast')[:40])
    # 순위표: 탑을 오르면 서버에 올라가고, 기록 창 순위 탭에서 보인다
    A.evaluate("(()=>{const W=__W;W.tower.best=7;W.tower.wk={k:W.week.k,best:4};saveNow()})()");A.evaluate("cloudPush(true)");A.wait_for_timeout(500);ok(ranks.get('u0',{}).get('wbest',{}).get('integerValue')=='4','이번 주 층이 순위표에 올라감')
    ranks['zz']={'id':{'stringValue':'friend'},'best':{'integerValue':'12'},'wk':ranks['u0']['wk'],'wbest':{'integerValue':'9'},'t':{'integerValue':'1'}}
    A.click('#go') if A.is_visible('#go') else None;A.wait_for_timeout(200);A.tap('#bBook');A.wait_for_timeout(200);A.tap('[data-tab="rank"]');A.wait_for_timeout(900);tx=A.inner_text('#bookBox')
    ok('1등 · friend' in tx and '2등 · house1' in tx,'순위표에 친구와 내가 보임');ok('역대 순위' in tx,'역대 순위');A.screenshot(path='/tmp/rank.png')
    ok(A.is_disabled('#rankGet') and '지난주' in A.inner_text('#rankGet'),'주가 끝나기 전에는 받기 단추가 닫혀 있다');ok(A.evaluate("claimRank(__W,1)")==0,'이번 주 순위로는 못 받는다')
    # 주가 바뀐 뒤: 지난주 순위(친구 9층 1등, 나 4층 2등)로 받는다. 친구는 새 주에 아직 안 들어와 wk 가 지난주 그대로다
    A.evaluate("(()=>{const d=new Date(__W.week.k+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+7);const k=d.toISOString().slice(0,10);window.weekKey=()=>k;weekTick(__W,k);saveNow()})()");A.evaluate("cloudPush(true)");A.wait_for_timeout(500)
    ok(ranks['u0']['pwbest']['integerValue']=='4' and ranks['u0']['pwk']['stringValue']==ranks['zz']['wk']['stringValue'] and ranks['u0']['wbest']['integerValue']=='0','새 주: 서버에 지난주 기록(pwk·pwbest)이 남고 이번 주는 0')
    A.evaluate("rankData=null;loadRank();buildBook()");A.wait_for_timeout(900);tx=A.inner_text('#rankGet');ok(not A.is_disabled('#rankGet') and '지난주 2등' in tx and '초빙패 20' in tx,'지난주 2등 보상 단추: '+tx)
    t0=A.evaluate("__W.tix");A.tap('#rankGet');A.wait_for_timeout(300);ok(A.evaluate("__W.tix")==t0+20,'2등 보상 초빙패 20');ok(A.is_disabled('#rankGet') and '받았다' in A.inner_text('#rankGet'),'한 번만')
    ok(not(A.errs or B.errs or C.errs),'오류 없음 '+str(A.errs+B.errs+C.errs)[:200]);b.close()
print('실패 %d개'%len(bad) if bad else '로그인·서버 저장 시험 모두 통과 (가짜 서버)')
