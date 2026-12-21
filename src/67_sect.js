/* ───────── 문파 비전 (12/21) ─────────
   사용자: "각 문파마다 특성이 따로 있어서 그 문파만의 빌드·조합이 있고, 공통 무공은 거기에 얹거나 부가효과 정도만 있는 건 어때?"
   → 고른 것: 문파당 비전 10종 · 공통 무공은 피해를 낮추고 부가효과로.
   · 문파 핵심 장치(타고남): 그 판의 대표(R.ids[0])가 그 문파면 늘 켜진다. 대표가 칠 때마다 적에게 문파 표식(f.sk)이 쌓이고,
     다 차면 문파마다 다른 일이 터진다(RSECT[k].burst).
   · 비전 10종(무공 3 + 비급 7): sig가 대표 id라 그 문파 판에서만 나온다(rgRoll의 sig 거르기, 무게 ×4). open:1 — 초빙 없이 바로 나온다.
     tier 3 하나씩은 lock 'c_<대표id>' — 그 인물로 한 판을 깨면 열린다.
   · 공통 무공(sect 없는 RG_ART)은 피해 ×RG_COMMON_K(.55). 계열이 문파 계열과 겹치면 ×RG_COMMON_AFF(.8) */
const RG_COMMON_K=.55,RG_COMMON_AFF=.8;
const RSECT={
  hwasan:{n:'화산',lead:'maeseolhwa',tags:['검'],mk:'매화',max:5,c:'#ff8fb8',decay:4,
    d:'칠 때마다 적에게 매화 꽃잎이 쌓이고, 다섯 장이 되면 「낙화」로 터진다',
    burst(W,M,f,R,m){const r=30*(1+(m.s_hsR||0)),k=.9*(1+(m.s_hsK||0))*(m.s_hsTwo?2:1);W.ev.push({k:'ring',x:f.x,y:f.y-4,r,c:this.c,t:.3});sectTxt(W,f,'낙화',this.c);
      for(const g of foesIn(W,f.x,f.y,r))sectHurt(W,M,g,k);
      if(m.s_hsChain){let n=0;for(const g of W.foes){if(n>=2||g===f||g.dead||g.st==='spawn'||hyp(g.x-f.x,g.y-f.y)>70)continue;sectAdd(W,M,g,R,2,true);n++}}
      if(m.s_hsBloom){const o0=W.rng()*6.28;for(let i=0;i<8;i++){const a=o0+i*.785;W.shots.push({side:'p',x:f.x,y:f.y-5,vx:Math.cos(a)*230,vy:Math.sin(a)*230,r:6,life:.55,T:.55,mul:.5,pierce:1,kb:2,fx:'petal',src:'art',echo:1,rg:1,mi:W.act,hit:[],a,img:typeof SH!=='undefined'&&SH.maeseolhwa?'maeseolhwa':undefined})}}
      if(m.s_hsDodge)W.pl.dodgeCd=Math.max(0,W.pl.dodgeCd-.5);if(m.s_hsNq)R.nq=Math.min(R.nqMax,R.nq+m.s_hsNq);
      if(m.s_hsTwo&&M.hp>M.max*.05){M.hp-=Math.max(1,Math.round(M.max*.01))}}},
  dang:{n:'사천당가',lead:'tang5',tags:['암기','독'],mk:'독',max:10,c:'#8fe36a',decay:6,dot:1,
    d:'칠 때마다 적에게 독이 겹겹이 쌓여 계속 깎고, 열 겹이 되면 「독폭」으로 터져 곁의 적에게 옮는다',
    burst(W,M,f,R,m){const r=36*(1+(m.s_dgR||0)),n=f.skMax||10;W.ev.push({k:'ring',x:f.x,y:f.y-4,r,c:this.c,t:.3});sectTxt(W,f,'독폭',this.c);
      for(const g of foesIn(W,f.x,f.y,r))sectHurt(W,M,g,.12*n*(1+(m.s_dgK||0)));
      let k=0;for(const g of W.foes){if(k>=3||g===f||g.dead||g.st==='spawn'||hyp(g.x-f.x,g.y-f.y)>r+30)continue;sectAdd(W,M,g,R,m.s_dgSpread||3,true);k++}
      if(m.s_dgHeal)healM(W,M,M.max*m.s_dgHeal,true);
      if(m.s_dgRain){const o0=W.rng()*6.28;for(let i=0;i<12;i++){const a=o0+i*.524;W.shots.push({side:'p',x:f.x,y:f.y-5,vx:Math.cos(a)*250,vy:Math.sin(a)*250,r:5,life:.6,T:.6,mul:.45,pierce:0,kb:1,fx:'needle',src:'art',echo:1,rg:1,mi:W.act,hit:[],a,skAdd:1,tm:1})}}}}};
function sectTxt(W,f,s,c){if(W.t-(W.skTxtT||-9)<.4)return;W.skTxtT=W.t;W.ev.push({k:'text',x:f.x,y:f.y-f.e.r-20,s,c})}
const sectOfLead=id=>{for(const k in RSECT)if(RSECT[k].lead===id)return k;return null};
const sectOf=R=>R&&R.ids&&sectOfLead(R.ids[0]);
function sectHurt(W,M,f,mul){if(f.dead)return;hurtFoe(W,f,mul,{mi:W.party.indexOf(M),src:'art',echo:1,rg:1,sect:1,small:1})}
function sectAdd(W,M,f,R,n,quiet){const k=sectOf(R);if(!k||f.dead||f.st==='spawn')return;const S=RSECT[k],m=R.mod,max=Math.max(2,S.max-(k==='hwasan'?(m.s_hsMax||0):0));f.skMax=max;f.skK=k;f.sk=Math.min(quiet?max-1:max,(f.sk||0)+n);f.skT=S.decay;   // 옮겨 붙은 표식(quiet)은 터지기 직전까지만 — 터짐이 터짐을 부르는 끝없는 사슬을 막는다
  if(f.sk>=max){f.sk=0;S.burst(W,M,f,R,m)}}
/* 대표가 친 것만 쌓는다. 문파 비전 무공·비급으로 생긴 피해(sect:1)는 다시 쌓지 않는다 */
{const h0=rgHit;rgHit=function(W,M,f,o,src,dmg,crit){h0.apply(this,arguments);const R=M.rg;if(!R||!R.ids||o.sect||M.id!==R.ids[0])return;const k=sectOf(R);if(!k)return;const m=R.mod;
  let n=1;if(k==='hwasan'&&(src==='atk'||src==='sk')&&m.s_hsAtk)n+=1;if(k==='dang')n*=m.s_dgTwo?2:1;if(o.skAdd)n=o.skAdd;
  if(o.rg)return;   // 비급이 덧붙인 피해(터짐이 뿌린 꽃잎·침 등, rg:1)는 쌓지 않는다 — 터짐이 터짐을 부르지 않게. 평타 탄(echo:1)은 쌓는다
  sectAdd(W,M,f,R,n)}}
{const m0=rgMul;rgMul=function(W,M,f,o,src){let k=m0.apply(this,arguments);const R=M.rg;if(!R||!R.mod)return k;const m=R.mod;
  if(m.s_dgVuln&&src==='atk'&&f.skK==='dang'&&f.sk>=7)k*=1+m.s_dgVuln;return k}}
{const hu0=rgHurt;rgHurt=function(W,M,dmg,sx,sy){const R=M.rg;if(R&&R.mod&&R.mod.s_dgTwo&&dmg>0)dmg=Math.round(dmg*1.15);return hu0.call(this,W,M,dmg,sx,sy)}}
/* 탄으로 표식을 쌓는 것(추혼침·만천화우): s.skAdd — 맞으면 그만큼 쌓는다 */
{const h0=rgShotHit;rgShotHit=function(W,s,f){h0.apply(this,arguments);if(s.skAdd&&W.run){const M=W.party[s.mi==null?W.act:s.mi]||W.party[0];sectAdd(W,M,f,W.run,s.skAdd,!!s.rg)}}}
{const x0=PRIM.shotsX;PRIM.shotsX=function(W,M,o,src){const n0=W.shots.length;x0.apply(this,arguments);if(o.skAdd)for(let i=n0;i<W.shots.length;i++){W.shots[i].skAdd=o.skAdd;W.shots[i].tm=1}}}
/* 표식이 시간에 따라 줄고, 독은 계속 깎는다 */
{const s0=rgFxStep;rgFxStep=function(W,dt,town){s0.apply(this,arguments);if(town||!W.run||!W.run.rogue)return;const R=W.run,k=sectOf(R);if(!k)return;const S=RSECT[k],m=R.mod,M=W.party[0];
  R.skTick=(R.skTick||0)+dt;const tk=R.skTick>=.5;if(tk)R.skTick=0;
  for(const f of W.foes){if(!f.sk||f.dead)continue;f.skT-=dt;if(f.skT<=0){f.sk=Math.max(0,f.sk-1);f.skT=1}
    if(S.dot&&tk&&M&&!M.dead)sectHurt(W,M,f,.03*f.sk*(1+(m.s_dgDot||0)));
    if(m.s_dgSlow&&f.skK==='dang'){f.slowT=Math.max(f.slowT||0,.6);f.slow=Math.max(f.slow||0,Math.min(.4,.03*f.sk))}}}}
/* 비전 무공의 새 동작: 둘레에 표식을 쌓는다 · 곧바로 터뜨린다 · 잠시 계속 쌓는다 */
Object.assign(PRIM,{
  skStack(W,M,o,src){const p=W.pl,R=W.run;if(!R)return;const fs=o.one?[nearestFoe(W,p.x,p.y,o.rng||140)].filter(Boolean):foesIn(W,p.x,p.y,o.r);for(const f of fs){if(o.mul)sectHurt(W,M,f,o.mul);sectAdd(W,M,f,R,o.n)}if(o.ring!==false)W.ev.push({k:'ring',x:p.x,y:p.y,r:o.r||40,c:(RSECT[sectOf(R)]||{}).c||M.c.c,t:.3,inw:1})},
  skPop(W,M,o,src){const p=W.pl,R=W.run;if(!R)return;const fs=o.one?[nearestFoe(W,p.x,p.y,o.rng||150)].filter(Boolean):foesIn(W,p.x,p.y,o.r);for(const f of fs)sectAdd(W,M,f,R,99)},
  skField(W,M,o,src){const k=Math.round(o.T/o.gap);for(let i=0;i<k;i++)W.later.push({t:i*o.gap,f:()=>{if(W.over||!W.run)return;PRIM.skStack(W,M,{r:o.r,n:o.n,ring:i%2===0},src)}})}});
/* 공통 무공은 피해를 낮춘다(부가효과 위주). 문파 비전 무공은 그대로 */
function sectArtK(W,A,S){if(A.sect||A.sig||A.lock&&/^b\d/.test(A.lock))return S;const k0=sectOf(W.run),aff=k0&&A.tags&&A.tags.some(t=>RSECT[k0].tags.includes(t)),K=aff?RG_COMMON_AFF:RG_COMMON_K;
  return Object.assign({},S,{tl:S.tl.map(q=>[q[0],q[1],q[2]&&q[2].mul!=null?Object.assign({},q[2],{mul:q[2].mul*K}):q[2]])})}
/* ── 화산 비전 10 ── */
Object.assign(RG_PAS,{
  hs_hyang:{n:'매화향',tier:1,open:1,sig:'maeseolhwa',sect:'hwasan',tags:['검'],d:'「낙화」에 필요한 꽃잎이 한 장 줄어든다',m:{s_hsMax:1}},
  hs_24su:{n:'이십사수매화검법',tier:2,open:1,sig:'maeseolhwa',sect:'hwasan',tags:['검'],d:'「낙화」 범위 +50% · 피해 +40%',m:{s_hsR:.5,s_hsK:.4}},
  hs_yusu:{n:'낙화유수',tier:2,open:1,sig:'maeseolhwa',sect:'hwasan',tags:['검'],d:'「낙화」가 곁의 적 둘에게 꽃잎 두 장을 옮긴다',m:{s_hsChain:1}},
  hs_gyeom:{n:'매화검기',tier:1,open:1,sig:'maeseolhwa',sect:'hwasan',tags:['검'],d:'평타가 꽃잎을 두 장씩 쌓는다',m:{s_hsAtk:1}},
  hs_amhyang:{n:'암향부동',tier:2,open:1,sig:'maeseolhwa',sect:'hwasan',tags:['신법'],d:'「낙화」가 터질 때마다 회피 재사용 -0.5초 · 내공 +2',m:{s_hsDodge:1,s_hsNq:2}},
  hs_hongmae:{n:'홍매혈',tier:2,open:1,two:1,sig:'maeseolhwa',sect:'hwasan',tags:['혈'],d:'「낙화」 피해 두 배 · <b style="color:#ff7a5a">터질 때마다 체력 1%를 잃는다</b>',m:{s_hsTwo:1}},
  hs_mangae:{n:'매화만개',tier:3,lock:'c_maeseolhwa',sig:'maeseolhwa',sect:'hwasan',tags:['검'],d:'「낙화」 때 꽃잎 여덟 장이 사방으로 흩날린다',m:{s_hsBloom:1}}});
Object.assign(RG_ART,{
  hs_nanmu:{n:'매화난무',tier:2,open:1,sig:'maeseolhwa',sect:'hwasan',tags:['검'],el:'sword',cost:18,d:'둘레 적 모두를 베며 꽃잎 세 장씩 쌓는다',S:SK('매화난무',0,'',.34,[[.12,'skStack',{r:72,n:3,mul:1.1}]])},
  hs_iljimae:{n:'일지매',tier:1,open:1,sig:'maeseolhwa',sect:'hwasan',tags:['검'],el:'sword',cost:14,d:'가장 가까운 적을 찔러 곧바로 「낙화」시킨다',S:SK('일지매',0,'',.3,[[.05,'blink',{inv:.3}],[.12,'skPop',{one:1,rng:160}]])},
  hs_geomjin:{n:'매화검진',tier:3,lock:'c_maeseolhwa',sig:'maeseolhwa',sect:'hwasan',tags:['검'],el:'sword',cost:30,d:'6초 동안 0.5초마다 둘레 적 모두에게 꽃잎이 한 장씩 쌓인다',S:SK('매화검진',0,'',.3,[[.1,'skField',{T:6,gap:.5,r:90,n:1}]])}});
/* ── 사천당가 비전 10 ── */
Object.assign(RG_PAS,{
  dg_simhwa:{n:'독공 심화',tier:1,open:1,sig:'tang5',sect:'dang',tags:['독'],d:'독이 깎는 피해 +60%',m:{s_dgDot:.6}},
  dg_sanpo:{n:'독무산포',tier:2,open:1,sig:'tang5',sect:'dang',tags:['독'],d:'「독폭」 범위 +50% · 곁의 적에게 다섯 겹을 옮긴다',m:{s_dgR:.5,s_dgSpread:5}},
  dg_chilbo:{n:'칠보추혼',tier:2,open:1,sig:'tang5',sect:'dang',tags:['암기'],d:'독이 일곱 겹 이상인 적에게 평타 피해 +40%',m:{s_dgVuln:.4}},
  dg_sangong:{n:'산공독',tier:1,open:1,sig:'tang5',sect:'dang',tags:['독'],d:'독에 걸린 적은 겹마다 3%씩 느려진다(최대 40%)',m:{s_dgSlow:1}},
  dg_hyeoldok:{n:'혈독',tier:2,open:1,sig:'tang5',sect:'dang',tags:['독','혈'],d:'「독폭」 때마다 체력 2%를 되찾는다 · 「독폭」 피해 +30%',m:{s_dgHeal:.02,s_dgK:.3}},
  dg_dokin:{n:'독인',tier:2,open:1,two:1,sig:'tang5',sect:'dang',tags:['독'],d:'독이 두 배로 쌓인다 · <b style="color:#ff7a5a">받는 피해 +15%</b>',m:{s_dgTwo:1}},
  dg_manchon:{n:'만천화우',tier:3,lock:'c_tang5',sig:'tang5',sect:'dang',tags:['암기'],d:'「독폭」 때 독침 열두 발이 사방으로 터진다(맞으면 독 한 겹)',m:{s_dgRain:1}}});
Object.assign(RG_ART,{
  dg_angae:{n:'독안개',tier:1,open:1,sig:'tang5',sect:'dang',tags:['독'],el:'outer',cost:14,d:'4초 동안 내 둘레에 독 안개 — 0.5초마다 둘레 적에게 독 두 겹',S:SK('독안개',0,'',.26,[[.1,'skField',{T:4,gap:.5,r:60,n:2}]])},
  dg_chuhon:{n:'추혼침',tier:2,open:1,sig:'tang5',sect:'dang',tags:['암기','독'],el:'outer',cost:16,d:'쫓아가는 독침 다섯 발. 맞으면 독 세 겹',S:SK('추혼침',0,'',.26,[[.1,'shotsX',{n:5,fan:.35,spd:240,rng:220,r:6,mul:.6,home:1,fx:'needle',skAdd:3}]])},
  dg_gwijong:{n:'만독귀종',tier:3,lock:'c_tang5',sig:'tang5',sect:'dang',tags:['독'],el:'outer',cost:28,d:'둘레 모든 적의 독을 곧바로 「독폭」시킨다',S:SK('만독귀종',0,'',.3,[[.12,'skPop',{r:110}]])}});
/* 문파 비전 무공 그림: 비슷한 공통 무공 그림을 빌린다 */
if(typeof ARTM!=='undefined'){Object.assign(ARTM,{hs_nanmu:['ring',0],hs_iljimae:['stand',0],hs_geomjin:['ring',0],dg_angae:['ring',0],dg_chuhon:['aim',-1.57],dg_gwijong:['ring',0]});
  const AL={hs_nanmu:'hongryeon',hs_iljimae:'hwanyeong',hs_geomjin:'hongryeon',dg_angae:'dokmu',dg_chuhon:'mangchim',dg_gwijong:'mandokgw'};
  for(const k in AL)if(typeof IM!=='undefined'&&IM['art_'+AL[k]]&&!IM['art_'+k])IM['art_'+k]=IM['art_'+AL[k]]}
/* 인물로 한 판을 깨면 그 문파의 tier 3 비전이 열린다 */
for(const k in RSECT){const l='c_'+RSECT[k].lead;if(typeof ARTX_LOCK!=='undefined')ARTX_LOCK[l]=(typeof CHARS!=='undefined'&&CHARS[RSECT[k].lead]?CHARS[RSECT[k].lead].name:RSECT[k].n)+'(으)로 한 판을 깨면 열린다'}
/* 비전 표식 그리기(적 머리 위 작은 점) */
function sectFoeDraw(f,x,y){if(!f.sk||!f.skK||f.dead)return;const S=RSECT[f.skK],n=f.sk,max=f.skMax||S.max,w=Math.min(max,10)*3,x0=Math.round(x-w/2),yy=Math.round(y-f.e.r*2-14);
  for(let i=0;i<Math.min(max,10);i++){cx.fillStyle=i<n?S.c:'rgba(0,0,0,.35)';cx.fillRect(x0+i*3,yy,2,2)}}
