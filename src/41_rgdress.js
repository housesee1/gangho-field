/* ───────── 로그라이크 방 꾸미기 (12/16) ─────────
   사용자: "여전히 맵이 영 별로다 · 겉모습이 별로야 · 맵도 너무 네모네모야"
   그전에는 막힌 칸(gt 6)이 어디서나 같은 얼룩 절벽 그림이었고 칸 모양 그대로 네모났다. 여기서 구운 바닥 위에 다시 그린다:
   ① 벽 모서리를 둥글린다(칸 지도를 화소로 키워 흐린 뒤 자른다 — 막히는 자리는 그대로, 그림만 3~4화소 다르다). 숲·대숲·동굴은 울퉁불퉁하게
   ② 벽에 높이를 준다: 아래가 바닥이면 앞면(14화소), 그 밖의 가장자리는 윗면, 깊은 속은 어둠(방 밖 검은 자리와 이어진다)
   ③ 분위기마다 다른 벽: 숲=나무 덤불과 줄기 · 대숲=대나무 · 동굴=암벽 · 절터=이끼 낀 돌담 · 전각=흰 벽과 붉은 기둥, 기와 · 연무장=전돌 담과 기와 · 능묘=검푸른 큰 돌
      방 안에 따로 선 엄폐물은 숲·대숲에서 바위(큰 것은 덤불), 전각에서 붉은 칠 가림벽
   ④ 큰 바닥 꾸밈: 숲·대숲 오솔길(문→가운데) · 전각 붉은 깔개 · 연무장 태극 돌판 · 능묘 돌길과 청동 고리 · 절터 이끼 · 동굴 젖은 얼룩
   ground()가 rgDetail 다음, rgEdges 앞에 부른다. 그림만 바꾸고 놀이(막힘·탄)는 하나도 안 바꾼다 */
const RG_WALL={
  forest:{k:'thicket',isl:'rock',grow:.42,deep:[10,22,15],can:[[20,48,30],[30,70,40],[44,94,50],[66,122,62]]},
  bamboo:{k:'thicket',isl:'rock',grow:.38,bam:1,deep:[12,22,12],can:[[30,58,26],[48,88,38],[76,120,50],[116,156,68]]},
  cave:{k:'rock',grow:.42,deep:[18,15,13],cap:[[92,78,64],[112,96,78],[74,62,52]],face:[[72,60,50],[86,72,60],[56,46,38]],lip:[158,140,116]},
  ruin:{k:'brick',grow:.16,moss:.6,deep:[24,26,30],cap:[[150,154,158],[168,172,176],[128,132,138]],face:[[116,120,126],[132,136,142],[100,104,110]],mortar:[70,74,80],lip:[196,198,200],bw:10,bh:5},
  hall:{k:'hall',isl:'screen',grow:0,deep:[16,17,22],cap:[[46,52,64],[64,72,88],[34,38,48]],lip:[96,104,122]},
  court:{k:'brick',grow:0,tile:1,deep:[20,22,26],cap:[[58,64,74],[78,86,98],[44,48,56]],face:[[126,132,140],[142,148,156],[110,116,124]],mortar:[78,84,92],lip:[110,118,132],bw:8,bh:4},
  tomb:{k:'brick',grow:0,deep:[10,13,16],cap:[[84,96,106],[100,112,122],[68,78,88]],face:[[58,68,78],[70,80,90],[48,56,66]],mortar:[30,36,42],lip:[140,150,156],bw:16,bh:7,glyph:1}};
const RG_ROCK={k:'rock',cap:[[134,138,132],[154,158,150],[112,116,112]],face:[[96,100,98],[110,114,110],[78,82,82]],lip:[190,194,184],moss:.58};
const RG_SCREEN={k:'screen'};
function rgDress(m,c){const S=RG_WALL[m.theme];if(!S)return c;
  const g=c.getContext('2d'),W=c.width,H=c.height,id=g.getImageData(0,0,W,H),d=id.data,o=new Uint8ClampedArray(d),N=W*H,sd=(m.gid?String(m.gid).length*7+(m.gid.charCodeAt?m.gid.charCodeAt(2)||3:3):3);
  const tw=m.w,th=m.h,wallT=(x,y)=>x<0||y<0||x>=tw||y>=th||m.gt[y*tw+x]===6;
  // 따로 선 벽(엄폐물) 찾기: 바깥 테두리와 이어지지 않은 덩어리. 크기도 잰다
  const lab=new Int16Array(tw*th);{const st=[];for(let x=0;x<tw;x++){st.push([x,0],[x,th-1])}for(let y=0;y<th;y++){st.push([0,y],[tw-1,y])}
    while(st.length){const q=st.pop(),x=q[0],y=q[1];if(x<0||y<0||x>=tw||y>=th||lab[y*tw+x]||m.gt[y*tw+x]!==6)continue;lab[y*tw+x]=1;st.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}
    let nl=2;for(let y=0;y<th;y++)for(let x=0;x<tw;x++){if(m.gt[y*tw+x]!==6||lab[y*tw+x])continue;const cells=[],s2=[[x,y]];while(s2.length){const q=s2.pop(),a=q[0],b=q[1];if(a<0||b<0||a>=tw||b>=th||lab[b*tw+a]||m.gt[b*tw+a]!==6)continue;lab[b*tw+a]=-1;cells.push(b*tw+a);s2.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])}
      const v=cells.length>=7?3:2;for(const i of cells)lab[i]=v;nl++}}   // 1 바깥벽 · 2 작은 덩어리 · 3 큰 덩어리
  const lab2=new Int16Array(tw*th),NB=[0,0,0,-1,0,1,-1,0,1,0,-1,-1,1,-1,-1,1,1,1];for(let y=0;y<th;y++)for(let x=0;x<tw;x++){let v=0;for(let k=0;k<18&&!v;k+=2){const a=x+NB[k],b=y+NB[k+1];if(a>=0&&b>=0&&a<tw&&b<th)v=lab[b*tw+a]}lab2[y*tw+x]=v||1}
  const labAt=(X,Y)=>lab2[(Y>>4)*tw+(X>>4)];
  // ① 벽 가림판: 칸 지도를 흐려서 모서리를 둥글린다
  let A=new Float32Array(N),B=new Float32Array(N);for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++)A[Y*W+X]=m.gt[(Y>>4)*tw+(X>>4)]===6?1:0;
  const R0=4,blur=()=>{for(let Y=0;Y<H;Y++){let s=0;for(let k=-R0;k<=R0;k++)s+=(k<0||k>=W)?1:A[Y*W+k];for(let X=0;X<W;X++){B[Y*W+X]=s/(2*R0+1);const a=X-R0,b=X+R0+1;s+=((b>=W)?1:A[Y*W+b])-((a<0)?1:A[Y*W+a])}}
    for(let X=0;X<W;X++){let s=0;for(let k=-R0;k<=R0;k++)s+=(k<0||k>=H)?1:B[k*W+X];for(let Y=0;Y<H;Y++){A[Y*W+X]=s/(2*R0+1);const a=Y-R0,b=Y+R0+1;s+=((b>=H)?1:B[b*W+X])-((a<0)?1:B[a*W+X])}}};
  blur();blur();
  const M=new Uint8Array(N);for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const i=Y*W+X,gr=S.grow?S.grow*(vnoise(X/5.5,Y/5.5,sd+3)*.7+vnoise(X/2.3,Y/2.3,sd+5)*.3-.36):0;
    let w=A[i]>.5-gr;if(w&&m.gt[(Y>>4)*tw+(X>>4)]===3)w=false;M[i]=w?1:0}
  const Mw=(X,Y)=>X<0||Y<0||X>=W||Y>=H||M[Y*W+X]===1;
  // 벽까지의 거리(위·아래·왼·오른). 세로는 한 줄씩 훑는다
  const CAP=60,dn=new Uint8Array(N),up=new Uint8Array(N),lf=new Uint8Array(N),rt=new Uint8Array(N),fu=new Uint8Array(N);
  for(let X=0;X<W;X++){let r=CAP;for(let Y=H-1;Y>=0;Y--){const i=Y*W+X;if(M[i]){r=Math.min(CAP,r+1);dn[i]=r}else r=0}
    r=CAP;let f=CAP;for(let Y=0;Y<H;Y++){const i=Y*W+X;if(M[i]){r=Math.min(CAP,r+1);up[i]=r;f=0}else{r=0;f=Math.min(CAP,f+1);fu[i]=f}}}
  for(let Y=0;Y<H;Y++){let r=CAP;for(let X=0;X<W;X++){const i=Y*W+X;if(M[i]){r=Math.min(CAP,r+1);lf[i]=r}else r=0}r=CAP;for(let X=W-1;X>=0;X--){const i=Y*W+X;if(M[i]){r=Math.min(CAP,r+1);rt[i]=r}else r=0}}
  const set=(i,c0,k)=>{k=k==null?1:k;d[i*4]=c0[0]*k;d[i*4+1]=c0[1]*k;d[i*4+2]=c0[2]*k;d[i*4+3]=255},mix=(i,c0,a)=>{d[i*4]+=(c0[0]-d[i*4])*a;d[i*4+1]+=(c0[1]-d[i*4+1])*a;d[i*4+2]+=(c0[2]-d[i*4+2])*a},mul=(i,k)=>{d[i*4]*=k;d[i*4+1]*=k;d[i*4+2]*=k};
  // 둥글리며 드러난 자리(칸은 벽인데 그림은 바닥): 가까운 바닥 색을 끌어온다
  for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const i=Y*W+X;if(M[i]||m.gt[(Y>>4)*tw+(X>>4)]!==6)continue;let ok=false;
    for(const r of [5,9,14]){for(const e of [[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const x=X+e[0]*r,y=Y+e[1]*r;if(x<0||y<0||x>=W||y>=H)continue;const t=m.gt[(y>>4)*tw+(x>>4)];if(t===6||t===3)continue;const j=(y*W+x)*4;d[i*4]=o[j];d[i*4+1]=o[j+1];d[i*4+2]=o[j+2];ok=true;break}if(ok)break}}
  // ④ 큰 바닥 꾸밈 (벽·물이 아닌 자리만)
  const floorAt=(X,Y)=>X>=0&&Y>=0&&X<W&&Y<H&&!M[Y*W+X]&&m.gt[(Y>>4)*tw+(X>>4)]!==3,CX=(tw>>1)*TS+8,CY=(th>>1)*TS+8,thm=m.theme,dirs=(m.doors||[]).filter(q=>q.exit&&q.dir).map(q=>q.dir);
  const ends={n:[CX,0],s:[CX,H],w:[0,CY],e:[W,CY]},segD=(X,Y,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1],L=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((X-a[0])*vx+(Y-a[1])*vy)/L)),px=a[0]+vx*t-X,py=a[1]+vy*t-Y;return Math.sqrt(px*px+py*py)};
  const big=m.rgRoom&&(m.rgRoom.type==='fight'||m.rgRoom.type==='elite'||m.rgRoom.type==='boss');
  if(thm==='forest'||thm==='bamboo'){const PC=thm==='forest'?[[188,152,98],[204,170,114],[166,132,84]]:[[176,160,104],[194,178,120],[152,136,88]];
    const WX=new Float32Array(H),WY=new Float32Array(W);for(let Y=0;Y<H;Y++)WX[Y]=(vnoise(Y/19,3,sd)-.5)*18;for(let X=0;X<W;X++)WY[X]=(vnoise(X/19,7,sd)-.5)*18;
    for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){if(!floorAt(X,Y))continue;const i=Y*W+X;let dm=1e9;const wx=X+WX[Y],wy=Y+WY[X];for(const k of dirs)dm=Math.min(dm,segD(wx,wy,ends[k],[CX,CY]));
      const wd=dm<15?6+vnoise(X/9,Y/9,sd+9)*6:0;if(dm<wd){const n=vnoise(X/6,Y/6,sd+21);mix(i,n<.4?PC[0]:n<.78?PC[1]:PC[2],dm<wd-2.5?.86:.5);if(hash(X,Y,sd+4)<.03)mul(i,.8)}
      else if(dm<wd+2)mul(i,.84);
      else if(thm==='forest'&&vnoise(X/11,Y/11,sd+55)>.7&&hash(X,Y,sd+6)<.05)set(i,[[250,244,224],[246,214,106],[244,176,200]][(hash(X,Y,sd+8)*3)|0]);
      else if(thm==='bamboo'&&hash(X>>1,Y,sd+12)<.025)mix(i,[196,200,110],.7)}}
  else if(thm==='cave'){for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){if(!floorAt(X,Y))continue;const i=Y*W+X,n=vnoise(X/12,Y/12,sd+77);if(n>.64){mul(i,.8);if(n>.74&&hash(X,Y,sd+2)<.02)mix(i,[170,200,220],.6)}}}
  else if(thm==='ruin'){for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){if(!floorAt(X,Y))continue;const i=Y*W+X,n=vnoise(X/10,Y/10,sd+44)*.75+vnoise(X/3,Y/3,sd+45)*.25;if(n>.6)mix(i,n>.68?[92,128,76]:[112,140,92],n>.68?.6:.4)}}
  else if(thm==='hall'&&big){const rw=Math.min(5,(tw-8)|1)*TS/2,rh=Math.min(7,(th-10)|1)*TS/2;   // 붉은 깔개
    for(let Y=CY-rh|0;Y<CY+rh;Y++)for(let X=CX-rw|0;X<CX+rw;X++){if(!floorAt(X,Y))continue;const i=Y*W+X,ex=Math.min(X-(CX-rw),CX+rw-1-X),ey=Math.min(Y-(CY-rh),CY+rh-1-Y),e=Math.min(ex,ey),r=Math.hypot(X-CX,Y-CY);
      let col=[132,36,36];if(e<1)col=[78,20,24];else if(e===2||e===5)col=[212,170,80];else if(e<5)col=[104,26,30];else if(r<11&&r>=9)col=[212,170,80];else if(r<9)col=((X+Y)&3)===0?[212,170,80]:[104,26,30];else if(((X+Y)%10===0)||((X-Y+400)%10===0))col=[160,56,46];
      if(hash(X,Y,sd+1)<.06)col=[col[0]*.9,col[1]*.9,col[2]*.9];set(i,col)}}
  else if(thm==='court'&&big){const RR=Math.min(34,(Math.min(tw,th)-6)*TS/2-2);   // 태극 돌판
    for(let Y=CY-RR-2|0;Y<=CY+RR+2;Y++)for(let X=CX-RR-2|0;X<=CX+RR+2;X++){if(!floorAt(X,Y))continue;const i=Y*W+X,dx=X-CX,dy=Y-CY,r=Math.hypot(dx,dy);if(r>RR+1.5)continue;
      if(r>RR-1.5)set(i,[70,76,86]);else if(r>RR-5)set(i,[186,190,192]);else if(r>RR-6.5)set(i,[70,76,86]);
      else if(r<RR*.46){const h2=RR*.23,top=Math.hypot(dx,dy+h2)<h2,bot=Math.hypot(dx,dy-h2)<h2,lt=top?true:bot?false:dx<0;let col=lt?[224,222,212]:[58,62,74];if(Math.hypot(dx,dy+h2)<2.2)col=[58,62,74];if(Math.hypot(dx,dy-h2)<2.2)col=[224,222,212];if(r>RR*.46-1.3)col=[70,76,86];set(i,col)}
      else{mul(i,1.1);const a=Math.atan2(dy,dx)/(Math.PI/4);if(Math.abs(a-Math.round(a))<.035)mul(i,.72)}}}
  else if(thm==='tomb'){for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){if(!floorAt(X,Y))continue;const i=Y*W+X;let dm=1e9;for(const k of dirs)dm=Math.min(dm,segD(X,Y,ends[k],[CX,CY]));const r=Math.hypot(X-CX,Y-CY);
      if(big&&r<24){if(r>21.5)set(i,[70,60,40]);else if(r>19)set(i,[186,160,92]);else if(r>17.5)set(i,[70,60,40]);else{set(i,[52,60,70]);const a=Math.atan2(Y-CY,X-CX)/(Math.PI/3);if(Math.abs(a-Math.round(a))<.06||Math.abs(r-9)<.8)set(i,[110,122,130])}}
      else if(dm<13){const lx=(X-CX+800)%16,ly=(Y-CY+800)%16,b=hash((X-CX+800)>>4,(Y-CY+800)>>4,sd+31);set(i,lx===0||ly===0?[62,66,72]:b<.4?[128,132,138]:b<.75?[140,144,150]:[116,120,126]);if(lx===1||ly===1)mul(i,1.12);if(dm>11)mul(i,.8)}}}
  // 바닥에 지는 벽 그림자
  for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const i=Y*W+X;if(M[i]||m.gt[(Y>>4)*tw+(X>>4)]===3)continue;const f=fu[i];if(f<=3)mul(i,.56);else if(f<=6)mul(i,.72);else if(f<=9)mul(i,.88);if(Mw(X-1,Y)||Mw(X-2,Y))mul(i,.84);else if(Mw(X+1,Y))mul(i,.9)}
  // ②③ 벽 그리기
  const pick=(P,n)=>n<.38?P[0]:n<.74?P[1]:P[2];
  const paint=(St,i,X,Y,face,v,FH,dist)=>{const k=St.k;
    if(k==='thicket'){const n=vnoise(X/7,Y/7,sd+5)*.6+vnoise(X/2.7,Y/2.7,sd+8)*.4,C=St.can;
      if(face&&v>=2+vnoise(X/4,1,sd+2)*6){   // 줄기
        if(St.bam){const sx=(X+((hash(X/5|0,0,sd)*3)|0))%5,nd=(Y+((hash(X/5|0,1,sd)*6)|0))%7===0;set(i,sx<2?(nd?[64,100,46]:sx===0?[132,174,78]:[98,142,60]):[14,28,16]);if(v>=FH-2&&sx>=2)set(i,[26,48,24])}
        else{const cell=X/9|0,sx=(X+((hash(cell,0,sd)*4)|0))%9,wdt=2+((hash(cell,2,sd)*2)|0);set(i,sx<wdt?(sx===0?[104,76,48]:[74,52,34]):sx===wdt?[40,30,22]:[12,26,18]);if(v>=FH-2&&sx>wdt)set(i,[24,50,28])}}
      else{let col=n<.34?C[0]:n<.56?C[1]:n<.78?C[2]:C[3];if(!face&&dist<=1)col=C[0];set(i,col);if(!face&&dist>14)mix(i,St.deep,Math.min(1,(dist-14)/16))}
      return}
    if(k==='rock'){if(face){const n=vnoise(X/3.2,Y/8,sd+9)*.6+vnoise(X/7,Y/3,sd+10)*.4;set(i,pick(St.face,n),1-.3*v/FH);if(v===0)set(i,St.lip);else if(v===1)set(i,St.cap[1]);if(hash(X,Y,sd+3)<.03)mul(i,.72)}
      else{const n=vnoise(X/6,Y/6,sd+7)*.65+vnoise(X/2.5,Y/2.5,sd+6)*.35;set(i,pick(St.cap,n));if(St.moss&&vnoise(X/8,Y/8,sd+33)>St.moss)mix(i,[92,130,74],.7);if(dist<=1)mul(i,.55);else if(dist===2)mul(i,1.14);if(St.deep&&dist>9)mix(i,St.deep,Math.min(1,(dist-9)/9))}
      return}
    if(k==='screen'){if(face){let col=[146,40,34];const px2=X%16;if(v<=1)col=[58,34,24];else if(v===2||v===FH-3)col=[214,172,84];else if(v>=FH-2)col=[52,30,24];else if(px2===0)col=[98,24,24];else if((px2===8)&&v>3&&v<FH-4)col=[214,172,84];else if(((X+v)%6===0))col=[166,54,42];set(i,col)}
      else{set(i,((X+Y)&3)===0?[70,42,30]:[88,54,36]);if(dist<=1)set(i,[44,26,20]);else if(dist===2)set(i,[128,84,52])}
      return}
    if(k==='hall'){if(face){const px2=(X+4)%32;let col=[220,210,190];if(v<=1)col=[62,36,26];else if(v===2)col=[110,66,40];else if(v>=FH-2)col=[58,52,52];else if(px2<4)col=px2===0?[112,30,26]:px2===3?[128,36,30]:[158,48,36];else if(px2>=11&&px2<=24&&v>=4&&v<=FH-5){col=(px2===11||px2===24||v===4||v===FH-5)?[96,60,38]:((px2-11)%3===0||(v-4)%3===0)?[128,86,52]:[232,214,160]}else if(hash(X,Y,sd+2)<.04)col=[204,194,174];set(i,col,v>FH-5&&v<FH-2?.94:1)}
      else{const ry=Y%5,rx=(X+((Y/5|0)&1)*2)%4;set(i,ry===0?St.cap[2]:rx===0?St.cap[0]:ry===1?St.cap[1]:St.cap[0]);if(ry===1&&rx===1)set(i,St.lip);if(dist<=1)set(i,[24,26,34]);else if(dist===2)set(i,St.lip);if(dist>10)mix(i,St.deep,Math.min(1,(dist-10)/8))}
      return}
    // brick: 절터·연무장·능묘
    if(face){const bh=St.bh,bw=St.bw,row=v/bh|0,off=(row&1)?bw>>1:0,bx=(X+off)%bw,b=hash(row+((Y-v)>>3)*7,(X+off)/bw|0,sd+13);let col=(v%bh===0||bx===0)?St.mortar:pick(St.face,b);set(i,col,1-.22*v/FH);
      if(v===0)set(i,St.lip);if(v%bh===1&&bx>0)mul(i,1.1);
      if(St.glyph&&((X>>4)+((Y-v)>>4))%3===0){const gx=X&15,gy=v-3;if(gy>=0&&gy<7&&gx>=5&&gx<11&&((gx===5||gx===10||gy===0||gy===6)||(gx===7&&gy>1&&gy<5)||(gy===3&&gx>6&&gx<10)))set(i,[150,190,180])}
      if(St.moss&&vnoise(X/6,(Y-v)/6+v/9,sd+33)>St.moss+.06)mix(i,[86,122,70],.75)}
    else{if(St.tile){const ry=Y%5,rx=(X+((Y/5|0)&1)*2)%4;set(i,ry===0?St.cap[2]:rx===0?St.cap[0]:ry===1?St.cap[1]:St.cap[0])}
      else{const bx=(X+((Y>>3)&1)*8)%16,by=Y&7,b=hash(Y>>3,(X+((Y>>3)&1)*8)>>4,sd+17);set(i,by===0||bx===0?St.cap[2]:pick(St.cap,b));if(St.moss&&vnoise(X/8,Y/8,sd+33)>St.moss)mix(i,[92,130,74],.72)}
      if(dist<=1)mul(i,.5);else if(dist===2)set(i,St.lip);if(dist>10)mix(i,St.deep,Math.min(1,(dist-10)/8))}};
  for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const i=Y*W+X;if(!M[i])continue;const L=labAt(X,Y);let St=S;
    if(L>1&&S.isl==='rock')St=L===3?S:RG_ROCK;else if(L>1&&S.isl==='screen')St=L===3?S:RG_SCREEN;
    const db=dn[i],u=up[i],tot=db+u-1,FH=tot<=20?10:14,face=db<=FH&&db<CAP&&Y+db<H,dist=L>1?Math.min(8,db,u,lf[i],rt[i]):Math.min(db,u,lf[i],rt[i]);
    if(L===1&&!face&&dist>32){set(i,S.deep);if(hash(X,Y,sd+90)<.02)mul(i,1.5);continue}
    paint(St,i,X,Y,face,face?FH-db:0,FH,dist);
    if(face&&db===1)mul(i,.6)}
  g.putImageData(id,0,0);return c}
