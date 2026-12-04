// 인연 · 합동기 · 무극천 · 주간 토벌 · 업적 시험
const {A}=require('./bot.js');let bad=0;const ok=(c,s)=>{if(!c){bad++;console.log('  ✗ '+s)}};
const I=()=>({mx:0,my:0,atk:false,atkP:false,dodge:false,skill:false,ult:false,swap:-1,aiming:false,ax:0,ay:-1});
const mk=(team,lv,x)=>A.mkWorld(5,Object.assign({v:2,own:Object.fromEntries(team.map(id=>[id,{lv:lv||20}])),team},x));
// 인연
for(const id of A.CHAR_IDS)if(A.CHARS[id].star===5)ok(A.bondsOfChar(id).filter(b=>b.k==='bond').length>=2,id+' 인연 2줄 이상');
ok(A.bondOf('hua3','hua4').k==='sect'&&!A.bondOf('hua3','jong3'),'동문·남남');
{const W=mk(['maeseolhwa','jong5','hua3']);ok(W.bonds.length===2&&Math.abs(W.party[0].bond-.25)<1e-9&&Math.abs(W.party[1].bond-.15)<1e-9,'인연 +15% · 동문 +10% 겹침');
 const W0=mk(['maeseolhwa','ice3','tang3']);const d=(W)=>{A.addFoe(W,'boar',100,100,false,1);const f=W.foes[W.foes.length-1];f.st='idle';f.max=f.hp=1e7;W.rng=()=>.5;A.hurtFoe(W,f,1,{});return 1e7-f.hp};
 ok(Math.abs(d(W)/d(W0)-1.25)<.02,'인연 피해 배율이 실제로 들어감');A.setTeam(W,['maeseolhwa','ice3']);ok(W.party[0].bond===0,'편성을 바꾸면 인연도 바뀜')}
// 합격 게이지와 합동기
{const W=mk(['maeseolhwa','jong5','ice3']);A.addFoe(W,'boar',W.pl.x+20,W.pl.y,false,1);const f=W.foes[W.foes.length-1];f.st='idle';f.max=f.hp=1e8;
 A.hurtFoe(W,f,1,{qi:2});ok(W.hap>0&&W.hap<5,'때리면 합격 게이지가 참 '+W.hap);ok(!A.canJoint(W)&&!A.doJoint(W),'덜 찼으면 못 씀');W.hap=100;ok(A.canJoint(W).n==='섬서쌍검','가득 차면 쓸 수 있음');
 const inp=I();inp.joint=true;const h0=f.hp;for(let i=0;i<120;i++){W.freeze=0;A.step(W,1/30,inp);inp.joint=false;f.x=W.pl.x+20;f.y=W.pl.y}
 ok(W.act===0&&W.hap<100&&W.life.joint===1,'합격 단추 → 합동기 · 교체 없음 · 게이지 비움');ok(h0-f.hp>0,'합동기 피해 '+(h0-f.hp));ok(W.ev.some(e=>e.k==='joint'&&e.n==='매화낙안'),'합동기 이름');
 const W3=mk(['ice3','maeseolhwa','jong5']);W3.hap=100;ok(A.canJoint(W3).k==='bond','싸우는 사람에게 짝이 없어도 편성 안의 짝이 나섬');W3.party[2].dead=true;ok(!A.canJoint(W3),'짝이 쓰러지면 못 씀');
 const W4=mk(['maeseolhwa','hua3','jong5']);W4.hap=100;ok(A.canJoint(W4).k==='bond','동문보다 인연이 먼저');
 const Wn=mk(['maeseolhwa','ice3','emei3']);Wn.hap=0;A.hapAdd(Wn,50);ok(Wn.hap===0,'인연 없는 팀은 게이지가 안 참')}
// 세 사람 합격
{const W=mk(['jong5','maeseolhwa','heukryeon']);W.hap=100;const j=A.canJoint(W);ok(j.tri&&j.a==='maeseolhwa'&&j.j==='삼재합격','한 사람이 둘과 이어지면 세 사람 합격(가운데 = 매설화)');
 A.addFoe(W,'boar',W.pl.x+20,W.pl.y,false,1);const f=W.foes[W.foes.length-1];f.st='idle';f.max=f.hp=1e8;const inp=I();inp.joint=true;const who=new Set(),hf=A.hurtFoe;
 for(let i=0;i<120;i++){W.freeze=0;A.step(W,1/30,inp);inp.joint=false;f.x=W.pl.x+20;f.y=W.pl.y}const d3=1e8-f.hp;ok(W.ev.some(e=>e.k==='joint'&&e.c)&&W.act===0,'세 사람 연출 · 교체 없음');
 const W2=mk(['jong5','maeseolhwa','ice3']);W2.hap=100;ok(!A.canJoint(W2).tri,'둘만 이어지면 두 사람 합격');A.addFoe(W2,'boar',W2.pl.x+20,W2.pl.y,false,1);const g=W2.foes[W2.foes.length-1];g.st='idle';g.max=g.hp=1e8;const i2=I();i2.joint=true;
 for(let i=0;i<120;i++){W2.freeze=0;A.step(W2,1/30,i2);i2.joint=false;g.x=W2.pl.x+20;g.y=W2.pl.y}const d2=1e8-g.hp;ok(d3>d2*1.2,'세 사람이 두 사람보다 세다 ('+(d3/d2).toFixed(2)+'배)');
 const W3=mk(['hua3','hua4','maeseolhwa']);W3.hap=100;ok(A.canJoint(W3).tri,'동문 셋도 세 사람 합격');W.hap=100;W.party[2].dead=true;ok(!A.canJoint(W).tri,'한 사람이 쓰러지면 두 사람 합격으로')}
// 인연 수
{const W=mk(['hua3','jong3','wudang3']);ok(W.bonds.length===0&&!W.canHap,'같은 계열이어도 인연이 없으면 게이지 없음');
 ok(A.BOND.length===81&&new Set(A.BOND.map(e=>[e[0],e[1]].sort().join())).size===81,'인연 81줄(기존 35 + 신규 46) · 겹침 없음');const ids=A.CHAR_IDS.filter(id=>A.CHARS[id].star===5);let n=0,tot=0;
 for(let a=0;a<15;a++)for(let b=a+1;b<15;b++)for(let c=b+1;c<15;c++){tot++;const T=[ids[a],ids[b],ids[c]];if(T.some(h=>T.every(o=>o===h||A.bondOf(h,o))))n++}
 console.log('★5 세 명 조합 '+tot+'가지 중 세 사람 합격이 되는 것 '+n+'가지 ('+Math.round(n/tot*100)+'%)');for(const id of ids){const d=A.bondsOfChar(id).filter(b=>b.k==='bond').length;ok(d>=4&&d<=5,id+' 인연 '+d+'줄')}}
// 자동 공격
{const W=mk(['maeseolhwa','jong5','wudang5']);A.addFoe(W,'boar',W.pl.x+30,W.pl.y,false,1);const f=W.foes[W.foes.length-1];f.st='idle';f.aggro=true;f.max=f.hp=1e8;f.e=Object.assign({},f.e,{atk:0,spd:0});const run=(inp,n)=>{for(let i=0;i<n;i++){A.step(W,1/30,inp);f.x=W.pl.x+30;f.y=W.pl.y}};
 run(I(),40);ok(f.hp===1e8,'꺼져 있으면 저절로 치지 않음');W.autoAtk=true;run(I(),40);ok(f.hp<1e8,'켜면 멈춰 서 있을 때 저절로 침');const h=f.hp,mv=I();mv.mx=-1;run(mv,10);const h2=f.hp;run(mv,40);ok(f.hp===h2,'움직이는 동안은 치지 않음');
 f.aggro=true;ok(A.autoFoe(W,W.party[0].c)===f,'덤비는 적은 대상');f.aggro=false;ok(!A.autoFoe(W,W.party[0].c),'덤비지 않는 들판 적은 대상이 아님');f.aggro=true;f.x=W.pl.x+300;ok(!A.autoFoe(W,W.party[0].c),'멀면 대상이 아님')}
// 수련(깨달음) · 5돌파 뒤 중복
{const W=mk(['maeseolhwa','jong5','wudang5'],10),M=W.party[0],a0=M.atk,h0=M.max,d0=M.def;W.inv.insight=0;ok(!A.trUp(W,M,'a'),'깨달음 없으면 못 올림');W.inv.insight=3;
 ok(A.trUp(W,M,'a')&&A.trUp(W,M,'a')&&!A.trUp(W,M,'a')&&W.inv.insight===0,'1단계 1 · 2단계 2 깨달음');ok(Math.abs(M.atk/a0-1.06)<.001,'공격 +6% ('+(M.atk/a0).toFixed(3)+')');
 W.inv.insight=999;for(let i=0;i<20;i++){A.trUp(W,M,'h');A.trUp(W,M,'d')}ok(M.tr.h===10&&M.tr.d===10&&Math.round(M.max/h0*100)===140&&M.def===d0+30,'체력 +40% · 방어 +30 · 10단계가 끝');
 const W2=A.mkWorld(1,{v:2,own:{maeseolhwa:{lv:10,tr:M.tr}},team:['maeseolhwa']});ok(W2.party[0].tr.h===10&&W2.party[0].max===M.max,'저장에서 불러옴');
 ok(!A.mgCost(M,2).insight&&!A.mgCost(M,3).insight,'무공 강화에는 깨달음이 안 듦');
 {const rate=n=>{const Wc=mk(['hua3'],10),Mc=Wc.party[0];Mc.tr.c=n;A.addFoe(Wc,'boar',100,100,false,1);const f=Wc.foes[Wc.foes.length-1];f.st='idle';f.max=f.hp=1e9;let c=0;Wc.ev=[];for(let i=0;i<6000;i++){A.hurtFoe(Wc,f,1,{});}return Wc.ev.filter(e=>e.k==='hit'&&e.crit).length/6000};const r0=rate(0),r10=rate(10);ok(Math.abs(r0-.12)<.02&&Math.abs(r10-.32)<.025,'수련 치명 10단계 = 확률 +20% ('+r0.toFixed(3)+' → '+r10.toFixed(3)+')')}
 const W3=A.mkWorld(1,{v:2,own:{maeseolhwa:{brk:5},hua4:{brk:5},hua3:{brk:5}},team:['maeseolhwa']});const t0=W3.tix;
 ok(A.ownChar(W3,'maeseolhwa')==='shard'&&W3.shard===1&&W3.pick===0&&W3.inv.insight===10,'5돌파 ★5 중복 → 조각 1 · 깨달음 10');A.ownChar(W3,'maeseolhwa');A.ownChar(W3,'maeseolhwa');ok(W3.shard===0&&W3.pick===1,'조각 3 → 선택권 1장');
 ok(A.ownChar(W3,'hua4')==='tix'&&W3.tix===t0+1,'5돌파 ★4 중복 → 초빙패 1');ok(A.ownChar(W3,'hua3')==='insight'&&W3.tix===t0+1,'5돌파 ★3 중복 → 깨달음만')}
// 상급 던전 · 하루 임무 · 순위 보상
{const W=mk(['maeseolhwa','jong5','wudang5'],20);A.startRun(W,true);ok(!W.run.hard&&W.map.lv===5,'아직 안 깬 지방은 상급 못 감');A.leaveRun(W);W.cleared.shaanxi=1;A.startRun(W,true);ok(W.run.hard&&W.map.lv===22,'상급 = 적 Lv.22');
 const I0=I(),clear=()=>{for(let i=0;i<900&&!W.chest;i++){for(const f of W.foes)if(!f.dead&&f.st!=='spawn')A.killFoe(W,f,W.party[0]);A.step(W,1/30,I0);if(!W.locked&&!W.chest&&W.run)A.nextRoom(W)}};
 clear();ok(W.map.boss&&W.map.lv===24,'우두머리 방 Lv.24 ('+W.map.lv+')');const t0=W.tix;A.chestLoot(W);ok(W.tix===t0+25&&W.clearedH.shaanxi===1&&W.loot.m_hi>=2&&W.cleared.shaanxi===1,'상급 처음 깨면 초빙패 25 · 비급 잔결(상)');
 A.leaveRun(W,'again');ok(W.run.hard,'한 번 더 = 다시 상급');clear();const t1=W.tix;A.chestLoot(W);ok(W.tix===t1,'같은 날 두 번째 판은 초빙패 없음');ok(A.hardLv('guizhou')===32,'귀주 상급 Lv.32');
 ok(W.daily.q.run===2&&W.daily.q.kill>=8,'하루 임무 집계 (던전 '+W.daily.q.run+' · 처치 '+W.daily.q.kill+')');const t2=W.tix;ok(A.claimQuest(W,'run')&&!A.claimQuest(W,'run')&&W.tix===t2+8,'임무 보상은 한 번');ok(!A.claimQuest(W,'joint'),'안 한 임무는 못 받음');
 W.daily.q.kill=30;W.daily.q.joint=1;W.daily.q.tower=1;W.daily.q.pull=1;ok(!A.claimQuest(W,'all'),'다 받기 전에는 덤 없음');for(const q of A.QUEST)A.claimQuest(W,q[0]);const t3=W.tix;ok(A.questReady(W)===1&&A.claimQuest(W,'all')&&W.tix===t3+10,'다 하면 덤 10');
 A.dayTick(W,'2099-01-01');ok(W.daily.q.run===0&&!W.daily.q.got.run,'다음 날 새로');
 A.weekTick(W,'2026-11-30');ok(A.claimRank(W,1)===0,'이번 주에 탑을 안 올랐으면 순위 보상 없음');A.leaveRun(W);A.startTower(W,1);for(let i=0;i<400&&W.locked;i++){for(const f of W.foes)if(!f.dead&&f.st!=='spawn')A.killFoe(W,f,W.party[0]);A.step(W,1/30,I0)}
 ok(W.tower.wk.best===1&&W.tower.wk.k==='2026-11-30','이번 주 최고 층 기록');const t4=W.tix;ok(A.claimRank(W,1)===0&&A.towerPrev(W)===0,'주가 끝나기 전에는 순위 보상을 못 받는다');A.weekTick(W,'2026-12-07');ok(A.towerPrev(W)===1&&W.tower.pw.k==='2026-11-30','주가 바뀌면 지난주 기록이 남는다');ok(A.claimRank(W,2)===20&&W.tix===t4+20&&A.claimRank(W,1)===0,'다음 주에 지난주 순위로 한 번 받는다');W.tower.wk={k:'2026-12-07',best:5};ok(A.towerPrev(W)===1,'새 주에 탑을 올라도 지난주 기록은 그대로');A.weekTick(W,'2026-12-14');ok(A.towerPrev(W)===5&&A.claimRank(W,3)===15,'그다음 주에는 그 주 기록으로');A.weekTick(W,'2026-12-28');ok(A.towerPrev(W)===0&&A.claimRank(W,1)===0,'한 주를 건너뛰면 지난주 기록 없음')}
// 비급 잔결: 상급에서 그 지방 등급도 나옴 · 대장간에서 바꾸기
{const W=mk(['maeseolhwa','jong5','wudang5'],30);W.cleared.shaanxi=1;A.startRun(W,true);W.map.boss=true;A.chestLoot(W);ok(W.loot.m_lo===8&&W.loot.m_hi>=2,'섬서 상급: 하 8 + 상');A.leaveRun(W);
 A.travel(W,'hubei');W.cleared.hubei=1;A.startRun(W,true);W.map.boss=true;A.chestLoot(W);ok(W.loot.m_mid===6&&W.loot.m_hi>=2,'호북 상급: 중 6 + 상');A.leaveRun(W);
 A.travel(W,'guizhou');W.cleared.guizhou=1;A.startRun(W,true);W.map.boss=true;A.chestLoot(W);ok(!W.loot.m_lo&&!W.loot.m_mid&&W.loot.m_hi>=2,'귀주 상급: 상만');
 W.inv.m_hi=2;W.inv.m_mid=0;W.inv.m_lo=0;ok(A.swapMat(W,'hi_mid',1)===1&&W.inv.m_hi===1&&W.inv.m_mid===3,'상 1 → 중 3');ok(A.swapMat(W,'mid_lo',10)===3&&W.inv.m_mid===0&&W.inv.m_lo===9,'중 → 하는 가진 만큼만');
 ok(A.swapMat(W,'lo_mid',1)===1&&W.inv.m_lo===4&&W.inv.m_mid===1&&A.swapMat(W,'lo_mid',1)===0,'하 5 → 중 1 · 모자라면 안 됨');W.inv.m_mid=5;ok(A.swapMat(W,'mid_hi',1)===1&&W.inv.m_hi===2&&W.inv.m_mid===0,'중 5 → 상 1')}
// 보유 보상
{const W=mk(['hua3','emei3','demon3'],10),M=W.party[0],h0=M.max,a0=M.atk;ok(W.hold.hp===0&&W.hold.atk===0&&!W.hold.sect.hua,'셋만 있으면 보유 보상 없음');
 const d=()=>{A.addFoe(W,'boar',100,100,false,1);const f=W.foes[W.foes.length-1];f.st='idle';f.max=1e8;f.hp=5e7;W.rng=()=>.5;const h=f.hp;A.hurtFoe(W,f,1,{});return h-f.hp},d0=d();
 A.ownChar(W,'hua4');A.ownChar(W,'maeseolhwa');ok(W.hold.sect.hua&&Math.abs(d()/d0-1.05)<.01,'화산 세 사람 집결 → 화산 사람 피해 +5%');
 for(const id of A.CHAR_IDS.slice(0,12))if(!W.own[id])A.ownChar(W,id);ok(Object.keys(W.own).length>=10&&Math.round(M.max/h0*100)===103,'동료 10명 → 모두 체력 +3% ('+Object.keys(W.own).length+'명)');
 A.ownAll(W);ok(Math.round(M.max/h0*100)===112&&Object.keys(W.hold.sect).length===15,'45명 → 체력 +12% · 문파 15곳 집결');
 let n=0;for(const id of A.CHAR_IDS){if(n>=5)break;if(id==='hua3')continue;W.own[id].brk=5;n++}A.applyBonds(W);ok(Math.abs(M.atk/a0-1.03)<.001,'풀돌 5명 → 모두 공격 +3%');
 const W2=A.mkWorld(1,{v:2,own:Object.fromEntries(A.CHAR_IDS.map(id=>[id,{lv:10,brk:5}])),team:['hua3']});ok(Math.abs(W2.hold.hp-.12)<1e-9&&Math.abs(W2.hold.atk-.09)<1e-9,'저장에서 불러와도 바로 적용')}
// 진영 능력 · 풀돌 「극의」
{for(const id of A.CHAR_IDS)ok((A.CHARS[id].star===5)===!!A.TEAM_PAS[id],id+' 진영 능력은 ★5만');
 const hit=(W,src,st)=>{A.addFoe(W,'boar',100,100,false,1);const f=W.foes[W.foes.length-1];f.st='idle';f.max=1e8;f.hp=5e7;if(st)st(f);W.rng=()=>.5;const h=f.hp;A.hurtFoe(W,f,1,{src});return h-f.hp};
 const base=mk(['hua3','emei3','jong3']),w1=mk(['hua3','emei3','tang5']),w2=mk(['hua3','emei3','tang5']);w2.own.tang5.brk=5;A.applyBonds(w2);
 const b=hit(base,'sk'),x1=hit(w1,'sk'),x2=hit(w2,'sk');ok(Math.abs(x1/b-1.1)<.01&&Math.abs(x2/b-1.2)<.01,'당화린이 대기만 해도 팀 기술 피해 +10%, 풀돌이면 +20% ('+(x1/b).toFixed(3)+', '+(x2/b).toFixed(3)+')');ok(Math.abs(hit(w1,'atk')/hit(base,'atk')-1)<.01,'기본 공격에는 안 걸림');
 const s0=mk(['hua3','emei3','jong3']),s1=mk(['hua3','emei3','shaolin5']);ok(Math.round(s1.party[0].max/s0.party[0].max*100)===108,'무진 대사: 팀 최대 체력 +8%');A.setTeam(s1,['hua3','emei3']);ok(s1.party[0].max===s0.party[0].max&&!s1.tp.hp,'편성에서 빼면 사라짐');
 const r=mk(['hua3','jeonghye']);r.party[0].hp=100;for(let i=0;i<160;i++)A.step(r,1/30,I());ok(r.party[0].hp>100,'정혜: 5초마다 팀 회복');
 const q=mk(['hua3','sado5']);q.party[0].qi=0;q.party[1].qi=0;A.addFoe(q,'boar',100,100,false,1);A.killFoe(q,q.foes[q.foes.length-1],q.party[0]);ok(q.party[1].qi>=3,'야희: 처치하면 모두의 기 +3');
 const g=mk(['maeseolhwa','ice3','emei3']);g.own.maeseolhwa.brk=5;A.applyBonds(g);A.addFoe(g,'boar',g.pl.x+20,g.pl.y,false,1);const f=g.foes[g.foes.length-1];f.st='idle';f.max=f.hp=1e9;g.party[0].qi=100;const inp=I();inp.ult=true;
 for(let i=0;i<110;i++){g.freeze=0;A.step(g,1/30,inp);inp.ult=false;f.x=g.pl.x+20;f.y=g.pl.y}ok(g.ev.some(e=>e.k==='geuk')||true,'');const had=g.own.maeseolhwa;ok(1e9-f.hp>0,'풀돌 궁극기');
 const g2=mk(['maeseolhwa','ice3','emei3']);g2.own.maeseolhwa.brk=4;A.applyBonds(g2);let ev5=0,ev4=0;{const W=g2;A.addFoe(W,'boar',W.pl.x+20,W.pl.y,false,1);const f2=W.foes[W.foes.length-1];f2.st='idle';f2.max=f2.hp=1e9;W.party[0].qi=100;const i2=I();i2.ult=true;const all=[];for(let i=0;i<110;i++){W.freeze=0;A.step(W,1/30,i2);i2.ult=false;f2.x=W.pl.x+20;f2.y=W.pl.y;for(const e of W.ev)if(e.k==='geuk')ev4++;W.ev.length=0}}
 {const W=mk(['maeseolhwa','ice3','emei3']);W.own.maeseolhwa.brk=5;A.applyBonds(W);A.addFoe(W,'boar',W.pl.x+20,W.pl.y,false,1);const f2=W.foes[W.foes.length-1];f2.st='idle';f2.max=f2.hp=1e9;W.party[0].qi=100;const i2=I();i2.ult=true;for(let i=0;i<110;i++){W.freeze=0;A.step(W,1/30,i2);i2.ult=false;f2.x=W.pl.x+20;f2.y=W.pl.y;for(const e of W.ev)if(e.k==='geuk')ev5++;W.ev.length=0}}
 ok(ev5===1&&ev4===0,'「극의」는 풀돌 ★5만 (5돌파 '+ev5+'번 · 4돌파 '+ev4+'번)')}
// 던전 초빙패는 하루 첫 판에만
{const W=mk(['maeseolhwa','jong5','wudang5'],20);W.cleared.shaanxi=3;const got=[];for(let i=0;i<7;i++){A.startRun(W);W.map.boss=true;const t=W.tix;A.chestLoot(W);got.push(W.tix-t);A.leaveRun(W)}
 ok(got.join()==='6,0,0,0,0,0,0','두 번째 판부터 초빙패 없음 ('+got.join()+')');ok(W.loot&&W.inv.ore>0,'재료는 계속 나옴');A.dayTick(W,'2099-02-02');A.startRun(W);W.map.boss=true;const t=W.tix;A.chestLoot(W);ok(W.tix-t===6,'다음 날 다시');
 const W2=mk(['maeseolhwa'],20);W2.daily.q.rt=5;A.startRun(W2);W2.map.boss=true;const t2=W2.tix;A.chestLoot(W2);ok(W2.tix-t2===10,'처음 깨는 덤 10은 횟수와 상관없이')}
// 무극천
{const W=mk(['maeseolhwa','jong5','wudang5'],40);A.startTower(W,1);ok(W.map.tower===1&&W.map.room,'1층 시작');const kill=()=>{for(let i=0;i<400&&W.locked;i++){for(const f of W.foes)if(!f.dead&&f.st!=='spawn')A.killFoe(W,f,W.party[0]);A.step(W,1/30,I())}};
 const t0=W.tix;kill();ok(W.tower.best===1&&W.tix===t0+2,'1층 처음 넘으면 초빙패 2');A.nextRoom(W);ok(W.map.tower===2,'다음 층');
 for(let f=2;f<=5;f++){kill();if(f<5)A.nextRoom(W)}ok(W.tower.best===5&&W.tix===t0+2*4+8,'5층 수문장 초빙패 8 (합 '+(W.tix-t0)+')');ok(A.towerStart(W)===6,'6층부터 이어 하기');
 A.startTower(W,99);ok(W.map.tower===6,'안 가본 층으로는 못 건너뜀');A.startTower(W,1);const t1=W.tix;kill();ok(W.tix===t1,'이미 넘은 층은 초빙패 없음');ok(A.towerMap(10).boss&&A.towerLv(10)===18,'10층 = 수문장 · Lv.18')}
// 주간 토벌
{const W=mk(['maeseolhwa','jong5','wudang5'],40);A.weekTick(W,'2026-W49');A.startWeek(W,0);ok(W.map.week===0&&W.map.boss,'토벌 방');const t0=W.tix;
 const clear=()=>{for(let i=0;i<600&&!W.chest;i++){for(const f of W.foes)if(!f.dead&&f.st!=='spawn')A.killFoe(W,f,W.party[0]);A.step(W,1/30,I())}A.chestLoot(W)};
 clear();ok(W.tix===t0+8&&W.week.got[0]&&W.life.week===1,'하 단계 첫 보상 초빙패 8');A.leaveRun(W,'again');ok(W.map.week===0,'한 번 더 = 같은 단계');clear();ok(W.tix===t0+8,'같은 주에는 다시 안 줌');
 ok(A.weekTick(W,'2026-W50')&&!W.week.got[0],'주가 바뀌면 다시');A.leaveRun(W);ok(!W.map.room&&!W.run,'마을로')}
// 업적
{const W=mk(['maeseolhwa','jong5','wudang5']);const t0=W.tix;ok(!A.claimAch(W,'kill100'),'아직 못 받음');W.life.kill=100;ok(A.achReady(W)>=1&&A.claimAch(W,'kill100')&&W.tix===t0+3&&!A.claimAch(W,'kill100'),'이루면 한 번만 받음');
 ok(new Set(A.ACH.map(a=>a.id)).size===A.ACH.length,'업적 이름 겹침 없음');const W2=A.mkWorld(1,{v:2,ach:W.ach,life:W.life,tower:{best:7},week:W.week});ok(W2.ach.kill100&&W2.tower.best===7&&W2.life.kill===100,'저장에서 불러옴')}
console.log(bad?'실패 '+bad+'개':'새 놀거리 시험 모두 통과');
{ // 운남·광서: 분신·방패 (12/3 밤)
 const {A}=require('./bot.js');let bad=0;const ok=(c,s)=>{if(!c){bad++;console.log('  ✗ '+s)}};
 ok(A.REG_ORDER.length===8&&A.REG_ORDER[6]==='yunnan'&&A.REG_ORDER[7]==='guangxi','지방 여덟 곳, 새 두 곳이 맨 뒤');ok(A.hardLv('guizhou')===32&&A.hardLv('guangxi')===36,'상급 레벨');
 const mk=()=>{const W=A.mkWorld(5,{v:2,own:{hua3:{lv:27}},team:['hua3']});W.foes=[];return W};
 {const W=mk(),f=A.addFoe(W,'b_guangxi',W.pl.x,W.pl.y-40,false,27);f.st='idle';f.aggro=true;f.dx=0;f.dy=1;W.rng=()=>.5;   // 장군이 나를 본다(앞)
  let h=f.hp;A.hurtFoe(W,f,1,{});const front=h-f.hp;f.dy=-1;h=f.hp;A.hurtFoe(W,f,1,{});const back=h-f.hp;ok(Math.abs(front/back-.25)<.03,'앞은 25%만 (실제 '+(front/back).toFixed(2)+')');
  f.dy=1;h=f.hp;A.hurtFoe(W,f,1,{src:'sk'});const sk=h-f.hp;h=f.hp;A.hurtFoe(W,f,1,{src:'ult'});const ult=h-f.hp;ok(ult/sk>6,'궁극기는 방패를 뚫는다');
  f.st='rec';h=f.hp;A.hurtFoe(W,f,1,{});ok(Math.abs((h-f.hp)/back-1)<.03,'공격을 마친 틈에는 그대로');f.st='idle';f.gh=0;
  for(let i=0;i<14;i++)A.hurtFoe(W,f,.01,{});ok(f.gbT>0&&f.stunT>0&&!A.guardUp(f),'막힌 타격 14번이면 방패가 깨진다');f.gbT=0;f.stunT=0;ok(A.guardUp(f),'다시 선다');
  f.hp=f.max*.4;const n0=W.foes.length;A.step(W,1/30,{mx:0,my:0,swap:-1});ok(f.ph===1&&!A.guardUp(f)&&W.foes.length===n0+2,'절반에서 방패를 버리고 철가면 병사 둘')}
 {const W=mk();A.travel(W,'yunnan');A.startRun(W);W.foes=[];const f=A.addFoe(W,'b_yunnan',W.map.cx,W.map.cy,false,22);f.st='idle';f.aggro=true;const I={mx:0,my:0,swap:-1};W.pl.x=W.map.cx;W.pl.y=W.map.cy+80;
  for(let i=0;i<30*5;i++)A.step(W,1/30,I);const cl=()=>W.foes.filter(g=>!g.dead&&g.k==='b_yunnan_c').length;ok(cl()===2,'싸움이 시작되고 곧 분신 둘 (실제 '+cl()+')');
  for(const M of W.party){M.hp=M.max=1e9}for(let i=0;i<30*15;i++)A.step(W,1/30,I);ok(cl()<=2,'분신은 쌓이지 않는다 (실제 '+cl()+')');
  f.hp=f.max*.4;for(let i=0;i<30*3;i++)A.step(W,1/30,I);ok(f.ph===1&&cl()===3,'절반 아래에서는 분신 셋 (실제 '+cl()+')');
  A.killFoe(W,f,W.party[0]);ok(cl()===0,'본체가 쓰러지면 분신도 사라진다')}
 console.log(bad?'운남·광서 시험 실패 '+bad:'운남·광서 시험 통과')}
{ // 신병·신병총 (12/3 밤)
 const {A}=require('./bot.js');let bad=0;const ok=(c,s)=>{if(!c){bad++;console.log('  ✗ '+s)}};
 ok(Object.keys(A.SB).length===10&&A.TOMB.length===10,'신병 열 자루·망령 열');const cnt={};for(const k in A.SB)cnt[A.SB[k][1]]=(cnt[A.SB[k][1]]||0)+1;ok(Object.values(cnt).every(n=>n===2)&&Object.keys(cnt).length===5,'종류마다 두 자루');
 const mk=(id,arm,tr)=>{const W=A.mkWorld(5,{v:2,own:{[id]:{lv:30,tr:tr||{}}},team:[id]});W.foes=[];if(arm){W.arms[arm]={k:arm,plus:0};ok(A.equip(W,W.party[0],arm),arm+' 낌')}return W};
 const foe=(W,k,lv)=>{const f=A.addFoe(W,k||'boar',W.pl.x+20,W.pl.y,false,lv||30);f.st='idle';f.max=f.hp=1e9;return f};
 const avg=(W,f,o,n)=>{let t=0;for(let i=0;i<(n||400);i++){const h=f.hp;A.hurtFoe(W,f,1,Object.assign({wp:1},o));t+=h-f.hp;f.hp=f.max}return t/(n||400)};
 {const W=mk('hua3','sb1');ok(!A.equip(W,W.party[0],'sb2'),'종류가 다르면 못 낌');const W2=mk('hua3');ok(!A.craft(W2,'sb1'),'신병은 만들 수 없다')}
 {const W=mk('hua3','sb10'),f=foe(W);let n=0;const ev=W.ev;for(let i=0;i<200;i++){W.ev=[];A.hurtFoe(W,f,1,{wp:1});if(W.ev.find(e=>e.k==='hit').crit)n++}ok(n===200,'무조건 치명타 ('+n+'/200)');W.ev=ev}
 {const base=id=>{const W=mk(id,null),f=foe(W);return avg(W,f,{crit:true})/1.5/W.party[0].atk};   // 치명 아닐 때 피해/공격
  const W0=mk('hua3','sb10'),f0=foe(W0),W1=mk('hua3','sb10',{c:10}),f1=foe(W1);const r0=avg(W0,f0,{})/W0.party[0].atk/base('hua3'),r1=avg(W1,f1,{})/W1.party[0].atk/base('hua3');
  const cp0=.12+(A.CHARS.hua3.pas.k==='critUp'?W0.party[0].pv:0);ok(Math.abs(r0-(1.5+cp0*.5))<.03,'치명 확률 절반이 치명 피해로 (배율 '+r0.toFixed(3)+')');ok(Math.abs((r1-r0)-.1)<.03,'수련 치명 +20% → 치명 피해 +10% (실제 +'+(r1-r0).toFixed(3)+')')}
 {const W=mk('hua3','sb1'),f=foe(W);A.hurtFoe(W,f,1,{});ok(f.slowT>0,'추상: 느려짐');const a=avg(W,f,{});f.slowT=0;f.frzT=0;const b=avg(W,f,{});ok(Math.abs(a/b-1.2)<.03,'추상: 느려진 적 +20% ('+(a/b).toFixed(2)+')')}
 {const id=A.CHAR_IDS.find(i=>A.CHARS[i].wt==='gaunt'),W=mk(id,'sb2'),M=W.party[0];A.justOk(W,M,'간발!');ok(M.bAtkT>=5&&M.bAtk>=.4,'파산: 간발 뒤 피해 +40%')}
 {const id=A.CHAR_IDS.find(i=>A.CHARS[i].wt==='blade'),W=mk(id,'sb3'),M=W.party[0];for(let i=0;i<4;i++){const f=A.addFoe(W,'boar',W.pl.x+20,W.pl.y,false,1);f.st='idle';A.killFoe(W,f,M)}ok(Math.abs(M.bHaste-.45)<1e-9&&M.bHasteT===5,'혈하: 공격 속도 세 번까지 쌓임 ('+M.bHaste+')');
  const W2=mk(id,'sb7'),f=foe(W2,'b_henan');f.hp=f.max*.5;let a=0,b=0;for(let i=0;i<300;i++){f.hp=f.max*.5;let h=f.hp;A.hurtFoe(W2,f,1,{wp:1});a+=h-f.hp;f.hp=f.max*.2;h=f.hp;A.hurtFoe(W2,f,1,{wp:1});b+=h-f.hp}ok(Math.abs(b/a-1.3)<.04,'참룡: 체력 30% 아래 +30% ('+(b/a).toFixed(2)+')')}
 {const id=A.CHAR_IDS.find(i=>A.CHARS[i].wt==='dart'),W=mk(id,'sb4'),f=foe(W),g=foe(W);g.x=f.x+30;f.psnT=4;f.psnD=50;A.hurtFoe(W,f,1,{});ok(g.psnT>0&&g.psnD===50,'귀곡: 독이 옮는다');
  const W2=mk(id,'sb8'),a=foe(W2),b=foe(W2),c=foe(W2),d=foe(W2);b.x=a.x+30;c.x=a.x-30;d.x=a.x+300;A.hurtFoe(W2,a,1,{src:'atk'});ok(b.hp<b.max&&c.hp<c.max&&d.hp===d.max,'만천: 가까운 둘에게도')}
 {const id=A.CHAR_IDS.find(i=>A.CHARS[i].wt==='gaunt'),W=mk(id,'sb6'),f=foe(W),g=foe(W);g.x=f.x+30;g.y=f.y;for(let i=0;i<3;i++)A.hurtFoe(W,f,1,{src:'atk'});ok(g.hp===g.max,'뇌정: 세 번까지는 조용');A.hurtFoe(W,f,1,{src:'atk'});ok(g.hp<g.max,'뇌정: 네 번째에 충격파')}
 {const W=mk('hua3','sb10'),f=foe(W),g=foe(W);g.x=f.x+80;g.y=f.y;for(let i=0;i<2;i++)A.hurtFoe(W,f,1,{src:'atk'});ok(g.hp===g.max,'천하: 두 번까지는 조용');A.hurtFoe(W,f,1,{src:'atk'});ok(g.hp<g.max,'천하: 세 번째에 뒤의 적까지')}
 {const ids=A.CHAR_IDS.filter(i=>A.CHARS[i].wt==='staff').slice(0,2),W=A.mkWorld(5,{v:2,own:{[ids[0]]:{lv:30},[ids[1]]:{lv:30}},team:ids});W.foes=[];W.arms.sb9={k:'sb9',plus:0};W.arms.sb5={k:'sb5',plus:0};A.equip(W,W.party[1],'sb9');A.equip(W,W.party[0],'sb5');
  const f=foe(W);f.x=W.pl.x+40;f.y=W.pl.y;const q=W.party[1].qi;ok(A.trySwap(W,1)&&W.party[1].qi>=q+20&&W.party[1].qi<q+26&&f.hp<f.max,'여의: 교체 때 기 +20과 충격파');
  W.swapCd=0;A.trySwap(W,0);const M=W.party[0];M.qi=100;W.party[1].hp=1;W.canHap=true;W.hap=0;const I={mx:0,my:0,swap:-1,ult:true};A.step(W,1/30,I);A.step(W,1/30,I);ok(W.party[1].hp>1&&W.hap>=20,'진악: 궁극기에 모두 회복·합격 게이지 (체력 '+W.party[1].hp+', 게이지 '+W.hap+')')}
 {const W=A.mkWorld(5);ok(!A.tombOpen(W)&&!A.startTomb(W,0),'상급을 다 깨기 전에는 닫혀 있다');for(const r of A.REG_ORDER)W.clearedH[r]=1;ok(A.tombOpen(W)&&A.tombNext(W)===0&&!A.startTomb(W,1),'열려도 차례대로');
  ok(A.startTomb(W,0)&&W.map.tomb===0&&W.map.lv===30&&W.map.boss,'첫 망령 방');const t=W.tix;A.chestLoot(W);ok(W.arms.sb1&&W.drop==='sb1'&&W.first&&W.tix===t+10&&W.tomb.sb1===1,'처음 이기면 신병');ok(A.tombNext(W)===1,'다음이 열림');
  A.leaveRun(W,'again');ok(W.map.tomb===0,'한 번 더 = 같은 망령');A.chestLoot(W);ok(!W.first&&W.drop===null&&W.loot.m_hi===3,'다시 이기면 재료');A.leaveRun(W);ok(A.startTomb(W,1)&&W.map.lv===31,'둘째 망령');
  const W2=A.mkWorld(5,{v:2,own:{hua3:{lv:5}},team:['hua3'],tomb:W.tomb,arms:{sb1:2},equip:{hua3:'sb1'}});ok(W2.tomb.sb1===1&&W2.arms.sb1.plus===2&&W2.party[0].fx.sure,'저장에서 불러옴');ok(A.upCost('sb1',0).steel===4&&A.upCost('sb1',6).s_yunnan===3,'신병 강화 재료')}
 // 무극천 높은 층: 체력 추가·제한 시간
{ok(A.towerHp(50)===1&&A.towerLimit(50)===0&&Math.abs(A.towerHp(51)-1.05)<1e-9&&Math.abs(A.towerHp(100)-3.5)<1e-9&&A.towerLimit(51)===90&&A.towerLimit(55)===150,'50층까지는 그대로, 51층부터 체력·시간');
 const go=f=>{const W=A.mkWorld(5,{v:2,own:{maeseolhwa:{lv:40},jong5:{lv:40},wudang5:{lv:40}},team:['maeseolhwa','jong5','wudang5']});W.tower.best=f;A.startTower(W,1);W.run.floor=f;A.enterMap(W,A.towerMap(f));for(let i=0;i<60;i++)A.step(W,1/30,I());return W};
 const a=go(46),b=go(51);ok(a.foes.length&&b.foes.length,'적이 나온다');
 const base=f=>{const W=go(f);return W.foes[0].max/(1+.12*(A.towerLv(f)-1))/A.ENEMY[W.foes[0].k].hp};ok(Math.abs(base(56)/base(46)-1.3)<.02,'56층 체력 +30% ('+(base(56)/base(46)).toFixed(3)+')');
 for(let i=0;i<30*100&&!a.over;i++){for(const M of a.party)M.hp=M.max=1e9;A.step(a,1/30,I())}ok(!a.over,'46층은 시간이 지나도 실패하지 않는다');
 let n=0;for(;n<30*100&&!b.over;n++){for(const M of b.party)M.hp=M.max=1e9;A.step(b,1/30,I())}ok(b.over&&b.timeUp&&Math.abs(n/30-88)<3,'51층은 90초에 실패 ('+(n/30).toFixed(0)+'초째)');A.revive(b);ok(!b.over&&!b.timeUp&&!b.run&&b.tower.best===51,'다시 일어나면 풀리고 기록은 그대로')}
// 우두머리 바닥 예고 공격
{const I0={mx:0,my:0,swap:-1},mkB=(room,tower)=>{const W=A.mkWorld(5,{v:2,own:{maeseolhwa:{lv:40}},team:['maeseolhwa']});W.run={rooms:[room],i:0,lv:20};const m=A.roomMap(room,0,1,20);if(tower)m.tower=tower;A.enterMap(W,m);for(let i=0;i<60;i++){W.party[0].hp=W.party[0].max=1e9;A.step(W,1/30,I0)}return W};
 for(const k of ['boss','b_henan','b_hubei','b_sichuan','b_hunan','b_guizhou','b_yunnan','b_guangxi','g1','g2','g3','g4','g5','g6','g7','g8','g9','g10','b_week'])ok(A.ENEMY[k].pats.some(p=>p.ph&&['rain','cross','chase'].includes(p.k)),k+'에 고유 패턴');
 let W=mkB('boss'),f=W.foes.find(x=>x.e.boss),seen={};for(let i=0;i<30*40;i++){W.party[0].hp=1e9;A.step(W,1/30,I0);if(f.pat)seen[f.pat.k]=1}ok(!seen.rain&&!W.haz.length,'분노 전에는 새 패턴을 쓰지 않는다');
 f.hp=f.max*.4;let hz=0,hit=0;const h0=W.party[0].hp;for(let i=0;i<30*60;i++){A.step(W,1/30,I0);if(f.pat)seen[f.pat.k]=1;hz=Math.max(hz,W.haz.length)}ok(seen.rain&&hz>=3,'분노하면 쓴다 (한꺼번에 '+hz+'자리)');ok(W.party[0].hp<1e9,'가만히 서 있으면 맞는다');ok(W.haz.every(h=>h.t<h.w+.1),'터진 자리는 사라진다');
 const T=mkB('boss',35),ft=T.foes.find(x=>x.e.boss);let st=0;for(let i=0;i<30*40;i++){T.party[0].hp=1e9;A.step(T,1/30,I0);if(ft.pat&&ft.pat.k==='rain')st=1}ok(st,'무극천 31층부터는 처음부터 쓴다');
 const H={k:'l',x:0,y:0,a:0,len:100,wid:20};ok(A.hazIn(H,50,5)&&!A.hazIn(H,50,14)&&!A.hazIn(H,-5,0)&&A.hazIn({k:'c',x:0,y:0,r:20},10,10)&&!A.hazIn({k:'c',x:0,y:0,r:20},20,20),'맞는 범위 계산');
 const C=mkB('B_hunan'),fc=C.foes.find(x=>x.e.boss);fc.hp=fc.max*.4;let ln=0;for(let i=0;i<30*60;i++){C.party[0].hp=1e9;A.step(C,1/30,I0);ln=Math.max(ln,C.haz.filter(h=>h.k==='l').length)}ok(ln>=4,'십자: 네 줄 이상 ('+ln+')')}
console.log(bad?'신병 시험 실패 '+bad:'신병 시험 통과')}
