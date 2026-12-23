// 초식 판 세기 재기: node tools/balneo.js '{"f2":1,...}' 판수
const {A,run}=require('../bot.js');const T=JSON.parse(process.argv[2]||'{}'),N=+process.argv[3]||10;let w=0,dead={},bt={},fn=[],fl=[];
for(let s=0;s<N;s++){let cur=0,F={},n=0,L='';const r=run(301+s*13,{rogue:'maeseolhwa',own:['maeseolhwa','jeonghye','heukryeon'],tree:T,mins:40,tick:(W,dt)=>{const R=W.run;if(!R)return;n=R.fN;L=R.fL.join('');if(R.floor!==cur){cur=R.floor;F[cur]=0}const rm=R.rooms[R.cur];if(rm&&rm.type==='boss'&&W.foes.some(x=>x.e.boss&&!x.dead))F[cur]+=dt}});
 const W=r.W;let Z=W.rgLast;if(!Z&&W.run)Z=A.rgEnd(W,false);if(r.result==='깸')w++;else dead[Z.floor]=(dead[Z.floor]||0)+1;fn.push(n);fl.push(L);for(const k in F)(bt[k]=bt[k]||[]).push(F[k])}
const avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length);console.log('깸',w+'/'+N,'쓰러진 층',JSON.stringify(dead),'우두머리초',Object.keys(bt).map(k=>k+':'+avg(bt[k])).join(' '),'카드',fn.join(','),'성',fl.join(' '));
