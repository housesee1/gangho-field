/* ───────── 고해상도 이펙트 층 (전원) ─────────
   인물·배경은 도트 그대로 두고, 이펙트만 화면 해상도로 따로 그린다(#hd 캔버스, 도트 캔버스 바로 위).
   빛이 겹치면 밝아지는 가산 혼합 · 번지는 빛 · 꼬리 달린 불똥 · 꽃잎 입자 · 끝이 뾰족한 검광 · 치명타 순간 멈춤과 화면 당김.
   궁극기·기술·합동기는 원래 있던 그림 함수(ULTFX·SKFX)를 이 층에 가산 혼합으로 다시 그리고(onHd), 문파별 입자(THEME)와 시작·마무리 폭발을 얹는다.
   설정(도움말 창)에서 옛 방식으로 돌릴 수 있다(gf_hd). */
let hc=null,hx=null,HK=2,HOX=0,HOY=0,hdMode='new',HP=[],HS=[],HN=[],zoomP=0,hdUltSt=null;
const hdOn=W=>hdMode==='new'&&!!hc;
/* 문파별 입자: [모양, 색1, 색2]. pt 꽃잎·잎 · sp 불똥 · sh 조각(얼음·암기) · em 떠오르는 불티 · ms 안개 */
const THEME={hua:['pt','#f6a8c4','#fde4ec'],jong:['sp','#8fb8ff','#e8f0ff'],wudang:['ms','#d8e0ea','#ffffff'],shaolin:['em','#ffc24a','#fff0b0'],emei:['pt','#ffd98a','#ffe8f0'],kunlun:['ms','#a8d8ff','#ffffff'],
  cheongseong:['pt','#8fe08a','#e0ffd8'],jeomchang:['em','#ff6a4a','#ffd0a0'],gongdong:['sp','#ffd24a','#fff4c0'],demon:['em','#b06aff','#f0d0ff'],blood:['em','#ff3a4a','#ffb0b0'],sado:['sh','#9a7aff','#e0d0ff'],
  ice:['sh','#a0e0ff','#ffffff'],beggar:['sp','#ffb84a','#fff0c0'],tang:['sh','#8fe36a','#e0ffc0']};
const thOf=id=>THEME[CHARS[id]&&CHARS[id].sk0]||THEME.jong;
function hTheme(id,x,y,n,v0,v1,life,dirA,spread){const T=thOf(id),k=T[0];if(k==='sp'){for(let i=0;i<n&&HP.length<560;i++){const a=dirA==null?Math.random()*6.2832:dirA+(Math.random()-.5)*(spread||1),v=v0+Math.random()*(v1-v0);HP.push({k:'sp',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,T:life*(.5+Math.random()*.6),s:1+Math.random()*1.2,c:Math.random()<.4?T[2]:T[1],g:60,d:2.4})}return}
  for(let i=0;i<n&&HP.length<560;i++){const a=dirA==null?Math.random()*6.2832:dirA+(Math.random()-.5)*(spread||1),v=(v0+Math.random()*(v1-v0))*(k==='ms'?.45:k==='em'?.7:1);
    HP.push({k,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(k==='em'?30:0),t:0,T:life*(.6+Math.random()*.8)*(k==='ms'?1.3:1),s:k==='ms'?7+Math.random()*9:k==='em'?1.2+Math.random()*1.6:2+Math.random()*2.2,c:Math.random()<.4?T[2]:T[1],g:k==='pt'?26:k==='sh'?50:k==='em'?-40:0,d:k==='ms'?1.2:1.6,r:Math.random()*6.28,vr:(Math.random()-.5)*(k==='sh'?14:9),w:Math.random()*6.28})}}
/* 원래 있던 그림 함수를 고해상도 층에 빛으로 다시 그린다 */
function onHd(fn){const c0=cx;cx=hx;hx.save();hx.setTransform(HK,0,0,HK,0,0);hx.globalCompositeOperation='lighter';ultDimOff=true;try{fn()}catch(e){window.__hdErr=(window.__hdErr||0)+1;window.__hdMsg=String(e)}finally{ultDimOff=false;hx.restore();cx=c0}}
function hdResize(){if(!hc){hc=document.createElement('canvas');hc.id='hd';cv.parentNode.insertBefore(hc,cv.nextSibling);hx=hc.getContext('2d')}
  const d=Math.min(2,window.devicePixelRatio||1);hc.width=Math.round(VW*SC*d);hc.height=Math.round(VH*SC*d);hc.style.width=VW*SC+'px';hc.style.height=VH*SC+'px';HK=SC*d}
const GS={};function glowSpr(c){if(GS[c])return GS[c];const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,rgba(c,1));r.addColorStop(.3,rgba(c,.5));r.addColorStop(1,rgba(c,0));g.fillStyle=r;g.fillRect(0,0,64,64);return GS[c]=s}
function hGlow(x,y,r,c,a){if(a<=0||r<=0)return;hx.globalAlpha=Math.min(1,a);hx.drawImage(glowSpr(c),x-r,y-r,r*2,r*2);hx.globalAlpha=1}
/* 끝이 뾰족한 빛줄기: 가운데가 두껍고 양끝이 가늘다. 색 번짐 → 색 → 흰 심 세 겹 */
function hBlade(x,y,a,L,w,c,al){hx.save();hx.translate(x,y);hx.rotate(a);for(const [k,col,o] of [[2.6,c,.22],[1.3,c,.7],[.5,'#ffffff',1]]){hx.globalAlpha=Math.min(1,al*o);hx.fillStyle=col;hx.beginPath();hx.moveTo(-L,0);hx.quadraticCurveTo(0,-w*k,L,0);hx.quadraticCurveTo(0,w*k,-L,0);hx.fill()}hx.restore();hx.globalAlpha=1}
/* 초승달 검기: 바깥 호와 안쪽 호 사이를 채운다 */
function hCres(x,y,a,R,th,half,c,al){hx.save();hx.translate(x,y);hx.rotate(a);for(const [k,col,o] of [[1.9,c,.25],[1,c,.75],[.42,'#ffffff',1]]){hx.globalAlpha=Math.min(1,al*o);hx.fillStyle=col;hx.beginPath();hx.arc(0,0,R,-half,half);hx.arc(-th*k,0,R,half*.94,-half*.94,true);hx.closePath();hx.fill()}hx.restore();hx.globalAlpha=1}
/* 휘두른 칼끝 자취: a1(머리) 쪽이 굵고 밝으며 a0(꼬리) 쪽으로 가늘고 흐려진다. 바깥 번짐 · 색 · 흰 심 세 겹 */
function hSlash(x,y,R,a0,a1,w,c,al){if(al<=0)return;const N=16,d=a1-a0;if(Math.abs(d)<.02)return;hx.save();hx.lineCap='round';
  for(const [k,col,o] of [[2.4,c,.28],[1.2,c,.8],[.45,'#ffffff',1]])for(let i=0;i<N;i++){const u0=i/N,u1=(i+1)/N,ta=a0+d*u0,tb=a0+d*u1,wv=w*k*(.15+.85*u1);hx.globalAlpha=Math.min(1,al*o*(.15+.85*u1));hx.strokeStyle=col;hx.lineWidth=wv;hx.beginPath();hx.arc(x,y,R,Math.min(ta,tb),Math.max(ta,tb));hx.stroke()}
  hx.restore();hx.globalAlpha=1}
function hSpark(x,y,c,n,v0,v1,life,size,grav){for(let i=0;i<n&&HP.length<520;i++){const a=Math.random()*6.2832,v=v0+Math.random()*(v1-v0);HP.push({k:'sp',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,T:life*(.6+Math.random()*.7),s:size*(.6+Math.random()*.8),c:Math.random()<.35?'#ffffff':c,g:grav||0,d:3})}}
function hPetal(x,y,n,v0,v1,life,spin,c1,c2,dirA,spread){for(let i=0;i<n&&HP.length<520;i++){const a=dirA==null?Math.random()*6.2832:dirA+(Math.random()-.5)*(spread||1),v=v0+Math.random()*(v1-v0);HP.push({k:'pt',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,T:life*(.6+Math.random()*.8),s:2+Math.random()*2.2,c:Math.random()<.4?c2:c1,g:26,d:1.6,r:Math.random()*6.28,vr:(Math.random()-.5)*(spin||9),w:Math.random()*6.28})}}
/* 타격: 번쩍임 + 십자 빛 + 불똥. 치명타는 크게, 충격 고리, 순간 멈춤, 화면 당김 */
function hdHit(W,e){const x=e.x,y=e.y+10,c=e.c&&e.c[0]==='#'&&e.c.length===7?e.c:W.party[W.act].c.c,nr=hyp(x-W.pl.x,y-W.pl.y)<60,cr=!!e.crit&&!nr&&(W.t-(hdHit.ct||-9)>.18?(hdHit.ct=W.t,1):0);   // 12/17 시야: 내 몸 곁(44칸)에서 터지는 맞힘은 작게(큰 고리·번쩍임 없이)
  HS.push({k:'glow',x,y,r:cr?26:nr?8:14,c,t:0,T:cr?.26:.16});if(!nr)HS.push({k:'glow',x,y,r:cr?12:7,c:'#ffffff',t:0,T:.12});
  const a=Math.random()*3.14;HS.push({k:'cut',x,y,a,L:cr?22:12,w:cr?2.6:1.6,c,t:0,T:cr?.22:.14});HS.push({k:'cut',x,y,a:a+1.57,L:cr?13:7,w:cr?2:1.2,c,t:0,T:cr?.2:.12});
  hSpark(x,y,c,cr?14:nr?2:5,60,cr?220:140,cr?.34:.22,cr?1.5:1.1,120);
  if(e.crit&&!cr){W.stop=Math.max(W.stop,.03);shake=Math.max(shake,2)}
  if(cr){HS.push({k:'ring',x,y,r:30,c,w:2.2,t:0,T:.3});zoomP=Math.max(zoomP,1);W.stop=Math.max(W.stop,.045);shake=Math.max(shake,3)}else{W.stop=Math.max(W.stop||0,.016);shake=Math.max(shake,.9)}
  HN.push({x:e.x+(Math.random()-.5)*8,y:e.y,s:String(e.n)+(e.em>1?'!':''),c:e.em<1?'#9aa0aa':cr?'#ffe45a':e.em>1?'#ffb04a':'#ffffff',t:0,T:cr?.8:.6,big:cr||e.em>1,g:cr?c:null})}
function hdCut(W,e){const c=e.c&&e.c[0]==='#'&&e.c.length===7?e.c:W.party[W.act].c.c;HS.push({k:'cut',x:e.x,y:e.y,a:e.a,L:26,w:2.4,c,t:0,T:.24,grow:1});hTheme(W.party[W.act].id,e.x,e.y,3,20,70,.7);
  if(hdUltSt){const u=hdUltSt;if(u.lx!=null)HS.push({k:'streak',x:u.lx,y:u.ly,x2:e.x,y2:e.y,w:1.6,c,t:0,T:.2});u.lx=e.x;u.ly=e.y}}
function hdSwing(W,e){if(W.run&&W.run.rogue&&typeof rgBasicOn==='function'&&rgBasicOn(W,W.party[W.act]))return;   // 12/17 시야: 평타가 탄(꽃잎 소용돌이 등)인 사람은 몸앞 휘두름 빛·꽃잎 입자를 안 낸다(탄이 곧 평타)
  HS.push({k:'swing',a:e.a,fin:e.fin,c:W.party[W.act].c.c,t:0,T:e.fin?.24:.17,dir:Math.random()<.5?1:-1});if(e.fin)hTheme(W.party[W.act].id,W.pl.x+Math.cos(e.a)*14,W.pl.y-6+Math.sin(e.a)*14,6,40,120,.6,e.a,1.2)}
function hdRing(e){const c=e.c&&e.c[0]==='#'&&e.c.length===7?e.c:'#ffffff';HS.push({k:'ring',x:e.x,y:e.y,r:e.r,c,w:1.8,t:0,T:Math.max(.22,e.t||.3)})}
function hdDim(u){const a=Math.min(1,u.t/.15)*Math.min(1,(u.T-u.t)/.3);cx.fillStyle='rgba(8,6,14,'+.58*a+')';cx.fillRect(0,0,VW,VH)}
/* 궁극기·합동기에 얹는 것: 시작 폭발 → 문파 입자가 휘도는 폭풍 → 마무리 폭발 */
function hdUlt(W,u,dt){const p=W.pl,x=p.x,y=p.y-6,id=u.id,T=thOf(id),c=T[1];if(!hdUltSt||hdUltSt.u!==u){hdUltSt={u,lx:null,ly:null,end:0};HS.push({k:'glow',x,y,r:95,c,t:0,T:.5});HS.push({k:'ring',x,y,r:110,c,w:3,t:0,T:.45});HS.push({k:'flash',c:T[2],a:.4,t:0,T:.25});hTheme(id,x,y,36,60,240,1.1);zoomP=1}
  const t=u.t,st=hdUltSt;
  if(t<u.dur&&dt>0){const k=T[0];for(let i=0;i<4;i++){const a=Math.random()*6.2832,r=24+Math.random()*90,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.75,v=90+Math.random()*70;if(HP.length<560)HP.push({k,x:px,y:py,vx:-Math.sin(a)*v+Math.cos(a)*14,vy:Math.cos(a)*v*.75-18,t:0,T:.5+Math.random()*.5,s:k==='ms'?8+Math.random()*8:k==='em'||k==='sp'?1.2+Math.random()*1.4:2+Math.random()*2.4,c:Math.random()<.4?T[2]:c,g:k==='em'?-40:10,d:1.2,r:Math.random()*6.28,vr:(Math.random()-.5)*12,w:Math.random()*6.28})}}
  if(t>=u.dur&&!st.end){st.end=1;HS.push({k:'ring',x,y,r:130,c,w:4,t:0,T:.5});HS.push({k:'ring',x,y,r:90,c:'#ffffff',w:2,t:0,T:.35});HS.push({k:'flash',c:'#ffffff',a:.55,t:0,T:.3});HS.push({k:'glow',x,y,r:140,c,t:0,T:.6});
    if(T[0]==='pt')HS.push({k:'bloom',x,y,r:104,c,c2:T[2],t:0,T:.75});hTheme(id,x,y,70,80,320,1.3);hSpark(x,y,c,26,120,360,.5,1.8,60);zoomP=1.5;shake=Math.max(shake,6)}}
function hdSkStart(W,e){const p=W.pl,id=W.party[W.act].id;if(thOf(id)[0]!=='ms')hTheme(id,p.x,p.y-6,12,30,150,.7);   // 12/16 안개 입자는 겹치면 하얀 덩어리가 된다(유소요·뇌소)
  HS.push({k:'glow',x:p.x,y:p.y-6,r:30,c:thOf(id)[1],t:0,T:.25})}
function hdDraw(W,dt){if(!hc)return;hx.setTransform(1,0,0,1,0,0);hx.clearRect(0,0,hc.width,hc.height);
  if(zoomP>0){zoomP=Math.max(0,zoomP-dt*7);const z='scale('+(1+zoomP*.035).toFixed(4)+')';cv.style.transform=hc.style.transform=z;if(zoomP<=0)cv.style.transform=hc.style.transform=''}
  const on=hdOn(W),p=W.pl,C=W.party[W.act].c.c;
  if(on&&W.freeze<=0){const px=p.x-HOX,py=p.y-HOY;
    if(SKS.length)onHd(()=>{for(const k of SKS){if(k.fx.under)k.fx.under(k,px,py,W,HOX,HOY);k.fx.over(k,px,py,W,HOX,HOY)}});
    if(ultShow&&ultShow.hd&&!ultShow.img){onHd(()=>{ultShow.fx.under(ultShow,px,py);ultShow.fx.over(ultShow,px,py)});hdUlt(W,ultShow,dt)}}
  if(!ultShow)hdUltSt=null;
  hx.setTransform(HK,0,0,HK,-HOX*HK,-HOY*HK);hx.globalCompositeOperation='lighter';
  if(on&&W.party[W.act].brk>=BRK_MAX&&!p.hide&&!W.over){const a=.35+Math.sin(tick*5)*.15;hGlow(p.x,p.y-2,26,'#ffe45a',a);hGlow(p.x,p.y-10,16,C,a*.8);if(dt>0&&Math.random()<.12&&HP.length<560)HP.push({k:'em',x:p.x+(Math.random()-.5)*18,y:p.y+2,vx:0,vy:-14,t:0,T:.9,s:1.2,c:'#ffe45a',g:-30,d:.6})}   // 풀돌: 금빛 기운이 피어오른다
  if(on){ // 날아가는 것들: 검기·찌르기·얼음 조각·암기·장풍 / 적의 탄에는 붉은 빛
    for(const s of W.shots){if(s.side==='e'){hGlow(s.x,s.y,s.r*3.2,'#ff5040',.55);continue}if(typeof sgSkip==='function'&&sgSkip(s))continue;const M=W.party[s.mi]||W.party[W.act],C2=M.c.c,q=Math.max(0,s.life/s.T),al=.4+q*.6,ca=Math.cos(s.a),sa=Math.sin(s.a);
      if(s.fx==='orb'){hGlow(s.x,s.y,s.r*2.8,s.col||C2,.8*al);hGlow(s.x,s.y,s.r*1.1,'#ffffff',.7*al)}
      else if(s.fx==='petal'){hBlade(s.x,s.y,s.a,6,2.8,s.col||C2,al);hGlow(s.x,s.y,5,s.col||C2,.35*al)}
      else if(s.fx==='blade'){hGlow(s.x,s.y,s.r*2.2,s.col||C2,.4*al);hCres(s.x,s.y,s.a,s.r*1.5,s.r*.42,1,s.col||C2,al)}
      else if(s.fx==='thrust'){hBlade(s.x-ca*6,s.y-sa*6,s.a,13,2.2,s.col||C2,al);hGlow(s.x,s.y,7,C2,.5*al)}
      else if(s.fx==='shard'){hBlade(s.x,s.y,s.a,7,2.4,'#a0e0ff',al);hGlow(s.x,s.y,8,'#a0e0ff',.6*al)}
      else if(s.fx==='needle'){hBlade(s.x-ca*3,s.y-sa*3,s.a,7,.9,C2,al);hGlow(s.x,s.y,4,C2,.5*al)}
      else if(s.fx==='palm'){hGlow(s.x,s.y,s.r*2.4,'#ffd66e',.75*al);hGlow(s.x,s.y,s.r*1.1,'#ffffff',.8*al);hCres(s.x-ca*s.r*.9,s.y-sa*s.r*.9,s.a,s.r*1.7,s.r*.4,1,'#ffe9a0',al)}
      else{   // 12/15 검기: 뒤로 잔상 세 겹이 끌리고, 앞날은 하얗게 빛나는 얇은 초승달(예전: 넓적한 단색 띠)
        const R=s.r*2.1,bx=s.x-ca*s.r*1.4,by=s.y-sa*s.r*1.4,wob=Math.sin((s.life||0)*40+s.x)*.06;hGlow(s.x,s.y,s.r*2.4,C2,.35*al);
        for(let k=3;k>=1;k--)hCres(bx-ca*k*4.5,by-sa*k*4.5,s.a,R*(1-k*.08),s.r*.34,1.0-k*.08,C2,al*(.42-k*.11));
        hCres(bx,by,s.a+wob,R,s.r*.42,1.08,C2,al);hSlash(bx,by,R,s.a-.95,s.a+.95,1.3,'#ffffff',al*.9)}
      if(dt>0&&Math.random()<.3)hTheme(M.id,s.x,s.y,1,10,40,.4,s.a+3.14,1.4)}}
  for(const f of HS){f.t+=dt;const q=Math.min(1,f.t/f.T),e=1-(1-q)*(1-q);
    if(f.k==='glow')hGlow(f.x,f.y,f.r*(.55+e*.75),f.c,(1-q)*.9);
    else if(f.k==='ring'){const r=f.r*(.25+e*.75);hx.strokeStyle=f.c;hx.globalAlpha=(1-q)*.35;hx.lineWidth=f.w*3.2*(1-q)+.5;hx.beginPath();hx.ellipse(f.x,f.y,r,r*.72,0,0,6.2832);hx.stroke();hx.globalAlpha=(1-q);hx.strokeStyle='#ffffff';hx.lineWidth=f.w*.7*(1-q)+.3;hx.beginPath();hx.ellipse(f.x,f.y,r,r*.72,0,0,6.2832);hx.stroke();hx.globalAlpha=1}
    else if(f.k==='cut'){const g=f.grow?Math.min(1,q*4):1;hBlade(f.x,f.y,f.a,f.L*(f.grow?.3+g*.9:1+q*.3),f.w*(1-q*.6),f.c,1-q*q)}
    else if(f.k==='arcw'){hCres(f.x-Math.cos(f.a)*f.r*.9,f.y-Math.sin(f.a)*f.r*.9,f.a,f.r*(.9+q*.3),f.r*.22,.9,f.c,1-q)}
    else if(f.k==='streak'){const dx=f.x2-f.x,dy=f.y2-f.y,L=Math.hypot(dx,dy)/2;hBlade((f.x+f.x2)/2,(f.y+f.y2)/2,Math.atan2(dy,dx),L,f.w*(1-q*.5),f.c,(1-q)*.9)}
    else if(f.k==='swing'){   // 12/15 사용자: "평타가 구리다" → 납작한 초승달 대신, 칼끝이 호를 그리며 지나가는 검광(꼬리가 가늘어지고 흐려진다). 세 번째(마무리)는 크고 두 겹
      const x=p.x+Math.cos(f.a)*4,y=p.y-7+Math.sin(f.a)*4,R=f.fin?26:19,sw=f.fin?3.4:2.4,hd=Math.min(1,q/.42),he=1-(1-hd)*(1-hd)*(1-hd),a0=f.a-f.dir*sw/2,head=a0+f.dir*sw*he,tl=Math.max(0,he-(q>.42?(q-.42)/.58:0)*1.1);
      hSlash(x,y,R,a0+f.dir*sw*Math.max(0,he-.55-(q>.42?(q-.42)*1.4:0)),head,f.fin?4.2:3,f.c,1-Math.max(0,(q-.55)/.45));
      if(f.fin)hSlash(x,y,R*.72,a0+f.dir*sw*Math.max(0,he-.5),a0+f.dir*sw*he*.96,2.4,'#ffffff',.8*(1-q));
      if(q<.5){const hx2=x+Math.cos(head)*R,hy2=y+Math.sin(head)*R;hGlow(hx2,hy2,f.fin?14:9,f.c,.8*(1-q*2));hGlow(hx2,hy2,f.fin?6:4,'#ffffff',1-q*2)}}
    else if(f.k==='flash'){hx.save();hx.setTransform(1,0,0,1,0,0);hx.globalAlpha=f.a*(1-q);hx.fillStyle=f.c;hx.fillRect(0,0,hc.width,hc.height);hx.restore();hx.globalAlpha=1}
    else if(f.k==='bloom'){const r=f.r*(.3+e*.8),rot=q*.9;for(let i=0;i<5;i++){const a=rot+i*1.2566,px=f.x+Math.cos(a)*r*.52,py=f.y+Math.sin(a)*r*.52*.8;hx.save();hx.translate(px,py);hx.rotate(a);hx.globalAlpha=(1-q)*.5;hx.fillStyle=f.c;hx.beginPath();hx.ellipse(0,0,r*.5,r*.34,0,0,6.2832);hx.fill();hx.globalAlpha=(1-q)*.8;hx.fillStyle=f.c2||'#fde4ec';hx.beginPath();hx.ellipse(-r*.08,0,r*.3,r*.18,0,0,6.2832);hx.fill();hx.restore();hBlade(f.x,f.y,a+.628,r*1.15,2.2*(1-q),f.c,(1-q)*.8)}hGlow(f.x,f.y,r*.5,'#ffffff',(1-q)*.9);hx.globalAlpha=1}}
  HS=HS.filter(f=>f.t<f.T);
  for(const q of HP){q.t+=dt;q.vy+=q.g*dt;const k=Math.max(0,1-q.d*dt);q.vx*=k;q.vy*=k;q.x+=q.vx*dt;q.y+=q.vy*dt;const l=1-q.t/q.T;if(l<=0)continue;
    if(q.k==='sp'){hx.globalAlpha=Math.min(1,l*1.6);hx.strokeStyle=q.c;hx.lineWidth=q.s*l+.2;hx.lineCap='round';hx.beginPath();hx.moveTo(q.x,q.y);hx.lineTo(q.x-q.vx*.045,q.y-q.vy*.045);hx.stroke();hGlow(q.x,q.y,q.s*3.2,q.c,l*.5)}
    else if(q.k==='sh'){q.r+=q.vr*dt;hx.save();hx.translate(q.x,q.y);hx.rotate(q.r);hx.globalAlpha=Math.min(1,l*2);hx.fillStyle=q.c;hx.beginPath();hx.moveTo(q.s*1.6,0);hx.lineTo(0,q.s*.5);hx.lineTo(-q.s*1.6,0);hx.lineTo(0,-q.s*.5);hx.fill();hx.restore();hGlow(q.x,q.y,q.s*2.4,q.c,l*.35)}
    else if(q.k==='em'){hGlow(q.x,q.y,q.s*3.4,q.c,l*.8);hGlow(q.x,q.y,q.s*1.2,'#ffffff',l*.9)}
    else if(q.k==='ms'){hGlow(q.x,q.y,q.s*(1.2+(1-l)*1.4),q.c,Math.min(l,1-l)*.9)}
    else{q.r+=q.vr*dt;q.w+=dt*6;const sw=Math.sin(q.w);hx.save();hx.translate(q.x+sw*2,q.y);hx.rotate(q.r);hx.globalAlpha=Math.min(1,l*2)*.95;hx.fillStyle=q.c;hx.beginPath();hx.ellipse(0,0,q.s,q.s*(.35+.25*Math.abs(sw)),0,0,6.2832);hx.fill();hx.restore();hGlow(q.x,q.y,q.s*2.6,q.c,l*.3)}}
  HP=HP.filter(q=>q.t<q.T);hx.globalAlpha=1;hx.globalCompositeOperation='source-over';
  // 피해 숫자: 튀어나왔다가 가라앉으며 떠오른다. 치명타는 빛을 두른다
  for(const n of HN){n.t+=dt;const q=n.t/n.T,pop=q<.14?1.7-q/.14*.7:1,sz=(n.big?10:7)*pop,y=n.y-(n.big?16:12)*(1-(1-q)*(1-q));hx.globalAlpha=q>.72?Math.max(0,(1-q)/.28):1;
    if(n.g){hx.globalCompositeOperation='lighter';hGlow(n.x,y-sz*.35,sz*1.5,n.g,.5*(1-q));hx.globalCompositeOperation='source-over';hx.globalAlpha=q>.72?Math.max(0,(1-q)/.28):1}
    hx.font=sz+'px '+(n.big?'G11':'G9');hx.textAlign='center';hx.lineJoin='round';hx.lineWidth=2.2;hx.strokeStyle='rgba(12,10,16,.92)';hx.strokeText(n.s,n.x,y);hx.fillStyle=n.c;hx.fillText(n.s,n.x,y)}
  HN=HN.filter(n=>n.t<n.T);hx.globalAlpha=1}
function setHd(k){hdMode=k==='old'?'old':'new';try{localStorage.setItem('gf_hd',hdMode)}catch(e){}for(const b of document.querySelectorAll('#hdBox button'))b.classList.toggle('pri',b.dataset.k===hdMode);if(hdMode==='old'){HP=[];HS=[];HN=[]}}
{const r0=resize;resize=function(){r0();hdResize()};const d0=drawWorld;drawWorld=function(W,dt){d0(W,dt);hdDraw(W,dt)}}
