// 지방 여섯 곳 시험: 봇이 지방마다 ① 권장 레벨의 처음 ★3 셋으로 던전 ② 권장 레벨 ★5 셋 ③ 들판을 걸어서 던전까지 ④ 권장보다 6 낮은 레벨(죽어야 정상)
const {A,run}=require('./bot.js');const N=+process.argv[2]||2;let bad=0;
const T5=['maeseolhwa','jeonghye','heukryeon'],own=(ids,lv)=>({v:2,own:Object.fromEntries(ids.map(i=>[i,{lv}])),team:ids});
const avg=(o)=>{const r=[];for(let s=1;s<=N;s++){const x=run(s,o);r.push(x)}return r};
for(const k of A.REG_ORDER){const R=A.REGION[k];console.log(`■ ${R.n} · ${R.dun.n} (권장 Lv.${R.rec})`);
  const f=(t,o,expectDie)=>{const r=avg(o),ok=r.filter(x=>x.result==='깸').length;if(!expectDie&&ok<N)bad++;
    console.log('  '+t+': 깸 '+ok+'/'+N+' · 시간 '+r.map(x=>x.time+'초').join(',')+' · 쓰러진 사람 '+r.map(x=>x.falls).join(',')+' · 전멸 '+r.map(x=>x.deaths).join(',')+(ok<N?'  ← '+r.map(x=>x.result).join(' / '):''))};
  f('★3 셋 권장 레벨',{reg:k,direct:true,lv:R.rec});
  f('★5 셋 권장 레벨',{reg:k,direct:true,sv:own(T5,R.rec)});
  f('들판부터 걸어서(★5, 권장-1)',{reg:k,sv:own(T5,R.rec-1),mins:14});
  f('권장보다 6 낮음(★3)',{reg:k,direct:true,lv:Math.max(1,R.rec-6),noRevive:true},true)}
// 보상·정예·특산·선택권·하루 보상
{const W=A.mkWorld(7);console.log('처음 초빙패',W.tix,'· 하루 보상',A.dayTick(W,'2026-12-03'),W.tix,'· 같은 날 다시',A.dayTick(W,'2026-12-03'),W.tix);
 A.travel(W,'hubei');A.startRun(W);W.map.boss=true;A.chestLoot(W);const a=Object.assign({},W.loot),t1=W.tix;W.loot={};A.chestLoot(W);console.log('호북 첫 상자',JSON.stringify(a),'· 두 번째',JSON.stringify(W.loot),'· 깬 횟수',JSON.stringify(W.cleared));
 A.leaveRun(W);console.log('나온 곳',W.map.name,'정예',W.foes.filter(f=>f.elite).map(f=>f.e.n+' Lv.'+f.lv+' 체력 '+f.max).join(),'특산',W.map.objs.filter(o=>o.herb).length);
 const e=W.foes.find(f=>f.elite),t0=W.tix;A.killFoe(W,e,W.party[0]);console.log('정예 처치 → 초빙패',W.tix-t0,'특산',W.inv.s_hubei,'· 오늘 기록',JSON.stringify(W.daily.el));W.foes=[];const o=W.map.objs.find(o=>o.herb);W.pl.x=o.x;W.pl.y=o.y;const I={mx:0,my:0,swap:-1};A.step(W,1/30,I);
 console.log('특산 주움',W.inv.s_hubei,'남은 특산',W.map.objs.filter(o=>o.herb).length);W.foes=[];A.travel(W,'hubei');console.log('다시 들어오면 특산',W.map.objs.filter(o=>o.herb).length,'정예',W.foes.filter(f=>f.elite).length,'(하루에 한 번)');A.dayTick(W,'2026-12-04');W.foes=[];A.travel(W,'hubei');console.log('다음 날 특산',W.map.objs.filter(o=>o.herb).length,'정예',W.foes.filter(f=>f.elite).length);
 W.tix=200;const n0=W.pick;A.pull(W,10);A.pull(W,10);A.pull(W,10);A.pull(W,10);console.log('40번 뽑음 → 선택권',W.pick);A.pull(W,10);console.log('50번 →',W.pick,'· 고르기',JSON.stringify(A.pickChar(W,'ice5')),'남은',W.pick,'· ★4는 못 고름',A.pickChar(W,'hua4'))}
// 무공 강화: 상한은 한계돌파 + 1, 재료로 올린다, 피해에 반영, 저장
{const W=A.mkWorld(3),M=W.party[0],ok=(c,t)=>{if(!c){bad++;console.log('실패: '+t)}};for(const k in A.MATS)W.inv[k]=500;
 ok(A.mgCap(M)===1&&!A.mgUp(W,M,'s'),'돌파 0이면 못 올림');M.brk=2;ok(A.mgCap(M)===3,'돌파 2 → 상한 3');ok(A.mgUp(W,M,'s')&&A.mgUp(W,M,'s')&&!A.mgUp(W,M,'s'),'3단계에서 막힘');ok(W.inv.insight===500&&W.inv.m_lo===491,'재료 차감(깨달음은 안 듦) '+W.inv.insight+','+W.inv.m_lo);
 W.inv.m_lo=0;ok(!A.mgUp(W,M,'a'),'재료 없으면 못 올림');M.brk=5;W.inv.m_lo=500;for(let i=0;i<9;i++)A.mgUp(W,M,'u');ok(M.mg.u===6&&A.mgCap(M)===6,'6단계가 끝');
 const dmg=(u)=>{const W2=A.mkWorld(9,{v:2,own:{hua3:{lv:5,brk:5,mg:{a:1,s:1,u}}},team:['hua3']});A.addFoe(W2,'boar',100,100,false,1);const f=W2.foes[W2.foes.length-1];f.st='idle';let t=0;for(let i=0;i<300;i++){W2.rng=()=>.5;const h0=f.hp;A.hurtFoe(W2,f,1,{src:'ult'});t+=h0-f.hp;f.hp=f.max}return t};
 const d1=dmg(1),d6=dmg(6);ok(Math.abs(d6/d1-1.3)<.02,'궁극기 6단계 = 피해 +30% (실제 '+(d6/d1).toFixed(3)+')');
 const W3=A.mkWorld(1,{v:2,own:{hua3:{lv:3,brk:2,mg:{a:2,s:3,u:1}}},team:['hua3']});ok(W3.party[0].mg.s===3&&W3.party[0].mg.a===2,'저장에서 불러옴');
 const W4=A.mkWorld(1);A.ownChar(W4,'hua3');ok(W4.own.hua3.brk===1&&W4.inv.insight===1,'중복 → 돌파와 깨달음');console.log('무공 강화 시험 끝')}
{ // 한계돌파 고유 효과 · 궁극기 2배
 const ok=(c,s)=>{if(!c){bad++;console.log("  ✗ "+s)}};
 const hit=(id,brk,src,hpk)=>{const W2=A.mkWorld(9,{v:2,own:{[id]:{lv:5,brk}},team:[id]});A.addFoe(W2,'boar',100,100,false,1);const f=W2.foes[W2.foes.length-1];f.st='idle';f.max=1e7;let t=0;for(let i=0;i<200;i++){W2.rng=()=>.5;f.hp=f.max*(hpk||.5);const h0=f.hp;A.hurtFoe(W2,f,1,{src});t+=h0-f.hp}return t};
 const r=(a,b)=>(a/b).toFixed(3);
 let u=hit('hua3',0,'ult'),k=hit('hua3',0,'sk');ok(Math.abs(u/k-2)<.03,'궁극기는 같은 배율 기술의 2배 (실제 '+r(u,k)+')');
 let a5=hit('hua3',5,'ult'),a4=hit('hua3',4,'ult');ok(Math.abs(a5/a4-(1.3*1.4/1.32))<.03,'화산 공통 5단계: 궁극기 +30% (실제 '+r(a5,a4)+')');
 let s1=hit('hua3',1,'sk'),s0=hit('hua3',0,'sk');ok(Math.abs(s1/s0-1.2*1.08)<.03,'화산 공통 1단계: 기술 +20% (실제 '+r(s1,s0)+')');
 let e3=hit('gongdong5',3,'atk',.2),e3n=hit('gongdong5',3,'atk',.5);ok(e3/e3n>1.3,'공동 ★5 3단계: 약해진 적에게 더 세다 (실제 '+r(e3,e3n)+')');
 for(const id of A.CHAR_IDS){const c=A.CHARS[id];ok(A.brkList(c).length===3&&(c.star===5)===!!A.BRK_FX[id],id+' 돌파 효과 3개·★5만 고유');ok(A.brkList(c).every(f=>A.brkText(f).length>3),id+' 설명 글')}
 const W5=A.mkWorld(3,{v:2,own:{maeseolhwa:{lv:5,brk:5}},team:['maeseolhwa']}),M5=W5.party[0];ok(M5.bk.refund===40&&M5.bk.stk===1&&Math.abs(M5.bk.cd-.7)<1e-9,'매설화 5단계 효과가 모두 켜짐');
 const W6=A.mkWorld(3,{v:2,own:{maeseolhwa:{lv:5,brk:0}},team:['maeseolhwa']});ok(Object.keys(W6.party[0].bk).length===0,'돌파 0이면 효과 없음');
 let g5=hit('gongdong5',5,'sk'),g0=hit('gongdong5',0,'sk');ok(Math.abs(g5/g0-3)<.05,'★5 5단계: 기본 피해 3배 (실제 '+r(g5,g0)+')');const Wh=A.mkWorld(3,{v:2,own:{gongdong5:{lv:1,brk:5}},team:['gongdong5']});ok(Wh.party[0].max===Math.round(A.CHARS.gongdong5.hp*1.5),'★5 5단계: 체력 +50%');
 console.log('한계돌파 효과 시험 끝')}
console.log(bad?'못 깬 조합·실패 '+bad:'모두 통과')
