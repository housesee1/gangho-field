# 풀돌 각성 화면 시험: 5돌파가 되는 뽑기 → 한계돌파 화면(각성 전 그림) → 각성 영상 → 각성 화면(각성 그림) → 그 뒤 객잔·겉화면 그림이 각성 그림. 영상이 없을 때도 넘어간다.
#   python3 t_awake.py http://localhost:8766/   (rogue.html 을 index.html 로, awake_danchaeun.mp4 를 옆에 둔 곳)
import sys
from playwright.sync_api import sync_playwright
U=sys.argv[1];S='/home/claude/chk/s16/';bad=[]
def ok(c,s):
    print(('  ✓ ' if c else '  ✗ ')+s)
    if not c:bad.append(s)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True);pg=c.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.goto(U);pg.wait_for_timeout(1500);pg.click('#go');pg.wait_for_timeout(900)
    if pg.evaluate("document.getElementById('pNews').classList.contains('on')"):pg.click('#newsX');pg.wait_for_timeout(200)
    ok(pg.evaluate("Object.keys(ILMA).length")==15 and pg.evaluate("!!IM.ila_tang5"),'각성 그림 15장이 들어 있다')
    def run(cid,tag):
        pg.evaluate("(()=>{if(!W.own['%s'])W.own['%s']=mkMember('%s');W.own['%s'].brk=5;show(null);paused=true;window.__gdone=0;gachaShow([{t:'char',id:'%s',star:5,res:'brk',brk:5}],()=>{window.__gdone=1})})()"%((cid,)*5))
        seen=[];info={}
        for i in range(200):
            ph=pg.evaluate("GA&&GA.ph");
            if not seen or seen[-1]!=ph:seen.append(ph)
            if ph is None:break
            if ph in('intro','video','wait','cvideo','cwait'):pg.mouse.click(195,300)
            elif ph=='line':
                if pg.evaluate("GA.lt")>.5:pg.mouse.click(195,300)
            elif ph=='reveal':
                res=pg.evaluate("GA.res[GA.i].res")
                if res=='brk' and 'brk' not in info:
                    pg.wait_for_timeout(1300);info['brk']=pg.evaluate("IMG['il_%s']===AWK0['%s']?.u||!AWK['%s']"%(cid,cid,cid));pg.screenshot(path=S+tag+'_1brk.png');pg.mouse.click(195,300)
                elif res=='awake' and 'awake' not in info:
                    pg.wait_for_timeout(1300);info['awake']=pg.evaluate("IMG['il_%s']===IMG['ila_%s']&&ILM['%s']===ILMA['%s']"%((cid,)*4));pg.screenshot(path=S+tag+'_3awake.png');pg.mouse.click(195,300)
                else:pg.mouse.click(195,300)
            elif ph=='avideo' and 'v' not in info:
                pg.wait_for_timeout(1600);info['v']=pg.evaluate("(()=>{const v=document.getElementById('gvid');return {t:v.currentTime,paused:v.paused,w:v.videoWidth,fit:v.style.objectFit,disp:v.style.display,src:v.currentSrc.split('/').pop().slice(0,30)}})()");pg.screenshot(path=S+tag+'_2video.png');pg.mouse.click(195,300)
            pg.wait_for_timeout(200)
        return seen,info
    seen,info=run('danchaeun','dan');print('   ',seen,info)
    ok('avideo' in seen and info.get('v') and info['v']['t']>.5 and not info['v']['paused'] and info['v']['w']==1188 and info['v']['fit']=='contain','각성 영상이 재생된다')
    ok(info.get('brk') is True,'한계돌파 화면은 각성 전 그림');ok(info.get('awake') is True,'각성 화면은 각성 그림')
    ok(pg.evaluate("window.__gdone===1 && AWK.danchaeun===true"),'끝난 뒤 각성 그림이 유지된다')
    seen2,info2=run('ice5','ice');print('   ',seen2,info2)
    ok('avideo' not in seen2 and info2.get('awake') is True and pg.evaluate("window.__gdone===1"),'영상 파일이 없어도 각성 화면으로 넘어간다')
    pg.evaluate("rgSel='danchaeun';rgTab='go';paused=true;rgHub()");pg.wait_for_timeout(500);pg.screenshot(path=S+'hub_awake.png')
    ok(pg.evaluate("document.querySelector('.rghero').innerHTML.includes(IMG.ila_danchaeun.slice(0,60))"),'객잔 인물 그림이 각성 그림')
    pg.evaluate("W.own.danchaeun.brk=4;awkSync(W)");ok(pg.evaluate("AWK.danchaeun===false&&IMG.il_danchaeun===AWK0.danchaeun.u&&ILM.danchaeun===AWK0.danchaeun.m"),'돌파가 5 아래면 원래 그림으로 돌아온다');
    pg.evaluate("W.own.danchaeun.brk=5;awkSync(W)");ok(pg.evaluate("AWK.danchaeun===true"),'다시 5면 각성 그림')
    ok(pg.evaluate("!AWK.maeseolhwa&&IMG.il_maeseolhwa!==IMG.ila_maeseolhwa"),'다른 인물은 그대로')
    # 다시 보기
    pg.evaluate("rgSel='danchaeun';rgTab='go';rgSub='info';paused=true;rgHub()");pg.wait_for_timeout(400)
    ok(pg.evaluate("document.querySelectorAll('#pRgHub [data-rv]').length")==2,'각성한 인물: 등장·각성 영상 버튼 둘')
    pg.click('#pRgHub [data-rv^="awake_"]');pg.wait_for_timeout(2200);vi=pg.evaluate("(()=>{const v=document.getElementById('gvid');return {t:v.currentTime,paused:v.paused,disp:v.style.display,on:document.getElementById('gacha').classList.contains('on'),rp:!!RP}})()");pg.screenshot(path=S+'replay.png')
    ok(vi['on'] and vi['rp'] and vi['t']>.5 and not vi['paused'],'각성 영상 다시 보기가 재생된다 '+str(vi))
    pg.mouse.click(195,400);pg.wait_for_timeout(500);ok(pg.evaluate("!RP&&!document.getElementById('gacha').classList.contains('on')&&document.getElementById('pRgHub').classList.contains('on')"),'누르면 닫히고 객잔으로 돌아온다')
    pg.click('#pRgHub [data-rv^="char_"]');pg.wait_for_timeout(2000);ok(pg.evaluate("!!RP&&document.getElementById('gvid').currentTime>.4"),'등장 영상 다시 보기가 재생된다');pg.click('#gskip');pg.wait_for_timeout(400);ok(pg.evaluate("!RP&&document.getElementById('pRgHub').classList.contains('on')"),'닫기 버튼으로 닫힌다')
    pg.evaluate("rgSel='maeseolhwa';rgHub()");pg.wait_for_timeout(300);ok(pg.evaluate("document.querySelectorAll('#pRgHub [data-rv]').length")==1,'각성 안 한 인물: 등장 영상 버튼만')
    pg.click('#pRgHub [data-rv^="char_"]');pg.wait_for_timeout(1500);ok(pg.evaluate("!RP&&document.getElementById('pRgHub').classList.contains('on')"),'영상 파일이 없으면 알림만 뜨고 객잔으로 돌아온다')
    ok(not errs,'오류 없음 '+str(errs[:2]));b.close()
print('각성 시험 '+('모두 통과' if not bad else '실패 %d'%len(bad)));sys.exit(1 if bad else 0)
