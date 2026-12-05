/* 신규 ★5 3기 15명의 연출(그림만): 궁극기 ULTFX · 기술 SKFX · 뽑기 대사 LINES · 장치 상태 그리기 n3Draw. 인물은 16_new5c.js, 동작은 31_new5c.js */
const cHit=(u,k,at,v)=>ultOnce(u,k,at,()=>{shake=Math.max(shake,v)});
function cDots(u,x,y,n,sp,c1,c2,seed,rise){for(let i=0;i<n;i++){const px=x+(uh(u,i,seed)-.5)*sp,py=y-10-(uh(u,i,seed+1))*sp*.5-(rise||0)*u.t*30;cx.fillStyle=rgba(i%2?c1:c2,Math.min(1,(u.T-u.t)*3));cx.fillRect(Math.round(px),Math.round(py),2,2)}}
function cDie(x,y,s,n,al){cx.globalAlpha=al;cx.fillStyle='#f4ecd8';cx.fillRect(x-s,y-s,s*2,s*2);cx.strokeStyle='#5a3a1a';cx.lineWidth=1;cx.strokeRect(x-s+.5,y-s+.5,s*2-1,s*2-1);cx.fillStyle=n===1?'#d03030':'#2a2018';
  const P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[n]||[];for(const q of P)cx.fillRect(Math.round(x+q[0]*s*.5)-1,Math.round(y+q[1]*s*.5)-1,2,2);cx.globalAlpha=1}
Object.assign(ULTFX,{
 /* 서도화 「도화난무」: 꽃잎이 소용돌이치고, 벨 때마다 분홍 물결. 끝에 꽃비가 한꺼번에 터진다 */
 seodohwa:{tail:.5,under(u,x,y){const a=ultDim(u,'#f29ab8',x,y);cx.save();cx.translate(x,y+2);cx.scale(1,.55);uFlower(0,0,90*ease(Math.min(1,u.t/.3)),-u.t*.8,'#f6a8c4','#fff3c0',.3*a);cx.restore()},
  over(u,x,y){for(let i=0;i<14;i++){const an=u.t*3.2+i*.449,r=30+((i*37)%60)+Math.sin(u.t*4+i)*8;uFlower(x+Math.cos(an)*r,y-12+Math.sin(an)*r*.6,5+i%3,u.t*5+i,'#f6a8c4','#fff3c0',Math.min(1,u.t*4)*Math.min(1,(u.T-u.t)*3))}
   for(let i=0;i<8;i++){cHit(u,'c'+i,.15+i*.12,2);uWave(u,.15+i*.12,.25,x,y,70+(i%3)*18,'#f6a8c4',3)}cHit(u,'e',1.15,8);uWave(u,1.15,.45,x,y,125,'#ffd0e0',6);ultFlash(u,1.15,.2,'#ffe4ee',.55);const q=nq(u,1.15,.4);nBurst(x,y-8,60,'#f6a8c4','#fff3c0',q);uUp(u,x,y,26,'#f6a8c4','#fde4ec',160,.8,.2,u.dur)}},
 /* 위청랑 「천하삼십육검」: 겨눈 한 점으로 별빛 찌르기가 쉴 새 없이 모이고, 그 점이 별처럼 터진다 */
 wicheongrang:{tail:.4,under(u,x,y){ultDim(u,'#7fa8f0',x,y)},
  over(u,x,y){const A=Math.atan2(u.ay,u.ax),tx=x+Math.cos(A)*54,ty=y-8+Math.sin(A)*54;for(let i=0;i<18;i++){const q=nq(u,.15+i*.065,.16);if(q<0||q>=1)continue;const an=A+3.1416+(uh(u,i,1)-.5)*1.5,r=46*(1-q);uGlowLine(tx+Math.cos(an)*(r+26),ty+Math.sin(an)*(r+26)*.7,tx+Math.cos(an)*r*.2,ty+Math.sin(an)*r*.14,'#8fb8ff',3,1-q*.5);if(i%3===0)cHit(u,'s'+i,.15+i*.065,2)}
   const g=Math.min(1,Math.max(0,(u.t-.15)/1.2));if(u.t<1.38)uRays(tx,ty,8,2,6+16*g,'#ffffff',.5+.5*g,u.t*3,1.6+g*2);cHit(u,'e',1.38,8);ultFlash(u,1.38,.2,'#e8f0ff',.6);nBurst(tx,ty,70,'#8fb8ff','#ffffff',nq(u,1.38,.4));const q2=nq(u,1.38,.3);if(q2>=0&&q2<1)uGlowLine(x,y-8,x+Math.cos(A)*180,y-8+Math.sin(A)*180,'#8fb8ff',12*(1-q2)+1,1-q2)}},
 /* 유소요 「태극혼원」: 발밑에 태극이 돌고, 둥근 강기가 부풀었다가 흑백 물결로 터진다 */
 yusoyo:{tail:.5,under(u,x,y){const a=ultDim(u,'#b8d8f0',x,y),R=92*ease(Math.min(1,u.t/.3));cx.save();cx.translate(x,y+2);cx.scale(1,.58);cx.rotate(-u.t*1.8);cx.fillStyle=rgba('#f4f8ff',.42*a);cx.beginPath();cx.arc(0,0,R,0,3.1416);cx.fill();cx.fillStyle=rgba('#0a0c14',.55*a);cx.beginPath();cx.arc(0,0,R,3.1416,6.2832);cx.fill();
    disc(-R/2,0,R/2,rgba('#f4f8ff',.42*a));disc(R/2,0,R/2,rgba('#0a0c14',.55*a));disc(-R/2,0,R*.12,rgba('#0a0c14',.7*a));disc(R/2,0,R*.12,rgba('#f4f8ff',.7*a));cx.restore()},
  over(u,x,y){const g=u.t<.3?ease(u.t/.3):1,al=u.t<.3?.6:Math.max(0,.6-(u.t-.3)*2);if(al>0){cx.strokeStyle=rgba('#e8f4ff',al);cx.lineWidth=2;cx.beginPath();cx.ellipse(x,y-14,26*g+(u.t>.3?(u.t-.3)*160:0),30*g+(u.t>.3?(u.t-.3)*110:0),0,0,6.2832);cx.stroke();cx.fillStyle=rgba('#cfe6ff',al*.2);cx.fill()}
   cHit(u,'a',.3,8);uWave(u,.3,.45,x,y,124,'#ffffff',6);uWave(u,.38,.45,x,y,96,'#1a2030',5);ultFlash(u,.3,.2,'#ffffff',.5);if(u.t>.4){const a2=Math.min(1,(u.T-u.t)*2);cx.strokeStyle=rgba('#cfe6ff',.8*a2);cx.lineWidth=1.5;cx.beginPath();cx.ellipse(x,y-14,17,22,0,0,6.2832);cx.stroke()}uUp(u,x,y,18,'#e8f0ff','#8090a8',150,.8,.3,u.dur)}},
 /* 방소홍 「나한무영각」: 금빛 발차기 잔상이 부채처럼 펼쳐지고, 내려찍은 자리에서 큰 물결 */
 bangsohong:{tail:.5,under(u,x,y){ultDim(u,'#f0a040',x,y)},
  over(u,x,y){for(let i=0;i<8;i++){const q=nq(u,.12+i*.11,.3);if(q<0||q>=1)continue;const a0=-2.6+i*.62;nArc(x,y-14,30+i*3,a0,a0+1.5*Math.min(1,q*3),'#ffcf60',7*(1-q)+1,1-q);cHit(u,'k'+i,.12+i*.11,3)}
   const q0=nq(u,.95,.15);if(q0>=0&&q0<1)uGlowLine(x,y-90+80*q0,x,y-8,'#ffe08a',10,1);cHit(u,'e',1.1,9);uWave(u,1.1,.45,x,y,122,'#ffcf60',7);uWave(u,1.18,.4,x,y,84,'#fff3c0',4);ultFlash(u,1.1,.2,'#fff0b0',.55);const q=nq(u,1.1,.4);if(q>=0&&q<1)uRays(x,y+2,10,10,100*ease(q),'#ffcf60',(1-q)*.6,.3,4);uUp(u,x,y,20,'#ffcf60','#fff3c0',130,.7,.3,u.dur)}},
 /* 묘음 「범음해조」: 방울 소리가 금빛 고리로 겹겹이 퍼지고, 고리마다 연꽃이 핀다 */
 myoeum:{tail:.6,under(u,x,y){const a=ultDim(u,'#f0c040',x,y);cx.save();cx.translate(x,y+2);cx.scale(1,.55);uFlower(0,0,70*ease(Math.min(1,u.t/.4)),u.t*.3,'#ffe08a','#ffffff',.28*a);cx.restore()},
  over(u,x,y){for(let i=0;i<5;i++){uWave(u,.05+i*.16,.5,x,y,60+i*18,i%2?'#fff3c0':'#ffd870',4)}cHit(u,'a',.3,6);ultFlash(u,.3,.25,'#fff6d0',.5);
   for(let i=0;i<7;i++){const an=i*.8976+.3,q=nq(u,.3+i*.05,.5);if(q<0)continue;const r=40+70*ease(Math.min(1,q)),al=Math.min(1,(u.T-u.t)*2.5);uFlower(x+Math.cos(an)*r,y-4+Math.sin(an)*r*.6,9*Math.min(1,q*2),an,'#ffe6a0','#ffffff',al)}uUp(u,x,y,22,'#ffe08a','#ffffff',170,.9,.2,u.dur)}},
 /* 비연 「천리일순」: 바람의 줄이 여섯 방향으로 한가운데를 가로지르고, 마지막에 한꺼번에 터진다 */
 biyeon:{tail:.4,under(u,x,y){ultDim(u,'#8fd8ff',x,y)},
  over(u,x,y){const A=Math.atan2(u.ay,u.ax);for(let i=0;i<6;i++){const at=.1+i*.15,q=nq(u,at,.9-i*.1);if(q<0)continue;const an=A+i*1.047,k=Math.min(1,q*6),al=u.t<1.05?.75:Math.max(0,1-(u.t-1.05)*4),ex=x+Math.cos(an)*150*k,ey=y-8+Math.sin(an)*150*k*.8;uGlowLine(x,y-8,ex,ey,'#a8e4ff',5,al);cHit(u,'d'+i,at,3)}
   cHit(u,'e',1.05,8);uWave(u,1.05,.4,x,y,116,'#c8f0ff',6);ultFlash(u,1.05,.18,'#e8f8ff',.55);const q=nq(u,1.05,.35);if(q>=0&&q<1)uRays(x,y-8,6,8,120*ease(q),'#ffffff',(1-q)*.7,A,3);uUp(u,x,y,16,'#c8f0ff','#ffffff',160,.6,.1,u.dur)}},
 /* 소담 「만천세우」: 가랑비 같은 검기가 비스듬히 쏟아지고, 끝에 물안개로 터진다 */
 sodam:{tail:.4,under(u,x,y){ultDim(u,'#7fd89a',x,y)},
  over(u,x,y){for(let i=0;i<46;i++){const ts=.1+uh(u,i,1)*1.25,lt=u.t-ts;if(lt<0||lt>.22)continue;const px=x+(uh(u,i,2)-.5)*230,py=y-70+uh(u,i,3)*100+lt*220,q=lt/.22;uGlowLine(px+8,py-22,px,py,i%2?'#b8f0c8':'#ffffff',2,1-q)}
   for(let i=0;i<12;i++)cHit(u,'c'+i,.12+i*.1,2);cHit(u,'e',1.36,8);uWave(u,1.36,.45,x,y,122,'#b8f0c8',6);ultFlash(u,1.36,.2,'#e8fff0',.5);nBurst(x,y-8,64,'#9fe8b4','#ffffff',nq(u,1.36,.4))}},
 /* 단채운 「사일구연」: 지는 해를 등지고, 붉은 금빛 검기 아홉 줄이 차례로 뻗는다 */
 danchaeun:{tail:.4,under(u,x,y){const a=ultDim(u,'#ff7a5a',x,y),A=Math.atan2(u.ay,u.ax);disc(x-Math.cos(A)*40,y-52,30*ease(Math.min(1,u.t/.3)),rgba('#ff9a4a',.45*a));disc(x-Math.cos(A)*40,y-52,20*ease(Math.min(1,u.t/.3)),rgba('#ffe08a',.6*a))},
  over(u,x,y){const A=Math.atan2(u.ay,u.ax);for(let i=0;i<9;i++){const q=nq(u,.12+i*.13,.28);if(q<0||q>=1)continue;const an=A+(uh(u,i,1)-.5)*.06,L=215*Math.min(1,q*4),oy2=(i%3-1)*5;uGlowLine(x,y-8+oy2,x+Math.cos(an)*L,y-8+oy2+Math.sin(an)*L,i%2?'#ffb04a':'#ff5a4a',7*(1-q)+1,1-q);cHit(u,'b'+i,.12+i*.13,3)}
   ultFlash(u,1.16,.2,'#ffe0c0',.45);uUp(u,x,y,14,'#ffb04a','#fff0c0',120,.6,.2,u.dur)}},
 /* 곽단 「천단련」: 망치질 다섯 번마다 불똥이 튀고, 마지막 일격에 땅이 달아올라 갈라진다 */
 gwakdan:{tail:.5,under(u,x,y){const a=ultDim(u,'#e0b860',x,y),g=Math.min(1,u.t/1.1);cx.save();cx.translate(x,y+2);cx.scale(1,.55);disc(0,0,70*g,rgba('#ff7a2a',.22*a*g));cx.restore()},
  over(u,x,y){for(let i=0;i<5;i++){const at=.15+i*.17;cHit(u,'h'+i,at,4+i);nBurst(x+(i%2?10:-10),y-4,30+i*4,'#ff9a3a','#fff0b0',nq(u,at,.2));uWave(u,at,.25,x,y,60+i*8,'#ffb04a',3)}
   cHit(u,'e',1.1,10);uWave(u,1.1,.45,x,y,122,'#ffb04a',7);ultFlash(u,1.1,.2,'#ffe0b0',.55);const q=nq(u,1.1,.5);if(q>=0&&q<1){cx.save();cx.translate(x,y+2);cx.scale(1,.58);uRays(0,0,9,8,112*ease(q),'#ff7a2a',(1-q)*.8,.5,3);cx.restore()}uUp(u,x,y,30,'#ffb04a','#fff0b0',150,.7,.15,u.dur)}},
 /* 묵란 「묵란개화」: 그림자 둘이 좌우에서 솟고, 검보라 난초가 피어 삼킨다 */
 mukran:{tail:.5,under(u,x,y){const a=ultDim(u,'#c05ae0',x,y);cx.save();cx.translate(x,y+2);cx.scale(1,.55);uFlower(0,0,100*ease(Math.min(1,u.t/.5)),u.t*.6,'#3a1a5a','#c05ae0',.55*a);cx.restore()},
  over(u,x,y){for(const s of [-1,1]){const g=ease(Math.min(1,u.t/.25)),al=u.t<.5?.7:Math.max(0,.7-(u.t-.5)*3);cx.fillStyle=rgba('#1a0a2a',al);cx.beginPath();cx.ellipse(x+s*30*g,y-16,8,18*g,0,0,6.2832);cx.fill();cx.fillStyle=rgba('#e0a0ff',al);cx.fillRect(Math.round(x+s*30*g)-3,Math.round(y-24),2,1);cx.fillRect(Math.round(x+s*30*g)+1,Math.round(y-24),2,1)}
   cHit(u,'a',.3,7);uWave(u,.3,.45,x,y,120,'#c05ae0',6);cHit(u,'b',.5,6);cHit(u,'c',.64,6);for(let k=0;k<2;k++){const q=nq(u,.5+k*.14,.4);if(q>=0&&q<1)uFlower(x,y-10,70*ease(q),k+u.t,'#2a1040','#d080ff',(1-q)*.8)}ultFlash(u,.5,.2,'#e0b0ff',.4);uUp(u,x,y,22,'#c05ae0','#1a0a2a',150,.8,.2,u.dur)}},
 /* 홍라 「혈릉난무」: 붉은 비단이 나선으로 풀려 나가다가 한꺼번에 조여 터진다 */
 hongra:{tail:.5,under(u,x,y){ultDim(u,'#e04050',x,y)},
  over(u,x,y){const g=u.t<.6?ease(u.t/.6):Math.max(0,1-(u.t-.6)*5),al=Math.min(1,(u.T-u.t)*3);for(let i=0;i<5;i++){const a0=u.t*5+i*1.2566,R=24+90*g*(.6+i*.1);nArc(x,y-10,R,a0,a0+2.2,i%2?'#ff5a6a':'#c02038',3,al*.9)}
   cHit(u,'a',.3,7);uWave(u,.3,.4,x,y,122,'#ff7080',6);cHit(u,'b',.6,9);ultFlash(u,.6,.2,'#ffc0c8',.5);nBurst(x,y-8,74,'#e04050','#ffd0d0',nq(u,.6,.4));uUp(u,x,y,24,'#e04050','#ffb0b8',160,.8,.1,u.dur)}},
 /* 전은자 「삼육십팔」: 주사위 셋이 솟았다 떨어지고, 엽전이 금빛으로 쏟아진다 */
 jeoneunja:{tail:.5,under(u,x,y){ultDim(u,'#d8a860',x,y)},
  over(u,x,y){for(let i=0;i<3;i++){const q=Math.min(1,u.t/.42),h=Math.sin(q*3.1416)*46,px=x+(i-1)*22,n=u.t<.42?1+Math.floor((u.t*30+i*2)%6):1+Math.floor(uh(u,i,9)*6);cDie(Math.round(px),Math.round(y-20-h),5,n,Math.min(1,(u.T-u.t)*3));if(u.t>=.42)cHit(u,'d'+i,.42,5)}
   cHit(u,'e',.45,9);uWave(u,.45,.45,x,y,124,'#ffd870',7);ultFlash(u,.45,.22,'#fff0b0',.6);nBurst(x,y-8,70,'#ffd24a','#ffffff',nq(u,.45,.4));
   for(let i=0;i<26;i++){const lt=u.t-.45-uh(u,i,3)*.2;if(lt<0||lt>.6)continue;const an=uh(u,i,4)*6.28,r=lt*190,px=x+Math.cos(an)*r,py=y-10+Math.sin(an)*r*.6-Math.sin(lt/.6*3.14)*24;disc(px,py,2.2,rgba(i%3?'#ffd24a':'#fff3c0',1-lt/.6))}}},
 /* 동아 「북명한파」: 서리가 땅을 덮고 얼음 기둥이 둘러 솟았다가 한꺼번에 깨진다 */
 donga:{tail:.6,under(u,x,y){const a=ultDim(u,'#a8e0ff',x,y),R=112*ease(Math.min(1,u.t/.3));cx.fillStyle=rgba('#d8f0ff',.3*a);cx.beginPath();cx.ellipse(x,y+2,R,R*.6,0,0,6.2832);cx.fill();cx.strokeStyle=rgba('#ffffff',.6*a);cx.lineWidth=1.5;cx.stroke()},
  over(u,x,y){for(let i=0;i<12;i++){const an=i*.5236+.2,q=nq(u,.12+i*.015,.25);if(q<0)continue;const brk=nq(u,.75,.25);if(brk>=1)continue;uCrystal(x+Math.cos(an)*82,y+4+Math.sin(an)*48,34*ease(Math.min(1,q)),6,(i%3-1)*.15,brk<0?1:1-brk)}
   cHit(u,'a',.3,8);uWave(u,.3,.45,x,y,124,'#d8f0ff',6);ultFlash(u,.3,.2,'#eaf8ff',.55);cHit(u,'b',.75,6);uWave(u,.75,.35,x,y,100,'#ffffff',4);for(let i=0;i<30;i++){const px=x+(uh(u,i,5)-.5)*240+Math.sin(u.t*3+i)*8,py=y-90+((uh(u,i,6)*120+u.t*60)%120);cx.fillStyle=rgba('#ffffff',.8*Math.min(1,(u.T-u.t)*3));cx.fillRect(Math.round(px),Math.round(py),2,2)}}},
 /* 추령 「천하무구」: 바람과 먼지가 한 점으로 빨려 들고, 방울 봉이 내려찍히며 크게 퍼진다 */
 churyeong:{tail:.5,under(u,x,y){ultDim(u,'#c8b080',x,y)},
  over(u,x,y){if(u.t<.6)for(let i=0;i<16;i++){const an=i*.3927+u.t*4,r=130*(1-((u.t*1.6+i*.07)%1));uGlowLine(x+Math.cos(an)*r,y-6+Math.sin(an)*r*.6,x+Math.cos(an+.3)*(r-16),y-6+Math.sin(an+.3)*(r-16)*.6,i%2?'#e8d8a8':'#ffffff',2,.7)}
   for(let i=0;i<5;i++){const at=.1+i*.1,q=nq(u,at,.5);if(q<0||q>=1)continue;txt('♪',x+(i-2)*22,y-30-q*30,rgba(i%2?'#ffe08a':'#ffffff',1-q),9)}
   const q0=nq(u,.5,.1);if(q0>=0&&q0<1)uGlowLine(x+10,y-80+70*q0,x,y-6,'#ffe08a',6,1);cHit(u,'e',.6,10);uWave(u,.6,.45,x,y,126,'#e8d8a8',7);uWave(u,.68,.4,x,y,90,'#ffe08a',4);ultFlash(u,.6,.2,'#fff3d0',.5);nBurst(x,y-6,70,'#e8d8a8','#fff3c0',nq(u,.6,.4));uUp(u,x,y,26,'#c8b080','#fff3c0',170,.7,.55,u.dur)}},
 /* 당수아 「만천화우」: 침이 사방에 박히며 초록 실이 거미줄처럼 걸리고, 한 번에 당겨 거둔다 */
 dangsua:{tail:.4,under(u,x,y){ultDim(u,'#8fe36a',x,y)},
  over(u,x,y){const back=nq(u,1.15,.15);for(let i=0;i<24;i++){const at=.1+i*.04;if(u.t<at)continue;const an=uh(u,i,1)*6.28,R=40+uh(u,i,2)*85,k=back<0?Math.min(1,(u.t-at)*8):Math.max(0,1-back),ex=x+Math.cos(an)*R*k,ey=y-8+Math.sin(an)*R*.65*k;if(back>=1)continue;uGlowLine(x,y-8,ex,ey,'#b8ffa0',1.4,.7);cx.fillStyle='#e8ffe0';cx.fillRect(Math.round(ex)-1,Math.round(ey)-1,2,2);if(i%4===0)cHit(u,'n'+i,at,2)}
   cHit(u,'e',1.15,8);ultFlash(u,1.15,.18,'#d8ffd0',.5);uWave(u,1.15,.4,x,y,116,'#b8ffa0',5);nBurst(x,y-8,56,'#8fe36a','#ffffff',nq(u,1.15,.35))}}});
Object.assign(SKFX,{
 seodohwa:nSk('line','#f29ab8','#fde4ec',112,(u,x,y,sx,sy,A,q)=>{for(let i=0;i<4;i++)uFlower(sx+Math.cos(A+(i-1.5)*.18)*(40+i*14),sy+Math.sin(A+(i-1.5)*.18)*(40+i*14),6,u.t*4+i,'#f6a8c4','#fff3c0',1-q)}),
 wicheongrang:nSk('line','#8fb8ff','#ffffff',118,(u,x,y,sx,sy,A,q)=>{for(let i=0;i<3;i++){const k=nq(u,.12+i*.13,.15);if(k>=0&&k<1)uRays(sx+Math.cos(A)*100,sy+Math.sin(A)*100,4,2,12*(1-k)+3,'#ffffff',1-k,.78,2)}}),
 yusoyo:nSk('ring','#cfe6ff','#ffffff',56,(u,x,y,sx,sy,A,q)=>{cx.strokeStyle=rgba('#e8f4ff',.8*(1-q));cx.lineWidth=1.5;cx.beginPath();cx.ellipse(x,y-14,17,22,0,0,6.2832);cx.stroke()}),
 bangsohong:nSk('path','#ffcf60','#fff3c0',0,(u,x,y,sx,sy,A,q)=>{if(u.t>.2)nArc(x,y-12,16,A-1,A+1,'#ffcf60',6*(1-q)+1,1-q)}),
 myoeum:nSk('ring','#ffd870','#fff3c0',72,(u,x,y,sx,sy,A,q)=>{cx.strokeStyle=rgba('#fff3c0',1-q);cx.lineWidth=2;cx.beginPath();cx.ellipse(x,y,72*ease(q)*.6,43*ease(q)*.6,0,0,6.2832);cx.stroke()}),
 biyeon:nSk('path','#a8e4ff','#ffffff',0),
 sodam:nSk('ring','#9fe8b4','#ffffff',58,(u,x,y,sx,sy,A,q)=>{for(let i=0;i<8;i++){const an=uh(u,i,1)*6.28,r=uh(u,i,2)*50;uGlowLine(x+Math.cos(an)*r-5,y-8+Math.sin(an)*r*.6-5,x+Math.cos(an)*r+5,y-8+Math.sin(an)*r*.6+5,'#ffffff',1.5,1-q)}}),
 danchaeun:nSk('line','#ff7a5a','#ffe08a',190,(u,x,y,sx,sy,A,q)=>{if(u.t>.16)uRays(sx+Math.cos(A)*190*Math.min(1,(u.t-.16)*8),sy+Math.sin(A)*190*Math.min(1,(u.t-.16)*8),4,2,14*(1-q)+3,'#ffe08a',1-q,.78,2.5)}),
 gwakdan:nSk('ring','#ffb04a','#fff0b0',52,(u,x,y,sx,sy,A,q)=>{for(let i=0;i<8;i++){cx.fillStyle=rgba(i%2?'#ffb04a':'#fff0b0',1-q);cx.fillRect(Math.round(x+(uh(u,i,3)-.5)*40),Math.round(y-4-q*30*uh(u,i,4)),2,2)}}),
 mukran:nSk('ring','#c05ae0','#e0a0ff',46,(u,x,y,sx,sy,A,q)=>{cx.fillStyle=rgba('#1a0a2a',.6*(1-q));cx.beginPath();cx.ellipse(x-14,y-16,7,16,0,0,6.2832);cx.fill()}),
 hongra:nSk('ring','#e04050','#ffb0b8',100,(u,x,y,sx,sy,A,q)=>{for(let i=0;i<5;i++){const an=u.t*4+i*1.2566;nArc(x,y-8,30+60*ease(q),an,an+1.2,'#ff5a6a',2,1-q)}}),
 jeoneunja:nSk('spot','#ffd24a','#ffffff',16,(u,x,y,sx,sy,A,q)=>{cDie(Math.round(x),Math.round(y-34-Math.sin(Math.min(1,u.t/.3)*3.14)*10),4,1+Math.floor((u.t*24)%6),1-q)}),
 donga:nSk('ring','#a8e0ff','#eaf8ff',60,(u,x,y,sx,sy,A,q)=>{for(let i=0;i<6;i++){const an=i*1.047;uCrystal(x+Math.cos(an)*36,y+4+Math.sin(an)*22,16*ease(Math.min(1,q*3)),4,0,1-q)}}),
 churyeong:nSk('ring','#e8d8a8','#ffe08a',62,(u,x,y,sx,sy,A,q)=>{if(u.t<.34)for(let i=0;i<10;i++){const an=i*.628+u.t*5,r=96*(1-u.t/.34);cx.fillStyle=rgba('#e8d8a8',.8);cx.fillRect(Math.round(x+Math.cos(an)*r),Math.round(y-6+Math.sin(an)*r*.6),2,2)}}),
 dangsua:nSk('spot','#8fe36a','#ffffff',14)});
/* 장치 상태 그리기: 침·비단 줄·한기 고리·범음·그림자 (40_view.js의 세로 순서 그리기 앞에서 불린다) */
function n3Draw(W,ox,oy){const p=W.pl,M=W.party[W.act],x=Math.round(p.x-ox),y=Math.round(p.y-oy);if(!M)return;
  if(W.dog){const dx=Math.round(W.dog.x-ox),dy=Math.round(W.dog.y-oy),hop=W.dog.b>0?-2:Math.round(Math.sin(tick*10)*.6);cx.fillStyle='rgba(0,0,0,.25)';cx.fillRect(dx-3,dy+1,7,1);                         // 추령의 누렁이
    cx.fillStyle='#c89858';cx.fillRect(dx-3,dy-4+hop,6,3);cx.fillRect(dx+2,dy-6+hop,3,3);cx.fillStyle='#8a6034';cx.fillRect(dx+3,dy-7+hop,1,1);cx.fillRect(dx-4,dy-5+hop-(Math.sin(tick*14)>0?1:0),1,2);cx.fillRect(dx-2,dy-1+hop,1,2);cx.fillRect(dx+1,dy-1+hop,1,2);cx.fillStyle='#201810';cx.fillRect(dx+4,dy-5+hop,1,1)}
  for(const f of W.foes){if(f.dead)continue;const fx=Math.round(f.x-ox),fy=Math.round(f.y-oy);                                                                                              // 곽단의 담금질 · 위청랑이 쫓는 적 · 동아의 서리
    if(f.fg>0)for(let i=0;i<f.fg;i++){cx.fillStyle='#ffb04a';cx.fillRect(fx-4+i*4,fy-f.e.r*2-12,3,3)}
    if(M.c.n3==='trace'&&M.trF===f&&M.stk>0){cx.strokeStyle=rgba('#bcd4ff',.5+.3*Math.sin(tick*8));cx.lineWidth=1;cx.beginPath();cx.ellipse(fx,fy+1,f.e.r+4,(f.e.r+4)*.5,0,0,6.2832);cx.stroke();if(M.stk>=M.c.stk.n)uRays(fx,fy-f.e.r*2-12,4,1,5,'#ffffff',.9,tick*2,1.5)}
    if(f.frost>0){cx.fillStyle=rgba('#d8f0ff',.8);cx.fillRect(fx-10,fy-f.e.r*2-9,Math.round(20*f.frost/10),2)}}
  if(W.ndl&&W.ndl.length)for(const d of W.ndl){const nx=Math.round(d.x-ox),ny=Math.round(d.y-oy);cx.strokeStyle='rgba(184,255,160,.22)';cx.lineWidth=1;cx.beginPath();cx.moveTo(nx,ny-4);cx.lineTo(x,y-8);cx.stroke();cx.fillStyle='#e8ffe0';cx.fillRect(nx,ny-6,1,6);cx.fillStyle='#8fe36a';cx.fillRect(nx-1,ny-7,3,1)}
  let prev=null;for(const f of W.foes){if(f.dead||!(f.lnkT>0))continue;const fx=Math.round(f.x-ox),fy=Math.round(f.y-oy)-6;cx.strokeStyle=rgba('#ff5a6a',.5+.2*Math.sin(tick*8));cx.lineWidth=1.5;cx.beginPath();cx.ellipse(fx,fy+8,f.e.r+3,(f.e.r+3)*.5,0,0,6.2832);cx.stroke();if(prev){cx.beginPath();cx.moveTo(prev[0],prev[1]);cx.quadraticCurveTo((prev[0]+fx)/2,(prev[1]+fy)/2-8,fx,fy);cx.stroke()}prev=[fx,fy]}
  if(M.c.n3==='chill'&&(W.map.room||W.foes.some(f=>!f.dead&&f.aggro))){const r=48*(M.chT>0?2:1);cx.strokeStyle=rgba('#d8f0ff',.3+.12*Math.sin(tick*4));cx.lineWidth=1.5;cx.beginPath();cx.ellipse(x,y+1,r,r*.6,0,0,6.2832);cx.stroke();cx.fillStyle=rgba('#d8f0ff',.06);cx.fill()}
  if(W.hymnT>0){const q=(tick*1.2)%1;cx.strokeStyle=rgba('#ffe08a',(1-q)*.6*Math.min(1,W.hymnT));cx.lineWidth=1.5;cx.beginPath();cx.ellipse(x,y+1,14+30*q,(14+30*q)*.6,0,0,6.2832);cx.stroke()}
  if(W.shd&&W.shd.length)W.shd.forEach((s,i)=>{const A=W.party[s.mi];if(!A)return;cx.globalAlpha=.42*Math.min(1,s.T);sprite(A.c.art,0,1,x+(i?13:-13),y-1,{flash:0});cx.globalAlpha=1;cx.fillStyle=rgba('#c05ae0',.5);cx.fillRect(x+(i?13:-13)-3,y+1,6,2)})}
/* 뽑기 등장 대사 (Claude 초안 — 설정 문서 「매력 잡기」의 한마디) */
Object.assign(LINES,{seodohwa:'히익, 오지 마세요!\n…어, 맞았다?',wicheongrang:'규율 제3조.\n물러서지 않는다.',yusoyo:'오 분만…\n아니, 싸우면서 잘게.',bangsohong:'나쁜 놈 발견!\n일단 차고 물어볼게!',myoeum:'…저, 조금만 크게\n불러도 될까요.',
  biyeon:'배달이요! 받는 분,\n검 맞으실게요!',sodam:'밥은 먹고 싸우니?\n앉아, 금방 끝낼게.',danchaeun:'거기까지.\n더 다가오면 값이 올라.',gwakdan:'…권갑 줘 봐.\n그 꼴로 싸웠냐.',mukran:'차가 식기 전에\n끝내겠습니다.',
  hongra:'한 곡 출까?\n끝까지 본 사람은 없지만.',jeoneunja:'걸 게 없으면,\n너라도 걸든가.',donga:'추, 추워요…\n궁주님은 안 추우세요…?',churyeong:'얼씨구! 박자 놓치면\n한 대씩이야!',dangsua:'…가만히 있어.\n비뚤어져.'});
