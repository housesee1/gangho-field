/* ───────── 무공 35종 더 (12/19) ─────────
   사용자: "무공 비급 종류를 훨씬 더 많이 만들면 좋겠네" → 고른 것: 35종 더(약 60종) · 새 모양 섞기 · 일부는 해금.
   새 동작(PRIM): chain 연쇄 번개 · rain 하늘에서 떨어짐 · orbit 몸을 도는 검 · brand 낙인 뒤 폭발 · vortex 끌어당기는 소용돌이
                  storm 잠시 번개가 계속 튐 · echoBoom 지나간 자리가 늦게 터짐 · shotsX 쫓아가거나 돌아오는 탄 · detox 중독을 한꺼번에 터뜨림
   새 해금(W.rgm.bk): w1 첫 완주 · f4 4층 도달 · e30 정예 30 처치(누적) · gk 극성 한 번 · k1000 적 1000 처치(누적)
   그림: 무공마다 illust/art/<id>.webp(남은 NovelAI 후보·Kenney를 계열 색으로 물들임), 모양은 ARTM */
const ARTX_LOCK={w1:'한 판을 끝까지 깨면 열린다',f4:'4층에 닿으면 열린다',e30:'정예를 30 쓰러뜨리면 열린다(누적)',gk:'무공 극성을 한 번 터뜨리면 열린다',k1000:'적을 1000 쓰러뜨리면 열린다(누적)'};
function rgUnlockX(W,key){const G=W.rgm;if(!G||G.bk[key])return;G.bk[key]=1;const ids=Object.keys(RG_ART).filter(id=>RG_ART[id].lock===key);if(!ids.length)return;const p=W.pl;
  W.ev.push({k:'text',x:p.x,y:p.y-64,s:'새 무공이 열렸다 · '+ids.map(id=>RG_ART[id].n).join(' · '),c:'#8fd0ff',big:1})}
/* 그림을 무공 시전 자리 대신 다른 곳(적 위 등)에 놓는다 */
function artAt(W,src,mode,x,y,r,d,T){if(src!=='art'||typeof SG==='undefined'||!W.curArt||!IM['art_'+W.curArt])return;SG.push({k:'sgx',t2:'art',id:W.curArt,mode,r,d:d||0,t:0,T:(d||0)+(T||.5),px:x,py:y,sd:Math.random()*99})}
const liveFoes=(W,x,y,r)=>W.foes.filter(f=>!f.dead&&f.st!=='spawn'&&(r==null||hyp(f.x-x,f.y-y)<r));
Object.assign(PRIM,{
  chain(W,M,o,src){const p=W.pl,c=o.col||'#8fd0ff';let cur=nearestFoe(W,p.x,p.y,o.rng||170),px=p.x,py=p.y-8,m=o.mul;const done=new Set();
    for(let i=0;i<o.n&&cur;i++){done.add(cur);W.ev.push({k:'line',x:px,y:py,x2:cur.x,y2:cur.y-6,c,w:o.w||3});artAt(W,src,'stand',cur.x,cur.y,22,0,.35);
      hurtFoe(W,cur,m,hitOpt(o,src,{dx:0,dy:0}));px=cur.x;py=cur.y-6;m*=o.dec||.88;let nx=null,bd=o.jr||95;for(const g of W.foes){if(g.dead||g.st==='spawn'||done.has(g))continue;const d=hyp(g.x-cur.x,g.y-cur.y);if(d<bd){bd=d;nx=g}}cur=nx}
    if(o.n>=5)W.ev.push({k:'shake',v:2})},
  rain(W,M,o,src){const p=W.pl,c=o.col||M.c.c,fs=liveFoes(W,p.x,p.y,o.rng||210);for(let i=fs.length-1;i>0;i--){const j=Math.floor(W.rng()*(i+1));[fs[i],fs[j]]=[fs[j],fs[i]]}
    for(let i=0;i<o.n;i++){const f=fs.length?fs[i%fs.length]:null,a=W.rng()*6.28,x=f?f.x+(i>=fs.length?(W.rng()-.5)*30:0):p.x+p.fx*50+Math.cos(a)*40,y=f?f.y+(i>=fs.length?(W.rng()-.5)*24:0):p.y+p.fy*50+Math.sin(a)*30,dl=(o.d||.45)+i*(o.gap||.08);
      W.ev.push({k:'ring',x,y,r:o.r,c,t:dl});
      W.later.push({t:dl,f:()=>{if(W.over)return;W.ev.push({k:'ring',x,y,r:o.r,c,t:.25,fill:1});W.ev.push({k:'shake',v:o.r>=50?5:2});artAt(W,src,o.img||'stand',x,y,o.r,0,.45);
        if(o.cut)for(let q=0;q<2;q++)W.ev.push({k:'cut',x,y:y-6,a:q*1.6+W.rng(),c});for(const g of foesIn(W,x,y,o.r))hurtFoe(W,g,o.mul,hitOpt(o,src,{dx:(g.x-x)/(hyp(g.x-x,g.y-y)||1),dy:(g.y-y)/(hyp(g.x-x,g.y-y)||1)}))}})}},
  orbit(W,M,o,src){const p=W.pl,mi=W.act,a0=W.rng()*6.28;W.shots=W.shots.filter(s=>!(s.artOrb&&s.mi===mi));
    for(let i=0;i<o.n;i++){const a=a0+i*6.2832/o.n;W.shots.push({side:'p',x:p.x,y:p.y,vx:0,vy:0,r:o.r||7,life:o.T,T:o.T,mul:o.mul,pierce:99,kb:o.kb||3,fx:'slash',src:src||'art',mi,hit:[],a,orb:{r:o.rad||30,w:o.w||5},ang:a,artOrb:1,aimg:W.curArt,slow:o.slow,bleed:o.bleed,frz:o.frz})}},
  brand(W,M,o,src){const p=W.pl,c=o.col||M.c.c,fs=liveFoes(W,p.x,p.y,o.r);for(const f of fs){f.brdT=o.d;W.ev.push({k:'text',x:f.x,y:f.y-f.e.r-18,s:'낙인',c,small:1})}W.ev.push({k:'ring',x:p.x,y:p.y,r:o.r,c,t:.35,inw:1});
    W.later.push({t:o.d,f:()=>{if(W.over)return;for(const f of fs){if(f.dead)continue;f.brdT=0;W.ev.push({k:'ring',x:f.x,y:f.y,r:o.r2,c,t:.3,fill:1});artAt(W,src,'ring',f.x,f.y,o.r2,0,.45);for(const g of foesIn(W,f.x,f.y,o.r2))hurtFoe(W,g,g===f?o.mul:o.mul*.5,hitOpt(o,src,{dx:0,dy:0}))}if(fs.length)W.ev.push({k:'shake',v:4})}})},
  vortex(W,M,o,src){const p=W.pl,f=o.self?null:face(W,o.rng||130),x=o.self?p.x:f?f.x:p.x+p.fx*60,y=o.self?p.y:f?f.y:p.y+p.fy*60,mi=W.act;artAt(W,src,'cut',x,y,o.r,0,o.T);W.ev.push({k:'ring',x,y,r:o.r,c:o.col||M.c.c,t:.3});
    let t=0,tk=0;const go=()=>{if(W.over)return;t+=.1;tk+=.1;for(const g of foesIn(W,x,y,o.r+20)){if(g.e.armor||g.e.boss)continue;const dx=x-g.x,dy=y-g.y,d=hyp(dx,dy)||1;if(d>8)moveEnt(W,g,dx/d*o.pull*.1,dy/d*o.pull*.1,g.e.r)}
      if(tk>=.5){tk=0;for(const g of foesIn(W,x,y,o.r))hurtFoe(W,g,o.mul,{mi,src,slow:o.slow,slowT:.8,psn:o.psn,bleed:o.bleed,small:1})}if(t<o.T)W.later.push({t:.1,f:go})};W.later.push({t:.1,f:go})},
  storm(W,M,o,src){const k=Math.round(o.T/o.gap);for(let i=0;i<k;i++)W.later.push({t:i*o.gap,f:()=>{if(W.over||W.party[W.act]!==M)return;PRIM.chain(W,M,{n:o.n,mul:o.mul,stun:o.stun,col:o.col,rng:o.rng||150},src)}})},
  echoBoom(W,M,o,src){const p=W.pl,x=p.x,y=p.y;W.ev.push({k:'ghost',x,y,art:M.c.art,T:o.d});W.later.push({t:o.d,f:()=>{if(W.over)return;W.ev.push({k:'ring',x,y,r:o.r,c:M.c.c,t:.3,fill:1});artAt(W,src,'ring',x,y,o.r,0,.45);for(const g of foesIn(W,x,y,o.r))hurtFoe(W,g,o.mul,hitOpt(o,src,{dx:0,dy:0}))}})},
  shotsX(W,M,o,src){const n0=W.shots.length;PRIM.shots(W,M,o,src);for(let i=n0;i<W.shots.length;i++){const s=W.shots[i];if(o.home)s.home=1;if(o.ret){s.ret=1;s.pierce=99}if(o.home||o.ret)s.aimg=W.curArt}},
  detox(W,M,o,src){let n=0;for(const f of W.foes){if(f.dead||f.st==='spawn'||!(f.psnT>0))continue;const v=f.psnD*f.psnT*o.k;f.psnT=0;n++;artAt(W,src,'stand',f.x,f.y,24,0,.5);burst(W,f,M,o.name||'귀원',0,'#7ae07a',{flat:v})}
    if(!n)W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-40,s:'중독된 적이 없다',c:'#9aa1a8',small:1})}});

/* 35종. tags는 공명·비급과 이어진다(검·장·암기·음공·신법·기공·빙·뇌·독·혈) */
Object.assign(RG_ART,{
  /* 검 */
  yuhwan:{n:'유환검',tier:1,tags:['검'],el:'sword',cost:14,d:'검 두 자루가 5초 동안 몸 둘레를 돈다',S:SK('유환검',0,'',.25,[[.1,'orbit',{n:2,T:5,mul:.9,rad:30,w:5}]])},
  hwanyeong:{n:'환영검',tier:1,tags:['검','신법'],el:'sword',cost:14,d:'앞의 적에게 순간 이동해 곧게 벤다',S:SK('환영검',0,'',.34,[[.05,'blink',{inv:.4}],[.16,'beam',{len:70,w:12,mul:2.6}]])},
  palbang:{n:'팔방검기',tier:2,tags:['검'],el:'sword',cost:22,d:'여덟 방향으로 검기를 뻗는다',S:SK('팔방검기',0,'',.4,[0,1,2,3,4,5,6,7].map(i=>[.16,'beam',{len:92,w:10,mul:1.7,ang:i*.7854}]))},
  cheonjil:{n:'천질검우',tier:2,tags:['검'],el:'sword',cost:22,d:'하늘에서 검 다섯 자루가 적들 위로 꽂힌다',S:SK('천질검우',0,'',.3,[[.05,'rain',{n:5,r:24,mul:2.4,cut:1,d:.4,gap:.09}]])},
  seongjin:{n:'성진검진',tier:3,lock:'f4',tags:['검'],el:'sword',cost:30,d:'검 다섯 자루가 8초 동안 넓게 몸 둘레를 돈다',S:SK('성진검진',0,'',.3,[[.1,'orbit',{n:5,T:8,mul:1.3,rad:42,w:4,r:8}]])},
  mugeuk:{n:'무극검',tier:3,lock:'w1',tags:['검'],el:'dao',cost:32,d:'큰 검기 셋이 모두 꿰뚫고 갔다가 되돌아온다. 탄을 지운다',S:SK('무극검',0,'',.4,[[.14,'shotsX',{n:3,fan:.35,spd:260,rng:170,r:13,mul:2.6,ret:1}],[.14,'ring',{r:1,mul:0,quiet:1,clear:70}]])},
  /* 장 */
  jangpung:{n:'장풍',tier:1,tags:['장'],el:'buddha',cost:12,d:'손바닥 바람 한 발이 적들을 꿰뚫고 밀어낸다',S:SK('장풍',0,'',.3,[[.14,'shots',{n:1,spd:220,rng:150,r:13,mul:2.4,pierce:4,kb:30,heavy:1,fx:'palm'}]])},
  cheonhwa:{n:'천화장',tier:2,tags:['장','혈'],el:'demon',cost:20,d:'앞에 4초 동안 불길을 깐다. 화상을 입힌다',S:SK('천화장',0,'',.34,[[.14,'zone',{r:40,T:4,mul:.45,bleed:.35,col:'#ff8a4a',rng:120}]])},
  yeolhwa:{n:'열화장',tier:3,tags:['장','혈'],el:'demon',cost:32,d:'적을 끌어모아 불꽃으로 크게 터뜨린다. 화상을 입힌다',S:SK('열화장',0,'',.7,[[.1,'pull',{r:115}],[.42,'ring',{r:84,mul:5,bleed:.8,heavy:1,fill:1}]],{inv:.5})},
  sumi:{n:'수미산',tier:3,lock:'gk',tags:['장','기공'],el:'buddha',cost:36,d:'거대한 손바닥이 가장 단단한 적들 위로 내려친다',S:SK('수미산',0,'',.4,[[.05,'rain',{n:2,r:62,mul:6.5,stun:1,heavy:1,d:.6,gap:.25,img:'ring'}]],{inv:.4})},
  /* 암기 */
  yudok:{n:'유도비',tier:1,tags:['암기'],el:'outer',cost:12,d:'적을 쫓아가는 비도 세 자루',S:SK('유도비',0,'',.26,[[.1,'shotsX',{n:3,fan:.5,spd:230,rng:240,r:6,mul:1.1,home:1,fx:'needle'}]])},
  hoesu:{n:'회수표',tier:2,tags:['암기'],el:'outer',cost:18,d:'부채꼴로 나갔다 돌아오는 표창 넷',S:SK('회수표',0,'',.3,[[.12,'shotsX',{n:4,fan:.4,spd:240,rng:150,r:8,mul:1.4,ret:1}]])},
  jiroe:{n:'지뢰화',tier:2,tags:['암기'],el:'outer',cost:16,d:'발밑에 밟으면 터지는 암기를 깐다(셋까지)',S:SK('지뢰화',0,'',.2,[[.05,'mine',{max:3,T:20,r:40,mul:3.2,stun:.6}]])},
  mangchim:{n:'망혼침',tier:2,tags:['암기','독'],el:'outer',cost:18,d:'독침 일곱 발. 깊게 중독시킨다',S:SK('망혼침',0,'',.28,[[.1,'shots',{n:7,fan:.12,spd:300,rng:160,r:6,mul:.7,psn:1,psnT:5,fx:'needle'}]])},
  cheonra:{n:'천라지망',tier:3,lock:'e30',tags:['암기'],el:'outer',cost:34,d:'사방으로 암기 그물을 세 번 펼친다. 맞은 적이 느려진다',S:SK('천라지망',0,'',.7,[0,.2,.4].map((t,i)=>[.1+t,'shots',{n:16,ring:1,off:i*.13,spd:240,rng:150,r:6,mul:1,slow:.35,fx:'needle'}]))},
  /* 음공 */
  gwangeum:{n:'광음',tier:1,tags:['음공','뇌'],el:'dao',cost:14,d:'앞으로 꿰뚫는 음파 다섯 줄. 맞은 적이 느려진다',S:SK('광음',0,'',.3,[[.14,'shots',{n:5,fan:.18,spd:220,rng:130,r:10,mul:1,pierce:3,slow:.5}]])},
  bipa:{n:'비파성',tier:2,tags:['음공'],el:'dao',cost:20,d:'음파 고리가 세 번 퍼진다. 맞은 적이 느려진다',S:SK('비파성',0,'',.6,[[.12,'ring',{r:50,mul:1.2,slow:.4}],[.3,'ring',{r:76,mul:1.2,slow:.4}],[.48,'ring',{r:102,mul:1.2,slow:.4,clear:100}]])},
  jinhon:{n:'진혼곡',tier:3,lock:'k1000',tags:['음공'],el:'dao',cost:30,d:'6초 동안 내 둘레 적을 끌어당기며 느리게 하고 계속 깎는다',S:SK('진혼곡',0,'',.3,[[.1,'vortex',{r:70,T:6,pull:40,mul:.7,slow:.5,self:1}]])},
  /* 신법 */
  neunggong:{n:'능공허도',tier:2,tags:['신법'],el:'sword',cost:22,d:'적 넷을 차례로 뛰어다니며 벤다',S:SK('능공허도',0,'',.75,[.05,.22,.39,.56].map(t=>[t,'hop',{mul:2}]),{inv:.75})},
  bunyeong:{n:'분영보',tier:1,tags:['신법'],el:'demon',cost:14,d:'앞으로 질주하고, 떠난 자리가 0.7초 뒤 터진다',S:SK('분영보',0,'',.4,[[0,'echoBoom',{d:.7,r:46,mul:2.4}],[0,'dash',{spd:340,inv:.5}],[.26,'dashHit',{w:18,mul:1.8}]])},
  janbo:{n:'잔상분신',tier:3,tags:['신법'],el:'demon',cost:30,d:'세 번 질주하며 잔상을 남긴다. 잔상이 차례로 터진다',S:SK('잔상분신',0,'',.9,[[0,'echoBoom',{d:.9,r:44,mul:2.4}],[0,'dash',{spd:330,inv:.9}],[.24,'dashHit',{w:18,mul:1.6}],[.3,'echoBoom',{d:.6,r:44,mul:2.4}],[.3,'dash',{spd:330,inv:.6}],[.54,'dashHit',{w:18,mul:1.6}],[.6,'echoBoom',{d:.3,r:44,mul:2.4}]],{inv:.9})},
  /* 기공 */
  geumjong:{n:'금종조',tier:2,tags:['기공'],el:'buddha',cost:20,d:'6초 동안 큰 보호막을 두르고 둘레를 밀쳐 낸다',S:SK('금종조',0,'',.3,[[.1,'shield',{pct:.35,T:6}],[.12,'ring',{r:56,mul:1.4,kb:30}]])},
  taegeukgw:{n:'태극권',tier:2,tags:['기공'],el:'dao',cost:18,d:'둘레의 탄을 모두 지우고 적을 밀쳐 낸다',S:SK('태극권',0,'',.4,[[.16,'ring',{r:72,mul:1.6,kb:34,clear:130,fill:1}]],{inv:.4})},
  heupsdb:{n:'흡성대법',tier:3,lock:'e30',tags:['기공','혈'],el:'demon',cost:32,d:'적을 끌어당겨 기운을 빨아들인다. 준 피해의 절반만큼 체력을 되찾는다',S:SK('흡성대법',0,'',.7,[[.1,'pull',{r:120}],[.42,'ring',{r:80,mul:4.2,ls:.5,fill:1}]],{inv:.5})},
  /* 빙 */
  bingchu:{n:'빙백추',tier:1,tags:['빙'],el:'outer',cost:12,d:'얼음 송곳 셋. 맞은 적이 언다',S:SK('빙백추',0,'',.26,[[.1,'shots',{n:3,fan:.16,spd:260,rng:140,r:7,mul:1.1,frz:.9,fx:'needle'}]])},
  seolhwanm:{n:'설화난무',tier:2,tags:['빙'],el:'outer',cost:20,d:'앞에 5초 동안 눈보라를 깐다. 적이 느려지고 깎인다',S:SK('설화난무',0,'',.3,[[.12,'zone',{r:48,T:5,mul:.4,slow:.6,col:'#aee6ff',rng:120}]])},
  binggye:{n:'빙하세계',tier:3,lock:'f4',tags:['빙'],el:'outer',cost:34,d:'넓게 얼리고, 얼음 덩이 여섯이 쏟아진다',S:SK('빙하세계',0,'',.8,[[.15,'ring',{r:110,mul:2,frz:2,fill:1,clear:110}],[.3,'rain',{n:6,r:26,mul:2.2,frz:1,d:.3,gap:.07,col:'#aee6ff'}]],{inv:.5})},
  /* 뇌 */
  noejeon:{n:'뇌전',tier:1,tags:['뇌'],el:'buddha',cost:14,d:'번개가 적 넷을 잇는다',S:SK('뇌전',0,'',.25,[[.1,'chain',{n:4,mul:1.7,stun:.3}]])},
  gucheon:{n:'구천뢰',tier:2,tags:['뇌'],el:'buddha',cost:22,d:'번개 여섯 줄기가 적들 위로 떨어진다',S:SK('구천뢰',0,'',.3,[[.05,'rain',{n:6,r:22,mul:2,stun:.6,d:.35,gap:.07,col:'#8fd0ff'}]])},
  noesin:{n:'뇌신강림',tier:3,lock:'w1',tags:['뇌','기공'],el:'buddha',cost:34,d:'6초 동안 0.6초마다 번개가 적 다섯을 잇는다',S:SK('뇌신강림',0,'',.3,[[.1,'storm',{T:6,gap:.6,n:5,mul:1.1,stun:.2}]])},
  /* 독 */
  dokmu:{n:'독무',tier:1,tags:['독'],el:'outer',cost:12,d:'앞에 5초 동안 독 안개를 깐다',S:SK('독무',0,'',.26,[[.1,'zone',{r:42,T:5,mul:.25,psn:.5,col:'#8fe36a',rng:120}]])},
  mandokgw:{n:'만독귀원',tier:3,tags:['독'],el:'outer',cost:28,d:'중독된 적의 남은 독을 한꺼번에 터뜨린다(남은 독 피해의 1.6배)',S:SK('만독귀원',0,'',.3,[[.12,'detox',{k:1.6}]])},
  /* 혈 */
  hyeolyeong:{n:'혈영참',tier:2,tags:['혈','검'],el:'demon',cost:16,d:'체력 6%를 바쳐 굵게 벤다. 깊은 출혈',S:SK('혈영참',0,'',.36,[[.02,'cost',{hp:.06}],[.16,'beam',{len:115,w:20,mul:4.4,bleed:.9,heavy:1}]])},
  hyeolu:{n:'혈우',tier:3,lock:'k1000',tags:['혈'],el:'demon',cost:32,d:'피의 비 여덟 줄기. 깊은 출혈, 준 피해의 일부를 되찾는다',S:SK('혈우',0,'',.3,[[.05,'rain',{n:8,r:26,mul:2,bleed:.7,ls:.15,d:.35,gap:.07,col:'#ff4a5a'}]])},
  /* 해금 하나 더 */
  hongryeon:{n:'홍련낙인',tier:2,tags:['혈','장'],el:'demon',cost:22,d:'둘레 적에게 낙인을 찍고 1초 뒤 하나하나 터뜨린다',S:SK('홍련낙인',0,'',.3,[[.12,'brand',{r:90,r2:34,d:1,mul:3}]])}});

/* 무공 그림 모양(44_rgsig ARTM): ring 바닥에 눕혀 퍼짐 · cut 빙글 · stand 서서 번쩍 · beam 빛줄기 · spin/aim 탄(aim의 숫자는 그림이 향한 각) */
if(typeof ARTM!=='undefined')Object.assign(ARTM,{yuhwan:['aim',-1.57],hwanyeong:['beam',0],palbang:['beam',0],cheonjil:['stand',0],seongjin:['aim',-1.57],mugeuk:['spin',0],jangpung:['aim',-1.57],cheonhwa:['ring',0],yeolhwa:['ring',0],sumi:['ring',0],
  yudok:['aim',-1.57],hoesu:['spin',0],mangchim:['aim',-1.57],cheonra:['aim',-1.57],gwangeum:['spin',0],bipa:['ring',0],jinhon:['cut',0],neunggong:['cut',0],bunyeong:['ring',0],janbo:['ring',0],
  geumjong:['ring',0],taegeukgw:['ring',0],heupsdb:['ring',0],bingchu:['aim',-.62],seolhwanm:['ring',0],binggye:['ring',0],noejeon:['stand',0],gucheon:['stand',0],noesin:['stand',0],
  dokmu:['ring',0],mandokgw:['stand',0],hyeolyeong:['beam',0],hyeolu:['stand',0],hongryeon:['ring',0],jiroe:['ring',0]});
/* 원래 동작(장판·도약·지뢰)에도 무공일 때만 그림을 얹는다 */
{const z0=PRIM.zone;PRIM.zone=function(W,M,o,src){z0.apply(this,arguments);const z=W.zones[W.zones.length-1];if(z)artAt(W,src,'ring',z.x,z.y,z.r,0,Math.min(z.T,2.2))}}
{const h0=PRIM.hop;if(h0)PRIM.hop=function(W,M,o,src){h0.apply(this,arguments);artAt(W,src,'cut',W.pl.x,W.pl.y,34,0,.4)}}
{const b0=typeof boomMine==='function'?boomMine:null;if(b0)boomMine=function(W,m){b0(W,m);if(m.art&&typeof SG!=='undefined'&&IM['art_'+m.art])SG.push({k:'sgx',t2:'art',id:m.art,mode:'ring',r:m.o.r,d:0,t:0,T:.45,px:m.x,py:m.y,sd:Math.random()*99})}}
{const m0=PRIM.mine;if(m0)PRIM.mine=function(W,M,o,src){m0.apply(this,arguments);if(src==='art'&&W.mines.length)W.mines[W.mines.length-1].art=W.curArt}}

/* ───────── 강해지기만 하던 것 손보기 (12/19) ─────────
   사용자: "무공들이 다 너무 강해지는 것만 있어서 방법이 없냐" → 고른 것: 양날의 검 비급 · 강한 무공에 대가 · 효과가 미비한 무공도.
   · 양날(two:1): 크게 얻고 크게 잃는다. 저주(받는 피해 +15% 공통)와 달리 손해가 저마다 다르다
   · 상급(tier 3) 무공은 쓸 때 체력 RG_T3HP(5%)를 바친다(rgCast)
   · 하품(junk:1): 싸고 약한 무공. 뽑기·상자에서 자리만 차지할 수도 있다 */
const RG_T3HP=.05;
Object.assign(RG_PAS,{
  two_yeokhyeol:{n:'역혈대법',tier:2,two:1,tags:['혈','기공'],d:'공격 +40% · <b style="color:#ff7a5a">최대 체력 -25%</b>',m:{atk:.4,hp:-.25}},
  two_munyeom:{n:'무념무상',tier:2,two:1,tags:['기공'],d:'치명 +25% · <b style="color:#ff7a5a">회복량 절반</b>',m:{crit:.25,healK:.5}},
  two_pabu:{n:'파부침주',tier:2,two:1,tags:[],d:'주운 무공 피해 +60% · <b style="color:#ff7a5a">최대 내공 -40%</b>',m:{artB:.6,nqK:.6}},
  two_kwaesok:{n:'쾌속무쌍',tier:2,two:1,tags:['신법'],d:'이동 +25% · 공격 속도 +20% · <b style="color:#ff7a5a">방어 -15 · 받는 피해 +10%</b>',m:{spd:.25,aspd:.2,def:-15,dr:-.1}},
  two_ilgyeok:{n:'일격필살',tier:2,two:1,tags:['검'],d:'평타 피해 +70% · <b style="color:#ff7a5a">공격 속도 -25%</b>',m:{atkB:.7,aspd:-.25}},
  two_hyeolsa:{n:'혈사공',tier:2,two:1,tags:['혈'],d:'준 피해의 6%를 되찾는다 · <b style="color:#ff7a5a">방을 깨도 회복하지 않고, 다른 회복은 절반</b>',m:{ls:.06,healK:.5,roomHeal:-1}},
  two_mugeoun:{n:'천근추',tier:2,two:1,tags:['장'],d:'공격 +35% · 받는 피해 -10% · <b style="color:#ff7a5a">이동 -20%</b>',m:{atk:.35,dr:.1,spd:-.2}},
  two_dobak:{n:'도박꾼의 주사위',tier:2,two:1,tags:[],d:'은자 +80% · 치명 +10% · <b style="color:#ff7a5a">최대 체력 -15%</b>',m:{gold:.8,crit:.1,hp:-.15}}});
Object.assign(RG_ART,{
  samryu:{n:'삼류검법',tier:1,junk:1,tags:['검'],el:'sword',cost:6,d:'짧은 검기 한 줄. 아주 약하다',S:SK('삼류검법',0,'',.24,[[.1,'shots',{n:1,spd:240,rng:80,r:7,mul:.7}]])},
  jeolbeong:{n:'절름발이 보법',tier:1,junk:1,tags:['신법'],el:'dao',cost:5,d:'조금 미끄러진다. 잠깐 무적',S:SK('절름발이 보법',0,'',.22,[[0,'dash',{spd:180,inv:.25}]])},
  heose:{n:'허세 장풍',tier:1,junk:1,tags:['장'],el:'buddha',cost:8,d:'요란하게 터지지만 거의 안 아프다',S:SK('허세 장풍',0,'',.3,[[.12,'ring',{r:80,mul:.3,kb:8,fill:1}]])},
  dolpal:{n:'돌팔매',tier:1,junk:1,tags:['암기'],el:'outer',cost:4,d:'돌멩이 하나를 던진다',S:SK('돌팔매',0,'',.2,[[.08,'shots',{n:1,spd:260,rng:130,r:5,mul:.9,kb:6}]])},
  heotgichim:{n:'헛기침',tier:1,junk:1,tags:['음공'],el:'dao',cost:5,d:'둘레 적이 아주 잠깐 멈칫한다',S:SK('헛기침',0,'',.24,[[.1,'ring',{r:50,mul:.1,stun:.25}]])}});
for(const id in RG_ART){const A=RG_ART[id];if(A.tier>=3&&!A.t3hp){A.t3hp=1;A.d+=' · 쓸 때 체력 5%를 바친다'}}
