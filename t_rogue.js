// 로그라이크 시험판: 봇으로 여러 인물이 한 판씩. 오류 없이 끝나는지, 층 구성·보상·되돌리기가 맞는지
const {A,run}=require('./bot.js');let bad=0;const ok=(c,s)=>{if(!c){bad++;console.log('  ✗ '+s)}};
const quick=process.argv[2]==='quick',ids=quick?['maeseolhwa','tang5','danchaeun']:A.RG15.filter((id,i)=>i%2===0);
// 층 구성: 씨앗 200개
{const {W}=run(3,{rogue:'maeseolhwa',mins:.01});for(let s=1;s<=200;s++){const R=W.run;R.rng=require('./bot.js').A.rgFloor?R.rng:R.rng;R.floor=1+s%3;const rooms=A.rgFloor(W),t=k=>rooms.filter(r=>r.type===k).length;
  ok(rooms.length===11&&t('secret')===1&&t('start')===1&&t('boss')===1&&t('shop')===1&&t('rest')===1&&t('chest')===1&&t('fight')+t('elite')===5&&t('elite')===(R.floor>=2?1:0),'방 종류 수 (씨앗 '+s+')');
  ok(Object.keys(rooms.find(r=>r.type==='boss').nb).length===1,'우두머리 방은 막다른 곳');
  const seen=new Set([0]),q=[0];while(q.length){const i=q.shift();for(const d in rooms[i].nb){const j=rooms[i].nb[d];if(!seen.has(j)){seen.add(j);q.push(j)}}}ok(seen.size===10&&!seen.has(rooms.find(r=>r.type==='secret').i),'숨은 방만 빼고 모두 이어져 있다');const host=rooms.find(r=>r.sec);ok(host&&host.type!=='boss'&&rooms[host.sec.j].type==='secret'&&host.nb[host.sec.d]==null,'숨은 방은 벽 너머');
  for(const r of rooms)for(const d in r.nb)if(r.type!=='secret')ok(rooms[r.nb[d]].nb[{n:'s',s:'n',e:'w',w:'e'}[d]]===r.i,'문이 양쪽으로 통한다')}}
// 숨은 방 → 신물 셋 → 숨은 층
{let L;for(let q=0;q<6;q++){const r=run(31+q,{rogue:'jeonghye',own:['jeonghye','maeseolhwa','heukryeon'],mins:44,find:1}),W=r.W;L=W.rgLast;if(!L&&W.run)L=A.rgEnd(W,false);if(L&&L.hidden)break}ok(L&&L.tokens>=3,'봇이 숨은 방 셋을 찾아 신물을 모은다 ('+(L&&L.tokens)+')');ok(L&&L.hidden,'신물 셋이면 숨은 층으로 간다');console.log('  숨은 층:',L&&(L.win?'깸':'쓰러짐'),L&&L.time+'초','방',L&&L.rooms,'초빙패',L&&L.tix)}
let win=0,n=0;for(const id of ids){const r=run(11+n*7,{rogue:id,own:[id,'jeonghye','heukryeon'],mins:30});n++;const W=r.W;let L=W.rgLast;if(!L&&W.run)L=A.rgEnd(W,false);
  ok(!!L,id+': 판이 끝난다');if(!L)continue;if(L.win)win++;ok((L.tix>0||!L.win&&L.rooms<3)&&L.ins>=0,id+': 보상');ok(!W.run&&W.own[id]&&W.own[id].lv===1&&!W.own[id].rg,id+': 판이 끝나면 가진 사람이 그대로 돌아온다');
  console.log('  '+A.CHARS[id].n.padEnd(5,'　'),L.win?'깸':L.floor+'층에서 쓰러짐','·',L.time+'초','· 방',L.rooms,'· 초빙패',L.tix,'· 일행',L.ids.length)}
console.log('끝까지 깬 판 '+win+'/'+n);
// 뽑기: 인물은 ★5만, 해금은 겹치지 않고, 다 열리면 심득
{const {W}=run(5,{rogue:'maeseolhwa',mins:.01});A.rgEnd(W,false);ok(Object.keys(W.own).every(id=>A.RG15.includes(id))&&A.RG_START.every(id=>W.own[id]),'처음 인물은 대표 셋');
 const L0=A.rgLocked(W).length;W.tix=2000;let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const r=A.rgPull(W,1500,rnd),it=r.filter(x=>x.t==='item').map(x=>x.id);
 ok(it.length===L0&&new Set(it).size===L0&&A.rgLocked(W).length===0,'해금은 겹치지 않고 전부 열린다 ('+L0+'개)');ok(r.some(x=>x.t==='ins'),'다 열린 뒤에는 심득');ok(r.filter(x=>x.t==='char').every(x=>A.RG15.includes(x.id)),'인물은 대표 15명만');
 const c=r.filter(x=>x.t==='char').length;ok(c>1500*.028&&c<1500*.06,'인물 비율 '+c+'/1500');ok((W.rgm.shard||0)+(W.rgm.pick||0)*60===r.filter(x=>x.t==='ins').length,'해금이 끝난 뒤에는 인물 조각');if(W.rgm.pick>0){const n=W.rgm.pick,q=A.rgPickChar(W,'danchaeun');ok(q&&W.rgm.pick===n-1&&W.own.danchaeun&&!A.rgPickChar(W,'dangsua'),'선택권으로 고른 인물을 받는다')}ok(A.RG_NPC.length===30,'던전 안 사람 30명')}ok(win>0,'봇이 한 번은 끝까지 간다');
// 자료가 맞물리는지: 조합·궁합이 가리키는 것이 다 있고, 궁합이 실제로 열린다
for(const c of A.RG_COMBO)ok(A.rgItem(c[0])&&A.rgItem(c[1]),'조합 '+c[2]);for(const e of A.RG_CSYN)ok(A.rgItem(e[1])&&(e[0][0]==='@'?A.CHARS[e[0].slice(1)]:A.SECT[e[0]]),'궁합 '+e[2]);
{const {W}=run(8,{rogue:'maeseolhwa',mins:.01}),R=W.run;A.rgGain(W,'manhwa');ok(R.csyn.includes('낙화검우'),'화산 + 만화검우 = 궁합');A.rgGain(W,'f_mangeom');ok(R.csyn.includes('매화만검')&&R.combos.includes('검림'),'매설화 + 만검귀종 = 궁합과 조합');
 A.rgGain(W,'g_chukji');A.rgGain(W,'s_pokryu');ok(R.gg[0]==='g_chukji'&&R.sim==='s_pokryu'&&R.fin==='f_mangeom','경공·심법·필살기 칸');
 A.rgGain(W,'g_yeonhwan');ok(R.gg.length===2,'경공은 둘까지');A.rgGain(W,'g_eopung',0);ok(R.gg.join()==='g_eopung,g_yeonhwan','경공이 찼으면 고른 칸과 바뀐다');A.rgGain(W,'g_janyeong',1);ok(R.gg.join()==='g_eopung,g_janyeong','둘째 칸도');
 R.arts=['geomgi','ilseom'];R.sel=1;A.rgGain(W,'bido',0);ok(R.arts.join()==='bido,ilseom'&&R.sel===0,'쓰는 무공도 고른 칸과 바뀐다');
 {const p=W.pl;p.st='idle';p.dodgeCd=0;let I2={mx:0,my:1,dodge:true};for(let n=0;n<40;n++){A.step(W,1/60,I2);I2.dodge=false;W.ev.length=0}ok(isFinite(p.x)&&isFinite(p.y),'경공 둘이 함께 걸려도 오류 없다')}const n=R.nqMax;A.rgGain(W,'s_daeju');ok(R.sim==='s_daeju'&&R.nqMax>n,'심법은 바꿔 끼워진다');
 // 필살기는 궁극기에 이어서 나간다: 궁극기를 쓰게 하고, 동작이 끝난 뒤 필살 글자가 뜨는지
 const M=W.party[0];M.qi=100;R.neo=0;let seen=false,I={mx:0,my:0};I.ult=true;for(let n=0;n<60*8&&!seen;n++){A.step(W,1/60,I);I.ult=false;for(const e of W.ev)if(e.k==='text'&&String(e.s).startsWith('필살'))seen=true;W.ev.length=0}ok(seen,'궁극기를 쓰면 필살기가 이어서 나간다');ok(R.nq<R.nqMax,'필살기는 내공을 쓴다');
 R.nq=0;M.qi=100;seen=false;I.ult=true;for(let n=0;n<60*8;n++){A.step(W,1/60,I);I.ult=false;for(const e of W.ev)if(e.k==='text'&&String(e.s).startsWith('필살'))seen=true;W.ev.length=0}ok(!seen,'내공이 모자라면 필살기는 이어지지 않는다');
 R.fin=null;M.qi=100;seen=false;I.ult=true;for(let n=0;n<60*6;n++){A.step(W,1/60,I);I.ult=false;for(const e of W.ev)if(e.k==='text'&&String(e.s).startsWith('필살'))seen=true;W.ev.length=0}ok(!seen,'필살기가 없으면 궁극기만 나간다')}
// 독 폭발이 끝없이 되돌지 않는다(12/8 밤: 독 4개 시너지로 게임이 멈췄다 — 옆의 적이 죽으며 서로를 다시 때렸음)
{const {W}=run(6,{rogue:'heukryeon',mins:.01}),R=W.run;for(const id of ['dokchim','dokni','mandok','bugol','pokhyeol'])A.rgGain(W,id);ok(R.mod.psnBoom,'독 4개 시너지');
 W.foes.length=0;const p=W.pl,k=Object.keys(A.ENEMY).find(q=>!A.ENEMY[q].boss);for(let i=0;i<4;i++)A.addFoe(W,k,p.x+20+i*6,p.y,false,1);for(const f of W.foes){f.st='idle';f.psnT=5;f.psnD=5;f.hp=1}
 let err=null;try{A.hurtFoe(W,W.foes[0],5,{});for(let n=0;n<90;n++){A.step(W,1/60,{mx:0,my:0});W.ev.length=0}}catch(e){err=e}ok(!err,'독 폭발로 멈추지 않는다 '+(err?err.message:''));ok(R.kills===4&&R.gold<200,'넷이 한 번씩만 쓰러진다 (처치 '+R.kills+', 은자 '+R.gold+')')}
// 하던 판 이어 하기: 적어 둔 것으로 다시 만들면 층·방·가진 것·체력이 같다. 싸우는 중에는 적지 않는다
{const r=run(17,{rogue:'jeonghye',own:['jeonghye','maeseolhwa','heukryeon'],mins:5}),W=r.W,R=W.run;ok(!!R,'판이 진행 중');if(R){
 W.locked=false;const S=A.rgSnap(W),J=JSON.stringify(S);ok(S&&S.sv===1&&S.rooms.length===R.rooms.length,'판을 적어 둔다');const hp=W.party.map(M=>Math.round(M.hp)),lv=W.party[0].lv,keep={f:R.floor,c:R.cur,g:R.gold,a:R.arts.join(),p:R.pas.join(),gg:R.gg.join(),ids:R.ids.join(),tok:R.tokens,cl:R.cleared};
 W.locked=true;ok(A.rgSnap(W)===null,'싸우는 중에는 적지 않는다');W.locked=false;
 // 새 세계에서 이어 한다
 const r2=run(99,{rogue:'maeseolhwa',own:['jeonghye','maeseolhwa','heukryeon'],mins:.001}),W2=r2.W;A.rgEnd(W2,false);const tix=W2.tix;ok(A.rgResume(W2,JSON.parse(J)),'이어 한다');const R2=W2.run;
 ok(R2&&R2.floor===keep.f&&R2.cur===keep.c&&R2.gold===keep.g&&R2.arts.join()===keep.a&&R2.pas.join()===keep.p&&R2.gg.join()===keep.gg&&R2.ids.join()===keep.ids&&R2.tokens===keep.tok&&R2.cleared===keep.cl,'층·방·가진 것이 같다');
 ok(W2.party[0].lv===lv&&W2.party.map(M=>Math.round(M.hp)).join()===hp.join(),'레벨과 체력이 같다');ok(W2.tix===tix,'이어 한다고 초빙패가 생기지 않는다');
 const m1=A.rgMapT(W,R.rooms[R.cur],null),m2=W2.map;ok(m1.w===m2.w&&m1.h===m2.h&&m1.rows.map(x=>x.join('')).join()===m2.rows.map(x=>x.join('')).join(),'방 생김새가 같다');
 let err=null;try{for(let n=0;n<600;n++){A.step(W2,1/60,{mx:0,my:0});W2.ev.length=0}}catch(e){err=e}ok(!err,'이어 한 뒤에도 돈다');
 ok(!A.rgResume(W2,JSON.parse(J)),'판이 도는 중에는 또 이어 하지 않는다');const L=A.rgEnd(W2,false);ok(L&&L.rooms===keep.cl,'끝나면 깬 방 수가 이어진다');
 const bad1=JSON.parse(J);bad1.pas.push('없는것');ok(!A.rgResume(W2,bad1)&&!W2.run,'없는 무공이 적혀 있으면 이어 하지 않는다')}}
// 던전 안 사람: 문파마다 인사말·제안이 있고, 제안과 길손의 일이 오류 없이 돈다
for(const sk in A.SECT)ok(A.RG_HI[sk]&&A.RG_BOON[sk],'문파 말·제안 '+sk);
for(const sk in A.SECT){const {W}=run(4,{rogue:'maeseolhwa',mins:.01}),R=W.run,rm=R.rooms.find(r=>r.type==='rest');rm.npc=sk+'3';R.cur=rm.i;const a0=W.party[0].atk,g0=R.gold;A.rgBoon(W);ok(isFinite(W.party[0].atk)&&isFinite(R.gold)&&R.nqMax>0,'제안 '+sk)}
for(const ev in A.RG_NEV)for(const i of [0,1]){const {W}=run(4,{rogue:'maeseolhwa',mins:.01}),R=W.run;R.rooms[0].ev=ev;R.rooms[0].used=0;if(!W.map.spots.some(q=>q.k==='npc'))W.map.spots.push({k:'npc',x:0,y:0});const m=A.rgNpcDo(W,i);ok(typeof m==='string'&&R.rooms[0].used===1,'길손의 일 '+ev+' '+i)}
// 12/9 싸움 방 고르기는 확률(RG_ROOM_PICK) + 세 번 빈손이면 반드시
{let got=0,n=0,maxDry=0;for(let s=1;s<=60;s++){const {W}=run(400+s,{rogue:'maeseolhwa',mins:.01}),R=W.run;for(let k=0;k<20;k++){const rm=R.rooms.find(r=>r.type==='fight');R.cur=rm.i;R.pick=null;R.fG=0;A.rgClear(W);n++;if(R.pick){got++;R.pick=null}else maxDry=Math.max(maxDry,R.dry);rm.clr=0}}
 const r=got/n;ok(r>.33&&r<.5,'싸움 방에서 고르기가 나오는 비율 '+(r*100).toFixed(0)+'% (보장 포함)');ok(maxDry<=3,'빈손은 세 번까지')}
{const {W}=run(9,{rogue:'maeseolhwa',mins:.01}),R=W.run;R.dry=2;const S=A.rgSnap(W);ok(S&&S.dry===2,'빈손 횟수도 이어 하기에 적힌다')}
// 12/9 PC판: 넓은 방 · 무리 1.5배 · 적 기술 추가 · 탄 촘촘 · 폰판은 그대로
{const a=run(21,{rogue:'maeseolhwa',mins:.01}).W,b=run(21,{rogue:'maeseolhwa',mins:.01,pcMode:1}).W;ok(!a.run.pc&&b.run.pc,'PC 화면에서 나서면 PC판');
 let wa=0,wb=0,na=0,nb=0;for(let i=0;i<a.run.rooms.length;i++){const ra=a.run.rooms[i];if(ra.type!=='fight')continue;A.rgEnter(a,i,null);A.rgEnter(b,i,null);wa+=a.map.w;wb+=b.map.w;na+=a.map.waves.flat().length;nb+=b.map.waves.flat().length}
 ok(wb>wa*1.5,'PC판 방이 가로로 넓다 ('+wa+'→'+wb+')');ok(nb>na*1.3,'PC판 적이 더 많다 ('+na+'→'+nb+')');
 const e=A.ENEMY.thug;ok(A.rgPcPats(e,1).length===e.pats.length+1&&A.rgPcPats(e,3).length===e.pats.length+2,'PC판 적 기술: 1층 하나, 3층 둘 더');
 const sp=A.rgPcAmp({k:'shot',n:1,fan:0,spd:100},1);ok(sp.n===3&&sp.spd>100,'PC판 탄이 촘촘하고 빠르다');A.rgEnter(b,0,null);b.locked=false;ok((A.rgSnap(b)||{}).pc===true,'PC판도 이어 하기에 적힌다')}
// 12/9 단계·저주·제약·무기·전용 비급·우두머리 무공
{const cnt=(lv,meta)=>{const {W}=run(77,{rogue:'maeseolhwa',mins:.01,meta:Object.assign({heat:10},meta),rgOpt:{lv}}),R=W.run;let n=0,c=0;for(let f=1;f<=3;f++){R.floor=f;A.rgFloor(W);for(let i=0;i<R.rooms.length;i++){if(R.rooms[i].type!=='fight')continue;A.rgEnter(W,i,null);for(const w of W.map.waves)for(const q of w){n++;if(q[5])c++}}}return[n,c,R.lv]};
 const a=cnt(0),b=cnt(10);ok(a[2]===0&&b[2]===10,'단계를 골라 나선다');ok(b[0]>a[0]*1.25,'10단계는 적이 많다 ('+a[0]+'→'+b[0]+')');ok(a[1]===0&&b[1]>b[0]*.2,'단계가 오르면 저주받은 적이 섞인다 ('+b[1]+'/'+b[0]+')');
 const z=run(77,{rogue:'maeseolhwa',mins:.01,rgOpt:{lv:5}}).W;ok(z.run.lv===0,'안 열린 단계는 못 고른다')}
{const {W}=run(78,{rogue:'maeseolhwa',mins:.01,meta:{heat:2},rgOpt:{lv:2,cons:['hp','nq','pick','gold']}}),R=W.run;const f=A.addFoe(W,'thug',50,50,true,1),g=(()=>{const R2=run(78,{rogue:'maeseolhwa',mins:.01}).W;return[A.addFoe(R2,'thug',50,50,true,1).max,R2.run.nqMax]})();
 ok(Math.abs(f.max/g[0]-1.4)<.02,'제약 철갑: 적 체력 +40%');ok(Math.abs(R.nqMax/g[1]-.6)<.02,'제약 고갈: 내공 -40%');A.rgOffer(W,'room');ok(R.pick&&R.pick.opts.length===2,'제약 박복: 선택지 둘');R.pick=null;
 const g0=R.gold;A.rgCurseFoe(W,f);ok(f.curse&&f.max>g[0]*2,'저주받은 적은 체력이 많다');A.rgCurse(W);const M=W.party[0];M.hp=10;A.healM(W,M,500,true);ok(M.hp===10,'저주 중에는 회복이 안 된다');R.curseT=0;A.healM(W,M,500,true);ok(M.hp>10,'저주가 풀리면 회복된다');
 A.killFoe(W,f,M);ok(R.gold>g0,'저주받은 적을 잡으면 은자');
 A.rgGain(W,'cheonggang');ok(R.wpn==='cheonggang'&&R.mod.atkB>=.2,'무기를 든다');A.rgGain(W,'bisu');ok(R.wpn==='bisu'&&!(R.mod.atkB>=.2),'무기는 한 자루');W.locked=false;ok((A.rgSnap(W)||{}).wpn==='bisu'&&A.rgSnap(W).lv===2,'무기·단계도 이어 하기에 적힌다');
 R.cleared=9;R.bossK=1;const L=A.rgEnd(W,true);ok(L.tix>=Math.round((3+2+4)*(1+.2+.4))+5&&L.tix<=Math.round((3+2+4)*(1+.2+.4))+6&&L.heatUp===3,'단계·제약만큼 초빙패가 늘고 다음 단계가 열린다 ('+L.tix+')')}
{const {W}=run(79,{rogue:'maeseolhwa',mins:.01}),R=W.run,own=A.rgOwnId('maeseolhwa');const M0=W.own.maeseolhwa,pv0=M0.c.pas.v;ok(R.pas.includes(own)&&Math.abs(M0.pv/pv0-1.5)<1e-6&&Math.abs(M0.fx.ultB-.25)<1e-6,'전용 비급을 들고 시작한다(3성: 고유 능력 +50%, 궁극기 +25%)');let seen=0;for(let i=0;i<200;i++)for(const id of A.rgRoll(W,3,{min:3}))if(A.RG_PAS[id]&&A.RG_PAS[id].own)seen++;ok(seen===0,'전용 비급은 굴림에 안 나온다');
 W.own.maeseolhwa.brk=5;A.rgRecalc(W);ok(Math.abs(M0.fx.ultB-.7-A.RG_AWK.ult)<1e-6&&M0.pv>pv0*2.4*1.4&&A.rgOwnName(W,own).includes('12성 대성'),'다섯 번 돌파하면 12성 대성');
 const rm=R.rooms.find(r=>r.type==='rest');R.cur=rm.i;A.rgEnter(W,rm.i,null);const al=A.rgAllies(W)[0];if(al){A.rgRest(W,al);ok(R.pas.includes(A.rgOwnId(al)),'동료도 전용 비급을 들고 온다');ok(!(W.own[al].fx.ultB>=.25&&al!=='maeseolhwa'&&A.RG_PAS[own].om.ultB&&W.own[al].fx.ultB===M0.fx.ultB),'전용 비급은 그 인물에게만 걸린다')}
 ok(!A.rgOpen(W,'nokrim'),'우두머리 무공은 잠겨 있다');const b=R.rooms.find(r=>r.type==='boss');R.cur=b.i;A.rgEnter(W,b.i,null);W.foes.length=0;A.rgClear(W);ok(W.rgm.bk.b1&&A.rgOpen(W,'nokrim')&&R.pick.opts[0]==='nokrim','1층 우두머리를 잡으면 무공이 열리고 선택지에 나온다');ok(!A.rgLocked(W).some(id=>A.rgItem(id).lock),'우두머리 무공은 초빙에 안 나온다')}
// 인물 전용 비급의 장치 수치: 45명 모두 걸리고, 쉰 번 돌려 봐도 오류가 없다. 천마강림이 길어지고 뇌소 번개가 더 튄다
{let n=0;for(const id of Object.keys(A.RG_DEV).filter(id=>A.RG15.includes(id))){const {W}=run(5,{rogue:id,own:[id,'jeonghye','heukryeon'],mins:.01}),M=W.own[id];
  for(const brk of [0,5]){M.brk=brk;A.rgRecalc(W);for(const q in A.RG_DEV[id]){const want=A.RG_DEV[id][q]*A.RG_OWN_K[brk],have=A.RG_BKK.includes(q)?M.bk[q]-(A.brkFx(M.c,brk)[q]||0):M.dv[q];ok(Math.abs(have-want)<1e-6,id+' '+q+' 장치 수치 '+brk)}}
  for(let i=0;i<300;i++){A.step(W,1/60,{mx:1,my:0,atk:i%7===0,sk:i===100,ult:i===200});W.ev.length=0}n++}
 ok(n===15,'장치 수치 15명 시험');
 const ft=b=>{const {W}=run(5,{rogue:'heukryeon',own:['heukryeon','jeonghye','maeseolhwa'],mins:.01}),M=W.own.heukryeon;M.brk=b;A.rgRecalc(W);W.team=['heukryeon'];W.party=[M];W.act=0;M.qi=100;W.foes.length=0;A.step(W,1/60,{mx:0,my:0,ult:true});for(let i=0;i<150;i++){A.step(W,1/60,{mx:0,my:0});W.ev.length=0}return M.formT};
 ok(ft(5)>ft(0)+5,'천마강림이 비급을 따라 길어진다')}
// 인물 전용 비급의 검기: 45명 모두 저절로 나가고(적이 있을 때), 오류 없이 적을 친다. 기본 공격이 바뀌는 종류는 기본 공격으로, 나머지는 저절로 피해를 준다
{let n=0;for(const id of Object.keys(A.RG_FX)){const {W}=run(5,{rogue:id,own:[id,'jeonghye','heukryeon'],mins:.01}),M=W.own[id];M.brk=5;A.rgRecalc(W);W.team=[id];W.party=[M];W.act=0;W.foes.length=0;W.run.pick=null;
  const p=W.pl,ek=Object.keys(A.ENEMY)[0],fs=[];for(let i=0;i<5;i++){const f=A.addFoe(W,ek,p.x+50+i*16,p.y+(i-2)*22,1);f.hp=f.max=1e7;f.st='idle';f.aggro=true;fs.push(f)}
  let err=null;try{for(let i=0;i<60*10;i++){A.step(W,1/60,{mx:A.RG_BASIC[A.RG_FX[id].t]?0:i%90<45?1:-1,my:0,atk:A.RG_BASIC[A.RG_FX[id].t],atkP:i%2===0});W.ev.length=0;for(const f of fs){f.st='idle';f.t=0}}}catch(e){err=e.message}
  const d=fs.reduce((a,f)=>a+(f.max-f.hp),0);ok(!err&&(d>0||id==='baeksaui'||id==='jeonghye'),id+': 검기 '+A.RG_FX[id].t+(err?' 오류 '+err:' 피해 '+Math.round(d)));n++}
 ok(n===45,'검기 45명 시험')}
// 진엔딩: 10단계에서 숨은 층 우두머리를 깨면 문이 열리고, 강호의 끝(쉼터 + 빈칼의 주인)에서 이기면 진엔딩
{const mk=lv=>{const {W}=run(5,{rogue:'maeseolhwa',own:['maeseolhwa','jeonghye','heukryeon'],meta:{heat:10},rgOpt:{lv},mins:.01});return W};
 let W=mk(9),R=W.run;R.floor=6;ok(!A.rgTrueOpen(R),'9단계에서는 진엔딩 문이 안 열린다');
 W=mk(10);R=W.run;ok(R.lv===10,'10단계로 시작');R.floor=5;ok(!A.rgTrueOpen(R),'숨은 층 전에는 안 열린다');R.floor=6;ok(A.rgTrueOpen(R),'10단계 + 숨은 층이면 열린다');
 A.rgNextFloor(W,true);ok(R.tf===1&&R.floor===6&&R.rooms.length===2&&R.rooms[1].type==='boss'&&R.rooms[1].key==='G_11'&&A.ENEMY.g11&&A.ENEMY.g11.n==='빈칼의 주인','진엔딩 층: 쉼터 + 빈칼의 주인');
 ok(W.ev.some(e=>e.k==='rgStory'),'이야기가 시작된다');ok(!A.rgTrueOpen(R),'진엔딩 층에서는 다시 열리지 않는다');
 A.rgEnter(W,1,'w');W.foes.length=0;const k0=R.bossK;A.rgClear(W);ok(!R.pick,'진엔딩 우두머리는 비급을 주지 않는다');
 const pk0=W.rgm.pick||0,o=A.rgEnd(W,true);ok(o.tru&&W.rgm.tru===1&&(W.rgm.pick||0)===pk0+1&&o.first.some(x=>x.includes('진엔딩')),'진엔딩 기록');
 W=mk(10);R=W.run;R.floor=6;A.rgNextFloor(W,false);ok(W.rgLast&&W.rgLast.win&&!W.rgLast.tru,'문을 안 열고 나서면 지금처럼 끝')}
// 저주받은 템
{const cur=Object.keys(A.RG_PAS).filter(id=>A.RG_PAS[id].cur&&!A.RG_PAS[id].set);ok(cur.length===8,'저주받은 템 8개');
 const {W}=run(5,{rogue:'maeseolhwa',own:['maeseolhwa','jeonghye','heukryeon'],meta:{heat:10},rgOpt:{lv:10},mins:.01}),R=W.run;
 let any=0;for(let i=0;i<300;i++)for(const id of A.rgRoll(W,3,{}))if(A.rgItem(id).cur)any++;ok(any===0,'저주받은 템은 보통 선택지에 나오지 않는다');
 ok(A.rgCurP({lv:2},'boss')===0&&Math.abs(A.rgCurP({lv:3},'room')-.08)<1e-9&&Math.abs(A.rgCurP({lv:10},'room')-.36)<1e-9&&A.rgCurP({lv:10},'boss')>A.rgCurP({lv:10},'room')&&A.rgCurP({lv:10},'secret')===0,'저주받은 템 나올 확률 3단계 8% → 10단계 36%');
 const M0=W.party[0],a0=M0.atk;A.rgGain(W,'cur_heugyo');ok(R.curN===1&&R.mod.curPen===1&&Math.abs(R.mod.costK-.5)<1e-9,'저주 하나: 효과와 받는 피해 +15%');
 A.rgGain(W,'cur_pidae');ok(M0.atk>a0*1.08,'피의 서약은 저주받은 템 수만큼 공격');const a2=M0.atk;
 R.nq=1;A.rgGain(W,'cur_maein');ok(R.curN===3&&R.nq===R.nqMax&&M0.atk>a2*1.3,'셋이면 낙인: 내공이 가득 차고 공격이 오른다');
 A.rgGain(W,'cur_gwanggi');ok(R.curN===4&&R.mod.curPen===3,'넷째부터는 받는 피해가 더 늘지 않는다');
 for(const M of W.party){M.hp=M.max;M.dead=false}W.pl.inv=0;A.hurtPlayer(W,30,'sword',W.pl.x+10,W.pl.y,1);
 ok(W.party.every(M=>M.hp===1)&&W.pl.inv>=1.4&&!W.over,'낙인: 한 대 맞으면 일행 모두 체력 1 + 긴 무적');
 W.pl.inv=0;const n0=W.party.filter(M=>!M.dead).length;A.hurtPlayer(W,30,'sword',W.pl.x+10,W.pl.y,1);ok(W.party.filter(M=>!M.dead).length===n0-1,'두 대째는 쓰러진다');
 // 쉼터에서 씻기
 const s0=run(5,{rogue:'maeseolhwa',own:['maeseolhwa','jeonghye','heukryeon'],mins:.01}).W,R0=s0.run;for(const id of ['cur_heugyo','cur_pidae','cur_maein'])A.rgGain(s0,id);
 const rm=R0.rooms.findIndex(r=>r.type==='rest');R0.cur=rm;A.rgEnter(s0,rm,null);ok(A.rgRest(s0,'purge:cur_heugyo')&&R0.curN===2&&R0.mod.curPen===2&&!R0.pas.includes('cur_heugyo')&&R0.pas.includes('cur_pidae')&&R0.mod.costK===1,'쉼터에서 하나만 골라 씻는다(나머지는 그대로, 낙인 풀림)');
 // 회복량 절반
 const h=run(5,{rogue:'maeseolhwa',own:['maeseolhwa','jeonghye','heukryeon'],mins:.01}).W;A.rgGain(h,'cur_hyeolgeom');const M=h.party[0];M.hp=1;A.healM(h,M,100,true);ok(M.hp>=45&&M.hp<=52,'혈검: 회복량이 절반 ('+M.hp+')')}
// 세트 반지
{const rs=Object.keys(A.RG_PAS).filter(id=>A.RG_PAS[id].set);ok(rs.length===12&&Object.keys(A.RG_RSET).length===4,'세트 반지 4세트 12개');
 ok(rs.filter(id=>A.RG_PAS[id].cur).every(id=>A.RG_PAS[id].set==='hw')&&rs.filter(id=>A.RG_PAS[id].set==='hw').length===3,'혈월 세트만 저주');
 const {W}=run(5,{rogue:'maeseolhwa',own:['maeseolhwa','jeonghye','heukryeon'],mins:.01}),R=W.run;
 let n1=0;for(let i=0;i<300;i++)for(const id of A.rgRoll(W,3,{}))if(A.rgItem(id).set)n1++;ok(n1===0,'1층에는 반지가 안 나온다');
 R.floor=2;let n2=0;for(let i=0;i<300;i++)for(const id of A.rgRoll(W,3,{}))if(A.rgItem(id).set)n2++;ok(n2>0,'2층부터 반지가 나온다 ('+n2+')');
 A.rgGain(W,'r_cb1');A.rgGain(W,'r_cb2');ok(!R.sets.includes('cb'),'둘로는 세트가 안 켜진다');A.rgGain(W,'r_cb3');ok(R.sets.includes('cb')&&R.mod.setCb===.15,'철벽 세트 완성');
 const i=R.rooms.findIndex(r=>r.type==='fight');W.pl.shield=0;A.rgEnter(W,i,'n');ok(W.pl.shield>0,'철벽: 방에 들어서면 보호막');
 A.rgGain(W,'r_gg1');A.rgGain(W,'r_gg2');A.rgGain(W,'r_gg3');ok(R.sets.includes('gg'),'기공 세트 완성');R.arts=['geomgi'];R.sel=0;R.nq=R.nqMax;A.rgCast(W);ok(R.artN===3,'기공: 무공 뒤 기본 공격 세 번 강화');
 const f={e:{boss:0},x:0,y:0};W.pl.dbl=1;const kd=A.rgMul(W,W.party[0],f,{},'atk');W.pl.dbl=0;const k0=A.rgMul(W,W.party[0],f,{},'atk');ok(Math.abs(kd/k0-2)<1e-9,'기공: 강화된 기본 공격은 2배');
 A.rgGain(W,'r_cp1');A.rgGain(W,'r_cp2');A.rgGain(W,'r_cp3');R.jsT=W.t+2;ok(Math.abs(A.rgMul(W,W.party[0],f,{},'art')/A.rgMul(W,W.party[0],f,{},'art')-1)<1e-9&&R.sets.includes('cp')&&R.mod.setCp===.3,'청풍 세트 완성');
 const h=run(5,{rogue:'maeseolhwa',own:['maeseolhwa','jeonghye','heukryeon'],mins:.01}).W,H=h.run;for(const id of ['r_hw1','r_hw2','r_hw3'])A.rgGain(h,id);ok(H.curN===3&&H.sets.includes('hw')&&H.mod.lowHp===1,'혈월 세트: 저주 셋으로 세고 낙인까지')}
// 12/9 고침: PC판 사범·우두머리가 기술이 없어 서 있기만 했다 · 벽 너머 적이 막혀 서 있었다
{const {W}=run(9,{rogue:'maeseolhwa',own:['maeseolhwa','jeonghye','heukryeon'],pcMode:1,mins:.01}),R=W.run;ok(R.pc,'PC판');R.floor=2;A.rgFloor(W);
 for(const T of ['elite','boss']){const i=R.rooms.findIndex(r=>r.type===T);A.rgEnter(W,i,'n');for(let n=0;n<60;n++){A.step(W,1/60,{});W.ev.length=0}const f=W.foes.find(g=>g.e.boss);ok(f&&A.startPat(W,f,40),'PC판 '+T+'도 기술을 쓴다')}
 const {W:W2}=run(9,{rogue:'maeseolhwa',own:['maeseolhwa','jeonghye','heukryeon'],mins:.01}),R2=W2.run;R2.floor=2;A.rgFloor(W2);const i=R2.rooms.findIndex(r=>r.type==='elite');A.rgEnter(W2,i,'n');for(const M of W2.party)M.hp=M.max*1000;
 let near=1e9;for(let n=0;n<60*8;n++){A.step(W2,1/60,{});W2.ev.length=0;const f=W2.foes.find(g=>g.e.boss&&!g.dead);if(f)near=Math.min(near,A.hyp(f.x-W2.pl.x,f.y-W2.pl.y))}ok(near<70,'벽 너머 사범이 돌아서 다가온다 ('+Math.round(near)+')')}
/* 12/23 초식 성·카드 */
{const {W}=run(9,{rogue:'maeseolhwa',own:['maeseolhwa'],tree:{f2:1,f3:1},mins:.01}),R=W.run;R.pick=null;ok(R.neo&&A.neoL(R,0)===1,'초식 판: 1성에서 시작');
 const rm=R.rooms.find(r=>r.type==='fight');let n=0;for(let k=0;k<10;k++){R.cur=rm.i;rm.clr=0;R.pick=null;A.rgClear(W);if(R.pick&&R.pick.kind==='form'){n++;ok(R.pick.opts.length===3&&new Set(R.pick.opts).size===3,'깨우침 카드 세 장이 서로 다르다');R.pick=null}}ok(n===2,'싸움 방 다섯에 카드 한 번('+n+')');
 R.pick={kind:'form',opts:['f0','xun','xch'],o:{}};A.rgTake(W,0);ok(A.neoL(R,0)===2&&!R.pick,'카드로 초식이 2성');const q=R.nqMax;R.pick={kind:'form',opts:['xch'],o:{}};A.rgTake(W,0);ok(R.nqMax>q,'축기: 최대 내공이 는다');
 W.locked=false;W.foes.length=0;const S=A.rgSnap(W);W.run=null;ok(S&&A.rgResume(W,S)&&W.run.neo&&A.neoL(W.run,0)===2&&W.run.fX.ch===1,'이어 하기에 초식 성이 남는다')}
/* 12/23 한 명 출전 · 상점 셋 · 합일 · 궁극기 단추 */
{const {W}=run(9,{rogue:'maeseolhwa',own:['maeseolhwa','jeonghye','heukryeon'],tree:{f2:1,f3:1},mins:.01}),R=W.run,idle={mx:0,my:0};R.pick=null;R.arts=[];R.fL=[3,1,1];ok(A.rgAllies(W).length===0,'동료를 맞을 수 없다(한 판에 한 명)');ok(A.rgGoods(W).length===3,'상점은 셋만 판다');
 A.rgGain(W,'noejeon');A.neoMix(W);ok(!(R.fE||{})[0]&&R.arts.length===1,'짝이 아닌 무공은 합쳐지지 않는다');A.rgGain(W,'bingchu');ok(A.neoMix(W)&&R.fE[0]==='빙'&&!R.arts.includes('bingchu')&&A.neoName(R,0)==='매화만개-빙','3성 매화만개 + 빙백추 = 매화만개-빙, 칸이 빈다');
 const M=W.party[0];M.qi=100;ok(A.neoUltWhy(W,R,M).includes('3초식'),'3초식이 안 열리면 궁극기를 못 쓴다');R.pas.push('p_x');R.pas.pop();R.nqMax=140;ok(A.neoUltWhy(W,R,M)==='','세 초식이 열리고 기가 차면 쓸 수 있다')}
console.log(bad?'로그라이크 시험 실패 '+bad:'로그라이크 시험 모두 통과');process.exit(bad?1:0);
