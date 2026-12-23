/* ───────── 초식 판 · 자동 조작 · 깨달음 나무 (12/23, 시제품: 매설화) ─────────
   사용자 결정(12/23):
   · 모바일에서 조작이 많다 → 무공 단추를 없애고, 평타는 자동 공격(멈추면 친다), 개인 기술은 준비되면 저절로, 궁극기는 연환 끝에 저절로
   · 무공은 문파 대표 무공서의 초식 세 칸(1·2·3초식)이 내공이 찰 때마다 순서대로 나간다. 순서대로 이어지면 「연환」
   · 공통 무공은 초식에 얹는 요결(「매화만개-빙」) — 초식이 나갈 때 함께 나간다(피해는 sectArtK로 낮춤)
   · 2·3초식은 깨달음 나무에서 깨치고, 판 안에서 최대 내공이 NEO_NEED 이상이어야 발현
   · 판 안 레벨 오름 없음(레벨 고정 NEO_LV). 깨달음(=깨달음) 나무로 강해진다. 한계돌파는 나무의 특별한 칸을 여는 열쇠
   · 대장간은 그대로
   이 판은 NEO에 무공서가 있는 인물이 대표일 때만(R.neo). 나머지 인물은 지금까지대로 */
const NEO_LV=12,NEO_NEED=[0,110,140],NEO_REGEN=11,NEO_CHAIN=1.25,NEO_OUI=1.5;
const NEO={
  maeseolhwa:{book:'이십사수매화검법',c:'#ff8fb8',img:['hongryeon','hongryeon','hwanyeong'],forms:[
    {n:'1초식 · 매화만개',cost:30,d:'앞으로 꽃잎 검기 일곱 줄',S:SK('매화만개',0,'',.3,[[.04,'shots',{n:7,fan:.13,spd:270,rng:160,r:8,mul:.95,fx:'petal'}]])},
    {n:'2초식 · 낙영분분',cost:30,d:'둘레를 베며 적마다 꽃잎 두 장',S:SK('낙영분분',0,'',.3,[[.04,'skStack',{r:74,n:2,mul:1.7}]])},
    {n:'3초식 · 매화칠절',cost:30,d:'앞을 곧게 꿰뚫고, 가장 가까운 적을 곧바로 「낙화」',S:SK('매화칠절',0,'',.3,[[.04,'beam',{len:100,w:18,mul:3.4}],[.12,'skPop',{one:1,rng:160}]])}]}};
const neoOf=R=>R&&R.neo&&NEO[R.ids[0]];
/* ── 깨달음 나무 ── 칸: [id, 가지, 이름, 설명, 비용, 앞 칸, 돌파 열쇠, 효과] */
const NEO_TREE={maeseolhwa:[
  ['f1a','검','1초식 수련','1초식 피해 +30%',20,null,0,{f0:.3}],
  ['f2','검','2초식 깨침','이십사수매화검법 2초식을 깨친다(판에서 최대 내공 110 이상이면 발현)',40,'f1a',0,{form:1}],
  ['f2a','검','2초식 수련','2초식 피해 +30%',40,'f2',0,{f1:.3}],
  ['f3','검','3초식 깨침','3초식을 깨친다(최대 내공 140 이상이면 발현)',80,'f2a',0,{form:2}],
  ['f3a','검','3초식 수련','3초식 피해 +30%',80,'f3',0,{f2:.3}],
  ['oui','검','오의','연환 끝 궁극기 피해 +50%',120,'f3a',2,{oui:.5}],
  ['nq1','기','내공 쌓기 1','최대 내공 +10',15,null,0,{nq:10}],
  ['nq2','기','내공 쌓기 2','최대 내공 +10',25,'nq1',0,{nq:10}],
  ['nq3','기','내공 쌓기 3','최대 내공 +15',40,'nq2',0,{nq:15}],
  ['spd','기','운기조식','초식이 나가는 빠르기 +15%',50,'nq3',0,{spd:.15}],
  ['nq4','기','소주천','최대 내공 +20',70,'spd',1,{nq:20}],
  ['yo2','기','대주천','요결을 초식마다 하나 더 얹는다',100,'nq4',3,{yo:1}],
  ['atk1','몸','근골 1','공격 +5%',10,null,0,{atk:.05}],
  ['hp1','몸','근골 2','체력 +5%',10,'atk1',0,{hp:.05}],
  ['atk2','몸','근골 3','공격 +5%',20,'hp1',0,{atk:.05}],
  ['hp2','몸','근골 4','체력 +5%',20,'atk2',0,{hp:.05}],
  ['def','몸','철포삼','방어 +6',25,'hp2',0,{def:6}],
  ['crit','몸','예기','치명 +5%',30,'def',0,{crit:.05}],
  ['dodge','몸','보법','회피 재사용 -0.15초',40,'crit',1,{dodge:.15}],
  ['awk','몸','환골탈태','공격 +10% · 체력 +10%',120,'dodge',5,{atk:.1,hp:.1}]]};
const neoTree=(W,id)=>{const G=W.rgm;G.tree=G.tree||{};return G.tree[id]=G.tree[id]||{}};
function neoTreeSum(W,id){const t=neoTree(W,id),o={};for(const n of NEO_TREE[id]||[])if(t[n[0]])for(const k in n[7])o[k]=(o[k]||0)+n[7][k];return o}
function neoTreeBuy(W,id,nid){const n=(NEO_TREE[id]||[]).find(x=>x[0]===nid),t=neoTree(W,id),G=W.rgm,M=W.own[id];if(!n||t[nid]||W.run)return false;if(n[5]&&!t[n[5]])return false;if(n[6]&&(!M||(M.brk||0)<n[6]))return false;if(G.ins<n[4])return false;G.ins-=n[4];t[nid]=1;return true}
/* ── 판 시작: 초식 판 켜기 · 레벨 고정 ── */
{const s0=rgStart;rgStart=function(W,id,seed,opt){const ok=s0.apply(this,arguments);if(ok&&W.run&&NEO[id]){const R=W.run;R.neo=1;if(!(typeof CTL_HAND!=='undefined'&&CTL_HAND))W.autoAtk=true;R.neoT=neoTreeSum(W,id);R.fi=0;R.neoF=1;R.neoSeen=1;R.cyc=0;
    for(const M of W.party){M.lv=NEO_LV;calcStats(M);M.hp=M.max}rgRecalc(W);R.nq=0}return ok}}
/* 방마다 레벨이 오르는 대신, 층 우두머리를 넘으면 「경지」가 한 단계 오른다(사용자 12/23 '경지가 얼마 이상'). 속으로는 레벨 NEO_GJ씩 — 잔방 수에 휘둘리지 않는다 */
/* 오의(궁극기)는 연환 NEO_UCYC바퀴마다 한 번, 그리고 지난 오의에서 NEO_UCD초가 지나야 (사용자 12/23 '궁극기 너무 자주 안 나가게') */
const NEO_UCYC=2,NEO_UCD=30;
const NEO_GJ=3,NEO_GJN=['','소성','대성','화경','현경','생사경','자연경'];
{const l0=rgLevel;rgLevel=function(W,n){const R=W.run;if(R&&R.neo){if(n<2)return;R.gj=(R.gj||0)+1;l0.call(this,W,NEO_GJ);const p=W.pl;if(p)W.ev.push({k:'text',x:p.x,y:p.y-34,s:'경지 상승 · '+(NEO_GJN[R.gj]||R.gj+'단'),c:'#ffd76a',big:1});return}return l0.apply(this,arguments)}}
/* 나무의 내공·공격·체력·방어·치명·회피 */
function neoTreeMod(R,m){const T=R.neoT||{};for(const k of ['atk','hp','crit','nq','def'])if(T[k])m[k]=(m[k]||0)+T[k]}
{const d0=dodgeCdOf;dodgeCdOf=function(W,M){const c=d0.apply(this,arguments),T=W.run&&W.run.neo&&W.run.neoT;return T&&T.dodge?Math.max(.4,c-T.dodge):c}}
/* ── 초식이 나간다 ── */
function neoForms(R){const N=neoOf(R);if(!N)return[];const T=R.neoT||{},out=[0];if(T.form>=1&&R.nqMax>=NEO_NEED[1])out.push(1);if(T.form>=2&&out.length===2&&R.nqMax>=NEO_NEED[2])out.push(2);return out}
function neoFire(W,R,M,fi,chain){const N=neoOf(R),F=N.forms[fi],T=R.neoT||{},k=(1+(T['f'+fi]||0))*(chain?NEO_CHAIN:1),p=W.pl,img=N.img[fi],f=nearestFoe(W,p.x,p.y,220);
  if(f){const d=hyp(f.x-p.x,f.y-p.y)||1;p.fx=(f.x-p.x)/d;p.fy=(f.y-p.y)/d}
  W.ev.push({k:'text',x:p.x,y:p.y-46,s:(chain?'연환 · ':'')+F.n.split(' · ')[1],c:N.c});
  const run=(S,id,K,dl)=>{for(const e of S.tl)W.later.push({t:e[0]+(dl||0),f:()=>{if(W.over||W.party[W.act]!==M)return;W.curArt=id;const o=e[2]&&e[2].mul!=null?Object.assign({},e[2],{mul:e[2].mul*K}):e[2];PRIM[e[1]](W,M,o,'art')}})};
  if(typeof IM!=='undefined'&&IM['art_'+img]&&!IM['art_neo_'+fi])IM['art_neo_'+fi]=IM['art_'+img];
  run(F.S,'neo_'+fi,k,0);
  const yo=[R.arts[fi]].concat(T.yo?[R.arts[fi+3]]:[]).filter(Boolean);
  yo.forEach((id,j)=>{const A=RG_ART[id];if(!A)return;const rn=rgResN(R,A),S2=sectArtK(W,A,rgResS(A.S,rn,R));run(S2,id,chain?NEO_CHAIN:1,.14+j*.12)})}
{const s0=rgFxStep;rgFxStep=function(W,dt,town){s0.apply(this,arguments);const R=W.run;if(town||!R||!R.neo)return;const N=neoOf(R),T=R.neoT||{},p=W.pl,M=W.party[W.act];if(!N||!M||M.dead)return;
  const av=neoForms(R);R.neoF=av.length;if(av.length>(R.neoSeen||1)){R.neoSeen=av.length;W.ev.push({k:'text',x:p.x,y:p.y-60,s:N.forms[av.length-1].n.split(' · ')[0]+' 발현!',c:N.c,big:1});W.ev.push({k:'ring',x:p.x,y:p.y,r:50,c:N.c,t:.5})}
  const fight=W.foes.some(f=>!f.dead&&f.st!=='spawn'&&hyp(f.x-p.x,f.y-p.y)<230);
  const md=R.mod||{},still=!p.mvg&&p.st==='idle';R.nq=Math.min(R.nqMax,R.nq+NEO_REGEN*(1+(T.spd||0)+(md.nqPct||0)+(still?md.stillPct||0:0))*dt*(fight||md.nqOut?1:.5));
  const fi=av[R.fi%av.length],F=N.forms[fi];if(!fight||R.nq<F.cost||p.st==='dodge'||W.locked===false&&!W.foes.length)return;
  R.nq-=F.cost;const chain=R.lastF!=null&&fi===R.lastF+1&&W.t-(R.lastFT||0)<8;neoFire(W,R,M,fi,chain);R.lastF=fi;R.lastFT=W.t;R.fi++;
  if(fi===av[av.length-1]){R.cyc++;R.uc=(R.uc||0)+1;if(R.uc>=NEO_UCYC&&!R.neoUlt){R.uc=0;R.neoUlt=1;R.neoOui=av.length===3&&chain}}}}
/* 궁극기 — 연환 끝 「오의」 */
{const m0=rgMul;rgMul=function(W,M,f,o,src){let k=m0.apply(this,arguments);const R=M.rg;if(src==='ult'&&R&&R.neo&&R.neoOuiT>W.t)k*=NEO_OUI+((R.neoT||{}).oui||0);return k}}
/* ── 자동 조작: 개인 기술·궁극기·평타 ── */
{const st0=step;step=function(W,dt,I){const R=W.run;if(R&&R.neo&&I&&!(typeof CTL_HAND!=='undefined'&&CTL_HAND)){const p=W.pl,M=W.party[W.act];const a0=W.autoAtk;W.autoAtk=true;
    if(M&&!M.dead&&p.st==='idle'){if(M.skCd<=0&&autoFoe(W,M.c))I.skill=true;if(R.neoUlt&&M.qi>=100&&W.t>=(R.ultT||0)&&autoFoe(W,M.c)){I.ult=true;R.neoUlt=0;R.ultT=W.t+NEO_UCD;if(R.neoOui){R.neoOuiT=W.t+2.5;W.ev.push({k:'text',x:p.x,y:p.y-70,s:'오의 · '+neoOf(R).book,c:'#ffd24a',big:1})}}}
    I.art=false;const r=st0.apply(this,arguments);W.autoAtk=a0;return r}return st0.apply(this,arguments)}}
/* ── 화면: 단추 숨기고 초식 칸 셋 ── */
function neoHud(W){const R=W.run,on=!!(R&&R.neo&&!(typeof CTL_HAND!=='undefined'&&CTL_HAND)&&!W.map.town);for(const id of ['bAtk','bSk','bUlt','bArt','bArtSel']){const e=document.getElementById(id);if(e&&on)e.style.display='none';else if(e&&e.dataset.neoHid&&!on){e.style.display='';}if(e)e.dataset.neoHid=on?1:''}
  let b=document.getElementById('neoBar');if(!on){if(b)b.style.display='none';return}
  if(!b){b=document.createElement('div');b.id='neoBar';b.style.cssText='position:fixed;left:10px;bottom:calc(190px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:5px;z-index:6;pointer-events:none;font:12px G9,monospace';document.body.appendChild(b)}
  b.style.display='flex';const N=neoOf(R),av=neoForms(R),T=R.neoT||{},nx=av[R.fi%av.length],q=Math.min(1,R.nq/30);
  const html=[0,1,2].map(i=>{const F=N.forms[i],have=av.includes(i),learned=i===0||(T.form||0)>=i,y=R.arts[i]?rgItem(R.arts[i]):null,y2=T.yo&&R.arts[i+3]?rgItem(R.arts[i+3]):null;
    const name=F.n.split(' · ')[1]+(y?'-'+(y.tags&&y.tags[0]||y.n.slice(0,1)):'')+(y2?'·'+(y2.tags&&y2.tags[0]||''):'');
    return `<div style="width:118px;padding:4px 6px;border-radius:6px;background:rgba(14,16,22,.72);border:1px solid ${i===nx&&have?N.c:'#3a404a'};opacity:${have?1:.45};position:relative;overflow:hidden">${i===nx&&have?`<div style="position:absolute;left:0;bottom:0;height:3px;width:${q*100}%;background:${N.c}"></div>`:''}<small style="color:#9aa1a8">${i+1}초식</small> <b style="color:${have?N.c:'#7a828c'}">${have?name:learned?'내공 '+NEO_NEED[i]:'깨치지 못함'}</b></div>`}).join('');
  if(b._h!==html){b._h=html;b.innerHTML=html}}
{const d0=dgBtn;dgBtn=function(W){d0.apply(this,arguments);if(typeof W!=='undefined'&&W)neoHud(W)}}
/* ── 깨달음 나무 화면(인물 → 「깨달음」) ── */
function neoTreeH(W,id){const L=NEO_TREE[id];if(!L)return `<p class="sub" style="margin-top:8px">이 인물의 깨달음 나무는 아직 없다(매설화부터 시험 중).</p>`;const t=neoTree(W,id),M=W.own[id],G=W.rgm,N=NEO[id];
  let h=`<p class="sub" style="margin-top:8px">판을 끝내면 받는 <b style="color:#8fd0ff">깨달음 ${G.ins}</b>으로 한 칸씩 찍는다. 앞 칸을 찍어야 다음 칸이 열리고, 금빛 칸은 한계돌파가 열쇠다. 대표 무공서: <b style="color:${N.c}">${N.book}</b></p>`;
  for(const br of ['검','기','몸']){h+=`<h1 style="font-size:15px;margin-top:10px">${br==='검'?'검 — 초식':br==='기'?'기 — 내공':'몸 — 근골'}</h1>`;
    for(const n of L.filter(x=>x[1]===br)){const own=!!t[n[0]],pre=!n[5]||t[n[5]],key=!n[6]||(M&&(M.brk||0)>=n[6]),can=!own&&pre&&key&&G.ins>=n[4];
      h+=`<div class="rgl" style="${own?'outline:1px solid '+N.c:pre&&key?'':'opacity:.5'}">${own?`<b style="color:${N.c}">✓ ${n[2]}</b>`:`<button data-tn="${n[0]}" ${can?'':'disabled'}>깨달음 ${n[4]}</button><b ${n[6]?'style="color:#ffe45a"':''}>${n[2]}</b>`}<small>${n[3]}${n[6]&&!key?` · <span style="color:#ffe45a">한계돌파 ${n[6]}단계가 열쇠</span>`:''}${!pre?' · 앞 칸을 먼저':''}</small></div>`}}
  return h}

/* 방에 들어가면 내공 +30 (토납법·태극검·축기 반지 — 초식 판에서는 '방을 깰 때 +6~8' 대신, 사용자 12/23) */
{const e0=rgEnter;rgEnter=function(W,i){const R=W.run,r=e0.apply(this,arguments);if(R&&R.neo&&R.mod&&R.mod.roomNq){const rm=R.rooms[R.cur];if(rm&&!rm.clr&&(rm.type==='fight'||rm.type==='elite'||rm.type==='boss'))R.nq=Math.min(R.nqMax,R.nq+30)}return r}}
