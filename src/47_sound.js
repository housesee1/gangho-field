/* ───────── 소리 (전부 코드로 합성 — 녹음 파일 없음) ─────────
   효과음: 잡음과 파형으로 그때그때 만든다. 배경음악: 오음계 선율을 뜯는 줄 소리(가야금·고쟁 느낌)·피리·북으로 차례대로 울린다(마을·들판·싸움·우두머리).
   음량은 배경음악·효과음 따로(gf_vol). 브라우저 규칙 때문에 화면을 처음 누른 뒤에야 소리가 난다. 화면을 떠나면 멈춘다. */
let AC=null,gS=null,gB=null,gM=null,noiseBuf=null,VOL={b:.5,s:.7},sLast={},anal=null;
function sndInit(){if(AC)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();gM=AC.createDynamicsCompressor();gM.threshold.value=-14;gM.ratio.value=6;gM.connect(AC.destination);
  gS=AC.createGain();gB=AC.createGain();gS.connect(gM);gB.connect(gM);anal=AC.createAnalyser();gM.connect(anal);
  const n=AC.sampleRate,b=AC.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;noiseBuf=b;setVol();bgmStart()}
function setVol(k,v){if(k){VOL[k]=Math.max(0,Math.min(1,v));try{localStorage.setItem('gf_vol',JSON.stringify(VOL))}catch(e){}}if(gS){gS.gain.value=VOL.s*VOL.s*.9;gB.gain.value=VOL.b*VOL.b*1.6}
  for(const k2 of ['b','s']){const e=document.getElementById('vol_'+k2);if(e&&document.activeElement!==e)e.value=Math.round(VOL[k2]*100);const t=document.getElementById('volT_'+k2);if(t)t.textContent=VOL[k2]?Math.round(VOL[k2]*100):'끔'}}
/* 한 음: 파형 type, 주파수 f0→f1, 길이 d, 세기 v */
function tone(type,f0,f1,d,v,t0,dest,att){const t=(t0||AC.currentTime),o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(att||.005));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||gS);o.start(t);o.stop(t+d+.02)}
/* 잡음: 필터 종류 ft, 주파수 f0→f1, Q */
function noise(ft,f0,f1,q,d,v,t0,dest,att){const t=(t0||AC.currentTime),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;s.loop=true;f.type=ft;f.Q.value=q||1;f.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)f.frequency.exponentialRampToValueAtTime(f1,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(att||.004));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(dest||gS);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const ok1=(k,gap)=>{if(!AC||AC.state!=='running'||VOL.s<=0)return false;const n=AC.currentTime;if(n-(sLast[k]||0)<gap)return false;sLast[k]=n;return true};
const PENT=[293.66,349.23,392,440,523.25,587.33,698.46,784,880,1046.5];   // 레 파 솔 라 도 — 우조 느낌의 오음계
function gong(v,t0){const t=t0||AC.currentTime;for(const [f,a,d] of [[98,1,1.8],[147.5,.6,1.5],[196.6,.5,1.3],[262,.35,1.1],[331,.25,.9],[415,.18,.7]])tone('sine',f,f*.985,d,v*a,t);noise('bandpass',900,300,1.2,.5,v*.5,t)}
const SFX={
  swing(){if(ok1('sw',.05))noise('bandpass',900+Math.random()*400,3200,1.4,.11,.6)},
  hit(e){if(!ok1('hit',.035))return;const cr=e&&e.crit;noise('lowpass',cr?3800:2400,500,.7,cr?.13:.08,cr?.55:.34);tone('sine',cr?190:150,60,cr?.14:.09,cr?.6:.4);if(cr){tone('triangle',1900,1300,.18,.16);tone('square',2850,2400,.07,.05)}},
  cut(){if(ok1('cut',.05)){noise('highpass',2600,6000,.8,.07,.2);tone('triangle',1400+Math.random()*500,800,.08,.08)}},
  phit(){if(ok1('ph',.1)){tone('sawtooth',130,60,.2,.38);noise('lowpass',900,200,.7,.18,.4)}},
  dodge(){if(ok1('dg',.1))noise('highpass',700,3600,.6,.16,.2)},
  just(){if(ok1('js',.2)){tone('sine',1318.5,1318.5,.5,.26);tone('sine',1975.5,1975.5,.4,.14,AC.currentTime+.05)}},
  skill(){if(ok1('sk',.12)){noise('bandpass',500,4200,1,.3,.3);tone('triangle',392,784,.26,.2);tone('sine',784,1568,.2,.08,AC.currentTime+.08)}},
  ult(){if(!ok1('ult',.4))return;const t=AC.currentTime;tone('sine',95,38,.9,.75,t);noise('lowpass',200,2600,.8,.55,.4,t,null,.3);noise('bandpass',3000,600,.9,.8,.3,t+.5);[0,2,4,5,7,9].forEach((n,i)=>tone('triangle',PENT[n],PENT[n],.5,.16,t+.06*i));gong(.22,t+.05)},
  joint(){if(!ok1('jt',.6))return;const t=AC.currentTime;gong(.5,t);tone('sine',70,30,1.4,.8,t+.1);noise('lowpass',160,3600,.8,.9,.45,t,null,.6);[0,2,4,5,7,9,7,9].forEach((n,i)=>tone('triangle',PENT[n]*(i>5?2:1),0,.6,.16,t+.9+.07*i))},
  die(e){if(!ok1('die',.05))return;if(e&&e.boss){const t=AC.currentTime;gong(.45,t);tone('sine',120,30,1.2,.7,t);noise('lowpass',3000,150,.7,1.1,.5,t)}else{noise('lowpass',1800,220,.7,.2,.3);tone('sine',220,70,.18,.25)}},
  swap(){if(ok1('swp',.15)){tone('triangle',523.25,523.25,.1,.2);tone('triangle',784,784,.16,.2,AC.currentTime+.07);noise('highpass',1500,5000,.7,.12,.12)}},
  ui(){if(ok1('ui',.04))tone('triangle',880,660,.05,.12)},
  open(){if(ok1('op',.3)){tone('triangle',392,392,.25,.2);tone('triangle',587.33,587.33,.35,.2,AC.currentTime+.12)}},
  wave(){if(ok1('wv',.3)){tone('sine',110,110,.3,.4);noise('lowpass',400,120,.8,.3,.3)}},
  loot(){if(!ok1('lt',.3))return;const t=AC.currentTime;[4,5,7,9].forEach((n,i)=>tone('triangle',PENT[n],0,.35,.18,t+.07*i))},
  over(){if(!ok1('ov',1))return;const t=AC.currentTime;[5,4,2,0].forEach((n,i)=>tone('triangle',PENT[n]/2,0,.7,.25,t+.22*i))},
  tip(){if(ok1('tp',.3)){tone('sine',1046.5,1046.5,.18,.1);tone('sine',1568,1568,.25,.08,AC.currentTime+.08)}},
  star(n){if(!ok1('st'+n,.2))return;const t=AC.currentTime;if(n>=5){gong(.5,t);[0,2,4,5,7,9,7,9].forEach((k,i)=>tone('triangle',PENT[k]*(i>5?2:1),0,.7,.2,t+.25+.08*i))}else if(n===4){[2,4,7].forEach((k,i)=>tone('triangle',PENT[k],0,.5,.2,t+.09*i))}else tone('triangle',PENT[2],0,.3,.16,t)}};
function sfx(k,e){if(!AC||!SFX[k])return;try{SFX[k](e)}catch(er){}}
function sfxEvent(e){const k=e.k;if(k==='hit'){if(!e.small)sfx('hit',e)}else if(k==='phit')sfx('phit');else if(k==='swing')sfx('swing');else if(k==='cut')sfx('cut');else if(k==='just')sfx('just');else if(k==='die')sfx('die',e);
  else if(k==='swap')sfx('swap');else if(k==='ultfx')sfx('ult');else if(k==='skfx')sfx('skill');else if(k==='joint')sfx('joint');else if(k==='open')sfx('open');else if(k==='wave')sfx('wave');else if(k==='result')sfx('loot');else if(k==='over')sfx('over');else if(k==='dust')sfx('dodge');else if(k==='geuk'){if(AC&&ok1('gk',.3)){gong(.55);tone('sine',60,28,1,.8);noise('lowpass',4000,200,.7,.8,.5)}}}
/* ── 배경음악: 16분음표 칸을 미리 짜 두고 조금 앞서 예약해 울린다 ── */
const pluck=(f,t,v,dest)=>{const o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),lp=AC.createBiquadFilter();o.type='sawtooth';o2.type='triangle';o.frequency.value=f;o2.frequency.value=f*2.003;lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(9000,f*7),t);lp.frequency.exponentialRampToValueAtTime(Math.max(300,f*1.3),t+.5);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(v*.35,t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+1.1);o.connect(lp);o2.connect(lp);lp.connect(g);g.connect(dest);o.start(t);o2.start(t);o.stop(t+1.15);o2.stop(t+1.15)};
const flute=(f,t,d,v,dest)=>{const o=AC.createOscillator(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();o.type='sine';o.frequency.value=f;l.frequency.value=5.2;lg.gain.value=f*.006;l.connect(lg);lg.connect(o.frequency);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.09);g.gain.setValueAtTime(v,t+d*.7);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest);o.start(t);l.start(t);o.stop(t+d+.02);l.stop(t+d+.02);noise('bandpass',f*2,f*2,6,d*.5,v*.12,t,dest,.05)};
const drum=(t,v,hi)=>{if(hi){noise('highpass',5000,7000,.7,.05,v*.5,t,gB)}else{tone('sine',150,48,.22,v,t,gB);noise('lowpass',500,120,.7,.12,v*.5,t,gB)}};
/* 분위기마다: bpm · 줄(뜯는 소리) 칸 · 피리 [칸, 음, 길이(칸)] · 북 칸. 숫자는 오음계 자리(-1 쉼), 한 바퀴 64칸 */
const R=-1,MOODS={
  town:{bpm:76,pl:[0,R,4,R,2,R,4,R,5,R,4,R,2,R,R,R, 0,R,4,R,5,R,7,R,5,R,4,R,2,R,R,R, 2,R,5,R,4,R,5,R,7,R,5,R,4,R,R,R, 0,R,2,R,4,R,2,R,0,R,R,R,0,R,R,R],fl:[[0,7,6],[8,5,6],[16,9,10],[32,7,6],[40,9,6],[48,5,12]],dr:[],bass:[0,0,2,0]},
  field:{bpm:92,pl:[0,R,2,4,R,2,5,R,4,R,2,R,0,R,2,R, 4,R,5,7,R,5,4,R,2,R,4,R,5,R,R,R, 7,R,5,4,R,5,7,R,9,R,7,R,5,R,4,R, 2,R,4,5,R,4,2,R,0,R,R,R,0,R,R,R],fl:[[0,9,8],[12,7,4],[16,5,12],[32,9,6],[40,7,6],[48,9,4],[52,7,10]],dr:[0,16,32,48],bass:[0,2,0,0]},
  battle:{bpm:132,pl:[0,0,4,0,5,0,4,0,2,2,4,2,5,2,4,2, 0,0,4,0,7,0,5,0,4,4,5,4,7,4,5,4, 5,5,7,5,9,5,7,5,4,4,5,4,7,4,5,4, 2,2,4,2,5,2,4,2,0,R,0,R,0,0,R,R],fl:[[0,9,6],[8,7,6],[16,9,4],[20,7,4],[24,5,8],[32,9,8],[40,7,8],[48,5,6],[56,4,6]],dr:[0,6,8,14,16,22,24,30,32,38,40,46,48,52,56,58,60,62],hat:1,bass:[0,0,2,0]},
  boss:{bpm:148,pl:[0,0,0,4,0,0,5,0,0,0,4,0,7,0,5,4, 2,2,2,5,2,2,7,2,2,2,5,2,9,2,7,5, 0,0,0,4,0,0,5,0,7,7,9,7,5,5,7,5, 4,4,5,4,2,2,4,2,0,0,R,0,0,R,0,0],fl:[[0,9,4],[4,7,4],[8,9,8],[16,7,4],[20,5,4],[24,7,8],[32,9,4],[36,7,4],[40,9,6],[48,5,4],[52,4,4],[56,2,8]],dr:[0,4,6,8,12,14,16,20,22,24,28,30,32,36,38,40,44,46,48,50,52,54,56,58,60,62],hat:1,bass:[0,2,0,2]}};
let bgMood='town',bgStep=0,bgNext=0,bgTimer=null,bgCur=null;
function bgmStart(){if(bgTimer||!AC)return;bgNext=AC.currentTime+.1;bgTimer=setInterval(bgmTick,90)}
function bgmTick(){if(!AC||AC.state!=='running')return;if(VOL.b<=0){bgNext=AC.currentTime+.1;return}if(bgNext<AC.currentTime-.3)bgNext=AC.currentTime+.05;
  while(bgNext<AC.currentTime+.3){if(!bgCur||(bgStep%16===0&&MOODS[bgMood]!==bgCur)){bgCur=MOODS[bgMood]||MOODS.town;bgStep=0}   // 분위기는 마디가 바뀔 때 갈아탄다
    const M=bgCur,sd=60/M.bpm/4,i=bgStep%64,t=bgNext,low=M===MOODS.battle||M===MOODS.boss;
    const n=M.pl[i];if(n>=0)pluck(PENT[n]/(low?2:1),t,low?.2:.24,gB);
    for(const f of M.fl)if(f[0]===i)flute(PENT[f[1]]*(low?1:1),t,f[2]*sd,low?.1:.12,gB);
    if(i%16===0){const b=PENT[M.bass[(i/16)|0]]/4;tone('sine',b,b,sd*15,.22,t,gB,.2);tone('triangle',b*1.5,b*1.5,sd*15,.05,t,gB,.3)}
    if(M.dr.includes(i))drum(t,low?.5:.28);if(M.hat&&i%2===1)drum(t,.12,1);
    bgNext+=sd;bgStep++}}
function bgmMood(W){if(!W)return;const m=W.over?'town':W.foes.some(f=>f.e.boss&&!f.dead)?'boss':W.map.room?'battle':W.foes.some(f=>!f.dead&&f.aggro)?'battle':canRest(W)||canInn(W)||canSmith(W)?'town':'field';bgMood=m}
function sndBoot(){try{const v=JSON.parse(localStorage.getItem('gf_vol'));if(v&&typeof v.b==='number'){VOL.b=v.b;VOL.s=v.s}}catch(e){}setVol();
  const wake=()=>{sndInit();if(AC&&AC.state==='suspended')AC.resume()};document.addEventListener('pointerdown',wake,true);document.addEventListener('keydown',wake,true);
  document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});
  for(const k of ['b','s']){const e=document.getElementById('vol_'+k);if(e)e.addEventListener('input',()=>{setVol(k,e.value/100);if(k==='s')sfx('hit',{})})}
  document.addEventListener('click',ev=>{const t=ev.target;if(t&&t.closest&&t.closest('button')&&!t.closest('#pad'))sfx('ui')},true);setInterval(()=>bgmMood(window.__W),400)}
