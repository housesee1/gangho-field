// 비무대회용 인물별 기술·궁극기 총 배율 재기 → src/34_bimu_data.js
// 실제 전투 계산(30_world)을 돌려, 움직이지 않는 허수아비(방어 0·속성 없음)에게 기술 한 번·궁극기 한 번이 공격력의 몇 배를 넣는지 잰다(치명타 없이).
// 인물의 기술 자료가 바뀌면 다시 돌린다: node tools/bimu_measure.js
const fs=require('fs'),{A}=require('../bot.js');A.newOpen();A.new3Open();
const out={};
function measure(id,what){const W=A.mkWorld(7,{v:2,own:{[id]:{lv:40}},team:[id]}),M=W.party[0],p=W.pl;W.rng=()=>.99;
  const k=Object.keys(A.ENEMY).find(k=>!A.ENEMY[k].boss);A.addFoe(W,k,p.x,p.y-34,false,1);const f=W.foes[W.foes.length-1];f.e=Object.assign({},f.e,{def:0,elem:null,pats:[],spd:0,armor:0,guard:null,clone:null,rage:null});f.max=f.hp=1e12;f.lv=1;f.st='idle';f.aggro=true;
  p.fx=0;p.fy=-1;M.skCd=0;M.qi=what==='u'?100:0;W.ultFx='never';
  const I={mx:0,my:0,swap:-1,atk:what==='a',skill:what==='s',ult:what==='u',dodge:false,atkP:false};let h0=f.hp;if(what==='a'){M.skCd=999;for(let i=0;i<30*12;i++){f.stunT=99;f.x=p.x+p.fx*34;f.y=p.y+p.fy*34;f.kx=f.ky=0;M.qi=0;M.skCd=999;I.atk=true;A.step(W,1/30,I);M.hp=M.max}return (h0-f.hp)/M.atk/12}
  for(let i=0;i<30*7;i++){f.stunT=99;f.x=p.x+p.fx*34;f.y=p.y+p.fy*34;f.kx=f.ky=0;if(W.freeze>0)W.freeze=0;A.step(W,1/30,I);I.skill=I.ult=false;M.hp=M.max}
  return (h0-f.hp)/M.atk}
for(const id of A.CHAR_IDS){const s=measure(id,'s'),u=measure(id,'u'),a=measure(id,'a');out[id]=[+s.toFixed(2),+u.toFixed(2),+a.toFixed(3)]}
const zero=Object.keys(out).filter(id=>out[id][0]<=0||out[id][1]<=0);
fs.writeFileSync(__dirname+'/../src/34_bimu_data.js','/* 비무대회용 인물별 [기술 한 번의 총 배율, 궁극기 한 번의 총 배율, 평타만 칠 때 1초당 배율] (공격력 대비). tools/bimu_measure.js 가 실제 전투 계산으로 재서 만든다 — 손으로 고치지 말 것.\n   피해를 주지 않는 기술(회복·강화)은 0으로 나온다: 비무 계산에서 따로 다룬다 */\nconst BIMU_K='+JSON.stringify(out)+';\n');
console.log('평타 초당 배율 낮은 순',Object.keys(out).sort((x,y)=>out[x][2]-out[y][2]).slice(0,5).map(id=>A.CHARS[id].n+' '+out[id][2]).join(', '),'| 높은 순',Object.keys(out).sort((x,y)=>out[y][2]-out[x][2]).slice(0,5).map(id=>A.CHARS[id].n+' '+out[id][2]).join(', '));
console.log('잰 사람',Object.keys(out).length,'| 0으로 나온 사람',zero.map(id=>A.CHARS[id].n+JSON.stringify(out[id])).join(' '));
const v=Object.values(out);console.log('기술 평균',(v.reduce((a,x)=>a+x[0],0)/v.length).toFixed(2),'최대',Math.max(...v.map(x=>x[0])),'| 궁극기 평균',(v.reduce((a,x)=>a+x[1],0)/v.length).toFixed(2),'최대',Math.max(...v.map(x=>x[1])));
