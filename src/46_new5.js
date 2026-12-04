/* 신규 ★5 15명의 연출(그림만): 궁극기 ULTFX · 기술 SKFX · 뽑기 대사 LINES. 인물은 16_new5.js, 동작은 31_new5.js */
const nq=(u,at,len)=>u.t<at?-1:Math.min(1,(u.t-at)/len);                                    // 구간 진행(0~1), 아직이면 -1
function nBurst(x,y,r,c1,c2,q){if(q<0||q>=1)return;cx.globalAlpha=(1-q)*.42;disc(x,y,r*(.35+.65*ease(q)),c1);cx.globalAlpha=(1-q)*.5;disc(x,y,r*.4*(1-q),c2);cx.globalAlpha=1;uRays(x,y,8,r*.5*ease(q),r*(.7+.6*ease(q)),c2,(1-q)*.55,q,2)}
function nBolt(u,i,x1,y1,x2,y2,c,al){cx.strokeStyle=rgba(c,al*.5);cx.lineWidth=4;cx.beginPath();cx.moveTo(x1,y1);const N=6;for(let k=1;k<=N;k++){const f=k/N;cx.lineTo(x1+(x2-x1)*f+(k<N?(uh(u,i*7+k,5)-.5)*22:0),y1+(y2-y1)*f)}cx.stroke();cx.strokeStyle=rgba('#ffffff',al);cx.lineWidth=1.4;cx.stroke()}
function nMask(x,y,s,al,c){cx.globalAlpha=al;cx.fillStyle='#f4f0e8';cx.beginPath();cx.ellipse(x,y,5*s,6.5*s,0,0,6.2832);cx.fill();cx.fillStyle='#1a1420';cx.fillRect(x-3*s,y-2*s,2*s,1.5*s);cx.fillRect(x+1*s,y-2*s,2*s,1.5*s);cx.fillStyle=c;cx.fillRect(x-2*s,y+2*s,4*s,1*s);cx.globalAlpha=1}
function nArc(x,y,r,a0,a1,c,w,al){cx.strokeStyle=rgba(c,al*.5);cx.lineWidth=w;cx.beginPath();cx.arc(x,y,r,a0,a1);cx.stroke();cx.strokeStyle=rgba('#ffffff',al);cx.lineWidth=Math.max(.8,w*.3);cx.stroke()}
Object.assign(ULTFX,{
 /* 진무결 「만개」: 발밑에 큰 꽃이 천천히 돌고, 둘레에 꽃 다섯 송이가 차례로 피었다가 한꺼번에 터진다 */
 jinmugyeol:{tail:.5,under(u,x,y){const a=ultDim(u,'#e0607a',x,y);cx.save();cx.translate(x,y+2);cx.scale(1,.55);uFlower(0,0,96*ease(Math.min(1,u.t/.35)),u.t*.5,'#d8486a','#fff3c0',.34*a);cx.restore()},
  over(u,x,y){for(let i=0;i<5;i++){const an=i*1.2566+.4,px=x+Math.cos(an)*62,py=y-6+Math.sin(an)*38,q=nq(u,.1+i*.1,.35);if(q<0)continue;if(u.t<.7)uFlower(px,py,16*ease(q),u.t*2+i,'#f6a8c4','#fff3c0',.95);else nBurst(px,py,34,'#f6a8c4','#fff3c0',nq(u,.7,.35))}
   ultOnce(u,'a',.3,()=>{shake=Math.max(shake,6)});ultOnce(u,'b',.7,()=>{shake=Math.max(shake,8)});uWave(u,.3,.4,x,y,120,'#f6a8c4',5);ultFlash(u,.7,.22,'#ffe4ee',.6);uUp(u,x,y,26,'#f6a8c4','#fde4ec',150,.8,.2,u.dur)}},
 /* 육추영 「추성낙」: 별빛 검기 여섯 줄이 겨눈 쪽으로 차례로 날아가고, 끝마다 별이 반짝인다 */
 yukchuyeong:{tail:.4,under(u,x,y){ultDim(u,'#7fa8f0',x,y)},
  over(u,x,y){const A=Math.atan2(u.ay,u.ax);for(let i=0;i<6;i++){const q=nq(u,.15+i*.17,.3);if(q<0||q>=1)continue;const an=A+(uh(u,i,1)-.5)*.08,L=210*Math.min(1,q*4),ex=x+Math.cos(an)*L,ey=y-8+Math.sin(an)*L;uGlowLine(x,y-8,ex,ey,'#8fb8ff',7*(1-q)+1,1-q);uRays(ex,ey,4,2,16*(1-q)+4,'#ffffff',1-q,.78,2.5);ultOnce(u,'s'+i,.15+i*.17,()=>{shake=Math.max(shake,3)})}
   for(let i=0;i<14;i++){const px=x+(uh(u,i,2)-.5)*220,py=y-20-uh(u,i,3)*120,tw=Math.sin(u.t*9+i*2)*.5+.5;uRays(px,py,4,1,4+3*tw,'#e8f0ff',.5*tw*Math.min(1,(u.T-u.t)*3),.78,1.2)}}},
 /* 백운하 「양의전도」: 팔괘 눈금이 도는 큰 진이 깔리고, 흑백 기운이 맞물려 돌다가 터진다 */
 baegunha:{tail:.5,under(u,x,y){const a=ultDim(u,'#b8d8f0',x,y),R=104*ease(Math.min(1,u.t/.3));cx.save();cx.translate(x,y+2);cx.scale(1,.58);cx.rotate(u.t*1.4);cx.strokeStyle=rgba('#ffffff',.8*a);cx.lineWidth=2;cx.beginPath();cx.arc(0,0,R,0,6.2832);cx.stroke();
    cx.fillStyle=rgba('#f4f8ff',.4*a);cx.beginPath();cx.arc(0,0,R*.6,0,3.1416);cx.fill();cx.fillStyle=rgba('#0a0c14',.55*a);cx.beginPath();cx.arc(0,0,R*.6,3.1416,6.2832);cx.fill();
    for(let i=0;i<8;i++){cx.rotate(.7854);cx.fillStyle=rgba('#ffffff',.8*a);cx.fillRect(R*.74,-5,R*.16,2);cx.fillRect(R*.74,-1,R*.16,2);cx.fillRect(R*.74,3,R*.16,2)}cx.restore()},
  over(u,x,y){ultOnce(u,'a',.35,()=>{shake=Math.max(shake,7)});uWave(u,.35,.45,x,y,125,'#ffffff',5);uWave(u,.42,.45,x,y,95,'#1a2030',4);ultFlash(u,.35,.2,'#ffffff',.55);const q=nq(u,.35,.4);if(q>=0&&q<1)uRays(x,y-6,12,10,110*ease(q),'#e8f0ff',(1-q)*.6,.2,4);uUp(u,x,y,22,'#e8f0ff','#8090a8',170,.8,.3,u.dur)}},
 /* 석연 「불괴금신」: 금빛 종이 몸을 덮고, 큰 주먹이 땅을 친 자리에서 금빛 물결이 퍼진다 */
 seokyeon:{tail:.5,under(u,x,y){const a=ultDim(u,'#f0a040',x,y);cx.strokeStyle=rgba('#ffcf60',.7*a);cx.lineWidth=2;cx.beginPath();cx.ellipse(x,y+2,60*ease(Math.min(1,u.t/.3)),34*ease(Math.min(1,u.t/.3)),0,0,6.2832);cx.stroke()},
  over(u,x,y){const q0=nq(u,0,.3);if(u.t<.3)uFist(x,y-70+60*ease(q0),1.57,2.2,q0);ultOnce(u,'a',.3,()=>{shake=Math.max(shake,8)});uWave(u,.3,.45,x,y,118,'#ffcf60',6);uWave(u,.38,.45,x,y,84,'#fff3c0',4);ultFlash(u,.3,.2,'#fff0b0',.55);
   const a=Math.min(1,(u.t-.3)/.2)*Math.min(1,(u.T-u.t)/.3);if(u.t>.3){cx.strokeStyle=rgba('#ffe08a',.85*a);cx.lineWidth=2;cx.beginPath();cx.moveTo(x-20,y+2);cx.quadraticCurveTo(x-22,y-44,x,y-48);cx.quadraticCurveTo(x+22,y-44,x+20,y+2);cx.stroke();cx.fillStyle=rgba('#ffcf60',.14*a);cx.fill();cx.fillStyle=rgba('#fff3c0',a);cx.fillRect(x-2,y-53,4,5)}uUp(u,x,y,18,'#ffcf60','#fff3c0',120,.7,.3,u.dur)}},
 /* 능운 「대설만천」: 눈보라가 소용돌이치고, 장풍의 고리가 잇달아 퍼진다 */
 neungun:{tail:.5,under(u,x,y){ultDim(u,'#c8a0f0',x,y)},
  over(u,x,y){const d=u.dur;for(let i=0;i<10;i++)uWave(u,.1+i*(d-.3)/10,.3,x,y,70+(i%3)*22,i%2?'#e8dcff':'#ffffff',3);
   for(let i=0;i<60;i++){const an=uh(u,i,1)*6.2832+u.t*(2+uh(u,i,2)*2),r=20+uh(u,i,3)*110,a=Math.min(1,u.t*4)*Math.min(1,(u.T-u.t)*3);cx.fillStyle=rgba(i%4?'#ffffff':'#d8c4ff',.85*a);cx.fillRect(Math.round(x+Math.cos(an)*r),Math.round(y-10+Math.sin(an)*r*.6+((u.t*40+i*9)%30)-15),i%5?1:2,i%5?1:2)}
   ultOnce(u,'e',d-.15,()=>{shake=Math.max(shake,7)});ultFlash(u,d-.15,.25,'#ffffff',.6)}},
 /* 뇌소 「구천뇌동」: 벼락 일곱 줄이 차례로 떨어지고, 마지막에 큰 번개 고리가 터진다 */
 noeso:{tail:.5,under(u,x,y){ultDim(u,'#8fd8ff',x,y)},
  over(u,x,y){for(let i=0;i<7;i++){const q=nq(u,.15+i*.12,.22);if(q<0||q>=1)continue;const bx=x+(uh(u,i,1)-.5)*150,by=y-4+(uh(u,i,2)-.5)*70;nBolt(u,i,bx+(uh(u,i,3)-.5)*40,by-210,bx,by,'#8fd8ff',1-q);nBurst(bx,by,18,'#8fd8ff','#ffffff',q);ultOnce(u,'b'+i,.15+i*.12,()=>{shake=Math.max(shake,4)})}
   ultFlash(u,.15,.08,'#ffffff',.35);ultOnce(u,'e',1.05,()=>{shake=Math.max(shake,9)});ultFlash(u,1.05,.25,'#eaf8ff',.7);uWave(u,1.05,.4,x,y,125,'#8fd8ff',6);const q=nq(u,1.05,.3);if(q>=0&&q<1)for(let i=0;i<6;i++){const an=i*1.047+.3;nBolt(u,20+i,x,y-6,x+Math.cos(an)*110*ease(q),y-6+Math.sin(an)*66*ease(q),'#bfe8ff',1-q)}}},
 /* 죽영 「천죽난무」: 초록 검광 일곱 줄이 화면을 가로지르고 댓잎이 흩날린다 */
 jugyeong:{tail:.4,under(u,x,y){ultDim(u,'#3fae6a',x,y)},
  over(u,x,y){for(let i=0;i<7;i++){const q=nq(u,.1+i*.16,.28);if(q<0||q>=1)continue;const an=uh(u,i,1)*3.1416,c=Math.cos(an),s=Math.sin(an),mx=x+(uh(u,i,2)-.5)*90,my=y-8+(uh(u,i,3)-.5)*60,L=110*Math.min(1,q*5);uGlowLine(mx-c*L,my-s*L,mx+c*L,my+s*L,'#7fe0a0',6*(1-q)+1,1-q);ultOnce(u,'c'+i,.1+i*.16,()=>{shake=Math.max(shake,3)})}
   for(let i=0;i<34;i++){const lt=u.t-uh(u,i,4)*u.dur;if(lt<0||lt>.8)continue;const q=lt/.8,px=x+(uh(u,i,5)-.5)*200+lt*40,py=y-60+uh(u,i,6)*90+lt*50;cx.save();cx.translate(px,py);cx.rotate(lt*5+i);cx.fillStyle=rgba(i%2?'#5fc882':'#bff0c8',1-q);cx.fillRect(-3,-1,6,2);cx.restore()}}},
 /* 염하 「낙일분천」: 등 뒤에 붉은 해가 부풀다가 터지고, 불티가 솟는다 */
 yeomha:{tail:.5,under(u,x,y){const a=ultDim(u,'#ff7a5a',x,y),R=(u.t<.3?30+90*ease(u.t/.3):120)*(u.t>.6?Math.max(0,1-(u.t-.6)/.4):1);const g=cx.createRadialGradient(x,y-30,2,x,y-30,Math.max(3,R));g.addColorStop(0,rgba('#fff0b0',.85*a));g.addColorStop(.4,rgba('#ff9a4a',.6*a));g.addColorStop(1,rgba('#ff4a2a',0));cx.fillStyle=g;cx.beginPath();cx.arc(x,y-30,Math.max(3,R),0,6.2832);cx.fill()},
  over(u,x,y){ultOnce(u,'a',.3,()=>{shake=Math.max(shake,7)});uWave(u,.3,.45,x,y,122,'#ff9a4a',6);ultFlash(u,.3,.2,'#ffd0a0',.5);const q=nq(u,.3,.4);if(q>=0&&q<1)uRays(x,y-28,16,14,130*ease(q),'#ffb060',(1-q)*.7,u.t,4);
   ultOnce(u,'b',.6,()=>{shake=Math.max(shake,8)});ultFlash(u,.6,.25,'#fff0d0',.65);for(let i=0;i<6;i++)nBurst(x+(uh(u,i,1)-.5)*170,y-8+(uh(u,i,2)-.5)*90,26,'#ff8a4a','#fff0b0',nq(u,.6+i*.03,.35));uUp(u,x,y,40,'#ff9a4a','#ffe08a',190,.9,.1,u.dur+.3)}},
 /* 철연화 「태산압정」: 큰 주먹이 하늘에서 내려와 땅을 가르고, 금 간 자리에서 빛이 솟는다 */
 cheolyeonhwa:{tail:.5,under(u,x,y){const a=ultDim(u,'#e0b860',x,y);if(u.t>.4){const q=Math.min(1,(u.t-.4)/.25);cx.strokeStyle=rgba('#ffe08a',.9*a);cx.lineWidth=2;for(let i=0;i<9;i++){const an=i*.698+.2,L=(60+uh(u,i,1)*60)*ease(q);cx.beginPath();cx.moveTo(x,y+2);cx.lineTo(x+Math.cos(an)*L*.5+(uh(u,i,2)-.5)*14,y+2+Math.sin(an)*L*.3);cx.lineTo(x+Math.cos(an)*L,y+2+Math.sin(an)*L*.58);cx.stroke()}}},
  over(u,x,y){const q0=nq(u,.05,.35);if(u.t<.4&&q0>=0)uFist(x,y-150+140*q0*q0,1.57,3.2,Math.min(1,q0*3));ultOnce(u,'a',.4,()=>{shake=Math.max(shake,10)});ultFlash(u,.4,.22,'#fff0c0',.7);uWave(u,.4,.5,x,y,130,'#ffe08a',7);uWave(u,.48,.5,x,y,96,'#ffffff',4);
   for(let i=0;i<10;i++){const q=nq(u,.42+uh(u,i,3)*.2,.5);if(q<0||q>=1)continue;const px=x+(uh(u,i,4)-.5)*180,py=y+(uh(u,i,5)-.5)*80;cx.fillStyle=rgba('#8a6a3a',1-q);cx.fillRect(Math.round(px),Math.round(py-60*Math.sin(q*3.14)),4,4)}uUp(u,x,y,20,'#ffe08a','#ffffff',150,.7,.4,u.dur)}},
 /* 사무흔 「마군강림」: 검붉은 불기둥이 솟고, 큰 붉은 초승 검광 셋이 휩쓴다 */
 samuheun:{tail:.6,under(u,x,y){const a=ultDim(u,'#c0283a',x,y),h=170*ease(Math.min(1,u.t/.3)),g=cx.createLinearGradient(0,y-h,0,y+4);g.addColorStop(0,rgba('#7a1ad0',0));g.addColorStop(.5,rgba('#e03048',.5*a));g.addColorStop(1,rgba('#ff8a6a',.75*a));cx.fillStyle=g;cx.fillRect(x-18-Math.sin(u.t*20)*2,y-h,36+Math.sin(u.t*20)*4,h+4)},
  over(u,x,y){for(let i=0;i<3;i++){const q=nq(u,.12+i*.14,.3);if(q<0||q>=1)continue;const a0=-2.4+i*2.1+q*1.6;nArc(x,y-8,56+i*18,a0,a0+2.2,i%2?'#b46be0':'#ff4a5a',10*(1-q)+2,1-q);ultOnce(u,'c'+i,.12+i*.14,()=>{shake=Math.max(shake,5)})}
   ultOnce(u,'a',.32,()=>{shake=Math.max(shake,9)});ultFlash(u,.32,.22,'#ff9a9a',.55);uWave(u,.32,.45,x,y,128,'#e03048',6);uUp(u,x,y,34,'#ff4a5a','#b46be0',120,.8,0,u.dur+.4)}},
 /* 백사의 「환혈대법」: 붉은 실이 사방으로 뻗었다 돌아오고, 초록 빛이 솟는다 */
 baeksaui:{tail:.5,under(u,x,y){ultDim(u,'#e04050',x,y)},
  over(u,x,y){const a=Math.min(1,u.t*5)*Math.min(1,(u.T-u.t)*3);for(let i=0;i<12;i++){const an=i*.5236+uh(u,i,1),r=(50+uh(u,i,2)*70)*(.6+.4*Math.sin(u.t*5+i)),ex=x+Math.cos(an)*r,ey=y-8+Math.sin(an)*r*.6;cx.strokeStyle=rgba('#ff5a6a',.75*a);cx.lineWidth=1;cx.beginPath();cx.moveTo(x,y-10);cx.quadraticCurveTo(x+Math.cos(an+.9)*r*.6,y-10+Math.sin(an+.9)*r*.4,ex,ey);cx.stroke();cx.fillStyle=rgba('#ffd0d4',a);cx.fillRect(Math.round(ex)-1,Math.round(ey)-1,2,2)}
   ultOnce(u,'a',.35,()=>{shake=Math.max(shake,6)});uWave(u,.3,.5,x,y,110,'#9fe89a',5);uWave(u,.35,.45,x,y,100,'#ff5a6a',4);ultFlash(u,.3,.2,'#d8ffd8',.4);
   for(let i=0;i<12;i++){const q=nq(u,.3+uh(u,i,3)*.4,.6);if(q<0||q>=1)continue;const px=Math.round(x+(uh(u,i,4)-.5)*120),py=Math.round(y-10-q*50-uh(u,i,5)*20);cx.fillStyle=rgba('#9fe89a',1-q);cx.fillRect(px-3,py-1,7,2);cx.fillRect(px-1,py-3,2,7)}}},
 /* 천면호 「천면만화」: 가면 여섯이 둘레를 돌다가 흩어지고 금가루가 날린다 */
 cheonmyeonho:{tail:.5,under(u,x,y){ultDim(u,'#d8a860',x,y)},
  over(u,x,y){const a=Math.min(1,u.t*5)*Math.min(1,(u.T-u.t)*3),out=u.t>.9?1+(u.t-.9)*4:1;for(let i=0;i<6;i++){const an=i*1.047+u.t*3.2,r=48*out;nMask(x+Math.cos(an)*r,y-14+Math.sin(an)*r*.5,1+.3*Math.sin(an),a*(Math.sin(an)>-.3?1:.5),['#e04050','#6fc3e8','#f0c040','#9fe0a0','#c9a0f0','#f29ab8'][i])}
   for(const at of [.25,.55]){ultOnce(u,'m'+at,at,()=>{shake=Math.max(shake,7)});ultFlash(u,at,.18,'#fff0d0',.5);uWave(u,at,.4,x,y,120,'#f0d090',5)}ultOnce(u,'e',.9,()=>{shake=Math.max(shake,8)});uWave(u,.9,.4,x,y,125,'#ffffff',5);uUp(u,x,y,40,'#f0d090','#ffffff',180,.9,.1,u.dur)}},
 /* 한월 「만년빙성」: 얼음 기둥이 둘레에 차례로 솟아 성벽을 이루고, 찬 빛이 퍼진다 */
 hanwol:{tail:.6,under(u,x,y){const a=ultDim(u,'#a8e0ff',x,y);cx.fillStyle=rgba('#d8f0ff',.18*a);cx.beginPath();cx.ellipse(x,y+2,108*ease(Math.min(1,u.t/.3)),62*ease(Math.min(1,u.t/.3)),0,0,6.2832);cx.fill()},
  over(u,x,y){const a=Math.min(1,(u.T-u.t)*3);for(let i=0;i<12;i++){const an=i*.5236,q=nq(u,.1+i*.025,.25);if(q<0)continue;const px=x+Math.cos(an)*74,py=y+4+Math.sin(an)*42;if(Math.sin(an)<0)uCrystal(px,py,(30+uh(u,i,1)*22)*ease(q),7,(uh(u,i,2)-.5)*.3,a)}
   ultOnce(u,'a',.3,()=>{shake=Math.max(shake,8)});ultFlash(u,.3,.22,'#eaf8ff',.6);uWave(u,.3,.5,x,y,128,'#a8e0ff',6);
   for(let i=0;i<12;i++){const an=i*.5236,q=nq(u,.1+i*.025,.25);if(q<0)continue;const px=x+Math.cos(an)*74,py=y+4+Math.sin(an)*42;if(Math.sin(an)>=0)uCrystal(px,py,(30+uh(u,i,1)*22)*ease(q),7,(uh(u,i,2)-.5)*.3,a)}uUp(u,x,y,24,'#eaf8ff','#a8e0ff',170,.9,.2,u.dur)}},
 /* 노삼 「항룡유회」: 금빛 용이 몸을 감아 돌다가, 내려친 자리에서 터진다 */
 nosam:{tail:.5,under(u,x,y){ultDim(u,'#e0b060',x,y)},
  over(u,x,y){const a=Math.min(1,u.t*5)*Math.min(1,(u.T-u.t)*3);cx.lineCap='round';for(const [w,c,al] of [[9,'#e0a030',.5],[4,'#ffe08a',.95]]){cx.strokeStyle=rgba(c,al*a);cx.lineWidth=w;cx.beginPath();for(let k=0;k<=26;k++){const s=k/26,an=u.t*7-s*5,r=26+s*34,px=x+Math.cos(an)*r,py=y-8-s*26+Math.sin(an)*r*.45+s*26*Math.sin(u.t*3);k?cx.lineTo(px,py):cx.moveTo(px,py)}cx.stroke()}cx.lineCap='butt';
   const hx=x+Math.cos(u.t*7)*26,hy=y-8+Math.sin(u.t*7)*12;cx.fillStyle=rgba('#fff3c0',a);cx.fillRect(Math.round(hx)-3,Math.round(hy)-3,6,6);cx.fillStyle=rgba('#e04030',a);cx.fillRect(Math.round(hx)-1,Math.round(hy)-1,2,2);
   ultOnce(u,'a',.5,()=>{shake=Math.max(shake,9)});ultFlash(u,.5,.22,'#fff0c0',.65);uWave(u,.5,.45,x,y,126,'#ffe08a',6);const q=nq(u,.5,.35);if(q>=0&&q<1)uRays(x,y-6,14,12,120*ease(q),'#ffe08a',(1-q)*.7,.3,4);uUp(u,x,y,22,'#ffe08a','#ffffff',150,.8,.3,u.dur)}},
 /* 당소뢰 「벽력만천」: 폭발 열두 번이 잇달아 터지고 마지막에 큰 폭발 */
 dangsoroe:{tail:.5,under(u,x,y){ultDim(u,'#ffb040',x,y)},
  over(u,x,y){for(let i=0;i<12;i++){const at=.1+i*.09;nBurst(x+(uh(u,i,1)-.5)*170,y-8+(uh(u,i,2)-.5)*100,24,i%2?'#ff8a3a':'#ffd24a','#fff6c0',nq(u,at,.3));ultOnce(u,'b'+i,at,()=>{shake=Math.max(shake,3)})}
   ultOnce(u,'e',1.2,()=>{shake=Math.max(shake,10)});ultFlash(u,1.2,.28,'#fff0c0',.75);nBurst(x,y-8,70,'#ff8a3a','#fff6c0',nq(u,1.2,.45));uWave(u,1.2,.45,x,y,130,'#ffd24a',7);
   for(let i=0;i<30;i++){const lt=u.t-uh(u,i,3)*u.dur;if(lt<0||lt>.7)continue;const q=lt/.7;cx.fillStyle=rgba(i%3?'#5a5048':'#ffb040',1-q);cx.fillRect(Math.round(x+(uh(u,i,4)-.5)*190),Math.round(y-10+(uh(u,i,5)-.5)*90-q*26),2,2)}}}});
/* 기술 연출: 모양 넷(일직선 · 고리 · 지나간 길 · 발밑 자리)에 인물 색과 작은 무늬 */
function nSk(kind,c1,c2,L,extra){return{T:kind==='path'?.7:.6,over(u,x,y,W,ox,oy){const t=u.t,q=Math.min(1,t/this.T),A=Math.atan2(u.ay,u.ax),sx=u.x0-ox,sy=u.y0-oy-8;
  if(kind==='line'){if(t<.12)return;const k=Math.min(1,(t-.12)/.1),al=Math.max(0,1-(t-.2)/.4);uGlowLine(sx,sy,sx+Math.cos(A)*L*k,sy+Math.sin(A)*L*k,c1,(L>120?7:16)*al+1,al);for(let i=0;i<5;i++){const f=(i+1)/5*k;cx.fillStyle=rgba(c2,al);cx.fillRect(Math.round(sx+Math.cos(A)*L*f+(uh(u,i,1)-.5)*14),Math.round(sy+Math.sin(A)*L*f+(uh(u,i,2)-.5)*14-q*8),2,2)}}
  else if(kind==='ring'){const al=1-q;cx.strokeStyle=rgba(c1,al);cx.lineWidth=4*al+1;cx.beginPath();cx.ellipse(x,y,L*ease(q),L*.6*ease(q),0,0,6.2832);cx.stroke();uRays(x,y-6,8,6,L*.8*ease(q),c2,al*.6,.4,3)}
  else if(kind==='path'){const ex=t<.26?x:(u.ex!==undefined?u.ex-ox:x),ey=t<.26?y-8:(u.ey!==undefined?u.ey-oy-8:y-8);if(t>=.26&&u.ex===undefined){u.ex=x+ox;u.ey=y+oy}const al=t<.3?1:Math.max(0,1-(t-.3)/.4);uGlowLine(sx,sy,ex,ey,c1,8*al+1,al);for(let i=0;i<6;i++){const f=(i+.5)/6;cx.fillStyle=rgba(c2,al);cx.fillRect(Math.round(sx+(ex-sx)*f+(uh(u,i,1)-.5)*12),Math.round(sy+(ey-sy)*f+(uh(u,i,2)-.5)*12-q*10),2,2)}}
  else{const al=1-q;cx.strokeStyle=rgba(c1,al);cx.lineWidth=2;cx.beginPath();cx.ellipse(sx,sy+8,L*ease(Math.min(1,q*2)),L*.6*ease(Math.min(1,q*2)),0,0,6.2832);cx.stroke();cx.fillStyle=rgba(c1,.14*al);cx.fill()}
  if(extra)extra(u,x,y,sx,sy,A,q)}}}
Object.assign(SKFX,{
 jinmugyeol:nSk('line','#e0607a','#fde4ec',96,(u,x,y,sx,sy,A,q)=>{if(u.t>.18)uFlower(sx+Math.cos(A)*70,sy+Math.sin(A)*70,12*ease(Math.min(1,(u.t-.18)*5)),u.t*3,'#f6a8c4','#fff3c0',1-q)}),
 yukchuyeong:nSk('line','#8fb8ff','#ffffff',180,(u,x,y,sx,sy,A,q)=>{if(u.t>.16)uRays(sx+Math.cos(A)*180*Math.min(1,(u.t-.16)*8),sy+Math.sin(A)*180*Math.min(1,(u.t-.16)*8),4,2,14*(1-q)+3,'#ffffff',1-q,.78,2.5)}),
 baegunha:nSk('spot','#e8f0ff','#ffffff',60,(u,x,y,sx,sy,A,q)=>{cx.save();cx.translate(x,y+2);cx.scale(1,.58);cx.rotate(u.t*3);for(let i=0;i<8;i++){cx.rotate(.7854);cx.fillStyle=rgba('#ffffff',1-q);cx.fillRect(34,-1,10,2)}cx.restore()}),
 seokyeon:nSk('ring','#ffcf60','#fff3c0',52,(u,x,y,sx,sy,A,q)=>{cx.strokeStyle=rgba('#ffe08a',1-q);cx.lineWidth=2;cx.beginPath();cx.moveTo(x-16,y+2);cx.quadraticCurveTo(x-18,y-38,x,y-42);cx.quadraticCurveTo(x+18,y-38,x+16,y+2);cx.stroke()}),
 neungun:nSk('path','#d8c4ff','#ffffff',0,(u,x,y,sx,sy,A,q)=>{for(let i=0;i<10;i++){cx.fillStyle=rgba('#ffffff',1-q);cx.fillRect(Math.round(x+(uh(u,i,3)-.5)*50),Math.round(y-30+uh(u,i,4)*30+q*14),1,1)}}),
 noeso:nSk('ring','#8fd8ff','#ffffff',36,(u,x,y,sx,sy,A,q)=>{if(q<.5)nBolt(u,1,x+6,y-120,x,y-6,'#8fd8ff',1-q*2)}),
 jugyeong:nSk('ring','#7fe0a0','#bff0c8',32,(u,x,y,sx,sy,A,q)=>{for(const s of [-1,1]){const an=A+s*.8,L=30*Math.min(1,q*4);uGlowLine(x-Math.cos(an)*L,y-8-Math.sin(an)*L,x+Math.cos(an)*L,y-8+Math.sin(an)*L,'#7fe0a0',5*(1-q)+1,1-q)}}),
 yeomha:nSk('line','#ff8a4a','#ffe08a',130,(u,x,y,sx,sy,A,q)=>{for(let i=0;i<8;i++){const f=uh(u,i,5);cx.fillStyle=rgba(i%2?'#ffb060':'#ff5a3a',1-q);cx.fillRect(Math.round(sx+Math.cos(A)*130*f),Math.round(sy+Math.sin(A)*130*f-q*(14+uh(u,i,6)*14)),2,2)}}),
 cheolyeonhwa:nSk('ring','#ffe08a','#ffffff',56,(u,x,y,sx,sy,A,q)=>{if(q<.6)uFist(x+Math.cos(A)*22,y-8+Math.sin(A)*22,A,u.s2?2:1.3,1-q/.6)}),
 samuheun:nSk('line','#ff4a5a','#b46be0',92,(u,x,y,sx,sy,A,q)=>{nArc(sx,sy,60,A-1+q,A+1+q,'#ff4a5a',8*(1-q)+1,1-q)}),
 baeksaui:nSk('ring','#9fe89a','#ff8a94',46,(u,x,y,sx,sy,A,q)=>{for(let i=0;i<5;i++){const px=Math.round(x+(uh(u,i,3)-.5)*50),py=Math.round(y-12-q*30-uh(u,i,4)*10);cx.fillStyle=rgba('#9fe89a',1-q);cx.fillRect(px-2,py,5,1);cx.fillRect(px,py-2,1,5)}}),
 cheonmyeonho:nSk('spot','#f0d090','#ffffff',26,(u,x,y,sx,sy,A,q)=>{nMask(x+Math.cos(u.t*8)*18,y-22+Math.sin(u.t*8)*6,.9,1-q,'#e04050')}),
 hanwol:nSk('ring','#a8e0ff','#eaf8ff',50,(u,x,y,sx,sy,A,q)=>{for(let i=0;i<5;i++){const an=A+(i-2)*.5;uCrystal(x+Math.cos(an)*30,y+4+Math.sin(an)*18,22*ease(Math.min(1,q*3)),5,0,1-q)}}),
 nosam:nSk('spot','#ffe08a','#ffffff',24,(u,x,y,sx,sy,A,q)=>{for(let i=0;i<6;i++){cx.fillStyle=rgba(i%2?'#ffe08a':'#ffffff',1-q);cx.fillRect(Math.round(x+(uh(u,i,3)-.5)*30),Math.round(y-6-q*34-uh(u,i,4)*8),2,2)}}),
 dangsoroe:nSk('spot','#ffd24a','#ff8a3a',14,(u,x,y,sx,sy,A,q)=>{cx.fillStyle=rgba('#2a2420',1-q*.5);cx.fillRect(Math.round(sx)-3,Math.round(sy)+5,6,4);cx.fillStyle=rgba(u.t*10%1<.5?'#ff6a4a':'#ffd24a',1);cx.fillRect(Math.round(sx)-1,Math.round(sy)+4,2,2)})});
/* 뽑기 등장 대사 (Claude 초안) */
Object.assign(LINES,{jinmugyeol:'꽃은 지기 전이\n가장 무겁지요.',yukchuyeong:'움직이지 마세요.\n저도 안 움직일 테니.',baegunha:'자리는 이미 잡혔습니다.\n두실 차례예요.',seokyeon:'먼저 치세요.\n저는 맞는 게 빠릅니다.',neungun:'눈이 쌓이기 전에\n끝내죠.',
  noeso:'번개는 두 번 안 친다고?\n일곱 번 쳐 줄게!',jugyeong:'…이름은\n부르지 않으셔도 됩니다.',yeomha:'서두르지 않아요.\n해는 천천히 지니까.',cheolyeonhwa:'잠깐만요,\n몸 좀 풀고요.',samuheun:'하하!\n오늘은 누가 날 죽여 주나!',
  baeksaui:'제 피를 조금\n드리지요.',cheonmyeonho:'어느 얼굴이\n마음에 드세요?',hanwol:'세 걸음 뒤에\n서 있겠습니다.',nosam:'딱 한 잔만\n하고 가세!',dangsoroe:'귀 막아요!\n아, 저는 원래 안 들려요!'});
