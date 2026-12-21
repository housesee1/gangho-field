/* ───────── 회피 모습 (12/17) ─────────
   사용자: "캐릭터 회피 모션도 있어야 하나?" — 회피는 있었지만 0.2초 흐린 잔상 셋이라 피했는지 몰랐다.
   손맛(거리 · 무적 시간 · 재사용)은 그대로, 보이는 것만:
   · 잔상: 회피하는 동안 0.045초마다 캐릭터 색 실루엣을 남기고 0.32초에 걸쳐 사라진다(W.dgG)
   · 바람결 · 흙먼지: 출발할 때 뒤로 바람 줄기 셋과 먼지
   · 무적 동안 몸이 옅게 반짝인다
   · 간발: 금빛 고리 둘이 퍼지고 금빛 불똥
   · 회피 단추에 재사용 남은 시간이 찬다(#bDodge 아래에서 위로) */
function dgStep(W,dt){const p=W.pl;W.dgG=W.dgG||[];
  if(p.st==='dodge'){p.dgT=(p.dgT||0)-dt;if(p.dgT<=0){p.dgT=.045;W.dgG.push({x:p.x,y:p.y,fx:p.fx,fy:p.fy,t:0,T:.32})}}else p.dgT=0;
  for(const g of W.dgG)g.t+=dt;if(W.dgG.length)W.dgG=W.dgG.filter(g=>g.t<g.T)}
function dgDraw(W,ox,oy){if(!W.dgG||!W.dgG.length)return;const M=W.party[W.act];if(!M)return;const C=M.c,im=IM[C.art];if(!im)return;const key=C.art+'@dg';
  if(!IM[key]&&typeof tintOf==='function')IM[key]=tintOf(im,key,C.c);
  for(const g of W.dgG){const q=1-g.t/g.T;cx.globalAlpha=.8*q;sprite(IM[key]?key:C.art,dirOf(g.fx,g.fy),1,g.x-ox,g.y-oy,IM[key]?null:{flash:1})}cx.globalAlpha=1}
/* 출발 순간(고화질 층): 뒤로 바람 줄기와 먼지 */
function hdDodge(W,e){if(typeof HS==='undefined')return;const c=W.party[W.act].c.c,bx=-e.fx,by=-e.fy,nx=-by,ny=bx;
  for(const s of [-5,0,5]){const x=e.x+nx*s,y=e.y-8+ny*s;HS.push({k:'streak',x,y,x2:x+bx*(24+Math.random()*10),y2:y+by*(24+Math.random()*10),w:1.4,c:s?'#ffffff':c,t:0,T:.22})}
  hSpark(e.x,e.y-2,'#d8c8a0',7,30,90,.3,1.1,60)}
function hdJust(W){if(typeof HS==='undefined')return;const p=W.pl;HS.push({k:'ring',x:p.x,y:p.y-8,r:26,c:'#ffd24a',w:2.4,t:0,T:.35});HS.push({k:'ring',x:p.x,y:p.y-8,r:42,c:'#fff3c0',w:1.4,t:0,T:.45});HS.push({k:'glow',x:p.x,y:p.y-8,r:22,c:'#ffd24a',t:0,T:.3});hSpark(p.x,p.y-8,'#ffd24a',12,80,200,.4,1.4,40)}
/* 회피 단추 재사용 표시 */
/* 12/21 사용자 "회피도 많이 못 쓰게 할까?" → 고른 것: 긴 재사용. 로그라이크에서 0.6초 → 1.5초. 간발에 피하면 남은 재사용이 절반으로 */
const DODGE_CD_RG=1.5;
function dodgeCdOf(W,M){return(W.run&&W.run.rogue?DODGE_CD_RG:.6)*(M&&M.c.pas.k==='dodgeCd'?1-M.c.pas.v:1)}
function dgBtn(W){const b=document.getElementById('bDodge');if(!b||!W)return;const p=W.pl,M=W.party[W.act],mx=dodgeCdOf(W,M),q=p.dodgeCd>0?Math.min(1,p.dodgeCd/mx):0;
  if(q!==b._q){b._q=q;b.style.background=q>0?'linear-gradient(to top,rgba(255,255,255,.08) '+((1-q)*100)+'%,rgba(0,0,0,.45) '+((1-q)*100)+'%)':''}}

/* ───────── 공격 모션 (12/17) ─────────
   사용자: "공격모션도 한번 고민해봐" → 고른 것: 1 내딛고 물러서기 · 2 손끝 번쩍임 · 4 마무리 한 수.
   도트 그림은 걷는 3장뿐이라 그림을 움직여서 만든다(그리기만, 판정·수치는 그대로).
   · 탄 한 묶음(0.06초 안에 나간 탄)마다 W.pl.lg: 0.15초 동안 쏜 쪽으로 5칸 내딛었다 돌아온다. 그동안 몸은 쏜 쪽을 본다
   · 손끝(몸에서 쏜 쪽 9칸)에 무기 따라 번쩍임: 칼·찌르기 = 짧은 칼빛, 부채·보옥 = 둥근 빛, 그 밖 = 반짝
   · 네 번째 묶음마다 마무리: 9칸 크게 내딛고 잔상 셋 + 고리 */
/* 소용돌이(매설화)는 0.07초마다 한 잎씩 나오므로 0.45초에 한 번만 내딛는다 */
const ATK_MO={lg:5,lgF:9,T:.15,TF:.22,every:4};
function atkMotion(W,M,S,a){const p=W.pl;if(!p||W.t-(p.lgLast||-9)<(S&&S.t==='spiral'?.45:.06)){return}p.lgLast=W.t;p.vol=(p.vol||0)+1;const fin=p.vol%ATK_MO.every===0;
  p.lg={t:0,T:fin?ATK_MO.TF:ATK_MO.T,a,fin};W.ev.push({k:'amo',x:p.x,y:p.y,a,fin,w:S&&(S.a||S.v)||'',c:S&&S.c});
  if(fin){W.dgG=W.dgG||[];for(let i=0;i<3;i++)W.dgG.push({x:p.x-Math.cos(a)*i*3,y:p.y-Math.sin(a)*i*3,fx:Math.cos(a),fy:Math.sin(a),t:-i*.03,T:.28})}}
function atkMoStep(W,dt){const p=W.pl;if(p.lg){p.lg.t+=dt;if(p.lg.t>=p.lg.T)p.lg=null}}
/* 그릴 때 몸 밀기 */
function atkMoOff(p){if(!p.lg)return[0,0];const q=p.lg.t/p.lg.T,k=Math.sin(Math.min(1,q*1.6)*Math.PI)*(q<.62?1:Math.max(0,1-(q-.62)/.38)),d=(p.lg.fin?ATK_MO.lgF:ATK_MO.lg)*k;return[Math.cos(p.lg.a)*d,Math.sin(p.lg.a)*d*.8]}
/* 고화질 층: 손끝 번쩍임과 마무리 고리 */
function hdAtkMo(W,e){if(typeof HS==='undefined')return;const c=e.c&&e.c[0]==='#'?e.c:W.party[W.act].c.c,hx=e.x+Math.cos(e.a)*9,hy=e.y-7+Math.sin(e.a)*9,w=e.w;
  if(/blade|thrust|sword|slash|ironfan/.test(w)){HS.push({k:'cut',x:hx,y:hy,a:e.a+1.57,L:e.fin?16:10,w:e.fin?2:1.4,c,t:0,T:.12,grow:1})}
  else if(/orb|fan|palm|gem/.test(w))HS.push({k:'glow',x:hx,y:hy,r:e.fin?12:7,c,t:0,T:.12});
  else hSpark(hx,hy,c,e.fin?6:3,40,110,.16,1,0);
  HS.push({k:'glow',x:hx,y:hy,r:e.fin?7:4,c:'#ffffff',t:0,T:.08});
  if(e.fin){HS.push({k:'ring',x:e.x+Math.cos(e.a)*6,y:e.y-6+Math.sin(e.a)*6,r:18,c,w:1.6,t:0,T:.24});hTheme(W.party[W.act].id,hx,hy,4,30,90,.4,e.a,.9)}}
