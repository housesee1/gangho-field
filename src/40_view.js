/* ───────── 화면: 캔버스 그리기 ─────────
   논리 좌표 1 = 화면 SC 픽셀. 바깥 그림은 2배 크기라 캔버스도 2배로 잡는다(ART). */
const ART=2,IM={},WH={},GROUND={};
let cv,cx,VW=195,VH=400,SC=2,camX=0,camY=0,tick=0,shake=0,redT=0,justT=0,FX=[],cutin=null,ultShow=null,SKS=[],jcut=null;
function loadImages(){return Promise.all(Object.keys(IMG).map(k=>new Promise(res=>{const im=new Image();im.onload=()=>{IM[k]=im;res()};im.onerror=()=>res();im.src=IMG[k]})))}
function white(k){if(WH[k])return WH[k];const im=IM[k],c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);return WH[k]=c}
/* 12/15 사용자: "그래픽이 조잡 · 화면 절반이 비어 있다" → 휴대폰은 기기 화소에 맞춰 캔버스를 잡는다(CK = 논리 1칸당 기기 화소, 정수). 화면 가로가 논리 약 165(타일 10칸쯤)가 되게 → 인물이 예전(210)보다 크게 보인다. PC는 그대로 */
let CK=ART;const MOB_VW=165;
function resize(){const box=cv.parentNode,w=box.clientWidth,h=box.clientHeight,wv=document.body.classList.contains('wv');CK=ART;
  if(wv)SC=clamp(Math.floor(Math.min(w/500,h/290)),2,6);   // PC 화면(12/9): 넓은 방이 거의 다 보이게
  else{const d=clamp(window.devicePixelRatio||1,1,3);const K=Math.max(2,Math.round(w*d/MOB_VW));CK=K;SC=K/d}
  VW=Math.ceil(w/SC);VH=Math.ceil(h/SC);
  if(typeof W!=='undefined'&&W)W.pcView=[VW,VH];cv.width=VW*CK;cv.height=VH*CK;cv.style.width=VW*SC+'px';cv.style.height=VH*SC+'px';cx.setTransform(CK,0,0,CK,0,0);cx.imageSmoothingEnabled=false}
const GROUND_RG=[];   // 로그라이크 방은 판·층·방·문마다 바닥이 다르다(m.gid). 예전에는 방 틀 이름(m.key)으로만 구워 둬서 문 위치가 다른 방이 같은 그림을 썼다 → 문이 벽으로 보였다(12/8 사용자 신고의 원인). 최근 8개만 남긴다
/* 12/9 사용자: "지형이 눈에 잘 들어오게 · 아무것도 안 보이는데 막혀 있고 탄환도 막히고" → 로그라이크 방은 막힌 칸(벽·물)의 테두리를 밝게, 그 아래 바닥에 그림자를 굽는다 */
/* 12/15 사용자: "맵이 조잡" → 로그라이크 방 바닥에 잔손질을 굽는다: 풀 가장자리에 풀잎이 삐죽 나오고, 바닥에 자갈·금·얼룩, 벽 앞면에 돌 쌓은 줄눈 */
function rgDetail(m,c){const g=c.getContext('2d'),W=c.width,H=c.height,id=g.getImageData(0,0,W,H),d=id.data,T=(x,y)=>typeAtTile(m,x>>4,y>>4),sd=(m.gid?String(m.gid).length*7+(m.gid.charCodeAt?m.gid.charCodeAt(0):3):3);
  const px=(x,y,k)=>{if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;d[i]=Math.max(0,Math.min(255,d[i]*k|0));d[i+1]=Math.max(0,Math.min(255,d[i+1]*k|0));d[i+2]=Math.max(0,Math.min(255,d[i+2]*k|0))};
  const rgbAt=(x,y)=>{const i=(y*W+x)*4;return [d[i],d[i+1],d[i+2]]},put=(x,y,c)=>{if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]};
  const isG=(x,y)=>{const t=T(x,y);return t===0||t===1},solid=(x,y)=>{const t=T(x,y);return t===6||t===3};
  for(let y=1;y<H-2;y++)for(let x=1;x<W-1;x++){const h=hash(x,y,sd+91);
    if(isG(x,y)){   // 풀 가장자리: 위쪽이 풀이 아니면 풀잎 두세 가닥이 위로 삐져 나온다
      if(!isG(x,y-1)&&!solid(x,y-1)&&h<.55){const c0=rgbAt(x,y),L=1+(h*7|0)%3;for(let k=1;k<=L;k++)put(x,y-k,[c0[0]*(1+.08*k)|0,c0[1]*(1+.08*k)|0,c0[2]*(1+.05*k)|0])}
      else if(h>.985){put(x,y,[200,230,140]);put(x,y-1,[160,200,110])}   // 풀 속 작은 꽃·이삭
      else if(h<.04)px(x,y,.82)}
    else if(!solid(x,y)){   // 흙·돌 바닥
      if(h<.006){px(x,y,.62);px(x+1,y,.7);px(x,y+1,.75);px(x+1,y-1,1.18)}   // 자갈(그늘 + 빛)
      else if(h>.9993){let cx2=x,cy2=y;for(let k=0;k<4;k++){px(cx2,cy2,.74);cx2+=hash(cx2,cy2,sd)<.5?1:-1;cy2+=1}}   // 금
      else if(h>.992)px(x,y,1.14)}
    else if(T(x,y)===6&&!solid(x,y+1)&&!solid(x,y+2)){}}
  // 벽 앞면(아래가 바닥인 벽 칸의 아래 6줄)에 돌 줄눈
  for(let ty=0;ty<m.h;ty++)for(let tx=0;tx<m.w;tx++){if(typeAtTile(m,tx,ty)!==6||typeAtTile(m,tx,ty+1)===6)continue;const X0=tx*TS,Y0=ty*TS;
    for(let yy=TS-9;yy<TS-1;yy++){const row=(yy-(TS-9))>>2;for(let xx=0;xx<TS;xx++){const x=X0+xx,y=Y0+yy,b=(xx+(row&1?4:0))&7;if(yy===TS-9||((yy-(TS-9))&3)===0||b===0)px(x,y,.7);else if(((yy-(TS-9))&3)===1)px(x,y,1.12)}}}
  // 분위기별 바닥 소품(지나다니는 데 지장 없는 그림): 동굴·능묘 뼈와 돌무더기 · 숲·대숲 낙엽 · 절터·전각·연무장 이끼와 깨진 자리
  const th=m.theme,B=[226,220,200],free=(tx,ty)=>{const t=typeAtTile(m,tx,ty);return t!==6&&t!==3};
  for(let ty=2;ty<m.h-2;ty++)for(let tx=2;tx<m.w-2;tx++){if(!free(tx,ty)||!free(tx+1,ty)||!free(tx,ty+1))continue;const h=hash(tx,ty,sd+57),x=tx*TS+3+((h*97|0)%9),y=ty*TS+4+((h*53|0)%8);
    if(th==='cave'||th==='tomb'){if(h<.05){for(let k=0;k<5;k++){put(x+k,y,B);px(x+k,y+1,.68)}put(x-1,y-1,B);put(x-1,y+1,B);put(x+5,y-1,B);put(x+5,y+1,B)}   // 뼈
      else if(h<.075){for(let yy=0;yy<3;yy++)for(let xx=0;xx<4;xx++)put(x+xx,y+yy,B);put(x+1,y+1,[40,36,44]);put(x+3,y+1,[40,36,44]);put(x+1,y+3,B);put(x+2,y+3,B);for(let xx=0;xx<5;xx++)px(x+xx,y+4,.66)}   // 해골
      else if(h<.13)for(const q of [[0,0],[4,2],[1,4]]){const s0=rgbAt(x+q[0],y+q[1]);for(let yy=0;yy<3;yy++)for(let xx=0;xx<3;xx++)put(x+q[0]+xx,y+q[1]+yy,[s0[0]*.72|0,s0[1]*.72|0,s0[2]*.76|0]);px(x+q[0],y+q[1],1.5);px(x+q[0]+1,y+q[1],1.4);for(let xx=0;xx<4;xx++)px(x+q[0]+xx,y+q[1]+3,.7)}}   // 돌무더기
    else if(th==='forest'||th==='bamboo'){if(h<.22)for(let k=0;k<3;k++){const lx=x+((h*31*(k+1)|0)%9),ly=y+((h*17*(k+2)|0)%8),lc=[[214,150,60],[196,96,48],[226,196,84],[130,170,70]][(h*100*(k+1)|0)%4];put(lx,ly,lc);put(lx+1,ly,lc);px(lx,ly+1,.74);px(lx+1,ly+1,.74)}}   // 낙엽
    else{if(h<.1)for(let k=0;k<9;k++){const lx=x+((h*41*(k+1)|0)%7),ly=y+((h*23*(k+3)|0)%6),c0=rgbAt(lx,ly);put(lx,ly,[c0[0]*.62|0,Math.min(255,c0[1]*.92+14|0),c0[2]*.58|0])}   // 이끼
      else if(h<.16){let cx2=x,cy2=y;for(let k=0;k<7;k++){px(cx2,cy2,.6);px(cx2+1,cy2,1.12);if(hash(cx2,cy2,sd+3)<.5)cx2++;else cy2++}}}}   // 깨진 금
  g.putImageData(id,0,0);return c}
/* 12/15 벽 횃불(그림만, 막지 않는다): 아래가 바닥인 벽 칸에 띄엄띄엄. 분위기 층이 이 자리 둘레를 밝힌다 */
function rgTorches(m){if(m._tor)return m._tor;const a=[],n=(m.gid||'').length;for(let ty=1;ty<m.h-1;ty++)for(let tx=1;tx<m.w-1;tx++){if(typeAtTile(m,tx,ty)!==6)continue;const b=typeAtTile(m,tx,ty+1);if(b===6||b===3)continue;if((tx*5+ty*3+n)%4!==0)continue;if((m.doors||[]).some(d=>Math.abs(d.x+d.w/2-(tx*TS+8))<20&&Math.abs(d.y+d.h/2-(ty*TS+8))<26))continue;a.push({x:tx*TS+8,y:ty*TS+TS-3})}return m._tor=a}
function drawTorches(m,ox,oy){for(const t of rgTorches(m)){const x=Math.round(t.x-ox),y=Math.round(t.y-oy);if(x<-8||y<-12||x>VW+8||y>VH+8)continue;const f=Math.floor(tick*9+t.x)%3;
    cx.fillStyle='#2a2018';cx.fillRect(x-1,y-4,2,5);cx.fillStyle='#5a4630';cx.fillRect(x-2,y-5,4,1);
    cx.fillStyle='#ff7a2a';cx.fillRect(x-2,y-8,4,3);cx.fillRect(x-1,y-10+(f===1?1:0),2,2);cx.fillStyle='#ffd24a';cx.fillRect(x-1,y-8,2,2);if(f!==2)cx.fillRect(x-1+(f?1:0),y-9,1,1);cx.fillStyle='#fff6c8';cx.fillRect(x-1+(f===2?1:0),y-7,1,1)}}
function rgEdges(m,c){const g=c.getContext('2d'),B=(x,y)=>x<0||y<0||x>=m.w||y>=m.h||m.gt[y*m.w+x]===6,Wt=(x,y)=>x>=0&&y>=0&&x<m.w&&y<m.h&&m.gt[y*m.w+x]===3;
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const X=x*TS,Y=y*TS;
    if(B(x,y)){if(m.theme&&RG_WALL[m.theme])continue;const up=!B(x,y-1),dn=!B(x,y+1),lf=!B(x-1,y),rt=!B(x+1,y);if(!(up||dn||lf||rt))continue;
      g.fillStyle='rgba(255,255,255,.07)';g.fillRect(X,Y,TS,TS);   // 막힌 칸 자체를 살짝 밝게
      if(up){g.fillStyle='rgba(255,236,190,.75)';g.fillRect(X,Y,TS,1);g.fillStyle='rgba(255,236,190,.25)';g.fillRect(X,Y+1,TS,1)}
      if(lf){g.fillStyle='rgba(255,236,190,.45)';g.fillRect(X,Y,1,TS)}
      if(rt){g.fillStyle='rgba(255,236,190,.45)';g.fillRect(X+TS-1,Y,1,TS)}
      if(dn){g.fillStyle='rgba(0,0,0,.65)';g.fillRect(X,Y+TS-3,TS,3);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(X,Y+TS,TS,6);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(X,Y+TS+6,TS,3)}   // 앞면 + 바닥에 지는 그림자
      if(rt&&!B(x+1,y)){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(X+TS,Y+2,3,TS)}}
    else if(Wt(x,y)){g.fillStyle='rgba(150,210,255,.55)';if(!Wt(x,y-1))g.fillRect(X,Y,TS,1);if(!Wt(x,y+1))g.fillRect(X,Y+TS-1,TS,1);if(!Wt(x-1,y))g.fillRect(X,Y,1,TS);if(!Wt(x+1,y))g.fillRect(X+TS-1,Y,1,TS)}}
  return c}
function ground(m){const id=m.gid||(m.room?'room_'+m.key:m.id);if(!GROUND[id]){GROUND[id]=[bakeGround(m,0),bakeGround(m,1)];if(m.rgRoom){const G2=GROUND[id];rgDetail(m,G2[0]);rgDress(m,G2[0]);   // 12/16 둘째 장(물결)은 물 칸만 다르다 → 꾸민 첫 장에서 물 아닌 칸을 베껴 온다(꾸미기를 한 번만)
      if(RG_WALL[m.theme]){const g2=G2[1].getContext('2d');for(let ty=0;ty<m.h;ty++)for(let tx=0;tx<m.w;tx++)if(m.gt[ty*m.w+tx]!==3)g2.drawImage(G2[0],tx*TS,ty*TS,TS,TS,tx*TS,ty*TS,TS,TS)}else rgDetail(m,G2[1]);
      G2.forEach(c=>rgEdges(m,c))};if(m.gid){GROUND_RG.push(id);while(GROUND_RG.length>8)delete GROUND[GROUND_RG.shift()]}}return GROUND[id]}
function dirOf(dx,dy){return Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0)}
function sprite(key,dir,fr,x,y,o){const im=o&&o.flash?white(key):IM[key];if(!im)return;const fw=im.width/3,fh=im.height/4;let dw=fw/ART,dh=fh/ART;
  if(o&&o.sq){const k=o.sq;dw*=1+.22*k;dh*=1-.16*k}   // 12/15 맞은 순간 납작하게 눌렸다 돌아온다
  cx.drawImage(im,fr*fw,dir*fh,fw,fh,Math.round(x-dw/2),Math.round(y-dh+3-((o&&o.z)||0)),dw,dh)}
function shadow(x,y,r){cx.fillStyle='rgba(16,20,18,.32)';cx.fillRect(Math.round(x-r),Math.round(y),r*2,3);cx.fillRect(Math.round(x-r+2),Math.round(y-1),r*2-4,5)}
function rgba(hex,a){const n=parseInt(hex.slice(1),16);return `rgba(${n>>16},${(n>>8)&255},${n&255},${a})`}
function disc(x,y,r,col){cx.fillStyle=col;cx.beginPath();cx.arc(x,y,r,0,6.2832);cx.fill()}
function tri(x,y,c){cx.fillStyle='rgba(12,10,16,.9)';cx.beginPath();cx.moveTo(x,y-6);cx.lineTo(x+6,y+4);cx.lineTo(x-6,y+4);cx.fill();cx.fillStyle=c;cx.beginPath();cx.moveTo(x,y-4);cx.lineTo(x+4,y+3);cx.lineTo(x-4,y+3);cx.fill()}
function crescent(R,th,half,col){cx.beginPath();cx.arc(0,0,R,-half,half);cx.arc(-th,0,R,half*.92,-half*.92,true);cx.closePath();cx.fillStyle=col;cx.fill()}
function txt(s,x,y,c,size,font){cx.font=(size||9)+'px '+(font||'G9');cx.textAlign='center';cx.lineWidth=2;cx.strokeStyle='rgba(12,10,16,.9)';cx.strokeText(s,x,y);cx.fillStyle=c;cx.fillText(s,x,y)}

/* 계산부가 쌓은 일을 이펙트로 바꾼다 */
function takeEvents(W){
  for(const e of W.ev){if(typeof sfxEvent==='function')sfxEvent(e);
    if(e.k==='hit'&&!e.small&&typeof hdOn==='function'&&hdOn(W))hdHit(W,e);
    else if((e.k==='cut'||e.k==='swing'||e.k==='ring'||e.k==='petal')&&typeof hdOn==='function'&&hdOn(W)){if(e.k==='cut')hdCut(W,e);else if(e.k==='swing')hdSwing(W,e);else if(e.k==='ring')hdRing(e);else hTheme(W.party[W.act].id,e.x,e.y-8,14,20,90,.8)}
    else if((e.k==='line'||e.k==='arc'||e.k==='swap'||e.k==='die')&&typeof hdOn==='function'&&hdOn(W)){const c=e.c&&e.c[0]==='#'&&e.c.length===7?e.c:'#ffffff';
      if(e.k==='line')HS.push({k:'streak',x:e.x,y:e.y,x2:e.x2,y2:e.y2,w:(e.w||2)*.9,c,t:0,T:.28});else if(e.k==='arc')HS.push({k:'arcw',x:e.x,y:e.y,a:e.a,r:e.r,c,t:0,T:.2});
      else if(e.k==='swap'){HS.push({k:'glow',x:e.x,y:e.y-8,r:34,c,t:0,T:.3});HS.push({k:'ring',x:e.x,y:e.y,r:36,c,w:2,t:0,T:.3});hTheme(W.party[W.act].id,e.x,e.y-8,10,40,140,.6)}
      else{HS.push({k:'glow',x:e.x,y:e.y-6,r:e.boss?70:22,c:'#ffffff',t:0,T:e.boss?.5:.22});HS.push({k:'ring',x:e.x,y:e.y-4,r:e.boss?60:20,c:'#ffffff',w:1.4,t:0,T:.26});for(let i=0;i<(e.boss?12:5)&&HP.length<540;i++){const a=Math.random()*6.2832,v=8+Math.random()*22;HP.push({k:'ms',x:e.x+Math.cos(a)*4,y:e.y-5+Math.sin(a)*3,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6-10,t:0,T:.45+Math.random()*.3,s:6+Math.random()*6,c:'#b8b0a4',g:0})}hSpark(e.x,e.y-6,'#e8ecf4',e.boss?40:9,40,e.boss?300:150,e.boss?.6:.35,1.4,160);if(e.boss){HS.push({k:'ring',x:e.x,y:e.y,r:110,c:'#ffffff',w:4,t:0,T:.6});HS.push({k:'flash',c:'#ffffff',a:.5,t:0,T:.3});shake=8;zoomP=1.5}}}
    else if(e.k==='hit'){FX.push({k:'num',x:e.x+(Math.random()-.5)*8,y:e.y,s:e.n+(e.em>1&&!e.small?'!':''),c:e.small?e.c:e.em<1?'#9aa0aa':e.crit&&e.sb?'#aef0ff':e.crit?'#ffe45a':e.em>1?'#ffb04a':'#fff',T:.55,big:e.crit||(e.em>1&&!e.small),small:e.small});if(!e.small){FX.push({k:'spark',x:e.x,y:e.y+8,c:e.c,T:e.crit?.24:.16,big:e.crit});   // 타격감: 치명타는 큰 불꽃·파편·작은 흔들림
      for(let i=0;i<(e.crit?6:2);i++){const a=Math.random()*6.28,v=30+Math.random()*50;FX.push({k:'bit',x:e.x,y:e.y+6,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,c:i%2?e.c:'#fff',T:.22+Math.random()*.15})}if(e.crit)shake=Math.max(shake,2.5)}}
    else if(e.k==='phit'){FX.push({k:'num',x:e.x,y:e.y,s:'-'+Math.max(1,Math.round(e.n)),c:'#ff6a5a',T:.7,big:1});redT=.25;shake=Math.max(shake,3);if(W.stop!=null)W.stop=Math.max(W.stop,.04)}   // 맞았을 때: 붉은 번쩍임 + 흔들림 + 짧은 멈칫
    else if(e.k==='shake')shake=Math.max(shake,e.v);
    else if(e.k==='text')FX.push({k:'num',x:e.x,y:e.y,s:e.s,c:e.c,T:e.big?1.3:.9,big:e.big,small:e.small,slow:1});
    else if(e.k==='ring')FX.push({k:'ring',x:e.x,y:e.y,r:e.r,c:e.c,T:e.t,fill:e.fill});
    else if(e.k==='die'){for(let i=0;i<(e.boss?26:8);i++){const a=Math.random()*6.28,v=20+Math.random()*(e.boss?90:50);FX.push({k:'bit',x:e.x,y:e.y-6,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,c:i%2?'#fff':'#c8ccd4',T:.35+Math.random()*.3})}if(e.boss){shake=8;FX.push({k:'ring',x:e.x,y:e.y,r:90,c:'#fff',T:.6})}}
    else if(e.k==='combo'){FX.push({k:'num',x:e.x,y:e.y,s:e.s,c:e.c,T:1.1,big:1,huge:1,slow:1});FX.push({k:'ring',x:e.x,y:e.y+20,r:30,c:e.c,T:.35})}
    else if(e.k==='ghost')FX.push({k:'ghost',x:e.x,y:e.y,art:e.art,T:e.T+.15});
    else if(e.k==='cut')FX.push({k:'cut',x:e.x,y:e.y,a:e.a,c:e.c,T:.2});
    else if(e.k==='line')FX.push({k:'line',x:e.x,y:e.y,x2:e.x2,y2:e.y2,c:e.c,w:e.w,T:.25});
    else if(e.k==='arc')FX.push({k:'arc',x:e.x,y:e.y,a:e.a,r:e.r,w:e.w,c:e.c,T:.18});
    else if(e.k==='swing')FX.push({k:'swing',fx:e.fx,a:e.a,c:e.c,fin:e.fin,T:.14});
    else if(e.k==='puff')FX.push({k:'ring',x:e.x,y:e.y,r:5,c:e.c||'#fff',T:.15});
    else if(e.k==='dust')for(let i=0;i<4;i++)FX.push({k:'bit',x:e.x+(Math.random()-.5)*8,y:e.y,vx:(Math.random()-.5)*30,vy:-10-Math.random()*14,c:'#d8d0b8',T:.3});
    else if(e.k==='petal')for(let i=0;i<10;i++){const a=Math.random()*6.28,r=Math.random()*e.r;FX.push({k:'bit',x:e.x+Math.cos(a)*r,y:e.y+Math.sin(a)*r-8,vx:20+Math.random()*20,vy:10+Math.random()*20,c:i%3?'#f6a8c4':'#fde4ec',T:.5})}
    else if(e.k==='swap')FX.push({k:'pillar',x:e.x,y:e.y,c:e.c,T:.3});
    else if(e.k==='just'){justT=.4;if(typeof hdJust==='function'&&hdOn(W))hdJust(W)}
    else if(e.k==='dodge'){if(typeof hdDodge==='function'&&hdOn(W))hdDodge(W,e)}
    else if(e.k==='amo'){if(typeof hdAtkMo==='function'&&hdOn(W))hdAtkMo(W,e)}
    else if(e.k==='cutin')cutin={mi:e.mi,t:0};
    else if(e.k==='skfx'){if(typeof hdOn==='function'&&hdOn(W))hdSkStart(W,e);const fx=SKFX[e.id];if(fx)SKS.push({fx,t:0,T:fx.T+(e.s2?.15:0),x0:e.x,y0:e.y,ax:e.ax||0,ay:(e.ax||e.ay)?e.ay:1,s2:e.s2,mk:e.mk,on:e.on,sd:Math.floor(Math.random()*900),done:{}})}
    else if(e.k==='ultfx'){const fx=ULTFX[e.id]||liteFx(e.id);if(fx)ultShow={id:e.id,fx,t:0,dur:e.dur,T:e.dur+fx.tail,sd:Math.floor(Math.random()*900),done:{},ax:W.pl.fx||0,ay:(W.pl.fx||W.pl.fy)?W.pl.fy:1,hd:typeof hdOn==='function'&&hdOn(W)}}
    else if(e.k==='geuk'){shake=Math.max(shake,8);if(typeof hdOn==='function'&&hdOn(W)){HS.push({k:'glow',x:e.x,y:e.y-6,r:150,c:'#ffe45a',t:0,T:.6});HS.push({k:'glow',x:e.x,y:e.y-6,r:80,c:'#ffffff',t:0,T:.4});HS.push({k:'ring',x:e.x,y:e.y,r:140,c:'#ffe45a',w:5,t:0,T:.55});HS.push({k:'ring',x:e.x,y:e.y,r:100,c:e.c,w:3,t:0,T:.45});HS.push({k:'flash',c:'#fff6d0',a:.6,t:0,T:.3});for(let i=0;i<6;i++)HS.push({k:'cut',x:e.x,y:e.y-6,a:i*.5236,L:120,w:3,c:'#ffe45a',t:0,T:.4,grow:1});hSpark(e.x,e.y-6,'#ffe45a',40,140,420,.6,2,40);zoomP=2}else{FX.push({k:'ring',x:e.x,y:e.y,r:125,c:'#ffe45a',T:.5});FX.push({k:'ring',x:e.x,y:e.y,r:90,c:'#fff',T:.4})}}
    else if(e.k==='joint'){jcut={a:e.a,b:e.b,c:e.c,n:e.n,bn:e.bn,t:0};ultShow={id:e.b,fx:jointFx(e.a,e.b,e.c),t:0,dur:e.dur,T:e.dur+.5,sd:Math.floor(Math.random()*900),done:{},ax:0,ay:-1,hd:typeof hdOn==='function'&&hdOn(W)}}
    else if(e.k==='map'){FX=[];SKS=[];ultShow=null;jcut=null;camX=camY=1e9;if(typeof onMap==='function')onMap(W)}
    else if(typeof onEvent==='function')onEvent(W,e)}
  W.ev.length=0}

/* ───── ★5 궁극기 전용 연출 (그림만 — 피해·범위는 30_world.js가 그대로 계산한다) ─────
   under: 땅 위·인물 아래에 그린다(어둡게 깔기, 바닥 무늬) · over: 인물 위에 그린다 · tail: 기술이 끝난 뒤 남는 시간(초)
   u.t 지난 시간 · u.dur 기술 길이 · u.sd 판마다 다른 씨앗 · u.done 한 번만 할 일 표시 */
const ease=x=>1-(1-x)*(1-x),uh=(u,i,j)=>hash(i+u.sd,j,77);
let ultDimOff=false;
function ultDim(u,c,x,y){const a=Math.min(1,u.t/.15)*Math.min(1,(u.T-u.t)/.3);if(ultDimOff)return a;cx.fillStyle='rgba(6,6,12,'+.52*a+')';cx.fillRect(0,0,VW,VH);
  const g=cx.createRadialGradient(x,y-6,4,x,y-6,150);g.addColorStop(0,rgba(c,.4*a));g.addColorStop(1,rgba(c,0));cx.fillStyle=g;cx.fillRect(0,0,VW,VH);return a}
function ultOnce(u,k,at,f){if(u.t>=at&&!u.done[k]){u.done[k]=1;f()}}
function ultFlash(u,at,len,c,amt){if(u.t>=at&&u.t<at+len){cx.fillStyle=rgba(c,amt*(1-(u.t-at)/len));cx.fillRect(0,0,VW,VH)}}
const ULTFX={
 /* 매설화 「이십사수매화검」: 발밑에 큰 매화가 피고, 검광 스물네 줄이 차례로 화면을 가르고, 꽃잎이 소용돌이친다 */
 maeseolhwa:{tail:.6,
  under(u,x,y){const a=ultDim(u,'#f29ab8',x,y),k=ease(Math.min(1,u.t/.4)),R=100*k;cx.save();cx.translate(x,y+2);cx.scale(1,.55);cx.rotate(u.t*.9);
    for(let i=0;i<5;i++){cx.rotate(1.2566);cx.beginPath();cx.ellipse(0,-R*.56,R*.34,R*.5,0,0,6.2832);cx.fillStyle=rgba('#f6a8c4',.3*a);cx.fill();cx.strokeStyle=rgba('#ffe4ee',.75*a);cx.lineWidth=1.5;cx.stroke()}
    cx.beginPath();cx.arc(0,0,R*.2,0,6.2832);cx.fillStyle=rgba('#fff3c0',.6*a);cx.fill();for(let i=0;i<10;i++){const an=i*.628;cx.strokeStyle=rgba('#fff3c0',.7*a);cx.lineWidth=1;cx.beginPath();cx.moveTo(Math.cos(an)*R*.2,Math.sin(an)*R*.2);cx.lineTo(Math.cos(an)*R*.36,Math.sin(an)*R*.36);cx.stroke()}cx.restore()},
  over(u,x,y){const d=u.dur,N=24;
    for(let i=0;i<N;i++){const ts=.1+i*(d-.4)/N,lt=u.t-ts;if(lt<0||lt>.26)continue;const q=lt/.26,an=uh(u,i,1)*3.1416,cxx=x+(uh(u,i,2)-.5)*70,cyy=y-8+(uh(u,i,3)-.5)*56,L=95*Math.min(1,q*5),c=Math.cos(an),s2=Math.sin(an);
      cx.lineCap='round';cx.strokeStyle=rgba('#f6a8c4',.55*(1-q));cx.lineWidth=7*(1-q)+1;cx.beginPath();cx.moveTo(cxx-c*L,cyy-s2*L);cx.lineTo(cxx+c*L,cyy+s2*L);cx.stroke();cx.strokeStyle=rgba('#ffffff',1-q);cx.lineWidth=2.4*(1-q)+.6;cx.stroke();cx.lineCap='butt';
      if(q<.5){cx.fillStyle=rgba('#fff',.9*(1-q*2));for(let j=0;j<5;j++){const a2=j*1.2566+an;cx.beginPath();cx.ellipse(cxx+Math.cos(a2)*4,cyy+Math.sin(a2)*4,3,1.6,a2,0,6.2832);cx.fill()}}}
    for(let i=0;i<80;i++){const ts=uh(u,i,4)*(d-.1),lt=u.t-ts;if(lt<0||lt>1.1)continue;const q=lt/1.1,an=uh(u,i,5)*6.2832+lt*(2.2+uh(u,i,6)*2),r=12+lt*(70+uh(u,i,7)*90),px=x+Math.cos(an)*r,py=y-8+Math.sin(an)*r*.7-lt*10;
      cx.save();cx.translate(px,py);cx.rotate(an*2+lt*6);cx.fillStyle=rgba(i%3?'#f6a8c4':'#fde4ec',(1-q)*.95);cx.beginPath();cx.ellipse(0,0,2.6,1.3,0,0,6.2832);cx.fill();cx.restore()}
    const fin=d-.12;ultOnce(u,'fin',fin,()=>{shake=Math.max(shake,7)});ultFlash(u,fin,.3,'#ffe4ee',.75);
    if(u.t>=fin){const q=Math.min(1,(u.t-fin)/.45);cx.strokeStyle=rgba('#ffffff',1-q);cx.lineWidth=4*(1-q)+1;cx.beginPath();cx.ellipse(x,y,140*ease(q),80*ease(q),0,0,6.2832);cx.stroke()}}},
 /* 흑련 「천마강림」: 땅이 갈라지고 보랏빛 불기둥이 솟으며, 뒤에 천마의 그림자가 눈을 뜬다. 벼락이 떨어지고 마기가 터진다 */
 heukryeon:{tail:1.0,
  under(u,x,y){const a=ultDim(u,'#8a3be0',x,y),k=ease(Math.min(1,u.t/.32));cx.save();cx.translate(x,y+2);cx.scale(1,.6);
    cx.beginPath();cx.arc(0,0,26+30*k,0,6.2832);cx.fillStyle=rgba('#12061e',.7*a);cx.fill();
    for(let i=0;i<11;i++){const an=i*.571+uh(u,i,1)*.3,L=(70+uh(u,i,2)*70)*k;let px=0,py=0;cx.beginPath();cx.moveTo(0,0);for(let j=1;j<=6;j++){const r=L*j/6,w=(uh(u,i*7+j,3)-.5)*.5;px=Math.cos(an+w)*r;py=Math.sin(an+w)*r;cx.lineTo(px,py)}
      cx.strokeStyle=rgba('#b46be0',.85*a);cx.lineWidth=3;cx.stroke();cx.strokeStyle=rgba('#f0d8ff',.9*a);cx.lineWidth=1;cx.stroke()}cx.restore()},
  over(u,x,y){const t=u.t,a=Math.min(1,t/.15)*Math.min(1,(u.T-t)/.35),hit=.32;
    // 천마의 그림자
    {const k=Math.max(0,Math.min(1,(t-.18)/.35))*Math.min(1,(u.T-t)/.4),by=y-58-k*10;cx.save();cx.globalAlpha=.62*k;cx.fillStyle='#0c0416';
      cx.beginPath();cx.ellipse(x,by,50,62,0,0,6.2832);cx.fill();cx.beginPath();cx.ellipse(x,by+56,74,40,0,0,6.2832);cx.fill();
      for(const sg of [-1,1]){cx.beginPath();cx.moveTo(x+sg*22,by-48);cx.quadraticCurveTo(x+sg*58,by-80,x+sg*40,by-112);cx.quadraticCurveTo(x+sg*36,by-76,x+sg*8,by-56);cx.fill()}
      cx.globalAlpha=k*(.75+.25*Math.sin(t*22));for(const sg of [-1,1]){cx.fillStyle='#ff5ad0';cx.beginPath();cx.moveTo(x+sg*8,by-14);cx.lineTo(x+sg*30,by-24);cx.lineTo(x+sg*26,by-12);cx.fill();disc(x+sg*20,by-17,9,rgba('#ff5ad0',.25))}cx.restore()}
    // 불기둥
    {const H=130*ease(Math.min(1,t/.28))*Math.min(1,(u.T-t)/.3);for(const [col,bw,ph] of [['#3a1060',26,0],['#8a3be0',17,1.7],['#e8c0ff',8,3.1]]){cx.beginPath();cx.moveTo(x-bw,y+2);
        for(let yy=0;yy<=H;yy+=6){const w=bw*Math.pow(1-yy/(H+1),.6)*(1+.28*Math.sin(yy*.16-t*16+ph));cx.lineTo(x-w+Math.sin(yy*.09+t*9+ph)*3,y+2-yy)}
        for(let yy=H;yy>=0;yy-=6){const w=bw*Math.pow(1-yy/(H+1),.6)*(1+.28*Math.sin(yy*.16-t*16+ph+2));cx.lineTo(x+w+Math.sin(yy*.09+t*9+ph)*3,y+2-yy)}cx.closePath();cx.fillStyle=rgba(col,.8*a);cx.fill()}}
    // 벼락
    for(let b=0;b<9;b++){const ts=.12+b*.1,lt=t-ts;if(lt<0||lt>.14)continue;const bx=x+(uh(u,b,5)-.5)*170,gy=y-10+(uh(u,b,6)-.5)*90;let px=bx+(uh(u,b,7)-.5)*40,py=-4;cx.beginPath();cx.moveTo(px,py);for(let j=1;j<=7;j++){px=bx+(uh(u,b*9+j,8)-.5)*26*(1-j/7);py=-4+(gy+4)*j/7;cx.lineTo(px,py)}
      cx.strokeStyle=rgba('#b46be0',.9*(1-lt/.14));cx.lineWidth=4;cx.stroke();cx.strokeStyle=rgba('#ffffff',1-lt/.14);cx.lineWidth=1.4;cx.stroke();disc(px,py,10*(1-lt/.14),rgba('#e8c0ff',.6))}
    // 마기 폭발
    ultOnce(u,'hit',hit,()=>{shake=Math.max(shake,8)});ultFlash(u,hit,.28,'#c890ff',.7);
    if(t>=hit){const q=Math.min(1,(t-hit)/.5);for(const [m2,c2] of [[1,'#ffffff'],[.8,'#b46be0'],[.6,'#5a1a90']]){cx.strokeStyle=rgba(c2,(1-q)*.9);cx.lineWidth=(6*(1-q)+1)*m2;cx.beginPath();cx.ellipse(x,y,150*ease(q)*m2,92*ease(q)*m2,0,0,6.2832);cx.stroke()}}
    for(let i=0;i<46;i++){const ts=uh(u,i,9)*(u.T-.5),lt=t-ts;if(lt<0||lt>.9)continue;const q=lt/.9,px=x+(uh(u,i,10)-.5)*150+Math.sin(lt*6+i)*5,py=y+10-lt*(60+uh(u,i,11)*70);cx.fillStyle=rgba(i%3?'#b46be0':'#f0d8ff',1-q);cx.fillRect(Math.round(px),Math.round(py),2,2+(i%2))}}},
 /* 설리 「빙천설지」: 바닥이 얼어붙고 얼음 기둥이 잇달아 솟는다. 머리 위에 눈꽃 문양이 돌고, 마지막에 기둥이 한꺼번에 깨진다 */
 ice5:{tail:1.1,
  under(u,x,y){const a=ultDim(u,'#a0d8ff',x,y),k=ease(Math.min(1,u.t/.38)),R=128*k;cx.save();cx.translate(x,y+2);cx.scale(1,.6);
    cx.beginPath();for(let i=0;i<=18;i++){const an=i/18*6.2832,r=R*(.86+uh(u,i%18,1)*.2);i?cx.lineTo(Math.cos(an)*r,Math.sin(an)*r):cx.moveTo(Math.cos(an)*r,Math.sin(an)*r)}cx.closePath();cx.fillStyle=rgba('#bfe6ff',.3*a);cx.fill();cx.strokeStyle=rgba('#ffffff',.75*a);cx.lineWidth=1.5;cx.stroke();
    for(let i=0;i<9;i++){const an=i*.698+uh(u,i,2);cx.strokeStyle=rgba('#ffffff',.4*a);cx.lineWidth=1;cx.beginPath();cx.moveTo(0,0);const r1=R*.5,r2=R*(.8+uh(u,i,3)*.15);cx.lineTo(Math.cos(an)*r1,Math.sin(an)*r1);cx.lineTo(Math.cos(an+.25)*r2,Math.sin(an+.25)*r2);cx.moveTo(Math.cos(an)*r1,Math.sin(an)*r1);cx.lineTo(Math.cos(an-.3)*r2*.9,Math.sin(an-.3)*r2*.9);cx.stroke()}cx.restore();
    for(let i=0;i<16;i++){const an=uh(u,i,4)*6.2832,r=uh(u,i,5)*R,tw=Math.sin(u.t*9+i*2)*.5+.5;cx.fillStyle=rgba('#ffffff',tw*a);cx.fillRect(Math.round(x+Math.cos(an)*r),Math.round(y+2+Math.sin(an)*r*.6),1,1)}},
  over(u,x,y){const t=u.t,a=Math.min(1,t/.15)*Math.min(1,(u.T-t)/.3),brk=u.T-.5;
    // 눈꽃 문양
    {const k=ease(Math.min(1,t/.3))*Math.min(1,(u.T-t)/.3),R=40*k;cx.save();cx.translate(x,y-62);cx.rotate(t*1.4);cx.strokeStyle=rgba('#ffffff',.9*k);cx.lineWidth=1.5;
      for(let i=0;i<6;i++){cx.rotate(1.0472);cx.beginPath();cx.moveTo(0,0);cx.lineTo(0,-R);for(const f of [.45,.72]){cx.moveTo(0,-R*f);cx.lineTo(-R*.2,-R*(f+.16));cx.moveTo(0,-R*f);cx.lineTo(R*.2,-R*(f+.16))}cx.stroke()}
      cx.beginPath();cx.arc(0,0,R*1.12,0,6.2832);cx.strokeStyle=rgba('#a0d8ff',.7*k);cx.stroke();cx.restore();disc(x,y-62,R*1.2,rgba('#a0d8ff',.12*k))}
    // 얼음 기둥
    const P=[];for(let i=0;i<18;i++){const ring=i<7?0:1,n=ring?11:7,an=(ring?i-7:i)/n*6.2832+ring*.3+uh(u,i,6)*.3,r=(ring?92:44)+uh(u,i,7)*12;P.push({i,x:x+Math.cos(an)*r,y:y+2+Math.sin(an)*r*.6,ts:.14+i*.03,h:26+uh(u,i,8)*34+(ring?0:14),w:6+uh(u,i,9)*5,lean:(uh(u,i,10)-.5)*.5})}
    P.sort((p1,p2)=>p1.y-p2.y);
    for(const c of P){const lt=t-c.ts;if(lt<0)continue;if(t<brk){const g=ease(Math.min(1,lt/.12)),h=c.h*g,tx=c.x+c.lean*h,ty=c.y-h;
        cx.beginPath();cx.moveTo(c.x-c.w,c.y);cx.lineTo(c.x-c.w*.55,c.y-h*.72);cx.lineTo(tx,ty);cx.lineTo(c.x+c.w*.6,c.y-h*.66);cx.lineTo(c.x+c.w,c.y);cx.closePath();cx.fillStyle=rgba('#7fc4f0',.92*a);cx.fill();
        cx.beginPath();cx.moveTo(c.x-c.w*.2,c.y);cx.lineTo(c.x-c.w*.55,c.y-h*.72);cx.lineTo(tx,ty);cx.closePath();cx.fillStyle=rgba('#eaf8ff',.95*a);cx.fill();
        cx.strokeStyle=rgba('#ffffff',a);cx.lineWidth=1;cx.beginPath();cx.moveTo(c.x-c.w,c.y);cx.lineTo(c.x-c.w*.55,c.y-h*.72);cx.lineTo(tx,ty);cx.stroke();if(lt<.12)disc(c.x,c.y,c.w*2*(1-lt/.12),rgba('#ffffff',.5))}
      else{const q=Math.min(1,(t-brk)/.5);for(let j=0;j<6;j++){const an=uh(u,c.i*6+j,11)*6.2832,v=30+uh(u,c.i*6+j,12)*70,sx=c.x+Math.cos(an)*v*q,sy=c.y-c.h*(j/6)+Math.sin(an)*v*q*.6+q*q*40;cx.save();cx.translate(sx,sy);cx.rotate(an+q*5);cx.fillStyle=rgba(j%2?'#eaf8ff':'#7fc4f0',1-q);cx.beginPath();cx.moveTo(0,-4);cx.lineTo(3,2);cx.lineTo(-3,2);cx.fill();cx.restore()}}}
    // 눈보라
    for(let i=0;i<34;i++){const sp=180+uh(u,i,13)*160,px=((uh(u,i,14)*VW*1.4+t*sp)%(VW*1.4))-VW*.2,py=((uh(u,i,15)*VH+t*sp*.45)%VH);cx.strokeStyle=rgba('#ffffff',.5*a);cx.lineWidth=1;cx.beginPath();cx.moveTo(px,py);cx.lineTo(px-9,py-4);cx.stroke()}
    ultOnce(u,'hit',.3,()=>{shake=Math.max(shake,6)});ultFlash(u,.3,.25,'#dff2ff',.6);ultOnce(u,'brk',brk,()=>{shake=Math.max(shake,5)});ultFlash(u,brk,.22,'#ffffff',.55)}}};

/* ── 나머지 ★5 열두 명의 궁극기 연출. u.ax·u.ay = 쓸 때 보던 방향 ── */
function uStar(x,y,r,c){cx.fillStyle=c;cx.beginPath();for(let i=0;i<8;i++){const a=i*.7854,rr=i%2?r*.3:r;cx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}cx.fill()}
function uWave(u,at,len,x,y,R,c,w){if(u.t<at||u.t>at+len)return;const q=(u.t-at)/len;cx.strokeStyle=rgba(c,1-q);cx.lineWidth=(w||4)*(1-q)+1;cx.beginPath();cx.ellipse(x,y,R*ease(q),R*.6*ease(q),0,0,6.2832);cx.stroke()}
function uBlade(x,y,a,L,w,c,al){cx.save();cx.translate(x,y);cx.rotate(a);for(const [k,col,m] of [[1,c,.55],[.45,'#ffffff',1]]){cx.beginPath();cx.moveTo(0,-w*k/2);cx.lineTo(L*.82,-w*k/2);cx.lineTo(L,0);cx.lineTo(L*.82,w*k/2);cx.lineTo(0,w*k/2);cx.closePath();cx.fillStyle=rgba(col,al*m);cx.fill()}cx.restore()}
function uRays(x,y,n,r0,r1,c,al,rot,wd){cx.save();cx.translate(x,y);cx.rotate(rot);cx.fillStyle=rgba(c,al);for(let i=0;i<n;i++){cx.rotate(6.2832/n);cx.beginPath();cx.moveTo(r0,-(wd||2));cx.lineTo(r1,0);cx.lineTo(r0,wd||2);cx.fill()}cx.restore()}
function uDragon(pts,c1,c2,al){for(let i=pts.length-1;i>=0;i--){const q=i/pts.length,r=(i?9:12)*(1-q*.75);disc(pts[i][0],pts[i][1],r+1.5,rgba(c2,al*.5));disc(pts[i][0],pts[i][1],r,rgba(i%2?c1:'#ffffff',al))}
  if(pts.length>1){const h=pts[0],n=pts[1],a=Math.atan2(h[1]-n[1],h[0]-n[0]);cx.save();cx.translate(h[0],h[1]);cx.rotate(a);cx.fillStyle=rgba(c1,al);cx.beginPath();cx.moveTo(8,-7);cx.lineTo(24,-2);cx.lineTo(8,1);cx.fill();cx.beginPath();cx.moveTo(8,7);cx.lineTo(21,5);cx.lineTo(8,2);cx.fill();
    cx.strokeStyle=rgba('#ffffff',al);cx.lineWidth=1.5;for(const sg of [-1,1]){cx.beginPath();cx.moveTo(-2,sg*8);cx.quadraticCurveTo(-14,sg*16,-22,sg*11);cx.stroke()}cx.fillStyle=rgba('#1a1420',al);cx.fillRect(3,-6,3,2);cx.fillRect(3,4,3,2);cx.restore()}}
function uUp(u,x,y,n,c1,c2,spread,life,from,to){for(let i=0;i<n;i++){const ts=from+uh(u,i,31)*(to-from),lt=u.t-ts;if(lt<0||lt>life)continue;const q=lt/life,px=x+(uh(u,i,32)-.5)*spread+Math.sin(lt*6+i)*4,py=y+8-lt*(50+uh(u,i,33)*70);cx.fillStyle=rgba(i%3?c1:c2,1-q);cx.fillRect(Math.round(px),Math.round(py),2,2+(i%2))}}
function uGround(x,y,f){cx.save();cx.translate(x,y+2);cx.scale(1,.6);f();cx.restore()}
Object.assign(ULTFX,{
 /* 연소군 「천하삼십육검 · 진」: 별이 뜨고 북두칠성이 걸린다. 거대한 검광이 네 번, 마지막은 더 크게 */
 jong5:{tail:.6,
  under(u,x,y){const a=ultDim(u,'#7fb0e8',x,y);for(let i=0;i<46;i++){const tw=.5+.5*Math.sin(u.t*8+i*1.7);cx.fillStyle=rgba('#ffffff',tw*a*.9);const s2=uh(u,i,2)<.2?2:1;cx.fillRect(Math.round(uh(u,i,1)*VW),Math.round(uh(u,i,3)*VH*.8),s2,s2)}
    const D=[[-52,-96],[-34,-104],[-16,-98],[0,-88],[8,-72],[30,-68],[36,-84]],k=Math.min(1,u.t/.5);cx.strokeStyle=rgba('#bcd8ff',.7*a);cx.lineWidth=1;cx.beginPath();for(let i=0;i<D.length*k;i++){i?cx.lineTo(x+D[i][0],y+D[i][1]):cx.moveTo(x+D[i][0],y+D[i][1])}cx.stroke();for(let i=0;i<D.length*k;i++)uStar(x+D[i][0],y+D[i][1],5+Math.sin(u.t*10+i)*1.2,rgba('#ffffff',a))},
  over(u,x,y){const A=Math.atan2(u.ay,u.ax),T=[.15,.38,.61,.9];T.forEach((tb,i)=>{const lt=u.t-tb,last=i===3;if(lt<0||lt>.34)return;const q=lt/.34,L=(last?200:150)*Math.min(1,q*4),w=(last?30:20)*(1-q*.8),off=last?0:(i-1)*.16;
      uBlade(x,y-8,A+off,L,w,'#7fb0e8',1-q);const tx=x+Math.cos(A+off)*L,ty=y-8+Math.sin(A+off)*L;uStar(tx,ty,(last?16:10)*(1-q),rgba('#ffffff',1-q));
      for(let j=0;j<10;j++){const f=uh(u,i*10+j,4),sx=x+Math.cos(A+off)*L*f+(uh(u,i*10+j,5)-.5)*22,sy=y-8+Math.sin(A+off)*L*f+(uh(u,i*10+j,6)-.5)*22;uStar(sx,sy,3.5*(1-q),rgba('#dcecff',1-q))}});
    ultOnce(u,'s1',.15,()=>{shake=Math.max(shake,3)});ultOnce(u,'s2',.38,()=>{shake=Math.max(shake,3)});ultOnce(u,'s3',.61,()=>{shake=Math.max(shake,3)});ultOnce(u,'s4',.9,()=>{shake=Math.max(shake,8)});ultFlash(u,.9,.28,'#dcecff',.7);uWave(u,.9,.45,x,y,140,'#ffffff',5)}},
 /* 운소 「태극혜검」: 발밑에 큰 태극이 돌고, 검 여덟 자루가 원을 그리며 조여들다 한꺼번에 터진다. 끝나면 보호막 */
 wudang5:{tail:.9,
  under(u,x,y){const a=ultDim(u,'#b8d8f0',x,y),R=88*ease(Math.min(1,u.t/.3));uGround(x,y,()=>{cx.rotate(u.t*(2+u.t*4));cx.beginPath();cx.arc(0,0,R,0,6.2832);cx.fillStyle=rgba('#f4f8ff',.42*a);cx.fill();
      cx.beginPath();cx.arc(0,0,R,-1.5708,1.5708);cx.arc(0,R/2,R/2,1.5708,-1.5708,true);cx.arc(0,-R/2,R/2,1.5708,-1.5708);cx.fillStyle=rgba('#141a24',.6*a);cx.fill();
      cx.beginPath();cx.arc(0,-R/2,R*.13,0,6.2832);cx.fillStyle=rgba('#f4f8ff',.8*a);cx.fill();cx.beginPath();cx.arc(0,R/2,R*.13,0,6.2832);cx.fillStyle=rgba('#141a24',.8*a);cx.fill();cx.strokeStyle=rgba('#ffffff',.8*a);cx.lineWidth=2;cx.beginPath();cx.arc(0,0,R,0,6.2832);cx.stroke()})},
  over(u,x,y){const t=u.t,hit=.5;
    for(let i=0;i<26;i++){const lt=(t*1.6+uh(u,i,1))%1;if(t>hit)break;const an=uh(u,i,2)*6.2832,r=150*(1-lt)+18;cx.strokeStyle=rgba('#ffffff',.5*lt);cx.lineWidth=1;cx.beginPath();cx.moveTo(x+Math.cos(an)*r,y-6+Math.sin(an)*r*.7);cx.lineTo(x+Math.cos(an)*(r+16),y-6+Math.sin(an)*(r+16)*.7);cx.stroke()}
    for(let i=0;i<8;i++){const out=t>hit?(t-hit)*520:0,r=(t<hit?70-44*ease(t/hit):26)+out,an=i*.7854+t*(3+t*5),sx=x+Math.cos(an)*r,sy=y-8+Math.sin(an)*r*.7,al=t>hit?Math.max(0,1-(t-hit)/.3):Math.min(1,t/.15),da=t>hit?an:an+3.1416;
      uBlade(sx,sy,da,20,5,'#b8d8f0',al)}
    ultOnce(u,'hit',hit,()=>{shake=Math.max(shake,7)});ultFlash(u,hit,.26,'#ffffff',.75);uWave(u,hit,.45,x,y,130,'#ffffff',5);uWave(u,hit+.06,.45,x,y,100,'#b8d8f0',3);
    if(t>hit+.1){const al=Math.min(1,(t-hit-.1)/.2)*Math.min(1,(u.T-t)/.3);cx.strokeStyle=rgba('#dff0ff',.8*al);cx.lineWidth=1.5;cx.beginPath();cx.arc(x,y-8,17+Math.sin(t*9),0,6.2832);cx.stroke();disc(x,y-8,17,rgba('#b8d8f0',.16*al));for(let i=0;i<3;i++){cx.beginPath();cx.arc(x,y-8,17,t*5+i*2.1,t*5+i*2.1+.8);cx.strokeStyle=rgba('#ffffff',al);cx.stroke()}}}},
 /* 무진 대사 「나한복마」: 금빛 법륜이 돌고 뒤에 큰 부처의 모습이 떠오른다. 금빛 주먹이 잇달아 떨어진다 */
 shaolin5:{tail:.6,
  under(u,x,y){const a=ultDim(u,'#f0a040',x,y),R=92*ease(Math.min(1,u.t/.3));uGround(x,y,()=>{cx.rotate(u.t*1.5);cx.strokeStyle=rgba('#ffd870',.85*a);cx.lineWidth=2.5;for(const r of [R,R*.72,R*.2]){cx.beginPath();cx.arc(0,0,r,0,6.2832);cx.stroke()}
      for(let i=0;i<8;i++){const an=i*.7854;cx.beginPath();cx.moveTo(Math.cos(an)*R*.2,Math.sin(an)*R*.2);cx.lineTo(Math.cos(an)*R,Math.sin(an)*R);cx.stroke();disc(Math.cos(an)*R,Math.sin(an)*R,5,rgba('#fff3c0',.9*a))}cx.beginPath();cx.arc(0,0,R,0,6.2832);cx.fillStyle=rgba('#f0a040',.16*a);cx.fill()})},
  over(u,x,y){const t=u.t,k=Math.min(1,Math.max(0,(t-.08)/.3))*Math.min(1,(u.T-t)/.35),by=y-70-k*8;
    uRays(x,by-22,16,26,84+Math.sin(t*6)*6,'#ffd870',.3*k,t*.6,5);cx.save();cx.globalAlpha=.5*k;cx.fillStyle='#ffcf60';cx.beginPath();cx.arc(x,by-22,17,0,6.2832);cx.fill();cx.beginPath();cx.ellipse(x,by+22,36,34,0,0,6.2832);cx.fill();cx.beginPath();cx.ellipse(x,by+52,54,16,0,0,6.2832);cx.fill();cx.beginPath();cx.arc(x,by-41,6,0,6.2832);cx.fill();cx.restore();
    cx.strokeStyle=rgba('#fff3c0',.8*k);cx.lineWidth=2;cx.beginPath();cx.arc(x,by-22,26,0,6.2832);cx.stroke();
    ultOnce(u,'h0',.3,()=>{shake=Math.max(shake,6)});ultFlash(u,.3,.22,'#fff0b0',.6);uWave(u,.3,.4,x,y,120,'#ffd870',5);
    [.5,.63,.76,.89,1.02].forEach((tb,i)=>{const lt=t-tb+.12;if(lt<0||lt>.36)return;const tx=x+(uh(u,i,1)-.5)*90,ty=y-4+(uh(u,i,2)-.5)*50,fall=Math.min(1,lt/.12),fy=ty-150*(1-fall),al=lt>.12?1-(lt-.12)/.24:1;
      cx.save();cx.translate(tx,fy);cx.globalAlpha=al;cx.fillStyle='#ffcf60';cx.beginPath();cx.rect(-15,-13,30,24);cx.fill();cx.fillStyle='#fff3c0';cx.fillRect(-15,-13,30,7);cx.strokeStyle='#b0701a';cx.lineWidth=1.5;for(const lx of [-7,0,7]){cx.beginPath();cx.moveTo(lx,-13);cx.lineTo(lx,2);cx.stroke()}cx.fillStyle='#f0a040';cx.fillRect(-19,-3,6,12);cx.restore();
      if(lt<.12){cx.fillStyle=rgba('#fff3c0',.5);cx.fillRect(tx-8,fy-60,16,56)}else{const q=(lt-.12)/.24;cx.strokeStyle=rgba('#ffffff',1-q);cx.lineWidth=3*(1-q)+1;cx.beginPath();cx.ellipse(tx,ty+4,46*ease(q),26*ease(q),0,0,6.2832);cx.stroke();uStar(tx,ty,14*(1-q),rgba('#fff3c0',1-q))}
      ultOnce(u,'p'+i,tb,()=>{shake=Math.max(shake,4)})});ultFlash(u,1.02,.25,'#fff0b0',.55)}},
 /* 정혜 「금정불광」: 발밑에 금빛 연꽃이 피고, 하늘에서 빛기둥이 내려오며 등 뒤로 광배가 돈다 */
 jeonghye:{tail:1.0,
  under(u,x,y){const a=ultDim(u,'#f0c040',x,y),k=ease(Math.min(1,u.t/.35));uGround(x,y,()=>{for(const [n,R,rot,al] of [[10,78*k,u.t*.5,.26],[7,52*k,-u.t*.8,.4]]){cx.save();cx.rotate(rot);for(let i=0;i<n;i++){cx.rotate(6.2832/n);cx.beginPath();cx.ellipse(0,-R*.62,R*.24,R*.42,0,0,6.2832);cx.fillStyle=rgba('#ffe08a',al*a);cx.fill();cx.strokeStyle=rgba('#fff8dc',.8*a);cx.lineWidth=1.2;cx.stroke()}cx.restore()}cx.beginPath();cx.arc(0,0,14*k,0,6.2832);cx.fillStyle=rgba('#fff8dc',.8*a);cx.fill()})},
  over(u,x,y){const t=u.t,a=Math.min(1,t/.2)*Math.min(1,(u.T-t)/.35),g=cx.createLinearGradient(x-24,0,x+24,0);g.addColorStop(0,'rgba(255,240,170,0)');g.addColorStop(.5,rgba('#fff8dc',.55*a));g.addColorStop(1,'rgba(255,240,170,0)');cx.fillStyle=g;cx.fillRect(x-24,0,48,y+4);
    uRays(x,y-16,18,20,150,'#ffe08a',.22*a,t*.7,6);uRays(x,y-16,18,20,100,'#ffffff',.2*a,-t*.5,3);for(const r of [20,27]){cx.strokeStyle=rgba('#fff8dc',.9*a);cx.lineWidth=1.5;cx.beginPath();cx.arc(x,y-16,r+Math.sin(t*5+r),0,6.2832);cx.stroke()}
    ultOnce(u,'hit',.3,()=>{shake=Math.max(shake,6)});ultFlash(u,.3,.3,'#fff6c8',.75);uWave(u,.3,.5,x,y,140,'#ffffff',5);uWave(u,.38,.5,x,y,110,'#ffe08a',3);
    for(let i=0;i<40;i++){const ts=uh(u,i,1)*(u.T-.7),lt=t-ts;if(lt<0||lt>1)continue;const px=x+(uh(u,i,2)-.5)*130+Math.sin(lt*4+i)*6,py=y+6-lt*(40+uh(u,i,3)*50);cx.save();cx.translate(px,py);cx.rotate(lt*4+i);cx.fillStyle=rgba(i%2?'#ffe08a':'#fff8dc',1-lt);cx.beginPath();cx.ellipse(0,0,3,1.4,0,0,6.2832);cx.fill();cx.restore()}}},
 /* 설연 「운룡구천」: 구름이 휘돌고, 구름 용이 주위를 감아 돌며 잔상이 여덟 번 벤다. 마지막에 용이 내리꽂힌다 */
 kunlun5:{tail:.6,
  under(u,x,y){const a=ultDim(u,'#a8e0f0',x,y);for(let i=0;i<12;i++){const an=i*.52+u.t*(i%2?1.2:-.9),r=40+uh(u,i,1)*70;cx.fillStyle=rgba('#ffffff',.13*a);cx.beginPath();cx.ellipse(x+Math.cos(an)*r,y+Math.sin(an)*r*.6,26+uh(u,i,2)*16,9,0,0,6.2832);cx.fill()}},
  over(u,x,y){const t=u.t,fin=1.1,pts=[];
    for(let i=0;i<24;i++){const tt=t-i*.028;let px,py;if(tt<fin-.14){const an=tt*7.5,r=74-18*Math.sin(tt*5);px=x+Math.cos(an)*r;py=y-26+Math.sin(an)*r*.55-Math.sin(tt*3.3)*22}else{const q=Math.min(1,(tt-(fin-.14))/.14),an=(fin-.14)*7.5,r=74-18*Math.sin((fin-.14)*5),sx=x+Math.cos(an)*r,sy=y-26+Math.sin(an)*r*.55-Math.sin((fin-.14)*3.3)*22-70*Math.sin(q*3.1416);px=sx+(x-sx)*q;py=sy+(y-sy)*q}pts.push([px,py])}
    if(t<fin+.05)uDragon(pts,'#cdeefa','#7fc8e8',Math.min(1,t/.15));
    for(let i=0;i<8;i++){const tb=.1+i*.12,lt=t-tb;if(lt<0||lt>.22)continue;const q=lt/.22,an=uh(u,i,3)*6.2832,gx=x+Math.cos(an)*52,gy=y-6+Math.sin(an)*34;cx.globalAlpha=.55*(1-q);sprite('ch_kunlunF',0,1,gx,gy,{flash:1});cx.globalAlpha=1;
      const sa=an+3.1416+(uh(u,i,4)-.5),c=Math.cos(sa),s2=Math.sin(sa),L=70*Math.min(1,q*5);cx.lineCap='round';cx.strokeStyle=rgba('#a8e0f0',.6*(1-q));cx.lineWidth=6*(1-q)+1;cx.beginPath();cx.moveTo(gx,gy-6);cx.lineTo(gx+c*L,gy-6+s2*L);cx.stroke();cx.strokeStyle=rgba('#ffffff',1-q);cx.lineWidth=2*(1-q)+.5;cx.stroke();cx.lineCap='butt'}
    ultOnce(u,'fin',fin,()=>{shake=Math.max(shake,8)});ultFlash(u,fin,.28,'#e4f6ff',.75);uWave(u,fin,.45,x,y,140,'#ffffff',5);uWave(u,fin+.05,.45,x,y,105,'#a8e0f0',3)}},
 /* 청아 「청풍십삼식 · 극」: 푸른 회오리가 솟고 댓잎이 휘돈다. 바람 칼날이 사방으로 날고 마지막에 엑스자로 벤다 */
 cheongseong5:{tail:.8,
  under(u,x,y){const a=ultDim(u,'#8fe0a0',x,y);uGround(x,y,()=>{for(let i=0;i<7;i++){const r=24+i*14,st=u.t*(6-i*.5)+i;cx.strokeStyle=rgba(i%2?'#ffffff':'#8fe0a0',.5*a);cx.lineWidth=2;cx.beginPath();cx.arc(0,0,r,st,st+2.2);cx.stroke();cx.beginPath();cx.arc(0,0,r,st+3.14,st+4.6);cx.stroke()}})},
  over(u,x,y){const t=u.t,fin=.55,a=Math.min(1,t/.12)*Math.min(1,(u.T-t)/.4),H=100*ease(Math.min(1,t/.25));
    for(let i=0;i<14;i++){const f=i/14,yy=y+2-H*f,rx=(8+f*30)*(1+.15*Math.sin(t*12+i)),st=t*14-i*.9;cx.strokeStyle=rgba(i%3?'#8fe0a0':'#ffffff',(.75-f*.35)*a);cx.lineWidth=2;cx.beginPath();cx.ellipse(x+Math.sin(t*7+i*.5)*3*f,yy,rx,rx*.3,0,st,st+3.6);cx.stroke()}
    for(let i=0;i<46;i++){const ph=uh(u,i,1)*6.2832+t*(7+uh(u,i,2)*5),f=(uh(u,i,3)+t*.9)%1,r=10+f*46,px=x+Math.cos(ph)*r,py=y-f*H+Math.sin(ph)*r*.3;cx.save();cx.translate(px,py);cx.rotate(ph);cx.fillStyle=rgba(i%4?'#5fbf78':'#d8ffe0',.9*a);cx.beginPath();cx.ellipse(0,0,3.4,1.1,0,0,6.2832);cx.fill();cx.restore()}
    [.08,.165,.25,.335,.42].forEach((tb,i)=>{const lt=t-tb;if(lt<0||lt>.3)return;const q=lt/.3,an=i*1.2566+uh(u,i,4),d=20+q*110;cx.save();cx.translate(x+Math.cos(an)*d,y-8+Math.sin(an)*d*.7);cx.rotate(an);cx.globalAlpha=1-q;crescent(22,7,1.1,'#8fe0a0');cx.translate(2,0);crescent(22,3.5,1.0,'#ffffff');cx.restore();cx.globalAlpha=1});
    if(t>=fin&&t<fin+.32){const q=(t-fin)/.32;for(const sg of [-1,1]){const an=sg*.78,L=120*Math.min(1,q*5),c=Math.cos(an),s2=Math.sin(an);cx.lineCap='round';cx.strokeStyle=rgba('#8fe0a0',.7*(1-q));cx.lineWidth=10*(1-q)+1;cx.beginPath();cx.moveTo(x-c*L,y-8-s2*L);cx.lineTo(x+c*L,y-8+s2*L);cx.stroke();cx.strokeStyle=rgba('#ffffff',1-q);cx.lineWidth=3*(1-q)+.5;cx.stroke();cx.lineCap='butt'}}
    ultOnce(u,'fin',fin,()=>{shake=Math.max(shake,7)});ultFlash(u,fin,.25,'#e0ffe6',.65);uWave(u,fin,.4,x,y,125,'#ffffff',4)}},
 /* 화예 「관일 · 낙양」: 등 뒤에 붉은 해가 떠오르고 빛이 칼끝에 모인다. 한 줄기 빛이 화면 끝까지 꿰뚫는다 */
 jeomchang5:{tail:.8,
  under(u,x,y){const a=ultDim(u,'#f08070',x,y),sx=x-u.ax*26,sy=y-58-u.ay*10,R=14+26*ease(Math.min(1,u.t/.4));uRays(sx,sy,20,R,R+40+Math.sin(u.t*9)*8,'#ffb060',.4*a,u.t*.9,5);disc(sx,sy,R+8,rgba('#ff5a3a',.3*a));disc(sx,sy,R,rgba('#ff5a3a',.85*a));disc(sx,sy,R*.72,rgba('#ffb060',.9*a));disc(sx,sy,R*.4,rgba('#fff0c0',.9*a))},
  over(u,x,y){const t=u.t,hit=.4,A=Math.atan2(u.ay,u.ax),tx=x+u.ax*12,ty=y-8+u.ay*12;
    if(t<hit){for(let i=0;i<30;i++){const lt=(t*2.4+uh(u,i,1))%1,an=uh(u,i,2)*6.2832,r=90*(1-lt);cx.fillStyle=rgba(i%2?'#ffb060':'#ffffff',lt);cx.fillRect(Math.round(tx+Math.cos(an)*r),Math.round(ty+Math.sin(an)*r*.8),2,2)}uStar(tx,ty,6+t*26+Math.sin(t*40)*2,rgba('#fff0c0',.95))}
    else if(t<hit+.5){const q=(t-hit)/.5,L=300,w=34*(1-q)*(1+.12*Math.sin(t*60));cx.save();cx.translate(tx,ty);cx.rotate(A);for(const [k,c,al] of [[1,'#ff5a3a',.55],[.62,'#ffb060',.8],[.28,'#ffffff',1]]){cx.fillStyle=rgba(c,al*(1-q*.6));cx.fillRect(0,-w*k/2,L,w*k)}
        for(let i=0;i<4;i++){const d=((t-hit)*380+i*70)%L;cx.strokeStyle=rgba('#fff0c0',(1-q)*.9);cx.lineWidth=2;cx.beginPath();cx.ellipse(d,0,6,w*.5+10,0,0,6.2832);cx.stroke()}cx.restore();uStar(tx,ty,20*(1-q),rgba('#ffffff',1-q))}
    for(let i=0;i<30;i++){const lt=t-hit-uh(u,i,3)*.3;if(lt<0||lt>.7)continue;const d=uh(u,i,4)*260,px=tx+Math.cos(A)*d+(uh(u,i,5)-.5)*20,py=ty+Math.sin(A)*d+(uh(u,i,6)-.5)*20-lt*30;cx.fillStyle=rgba(i%2?'#ffb060':'#ff5a3a',1-lt/.7);cx.fillRect(Math.round(px),Math.round(py),2,2)}
    ultOnce(u,'hit',hit,()=>{shake=Math.max(shake,9)});ultFlash(u,hit,.3,'#ffe0c0',.8)}},
 /* 금아 「복마신권」: 한 번 칠 때마다 금빛 충격이 터지고 땅이 더 갈라진다. 마지막에 땅을 내리쳐 돌이 솟는다 */
 gongdong5:{tail:.6,
  under(u,x,y){const a=ultDim(u,'#e0c060',x,y),n=Math.min(12,Math.floor((u.t-.05)/.11)+2),fin=u.t>=1.15;uGround(x,y,()=>{for(let i=0;i<n;i++){const an=i*.524+uh(u,i,1)*.3,L=(40+uh(u,i,2)*50)*(fin?1.5:1);let px=0,py=0;cx.beginPath();cx.moveTo(0,0);for(let j=1;j<=5;j++){const r=L*j/5,w=(uh(u,i*7+j,3)-.5)*.6;px=Math.cos(an+w)*r;py=Math.sin(an+w)*r;cx.lineTo(px,py)}cx.strokeStyle=rgba('#e0a030',.9*a);cx.lineWidth=3;cx.stroke();cx.strokeStyle=rgba('#fff3c0',.9*a);cx.lineWidth=1;cx.stroke()}})},
  over(u,x,y){const t=u.t,fin=1.15;
    for(let i=0;i<9;i++){const tb=.1+i*.11,lt=t-tb;if(lt<0||lt>.2)continue;const q=lt/.2,an=uh(u,i,4)*6.2832,hx=x+Math.cos(an)*30,hy=y-8+Math.sin(an)*20;uRays(hx,hy,10,4,(26+uh(u,i,5)*14)*(.4+q*.6),'#ffe08a',1-q,an,4);uStar(hx,hy,13*(1-q*.5),rgba('#ffffff',1-q));cx.strokeStyle=rgba('#ffe08a',1-q);cx.lineWidth=2.5*(1-q)+.5;cx.beginPath();cx.ellipse(hx,hy,30*ease(q),18*ease(q),0,0,6.2832);cx.stroke();
      cx.save();cx.translate(hx-Math.cos(an)*14,hy-Math.sin(an)*9);cx.rotate(an);cx.globalAlpha=.8*(1-q);cx.fillStyle='#ffcf60';cx.fillRect(-7,-6,13,12);cx.fillStyle='#fff3c0';cx.fillRect(2,-6,4,12);cx.restore();ultOnce(u,'p'+i,tb,()=>{shake=Math.max(shake,3)})}
    if(t>=fin){const q=Math.min(1,(t-fin)/.5);uRays(x,y,18,10,150*ease(q),'#ffe08a',(1-q)*.9,.2,7);uWave(u,fin,.5,x,y,150,'#ffffff',6);
      for(let i=0;i<26;i++){const an=uh(u,i,6)*6.2832,r=20+uh(u,i,7)*70,up=(90+uh(u,i,8)*80)*q-170*q*q,sz=2+Math.floor(uh(u,i,9)*4);cx.fillStyle=rgba(i%2?'#8a6a3a':'#c0a070',1-q*.7);cx.fillRect(Math.round(x+Math.cos(an)*r*(1+q*.4)),Math.round(y+Math.sin(an)*r*.6-up),sz,sz)}}
    ultOnce(u,'fin',fin,()=>{shake=Math.max(shake,10)});ultFlash(u,fin,.3,'#fff0b0',.8)}},
 /* 적령 「혈하만리」: 붉은 달이 뜨고 발밑에 피 웅덩이가 번진다. 혈기 채찍이 사방으로 뻗었다가, 피가 되돌아온다 */
 blood5:{tail:1.0,
  under(u,x,y){const a=ultDim(u,'#e04050',x,y),R=118*ease(Math.min(1,u.t/.4)),mx=x+34,my=y-104;disc(mx,my,30,rgba('#ff2a3a',.22*a));disc(mx,my,22,rgba('#c0182a',.9*a));disc(mx-7,my-5,17,rgba('#ff5a5a',.5*a));
    uGround(x,y,()=>{cx.beginPath();for(let i=0;i<=20;i++){const an=i/20*6.2832,r=R*(.8+uh(u,i%20,1)*.3+.05*Math.sin(u.t*5+i));i?cx.lineTo(Math.cos(an)*r,Math.sin(an)*r):cx.moveTo(Math.cos(an)*r,Math.sin(an)*r)}cx.closePath();cx.fillStyle=rgba('#6a0a18',.6*a);cx.fill();cx.strokeStyle=rgba('#ff5a6a',.7*a);cx.lineWidth=1.5;cx.stroke()})},
  over(u,x,y){const t=u.t,hit=.34;
    for(let i=0;i<12;i++){const lt=t-hit+.1-uh(u,i,2)*.06;if(lt<0||lt>.55)continue;const g=lt<.14?ease(lt/.14):1,al=lt<.3?1:1-(lt-.3)/.25,an=i*.5236+uh(u,i,3)*.3,L=(96+uh(u,i,4)*40)*g,bend=(uh(u,i,5)-.5)*90,ex=x+Math.cos(an)*L,ey=y-8+Math.sin(an)*L*.7,mx=x+Math.cos(an)*L*.5-Math.sin(an)*bend*Math.sin(t*14+i),my=y-8+Math.sin(an)*L*.35+Math.cos(an)*bend*.6*Math.sin(t*14+i);
      cx.lineCap='round';cx.strokeStyle=rgba('#8a0a1c',al);cx.lineWidth=6;cx.beginPath();cx.moveTo(x,y-8);cx.quadraticCurveTo(mx,my,ex,ey);cx.stroke();cx.strokeStyle=rgba('#ff4a5a',al);cx.lineWidth=3;cx.stroke();cx.strokeStyle=rgba('#ffd0d4',al*.9);cx.lineWidth=1;cx.stroke();cx.lineCap='butt';disc(ex,ey,4,rgba('#ffd0d4',al))}
    ultOnce(u,'hit',hit,()=>{shake=Math.max(shake,8)});ultFlash(u,hit,.28,'#ff6070',.65);uWave(u,hit,.45,x,y,135,'#ff8a94',5);
    for(let i=0;i<50;i++){const ts=hit+.15+uh(u,i,6)*.5,lt=t-ts;if(lt<0||lt>.5)continue;const q=lt/.5,an=uh(u,i,7)*6.2832,r=(40+uh(u,i,8)*80)*(1-ease(q));cx.fillStyle=rgba(i%3?'#ff4a5a':'#ffd0d4',.4+q*.6);cx.fillRect(Math.round(x+Math.cos(an)*r),Math.round(y-8+Math.sin(an)*r*.7),2,2)}}},
 /* 야희 「천라지망 · 살」: 바닥에 금빛 그물이 쳐지고 그림자 분신이 어른거린다. 비수가 세 번 사방으로 뻗는다 */
 sado5:{tail:.7,
  under(u,x,y){const a=ultDim(u,'#d0a060',x,y),k=ease(Math.min(1,u.t/.3)),R=125*k,fl=[.15,.42,.7].some(tb=>u.t>=tb&&u.t<tb+.1)?1:.55;uGround(x,y,()=>{cx.strokeStyle=rgba('#ffd890',fl*a);cx.lineWidth=1;for(let i=0;i<12;i++){const an=i*.5236;cx.beginPath();cx.moveTo(0,0);cx.lineTo(Math.cos(an)*R,Math.sin(an)*R);cx.stroke()}
      for(const f of [.3,.55,.8,1]){cx.beginPath();for(let i=0;i<=12;i++){const an=i*.5236,r=R*f*(i%2?.93:1);i?cx.lineTo(Math.cos(an)*r,Math.sin(an)*r):cx.moveTo(Math.cos(an)*r,Math.sin(an)*r)}cx.stroke()}})},
  over(u,x,y){const t=u.t,a=Math.min(1,t/.12)*Math.min(1,(u.T-t)/.3);
    for(let i=0;i<4;i++){const an=i*1.57+t*2.4,r=46,fl=Math.sin(t*30+i*2)>-.3?1:0;cx.globalAlpha=.5*a*fl;cx.fillStyle='#120a1c';cx.beginPath();cx.ellipse(x+Math.cos(an)*r,y-10+Math.sin(an)*r*.6,6,11,0,0,6.2832);cx.fill();cx.fillStyle='#b070f0';cx.fillRect(Math.round(x+Math.cos(an)*r-3),Math.round(y-16+Math.sin(an)*r*.6),2,1);cx.fillRect(Math.round(x+Math.cos(an)*r+1),Math.round(y-16+Math.sin(an)*r*.6),2,1);cx.globalAlpha=1}
    [.15,.42,.7].forEach((tb,k)=>{const lt=t-tb;if(lt<0||lt>.3)return;const q=lt/.3,n=k===2?28:20,off=k*.16;for(let i=0;i<n;i++){const an=i/n*6.2832+off,d0=10+q*150,d1=d0+26*(1-q)+8,c=Math.cos(an),s2=Math.sin(an);cx.strokeStyle=rgba('#d0a060',.6*(1-q));cx.lineWidth=3;cx.beginPath();cx.moveTo(x+c*(d0-20),y-8+s2*(d0-20)*.75);cx.lineTo(x+c*d1,y-8+s2*d1*.75);cx.stroke();cx.strokeStyle=rgba('#ffffff',1-q);cx.lineWidth=1;cx.beginPath();cx.moveTo(x+c*d0,y-8+s2*d0*.75);cx.lineTo(x+c*d1,y-8+s2*d1*.75);cx.stroke()}
      uWave(u,tb,.3,x,y,k===2?140:100,'#ffd890',3);ultOnce(u,'v'+k,tb,()=>{shake=Math.max(shake,k===2?8:4)})});ultFlash(u,.7,.25,'#ffe8b0',.6)}},
 /* 소소 「항룡십팔장」: 금빛 용이 몸을 감았다가, 장을 내지르는 순간 앞으로 날아간다 */
 beggar5:{tail:.8,
  under(u,x,y){const a=ultDim(u,'#ffd060',x,y);uGround(x,y,()=>{for(let i=0;i<3;i++){const r=30+i*22+Math.sin(u.t*8+i)*3;cx.strokeStyle=rgba('#ffd060',(.7-i*.18)*a);cx.lineWidth=2;cx.beginPath();cx.arc(0,0,r,u.t*(4-i),u.t*(4-i)+4.6);cx.stroke()}})},
  over(u,x,y){const t=u.t,hit=.34,A=Math.atan2(u.ay,u.ax),pts=[],nx=-Math.sin(A),ny=Math.cos(A);
    for(let i=0;i<22;i++){const tt=t-i*.022;if(tt<hit){const an=tt*16,r=24+4*Math.sin(tt*9),up=Math.max(0,tt)*60;pts.push([x+Math.cos(an)*r,y-10+Math.sin(an)*r*.5-up*.4])}else{const d=Math.min(230,(tt-hit)*620),wv=Math.sin(d*.06-t*18)*10*(1-Math.min(1,d/230)*.4);pts.push([x+u.ax*(16+d)+nx*wv,y-8+u.ay*(16+d)+ny*wv])}}
    const al=t>hit+.42?Math.max(0,1-(t-hit-.42)/.25):Math.min(1,t/.12);if(al>0)uDragon(pts,'#ffd060','#f08a20',al);
    if(t>=hit&&t<hit+.3){const q=(t-hit)/.3;cx.save();cx.translate(x+u.ax*22,y-8+u.ay*22);cx.rotate(A);cx.globalAlpha=1-q;cx.fillStyle='#fff3c0';cx.beginPath();cx.ellipse(0,0,10+q*14,16+q*20,0,0,6.2832);cx.fill();cx.restore();cx.globalAlpha=1}
    for(let k=0;k<4;k++){const tb=hit+.05+k*.07,lt=t-tb;if(lt<0||lt>.3)continue;const q=lt/.3,d=40+k*50;cx.save();cx.translate(x+u.ax*d,y-8+u.ay*d);cx.rotate(A);cx.strokeStyle=rgba('#fff3c0',1-q);cx.lineWidth=3*(1-q)+.5;cx.beginPath();cx.ellipse(0,0,8+q*10,22+q*24,0,0,6.2832);cx.stroke();cx.restore()}
    uUp(u,x+u.ax*60,y+u.ay*60,36,'#ffd060','#fff3c0',150,.7,hit,hit+.5);ultOnce(u,'hit',hit,()=>{shake=Math.max(shake,9)});ultFlash(u,hit,.28,'#fff0b0',.75)}},
 /* 당화린 「만독천하」: 발밑의 기관이 톱니처럼 펼쳐지고, 독침이 비처럼 쏟아진다. 초록 독안개가 번진다 */
 tang5:{tail:.9,
  under(u,x,y){const a=ultDim(u,'#8fe36a',x,y),k=ease(Math.min(1,u.t/.35)),R=140*k;uGround(x,y,()=>{cx.beginPath();cx.arc(0,0,R,0,6.2832);cx.fillStyle=rgba('#2a5a1a',.42*a);cx.fill();
      for(const [r,n,sp] of [[R*.34,12,2.4],[R*.62,18,-1.4]]){cx.save();cx.rotate(u.t*sp);cx.beginPath();for(let i=0;i<n*2;i++){const an=i/(n*2)*6.2832,rr=i%2?r:r*.86;i?cx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr):cx.moveTo(Math.cos(an)*rr,Math.sin(an)*rr)}cx.closePath();cx.strokeStyle=rgba('#c8f08a',.8*a);cx.lineWidth=1.5;cx.stroke();cx.restore()}});
    for(let i=0;i<14;i++){const lt=(u.t*1.3+uh(u,i,1))%1,an=uh(u,i,2)*6.2832,r=uh(u,i,3)*R;cx.strokeStyle=rgba('#c8f08a',(1-lt)*a);cx.lineWidth=1;cx.beginPath();cx.arc(x+Math.cos(an)*r,y+2+Math.sin(an)*r*.6-lt*8,2+lt*3,0,6.2832);cx.stroke()}},
  over(u,x,y){const t=u.t,hit=.32,a=Math.min(1,t/.15)*Math.min(1,(u.T-t)/.35);
    for(let i=0;i<70;i++){const ts=.08+uh(u,i,4)*.6,lt=t-ts;if(lt<0||lt>.3)continue;const an=uh(u,i,5)*6.2832,r=uh(u,i,6)*135,gx=x+Math.cos(an)*r,gy=y+2+Math.sin(an)*r*.6;
      if(lt<.14){const f=lt/.14,px=gx+40*(1-f),py=gy-130*(1-f);cx.strokeStyle=rgba('#8fe36a',.8);cx.lineWidth=2;cx.beginPath();cx.moveTo(px+8,py-26);cx.lineTo(px,py);cx.stroke();cx.strokeStyle='#ffffff';cx.lineWidth=1;cx.beginPath();cx.moveTo(px+3,py-10);cx.lineTo(px,py);cx.stroke()}
      else{const q=(lt-.14)/.16;cx.strokeStyle=rgba('#c8f08a',1-q);cx.lineWidth=1.5;cx.beginPath();cx.ellipse(gx,gy,9*ease(q),5*ease(q),0,0,6.2832);cx.stroke();cx.fillStyle=rgba('#ffffff',1-q);cx.fillRect(Math.round(gx),Math.round(gy-4),1,5)}}
    for(let i=0;i<16;i++){const an=uh(u,i,7)*6.2832+t*(i%2?.5:-.4),r=30+uh(u,i,8)*95;disc(x+Math.cos(an)*r,y-10+Math.sin(an)*r*.6-Math.sin(t*3+i)*5,13+uh(u,i,9)*10,rgba('#8fe36a',.15*a))}
    ultOnce(u,'hit',hit,()=>{shake=Math.max(shake,7)});ultFlash(u,hit,.28,'#b8ff90',.6);uWave(u,hit,.5,x,y,150,'#c8f08a',5);uWave(u,hit+.08,.5,x,y,110,'#ffffff',3)}}});

/* ── ★4·★3 궁극기의 간단한 연출: 같은 문파 ★5의 바닥 무늬를 작고 옅게 빌려 쓰고, 가장 센 타격 순간에 고리·번쩍임을 넣는다.
   ★4는 조금 크게(0.85배, 고리 둘, 빛살), ★3은 작게(0.7배, 고리 하나) ── */
const LITEFX={};
/* 합동 필살기 연출: 두 사람의 궁극기 바닥 연출을 겹치고, 금빛 물결과 빛살을 얹는다 */
function jointFx(a,b,c){const ids=[a,b].concat(c?[c]:[]),F=ids.map(id=>ULTFX[id]||liteFx(id)),Dm=ids.map(id=>CHARS[id].ult.dur),Cc=ids.map(id=>CHARS[id].c);
  const sub=(u,k)=>{const d=Dm[k],s=u['_'+k]||(u['_'+k]={id:ids[k],sd:u.sd+k*37,done:{},dur:d,T:d+.5});s.t=Math.min(d+.45,u.t/u.dur*d);s.ax=u.ax;s.ay=u.ay;return s};
  return{tail:.5,under(u,x,y){F.forEach((f,k)=>{ultDimOff=k>0;if(f)f.under(sub(u,k),x,y)});ultDimOff=false;
      for(let i=0;i<(c?9:8);i++)uWave(u,.12+i*.17,.5,x,y,70+i*16,Cc[i%Cc.length],5)},
    over(u,x,y){const q=u.t/u.T;uRays(x,y-6,c?18:14,10,60+90*Math.min(1,q*2),'#ffe9a0',.28*(1-q),u.t*2.2,5);uRays(x,y-6,9,8,50+70*Math.min(1,q*2),'#ffffff',.22*(1-q),-u.t*3,3);
      ultFlash(u,0,.25,'#fff6d0',.7);ultFlash(u,.12+((c?9:8)-1)*.17,.4,'#ffffff',.8)}}}
function liteFx(id){if(LITEFX[id]!==undefined)return LITEFX[id];const C=CHARS[id];if(!C||!C.ult)return LITEFX[id]=null;
  const id5=CHAR_IDS.find(i=>CHARS[i].star===5&&CHARS[i].sect===C.sect),base=ULTFX[id5];if(!base)return LITEFX[id]=null;
  let hit=.3,best=-1;for(const e of C.ult.tl){const m=e[2]&&e[2].mul||0;if(m>best){best=m;hit=e[0]}}
  const s4=C.star===4,k=s4?.85:.7,col=C.c;
  return LITEFX[id]={tail:.5,
    under(u,x,y){const a=Math.min(1,u.t/.15)*Math.min(1,(u.T-u.t)/.3);cx.fillStyle='rgba(6,6,12,'+(s4?.38:.28)*a+')';cx.fillRect(0,0,VW,VH);const g=cx.createRadialGradient(x,y-6,4,x,y-6,120);g.addColorStop(0,rgba(col,.3*a));g.addColorStop(1,rgba(col,0));cx.fillStyle=g;cx.fillRect(0,0,VW,VH);
      cx.save();cx.translate(x,y);cx.scale(k,k);cx.translate(-x,-y);cx.globalAlpha=s4?.85:.65;ultDimOff=true;try{base.under(u,x,y)}finally{ultDimOff=false}cx.restore();cx.globalAlpha=1},
    over(u,x,y){ultOnce(u,'lh',hit,()=>{shake=Math.max(shake,s4?6:4)});ultFlash(u,hit,.22,col,s4?.45:.3);uWave(u,hit,.4,x,y,s4?120:95,'#ffffff',s4?4:3);if(s4){uWave(u,hit+.06,.4,x,y,90,col,3);if(u.t>=hit&&u.t<hit+.3){const q=(u.t-hit)/.3;uRays(x,y-8,12,8,90*ease(q),col,(1-q)*.7,.3,4)}}
      uUp(u,x,y,s4?28:16,col,'#ffffff',110,.7,0,u.dur)}}}

/* ───── ★5 일반 기술 연출 (짧게: 화면을 어둡게 하지 않고 0.4~0.8초 안에 끝난다. 그림만) ─────
   u.x0·u.y0 쓴 자리(지도 좌표) · u.ax·u.ay 쓴 방향 · u.s2 강화 기술 · x·y 지금 인물의 화면 자리 · ox·oy 화면 원점 */
function uFlower(x,y,r,rot,c1,c2,al){cx.save();cx.translate(x,y);cx.rotate(rot);for(let i=0;i<5;i++){cx.rotate(1.2566);cx.beginPath();cx.ellipse(0,-r*.55,r*.32,r*.5,0,0,6.2832);cx.fillStyle=rgba(c1,al);cx.fill()}cx.beginPath();cx.arc(0,0,r*.2,0,6.2832);cx.fillStyle=rgba(c2,al);cx.fill();cx.restore()}
function uGlowLine(x1,y1,x2,y2,c,w,al){cx.lineCap='round';cx.strokeStyle=rgba(c,al*.55);cx.lineWidth=w;cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke();cx.strokeStyle=rgba('#ffffff',al);cx.lineWidth=Math.max(.6,w*.3);cx.stroke();cx.lineCap='butt'}
function uCrystal(x,y,h,w,lean,al){const tx=x+lean*h,ty=y-h;cx.beginPath();cx.moveTo(x-w,y);cx.lineTo(x-w*.55,y-h*.72);cx.lineTo(tx,ty);cx.lineTo(x+w*.6,y-h*.66);cx.lineTo(x+w,y);cx.closePath();cx.fillStyle=rgba('#7fc4f0',.92*al);cx.fill();cx.beginPath();cx.moveTo(x-w*.2,y);cx.lineTo(x-w*.55,y-h*.72);cx.lineTo(tx,ty);cx.closePath();cx.fillStyle=rgba('#eaf8ff',.95*al);cx.fill();cx.strokeStyle=rgba('#ffffff',al);cx.lineWidth=1;cx.beginPath();cx.moveTo(x-w,y);cx.lineTo(x-w*.55,y-h*.72);cx.lineTo(tx,ty);cx.stroke()}
function uFist(x,y,a,s,al){cx.save();cx.translate(x,y);cx.rotate(a);cx.globalAlpha=al;cx.fillStyle='#ffcf60';cx.fillRect(-9*s,-8*s,17*s,16*s);cx.fillStyle='#fff3c0';cx.fillRect(3*s,-8*s,5*s,16*s);cx.strokeStyle='#b0701a';cx.lineWidth=1;for(const ly of [-4,0,4]){cx.beginPath();cx.moveTo(-2*s,ly*s);cx.lineTo(8*s,ly*s);cx.stroke()}cx.restore();cx.globalAlpha=1}
const SKFX={
 /* 매설화 「매화분분」: 지나간 길에 분홍 검광이 남고, 길 따라 매화가 차례로 피었다 흩어진다 */
 maeseolhwa:{T:.75,over(u,x,y,W,ox,oy){const t=u.t,sx=u.x0-ox,sy=u.y0-oy-8,ex=t<.24?x:(u.ex!==undefined?u.ex-ox:x),ey=t<.24?y-8:(u.ey!==undefined?u.ey-oy-8:y-8);if(t>=.24&&u.ex===undefined){u.ex=x+ox;u.ey=y+oy}
    const al=t<.3?1:Math.max(0,1-(t-.3)/.4);uGlowLine(sx,sy,ex,ey,'#f6a8c4',9*al+1,al);
    for(let i=0;i<6;i++){const f=(i+.5)/6,lt=t-.04-i*.04;if(lt<0||lt>.5)continue;const q=lt/.5,px=sx+(ex-sx)*f,py=sy+(ey-sy)*f;uFlower(px,py,(7+i%2*3)*ease(Math.min(1,q*3)),q*2+i,'#f6a8c4','#fff3c0',1-q);
      for(let j=0;j<4;j++){const an=uh(u,i*4+j,1)*6.2832,d=q*26;cx.fillStyle=rgba(j%2?'#fde4ec':'#f6a8c4',1-q);cx.fillRect(Math.round(px+Math.cos(an)*d),Math.round(py+Math.sin(an)*d+q*8),2,2)}}
    if(t>=.24&&t<.5){const q=(t-.24)/.26,A=Math.atan2(u.ay,u.ax);for(const sg of [-1,1]){const an=A+sg*.9,L=30*Math.min(1,q*4);uGlowLine(ex-Math.cos(an)*L,ey-Math.sin(an)*L,ex+Math.cos(an)*L,ey+Math.sin(an)*L,'#f6a8c4',6*(1-q)+1,1-q)}}
    ultOnce(u,'h',.24,()=>{shake=Math.max(shake,4)})}},
 /* 연소군 「유성추월」: 별똥별이 꼬리를 끌며 꿰뚫는다. 강화되면 세 줄기 */
 jong5:{T:.6,over(u,x,y){const t=u.t,A=Math.atan2(u.ay,u.ax),L=u.s2?175:122,hit=.14;if(t<hit){uStar(x+u.ax*10,y-8+u.ay*10,4+t*40,rgba('#ffffff',.9));return}
    const lt=t-hit,q=Math.min(1,lt/.13),al=lt<.2?1:Math.max(0,1-(lt-.2)/(u.T-hit-.2));
    for(const off of (u.s2?[-.13,0,.13]:[0])){const a=A+off,hx=x+Math.cos(a)*L*q,hy=y-8+Math.sin(a)*L*q;uBlade(hx,hy,a+3.1416,L*q*.95,(u.s2?12:9)*al,'#7fb0e8',al);uStar(hx,hy,(u.s2?11:8)*al+2,rgba('#ffffff',al));
      for(let j=0;j<7;j++){const f=uh(u,j,2+Math.round(off*10)),px=x+Math.cos(a)*L*q*f+(uh(u,j,3)-.5)*14,py=y-8+Math.sin(a)*L*q*f+(uh(u,j,4)-.5)*14;uStar(px,py,3*al,rgba('#dcecff',al))}}
    ultOnce(u,'h',hit,()=>{shake=Math.max(shake,u.s2?6:3)});if(u.s2)ultFlash(u,hit,.18,'#dcecff',.4)}},
 /* 운소 「태극 · 유운」: 몸 둘레에 태극이 돌고 구름 띠가 감긴다 */
 wudang5:{T:.6,under(u,x,y){const a=Math.min(1,u.t/.1)*Math.min(1,(u.T-u.t)/.2),R=34;uGround(x,y,()=>{cx.rotate(u.t*9);cx.beginPath();cx.arc(0,0,R,0,6.2832);cx.fillStyle=rgba('#f4f8ff',.4*a);cx.fill();cx.beginPath();cx.arc(0,0,R,-1.5708,1.5708);cx.arc(0,R/2,R/2,1.5708,-1.5708,true);cx.arc(0,-R/2,R/2,1.5708,-1.5708);cx.fillStyle=rgba('#141a24',.55*a);cx.fill();cx.strokeStyle=rgba('#ffffff',.8*a);cx.lineWidth=1.5;cx.beginPath();cx.arc(0,0,R,0,6.2832);cx.stroke();cx.setLineDash([5,6]);cx.beginPath();cx.arc(0,0,64,0,6.2832);cx.strokeStyle=rgba('#b8d8f0',.6*a);cx.stroke();cx.setLineDash([])})},
  over(u,x,y){const a=Math.min(1,u.t/.1)*Math.min(1,(u.T-u.t)/.2);for(let i=0;i<3;i++){const st=u.t*11+i*2.09;cx.strokeStyle=rgba(i%2?'#b8d8f0':'#ffffff',.85*a);cx.lineWidth=3-i*.6;cx.beginPath();cx.ellipse(x,y-9+i*3,22+i*5,9+i*2,0,st,st+2.4);cx.stroke()}}},
 /* 무진 대사 「백보신권」: 금빛 주먹이 날아가 꽂히고, 지나간 자리에 충격 고리가 남는다 */
 shaolin5:{T:.65,over(u,x,y){const t=u.t,A=Math.atan2(u.ay,u.ax),L=124,hit=.16;if(t<hit){uRays(x+u.ax*8,y-8+u.ay*8,8,3,10+t*60,'#ffd870',.8,t*8,2);return}
    const lt=t-hit,q=Math.min(1,lt/.14),al=lt<.22?1:Math.max(0,1-(lt-.22)/(u.T-hit-.22)),hx=x+Math.cos(A)*L*q,hy=y-8+Math.sin(A)*L*q;
    uGlowLine(x+u.ax*8,y-8+u.ay*8,hx,hy,'#ffd870',12*al,al*.8);for(let k=0;k<3;k++){const d=L*(k+1)/4;if(L*q<d)continue;const rq=Math.min(1,(lt-(k+1)*.035)/.3);if(rq<0||rq>=1)continue;cx.save();cx.translate(x+Math.cos(A)*d,y-8+Math.sin(A)*d);cx.rotate(A);cx.strokeStyle=rgba('#fff3c0',1-rq);cx.lineWidth=2.5*(1-rq)+.5;cx.beginPath();cx.ellipse(0,0,5+rq*6,12+rq*16,0,0,6.2832);cx.stroke();cx.restore()}
    uFist(hx,hy,A,1.5,al);if(q>=1){const rq=Math.min(1,(lt-.14)/.3);uStar(hx,hy,18*(1-rq),rgba('#ffffff',1-rq));uRays(hx,hy,10,6,34*ease(rq),'#ffd870',1-rq,A,3)}ultOnce(u,'h',hit+.14,()=>{shake=Math.max(shake,5)})}},
 /* 정혜 「불광호체」: 연꽃잎이 몸을 감싸 오르고 금빛 고리가 퍼진다 */
 jeonghye:{T:.8,under(u,x,y){const a=Math.min(1,u.t/.12)*Math.min(1,(u.T-u.t)/.25),k=ease(Math.min(1,u.t/.25));uGround(x,y,()=>{cx.rotate(u.t*1.5);for(let i=0;i<8;i++){cx.rotate(.7854);cx.beginPath();cx.ellipse(0,-34*k,10*k,18*k,0,0,6.2832);cx.fillStyle=rgba('#ffe08a',.4*a);cx.fill();cx.strokeStyle=rgba('#fff8dc',.9*a);cx.lineWidth=1;cx.stroke()}})},
  over(u,x,y){const t=u.t,a=Math.min(1,t/.12)*Math.min(1,(u.T-t)/.25),k=ease(Math.min(1,t/.3));for(let i=0;i<6;i++){const an=i*1.047+t*2,px=x+Math.cos(an)*15,py=y-6+Math.sin(an)*6;cx.save();cx.translate(px,py);cx.rotate(Math.cos(an)*.5);cx.beginPath();cx.ellipse(0,-11*k,5,13*k,0,0,6.2832);cx.fillStyle=rgba('#fff3c0',.5*a);cx.fill();cx.strokeStyle=rgba('#ffe08a',a);cx.lineWidth=1;cx.stroke();cx.restore()}
    uWave(u,.14,.4,x,y,62,'#ffe08a',4);uWave(u,.2,.4,x,y,44,'#ffffff',2);uUp(u,x,y,16,'#ffe08a','#ffffff',50,.6,.1,.5);cx.strokeStyle=rgba('#fff8dc',.9*a);cx.lineWidth=1.5;cx.beginPath();cx.arc(x,y-9,15,3.4,6.0);cx.stroke()}},
 /* 설연 「운룡대팔식」: 떠난 자리에 구름이 터지고, 한 줄기 빛을 따라 나타난 자리에서 구름이 감아 돈다 */
 kunlun5:{T:.6,over(u,x,y,W,ox,oy){const t=u.t,sx=u.x0-ox,sy=u.y0-oy-8,q=t/u.T;for(let i=0;i<5;i++){const an=i*1.257+uh(u,i,1),d=6+q*16;disc(sx+Math.cos(an)*d,sy+4+Math.sin(an)*d*.6,(7+uh(u,i,2)*4)*(1-q*.5),rgba('#ffffff',.5*(1-q)))}
    if(t<.35)uGlowLine(sx,sy,x,y-8,'#a8e0f0',6*(1-t/.35)+1,1-t/.35);cx.globalAlpha=.4*(1-q);sprite('ch_kunlunF',0,1,sx,sy+8,{flash:1});cx.globalAlpha=1;
    if(t>=.1){const lt=(t-.1)/(u.T-.1);for(let i=0;i<3;i++){const st=t*14+i*2.09;cx.strokeStyle=rgba(i%2?'#ffffff':'#a8e0f0',1-lt);cx.lineWidth=3;cx.beginPath();cx.ellipse(x,y-6,(14+lt*26)+i*4,(6+lt*12)+i*2,0,st,st+2.6);cx.stroke()}uWave(u,.1,.35,x,y,46,'#ffffff',3)}ultOnce(u,'h',.1,()=>{shake=Math.max(shake,4)})}},
 /* 청아 「청풍검무」: 바람 칼날 셋이 몸을 한 바퀴 반 돌고 댓잎이 터진다 */
 cheongseong5:{T:.6,over(u,x,y){const t=u.t,q=t/u.T,sp=ease(Math.min(1,t/.4))*9.4;for(let i=0;i<3;i++){const an=sp+i*2.094,r=18+ease(Math.min(1,t/.25))*26;cx.save();cx.translate(x+Math.cos(an)*r,y-8+Math.sin(an)*r*.7);cx.rotate(an+1.5708);cx.globalAlpha=1-q*q;crescent(15,5,1.1,'#8fe0a0');cx.translate(1.5,0);crescent(15,2.5,1.0,'#ffffff');cx.restore();cx.globalAlpha=1;
      for(let j=1;j<5;j++){const a2=an-j*.22;disc(x+Math.cos(a2)*r,y-8+Math.sin(a2)*r*.7,2.2-j*.4,rgba('#8fe0a0',(1-q)*(1-j/5)))}}
    for(let i=0;i<18;i++){const lt=t-.1;if(lt<0)break;const an=uh(u,i,1)*6.2832,d=10+lt*(70+uh(u,i,2)*60),lq=lt/(u.T-.1);cx.save();cx.translate(x+Math.cos(an)*d,y-8+Math.sin(an)*d*.7-lt*14);cx.rotate(an+lt*6);cx.fillStyle=rgba(i%3?'#5fbf78':'#d8ffe0',1-lq);cx.beginPath();cx.ellipse(0,0,3.2,1.1,0,0,6.2832);cx.fill();cx.restore()}
    uWave(u,.1,.35,x,y,58,'#d8ffe0',3);ultOnce(u,'h',.1,()=>{shake=Math.max(shake,3)})}},
 /* 화예 「사일검」: 칼끝에서 붉은 빛줄기가 뻗어 끝까지 꿰뚫는다 */
 jeomchang5:{T:.6,over(u,x,y){const t=u.t,A=Math.atan2(u.ay,u.ax),hit=.15,tx=x+u.ax*10,ty=y-8+u.ay*10;if(t<hit){uRays(tx,ty,10,2,6+t*70,'#ffb060',.9,t*10,2);uStar(tx,ty,3+t*30,rgba('#fff0c0',1));return}
    const lt=t-hit,q=lt/(u.T-hit),L=175,w=10*(1-q)+1;cx.save();cx.translate(tx,ty);cx.rotate(A);for(const [k,c,al] of [[1,'#ff5a3a',.6],[.55,'#ffb060',.85],[.22,'#ffffff',1]]){cx.fillStyle=rgba(c,al*(1-q));cx.fillRect(0,-w*k/2,L,w*k)}
    for(let i=0;i<3;i++){const d=40+i*52,rq=Math.min(1,lt/.3);cx.strokeStyle=rgba('#fff0c0',(1-rq));cx.lineWidth=1.5;cx.beginPath();cx.ellipse(d,0,3+rq*5,7+rq*12,0,0,6.2832);cx.stroke()}cx.restore();uStar(tx,ty,12*(1-q),rgba('#ffffff',1-q));uStar(tx+Math.cos(A)*L,ty+Math.sin(A)*L,9*(1-q),rgba('#ffb060',1-q));ultOnce(u,'h',hit,()=>{shake=Math.max(shake,4)})}},
 /* 금아 「칠상권」: 주먹이 꽂힌 자리에서 금빛 가시 일곱 줄기가 터지고 땅이 갈라진다 */
 gongdong5:{T:.65,under(u,x,y){if(u.t<.15)return;const a=Math.min(1,(u.T-u.t)/.3);uGround(x+u.ax*14,y+u.ay*14,()=>{for(let i=0;i<7;i++){const an=i*.898+uh(u,i,1)*.3,L=30+uh(u,i,2)*26;cx.beginPath();cx.moveTo(0,0);for(let j=1;j<=4;j++){const r=L*j/4,w=(uh(u,i*5+j,3)-.5)*.6;cx.lineTo(Math.cos(an+w)*r,Math.sin(an+w)*r)}cx.strokeStyle=rgba('#e0a030',.9*a);cx.lineWidth=2.5;cx.stroke();cx.strokeStyle=rgba('#fff3c0',.9*a);cx.lineWidth=1;cx.stroke()}})},
  over(u,x,y){const t=u.t,hit=.15,hx=x+u.ax*14,hy=y-6+u.ay*14,A=Math.atan2(u.ay,u.ax);if(t<hit){uFist(x+u.ax*(4+t*60),y-8+u.ay*(4+t*60),A,1.2,.9);return}const q=(t-hit)/(u.T-hit);uRays(hx,hy,7,5,58*ease(Math.min(1,q*2.2)),'#ffe08a',1-q,A,5);uRays(hx,hy,7,5,34*ease(Math.min(1,q*2.2)),'#ffffff',1-q,A+.45,3);uStar(hx,hy,16*(1-q),rgba('#ffffff',1-q));uWave(u,hit,.4,hx,hy+6,62,'#ffe08a',4);
    for(let i=0;i<12;i++){const an=uh(u,i,4)*6.2832,r=10+uh(u,i,5)*34,up=(50+uh(u,i,6)*40)*q-100*q*q;cx.fillStyle=rgba(i%2?'#8a6a3a':'#c0a070',1-q);cx.fillRect(Math.round(hx+Math.cos(an)*r),Math.round(hy+6+Math.sin(an)*r*.6-up),2,2)}ultOnce(u,'h',hit,()=>{shake=Math.max(shake,5)})}},
 /* 흑련 「마기 폭발」: 보랏빛 불꽃 가시가 둘레로 솟구친다. 마기가 많을수록 크고 많다 */
 heukryeon:{T:.7,over(u,x,y){const t=u.t,hit=.15,n=8+Math.round(u.mk)*2,R=40+u.mk*7;if(t<hit){disc(x,y-8,10+t*50,rgba('#8a3be0',.3));cx.strokeStyle=rgba('#e8c0ff',.9);cx.lineWidth=1.5;cx.beginPath();cx.arc(x,y-8,26-t*120,0,6.2832);cx.stroke();return}
    const lt=t-hit,q=lt/(u.T-hit),g=ease(Math.min(1,lt/.1));for(let i=0;i<n;i++){const an=i/n*6.2832+uh(u,i,1)*.3,bx=x+Math.cos(an)*R*.72*g,by=y+2+Math.sin(an)*R*.72*g*.6,h=(22+uh(u,i,2)*20+u.mk*3)*g*(1-q*.6),w=5+uh(u,i,3)*3;
      for(const [col,k] of [['#3a1060',1],['#8a3be0',.66],['#e8c0ff',.3]]){cx.beginPath();cx.moveTo(bx-w*k,by);cx.quadraticCurveTo(bx-w*k*.6+Math.sin(t*20+i)*2,by-h*.6,bx+Math.cos(an)*4,by-h*k);cx.quadraticCurveTo(bx+w*k*.6+Math.sin(t*20+i)*2,by-h*.6,bx+w*k,by);cx.fillStyle=rgba(col,.9*(1-q));cx.fill()}}
    uWave(u,hit,.4,x,y,R+22,'#b46be0',5);uWave(u,hit+.05,.4,x,y,R,'#ffffff',2);uUp(u,x,y,20,'#b46be0','#f0d8ff',R*2,.5,hit,hit+.3);ultOnce(u,'h',hit,()=>{shake=Math.max(shake,4+u.mk*.6)})}},
 /* 적령 「혈마공」: 핏빛 기둥이 솟고 혈기가 몸으로 모인다(켤 때) / 흩어진다(끌 때) */
 blood5:{T:.7,over(u,x,y){const t=u.t,q=t/u.T,H=70*ease(Math.min(1,t/.15))*(1-q);for(const [col,bw] of [['#6a0a18',15],['#e04050',9],['#ffd0d4',4]]){cx.beginPath();cx.moveTo(x-bw,y+2);for(let yy=0;yy<=H;yy+=6)cx.lineTo(x-bw*Math.pow(1-yy/(H+1),.6)*(1+.3*Math.sin(yy*.2-t*18)),y+2-yy);for(let yy=H;yy>=0;yy-=6)cx.lineTo(x+bw*Math.pow(1-yy/(H+1),.6)*(1+.3*Math.sin(yy*.2-t*18+2)),y+2-yy);cx.closePath();cx.fillStyle=rgba(col,.85*(1-q));cx.fill()}
    for(let i=0;i<26;i++){const an=uh(u,i,1)*6.2832,k=u.on?1-ease(Math.min(1,q*1.4)):ease(Math.min(1,q*1.4)),r=8+k*(30+uh(u,i,2)*34);cx.fillStyle=rgba(i%3?'#ff4a5a':'#ffd0d4',u.on?.4+q*.6:1-q);cx.fillRect(Math.round(x+Math.cos(an)*r),Math.round(y-8+Math.sin(an)*r*.7),2,2)}
    uWave(u,0,.4,x,y,56,'#ff4a5a',4);ultOnce(u,'h',0,()=>{shake=Math.max(shake,3)})}},
 /* 야희 「암영표」: 그림자가 일렁이고 비수 다섯 자루가 부채꼴로 날아간다 */
 sado5:{T:.55,over(u,x,y){const t=u.t,A=Math.atan2(u.ay,u.ax),q=t/u.T;for(let i=0;i<5;i++){const an=i*1.257+t*5;disc(x+Math.cos(an)*10,y-2+Math.sin(an)*5,6*(1-q),rgba('#120a1c',.6*(1-q)))}
    if(t>=.05){const lt=t-.05,g=Math.min(1,lt/.16),al=lt<.2?1:Math.max(0,1-(lt-.2)/(u.T-.25));for(let i=0;i<5;i++){const a=A+(i-2)*.2,d=14+g*130,px=x+Math.cos(a)*d,py=y-8+Math.sin(a)*d;uGlowLine(px-Math.cos(a)*34*g,py-Math.sin(a)*34*g,px,py,'#b070f0',4*al,al*.8);cx.save();cx.translate(px,py);cx.rotate(a);cx.fillStyle=rgba('#e8e0f8',al);cx.beginPath();cx.moveTo(7,0);cx.lineTo(-3,-2.6);cx.lineTo(-1,0);cx.lineTo(-3,2.6);cx.fill();cx.fillStyle=rgba('#d0a060',al);cx.fillRect(-7,-.8,5,1.6);cx.restore()}}
    ultOnce(u,'h',.05,()=>{shake=Math.max(shake,2)})}},
 /* 설리 「빙백신장」: 겨눈 자리에서 얼음 결정이 돋아나고 서리가 퍼진다 */
 ice5:{T:.9,over(u,x,y,W,ox,oy){const t=u.t,hit=.16;if(t<hit){const tx=x+u.ax*10,ty=y-8+u.ay*10;for(let i=0;i<6;i++){const an=i*1.047+t*8;cx.strokeStyle=rgba('#dff2ff',.9);cx.lineWidth=1;cx.beginPath();cx.moveTo(tx,ty);cx.lineTo(tx+Math.cos(an)*(4+t*50),ty+Math.sin(an)*(4+t*50));cx.stroke()}return}
    if(u.zx===undefined){const z=W.zones[W.zones.length-1];u.zx=z?z.x:u.x0+u.ax*60;u.zy=z?z.y:u.y0+u.ay*60;shake=Math.max(shake,4)}const zx=u.zx-ox,zy=u.zy-oy,lt=t-hit,al=lt<.45?1:Math.max(0,1-(lt-.45)/(u.T-hit-.45));
    if(lt<.2)uGlowLine(x,y-8,zx,zy-4,'#a0d8ff',5*(1-lt/.2)+1,1-lt/.2);
    const P=[];for(let i=0;i<9;i++){const an=i/9*6.2832+uh(u,i,1)*.4,r=i<3?10:34+uh(u,i,2)*8;P.push({x:zx+Math.cos(an)*r,y:zy+2+Math.sin(an)*r*.6,ts:i*.025,h:(i<3?26:14)+uh(u,i,3)*12,w:4+uh(u,i,4)*3,lean:(uh(u,i,5)-.5)*.5})}P.sort((a,b)=>a.y-b.y);
    for(const c of P){const g=lt-c.ts;if(g<0)continue;uCrystal(c.x,c.y,c.h*ease(Math.min(1,g/.1)),c.w,c.lean,al)}uWave(u,hit,.4,zx,zy,58,'#dff2ff',4);
    for(let i=0;i<14;i++){const an=uh(u,i,6)*6.2832,r=uh(u,i,7)*46,tw=Math.sin(t*14+i*2)*.5+.5;cx.fillStyle=rgba('#ffffff',tw*al);cx.fillRect(Math.round(zx+Math.cos(an)*r),Math.round(zy+Math.sin(an)*r*.6-6),1,1)}}},
 /* 소소 「타구봉법」: 봉이 크게 두 번 휘돌며 금빛 호를 긋는다 */
 beggar5:{T:.75,over(u,x,y){const t=u.t;[[.14,56,1],[.36,64,-1]].forEach(([tb,R,dir],k)=>{const lt=t-tb+.08;if(lt<0||lt>.36)return;const q=lt/.36,sw=ease(Math.min(1,lt/.16))*5.6*dir,a0=Math.atan2(u.ay,u.ax)-dir*2.4,a1=a0+sw,al=1-q*q;
      for(const [w,c,m] of [[9,'#ffd060',.45],[5,'#fff3c0',.8],[1.6,'#ffffff',1]]){cx.strokeStyle=rgba(c,al*m);cx.lineWidth=w;cx.beginPath();cx.ellipse(x,y-6,R,R*.68,0,Math.min(a0,a1),Math.max(a0,a1));cx.stroke()}
      if(lt<.2){const ex=x+Math.cos(a1)*R,ey=y-6+Math.sin(a1)*R*.68;cx.strokeStyle='#8a6a3a';cx.lineWidth=3;cx.beginPath();cx.moveTo(x,y-6);cx.lineTo(ex,ey);cx.stroke();cx.strokeStyle='#e8d0a0';cx.lineWidth=1;cx.stroke();uStar(ex,ey,6,rgba('#ffffff',.9))}
      uWave(u,tb,.3,x,y,R+10,'#ffd060',3);ultOnce(u,'h'+k,tb,()=>{shake=Math.max(shake,k?5:3)})});
    if(t>=.36){const q=(t-.36)/(u.T-.36);for(let i=0;i<14;i++){const an=uh(u,i,1)*6.2832,d=40+q*40;cx.fillStyle=rgba('#d8d0b8',1-q);cx.fillRect(Math.round(x+Math.cos(an)*d),Math.round(y+2+Math.sin(an)*d*.6-q*10),2,2)}}}},
 /* 당화린 「천기뇌」: 놓인 자리에서 기관이 톱니처럼 펼쳐지며 초록 불꽃이 튄다 */
 tang5:{T:.8,over(u,x,y,W,ox,oy){const t=u.t,hit=.15;if(t<hit)return;if(u.zx===undefined){const z=W.turrets[W.turrets.length-1];u.zx=z?z.x:u.x0+u.ax*50;u.zy=z?z.y:u.y0+u.ay*50;shake=Math.max(shake,3)}const zx=u.zx-ox,zy=u.zy-oy,lt=t-hit,q=lt/(u.T-hit),g=ease(Math.min(1,lt/.18));
    if(lt<.18)uGlowLine(x,y-8,zx,zy-4,'#8fe36a',4*(1-lt/.18)+1,1-lt/.18);
    uGround(zx,zy,()=>{for(const [r,n,sp,c] of [[26*g,10,5,'#c8f08a'],[40*g,14,-3,'#8fe36a']]){cx.save();cx.rotate(t*sp);cx.beginPath();for(let i=0;i<n*2;i++){const an=i/(n*2)*6.2832,rr=i%2?r:r*.82;i?cx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr):cx.moveTo(Math.cos(an)*rr,Math.sin(an)*rr)}cx.closePath();cx.strokeStyle=rgba(c,(1-q)*.95);cx.lineWidth=1.5;cx.stroke();cx.restore()}});
    for(let i=0;i<8;i++){const an=i*.7854+.3,d0=8*g,d1=(18+uh(u,i,1)*14)*g;cx.strokeStyle=rgba('#ffffff',1-q);cx.lineWidth=1;cx.beginPath();cx.moveTo(zx+Math.cos(an)*d0,zy-8+Math.sin(an)*d0);cx.lineTo(zx+Math.cos(an)*d1,zy-8+Math.sin(an)*d1);cx.stroke()}
    uWave(u,hit,.4,zx,zy,50,'#c8f08a',3);for(let i=0;i<14;i++){const an=uh(u,i,2)*6.2832,d=lt*(50+uh(u,i,3)*60);cx.fillStyle=rgba(i%2?'#8fe36a':'#ffffff',1-q);cx.fillRect(Math.round(zx+Math.cos(an)*d),Math.round(zy-6+Math.sin(an)*d*.7-lt*10),2,2)}}}};

function telegraph(f,ox,oy){
  const p=f.pat,q=Math.min(1,f.t/f.w),A=Math.atan2(f.ay,f.ax),x=f.x-ox,y=f.y-oy;cx.save();
  const R='rgba(255,70,60,',fill=(a)=>{cx.fillStyle=R+a+')';cx.fill()};
  if(p.k==='arc'){cx.beginPath();cx.moveTo(x,y);cx.arc(x,y,p.r,A-p.a/2,A+p.a/2);cx.closePath();fill(.16);cx.beginPath();cx.moveTo(x,y);cx.arc(x,y,p.r*q,A-p.a/2,A+p.a/2);cx.closePath();fill(.3)}
  else if(p.k==='dash'){cx.translate(x,y);cx.rotate(A);cx.fillStyle=R+'.14)';cx.fillRect(0,-p.wid/2,p.len,p.wid);cx.fillStyle=R+'.3)';cx.fillRect(0,-p.wid/2,p.len*q,p.wid)}
  else if(p.k==='slam'||p.k==='leap'){const X=p.k==='leap'?f.tx-ox:x,Y=p.k==='leap'?f.ty-oy:y;cx.beginPath();cx.arc(X,Y,p.r,0,6.2832);fill(.14);cx.strokeStyle=R+'.6)';cx.lineWidth=1;cx.stroke();cx.beginPath();cx.arc(X,Y,p.r*q,0,6.2832);fill(.28)}
  else if(p.k==='shot'&&p.line){cx.strokeStyle=R+(.25+q*.4)+')';cx.lineWidth=1;for(let i=0;i<p.n;i++){const a=A+(i-(p.n-1)/2)*p.fan;cx.beginPath();cx.moveTo(x,y-4);cx.lineTo(x+Math.cos(a)*130,y-4+Math.sin(a)*130);cx.stroke()}}
  else{cx.beginPath();cx.arc(x,y-4,6+q*8,0,6.2832);cx.strokeStyle=R+(.3+q*.5)+')';cx.lineWidth=1.5;cx.stroke()}
  cx.restore()}

function drawWorld(W,dt){
  const m=W.map,p=W.pl,MW=m.w*TS,MH=m.h*TS;tick+=dt;
  // 카메라
  // 아래쪽 4할은 조작 단추가 덮으므로, 인물이 늘 화면 위쪽 4할쯤에 오게 잡는다 (지도 아래로 더 내려가 빈 곳이 보여도 된다)
  // 12/15 휴대폰: 지도가 화면 아래 8할 넘게까지 내려온다(단추는 반투명으로 지도 위에)
  let tx=p.x-VW/2,ty=p.y-VH*.42;tx=MW<=VW?(MW-VW)/2:clamp(tx,0,MW-VW);{const wv=document.body.classList.contains('wv'),bot=wv?.6:.86;ty=MH<=VH-16&&wv?(MH-VH)/2-8:!wv&&MH<=VH*bot?(MH-VH*bot)/2:clamp(ty,-24,Math.max(-24,MH-VH*bot))}if(camX>1e8){camX=tx;camY=ty}camX+=(tx-camX)*Math.min(1,dt*12||1);camY+=(ty-camY)*Math.min(1,dt*12||1);
  let ox=Math.round(camX),oy=Math.round(camY);if(shake>0){ox+=Math.round((Math.random()-.5)*shake);oy+=Math.round((Math.random()-.5)*shake);shake=Math.max(0,shake-dt*22)}if(typeof HOX!=='undefined'){HOX=ox;HOY=oy}
  cx.fillStyle='#14161a';cx.fillRect(0,0,VW,VH);
  cx.drawImage(ground(m)[Math.floor(tick*1.6)%2],-ox,-oy);if(m.rgRoom)drawTorches(m,ox,oy);
  const US=ultShow&&W.freeze<=0?ultShow:null;if(US){US.t+=dt;if(p.st==='cast'&&(p.fx||p.fy)){US.ax=p.fx;US.ay=p.fy}   // 기술이 나가는 동안은 실제로 겨눈 방향을 따라간다
    if(US.t>=US.T)ultShow=null;else if(US.hd)hdDim(US);else US.fx.under(US,p.x-ox,p.y-oy)}
  if(W.freeze<=0){for(const k of SKS)k.t+=dt;SKS=SKS.filter(k=>k.t<k.T)}if(!(typeof hdOn==='function'&&hdOn(W)))for(const k of SKS)if(k.fx.under)k.fx.under(k,p.x-ox,p.y-oy,W,ox,oy);
  // 문
  for(const d of m.doors){const shut=d.back||(d.exit&&W.locked),im=IM.ob_fence;
    if(d.dir){rgDoor(W,d,shut,im,ox,oy);continue}
    if(shut&&im){for(let x=d.x;x<d.x+d.w;x+=16)cx.drawImage(im,x-ox,d.y+d.h-18-oy,16,14)}
    else if(d.exit){const b=Math.sin(tick*5)*2;tri(d.x+d.w/2-ox,d.y+d.h+8+b-oy,'#ffe08a')}}
  if(m.spots)rgSpots(W,ox,oy);
  if(!m.room&&m.exits.length){const e=m.exits[0];const b=Math.sin(tick*4)*2;tri(e.x+e.w/2-ox,e.y+e.h+8+b-oy,'#ffe08a');txt(REGION[m.reg]?REGION[m.reg].dun.n:'던전',e.x+e.w/2-ox,e.y+e.h+24+b-oy,'#ffe08a',9)}
  // 독안개
  for(const h of W.haz||[]){const q=Math.min(1,h.t/h.w),x=h.x-ox,y=h.y-oy,blink=q>.75&&Math.floor(tick*18)%2?.12:0;cx.save();   // 바닥 예고 공격: 옅은 자리 + 차오르는 속 + 테두리(터지기 직전에 깜빡인다)
    if(h.k==='c'){cx.beginPath();cx.arc(x,y,h.r,0,6.2832);cx.fillStyle=rgba(h.col,.14+blink);cx.fill();cx.strokeStyle=rgba(h.col,.75);cx.lineWidth=1;cx.stroke();cx.beginPath();cx.arc(x,y,h.r*q,0,6.2832);cx.fillStyle='rgba(255,70,60,'+(.26+blink)+')';cx.fill()}
    else{cx.translate(x,y);cx.rotate(h.a);cx.fillStyle=rgba(h.col,.13+blink);cx.fillRect(0,-h.wid/2,h.len,h.wid);cx.strokeStyle=rgba(h.col,.6);cx.lineWidth=1;cx.strokeRect(0,-h.wid/2,h.len,h.wid);cx.fillStyle='rgba(255,70,60,'+(.26+blink)+')';cx.fillRect(0,-h.wid/2*q,h.len,h.wid*q)}
    cx.restore()}
  if(W.rgMk&&W.rgMk.length)rgMkDraw(ox,oy,tick);   // 우두머리 낙인
  for(const z of W.zones){const a=Math.min(1,(z.T-z.t)*2)*.22;disc(z.x-ox,z.y-oy,z.r,rgba(z.col,a));for(let i=0;i<7;i++){const an=i*.9+tick*(i%2?1:-1)*.7,r=z.r*(.3+((i*37)%10)/16);disc(z.x+Math.cos(an)*r-ox,z.y+Math.sin(an)*r-oy,5,rgba(z.col,a*1.3))}}
  for(const F of W.fields){const a=Math.min(1,(F.T-F.t)*2),x=F.x-ox,y=F.y-oy;disc(x,y,F.r,rgba(F.col,.13*a));cx.strokeStyle=rgba(F.col,.7*a);cx.lineWidth=1.5;cx.beginPath();cx.arc(x,y,F.r,0,6.2832);cx.stroke();cx.setLineDash([4,5]);cx.beginPath();cx.arc(x,y,F.r*.6,tick,tick+6.2832);cx.stroke();cx.setLineDash([])}
  for(const f of W.foes)if(!f.dead&&f.st==='wind'&&f.pat)telegraph(f,ox,oy);
  // 세로 순서대로
  const L=[];
  for(const o of m.objs){if(o.x<ox-90||o.x>ox+VW+90||o.y<oy-10||o.y>oy+VH+130)continue;L.push({y:o.y,o})}
  for(const m of (W.mines||[])){const x=Math.round(m.x-ox),y=Math.round(m.y-oy);disc(x,y,4,'#2a2420');cx.fillStyle=tick*4%1<.5?'#ff6a4a':'#ffd24a';cx.fillRect(x-1,y-1,2,2)}   // 당소뢰의 지뢰
  if(typeof n3Draw==='function')n3Draw(W,ox,oy);   // 3기 장치 상태(46_new5c.js)
  for(const f of W.foes)L.push({y:f.y,f});for(const t of W.turrets)L.push({y:t.y,t});L.push({y:p.y,p});L.sort((a,b)=>a.y-b.y);
  for(const it of L){
    if(it.t){const t=it.t,x=Math.round(t.x-ox),y=Math.round(t.y-oy),C=W.party[t.mi]?W.party[t.mi].c.c:'#8fe36a';shadow(x,y,5);cx.fillStyle='#2a2420';cx.fillRect(x-5,y-9,10,9);cx.fillStyle='#5a4a38';cx.fillRect(x-4,y-8,8,7);cx.fillStyle=C;cx.fillRect(x-2,y-12,4,4);cx.fillStyle='#fff';cx.fillRect(x-1,y-11,2,2);cx.fillStyle='#1a1420';cx.fillRect(x-6,y+2,12,2);cx.fillStyle=C;cx.fillRect(x-6,y+2,Math.max(0,12*t.T/t.o.T),2)}
    else if(it.o&&it.o.npc){const o=it.o;shadow(o.x-ox,o.y-oy,5);sprite(o.npc,0,1,o.x-ox,o.y-oy);txt(o.name,o.x-ox,o.y-32-oy,'#ffe08a',9)}
    else if(it.o){const o=it.o,im=IM['ob_'+o.k];if(!im)continue;const w=im.width/ART,h=im.height/ART;
      if(o.fire){disc(o.x-ox,o.y-6-oy,16+Math.sin(tick*9)*2,'rgba(255,170,60,.14)')}
      cx.drawImage(im,Math.round(o.x-w/2-ox),Math.round(o.y-h+1-oy),w,h)}
    else if(it.f&&it.f.dmy){const f=it.f,x=f.x-ox,y=f.y-oy,im=IM.ob_dummy;if(f.dead||!im)continue;const w=im.width/ART,h=im.height/ART,wb=f.flash>0?Math.round(Math.sin(tick*60)*1.5):0;shadow(x,y,6);cx.drawImage(im,Math.round(x-w/2+wb),Math.round(y-h+1),w,h);
      if(f.flash>0){cx.globalAlpha=Math.min(.7,f.flash/.1);cx.drawImage(white('ob_dummy'),Math.round(x-w/2+wb),Math.round(y-h+1),w,h);cx.globalAlpha=1}
      txt('허수아비',x,y-h-3,'#ffe08a',9);if(f.dps>0)txt('초당 '+Math.round(f.dps),x,y-h-13,'#fff',9)}
    else if(it.f){const f=it.f,e=f.e,x=f.x-ox,y=f.y-oy;
      const art=(f.ph&&e.art2)||e.art;
      if(f.dead){cx.globalAlpha=Math.max(0,f.deadT/.45);sprite(art,dirOf(f.dx,f.dy),1,x,y,{flash:1});cx.globalAlpha=1;continue}
      if(e.boss&&f.st!=='spawn'){cx.globalAlpha=.16+Math.sin(tick*4)*.05;disc(x,y-1,e.r+9+Math.sin(tick*4)*2,f.ph?'#ff5a4a':(e.elem?ELEM[e.elem].c:'#d8dce4'));cx.globalAlpha=1}
      if(f.st==='spawn'){const q=f.t/.7;disc(x,y-4,10*(1-q)+3,'rgba(255,255,255,'+(.5*(1-q))+')');cx.globalAlpha=q}
      if(f.curse&&f.st!=='spawn'){const pu=Math.sin(tick*7);cx.globalAlpha=.34+pu*.1;disc(x,y-1,e.r+8+pu*1.5,'#ff2020');cx.globalAlpha=1;cx.strokeStyle='rgba(255,70,70,.9)';cx.lineWidth=1;cx.beginPath();cx.arc(x,y-1,e.r+9+pu*1.5,0,6.2832);cx.stroke()}   // 저주받은 적: 붉은 기운
      if(f.afx)rgAfxUnder(f,x,y,tick);
      shadow(x,y,e.r);
      const fr=f.mv?[0,1,2,1][Math.floor(tick*8+f.hx)%4]:1,wob=f.st==='wind'?Math.round(Math.sin(tick*40)*1):0;
      sprite(art,dirOf(f.dx,f.dy),fr,x+wob,y,{flash:f.flash>0,z:f.z,sq:f.flash>0?Math.min(1,f.flash/.1):0});cx.globalAlpha=1;if(f.curse&&f.st!=='spawn'){cx.globalCompositeOperation='source-atop';cx.globalCompositeOperation='source-over';cx.fillStyle='rgba(255,40,40,.9)';cx.font='7px G9,monospace';cx.textAlign='center';cx.fillText('저주',x,y-e.r-22)}
      if(f.afx)rgAfxTag(f,x,y);if(f.sk&&typeof sectFoeDraw==='function')sectFoeDraw(f,x,y);
      if(e.guard&&guardUp(f)){const a=Math.atan2(f.dy,f.dx),G=e.guard;cx.strokeStyle='rgba(200,214,240,.9)';cx.lineWidth=3;cx.beginPath();cx.arc(x,y-7,e.r+10,a-G.arc/2,a+G.arc/2);cx.stroke();cx.strokeStyle='rgba(120,136,170,.9)';cx.lineWidth=1;cx.beginPath();cx.arc(x,y-7,e.r+12,a-G.arc/2,a+G.arc/2);cx.stroke()}
      if(f.stunT>0){cx.fillStyle='#ffe45a';for(let i=0;i<3;i++)cx.fillRect(Math.round(x+Math.cos(tick*7+i*2.1)*7),Math.round(y-e.r*2-16+Math.sin(tick*7+i*2.1)*2),2,2)}
      {let n=0;const dot=(c)=>{cx.fillStyle='#1a1420';cx.fillRect(Math.round(x-9+n*5),Math.round(y+4),4,4);cx.fillStyle=c;cx.fillRect(Math.round(x-8+n*5),Math.round(y+5),2,2);n++};if(f.psnT>0)dot('#8fe36a');if(f.bldT>0)dot('#e04050');if(f.frzT>0||f.slowT>0)dot('#a0d8ff');if(f.ddnT>0)dot('#e0c060');if(f.lightT>0)dot('#fff3a0');if(f.unbT>0)dot('#b8d8f0');if(f.sealT>0)dot('#f08070');if(f.plum>=3)dot('#f29ab8')}
      if(f.markT>0){const b=Math.sin(tick*8)*1.5;cx.strokeStyle='#d0a060';cx.lineWidth=1.5;cx.beginPath();cx.arc(x,y-e.r-4,e.r+6+b,0,6.2832);cx.stroke();cx.beginPath();cx.moveTo(x-4,y-e.r-4);cx.lineTo(x+4,y-e.r-4);cx.moveTo(x,y-e.r-8);cx.lineTo(x,y-e.r);cx.stroke()}
      if(f.openT>0){cx.strokeStyle='rgba(255,220,110,'+(.5+Math.sin(tick*12)*.3)+')';cx.lineWidth=1.5;cx.strokeRect(Math.round(x-e.r-3),Math.round(y-e.r*2-8),e.r*2+6,e.r*2+12)}
      if(e.boss&&f.grog>0){cx.fillStyle='#1a1420';cx.fillRect(x-12,y+10,24,3);cx.fillStyle='#f0a040';cx.fillRect(x-11,y+11,22*f.grog/100,1)}
      if(f.frzT>0){cx.globalAlpha=.45;cx.fillStyle='#a0d8ff';cx.fillRect(Math.round(x-e.r-1),Math.round(y-e.r*2-6),e.r*2+2,e.r*2+8);cx.globalAlpha=1}
      if(!e.boss&&(f.hp<f.max||f.aggro)){const bw=16,by=y-(IM[e.art]?IM[e.art].height/4/ART:24)-1;cx.fillStyle='#1a1420';cx.fillRect(x-bw/2-1,by-1,bw+2,4);cx.fillStyle=e.elem?ELEM[e.elem].c:'#d8dce4';cx.fillRect(x-bw/2,by,Math.max(0,bw*f.hp/f.max),2);const dl=f.lv-W.party[W.act].lv;txt(String(f.lv),x-bw/2-5,by+4,dl>=3?'#ff6a5a':dl>=1?'#ffb04a':'#d8dce4',7)}}
    else{const M=W.party[W.act],C=M.c,x=p.x-ox,y=p.y-oy;if(p.hide||W.over)continue;
      shadow(x,y,5);dgDraw(W,ox,oy);if(p.st==='dodge')cx.globalAlpha=.72+Math.sin(tick*60)*.12;   // 12/17 회피: 캐릭터 색 잔상(63_dodge) · 무적 동안 옅게 반짝
      if(p.inv>0&&p.st!=='dodge'&&p.st!=='cast'&&Math.floor(tick*20)%2)cx.globalAlpha=.5;
      const fr=p.st==='atk'?(p.t<p.h.w?0:2):p.mv?[0,1,2,1][Math.floor(tick*9)%4]:1,lx=p.st==='atk'?p.fx*2:0,ly=p.st==='atk'?p.fy*2:0;
      const mo=atkMoOff(p),fd=p.lg&&p.st!=='dodge'?dirOf(Math.cos(p.lg.a),Math.sin(p.lg.a)):dirOf(p.fx,p.fy),fr2=p.lg?(p.lg.t<p.lg.T*.4?0:2):fr;   // 12/17 공격 모션: 쏜 쪽을 보며 내딛었다 돌아온다
      if(typeof mixPose==='function')mixPose(W,fd,fr2,x+lx+mo[0],y+ly+mo[1]);
      sprite(C.art,fd,fr2,x+lx+mo[0],y+ly+mo[1]);cx.globalAlpha=1;
      if(p.aiming&&W.aimMode==='drag'){const R=C.combo[0].rng;cx.strokeStyle='rgba(255,255,255,.45)';cx.lineWidth=1;cx.setLineDash([3,3]);cx.beginPath();cx.moveTo(x+p.aimx*10,y-5+p.aimy*10);cx.lineTo(x+p.aimx*R,y-5+p.aimy*R);cx.stroke();cx.setLineDash([]);disc(x+p.aimx*R,y-5+p.aimy*R,2,'rgba(255,255,255,.7)')}
      if(p.parryT>0){cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.arc(x,y-8,14,tick*9,tick*9+4.2);cx.stroke();cx.strokeStyle=C.c;cx.beginPath();cx.arc(x,y-8,17,-tick*7,-tick*7+3.4);cx.stroke()}
      if(M.bAtkT>0||M.bHasteT>0||M.jbT>0){cx.strokeStyle=rgba(C.c,.5+Math.sin(tick*10)*.25);cx.lineWidth=1;cx.beginPath();cx.ellipse(x,y+1,9,4,0,0,6.2832);cx.stroke()}
      if(C.stk){const full=M.stk>=C.stk.n;txt(C.stk.name+' '+M.stk,x,y-33,full?'#fff':C.c,full?9:7)}
      if(M.brk>=BRK_MAX){const a=.5+Math.sin(tick*5)*.25;cx.strokeStyle=rgba('#ffe45a',a);cx.lineWidth=1.5;cx.beginPath();cx.ellipse(x,y+1,12+Math.sin(tick*5)*1.5,5.5,0,0,6.2832);cx.stroke();cx.strokeStyle=rgba(C.c,a*.8);cx.lineWidth=1;cx.beginPath();cx.ellipse(x,y+1,15,7,0,0,6.2832);cx.stroke()}   // 풀돌: 발밑에 금빛 기운
      if(M.formT>0||M.mode){const a=.35+Math.sin(tick*12)*.2;cx.strokeStyle=rgba(C.c,a+.3);cx.lineWidth=2;cx.beginPath();cx.ellipse(x,y+1,11,5,0,0,6.2832);cx.stroke();disc(x,y-9,13,rgba(C.c,a*.35))}
      if(C.gauge){const n=Math.floor(M.maki);for(let i=0;i<5;i++){cx.fillStyle='#1a1420';cx.fillRect(Math.round(x-12+i*5),Math.round(y-36),4,4);cx.fillStyle=i<n?C.c:'#3a3040';cx.fillRect(Math.round(x-11+i*5),Math.round(y-35),2,2)}}
      if(p.shield>0){cx.strokeStyle='rgba(255,220,110,'+(.5+Math.sin(tick*8)*.2)+')';cx.lineWidth=1.5;cx.beginPath();cx.arc(x,y-8,12,0,6.2832);cx.stroke()}}}
  // 탄
  for(const s of W.shots){const x=s.x-ox,y=s.y-oy;
    if(s.side==='e'){disc(x,y,s.r+2.5,'rgba(255,60,50,.35)');disc(x,y,s.r+.5,s.col);disc(x,y,s.r-1.5,'#fff')}
    else if(typeof hdOn==='function'&&hdOn(W)){}
    else{const q=Math.max(0,s.life/s.T),C=(W.party[s.mi]||W.party[W.act]).c.c;cx.save();cx.translate(x,y);cx.rotate(s.a);cx.globalAlpha=.35+q*.65;if(s.awk){disc(0,0,(s.r||5)+3,'rgba(255,236,150,.3)');cx.scale(1.4,1.4)}   // 각성한 인물의 탄: 금빛 테두리, 크게
      
      if(s.fx==='orb'||(typeof SGS!=='undefined'&&SGS[s.fx])){disc(0,0,s.r+1.5,s.col||C);disc(0,0,s.r*.5,'#fff')}
      else if(s.fx==='petal'){cx.fillStyle=s.col||C;cx.beginPath();cx.ellipse(0,0,4,2,0,0,6.2832);cx.fill()}
      else if(s.fx==='blade'){cx.strokeStyle=s.col||C;cx.lineWidth=2.5;cx.beginPath();cx.arc(-3,0,s.r*1.1+2,-1.2,1.2);cx.stroke()}
      else if(s.fx==='thrust'){cx.fillStyle=s.col||C;cx.fillRect(-16,-1.5,20,3);cx.fillStyle='#fff';cx.fillRect(-10,-.5,16,1)}
      else if(s.fx==='shard'){cx.fillStyle='#a0d8ff';cx.beginPath();cx.moveTo(5,0);cx.lineTo(-3,-2.5);cx.lineTo(-6,0);cx.lineTo(-3,2.5);cx.fill();cx.fillStyle='#fff';cx.fillRect(-2,-.5,5,1)}
      else if(s.fx==='needle'){cx.fillStyle='#e8d0ff';cx.fillRect(-6,-.5,8,1);cx.fillStyle=C;cx.fillRect(-9,-.5,4,1)}
      else if(s.fx==='palm'){cx.fillStyle='rgba(255,214,110,.55)';cx.beginPath();cx.ellipse(0,0,s.r*.75,s.r*1.1,0,0,6.2832);cx.fill();cx.fillStyle='rgba(255,250,220,.9)';cx.beginPath();cx.ellipse(1,0,s.r*.35,s.r*.6,0,0,6.2832);cx.fill();cx.translate(-s.r,0);crescent(s.r*1.6,2,1.0,'#fff3c0')}
      else{cx.translate(-s.r*1.6,0);crescent(s.r*2.2,s.r*.55,1.0,C);cx.translate(1.5,0);crescent(s.r*2.2,s.r*.3,.95,'#fff')}
      cx.restore()}}
  if(!(typeof hdOn==='function'&&hdOn(W)))for(const k of SKS)k.fx.over(k,p.x-ox,p.y-oy,W,ox,oy);
  if(US&&ultShow&&!US.hd)US.fx.over(US,p.x-ox,p.y-oy);
  // 이펙트
  for(const f of FX){f.t=(f.t||0)+dt;const q=Math.min(1,f.t/f.T),x=f.x-ox,y=f.y-oy;
    if(f.k==='num'){cx.globalAlpha=q>.7?(1-q)/.3:1;txt(String(f.s),x,y-q*(f.slow?10:14),f.c,f.huge?13:f.big?11:f.small?7:9,f.big?'G11':'G9');cx.globalAlpha=1}
    else if(f.k==='ghost'){cx.globalAlpha=.5*(1-q*.6);sprite(f.art,0,1,x,y,{flash:Math.floor(tick*20)%2});cx.globalAlpha=1}
    else if(f.k==='spark'){cx.fillStyle='#fff';const r=f.big?5+q*10:3+q*5;cx.fillRect(x-r,y-.5,r*2,1);cx.fillRect(x-.5,y-r,1,r*2);if(f.big){cx.globalAlpha=1-q;cx.strokeStyle=f.c||'#fff';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(x-r*.7,y-r*.7);cx.lineTo(x+r*.7,y+r*.7);cx.moveTo(x+r*.7,y-r*.7);cx.lineTo(x-r*.7,y+r*.7);cx.stroke();cx.globalAlpha=1}}
    else if(f.k==='ring'){cx.globalAlpha=(1-q)*(ultShow||SKS.length?.22:1);if(f.fill)disc(x,y,f.r*(.5+q*.5),f.c);cx.globalAlpha=1-q;cx.strokeStyle=f.c;cx.lineWidth=2;cx.beginPath();cx.arc(x,y,f.r*(.3+q*.7),0,6.2832);cx.stroke();cx.globalAlpha=1}
    else if(f.k==='bit'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=90*dt;cx.globalAlpha=1-q;cx.fillStyle=f.c;cx.fillRect(Math.round(x),Math.round(y),2,2);cx.globalAlpha=1}
    else if(f.k==='cut'){cx.globalAlpha=1-q;cx.strokeStyle='#fff';cx.lineWidth=2;const l=14+q*6,c=Math.cos(f.a),s=Math.sin(f.a);cx.beginPath();cx.moveTo(x-c*l,y-s*l);cx.lineTo(x+c*l,y+s*l);cx.stroke();cx.strokeStyle=f.c;cx.lineWidth=1;cx.beginPath();cx.moveTo(x-c*l*.7,y-s*l*.7+1);cx.lineTo(x+c*l*.7,y+s*l*.7+1);cx.stroke();cx.globalAlpha=1}
    else if(f.k==='line'){const w=(f.w||6)*.7;cx.globalAlpha=(1-q)*.8;cx.lineCap='round';cx.strokeStyle=f.c||'#fff';cx.lineWidth=w*(1-q)+2;cx.beginPath();cx.moveTo(x,y);cx.lineTo(f.x2-ox,f.y2-oy);cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=w*.45*(1-q)+1;cx.stroke();cx.lineCap='butt';cx.globalAlpha=1}
    else if(f.k==='arc'){cx.globalAlpha=(1-q)*.8;cx.strokeStyle=f.c;cx.lineWidth=3;cx.beginPath();cx.arc(x,y,f.r*(.7+q*.3),f.a-f.w/2,f.a+f.w/2);cx.stroke();cx.globalAlpha=1}
    else if(f.k==='swing'){if(f.fx!=='needle'){cx.save();cx.translate(p.x-ox,p.y-6-oy);cx.rotate(f.a-.5+q*1.0);cx.globalAlpha=(1-q)*.9;crescent(f.fin?22:17,f.fin?7:5,1.25,'#fff');cx.restore();cx.globalAlpha=1}}
    else if(f.k==='pillar'){cx.globalAlpha=(1-q)*.7;cx.fillStyle=f.c;const w=10*(1-q)+2;cx.fillRect(x-w/2,y-80,w,84);cx.globalAlpha=1}}
  FX=FX.filter(f=>f.t<f.T);
  // 화면 덮기
  if(redT>0){redT-=dt;cx.fillStyle='rgba(220,40,30,'+(redT*.9)+')';cx.fillRect(0,0,VW,VH)}
  if(justT>0){justT-=dt;cx.fillStyle='rgba(190,220,255,'+(justT*.5)+')';cx.fillRect(0,0,VW,VH)}
  if(jcut){jcut.t+=dt;const q=Math.min(1,jcut.t/.16),h=118,y0=Math.round(VH*.2),ids=[jcut.a,jcut.b].concat(jcut.c?[jcut.c]:[]),K=ids.length,sl=VW*.08;
    cx.fillStyle='rgba(8,8,14,'+(.6*q)+')';cx.fillRect(0,0,VW,VH);
    const edge=i=>i<=0?-sl:i>=K?VW+sl:VW*i/K;   // 칸 경계(가운데 기준). 위는 오른쪽으로, 아래는 왼쪽으로 기울인다
    ids.forEach((id,i)=>{const C=CHARS[id],x0=edge(i),x1=edge(i+1),mid=(Math.max(0,x0)+Math.min(VW,x1))/2,dir=i===0?-1:i===K-1?1:0;cx.save();cx.beginPath();cx.moveTo(x0+sl,y0);cx.lineTo(x1+sl,y0);cx.lineTo(x1-sl,y0+h);cx.lineTo(x0-sl,y0+h);cx.closePath();cx.clip();
      cx.fillStyle=C.c;cx.fillRect(0,y0,VW,h);cx.fillStyle='rgba(10,10,18,.35)';cx.fillRect(0,y0,VW,h);
      for(let n=0;n<10;n++){const ly=y0+hash(n,3,9+i)*h,lx=((hash(n,5,9)*VW*2+jcut.t*(500+n*60)*(i%2?-1:1))%(VW*1.6)+VW*1.6)%(VW*1.6)-VW*.3;cx.fillStyle='rgba(255,255,255,'+(.12+hash(n,7,9)*.25)+')';cx.fillRect(lx,ly,30+hash(n,8,9)*60,1)}
      const il=typeof liveIl==='function'?liveIl(C.id,{g:1.5,sp:2}):IM['il_'+C.id],m=ILM[C.id];if(il&&m){const bb=m.bust,z=1.14-.14*Math.min(1,jcut.t/.8),dw=Math.max(VW*(K===3?.5:.62),h*bb[2]/bb[3])*z,dh=dw*bb[3]/bb[2],dx=mid-dw/2+dir*VW*.5*(1-q)-dir*VW*(K===3?.07:-.02),dy=dir===0?y0+(h-dh)/2-h*(1-q):y0+(h-dh)/2,k=il.width/640;cx.imageSmoothingEnabled=true;cx.drawImage(il,bb[0]*k,bb[1]*k,bb[2]*k,bb[3]*k,dx,dy,dw,dh);cx.imageSmoothingEnabled=false}
      else{const im=IM[C.art];if(im){const fw=im.width/3,fh=im.height/4;cx.drawImage(im,fw,0,fw,fh*.62,mid-fw,y0+h-fh*.62*2,fw*2,fh*.62*2)}}
      cx.restore();if(i>0){cx.strokeStyle='#fff6d0';cx.lineWidth=2;cx.beginPath();cx.moveTo(x0+sl,y0);cx.lineTo(x0-sl,y0+h);cx.stroke()}});
    cx.fillStyle='rgba(255,246,208,.6)';cx.fillRect(0,y0,VW,2);cx.fillRect(0,y0+h-2,VW,2);
    cx.textAlign='center';cx.font='16px G11';cx.lineWidth=3;cx.strokeStyle='#1a1420';const ty=y0+h+20;cx.strokeText('합격 「'+jcut.n+'」',VW/2,ty);cx.fillStyle='#ffe45a';cx.fillText('합격 「'+jcut.n+'」',VW/2,ty);
    cx.font='9px G9';cx.lineWidth=2;const s2=ids.map(id=>CHARS[id].n).join(' × '),s3=jcut.bn;cx.strokeText(s2,VW/2,ty+14);cx.fillStyle='#fff';cx.fillText(s2,VW/2,ty+14);cx.strokeText(s3,VW/2,ty+26);cx.fillStyle='#ffe9a0';cx.fillText(s3,VW/2,ty+26);cx.textAlign='left';
    if(W.freeze<=0)jcut=null}
  if(cutin){cutin.t+=dt;const C=W.party[cutin.mi].c,q=Math.min(1,cutin.t/.18),il=typeof liveIl==='function'?liveIl(C.id,{g:1.6,sp:2.2}):IM['il_'+C.id],m=ILM[C.id],h=il?Math.round(VH*.36):64,y0=Math.round(VH*(il?.2:.3));
    cx.fillStyle='rgba(8,8,14,'+(.55*q)+')';cx.fillRect(0,0,VW,VH);cx.fillStyle=C.c;cx.fillRect(0,y0,VW,h*q);
    if(il&&m){ // 일러스트 컷인: 상반신이 왼쪽에서 미끄러져 들어오며 살짝 당겨진다 + 속도선
      const b=m.bust,z=1.16-.16*Math.min(1,cutin.t/.75),dw=Math.max(VW*.86,h*b[2]/b[3])*z,dh=dw*b[3]/b[2],dx=-VW*.5*(1-q)+VW*.02-(z-1)*20,dy=y0+(h-dh)/2;
      cx.save();cx.beginPath();cx.rect(0,y0,VW,h*q);cx.clip();cx.fillStyle='rgba(10,10,18,.35)';cx.fillRect(0,y0,VW,h);
      {const g=cx.createLinearGradient(0,y0,VW,y0);g.addColorStop(0,rgba(C.c,.85));g.addColorStop(.6,rgba(C.c,.35));g.addColorStop(1,'rgba(10,10,18,.6)');cx.fillStyle=g;cx.fillRect(0,y0,VW,h)}
      for(let i=0;i<26;i++){const ly=y0+hash(i,3,9)*h,lx=((hash(i,5,9)*VW*2+cutin.t*(520+i*70))%(VW*1.6))-VW*.3;cx.fillStyle=i%3?'rgba(255,255,255,'+(.14+hash(i,7,9)*.3)+')':rgba(C.c,.7);cx.fillRect(lx,ly,30+hash(i,8,9)*70,i%4?1:2)}
      cx.imageSmoothingEnabled=true;{const k=il.width/640;cx.drawImage(il,b[0]*k,b[1]*k,b[2]*k,b[3]*k,dx,dy,dw,dh)};cx.imageSmoothingEnabled=false;
      const sx=VW*(cutin.t/.5)*1.4-VW*.3;const lg=cx.createLinearGradient(sx,0,sx+40,0);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(.5,'rgba(255,255,255,.35)');lg.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=lg;cx.fillRect(sx,y0,40,h);cx.restore()}
    else{const im=IM[C.art];if(im){const fw=im.width/3,fh=im.height/4;cx.drawImage(im,fw,0,fw,fh*.62,Math.round(-70+q*82),y0+h-fh*.62*1.5,fw*1.5,fh*.62*1.5)}}
    {const mx=W.party[cutin.mi].brk>=BRK_MAX;cx.fillStyle=mx?'rgba(255,228,90,.9)':'rgba(255,255,255,.25)';cx.fillRect(0,y0+h*q-3,VW,3);cx.fillRect(0,y0,VW,2);if(mx){cx.fillRect(0,y0-3,VW,1);cx.fillRect(0,y0+h*q+1,VW,1);cx.font='13px G11';cx.textAlign='left';cx.lineWidth=3;cx.strokeStyle='#1a1420';cx.strokeText('極',6,y0+16);cx.fillStyle='#ffe45a';cx.fillText('極',6,y0+16)}}
    cx.textAlign='right';cx.font='16px G11';cx.lineWidth=3;cx.strokeStyle='#1a1420';{const un=fmUlt(W.party[cutin.mi]).n;cx.strokeText(un,VW-8+(1-q)*40,y0+h-30);cx.fillStyle='#fff';cx.fillText(un,VW-8+(1-q)*40,y0+h-30)}
    cx.font='9px G9';cx.lineWidth=2;cx.strokeText(C.sect+' · '+C.n,VW-8,y0+h-14);cx.fillStyle='#fff';cx.fillText(C.sect+' · '+C.n,VW-8,y0+h-14);
    if(W.freeze<=0)cutin=null}
}
