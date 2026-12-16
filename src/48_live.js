/* 움직이는 일러스트(12/16) — 그림 한 장을 실시간으로 흔든다(머리카락·옷자락·숨결). 영상 파일이 아니다.
   사용자: "일러스트에 몸 움직임이 없다"(12/15) → 매설화 시험 영상(12/16)을 보고 15명·각성 그림·궁극기 컷인 전부에 넣기로 함.
   · 지도: IMG.lv_<id>(기본 그림) / IMG.lva_<id>(각성 그림) — tools/lvbake.py 가 tools/lv_specs.py(구역 지정)로 굽는다. 꽃잎: IMG.lvp_<id>(있는 인물만)
   · 쓰는 법: 캔버스에 그리는 곳은 IM['il_'+id] 대신 liveIl(id) (그 자리에서 바로 drawImage 할 것 — 캔버스 하나를 돌려 쓴다).
              화면(DOM)에 놓는 곳은 <canvas class="lvc" data-lv="id" data-b="x,y,w,h"> 를 얹으면 lvTick 이 알아서 그린다(ilBox·겉화면).
   · WebGL 이 없거나 「움직이는 그림」을 끄면 원래 그림 그대로(liveIl 이 Image 를 돌려준다).
   · 폰이 뜨거워진다는 말이 있어(12/4) 초당 30장까지만, 보이는 것만 그린다. */
const LV={cv:null,gl:null,pg:null,u:{},tx:new Map(),bad:false,lt:0,mode:'on'};
try{if(localStorage.getItem('gf_lv')==='off')LV.mode='off'}catch(e){}
function setLv(k){LV.mode=k==='off'?'off':'on';try{localStorage.setItem('gf_lv',LV.mode)}catch(e){}for(const b of document.querySelectorAll('#lvBox button'))b.classList.toggle('pri',b.dataset.k===LV.mode);
  for(const c of document.querySelectorAll('canvas.lvc'))c.style.visibility=LV.mode==='on'?'':'hidden'}
const LV_FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform sampler2D uI,uM,uP;uniform float uT,uG,uPN;const float TAU=6.2831853;
void main(){vec2 mu=vec2(v.x,clamp(v.y*.5,.002,.498));vec3 m=texture2D(uM,mu).rgb,b=texture2D(uM,mu+vec2(0.,.5)).rgb;
  vec2 f=(m.rg*255.-128.)/127.*16.;float ph=m.b*12.566371,gu=.75+.25*sin(TAU*uT-.6);
  float w1=sin(TAU*2.*uT-ph)+.4*sin(TAU*5.*uT-2.3*ph+1.1),w2=sin(TAU*2.*uT-ph+1.3);
  vec2 d=gu*(f*w1+vec2(-f.y,f.x)*.35*w2)*uG;d.y-=1.3*b.r*sin(TAU*2.*uT);d+=b.g*vec2(-.7,-1.)*sin(TAU*2.*uT-.5);
  vec2 p=(v-vec2(.5,.42))/1.012+vec2(.5,.42)-d/vec2(640.,960.);vec3 col=texture2D(uI,p).rgb;
  if(uPN>0.){vec2 px=v*vec2(640.,960.);for(int i=0;i<14;i++){float fi=float(i);vec4 h=fract(sin(vec4(fi*12.9898+1.,fi*78.233+2.,fi*37.719+3.,fi*4.581+4.))*437.585);
    vec2 c=vec2(fract(h.x+(1.+floor(h.z*2.))*uT),fract(h.y+uT))*vec2(760.,1080.)-60.;c+=vec2(sin(TAU*2.*uT+h.w*TAU),cos(TAU*3.*uT+h.w*TAU)*.6)*(10.+18.*h.z);
    float sz=(13.+14.*h.w)*(h.z>.75?1.7:1.),an=h.w*TAU+TAU*(1.+floor(h.x*3.))*uT*(h.y>.5?1.:-1.);vec2 q=px-c;q=vec2(q.x*cos(an)+q.y*sin(an),-q.x*sin(an)+q.y*cos(an));
    q.y/=.4+.6*abs(cos(TAU*2.*uT+h.x*TAU));q/=sz;if(abs(q.x)<.47&&abs(q.y)<.47){vec4 s=texture2D(uP,vec2((floor(h.x*uPN)+q.x+.5)/uPN,q.y+.5));float k=.95*(1.-b.b);col=col*(1.-s.a*k)+s.rgb*k;}}}
  gl_FragColor=vec4(col,1.);}`;
function lvInit(){if(LV.bad)return false;if(LV.gl)return true;try{
    const c=LV.cv||document.createElement('canvas');if(!LV.cv){c.width=640;c.height=960;LV.cv=c;
      c.addEventListener('webglcontextlost',e=>{e.preventDefault();LV.gl=null;LV.tx=new Map()});}
    const gl=c.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,premultipliedAlpha:true})||c.getContext('experimental-webgl');if(!gl||gl.isContextLost()){if(!gl)LV.bad=true;return false}
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
    const pg=gl.createProgram();gl.attachShader(pg,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));gl.attachShader(pg,sh(gl.FRAGMENT_SHADER,LV_FS));gl.linkProgram(pg);
    if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pg));gl.useProgram(pg);
    const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const la=gl.getAttribLocation(pg,'a');gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
    for(const n of ['uI','uM','uP','uT','uG','uPN'])LV.u[n]=gl.getUniformLocation(pg,n);gl.uniform1i(LV.u.uI,0);gl.uniform1i(LV.u.uM,1);gl.uniform1i(LV.u.uP,2);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);LV.gl=gl;LV.pg=pg;LV.tx=new Map();return true}catch(e){LV.bad=true;LV.gl=null;return false}}
function lvTex(im,pm,keep){const gl=LV.gl;let o=LV.tx.get(im);if(o){o.n=++LV.n0;return o.t}
  if(!keep){let n=0,old=null;for(const [k,x] of LV.tx)if(!x.keep){n++;if(!old||x.n<old[1].n)old=[k,x]}if(n>=6&&old){gl.deleteTexture(old[1].t);LV.tx.delete(old[0])}}   // 큰 그림은 여섯 장까지만 올려 둔다
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pm?1:0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  LV.tx.set(im,{t,n:++LV.n0,keep:!!keep});return t}
LV.n0=0;
const lvAwk=id=>typeof AWK!=='undefined'&&!!AWK[id];
function lvHas(id){return LV.mode==='on'&&!LV.bad&&!!IM['il_'+id]&&!!IM[(lvAwk(id)?'lva_':'lv_')+id]}
/* 지금 이 순간의 그림. o.g=흔들림 세기 배수, o.sp=빠르기 배수, o.t=직접 넣는 시각(초). 못 그리면 원래 그림 */
const LV_GK={wicheongrang:2.03,yusoyo:1.23,bangsohong:1.74,jeonghye:1.63,noeso:2.14,cheongseong5:1.29,danchaeun:1.83,gongdong5:1.56,heukryeon:2.2,blood5:1.36,jeoneunja:2.2,ice5:1.27,beggar5:1.6,tang5:2.2},LV_GKA={wicheongrang:1.88,yusoyo:1.83,bangsohong:2.2,jeonghye:1.34,noeso:1.97,cheongseong5:1.21,danchaeun:1.29,gongdong5:1.47,heukryeon:2.2,blood5:1.27,jeoneunja:1.92,ice5:1.06,beggar5:1.97,tang5:2.2};   // 12/16 사용자 "매설화만 정상적으로 움직이는디" — 다른 사람은 움직임이 매설화의 1/2~1/3이라 폰에서 멈춘 것처럼 보였다. 화소 차이로 재서 매설화만큼 키운다(최대 2.2배)
function liveIl(id,o){const im=IM['il_'+id];if(!im||!lvHas(id)||!lvInit())return im;try{const gl=LV.gl,mp=IM[(lvAwk(id)?'lva_':'lv_')+id],pt=IM['lvp_'+id],c=LV.cv;
    if(c.width!==im.naturalWidth||c.height!==im.naturalHeight){c.width=im.naturalWidth;c.height=im.naturalHeight}gl.viewport(0,0,c.width,c.height);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,lvTex(im,0,0));gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,lvTex(mp,0,1));gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,lvTex(pt||mp,pt?1:0,1));
    const t=((o&&o.t!=null?o.t:performance.now()/1000)*(o&&o.sp||1))/6;gl.uniform1f(LV.u.uT,t-Math.floor(t));gl.uniform1f(LV.u.uG,(o&&o.g||1)*((lvAwk(id)?LV_GKA:LV_GK)[id]||1));gl.uniform1f(LV.u.uPN,pt?Math.round(pt.naturalWidth/pt.naturalHeight):0);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return c}catch(e){LV.bad=true;return im}}
/* 화면에 놓인 칸(canvas.lvc)을 그린다: data-lv=인물, data-b=그림에서 잘라 보일 자리(640x960 기준) */
function lvTick(now){requestAnimationFrame(lvTick);if(now-LV.lt<32)return;LV.lt=now;if(document.hidden||LV.mode!=='on'||LV.bad)return;
  const cs=document.querySelectorAll('canvas.lvc');if(!cs.length)return;const vh=innerHeight,vw=innerWidth;
  for(const c of cs){if(!c.offsetParent&&getComputedStyle(c).position!=='fixed')continue;const r=c.getBoundingClientRect();if(r.bottom<0||r.top>vh||r.right<0||r.left>vw||r.width<2)continue;
    const id=c.dataset.lv;if(!lvHas(id)){c.style.visibility='hidden';continue}const src=liveIl(id);if(src!==LV.cv)continue;c.style.visibility='';
    const b=c.dataset.b.split(',').map(Number),k=src.width/640,g=c._g||(c._g=c.getContext('2d'));g.drawImage(src,b[0]*k,b[1]*k,b[2]*k,b[3]*k,0,0,c.width,c.height)}}
/* 그림 칸 안에 얹을 캔버스(문자열). 가로 440px 까지만 그린다(폰 화면 칸은 그보다 작다) */
function lvCanvas(id,b,mx){if(!IMG[(lvAwk(id)?'lva_':'lv_')+id])return '';const s=Math.min(1,(mx||440)/b[2]);return `<canvas class="lvc" data-lv="${id}" data-b="${b.join(',')}" width="${Math.round(b[2]*s)}" height="${Math.round(b[3]*s)}"${LV.mode==='on'?'':' style="visibility:hidden"'}></canvas>`}
if(typeof requestAnimationFrame==='function'&&typeof document!=='undefined'){requestAnimationFrame(lvTick);setTimeout(()=>{for(const b of document.querySelectorAll('#lvBox button'))b.addEventListener('click',()=>setLv(b.dataset.k));setLv(LV.mode)},0)}
