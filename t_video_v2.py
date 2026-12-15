# video_v2.html 화면 시험(가짜 fal 서버): 한 명 만들기 → 보낸 내용 확인 → 영상 표시·보관 → 전부 만들기 → zip → 다시 열면 남아 있음
import sys,json,zipfile,io
from playwright.sync_api import sync_playwright
f=sys.argv[1];bad=[]
def ok(c,s):
    print(('  ✓ ' if c else '  ✗ ')+s)
    if not c:bad.append(s)
MP4=b'\x00\x00\x00\x18ftypmp42'+b'\x00'*400;sent=[];polls={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=b.new_context(viewport={'width':390,'height':844},accept_downloads=True);pg=c.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    def h(route,req):
        u=req.url;hd={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'}
        if req.method=='OPTIONS':return route.fulfill(status=204,headers=hd)
        if u.startswith('https://queue.fal.run/') and req.method=='POST':
            body=json.loads(req.post_data);sent.append((u,body,req.headers.get('authorization')));i=len(sent);return route.fulfill(status=200,headers=hd,body=json.dumps({'request_id':'r%d'%i,'status_url':'https://queue.fal.run/x/requests/r%d/status'%i,'response_url':'https://queue.fal.run/x/requests/r%d'%i}))
        if u.endswith('/status'):
            polls[u]=polls.get(u,0)+1;return route.fulfill(status=200,headers=hd,body=json.dumps({'status':'COMPLETED' if polls[u]>=2 else 'IN_PROGRESS'}))
        if '/requests/' in u:return route.fulfill(status=200,headers=hd,body=json.dumps({'video':{'url':'https://v.fal.media/out.mp4'},'seed':1}))
        if u.startswith('https://v.fal.media/'):return route.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':'video/mp4'},body=MP4)
        route.continue_()
    c.route('**/*',lambda route,req:h(route,req) if 'fal' in req.url else route.continue_())
    pg.add_init_script("const _s=window.setTimeout;window.setTimeout=(f,ms)=>_s(f,Math.min(ms,60))")   # 기다림을 줄인다
    pg.goto('file://'+f);pg.wait_for_timeout(600)
    ok(pg.evaluate("document.querySelectorAll('.card').length")==15,'인물 15칸');ok('$17.6' in pg.inner_text('#cost') or '17.6' in pg.inner_text('#cost'),'전부 값 표시: '+pg.inner_text('#cost'))
    pg.click('#b_maeseolhwa');pg.wait_for_timeout(400);ok('키' in pg.inner_text('#s_maeseolhwa'),'키 없이는 안 보낸다');ok(len(sent)==0,'요청 없음')
    pg.fill('#key','KEY123');pg.dispatch_event('#key','change');pg.click('#b_maeseolhwa');pg.wait_for_timeout(1500)
    ok(len(sent)==1,'한 명 요청');u,body,auth=sent[0]
    ok(u=='https://queue.fal.run/kling/v4/image-to-video','주소 '+u);ok(auth=='Key KEY123','키 머리글')
    ok(body.get('start_image_url','').startswith('data:image/jpeg;base64,') and body.get('end_image_url')==body.get('start_image_url'),'시작·끝 그림이 같은 그림');ok(body.get('duration')==5 and body.get('resolution')=='1080p','길이 5 · 1080p');ok('plum petals' in body['prompt'] and 'same pose' in body['prompt'],'지시문 + 공통 글')
    ok('다 됨' in pg.inner_text('#s_maeseolhwa'),'상태: '+pg.inner_text('#s_maeseolhwa'));ok(pg.evaluate("!!document.querySelector('#v_maeseolhwa video')"),'영상이 칸에 뜬다');pg.wait_for_timeout(300);import re as _re;ok(bool(_re.fullmatch(r'char_maeseolhwa_\d{4}\.mp4',pg.evaluate("document.getElementById('d_maeseolhwa').download"))),'저장 이름(꼬리표 붙음)')
    # MAGI-2 로 바꾸면 칸 이름이 바뀐다
    pg.select_option('#model','2');ok(pg.input_value('#ep')=='sand-ai/magi-2/image-to-video' and pg.input_value('#fS')=='image_url','MAGI-2 주소·칸');pg.select_option('#model','0')
    pg.on('dialog',lambda d:d.accept());pg.click('#all');pg.wait_for_timeout(6000)
    ok(len(sent)==15,'전부 만들기: 남은 14명만 더 보낸다 (%d)'%len(sent));ok('15' in pg.inner_text('#msg') or '14편 됨' in pg.inner_text('#msg'),'끝 글: '+pg.inner_text('#msg'))
    ok(pg.evaluate("document.querySelectorAll('.card video').length")==15,'영상 15개')
    with pg.expect_download() as d:pg.click('#zip')
    z=zipfile.ZipFile(io.BytesIO(open(d.value.path(),'rb').read()));ok(len(z.namelist())==15 and 'char_ice5.mp4' in z.namelist() and z.testzip() is None and z.read('char_ice5.mp4')==MP4,'zip 15편, 깨지지 않음')
    pg.reload();pg.wait_for_timeout(900);ok(pg.evaluate("document.querySelectorAll('.card video').length")==15 and pg.input_value('#key')=='KEY123','다시 열어도 영상·키가 남는다')
    ok(not errs,'오류 없음 '+str(errs[:2]));b.close()
print('영상 페이지 시험 실패 %d'%len(bad) if bad else '영상 페이지 시험 모두 통과')
