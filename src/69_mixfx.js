/* ───────── 합일 연출 · 합일 뒤 겉모습 (12/23) ─────────
   사용자: "합칠 때도 이펙트가 나온다거나 뭔가 있으면서 변신되는 게 좋지 않을까"
   1) 어두워지고 → 초식(꽃잎)과 무공(그 무공 그림)이 몸 둘레를 돌며 빨려 들고 → 번쩍 → 이름 뒤에 -빙 이 박힌다 → 기운이 터져 둘레 적을 친다(68 neoMix)
   2) 합일한 뒤에는 그 판 내내 몸 둘레에 갈래 색 테두리와 기운이 돌고, 합쳐진 초식의 꽃잎 색도 바뀐다. 여럿 합치면 색이 번갈아 흐른다 */
const mixCols=W=>{const R=W.run;return R&&R.neo&&R.fE?Object.keys(R.fE).map(k=>NEO_MIXC[R.fE[k]]).filter(Boolean):[]};
/* 그림의 명암은 두고 색만 바꾼다 */
function mixHue(im,key,col){const k='mix@'+key+col;if(GOLD[k])return GOLD[k];const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='color';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(im,0,0);return GOLD[k]=c}
function mixShots(W,n0,tag){const b=IM['shot_maeseolhwa'],c=NEO_MIXC[tag];if(!b||!c)return;const k='maeseolhwa@'+tag;if(!IM['shot_'+k]){IM['shot_'+k]=mixHue(b,k,c);SH[k]=SH.maeseolhwa}
  for(let i=n0;i<W.shots.length;i++){const s=W.shots[i];if(s.side==='p'){s.img=k;s.aimg=undefined;s.col=c}}}
/* 합일 뒤: 몸 뒤에 갈래 색 테두리 */
let MXP=null;
function mixPose(W,fd,fr,x,y){MXP={fd,fr,x,y};const L=mixCols(W),M=W.party[W.act];if(!L.length||!M||M.dead||W.map.town)return;const c=L[Math.floor(tick*.8)%L.length],im=IM[M.c.art],key=M.c.art+'@mx'+c;if(!im)return;if(!IM[key])IM[key]=tintOf(im,key,c);
  const a0=cx.globalAlpha,a=.6+.25*Math.sin(tick*4);for(const q of [[-1,0],[1,0],[0,-1],[0,1]]){cx.globalAlpha=a0*a;sprite(key,fd,fr,x+q[0],y+q[1])}cx.globalAlpha=a0}
function mixAura(W){const L=mixCols(W);if(!L.length||W.map.town)return;const p=W.pl;hx.globalCompositeOperation='lighter';
  L.forEach((c,j)=>{for(let i=0;i<3;i++){const q=(tick*.55+i/3+j*.17)%1,a=i*2.1+j*1.05+tick*1.3,x=p.x+Math.cos(a)*(11+j*2),y=p.y+2-q*30+Math.sin(a)*3;hx.globalAlpha=.75*Math.sin(q*3.14);hx.fillStyle=c;hx.beginPath();hx.arc(x,y,1.5*(1-q*.5),0,6.2832);hx.fill()}});hx.globalAlpha=1}
function mixDraw(W,dt){const S=W.mixS;if(!S)return;S.t+=dt;const off=S.t>=S.T+.45;document.body.classList.toggle('mixing',!off);if(off){W.mixS=null;return}const p=W.pl,x=p.x,y=p.y-12,t=S.t,K=.95,c=S.c,out=t>S.T?1-(t-S.T)/.45:1,pk=NEO.maeseolhwa.c;
  hx.globalCompositeOperation='source-over';
  /* 어둠: 몸 둘레만 밝게 */
  {const g=hx.createRadialGradient(x,y,18,x,y,150);g.addColorStop(0,'rgba(6,6,14,0)');g.addColorStop(1,'rgba(6,6,14,.86)');hx.globalAlpha=Math.min(1,t/.2)*out;hx.fillStyle=g;hx.fillRect(HOX-20,HOY-20,VW+40,VH+40);hx.globalAlpha=1}
  hx.globalCompositeOperation='lighter';
  if(t<K){const q=t/K,e=q*q,r=64*(1-e)+3,a0=q*q*13-1.2;
    const A=IM['shot_maeseolhwa'],B=IM['art_'+S.aid];
    for(let n=9;n>=0;n--){const qq=Math.max(0,q-n*.018),rr=64*(1-qq*qq)+3,aa=qq*qq*13-1.2,al=(n?.3*(1-n/10):1);
      [[A,pk,0,20],[B,c,Math.PI,B&&B.width?26:20]].forEach(o=>{const px=x+Math.cos(aa+o[2])*rr,py=y+Math.sin(aa+o[2])*rr*.72,sz=o[3]*(1-.35*q)*(n?1-n*.06:1);
        const g=hx.createRadialGradient(px,py,0,px,py,sz*.8);g.addColorStop(0,o[1]);g.addColorStop(1,'rgba(0,0,0,0)');hx.globalAlpha=.55*al;hx.fillStyle=g;hx.fillRect(px-sz,py-sz,sz*2,sz*2);
        if(o[0]){const w=sz*1.3,h=w*o[0].height/o[0].width;hx.globalAlpha=al;hx.save();hx.translate(px,py);hx.rotate(aa*1.4);hx.drawImage(o[0],-w/2,-h/2,w,h);hx.restore()}})}
    /* 빨려 드는 빛줄기 */
    for(let i=0;i<22;i++){const z=(q*2.2+i*.137)%1,a=i*2.399,R1=(1-z)*92+6;hx.globalAlpha=.6*z*Math.min(1,q*3);hx.strokeStyle=i%2?c:pk;hx.lineWidth=1.1;hx.beginPath();hx.moveTo(x+Math.cos(a)*R1,y+Math.sin(a)*R1*.8);hx.lineTo(x+Math.cos(a)*(R1+14*(1-z)+4),y+Math.sin(a)*(R1+14*(1-z)+4)*.8);hx.stroke()}
  }else{const u=t-K,q=Math.min(1,u/.5),ez=1-Math.pow(1-q,3);
    if(u<.14){hx.globalAlpha=(1-u/.14)*.6;hx.fillStyle='#fff';hx.fillRect(HOX-20,HOY-20,VW+40,VH+40)}
    for(let i=0;i<16;i++){const a=i*.3927+.1,w=(i%2?.05:.09)*(1-q*.6),L=(i%2?150:105)*ez;hx.globalAlpha=(1-q)*.8+.12*out;hx.fillStyle=i%2?c:'#ffffff';hx.beginPath();hx.moveTo(x,y);hx.lineTo(x+Math.cos(a-w)*L,y+Math.sin(a-w)*L);hx.lineTo(x+Math.cos(a+w)*L,y+Math.sin(a+w)*L);hx.fill()}
    for(const v of [[96,3],[62,2],[130,1.2]]){hx.globalAlpha=(1-q);hx.strokeStyle=c;hx.lineWidth=v[1]*(1-q*.5);hx.beginPath();hx.arc(x,y,v[0]*ez,0,6.2832);hx.stroke()}
    const A=IM['shot_maeseolhwa'];if(A){const T2=mixHue(A,'fx',c);for(let i=0;i<14;i++){const a=i*.449+.2,rr=(40+(i*37%50))*ez,sz=9;hx.globalAlpha=out*(1-q*.35);hx.save();hx.translate(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.85+u*6);hx.rotate(a+u*3);hx.drawImage(T2,-sz/2,-sz/2*T2.height/T2.width,sz,sz*T2.height/T2.width);hx.restore()}}
    /* 이름: 초식 이름이 먼저, 그 뒤에 갈래 글자가 박힌다 */
    hx.globalCompositeOperation='source-over';hx.textBaseline='middle';hx.textAlign='left';hx.lineJoin='round';const cxm=HOX+VW/2,ty=Math.max(HOY+70,y-74),f1='22px G11',f2='30px G11',s1=S.base,s2='-'+S.g;hx.font=f1;const w1=hx.measureText(s1).width;hx.font=f2;const w2=hx.measureText(s2).width,x0=cxm-(w1+w2)/2,al=Math.min(1,u/.12)*out;
    hx.globalAlpha=al;hx.font=f1;hx.lineWidth=5;hx.strokeStyle='#120d1a';hx.strokeText(s1,x0,ty);hx.fillStyle=pk;hx.fillText(s1,x0,ty);
    if(u>.18){const k=Math.min(1,(u-.18)/.14),sc=2.4-1.4*k;hx.save();hx.globalAlpha=k*out;hx.translate(x0+w1+w2/2,ty);hx.scale(sc,sc);hx.textAlign='center';hx.font=f2;hx.lineWidth=6;hx.strokeStyle='#120d1a';hx.strokeText(s2,0,0);hx.shadowColor=c;hx.shadowBlur=14*HK;hx.fillStyle=c;hx.fillText(s2,0,0);hx.restore()}
    hx.textAlign='center';hx.font='11px G9';hx.globalAlpha=al;hx.lineWidth=3;hx.strokeStyle='#120d1a';const sub=S.base+' × '+S.art+' — 합일';hx.strokeText(sub,cxm,ty+24);hx.fillStyle='#fff';hx.fillText(sub,cxm,ty+24)}
  /* 변신: 인물이 하얗게 달아올랐다가, 갈래 색 허물이 벗겨지듯 퍼져 나간다 */
  {const M=W.party[W.act],im=M&&IM[M.c.art];if(im){const fw=im.width/3,fh=im.height/4,P=MXP||{fd:0,fr:1,x:p.x-camX,y:p.y-camY},sy=P.fd*fh,px=P.x+HOX,py=P.y+3+HOY,put=(col,z,al)=>{const g=tintOf(im,M.c.art+'@mv',col),w=fw/ART*z,h=fh/ART*z;hx.globalAlpha=al;hx.drawImage(g,P.fr*fw,sy,fw,fh,px-w/2,py-fh/ART*.5-h*.5,w,h)};
    hx.globalCompositeOperation='lighter';hx.imageSmoothingEnabled=false;
    if(t<K)put('#ffffff',1,Math.pow(t/K,3)*.95);else{const u=t-K;if(u<.35)put('#ffffff',1,(1-u/.35)*.95);for(let i=0;i<3;i++){const z=u-i*.13;if(z>0&&z<.55)put(c,1+z*2.6,(1-z/.55)*.6)}}
    hx.imageSmoothingEnabled=true}}
  hx.globalCompositeOperation='source-over';hx.globalAlpha=1;hx.textAlign='left';hx.textBaseline='alphabetic'}
{const d1=drawWorld;drawWorld=function(W,dt){d1(W,dt);if(!hx||!(typeof hdOn==='function'&&hdOn(W)))return;hx.save();hx.setTransform(HK,0,0,HK,-HOX*HK,-HOY*HK);try{mixAura(W);mixDraw(W,dt||0)}catch(er){window.__mixErr=String(er)}hx.restore()}}
if(typeof SFX!=='undefined'){const s0=sfxEvent;sfxEvent=function(e){if(e.k==='mix')sfx('joint');return s0.apply(this,arguments)}}
if(typeof document!=='undefined'&&document.head){const s=document.createElement('style');s.textContent='body.mixing #tip,body.mixing #toast{visibility:hidden}';document.head.appendChild(s)}
