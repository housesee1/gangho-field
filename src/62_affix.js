/* ───────── 정예 성질 (12/17) ─────────
   사용자: "게임을 더 좋게 — 1번(적과 우두머리) 해". 정예는 체력·공격만 조금 높고 겉모습도 같아 몰랐다.
   로그라이크 판의 정예는 성질을 하나(4층부터 둘) 갖고, 색 기운과 이름표로 알아볼 수 있다.
   거체: 체력 ×1.8 · 밀리지 않음 · 공격 +15%
   질풍: 빠르고 공격 간격이 짧다
   재생: 1.5초 동안 안 맞으면 초당 체력 4%씩 회복
   분열: 쓰러지면 같은 적 둘로 갈라진다(체력 35%)
   폭혈: 쓰러진 자리가 0.8초 뒤 터지며 탄을 사방으로 뿌린다(붉은 고리가 예고)
   수호: 가까운 동료(80칸 안)가 받는 피해 -45%. 수호자와 동료 사이에 금빛 줄이 이어진다 */
const RG_AFX={
  giant:{n:'거체',c:'#e0a050'},
  swift:{n:'질풍',c:'#7ad8ff'},
  regen:{n:'재생',c:'#7ae07a'},
  split:{n:'분열',c:'#c890ff'},
  blast:{n:'폭혈',c:'#ff5a4a'},
  ward:{n:'수호',c:'#ffd86a'}},
  RG_AFX_K=Object.keys(RG_AFX),RG_WARD_R=80,RG_WARD_K=.55;
function rgAffix(W,f){if(!W.run||!W.run.rogue||!f.elite||f.e.boss||f.afx)return;const n=W.run.floor>=5?2:1,pool=RG_AFX_K.slice();f.afx=[];
  for(let i=0;i<n&&pool.length;i++)f.afx.push(pool.splice(Math.floor(W.rng()*pool.length),1)[0]);
  if(rgHasAfx(f,'giant')){f.max=Math.round(f.max*1.8);f.hp=f.max;f.am*=1.15}
  if(rgHasAfx(f,'swift'))f.spK=(f.spK||1)*1.45}
const rgHasAfx=(f,k)=>!!(f.afx&&f.afx.includes(k));
/* stepFoe 머리에서 매 프레임 */
function rgAfxStep(W,f,dt){if(!f.afx||f.dead)return;
  if(rgHasAfx(f,'giant'))f.kx=f.ky=0;
  if(rgHasAfx(f,'swift')&&f.st==='rec'&&f.pat)f.t+=dt*.6;   // 질풍: 쉬는 틈이 짧다
  if(rgHasAfx(f,'swift')&&f.st==='idle'&&f.cd>0)f.cd-=dt*.5;
  if(rgHasAfx(f,'regen')){if(f.flash>0)f.rgnW=1.5;else if((f.rgnW=(f.rgnW||0)-dt)<=0&&f.hp<f.max){f.hp=Math.min(f.max,f.hp+f.max*.04*dt);f.rgnP=(f.rgnP||0)+dt;if(f.rgnP>.5){f.rgnP=0;W.ev.push({k:'text',x:f.x,y:f.y-f.e.r-14,s:'+',c:'#7ae07a',small:1})}}}
  if(rgHasAfx(f,'ward'))for(const g of W.foes)if(g!==f&&!g.dead&&!g.e.boss&&hyp(g.x-f.x,g.y-f.y)<RG_WARD_R){g.wdT=.25;g.wdBy=f}}
/* killFoe 머리에서 */
function rgAfxDie(W,f){if(!f.afx)return;
  if(rgHasAfx(f,'split'))for(let i=0;i<2;i++){const a=W.rng()*6.28,g=addFoe(W,f.k,f.x+Math.cos(a)*14,f.y+Math.sin(a)*14,true,f.lv);if(g){g.max=g.hp=Math.round(f.max*.35);g.aggro=true;g.st='idle';g.t=0;g.cd=.6;g.splitK=1}}
  if(rgHasAfx(f,'blast')){const x=f.x,y=f.y,o={x,y,e:f.e,am:f.am,curse:0};W.ev.push({k:'ring',x,y,r:34,c:'#ff5a4a',t:.8});
    W.later.push({t:.8,f:()=>{if(W.over)return;ringShots(W,o,W.run&&W.run.floor>=3?14:10,85,.8,'#ff6a5a',W.rng()*6.28);W.ev.push({k:'ring',x,y,r:30,c:'#ff6a5a',t:.3,fill:1});W.ev.push({k:'shake',v:3});
      if(hyp(W.pl.x-x,W.pl.y-y)<26)hurtPlayer(W,f.e.atk*f.am*1.1,f.e.elem,x,y,f.lv)}})}}
/* 40_view 적 그리기: 발밑 기운(뒤) */
function rgAfxUnder(f,x,y,tick){if(!f.afx||f.st==='spawn')return;const r=f.e.r,pu=Math.sin(tick*5+f.hx);
  f.afx.forEach((k,i)=>{const c=RG_AFX[k].c;cx.globalAlpha=.22+pu*.06;disc(x,y-1,r+9+i*3+pu,c);cx.globalAlpha=.9;cx.strokeStyle=c;cx.lineWidth=1;cx.beginPath();cx.arc(x,y-1,r+10+i*3+pu,0,6.2832);cx.stroke()});cx.globalAlpha=1;
  if(rgHasAfx(f,'ward'))for(const g of W.foes)if(g.wdBy===f&&g.wdT>0&&!g.dead){cx.strokeStyle='rgba(255,216,106,'+(.45+pu*.15)+')';cx.lineWidth=1;cx.beginPath();cx.moveTo(x,y-6);cx.lineTo(g.x-(f.x-x),g.y-(f.y-y)-6);cx.stroke()}}
/* 이름표(앞) */
function rgAfxTag(f,x,y){if(!f.afx||f.st==='spawn')return;cx.font='7px G9,monospace';cx.textAlign='center';const s=f.afx.map(k=>RG_AFX[k].n).join('·'),w=cx.measureText(s).width+6,yy=Math.round(y-f.e.r*2-22);
  cx.fillStyle='rgba(20,14,24,.78)';cx.fillRect(Math.round(x-w/2),yy-7,Math.round(w),9);cx.fillStyle=RG_AFX[f.afx[0]].c;cx.fillText(s,x,yy)}

/* ───────── 우두머리 3단계 (12/17) ─────────
   원래: 체력 50%에서 분노(빨라지고 졸개를 부른다)뿐이라, 세진 지금은 분노를 보기도 전에 쓰러졌다.
   로그라이크 우두머리만:
   · 분노(50%)부터 「낙인」 — 플레이어 발밑과 둘레에 붉은 원이 1.1초 깔린 뒤 터진다(원 밖으로 피하면 된다)
   · 체력 22%에서 「필사」 — 0.9초 동안 기를 모으다(커지는 고리) 사방으로 탄 24발, 이후 더 빠르고 낙인이 잦다
   · 우두머리 체력은 RG_BOSS_HP 배 (세진 플레이어에 맞춰 싸움이 너무 짧지 않게) */
const RG_BOSS_HP=1.6,RG_MK={r:26,w:1.1,mul:1.3,cd:[4.2,2.6],n:[3,5]};
function rgBossStep(W,f,dt){if(!W.run||!W.run.rogue||f.dead)return;const e=f.e,p=W.pl;
  if(f.ph&&!f.ph3&&f.hp<f.max*.22&&f.st!=='spawn'){f.ph3=1;f.st='rec';f.pat={k:'roar',rec:.9,cd:.4};f.t=0;f.spK=(f.spK||1)*1.18;
    W.ev.push({k:'text',x:f.x,y:f.y-44,s:(e.n||'우두머리')+' · 필사의 각오!',c:'#ff4a3a',big:1});W.ev.push({k:'ring',x:f.x,y:f.y-4,r:60,c:'#ff4a3a',t:.9});
    W.later.push({t:.9,f:()=>{if(f.dead||W.over)return;ringShots(W,f,24,96,.9,'#ff5a4a',W.rng()*6.28);W.ev.push({k:'shake',v:7});W.ev.push({k:'ring',x:f.x,y:f.y-4,r:44,c:'#ff6a5a',t:.35,fill:1})}})}
  if(!f.ph)return;f.mkT=(f.mkT==null?1.5:f.mkT)-dt;
  if(f.mkT<=0&&f.st!=='spawn'){const k=f.ph3?1:0;f.mkT=RG_MK.cd[k]*(.85+W.rng()*.3);W.rgMk=W.rgMk||[];
    for(let i=0;i<RG_MK.n[k];i++){const a=W.rng()*6.28,r=i?28+W.rng()*44:0;W.rgMk.push({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r,t:0,T:RG_MK.w+i*.12,r:RG_MK.r,dmg:e.atk*f.am*RG_MK.mul,el:e.elem,lv:f.lv})}}}
function rgMkStep(W,dt){if(!W.rgMk||!W.rgMk.length)return;for(const m of W.rgMk.slice()){m.t+=dt;if(m.t>=m.T&&!m.done){m.done=1;W.ev.push({k:'ring',x:m.x,y:m.y,r:m.r,c:'#ff5a4a',t:.3,fill:1});if(hyp(W.pl.x-m.x,W.pl.y-m.y)<m.r+3)hurtPlayer(W,m.dmg,m.el,m.x,m.y,m.lv)}}
  if(W.rgMk)W.rgMk=W.rgMk.filter(m=>!m.done)}   // 낙인에 맞는 사이 우두머리가 쓰러지면(반격 비급 등) rgMk가 비워진다 — 12/20 봇 시험에서 멈춤
function rgMkDraw(ox,oy,tick){for(const m of W.rgMk){const q=Math.min(1,m.t/m.T),x=m.x-ox,y=m.y-oy;cx.globalAlpha=.16+q*.22;disc(x,y,m.r,'#ff3a2a');cx.globalAlpha=.85;cx.strokeStyle='#ff6a5a';cx.lineWidth=1;cx.beginPath();cx.arc(x,y,m.r,0,6.2832);cx.stroke();
  cx.globalAlpha=.5+q*.4;cx.beginPath();cx.arc(x,y,m.r*q,0,6.2832);cx.stroke();cx.globalAlpha=1}}
