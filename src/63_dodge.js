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
function dgBtn(W){const b=document.getElementById('bDodge');if(!b||!W)return;const p=W.pl,M=W.party[W.act],mx=.6*(M&&M.c.pas.k==='dodgeCd'?1-M.c.pas.v:1),q=p.dodgeCd>0?Math.min(1,p.dodgeCd/mx):0;
  if(q!==b._q){b._q=q;b.style.background=q>0?'linear-gradient(to top,rgba(255,255,255,.08) '+((1-q)*100)+'%,rgba(0,0,0,.45) '+((1-q)*100)+'%)':''}}
