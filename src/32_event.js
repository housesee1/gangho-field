/* ───── 신규 공개와 같이 켜지는 것들: 문파 숙련·문파 시련 · 인물 시험장 · 공개 기념 7일 임무 ─────
   전부 eventOn()(= 신규 ★5가 공개됨)일 때만 열린다. 수치는 추정. 사용자와 정한 것: 문파 숙련 단계마다 그 문파 인물의 최종 피해 +3%(SM_DM), 3·5단계에 문파 특기.
   문파 특기는 치명타를 조건으로 쓰지 않는다(신병을 들면 늘 치명타라서). ★5 개인 능력과 겹치는 특기(공동·사도련·당가)는 그대로 더해진다(사용자: 중첩으로). */
function eventOn(){return pickupOn()}
const SM_MAX=5,SM_COST=5,SM_DMG=[0,.03,.06,.12,.15,.25];   // 숙련 단계별 최종 피해. 오래 걸리는 것이라 3·5단계에서 크게 뛴다(사용자)
/* 문파 특기는 1단계부터 열려 단계마다 자란다. SMV = 단계별 세기(0단계는 0), 3·5단계에는 따로 붙는 효과가 있다(SM_X) */
const pct=v=>Math.round(v*1000)/10+'%';
const SMV={hua:[0,.1,.2,.4,.5,.8],jong:[0,.5,.8,1.4,1.7,2.6],wudang:[0,.1,.2,.4,.5,.8],shaolin:[0,.1,.15,.3,.35,.5],emei:[0,.1,.2,.4,.5,.8],kunlun:[0,.08,.12,.2,.24,.35],
  cheongseong:[0,3,5,8,10,15],jeomchang:[0,.05,.08,.15,.18,.3],gongdong:[0,.02,.03,.05,.06,.08],demon:[0,.033,.036,.045,.048,.06],blood:[0,.01,.015,.03,.035,.05],
  sado:[0,.04,.07,.14,.17,.28],ice:[0,.1,.2,.4,.5,.8],beggar:[0,.015,.02,.04,.045,.06],tang:[0,.05,.08,.14,.17,.25]},GD_CAP=[0,.1,.15,.3,.35,.45];
const SM_ROW={hua:v=>'매화난만 피해 +'+pct(v),jong:v=>'성흔 — 마무리 일격이 별 표식을 남기고(4초) 기술이 맞으면 터진다(피해 '+v+')',wudang:v=>'이유제강 피해 +'+pct(v),shaolin:v=>'경직이 '+pct(v)+' 빨리 찬다',
  emei:v=>'항마 피해 +'+pct(v),kunlun:v=>'순풍 — 회피 직후 공격 속도 +'+pct(v),cheongseong:v=>'연환 — 같은 적을 연달아 때리면 한 번마다 +2% (최대 +'+v*2+'%)',jeomchang:v=>'꿰뚫는 일격이 적 방어의 '+pct(v)+'를 무시',
  gongdong:(v,l)=>'파쇄 — 강타가 적의 방어를 '+pct(v)+'씩 깎는다 (최대 '+pct(GD_CAP[l])+')',demon:v=>'마기 하나마다 피해 +'+pct(v)+' (원래 +3%)',blood:v=>'혈식 — 출혈 중인 적을 때리면 피해의 '+pct(v)+' 회복',
  sado:v=>'암습 — 적의 등 뒤에서 때리면 피해 +'+pct(v),ice:v=>'쇄빙 피해 +'+pct(v),beggar:v=>'난전 — 가까운 적 하나마다 받는 피해 -'+pct(v)+' (다섯까지)',tang:v=>'전독 — 기본 공격이 독을 건다(세기 '+pct(v)+')'};
const SM_X={hua:['매화흔이 한 번에 2개씩 쌓인다',''],jong:['','성흔이 터질 때 기 +5'],wudang:['균형이 무너진 상태가 2초 더 간다','이유제강이 터지면 3초 동안 팀이 받는 피해 -20%'],shaolin:['경직 기절이 2초로','경직으로 기절한 적에게 팀 전체 피해 +20%'],
  emei:['불광이 8초 간다','항마가 터지면 팀 전원 체력 5% 회복'],kunlun:['순풍이 4초 간다','간발 회피면 기술 재사용 -1.5초'],cheongseong:['',''],jeomchang:['','꿰뚫는 일격으로 연계를 터뜨리면 기 +8'],gongdong:['',''],
  demon:['','마기가 가득 찬 동안 입힌 피해의 4%를 빨아들인다'],blood:['',''],sado:['',''],ice:['얼리는 시간 +0.5초','얼리는 시간 +1초'],beggar:['',''],tang:['','모든 독 피해 +40%']};
function smRow(sk,l){return SM_ROW[sk](SMV[sk][l],l)+(l>=3&&SM_X[sk][0]?' · '+SM_X[sk][0]:'')+(l>=5&&SM_X[sk][1]?' · '+SM_X[sk][1]:'')}
function smv(W,sk){return SMV[sk][smLv(W,sk)]}
function smvT(W,sk){return SMV[sk][smT(W,sk)]}
function smOf(W,sk){return W.sect[sk]||(W.sect[sk]={lv:0,seal:0})}
function smLv(W,sk){const s=W.sect&&W.sect[sk];return s?s.lv|0:0}
function smT(W,sk){return W.party.some(m=>!m.dead&&m.c.sk0===sk)?smLv(W,sk):0}                 // 편성에 그 문파 사람이 있을 때의 단계(팀에 걸리는 효과용)
function sectUp(W,sk){const s=smOf(W,sk);if(!eventOn()||!SECT[sk]||s.lv>=SM_MAX||s.seal<SM_COST)return false;s.seal-=SM_COST;s.lv++;W.ev.push({k:'save'});return true}
/* 피해에 곱하는 값(hurtFoe) · 맞힌 뒤의 효과(hurtFoe 끝) */
function smMul(W,M,f,o,src){const sk=M.c.sk0,S=smLv(W,sk),p=W.pl;let k=(1+SM_DMG[S])*(1+REALM_DMG*(W.realm|0))*(W.run&&W.run.sect?1+.25*W.run.sn:1);
  if(S>=1){if(sk==='sado'&&(p.x-f.x)*f.dx+(p.y-f.y)*f.dy<-.2*hyp(p.x-f.x,p.y-f.y))k*=1+SMV.sado[S];
    if(sk==='cheongseong'&&src==='atk'&&!o.echo){if(f.chId===M.id)f.chN=Math.min(SMV.cheongseong[S],(f.chN||0)+1);else{f.chId=M.id;f.chN=0}k*=1+.02*f.chN}
    if(sk==='demon')k*=(1+SMV.demon[S]*Math.floor(M.maki))/(1+.03*Math.floor(M.maki))}
  if(f.grogT>0&&smT(W,'shaolin')>=5)k*=1.2;return k}
function smHit(W,M,f,o,src,dmg){if(o.echo||o.wp)return;const sk=M.c.sk0,S=smLv(W,sk);if(S<1)return;
  if(sk==='jong'){if(o.fin&&src==='atk')f.starT=4;else if(src==='sk'&&f.starT>0&&!f.dead){f.starT=0;burst(W,f,M,'성흔',SMV.jong[S],'#8fb8ff');if(S>=5)M.qi=Math.min(100,M.qi+5)}}
  if(sk==='gongdong'&&o.heavy){const cap=GD_CAP[S],cur=f.ddnT>0?f.ddn:0;if(cur<cap){f.ddn=Math.min(cap,cur+SMV.gongdong[S]);f.ddnT=Math.max(f.ddnT,5)}}
  if(sk==='blood'&&f.bldT>0)healM(W,M,dmg*SMV.blood[S],true);
  if(sk==='tang'&&src==='atk'&&!o.psn){f.psnD=Math.max(f.psnT>0?f.psnD:0,M.atk*M.c.dm*M.dmB*SMV.tang[S]*dotMul(M)*(S>=5?1.4:1));f.psnT=Math.max(f.psnT,3)}
  if(sk==='demon'&&S>=5&&M.maki>=5)healM(W,M,dmg*.04,true)}
/* ── 문파 시련: 방 둘 + 그 문파 사범. 편성에 그 문파 사람 하나마다 피해 +25%, 하나도 없으면 받는 피해 +30% ── */
const SECT_LV=30,SABEOM={
  sword:[{k:'dash',w:.42,len:210,wid:18,spd:400,mul:1.5,rec:.6,cd:.9,far:40},{k:'arc',w:.4,w2:.22,reps:3,r:46,a:2.4,mul:1.1,rec:.6,cd:.9,fanN:5,fanSpd:110,near:60},{k:'shot',w:.5,n:7,fan:.16,spd:180,mul:.8,rec:.6,cd:1.0,far:44},{k:'ring',w:.5,n:22,spd:88,mul:.8,rec:.5,cd:1.0}],
  gaunt:[{k:'slam',w:.8,r:60,mul:1.7,rec:.8,cd:.9,ring:16,rspd:84,near:70},{k:'leap',w:.8,r:58,mul:1.7,rec:.8,cd:1.0,ring:18,rspd:86,far:40},{k:'arc',w:.5,w2:.3,reps:3,r:48,a:2.8,mul:1.2,rec:.7,cd:.9,near:60},{k:'dash',w:.6,len:170,wid:22,spd:320,mul:1.6,rec:.8,cd:1.0,far:50}],
  blade:[{k:'dash',w:.45,len:220,wid:22,spd:400,mul:1.6,rec:.6,cd:.8,far:40},{k:'arc',w:.4,w2:.2,reps:4,r:48,a:2.5,mul:1.1,rec:.7,cd:.8,near:60},{k:'leap',w:.65,r:56,mul:1.7,rec:.7,cd:.9,ring:16,rspd:96,far:44},{k:'shot',w:.45,n:7,fan:.2,spd:190,mul:.8,rec:.5,cd:.9,far:50}],
  dart:[{k:'shot',w:.45,n:11,fan:.14,spd:190,mul:.8,rec:.5,cd:.8,far:40},{k:'spiral',w:.45,dur:2.8,arms:5,rate:.12,spd:82,mul:.8,rec:.8,cd:1.0},{k:'ring',w:.5,n:26,spd:86,mul:.8,rec:.5,cd:.9},{k:'leap',w:.7,r:50,mul:1.5,rec:.7,cd:1.0,ring:18,rspd:80,far:50}],
  staff:[{k:'slam',w:.75,r:62,mul:1.7,rec:.8,cd:.9,ring:18,rspd:88,near:72},{k:'arc',w:.45,w2:.25,reps:4,r:52,a:2.8,mul:1.1,rec:.7,cd:.9,near:64},{k:'dash',w:.55,len:190,wid:22,spd:340,mul:1.6,rec:.7,cd:.9,far:44},{k:'leap',w:.75,r:58,mul:1.7,rec:.8,cd:1.0,ring:20,rspd:90,far:44}]};
for(const sk in SECT){const S=SECT[sk],c4=CHARS[sk+'4'],far=S.wt==='dart';
  ENEMY['sb_'+sk]=Object.assign({xp:900,n:S.n+' 사범',art:c4?c4.art:S.art+'M',elem:S.elem,boss:1,hp:6400,atk:66,def:32,spd:60,r:9,sight:220,range:far?100:44,armor:1,rage:{say:S.n+' 사범이 진심을 낸다!',add:[]},pats:SABEOM[S.wt].map(p=>Object.assign({col:S.c},p))},far?{keep:60}:{});
  ROOMS['Z_'+sk]={name:S.n+' 연무장',floor:'s',big:1,obs:[['statue',3,3],['statue',13,3],['lantern',3,13],['lantern',13,13],['banner',6,3],['banner',10,3]],waves:[[['sb_'+sk,8,5]]]}}
function startSect(W,sk){if(!SECT[sk]||!eventOn())return false;const a=TOWER_ROOMS.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(W.rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  W.run={rooms:[a[0],a[1],'Z_'+sk],i:0,sect:sk,lv:SECT_LV,sn:W.party.filter(m=>m.c.sk0===sk).length};W.stats=newStats();W.loot={};W.drop=null;healAll(W);enterMap(W,roomMap(W.run.rooms[0],0,3,SECT_LV));return true}
const SEAL_DAY=5;   // 인장은 문파마다 하루 한 번, 하루에 다섯 문파까지(처음 깰 때의 인장은 따로) — 다섯 문파를 11일에 5단계까지(사용자)
function sealLeft(W){return SEAL_DAY-Object.keys(W.daily.st||{}).length}
function sectLoot(W){const sk=W.run.sect,S=SECT[sk],s=smOf(W,sk),first=!s.first,D=W.daily.st||(W.daily.st={});W.first=first;W.drop=null;festAdd(W,'sect');
  if(first){s.first=1;s.seal+=3;W.sealGot=3;const k=Object.keys(WEAPON).find(k=>WEAPON[k].tier===2&&WEAPON[k].sect===S.n),o={tix:10};if(k&&!W.arms[k]){W.arms[k]={k,plus:0};W.drop=k}else{o.steel=10;o['f_'+S.elem]=10}loot(W,o)}
  else if(!D[sk]&&Object.keys(D).length<SEAL_DAY){D[sk]=1;s.seal+=2;W.sealGot=2;loot(W,{insight:3})}else{W.sealGot=0;loot(W,{ore:4,steel:2})}W.ev.push({k:'save'})}
/* ── 인물 시험장: 신규 인물을 Lv.30으로 빌려 혼자 방 하나 + 작은 우두머리. 처음 깨면 초빙패. 시험장 안에서는 경험치·재료·저장 없음 ── */
const TRIAL_LV=30,TRIAL_TIX=3;
function startTrial(W,id){if(!eventOn()||!(NEW_IDS.includes(id)||(typeof NEW3_IDS!=='undefined'&&NEW3_IDS.includes(id)))||W.run||W.map.room||W.tr0)return false;W.tr0={team:W.team.slice(),real:W.own[id]||null,id,won:0};W.own[id]=mkMember(id,{lv:TRIAL_LV});setTeam(W,[id]);
  W.run={rooms:[TOWER_ROOMS[0],'B_henan'],i:0,trial:id,lv:TRIAL_LV-4};W.stats=newStats();W.loot={};W.drop=null;healAll(W);enterMap(W,roomMap(W.run.rooms[0],0,2,W.run.lv));return true}
function endTrial(W){const t=W.tr0;if(!t)return 0;W.tr0=null;if(t.real)W.own[t.id]=t.real;else delete W.own[t.id];setTeam(W,t.team.filter(i=>W.own[i]));let n=0;
  if(t.won&&!W.trial[t.id]){W.trial[t.id]=1;W.tix+=TRIAL_TIX;n=TRIAL_TIX;festAdd(W,'trial')}W.ev.push({k:'save'});return n}
/* ── 공개 기념 7일 임무: 공개 뒤 처음 접속한 날부터 하루에 하나씩 열린다(놓친 날 것도 나중에 할 수 있다) ── */
const FEST=[['trial',3,'시험장에서 신규 인물 3명 써 보기',{tix:10}],['pick',10,'픽업 초빙 10번',{tix:10}],['run',3,'던전 3번 깨기',{tix:10}],['joint',3,'합동기 3번 쓰기',{tix:10}],['tower',5,'무극천 5층 오르기',{tix:15}],['sect',1,'문파 시련 1곳 깨기',{tix:15}],['all',6,'앞의 여섯 임무 모두 끝내기',{pick:1}]];
function festTick(W,day){if(!eventOn())return;if(!W.fest.d0)W.fest.d0=day;W.fest.day=Math.max(W.fest.day||0,Math.min(7,day-W.fest.d0+1))}
function festAdd(W,k,n){if(!eventOn()||!W.fest||!W.fest.d0)return;W.fest.c[k]=(W.fest.c[k]||0)+(n||1)}
function festCur(W,i){const q=FEST[i];return q[0]==='all'?[0,1,2,3,4,5].filter(j=>W.fest.got[j]).length:Math.min(q[1],W.fest.c[q[0]]||0)}
function festReady(W){return eventOn()&&FEST.some((q,i)=>!W.fest.got[i]&&i+1<=(W.fest.day||0)&&festCur(W,i)>=q[1])}
function claimFest(W,i){const q=FEST[i];if(!q||!eventOn()||W.fest.got[i]||i+1>(W.fest.day||0)||festCur(W,i)<q[1])return false;W.fest.got[i]=1;if(q[3].tix)W.tix+=q[3].tix;if(q[3].pick)W.pick+=q[3].pick;W.ev.push({k:'save'});return true}

/* ── 경지: 여러 갈래(무극천·던전·신병·문파 숙련)를 하나로 묶는 큰 목표. 조건을 모두 채우면 올리고 초빙패와 최종 피해를 받는다 ──
   층수 기준: 보통 친구들에게 50층이 "정말 잘 간 것"이라 화경 50 · 현경 55 · 생사경 60 */
const REALM=[['삼류',5,10],['이류',10,15],['일류',20,20],['절정',30,30],['초절정',40,40],['화경',50,60],['현경',55,80],['생사경',60,120]];
const REALM_DMG=.05;   // 경지 하나마다 편성 전원 최종 피해 +5%(현경 +35%, 생사경 +40%) — 올리는 재미를 위해(사용자 결정 12/4. 처음에는 능력치 없이 초빙패만이었다)
const REALM_COL=['#b8b8b8','#b8d8a0','#8ac8f0','#c0a0f0','#f0c040','#ff9a5a','#ff6a8a','#aef0ff'];
const FINAL_LIVE=false;                                                               // 최종 보스(회주)가 나오면 true 로. 그 전에는 생사경에 오를 수 없다
function realmNeed(W,i){const n=REG_ORDER.length,c=Object.keys(W.cleared||{}).length,hd=Object.keys(W.clearedH||{}).length,sb=Object.keys(W.tomb||{}).length,sm=l=>Object.keys(W.sect||{}).some(k=>smLv(W,k)>=l)?1:0,
  a=[['무극천 '+REALM[i][1]+'층',W.tower.best,REALM[i][1]]];
  if(i===1)a.push(['던전을 깬 지방 3곳',c,Math.min(3,n)]);if(i===2)a.push(['모든 지방의 던전',c,n]);if(i===3)a.push(['상급 던전 '+Math.ceil(n/2)+'곳',hd,Math.ceil(n/2)]);if(i>=4)a.push(['모든 지방의 상급 던전',hd,n]);
  if(i>=5)a.push(['신병 '+[3,7,10][i-5]+'개',sb,[3,7,10][i-5]]);
  if(i>=4){const l=[3,4,5,5][i-4];a.push(['문파 숙련 '+l+'단계(한 곳)',sm(l),1])}        // 문파 수가 아니라 단계로 — 수로 하면 다섯 문파가 같이 올라 한꺼번에 뛴다(사용자 지적 12/4)
  if(i===7)a.push(['최종 보스 회주 쓰러뜨리기'+(FINAL_LIVE?'':' (아직 열리지 않음)'),W.fin?1:0,1]);
  return a.map(x=>[x[0],Math.min(x[1],x[2]),x[2]])}
const realmLv=W=>W.realm|0;                                                           // 지금 경지(0=아직 없음, 1=삼류 …)
const realmName=l=>l>0?REALM[l-1][0]:'';
function realmReady(W){const l=realmLv(W);return l<REALM.length&&realmNeed(W,l).every(x=>x[1]>=x[2])}
function realmUp(W){if(!realmReady(W))return 0;const t=REALM[W.realm|0][2];W.realm=(W.realm|0)+1;W.tix+=t;W.ev.push({k:'save'});return t}

/* ── 합동 토벌: 친구들과 한 주 동안 같은 우두머리를 때려 입힌 피해로 겨루고, 피해를 모두 더해 목표를 넘긴다 (12/4) ──
   한 판 RAID_SEC초, 우두머리는 쓰러지지 않는다(체력 RAID_HP). 하루 RAID_TRY번, 그날 최고점만 쳐서 이레를 더한 것이 주간 점수.
   우두머리는 주마다 돌아가며 나오고 레벨은 편성 최고 레벨에 맞춘다(레벨 차 감소 없음). 기존 「주간 토벌 · 검귀」와는 별개다.
   순위·합계는 화면 쪽이 서버(rank/<uid> 의 rd·rdk)에서 읽어 넘겨준다 */
const RAID_SEC=120,RAID_TRY=3,RAID_HP=1e12,RAID_BOSS=[['b_guangxi','B_guangxi'],['g3','G_3'],['b_yunnan','B_yunnan'],['g6','G_6'],['b_sichuan','B_sichuan'],['g10','G_10'],['g2','G_2'],['g8','G_8']];
const RAID_ME=[[2e5,5],[1e6,5],[3e6,10],[8e6,10],[2e7,15]];   // 자동 조작 측정(한 판): Lv.20 맨몸 17~34만 · Lv.40 맨몸 30~58만 · 다 키움 680~910만. 수치는 추정            // 내 주간 점수 → 초빙패
const RAID_ALL=[[5e6,10],[2e7,15],[5e7,20]];                               // 모두의 합계 → 참가자 전원 초빙패
const RAID_RANK=[30,20,10];                                                           // 지난주 1~3등(다음 주에 받는다)
const raidFmt=n=>n>=1e8?(n/1e8).toFixed(2)+'억':n>=1e4?(n/1e4).toFixed(n<1e6?1:0)+'만':String(Math.round(n));
const raidIdx=k=>{const t=Date.parse(k+'T00:00:00Z');return isNaN(t)?0:Math.round(t/6048e5)};
const raidBoss=k=>RAID_BOSS[raidIdx(k)%RAID_BOSS.length];
function raidTick(W){if(!W.week.k||W.raid.k===W.week.k)return;const o=W.raid,ps=o.k?Object.values(o.d||{}).reduce((a,b)=>a+b,0):0;W.raid={k:W.week.k,d:{},td:0,tn:0,got:{},gg:{},rg:o.rg||0,pk:ps>0?o.k:o.pk||'',ps:ps>0?ps:o.ps||0}}   // 지난주 점수(pk·ps)는 순위 보상용으로 남긴다
const raidPrev=W=>{const lw=prevWeek(W.week.k);return lw&&W.raid.pk===lw?W.raid.ps:0};
const raidScore=W=>W.raid.k===W.week.k?Object.values(W.raid.d).reduce((a,b)=>a+b,0):0;
const raidLeft=(W,day)=>RAID_TRY-(W.raid.k===W.week.k&&W.raid.td===day?W.raid.tn:0);
const raidOpen=W=>Object.keys(W.cleared||{}).length>0;
function startRaid(W,day){if(W.run||W.map.room||W.tr0||!W.week.k||!raidOpen(W))return false;raidTick(W);if(raidLeft(W,day)<=0)return false;const R=W.raid,B=raidBoss(W.week.k);
  if(R.td!==day){R.td=day;R.tn=0}R.tn++;W.run={raid:1,day,t:0,sc:0};W.stats=newStats();W.loot={};W.drop=null;healAll(W);
  const m=roomMap(B[1],0,1,Math.max(1,...W.party.map(M=>M.lv)));m.raid=1;m.name='합동 토벌 · '+ENEMY[B[0]].n;enterMap(W,m);W.ev.push({k:'save'});return true}
function raidStep(W,dt){const R=W.run;if(!R||!R.raid||R.end)return;const f=W.foes.find(x=>x.e.boss&&!x.dead);
  if(f){if(!f.rd){f.rd=1;f.max=f.hp=RAID_HP}R.sc=Math.max(R.sc,RAID_HP-f.hp)}
  if(W.over)return raidEnd(W);if(W.locked&&f){R.t+=dt;if(R.t>=RAID_SEC){raidEnd(W);W.foes=[];W.shots=[];W.zones=[];W.later=[];W.locked=false;W.done=true;W.result=true;W.ev.push({k:'result'})}}}
function raidEnd(W){const R=W.run,D=W.raid,sc=Math.round(R.sc);R.end=1;W.raidLast=sc;W.raidNew=sc>(D.d[R.day]||0);if(W.raidNew)D.d[R.day]=sc;W.ev.push({k:'save'})}
const raidMeReady=W=>RAID_ME.filter((t,i)=>!W.raid.got[i]&&raidScore(W)>=t[0]).length;
function claimRaidMe(W){let n=0;RAID_ME.forEach((t,i)=>{if(!W.raid.got[i]&&raidScore(W)>=t[0]){W.raid.got[i]=1;n+=t[1]}});if(n){W.tix+=n;W.ev.push({k:'save'})}return n}
function claimRaidAll(W,total){let n=0;if(raidScore(W)<=0)return 0;RAID_ALL.forEach((t,i)=>{if(!W.raid.gg[i]&&total>=t[0]){W.raid.gg[i]=1;n+=t[1]}});if(n){W.tix+=n;W.ev.push({k:'save'})}return n}
function claimRaidRank(W,rank){const lw=prevWeek(W.week.k);if(!lw||W.raid.rg===lw||raidPrev(W)<=0||!(rank>=1&&rank<=RAID_RANK.length))return 0;W.raid.rg=lw;const n=RAID_RANK[rank-1];W.tix+=n;W.ev.push({k:'save'});return n}   // 지난주 순위로(주가 끝난 뒤)
