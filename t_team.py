# 편성·초빙 화면 시험 + 새 문파 기술이 화면에서 오류 없이 도는지
import os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
    errs=[];pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+D+'/field.html');pg.wait_for_timeout(1800);pg.click('#go');pg.wait_for_timeout(300)
    print('처음 편성:',pg.evaluate('__W.team.join()'),'| 초빙패',pg.evaluate('__W.tix'),'| 모닥불 옆 단추(쉰다·편성):',pg.is_visible('#rest'),pg.is_visible('#team'))
    # 초빙
    pg.evaluate('(()=>{const p=__W.pl;p.x=__W.map.inn[0]+14;p.y=__W.map.inn[1]+6})()');pg.wait_for_timeout(300);pg.screenshot(path='/tmp/gf_t0.png')
    pg.tap('#inn');pg.wait_for_timeout(200);pg.tap('#gachaBox button[data-n="10"]');pg.wait_for_timeout(500);pg.tap('#gskip');pg.wait_for_timeout(200);pg.screenshot(path='/tmp/gf_t1.png')
    print('열 번 뽑은 뒤: 패',pg.evaluate('__W.tix'),'| 가진 사람',pg.evaluate('Object.keys(__W.own).length'),'| 결과 줄',pg.locator('.pull').count(),'| 열 번 단추 꺼짐:',pg.is_disabled('#gachaBox button[data-n="10"]'))
    pg.tap('#gachaX')
    # 시험용 전원 얻기 → 편성
    pg.tap('#bHelp');[pg.click('#helpT') for _ in range(7)];pg.tap('#tAll');pg.tap('#helpX');pg.evaluate('(()=>{const p=__W.pl;p.x=__W.map.fire[0]+16;p.y=__W.map.fire[1]+10})()');pg.wait_for_timeout(300)
    pg.tap('#team');pg.wait_for_timeout(200);[(pg.tap('.cc[data-id="%s"]'%i),pg.wait_for_timeout(450),pg.tap('.cc[data-id="%s"]'%i),pg.wait_for_timeout(200),pg.tap('[data-ps="%d"]'%n),pg.wait_for_timeout(200)) for n,i in enumerate(['wudang5','heukryeon','ice5'])]
    pg.wait_for_timeout(200);pg.screenshot(path='/tmp/gf_t2.png',full_page=False);print('편성 뒤:',pg.evaluate('__W.team.join()'),'| 화면 카드:',pg.locator('.pc').count())
    pg.tap('#teamX');pg.wait_for_timeout(200)
    # 산채에서 세 사람 기술·궁극기
    pg.evaluate('startRun(__W);__W.party.forEach(m=>{m.lv=9;calcStats(m);m.hp=m.max;m.qi=100})');pg.wait_for_timeout(1500)
    pg.keyboard.down('ArrowUp');pg.wait_for_timeout(900);pg.keyboard.up('ArrowUp');pg.keyboard.press('l');pg.wait_for_timeout(250);pg.screenshot(path='/tmp/gf_t3.png')   # 무당 받아넘기기 자세
    pg.wait_for_timeout(600);pg.keyboard.press('i');pg.wait_for_timeout(1300);pg.screenshot(path='/tmp/gf_t4.png');pg.wait_for_timeout(900)
    pg.keyboard.press('2');pg.wait_for_timeout(200);pg.keyboard.down('j');pg.wait_for_timeout(1600);pg.keyboard.up('j');mk=pg.evaluate('__W.party[1].maki');pg.screenshot(path='/tmp/gf_t5.png');pg.keyboard.press('l');pg.wait_for_timeout(500)
    pg.keyboard.press('i');pg.wait_for_timeout(1500);pg.wait_for_timeout(900)
    pg.keyboard.press('3');pg.wait_for_timeout(1100);pg.keyboard.press('l');pg.wait_for_timeout(700);pg.screenshot(path='/tmp/gf_t6.png');pg.keyboard.press('i');pg.wait_for_timeout(1700);pg.screenshot(path='/tmp/gf_t7.png')
    print('흑련 마기(때린 뒤):',round(mk,2),'| 지금 나온 사람:',pg.evaluate('__W.party[__W.act].c.n'),'| 남은 적:',pg.evaluate('__W.foes.filter(f=>!f.dead).length'))
    # 45명 전원: 한 명씩 기술·궁극기를 화면에서 써 본다(그리기 오류 잡기)
    pg.evaluate('leaveRun(__W)');n=0
    for cid in pg.evaluate('CHAR_IDS'):
        pg.evaluate("(id)=>{setTeam(__W,[id]);const m=__W.party[0];m.qi=100;m.skCd=0;const p=__W.pl;p.x=16*16+8;p.y=30*16;__W.foes.forEach(f=>{if(!f.dead&&f.k==='wolf'){f.hp=f.max*9;f.max=f.hp}});__I.skill=true}",cid)
        pg.keyboard.down('j');pg.wait_for_timeout(450);pg.evaluate('__I.ult=true');pg.wait_for_timeout(700);pg.keyboard.up('j');pg.evaluate("(()=>{const p=__W.pl;p.st='idle';p.hide=false;__W.freeze=0;__W.party[0].hp=__W.party[0].max;__W.over=false})()");n+=1
    pg.screenshot(path='/tmp/gf_t8.png');print('한 명씩 써 본 사람 수:',n,'| 오류:',errs or '없음');b.close()
