# 뽑기 연출 시험: 영상이 없을 때 직접 그린 연출 → 한 명씩 등장 → 목록, 건너뛰기. 영상이 있을 때는 영상이 대신 나오는지(시험용 짧은 영상을 만들어 본다)
import os,subprocess
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__))
def go(pg):
    pg.goto('file://'+D+'/field.html');pg.wait_for_timeout(1700);pg.click('#go');pg.evaluate('(()=>{const p=__W.pl;p.x=__W.map.inn[0]+14;p.y=__W.map.inn[1]+6;__W.tix=60})()');pg.wait_for_timeout(300);pg.tap('#inn');pg.wait_for_timeout(200)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    for f in ('gacha3.mp4','gacha4.mp4','gacha5.mp4'):
        if os.path.exists(D+'/'+f): os.remove(D+'/'+f)
    go(pg)
    # ★5가 섞인 열 번 뽑기를 억지로 만든다
    pg.evaluate('__W.pity=45');pg.tap('#gachaBox button[data-n="10"]');pg.wait_for_timeout(1500)
    st=pg.evaluate('({on:document.getElementById("gacha").classList.contains("on"),ph:__GA.ph,top:__GA.top,video:__GA.video,n:__GA.res.length})');print('영상 없음 →',st)
    for i,t in enumerate([0,900,900,900]):
        pg.wait_for_timeout(t);pg.screenshot(path='/tmp/ga_i%d.png'%i)
    pg.wait_for_timeout(1800);print('연출 뒤 단계:',pg.evaluate('__GA.ph'));idx=pg.evaluate('__GA.res.findIndex(r=>r.star===5)')
    pg.wait_for_timeout(1300);pg.screenshot(path='/tmp/ga_r0.png')
    for k in range(idx):
        pg.tap('#gcv');pg.wait_for_timeout(450)
    pg.wait_for_timeout(1200);pg.screenshot(path='/tmp/ga_r5.png');print('★5 차례:',pg.evaluate('__GA.i'),idx)
    print('★5 대사 단계:',pg.evaluate('__GA.ph'))
    for k in range(40):   # ★5는 대사가 먼저 나오므로 닫힐 때까지 누른다
        if not pg.evaluate('document.getElementById("gacha").classList.contains("on")'):break
        pg.tap('#gcv');pg.wait_for_timeout(450)
    print('다 넘긴 뒤 닫힘:',not pg.evaluate('document.getElementById("gacha").classList.contains("on")'),'| 목록 줄:',pg.locator('.pull').count())
    pg.tap('#gachaBox button[data-n="1"]');pg.wait_for_timeout(600);pg.tap('#gskip');pg.wait_for_timeout(200);print('건너뛰기:',not pg.evaluate('document.getElementById("gacha").classList.contains("on")'),'| 목록 줄:',pg.locator('.pull').count())
    # 영상이 있을 때
    for s,c in ((3,'blue'),(4,'purple'),(5,'gold')):
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','lavfi','-i',f'color=c={c}:s=360x640:d=1.6','-pix_fmt','yuv420p',f'{D}/gacha{s}.mp4'],check=True)
    go(pg);pg.tap('#gachaBox button[data-n="1"]');pg.wait_for_timeout(900)
    v=pg.evaluate('({ph:__GA.ph,video:__GA.video,src:document.getElementById("gvid").src.split("/").pop(),time:document.getElementById("gvid").currentTime,shown:document.getElementById("gvid").style.display})');print('영상 있음 →',v);pg.screenshot(path='/tmp/ga_v.png')
    pg.wait_for_timeout(1500);print('영상이 끝난 뒤 단계:',pg.evaluate('__GA&&__GA.ph'),pg.evaluate('JSON.stringify(document.getElementById("gcv").getBoundingClientRect())'));pg.wait_for_timeout(500);pg.touchscreen.tap(195,400);pg.wait_for_timeout(600)
    print('닫힘:',not pg.evaluate('document.getElementById("gacha").classList.contains("on")'),'| 오류:',errs or '없음')
    for s in (3,4,5): os.remove(f'{D}/gacha{s}.mp4')
    b.close()
