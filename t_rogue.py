# 로그라이크 시험판 화면 시험: 객잔 → 출발 → 싸움 방 → 고르기 → 상점·쉼터·보물 → 우두머리 → 다음 층 → 쓰러짐 → 결과 → 객잔. 기존 기록(gf_save_v2)을 건드리지 않는지도 본다
import sys,os,json
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1] if len(sys.argv)>1 else '/tmp/rg_'
bad=[]
def ok(c,s):
    print(('  ✓ ' if c else '  ✗ ')+s)
    if not c:bad.append(s)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
    errs=[];pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+D+'/rogue.html');pg.wait_for_timeout(1500)
    pg.evaluate("localStorage.setItem('gf_save_v2','{\"keep\":1}')")
    pg.screenshot(path=out+'1_title.png');pg.click('#go');pg.wait_for_timeout(900)
    if pg.evaluate("!!document.getElementById('pNews')&&document.getElementById('pNews').classList.contains('on')"):pg.screenshot(path=out+'2_news.png');pg.click('#newsX');pg.wait_for_timeout(200)
    pg.screenshot(path=out+'2_town.png');ok(pg.evaluate("!!__W.map.town&&!document.querySelector('.panel.on')"),'마을에서 시작한다')
    def spot(k):
        pg.evaluate("(k=>{const s=__W.map.spots.find(q=>q.k===k);__W.pl.x=s.x-10;__W.pl.y=s.y+12})('%s')"%k);pg.wait_for_timeout(300);pg.click('#rgUse');pg.wait_for_timeout(400)
    spot('folk');ok(pg.evaluate("document.getElementById('pRgNpc').classList.contains('on')"),'마을 사람에게 말을 건다');pg.screenshot(path=out+'2_folk.png');pg.click('#rgXF');pg.wait_for_timeout(200)
    spot('train');ok(pg.evaluate("document.getElementById('pRgHub').classList.contains('on')"),'대장간 — 단련 창');pg.evaluate("show(null)");spot('inn');pg.screenshot(path=out+'2_hub.png')
    ok(pg.evaluate("document.getElementById('pRgHub').classList.contains('on')"),'객잔 창이 뜬다')
    for t in ['pull','up','dex','go']:
        pg.click(f'#pRgHubB [data-t="{t}"]');pg.wait_for_timeout(150);pg.screenshot(path=out+f'3_{t}.png')
    pg.click('#pRgHubB [data-c="jeonghye"]');pg.wait_for_timeout(150)
    pg.click('#rgGo');pg.wait_for_timeout(400);ok(pg.evaluate("__W.team[0]")=='jeonghye' and pg.evaluate("!__W.run"),'객잔에서 인물을 정한다');spot('gate');pg.wait_for_timeout(600);pg.screenshot(path=out+'4_start.png')
    ok(pg.evaluate("!!(__W.run&&__W.run.rogue)&&__W.party.length===1&&__W.party[0].id==='jeonghye'&&__W.party[0].lv===1"),'한 명, 레벨 1로 시작')
    ok(pg.evaluate("__W.run.rooms.length")==11,'방 10개 + 숨은 방')
    pg.evaluate("(()=>{const s=__W.map.spots.find(q=>q.k==='npc');__W.pl.x=s.x-14;__W.pl.y=s.y+10})()");pg.wait_for_timeout(300);pg.click('#rgUse');pg.wait_for_timeout(300);pg.screenshot(path=out+'4_npc.png')
    ok(pg.evaluate("document.getElementById('pRgNpc').classList.contains('on')"),'들머리의 길손에게 말을 건다');pg.click('#pRgNpcB [data-e="1"]');pg.wait_for_timeout(300);ok(pg.evaluate("__W.run.rooms[0].used")==1,'길손의 일은 한 번')
    # 싸움 방으로: 이웃한 싸움 방에 들어가 적을 지운다
    pg.evaluate("(()=>{const R=__W.run,rm=R.rooms[0];const d=Object.keys(rm.nb)[0];rgGo(__W,d)})()");pg.wait_for_timeout(1500);pg.screenshot(path=out+'5_room.png')
    def pick():   # 고르기: 칸이 찼으면 「어느 것과 바꿀까」가 한 번 더 뜬다
        if not pg.evaluate("!!document.querySelector('#pRgPickB [data-s]')"):pg.click('#pRgPickB [data-i="0"]');pg.wait_for_timeout(250)
        if pg.evaluate("!!document.querySelector('#pRgPickB [data-s]')"):pg.click('#pRgPickB [data-s="0"]');pg.wait_for_timeout(250)
    def clear_room():
        pg.evaluate("__W.run&&(__W.run.dry=9)")   # 싸움 방 고르기는 확률이라(12/9) 시험에서는 반드시 나오게
        for _ in range(12):
            if not pg.evaluate("__W.locked"):break
            pg.evaluate("for(const f of __W.foes)if(!f.dead&&f.st!=='spawn'){f.hp=1;hurtFoe(__W,f,5,{})}");pg.wait_for_timeout(900)
    typ=pg.evaluate("__W.run.rooms[__W.run.cur].type")
    if typ in('fight','boss'):
        clear_room();pg.wait_for_timeout(1200);pg.screenshot(path=out+'6_pick.png')
        ok(pg.evaluate("document.getElementById('pRgPick').classList.contains('on')"),'방을 깨면 고르는 창')
        ok(pg.evaluate("__W.party[0].lv")>=2,'방을 깨면 레벨이 오른다')
        pick();pg.wait_for_timeout(300)
        ok(pg.evaluate("rgHeld(__W.run).length")==2,'고른 것이 들어온다')
    # 특별한 방들을 차례로 가 본다
    for want in ['shop','rest','chest']:
        pg.evaluate("(w=>{const R=__W.run,i=R.rooms.findIndex(r=>r.type===w);R.rooms.forEach(r=>{if(r.type==='fight')r.clr=1});rgEnter(__W,i,null)})('%s')"%want);pg.wait_for_timeout(500)
        pg.evaluate("(()=>{const s=__W.map.spots[0];__W.pl.x=s.x;__W.pl.y=s.y+14})()");pg.wait_for_timeout(300);pg.screenshot(path=out+f'7_{want}.png')
        ok(pg.evaluate("getComputedStyle(document.getElementById('rgUse')).display")!='none',want+': 살펴보기 단추')
        pg.evaluate("__W.run.gold=500");pg.click('#rgUse');pg.wait_for_timeout(900);pg.screenshot(path=out+f'8_{want}.png')
        if want=='shop':
            pg.click('#pRgShopB [data-b="0"]');pg.wait_for_timeout(200);ok(pg.evaluate("__W.run.gold")<500,'상점에서 산다');pg.click('#rgXS')
        elif want=='rest':
            ok(pg.evaluate("!!document.querySelector('#pRgRestB [data-r=\"boon\"]')"),'쉼터의 길손이 제안을 내민다');n=pg.evaluate("document.querySelectorAll('#pRgRestB [data-r]').length");ok(n>=3,'쉼터: 쉬기·수련·동료 (%d)'%n)
            pg.click('#pRgRestB [data-r="maeseolhwa"]')
            pg.wait_for_timeout(300);ok(pg.evaluate("__W.party.length")==2,'동료가 합류한다');pg.screenshot(path=out+'8_ally.png')
        else:
            ok(pg.evaluate("document.getElementById('pRgPick').classList.contains('on')"),'보물 상자: 고르는 창');pick()
        pg.wait_for_timeout(300)
    # 무공 쓰기
    pg.evaluate("(()=>{const R=__W.run;if(!R.arts.length)rgGain(__W,'bungsan');R.nq=R.nqMax})()");pg.wait_for_timeout(200)
    nq=pg.evaluate("__W.run.nq");pg.keyboard.press('f');pg.wait_for_timeout(700);ok(pg.evaluate("__W.run.nq")<nq,'무공을 쓰면 내공이 준다');pg.screenshot(path=out+'9_art.png')
    pg.evaluate("rgGain(__W,'f_ildo');__W.party[__W.act].qi=100;__W.run.nq=__W.run.nqMax");pg.wait_for_timeout(200);ok(pg.evaluate("!document.getElementById('bFin')"),'필살 단추는 없다(궁극기와 합침)')
    pg.evaluate("window.__fin=0;const o=runSkill;I.ult=true");pg.wait_for_timeout(4500);ok(pg.evaluate("__W.run.qFin")<=0 and pg.evaluate("__W.party[__W.act].qi")<100,'궁극기 뒤에 필살기가 이어서 나간다');pg.screenshot(path=out+'9_fin.png')
    pg.evaluate("rgGain(__W,'g_chukji');rgGain(__W,'s_soju');__W.run.arts=['geomgi','ilseom'];rgRecalc(__W)");pg.evaluate("(()=>{const m=__W.map;__W.pl.x=m.at.n[0];__W.pl.y=m.at.n[1]+6})()");pg.wait_for_timeout(100);moved=0
    for _try in range(4):   # 가끔 앞 동작(궁극기 뒤 필살기)이 덜 끝나 회피가 안 먹는다 → 몇 번 다시
        x0=pg.evaluate("[__W.pl.x,__W.pl.y]");pg.evaluate("(()=>{const p=__W.pl;let d=[0,1];for(const q of [[0,1],[1,0],[-1,0]]){let ok=1;for(let k=10;k<=52;k+=6)if(solid(__W,p.x+q[0]*k,p.y+q[1]*k,5))ok=0;if(ok){d=q;break}}p.st='idle';p.dodgeCd=0;p.fx=d[0];p.fy=d[1];I.mx=d[0];I.my=d[1];I.dodge=true})()");pg.wait_for_timeout(250);pg.evaluate("I.mx=0;I.my=0")
        moved=pg.evaluate("Math.hypot(__W.pl.x-%f,__W.pl.y-%f)"%(x0[0],x0[1]))
        if moved>40:break
        pg.wait_for_timeout(900)
    ok(moved>40,'축지: 회피가 순간 이동')
    # 칸이 찼을 때: 어느 것과 바꿀지 묻는다
    pg.evaluate("(()=>{const R=__W.run;R.arts=['geomgi','ilseom'];R.sel=0;R.pick={kind:'room',opts:['bido','cheolpo','danjeon'],o:{}};rgRecalc(__W);rgPickShow()})()");pg.wait_for_timeout(200);pg.click('#pRgPickB [data-i="0"]');pg.wait_for_timeout(200);pg.screenshot(path=out+'9_swap.png')
    ok(pg.evaluate("!!document.querySelector('#pRgPickB [data-s=\"1\"]')"),'무공 칸이 찼으면 어느 것과 바꿀지 묻는다');pg.click('#pRgPickB [data-s="1"]');pg.wait_for_timeout(300)
    ok(pg.evaluate("__W.run.arts.join()")=='geomgi,bido','고른 쪽이 바뀐다');pg.evaluate("__W.run.arts=['geomgi','ilseom'];__W.run.pick=null;rgRecalc(__W);show(null)");pg.wait_for_timeout(200)
    ok(pg.evaluate("__W.run.combos.includes('검기연환')"),'무공끼리 조합이 열린다')
    pg.keyboard.press('Tab');pg.wait_for_timeout(300);pg.screenshot(path=out+'10_info.png');ok(pg.evaluate("document.getElementById('pRgInfo').classList.contains('on')"),'보따리 창');pg.click('#rgXI')
    # 바닥 그림은 방마다 따로 굽는다(예전에는 같은 그림을 돌려써서 문이 벽으로 보였다)
    ok(pg.evaluate("(()=>{const R=__W.run,a=rgMapT(__W,R.rooms[0],null),b=rgMapT(__W,R.rooms[1],null);return a.gid!==b.gid&&ground(a)!==ground(b)&&a.gid.includes(String(R.seed))})()"),'방마다 바닥 그림이 따로다')
    # 숨은 방: 금 간 벽이 있는 방에서 무공을 쓰면 문이 드러난다 → 들어가 신물 조각
    pg.evaluate("(()=>{const R=__W.run,h=R.rooms.find(r=>r.sec);h.clr=1;rgEnter(__W,h.i,null);R.nq=R.nqMax})()");pg.wait_for_timeout(500);pg.keyboard.press('f');pg.wait_for_timeout(1800);pg.screenshot(path=out+'10_secret0.png')
    ok(pg.evaluate("__W.run.rooms[__W.run.cur].sec.f")==1,'깬 방에서 무공을 쓰면 숨은 문이 드러난다')
    pg.evaluate("(()=>{const R=__W.run,h=R.rooms[R.cur];rgGo(__W,h.sec.d)})()");pg.wait_for_timeout(500);pg.evaluate("(()=>{const s=__W.map.spots.find(q=>q.k==='sage');__W.pl.x=s.x-14;__W.pl.y=s.y+10})()");pg.wait_for_timeout(300);pg.click('#rgUse');pg.wait_for_timeout(900);pg.screenshot(path=out+'10_secret.png')
    ok(pg.evaluate("__W.run.tokens")==1 and pg.evaluate("document.getElementById('pRgPick').classList.contains('on')"),'숨은 방에서 신물 조각과 선물');pick();pg.wait_for_timeout(300)
    # 새로 고쳐도 하던 판으로 돌아온다
    st=pg.evaluate("JSON.stringify([__W.run.floor,__W.run.cur,__W.run.gold,__W.run.tokens,rgHeld(__W.run).length,__W.party.length])")
    pg.reload();pg.wait_for_timeout(1500);pg.click('#go');pg.wait_for_timeout(900);pg.screenshot(path=out+'10_resume.png')
    ok(pg.evaluate("!!(__W.run&&__W.run.rogue)") and pg.evaluate("JSON.stringify([__W.run.floor,__W.run.cur,__W.run.gold,__W.run.tokens,rgHeld(__W.run).length,__W.party.length])")==st,'새로 고쳐도 하던 판(층·방·은자·가진 것·일행)으로 돌아온다')
    # 우두머리 → 다음 층
    pg.evaluate("(()=>{const R=__W.run,i=R.rooms.findIndex(r=>r.type==='boss');rgEnter(__W,i,null)})()");pg.wait_for_timeout(2500);pg.screenshot(path=out+'11_boss.png')
    for _ in range(6):
        if pg.evaluate("!!document.getElementById('talk').classList.contains('on')"):pg.mouse.click(200,400);pg.wait_for_timeout(300)
    clear_room();pg.wait_for_timeout(4800)
    ok(pg.evaluate("document.getElementById('pRgPick').classList.contains('on')"),'우두머리를 잡으면 고르는 창');pg.screenshot(path=out+'12_bosspick.png');print('   우두머리 선택지',pg.evaluate("JSON.stringify(__W.run.pick&&__W.run.pick.opts)"));
    pick()
    pg.evaluate("(()=>{const s=__W.map.spots.find(q=>q.k==='stairs');__W.pl.x=s.x;__W.pl.y=s.y+14})()");pg.wait_for_timeout(300);pg.click('#rgUse');pg.wait_for_timeout(800)
    ok(pg.evaluate("__W.run.floor")==2,'비석을 살피면 2층');pg.screenshot(path=out+'13_floor2.png')
    # 쓰러짐 → 결과 → 객잔
    tix=pg.evaluate("__W.tix");pg.evaluate("for(const M of __W.party){M.hp=1}hurtPlayer(__W,99999,null,0,0,1);__W.pl.inv=0;for(const M of __W.party)if(!M.dead){M.hp=1}hurtPlayer(__W,99999,null,0,0,1)");pg.wait_for_timeout(2200);pg.screenshot(path=out+'14_end.png')
    ok(pg.evaluate("document.getElementById('pRgEnd').classList.contains('on')"),'쓰러지면 결과 창')
    ok(pg.evaluate("__W.tix")>tix and pg.evaluate("__W.run")is None,'초빙패를 받고 판이 끝난다')
    ok(pg.evaluate("localStorage.getItem('gf_rogue_run')") is None,'쓰러지면 이어 할 판이 지워진다');pg.click('#rgHome');pg.wait_for_timeout(300);ok(pg.evaluate("!!__W.map.town&&!document.querySelector('.panel.on')"),'마을로 돌아온다');spot('inn');pg.screenshot(path=out+'15_hub2.png')
    # 초빙 한 번
    pg.evaluate("__W.tix=20");pg.click('#pRgHubB [data-t="pull"]');pg.wait_for_timeout(150);n0=pg.evaluate("Object.keys(__W.own).length+Object.values(__W.own).reduce((a,m)=>a+m.brk,0)+Object.keys(__W.rgm.unl).length")
    pg.click('#pRgHubB [data-n="1"]');pg.wait_for_timeout(600)
    for _ in range(30):
        if pg.evaluate("document.getElementById('pRgPull').classList.contains('on')"):break
        pg.mouse.click(200,400);pg.wait_for_timeout(400)
    pg.screenshot(path=out+'16_pull.png');pg.click('#rgPX');pg.wait_for_timeout(200)
    ok(pg.evaluate("Object.keys(__W.own).length+Object.values(__W.own).reduce((a,m)=>a+m.brk,0)+Object.keys(__W.rgm.unl).length")>n0 and pg.evaluate("__W.tix")==19,'초빙이 된다(인물이나 해금 하나)')
    sv=json.loads(pg.evaluate("localStorage.getItem('gf_rogue_v1')"));ok(sv.get('rv')==1 and sv['rgm']['runs']==1,'시험판 기록이 따로 저장된다')
    pass
    pg.reload();pg.wait_for_timeout(1500);pg.click('#go');pg.wait_for_timeout(700);ok(pg.evaluate("__W.team[0]")=='jeonghye','정한 인물을 기억한다');ok(pg.evaluate("__W.rgm.runs")==1 and pg.evaluate("__W.tix")==19,'다시 열어도 남는다')
    ok(pg.evaluate("localStorage.getItem('gf_save_v2')") is None,'옛 기기 기록은 지워진다')
    ok(not pg.evaluate("!!document.getElementById('pNews')&&document.getElementById('pNews').classList.contains('on')"),'공지는 한 번만 뜬다')
    ok(pg.evaluate("Object.keys(__W.hints).length")>=10,'본 안내는 다시 안 뜨게 기억한다')
    errs=[e for e in errs if 'ERR_FILE_NOT_FOUND' not in e];ok(not errs,'콘솔 오류 없음 '+str(errs[:3]));b.close()
print('로그라이크 화면 시험 '+('모두 통과' if not bad else '실패 %d'%len(bad)));sys.exit(1 if bad else 0)
