// 자동 플레이 시험: 봇이 들판을 지나 산채에 들어가 방을 깨고 채주를 잡는다. 오류·NaN·멈춤을 잡는다.
const {A,run}=require('./bot.js');const N=+process.argv[2]||4,MODES=['auto','dir','drag'];let bad=0;
const T5=['maeseolhwa','jeonghye','heukryeon'],own=(ids,lv)=>({v:2,own:Object.fromEntries(ids.map(i=>[i,{lv}])),team:ids});
const show=(t,o)=>{console.log(t);for(let s=1;s<=N;s++){const r=run(s,Object.assign({aim:MODES[s%3]},o));delete r.W;if(r.result!=='깸')bad++;console.log('  seed',s,JSON.stringify(r))}};
show('① 처음 주는 ★3 셋으로 들판부터 (Lv.1)',{});
show('② 처음 주는 ★3 셋, Lv.5로 곧장 산채',{direct:true,lv:5});
show('③ ★5 셋(매설화·정혜·흑련), Lv.5로 곧장 산채',{direct:true,sv:own(T5,5)});
show('④ ★5 셋, Lv.5, 피하지 않는 봇',{direct:true,dodge:false,sv:own(T5,5)});
show('⑤ 옛 저장(v1)에서 이어 하기',{direct:true,sv:{v:1,chars:{maeseolhwa:{lv:6,xp:10},jeonghye:{lv:6,xp:10},heukryeon:{lv:6,xp:10}},clears:1,inv:{ore:5,steel:2,shard:1},arms:{sword1:2,emei:0,demon:1},equip:{maeseolhwa:'sword1',jeonghye:'emei'}}});
console.log('오류 없음 · 못 깬 판 '+bad);
