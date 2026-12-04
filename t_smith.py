# 대장간 화면 시험: 대장장이 옆에서 단추가 뜨는지, 만들기·끼기·강화 단추, 다시 열어도 남는지
import os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
    errs=[];pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+D+'/field.html');pg.wait_for_timeout(1500);pg.click('#go');pg.wait_for_timeout(300)
    far=pg.is_visible('#smith')
    pg.evaluate('(()=>{const p=__W.pl;p.x=__W.map.smith[0]-14;p.y=__W.map.smith[1]+6})()');pg.wait_for_timeout(300);pg.screenshot(path='/tmp/gf_smith0.png')
    near=pg.is_visible('#smith');pg.tap('#smith');pg.wait_for_timeout(200)
    dis=pg.evaluate("[...document.querySelectorAll('#smithBox button')].every(b=>b.disabled)")
    pg.evaluate('(()=>{__W.inv=Object.fromEntries(Object.keys(MATS).map(k=>[k,60]));buildSmith()})()')
    pg.tap('button[data-a=craft][data-k=sword1]');pg.tap('button[data-a=eq][data-k=sword1]');pg.tap('button[data-a=up][data-k=sword1]');pg.tap('button[data-a=craft][data-k=hua]');pg.tap('button[data-a=craft][data-k=blade2]');pg.tap('button[data-a=eq][data-k=blade2]')
    pg.wait_for_timeout(200);pg.screenshot(path='/tmp/gf_smith1.png')
    st=pg.evaluate("({arms:Object.keys(__W.arms).map(k=>k+'+'+__W.arms[k].plus).join(),eq:__W.party.map(m=>m.arm?m.arm.k:'-').join(),inv:JSON.stringify(__W.inv),atk:__W.party.map(m=>Math.round(m.atk)).join()})")
    pg.tap('#smithX');pg.wait_for_timeout(200);pg.reload();pg.wait_for_timeout(1300)
    st2=pg.evaluate("({arms:Object.keys(__W.arms).map(k=>k+'+'+__W.arms[k].plus).join(),eq:__W.party.map(m=>m.arm?m.arm.k:'-').join(),inv:JSON.stringify(__W.inv),atk:__W.party.map(m=>Math.round(m.atk)).join()})")
    print('멀리서 단추:',far,'| 옆에서:',near,'| 재료 없을 때 전부 꺼짐:',dis);print('한 뒤 :',st);print('다시 연 뒤:',st2,'| 같음:',st==st2,'| 오류:',errs or '없음');b.close()
