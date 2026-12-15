/* ───────── 바닥 굽기 (도트) ─────────
   격자 글자 → 바닥 종류
   . 풀  , 꽃풀  d 숲 바닥  = 흙길  ~ 물  s 돌바닥  f 밭  # 절벽  b 다리  S 돌계단  a 모래  */
const GT={'.':0,',':0,'d':1,'=':2,'~':3,'s':4,'f':5,'#':6,'b':7,'S':8,'a':9};
const G_BLOCK={3:1,6:1};
const NATURAL={0:1,1:1,2:1,3:1,9:1};
const PAL0={
  grass:['#5a9a46','#67a84f','#76b659','#4c8a3c','#93cc6c'],
  dgrass:['#3d7539','#467f40','#508a48','#346a33','#5f9a52'],
  path:['#c09a62','#cdaa72','#d6b680','#a98654','#e0c692'],
  water:['#3077ae','#3b8ac2','#56a6da','#2a6898','#e2f5ff'],
  stone:['#99a0a9','#a5acb4','#b0b7be','#7b838e','#7f9a6a'],
  farm:['#7a5230','#8c6038','#6b4628','#7fc85a','#a8e07a'],
  cliff:['#5f5247','#7b6c5d','#93846f','#4a3f36','#b3a48f'],
  wood:['#6b4a2c','#a67744','#946838','#5a3d22','#c39256'],
  sand:['#d8c48c','#e2d09c','#ecdcae','#c4ae78','#f4e8c4']
};
function typeAtTile(m,tx,ty){if(tx<0||ty<0||tx>=m.w||ty>=m.h)return m.edge!=null?m.edge:1;return m.gt[ty*m.w+tx]}
function bakeGround(m,frame){
  const PAL=m.pal?Object.assign({},PAL0,m.pal):PAL0,PALRGB={};for(const k in PAL)PALRGB[k]=PAL[k].map(hex);
  const W=m.w*TS,H=m.h*TS,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const tb=new Uint8Array(W*H);
  // 1) 픽셀별 바닥 종류 (자연 지형은 경계를 흔들어 준다)
  for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){
    const t0=typeAtTile(m,X>>4,Y>>4);let t=t0;
    if(NATURAL[t0]){const jx=Math.round((vnoise(X/5.3,Y/5.3,11)-.5)*6),jy=Math.round((vnoise(X/5.3,Y/5.3,23)-.5)*6);
      let t1=typeAtTile(m,(X+jx)>>4,(Y+jy)>>4);
      if(m.rgRoom&&t0!==3&&t1!==3){   // 12/15 로그라이크 방: 얼룩 경계를 크게 굽이치게(네모난 얼룩이 눈에 띄었다). 물은 막히는 자리라 그대로
        const t2=typeAtTile(m,(X+jx+Math.round((vnoise(X/13,Y/13,17)-.5)*14))>>4,(Y+jy+Math.round((vnoise(X/13,Y/13,29)-.5)*14))>>4);if(NATURAL[t2]&&t2!==3)t1=t2}
      if(NATURAL[t1])t=t1}
    tb[Y*W+X]=t}
  const T=(X,Y)=>(X<0||Y<0||X>=W||Y>=H)?255:tb[Y*W+X];
  const id=g.createImageData(W,H),d=id.data;
  const put=(i,rgb)=>{d[i]=rgb[0];d[i+1]=rgb[1];d[i+2]=rgb[2];d[i+3]=255};
  for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){
    const t=tb[Y*W+X],i=(Y*W+X)*4,h=hash(X,Y,3);let col;
    if(t===0||t===1){const P=t===0?PALRGB.grass:PALRGB.dgrass,n=vnoise(X/13,Y/13,5)*.65+vnoise(X/4.5,Y/4.5,9)*.35;
      col=n<.4?P[0]:n<.6?P[1]:P[2];if(h<.035)col=P[3];else if(h>.982)col=P[4];
      // 흙길과 맞닿은 풀은 짙게
      if(T(X+1,Y)===2||T(X-1,Y)===2||T(X,Y+1)===2||T(X,Y-1)===2)col=P[3];
      if(T(X+1,Y)===3||T(X-1,Y)===3||T(X,Y+1)===3||T(X,Y-1)===3)col=m.shore?hex(m.shore):[74,92,58];
    }else if(t===2){const P=PALRGB.path,n=vnoise(X/9,Y/9,31);col=n<.42?P[0]:n<.75?P[1]:P[2];if(h<.05)col=P[3];else if(h>.975)col=P[4]}
    else if(t===3){const P=PALRGB.water,n=vnoise(X/14,Y/14,41);col=n<.38?P[0]:P[1];
      const wv=(Y+Math.floor(vnoise(X/6,Y/3,51+frame*7)*5)+frame*2)%7;if(wv===0&&hash(X>>2,Y,60+frame)<.7)col=P[2];
      const near=(T(X+1,Y)!==3&&T(X+1,Y)!==7)||(T(X-1,Y)!==3&&T(X-1,Y)!==7)||(T(X,Y+1)!==3&&T(X,Y+1)!==7)||(T(X,Y-1)!==3&&T(X,Y-1)!==7);
      const near2=(T(X+2,Y)!==3&&T(X+2,Y)!==7)||(T(X-2,Y)!==3&&T(X-2,Y)!==7)||(T(X,Y+2)!==3&&T(X,Y+2)!==7)||(T(X,Y-2)!==3&&T(X,Y-2)!==7);
      if(near)col=hash(X,Y,70+frame)<.75?[205,236,248]:P[2];else if(near2)col=P[2];
      else if(hash(X,Y,80+frame)<.004)col=P[4]}
    else if(t===4){const P=PALRGB.stone,row=Y>>3,bx=(X+((row&1)?8:0))&15;
      if((Y&7)===0||bx===0)col=P[3];else{const b=hash(row,(X+((row&1)?8:0))>>4,13);col=b<.33?P[0]:b<.7?P[1]:P[2];if((Y&7)===1)col=P[2];if(h<.012)col=P[4]}}
    else if(t===5){const P=PALRGB.farm;col=(Y&3)<2?P[1]:P[0];if((Y&3)===3)col=P[2];
      if((X&3)===1&&(Y&7)===1&&hash(X>>2,Y>>3,17)<.8)col=P[3];if((X&3)===1&&(Y&7)===0&&hash(X>>2,Y>>3,17)<.8)col=P[4]}
    else if(t===6){const P=PALRGB.cliff,n=vnoise(X/7,Y/2.6,61);col=n<.36?P[0]:n<.72?P[1]:P[2];if(h<.04)col=P[3];
      if(T(X,Y-1)!==6&&T(X,Y-1)!==255)col=P[4];else if(T(X,Y-2)!==6&&T(X,Y-2)!==255)col=P[2];
      if(T(X,Y+1)!==6||T(X,Y+2)!==6)col=P[3]}
    else if(t===7){const P=PALRGB.wood;const vert=typeAtTile(m,(X>>4)-1,Y>>4)===3||typeAtTile(m,(X>>4)+1,Y>>4)===3;
      const a=vert?Y:X,bq=vert?X:Y;col=(a%5===0)?P[0]:(hash(a/5|0,bq>>2,19)<.5?P[1]:P[2]);
      const e=bq&15;if(e<2||e>13)col=P[3];if(e===2)col=P[4]}
    else if(t===8){const P=PALRGB.stone,q=Y&3;col=q===0?P[3]:q===1?P[2]:P[1];if(h<.03)col=P[0]}
    else if(t===9){const P=PALRGB.sand,n=vnoise(X/8,Y/8,71);col=n<.4?P[0]:n<.75?P[1]:P[2];if(h<.03)col=P[3];else if(h>.985)col=P[4]}
    else col=[20,20,20];
    // 절벽 아래 그림자
    if(t!==6&&t!==3&&(T(X,Y-1)===6||T(X,Y-2)===6))col=[col[0]*.72|0,col[1]*.72|0,col[2]*.78|0];
    put(i,col)}
  g.putImageData(id,0,0);
  // 2) 타일 장식
  const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  for(let ty=0;ty<m.h;ty++)for(let tx=0;tx<m.w;tx++){
    const ch=m.rows[ty][tx],t=m.gt[ty*m.w+tx],x=tx*TS,y=ty*TS;
    if(t===0||t===1){const n=2+Math.floor(hash(tx,ty,1)*3);
      for(let k=0;k<n;k++){const px=x+1+Math.floor(hash(tx,ty,10+k)*13),py=y+2+Math.floor(hash(tx,ty,20+k)*12);
        if(T(px,py)!==t||T(px+1,py)!==t||T(px,py-1)!==t)continue;
        const dk=t===0?PAL.grass[3]:PAL.dgrass[3],lt=t===0?PAL.grass[4]:PAL.dgrass[4];
        R(px,py,1,2,dk);R(px+1,py-1,1,2,dk);R(px+2,py,1,2,dk);if(hash(tx,ty,30+k)<.4)R(px+1,py-2,1,1,lt)}
      if(ch===','){const fn=2+Math.floor(hash(tx,ty,2)*3);
        for(let k=0;k<fn;k++){const px=x+2+Math.floor(hash(tx,ty,40+k)*11),py=y+2+Math.floor(hash(tx,ty,50+k)*11);if(T(px,py)!==t)continue;
          const fc=['#fbf3e0','#f6b6cc','#f6d66a','#c9b6f2'][Math.floor(hash(tx,ty,60+k)*4)];
          R(px,py,2,2,fc);R(px,py+2,1,1,PAL.grass[3]);R(px+1,py,1,1,'#fff')}}}
    else if(t===2){const n=Math.floor(hash(tx,ty,3)*3);
      for(let k=0;k<n;k++){const px=x+2+Math.floor(hash(tx,ty,70+k)*11),py=y+2+Math.floor(hash(tx,ty,80+k)*11);if(T(px,py)!==2||T(px+1,py+1)!==2)continue;
        R(px,py,2,1,PAL.path[4]);R(px,py+1,2,1,PAL.path[3])}}
  }
  return c}
