/* ───────── 계열·문파·인물 45명·무기 ─────────
   이름·기술·수치·고유 능력은 모두 Claude가 지은 것(사용자 확정 아님). 문파당 ★5·★4·★3 한 명씩.
   그림은 강호외전 도트: ★5=여 제자(F) · ★4=장로(M) · ★3=젊은 제자(D). 소림은 전원 남자. */
const ELEM={buddha:{n:'불가',c:'#f0c040',beats:'demon'},demon:{n:'마도',c:'#d0506a',beats:'dao'},dao:{n:'도가',c:'#6fc3e8',beats:'sword'},
  sword:{n:'검문',c:'#9fe0a0',beats:'outer'},outer:{n:'세외',c:'#c9a0f0',beats:'buddha'}};
function elemMul(a,d){if(!a||!d)return 1;if(ELEM[a].beats===d)return 1.3;if(ELEM[d].beats===a)return .75;return 1}

/* 기본 공격 한 번: w 뜸·d 전체 길이·mul 배율·spd 탄 빠르기·rng 사거리·r 탄 크기·fan 갈래·pierce 꿰뚫기·kb 밀치기·fin 마무리
   heavy 강타(권·도·봉의 마무리) · prc 꿰뚫는 일격(찌르기 마무리, beam은 모두) — 연계에 쓰인다(30_world.js의 hurtFoe) */
const H=(w,d,mul,spd,rng,r,o)=>Object.assign({w,d,mul,spd,rng,r,pierce:1,kb:5,fx:'slash'},o);
const COMBO={
  swift:[H(.07,.22,.72,230,78,8),H(.07,.22,.72,230,78,8),H(.07,.24,.8,230,78,8,{fan:[-.22,.22]}),H(.14,.42,1.7,250,110,11,{fin:1,kb:18})],
  sword:[H(.09,.27,.9,220,84,9),H(.09,.27,.9,220,84,9),H(.15,.44,1.85,240,112,12,{fin:1,kb:18})],
  thrust:[H(.08,.25,.82,330,124,5,{fx:'thrust'}),H(.08,.25,.82,330,124,5,{fx:'thrust'}),H(.15,.45,1.9,360,150,7,{fx:'thrust',fin:1,kb:14,prc:1})],
  palm:[H(.10,.30,.95,170,62,9,{kb:10,fx:'palm'}),H(.10,.30,.95,170,62,9,{kb:10,fx:'palm'}),H(.16,.46,1.9,150,84,14,{kb:30,fin:1,fx:'palm',heavy:1})],
  blade:[H(.12,.35,1.15,190,66,12,{kb:9}),H(.12,.35,1.15,190,66,12,{kb:9}),H(.18,.5,2.3,190,82,16,{fin:1,kb:26,heavy:1})],
  dart:[H(.08,.26,.62,260,140,4,{pierce:0,kb:3,fx:'needle'}),H(.08,.26,.62,260,140,4,{pierce:0,kb:3,fx:'needle'}),H(.12,.4,.62,260,140,4,{pierce:0,kb:6,fx:'needle',fan:[-.28,-.14,0,.14,.28],fin:1})],
  staff:[H(.11,.33,1.0,180,58,14,{kb:14}),H(.11,.33,1.0,180,58,14,{kb:14}),H(.17,.48,2.0,170,70,18,{fin:1,kb:34,heavy:1})],
  ice:[H(.09,.28,.74,220,116,5,{pierce:0,fx:'shard',slow:.25}),H(.09,.28,.74,220,116,5,{pierce:0,fx:'shard',slow:.25}),H(.14,.42,.7,220,116,5,{pierce:0,fx:'shard',slow:.4,fan:[-.2,0,.2],fin:1})]};
const BASE={swift:[1050,118,32,70,130],sword:[1100,115,36,66,130],thrust:[1000,120,30,66,150],palm:[1450,86,58,60,120],blade:[1250,110,42,62,115],dart:[920,100,28,66,150],staff:[1350,96,50,62,110],ice:[980,104,30,64,140]};
const STAR_K={5:1,4:.9,3:.8};

/* 문파: 계열·무기 종류·기본 무공 모양·색·그림 앞머리 */
const SECT={
  hua:{n:'화산',elem:'dao',wt:'sword',st:'swift',c:'#f29ab8',art:'ch_hua'},
  jong:{n:'종남',elem:'dao',wt:'sword',st:'sword',c:'#7fb0e8',art:'ch_jong'},
  wudang:{n:'무당',elem:'dao',wt:'sword',st:'sword',c:'#b8d8f0',art:'ch_wudang'},
  shaolin:{n:'소림',elem:'buddha',wt:'gaunt',st:'palm',c:'#f0a040',art:'ch_shaolin'},
  emei:{n:'아미',elem:'buddha',wt:'gaunt',st:'palm',c:'#f0c040',art:'ch_emei'},
  kunlun:{n:'곤륜',elem:'sword',wt:'sword',st:'sword',c:'#a8e0f0',art:'ch_kunlun'},
  cheongseong:{n:'청성',elem:'sword',wt:'sword',st:'swift',c:'#8fe0a0',art:'ch_cheongseong'},
  jeomchang:{n:'점창',elem:'sword',wt:'sword',st:'thrust',c:'#f08070',art:'ch_jeomchang'},
  gongdong:{n:'공동',elem:'sword',wt:'gaunt',st:'palm',c:'#e0c060',art:'ch_gongdong'},
  demon:{n:'천마신교',elem:'demon',wt:'blade',st:'blade',c:'#b46be0',art:'ch_demon'},
  blood:{n:'혈교',elem:'demon',wt:'blade',st:'blade',c:'#e04050',art:'ch_blood'},
  sado:{n:'사도련',elem:'demon',wt:'dart',st:'dart',c:'#d0a060',art:'ch_sado'},
  ice:{n:'북해빙궁',elem:'outer',wt:'sword',st:'ice',c:'#a0d8ff',art:'ch_ice'},
  beggar:{n:'개방',elem:'outer',wt:'staff',st:'staff',c:'#c8b080',art:'ch_beggar'},
  tang:{n:'사천당가',elem:'outer',wt:'dart',st:'dart',c:'#8fe36a',art:'ch_tang'}};

/* 기술·궁극기는 작은 동작(prim)을 시간순으로 늘어놓은 것. [때(초), 동작, 값] — 동작의 뜻은 30_world.js의 PRIM 참고
   ring 주위 타격 · beam 앞으로 일직선 · shots 탄 여러 발 · dash/dashHit 꿰뚫고 지나가기 · zone 장판 · buff 자기 강화 · heal/shield
   blink 적 뒤로 이동 · cost 제 체력 깎기 · maki 마기 폭발 · parry 받아넘기기 · pull 끌어당기기 · cuts 여러 번 베기(아래 도우미가 ring 여러 개로 편다) */
const cuts=(t0,n,gap,r,mul,o)=>{const a=[];for(let i=0;i<n;i++)a.push([t0+i*gap,'ring',Object.assign({r,mul,cut:1,quiet:1},o)]);return a};
const SK=(n,cd,d,dur,tl,o)=>Object.assign({n,cd,d,dur,tl},o);
const UL=(n,d,dur,tl,o)=>Object.assign({n,d,dur,tl,inv:dur+.4},o);
/* 문파 기본 기술·궁극기 (★3이 쓰고, ★4는 궁극기만 물려받는다) */
const SECT_SK={
  hua:SK('매화검기',6,'세 갈래 검기를 날린다',.3,[[.12,'shots',{n:3,fan:.22,spd:250,rng:120,r:10,mul:1.5,pierce:1}]]),
  jong:SK('종남일섬',6,'앞으로 곧게 벤다',.3,[[.14,'beam',{len:100,w:10,mul:2.3}]]),
  wudang:SK('유운',7,'주위를 밀쳐 균형을 무너뜨리고 보호막을 두른다',.36,[[.14,'ring',{r:48,mul:1.5,kb:24,unb:4}],[.14,'shield',{pct:.12,T:5}]]),
  shaolin:SK('나한권',7,'주먹 바람으로 앞을 강하게 때린다(경직이 쌓인다)',.34,[[.16,'beam',{len:80,w:12,mul:2.0,heavy:1,noprc:1,fx:'palm'}]]),
  emei:SK('금정면장',7,'주위를 밀쳐 내고 탄을 지운다',.38,[[.14,'ring',{r:50,mul:1.6,kb:26,clear:60}]]),
  kunlun:SK('분광',6,'앞으로 꿰뚫고 지나간다',.24,[[0,'dash',{spd:330,inv:.4}],[.24,'dashHit',{w:20,mul:2.1,stag:1}]]),
  cheongseong:SK('청풍',7,'잠시 공격이 빨라진다',.2,[[.05,'buff',{haste:.3,T:5}]]),
  jeomchang:SK('사일',6,'멀리까지 꿰뚫는 찌르기',.32,[[.15,'beam',{len:140,w:7,mul:2.3}]]),
  gongdong:SK('복마권',7,'앞을 강하게 쳐서 방어를 깎는다',.34,[[.16,'beam',{len:70,w:14,mul:1.9,ddn:.22,ddnT:6,heavy:1,noprc:1,fx:'palm'}]]),
  demon:SK('마기 폭발',6,'쌓인 마기를 터뜨린다. 마기가 많을수록 세다',.36,[[.15,'maki',{r:58,mul:1.3,per:.5}]]),
  blood:SK('혈참',6,'제 체력을 깎아 크게 베고 출혈을 건다',.34,[[0,'cost',{hp:.06}],[.15,'shots',{n:1,fan:0,spd:210,rng:90,r:16,mul:2.4,pierce:1,bleed:.3}]]),
  sado:SK('암습',6,'적 뒤로 돌아가 찌른다',.3,[[0,'blink',{rng:130}],[.12,'ring',{r:30,mul:2.2,stag:1}]]),
  ice:SK('빙침',7,'얼음 침 다섯 발. 맞으면 느려진다',.32,[[.12,'shots',{n:5,fan:.16,spd:230,rng:130,r:5,mul:.8,slow:.4,fx:'shard'}]]),
  beggar:SK('횡소',7,'봉으로 넓게 쓸어 밀쳐 낸다',.38,[[.16,'ring',{r:56,mul:1.9,kb:36,heavy:1}]]),
  tang:SK('독침 난사',7,'독침 일곱 발을 뿌린다',.32,[[.12,'shots',{n:7,fan:.13,spd:260,rng:140,r:4,mul:.6,psn:.3,fx:'needle'}]])};
const SECT_UL={
  hua:UL('낙매분분','주위의 적을 여러 번 벤다',1.0,[...cuts(.12,5,.13,96,.95),[.85,'ring',{r:96,mul:1.9,kb:18,clear:100}]],{hide:1}),
  jong:UL('천하삼십육검','앞으로 큰 검기를 세 번 내보낸다',.9,[[.15,'beam',{len:130,w:14,mul:2.2}],[.4,'beam',{len:130,w:14,mul:2.2}],[.65,'beam',{len:150,w:18,mul:3.2,clear:90}]]),
  wudang:UL('태극검진','적을 끌어당겨 균형을 무너뜨리고 한꺼번에 벤다',.9,[[.1,'pull',{r:110}],[.45,'ring',{r:70,mul:5.2,kb:20,unb:4,clear:110}]]),
  shaolin:UL('복마장','넓게 터뜨려 오래 기절시킨다',.8,[[.3,'ring',{r:92,mul:4.6,stun:1.8,kb:24,heavy:1,clear:130,fill:1}]]),
  emei:UL('불광보조','넓게 터뜨리고 아군 모두를 조금 회복시킨다',.8,[[.3,'ring',{r:96,mul:4.2,kb:24,clear:140,fill:1}],[.3,'heal',{pct:.15,all:1}]]),
  kunlun:UL('운룡구천','보이지 않게 움직이며 여러 번 벤다',1.0,[...cuts(.1,6,.12,100,.9),[.85,'ring',{r:100,mul:1.6,clear:100}]],{hide:1}),
  cheongseong:UL('청풍십삼식','빠르게 열 번 벤다',1.0,[...cuts(.08,10,.085,84,.62),[.95,'ring',{r:84,mul:1.0,clear:90}]]),
  jeomchang:UL('관일','끝까지 꿰뚫는 한 줄기',.8,[[.35,'beam',{len:200,w:16,mul:6.4,clear:60}]]),
  gongdong:UL('칠상권','일곱 번 쳐서 방어를 크게 깎는다',1.0,[...cuts(.1,7,.11,62,.82,{ddn:.3,ddnT:7,fx:'palm'}),[.9,'ring',{r:62,mul:1.4,kb:26,heavy:1,clear:80}]]),
  demon:UL('마염','마기를 넓게 터뜨리고 마기를 가득 채운다',.8,[[.32,'ring',{r:104,mul:5.0,kb:20,clear:120,fill:1}],[.34,'gauge',{n:5}]]),
  blood:UL('혈하','제 체력을 깎아 넓게 베고 깊은 출혈을 건다',.8,[[0,'cost',{hp:.1}],[.32,'ring',{r:104,mul:5.2,bleed:.6,bleedT:7,clear:110,fill:1}]]),
  sado:UL('천라지망','사방으로 비수를 뿌린다',.8,[[.2,'shots',{n:14,ring:1,spd:250,rng:150,r:4,mul:.85,pierce:1,fx:'needle'}],[.5,'shots',{n:14,ring:1,off:.22,spd:250,rng:150,r:4,mul:.85,pierce:1,fx:'needle'}]]),
  ice:UL('빙천','넓게 얼린다',.8,[[.32,'ring',{r:112,mul:4.0,frz:2.2,clear:130,fill:1}]]),
  beggar:UL('항룡','용의 기운을 앞으로 내지른다',.8,[[.34,'beam',{len:130,w:26,mul:5.6,kb:40,heavy:1,noprc:1,clear:90,fx:'palm'}]]),
  tang:UL('만천화우','넓은 범위에 강한 독을 건다',.8,[[.32,'ring',{r:130,mul:2.8,psn:.6,psnT:7,ddn:.25,ddnT:7,clear:100,fill:1}]])};

/* 인물. [문파, 별, 이름, 성별, 고유 능력{n,d,k,v}, 기술(없으면 문파 것), 궁극기(없으면 문파 것), 그 밖]
   ★5는 한 명에 장치 하나(dev에 설명): stk 중첩 · form 변신 · mode 켜고 끄기 · assist 교체해도 따라오는 지원 · field 장판 · turret 설치물 · mark 표식 …
   ★4는 지원 특화: out… 나갈 때 다음 사람을 돕는다 · team… 편성에 있기만 해도 아군 모두에게 걸린다.   ★3은 단순한 조건부 피해.
   고유 능력의 값(v)은 돌파 1·3·5단계에서 15%·30%·50% 커진다. k의 뜻은 30_world.js 참고 */
const P=(n,k,v,d)=>({n,k,v,d});
const ROSTER=[
 // ── 화산: 기본 공격이 적에게 매화흔을 쌓는다 ──
 ['hua',5,'매설화','여',P('잔매','extraCut',1.3,'적을 쓰러뜨리면 가까운 적을 바로 한 번 더 벤다'),
   SK('매화분분',6,'앞으로 꿰뚫고 지나가며 벤다. 지나는 동안 무적',.24,[[0,'dash',{spd:340,inv:.4}],[.24,'dashHit',{w:20,mul:2.4,stag:1}]]),
   UL('이십사수매화검','쌓인 매화만큼 주위를 여러 번 벤다. 그동안 무적',1.75,[[.1,'stackCuts',{base:5,per:3,r:104,mul:.95,end:2.2}],[.1,'assist',{k:'echo',T:10,mul:.55,icd:.45,name:'매화 검기'}]],{hide:1}),
   {id:'maeseolhwa',stk:{n:24,name:'매화',on:'hit'},dev:'벨 때마다 매화가 쌓인다(24까지). 궁극기는 쌓인 만큼 더 많이 벤다(5~13번). 그 뒤 10초 동안은 교체해도 아군의 공격에 매화 검기가 따라 나간다'}],
 ['hua',4,'청허자','남',P('매향','outCrit',.15,'교체해 나갈 때, 다음 사람의 치명 확률 +15% (6초)'),SK('낙매검',6,'꿰뚫는 검기 다섯 갈래',.32,[[.13,'shots',{n:5,fan:.17,spd:250,rng:126,r:10,mul:1.25,pierce:1}]])],
 ['hua',3,'유청','남',P('패기','killQi',8,'적을 쓰러뜨리면 기 +8')],
 // ── 종남 ──
 ['jong',5,'연소군','여',P('일점홍','critDmg',.4,'치명 피해 +40%'),
   SK('유성추월',6,'앞으로 곧게 벤다',.3,[[.14,'beam',{len:118,w:11,mul:2.4}]]),
   UL('천하삼십육검 · 진','큰 검기 네 번. 모두 치명타',1.1,[[.15,'beam',{len:130,w:14,mul:1.9,crit:1}],[.38,'beam',{len:130,w:14,mul:1.9,crit:1}],[.61,'beam',{len:130,w:14,mul:1.9,crit:1}],[.9,'beam',{len:160,w:20,mul:3.0,crit:1,clear:90}]]),
   {stk:{n:5,name:'검의',on:'crit'},sk2:SK('유성추월 · 극',0,'',.34,[[.14,'beam',{len:170,w:22,mul:4.8,crit:1,clear:60}]]),dev:'치명타마다 검의가 쌓인다(5까지). 다 차면 다음 기술이 훨씬 크고 강한 일섬으로 바뀌고, 쉬는 시간 없이 바로 쓸 수 있다'}],
 ['jong',4,'현진자','남',P('전공','outAtk',.18,'교체해 나갈 때, 다음 사람의 피해 +18% (6초)'),SK('태을분광',6,'꿰뚫는 검기 다섯 갈래',.32,[[.13,'shots',{n:5,fan:.15,spd:260,rng:130,r:9,mul:1.2,pierce:1}]])],
 ['jong',3,'장평','남',P('선수','firstHit',.35,'적을 처음 때릴 때 피해 +35%')],
 // ── 무당: 기술과 마무리 일격이 적의 균형을 무너뜨린다(실중) ──
 ['wudang',5,'운소','여',P('이유제강','justTeam',.25,'받아넘기기나 간발 회피에 성공하면 6초 동안 아군 모두 피해 +25%'),
   SK('태극 · 유운',5,'잠깐 자세를 잡는다. 그동안 맞으면 피해 없이 받아넘겨 주위를 크게 되치고 균형을 무너뜨린다',.5,[[0,'parry',{T:.5,r:64,mul:3.4,unb:5,kb:16}]]),
   UL('태극혜검','적을 끌어당겨 균형을 무너뜨리고 한꺼번에 벤 뒤 보호막을 두른다',1.0,[[.1,'pull',{r:120}],[.5,'ring',{r:76,mul:5.6,kb:20,unb:5,clear:120,fill:1}],[.5,'shield',{pct:.2,T:8}]]),
   {dev:'받아넘기기: 기술을 쓴 직후 0.5초 안에 맞으면 피해를 받지 않고 크게 되친다. 성공하면 아군 모두가 강해진다'}],
 ['wudang',4,'청명진인','남',P('호신강기','outShield',.14,'교체해 나갈 때, 다음 사람에게 보호막(최대 체력의 14%, 6초)'),SK('양의검',7,'주위를 두 번 베어 균형을 무너뜨리고 보호막을 두른다',.5,[[.12,'ring',{r:50,mul:1.2,kb:10}],[.34,'ring',{r:54,mul:1.5,kb:24,unb:4}],[.34,'shield',{pct:.15,T:6}]])],
 ['wudang',3,'송한','남',P('제운종','dodgeCd',.3,'회피 뒤 쉬는 시간 -30%')],
 // ── 소림: 강타가 적의 경직을 쌓고, 다 차면 기절 ──
 ['shaolin',5,'무진 대사','남',P('항마','vsStun',.35,'기절하거나 얼어붙은 적에게 피해 +35%'),
   SK('백보신권',6,'멀리까지 주먹 바람을 내지른다. 경직을 크게 쌓는다',.34,[[.16,'beam',{len:124,w:13,mul:2.5,heavy:1,noprc:1,fx:'palm'}]]),
   UL('나한복마','넓게 터뜨려 오래 기절시키고 주먹을 퍼붓는다',1.3,[[.3,'ring',{r:96,mul:2.6,stun:2.2,heavy:1,clear:130,fill:1}],...cuts(.5,5,.13,96,.55,{fx:'palm'})]),
   {grog:1.7,dev:'강타(마무리 일격·기술)가 적의 경직을 다른 소림 제자보다 1.7배 빨리 쌓는다. 경직이 다 차면 적이 기절한다'}],
 ['shaolin',4,'혜각','남',P('사자후','outStun',.9,'교체해 나갈 때, 다음 사람이 들어오며 주위 적을 0.9초 기절시킨다'),SK('금종조',8,'단단한 보호막을 두르고 주위를 강하게 밀쳐 낸다',.4,[[.12,'shield',{pct:.3,T:6}],[.14,'ring',{r:46,mul:1.3,kb:26,heavy:1,clear:56}]])],
 ['shaolin',3,'법진','남',P('철포삼','dr',.1,'받는 피해 -10%')],
 // ── 아미: 기술과 마무리 일격이 적을 불광으로 물들인다 ──
 ['emei',5,'정혜','여',P('보살행','revive',1,'아군이 처음 쓰러질 때 한 번 되살린다 (쉬면 다시 채워짐)'),
   SK('불광호체',8,'보호막을 두르고 주위를 밀쳐 낸다. 주위의 적 탄을 지운다',.42,[[.14,'shield',{pct:.25,T:6}],[.14,'ring',{r:54,mul:1.8,kb:28,stag:1,clear:64}]]),
   UL('금정불광','넓게 터뜨리고 그 자리에 불광 장판을 깐다',.8,[[.3,'ring',{r:100,mul:4.4,kb:30,clear:150,fill:1}],[.3,'heal',{pct:.1,all:1}],[.3,'field',{r:74,T:10,heal:.03,atk:.2}]]),
   {id:'jeonghye',dev:'궁극기가 10초 동안 불광 장판을 남긴다. 그 안에 서 있는 아군은 계속 회복되고 피해 +20%. 교체해도 장판은 남는다'}],
 ['emei',4,'정현 사태','여',P('자비','swapHeal',.06,'교체해 들어올 때 아군 모두 체력 6% 회복'),SK('불광보조',8,'주위를 치고 아군 모두를 조금 회복시킨다',.4,[[.14,'ring',{r:50,mul:1.4,kb:20}],[.14,'heal',{pct:.1,all:1}]])],
 ['emei',3,'혜운','남',P('공양','killHeal',.03,'적을 쓰러뜨리면 체력 3% 회복')],
 // ── 곤륜 ──
 ['kunlun',5,'설연','여',P('운룡','killReset',1,'적을 쓰러뜨리면 기술을 바로 다시 쓸 수 있다'),
   SK('운룡대팔식',5,'적 뒤로 순식간에 돌아가 벤다. 떠난 자리의 잔영이 뒤따라 한 번 더 벤다',.26,[[0,'blink',{rng:140,inv:.3}],[.1,'ring',{r:34,mul:2.2,stag:1}],[.1,'shadow',{mul:1.6,delay:.4}]]),
   UL('운룡구천','보이지 않게 움직이며 여덟 번 베고 크게 마무리한다',1.3,[...cuts(.1,8,.12,108,.92),[1.1,'ring',{r:108,mul:2.4,kb:20,clear:110}]],{hide:1}),
   {dev:'기술을 쓰면 떠난 자리에 잔영이 남아 한 번 더 벤다. 적을 쓰러뜨릴 때마다 기술을 바로 다시 쓸 수 있어, 약한 적 사이를 계속 옮겨 다닌다'}],
 ['kunlun',4,'백운자','남',P('순풍','outHaste',.3,'교체해 나갈 때, 다음 사람의 공격이 빨라진다 (+30%, 5초)'),SK('분광착영',5,'꿰뚫고 지나갔다가 한 번 더 벤다',.42,[[0,'dash',{spd:330,inv:.5}],[.24,'dashHit',{w:20,mul:1.8,stag:1}],[.3,'ring',{r:40,mul:1.3}]])],
 ['kunlun',3,'한소','남',P('원견','far',.15,'멀리 있는 적에게 피해 +15%')],
 // ── 청성 ──
 ['cheongseong',5,'청아','여',P('쾌검','atkUp',.18,'기본 공격 피해 +18%'),
   SK('청풍검무',7,'주위를 베고 6초 동안 공격이 빨라진다',.3,[[.1,'ring',{r:44,mul:1.5}],[.1,'buff',{haste:.3,T:6}]]),
   UL('청풍십삼식 · 극','주위를 베고 8초 동안 쾌검 상태가 된다',.7,[...cuts(.08,5,.085,90,.7),[.55,'ring',{r:90,mul:1.6,clear:100}],[.55,'form',{T:8,haste:.9}]]),
   {form:{twin:1},dev:'궁극기를 쓰면 8초 동안 쾌검 상태 — 기본 공격이 거의 두 배 빨라지고 검기가 두 갈래로 나간다'}],
 ['cheongseong',4,'송풍자','남',P('여세','outQi',12,'교체해 나갈 때, 다음 사람의 기 +12'),SK('삼연격',5,'검기를 세 번 잇달아 날린다',.5,[[.08,'shots',{n:1,spd:260,rng:120,r:10,mul:1.2,pierce:1}],[.22,'shots',{n:1,spd:260,rng:120,r:10,mul:1.2,pierce:1}],[.36,'shots',{n:1,spd:260,rng:120,r:11,mul:1.5,pierce:1}]])],
 ['cheongseong',3,'임결','남',P('연격','atkUp',.1,'기본 공격 피해 +10%')],
 // ── 점창: 찌르기는 꿰뚫는 일격 ──
 ['jeomchang',5,'화예','여',P('검인','sealBurst',2.2,'검인이 찍힌 적을 마무리 일격으로 찌르면 꿰뚫으며 주위까지 터진다'),
   SK('사일검',6,'화면 끝까지 꿰뚫는 찌르기. 맞은 적에게 검인을 남긴다',.32,[[.15,'beam',{len:170,w:8,mul:2.6,seal:8}]]),
   UL('관일 · 낙양','끝까지 꿰뚫는 한 줄기. 맞은 적 모두에게 검인을 남긴다',.9,[[.4,'beam',{len:220,w:18,mul:6.6,seal:8,clear:70}]]),
   {dev:'기술과 궁극기가 적에게 검인을 남긴다(8초). 검인이 찍힌 적을 마무리 일격으로 찌르면 방어를 무시하는 폭발이 일어나 주위 적까지 다친다'}],
 ['jeomchang',4,'창해자','남',P('점혈','outDdn',.2,'교체해 나갈 때, 주위 적의 방어를 20% 깎는다 (5초)'),SK('연환삼섬',6,'세 갈래 찌르기',.34,[[.14,'beam',{len:120,w:7,mul:1.25,ang:-.2}],[.14,'beam',{len:130,w:7,mul:1.25}],[.14,'beam',{len:120,w:7,mul:1.25,ang:.2}]])],
 ['jeomchang',3,'도현','남',P('원견','far',.14,'멀리 있는 적에게 피해 +14%')],
 // ── 공동 ──
 ['gongdong',5,'금아','여',P('파쇄','breaker',.15,'기술과 마무리 일격이 방어를 15%씩 깎아 쌓는다. 6할까지 쌓이면 무방비 — 6초 동안 누가 때려도 피해 +40%'),
   SK('칠상권',6,'제 체력을 조금 깎아 주위를 강하게 친다',.36,[[0,'cost',{hp:.04}],[.15,'ring',{r:50,mul:2.4,kb:16,heavy:1,brk:1.5,fx:'palm'}]]),
   UL('복마신권','아홉 번 치고 크게 마무리한다',1.3,[...cuts(.1,9,.11,66,.8,{brk:.34,fx:'palm'}),[1.15,'ring',{r:70,mul:2.2,kb:30,heavy:1,brk:1,clear:90}]]),
   {dev:'때릴수록 적의 방어가 쌓여 깎인다. 다 깎이면 적이 무방비가 되어 6초 동안 아군 누구에게든 피해를 4할 더 받는다'}],
 ['gongdong',4,'철장 노인','남',P('쇄골','ddnHit',.18,'마무리 일격이 적의 방어를 18% 깎는다'),SK('파산권',6,'앞을 넓게 강하게 쳐서 방어를 깎는다',.34,[[.16,'beam',{len:84,w:18,mul:2.1,ddn:.28,ddnT:6,heavy:1,noprc:1,fx:'palm'}]])],
 ['gongdong',3,'석우','남',P('근접','near',.13,'가까운 적에게 피해 +13%')],
 // ── 천마신교: 때리면 마기가 쌓이고(최대 5), 마기 하나마다 피해 +3%. 마기 폭발은 출혈을 터뜨린다(혈폭) ──
 ['demon',5,'흑련','여',P('흡성','lifesteal',.05,'입힌 피해의 5%만큼 체력을 빨아들인다'),
   SK('천마 · 마기 폭발',5,'쌓인 마기를 터뜨린다. 마기가 많을수록 크고 세다',.36,[[.15,'maki',{r:62,mul:1.5,per:.6,grow:6}]]),
   UL('천마강림','마기를 넓게 터뜨리고 9초 동안 천마의 모습이 된다',.9,[[.32,'ring',{r:110,mul:4.2,kb:22,maki:1,clear:130,fill:1}],[.34,'form',{T:9,ls:.06}]]),
   {id:'heukryeon',form:{maki:1,splash:{r:36,mul:.45}},dev:'궁극기를 쓰면 9초 동안 천마강림 — 마기가 가득 찬 채 줄지 않고, 기본 공격이 맞은 적 주위까지 휩쓸며, 피해를 더 빨아들인다'}],
 ['demon',4,'귀혼','남',P('흡혈진','outLs',.06,'교체해 나갈 때, 다음 사람이 입힌 피해의 6%를 빨아들인다 (6초)'),SK('마염참',6,'마기를 실은 큰 검기를 날리고 마기 2를 얻는다',.36,[[.15,'shots',{n:1,spd:210,rng:110,r:18,mul:2.4,pierce:1}],[.15,'gauge',{n:2}]])],
 ['demon',3,'야차','남',P('광기','lowHp',.22,'체력이 절반 아래일 때 피해 +22%')],
 // ── 혈교 ──
 ['blood',5,'적령','여',P('혈광','lowHp',.22,'체력이 절반 아래일 때 피해 +22%'),
   SK('혈마공',1,'혈마 상태를 켜고 끈다',.2,[[0,'toggle',{}]]),
   UL('혈하만리','제 체력을 깎아 넓게 베고 깊은 출혈을 건 뒤, 입힌 피해만큼 체력을 되찾는다',.9,[[0,'cost',{hp:.1}],[.34,'ring',{r:110,mul:5.4,bleed:.7,bleedT:8,clear:120,fill:1,ls:.12}]]),
   {mode:{drain:.022,dmg:.45,killHeal:.08,bleed:.3},dev:'기술로 혈마 상태를 켜고 끈다. 켜 두면 체력이 계속 줄지만 피해 +45%, 기본 공격이 출혈을 걸고, 적을 쓰러뜨리면 체력 8% 회복. 체력이 1할 아래로 떨어지면 저절로 꺼진다'}],
 ['blood',4,'혈수 노괴','남',P('혈향','teamVsBleed',.14,'편성에 있으면, 출혈 중인 적이 아군 누구에게든 피해를 14% 더 받는다'),SK('혈수인',6,'앞을 할퀴어 출혈을 걸고 체력을 빨아들인다',.34,[[.15,'beam',{len:80,w:16,mul:2.0,bleed:.4,ls:.15,noprc:1}]])],
 ['blood',3,'혈랑','남',P('열상','bleedHit',.2,'마무리 일격이 출혈을 건다')],
 // ── 사도련 ──
 ['sado',5,'야희','여',P('배후','back',.35,'적의 등 뒤에서 때리면 피해 +35%'),
   SK('암영표',1.2,'표식을 찍는다. 표식이 있을 때 다시 쓰면 그 적 뒤로 이동해 터뜨린다',.3,[[.05,'markPop',{rng:150,mul:3.4,cd:6}]]),
   UL('천라지망 · 살','사방으로 비수를 세 번 뿌린다',1.0,[[.15,'shots',{n:14,ring:1,spd:260,rng:160,r:4,mul:.85,pierce:1,fx:'needle'}],[.42,'shots',{n:14,ring:1,off:.22,spd:260,rng:160,r:4,mul:.85,pierce:1,fx:'needle'}],[.7,'shots',{n:18,ring:1,spd:280,rng:170,r:5,mul:1.0,pierce:1,fx:'needle'}]]),
   {dev:'기술을 한 번 쓰면 적에게 표식(8초)을 찍고, 다시 쓰면 그 적 등 뒤로 순간 이동해 터뜨린다. 표식 찍힌 적이 쓰러지면 기술을 바로 다시 쓸 수 있다'}],
 ['sado',4,'전노','남',P('셈','teamExecute',.15,'편성에 있으면, 체력이 3할 아래인 적이 아군 누구에게든 피해를 15% 더 받는다'),SK('금전표',6,'동전 아홉 닢을 부채꼴로 뿌린다',.32,[[.12,'shots',{n:9,fan:.11,spd:270,rng:130,r:4,mul:.6,fx:'needle'}]])],
 ['sado',3,'흑견','남',P('뒤치기','back',.2,'적의 등 뒤에서 때리면 피해 +20%')],
 // ── 북해빙궁: 느려진 적이 마무리 얼음침을 맞으면 언다. 얼어붙은 적은 강타를 맞으면 깨진다(쇄빙) ──
 ['ice',5,'설리','여',P('빙심','vsSlow',.3,'느려지거나 얼어붙은 적에게 피해 +30%'),
   SK('빙백신장',7,'얼음 안개를 깐다. 안에 있던 적은 바로 얼어붙고, 그 뒤로도 느려지며 계속 피해를 입는다',.34,[[.16,'zone',{r:50,T:5,mul:.38,slow:.5,frz0:2,col:'#a0d8ff',rng:130}]]),
   UL('빙천설지','넓게, 오래 얼린다',.9,[[.3,'ring',{r:120,mul:3.6,frz:3.2,clear:140,fill:1}]]),
   {shatter:1.5,dev:'넓게 오래 얼린다. 설리가 편성에 있으면 쇄빙(얼어붙은 적을 강타로 깨뜨리기)의 피해가 1.5배'}],
 ['ice',4,'한빙 노조','남',P('한기','teamVsSlow',.12,'편성에 있으면, 느려지거나 얼어붙은 적이 아군 누구에게든 피해를 12% 더 받는다'),SK('빙정',6,'꿰뚫는 얼음 창 세 갈래. 맞으면 잠깐 언다',.34,[[.14,'shots',{n:3,fan:.2,spd:240,rng:130,r:8,mul:1.4,pierce:1,frz:.9,fx:'shard'}]])],
 ['ice',3,'설동','남',P('냉기','vsSlow',.14,'느려지거나 얼어붙은 적에게 피해 +14%')],
 // ── 개방 ──
 ['beggar',5,'소소','여',P('난전','crowd',.07,'가까이 있는 적 하나마다 피해 +7% (다섯까지)'),
   SK('타구봉법',6,'봉으로 넓게 두 번 쓸어 밀쳐 낸다',.5,[[.14,'ring',{r:56,mul:1.4,kb:20}],[.36,'ring',{r:62,mul:1.9,kb:38,heavy:1}]]),
   UL('항룡십팔장','용의 기운을 앞으로 내지르고, 12초 동안 봉이 아군을 돕는다',.9,[[.34,'beam',{len:140,w:28,mul:5.0,kb:40,heavy:1,noprc:1,clear:100,fx:'palm'}],[.36,'assist',{k:'slam',T:12,mul:1.3,r:38,icd:.6,name:'타구'}]]),
   {dev:'궁극기 뒤 12초 동안은 교체해도, 아군이 마무리 일격을 맞힐 때마다 봉이 그 자리를 한 번 더 내려친다(강타)'}],
 ['beggar',4,'취걸','남',P('취보','outDr',.2,'교체해 나갈 때, 다음 사람이 받는 피해 -20% (6초)'),SK('취팔선',6,'비틀거리며 꿰뚫고 지나가 강하게 쓸어 친다',.44,[[0,'dash',{spd:300,inv:.5}],[.24,'dashHit',{w:22,mul:1.7,stag:1}],[.3,'ring',{r:48,mul:1.4,kb:30,heavy:1}]])],
 ['beggar',3,'왕소','남',P('밥심','killHeal',.04,'적을 쓰러뜨리면 체력 4% 회복')],
 // ── 사천당가 ──
 ['tang',5,'당화린','여',P('연독','psnSpread',1.4,'독 피해 +40%. 독에 걸린 적이 쓰러지면 독이 주위로 옮겨 간다'),
   SK('천기뇌',9,'독침을 쏘는 기관을 놓는다',.3,[[.15,'turret',{T:10,cd:.5,mul:.5,psn:.25,rng:130}]]),
   UL('만독천하','넓은 범위의 적 모두에게 강한 독을 걸고 방어를 깎는다',.8,[[.32,'ring',{r:140,mul:2.6,psn:.7,psnT:8,ddn:.3,ddnT:8,stag:1,clear:100,fill:1}]]),
   {dev:'기술로 기관을 놓으면 10초 동안, 교체해도 그 자리에서 독침을 계속 쏜다. 독에 걸린 적이 쓰러지면 독이 주위로 옮겨 간다'}],
 ['tang',4,'당노','남',P('독공','teamVsPsn',.12,'편성에 있으면, 독에 걸린 적이 아군 누구에게든 피해를 12% 더 받는다'),SK('폭우이화침',6,'독침 열두 발을 넓게 뿌린다',.34,[[.12,'shots',{n:12,fan:.1,spd:270,rng:140,r:4,mul:.55,psn:.3,fx:'needle'}]])],
 ['tang',3,'당경','남',P('맹독','psnUp',.5,'독 피해 +50%')]];
/* 연계: 서로 다른 사람·문파의 상태가 겹치면 터진다 (도움말 창에도 같은 글이 있다) */
const COMBOS=[['항마','기절한 적 + 아미의 불광','큰 추가 피해. 마도 적에게는 더 크다'],['이유제강','무당이 균형을 무너뜨린 적 + 강타','넘어져 오래 기절하고 추가 피해'],['매화난만','화산의 매화흔이 쌓인 적 + 꿰뚫는 일격','쌓인 만큼 한꺼번에 터진다'],
  ['파죽','방어가 깎인 적 + 꿰뚫는 일격','방어를 무시하고 반드시 치명타'],['합격','서로 다른 검객 둘이 4초 안에 같은 적을 벰','검기가 한 번 더 나간다'],
  ['쇄빙','얼어붙은 적 + 강타','얼음이 깨지며 큰 추가 피해'],['혈폭','출혈 중인 적 + 마기 폭발','남은 출혈 피해가 한꺼번에 들어간다'],['부식','독에 걸린 적 + 방어 깎기','독 피해가 두 배']];
const CHARS={},CHAR_IDS=[];
for(const r of ROSTER){const[sk,star,n,sex,pas,skl,ult,o]=r,S=SECT[sk],b=BASE[S.st],K=STAR_K[star],id=(o&&o.id)||sk+star;
  const art=sk==='tang'?S.art+star:S.art+(star===5?'F':star===4?'M':'D');
  CHARS[id]=Object.assign({id,n,sex,sk0:sk,sect:S.n,elem:S.elem,wt:S.wt,star,art,c:S.c,hp:Math.round(b[0]*K),atk:Math.round(b[1]*K),def:Math.round(b[2]*K),spd:b[3],aim:b[4],
    combo:COMBO[S.st],atkN:S.n+' '+WTYPE_N(S.wt),sk:skl||SECT_SK[sk],ult:ult||SECT_UL[sk],pas,dm:1,gauge:sk==='demon'?'마기':null},o);
  CHAR_IDS.push(id)}
function WTYPE_N(w){return{sword:'검법',gaunt:'권장',blade:'도법',dart:'암기',staff:'봉법'}[w]}
const START_TEAM=['hua3','emei3','demon3'];
/* 레벨: 사냥 경험치로 오른다(편성한 셋 모두 받는다). 레벨당 체력·공격 +8%, 방어 +2. 적은 레벨당 체력 +12%, 공격 +7%, 경험치 +15% */
const LV_MAX=40,DUN_LV=[5,5,6,7],DUN_REC=5,BRK_MAX=5;
function xpNeed(lv){return Math.round(50+50*Math.pow(lv-1,1.5))}
/* 뽑기(초빙): ★5 3% · ★4 17% · ★3 80%, 50번 안에 ★5 하나 보장. 겹치면 한계돌파(5단계까지), 다 찼으면 「깨달음」으로 바뀐다(무공 강화에 쓸 재료)
   돌파 한 단계마다 피해·체력이 오른다(BRK_DM·BRK_HP: ★5 +40%·+10%, ★4 +15%·+5%, ★3 +8%·+3%). 1·3·5단계에서는 고유 능력의 값이 15%·30%·50% 커진다(BRK_PV) */
const BRK_PV=[0,.15,.15,.3,.3,.5];
/* 궁극기 피해 배율(전원) — 기를 다 모아 쓰는 기술답게 */
const ULT_MUL=2;
/* 한계돌파 고유 효과: 1·3·5단계에 하나씩 열린다. ★5는 인물마다(BRK_FX), ★4·★3은 문파 공통(BRK_SECT).
   ult·sk·atk·all 피해 +% · cd 기술 재사용 배율 · qi 기 모이는 속도 +% · crit 치명 확률 + · cdm 치명 피해 + · dr 받는 피해 -% · ls 입힌 피해의 %만큼 회복
   refund 궁극기 뒤 기 환급 · fury [공격 +%, 초] 궁극기를 쓰면 · ultCd 궁극기를 쓰면 기술 재사용 초기화 · ultHeal 궁극기를 쓰면 모두 체력 % 회복 · ultShield 보호막 %
   stk 쌓임 +n · dur 지속 시간 +% · frz 빙결 +초 · exec 체력 30% 아래 적에게 +% · first 체력 70% 위 적에게 +% · killQi 쓰러뜨릴 때 기 */
const BRK_AT=[1,3,5];
/* 돌파 한 단계마다 오르는 피해·체력(별마다). ★5는 중복을 구하기 어려운 만큼 크게 오른다 */
const BRK_DM={5:.4,4:.15,3:.08},BRK_HP={5:.1,4:.05,3:.03};
const BRK_FX={
  maeseolhwa:[{stk:1},{sk:.4,cd:.7},{ult:.5,refund:40}],jong5:[{crit:.15},{cdm:.5},{ult:.5,ultCd:1}],wudang5:[{dr:.2},{cd:.6},{ult:.6,ultShield:.3}],
  shaolin5:[{atk:.25},{ult:.4,dr:.15},{fury:[.4,10],refund:30}],jeonghye:[{dur:.5},{ultHeal:.25},{ult:.6,refund:50}],kunlun5:[{cd:.7},{crit:.2,sk:.3},{ult:.6,ultCd:1}],
  cheongseong5:[{dur:.5},{atk:.3},{ult:.5,fury:[.3,8]}],jeomchang5:[{sk:.4},{first:.3},{ult:.8}],gongdong5:[{atk:.25},{exec:.4},{ult:.5,refund:40}],
  heukryeon:[{dur:.4},{ls:.06,sk:.3},{ult:.6,fury:[.4,9]}],blood5:[{ls:.05},{all:.15},{ult:.6,ultHeal:.3}],sado5:[{crit:.15},{sk:.5},{ult:.4,killQi:12}],
  ice5:[{frz:1},{dur:.5,sk:.4},{ult:.6,refund:40}],beggar5:[{dur:.5},{atk:.25,qi:.3},{ult:.5,fury:[.3,10]}],tang5:[{dur:.5},{sk:.5},{ult:.8,ultCd:1}]};
const BRK_SECT={
  hua:[{sk:.2},{crit:.1},{ult:.3}],jong:[{crit:.1},{cdm:.3},{ult:.3}],wudang:[{dr:.12},{cd:.8},{ult:.3}],shaolin:[{dr:.12},{atk:.15},{ult:.3}],emei:[{qi:.2},{dr:.12},{ult:.3}],
  kunlun:[{cd:.85},{sk:.2},{ult:.3}],cheongseong:[{atk:.12},{crit:.1},{ult:.3}],jeomchang:[{sk:.2},{first:.2},{ult:.3}],gongdong:[{atk:.12},{exec:.25},{ult:.3}],demon:[{sk:.2},{ls:.03},{ult:.3}],
  blood:[{ls:.03},{atk:.15},{ult:.3}],sado:[{crit:.1},{sk:.2},{ult:.3}],ice:[{frz:.5},{sk:.2},{ult:.3}],beggar:[{qi:.2},{atk:.15},{ult:.3}],tang:[{dur:.3},{sk:.2},{ult:.3}]};
const brkList=c=>BRK_FX[c.id]||BRK_SECT[c.sk0]||[];
function brkFx(c,brk){const o={};brkList(c).forEach((f,i)=>{if(brk<BRK_AT[i])return;for(const k in f){if(k==='cd')o.cd=(o.cd||1)*f.cd;else if(k==='fury')o.fury=f.fury;else o[k]=(o[k]||0)+f[k]}});return o}
const pc=v=>Math.round(v*100)+'%';
function brkText(f){const a=[];if(f.stk)a.push('쌓임이 '+(f.stk+1)+'배로 쌓인다');if(f.atk)a.push('기본 공격 피해 +'+pc(f.atk));if(f.sk)a.push('기술 피해 +'+pc(f.sk));if(f.ult)a.push('궁극기 피해 +'+pc(f.ult));if(f.all)a.push('모든 피해 +'+pc(f.all));
  if(f.cd)a.push('기술 재사용 시간 -'+pc(1-f.cd));if(f.qi)a.push('기가 '+pc(f.qi)+' 더 빨리 모인다');if(f.crit)a.push('치명타 확률 +'+pc(f.crit));if(f.cdm)a.push('치명타 피해 +'+pc(f.cdm));if(f.dr)a.push('받는 피해 -'+pc(f.dr));if(f.ls)a.push('입힌 피해의 '+pc(f.ls)+'만큼 체력 회복');
  if(f.dur)a.push('기술·궁극기 효과 지속 시간 +'+pc(f.dur));if(f.frz)a.push('얼리는 시간 +'+f.frz+'초');if(f.exec)a.push('체력 30% 아래인 적에게 피해 +'+pc(f.exec));if(f.first)a.push('체력 70% 위인 적에게 피해 +'+pc(f.first));if(f.killQi)a.push('적을 쓰러뜨리면 기 +'+f.killQi);
  if(f.refund)a.push('궁극기를 쓴 뒤 기 '+f.refund+' 환급');if(f.fury)a.push('궁극기를 쓰면 '+f.fury[1]+'초 동안 피해 +'+pc(f.fury[0]));if(f.ultCd)a.push('궁극기를 쓰면 기술 재사용이 바로 돌아온다');if(f.ultHeal)a.push('궁극기를 쓰면 모두 체력 '+pc(f.ultHeal)+' 회복');if(f.ultShield)a.push('궁극기를 쓰면 체력 '+pc(f.ultShield)+'만큼 보호막');return a.join(' · ')}
/* 무공 강화: 기본 공격(a)·기술(s)·궁극기(u)를 따로 1~6단계. 한 단계에 그 피해 +6%. 올릴 수 있는 상한 = 한계돌파 단계 + 1 (돌파를 해야 상한이 열리고, 재료로 뚫는다)
   재료: 2·3단계 깨달음+잔결(하) · 4·5단계 잔결(중) · 6단계 잔결(상)+그 인물 계열의 보구 조각 */
const MG_MAX=6,MG_STEP=.06,MG_LINE={a:'기본 공격',s:'기술',u:'궁극기'};
function mgCap(M){return Math.min(MG_MAX,M.brk+1)}
/* 수련: 깨달음으로 한 사람의 공격·체력·방어·치명타 확률(단계마다 +2%)을 올린다(줄마다 TR_MAX단계). n단계로 올리는 값 = 깨달음 n */
const TR_MAX=10,TR_LINE={a:'공격',h:'체력',d:'방어',c:'치명'},TR_V={a:.03,h:.04,d:3,c:.02},trCost=to=>to;
/* 5돌파한 사람이 또 나오면: ★5 선택권 조각 1(SHARD_PICK개 = 선택권 1장) · ★4 초빙패 1. 깨달음은 늘 받는다 */
const SHARD_PICK=3;
function mgCost(M,to){return to===2?{m_lo:3}:to===3?{m_lo:6}:to===4?{m_mid:5}:to===5?{m_mid:9}:{m_hi:8,['f_'+M.c.elem]:6}}
const GACHA={rate:{5:.05,4:.17},pity:40,start:30,pick:50,daily:20,run:6,hard:10,runCap:1,elite:2,insight:{3:1,4:3,5:10}}; // pick: 이만큼 뽑을 때마다 ★5 선택권 한 장 · daily: 하루 첫 접속 초빙패

/* ── 무기 ── 종류(wt)만 맞으면 누구나. tier 1 일반(제작) · 2 문파 보구(그 문파만, 조각 모아 제작 + 채주 상자에서 낮은 확률로 통째) · 3 강호 십대 신병(아직 없음)
   보구는 전부 같은 틀: 공격 +44 · 치명 확률 +10% · 치명 피해 +20% + 문파마다 한 줄(공격 관련). fx: crit·cd 치명 / atkB 기본 공격 · skB 기술 · ultB 궁극기 · dotB 독·출혈 피해 더하기 */
const WTYPE={sword:'검',gaunt:'권갑',blade:'도',dart:'암기',staff:'봉'};
/* 재료: 기본(어디서나) · 지방 특산 s_<지방>(그 지방 들판·던전) · 계열별 보구 조각 f_<계열>(던전마다 한 계열) · 깨달음(뽑기 중복) */
const MATS={ore:'철광석',steel:'정강',s_shaanxi:'섬서 청석',s_henan:'숭산 철목',s_hubei:'장강 한철',s_sichuan:'촉산 묵죽',s_hunan:'동정 반죽',s_guizhou:'귀주 혈옥',s_yunnan:'운남 자단목',s_guangxi:'계림 흑철',
  m_lo:'비급 잔결(하)',m_mid:'비급 잔결(중)',m_hi:'비급 잔결(상)',
  f_dao:'도가 보구 조각',f_buddha:'불가 보구 조각',f_sword:'검문 보구 조각',f_outer:'세외 보구 조각',f_demon:'마도 보구 조각',insight:'깨달음'};
const SPEC_WT={sword:'s_shaanxi',gaunt:'s_henan',blade:'s_hubei',dart:'s_sichuan',staff:'s_hunan'}; // 무기 종류마다 강화 4·5단계에 드는 특산
const ARM_MAX=7,BOGU_LINE={atkB:['기본 공격 피해',.15],skB:['기술 피해',.2],ultB:['궁극기 피해',.2],dotB:['독·출혈 피해',.3]};
const WEAPON={};
{const names={sword:['철검','정강검'],gaunt:['철권갑','정강권갑'],blade:['철도','정강도'],dart:['철침','정강비침'],staff:['박달봉','정강봉']};
 for(const t in names){WEAPON[t+'1']={n:names[t][0],wt:t,tier:1,atk:14,cost:{ore:6}};WEAPON[t+'2']={n:names[t][1],wt:t,tier:1,atk:30,cost:{ore:10,steel:4}}}
 const bogu={hua:['암향매화검','atkB'],jong:['종남고검','ultB'],wudang:['송문고검','skB'],shaolin:['금강권갑','skB'],emei:['금정불수갑','ultB'],kunlun:['운룡검','atkB'],cheongseong:['청풍검','atkB'],jeomchang:['사일검','ultB'],
   gongdong:['복마권갑','skB'],demon:['천마도','skB'],blood:['혈영도','dotB'],sado:['무영비','skB'],ice:['빙백검','ultB'],beggar:['타구봉','atkB'],tang:['폭우이화정','dotB']};
 for(const s in bogu){const[n,line]=bogu[s],L=BOGU_LINE[line],fx={crit:.1,cd:.2};fx[line]=L[1];
   WEAPON[s]={n,wt:SECT[s].wt,tier:2,sect:SECT[s].n,el:SECT[s].elem,atk:44,cost:{['f_'+SECT[s].elem]:30,steel:10},fx,d:`치명 확률 +10% · 치명 피해 +20% · ${L[0]} +${Math.round(L[1]*100)}%`}}}
/* 강호 십대 신병(tier 3): 문파 제한 없이 종류만 맞으면 누구나. 신병총에서 옛 주인의 망령을 이기면 한 자루씩.
   들면 무조건 치명타(fx.sure) · 그 사람이 가진 치명 확률의 절반(SB_CD)이 치명 피해로 · 신병마다 고유 효과 하나(fx.<키>, 30_world의 hurtFoe·justOk·killFoe·trySwap·궁극기에서 쓴다) */
const SB_CD=.5,SB={sb1:['추상(秋霜)','sword','frost','맞은 적이 느려지고, 느려진 적에게 피해 +20%'],sb2:['파산(破山)','gaunt','just','간발 회피·받아넘기기에 성공하면 5초 동안 피해 +40%'],
  sb3:['혈하(血河)','blade','blood','적을 쓰러뜨리면 5초 동안 공격 속도 +15% (세 번까지 쌓인다)'],sb4:['귀곡(鬼哭)','dart','plague','독·출혈에 걸린 적을 치면 둘레의 적에게 옮는다'],
  sb5:['진악(鎭嶽)','staff','mount','궁극기를 쓰면 모두의 체력 15% 회복 · 합격 게이지 +20'],sb6:['뇌정(雷霆)','gaunt','thunder','기본 공격이 네 번 맞을 때마다 둘레에 충격파'],
  sb7:['참룡(斬龍)','blade','dragon','우두머리·정예에게 피해 +30% · 체력 30% 아래인 적에게 다시 +30%'],sb8:['만천(滿天)','dart','rain','기본 공격이 맞으면 가까운 적 둘에게도 암기가 날아간다(피해 40%)'],
  sb9:['여의(如意)','staff','wish','교체해 들어올 때 충격파 · 기 +20'],sb10:['천하(天河)','sword','river','기본 공격이 세 번 맞을 때마다 꿰뚫는 검기가 날아간다']};
for(const k in SB){const[n,wt,ek,d]=SB[k];WEAPON[k]={n,wt,tier:3,atk:50,fx:{sure:1,[ek]:1},sb:d,d:'무조건 치명타 · 가진 치명 확률의 절반이 치명 피해로<br>'+d}}
function armAtk(k,plus){return Math.round(WEAPON[k].atk*(1+.15*plus))}
function upCost(k,plus){const w=WEAPON[k],n=plus+1;return w.tier===3?{steel:4*n,m_hi:n,s_guangxi:n>=4?n-3:0,s_yunnan:n>=6?3:0}:w.tier>=2?{steel:3*n,['f_'+w.el]:n>=3?3:0,s_guizhou:n>=4&&n<6?n-3:0,s_yunnan:n>=6?3:0,s_guangxi:n>=7?4:0}:{ore:4*n,steel:n>=3?n-2:0,[SPEC_WT[w.wt]]:n>=4&&n<6?(n-3)*2:0,s_yunnan:n>=6?3:0,s_guangxi:n>=7?4:0}}

/* ── 인연: ★5끼리 거미줄처럼 얽힌 사이. 한 팀에 인연인 두 사람이 있으면 둘 다 피해가 오르고(줄마다 BOND_DM), 합격 게이지가 차면 합동 필살기를 쓴다.
   [사람1, 사람2, 인연 이름, 합동기 이름, 한 줄 사연]. 같은 문파 사람끼리는 「동문」(SECT_DM)이고 문파 합동기(SECT_JOINT)를 쓴다 ── */
const BOND_DM=.15,SECT_DM=.1,HAP_HIT=.35,JOINT_MUL=16;
const BOND=[
  ['maeseolhwa','jong5','섬서쌍검','매화낙안','화산과 종남, 산 하나를 사이에 둔 맞수'],
  ['maeseolhwa','wudang5','매화와 태극','매화태극','빠른 검과 느린 검이 서로를 스승 삼았다'],
  ['maeseolhwa','heukryeon','숙적','흑백난무','화산에서 못다 가린 승부'],
  ['maeseolhwa','beggar5','술친구','취매화','화산 아래 주막에서 외상을 나눠 진 사이'],
  ['jong5','kunlun5','설산의 약속','설봉쌍비','곤륜 눈밭에서 다시 겨루기로 한 약속'],
  ['wudang5','shaolin5','태산북두','북두항마','소림과 무당, 강호의 두 기둥'],
  ['wudang5','cheongseong5','검의 길동무','송풍태극','함께 강호를 떠돌며 검을 물었다'],
  ['shaolin5','jeonghye','불문동도','금강불광','같은 부처를 모시는 두 산문'],
  ['shaolin5','beggar5','숭산의 밥손님','취권나한','소림 공양간을 드나드는 거지와 그걸 눈감아 주는 대사'],
  ['shaolin5','gongdong5','권법 문답','백보칠상','주먹으로만 주고받는 문답'],
  ['jeonghye','tang5','사천의 두 꽃','불광만천','아미와 당가, 사천을 나눠 가진 이웃'],
  ['jeonghye','cheongseong5','촉산의 벗','촉산쌍절','어릴 적 같은 산길을 오르내렸다'],
  ['jeonghye','blood5','구원과 피','혈련정토','살리려는 이와 피를 마시는 이'],
  ['cheongseong5','tang5','촉중 악동','청풍암우','성도 저잣거리를 뒤집어 놓던 두 말썽꾼'],
  ['kunlun5','ice5','눈의 자매','빙설연환','눈 속에서 자란 두 사람'],
  ['kunlun5','gongdong5','서역의 길','곤륜붕권','서역 가는 길목을 함께 지켰다'],
  ['jeomchang5','gongdong5','변방의 창과 주먹','사일파산','변방에서 등을 맞대고 싸웠다'],
  ['jeomchang5','tang5','남쪽 바람','점창우전','운남과 사천을 잇는 상단의 호위와 주인'],
  ['heukryeon','blood5','마도쌍화','혈마쌍무','마도에 핀 두 송이'],
  ['heukryeon','ice5','북해와 천산','빙마천강','서로의 영역을 넘지 않기로 한 맹약'],
  ['blood5','sado5','밤의 거래','혈야','값만 맞으면 손을 잡는 사이'],
  ['sado5','beggar5','저잣거리','흑백잡배','뒷골목 소문은 이 둘을 거친다'],
  ['sado5','tang5','독과 암기','만천암야','서로의 솜씨를 탐내는 사이'],
  ['jong5','wudang5','도문동도','태을양의','종남과 무당, 같은 도를 닦는 두 산'],
  ['jong5','jeomchang5','일점과 사일','유성사일','한 점을 찌르는 검끼리 서로를 알아보았다'],
  ['jong5','cheongseong5','쾌검 내기','유성청풍','누가 더 빠른지 아직 결판이 나지 않았다'],
  ['jeomchang5','sado5','값의 무게','암영사일','받은 값만큼만 움직이는 두 사람'],
  ['jeomchang5','beggar5','상단 길의 소문','취일','상단이 가는 길의 소문은 거지가 먼저 안다'],
  ['ice5','blood5','얼음과 피','빙혈','차가운 것과 뜨거운 것이 서로를 궁금해한다'],
  ['ice5','jeonghye','녹지 않는 손','불광빙심','얼어붙은 손을 끝내 잡아 준 사람'],
  ['ice5','wudang5','고요한 두 사람','유운빙백','말없이 차 한 잔을 나눌 수 있는 사이'],
  ['kunlun5','cheongseong5','장난꾸러기 둘','운룡청풍','만나면 누군가는 골탕을 먹는다'],
  ['gongdong5','beggar5','밥내기 싸움','항룡칠상','진 쪽이 밥을 사기로 했는데 둘 다 돈이 없다'],
  ['heukryeon','sado5','어둠의 거래','천마암영','마교의 일감은 사도련을 거친다'],
  ['blood5','tang5','독과 피','혈독','서로의 재료를 탐낸다']];
const SECT_JOINT={hua:'매화난만',jong:'천하삼분',wudang:'양의검진',shaolin:'나한진',emei:'금정불광',kunlun:'운룡쌍비',cheongseong:'청풍쌍검',jeomchang:'사일쌍검',gongdong:'복마쌍권',demon:'천마강림',blood:'혈하',sado:'암흑가',ice:'빙백쌍절',beggar:'타구진',tang:'만천화우'};
/* 두 사람 사이: 인연이면 {n,j,d,k:'bond',v}, 같은 문파면 {k:'sect'}, 아니면 null */
function bondOf(a,b){if(a===b||!CHARS[a]||!CHARS[b])return null;for(const e of BOND)if((e[0]===a&&e[1]===b)||(e[0]===b&&e[1]===a))return{a,b,n:e[2],j:e[3],d:e[4],k:'bond',v:BOND_DM};
  if(CHARS[a].sk0===CHARS[b].sk0)return{a,b,n:'동문',j:SECT_JOINT[CHARS[a].sk0],d:'같은 '+CHARS[a].sect+' 사람',k:'sect',v:SECT_DM};return null}
function teamBonds(ids){const o=[];for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const b=bondOf(ids[i],ids[j]);if(b)o.push(b)}return o}
function bondsOfChar(id){const o=[];for(const x of CHAR_IDS){const b=bondOf(id,x);if(b)o.push(Object.assign({o:x},b))}return o}

/* ── 진영 능력(★5만): 편성에 들어 있기만 하면 — 싸우지 않고 대기 중이어도 — 팀 전체에 걸린다. 한계돌파 5단계(풀돌)면 각성해 값이 두 배 ──
   crit 치명 확률 · cdm 치명 피해 · dr 받는 피해 감소 · hp 최대 체력 · regen 5초마다 체력 회복 · cd 기술 재사용 감소 · atk/sk/ult 그 공격의 피해 · first 체력 70% 위 적에게 · boss 우두머리에게 · ls 흡혈 · killQi 처치 때 모두의 기 · vsSlow 느려지거나 언 적에게 · qi 기 모이는 속도 */
const TEAM_PAS={maeseolhwa:['매향',{crit:.05}],jong5:['유성',{cdm:.15}],wudang5:['태극호신',{dr:.08}],shaolin5:['금강',{hp:.08}],jeonghye:['자비',{regen:.015}],kunlun5:['순풍',{cd:.08}],
  cheongseong5:['청풍',{atk:.1}],jeomchang5:['사일',{first:.08}],gongdong5:['파산',{boss:.08}],heukryeon:['마위',{ult:.1}],blood5:['혈맹',{ls:.015}],sado5:['암거래',{killQi:3}],
  ice5:['한기',{vsSlow:.1}],beggar5:['소문',{qi:.1}],tang5:['독문',{sk:.1}]};
function tpText(f,k){k=k||1;const a=[];if(typeof N3TP!=='undefined')for(const q in f)if(N3TP[q])a.push(N3TP[q](f[q]*k));if(f.crit)a.push('치명타 확률 +'+pc(f.crit*k));if(f.cdm)a.push('치명타 피해 +'+pc(f.cdm*k));if(f.dr)a.push('받는 피해 -'+pc(f.dr*k));if(f.hp)a.push('최대 체력 +'+pc(f.hp*k));if(f.regen)a.push('5초마다 체력 '+(f.regen*k*100).toFixed(1).replace('.0','')+'% 회복');
  if(f.cd)a.push('기술 재사용 시간 -'+pc(f.cd*k));if(f.atk)a.push('기본 공격 피해 +'+pc(f.atk*k));if(f.sk)a.push('기술 피해 +'+pc(f.sk*k));if(f.ult)a.push('궁극기 피해 +'+pc(f.ult*k));if(f.first)a.push('체력 70% 위인 적에게 피해 +'+pc(f.first*k));
  if(f.boss)a.push('우두머리에게 피해 +'+pc(f.boss*k));if(f.ls)a.push('입힌 피해의 '+(f.ls*k*100).toFixed(1).replace('.0','')+'%만큼 체력 회복');if(f.killQi)a.push('적을 쓰러뜨리면 모두의 기 +'+f.killQi*k);if(f.vsSlow)a.push('느려지거나 언 적에게 피해 +'+pc(f.vsSlow*k));if(f.qi)a.push('기가 '+pc(f.qi*k)+' 더 빨리 모인다');return a.join(' · ')}
/* 풀돌(★5 한계돌파 5단계) 궁극기 마무리 일격 「극의」의 배율 */
const GEUK_MUL=3;

/* ── 보유 보상: 가지고만 있어도 받는다. 문파 세 사람을 다 모으면 그 문파 사람의 피해 +HOLD.sect · 가진 사람 수(own)마다 모두 체력 +HOLD.v · 풀돌한 사람 수(max)마다 모두 공격 +HOLD.v ── */
const HOLD={sect:.05,v:.03,own:[10,20,30,45],max:[5,15,30]};
function holdOf(W){const ids=Object.keys(W.own),sect={};for(const sk in SECT)if(ids.filter(id=>CHARS[id].sk0===sk).length>=3)sect[sk]=1;const n=ids.length,mx=ids.filter(id=>W.own[id].brk>=BRK_MAX).length;
  return{sect,n,mx,hp:HOLD.own.filter(x=>n>=x).length*HOLD.v,atk:HOLD.max.filter(x=>mx>=x).length*HOLD.v}}
