/* ───────── 조작·HUD·흐름 ───────── */
const $=id=>document.getElementById(id);
const I={mx:0,my:0,atk:false,atkP:false,dodge:false,skill:false,ult:false,swap:-1,aiming:false,ax:0,ay:-1};
const AIMS={auto:['자동','가장 가까운 적을 알아서 겨눈다.'],dir:['방향 보정','조이스틱을 민 쪽의 적을 겨눈다. 그쪽에 적이 없으면 민 방향으로 나간다. 가만히 서면 가까운 적.'],drag:['끌어서 조준','공격 단추를 누른 채 끌면 그 방향으로 쏜다. 끌지 않으면 자동.']};
const UFX={always:'매번',first:'방마다 처음만',off:'끔'};
function setAuto(k){W.autoAtk=k!=='off';try{localStorage.setItem('gf_auto',W.autoAtk?'on':'off')}catch(e){}for(const b of document.querySelectorAll('#autoBox button'))b.classList.toggle('pri',(b.dataset.k==='on')===W.autoAtk)}
function setUfx(k){if(!UFX[k])k='always';W.ultFx=k;try{localStorage.setItem('gf_ultfx',k)}catch(e){}for(const b of document.querySelectorAll('#ufxBox button'))b.classList.toggle('pri',b.dataset.k===k)}
function setAim(k){if(!AIMS[k])k='dir';W.aimMode=k;try{localStorage.setItem('gf_aim',k)}catch(e){}for(const b of document.querySelectorAll('#aimBox button'))b.classList.toggle('pri',b.dataset.k===k);$('aimD').textContent=AIMS[k][1]}
let W=null,paused=true,lastT=0,toastT=0,fromTitle=false;
/* 겉화면: 산문 그림 위에 가진 ★5(없으면 아무 ★5) 한 사람의 일러스트를 세운다 */
function buildTitle(sv){if(ROGUE&&W)awkSync(W);const all=CHAR_IDS.filter(id=>CHARS[id].star===5&&IMG['il_'+id]&&(!ROGUE||rgPlayable(id))),mine=all.filter(id=>W.own[id]),pool=mine.length?mine:all,id=pool[Math.floor(Math.random()*pool.length)];
  if(IMG.bg_title)$('tBg').style.backgroundImage=`url(${IMG.bg_title})`;if(id){const full=!!(ILM[id]&&ILM[id].bg);$('tCh').style.backgroundImage=`url(${IMG['il_'+id]})`;$('tCh').classList.toggle('full',full);$('tBg').classList.toggle('blur',full);if(full)$('tBg').style.backgroundImage=`url(${IMG['il_'+id]})`;$('tCh').innerHTML=full&&typeof lvCanvas==='function'?lvCanvas(id,[0,0,640,960],640):''}   // 배경째 그린 그림: 같은 그림을 흐리게 깔고 그 위에 또렷하게
  $('go').textContent=sv?'이어서 한다':'강호로 나선다';const lv=Math.max(...W.party.map(M=>M.lv));$('tInfo').textContent=sv?`${REGION[W.reg].n} ${REGION[W.reg].tn} · 가진 사람 ${Object.keys(W.own).length}명 · 최고 Lv.${lv}`:'처음이라면 「놀이 방법」부터'}
const SAVE='gf_save_v2',SAVE_OLD='gf_save_v1';
function saveObj(){if(ROGUE)return rgSaveObj();const o={v:2,own:{},team:W.team,clears:W.clears,inv:W.inv,arms:{},equip:{},tix:W.tix,pity:W.pity,reg:W.reg,cleared:W.cleared,daily:W.daily,pullN:W.pullN,pick:W.pick,shard:W.shard,tower:W.tower,tomb:W.tomb,realm:W.realm,bimu:W.bimu,presets:W.presets,raid:W.raid,fin:W.fin,sect:W.sect,trial:W.trial,fest:W.fest,btalk:W.btalk,week:W.week,ach:W.ach,life:W.life,met:W.met,hints:W.hints,comp1:1,clearedH:W.clearedH,story:W.story,rankGot:W.rankGot};for(const k in W.arms)o.arms[k]=W.arms[k].plus;
  for(const id in W.own){const M=W.own[id];o.own[id]={lv:M.lv,xp:M.xp,brk:M.brk,mg:M.mg,tr:M.tr};if(M.arm)o.equip[id]=M.arm.k}return o}
let noSave=false;   // 서버 기록을 받아 다시 여는 동안에는 기기 기록을 덮어쓰지 않는다
function saveNow(){if(ROGUE){if(noSave)return;rgSave();if(typeof cloudTouch==='function')cloudTouch();return}if(!W||noSave||W.tr0)return;try{localStorage.setItem(SAVE,JSON.stringify(saveObj()))}catch(e){}if(typeof cloudTouch==='function')cloudTouch()}
function loadSave(){if(ROGUE)return rgLoad();try{const o=JSON.parse(localStorage.getItem(SAVE));if(o&&o.v===2)return o}catch(e){}try{const o=JSON.parse(localStorage.getItem(SAVE_OLD));if(o&&o.v===1)return o}catch(e){}return null}
function toast(s,t){const e=$('toast');e.textContent=s;e.classList.add('on');toastT=t||1.6}
function onMap(W){if(ROGUE){rgOnMap(W);return}const m=W.map,R=REGION[W.reg],sp=m.tower||m.week!=null||m.tomb!=null,ev=W.run&&(W.run.sect||W.run.trial);if(W.trialNew!=null){const n=W.trialNew;W.trialNew=null;toast(n?'시험장을 깼다 · 초빙패 +'+n:'시험장에서 나왔다',3)}$('where').textContent=ev&&m.room?(W.run.sect?SECT[W.run.sect].n+' 시련':CHARS[W.run.trial].n+' 시험장')+` ${m.idx+1}/${m.total} · ${m.name} · 적 Lv.${m.lv}`:sp?m.name+' · 적 Lv.'+m.lv:m.room?`${R.dun.n}${W.run&&W.run.hard?' 상급':''} ${m.idx+1}/${m.total} · ${m.name}`:m.name;$('hint').textContent=m.room?'':(m.hint||'');$('bMap').textContent=m.room?'포기':'지도';
  if(sp){toast(m.name,1.6);return}
  toast(m.room?(m.idx===0?(W.run&&W.run.hard?`${R.dun.n} 상급 · 적 Lv.${W.run.lv}`:`${R.dun.n} · 권장 Lv.${R.rec}`):m.name):`${R.tn} (${R.n})`,m.room&&m.idx===0?2.2:1.4)}
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const weekKey=()=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};   // 그 주 월요일 날짜
const dayNum=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000);
function daily(){if(ROGUE)return;if(W)weekTick(W,weekKey());if(W)festTick(W,dayNum());if(W&&dayTick(W,today())){takeEvents(W);toast('오늘의 초빙패 +'+GACHA.daily+' · 들판 정예와 특산이 다시 났다',3)}}
function onEvent(W,e){
  if(ROGUE&&rgEvent(W,e))return;
  if(e.k==='save')saveNow();
  else if(e.k==='team')buildHud();
  else if(e.k==='wave'&&e.n>1)toast(e.n+'번째 무리!');
  else if(e.k==='open')toast(W.map.boss?'우두머리를 쓰러뜨렸다!':'문이 열렸다 — 위로',2);
  else if(e.k==='bossIn')bossTalk(e.key,e.n);
  else if(e.k==='bossOut'){const T=BOSS_TALK[e.key];if(T)say(ENEMY[e.key],T.out,3)}
  else if(e.k==='over'){$('overH').textContent=W.run&&W.run.raid?'모두 쓰러졌다 — 입힌 피해 '+raidFmt(W.raidLast||0)+'은(는) 기록됐다':W.timeUp?'제한 시간이 다 됐다':'모두 쓰러졌다';setTimeout(()=>show('pOver'),700)}
  else if(e.k==='result'){const s=W.stats,mm=Math.floor(s.time/60),ss=Math.floor(s.time%60);
    $('resSub').style.display=W.map.tomb!=null||W.map.week!=null||(W.run&&(W.run.sect||W.run.trial))?'none':'';$('resAgain').style.display=$('resStay').style.display=W.run&&W.run.raid?'none':'';if(W.run&&W.run.raid)$('resSub').style.display='none';$('resT').textContent=W.run&&W.run.raid?'합동 토벌 — 입힌 피해 '+raidFmt(W.raidLast)+(W.raidNew?' · 오늘 최고!':' (오늘 최고 '+raidFmt(W.raid.d[W.run.day]||0)+')'):W.run&&W.run.trial?CHARS[W.run.trial].n+' 시험장을 깼다'+(W.first?' — 나가면 초빙패 +'+TRIAL_TIX:''):W.run&&W.run.sect?SECT[W.run.sect].n+' 시련을 깼다'+(W.first?' — 처음!':'')+(W.sealGot?' · '+SECT[W.run.sect].n+' 인장 +'+W.sealGot:' (오늘 인장은 더 없다)'):W.map.tomb!=null?ENEMY[TOMB[W.map.tomb][0]].n+'의 망령을 잠재웠다'+(W.first?' — 신병을 얻었다!':''):W.map.week!=null?'검귀 독고패를 쓰러뜨렸다'+(W.first?' — 이번 주 보상!':' (이번 주 보상은 이미 받음)'):REGION[W.reg].dun.n+(W.run&&W.run.hard?' 상급':'')+'을(를) 깼다'+(W.first?' — 처음!':'');$('resBox').innerHTML=`<div><span>걸린 시간</span><b>${mm}분 ${ss}초</b></div><div><span>입힌 피해</span><b>${s.dealt.toLocaleString()}</b></div><div><span>받은 피해</span><b>${s.taken.toLocaleString()}</b></div><div><span>간발 회피</span><b>${s.just}번</b></div><div><span>쓰러진 횟수</span><b>${s.falls}번</b></div><div><span>얻은 것</span><b>${Object.keys(W.loot||{}).map(k=>(MATS[k]||'초빙패')+' '+W.loot[k]).join(' · ')||'없음'}</b></div>`+(W.map.week==null&&W.map.tomb==null&&!(W.run&&(W.run.sect||W.run.trial))?`<div><span>던전 초빙패</span><b>하루 첫 판에만 나온다${W.loot&&W.loot.tix?'':' — 오늘은 이미 받았다'}</b></div>`:'')+(W.drop?(WEAPON[W.drop].tier===3?`<div><span style="color:#aef0ff">강호 십대 신병</span><b style="color:#aef0ff">${WEAPON[W.drop].n}</b></div><div><span>${WTYPE[WEAPON[W.drop].wt]} · 대장간에서 낀다</span><b style="font-weight:400;font-size:12px">${WEAPON[W.drop].sb}</b></div>`:`<div><span style="color:#f0c040">보구가 통째로 나왔다!</span><b style="color:#f0c040">${WEAPON[W.drop].n}</b></div>`):'');
    setTimeout(()=>show('pRes'),500)}}
/* 우두머리 대화. 처음 만나면 멈추고 주고받는다(누르면 넘어간다). 다시 만나면 한 줄만 잠깐 띄우고 싸움은 멈추지 않는다 */
let talkQ=null,sayT=0,talkDone=null;
function talkLine(who,name,col,art,txt,right){$('talk').className='on'+(right?' me':'');$('talkSp').style.backgroundImage=`url(${IMG[art]})`;$('talkN').textContent=name;$('talkN').style.color=col;$('talkT').textContent=txt}
function say(e,txt,t){if(talkQ)return;talkLine(0,e.n,'#ff8a7a',e.art,txt,false);$('talkH').textContent='';sayT=t||2.5}
function bossTalk(key,n){const T=BOSS_TALK[key],e=ENEMY[key];if(!T||!e)return;if(navigator.webdriver&&!window.__talkOn)return;
  if(n>1||W.map.tower){say(e,T.short,2.6);return}
  const M=W.party[W.act],c=M.c;talkQ=T.in.map(t=>[e.n,'#ff8a7a',e.art,t,false]).concat([[c.n,c.c,c.art,HERO_TALK[c.id]||SECT_TALK[c.sk0]||'…',true]]);paused=true;sayT=0;$('talkH').textContent='누르면 넘어간다';talkNext()}
function talkStart(lines){talkQ=lines.slice();paused=true;sayT=0;$('talkH').textContent='누르면 넘어간다';talkNext()}
/* 지방 이야기: 마을에 처음 왔을 때, 던전을 처음 깨고 돌아왔을 때 */
function storyTick(){if(!W||paused||talkQ||W.map.room||W.over||W.t<1.5||(navigator.webdriver&&!window.__talkOn))return;const r=W.reg,S=STORY[r];if(!S||fight(W))return;
  if(!W.story[r+'_in']){W.story[r+'_in']=1;if(W.cleared[r])return;saveNow();talkStart(S.in.map(l=>[l[0],'#ffe9a0',l[1],l[2],false]))}
  else if(W.cleared[r]&&!W.story[r+'_out']){W.story[r+'_out']=1;saveNow();talkStart(S.out.map(l=>[l[0],'#ffe9a0',l[1],l[2],false]))}}
let talkBack=null;   // 인연 이야기를 창에서 열었으면, 끝난 뒤 그 창의 보던 자리로 돌아간다
function talkNext(){if(!talkQ)return;const l=talkQ.shift();if(!l){talkQ=null;$('talk').className='';paused=false;if(talkDone){const f=talkDone;talkDone=null;f();return}if(talkBack){const b=talkBack;talkBack=null;if(b.id==='pTeam')buildTeam();show(b.id);const e=$(b.id);if(e)e.scrollTop=b.top}return}talkLine(0,l[0],l[1],l[2],l[3],l[4])}
function show(id){for(const p of document.querySelectorAll('.panel'))p.classList.toggle('on',p.id===id);paused=!!id;if(id&&tipCur){tipCur=null;$('tip').classList.remove('on')}}
function buildHud(){
  $('party').innerHTML=W.party.map((M,i)=>`<div class="pc" data-i="${i}"><div class="sp" style="background-image:url(${IMG[M.c.art]})"></div><em style="color:${ELEM[M.c.elem].c}">${ELEM[M.c.elem].n}</em><div class="hp"><i></i></div><div class="qi"><i style="background:${M.c.c}"></i></div><b></b></div>`).join('')+(W.canHap?'<div id="hap"><i></i><span>합격</span></div>':'');
  {const h=$('hap');if(h)h.addEventListener('pointerdown',ev=>{ev.preventDefault();if(W.hap>=100)I.joint=true})}
  for(const el of document.querySelectorAll('.pc'))el.addEventListener('pointerdown',ev=>{ev.preventDefault();I.swap=+el.dataset.i});}
const stars=n=>'★'.repeat(n);
/* 인물 그림 칸: 상반신 자리(ILM)에 맞춰 머리 꼭대기부터 보이게 자른다 */
function ilBox(c){const u=IMG['il_'+c.id],m=ILM[c.id];if(!u||!m)return '';const b=m.box||m.bust;
  return `<div class="ilb" style="background-image:url(${u});border-color:${c.c};aspect-ratio:${b[2]}/${b[3]};background-size:${(64000/b[2]).toFixed(1)}% auto;background-position:${(b[2]>=640?0:b[0]/(640-b[2])*100).toFixed(1)}% ${(b[1]/(960-b[3])*100).toFixed(1)}%">${typeof lvCanvas==='function'?lvCanvas(c.id,[b[2]>=640?0:b[0],b[1],Math.min(640,b[2]),b[3]]):''}</div>`}
const bioBox=c=>BIO[c.id]?`<p class="bio"><b style="color:${c.c}">「${BIO[c.id][0]}」</b> ${BIO[c.id][1]}</p>`:'';
function charCard(c,M){return ilBox(c)+`<div class="row"><div class="sp" style="background-image:url(${IMG[c.art]})"></div><div><b style="color:${c.c}">${c.n}</b> <span class="sub">${c.sect} · <span style="color:${ELEM[c.elem].c}">${ELEM[c.elem].n}</span> · <span style="color:#f0c040">${stars(c.star)}</span></span><br>
  <span class="sub">${M?`Lv.${M.lv}${M.brk?' · 돌파 '+M.brk:''} · 체력 ${M.max} · 공격 ${Math.round(M.atk)} · 방어 ${M.def}`:`체력 ${c.hp} · 공격 ${c.atk} · 방어 ${c.def} (Lv.1)`} · ${WTYPE[c.wt]}${M&&M.arm?': '+WEAPON[M.arm.k].n+(M.arm.plus?' +'+M.arm.plus:''):''}</span></div></div>
  ${bioBox(c)}
  <p><b>기술 「${c.sk.n}」</b> ${c.sk.d} <span class="sub">(${c.sk.cd}초)</span><br><b>궁극기 「${c.ult.n}」</b> ${c.ult.d}<br><b>고유 「${c.pas.n}」</b> ${c.pas.d}${c.gauge?'<br><span class="sub">마기: 기본 공격으로 쌓인다(최대 5). 하나마다 피해 +3%.</span>':''}${c.dev?`<br><b style="color:#f0c040">장치</b> ${c.dev}`:''}</p>`}
function buildHelp(){$('helpBox').innerHTML=W.party.map(M=>`<div class="hc">${charCard(M.c,M)}</div>`).join('');
  $('comboBox').innerHTML=COMBOS.map(c=>`<div class="cb"><b>${c[0]}</b><span>${c[1]}</span><span class="sub">${c[2]}</span></div>`).join('')}
/* 무공 강화 칸 (편성 창의 인물 정보 아래) */
/* 한계돌파 효과 칸: 1·3·5단계에 열리는 고유 효과. 열린 것은 밝게 */
function brkBox(c,M){const L=brkList(c);if(!L.length)return '';const b=M?M.brk:0;return `<div class="mg"><b>한계돌파 효과</b> <span class="sub">${BRK_FX[c.id]?'이 사람만의 효과':c.sect+' 공통'} · 지금 ${b}단계 · 단계마다 피해 +${pc(BRK_DM[c.star])}·체력 +${pc(BRK_HP[c.star])}${b?` (지금 피해 +${pc(BRK_DM[c.star]*b)})`:''}</span>${L.map((f,i)=>`<div style="margin-top:4px;${b>=BRK_AT[i]?'color:#fff':'color:#6b7280'}"><span style="color:${b>=BRK_AT[i]?'#f0c040':'#6b7280'}">${BRK_AT[i]}단계${b>=BRK_AT[i]?' ✓':''}</span> ${brkText(f)}</div>`).join('')}<div style="margin-top:4px;color:${b>=BRK_MAX?'#ffe45a':'#6b7280'}">${b>=BRK_MAX?'極 풀돌 ✓ ':'풀돌(5단계) '}발밑에 금빛 기운 · 금빛 컷인${c.star===5?' · 궁극기 끝에 「극의」 한 방 · 진영 능력 각성(두 배)':''}</div></div>`}
/* 인연 칸: 이 사람과 이어진 사람들. 지금 편성에 같이 있으면 밝게 */
function bondBox(c){const L=bondsOfChar(c.id).filter(b=>b.k==='bond'),inT=W.team.includes(c.id),mates=CHAR_IDS.filter(id=>id!==c.id&&CHARS[id].sk0===c.sk0);
  const chip=id=>{const o=CHARS[id];return `<button class="bch${W.own[id]?'':' no'}" data-go="${id}"><div class="sp" style="background-image:url(${IMG[o.art]})"></div><small style="color:${o.c}">${o.n}</small></button>`};
  return `<div class="mg"><b>인연</b> <span class="sub">같은 팀에 있으면 두 사람 모두 피해가 오른다. 싸우다 보면 합격 게이지가 차고, 가득 차면 「합격!」 단추를 눌러 합동 필살기를 쓴다. 얼굴을 누르면 그 사람을 본다.</span>${L.map(b=>{const on=inT&&W.team.includes(b.o);return `<div class="bd${on?' on':''}">${chip(b.o)}<div><b>${on?'✓ ':''}「${b.n}」</b> <span class="sub">피해 +${pc(b.v)} · 합동기 「${b.j}」</span><br><span class="sub">${b.d}</span>${typeof btKey==='function'&&eventOn()&&btKey(c.id,b.o)&&W.own[c.id]&&W.own[b.o]?`<br><button data-bt="${c.id}|${b.o}" style="margin-top:4px;padding:4px 10px;font-size:12px">이야기 보기${W.btalk[btKey(c.id,b.o)]?'':' · 초빙패 +'+BT_TIX}</button>`:''}</div></div>`}).join('')}
    <div class="bd${inT&&mates.some(id=>W.team.includes(id))?' on':''}">${mates.map(chip).join('')}<div><b>「동문」</b> <span class="sub">피해 +${pc(SECT_DM)} · 합동기 「${SECT_JOINT[c.sk0]}」</span><br><span class="sub">같은 ${c.sect} 사람</span></div></div></div>`}
/* 수련 칸: 깨달음으로 공격·체력·방어를 올린다 */
function trBox(M){const ins=W.inv.insight||0;let h=`<div class="mg"><b>수련</b> <span class="sub">깨달음으로 이 사람의 능력치를 올린다 (치명타 확률은 기본 12%) · 가진 깨달음 <b style="color:#f0c040">${ins}</b></span>`;
  {const left=Object.keys(TR_LINE).some(k=>M.tr[k]<TR_MAX),can=left&&Object.keys(TR_LINE).some(k=>M.tr[k]<TR_MAX&&ins>=trCost(M.tr[k]+1));if(left)h+=`<button id="trAll"${can?' class="pri"':' disabled'} style="margin:6px 0 2px">한꺼번에 올리기<small style="display:block;font:10px G9;opacity:.8">가진 깨달음이 닿는 데까지, 낮은 단계부터 고르게</small></button>`}
  for(const k in TR_LINE){const n=M.tr[k],c=trCost(n+1),mx=n>=TR_MAX;h+=`<div class="arm"><div><b>${TR_LINE[k]} ${n}단계</b> <span class="sub">${k==='d'?'방어 +'+TR_V.d*n:k==='c'?'치명타 확률 +'+pc(TR_V.c*n):TR_LINE[k]+' +'+pc(TR_V[k]*n)}</span></div><div>${mx?'<button disabled>끝</button>':`<button data-tr="${k}"${ins>=c?' class="pri"':' disabled'}>${n+1}단계로<small>깨달음 ${c}</small></button>`}</div></div>`}
  return h+'</div>'}
/* 진영 능력 칸(★5): 편성에만 있어도 팀 전체에 걸린다. 풀돌이면 두 배 */
function tpBox(c,M){const T=TEAM_PAS[c.id];if(!T)return '';const mx=M&&M.brk>=BRK_MAX;return `<div class="mg"><b>진영 능력 「${T[0]}」</b> <span class="sub">편성에 들어 있기만 하면 — 대기 중이어도 — 팀 모두에게 걸린다</span><div style="margin-top:4px;color:${mx?'#8b93a0':'#fff'}">${mx?'<s>':''}${tpText(T[1],1)}${mx?'</s>':''}</div><div style="margin-top:2px;color:${mx?'#ffe45a':'#6b7280'}">${mx?'極 각성 ✓ ':'5돌파(풀돌)하면 각성 → '}${tpText(T[1],2)}</div></div>`}
function mgBox(M){const cap=mgCap(M);let h=`<div class="mg"><b>무공 강화</b> <span class="sub">상한 ${cap}단계 (한계돌파 ${M.brk}단계${cap<MG_MAX?' · 돌파를 하면 한 단계씩 열린다':''})</span>`;
  for(const k in MG_LINE){const lv=M.mg[k],to=lv+1;h+=`<div class="arm"><div><b>${MG_LINE[k]}</b> ${lv}단계 <span class="sub">피해 +${Math.round((lv-1)*MG_STEP*100)}%</span></div><div class="ab2">`;
    if(lv>=MG_MAX)h+=`<button disabled>끝까지 올림</button>`;else if(to>cap)h+=`<button disabled>한계돌파 ${to-1}단계 필요</button>`;else{const c=mgCost(M,to);h+=`<button data-mg="${k}"${canPay(W,c)?' class="pri"':' disabled'}>${to}단계로<small>${costT(c)}</small></button>`}
    h+=`</div></div>`}
  return h+`</div>`}
/* 편성 */
let teamPick=null;
let teamTab='team',teamOwn=false,teamSort='sect';
/* 편성 창: 「편성」 탭(파티 칸 + 인물 목록)과 「정보」 탭(고른 사람의 소개·인연·수련·무공 강화)으로 나눈다.
   목록에서 한 번 누르면 고르고, 한 번 더 누르면 자리 고르는 창. 지금 편성과 이어지는 사람은 금테와 「인연」 표시 */
function buildTeam(){
  const sel=teamPick&&CHARS[teamPick]?teamPick:W.team[0],c=CHARS[sel],M=W.own[sel];teamPick=sel;
  const cell=id=>{const k=CHARS[id],m=W.own[id],inT=W.team.includes(id),bs=W.team.filter(t=>t!==id).map(t=>bondOf(id,t)).filter(Boolean),nb=bs.length,real=bs.some(x=>x.k==='bond');
    return `<button class="cc${m?'':' no'}${id===sel?' sel':''}${inT?' in':''}${nb&&m?' bdm':''}" data-id="${id}">${nb&&m?`<em class="bdn">${real?'인연':'동문'}${nb>1?' '+nb:''}</em>`:''}<div class="sp" style="background-image:url(${IMG[k.art]})"></div><small>${stars(k.star)}</small><small>${k.n}</small><small class="sub"${m&&m.brk>=BRK_MAX?' style="color:#ffe45a"':''}>${m?'Lv.'+m.lv+(m.brk>=BRK_MAX?' 極':m.brk?' +'+m.brk:''):'없음'}</small></button>`};
  const list=()=>{let h=`<div class="row3 flt"><button data-own="1" class="${teamOwn?'pri':''}">가진 사람만${teamOwn?' ✓':''}</button><button data-sort="sect" class="${teamSort==='sect'?'pri':''}">문파 순</button><button data-sort="star" class="${teamSort==='star'?'pri':''}">별 순</button></div>`;
    const ok=id=>!teamOwn||W.own[id];
    if(teamSort==='star')h+=`<div class="grid5">${CHAR_IDS.filter(ok).sort((x,y)=>CHARS[y].star-CHARS[x].star||(W.own[y]?1:0)-(W.own[x]?1:0)).map(cell).join('')}</div>`;
    else for(const sk in SECT){const S=SECT[sk],ids=CHAR_IDS.filter(id=>CHARS[id].sk0===sk&&ok(id));if(!ids.length)continue;h+=`<div class="sect"><span style="color:${ELEM[S.elem].c}">${S.n}</span>${ids.map(cell).join('')}</div>`}
    return h};
  let h=`<div class="row3"><button data-tt="team" class="${teamTab==='team'?'pri':''}">편성</button><button data-tt="info" class="${teamTab==='info'?'pri':''}">정보 · ${c.n}</button></div>`;
  if(teamTab==='team'){
    h+=`<div class="slots">${[0,1,2].map(i=>{const m=W.party[i];return `<div class="slot${m&&m.id===sel?' sel':''}"${m?` data-go="${m.id}"`:''}>${m?`<div class="sp" style="background-image:url(${IMG[m.c.art]})"></div><small>${m.c.n}</small>`:'<small>빈 자리</small>'}</div>`}).join('')}</div>`;
    h+=`<div class="row3 pre">${[0,1,2].map(i=>{const p=(W.presets[i]||[]).filter(id=>W.own[id]),same=p.length&&p.join()===W.team.join();return `<div><button data-pl="${i}"${p.length&&!same?'':' disabled'}>${i+1}번 편성${same?' ✓':''}<small>${p.length?p.map(id=>CHARS[id].n).join('·'):'비어 있음'}</small></button><button data-ps="${i}">지금 편성 저장</button></div>`}).join('')}</div>`;
    h+=`<p class="sub" style="margin:4px 0">지금 편성의 인연: ${W.bonds.length?W.bonds.map(b=>`<b style="color:#ffe45a">「${b.n}」</b> ${CHARS[b.a].n}·${CHARS[b.b].n}`).join(' / '):'없음 (인연이 있어야 합동 필살기를 쓸 수 있다)'}${W.team.length===3&&W.team.some(h=>W.team.every(o=>o===h||bondOf(h,o)))?'<br><b style="color:#ffe45a">세 사람 합격 「삼재합격」</b> — 한 사람이 나머지 둘과 모두 이어져 있어 셋이 함께 친다 (피해 1.5배)':''}</p>`;
    {const tps=W.team.filter(id=>TEAM_PAS[id]).map(id=>`<b style="color:${CHARS[id].c}">「${TEAM_PAS[id][0]}」</b> ${tpText(TEAM_PAS[id][1],W.own[id].brk>=BRK_MAX?2:1)}`);if(tps.length)h+=`<p class="sub" style="margin:4px 0">진영 능력: ${tps.join(' / ')}</p>`}
    h+=`<p class="sub" style="margin:0 0 2px">사람을 <b>한 번</b> 누르면 고르고, <b>한 번 더</b> 누르면 넣을 자리를 묻는다. <span style="color:#ffe45a">금테</span>는 지금 편성과 이어지는 사람. 위쪽 파티 칸을 누르면 그 사람 정보를 본다.</p>`+list()}
  else{h+=`<div class="hc det">${charCard(c,M)}${brkBox(c,M)}${tpBox(c,M)}${bondBox(c)}${typeof bimuCharBox==='function'?bimuCharBox(c.id):''}${M?trBox(M)+mgBox(M)+`<div class="row3">${[0,1,2].map(i=>`<button data-slot="${i}" class="${W.team[i]===sel?'pri':''}">${i+1}번 자리${W.team[i]===sel?' ✓':''}</button>`).join('')}</div>`:'<p class="sub">아직 없는 사람. 초빙으로 얻는다.</p>'}</div><p class="sub" style="margin:6px 0 2px">다른 사람 보기</p>`+list()}
  $('teamBox').innerHTML=h;
  const re=keep=>{const y=$('pTeam').scrollTop;buildTeam();$('pTeam').scrollTop=keep?y:0};
  for(const b of $('teamBox').querySelectorAll('[data-tt]'))b.addEventListener('click',()=>{teamTab=b.dataset.tt;re()});
  for(const b of $('teamBox').querySelectorAll('[data-own]'))b.addEventListener('click',()=>{teamOwn=!teamOwn;re(1)});
  for(const b of $('teamBox').querySelectorAll('[data-sort]'))b.addEventListener('click',()=>{teamSort=b.dataset.sort;re(1)});
  for(const b of $('teamBox').querySelectorAll('.cc'))b.addEventListener('click',()=>{const id=b.dataset.id;if(teamTab==='info'){teamPick=id;re();return}if(id===teamPick&&W.own[id]){slotPop(id);return}teamPick=id;re(1);if(!W.own[id])toast('아직 없는 사람이다',1.4)});
  for(const b of $('teamBox').querySelectorAll('[data-ps]'))b.addEventListener('click',()=>{if(savePreset(W,+b.dataset.ps)){takeEvents(W);toast((+b.dataset.ps+1)+'번에 지금 편성을 저장했다',2);re(1)}});
  for(const b of $('teamBox').querySelectorAll('[data-pl]'))b.addEventListener('click',()=>{if(loadPreset(W,+b.dataset.pl)){takeEvents(W);toast((+b.dataset.pl+1)+'번 편성을 불러왔다',2);re(1)}else toast('싸우는 중에는 편성을 바꿀 수 없다',2)});
  for(const b of $('teamBox').querySelectorAll('[data-go]'))b.addEventListener('click',()=>{teamPick=b.dataset.go;teamTab='info';re()});
  if($('trAll'))$('trAll').addEventListener('click',()=>{const n=trAll(W,W.own[sel]);if(n){takeEvents(W);toast('수련 '+n+'단계 올림',2);re(1)}});
  for(const b of $('teamBox').querySelectorAll('[data-tr]'))b.addEventListener('click',()=>{if(trUp(W,W.own[sel],b.dataset.tr)){takeEvents(W);re(1)}});
  for(const b of $('teamBox').querySelectorAll('[data-mg]'))b.addEventListener('click',()=>{if(mgUp(W,W.own[sel],b.dataset.mg)){takeEvents(W);re(1)}});
  for(const b of $('teamBox').querySelectorAll('[data-slot]'))b.addEventListener('click',()=>{if(!putSlot(sel,+b.dataset.slot))toast('던전 안에서는 편성을 바꿀 수 없다',2);re(1)})}
function putSlot(id,i){const t=W.team.slice(),at=t.indexOf(id);if(at===i){if(t.length>1)t.splice(i,1)}else{if(at>=0)t[at]=t[i];if(i<t.length)t[i]=id;else t.push(id)}const ok=setTeam(W,t.filter(Boolean));takeEvents(W);return ok}
function slotPop(id){const c=CHARS[id],e=$('slotPop'),at=W.team.indexOf(id);
  e.innerHTML=`<div class="popb"><b style="color:${c.c}">${c.n}</b> <span class="sub">어느 자리에 넣을까</span><div class="row3">${[0,1,2].map(i=>{const m=W.party[i];return `<button data-ps="${i}" class="${at===i?'':'pri'}"><div class="sp" style="background-image:url(${m?IMG[m.c.art]:''});margin:0 auto"></div>${i+1}번 자리<small>${at===i?(W.team.length>1?'지금 여기 — 누르면 뺀다':'지금 여기'):m?m.c.n+(at>=0?'와(과) 맞바꾼다':' 대신 들어간다'):'빈 자리'}</small></button>`}).join('')}</div>
    <div class="row3"><button id="psInfo">정보 보기</button><button id="psX">닫기</button></div></div>`;e.classList.add('on');
  const close=()=>e.classList.remove('on');$('psX').onclick=close;e.onclick=ev=>{if(ev.target===e)close()};$('psInfo').onclick=()=>{close();teamPick=id;teamTab='info';buildTeam();$('pTeam').scrollTop=0};
  for(const b of e.querySelectorAll('[data-ps]'))b.onclick=()=>{const y=$('pTeam').scrollTop,ok=putSlot(id,+b.dataset.ps);close();buildTeam();$('pTeam').scrollTop=y;toast(!ok?'던전 안에서는 편성을 바꿀 수 없다':W.team.includes(id)?c.n+' — '+(W.team.indexOf(id)+1)+'번 자리':c.n+'을(를) 뺐다',1.6)}}
/* 중원 지도: 지방을 골라 그 마을로 간다. 던전 안에서는 「포기」가 된다 */
let mapSel=null;
function danger(R){const lv=Math.round(W.party.reduce((a,M)=>a+M.lv,0)/W.party.length),d=R.rec-lv;return d<=-2?[0,'평온']:d<=1?[1,'주의']:d<=4?[2,'험지']:[3,'사지']}
function buildMap(){
  const inDun=!!W.map.room;mapSel=REGION[mapSel]?mapSel:W.reg;const R=REGION[mapSel],dg=danger(R),seen={};let ln='';
  for(const k in REGION)for(const n of REGION[k].nb){const id=[k,n].sort().join();if(seen[id])continue;seen[id]=1;const a=REGION[k],b=REGION[n];ln+=`<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%" stroke="#454d58" stroke-width="2" stroke-dasharray="4 3"/>`}
  let h=`<div class="wm"><svg>${ln}</svg>${REG_ORDER.map(k=>{const r=REGION[k],d=danger(r);return `<button data-r="${k}" class="${k===W.reg?'here':''}${k===mapSel?' pri':''}" style="left:${r.x}%;top:${r.y}%">${r.n}<small class="dg${d[0]}">Lv.${r.rec} ${d[1]}</small></button>`}).join('')}</div>`;
  h+=`<div class="rg${mapSel===W.reg?' here':''}"><b>${R.n} · ${R.tn}</b>${mapSel===W.reg?' <span class="sub">지금 있는 곳</span>':''}<br><span class="sub">들판 「${R.fn}」 · 던전 「${R.dun.n}」 권장 Lv.${R.rec} · <span class="dg${dg[0]}">${dg[1]}</span>${W.cleared[mapSel]?' · 깬 횟수 '+W.cleared[mapSel]:' · <b style="color:#f0c040">처음 깨면 초빙패 +10</b>'}</span><br>
    <span class="sub">나오는 것: ${MATS[R.spec]} · ${R.frag==='any'?'보구 조각(아무 계열)':MATS['f_'+R.frag]}${W.daily.el[mapSel]?' · 정예는 오늘 잡았다':' · 들판 정예(초빙패 '+GACHA.elite+')'}</span>
    ${W.cleared[mapSel]?`<button id="mapHard"${inDun?' disabled':''}>상급 「${R.dun.n}」에 들어간다<small> 적 Lv.${hardLv(mapSel)} · ${W.clearedH[mapSel]?'깬 횟수 '+W.clearedH[mapSel]:'처음 깨면 초빙패 +15'} · 비급 잔결(상)·깨달음</small></button>`:'<p class="sub" style="margin:4px 0">이 던전을 한 번 깨면 상급이 열린다.</p>'}
    <button class="pri" id="mapGo">${inDun?(mapSel===W.reg?'던전을 포기하고 마을로':'던전을 포기하고 '+R.tn+'(으)로'):(mapSel===W.reg?'마을로 돌아간다':R.tn+'(으)로 간다')}</button></div>`;
  h+=`<p class="sub">위험도는 지금 편성의 평균 레벨과 던전 권장 레벨을 견준 것. 싸우는 중에는 이동할 수 없다.</p>`;
  {const st=towerStart(W),nx=W.tower.best+1;h+=`<div class="rg"><b>무극천</b> <span class="sub">끝없는 탑 · 가장 높이 오른 층 ${W.tower.best}</span><br><span class="sub">층마다 방 하나, 5층마다 수문장. 처음 넘는 층마다 초빙패 +2(수문장 +8). 층 사이에 체력이 조금 찬다. 쓰러지면 5층 단위 자리에서 다시.<br><b style="color:#ff9a5a">${TOWER_HARD+1}층부터</b> 적 체력이 층마다 더 붙고 제한 시간이 있다(보통 층 ${towerLimit(TOWER_HARD+1)}초 · 수문장 ${towerLimit(TOWER_HARD+5)}초).</span>
    <div class="row3"><button class="pri" data-tw="${st}"${inDun?' disabled':''}>${st}층부터 <small>적 Lv.${towerLv(st)}</small></button>${st>6?`<select id="twSel"${inDun?' disabled':''}>${Array.from({length:(st-1)/5},(_,i)=>st-5*(i+1)).map(f=>`<option value="${f}">${f}층부터</option>`).join('')}</select><button id="twSelGo"${inDun?' disabled':''}>가기</button>`:st>1?`<button data-tw="1"${inDun?' disabled':''}>1층부터</button>`:''}</div></div>`;
   h+=`<div class="rg"><b style="color:#f3cf6a">비무대회</b> <span class="sub">가진 인물끼리 겨뤄 천하제일인을 가린다 · 지켜보는 놀이 · 보상도 제한도 없다${W.bimu.champ&&CHARS[W.bimu.champ]?' · 현 천하제일인 <b style="color:'+CHARS[W.bimu.champ].c+'">'+CHARS[W.bimu.champ].n+'</b>':''}</span><div class="row"><button id="bimuGo"${inDun?' disabled':''}>${W.bimu.cur&&!W.bimu.cur.done?'이어서 보기 — '+W.bimu.cur.name.replace(/[<>&]/g,''):'비무대회 열기'}</button></div></div>`;
   if(raidOpen(W)){raidTick(W);const B=ENEMY[raidBoss(W.week.k)[0]],lf=raidLeft(W,dayNum()),td=W.raid.d[dayNum()]||0;
    h+=`<div class="rg"><b style="color:#ff9a5a">합동 토벌 · ${B.n}</b> <span class="sub">${RAID_SEC/60}분 동안 입힌 피해로 친구들과 겨룬다. 하루 ${RAID_TRY}번, 그날 최고점만 더한다 · 우두머리는 쓰러지지 않고 매주 바뀐다 · 순위와 보상은 기록 창 「순위」에서</span><div class="row"><button class="${lf>0?'pri':''}" id="raidGo"${inDun||lf<=0?' disabled':''}>도전 (오늘 ${lf}번 남음)<br><small>이번 주 ${raidFmt(raidScore(W))} · 오늘 최고 ${raidFmt(td)}</small></button></div></div>`}
   h+=`<div class="rg"><b>주간 토벌 · 검귀 독고패</b> <span class="sub">단계마다 일주일에 한 번 큰 보상 (월요일에 다시)</span><div class="row3">${WEEK_TIER.map((T,t)=>`<button class="${W.week.got[t]?'':'pri'}" data-wk="${t}"${inDun?' disabled':''}>${T.n} Lv.${T.lv}<br><small>${W.week.got[t]?'이번 주 받음':'초빙패 '+T.tix+' · 깨달음 '+T.ins}</small></button>`).join('')}</div></div>`}
  {const nH=REG_ORDER.filter(r=>W.clearedH[r]).length,op=tombOpen(W),nx=tombNext(W);   // 신병총(숨겨진 곳): 상급을 한 곳이라도 깨면 귀띔이 보이고, 전부 깨면 열린다
   if(op)h+=`<div class="rg"><b style="color:#aef0ff">신병총</b> <span class="sub">강호 십대 신병의 옛 주인들이 잠든 곳. 앞의 망령을 이겨야 다음이 열린다 · 얻은 신병 ${Object.keys(W.tomb).length}/10</span><div class="tomb">${TOMB.map((T,i)=>`<button class="${i===nx?'pri':''}" data-tb="${i}"${inDun||i>nx?' disabled':''}>${i>nx?'???':ENEMY[T[0]].n}<br><small>Lv.${T[2]} · ${W.tomb[T[1]]?'얻음':i>nx?'잠겨 있다':WTYPE[WEAPON[T[1]].wt]+' 「'+WEAPON[T[1]].n+'」'}</small></button>`).join('')}</div></div>`;
   else if(nH)h+=`<div class="rg"><b>???</b> <span class="sub">지도에 없는 곳이 있다는 소문이 돈다. 상급 던전 여덟 곳을 모두 깨면… (${nH}/8)</span></div>`}
  if(eventOn()){const sk=mapSect&&SECT[mapSect]?mapSect:null;   // 문파 시련·숙련(공개 뒤)
   h+=`<div class="rg"><b style="color:#f0c040">문파 시련 · 문파 숙련</b> <span class="sub">방 둘과 그 문파 사범(적 Lv.${SECT_LV}). 편성에 그 문파 사람 하나마다 피해 +25%, 하나도 없으면 받는 피해 +30%. 처음 깨면 초빙패 10·그 문파 보구·인장 3. 그 뒤로는 문파마다 하루 한 번 인장 2 — 하루에 다섯 문파까지 (오늘 남은 곳 ${sealLeft(W)}/${SEAL_DAY}). 인장 ${SM_COST}개로 숙련 한 단계 — 단계가 오를수록 그 문파 사람의 최종 피해(${SM_DMG.slice(1).map(v=>'+'+Math.round(v*100)+'%').join(' → ')})와 문파 특기가 자라고, 3·5단계에서 크게 뛴다.</span><div class="pk">${Object.keys(SECT).map(k=>{const s=smOf(W,k);return `<button data-st="${k}" class="${k===sk?'pri':''}">${SECT[k].n}<br><span class="sub">숙련 ${s.lv} · 인장 ${s.seal}${s.seal>=SM_COST&&s.lv<SM_MAX?' ▲':''}</span></button>`}).join('')}</div>`;
   if(sk){const s=smOf(W,sk),n=W.team.filter(id=>CHARS[id].sk0===sk).length;
    h+=`<p class="sub" style="margin-top:8px"><b style="color:${SECT[sk].c}">${SECT[sk].n}</b> · 숙련 ${s.lv}/${SM_MAX} · 인장 ${s.seal}<br>${[1,2,3,4,5].map(l=>`<span style="color:${s.lv===l?'#9fe89a':s.lv>l?'#c8ccd4':'#8a9098'}">${s.lv>=l?'✓':'·'} ${l}단계${l===3||l===5?' ★':''}: 최종 피해 +${Math.round(SM_DMG[l]*100)}% · ${smRow(sk,l)}</span>`).join('<br>')}</p>
    <div class="row3"><button class="pri" id="stGo"${inDun?' disabled':''}>시련에 들어간다<br><small>지금 편성에 ${SECT[sk].n} ${n}명${n?' · 피해 +'+n*25+'%':' · 받는 피해 +30%'}${s.first?((W.daily.st||{})[sk]?' · 오늘 인장 받음':sealLeft(W)<=0?' · 오늘 인장은 다섯 곳 다 받음':' · 인장 +2'):' · 처음'}</small></button><button id="stUp"${s.lv>=SM_MAX||s.seal<SM_COST?' disabled':''}>${s.lv>=SM_MAX?'숙련 끝':'숙련을 올린다'}<br><small>${s.lv>=SM_MAX?'':'인장 '+s.seal+'/'+SM_COST}</small></button></div>`}
   h+=`</div>`}
  $('mapBox').innerHTML=h;
  for(const b of $('mapBox').querySelectorAll('[data-st]'))b.addEventListener('click',()=>{mapSect=b.dataset.st;const y=$('mapBox').parentElement.scrollTop;buildMap();$('mapBox').parentElement.scrollTop=y});
  if($('stGo'))$('stGo').addEventListener('click',()=>{if(!canTravel(W)||W.map.room)return toast('싸우는 중에는 갈 수 없다');daily();if(startSect(W,mapSect)){takeEvents(W);show(null)}});
  if($('stUp'))$('stUp').addEventListener('click',()=>{if(sectUp(W,mapSect)){takeEvents(W);toast(SECT[mapSect].n+' 숙련 '+smLv(W,mapSect)+'단계',3);const y=$('mapBox').parentElement.scrollTop;buildMap();$('mapBox').parentElement.scrollTop=y}});
  if($('bimuGo'))$('bimuGo').addEventListener('click',()=>{if(W.map.room)return toast('싸우는 중에는 열 수 없다');bimuOpen()});
  if($('raidGo'))$('raidGo').addEventListener('click',()=>{if(!canTravel(W)||W.map.room)return toast('싸우는 중에는 갈 수 없다');weekTick(W,weekKey());if(startRaid(W,dayNum())){takeEvents(W);show(null)}else toast('오늘은 더 도전할 수 없다')});
  if($('twSelGo'))$('twSelGo').addEventListener('click',()=>{if(!canTravel(W)||W.map.room)return toast('싸우는 중에는 갈 수 없다');startTower(W,+$('twSel').value);takeEvents(W);show(null)});
  for(const b of $('mapBox').querySelectorAll('[data-tw]'))b.addEventListener('click',()=>{if(!canTravel(W)||W.map.room)return toast('싸우는 중에는 갈 수 없다');startTower(W,+b.dataset.tw);takeEvents(W);show(null)});
  for(const b of $('mapBox').querySelectorAll('[data-tb]'))b.addEventListener('click',()=>{if(!canTravel(W)||W.map.room)return toast('싸우는 중에는 갈 수 없다');if(startTomb(W,+b.dataset.tb)){takeEvents(W);show(null)}});
  for(const b of $('mapBox').querySelectorAll('[data-wk]'))b.addEventListener('click',()=>{if(!canTravel(W)||W.map.room)return toast('싸우는 중에는 갈 수 없다');weekTick(W,weekKey());startWeek(W,+b.dataset.wk);takeEvents(W);show(null)});
  for(const b of $('mapBox').querySelectorAll('[data-r]'))b.addEventListener('click',()=>{mapSel=b.dataset.r;buildMap()});
  if($('mapHard'))$('mapHard').addEventListener('click',()=>{if(!canTravel(W)||W.map.room)return toast('싸우는 중에는 갈 수 없다');if(mapSel!==W.reg&&!travel(W,mapSel))return;startRun(W,true);takeEvents(W);show(null)});
  $('mapGo').addEventListener('click',()=>{if(travel(W,mapSel)){takeEvents(W);show(null)}else toast('싸우는 중에는 이동할 수 없다')})}
/* 기록: 업적(초빙패 받기)과 도감 */
let bookTab='quest',rankData=null,rankErr='',rankBusy=false;
/* 지난주 순위(굳은 순위): 서버 순위표에서 지난주 기록만 골라 줄 세운다. kind 'tw' 무극천 층 · 'rd' 합동 토벌 점수 */
function lastRank(kind){const a=typeof cloudAuth==='function'?cloudAuth():null,lw=prevWeek(W.week.k),sc=r=>kind==='tw'?(r.wk===lw?r.wbest:r.pwk===lw?r.pwbest:0):(r.rdk===lw?r.rd:r.pwk===lw?r.prd:0),mine=kind==='tw'?towerPrev(W):raidPrev(W);
  const L=(rankData||[]).map(r=>({uid:r.uid,id:r.id,v:a&&r.uid===a.uid?mine:sc(r),t:r.t})).filter(r=>r.v>0).sort((x,y)=>y.v-x.v||x.t-y.t);return{L,me:a?L.findIndex(r=>r.uid===a.uid)+1:0,mine}}
const isWeekend=()=>{const d=new Date().getDay();return d===0||d===6};
async function loadRank(){if(rankBusy)return;if(!cloudAuth()){rankErr='login';rankData=null;return}rankBusy=true;rankErr='';try{await cloudPush(true);rankData=await rankList()}catch(e){rankErr=clMsg(e);rankData=null}rankBusy=false;if(bookTab==='rank'&&$('pBook').classList.contains('on'))buildBook()}
function buildBook(){
  const qn=questReady(W),an=achReady(W);
  let h=`<div class="row3"><button data-tab="quest" class="${bookTab==='quest'?'pri':''}">임무${qn?' '+qn:''}</button><button data-tab="ach" class="${bookTab==='ach'?'pri':''}">업적${an?' '+an:''}</button><button data-tab="dex" class="${bookTab==='dex'?'pri':''}">도감</button><button data-tab="realm" class="${bookTab==='realm'?'pri':''}">경지${realmReady(W)?' !':''}</button><button data-tab="rank" class="${bookTab==='rank'?'pri':''}">순위</button></div>`;
  if(bookTab==='realm'){const l=realmLv(W);h+=`<p class="mats">지금 경지 <b style="color:${l?REALM_COL[l-1]:'#999'}">${l?realmName(l):'없음'}</b>${l?` · 최종 피해 <b style="color:#9fdc8a">+${Math.round(REALM_DMG*l*100)}%</b>`:''}</p><p class="sub">무극천·던전·신병·문파 숙련을 고루 닦아야 오른다. 오를 때마다 초빙패를 받고 <b>모든 인물의 최종 피해가 ${Math.round(REALM_DMG*100)}%씩</b> 오른다. 순위표의 이름 옆에 경지가 보인다.</p>`;
    REALM.forEach((r,i)=>{const got=i<l,cur=i===l,nd=realmNeed(W,i),ok=cur&&realmReady(W);h+=`<div class="ach${got?' got':ok?' ok':''}"><div><b style="color:${REALM_COL[i]}">${r[0]}</b>${nd.map(x=>`<br><span class="sub"${!got&&x[1]>=x[2]?' style="color:#9fdc8a"':''}>${got||x[1]>=x[2]?'✓':'·'} ${x[0]}${got||x[2]===1?'':' — '+x[1]+' / '+x[2]}</span>`).join('')}</div><button${ok?' class="pri" id="realmUp"':' disabled'}>${got?'오름':'초빙패 '+r[2]}</button></div>`})}
  if(bookTab==='quest'&&eventOn()){h+=`<div class="rg"><b style="color:#aef0ff">공개 기념 7일 임무</b> <span class="sub">${W.fest.day||1}일째 · 하루에 하나씩 열린다. 놓친 날 것도 나중에 할 수 있다.</span>${FEST.map((q,i)=>{const open=i+1<=(W.fest.day||0),cur=festCur(W,i),got=W.fest.got[i];return `<div class="arm"><div><b>${i+1}일 · ${q[2]}</b> <span class="sub">${open?cur+'/'+q[1]:(i+1)+'일째에 열린다'} · ${q[3].tix?'초빙패 '+q[3].tix:'선택권 '+q[3].pick+'장'}</span></div><div class="ab2"><button data-fest="${i}"${got||!open||cur<q[1]?' disabled':''} class="${!got&&open&&cur>=q[1]?'pri':''}">${got?'받음':'받는다'}</button></div></div>`}).join('')}</div>`}
  if(bookTab==='quest'){const G=W.daily.q.got,allOk=QUEST.every(q=>G[q[0]]);h+=`<p class="mats">오늘의 임무 · 초빙패 <b>${W.tix}</b></p><p class="sub">날마다 새로 나온다. 다 하면 덤으로 초빙패 ${QUEST_ALL}장.</p>`;
    for(const q of QUEST){const cur=Math.min(q[2],W.daily.q[q[0]]||0),got=G[q[0]],ok=!got&&cur>=q[2];h+=`<div class="ach${got?' got':ok?' ok':''}"><div><b>${q[1]}</b><div class="bar"><i style="width:${cur/q[2]*100}%"></i></div><span class="sub">${cur} / ${q[2]}</span></div><button data-q="${q[0]}"${ok?' class="pri"':' disabled'}>${got?'받음':'초빙패 '+q[3]}</button></div>`}
    h+=`<div class="ach${G.all?' got':allOk?' ok':''}"><div><b>오늘의 임무를 모두 마치기</b><div class="bar"><i style="width:${QUEST.filter(q=>G[q[0]]).length/QUEST.length*100}%"></i></div></div><button data-q="all"${!G.all&&allOk?' class="pri"':' disabled'}>${G.all?'받음':'초빙패 '+QUEST_ALL}</button></div>`}
  else if(bookTab==='rank'){const wk=W.week.k,mine=W.tower.wk.k===wk?W.tower.wk.best:0,a=typeof cloudAuth==='function'?cloudAuth():null;
    {raidTick(W);const sc=raidScore(W),B=ENEMY[raidBoss(wk)[0]],RL=rankData?rankData.filter(r=>r.rdk===wk&&r.rd>0).sort((x,y)=>y.rd-x.rd||x.t-y.t):null,tot=RL?Math.max(sc,RL.reduce((n,r)=>n+(a&&r.uid===a.uid?sc:r.rd),0)+(RL.some(r=>a&&r.uid===a.uid)?0:sc)):sc,rme=RL&&a?RL.findIndex(r=>r.uid===a.uid)+1:0,mr=raidMeReady(W),ar=sc>0&&RL?RAID_ALL.filter((t,i)=>!W.raid.gg[i]&&tot>=t[0]).length:0;
     h+=`<p class="mats">합동 토벌 · ${B.n} <span class="sub">이번 주 내 점수</span> <b>${raidFmt(sc)}</b></p><p class="sub">하루 최고점 이레치를 더한 것이 주간 점수다. 지도 창에서 도전한다.</p>
      <div class="ach${mr?' ok':''}"><div><b>내 점수 보상</b><br><span class="sub">${RAID_ME.map((t,i)=>`<span style="color:${W.raid.got[i]?'#777':sc>=t[0]?'#9fdc8a':''}">${raidFmt(t[0])} → ${t[1]}</span>`).join(' · ')}</span></div><button id="raidMe"${mr?' class="pri"':' disabled'}>${mr?'받기':'초빙패'}</button></div>
      <div class="ach${ar?' ok':''}"><div><b>모두의 합계 ${RL?raidFmt(tot):'?'}</b> <span class="sub">${RL?RL.length+'명 참가':'로그인해야 보인다'}</span><br><span class="sub">${RAID_ALL.map((t,i)=>`<span style="color:${W.raid.gg[i]?'#777':tot>=t[0]&&RL?'#9fdc8a':''}">${raidFmt(t[0])} → ${t[1]}</span>`).join(' · ')} (한 번이라도 도전한 사람 모두)</span></div><button id="raidAll"${ar?' class="pri"':' disabled'}>${ar?'받기':'초빙패'}</button></div>`;
     if(RL){h+=RL.length?RL.slice(0,30).map((r,i)=>`<div class="ach${r.uid===a.uid?' ok':''}"><div><b>${i+1}등 · ${r.id}</b>${r.rm?` <b style="color:${REALM_COL[r.rm-1]}">${realmName(r.rm)}</b>`:''} <span class="sub">${raidFmt(r.uid===a.uid?sc:r.rd)}</span></div></div>`).join(''):'<p class="sub">이번 주에는 아직 아무도 도전하지 않았다.</p>';
      {const P=lastRank('rd'),gotL=W.raid.rg===prevWeek(wk);h+=`<button id="raidRank"${P.me&&P.me<=RAID_RANK.length&&!gotL?' class="pri"':' disabled'}>${gotL?'지난주 토벌 순위 보상은 받았다':!P.mine?'토벌 순위 보상: 주가 끝나면 지난주 1~3등이 다음 주에 받는다 (초빙패 '+RAID_RANK.join('·')+')':!P.me?'지난주 순위를 읽지 못했다':P.me>RAID_RANK.length?`지난주 ${P.me}등 — 순위 보상은 3등까지`:`지난주 토벌 ${P.me}등 보상 받기 — 초빙패 ${RAID_RANK[P.me-1]}`}</button>`}}
     h+=`<h1 style="margin-top:12px">무극천</h1>`}
    h+=`<p class="mats">무극천 순위 · 이번 주 내 기록 <b>${mine}</b>층 <span class="sub">(지금까지 가장 높이 ${W.tower.best}층)</span></p><p class="sub">이번 주(월~일)에 넘은 가장 높은 층으로 겨룬다. 주가 끝나 순위가 굳으면 <b>다음 주에 지난주 순위대로</b> 초빙패를 받는다: 1등 30 · 2등 20 · 3등 15 · 10등까지 10 · 그 밖에 5.</p>`;
    if(!a)h+=`<p><b style="color:#ff8a7a">로그인해야 순위표에 오른다.</b> <span class="sub">첫 화면이나 ? 창의 「로그인」에서.</span></p>`;
    else if(rankErr&&rankErr!=='login')h+=`<p><b style="color:#ff8a7a">순위표를 읽지 못했다</b> <span class="sub">${rankErr}</span></p><button id="rankRe">다시 읽기</button>`;
    else if(!rankData)h+=`<p class="sub">순위표를 읽는 중…</p>`;
    else{const L=rankData.filter(r=>r.wk===wk&&r.wbest>0).sort((x,y)=>y.wbest-x.wbest||x.t-y.t),me=L.findIndex(r=>r.uid===a.uid)+1,got=W.rankGot===wk;
      h+=L.length?L.slice(0,30).map((r,i)=>`<div class="ach${r.uid===a.uid?' ok':''}"><div><b>${i+1}등 · ${r.id}</b>${r.rm?` <b style="color:${REALM_COL[r.rm-1]}">${realmName(r.rm)}</b>`:''} <span class="sub">이번 주 ${r.wbest}층 · 최고 ${r.best}층</span></div></div>`).join(''):'<p class="sub">이번 주에는 아직 아무도 오르지 않았다.</p>';
      {const P=lastRank('tw'),gotL=W.rankGot===prevWeek(wk);h+=`<button id="rankGet"${P.me&&!gotL?' class="pri"':' disabled'}>${gotL?'지난주 순위 보상은 받았다':!P.mine?'지난주 순위 보상: 지난주에 오른 기록이 없다':!P.me?'지난주 순위를 읽지 못했다':`지난주 ${P.me}등(${P.mine}층) 보상 받기 — 초빙패 ${RANK_TIX(P.me)}`}</button>`}
      h+=`<button id="rankRe">다시 읽기</button>`;
      const all=rankData.filter(r=>r.best>0).sort((x,y)=>y.best-x.best).slice(0,30);if(all.length)h+=`<h1 style="margin-top:10px">역대 순위 <span class="sub">지금까지 가장 높이 오른 층 · 주가 바뀌어도 남는다</span></h1>`+all.map((r,i)=>`<div class="ach"><div><b>${i+1}등 · ${r.id}</b>${r.rm?` <b style="color:${REALM_COL[r.rm-1]}">${realmName(r.rm)}</b>`:''} <span class="sub">${r.best}층</span></div></div>`).join('')}}
  else if(bookTab==='ach'){const done=ACH.filter(a=>W.ach[a.id]).length,rd=ACH.filter(a=>!W.ach[a.id]&&achDone(W,a));
    h+=`<p class="mats">받은 업적 <b>${done}</b>/${ACH.length} · 초빙패 <b>${W.tix}</b></p>${rd.length?`<button class="pri" id="achAll">받을 수 있는 ${rd.length}개 모두 받기 (초빙패 +${rd.reduce((a,x)=>a+x.tix,0)})</button>`:''}`;
    for(const g of ['모으기','기르기','강호','싸움']){h+=`<h1 style="margin-top:10px">${g}</h1>`;
      for(const a of ACH.filter(x=>x.g===g).sort((x,y)=>(W.ach[x.id]?1:0)-(W.ach[y.id]?1:0))){const cur=Math.min(a.goal,a.cur(W)),got=W.ach[a.id],ok=!got&&cur>=a.goal;
        h+=`<div class="ach${got?' got':ok?' ok':''}"><div><b>${a.n}</b> <span class="sub">${a.d}</span><div class="bar"><i style="width:${cur/a.goal*100}%"></i></div><span class="sub">${cur.toLocaleString()} / ${a.goal.toLocaleString()}</span></div><button data-ach="${a.id}"${ok?' class="pri"':' disabled'}>${got?'받음':'초빙패 '+a.tix}</button></div>`}}}
  else{const n=Object.keys(W.own).length;h+=`<p class="mats">모은 동료 <b>${n}</b>/${CHAR_IDS.length} · ★5 <b>${CHAR_IDS.filter(id=>W.own[id]&&CHARS[id].star===5).length}</b>/${CHAR_IDS.filter(id=>CHARS[id].star===5).length}</p><p class="sub">인물을 누르면 그림과 인연을 본다.</p>`;
    {const H=holdOf(W),on=(ok,t)=>`<div style="color:${ok?'#fff':'#6b7280'}">${ok?'<span style="color:#ffe45a">✓</span> ':''}${t}</div>`,ns=Object.keys(H.sect).length;
     h+=`<div class="hc"><b>보유 보상</b> <span class="sub">가지고만 있어도 받는다 · 지금: 모두 체력 +${pc(H.hp)} · 모두 공격 +${pc(H.atk)} · 집결한 문파 ${ns}곳</span>${on(ns>0,`문파 세 사람을 다 모으면 그 문파 사람의 피해 +${pc(HOLD.sect)} <span class="sub">(${ns}/15곳${ns?': '+Object.keys(H.sect).map(k=>SECT[k].n).join('·'):''})</span>`)}${HOLD.own.map(x=>on(H.n>=x,`동료 ${x}명 — 모두 체력 +${pc(HOLD.v)} <span class="sub">(${Math.min(H.n,x)}/${x})</span>`)).join('')}${HOLD.max.map(x=>on(H.mx>=x,`풀돌 ${x}명 — 모두 공격 +${pc(HOLD.v)} <span class="sub">(${Math.min(H.mx,x)}/${x})</span>`)).join('')}</div>`}
    if(dexPick&&CHARS[dexPick]){const c=CHARS[dexPick];h+=`<div class="hc det">${W.own[dexPick]?charCard(c,W.own[dexPick])+tpBox(c,W.own[dexPick]):`<p><b style="color:${c.c}">${c.n}</b> <span class="sub">${c.sect} · ${stars(c.star)} — 아직 만나지 못했다</span></p>${bioBox(c)}`}${bondBox(c)}</div>`}
    for(const sk in SECT){const S=SECT[sk];h+=`<div class="sect"><span style="color:${ELEM[S.elem].c}">${S.n}</span>`;
      for(const id of CHAR_IDS){const k=CHARS[id];if(k.sk0!==sk)continue;const m=W.own[id];h+=`<button class="cc${m?'':' no'}${id===dexPick?' sel':''}" data-dex="${id}"><div class="sp" style="background-image:url(${IMG[k.art]});${m?'':'filter:brightness(0)'}"></div><small>${stars(k.star)}</small><small>${k.n}</small><small class="sub"${m&&m.brk>=BRK_MAX?' style="color:#ffe45a"':''}>${m?(m.brk>=BRK_MAX?'極 풀돌':m.brk?'돌파 '+m.brk:'만남'):'없음'}</small></button>`}
      h+=`</div>`}}
  $('bookBox').innerHTML=h;
  for(const b of $('bookBox').querySelectorAll('[data-fest]'))b.addEventListener('click',()=>{if(claimFest(W,+b.dataset.fest)){takeEvents(W);toast('임무 보상을 받았다',2);buildBook()}});
  for(const b of $('bookBox').querySelectorAll('[data-tab]'))b.addEventListener('click',()=>{bookTab=b.dataset.tab;if(bookTab==='rank'){rankData=null;loadRank()}buildBook()});
  for(const b of $('bookBox').querySelectorAll('[data-q]'))b.addEventListener('click',()=>{if(claimQuest(W,b.dataset.q)){takeEvents(W);buildBook()}});
  if($('realmUp'))$('realmUp').addEventListener('click',()=>{const t=realmUp(W);if(t){takeEvents(W);toast(realmName(realmLv(W))+'의 경지에 올랐다 · 초빙패 +'+t+' · 최종 피해 +'+Math.round(REALM_DMG*realmLv(W)*100)+'%',4);buildBook()}});
  {const RS=()=>{const a=cloudAuth(),wk=W.week.k,sc=raidScore(W),RL=(rankData||[]).filter(r=>r.rdk===wk&&r.rd>0).sort((x,y)=>y.rd-x.rd||x.t-y.t);return{RL,me:a?RL.findIndex(r=>r.uid===a.uid)+1:0,tot:RL.reduce((n,r)=>n+(a&&r.uid===a.uid?sc:r.rd),0)+(RL.some(r=>a&&r.uid===a.uid)?0:sc)}};
   if($('raidMe'))$('raidMe').addEventListener('click',()=>{const n=claimRaidMe(W);if(n){takeEvents(W);toast('토벌 점수 보상 · 초빙패 +'+n,3);buildBook()}});
   if($('raidAll'))$('raidAll').addEventListener('click',()=>{if(!rankData)return;const n=claimRaidAll(W,RS().tot);if(n){takeEvents(W);toast('합계 목표 달성 · 초빙패 +'+n,3);buildBook()}});
   if($('raidRank'))$('raidRank').addEventListener('click',()=>{if(!rankData)return;const P=lastRank('rd'),n=claimRaidRank(W,P.me);if(n){takeEvents(W);toast('지난주 토벌 '+P.me+'등 보상 · 초빙패 +'+n,3);buildBook()}})}
  if($('rankRe'))$('rankRe').addEventListener('click',()=>{rankData=null;rankErr='';loadRank();buildBook()});
  if($('rankGet'))$('rankGet').addEventListener('click',()=>{if(!rankData)return;const P=lastRank('tw');if(!P.me)return;const n=claimRank(W,P.me);if(n){takeEvents(W);toast('지난주 '+P.me+'등 보상 · 초빙패 +'+n,3);buildBook()}});
  for(const b of $('bookBox').querySelectorAll('[data-ach]'))b.addEventListener('click',()=>{if(claimAch(W,b.dataset.ach)){takeEvents(W);buildBook()}});
  for(const b of $('bookBox').querySelectorAll('[data-go]'))b.addEventListener('click',()=>{dexPick=b.dataset.go;buildBook();$('pBook').scrollTop=0});
  for(const b of $('bookBox').querySelectorAll('[data-dex]'))b.addEventListener('click',()=>{dexPick=b.dataset.dex;buildBook();$('pBook').scrollTop=0});
  const all=$('achAll');if(all)all.addEventListener('click',()=>{let n=0;for(const a of ACH)if(claimAch(W,a.id))n+=a.tix;takeEvents(W);toast('초빙패 +'+n,2);buildBook()})}
let dexPick=null;
/* 초빙(뽑기) */
let pickOpen=false,pickSel=null;
let gBan='std',mapSect=null,trySel=null;
function buildGacha(res){if(!pickupOn())gBan='std';for(const n of [5,4,3])vidPre('gacha'+n+'.mp4');   // 등급 영상을 미리 받아 둔다
  let h=`<p class="mats">초빙패 <b>${W.tix}</b> · 깨달음 <b>${W.inv.insight||0}</b></p><p class="sub">★5 ${GACHA.rate[5]*100}% · ★4 ${GACHA.rate[4]*100}% · ★3 ${100-(GACHA.rate[5]+GACHA.rate[4])*100}%. ★5 보장까지 ${GACHA.pity-W.pity}번. 가진 사람이 또 나오면 한계돌파(다섯 단계)를 하고 깨달음도 받는다. 한계돌파를 해야 무공 강화의 상한이 열린다(편성 창). 초빙패: 하루 첫 접속 ${GACHA.daily}장 · 던전 처음 깨면 10장 · 하루 첫 던전 ${GACHA.run}장(상급 ${GACHA.hard}장) · 들판 정예 ${GACHA.elite}장 · 일일 임무와 업적(기록 창).</p>
  <p class="sub"><b style="color:#f0c040">선택권 ${W.pick}장</b> — ${GACHA.pick}번 뽑을 때마다 한 장. 다음 선택권까지 ${GACHA.pick-W.pullN%GACHA.pick}번.<br>선택권 조각 ${W.shard||0}/${SHARD_PICK} — 5돌파를 마친 ★5가 또 나오면 한 조각. ${SHARD_PICK}조각이면 선택권 한 장. (5돌파한 ★4가 또 나오면 초빙패 1)</p>
  ${pickupOn()?`<div class="row3"><button data-ban="std" class="${gBan==='std'?'pri':''}">기존 초빙</button><button data-ban="pick" class="${gBan==='pick'?'pri':''}" style="${gBan==='pick'?'':'border-color:#aef0ff'}">픽업 초빙<br><small>★5의 ${Math.round(PICK_SHARE*100)}%가 신규</small></button></div>`+(gBan==='pick'?`<div class="rg"><b style="color:#aef0ff">픽업 초빙 · 신규 ★5 ${pickupIds().length}명</b> <span class="sub">★5가 나오면 ${Math.round(pickupShare()*100)}%는 아래 인물 가운데 한 명이다. ★4·★3과 ★5 확률, 보장 횟수, 선택권 횟수, 초빙패는 기존 초빙과 똑같이 같이 센다.</span><div class="pk">${pickupIds().map(id=>`<button data-try="${id}" class="${trySel===id?'pri':''}">${CHARS[id].n}<br><span class="sub">${CHARS[id].sect}${W.own[id]?' · 돌파 '+W.own[id].brk:' · 없음'}${W.trial[id]?' · 써 봄':''}</span></button>`).join('')}</div>${trySel?`<p class="sub" style="margin-top:8px"><b style="color:${CHARS[trySel].c}">${CHARS[trySel].n}</b> 「${BIO[trySel]?BIO[trySel][0]:''}」 — ${CHARS[trySel].dev}</p><button id="tryGo"${W.map.room?' disabled':''}>시험장에서 써 본다 <small>Lv.${TRIAL_LV}으로 혼자 · ${W.trial[trySel]?'보상은 이미 받음':'처음 깨면 초빙패 '+TRIAL_TIX}</small></button>`:'<p class="sub" style="margin-top:6px">인물을 누르면 시험장에서 미리 써 볼 수 있다(처음 깨면 초빙패 '+TRIAL_TIX+').</p>'}</div>`:''):''}
  <div class="row3"><button data-n="1" class="pri"${W.tix<1?' disabled':''}>${gBan==='pick'?'픽업 ':''}한 번</button><button data-n="10" class="pri"${W.tix<10?' disabled':''}>${gBan==='pick'?'픽업 ':''}열 번</button></div>`;
  // 선택권: 뽑기 단추 아래에 접어 둔다. 「선택권 쓰기」→ 고르기 → 「받는다」 세 번 눌러야 쓰인다(뽑다가 잘못 눌려 쓰이지 않게)
  if(W.pick>0){if(!pickOpen)h+=`<button id="pkOpen">선택권 쓰기 <small style="color:#f0c040">${W.pick}장 있음 — 원하는 ★5를 고른다</small></button>`;
    else{h+=`<div class="rg"><b style="color:#f0c040">선택권으로 받을 ★5를 고른다</b> <span class="sub">가진 사람이면 한계돌파가 한 단계 오른다. 고른 뒤 「받는다」를 눌러야 쓰인다.</span><div class="pk">${CHAR_IDS.filter(id=>CHARS[id].star===5).map(id=>`<button data-pk="${id}" class="${pickSel===id?'pri':''}">${CHARS[id].n}<br><span class="sub">${CHARS[id].sect}${W.own[id]?' · 돌파 '+W.own[id].brk:' · 없음'}</span></button>`).join('')}</div>
      <div class="row3"><button id="pkGo" class="pri"${pickSel?'':' disabled'}>${pickSel?CHARS[pickSel].n+'을(를) 받는다':'먼저 고른다'}</button><button id="pkNo">그만둔다</button></div></div>`}}
  if(res)h+=`<div class="pulls">${res.map(r=>{const c=CHARS[r.id];return `<div class="pull s${r.star}"><div class="sp" style="background-image:url(${IMG[c.art]})"></div><div><b>${stars(r.star)} ${c.n}</b> <span class="sub">${c.sect}</span><br><span class="sub">${r.res==='new'?'<b style="color:#9fe89a">새로 얻었다</b>':r.res==='brk'?'한계돌파 +1 · 깨달음 +'+GACHA.insight[r.star]:r.res==='shard'?'<b style="color:#f0c040">선택권 조각 +1</b> · 깨달음 +'+GACHA.insight[r.star]:r.res==='tix'?'초빙패 +1 · 깨달음 +'+GACHA.insight[r.star]:'깨달음 +'+GACHA.insight[r.star]}</span></div></div>`}).join('')}</div>`;
  $('gachaBox').innerHTML=h;
  for(const b of $('gachaBox').querySelectorAll('[data-try]'))b.addEventListener('click',()=>{trySel=b.dataset.try;buildGacha(res)});
  if($('tryGo'))$('tryGo').addEventListener('click',()=>{if(!canTravel(W)||W.map.room)return toast('싸우는 중에는 갈 수 없다');const id=trySel;if(startTrial(W,id)){takeEvents(W);show(null);toast(CHARS[id].n+' — '+CHARS[id].dev,7)}});
  for(const b of $('gachaBox').querySelectorAll('[data-ban]'))b.addEventListener('click',()=>{gBan=b.dataset.ban;buildGacha(res)});
  if($('pkOpen'))$('pkOpen').addEventListener('click',()=>{pickOpen=true;pickSel=null;buildGacha(res)});if($('pkNo'))$('pkNo').addEventListener('click',()=>{pickOpen=false;pickSel=null;buildGacha(res)});
  for(const b of $('gachaBox').querySelectorAll('[data-pk]'))b.addEventListener('click',()=>{pickSel=b.dataset.pk;buildGacha(res)});
  if($('pkGo'))$('pkGo').addEventListener('click',()=>{if(!pickSel)return;const r=pickChar(W,pickSel);pickOpen=false;pickSel=null;takeEvents(W);if(!r)return;buildGacha([r]);gachaShow([r],()=>{})});
  for(const b of $('gachaBox').querySelectorAll('[data-n]'))b.addEventListener('click',()=>{const r=pull(W,+b.dataset.n,null,gBan);takeEvents(W);if(!r)return;buildGacha(r);gachaShow(r,()=>{})})}
const costT=c=>Object.keys(c).filter(k=>c[k]).map(k=>`<span${(W.inv[k]||0)<c[k]?' style="color:#ff8a7a"':''}>${MATS[k]} ${c[k]}</span>`).join(' · ');
function buildSmith(){
  let h=`<p class="mats">${Object.keys(MATS).filter(k=>k==='ore'||k==='steel'||W.inv[k]).map(k=>`${MATS[k]} <b>${W.inv[k]||0}</b>`).join(' · ')}</p><p class="sub">모자란 재료는 붉게 보인다. 얻는 곳은 맨 아래에 있다.</p>`;
  W.party.forEach((M,mi)=>{const c=M.c;h+=`<div class="hc"><div class="row"><div class="sp" style="background-image:url(${IMG[c.art]})"></div><div><b style="color:${c.c}">${c.n}</b> <span class="sub">${WTYPE[c.wt]} · 공격 ${Math.round(M.atk)}</span><br><span class="sub">낀 것: ${M.arm?WEAPON[M.arm.k].n+(M.arm.plus?' +'+M.arm.plus:''):'없음'}</span></div></div>`;
    for(const k in WEAPON){const w=WEAPON[k];if(w.wt!==c.wt||(w.tier>2&&!W.arms[k])||(w.sect&&w.sect!==c.sect))continue;const a=W.arms[k],on=M.arm&&M.arm.k===k;
      h+=`<div class="arm${on?' on':''}"><div><b${w.tier===3?' style="color:#aef0ff"':w.tier===2?' style="color:#f0c040"':''}>${w.n}${a&&a.plus?' +'+a.plus:''}</b> <span class="sub">공격 +${armAtk(k,a?a.plus:0)}${w.tier===3?' · 강호 십대 신병':w.sect?' · '+w.sect+' 보구':''}</span>${w.d?`<br><span class="sub">${w.d}</span>`:''}</div><div class="ab2">`;
      if(!a)h+=`<button data-a="craft" data-k="${k}"${canPay(W,w.cost)?'':' disabled'}>만든다<small>${costT(w.cost)}</small></button>`;
      else{h+=on?`<button data-a="off" data-m="${mi}">벗는다</button>`:`<button data-a="eq" data-k="${k}" data-m="${mi}" class="pri">낀다</button>`;
        if(a.plus<ARM_MAX){const u=upCost(k,a.plus);h+=`<button data-a="up" data-k="${k}"${canPay(W,u)?'':' disabled'}>강화<small>${costT(u)}</small></button>`}else h+=`<button disabled>강화 끝</button>`}
      h+=`</div></div>`}
    h+=`</div>`});
  h+=`<div class="hc"><b>비급 잔결 바꾸기</b> <span class="sub">가진 것: 하 <b>${W.inv.m_lo||0}</b> · 중 <b>${W.inv.m_mid||0}</b> · 상 <b>${W.inv.m_hi||0}</b></span>${Object.keys(MAT_SWAP).map(k=>{const S=MAT_SWAP[k],can=(W.inv[S[0]]||0)>=S[1],mx=Math.floor((W.inv[S[0]]||0)/S[1]);return `<div class="arm"><div><b>${MATS[S[0]]} ${S[1]} → ${MATS[S[2]]} ${S[3]}</b> <span class="sub">${S[1]===1?'쪼개기':'합치기'}</span></div><div><button data-sw="${k}" data-n="1"${can?' class="pri"':' disabled'}>한 번</button>${mx>1?`<button data-sw="${k}" data-n="${Math.min(10,mx)}">${Math.min(10,mx)}번</button>`:''}</div></div>`}).join('')}</div>`;
  h+=`<div class="hc"><b>재료 얻는 곳</b><p class="sub">${Object.keys(MATS).map(k=>`<b>${MATS[k]}</b> — ${matSrc(k)}`).join('<br>')}</p></div>`;
  $('smithBox').innerHTML=h;
  for(const b of $('smithBox').querySelectorAll('[data-sw]'))b.addEventListener('click',()=>{const y=$('pSmith').scrollTop;swapMat(W,b.dataset.sw,+b.dataset.n);takeEvents(W);buildSmith();$('pSmith').scrollTop=y});
  for(const b of $('smithBox').querySelectorAll('button:not([data-sw])'))b.addEventListener('click',()=>{const a=b.dataset.a,k=b.dataset.k,M=W.party[+b.dataset.m];
    if(a==='craft')craft(W,k);else if(a==='up')upgrade(W,k);else if(a==='eq')equip(W,M,k);else if(a==='off')equip(W,M,null);takeEvents(W);buildSmith()})}
/* 그때그때 안내: 어떤 일이 처음 생겼을 때 한 번만, 싸움을 멈추지 않고 한 줄로 알려 준다. 본 것은 W.hints에 남는다 */
const fight=W=>W.foes.some(f=>!f.dead&&f.st!=='spawn'&&(f.aggro||W.map.room)&&hyp(f.x-W.pl.x,f.y-W.pl.y)<150);
const TIPS=[
  ['move',W=>!W.map.room&&W.t>1.2,'왼쪽 아래를 끌면 움직인다',W=>W.pl.mv],
  ['town',W=>canRest(W),'모닥불 곁에서는 쉬기·편성, 객잔 앞에서는 초빙, 대장간 앞에서는 무기를 다룬다'],
  ['fight',W=>fight(W),W=>W.autoAtk?'멈춰 서면 저절로 공격한다. 공격 단추를 직접 눌러도 된다':'공격 단추를 눌러 친다. 누르고 있으면 이어서 친다'],
  ['dodge',W=>fight(W)&&W.hints.fight&&tipAge>3,'적이 붉게 예고하면 회피! 닿기 직전에 피하면 「간발」 — 시간이 느려지고 기가 찬다'],
  ['skill',W=>fight(W)&&W.hints.dodge&&tipAge>3&&W.party[W.act].skCd<=0,'기술 단추: 재사용 시간이 있는 센 한 수'],
  ['ult',W=>W.party[W.act].qi>=100&&fight(W),'기가 가득 찼다 — 빛나는 궁극기 단추를 누르자'],
  ['swap',W=>W.party.length>1&&fight(W)&&W.hints.skill&&tipAge>3,'오른쪽 얼굴을 누르면 교체한다. 들어오면서 주변을 치고, 속성이 맞물리면 연계가 터진다'],
  ['hap',W=>W.hap>=100,'합격 게이지가 가득 찼다 — 「합격!」 단추를 눌러 합동 필살기'],
  ['room',W=>!!W.map.room&&!W.map.tower&&W.map.week==null&&W.map.tomb==null,'방의 적을 모두 쓰러뜨리면 위쪽 문이 열린다. 마지막 방에 우두머리가 있다'],
  ['dead',W=>W.party.some(M=>M.dead)&&!W.over,'쓰러진 동료는 마을 모닥불에서 쉬면 일어난다'],
  ['high',W=>W.foes.some(f=>!f.dead&&f.aggro&&f.lv>W.party[W.act].lv+2),'적의 레벨이 훨씬 높다 — 내 공격은 덜 들어가고 더 아프게 맞는다'],
  ['tix',W=>W.tix>=10&&!W.map.room&&!fight(W),'초빙패가 10장 모였다 — 마을 객잔에서 동료를 초빙하자'],
  ['bond',W=>typeof RG_PARTY==='undefined'&&!W.map.room&&!W.canHap&&Object.keys(W.own).length>=4&&!fight(W),'인연이 있는 사람을 한 편성에 넣으면 피해가 오르고 합동 필살기를 쓴다 (편성 창 → 인연)'],
  ['insight',W=>(W.inv.insight||0)>=1&&!fight(W),'깨달음을 얻었다 — 편성 창 「정보」 탭의 「수련」에서 공격·체력·방어·치명을 올린다'],
  ['brk',W=>!fight(W)&&Object.keys(W.own).some(id=>W.own[id].brk>0),'같은 사람이 또 나오면 한계돌파! 편성 창에서 돌파 효과와 무공 강화를 볼 수 있다'],
  ['ach',W=>!fight(W)&&achReady(W)>0,'받을 수 있는 업적이 있다 — 위쪽 「기록」에서 초빙패를 받자'],
  ['map',W=>!W.map.room&&!fight(W)&&Object.keys(W.cleared).length>0,'「지도」에서 다른 지방과 무극천(끝없는 탑), 주간 토벌로 갈 수 있다']];
let tipCur=null,tipT=0,tipAge=99,tipTick=0;
function tips(){if(!W||paused)return;if(compN&&W.t>1){toast('초빙패 수급이 늘었다 — 오늘 이미 받은 몫의 차이 '+compN+'장을 넣었다',5);compN=0;saveNow()}tipAge+=1/60;if(tipCur){tipT-=1/60;if(tipT<=0||(tipCur[3]&&tipT<5&&tipCur[3](W))){tipCur=null;$('tip').classList.remove('on');tipAge=0}return}
  if(W.t<1.2||tipAge<2||talkQ||(tipTick=(tipTick+1)%20))return;
  for(const t of TIPS){if(W.hints[t[0]])continue;let ok=false;try{ok=t[1](W)}catch(e){}if(!ok)continue;W.hints[t[0]]=1;tipCur=t;tipT=6;if(typeof sfx==='function')sfx('tip');$('tipT').textContent=typeof t[2]==='function'?t[2](W):t[2];$('tip').classList.add('on');saveNow();return}}
let achN=-1,compN=0;
function hud(){storyTick();tips();
  const els=$('party').children;
  W.party.forEach((M,i)=>{const el=els[i];el.classList.toggle('act',i===W.act);el.classList.toggle('dead',M.dead);el.classList.toggle('rdy',M.qi>=100&&!M.dead);
    el.querySelector('.hp i').style.width=Math.max(0,M.hp/M.max*100)+'%';el.querySelector('b').textContent=W.run&&W.run.neo?(NEO_GJN[W.run.gj||0]||'입문'):'Lv.'+M.lv;el.querySelector('.qi i').style.width=M.qi+'%';});
  {const h=$('hap');if(h){h.firstChild.style.width=W.hap+'%';const f=!!canJoint(W);if(h.classList.contains('full')!==f){h.classList.toggle('full',f);h.lastChild.textContent=f?'합격!':'합격'}}const n=achReady(W)+questReady(W);if(n!==achN){achN=n;$('bBook').classList.toggle('new',n>0);$('bBook').textContent=n?'기록 '+n:'기록'}}
  const M=W.party[W.act],C=M.c;
  $('xpT').textContent=M.lv>=LV_MAX?`${C.n} Lv.${M.lv} (최고)`:`${C.n} Lv.${M.lv} · 경험 ${M.xp}/${xpNeed(M.lv)}`;$('xpF').style.width=(M.lv>=LV_MAX?100:M.xp/xpNeed(M.lv)*100)+'%';
  $('bSk').classList.toggle('cd',M.skCd>0);$('bSk').firstChild.textContent=M.skCd>0?Math.ceil(M.skCd):'기술';$('bSkN').textContent=fmSk(M).n;
  dgBtn(W);{const R=W.run,ne=R&&R.neo,why=ne?neoUltWhy(W,R,M):M.qi>=100?'':'x',op=!ne||neoForms(R).length>2,cd=ne&&W.t<(R.ultT||0),oui=ne&&!why&&W.t<(R.ouiW||0);$('bUlt').classList.toggle('rdy',!why);$('bUlt').style.opacity=op?'':'.45';$('bUltF').style.height=(op?M.qi:0)+'%';$('bUltF').style.background=oui?'#ffd24a':C.c;$('bUltN').textContent=!op?'3초식 필요':cd?Math.ceil(R.ultT-W.t)+'초':oui?'오의!':fmUlt(M).n}
  $('bDodge').classList.toggle('cd',W.pl.dodgeCd>0);
  $('party').classList.toggle('cd',W.swapCd>0);
  $('rest').style.display=$('team').style.display=canRest(W)&&!paused?'block':'none';$('smith').style.display=canSmith(W)&&!paused?'block':'none';$('inn').style.display=canInn(W)&&!paused?'block':'none';
  if(W.run&&W.run.raid){const el=$('twT'),r=Math.max(0,Math.ceil(RAID_SEC-W.run.t));el.style.display='block';el.innerHTML='남은 시간 '+Math.floor(r/60)+':'+String(r%60).padStart(2,'0')+'<br>피해 '+raidFmt(W.run.sc);el.className=r<=20?'low':''}else
  {const L=W.run&&W.run.tower&&W.map.tower&&W.locked?towerLimit(W.map.tower):0,el=$('twT');if(L){const r=Math.max(0,Math.ceil(L-(W.twT||0)));el.style.display='block';el.textContent='남은 시간 '+Math.floor(r/60)+':'+String(r%60).padStart(2,'0');el.className=r<=20?'low':''}else el.style.display='none'}
  const b=W.foes.find(f=>f.e.boss&&!f.dead);$('boss').style.display=b?'block':'none';if(b){$('bossN').textContent=b.e.n+' · '+ELEM[b.e.elem].n;$('bossF').style.width=Math.max(0,b.hp/b.max*100)+'%'}
  $('shield').style.display=W.pl.shield>0?'block':'none';
  {const a=[];for(const x of W.assist)a.push(x.o.name+' '+Math.ceil(x.T));for(const F of W.fields)a.push('불광 '+Math.ceil(F.T-F.t));for(const t of W.turrets)a.push('기관 '+Math.ceil(t.T));if(M.formT>0)a.push(C.ult.n+' '+Math.ceil(M.formT));if(M.mode)a.push('혈마');const t=a.join(' · ');if($('fx').textContent!==t)$('fx').textContent=t}
  if(sayT>0&&!talkQ){sayT-=1/60;if(sayT<=0)$('talk').className=''}
  if(toastT>0){toastT-=1/60;if(toastT<=0)$('toast').classList.remove('on')}if(ROGUE)rgHud()}
function frame(t){
  const dt=Math.min(.05,(t-lastT)/1000||0);lastT=t;
  if(!paused){const n=dt>.02?2:1;for(let i=0;i<n;i++)step(W,dt/n,I)}
  takeEvents(W);
  // 창이 열려 멈춘 동안에는 뒤의 싸움터를 다시 그리지 않는다(처음 몇 장만 그리고 쉰다) — 메뉴·비무대회를 보는 동안 폰이 뜨거워지지 않게. 대화(talk)처럼 창 없이 멈춘 때와 컷인 중에는 계속 그린다
  const idle=paused&&!!document.querySelector('.panel.on');idleN=idle?idleN+1:0;if(idleN<4||idleN%30===0){drawWorld(W,paused?0:dt);hud()}requestAnimationFrame(frame)}
let idleN=0;
function bindBtn(id,down,up){const e=$(id);e.addEventListener('pointerdown',ev=>{ev.preventDefault();e.classList.add('on');try{e.setPointerCapture(ev.pointerId)}catch(_){}down()});
  const u=ev=>{e.classList.remove('on');if(up)up()};e.addEventListener('pointerup',u);e.addEventListener('pointercancel',u)}
function bindInput(){
  {const e=$('bAtk'),lab=e.firstElementChild;let id=null,ox=0,oy=0;
    e.addEventListener('pointerdown',ev=>{ev.preventDefault();id=ev.pointerId;try{e.setPointerCapture(id)}catch(_){}ox=ev.clientX;oy=ev.clientY;e.classList.add('on');I.atk=true;I.atkP=true;I.aiming=false});
    e.addEventListener('pointermove',ev=>{if(ev.pointerId!==id||W.aimMode!=='drag')return;const dx=ev.clientX-ox,dy=ev.clientY-oy,l=Math.hypot(dx,dy);if(l>12){I.aiming=true;I.ax=dx/l;I.ay=dy/l;const k=Math.min(l,30)/l;lab.style.transform=`translate(${dx*k}px,${dy*k}px)`}});
    const up=ev=>{if(ev.pointerId!==id)return;id=null;e.classList.remove('on');I.atk=false;I.aiming=false;lab.style.transform=''};e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up)}
  for(const b of document.querySelectorAll('#aimBox button'))b.addEventListener('click',()=>setAim(b.dataset.k));for(const b of document.querySelectorAll('#ufxBox button'))b.addEventListener('click',()=>setUfx(b.dataset.k));for(const b of document.querySelectorAll('#hdBox button'))b.addEventListener('click',()=>setHd(b.dataset.k));for(const b of document.querySelectorAll('#amBox button'))b.addEventListener('click',()=>setAm(b.dataset.k));setAm(amMode);for(const b of document.querySelectorAll('#autoBox button'))b.addEventListener('click',()=>setAuto(b.dataset.k));bindBtn('bDodge',()=>{I.dodge=true});bindBtn('bSk',()=>{I.skill=true});bindBtn('bUlt',()=>{I.ult=true});
  const z=$('joy'),jb=$('jb'),jk=$('jk');let id=null,ox=0,oy=0;
  // 마우스: 화면을 누르고 있으면 그쪽으로 공격한다(조준 방식과 상관없이 커서 방향). 오른쪽 단추는 회피
  {let held=false;const aimAt=ev=>{const r=cv.getBoundingClientRect(),px=r.left+(W.pl.x-HOX)*SC,py=r.top+(W.pl.y-6-HOY)*SC,dx=ev.clientX-px,dy=ev.clientY-py,l=Math.hypot(dx,dy);if(l>4){I.ax=dx/l;I.ay=dy/l;I.aiming=true;I.mouse=true}};
   const dn=ev=>{if(ev.pointerType!=='mouse'||paused)return false;ev.preventDefault();if(ev.button===2){I.dodge=true;return true}if(ev.button!==0)return true;held=true;aimAt(ev);I.atk=true;I.atkP=true;return true};
   window.__mouseDn=dn;cv.addEventListener('pointerdown',dn);const pcv=()=>document.body.classList.contains('pcv');window.__aimAt=aimAt;addEventListener('pointermove',ev=>{if(ev.pointerType==='mouse'&&(held||pcv()))aimAt(ev)});addEventListener('pointerup',ev=>{if(ev.pointerType==='mouse'&&held){held=false;I.atk=false;if(!pcv()){I.aiming=false;I.mouse=false}}})}
  z.addEventListener('pointerdown',ev=>{if(window.__mouseDn(ev))return;ev.preventDefault();if(id!==null)return;id=ev.pointerId;try{z.setPointerCapture(id)}catch(_){}const r=z.getBoundingClientRect();ox=ev.clientX;oy=ev.clientY;jb.style.left=(ox-r.left)+'px';jb.style.top=(oy-r.top)+'px';jb.classList.add('on');jk.style.transform=''});
  z.addEventListener('pointermove',ev=>{if(ev.pointerId!==id)return;let dx=ev.clientX-ox,dy=ev.clientY-oy;const l=Math.hypot(dx,dy),R=38;if(l>R){dx=dx/l*R;dy=dy/l*R}I.mx=dx/R;I.my=dy/R;jk.style.transform=`translate(${dx}px,${dy}px)`});
  const end=ev=>{if(ev.pointerId!==id)return;id=null;I.mx=I.my=0;jb.classList.remove('on')};z.addEventListener('pointerup',end);z.addEventListener('pointercancel',end);
  const K={};const mv=()=>{I.mx=(K.ArrowRight||K.d?1:0)-(K.ArrowLeft||K.a?1:0);I.my=(K.ArrowDown||K.s?1:0)-(K.ArrowUp||K.w?1:0)};
  addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key.length===1?e.key.toLowerCase():e.key;K[k]=1;mv();
    if(k===' '&&!(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')))e.preventDefault();   // 스페이스로 단추가 눌리거나 화면이 밀리지 않게
    if(k==='j'){I.atk=true;I.atkP=true}else if(k===' '||k==='k'||k==='Shift'){if(!e.repeat)I.dodge=true}else if(k==='l'||k==='e')I.skill=true;else if(k==='i'||k==='q')I.ult=true;else if(k==='o'||k==='r')I.joint=true;else if(k>='1'&&k<='3')I.swap=+k-1;else if(k==='r'&&canRest(W))rest(W)});
  addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;K[k]=0;mv();if(k==='j')I.atk=false});
  // 쉬면 그 자리에서 저장한다(로그인 중이면 서버에도 바로). 저장됐다는 것을 글로 알려 준다
  $('rest').addEventListener('click',()=>{if(!canRest(W))return;rest(W);takeEvents(W);saveNow();const a=typeof cloudAuth==='function'&&cloudAuth();
    if(a){toast('쉬었다 · 저장하는 중…',2);cloudPush(true).then(ok=>toast(ok?'쉬었다 · 이 기기와 서버에 저장했다':'쉬었다 · 이 기기에 저장했다 (서버에는 올리지 못했다)',2.6))}else toast('쉬었다 · 이 기기에 저장했다',2.4)});
  $('smith').addEventListener('click',()=>{if(canSmith(W)){buildSmith();show('pSmith')}});$('smithX').addEventListener('click',()=>show(null));
  $('team').addEventListener('click',()=>{if(canRest(W)){teamPick=null;teamTab='team';buildTeam();show('pTeam')}});
  $('bTeam').addEventListener('click',()=>{if(W.over)return;teamPick=null;teamTab='team';buildTeam();show('pTeam');if(W.map.room)toast('던전 안에서는 보기만 된다',2)});$('teamX').addEventListener('click',()=>show(null));
  $('gacha').addEventListener('pointerdown',ev=>{if(ev.target.id==='gskip')return;ev.preventDefault();gachaTap()});$('gskip').addEventListener('click',gachaEnd);
  $('inn').addEventListener('click',()=>{if(canInn(W)){pickOpen=false;pickSel=null;buildGacha();show('pGacha')}});$('gachaX').addEventListener('click',()=>show(null));
  $('talk').addEventListener('pointerdown',ev=>{ev.preventDefault();talkNext()});
  $('bBook').addEventListener('click',()=>{if(W.over)return;if(bookTab==='rank'){rankData=null;loadRank()}buildBook();show('pBook')});$('bookX').addEventListener('click',()=>show(null));
  $('bMap').addEventListener('click',()=>{if(W.over)return;mapSel=null;buildMap();show('pMap')});$('mapX').addEventListener('click',()=>show(null));
  {let n=0,t=0;$('helpT').addEventListener('click',()=>{const now=Date.now();n=now-t<600?n+1:1;t=now;if(n>=7){$('testBox').style.display='flex';toast('시험용 단추가 열렸다')}})}   // 「조준 방식」 제목을 일곱 번 잇달아 누르면 시험용 단추가 나온다
  $('tAll').addEventListener('click',()=>{if(ROGUE){if(W.run)return;for(const id of CHAR_IDS)if(rgPlayable(id)&&!W.own[id])W.own[id]=mkMember(id);saveNow();toast('모든 인물을 얻었다 (시험용)');return}ownAll(W);takeEvents(W);toast('모든 사람을 얻었다 (시험용)')});$('tTix').addEventListener('click',()=>{W.tix+=10;saveNow();toast('초빙패 +10 (시험용)')});
  $('bHelp').addEventListener('click',()=>{$('guide').open=false;buildHelp();show('pHelp')});
  {const b=$('wipe');let arm=0;b.addEventListener('click',()=>{if(!arm){arm=1;b.textContent='정말 지운다 — 한 번 더 누르기';setTimeout(()=>{arm=0;b.textContent='기록 지우고 처음부터'},3000);return}try{if(ROGUE){localStorage.removeItem(RG_SAVE);localStorage.removeItem(RG_RUN);noSave=true;location.reload();return}localStorage.removeItem(SAVE);localStorage.removeItem(SAVE_OLD);localStorage.removeItem('gf_auth')}catch(e){}W=null;location.reload()})}$('helpX').addEventListener('click',()=>{if(fromTitle){fromTitle=false;show('pIntro')}else show(null)});
  $('go').addEventListener('click',()=>{fromTitle=false;show(null);if(ROGUE)rgRunBack()});$('how').addEventListener('click',()=>{fromTitle=true;buildHelp();$('guide').open=true;show('pHelp');$('pHelp').scrollTop=0});
  $('overGo').addEventListener('click',()=>{revive(W);show(null)});
  document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-bt]');if(!t||!W||W.map.room)return;const ab=t.dataset.bt.split('|'),r=btalkSeen(W,ab[0],ab[1]);if(!r)return;takeEvents(W);{const on=document.querySelector('.panel.on');talkBack=on?{id:on.id,top:on.scrollTop}:null}show(null);if(r.first)toast('인연 이야기 · 초빙패 +'+BT_TIX,3);
    talkStart(r.lines.map(l=>{const c=CHARS[r.ids[+l[0]]];return[c.n,c.c,c.art,l.slice(1),l[0]==='1']}))});
  $('resGo').addEventListener('click',()=>{leaveRun(W);show(null)});$('resAgain').addEventListener('click',()=>{leaveRun(W,'again');show(null)});$('resStay').addEventListener('click',()=>show(null));
  document.addEventListener('contextmenu',e=>e.preventDefault());
  // 아이폰: 두 번 톡 치거나 두 손가락으로 벌려도 화면이 확대되지 않게 한다(글 입력 칸은 빼고). 확대만 막고 누름은 그대로 전한다 — 막기만 하면 빠르게 연달아 누르는 것이 먹히지 않는다
  for(const k of ['gesturestart','gesturechange','gestureend'])document.addEventListener(k,e=>e.preventDefault(),{passive:false});
  /* 12/16 사용자: "아이폰 크롬에서 움직이는데 자꾸 뒤로가기가 눌려서 창이 나간다" — 화면 가장자리에서 밀면 브라우저가 뒤로 간다.
     ① 가장자리 22px에서 시작한 터치는 브라우저 몸짓을 막는다(단추·입력칸은 그대로) ② 그래도 뒤로 가면: 기록에 한 칸을 깔아 두어 페이지를 떠나지 않게 한다.
     크롬은 사용자가 건드리기 전에 깐 칸은 건너뛰므로, 터치할 때마다 칸이 있는지 보고 없으면 다시 깐다 */
  {const EDGE=22,ok=t=>t&&t.closest&&t.closest('button,input,textarea,select,a,label');
   const arm=()=>{try{if(!(history.state&&history.state.gfStay))history.pushState({gfStay:1},'')}catch(e){}};
   document.addEventListener('touchstart',e=>{arm();const q=e.touches&&e.touches[0];if(q&&(q.clientX<EDGE||q.clientX>innerWidth-EDGE)&&!ok(e.target))e.preventDefault()},{passive:false,capture:true});
   document.addEventListener('mousedown',arm,{capture:true});
   addEventListener('popstate',()=>{if(typeof toast==='function')toast('뒤로 가기를 막았다 — 나가려면 탭을 닫는다')})}
  {let lt=0;document.addEventListener('touchend',e=>{const n=Date.now(),t=e.target;if(n-lt<350&&!(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))){e.preventDefault();if(t&&t.click)t.click()}lt=n},{passive:false});
   document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false})}addEventListener('resize',resize)}
async function boot(){
  cv=$('cv');cx=cv.getContext('2d');await loadImages();try{await Promise.all([document.fonts.load('10px G9'),document.fonts.load('10px G11')])}catch(e){}
  resize();const sv0=loadSave();W=mkWorld((Date.now()%100000)+1,sv0);buildTitle(sv0);setInterval(saveNow,15000);// 12월 3일 저녁에 초빙패 수급을 올렸다. 그날 올리기 전 값으로 이미 받은 사람에게 차이를 한 번 채워 준다(접속 30 · 받은 임무 · 깬 던전 · 잡은 정예)
  if(sv0&&!sv0.comp1&&sv0.daily&&sv0.daily.d==='2026-12-03'){const q=sv0.daily.q||{},g=q.got||{},D={kill:8,run:12,joint:8,tower:8,pull:4,all:15};let n=30;for(const k in D)if(g[k])n+=D[k];n+=7*(q.run||0)+3*Object.keys(sv0.daily.el||{}).length;W.tix+=n;compN=n}
  weekTick(W,weekKey());if(sv0&&!sv0.hints&&(W.clears||W.pullN||Object.keys(W.own).length>3))for(const k of ['move','town','fight','dodge','skill','ult','swap','room','dead','tix','brk','map'])W.hints[k]=1;setInterval(daily,60000);setTimeout(daily,1500);window.__W=W;window.__I=I;buildHud();bindInput();{let k='dir',u='always';try{k=localStorage.getItem('gf_aim')||'dir';u=localStorage.getItem('gf_ultfx')||'always'}catch(e){}setAim(k);setUfx(u);let hm='new',au='on';try{hm=localStorage.getItem('gf_hd')||'new';au=localStorage.getItem('gf_auto')||'on'}catch(e){}setHd(hm);setAuto(navigator.webdriver&&!window.__autoOn?'off':au)}takeEvents(W);
  if(location.hash==='#dungeon'){startRun(W);show(null)}else if(location.hash==='#go')show(null);
  requestAnimationFrame(frame)}
