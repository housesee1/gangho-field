// 무기·뽑기·편성·저장 규칙 시험
const {A,run}=require('./bot.js');let fail=0;const ok=(c,m)=>{if(!c){console.log('실패:',m);fail++}};
// 1) 한 판에 얻는 것
let sum={ore:0,steel:0,f_dao:0,s_shaanxi:0,tix:0},N=6;
for(let s=1;s<=N;s++){const r=run(s,{direct:true,lv:6}),W=r.W;ok(r.result==='깸','한 판 '+r.result);for(const k of ['ore','steel','f_dao','s_shaanxi'])sum[k]+=W.inv[k]||0;sum.tix+=W.tix-A.GACHA.start}
console.log('한 판 평균:',Object.keys(sum).map(k=>k+' '+(sum[k]/N).toFixed(1)).join(' · '),'(초빙패는 처음 깰 때 5 더)');
// 2) 무기 규칙
const W=A.mkWorld(1,{v:2,own:{maeseolhwa:{lv:5},jeonghye:{lv:5},heukryeon:{lv:5},hua3:{lv:1}},team:['maeseolhwa','jeonghye','heukryeon']}),[mae,jeong,heuk]=W.party;
ok(!A.craft(W,'sword1'),'재료 없이 제작되면 안 됨');W.inv=Object.fromEntries(Object.keys(A.MATS).map(k=>[k,900]));W.inv.ore=400;W.inv.insight=0;
ok(A.craft(W,'sword1')&&W.inv.ore===394,'철검 제작');ok(!A.craft(W,'sword1'),'같은 무기 두 번 제작 안 됨');
ok(!A.equip(W,jeong,'sword1'),'정혜는 검을 못 낌');ok(!A.equip(W,heuk,'sword1'),'흑련(도)은 검을 못 낌');const a0=mae.atk;ok(A.equip(W,mae,'sword1')&&Math.round(mae.atk-a0)===14,'매설화 철검 +14');
ok(A.equip(W,W.own.hua3,'sword1')&&!mae.arm,'같은 검을 다른 사람이 끼면 먼저 낀 사람은 벗겨짐');A.equip(W,mae,'sword1');
for(let i=0;i<A.ARM_MAX;i++)ok(A.upgrade(W,'sword1'),'강화 '+(i+1));ok(!A.upgrade(W,'sword1'),'+7에서 멈춤');ok(Math.round(mae.atk-a0)===A.armAtk('sword1',A.ARM_MAX),'강화 반영');ok(A.upCost('sword1',4).s_yunnan===0&&A.upCost('sword1',5).s_yunnan===3&&A.upCost('sword1',6).s_guangxi===4,'+6·+7은 운남·광서 특산');
const bogu=Object.keys(A.WEAPON).filter(k=>A.WEAPON[k].tier===2);ok(bogu.length===15,'보구 15개');
for(const k of bogu){const w=A.WEAPON[k],keys=Object.keys(w.fx);ok(A.craft(W,k),'보구 제작 '+w.n);ok(w.fx.crit===.1&&w.fx.cd===.2&&keys.length===3&&keys.every(x=>['crit','cd','atkB','skB','ultB','dotB'].includes(x)),'보구 옵션은 공격 관련 셋 '+w.n)}
ok(!A.canUse(mae,'emei')&&!A.canUse(heuk,'hua')&&A.canUse(heuk,'demon'),'보구는 그 문파만');
A.equip(W,mae,'hua');A.equip(W,jeong,'emei');A.equip(W,heuk,'demon');
// 3) 뽑기
const G=A.mkWorld(2);G.tix=20000;let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
ok(Object.keys(G.own).length===3,'처음에 셋');const res=A.pull(G,20000,rnd);const cnt={3:0,4:0,5:0};let gap=0,maxGap=0;for(const r of res){cnt[r.star]++;gap++;if(r.star===5){maxGap=Math.max(maxGap,gap);gap=0}}
console.log('뽑기 2만 번: ★5',(cnt[5]/200).toFixed(2)+'% · ★4',(cnt[4]/200).toFixed(2)+'% · ★3',(cnt[3]/200).toFixed(2)+'% · ★5 사이 가장 긴 간격',maxGap);
ok(maxGap<=A.GACHA.pity,'50번 안에 ★5');ok(Math.abs(cnt[4]/20000-.17)<.02,'★4 확률');ok(Object.keys(G.own).length===45,'다 모임');ok(Object.values(G.own).every(m=>m.brk===5),'돌파는 5에서 멈춤');ok(G.inv.insight>0,'넘치면 깨달음');
ok(!A.pull(G,1,rnd)===(G.tix<1),'패가 없으면 못 뽑음');const b0=A.mkMember('hua3'),b5=G.own.hua3;ok(Math.round(b5.max/b0.max*100)===129&&Math.abs(b5.dmB-1.4)<1e-9,'★3 돌파 5 = 체력 +15%(45명 보유 보상 +12%와 곱해 129%), 피해 +40%');
// 4) 편성
ok(A.setTeam(G,['tang5','ice5','sado5'])&&G.party[0].id==='tang5'&&G.party.length===3,'편성 바꾸기');ok(A.setTeam(G,['tang5','tang5','nope'])&&G.party.length===1,'겹치거나 없는 사람은 빠짐');
A.setTeam(G,['wudang5','blood5','beggar5']);A.startRun(G);ok(!A.setTeam(G,['tang5']),'산채 안에서는 편성 못 바꿈');
// 5) 보구 낀 채 한 판 + 저장했다 불러오기
const sv=w=>{const o={v:2,own:{},team:w.team,clears:w.clears,inv:w.inv,arms:{},equip:{},tix:w.tix,pity:w.pity};for(const k in w.arms)o.arms[k]=w.arms[k].plus;for(const id in w.own){const M=w.own[id];o.own[id]={lv:M.lv,xp:M.xp,brk:M.brk,mg:M.mg};if(M.arm)o.equip[id]=M.arm.k}return JSON.parse(JSON.stringify(o))};
const r=run(5,{direct:true,sv:sv(W)});ok(r.result==='깸','보구 낀 판 '+r.result);console.log('보구 셋 낀 판:',r.result,r.time+'초');
const W2=A.mkWorld(9,sv(r.W));ok(W2.party.every((M,i)=>M.id===r.W.party[i].id&&M.arm&&M.arm.k===r.W.party[i].arm.k&&M.lv===r.W.party[i].lv&&Math.round(M.atk)===Math.round(r.W.party[i].atk)),'불러온 뒤 편성·무기·레벨·공격 같음');
ok(W2.tix===r.W.tix&&W2.inv.steel===r.W.inv.steel&&Object.keys(W2.own).length===4,'패·재료·가진 사람 같음');
const W3=A.mkWorld(3);W3.rng=()=>.01;A.chestLoot(W3);ok(W3.drop&&W3.arms[W3.drop],'통째 드랍');
console.log(fail?'실패 '+fail+'개':'규칙 시험 모두 통과');process.exitCode=fail?1:0;
