from playwright.sync_api import sync_playwright
import os
D=os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True)
    errs=[];pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_FILE_NOT_FOUND' not in m.text else None);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+D+'/field.html');pg.wait_for_timeout(2500);pg.click('#go');pg.wait_for_timeout(400)
    pg.evaluate("ownAll(__W);window.__talkOn=true");t0=pg.evaluate('__W.tix')
    pg.tap('#bTeam');pg.wait_for_timeout(300);pg.evaluate("(()=>{const c=document.querySelector('.cc[data-id=\"hongra\"]');c.click()})()");pg.wait_for_timeout(200)
    pg.evaluate("(()=>{const b=[...document.querySelectorAll('[data-tt]')].find(x=>/정보/.test(x.textContent));b.click()})()");pg.wait_for_timeout(300)
    n=pg.locator('[data-bt]').count();print('홍라 정보 탭의 이야기 단추',n)
    seen=0
    for i in range(n):
        pg.evaluate("(i)=>{const b=document.querySelectorAll('[data-bt]')[i];b.scrollIntoView({block:'center'})}",i);top0=pg.evaluate("document.querySelector('#pTeam').scrollTop");label=pg.evaluate("(i)=>document.querySelectorAll('[data-bt]')[i].textContent",i);pg.evaluate("(i)=>document.querySelectorAll('[data-bt]')[i].click()",i);pg.wait_for_timeout(300)
        closed=not pg.evaluate("document.querySelector('#pTeam').classList.contains('on')");talk=pg.evaluate("document.querySelector('#talk').className")
        for _ in range(40):
            if pg.evaluate("document.querySelector('#talk').className")=='' :break
            pg.evaluate("document.querySelector('#talk').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))");pg.wait_for_timeout(200)
        back=pg.evaluate("document.querySelector('#pTeam').classList.contains('on')");top1=pg.evaluate("document.querySelector('#pTeam').scrollTop");lab2=pg.evaluate("(i)=>document.querySelectorAll('[data-bt]')[i].textContent",i)
        print(i,'|',label.replace('\n',' '),'→ 대화 중 창 닫힘',closed,talk,'| 끝난 뒤 편성 창으로',back,'| 자리',top0,'→',top1,'| 단추 글',lab2.replace('\n',' '));seen+=1
    print('초빙패',t0,'→',pg.evaluate('__W.tix'),'| 정보 탭 그대로:',pg.evaluate("[...document.querySelectorAll('[data-tt]')].find(x=>x.classList.contains('pri')).textContent"),'| 멈춤 상태',pg.evaluate('typeof paused!=="undefined"?paused:null'))
    pg.screenshot(path='/tmp/bt.png');print('오류:',errs or '없음');b.close()
