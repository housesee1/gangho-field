// 연계 여덟 가지, ★5의 장치 열다섯, ★4의 지원, 돌파가 고유 능력을 키우는지 시험
const {A}=require('./bot.js');let fail=0;const ok=(c,m)=>{if(!c){console.log('실패:',m);fail++}};
const mkI=()=>({mx:0,my:0,atk:false,atkP:false,dodge:false,skill:false,ult:false,swap:-1,aiming:false,ax:0,ay:-1});
function mk(team,o){o=o||{};const W=A.mkWorld(3,{v:2,own:Object.fromEntries(team.map(i=>[i,{lv:10,brk:o.brk||0}])),team});W.aimMode='auto';W.foes=[];W.pl.x=300;W.pl.y=520;W.rng=o.rng||W.rng;return W}
function dummy(W,dx,dy,hp,boss){const f=A.addFoe(W,'monk',W.pl.x+(dx||0),W.pl.y+(dy==null?-30:dy),false,1);f.e=Object.assign({},A.ENEMY.monk,{sight:0,pats:[],armor:0,def:40,boss:!!boss,elem:null});f.hp=f.max=hp||1e6;return f}
const names=W=>{const n=W.ev.filter(e=>e.k==='combo').map(e=>e.s);W.ev.length=0;return n};
const sim=(W,t,I)=>{I=I||mkI();for(let i=0;i<t*30;i++)A.step(W,1/30,I);return I};
// ── 연계 ──
{const W=mk(['shaolin5','jeonghye']),f=dummy(W);A.hurtFoe(W,f,1,{mi:0,stun:2});A.hurtFoe(W,f,1,{mi:1,src:'sk'});ok(names(W).includes('항마'),'항마')}
{const W=mk(['wudang5','beggar5']),f=dummy(W);A.hurtFoe(W,f,1,{mi:0,unb:4});ok(f.unbT>0,'실중 걸림');A.hurtFoe(W,f,1,{mi:1,heavy:1});ok(names(W).includes('이유제강')&&f.stunT>=1.5,'이유제강')}
{const W=mk(['maeseolhwa','jeomchang5']),f=dummy(W);for(let i=0;i<5;i++)A.hurtFoe(W,f,1,{mi:0});ok(f.plum===5,'매화흔 5');A.hurtFoe(W,f,1,{mi:1,prc:1});ok(names(W).includes('매화난만')&&f.plum===0,'매화난만')}
{const W=mk(['gongdong4','jeomchang5']),f=dummy(W);A.hurtFoe(W,f,1,{mi:0,ddn:.2});const h0=f.hp;A.hurtFoe(W,f,1,{mi:1,prc:1});const a=h0-f.hp;f.ddnT=0;const h1=f.hp;A.hurtFoe(W,f,1,{mi:1,prc:1});W.ev.length&&0;ok(a>(h1-f.hp)*1.3,'파죽(방어 무시+치명)이 더 아픔 '+a+' vs '+(h1-f.hp))}
{const W=mk(['maeseolhwa','jong5']),f=dummy(W);A.hurtFoe(W,f,1,{mi:0});ok(!names(W).includes('합격'),'혼자서는 합격 없음');A.hurtFoe(W,f,1,{mi:1});ok(names(W).includes('합격'),'합격');A.hurtFoe(W,f,1,{mi:0});ok(!names(W).includes('합격'),'합격은 1.5초에 한 번')}
{const W=mk(['ice5','shaolin5']),f=dummy(W);A.hurtFoe(W,f,1,{mi:0,frz:3});ok(f.frzT>0,'얼림');A.hurtFoe(W,f,1,{mi:1,heavy:1});ok(names(W).includes('쇄빙')&&f.frzT===0,'쇄빙')}
{const W=mk(['blood5','heukryeon']),f=dummy(W);A.hurtFoe(W,f,1,{mi:0,bleed:.5});const rem=f.bldD*f.bldT,h0=f.hp;A.hurtFoe(W,f,.01,{mi:1,maki:1});ok(names(W).includes('혈폭')&&f.bldT===0&&h0-f.hp>=rem*.9,'혈폭')}
{const W=mk(['tang5','gongdong4']),f=dummy(W);A.hurtFoe(W,f,.01,{mi:0,psn:.3});const h0=f.hp;sim(W,1.05);const d1=h0-f.hp;A.hurtFoe(W,f,.0001,{mi:1,ddn:.2});W.ev.length=0;const h1=f.hp;sim(W,1.0);const d2=h1-f.hp;ok(d2>d1*1.7,'부식: 독이 두 배 '+d1+'→'+d2)}
// ── ★5 장치 ──
{const W=mk(['maeseolhwa','jong3']),f=dummy(W),M=W.party[0];for(let i=0;i<30;i++)A.hurtFoe(W,f,1,{mi:0});ok(M.stk===24,'매화 24까지');M.qi=100;const I=mkI();I.ult=true;const k0=W.ev.length;sim(W,3,I);ok(M.stk===0&&W.assist.some(a=>a.k==='echo'),'궁극기가 매화를 쓰고 지원을 남김');
  W.ev.length=0;A.trySwap(W,1);W.swapCd=0;const h0=f.hp;A.hurtFoe(W,f,.0001,{mi:1});const d0=h0-f.hp;sim(W,.3);ok(h0-f.hp>d0+50,'교체한 뒤에도 매화 검기가 따라 나감')}
{const W=mk(['jong5'],{rng:()=>.01}),f=dummy(W),M=W.party[0];for(let i=0;i<5;i++)A.hurtFoe(W,f,1,{});ok(M.stk===5,'치명타마다 검의');M.skCd=9;const I=mkI();I.skill=true;const h0=f.hp;sim(W,.6,I);ok(M.stk<5&&M.skCd>8&&h0-f.hp>0,'검의가 차면 쉬는 중에도 강화 기술')}
{const W=mk(['wudang5','hua3']),f=dummy(W);const I=mkI();I.skill=true;A.step(W,1/30,I);A.step(W,1/30,I);ok(W.pl.parryT>0,'받아넘기기 자세');sim(W,.7);const r=A.hurtFoe&&null;const hp0=W.party[0].hp;const hit=(function(){return W.pl.parryT>0})();
  const took=require('./bot.js').A;const res=(new Function('A','W','return A.PRIM&&1'))(A,W);const hurt=A.stepPlayer?0:0;
  const before=W.party[1].bAtkT;const HP=W.party[0].hp;const fn=A.foesIn;/* 적의 공격을 흉내 */ const hp=W.party[0].hp;
  const ok2=(function(){const g=A.addFoe(W,'thug',W.pl.x+10,W.pl.y,false,1);g.aggro=true;g.cd=0;g.e=Object.assign({},A.ENEMY.thug,{pats:[A.ENEMY.thug.pats[0]]});W.pl.parryT=0;return g})();
  let got=false;for(let t=0;t<200&&!got;t++){const J=mkI();if(ok2.st==='wind'&&ok2.w-ok2.t<.12&&W.pl.st==='idle'&&W.party[0].skCd<=0)J.skill=true;W.party[0].skCd=Math.min(W.party[0].skCd,0);A.step(W,1/30,J);if(W.ev.some(e=>e.k==='text'&&e.s==='받아넘김!'))got=true}
  ok(got,'받아넘김 성공');ok(W.party[0].hp===HP,'받아넘기면 피해 없음');ok(W.party[1].bAtkT>0&&W.party[1].bAtk>=.25,'아군 모두 피해 증가')}
{const W=mk(['shaolin5']),f=dummy(W);A.hurtFoe(W,f,1,{heavy:1,src:'sk'});ok(f.stunT<=0&&f.grog>90,'경직이 쌓임 '+f.grog);A.hurtFoe(W,f,1,{heavy:1,fin:1});ok(f.stunT>=1.5,'경직이 차면 기절');
  const W2=mk(['shaolin3']),g=dummy(W2);A.hurtFoe(W2,g,1,{heavy:1,src:'sk'});ok(g.grog<f.grog+60&&g.grog===55,'다른 소림 제자는 더 느리게 쌓임')}
{const W=mk(['jeonghye']),M=W.party[0];dummy(W);M.qi=100;const I=mkI();I.ult=true;sim(W,1.5,I);ok(W.fields.length===1,'불광 장판');M.hp=Math.round(M.max*.5);const h0=M.hp;sim(W,2);ok(M.hp>h0&&M.bAtkT>0,'장판 안에서 회복·강화');W.pl.x+=200;const h1=M.hp;sim(W,2);ok(M.hp===h1,'장판 밖에서는 회복 없음')}
{const W=mk(['kunlun5']),M=W.party[0],f=dummy(W,0,-90),g=dummy(W,40,-90,5);const I=mkI();I.skill=true;const x0=W.pl.x,y0=W.pl.y;sim(W,.2,I);ok(A.hyp(W.pl.x-x0,W.pl.y-y0)>40,'적 뒤로 순간 이동');const h=f.hp;sim(W,.6);ok(W.ev.some(e=>e.k==='ghost'),'잔영');W.ev.length=0;
  M.skCd=5;A.hurtFoe(W,g,9,{});ok(g.dead&&M.skCd===0,'쓰러뜨리면 기술 바로 다시')}
{const W=mk(['cheongseong5']),M=W.party[0];dummy(W,0,-60);const I=mkI();I.atk=true;sim(W,.2,I);const n0=W.shots.filter(s=>s.side==='p').length;W.shots=[];M.qi=100;const J=mkI();J.ult=true;sim(W,1.6,J);ok(M.formT>0,'쾌검 상태');W.shots=[];W.pl.st='idle';const K=mkI();K.atk=true;sim(W,.12,K);ok(W.shots.filter(s=>s.side==='p').length===n0*2,'검기 두 갈래 '+n0+'→'+W.shots.filter(s=>s.side==='p').length)}
{const W=mk(['jeomchang5']),f=dummy(W),g=dummy(W,20,-30);A.hurtFoe(W,f,1,{seal:8,src:'sk'});const h=g.hp;A.hurtFoe(W,f,1,{fin:1,prc:1});ok(f.sealT===0&&g.hp<h,'검인이 터져 주위까지')}
{const W=mk(['gongdong5','hua3']),f=dummy(W);let n=0;while(f.openT<=0&&n<10){A.hurtFoe(W,f,1,{fin:1});n++}ok(f.openT>0&&n===4,'네 번 만에 무방비 ('+n+')');const W2=mk(['hua3']),g=dummy(W2);W2.rng=()=>.5;W.rng=()=>.5;const a=g.hp;A.hurtFoe(W2,g,1,{});const base=a-g.hp;f.ddnT=0;const b=f.hp;A.hurtFoe(W,f,1,{mi:1});ok(Math.abs((b-f.hp)/base-1.4)<.05,'무방비: 누가 때려도 4할 더 '+((b-f.hp)/base).toFixed(2))}
{const W=mk(['heukryeon']),M=W.party[0],f=dummy(W,0,-50),g=dummy(W,24,-50);M.qi=100;const I=mkI();I.ult=true;sim(W,1.6,I);ok(M.formT>0&&M.maki===5,'천마강림: 마기 가득');const J=mkI();J.skill=true;sim(W,.6,J);ok(M.maki===5,'터뜨려도 마기가 줄지 않음');
  W.pl.st='idle';const h=g.hp;W.pl.x=f.x-40;W.pl.y=f.y+60;g.x=f.x+26;g.y=f.y;W.shots=[];const K=mkI();K.atk=true;K.aiming=true;W.aimMode='drag';const d=A.hyp(f.x-W.pl.x,f.y-4-(W.pl.y-5));K.ax=(f.x-W.pl.x)/d;K.ay=(f.y-4-(W.pl.y-5))/d;sim(W,.9,K);ok(g.hp<h,'기본 공격이 주위까지 휩쓺')}
{const W=mk(['blood5']),M=W.party[0],f=dummy(W);W.rng=()=>.5;const a=f.hp;A.hurtFoe(W,f,1,{});const base=a-f.hp;const I=mkI();I.skill=true;sim(W,.4,I);ok(M.mode,'혈마 켬');const b=f.hp;A.hurtFoe(W,f,1,{});ok(Math.abs((b-f.hp)/base-1.45)<.06,'혈마: 피해 +45% '+((b-f.hp)/base).toFixed(2));const h=M.hp;sim(W,2);ok(M.hp<h,'체력이 줆');M.hp=Math.round(M.max*.09);sim(W,.2);ok(!M.mode,'1할 아래에서 저절로 꺼짐')}
{const W=mk(['sado5']),M=W.party[0],f=dummy(W,0,-80,3000);f.dx=0;f.dy=1;const I=mkI();I.skill=true;sim(W,.4,I);ok(f.markT>0,'표식');const y0=W.pl.y;M.skCd=0;const J=mkI();J.skill=true;const h=f.hp;sim(W,.4,J);ok(f.markT===0&&f.hp<h&&Math.abs(W.pl.y-y0)>40&&M.skCd>4,'표식으로 이동해 터뜨림');
  M.skCd=0;const K=mkI();K.skill=true;sim(W,.4,K);ok(f.markT>0,'다시 표식');M.skCd=5;A.hurtFoe(W,f,99,{});ok(f.dead&&M.skCd===0,'표식 찍힌 적이 쓰러지면 바로 다시')}
{const W=mk(['beggar5','hua3']),M=W.party[0],f=dummy(W,0,-40);M.qi=100;const I=mkI();I.ult=true;sim(W,1.7,I);ok(W.assist.some(a=>a.k==='slam'),'타구 지원');A.trySwap(W,1);W.ev.length=0;const h=f.hp;A.hurtFoe(W,f,.0001,{mi:1});sim(W,.3);const d1=h-f.hp;ok(d1<50,'마무리가 아니면 안 나옴');A.hurtFoe(W,f,.0001,{mi:1,fin:1});sim(W,.3);ok(h-f.hp>d1+100,'마무리 일격마다 봉이 내려침')}
{const W=mk(['tang5','hua3']),M=W.party[0],f=dummy(W,0,-70);const I=mkI();I.skill=true;sim(W,.5,I);ok(W.turrets.length===1,'기관 설치');A.trySwap(W,1);const h=f.hp;sim(W,3);ok(f.hp<h&&f.psnT>0,'교체해도 기관이 독침을 쏨');sim(W,9);ok(W.turrets.length===0,'10초 뒤 사라짐')}
{const W=mk(['ice5','beggar3']),W2=mk(['ice4','beggar3']);for(const w of [W,W2])w.rng=()=>.5;const f=dummy(W),g=dummy(W2);for(const [w,x] of [[W,f],[W2,g]]){A.hurtFoe(w,x,.0001,{mi:0,frz:3});w.ev.length=0}const a=f.hp,b=g.hp;A.hurtFoe(W,f,.0001,{mi:1,heavy:1});A.hurtFoe(W2,g,.0001,{mi:1,heavy:1});ok(Math.abs((a-f.hp)/(b-g.hp)-1.5)<.08,'설리가 있으면 쇄빙 1.5배 '+((a-f.hp)/(b-g.hp)).toFixed(2))}
// ── ★4 지원 ──
const out=(a,chk,m)=>{const W=mk([a,'hua3']),f=dummy(W,0,-20);A.trySwap(W,1);ok(chk(W,W.party[1],f),m)};
out('hua4',(W,M)=>M.bCritT>0&&M.bCrit===.15,'청허자: 치명 확률');out('jong4',(W,M)=>M.bAtkT>0&&M.bAtk===.18,'현진자: 피해');out('wudang4',(W,M)=>W.pl.shield===Math.round(M.max*.14),'청명진인: 보호막');
out('shaolin4',(W,M,f)=>f.stunT>=.9,'혜각: 들어오며 기절');out('kunlun4',(W,M)=>M.bHasteT>0,'백운자: 빠르게');out('cheongseong4',(W,M)=>M.qi>=52&&M.qi<=54,'송풍자: 기 +12');out('jeomchang4',(W,M,f)=>f.ddnT>0&&f.ddn===.2,'창해자: 방어 깎기');
out('demon4',(W,M)=>M.bLsT>0,'귀혼: 흡수');out('beggar4',(W,M)=>M.bDrT>0&&M.bDr===.2,'취걸: 피해 줄임');
{const W=mk(['emei4','hua3']);A.trySwap(W,1);W.swapCd=0;W.party[1].hp=100;A.trySwap(W,0);ok(W.party[1].hp>100,'정현 사태: 들어올 때 회복')}
const aura=(a,st,m)=>{const W=mk(['hua3',a]),W2=mk(['hua3','jong4']);W.rng=W2.rng=()=>.5;const f=dummy(W),g=dummy(W2);st(f);st(g);const x=f.hp,y=g.hp;A.hurtFoe(W,f,1,{});A.hurtFoe(W2,g,1,{});ok((x-f.hp)/(y-g.hp)>1.1,m+' '+((x-f.hp)/(y-g.hp)).toFixed(2))};
aura('blood4',f=>{f.bldT=5;f.bldD=0},'혈수 노괴: 출혈 중인 적');aura('ice4',f=>{f.slowT=5;f.slow=.1},'한빙 노조: 느려진 적');aura('tang4',f=>{f.psnT=5;f.psnD=0},'당노: 독 걸린 적');aura('sado4',f=>{f.hp=f.max*.2},'전노: 체력 3할 아래');
// ── 돌파 ──
{const a=A.mkMember('hua4',{brk:0}),b=A.mkMember('hua4',{brk:5}),c=A.mkMember('hua4',{brk:3});ok(Math.abs(b.pv/a.pv-1.5)<1e-9&&Math.abs(c.pv/a.pv-1.3)<1e-9,'돌파 3·5단계에서 고유 능력 30%·50% 커짐');ok(Math.abs(b.dmB-1.75)<1e-9&&Math.round(b.max/a.max*100)===125,'★4 돌파 5: 피해 +75%, 체력 +25%')}
ok(A.COMBOS.length===8,'연계 여덟');console.log(fail?'실패 '+fail+'개':'연계·장치·지원 시험 모두 통과');process.exitCode=fail?1:0;
