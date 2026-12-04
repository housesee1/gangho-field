// 비무 1대1 보정 계수 만들기 → src/34_bimu_adj.js
// 전원 같은 육성(공정 비무 조건)으로 같은 별 등급끼리 모두 붙여 보고, 승률이 너무 낮거나 높은 인물의 피해에 계수를 곱해 35~65%쯤으로 모은다.
// 완전히 같게 만들지는 않는다(인물의 강약은 남긴다). 계수는 0.72~1.75 로 묶는다. 인물 기술이나 BIMU_K 가 바뀌면 다시 돌린다: node tools/bimu_balance.js
const fs=require('fs'),{A}=require('../bot.js');A.newOpen();A.new3Open();
const ADD=process.argv[2]==='add';   // add: 지금 계수는 그대로 두고 3기(NEW3_IDS)만 맞춘다 — 기존 인물의 비무 결과·지난 대회 다시 보기가 안 바뀐다
const ids=A.CHAR_IDS,S={};ids.forEach(id=>S[id]=A.bimuSnapFair(id));if(!ADD)for(const k in A.BIMU_ADJ)delete A.BIMU_ADJ[k];
function rates(group){const w={};group.forEach(id=>w[id]=0);let per=0;for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++)for(let k=0;k<8;k++){const r=A.bimuSim(S[group[i]],S[group[j]],A.bimuHash(i*97+j,k,11));w[r.w?group[j]:group[i]]++}per=(group.length-1)*8;const o={};group.forEach(id=>o[id]=w[id]/per);return o}
const LO=.35,HI=.65,log=[];
for(const star of [5,4,3]){const g=ids.filter(id=>A.CHARS[id].star===star);let before=rates(g);
  for(let it=0;it<24;it++){const r=rates(g);let moved=0;for(const id of g){if(ADD&&!A.NEW3_IDS.includes(id))continue;const cur=A.BIMU_ADJ[id]||1;let nx=cur;if(r[id]<LO)nx=cur*(1+Math.min(.12,(LO-r[id])*.5+.02));else if(r[id]>HI)nx=cur*(1-Math.min(.1,(r[id]-HI)*.4+.015));nx=Math.max(.72,Math.min(1.75,nx));if(Math.abs(nx-cur)>1e-4){A.BIMU_ADJ[id]=+nx.toFixed(3);moved++}}if(!moved)break}
  const after=rates(g),sp=o=>{const v=Object.values(o);return Math.round(Math.min(...v)*100)+'~'+Math.round(Math.max(...v)*100)+'%'};
  log.push('★'+star+' '+g.length+'명: 승률 범위 '+sp(before)+' → '+sp(after)+' | 고친 사람 '+g.filter(id=>A.BIMU_ADJ[id]&&A.BIMU_ADJ[id]!==1).map(id=>A.CHARS[id].n+'×'+A.BIMU_ADJ[id]).join(' '))}
const out={};for(const id of ids)if(A.BIMU_ADJ[id]&&A.BIMU_ADJ[id]!==1)out[id]=A.BIMU_ADJ[id];
fs.writeFileSync(__dirname+'/../src/34_bimu_adj.js','/* 비무 1대1 보정 계수(피해에 곱한다). tools/bimu_balance.js 가 만든다 — 손으로 고치지 말 것. 없는 인물은 1 */\nconst BIMU_ADJ='+JSON.stringify(out)+';\n');
console.log(log.join('\n'));
