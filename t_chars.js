// 인물 45명을 한 명씩 혼자 산채에 넣어 본다: 오류가 없는지, 기술·궁극기가 도는지, 깨는 데 걸리는 시간(=세기)이 별마다 고른지
const {A,run}=require('./bot.js');const N=+process.argv[2]||2,LV=9;
const rows=[];
for(const id of A.CHAR_IDS){const c=A.CHARS[id];let t=0,taken=0,ok=0;
  for(let s=1;s<=N;s++){const r=run(s*7,{direct:true,mins:8,god:true,noRevive:true,sv:{v:2,own:{[id]:{lv:LV}},team:[id]}});if(r.result==='깸')ok++;t+=r.result==='깸'?r.time:480;taken+=r.taken}
  rows.push({id,n:c.n,sect:c.sect,star:c.star,t:Math.round(t/N),taken:Math.round(taken/N),ok})}
if(process.argv[3]==='json'){console.log(JSON.stringify(rows))}
else{for(const r of rows)console.log(`${r.sect.padEnd(5,'　')} ★${r.star} ${r.n.padEnd(6,'　')} ${String(r.t).padStart(4)}초  받은 피해 ${String(r.taken).padStart(5)}  깸 ${r.ok}/${N}`);
  for(const s of [5,4,3]){const a=rows.filter(r=>r.star===s).map(r=>r.t);console.log(`★${s}: 평균 ${Math.round(a.reduce((x,y)=>x+y,0)/a.length)}초 · 가장 빠름 ${Math.min(...a)} · 가장 느림 ${Math.max(...a)}`)}
  console.log('못 깬 사람:',rows.filter(r=>r.ok<N).map(r=>r.n).join(', ')||'없음')}
