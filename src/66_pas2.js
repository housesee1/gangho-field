/* ───────── 지니는 비급 35종 더 — 숫자 말고 무언가 일어나는 것 (12/19) ─────────
   사용자: "비급은 거의 안 늘리고 무공만 늘린 거야?" → "그래 그렇게 해(35종쯤·일부 해금), 꼭 스탯 강화가 아니어도 좋잖아".
   효과 키는 모두 x_로 시작하고 아래 훅(rgHit·rgKill·rgHurt·rgCast·rgClear·rgEnter·매 프레임·회피·새 무공 동작)에서 읽는다.
   해금은 64_arts의 rgUnlockX 키(f4·w1·e30·gk·k1000)를 같이 쓴다 */
Object.assign(RG_PAS,{
  /* 칠 때 */
  p_sipgyeok:{n:'십격뇌',tier:2,tags:['뇌'],d:'평타 열 번째마다 번개가 적 셋을 잇는다',m:{x_sipgyeok:1.3}},
  p_geompung:{n:'검풍결',tier:2,tags:['검'],d:'치명타가 나면 그 적에게 검기 한 줄이 따라 날아간다',m:{x_geompung:.9}},
  p_dokyeon:{n:'독연결',tier:1,tags:['독'],d:'중독된 적을 치면 곁의 적에게 독이 옮는다',m:{x_dokyeon:1}},
  p_hyeolheun:{n:'혈흔',tier:2,tags:['혈'],d:'출혈 중인 적을 치면 발밑에 피 웅덩이가 고인다(밟은 적이 출혈)',m:{x_hyeolheun:1}},
  p_hangi:{n:'한기 축적',tier:2,tags:['빙'],d:'같은 적을 다섯 번 치면 그 적이 언다',m:{x_hangi:1}},
  p_yeonhwan:{n:'연환격',tier:1,tags:['검'],d:'한 적을 1초 안에 세 번 치면 칼빛이 한 번 더 벤다',m:{x_yeonhwan:.9}},
  p_haengun:{n:'행운의 동전',tier:1,junk:1,tags:[],d:'친 순간 1% 확률로 피해가 열 배',m:{x_haengun:1}},
  /* 쓰러뜨릴 때 */
  p_honbaek:{n:'혼백 흡수',tier:1,tags:['기공'],d:'쓰러진 적의 넋이 날아와 체력을 조금 채운다',m:{x_honbaek:.012}},
  p_wonhan:{n:'원한의 침',tier:2,tags:['암기'],d:'쓰러진 적이 사방으로 침 여섯 발을 뿌린다',m:{x_wonhan:.6}},
  p_yeonsal:{n:'연살',tier:2,tags:['신법'],d:'1.5초 안에 잇달아 쓰러뜨리면 쌓여 그동안 빨라진다(최대 5)',m:{x_yeonsal:1}},
  p_doduk:{n:'좀도둑',tier:1,tags:['암기'],d:'쓰러뜨릴 때 10% 확률로 은자 주머니가 떨어진다',m:{x_doduk:1}},
  p_jeongye:{n:'사냥꾼의 긍지',tier:2,tags:['기공'],d:'정예를 쓰러뜨리면 내공이 가득 찬다',m:{x_jeongye:1}},
  p_mangja:{n:'망자의 검',tier:3,lock:'k1000',tags:['검'],d:'쓰러뜨릴 때마다 넋의 검 하나가 4초 동안 몸 둘레를 돈다(셋까지)',m:{x_mangja:.8}},
  /* 피할 때 */
  p_janhyang:{n:'잔향',tier:2,tags:['신법'],d:'회피한 자리에 잔상이 남았다가 0.6초 뒤 터진다',m:{x_janhyang:1.6}},
  p_bangyeok:{n:'역습',tier:2,tags:['신법'],d:'간발로 피하면 1.5초 안의 다음 평타가 세 배로 아프고 적을 굳힌다',m:{x_bangyeok:1}},
  p_tanheup:{n:'흡탄공',tier:3,lock:'e30',tags:['기공'],d:'회피하며 스친 적의 탄을 빨아들여 하나에 내공 +2',m:{x_tanheup:2}},
  /* 맞을 때 */
  p_pidaega:{n:'피의 대가',tier:2,tags:['혈'],d:'맞으면 사방으로 피의 침 여덟 발이 터진다(1초에 한 번)',m:{x_pidaega:.7}},
  p_bulgul:{n:'불굴',tier:3,lock:'w1',tags:['기공'],d:'방마다 처음으로 체력이 30% 아래가 되면 2초 무적과 체력 15%',m:{x_bulgul:.15}},
  p_jindong:{n:'진각',tier:1,tags:['장'],d:'맞으면 둘레 적을 밀쳐 낸다(3초에 한 번)',m:{x_jindong:1}},
  /* 무공을 쓸 때 */
  p_yeoun:{n:'검의 여운',tier:2,tags:['검'],d:'무공을 쓰면 다음 평타 세 번이 검기 한 줄씩 더 날린다',m:{x_yeoun:.7}},
  p_meari:{n:'메아리',tier:3,lock:'gk',tags:['음공'],d:'무공이 25% 확률로 0.5초 뒤 한 번 더 나간다(절반 세기)',m:{x_meari:.25}},
  p_sunhwan:{n:'내공 순환',tier:1,tags:['기공'],d:'무공을 쓰면 둘레의 적 탄이 지워진다',m:{x_sunhwan:60}},
  p_yeonmu:{n:'연무',tier:2,tags:['기공'],d:'같은 무공을 잇달아 쓰면 두 번째는 내공이 절반',m:{x_yeonmu:.5}},
  /* 새 무공 동작과 엮인다 */
  p_geomjin:{n:'검진 확장',tier:2,lock:'f4',tags:['검'],d:'몸 둘레를 도는 검 무공이 두 자루 더, 1.5초 더',m:{x_orbN:2,x_orbT:1.5}},
  p_haneul:{n:'하늘의 노여움',tier:2,lock:'f4',tags:['뇌'],d:'하늘에서 떨어지는 무공이 세 개 더 떨어진다',m:{x_rainN:3}},
  p_beongae:{n:'번개 가지',tier:1,tags:['뇌'],d:'적을 잇는 번개가 세 번 더 뛴다',m:{x_chainN:3}},
  p_nakin:{n:'낙인 확산',tier:2,lock:'e30',tags:['혈'],d:'낙인 폭발 범위 +60%, 소용돌이 무공은 3초 더 오래 세게 끌어당긴다',m:{x_brandR:.6,x_vortT:3}},
  p_gwihwan:{n:'귀환검',tier:1,tags:['암기'],d:'쫓아가거나 되돌아오는 탄 무공이 두 발 더 나간다',m:{x_shotXN:2}},
  /* 방·은자 */
  p_mugyeol:{n:'무결',tier:2,lock:'w1',tags:['신법'],d:'한 대도 안 맞고 방을 깨면 은자 +20 · 내공 가득',m:{x_mugyeol:20}},
  p_noreum:{n:'노름꾼',tier:1,tags:[],d:'방을 깰 때마다 반반: 은자 +25 아니면 -10',m:{x_noreum:1}},
  p_gisup:{n:'기습',tier:2,tags:['신법'],d:'싸움 방에 들어서면 적이 모두 1.5초 굳는다',m:{x_gisup:1.5}},
  p_yeomju:{n:'낡은 염주',tier:1,junk:1,tags:['기공'],d:'방을 깰 때 내공 +1',m:{x_yeomju:1}},
  p_jipsik:{n:'집념',tier:2,tags:[],d:'우두머리를 칠 때마다 쌓여 우두머리가 체력 절반이 되면 크게 터진다',m:{x_jipsik:1}},
  /* 양날 */
  two_gwangpok:{n:'광폭',tier:2,two:1,tags:['혈'],d:'쓰러뜨릴 때마다 3초 동안 공격 속도 +40% · <b style="color:#ff7a5a">그동안 받는 피해 +30%</b>',m:{x_gwangpok:1}},
  two_hwasin:{n:'화신',tier:2,two:1,tags:['장'],d:'두 걸음마다 발자국 불길이 남는다 · <b style="color:#ff7a5a">불길이 나도 1초마다 조금 태운다</b>',m:{x_hwasin:1}}});
if(typeof ARTX_LOCK!=='undefined'){}
/* ── 훅 ── */
const xm=W=>W&&W.run&&W.run.rogue&&W.run.mod||null;
{const h0=rgHit;rgHit=function(W,M,f,o,src,dmg,crit){h0.apply(this,arguments);if(o.echo||o.rg||!M.rg)return;const R=M.rg,m=R.mod,mi=o.mi==null?W.act:o.mi,e={mi,src:'art',echo:1,rg:1},p=W.pl;
  if(src==='atk'&&m.x_sipgyeok&&(R.xs10=(R.xs10||0)+1)>=10){R.xs10=0;PRIM.chain(W,M,{n:3,mul:m.x_sipgyeok,stun:.2,col:'#ffe45a'},'art')}
  if(crit&&m.x_geompung&&!(R.xgp>W.t)){R.xgp=W.t+.2;pShot(W,{spd:300,rng:170,r:9,mul:m.x_geompung,pierce:2},Math.atan2(f.y-6-p.y,f.x-p.x),mi,'art')}
  if(m.x_dokyeon&&f.psnT>0&&!(f.xdy>W.t)){f.xdy=W.t+.4;let g=null,bd=64;for(const q of W.foes){if(q.dead||q===f||q.st==='spawn'||q.psnT>0)continue;const d=hyp(q.x-f.x,q.y-f.y);if(d<bd){bd=d;g=q}}
    if(g){g.psnD=f.psnD;g.psnT=Math.max(g.psnT,3);W.ev.push({k:'line',x:f.x,y:f.y-6,x2:g.x,y2:g.y-6,c:'#8fe36a',w:2})}}
  if(m.x_hyeolheun&&f.bldT>0&&!(R.xhh>W.t)){R.xhh=W.t+1;W.zones.push({x:f.x,y:f.y+4,r:22,T:3,t:0,tick:0,mi,o:{mul:.2,bleed:.3},col:'#c02a3a',src:'art',fxo:1})}
  if(m.x_hangi){if(f.xhgT!==f.xhg0)f.xhgN=0;f.xhgN=(f.xhgN||0)+1;f.xhg0=f.xhgT=W.t;if(f.xhgN>=5){f.xhgN=0;f.frzT=Math.max(f.frzT,f.e.boss?.25:.8);W.ev.push({k:'ring',x:f.x,y:f.y,r:18,c:'#aee6ff',t:.3});W.ev.push({k:'text',x:f.x,y:f.y-f.e.r-16,s:'빙결',c:'#aee6ff',small:1})}}
  if(m.x_yeonhwan){if(f.xyhM!==M||W.t-(f.xyhT||-9)>1)f.xyhN=0;f.xyhM=M;f.xyhT=W.t;f.xyhN=(f.xyhN||0)+1;if(f.xyhN>=3){f.xyhN=0;W.ev.push({k:'cut',x:f.x,y:f.y-6,a:W.rng()*6.28,c:M.c.c});hurtFoe(W,f,m.x_yeonhwan,e)}}
  if(m.x_haengun&&W.rng()<.01){W.ev.push({k:'text',x:f.x,y:f.y-f.e.r-22,s:'대박!',c:'#ffd24a',big:1});hurtFoe(W,f,Math.max(1,(o.mul||1))*9,e)}
  if(src==='atk'&&R.xyeoun>0){R.xyeoun--;pShot(W,{spd:280,rng:150,r:9,mul:m.x_yeoun||.7,pierce:2},Math.atan2(f.y-6-p.y,f.x-p.x),mi,'art')}
  if(src==='atk'&&R.xbgT>W.t){R.xbgT=0;f.stunT=Math.max(f.stunT,f.e.boss?.3:1);W.ev.push({k:'text',x:f.x,y:f.y-f.e.r-18,s:'역습!',c:'#ffe08a',big:1})}
  if(m.x_jipsik&&f.e.boss&&!f.xjsDone){f.xjs=(f.xjs||0)+1;if(f.hp<f.max*.5){f.xjsDone=1;const n=f.xjs;W.ev.push({k:'ring',x:f.x,y:f.y,r:50,c:'#ffd24a',t:.4,fill:1});W.ev.push({k:'text',x:f.x,y:f.y-50,s:'집념 '+n,c:'#ffd24a',big:1});W.ev.push({k:'shake',v:6});hurtFoe(W,f,Math.min(40,.25*n),e)}}}}
{const m0=rgMul;rgMul=function(W,M,f,o,src){let k=m0.apply(this,arguments);const R=M.rg;if(src==='atk'&&R&&R.xbgT>W.t)k*=3;return k}}
{const k0=rgKill;rgKill=function(W,f,M){const fresh=!f.rgK;k0.apply(this,arguments);if(!fresh||!W.run||!W.run.rogue)return;const R=W.run,m=R.mod,p=W.pl,mi=W.act,e={mi,src:'art',echo:1,rg:1},A=W.party[W.act];
  if(m.x_honbaek&&A){W.ev.push({k:'line',x:f.x,y:f.y-6,x2:p.x,y2:p.y-8,c:'#c8f0ff',w:1});healM(W,A,A.max*m.x_honbaek,true)}
  if(m.x_wonhan){const x=f.x,y=f.y,o0=W.rng()*6.28;W.later.push({t:.08,f:()=>{if(W.over)return;for(let i=0;i<6;i++){const a=o0+i*1.047;W.shots.push({side:'p',x,y:y-5,vx:Math.cos(a)*240,vy:Math.sin(a)*240,r:5,life:.5,T:.5,mul:m.x_wonhan,pierce:0,kb:2,fx:'needle',src:'art',echo:1,rg:1,mi,hit:[],a})}}})}
  if(m.x_yeonsal&&A){R.xysN=W.t-(R.xysT||-9)<1.5?Math.min(5,(R.xysN||0)+1):1;R.xysT=W.t;if(R.xysN>=2){A.bHaste=Math.max(A.bHasteT>0?A.bHaste:0,.08*R.xysN);A.bHasteT=Math.max(A.bHasteT,1.5);W.ev.push({k:'text',x:p.x,y:p.y-40,s:'연살 '+R.xysN,c:'#ff9a8a'})}}
  if(m.x_doduk&&!f.e.boss&&W.rng()<.1){rgGold(W,8+R.floor*3,f.x,f.y);W.ev.push({k:'text',x:f.x,y:f.y-30,s:'은자 주머니',c:'#ffd24a',small:1})}
  if(m.x_jeongye&&f.elite){R.nq=R.nqMax;W.ev.push({k:'text',x:p.x,y:p.y-44,s:'내공 가득',c:'#8fd0ff'})}
  if(m.x_mangja&&A){const own=W.shots.filter(s=>s.xmj&&!s.dead);if(own.length>=3)own[0].dead=true;const a=W.rng()*6.28;W.shots.push({side:'p',x:p.x,y:p.y,vx:0,vy:0,r:7,life:4,T:4,mul:m.x_mangja,pierce:99,kb:3,fx:'slash',src:'art',echo:1,rg:1,mi,hit:[],a,orb:{r:34,w:5},ang:a,artOrb:1,xmj:1,aimg:typeof IM!=='undefined'&&IM['art_yuhwan']?'yuhwan':undefined})}
  if(m.x_gwangpok&&A){R.xgpT=W.t+3;A.bHaste=Math.max(A.bHasteT>0?A.bHaste:0,.4);A.bHasteT=Math.max(A.bHasteT,3)}}}
{const h0=rgHurt;rgHurt=function(W,M,dmg,sx,sy){const R=M.rg;if(!R||!R.mod)return h0.apply(this,arguments);const m=R.mod,p=W.pl,mi=W.act;if(dmg>0&&m.x_gwangpok&&R.xgpT>W.t)dmg=Math.round(dmg*1.3);let d=h0.call(this,W,M,dmg,sx,sy);if(!(d>0))return d;
  R.xhurt=1;
  if(m.x_pidaega&&!(R.xpd>W.t)){R.xpd=W.t+1;const o0=W.rng()*6.28;for(let i=0;i<8;i++){const a=o0+i*.785;W.shots.push({side:'p',x:p.x,y:p.y-5,vx:Math.cos(a)*250,vy:Math.sin(a)*250,r:5,life:.55,T:.55,mul:m.x_pidaega,pierce:0,kb:2,fx:'needle',bleed:.3,src:'art',echo:1,rg:1,mi,hit:[],a})}}
  if(m.x_jindong&&!(R.xjd>W.t)){R.xjd=W.t+3;W.ev.push({k:'ring',x:p.x,y:p.y,r:56,c:'#f0c060',t:.3});for(const g of foesIn(W,p.x,p.y,56)){const q=hyp(g.x-p.x,g.y-p.y)||1;hurtFoe(W,g,.4,{mi,src:'art',echo:1,rg:1,kb:30,dx:(g.x-p.x)/q,dy:(g.y-p.y)/q})}}
  if(m.x_bulgul&&!R.xbg&&M.hp-d<M.max*.3&&M.hp-d>0){R.xbg=1;p.inv=Math.max(p.inv,2);W.later.push({t:.01,f:()=>healM(W,M,M.max*m.x_bulgul,true)});W.ev.push({k:'text',x:p.x,y:p.y-40,s:'불굴!',c:'#f0d870',big:1});W.ev.push({k:'ring',x:p.x,y:p.y,r:44,c:'#f0d870',t:.4})}
  return d}}
{const j0=rgJust;rgJust=function(W,M){j0.apply(this,arguments);const R=M.rg;if(R&&R.mod&&R.mod.x_bangyeok){R.xbgT=W.t+1.5;W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-44,s:'역습 준비',c:'#ffe08a',small:1})}}}
{const c0=rgCast;rgCast=function(W){const R=W.run,id=R&&R.arts[R.sel],m=R&&R.mod;let disc=false;
  if(m&&m.x_yeonmu&&id&&R.xlastArt===id){disc=true;R.costKX=m.x_yeonmu}const ok=c0.apply(this,arguments);if(disc)R.costKX=0;if(!ok)return ok;R.xlastArt=id;const p=W.pl,M=W.party[W.act];
  if(m.x_yeoun)R.xyeoun=3;
  if(m.x_sunhwan)clearShots(W,p.x,p.y,m.x_sunhwan);
  if(m.x_meari&&W.rng()<m.x_meari){const A=RG_ART[id],S=A&&rgResS(A.S,0,R);if(S)W.later.push({t:.5,f:()=>{if(W.over||W.party[W.act]!==M)return;W.ev.push({k:'text',x:p.x,y:p.y-34,s:'메아리',c:'#d0b0ff'});const S2=Object.assign({},S,{tl:S.tl.map(q=>[q[0],q[1],Object.assign({},q[2],q[2]&&q[2].mul!=null?{mul:q[2].mul*.5}:{})])});W.curArt=id;runSkill(W,M,S2,'art')}})}
  return ok}}
{const c0=rgClear;rgClear=function(W){const R=W.run,m=R&&R.mod,hurt=R&&R.xhurt;c0.apply(this,arguments);if(!m)return;const p=W.pl,rm=R.rooms[R.cur];if(rm.type==='start')return;
  if(m.x_mugyeol&&!hurt&&(rm.type==='fight'||rm.type==='elite'||rm.type==='boss')){rgGold(W,m.x_mugyeol,p.x,p.y);R.nq=R.nqMax;W.ev.push({k:'text',x:p.x,y:p.y-52,s:'무결!',c:'#ffe08a',big:1})}
  if(m.x_noreum){if(W.rng()<.5){rgGold(W,25,p.x,p.y);W.ev.push({k:'text',x:p.x,y:p.y-60,s:'노름 — 땄다 +25',c:'#ffd24a'})}else{R.gold=Math.max(0,R.gold-10);W.ev.push({k:'text',x:p.x,y:p.y-60,s:'노름 — 잃었다 -10',c:'#c08080'})}}
  if(m.x_yeomju)R.nq=Math.min(R.nqMax,R.nq+m.x_yeomju);R.xhurt=0}}
{const e0=rgEnter;rgEnter=function(W,i,from){const r=e0.apply(this,arguments),R=W.run;if(!R)return r;R.xhurt=0;R.xbg=0;const m=R.mod,rm=R.rooms[i];
  if(m&&m.x_gisup&&!rm.clr&&(rm.type==='fight'||rm.type==='elite'))W.later.push({t:.9,f:()=>{if(!W.run||W.run.cur!==i)return;let n=0;for(const f of W.foes)if(!f.dead){f.stunT=Math.max(f.stunT,f.e.boss?.4:m.x_gisup);n++}if(n)W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-44,s:'기습!',c:'#9fd0ff',big:1})}});return r}}
/* 매 프레임: 회피 시작(잔향·흡탄공) · 화신 발자국 */
{const s0=rgFxStep;rgFxStep=function(W,dt,town){s0.apply(this,arguments);const m=xm(W);if(!m||town)return;const R=W.run,p=W.pl,mi=W.act,M=W.party[W.act];
  if(p.st==='dodge'){if(!R.xdg){R.xdg=1;if(m.x_janhyang){const x=p.x,y=p.y;W.ev.push({k:'ghost',x,y,art:M.c.art,T:.6});W.later.push({t:.6,f:()=>{if(W.over)return;W.ev.push({k:'ring',x,y,r:42,c:M.c.c,t:.3,fill:1});for(const g of foesIn(W,x,y,42))hurtFoe(W,g,m.x_janhyang,{mi,src:'art',echo:1,rg:1,stag:1})}})}}
    if(m.x_tanheup){let n=0;for(const s of W.shots)if(s.side==='e'&&!s.dead&&hyp(s.x-p.x,s.y-(p.y-6))<22){s.dead=true;n++}if(n){R.nq=Math.min(R.nqMax,R.nq+n*m.x_tanheup);W.ev.push({k:'text',x:p.x,y:p.y-30,s:'내공 +'+n*m.x_tanheup,c:'#8fd0ff',small:1})}}}
  else R.xdg=0;
  if(m.x_hwasin&&p.mvg){R.xhwD=(R.xhwD||0)+hyp(p.vx||0,p.vy||0)*dt;if(R.xhwD>26){R.xhwD=0;W.zones.push({x:p.x,y:p.y+4,r:16,T:2.2,t:0,tick:0,mi,o:{mul:.35,bleed:.2},col:'#ff8a4a',src:'art',fxo:1})}
    R.xhwB=(R.xhwB||0)+dt;if(R.xhwB>=1){R.xhwB=0;if(M&&M.hp>M.max*.2){M.hp-=Math.max(1,Math.round(M.max*.006))}}}}}
/* 새 무공 동작을 키운다 */
for(const [k,f] of [['orbit',(o,m)=>Object.assign({},o,{n:o.n+(m.x_orbN||0),T:o.T+(m.x_orbT||0)})],['rain',(o,m)=>Object.assign({},o,{n:o.n+(m.x_rainN||0)})],['chain',(o,m)=>Object.assign({},o,{n:o.n+(m.x_chainN||0)})],
    ['brand',(o,m)=>Object.assign({},o,{r2:o.r2*(1+(m.x_brandR||0))})],['vortex',(o,m)=>Object.assign({},o,{T:o.T+(m.x_vortT||0),pull:o.pull*(m.x_vortT?1.6:1)})],['shotsX',(o,m)=>Object.assign({},o,{n:o.n+(m.x_shotXN||0)})]]){
  const p0=PRIM[k];PRIM[k]=function(W,M,o,src){const m=xm(W);return p0.call(this,W,M,m&&src==='art'?f(o,m):o,src)}}

/* ── 각성형 · 무협 요소 (12/19 사용자: "몇 번 이상 맞아야 각성하는 비급도 있을 거고, 무협에 들어가는 여러 요소 넣자") ──
   각성형은 조건을 채우면 그 판 동안 깨어난다(R.xaw[id]) — 큰 글씨 「각성 · 이름」 */
Object.assign(RG_PAS,{
  p_geumbul:{n:'금강불괴',tier:2,tags:['기공'],d:'스무 번 맞으면 각성 — 그 판 내내 받는 피해 -25%',m:{x_geumbul:20}},
  p_imdok:{n:'타통임독',tier:2,tags:['기공'],d:'쉰 명을 쓰러뜨리면 각성 — 내공이 저절로 찬다(초당 3)',m:{x_imdok:50}},
  p_simgeom:{n:'심검',tier:3,lock:'gk',tags:['검'],d:'치명타 마흔 번이면 각성 — 치명타마다 검기 세 줄',m:{x_simgeom:40}},
  p_ieogi:{n:'이기어검',tier:3,lock:'f4',tags:['검','기공'],d:'무공을 열 번 쓰면 각성 — 평타마다 떠 있는 검이 함께 날아간다',m:{x_ieogi:10}},
  p_jeomhyeol:{n:'점혈수',tier:2,tags:['장'],d:'한 적을 3초 안에 일곱 번 치면 혈도를 찍어 2초 동안 꼼짝 못 하게 한다',m:{x_jeomhyeol:1}},
  p_jamhaeng:{n:'잠행술',tier:1,tags:['신법','암기'],d:'3초 동안 치지 않으면 다음 한 수가 두 배 반으로 아프다',m:{x_jamhaeng:2.5}},
  p_naega:{n:'내가중수법',tier:2,tags:['장'],d:'평타가 1초 뒤 몸속에서 한 번 더 터진다',m:{x_naega:.5}},
  p_ihwa:{n:'이화접목',tier:3,lock:'e30',tags:['기공'],d:'맞은 피해를 모아 두었다가 다음 무공을 쓸 때 가까운 적에게 세 배로 돌려준다',m:{x_ihwa:3}},
  two_hoegwang:{n:'회광반조',tier:3,two:1,tags:['혈'],d:'쓰러질 만큼 맞으면 한 판에 한 번, 5초 동안 죽지 않고 공격 두 배 · <b style="color:#ff7a5a">끝나면 체력 1</b>',m:{x_hoegwang:1}}});
function xAwk(W,R,id,txt){R.xaw=R.xaw||{};if(R.xaw[id])return false;R.xaw[id]=1;const p=W.pl;W.ev.push({k:'text',x:p.x,y:p.y-60,s:'각성 · '+txt,c:'#ffd24a',big:1});W.ev.push({k:'ring',x:p.x,y:p.y,r:60,c:'#ffd24a',t:.6,fill:1});W.ev.push({k:'shake',v:5});return true}
const xA=(R,id)=>!!(R.xaw&&R.xaw[id]);
{const h0=rgHit;rgHit=function(W,M,f,o,src,dmg,crit){h0.apply(this,arguments);if(o.echo||o.rg||!M.rg)return;const R=M.rg,m=R.mod,mi=o.mi==null?W.act:o.mi,e={mi,src:'art',echo:1,rg:1},p=W.pl;
  if(src==='atk')R.xla=W.t;
  if(crit&&m.x_simgeom){R.xcrit=(R.xcrit||0)+1;if(R.xcrit>=m.x_simgeom)xAwk(W,R,'simgeom','심검');if(xA(R,'simgeom')&&!(R.xsgT>W.t)){R.xsgT=W.t+.25;const a=Math.atan2(f.y-6-p.y,f.x-p.x);for(const d of [-.2,0,.2])pShot(W,{spd:300,rng:170,r:9,mul:.7,pierce:2},a+d,mi,'art')}}
  if(src==='atk'&&m.x_ieogi&&xA(R,'ieogi')&&!(R.xieT>W.t)){R.xieT=W.t+.15;const n0=W.shots.length;pShot(W,{spd:260,rng:200,r:8,mul:.6,pierce:1},Math.atan2(f.y-6-p.y,f.x-p.x),mi,'art');if(W.shots[n0]){W.shots[n0].home=1;W.shots[n0].aimg=typeof IM!=='undefined'&&IM['art_yuhwan']?'yuhwan':undefined}}
  if(m.x_jeomhyeol&&!(f.xjhCd>W.t)){f.xjh=(f.xjh||[]).filter(t=>W.t-t<3);f.xjh.push(W.t);if(f.xjh.length>=7){f.xjh=[];f.xjhCd=W.t+4;f.stunT=Math.max(f.stunT,f.e.boss?.5:2);W.ev.push({k:'text',x:f.x,y:f.y-f.e.r-18,s:'점혈!',c:'#f0c060',big:1})}}
  if(src==='atk'&&m.x_naega){W.later.push({t:1,f:()=>{if(f.dead||W.over)return;W.ev.push({k:'ring',x:f.x,y:f.y-4,r:12,c:'#f0c060',t:.2});hurtFoe(W,f,m.x_naega,Object.assign({small:1},e))}})}}}
{const m0=rgMul;rgMul=function(W,M,f,o,src){let k=m0.apply(this,arguments);const R=M.rg;if(!R||!R.mod)return k;const m=R.mod;
  if(m.x_jamhaeng&&W.t-(R.xla==null?-9:R.xla)>3&&!(R.xjhT===W.t)){R.xjhT=W.t;k*=m.x_jamhaeng;W.ev.push({k:'text',x:f.x,y:f.y-f.e.r-20,s:'잠행!',c:'#b0a0ff'})}
  else if(m.x_jamhaeng&&R.xjhT===W.t)k*=m.x_jamhaeng;
  if(R.xhgT>W.t)k*=2;return k}}
{const k0=rgKill;rgKill=function(W,f,M){const fresh=!f.rgK;k0.apply(this,arguments);if(!fresh||!W.run||!W.run.rogue)return;const R=W.run,m=R.mod;if(m.x_imdok){R.xkn=(R.xkn||0)+1;if(R.xkn>=m.x_imdok)xAwk(W,R,'imdok','타통임독')}}}
{const h0=rgHurt;rgHurt=function(W,M,dmg,sx,sy){const R=M.rg;if(!R||!R.mod)return h0.apply(this,arguments);const m=R.mod,p=W.pl;
  if(dmg>0&&xA(R,'geumbul'))dmg=Math.round(dmg*.75);
  if(R.xhgT>W.t)dmg=Math.min(dmg,Math.max(0,M.hp-1));
  else if(dmg>=M.hp&&m.x_hoegwang&&!R.xhgUsed){R.xhgUsed=1;R.xhgT=W.t+5;dmg=Math.max(0,M.hp-1);W.ev.push({k:'text',x:p.x,y:p.y-56,s:'회광반조!',c:'#ff6a5a',big:1});W.ev.push({k:'ring',x:p.x,y:p.y,r:56,c:'#ff6a5a',t:.6,fill:1});W.later.push({t:5,f:()=>{if(!W.over){M.hp=Math.min(M.hp,1);W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-40,s:'기운이 다했다',c:'#c08080'})}}})}
  const d=h0.call(this,W,M,dmg,sx,sy);if(!(d>0))return d;
  if(m.x_geumbul){R.xhitN=(R.xhitN||0)+1;if(R.xhitN>=m.x_geumbul)xAwk(W,R,'geumbul','금강불괴')}
  if(m.x_ihwa){R.xih=Math.min(M.max*2,(R.xih||0)+d)}
  return d}}
{const c0=rgCast;rgCast=function(W){const ok=c0.apply(this,arguments);if(!ok)return ok;const R=W.run,m=R.mod,M=W.party[W.act],p=W.pl;
  if(m.x_ieogi){R.xcast=(R.xcast||0)+1;if(R.xcast>=m.x_ieogi)xAwk(W,R,'ieogi','이기어검')}
  if(m.x_ihwa&&R.xih>0){const f=nearestFoe(W,p.x,p.y,220);if(f){const v=Math.round(R.xih*m.x_ihwa);R.xih=0;W.ev.push({k:'line',x:p.x,y:p.y-6,x2:f.x,y2:f.y-6,c:'#f0d870',w:4});burst(W,f,M,'이화접목',0,'#f0d870',{flat:v})}}
  return ok}}
{const s0=rgFxStep;rgFxStep=function(W,dt,town){s0.apply(this,arguments);const m=xm(W);if(!m||town)return;const R=W.run;if(xA(R,'imdok'))R.nq=Math.min(R.nqMax,R.nq+3*dt)}}
