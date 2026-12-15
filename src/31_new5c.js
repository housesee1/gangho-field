/* 신규 ★5 3기 15명의 동작(PRIM)·장치 갈고리·소개 글. 인물 정의는 16_new5c.js. 장치는 c.n3 열쇠로 구분한다.
   상태: W.shd(묵란의 그림자 [{T,mi}]) · W.ndl(당수아의 침 [{x,y,T}]) · W.hymnT(묘음의 범음) · f.lnkT(홍라의 비단) · M.trF(위청랑이 쫓는 적) · M.kc/kcT(방소홍 연환각) · M.ajT(서도화 저절로 피하기) · M.chT(동아 설풍) · M.flT(소담 손놀림) · M.dice */
function n3SegD(px,py,x1,y1,x2,y2){const ux=x2-x1,uy=y2-y1,L=ux*ux+uy*uy||1,t=Math.max(0,Math.min(1,((px-x1)*ux+(py-y1)*uy)/L));return hyp(px-x1-ux*t,py-y1-uy*t)}
function n3Needle(W,x,y){W.ndl=W.ndl||[];if(W.ndl.length>=8+dvn(W.party.find(m=>m.c.n3==='needle'),'needleN'))W.ndl.shift();W.ndl.push({x,y,T:14})}
function n3Text(W,s,c,big){W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-36,s,c,big:big?1:0})}
Object.assign(PRIM,{
  backstep(W,M,o){const p=W.pl;p.inv=Math.max(p.inv,o.inv||.3);for(let i=0;i<4;i++)moveEnt(W,p,-p.fx*o.d/4,-p.fy*o.d/4,5);W.ev.push({k:'dust',x:p.x,y:p.y})},              // 서도화
  bloom(W,M,o,src){const n=M.stk||0;M.stk=0;PRIM.beam(W,M,Object.assign({},o,{mul:o.mul*(1+(o.per+dvv(M,'bloomV'))*n)}),src);if(n){n3Text(W,'도화 '+n+'송이',M.c.c,n>=3);W.ev.push({k:'petal',x:W.pl.x,y:W.pl.y,r:60})}},
  autoJust(W,M,o){M.ajT=fmUlt(M).dur+o.T},
  single(W,M,o,src){const p=W.pl,mi=W.act;let t=face(W,o.rng)||nearestFoe(W,p.x,p.y,o.rng);                                                    // 위청랑: 한 명에게 여러 번
    for(let i=0;i<o.n;i++)W.later.push({t:i*o.gap,f:()=>{if(W.over||W.party[W.act]!==M)return;if(!t||t.dead)t=nearestFoe(W,W.pl.x,W.pl.y,o.rng);if(!t)return;
      W.ev.push({k:'cut',x:t.x,y:t.y-6,a:W.rng()*6.28,c:M.c.c});W.ev.push({k:'cut',x:t.x,y:t.y-6,a:W.rng()*6.28,c:'#fff'});hurtFoe(W,t,o.mul,{mi,src})}})},
  kick(W,M){M.kn=M.kc||0;if(M.kn<2){M.kc=M.kn+1;M.kcT=2.5;M.skCd=.12}else{M.kc=0;M.kcT=0;M.kfT=5}},                                                       // 방소홍: 세 번까지 연달아
  kickHit(W,M,o,src){const k=M.kn||0;PRIM.dashHit(W,M,{w:o.w,mul:o.mul[k],stag:1,heavy:1,stun:k===2?o.stun:0,kb:k===2?24:8},src);W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-34,s:(k+1)+'격',c:M.c.c,big:k===2?1:0})},
  hymn(W,M,o){W.hymnT=o.T;n3Text(W,'범음 '+o.T+'초',M.c.c,1)},                                                                                    // 묘음
  windHit(W,M,o,src){const full=M.id==='biyeon'&&M.stk>=M.c.stk.n;if(full){M.stk=0;n3Text(W,'질풍!',M.c.c,1)}PRIM.dashHit(W,M,Object.assign({},o,{mul:o.mul*(full?2.5+dvv(M,'windX'):1),w:o.w*(full?1.7:1)}),src)},   // 비연
  flowKeep(W,M){M.flT=3;if(M.stk>0)M.bHasteT=Math.max(M.bHasteT,3)},                                                                               // 소담
  lance(W,M,o,src){const p=W.pl,A=Math.atan2(p.fy,p.fx)+(o.ang||0),x2=p.x+Math.cos(A)*o.len,y2=p.y-5+Math.sin(A)*o.len;let n=0;                    // 단채운: 꿰뚫은 수만큼
    for(const f of W.foes)if(!f.dead&&f.st!=='spawn'&&n3SegD(f.x,f.y-5,p.x,p.y-5,x2,y2)<=o.w/2+f.e.r)n++;
    PRIM.beam(W,M,Object.assign({},o,{mul:o.mul*(1+.1*Math.min(5,Math.max(0,n-1)))}),src)},
  shade(W,M,o){W.shd=W.shd||[];if(W.shd.length>=o.max+dvn(M,'shadeN'))W.shd.shift();W.shd.push({T:o.T,mi:W.act});W.ev.push({k:'ghost',x:W.pl.x-12,y:W.pl.y,art:M.c.art,T:.4});n3Text(W,'그림자 '+W.shd.length,M.c.c)},   // 묵란
  shadeBoom(W,M,o){const n=(W.shd||[]).length,mi=W.act;W.shd=[];for(let k=0;k<n;k++)W.later.push({t:k*.14,f:()=>{if(W.over)return;const p=W.pl;W.ev.push({k:'ring',x:p.x,y:p.y,r:o.r,c:M.c.c,t:.35,fill:1});W.ev.push({k:'shake',v:4});
      for(const f of foesIn(W,p.x,p.y,o.r))hurtFoe(W,f,o.mul,{mi,src:'ult',echo:1,stag:1})}})},
  silk(W,M,o,src){const p=W.pl,fs=foesIn(W,p.x,p.y,o.r).sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y)).slice(0,o.n+dvn(M,'silkN'));                       // 홍라: 묶기
    for(const f of fs){f.lnkT=o.T;W.ev.push({k:'line',x:p.x,y:p.y-5,x2:f.x,y2:f.y-5,c:M.c.c,w:3});hurtFoe(W,f,o.mul,{src,bleed:o.bleed,lnk:1,qi:1})}if(fs.length)n3Text(W,fs.length+'명을 묶었다',M.c.c)},
  silkPull(W,M,o,src){for(const f of W.foes){if(f.dead||!(f.lnkT>0))continue;W.ev.push({k:'ring',x:f.x,y:f.y-4,r:20,c:M.c.c,t:.3,fill:1});hurtFoe(W,f,o.mul,{src,bleed:o.bleed,bleedT:6,lnk:1,stag:1})}},
  dice(W,M){const d=1+Math.floor(W.rng()*6);M.dice=d;n3Text(W,'주사위 '+d,d===6?'#ffe45a':M.c.c,d===6);                                              // 전은자
    if(d===6){M.skCd=0;M.qi=Math.min(100,M.qi+15);PRIM.barrage(W,M,{n:6,gap:.07,r:30,mul:.6,rad:80})}else if(d===1)PRIM.cost(W,M,{hp:.05})},   // 6 = 대박: 엽전 비가 쏟아진다
  diceShots(W,M,o,src){PRIM.shots(W,M,Object.assign({},o,{mul:o.mul*(1+(.25+dvv(M,'diceV'))*(M.dice||1))}),src)},
  dice3(W,M){const a=[0,0,0].map(()=>1+Math.floor(W.rng()*6));M.dice3=a[0]+a[1]+a[2];n3Text(W,a.join(' · ')+' = '+M.dice3,M.dice3>=14?'#ffe45a':M.c.c,1)},
  diceRing(W,M,o,src){PRIM.ring(W,M,Object.assign({},o,{mul:o.mul*(M.dice3||10)}),src)},
  chillUp(W,M,o){M.chT=o.T},                                                                                                                      // 동아
  herdCount(W,M,o){const p=W.pl;let n=0;for(const f of foesIn(W,p.x,p.y,o.r))n+=f.e.boss||f.elite?6:1;M.hdN=Math.min(6,n);if(M.id==='churyeong')M.stk=M.hdN},   // 큰 놈은 혼자서 여섯으로 친다                                                           // 추령
  herdRing(W,M,o,src){const n=M.hdN||0;M.hdN=0;if(M.id==='churyeong')M.stk=0;PRIM.ring(W,M,Object.assign({},o,{mul:o.mul*(1+(o.per+dvv(M,'herdP'))*n)}),src);if(n>=2)n3Text(W,n+'마리 한 방',M.c.c,n>=4)},
  reel(W,M,o,src){const p=W.pl,N=W.ndl||[];                                                                                                       // 당수아: 침 거두기
    if(!N.length){PRIM.shots(W,M,{n:5,fan:.16,spd:270,rng:130,r:4,mul:.7,fx:'needle',psn:.3},src);return}
    W.ndl=[];const cnt=new Map();for(const d of N){W.ev.push({k:'line',x:d.x,y:d.y-5,x2:p.x,y2:p.y-5,c:M.c.c,w:2});
      for(const f of W.foes){if(f.dead||f.st==='spawn'||n3SegD(f.x,f.y,d.x,d.y,p.x,p.y)>o.w/2+f.e.r)continue;const c=cnt.get(f)||0;if(c>=(f.e.boss||f.elite?8:4))continue;cnt.set(f,c+1);hurtFoe(W,f,o.mul,{src,psn:o.psn,lnk:0})}}
    n3Text(W,'침 '+N.length+'개 수거',M.c.c,N.length>=6)},
  needleRain(W,M,o){const p=W.pl;for(let i=0;i<o.n;i++)W.later.push({t:i*.1,f:()=>{if(W.over)return;const fs=foesIn(W,p.x,p.y,o.rad),t=fs.length?fs[Math.floor(W.rng()*fs.length)]:null;
      n3Needle(W,t?t.x+(W.rng()-.5)*20:p.x+(W.rng()-.5)*o.rad*1.6,t?t.y+(W.rng()-.5)*20:p.y+(W.rng()-.5)*o.rad*1.2)}})}});
/* 피해 배율 (hurtFoe의 wm에 곱해진다) */
function n3Mul(W,M,f,o,src){let k=1;const p=W.pl;
  switch(M.c.n3){
    case'trace':if(M.trF===f)k*=1+(.06+dvv(M,'traceV'))*(M.stk||0);break;
    case'shell':if(p.shield>0)k*=1.4;break;
    case'kick':if(M.kfT>0)k*=1.3;break;                                   // 방소홍: 세 번째 발차기 뒤 5초
    case'chill':k*=1+(.03+dvv(M,'frostV'))*(f.frost||0);break;                              // 동아: 한기 속에 오래 있은 적(서리 열까지)
    case'herd':if(f.e.boss||f.elite)k*=1.25;break;                        // 추령: 큰 놈은 혼자서도 한 무리
    case'far':k*=1+(.5+dvv(M,'farV'))*Math.max(0,Math.min(1,(hyp(f.x-p.x,f.y-p.y)-40)/110));break;
    case'forge':{const n=(f.stunT>0)+(f.frzT>0)+(f.slowT>0&&!(f.frzT>0))+(f.bldT>0)+(f.psnT>0)+(f.ddnT>0)+(f.lightT>0)+(f.unbT>0)+(f.openT>0)+(f.sealT>0)+(f.plum>0)+(f.markT>0||f.mk>0)+(f.lnkT>0);k*=1+(.15+dvv(M,'forgeV'))*Math.min(5+dvn(M,'forgeN'),n)}}
  if(f.lnkT>0&&W.lnkN===1)k*=1.25;
  const tp=W.tp;if(tp){if(tp.zFocus&&f.z0!=null&&W.t-f.z0>5)k*=1+.1*tp.zFocus;if(tp.zHero&&W.party.some(m=>!m.dead&&m.hp<m.max*.5))k*=1+.12*tp.zHero;if(tp.zPaid&&W.zPaidT>0)k*=1+.08*tp.zPaid;if(tp.zJust&&W.zJustT>0)k*=1+.15*tp.zJust;if(tp.zNap&&p.shield>0)k*=1+.1*tp.zNap;if(tp.zChant&&W.zChantT>0)k*=1+.1*tp.zChant;if(tp.zMeal&&W.zMealT>0)k*=1+.12*tp.zMeal;
    if(tp.zTea&&f.hp>=f.max)k*=1+.5*tp.zTea;if(tp.zBet&&!o.echo&&W.rng()<.05*tp.zBet){k*=2;W.ev.push({k:'text',x:f.x,y:f.y-36,s:'대박!',c:'#ffe45a',big:1})}
    if(tp.zSmith&&M.arm)k*=1+.01*tp.zSmith*(M.arm.plus||0);if(tp.zBite&&f.biteT>0)k*=1+.08*tp.zBite}   // 3기 진영 능력                                          // 홍라: 혼자 묶인 적은 비단이 조여 누구에게든 25% 더 맞는다
  if(f.lightT>0)for(const m of W.party)if(m.c.n3==='hymn'&&!m.dead)k*=1+m.pv;
  return k}
/* 타격 뒤 */
function n3Hit(W,M,f,o,src,dmg,mul){
  if(W.hymnT>0&&!f.dead)f.lightT=Math.max(f.lightT||0,5);
  if(W.tp&&W.tp.zFocus){if(f.z0==null||W.t-(f.zL||0)>2)f.z0=W.t;f.zL=W.t}
  if(W.tp&&W.tp.zSew&&!o.echo&&!f.dead&&(f.zSw=(f.zSw||0)+1)>=10){f.zSw=0;const di=W.party.findIndex(m=>m.c.n3==='needle'&&!m.dead);                              // 당수아 「실밥」: 열 번 때릴 때마다 실이 당겨진다
    if(di>=0){W.ev.push({k:'line',x:W.pl.x,y:W.pl.y-8,x2:f.x,y2:f.y-6,c:'#b8ffa0',w:2});W.ev.push({k:'cut',x:f.x,y:f.y-6,a:W.rng()*6.28,c:'#b8ffa0'});hurtFoe(W,f,1.2*W.tp.zSew,{mi:di,src:'sk',echo:1})}}
  if(o.echo||o.wp)return;const mi=o.mi==null?W.act:o.mi,C=M.c;
  if(src==='atk'&&W.shd&&W.shd.length)W.shd.forEach((s,i)=>{const A=W.party[s.mi];if(!A||A.dead)return;const fx=f.x,fy=f.y;
    W.later.push({t:.07*(i+1),f:()=>{const g=f.dead?nearestFoe(W,fx,fy,50):f;if(!g||W.over)return;W.ev.push({k:'cut',x:g.x,y:g.y-6,a:W.rng()*6.28,c:A.c.c});hurtFoe(W,g,mul*.6,{mi:s.mi,src:'atk',echo:1})}})});
  if(f.lnkT>0&&!o.lnk)for(const g of W.foes){if(g===f||g.dead||!(g.lnkT>0))continue;W.ev.push({k:'line',x:f.x,y:f.y-6,x2:g.x,y2:g.y-6,c:'#e04050',w:2});hurtFoe(W,g,mul*.35,{mi,src,echo:1,lnk:1})}
  const p=W.pl,once=k=>{if(M[k]===W.t)return false;M[k]=W.t;return true};
  if(W.hymnT>0&&src==='atk'&&W.hyL!==W.t){W.hyL=W.t;const hi=W.party.findIndex(m=>m.c.n3==='hymn'&&!m.dead);                       // 묘음: 범음 동안 누가 기본 공격을 하든 금빛 음파가 한 번 더 친다
    if(hi>=0){W.ev.push({k:'ring',x:f.x,y:f.y-4,r:18,c:'#ffe08a',t:.25});hurtFoe(W,f,.5,{mi:hi,src:'sk',echo:1})}}
  if(src==='atk')switch(C.n3){
    case'trace':if(M.stk>=C.stk.n&&M.trF&&!M.trF.dead&&once('txL')){const t=M.trF;W.ev.push({k:'line',x:p.x,y:p.y-8,x2:t.x,y2:t.y-6,c:'#bcd4ff',w:2});W.ev.push({k:'cut',x:t.x,y:t.y-6,a:W.rng()*6.28,c:'#ffffff'});hurtFoe(W,t,mul*.5,{mi,src:'atk',echo:1})}break;   // 위청랑: 추적이 가득하면 기본 공격마다 별빛 한 줄이 쫓던 적에게 꽂힌다
    case'shell':if(p.shield>0&&once('shL')){W.ev.push({k:'ring',x:p.x,y:p.y,r:36,c:'#e8f4ff',t:.22});for(const g of foesIn(W,p.x,p.y,36))hurtFoe(W,g,.45,{mi,src:'atk',echo:1})}break;                                   // 유소요: 강기가 있으면 기본 공격마다 강기가 출렁여 주위를 친다
    case'kick':if(M.kfT>0&&once('kkL')){const fx=f.x,fy=f.y;W.later.push({t:.09,f:()=>{const g=f.dead?nearestFoe(W,fx,fy,40):f;if(!g||W.over)return;W.ev.push({k:'cut',x:g.x,y:g.y-6,a:W.rng()*6.28,c:'#ffcf60'});hurtFoe(W,g,mul*.5,{mi,src:'atk',echo:1})}})}break;   // 방소홍: 세 번째 발차기 뒤 5초 — 기본 공격마다 잔상 발차기가 한 번 더
    case'wind':if(M.stk>=C.stk.n&&once('wbL')){const A=Math.atan2(p.fy,p.fx),x2=p.x+Math.cos(A)*130,y2=p.y-5+Math.sin(A)*130;W.ev.push({k:'line',x:p.x,y:p.y-6,x2,y2,c:'#c8f0ff',w:3});                                 // 비연: 질풍이 가득하면 기본 공격마다 바람칼이 길게 꿰뚫는다
      for(const g of W.foes)if(!g.dead&&g.st!=='spawn'&&n3SegD(g.x,g.y-5,p.x,p.y-5,x2,y2)<=8+g.e.r)hurtFoe(W,g,mul*.5,{mi,src:'atk',echo:1})}break;
    case'flow':if(M.stk>=C.stk.n&&once('fwL'))for(const t of [.05,.1]){const fx=f.x,fy=f.y;W.later.push({t,f:()=>{const g=f.dead?nearestFoe(W,fx,fy,40):f;if(!g||W.over)return;W.ev.push({k:'cut',x:g.x+(W.rng()-.5)*10,y:g.y-6,a:W.rng()*6.28,c:'#d8ffe0'});hurtFoe(W,g,mul*(.25+dvv(M,'flowV')),{mi,src:'atk',echo:1})}})}break}   // 소담: 손놀림이 가득하면 기본 공격마다 가랑비 검기 두 줄이 더
  if(src==='sk'&&C.n3==='forge'&&!f.dead&&M.fgL!==W.t+'|'+f.id){M.fgL=W.t+'|'+f.id;f.fg=(f.fg||0)+1;                                    // 곽단: 기술을 같은 적에게 세 번 맞히면 「파쇄」
    if(f.fg>=3){f.fg=0;W.later.push({t:.12,f:()=>{if(f.dead||W.over)return;f.openT=Math.max(f.openT||0,5);W.ev.push({k:'ring',x:f.x,y:f.y-4,r:34,c:'#ffb04a',t:.35,fill:1});W.ev.push({k:'shake',v:6});W.ev.push({k:'text',x:f.x,y:f.y-34,s:'파쇄!',c:'#ffb04a',big:1});hurtFoe(W,f,4.0,{mi,src:'sk',echo:1,heavy:1})}})}
    else W.ev.push({k:'text',x:f.x,y:f.y-30,s:'담금질 '+f.fg,c:'#ffb04a'})}
  switch(C.n3){
    case'trace':if(M.trF===f&&!f.dead){M.stk=Math.min(C.stk.n,(M.stk||0)+1);M.trT=W.t}else if(!M.trF||M.trF.dead||W.t-(M.trT||0)>1){M.trF=f;M.trT=W.t;M.stk=Math.floor((M.stk||0)/2)}break;
    case'flow':if(src==='atk'&&M.flL!==W.t){M.flL=W.t;M.stk=Math.min(C.stk.n,(M.stk||0)+1);M.flT=3;M.bHaste=Math.max(M.bHasteT>0?M.bHaste:0,.05*M.stk);M.bHasteT=Math.max(M.bHasteT,3)}break;
    case'wind':if(src==='atk'&&M.wnL!==W.t){M.wnL=W.t;M.wd=(M.wd||0)+14}break;     // 비연: 때려도 질풍이 찬다(다섯 번에 하나)
    case'needle':if(src==='atk'&&M.ndL!==W.t){M.ndL=W.t;n3Needle(W,f.x,f.y)}break}}
function n3TeamQi(W,n){for(const m of W.party)if(!m.dead)m.qi=Math.min(100,m.qi+n)}
function n3TeamHeal(W,pct){for(const m of W.party)if(!m.dead)m.hp=Math.min(m.max,m.hp+Math.round(m.max*pct));W.ev.push({k:'heal',x:W.pl.x,y:W.pl.y})}
function n3Ult(W,M){const tp=W.tp;if(tp&&tp.zChant){W.zChantT=6;W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-44,s:'독경 — 피해 +'+10*tp.zChant+'%',c:'#ffe08a'})}}
function n3Kill(W,f,M){const tp=W.tp;if(tp&&!f.dead){if(tp.zPaid)W.zPaidT=4}
  if(f.frzT>0){const ci=W.party.findIndex(m=>m.c.n3==='chill'&&!m.dead);if(ci>=0){const x=f.x,y=f.y;                             // 동아: 언 적이 쓰러지면 얼음 조각
    W.later.push({t:.08,f:()=>{if(W.over)return;W.ev.push({k:'ring',x,y,r:50,c:'#a0d8ff',t:.3,fill:1});for(const g of foesIn(W,x,y,50))hurtFoe(W,g,1.3,{mi:ci,src:'sk',echo:1,frz:.5})}})}}}
function n3Just(W,M){if(W.tp&&W.tp.zJust)W.zJustT=3;if(M.c.n3!=='peach')return;M.stk=Math.min(M.c.stk.n+dvn(M,'stkN'),(M.stk||0)+1);                                                          // 서도화: 간발 → 반격 + 도화
  W.later.push({t:.06,f:()=>{if(W.over||W.party[W.act]!==M)return;W.ev.push({k:'petal',x:W.pl.x,y:W.pl.y,r:58});PRIM.ring(W,M,{r:58,mul:2.2,cut:1,quiet:1,stag:1},'sk')}})}
function n3Guard(W,M){if(M.c.n3==='peach'&&M.ajT>0&&W.pl.inv<=0&&!(W.pl.parryT>0)){W.pl.inv=.5;justOk(W,M,'도화!');return true}return false}
function n3Hurt(W,M,dmg,brk){if(brk)W.n3brk=1;/* 주의: 이 갈고리는 hurtPlayer에서 피해를 빼기 직전에 불린다 */if(dmg>0&&M.c.n3==='flow'&&M.stk>0){M.stk=0;M.bHasteT=0}}
function n3Step(W,dt){
  if(W.n3map!==W.map&&W.n3map&&W.tp&&W.tp.zMeal&&W.map.room&&!W.over){W.zMealT=10;W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-44,s:'밥심 — 피해 +'+12*W.tp.zMeal+'%',c:'#9fe8b4'})}
  if(W.n3map!==W.map||W.n3team!==W.team){W.n3map=W.map;W.n3team=W.team;W.n3act=W.act;W.zHap=W.hap||0;W.zJustT=W.zChantT=W.zPaidT=0;W.shd=[];W.ndl=[];W.dog=null;W.hymnT=0;W.n3shOn=false;W.n3shMi=-1;W.n3px=null;for(const m of W.party){m.trF=null;m.kc=0;m.kcT=0;m.ajT=0;m.chT=0}}
  if(W.over)return;const p=W.pl,M=W.party[W.act],C=M.c;
  {const tp=W.tp||{};if(W.zPaidT>0)W.zPaidT-=dt;if(W.zJustT>0)W.zJustT-=dt;if(W.zChantT>0)W.zChantT-=dt;if(W.zMealT>0)W.zMealT-=dt;
    if(W.n3act!==W.act){W.n3act=W.act;if(tp.zMail){M.bHaste=Math.max(M.bHasteT>0?M.bHaste:0,.15*tp.zMail);M.bHasteT=Math.max(M.bHasteT,4)}}
    const ci=tp.zCollar?W.party.findIndex(m=>m.c.n3==='chill'&&!m.dead):-1;
    for(const f of W.foes){if(f.biteT>0)f.biteT-=dt;if(f.dead)continue;const fz=f.frzT>0;if(fz&&!f.zFz&&ci>=0){W.ev.push({k:'ring',x:f.x,y:f.y-4,r:20,c:'#d8f0ff',t:.3,fill:1});W.ev.push({k:'cut',x:f.x,y:f.y-8,a:-1.57,c:'#ffffff'});hurtFoe(W,f,1.5*tp.zCollar,{mi:ci,src:'sk',echo:1})}f.zFz=fz}   // 동아 「옷깃」: 적이 얼 때마다 얼음 가시
    const h=W.hap||0;if(tp.zStage&&h>W.zHap&&h<100){W.hap=Math.min(100,h+(h-W.zHap)*.15*tp.zStage);if(W.hap>=100)W.ev.push({k:'text',x:p.x,y:p.y-46,s:'합격 준비 완료!',c:'#ffe45a',big:1})}W.zHap=W.hap||0}
  if(W.hymnT>0)W.hymnT-=dt;
  for(const m of W.party){if(m.ajT>0)m.ajT-=dt;if(m.chT>0)m.chT-=dt;if(m.kfT>0)m.kfT-=dt;
    if(m.kcT>0){m.kcT-=dt;if(m.kcT<=0&&m.kc){m.kc=0;m.skCd=Math.max(m.skCd,fmSk(m).cd*((m.bk&&m.bk.cd)||1))}}
    if(m.c.n3==='flow'&&m.stk>0){m.flT=(m.flT||0)-dt;if(m.flT<=0)m.stk=0}
    if(m.c.n3==='needle')m.stk=W.ndl.length}
  if(W.shd.length){for(const s of W.shd)s.T-=dt;W.shd=W.shd.filter(s=>s.T>0)}
  if(W.ndl.length){for(const d of W.ndl)d.T-=dt;W.ndl=W.ndl.filter(d=>d.T>0)}
  W.lnkN=0;for(const f of W.foes){if(f.lnkT>0){f.lnkT-=dt;if(!f.dead&&f.lnkT>0)W.lnkN++}if(f.frost>0){f.frostT-=dt;if(f.frostT<=0)f.frost=0}}
  if(C.n3==='wind'&&W.n3px!=null){const d=hyp(p.x-W.n3px,p.y-W.n3py);if(d<40){M.wd=(M.wd||0)+d;while(M.wd>=70){M.wd-=70;if(M.stk<C.stk.n){M.stk++;if(M.stk===C.stk.n)n3Text(W,'질풍 가득',C.c)}}}}
  W.n3px=p.x;W.n3py=p.y;
  if(C.n3==='chill'&&(W.map.room||W.foes.some(f=>!f.dead&&f.aggro))){W.chTick=(W.chTick||0)+dt;if(W.chTick>=.5){W.chTick-=.5;const r=48*(M.chT>0?2:1);for(const f of foesIn(W,p.x,p.y,r)){f.frost=Math.min(10,(f.frost||0)+1);f.frostT=3;if(f.frost>=10){f.frost=0;W.ev.push({k:'text',x:f.x,y:f.y-32,s:'빙결!',c:'#a0d8ff',big:1});W.ev.push({k:'ring',x:f.x,y:f.y-4,r:26,c:'#d8f0ff',t:.3,fill:1});hurtFoe(W,f,2.4,{mi:W.act,src:'sk',echo:1,frz:1.6})}else hurtFoe(W,f,.3,{mi:W.act,src:'sk',echo:1,slow:.3,slowT:1.2})}}}
  if(C.n3==='peach'&&M.ajT>0&&p.st==='dodge'&&W.n3st!=='dodge'){M.stk=Math.min(C.stk.n+dvn(M,'stkN'),(M.stk||0)+1);W.ev.push({k:'petal',x:p.x,y:p.y,r:60});W.ev.push({k:'ring',x:p.x,y:p.y,r:60,c:C.c,t:.25});      // 서도화: 도화난무 뒤 5초 — 구를 때마다 꽃잎이 터지고 도화가 쌓인다
    for(const f of foesIn(W,p.x,p.y,60))hurtFoe(W,f,1.8,{mi:W.act,src:'sk',echo:1,stag:1})}
  W.n3st=p.st;
  if(C.n3==='far'){M.fanCd=(M.fanCd||0)-dt;if(M.fanCd<=0&&(p.st==='idle'||p.st==='move'||p.st==='atk')&&!p.hide){const nf=foesIn(W,p.x,p.y,26).filter(f=>f.st!=='spawn')[0];                                // 단채운: 적이 코앞까지 오면 부채로 쳐 내고 물러선다(6초마다)
      if(nf){M.fanCd=6;const d=hyp(p.x-nf.x,p.y-nf.y)||1,ax=(p.x-nf.x)/d,ay=(p.y-nf.y)/d;W.ev.push({k:'ring',x:p.x,y:p.y,r:46,c:C.c,t:.25});W.ev.push({k:'text',x:p.x,y:p.y-34,s:'물러서!',c:C.c});
        for(const f of foesIn(W,p.x,p.y,46)){const e=hyp(f.x-p.x,f.y-p.y)||1;hurtFoe(W,f,1.4,{mi:W.act,src:'sk',echo:1,stag:1,kb:40,dx:(f.x-p.x)/e,dy:(f.y-p.y)/e})}
        p.inv=Math.max(p.inv,.25);for(let i=0;i<4;i++)moveEnt(W,p,ax*10,ay*10,5);W.ev.push({k:'dust',x:p.x,y:p.y})}}}
  {const hi=W.party.findIndex(m=>m.c.n3==='herd'&&!m.dead);                                                                            // 추령: 누렁이가 따라다니며 2.2초마다 가까운 적을 문다(추령이 대기 중이어도)
    if(hi<0)W.dog=null;else{const D=W.dog||(W.dog={x:p.x-14,y:p.y+4,cd:1.5,b:0});D.cd-=dt;if(D.b>0)D.b-=dt;else{D.x+=(p.x-14*(p.fx>=0?1:-1)-D.x)*Math.min(1,dt*6);D.y+=(p.y+5-D.y)*Math.min(1,dt*6)}
      if(D.cd<=0){const t=(W.map.room||W.foes.some(f=>!f.dead&&f.aggro))?nearestFoe(W,p.x,p.y,84):null;if(t&&t.st!=='spawn'){D.cd=2.2;D.x=t.x-8;D.y=t.y+2;D.b=.35;W.ev.push({k:'text',x:t.x,y:t.y-30,s:'멍!',c:'#e8c890'});W.ev.push({k:'cut',x:t.x,y:t.y-4,a:W.rng()*6.28,c:'#e8c890'});t.biteT=4;hurtFoe(W,t,.9,{mi:hi,src:'sk',echo:1})}else D.cd=.3}}}
  const sh=p.shield>0;if(sh&&C.n3==='shell')W.n3shMi=W.act;
  if(W.n3shOn&&!sh&&W.n3shMi>=0){const A=W.party[W.n3shMi];if(A&&!A.dead&&A.c.n3==='shell'){W.ev.push({k:'ring',x:p.x,y:p.y,r:72,c:A.c.c,t:.4,fill:1});W.ev.push({k:'shake',v:5});W.ev.push({k:'text',x:p.x,y:p.y-36,s:W.n3brk?'강기 파열!':'강기 방출',c:A.c.c,big:1});
      for(const f of foesIn(W,p.x,p.y,72)){const d=hyp(f.x-p.x,f.y-p.y)||1;hurtFoe(W,f,4.5,{mi:W.n3shMi,src:'sk',echo:1,heavy:1,stag:1,kb:20,dx:(f.x-p.x)/d,dy:(f.y-p.y)/d})}
      if(W.n3brk)A.skCd*=.5}W.n3shMi=-1}
  W.n3shOn=sh;W.n3brk=0}
if(typeof BIO!=='undefined')Object.assign(BIO,{
  seodohwa:['도화검','화산 아래 주막집 딸. 늦게 입문했고 겁이 많아 피하는 것만 잘했는데, 그것이 그대로 검이 되었다. 싸우는 내내 말이 많고, 맞히고 나서 제일 놀라는 것도 본인이다. 대사저 매설화의 외상 장부는 아직도 주막에 남아 있다.'],
  wicheongrang:['천추검','종남 장문의 딸. 규율을 글자 그대로 지키고, 한 번 정한 상대는 끝까지 쫓는다. 흐트러진 모습을 보인 적이 없으나 칭찬을 들으면 귀만 빨개진다. 연소군의 한 점 찌르기를 본받아 한 사람만 찌르는 검을 세웠다.'],
  yusoyo:['면장','무당의 떠돌이 도사. 어디서든 낮잠을 자고, 깨우면 그제야 싸운다. 화내는 법이 없고 급한 것도 없다. 호신강기를 이불처럼 두르고 다니는데, 그 이불을 걷어차는 쪽이 늘 다친다.'],
  bangsohong:['무영각','숭산 아래 표국 집 딸이자 소림 속가 제자. 불의를 보면 말보다 발이 먼저 나간다. 무진 대사가 주먹만 가르쳐서 발차기는 혼자 익혔다. 무릎의 반창고가 떨어질 날이 없다.'],
  myoeum:['범음','아미의 속가 제자로, 절에서 범패를 부른다. 평소에는 목소리가 들리지 않을 만큼 작아 소매로 입을 가리고 말하지만, 싸울 때만은 산이 울린다. 정혜의 독경 소리 곁에서 자랐다.'],
  biyeon:['답설무흔','곤륜의 전령. 편지를 하루도 늦게 전한 적이 없는 것이 자랑이다. 가만히 서 있지를 못하고, 받는 사람이 누구든 웃으며 건넨다. 설연에게 보낸 편지의 답장은 아직 한 통도 받지 못했다.'],
  sodam:['세우검','청성 아래 주막의 숙수 출신. 채 써는 솜씨가 그대로 검이 되었다. 누구든 밥부터 먹이고, 싸움도 밥 식기 전에 끝내려 한다. 말썽꾼 청아가 밥때마다 찾아오는 곳이다.'],
  danchaeun:['천리검','대리 단씨의 후예. 도도하고, 누가 가까이 오는 것을 싫어해 아주 긴 검을 쓴다. 값은 늘 넉넉히 치른다. 화예를 값을 주고 부린 적이 있고, 그 뒤로 화예만은 가까이 와도 내버려 둔다.'],
  gwakdan:['파산추','변방 대장간 딸. 주먹을 망치질하듯 쓴다. 무뚝뚝하지만 남의 무기는 꼭 손봐 준다. 금아의 권갑을 해마다 고쳐 주면서 "그 꼴로 싸웠냐"는 말을 빼먹은 적이 없다.'],
  mukran:['묵영','천마신교 소교주 흑련의 시녀이자 호위. 표정이 없고, 싸움이 끝나면 차부터 끓인다. 그림자 둘을 부리며, 찻물이 식기 전에 일을 끝내는 것을 본분으로 여긴다.'],
  hongra:['혈릉무','혈교의 무희. 잘 웃고 잘 논다. 붉은 비단 띠로 춤추듯 싸우며, 춤이 끝나면 무대에 선 사람이 없다. 성녀 적령 앞에서만은 싸움이 아닌 춤을 춘다.'],
  jeoneunja:['육박','사도련 도박장의 주인. 뭐든 내기로 정하고, 진 빚은 꼭 갚는다. 받을 빚은 더 꼭 받는다. 엽전과 주사위를 암기로 쓰며, 운이 나쁜 날에도 웃음을 잃지 않는다.'],
  donga:['한풍','북해빙궁의 시녀장. 빙궁 사람인데 추위를 탄다. 늘 털옷을 껴입고 훌쩍이면서도 궁주 설리의 옷깃만은 빈틈없이 챙긴다. 본인이 떨수록 주위가 더 얼어붙는다.'],
  churyeong:['타구낭','타령을 부르며 떠도는 개방의 분타주. 길에서 만난 개는 다 제 식구다. 박자를 놓치면 화를 낸다. 봉에 단 방울 소리가 들리면 흩어져 있던 것들이 한데 모인다.'],
  dangsua:['천침','사천당가의 자수 장인. 말수가 적고 손이 빠르다. 식구들의 터지고 탄 옷을 말없이 깁는다. 싸움도 바느질처럼 한다 — 먼저 꽂아 두고, 한 번에 당긴다.']});
