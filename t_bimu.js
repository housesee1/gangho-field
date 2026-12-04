// 비무대회 계산부 시험
const {A}=require('./bot.js');A.newOpen();let bad=0;const ok=(c,s)=>{if(!c){bad++;console.log('  ✗',s)}};
const ids=A.CHAR_IDS,mk=(n,lv)=>{const own={};ids.slice(0,n).forEach(id=>own[id]={lv:lv||30});return A.mkWorld(3,{v:2,own,team:[ids[0]]})};
// 능력치 찍기 · 전투력
{const W=mk(8),s=A.bimuSnap(W,ids[0]);ok(s&&s.atk>0&&s.max>0&&s.cp>=.12&&s.cm>=1.5&&s.dm>=1,'능력치를 찍는다');ok(A.bimuSnap(W,'nope')===null&&A.bimuSnap(W,ids[20])===null,'없는 사람은 못 찍는다');
 const p0=A.bimuPower(s);W.own[ids[0]].lv=40;A.calcStats(W.own[ids[0]]);ok(A.bimuPower(A.bimuSnap(W,ids[0]))>p0,'키우면 전투력이 오른다');ok(Object.keys(A.BIMU_K).length===ids.length&&ids.every(id=>A.BIMU_K[id][1]>0&&A.BIMU_K[id][2]>0),'모든 인물의 배율 표가 있다')}
// 한 경기: 같은 씨앗 = 같은 결과, 끝이 난다, 집계가 맞는다
{const W=mk(60,40),S=id=>A.bimuSnap(W,id);const a=A.bimuSim(S(ids[0]),S(ids[3]),77),b=A.bimuSim(S(ids[0]),S(ids[3]),77);ok(JSON.stringify(a)===JSON.stringify(b),'같은 씨앗이면 기록까지 똑같다(관전=건너뛰기)');
 ok(a.log[a.log.length-1][2]==='end'&&(a.f[0].hp===0)!==(a.f[1].hp===0)||a.dec==='time','한쪽이 쓰러지거나 시간 판정');
 const d=[0,0];a.log.forEach(e=>{if(['atk','sk','ult'].includes(e[2]))d[e[1]]+=e[3]});ok(d[0]===a.f[0].dmg&&d[1]===a.f[1].dmg,'기록의 피해 합 = 집계');
 let mx=0,tm=0,n=0;for(let i=0;i<ids.length;i+=3)for(let j=i+1;j<ids.length;j+=4){const r=A.bimuSim(S(ids[i]),S(ids[j]),i*61+j);mx=Math.max(mx,r.t);if(r.dec==='time')tm++;n++;ok(r.w===0||r.w===1,'승자')}ok(mx<=A.BM.T,'가장 긴 경기 '+mx+'초 ≤ '+A.BM.T+' ('+n+'경기, 시간 판정 '+tm+')');
 // 회복·부활형끼리도 끝난다 / 시간 판정
 const heal=ids.filter(id=>A.BIMU_K[id][0]===0||A.CHARS[id].pas.k==='revive'||A.CHARS[id].pas.k==='lifesteal');for(let i=0;i<heal.length;i++)for(let j=i+1;j<heal.length;j++){const r=A.bimuSim(S(heal[i]),S(heal[j]),i+j*13);ok(r.t<=A.BM.T&&(r.w===0||r.w===1),'회복형끼리도 끝난다')}
 const tank=Object.assign({},S(ids[0]),{max:9e6,atk:1}),r=A.bimuSim(tank,Object.assign({},tank),5);ok(r.dec==='time'&&Math.abs(r.t-(A.BM.T-A.BM.DT))<.11&&(r.w===0||r.w===1),'못 끝내면 시간 판정('+r.t+'초)');
 const rv=ids.find(id=>A.CHARS[id].pas.k==='revive'),rr=A.bimuSim(S(ids[0]),S(rv),9);ok(rr.log.filter(e=>e[2]==='revive').length<=1,'부활은 한 번');
 let spl=0;for(let k=0;k<40;k++)spl+=A.bimuSim(S(ids[0]),S(ids[3]),k*911+5).w;ok(true,'같은 두 사람 40번: '+spl+'승');
 let up=0,all=0;for(let i=0;i<30;i++)for(let j=i+1;j<30;j++){const r=A.bimuSim(S(ids[i]),S(ids[j]),i*31+j),w=r.w?ids[j]:ids[i],l=r.w?ids[i]:ids[j];all++;if(A.bimuPower(S(w))<A.bimuPower(S(l)))up++}ok(up>all*.05&&up<all*.45,'전투력 낮은 쪽이 이기는 이변이 있되 흔하지는 않다 ('+up+'/'+all+')')}
// 관계
{const b=A.BOND[0],r=A.bimuRel(b[0],b[1]);ok(r&&r.n===b[2]&&r.title&&r.k==='bond','인연 자료의 관계를 쓴다: '+(r&&r.title));ok(A.bimuRel(ids[0],ids[1]).k==='sect'&&A.bimuRel(ids[0],ids[1]).title==='동문 간의 자존심 대결','동문');
 const pair=(()=>{for(const a of ids)for(const c of ids)if(a!==c&&!A.bondOf(a,c))return[a,c]})();ok(A.bimuRel(pair[0],pair[1])===null,'관계가 없으면 없다');const n0=A.BOND.length;A.bimuRel(b[0],b[1]);ok(A.BOND.length===n0,'관계 자료를 바꾸지 않는다')}
// 대회
for(const size of [4,8,16,32]){const W=mk(40,35);ok(A.bimuSizes(W).join()==='4,8,16,32','가진 사람 수에 맞는 규모');const pick=A.bimuPick(W,size,'top');ok(pick.length===size&&new Set(pick).size===size,size+'강 자동 선정');
 ok(!A.bimuNew(W,{size,ids:pick.slice(1)})&&!A.bimuNew(W,{size,ids:pick.slice(1).concat(pick[1])}),'인원이 모자라거나 겹치면 안 열린다');ok(A.bimuNew(W,{size,ids:pick,seed:size*7,name:'  천하제일 비무대회 아주 긴 이름 테스트용  '}),'열린다');
 const c=W.bimu.cur;ok(c.name.length<=20&&c.ents.length===size&&[...c.order].sort((a,b)=>a-b).join()===[...Array(size).keys()].join(),'대진: 모두 한 번씩');const o0=c.order.join();ok(A.bimuReshuffle(W,999)&&c.order.join()!==o0,'시작 전 다시 섞기');
 ok(A.bimuNext(W)===null&&A.bimuPlay(W)===null,'시작 전에는 경기가 없다');ok(A.bimuStart(W)&&!A.bimuStart(W)&&!A.bimuReshuffle(W,5)&&!A.bimuNew(W,{size,ids:pick}),'시작 뒤에는 대진·참가자를 못 바꾼다');
 W.own[pick[0]].lv=40;A.calcStats(W.own[pick[0]]);const snapAtk=c.ents[0].atk;let games=0,last=null;const seen=new Set();
 for(;;){const nx=A.bimuNext(W);if(!nx)break;const key=nx.r+'-'+nx.m;ok(!seen.has(key),'같은 경기를 두 번 치르지 않는다');seen.add(key);const R=A.bimuPlay(W);games++;last=R;const rp=A.bimuReplay(W,R.r,R.m);ok(rp.w===R.M.w&&rp.t===R.M.t&&rp.f[0].dmg===R.M.dmg[0],'다시 보기 = 굳은 결과')}
 ok(games===size-1&&c.done&&last.fin,size+'강: '+(size-1)+'경기 뒤 끝');ok(c.rounds.length===Math.log2(size)&&c.rounds.every((R,r)=>R.length===size>>(r+1)),'라운드 수·경기 수');ok(c.ents[0].atk===snapAtk,'대회 도중 키워도 찍어 둔 능력치는 그대로');
 for(let r=1;r<c.rounds.length;r++)c.rounds[r].forEach((M,m)=>{const p=c.rounds[r-1];ok(M.a===A.bimuWin(c,p[m*2])&&M.b===A.bimuWin(c,p[m*2+1]),'이긴 사람이 다음 라운드로')});
 const H=W.bimu.hist[0];ok(W.bimu.hist.length===1&&H.champ===c.champ&&H.champ===W.bimu.champ&&H.second!==H.champ&&H.size===size&&H.rounds.length===c.rounds.length,'끝난 대회가 기록에 남는다');ok(A.bimuPlay(W)===null,'끝난 뒤에는 더 못 치른다');
 ok(A.bimuRoundName(size,c.rounds.length-1)==='결승'&&(size<4||A.bimuRoundName(size,c.rounds.length-2)==='준결승')&&A.bimuRoundName(32,0)==='32강','라운드 이름');
 ok(A.bimuNew(W,{size:4,ids:pick.slice(0,4),seed:3})&&A.bimuStart(W)&&A.bimuPlay(W)&&A.bimuQuit(W)&&W.bimu.cur===null&&W.bimu.hist.length===1&&W.bimu.champ===H.champ,'도중에 포기한 대회는 우승 기록에 안 남는다')}
// 저장·이어하기 · 옛 저장 호환 · 싸움터에 영향 없음
{const W=mk(8,30);ok(W.bimu&&W.bimu.cur===null&&Array.isArray(W.bimu.hist),'옛 저장(비무 항목 없음)에서도 기본값');const hp=W.own[ids[0]].hp,tix=W.tix,inv=JSON.stringify(W.inv);
 A.bimuNew(W,{size:8,ids:A.bimuPick(W,8,'rand',5),seed:11});A.bimuStart(W);A.bimuPlay(W);A.bimuPlay(W);const sv=JSON.parse(JSON.stringify({v:2,own:Object.fromEntries(ids.slice(0,8).map(id=>[id,{lv:30}])),team:[ids[0]],bimu:W.bimu}));
 const W2=A.mkWorld(3,sv);ok(JSON.stringify(W2.bimu.cur.rounds)===JSON.stringify(W.bimu.cur.rounds)&&A.bimuNext(W2).m===2,'저장했다 다시 열면 이어서');const a=A.bimuPlay(W),b=A.bimuPlay(W2);ok(a.M.w===b.M.w&&a.M.t===b.M.t,'다시 열어도 다음 경기 결과가 같다');
 ok(W.own[ids[0]].hp===hp&&W.tix===tix&&JSON.stringify(W.inv)===inv,'체력·초빙패·재료에 영향 없음');ok(A.bimuPick(mk(3),4,'top').length===0&&A.bimuSizes(mk(3)).length===0&&A.bimuSizes(mk(5)).join()==='4','가진 사람이 모자라면 못 연다')}
// 회피 없음(12/4): 간파·빗김이 기록에 나오지 않는다 · 규칙 판이 다른 예전 대회는 다시 보기를 막는다
{const W=mk(60,40);let dg=0;for(let i=0;i<20;i++){const r=A.bimuSim(A.bimuSnap(W,ids[i]),A.bimuSnap(W,ids[i+20]),i+1);dg+=r.log.filter(e=>e[2]==='dodge'||e[2]==='graze').length+r.f[0].dodge+r.f[1].dodge}ok(dg===0,'회피가 없다');
 A.bimuNew(W,{size:4,ids:ids.slice(0,4),seed:5});A.bimuStart(W);A.bimuPlay(W);ok(W.bimu.cur.rv===A.BM.V&&A.bimuReplay(W,0,0),'지금 규칙의 대회는 다시 볼 수 있다');W.bimu.cur.rv=1;ok(A.bimuReplay(W,0,0)===null,'예전 규칙으로 치른 경기는 다시 보기를 막는다(결과는 남는다)')}
// ── 2단계: 전적 · 전적으로 생기는 관계 · 칭호 · 명예의 전당 ──
{const W0=A.mkWorld(1);ok(W0.bimu.rec&&W0.bimu.rec.ch&&W0.bimu.rec.vs,'새 기록에도 전적 칸이 있다');
 const W=mk(40,35),a=ids[0],b=ids[5],c=ids[9],n0=A.BOND.length;
 const play=(wi,lo,o)=>A.bimuRecMatch(W,'normal',wi,lo,o||{});
 play(a,b);play(a,b);play(b,a);let h=A.bimuH2H(W,a,b),g=A.bimuH2H(W,b,a);ok(h.g===3&&h.w===2&&h.l===1&&g.w===1&&g.l===2&&h.streak===-1&&g.streak===1,'상대 전적은 양쪽에서 맞게 보인다');
 ok(A.bimuCh(W,a).g===3&&A.bimuCh(W,a).w===2&&A.bimuCh(W,a).st===0&&A.bimuCh(W,a).mx===2&&A.bimuCh(W,b).st===1&&A.bimuCh(W,a).last.join()==='0,1,1','개인 전적·연승·최근 전적');
 ok(A.bimuDyn(W,a,b).length===0,'5경기 전에는 관계가 없다');play(b,a);play(a,b);ok(A.bimuDyn(W,a,b).some(x=>x.k==='rival')&&A.bimuDyn(W,b,a).some(x=>x.k==='rival'),'5경기 3승 2패 = 호적수(양쪽)');
 for(let i=0;i<5;i++)play(a,c);ok(A.bimuDyn(W,c,a).some(x=>x.k==='nemesis')&&!A.bimuDyn(W,a,c).some(x=>x.k==='nemesis')&&A.bimuDyn(W,a,c).some(x=>x.k==='prey'),'천적은 방향이 있다(진 쪽에게만 천적)');
 ok(A.bimuDyn(W,c,a).some(x=>x.k==='grudge')&&!A.bimuDyn(W,a,c).some(x=>x.k==='grudge'),'3연패 = 설욕의 대상');const nt=play(c,a);ok(nt.revenge===5&&W.bimu.rec.ev[0].k==='revenge'&&W.bimu.rec.ev[0].a===c&&!A.bimuDyn(W,c,a).some(x=>x.k==='grudge'),'연패 끝에 이기면 설욕 성공(사건으로 남는다)');
 ok(A.bimuTitleScan(W,c).some(t=>t.k==='revenge')&&A.bimuTitleScan(W,c).length===0&&A.bimuTitles(W,c).some(t=>t.k==='revenge'&&t.on),'설욕의 검: 한 번만 얻고 남는다');
 for(let i=0;i<5;i++)play(a,b);ok(A.bimuDyn(W,a,b).some(x=>x.k==='old'),'10경기 = 오랜 맞수');for(let i=0;i<3;i++)play(i%2?a:b,i%2?b:a,{fin:1});ok(A.bimuDyn(W,a,b).some(x=>x.k==='final')&&A.bimuH2H(W,a,b).f===3,'결승에서 세 번 = 결승의 맞수');
 ok(A.bimuRel(a,b)===null||A.BOND.length===n0,'전적이 쌓여도 기존 인물 관계 자료는 그대로');const bd=A.BOND[0];for(let i=0;i<10;i++)play(bd[0],bd[1]);ok(A.bimuRel(bd[0],bd[1]).n===bd[2]&&A.bimuDyn(W,bd[1],bd[0]).some(x=>x.k==='nemesis'),'기존 맞수가 10연패해도 기존 관계는 남고, 비무 관계(천적)가 함께 붙는다');
 ok(A.bimuDynAll(W,a).length>=2&&A.bimuDynAll(W,a)[0].h.g>=A.bimuDynAll(W,a)[1].h.g,'한 사람의 비무 관계 모아 보기');
 const nb=play(b,a);ok(play(a,b).broke===0,'연승이 짧으면 끊겼다는 말이 없다');for(let i=0;i<3;i++)play(b,c);ok(play(c,b).broke>=3,'3연승 이상이 끊기면 알려 준다');
 let up=A.bimuCh(W,c).up;play(c,a,{up:1});ok(A.bimuCh(W,c).up===up+1,'전투력이 높은 상대를 이긴 횟수');
 const R=A.bimuRanks(W,'');ok(R.games[0].g>=R.games[1].g&&R.rate.every(x=>x.g>=A.BM_RANK_MIN)&&R.pairs[0].g>=R.pairs[1].g&&R.streak.length>0,'명예의 전당 순위(승률은 최소 경기 수)');ok(A.bimuRanks(W,'fair').games.length===0,'종류별 순위는 따로')}
// 대회를 치르면 전적이 한 번씩만 쌓인다 · 칭호 · 천하제일인 이전
{const W=mk(40,35);const run=(o,quitAt)=>{ok(A.bimuNew(W,Object.assign({seed:7},o)),'열림 '+(o.kind||'normal'));A.bimuStart(W);let n=0,last;while(A.bimuNext(W)){last=A.bimuPlay(W);n++;if(quitAt&&n===quitAt){A.bimuQuit(W);return n}}return last};
 const p8=A.bimuPick(W,8,'top');run({size:8,ids:p8});let tot=Object.values(W.bimu.rec.ch).reduce((s,C)=>s+C.g,0),wins=Object.values(W.bimu.rec.ch).reduce((s,C)=>s+C.w,0);ok(tot===14&&wins===7,'8강 = 7경기, 경기 수 합 14·승 합 7');
 const ch=W.bimu.champ,C=A.bimuCh(W,ch);ok(C.c===1&&C.w===3&&C.t===1&&C.sf===1&&C.lc===1&&A.bimuCh(W,W.bimu.hist[0].second).s===1&&p8.every(id=>A.bimuCh(W,id).t===1),'우승·준우승·준결승·참가 횟수');
 ok(Object.values(W.bimu.rec.ch).filter(x=>x.sf).length===4,'준결승 진출 4명');ok(A.bimuTitles(W,ch).some(t=>t.k==='champ'&&t.on)&&A.bimuRep(W,ch)==='천하제일인','우승자에게 천하제일인');
 run({size:4,ids:p8.filter(id=>id!==ch).slice(0,4)});const ch2=W.bimu.champ;ok(ch2!==ch&&!A.bimuTitles(W,ch).find(t=>t.k==='champ').on&&A.bimuTitles(W,ch).find(t=>t.k==='champ').got===1&&A.bimuTitles(W,ch2).some(t=>t.k==='champ'&&t.on),'새 우승자가 나오면 천하제일인이 넘어가고, 이전 우승자에게는 얻었던 기록이 남는다');
 const g0=Object.values(W.bimu.rec.ch).reduce((s,C)=>s+C.g,0);run({size:8,ids:p8},3);ok(Object.values(W.bimu.rec.ch).reduce((s,C)=>s+C.g,0)===g0+6&&W.bimu.hist.length===2&&W.bimu.champ===ch2,'도중에 포기: 치른 3경기 전적은 남고 우승 기록·천하제일인은 그대로');
 // 공정
 W.own[p8[0]].lv=40;W.own[p8[0]].brk=5;A.calcStats(W.own[p8[0]]);const f=A.bimuSnapFair(p8[0]),nrm=A.bimuSnap(W,p8[0]);ok(f.lv===40&&f.brk===0&&!f.arm&&f.max<nrm.max&&f.dm===1&&nrm.dm>1,'공정: 레벨 40·돌파 없음·무기 없음');const R1=run({size:4,ids:p8.slice(0,4),kind:'fair'});
 ok(W.bimu.hist[0].kind==='fair'&&W.bimu.champ===ch2&&A.bimuK(A.bimuCh(W,W.bimu.hist[0].champ),'fair').c===1&&W.bimu.cur.ents.every(e=>e.lv===40&&e.brk===0),'공정 비무: 종류별 전적, 천하제일인은 바뀌지 않는다');
 // 신예
 const rook=A.bimuPick(W,4,'top',1,{kind:'rookie',star:3});ok(rook.length===4&&rook.every(id=>A.CHARS[id].star<=3),'신예: ★3 이하만 고른다');ok(!A.bimuNew(W,{size:4,ids:p8.slice(0,4),kind:'rookie',star:3}),'신예에 높은 등급은 못 넣는다');run({size:4,ids:rook,kind:'rookie',star:3});ok(A.bimuTitles(W,W.bimu.hist[0].champ).some(t=>t.k==='rising'),'신예 우승 = 무림신성');
 // 문파
 {const WS=mk(60,35),sk=A.CHARS[ids[0]].sk0,sect=A.bimuPick(WS,4,'top',1,{kind:'sect',sect:sk});ok(sect.length===4&&sect.every(id=>A.CHARS[id].sk0===sk),'문파: 한 문파 네 사람');const rep=A.bimuPick(WS,8,'top',1,{kind:'sect',sect:'rep'});ok(rep.length===8&&new Set(rep.map(id=>A.CHARS[id].sk0)).size===8,'문파 대표전: 문파마다 한 사람');
  ok(!A.bimuNew(WS,{size:4,ids:[sect[0],sect[1],sect[2],rep.find(id=>A.CHARS[id].sk0!==sk)],kind:'sect',sect:sk})&&!A.bimuNew(WS,{size:4,ids:sect,kind:'sect',sect:'rep'}),'다른 문파 사람은 못 넣는다 · 대표전에 같은 문파 둘은 안 된다');
  ok(A.bimuNew(WS,{size:4,ids:sect,kind:'sect',sect:sk,seed:3}),'문파 비무 열림');A.bimuStart(WS);while(A.bimuNext(WS))A.bimuPlay(WS);ok(A.bimuTitles(WS,WS.bimu.hist[0].champ).some(t=>t.k==='sect')&&WS.bimu.champ==='','문파 비무 우승 = 문파의 영광(천하제일인은 아님)');ok(A.bimuPick(W,4,'top',1,{kind:'sect',sect:sk}).length===0,'문파 사람이 넷이 안 되면 못 연다')}
 // 시드
 const prevC=W.bimu.champ,prevS=W.bimu.hist.find(h=>h.kind==='normal').second,pool=[prevC,prevS].concat(p8.filter(id=>id!==prevC&&id!==prevS)).slice(0,8);for(let sd=1;sd<6;sd++){A.bimuNew(W,{size:8,ids:pool,seeded:1,seed:sd*31});const c=W.bimu.cur;ok(c.ents[c.order[0]].id===prevC&&c.ents[c.order[4]].id===prevS,'시드: 우승자와 준우승자가 반대쪽 절반 맨 위');A.bimuReshuffle(W,sd*77);ok(c.ents[c.order[0]].id===prevC&&c.ents[c.order[4]].id===prevS&&[...c.order].sort((x,y)=>x-y).join()==='0,1,2,3,4,5,6,7','다시 섞어도 시드는 지킨다');A.bimuQuit(W)}
 // 대표 칭호 · 지난 대회 다시 보기 · 보관
 ok(!A.bimuSetRep(W,ch,'lord')&&A.bimuSetRep(W,ch2,'champ'),'대표 칭호는 가진 것만');const H=W.bimu.hist[0],rp=A.bimuReplayHist(W,0,0,0);ok(rp&&rp.w===H.rounds[0][0][2],'지난 대회 경기 다시 보기 = 기록된 승자');
 for(let i=0;i<7;i++)run({size:4,ids:p8.slice(0,4),seed:i+50});ok(W.bimu.hist.filter(h=>h.rp).length===A.BM.REPLAY_KEEP&&W.bimu.hist[6]&&!W.bimu.hist[6].rp&&W.bimu.hist[6].rounds.length===2,'다시 보기 자료는 최근 '+A.BM.REPLAY_KEEP+'개 대회만, 승패 기록은 계속 남는다');
 const sv=JSON.parse(JSON.stringify({v:2,own:Object.fromEntries(ids.slice(0,40).map(id=>[id,{lv:35}])),team:[ids[0]],bimu:W.bimu})),W2=A.mkWorld(3,sv);ok(JSON.stringify(W2.bimu.rec)===JSON.stringify(W.bimu.rec),'전적 저장·불러오기');
 const old=JSON.parse(JSON.stringify(sv));delete old.bimu.rec;const W3=A.mkWorld(3,old);ok(W3.bimu.rec&&A.bimuCh(W3,W.bimu.hist[0].champ).c>=1&&Object.values(W3.bimu.rec.ch).reduce((s,C)=>s+C.w,0)===W.bimu.hist.reduce((s,h)=>s+h.size-1,0),'전적 항목이 없던 저장: 지난 대회 기록으로 전적을 되살린다')}
// 예측 · 보정 계수 · 뒤집기
{const W=mk(8,30);ok(W.bimu.pred&&W.bimu.pred.n===0,'예측 기록 칸');A.bimuNew(W,{size:4,ids:ids.slice(0,4),seed:9});A.bimuStart(W);const R=A.bimuPlay(W);ok(A.bimuPredict(W,R.M,R.M.w)===true&&W.bimu.pred.hit===1&&W.bimu.pred.st===1&&A.bimuPredict(W,R.M,R.M.w)===null&&W.bimu.pred.n===1,'맞히면 적중, 한 경기에 한 번만');
 const R2=A.bimuPlay(W);ok(A.bimuPredict(W,R2.M,1-R2.M.w)===false&&W.bimu.pred.st===0&&W.bimu.pred.mx===1&&W.bimu.pred.n===2,'빗나가면 연속이 끊긴다');ok(A.bimuPredict(W,{},0)===null&&A.bimuPredict(W,W.bimu.cur.rounds[1][0],0)===null,'안 치른 경기는 못 찍는다');
 ok(Object.values(A.BIMU_ADJ).every(v=>v>=.72&&v<=1.75)&&Object.keys(A.BIMU_ADJ).length>10,'1대1 보정 계수 범위');const WW=mk(60,40),five=ids.filter(id=>A.CHARS[id].star===5),win={};let n=0;for(let i=0;i<five.length;i++)for(let j=i+1;j<five.length;j++)for(let k=0;k<4;k++){const r=A.bimuSim(A.bimuSnapFair(five[i]),A.bimuSnapFair(five[j]),A.bimuHash(i*97+j,k,5));const w=r.w?five[j]:five[i];win[w]=(win[w]||0)+1}
 const rt=five.map(id=>(win[id]||0)/((five.length-1)*4));ok(Math.min(...rt)>.15&&Math.max(...rt)<.85,'★5끼리 공정 조건 승률이 15~85% 안 ('+Math.round(Math.min(...rt)*100)+'~'+Math.round(Math.max(...rt)*100)+'%)')}
console.log(bad?'비무대회 시험 실패 '+bad:'비무대회 시험 모두 통과');
