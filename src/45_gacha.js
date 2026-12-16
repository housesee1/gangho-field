/* ───────── 뽑기 연출 ─────────
   영상이 있으면 영상(gacha3.mp4 = ★3 이하 · gacha4.mp4 · gacha5.mp4, 게임 파일 옆에 둔다)을 틀고, 없으면 화면에 직접 그린 연출(검이 내려와 꽂힌다)을 보여 준다.
   그 뒤 한 명씩 등장 화면(★5는 대사 → 인물 영상 → 등장 화면) → 끝나면 done(). 화면을 누르면 다음으로, 「건너뛰기」는 바로 끝. */
const GCOL={3:'#6fc3e8',4:'#b08ae0',5:'#f0c040'};
/* 영상 미리 받기: 인터넷으로 열었을 때 영상(편당 7~18MB)이 늦게 와서 연출이 그림으로 넘어가 버리는 것을 막는다.
   초빙 창을 열 때 등급 영상 셋을, 뽑은 직후 그 ★5의 영상을 미리 받아 둔다. 파일로 직접 연 경우(file://)는 받지 못하므로 그대로 주소를 쓴다 */
const VID={},VWAIT=location.protocol==='file:'?1.2:6;
/* 12/15: 한 번 받은 영상은 기기에 남겨 둔다(Cache 저장소 'gf-vid-2') — 같은 인물을 다시 뽑을 때 데이터가 들지 않는다. 저장소를 못 쓰는 브라우저에서는 그냥 그때그때 받는다 */
const VCACHE='gf-vid-2';
async function vidGet(name){let c=null;try{if(window.caches)c=await caches.open(VCACHE)}catch(e){}
  if(c){try{const h=await c.match(name);if(h){const b=await h.blob();if(b&&b.size>1000)return b}}catch(e){}}
  const r=await fetch(name);if(!r.ok)throw 0;const b=await r.blob();
  if(c){try{await c.put(name,new Response(b,{headers:{'Content-Type':'video/mp4'}}))}catch(e){}}return b}
function vidPre(name){if(VID[name]||location.protocol==='file:')return;VID[name]={url:null};vidGet(name).then(b=>{VID[name].url=URL.createObjectURL(b)}).catch(()=>{VID[name].miss=true})}
function vidUrl(name){const v=VID[name];return v&&v.url?v.url:name}
/* 배경째 그린 새 일러스트(12/15, ILM[id].bg). 등장 영상도 이 그림으로 새로 만들었다(시작·끝 장면이 같은 그림, 소리 있음) */
const ilBg=id=>!!(ILM[id]&&ILM[id].bg);
function vidMiss(name){const v=VID[name];return !!(v&&v.miss)}
/* ───────── 풀돌(5돌파) 각성 (12/15) ─────────
   돌파가 다 찬 인물은 각성 그림(IMG.ila_<id>, 자리 ILMA)을 쓴다. 그림을 쓰는 곳이 많아서, 쓰는 쪽을 고치지 않고 il_<id> 자체를 바꿔 끼운다(awkSet).
   뽑기에서 5돌파가 되는 순간: 한계돌파 화면 → awake_<id>.mp4(각성 전 그림에서 각성 그림으로 변하는 영상, 누르면 넘어간다) → 각성 화면. */
const AWK0={},AWK={};
function awkHas(id){return typeof ILMA!=='undefined'&&!!ILMA[id]&&!!IMG['ila_'+id]&&!!IM['ila_'+id]}
function awkSet(id,on){if(!awkHas(id))return;if(!AWK0[id])AWK0[id]={u:IMG['il_'+id],im:IM['il_'+id],m:ILM[id]};on=!!on;if(!!AWK[id]===on)return;AWK[id]=on;
  if(on){IMG['il_'+id]=IMG['ila_'+id];IM['il_'+id]=IM['ila_'+id];ILM[id]=ILMA[id]}else{IMG['il_'+id]=AWK0[id].u;IM['il_'+id]=AWK0[id].im;ILM[id]=AWK0[id].m}}
/* 지금 기록에 맞춘다(로그인·기록 바뀜·각성 직후). 뽑기 연출 중에는 건드리지 않는다: 한계돌파 화면은 각성 전 그림으로 보여야 한다 */
function awkSync(Wd){if(GA||typeof ILMA==='undefined')return;for(const id in ILMA){const o=Wd&&Wd.own&&Wd.own[id]||Wd&&Wd.run&&Wd.run.own0&&Wd.run.own0[id];awkSet(id,!!(o&&(o.brk||0)>=BRK_MAX))}}
const awkDue=r=>!!r&&r.t==='char'&&r.res==='brk'&&r.brk>=BRK_MAX&&!r._awk&&awkHas(r.id);
function awkStart(r){const A=GA,v=$('gvid'),nm='awake_'+r.id+'.mp4';r._awk=1;A.ph='await';A.lt=0;A.aid=r.id;A.avs='load';
  v.style.display='none';v.onerror=()=>{if(GA===A&&A.aid===r.id&&(A.ph==='await'||A.ph==='avideo'))awkEnd()};v.onended=()=>{if(GA===A&&A.ph==='avideo')awkEnd()};
  v.onloadeddata=()=>{if(GA===A&&A.aid===r.id&&A.ph==='await'){A.ph='avideo';v.style.display='block';v.style.objectFit='contain';try{const s=typeof VOL!=='undefined'?VOL.s:1;v.muted=!(s>0);v.volume=Math.min(1,s)}catch(e){}try{v.currentTime=0}catch(e){}const p=v.play();if(p&&p.catch)p.catch(awkEnd)}};
  if(vidMiss(nm))awkEnd();else try{v.src=vidUrl(nm);v.load()}catch(e){awkEnd()}}
/* 영상이 끝나면(없거나 건너뛰어도) 그림을 각성 그림으로 바꾸고 「각성」 화면을 한 장 끼워 넣는다 */
function awkEnd(){const A=GA,v=$('gvid');if(!A||A.ph!=='await'&&A.ph!=='avideo')return;try{v.pause()}catch(e){}v.style.display='none';awkSet(A.aid,true);A.oc=null;
  A.res.splice(A.i+1,0,{t:'char',id:A.aid,star:5,res:'awake',_awk:1});(A.seen=A.seen||{})[A.aid]=1;A.i++;A.ph='reveal';A.rt=0}
/* 영상 다시 보기(객잔 인물 화면): 뽑기 연출 화면을 빌려 영상 한 편만 튼다. 누르거나 끝나면 돌아간다. 못 받으면 알림 한 줄 */
let RP=null;
function vidReplay(name,done){if(GA||RP)return;const el=$('gacha'),v=$('gvid'),gv=$('gcv'),g=gv.getContext('2d');show(null);paused=true;el.classList.add('on');g.setTransform(1,0,0,1,0,0);g.fillStyle='#05060a';g.fillRect(0,0,gv.width,gv.height);$('gskip').textContent='닫기';
  RP={done,t:performance.now()};const R=RP;v.style.display='none';v.onerror=()=>{if(RP===R){rpEnd();toast('영상을 받지 못했다',2)}};v.onended=()=>{if(RP===R)rpEnd()};
  v.onloadeddata=()=>{if(RP!==R)return;v.style.display='block';v.style.objectFit='contain';try{const s=typeof VOL!=='undefined'?VOL.s:1;v.muted=!(s>0);v.volume=Math.min(1,s)}catch(e){}try{v.currentTime=0}catch(e){}const p=v.play();if(p&&p.catch)p.catch(()=>{if(RP===R)rpEnd()})};
  vidGetUrl(name).then(u=>{if(RP!==R)return;try{v.src=u;v.load()}catch(e){rpEnd()}}).catch(()=>{if(RP===R){rpEnd();toast('영상을 받지 못했다',2)}})}
function rpEnd(){if(!RP)return;const d=RP.done,v=$('gvid');RP=null;try{v.pause();v.removeAttribute('src');v.load()}catch(e){}v.style.display='none';$('gacha').classList.remove('on');if(d)d()}
/* 기기에 남겨 둔 것이 있으면 그것으로, 없으면 받아서(받은 것은 남긴다). 파일로 직접 연 경우는 주소 그대로 */
function vidGetUrl(name){if(location.protocol==='file:')return Promise.resolve(name);const c=VID[name];if(c&&c.url)return Promise.resolve(c.url);return vidGet(name).then(b=>{const u=URL.createObjectURL(b);VID[name]={url:u};return u})}
let GA=null;
if(typeof ROGUE!=='undefined'&&ROGUE)setInterval(()=>{try{if(typeof W!=='undefined'&&W)awkSync(W)}catch(e){}},1500);   // 로그인·기록 바뀜을 따로 잡지 않고 가끔 맞춘다(15명 비교뿐)
function gachaShow(res,done){
  const top=Math.max(...res.map(r=>r.star)),el=$('gacha'),gv=$('gcv');el.classList.add('on');
  GA={res,top,done,ph:'wait',t:0,i:0,rt:0,flip:top===5&&Math.random()<.5,T:top===5?4.4:top===4?3.3:2.6,g:gv.getContext('2d'),video:false,last:0,
    sw:res.map((r,i)=>({x:res.length===1?.5:.12+.76*i/(res.length-1),d:i*.035+Math.random()*.03}))};
  window.__GA=GA;
  const v=$('gvid');let settled=false;const fail=()=>{if(settled||!GA)return;settled=true;v.style.display='none';try{v.pause()}catch(e){}GA.ph='intro';GA.t=0},
    play=()=>{if(settled||!GA)return;settled=true;GA.video=true;GA.ph='video';v.style.display='block';const p=v.play();if(p&&p.catch)p.catch(()=>{settled=false;fail()})};
  v.style.objectFit='cover';try{v.muted=false;v.volume=1}catch(e){}v.onerror=fail;v.onloadeddata=play;v.onended=()=>{if(GA&&GA.ph==='video')gachaReveal()};v.style.display='none';
  for(const r of res)if(r.star===5)vidPre('char_'+r.id+'.mp4');for(const r of res)if(awkDue(r))vidPre('awake_'+r.id+'.mp4');
  const gn='gacha'+Math.max(3,top)+'.mp4';if(vidMiss(gn))fail();else try{v.src=vidUrl(gn);v.load()}catch(e){fail()}
  setTimeout(()=>{if(!settled)fail()},VWAIT*1000);
  requestAnimationFrame(gachaFrame)}
function gachaReveal(){const v=$('gvid');try{v.pause()}catch(e){}v.style.display='none';GA.ph='reveal';GA.i=0;GA.rt=0;gachaChar()}
/* ★5 등장 대사: 인물이 나오기 전에 어두운 화면에 윤곽과 대사 한 줄이 먼저 나온다. (목소리는 나중에: voice_<id>.mp3 를 옆에 두면 같이 튼다) */
const LINES={maeseolhwa:'매화는 추위 속에서\n가장 붉게 핀답니다.',jong5:'별이 지기 전에\n끝내겠습니다.',wudang5:'서두르지 마세요.\n부드러움이 굳셈을 이깁니다.',shaolin5:'아미타불.\n주먹에도 자비는 있소이다.',
 jeonghye:'다친 곳은 없으신가요?\n제가 곁에 있겠습니다.',kunlun5:'방금 본 건 제 그림자예요.\n진짜는 여기.',cheongseong5:'하하! 바람보다 빠른 검,\n구경할래?',jeomchang5:'한 점만 찌르면 돼.\n해는 하나니까.',
 gongdong5:'막아 봐!\n막는 팔째로 부숴 줄 테니까.',heukryeon:'정파 놈들은 왜 늘\n나를 먼저 건드릴까.',blood5:'피 냄새가 나네.\n…네 거야, 내 거야?',sado5:'어머, 벌써 표적이 됐네?\n도망쳐 봐.',
 ice5:'가까이 오지 마.\n얼어도 난 몰라.',beggar5:'밥 한 끼만 사 줘!\n대신 용 한 마리 보여 줄게.',tang5:'걱정 마.\n아프기 전에 끝나니까.'};
/* ★5 차례: 대사(있으면) → char_<인물 id>.mp4(있으면) → 등장 화면. 대사·영상 모두 누르면 넘어간다. 한 번 뽑기에서 같은 인물은 한 번만 */
function gachaChar(){const A=GA;if(!A||A.i>=A.res.length)return;const r=A.res[A.i];if(r.star<5||A.seen&&A.seen[r.id])return;(A.seen=A.seen||{})[r.id]=1;
  const v=$('gvid');A.vst='load';A.vid=r.id;v.style.display='none';v.onerror=()=>{if(GA===A&&A.vid===r.id){A.vst='none';if(A.ph==='cvideo')gachaVEnd()}};v.onended=()=>{if(GA===A&&A.ph==='cvideo')gachaVEnd()};
  v.onloadeddata=()=>{if(GA===A&&A.vid===r.id&&A.vst==='load'){A.vst='ready';if(A.ph==='cwait')gachaVPlay()}};if(vidMiss('char_'+r.id+'.mp4'))A.vst='none';else try{v.src=vidUrl('char_'+r.id+'.mp4');v.load()}catch(e){A.vst='none'}
  if(LINES[r.id]){A.ph='line';A.lt=0;A.sil=null;try{const a=new Audio('voice_'+r.id+'.mp3');a.play().catch(()=>{});A.voice=a}catch(e){}}
  else{A.ph='cwait';A.lt=0}}
function gachaVPlay(){const A=GA,v=$('gvid');A.ph='cvideo';v.style.display='block';{const bg=ilBg(A.vid);v.style.objectFit=bg?'contain':'cover';try{v.muted=!bg||!(typeof VOL!=='undefined'&&VOL.s>0);v.volume=bg&&typeof VOL!=='undefined'?Math.min(1,VOL.s):1}catch(e){}}   // 새 영상: 세로 그림 그대로(가로 화면에서 잘리지 않게), 소리는 효과음 음량을 따른다
  try{v.currentTime=0}catch(e){}const p=v.play();if(p&&p.catch)p.catch(gachaVEnd)}
function gachaVEnd(){const A=GA,v=$('gvid');if(!A)return;try{v.pause()}catch(e){}v.style.display='none';A.vst='none';A.ph='reveal';A.rt=0}
function gachaLineEnd(){const A=GA;try{A.voice&&A.voice.pause()}catch(e){}if(A.vst==='ready')gachaVPlay();else if(A.vst==='load'){A.ph='cwait';A.lt=0}else{A.vst='none';A.ph='reveal';A.rt=0}}
function gachaTap(){if(RP){if(performance.now()-RP.t>400)rpEnd();return}if(!GA)return;const A=GA;if(A.ph==='intro'||A.ph==='video')gachaReveal();else if(A.ph==='line'){if(A.lt>.3)gachaLineEnd()}else if(A.ph==='cvideo'||A.ph==='cwait')gachaVEnd()
  else if(A.ph==='await'||A.ph==='avideo'){if(A.lt>.3||A.ph==='avideo')awkEnd()}
  else if(A.ph==='reveal'){if(A.rt<.35)return;if(awkDue(A.res[A.i])){awkStart(A.res[A.i]);return}A.i++;A.rt=0;if(A.i>=A.res.length)gachaEnd();else gachaChar()}}
function gachaLine(g,W_,H_,A,r){
  const c=CHARS[r.id],t=A.lt,cx=W_/2,il=ilBg(r.id)?liveIl(r.id):IM['il_'+c.id],txt=LINES[r.id],n=Math.floor(Math.max(0,t-.45)*13),full=txt.replace('\n','').length;
  g.fillStyle='#05060a';g.fillRect(0,0,W_,H_);const rg=g.createRadialGradient(cx,H_*.42,4,cx,H_*.42,W_*.85);rg.addColorStop(0,rgba(c.c,.42*Math.min(1,t/.6)));rg.addColorStop(1,rgba(c.c,0));g.fillStyle=rg;g.fillRect(0,0,W_,H_);
  if(il&&ilBg(c.id)){const z=1.04+.05*Math.min(1,t/2.4),dh=H_*.66*z,dw=dh*il.width/il.height,dx=cx-dw/2,dy=H_*.4-dh/2+6;g.save();g.beginPath();g.rect(dx,dy,dw,dh);g.clip();g.imageSmoothingEnabled=true;g.globalAlpha=Math.min(1,t/.5);g.drawImage(il,dx,dy,dw,dh);g.globalAlpha=1;g.fillStyle='rgba(4,5,10,'+(.9-.25*Math.min(1,t/2.4)).toFixed(2)+')';g.fillRect(dx,dy,dw,dh);g.restore();g.imageSmoothingEnabled=false;g.strokeStyle=rgba(c.c,.55);g.lineWidth=1;g.strokeRect(Math.round(dx)+.5,Math.round(dy)+.5,Math.round(dw),Math.round(dh))}
  else if(il){ // 윤곽: 일러스트를 검게 칠한 그림자 + 문파 색 테두리 빛
    if(!A.sil){const mk=col=>{const oc=document.createElement('canvas');oc.width=256;oc.height=384;const og=oc.getContext('2d');og.drawImage(il,0,0,256,384);og.globalCompositeOperation='source-in';og.fillStyle=col;og.fillRect(0,0,256,384);return oc};A.sil=[mk(c.c),mk('#04050a')]}
    const z=1.04+.05*Math.min(1,t/2.4),dh=H_*.62*z,dw=dh*il.width/il.height,dx=cx-dw/2,dy=H_*.44-dh/2+6;g.imageSmoothingEnabled=true;g.globalAlpha=Math.min(1,t/.5)*.55;
    for(const [ox,oy] of [[-1.5,0],[1.5,0],[0,-1.5]])g.drawImage(A.sil[0],dx+ox,dy+oy,dw,dh);g.globalAlpha=Math.min(1,t/.5);g.drawImage(A.sil[1],dx,dy,dw,dh);g.globalAlpha=1;g.imageSmoothingEnabled=false}
  for(let i=0;i<14;i++){const px=cx+(hash(i,1,6)-.5)*W_,py=((hash(i,2,6)*H_-t*(10+hash(i,3,6)*18))%H_+H_)%H_;g.fillStyle=rgba(c.c,.25+.3*Math.sin(t*2+i));g.fillRect(Math.round(px),Math.round(py),1,2)}
  // 대사: 한 글자씩 찍힌다
  g.fillStyle='rgba(4,5,10,.72)';g.fillRect(0,H_*.7,W_,H_*.17);g.fillStyle=rgba(c.c,.8);g.fillRect(0,Math.round(H_*.7),W_,1);g.fillRect(0,Math.round(H_*.87),W_,1);
  const ls=txt.split('\n');let sz=13;g.font=sz+'px G11';while(sz>9&&Math.max(...ls.map(l=>g.measureText(l).width))>W_-18){sz--;g.font=sz+'px G11'}
  let left=n,y=H_*.7+H_*.085-(ls.length-1)*(sz+5)/2+sz*.35;for(const l of ls){const sh=l.slice(0,Math.max(0,left));left-=l.length;if(sh){g.font=sz+'px G11';g.textAlign='left';const x0=cx-g.measureText(l).width/2;g.lineWidth=3;g.strokeStyle='rgba(4,5,10,.95)';g.strokeText(sh,x0,y);g.fillStyle='#f4efe0';g.fillText(sh,x0,y)}y+=sz+5}
  if(t<.2){g.fillStyle='rgba(255,243,192,'+(1-t/.2)+')';g.fillRect(0,0,W_,H_)}
  if(n>=full+13)gachaLineEnd()}
function gachaEnd(){if(RP){rpEnd();return}if(!GA)return;const d=GA.done,v=$('gvid');try{v.pause();v.removeAttribute('src');v.load()}catch(e){}v.style.display='none';$('gacha').classList.remove('on');GA=null;if(typeof W!=='undefined'&&W)awkSync(W);if(d)d()}
function gachaFrame(ts){
  if(!GA)return;const A=GA,gv=$('gcv'),box=gv.parentNode,w=box.clientWidth,h=box.clientHeight,sc=clamp(Math.round(w/195),2,5),W_=Math.ceil(w/sc),H_=Math.ceil(h/sc);
  if(gv.width!==W_*2||gv.height!==H_*2){gv.width=W_*2;gv.height=H_*2;gv.style.width=W_*sc+'px';gv.style.height=H_*sc+'px'}
  const g=A.g,dt=Math.min(.05,(ts-A.last)/1000||0);A.last=ts;g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
  $('gskip').textContent=A.ph==='reveal'?`건너뛰기 (${Math.min(A.i+1,A.res.length)}/${A.res.length})`:'건너뛰기';
  if(A.ph==='await'){A.lt+=dt;g.fillStyle='#05060a';g.fillRect(0,0,W_,H_);gtxt(g,'각성'+'.'.repeat(1+Math.floor(ts/300)%3),W_/2,H_/2,'#ffe9a0',12);if(A.lt>VWAIT)awkEnd()}
  else if(A.ph==='wait'||A.ph==='video'||A.ph==='cvideo'||A.ph==='avideo'){g.clearRect(0,0,W_,H_);if(A.ph==='wait'){g.fillStyle='#0b1020';g.fillRect(0,0,W_,H_);gtxt(g,'초빙장을 띄운다'+'.'.repeat(1+Math.floor(ts/350)%3),W_/2,H_/2,'#9aa1a8',10,'G9')}}
  else if(A.ph==='line'){A.lt+=dt;gachaLine(g,W_,H_,A,A.res[A.i])}
  else if(A.ph==='cwait'){A.lt+=dt;g.fillStyle='#05060a';g.fillRect(0,0,W_,H_);if(A.vst==='ready')gachaVPlay();else if(A.vst==='none'||A.lt>VWAIT)gachaVEnd()}
  else if(A.ph==='intro'){A.t+=dt;gachaIntro(g,W_,H_,A);if(A.t>=A.T+.25)gachaReveal()}
  else if(A.ph==='reveal'){A.rt+=dt;gachaCard(g,W_,H_,A,A.res[Math.min(A.i,A.res.length-1)])}
  requestAnimationFrame(gachaFrame)}
function gNight(g,W_,H_,t,glow){
  const gr=g.createLinearGradient(0,0,0,H_);gr.addColorStop(0,'#070b18');gr.addColorStop(.6,'#131c34');gr.addColorStop(1,'#1e2a44');g.fillStyle=gr;g.fillRect(0,0,W_,H_);
  for(let i=0;i<70;i++){const x=hash(i,1,7)*W_,y=hash(i,2,7)*H_*.62,a=.35+.65*Math.abs(Math.sin(t*1.5+i));g.fillStyle='rgba(255,255,255,'+a*.8+')';g.fillRect(Math.round(x),Math.round(y),1,1)}
  g.fillStyle='#e8e4c8';g.beginPath();g.arc(W_*.78,H_*.14,11,0,6.2832);g.fill();g.fillStyle='#131c34';g.beginPath();g.arc(W_*.78+5,H_*.14-3,10,0,6.2832);g.fill();
  const hill=(y0,amp,col,sd)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,H_);for(let x=0;x<=W_;x+=6)g.lineTo(x,y0-amp*(.5+.5*Math.sin(x*.045+sd))-amp*.4*Math.sin(x*.11+sd*2));g.lineTo(W_,H_);g.fill()};
  hill(H_*.66,34,'#0e1528',1);hill(H_*.74,22,'#0a101e',4);
  const gy=Math.round(H_*.8);g.fillStyle='#070a12';g.fillRect(0,gy,W_,H_-gy);
  // 산문
  const cx=Math.round(W_/2);g.fillStyle='#05070d';g.fillRect(cx-34,gy-40,6,40);g.fillRect(cx+28,gy-40,6,40);g.fillRect(cx-44,gy-46,88,7);g.fillRect(cx-38,gy-53,76,5);g.fillRect(cx-30,gy-34,60,4);
  if(glow){const rg=g.createRadialGradient(cx,gy,4,cx,gy,W_*.8);rg.addColorStop(0,rgba(glow,.35));rg.addColorStop(1,rgba(glow,0));g.fillStyle=rg;g.fillRect(0,0,W_,H_)}
  return gy}
function gachaIntro(g,W_,H_,A){
  const t=A.t,q=Math.min(1,t/A.T),cx=W_/2,flipAt=.63,col=A.top===5?(A.flip&&q<flipAt?GCOL[4]:GCOL[5]):GCOL[Math.max(3,A.top)];
  let ox=0,oy=0;const land=.8;if(q>land&&q<land+.12){ox=(Math.random()-.5)*(A.top===5?7:A.top===4?4:2);oy=(Math.random()-.5)*(A.top===5?7:3)}
  g.save();g.translate(Math.round(ox),Math.round(oy));const gy=gNight(g,W_,H_,t,q>.25?col:null);
  // 초빙장이 솟는다
  if(q<.27){const k=q/.27,y=gy-10-(gy-H_*.2)*k*k;g.fillStyle='rgba(255,240,200,.25)';g.fillRect(cx-1,y,2,(gy-10-y)*.6);g.fillStyle='#f4e8c0';g.fillRect(cx-3,y-4,6,8);g.fillStyle='#c2643f';g.fillRect(cx-2,y-2,4,1)}
  else{const k=Math.min(1,(q-.27)/.16),sy=H_*.2;g.strokeStyle=rgba(col,1-k);g.lineWidth=2;g.beginPath();g.arc(cx,sy,6+k*46,0,6.2832);g.stroke();g.fillStyle=rgba(col,.5*(1-k));g.beginPath();g.arc(cx,sy,10+k*20,0,6.2832);g.fill()}
  // 검이 내려와 꽂힌다
  if(q>.42)for(const s of A.sw){const k=clamp((q-.42-s.d)/(land-.42-.1),0,1),x=Math.round(W_*s.x+(cx-W_*s.x)*(1-k)*.5),y=H_*.2+(gy-4-H_*.2)*k*k;if(k<=0)continue;
    g.strokeStyle=rgba(col,.55);g.lineWidth=3;g.beginPath();g.moveTo(x,y-46*(1-k*.4));g.lineTo(x,y);g.stroke();g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();g.moveTo(x,y-30);g.lineTo(x,y);g.stroke();
    g.fillStyle='#e8ecf4';g.fillRect(x-1,y-16,2,16);g.fillStyle=col;g.fillRect(x-3,y-18,6,2);g.fillStyle='#3a2a20';g.fillRect(x-1,y-23,2,5);
    if(k>=1){const b=clamp((q-land)/.2,0,1);g.fillStyle=rgba(col,.5*(1-b));g.beginPath();g.ellipse(x,gy,8+b*26,3+b*7,0,0,6.2832);g.fill()}}
  if(A.flip&&q>flipAt&&q<flipAt+.1){g.fillStyle='rgba(255,236,150,'+(1-(q-flipAt)/.1)*.75+')';g.fillRect(0,0,W_,H_)}
  if(q>land){const b=(q-land)/(1-land);g.fillStyle=rgba(A.top>=5?'#fff3c0':col,Math.min(1,b*1.3)*(A.top>=5?1:.8));g.fillRect(-10,-10,W_+20,H_+20)}
  g.restore();if(t>A.T){g.fillStyle='#fff';g.globalAlpha=Math.max(0,1-(t-A.T)/.25);g.fillRect(0,0,W_,H_);g.globalAlpha=1}}
function gtxt(g,s,x,y,c,size,font){g.font=size+'px '+(font||'G11');g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(8,8,14,.9)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)}
function gachaCard(g,W_,H_,A,r){if(!r._snd){r._snd=1;if(typeof sfx==='function')sfx('star',r.star)}
  const c=CHARS[r.id],t=A.rt,col=GCOL[Math.max(3,r.star)],cx=W_/2,tall=H_>=260,cardH=IM['il_'+c.id]&&ilBg(c.id)?(tall?Math.min(H_*.66,(W_-22)*1.5,H_-146):H_*.66):0,cy=Math.round(cardH&&tall?Math.max(H_*.4,32+cardH-66):H_*.4);   // 배경째 그림(카드): 화면 위로 잘리지 않게 카드 높이와 자리를 화면에 맞춘다(12/15 아이폰에서 윗부분이 잘림)
  g.fillStyle='#0a0c14';g.fillRect(0,0,W_,H_);const rg=g.createRadialGradient(cx,cy,6,cx,cy,W_*.9);rg.addColorStop(0,rgba(col,.55));rg.addColorStop(.5,rgba(c.c,.18));rg.addColorStop(1,'rgba(10,12,20,0)');g.fillStyle=rg;g.fillRect(0,0,W_,H_);
  if(r.star>=4){g.save();g.translate(cx,cy);g.rotate(t*.35);const n=r.star===5?14:8;for(let i=0;i<n;i++){g.rotate(6.2832/n);g.fillStyle=rgba(col,r.star===5?.16:.09);g.beginPath();g.moveTo(0,0);g.lineTo(-10,-W_*1.3);g.lineTo(10,-W_*1.3);g.fill()}g.restore()}
  // 꽂힌 검과 인물
  const k=Math.min(1,t/.35),il=ilBg(c.id)?liveIl(c.id):IM['il_'+c.id],im=il?null:IM[c.art],card=il&&ilBg(c.id);if(!card){g.fillStyle=rgba(col,.35);g.beginPath();g.ellipse(cx,cy+62,il?70:46,il?12:9,0,0,6.2832);g.fill()}
  if(il){ // 큰 일러스트: 다가오며 숨 쉬듯 움직이고, 빛이 한 번 훑고 지나가며, 문파 색 기운이 날린다
    const z=(1.1-.1*Math.min(1,t/.9))*(1+.008*Math.sin(t*2.2)),dh=(card?cardH/1.1:H_*.56)*z,dw=dh*il.width/il.height,dx=cx-dw/2,dy=cy+66-dh+Math.sin(t*2.2)*1.5+(1-k)*16;
    g.globalAlpha=k;g.imageSmoothingEnabled=true;if(card){g.fillStyle=rgba(col,.5);g.fillRect(dx-3,dy-3,dw+6,dh+6);g.fillStyle='#0a0c14';g.fillRect(dx-1.5,dy-1.5,dw+3,dh+3)}g.drawImage(il,dx,dy,dw,dh);
    if(t>.3&&t<1.2){const q=(t-.3)/.9;A.oc=A.oc||document.createElement('canvas');const oc=A.oc;oc.width=256;oc.height=384;const og=oc.getContext('2d');og.clearRect(0,0,256,384);og.drawImage(il,0,0,256,384);og.globalCompositeOperation='source-atop';
      const lg=og.createLinearGradient(-120+q*500,0,-40+q*500,120);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(.5,'rgba(255,255,255,.75)');lg.addColorStop(1,'rgba(255,255,255,0)');og.fillStyle=lg;og.fillRect(0,0,256,384);g.globalAlpha=.8;g.drawImage(oc,dx,dy,dw,dh)}
    g.globalAlpha=1;g.imageSmoothingEnabled=false;
    for(let i=0;i<16;i++){const px=cx+(hash(i,1,5)-.5)*W_*1.1+Math.sin(t*1.3+i)*8,py=((hash(i,2,5)*H_*.8-t*(18+hash(i,3,5)*30))%(H_*.8)+H_*.8)%(H_*.8)+H_*.05;g.fillStyle=rgba(i%3?c.c:col,.5+.4*Math.sin(t*3+i));g.fillRect(Math.round(px),Math.round(py),2,2)}}
  if(im){const fw=im.width/3,fh=im.height/4,S=2.6,dw=fw*S,dh=fh*S;g.globalAlpha=k;g.drawImage(k<.5?white(c.art):im,fw,0,fw,fh,Math.round(cx-dw/2),Math.round(cy+62-dh+(1-k)*14),dw,dh);g.globalAlpha=1}
  for(let i=0;i<r.star;i++){const st=.3+i*.09;if(t<st)break;const z=Math.max(1,1.8-(t-st)*6),x=cx+(i-(r.star-1)/2)*17;gtxt(g,'★',x,cy+86,col,Math.round(13*z))}
  if(t>.45)gtxt(g,c.n,cx,cy+108,'#fff',17);
  if(t>.6)gtxt(g,c.sect+' · '+ELEM[c.elem].n,cx,cy+123,ELEM[c.elem].c,10,'G9');
  if(t>.75)gtxt(g,r.res==='new'?'새로 얻었다':r.res==='awake'?'각성 — 돌파가 다 찼다':r.res==='brk'?'한계돌파'+(r.brk?' '+r.brk+'단계':''):r.res==='shard'?'선택권 조각 +1':r.res==='tix'?'초빙패 +1 · 깨달음 +'+GACHA.insight[r.star]:'깨달음 +'+GACHA.insight[r.star],cx,cy+139,r.res==='new'?'#9fe89a':r.res==='awake'?'#ffe45a':'#d8d2c0',10,'G9');
  if(r.star===5&&t>.9){g.globalAlpha=Math.min(1,(t-.9)*3);gtxt(g,'「'+c.ult.n+'」',cx,cardH?cy+66-cardH/1.1-9:il?cy+66-H_*.56-10:cy-74,'#ffe45a',13);g.globalAlpha=1}
  if(t<.25){g.fillStyle='rgba(255,255,255,'+(1-t/.25)*(r.star===5?1:.6)+')';g.fillRect(0,0,W_,H_)}
  if(t>1.1&&Math.floor(t*2)%2===0)gtxt(g,A.i<A.res.length-1?'눌러서 다음':'눌러서 닫기',cx,H_-26,'#9aa1a8',9,'G9')}
