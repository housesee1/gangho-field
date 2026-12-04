# 일괄 생성 페이지 시험: OpenAI에는 실제로 못 닿으므로 응답을 흉내 내서(성공·429 뒤 성공·401) 흐름, 이 기기 저장, 묶음 파일, 화면 가리기를 본다
import os,io,json,base64,zipfile
from PIL import Image
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__));calls=[];mode={'k':'ok'}
def png(c):
    b=io.BytesIO();Image.new('RGBA',(64,96),c).save(b,'PNG');return base64.b64encode(b.getvalue()).decode()
def handle(route,req):
    body=json.loads(req.post_data);calls.append(body);n=len(calls)
    if req.headers.get('authorization')!='Bearer sk-test': return route.fulfill(status=401,content_type='application/json',body=json.dumps({'error':{'message':'Incorrect API key provided'}}))
    if mode['k']=='429' and n%2==1: return route.fulfill(status=429,content_type='application/json',body=json.dumps({'error':{'message':'Rate limit'}}))
    route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps({'data':[{'b64_json':png((n*40%255,120,200,255))}]}))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);cx=b.new_context(viewport={'width':390,'height':844},accept_downloads=True);pg=cx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('dialog',lambda d:d.accept());cx.route('https://api.openai.com/**',handle)
    pg.goto('file://'+D+'/illust.html');pg.wait_for_timeout(500);print('사람 수:',pg.locator('.ch').count(),'| 처음 고른 수(★5):',pg.locator('.ch input:checked').count())
    pg.click('#one');pg.wait_for_timeout(400);print('키 없이 →',pg.inner_text('#s_maeseolhwa'))
    pg.fill('#key','sk-wrong');pg.click('#one');pg.wait_for_timeout(500);print('틀린 키 →',pg.inner_text('#s_maeseolhwa'))
    pg.fill('#key','sk-test');pg.click('#one');pg.wait_for_timeout(600);print('한 장 시험 →',pg.inner_text('#s_maeseolhwa'),'| 그림 보임:',pg.locator('#t_maeseolhwa img').count())
    c=calls[-1];print('보낸 값:',{k:c[k] for k in ('model','size','quality','background','n')},'| 의뢰문에 화풍·생김새·공통:', 'wuxia' in c['prompt'] and 'plum' in c['prompt'] and 'No text' in c['prompt'] and 'Transparent' in c['prompt'])
    pg.click('#all');pg.wait_for_timeout(300);pg.click('#dim');pg.wait_for_timeout(1500);print('가린 화면:',pg.is_visible('#cover'),pg.inner_text('#cv1'));pg.screenshot(path='/tmp/il_cover.png');pg.dblclick('#cover');pg.wait_for_timeout(200)
    print('전부 만들기 →',pg.inner_text('#msg'),'| 가림 풀림:',not pg.is_visible('#cover'))
    pg.reload();pg.wait_for_timeout(600);print('다시 열어도 남은 그림:',pg.locator('.th img').count(),'|',pg.inner_text('#msg'))
    mode['k']='429';pg.evaluate("const _s=window.setTimeout;window.setTimeout=(f,t)=>_s(f,Math.min(t,50))");pg.fill('#key','sk-test');pg.click('[data-pick="none"]');pg.check('#c_hua3');pg.click('#one');pg.wait_for_timeout(900);print('429 뒤 다시 시도 →',pg.inner_text('#s_hua3'))
    with pg.expect_download() as dl: pg.click('#zip')
    f=dl.value.path();z=zipfile.ZipFile(f);bad=z.testzip();names=z.namelist();im=Image.open(io.BytesIO(z.read(names[0])))
    print('묶음:',dl.value.suggested_filename,len(names),'장 | 깨진 파일:',bad,'| 첫 그림',names[0],im.size,im.mode)
    pg.screenshot(path='/tmp/il_page.png');print('오류:',errs or '없음');b.close()
