/* ───────── 초식 판 · 자동 조작 · 깨달음 나무 (12/23, 시제품: 매설화) ─────────
   사용자 결정(12/23):
   · 모바일에서 조작이 많다 → 무공 단추를 없애고, 평타는 자동 공격(멈추면 친다), 개인 기술은 준비되면 저절로, (처음 안) 궁극기는 연환 끝에 저절로
   · 무공은 문파 대표 무공서의 초식 세 칸(1·2·3초식)이 내공이 찰 때마다 순서대로 나간다. 순서대로 이어지면 「연환」
   · 공통 무공은 초식에 얹는 요결(「매화만개-빙」) — 초식이 나갈 때 함께 나간다(피해는 sectArtK로 낮춤)
   · 2·3초식은 깨달음 나무에서 깨치고, 판 안에서 최대 내공이 NEO_NEED 이상이어야 발현
   · 판 안 레벨 오름 없음(레벨 고정 NEO_LV). 깨달음(=깨달음) 나무로 강해진다. 한계돌파는 나무의 특별한 칸을 여는 열쇠
   · 대장간은 그대로
   이 판은 NEO에 무공서가 있는 인물이 대표일 때만(R.neo). 나머지 인물은 지금까지대로 */
const NEO_LV=11,NEO_NEED=[0,110,130],NEO_REGEN=11,NEO_CHAIN=1.4,NEO_OUI=1.5;
const NEO={
  maeseolhwa:{book:'이십사수매화검법',c:'#ff8fb8',img:['hongryeon','hongryeon','hwanyeong'],forms:[
    {n:'1초식 · 매화만개',cost:30,d:'앞으로 꽃잎 검기 일곱 줄',rch:()=>165,star:['','꽃잎 두 장이 더 나간다','꽃잎이 적을 쫓아간다','피해 +25%','한 번 더 피어난다(꽃잎 다섯 장)'],
      tl:L=>{const o={n:L>1?9:7,fan:L>1?.115:.13,spd:270,rng:160,r:8,mul:.95*(L>3?1.25:1),fx:'petal',home:L>2?1:0},a=[[.04,'shotsX',o]];if(L>4)a.push([.34,'shotsX',Object.assign({},o,{n:5,fan:.2})]);return a}},
    {n:'2초식 · 낙영분분',cost:30,d:'둘레를 베며 적마다 꽃잎 두 장',rch:L=>(L>1?94:74)-6,star:['','베는 둘레가 넓어진다','두 번 벤다','꽃잎을 세 장씩 쌓고 피해 +20%','끝에 벤 적 모두를 곧바로 「낙화」'],
      tl:L=>{const r=L>1?94:74,n=L>3?3:2,k=L>3?1.2:1,a=[[.04,'skStack',{r,n,mul:2.6*k}]];if(L>2)a.push([.3,'skStack',{r,n:1,mul:1.6*k}]);if(L>4)a.push([.46,'skPop',{r}]);return a}},
    {n:'3초식 · 매화칠절',cost:30,d:'앞을 곧게 꿰뚫고, 가장 가까운 적을 곧바로 「낙화」',rch:L=>L>1?145:100,star:['','검기가 훨씬 길어진다','검기가 세 갈래로 갈라진다','피해 +30%','둘레 적 모두를 곧바로 「낙화」'],
      tl:L=>{const len=L>1?145:100,m=6*(L>3?1.3:1),a=[[.04,'beam',{len,w:18,mul:m}]];if(L>2)a.push([.08,'beam',{len:len*.85,w:12,mul:m*.45,ang:.42}],[.08,'beam',{len:len*.85,w:12,mul:m*.45,ang:-.42}]);a.push([.16,'skPop',L>4?{r:130}:{one:1,rng:160}]);return a}}]}};
/* ── 합일 ── 사용자 12/23 '특별한 조합을 짜야 합쳐지는 걸로 — 뱀파이어 서바이버처럼'. 초식이 NEO_MIXL성 이상이고 짝이 되는 갈래(tag)의 무공을 지니면 둘이 하나로 합쳐진다.
   이름 뒤에 -빙 처럼 붙고, 무공은 초식 안으로 녹아 칸이 빈다(R.fE[i]=tag). 짝이 아닌 무공은 예전처럼 초식을 따라 약하게 나갈 뿐 이름은 안 바뀐다 */
const NEO_MIXL=3,NEO_MIXT=1.7,NEO_MIXC={빙:'#8fe0ff',뇌:'#b79cff',검:'#ffe08a'};
NEO.maeseolhwa.mix=[
  {tag:'빙',d:'꽃잎에 맞은 적이 얼고, 얼음 덩이 넷이 떨어진다',mod:{frz:.7},add:[[.3,'rain',{n:4,r:26,mul:1.9,frz:.9,d:.3,gap:.07,col:'#aee6ff'}]]},
  {tag:'뇌',d:'벤 자리에 벼락 여섯 줄기가 떨어진다',mod:{},add:[[.2,'rain',{n:6,r:24,mul:1.8,stun:.5,d:.28,gap:.06,col:'#8fd0ff'}]]},
  {tag:'검',d:'사방으로 검기 여섯 줄기가 더 뻗는다',mod:{},add:[0,1,2,3,4,5].map(i=>[.2,'beam',{len:120,w:12,mul:1.8,ang:.52+i*1.047}])}];
const neoMixOf=(R,i)=>R.fE&&R.fE[i]?neoOf(R).mix[i]:null,neoName=(R,i)=>neoOf(R).forms[i].n.split(' · ')[1]+(neoMixOf(R,i)?'-'+neoMixOf(R,i).tag:'');
const neoMixFor=(R,id)=>{const A=RG_ART[id];return A?neoForms(R).find(i=>!neoMixOf(R,i)&&A.tags.includes(neoOf(R).mix[i].tag)):undefined};
const neoMixW=(R,id)=>neoMixFor(R,id)==null?1:RG_ART[id].tags.includes('검')?1:3;
const neoTl=(R,i)=>{const F=neoOf(R).forms[i],X=neoMixOf(R,i),tl=F.tl(neoL(R,i));return X?tl.map(e=>[e[0],e[1],Object.assign({},e[2],X.mod)]).concat(X.add):tl};
function neoMix(W){const R=W.run,p=W.pl;for(const i of neoForms(R)){if(neoMixOf(R,i)||neoL(R,i)<NEO_MIXL)continue;const g=neoOf(R).mix[i].tag,j=R.arts.findIndex(id=>RG_ART[id]&&RG_ART[id].tags.includes(g));if(j<0)continue;
    const aid=R.arts[j],base=neoName(R,i),c=NEO_MIXC[g]||'#ffd24a';R.fE=R.fE||{};R.fE[i]=g;R.arts.splice(j,1);R.sel=0;rgRecalc(W);
    /* 합쳐지는 연출(69_mixfx): 그동안 싸움이 멈추고, 끝나면 기운이 터져 둘레 적을 친다 */
    W.mixS={t:0,T:NEO_MIXT,aid,art:RG_ART[aid].n,base,g,c};W.freeze=Math.max(W.freeze||0,NEO_MIXT);p.inv=Math.max(p.inv||0,.8);W.ev.push({k:'mix'});W.ev.push({k:'rgRoom'});
    W.mixHit=()=>{if(W.over)return;const mi=W.act;for(const f of foesIn(W,p.x,p.y,130))hurtFoe(W,f,4,{mi,src:'art',echo:1,rg:1,kb:16,stag:1,frz:g==='빙'?1.5:0,stun:g==='뇌'?1.2:0});W.ev.push({k:'ring',x:p.x,y:p.y,r:130,c,t:.5});W.ev.push({k:'shake',v:9})};return true}return false}
/* ── 초식의 성(1~5) — 카드로 오른다 ── 사용자 12/23 '레벨업 대신 초식 레벨업'. 싸움 방을 깨면 깨우침이 차고, NEO_CARD가 차면 싸움 방 끝에 카드 세 장(그 방은 비급 보상 대신).
   성은 판마다 1성부터. 3성·5성에서 모양이 크게 바뀐다. 잔 카드(NEO_X)는 셋까지 겹친다 */
const NEO_CARD=5,NEO_STAR=5,NEO_XMAX=3;
const NEO_X={un:{n:'운기',d:'내공 차는 속도 +10%',c:'#8fd0ff'},ch:{n:'축기',d:'최대 내공 +10 — 다음 초식의 문턱(110·130)에 가까워진다',c:'#8fd0ff'},ho:{n:'호신',d:'체력 +6%',c:'#9fe89a'},yh:{n:'연환',d:'이어서 나간 초식의 피해 +15%',c:'#ffb0d0'},ou:{n:'오의',d:'궁극기 피해 +20% · 쉬는 시간 -4초',c:'#ffd24a'}};
const neoL=(R,i)=>(R.fL&&R.fL[i])||1,neoX=(R,k)=>(R&&R.fX&&R.fX[k])||0;
function neoGauge(R,type){R.fG=(R.fG||0)+(type==='boss'?2:type==='elite'?1.5:1)}
const neoDue=R=>(R.fG||0)>=NEO_CARD;
function neoCards(R){const rng=R.rng,sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},av=neoForms(R),F=sh(av.filter(i=>neoL(R,i)<NEO_STAR).map(i=>'f'+i)),X=sh(Object.keys(NEO_X).filter(k=>neoX(R,k)<NEO_XMAX&&(k!=='yh'||av.length>1)&&(k!=='ou'||av.length===3)).map(k=>'x'+k));
  const out=F.slice(0,2);while(out.length<3&&X.length)out.push(X.pop());while(out.length<3&&F.length>2)out.push(F.pop());return sh(out)}
function neoOffer(W){const R=W.run,opts=neoCards(R);if(!opts.length)return false;R.pick={kind:'form',opts,o:{}};W.ev.push({k:'rgPick'});return true}
{const t0=rgTake;rgTake=function(W,i,slot){const R=W.run,P=R.pick;if(!P||P.kind!=='form')return t0.apply(this,arguments);const id=P.opts[i];if(id==null)return false;R.pick=null;R.fN=(R.fN||0)+1;const p=W.pl,say=(s,c)=>{W.ev.push({k:'text',x:p.x,y:p.y-44,s,c,big:1});W.ev.push({k:'ring',x:p.x,y:p.y,r:44,c,t:.5})};
    if(id[0]==='f'){const k=+id.slice(1);R.fL=R.fL||[1,1,1];R.fL[k]=Math.min(NEO_STAR,neoL(R,k)+1);say(neoOf(R).forms[k].n.split(' · ')[1]+' '+R.fL[k]+'성!',neoOf(R).c)}
    else{const k=id.slice(1);R.fX=R.fX||{};R.fX[k]=neoX(R,k)+1;rgRecalc(W);say(NEO_X[k].n+' '+R.fX[k],NEO_X[k].c)}
    W.ev.push({k:'rgRoom'});return true}}
{const r0=rgReroll;rgReroll=function(W){const R=W.run;if(!R.pick||R.pick.kind!=='form')return r0.apply(this,arguments);if(R.reroll<=0)return false;R.reroll--;R.pick=null;return neoOffer(W)}}
const neoStars=n=>'★'.repeat(n)+'<span style="opacity:.3">'+'★'.repeat(NEO_STAR-n)+'</span>';
function neoCardH(R,id){if(id[0]==='x'){const k=id.slice(1),X=NEO_X[k];return `<b style="color:${X.c}">${X.n}</b> <span class="sub">${neoX(R,k)}/${NEO_XMAX}</span><small>${X.d}</small>`}
  const i=+id.slice(1),F=neoOf(R).forms[i],L=neoL(R,i)+1,big=L===3||L===5;return `<b style="color:${neoOf(R).c}">${F.n.split(' · ')[1]} ${L}성</b> <span style="color:#ffd24a;font-size:12px">${neoStars(L)}</span>${big?' <b style="color:#ffd24a;font-size:12px">모양이 바뀐다</b>':''}<small>${i+1}초식 · ${F.star[L-1]}${neoMixH(R,i)}</small>`}
const neoMixH=(R,i)=>{const X=neoOf(R).mix[i];return neoMixOf(R,i)?` · <span style="color:#ffd24a">합일: ${X.d}</span>`:` · <span style="color:#ffd24a">합일: ${NEO_MIXL}성 + ${X.tag} 무공</span>`};
function neoInfoH(R){const N=neoOf(R),av=neoForms(R),X=Object.keys(NEO_X).filter(k=>neoX(R,k));return `<h1 style="font-size:15px;margin-top:8px">${N.book}</h1>`+av.map(i=>`<div class="rgl"><b style="color:${N.c}">${i+1}초식 · ${neoName(R,i)}</b> <span style="color:#ffd24a;font-size:12px">${neoStars(neoL(R,i))}</span><small>${[N.forms[i].d].concat(N.forms[i].star.slice(1,neoL(R,i))).join(' · ')}${neoMixH(R,i)}</small></div>`).join('')+(X.length?`<p class="sub">${X.map(k=>NEO_X[k].n+' '+neoX(R,k)).join(' · ')}</p>`:'')}
if(typeof rgPickShow==='function'){const p0=rgPickShow;rgPickShow=function(){const R=W.run;if(!R||!R.pick||R.pick.kind!=='form')return p0.apply(this,arguments);const P=R.pick,B=document.getElementById('pRgPickB');
    B.innerHTML=`<h1>초식의 깨우침</h1><p class="sub">하나를 고른다. 초식의 성은 이번 판에만 이어진다.</p>`+P.opts.map((id,i)=>`<button class="rgo" data-i="${i}">${neoCardH(R,id)}</button>`).join('')+(R.reroll>0?`<div class="row3"><button id="rgRe">다시 뽑기 (${R.reroll})</button></div>`:'');
    show('pRgPick');document.getElementById('pRgPick').scrollTop=0;for(const b of B.querySelectorAll('[data-i]'))b.addEventListener('click',()=>{if(R.pick!==P)return;rgTake(W,+b.dataset.i);takeEvents(W);rgRunSave();show(null)});
    const re=document.getElementById('rgRe');if(re)re.addEventListener('click',()=>{rgReroll(W);W.ev=W.ev.filter(e=>e.k!=='rgPick');rgPickShow()})}}
const neoOf=R=>R&&R.neo&&NEO[R.ids[0]];
/* ── 깨달음 나무 ── 칸: [id, 가지, 이름, 설명, 비용, 앞 칸, 돌파 열쇠, 효과] */
const NEO_TREE={maeseolhwa:[
  ['f1a','검','1초식 수련','1초식 피해 +30%',20,null,0,{f0:.3}],
  ['f2','검','2초식 깨침','이십사수매화검법 2초식을 깨친다(판에서 최대 내공 110 이상이면 발현)',40,'f1a',0,{form:1}],
  ['f2a','검','2초식 수련','2초식 피해 +30%',40,'f2',0,{f1:.3}],
  ['f3','검','3초식 깨침','3초식을 깨친다(최대 내공 130 이상이면 발현). 세 초식이 다 열려야 궁극기를 쓸 수 있다',80,'f2a',0,{form:2}],
  ['f3a','검','3초식 수련','3초식 피해 +30%',80,'f3',0,{f2:.3}],
  ['oui','검','오의','연환 끝 궁극기 피해 +50%',120,'f3a',2,{oui:.5}],
  ['nq1','기','내공 쌓기 1','최대 내공 +10',15,null,0,{nq:10}],
  ['nq2','기','내공 쌓기 2','최대 내공 +10',25,'nq1',0,{nq:10}],
  ['nq3','기','내공 쌓기 3','최대 내공 +15',40,'nq2',0,{nq:15}],
  ['spd','기','운기조식','초식이 나가는 빠르기 +15%',50,'nq3',0,{spd:.15}],
  ['nq4','기','소주천','최대 내공 +20',70,'spd',1,{nq:20}],
  ['yo2','기','대주천','요결을 초식마다 하나 더 얹는다',100,'nq4',3,{yo:1}],
  ['atk1','몸','근골 1','공격 +8%',10,null,0,{atk:.08}],
  ['hp1','몸','근골 2','체력 +10%',10,'atk1',0,{hp:.1}],
  ['atk2','몸','근골 3','공격 +8%',20,'hp1',0,{atk:.08}],
  ['hp2','몸','근골 4','체력 +10%',20,'atk2',0,{hp:.1}],
  ['def','몸','철포삼','방어 +6',25,'hp2',0,{def:6}],
  ['crit','몸','예기','치명 +5%',30,'def',0,{crit:.05}],
  ['dodge','몸','보법','회피 재사용 -0.15초',40,'crit',1,{dodge:.15}],
  ['awk','몸','환골탈태','공격 +15% · 체력 +15%',120,'dodge',5,{atk:.15,hp:.15}]]};
const neoTree=(W,id)=>{const G=W.rgm;G.tree=G.tree||{};return G.tree[id]=G.tree[id]||{}};
function neoTreeSum(W,id){const t=neoTree(W,id),o={};for(const n of NEO_TREE[id]||[])if(t[n[0]])for(const k in n[7])o[k]=(o[k]||0)+n[7][k];return o}
function neoTreeBuy(W,id,nid){const n=(NEO_TREE[id]||[]).find(x=>x[0]===nid),t=neoTree(W,id),G=W.rgm,M=W.own[id];if(!n||t[nid]||W.run)return false;if(n[5]&&!t[n[5]])return false;if(n[6]&&(!M||(M.brk||0)<n[6]))return false;if(G.ins<n[4])return false;G.ins-=n[4];t[nid]=1;return true}
/* ── 판 시작: 초식 판 켜기 · 레벨 고정 ── */
{const s0=rgStart;rgStart=function(W,id,seed,opt){const ok=s0.apply(this,arguments);if(ok&&W.run&&NEO[id]){const R=W.run;R.neo=1;if(!(typeof CTL_HAND!=='undefined'&&CTL_HAND))W.autoAtk=true;R.neoT=neoTreeSum(W,id);R.fi=0;R.gj=0;R.fL=[1,1,1];R.fX={};R.fG=0;R.fN=0;R.neoF=1;R.neoSeen=1;R.cyc=0;
    for(const M of W.party){M.lv=NEO_LV;calcStats(M);M.hp=M.max}rgRecalc(W);R.nq=0}return ok}}
/* 방마다 레벨이 오르는 대신, 층 우두머리를 넘으면 「경지」가 한 단계 오른다(사용자 12/23 '경지가 얼마 이상'). 속으로는 레벨 NEO_GJ씩 — 잔방 수에 휘둘리지 않는다 */
/* 궁극기는 단추로 쓴다(사용자 12/23 '버튼으로 하자 그게 맞다'). 세 초식이 다 열려야 하고('3초식까지 열리는 걸로'), 기 100 + 지난 궁극기에서 NEO_UCD초('너무 자주 안 나가게').
   3초식이 연환으로 나간 뒤 NEO_OUIW초 안에 누르면 「오의」(×NEO_OUI) */
const NEO_UCD=30,NEO_OUIW=3;
const neoUltWhy=(W,R,M)=>neoForms(R).length<3?'3초식이 열려야 쓸 수 있다':W.t<(R.ultT||0)?Math.ceil(R.ultT-W.t)+'초 뒤에 쓸 수 있다':M.qi<100?'기가 모자라다':'';
const NEO_GJ=3,NEO_GJN=['입문','소성','대성','화경','현경','생사경','자연경'];
{const l0=rgLevel;rgLevel=function(W,n){const R=W.run;if(R&&R.neo){if(n<2)return;R.gj=(R.gj||0)+1;l0.call(this,W,NEO_GJ);const p=W.pl;if(p)W.ev.push({k:'text',x:p.x,y:p.y-34,s:'경지 상승 · '+(NEO_GJN[R.gj]||R.gj+'단'),c:'#ffd76a',big:1});return}return l0.apply(this,arguments)}}
/* 나무의 내공·공격·체력·방어·치명·회피 */
function neoTreeMod(R,m){const T=R.neoT||{};for(const k of ['atk','hp','crit','nq','def'])if(T[k])m[k]=(m[k]||0)+T[k];const ho=neoX(R,'ho'),ch=neoX(R,'ch');if(ho)m.hp=(m.hp||0)+.06*ho;if(ch)m.nq=(m.nq||0)+10*ch}
{const d0=dodgeCdOf;dodgeCdOf=function(W,M){const c=d0.apply(this,arguments),T=W.run&&W.run.neo&&W.run.neoT;return T&&T.dodge?Math.max(.4,c-T.dodge):c}}
/* ── 초식이 나간다 ── */
function neoForms(R){const N=neoOf(R);if(!N)return[];const T=R.neoT||{},out=[0];if(T.form>=1&&R.nqMax>=NEO_NEED[1])out.push(1);if(T.form>=2&&out.length===2&&R.nqMax>=NEO_NEED[2])out.push(2);return out}
function neoFire(W,R,M,fi,chain){const N=neoOf(R),F=N.forms[fi],T=R.neoT||{},kc=chain?NEO_CHAIN+.15*neoX(R,'yh'):1,k=(1+(T['f'+fi]||0))*kc,p=W.pl,img=N.img[fi],f=nearestFoe(W,p.x,p.y,220);
  if(f){const d=hyp(f.x-p.x,f.y-p.y)||1;p.fx=(f.x-p.x)/d;p.fy=(f.y-p.y)/d}
  W.ev.push({k:'text',x:p.x,y:p.y-46,s:(chain?'연환 · ':'')+neoName(R,fi),c:N.c});
  const run=(S,id,K,dl)=>{for(const e of S.tl.slice())W.later.push({t:e[0]+(dl||0),f:()=>{if(W.over||W.party[W.act]!==M)return;W.curArt=id;const o=e[2]&&e[2].mul!=null?Object.assign({},e[2],{mul:e[2].mul*K}):e[2];const n0=W.shots.length;PRIM[e[1]](W,M,o,'art');if(id==='neo_'+fi&&neoMixOf(R,fi)&&typeof mixShots==='function')mixShots(W,n0,neoMixOf(R,fi).tag)}})};
  if(typeof IM!=='undefined'&&IM['art_'+img]&&!IM['art_neo_'+fi])IM['art_neo_'+fi]=IM['art_'+img];
  run({tl:neoTl(R,fi)},'neo_'+fi,k,0);
  const yo=[R.arts[fi]].concat(T.yo?[R.arts[fi+3]]:[]).filter(Boolean);
  yo.forEach((id,j)=>{const A=RG_ART[id];if(!A)return;const rn=rgResN(R,A),S2=sectArtK(W,A,rgResS(A.S,rn,R));run(S2,id,kc,.14+j*.12)})}
{const s0=rgFxStep;rgFxStep=function(W,dt,town){s0.apply(this,arguments);const R=W.run;if(town||!R||!R.neo)return;const N=neoOf(R),T=R.neoT||{},p=W.pl,M=W.party[W.act];if(!N||!M||M.dead)return;
  const av=neoForms(R);R.neoF=av.length;if(av.length>(R.neoSeen||1)){R.neoSeen=av.length;W.ev.push({k:'text',x:p.x,y:p.y-60,s:N.forms[av.length-1].n.split(' · ')[0]+' 발현!',c:N.c,big:1});W.ev.push({k:'ring',x:p.x,y:p.y,r:50,c:N.c,t:.5})}
  if(W.mixHit&&!(W.freeze>0)){const h=W.mixHit;W.mixHit=null;h()}
  if(!R.pick&&!(W.freeze>0)&&!W.over)neoMix(W);
  const fight=W.foes.some(f=>!f.dead&&f.st!=='spawn'&&hyp(f.x-p.x,f.y-p.y)<230);
  const md=R.mod||{},still=!p.mvg&&p.st==='idle';R.nq=Math.min(R.nqMax,R.nq+NEO_REGEN*(1+(T.spd||0)+.1*neoX(R,'un')+(md.nqPct||0)+(still?md.stillPct||0:0))*dt*(fight||md.nqOut?1:.5));
  const fi=av[R.fi%av.length],F=N.forms[fi];if(!fight||R.nq<F.cost||p.st==='dodge'||W.locked===false&&!W.foes.length)return;
  /* 닿는 적이 없으면 기다린다(허공을 치지 않게). 1.2초를 기다려도 안 닿으면 이 초식을 건너뛴다 */
  if(!nearestFoe(W,p.x,p.y,F.rch(neoL(R,fi)))){R.hold=(R.hold||0)+dt;if(R.hold>1.2&&fi>0){R.hold=0;R.fi++}return}R.hold=0;
  R.nq-=F.cost;const chain=R.lastF!=null&&fi===R.lastF+1&&W.t-(R.lastFT||0)<8;neoFire(W,R,M,fi,chain);R.lastF=fi;R.lastFT=W.t;R.fi++;
  if(fi===av[av.length-1]){R.cyc++;if(av.length===3&&chain)R.ouiW=W.t+NEO_OUIW}}}
/* 궁극기 — 연환 끝 「오의」 */
{const m0=rgMul;rgMul=function(W,M,f,o,src){let k=m0.apply(this,arguments);const R=M.rg;if(src==='ult'&&R&&R.neo){k*=1+.2*neoX(R,'ou');if(R.neoOuiT>W.t)k*=NEO_OUI+((R.neoT||{}).oui||0)}return k}}
/* ── 자동 조작: 개인 기술·궁극기·평타 ── */
{const st0=step;step=function(W,dt,I){const R=W.run;if(!(R&&R.neo&&I))return st0.apply(this,arguments);
    const p=W.pl,M=W.party[W.act],hand=typeof CTL_HAND!=='undefined'&&CTL_HAND,q0=M?M.qi:0;
    if(I.ult&&M&&!M.dead){const why=neoUltWhy(W,R,M);if(why){I.ult=false;if(!(R.whyT>W.t)){R.whyT=W.t+1.2;W.ev.push({k:'text',x:p.x,y:p.y-50,s:why,c:'#c9ced6'})}}
      else if(W.t<(R.ouiW||0)&&!(R.neoOuiT>W.t)){R.neoOuiT=W.t+3;W.ev.push({k:'text',x:p.x,y:p.y-70,s:'오의 · '+neoOf(R).book,c:'#ffd24a',big:1})}}
    const a0=W.autoAtk;if(!hand){W.autoAtk=true;if(M&&!M.dead&&p.st==='idle'&&M.skCd<=0&&autoFoe(W,M.c))I.skill=true;I.art=false}
    const r=st0.apply(this,arguments);if(M&&q0>=100&&M.qi<q0-30)R.ultT=W.t+NEO_UCD-4*neoX(R,'ou');
    if(!hand)W.autoAtk=a0;return r}}
/* ── 화면: 단추 숨기고 초식 칸 셋 ── */
function neoHud(W){const R=W.run,on=!!(R&&R.neo&&!(typeof CTL_HAND!=='undefined'&&CTL_HAND)&&!W.map.town);for(const id of ['bAtk','bSk','bArt','bArtSel']){const e=document.getElementById(id);if(e&&on)e.style.display='none';else if(e&&e.dataset.neoHid&&!on){e.style.display='';}if(e)e.dataset.neoHid=on?1:''}
  let b=document.getElementById('neoBar');if(!on){if(b)b.style.display='none';return}
  if(!b){b=document.createElement('div');b.id='neoBar';b.style.cssText='position:fixed;left:10px;bottom:calc(190px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:5px;z-index:6;pointer-events:none;font:12px G9,monospace';document.body.appendChild(b);const st=document.createElement('style');st.textContent='body:has(.panel.on) #neoBar{display:none!important}';document.head.appendChild(st)}
  b.style.display='flex';const N=neoOf(R),av=neoForms(R),T=R.neoT||{},nx=av[R.fi%av.length],q=Math.min(1,R.nq/30);
  const html=[0,1,2].map(i=>{const F=N.forms[i],have=av.includes(i),learned=i===0||(T.form||0)>=i;
    const name=neoName(R,i);
    return `<div style="width:118px;padding:4px 6px;border-radius:6px;background:rgba(14,16,22,.72);border:1px solid ${i===nx&&have?N.c:'#3a404a'};opacity:${have?1:.45};position:relative;overflow:hidden">${i===nx&&have?`<div style="position:absolute;left:0;bottom:0;height:3px;width:${q*100}%;background:${N.c}"></div>`:''}<small style="color:#9aa1a8">${i+1}초식</small> <b style="color:${have?N.c:'#7a828c'}">${have?name:learned?'내공 '+NEO_NEED[i]:'깨치지 못함'}</b>${have?`<div style="font-size:9px;line-height:9px;color:#ffd24a;letter-spacing:1px">${neoStars(neoL(R,i))}</div>`:''}</div>`}).join('')+`<div style="width:118px;height:4px;border-radius:2px;background:#2a2f38;overflow:hidden"><div style="height:100%;width:${Math.min(100,(R.fG||0)/NEO_CARD*100)}%;background:#ffd24a"></div></div>`+(av.length<3?`<div style="font-size:10px;color:#9aa1a8">궁극기 — 3초식이 열리면</div>`:'');
  if(b._h!==html){b._h=html;b.innerHTML=html}}
{const d0=dgBtn;dgBtn=function(W){d0.apply(this,arguments);if(typeof W!=='undefined'&&W)neoHud(W)}}
/* ── 깨달음 나무 화면(인물 → 「깨달음」) ── */
function neoTreeH(W,id){const L=NEO_TREE[id];if(!L)return `<p class="sub" style="margin-top:8px">이 인물의 깨달음 나무는 아직 없다(매설화부터 시험 중).</p>`;const t=neoTree(W,id),M=W.own[id],G=W.rgm,N=NEO[id];
  let h=`<p class="sub" style="margin-top:8px">판을 끝내면 받는 <b style="color:#8fd0ff">깨달음 ${G.ins}</b>으로 한 칸씩 찍는다. 앞 칸을 찍어야 다음 칸이 열리고, 금빛 칸은 한계돌파가 열쇠다. 대표 무공서: <b style="color:${N.c}">${N.book}</b></p>`;
  for(const br of ['검','기','몸']){h+=`<h1 style="font-size:15px;margin-top:10px">${br==='검'?'검 — 초식':br==='기'?'기 — 내공':'몸 — 근골'}</h1>`;
    for(const n of L.filter(x=>x[1]===br)){const own=!!t[n[0]],pre=!n[5]||t[n[5]],key=!n[6]||(M&&(M.brk||0)>=n[6]),can=!own&&pre&&key&&G.ins>=n[4];
      h+=`<div class="rgl" style="${own?'outline:1px solid '+N.c:pre&&key?'':'opacity:.5'}">${own?`<b style="color:${N.c}">✓ ${n[2]}</b>`:`<button data-tn="${n[0]}" ${can?'':'disabled'}>깨달음 ${n[4]}</button><b ${n[6]?'style="color:#ffe45a"':''}>${n[2]}</b>`}<small>${n[3]}${n[6]&&!key?` · <span style="color:#ffe45a">한계돌파 ${n[6]}단계가 열쇠</span>`:''}${!pre?' · 앞 칸을 먼저':''}</small></div>`}}
  return h}

/* 방에 들어가면 내공 +30 (토납법·태극검·축기 반지 — 초식 판에서는 '방을 깰 때 +6~8' 대신, 사용자 12/23) */
{const e0=rgEnter;rgEnter=function(W,i){const R=W.run,r=e0.apply(this,arguments);if(R&&R.neo&&R.mod&&R.mod.roomNq){const rm=R.rooms[R.cur];if(rm&&!rm.clr&&(rm.type==='fight'||rm.type==='elite'||rm.type==='boss'))R.nq=Math.min(R.nqMax,R.nq+30)}return r}}

/* 고르기·상점에서 짝이 되는 무공을 알려 준다 */
if(typeof rgItemH==='function'){const h0=rgItemH;rgItemH=function(id,R){const h=h0.apply(this,arguments),i=R&&R.neo&&RG_ART[id]?neoMixFor(R,id):null;return i==null?h:h+`<small style="color:#ffd24a">합일 짝 — ${neoName(R,i)}(${NEO_MIXL}성 이상)와 합쳐진다</small>`}}
