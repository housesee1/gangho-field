/* ───────── 비무대회 (계산부) ─────────
   가진 인물끼리 겨루는 토너먼트. 싸움터 전투(30_world)는 "내가 조종하는 편성 대 적"이라 인물 대 인물로는 쓸 수 없어, 비무 전용 대결 계산을 따로 둔다.
   · 두 사람이 같은 규칙으로 평타·기술·궁극기를 주고받는다. 능력치(공격·체력·방어·치명)·속성 상성·평타 배율·기술 재사용 시간은 기존 값 그대로,
     기술·궁극기의 총 배율은 실제 전투 계산으로 잰 표(BIMU_K)를 쓴다.
   · 결과는 난수 씨앗으로 정해진다 → 관전(기록을 차례로 보여 줌)과 건너뛰기가 같은 계산, 같은 결과.
   · 참가자의 능력치는 대회를 만들 때 찍어 둔다(snap) → 대회 도중 키워도 그 대회에는 반영되지 않는다.
   · 보상(초빙패·재료) 없음. 싸움터의 체력·기력에도 영향 없음.
   인물별 1대1 보정 계수 BIMU_ADJ(34_bimu_adj.js, tools/bimu_balance.js 가 만든다): 무리 사냥에 맞춰진 인물이 1대1에서 지나치게 약하거나 강하게 나오는 것을 줄인다(같은 별 등급끼리 승률이 35~65%쯤에 모이게, 완전히 같게는 하지 않는다).
   비무 전용 보정값은 BM 에 모아 둔다(사냥·줄거리 전투의 균형은 건드리지 않는다). 수치는 추정 */
const BM={V:3,LOW:.4,LOW_QI:3,FAIR_LV:40,REPLAY_KEEP:5,HP:5,T:90,DT:.1,QI_HIT:4,QI_SK:14,QI_TAKEN:2,DODGE_CD:5,DODGE_P:0,ULT_GRAZE:.4,   // V 규칙 판(바뀌면 예전 대회의 경기는 다시 보기를 막는다). DODGE_P 0 = 회피 없음: 둘 다 피하지 않고 기술·궁극기를 되는 대로 쓴다(사용자 결정 12/4. 처음에는 40% 확률로 간파가 있었다)
  BUFF:.2,BUFF_T:6,BUFF_CD:9,HEAL:.03,ULT_CAP:22,HIST:30};
const BIMU_SIZES=[4,8,16,32];
const BIMU_KIND={normal:'일반',fair:'공정',rookie:'신예',sect:'문파'};   // 일반: 지금 육성 그대로 · 공정: 육성을 지우고 · 신예: 정한 별 등급 이하만 · 문파: 한 문파끼리 또는 문파 대표끼리
function bimuRng(seed){let a=(seed>>>0)||1;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
const bimuHash=(a,b,c)=>((Math.imul((a|0)+0x9E3779B9,2654435761)^Math.imul((b|0)+101,40503)^Math.imul((c|0)+7,2246822519))>>>0)||1;
/* 참가자 한 사람의 그때 능력치를 찍는다 */
function bimuSnapOf(M,sm){const c=M.c,id=M.id,P=c.pas,B=M.bk||{},cp0=.12+(M.fx.crit||0)+(P.k==='critUp'?M.pv:0)+(B.crit||0)+TR_V.c*M.tr.c;
  return{id,lv:M.lv,brk:M.brk,arm:M.arm?M.arm.k:'',plus:M.arm?M.arm.plus:0,atk:Math.round(M.atk),max:M.max,def:Math.round(M.def),cp:+(M.fx.sure?1:Math.min(1,cp0)).toFixed(3),
    cm:+(1.5+(M.fx.cd||0)+(P.k==='critDmg'?M.pv:0)+(B.cdm||0)+(M.fx.sure?Math.min(1,cp0)*SB_CD:0)).toFixed(3),dm:+(M.dmB*(1+(sm||0))).toFixed(3),pv:+(M.pv||0).toFixed(3)}}
function bimuSnap(W,id){const M=W.own[id];if(!M||!CHARS[id])return null;return bimuSnapOf(M,SM_DMG[smLv(W,CHARS[id].sk0)])}
/* 공정 비무: 육성을 지우고(레벨 BM.FAIR_LV · 돌파·무기·수련·숙련 없음) 인물의 타고난 능력치·무공·고유 능력만으로 겨룬다 */
function bimuSnapFair(id){if(!CHARS[id])return null;return bimuSnapOf(mkMember(id,{lv:BM.FAIR_LV}),0)}
/* 전투력(눈대중 지표). 승패는 이 숫자가 아니라 실제 계산으로 정해진다 */
function bimuPower(s){const c=CHARS[s.id],K=BIMU_K[s.id]||[2.5,10,0],bt=c.combo.reduce((a,x)=>a+x.w+x.d+.1,0),bm=c.combo.reduce((a,x)=>a+x.mul,0)*c.dm,dps=(K[2]>0?K[2]:bm/bt)+(K[0]>0?K[0]:1.2)/Math.max(3,c.sk.cd)+Math.min(BM.ULT_CAP,K[1])/22;
  return Math.round(Math.sqrt(s.atk*dps*((typeof BIMU_ADJ!=='undefined'&&BIMU_ADJ[s.id])||1)*s.dm*(1+s.cp*(s.cm-1))*s.max*(1+s.def/100))/2)}   // 승패는 (주는 피해 × 버티는 힘)으로 갈리므로 둘의 곱에 뿌리를 씌운다
/* 한 경기. A·B 는 snap. 돌려주는 값: w 이긴 쪽(0·1) · t 걸린 시간 · dec 'ko'|'time' · f 양쪽 집계 · log 사건들 [시간, 쪽, 종류, 값, 치명] */
function bimuSim(A,B,seed){const R=bimuRng(seed),log=[];
  const F=[A,B].map((s,i)=>{const c=CHARS[s.id],K=BIMU_K[s.id]||[2.5,10,0],ct=c.combo.reduce((a,x)=>a+x.w+x.d+.1,0),cm=c.combo.reduce((a,x)=>a+x.mul,0),bk=K[2]>0?K[2]*ct/cm:c.dm;return{s,c,i,K,bk,adj:(typeof BIMU_ADJ!=='undefined'&&BIMU_ADJ[s.id])||1,hp:s.max*BM.HP,max:s.max*BM.HP,qi:0,skCd:Math.max(2,c.sk.cd)*(.25+R()*.5),ci:0,at:.3+R()*.5,busy:0,dg:BM.DODGE_CD*R(),buff:0,dmg:0,heal:0,crit:0,dodge:0,ult:0,sk:0,hits:0,rev:c.pas.k==='revive'?1:0}});
  const heal=(f,n,t)=>{n=Math.min(n,f.max-f.hp);if(n<=0)return;f.hp+=n;f.heal+=n;log.push([t,f.i,'heal',Math.round(n)])};
  const strike=(f,g,mul,kind,t)=>{const P=f.c.pas,Q=g.c.pas;let graze=1;
    if(kind!=='atk'&&g.dg<=0&&g.busy<=0&&R()<BM.DODGE_P){g.dg=BM.DODGE_CD*(Q.k==='dodgeCd'?1-g.s.pv:1);g.dodge++;if(kind==='sk'){log.push([t,g.i,'dodge',0]);return}graze=BM.ULT_GRAZE;log.push([t,g.i,'graze',0])}
    const crit=R()<f.s.cp;let d=f.s.atk*f.adj*mul*f.s.dm*100/(100+g.s.def)*elemMul(f.c.elem,g.c.elem)*(crit?f.s.cm:1)*(.95+R()*.1)*graze*(f.buff>0?1+BM.BUFF:1);
    if(P.k==='lowHp'&&f.hp<f.max*.5)d*=1+f.s.pv;if(P.k==='execute'&&g.hp<g.max*.3)d*=1+f.s.pv;if(Q.k==='dr')d*=1-Math.min(.5,g.s.pv);
    d=Math.max(1,Math.round(d));g.hp-=d;f.dmg+=d;f.hits++;if(crit)f.crit++;f.qi=Math.min(100,f.qi+(kind==='atk'?BM.QI_HIT:kind==='sk'?BM.QI_SK:0));g.qi=Math.min(100,g.qi+BM.QI_TAKEN*(g.hp<g.max*BM.LOW?BM.LOW_QI:1));   // 궁지에 몰린 쪽은 맞을 때 기력이 빨리 찬다(뒤집기 한 번의 여지)
    
    log.push([t,f.i,kind,d,crit?1:0]);if(P.k==='lifesteal')heal(f,d*f.s.pv,t);
    if(g.hp<=0&&g.rev){g.rev=0;g.hp=Math.round(g.max*.3);log.push([t,g.i,'revive',g.hp])}};
  let t=0,n=0;const N=Math.round(BM.T/BM.DT);
  for(;n<N&&F[0].hp>0&&F[1].hp>0;n++){t=+(n*BM.DT).toFixed(1);
    for(const k of (n+(seed&1))%2?[1,0]:[0,1]){const f=F[k],g=F[1-k];if(f.hp<=0||g.hp<=0)break;
      f.skCd-=BM.DT;f.at-=BM.DT;f.dg-=BM.DT;if(f.buff>0)f.buff-=BM.DT;if(f.busy>0){f.busy-=BM.DT;continue}
      if(f.qi>=100){f.qi=0;f.ult++;f.busy=Math.min(1.4,f.c.ult.dur||1);f.at=f.busy+.1;log.push([t,k,'ultS',0]);strike(f,g,Math.min(BM.ULT_CAP,f.K[1]||8),'ult',t)}
      else if(f.skCd<=0){f.skCd=f.K[0]>0?f.c.sk.cd:Math.max(BM.BUFF_CD,f.c.sk.cd);f.sk++;f.busy=Math.min(.8,f.c.sk.dur||.4);f.at=f.busy+.1;
        if(f.K[0]>0)strike(f,g,f.K[0],'sk',t);else{f.buff=BM.BUFF_T;f.qi=Math.min(100,f.qi+BM.QI_SK/2);log.push([t,k,'buff',0]);heal(f,f.max*BM.HEAL,t)}}
      else if(f.at<=0){const st=f.c.combo[f.ci];f.ci=(f.ci+1)%f.c.combo.length;f.at=st.w+st.d+.1;strike(f,g,st.mul*f.bk,'atk',t)}}}
  let w,dec='ko';if(F[0].hp<=0||F[1].hp<=0)w=F[0].hp>0?0:1;else{dec='time';const r0=F[0].hp/F[0].max,r1=F[1].hp/F[1].max;w=Math.abs(r0-r1)>1e-9?(r0>r1?0:1):F[0].dmg!==F[1].dmg?(F[0].dmg>F[1].dmg?0:1):(R()<.5?0:1)}
  log.push([t,w,'end',dec==='ko'?0:1]);
  return{w,t,dec,log,f:F.map(f=>({hp:Math.max(0,Math.round(f.hp)),max:Math.round(f.max),dmg:f.dmg,heal:Math.round(f.heal),crit:f.crit,dodge:f.dodge,ult:f.ult,sk:f.sk,hits:f.hits}))}}
/* 기존 인물 관계(인연 자료)에 따른 맞대결 이름. 관계가 없으면 null. 전적으로 생기는 관계는 2단계에서 따로 둔다 */
function bimuRel(a,b){const o=bondOf(a,b);if(!o)return null;const s=o.n+' '+(o.d||'');
  const title=o.k==='sect'?'동문 간의 자존심 대결':/숙적|원수|못다 가린/.test(s)?'숙명의 대결':/사형|사매|사저|사제|스승|제자/.test(s)?'사문의 비무':/맞수|내기|승부|쌍검|쌍성|문답/.test(s)?'오랜 맞수의 대결':'인연이 닿은 두 사람';
  return{title,n:o.n,d:o.d||'',k:o.k}}
/* ── 대회 ── */
const bimuSizes=W=>BIMU_SIZES.filter(n=>Object.keys(W.own).length>=n);
const bimuRoundName=(size,r)=>{const left=size>>r;return left===2?'결승':left===4?'준결승':left+'강'};
function bimuShuffleOrder(n,seed){const R=bimuRng(seed),a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function bimuKindOk(o,ids){const k=o.kind||'normal';if(!BIMU_KIND[k])return false;if(k==='rookie')return ids.every(id=>CHARS[id].star<=(o.star||3));
  if(k==='sect')return o.sect==='rep'?new Set(ids.map(id=>CHARS[id].sk0)).size===ids.length:ids.every(id=>CHARS[id].sk0===o.sect);return true}
/* 지난 우승자 시드: 현 천하제일인을 맨 위, 지난 준우승자를 반대쪽 절반 맨 위에 둔다(둘 다 참가했을 때) → 결승 전에는 만나지 않는다 */
function bimuSeedOrder(W,c){if(!c.seeded)return;const put=(id,slot)=>{const e=c.ents.findIndex(x=>x.id===id);if(e<0)return;const at=c.order.indexOf(e);[c.order[slot],c.order[at]]=[c.order[at],c.order[slot]]};
  put(W.bimu.champ,0);const H=W.bimu.hist.find(h=>(h.kind||'normal')==='normal');if(H&&H.second!==W.bimu.champ)put(H.second,c.size/2)}
function bimuNew(W,o){const size=o.size|0,ids=(o.ids||[]).filter((id,i,a)=>W.own[id]&&a.indexOf(id)===i),kind=o.kind||'normal';if(!BIMU_SIZES.includes(size)||ids.length!==size||!bimuKindOk(o,ids)||(W.bimu.cur&&W.bimu.cur.started&&!W.bimu.cur.done))return false;
  const seed=(o.seed>>>0)||1;W.bimu.cur={name:String(o.name||'').trim().slice(0,20)||'비무대회',kind,star:kind==='rookie'?(o.star||3):0,sect:kind==='sect'?o.sect:'',seeded:o.seeded?1:0,size,seed,rv:BM.V,ents:ids.map(id=>kind==='fair'?bimuSnapFair(id):bimuSnap(W,id)),order:bimuShuffleOrder(size,seed),rounds:null,started:0,done:0,n:(W.bimu.n|0)+1};
  bimuSeedOrder(W,W.bimu.cur);W.ev.push({k:'save'});return true}
function bimuReshuffle(W,seed){const c=W.bimu.cur;if(!c||c.started)return false;c.seed=(seed>>>0)||1;c.order=bimuShuffleOrder(c.size,c.seed);bimuSeedOrder(W,c);W.ev.push({k:'save'});return true}
function bimuStart(W){const c=W.bimu.cur;if(!c||c.started)return false;c.started=1;for(const e of c.ents)bimuCh(W,e.id).t++;c.rounds=[[]];for(let i=0;i<c.size;i+=2)c.rounds[0].push({a:c.order[i],b:c.order[i+1]});W.ev.push({k:'save'});return true}
function bimuNext(W){const c=W.bimu.cur;if(!c||!c.started||c.done)return null;const r=c.rounds.length-1,m=c.rounds[r].findIndex(x=>x.w==null);return m<0?null:{r,m}}
/* 다음 경기를 치른다(결과가 곧바로 굳고 저장된다). 관전은 돌려받은 sim.log 를 차례로 보여 주기만 한다 → 새로고침해도 결과가 바뀌지 않고, 두 번 집계되지 않는다 */
function bimuPlay(W){const c=W.bimu.cur,nx=bimuNext(W);if(!nx)return null;const M=c.rounds[nx.r][nx.m],seed=bimuHash(c.seed,nx.r,nx.m),sim=bimuSim(c.ents[M.a],c.ents[M.b],seed);
  M.w=sim.w;M.t=sim.t;M.dec=sim.dec;M.hp=[sim.f[0].hp,sim.f[1].hp];M.mx=[sim.f[0].max,sim.f[1].max];M.dmg=[sim.f[0].dmg,sim.f[1].dmg];M.st=[[sim.f[0].crit,sim.f[0].dodge,sim.f[0].ult,sim.f[0].sk,sim.f[0].heal],[sim.f[1].crit,sim.f[1].dodge,sim.f[1].ult,sim.f[1].sk,sim.f[1].heal]];
  const note=bimuRecord(W,c,nx.r,M);
  const R=c.rounds[nx.r];let fin=false;
  if(R.every(x=>x.w!=null)){if(R.length===1){fin=true;bimuFinish(W)}else{const nr=[];for(let i=0;i<R.length;i+=2)nr.push({a:R[i].w?R[i].b:R[i].a,b:R[i+1].w?R[i+1].b:R[i+1].a});c.rounds.push(nr)}}
  if(fin)note.titles=note.titles.concat(bimuTitleScan(W,c.champ),bimuTitleScan(W,c.ents[c.rounds[c.rounds.length-1][0].w?c.rounds[c.rounds.length-1][0].a:c.rounds[c.rounds.length-1][0].b].id));M.nt=note;W.ev.push({k:'save'});return{r:nx.r,m:nx.m,M,sim,fin,note}}
const bimuWin=(c,M)=>M.w==null?null:M.w?M.b:M.a;
function bimuFinish(W){const c=W.bimu.cur,F=c.rounds[c.rounds.length-1][0],ch=c.ents[bimuWin(c,F)].id,se=c.ents[F.w?F.a:F.b].id,kind=c.kind||'normal';c.done=1;c.champ=ch;W.bimu.n=c.n;if(kind==='normal')W.bimu.champ=ch;   // 천하제일인은 일반 비무대회 우승자만
  const A=bimuCh(W,ch),B=bimuCh(W,se);A.c++;A.lc=c.n;bimuK(A,kind).c++;B.s++;
  W.bimu.hist.unshift({n:c.n,name:c.name,kind,size:c.size,d:c.d||'',champ:ch,second:se,rounds:c.rounds.map(R=>R.map(x=>[c.ents[x.a].id,c.ents[x.b].id,x.w])),rp:{seed:c.seed,rv:c.rv,ents:c.ents}});
  W.bimu.hist.forEach((h,i)=>{if(i>=BM.REPLAY_KEEP)delete h.rp});if(W.bimu.hist.length>BM.HIST)W.bimu.hist.length=BM.HIST}
function bimuQuit(W){if(!W.bimu.cur)return false;W.bimu.cur=null;W.ev.push({k:'save'});return true}   // 포기·닫기: 끝나지 않은 대회는 우승 기록에 남지 않는다
/* 지난 경기를 다시 본다(씨앗과 찍어 둔 능력치로 똑같이 되살린다) */
function bimuReplay(W,r,m){const c=W.bimu.cur;if(!c||c.rv!==BM.V||!c.rounds||!c.rounds[r]||!c.rounds[r][m]||c.rounds[r][m].w==null)return null;const M=c.rounds[r][m];return bimuSim(c.ents[M.a],c.ents[M.b],bimuHash(c.seed,r,m))}
function bimuReplayHist(W,hi,r,m){const H=W.bimu.hist[hi];if(!H||!H.rp||H.rp.rv!==BM.V||!H.rounds[r]||!H.rounds[r][m])return null;const x=H.rounds[r][m],E=H.rp.ents,a=E.find(e=>e.id===x[0]),b=E.find(e=>e.id===x[1]);return a&&b?bimuSim(a,b,bimuHash(H.rp.seed,r,m)):null}
/* 참가자 자동 고르기: 'top' 전투력 높은 순 · 'rand' 무작위 */
function bimuPool(W,o){o=o||{};const k=o.kind||'normal';let ids=Object.keys(W.own).filter(id=>CHARS[id]);if(k==='rookie')ids=ids.filter(id=>CHARS[id].star<=(o.star||3));
  if(k==='sect'){if(o.sect==='rep'){const best={};for(const id of ids){const p=bimuPower(bimuSnap(W,id)),sk=CHARS[id].sk0;if(!best[sk]||p>best[sk][1])best[sk]=[id,p]}ids=Object.values(best).map(x=>x[0])}else ids=ids.filter(id=>CHARS[id].sk0===o.sect)}return ids}
function bimuPick(W,size,how,seed,o){const ids=bimuPool(W,o),fair=o&&o.kind==='fair';if(ids.length<size)return[];
  if(how==='rand'){const od=bimuShuffleOrder(ids.length,(seed>>>0)||1);return od.slice(0,size).map(i=>ids[i])}
  return ids.map(id=>[id,bimuPower(fair?bimuSnapFair(id):bimuSnap(W,id))]).sort((x,y)=>y[1]-x[1]).slice(0,size).map(x=>x[0])}

/* ───── 전적 · 비무로 생기는 관계 · 칭호 (2단계) ─────
   W.bimu.rec = { ch:{인물:{g 경기 · w 승 · t 참가 대회 · c 우승 · s 준우승 · sf 준결승 진출 · st 지금 연승 · mx 최다 연승 · up 전투력이 더 높은 상대를 이긴 횟수 · last 최근 승패 · lc 마지막 우승 대회 · k:{종류:{g,w,c}}}},
                   vs:{"가|나"(이름순):{g · w:[가 승, 나 승] · f 결승에서 만난 횟수 · fw:[결승 승] · s 연속(+면 가, -면 나) · last 최근 이긴 쪽}},
                   ev:[영구 사건: 설욕 성공 등], ti:{인물:{칭호:얻은 대회}}, rep:{인물:대표 칭호} }
   기존 세계관의 인물 관계(BOND)는 따로이며 전적으로 바뀌지 않는다. 형성 조건은 BM_REL 에 모아 둔다 */
const BM_REL={rival:{g:5,lo:.4,hi:.6},nemesis:{g:5,rate:.8},old:{g:10},final:{f:3},grudge:{streak:3}};
const BM_RANK_MIN=10;   // 승률 순위에 오르려면 이만큼은 싸워야 한다
const bimuK=(C,kind)=>C.k[kind]||(C.k[kind]={g:0,w:0,c:0});
function bimuCh(W,id){const R=W.bimu.rec;return R.ch[id]||(R.ch[id]={g:0,w:0,t:0,c:0,s:0,sf:0,st:0,mx:0,up:0,last:[],lc:0,k:{}})}
const bimuVsKey=(a,b)=>a<b?a+'|'+b:b+'|'+a;
function bimuVs(W,a,b,make){const R=W.bimu.rec,k=bimuVsKey(a,b);return R.vs[k]||(make?(R.vs[k]={g:0,w:[0,0],f:0,fw:[0,0],s:0,last:[]}):null)}
/* a 쪽에서 본 상대 전적 */
function bimuH2H(W,a,b){const v=bimuVs(W,a,b);if(!v)return{g:0,w:0,l:0,f:0,fw:0,fl:0,streak:0,last:[]};const i=a<b?0:1;return{g:v.g,w:v.w[i],l:v.w[1-i],f:v.f,fw:v.fw[i],fl:v.fw[1-i],streak:i?-v.s:v.s,last:v.last.map(x=>x===i?1:0)}}
function bimuRecMatch(W,kind,wi,lo,o){o=o||{};const A=bimuCh(W,wi),B=bimuCh(W,lo),v=bimuVs(W,wi,lo,1),i=wi<lo?0:1,note={broke:B.st>=3?B.st:0,revenge:0,titles:[]};
  const lost=i?v.s:-v.s;if(lost>=BM_REL.grudge.streak){note.revenge=lost;W.bimu.rec.ev.unshift({k:'revenge',a:wi,b:lo,n:o.n|0,x:lost});if(W.bimu.rec.ev.length>60)W.bimu.rec.ev.length=60;A.rv=(A.rv|0)+1}
  A.g++;A.w++;A.st++;A.mx=Math.max(A.mx,A.st);A.last.unshift(1);if(o.up)A.up++;B.g++;B.st=0;B.last.unshift(0);if(A.last.length>10)A.last.length=10;if(B.last.length>10)B.last.length=10;
  const ka=bimuK(A,kind),kb=bimuK(B,kind);ka.g++;ka.w++;kb.g++;
  v.g++;v.w[i]++;v.s=i?(v.s<0?v.s-1:-1):(v.s>0?v.s+1:1);v.last.unshift(i);if(v.last.length>5)v.last.length=5;if(o.fin){v.f++;v.fw[i]++}
  return note}
function bimuRecord(W,c,r,M){const wi=c.ents[M.w?M.b:M.a],lo=c.ents[M.w?M.a:M.b],left=c.size>>r,note=bimuRecMatch(W,c.kind||'normal',wi.id,lo.id,{fin:left===2,up:bimuPower(wi)<bimuPower(lo),n:c.n});
  if(left===4){bimuCh(W,wi.id).sf++;bimuCh(W,lo.id).sf++}note.titles=bimuTitleScan(W,wi.id).concat(bimuTitleScan(W,lo.id));return note}
/* 전적으로 생기는 관계(a 쪽에서 본 것). 전적이 바뀌면 따라 바뀐다 */
function bimuDyn(W,a,b){const h=bimuH2H(W,a,b),o=[];if(!h.g)return o;const rate=h.w/h.g;
  if(h.g>=BM_REL.old.g)o.push({k:'old',n:'오랜 맞수'});if(h.g>=BM_REL.rival.g&&rate>=BM_REL.rival.lo&&rate<=BM_REL.rival.hi)o.push({k:'rival',n:'호적수'});
  if(h.g>=BM_REL.nemesis.g&&rate<=1-BM_REL.nemesis.rate)o.push({k:'nemesis',n:'천적'});if(h.g>=BM_REL.nemesis.g&&rate>=BM_REL.nemesis.rate)o.push({k:'prey',n:'강한 상대'});
  if(h.f>=BM_REL.final.f)o.push({k:'final',n:'결승의 맞수'});if(-h.streak>=BM_REL.grudge.streak)o.push({k:'grudge',n:'설욕의 대상'});return o}
/* 한 인물의 전적으로 생긴 관계 모두 */
function bimuDynAll(W,id){const o=[];for(const k in W.bimu.rec.vs){const p=k.split('|');if(p[0]!==id&&p[1]!==id)continue;const b=p[0]===id?p[1]:p[0];if(!CHARS[b])continue;const d=bimuDyn(W,id,b);if(d.length)o.push({id:b,d,h:bimuH2H(W,id,b)})}return o.sort((x,y)=>y.h.g-x.h.g)}
/* 칭호. on = 지금 조건을 채우고 있는가 · keep = 한 번 얻으면 남는 칭호(아니면 조건이 깨지면 내려놓되 얻었던 기록은 ti 에 남는다) */
const BM_TITLE=[['champ','천하제일인',0,(W,id,C)=>W.bimu.champ===id],['lord','무림맹주',1,(W,id,C)=>bimuK(C,'normal').c>=5],['master','절대고수',1,(W,id,C)=>bimuK(C,'normal').c>=10],['apex','만인지상',1,(W,id,C)=>bimuK(C,'normal').c>=20],
  ['vet','백전노장',1,(W,id,C)=>C.g>=100],['hundred','백전백승',1,(W,id,C)=>C.w>=100],['unbeaten','불패신화',1,(W,id,C)=>C.mx>=20],['uncrowned','무관의 제왕',0,(W,id,C)=>C.c===0&&C.s>=3],
  ['giant','강자사냥꾼',1,(W,id,C)=>C.up>=10],['rising','무림신성',1,(W,id,C)=>bimuK(C,'rookie').c>=1],['grand','일대종사',1,(W,id,C)=>bimuK(C,'fair').c>=5],['revenge','설욕의 검',1,(W,id,C)=>(C.rv|0)>=1],['sect','문파의 영광',1,(W,id,C)=>bimuK(C,'sect').c>=1]];
function bimuTitles(W,id){const C=bimuCh(W,id),T=W.bimu.rec.ti[id]||{};return BM_TITLE.filter(t=>t[3](W,id,C)||T[t[0]]).map(t=>({k:t[0],n:t[1],keep:t[2],on:!!(t[2]?T[t[0]]||t[3](W,id,C):t[3](W,id,C)),got:T[t[0]]||0}))}
function bimuTitleScan(W,id){const C=bimuCh(W,id),R=W.bimu.rec,T=R.ti[id]||(R.ti[id]={}),o=[];for(const t of BM_TITLE)if(!T[t[0]]&&t[3](W,id,C)){T[t[0]]=W.bimu.n||(W.bimu.cur&&W.bimu.cur.n)||1;o.push({id,k:t[0],n:t[1]})}return o}
function bimuRep(W,id){const L=bimuTitles(W,id).filter(t=>t.on),r=W.bimu.rec.rep[id];return(L.find(t=>t.k===r)||L[0]||{n:''}).n}
function bimuSetRep(W,id,k){if(!bimuTitles(W,id).some(t=>t.k===k&&t.on))return false;W.bimu.rec.rep[id]=k;W.ev.push({k:'save'});return true}
/* 명예의 전당 순위. kind '' = 전체 */
function bimuRanks(W,kind){const L=Object.keys(W.bimu.rec.ch).filter(id=>CHARS[id]).map(id=>{const C=W.bimu.rec.ch[id],K=kind?bimuK(C,kind):C;return{id,g:K.g,w:K.w,c:K.c,mx:C.mx,up:C.up,rate:K.g?K.w/K.g:0}}),top=(f,ok)=>L.filter(x=>f(x)>0&&(!ok||ok(x))).sort((x,y)=>f(y)-f(x)||y.g-x.g).slice(0,5);
  const pairs=Object.keys(W.bimu.rec.vs).map(k=>{const p=k.split('|'),v=W.bimu.rec.vs[k];return{a:p[0],b:p[1],g:v.g,w:v.w}}).filter(x=>CHARS[x.a]&&CHARS[x.b]).sort((x,y)=>y.g-x.g).slice(0,5);
  return{champs:top(x=>x.c),rate:top(x=>x.rate,x=>x.g>=BM_RANK_MIN),games:top(x=>x.g),streak:kind?[]:top(x=>x.mx),upset:kind?[]:top(x=>x.up),pairs:kind?[]:pairs}}
/* 1단계 때 치른 대회(전적 항목이 없던 저장)를 거슬러 전적을 만든다 */
function bimuBackfill(W){const B=W.bimu;if(B.rec)return;B.rec={ch:{},vs:{},ev:[],ti:{},rep:{}};for(const H of B.hist.slice().reverse()){const kind=H.kind||'normal',ids=new Set();H.rounds.forEach((R,r)=>R.forEach(x=>{ids.add(x[0]);ids.add(x[1]);const left=H.size>>r,wi=x[2]?x[1]:x[0],lo=x[2]?x[0]:x[1];bimuRecMatch(W,kind,wi,lo,{fin:left===2,n:H.n});if(left===4){bimuCh(W,wi).sf++;bimuCh(W,lo).sf++}}));
    for(const id of ids)bimuCh(W,id).t++;const A=bimuCh(W,H.champ);A.c++;A.lc=H.n;bimuK(A,kind).c++;bimuCh(W,H.second).s++}
  for(const id in B.rec.ch)bimuTitleScan(W,id)}

/* ───── 승자 예측: 경기 전에 이길 쪽을 찍는다. 걸리는 것은 없고 적중 기록만 남는다(W.bimu.pred = {n 찍은 횟수 · hit 맞힌 횟수 · st 지금 연속 적중 · mx 최다 연속}) ───── */
function bimuPredict(W,M,side){if(!M||M.w==null||M.pk||!(side===0||side===1))return null;const P=W.bimu.pred,hit=M.w===side;M.pk={s:side,h:hit?1:0};P.n++;if(hit){P.hit++;P.st++;P.mx=Math.max(P.mx,P.st)}else P.st=0;W.ev.push({k:'save'});return hit}
