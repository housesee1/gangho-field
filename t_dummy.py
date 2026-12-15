from playwright.sync_api import sync_playwright
bad=[]
def ok(c,s):
    print(('  ✓ ' if c else '  ✗ ')+s)
    if not c:bad.append(s)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=b.new_context(viewport={'width':393,'height':700},device_scale_factor=2,has_touch=True);pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.goto('http://localhost:8766/');pg.wait_for_timeout(1300);pg.click('#go');pg.wait_for_timeout(900)
    if pg.evaluate("document.getElementById('pNews').classList.contains('on')"):pg.click('#newsX')
    pg.evaluate("show(null);paused=false");pg.wait_for_timeout(600)
    d=pg.evaluate("(()=>{const f=W.foes.find(g=>g.dmy);return f?{x:f.x,y:f.y,n:W.foes.length,locked:!!W.locked,solid:solid(W,f.x,f.y,6)}:null})()");print('  ',d)
    ok(d and d['n']==1 and not d['locked'] and not d['solid'],'마을에 허수아비가 하나 서 있다(막힌 자리 아님, 문 잠김 없음)')
    pg.evaluate("(()=>{const f=W.foes.find(g=>g.dmy),p=W.pl;p.x=f.x-26;p.y=f.y+2;p.fx=1;p.fy=0})()");pg.wait_for_timeout(200);pg.screenshot(path='/home/claude/chk/s16/dummy0.png')
    for brk,tag in((0,'b0'),(5,'b5')):
        pg.evaluate("(()=>{const M=W.party[W.act];M.brk=%d;calcStats(M);window.__n=0;window.__iv=setInterval(()=>{const M=W.party[W.act],h=rgBasicH(W,M,M.c.combo[0]);rgBasicFire(W,M,h,0);window.__n++},260)})()"%brk)
        pg.wait_for_timeout(1500);pg.screenshot(path='/home/claude/chk/s16/dummy_%s.png'%tag);pg.wait_for_timeout(1700)
        r=pg.evaluate("(()=>{clearInterval(window.__iv);const f=W.foes.find(g=>g.dmy),M=W.party[W.act];return {dps:Math.round(f.dps),hp:f.hp===f.max||f.max-f.hp<1e6,x:f.x,awk:!!M.awk,qi:Math.round(M.qi),n:window.__n,dead:!!f.dead}})()");print('  ',tag,r)
        ok(r['dps']>0 and not r['dead'] and r['awk']==(brk==5),'돌파 %d: 맞으면 초당 피해가 뜬다(%d), 쓰러지지 않는다'%(brk,r['dps']));pg.wait_for_timeout(3400)
        if brk==0:d0=r['dps']
        else:ok(r['dps']>d0*1.2,'각성 상태가 초당 피해가 더 크다 %d → %d'%(d0,r['dps']))
    ok(abs(pg.evaluate("W.foes.find(g=>g.dmy).x")-d['x'])<.5,'허수아비는 밀리지 않는다')
    pg.evaluate("(()=>{const M=W.party[W.act];M.qi=100;runSkill(W,M,fmUlt(M),'ult')})()");pg.wait_for_timeout(300);pg.screenshot(path='/home/claude/chk/s16/dummy_ult.png');pg.wait_for_timeout(1500)
    pg.evaluate("paused=true;rgTab='go';rgHub()");pg.wait_for_timeout(300);ok(pg.evaluate("document.getElementById('pRgHub').classList.contains('on')"),'객잔 창이 그대로 열린다')
    r=pg.evaluate("(()=>{show(null);paused=false;const ok=rgStart(W,W.team[0]);takeEvents(W);return {ok,dm:W.foes.filter(f=>f.dmy).length,rg:!!W.party[W.act].rg}})()");pg.wait_for_timeout(500);ok(r['ok'] and r['dm']==0 and r['rg'],'던전에 들어가면 허수아비는 없다 '+str(r))
    ok(not errs,'오류 없음 '+str(errs[:2]));b.close()
print('허수아비 시험 '+('모두 통과' if not bad else '실패 %d'%len(bad)))
