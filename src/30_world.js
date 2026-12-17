/* ───────── 전투·세계 계산부 (화면과 분리 — node에서 그대로 돈다) ─────────
   mkWorld(seed,저장) → W.   step(W,dt,I) 한 틀 진행.   I={mx,my,atk,atkP,dodge,skill,ult,swap,aiming,ax,ay}
   일어난 일은 W.ev에 쌓인다(화면이 읽고 비운다). */
const hyp=Math.hypot;
function tileBlock(m,x,y,wallOnly){const tx=Math.floor(x/TS),ty=Math.floor(y/TS);if(tx<0||ty<0||tx>=m.w||ty>=m.h)return true;const t=m.gt[ty*m.w+tx];return t===6||(!wallOnly&&t===3)}
function objAt(m,x,y,r){const tx=Math.floor(x/TS),ty=Math.floor(y/TS);if(tx<0||ty<0||tx>=m.w||ty>=m.h)return null;const L=m.og[ty*m.w+tx];
  if(L)for(const o of L){if(x>o.x-o.hw-r&&x<o.x+o.hw+r&&y>o.y-o.dp-r&&y<o.y+r*.5)return o}return null}
function doorBlock(W,x,y,r){for(const d of W.map.doors){if(!(d.back||(d.exit&&W.locked)))continue;if(x>d.x-r&&x<d.x+d.w+r&&y>d.y-r&&y<d.y+d.h+r)return true}return false}
function solid(W,x,y,r){const m=W.map,q=r*.7;
  return tileBlock(m,x-q,y-q)||tileBlock(m,x+q,y-q)||tileBlock(m,x-q,y+q)||tileBlock(m,x+q,y+q)||!!objAt(m,x,y,r)||doorBlock(W,x,y,r)}
function moveEnt(W,e,dx,dy,r){let ok=true;if(dx){if(!solid(W,e.x+dx,e.y,r))e.x+=dx;else ok=false}if(dy){if(!solid(W,e.x,e.y+dy,r))e.y+=dy;else ok=false}return ok}

/* ── 인물(가진 사람 W.own[id], 편성 W.team → W.party) ── */
function calcStats(M){const k=1+.08*(M.lv-1),w=M.arm&&WEAPON[M.arm.k];M.fx=(w&&w.fx)||{};M.max=Math.round(M.c.hp*k*(1+BRK_HP[M.c.star]*M.brk)*(1+TR_V.h*M.tr.h)*(1+(M.tpHp||0))*(1+(M.hdHp||0)));M.atk=M.c.atk*k*(1+TR_V.a*M.tr.a)*(1+(M.hdAtk||0))+(w?armAtk(M.arm.k,M.arm.plus):0);M.def=M.c.def+2*(M.lv-1)+TR_V.d*M.tr.d;
  M.dmB=1+BRK_DM[M.c.star]*M.brk;M.pv=M.c.pas.v*(1+BRK_PV[M.brk]);M.bk=brkFx(M.c,M.brk);M.dv={};if(M.rg)rgStats(M);else if(typeof ROGUE!=='undefined'&&ROGUE&&typeof RG_AWK!=='undefined'){M.awk=(M.brk||0)>=BRK_MAX;if(typeof RG_POWALL!=='undefined'){M.dmB*=RG_POWALL;M.bpow=RG_BPOW[M.id]||1}if(M.awk){M.dmB*=1+RG_AWK.dm;M.max=Math.round(M.max*(1+RG_AWK.hp));M.fx=Object.assign({},M.fx,{atkB:(M.fx.atkB||0)+RG_AWK.atk,skB:(M.fx.skB||0)+RG_AWK.sk,ultB:(M.fx.ultB||0)+RG_AWK.ult})}}}   // 마을(판 밖)에서도 각성한 인물은 각성 배율을 받는다: 허수아비로 차이를 볼 수 있게 // dmB 돌파 피해 배율 · pv 돌파로 커진 고유 능력 값
function mkMember(id,sv){const c=CHARS[id],g=sv&&sv.mg||{},r=sv&&sv.tr||{},M={id,c,mg:{a:g.a||1,s:g.s||1,u:g.u||1},tr:{a:Math.min(TR_MAX,r.a|0),h:Math.min(TR_MAX,r.h|0),d:Math.min(TR_MAX,r.d|0),c:Math.min(TR_MAX,r.c|0)},arm:null,fx:{},lv:sv&&sv.lv||1,xp:sv&&sv.xp||0,brk:sv&&sv.brk||0,hp:0,max:0,atk:0,def:0,qi:40,skCd:0,dead:false,maki:0,stk:0,formT:0,mode:false,drain:0,bAtk:0,bAtkT:0,bHaste:0,bHasteT:0,bLs:0,bLsT:0,bCrit:0,bCritT:0,bDr:0,bDrT:0,jbT:0};calcStats(M);M.hp=M.max;return M}
function refit(M){const o=M.max;calcStats(M);if(!M.dead)M.hp=Math.max(1,Math.min(M.max,M.hp+Math.max(0,M.max-o)))}
function gainXp(W,n,x,y){if(W.tr0||(W.run&&W.run.rogue))return;let up=0;for(const M of W.party){if(M.lv>=LV_MAX)continue;M.xp+=n;while(M.lv<LV_MAX&&M.xp>=xpNeed(M.lv)){M.xp-=xpNeed(M.lv);M.lv++;up++;const o=M.max;calcStats(M);if(!M.dead)M.hp=Math.min(M.max,M.hp+(M.max-o)+Math.round(M.max*.1))}if(M.lv>=LV_MAX)M.xp=0}
  W.ev.push({k:'text',x,y:y-10,s:'+'+n+' 경험',c:'#e8d48a',small:1});
  if(up){const p=W.pl;W.ev.push({k:'ring',x:p.x,y:p.y,r:40,c:'#ffe45a',t:.5});W.ev.push({k:'text',x:p.x,y:p.y-36,s:'레벨 업! Lv.'+W.party[W.act].lv,c:'#ffe45a',big:1});W.ev.push({k:'save'})}}
const PRESET_N=3;
function savePreset(W,i){if(!(i>=0&&i<PRESET_N))return false;W.presets[i]=W.team.slice();W.ev.push({k:'save'});return true}
function loadPreset(W,i){const p=W.presets[i];if(!p||!p.length)return false;return setTeam(W,p.slice())}
function setTeam(W,ids){ids=ids.filter((id,i)=>W.own[id]&&ids.indexOf(id)===i).slice(0,3);if(!ids.length||W.map.room||W.over)return false;
  W.team=ids;W.party=ids.map(id=>W.own[id]);W.act=0;W.assist=[];W.fields=[];W.turrets=[];W.mines=[];for(const id in W.own){const m=W.own[id];m.mode=false;m.formT=0;m.stk=0;m.maki=0}W.pl.st='idle';W.pl.shield=0;for(const M of W.party){M.dead=false;M.hp=Math.max(1,Math.min(M.max,M.hp))}W.hap=0;applyBonds(W);W.ev.push({k:'team'});W.ev.push({k:'save'});return true}
/* 뽑기 */
function ownChar(W,id){const r=ownChar0(W,id);if(W.party&&W.party.length)applyBonds(W);return r}
function ownChar0(W,id){const o=W.own[id];if(!o){W.own[id]=mkMember(id);return'new'}W.inv.insight=(W.inv.insight||0)+GACHA.insight[o.c.star];if(o.brk<BRK_MAX){o.brk++;refit(o);return'brk'}
  if(o.c.star===5){W.shard=(W.shard||0)+1;if(W.shard>=SHARD_PICK){W.shard-=SHARD_PICK;W.pick++}return'shard'}if(o.c.star===4){W.tix++;return'tix'}return'insight'}   // 가진 사람이 또 나오면 늘 깨달음을 받고, 돌파가 덜 찼으면 한계돌파도 한다
/* 무공 강화 (상한은 한계돌파 단계 + 1) */
function trAll(W,M){let n=0;for(;;){const k=Object.keys(TR_LINE).filter(k=>M.tr[k]<TR_MAX).sort((x,y)=>M.tr[x]-M.tr[y])[0];if(!k||!trUp(W,M,k))break;n++}return n}   // 깨달음이 닿는 데까지, 낮은 단계부터 고르게
function trUp(W,M,line){if(!M||!TR_LINE[line]||M.tr[line]>=TR_MAX)return false;const c=trCost(M.tr[line]+1);if((W.inv.insight||0)<c)return false;W.inv.insight-=c;M.tr[line]++;refit(M);W.ev.push({k:'save'});return true}
function mgUp(W,M,line){if(!M||!MG_LINE[line])return false;const to=M.mg[line]+1;if(to>mgCap(M))return false;const c=mgCost(M,to);if(!canPay(W,c))return false;pay(W,c);M.mg[line]=to;W.ev.push({k:'save'});return true}
/* 픽업 초빙: 신규 ★5가 공개된 뒤에만 열린다. ★5가 나올 때 픽업 인물(신규 15명) PICK_SHARE 확률로 픽업 인물(신규 15명) 가운데 한 명이 나온다. 천장·선택권 횟수·초빙패는 기존 초빙과 같이 센다 */
const PICK_SHARE=.8;   // 픽업 초빙에서 ★5가 나오면 이 확률로 픽업 인물(처음에는 인물마다 2배였는데 너무 안 나와 80%로 — 사용자 결정 12/4)
function pickupIds(){if(typeof NEW3_IDS!=='undefined'){const a=NEW3_IDS.filter(id=>CHAR_IDS.includes(id));if(a.length)return a}return typeof NEW_IDS==='undefined'?[]:NEW_IDS.filter(id=>CHAR_IDS.includes(id))}   // 3기가 공개되면 픽업은 3기
function pickupOn(){return pickupIds().length>0}
function pickupShare(){return pickupIds().length?PICK_SHARE:0}   // 픽업 초빙에서 ★5가 픽업 인물일 확률
function pull1(W,rnd,ban){rnd=rnd||Math.random;W.pity++;let star=3;const r=rnd();if(W.pity>=GACHA.pity||r<GACHA.rate[5]){star=5;W.pity=0}else if(r<GACHA.rate[5]+GACHA.rate[4])star=4;
  const pool=CHAR_IDS.filter(id=>CHARS[id].star===star);let id;
  if(star===5&&ban==='pick'){const P=pickupIds(),inP=pool.filter(x=>P.includes(x)),out=pool.filter(x=>!P.includes(x)),g=inP.length&&(!out.length||rnd()<PICK_SHARE)?inP:out;id=g[Math.min(g.length-1,Math.floor(rnd()*g.length))]}
  else id=pool[Math.floor(rnd()*pool.length)];return{id,star,res:ownChar(W,id)}}
function pull(W,n,rnd,ban){if(W.tix<n||(ban==='pick'&&!pickupOn()))return null;W.tix-=n;W.daily.q.pull+=n;if(ban==='pick')festAdd(W,'pick',n);const out=[];for(let i=0;i<n;i++)out.push(pull1(W,rnd,ban));
  const b=Math.floor(W.pullN/GACHA.pick);W.pullN+=n;W.pick+=Math.floor(W.pullN/GACHA.pick)-b;W.ev.push({k:'save'});return out}   // 선택권: GACHA.pick번 뽑을 때마다 한 장
/* 선택권으로 ★5 한 사람을 골라 받는다 (가진 사람이면 한계돌파) */
function pickChar(W,id){if(W.pick<1||!CHARS[id]||CHARS[id].star!==5)return null;W.pick--;const res=ownChar(W,id);W.ev.push({k:'save'});return{id,star:5,res}}
/* 날이 바뀌면: 초빙패를 주고, 들판 정예와 특산이 다시 난다. today = 'YYYY-MM-DD' (화면 쪽에서 넘긴다) */
const newQ=()=>({kill:0,run:0,joint:0,tower:0,pull:0,rt:0,got:{}});
/* 던전 상자의 초빙패는 하루 GACHA.runCap판(= 한 판)까지만 나온다(일반·상급 합쳐서, 사용자 결정 12/3). 처음 깰 때 주는 덤은 횟수와 상관없다 */
function runTix(W,base){const q=W.daily.q;if((q.rt||0)>=GACHA.runCap)return 0;q.rt=(q.rt||0)+1;return base}
function dayTick(W,today){if(!today||W.daily.d===today)return false;W.daily={d:today,el:{},hb:{},q:newQ()};W.tix+=GACHA.daily;W.ev.push({k:'save'});return true}
function ownAll(W){for(const id of CHAR_IDS)if(!W.own[id])W.own[id]=mkMember(id);if(W.party&&W.party.length)applyBonds(W);W.ev.push({k:'save'})}

/* ── 무기: W.arms[종류]={k,plus} (가진 것), M.arm (낀 것). 재료는 W.inv ── */
function canPay(W,c){for(const k in c)if((W.inv[k]||0)<c[k])return false;return true}
function pay(W,c){for(const k in c)W.inv[k]-=c[k]}
function canUse(M,k){const w=WEAPON[k];return !!w&&w.wt===M.c.wt&&(!w.sect||w.sect===M.c.sect)}
function equip(W,M,k){if(k&&(!W.arms[k]||!canUse(M,k)))return false;if(k)for(const id in W.own){const m=W.own[id];if(m!==M&&m.arm&&m.arm.k===k){m.arm=null;refit(m)}}M.arm=k?W.arms[k]:null;refit(M);W.ev.push({k:'save'});return true}
function craft(W,k){const w=WEAPON[k];if(!w||w.tier>2||W.arms[k]||!canPay(W,w.cost))return false;pay(W,w.cost);W.arms[k]={k,plus:0};W.ev.push({k:'save'});return true}
function upgrade(W,k){const a=W.arms[k];if(!a||a.plus>=ARM_MAX)return false;const c=upCost(k,a.plus);if(!canPay(W,c))return false;pay(W,c);a.plus++;for(const id in W.own)if(W.own[id].arm===a)refit(W.own[id]);W.ev.push({k:'save'});return true}
function loot(W,o){if(W.tr0)return;const L=W.loot||(W.loot={});for(const k in o){if(!o[k])continue;if(k==='tix')W.tix+=o[k];else W.inv[k]=(W.inv[k]||0)+o[k];L[k]=(L[k]||0)+o[k]}}
function nearSpot(W,s,r){return !W.map.room&&!!s&&!W.over&&hyp(W.pl.x-s[0],W.pl.y-s[1])<=r&&!W.foes.some(f=>!f.dead&&f.aggro)}
function canRest(W){return nearSpot(W,W.map.fire,34)}
function canSmith(W){return nearSpot(W,W.map.smith,30)}
function canInn(W){return nearSpot(W,W.map.inn,30)}

function newStats(){return{time:0,taken:0,dealt:0,just:0,kills:0,falls:0}}
function mkWorld(seed,sv){
  const W={seed:seed||1,rng:mkRng(seed||1),t:0,ev:[],own:{},team:[],party:[],act:0,swapCd:0,revive:1,stats:newStats(),run:null,clears:sv&&sv.clears||0,
    inv:Object.assign({ore:0,steel:0,insight:0},sv&&sv.inv),arms:{},loot:null,tix:sv&&sv.tix!=null?sv.tix:GACHA.start,pity:sv&&sv.pity||0,
    reg:sv&&REGION[sv.reg]?sv.reg:'shaanxi',cleared:Object.assign({},sv&&sv.cleared),daily:Object.assign({d:'',el:{},hb:{}},sv&&sv.daily),pullN:sv&&sv.pullN||0,pick:sv&&sv.pick||0,shard:sv&&sv.shard||0,
    hap:0,jw:null,jq:-1,met:Object.assign({},sv&&sv.met),hints:Object.assign({},sv&&sv.hints),tower:Object.assign({best:0},sv&&sv.tower),tomb:Object.assign({},sv&&sv.tomb),realm:sv&&sv.realm|0,fin:sv&&sv.fin|0,bimu:Object.assign({cur:null,hist:[],champ:'',n:0},sv&&sv.bimu),presets:(sv&&Array.isArray(sv.presets)?sv.presets:[]).slice(0,3).map(p=>Array.isArray(p)?p.filter(id=>CHARS[id]).slice(0,3):null),raid:Object.assign({k:'',d:{},td:0,tn:0,got:{},gg:{},rg:0},sv&&sv.raid),sect:Object.assign({},sv&&sv.sect),trial:Object.assign({},sv&&sv.trial),fest:Object.assign({d0:0,day:0,c:{},got:{}},sv&&sv.fest),btalk:Object.assign({},sv&&sv.btalk),tr0:null,week:Object.assign({k:'',got:{}},sv&&sv.week),ach:Object.assign({},sv&&sv.ach),life:Object.assign({kill:0,just:0,joint:0,week:0},sv&&sv.life),
    stop:0,slow:0,freeze:0,over:false,done:false,result:false,
    pl:{qSk:0,qUlt:0,x:0,y:0,fx:0,fy:-1,st:'idle',t:0,combo:0,comboT:0,buf:0,inv:0,dodgeCd:0,vx:0,vy:0,shield:0,shieldT:0,just:false,hide:false,tl:null,ti:0,dur:0,parryT:0,dbT:0}};
  bimuBackfill(W);if(!W.bimu.pred)W.bimu.pred={n:0,hit:0,st:0,mx:0};
  if(W.inv.shard){W.inv.f_dao=(W.inv.f_dao||0)+W.inv.shard;delete W.inv.shard}if(W.clears&&!sv.cleared)W.cleared.shaanxi=W.clears;if(!W.daily.el)W.daily.el={};if(!W.daily.hb)W.daily.hb={};W.daily.q=Object.assign(newQ(),W.daily.q);W.clearedH=Object.assign({},sv&&sv.clearedH);W.story=Object.assign({},sv&&sv.story);W.rankGot=sv&&sv.rankGot||'';if(!W.tower.wk)W.tower.wk={k:'',best:0};   // 옛 저장: 조각은 도가 조각으로, 깬 횟수는 섬서로
  let own=sv&&sv.own,team=sv&&sv.team;
  if(sv&&sv.v===1&&sv.chars){own=sv.chars;team=Object.keys(sv.chars)}           // 옛 저장(세 사람만 있던 때)
  if(own)for(const id in own)if(CHARS[id])W.own[id]=mkMember(id,own[id]);
  if(!Object.keys(W.own).length)for(const id of START_TEAM)W.own[id]=mkMember(id);
  team=(team||START_TEAM).filter(id=>W.own[id]);if(!team.length)team=Object.keys(W.own).slice(0,3);
  if(sv&&sv.arms)for(const k in sv.arms)if(WEAPON[k])W.arms[k]={k,plus:Math.min(ARM_MAX,sv.arms[k]|0)};
  if(sv&&sv.equip)for(const id in sv.equip){const M=W.own[id],k=sv.equip[id];if(M&&W.arms[k]&&canUse(M,k)){M.arm=W.arms[k];calcStats(M);M.hp=M.max}}
  W.team=team.slice(0,3);W.party=W.team.map(id=>W.own[id]);applyBonds(W);
  enterMap(W,fieldMap(W.reg));W.ev=W.ev.filter(e=>e.k!=='save');return W}
function enterMap(W,m,at){
  W.twT=0;
  for(const id in W.own)W.own[id].cutSeen=false;
  W.map=m;W.chest=null;W.foes=[];W.shots=[];W.zones=[];W.later=[];W.assist=[];W.fields=[];W.turrets=[];W.mines=[];W.haz=[];W.locked=false;W.wave=0;W.waveT=0;W.done=false;W.result=false;W.jw=null;W.jq=-1;
  const p=W.pl;p.x=(at||m.start)[0];p.y=(at||m.start)[1];p.st='idle';p.t=0;p.vx=p.vy=0;p.fx=0;p.fy=-1;p.hide=false;p.parryT=0;p.inv=Math.max(p.inv,.6);
  if(m.room){W.locked=true;W.waveT=.5}else{for(const s of m.spawns)if(!(s[4]&&W.daily.el[m.reg]))addFoe(W,s[0],s[1]*TS+8,s[2]*TS+8,false,s[3],s[4]);   // 오늘 잡은 정예는 다시 안 나온다
    const got=W.daily.hb[m.reg]||[];m.objs=m.objs.filter(o=>!(o.herb&&got.includes(o.hi)))}
  W.ev.push({k:'map'})}
/* 상급: 그 지방을 한 번 깨면 열린다. 적 레벨이 훨씬 높고(hardLv) 체력도 더 많다. 보상이 크다 */
const hardLv=reg=>22+2*REG_ORDER.indexOf(reg);
function startRun(W,hard){hard=!!hard&&!!W.cleared[W.reg];const R=REGION[W.reg],a=R.dun.rooms.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(W.rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  W.run={rooms:a.slice(0,3).concat(R.dun.boss),i:0,hard,lv:hard?hardLv(W.reg):R.rec};W.stats=newStats();W.loot={};W.drop=null;if(hard)healAll(W);enterMap(W,roomMap(W.run.rooms[0],0,4,W.run.lv))}
function nextRoom(W){const R=W.run;if(R.tower){R.floor++;for(const M of W.party)if(!M.dead)M.hp=Math.min(M.max,M.hp+M.max*.25);enterMap(W,towerMap(R.floor));return}R.i++;if(R.i<R.rooms.length)enterMap(W,roomMap(R.rooms[R.i],R.i,R.rooms.length,R.lv||REGION[W.reg].rec));else leaveRun(W)}
/* 던전에서 나온다: 마을로(기본) · gate 던전 문 앞으로 · again 같은 던전을 한 번 더 */
function leaveRun(W,how){const was=W.run;W.run=null;
  if(was&&was.raid){if(!was.end){W.run=was;raidEnd(W);W.run=null}how=null}   // 합동 토벌: 도중에 나가도 그때까지의 피해는 기록, '한 번 더'는 없다
  if(was&&was.trial){if(how==='again'){W.run=was;was.i=0;W.tr0.won=0;W.stats=newStats();healAll(W);enterMap(W,roomMap(was.rooms[0],0,2,was.lv));return}const m=fieldMap(W.reg);enterMap(W,m);W.pl.fy=1;W.trialNew=endTrial(W);return}
  if(how==='again'){healAll(W);if(was&&was.sect){startSect(W,was.sect);return}if(was&&was.week!=null)startWeek(W,was.week);else if(was&&was.tomb!=null)startTomb(W,was.tomb,true);else startRun(W,was&&was.hard);return}const m=fieldMap(W.reg);enterMap(W,m,how==='gate'?m.gateAt:null);W.pl.fy=1}
/* 지방 이동(중원 지도). 싸우는 중이거나 쓰러졌으면 못 간다. 던전 안에서 쓰면 던전을 포기하고 나간다 */
function canTravel(W){return !W.over&&!(!W.map.room&&W.foes.some(f=>!f.dead&&f.aggro))}
function travel(W,key){if(!REGION[key]||!canTravel(W))return false;W.run=null;W.reg=key;enterMap(W,fieldMap(key));W.pl.fy=1;W.ev.push({k:'save'});return true}
function healAll(W){for(const M of W.party){M.hp=M.max;M.dead=false}W.revive=1;if(W.party[W.act].dead)W.act=0}
function rest(W){W.ev.push({k:'save'});healAll(W);const p=[W.pl.x,W.pl.y];enterMap(W,fieldMap(W.reg),p);W.ev.push({k:'text',x:p[0],y:p[1]-24,s:'쉬었다 — 체력이 모두 찼다',c:'#9fe89a'})}
function revive(W){W.over=false;W.timeUp=0;W.run=null;healAll(W);W.act=0;enterMap(W,fieldMap(W.reg));if(W.tr0){W.tr0.won=0;endTrial(W);healAll(W)}}

/* ── 적 ── */
const TOMB_HP=5,TOMB_ATK=1.4;   // 신병총의 망령: 숨겨진 우두머리라 체력 다섯 배·공격 1.4배(추정)
const FOE_HP=2.1,FOE_ATK=2.2,FOE_CD=.75; // 적 전체 배율 (난이도 손잡이)
function addFoe(W,k,x,y,fx,lv,elite){lv=lv||1;const e=ENEMY[k],H=Math.round(e.hp*FOE_HP*(1+.12*(lv-1))*(W.run&&W.run.hard?1.4:1)*(W.run&&W.run.tomb!=null?TOMB_HP:1)*(W.run&&W.run.tower?towerHp(W.run.floor):1)*(elite?3:1)*(W.run&&W.run.rogue?(RG_FOE_HP[W.run.floor-1]||1)*rgConK(W.run,'hp')*(e.boss?RG_BOSS_HP:1):1));   // 정예: 체력 세 배, 하루 한 번 초빙패
  const f={k,e,lv,elite:!!elite,am:FOE_ATK*(1+.07*(lv-1))*(elite?1.15:1)*(W.run&&W.run.rogue?RG_FOE_ATK[W.run.floor-1]||1:1)*(W.run&&W.run.pc?RG_PC_ATK:1)*(W.run&&W.run.rogue?rgConK(W.run,'atk'):1)*(W.run&&W.run.tomb!=null?TOMB_ATK:1),x,y,hx:x,hy:y,hp:H,max:H,st:fx?'spawn':'idle',t:0,ax:0,ay:1,dx:0,dy:1,aggro:!!fx,cd:.5+W.rng()*.9,kx:0,ky:0,flash:0,
    psnT:0,psnD:0,psnTick:0,bldT:0,bldD:0,bldTick:0,ddn:0,ddnT:0,stunT:0,frzT:0,slow:0,slowT:0,grog:0,lightT:0,unbT:0,plum:0,plumT:0,cutId:null,cutT:0,sealT:0,markT:0,openT:0,ccd:0,hapCd:0,touched:false,dead:false,deadT:0,pat:null,w:0,rep:0,ph:0,wt:W.rng()*2,wx:0,wy:0,mv:false,last:-1,hit:false,sa:0,se:0,tx:0,ty:0,z:0};
  if(W.run&&W.run.pc&&typeof rgPcPats==='function')f.pcP=rgPcPats(e,W.run.floor);   // PC판: 적마다 기술이 더 있다
  W.foes.push(f);if(elite&&typeof rgAffix==='function')rgAffix(W,f);return f}   // 12/17 정예 성질(62_affix.js)
function nearestFoe(W,x,y,r){let b=null,bd=r;for(const f of W.foes){if(f.dead||f.st==='spawn')continue;const d=hyp(f.x-x,f.y-y)-f.e.r;if(d<bd){bd=d;b=f}}return b}
function foesIn(W,x,y,r){return W.foes.filter(f=>!f.dead&&f.st!=='spawn'&&hyp(f.x-x,f.y-y)<=r+f.e.r)}
const dvv=(M,k)=>(M&&M.dv&&M.dv[k])||0,dvn=(M,k)=>Math.round(dvv(M,k));   // 로그라이크 인물 전용 비급: 인물 장치의 수치를 키운다(M.dv)
function eShot(W,f,ang,spd,mul,col){if(W.run&&W.run.rogue){spd*=rgConK(W.run,'fast');if(f.curse)spd*=RG_CURSE_SHOT}W.shots.push({cur:f.curse?1:0,side:'e',x:f.x+Math.cos(ang)*(f.e.r+2),y:f.y-4+Math.sin(ang)*(f.e.r+2),vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,r:3,life:4.5,dmg:f.e.atk*f.am*mul,elem:f.e.elem,lv:f.lv,col:col||'#ffb080'})}
function wake(W,f){if(f.aggro)return;f.aggro=true;for(const g of W.foes)if(!g.dead&&!g.aggro&&hyp(g.x-f.x,g.y-f.y)<80)g.aggro=true}

/* 고유 능력이 피해에 곱하는 값 */
function pasMul(W,M,f,o,src){const P=M.c.pas,p=W.pl,v=M.pv;switch(P.k){
  case'finisher':return o.fin?1+v:1;case'firstHit':return f.touched?1:1+v;case'justBuff':return M.jbT>0?1+v:1;
  case'vsStun':return f.stunT>0?1+v:1;case'vsSlow':return f.slowT>0||f.frzT>0?1+v:1;case'vsDdn':return f.ddnT>0?1+v:1;case'vsBleed':return f.bldT>0?1+v:1;case'vsPsn':return f.psnT>0?1+v:1;
  case'far':return hyp(f.x-p.x,f.y-p.y)>70?1+v:1;case'near':return hyp(f.x-p.x,f.y-p.y)<46?1+v:1;case'execute':return f.hp<f.max*.3?1+v:1;case'lowHp':return M.hp<M.max*.5?1+v:1;
  case'back':return (p.x-f.x)*f.dx+(p.y-f.y)*f.dy<-.2*hyp(p.x-f.x,p.y-f.y)?1+v:1;
  case'crowd':{let n=0;for(const g of W.foes)if(!g.dead&&hyp(g.x-p.x,g.y-p.y)<64)n++;return 1+v*Math.min(5,n)}
  case'atkUp':return src==='atk'?1+v:1;case'dodgeBuff':if(p.dbT>0&&src==='atk'){p.dbT=0;return 1+v}return 1}return 1}
function dotMul(M){const P=M.c.pas;return (1+(M.fx.dotB||0))*(P.k==='psnSpread'?M.pv:1)}
/* 편성에 있기만 해도 걸리는 ★4의 지원 능력 */
function teamAura(W,f){let k=1;for(const m of W.party){const q=m.c.pas.k;if((q==='teamVsBleed'&&f.bldT>0)||(q==='teamVsSlow'&&(f.slowT>0||f.frzT>0))||(q==='teamVsPsn'&&f.psnT>0)||(q==='teamExecute'&&f.hp<f.max*.3))k*=1+m.pv}return k}
function healM(W,M,n,quiet){if(M.dead||n<=0)return;if(typeof rgCursed==='function'&&rgCursed(W))return;   // 저주: 회복 불가
  if(W.run&&W.run.mod&&W.run.mod.healK!=null)n*=W.run.mod.healK;const b=M.hp;M.hp=Math.min(M.max,M.hp+Math.round(n));if(!quiet&&M.hp>b&&M===W.party[W.act])W.ev.push({k:'text',x:W.pl.x+8,y:W.pl.y-22,s:'+'+(M.hp-b),c:'#9fe89a',small:1})}
/* 연계가 터질 때의 추가 피해 (hurtFoe를 다시 부르지 않는다). o.pierce 방어 무시 · o.flat 정해진 피해 */
function burst(W,f,M,name,mul,col,o){if(f.dead)return;o=o||{};const C=M.c,def=o.pierce?0:f.e.def*(1-(f.ddnT>0?f.ddn:0));
  const dmg=Math.max(1,Math.round((o.flat!=null?o.flat:M.atk*C.dm*M.dmB*mul*100/(100+def)*elemMul(C.elem,f.e.elem))*(f.openT>0?1.4:1)));
  f.hp-=dmg;f.flash=.15;W.stats.dealt+=dmg;W.stats.combo=(W.stats.combo||0)+1;W.ev.push({k:'hit',x:f.x,y:f.y-f.e.r-14,n:dmg,crit:1,em:1,c:col});if(name)W.ev.push({k:'combo',x:f.x,y:f.y-f.e.r-27,s:name,c:col});W.ev.push({k:'ring',x:f.x,y:f.y-4,r:22,c:col,t:.3});
  if(f.hp<=0)killFoe(W,f,M)}
/* o: src('atk'·'sk'·'ult') · mi 때린 사람 · kb/dx/dy 밀치기 · stag 끊기 · stun 기절 · frz 얼림 · slow 느리게 · bleed 출혈 · psn 독 · ddn 방어 깎기 · crit 반드시 치명 · ls 흡수 · qi 기 · fin 마무리
   heavy 강타 · prc 꿰뚫는 일격 · unb 균형 무너뜨리기(초) · seal 검인(초) · brk 파쇄 쌓기 배율 · maki 마기 폭발 · echo 지원 공격(다시 지원을 부르지 않는다) */
function hurtFoe(W,f,mul,o){
  if(f.dead||f.st==='spawn')return 0;o=o||{};const M=W.party[o.mi==null?W.act:o.mi]||W.party[W.act],C=M.c,P=C.pas,src=o.src||'atk',sect=C.sk0,wasFrz=f.frzT>0,B=M.bk||{},TP=W.tp||{};
  const k=C.dm*M.dmB*(1+(src==='atk'?M.fx.atkB||0:src==='sk'?M.fx.skB||0:src==='ult'?M.fx.ultB||0:0))*(src==='atk'&&M.bpow?M.bpow:1)*(M.bAtkT>0?1+M.bAtk:1)*(C.gauge?1+.03*Math.floor(M.maki):1)*pasMul(W,M,f,o,src)
    *(f.openT>0?1.4:1)*(M.mode&&C.mode?1+C.mode.dmg+dvv(M,'modeDmg'):1)*teamAura(W,f)*(1+MG_STEP*(M.mg[src==='atk'?'a':src==='ult'?'u':'s']-1))
    *(src==='ult'?ULT_MUL*(1+(B.ult||0)):src==='sk'?1+(B.sk||0):1+(B.atk||0))*(1+(B.all||0))*(1+(M.bond||0))*(W.hold&&W.hold.sect[C.sk0]?1+HOLD.sect:1)*(1+(src==='ult'?TP.ult||0:src==='sk'?TP.sk||0:TP.atk||0))*(TP.first&&f.hp>f.max*.7?1+TP.first:1)*(TP.boss&&f.e.boss?1+TP.boss:1)*(TP.vsSlow&&(f.slowT>0||f.frzT>0)?1+TP.vsSlow:1)*(B.exec&&f.hp<f.max*.3?1+B.exec:1)*(B.first&&f.hp>f.max*.7?1+B.first:1)*(f.lv>M.lv+LV_FREE?Math.max(.25,1-LV_DEAL*(f.lv-M.lv-LV_FREE)):1);
  const FX=M.fx,cp=.12+(M.fx.crit||0)+(P.k==='critUp'?M.pv:0)+(M.bCritT>0?M.bCrit:0)+(B.crit||0)+TR_V.c*M.tr.c+(TP.crit||0);
  let crit=!!o.crit||W.rng()<cp,def=f.e.def*(1-(f.ddnT>0?f.ddn:0)),tag=null;
  if(o.prc&&sect==='jeomchang')def*=1-smv(W,sect);
  if(o.prc&&f.ddnT>0){crit=true;def=0;tag='파죽';if(sect==='jeomchang'&&smLv(W,sect)>=5&&!o.echo)M.qi=Math.min(100,M.qi+8)}                                                    // 파죽: 방어 깎인 적 + 꿰뚫는 일격
  if(FX.sure)crit=true;                                                                              // 신병: 무조건 치명타, 치명 확률의 절반은 치명 피해로
  const cm=1.5+(M.fx.cd||0)+(P.k==='critDmg'?M.pv:0)+(B.cdm||0)+(TP.cdm||0)+(FX.sure?Math.min(1,cp)*SB_CD:0),wm=smMul(W,M,f,o,src)*(C.focus?1+(C.focus.v+dvv(M,'focV'))*(M.foc||0):1)*(C.grit&&o.fin&&M.grit?1+.2*M.grit:1)*(FX.frost&&(f.slowT>0||f.frzT>0)?1.2:1)*(FX.dragon?(f.e.boss||f.elite?1.3:1)*(f.hp<f.max*.3?1.3:1):1)*n3Mul(W,M,f,o,src)*(M.rg?rgMul(W,M,f,o,src):1),em=elemMul(C.elem,f.e.elem);
  let gm=1;if(src!=='ult'&&guardUp(f)){const G=f.e.guard,a=Math.atan2(W.pl.y-f.y,W.pl.x-f.x)-Math.atan2(f.dy,f.dx);
    if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<G.arc/2){gm=G.mul;f.gh=(f.gh||0)+1;if(!f.gtip){f.gtip=1;W.ev.push({k:'text',x:f.x,y:f.y-46,s:'앞은 막힌다 — 뒤를 치거나 공격이 끝난 틈을 노려라',c:'#ffe08a'})}else if(f.gh%3===1)W.ev.push({k:'text',x:f.x,y:f.y-f.e.r-22,s:'막힘',c:'#aab4c8',small:1});
      if(f.gh>=G.hits){f.gh=0;f.gbT=G.open;f.stunT=Math.max(f.stunT,1.5);f.openT=Math.max(f.openT,G.open);f.pat=null;f.st='idle';W.ev.push({k:'text',x:f.x,y:f.y-36,s:'방패가 깨졌다!',c:'#ffe08a',big:1});W.ev.push({k:'shake',v:4})}}}
  const dmg=Math.max(1,Math.round(M.atk*mul*k*100/(100+def)*em*(crit?cm:1)*(.95+W.rng()*.1)*gm*wm*(f.wdT>0?RG_WARD_K:1)));   // 수호 정예 곁의 동료는 피해 -45%
  f.hp-=dmg;if(!o.small||!(f.flash>0))f.flash=o.small?.05:.12;f.touched=true;W.stats.dealt+=dmg;wake(W,f);if((B.ls||TP.ls)&&!M.dead&&!(typeof rgCursed==='function'&&rgCursed(W)))M.hp=Math.min(M.max,M.hp+dmg*((B.ls||0)+(TP.ls||0)));
  W.ev.push({k:'hit',x:f.x,y:f.y-f.e.r-6,n:dmg,crit,em,small:o.small?1:0,c:o.col||C.c,sb:FX.sure?1:0,fin:o.fin?1:0});
  if(tag&&f.ccd<=0){f.ccd=1.5;W.stats.combo=(W.stats.combo||0)+1;W.ev.push({k:'combo',x:f.x,y:f.y-f.e.r-27,s:tag,c:'#9fe0a0'})}
  if(o.kb&&!f.e.armor){f.kx+=(o.dx||0)*o.kb;f.ky+=(o.dy||0)*o.kb}
  if(o.stag&&!f.e.armor&&(f.st==='wind'||f.st==='idle'||f.st==='rec')){f.st='stag';f.t=.28;f.pat=null}
  let stun=o.stun||0,slow=o.slow||0,bleed=(o.bleed||0)*(1+dvv(M,'burnK')),ddn=o.ddn||0;
  if(o.fin){if(P.k==='stunHit')stun=Math.max(stun,M.pv);if(P.k==='slowHit')slow=Math.max(slow,M.pv);if(P.k==='bleedHit')bleed=Math.max(bleed,M.pv);if(P.k==='ddnHit')ddn=Math.max(ddn,M.pv)}
  if(sect==='shaolin'&&o.heavy){f.grog+=(src==='atk'?34:55)*(C.grog||1)*(1+dvv(M,'grogK'))*(1+smv(W,'shaolin'));if(f.grog>=100){f.grog=0;stun=Math.max(stun,smLv(W,'shaolin')>=3?2:1.5);f.grogT=3;W.ev.push({k:'text',x:f.x,y:f.y-f.e.r-20,s:'경직',c:'#f0a040'})}}   // 소림: 경직
  let frz=(o.frz||0)+(o.frz&&B.frz?B.frz:0);if(sect==='ice'&&o.fin&&f.slowT>0)frz=Math.max(frz,1.3+(smLv(W,'ice')>=5?1:smLv(W,'ice')>=3?.5:0));                              // 빙궁: 느려진 적이 마무리 얼음침을 맞으면 언다
  if(frz){stun=Math.max(stun,frz);f.frzT=Math.max(f.frzT,f.e.boss?frz*.4:frz)}
  if(stun){if(f.e.boss)f.stunT=Math.max(f.stunT,stun*.4);else{f.stunT=Math.max(f.stunT,stun);if(f.st==='wind'||f.st==='act'){f.st='idle';f.pat=null}}}
  if(slow){f.slow=Math.max(f.slowT>0?f.slow:0,f.e.boss?slow*.5:slow);f.slowT=Math.max(f.slowT,o.slowT||3)}
  if(bleed){f.bldD=Math.max(f.bldT>0?f.bldD:0,M.atk*C.dm*M.dmB*bleed*dotMul(M));f.bldT=Math.max(f.bldT,o.bleedT||5)}
  if(o.psn){f.psnD=Math.max(f.psnT>0?f.psnD:0,M.atk*C.dm*M.dmB*o.psn*dotMul(M)*(P.k==='psnUp'?1+M.pv:1)*(sect==='tang'&&smLv(W,sect)>=5?1.4:1));f.psnT=Math.max(f.psnT,o.psnT||4)}
  if(ddn){f.ddn=Math.max(f.ddnT>0?f.ddn:0,ddn);f.ddnT=Math.max(f.ddnT,o.ddnT||5)}
  if(P.k==='breaker'&&f.openT<=0&&(o.fin||o.brk)){f.ddn=Math.min(.6,(f.ddnT>0?f.ddn:0)+M.pv*(o.brk||1));f.ddnT=6;                                  // 금아: 파쇄가 쌓여 무방비
    if(f.ddn>=.599){f.openT=6+dvv(M,'openT');W.ev.push({k:'combo',x:f.x,y:f.y-f.e.r-27,s:'무방비',c:'#e0c060'})}}
  if(sect==='emei'&&(src!=='atk'||o.fin))f.lightT=smLv(W,'emei')>=3?8:5;                                                 // 아미: 불광
  if(o.unb)f.unbT=Math.max(f.unbT,o.unb);if(sect==='wudang'&&o.fin)f.unbT=Math.max(f.unbT,3+(smLv(W,'wudang')>=3?2:0));                                                           // 무당: 실중
  if(sect==='hua'&&src==='atk'&&!o.echo){f.plum=Math.min(12,f.plum+(smLv(W,'hua')>=3?2:1));f.plumT=8}                     // 화산: 매화흔
  if(o.seal)f.sealT=Math.max(f.sealT,o.seal);                                                       // 점창 화예: 검인
  if(C.stk&&!o.echo){if((C.stk.on==='hit'&&src==='atk')||(C.stk.on==='crit'&&crit))M.stk=Math.min(C.stk.n+dvn(M,'stkN'),M.stk+1+(B.stk||0))}
  if(o.qi){hapAdd(W,o.qi*HAP_HIT);M.qi=Math.min(100,M.qi+o.qi*(1+(B.qi||0)+(TP.qi||0)));for(const m of W.party)if(m!==M&&!m.dead)m.qi=Math.min(100,m.qi+o.qi*.3)}
  if(C.gauge&&src==='atk')M.maki=Math.min(5,M.maki+(o.fin?1:.34));
  const ls=(P.k==='lifesteal'?M.pv:0)+(M.bLsT>0?M.bLs:0)+(o.ls||0);if(ls)healM(W,M,dmg*ls,dmg*ls<8);
  // ── 연계 ──
  if(f.stunT>0&&f.lightT>0){f.lightT=0;burst(W,f,M,'항마',2.2*(1+smvT(W,'emei'))*(f.e.elem==='demon'?1.3:1),'#f0c040');if(smT(W,'emei')>=5)for(const m of W.party)healM(W,m,m.max*.05,true)}
  if(!f.dead&&f.unbT>0&&o.heavy){f.unbT=0;f.stunT=Math.max(f.stunT,f.e.boss?.6:1.6);if(!f.e.boss&&(f.st==='wind'||f.st==='act')){f.st='idle';f.pat=null}burst(W,f,M,'이유제강',1.8*(1+smvT(W,'wudang')),'#b8d8f0');if(smT(W,'wudang')>=5)for(const m of W.party){m.bDr=Math.max(m.bDrT>0?m.bDr:0,.2);m.bDrT=Math.max(m.bDrT,3)}}
  if(!f.dead&&f.plum>=3&&o.prc){const n=f.plum;f.plum=0;burst(W,f,M,'매화난만',.4*n*(1+smvT(W,'hua')),'#f29ab8');if(sect==='jeomchang'&&smLv(W,sect)>=5)M.qi=Math.min(100,M.qi+8)}
  if(!f.dead&&C.wt==='sword'&&src!=='ult'&&!o.echo){if(f.cutT>0&&f.cutId!==M.id&&f.hapCd<=0){f.hapCd=1.5;burst(W,f,M,'합격',1.3,'#9fe0a0')}f.cutId=M.id;f.cutT=4}
  if(!f.dead&&wasFrz&&o.heavy){f.frzT=0;f.stunT=Math.min(f.stunT,.3);burst(W,f,M,'쇄빙',2.6*(1+smvT(W,'ice'))*(W.party.some(m=>m.c.shatter)?1.5:1),'#a0d8ff')}
  if(!f.dead&&o.maki&&f.bldT>0){const n=f.bldD*f.bldT;f.bldT=0;burst(W,f,M,'혈폭',0,'#e04050',{flat:n})}
  if(!f.dead&&P.k==='sealBurst'&&o.fin&&f.sealT>0){f.sealT=0;burst(W,f,M,P.n,M.pv,'#f08070',{pierce:1});for(const g of foesIn(W,f.x,f.y,46+dvn(M,'sealR')))if(g!==f)burst(W,g,M,null,M.pv*.5,'#f08070',{pierce:1})}
  // ── 교체해도 따라오는 지원 ──
  if(src==='atk'&&!o.echo)for(const a of W.assist){if(a.T<=0||a.icd>0||(a.k==='slam'&&!o.fin))continue;a.icd=a.o.icd;const fx=f.x,fy=f.y;
    W.later.push({t:.09,f:()=>{const A=W.party[a.mi];if(!A)return;
      if(a.k==='echo'){const g=f.dead?nearestFoe(W,fx,fy,60):f;if(!g)return;W.ev.push({k:'cut',x:g.x,y:g.y-6,a:W.rng()*6.28,c:A.c.c});hurtFoe(W,g,a.o.mul,{mi:a.mi,src:'sk',echo:1})}
      else{W.ev.push({k:'ring',x:fx,y:fy,r:a.o.r,c:A.c.c,t:.25,fill:1});for(const g of foesIn(W,fx,fy,a.o.r))hurtFoe(W,g,a.o.mul,{mi:a.mi,src:'ult',echo:1,heavy:1,kb:8})}}})}
  smHit(W,M,f,o,src,dmg);n3Hit(W,M,f,o,src,dmg,mul);if(M.rg)rgHit(W,M,f,o,src,dmg,crit);   // n3*: 3기 장치(31_new5c.js)
  if(C.nw&&!o.echo&&!o.wp){const mi=o.mi==null?W.act:o.mi;                                           // ── 신규 ★5의 장치 (16_new5.js) ──
    if(C.mark&&(o.fin||src==='sk')&&!f.dead){f.mk=Math.min(5+dvn(M,'markN'),(f.mk||0)+1);W.ev.push({k:'text',x:f.x,y:f.y-f.e.r-20,s:'꽃 '+f.mk,c:C.c,small:1})}
    if(C.grit&&o.fin&&M.grit&&!M.gritL){M.gritL=1;W.later.push({t:.05,f:()=>{M.grit=0;M.gritL=0}})}
    if(C.chain&&(src!=='atk'||o.fin)){let n=0;for(const g of W.foes){if(n>=C.chain.n+dvn(M,'chainN'))break;if(g.dead||g===f||g.st==='spawn'||hyp(g.x-f.x,g.y-f.y)>C.chain.r)continue;n++;W.ev.push({k:'line',x:f.x,y:f.y-6,x2:g.x,y2:g.y-6,c:'#bfe8ff',w:3});hurtFoe(W,g,mul*(C.chain.v+dvv(M,'chainV')),{mi,src,echo:1})}}
    if(C.medic&&src==='atk'){let t=null;for(const m of W.party)if(!m.dead&&(!t||m.hp/m.max<t.hp/t.max))t=m;if(t)healM(W,t,dmg*C.medic*(1+dvv(M,'medicK')),true)}}
  // ── 신병 고유 효과 (wp: 신병 효과로 생긴 타격은 다시 효과를 부르지 않는다) ──
  if(FX.sure&&!o.wp&&!o.echo){const mi=o.mi==null?W.act:o.mi;
    if(FX.frost){f.slow=Math.max(f.slowT>0?f.slow:0,f.e.boss?.15:.3);f.slowT=Math.max(f.slowT,1.5)}
    if(FX.plague&&(f.psnT>0||f.bldT>0)&&!(f.spT>0)){f.spT=1;let n=0;for(const g of W.foes){if(g.dead||g===f||g.st==='spawn'||hyp(g.x-f.x,g.y-f.y)>60)continue;n++;
        if(f.psnT>0){g.psnD=Math.max(g.psnT>0?g.psnD:0,f.psnD);g.psnT=Math.max(g.psnT,3)}if(f.bldT>0){g.bldD=Math.max(g.bldT>0?g.bldD:0,f.bldD);g.bldT=Math.max(g.bldT,3)}}
      if(n)W.ev.push({k:'ring',x:f.x,y:f.y,r:60,c:'#8fe36a',t:.3})}
    if(src==='atk'){
      if(FX.thunder&&(M.wn=(M.wn||0)+1)>=4){M.wn=0;W.ev.push({k:'ring',x:f.x,y:f.y,r:46,c:'#ffe45a',t:.3,fill:1});W.ev.push({k:'shake',v:3});for(const g of foesIn(W,f.x,f.y,46))hurtFoe(W,g,.9,{mi,src:'atk',wp:1,stag:1})}
      if(FX.rain&&!(M.wcd>0)){M.wcd=.2;let n=0;for(const g of W.foes){if(n>=2)break;if(g.dead||g===f||g.st==='spawn'||hyp(g.x-f.x,g.y-f.y)>84)continue;n++;W.ev.push({k:'cut',x:g.x,y:g.y-6,a:W.rng()*6.28,c:'#ffb0d8'});hurtFoe(W,g,.4,{mi,src:'atk',wp:1})}}
      if(FX.river&&(M.wn=(M.wn||0)+1)>=3){M.wn=0;const p=W.pl,dx=f.x-p.x,dy=f.y-p.y,d=hyp(dx,dy)||1,ux=dx/d,uy=dy/d;
        for(let i=1;i<=4;i++)W.ev.push({k:'cut',x:p.x+ux*i*38,y:p.y-6+uy*i*38,a:Math.atan2(uy,ux),c:'#e8f4ff'});
        for(const g of W.foes){if(g.dead||g.st==='spawn')continue;const t=(g.x-p.x)*ux+(g.y-p.y)*uy;if(t<0||t>160)continue;if(Math.abs((g.x-p.x)*uy-(g.y-p.y)*ux)<10+g.e.r)hurtFoe(W,g,.8,{mi,src:'atk',wp:1})}}}}
  if(f.hp<=0&&!f.dead)killFoe(W,f,M);
  return dmg}
function killFoe(W,f,M){if(M&&M.bk&&M.bk.killQi)M.qi=Math.min(100,M.qi+M.bk.killQi);
  if(f.dead)return;if(f.afx)rgAfxDie(W,f);if(f.e.boss)W.rgMk=null;n3Kill(W,f,M);if(W.run&&W.run.rogue)rgKill(W,f,M);W.life.kill++;W.daily.q.kill++;if(W.tp&&W.tp.killQi)for(const m of W.party)if(!m.dead)m.qi=Math.min(100,m.qi+W.tp.killQi);f.dead=true;f.deadT=.45;f.pat=null;W.stats.kills++;W.ev.push({k:'die',x:f.x,y:f.y,boss:f.e.boss});
  if(!W.over){gainXp(W,Math.round(f.e.xp*(1+.15*(f.lv-1))),f.x,f.y);if(!f.e.boss&&!(W.run&&W.run.rogue)&&W.rng()<(W.map.room?.6:.25)){loot(W,{ore:1});W.ev.push({k:'text',x:f.x,y:f.y-20,s:'+철광석',c:'#c8ccd4',small:1})}
    if(f.elite&&!W.map.room&&!W.daily.el[W.map.reg]){W.daily.el[W.map.reg]=1;const R=REGION[W.map.reg];loot(W,{tix:GACHA.elite,[R.spec]:2});W.ev.push({k:'text',x:f.x,y:f.y-30,s:'정예를 쓰러뜨렸다 · 초빙패 +'+GACHA.elite,c:'#f0c040',big:1});W.ev.push({k:'save'})}}
  if(f.psnT>0&&W.party.some(m=>m.c.pas.k==='psnSpread')){ // 독이 옮겨 간다
    const Mp=W.party.find(m=>m.c.pas.k==='psnSpread'),RP=56+dvn(Mp,'psnR');let n=0;for(const g of W.foes){if(g.dead||g===f||hyp(g.x-f.x,g.y-f.y)>RP)continue;g.psnD=Math.max(g.psnT>0?g.psnD:0,f.psnD);g.psnT=Math.max(g.psnT,4);n++}
    if(n)W.ev.push({k:'ring',x:f.x,y:f.y,r:RP,c:'#8fe36a',t:.35})}
  if(f.markT>0)for(const m of W.party)if(fmSk(m).tl.some(e=>e[1]==='markPop'))m.skCd=0;                 // 표식 찍힌 적이 쓰러지면 바로 다시
  M=M||W.party[W.act];const P=M.c.pas;if(M.c.skReset)M.skCd=0;if(M.fx.blood&&!M.dead){M.bHaste=Math.min(.45,(M.bHasteT>0?M.bHaste:0)+.15);M.bHasteT=5}
  if(!W.over&&M===W.party[W.act]){
    if(P.k==='extraCut'){const mi=W.act;W.later.push({t:.1,f:()=>{const g=nearestFoe(W,W.pl.x,W.pl.y,84);if(!g||W.party[mi]!==M)return;W.ev.push({k:'cut',x:g.x,y:g.y-6,a:W.rng()*6.28,c:'#ffd0e0'});W.ev.push({k:'text',x:g.x,y:g.y-24,s:P.n,c:M.c.c});hurtFoe(W,g,M.pv,{mi,qi:2})}})}
    else if(P.k==='killQi')M.qi=Math.min(100,M.qi+M.pv);
    else if(P.k==='killHeal')healM(W,M,M.max*M.pv);
    else if(P.k==='killReset')M.skCd=0;
    else if(P.k==='killHaste'){M.bHaste=Math.max(M.bHasteT>0?M.bHaste:0,M.pv);M.bHasteT=Math.max(M.bHasteT,4)}
    if(M.mode&&M.c.mode)healM(W,M,M.max*(M.c.mode.killHeal+dvv(M,'modeHeal')))}
  if(f.e.boss){for(const k in ENEMY)if(ENEMY[k]===f.e)W.ev.push({k:'bossOut',key:k});W.slow=1.4;W.shots=W.shots.filter(s=>s.side!=='e');for(const g of W.foes)if(!g.dead)killFoe(W,g,M)}}

/* 분신술: 남은 분신을 지우고, 방 가운데 둘레의 자리들에 우두머리와 새 분신을 뒤섞어 세운다 */
function cloneOut(W,f){const C=f.e.clone,n=C.n+(f.ph?1:0),m=W.map,cx=m.cx||f.x,cy=m.cy||f.y,a0=W.rng()*6.28,pos=[];
  for(const g of W.foes)if(!g.dead&&g.k===C.k){g.dead=true;g.deadT=.3;g.pat=null;W.ev.push({k:'puff',x:g.x,y:g.y-6,c:'#d8a0ff'})}
  for(let i=0;i<=n;i++){const a=a0+i/(n+1)*6.2832;let x=cx+Math.cos(a)*64,y=cy+Math.sin(a)*52;if(solid(W,x,y,f.e.r)){x=cx;y=cy}pos.push([x,y])}
  const mine=Math.floor(W.rng()*pos.length);W.ev.push({k:'puff',x:f.x,y:f.y-6,c:'#d8a0ff'});W.ev.push({k:'text',x:f.x,y:f.y-34,s:'분신술!',c:'#d8a0ff',big:1});
  pos.forEach((q,i)=>{W.ev.push({k:'ring',x:q[0],y:q[1],r:18,c:'#d8a0ff',t:.3});if(i===mine){f.x=q[0];f.y=q[1];f.kx=f.ky=0}else{const g=addFoe(W,C.k,q[0],q[1],true,f.lv);g.dx=f.dx;g.dy=f.dy}})}
/* 방패가 서 있는가: 공격을 마친 틈(rec)·비틀거림·기절·빙결·방패가 깨진 동안·분노 뒤에는 내려가 있다 */
function guardUp(f){return !!f.e.guard&&!f.ph&&!f.dead&&!(f.gbT>0)&&f.st!=='rec'&&f.st!=='stag'&&f.st!=='spawn'&&!(f.stunT>0)&&!(f.frzT>0)}
function startPat(W,f,d){
  const pc=W.run&&W.run.pc,PS=pc&&f.pcP||f.e.pats,hot=f.ph||W.map.raid||(W.map.tower||0)>30||pc&&f.e.boss,P=PS.filter((p,i)=>(!p.ph||hot)&&(p.near==null||d<=p.near)&&(p.far==null||d>=p.far)&&(PS.length<3||i!==f.last));if(!P.length)return false;
  const p0=P[Math.floor(W.rng()*P.length)],p=pc?rgPcAmp(p0,W.run.floor):p0;f.last=PS.indexOf(p0);f.pat=p;f.st='wind';f.t=0;f.w=p.w;f.rep=0;aim(W,f);
  if(p.k==='leap'){f.tx=W.pl.x;f.ty=W.pl.y}return true}
/* 바닥 예고 공격(W.haz): 붉은 자리가 차오른 뒤 터진다. 그 순간 안에 있으면 맞는다(회피로 피할 수 있다) */
function hazCirc(W,f,x,y,r,w,mul,col){W.haz.push({k:'c',x,y,r,w,t:0,dmg:f.e.atk*f.am*mul,elem:f.e.elem,lv:f.lv,col:col||'#ff5a4a'})}
function hazLine(W,f,x,y,a,len,wid,w,mul,col){W.haz.push({k:'l',x,y,a,len,wid,w,t:0,dmg:f.e.atk*f.am*mul,elem:f.e.elem,lv:f.lv,col:col||'#ff5a4a'})}
function hazIn(h,x,y,pad){if(h.k==='c')return hyp(x-h.x,y-h.y)<=h.r+(pad||0);const dx=x-h.x,dy=y-h.y,c=Math.cos(h.a),sn=Math.sin(h.a),u=dx*c+dy*sn,v=-dx*sn+dy*c;return u>=0&&u<=h.len&&Math.abs(v)<=h.wid/2+(pad||0)}
function stepHaz(W,dt){if(!W.haz||!W.haz.length)return;const P=W.pl;for(const h of W.haz){h.t+=dt;if(h.t>=h.w&&!h.done){h.done=1;if(!W.over&&hazIn(h,P.x,P.y,2))hurtPlayer(W,h.dmg,h.elem,h.x,h.y,h.lv);
    if(h.k==='c')W.ev.push({k:'ring',x:h.x,y:h.y,r:h.r,c:h.col,t:.25,fill:1});else W.ev.push({k:'line',x:h.x,y:h.y,x2:h.x+Math.cos(h.a)*h.len,y2:h.y+Math.sin(h.a)*h.len,c:h.col,w:h.wid*.5})}}
  W.haz=W.haz.filter(h=>!h.done)}
function aim(W,f){const dx=W.pl.x-f.x,dy=W.pl.y-f.y,d=hyp(dx,dy)||1;f.ax=dx/d;f.ay=dy/d;f.dx=f.ax;f.dy=f.ay}
function ringShots(W,f,n,spd,mul,col,off){for(let i=0;i<n;i++)eShot(W,f,(off||0)+i/n*6.2832,spd,mul,col)}
/* 받아넘기기 따위로 때리던 적이 도중에 끊기면(f.pat이 바뀌면) 뒤처리를 하지 않는다 */
function toRec(f,p){if(f.pat!==p||f.dead)return;f.st='rec';f.t=0}
function doPat(W,f){
  const p=f.pat,P=W.pl,d=hyp(P.x-f.x,P.y-f.y),A=Math.atan2(f.ay,f.ax);
  if(p.k==='arc'){
    W.ev.push({k:'arc',x:f.x,y:f.y-3,a:A,r:p.r,w:p.a,c:'#ff6a5a'});
    if(d<=p.r+5){let da=Math.atan2(P.y-f.y,P.x-f.x)-A;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<=p.a/2&&hurtPlayer(W,f.e.atk*f.am*p.mul,f.e.elem,f.x,f.y,f.lv)&&f.curse)rgCurse(W)}
    if(p.fanN)for(let i=0;i<p.fanN;i++)eShot(W,f,A+(i-(p.fanN-1)/2)*(p.a/p.fanN),p.fanSpd,.7,p.col);
    if(f.pat===p&&p.reps&&++f.rep<p.reps){f.st='wind';f.t=0;f.w=p.w2||p.w;aim(W,f);moveEnt(W,f,f.ax*10,f.ay*10,f.e.r);return}
    toRec(f,p)}
  else if(p.k==='dash'){f.st='act';f.t=0;f.hit=false}
  else if(p.k==='shot'){for(let i=0;i<p.n;i++)eShot(W,f,A+(i-(p.n-1)/2)*p.fan,p.spd,p.mul,p.col);toRec(f,p)}
  else if(p.k==='rain'||p.k==='cross'||p.k==='chase'){   // 바닥 예고 공격: 우두머리는 곧 다시 움직이고, 예고된 자리는 조금 뒤에 터진다
    if(p.say)W.ev.push({k:'text',x:f.x,y:f.y-36,s:p.say,c:p.col||'#ff8a7a',big:1});
    if(p.k==='rain'){for(let i=0;i<p.n;i++){const a=W.rng()*6.2832,r=i?Math.sqrt(W.rng())*p.spread:0;hazCirc(W,f,P.x+Math.cos(a)*r,P.y+Math.sin(a)*r,p.r,p.hw+i*p.gap,p.mul,p.col)}}
    else if(p.k==='cross'){const a0=p.aim?A:0;for(let i=0;i<4;i++)hazLine(W,f,f.x,f.y,a0+i*1.5708,p.len,p.wid,p.hw,p.mul,p.col);
      if(p.second)W.later.push({t:p.hw*.7,f:()=>{if(f.dead)return;for(let i=0;i<4;i++)hazLine(W,f,f.x,f.y,a0+.7854+i*1.5708,p.len,p.wid,p.hw,p.mul,p.col)}})}
    else for(let i=0;i<p.n;i++)W.later.push({t:i*p.gap,f:()=>{if(f.dead||W.over)return;hazCirc(W,f,W.pl.x,W.pl.y,p.r,p.hw,p.mul,p.col)}});
    toRec(f,p)}
  else if(p.k==='ring'){const o=W.rng()*6.28;ringShots(W,f,p.n,p.spd,p.mul,p.col,o);if(p.dbl)W.later.push({t:.3,f:()=>{if(!f.dead&&!W.over)ringShots(W,f,p.n,p.spd*.85,p.mul,p.col,o+3.1416/p.n)}});toRec(f,p)}
  else if(p.k==='slam'||p.k==='leap'){
    if(p.k==='leap'&&!solid(W,f.tx,f.ty,f.e.r)){f.x=f.tx;f.y=f.ty}
    W.ev.push({k:'ring',x:f.x,y:f.y,r:p.r,c:'#ff6a5a',t:.3,fill:1});W.ev.push({k:'shake',v:p.k==='leap'?5:3});
    if(hyp(P.x-f.x,P.y-f.y)<=p.r+4&&hurtPlayer(W,f.e.atk*f.am*p.mul,f.e.elem,f.x,f.y,f.lv)&&f.curse)rgCurse(W);
    if(p.ring)ringShots(W,f,p.ring,p.rspd,.7,p.col,W.rng()*6.28);toRec(f,p)}
  else if(p.k==='spiral'){f.st='act';f.t=0;f.se=0;f.sa=W.rng()*6.28}}
function dotTick(W,f,dt,T,D,K,col){if(f[T]<=0)return false;f[T]-=dt;f[K]+=dt;if(f[K]>=.5){f[K]-=.5;const cor=T==='psnT'&&f.ddnT>0;if(cor&&f.ccd<=0){f.ccd=2.5;W.stats.combo=(W.stats.combo||0)+1;W.ev.push({k:'combo',x:f.x,y:f.y-f.e.r-27,s:'부식',c:'#8fe36a'})}const n=Math.max(1,Math.round(f[D]*.5*(cor?2:1)*(f.openT>0?1.4:1)));f.hp-=n;W.stats.dealt+=n;W.ev.push({k:'hit',x:f.x+(col==='#e04050'?-5:5),y:f.y-f.e.r-2,n,c:col,small:1});if(f.hp<=0){killFoe(W,f);return true}}return false}
function stepFoe(W,f,dt){
  const e=f.e,P=W.pl;
  if(f.dead){f.deadT-=dt;return}
  if(f.wdT>0)f.wdT-=dt;if(f.afx)rgAfxStep(W,f,dt);if(f.e.boss&&W.run&&W.run.rogue)rgBossStep(W,f,dt);   // 12/17 정예 성질
  if(f.flash>0)f.flash-=dt;if(f.ddnT>0)f.ddnT-=dt;if(f.frzT>0)f.frzT-=dt;if(f.slowT>0)f.slowT-=dt;
  if(f.lightT>0)f.lightT-=dt;if(f.unbT>0)f.unbT-=dt;if(f.cutT>0)f.cutT-=dt;if(f.sealT>0)f.sealT-=dt;if(f.markT>0)f.markT-=dt;if(f.openT>0)f.openT-=dt;if(f.ccd>0)f.ccd-=dt;if(f.hapCd>0)f.hapCd-=dt;if(f.gbT>0)f.gbT-=dt;if(f.starT>0)f.starT-=dt;if(f.grogT>0)f.grogT-=dt;if(f.spT>0)f.spT-=dt;if(f.plumT>0){f.plumT-=dt;if(f.plumT<=0)f.plum=0}
  if(dotTick(W,f,dt,'psnT','psnD','psnTick','#8fe36a')||dotTick(W,f,dt,'bldT','bldD','bldTick','#e04050'))return;
  if(f.dmy){f.kx=f.ky=0;f.stunT=0;f.st='idle';return}   // 마을 허수아비: 밀리지도 움직이지도 않는다
  if(f.kx||f.ky){moveEnt(W,f,f.kx*dt*9,f.ky*dt*9,e.r);const k=Math.max(0,1-dt*9);f.kx*=k;f.ky*=k;if(Math.abs(f.kx)+Math.abs(f.ky)<.5)f.kx=f.ky=0}
  if(f.st==='spawn'){f.t+=dt;if(f.t>=.7){f.st='idle';f.t=0}return}
  if(f.stunT>0){f.stunT-=dt;f.mv=false;return}
  if(f.slowT>0)dt*=1-f.slow;
  const dx=P.x-f.x,dy=P.y-f.y,d=hyp(dx,dy)||1;f.mv=false;
  if(e.life){f.lifeT=(f.lifeT||0)+dt;if(f.lifeT>=e.life){f.dead=true;f.deadT=.3;f.pat=null;W.ev.push({k:'puff',x:f.x,y:f.y-6,c:'#d8a0ff'});return}}   // 분신은 얼마 뒤 사라진다
  if(e.boss&&!f.ph&&f.hp<f.max*.5){f.ph=1;const G=e.rage||{};W.ev.push({k:'text',x:f.x,y:f.y-34,s:G.say||'채주가 분노한다!',c:'#ff7a6a',big:1});W.ev.push({k:'shake',v:5});
    (G.add||['archer','archer']).forEach((k,i)=>addFoe(W,k,f.x+(i%2?56:-56),f.y,true,f.lv));if(e.clone)f.clT=0}
  if(!f.aggro||W.over){
    if(!W.over&&d<e.sight){wake(W,f);return}
    f.wt-=dt;if(f.wt<=0){f.wt=1.5+W.rng()*2.5;const a=W.rng()*6.28,r=W.rng()*26;f.wx=f.hx+Math.cos(a)*r;f.wy=f.hy+Math.sin(a)*r}
    const wx=f.wx-f.x,wy=f.wy-f.y,wd=hyp(wx,wy);if(f.wx&&wd>3){f.dx=wx/wd;f.dy=wy/wd;moveEnt(W,f,f.dx*e.spd*.35*dt,f.dy*e.spd*.35*dt,e.r);f.mv=true}
    return}
  if(!W.map.room&&hyp(f.x-f.hx,f.y-f.hy)>230&&d>110&&f.st==='idle'){f.aggro=false;f.hp=f.max;f.wx=f.hx;f.wy=f.hy;return}
  const sp=e.spd*(f.ph?(e.rageSpd||1.2):1)*(f.spK||1);
  if(e.clone){f.clT=(f.clT==null?4:f.clT)-dt;if(f.clT<=0&&f.st==='idle'){f.clT=e.clone.every;cloneOut(W,f);return}}
  const rgx=W.run&&W.run.rogue&&!e.boss;
  if(rgx&&f.st!=='act'){let sx=0,sy=0;for(const g of W.foes){if(g===f||g.dead||g.e.boss)continue;const ex=f.x-g.x,ey=f.y-g.y,q=ex*ex+ey*ey;if(q>0&&q<676){const l=Math.sqrt(q);sx+=ex/l*(26-l)/26;sy+=ey/l*(26-l)/26}}if(sx||sy)moveEnt(W,f,sx*55*dt,sy*55*dt,e.r)}   // 12/9 로그라이크: 적끼리 붙지 않게 서로 민다
  if(f.st==='idle'){
    f.cd-=dt*(f.ph?1.5:1);f.dx=dx/d;f.dy=dy/d;
    if(d>e.range){let ux=f.dx,uy=f.dy;const st=W.run&&W.run.rogue&&W.map.room?rgSteer(W,f):null;if(st){ux=st[0];uy=st[1]}else if(rgx){if(f.fa==null)f.fa=(hash(f.hx|0,f.hy|0,5)-.5)*1.8;const a=f.fa*Math.min(1,Math.max(0,(d-34)/110)),ca=Math.cos(a),sa=Math.sin(a);ux=f.dx*ca-f.dy*sa;uy=f.dx*sa+f.dy*ca}   // 로그라이크: 저마다 다른 쪽으로 돌아 들어온다(에워싸기)
      moveEnt(W,f,ux*sp*dt,uy*sp*dt,e.r);f.mv=true}
    else if(e.keep&&d<e.keep){moveEnt(W,f,-f.dx*sp*.8*dt,-f.dy*sp*.8*dt,e.r);f.mv=true}
    else if(e.keep){const s=Math.floor(f.hx+f.hy)%2?1:-1;moveEnt(W,f,-f.dy*s*sp*.4*dt,f.dx*s*sp*.4*dt,e.r);f.mv=true}
    if(f.cd<=0&&d<=Math.max(e.range+14,e.boss?200:0)){if(!startPat(W,f,d))f.cd=.3}}
  else if(f.st==='wind'){if(!f.pat){f.st='idle';return}f.t+=dt;if(f.pat.k==='leap')f.z=Math.sin(Math.min(1,f.t/f.w)*3.1416)*26;if(f.t>=f.w){f.z=0;doPat(W,f)}}
  else if(f.st==='act'){const p=f.pat;if(!p){f.st='idle';return}f.t+=dt;
    if(p.k==='dash'){const ok=moveEnt(W,f,f.ax*p.spd*dt,f.ay*p.spd*dt,e.r);f.mv=true;
      if(!f.hit&&hyp(P.x-f.x,P.y-f.y)<e.r+8){if(hurtPlayer(W,e.atk*f.am*p.mul,e.elem,f.x,f.y,f.lv)){f.hit=true;if(f.curse)rgCurse(W)}}
      if(f.pat===p&&(!ok||f.t>=p.len/p.spd)){f.st='rec';f.t=0;if(!ok)W.ev.push({k:'shake',v:2})}}
    else if(p.k==='spiral'){f.se-=dt;while(f.se<=0){f.se+=p.rate;for(let i=0;i<p.arms;i++)eShot(W,f,f.sa+i/p.arms*6.2832,p.spd,p.mul,p.col);f.sa+=.34}
      if(f.t>=p.dur){f.st='rec';f.t=0}}}
  else if(f.st==='rec'){if(!f.pat){f.st='idle';return}f.t+=dt;if(f.t>=f.pat.rec){f.st='idle';f.cd=f.pat.cd*FOE_CD*(.8+W.rng()*.4)*(f.curse?RG_CURSE_CD:1);f.pat=null}}
  else if(f.st==='stag'){f.t-=dt;if(f.t<=0){f.st='idle';f.cd=Math.max(f.cd,.35)}}}

/* ── 플레이어 ── */
function justOk(W,M,s){const p=W.pl;W.slow=.5;W.stats.just++;W.life.just++;hapAdd(W,8);M.qi=Math.min(100,M.qi+15);if(M.c.pas.k==='justBuff')M.jbT=6;if(M.c.sk0==='kunlun'&&smLv(W,'kunlun')>=5)M.skCd=Math.max(0,M.skCd-1.5);if(M.fx.just){M.bAtk=Math.max(M.bAtkT>0?M.bAtk:0,.4);M.bAtkT=Math.max(M.bAtkT||0,5)}if(M.c.pas.k==='justTeam')for(const m of W.party){m.bAtk=Math.max(m.bAtkT>0?m.bAtk:0,M.pv);m.bAtkT=6}W.ev.push({k:'text',x:p.x,y:p.y-30,s,c:'#fff',big:1});W.ev.push({k:'just'});n3Just(W,M);if(M.rg)rgJust(W,M)}
/* 레벨 차: 적이 나보다 3 이상 높으면, 넘는 레벨마다 내가 주는 피해 -9%(최저 25%), 받는 피해 +13%. 2 차이까지(던전 권장 레벨로 보스를 만날 때)와 낮은 적은 그대로 */
const LV_DEAL=.09,LV_TAKE=.13,LV_FREE=2;
function hurtPlayer(W,raw,elem,sx,sy,lv){
  const p=W.pl,M=W.party[W.act];if(W.over||W.done)return false;if(lv>M.lv+LV_FREE)raw*=1+LV_TAKE*(lv-M.lv-LV_FREE);if(W.run&&W.run.sect&&!W.run.sn)raw*=1.3;
  if(M.c.sk0==='beggar'&&smLv(W,'beggar')>=1){let n=0;for(const g of W.foes)if(!g.dead&&hyp(g.x-p.x,g.y-p.y)<64)n++;raw*=1-smv(W,'beggar')*Math.min(5,n)}
  if(n3Guard(W,M))return false;
  if(p.parryT>0){const o=p.parry;p.parryT=0;p.inv=.6;justOk(W,M,'받아넘김!');PRIM.ring(W,M,o,'sk');return false}
  if(p.inv>0){if(p.st==='dodge'&&!p.just){p.just=true;justOk(W,M,'간발!');if(M.rg&&M.rg.mod&&M.rg.mod.guiInv)p.inv=Math.max(p.inv,1);if(M.rg&&M.rg.mod&&M.rg.mod.setCp)M.rg.jsT=W.t+2}return false}
  let dmg=Math.max(1,Math.round(raw*100/(100+M.def)*elemMul(elem,M.c.elem)*(1-(M.fx.dr||0))*(M.c.pas.k==='dr'?1-M.pv:1)*(M.bDrT>0?1-M.bDr:1)*(1-((M.bk&&M.bk.dr)||0))*(1-((W.tp&&W.tp.dr)||0))));
  if(p.shield>0){const a=Math.min(p.shield,dmg);p.shield-=a;dmg-=a;W.ev.push({k:'text',x:p.x,y:p.y-26,s:'막음',c:'#f0c040'});if(p.shield<=0)n3Hurt(W,M,0,1)}
  if(dmg>0&&M.c.grit)M.grit=Math.min(5+dvn(M,'gritN'),(M.grit||0)+1);if(M.rg)dmg=rgHurt(W,M,dmg,sx,sy);n3Hurt(W,M,dmg,0);
  if(dmg>0){M.hp-=dmg;if(M.hp<=0&&M.formT>0&&M.c.form&&M.c.form.undying)M.hp=1;W.stats.taken+=dmg;W.ev.push({k:'phit',x:p.x,y:p.y-20,n:dmg});W.ev.push({k:'shake',v:3})}
  p.inv=Math.max(.45,M.rg&&M.rg.invNext||0);if(M.rg)M.rg.invNext=0;const d=hyp(p.x-sx,p.y-sy)||1;moveEnt(W,p,(p.x-sx)/d*6,(p.y-sy)/d*6,5);
  if(M.hp<=0&&M.awk&&M.rg&&!M.awkUsed&&typeof RG_AWK!=='undefined'){   // 각성 불굴: 판마다 한 번, 쓰러지는 대신 되살아나며 주변을 쓸어버리고 기가 가득 찬다
    M.awkUsed=1;M.hp=Math.round(M.max*RG_AWK.rev);M.qi=100;p.inv=RG_AWK.inv;W.slow=.6;W.ev.push({k:'ring',x:p.x,y:p.y,r:RG_AWK.revR,c:M.c.c,t:.6,fill:1});W.ev.push({k:'ring',x:p.x,y:p.y,r:RG_AWK.revR*.6,c:'#ffffff',t:.4});W.ev.push({k:'shake',v:7});W.ev.push({k:'text',x:p.x,y:p.y-34,s:'각성 — 불굴',c:'#ffe45a',big:1});
    for(const f of foesIn(W,p.x,p.y,RG_AWK.revR))burst(W,f,M,'각성',RG_AWK.revMul,M.c.c)}
  if(M.hp<=0){
    const R=W.party.find(m=>m.c.pas.k==='revive');
    if(W.revive>0&&R){W.revive=0;M.hp=Math.round(M.max*.35);p.inv=1.4;W.ev.push({k:'ring',x:p.x,y:p.y,r:44,c:'#f0c040',t:.5});W.ev.push({k:'text',x:p.x,y:p.y-32,s:R.c.pas.n+' — 되살아났다',c:'#f0c040',big:1})}
    else{M.hp=0;M.dead=true;W.stats.falls++;const n=W.party.findIndex(m=>!m.dead);
      if(n<0){W.over=true;p.st='idle';W.ev.push({k:'over'})}
      else{W.act=n;p.st='idle';p.combo=0;p.inv=1.2;p.shield=0;p.hide=false;W.ev.push({k:'swap',x:p.x,y:p.y,c:W.party[n].c.c});W.ev.push({k:'text',x:p.x,y:p.y-32,s:M.c.n+' 쓰러짐',c:'#ff7a6a'})}}}
  return true}
function trySwap(W,i){const p=W.pl,M=W.party[i],out=W.party[W.act];if(!M||M.dead||i===W.act||W.swapCd>0||W.over||p.st==='cast')return false;
  W.act=i;W.swapCd=1;p.st='idle';p.combo=0;p.buf=0;p.inv=Math.max(p.inv,.3);p.shield=0;p.parryT=0;
  W.ev.push({k:'swap',x:p.x,y:p.y,c:M.c.c});W.ev.push({k:'ring',x:p.x,y:p.y,r:34,c:M.c.c,t:.25});
  if(M.c.pas.k==='swapHeal')for(const m of W.party)healM(W,m,m.max*M.pv,m!==M);
  // 나가는 사람(★4)의 지원
  let stun=0;const O=out&&!out.dead?out.c.pas:null,v=out?out.pv:0;
  if(O&&O.k.slice(0,3)==='out'){W.ev.push({k:'text',x:p.x,y:p.y-34,s:O.n,c:out.c.c});
    if(O.k==='outCrit'){M.bCrit=v;M.bCritT=6}else if(O.k==='outAtk'){M.bAtk=Math.max(M.bAtkT>0?M.bAtk:0,v);M.bAtkT=6}else if(O.k==='outShield'){p.shield=Math.round(M.max*v);p.shieldT=6}
    else if(O.k==='outStun')stun=v;else if(O.k==='outHaste'){M.bHaste=Math.max(M.bHasteT>0?M.bHaste:0,v);M.bHasteT=5}else if(O.k==='outQi')M.qi=Math.min(100,M.qi+v)
    else if(O.k==='outLs'){M.bLs=v;M.bLsT=6}else if(O.k==='outDr'){M.bDr=v;M.bDrT=6}
    else if(O.k==='outDdn')for(const f of foesIn(W,p.x,p.y,70)){f.ddn=Math.max(f.ddnT>0?f.ddn:0,v);f.ddnT=Math.max(f.ddnT,5)}}
  let hitN=0;for(const f of foesIn(W,p.x,p.y,stun?48:34)){const d=hyp(f.x-p.x,f.y-p.y)||1;hurtFoe(W,f,1.0,{kb:16,dx:(f.x-p.x)/d,dy:(f.y-p.y)/d,qi:2,src:'sk',stun});hitN++}
  if(M.fx.wish){M.qi=Math.min(100,M.qi+20);W.ev.push({k:'ring',x:p.x,y:p.y,r:58,c:'#f0c070',t:.35,fill:1});for(const f of foesIn(W,p.x,p.y,58)){hurtFoe(W,f,1.5,{mi:i,src:'sk',wp:1,stag:1});hitN++}}
  if(hitN)hapAdd(W,5);   // 교체하며 적을 치면 합격 게이지가 더 찬다
  return true}
/* 조준 — W.aimMode 세 가지 (셋 다 남기고 개인 설정으로 고른다):
   auto 가장 가까운 적 · dir 조이스틱을 민 쪽(±53도쯤)의 적 먼저, 없으면 민 방향 그대로, 서 있으면 가까운 적
   drag 공격 단추를 끌면 그 방향(p.aiming), 끌지 않으면 auto와 같다 */
/* 자동 공격(개인 설정): 멈춰 서 있고, 덤벼드는 적이 평타 사거리 안에 있으면 평타가 저절로 나간다. 움직이는 동안은 나가지 않는다 */
function autoFoe(W,C){const p=W.pl,R=C.combo[0].rng+6;for(const f of W.foes){if(f.dead||f.st==='spawn'||!(f.aggro||W.map.room))continue;if(hyp(f.x-p.x,f.y-p.y)-f.e.r<=R)return f}return null}
function face(W,range){const p=W.pl,mode=W.aimMode||'dir';
  if((mode==='drag'||p.mouse)&&p.aiming){p.fx=p.aimx;p.fy=p.aimy;return null}   // 끌어서 조준 · 마우스로 겨눈 방향
  const byDir=mode==='dir'&&p.mvg;let b=null,bs=1e9;
  for(const f of W.foes){if(f.dead||f.st==='spawn')continue;const dx=f.x-p.x,dy=f.y-p.y,dd=hyp(dx,dy)||1,d=dd-f.e.r;if(d>range)continue;let sc=d;
    if(byDir){const c=(dx*p.mdx+dy*p.mdy)/dd;if(c<.6&&d>14)continue;sc=d*(1.7-c)}
    if(sc<bs){bs=sc;b=f}}
  if(b){const dx=b.x-p.x,dy=b.y-4-p.y,d=hyp(dx,dy)||1;p.fx=dx/d;p.fy=dy/d}else if(p.mvg){p.fx=p.mdx;p.fy=p.mdy}
  return b}
function pShot(W,h,ang,mi,src){const p=W.pl;W.shots.push({side:'p',x:p.x+Math.cos(ang)*8,y:p.y-5+Math.sin(ang)*8,vx:Math.cos(ang)*h.spd,vy:Math.sin(ang)*h.spd,r:h.r,life:h.rng/h.spd,T:h.rng/h.spd,mul:h.mul,
  pierce:h.pierce||W.party[mi].fx.pierce,kb:h.kb,fx:h.fx||'slash',psn:h.psn,slow:h.slow,bleed:h.bleed,frz:h.frz,fin:h.fin,heavy:h.heavy,prc:h.prc,seal:h.seal,src:src||'atk',mi,hit:[],a:ang});if(src==='art'&&typeof rgModShot==='function')rgModShot(W,W.shots[W.shots.length-1])}
function cast(W,dur,tl){const p=W.pl;p.st='cast';p.t=0;p.dur=dur;p.tl=tl;p.ti=0;p.vx=p.vy=0}
function clearShots(W,x,y,r){let n=0;W.shots=W.shots.filter(s=>{if(s.side==='e'&&hyp(s.x-x,s.y-y)<r){n++;W.ev.push({k:'puff',x:s.x,y:s.y,c:s.col});return false}return true});return n}
const hitOpt=(o,src,x)=>Object.assign({src,kb:o.kb,stag:o.stag,stun:o.stun,frz:o.frz,slow:o.slow,slowT:o.slowT,bleed:o.bleed,bleedT:o.bleedT,psn:o.psn,psnT:o.psnT,ddn:o.ddn,ddnT:o.ddnT,crit:o.crit,ls:o.ls,heavy:o.heavy,prc:o.prc,unb:o.unb,seal:o.seal,brk:o.brk,maki:o.maki,qi:src==='sk'?2:0},x);
function segHit(W,M,x1,y1,x2,y2,w,mul,o,src){const ux=x2-x1,uy=y2-y1,L=hyp(ux,uy)||1;let n=0;
  for(const f of W.foes){if(f.dead||f.st==='spawn')continue;const t=Math.max(0,Math.min(1,((f.x-x1)*ux+(f.y-4-y1)*uy)/(L*L))),d=hyp(x1+ux*t-f.x,y1+uy*t-(f.y-4));
    if(d<w+f.e.r){n++;W.ev.push({k:'cut',x:f.x,y:f.y-6,a:Math.atan2(uy,ux)+.5,c:M.c.c});hurtFoe(W,f,mul,hitOpt(o,src,{dx:ux/L,dy:uy/L}))}}return n}
/* 기술을 이루는 작은 동작들 */
const PRIM={
  ring(W,M,o,src){const p=W.pl;
    if(!o.quiet){W.ev.push({k:'ring',x:p.x,y:p.y,r:o.r,c:M.c.c,t:o.fill?.5:.3,fill:o.fill});W.ev.push({k:'shake',v:o.fill?6:2})}
    if(o.clear)clearShots(W,p.x,p.y,o.clear);
    for(const f of foesIn(W,p.x,p.y,o.r)){const d=hyp(f.x-p.x,f.y-p.y)||1;if(o.cut)W.ev.push({k:'cut',x:f.x,y:f.y-6,a:W.rng()*6.28,c:M.c.c});hurtFoe(W,f,o.mul,hitOpt(o,src,{dx:(f.x-p.x)/d,dy:(f.y-p.y)/d}))}},
  maki(W,M,o,src){const n=Math.floor(M.maki);if(!(M.formT>0&&M.c.form&&M.c.form.maki))M.maki=0;PRIM.ring(W,M,Object.assign({},o,{r:o.r+(o.grow||0)*n,mul:o.mul+o.per*n,fill:n>=3,kb:10+n*4,maki:1}),src);if(n)W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-30,s:'마기 '+n,c:M.c.c})},
  beam(W,M,o,src){const p=W.pl,A=Math.atan2(p.fy,p.fx)+(o.ang||0),x2=p.x+Math.cos(A)*o.len,y2=p.y-5+Math.sin(A)*o.len;
    W.ev.push({k:'line',x:p.x,y:p.y-5,x2,y2,c:M.c.c,w:o.w});if(o.clear)clearShots(W,p.x,p.y,o.clear);if(o.w>=14)W.ev.push({k:'shake',v:o.w>=20?5:3});
    segHit(W,M,p.x,p.y-5,x2,y2,o.w,o.mul,o.noprc?o:Object.assign({prc:1},o),src)},
  shots(W,M,o,src){const p=W.pl,A=Math.atan2(p.fy,p.fx);for(let i=0;i<o.n;i++)pShot(W,o,o.ring?(o.off||0)+i/o.n*6.2832:A+(i-(o.n-1)/2)*(o.fan||0),W.act,src);W.ev.push({k:'swing',fx:o.fx||'slash',a:A,fin:1,c:M.c.c})},
  dash(W,M,o){const p=W.pl;face(W,100);p.inv=Math.max(p.inv,o.inv||.4);p.dsx=p.x;p.dsy=p.y;p.vx=p.fx*o.spd;p.vy=p.fy*o.spd},
  dashHit(W,M,o,src){const p=W.pl;p.vx=p.vy=0;W.ev.push({k:'line',x:p.dsx,y:p.dsy-5,x2:p.x,y2:p.y-5,c:M.c.c,w:6});segHit(W,M,p.dsx,p.dsy-5,p.x,p.y-5,o.w,o.mul,o,src)},
  zone(W,M,o,src){const p=W.pl,f=face(W,o.rng||120),x=f?f.x:p.x+p.fx*56,y=f?f.y:p.y+p.fy*56;W.zones.push({x,y,r:o.r,T:o.T,t:0,tick:0,mi:W.act,o,col:o.col||M.c.c,src});if(o.frz0)for(const g of foesIn(W,x,y,o.r))hurtFoe(W,g,o.mul,{src,frz:o.frz0});W.ev.push({k:'ring',x,y,r:o.r,c:o.col||M.c.c,t:.3})},
  buff(W,M,o){if(o.atk){M.bAtk=o.atk;M.bAtkT=o.T}if(o.haste){M.bHaste=o.haste;M.bHasteT=o.T}if(o.ls){M.bLs=o.ls;M.bLsT=o.T}W.ev.push({k:'swap',x:W.pl.x,y:W.pl.y,c:M.c.c})},
  heal(W,M,o){const p=W.pl;for(const m of (o.all?W.party:[M]))healM(W,m,m.max*o.pct,true);W.ev.push({k:'text',x:p.x,y:p.y-34,s:o.all?'아군 모두 회복':'회복',c:'#9fe89a'})},
  shield(W,M,o){const p=W.pl;p.shield=Math.round(M.max*o.pct);p.shieldT=o.T},
  blink(W,M,o,src,tgt){const p=W.pl,f=tgt||face(W,o.rng||130);p.inv=Math.max(p.inv,o.inv||.3);p.bx0=p.x;p.by0=p.y;if(!f)return;const ox=p.x,oy=p.y;
    for(const s of [1,-1]){const x=f.x-f.dx*(f.e.r+13)*s,y=f.y-f.dy*(f.e.r+13)*s;if(!solid(W,x,y,5)){p.x=x;p.y=y;break}}
    const dx=f.x-p.x,dy=f.y-p.y,d=hyp(dx,dy)||1;p.fx=dx/d;p.fy=dy/d;W.ev.push({k:'swap',x:ox,y:oy,c:M.c.c});W.ev.push({k:'dust',x:p.x,y:p.y})},
  cost(W,M,o){const n=Math.min(M.hp-1,Math.round(M.max*o.hp));if(n>0){M.hp-=n;W.ev.push({k:'text',x:W.pl.x-8,y:W.pl.y-22,s:'-'+n,c:'#e04050',small:1})}},
  gauge(W,M,o){M.maki=Math.min(5,M.maki+o.n)},
  /* ── ★5의 장치 ── */
  stackCuts(W,M,o,src){const p=W.pl,n=o.base+Math.floor(M.stk/o.per);M.stk=0;                                    // 매설화: 쌓인 만큼 벤다
    for(let i=0;i<n;i++)W.later.push({t:i*.11,f:()=>{if(W.party[W.act]===M)PRIM.ring(W,M,{r:o.r,mul:o.mul,cut:1,quiet:1},src);if(i%2===0)W.ev.push({k:'petal',x:p.x,y:p.y,r:o.r})}});
    W.later.push({t:n*.11+.08,f:()=>{if(W.party[W.act]!==M)return;p.hide=false;PRIM.ring(W,M,{r:o.r,mul:o.end,kb:20,stag:1,clear:o.r+6},src)}});W.ev.push({k:'text',x:p.x,y:p.y-34,s:n+'연참',c:M.c.c,big:1})},
  assist(W,M,o){W.assist=W.assist.filter(a=>a.k!==o.k);W.assist.push({k:o.k,T:o.T,icd:0,mi:W.act,o});W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-44,s:o.name+' '+o.T+'초',c:M.c.c})},
  field(W,M,o){const p=W.pl;W.fields=[{x:p.x,y:p.y,r:o.r,T:o.T,t:0,tick:0,o,col:M.c.c}]},                          // 정혜: 불광 장판
  shadow(W,M,o,src){const p=W.pl,x0=p.bx0,y0=p.by0;if(x0==null||hyp(x0-p.x,y0-p.y)<8)return;W.ev.push({k:'ghost',x:x0,y:y0,art:M.c.art,T:o.delay});       // 설연: 잔영
    W.later.push({t:o.delay,f:()=>{W.ev.push({k:'line',x:x0,y:y0-5,x2:p.x,y2:p.y-5,c:M.c.c,w:7});segHit(W,M,x0,y0-5,p.x,p.y-5,18,o.mul,{},src)}})},
  form(W,M,o){M.formT=o.T;if(o.haste){M.bHaste=o.haste;M.bHasteT=o.T}if(o.ls){M.bLs=o.ls;M.bLsT=o.T}if(M.c.form.maki)M.maki=5;W.ev.push({k:'swap',x:W.pl.x,y:W.pl.y,c:M.c.c})},
  toggle(W,M){M.mode=!M.mode;M.drain=0;W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-34,s:M.mode?'혈마 — 켬':'혈마 — 끔',c:M.c.c,big:1});W.ev.push({k:'ring',x:W.pl.x,y:W.pl.y,r:30,c:M.c.c,t:.3})},
  markPop(W,M,o,src){const p=W.pl,t=W.foes.find(f=>!f.dead&&f.markT>0);                                           // 야희: 표식 → 터뜨리기
    if(t){PRIM.blink(W,M,{inv:.4},src,t);t.markT=0;M.skCd=o.cd;for(let i=0;i<3;i++)W.ev.push({k:'cut',x:t.x,y:t.y-6,a:i*2.1,c:M.c.c});const d=hyp(t.x-p.x,t.y-p.y)||1;hurtFoe(W,t,o.mul,{src,stag:1,dx:(t.x-p.x)/d,dy:(t.y-p.y)/d,kb:10,qi:3})}
    else{const f=face(W,o.rng);if(!f){M.skCd=0;return}f.markT=8+dvv(M,'markT');W.ev.push({k:'line',x:p.x,y:p.y-5,x2:f.x,y2:f.y-5,c:M.c.c,w:3});hurtFoe(W,f,.6,{src,qi:1});W.ev.push({k:'text',x:f.x,y:f.y-f.e.r-20,s:'표식',c:M.c.c})}},
  turret(W,M,o){const p=W.pl;W.turrets=[{x:p.x+p.fx*14,y:p.y+p.fy*14,T:o.T,cd:.3,mi:W.act,o}];W.ev.push({k:'dust',x:p.x+p.fx*14,y:p.y+p.fy*14})},   // 당화린: 기관
  parry(W,M,o){const p=W.pl;p.parryT=o.T;p.parry=o},
  pull(W,M,o){const p=W.pl;for(const f of foesIn(W,p.x,p.y,o.r)){if(f.e.armor)continue;const dx=p.x-f.x,dy=p.y-f.y,d=hyp(dx,dy)||1,s=Math.max(0,d-26)/4;for(let i=0;i<4;i++)moveEnt(W,f,dx/d*s,dy/d*s,f.e.r)}W.ev.push({k:'ring',x:p.x,y:p.y,r:o.r,c:M.c.c,t:.35,inw:1})}};
/* 변형(로그라이크 15명): 같은 문파 다른 ★5의 기술·궁극기를 대표가 쓴다. 돌파가 모자라면 제 것으로 돌아간다 */
function fmSrc(M,kind){if(!M.fm||typeof RG_KIN15==='undefined')return M.id;const i=M.fm[kind]|0,k=RG_KIN15[M.id];return i&&k&&k[i-1]&&(M.brk||0)>=RG_FORM_BRK[kind][i]?k[i-1]:M.id}
const fmSk=M=>CHARS[fmSrc(M,0)].sk,fmUlt=M=>CHARS[fmSrc(M,1)].ult;
function runSkill(W,M,S,src){const p=W.pl,mi=W.act,tl=S.tl.slice().sort((a,b)=>a[0]-b[0]).map(e=>[e[0],()=>{if(W.party[W.act]===M)PRIM[e[1]](W,M,(typeof awkO==='function'?awkO:(w,m,o)=>o)(W,M,M.bk.dur&&e[2]&&e[2].T?Object.assign({},e[2],{T:+(e[2].T*(1+M.bk.dur)).toFixed(1)}):e[2],src),src)}]);
  face(W,M.c.aim);if(src==='sk')W.ev.push({k:'skfx',id:S===M.c.sk2?M.id:S.oid||M.id,s2:S===M.c.sk2,x:p.x,y:p.y,ax:p.fx,ay:p.fy,mk:M.maki||0,on:!M.mode});   // 기술 연출(그림만)
  if(S.inv)p.inv=Math.max(p.inv,S.inv);if(S.hide)p.hide=true;cast(W,S.dur,tl)}
function stepPlayer(W,dt,I){
  const p=W.pl;let M=W.party[W.act],C=M.c;
  if(p.inv>0)p.inv-=dt;if(p.dodgeCd>0)p.dodgeCd-=dt;dgStep(W,dt);atkMoStep(W,dt);if(W.swapCd>0)W.swapCd-=dt;if(p.comboT>0){p.comboT-=dt;if(p.comboT<=0)p.combo=0}
  if(p.shieldT>0){p.shieldT-=dt;if(p.shieldT<=0)p.shield=0}if(p.parryT>0)p.parryT-=dt;if(p.dbT>0)p.dbT-=dt;
  for(const m of W.party){if(m.wcd>0)m.wcd-=dt;if(m.skCd>0)m.skCd-=dt;if(m.bAtkT>0)m.bAtkT-=dt;if(m.bHasteT>0)m.bHasteT-=dt;if(m.bLsT>0)m.bLsT-=dt;if(m.jbT>0)m.jbT-=dt;if(m.bCritT>0)m.bCritT-=dt;if(m.bDrT>0)m.bDrT-=dt;if(m.formT>0){m.formT-=dt;if(m.c.form&&m.c.form.maki)m.maki=5}}
  if(M.mode&&M.c.mode&&!W.over){M.drain+=M.max*M.c.mode.drain*dt;if(M.drain>=1){const n=Math.floor(M.drain);M.drain-=n;M.hp=Math.max(1,M.hp-n)}if(M.hp<M.max*.1){M.mode=false;W.ev.push({k:'text',x:p.x,y:p.y-34,s:'혈마가 풀렸다',c:M.c.c})}}
  if(W.over){I.joint=I.atkP=I.dodge=I.skill=I.ult=false;I.swap=-1;p.qSk=p.qUlt=0;return}
  if(I.swap>=0){trySwap(W,I.swap);I.swap=-1;M=W.party[W.act];C=M.c}
  // 기술·궁극기 단추는 0.4초 동안 기억해 둔다(공격 도중에 눌러도 끝나자마자 나간다)
  if(I.skill){p.qSk=.4;I.skill=false}if(I.ult){p.qUlt=.4;I.ult=false}if(p.qSk>0)p.qSk-=dt;if(p.qUlt>0)p.qUlt-=dt;
  const mm=hyp(I.mx,I.my),moving=mm>.15,mx=moving?I.mx/mm:0,my=moving?I.my/mm:0,amt=Math.min(1,mm);
  p.mvg=moving;p.mdx=mx;p.mdy=my;if(C.focus){if(moving||p.st==='dodge')M.focT=0;else M.focT=Math.min(C.focus.max+dvn(M,'focMax'),(M.focT||0)+dt);const n=Math.floor(M.focT||0);if(n>(M.foc||0))W.ev.push({k:'text',x:p.x,y:p.y-30,s:'집중 '+n,c:C.c,small:1});M.foc=n}p.aiming=!!I.aiming;p.mouse=!!I.mouse;if(p.aiming){p.aimx=I.ax;p.aimy=I.ay}
  const dodge=()=>{I.dodge=false;if(p.dodgeCd>0)return false;const l=hyp(mx,my);if(l>0){p.fx=mx/l;p.fy=my/l}
    p.st='dodge';p.t=0;p.inv=.36+(M.rg&&M.rg.mod&&M.rg.mod.justW||0);if(C.sk0==='kunlun'&&smLv(W,'kunlun')>=1){M.bHaste=Math.max(M.bHasteT>0?M.bHaste:0,smv(W,'kunlun'));M.bHasteT=Math.max(M.bHasteT,smLv(W,'kunlun')>=3?4:3)}p.dodgeCd=.6*(C.pas.k==='dodgeCd'?1-C.pas.v:1);p.just=false;p.vx=p.fx*235;p.vy=p.fy*235;p.buf=0;p.parryT=0;if(C.pas.k==='dodgeBuff')p.dbT=2.2;W.ev.push({k:'dust',x:p.x,y:p.y});W.ev.push({k:'dodge',x:p.x,y:p.y,fx:p.fx,fy:p.fy});return true};
  if(p.st==='idle'){
    if(I.joint){I.joint=false;if(doJoint(W))return}
    if(p.qUlt>0){p.qUlt=0;if(M.qi>=100){const B=M.bk;M.qi=B.refund||0;if(B.fury){M.bAtk=Math.max(M.bAtkT>0?M.bAtk:0,B.fury[0]);M.bAtkT=B.fury[1]}if(B.ultCd)M.skCd=0;if(B.ultHeal)for(const m of W.party)if(!m.dead)m.hp=Math.min(m.max,m.hp+m.max*B.ultHeal);if(B.ultShield){p.shield=Math.max(p.shield||0,Math.round(M.max*B.ultShield));p.shieldT=8}if(M.fx.mount){for(const m of W.party)if(!m.dead)m.hp=Math.min(m.max,m.hp+Math.round(m.max*.15));hapAdd(W,20);W.ev.push({k:'ring',x:p.x,y:p.y,r:50,c:'#9fe0a0',t:.4})}   // 한계돌파 효과(궁극기를 쓸 때)
      const fxm=W.ultFx||'always';if(fxm==='always'||(fxm==='first'&&!M.cutSeen)){M.cutSeen=true;W.freeze=.75;W.ev.push({k:'cutin',mi:W.act})}   // 궁극기 컷인: 매번 / 방마다 처음만 / 끔 (개인 설정)
      const U=fmUlt(M);W.ev.push({k:'ultfx',id:U.oid||M.id,dur:U.dur});runSkill(W,M,U,'ult');n3Ult(W,M);if(M.rg&&M.rg.fin)M.rg.qFin=U.dur+2.5;
      if(C.star===5&&M.brk>=BRK_MAX){const mi=W.act;W.later.push({t:U.dur+.06,f:()=>{if(W.over||M.dead)return;const q=W.pl;W.ev.push({k:'geuk',x:q.x,y:q.y,c:C.c});W.ev.push({k:'text',x:q.x,y:q.y-52,s:'극의',c:'#ffe45a',big:1});for(const f of foesIn(W,q.x,q.y,125)){const d=hyp(f.x-q.x,f.y-q.y)||1;hurtFoe(W,f,GEUK_MUL,{mi,src:'ult',crit:true,stag:1,kb:20,dx:(f.x-q.x)/d,dy:(f.y-q.y)/d})}}})}   // 풀돌 ★5: 궁극기 끝에 「극의」 한 방
      return}}
    if(p.qSk>0){p.qSk=0;const SKF=fmSk(M),emp=SKF===C.sk&&C.sk2&&C.stk&&M.stk>=C.stk.n;if(emp){M.stk=0;W.ev.push({k:'text',x:p.x,y:p.y-34,s:C.sk2.n,c:C.c,big:1});runSkill(W,M,C.sk2,'sk');return}if(M.skCd<=0){M.skCd=SKF.cd*(M.bk.cd||1)*(1-((W.tp&&W.tp.cd)||0));runSkill(W,M,SKF,'sk');return}}
    if(I.dodge&&dodge())return;
    if(I.atkP||I.atk||p.buf||(W.autoAtk&&!moving&&autoFoe(W,C))){I.atkP=false;p.buf=0;const h=rgBasicH(W,M,C.combo[p.combo%C.combo.length]);face(W,C.aim);p.dbl=0;if(M.rg&&M.rg.artN>0){M.rg.artN--;p.dbl=1}
      p.st='atk';p.t=0;p.h=h;p.hitDone=false;return}
    if(moving){p.fx=mx;p.fy=my;moveEnt(W,p,mx*(M.spd||C.spd)*amt*dt,my*(M.spd||C.spd)*amt*dt,5);p.mv=true}else p.mv=false}
  else if(p.st==='atk'){const h=p.h;p.t+=dt*(M.bHasteT>0?1+M.bHaste:1)*(1+(M.rg&&M.rg.mod&&M.rg.mod.aspd||0));p.mv=false;
    if(moving)moveEnt(W,p,mx*(M.spd||C.spd)*.35*dt,my*(M.spd||C.spd)*.35*dt,5);
    if(I.atkP){p.buf=1;I.atkP=false}
    if(I.dodge&&dodge())return;
    if(!p.hitDone&&p.t>=h.w){p.hitDone=true;const A=Math.atan2(p.fy,p.fx);let fan=h.fan||[0];if(M.formT>0&&C.form&&C.form.twin)fan=[].concat(...fan.map(a=>[a-.13,a+.13]));if(h.rb)rgBasicFire(W,M,h,A);else{for(const a of fan)pShot(W,h,A+a,W.act,'atk');W.ev.push({k:'swing',fx:h.fx,a:A,fin:h.fin,c:C.c})}}
    if(p.t>=h.d){p.st='idle';p.combo++;p.comboT=.55;if(p.combo>=C.combo.length){p.combo=0}}}
  else if(p.st==='dodge'){p.t+=dt;moveEnt(W,p,p.vx*dt,p.vy*dt,5);p.mv=true;if(p.t>=.21){p.st='idle';p.vx=p.vy=0}}
  else if(p.st==='cast'){p.t+=dt;p.mv=false;if(p.vx||p.vy)moveEnt(W,p,p.vx*dt,p.vy*dt,5);
    while(p.tl&&p.ti<p.tl.length&&p.t>=p.tl[p.ti][0]){p.tl[p.ti][1]();p.ti++}
    if(p.t>=p.dur){p.st='idle';p.vx=p.vy=0;p.hide=false;p.tl=null}}
  I.dodge=false;
  if(!W.map.room)for(let i=W.map.objs.length-1;i>=0;i--){const o=W.map.objs[i];if(!o.herb||hyp(p.x-o.x,p.y-o.y)>13)continue;W.map.objs.splice(i,1);const k=REGION[W.map.reg].spec;(W.daily.hb[W.map.reg]||(W.daily.hb[W.map.reg]=[])).push(o.hi);
    loot(W,{[k]:1});W.ev.push({k:'text',x:o.x,y:o.y-16,s:'+'+MATS[k],c:'#9fe89a',small:1});W.ev.push({k:'save'})}
  for(const e of W.map.exits){if(p.x>e.x&&p.x<e.x+e.w&&p.y>e.y&&p.y<e.y+e.h){if(e.to==='dungeon'){startRun(W);return}if(e.to==="next"&&!W.locked){nextRoom(W);return}if(e.to==='rg'&&!W.locked){rgGo(W,e.dir);return}}}
  if(W.chest&&W.map.room&&!W.chest.open&&hyp(p.x-W.chest.x,p.y-W.chest.y)<18){W.chest.open=true;W.chest.o.k='chestOpen';chestLoot(W);W.result=true;W.ev.push({k:'result'})}}

/* 채주 상자: 정강 3·철광석 4·보구 조각 1(4할은 2)·초빙패 2(처음 깰 때 5 더). 3%로 편성한 문파의 보구가 통째로 나온다(이미 다 가졌으면 조각 2) */
function chestLoot(W){if(W.map.week!=null)return weekLoot(W);if(W.map.tomb!=null)return tombLoot(W);if(W.run&&W.run.trial){W.tr0.won=1;W.first=!W.trial[W.run.trial];W.drop=null;return}if(W.run&&W.run.sect)return sectLoot(W);festAdd(W,'run');W.daily.q.run++;if(W.run&&W.run.hard)return hardLoot(W);const R=REGION[W.reg],first=!W.cleared[W.reg];W.cleared[W.reg]=(W.cleared[W.reg]||0)+1;W.first=first;
  const el='f_'+(R.frag==='any'?Object.keys(ELEM)[Math.floor(W.rng()*5)]:R.frag),o={ore:4,steel:3,tix:runTix(W,GACHA.run)+(first?10:0)};o[el]=2+(W.rng()<.4?1:0);o[R.spec]=2+(W.rng()<.5?1:0);o[R.mg]=2+(W.rng()<.5?1:0);W.drop=null;   // 처음 깨면 초빙패 10장 더
  if(W.rng()<.03){const c=Object.keys(WEAPON).filter(k=>WEAPON[k].tier===2&&!W.arms[k]&&W.party.some(M=>M.c.sect===WEAPON[k].sect));if(c.length){const k=c[Math.floor(W.rng()*c.length)];W.arms[k]={k,plus:0};W.drop=k}else o[el]+=2}
  loot(W,o);W.ev.push({k:'save'})}
/* 인물 전용 비급의 탄(60_rogue.js rgFxStep): 몸 둘레를 돌거나(orb) 적을 쫓거나(home) 돌아온다(ret) */
function fxShotMove(W,s,dt){const p=W.pl;
  if(s.orb){const o=s.orb;s.ang=(s.ang||0)+o.w*dt;s.x=p.x+Math.cos(s.ang)*o.r;s.y=p.y-6+Math.sin(s.ang)*o.r*.8;s.a=s.ang+(o.w>0?1.57:-1.57);s.rh=(s.rh||0)-dt;if(s.rh<=0){s.rh=.5;s.hit.length=0}return}
  if(s.home){let t=null,bd=170;for(const g of W.foes){if(g.dead||g.st==='spawn'||s.hit.indexOf(g)>=0)continue;const d=hyp(g.x-s.x,g.y-s.y);if(d<bd){bd=d;t=g}}   // 12/16 이미 맞힌 적은 쫓지 않는다(관통 탄이 같은 적 둘레를 맴돌았다)
    if(t){const sp=hyp(s.vx,s.vy)||1,ca=Math.atan2(s.vy,s.vx);let d=Math.atan2(t.y-4-s.y,t.x-s.x)-ca;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;const na=ca+Math.max(-5*dt,Math.min(5*dt,d));s.vx=Math.cos(na)*sp;s.vy=Math.sin(na)*sp;s.a=na}}
  if(s.ret){s.a+=dt*14;if(!s.back&&s.life<s.T*.5){s.back=1;s.hit.length=0}if(s.back){const sp=hyp(s.vx,s.vy)||1,d=hyp(p.x-s.x,p.y-6-s.y)||1;s.vx=(p.x-s.x)/d*sp;s.vy=(p.y-6-s.y)/d*sp;if(d<10)s.dead=true}}}
function stepShots(W,dt){
  const m=W.map,p=W.pl;
  for(const s of W.shots){
    s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
    if(s.life<=0){s.dead=true;continue}
    if(s.side==='p'&&(s.orb||s.home||s.ret))fxShotMove(W,s,dt);if(s.dead)continue;if(s.tm&&s.tTrail&&typeof rgShotTick==='function')rgShotTick(W,s,dt);
    if(!s.orb&&(tileBlock(m,s.x,s.y,true)||objAt(m,s.x,s.y+4,1)||doorBlock(W,s.x,s.y,1))){s.dead=true;W.ev.push({k:'puff',x:s.x,y:s.y,c:s.side==='e'?s.col:'#fff'});continue}
    if(s.side==='e'){if(hyp(s.x-p.x,s.y-(p.y-5))<s.r+4){if(hurtPlayer(W,s.dmg,s.elem,s.x-s.vx,s.y-s.vy,s.lv)){s.dead=true;if(s.cur)rgCurse(W)}}}
    else for(const f of W.foes){if(f.dead||f.st==='spawn'||s.hit.indexOf(f)>=0)continue;
      if(hyp(s.x-f.x,s.y-(f.y-4))<s.r+f.e.r+2){s.hit.push(f);const l=hyp(s.vx,s.vy)||1,first=s.hit.length===1,atk=s.src==='atk';
        const Ms=W.party[s.mi]||W.party[W.act],md=atk&&Ms.mode&&Ms.c.mode,fm=atk&&Ms.formT>0&&Ms.c.form&&Ms.c.form.splash;
        hurtFoe(W,f,s.mul,{mi:s.mi,src:s.src,kb:s.kb,dx:s.vx/l,dy:s.vy/l,stag:s.fin&&atk,fin:s.fin&&atk,heavy:s.heavy,prc:s.prc,seal:s.seal,psn:s.psn,slow:s.slow,bleed:s.bleed||(md?Ms.c.mode.bleed:0),frz:s.frz,echo:s.echo,qi:s.nq?0:atk?(first?3:1):1});
        if(fm&&first){W.ev.push({k:'ring',x:f.x,y:f.y-4,r:fm.r,c:Ms.c.c,t:.2});for(const g of foesIn(W,f.x,f.y,fm.r))if(g!==f)hurtFoe(W,g,fm.mul+dvv(Ms,'splashM'),{mi:s.mi,src:'atk',echo:1})}
        if(s.tm&&typeof rgShotHit==='function')rgShotHit(W,s,f);
        if(first&&!s.nq)W.stop=Math.max(W.stop,s.fin?.06:.03);if(s.fin&&first)W.ev.push({k:'shake',v:2});
        if(!s.pierce){s.dead=true;break}}}}
  W.shots=W.shots.filter(s=>!s.dead)}
function stepZones(W,dt){for(const z of W.zones){z.t+=dt;z.tick+=dt;if(z.tick>=.5){z.tick-=.5;const o=z.o;for(const f of foesIn(W,z.x,z.y,z.r))hurtFoe(W,f,o.mul,{mi:z.mi,src:z.src,psn:o.psn,bleed:o.bleed,ddn:o.ddn,ddnT:1.2,slow:o.slow,slowT:1.2,col:z.col,small:z.fxo||z.tr?1:0})}}W.zones=W.zones.filter(z=>z.t<z.T)}   // 12/16 당화린 독 웅덩이·만독흔: 틱마다 큰 타격 번쩍임이 겹쳐 화면을 가렸다 → 작은 타격(small)

function step(W,dt,I){
  if(W.freeze>0){W.freeze-=dt;return}
  if(W.stop>0){W.stop-=dt;return}
  if(W.slow>0){W.slow-=dt;dt*=.35}
  W.t+=dt;if(W.run&&!W.done&&!W.over)W.stats.time+=dt;
  raidStep(W,dt);if(W.run&&W.run.rogue)rgPre(W,dt,I);else if(typeof rgTownStep==='function')rgTownStep(W,dt);
  if(W.run&&W.run.tower&&W.locked&&!W.over&&W.map.tower){const L=towerLimit(W.map.tower);if(L){W.twT=(W.twT||0)+dt;if(W.twT>=L){W.over=true;W.pl.st='idle';W.timeUp=1;W.ev.push({k:'over'})}}}
  if(W.rgMk)rgMkStep(W,dt);   // 우두머리 낙인(62_affix)
  for(const l of W.later)l.t-=dt;const due=W.later.filter(l=>l.t<=0);W.later=W.later.filter(l=>l.t>0);for(const l of due)l.f();
  const map=W.map;stepPlayer(W,dt,I);if(W.map!==map)return;
  for(const f of W.foes)stepFoe(W,f,dt);
  for(let i=0;i<W.foes.length;i++){const a=W.foes[i];if(a.dead||a.st==='act')continue;for(let j=i+1;j<W.foes.length;j++){const b=W.foes[j];if(b.dead||b.st==='act')continue;
    const dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy)||.01,mn=a.e.r+b.e.r+2;if(d<mn){const o=(mn-d)/2;moveEnt(W,a,-dx/d*o,-dy/d*o,a.e.r);moveEnt(W,b,dx/d*o,dy/d*o,b.e.r)}}}
  stepShots(W,dt);stepZones(W,dt);stepHaz(W,dt);n3Step(W,dt);
  if(W.tp&&W.tp.regen&&!W.over){W.tpT=(W.tpT||0)+dt;if(W.tpT>=5){W.tpT-=5;for(const m of W.party)if(!m.dead)m.hp=Math.min(m.max,m.hp+m.max*W.tp.regen)}}
  for(const a of W.assist){a.T-=dt;if(a.icd>0)a.icd-=dt}W.assist=W.assist.filter(a=>a.T>0);
  for(const F of W.fields){F.t+=dt;F.tick+=dt;if(F.tick>=.5){F.tick-=.5;const p=W.pl,m=W.party[W.act];if(!W.over&&hyp(p.x-F.x,p.y-F.y)<=F.r){healM(W,m,m.max*F.o.heal*.5,true);m.bAtk=Math.max(m.bAtkT>0?m.bAtk:0,F.o.atk);m.bAtkT=Math.max(m.bAtkT,.7)}}}W.fields=W.fields.filter(F=>F.t<F.T);
  for(const t of W.turrets){t.T-=dt;t.cd-=dt;if(t.cd<=0){const g=nearestFoe(W,t.x,t.y,t.o.rng);if(g){t.cd=t.o.cd;const a=Math.atan2(g.y-4-(t.y-8),g.x-t.x);
    W.shots.push({side:'p',x:t.x,y:t.y-8,vx:Math.cos(a)*250,vy:Math.sin(a)*250,r:4,life:t.o.rng/250+.1,T:t.o.rng/250+.1,mul:t.o.mul,pierce:0,kb:2,fx:'needle',psn:t.o.psn,src:'sk',echo:1,mi:t.mi,hit:[],a})}else t.cd=.2}}W.turrets=W.turrets.filter(t=>t.T>0);if(W.mines&&W.mines.length)stepMines(W,dt);
  W.foes=W.foes.filter(f=>!f.dead||f.deadT>0);
  if(W.map.room&&W.locked&&!W.over){
    if(W.waveT>0){W.waveT-=dt;if(W.waveT<=0){for(const s of W.map.waves[W.wave]){const nf=addFoe(W,s[0],s[1]*TS+8,s[2]*TS+8,true,s[3],s[4]);if(s[5]&&W.run&&W.run.rogue)rgCurseFoe(W,nf);if(ENEMY[s[0]].boss){W.met[s[0]]=(W.met[s[0]]||0)+1;W.ev.push({k:'bossIn',key:s[0],n:W.met[s[0]]})}}W.wave++;W.ev.push({k:'wave',n:W.wave,of:W.map.waves.length})}}
    else if(!W.foes.some(f=>!f.dead)){
      if(W.wave<W.map.waves.length)W.waveT=.7;
      else if(W.run&&W.run.rogue){W.locked=false;rgClear(W)}
      else if(W.map.tower){W.locked=false;towerClear(W);W.ev.push({k:'open'})}
      else{W.locked=false;if(!W.map.boss)loot(W,{ore:2,steel:1});W.ev.push({k:'open'});
        if(W.map.boss){W.done=true;W.clears++;W.ev.push({k:'save'});const c=W.map.cx,cy=W.map.cy,o={k:'chest',x:c,y:cy+7,hw:7,dp:7};W.map.objs.push(o);W.chest={x:c,y:cy,o,open:false};W.ev.push({k:'text',x:c,y:cy-30,s:'보물 상자가 나타났다',c:'#f0c040',big:1})}}}}
}

/* ── 인연 · 합격 게이지 · 합동 필살기 ── */
function applyBonds(W){for(const id in W.own)W.own[id].bond=0;W.bonds=teamBonds(W.team);W.canHap=W.bonds.length>0;
  {const H=W.hold=holdOf(W);for(const id in W.own){const M=W.own[id];if((M.hdHp||0)!==H.hp||(M.hdAtk||0)!==H.atk){M.hdHp=H.hp;M.hdAtk=H.atk;if(M.max)refit(M)}}}   // 보유 보상
  // 진영 능력을 모아 둔다(풀돌이면 두 배). 최대 체력은 능력치에 바로 반영한다
  const tp={};for(const id of W.team){const T=TEAM_PAS[id],M=W.own[id];if(!T||!M)continue;const k=M.brk>=BRK_MAX?2:1;for(const q in T[1])tp[q]=(tp[q]||0)+T[1][q]*k}W.tp=tp;for(const id in W.own){const M=W.own[id],h=W.team.includes(id)?(tp.hp||0):0;if((M.tpHp||0)!==h){M.tpHp=h;if(M.max)refit(M)}}for(const b of W.bonds){W.own[b.a].bond+=b.v;W.own[b.b].bond+=b.v}}
function hapAdd(W,n){if(!W.canHap||W.jointing)return;const was=W.hap;W.hap=Math.min(100,W.hap+n);if(was<100&&W.hap>=100)W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-46,s:'합격 준비 완료!',c:'#ffe45a',big:1})}
/* 합동기: 합격 게이지가 가득 차면 합격 단추로 쓴다. 지금 싸우는 사람과 인연(없으면 동문)인 사람이 함께 친다. 싸우는 사람에게 짝이 없으면 편성 안의 다른 짝이 나선다(교체는 없다) */
function canJoint(W){if(W.hap<100||W.over||!W.bonds)return null;const al=id=>W.own[id]&&!W.own[id].dead,act=W.party[W.act].id;
  // 세 사람 합격: 한 사람이 나머지 둘과 모두 이어져 있으면(셋이 다 이어진 삼각 포함) 셋이 함께 친다
  if(W.team.length===3&&W.team.every(al)){const hubs=W.team.filter(h=>W.team.every(o=>o===h||bondOf(h,o)));if(hubs.length){const h=hubs.includes(act)?act:hubs[0],o=W.team.filter(x=>x!==h),e=o.map(x=>bondOf(h,x));
    return{tri:1,a:h,b:o[0],c:o[1],j:'삼재합격',n:e.map(x=>x.n).join(' · '),k:e.some(x=>x.k==='bond')?'bond':'sect'}}}
  const L=W.bonds.filter(b=>al(b.a)&&al(b.b)).sort((x,y)=>((y.a===act||y.b===act)?2:0)+(y.k==='bond'?1:0)-((x.a===act||x.b===act)?2:0)-(x.k==='bond'?1:0));return L[0]||null}
function doJoint(W){const p=W.pl,b=canJoint(W);if(!b||p.st==='cast'||p.st==='dodge')return false;const act=W.party[W.act].id;
  const ids=b.tri?[b.a,b.b,b.c]:(b.b===act?[b.b,b.a]:[b.a,b.b]),idx=ids.map(id=>W.team.indexOf(id)),K=ids.length;
  W.hap=0;W.life.joint++;W.daily.q.joint++;festAdd(W,'joint');p.combo=0;p.buf=0;p.inv=Math.max(p.inv,2.8);p.parryT=0;
  const N=b.tri?9:8,dur=b.tri?1.9:1.7,mul=JOINT_MUL*(b.k==='bond'?1.25:1)*(b.tri?1.5:1)/N,tl=[];W.freeze=b.tri?1.1:.9;W.ev.push({k:'joint',a:ids[0],b:ids[1],c:ids[2],n:b.j,bn:b.n,dur});
  for(let n=0;n<N;n++)tl.push([.12+n*.17,()=>{W.jointing=true;const mi=idx[n%K],m=W.party[mi];if(m&&!m.dead)for(const f of foesIn(W,p.x,p.y,175)){const d=hyp(f.x-p.x,f.y-p.y)||1;hurtFoe(W,f,mul,{mi,src:'ult',stag:1,kb:n===N-1?22:3,dx:(f.x-p.x)/d,dy:(f.y-p.y)/d,crit:n===N-1})}
    W.jointing=false;clearShots(W,p.x,p.y,175);W.ev.push({k:'ring',x:p.x,y:p.y,r:60+n*14,c:CHARS[ids[n%K]].c,t:.3});W.ev.push({k:'shake',v:n===N-1?9:4})}]);
  cast(W,dur,tl);W.ev.push({k:'save'});return true}
/* ── 무극천 ── */
function startTower(W,floor){floor=Math.max(1,Math.min(floor||1,towerStart(W)));W.run={tower:1,floor};W.stats=newStats();W.loot={};W.drop=null;healAll(W);enterMap(W,towerMap(floor))}
const towerStart=W=>Math.floor(W.tower.best/5)*5+1;   // 5층마다 이어 하기 자리
function towerClear(W){W.daily.q.tower++;festAdd(W,'tower');if(W.tower.wk.k!==W.week.k)W.tower.wk={k:W.week.k,best:0};W.tower.wk.best=Math.max(W.tower.wk.best,W.map.tower);const f=W.map.tower,first=f>W.tower.best,boss=f%5===0,o={ore:2,steel:1};
  o[f<=10?'m_lo':f<=25?'m_mid':'m_hi']=boss?3:1;if(boss)o.insight=2;
  if(first){W.tower.best=f;o.tix=boss?8:2}loot(W,o);
  W.ev.push({k:'text',x:W.map.cx,y:W.map.cy-30,s:f+'층 돌파'+(first?' · 초빙패 +'+o.tix:''),c:'#f0c040',big:1});W.ev.push({k:'save'})}
/* ── 주간 토벌 ── */
/* ── 신병총: 상급 던전을 모두 깨면 열린다. 망령 열을 차례로(앞을 이겨야 다음). 처음 이기면 그 신병, 다시 이기면 재료 ── */
function tombOpen(W){return REG_ORDER.every(r=>W.clearedH[r])}
function tombNext(W){let n=0;while(n<TOMB.length&&W.tomb[TOMB[n][1]])n++;return n}
function startTomb(W,i,force){if(!TOMB[i]||(!force&&(!tombOpen(W)||i>tombNext(W))))return false;W.run={tomb:i};W.stats=newStats();W.loot={};W.drop=null;healAll(W);enterMap(W,tombMap(i));return true}
function tombLoot(W){const T=TOMB[W.map.tomb],first=!W.tomb[T[1]];W.first=first;W.drop=null;
  if(first){W.tomb[T[1]]=1;if(!W.arms[T[1]])W.arms[T[1]]={k:T[1],plus:0};W.drop=T[1];loot(W,{tix:10,insight:5})}else loot(W,{m_hi:3,steel:6,insight:1,tix:runTix(W,GACHA.hard)});W.ev.push({k:'save'})}
const prevWeek=k=>{const t=Date.parse(k+'T00:00:00Z');return isNaN(t)?'':new Date(t-6048e5).toISOString().slice(0,10)};   // 그 주 월요일 → 지난주 월요일
function weekTick(W,k){if(!k||W.week.k===k){if(k)raidTick(W);return false}if(W.tower.wk&&W.tower.wk.k&&W.tower.wk.k!==k&&W.tower.wk.best>0)W.tower.pw={k:W.tower.wk.k,best:W.tower.wk.best};W.week={k,got:{}};raidTick(W);return true}
/* 지난주에 넘은 가장 높은 층(지난주 순위 보상용). 주가 바뀐 뒤 아직 탑에 안 들어갔으면 wk 가 지난주 것 그대로다 */
const towerPrev=W=>{const lw=prevWeek(W.week.k),t=W.tower;return lw&&t.wk&&t.wk.k===lw?t.wk.best:lw&&t.pw&&t.pw.k===lw?t.pw.best:0};
function startWeek(W,t){if(!WEEK_TIER[t])return false;W.run={week:t};W.stats=newStats();W.loot={};W.drop=null;healAll(W);enterMap(W,weekMap(t));return true}
function weekLoot(W){const t=W.map.week,T=WEEK_TIER[t],first=!W.week.got[t];W.first=first;W.drop=null;W.life.week++;
  if(first){W.week.got[t]=1;loot(W,Object.assign({tix:T.tix,insight:T.ins},T.mat))}else loot(W,{ore:4,steel:3});W.ev.push({k:'save'})}
/* ── 업적: 이루면 초빙패를 받는다(받기를 눌러야 들어온다). cur(W) 지금 값 · goal 목표 ── */
const ACH=[];
{const own=W=>Object.keys(W.own),n5=W=>own(W).filter(id=>CHARS[id].star===5).length,add=(id,n,d,tix,goal,cur,g)=>ACH.push({id,n,d,tix,goal,cur,g});
 for(const [g,t] of [[10,5],[20,10],[30,15],[45,30]])add('col'+g,'동료 '+g+'명','동료를 '+g+'명 모은다',t,g,W=>own(W).length,'모으기');
 for(const [g,t] of [[1,5],[5,15],[15,40]])add('s5_'+g,'★5 '+g+'명','★5 동료를 '+g+'명 모은다',t,g,n5,'모으기');
 for(const sk in SECT)add('sect_'+sk,SECT[sk].n+' 집결',SECT[sk].n+' 세 사람을 모두 모은다',5,3,W=>own(W).filter(id=>CHARS[id].sk0===sk).length,'모으기');
 add('brk5','한계를 넘은 자','한 사람을 한계돌파 5단계까지',10,5,W=>Math.max(0,...own(W).map(id=>W.own[id].brk)),'기르기');
 add('mg6','대성','무공 한 줄을 6단계까지',10,6,W=>Math.max(1,...own(W).map(id=>Math.max(W.own[id].mg.a,W.own[id].mg.s,W.own[id].mg.u))),'기르기');
 add('bond3','삼각 인연','한 팀 세 사람이 모두 서로 이어지게 편성한다',5,3,W=>(W.bonds||[]).length,'기르기');
 for(const k of REG_ORDER)add('reg_'+k,REGION[k].n+' 평정',REGION[k].dun.n+'을(를) 10번 깬다',5,10,W=>W.cleared[k]||0,'강호');
 for(const [g,t] of [[1,10],[6,30]])add('hard'+g,'상급 '+g+'곳','상급 던전을 '+g+'곳에서 깬다',t,g,W=>Object.keys(W.clearedH||{}).length,'강호');
 for(const [g,t] of [[5,5],[10,10],[20,15],[30,20],[50,30]])add('tw'+g,'무극천 '+g+'층','무극천 '+g+'층을 넘는다',t,g,W=>W.tower.best,'강호');
 for(const [g,t] of [[1,5],[4,10],[12,20]])add('wk'+g,'검귀 토벌 '+g+'번','주간 토벌에서 검귀를 '+g+'번 쓰러뜨린다',t,g,W=>W.life.week,'강호');
 for(const [g,t] of [[1,10],[5,20],[10,40]])add('sb'+g,'신병 '+g+'자루','신병총에서 신병을 '+g+'자루 얻는다',t,g,W=>Object.keys(W.tomb||{}).length,'강호');
 for(const [g,t] of [[1,3],[30,10]])add('jt'+g,'합동 필살기 '+g+'번','합동 필살기를 '+g+'번 쓴다',t,g,W=>W.life.joint,'싸움');
 for(const [g,t] of [[100,3],[1000,10],[5000,20]])add('kill'+g,g+'명 격파','적을 '+g+'명 쓰러뜨린다',t,g,W=>W.life.kill,'싸움');
 for(const [g,t] of [[50,5],[300,10]])add('just'+g,'간발 '+g+'번','간발 회피·받아넘기기를 '+g+'번 해낸다',t,g,W=>W.life.just,'싸움')}
const achDone=(W,a)=>a.cur(W)>=a.goal;
function claimAch(W,id){const a=ACH.find(x=>x.id===id);if(!a||W.ach[id]||!achDone(W,a))return false;W.ach[id]=1;W.tix+=a.tix;W.ev.push({k:'save'});return true}
const achReady=W=>ACH.filter(a=>!W.ach[a.id]&&achDone(W,a)).length;

/* ── 상급 던전 보상: 초빙패 5(처음 깨면 15 더) · 비급 잔결(상) · 보구 조각 넉넉히 · 깨달음 · 8%로 보구 통째 ── */
function hardLoot(W){const R=REGION[W.reg],first=!W.clearedH[W.reg];W.clearedH[W.reg]=(W.clearedH[W.reg]||0)+1;W.first=first;W.drop=null;
  const el='f_'+(R.frag==='any'?Object.keys(ELEM)[Math.floor(W.rng()*5)]:R.frag),o={ore:6,steel:6,tix:runTix(W,GACHA.hard)+(first?15:0),m_hi:2+(W.rng()<.5?1:0),insight:2};o[el]=4+(W.rng()<.5?1:0);o[R.spec]=3+(W.rng()<.5?1:0);if(R.mg!=='m_hi')o[R.mg]=R.mg==='m_lo'?8:6;   // 그 지방 등급의 비급 잔결도 넉넉히(섬서·하남 하 8, 호북·사천 중 6)
  if(W.rng()<.08){const c=Object.keys(WEAPON).filter(k=>WEAPON[k].tier===2&&!W.arms[k]&&W.party.some(M=>M.c.sect===WEAPON[k].sect));if(c.length){const k=c[Math.floor(W.rng()*c.length)];W.arms[k]={k,plus:0};W.drop=k}else o[el]+=3}
  loot(W,o);W.ev.push({k:'save'})}
/* ── 하루 임무: 날마다 새로. 하나하나 초빙패, 다 하면 덤 ── */
const QUEST=[['kill','적 30명 쓰러뜨리기',30,5],['run','던전 2번 깨기',2,8],['joint','합동 필살기 1번 쓰기',1,5],['tower','무극천 1층 넘기',1,5],['pull','초빙 1번 하기',1,2]],QUEST_ALL=10;
const questDone=(W,q)=>(W.daily.q[q[0]]||0)>=q[2];
function claimQuest(W,k){const G=W.daily.q.got;if(k==='all'){if(G.all||!QUEST.every(q=>G[q[0]]))return false;G.all=1;W.tix+=QUEST_ALL;W.ev.push({k:'save'});return true}
  const q=QUEST.find(x=>x[0]===k);if(!q||G[k]||!questDone(W,q))return false;G[k]=1;W.tix+=q[3];W.ev.push({k:'save'});return true}
const questReady=W=>QUEST.filter(q=>!W.daily.q.got[q[0]]&&questDone(W,q)).length+(!W.daily.q.got.all&&QUEST.every(q=>W.daily.q.got[q[0]])?1:0);
/* ── 무극천 주간 순위 보상: 그 주(월~일)에 오른 층으로 겨룬다. 주가 끝나 순위가 굳은 뒤, 다음 주에 지난주 순위대로 한 번 받는다(순위는 화면 쪽이 서버에서 읽어 넘겨준다).
   처음에는 주말에 그때 순위로 받았는데, 토요일에 받은 뒤 일요일에 순위가 뒤집히면 둘 다 1등 보상을 받게 되어 바꿨다(12/4) ── */
const RANK_TIX=r=>r===1?30:r===2?20:r===3?15:r<=10?10:5;
function claimRank(W,rank){const lw=prevWeek(W.week.k);if(!lw||W.rankGot===lw||towerPrev(W)<1||!(rank>=1))return 0;W.rankGot=lw;const n=RANK_TIX(rank);W.tix+=n;W.ev.push({k:'save'});return n}   // 지난주 순위로 받는다(주가 끝나 순위가 굳은 뒤)

/* ── 비급 잔결 바꾸기(대장간): 쪼개기 상 1 → 중 3, 중 1 → 하 3 · 합치기 하 5 → 중 1, 중 5 → 상 1 ── */
const MAT_SWAP={hi_mid:['m_hi',1,'m_mid',3],mid_lo:['m_mid',1,'m_lo',3],lo_mid:['m_lo',5,'m_mid',1],mid_hi:['m_mid',5,'m_hi',1]};
function swapMat(W,k,times){const S=MAT_SWAP[k];if(!S)return 0;let n=0;for(let i=0;i<(times||1);i++){if((W.inv[S[0]]||0)<S[1])break;W.inv[S[0]]-=S[1];W.inv[S[2]]=(W.inv[S[2]]||0)+S[3];n++}if(n)W.ev.push({k:'save'});return n}
