# 조준 방식 시험: 창에서 고르기, 방식별 겨누는 방향, 공격 단추 끌기
import os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__))
SET="(()=>{const W=__W;W.foes=[];const p=W.pl;p.x=300;p.y=500;p.st='idle';addFoe(W,'wolf',300,470,false);addFoe(W,'wolf',360,500,false);W.foes.forEach(f=>{f.e=Object.assign({},f.e,{sight:0})})})()"
def aim(pg,mv):
    return pg.evaluate("(m)=>{const p=__W.pl;p.mvg=!!m;p.mdx=m?m[0]:0;p.mdy=m?m[1]:0;p.fx=0;p.fy=1;const f=face(__W,130);return (f?(f.x===300?'위쪽 적':'오른쪽 적'):'적 없음')+' ('+p.fx.toFixed(1)+','+p.fy.toFixed(1)+')'}",mv)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
    errs=[];pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+D+'/field.html');pg.wait_for_timeout(1500);pg.click('#go');pg.click('#bHelp');pg.wait_for_timeout(200)
    print('기본값:',pg.evaluate('__W.aimMode'));pg.screenshot(path='/tmp/gf_aim_panel.png')
    for k in ['auto','dir','drag']:
        pg.click('#bHelp') if not pg.is_visible('#pHelp.on') else None
        pg.click(f'#aimBox button[data-k={k}]');pg.wait_for_timeout(100);pg.click('#helpX');pg.evaluate('paused=true');pg.evaluate(SET)
        print(k,'| 고른 값',pg.evaluate('__W.aimMode'),'| 서 있음→',aim(pg,None),'| 오른쪽으로 밂→',aim(pg,[1,0]),'| 아래로 밂→',aim(pg,[0,1]))
        pg.evaluate('paused=false')
    # 끌어서 조준: 공격 단추를 누른 채 왼쪽으로 끈다 → 왼쪽으로 탄이 나가야 한다
    pg.evaluate(SET);bx=pg.locator('#bAtk').bounding_box();cx,cy=bx['x']+bx['width']/2,bx['y']+bx['height']/2
    pg.mouse.move(cx,cy);pg.mouse.down();pg.mouse.move(cx-40,cy,steps=4);pg.wait_for_timeout(450)
    r=pg.evaluate("({aiming:__I.aiming,ax:__I.ax,fx:__W.pl.fx,shots:__W.shots.filter(s=>s.side==='p').map(s=>Math.sign(s.vx))})");pg.screenshot(path='/tmp/gf_aim_drag.png');pg.mouse.up()
    print('끌기:',r,'| 놓은 뒤 aiming:',pg.evaluate('__I.aiming'))
    pg.reload();pg.wait_for_timeout(1200);print('다시 열었을 때:',pg.evaluate('__W.aimMode'),'| 오류:',errs or '없음');b.close()
