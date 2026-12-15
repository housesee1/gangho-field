// 15명 변형 기술: 대표가 같은 문파 두 사람의 기술·궁극기를 써도 오류 없이 나가고 피해가 들어가는지
const {A,run}=require('./bot.js');let bad=0;const ok=(c,s)=>{if(!c){bad++;console.log('  ✗ '+s)}};
ok(A.RG15.length===15&&new Set(A.RG15.map(id=>A.CHARS[id].sk0)).size===15,'대표 15명, 문파마다 한 명');
for(const id of A.RG15)ok(A.RG_KIN15[id].length===2&&A.RG_KIN15[id].every(o=>A.CHARS[o].star===5&&A.CHARS[o].sk0===A.CHARS[id].sk0&&!A.RG15.includes(o)),id+': 물려받을 두 사람');
function trial(id,kind,i){const {W}=run(41,{rogue:id,own:[id],mins:.001}),M=W.party[0],p=W.pl;M.brk=5;M.fm=[0,0];M.fm[kind]=i;A.calcStats(M);M.hp=M.max;
  W.foes.length=0;W.shots.length=0;W.locked=false;const fs=[];for(let k=0;k<6;k++){const a=k/6*6.283,f=A.addFoe(W,'wolf',p.x+Math.cos(a)*26,p.y+Math.sin(a)*26);if(f){f.st='idle';f.hp=f.max=1e7;f.am=0;fs.push(f)}}
  const I={mx:0,my:0,atk:false,atkP:false,dodge:false,skill:false,ult:false,swap:-1,aiming:false,ax:0,ay:-1};let err=null,name='';
  try{M.qi=100;M.skCd=0;if(kind===0){I.skill=true;name=A.fmSk(M).n}else{I.ult=true;name=A.fmUlt(M).n}
    for(let n=0;n<60*9;n++){M.hp=M.max;A.step(W,1/60,I);I.skill=I.ult=false;if(n>60&&n%20===0){I.atkP=true}else I.atkP=false;W.ev.length=0}}catch(e){err=e}
  const dmg=fs.reduce((s,f)=>s+(1e7-f.hp),0);return{err,dmg,name,src:A.fmSrc(M,kind)}}
for(const id of A.RG15){const C=A.CHARS[id],row=[];
  for(const kind of [0,1])for(const i of [0,1,2]){const r=trial(id,kind,i),want=i?A.RG_KIN15[id][i-1]:id;if(r.err)console.log(String(r.err.stack).split('\n').slice(0,4).join(' <- '));ok(!r.err,`${C.n} ${kind?'궁극기':'기술'} 변형 ${i}: 오류 ${r.err&&r.err.message}`);ok(r.src===want,`${C.n}: 변형 ${i}의 출처`);row.push((kind?'궁':'기')+i+' '+r.name+' '+Math.round(r.dmg))}
  console.log('  '+C.n.padEnd(4,'　'),row.join(' | '))}
// 돌파가 모자라면 제 것으로
{const {W}=run(7,{rogue:'maeseolhwa',own:['maeseolhwa'],mins:.001}),M=W.party[0];M.fm=[1,1];M.brk=0;ok(A.fmSrc(M,0)==='maeseolhwa'&&A.fmSrc(M,1)==='maeseolhwa','돌파 0: 변형이 안 열린다');M.brk=1;ok(A.fmSrc(M,0)!=='maeseolhwa'&&A.fmSrc(M,1)==='maeseolhwa','돌파 1: 기술 변형 하나');M.brk=2;ok(A.fmSrc(M,1)!=='maeseolhwa','돌파 2: 궁극기 변형 하나');M.fm=[2,2];ok(A.fmSrc(M,0)==='maeseolhwa','돌파 2: 둘째 기술은 아직');M.brk=4;ok(A.fmSrc(M,0)===A.RG_KIN15.maeseolhwa[1]&&A.fmSrc(M,1)===A.RG_KIN15.maeseolhwa[1],'돌파 4: 전부')}
// 인연·소개(12/15): 열다섯 사람끼리 32줄, 한 사람에 넷 이상, 없어진 사람 이름이 글에 없다
{const gone=Object.keys(A.CHARS).filter(id=>A.CHARS[id].star===5&&!A.RG15.includes(id)).map(id=>A.CHARS[id].n.replace(' 대사','')),txt=JSON.stringify(A.RG_BIO)+JSON.stringify(A.RG_BOND15);
 ok(A.RG_BOND15.length===32&&A.RG_BOND15.every(e=>A.RG15.includes(e[0])&&A.RG15.includes(e[1])&&e[0]!==e[1]),'인연 32줄, 모두 대표끼리');ok(new Set(A.RG_BOND15.map(e=>[e[0],e[1]].sort().join())).size===32&&new Set(A.RG_BOND15.map(e=>e[3])).size===32,'겹치는 짝·합격 이름 없음');
 for(const id of A.RG15){const L=A.rgBonds(id);ok(L.length>=4&&L.length<=5,A.CHARS[id].n+': 인연 '+L.length);ok(A.RG_BIO[id]&&A.RG_BIO[id][1].length>60,A.CHARS[id].n+': 소개 글')}
 for(const e of A.RG_BOND15){const b=A.bondOf(e[0],e[1]);ok(b&&b.k==='bond'&&b.n===e[2]&&b.j===e[3],'인연이 실제로 걸린다: '+e[2])}
 for(const n of gone)ok(!txt.includes(n),'없어진 사람 이름이 글에 없다: '+n);ok(!txt.includes('궁주')&&!txt.includes('발차기는 없')&&!/지팡이를 든 설리/.test(txt),'설리는 궁주가 아니다')}
console.log(bad?'변형 시험 실패 '+bad:'변형 시험 모두 통과');process.exit(bad?1:0);
