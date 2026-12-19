/* ───────── 인물마다 다른 평타·기술 그림 (12/16) ─────────
   사용자: "다른 애들도 전은자처럼 많이 강해져야 하는거 아닌가? 시각적으로도. 그리고 기술도 너무 허접해"
   그전: 평타는 색만 다른 구슬, 기술은 흰 고리+빛줄기라 누가 썼는지 구분이 안 됐다.
   ① 평타 탄 모양: RG_FX의 v(그림 이름)로 고른다 — 판정(크기·피해)은 a 그대로라 놀이는 안 바뀐다.
      plum 매화(매설화) · star 별(위청랑) · dark 검은 불꽃(흑련) · blood 핏빛 초승달(적령) · ironfan 쇠 부채(전은자) · leaf 댓잎 검(청아) · icicle 얼음 창(설리)
   ② 탄이 없는 평타: sgx 사건 — bolt 꺾이는 번개(뇌소) · fall 하늘에서 내려꽂히는 주먹(금아)·봉(소소) · emb 태극(유소요)·광배(정혜)
   ③ 기술을 쓰면 인물마다 큰 문양이 한 번 터진다(SIG). 순간 멈춤·화면 흔들림·당김을 같이 준다.
   고해상도 층(#hd)에만 그린다. 옛 방식(gf_hd=old)에서는 탄이 둥근 구슬로 보인다 */
const SGS={plum:1,star:1,dark:1,blood:1,ironfan:1,leaf:1,icicle:1};
let SG=[];
function sgEv(W,e){if(typeof hdOn!=='function'||!hdOn(W))return;
  if(e.k==='skfx'){const M=W.party[W.act];if(!M||!SIG[M.id])return;const p=W.pl;let ax=e.ax||0,ay=(e.ax||e.ay)?e.ay:1;const L=Math.hypot(ax,ay)||1;ax/=L;ay/=L;
    SG.push({k:'sig',id:M.id,x:p.x,y:p.y-6,ax,ay,a:Math.atan2(ay,ax),t:0,T:SIG[M.id].T||.8,c:M.c.c,sd:Math.random()*99});
    e.id='_sig';   // 옛 기술 그림(SKFX)은 빼고 새 문양으로 바꾼다 — 옛 그림이 "허접하다"는 말의 원인(네모 주먹, 하얗게 뭉개지는 고리)
    W.stop=Math.max(W.stop||0,.07);shake=Math.max(shake,5);zoomP=Math.max(zoomP,1.1);HS.push({k:'flash',c:M.c.c,a:.22,t:0,T:.18});return}
  if(e.k==='sgx'&&e.t2==='artc'){artSched(W,e);return}
  if(e.k==='sgx')SG.push(Object.assign({t:0,T:e.T||.3,sd:Math.random()*99},e))}
/* ⑥ 무공 그림 (12/16): 쓰고 남은 NovelAI 후보를 속성 색으로 물들인 27장(illust/art). 모양: ring 바닥에 눕혀 퍼진다 · cut 빠르게 돈다 · stand 서서 번쩍(번개·연꽃·별) · beam 빛줄기로 늘인다 · spin/aim 탄
   극성(공명 셋)이면 금빛 테두리. 옛 고리·빛줄기 그림은 그대로 밑에 깔린다 */
const ARTM={bungsan:['ring',0.0],hanbing:['ring',0.0],noejeong:['ring',0.0],pacheon:['ring',0.0],sajahu:['ring',0.0],cheoneum:['ring',0.0],jincheon:['ring',0.0],myeoljeol:['ring',0.0],hosin:['ring',0.0],unki:['ring',0.0],pokgi:['ring',0.0],ihyeong:['stand',0.0],manhwa:['cut',0.0],janyeong:['cut',0.0],ilseom:['beam',0.0],cheonoe:['beam',0.0],nokrim:['beam',0.0],sinbyeong:['beam',0.0],jilpung:['beam',0.0],geomgi:['spin',0.0],yuseong:['spin',0.0],tangeum:['aim',-3.14],bido:['aim',2.19],dokchim:['aim',2.24],hyeolpyo:['aim',-2.74],pokwu:['aim',2.19],hoeseon:['spin',0]};let ARTLAST=null;
function artSched(W,e){const m=ARTM[e.id];ARTLAST={id:e.id,geuk:e.geuk,at:performance.now()};if(!m||!IM['art_'+e.id])return;let cut=0;
  for(const q of e.tl){const pr=q[1],o=q[2]||{};
    if((m[0]==='ring'||m[0]==='cut'||m[0]==='stand')&&(pr==='ring'||pr==='shield'||pr==='heal'||pr==='buff')){if(o.cut){if(cut++)continue}
      SG.push({k:'sgx',t2:'art',id:e.id,mode:m[0],r:o.r||46,d:q[0],t:0,T:q[0]+(m[0]==='cut'?.75:m[0]==='stand'?.55:.5),geuk:e.geuk,sd:Math.random()*99})}
    else if(m[0]==='beam'&&(pr==='beam'||pr==='dashHit'))SG.push({k:'sgx',t2:'art',id:e.id,mode:'beam',len:o.len||0,w:o.w||14,ang:o.ang||0,dash:pr==='dashHit',d:q[0],t:0,T:q[0]+.38,geuk:e.geuk,sd:Math.random()*99})
    else if(m[0]==='beam'&&pr==='dash')ARTLAST.x0=W.pl.x,ARTLAST.y0=W.pl.y}}
function artFx(W,f){if(f.t<f.d)return;const im=IM['art_'+f.id];if(!im)return;const p=W.pl;if(!f.on){f.on=1;f.x=f.px!=null?f.px:p.x;f.y=f.py!=null?f.py:p.y;f.a=Math.atan2(p.fy||0,(p.fx||p.fy)?p.fx:1)+(f.ang||0);if(f.dash&&ARTLAST&&ARTLAST.x0!=null){f.x0=ARTLAST.x0;f.y0=ARTLAST.y0}}
  const u=Math.min(1,(f.t-f.d)/(f.T-f.d)),eo=1-Math.pow(1-Math.min(1,u/.35),3),fade=Math.pow(1-u,1.2),gk=f.geuk;
  const put=(x,y,w,h,rot,al,sy)=>{hx.save();hx.translate(x,y);if(sy)hx.scale(1,sy);hx.rotate(rot);if(gk){sgA(al*.35);hx.drawImage(goldOf(im,'art_'+f.id),-w*.6,-h*.6,w*1.2,h*1.2)}sgA(al);hx.drawImage(im,-w/2,-h/2,w,h);hx.restore();hx.globalAlpha=1};
  if(f.mode==='ring'||f.mode==='cut'){const D=Math.min(260,f.r*2.1)*(.45+.55*eo),asp=im.width/im.height,w=asp>=1?D:D*asp,h=asp>=1?D/asp:D;put(f.x,f.y-4,w,h,f.mode==='cut'?u*7:u*.7,fade*.95,f.mode==='cut'?.85:.75)}
  else if(f.mode==='stand'){const H=Math.max(90,f.r*2.4)*(.8+.2*eo),w=H*im.width/im.height;put(f.x,f.y+6-H/2,w,H,0,fade*(.75+.25*Math.random()))}
  else{let x0=f.x,y0=f.y-5,x1,y1;if(f.dash&&f.x0!=null){x0=f.x0;y0=f.y0-5;x1=p.x;y1=p.y-5}else{x1=x0+Math.cos(f.a)*f.len;y1=y0+Math.sin(f.a)*f.len}
    const L=Math.hypot(x1-x0,y1-y0)*Math.min(1,u/.12),a=Math.atan2(y1-y0,x1-x0),th=Math.max(14,f.w*2.4);put(x0+Math.cos(a)*L/2,y0+Math.sin(a)*L/2,L*1.08,th,a,fade)}}
function artShot(s,al){const id=s.aimg,im=IM['art_'+id],m=ARTM[id];if(!im||!m)return false;const lt=(s.T-s.life)||0,L=(s.r||6)*4.2,w=L,h=L*im.height/im.width;
  hx.save();hx.translate(s.x,s.y);hx.rotate(m[0]==='spin'?lt*13:s.a-m[1]);if(s.ageuk){sgA(al*.3);hx.drawImage(goldOf(im,'art_'+id),-w*.58,-h*.58,w*1.16,h*1.16)}sgA(al);hx.drawImage(im,-w/2,-h/2,w,h);hx.restore();hx.globalAlpha=1;return true}
{const t0=takeEvents;takeEvents=function(W){let ult=0;for(const e of W.ev){if(e.k==='sgx'||e.k==='skfx')sgEv(W,e);if(e.k==='ultfx')ult=1}const r=t0(W);if(ult)ultImg(W);return r}}

/* ④ 궁극기 그림 (12/16): NovelAI로 뽑은 검은 바탕 이펙트 그림(illust/ult, 사용자가 고른 15장)을 빛으로 겹친다.
   사용자: "너 그림이라고는 원을 길게 늘리고 직선을 잘 배치하고 이런 느낌" → 궁극기는 내가 그린 도형 대신 그림을 쓴다.
   흐름: 얼굴 컷인(그대로, 화면이 멈춘 동안) → 그림이 작게 번쩍 나타나 커진다 → 궁극기 동안 사람마다 다르게 움직인다 → 커지며 흩어지고 마지막에 번쩍.
   그림이 있으면 옛 궁극기 그림(ULTFX)과 고해상도 덧그림(hdUlt)은 뺀다. 화면 어둡게 하기(hdDim)는 그대로 */
const UMO={maeseolhwa:'spin',wicheongrang:'spin',yusoyo:'spin',bangsohong:'spin',jeonghye:'rise',noeso:'flick',cheongseong5:'spin',danchaeun:'pulse',gongdong5:'spin',heukryeon:'rise',blood5:'spin',jeoneunja:'pulse',ice5:'spin',beggar5:'rise',tang5:'pulse'};
function ultImg(W){const M=W.party[W.act];if(!ultShow||!M||typeof hdOn!=='function'||!hdOn(W)||!IM['ult_'+M.id])return;
  ultShow.img=M.id;ultShow.mo=UMO[M.id]||'pulse';ultShow.fx={tail:.55,under(){},over(){}};ultShow.T=ultShow.dur+.55;ultShow.c=M.c.c;ultShow.br=UBR[M.id]||1;ultShow.awk=!!M.awk}
const UBR={jeonghye:.6,yusoyo:.7,bangsohong:.8,ice5:.75,gongdong5:.85};   // 밝아서 하얗게 덮던 그림
function ultDraw(W,U){const im=IM['ult_'+U.img];if(!im)return;const p=W.pl,t=U.t,D=U.dur,x=p.x,y=p.y-22;
  if(!U.go&&t>0){U.go=1;HS.push({k:'flash',c:U.c,a:.35,t:0,T:.22});zoomP=Math.max(zoomP,1.2);shake=Math.max(shake,4)}
  if(!U.end&&t>=D&&U.awk){HS.push({k:'flash',c:'#ffe45a',a:.22,t:0,T:.35});HS.push({k:'ring',x,y,r:170,c:'#ffe45a',w:5,t:0,T:.6});HN.push({x,y:y-30,s:'각성',c:'#ffe45a',t:0,T:1.1,big:1,g:'#ffe45a'});hSpark(x,y,'#ffe45a',30,140,420,.6,2,30)}
  if(!U.end&&t>=D){U.end=1;HS.push({k:'flash',c:'#ffffff',a:.5,t:0,T:.3});HS.push({k:'ring',x,y,r:130,c:U.c,w:4,t:0,T:.5});hSpark(x,y,U.c,30,120,380,.55,1.8,40);shake=Math.max(shake,7);zoomP=Math.max(zoomP,1.5)}
  const ap=Math.min(1,t/.16),ein=1-Math.pow(1-Math.min(1,t/.38),3),back=ein+Math.sin(Math.min(1,t/.38)*Math.PI)*.08,out=t>D?Math.min(1,(t-D)/.55):0;
  const st=Math.min(1,Math.max(0,(t-.55)/.35)),pk=U.br||1;   // st: 처음 크게 보인 뒤 옅게 가라앉는 정도 · br: 밝은 그림은 덜 진하게
  let s=(.5+.5*back)*(1-.12*st)*(1+out*.5),a=ap*(1-out)*(1-.62*st)*pk,rot=0,dx=0,dy=0;
  if(U.mo==='spin')rot=t*.55*(U.img==='blood5'?-1.6:1);
  else if(U.mo==='rise'){dy=(1-ein)*46-out*30}
  else if(U.mo==='flick'){a*=.72+.28*Math.random();dx=(Math.random()-.5)*3}
  else s*=1+.035*Math.sin(t*15);
  if(U.awk){s*=1.1;a=ap*(1-out)*(1-.45*st)*pk}   // 각성: 조금 더 크고, 덜 가라앉는다
  const H=VH*1.02*s,Wd=H*im.width/im.height;hx.save();hx.globalCompositeOperation='lighter';hx.translate(x+dx,y+dy);
  if(U.awk){hx.save();hx.rotate(-rot*1.3-t*.4);hx.globalAlpha=Math.max(0,Math.min(1,a*.3*pk));hx.drawImage(goldOf(im,'ult_'+U.img),-Wd*.6,-H*.6,Wd*1.2,H*1.2);hx.restore()}
  hx.rotate(rot);hx.globalAlpha=Math.max(0,Math.min(1,a*.95));hx.drawImage(im,-Wd/2,-H/2,Wd,H);
  if(t<.3){hx.globalAlpha=(1-t/.3)*.5;hx.drawImage(im,-Wd/2*1.06,-H/2*1.06,Wd*1.06,H*1.06)}   // 나타날 때 한 번 더 겹쳐 번쩍
  hx.restore();hx.globalAlpha=1;
  if(t<D&&Math.random()<.5&&HP.length<540&&thOf(U.img)[0]!=='ms')hTheme(U.img,x+(Math.random()-.5)*120,y+(Math.random()-.5)*160,1,20,80,.7)}

/* 그리기 도우미 */
function sgA(a){hx.globalAlpha=Math.max(0,Math.min(1,a))}
function sgPoly(pts,fill){hx.beginPath();hx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)hx.lineTo(pts[i],pts[i+1]);hx.closePath();hx.fillStyle=fill;hx.fill()}
function sgBolt(x0,y0,x1,y1,c,w,al,sd){const n=7,dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,pts=[x0,y0];
  for(let i=1;i<n;i++){const u=i/n,o=(hash(i,sd|0,7)-.5)*Math.min(18,L*.22);pts.push(x0+dx*u+nx*o,y0+dy*u+ny*o)}pts.push(x1,y1);
  hx.lineCap='round';hx.lineJoin='round';for(const [k,col,o] of [[3.2,c,.3],[1.4,c,.85],[.55,'#ffffff',1]]){sgA(al*o);hx.strokeStyle=col;hx.lineWidth=w*k;hx.beginPath();hx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)hx.lineTo(pts[i],pts[i+1]);hx.stroke()}hx.globalAlpha=1}
function sgFlower(x,y,r,rot,n,c,c2,al){for(let i=0;i<n;i++){const a=rot+i*6.2832/n;hx.save();hx.translate(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5);hx.rotate(a);sgA(al*.38);hx.fillStyle=c;hx.beginPath();hx.ellipse(0,0,r*.55,r*.36,0,0,6.2832);hx.fill();sgA(al*.42);hx.fillStyle=c2;hx.beginPath();hx.ellipse(-r*.1,0,r*.3,r*.17,0,0,6.2832);hx.fill();hx.restore()}hGlow(x,y,r*.35,'#ffffff',al*.6);hx.globalAlpha=1}
function sgTaeguk(x,y,r,rot,c,al){hx.save();hx.translate(x,y);hx.scale(1,.72);hx.rotate(rot);sgA(al*.2);hx.fillStyle='#dfe8f4';hx.beginPath();hx.arc(0,0,r,-1.5708,1.5708);hx.arc(0,r/2,r/2,1.5708,-1.5708,true);hx.arc(0,-r/2,r/2,1.5708,-1.5708,false);hx.fill();
  sgA(al*.32);hx.fillStyle=c;hx.beginPath();hx.arc(0,0,r,1.5708,4.7124);hx.arc(0,-r/2,r/2,4.7124,1.5708,true);hx.arc(0,r/2,r/2,4.7124,1.5708,false);hx.fill();
  sgA(al);hx.fillStyle=c;hx.beginPath();hx.arc(0,-r/2,r*.14,0,6.2832);hx.fill();hx.fillStyle='#ffffff';hx.beginPath();hx.arc(0,r/2,r*.14,0,6.2832);hx.fill();
  hx.strokeStyle='#ffffff';hx.lineWidth=1.6;sgA(al*.9);hx.beginPath();hx.arc(0,0,r,0,6.2832);hx.stroke();sgA(al*.45);hx.lineWidth=1;hx.beginPath();hx.arc(0,0,r*1.18,0,6.2832);hx.stroke();
  for(let i=0;i<8;i++){const a=i*.7854;hx.save();hx.rotate(a);hx.translate(0,-r*1.32);sgA(al*.7);hx.fillStyle=c;for(let k=0;k<3;k++)hx.fillRect(-r*.13,k*r*.06,r*.26*((i+k)%2?1:.42)+ (((i+k)%2)?0:0),r*.035);hx.restore()}hx.restore();hx.globalAlpha=1}
function sgGear(x,y,r,rot,c,al){hx.save();hx.translate(x,y);hx.scale(1,.75);hx.rotate(rot);sgA(al*.8);hx.fillStyle=c;hx.beginPath();const N=10;for(let i=0;i<N*2;i++){const a=i*Math.PI/N,rr=i%2?r:r*.8;hx.lineTo(Math.cos(a-.12)*rr,Math.sin(a-.12)*rr);hx.lineTo(Math.cos(a+.12)*rr,Math.sin(a+.12)*rr)}hx.closePath();hx.fill();
  hx.globalCompositeOperation='destination-out';hx.beginPath();hx.arc(0,0,r*.5,0,6.2832);hx.fill();hx.globalCompositeOperation='lighter';sgA(al);hx.strokeStyle='#ffffff';hx.lineWidth=1.2;hx.beginPath();hx.arc(0,0,r*.5,0,6.2832);hx.stroke();
  for(let i=0;i<6;i++){const a=i*1.0472;hx.beginPath();hx.moveTo(Math.cos(a)*r*.18,Math.sin(a)*r*.18);hx.lineTo(Math.cos(a)*r*.5,Math.sin(a)*r*.5);hx.stroke()}hx.restore();hx.globalAlpha=1}
function sgSnow(x,y,r,rot,c,al){hx.save();hx.translate(x,y);hx.scale(1,.72);hx.rotate(rot);hx.lineCap='round';for(const [w,col,o] of [[5,c,.3],[2.2,c,.9],[.9,'#ffffff',1]]){sgA(al*o);hx.strokeStyle=col;hx.lineWidth=w;hx.beginPath();
  for(let i=0;i<6;i++){const a=i*1.0472,ca=Math.cos(a),sa=Math.sin(a);hx.moveTo(0,0);hx.lineTo(ca*r,sa*r);for(const [u,b] of [[.38,.26],[.62,.22],[.84,.14]]){const bx=ca*r*u,by=sa*r*u;for(const s of [-1,1]){const aa=a+s*.75;hx.moveTo(bx,by);hx.lineTo(bx+Math.cos(aa)*r*b,by+Math.sin(aa)*r*b)}}}hx.stroke()}
  hx.restore();hx.globalAlpha=1}
function sgPalm(x,y,a,s,c,al){hx.save();hx.translate(x,y);hx.rotate(a+1.5708);for(const [k,col,o] of [[1.15,c,.18],[1,c,.3]]){sgA(al*o);hx.fillStyle=col;hx.beginPath();hx.ellipse(0,s*.15,s*.42*k,s*.46*k,0,0,6.2832);hx.fill();
  for(let i=0;i<4;i++){const fx=(i-1.5)*s*.21;hx.beginPath();hx.ellipse(fx,-s*.42-(i===1||i===2?s*.08:0),s*.1*k,s*.3*k,0,0,6.2832);hx.fill()}hx.beginPath();hx.ellipse(-s*.5,s*.02,s*.1*k,s*.24*k,-.7,0,6.2832);hx.fill()}
  sgA(al);hx.strokeStyle='#fff3c0';hx.lineWidth=Math.max(1,s*.05);hx.beginPath();hx.ellipse(0,s*.15,s*.42,s*.46,0,0,6.2832);hx.stroke();for(let i=0;i<4;i++){const fx=(i-1.5)*s*.21;hx.beginPath();hx.ellipse(fx,-s*.42-(i===1||i===2?s*.08:0),s*.1,s*.3,0,0,6.2832);hx.stroke()}hx.beginPath();hx.ellipse(-s*.5,s*.02,s*.1,s*.24,-.7,0,6.2832);hx.stroke();hx.restore();hx.globalAlpha=1}
function sgDie(x,y,s,rot,pip,al){hx.save();hx.translate(x,y);hx.rotate(rot);hx.globalCompositeOperation='source-over';sgA(al);hx.fillStyle='#f6efe0';hx.strokeStyle='#5a3a22';hx.lineWidth=1.2;const r=s*.22;hx.beginPath();hx.moveTo(-s/2+r,-s/2);hx.arcTo(s/2,-s/2,s/2,s/2,r);hx.arcTo(s/2,s/2,-s/2,s/2,r);hx.arcTo(-s/2,s/2,-s/2,-s/2,r);hx.arcTo(-s/2,-s/2,s/2,-s/2,r);hx.closePath();hx.fill();hx.stroke();
  const P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[pip];hx.fillStyle=pip===1||pip===4?'#d02a2a':'#2a1a14';for(const q of P){hx.beginPath();hx.arc(q[0]*s*.25,q[1]*s*.25,s*.09,0,6.2832);hx.fill()}hx.globalCompositeOperation='lighter';hx.restore();hx.globalAlpha=1}

/* ③ 기술 문양: d(f,q,e) — q 0→1 진행, e 부드러운 진행 */
const SIG={
  maeseolhwa:{T:.85,d(f,q,e){if(!f.go){f.go=1;hPetal(f.x,f.y,46,60,230,1.1,12,'#f6a8c4','#fde4ec');HS.push({k:'ring',x:f.x,y:f.y+6,r:96,c:'#f6a8c4',w:3,t:0,T:.5})}
    sgFlower(f.x,f.y,18+e*46,q*1.4,5,'#e0508a','#f6a8c4',1-q);sgFlower(f.x,f.y,8+e*18,-q*2,5,'#f487b4','#ffffff',(1-q)*.8)}},
  wicheongrang:{T:.8,d(f,q,e){const bx=f.x-f.ax*14,by=f.y-f.ay*14;hCres(bx,by-6,f.a,30+e*14,9,1.25,'#9cc4ff',(1-q)*.8);
    for(let i=0;i<3;i++){const u=Math.max(0,Math.min(1,(q-i*.12)/.3));if(u<=0)continue;const d=34+i*34,x=f.x+f.ax*d,y=f.y+f.ay*d,R=(10+i*3)*(1+u*.5),al=(1-q)*Math.min(1,u*3);
      hBlade(x,y,q*3,R,2.2,'#bcd4ff',al);hBlade(x,y,q*3+1.5708,R,2.2,'#bcd4ff',al);hBlade(x,y,q*3+.785,R*.55,1.4,'#ffffff',al);hGlow(x,y,R*1.2,'#8fb8ff',al*.7);
      if(!f['s'+i]&&u>0){f['s'+i]=1;hSpark(x,y,'#bcd4ff',8,60,180,.35,1.2,0)}}}},
  yusoyo:{T:.9,d(f,q,e){sgTaeguk(f.x,f.y+8,26+e*36,q*3.2,'#6a90c8',(1-q*q)*.85);}},
  bangsohong:{T:.7,d(f,q,e){const d=20+e*70,s=34+e*44;sgPalm(f.x+f.ax*d,f.y+f.ay*d,f.a,s,'#ffc24a',(1-q)*1.1);hGlow(f.x+f.ax*d,f.y+f.ay*d,s,'#ffd66e',(1-q)*.6);
    if(q>.15&&!f.go){f.go=1;hSpark(f.x+f.ax*60,f.y+f.ay*60,'#ffd66e',22,80,260,.5,1.6,40)}}},
  jeonghye:{T:.9,d(f,q,e){const x=f.x,y=f.y-4,R=18+e*16,al=(1-q)*.8;hGlow(x,y,R*1.4,'#ffd98a',al*.35);hx.strokeStyle='#ffe9b0';hx.lineWidth=2;sgA(al*.9);hx.beginPath();hx.arc(x,y,R,0,6.2832);hx.stroke();
    for(let i=0;i<16;i++){const a=i*.3927+q*.6;hBlade(x+Math.cos(a)*(R+10+e*10),y+Math.sin(a)*(R+10+e*10),a,6+e*8,1.2,'#ffd98a',al*.8)}
    sgFlower(x,f.y+12,10+e*8,0,8,'#e8a0b8','#ffd8c0',al*.8)}},
  noeso:{T:.55,d(f,q,e){if(!f.pts){f.pts=[];for(let i=0;i<3;i++){const d=30+i*32,x=f.x+f.ax*d+(hash(i,f.sd|0,3)-.5)*30,y=f.y+f.ay*d+(hash(i,f.sd|0,5)-.5)*20;f.pts.push([x,y])}}
    f.pts.forEach((pt,i)=>{const u=q-i*.08;if(u<0||u>.6)return;const al=1-u/.6;sgBolt(pt[0]+(hash(i,9,f.sd|0)-.5)*10,pt[1]-120,pt[0],pt[1],'#c8b4ff',2.4,al,f.sd+i+((u*20)|0));hGlow(pt[0],pt[1],24,'#e0d4ff',al*.8);
      if(!f['b'+i]){f['b'+i]=1;HS.push({k:'ring',x:pt[0],y:pt[1]+6,r:30,c:'#c8b4ff',w:2,t:0,T:.3});hSpark(pt[0],pt[1],'#e0d4ff',10,60,200,.35,1.3,80);shake=Math.max(shake,3)}})}},
  cheongseong5:{T:.85,d(f,q,e){for(let arm=0;arm<3;arm++)for(let i=0;i<9;i++){const u=i/9,a=arm*2.094+u*3.2+q*5,r=10+u*(30+e*40);const x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r*.75;hBlade(x,y,a+1.5708,4+u*5,1.6+u,i%2?'#8fe08a':'#c8f5b0',(1-q)*(1-u*.4))}
    hGlow(f.x,f.y,30+e*20,'#8fe08a',(1-q)*.4)}},
  danchaeun:{T:.7,d(f,q,e){const L=150,ex=f.x+f.ax*L,ey=f.y+f.ay*L,u=Math.min(1,q/.25);hBlade((f.x+ex)/2,(f.y+ey)/2,f.a,L/2*u,4*(1-q*.6),'#ff8a5a',1-q);
    const sx=f.x+f.ax*L*u,sy=f.y+f.ay*L*u;hGlow(sx,sy,26+e*10,'#ff6a3a',(1-q));hGlow(sx,sy,12,'#fff0c0',(1-q));sgA(1-q);hx.strokeStyle='#ffd0a0';hx.lineWidth=1.4;hx.beginPath();hx.arc(sx,sy,16+e*16,0,6.2832);hx.stroke();
    for(let i=0;i<8;i++){const a=i*.785+q;hBlade(sx+Math.cos(a)*(20+e*14),sy+Math.sin(a)*(20+e*14),a,5,1.2,'#ffb070',1-q)}hx.globalAlpha=1}},
  gongdong5:{T:.7,d(f,q,e){const x=f.x,y=f.y+8,R=18+e*60;for(let i=0;i<7;i++){const a=i*.8976-1.5708;hBlade(x+Math.cos(a)*R*.55,y+Math.sin(a)*R*.55*.72,a,R*.55,3*(1-q),'#ffd24a',1-q)}
    HS.length;sgA(1-q);hx.strokeStyle='#ffe9a0';hx.lineWidth=2.4*(1-q)+.4;hx.beginPath();hx.ellipse(x,y,R,R*.72,0,0,6.2832);hx.stroke();hGlow(x,y,22,'#ffffff',(1-q)*.8);
    if(!f.go){f.go=1;hSpark(x,y,'#ffd24a',24,80,260,.5,1.6,60);shake=Math.max(shake,7)}hx.globalAlpha=1}},
  heukryeon:{T:.9,d(f,q,e){const x=f.x,y=f.y+4,R=16+e*44;hx.globalCompositeOperation='source-over';for(let i=0;i<8;i++){const a=i*.785+q*.4;hx.save();hx.translate(x+Math.cos(a)*R*.5,y+Math.sin(a)*R*.5*.72);hx.rotate(a);sgA((1-q)*.5);hx.fillStyle='#1a0a26';hx.beginPath();hx.ellipse(0,0,R*.55,R*.22,0,0,6.2832);hx.fill();hx.restore()}
    hx.globalCompositeOperation='lighter';for(let i=0;i<8;i++){const a=i*.785+q*.4;hCres(x+Math.cos(a)*R*.5,y+Math.sin(a)*R*.5*.72,a,R*.5,R*.1,.9,'#b06aff',(1-q)*.9)}hGlow(x,y,R*.7,'#b06aff',(1-q)*.7);hGlow(x,y,10,'#f0d0ff',(1-q))}},
  blood5:{T:.85,d(f,q,e){const R=26+e*22;for(let k=0;k<2;k++){const a=q*7+k*3.1416;hCres(f.x+Math.cos(a)*R*.3,f.y+Math.sin(a)*R*.3,a+1.5708,R,R*.2,1.3,'#ff3a4a',(1-q)*.95)}hGlow(f.x,f.y,R*1.3,'#ff3a4a',(1-q)*.5);
    if(!f.go){f.go=1;hTheme('blood5',f.x,f.y,30,40,200,.9)}}},
  jeoneunja:{T:1,d(f,q,e){for(let i=0;i<3;i++){const u=Math.min(1,q/.55),x=f.x+(i-1)*20,y0=f.y-46,y=y0+u*u*30,pip=1+((hash(i,f.sd|0,11)*6)|0),sp=(1-u)*9;
      sgDie(x,y,12,sp*(1-u)+(i-1)*.2,u<1?1+(((q*30)|0)+i)%6:pip,Math.min(1,(1-q)*2.2));if(u>=1&&!f['d'+i]){f['d'+i]=1;hSpark(x,y,'#ffd030',10,40,160,.4,1.2,80);HS.push({k:'glow',x,y,r:18,c:'#ffd030',t:0,T:.3})}}
    if(!f.go){f.go=1;for(let i=0;i<14&&HP.length<560;i++){const a=f.a+(Math.random()-.5)*1.6,v=120+Math.random()*120;HP.push({k:'sh',x:f.x,y:f.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,T:.6,s:2.6,c:'#ffd030',g:40,d:1.8,r:0,vr:10,w:0})}}}},
  ice5:{T:.95,d(f,q,e){sgSnow(f.x,f.y+8,22+e*50,q*.8,'#a0e0ff',1-q*q);hGlow(f.x,f.y+8,30+e*30,'#a0e0ff',(1-q)*.35);if(!f.go){f.go=1;hTheme('ice5',f.x,f.y,28,40,180,1)}}},
  beggar5:{T:.6,d(f,q,e){const sw=3.6,R=44;for(let k=0;k<2;k++){const u=Math.min(1,Math.max(0,(q-k*.22)/.4));if(u<=0)continue;const dir=k?-1:1,a0=f.a-dir*sw/2,head=a0+dir*sw*u;
      hSlash(f.x,f.y,R-k*8,a0+dir*sw*Math.max(0,u-.6),head,5,'#ffb84a',1-q);if(u<1)hGlow(f.x+Math.cos(head)*(R-k*8),f.y+Math.sin(head)*(R-k*8),12,'#fff0c0',.8)}
    if(!f.go){f.go=1;hTheme('beggar5',f.x,f.y+6,26,60,220,.7)}}},
  tang5:{T:.85,d(f,q,e){sgGear(f.x,f.y+6,16+e*14,q*4,'#8fe36a',1-q);sgGear(f.x+20+e*6,f.y-6,9+e*6,-q*6,'#c8a060',(1-q)*.9);
    if(!f.go){f.go=1;for(let i=0;i<16&&HP.length<560;i++){const a=i*.3927,v=170;HP.push({k:'sh',x:f.x,y:f.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.75,t:0,T:.45,s:3,c:'#c8f5a0',g:0,d:.5,r:a,vr:0,w:0})}hTheme('tang5',f.x,f.y,20,20,90,1.1)}}}};

/* ① 탄 모양 */
function sgShot(s,al,C2){const ca=Math.cos(s.a),sa=Math.sin(s.a),r=(s.r||5)*(s.awk?1.4:1),lt=(s.T-s.life)||0;
  if(s.fx==='plum'){sgFlower(s.x,s.y,r*1.25,lt*9,5,'#e0508a','#f6a8c4',al*.8);if(Math.random()<.08)hPetal(s.x,s.y,1,10,40,.6,9,'#f6a8c4','#fde4ec')}
  else if(s.fx==='star'){const tw=1+.25*Math.sin(lt*30);hBlade(s.x-ca*r*1.6,s.y-sa*r*1.6,s.a,r*2.2,r*.35,'#8fb8ff',al*.45);hBlade(s.x,s.y,lt*4,r*1.7*tw,r*.42,'#bcd4ff',al);hBlade(s.x,s.y,lt*4+1.5708,r*1.7*tw,r*.42,'#bcd4ff',al);hGlow(s.x,s.y,r*2.4,'#8fb8ff',al*.6);hGlow(s.x,s.y,r*.9,'#ffffff',al)}
  else if(s.fx==='dark'){for(let k=3;k>=1;k--)hGlow(s.x-ca*k*r*.9,s.y-sa*k*r*.9-k*.6,r*(1.9-k*.3),'#9a4aff',al*(.5-k*.1));hGlow(s.x,s.y,r*2.4,'#b06aff',al*.7);hx.globalCompositeOperation='source-over';sgA(al*.9);hx.fillStyle='#14061e';hx.beginPath();hx.arc(s.x,s.y,r*.62,0,6.2832);hx.fill();hx.globalCompositeOperation='lighter';hGlow(s.x,s.y,r*.4,'#f0d0ff',al*.7);hx.globalAlpha=1}
  else if(s.fx==='blood'){const sp=lt*14;hCres(s.x,s.y,sp,r*1.6,r*.5,1.2,'#ff3a4a',al);hGlow(s.x,s.y,r*2,'#ff3a4a',al*.45);if(Math.random()<.12&&HP.length<560)HP.push({k:'em',x:s.x,y:s.y,vx:0,vy:20,t:0,T:.4,s:1,c:'#ff3a4a',g:60,d:1})}
  else if(s.fx==='ironfan'){const R=r*1.5,sp=lt*16;hx.save();hx.translate(s.x,s.y);hx.rotate(sp);sgA(al*.6);hx.fillStyle='#c89a30';hx.beginPath();hx.moveTo(0,0);hx.arc(0,0,R,-1.1,1.1);hx.closePath();hx.fill();
    sgA(al);hx.strokeStyle='#ffe9a0';hx.lineWidth=1;for(let i=0;i<=6;i++){const a=-1.1+i*2.2/6;hx.beginPath();hx.moveTo(0,0);hx.lineTo(Math.cos(a)*R,Math.sin(a)*R);hx.stroke()}hx.lineWidth=1.6;hx.beginPath();hx.arc(0,0,R,-1.1,1.1);hx.stroke();hx.restore();hGlow(s.x,s.y,R*1.3,'#ffd030',al*.5);hx.globalAlpha=1}
  else if(s.fx==='leaf'){hBlade(s.x,s.y,s.a,r*1.7,r*.5,'#8fe08a',al);hBlade(s.x,s.y,s.a,r*1.4,r*.14,'#ffffff',al*.8);hGlow(s.x,s.y,r*1.8,'#8fe08a',al*.4);if(Math.random()<.06)hTheme('cheongseong5',s.x,s.y,1,5,30,.6)}
  else if(s.fx==='icicle'){hBlade(s.x,s.y,s.a,r*1.9,r*.5,'#a0e0ff',al);hBlade(s.x-ca*r*.4,s.y-sa*r*.4,s.a,r*1.2,r*.18,'#ffffff',al);hGlow(s.x,s.y,r*2,'#a0e0ff',al*.55);if(Math.random()<.1)hSpark(s.x,s.y,'#e0f6ff',1,10,30,.3,.8,0)}}

/* ② 탄 없는 평타 */
function sgFx(W,f,q,e){
  if(f.t2==='tboom'){if(!f.go){f.go=1;hSpark(f.x,f.y,'#ff8a4a',8,60,180,.3,1.3,60)}hGlow(f.x,f.y,10+e*16,'#ff7a3a',(1-q)*.9);hGlow(f.x,f.y,6,'#fff0c0',(1-q))}
  else if(f.t2==='bolt'){const L=Math.hypot(f.x2-f.x,f.y2-f.y),a=Math.atan2(f.y2-f.y,f.x2-f.x),fl=.75+.25*Math.random();if(!sgImgAt('noeso',(f.x+f.x2)/2,(f.y+f.y2)/2,L*1.15,Math.max(14,L*.27),a,(1-q)*fl))sgBolt(f.x,f.y,f.x2,f.y2,f.c,1.8,1-q,f.sd+((q*14)|0));hGlow(f.x2,f.y2,16,f.c,(1-q)*.8)}
  else if(f.t2==='fall'){const u=Math.min(1,q/.55),y=f.y-70*(1-u*u),x=f.x;
    if(u<1){if(f.a==='fist'){hBlade(x,y-18,1.5708,22,3,'#ffd24a',.9);hGlow(x,y-6,14,'#ffd24a',.6)}else if(!sgImgAt('beggar5',x,y-30,15,60,0,.95)){hBlade(x,y-24,1.5708,26,2.6,'#ffb84a',.95)}hGlow(x,y,10,'#fff0c0',.8)}
    else{const v=(q-.55)/.45;if(!f.hit){f.hit=1;shake=Math.max(shake,2.5);hSpark(x,f.y,f.a==='fist'?'#ffd24a':'#ffb84a',12,60,200,.35,1.4,120)}
      if(f.a==='fist'&&sgImgAt('gongdong5',x,f.y,f.r*(1.6+v*1.2),f.r*(1.6+v*1.2),v*.6,(1-v)*.95,.72)){}else if(f.a==='staff'&&sgImgAt('beggar5',x,f.y-30*(1-v*.3),15,60,0,(1-v)*.9)){hGlow(x,f.y,f.r*(.6+v*.6),'#ffb84a',(1-v)*.6)}else
      for(let i=0;i<6;i++){const a=i*1.0472+(f.sd%1);hBlade(x+Math.cos(a)*(8+v*f.r*.6),f.y+Math.sin(a)*(8+v*f.r*.6)*.72,a,6+v*6,1.6*(1-v),f.a==='fist'?'#ffe9a0':'#ffd08a',1-v)}hGlow(x,f.y,f.r*(.6+v*.6),f.a==='fist'?'#ffd24a':'#ffb84a',(1-v)*.6)}}
  else if(f.t2==='emb'&&sgImg(f.id)){const R=f.r*(.9+e*1.3);sgImgAt(f.id,f.x,f.y+4,R*2,R*2,f.id==='yusoyo'?-q*2.4:0,(1-q)*(f.id==='yusoyo'?.8:.9),.72)}
  else if(f.t2==='emb'){if(f.id==='yusoyo')sgTaeguk(f.x,f.y+6,f.r*(.45+e*.4),q*2,'#8fb0d8',(1-q)*.85);
    else{const R=f.r*(.3+e*.5);hGlow(f.x,f.y-4,R,'#ffd98a',(1-q)*.45);for(let i=0;i<12;i++){const a=i*.5236+q;hBlade(f.x+Math.cos(a)*R,f.y-4+Math.sin(a)*R*.75,a,5+e*5,1.2,'#ffe9b0',(1-q)*.8)}sgFlower(f.x,f.y+8,8+e*8,q,8,'#ffd0dc','#fff4e0',(1-q)*.8)}}}

/* ⑤ 평타 그림 (12/16): NovelAI로 뽑은 그림(illust/shot, 사용자가 Anlas로 뽑은 49장 중 고른 15장)이 있으면 도형 대신 쓴다.
   SH: k 탄 다루는 법(spin 돈다 · aim 날아가는 쪽을 본다 · still 그대로) · a0 그림 속 앞쪽 각도 · z 크기(탄 반지름의 몇 배, 월드 화소) */
const SH={maeseolhwa:{k:'aim',a0:2.36,z:4.2},wicheongrang:{k:'still',z:6.4},bangsohong:{k:'aim',a0:Math.PI,z:7},heukryeon:{k:'spin',z:6.5,v:-4},blood5:{k:'spin',z:5.2,v:12},jeoneunja:{k:'spin',z:3.6,v:14},
  cheongseong5:{k:'aim',a0:-1.5708,z:4},ice5:{k:'aim',a0:-1.03,z:4.4},danchaeun:{k:'aim',a0:0,z:9.5}};
const sgImg=id=>typeof IM!=='undefined'&&IM['shot_'+id];
/* 각성(12/16): 사용자 "금빛으로 섞으면 안 어색하려나?" → 색은 그대로, 그림 모양을 금빛으로 칠한 사본을 뒤에 조금 크게 덧댄다(테두리처럼) */
const GOLD={};let SGAWK=false,W0=null;
function tintOf(im,key,col){const k=key+col;if(GOLD[k])return GOLD[k];const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return GOLD[k]=c}   // 전용 무기: 인물 색 테두리
function goldOf(im,key){if(GOLD[key])return GOLD[key];const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#ffc83a';g.fillRect(0,0,c.width,c.height);return GOLD[key]=c}
function sgSkip(s){if(s.src==='art'&&!s.aimg&&ARTLAST&&performance.now()-ARTLAST.at<1500&&ARTM[ARTLAST.id]&&(ARTM[ARTLAST.id][0]==='spin'||ARTM[ARTLAST.id][0]==='aim')){s.aimg=ARTLAST.id;s.ageuk=ARTLAST.geuk}
  return !!(SGS[s.fx]||(s.img&&SH[s.img]&&sgImg(s.img))||(s.aimg&&IM['art_'+s.aimg]))}
/* 12/17 시야(사용자 "매설화 탄이 캐릭 시야 가려" · "조금 더 옅게, 몸 주위에 돌아가는 것도"): sgDraw 탄 루프에서 몸 가까이(70칸 안) 내 탄은 옅게, 몸을 도는 탄(궤도)은 32%·그림 70%, 매설화 꽃잎은 72%(70칸부터 제 밝기) */
function sgShotImg(s,al){const im=sgImg(s.img),S=SH[s.img],lt=(s.T-s.life)||0,r=(s.r||5),L=r*S.z*(s.orb?.7:1),w=im.width>=im.height?L:L*im.width/im.height,h=im.width>=im.height?L*im.height/im.width:L;
  let rot=0;if(S.k==='spin')rot=lt*S.v;else if(S.k==='aim')rot=s.a-S.a0;else rot=Math.sin(lt*6)*.15;
  hx.save();hx.translate(s.x,s.y);hx.rotate(rot);if(s.sigw){const M2=W0&&W0.party[s.mi];if(M2){sgA(al*.4);hx.drawImage(tintOf(im,'shot_'+s.img,M2.c.c),-w*.62,-h*.62,w*1.24,h*1.24)}}if(s.awk){sgA(al*.28);const gd=goldOf(im,'shot_'+s.img);hx.drawImage(gd,-w*.58,-h*.58,w*1.16,h*1.16)}sgA(al);hx.drawImage(im,-w/2,-h/2,w,h);hx.restore();hx.globalAlpha=1;
  if(s.awk&&Math.random()<.35&&HP.length<540)HP.push({k:'em',x:s.x+(Math.random()-.5)*4,y:s.y+(Math.random()-.5)*4,vx:-Math.cos(s.a)*20,vy:-Math.sin(s.a)*20,t:0,T:.35,s:1,c:'#ffe45a',g:0,d:2})}
function sgImgAt(id,x,y,w,h,rot,al,sy){const im=sgImg(id);if(!im)return false;hx.save();hx.translate(x,y);if(sy)hx.scale(1,sy);hx.rotate(rot||0);if(SGAWK){sgA(al*.28);hx.drawImage(goldOf(im,'shot_'+id),-w*.58,-h*.58,w*1.16,h*1.16)}sgA(al);hx.drawImage(im,-w/2,-h/2,w,h);hx.restore();hx.globalAlpha=1;return true}
function sgDraw(W,dt){hx.save();hx.setTransform(HK,0,0,HK,-HOX*HK,-HOY*HK);hx.globalCompositeOperation='lighter';SGAWK=!!(W.party[W.act]&&W.party[W.act].awk);W0=W;
  if(ultShow&&ultShow.img&&W.freeze<=0){try{ultDraw(W,ultShow)}catch(er){window.__sgErr=String(er)}}
  if(!W.over)for(const s of W.shots){if(s.side==='e'||!sgSkip(s))continue;const pd=hyp(s.x-W.pl.x,s.y+6-W.pl.y),al=(.4+Math.max(0,s.life/s.T)*.6)*(s.orb?(s.artOrb?.75:.32):Math.min(1,Math.max(.05,(pd-10)/60)))*(s.img==='maeseolhwa'?.72:1);if(s.aimg&&artShot(s,al)){}else if(s.img&&SH[s.img]&&sgImg(s.img))sgShotImg(s,al);else{const M=W.party[s.mi]||W.party[W.act];sgShot(s,al,M&&M.c.c)}}
  if(!W.over)for(const s of W.shots){if(!s.tm||s.side!=='p')continue;const ca=Math.cos(Math.atan2(s.vy,s.vx)),sa=Math.sin(Math.atan2(s.vy,s.vx)),r=s.r||5,al=Math.max(.3,s.life/s.T);   // 탄 성질 표시: 유도 푸른 꼬리 · 관통 흰 줄 · 폭렬 붉은 테 · 발도 흰 섬광 · 흔적 초록 김
    if(s.home)hBlade(s.x-ca*r*2,s.y-sa*r*2,Math.atan2(s.vy,s.vx),r*2,r*.3,'#8fd0ff',al*.28);if(s.pierce&&!s.orb)hBlade(s.x-ca*r,s.y-sa*r,Math.atan2(s.vy,s.vx),r*2.6,r*.16,'#ffffff',al*.28);
    if(s.tBoom)hGlow(s.x,s.y,r*2,'#ff6a3a',al*.3);if(s.melee)hGlow(s.x,s.y,r*2.4,'#ffffff',al*.32);if(s.tTrail)hGlow(s.x,s.y,r*1.6,'#8fe36a',al*.14)}
  if(!W.over)for(const z of W.zones)if(z.tr){const q=z.t/z.T;hGlow(z.x,z.y-3,z.r*1.5,'#8fe36a',(1-q)*.2)}
  if(!W.over&&sgImg('tang5'))for(const z of W.zones){if(!z.fxo)continue;const M=W.party[z.mi];if(!M||M.id!=='tang5')continue;const q=z.t/z.T,a=Math.min(1,z.t/.25)*(1-Math.max(0,(q-.7)/.3));sgImgAt('tang5',z.x,z.y-z.r*.1,z.r*2,z.r*2,0,a*.28,.6)}   // 당화린 독 안개 웅덩이 — 12/16 사용자 "독 때문에 안 보이는데": 겹치면 인물·적이 안 보여서 옅고 납작하게(바닥에 깔리게)
  for(const f of SG){f.t+=dt;const q=Math.min(1,f.t/f.T),e=1-(1-q)*(1-q);try{if(f.k==='sig')SIG[f.id].d(f,q,e);else if(f.t2==='art')artFx(W,f);else sgFx(W,f,q,e)}catch(er){window.__sgErr=String(er)}}
  SG=SG.filter(f=>f.t<f.T);if(SG.length>60)SG=SG.slice(-60);hx.restore();hx.globalAlpha=1;hx.globalCompositeOperation='source-over'}
{const d1=drawWorld;drawWorld=function(W,dt){d1(W,dt);if(typeof hdOn==='function'&&hdOn(W)&&hx)sgDraw(W,dt||0)}}
