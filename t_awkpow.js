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
console.log(bad?'각성의 힘 시험 실패 '+bad:'각성의 힘 시험 모두 통과');process.exit(bad?1:0);
