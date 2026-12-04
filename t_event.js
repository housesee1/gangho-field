// 신규 공개와 같이 켜지는 것: 문파 숙련·문파 시련·인물 시험장·7일 임무
const {A,run}=require('./bot.js');let bad=0;const ok=(c,s)=>{if(!c){bad++;console.log('  ✗ '+s)}};
{const W=A.mkWorld(5);ok(!A.eventOn()&&!A.startSect(W,'hua')&&!A.startTrial(W,'noeso')&&!A.sectUp(W,'hua'),'공개 전에는 모두 닫혀 있다');A.festTick(W,100);ok(!W.fest.d0,'공개 전에는 7일 임무가 시작되지 않는다')}
A.newOpen();ok(A.eventOn(),'공개');ok(Object.keys(A.SMV).length===15&&Object.keys(A.SECT).every(k=>A.ENEMY['sb_'+k]&&A.ROOMS['Z_'+k]&&A.SMV[k].length===6&&A.SM_X[k].length===2&&[1,2,3,4,5].every(l=>A.smRow(k,l).length>5&&A.SMV[k][l]>A.SMV[k][l-1])),'문파 15곳 사범·방·특기');
const mk=(ids,lv)=>{const W=A.mkWorld(5,{v:2,own:Object.fromEntries(ids.map(i=>[i,{lv:lv||30}])),team:ids});W.foes=[];W.rng=()=>.5;return W},foe=(W,k)=>{const f=A.addFoe(W,k||'boar',W.pl.x+20,W.pl.y,false,30);f.st='idle';f.max=f.hp=1e9;f.dx=-1;f.dy=0;return f},hit=(W,f,o)=>{const h=f.hp;A.hurtFoe(W,f,1,o||{});return h-f.hp};
{const W=mk(['hua3']),f=foe(W);const a=hit(W,f);W.sect.hua={lv:5,seal:0};f.plum=0;const b=hit(W,f);ok(Math.abs(b/a-1.25)<.01,'숙련 5단계 = 최종 피해 +25% ('+(b/a).toFixed(3)+')');
 W.sect.hua={lv:0,seal:4};ok(!A.sectUp(W,'hua'),'인장 4개로는 못 올린다');W.sect.hua.seal=11;ok(A.sectUp(W,'hua')&&A.sectUp(W,'hua')&&!A.sectUp(W,'hua')&&W.sect.hua.lv===2&&W.sect.hua.seal===1,'인장 5개에 한 단계');
 W.sect.hua={lv:5,seal:99};ok(!A.sectUp(W,'hua'),'5단계가 끝');const W2=mk(['emei3']);W2.sect.hua={lv:5,seal:0};const g=foe(W2),c=hit(W2,g);ok(Math.abs(c/hit(mk(['emei3']),foe(mk(['emei3'])))-1)<.2,'다른 문파 사람에게는 안 붙는다')}
{const W=mk(['hua3']),f=foe(W);W.sect.hua={lv:3,seal:0};f.plum=0;A.hurtFoe(W,f,1,{src:'atk'});ok(f.plum===2,'화산 3: 매화흔 두 개씩')}
{const W=mk(['jong3']),f=foe(W);W.sect.jong={lv:3,seal:0};A.hurtFoe(W,f,1,{fin:1,src:'atk'});ok(f.starT===4,'종남 3: 마무리 일격이 별 표식');W.ev=[];A.hurtFoe(W,f,1,{src:'sk'});ok(f.starT===0&&W.ev.some(e=>e.k==='combo'&&e.s==='성흔'),'종남 3: 기술로 성흔이 터진다')}
{const W=mk(['sado3']),f=foe(W);f.dx=1;const a=hit(W,f);W.sect.sado={lv:3,seal:0};const b=hit(W,f);f.dx=-1;W.sect.sado={lv:0,seal:0};const c0=hit(W,f);W.sect.sado={lv:3,seal:0};const c=hit(W,f);ok(Math.abs(b/a-1.14*1.12)<.02&&Math.abs(c/c0-1.12)<.01,'사도련 3: 등 뒤에서만 +14% 더 ('+(b/a).toFixed(3)+' / 앞 '+(c/c0).toFixed(3)+')')}
{const W=mk(['cheongseong3']),f=foe(W);W.sect.cheongseong={lv:3,seal:0};const a=hit(W,f,{src:'atk'});let b=0;for(let i=0;i<10;i++)b=hit(W,f,{src:'atk'});ok(Math.abs(b/a-1.16)<.02,'청성 3: 연달아 때리면 +16%까지 ('+(b/a).toFixed(3)+')')}
{const W=mk(['gongdong3']),f=foe(W);W.sect.gongdong={lv:3,seal:0};for(let i=0;i<9;i++)A.hurtFoe(W,f,1,{heavy:1});ok(Math.abs(f.ddn-.3)<1e-9&&f.ddnT>0,'공동 3: 방어 깎기 30%까지 ('+f.ddn+')')}
{const W=mk(['blood3']),f=foe(W),M=W.party[0];W.sect.blood={lv:3,seal:0};M.hp=10;f.bldT=5;f.bldD=1;A.hurtFoe(W,f,1,{});ok(M.hp>10,'혈교 3: 출혈 중인 적을 때리면 회복')}
{const W=mk(['tang3']),f=foe(W);W.sect.tang={lv:3,seal:0};A.hurtFoe(W,f,1,{src:'atk'});ok(f.psnT>0&&f.psnD>0,'당가 3: 평타에 약한 독')}
{const W=mk(['beggar3']),M=W.party[0];for(let i=0;i<5;i++)foe(W);M.hp=M.max=1e6;W.pl.inv=0;A.hurtPlayer(W,1000,null,W.pl.x+9,W.pl.y,1);const a=1e6-M.hp;M.hp=1e6;W.sect.beggar={lv:3,seal:0};W.pl.inv=0;W.pl.shield=0;A.hurtPlayer(W,1000,null,W.pl.x+9,W.pl.y,1);ok(Math.abs((1e6-M.hp)/a-.8)<.02,'개방 3: 적 다섯에 둘러싸이면 받는 피해 -20% ('+((1e6-M.hp)/a).toFixed(3)+')')}
{const W=mk(['kunlun3']),M=W.party[0];W.sect.kunlun={lv:3,seal:0};A.step(W,1/30,{mx:1,my:0,dodge:true,swap:-1});ok(M.bHasteT>0&&M.bHaste===.2,'곤륜 3: 회피 직후 공격 속도 +20%')}
{const W=mk(['sado3']),f=foe(W);f.dx=1;const v=[];for(let l=0;l<=5;l++){W.sect.sado={lv:l,seal:0};v.push(hit(W,f))}const r=v.map(x=>x/v[0]);ok(r.every((x,i)=>i===0||x>r[i-1])&&r[3]-r[2]>(r[2]-r[1])*1.5&&r[5]-r[4]>(r[4]-r[3])*1.5,'3·5단계에서 크게 뛴다 ('+r.map(x=>x.toFixed(2)).join(' → ')+')');
 const W1=mk(['jong3']),g=foe(W1);W1.sect.jong={lv:1,seal:0};A.hurtFoe(W1,g,1,{fin:1,src:'atk'});ok(g.starT===4,'특기는 1단계부터 열린다(종남 성흔)')}
{let seal=3,d=0;while(seal<25){seal+=2;d++}ok(d===11,'한 문파 5단계까지 11일 ('+d+'일)')}
// 문파 시련
{const W=mk(['hua3','hua4','emei3']);W.week.k='w1';ok(A.startSect(W,'hua')&&W.run.sn===2&&W.run.rooms.length===3&&W.map.lv>=30,'시련 시작: 화산 둘');const f=foe(W);W.sect={};const a=hit(W,f);W.run.sn=0;const b=hit(W,f);ok(Math.abs(a/b-1.5)<.02,'그 문파 사람 하나마다 피해 +25%');
 const t=W.tix;A.chestLoot(W);ok(W.first&&W.sect.hua.seal===3&&W.tix===t+10&&W.drop&&A.WEAPON[W.drop].sect==='화산'&&W.arms[W.drop],'처음: 초빙패 10 · 인장 3 · 화산 보구');
 A.leaveRun(W,'again');ok(W.run&&W.run.sect==='hua','한 번 더');A.chestLoot(W);ok(!W.first&&W.sect.hua.seal===5&&W.sealGot===2&&A.sealLeft(W)===4,'그 뒤: 하루 한 번 인장 2');A.chestLoot(W);ok(W.sect.hua.seal===5&&W.sealGot===0,'같은 날 같은 문파는 한 번만');
 for(const k of ['jong','wudang','shaolin','emei','kunlun']){W.run.sect=k;W.sect[k]={lv:0,seal:0,first:1};A.chestLoot(W)}ok(W.sect.emei.seal===2&&W.sect.kunlun.seal===0&&A.sealLeft(W)===0,'하루에 다섯 문파까지');W.run.sect='hua';A.dayTick(W,'내일');A.chestLoot(W);ok(W.sect.hua.seal===7&&A.sealLeft(W)===4,'다음 날 다시');W.sect.hua.seal=5;A.leaveRun(W);ok(!W.run,'나옴');ok(A.sectUp(W,'hua')&&W.sect.hua.lv===1,'모은 인장으로 숙련 1단계')}
{const r=run(3,{sv:{v:2,own:{hua3:{lv:30},hua4:{lv:30},emei3:{lv:30}},team:['hua3','hua4','emei3']},mins:10,sect:'hua'});console.log('  화산 시련 봇(★3·★4 Lv.30, 화산 둘): '+r.result+' '+r.time+'초 쓰러짐'+r.falls);ok(r.result==='깸','봇이 화산 시련을 깬다')}
// 시험장
{const W=mk(['hua3','emei3']);const sv0=JSON.stringify(W.team),t=W.tix,xp=W.own.hua3.xp;ok(A.startTrial(W,'noeso')&&W.party.length===1&&W.party[0].id==='noeso'&&W.party[0].lv===30&&W.run.trial==='noeso','시험장: 뇌소 혼자 Lv.30');
 A.gainXp(W,999);A.loot(W,{ore:5});ok(!W.inv.ore&&W.own.hua3.xp===xp,'시험장 안에서는 경험치·재료 없음');A.chestLoot(W);A.leaveRun(W);ok(!W.own.noeso&&JSON.stringify(W.team)===sv0&&W.tix===t+3&&W.trial.noeso===1&&!W.tr0,'끝나면 원래 편성으로, 빌린 사람은 사라지고 초빙패 3');
 A.startTrial(W,'noeso');A.chestLoot(W);A.leaveRun(W);ok(W.tix===t+3,'두 번째부터는 보상 없음');A.startTrial(W,'yeomha');A.revive(W);ok(!W.own.yeomha&&!W.tr0&&!W.trial.yeomha&&JSON.stringify(W.team)===sv0,'쓰러지면 보상 없이 원래대로');
 W.own.noeso=A.mkMember('noeso',{lv:7,brk:2});A.startTrial(W,'noeso');ok(W.party[0].lv===30,'가진 사람도 시험장에서는 Lv.30');A.chestLoot(W);A.leaveRun(W);ok(W.own.noeso.lv===7&&W.own.noeso.brk===2,'내 뇌소는 그대로')}
{const r=run(3,{sv:{v:2,own:{hua3:{lv:10}},team:['hua3']},mins:8,trial:'hanwol'});console.log('  시험장 봇(한월): '+r.result+' '+r.time+'초');ok(r.result==='깸','봇이 시험장을 깬다')}
// 7일 임무
{const W=mk(['hua3']);A.festTick(W,500);ok(W.fest.d0===500&&W.fest.day===1,'첫날');A.festAdd(W,'trial',3);A.festAdd(W,'pick',10);ok(A.festReady(W)&&!A.claimFest(W,1),'둘째 날 것은 아직 못 받는다');const t=W.tix;ok(A.claimFest(W,0)&&W.tix===t+10&&!A.claimFest(W,0),'첫날 보상 한 번');
 A.festTick(W,503);ok(W.fest.day===4&&A.claimFest(W,1),'놓친 날 것도 나중에');A.festTick(W,520);ok(W.fest.day===7,'일곱째 날까지');for(const k of ['run','joint','tower','sect'])A.festAdd(W,k,9);ok(!A.claimFest(W,6),'여섯 개를 다 받기 전에는 마지막 것 못 받음');for(let i=2;i<6;i++)A.claimFest(W,i);const p=W.pick;ok(A.claimFest(W,6)&&W.pick===p+1,'마지막: 선택권 1장');
 const W2=A.mkWorld(5,{v:2,own:{hua3:{lv:5}},team:['hua3'],fest:W.fest,sect:{hua:{lv:2,seal:1,first:1}},trial:{noeso:1}});ok(W2.fest.got[6]&&W2.sect.hua.lv===2&&W2.trial.noeso===1,'저장에서 불러옴')}
// 인연 이야기
{const keys=Object.keys(A.BTALK);ok(keys.length===46,'이야기 46편 ('+keys.length+')');for(const k of keys){const [a,b]=k.split('|'),bd=A.bondOf(a,b);ok(bd&&bd.k==='bond'&&A.CHARS[a]&&A.CHARS[b],'인연과 짝이 맞음 '+k);ok(A.BTALK[k].length>=3&&A.BTALK[k].every(l=>(l[0]==='0'||l[0]==='1')&&l.length>4)&&new Set(A.BTALK[k].map(l=>l[0])).size===2,'두 사람이 주고받음 '+k)}
 const need=A.BOND.filter(e=>A.NEW_IDS.includes(e[0])||A.NEW_IDS.includes(e[1]));ok(need.every(e=>A.btKey(e[0],e[1])),'신규가 낀 인연은 모두 이야기가 있다');
 const W=A.mkWorld(5,{v:2,own:{jinmugyeol:{lv:5},hua3:{lv:5}},team:['jinmugyeol','hua3']});ok(A.btalkSeen(W,'jinmugyeol','maeseolhwa')===null,'둘 다 있어야 볼 수 있다');W.own.maeseolhwa=A.mkMember('maeseolhwa');const t=W.tix,r=A.btalkSeen(W,'maeseolhwa','jinmugyeol');ok(r&&r.first&&W.tix===t+2&&r.ids[0]==='jinmugyeol','처음 볼 때 초빙패 2');ok(!A.btalkSeen(W,'jinmugyeol','maeseolhwa').first&&W.tix===t+2,'두 번째부터는 보상 없음')}
// 경지
{const W=A.mkWorld(5,{v:2,own:{hua3:{lv:5}},team:['hua3']}),n=A.REG_ORDER.length;ok(A.realmLv(W)===0&&!A.realmReady(W)&&A.realmUp(W)===0,'처음에는 경지가 없고 못 오른다');
 W.tower.best=100;let t=W.tix;ok(A.realmUp(W)===10&&A.realmLv(W)===1&&W.tix===t+10,'삼류: 5층만으로 오른다');ok(!A.realmReady(W),'이류: 층만 높아서는 못 오른다(100층이어도)');
 A.REG_ORDER.forEach(r=>W.cleared[r]=1);ok(A.realmUp(W)&&A.realmUp(W)&&A.realmLv(W)===3&&!A.realmReady(W),'일류까지, 절정은 상급 필요');
 A.REG_ORDER.slice(0,Math.ceil(n/2)).forEach(r=>W.clearedH[r]=1);ok(A.realmUp(W)&&A.realmLv(W)===4&&!A.realmReady(W),'절정');
 A.REG_ORDER.forEach(r=>W.clearedH[r]=1);ok(!A.realmReady(W),'초절정은 숙련 3단계가 있어야');W.sect.hua={lv:3};ok(A.realmUp(W)&&A.realmLv(W)===5,'초절정');
 const sbs=Object.keys(A.SB);sbs.slice(0,3).forEach(k=>W.tomb[k]=1);ok(!A.realmReady(W),'화경은 숙련 4단계가 있어야');W.sect.hua={lv:4};ok(A.realmUp(W)===60&&A.realmLv(W)===6,'화경');
 sbs.slice(0,7).forEach(k=>W.tomb[k]=1);ok(!A.realmReady(W),'현경은 숙련 5단계가 있어야');W.sect.hua={lv:5};ok(A.realmUp(W)===80&&A.realmLv(W)===7,'현경');
 sbs.forEach(k=>W.tomb[k]=1);Object.keys(A.SMV).forEach(k=>W.sect[k]={lv:5});ok(!A.realmReady(W),'생사경은 최종 보스를 잡아야(다 채워도 못 오른다)');W.fin=1;ok(A.realmUp(W)===120&&A.realmLv(W)===8&&!A.realmReady(W)&&A.realmUp(W)===0,'생사경이 끝');
 {const X=A.mkWorld(5,{v:2,own:{hua3:{lv:5}},team:['hua3'],realm:4});X.tower.best=100;A.REG_ORDER.forEach(r=>X.clearedH[r]=1);Object.keys(A.SB).forEach(k=>X.tomb[k]=1);Object.keys(A.SMV).forEach(k=>X.sect[k]={lv:5});let u=0;while(A.realmUp(X))u++;ok(u===3&&A.realmLv(X)===7,'다 갖춘 사람도 현경에서 멈춘다 ('+u+')')}
 {const hit=rm=>{const X=A.mkWorld(5,{v:2,own:{hua3:{lv:20}},team:['hua3'],realm:rm});X.foes=[];const f=A.addFoe(X,Object.keys(A.ENEMY)[0],X.pl.x+20,X.pl.y,false,1)||X.foes[0];f.max=f.hp=1e9;let s=0;const R=X.rng;X.rng=()=>.99;for(let i=0;i<20;i++){const h=f.hp;A.hurtFoe(X,f,1,{});s+=h-f.hp}return s};const d0=hit(0),d4=hit(4);ok(Math.abs(d4/d0-1.2)<.02,'경지 4단계 = 최종 피해 +20% ('+(d4/d0).toFixed(3)+')')}
 const W2=A.mkWorld(5,{v:2,own:{hua3:{lv:5}},team:['hua3'],realm:6});ok(A.realmLv(W2)===6,'저장에서 경지를 읽는다');
 const W3=A.mkWorld(5,{v:2,own:{hua3:{lv:5}},team:['hua3']});W3.tower.best=59;ok(A.realmNeed(W3,7)[0][1]===59&&A.realmNeed(W3,7)[0][2]===60&&A.realmNeed(W3,6)[0][2]===55&&A.realmNeed(W3,5)[0][2]===50,'층 기준 50·55·60')}
// 수련 한꺼번에 · 편성 저장
{const W=A.mkWorld(5,{v:2,own:{maeseolhwa:{lv:30},jong5:{lv:30},wudang5:{lv:30},hua3:{lv:5}},team:['maeseolhwa','jong5','wudang5']}),M=W.own.maeseolhwa;W.inv.insight=10;
 ok(A.trAll(W,M)===7&&W.inv.insight===0&&JSON.stringify(M.tr)==='{"a":2,"h":2,"d":2,"c":1}','깨달음 10 → 네 줄 고르게 2단계씩(1×4+2×... = '+JSON.stringify(M.tr)+')');W.inv.insight=9999;const n=A.trAll(W,M);ok(n===33&&Object.values(M.tr).every(v=>v===10)&&W.inv.insight===9999-(4*55-10),'넉넉하면 전부 끝까지 ('+n+'단계, 남은 '+W.inv.insight+')');ok(A.trAll(W,M)===0,'다 올렸으면 0');
 ok(!A.loadPreset(W,0),'빈 칸은 못 불러온다');ok(A.savePreset(W,0)&&A.setTeam(W,['hua3','jong5'])&&A.savePreset(W,1),'두 칸에 저장');ok(A.loadPreset(W,0)&&W.team.join()==='maeseolhwa,jong5,wudang5'&&W.party[0].id==='maeseolhwa','1번 불러오기');ok(A.loadPreset(W,1)&&W.team.join()==='hua3,jong5','2번 불러오기');ok(!A.savePreset(W,3),'칸은 셋');
 const W2=A.mkWorld(5,{v:2,own:{maeseolhwa:{lv:30},jong5:{lv:30}},team:['maeseolhwa'],presets:[['maeseolhwa','jong5','wudang5'],null,['nope']]});ok(A.loadPreset(W2,0)&&W2.team.join()==='maeseolhwa,jong5','저장에서 읽고, 없는 사람은 빼고 불러온다');ok(!A.loadPreset(W2,2),'모르는 사람만 든 칸은 빈 칸')}
// 합동 토벌
{const mkR=()=>{const W=A.mkWorld(5,{v:2,own:{maeseolhwa:{lv:30},jong5:{lv:30}},team:['maeseolhwa','jong5']});return W};let W=mkR();
 ok(!A.startRaid(W,10),'주가 정해지기 전·던전을 깨기 전에는 못 한다');A.weekTick(W,'2026-11-30');ok(!A.startRaid(W,10),'던전을 한 곳도 안 깼으면 닫혀 있다');W.cleared.shaanxi=1;
 ok(A.raidBoss('2026-11-30')[0]!==A.raidBoss('2026-12-07')[0]&&A.raidBoss('2026-11-30')[0]===A.raidBoss('2027-01-25')[0],'우두머리는 주마다 바뀌고 8주에 한 바퀴');
 ok(A.startRaid(W,10)&&W.run.raid&&W.map.raid&&A.raidLeft(W,10)===2,'들어가면 횟수가 준다');const I0={mx:0,my:0,swap:-1};for(let i=0;i<90;i++){for(const M of W.party)M.hp=M.max=1e9;A.step(W,1/30,I0)}
 const f=W.foes.find(x=>x.e.boss);ok(f&&f.max===1e12&&f.lv===30,'우두머리: 체력 1조, 레벨은 편성 최고 레벨('+(f&&f.lv)+')');for(let i=0;i<30;i++)A.hurtFoe(W,f,2,{});A.step(W,1/30,I0);const s1=W.run.sc;ok(s1>0&&Math.abs(s1-(1e12-f.hp))<1,'입힌 피해가 점수');
 let n=0;for(;n<30*130&&!W.result;n++){for(const M of W.party)M.hp=M.max=1e9;A.step(W,1/30,I0)}ok(W.result&&Math.abs(n/30-(120-W.stats.time+n/30>0?n/30:0))<1&&W.run.end&&A.raidScore(W)>=Math.round(s1),'120초에 끝나고 기록된다 ('+(n/30).toFixed(0)+'초 더)');ok(W.raidNew,'오늘 최고');A.leaveRun(W,'again');ok(!W.run&&!W.map.room,'한 번 더를 눌러도 마을로');
 const best=W.raid.d[10];A.startRaid(W,10);for(let i=0;i<90;i++){for(const M of W.party)M.hp=M.max=1e9;A.step(W,1/30,I0)}A.hurtFoe(W,W.foes.find(x=>x.e.boss),1,{});A.step(W,1/30,I0);A.leaveRun(W);ok(W.raid.d[10]===best&&!W.raidNew&&W.raidLast>0&&W.raidLast<best,'낮은 점수는 그날 최고를 덮지 않는다 · 도중에 나가도 기록 시도');
 ok(A.startRaid(W,10)&&!A.startRaid(W,10),'싸우는 중에는 또 못 들어간다');A.leaveRun(W);ok(!A.startRaid(W,10)&&A.raidLeft(W,10)===0&&A.raidLeft(W,11)===3,'하루 3번, 다음 날 다시 3번');
 W.raid.d={10:300000,11:900000};ok(A.raidScore(W)===1200000,'주간 점수 = 날마다 최고점의 합');let t=W.tix;ok(A.raidMeReady(W)===2&&A.claimRaidMe(W)===10&&W.tix===t+10&&A.claimRaidMe(W)===0,'내 점수 보상 두 단계');
 ok(A.claimRaidAll(W,4e6)===0&&A.claimRaidAll(W,2.5e7)===25&&A.claimRaidAll(W,2.5e7)===0&&A.claimRaidAll(W,6e7)===20,'합계 보상은 단계마다 한 번');ok(A.claimRaidRank(W,1)===0&&A.raidPrev(W)===0,'주가 끝나기 전에는 순위 보상을 못 받는다');
 const Z=mkR();A.weekTick(Z,'2026-11-30');ok(A.claimRaidAll(Z,9e9)===0&&A.claimRaidRank(Z,1)===0,'도전하지 않으면 합계·순위 보상 없음');
 const sv=JSON.parse(JSON.stringify({v:2,own:{maeseolhwa:{lv:30}},team:['maeseolhwa'],raid:W.raid,week:W.week}));const W2=A.mkWorld(5,sv);A.weekTick(W2,'2026-11-30');ok(A.raidScore(W2)===1200000&&W2.raid.got[0],'저장에서 읽는다');A.weekTick(W2,'2026-12-07');ok(A.raidScore(W2)===0&&A.raidLeft(W2,11)===3,'주가 바뀌면 초기화');ok(A.raidPrev(W2)===1200000,'지난주 점수가 남는다');let t9=W2.tix;ok(A.claimRaidRank(W2,4)===0&&A.claimRaidRank(W2,1)===30&&W2.tix===t9+30&&A.claimRaidRank(W2,1)===0,'다음 주에 지난주 1~3등이 한 번 받는다');W2.raid.d={5:700};A.weekTick(W2,'2026-12-14');ok(A.raidPrev(W2)===700&&A.claimRaidRank(W2,2)===20,'그다음 주에는 그 주 점수로');A.weekTick(W2,'2026-12-21');A.weekTick(W2,'2026-12-28');ok(A.raidPrev(W2)===0&&A.claimRaidRank(W2,1)===0,'쉬었던 주는 보상 없음');
 ok(A.raidFmt(4605)==='4605'&&A.raidFmt(450000)==='45.0만'&&A.raidFmt(8000000)==='800만'&&A.raidFmt(123456789)==='1.23억','점수 표기')}
console.log(bad?'공개 묶음 시험 실패 '+bad:'공개 묶음 시험 모두 통과');
