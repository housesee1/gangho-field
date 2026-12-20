const {A,run}=require('/home/claude/gangho-field/bot.js');
const cfg=JSON.parse(process.argv[2]||'{}');if(cfg.hp)A.RG_FOE_HP.splice(0,9,...cfg.hp);if(cfg.atk)A.RG_FOE_ATK.splice(0,9,...cfg.atk);
const PC={};const ids=A.RG15,seeds=+(process.argv[3]||3);let win=0,n=0,dead={},bossT={},minS=0;
for(const id of ids)for(let s=0;s<seeds;s++){let cur=0,F={},minHp=1;
  const r=run(201+s*17+ids.indexOf(id)*5,{rogue:id,own:[id,'jeonghye','heukryeon'],mins:40,tick:(W,dt)=>{const R=W.run;if(!R)return;if(R.floor!==cur){cur=R.floor;F[cur]=0}const rm=R.rooms[R.cur];if(rm&&rm.type==='boss'&&W.foes.some(x=>x.e.boss&&!x.dead))F[cur]+=dt;const M=W.party[W.act];minHp=Math.min(minHp,M.hp/M.max)}});
  const W=r.W;let L=W.rgLast;if(!L&&W.run)L=A.rgEnd(W,false);n++;PC[id]=PC[id]||[0,0];PC[id][1]++;if(r.result==="깸"){win++;PC[id][0]++}else if(r.result==='쓰러짐'){dead[L.floor]=(dead[L.floor]||0)+1}
  for(const k in F){bossT[k]=bossT[k]||[];bossT[k].push(F[k])}minS+=minHp}
const avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length);
console.log(Object.entries(PC).map(([k,v])=>k.slice(0,8)+' '+v[0]+'/'+v[1]).join(' · '));console.log(JSON.stringify(cfg),'깸',win+'/'+n,'쓰러진 층',JSON.stringify(dead),'우두머리 평균초',Object.keys(bossT).map(k=>k+':'+avg(bossT[k].filter(x=>x>0))).join(' '),'최저체력 평균',(minS/n).toFixed(2));
