// 세기 맞추기: 45명을 혼자 산채에 넣어 걸린 시간을 재고, 별마다 목표 시간에 맞게 피해 배율(dm)을 고쳐 src/16_tune.js에 쓴다. 여러 번 되풀이한다.
const fs=require('fs'),cp=require('child_process');const F=__dirname+'/src/16_tune.js';
const TARGET={5:100,4:118,3:136},SLOW={palm:1.08,staff:1.06};
let T={};try{T=JSON.parse(fs.readFileSync(F,'utf8').match(/TUNE=(\{.*?\});/s)[1])}catch(e){}
const write=()=>fs.writeFileSync(F,'/* 인물별 피해 배율 — tools_tune.js가 봇 시험으로 맞춰 쓴 값(손으로 고쳐도 된다). 별마다 혼자 산채를 깨는 시간이 비슷해지게 한다 */\nconst TUNE='+JSON.stringify(T)+';\nfor(const id in TUNE)if(CHARS[id])CHARS[id].dm=TUNE[id];\n');
write();
for(let it=0;it<(+process.argv[2]||3);it++){
  const rows=JSON.parse(cp.execSync('node '+__dirname+'/t_chars.js 2 json',{maxBuffer:1e8}).toString().trim().split('\n').pop());let worst=0;
  const S=JSON.parse(cp.execSync(`node -e "const {A}=require('${__dirname}/bot.js');const o={};for(const id of A.CHAR_IDS)o[id]=A.SECT[A.CHARS[id].sk0].st;console.log(JSON.stringify(o))"`).toString());
  for(const r of rows){const tg=TARGET[r.star]*(SLOW[S[r.id]]||1),k=r.t/tg;worst=Math.max(worst,Math.abs(k-1));T[r.id]=+Math.min(2.2,Math.max(.5,(T[r.id]||1)*Math.pow(k,1.25))).toFixed(3)}
  write();console.log('돌림',it+1,'· 목표에서 가장 먼 사람',Math.round(worst*100)+'%')}
