/* ── 로그라이크 시험판 화면(12/8). ROGUE 빌드(rogue.html)에서만 돈다. 계산은 60_rogue.js ──
   기록: 기기에는 gf_rogue_v1(기존 게임의 gf_save_v2 는 건드리지 않는다). 서버는 강호열전 것을 그대로 쓴다(12/8 사용자) — 같은 로그인, 같은 문서 field/{uid} 의 rg·rgt 칸(55_cloud.js).
   객잔(인물 고르기·초빙·단련·도감) → 한 판 → 결과 → 객잔. 판 도중에 닫으면 그 판은 사라진다(저장하지 않음) */
const RG_RUN='gf_rogue_run';
function rgRunSave(){try{const s=rgSnap(W);if(s)localStorage.setItem(RG_RUN,JSON.stringify(s))}catch(e){}}
function rgRunDrop(){try{localStorage.removeItem(RG_RUN)}catch(e){}}
function rgRunLoad(){try{return JSON.parse(localStorage.getItem(RG_RUN))}catch(e){return null}}
const RG_RV=2,RG_SAVE='gf_rogue_v2',RG_TIER=['','#c8ccd4','#8fd0ff','#ffd24a'],RG_TN=['','흔함','귀함','절세'];
let rgSv=null,rgSel=null,rgTab='go',rgSub='info';
function rgLoad(){try{const o=JSON.parse(localStorage.getItem(RG_SAVE));if(o&&o.rv===RG_RV){rgSv=o;return{v:2,own:o.own,team:o.team,tix:o.tix,pity:o.pity,pullN:o.pullN,pick:o.pick,shard:o.shard,inv:{insight:o.insight||0},hints:o.hints||{}}}}catch(e){}rgSv=null;return null}
function rgSaveObj(){const own=W.run&&W.run.rogue?W.run.own0:W.own,o={rv:RG_RV,own:{},team:W.run&&W.run.rogue?W.run.team0:W.team,tix:W.tix,pity:W.pity,pullN:W.pullN,pick:W.pick,shard:W.shard,insight:W.inv.insight||0,rgm:W.rgm,hints:W.hints};
  for(const id in own)o.own[id]={brk:own[id].brk};return o}
function rgSave(){if(!W||!W.rgm)return;try{localStorage.setItem(RG_SAVE,JSON.stringify(rgSaveObj()))}catch(e){}}
const rgEl=(tag,id,cls,html)=>{const e=document.createElement(tag);if(id)e.id=id;if(cls)e.className=cls;if(html)e.innerHTML=html;return e};
/* ── 화면: 자동/폰/PC (12/9). PC 화면에서 판을 시작하면 PC판(넓은 방·많은 적·촘촘한 탄) ── */
let viewMode='auto',wheelT=0;
const mouseDev=()=>{try{return matchMedia('(pointer:fine)').matches&&!matchMedia('(pointer:coarse)').matches}catch(e){return false}};
const pcAuto=()=>mouseDev()&&innerWidth>=900,landAuto=()=>innerWidth>innerHeight&&innerWidth>=560;   // 12/9 사용자: "핸드폰도 가로로 보면서 하면 되잖아" → 폰을 가로로 돌려도 넓은 판(PC판 난이도)
function setView(k){if(!['auto','phone','pc'].includes(k))k='auto';viewMode=k;try{localStorage.setItem('gf_view',k)}catch(e){}const on=k==='pc'||k==='auto'&&(pcAuto()||landAuto()),pcv=on&&mouseDev();
  document.body.classList.toggle('wv',on);document.body.classList.toggle('pcv',pcv);W.pcMode=on;for(const b of document.querySelectorAll('#viewBox button'))b.classList.toggle('pri',b.dataset.k===k);
  const d=$('viewD');if(d)d.textContent=(k==='auto'?'컴퓨터 넓은 창이거나 폰을 가로로 돌리면 넓은 화면. ':'')+(on?'지금 넓은 화면 — 새로 나서는 판은 PC판(방이 넓고, 적이 많고, 탄이 촘촘하다)':'지금 세로 화면 — 보통 판')+(W.run&&!!W.run.pc!==on?' · 지금 하는 판은 끝날 때까지 그대로':'');
  if(on&&!W.aimMode)W.aimMode='dir';try{resize()}catch(e){}}
function rgBoot(){{let v='auto';try{v=localStorage.getItem('gf_view')||'auto'}catch(e){}for(const b of document.querySelectorAll('#viewBox button'))b.addEventListener('click',()=>setView(b.dataset.k));
    const K={bAtk:'좌클릭 · J',bDodge:'우클릭 · Space',bSk:'E',bUlt:'Q',bArt:'F',bArtSel:'G · 휠'};for(const id in K){const e=$(id);if(e)e.dataset.key=K[id]}
    const pk=$('pcKeys');if(pk)pk.innerHTML='WASD 이동 · 마우스로 겨눔<br>좌클릭 공격 · 우클릭/Space 회피<br>E 기술 · Q 궁극기 · F 무공 · G/휠 바꿈<br>1·2·3 교체 · C 살펴보기 · Tab 보따리';
    addEventListener('resize',()=>{if(viewMode==='auto')setView('auto')});
    addEventListener('wheel',e=>{if(!document.body.classList.contains('pcv')||!W.run||!W.run.rogue||paused)return;const t=performance.now();if(t-wheelT>250){wheelT=t;I.artSel=true}},{passive:true});
    setView(v)}
try{localStorage.removeItem('gf_save_v2');localStorage.removeItem('gf_save_v1');if(localStorage.getItem('gf_rogue_v1')!=null){localStorage.removeItem('gf_rogue_v1');localStorage.removeItem(RG_RUN)}}catch(e){}rgMeta(W,rgSv&&rgSv.rgm);for(const t of TIPS)if(!['move','fight','dodge','skill','ult','swap'].includes(t[0])&&!(rgSv&&rgSv.hints&&t[0] in rgSv.hints))W.hints[t[0]]=1;enterMap(W,rgTown(Date.now()%997));takeEvents(W);buildHud();
  const st=document.createElement('style');st.textContent=`
.rgh{display:flex;align-items:baseline;justify-content:space-between;width:100%}.rgh h1{margin:0}.rgh span{font-size:13px;color:#c8ccd4}
.rgstrip{display:flex;gap:6px;overflow-x:auto;width:100%;padding:10px 0 6px;-webkit-overflow-scrolling:touch;scrollbar-width:none}.rgstrip::-webkit-scrollbar{display:none}
.panel .rgstrip button{flex:none;width:60px;margin:0;padding:5px 2px 3px;display:flex;flex-direction:column;align-items:center;gap:2px;opacity:.6}.panel .rgstrip button.pri{opacity:1}.rgstrip small{font-size:11px;white-space:nowrap}
.rghero{position:relative;width:100%;border-radius:8px;overflow:hidden;margin-top:4px}.rghero .ilb{margin:0;border-width:0;border-radius:0}.rghero .cap{position:absolute;left:0;right:0;bottom:0;padding:26px 10px 8px;background:linear-gradient(180deg,rgba(6,7,11,0),rgba(6,7,11,.9) 62%)}
.rghero .cap b{font-size:20px}.rghero .cap i{font-style:normal;font-size:12px;color:#d6dae0;margin-left:6px}.rghero .cap small{display:block;font-size:12px;color:#b8bec6;margin-top:1px}.rgpip{letter-spacing:2px;color:#f0c040}
.panel .rgsub{margin-top:10px;border-bottom:1px solid #2c333c}.panel .rgsub button{margin:0;border-radius:6px 6px 0 0;border-bottom:0;background:transparent;color:#9aa1a8}.panel .rgsub button.pri{background:#232a34;color:#f0c040}
.rgsec{width:100%;padding-top:4px}.rgsec .rgl:first-child{border-top:0}.rgfoot{width:100%;text-align:center;margin-top:10px;font-size:11px;color:#7d858e}
#rgBar{position:absolute;left:8px;top:calc(25px + env(safe-area-inset-top));font-size:12px;color:#f0d870;text-shadow:0 1px 0 #000,1px 0 0 #000,-1px 0 0 #000;display:none}
#rgBar .nq{display:inline-block;vertical-align:middle;width:84px;height:7px;background:rgba(20,24,34,.8);border:1px solid #5a6a8a;border-radius:4px;overflow:hidden;margin:0 4px}#rgBar .nq i{display:block;height:100%;background:#6ab8ff}
#rgBar span{color:#bfe0ff}
#rgMini{position:absolute;right:8px;top:calc(80px + env(safe-area-inset-top));width:86px;height:86px;background:rgba(10,12,18,.55);border:1px solid #3a424d;border-radius:6px;display:none}
#bRg{position:absolute;right:50px;top:calc(6px + env(safe-area-inset-top));height:36px;border-radius:18px;padding:0 12px;font-size:13px;display:none}
#bArt{right:100px;bottom:156px;width:58px;height:58px;border-color:#6ab8ff;display:none}#bArt.no{opacity:.45}
#bArtSel{right:164px;bottom:172px;width:38px;height:38px;font-size:11px;display:none}
#bFin{right:170px;bottom:84px;width:46px;height:46px;font-size:12px;border-color:#ff9ad0;display:none}#bFinF{position:absolute;left:0;right:0;bottom:0;background:#ff9ad0;opacity:.45;pointer-events:none}#bFin span{position:relative}#bFin.rdy{box-shadow:0 0 12px #ff9ad0;animation:pul .7s infinite alternate}
#rgUse{display:none}
.rgo{display:block;width:100%;text-align:left;margin-top:8px;padding:10px;line-height:1.35}.rgo b{font-size:15px}.rgo small{display:block;color:#c8ccd4;font-size:12px;margin-top:2px}
.rgt{display:inline-block;font:10px G9;padding:1px 5px;border-radius:8px;margin-left:4px;border:1px solid currentColor}
.rgs{display:grid;grid-template-columns:44px 1fr;gap:3px 6px;align-items:center;font-size:12px;margin:8px 0}.rgs .bar{height:7px;background:#2c333c;border-radius:4px;overflow:hidden}.rgs .bar i{display:block;height:100%;background:#f0c040}
.rgl{border-top:1px solid #2c333c;padding:6px 0;font-size:13px;line-height:1.35}.rgl small{color:#9aa1a8;display:block;font-size:12px}
.panel .rgl button{width:84px;float:right;margin:0 0 0 6px;padding:8px 2px;font-size:12px}
.rgc{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:8px}.panel .rgc button{margin:0;padding:3px 0;display:flex;flex-direction:column;align-items:center;background:#1f242b;border-color:#3a424d;min-width:0}.panel .rgc button.pri{border-color:#f0c040;background:#2a2412}.rgc small{font:10px G9;white-space:nowrap}`;document.head.appendChild(st);
  const app=$('app'),pre=e=>app.insertBefore(e,$('pIntro'));pre(rgEl('div','rgBar'));pre(rgEl('canvas','rgMini'));$('rgMini').width=172;$('rgMini').height=172;
  const br=rgEl('button','bRg','','보따리');pre(br);br.addEventListener('click',()=>{if(W.run&&W.run.rogue&&!W.over)rgInfo()});
  const ba=rgEl('button','bArt','ab','<span>무공</span><small id="bArtN"></small>');$('pad').appendChild(ba);bindBtn('bArt',()=>{I.art=true});
  const bs=rgEl('button','bArtSel','ab','<span>바꿈</span>');$('pad').appendChild(bs);bindBtn('bArtSel',()=>{I.artSel=true});
  const bu=rgEl('button','rgUse','pri','');$('acts').appendChild(bu);bu.addEventListener('click',rgDo);
  for(const id of ['pRgHub','pRgPull','pRgPick','pRgShop','pRgRest','pRgNpc','pRgEnd','pRgInfo','pRgGate'])app.appendChild(rgEl('div',id,'panel','<div class="box" id="'+id+'B"></div>'));
  for(const id of ['bMap','bBook','bTeam','xp'])if($(id))$(id).style.display='none';
  $('go').textContent='마을로 들어선다';$('tInfo').textContent='로그인하면 기록이 서버에도 남는다';{const s=document.querySelector('.tlogo span');if(s)s.textContent='江湖列傳 · 가칭 · 로그라이크';const m=document.querySelector('.tlogo small');if(m)m.textContent='武俠 로그라이크 액션'}
  addEventListener('keydown',e=>{if(e.repeat||!W.run||!W.run.rogue)return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(k==='f')I.art=true;else if(k==='g')I.artSel=true;else if(k==='c'||k==='Enter'){if(!paused)rgDo()}else if(k==='Tab'){e.preventDefault();if(!paused)rgInfo()}});
  {const g=$('guide');if(g)g.innerHTML=`<summary>놀이 방법</summary>
    <p><b>마을</b>: 객잔에서 인물을 정하고 초빙을 한다. 대장간에서 단련, 서고에서 도감을 본다. 마을 사람에게 말을 걸 수도 있다. 북쪽 문이 던전이다.</p>
    <p><b>한 판</b>: 인물 한 명으로 던전에 들어간다. 다섯 층이고, 층마다 방 열 개가 판마다 다르게 이어진다. 문으로 나가면 옆 방이다. 오른쪽 위 작은 지도에 가 본 방이 그려진다. 우두머리를 잡고 비석을 살피면 다음 층.</p>
    <p><b>방</b>: 싸움터를 깨면 레벨이 오르고, 가끔(열에 셋쯤) 셋 중 하나를 고른다. 보물 방·연무장·우두머리는 늘 고른다. <span style="color:#8fd0ff">상점</span>(은자로 산다) · <span style="color:#f0c040">보물 방</span> · <span style="color:#9fe89a">쉼터</span>(쉬기·수련·동료 맞기 중 하나) · <span style="color:#ff8a4a">연무장</span>(문파 사범, 2층부터).</p>
    <p><b>줍는 것</b>(그 판에서만): <span style="color:#6ab8ff">쓰는 무공</span> 둘(내공을 쓴다) · <span style="color:#8fe0d0">경공</span> 둘(회피가 바뀐다. 둘 다 걸린다) · <span style="color:#f0d870">심법</span> 하나(내공이 차는 방식) · <span style="color:#ff9ad0">필살기</span> 하나(궁극기를 쓰면 이어서 나간다. 내공을 쓴다) · 비급 여럿.</p>
    <p><b>시너지</b>: 같은 꼬리표가 2개·4개 모이면 효과가 열린다. 정해진 둘을 함께 지니면 <b style="color:#ff9ad0">특별 조합</b>, 그 문파 인물이 일행에 있으면 <b style="color:#ff9ad0">궁합</b>이 열린다. 목록은 객잔의 도감과 인물 창에 있다.</p>
    <p><b>끝나면</b>: 간 만큼 초빙패와 심득을 받는다. 초빙으로 인물(귀함)을 얻거나 새 무공·비급을 연다. 심득으로는 단련(계속 남는 강화)을 한다. 쓰러져도 번 것은 받는다.</p>
    <p><b style="color:#d8a0ff">숨은 방</b>: 층마다 벽 너머에 방이 하나 숨어 있다. 깬 방에서 무공을 쓰면(필살기도 된다) 금 간 벽이 무너진다. 길을 아는 길손이 알려 주기도 한다. 안에서 받는 <b>신물 조각</b> 셋을 모으면 5층 끝에서 <b style="color:#d8a0ff">숨은 층</b>이 열린다.</p>
    <p><b>함정</b>: 싸우는 동안 가시 바닥·화살·불길·낙석이 돈다. 붉게 차오르는 자리를 피하면 된다. 깊은 층일수록 많다.</p>
    <p class="sub">판 도중에 창을 닫거나 새로 고쳐도, 다시 열면 마지막으로 싸움이 없던 자리에서 이어 한다(이 기기에서만). 싸우다가 닫으면 그 방에 들어가기 전으로 돌아간다. 초빙패와 심득은 판이 끝날 때 들어온다.</p>`}
  rgSave()}
const rgOwn=()=>W.run&&W.run.rogue?W.run.own0:W.own;
const rgTagsH=t=>t.map(g=>`<span class="rgt" style="color:${RG_TAG[g]}">${g}</span>`).join('');
const RG_KC={art:'#6ab8ff',gg:'#8fe0d0',sim:'#f0d870',fin:'#ff9ad0',pas:'#9aa1a8',wpn:'#ffb070'};
function rgItemH(id,R){const A0=rgItem(id),A=A0.own?Object.assign({},A0,{n:rgOwnName(W,id),d:rgOwnD(W,id)}):A0,k=rgKind(id),art=k==='art';return `<b style="color:${A.cur?'#ff4a4a':RG_TIER[A.tier]}">${A.n}</b> <span class="sub">${A.cur?'<b style="color:#ff4a4a">저주</b>':RG_TN[A.tier]}${A.set?` · <b style="color:${RG_RSET[A.set].c}">${RG_RSET[A.set].n} 세트 ${W.run?rgSetN(W.run,A.set):0}/3</b>`:''} · <span style="color:${RG_KC[k]}">${RG_KN[k]}</span></span>${rgTagsH(A.tags)}<small>${A.d}${A.set?` · <span style="color:${RG_RSET[A.set].c}">세 개: ${RG_RSET[A.set].d}</span>`:''}${art?` · 내공 ${R?rgCost(W,A):A.cost} · ${ELEM[A.el].n} 계열`:k==='fin'?` · 궁극기를 쓰면 이어서 나간다 · 내공 ${R?rgFinCost(W,A):(A.tier>=3?45:35)}`:''}</small>`}
const rgSwapH=(id,R)=>{const f=rgFull(R,id),k=rgKind(id);return f?`<small style="color:#ff9a8a">${RG_KN[k]} 칸이 찼다 — ${f.length>1?'누르면 어느 것과 바꿀지 고른다':'지금 든 「'+rgItem(f[0]).n+'」와(과) 바뀐다'}</small>`:''};
/* 칸이 둘인 것(쓰는 무공·경공)이 찼으면 어느 쪽을 내려놓을지 묻는다. done(slot) — 취소하면 back() */
function rgAskSlot(box,id,R,done,back){const f=rgFull(R,id);if(!f||f.length<2){done(null);return}const k=rgKind(id);
  box.innerHTML=`<h1>어느 것과 바꿀까</h1><div class="rgl">${rgItemH(id,R)}</div><p class="sub">${RG_KN[k]} 칸이 둘 다 찼다. 내려놓을 것을 고른다.</p>`+f.map((o,i)=>`<button class="rgo" data-s="${i}">${rgItemH(o,R)}<small style="color:#ff9a8a">이것을 내려놓는다</small></button>`).join('')+'<button id="rgSB">다시 생각한다</button>';
  for(const b of box.querySelectorAll('[data-s]'))b.addEventListener('click',()=>done(+b.dataset.s));box.querySelector('#rgSB').addEventListener('click',back)}
/* 겉화면에서 들어설 때: 하던 판이 적혀 있으면 그 자리에서 이어 한다 */
function rgRunBack(){if(W.run)return;const s=rgRunLoad();if(!s)return;if(rgResume(W,s)){takeEvents(W);buildHud();rgMini();toast('하던 판을 이어 한다 — '+(s.floor>RG_FLOORS?'숨은 층':s.floor+'층'),2.6)}else rgRunDrop()}
/* ── 객잔 ── */
function rgStatH(c){const S=RG_STAR[c.star]||1,rows=[['체력',c.hp*S/1650],['공격',c.atk*S/135],['방어',c.def/62],['내공',rgNq0(c)/135],['속도',(c.spd-52)/20]];
  return '<div class="rgs">'+rows.map(r=>`<span>${r[0]}</span><div class="bar"><i style="width:${Math.round(Math.min(1,Math.max(.05,r[1]))*100)}%"></i></div>`).join('')+'</div>'}
/* 변형(12/15): 같은 문파 두 사람에게서 물려받은 기술·궁극기. 돌파로 열리고, 여기서 골라 둔다(판 도중에는 못 바꾼다) */
function rgFormH(M,kind){const c=M.c,k=RG_KIN15[M.id]||[],cur=fmSrc(M,kind),S=kind?CHARS[cur].ult:CHARS[cur].sk,srcs=[M.id].concat(k);
  return `<div class="rgl"><b>${kind?'궁극기':'기술'} · ${S.n}</b>${cur!==M.id?` <span class="sub">${CHARS[cur].n}에게서 물려받음</span>`:''}<small>${S.d}${kind?'':' <span class="sub">('+S.cd+'초)</span>'}</small>
    <div class="row3">${srcs.map((o,i)=>{const T=kind?CHARS[o].ult:CHARS[o].sk,okk=rgFormOk(M,kind,i);return `<button data-fk="${kind}" data-fi="${i}" class="${cur===o?'pri':''}" ${okk?'':'disabled'}>${T.n}<small>${i===0?'본래':okk?CHARS[o].n+'의 것':'돌파 '+RG_FORM_BRK[kind][i]+'에 열림'}</small></button>`}).join('')}</div></div>`}
/* 인연(12/15): 열다섯 사람끼리. 던전에서 인연인 사람과 함께 다니면 둘 다 피해가 오르고 합격 게이지가 찬다. 가진 사람은 밝게 */
function rgBondH(c){const L=rgBonds(c.id);if(!L.length)return '';return `<p class="sub" style="margin:8px 0 2px">인연인 사람과 함께 다니면 둘 다 피해 +${Math.round(BOND_DM*100)}%, 합격을 쓸 수 있다.</p>${L.map(b=>{const o=CHARS[b.o],has=!!W.own[b.o];return `<div class="rgl" style="display:flex;gap:8px;align-items:center;${has?'':'opacity:.5'}"><div class="sp" style="background-image:url(${IMG[o.art]});margin:0 2px"></div><div><b style="color:${o.c}">${o.n}</b> <span style="color:#ffe45a">「${b.n}」</span>${has?'':' <span class="sub">아직 없는 사람</span>'}<small>${b.d} · 합격 「${b.j}」</small></div></div>`}).join('')}`}
function rgHub(){awkSync(W);const G=W.rgm,own=W.own,ids=CHAR_IDS.filter(id=>own[id]);if(!rgSel||!own[rgSel])rgSel=ids[0];
  let h=`<div class="rgh"><h1>${rgTab==='up'?'대장간':rgTab==='dex'?'서고':'객잔'}</h1><span>초빙패 <b>${W.tix}</b> · 심득 <b>${G.ins}</b></span></div>
  <div class="row3">${[['go','출발'],['pull','초빙'],['up','단련'],['dex','도감']].map(t=>`<button data-t="${t[0]}" class="${rgTab===t[0]?'pri':''}">${t[1]}</button>`).join('')}</div>`;
  const foot=`<p class="rgfoot"><a id="rgLog" style="color:#8fd0ff;text-decoration:underline">${cloudAuth()?cloudAuth().id+' 로그인 중 · 서버에 저장':'로그인하면 서버에 저장된다'}</a><br>${G.runs}판 · 끝까지 깬 횟수 ${G.wins} · 가장 멀리 간 곳 ${G.best>RG_FLOORS?'끝':G.best?G.best+'층':'없음'}${G.heat?' · 열린 단계 '+G.heat:''}</p>`;
  /* 12/15 사용자: "설명 칸·인터페이스가 난잡하다" → 인물 줄(가로로 넘김) · 큰 그림 위에 이름 · 바로 아래 「나선다」 · 그 밑은 소개/무공/인연 세 갈래로 나눠 한 번에 하나만 */
  if(rgTab==='go'){const c=CHARS[rgSel],M=own[rgSel],B=RG_BIO[c.id],nb=rgBonds(c.id).length;if(!['info','arts','bond'].includes(rgSub))rgSub='info';
    h+=`<div class="rgstrip">${ids.map(id=>`<button data-c="${id}" class="${id===rgSel?'pri':''}"><div class="sp" style="background-image:url(${IMG[CHARS[id].art]})"></div><small style="color:${CHARS[id].c}">${CHARS[id].n}</small></button>`).join('')}</div>
    <div class="rghero" style="outline:2px solid ${c.c}">${ilBox(c)}<div class="cap"><b style="color:${c.c}">${c.n}</b>${B?`<i>「${B[0]}」</i>`:''}<small>${c.sect} · <span style="color:${ELEM[c.elem].c}">${ELEM[c.elem].n}</span> · 돌파 <span class="rgpip">${'●'.repeat(M.brk||0)}${'○'.repeat(BRK_MAX-(M.brk||0))}</span></small></div></div>
    <button class="pri" id="rgGo" style="font-size:17px;padding:12px">${W.team[0]===rgSel?c.n+' — 지금 나서 있는 인물':c.n+'(으)로 나선다'}</button>
    <div class="row3 rgsub">${[['info','소개'],['arts','무공'],['bond','인연 '+nb]].map(t=>`<button data-s="${t[0]}" class="${rgSub===t[0]?'pri':''}">${t[1]}</button>`).join('')}</div><div class="rgsec">`;
    if(rgSub==='info')h+=`${B?`<p style="font-size:14px;line-height:1.6;margin:8px 0 10px;color:#e2e5ea">${B[1]}</p>`:''}${rgStatH(c)}<p class="sub" style="margin-top:10px">한 명으로 나서서 마을 북쪽 문으로 가면 던전이다. 5층 우두머리를 잡으면 끝. 쉼터에서 가진 인물 가운데 동료를 만난다. 레벨과 주운 것은 그 판에서만 통한다.</p>`;
    else if(rgSub==='arts')h+=`${rgFormH(M,0)}${rgFormH(M,1)}<div class="rgl"><b>고유 · ${c.pas.n}</b><small>${c.pas.d}</small></div><div class="rgl"><b>전용 비급 · ${rgOwnName(W,rgOwnId(c.id))}</b><small>들고 시작한다. 돌파할수록 성취가 오른다</small></div>${RG_CSYN.filter(e=>rgCsynOn(c,e)).map(e=>`<div class="rgl"><b style="color:#ff9ad0">궁합 「${e[2]}」</b> <span class="sub">${rgItem(e[1]).n}을(를) 지니면</span><small>${e[3]}</small></div>`).join('')}`;
    else h+=rgBondH(c);
    h+=`</div>${foot}`}
  else if(rgTab==='pull'){const L=rgLocked(W).length,all=CHAR_IDS.filter(rgPlayable).length;h+=`<p class="sub" style="margin-top:10px">한 번에 초빙패 1장. <b style="color:#ffd24a">인물 ${Math.round(RG_CHAR_RATE*100)}%</b>(보장까지 ${RG_PITY-W.pity}번), 나머지는 <b style="color:#8fd0ff">새 무공·비급 해금</b> — 열린 것은 그때부터 던전에 나온다. 한 번 열린 것은 다시 나오지 않는다.<br>가진 인물이 또 나오면 한계돌파(다섯 단계, 피해 +${RG_BRK*100}%씩 + 고유 효과 + 같은 문파에게서 물려받는 기술·궁극기). 다 찬 뒤에는 심득 ${RG_DUP_INS}. 해금이 다 끝나면 그 자리는 심득 ${RG_FULL_INS}.<br>초빙패는 던전에서 번다 — 깬 방 셋마다 1, 우두머리 ${RG_BOSS_TIX.join('·')}, 끝까지 깨면 +${RG_WIN_TIX}.</p>
    <div class="row3"><button data-n="1" ${W.tix<1?'disabled':''}>한 번 (1)</button><button data-n="10" class="pri" ${W.tix<10?'disabled':''}>열 번 (10)</button></div><p class="sub">가진 인물 ${ids.length}/${all}명 · 남은 해금 ${L}개<br>해금이 다 끝나면 그 자리에서 인물 조각도 하나씩 나온다 — 조각 ${G.shard||0}/${RG_PICK_N} · <b style="color:#ffd24a">선택권 ${G.pick||0}장</b></p>${G.pick>0?`<p class="sub">선택권으로 받을 인물을 고른다(가진 인물이면 한계돌파).</p><div class="rgc">${CHAR_IDS.filter(rgPlayable).map(id=>`<button data-pk="${id}"><div class="sp" style="background-image:url(${IMG[CHARS[id].art]})"></div><small style="color:${CHARS[id].c}">${CHARS[id].n}${W.own[id]?' '+W.own[id].brk:''}</small></button>`).join('')}</div>`:''}`}
  else if(rgTab==='up'){h+=`<p class="sub" style="margin-top:10px">심득은 판이 끝날 때 받는다. 여기서 올린 것은 모든 판에 계속 남는다.</p>`+Object.keys(RG_UP).map(k=>{const U=RG_UP[k],l=G.up[k]||0,c=rgUpCost(k,l);return `<div class="rgl"><button data-u="${k}" ${l>=U.max||G.ins<c?'disabled':''}>${l>=U.max?'끝':'심득 '+c}</button><b>${U.n} ${l}/${U.max}</b><small>${U.d}</small></div>`}).join('')}
  else{const row=id=>`<div class="rgl">${!rgOpen(W,id)?'<b style="color:#5a626c">잠김</b><small>'+(rgItem(id).lock?(rgItem(id).lock==='b6'?'숨은 층':rgItem(id).lock.slice(1)+'층')+' 우두머리를 잡으면 열린다':'초빙으로 열린다')+'</small>':G.seen[id]||W.rgm.unl[id]?rgItemH(id):'<b style="color:#5a626c">???</b><small>아직 보지 못했다</small>'}</div>`,a=Object.keys(RG_ART),p=Object.keys(RG_PAS).filter(id=>!RG_PAS[id].own),ow=Object.keys(RG_PAS).filter(id=>RG_PAS[id].own&&own[RG_PAS[id].own]),n=x=>x.filter(id=>G.seen[id]).length,sec=(t,o)=>{const k=Object.keys(o);return `<h1 style="font-size:15px;margin-top:12px">${t} ${n(k)}/${k.length}</h1>${k.map(row).join('')}`};
    h+=`<p class="sub" style="margin-top:10px">흔한 것은 처음부터 던전에 나오고, 귀한 것과 절세는 초빙으로 열어야 나온다.</p><h1 style="font-size:15px;margin-top:8px">쓰는 무공 ${n(a)}/${a.length}</h1>${a.map(row).join('')}${sec('무기',RG_WPN)+sec('경공',RG_GG)+sec('심법',RG_SIM)+sec('필살기',RG_FIN)}<h1 style="font-size:15px;margin-top:12px">지니는 비급 ${n(p)}/${p.length}</h1>${p.map(row).join('')}<h1 style="font-size:15px;margin-top:12px">인물 전용 비급 ${ow.length}</h1><p class="sub">가진 인물마다 하나, 그 인물의 고유 능력과 기술을 키운다. 그 인물에게만 걸린다. 들고 시작한다(동료도 합류할 때 들고 온다). 돌파할수록 성취가 오른다 — 3성 · 5성 · 7성 · 9성 · 10성 · 12성 대성.</p>${ow.map(id=>`<div class="rgl">${rgItemH(id)}</div>`).join('')}
    <h1 style="font-size:15px;margin-top:12px">특별 조합</h1>${RG_COMBO.map(c=>`<div class="rgl"><b style="color:#ff9ad0">「${c[2]}」</b> <span class="sub">${[c[0],c[1]].map(id=>rgOpen(W,id)&&(G.seen[id]||G.unl[id])?rgItem(id).n:'???').join(' + ')}</span><small>${c[3]}</small></div>`).join('')}
    <h1 style="font-size:15px;margin-top:12px">꼬리표 시너지</h1>${Object.keys(RG_SYN).map(g=>`<div class="rgl"><b style="color:${RG_TAG[g]}">${g}</b><small>${RG_SYN[g].map(s=>s[0]+'개: '+s[1]).join(' / ')}</small></div>`).join('')}`}
  const B=$('pRgHubB');B.innerHTML=h+(rgTab==='go'?'':foot);show('pRgHub');
  for(const b of B.querySelectorAll('[data-t]'))b.addEventListener('click',()=>{rgTab=b.dataset.t;rgHub();$('pRgHub').scrollTop=0});
  for(const b of B.querySelectorAll('[data-c]'))b.addEventListener('click',()=>{rgSel=b.dataset.c;const t=$('pRgHub').scrollTop;rgHub();$('pRgHub').scrollTop=t});
  for(const b of B.querySelectorAll('[data-s]'))b.addEventListener('click',()=>{rgSub=b.dataset.s;const t=$('pRgHub').scrollTop;rgHub();$('pRgHub').scrollTop=t});
  {const st=B.querySelector('.rgstrip'),on=st&&st.querySelector('.pri');if(on)st.scrollLeft=on.offsetLeft-st.clientWidth/2+30}
  for(const b of B.querySelectorAll('[data-fk]'))b.addEventListener('click',()=>{if(rgFormSet(W,rgSel,+b.dataset.fk,+b.dataset.fi)){takeEvents(W);const t=$('pRgHub').scrollTop;rgHub();$('pRgHub').scrollTop=t}});
  for(const b of B.querySelectorAll('[data-u]'))b.addEventListener('click',()=>{if(rgUpBuy(W,b.dataset.u)){takeEvents(W);rgHub()}});
  for(const b of B.querySelectorAll('[data-n]'))b.addEventListener('click',()=>{const r=rgPull(W,+b.dataset.n);takeEvents(W);if(!r)return;const ch=r.filter(x=>x.t==='char');if(ch.length){show(null);paused=true;gachaShow(ch,()=>rgPullShow(r))}else rgPullShow(r)});
  for(const b of B.querySelectorAll('[data-pk]'))b.addEventListener('click',()=>{if(b.dataset.ok!=='1'){for(const o of B.querySelectorAll('[data-pk]')){o.dataset.ok='';o.classList.remove('pri')}b.dataset.ok='1';b.classList.add('pri');toast(CHARS[b.dataset.pk].n+' — 한 번 더 누르면 받는다',2);return}const r=rgPickChar(W,b.dataset.pk);takeEvents(W);if(!r)return;show(null);paused=true;gachaShow([r],()=>rgPullShow([r]))});
  $('rgLog').addEventListener('click',()=>{clFromTitle=false;cloudAuth()?openAccount():openLogin()});
  if($('rgGo'))$('rgGo').addEventListener('click',()=>{if(W.team[0]!==rgSel){W.rgm.lead=rgSel;rgLead(W,rgSel);takeEvents(W);buildHud()}show(null);toast(CHARS[rgSel].n+' — 북쪽 문으로 가면 던전',2.4)});
  const x=document.createElement('button');x.textContent='닫기';x.addEventListener('click',()=>show(null));B.appendChild(x)}
function rgPullShow(r){const line=x=>x.t==='char'?`<div class="rgl"><b style="color:${CHARS[x.id].c}">${CHARS[x.id].n}</b> <span class="sub">${CHARS[x.id].sect}</span><small style="color:#ffd24a">${x.res==='new'?'새 인물!':x.res==='brk'?'한계돌파 '+x.brk+'단계'+(x.brk>=BRK_MAX?' — 각성!':''):'돌파가 다 찼다 — 심득 +'+x.n}</small></div>`:x.t==='item'?`<div class="rgl"><span class="sub">해금</span> ${rgItemH(x.id)}</div>`:`<div class="rgl"><b>심득 +${x.n} · 인물 조각 +1</b><small>열 것이 더 없다</small></div>`;
  $('pRgPullB').innerHTML=`<h1>초빙 결과</h1>${r.map(line).join('')}<button class="pri" id="rgPX">확인</button>`;show('pRgPull');$('pRgPull').scrollTop=0;$('rgPX').addEventListener('click',()=>{rgTab='pull';rgHub()})}
/* ── 판 안의 창 ── */
function rgPickShow(){const R=W.run;if(!R||!R.pick)return;const P=R.pick,full=R.arts.length>=RG_SLOT;
  let h=(P.kind==='secret'&&R.rooms[R.cur].npc?rgSayH(R.rooms[R.cur].npc,RG_SAGE,rgKin(R,R.rooms[R.cur].npc)):'')+`<h1>${P.kind==='boss'?'우두머리가 남긴 것':P.kind==='elite'?'사범이 내준 것':P.kind==='secret'?'은거한 이의 선물':P.kind==='chest'?'보물 상자':'하나를 고른다'}</h1>`+P.opts.map((id,i)=>`<button class="rgo" data-i="${i}">${rgItemH(id,R)}${rgSwapH(id,R)}</button>`).join('')
    +(P.kind==='secret'&&R.rooms[R.cur].npc?'':'')+`<div class="row3"><button data-i="-1">받지 않는다 (은자 +12)</button>${R.reroll>0?`<button id="rgRe">다시 뽑기 (${R.reroll})</button>`:''}</div>`+rgHaveH(R);
  const B=$('pRgPickB');B.innerHTML=h;show('pRgPick');$('pRgPick').scrollTop=0;
  for(const b of B.querySelectorAll('[data-i]'))b.addEventListener('click',()=>{const i=+b.dataset.i,go=s=>{rgTake(W,i,s);takeEvents(W);rgRunSave();show(null)};if(i<0)go(null);else rgAskSlot(B,P.opts[i],R,go,rgPickShow)});
  if($('rgRe'))$('rgRe').addEventListener('click',()=>{rgReroll(W);W.ev=W.ev.filter(e=>e.k!=='rgPick');rgPickShow()})}
function rgHaveH(R){const T=R.tags,ks=Object.keys(T);return `<p class="sub" style="margin-top:10px">꼬리표: ${ks.length?ks.map(g=>`<span style="color:${RG_TAG[g]}">${g} ${T[g]}</span>`).join(' · '):'아직 없음'} (2개·4개에서 효과)${R.combos.length?'<br>특별 조합: '+R.combos.map(c=>'「'+c+'」').join(' '):''}${R.csyn.length?'<br>궁합: '+R.csyn.map(c=>'「'+c+'」').join(' '):''}</p>`}
const rgSayH=(id,txt,kin)=>{const c=CHARS[id];return `<div class="row" style="margin:6px 0"><div class="sp" style="background-image:url(${IMG[c.art]})"></div><div><b style="color:${c.c}">${c.n}</b> <span class="sub">${c.sect}${kin?' · <span style="color:#ffe45a">동문</span>':''}</span><br><span style="font-size:13px">「${txt}」</span></div></div>`};
function rgShop(){const R=W.run,rm=R.rooms[R.cur],kin=rgKin(R,rm.npc);let h=`<h1>${rm.npc?CHARS[rm.npc].n+'의 좌판':'상점'}</h1>${rm.npc?rgSayH(rm.npc,kin?'동문이군. 조금 깎아 주지.':RG_HI[CHARS[rm.npc].sk0],kin):''}<p class="mats">은자 <b>${R.gold}</b></p>`+rm.goods.map((g,i)=>{const c=rgPrice(W,g);return `<div class="rgl"><button data-b="${i}" ${g.sold||R.gold<c?'disabled':''}>${g.sold?'팔림':'은자 '+c}</button>${g.t==='item'?rgItemH(g.id,R)+(g.sold?'':rgSwapH(g.id,R)):`<b>${g.n}</b><small>${g.d}</small>`}</div>`}).join('')+rgHaveH(R)+'<button class="pri" id="rgXS">닫기</button>';
  const B=$('pRgShopB');B.innerHTML=h;show('pRgShop');for(const b of B.querySelectorAll('[data-b]'))b.addEventListener('click',()=>{const i=+b.dataset.b,g=rm.goods[i],go=s=>{rgBuy(W,i,s);takeEvents(W);rgRunSave();rgShop()};if(g.t==='item')rgAskSlot(B,g.id,R,go,rgShop);else go(null)});$('rgXS').addEventListener('click',()=>show(null))}
function rgRestShow(){const R=W.run,al=rgAllies(W),rm=R.rooms[R.cur],took=rm.took||[],BN=rm.npc&&RG_BOON[CHARS[rm.npc].sk0];let h=`<h1>쉼터</h1>${rm.npc?rgSayH(rm.npc,RG_HI[CHARS[rm.npc].sk0],rgKin(R,rm.npc)):''}<p class="sub">${R.up.rest?'두 가지를 고를 수 있다(같은 것은 한 번).':'하나만 고를 수 있다.'}</p>${BN&&!took.includes('boon')?`<button class="rgo" data-r="boon"><b style="color:${CHARS[rm.npc].c}">${CHARS[rm.npc].n}의 ${BN[0]}</b><small>${BN[1]}</small></button>`:''}<button class="rgo" data-r="heal"><b>쉰다</b><small>아군 모두 체력 ${RG_REST_HEAL*100}% 회복. 쓰러진 사람도 일어난다</small></button>${R.curN>0&&!took.some(t=>String(t).startsWith('purge'))?R.pas.filter(id=>RG_PAS[id].cur).map(id=>`<button class="rgo" data-r="purge:${id}"><b style="color:#ff6a6a">저주를 씻는다 · ${RG_PAS[id].n}</b><small>이것 하나만 버린다(효과도 사라진다) · 나머지 저주받은 템은 그대로${R.curN===RG_CURSE_MARK?' · 낙인이 풀린다':''}</small></button>`).join(''):''}<button class="rgo" data-r="train"><b>수련한다</b><small>모두 레벨 +1</small></button>`
    +al.filter(id=>!R.ids.includes(id)).map(id=>{const c=CHARS[id],b=R.ids.map(o=>bondOf(o,id)).find(Boolean);return `<button class="rgo" data-r="${id}"><b style="color:${c.c}">${c.n}</b> <span class="sub">${c.sect} · ${stars(c.star)}</span><small>동료로 맞는다 — 얼굴을 눌러 바꿔 가며 싸운다${b?' · <span style="color:#ffe45a">인연: 합격기를 쓸 수 있다</span>':''}</small></button>`}).join('')
    +(R.ids.length>=RG_PARTY?'<p class="sub">일행이 셋이라 더 맞을 수 없다.</p>':al.length?'':'<p class="sub">만날 사람이 없다 — 초빙으로 사람을 늘리면 여기서 만난다.</p>')+'<button id="rgXR">그냥 간다</button>';
  const B=$('pRgRestB');B.innerHTML=h;show('pRgRest');for(const b of B.querySelectorAll('[data-r]'))b.addEventListener('click',()=>{rgRest(W,b.dataset.r);takeEvents(W);rgRunSave();buildHud();show(null)});$('rgXR').addEventListener('click',()=>show(null))}
function rgInfo(){const R=W.run;let h=`<h1>보따리 · ${R.floor}층</h1><p class="mats">은자 <b>${R.gold}</b> · 내공 <b>${Math.floor(R.nq)}/${R.nqMax}</b> · 깬 방 <b>${R.cleared}</b></p>${R.lv||(R.cons||[]).length?`<p class="sub">${R.lv?`<b style="color:#ff8a7a">${R.lv}단계</b>`:''}${(R.cons||[]).map(k=>` · <span style="color:#ffb070">${RG_CONS[k].n}</span>`).join('')} — 초빙패 +${Math.round((RG_LV_TIX*(R.lv||0)+RG_CON_TIX*(R.cons||[]).length)*100)}%</p>`:''}
    <h1 style="font-size:15px;margin-top:8px">쓰는 무공 ${R.arts.length}/${RG_SLOT}</h1>${R.arts.map(id=>`<div class="rgl">${rgItemH(id,R)}</div>`).join('')||'<p class="sub">아직 없다. 보물 방과 상점에서 잘 나온다.</p>'}
    <h1 style="font-size:15px;margin-top:12px">경공 ${R.gg.length}/${RG_GSLOT}</h1>${R.gg.map(id=>`<div class="rgl">${rgItemH(id,R)}</div>`).join('')||'<p class="sub">아직 없다 — 회피가 바뀐다. 둘을 지니면 둘 다 걸린다.</p>'}
    ${[['wpn','무기','한 자루만 든다. 보물 방·연무장·우두머리에서 잘 나온다'],['sim','심법','내공이 차는 방식이 바뀐다'],['fin','필살기','궁극기를 쓰면 이어서 나간다']].map(q=>`<h1 style="font-size:15px;margin-top:12px">${q[1]}</h1>${R[q[0]]?`<div class="rgl">${rgItemH(R[q[0]],R)}</div>`:`<p class="sub">아직 없다 — ${q[2]}.</p>`}`).join('')}
    <h1 style="font-size:15px;margin-top:12px">지니는 비급 ${R.pas.length}</h1>${R.pas.map(id=>`<div class="rgl">${rgItemH(id,R)}</div>`).join('')||'<p class="sub">아직 없다.</p>'}
    <h1 style="font-size:15px;margin-top:12px">시너지</h1>${Object.keys(R.tags).map(g=>{const n=R.tags[g],on=RG_SYN[g].filter(s=>n>=s[0]),nx=RG_SYN[g].find(s=>n<s[0]);return `<div class="rgl"><b style="color:${RG_TAG[g]}">${g} ${n}</b><small>${on.length?on[on.length-1][1]:'아직 효과 없음'}${nx?' · 다음('+nx[0]+'개): '+nx[1]:''}</small></div>`}).join('')||'<p class="sub">같은 꼬리표를 2개·4개 모으면 효과가 열린다.</p>'}
    ${R.combos.map(n=>{const c=RG_COMBO.find(x=>x[2]===n);return `<div class="rgl"><b style="color:#ff9ad0">특별 조합 「${n}」</b><small>${c[3]}</small></div>`}).join('')}
    ${R.csyn.map(n=>{const c=RG_CSYN.find(x=>x[2]===n);return `<div class="rgl"><b style="color:#ff9ad0">궁합 「${n}」</b><small>${c[3]}</small></div>`}).join('')}
    <button class="pri" id="rgXI">닫기</button><button id="rgQuit">이번 판을 그만둔다</button><p class="sub">자판: F 무공 · G 무공 바꿈 · C 살펴보기 · Tab 보따리</p>`;
  const B=$('pRgInfoB');B.innerHTML=h;show('pRgInfo');$('pRgInfo').scrollTop=0;$('rgXI').addEventListener('click',()=>show(null));
  $('rgQuit').addEventListener('click',()=>{if($('rgQuit').dataset.ok){rgEnd(W,false);takeEvents(W)}else{$('rgQuit').dataset.ok=1;$('rgQuit').textContent='한 번 더 누르면 그만둔다 (지금까지 번 것은 받는다)'}})}
function rgEndShow(){const o=W.rgLast;if(!o)return;const mm=Math.floor(o.time/60),ss=o.time%60,row=(a,b)=>`<div><span>${a}</span><b>${b}</b></div>`;
  $('pRgEndB').innerHTML=`<h1>${o.tru?'진엔딩 — 강호제일!':o.win?(o.hidden?'숨은 층까지 깼다!':'던전을 끝까지 깼다!'):(o.hidden?'숨은 층':o.floor+'층')+'에서 쓰러졌다'}</h1><div id="resBox">${row('판',(o.pc?'PC판':'보통')+(o.lv?' · '+o.lv+'단계':'')+((o.cons||[]).length?' · 제약 '+o.cons.length:''))+row('걸린 시간',mm+'분 '+ss+'초')+row('깬 방',o.rooms)+row('쓰러뜨린 적',o.kills)+row('잡은 우두머리',o.boss)+row('일행',o.ids.map(id=>CHARS[id].n).join(' · '))+row('초빙패','+'+o.tix)+row('심득','+'+o.ins)}</div>
    ${o.pickGot?'<p style="color:#f4f0ff;margin:8px 0 0">진엔딩 — 인물 선택권 +1 (객잔에서 원하는 인물을 고른다)</p>':''}${o.heatUp?`<p style="color:#ff8a7a;margin:8px 0 0">${o.heatUp}단계가 열렸다 — 문에서 고를 수 있다</p>`:''}${o.first.map(s=>`<p style="color:#ffe45a;margin:8px 0 0">${s} — 초빙패 +${RG_FIRST_TIX}</p>`).join('')}<p class="sub">모은 것: ${o.arts.concat(o.pas).map(id=>rgItem(id).n).join(' · ')||'없음'}</p><button class="pri" id="rgHome">마을로</button>`;
  for(const id of ['rgBar','rgMini','bRg','bArt','bArtSel','rgUse'])$(id).style.display='none';buildHud();show('pRgEnd');$('rgHome').addEventListener('click',()=>show(null))}
function rgNpcShow(){const R=W.run,rm=R.rooms[R.cur],E=RG_NEV[rm.ev];if(!E||rm.used)return;const B=$('pRgNpcB');B.innerHTML=`<h1>길손</h1>${rgSayH(rm.npc,E.say,rgKin(R,rm.npc))}`+E.opt.map((o,i)=>`<button class="rgo" data-e="${i}"><b>${o[0]}</b><small>${o[1]}</small></button>`).join('')+'<button id="rgXN">나중에</button>';show('pRgNpc');
  for(const b of B.querySelectorAll('[data-e]'))b.addEventListener('click',()=>{const m=rgNpcDo(W,+b.dataset.e);takeEvents(W);rgRunSave();show(null);if(m)toast(m,2.2)});$('rgXN').addEventListener('click',()=>show(null))}
function rgAsk2(){const B=$('pRgNpcB');B.innerHTML=`<h1>빛나는 문</h1><p>숨은 층의 우두머리가 쓰러진 자리에 문이 하나 더 열렸다. 최고 난이도에서만 보이는 문이다. 그 너머 <b style="color:#f4f0ff">강호의 끝</b>에는 모든 칼의 마지막 주인이 기다린다 — 지금까지의 누구보다 사납다.</p><button class="rgo" data-h="1"><b style="color:#f4f0ff">문을 연다</b><small>쉼터 하나, 그리고 우두머리 한 판. 이기면 진엔딩 · 초빙패 +30</small></button><button class="rgo" data-h="0"><b>던전을 나선다</b><small>여기서 끝낸다(지금까지처럼 깬 것으로 친다)</small></button>`;show('pRgNpc');
  for(const b of B.querySelectorAll('[data-h]'))b.addEventListener('click',()=>{show(null);rgNextFloor(W,b.dataset.h==='1');takeEvents(W);rgMini();if(W.run)buildHud()})}
function rgAsk(){const B=$('pRgNpcB');B.innerHTML=`<h1>신물이 운다</h1><p>모은 조각 셋이 맞물려 비석 아래에서 길이 하나 더 열렸다. <b style="color:#d8a0ff">숨은 층</b>에는 옛 신병의 주인이 잠들어 있다 — 지금까지보다 훨씬 사납다.</p><button class="rgo" data-h="1"><b style="color:#d8a0ff">숨은 층으로 내려간다</b><small>쓰러지면 여기까지 번 것만 받는다. 깨면 초빙패를 더 받는다</small></button><button class="rgo" data-h="0"><b>던전을 나선다</b><small>여기서 끝낸다</small></button>`;show('pRgNpc');
  for(const b of B.querySelectorAll('[data-h]'))b.addEventListener('click',()=>{show(null);rgNextFloor(W,b.dataset.h==='1');takeEvents(W);rgMini();if(W.run)buildHud()})}
/* 던전 문: 단계가 하나라도 열렸거나 한 번이라도 끝까지 깼으면 나서기 전에 단계와 제약을 고른다(처음 하는 사람은 바로 들어간다) */
let rgGateLv=null,rgGateCons=[];
function rgGoRun(opt){if(rgStart(W,W.team[0],0,opt)){show(null);takeEvents(W);buildHud();rgMini();toast((W.run.lv?W.run.lv+'단계 · ':'')+(W.run.pc?'1층 · PC판 — 적이 많고 탄이 촘촘하다':'1층 — 문으로 나가 방을 돌아라'),2.4)}}
function rgGate(){const G=W.rgm,mx=Math.min(RG_LV_MAX,G.heat||0);if(rgGateLv==null||rgGateLv>mx)rgGateLv=mx;rgGateCons=rgGateCons.filter(k=>RG_CONS[k]);const lv=rgGateLv,k=RG_LV_TIX*lv+RG_CON_TIX*rgGateCons.length;
  $('pRgGateB').innerHTML=`<h1>던전 문</h1><p class="sub">${CHARS[W.team[0]].n}(으)로 나선다. 끝까지 깨면 다음 단계가 열린다(지금 ${mx}단계까지).</p>
    <h1 style="font-size:15px;margin-top:8px">단계</h1><div class="rgc">${Array.from({length:mx+1},(_,i)=>`<button data-lv="${i}" class="${i===lv?'pri':''}" style="min-width:40px;padding:8px 4px">${i}</button>`).join('')}</div>
    <p class="sub">${lv?`적 +${Math.round(RG_LV_MORE*lv*100)}% · <b style="color:#ff5a5a">저주받은 적</b> ${Math.round(Math.min(.4,RG_LV_CURSE*lv)*100)}% · 초빙패 +${Math.round(RG_LV_TIX*lv*100)}%`:'기본 — 적이 가장 적다'}<br><b style="color:#ff5a5a">저주받은 적</b>: 붉은 기운. 세고 빠르다. 맞으면 ${RG_CURSE_T}초 동안 회복이 안 된다. 쓰러지면 그 자리가 터진다. 잡으면 은자를 더 주고 가끔 초빙패를 준다.</p>
    <h1 style="font-size:15px;margin-top:10px">제약 <span class="sub">하나에 초빙패 +${RG_CON_TIX*100}%</span></h1>${Object.keys(RG_CONS).map(c=>`<div class="rgl"><button data-con="${c}" class="${rgGateCons.includes(c)?'pri':''}">${rgGateCons.includes(c)?'켬':'끔'}</button><b>${RG_CONS[c].n}</b><small>${RG_CONS[c].d}</small></div>`).join('')}
    <p style="margin:10px 0 0;color:#ffd24a">이 판의 초빙패 +${Math.round(k*100)}%</p><button class="pri" id="rgGateGo" style="font-size:17px;padding:12px">나선다</button><button id="rgGateX">돌아간다</button>`;
  const B=$('pRgGateB');for(const b of B.querySelectorAll('[data-lv]'))b.addEventListener('click',()=>{rgGateLv=+b.dataset.lv;rgGate()});
  for(const b of B.querySelectorAll('[data-con]'))b.addEventListener('click',()=>{const c=b.dataset.con;rgGateCons=rgGateCons.includes(c)?rgGateCons.filter(x=>x!==c):rgGateCons.concat(c);rgGate()});
  $('rgGateGo').addEventListener('click',()=>rgGoRun({lv:rgGateLv,cons:rgGateCons.slice()}));$('rgGateX').addEventListener('click',()=>show(null));show('pRgGate')}
function rgDo(){const s=rgSpot(W);if(!s)return;if(!W.run){if(s.k==='gate'){if((W.rgm.heat||0)>0||W.rgm.wins>0){rgGate();return}if(rgStart(W,W.team[0])){takeEvents(W);buildHud();rgMini();toast(W.run&&W.run.pc?'1층 · PC판 — 적이 많고 탄이 촘촘하다':'1층 — 문으로 나가 방을 돌아라',2.4)}}else if(s.k==='folk'){const c=CHARS[s.id];$('pRgNpcB').innerHTML=rgSayH(s.id,RG_HI[c.sk0],rgKin({ids:W.team},s.id))+`<p class="sub">${c.sect}의 ${c.n}. 던전 안에서 상점이나 쉼터, 숨은 방에서 다시 만날 수 있다.</p><button class="pri" id="rgXF">그럼 이만</button>`;show('pRgNpc');$('rgXF').addEventListener('click',()=>show(null))}
    else{rgTab=s.k==='train'?'up':s.k==='dex'?'dex':'go';rgSel=W.team[0];rgHub();$('pRgHub').scrollTop=0}return}const k=rgUse(W);takeEvents(W);if(k==='shop')rgShop();else if(k==='rest')rgRestShow();else if(k==='npc')rgNpcShow();else if(k==='ask')rgAsk();else if(k==='ask2')rgAsk2();else if(k==='stairs'){rgMini();buildHud()}}
/* ── 이벤트 · HUD · 작은 지도 ── */
/* ── 진엔딩 이야기(12/9): 최고 난이도에서 숨은 층을 깨면 열리는 "강호의 끝" ── */
function rgStoryLines(key){const M=W.party[W.act]||W.party[0],c=M?M.c:{n:'나',c:'#fff',art:'ch_G_10'},N=t=>['강호','#ffe9a0','ch_G_10',t,false],B=t=>['빈칼의 주인','#f4f0ff','ch_G_10',t,false];
  if(key==='in')return[N('문 너머는 고요했다. 앞서 쓰러뜨린 우두머리들의 칼이 한 줄로 꽂혀, 모두 같은 쪽을 가리킨다.'),N('칼들은 제 주인을 기억하고 있었다. 그리고 그 주인들이 오래전 한 사람의 칼 아래 섰다는 것도.')];
  return[B('이겼구나. 나는 강호제일이 되려던 이들이 남긴 마지막 그림자였다.'),B('이기면 칼은 무거워지고, 칼집은 비어 간다. 너는 그걸 알고도 끝까지 올라왔다.'),B('이제 칼을 내려놓아라. 강호는 다시 돌 것이고, 그 위에 네 이름이 남는다.'),[c.n,c.c,c.art,'칼은 쉬어도 된다. 길은 우리가 간다.',true],N('바람이 불었다. 빈 칼집에 처음으로 달빛이 들었다. — 강호제일. 그리고 새 아침.')]}
function rgEvent(W,e){const run=W.run&&W.run.rogue;
  if(e.k==='rgPick'||e.k==='rgRoom')rgRunSave();
  if(e.k==='rgPick'){const go=()=>{if(!(W.run&&W.run.pick&&!W.over))return;if(talkQ||sayT>0){setTimeout(go,250);return}$('talk').className='';rgPickShow()};setTimeout(go,650);return true}   // 우두머리의 마지막 말이 끝난 뒤에 무공 고르기를 띄운다(겹침 방지)
  if(e.k==='rgRoom'){rgMini();return true}
  if(e.k==='rgStory'){if(!(navigator.webdriver&&!window.__talkOn))talkStart(rgStoryLines(e.key));return true}
  if(e.k==='rgEnd'){rgRunDrop();if(W.rgLast&&W.rgLast.tru&&!(navigator.webdriver&&!window.__talkOn)){talkDone=rgEndShow;talkStart(rgStoryLines('out'))}else rgEndShow();return true}
  if(!run)return false;
  if(e.k==='over'){rgRunDrop();setTimeout(()=>{if(W.run&&W.run.rogue){rgEnd(W,false);takeEvents(W)}},1100);return true}
  if(e.k==='open'){toast(W.map.boss?'우두머리를 쓰러뜨렸다! 비석을 살펴 다음으로':W.map.elite?'사범을 꺾었다!':'문이 열렸다',2);return true}
  if(e.k==='result')return true;
  return false}
function rgOnMap(W){if(W.map.town){$('where').textContent='객잔 마을 · 초빙패 '+W.tix;$('hint').textContent='북쪽 문이 던전이다';return}if(!W.run||!W.run.rogue)return;$('where').textContent=W.map.name;$('hint').textContent='';toast(W.map.name,1.2)}
const RG_USE={folk:'말을 건다',inn:'객잔 — 인물·초빙',train:'대장간 — 단련',dex:'서고 — 도감',gate:'던전에 들어간다',chest:'상자를 연다',shop:'상점',rest:'쉼터',stairs:'다음으로',npc:'말을 건다',sage:'말을 건다'};
function rgHud(){const R=W.run&&W.run.rogue?W.run:null,on=!!R;for(const id of ['rgBar','rgMini','bRg'])$(id).style.display=on?'block':'none';
  if(!on){$('bArt').style.display=$('bArtSel').style.display='none';const s=!paused&&W.map.town&&rgSpot(W),bu=$('rgUse');bu.style.display=s?'block':'none';if(s&&bu.textContent!==RG_USE[s.k])bu.textContent=RG_USE[s.k];return}
  const t=`은자 ${R.gold}${R.tokens?` <span style="color:#d8a0ff">· 신물 ${R.tokens}/${RG_TOKEN}</span>`:''} <span>· 내공</span><div class="nq"><i style="width:${Math.round(R.nq/R.nqMax*100)}%"></i></div><span>${Math.floor(R.nq)}</span>${R.lv?` <span style="color:#ff8a7a">· ${R.lv}단계</span>`:''}${rgCursed(W)?` <b style="color:#ff4a4a">· 저주 ${Math.ceil(R.curseT-W.t)}초</b>`:''}`;if(rgHud.t!==t){rgHud.t=t;$('rgBar').innerHTML=t}
  const id=R.arts[R.sel],ba=$('bArt');ba.style.display=id?'flex':'none';$('bArtSel').style.display=R.arts.length>1?'flex':'none';
  if(id){const A=RG_ART[id],c=rgCost(W,A);ba.classList.toggle('no',R.nq<c);const s=A.n+' '+c;if($('bArtN').textContent!==s)$('bArtN').textContent=s}
  const s=!paused&&rgSpot(W),bu=$('rgUse');bu.style.display=s?'block':'none';if(s){const lab=s.k==='stairs'&&R.floor>=RG_FLOORS?(R.floor===RG_FLOORS&&R.tokens>=RG_TOKEN?'비석을 살핀다':rgTrueOpen(R)?'빛나는 문을 살핀다':R.tf?'이야기의 끝을 본다':'던전을 나선다'):RG_USE[s.k];if(bu.textContent!==lab)bu.textContent=lab}}
const RG_MC={secret:'#d8a0ff',start:'#8b93a0',fight:'#c2643f',elite:'#ff8a4a',chest:'#f0c040',shop:'#8fd0ff',rest:'#9fe89a',boss:'#d05a8a'},RG_ML={secret:'숨',elite:'사',chest:'보',shop:'상',rest:'쉼',boss:'우'};
function rgMini(){const R=W.run;if(!R||!R.rogue||!R.rooms)return;const cv=$('rgMini'),g=cv.getContext('2d'),S=172,c=30,gap=4,o=(S-5*c-4*gap)/2,X=r=>o+r.gx*(c+gap),Y=r=>o+r.gy*(c+gap);g.clearRect(0,0,S,S);
  g.strokeStyle='#5a626c';g.lineWidth=3;for(const r of R.rooms){if(!r.seen)continue;for(const d in r.nb){const b=R.rooms[r.nb[d]];g.beginPath();g.moveTo(X(r)+c/2,Y(r)+c/2);g.lineTo(X(b)+c/2,Y(b)+c/2);g.stroke()}}
  for(const r of R.rooms){if(!r.seen&&!r.known)continue;const x=X(r),y=Y(r),col=RG_MC[r.type];g.fillStyle=r.seen?(r.clr?'#2a303a':col):'#161a20';g.fillRect(x,y,c,c);g.strokeStyle=r.i===R.cur?'#fff':col;g.lineWidth=r.i===R.cur?4:2;g.strokeRect(x+1,y+1,c-2,c-2);
    const l=r.seen||r.type==='boss'?RG_ML[r.type]:(r.seen?'':'?');if(l){g.font='18px G11';g.textAlign='center';g.textBaseline='middle';g.fillStyle=r.seen&&!r.clr?'#12141a':col;g.fillText(l,x+c/2,y+c/2+1)}}}
/* ── 싸움터 위에 그리는 것(40_view.js 의 문 그리는 자리에서 부른다) ── */
function rgDoor(W,d,shut,im,ox,oy){const R=W.run;
  if(shut){if(!im)return;if(d.side){for(let y=d.y;y<d.y+d.h;y+=14)cx.drawImage(im,d.x+(d.x?0:14)-ox,y+2-oy,16,14)}else for(let x=d.x;x<d.x+d.w;x+=16)cx.drawImage(im,x-ox,d.y+(d.dir==='n'?d.h-18:2)-oy,16,14);return}
  if(!R||!R.rooms)return;const nb=R.rooms[R.rooms[R.cur].nb[d.dir]];if(!nb)return;
  {const k=.16+.1*Math.sin(tick*4);cx.fillStyle='rgba(255,224,138,'+k.toFixed(3)+')';cx.fillRect(d.x-ox,d.y-oy,d.w,d.h);cx.fillStyle='#3a2a18';if(d.side){cx.fillRect(d.x-ox,d.y-3-oy,d.w,3);cx.fillRect(d.x-ox,d.y+d.h-oy,d.w,3)}else{cx.fillRect(d.x-3-ox,d.y-oy,3,d.h);cx.fillRect(d.x+d.w-ox,d.y-oy,3,d.h)}
   const a={n:'▲',s:'▼',w:'◀',e:'▶'}[d.dir],o=(Math.sin(tick*6)+1)*2;txt(a,d.x+d.w/2-ox+(d.dir==='w'?-o:d.dir==='e'?o:0),d.y+d.h/2+4-oy+(d.dir==='n'?-o:d.dir==='s'?o:0),'#ffe08a',12)}
  const b=Math.sin(tick*5)*2,pos={n:[d.x+d.w/2,d.y+d.h+14+b],s:[d.x+d.w/2,d.y-4-b],w:[d.x+d.w+18+b,d.y+d.h/2+3],e:[d.x-18-b,d.y+d.h/2+3]}[d.dir];
  const lab=nb.type==='fight'?(nb.clr?'지나온 방':'싸움터'):RG_TYPE[nb.type],col=nb.clr&&nb.type==='fight'?'#8b93a0':RG_MC[nb.type]==='#c2643f'?'#ffb08a':RG_MC[nb.type];txt(lab,pos[0]-ox,pos[1]-oy,col,9)}
function rgSpots(W,ox,oy){for(const t of W.map.traps||[]){if(t.k==='spike'){cx.fillStyle='#4a3a2a';for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)cx.fillRect(t.x+i*5-1-ox,t.y+j*5-1-oy,2,2);cx.strokeStyle='rgba(200,160,112,.5)';cx.strokeRect(t.x-9-ox,t.y-9-oy,18,18)}else if(t.k!=='rock'){cx.fillStyle=t.k==='dart'?'#8a8a9a':'#a0522d';cx.fillRect(t.x-(t.a?0:6)-ox,t.y-5-oy,6,10);cx.fillStyle='#1a1410';cx.fillRect(t.x-(t.a?-1:4)-ox,t.y-2-oy,3,4)}}
  if(W.locked)return;const b=Math.sin(tick*4)*2;
  {const R=W.run,rm=R&&R.rooms&&R.rooms[R.cur],m=W.map;if(rm&&rm.sec&&!rm.sec.f){const c=(m.w>>1)*TS+8,my=(m.h>>1)*TS+8,q={n:[c,2*TS+6],s:[c,(m.h-2)*TS-2],w:[2*TS+14,my],e:[(m.w-2)*TS-14,my]}[rm.sec.d];if(hyp(W.pl.x-q[0],W.pl.y-q[1])<54)txt('벽에 금이 가 있다',q[0]-ox,q[1]-oy,'#b8a0d8',9)}}for(const s of W.map.spots){if(W.map.town){if(s.k==='gate'||s.k==='dex')txt(s.k==='gate'?'던전':'서고',s.x-ox,s.y-26+b-oy,'#ffe08a',9);continue}if(s.k==='npc'||s.k==='sage'){txt('…',s.x-ox,s.y-44+b-oy,'#ffe08a',11);continue}txt({chest:'보물 상자',shop:'상점',rest:'쉼터',stairs:'다음으로'}[s.k],s.x-ox,s.y-30+b-oy,'#ffe08a',9)}}
