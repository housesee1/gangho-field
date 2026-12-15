// 풀돌 각성의 힘: 돌파 5에서 피해·체력·기·궁극기 피해가 오르고, 판마다 한 번 쓰러질 때 되살아난다(불굴). 돌파 4에는 없다.
const {A,run}=require('./bot.js');let bad=0;const ok=(c,s)=>{console.log((c?'  ✓ ':'  ✗ ')+s);if(!c)bad++};
function mk(brk){const {W}=run(41,{rogue:'danchaeun',own:['danchaeun'],mins:.001}),M=W.party[0];M.brk=brk;A.calcStats(M);M.hp=M.max;return{W,M}}
const a=mk(4),b=mk(5),K=A.RG_AWK;
ok(!a.M.awk&&b.M.awk,'돌파 4는 각성 아님, 5는 각성');
ok(Math.abs(b.M.dmB/a.M.dmB-(1.25/1.2)*(1+K.dm))<.01,`피해 배율 ${a.M.dmB.toFixed(3)} → ${b.M.dmB.toFixed(3)}`);
ok(Math.abs(b.M.max/a.M.max-(1.10/1.08)*(1+K.hp))<.02,`체력 ${a.M.max} → ${b.M.max}`);
ok(Math.abs((b.M.bk.qi||0)-(a.M.bk.qi||0)-K.qi)<.25,`기 차는 속도 덤 ${(a.M.bk.qi||0).toFixed(2)} → ${(b.M.bk.qi||0).toFixed(2)}`);
ok(Math.abs((b.M.fx.ultB||0)-(a.M.fx.ultB||0)-K.ult)<.2,`궁극기 피해 덤 ${(a.M.fx.ultB||0).toFixed(2)} → ${(b.M.fx.ultB||0).toFixed(2)}`);
// 불굴
function die(o){const {W,M}=o,p=W.pl;W.foes.length=0;W.shots.length=0;const fs=[];for(let k=0;k<4;k++){const f=A.addFoe(W,'wolf',p.x+30*Math.cos(k*1.57),p.y+30*Math.sin(k*1.57));if(f){f.st='idle';f.hp=f.max=1e6;fs.push(f)}}
  p.inv=0;p.parryT=0;M.hp=5;M.qi=0;let err=null;try{A.hurtPlayer(W,1e6,M.c.elem,p.x+10,p.y,1)}catch(e){err=e}return{err,fs,hp:M.hp,dead:M.dead,qi:M.qi,over:W.over,dmg:fs.reduce((s,f)=>s+(1e6-f.hp),0),inv:p.inv}}
const r1=die(b);if(r1.err)console.log(r1.err.stack.split('\n').slice(0,4).join(' <- '));
ok(!r1.err&&!r1.dead&&r1.hp===Math.round(b.M.max*K.rev)&&r1.qi===100&&r1.dmg>0&&r1.inv>=K.inv-.01,`불굴: 되살아남(체력 ${r1.hp}/${b.M.max}), 기 가득, 주변 피해 ${Math.round(r1.dmg)}`);
const r2=die(b);ok(!r2.err&&r2.dead,'불굴은 판마다 한 번: 두 번째는 쓰러진다');
const r3=die(a);ok(!r3.err&&r3.dead,'돌파 4는 불굴이 없다');
// 평타·기술·궁극기: 15명 모두 각성하면 오류 없이 나가고, 돌파 4보다 피해가 크다. 범위 사본·탄 표시
function trial(id,kind,brk){const {W}=run(41,{rogue:id,own:[id],mins:.001}),M=W.party[0],p=W.pl;M.brk=brk;A.calcStats(M);M.hp=M.max;
  W.foes.length=0;W.shots.length=0;W.locked=false;const fs=[];for(let k=0;k<8;k++){const a=k/8*6.283,d=k%2?30:58,f=A.addFoe(W,'wolf',p.x+Math.cos(a)*d,p.y+Math.sin(a)*d);if(f){f.st='idle';f.hp=f.max=1e7;f.am=0;fs.push(f)}}
  const I={mx:0,my:0,atk:false,atkP:false,dodge:false,skill:false,ult:false,swap:-1,aiming:false,ax:0,ay:-1};let err=null,awkShot=0;
  try{M.qi=kind===2?100:0;M.skCd=kind===1?0:99;if(kind===1)I.skill=true;if(kind===2)I.ult=true;
    for(let n=0;n<60*6;n++){M.hp=M.max;if(kind!==2)M.qi=0;if(kind!==1)M.skCd=99;A.step(W,1/60,I);I.skill=I.ult=false;I.atkP=kind===0&&n%14===0;I.atk=kind===0;if(W.shots.some(s=>s.awk))awkShot=1;W.ev.length=0}}catch(e){err=e}
  return{err,dmg:fs.reduce((s,f)=>s+(1e7-f.hp),0),awkShot}}
let rows=[];for(const id of A.RG15){const r=[];for(const kind of [0,1,2]){const x=trial(id,kind,4),y=trial(id,kind,5);if(y.err)console.log(String(y.err.stack).split('\n').slice(0,3).join(' <- '));
    if(!(!x.err&&!y.err&&y.dmg>x.dmg*1.15)){bad++;console.log('  ✗ '+A.CHARS[id].n+' '+['평타','기술','궁극기'][kind]+`: ${Math.round(x.dmg)} → ${Math.round(y.dmg)}`)}r.push(['평','기','궁'][kind]+' ×'+(y.dmg/Math.max(1,x.dmg)).toFixed(2))}
  rows.push(A.CHARS[id].n+' '+r.join(' '))}
console.log('  돌파 4 → 각성 피해 배수: '+rows.join(' | '));
{const S=A.RG_FX.maeseolhwa,M={id:'maeseolhwa',awk:true},Q=A.rgFxOf(M);ok(Q!==S&&['r','len','rad'].every(k=>typeof S[k]!=='number'||Math.abs(Q[k]/S[k]-A.RG_AWK.rng)<.02)&&A.rgFxOf({id:'maeseolhwa',awk:false})===S,'평타 무늬: 각성 사본만 범위가 커진다(원본은 그대로)')}
{const o={r:40,len:100,n:3,mul:2},M={awk:true},W={pl:{x:0,y:0},ev:[]},q=A.awkO(W,M,o,'ult');ok(q.r===52&&q.len===130&&q.n===4&&o.r===40&&W.ev.length>=2&&A.awkO(W,{awk:false},o,'sk')===o,'기술 동작 값: 범위 1.3배·탄 수 늘림·금빛 고리, 각성 아니면 그대로')}
console.log(bad?'각성의 힘 시험 실패 '+bad:'각성의 힘 시험 모두 통과');process.exit(bad?1:0);
