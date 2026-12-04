# video.html 시험: fal.ai를 흉내 낸 가짜 응답으로 접수→기다림→받기→묶음, 오류 표시, 새로 고친 뒤 이어받기를 본다 (진짜 fal.ai는 여기서 못 부른다)
import json,os,subprocess,zipfile,io
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__))
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','lavfi','-i','color=c=teal:s=180x320:d=1','-pix_fmt','yuv420p','/tmp/tv.mp4'],check=True);MP4=open('/tmp/tv.mp4','rb').read()
sent=[];polls={};mode={'fail':False,'hold':False}
def route(r):
    u=r.request.url;h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
    if r.request.method=='OPTIONS':return r.fulfill(status=204,headers=h)
    if 'openai.com' in u:
        import base64;from PIL import Image;import io as _io;bf=_io.BytesIO();Image.new('RGB',(1024,1536),(30,40,80)).save(bf,'PNG');return r.fulfill(status=200,headers=h,content_type='application/json',body=json.dumps({'data':[{'b64_json':base64.b64encode(bf.getvalue()).decode()}]}))
    if 'fal.media' in u:return r.fulfill(status=200,headers=dict(h,**{'Content-Type':'video/mp4'}),body=MP4)
    if r.request.method=='POST':
        if mode['fail']:return r.fulfill(status=403,headers=h,content_type='application/json',body=json.dumps({'detail':'User is locked. Reason: Exhausted balance.'}))
        b=json.loads(r.request.post_data);sent.append((u,b,r.request.headers.get('authorization')));i=len(sent);base='https://queue.fal.run/fal-ai/kling-video/requests/r%d'%i
        return r.fulfill(status=200,headers=h,content_type='application/json',body=json.dumps({'request_id':'r%d'%i,'status_url':base+'/status','response_url':base}))
    if u.endswith('/status'):
        polls[u]=polls.get(u,0)+1;s='IN_QUEUE' if polls[u]==1 else ('IN_PROGRESS' if mode['hold'] or polls[u]==2 else 'COMPLETED')
        return r.fulfill(status=200,headers=h,content_type='application/json',body=json.dumps({'status':s,'queue_position':1}))
    return r.fulfill(status=200,headers=h,content_type='application/json',body=json.dumps({'video':{'url':'https://v3.fal.media/files/x/out.mp4','content_type':'video/mp4'}}))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);cx=b.new_context(viewport={'width':390,'height':844},accept_downloads=True);cx.route('**/*fal*/**',route);cx.route('**/api.openai.com/**',route);pg=cx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('dialog',lambda d:d.accept())
    pg.add_init_script("const _s=window.setTimeout;window.setTimeout=(f,ms)=>_s(f,ms>=5000?150:ms)")   # 기다림을 줄인다
    pg.goto('file://'+D+'/video.html');pg.wait_for_timeout(600);print('목록',pg.locator('.ch').count(),'|',pg.inner_text('#msg'))
    pg.fill('#key','test-key');pg.wait_for_timeout(800);print('빛무리 썸네일',pg.locator('#t_maeseolhwa img').count());pg.fill('#okey','sk-test');pg.click('#b_maeseolhwa');pg.wait_for_timeout(1500);print('배경 한 장:',pg.inner_text('#bs_maeseolhwa'));pg.screenshot(path='/tmp/video_bg.png',clip={'x':0,'y':0,'width':390,'height':844});pg.select_option('#model','0');pg.click('#one');pg.wait_for_timeout(1500)
    u,body,auth=sent[0];print('한 개 시험 →',u.split('fal.run/')[1],'| 칸',sorted(k for k in body if k!='prompt'),'| 그림',body['image_url'][:22],len(body['image_url'])//1024,'KB | 인증',auth,'|',pg.inner_text('#s_maeseolhwa'))
    print('  글:',body['prompt'][:70],'…');print('  영상 붙음:',pg.locator('#t_maeseolhwa video').count())
    pg.select_option('#model','1');pg.click('[data-pick=grade]');pg.click('#one');pg.wait_for_timeout(700);print('시작 그림 없이 등급 영상:',pg.inner_text('#s_gacha3'),'| 보낸 요청',len(sent))
    pg.fill('#okey','sk-test');pg.click('#gateMake');pg.wait_for_timeout(1500);print('시작 그림:',pg.inner_text('#gateS'),'| 미리보기',pg.locator('#gateT img').count())
    pg.click('#one');pg.wait_for_timeout(1500);u,body,_=sent[1];print('3.0 등급 영상 →',u.split('fal.run/')[1],sorted(k for k in body if k!='prompt'),'| 그림',body['start_image_url'][:22],len(body['start_image_url'])//1024,'KB |',pg.inner_text('#s_gacha3'));print('  글:',body['prompt'][:60],'…',body['prompt'][-40:])
    pg.click('[data-pick=char]');pg.click('#bgAll');pg.wait_for_timeout(5000);print(pg.inner_text('#bgS'));pg.click('#all');pg.wait_for_timeout(600);u,body,_=sent[2];print('3.0 그림→영상 칸:',sorted(k for k in body if k!='prompt'));pg.wait_for_timeout(7000);print('전부:',pg.inner_text('#msg'),'| 보낸 요청',len(sent))
    with pg.expect_download() as dl:pg.click('#zip')
    z=zipfile.ZipFile(dl.value.path());print('묶음:',len(z.namelist()),'개',sorted(z.namelist())[:4],'… 한 개',len(z.read('char_maeseolhwa.mp4')),'바이트 =',len(MP4))
    # 오류: 돈이 없을 때 — 계속 보내지 않고 멈추는지
    mode['fail']=True;n0=len(sent);pg.click('[data-pick=grade]');pg.click('#all');pg.wait_for_timeout(1500);print('잔액 없음:',pg.inner_text('#s_gacha4'),'|',pg.inner_text('#msg'));mode['fail']=False
    # 이어받기: 만드는 도중 새로 고침 → 다시 보내지 않고 받아 오는지
    mode['hold']=True;pg.click('#one');pg.wait_for_timeout(900);n1=len(sent);pg.reload();pg.wait_for_timeout(700);print('새로 고침 뒤:',pg.inner_text('#s_gacha4'),'| 저장돼 있던 영상',pg.locator('.th video').count(),'| 시작 그림 남아 있음',pg.locator('#gateT img').count())
    mode['hold']=False;pg.fill('#key','test-key');pg.click('#resume');pg.wait_for_timeout(1800);print('이어받기:',pg.inner_text('#s_gacha4'),'| 새로 보낸 요청',len(sent)-n1)
    print('오류:',errs or '없음');pg.screenshot(path='/tmp/video1.png');b.close()
