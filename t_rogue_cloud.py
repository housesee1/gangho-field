# 로그라이크 시험판의 서버 저장 시험(가짜 서버 — 실제 Firebase에는 닿지 않는다): 기존 게임의 data 칸을 건드리지 않고 rg 칸에만 쓰는지, 다른 기기에서 이어지는지
import json,os,sys
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__));users={};docs={};calls=[];bad=[]
def ok(c,s):
    print(('  ✓ ' if c else '  ✗ ')+s)
    if not c:bad.append(s)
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
        calls.append((m,u));auth=r.request.headers.get('authorization','')
        if '/rank' in u:return js({'error':{'status':'PERMISSION_DENIED'}},403)
        uid=u.split('/field/')[1].split('?')[0]
        if auth!='Bearer tok-'+uid:return js({'error':{'status':'PERMISSION_DENIED'}},403)
        if m=='GET':return js({'fields':docs[uid]}) if uid in docs else js({'error':{'status':'NOT_FOUND'}},404)
        f=json.loads(b)['fields']
        if 'updateMask.fieldPaths' in u:   # 진짜 Firestore처럼: 적힌 칸만 바꾼다
            import urllib.parse as up;mask=up.parse_qs(up.urlparse(u).query).get('updateMask.fieldPaths',[]);d=docs.setdefault(uid,{})
            for k in mask:
                if k in f:d[k]=f[k]
                else:d.pop(k,None)
        else:docs[uid]=f
        return js({})
    r.continue_()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def page():
        c=b.new_context(viewport={'width':390,'height':844},has_touch=True);pg=c.new_page();pg.route('**/identitytoolkit.googleapis.com/**',route);pg.route('**/securetoken.googleapis.com/**',route);pg.route('**/firestore.googleapis.com/**',route)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('file://'+D+'/rogue.html');pg.wait_for_timeout(1500);return pg,errs
    pg,errs=page()
    # 기존 게임의 서버 기록이 이미 있는 사람
    users['house@id.gangho-oejeon.firebaseapp.com']={'pw':'secret1','uid':'u0'};docs['u0']={'data':{'stringValue':'{"v":2,"old":1}'},'t':{'integerValue':'5'},'id':{'stringValue':'house'}}
    pg.click('#go');pg.wait_for_timeout(800);pg.click('#newsX');pg.wait_for_timeout(200);pg.evaluate("__W.tix=77;__W.rgm.runs=3;saveNow()")
    pg.evaluate("rgHub()");pg.click('#rgLog');pg.wait_for_timeout(200);pg.fill('#clId','house');pg.fill('#clPw','secret1');pg.click('#clIn');pg.wait_for_timeout(1200)
    ok('rg' in docs['u0'] and json.loads(docs['u0']['rg']['stringValue'])['tix']==77,'로그인하면 시험판 기록이 서버의 rg 칸에 올라간다')
    ok('data' not in docs['u0'] and docs['u0'].get('id',{}).get('stringValue')=='house','옛 게임의 서버 기록(data 칸)은 지워지고 아이디는 남는다')
    ok(all(m=='DELETE' for m,u in calls if '/rank' in u),'순위표 칸에는 쓰지 않는다(옛 기록을 지워 보기만 한다)')
    ok(pg.evaluate("!document.querySelector('.panel.on')&&!!__W.map.town"),'로그인 뒤 마을로 돌아온다')
    pg.evaluate("__W.tix=88;saveNow();cloudPush(true)");pg.wait_for_timeout(800);ok(json.loads(docs['u0']['rg']['stringValue'])['tix']==88,'저장하면 서버에도 올라간다')
    # 다른 기기: 빈 기록에서 로그인하면 서버 것을 받는다
    pg2,errs2=page();pg2.click('#go');pg2.wait_for_timeout(800);pg2.click('#newsX');pg2.wait_for_timeout(200);pg2.evaluate("rgHub()");pg2.click('#rgLog');pg2.wait_for_timeout(200);pg2.fill('#clId','house');pg2.fill('#clPw','secret1');pg2.click('#clIn');pg2.wait_for_timeout(2600)
    ok(pg2.evaluate("__W.tix")==88 and pg2.evaluate("__W.rgm.runs")==3,'다른 기기에서 로그인하면 이어진다')
    ok(pg2.evaluate("localStorage.getItem('gf_save_v2')") is None and pg2.evaluate("!!localStorage.getItem('gf_auth')"),'옛 기기 기록은 없고 로그인은 남는다')
    ok(not errs and not errs2,'오류 없음 '+str((errs+errs2)[:2]));b.close()
print('시험판 서버 저장 시험 '+('모두 통과' if not bad else '실패 %d'%len(bad)));sys.exit(1 if bad else 0)
