/* ───────── 분위기 층 ─────────
   도트 화면(#cv) 바로 위, 이펙트 층(#hd) 아래에 화면 해상도의 캔버스(#am)를 하나 더 얹어 빛과 공기를 그린다.
   · 지방마다 빛 색(왼쪽 위에서 드는 빛 + 반대쪽 그늘)과 날리는 것(잎·꽃잎·먼지·안개·비·불티·반딧불)이 다르다
   · 던전·무극천·신병총 같은 방 안은 어둡게 덮고, 인물·등불·모닥불·우두머리 둘레만 밝힌다
   · 화면 가장자리를 살짝 어둡게(비네트)
   가볍게 그리기(12/4): 절반 해상도 · 세 장에 한 번 · 도트 캔버스의 CSS 필터 없음(처음에는 필터로 색감을 줬는데 폰이 뜨거워져 뺐다. AMB·AM_ROOM 의 f 값은 이제 쓰지 않는다)
   인물·적·바닥 그림은 건드리지 않는다. 컷인이 뜨는 동안은 물러난다. 설정(도움말 창)에서 끌 수 있다(gf_am). */
let ac=null,ax=null,AK=2,amMode='on',AP=[],amKey='',amMask=null,amMx=null,amFade=1,amCamX=0,amCamY=0;
const AMB={shaanxi:{c:'#ffd9a0',p:'leaf',f:'saturate(1.12) contrast(1.05) sepia(.1)',sun:1},henan:{c:'#ffe6b0',p:'dust',f:'saturate(1.08) contrast(1.06) sepia(.16)',sun:1},hubei:{c:'#cfe4ff',p:'mist',f:'saturate(.92) contrast(1.04) brightness(1.02) hue-rotate(6deg)'},
  sichuan:{c:'#c4f2c0',p:'leaf',f:'saturate(1.18) contrast(1.05) hue-rotate(8deg)',sun:1},hunan:{c:'#9cb8e0',p:'rain',f:'saturate(.72) contrast(1.06) brightness(.86) hue-rotate(12deg)',dim:.16},guizhou:{c:'#ffc0a8',p:'ember',f:'saturate(1.05) contrast(1.1) sepia(.22) brightness(.94)',dim:.08},
  yunnan:{c:'#d0ffb4',p:'firefly',f:'saturate(1.1) contrast(1.06) brightness(.8) hue-rotate(14deg)',dim:.2},guangxi:{c:'#ffe2a8',p:'petal',f:'saturate(1.2) contrast(1.05) sepia(.08) brightness(1.03)',sun:1}};
const AM_ROOM={dun:{d:'#0a0c1c',a:.56,p:'dust',f:'contrast(1.08) saturate(.92)'},boss:{d:'#140812',a:.46,p:'ember',f:'contrast(1.1) saturate(1.05) sepia(.12)'},tower:{d:'#061030',a:.42,p:'mist',f:'contrast(1.06) saturate(.85) hue-rotate(14deg)'},tomb:{d:'#03161e',a:.48,p:'wisp',f:'contrast(1.08) saturate(.7) hue-rotate(28deg)'},raid:{d:'#1c0606',a:.42,p:'ember',f:'contrast(1.12) saturate(1.1) sepia(.2)'}};
const AM_P={leaf:[26,['#9ac26a','#d8b45a','#6aa04a']],petal:[26,['#f6a8c4','#fde4ec','#ffd0e0']],dust:[30,['#fff4d8','#ffe8c0']],mist:[9,['#ffffff']],rain:[90,['#cfe0ff']],ember:[26,['#ff8a3a','#ffd08a','#ff5a2a']],firefly:[18,['#e8ff8a','#b8ff6a']],wisp:[16,['#aef0ff','#d8ffff']]};
function amKind(W){const m=W.map;if(!m.room)return null;return m.raid?'raid':m.tomb!=null?'tomb':m.tower?'tower':m.boss?'boss':'dun'}
function amResize(){if(!cv)return;if(!ac){ac=document.createElement('canvas');ac.id='am';cv.parentNode.insertBefore(ac,cv.nextSibling);ax=ac.getContext('2d');amMask=document.createElement('canvas');amMx=amMask.getContext('2d')}
  AK=Math.max(1,SC/2);ac.width=Math.ceil(VW*AK);ac.height=Math.ceil(VH*AK);ac.style.width=VW*SC+'px';ac.style.height=VH*SC+'px';   // 화면의 절반 해상도로 그려 늘린다(빛·안개라 흐려도 티가 안 난다)
  amMask.width=Math.ceil(VW/2);amMask.height=Math.ceil(VH/2);AP=[];amKey=''}
const AMG={};function amGlow(c){if(AMG[c])return AMG[c];const s=document.createElement('canvas');s.width=s.height=32;const g=s.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,rgba(c,1));r.addColorStop(1,rgba(c,0));g.fillStyle=r;g.fillRect(0,0,32,32);return AMG[c]=s}
function amSeed(kind){AP=[];const T=AM_P[kind];if(!T)return;for(let i=0;i<T[0];i++)AP.push({x:Math.random()*VW,y:Math.random()*VH,s:Math.random(),r:Math.random()*6.28,c:T[1][i%T[1].length],v:.6+Math.random()*.8})}
function amLight(x,y,r,a){const g=amMx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(.55,'rgba(0,0,0,'+a*.55+')');g.addColorStop(1,'rgba(0,0,0,0)');amMx.fillStyle=g;amMx.fillRect(x-r,y-r,r*2,r*2)}
let amN=0,amDt=0;
function amDraw(W,dt){if(!ac)return;if(ac.style.transform!==cv.style.transform)ac.style.transform=cv.style.transform;amDt+=dt;if(amMode==='on'&&(++amN)%3)return;dt=amDt;amDt=0;   // 세 장에 한 번만 다시 그린다(초당 20장쯤). 폰이 뜨거워진다는 말이 있어 가볍게 함(12/4)
  ax.setTransform(1,0,0,1,0,0);ax.clearRect(0,0,ac.width,ac.height);if(amMode!=='on'){if(amKey){amKey='';ax.setTransform(1,0,0,1,0,0);ax.clearRect(0,0,ac.width,ac.height)}return}
  const m=W.map,rk=amKind(W),R=rk?AM_ROOM[rk]:null,A=rk?null:AMB[m.reg||W.reg]||AMB.shaanxi,pk=rk?R.p:A.p,key=(m.id||'')+'|'+pk;
  amFade+=((cutin||jcut?0:1)-amFade)*Math.min(1,dt*10||1);if(key!==amKey){amKey=key;amSeed(pk);amCamX=HOX;amCamY=HOY}   // 색감은 도트 캔버스에 CSS 필터로(지방·방 종류가 바뀔 때만 건다)
  const F=amFade,w=VW,h=VH,dx=HOX-amCamX,dy=HOY-amCamY;amCamX=HOX;amCamY=HOY;if(F<.02)return;ax.setTransform(AK,0,0,AK,0,0);
  if(R){ // 방 안: 어둠을 덮고 빛 둘레를 뚫는다(절반 해상도로 그려 부드럽게 늘린다)
    const mw=amMask.width,mh=amMask.height;amMx.setTransform(1,0,0,1,0,0);amMx.globalCompositeOperation='source-over';amMx.clearRect(0,0,mw,mh);amMx.fillStyle=R.d;amMx.fillRect(0,0,mw,mh);amMx.globalCompositeOperation='destination-out';amMx.setTransform(.5,0,0,.5,0,0);
    const fl=.92+.08*Math.sin(tick*9)+.04*Math.sin(tick*23);amLight(W.pl.x-HOX,W.pl.y-HOY-8,92,.95);
    for(const o of m.objs||[]){if(o.k==='lantern')amLight(o.x-HOX,o.y-HOY-10,54*fl,.9);else if(o.k==='fire')amLight(o.x-HOX,o.y-HOY-4,70*fl,.95);else if(o.k==='chest'||o.k==='chestOpen')amLight(o.x-HOX,o.y-HOY-4,40,.8)}
    for(const f of W.foes)if(!f.dead)amLight(f.x-HOX,f.y-HOY-8,f.e.boss?70:f.elite?44:30,f.e.boss?.85:.6);
    const TOR=m.rgRoom&&typeof rgTorches==='function'?rgTorches(m).filter(t=>t.x-HOX>-70&&t.x-HOX<w+70&&t.y-HOY>-70&&t.y-HOY<h+70):[];for(const t of TOR)amLight(t.x-HOX,t.y-HOY+4,62*fl,.92);for(const s of W.shots)if(s.side==='p')amLight(s.x-HOX,s.y-HOY,26,.5);
    ax.globalAlpha=R.a*F;ax.imageSmoothingEnabled=true;ax.drawImage(amMask,0,0,mw,mh,0,0,w,h);ax.globalAlpha=1;
    for(const o of m.objs||[])if(o.k==='lantern'||o.k==='fire'){const x=o.x-HOX,y=o.y-HOY-(o.k==='fire'?4:12),r=(o.k==='fire'?46:34)*fl,g=ax.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,190,90,'+.26*F+')');g.addColorStop(1,'rgba(255,150,60,0)');ax.fillStyle=g;ax.fillRect(x-r,y-r,r*2,r*2)}
    for(const t of TOR){const x=t.x-HOX,y=t.y-HOY+2,r=44*fl,g=ax.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,176,80,'+.3*F+')');g.addColorStop(1,'rgba(255,140,50,0)');ax.fillStyle=g;ax.fillRect(x-r,y-r,r*2,r*2)}
    {const x=W.pl.x-HOX,y=W.pl.y-HOY-6,r=64,g=ax.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,232,190,'+.1*F+')');g.addColorStop(1,'rgba(255,220,170,0)');ax.fillStyle=g;ax.fillRect(x-r,y-r,r*2,r*2)}}
  else{ // 들판·마을: 왼쪽 위에서 드는 빛과 반대쪽 그늘
    const g=ax.createLinearGradient(0,0,w*.9,h*.75);g.addColorStop(0,rgba(A.c,.2*F));g.addColorStop(.45,rgba(A.c,.05*F));g.addColorStop(1,'rgba(20,24,48,'+.2*F+')');ax.fillStyle=g;ax.fillRect(0,0,w,h);
    if(A.dim){ax.fillStyle='rgba(10,16,36,'+A.dim*F+')';ax.fillRect(0,0,w,h)}
    if(A.sun){ax.save();ax.translate(0,0);ax.rotate(.62);for(let i=0;i<4;i++){const bx=40+i*78+Math.sin(tick*.25+i*1.7)*14,bw=20+hash(i,2,5)*26,g2=ax.createLinearGradient(bx-bw,0,bx+bw,0);g2.addColorStop(0,rgba(A.c,0));g2.addColorStop(.5,rgba(A.c,(.1+.04*Math.sin(tick*.6+i))*F));g2.addColorStop(1,rgba(A.c,0));ax.fillStyle=g2;ax.fillRect(bx-bw,-h,bw*2,h*3)}ax.restore()}}
  { // 가장자리 어둡게
    const cxv=w/2,cyv=h*.42,g=ax.createRadialGradient(cxv,cyv,Math.min(w,h)*.42,cxv,cyv,Math.max(w,h)*.78);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(4,4,12,'+(R?.5:.36)*F+')');ax.fillStyle=g;ax.fillRect(0,0,w,h)}
  // 날리는 것: 화면 기준으로 떠다니되 카메라가 움직인 만큼 밀린다
  const wrap=q=>{if(q.x<-12)q.x+=w+24;else if(q.x>w+12)q.x-=w+24;if(q.y<-12)q.y+=h+24;else if(q.y>h+12)q.y-=h+24};
  for(const q of AP){q.x-=dx*.9;q.y-=dy*.9;q.r+=dt*(1+q.s*2);const t=tick*q.v;
    if(pk==='leaf'||pk==='petal'){q.x+=(14+q.s*16+Math.sin(t*1.3+q.r)*10)*dt;q.y+=(16+q.s*14)*dt;wrap(q);const s=1.6+q.s*1.4;ax.save();ax.translate(q.x,q.y);ax.rotate(q.r*1.3);ax.globalAlpha=(.7+.25*Math.sin(q.r*2))*F;ax.fillStyle='rgba(30,30,30,.35)';ax.fillRect(-s+.5,-s*.5+.5,s*2,s);ax.fillStyle=q.c;ax.fillRect(-s,-s*.5,s*2,s);ax.restore()}
    else if(pk==='dust'){q.x+=Math.sin(t*.7+q.r)*4*dt+3*dt;q.y+=Math.cos(t*.5+q.s*9)*3*dt-2*dt;wrap(q);ax.globalAlpha=(.3+.4*(.5+.5*Math.sin(t*1.7+q.s*20)))*F;ax.fillStyle=q.c;ax.fillRect(q.x,q.y,1+q.s,1+q.s)}
    else if(pk==='mist'){q.x+=(5+q.s*7)*dt;wrap(q);const r=46+q.s*50;ax.globalAlpha=(.07+.05*Math.sin(t*.6+q.r))*F;ax.drawImage(amGlow('#dce8ff'),q.x-r,q.y-r,r*2,r*2)}
    else if(pk==='rain'){q.x-=70*dt*q.v;q.y+=330*dt*q.v;wrap(q);ax.globalAlpha=(.4+.35*q.s)*F;ax.strokeStyle='#e8f2ff';ax.lineWidth=.8;ax.beginPath();ax.moveTo(q.x,q.y);ax.lineTo(q.x-2.6,q.y+12);ax.stroke()}
    else if(pk==='ember'){q.x+=Math.sin(t*2+q.r)*8*dt;q.y-=(14+q.s*22)*dt;wrap(q);ax.globalAlpha=(.35+.45*(.5+.5*Math.sin(t*3+q.s*30)))*F;ax.fillStyle=q.c;const s=1+q.s*1.2;ax.fillRect(q.x,q.y,s,s)}
    else{q.x+=Math.sin(t*.9+q.r)*10*dt;q.y+=Math.cos(t*.7+q.s*12)*8*dt-(pk==='wisp'?5*dt:0);wrap(q);const b=Math.max(0,Math.sin(t*1.6+q.s*40)),r=5+q.s*4;ax.globalAlpha=.75*b*F;ax.drawImage(amGlow(q.c),q.x-r,q.y-r,r*2,r*2);ax.globalAlpha=b*F;ax.fillStyle='#ffffff';ax.fillRect(q.x-.5,q.y-.5,1,1)}}
  ax.globalAlpha=1}
function setAm(k){amMode=k==='off'?'off':'on';try{localStorage.setItem('gf_am',amMode)}catch(e){}for(const b of document.querySelectorAll('#amBox button'))b.classList.toggle('pri',b.dataset.k===amMode)}
try{if(localStorage.getItem('gf_am')==='off')amMode='off'}catch(e){}
{const r0=resize;resize=function(){r0();amResize()};const d0=drawWorld;drawWorld=function(W,dt){d0(W,dt);amDraw(W,dt)}}
