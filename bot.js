// 시험용 봇과 계산부 불러오기 (t_bot.js·t_chars.js·t_arm.js가 같이 쓴다)
const fs=require('fs'),D=__dirname+'/src/';
const FILES=['01_base.js','10_ground.js','15_chars.js','16_new5.js','16_new5c.js','16_tune.js','20_data.js','30_world.js','31_new5.js','31_new5c.js','32_event.js','33_bondtalk.js','33_bondtalk3.js','34_bimu_data.js','34_bimu_adj.js','34_bimu.js','60_rogue.js','62_affix.js','63_dodge.js','64_arts.js','66_pas2.js','67_sect.js','68_neo.js'];const CTL_HAND=false;
const NAMES='rgGoods,neoMix,neoName,neoUltWhy,RG_SOLO_C,RG_SOLO,neoOffer,neoL,neoCards,NEO_X,rgSnap,rgResume,rgTake,RG_FOE_HP,RG_FOE_ATK,rgMap,OBJ,awkO,rgFxOf,RG_AWK,RG_BOND15,RG_BIO,rgBonds,BOND,bondOf,RG15,RG_KIN15,RG_FORM_BRK,rgFormOk,rgFormSet,fmSrc,fmSk,fmUlt,rgPlayable,startPat,rgSteer,RG_RSET,rgSetN,rgMul,rgCast,hurtPlayer,rgCurP,rgRest,healM,rgOffer,rgTrueOpen,rgNextFloor,rgBasicH,rgBasicFire,RG_BASIC,RG_FX,fxShot,RG_DEV,RG_BKK,RG_OWN_K,RG_ROOM_PICK,rgOwnName,rgOwnD,rgOwnM,addFoe,healM,killFoe,rgOffer,rgRoll,rgLocked,RG_WPN,RG_CONS,rgCurse,rgCursed,rgCurseFoe,rgOwnId,RG_LV_MAX,rgKill,rgEnter,ENEMY,rgPcPats,rgPcAmp,RG_SHAPE_PC,rgClear,rgSnap,rgResume,rgMemberT,rgTeamT,rgFull,RG_GSLOT,rgPath,rgMapT,RG_THEME,RG_SHAPE,rgFinCost,step,rgTown,rgLead,rgSpot,rgFind,rgReveal,rgNextFloor,rgRebuild,RG_TOKEN,TOMB,RG_HI,RG_BOON,RG_NEV,rgNpcDo,rgBoon,rgKin,rgPickChar,rgUpCost,RG_GG,RG_SIM,RG_FIN,RG_CSYN,RG_ALL,rgKind,rgItem,rgFinCast,rgDodge,rgPull,rgLocked,rgOpen,RG_START,RG_NPC,rgFix,RG_ART,RG_PAS,RG_SYN,RG_COMBO,RG_UP,rgMeta,rgStart,rgEnd,rgTake,rgUse,rgRest,rgBuy,rgBotGoal,rgAllies,rgRecalc,rgGain,rgFloor,rgCost,rgUpBuy,REGION,REG_ORDER,ROOMS,NEW3_IDS,new3Open,n3Step,BIMU_ADJ,bimuPredict,BIMU_KIND,BM_REL,BM_TITLE,BM_RANK_MIN,bimuSnapFair,bimuPool,bimuCh,bimuH2H,bimuDyn,bimuDynAll,bimuTitles,bimuTitleScan,bimuRep,bimuSetRep,bimuRanks,bimuRecMatch,bimuReplayHist,bimuBackfill,bimuK,BM,BIMU_K,BIMU_SIZES,bimuSnap,bimuPower,bimuSim,bimuRel,bimuSizes,bimuRoundName,bimuNew,bimuReshuffle,bimuStart,bimuNext,bimuPlay,bimuQuit,bimuReplay,bimuPick,bimuWin,bimuHash,prevWeek,towerPrev,raidPrev,trAll,trUp,savePreset,loadPreset,claimRank,RANK_TIX,hazIn,hazCirc,hazLine,stepHaz,RAID_SEC,RAID_TRY,RAID_ME,RAID_ALL,RAID_RANK,raidBoss,raidTick,raidScore,raidLeft,startRaid,raidStep,claimRaidMe,claimRaidAll,claimRaidRank,raidMeReady,raidFmt,REALM_DMG,TOWER_HARD,towerHp,towerLimit,enterMap,REALM,realmNeed,realmLv,realmReady,realmUp,realmName,REG_ORDER,SEAL_DAY,sealLeft,dayTick,BTALK,BT_TIX,btKey,btalkSeen,ROOMS,SECT,ENEMY,gainXp,loot,mkMember,WEAPON,eventOn,SM_MAX,SM_COST,SM_DMG,SMV,SM_X,smRow,smv,smOf,smLv,smT,sectUp,startSect,sectLoot,SECT_LV,startTrial,endTrial,TRIAL_TIX,FEST,festTick,festAdd,festCur,festReady,claimFest,leaveRun,chestLoot,revive,setTeam,PICK_SHARE,pickupIds,pickupOn,pickupShare,hurtPlayer,pull,ownAll,NEW5,NEW_IDS,newOpen,PRIM,TOMB,tombOpen,tombNext,startTomb,tombLoot,tombMap,SB,SB_CD,justOk,trySwap,guardUp,cloneOut,ARM_MAX,upCost,MAT_SWAP,swapMat,HOLD,holdOf,TEAM_PAS,tpText,GEUK_MUL,hardLv,hardLoot,QUEST,claimQuest,questReady,questDone,claimRank,RANK_TIX,trUp,trCost,TR_MAX,TR_V,SHARD_PICK,autoFoe,BOND,bondOf,teamBonds,bondsOfChar,applyBonds,hapAdd,canJoint,doJoint,startTower,towerClear,towerMap,towerLv,towerStart,nextRoom,weekTick,startWeek,weekLoot,WEEK_TIER,ACH,achDone,claimAch,achReady,BRK_DM,BRK_HP,ULT_MUL,BRK_FX,BRK_SECT,BRK_AT,brkFx,brkText,brkList,mgUp,mgCap,mgCost,MG_MAX,killFoe,REGION,REG_ORDER,fieldMap,roomMap,travel,pickChar,dayTick,MATS,matSrc,COMBOS,burst,foesIn,trySwap,stepPlayer,mkWorld,step,ENEMY,CHARS,CHAR_IDS,SECT,WEAPON,GACHA,TS,hyp,canRest,rest,revive,solid,leaveRun,nearestFoe,startRun,calcStats,craft,upgrade,equip,canUse,armAtk,upCost,chestLoot,pull,pull1,ownAll,setTeam,ownChar,mkMember,face,addFoe,hurtFoe,PRIM,xpNeed';
// 시험은 늘 「공개 전」에서 시작한다(공개 뒤는 시험이 스스로 newOpen()을 부른다)
const A=new Function(FILES.map(f=>fs.readFileSync(D+f,'utf8')).join('\n').replace('const NEW_LIVE=true;','const NEW_LIVE=false;').replace('const NEW3_LIVE=true;','const NEW3_LIVE=false;')+';return {'+NAMES+'}')();
const {mkWorld,step,TS,hyp}=A;
/* opt: sv 저장 자료 · direct 곧장 산채 · dodge:false 피하지 않음 · aim 조준 방식 · lv 편성 전원 레벨 · mins 제한(분) */
function run(seed,opt){opt=opt||{};
  const W=mkWorld(seed,opt.sv);if(opt.pcMode)W.pcMode=1;const I={mx:0,my:0,atk:false,atkP:false,dodge:false,skill:false,ult:false,swap:-1,aiming:false,ax:0,ay:-1};W.aimMode=opt.aim||'dir';
  if(opt.lv)for(const M of W.party){M.lv=opt.lv;A.calcStats(M);M.hp=M.max}
  const dt=1/30;let ld=0,idle=0,used=false,stuck=0,lx=0,ly=0,jit=0,jx=0,jy=0,rooms=0,lastMap=W.map,swapT=0,deaths=0,result=null,casts=0,ults=0;
  if(opt.reg)A.travel(W,opt.reg);
  let way=(W.map.way||[[0,0],[0,0],[0,0],[0,0],[0,0],[0,0]]).slice(1).concat([[W.map.way[5][0],6]]),wi=0;
  if(opt.direct)A.startRun(W);if(opt.rogue){A.rgMeta(W,opt.meta);if(opt.own)for(const id of opt.own)A.ownChar(W,id);if(opt.tree){W.rgm.tree=W.rgm.tree||{};W.rgm.tree[opt.rogue]=Object.assign({},opt.tree)}A.rgStart(W,opt.rogue,seed,opt.rgOpt);if(opt.find)W.run.botFind=1}
  if(opt.raid){A.weekTick(W,opt.raid);W.cleared.shaanxi=1;A.startRaid(W,1)}
  if(opt.tower){W.tower.best=opt.tower;A.startTower(W,1);W.run.floor=opt.tower;A.enterMap(W,A.towerMap(opt.tower))}
  if(opt.tomb!=null)A.startTomb(W,opt.tomb,true);if(opt.sect){A.newOpen();A.startSect(W,opt.sect)}if(opt.trial){A.newOpen();A.startTrial(W,opt.trial)}
  for(let n=0;n<30*60*(opt.mins||12);n++){
    const p=W.pl,M=W.party[W.act];
    if(W.map!==lastMap){lastMap=W.map;if(W.map.room)rooms++;stuck=0}
    if(opt.rogue&&(W.over||W.rgLast)){result=W.rgLast&&W.rgLast.win?'깸':'쓰러짐';break}if(W.over){deaths++;if(opt.noRevive){result='쓰러짐';break}A.revive(W);wi=0;if(deaths>3){result='쓰러짐×'+deaths;break}continue}
    if(W.result){result='깸';break}
    if(opt.tower&&(W.map.tower!==opt.tower||!W.locked&&W.stats.time>1)){result='깸';break}
    I.mx=I.my=0;I.atk=false;I.aiming=false;
    let danger=null;
    for(const f of W.foes){if(f.dead||f.st!=='wind'||!f.pat)continue;const left=f.w-f.t,d=hyp(p.x-f.x,p.y-f.y),k=f.pat.k;
      if(left<.16&&((k==='arc'&&d<f.pat.r+8)||(k==='slam'&&d<f.pat.r+8)||(k==='leap'&&hyp(p.x-f.tx,p.y-f.ty)<f.pat.r+8)||(k==='dash'&&d<f.pat.len)))danger=f}
    for(const h of W.haz||[])if(!danger&&h.w-h.t<.22&&A.hazIn(h,p.x,p.y,5)){const vx=h.k==='c'?p.x-h.x:-Math.sin(h.a),vy=h.k==='c'?p.y-h.y:Math.cos(h.a);danger={vx:vy||0,vy:-(vx||1)}}   // 바닥 예고 공격: 터지기 직전에 밖으로
    for(const s of W.shots){if(s.side!=='e')continue;const d=hyp(s.x-p.x,s.y-(p.y-5));if(d<16){const dot=(p.x-s.x)*s.vx+(p.y-5-s.y)*s.vy;if(dot>0)danger=danger||s}}
    const tgt=A.nearestFoe(W,p.x,p.y,W.map.room?400:95),R=M.c.combo[0].rng;
    if(danger&&p.dodgeCd<=0&&opt.dodge!==false&&p.st!=='cast'){const vx=danger.vx!=null?-danger.vy:-(danger.ay||0),vy=danger.vx!=null?danger.vx:(danger.ax||1);const l=hyp(vx,vy)||1;I.mx=vx/l;I.my=vy/l;I.dodge=true}
    else if(tgt){const dx=tgt.x-p.x,dy=tgt.y-p.y,d=hyp(dx,dy)||1,want=R*.75;
      if(d>want){if(opt.rogue){const q=A.rgPath(W,tgt.x,tgt.y),qx=q[0]-p.x,qy=q[1]-p.y,ql=hyp(qx,qy)||1;I.mx=qx/ql;I.my=qy/ql}else{I.mx=dx/d;I.my=dy/d}}else if(d<want*.4&&n%60<20){I.mx=-dx/d*.6;I.my=-dy/d*.6}
      I.aiming=W.aimMode==='drag';I.ax=dx/d;I.ay=dy/d;
      if(d<R+10){I.atk=true;const emp=M.c.sk2&&M.stk>=M.c.stk.n;if((M.skCd<=0||emp)&&p.st==='idle'&&!(M.c.mode&&(M.mode||M.hp<M.max*.5))){I.skill=true;casts++}if(M.qi>=100&&p.st==='idle'){I.ult=true;ults++}if(opt.rogue&&W.run&&W.run.arts.length&&n%45===0)I.art=true}
      // 교체: 기술이나 궁극기를 쓰고 나면 다음 사람으로 돌린다(상태를 걸고 → 바꿔서 터뜨리는 흐름). 체력이 낮아도 바꾼다
      swapT+=dt;if(p.st==='cast')used=true;if(W.party.length>1&&p.st!=='cast'&&((used&&swapT>1.5)||swapT>7||M.hp<M.max*.35)){used=false;const c=W.party.map((m,i)=>i).filter(i=>i!==W.act&&!W.party[i].dead);const o=(M.hp<M.max*.35?c.sort((a,b)=>W.party[b].hp/W.party[b].max-W.party[a].hp/W.party[a].max):c.sort((a,b)=>((a-W.act+3)%3)-((b-W.act+3)%3)))[0];if(o!=null&&W.swapCd<=0){I.swap=o;swapT=0}}}
    else{let gx,gy;
      if(opt.rogue){const g=A.rgBotGoal(W);if(W.rgLast||!W.run)continue;if(g){const q=A.rgPath(W,g[0],g[1]);gx=q[0];gy=q[1]}else{gx=p.x;gy=p.y}}
      else if(W.map.room){if(W.chest&&!W.chest.open){gx=W.chest.x;gy=W.chest.y+6}else{gx=W.map.cx;gy=W.locked?W.map.cy:4}}
      else{const w=way[wi];gx=w[0]*TS+16;gy=w[1]*TS+8;if(hyp(gx-p.x,gy-p.y)<10&&wi<way.length-1)wi++}
      const dx=gx-p.x,dy=gy-p.y,d=hyp(dx,dy)||1;I.mx=dx/d;I.my=dy/d}
    if(W.stats.dealt!==ld){ld=W.stats.dealt;idle=0}else if(tgt){idle+=dt;if(idle>5){const a=Math.random()*6.28;jx=Math.cos(a);jy=Math.sin(a);jit=.9;idle=3}}   // 적이 있는데 5초째 못 때리면(상자 뒤에 낀 경우) 아무 쪽으로나 움직인다
    if(jit>0){jit-=dt;I.mx=jx;I.my=jy}
    if(n%15===0){if(hyp(p.x-lx,p.y-ly)<2&&(I.mx||I.my)&&!I.atk)stuck++;else stuck=0;lx=p.x;ly=p.y;if(stuck>=3){const a=Math.random()*6.28;jx=Math.cos(a);jy=Math.sin(a);jit=.5;stuck=0}}
    step(W,dt,I);if(opt.tick)opt.tick(W,dt);W.ev.length=0;if(opt.god)for(const m of W.party){if(m.hp<m.max*.25){m.hp=Math.round(m.max*.6);m.dead=false}}
    for(const v of [p.x,p.y,M.hp,M.qi,M.maki])if(!isFinite(v))throw new Error('NaN at '+n+' ('+M.id+')');
    for(const f of W.foes)if(!isFinite(f.x+f.y+f.hp))throw new Error('foe NaN '+f.k+' ('+M.id+')')}
  return{result:result||'시간 초과('+W.map.name+')',rooms,time:Math.round(W.stats.time),taken:W.stats.taken,dealt:W.stats.dealt,just:W.stats.just,falls:W.stats.falls,deaths,lv:W.party[0].lv,W}}
module.exports={A,run};
