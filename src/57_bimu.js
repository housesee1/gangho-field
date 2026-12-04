/* ───────── 비무대회 (화면) ─────────
   계산은 34_bimu.js. 여기서는 창(대회 열기 · 대진표 · 맞대결 · 관전 · 결과)만 그린다.
   관전은 이미 굳은 경기의 기록(sim.log)을 차례로 보여 줄 뿐이다 — 건너뛰어도, 도중에 닫아도 결과는 같다. */
let bmScr='home',bmSize=0,bmSel=[],bmName='',bmM=null,bmPlay=null,bmRaf=0,bmKind='normal',bmStar=3,bmSect='rep',bmSeed=false,bmHK='',bmHi=0;
const bmOpt=()=>({kind:bmKind,star:bmStar,sect:bmSect});const bmTitle=id=>{const t=bimuRep(W,id);return t?`<small class="bmti">${t}</small>`:''};
const bmEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const bmSp=(id,dir,cls)=>`<div class="bsp ${cls||''}" style="background-image:url(${IMG[CHARS[id].art]});background-position:50% ${(dir||0)*33.333}%"></div>`;
const bmTag=(id,sub)=>{const c=CHARS[id];return `<b style="color:${c.c}">${c.n}</b> <span class="s${c.star}">${stars(c.star)}</span>${sub?` <span class="sub">${sub}</span>`:''}`};
function bimuPanel(){let p=$('pBimu');if(!p){p=document.createElement('div');p.className='panel';p.id='pBimu';p.innerHTML='<div class="box"><div id="bimuBox"></div></div>';$('pHelp').parentNode.appendChild(p)}return p}
function bimuOpen(){bimuPanel();const c=W.bimu.cur;bmScr=c&&c.started?'bracket':c?'bracket':'home';if(!bmSize)bmSize=bimuSizes(W).slice(-1)[0]||0;bimuDraw();show('pBimu');$('pBimu').scrollTop=0}
function bimuClose(){bmStop();if(typeof FX!=='undefined'){FX=[];shake=0}show(null)}   // 무대에서 쓴 이펙트 함수가 싸움터 쪽에 남긴 것이 있으면 치운다
function bmStop(){if(bmRaf){cancelAnimationFrame(bmRaf);bmRaf=0}bmPlay=null}
function bimuDraw(){const B=$('bimuBox');if(!B)return;const f={home:bmHome,bracket:bmBracket,vs:bmVs,watch:bmWatch,result:bmResult,hall:bmHall,past:bmPast}[bmScr]||bmHome;B.innerHTML=f();bmBind();if(bmScr==='watch')bmWatchStart()}
/* ── 대회 열기 ── */
function bmHome(){const own=Object.keys(W.own).filter(id=>CHARS[id]),ch=W.bimu.champ,O=bmOpt(),sects=Object.keys(SECT).filter(sk=>own.filter(id=>CHARS[id].sk0===sk).length>=4);
  if(bmKind==='sect'&&bmSect!=='rep'&&!sects.includes(bmSect))bmSect='rep';const pool=bimuPool(W,O),sizes=BIMU_SIZES.filter(n=>pool.length>=n);
  let h=`<h1>비무대회</h1><p class="sub">가진 인물끼리 겨뤄 천하제일인을 가린다. 두 사람은 피하지 않고 평타를 주고받으며 기술과 궁극기를 되는 대로 쓴다. 나는 지켜본다. 보상도, 횟수 제한도 없다.</p>`;
  if(ch&&CHARS[ch])h+=`<div class="rg here"><span class="sub">현 천하제일인</span><div class="bmrow">${bmSp(ch,0)}<div>${bmTag(ch,CHARS[ch].sect)}<br><span class="sub">${(()=>{const H=W.bimu.hist.find(x=>(x.kind||'normal')==='normal');return H?'제'+H.n+'회 '+bmEsc(H.name)+' 우승':''})()}</span></div></div></div>`;
  h+=`<button id="bmHallGo">명예의 전당 · 전적</button>`;
  if(own.length<4)return h+`<p class="mats">인물이 네 명은 있어야 대회를 열 수 있다. (지금 ${own.length}명)</p><button id="bmX">닫기</button>`;
  h+=`<h1 style="margin-top:12px">새 대회</h1><input class="cin" id="bmName" maxlength="20" placeholder="대회 이름 (비우면 「비무대회」)" value="${bmEsc(bmName)}">
   <div class="row3">${Object.keys(BIMU_KIND).map(k=>`<button data-bkd="${k}" class="${k===bmKind?'pri':''}">${BIMU_KIND[k]}</button>`).join('')}</div>
   <p class="sub">${{normal:'지금 육성 상태(레벨·돌파·무기·수련) 그대로 겨룬다. 우승자가 천하제일인이 된다.',fair:'육성을 지우고 겨룬다: 모두 Lv.'+BM.FAIR_LV+', 돌파·무기·수련 없이 타고난 능력치와 무공·고유 능력만으로.',rookie:'정한 별 등급 이하만 나올 수 있다.',sect:'한 문파 사람끼리, 또는 문파마다 가장 강한 한 사람씩 나와 겨룬다.'}[bmKind]}</p>`;
  if(bmKind==='rookie')h+=`<div class="row3">${[3,4].map(n=>`<button data-bst="${n}" class="${n===bmStar?'pri':''}">★${n} 이하</button>`).join('')}</div>`;
  if(bmKind==='sect')h+=`<select id="bmSectSel"><option value="rep"${bmSect==='rep'?' selected':''}>문파 대표전 (문파마다 한 사람)</option>${sects.map(sk=>`<option value="${sk}"${bmSect===sk?' selected':''}>${SECT[sk].n} 사람끼리</option>`).join('')}</select>`;
  if(!sizes.length)return h+`<p class="mats">이 조건에 맞는 인물이 네 명이 안 된다. (지금 ${pool.length}명)</p><button id="bmX">닫기</button>`;
  if(!sizes.includes(bmSize))bmSize=sizes[sizes.length-1];bmSel=bmSel.filter(id=>pool.includes(id)).slice(0,bmSize);
  h+=`<div class="row3">${BIMU_SIZES.map(n=>`<button data-bsz="${n}" class="${n===bmSize?'pri':''}"${sizes.includes(n)?'':' disabled'}>${n}강</button>`).join('')}</div>
   <p class="mats">참가자 <b>${bmSel.length}</b> / ${bmSize} <span class="sub">(나올 수 있는 사람 ${pool.length}명)</span></p>
   <div class="row3"><button data-bpk="top">강한 순으로 채우기</button><button data-bpk="rand">무작위로 채우기</button><button data-bpk="none">비우기</button></div>
   <div class="grid5">${pool.map(id=>[id,bimuPower(bmKind==='fair'?bimuSnapFair(id):bimuSnap(W,id))]).sort((x,y)=>y[1]-x[1]).map(([id,pw])=>{const c=CHARS[id],on=bmSel.includes(id);return `<button class="cc${on?' sel in':''}" data-bid="${id}"><div class="sp" style="background-image:url(${IMG[c.art]})"></div><small>${stars(c.star)}</small><small>${c.n}</small><small class="sub">${pw}</small></button>`}).join('')}</div>
   <p class="sub">인물 아래 숫자는 전투력(눈대중). 승패는 숫자가 아니라 실제 대결로 정해진다. 능력치는 대회를 여는 순간의 것으로 굳는다.</p>
   ${bmKind==='normal'&&ch?`<button id="bmSeedT" class="${bmSeed?'pri':''}">지난 우승자 시드: ${bmSeed?'켬 — 우승자와 준우승자는 결승 전에 만나지 않는다':'끔'}</button>`:''}
   <button class="pri" id="bmMake"${bmSel.length===bmSize?'':' disabled'}>대진표 만들기</button>`;
  if(W.bimu.hist.length)h+=`<h1 style="margin-top:12px">지난 대회</h1>`+W.bimu.hist.map((H,i)=>`<div class="ach bmhi" data-bhi="${i}"><div><b>제${H.n}회 ${bmEsc(H.name)}</b> <span class="sub">${BIMU_KIND[H.kind||'normal']} · ${H.size}강${H.d?' · '+H.d:''}</span><br><span class="sub">우승 <b style="color:${CHARS[H.champ]?CHARS[H.champ].c:'#fff'}">${CHARS[H.champ]?CHARS[H.champ].n:'?'}</b> · 준우승 ${CHARS[H.second]?CHARS[H.second].n:'?'}</span></div><span class="sub">대진표 ›</span></div>`).join('');
  return h+`<button id="bmX">닫기</button>`}
/* ── 대진표 ── */
function bmCell(c,i,M,side){const e=c.ents[i],ch=CHARS[e.id],won=M&&M.w!=null&&(M.w===side),lost=M&&M.w!=null&&!won;return `<div class="bmp${won?' won':''}${lost?' lost':''}">${bmSp(e.id,0,'sm')}<span><b style="color:${lost?'#888':ch.c}">${ch.n}</b><br><small>${stars(ch.star)} · ${bimuPower(e)}</small>${bmTitle(e.id)}</span>${won?'<em>승</em>':''}</div>`}
function bmBracket(){const c=W.bimu.cur;if(!c){bmScr='home';return bmHome()}let h=`<h1>제${c.n}회 ${bmEsc(c.name)} <span class="sub">${BIMU_KIND[c.kind||'normal']} · ${c.size}강${c.seeded?' · 시드':''}</span></h1>`;
  if(!c.started){h+=`<p class="sub">대진을 확인한다. 시작하면 참가자와 대진을 바꿀 수 없다.</p>`;
    for(let i=0;i<c.size;i+=2){const a=c.order[i],b=c.order[i+1],rel=bimuRel(c.ents[a].id,c.ents[b].id);h+=`<div class="bmm">${bmCell(c,a)}${bmCell(c,b)}${rel?`<u>${rel.title} · 「${rel.n}」</u>`:''}</div>`}
    return h+`<button class="pri" id="bmStart">대회 시작</button><div class="row3"><button id="bmShuf">대진 다시 섞기</button><button id="bmBack">참가자 다시 고르기</button></div><button id="bmX">닫기 (대진은 남는다)</button>`}
  const nx=bimuNext(W);
  if(c.done){const ch=CHARS[c.champ];h+=`<div class="rg here bmch"><span class="sub">우승 — 천하제일인</span>${typeof ilBox==='function'?ilBox(ch):''}<div class="bmrow">${bmSp(c.champ,0)}<div>${bmTag(c.champ,ch.sect)}<br><span class="sub">${(typeof LINES!=='undefined'&&LINES[c.champ]||'').replace(/\n/g,' ')}</span></div></div></div>`}
  h+=`<div class="bmb">${c.rounds.map((R,r)=>`<div class="bmr"><b>${bimuRoundName(c.size,r)}</b>${R.map((M,m)=>{const cur=nx&&nx.r===r&&nx.m===m,rel=bimuRel(c.ents[M.a].id,c.ents[M.b].id);return `<div class="bmm${cur?' cur':''}${M.w!=null?' fin':''}"${M.w!=null?` data-bm="${r},${m}"`:''}>${bmCell(c,M.a,M,0)}${bmCell(c,M.b,M,1)}${rel?`<u>${rel.k==='sect'?'동문':'「'+rel.n+'」'}</u>`:''}</div>`}).join('')}</div>`).join('')}${c.done?'':Array.from({length:Math.log2(c.size)-c.rounds.length},(_,i)=>`<div class="bmr"><b>${bimuRoundName(c.size,c.rounds.length+i)}</b><div class="bmm emp">앞 경기가 끝나면 정해진다</div></div>`).join('')}</div>`;
  if(c.done)return h+`<p class="sub">끝난 경기를 누르면 결과를 다시 본다.</p><button class="pri" id="bmNew">새 대회 열기</button><button id="bmX">닫기</button>`;
  const M=c.rounds[nx.r][nx.m];h+=`<p class="mats">다음: <b>${bimuRoundName(c.size,nx.r)}</b> ${CHARS[c.ents[M.a].id].n} 대 ${CHARS[c.ents[M.b].id].n}</p><button class="pri" id="bmGo">다음 경기 관전</button><div class="row3"><button id="bmSkip1">건너뛰기</button><button id="bmSkipR">이 라운드 끝까지</button><button id="bmSkipA">결승까지 한 번에</button></div><p class="sub">건너뛰어도 같은 계산으로 치른다(보여 주는 것만 생략). 끝난 경기를 누르면 결과를 다시 본다.</p><div class="row3"><button id="bmQuit">대회 포기</button><button id="bmX">닫기 (이어서 할 수 있다)</button></div>`;return h}
/* ── 맞대결 화면 ── */
function bmHead(a,b,rn,rel){const h=bimuH2H(W,a,b),da=bimuDyn(W,a,b),db=bimuDyn(W,b,a),has=(L,k)=>L.some(x=>x.k===k);   // 맞대결 제목: 비무 전적에서 나온 것을 먼저, 없으면 기존 관계
  if(rn==='결승'&&h.f>=1)return'결승에서 다시 만난 두 무인';if(has(da,'grudge')||has(db,'grudge'))return'설욕을 위한 도전';if(has(da,'nemesis')||has(db,'nemesis'))return'천적을 넘어설 수 있을 것인가';if(has(da,'rival'))return'호적수의 대결';if(has(da,'old'))return'오랜 맞수의 재회';return rel?rel.title:''}
function bmVs(){const c=W.bimu.cur,M=c.rounds[bmM.r][bmM.m],A=c.ents[M.a],B=c.ents[M.b],rel=bimuRel(A.id,B.id),rn=bimuRoundName(c.size,bmM.r),big=rn==='결승'||rn==='준결승',h=bimuH2H(W,A.id,B.id),dyn=[bimuDyn(W,A.id,B.id),bimuDyn(W,B.id,A.id)],head=bmHead(A.id,B.id,rn,rel);
  const card=(e,k)=>{const ch=CHARS[e.id],C=bimuCh(W,e.id);return `<div class="bmv">${typeof ilBox==='function'&&ilBox(ch)||bmSp(e.id,0)}<div>${bmTag(e.id)}</div>${bmTitle(e.id)}<small class="sub">${ch.sect} · Lv.${e.lv}${e.brk?' +'+e.brk:''}${e.arm&&WEAPON[e.arm]?' · '+WEAPON[e.arm].n:''}</small><small>전투력 <b>${bimuPower(e)}</b></small><small class="sub">통산 ${C.w}승 ${C.g-C.w}패${C.st>=2?' · '+C.st+'연승 중':''}${C.c?' · 우승 '+C.c:''}</small>${dyn[k].length?`<small style="color:#aef0ff">상대는 나의 ${dyn[k].map(x=>x.n).join('·')}</small>`:''}<small class="sub">“${(typeof LINES!=='undefined'&&LINES[e.id]||'…').replace(/\n/g,' ')}”</small></div>`};
  return `<h1${big?' style="color:#ffe45a"':''}>${rn}${big?' — '+(rn==='결승'?'천하제일을 가린다':'결승을 향한 한 판'):''}</h1>${head||rel?`<div class="rg here" style="text-align:center">${head?`<b style="color:#ffe45a">${head}</b>`:''}${rel?`<br><span class="sub">인물 관계: ${rel.k==='sect'?'같은 '+CHARS[A.id].sect+' 사람':'「'+rel.n+'」 '+rel.d}</span>`:''}</div>`:''}
   <div class="bmvs">${card(A,0)}<i>대</i>${card(B,1)}</div><p class="sub" style="text-align:center">${h.g?`상대 전적 <b style="color:#fff">${h.w}승 ${h.l}패</b>${h.f?' (결승 '+h.fw+'승 '+h.fl+'패)':''} · 최근 ${h.last.map(x=>x?'승':'패').join(' ')} <span class="sub">(${CHARS[A.id].n} 기준)</span>`:'두 사람의 첫 대결'}${elemMul(CHARS[A.id].elem,CHARS[B.id].elem)!==1?`<br>상성: ${elemMul(CHARS[A.id].elem,CHARS[B.id].elem)>1?CHARS[A.id].n:CHARS[B.id].n} 쪽이 유리하다`:''}</p>
   <p class="sub" style="text-align:center;margin:6px 0 0">누가 이길까? <span class="sub">(찍어 두면 적중 기록이 남는다. 걸리는 것은 없다 · 지금까지 ${W.bimu.pred.hit}/${W.bimu.pred.n}${W.bimu.pred.st>=2?' · '+W.bimu.pred.st+'연속 적중 중':''})</span></p><div class="row3"><button data-bpick="0" class="${bmM.pick===0?'pri':''}">${CHARS[A.id].n} 승</button><button data-bpick="1" class="${bmM.pick===1?'pri':''}">${CHARS[B.id].n} 승</button></div>
   <button class="pri" id="bmFight">비무 시작</button><div class="row3"><button id="bmSkipV">건너뛰기</button><button id="bmToB">대진표로</button></div>`}
/* ── 관전 ── */
const BM_SAY={ult:['숨겨 왔던 절기를 펼칩니다!','승부수를 던집니다!','객석이 술렁입니다 — 절기입니다!'],dodge:['상대의 수를 간파했습니다!','한 치 차이로 흘려보냅니다!','읽고 있었습니다!'],graze:['절기를 빗겨 맞습니다!','몸을 틀어 급소를 피했습니다!'],crit:['급소를 정확히 찔렀습니다!','매서운 일격입니다!'],turn:['전세가 순식간에 뒤집혔습니다!','흐름이 넘어갑니다!'],close:['팽팽한 접전이 이어지고 있습니다!','한 치도 물러서지 않습니다!'],low:['절체절명의 순간입니다!','벼랑 끝에 몰렸습니다!'],revive:['쓰러지지 않습니다 — 다시 일어섭니다!'],buff:['호흡을 가다듬고 기세를 끌어올립니다.'],heal:['상처를 다스립니다.']};
function bmSay(P,k,who){const L=BM_SAY[k];if(!L||P.t-(P.said[k]||-9)<(k==='crit'?7:k==='close'?12:4))return;P.said[k]=P.t;const i=((P.sn[k]=(P.sn[k]||0)+1)-1)%L.length;P.lines.push((who!=null?`<b style="color:${CHARS[P.ids[who]].c}">${CHARS[P.ids[who]].n}</b> — `:'')+L[i]);if(P.lines.length>4)P.lines.shift()}
function bmSrc(){if(bmM.hi!=null){const H=W.bimu.hist[bmM.hi],x=H.rounds[bmM.r][bmM.m];return{ids:[x[0],x[1]],size:H.size,sim:()=>bimuReplayHist(W,bmM.hi,bmM.r,bmM.m)}}const c=W.bimu.cur,M=c.rounds[bmM.r][bmM.m];return{ids:[c.ents[M.a].id,c.ents[M.b].id],size:c.size,sim:()=>bmM.sim||bimuReplay(W,bmM.r,bmM.m)}}
function bmWatch(){const S=bmSrc(),c={size:S.size},ids=S.ids;
  return `<h1>${bimuRoundName(c.size,bmM.r)} <span class="sub">${CHARS[ids[0]].n} 대 ${CHARS[ids[1]].n}</span></h1><div class="bma" id="bmA"><div class="bmhp"><div><i id="bmH0"></i></div><span id="bmT">0초</span><div class="r"><i id="bmH1"></i></div></div>
    <div class="bmnm"><span>${bmTag(ids[0])}</span><span>${bmTag(ids[1])}</span></div><canvas id="bmCv"></canvas><div id="bmCut"></div></div>
    <div class="bmlog" id="bmLog"></div><div class="row3"><button data-bspd="1">보통</button><button data-bspd="2">2배</button><button data-bspd="4">4배</button></div><div class="row3"><button id="bmPause">멈춤</button><button id="bmEnd">끝으로</button></div>`}
/* 비무대: 싸움터와 같은 도트·이펙트 그림 함수(sprite · ULTFX · SKFX)를 작은 캔버스에 그린다. 그리는 동안만 전역 그리기 대상(cx·VW·VH)을 이 캔버스로 바꿨다가 되돌린다 */
const BMA={w:150,h:112,k:4,y:94,x:[42,108],z:1.7};   // z: 인물만 키워 그린다(이펙트는 싸움터 크기 그대로)
function bmArenaDraw(P,dt){const A=P.A,g=A.g,c0=cx,v0=VW,h0=VH;cx=g;VW=BMA.w;VH=BMA.h;
  try{g.setTransform(BMA.k,0,0,BMA.k,0,0);g.imageSmoothingEnabled=false;const sh=A.shake>0?(Math.random()-.5)*A.shake:0,sv=A.shake>0?(Math.random()-.5)*A.shake:0;A.shake=Math.max(0,A.shake-dt*20);g.save();g.translate(Math.round(sh),Math.round(sv));
    // 배경: 밤의 비무대
    const sky=g.createLinearGradient(0,0,0,62);sky.addColorStop(0,'#12121c');sky.addColorStop(1,'#26222e');g.fillStyle=sky;g.fillRect(-4,-4,BMA.w+8,66);
    for(let i=0;i<26;i++){const x=(i*6.1+3)%BMA.w,bob=Math.sin(tick*2+i*1.7)*(A.cheer>0?1.6:.4);g.fillStyle=i%3?'#1b1a26':'#22202c';g.fillRect(x,50-((i*7)%5)+bob,5,10)}   // 구경꾼
    g.fillStyle='#3a2c24';g.fillRect(-4,58,BMA.w+8,4);for(const [bx,col] of [[14,CHARS[P.ids[0]].c],[BMA.w-22,CHARS[P.ids[1]].c]]){g.fillStyle='#2a2028';g.fillRect(bx+3,14,1,44);g.fillStyle=col;g.globalAlpha=.75;g.fillRect(bx,16,7,22+Math.sin(tick*1.5+bx)*1);g.globalAlpha=1}   // 양쪽 깃발(두 사람의 색)
    const fl=g.createLinearGradient(0,62,0,BMA.h);fl.addColorStop(0,'#5a4a3a');fl.addColorStop(1,'#33291f');g.fillStyle=fl;g.fillRect(-4,62,BMA.w+8,BMA.h);g.fillStyle='rgba(0,0,0,.16)';for(let y=68;y<BMA.h;y+=9)g.fillRect(-4,y,BMA.w+8,1);for(let x=-10;x<BMA.w+10;x+=22)g.fillRect(x,62,1,BMA.h);
    for(const lx of [6,BMA.w-6]){const r=20+Math.sin(tick*8+lx)*1.2,lg=g.createRadialGradient(lx,56,0,lx,56,r);lg.addColorStop(0,'rgba(255,190,90,.4)');lg.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=lg;g.fillRect(lx-r,56-r,r*2,r*2);g.fillStyle='#ffd88a';g.fillRect(lx-1,53,3,4)}
    if(A.cheer>0)A.cheer-=dt;tick+=dt;
    const F=A.f,pos=k=>({x:BMA.x[k]+F[k].ox,y:BMA.y});
    for(const k of [0,1]){const f=F[k];f.ox+=(f.tx-f.ox)*Math.min(1,dt*(f.fast?26:14));if(f.back>0){f.back-=dt;if(f.back<=0){f.tx=0;f.fast=0}}if(f.hit>0)f.hit-=dt;if(f.cast>0)f.cast-=dt;if(f.dead&&f.fall<1)f.fall=Math.min(1,f.fall+dt*2.2)}
    const U=A.ult;if(U){U.t+=dt;if(U.t>=U.T)A.ult=null;else if(U.t>=0)try{const q=pos(U.k);U.fx.under(U,q.x,q.y)}catch(e){A.ult=null}}
    for(const K of A.sk){K.t+=dt;if(K.fx.under)try{const q=pos(K.k);K.fx.under(K,q.x,q.y,null,0,0)}catch(e){K.t=K.T}}
    for(const k of [0,1]){const f=F[k],q=pos(k),moving=Math.abs(f.tx-f.ox)>2;
      if(f.dead){g.save();g.translate(q.x,q.y);g.rotate((k?1:-1)*1.45*f.fall);g.scale(BMA.z,BMA.z);g.globalAlpha=1-.25*f.fall;sprite(CHARS[P.ids[k]].art,k?1:2,0,0,0);g.restore();g.globalAlpha=1}
      else{shadow(q.x,q.y,9);if(f.cast>0){g.globalAlpha=.5*Math.min(1,f.cast*4);disc(q.x,q.y-18,20+Math.sin(tick*20)*2,rgba(CHARS[P.ids[k]].c,.5));g.globalAlpha=1}g.save();g.translate(q.x,q.y);g.scale(BMA.z,BMA.z);sprite(CHARS[P.ids[k]].art,k?1:2,moving?1+Math.floor(tick*12)%2:0,0,0,{flash:f.hit>.08,z:f.cast>0?1:0});g.restore()}}
    A.sk=A.sk.filter(K=>{if(K.t>=K.T)return false;try{const q=pos(K.k);K.fx.over(K,q.x,q.y,null,0,0)}catch(e){return false}return true});
    if(A.ult&&A.ult.t>=0)try{const q=pos(A.ult.k);A.ult.fx.over(A.ult,q.x,q.y)}catch(e){A.ult=null}
    for(const b of A.bits){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=160*dt;g.globalAlpha=Math.max(0,1-b.t/b.T);g.fillStyle=b.c;g.fillRect(b.x,b.y,b.s,b.s)}g.globalAlpha=1;A.bits=A.bits.filter(b=>b.t<b.T);
    for(const L of A.lines){L.t+=dt;g.globalAlpha=Math.max(0,1-L.t/.16);g.strokeStyle=L.c;g.lineWidth=1.5;g.beginPath();g.moveTo(L.x,L.y);g.lineTo(L.x2,L.y2);g.stroke()}g.globalAlpha=1;A.lines=A.lines.filter(L=>L.t<.16);
    for(const n of A.nums){n.t+=dt;const q=n.t/n.T;g.globalAlpha=q<.75?1:Math.max(0,(1-q)*4);txt(n.s,n.x,n.y-q*16-(n.big?Math.sin(Math.min(1,q*5)*3.14)*3:0),n.c,n.big?12:8,n.big?'G11':'G9')}g.globalAlpha=1;A.nums=A.nums.filter(n=>n.t<n.T);
    g.restore();if(A.flash>0){g.fillStyle='rgba(255,255,255,'+A.flash+')';g.fillRect(0,0,BMA.w,BMA.h);A.flash=Math.max(0,A.flash-dt*3)}
    if(A.banner){A.banner.t+=dt;const b=A.banner,q=Math.min(1,b.t/.25);g.fillStyle='rgba(8,8,14,'+.6*q+')';g.fillRect(0,38,BMA.w,b.s2?40:26);txt(b.s,BMA.w/2,56,b.c,14,'G11');if(b.s2)txt(b.s2,BMA.w/2,71,'#fff',8)}
  }catch(e){window.__bmErr=String(e&&e.stack||e)}finally{try{g.setTransform(1,0,0,1,0,0)}catch(e){}cx=c0;VW=v0;VH=h0}}
function bmWatchStart(){const S=bmSrc(),sim=S.sim(),back=bmM.hi!=null?'past':'result';if(!sim){bmScr=back;return bimuDraw()}
  const cvs=$('bmCv');cvs.width=BMA.w*BMA.k;cvs.height=BMA.h*BMA.k;
  const mkF=()=>({ox:0,tx:0,back:0,fast:0,hit:0,cast:0,dead:0,fall:0}),A={g:cvs.getContext('2d'),f:[mkF(),mkF()],sk:[],ult:null,bits:[],nums:[],lines:[],shake:0,flash:0,cheer:0,banner:null};
  const P=bmPlay={sim,A,i:0,t:0,spd:bmPlay&&bmPlay.spd||1,pause:false,hold:0,hp:[sim.f[0].max,sim.f[1].max],mx:[sim.f[0].max,sim.f[1].max],ids:S.ids,lines:[],said:{},sn:{},lead:-1,last:performance.now(),over:0,slow:0};
  const C=[CHARS[P.ids[0]],CHARS[P.ids[1]]],ranged=C.map(c=>(c.combo[0].rng||0)>=140),dirOfK=k=>k?-1:1,X=k=>BMA.x[k]+A.f[k].ox;
  const upd=()=>{for(const k of [0,1]){const e=$('bmH'+k);if(e)e.style.width=Math.max(0,P.hp[k]/P.mx[k]*100)+'%'}const t=$('bmT');if(t)t.textContent=Math.floor(P.t)+'초';const L=$('bmLog');if(L)L.innerHTML=P.lines.map(s=>`<div>${s}</div>`).join('');for(const b of document.querySelectorAll('[data-bspd]'))b.classList.toggle('pri',+b.dataset.bspd===P.spd)};
  const say=s=>{P.lines.push(s);if(P.lines.length>4)P.lines.shift()};
  const num=(k,s,c,big)=>A.nums.push({x:X(k)+(Math.random()-.5)*8,y:BMA.y-50-Math.random()*6,s:String(s),c,big,t:0,T:big?.9:.65});
  const spark=(k,c,n)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,v=30+Math.random()*70;A.bits.push({x:X(k),y:BMA.y-20,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,c:i%2?c:'#fff',s:1+Math.random(),t:0,T:.25+Math.random()*.25})}};
  const strike=(k,o,kind,d,crit)=>{const f=A.f[k],g=A.f[o],col=C[k].c;
    if(kind==='atk'){if(ranged[k])A.lines.push({x:X(k)+dirOfK(k)*8,y:BMA.y-20,x2:X(o),y2:BMA.y-20,c:col,t:0});else{f.tx=dirOfK(k)*40;f.fast=1;f.back=.12}}
    g.hit=.18;g.ox-=dirOfK(o)*(crit?5:kind==='atk'?2:6);spark(o,col,crit?10:kind==='atk'?4:9);A.shake=Math.max(A.shake,crit?3:kind==='ult'?6:kind==='sk'?2.5:.8);if(kind==='ult'){A.flash=.35;A.cheer=1.2}
    num(o,d+(crit?'!':''),crit?'#ffe45a':kind==='ult'?'#ff9a5a':kind==='sk'?'#ffd0a0':'#fff',crit||kind!=='atk')};
  const ev=e=>{const k=e[1],o=1-k,kind=e[2],ch=C[k];
    if(kind==='atk'||kind==='sk'||kind==='ult'){P.hp[o]=Math.max(0,P.hp[o]-e[3]);
      if(kind==='sk'){const f=A.f[k];f.cast=.3;const fx=typeof SKFX!=='undefined'&&SKFX[P.ids[k]];if(fx&&fx.over&&P.spd<4)A.sk.push({k,fx,t:0,T:Math.min(1.2,fx.T||.6),x0:X(k),y0:BMA.y,ax:dirOfK(k),ay:0,sd:(P.i*37)%900,done:{}});if(!ranged[k]){f.tx=dirOfK(k)*38;f.fast=1;f.back=.22}num(k,ch.sk.n,ch.c,false)}
      strike(k,o,kind,e[3],e[4]);if(e[4]&&kind!=='atk')bmSay(P,'crit',k);if(typeof sfx==='function'&&P.spd<4)try{sfx('hit',{crit:e[4]})}catch(x){}}
    else if(kind==='ultS'){const fx=typeof ULTFX!=='undefined'&&(ULTFX[P.ids[k]]||(typeof liteFx==='function'&&liteFx(P.ids[k])));A.f[k].cast=.6;
      if(P.spd<4){const il=typeof ilBox==='function'&&ilBox(ch),ct=$('bmCut');if(ct){ct.innerHTML=`<div class="bmc ${k?'r':''}" style="border-color:${ch.c}">${il||''}<b>「${ch.ult.n}」</b></div>`;setTimeout(()=>{if($('bmCut'))$('bmCut').innerHTML=''},650)}
        if(fx&&fx.under&&fx.over){const T=Math.min(1.7,(ch.ult.dur||1)+(fx.tail||.4));A.ult={k,id:P.ids[k],fx,t:-.45,dur:Math.min(1.3,ch.ult.dur||1),T,sd:(P.i*53)%900,done:{},ax:dirOfK(k),ay:0};P.hold=.45+T*.6}else P.hold=.6}
      say(`<b style="color:${ch.c}">${ch.n}</b> — 「${ch.ult.n}」!`);bmSay(P,'ult',k)}
    else if(kind==='heal'){P.hp[k]=Math.min(P.mx[k],P.hp[k]+e[3]);num(k,'+'+e[3],'#9fe89a')}
    else if(kind==='buff'){A.f[k].cast=.5;num(k,ch.sk.n,ch.c);bmSay(P,'buff',k)}
    else if(kind==='revive'){P.hp[k]=e[3];A.flash=.3;num(k,'다시 일어선다','#9fe89a',true);bmSay(P,'revive',k)}
    const r0=P.hp[0]/P.mx[0],r1=P.hp[1]/P.mx[1],ld=Math.abs(r0-r1)<.04?P.lead:r0>r1?0:1;if(P.lead>=0&&ld!==P.lead&&P.t>6){bmSay(P,'turn',ld);A.cheer=1}P.lead=ld;
    if(Math.min(r0,r1)<.2&&Math.min(r0,r1)>0)bmSay(P,'low',r0<r1?0:1);else if(P.t>12&&Math.abs(r0-r1)<.08)bmSay(P,'close')};
  const done=()=>{bmStop();bmScr=back;bimuDraw()};
  const finish=e=>{P.over=1;const w=e[1],l=1-w;if(e[3]===0){A.f[l].dead=1;A.shake=6;A.flash=.5;P.slow=.9}A.cheer=3;A.nums=[];A.banner={s:CHARS[P.ids[w]].n+' 승',s2:e[3]===0?'':'시간 판정',c:CHARS[P.ids[w]].c,t:0};say(`<b style="color:${CHARS[P.ids[w]].c}">${CHARS[P.ids[w]].n}</b> — 승부가 났습니다!`);upd();setTimeout(()=>{if(bmPlay===P)done()},P.spd>=4?700:1900)};
  const tick2=now=>{if(bmPlay!==P||bmScr!=='watch')return;let dt=Math.min(.1,(now-P.last)/1000);P.last=now;
    if(!P.pause){if(P.slow>0){P.slow-=dt;dt*=.3}const vdt=dt*Math.min(2,P.spd);   // 이펙트는 4배속에서도 2배까지만 빨라진다
      if(!P.over){if(P.hold>0)P.hold-=dt*Math.min(2,P.spd);else{P.t+=dt*P.spd*1.6;while(P.i<sim.log.length&&sim.log[P.i][0]<=P.t){const e=sim.log[P.i++];if(e[2]==='end'){finish(e);break}ev(e);if(P.hold>0)break}upd()}}
      bmArenaDraw(P,vdt)}
    bmRaf=requestAnimationFrame(tick2)};
  upd();bmArenaDraw(P,0);bmRaf=requestAnimationFrame(tick2)}
/* ── 결과 ── */
function bmResult(){const c=W.bimu.cur,M=c.rounds[bmM.r][bmM.m],e=[c.ents[M.a],c.ents[M.b]],w=M.w,l=1-w,W_=CHARS[e[w].id],L_=CHARS[e[l].id],pw=[bimuPower(e[0]),bimuPower(e[1])],rel=bimuRel(e[0].id,e[1].id),left=M.hp[w]/M.mx[w];
  const note=pw[w]<pw[l]*.92?'모두의 예상을 뒤엎고 승리했습니다!':left>.6?'압도적인 무위로 상대를 제압했습니다!':left<.15?'한 끗 차이의 명승부였습니다!':M.dec==='time'?'끝내 승부를 가리지 못해 남은 기력으로 판정합니다.':'치열한 공방 끝에 승부가 갈렸습니다.';
  const row=(n,f)=>`<div><span>${n}</span><b>${f(0)}</b><b>${f(1)}</b></div>`,fin=c.done&&bmM.r===c.rounds.length-1;
  return `<h1>${bimuRoundName(c.size,bmM.r)} 결과</h1><div class="rg here" style="text-align:center">${bmSp(e[w].id,0,'big')}<br><b style="color:${W_.c};font-size:17px">${W_.n} 승</b> <span class="sub">${M.dec==='ko'?'쓰러뜨림':'시간 판정'} · ${Math.round(M.t)}초</span><br><span class="sub">${note}</span>${rel?`<br><span class="sub" style="color:#ffe45a">${rel.title}${rel.k==='sect'?'':' · 「'+rel.n+'」'}</span>`:''}${fin?`<br><b style="color:#ffe45a">우승${(c.kind||'normal')==='normal'?' — 새 천하제일인!':' — '+BIMU_KIND[c.kind]+' 비무대회'}</b>`:''}${(()=>{const N=M.nt||{},h=bimuH2H(W,e[w].id,e[l].id);let x=`<br><span class="sub">상대 전적 ${W_.n} ${h.w}승 ${h.l}패</span>`;if(M.pk)x+=`<br><b style="color:${M.pk.h?'#9fe89a':'#ff8a7a'}">예측 ${M.pk.h?'적중!':'빗나감'}</b> <span class="sub">${W.bimu.pred.hit}/${W.bimu.pred.n}${M.pk.h&&W.bimu.pred.st>=2?' · '+W.bimu.pred.st+'연속':''}</span>`;if(N.revenge)x+=`<br><b style="color:#aef0ff">${N.revenge}연패 끝에 설욕했습니다!</b>`;if(N.broke)x+=`<br><span class="sub">${L_.n}의 ${N.broke}연승이 끊겼습니다.</span>`;for(const t of N.titles||[])x+=`<br><b style="color:#ffe45a">${CHARS[t.id].n} — 칭호 「${t.n}」</b>`;return x})()}</div>
   <div class="bmt"><div><span></span><b style="color:${CHARS[e[0].id].c}">${CHARS[e[0].id].n}</b><b style="color:${CHARS[e[1].id].c}">${CHARS[e[1].id].n}</b></div>${row('전투력',k=>pw[k])}${row('남은 체력',k=>Math.round(M.hp[k]/M.mx[k]*100)+'%')}${row('입힌 피해',k=>M.dmg[k].toLocaleString())}${row('치명타',k=>M.st[k][0]+'번')}${row('궁극기',k=>M.st[k][2]+'번')}${row('기술',k=>M.st[k][3]+'번')}${row('회복',k=>M.st[k][4].toLocaleString())}</div>
   ${bimuNext(W)?'<button class="pri" id="bmGo">다음 경기 관전</button>':''}<div class="row3"><button id="bmRe"${c.rv===BM.V?'':' disabled'}>다시 보기</button><button id="bmToB"${bimuNext(W)?'':' class="pri"'}>대진표로</button></div>`}
/* ── 단추 ── */
function bmBind(){const B=$('bimuBox'),on=(id,f)=>{const e=B.querySelector('#'+id);if(e)e.addEventListener('click',f)},go=s=>{bmScr=s;bimuDraw();$('pBimu').scrollTop=0};
  on('bmX',bimuClose);
  for(const b of B.querySelectorAll('[data-bsz]'))b.addEventListener('click',()=>{bmName=$('bmName')?$('bmName').value:bmName;bmSize=+b.dataset.bsz;bimuDraw()});
  for(const b of B.querySelectorAll('[data-bpk]'))b.addEventListener('click',()=>{bmName=$('bmName')?$('bmName').value:bmName;const k=b.dataset.bpk;bmSel=k==='none'?[]:bimuPick(W,bmSize,k,(Math.random()*2**31)|0,bmOpt());bimuDraw()});
  for(const b of B.querySelectorAll('[data-bid]'))b.addEventListener('click',()=>{bmName=$('bmName')?$('bmName').value:bmName;const id=b.dataset.bid,i=bmSel.indexOf(id),y=$('pBimu').scrollTop;if(i>=0)bmSel.splice(i,1);else if(bmSel.length<bmSize)bmSel.push(id);else return toast('이미 '+bmSize+'명을 다 골랐다',1.5);bimuDraw();$('pBimu').scrollTop=y});
  on('bmMake',()=>{const nm=($('bmName').value||'').trim()||('제'+((W.bimu.n|0)+1)+'회 비무대회').replace(/^제\d+회 /,'');if(W.bimu.cur&&W.bimu.cur.done)W.bimu.cur=null;if(bimuNew(W,Object.assign({size:bmSize,ids:bmSel,name:nm,seed:(Math.random()*2**31)|0,seeded:bmKind==='normal'&&bmSeed},bmOpt()))){W.bimu.cur.d=today();takeEvents(W);bmName='';go('bracket')}else toast('대회를 열 수 없다',2)});
  on('bmShuf',()=>{bimuReshuffle(W,(Math.random()*2**31)|0);takeEvents(W);bimuDraw()});on('bmBack',()=>{const c=W.bimu.cur;bmKind=c.kind||'normal';bmStar=c.star||3;bmSect=c.sect||'rep';bmSeed=!!c.seeded;bmSel=W.bimu.cur.ents.map(e=>e.id);bmSize=W.bimu.cur.size;bmName=W.bimu.cur.name;bimuQuit(W);takeEvents(W);go('home')});
  on('bmStart',()=>{bimuStart(W);takeEvents(W);go('bracket')});on('bmNew',()=>{W.bimu.cur=null;takeEvents(W);saveNow();go('home')});
  on('bmQuit',()=>{if(!B.querySelector('#bmQuit').dataset.sure){const e=B.querySelector('#bmQuit');e.dataset.sure=1;e.textContent='한 번 더 누르면 포기';return}bimuQuit(W);takeEvents(W);go('home')});
  const play=()=>{const nx=bimuNext(W);if(!nx)return null;const R=bimuPlay(W);if(bmM&&bmM.r===R.r&&bmM.m===R.m&&bmM.pick!=null)bimuPredict(W,R.M,bmM.pick);takeEvents(W);return R};
  for(const b of B.querySelectorAll('[data-bpick]'))b.addEventListener('click',()=>{const v=+b.dataset.bpick;bmM.pick=bmM.pick===v?null:v;for(const x of B.querySelectorAll('[data-bpick]'))x.classList.toggle('pri',+x.dataset.bpick===bmM.pick)});
  on('bmGo',()=>{const nx=bimuNext(W);if(!nx)return;bmM={r:nx.r,m:nx.m,sim:null};go('vs')});
  on('bmFight',()=>{const nx=bimuNext(W);if(nx&&nx.r===bmM.r&&nx.m===bmM.m){const R=play();bmM.sim=R.sim}go('watch')});
  on('bmSkipV',()=>{const nx=bimuNext(W);if(nx&&nx.r===bmM.r&&nx.m===bmM.m)play();go('result')});
  on('bmSkip1',()=>{const R=play();if(R){bmM={r:R.r,m:R.m,sim:null};go('result')}});
  on('bmSkipR',()=>{const nx=bimuNext(W);if(!nx)return;let R=null;while(bimuNext(W)&&bimuNext(W).r===nx.r)R=play();go('bracket');if(R)toast(bimuRoundName(W.bimu.cur.size,nx.r)+'이(가) 끝났다',2)});
  on('bmSkipA',()=>{while(bimuNext(W))play();go('bracket')});
  on('bmToB',()=>{bmStop();go('bracket')});on('bmRe',()=>{bmM.sim=null;go('watch')});
  for(const b of B.querySelectorAll('[data-bm]'))b.addEventListener('click',()=>{const [r,m]=b.dataset.bm.split(',').map(Number);bmM={r,m,sim:null};go('result')});
  for(const b of B.querySelectorAll('[data-bspd]'))b.addEventListener('click',()=>{if(bmPlay){bmPlay.spd=+b.dataset.bspd;for(const x of B.querySelectorAll('[data-bspd]'))x.classList.toggle('pri',x===b)}});
  on('bmPause',()=>{if(bmPlay){bmPlay.pause=!bmPlay.pause;B.querySelector('#bmPause').textContent=bmPlay.pause?'이어서':'멈춤'}});on('bmEnd',()=>{bmStop();go(bmM&&bmM.hi!=null?'past':'result')});bmBind2(B,on,go)}

/* ── 명예의 전당 ── */
function bmHall(){const R=bimuRanks(W,bmHK),ch=W.bimu.champ,nm=id=>`<b style="color:${CHARS[id].c}">${CHARS[id].n}</b>`;
  const sec=(t,L,f)=>L.length?`<h1 style="margin-top:10px;font-size:15px">${t}</h1>`+L.map((x,i)=>`<div class="ach"><div>${i+1}. ${nm(x.id)} <span class="sub">${f(x)}</span></div></div>`).join(''):'';
  let h=`<h1>명예의 전당</h1><div class="row3 flt">${[['','전체']].concat(Object.entries(BIMU_KIND)).map(([k,n])=>`<button data-bhk="${k}" class="${k===bmHK?'pri':''}">${n}</button>`).join('')}</div>`;
  if(ch&&CHARS[ch]&&(!bmHK||bmHK==='normal'))h+=`<div class="rg here"><span class="sub">현 천하제일인</span><div class="bmrow">${bmSp(ch,0)}<div>${bmTag(ch,CHARS[ch].sect)}${bmTitle(ch)}</div></div></div>`;
  const body=sec('최다 우승',R.champs,x=>x.c+'회')+sec('최고 승률 <span class="sub">('+BM_RANK_MIN+'경기 이상)</span>',R.rate,x=>Math.round(x.rate*100)+'% ('+x.w+'승 '+(x.g-x.w)+'패)')+sec('최다 연승',R.streak,x=>x.mx+'연승')+sec('최다 경기',R.games,x=>x.g+'경기')+sec('최다 이변 승리 <span class="sub">(전투력이 더 높은 상대를 이김)</span>',R.upset,x=>x.up+'번')
    +(R.pairs.length?`<h1 style="margin-top:10px;font-size:15px">가장 많이 겨룬 맞수</h1>`+R.pairs.map(x=>`<div class="ach"><div>${nm(x.a)} ${x.w[0]} : ${x.w[1]} ${nm(x.b)} <span class="sub">${x.g}번</span></div></div>`).join(''):'');
  h+=body||'<p class="sub">아직 기록이 없다. 대회를 열어 보자.</p>';const hs=W.bimu.hist.filter(H=>!bmHK||(H.kind||'normal')===bmHK);
  if(hs.length)h+=`<h1 style="margin-top:10px;font-size:15px">역대 우승</h1>`+hs.map(H=>`<div class="ach bmhi" data-bhi="${W.bimu.hist.indexOf(H)}"><div>제${H.n}회 ${bmEsc(H.name)} <span class="sub">${BIMU_KIND[H.kind||'normal']} ${H.size}강${H.d?' · '+H.d:''}</span><br><span class="sub">우승 ${CHARS[H.champ]?nm(H.champ):'?'} · 준우승 ${CHARS[H.second]?CHARS[H.second].n:'?'}</span></div><span class="sub">›</span></div>`).join('');
  const ev=W.bimu.rec.ev.filter(e=>CHARS[e.a]&&CHARS[e.b]).slice(0,5);if(ev.length&&!bmHK)h+=`<h1 style="margin-top:10px;font-size:15px">설욕의 기록</h1>`+ev.map(e=>`<div class="ach"><div>${nm(e.a)} <span class="sub">— ${CHARS[e.b].n}에게 ${e.x}연패 끝에 설욕${e.n?' (제'+e.n+'회)':''}</span></div></div>`).join('');
  {const Pd=W.bimu.pred;if(Pd.n&&!bmHK)h+=`<h1 style="margin-top:10px;font-size:15px">나의 눈썰미</h1><div class="ach"><div>예측 ${Pd.n}번 중 <b style="color:#9fe89a">${Pd.hit}번 적중</b> <span class="sub">(${Math.round(Pd.hit/Pd.n*100)}%) · 지금 ${Pd.st}연속 · 최다 ${Pd.mx}연속</span></div></div>`}
  return h+`<p class="sub">인물별 전적·칭호·비무 관계는 편성 창의 인물 정보에서 본다.</p><button id="bmHome">돌아가기</button>`}
/* ── 지난 대회 대진표 ── */
function bmPast(){const H=W.bimu.hist[bmHi];if(!H){bmScr='home';return bmHome()}const can=H.rp&&H.rp.rv===BM.V,cell=(id,won,done)=>{const ch=CHARS[id];return ch?`<div class="bmp${won?' won':done?' lost':''}">${bmSp(id,0,'sm')}<span><b style="color:${won||!done?ch.c:'#888'}">${ch.n}</b><br><small>${stars(ch.star)}</small></span>${won?'<em>승</em>':''}</div>`:''};
  return `<h1>제${H.n}회 ${bmEsc(H.name)} <span class="sub">${BIMU_KIND[H.kind||'normal']} · ${H.size}강${H.d?' · '+H.d:''}</span></h1><div class="rg here"><span class="sub">우승</span><div class="bmrow">${bmSp(H.champ,0)}<div>${bmTag(H.champ,CHARS[H.champ].sect)}</div></div></div>
   <div class="bmb">${H.rounds.map((R,r)=>`<div class="bmr"><b>${bimuRoundName(H.size,r)}</b>${R.map((x,m)=>`<div class="bmm${can?' fin':''}"${can?` data-bpm="${r},${m}"`:''}>${cell(x[0],x[2]===0,1)}${cell(x[1],x[2]===1,1)}</div>`).join('')}</div>`).join('')}</div>
   <p class="sub">${can?'경기를 누르면 그때 그 경기를 다시 본다.':'오래된 대회라 승패만 남아 있다(다시 보기는 최근 '+BM.REPLAY_KEEP+'개 대회까지).'}</p><button id="bmHome">돌아가기</button>`}
/* ── 편성 창 인물 정보에 붙는 칸: 비무 전적 · 칭호 · 비무 관계 · 상대 전적 ── */
function bimuCharBox(id){if(typeof W==='undefined'||!W||!W.bimu||!W.bimu.rec)return'';const C=W.bimu.rec.ch[id];if(!C||!C.g)return`<div class="mg"><b>비무</b> <span class="sub">아직 비무대회에 나간 적이 없다. 지도 창 「비무대회」에서 연다.</span></div>`;
  const T=bimuTitles(W,id),rep=W.bimu.rec.rep[id]||(T.find(t=>t.on)||{}).k,D=bimuDynAll(W,id),K=Object.keys(C.k).filter(k=>C.k[k].g),vs=Object.keys(W.bimu.rec.vs).filter(k=>k.split('|').includes(id)).map(k=>{const b=k.split('|').find(x=>x!==id);return{b,h:bimuH2H(W,id,b)}}).filter(x=>CHARS[x.b]).sort((x,y)=>y.h.g-x.h.g);
  let h=`<div class="mg"><b>비무</b> <span class="sub">${C.w}승 ${C.g-C.w}패 (${Math.round(C.w/C.g*100)}%) · 대회 ${C.t}번 · 우승 ${C.c} · 준우승 ${C.s} · 준결승 ${C.sf}</span><br><span class="sub">지금 ${C.st}연승 · 최다 ${C.mx}연승 · 이변 승리 ${C.up}번 · 최근 ${C.last.map(x=>x?'승':'패').join(' ')}${C.lc?' · 마지막 우승 제'+C.lc+'회':''}</span>`;
  if(K.length>1)h+=`<br><span class="sub">${K.map(k=>BIMU_KIND[k]+' '+C.k[k].w+'승 '+(C.k[k].g-C.k[k].w)+'패'+(C.k[k].c?' (우승 '+C.k[k].c+')':'')).join(' · ')}</span>`;
  if(T.length)h+=`<div class="pk" style="margin-top:6px">${T.map(t=>`<button data-btitle="${id},${t.k}" class="${t.on&&t.k===rep?'pri':''}"${t.on?'':' disabled'}>${t.n}${t.on?(t.k===rep?' ✓':''):' (지난 칭호)'}</button>`).join('')}</div><span class="sub">누르면 대표 칭호로 삼는다. 대진표와 맞대결 화면에 보인다.</span>`;
  if(D.length)h+=`<br><b style="color:#aef0ff">비무 관계</b> <span class="sub">(전적으로 생긴 것. 인연과는 따로다)</span>`+D.slice(0,6).map(x=>`<div class="bd on"><div>${bmSp(x.id,0,'sm')} <b style="color:${CHARS[x.id].c}">${CHARS[x.id].n}</b> — ${x.d.map(d=>d.n).join(' · ')} <span class="sub">${x.h.w}승 ${x.h.l}패</span></div></div>`).join('');
  if(vs.length)h+=`<br><b>상대 전적</b>`+vs.slice(0,8).map(x=>`<div class="bd on"><div><b style="color:${CHARS[x.b].c}">${CHARS[x.b].n}</b> <span class="sub">${x.h.w}승 ${x.h.l}패 (${Math.round(x.h.w/x.h.g*100)}%)${x.h.f?' · 결승 '+x.h.fw+'승 '+x.h.fl+'패':''}${Math.abs(x.h.streak)>=2?' · '+(x.h.streak>0?x.h.streak+'연승 중':-x.h.streak+'연패 중'):''} · 최근 ${x.h.last.map(v=>v?'승':'패').join(' ')}</span></div></div>`).join('')+(vs.length>8?`<span class="sub">… 그 밖에 ${vs.length-8}명</span>`:'');
  return h+`</div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-btitle]');if(!b)return;const [id,k]=b.dataset.btitle.split(',');if(bimuSetRep(W,id,k)){takeEvents(W);if(typeof buildTeam==='function'&&$('pTeam').classList.contains('on')){const y=$('pTeam').scrollTop;buildTeam();$('pTeam').scrollTop=y}}});
function bmBind2(B,on,go){
  for(const b of B.querySelectorAll('[data-bkd]'))b.addEventListener('click',()=>{bmName=$('bmName')?$('bmName').value:bmName;bmKind=b.dataset.bkd;bmSel=[];bimuDraw()});
  for(const b of B.querySelectorAll('[data-bst]'))b.addEventListener('click',()=>{bmName=$('bmName')?$('bmName').value:bmName;bmStar=+b.dataset.bst;bmSel=[];bimuDraw()});
  const ss=B.querySelector('#bmSectSel');if(ss)ss.addEventListener('change',()=>{bmName=$('bmName')?$('bmName').value:bmName;bmSect=ss.value;bmSel=[];bimuDraw()});
  on('bmSeedT',()=>{bmName=$('bmName')?$('bmName').value:bmName;bmSeed=!bmSeed;const y=$('pBimu').scrollTop;bimuDraw();$('pBimu').scrollTop=y});
  on('bmHallGo',()=>go('hall'));on('bmHome',()=>go('home'));
  for(const b of B.querySelectorAll('[data-bhk]'))b.addEventListener('click',()=>{bmHK=b.dataset.bhk;bimuDraw()});
  for(const b of B.querySelectorAll('[data-bhi]'))b.addEventListener('click',()=>{bmHi=+b.dataset.bhi;go('past')});
  for(const b of B.querySelectorAll('[data-bpm]'))b.addEventListener('click',()=>{const [r,m]=b.dataset.bpm.split(',').map(Number);bmM={r,m,sim:null,hi:bmHi};go('watch')})}
