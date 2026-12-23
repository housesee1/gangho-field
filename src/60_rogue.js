/* ── 로그라이크 시험판(12/8, 사용자 요청: "엔터 더 건전에 캐릭터 여러 개 있는 것이 무협 캐릭터로 바뀐다고 생각하자") ──
   ROGUE 가 켜진 빌드(rogue.html)에서만 쓴다. 기존 게임(field.html)은 W.run.rogue 가 없으니 아무것도 달라지지 않는다.
   한 판: 3층. 층마다 방 10개(시작·싸움 5·상점·보물·쉼터·우두머리)를 격자에 무작위로 잇는다(방 하나가 화면 하나 — 문으로 옆 방에 간다).
   한 명으로 시작(레벨 1) → 싸움 방을 깰 때마다 레벨 +1, 비급 셋 중 하나 → 쉼터에서 동료 합류(최대 셋) → 3층 우두머리를 잡으면 끝.
   주운 무공(쓰는 것, 내공 소모, 둘까지) · 비급(지니는 것) · 꼬리표 시너지 · 특별 조합. 수치는 전부 추정(봇으로만 재 봄).
   30_world.js 에는 한 줄짜리 갈고리만: rgStats·rgMul·rgHit·rgKill·rgJust·rgHurt·rgPre·rgClear·rgGo */
const RG_FOE_HP=[1.1,1.9,2.9,3.7,4.5,5.2],RG_FOE_ATK=[1.6,2.3,2.8,3,3.3,3.8],   /* 12/23 한 명 출전으로 바꾸며 다시 맞춤(전: 체력 1.1~7.8 · 공격 1.8~11.4) */   /* 12/20 사용자 "밸런스 너무 이상, 너무 쉽다 · 전체를 재 봐": 봇 15명×5판(/tmp/bal2.js) 깸 83%→65%, 우두머리 21~40초(층마다 그대로)→24·37·48·64·65초. 1~2층은 조금만, 3층부터 가파르게 (옛 [1,1.5,2,2.6,3.2,3.6]·[1.7,2.8,4,5.2,6.4,7.4]) */
  RG_ELITE=[.25,.45,.7,1,1,1],RG_TOKEN=3,RG_FLOOR_HEAL=.15,RG_REST_HEAL=.3,RG_ROOM_PICK=.3,RG_ROOM_DRY=3;   // 층마다 적 체력·공격 배율(레벨과 따로). 12/8 밤 사용자: "5층까지" — 다섯 층 + 숨은 층(여섯째 칸). 2층부터 무리에 정예가 섞인다
/* 풀돌 각성(12/15, 사용자: "각성하면 좀 드라마틱하게 강해지고 싶다"): 돌파 5단계 = 각성. 피해·체력·기 차는 속도·궁극기 피해가 크게 오르고, 판마다 한 번 쓰러질 때 되살아나며 주변을 쓸어버린다(불굴) */
const RG_AWK={dm:.25,hp:.25,qi:.4,ult:.3,rev:.5,revR:96,revMul:4,inv:2,
  atk:.2,sk:.25,rng:1.3,shotR:1.35,n:1};   // 12/15 밤 추가(사용자: "평타·기공·궁극기도 모습·피해·범위가 다 바뀌어야"): 평타 피해 +20%·기술 피해 +25%, 범위(반지름·길이·사거리) 1.3배, 탄환 1.35배 크기에 금빛, 평타 갈래 +1
/* 각성한 인물의 기술·궁극기 동작 값: 범위를 키우고 탄 수를 늘린 사본을 돌려주고, 금빛 고리를 한 번 더 그린다 */
function awkO(W,M,o,src){if(!M.awk||!o)return o;const K=RG_AWK.rng,q=Object.assign({},o);for(const k of ['r','len','rng','w','clear'])if(typeof q[k]==='number')q[k]=+(q[k]*K).toFixed(1);if(typeof q.n==='number'&&q.n>=2)q.n=q.n+Math.max(1,Math.round(q.n*.34));
  const p=W.pl,R=Math.min(150,(q.r||(q.len||q.rng||70)*.45)*1.12);W.ev.push({k:'ring',x:p.x,y:p.y,r:R,c:'#fff0b0',t:src==='ult'?.55:.32});if(src==='ult'){W.ev.push({k:'ring',x:p.x,y:p.y,r:R*.55,c:'#ffffff',t:.4,fill:1});W.ev.push({k:'shake',v:4})}return q}
const RG_FLOORS=5,RG_BRK=.05,RG_STAR={5:1,4:1.05,3:1.1},RG_SLOT=2,RG_PARTY=1;
const RG_NQ={hua:90,jong:90,wudang:130,shaolin:110,emei:130,kunlun:100,cheongseong:90,jeomchang:80,gongdong:100,demon:100,blood:90,sado:70,ice:110,beggar:60,tang:70};
const RG_NQR={tang:25,sado:25,beggar:12};
const rgNq0=c=>RG_NQ[c.sk0]||90,rgNqR=c=>RG_NQR[c.sk0]||16;
/* 꼬리표: 종류(검·장·암기·음공·신법·기공) + 성질(독·빙·혈·뇌). 같은 꼬리표가 2·4개 모이면 효과 */
const RG_TAG={검:'#9fd0ff',장:'#f0b060',암기:'#b8e08a',음공:'#d8a0ff',신법:'#8fe0d0',기공:'#f0d870',독:'#8fe36a',빙:'#a0d8ff',혈:'#ff6a7a',뇌:'#ffe45a'};
const RG_SYN={
  검:[[2,'기본 공격 +15%',{atkB:.15}],[4,'기본 공격 +30% · 치명 +10%',{atkB:.15,crit:.1}]],
  장:[[2,'받는 피해 -10%',{dr:.1}],[4,'받는 피해 -20% · 방어 +20',{dr:.1,def:20}]],
  암기:[[2,'치명 +8%',{crit:.08}],[4,'치명 +16% · 치명 피해 +30%',{crit:.08,cdm:.3}]],
  음공:[[2,'궁극기 기 +25%',{qi:.25}],[4,'궁극기 피해 +30%',{ultB:.3}]],
  신법:[[2,'이동 +8% · 회피 재사용 -15%',{spd:.08,dgCd:.85}],[4,'회피한 뒤 2초 동안 피해 +25%',{afterDodge:.25}]],
  기공:[[2,'최대 내공 +30',{nq:30}],[4,'방을 깰 때 체력 5% 회복 · 체력 +10%',{roomHeal:.05,hp:.1}]],
  독:[[2,'중독된 적에게 +15%',{vsPsn:.15}],[4,'중독된 적이 쓰러지면 독이 터진다',{psnBoom:1}]],
  빙:[[2,'느려지거나 언 적에게 +20%',{vsCold:.2}],[4,'치명타가 적을 잠깐 얼린다',{critFrz:1}]],
  혈:[[2,'출혈 중인 적에게 +15%',{vsBleed:.15}],[4,'입힌 피해의 3%만큼 회복',{ls:.03}]],
  뇌:[[2,'기절한 적에게 +30%',{vsStun:.3}],[4,'벼락이 더 자주, 더 세게',{thunder:.8}]]};
/* 쓰는 무공: cost 내공 · tier 1 흔함 2 귀함 3 절세 · el 계열(고른 인물과 같으면 내공 30% 덜 씀) */
const RG_ART={
  geomgi:{n:'삼재검기',tier:1,tags:['검'],el:'sword',cost:12,d:'검기 세 줄을 날린다',S:SK('삼재검기',0,'',.3,[[.12,'shots',{n:3,fan:.2,spd:260,rng:130,r:10,mul:1.6,pierce:1}]])},
  ilseom:{n:'일자섬',tier:1,tags:['검'],el:'dao',cost:14,d:'앞으로 곧게 길게 벤다',S:SK('일자섬',0,'',.3,[[.14,'beam',{len:120,w:12,mul:3.0}]])},
  manhwa:{n:'만화검우',tier:2,tags:['검'],el:'dao',cost:22,d:'주위를 여섯 번 벤다',S:SK('만화검우',0,'',.75,cuts(.1,6,.1,70,.85),{inv:.5})},
  cheonoe:{n:'천외일검',tier:3,tags:['검'],el:'sword',cost:34,d:'굵은 검기로 멀리까지 꿰뚫고 탄을 지운다',S:SK('천외일검',0,'',.5,[[.25,'beam',{len:170,w:22,mul:6.5,clear:70}]],{inv:.4})},
  bungsan:{n:'붕산장',tier:1,tags:['장'],el:'buddha',cost:14,d:'주위를 세게 쳐서 밀쳐 낸다',S:SK('붕산장',0,'',.34,[[.16,'ring',{r:54,mul:2.6,kb:26,heavy:1}]])},
  hanbing:{n:'한빙장',tier:2,tags:['장','빙'],el:'outer',cost:20,d:'주위를 얼린다',S:SK('한빙장',0,'',.36,[[.16,'ring',{r:60,mul:2.2,frz:1.6}]])},
  noejeong:{n:'뇌정장',tier:2,tags:['장','뇌'],el:'buddha',cost:22,d:'주위를 쳐서 기절시킨다',S:SK('뇌정장',0,'',.36,[[.16,'ring',{r:58,mul:2.6,stun:1.5,heavy:1}]])},
  pacheon:{n:'파천장',tier:3,tags:['장'],el:'demon',cost:36,d:'적을 끌어모아 크게 터뜨린다',S:SK('파천장',0,'',.7,[[.1,'pull',{r:110}],[.45,'ring',{r:90,mul:6,stun:1,heavy:1,clear:100,fill:1}]],{inv:.6})},
  bido:{n:'비도술',tier:1,tags:['암기'],el:'outer',cost:10,d:'비도 다섯 자루를 던진다',S:SK('비도술',0,'',.26,[[.1,'shots',{n:5,fan:.16,spd:300,rng:140,r:6,mul:.75,fx:'needle'}]])},
  dokchim:{n:'독침',tier:1,tags:['암기','독'],el:'outer',cost:12,d:'독침 세 발. 맞은 적이 중독된다',S:SK('독침',0,'',.26,[[.1,'shots',{n:3,fan:.12,spd:300,rng:150,r:6,mul:.6,psn:.45,fx:'needle'}]])},
  hyeolpyo:{n:'혈적표',tier:2,tags:['암기','혈'],el:'demon',cost:18,d:'사방으로 표창을 뿌려 출혈을 건다',S:SK('혈적표',0,'',.3,[[.12,'shots',{n:10,ring:1,spd:230,rng:110,r:6,mul:.9,bleed:.5,fx:'needle'}]])},
  pokwu:{n:'폭우침',tier:3,tags:['암기'],el:'outer',cost:32,d:'사방으로 침을 두 번 쏟아붓는다',S:SK('폭우침',0,'',.6,[[.12,'shots',{n:16,ring:1,spd:270,rng:150,r:6,mul:1.2,pierce:1,fx:'needle'}],[.36,'shots',{n:16,ring:1,off:.196,spd:270,rng:150,r:6,mul:1.2,pierce:1,fx:'needle'}]],{inv:.4})},
  sajahu:{n:'사자후',tier:1,tags:['음공','뇌'],el:'buddha',cost:16,d:'넓게 기절시키고 탄을 지운다',S:SK('사자후',0,'',.4,[[.18,'ring',{r:80,mul:1.2,stun:1.2,clear:90}]])},
  tangeum:{n:'탄금',tier:2,tags:['음공'],el:'dao',cost:20,d:'모두 꿰뚫는 음파 한 발. 맞은 적이 느려진다',S:SK('탄금',0,'',.34,[[.16,'shots',{n:1,spd:210,rng:170,r:16,mul:3.4,pierce:9,slow:.4}]])},
  cheoneum:{n:'천음파',tier:3,tags:['음공'],el:'dao',cost:34,d:'아주 넓게 기절시키고 방어를 깎는다',S:SK('천음파',0,'',.6,[[.3,'ring',{r:120,mul:3.5,stun:2,ddn:.3,ddnT:6,clear:140,fill:1}]],{inv:.5})},
  ihyeong:{n:'이형환위',tier:1,tags:['신법'],el:'dao',cost:12,d:'적 뒤로 순간 이동해 벤다',S:SK('이형환위',0,'',.34,[[.05,'blink',{inv:.4}],[.18,'ring',{r:40,mul:2.4,cut:1}]])},
  jilpung:{n:'질풍보',tier:2,tags:['신법'],el:'sword',cost:16,d:'꿰뚫고 지나가며 벤다',S:SK('질풍보',0,'',.4,[[0,'dash',{spd:360,inv:.5}],[.26,'dashHit',{w:22,mul:3.4,stag:1}]])},
  janyeong:{n:'잔영살',tier:3,tags:['신법'],el:'demon',cost:28,d:'적 뒤로 넘어가 다섯 번 벤다',S:SK('잔영살',0,'',.8,[[.05,'blink',{inv:.8}],...cuts(.18,5,.11,52,1.1)],{inv:.8})},
  hosin:{n:'호신강기',tier:1,tags:['기공'],el:'buddha',cost:16,d:'8초 동안 보호막을 두른다',S:SK('호신강기',0,'',.25,[[.1,'shield',{pct:.25,T:8}]])},
  unki:{n:'운기요상',tier:2,tags:['기공'],el:'dao',cost:28,d:'체력을 20% 되찾는다',S:SK('운기요상',0,'',.5,[[.3,'heal',{pct:.2,all:1}]])},
  pokgi:{n:'폭기',tier:2,tags:['기공'],el:'demon',cost:20,d:'8초 동안 공격 +40%, 공격이 빨라진다',S:SK('폭기',0,'',.25,[[.1,'buff',{atk:.4,haste:.3,T:8}]])},
  /* 우두머리를 처음 잡으면 열린다(W.rgm.bk) — 초빙으로는 안 나온다 */
  nokrim:{n:'녹림파산도',tier:2,lock:'b1',tags:['검'],el:'demon',cost:22,d:'굵게 내리쳐 앞을 가른다',S:SK('녹림파산도',0,'',.45,[[.2,'beam',{len:110,w:26,mul:5,heavy:1}]],{inv:.3})},
  hoeseon:{n:'회선표',tier:2,lock:'b2',tags:['암기','혈'],el:'outer',cost:24,d:'사방으로 표창을 두 번 돌린다. 출혈을 건다',S:SK('회선표',0,'',.5,[[.1,'shots',{n:12,ring:1,spd:240,rng:130,r:6,mul:1,bleed:.5,fx:'needle'}],[.3,'shots',{n:12,ring:1,off:.26,spd:240,rng:130,r:6,mul:1,bleed:.5,fx:'needle'}]])},
  jincheon:{n:'진천뢰',tier:3,lock:'b3',tags:['뇌','장'],el:'buddha',cost:30,d:'넓게 내리쳐 기절시키고 탄을 지운다',S:SK('진천뢰',0,'',.5,[[.22,'ring',{r:84,mul:4.2,stun:1.4,heavy:1,clear:90,fill:1}]],{inv:.4})},
  yuseong:{n:'유성삼추',tier:3,lock:'b4',tags:['암기'],el:'sword',cost:30,d:'모두 꿰뚫는 큰 탄 세 발',S:SK('유성삼추',0,'',.4,[[.14,'shots',{n:3,fan:.22,spd:250,rng:180,r:14,mul:2.8,pierce:9}]])},
  myeoljeol:{n:'멸절장',tier:3,lock:'b5',tags:['장','기공'],el:'buddha',cost:38,d:'끌어모아 두 번 터뜨린다',S:SK('멸절장',0,'',.9,[[.1,'pull',{r:120}],[.4,'ring',{r:80,mul:4,heavy:1,fill:1}],[.7,'ring',{r:100,mul:5,stun:1,heavy:1,clear:100,fill:1}]],{inv:.8})},
  sinbyeong:{n:'신병잔영',tier:3,lock:'b6',tags:['검'],el:'sword',cost:40,d:'옛 주인의 일검 — 아주 멀리, 아주 굵게 꿰뚫는다',S:SK('신병잔영',0,'',.55,[[.28,'beam',{len:210,w:30,mul:9,clear:80}]],{inv:.45})}};
/* 지니는 비급 */
const RG_PAS={
  cheolpo:{n:'철포삼',tier:1,tags:['장'],d:'방어 +12 · 받는 피해 -6%',m:{def:12,dr:.06}},
  gyeongsin:{n:'경신술',tier:1,tags:['신법'],d:'이동 +10%',m:{spd:.1}},
  tonap:{n:'토납법',tier:1,tags:['기공'],d:'최대 내공 +30 · 방에 들어가면 내공 +30(초식 판) / 방을 깰 때 +6',m:{nq:30,roomNq:6}},
  geomgyeol:{n:'기초 검결',tier:1,tags:['검'],d:'기본 공격 +15%',m:{atkB:.15}},
  jumeoni:{n:'암기 주머니',tier:1,tags:['암기'],d:'치명 +8%',m:{crit:.08}},
  cheongsim:{n:'청심결',tier:1,tags:['음공'],d:'궁극기 기가 20% 빨리 찬다',m:{qi:.2}},
  geumchang:{n:'금창약',tier:1,tags:['기공'],d:'방을 깰 때 체력 6% 회복',m:{roomHeal:.06}},
  jeonnang:{n:'전낭',tier:1,tags:[],d:'은자 +40%',m:{gold:.4}},
  dokni:{n:'독사 이빨',tier:1,tags:['독','암기'],d:'때릴 때 20%로 중독',m:{psnHit:.2}},
  seorit:{n:'서릿발',tier:1,tags:['빙'],d:'때릴 때 15%로 느려지게 한다',m:{slowHit:.15}},
  topni:{n:'톱니 칼날',tier:1,tags:['혈','검'],d:'치명타가 출혈을 건다',m:{bleedCrit:1}},
  danjeon:{n:'단전 호흡',tier:1,tags:['기공'],d:'체력 +12%',m:{hp:.12}},
  seolhwa:{n:'설화결',tier:1,tags:['빙','기공'],d:'느려지거나 언 적을 쓰러뜨리면 내공 +4',m:{coldKillNq:4}},
  bugol:{n:'부골독',tier:2,tags:['독'],d:'때릴 때 15%로 중독 · 중독된 적에게 +10%',m:{psnHit:.15,vsPsn:.1}},
  biyeon:{n:'비연참',tier:2,tags:['검','신법'],d:'회피하면 검기 한 줄이 나간다',m:{dodgeWave:1.8}},
  pokhyeol:{n:'폭혈공',tier:2,tags:['혈'],d:'적을 쓰러뜨리면 그 자리가 터진다',m:{killBoom:.9}},
  yeonhwan:{n:'연환',tier:2,tags:['암기'],d:'치명타가 옆의 적에게 튄다',m:{critChain:.6}},
  baesu:{n:'배수진',tier:2,tags:['장'],d:'체력이 낮을수록 피해가 오른다(최대 +50%)',m:{lowHp:.5}},
  mugyeol:{n:'무결',tier:2,tags:['검'],d:'체력이 90% 이상이면 피해 +25%',m:{fullHp:.25}},
  heupseong:{n:'흡성',tier:2,tags:['혈','기공'],d:'입힌 피해의 3%만큼 회복',m:{ls:.03}},
  kwaegeom:{n:'쾌검결',tier:2,tags:['검'],d:'기술 재사용 -20%',m:{cdK:.8}},
  noeryeong:{n:'뇌령주',tier:2,tags:['뇌'],d:'여덟 번 때릴 때마다 벼락이 떨어진다',m:{thunder:1.4}},
  hanok:{n:'한옥',tier:2,tags:['빙'],d:'느려지거나 언 적에게 +25%',m:{vsCold:.25}},
  mandok:{n:'만독경',tier:2,tags:['독'],d:'중독된 적에게 +25%',m:{vsPsn:.25}},
  bantan:{n:'반탄강기',tier:2,tags:['장','기공'],d:'맞으면 주위에 되받아친다',m:{thorns:1.2}},
  ganbal:{n:'간발의 묘',tier:2,tags:['신법'],d:'간발 회피에 성공하면 내공 +12 · 체력 4%',m:{justNq:12,justHeal:.04}},
  salsu:{n:'살수의 눈',tier:2,tags:['암기'],d:'아직 맞지 않은 적을 처음 때릴 때 +60%',m:{first:.6}},
  chamma:{n:'참마',tier:2,tags:['음공'],d:'우두머리에게 +20%',m:{boss:.2}},
  ilgyeok:{n:'일격필살',tier:2,tags:['검','암기'],d:'치명 피해 +60%',m:{cdm:.6}},
  geumgang:{n:'금강부동',tier:2,tags:['장'],d:'방마다 처음 맞는 공격 하나를 막는다',m:{ward:1}},
  horibyeong:{n:'도인의 호리병',tier:2,tags:['기공'],d:'내공이 더 빨리 찬다(+20%), 싸움이 없을 때도 제 속도로 · 예전 판은 1초에 1.5',m:{nqPct:.2,nqOut:1,nqRegen:1.5}},
  bulsa:{n:'불사심법',tier:3,tags:['기공'],d:'한 판에 한 번, 쓰러질 공격을 버티고 체력 40%로 일어난다',m:{revive:1}},
  cheonroe:{n:'천뢰',tier:3,tags:['뇌','음공'],d:'기절한 적에게 +50% · 궁극기 피해 +25%',m:{vsStun:.5,ultB:.25}},
  geumjeon:{n:'금전표',tier:3,tags:['암기'],d:'가진 은자 100마다 피해 +10%(최대 +30%)',m:{goldDmg:.1}},
  noegyeol:{n:'뇌격결',tier:1,open:1,tags:['뇌'],d:'기절한 적에게 피해 +15%',m:{vsStun:.15}},
  noeun:{n:'뇌운심법',tier:2,open:1,tags:['뇌','기공'],d:'최대 내공 +20 · 주운 무공 피해 +15%',m:{nq:20,artB:.15}},
  geumgang:{n:'금강장력',tier:2,open:1,tags:['장'],d:'주운 무공 범위 +15% · 받는 피해 -5%',m:{artR:.15,dr:.05}},
  chilsal:{n:'칠살표결',tier:2,open:1,tags:['암기','독'],d:'무공 내공 소모 -15% · 중독된 적에게 피해 +15%',m:{costK:.85,vsPsn:.15}},
  t_home:{n:'추영결',tier:2,open:1,tags:['암기'],tm:1,d:'평타·무공 탄이 가까운 적을 쫓아간다',m:{tHome:1}},
  t_pierce:{n:'관일결',tier:2,open:1,tags:['검'],tm:1,d:'평타·무공 탄이 적을 뚫고 지나간다',m:{tPierce:1}},
  t_split:{n:'분광화영',tier:2,open:1,tags:['암기'],tm:1,d:'평타·무공 탄이 처음 맞으면 작은 탄 셋으로 갈라진다',m:{tSplit:1}},
  t_ret:{n:'회선결',tier:2,open:1,tags:['신법'],tm:1,d:'평타·무공 탄이 끝까지 갔다가 돌아오며 다시 벤다',m:{tRet:1}},
  t_big:{n:'태산압정',tier:2,open:1,tags:['장'],tm:1,d:'평타·무공 탄이 커지고 느려지며 피해 +35%',m:{tBig:1}},
  t_dbl:{n:'쌍룡출해',tier:3,open:1,tags:['기공'],tm:1,d:'평타·무공 탄이 두 발씩 나간다(한 발 피해 60%)',m:{tDbl:1}},
  t_boom:{n:'벽력탄',tier:2,open:1,tags:['뇌'],tm:1,d:'평타·무공 탄이 맞은 자리에서 작게 터진다',m:{tBoom:1}},
  t_trail:{n:'만독흔',tier:2,open:1,tags:['독'],tm:1,d:'평타·무공 탄이 지나간 자리에 독 안개가 남는다',m:{tTrail:1}},
  t_melee:{n:'발도술',tier:2,open:1,tags:['검'],tm:1,d:'평타·무공 탄이 코앞까지만 나가는 대신 피해 +120% · 칼을 뽑아 벤다',m:{tMelee:1}},   // 12/16 사용자: "발도 이런 거 넣어서 근접만 때리는데 공격력이 센 거"
  manmu:{n:'만무귀종',tier:3,open:1,tags:[],d:'모든 무공의 공명이 한 단계 더 오른다',m:{resN:1}},
  darin:{n:'무공 달인',tier:3,tags:[],d:'주운 무공 피해 +40% · 내공 소모 -20%',m:{artB:.4,costK:.8}}};
/* ── 12/9 사용자: "인물별 전용 비급 · 무기 줍기 · 우두머리를 잡으면 열리는 무공 · 제약 켜기도 생각해서 추가" + 난이도 단계·저주몹 ── */
/* 무기: 한 자루만 든다(R.wpn). 보물 방·연무장·우두머리에서 잘 나온다. 처음부터 다 열려 있다 */
const RG_WPN={
  /* 12/16 전용 무기(사용자: "전용무기 해줘 일단"): 그 인물이 대표일 때만 나온다(sig). 평타 무늬를 바꾸고(fx: 갈래·크기·성질) 탄 성질(m의 t*)을 붙인다. 드물지만 나올 때 가중치 ×4 */
  sig_maeseolhwa:{n:'매화검',tier:3,open:1,sig:'maeseolhwa',tags:['검'],d:'[매설화 전용] 매화가 넷 더 나가고, 맞은 자리에서 매화가 터진다 · 기본 공격 +25%',m:{atkB:.25,tBoom:1},fx:{n:4}},
  sig_wicheongrang:{n:'칠성검',tier:3,open:1,sig:'wicheongrang',tags:['검'],d:'[위청랑 전용] 별빛이 하나 더 늘고 적을 꿰뚫으며 쫓는다 · 기본 공격 +25%',m:{atkB:.25,tPierce:1},fx:{n:1}},
  sig_yusoyo:{n:'옥소',tier:3,open:1,sig:'yusoyo',tags:['검'],d:'[유소요 전용] 태극 바람이 30% 넓어지고 적을 크게 느리게 한다 · 기본 공격 +25%',m:{atkB:.25},fx:{rK:1.3,slow:.45}},
  sig_bangsohong:{n:'금강권갑',tier:3,open:1,sig:'bangsohong',tags:['장'],d:'[방소홍 전용] 금빛 장풍이 다섯 갈래로 커진다 · 기본 공격 +25%',m:{atkB:.25,tBig:1},fx:{n:2,sp:.36}},
  sig_jeonghye:{n:'금련장',tier:3,open:1,sig:'jeonghye',tags:['기공'],d:'[정혜 전용] 불광이 25% 넓어지고 적을 잠깐 멈추게 하며, 치유가 1.5배 · 기본 공격 +25%',m:{atkB:.25},fx:{rK:1.25,stun:.4,healK:1.5}},
  sig_noeso:{n:'뇌령검',tier:3,open:1,sig:'noeso',tags:['뇌'],d:'[뇌소 전용] 번개가 세 번 더 건너뛰고 더 멀리 닿는다 · 기본 공격 +25%',m:{atkB:.25},fx:{n:3,rK:1.3}},
  sig_cheongseong5:{n:'청죽',tier:3,open:1,sig:'cheongseong5',tags:['검'],d:'[청아 전용] 댓잎이 둘 더 늘고 더 빨리 돈다 · 기본 공격 +25%',m:{atkB:.25},fx:{n:2,wK:1.4}},
  sig_danchaeun:{n:'일점홍검',tier:3,open:1,sig:'danchaeun',tags:['검'],d:'[단채운 전용] 빛줄기가 네 줄로, 30% 더 길게 나간다 · 기본 공격 +25%',m:{atkB:.25},fx:{n:2,lenK:1.3,sp:.18}},
  sig_gongdong5:{n:'복마권',tier:3,open:1,sig:'gongdong5',tags:['장'],d:'[금아 전용] 주먹이 하나 더 떨어지고 충격이 30% 넓다 · 기본 공격 +25%',m:{atkB:.25},fx:{n:1,rK:1.3}},
  sig_heukryeon:{n:'천마검',tier:3,open:1,sig:'heukryeon',tags:['검'],d:'[흑련 전용] 마기 구슬이 하나 늘고, 맞으면 셋으로 갈라진다 · 기본 공격 +25%',m:{atkB:.25,tSplit:1},fx:{n:1}},
  sig_blood5:{n:'혈영사',tier:3,open:1,sig:'blood5',tags:['혈'],d:'[적령 전용] 핏빛 초승달이 하나 늘고 깊은 출혈을 건다 · 기본 공격 +25%',m:{atkB:.25},fx:{n:1,bleed:.6,radK:1.2}},
  sig_jeoneunja:{n:'천금선',tier:3,open:1,sig:'jeoneunja',tags:['암기'],d:'[전은자 전용] 쇠 부채가 세 자루, 맞으면 엽전이 셋으로 흩어진다 · 기본 공격 +25%',m:{atkB:.25,tSplit:1},fx:{n:1,sp:.42}},
  sig_ice5:{n:'빙백장',tier:3,open:1,sig:'ice5',tags:['빙'],d:'[설리 전용] 얼음 창이 둘 늘고 적을 크게 느리게 한다 · 기본 공격 +25%',m:{atkB:.25},fx:{n:2,slow:.55}},
  sig_beggar5:{n:'녹옥장',tier:3,open:1,sig:'beggar5',tags:['장'],d:'[소소 전용] 타구봉이 하나 더 떨어지고 충격이 25% 넓다 · 기본 공격 +25%',m:{atkB:.25},fx:{n:1,rK:1.25}},
  sig_tang5:{n:'기관독갑',tier:3,open:1,sig:'tang5',tags:['독'],d:'[당화린 전용] 독 웅덩이가 50% 넓고 독이 두 배로 세다 · 기본 공격 +25%',m:{atkB:.25},fx:{rK:1.5,psnK:2,mulK:1.5}},
  cheonggang:{n:'청강검',tier:1,open:1,tags:['검'],d:'기본 공격 +20%',m:{atkB:.2}},
  bisu:{n:'쌍비수',tier:1,open:1,tags:['암기'],d:'치명 +15%',m:{crit:.15}},
  cheolseon:{n:'철선',tier:1,open:1,tags:['장'],d:'받는 피해 -10% · 회피 재사용 -15%',m:{dr:.1,dgCd:.85}},
  hancheol:{n:'한철도',tier:2,open:1,tags:['검'],d:'기본 공격 +15% · 치명 피해 +40%',m:{atkB:.15,cdm:.4}},
  yeongeom:{n:'연검',tier:2,open:1,tags:['검','혈'],d:'치명 +10% · 치명타가 출혈을 건다',m:{crit:.1,bleedCrit:1}},
  nanga:{n:'낭아봉',tier:2,open:1,tags:['뇌'],d:'여덟 번 때릴 때마다 벼락 · 기절한 적에게 +20%',m:{thunder:1.2,vsStun:.2}},
  doka:{n:'독아',tier:2,open:1,tags:['독','암기'],d:'때릴 때 35%로 중독',m:{psnHit:.35}},
  bingbaek:{n:'빙백검',tier:2,open:1,tags:['빙','검'],d:'때릴 때 30%로 느려지게 한다 · 느려지거나 언 적에게 +20%',m:{slowHit:.3,vsCold:.2}},
  geumgangjang:{n:'금강장',tier:2,open:1,tags:['장','기공'],d:'체력 +15% · 방어 +15',m:{hp:.15,def:15}},
  okso:{n:'옥소',tier:2,open:1,tags:['음공'],d:'궁극기 기 +30% · 궁극기 피해 +20%',m:{qi:.3,ultB:.2}},
  cheonmado:{n:'천마도',tier:3,open:1,tags:['혈','검'],d:'공격 +20% · 체력이 낮을수록 피해가 오른다(최대 +40%)',m:{atk:.2,lowHp:.4}},
  taeguk:{n:'태극검',tier:3,open:1,tags:['검','기공'],d:'기본 공격 +25% · 최대 내공 +40 · 방에 들어가면 내공 +30(초식 판) / 방을 깰 때 +8',m:{atkB:.25,nq:40,roomNq:8}}};
/* 난이도 단계(0~10): 끝까지 깨면 다음 단계가 열린다. 단계마다 적 +8%, 저주받은 적 +5%(최대 40%), 초빙패 +10% */
const RG_LV_MAX=10,RG_LV_MORE=.04,RG_LV_CURSE=.05,RG_LV_TIX=.1,RG_BASE_CUT=.2,RG_CURSE_T=5,RG_CURSE_HP=2,RG_CURSE_ATK=2,RG_CURSE_SPD=1.35,RG_CURSE_CD=.6,RG_CURSE_SHOT=1.3,RG_CURSE_TIX=.2;
/* 제약: 나설 때 켠다. 하나에 초빙패 +10% */
const RG_CONS={hp:{n:'철갑',d:'적 체력 +40%',v:1.4},atk:{n:'흉폭',d:'적 공격 +30%',v:1.3},fast:{n:'질풍',d:'적의 탄이 25% 빠르다',v:1.25},pick:{n:'박복',d:'고를 때 선택지가 하나 적다'},nq:{n:'고갈',d:'최대 내공 -40%',v:.6},heal:{n:'무휴',d:'쉼터와 층 사이 회복이 절반',v:.5},gold:{n:'빈손',d:'은자를 40% 덜 번다',v:.6}},RG_CON_TIX=.1;
const rgCon=(R,k)=>!!(R&&R.cons&&R.cons.includes(k)),rgConK=(R,k)=>rgCon(R,k)?RG_CONS[k].v:1;
function rgCurseFoe(W,f){f.curse=1;f.max=f.hp=Math.round(f.max*RG_CURSE_HP);f.am*=RG_CURSE_ATK;f.spK=RG_CURSE_SPD}
function rgCurse(W){const R=W.run;if(!R||!R.rogue)return;const was=R.curseT>W.t;R.curseT=W.t+RG_CURSE_T;if(!was)W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-44,s:'저주! '+RG_CURSE_T+'초 동안 회복 불가',c:'#ff5a5a',big:1})}
const rgCursed=W=>!!(W.run&&W.run.rogue&&W.run.curseT>W.t);
/* 특별 조합: 두 가지를 함께 지니면 열린다 */
const RG_COMBO=[
  ['hanbing','noejeong','빙뢰','언 적과 기절한 적에게 +20%씩 더',{vsCold:.2,vsStun:.2}],
  ['dokni','topni','부식','독과 출혈이 함께 걸린 적에게 +40%',{vsBoth:.4}],
  ['biyeon','ganbal','유령보','회피 재사용 -30%',{dgCd:.7}],
  ['jeonnang','geumjeon','부호','은자 +60% · 상점 20% 할인',{gold:.6,disc:.2}],
  ['hosin','bantan','철옹성','보호막이 있는 동안 피해 +30%',{shieldDmg:.3}],
  ['baesu','bulsa','사중구생','배수진의 효과가 +30% 더',{lowHp:.3}],
  ['noeryeong','sajahu','뇌음','벼락이 기절도 건다',{thunderStun:1}],
  // 무공끼리(12/8 사용자: "무공끼리 시너지 몇 가지")
  ['geomgi','ilseom','검기연환','주운 무공 피해 +25%',{artB:.25}],
  ['bido','dokchim','독비','때릴 때 15%로 중독 · 중독된 적에게 +15%',{psnHit:.15,vsPsn:.15}],
  ['sajahu','tangeum','음파공명','기절한 적에게 +25% · 궁극기 기 +15%',{vsStun:.25,qi:.15}],
  ['hosin','unki','금종조','받는 피해 -10% · 방을 깰 때 체력 4%',{dr:.1,roomHeal:.04}],
  ['ihyeong','jilpung','신출귀몰','회피 재사용 -20% · 회피 뒤 피해 +20%',{dgCd:.8,afterDodge:.2}],
  ['manhwa','f_mangeom','검림','기본 공격 +20% · 주운 무공 피해 +20%',{atkB:.2,artB:.2}],
  ['hanbing','f_bingbong','극한','느려지거나 언 적에게 +30%',{vsCold:.3}],
  ['g_noegwang','noeryeong','뇌보','벼락이 더 세진다',{thunder:.6}],
  ['g_janyeong','janyeong','그림자 밟기','회피 뒤 피해 +30%',{afterDodge:.3}]];
/* 경공: 하나만 지닌다. 회피가 바뀐다(12/8 사용자) */
const RG_GG={
  g_chukji:{n:'축지',tier:1,tags:['신법'],d:'회피가 순간 이동이 된다 — 더 멀리, 바로',m:{}},
  g_yeonhwan:{n:'연환보',tier:1,tags:['신법'],d:'회피를 두 번 잇달아 쓸 수 있다',m:{}},
  g_janyeong:{n:'잔영보',tier:2,tags:['신법'],d:'회피한 자리에 잔상이 남아 잠시 뒤 주위를 벤다',m:{}},
  g_dapseol:{n:'답설무흔',tier:2,tags:['신법'],d:'회피의 무적이 길어지고, 스친 적을 벤다',m:{}},
  g_eopung:{n:'어풍',tier:2,tags:['신법','기공'],d:'이동 +12% · 회피한 뒤 2초 동안 공격이 빨라진다',m:{spd:.12}},
  g_noegwang:{n:'뇌광보',tier:3,tags:['신법','뇌'],d:'회피로 지나간 길에 번개가 친다. 맞은 적은 잠깐 기절',m:{}}};
/* 심법: 하나만 지닌다. 내공이 차는 방식이 바뀐다 */
const RG_SIM={
  s_soju:{n:'소주천',tier:1,tags:['기공'],d:'내공이 더 빨리 찬다(+25%) · 예전 판은 1초에 2',m:{nqPct:.25,nqRegen:2}},
  s_salgi:{n:'살기심법',tier:1,tags:['기공'],d:'적을 쓰러뜨릴 때마다 내공 +5',m:{killNq:5}},
  s_jeongsim:{n:'정심결',tier:2,tags:['기공'],d:'멈춰 서 있으면 내공이 더 빨리 찬다(+60%) · 예전 판은 1초에 6',m:{stillPct:.6,stillNq:6}},
  s_yeokhyeol:{n:'역혈공',tier:2,tags:['기공','혈'],d:'내공이 모자라면 체력을 깎아 무공을 쓴다',m:{hpCast:1}},
  s_pokryu:{n:'폭류공',tier:2,tags:['기공'],d:'최대 내공 -30% · 주운 무공 피해 +50%',m:{nqK:.7,artB:.5}},
  s_bangyeok:{n:'반격심법',tier:2,tags:['기공','신법'],d:'간발 회피에 성공하면 내공 +20',m:{justNq:20}},
  s_daeju:{n:'대주천',tier:3,tags:['기공'],d:'최대 내공 +50 · 방을 깰 때 내공이 가득 찬다',m:{nq:50,roomFull:1}}};
/* 필살기: 하나만 지닌다. 궁극기를 쓰면 이어서 나간다(따로 누르는 단추는 없다) */
const RG_FIN={
  f_mangeom:{n:'만검귀종',tier:2,open:1,tags:['검'],d:'넓게 열두 번 베고 크게 한 번 더',S:SK('만검귀종',0,'',1.6,[...cuts(.15,12,.1,110,1.5),[1.4,'ring',{r:120,mul:5,kb:20,clear:130,fill:1}]],{inv:1.8})},
  f_ildo:{n:'일도양단',tier:2,open:1,tags:['검'],d:'화면을 가르는 한 줄. 탄을 지운다',S:SK('일도양단',0,'',.7,[[.35,'beam',{len:230,w:34,mul:16,clear:120}]],{inv:.9})},
  f_bingbong:{n:'만리빙봉',tier:3,tags:['장','빙'],d:'아주 넓게, 오래 얼린다',S:SK('만리빙봉',0,'',.8,[[.35,'ring',{r:150,mul:7,frz:3,clear:160,fill:1}]],{inv:1})},
  f_noesin:{n:'뇌신강림',tier:3,tags:['음공','뇌'],d:'벼락을 세 번 내리쳐 오래 기절시킨다',S:SK('뇌신강림',0,'',1.2,[[.25,'ring',{r:130,mul:4,stun:2,clear:140,fill:1}],[.6,'ring',{r:130,mul:4,stun:2,fill:1}],[.95,'ring',{r:130,mul:5,stun:2,heavy:1,fill:1}]],{inv:1.4})},
  f_hyeolhae:{n:'혈해',tier:3,tags:['혈'],d:'넓게 베어 깊은 출혈을 걸고, 체력 15% 회복',S:SK('혈해',0,'',.8,[[.35,'ring',{r:140,mul:8,bleed:1,bleedT:8,clear:130,fill:1}],[.4,'heal',{pct:.15,all:1}]],{inv:1})},
  f_muyeong:{n:'무영난무',tier:3,tags:['신법','암기'],d:'적 뒤로 넘어가 열 번 벤다',S:SK('무영난무',0,'',1.4,[[.05,'blink',{inv:1.5}],...cuts(.2,10,.11,62,1.7)],{inv:1.6})},
  f_geumgang:{n:'금강복마',tier:3,tags:['장','기공'],d:'넓게 쳐서 기절시키고 10초 동안 두꺼운 보호막',S:SK('금강복마',0,'',.8,[[.35,'ring',{r:130,mul:7,stun:1.5,heavy:1,clear:130,fill:1}],[.4,'shield',{pct:.5,T:10}]],{inv:1})}};
/* 인물과의 궁합: 일행에 그 문파(또는 그 사람)가 있고 그 무공·비급을 지니면 열린다 (12/8 사용자) */
const RG_CSYN=[
  ['hua','manhwa','낙화검우','주운 무공 피해 +30%',{artB:.3}],['jong','geomgi','분광검기','기본 공격 +20%',{atkB:.2}],['wudang','hosin','태극호신','받는 피해 -10% · 최대 내공 +20',{dr:.1,nq:20}],
  ['shaolin','noejeong','금강뇌정','기절한 적에게 +30%',{vsStun:.3}],['emei','unki','자비','방을 깰 때 체력 5% · 체력 +8%',{roomHeal:.05,hp:.08}],['kunlun','ihyeong','운룡신법','회피 뒤 피해 +25%',{afterDodge:.25}],
  ['cheongseong','kwaegeom','청풍쾌검','기술 재사용 -15% · 기본 공격 +10%',{cdK:.85,atkB:.1}],['jeomchang','salsu','일점홍','처음 때리는 적에게 +40% · 치명 +5%',{first:.4,crit:.05}],['gongdong','bungsan','칠상','주운 무공 피해 +20% · 기절한 적에게 +15%',{artB:.2,vsStun:.15}],
  ['demon','pokgi','마기폭주','체력이 낮을수록 피해 +30%까지 · 공격 +8%',{lowHp:.3,atk:.08}],['blood','heupseong','혈마공','흡혈 +3% · 출혈 중인 적에게 +20%',{ls:.03,vsBleed:.2}],['sado','hyeolpyo','암류','치명 +10% · 출혈 중인 적에게 +15%',{crit:.1,vsBleed:.15}],
  ['ice','hanbing','빙백','느려지거나 언 적에게 +30%',{vsCold:.3}],['beggar','cheolpo','타구','방어 +10 · 받는 피해 -8%',{def:10,dr:.08}],['tang','dokchim','만천독우','때릴 때 20%로 중독 · 중독된 적에게 +20%',{psnHit:.2,vsPsn:.2}],
  ['@dangsua','pokwu','천라지망','주운 무공 피해 +40%',{artB:.4}],['@mukran','g_janyeong','묵영','회피 뒤 피해 +30%',{afterDodge:.3}],['@donga','seorit','혹한','느려지거나 언 적에게 +25%',{vsCold:.25}],['@cheongseong5','biyeon','쾌검난무','회피 검기가 더 세진다',{dodgeWave:1}],['@maeseolhwa','f_mangeom','매화만검','기본 공격 +25%',{atkB:.25}]];
const rgCsynOn=(c,e)=>e[0][0]==='@'?c.id===e[0].slice(1):c.sk0===e[0];
const RG_MULK={cdK:1,costK:1,dgCd:1,nqK:1,healK:1};
/* 12/9 저주받은 템(3단계부터 선택지에 섞인다). 모두 받는 피해 +15%(세 개까지만 쌓인다). 셋을 지니면 낙인: 처음 맞는 순간 일행 모두 체력 1 · 공격 +50% · 내공 가득. 쉼터에서 씻으면 전부 잃는다 */
const RG_CURSE_PEN=.15,RG_CURSE_MARK=3,RG_MARK_ATK=.5;
Object.assign(RG_PAS,{
  cur_hyeolgeom:{n:'혈검',tier:3,cur:1,tags:[],d:'공격 +50% · 회복량 절반',m:{atk:.5,healK:.5}},
  cur_wonhon:{n:'원혼의 부적',tier:3,cur:1,tags:[],d:'적을 잡을 때마다 공격 +2%(최대 +40%)',m:{soulK:1}},
  cur_heugyo:{n:'흑요 비급',tier:3,cur:1,tags:[],d:'내공 소모 절반',m:{costK:.5}},
  cur_maein:{n:'마인의 반지',tier:3,cur:1,tags:[],d:'기술 재사용 -35%',m:{cdK:.65}},
  cur_gwanggi:{n:'광기의 가면',tier:3,cur:1,tags:[],d:'공격 속도 +25%',m:{aspd:.25}},
  cur_gwihwa:{n:'귀화등',tier:3,cur:1,tags:[],d:'이동 +20% · 간발로 피하면 1초 무적',m:{spd:.2,guiInv:1}},
  cur_pidae:{n:'피의 서약',tier:3,cur:1,tags:[],d:'저주받은 템 하나마다 공격 +12%(이것도 센다)',m:{pledge:1}},
  cur_agwi:{n:'악귀의 도장',tier:3,cur:1,tags:[],d:'은자 +60% · 방을 깰 때 35% 확률로 초빙패 +1',m:{gold:.6,roomTix:.35}}});
/* 12/9 세트 반지: 셋을 다 끼면 세트 효과. 일반 셋(2층부터) · 저주 하나(혈월 — 저주받은 템으로 센다, 3단계부터). 같은 세트를 지니고 있으면 그 세트 반지가 두 배로 잘 나온다 */
const RG_RSET={
  cp:{n:'청풍',c:'#8fe0d0',d:'간발로 피하면 2초 동안 피해 +30%',m:{setCp:.3}},
  cb:{n:'철벽',c:'#f0b060',d:'방에 들어설 때마다 체력 15% 보호막',m:{setCb:.15}},
  gg:{n:'기공',c:'#8fd0ff',d:'무공을 쓰면 다음 기본 공격 세 번이 피해 2배',m:{setGg:3}},
  hw:{n:'혈월',c:'#ff4a4a',d:'체력이 낮을수록 공격(체력 1이면 피해 +100%)',m:{lowHp:1}}};
Object.assign(RG_PAS,{
  r_cp1:{n:'청풍 반지',tier:2,set:'cp',tags:[],d:'이동 +8%',m:{spd:.08}},
  r_cp2:{n:'유운 반지',tier:2,set:'cp',tags:[],d:'회피 재사용 -15%',m:{dgCd:.85}},
  r_cp3:{n:'비연 반지',tier:2,set:'cp',tags:[],d:'간발 회피를 내기 쉽다(회피 무적 길게)',m:{justW:.14}},
  r_cb1:{n:'금강 반지',tier:2,set:'cb',tags:[],d:'받는 피해 -6%',m:{dr:.06}},
  r_cb2:{n:'현무 반지',tier:2,set:'cb',tags:[],d:'체력 +10%',m:{hp:.1}},
  r_cb3:{n:'부동 반지',tier:2,set:'cb',tags:[],d:'방어 +10',m:{def:10}},
  r_gg1:{n:'단전 반지',tier:2,set:'gg',tags:[],d:'최대 내공 +20',m:{nq:20}},
  r_gg2:{n:'운기 반지',tier:2,set:'gg',tags:[],d:'내공 소모 -10%',m:{costK:.9}},
  r_gg3:{n:'축기 반지',tier:2,set:'gg',tags:[],d:'방에 들어가면 내공 +30(초식 판) / 방을 깰 때 +8',m:{roomNq:8}},
  r_hw1:{n:'혈월 반지',tier:3,set:'hw',cur:1,tags:[],d:'공격 +15%',m:{atk:.15}},
  r_hw2:{n:'적귀 반지',tier:3,set:'hw',cur:1,tags:[],d:'치명 +10%',m:{crit:.1}},
  r_hw3:{n:'광혈 반지',tier:3,set:'hw',cur:1,tags:[],d:'공격 속도 +10%',m:{aspd:.1}}});
const rgSetN=(R,k)=>R.pas.filter(id=>RG_PAS[id]&&RG_PAS[id].set===k).length;
for(const k in RG_PAS)if(RG_PAS[k].cur)RG_PAS[k].d+=' · 받는 피해 +15%';
const rgCurP=(R,kind)=>{const lv=R.lv||0;return lv<3?0:Math.min(.8,(.08+.04*(lv-3))*(kind==='boss'||kind==='chest'?1.5:kind==='secret'?0:1))};   // 3단계 8% · 단계마다 +4%(10단계 36%)   // 곱으로 쌓이는 값(나머지는 더한다)
const RG_UP={hp:{n:'단련',d:'체력 +4%',max:5},gold:{n:'노잣돈',d:'시작 은자 +15',max:5},nq:{n:'내공 수련',d:'최대 내공 +10',max:5},reroll:{n:'다시 고르기',d:'한 판에 선택지를 다시 뽑는 횟수 +1',max:3}};
const RG_UP_COST=[20,40,70,110,160];
Object.assign(RG_UP,{art:{n:'비전',d:'흔한 무공 하나를 들고 시작한다',max:1,c:[120]},shop:{n:'단골',d:'상점 값 -10%',max:2,c:[60,140]},rest:{n:'느긋함',d:'쉼터에서 두 가지를 고른다',max:1,c:[150]},pick:{n:'혜안',d:'고를 때 선택지가 넷이 된다',max:1,c:[200]},heal:{n:'약낭',d:'층을 넘을 때 회복 +5%',max:3,c:[40,80,130]}});
const rgUpCost=(k,l)=>(RG_UP[k].c||RG_UP_COST)[l];
/* 선택권: 인물 조각 RG_PICK_N개마다 한 장. 고른 ★5를 받는다(가졌으면 돌파, 다 찼으면 깨달음) */
function rgPickChar(W,id){const G=W.rgm;if(W.run||!(G.pick>0)||!rgPlayable(id))return null;G.pick--;const o=W.own[id];let r;if(!o){W.own[id]=mkMember(id);r={t:'char',id,star:5,res:'new'}}else if(o.brk<BRK_MAX){o.brk++;refit(o);r={t:'char',id,star:5,res:'brk',brk:o.brk}}else{G.ins+=RG_DUP_INS;r={t:'char',id,star:5,res:'ins',n:RG_DUP_INS}}W.ev.push({k:'save'});return r}
/* 12/15 사용자: 45명 → 문파마다 한 명, 15명. 같은 문파의 나머지 두 ★5는 뽑을 수 없고, 그 둘의 기술·궁극기를 대표가 「변형」으로 물려받는다(돌파로 열린다 — 기술 1·3단계, 궁극기 2·4단계).
   RG_KIN15[대표] = [둘째, 셋째]. M.fm = [기술 변형 번호, 궁극기 변형 번호](0 = 제 것). 객잔의 인물 화면에서 고른다 */
const RG15=['maeseolhwa','wicheongrang','yusoyo','bangsohong','jeonghye','noeso','cheongseong5','danchaeun','gongdong5','heukryeon','blood5','jeoneunja','ice5','beggar5','tang5'];
const RG_KIN15={};for(const id of RG15)RG_KIN15[id]=Object.keys(CHARS).filter(o=>o!==id&&CHARS[o].star===5&&CHARS[o].sk0===CHARS[id].sk0);
const RG_FORM_BRK=[[0,1,3],[0,2,4]];
/* 12/15 새 그림에 맞춘 도트(tools/sprite_v2.py)와 기술. 기술·궁극기에 원래 임자를 적어 두고(oid — 연출은 임자 것을 쓴다),
   방소홍은 그림이 금빛 장법이라 무진 대사의 권·장(백보신권·나한복마)을 본래 것으로, 발차기는 물려받는 쪽으로 맞바꾼다. 설리는 맨손 장법, 적령은 비단 띠 */
const RG_ARTS={wicheongrang:'ch_r_wicheongrang',ice5:'ch_r_ice5',danchaeun:'ch_r_danchaeun',cheongseong5:'ch_r_cheongseong5',bangsohong:'ch_r_bangsohong',jeonghye:'ch_r_jeonghye',noeso:'ch_r_noeso',gongdong5:'ch_r_gongdong5',blood5:'ch_r_blood5',jeoneunja:'ch_r_jeoneunja',beggar5:'ch_r_beggar5',tang5:'ch_r_tang5'};
for(const id in RG_ARTS)CHARS[id].art=RG_ARTS[id];
for(const id in CHARS){const c=CHARS[id];if(c.star===5){if(!c.sk.oid)c.sk.oid=id;if(!c.ult.oid)c.ult.oid=id}}
{const a=CHARS.bangsohong,b=CHARS.shaolin5,sk=a.sk,ult=a.ult;a.sk=b.sk;a.ult=b.ult;b.sk=sk;b.ult=ult}
CHARS.ice5.atkN='북해빙궁 장법';CHARS.blood5.atkN='혈교 비단 띠';CHARS.bangsohong.atkN='소림 장법';
/* 12/15 사용자: "인연, 소개도 리뉴얼 해야지" — 열다섯 사람끼리만 엮이게 다시 짠 인연 32줄(한 사람에 넷~다섯)과, 새 그림·새 기술에 맞춘 소개 글.
   없어진 사람 이름은 쓰지 않는다. 설리는 궁주가 아니라 북해빙궁의 무인(사용자: "얼음 쓰는 문파지 엘사가 아니다"), 방소홍은 장법, 청아는 피리 */
const RG_BOND15=[
 ['maeseolhwa','wicheongrang','이웃 산의 검','매화유성','종남의 규율과, 화산의 대사저'],['maeseolhwa','heukryeon','숙적','흑백난무','화산에서 못다 가린 승부'],
 ['maeseolhwa','beggar5','술친구','취매화','화산 아래 주막에서 외상을 나눠 진 사이'],['maeseolhwa','noeso','눈 속의 검','설매뇌정','눈 덮인 봉우리에서 검을 익힌 두 사람'],
 ['wicheongrang','yusoyo','규율과 낮잠','유성운수','한 번도 흐트러지지 않는 사람과, 늘 흐트러져 있는 사람'],['wicheongrang','danchaeun','별과 해','유성사일','별빛을 찌르는 검과, 해를 드는 검'],
 ['wicheongrang','ice5','말수 적은 둘','빙백유성','나란히 서서 한 시진을 말없이 보낼 수 있다'],
 ['yusoyo','cheongseong5','떠돌이 길동무','청풍운수','말썽을 찾아다니는 사람과, 따라가며 자는 사람'],['yusoyo','jeoneunja','낮잠 값','운수육박','도박장 구석에서 자는 도사와, 자릿세를 받아 내는 주인'],
 ['yusoyo','beggar5','호리병 두 개','취운수','술이 남은 쪽이 따르고, 떨어진 쪽이 안주를 구해 온다'],
 ['bangsohong','noeso','성질 급한 둘','뇌정나한','말보다 손이 먼저인 사람과, 말보다 벼락이 먼저인 사람'],['bangsohong','beggar5','공양간의 밥도둑','항룡나한','밥도둑을 잡으려던 속가 제자와, 잡히고도 한 그릇 더 얻어먹은 거지'],
 ['bangsohong','gongdong5','주먹 인사','금강칠상','만나면 인사 대신 주먹부터 맞댄다'],['bangsohong','jeonghye','불문의 자매','불광나한','치는 손과 살리는 손, 같은 염주를 굴린다'],
 ['jeonghye','cheongseong5','촉산의 벗','촉산쌍절','어릴 적 같은 산길을 오르내렸다'],['jeonghye','blood5','구원과 피','혈련정토','살리려는 이와 피를 마시는 이'],
 ['jeonghye','ice5','녹지 않는 손','불광빙심','얼어붙은 손을 끝내 잡아 준 사람'],['jeonghye','tang5','사천의 두 꽃','불광만천','아미와 당가, 사천을 나눠 가진 이웃'],
 ['noeso','ice5','조용해지는 벼락','빙백뇌정','시끄러운 벼락이 눈 앞에서만 조용해진다'],['noeso','gongdong5','벼락과 불','뇌화','누가 더 시끄러운지 아직 결판이 나지 않았다'],
 ['cheongseong5','jeoneunja','말썽꾼의 판','청풍육박','십 초를 못 참는 말썽꾼과, 도박장 주인'],['cheongseong5','tang5','촉중 악동','청풍암우','성도 저잣거리를 뒤집어 놓던 두 말썽꾼'],
 ['danchaeun','gongdong5','격식 없는 사람','칠상사일','격식을 따지는 아가씨와, 격식을 모르는 권사'],['danchaeun','jeoneunja','값을 아는 사람들','사일육박','넉넉히 치르는 아가씨와, 꼭 받아 내는 주인'],
 ['danchaeun','heukryeon','공주와 마녀','사일천마','서로를 내려다보느라 둘 다 고개가 아프다'],
 ['gongdong5','beggar5','밥내기 싸움','항룡칠상','진 쪽이 밥을 사기로 했는데 둘 다 돈이 없다'],['gongdong5','tang5','권갑 장인','칠상기관','부서진 권갑을 고쳐 주는 사람과, 고치자마자 또 부수는 사람'],
 ['heukryeon','blood5','마도쌍화','혈마쌍무','마도에 핀 두 송이'],['heukryeon','ice5','북해와 천산','빙마천강','서로의 땅을 넘지 않기로 한 맹약'],
 ['blood5','ice5','얼음과 피','빙혈','차가운 것과 뜨거운 것이 서로를 궁금해한다'],['blood5','tang5','독과 피','혈독','서로의 재료를 탐낸다'],
 ['jeoneunja','beggar5','소문 내기','항룡육박','도박장 주인과, 강호의 소문이 모이는 후개']];
for(const e of RG_BOND15){const o=BOND.find(q=>(q[0]===e[0]&&q[1]===e[1])||(q[0]===e[1]&&q[1]===e[0]));if(o){o[2]=e[2];o[3]=e[3];o[4]=e[4]}else BOND.push(e.slice())}
const RG_BIO={
 maeseolhwa:['매화검후','화산의 대사저. 눈 덮인 연화봉에서 홀로 이십사수매화검을 완성했다. 말씨는 부드럽지만 한번 뽑은 검은 꽃이 다 질 때까지 거두지 않는다. 화산에 쳐들어왔던 흑련과 못다 가린 승부를 마저 가리려고 산을 내려왔다.'],
 wicheongrang:['유성검','종남 장문의 딸. 규율을 글자 그대로 지키고, 한 번 정한 상대는 끝까지 쫓는다. 가늘고 긴 검 끝에 별빛이 맺히면 승부는 이미 난 것이다. 흐트러진 모습을 보인 적이 없으나 칭찬을 들으면 귀만 빨개진다.'],
 yusoyo:['운무선자','무당의 떠돌이 도사. 구름 위에서도 낮잠을 자고, 깨우면 그제야 싸운다. 화내는 법도 급한 것도 없다. 허리의 호리병이 비면 그날 수련은 끝이다. 태극의 기운을 이불처럼 두르고 다니는데, 그 이불을 걷어차는 쪽이 늘 다친다.'],
 bangsohong:['나한소녀','숭산 아래 표국 집 딸이자 소림 속가 제자. 불의를 보면 말보다 손바닥이 먼저 나간다. 목에 건 큰 염주도 금빛 장법도 스승에게 받은 것이다. 발차기는 혼자 익혔는데, 스승은 아직 모르는 척해 준다.'],
 jeonghye:['금정보살','아미의 성녀. 다친 사람을 보면 적이라도 먼저 손을 댄다. 그래서 싸움터에서 가장 늦게까지 서 있는 사람이기도 하다. 금빛 연꽃 지팡이가 밝아지면 쓰러진 이가 다시 일어선다. 피를 마시는 적령도 구할 수 있다고 아직 믿는다.'],
 noeso:['뇌정선자','곤륜 설봉에서 벼락을 맞고도 살아남았다. 그 뒤로 검에 번개가 붙고, 머리 한 가닥이 푸르게 셌다. 성미가 급하고 목소리가 크며, 생각보다 검이 먼저 나간다. 북해의 설리 앞에서만 이상하게 조용해진다.'],
 cheongseong5:['청풍쾌검','청성의 말썽꾼이자 가장 빠른 손. 진지한 얼굴을 십 초 이상 유지하지 못한다. 대나무 피리를 검처럼 휘두르는데, 검보다 빠르다는 것이 본인의 주장이다. 어릴 적 당화린과 성도 저잣거리를 뒤집어 놓았다.'],
 danchaeun:['채운공주','대리 단씨의 후예. 도도하고, 사람을 내려다보는 버릇이 있다. 해를 새긴 금검을 머리 위로 들면 검날에 불이 붙는다. 값은 늘 넉넉히 치르고, 빚지는 것을 무엇보다 싫어한다.'],
 gongdong5:['칠상권','공동의 권사. 막는 팔째로 부순다는 말을 실제로 한다. 변방의 싸움터에서 자라 격식을 모르고, 지고는 못 산다. 쇠 권갑이 달아오르면 주먹에 불이 붙는다. 진 상대는 해마다 찾아가 다시 붙는다.'],
 heukryeon:['흑련마녀','천마신교의 소교주. 정파가 늘 자기를 먼저 건드린다고 투덜대지만, 화산에 먼저 쳐들어간 쪽은 자신이다. 제 키만 한 검은 칼을 한 손으로 든다. 그날 매설화와 가리지 못한 승부를 잊지 않았고, 북해의 설리와는 서로의 땅을 넘지 않기로 맹약했다.'],
 blood5:['혈하선자','혈교의 성녀이자 무희. 피 냄새로 사람을 알아본다. 붉은 비단 띠는 춤출 때는 옷자락이고 싸울 때는 칼날이다. 나른한 말투 뒤에서 누구의 피인지만 따진다. 아미의 정혜가 왜 자기를 포기하지 않는지 알지 못한다.'],
 jeoneunja:['천금야차','사도련 도박장의 주인. 뭐든 내기로 정하고, 진 빚은 꼭 갚는다. 받을 빚은 더 꼭 받는다. 주사위와 엽전을 암기로 쓰고 쇠 부채로 막는다. 머리 옆의 여우 가면은 판돈이 가장 컸던 날의 전리품이다.'],
 ice5:['빙백선자','북해빙궁의 제자. 가까이 오지 말라는 말은 경고가 아니라 걱정이다. 곁에 선 사람이 얼어붙는 것을 여러 번 보았다. 검도 지팡이도 없이 손바닥 하나로 싸우고, 손이 지나간 자리에는 서리가 남는다.'],
 beggar5:['소룡두','개방의 후개. 밥 한 끼에 용 한 마리를 보여 준다는 말은 농담이 아니다. 기운 옷에 대나무 봉 하나가 가진 것의 전부인데, 강호의 소문은 전부 그녀의 귀를 거친다. 화산 아래 주막에는 매설화와 나눠 진 외상이 아직 남아 있다.'],
 tang5:['천수나찰','사천당가의 소가주. 아프기 전에 끝난다는 말로 상대를 달랜다. 등에 진 기관 상자와 독을 함께 다루는 것은 당가에서도 그녀뿐이다. 어릴 적 청아와 성도를 뒤집어 놓았고, 아미의 정혜와는 사천을 나눠 가진 이웃으로 지낸다.']};
if(typeof BIO!=='undefined')Object.assign(BIO,RG_BIO);
const rgBonds=id=>RG15.filter(o=>o!==id).map(o=>bondOf(id,o)).filter(b=>b&&b.k==='bond').map(b=>Object.assign({o:b.a===id?b.b:b.a},b));

function rgFormOk(M,kind,i){const k=RG_KIN15[M.id];return i===0||(!!k&&!!k[i-1]&&(M.brk||0)>=RG_FORM_BRK[kind][i])}
function rgFormSet(W,id,kind,i){const M=W.own[id];if(W.run||!M||!rgFormOk(M,kind,i))return false;const G=W.rgm;G.fm=G.fm||{};const f=(G.fm[id]||[0,0]).slice();f[kind]=i;G.fm[id]=f;M.fm=f;W.ev.push({k:'save'});return true}
/* ── 인물 전용 비급(12/9 사용자: "그 특색에 따라서 강해지는 게 맞다 · 아 이 캐릭은 이런 게 강하구나 티 나게") ──
   그 인물에게만 걸린다(rgStats). pv = 그 인물의 고유 능력 값을 키우는 정도(대성 전 기준, 성취 배율 RG_OWN_K를 곱한다), 나머지는 그 인물의 기술·궁극기·기본 공격 등.
   들고 시작하고(동료도 들고 온다), 돌파 0~5에 따라 3·5·7·9·10·12성(대성) */
const RG_OWN={
  maeseolhwa:['이십사수매화검보',{pv:1,ultB:.5,qi:.2}],jong5:['종남 일점홍결',{pv:1,crit:.1,skB:.3}],wudang5:['태극 유운결',{pv:1,cdK:.75,dr:.1}],shaolin5:['나한 항마공',{pv:1,skB:.4,hp:.15}],jeonghye:['금정 불광경',{ultB:.3,qi:.35,hp:.2,cdK:.8}],
  kunlun5:['운룡 잔영보',{skB:.6,spd:.1,atkB:.15}],cheongseong5:['청풍 쾌검결',{pv:1.2,atkB:.25,qi:.25}],jeomchang5:['사일 검인결',{pv:1,cdK:.75,skB:.2}],gongdong5:['칠상 파쇄결',{pv:.8,skB:.3,hp:.1}],heukryeon:['천마 흡성대법',{pv:1.4,ultB:.3,qi:.3}],
  blood5:['혈마 광혈공',{pv:1.2,ls:.04,atk:.15}],sado5:['암영 배후술',{pv:1,skB:.4,crit:.1}],ice5:['빙백 빙심결',{pv:1,ultB:.3,cdK:.75}],beggar5:['타구 난전결',{pv:1.2,dr:.12,ultB:.3}],tang5:['만독 연독경',{pv:.4,dot:.4,cdK:.75}],
  jinmugyeol:['낙화 만개결',{pv:1,ultB:.5}],yukchuyeong:['원시 추성결',{pv:1,crit:.12,skB:.3}],baegunha:['양의 포진도',{pv:1,cdK:.7,dr:.1}],seokyeon:['불괴 금강공',{pv:1,hp:.25,dr:.12}],neungun:['표설 연환장',{pv:1.2,ultB:.4,qi:.2}],
  noeso:['구천 뇌정결',{pv:1,cdm:.4,skB:.25}],jugyeong:['엽하 그늘보',{pv:1,skB:.4,spd:.1}],yeomha:['낙일 잔불결',{pv:1,dot:.5,ultB:.3}],cheolyeonhwa:['붕산 축경결',{pv:1,skB:.5,hp:.1}],samuheun:['마군 광전결',{pv:1.2,ls:.04,ultB:.3}],
  baeksaui:['환혈 의경',{pv:1.5,hp:.2,cdK:.75}],cheonmyeonho:['천면 기습술',{pv:1,ultB:.5,crit:.1}],hanwol:['만년 빙갑공',{pv:.6,hp:.2,skB:.3}],nosam:['취권 취보결',{pv:1,cdK:.75,atkB:.2}],dangsoroe:['벽력 연쇄뢰',{pv:1,skB:.4,cdK:.8}],
  seodohwa:['도화 낙영결',{pv:1,skB:.4,spd:.1}],wicheongrang:['추성 일관결',{pv:1,atkB:.25,crit:.1}],yusoyo:['혼원 면장공',{pv:.6,skB:.3,hp:.2}],bangsohong:['나한 연환각',{pv:1,cdK:.75,atkB:.2}],myoeum:['범음 해조경',{pv:1,qi:.4,ultB:.2}],
  biyeon:['천리 질주보',{pv:.6,spd:.12,skB:.4}],sodam:['세우 난도결',{pv:1.2,atkB:.25,crit:.1}],danchaeun:['사일 귀골결',{pv:1,crit:.12,skB:.3}],gwakdan:['천단 담금질',{pv:.8,skB:.4,atk:.1}],mukran:['묵영 시립결',{pv:1.2,cdK:.7,ultB:.4}],
  hongra:['혈릉 혈무결',{pv:1,dot:.4,skB:.3}],jeoneunja:['삼육 판돈결',{pv:1,skB:.4,crit:.1}],donga:['북명 오한결',{pv:1,hp:.15,ultB:.4}],churyeong:['타구 떼창결',{pv:1.2,skB:.4,dr:.1}],dangsua:['만천 자수결',{pv:1,dot:.4,cdK:.75}]};
/* 인물 고유 장치(CHARS 의 dev)를 키우는 값(대성 전 기준). 이름 뒤 숫자는 RG_OWN_K 를 곱한다.
   dur 기술·궁극기 지속 · stk 쌓임 속도 · stkN 쌓임 최대 · killQi 처치 기 · frz 얼림 · refund 궁극기 뒤 기 환급 → M.bk(원래 돌파 효과와 같은 자리)
   나머지는 M.dv 에 들어가 30_world.js 의 dvv/dvn 자리에서 읽는다 */
const RG_DEV={
  maeseolhwa:{stkN:12,dur:.5},jong5:{stk:.8},wudang5:{dur:.6},shaolin5:{grogK:.6},jeonghye:{dur:.6},kunlun5:{killQi:6},cheongseong5:{dur:.6},jeomchang5:{sealR:14},gongdong5:{openT:3},heukryeon:{dur:.5,splashM:.35},
  blood5:{modeDmg:.2,modeHeal:.05},sado5:{markT:4},ice5:{dur:.5,frz:.5},beggar5:{dur:.6},tang5:{dur:.5,psnR:20},jinmugyeol:{markN:2},yukchuyeong:{focMax:2,focV:.06},baegunha:{dur:.6},seokyeon:{gritN:3,dur:.4},neungun:{stkN:10},
  noeso:{chainN:2,chainV:.25},jugyeong:{killQi:8},yeomha:{burnK:.6},cheolyeonhwa:{stk:.7},samuheun:{dur:.5},baeksaui:{medicK:.8,dur:.4},cheonmyeonho:{refund:15},hanwol:{dur:.5},nosam:{dur:.6},dangsoroe:{dur:.5,mineN:2},
  seodohwa:{stkN:2,bloomV:.15,dur:.5},wicheongrang:{traceV:.04},yusoyo:{dur:.5},bangsohong:{grogK:.5},myoeum:{dur:.5},biyeon:{windX:.6},sodam:{flowV:.12},danchaeun:{farV:.25},gwakdan:{forgeV:.06,forgeN:2},mukran:{shadeN:1,dur:.5},
  hongra:{silkN:2,dur:.5},jeoneunja:{diceV:.1},donga:{frostV:.02,dur:.5},churyeong:{herdP:.06},dangsua:{needleN:4}};
for(const id in RG_DEV)if(RG_OWN[id])Object.assign(RG_OWN[id][1],RG_DEV[id]);
const RG_BKK=['dur','stk','killQi','frz','refund'];   // 나머지 장치 수치는 M.dv 로
const RG_DL={maeseolhwa:'매화 검기',wudang5:'받아넘기기·보호막',jeonghye:'불광 장판',cheongseong5:'쾌검',heukryeon:'천마강림',ice5:'얼음 안개',beggar5:'타구봉',tang5:'기관',baegunha:'진',samuheun:'불사',baeksaui:'강화',hanwol:'빙벽',nosam:'음주',dangsoroe:'지뢰',seodohwa:'자동 회피',yusoyo:'호신강기',myoeum:'범음',mukran:'그림자',hongra:'비단',donga:'한기',seokyeon:'호신강기'};
const RG_OWN_STD={pv:1,skB:1,cdK:1,ultB:1,qi:1,atkB:1,atk:1,crit:1,cdm:1,dot:1,ls:1,hp:1,dr:1,spd:1},rgOwnId=id=>'c_'+id,RG_OWN_STAR=[3,5,7,9,10,12],RG_OWN_K=[.5,.65,.8,.95,1.1,1.4];
for(const id in RG_OWN)if(CHARS[id]&&RG15.includes(id))RG_PAS[rgOwnId(id)]={n:RG_OWN[id][0],tier:3,own:id,tags:[],d:CHARS[id].n+' 전용',m:{},om:RG_OWN[id][1]};
const rgOwnBrk=(W,cid)=>{const R=W&&W.run,o=W&&(W.own[cid]||R&&R.own0&&R.own0[cid]);return clamp(o&&o.brk||0,0,5)};
function rgOwnMB(id,brk){const A=RG_PAS[id],k=RG_OWN_K[clamp(brk||0,0,5)],m={};for(const q in A.om)m[q]=q==='cdK'?1-(1-A.om[q])*k:A.om[q]*k;return m}
const rgOwnM=(W,id)=>rgOwnMB(id,rgOwnBrk(W,RG_PAS[id].own));
function rgOwnD(W,id){const C=CHARS[RG_PAS[id].own],m=rgOwnM(W,id),pc=v=>Math.round(v*100)+'%',o=[],n=v=>Math.round(v),sn=C.stk&&C.stk.name||'쌓임',dl=RG_DL[RG_PAS[id].own]||C.ult.n,fx=RG_FX[RG_PAS[id].own];if(fx)o.push((RG_BASIC[fx.t]?'기본 공격이 바뀐다: ':'검기: ')+fx.d);
  if(m.stkN)o.push('「'+sn+'」 최대 +'+n(m.stkN));if(m.stk)o.push('「'+sn+'」이 한 번에 +'+m.stk.toFixed(1)+'씩 더 쌓인다');if(m.dur)o.push('「'+dl+'」 지속 +'+pc(m.dur));if(m.killQi)o.push('쓰러뜨리면 기 +'+n(m.killQi));if(m.refund)o.push('궁극기 뒤 기 +'+n(m.refund)+' 돌려받음');if(m.frz)o.push('얼리는 시간 +'+m.frz.toFixed(1)+'초');
  if(m.gritN)o.push('금강 최대 +'+n(m.gritN));if(m.chainN)o.push('번개가 +'+n(m.chainN)+'명 더 튄다');if(m.chainV)o.push('튀는 번개 피해 +'+pc(m.chainV)+'p');if(m.medicK)o.push('기본 공격 치유 +'+pc(m.medicK));if(m.focMax)o.push('집중 최대 +'+n(m.focMax));if(m.focV)o.push('집중 하나당 피해 +'+pc(m.focV)+'p');if(m.grogK)o.push('경직 쌓임 +'+pc(m.grogK));
  if(m.splashM)o.push('휩쓸기 피해 +'+pc(m.splashM)+'p');if(m.modeDmg)o.push('혈마 상태 피해 +'+pc(m.modeDmg)+'p');if(m.modeHeal)o.push('혈마 상태 처치 회복 +'+pc(m.modeHeal)+'p');if(m.openT)o.push('무방비 +'+m.openT.toFixed(1)+'초');if(m.sealR)o.push('검인 폭발 범위 +'+n(m.sealR));if(m.psnR)o.push('독이 옮겨 가는 범위 +'+n(m.psnR));
  if(m.markT)o.push('표식 지속 +'+m.markT.toFixed(1)+'초');if(m.burnK)o.push('화상 피해 +'+pc(m.burnK));if(m.markN)o.push('꽃 표식 최대 +'+n(m.markN));if(m.mineN)o.push('지뢰 +'+n(m.mineN)+'개');if(m.needleN)o.push('침 최대 +'+n(m.needleN));if(m.traceV)o.push('추적 하나당 피해 +'+pc(m.traceV)+'p');
  if(m.frostV)o.push('서리 하나당 피해 +'+pc(m.frostV)+'p');if(m.farV)o.push('멀 때 피해 +'+pc(m.farV)+'p');if(m.forgeV)o.push('상태 하나당 피해 +'+pc(m.forgeV)+'p');if(m.forgeN)o.push('세는 상태 +'+n(m.forgeN));if(m.shadeN)o.push('그림자 +'+n(m.shadeN));if(m.silkN)o.push('비단으로 묶는 적 +'+n(m.silkN));
  if(m.bloomV)o.push('도화 하나당 기술 피해 +'+pc(m.bloomV)+'p');if(m.diceV)o.push('주사위 눈 하나당 피해 +'+pc(m.diceV)+'p');if(m.windX)o.push('질풍 가득 일격 +'+m.windX.toFixed(1)+'배');if(m.flowV)o.push('가랑비 검기 피해 +'+pc(m.flowV)+'p');if(m.herdP)o.push('모인 적 하나당 피해 +'+pc(m.herdP)+'p');
  if(m.pv)o.push('고유 「'+C.pas.n+'」 효과 +'+pc(m.pv));if(m.skB)o.push('「'+C.sk.n+'」 피해 +'+pc(m.skB));if(m.cdK)o.push('「'+C.sk.n+'」 재사용 -'+pc(1-m.cdK));if(m.ultB)o.push('「'+C.ult.n+'」 피해 +'+pc(m.ultB));if(m.qi)o.push('궁극기 기 +'+pc(m.qi));
  if(m.atkB)o.push('기본 공격 +'+pc(m.atkB));if(m.atk)o.push('공격 +'+pc(m.atk));if(m.crit)o.push('치명 +'+pc(m.crit));if(m.cdm)o.push('치명 피해 +'+pc(m.cdm));if(m.dot)o.push('독·출혈·화상 피해 +'+pc(m.dot));if(m.ls)o.push('입힌 피해의 '+pc(m.ls)+' 회복');if(m.hp)o.push('체력 +'+pc(m.hp));if(m.dr)o.push('받는 피해 -'+pc(m.dr));if(m.spd)o.push('이동 +'+pc(m.spd));
  return o.join(' · ')+' — '+C.n+'에게만 걸린다'}
const rgOwnName=(W,id)=>{const b=rgOwnBrk(W,RG_PAS[id].own);return RG_PAS[id].n+' '+RG_OWN_STAR[b]+'성'+(b>=5?' 대성':'')};
/* 그 인물의 능력치에 전용 비급을 건다(rgStats 끝에서) */
function rgOwnApply(M){const R=M.rg,id=rgOwnId(M.id);if(!R||!R.pas||!R.pas.includes(id)||!RG_PAS[id])return;const m=rgOwnMB(id,M.brk),F=M.fx,B=M.bk,DV=M.dv||(M.dv={});for(const q in m)if(RG_BKK.includes(q))B[q]=(B[q]||0)+m[q];else if(!(q in RG_OWN_STD))DV[q]=m[q];
  if(m.pv)M.pv*=1+m.pv;if(m.hp){const o=M.max;M.max=Math.round(M.max*(1+m.hp))}if(m.atk)M.atk*=1+m.atk;if(m.spd)M.spd*=1+m.spd;
  F.crit+=m.crit||0;F.cd+=m.cdm||0;F.dr=Math.min(.6,F.dr+(m.dr||0));F.atkB+=m.atkB||0;F.skB+=m.skB||0;F.ultB+=m.ultB||0;F.dotB=(F.dotB||0)+(m.dot||0);
  B.qi=(B.qi||0)+(m.qi||0);if(m.cdK)B.cd=(B.cd||1)*m.cdK;B.ls=(B.ls||0)+(m.ls||0)}
const rgItem=id=>RG_PAS[id]||RG_ART[id]||RG_GG[id]||RG_SIM[id]||RG_FIN[id]||RG_WPN[id],rgIsArt=id=>!!RG_ART[id],rgKind=id=>RG_ART[id]?'art':RG_GG[id]?'gg':RG_SIM[id]?'sim':RG_FIN[id]?'fin':RG_WPN[id]?'wpn':'pas';
const RG_ALL=()=>Object.keys(RG_ART).concat(Object.keys(RG_PAS),Object.keys(RG_GG),Object.keys(RG_SIM),Object.keys(RG_FIN),Object.keys(RG_WPN)),RG_KN={art:'쓰는 무공',pas:'비급',gg:'경공',sim:'심법',fin:'필살기',wpn:'무기'},RG_FG=100;
function rgMeta(W,sv){W.rgm=Object.assign({best:0,runs:0,wins:0,ins:0,seen:{},first:{},unl:{},bk:{},heat:0},sv);if(!W.rgm.bk)W.rgm.bk={};W.rgm.up=Object.assign({hp:0,gold:0,nq:0,reroll:0,art:0,shop:0,rest:0,pick:0,heal:0},sv&&sv.up);rgFix(W);return W.rgm}
/* 뽑을 수 있는 인물은 ★5뿐(12/8 사용자: ★3·★4는 던전 안 사람으로 쓴다). 처음에는 1기 셋을 준다 */
const RG_START=['maeseolhwa','jeonghye','heukryeon'],RG_NPC=CHAR_IDS.filter(id=>CHARS[id].star<5);
const rgPlayable=id=>RG15.includes(id);
function rgFix(W){for(const id in W.own)if(!rgPlayable(id))delete W.own[id];else W.own[id].fm=(W.rgm.fm||{})[id]||null;if(!Object.keys(W.own).length)for(const id of RG_START)W.own[id]=mkMember(id);W.team=(W.rgm.lead&&W.own[W.rgm.lead]?[W.rgm.lead]:Object.keys(W.own).slice(0,1));W.party=W.team.map(id=>W.own[id]);applyBonds(W)}
/* 해금: 흔한 것(tier 1)은 처음부터 던전에 나온다. 귀한 것·절세는 초빙으로 열어야 나온다. 한 번 열린 것은 다시 안 나온다 */
const rgOpen=(W,id)=>{const it=rgItem(id);return it.cur||it.set?true:it.lock?!!W.rgm.bk[it.lock]:it.own?true:it.tier===1||!!it.open||!!W.rgm.unl[id]};
const rgLocked=W=>RG_ALL().filter(id=>!rgOpen(W,id)&&!rgItem(id).lock);   // 우두머리 무공은 초빙으로 안 열린다
const RG_CHAR_RATE=.03,RG_PITY=50,RG_DUP_INS=30,RG_FULL_INS=5,RG_PICK_N=60;   // 12/8 저녁 사용자: 인물이 너무 잘 나올 것 같다 → 3%·보장 50번. 해금이 끝난 뒤에는 깨달음과 함께 인물 조각(60개면 골라 받는 선택권)
function rgPull(W,n,rnd){rnd=rnd||Math.random;if(W.run||W.tix<n)return null;W.tix-=n;W.pullN=(W.pullN||0)+n;const G=W.rgm,out=[];
  for(let i=0;i<n;i++){W.pity++;if(W.pity>=RG_PITY||rnd()<RG_CHAR_RATE){W.pity=0;const pool=CHAR_IDS.filter(rgPlayable),id=pool[Math.floor(rnd()*pool.length)],o=W.own[id];
      if(!o){W.own[id]=mkMember(id);out.push({t:'char',id,star:5,res:'new'})}else if(o.brk<BRK_MAX){o.brk++;refit(o);out.push({t:'char',id,star:5,res:'brk',brk:o.brk})}else{G.ins+=RG_DUP_INS;out.push({t:'char',id,star:5,res:'ins',n:RG_DUP_INS})}}
    else{const L=rgLocked(W);if(L.length){let sum=0;const w=id=>rgItem(id).tier===3?1:3;for(const id of L)sum+=w(id);let r=rnd()*sum,pk=L[0];for(const id of L){r-=w(id);if(r<=0){pk=id;break}}G.unl[pk]=1;out.push({t:'item',id:pk})}
      else{G.ins+=RG_FULL_INS;G.shard=(G.shard||0)+1;if(G.shard>=RG_PICK_N){G.shard-=RG_PICK_N;G.pick=(G.pick||0)+1}out.push({t:'ins',n:RG_FULL_INS})}}}
  W.ev.push({k:'save'});return out}

/* ── 층 만들기: 5×5 격자에 방 10개를 나무 모양으로 잇고(가끔 고리 하나), 가장 먼 끝 방이 우두머리 ── */
const RG_DIR={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]},RG_OPP={n:'s',s:'n',e:'w',w:'e'};
function rgTier(f){const O=REG_ORDER,n=O.length;return f<=1?O.slice(0,2):f===2?O.slice(2,4):f===3?O.slice(4,6):f===4?[O[n-2],O[n-3]]:[O[n-1],O[n-2]]}   // 1층 섬서·하남 · 2층 호북·사천 · 3층 호남·귀주 · 4층 운남 · 5층(과 숨은 층) 광서. 우두머리는 앞의 것
function rgFloor(W){if(W.run.floor>=4)rgUnlockX(W,'f4');const R=W.run,rng=R.rng,hid=R.floor>RG_FLOORS,N=hid?6:10,G={},rooms=[],key=(x,y)=>x+','+y;
  if(R.tf){   // 진엔딩 층: 쉼터 하나, 그 옆이 우두머리 방
    rooms.push({i:0,gx:1,gy:2,type:'rest',nb:{e:1},seen:0,clr:0,dist:0,npc:RG_NPC[Math.floor(rng()*RG_NPC.length)]},{i:1,gx:2,gy:2,type:'boss',nb:{w:0},seen:0,clr:0,dist:1,key:'G_11',lv:1+(R.floor-1)*5+4});
    R.reg=rgTier(R.floor)[0];R.rooms=rooms;R.cur=0;return rooms}
  const add=(x,y)=>{const r={i:rooms.length,gx:x,gy:y,type:'fight',nb:{},seen:0,clr:0};rooms.push(r);G[key(x,y)]=r;return r};add(2,2);
  let guard=0;while(rooms.length<N&&guard++<500){const a=rooms[Math.floor(rng()*rooms.length)],d='nsew'[Math.floor(rng()*4)],x=a.gx+RG_DIR[d][0],y=a.gy+RG_DIR[d][1];
    if(x<0||y<0||x>4||y>4||G[key(x,y)]||Object.keys(a.nb).length>=3)continue;const b=add(x,y);a.nb[d]=b.i;b.nb[RG_OPP[d]]=a.i}
  // 시작 방에서의 거리
  const dist=rooms.map(()=>-1);dist[0]=0;const q=[0];while(q.length){const i=q.shift();for(const d in rooms[i].nb){const j=rooms[i].nb[d];if(dist[j]<0){dist[j]=dist[i]+1;q.push(j)}}}
  const leaves=rooms.filter(r=>r.i&&Object.keys(r.nb).length===1).sort((a,b)=>dist[b.i]-dist[a.i]);
  const boss=leaves[0];boss.type='boss';rooms[0].type='start';rooms[0].clr=1;
  const rest=rooms.filter(r=>r.type==='fight'),take=pred=>{const c=rest.filter(pred),r=c.length?c[Math.floor(rng()*c.length)]:rest[Math.floor(rng()*rest.length)];rest.splice(rest.indexOf(r),1);return r};
  const leaf=r=>Object.keys(r.nb).length===1;if(!hid){take(leaf).type='chest';take(r=>dist[r.i]>=2).type='shop'}take(r=>dist[r.i]>=2).type='rest';
  // 고리 하나: 이웃한 두 방을 더 잇는다(우두머리 방은 빼고)
  for(const a of rooms){if(a.type==='boss')continue;const d=rng()<.5?'e':'s',b=G[key(a.gx+RG_DIR[d][0],a.gy+RG_DIR[d][1])];if(b&&b.type!=='boss'&&a.nb[d]==null&&rng()<.25){a.nb[d]=b.i;b.nb[RG_OPP[d]]=a.i;break}}
  // 지방(분위기)과 방 틀: 층마다 그 급의 지방 둘을 섞는다. 우두머리는 그중 하나의 것
  const regs=rgTier(R.floor).slice();for(let i=regs.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[regs[i],regs[j]]=[regs[j],regs[i]]}
  const use=R.floor>=4?rgTier(R.floor):regs.slice(0,2),pool=[];for(const r of use)for(const k of REGION[r].dun.rooms)pool.push(k);for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  let n=0;const lv0=1+(R.floor-1)*5;
  if(R.floor>=2&&!hid){const f=rooms.filter(r=>r.type==='fight'&&dist[r.i]>=2),e=f[Math.floor(rng()*f.length)];if(e){e.type='elite';e.key='Z_'+Object.keys(SECT)[Math.floor(rng()*15)];e.lv=lv0+2}}   // 2층부터 싸움 방 하나는 문파 사범이 막아선다
  for(const r of rooms)if(r.type==='shop'||r.type==='rest'||r.type==='start'){r.npc=RG_NPC[Math.floor(rng()*RG_NPC.length)];if(r.type==='start'){const k=Object.keys(RG_NEV);r.ev=k[Math.floor(rng()*k.length)]}}
  for(const r of rooms){r.dist=dist[r.i];if(r.type==='elite')continue;if(r.type==='fight'){r.key=pool[n%pool.length];r.lv=lv0+Math.min(3,Math.floor(n/2));n++}else if(r.type==='boss'){r.key=hid?'G_'+(1+Math.floor(rng()*TOMB.length)):REGION[use[0]].dun.boss;r.lv=lv0+3}}
  // 숨은 방(1~3층에 하나씩): 문이 없는 벽 너머. 깬 방에서 무공·필살기를 쓰면 벽이 무너지고, 길을 아는 길손이 알려 주기도 한다. 안에는 은거한 사람이 신물 조각을 준다 — 셋을 모으면 3층 끝에서 숨은 층으로 갈 수 있다
  if(!hid){const c=[];for(const a of rooms){if(a.type==='boss'||a.type==='start')continue;for(const d of 'nsew'){const x=a.gx+RG_DIR[d][0],y=a.gy+RG_DIR[d][1];if(x>=0&&y>=0&&x<=4&&y<=4&&!G[key(x,y)]&&a.nb[d]==null)c.push([a,d,x,y])}}
    if(c.length){const [a,d,x,y]=c[Math.floor(rng()*c.length)],b=add(x,y),n4=RG_NPC.filter(id=>CHARS[id].star===4);b.type='secret';b.clr=1;b.npc=n4[Math.floor(rng()*n4.length)];b.nb[RG_OPP[d]]=a.i;a.sec={d,j:b.i,f:0}}}
  R.reg=use[0];R.rooms=rooms;R.cur=0;return rooms}
function rgRebuild(W){const R=W.run,p=W.pl,at=[p.x,p.y];enterMap(W,rgMap(W,R.rooms[R.cur]),at);W.locked=false;W.waveT=0}
function rgFind(W,rm){const R=W.run;if(!rm.sec||rm.sec.f)return false;rm.sec.f=1;rm.nb[rm.sec.d]=rm.sec.j;R.rooms[rm.sec.j].known=1;if(R.cur===rm.i&&!W.locked){rgRebuild(W);W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-44,s:'숨은 문이 드러났다!',c:'#d8a0ff',big:1});W.ev.push({k:'shake',v:5})}W.ev.push({k:'rgRoom'});return true}
function rgSecretTry(W){const R=W.run,i=R.cur;if(!R.rooms[i].sec||R.rooms[i].sec.f)return;W.later.push({t:.9,f:()=>{if(W.run===R&&R.cur===i&&!W.locked&&!R.pick&&W.pl.st==='idle')rgFind(W,R.rooms[i])}})}
const RG_SAGE='여기까지 찾아오다니. 이건 우리 문파가 잃어버린 신병의 조각이오. 셋을 모으면 맨 아래에서 길이 하나 더 열릴 거요.';
const RG_TYPE={secret:'숨은 방',start:'들머리',fight:'싸움터',elite:'연무장',chest:'보물 방',shop:'상점',rest:'쉼터',boss:'우두머리 방'};
/* ── 방 만들기(12/8 밤 고쳐 씀. 사용자: "맵이 너무 단조롭다 · 벽으로 들어가야 한다") ──
   예전에는 옛 던전 방 틀(ROOMS)을 그대로 써서 66개 중 57개가 회색 돌바닥에 같은 크기였다. 이제 적 구성만 ROOMS 에서 가져오고, 방은 여기서 짓는다:
   바닥 분위기(RG_THEME, 층마다 둘셋) × 크기(RG_SHAPE) × 안쪽 구조(기둥·못·담·모서리) × 소품. 같은 방은 다시 들어가도 같게(방마다 씨앗) */
const RG_THEME={
  /* traps: 그 분위기의 방에 놓이는 함정 종류 — spike 가시 바닥(제자리) · dart 화살(벽에서 방을 가로질러) · flame 불길(벽에서 굵고 짧게) · rock 낙석(서 있는 자리로) */
  forest:{n:'숲길',traps:['spike'],base:'.',door:'=',mix:[[',',.14],['d',.1]],props:['oak','pine','bush','rock','stump','bush'],pond:.5},
  bamboo:{n:'대숲',traps:['spike','dart'],base:'d',door:'=',mix:[['.',.12],['=',.05]],props:['bamboo','bamboo','bamboo','rock','lantern','stump'],pond:.3},
  ruin:{n:'옛 절터',traps:['spike','flame'],base:'s',door:'s',mix:[['=',.05]],props:['statue','lantern','stele','rock','crate'],pond:.15},
  cave:{n:'동굴',traps:['rock','spike'],base:'=',door:'=',mix:[['a',.12],['d',.05]],props:['rock','rock','crate','barrel','stump'],pond:.5},
  hall:{n:'전각',traps:['flame','dart'],base:'b',door:'s',mix:[],rim:'s',props:['lantern','banner','crate','statue','barrel'],pond:0},
  court:{n:'연무장',traps:['dart','flame'],base:'S',door:'s',mix:[['s',.1]],props:['lantern','statue','banner','dummy','dummy'],pond:.2},
  tomb:{n:'능묘',traps:['spike','dart','rock'],base:'a',door:'s',mix:[['s',.08],['S',.05]],props:['stele','stele','statue','rock','lantern'],pond:.15}};
const RG_FLOOR_THEME=[['forest','bamboo','ruin'],['cave','bamboo','ruin'],['hall','court','ruin'],['cave','tomb','hall'],['tomb','court','hall'],['tomb','court']];
const RG_SHAPE={hall:[15,22],square:[15,16],wide:[21,16],big:[19,24],small:[13,14]};
/* ── PC판(12/9 사용자 친구: "PC 버전으로" · "너무 쉽다" → "게임 화면이 작으니 더 다양한 패턴이랑 더 넓은 화면이니까 더 피하기 힘들고") ──
   넓은 PC 화면에서 판을 시작하면 R.pc. 폰판은 하나도 바뀌지 않는다.
   ① 방이 가로로 넓다 ② 무리가 1.5배 ③ 적마다 PC판 기술이 하나(3층부터 둘) 더 ④ 모든 탄 공격이 촘촘하고 조금 빠르다
   ⑤ 우두머리는 처음부터 분노 때 기술까지 다 쓴다 ⑥ 2층부터 쓰러진 적이 가끔 탄을 뿌린다 */
const RG_SHAPE_PC={hall:[31,17],square:[25,17],wide:[33,19],big:[35,21],small:[19,13]},RG_PC_MORE=.5,RG_PC_BURST=.35,RG_PC_ATK=1.2;
const RG_PC_MELEE=[{k:'slam',w:.7,r:36,mul:1.1,rec:.6,cd:2.2,ring:8,rspd:84,col:'#ff9a6a'},{k:'arc',w:.45,r:32,a:2.2,mul:1,rec:.4,cd:1.8,fanN:5,fanSpd:105,col:'#ffb070',reps:2,w2:.3}];
const RG_PC_RANGED=[{k:'spiral',w:.5,dur:1.6,arms:2,rate:.1,spd:86,mul:.7,rec:.7,cd:2.6,col:'#ffd06a'},{k:'ring',w:.55,n:14,spd:80,mul:.7,rec:.5,cd:2.2,col:'#c8a0ff'}];
function rgPcPats(e,floor){if(e.boss)return null;const far=(e.range||0)>=60||e.keep,A=far?RG_PC_RANGED:RG_PC_MELEE,B=far?RG_PC_MELEE:RG_PC_RANGED,out=[A[(e.hp|0)%A.length]];if(floor>=3)out.push(far?A[((e.hp|0)+1)%A.length]:B[(e.hp|0)%B.length]);return e.pats.concat(out)}
/* 12/9 "와이드가 너무 좁다": PC판 방은 판을 시작할 때의 화면 크기(R.pcSz, 게임 화소)에 맞춰 짓는다 → 어느 모니터에서나 가로를 꽉 채운다 */
function rgPcShape(R){const z=R.pcSz;if(!z)return RG_SHAPE_PC;const S=clamp(Math.floor(z[0]/TS),25,64),H=clamp(Math.floor((z[1]-22)/TS),13,34);
  return{big:[S,H],wide:[S,Math.max(13,H-2)],hall:[Math.max(25,S-4),H],square:[Math.max(23,Math.round(S*.78)),Math.max(13,H-2)],small:[Math.max(19,Math.round(S*.55)),Math.max(13,Math.round(H*.75))]}}
const RG_PC_AMP=new Map();
function rgPcAmp(p,floor){const key=floor>=3?3:1,M=RG_PC_AMP.get(p)||{};if(M[key])return M[key];const q=Object.assign({},p),v=1.1;
  if(q.k==='shot'){q.n=q.n+(q.n>1?2:2);q.fan=q.fan||.16;if(q.n>3)q.fan=Math.min(q.fan,.5/(q.n-1)*2);q.spd*=v}
  else if(q.k==='ring'){q.n=Math.round(q.n*1.4);q.spd*=v;if(floor>=3)q.dbl=1}
  else if(q.k==='arc'){if(!q.fanN){q.fanN=3;q.fanSpd=100}q.fanSpd*=v}
  else if(q.k==='slam'||q.k==='leap'){if(!q.ring){q.ring=8;q.rspd=80;q.col=q.col||'#ff9a6a'}else q.ring=Math.round(q.ring*1.3);q.rspd*=v}
  else if(q.k==='spiral'){q.arms+=1;q.spd*=v}
  M[key]=q;RG_PC_AMP.set(p,M);return q}
function rgMap(W,rm,entry){const R=W.run,D=rm.key?ROOMS[rm.key]:null,rng=mkRng((R.seed*31+R.floor*977+rm.i*131+7)>>>0),pick=a=>a[Math.floor(rng()*a.length)];
  const fight=rm.type==='fight',boss=rm.type==='boss',el=rm.type==='elite',TH=RG_FLOOR_THEME[Math.min(5,R.floor-1)],tk=el?'court':boss?TH[0]:pick(TH),T=RG_THEME[tk],nat=tk==='forest'||tk==='bamboo'||tk==='cave';
  const r0=rng(),shape=boss?'big':el?'square':fight?(r0<.35?'hall':r0<.65?'square':r0<.85?'wide':'big'):'small',SH=R.pc?rgPcShape(R):RG_SHAPE,S=SH[shape][0],H=SH[shape][1],c=S>>1,my=H>>1;
  const m=mkMap('rg'+R.floor+'_'+rm.i,(R.tf?'강호의 끝':R.floor>RG_FLOORS?'숨은 층':R.floor+'층')+' · '+(boss||el?D.name:fight?T.n:RG_TYPE[rm.type]),S,H,T.base);m.edge=6;m.room=1;m.key=rm.key||'rg';m.idx=rm.i;m.total=R.rooms.length;m.rgRoom=rm;m.reg=R.reg;m.theme=tk;m.gid='rg'+R.seed+'_'+R.floor+'_'+rm.i+'_'+Object.keys(rm.nb).sort().join('');if(REGION[R.reg].pal)m.pal=REGION[R.reg].pal;
  const inside=(x,y)=>x>=2&&y>=2&&x<S-2&&y<H-2;
  for(let y=0;y<H;y++)for(let x=0;x<S;x++){if(!inside(x,y)){m.set(x,y,'#');continue}let h=hash(x+rm.i*7,y+R.floor*3,21);for(const q of T.mix){if(h<q[1]){m.set(x,y,q[0]);break}h-=q[1]}if(T.rim&&(x===2||y===2||x===S-3||y===H-3))m.set(x,y,T.rim)}
  // 안쪽 구조
  const at={n:[c*TS+8,2*TS+12],s:[c*TS+8,(H-3)*TS+6],w:[2*TS+12,my*TS+8],e:[(S-3)*TS+4,my*TS+8]},L=fight?Math.floor(rng()*7):boss?(rng()<.5?1:0):el?(rng()<.5?5:0):0,blk=(x,y,w,h)=>m.rect(x,y,w,h,'#'),pond=T.pond>0&&rng()<T.pond;
  const build=()=>{if(L===1){const dx=Math.max(3,Math.floor(S/4)),dy=Math.max(4,Math.floor(H/4));for(const q of [[-1,-1],[1,-1],[-1,1],[1,1]])blk(c+q[0]*dx-(q[0]<0?1:0),my+q[1]*dy-(q[1]<0?1:0),2,2)}
    else if(L===2){if(pond)m.pond(c,my,2.3,2.3);else blk(c-1,my-1,3,3)}
    else if(L===3){blk(2,my-3,c-3,1);blk(c+2,my+3,S-2-(c+2),1)}
    else if(L===4){if(pond){m.pond(4.5,5.5,1.8,1.6);m.pond(S-5.5,H-6.5,1.8,1.6)}else{blk(4,5,2,2);blk(S-6,H-7,2,2)}}
    else if(L===5){for(const q of [[2,2],[S-5,2],[2,H-5],[S-5,H-5]])blk(q[0],q[1],3,3)}
    else if(L===6){blk(c-4,my,2,1);blk(c+3,my,2,1);blk(c,my-5,1,2);blk(c,my+4,1,2)}};
  // 12/9 사용자: "일자형 맵이라 몹이 다 뭉친다 · 엔터 더 건전처럼" → 싸움 방은 바깥 모양을 깎고 엄폐물을 흩어 둔다. 문에서 한가운데로 가는 십자 길(±2칸)은 늘 비운다
  const band=(x,y)=>Math.abs(x-c)<=2||Math.abs(y-my)<=2,cover=[];
  const kinds=boss?['pillar','cross','rect']:el?['pillar','cross','donut']:fight?['L','T','cross','donut','pillar','L','cross','rect']:['rect'],SHK=kinds[Math.floor(rng()*kinds.length)];m.shape=SHK;
  const cutQ=(sx,sy,k)=>{const qx=Math.max(2,Math.floor((S-4)*k)),qy=Math.max(2,Math.floor((H-4)*k));for(let y=2;y<H-2;y++)for(let x=2;x<S-2;x++){if(band(x,y))continue;if((sx<0?x<2+qx:x>=S-2-qx)&&(sy<0?y<2+qy:y>=H-2-qy))m.set(x,y,'#')}};
  if(SHK==='L')cutQ(rng()<.5?-1:1,rng()<.5?-1:1,.42);
  else if(SHK==='T'){const sy=rng()<.5?-1:1;cutQ(-1,sy,.36);cutQ(1,sy,.36)}
  else if(SHK==='cross'){const k=boss?.24:.32;cutQ(-1,-1,k);cutQ(1,-1,k);cutQ(-1,1,k);cutQ(1,1,k)}
  else if(SHK==='donut'){const w=Math.max(2,Math.floor((S-4)*.3)),h=Math.max(2,Math.floor((H-4)*.3));blk(c-(w>>1),my-(h>>1),w,h)}
  // 12/16 사용자: "맵도 너무 네모네모야" → 바깥 테두리를 깎는다. 숲·대숲·동굴은 굽이치는 둥근 꼴, 지은 방(절터·전각·연무장·능묘)은 모서리를 비스듬히. 문으로 가는 십자 길은 그대로
  {const hw=(S-4)/2,hh=(H-4)/2,p1=rng()*6.283,p2=rng()*6.283,p3=rng()*6.283,ck=Math.max(2,Math.min(4,Math.floor(Math.min(S,H)/5)));
    for(let y=2;y<H-2;y++)for(let x=2;x<S-2;x++){if(band(x,y)||m.rows[y][x]==='#')continue;
      if(nat){const nx=(x+.5-S/2)/hw,ny=(y+.5-H/2)/hh,a=Math.atan2(ny,nx),dd=Math.pow(Math.pow(Math.abs(nx),3)+Math.pow(Math.abs(ny),3),1/3);if(dd>.93+.07*Math.sin(a*3+p1)+.05*Math.sin(a*5+p2)+.03*Math.sin(a*9+p3))m.set(x,y,'#')}
      else{const ex=Math.min(x-2,S-3-x),ey=Math.min(y-2,H-3-y);if(ex+ey<ck)m.set(x,y,'#')}}}
  let open0=0;for(let y=2;y<H-2;y++)for(let x=2;x<S-2;x++)if(m.rows[y][x]!=='#')open0++;
  const putCover=(x,y,w,h)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){if(xx<3||yy<3||xx>S-4||yy>H-4||m.rows[yy][xx]==='#')return}for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){m.set(xx,yy,'#');cover.push([xx,yy])}};
  if(SHK==='pillar'){const gx=boss?6:5,gy=boss?5:4;for(let y=3+(gy>>1);y<H-4;y+=gy)for(let x=3+(gx>>1);x<S-4;x+=gx){if(band(x,y)&&!(boss&&Math.abs(x-c)>3))continue;if(rng()<.8)putCover(x,y,boss?2:1+(rng()<.4?1:0),boss?2:1+(rng()<.4?1:0))}}
  else if(fight||el){const n=Math.round(open0/45)+1;for(let i=0;i<n;i++){const hz=rng()<.5,len=2+Math.floor(rng()*3),x=3+Math.floor(rng()*(S-7)),y=3+Math.floor(rng()*(H-7));if(Math.abs(x-c)<3&&Math.abs(y-my)<3)continue;if(nat)putCover(x,y,1+(len&1),1+(hz?1:0));else putCover(x,y,hz?len:1,hz?1:len)}}   // 낮은 담: 탄을 막는 엄폐물
  if(SHK==='rect')build();
  // 문: 세 칸 너비. 문 앞 두 칸은 늘 비운다
  for(const d in rm.nb){if(d==='n'){m.rect(c-1,0,3,2,T.door);m.doors.push({x:(c-1)*TS,y:0,w:3*TS,h:2*TS,exit:1,dir:d});m.exits.push({x:(c-1)*TS,y:0,w:3*TS,h:20,to:'rg',dir:d});m.rect(c-1,2,3,2,T.door)}
    else if(d==='s'){m.rect(c-1,H-2,3,2,T.door);m.doors.push({x:(c-1)*TS,y:(H-2)*TS,w:3*TS,h:2*TS,exit:1,dir:d});m.exits.push({x:(c-1)*TS,y:H*TS-20,w:3*TS,h:20,to:'rg',dir:d});m.rect(c-1,H-4,3,2,T.door)}
    else if(d==='w'){m.rect(0,my-1,2,3,T.door);m.doors.push({x:0,y:(my-1)*TS,w:2*TS,h:3*TS,exit:1,dir:d,side:1});m.exits.push({x:0,y:(my-1)*TS,w:20,h:3*TS,to:'rg',dir:d});m.rect(2,my-1,2,3,T.door)}
    else{m.rect(S-2,my-1,2,3,T.door);m.doors.push({x:(S-2)*TS,y:(my-1)*TS,w:2*TS,h:3*TS,exit:1,dir:d,side:1});m.exits.push({x:S*TS-20,y:(my-1)*TS,w:20,h:3*TS,to:'rg',dir:d});m.rect(S-4,my-1,2,3,T.door)}}
  // 문끼리, 그리고 한가운데까지 걸어서 닿는지. 안 닿으면 구조를 걷어 낸다
  const blocked=(x,y)=>{const t=m.rows[y][x];return t==='#'||t==='~'},flood=()=>{const seen=new Set(),st=[[c,my]];if(blocked(c,my))for(let r=1;r<4&&st.length<2;r++)for(const q of [[c+r,my],[c-r,my],[c,my+r],[c,my-r]])if(!blocked(q[0],q[1])){st[0]=q;st.push(q);break}
    const q=[st[0]];seen.add(st[0][0]+','+st[0][1]);while(q.length){const [x,y]=q.pop();for(const e of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+e[0],ny=y+e[1],k=nx+','+ny;if(nx<0||ny<0||nx>=S||ny>=H||seen.has(k)||blocked(nx,ny))continue;seen.add(k);q.push([nx,ny])}}return seen};
  let reach=flood();const doorT={n:[c,1],s:[c,H-2],w:[1,my],e:[S-2,my]};
  const bad=()=>Object.keys(rm.nb).some(d=>!reach.has(doorT[d][0]+','+doorT[d][1]))||reach.size<Math.min(open0,(S-4)*(H-4))*.6;
  if(bad()&&cover.length){for(const q of cover)m.set(q[0],q[1],T.base);reach=flood()}   // 엄폐물이 길을 막으면 엄폐물만 걷는다
  if(bad()){for(let y=2;y<H-2;y++)for(let x=2;x<S-2;x++)if(blocked(x,y))m.set(x,y,T.base);m.shape='rect';reach=flood()}
  // 소품과 적이 설 자리: 닿는 칸 가운데, 문 앞과 한가운데는 피해서
  const ent=entry||[c*TS+8,my*TS+8],nearDoor=(x,y)=>Object.keys(rm.nb).some(d=>Math.abs(x*TS+8-at[d][0])<40&&Math.abs(y*TS+8-at[d][1])<40),taken=new Set(),free=[];
  for(const k of reach){const [x,y]=k.split(',').map(Number);if(inside(x,y)&&!nearDoor(x,y))free.push([x,y])}
  const takeTile=ok=>{for(let t=0;t<40&&free.length;t++){const q=free[Math.floor(rng()*free.length)],k=q[0]+','+q[1];if(taken.has(k)||!ok(q[0],q[1]))continue;taken.add(k);for(const e of [[1,0],[-1,0],[0,1],[0,-1]])taken.add((q[0]+e[0])+','+(q[1]+e[1]));return q}return null};
  const midFar=(x,y)=>Math.abs(x-c)>2||Math.abs(y-my)>2,nP=fight?4+Math.floor(rng()*5):boss?3+Math.floor(rng()*3):3+Math.floor(rng()*3);
  if(!fight&&!boss&&!el)for(const q of [[3,3],[S-4,3],[3,H-4],[S-4,H-4]]){if(!blocked(q[0],q[1])){m.obj('lantern',q[0],q[1]);taken.add(q[0]+','+q[1])}}
  const propT=[];for(let i=0;i<nP;i++){const q=takeTile((x,y)=>midFar(x,y)&&x>2&&x<S-3&&y>2&&y<H-3);if(q){m.obj(pick(T.props),q[0],q[1]);propT.push(m.objs[m.objs.length-1])}}
  /* 12/20 사용자 "길 막혀서 못 간대"(4층 전각): 엄폐물·벽 사이 좁은 틈에 상자·석사자가 서서 문이 막혔다(2200방 중 36).
     소품까지 막힌 칸으로 치고 다시 걸어 보고, 문에 못 닿으면 막는 소품을 뒤에서부터 하나씩 치운다 */
  {const solid=o=>(OBJ[o.k.replace(/\d$/,'')]||OBJ[o.k]||{hw:0}).hw>=5,ok=()=>{const pb=new Set(propT.filter(solid).map(o=>Math.floor(o.x/TS)+','+Math.floor((o.y-8)/TS))),seen=new Set(),st=[c,my];
      const bl=(x,y)=>blocked(x,y)||pb.has(x+','+y);let s0=st;if(bl(c,my))for(const q of [[c+1,my],[c-1,my],[c,my+1],[c,my-1],[c+2,my],[c-2,my]])if(!bl(q[0],q[1])){s0=q;break}
      const qq=[s0];seen.add(s0+'');while(qq.length){const [x,y]=qq.pop();for(const e of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+e[0],ny=y+e[1],k=nx+','+ny;if(nx<0||ny<0||nx>=S||ny>=H||seen.has(k)||bl(nx,ny))continue;seen.add(k);qq.push([nx,ny])}}
      return Object.keys(rm.nb).every(d=>seen.has(doorT[d][0]+','+doorT[d][1]))};
    while(propT.length&&!ok()){const o=propT.pop();m.objs.splice(m.objs.indexOf(o),1)}}
  m.at=at;m.start=at.s;m.cx=c*TS+8;m.cy=my*TS+8;m.lv=rm.lv||1;m.boss=boss;m.elite=el;
  const cutW=w=>{const n=w.filter(q=>!ENEMY[q[0]].boss),k=Math.floor(n.length*RG_BASE_CUT+.3);if(!k)return w;const drop=new Set();for(let i=0;i<k;i++)drop.add(n[n.length-1-i]);return w.filter(q=>!drop.has(q))};   // 12/9 사용자: "기본 젠 몹이 너무 많은 것 같다" → 기본은 조금 줄이고 단계로 늘린다
  const base0=!D?[]:D.waves.map(cutW),lvW=w=>{const n=w.filter(q=>!ENEMY[q[0]].boss),k=Math.round(n.length*RG_LV_MORE*(R.lv||0)),add=[];for(let i=0;i<k&&n.length;i++)add.push(n[Math.floor(rng()*n.length)]);return w.concat(add)};
  const waves0=!D?[]:R.pc?base0.map(lvW).map(w=>{const n=w.filter(q=>!ENEMY[q[0]].boss),k=Math.ceil(n.length*Math.min(1.5,RG_PC_MORE+Math.max(0,S*H/600-1)*.5)),add=[];for(let i=0;i<k&&n.length;i++)add.push(n[Math.floor(rng()*n.length)]);return w.concat(add)}):base0.map(lvW);   // PC판: 무리 1.5배
  const placed=[];const near=(x,y)=>{if(reach.has(x+','+y))return[x,y];let b=[c,my],bd=1e9;for(const k of reach){const [u,v]=k.split(',').map(Number);if(!inside(u,v))continue;const d=(u-x)*(u-x)+(v-y)*(v-y);if(d<bd){bd=d;b=[u,v]}}return b};   // 벽이면 가장 가까운 빈칸
  m.waves=rm.clr||!D?[]:waves0.map(w=>w.map(q=>{if(ENEMY[q[0]].boss){const b=near(c,my-2);return[q[0],b[0],b[1],m.lv]}const p=takeTile((x,y)=>hyp(x*TS+8-ent[0],y*TS+8-ent[1])>(R.pc?110:76)&&placed.every(o=>Math.abs(o[0]-x)+Math.abs(o[1]-y)>=3))||takeTile((x,y)=>hyp(x*TS+8-ent[0],y*TS+8-ent[1])>76)||near(c,my);placed.push(p);return[q[0],p[0],p[1],m.lv,0,(fight||el)&&rng()<Math.min(.4,RG_LV_CURSE*(R.lv||0))?1:0]}));
  if(fight)for(const w of m.waves){if(hash(R.seed%997,rm.i*13+m.waves.indexOf(w),R.floor)<(RG_ELITE[R.floor-1]||0)){const e=w.filter(q=>!ENEMY[q[0]].boss);if(e.length)e[Math.floor(hash(rm.i,R.floor,7)*e.length)%e.length][4]=1}}
  // 함정(12/8 밤 사용자: "함정도 좀 넣고"): 싸움 방과 우두머리 방에만, 싸우는 동안에만 돈다. 깊은 층일수록 자주, 많이
  m.traps=[];if((fight||boss)&&rng()<.25+.13*R.floor){const k=pick(T.traps),n=1+(R.floor>=3&&rng()<.5?1:0);
    for(let i=0;i<n;i++){if(k==='spike'){for(let j=0;j<3;j++){const q=takeTile(midFar);if(q)m.traps.push({k,x:q[0]*TS+8,y:q[1]*TS+8,per:3.2,cd:1+j*.5+rng()})}}
      else if(k==='rock')m.traps.push({k,per:4.2,cd:2+rng()*2});
      else{let y=5+Math.floor(rng()*(H-10));if(Math.abs(y-my)<3)y=my+(rng()<.5?-3:3);const left=rng()<.5;let x0=2,x1=S-3;if(left){while(x0<S-3&&m.rows[y][x0]==='#')x0++;x1=x0;while(x1<S-3&&m.rows[y][x1+1]!=='#')x1++}else{x1=S-3;while(x1>2&&m.rows[y][x1]==='#')x1--;x0=x1;while(x0>2&&m.rows[y][x0-1]!=='#')x0--}   // 깎인 방: 벽을 뚫지 않게 그 줄의 빈 구간만
        const len=(x1-x0+1)*TS*(k==='dart'?1:.6);if(len>=4*TS)m.traps.push({k,x:left?x0*TS:(x1+1)*TS,y:y*TS+8,a:left?0:Math.PI,len,per:k==='dart'?3.6:5,cd:1.5+rng()*2})}}}
  m.spots=[];const sp=(k,dy,obj)=>{const s={k,x:m.cx,y:m.cy+(dy||0)};if(obj){m.obj(obj,c,Math.round((s.y-15)/TS));s.o=m.objs[m.objs.length-1];s.x=s.o.x;s.y=s.o.y}m.spots.push(s);return s};
  if(rm.type==='chest'&&!rm.used)sp('chest',0,'chest');if(rm.type==='shop')sp('shop',-16,'stall');if(rm.type==='rest'&&!rm.used)sp('rest',0,'fire');if(rm.npc&&(rm.type==='shop'||!rm.used)){const C=CHARS[rm.npc];m.obj('npc',c+2,Math.round(m.cy/TS)-(rm.type==='shop'?1:0),{npc:C.art,name:C.n});if(rm.type==='start'||rm.type==='secret'){const o=m.objs[m.objs.length-1];m.spots.push({k:rm.type==='secret'?'sage':'npc',x:o.x,y:o.y,o})}}if(boss&&rm.clr)sp('stairs',0,'stele');
  return m.done()}

function rgEnter(W,i,from){const R=W.run,rm=R.rooms[i];R.cur=i;rm.seen=1;for(const d in rm.nb)R.rooms[rm.nb[d]].known=1;const sz=RG_SHAPE,m=rgMap(W,rm,null),ent=from?m.at[RG_OPP[from]]:[m.cx,m.cy+40];if(!rm.clr&&from){const m2=rgMap(W,rm,ent);m.waves=m2.waves}
  enterMap(W,m,ent);if(rm.clr||rm.type!=='fight'&&rm.type!=='boss'&&rm.type!=='elite'){W.locked=false;W.waveT=0;rm.clr=1}
  R.ward=R.mod.ward?1:0;if(R.mod.setCb&&!rm.clr&&W.party[W.act]){const M=W.party[W.act];W.pl.shield=Math.round(M.max*R.mod.setCb);W.pl.shieldT=60}if(rm.type==='shop'&&!rm.goods)rm.goods=rgGoods(W);W.ev.push({k:'rgRoom'})}
function rgGo(W,dir){const R=W.run,rm=R.rooms[R.cur],j=rm.nb[dir];if(j==null||R.pick)return;rgEnter(W,j,dir)}

/* ── 능력치와 꼬리표 ── */
const RG_GSLOT=2;   // 경공도 둘까지(12/8 밤 사용자: "신법은 두 개까지 먹을 수 있게"). 둘 다 회피에 함께 걸린다
const rgHeld=R=>R.pas.concat(R.arts,R.gg,[R.sim,R.fin,R.wpn].filter(Boolean));
/* 칸이 찼을 때 무엇과 바뀌는지: 쓰는 무공·경공은 둘 가운데 고른다(slot). 심법·필살기는 하나뿐이라 그것과 바뀐다 */
const rgSlotN=R=>R&&R.neo?Math.max(1,R.neoF||1):RG_SLOT;   // 12/23 초식 판(68_neo): 무공 칸 = 발현한 초식 수(요결 칸)
const rgFull=(R,id)=>{const k=rgKind(id);return k==='art'?(R.arts.length>=rgSlotN(R)?R.arts:null):k==='gg'?(R.gg.length>=RG_GSLOT?R.gg:null):k==='sim'?(R.sim?[R.sim]:null):k==='fin'?(R.fin?[R.fin]:null):k==='wpn'?(R.wpn?[R.wpn]:null):null};
function rgTags(R){const t={};for(const id of rgHeld(R))for(const g of rgItem(id).tags)t[g]=(t[g]||0)+1;return t}
function rgRecalc(W){const R=W.run,m={},add=o=>{for(const k in o){if(k in RG_MULK)m[k]=(m[k]==null?1:m[k])*o[k];else m[k]=(m[k]||0)+o[k]}};
  for(const id of R.pas)add(RG_PAS[id].m);for(const b of R.boons)add(b);for(const g of R.gg)add(RG_GG[g].m);if(R.sim)add(RG_SIM[R.sim].m);if(R.wpn)add(RG_WPN[R.wpn].m);const T=R.tags=rgTags(R);R.syn=[];for(const g in T)for(const s of RG_SYN[g]||[])if(T[g]>=s[0]){add(s[2]);R.syn.push(g+' '+s[0])}
  const held=rgHeld(R),has=id=>held.includes(id);R.combos=[];for(const c of RG_COMBO)if(has(c[0])&&has(c[1])){add(c[4]);R.combos.push(c[2])}
  R.csyn=[];for(const e of RG_CSYN)if(has(e[1])&&R.ids.some(id=>rgCsynOn(CHARS[id],e))){add(e[4]);R.csyn.push(e[2])}
  R.sets=[];for(const k in RG_RSET)if(rgSetN(R,k)>=3){add(RG_RSET[k].m);R.sets.push(k)}
  R.curN=R.pas.filter(id=>RG_PAS[id]&&RG_PAS[id].cur).length;m.curPen=Math.min(RG_CURSE_MARK,R.curN);if(R.curN>=RG_CURSE_MARK)m.atk=(m.atk||0)+RG_MARK_ATK;if(m.pledge)m.atk=(m.atk||0)+.12*R.curN;if(m.soulK)m.atk=(m.atk||0)+.02*Math.min(20,R.soul||0);
  {const sc=RG_SOLO_C[R.ids[0]]||[0,0];m.hp=(m.hp||0)+RG_SOLO.hp+sc[0];m.atk=(m.atk||0)+RG_SOLO.atk+sc[1]}if(R.neo&&typeof neoTreeMod==='function')neoTreeMod(R,m);   // 깨달음 나무(68_neo)
  for(const k in RG_MULK)if(m[k]==null)m[k]=1;R.mod=m;const lead=W.party[0]||{c:CHARS[R.ids[0]]};R.nqMax=Math.round((rgNq0(lead.c)+(m.nq||0)+10*(W.rgm.up.nq||0))*(m.nqK||1)*rgConK(R,'nq'));R.nq=Math.min(R.nq==null?R.nqMax:R.nq,R.nqMax);
  for(const M of W.party){const o=M.max;calcStats(M);if(o&&M.max>o&&!M.dead)M.hp+=M.max-o;M.hp=Math.min(M.hp,M.max)}}
/* 12/16 사용자: "다른 애들도 많이 강해져야" → 고른 뒤 전부 확 세게. RG_BPOW: 인물마다 평타 배율(허수 10초 시험으로 적 하나·넷 피해가 고르게) · RG_POWALL: 모든 피해(기술·궁극기 포함) ×1.5. 적은 그대로라 쉬워졌다 */
const RG_BPOW={tang5:4.5,gongdong5:2.73,beggar5:2.45,blood5:2.98,jeonghye:2.71,yusoyo:1.96,jeoneunja:2.14,cheongseong5:2.48,maeseolhwa:1.96,ice5:2.06,bangsohong:1.82,heukryeon:1.8,danchaeun:1.68,noeso:1,wicheongrang:0.82},RG_POWALL=1.5;
function rgStats(M){const R=M.rg,c=M.c,m=R.mod||{},k=1+.08*(M.lv-1),S=RG_STAR[c.star]||1;
  M.awk=(M.brk||0)>=BRK_MAX;M.max=Math.round(c.hp*S*k*(1+.02*M.brk)*(1+(m.hp||0)+.04*(R.up.hp||0))*(1+(M.tpHp||0))*(M.awk?1+RG_AWK.hp:1));M.atk=c.atk*S*k*(1+(m.atk||0));M.def=c.def+2*(M.lv-1)+(m.def||0);M.dmB=(1+RG_BRK*M.brk)*(M.awk?1+RG_AWK.dm:1)*RG_POWALL;M.bpow=RG_BPOW[M.id]||1;M.spd=c.spd*(1+(m.spd||0));
  M.fx={crit:m.crit||0,cd:m.cdm||0,dr:Math.min(.5,m.dr||0),atkB:(m.atkB||0)+(M.awk?RG_AWK.atk:0),skB:(m.skB||0)+(M.awk?RG_AWK.sk:0),ultB:(m.ultB||0)+(M.awk?RG_AWK.ult:0)};
  const B=M.bk;B.qi=(B.qi||0)+(m.qi||0)+(M.awk?RG_AWK.qi:0);B.cd=(B.cd||1)*(m.cdK||1);B.ls=(B.ls||0)+(m.ls||0);rgOwnApply(M)}
function rgMember(W,id,lv){const R=W.run,own=R.own0[id],M=mkMember(id,{lv:lv||1,brk:own?Math.min(own.brk||0,R.brkCap==null?99:R.brkCap):0});M.rg=R;M.fm=(W.rgm&&W.rgm.fm||{})[id]||null;calcStats(M);M.hp=M.max;return M}
function rgTeam(W){const R=W.run;W.team=R.ids.slice();W.party=R.ids.map(id=>W.own[id]);applyBonds(W);if(W.act>=W.party.length||W.party[W.act].dead)W.act=Math.max(0,W.party.findIndex(m=>!m.dead));W.ev.push({k:'team'})}
/* 12/16 공명(사용자: "이펙트 바꾸고 패시브 비급에서 무공을 강화하는 효과를 추가하자"): 들고 있는 비급 중 무공과 갈래(태그)가 같은 것 하나마다
   무공 피해 +20% · 범위 +10% · 내공 소모 -10%(셋까지). 셋이면 극성 — 탄 한 갈래 더 · 고리 한 번 더 · 빛줄기 두 줄 */
const RG_RES={dm:.2,rng:.1,cost:.1,max:5,geuk:3};
function rgResN(R,A){if(!R||!A||!A.tags)return 0;let n=0;for(const id of R.pas||[]){const P=RG_PAS[id];if(P&&P.tags&&P.tags.some(t=>A.tags.includes(t)))n++}return Math.min(RG_RES.max,n+((R.mod&&R.mod.resN)||0))}
function rgResS(S,n,R){const K=1+RG_RES.rng*n+((R&&R.mod&&R.mod.artR)||0),G=n>=RG_RES.geuk,tl=[];
  for(const e of S.tl){const o=Object.assign({},e[2]);for(const k of ['r','len','rng','w','clear'])if(typeof o[k]==='number')o[k]=+(o[k]*K).toFixed(1);
    if(G&&e[1]==='shots'&&typeof o.n==='number')o.n=o.n+Math.max(1,Math.round(o.n*.34));tl.push([e[0],e[1],o]);
    if(G&&e[1]==='ring'&&!o.cut)tl.push([e[0]+.22,'ring',Object.assign({},o,{mul:o.mul*.6,r:o.r*1.15})]);
    if(G&&e[1]==='beam')tl.push([e[0]+.04,'beam',Object.assign({},o,{mul:o.mul*.5,ang:(o.ang||0)+.14})])}
  return Object.assign({},S,{tl,geuk:G})}
const rgCost=(W,A)=>Math.max(1,Math.round(A.cost*(W.run.mod.costK||1)*(A.el===W.party[W.act].c.elem?.7:1)*(1-RG_RES.cost*Math.min(3,rgResN(W.run,A)))*(W.run.costKX||1)));   // costKX: 연무(66_pas2) — 같은 무공 잇달아 쓰면 절반

/* ── 마을(12/8 사용자: "시작을 마을에서 시작해서 거기서 던전 들어가는 식으로") : 걸어 다니는 작은 마을. 객잔(인물·초빙)·수련장(단련)·서고(도감)·던전 문 ── */
function rgTown(seed){seed=seed|0;const S=15,H=20,m=mkMap('rgtown','객잔 마을',S,H,'.');m.edge=6;m.reg='shaanxi';m.town=1;
  for(let y=0;y<H;y++)for(let x=0;x<S;x++){if(x<1||y<2||x>=S-1||y>=H-1)m.set(x,y,'#');else if(hash(x,y,3)<.14)m.set(x,y,',')}
  m.rect(6,2,3,2,'s');m.path([[7,17],[7,4]],1);m.path([[3,10],[11,10]],1);m.rect(5,8,5,5,'s');
  m.obj('gate',7,3,{gate:1});m.obj('ban_demon',5,4);m.obj('ban_demon',9,4);m.obj('lantern',6,5);m.obj('lantern',8,5);
  m.obj('house4r',3,8);m.obj('house3t',11,8);m.obj('stall',3,14);m.obj('well',11,14);m.obj('lantern',5,13);m.obj('lantern',9,13);m.obj('stele',11,16);
  for(const q of [[2,4,'pine'],[12,4,'pine'],[2,17,'oak'],[12,17,'plum'],[4,17,'bamboo'],[13,11,'maple'],[1,12,'oak']])m.obj(q[2],q[0],q[1]);
  m.spots=[];const sp=(k,tx,ty,npc,name)=>{if(npc){m.obj('npc',tx,ty,{npc,name});const o=m.objs[m.objs.length-1];m.spots.push({k,x:o.x,y:o.y,o})}else m.spots.push({k,x:tx*TS+8,y:ty*TS+12})};
  sp('inn',4,10,'ch_teller','객잔');sp('train',10,10,'ch_smith','대장간');sp('dex',11,17);sp('gate',7,4);
  // 마을 사람: ★3·★4였던 이들 가운데 셋이 그때그때 나와 있다. 말을 걸면 한마디 한다
  {const at=[[5,15],[9,16],[12,12]],used=[];for(let i=0;i<3;i++){let id;for(let k=0;k<9;k++){id=RG_NPC[Math.floor(hash(seed+i*7,k,11)*RG_NPC.length)%RG_NPC.length];if(!used.includes(id))break}used.push(id);const C=CHARS[id];sp('folk',at[i][0],at[i][1],C.art,C.n);m.spots[m.spots.length-1].id=id}}
  m.start=[7*TS+8,15*TS+8];m.cx=7*TS+8;m.cy=10*TS+8;return m.done()}
function rgLead(W,id){if(W.run||!W.own[id]||!rgPlayable(id))return false;W.team=[id];W.party=[W.own[id]];W.act=0;applyBonds(W);healAll(W);W.ev.push({k:'team'});W.ev.push({k:'save'});return true}
/* ── 한 판 시작과 끝 ── */
function rgStart(W,id,seed,opt){if(W.run||!W.own[id])return false;seed=seed||Math.floor(W.rng()*1e9)+1;const U=W.rgm.up;opt=opt||{};const lv0=clamp(opt.lv|0,0,Math.min(RG_LV_MAX,W.rgm.heat||0)),cons0=(opt.cons||[]).filter(k=>RG_CONS[k]),bc0=opt.brk==null?99:clamp(opt.brk|0,0,BRK_MAX);   // 12/16 돌파 낮춰 나서기(사용자: "자기가 돌파 상태 체크해서 나가는 거야, 일종의 실력 자랑")
  const R={rogue:1,lv:lv0,cons:cons0,wpn:null,bonusTix:0,curseT:0,pc:!!W.pcMode,pcSz:W.pcMode&&W.pcView?W.pcView.slice():null,floor:1,seed,rng:mkRng(seed),gold:20+15*(U.gold||0),nq:null,nqMax:0,arts:[],sel:0,pas:[],boons:[],gg:[],sim:null,fin:null,fg:0,dgCh:1,dgChT:0,mod:{},tags:{},syn:[],combos:[],csyn:[],rooms:null,cur:0,cleared:0,kills:0,bossK:0,reroll:U.reroll||0,up:Object.assign({},U),
    brkCap:bc0,own0:W.own,team0:W.team,ids:[id],pick:null,tokens:0,hitN:0,dgT:0,dgOn:false,revived:0,ward:0,qArt:0};
  W.run=R;W.own={};W.own[id]=rgMember(W,id,1);W.act=0;W.stats=newStats();W.loot={};W.drop=null;W.over=false;W.hap=0;W.revive=0;W.rgLast=null;
  if(RG_PAS[rgOwnId(id)]){R.pas.push(rgOwnId(id));W.rgm.seen[rgOwnId(id)]=1}
  rgRecalc(W);rgTeam(W);rgRecalc(W);rgFloor(W);rgEnter(W,0,null);
  if(U.art){const a=Object.keys(RG_ART).filter(k=>RG_ART[k].tier===1);rgGain(W,a[Math.floor(R.rng()*a.length)])}return true}
/* ── 하던 판 이어 하기(12/8 밤 사용자: "새로 고침하면 … 돌아가게는 안 되나") ──
   안전한 때(싸우는 중이 아닐 때)의 판을 통째로 적어 둔다(rgSnap). 다시 열면 그 방에서 이어 한다(rgResume). 방 생김새는 씨앗으로 다시 지으니 같다.
   싸우다가 새로 고치면 그 방에 들어오기 전으로 돌아간다. 쓰러지면 적어 둔 것을 지운다(되살아나지 못하게) */
const RG_SNAP=['floor','seed','gold','nq','arts','sel','pas','boons','gg','sim','fin','rooms','cur','cleared','kills','bossK','reroll','up','ids','tokens','revived','reg','pick','dry','pc','pcSz','lv','cons','wpn','bonusTix','tf','soul','brkCap','neo','neoT','neoF','neoSeen','gj','fi','cyc','uc','fE','fL','fX','fG','fN'];
function rgSnap(W){const R=W.run;if(!R||!R.rogue||W.over||W.locked)return null;const o={sv:1};for(const k of RG_SNAP)o[k]=R[k];o.party=R.ids.map(id=>{const M=W.own[id];return{id,lv:M.lv,hp:Math.round(M.hp),dead:!!M.dead,qi:Math.round(M.qi||0)}});o.act=W.act;o.time=W.stats.time;return JSON.parse(JSON.stringify(o))}
function rgResume(W,S){if(W.run||!S||S.sv!==1||!Array.isArray(S.rooms)||!S.rooms[S.cur]||!Array.isArray(S.party)||!S.party.length)return false;
  if(!S.ids.every(id=>W.own[id]&&rgPlayable(id))||![].concat(S.arts,S.pas,S.gg,[S.sim,S.fin,S.wpn].filter(Boolean)).every(rgItem))return false;
  const R=Object.assign({rogue:1,lv:0,cons:[],wpn:null,bonusTix:0,curseT:0,mod:{},tags:{},syn:[],combos:[],csyn:[],fg:0,dgCh:1,dgChT:0,hitN:0,dgT:0,dgOn:false,ward:0,qArt:0},S,{rng:mkRng((S.seed*13+S.cleared*7919+S.floor*101+S.gold)>>>0),own0:W.own,team0:W.team});delete R.party;delete R.act;delete R.time;delete R.sv;
  W.run=R;W.own={};for(const q of S.party)W.own[q.id]=rgMember(W,q.id,q.lv);W.act=0;W.stats=newStats();W.stats.time=S.time||0;W.loot={};W.drop=null;W.over=false;W.hap=0;W.revive=0;W.rgLast=null;
  rgRecalc(W);rgTeam(W);rgRecalc(W);for(const q of S.party){const M=W.own[q.id];M.dead=!!q.dead;M.hp=M.dead?0:Math.max(1,Math.min(M.max,q.hp));M.qi=q.qi||0}
  W.act=Math.max(0,Math.min(W.party.length-1,S.act||0));if(W.party[W.act].dead)W.act=Math.max(0,W.party.findIndex(m=>!m.dead));R.nq=Math.min(R.nqMax,S.nq);
  rgEnter(W,R.cur,null);if(R.pick)W.ev.push({k:'rgPick'});return true}
function rgTrueOpen(R){return R.floor===RG_FLOORS+1&&!R.tf&&(R.lv||0)>=RG_LV_MAX}   // 최고 난이도에서 숨은 층 우두머리를 깼으면 진엔딩 층이 열린다
function rgNextFloor(W,hid){const R=W.run,tf=rgTrueOpen(R)&&hid;if(!tf&&(R.floor>RG_FLOORS||R.floor===RG_FLOORS&&!(hid&&R.tokens>=RG_TOKEN))){rgEnd(W,true);return}if(tf)R.tf=1;else R.floor++;for(const M of W.party){if(M.dead){M.dead=false;M.hp=Math.round(M.max*.3)}else M.hp=Math.min(M.max,M.hp+Math.round(M.max*(RG_FLOOR_HEAL+.05*(R.up.heal||0))*rgConK(R,'heal')))}R.nq=R.nqMax;rgFloor(W);rgEnter(W,0,null);
  W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-40,s:R.tf?'강호의 끝':R.floor>RG_FLOORS?'숨은 층':R.floor+'층',c:'#ffe45a',big:1});if(tf)W.ev.push({k:'rgStory',key:'in'})}
const RG_TRUE_TIX=30,RG_BOSS_TIX=[2,3,4,5,6,8],RG_WIN_TIX=4,RG_FIRST_TIX=5;   // 끝까지 깨면 20장쯤(방 18÷3 + 우두머리 10 + 4). 추정
function rgEnd(W,win){const R=W.run;if(!R||!R.rogue)return null;const G=W.rgm,o={win:!!win,floor:R.floor,rooms:R.cleared,kills:R.kills,boss:R.bossK,time:Math.round(W.stats.time),id:R.ids[0],ids:R.ids.slice(),pas:R.pas.slice(),arts:R.arts.concat(R.gg,[R.sim,R.fin].filter(Boolean)),first:[]};
  o.hidden=R.floor>RG_FLOORS;o.tru=!!(win&&R.tf);o.tokens=R.tokens;o.pc=!!R.pc;let tix=Math.floor(R.cleared/3);for(let i=0;i<R.bossK;i++)tix+=RG_BOSS_TIX[i]||8;if(win)tix+=RG_WIN_TIX;o.lv=R.lv||0;o.cons=(R.cons||[]).slice();tix=Math.round(tix*(1+RG_LV_TIX*o.lv+RG_CON_TIX*o.cons.length))+(R.bonusTix||0);if(win&&o.lv>=(G.heat||0)&&(G.heat||0)<RG_LV_MAX){G.heat=(G.heat||0)+1;o.heatUp=G.heat}
  const mark=(k,s)=>{if(!G.first[k]){G.first[k]=1;tix+=RG_FIRST_TIX;o.first.push(s)}};for(let f=2;f<=RG_FLOORS;f++)if(R.floor>=f)mark('f'+f,'처음으로 '+f+'층에 닿았다');if(win)mark('win','처음으로 끝까지 깼다');if(win&&o.hidden){mark('hid','처음으로 숨은 층을 깼다');G.hid=(G.hid||0)+1}if(o.tru){mark('tru','처음으로 진엔딩을 봤다');G.tru=(G.tru||0)+1;tix+=RG_TRUE_TIX;G.pick=(G.pick||0)+1;o.pickGot=1}
  o.tix=tix;o.ins=Math.floor(R.kills/4)+R.cleared*2+R.bossK*10;
  {const ob=(R.own0[o.id]||{}).brk||0;if(R.brkCap!=null&&R.brkCap<ob){o.brkCap=R.brkCap;o.brkOwn=ob;if(win){G.lowWin=G.lowWin||{};const was=G.lowWin[o.id];if(was==null||R.brkCap<was){G.lowWin[o.id]=R.brkCap;o.lowNew=1}}}}   // 돌파를 낮춰 깬 기록(사람별 가장 낮은 단계)
  W.own=R.own0;W.team=R.team0;W.run=null;W.party=W.team.map(id=>W.own[id]).filter(Boolean);if(!W.party.length){W.team=Object.keys(W.own).slice(0,1);W.party=W.team.map(id=>W.own[id])}W.act=0;for(const id in W.own){W.own[id].dead=false}
  W.over=false;W.hap=0;W.revive=1;applyBonds(W);healAll(W);
  W.tix+=o.tix;G.ins+=o.ins;G.runs++;if(win)G.wins++;G.best=Math.max(G.best,o.floor+(win?1:0));if(o.pc){G.pcRuns=(G.pcRuns||0)+1;if(win)G.pcWins=(G.pcWins||0)+1;G.pcBest=Math.max(G.pcBest||0,o.floor+(win?1:0))}W.rgLast=o;if(W.own[o.id]){W.team=[o.id];W.party=[W.own[o.id]];applyBonds(W);healAll(W)}enterMap(W,rgTown(G.runs));W.ev=W.ev.filter(e=>e.k!=='map');W.ev.push({k:'rgEnd'});if(win){rgUnlockX(W,'w1');rgUnlockX(W,'c_'+R.ids[0])}W.ev.push({k:'save'});return o}
function rgUpBuy(W,k){const G=W.rgm,U=RG_UP[k],l=G.up[k]||0;if(!U||l>=U.max||G.ins<rgUpCost(k,l))return false;G.ins-=rgUpCost(k,l);G.up[k]=l+1;W.ev.push({k:'save'});return true}

/* ── 던전 안 사람들(★3·★4였던 30명): 상점 주인·쉼터의 길손·층 들머리의 길손. 문파마다 인사말과 쉼터에서 내미는 제안이 다르다 (12/8 사용자: "대화나 이벤트를 넣어 주자") ── */
const RG_HI={hua:'매화는 지기 전이 가장 곱지요. 서두르지 마시오.',jong:'종남의 검은 곧습니다. 길도 곧게 가시지요.',wudang:'급할수록 숨을 고르시오. 그게 무당의 법이오.',shaolin:'아미타불. 시주의 길에 부처의 가호가 있기를.',emei:'다친 데는 없나요? 어디 좀 봅시다.',
  kunlun:'곤륜에서 내려온 지 오래요. 아래 세상은 덥구려.',cheongseong:'청성의 바람은 빠르지요. 따라올 수 있겠소?',jeomchang:'한 점을 보시오. 나머지는 버리고.',gongdong:'주먹은 솔직하오. 말보다 낫지.',demon:'교의 이름을 걸고 속이지는 않는다. 값은 치러라.',
  blood:'피 냄새가 나는군. 네 것인지, 남의 것인지.',sado:'거래는 거래. 정은 정. 섞지 맙시다.',ice:'북해의 추위에 비하면 여긴 봄날이에요.',beggar:'한 푼 줍쇼! …농이오. 소식 하나 들려 드릴까.',tang:'가까이 오지 마시오. 소매에 뭐가 들었는지 나도 헷갈리니.'};
const RG_BOON={hua:['한 수 가르침','이번 판 기술 재사용 -10%',{cdK:.9}],jong:['검결 교정','이번 판 치명 +6%',{crit:.06}],wudang:['운기 인도','이번 판 최대 내공 +30',{nq:30}],shaolin:['금종 단련','이번 판 방어 +15',{def:15}],emei:['약손','체력 55% 회복. 쓰러진 사람도 일어난다','heal'],
  kunlun:['보법 교정','이번 판 이동 +8%',{spd:.08}],cheongseong:['길 안내','이 층의 방을 모두 지도에 그려 주고 은자 20을 준다','map'],jeomchang:['급소 짚기','이번 판 치명 피해 +25%',{cdm:.25}],gongdong:['칼 벼림','이번 판 공격 +8%',{atk:.08}],demon:['마혈단','지금 체력 15%를 잃고, 이번 판 공격 +15%','blood'],
  blood:['흡혈 주술','이번 판 입힌 피해의 2%만큼 회복',{ls:.02}],sado:['뒷돈','은자 +50','gold'],ice:['빙심결','이번 판 최대 내공 +30',{nq:30}],beggar:['동냥 그릇','은자 +50','gold'],tang:['독 바르기','이번 판 때릴 때 15%로 중독',{psnHit:.15}]};
/* 들머리의 길손이 내미는 일 */
const RG_NEV={
  gift:{say:'가는 길에 쓰시오. 받아 두면 손해는 아닐 거요.',opt:[['비급을 받는다','흔한 비급 하나'],['노잣돈을 받는다','은자 +30']]},
  trade:{say:'피를 좀 나눠 주면 값을 치르지. 약재로 쓸 데가 있소.',opt:[['피를 판다','체력 20%를 잃고 은자 +60'],['거절한다','아무 일도 없다']]},
  bet:{say:'심심한데 한 판 하시겠소? 홀짝이오.',opt:[['은자 30을 건다','절반의 확률로 은자 +75, 아니면 잃는다'],['그만둔다','아무 일도 없다']]},
  rumor:{say:'이 층 얘기를 좀 들었소. 궁금하오?',opt:[['길을 묻는다','이 층의 방을 모두 지도에 그린다'],['우두머리를 묻는다','이 층 우두머리에게 주는 피해 +15%']]},
  pill:{say:'단약이 하나 남았는데, 나는 쓸 일이 없구려.',opt:[['내공 단약','내공이 가득 찬다'],['금창약','체력 20% 회복']]}};
const rgKin=(R,id)=>!!id&&R.ids.some(o=>CHARS[o].sk0===CHARS[id].sk0);   // 일행에 같은 문파가 있으면 「동문」
function rgReveal(W){const R=W.run;for(const r of R.rooms)if(r.type!=='secret')r.known=1;for(const r of R.rooms)if(r.sec)rgFind(W,r)}
function rgBoon(W){const R=W.run,rm=R.rooms[R.cur],C=CHARS[rm.npc],B=RG_BOON[C.sk0],p=W.pl;if(B[2]==='heal'){for(const M of W.party){if(M.dead){M.dead=false;M.hp=Math.round(M.max*.55)}else healM(W,M,M.max*.55,true)}}
  else if(B[2]==='map'){rgReveal(W);rgGold(W,20,p.x,p.y)}else if(B[2]==='gold')rgGold(W,50,p.x,p.y);else if(B[2]==='blood'){for(const M of W.party)if(!M.dead)M.hp=Math.max(1,M.hp-Math.round(M.max*.15));R.boons.push({atk:.15})}else R.boons.push(B[2]);
  rgRecalc(W);W.ev.push({k:'text',x:p.x,y:p.y-36,s:B[0],c:C.c,big:1})}
function rgNpcDo(W,i){const R=W.run,rm=R.rooms[R.cur],s=W.map.spots.find(q=>q.k==='npc'),p=W.pl;if(!s||rm.used||!RG_NEV[rm.ev])return null;rm.used=1;W.map.spots=W.map.spots.filter(q=>q!==s);let msg='';
  if(rm.ev==='gift'){if(i===0){const ids=Object.keys(RG_PAS).filter(id=>RG_PAS[id].tier===1&&!R.pas.includes(id));if(ids.length){const id=ids[Math.floor(R.rng()*ids.length)];rgGain(W,id);msg=RG_PAS[id].n+'을(를) 받았다'}}else{rgGold(W,30,p.x,p.y);msg='은자를 받았다'}}
  else if(rm.ev==='trade'){if(i===0){for(const M of W.party)if(!M.dead)M.hp=Math.max(1,M.hp-Math.round(M.max*.2));rgGold(W,60,p.x,p.y);msg='피를 팔았다'}else msg='그냥 지나쳤다'}
  else if(rm.ev==='bet'){if(i===0&&R.gold>=30){R.gold-=30;if(R.rng()<.5){R.gold+=75;msg='이겼다! 은자 +75'}else msg='졌다… 은자 30을 잃었다'}else msg=i===0?'은자가 모자라다':'그만두었다'}
  else if(rm.ev==='rumor'){if(i===0){rgReveal(W);msg='이 층의 길을 들었다 — 숨은 문까지'}else{R.boons.push({boss:.15});rgRecalc(W);msg='우두머리의 버릇을 들었다'}}
  else if(rm.ev==='pill'){if(i===0){R.nq=R.nqMax;msg='내공이 가득 찼다'}else{for(const M of W.party)healM(W,M,M.max*.2,true);msg='체력을 되찾았다'}}
  W.ev.push({k:'rgRoom'});return msg}
/* ── 방을 깼을 때 · 고르기 ── */
function rgLevel(W,n){for(const M of W.party){const o=M.max;M.lv=Math.min(LV_MAX,M.lv+n);calcStats(M);if(!M.dead)M.hp=Math.min(M.max,M.hp+(M.max-o))}}
function rgGold(W,n,x,y){const R=W.run;n=Math.round(n*(1+(R.mod.gold||0))*rgConK(R,'gold'));R.gold+=n;if(x!=null)W.ev.push({k:'text',x,y:y-18,s:'+'+n+' 은자',c:'#f0d870',small:1})}
function rgRoll(W,n,o){o=o||{};const R=W.run,rng=R.rng,f=R.floor,w=[[6,3,.4],[4,4,1.4],[2,4,3]][Math.min(2,f-1)],out=[],held=rgHeld(R);
  const have=id=>held.includes(id)||out.includes(id),K={art:o.art==null?.2:o.art,gg:o.gg==null?.08:o.gg,sim:o.sim==null?.08:o.sim,fin:o.fin==null?.04:o.fin,wpn:o.wpn==null?.05:o.wpn},SRC={art:RG_ART,gg:RG_GG,sim:RG_SIM,fin:RG_FIN,wpn:RG_WPN,pas:RG_PAS},mine=id=>!src0(id).own&&(!src0(id).sig||src0(id).sig===R.ids[0]),src0=id=>rgItem(id);
  for(let t=0;t<n;t++){let r=rng(),kind='pas';for(const k in K){if(out.some(id=>rgKind(id)===k)&&k!=='art')continue;r-=K[k];if(r<0){kind=k;break}}
    let src=SRC[kind],ids=Object.keys(src).filter(id=>!have(id)&&rgOpen(W,id)&&mine(id)&&!src[id].cur&&!(src[id].set&&f<2)&&src[id].tier>=(o.min||1));if(!ids.length)ids=Object.keys(src).filter(id=>!have(id)&&rgOpen(W,id)&&mine(id)&&!src[id].cur&&!(src[id].set&&f<2));
    if(!ids.length){src=RG_PAS;ids=Object.keys(src).filter(id=>!have(id)&&rgOpen(W,id)&&mine(id)&&!src[id].cur&&!(src[id].set&&f<2))}if(!ids.length)continue;
    const wt=id=>w[src[id].tier-1]*(src[id].set&&rgSetN(R,src[id].set)>0?2:1)*(src[id].sig?4:1)*(R.neo&&kind==='art'?neoMixW(R,id):1);let sum=0;for(const id of ids)sum+=wt(id);let q=rng()*sum,pickId=ids[0];for(const id of ids){q-=wt(id);if(q<=0){pickId=id;break}}out.push(pickId)}
  return out}
function rgOffer(W,kind,o){const R=W.run,opts=rgRoll(W,Math.max(2,3+(R.up.pick||0)-(rgCon(R,'pick')?1:0)),o);if(!opts.length)return;{const pc=rgCurP(R,kind);if(pc>0&&R.rng()<pc){const c=Object.keys(RG_PAS).filter(id=>RG_PAS[id].cur&&!R.pas.includes(id));for(const id of c.slice())if(RG_PAS[id].set&&rgSetN(R,RG_PAS[id].set)>0)c.push(id);if(c.length)opts[opts.length-1]=c[Math.floor(R.rng()*c.length)]}}R.pick={kind,opts,o:o||{}};for(const id of opts)W.rgm.seen[id]=1;W.ev.push({k:'rgPick'})}
function rgClear(W){const R=W.run,rm=R.rooms[R.cur],p=W.pl,boss=rm.type==='boss',el=rm.type==='elite';rm.clr=1;R.cleared++;W.map.waves=[];
  if(R.mod.roomTix&&R.rng()<R.mod.roomTix){R.bonusTix=(R.bonusTix||0)+1;W.ev.push({k:'text',x:p.x,y:p.y-76,s:'초빙패 +1',c:'#ffd24a',big:1})}
  rgLevel(W,boss?2:1);rgGold(W,boss?40+R.floor*4:el?12+R.floor*3:3+R.floor*2,p.x,p.y);R.nq=R.mod.roomFull?R.nqMax:Math.min(R.nqMax,R.nq+rgNqR(W.party[0].c)+(R.mod.roomNq||0));
  for(const M of W.party)healM(W,M,M.max*(el?RG_SOLO.elite:RG_SOLO.room)*rgConK(R,'heal'),true);
  if(R.mod.roomHeal>0)for(const M of W.party)healM(W,M,M.max*R.mod.roomHeal,true);   // 혈사공(roomHeal -1)은 0 아래로 내려 다른 방 회복을 지운다
  if(!R.neo){W.ev.push({k:'text',x:p.x,y:p.y-40,s:'레벨 업! Lv.'+W.party[W.act].lv,c:'#ffe45a',big:1});W.ev.push({k:'ring',x:p.x,y:p.y,r:40,c:'#ffe45a',t:.5})}else neoGauge(R,rm.type);
  if(boss){R.bossK++;const m=W.map,o={k:'stele',x:m.cx,y:m.cy+7,hw:5,dp:5};m.objs.push(o);m.spots.push({k:'stairs',x:o.x,y:o.y,o});for(const M of W.party)if(M.dead){M.dead=false;M.hp=Math.round(M.max*.3)}if(!R.tf)rgOffer(W,'boss',{min:2,art:.3,fin:.2,wpn:.15});
    {const G=W.rgm,key='b'+Math.min(6,R.floor),art=Object.keys(RG_ART).find(id=>RG_ART[id].lock===key),P=R.pick;   // 그 층 우두머리를 처음 잡으면 무공이 열리고, 바로 선택지에 나온다
      if(art&&!G.bk[key]){G.bk[key]=1;W.ev.push({k:'text',x:p.x,y:p.y-64,s:'새 무공이 열렸다 · '+RG_ART[art].n,c:'#8fd0ff',big:1});if(P&&!rgHeld(R).includes(art)){P.opts[0]=art;G.seen[art]=1}}}}
  else if(el)rgOffer(W,'elite',{min:2,art:.3,fin:.1,wpn:.15});
  else if(R.neo&&neoDue(R)&&neoOffer(W))R.fG-=NEO_CARD;
  else if(R.rng()<RG_ROOM_PICK||(R.dry||0)>=RG_ROOM_DRY){R.dry=0;rgOffer(W,'room')}   // 12/9 사용자: 싸움 방은 깰 때마다가 아니라 일정 확률로. 세 번 연달아 못 얻으면 다음은 반드시
  else{R.dry=(R.dry||0)+1;rgGold(W,10+R.floor*4,p.x,p.y);W.ev.push({k:'text',x:p.x,y:p.y-58,s:'비급은 없었다 · 은자를 더 줍는다',c:'#c8c0a8'})}
  W.ev.push({k:'open'});W.ev.push({k:'rgRoom'})}
function rgTake(W,i,slot){const R=W.run,P=R.pick;if(!P)return false;const id=P.opts[i];R.pick=null;if(id==null){rgGold(W,12,W.pl.x,W.pl.y);return true}
  rgGain(W,id,slot);return true}
function rgGain(W,id,slot){const R=W.run,p=W.pl,k=rgKind(id);if(k==='art'){if(R.arts.length<rgSlotN(R)){R.arts.push(id);R.sel=R.arts.length-1}else{const i=slot==null?R.sel:R.neo?+slot:slot?1:0;R.arts[i]=id;R.sel=i}}else if(k==='gg'){if(R.gg.length<RG_GSLOT)R.gg.push(id);else R.gg[slot?1:0]=id}else if(k==='sim')R.sim=id;else if(k==='fin')R.fin=id;else if(k==='wpn')R.wpn=id;else if(!R.pas.includes(id))R.pas.push(id);
  W.rgm.seen[id]=1;const was=R.combos.concat(R.csyn),ws=R.syn.slice(),cn0=R.curN||0,st0=(R.sets||[]).slice();rgRecalc(W);for(const k of R.sets||[])if(!st0.includes(k))W.ev.push({k:'text',x:p.x,y:p.y-106,s:RG_RSET[k].n+' 세트 완성!',c:RG_RSET[k].c,big:1});if(rgItem(id).cur){W.ev.push({k:'text',x:p.x,y:p.y-70,s:'저주 '+R.curN+'개',c:'#ff4a4a',big:1});if(cn0<RG_CURSE_MARK&&R.curN>=RG_CURSE_MARK){R.nq=R.nqMax;W.ev.push({k:'text',x:p.x,y:p.y-88,s:'저주의 낙인 — 공격 +50%',c:'#ff2a2a',big:1})}}W.ev.push({k:'text',x:p.x,y:p.y-34,s:rgItem(id).n,c:'#ffe08a',big:1});
  for(const c of R.combos.concat(R.csyn))if(!was.includes(c))W.ev.push({k:'text',x:p.x,y:p.y-52,s:(R.csyn.includes(c)?'궁합 「':'특별 조합 「')+c+'」',c:'#ff9ad0',big:1});for(const s of R.syn)if(!ws.includes(s))W.ev.push({k:'text',x:p.x,y:p.y-20,s:s.split(' ')[0]+' 시너지',c:RG_TAG[s.split(' ')[0]]});W.ev.push({k:'rgRoom'})}
function rgReroll(W){const R=W.run;if(!R.pick||R.reroll<=0)return false;R.reroll--;const P=R.pick;R.pick=null;rgOffer(W,P.kind,P.o);return true}

/* ── 상점 · 보물 · 쉼터 · 계단 ── */
const RG_PRICE=[0,30,55,90];
/* 12/16 사용자: "상점에서 네 개씩 사 버리니 너무 쉽게 강해진다 · 은자를 얻기 힘들게 하고 운 좋으면 은자 덩어리"
   처치 은자 2+층 → 1(3층부터 2), 방 정리 8+4층 → 3+2층, 연무장 25+4층 → 12+3층. 대신 처치마다 [보통 확률, 정예 확률, 덩어리 기본, 층당] 은자 덩어리 */
/* 한 판에 한 명만 나선다(사용자 12/23 '합격기도 빼, 한 명만 출전'). 동료 둘이 맡던 체력·피해 몫을 한 사람에게 준다 + 방을 깰 때마다 조금 회복 */
const RG_SOLO={hp:1,atk:.8,room:.06,elite:.25};
/* 혼자 다니니 유독 약한 사람 보탬(봇 60판에서 한 번도 못 깬 다섯) — [체력, 공격] */
const RG_SOLO_C={wicheongrang:[.35,.25],bangsohong:[.6,.45],gongdong5:[.6,.45],jeoneunja:[.5,.4],beggar5:[.6,.45]};
const RG_CHUNK=[.025,.15,30,10];
/* 상점은 셋만 판다 — 비급 둘 + 금창약(사용자 12/23 '심플하게, 품목이 너무 많다'). 내공 단약은 뺐다. 단골은 칸 대신 값 -10% */
function rgGoods(W){const R=W.run,a=rgRoll(W,2,{art:.35,gg:.1,sim:.1,fin:.06}).map(id=>({t:'item',id,price:RG_PRICE[rgItem(id).tier]+R.floor*5}));
  a.push({t:'hp',n:'금창약',d:'체력 40% 회복',price:20+R.floor*5});return a}
const rgPrice=(W,g)=>Math.max(1,Math.round(g.price*(1-(W.run.mod.disc||0))*(1-.1*(W.run.up.shop||0))*(rgKin(W.run,W.run.rooms[W.run.cur].npc)?.85:1)));   // 상점 주인과 동문이면 15% 싸다
function rgBuy(W,i,slot){const R=W.run,rm=R.rooms[R.cur],g=rm.goods&&rm.goods[i];if(!g||g.sold)return false;const c=rgPrice(W,g);if(R.gold<c)return false;R.gold-=c;g.sold=1;
  if(g.t==='item')rgGain(W,g.id,slot);else if(g.t==='hp'){for(const M of W.party)healM(W,M,M.max*.4,true);W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-30,s:'회복',c:'#9fe89a'})}else R.nq=R.nqMax;return true}
function rgSpot(W){const m=W.map,p=W.pl;if(!m.spots||W.locked||W.over||(W.run?W.run.pick:!m.town))return null;for(const s of m.spots)if(hyp(p.x-s.x,p.y-s.y)<30)return s;return null}
function rgAllies(W){const R=W.run,rm=R.rooms[R.cur];if(rm.allies)return rm.allies;const c=Object.keys(R.own0).filter(id=>!R.ids.includes(id)&&rgPlayable(id));for(let i=c.length-1;i>0;i--){const j=Math.floor(R.rng()*(i+1));[c[i],c[j]]=[c[j],c[i]]}
  // 인연이 있는 사람이 있으면 하나는 꼭 낀다
  const b=c.find(id=>R.ids.some(o=>bondOf(o,id)));const a=c.slice(0,2);if(b&&!a.includes(b))a[0]=b;return rm.allies=R.ids.length<RG_PARTY?a:[]}
function rgRest(W,opt){const R=W.run,rm=R.rooms[R.cur],s=W.map.spots.find(q=>q.k==='rest');if(!s||rm.used||(rm.took||[]).includes(opt)||String(opt).startsWith('purge')&&(rm.took||[]).some(t=>String(t).startsWith('purge')))return false;
  if(opt==='boon'){if(!rm.npc)return false;rgBoon(W)}
  else if(opt==='heal'){const hk=RG_REST_HEAL*rgConK(R,'heal');R.curseT=0;for(const M of W.party){if(M.dead){M.dead=false;M.hp=Math.round(M.max*hk)}else healM(W,M,M.max*hk,true)}}
  else if(opt==='train'){if(!(R.neo&&neoOffer(W)))rgLevel(W,1)}
  else if(String(opt).startsWith('purge:')){const id=opt.slice(6);if(!RG_PAS[id]||!RG_PAS[id].cur||!R.pas.includes(id))return false;R.pas=R.pas.filter(x=>x!==id);if(id==='cur_wonhon')R.soul=0;rgRecalc(W);W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-40,s:RG_PAS[id].n+' — 저주를 씻어냈다',c:'#9fe89a',big:1})}   // 12/9 사용자: 하나만 골라 씻는다
  else{if(R.ids.length>=RG_PARTY||!rgAllies(W).includes(opt))return false;R.ids.push(opt);W.own[opt]=rgMember(W,opt,W.party[0].lv);if(RG_PAS[rgOwnId(opt)]&&!R.pas.includes(rgOwnId(opt))){R.pas.push(rgOwnId(opt));W.rgm.seen[rgOwnId(opt)]=1}rgTeam(W);rgRecalc(W);W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-40,s:CHARS[opt].n+' 합류!',c:CHARS[opt].c,big:1})}
  rm.usedN=(rm.usedN||0)+1;(rm.took||(rm.took=[])).push(opt);if(rm.usedN>(R.up.rest||0)){rm.used=1;W.map.spots=W.map.spots.filter(q=>q!==s)}W.ev.push({k:'rgRoom'});return true}
function rgUse(W){const s=rgSpot(W);if(!s)return null;const R=W.run,rm=R.rooms[R.cur];
  if(s.k==='stairs'){if(R.floor===RG_FLOORS&&R.tokens>=RG_TOKEN)return'ask';if(rgTrueOpen(R))return'ask2';rgNextFloor(W);return'stairs'}
  if(s.k==='sage'){rm.used=1;R.tokens++;W.map.spots=W.map.spots.filter(q=>q!==s);rgOffer(W,'secret',{min:2,art:.3,fin:.15});W.ev.push({k:'text',x:W.pl.x,y:W.pl.y-52,s:'신물 조각 '+R.tokens+'/'+RG_TOKEN,c:'#d8a0ff',big:1});return'sage'}
  if(s.k==='chest'){rm.used=1;s.o.k='chestOpen';W.map.spots=W.map.spots.filter(q=>q!==s);rgOffer(W,'chest',{art:.35,gg:.12,sim:.12,fin:.1,wpn:.22,min:R.floor>=2?2:1});return'chest'}
  return s.k}

/* ── 싸움 중 갈고리 ── */
function rgCast(W){const R=W.run,M=W.party[W.act],id=R.arts[R.sel],p=W.pl;if(!id)return false;const A=RG_ART[id],c=rgCost(W,A);
  if(R.nq<c){if(R.mod.hpCast&&M.hp>M.max*.15){const need=c-R.nq;R.nq=0;M.hp=Math.max(1,M.hp-Math.round(M.max*.004*need))}else{W.ev.push({k:'text',x:p.x,y:p.y-30,s:'내공이 모자라다',c:'#aab4c8',small:1});return false}}else R.nq-=c;const rn=rgResN(R,A),S2=rgResS(A.S,rn,R);R.artRes=rn;W.curArt=id;if(rn>=RG_RES.geuk)rgUnlockX(W,'gk');if(A.tier>=3&&typeof RG_T3HP!=='undefined'){const n=Math.min(M.hp-1,Math.round(M.max*RG_T3HP));if(n>0){M.hp-=n;W.ev.push({k:'text',x:p.x-8,y:p.y-22,s:'-'+n,c:'#e04050',small:1})}}runSkill(W,M,typeof sectArtK==='function'?sectArtK(W,A,S2):S2,'art');W.ev.push({k:'sgx',t2:'artc',id,tl:S2.tl,geuk:S2.geuk?1:0,T:(S2.dur||.5)+.8});if(R.mod.setGg)R.artN=R.mod.setGg;W.ev.push({k:'text',x:p.x,y:p.y-34,s:A.n,c:'#ffe08a'});rgSecretTry(W);return true}
/* 필살기는 궁극기와 합쳤다(12/8 저녁 사용자: "필살이랑 궁극기랑 같은 거 아닌가" → "합치는 거 맘에 드는데"): 단추도 살기도 없다. 궁극기를 쓰면 그 동작이 끝나자마자 지닌 필살기가 이어서 나간다 */
const rgFinCost=(W,F)=>Math.max(1,Math.round((F.tier>=3?45:35)*(W.run.mod.costK||1)));   // 제한(사용자: "합치는 것도 제한이 있어야") — 필살기는 내공을 쓴다. 모자라면 궁극기만 나간다
function rgFinCast(W){const R=W.run,M=W.party[W.act],p=W.pl;if(!R.fin)return false;const F=RG_FIN[R.fin],c=rgFinCost(W,F);if(R.nq<c){W.ev.push({k:'text',x:p.x,y:p.y-30,s:'내공이 모자라 필살기가 이어지지 않았다',c:'#aab4c8',small:1});return false}R.nq-=c;runSkill(W,M,F.S,'art');W.ev.push({k:'text',x:p.x,y:p.y-44,s:'필살 · '+F.n,c:'#ff9ad0',big:1});W.ev.push({k:'shake',v:6});W.slow=.35;rgSecretTry(W);return true}
const rgFg=()=>{};
/* ── 인물 전용 비급의 검기(12/9 오후, 사용자: "검기가 특별하거나 원형으로 때리거나 탄환 모양이 달라서 나가거나 체인라이트닝처럼 퍼지거나")
   싸우는 사람이 전용 비급을 들고 있으면, 그 인물만의 모양·움직임의 공격이 저절로 나간다. 돌파할수록 세지고 많아진다.
   t 움직임: orbit 몸 둘레를 돈다 · nova 사방으로 · fan 앞으로 부채꼴 · home 적을 쫓는다 · chain 번개처럼 건너뛴다 · boom 부메랑 · rain 적 머리 위로 떨어진다 · trail 걸은 자리에 남는다 · pulse 둥글게 퍼진다 · spiral 소용돌이
   a 탄 모양(orb 구슬 · petal 꽃잎 · blade 초승달 · thrust 검기 · needle 암기 · shard 얼음 조각) · c 빛깔 · cd 간격(초) · n 개수 · mul 피해 · 나머지는 t 마다 */
const RG_FX={
  maeseolhwa:{v:'plum',t:'spiral',a:'petal',c:'#ff9ab8',cd:5,n:18,mul:0.32,d:'매화 꽃잎이 소용돌이치며 퍼진다'},jong5:{t:'fan',a:'thrust',c:'#ff6050',cd:2.2,n:1,sp:0,len:230,spd:420,mul:0.89,d:'붉은 일점 검기가 멀리 꿰뚫는다'},
  wudang5:{t:'pulse',c:'#e8e8ff',cd:4,r:66,mul:1.67,slow:.3,d:'태극 원이 둥글게 퍼진다'},shaolin5:{t:'nova',a:'orb',c:'#ffd66e',cd:4.5,n:8,mul:0.82,d:'금빛 권풍이 사방으로 퍼진다'},
  jeonghye:{t:'pulse',c:'#ffe9a0',cd:5,r:72,mul:1.05,heal:.02,d:'불광이 퍼지며 아군을 치유한다'},kunlun5:{t:'boom',a:'blade',c:'#bfe8ff',cd:3.2,mul:1.22,d:'잔영 초승달이 날아갔다 돌아온다'},
  cheongseong5:{v:'leaf',t:'orbit',a:'blade',c:'#b8f0d0',cd:2,T:6,n:2,rad:30,w:4,mul:1.05,d:'청풍 검이 몸 둘레를 돈다'},jeomchang5:{t:'fan',a:'thrust',c:'#f08070',cd:2.6,n:3,sp:.2,len:200,spd:380,mul:0.19,d:'검인 검기가 세 줄로 나간다'},
  gongdong5:{v:'fist',t:'rain',a:'drop',c:'#e0c060',cd:3.4,n:2,r:30,mul:0.96,stag:1,d:'적 머리 위로 주먹이 내려찍힌다'},heukryeon:{v:'dark',t:'home',a:'orb',c:'#a050e0',cd:2.4,n:3,mul:0.67,d:'마기 구슬이 적을 쫓아간다'},
  blood5:{v:'blood',t:'orbit',a:'orb',c:'#e03040',cd:2,T:6,n:3,rad:28,w:-3.4,mul:0.24,bleed:.2,d:'핏빛 구슬이 몸 둘레를 돈다'},sado5:{t:'home',a:'needle',c:'#d0b0ff',cd:2.2,n:4,mul:0.15,d:'비수가 휘어 적을 쫓는다'},
  ice5:{v:'icicle',t:'orbit',a:'shard',c:'#a0e0ff',cd:2,T:6,n:4,rad:34,w:3,mul:0.09,slow:.3,d:'얼음 조각이 몸 둘레를 돈다'},beggar5:{v:'staff',t:'rain',a:'drop',c:'#c8a060',cd:3.4,n:2,r:32,mul:1.27,stag:1,d:'타구봉이 하늘에서 떨어진다'},
  tang5:{t:'trail',c:'#8fe36a',cd:.45,r:24,T:3,mul:0.4,psn:.5,d:'걸은 자리에 독 안개가 남는다'},jinmugyeol:{t:'rain',a:'petal',c:'#ffb0c8',cd:3,n:3,r:28,mul:1.43,d:'꽃비가 적 위로 내린다'},
  yukchuyeong:{t:'fan',a:'thrust',c:'#9fb8ff',cd:2,n:1,sp:0,len:300,spd:480,mul:1.15,d:'멀리까지 꿰뚫는 별빛 검기'},baegunha:{t:'pulse',c:'#c8d8ff',cd:4.5,r:70,mul:1.33,slow:.4,d:'진이 퍼져 적을 느리게 한다'},
  seokyeon:{t:'pulse',c:'#ffd080',cd:5,r:52,mul:3.27,stun:.6,d:'금강 충격파가 퍼진다'},neungun:{t:'spiral',a:'petal',c:'#e8f4ff',cd:4.5,n:18,mul:0.7,d:'눈송이가 소용돌이친다'},
  noeso:{t:'chain',c:'#bfe8ff',cd:2.8,n:4,r:96,mul:1.25,d:'번개가 적들 사이를 건너뛴다'},jugyeong:{t:'home',a:'petal',c:'#90e0a0',cd:2.3,n:3,mul:0.27,d:'댓잎이 적을 쫓는다'},
  yeomha:{t:'trail',c:'#ff8040',cd:.45,r:24,T:3,mul:0.09,bleed:.2,d:'걸은 자리에 불길이 남는다'},cheolyeonhwa:{t:'rain',a:'drop',c:'#d0a070',cd:4,n:1,r:42,mul:0.96,stag:1,d:'큰 바위가 떨어진다'},
  samuheun:{t:'orbit',a:'orb',c:'#b020a0',cd:2,T:6,n:2,rad:32,w:3.6,mul:0.57,d:'마군의 구슬이 몸 둘레를 돈다'},baeksaui:{t:'pulse',c:'#8fe0a0',cd:6,r:76,mul:1.29,heal:.03,d:'약기운이 퍼져 아군을 살린다'},
  cheonmyeonho:{t:'fan',a:'needle',c:'#e0a0f0',cd:2.4,n:5,sp:.5,len:170,spd:320,mul:0.19,d:'표창이 부채꼴로 흩어진다'},hanwol:{t:'orbit',a:'blade',c:'#c8f0ff',cd:2,T:7,n:3,rad:26,w:2.4,mul:0.12,slow:.3,d:'얼음 날이 방패처럼 돈다'},
  nosam:{t:'rain',a:'drop',c:'#d0b070',cd:3.2,n:2,r:30,mul:1.7,d:'술병이 떨어져 터진다'},dangsoroe:{t:'rain',a:'drop',c:'#ff9040',cd:3,n:3,r:30,mul:0.17,d:'폭뢰가 떨어져 터진다'},
  seodohwa:{t:'spiral',a:'petal',c:'#ffa0b0',cd:4,n:14,mul:0.23,d:'도화 꽃잎이 소용돌이친다'},wicheongrang:{v:'star',t:'home',a:'orb',c:'#bcd4ff',cd:2,n:2,mul:1.5,d:'별빛이 적을 쫓는다'},
  yusoyo:{t:'pulse',c:'#a8d8ff',cd:3.5,r:58,mul:0.64,d:'강기가 출렁이며 퍼진다'},bangsohong:{v:'palm',t:'fan',a:'orb',c:'#ffd66e',cd:2.6,n:3,sp:.35,len:120,spd:300,mul:0.7,d:'금빛 장영이 세 갈래로 나간다'},
  myoeum:{t:'pulse',c:'#ffe070',cd:3,r:80,mul:0.88,d:'금빛 음파가 퍼진다'},biyeon:{t:'trail',c:'#c8f0ff',cd:.4,r:22,T:2.5,mul:0.09,slow:.3,d:'달린 자리에 바람칼이 남는다'},
  sodam:{t:'fan',a:'needle',c:'#d8ffe0',cd:2.2,n:9,sp:.45,len:140,spd:300,mul:1.68,d:'가랑비 검기가 넓게 흩뿌려진다'},danchaeun:{t:'fan',a:'thrust',c:'#ffc080',cd:2.4,n:2,sp:.12,len:260,spd:440,mul:0.28,d:'긴 검기가 두 줄로 나간다'},
  gwakdan:{t:'rain',a:'drop',c:'#ff9060',cd:3.6,n:1,r:38,mul:0.98,stag:1,d:'달군 망치가 떨어진다'},mukran:{t:'orbit',a:'blade',c:'#7040a0',cd:2,T:7,n:2,rad:30,w:-3,mul:0.46,d:'그림자 검이 몸 둘레를 돈다'},
  hongra:{t:'chain',c:'#ff5070',cd:3,n:5,r:100,mul:0.23,bleed:.1,d:'붉은 비단이 적들을 잇는다'},jeoneunja:{v:'ironfan',t:'boom',a:'blade',c:'#ffd030',cd:3,n:2,sp:.32,spd:270,T:1.25,rr:10,mul:0.5,d:'쇠 부채 두 자루가 날아갔다 돌아온다'},
  donga:{t:'pulse',c:'#a0d8ff',cd:3,r:62,mul:0.25,slow:.4,d:'한기가 둥글게 퍼진다'},churyeong:{t:'home',a:'orb',c:'#d0a060',cd:2.2,n:4,mul:0.23,d:'타구 구슬이 적을 쫓는다'},
  dangsua:{t:'home',a:'needle',c:'#c0f0a0',cd:2.1,n:6,mul:0.22,psn:.15,d:'독침이 적을 쫓는다'}};
const RG_FXK={orbit:.45,nova:.5,fan:.6,home:.6,chain:.6,boom:.6,rain:.28,trail:.3,pulse:.45,spiral:.5};   // 검기는 기본 공격의 덤: 종류마다 피해 배율(뭉친 적 다섯 기준으로 맞춤)
/* 12/16 탄 성질 비급(사용자: "아이작처럼 파밍하는 맛에 조합을 자기가 짤 수 있으면") — 숫자가 아니라 탄의 모양을 바꾸고, 전부 겹친다.
   평타 탄(fxShot)과 무공 탄(pShot src 'art')에 붙는다. 궤도 탄(몸 둘레를 도는 것)은 거대화·폭렬만 */
function rgModShot(W,s){const R=W.run;if(!R||!R.mod||s.side!=='p'||s.sub)return;const m=R.mod;if(!(m.tHome||m.tPierce||m.tSplit||m.tRet||m.tBig||m.tDbl||m.tBoom||m.tTrail||m.tMelee))return;
  // 발도술(tMelee): 날아가는 거리를 70칸(각성 84)으로 자른다 — 12/16 사용자 "위청랑 발도술인데 탄 다 나감"
  s.tm=1;if(m.tBig){s.r=+(s.r*1.5).toFixed(1);s.mul*=1.35;if(!s.orb){s.vx*=.75;s.vy*=.75;s.life/=.75;s.T/=.75}}if(m.tBoom)s.tBoom=1;if(m.tMelee){s.mul*=s.ret?1.4:1.8;s.r=+(s.r*1.3).toFixed(1);if(!s.orb){const sp=Math.max(60,Math.hypot(s.vx,s.vy)),L=Math.min(s.life*.32,(s.awk?84:70)/sp);s.T*=L/s.life;s.life=L;s.melee=1;if(!s.dup){const a=Math.atan2(s.vy,s.vx);W.ev.push({k:'cut',x:s.x+Math.cos(a)*16,y:s.y+Math.sin(a)*16,a:a+1.2,c:'#ffffff'})}}}if(s.orb)return;
  if(m.tHome&&!s.ret)s.home=1;if(m.tPierce)s.pierce=1;if(m.tSplit)s.tSplit=1;if(m.tRet&&!s.ret&&!s.home)s.ret=1;if(m.tTrail)s.tTrail=1;
  if(m.tDbl&&!s.dup){s.mul*=.65;const c=Object.assign({},s,{hit:[],dup:1}),a=Math.atan2(s.vy,s.vx)+.16,sp=Math.hypot(s.vx,s.vy);c.vx=Math.cos(a)*sp;c.vy=Math.sin(a)*sp;c.a=a;c.x-=Math.cos(a)*6;c.y-=Math.sin(a)*6;W.shots.push(c)}}
function rgShotHit(W,s,f){if(s.tBoom){W.ev.push({k:'ring',x:f.x,y:f.y-4,r:24,c:'#ff7a4a',t:.22,fill:1});W.ev.push({k:'sgx',t2:'tboom',x:f.x,y:f.y-4,T:.3});for(const g of foesIn(W,f.x,f.y,24))if(g!==f)hurtFoe(W,g,s.mul*.4,{mi:s.mi,src:s.src,echo:1})}
  if(s.tSplit&&!s.split){s.split=1;const a0=Math.atan2(s.vy,s.vx),sp=Math.max(140,Math.hypot(s.vx,s.vy));for(let i=-1;i<=1;i++){const a=a0+i*.7;W.shots.push(Object.assign({},s,{x:f.x,y:f.y-4,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,a,r:Math.max(3,s.r*.6),mul:s.mul*.35,life:.38,T:.38,hit:[f],sub:1,tSplit:0,split:1,home:0,ret:0,pierce:0,dup:1}))}}}
function rgShotTick(W,s,dt){if(!s.tTrail)return;s.trT=(s.trT||0)-dt;if(s.trT>0)return;s.trT=.12;if(W.zones.filter(z=>z.tr).length>=24)return;W.zones.push({x:s.x,y:s.y+4,r:11,T:1.6,t:0,tick:.3,mi:s.mi,o:{mul:s.mul*.12,psn:.25},col:'#8fe36a',src:s.src,tr:1})}
function fxShot(W,M,S,x,y,ang,spd,life,mul,o){if(M.awk){life*=RG_AWK.rng;o=Object.assign({},o,{awk:1,r:+(((o&&o.r)||(S.a==='orb'?5:S.a==='blade'?8:4))*RG_AWK.shotR).toFixed(1)})}const T=life;W.shots.push(Object.assign({side:'p',x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,r:S.a==='orb'?5:S.a==='blade'?8:4,life,T,mul,pierce:1,kb:3,fx:S.v||S.a,img:M.id,sigw:S.sigw,col:S.c,src:'sk',echo:1,nq:1,mi:W.act,hit:[],a:ang,slow:S.slow,bleed:S.bleed,psn:S.psn},o||{}));rgModShot(W,W.shots[W.shots.length-1]);if(!(o&&o.orb)&&W.party[W.act]===M)atkMotion(W,M,S,ang)}
/* ── 기본 공격이 곧 그 인물의 검기(12/9 오후, 사용자: "자동공격인 걸 기본공격으로 · 3타 효과를 넣으면") ──
   소용돌이·부채꼴·쫓는 구슬·번개·부메랑·내려찍기·사방은 자동으로 나가지 않고 기본 공격 버튼이 이것으로 바뀐다. 한 번 누르면 한 번 나가고, 세 번에 한 번은 마무리(강타·마무리 장치가 터짐).
   한 번의 피해 = 원래 3타 콤보의 평균, 박자 = 원래 콤보의 평균. 그래서 초당 피해는 비슷하다. 몸 둘레 회전·남는 자국·둥근 파동은 그대로 저절로 나간다 */
const RG_BASIC={spiral:1,fan:1,home:1,chain:1,boom:1,rain:1,nova:1};
const RG_BTI={maeseolhwa:1.29,jong5:1.05,shaolin5:2.71,kunlun5:0.96,jeomchang5:0.53,gongdong5:0.54,heukryeon:1.01,sado5:0.59,beggar5:0.62,jinmugyeol:0.51,yukchuyeong:1.04,neungun:1.41,noeso:0.97,jugyeong:0.76,cheolyeonhwa:0.72,cheonmyeonho:0.4,nosam:0.62,dangsoroe:0.32,seodohwa:1.08,wicheongrang:0.75,bangsohong:1.05,sodam:1.06,danchaeun:0.73,gwakdan:0.52,hongra:0.43,jeoneunja:0.78,churyeong:1.5,dangsua:0.54};   // 인물마다 기본 공격 피해 보정(뭉친 적·한 마리 양쪽에서 원래 콤보와 비슷하게 재서 맞춤)
/* 마을에서도 던전과 같은 평타가 나간다(12/15 밤, 사용자: "마을에서 평타 쓰면 제대로 안 나감") */
const rgInTown=W=>!W.run&&!!(W.map&&W.map.town);
function rgBasicOn(W,M){const R=W.run,T=rgInTown(W),S=(T||R&&R.rogue&&R.pas)&&RG_FX[M.id];return S&&RG_BASIC[S.t]&&(T||R.pas.includes(rgOwnId(M.id)))?S:null}
/* 마을의 허수아비: 쓰러지지 않고 움직이지 않는다. 맞은 피해를 3초 동안 모아 「초당 피해」로 보여 준다. 때리면 기가 차서 궁극기도 써 볼 수 있다 */
ENEMY.rgdummy={xp:0,n:'허수아비',art:'ch_wolf',hp:1e8,atk:0,def:5,spd:0,r:7,sight:0,range:0,pats:[]};
const RG_DUMMY=[8,14];
function rgTownStep(W,dt){if(!rgInTown(W))return;const M=W.party[W.act];if(M){M.awk=(M.brk||0)>=BRK_MAX;const S=rgFxOf(M);if(S&&RG_BASIC[S.t])rgSpiralTick(W,M,S,dt);else if(S)rgFxStep(W,dt,1)}   // 12/16 사용자: "청아 바뀐 거 맞아? … 헷갈리잖아" — 저절로 나가는 평타(궤도·퍼짐·독 안개)도 마을에서 나오게
  let f=W.foes.find(g=>g.dmy&&!g.dead);if(!f){f=addFoe(W,'rgdummy',RG_DUMMY[0]*TS+8,RG_DUMMY[1]*TS+8);f.dmy=1;f.st='idle';f.am=0;f.hp=f.max=1e8;f.dq=[];f.dps=0;f.last=0}
  const d=f.max-f.hp;if(d>0){f.hp=f.max;f.dq.push([W.t,d]);f.last=d}while(f.dq.length&&W.t-f.dq[0][0]>3)f.dq.shift();f.dps=f.dq.reduce((s,e)=>s+e[1],0)/3}
function rgBasicH(W,M,h){if(!rgBasicOn(W,M))return h;const cb=M.c.combo,L=cb.length;let tw=0,td=0,tm=0;for(const e of cb){tw+=e.w;td+=e.d;tm+=e.mul*(e.fan?e.fan.length:1)}
  M.rbN=(M.rbN||0)+1;const fin=M.rbN%3===0;return Object.assign({},cb[L-1],{w:tw/L,d:td/L,fin:fin?1:0,rb:1,mul:tm/L*(fin?1.4:.8),fan:null,heavy:fin?cb[L-1].heavy:0})}
/* 각성한 인물의 평타 무늬: 범위 값(r·len·rad)을 키운 사본 */
const RG_FXA={};function rgFxOf(M){const S=RG_FX[M.id];if(!S)return S;const R=M.rg||(typeof W!=='undefined'&&W&&W.run),wp=R&&R.wpn&&RG_WPN[R.wpn],sg=wp&&wp.sig===M.id?wp:null;if(!M.awk&&!sg)return S;
  const key=M.id+(M.awk?'|a':'')+(sg?'|s':'');if(!RG_FXA[key]){const q=Object.assign({},S);if(M.awk)for(const k of ['r','len','rad'])if(typeof q[k]==='number')q[k]=+(q[k]*RG_AWK.rng).toFixed(1);
    if(sg){const f=sg.fx||{};if(f.n&&typeof q.n==='number')q.n+=f.n;if(f.rK&&q.r)q.r=+(q.r*f.rK).toFixed(1);if(f.lenK&&q.len)q.len=+(q.len*f.lenK).toFixed(1);if(f.radK&&q.rad)q.rad=+(q.rad*f.radK).toFixed(1);if(f.wK&&q.w)q.w*=f.wK;if(f.sp)q.sp=f.sp;
      if(f.slow)q.slow=Math.max(q.slow||0,f.slow);if(f.stun)q.stun=Math.max(q.stun||0,f.stun);if(f.bleed)q.bleed=Math.max(q.bleed||0,f.bleed);if(f.healK&&q.heal)q.heal*=f.healK;if(f.psnK&&q.psn)q.psn*=f.psnK;if(f.mulK)q.mul*=f.mulK;q.sigw=1}
    RG_FXA[key]=q}return RG_FXA[key]}   // 각성 사본 + 전용 무기(12/16)
/* 12/17 사용자 "매설화 꽃잎이 너무 많이 나간다": 한 번에 나가는 꽃잎 수 비율(n×0.45 → 0.25, 18이면 16잎 → 10잎)과 대신 한 잎의 세기 배수 */
const RG_SPIR=[.25,1.15];
function rgBasicFire(W,M,h,A){const S=rgFxOf(M),p=W.pl,mi=W.act,brk=clamp(M.brk||0,0,5),ex0=(brk>=2?1:0)+(brk>=4?1:0),ex=ex0+(M.awk?RG_AWK.n:0),cnt=q=>S.n+(S.t==='spiral'?q*4:S.t==='fan'&&S.n<3?0:q),n=cnt(ex)+(M.awk&&S.t==='fan'&&S.n<3?RG_AWK.n:0),nd=cnt(ex0),fin=h.fin?1:0,tot=h.mul*(RG_BTI[M.id]||1),   // nd: 각성으로 늘어난 갈래는 덤이다(한 발의 피해를 나누는 수에 넣지 않는다 — 한 적만 칠 때 손해가 되지 않게)
  
  so=i=>({src:'atk',echo:i?1:0,nq:i?1:0,fin:i?0:fin,heavy:!i&&fin?h.heavy:0,prc:h.prc,kb:fin&&!i?8:3}),live=W.foes.filter(f=>!f.dead&&f.st!=='spawn');
  if(fin)W.ev.push({k:'shake',v:1.5});if(M.awk){W.ev.push({k:'ring',x:p.x,y:p.y-4,r:fin?30:15,c:'#fff0b0',t:fin?.3:.16,fill:fin?1:0})}
  if(S.t==='fan'){const e=tot/Math.sqrt(nd),sp=S.sp||.22;for(let i=0;i<n;i++){const a=A+(n>1?(i/(n-1)-.5)*2*sp:0);fxShot(W,M,S,p.x,p.y-5,a,S.spd,S.len/S.spd,e,Object.assign(so(i),{r:S.a==='thrust'?5:4}))}}
  else if(S.t==='nova'){const e=tot/Math.sqrt(nd),a0=A;for(let i=0;i<n;i++)fxShot(W,M,S,p.x,p.y-5,a0+i*6.2832/n,170,.7,e,so(i))}
  else if(S.t==='home'){const e=tot/Math.sqrt(nd);for(let i=0;i<n;i++)fxShot(W,M,S,p.x,p.y-5,A+(i-(n-1)/2)*.7,200,2.2,e,Object.assign(so(i),{home:1,pierce:0,r:S.a==='orb'?5:4}))}
  else if(S.t==='boom'){const k=S.n?n:1,e=tot/Math.sqrt(S.n?nd:1);for(let i=0;i<k;i++)fxShot(W,M,S,p.x,p.y-5,A+(k>1?(i/(k-1)-.5)*2*(S.sp||.3):0),S.spd||250,S.T||1.4,e,Object.assign(so(i),{ret:1,r:S.rr||9}))}   // n이 있으면 여러 개가 부채꼴로 나갔다 돌아온다(전은자의 쇠 부채)
  else if(S.t==='spiral'){M.spN=Math.round(n*RG_SPIR[0]);M.spT=0;M.spS=0;M.spM=tot/Math.sqrt(nd*.9)*RG_SPIR[1];M.spO=so(0);M.spA=A;M.spFirst=1}
  else if(S.t==='chain'){const t=nearestFoe(W,p.x,p.y,230);if(!t)return;let cur=t,px=p.x,py=p.y-6,m2=tot;const done=new Set();
    for(let i=0;i<=n&&cur;i++){done.add(cur);W.ev.push({k:'sgx',t2:'bolt',x:px,y:py,x2:cur.x,y2:cur.y-6,c:S.c,T:.22});W.ev.push({k:'line',x:px,y:py,x2:cur.x,y2:cur.y-6,c:S.c,w:4});W.ev.push({k:'line',x:px,y:py,x2:cur.x,y2:cur.y-6,c:'#ffffff',w:2});W.ev.push({k:'ring',x:cur.x,y:cur.y-4,r:16,c:S.c,t:.25});
      hurtFoe(W,cur,m2,{mi,src:'atk',echo:i?1:0,fin,qi:i?0:2,bleed:S.bleed,stag:fin&&!i});px=cur.x;py=cur.y-6;m2*=.85;let nx=null,bd=S.r;for(const g of live)if(!g.dead&&!done.has(g)){const d=hyp(g.x-px,g.y-py);if(d<bd){bd=d;nx=g}}cur=nx}}
  else if(S.t==='rain'){const pool=live.filter(f=>hyp(f.x-p.x,f.y-p.y)<230).sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y)).slice(0,n);
    pool.forEach((f,i)=>{const x=f.x,y=f.y,r=S.r;W.ev.push({k:'ring',x,y,r,c:S.c,t:.3});if(S.v)W.ev.push({k:'sgx',t2:'fall',a:S.v,x,y:y-4,r,T:.52});W.later.push({t:.28,f:()=>{if(W.over||W.party[mi]!==M)return;W.ev.push({k:'ring',x,y,r,c:S.c,t:.25,fill:1});if(S.a==='petal')W.ev.push({k:'petal',x,y,r});else for(let q=0;q<3;q++)W.ev.push({k:'cut',x,y:y-6,a:q*2.1+.5,c:S.c});
        let first=1;for(const g of foesIn(W,x,y,r)){hurtFoe(W,g,tot/Math.sqrt(Math.min(pool.length,nd)),{mi,src:'atk',echo:(i||!first)?1:0,fin,qi:(i||!first)?0:2,stag:fin});first=0}}})})}}
function rgSpiralTick(W,M,S,dt){if(!(M.spN>0))return;M.spT=(M.spT||0)-dt;if(M.spT>0)return;M.spT=.07;M.spN--;M.spS=(M.spS||0)+1;const p=W.pl,off=M.spS*.13;
  for(let k=0;k<2;k++){const o=Object.assign({},M.spO,k||!M.spFirst?{echo:1,nq:1,fin:0,heavy:0}:{});fxShot(W,M,S,p.x,p.y-5,M.spA+(k?off:-off),135,1,M.spM,Object.assign(o,{r:5}))}M.spFirst=0}   // 앞쪽에서 양쪽으로 점점 벌어지는 꽃잎
function rgFxStep(W,dt,town){const R=W.run,M=W.party[W.act],p=W.pl;if(!town&&(!R||R.pick)||!M||M.dead||W.over)return;   // town: 마을 허수아비 앞(판이 없어도 제 평타 무늬를 쓴다)
  const S=rgFxOf(M);if(!S||!town&&(!R.pas||!R.pas.includes(rgOwnId(M.id))))return;if(RG_BASIC[S.t]){rgSpiralTick(W,M,S,dt);return}
  const brk=clamp(M.brk||0,0,5),kk=RG_OWN_K[brk],ex=(brk>=2?1:0)+(brk>=4?1:0)+(M.awk?RG_AWK.n:0),mul=S.mul*kk*(RG_FXK[S.t]||.5),cd=S.cd*(1-.05*brk),n=S.n+(S.t==='spiral'?ex*4:S.t==='fan'&&S.n<3?0:S.t==='trail'||S.t==='pulse'||S.t==='boom'?0:ex);
  M.fxT=(M.fxT||0)-dt;const mi=W.act,live=W.foes.filter(f=>!f.dead&&f.st!=='spawn');
  if(S.t==='trail'){if(!live.length||!p.mvg||M.fxT>0)return;M.fxT=cd;if(W.zones.filter(z=>z.fxo).length>=8)return;
    W.zones.push({x:p.x,y:p.y+4,r:S.r,T:S.T,t:0,tick:0,mi,o:{mul,psn:S.psn,slow:S.slow,bleed:S.bleed},col:S.c,src:'sk',fxo:1});if(M.id!=='tang5')W.ev.push({k:'petal',x:p.x,y:p.y,r:14});return}   // 12/16 당화린: 깔 때마다 안개 입자가 터져 흰 구름이 화면을 덮었다 → 웅덩이 그림만
  if(S.t==='orbit'){if(!live.length||M.fxT>0||W.shots.some(s=>s.orb&&s.mi===mi))return;M.fxT=S.T+cd;const a0=W.rng()*6.28;
    for(let i=0;i<n;i++){const a=a0+i*6.2832/n;fxShot(W,M,S,p.x,p.y,a,0,S.T,mul,{orb:{r:S.rad,w:S.w},ang:a,pierce:1,r:S.a==='blade'?9:6})}return}
  if(S.t==='spiral'&&M.spN>0){M.spT=(M.spT||0)-dt;if(M.spT<=0){M.spT=.07;M.spN--;M.spA=(M.spA||0)+.55;for(let k=0;k<2;k++)fxShot(W,M,S,p.x,p.y-5,M.spA+k*3.14,120,1,mul,{r:4})}return}
  if(!live.length||M.fxT>0)return;
  if(S.t==='spiral'){M.fxT=cd;M.spN=Math.round(n/2);M.spT=0;return}
  M.fxT=cd;const t=nearestFoe(W,p.x,p.y,300),A=t?Math.atan2(t.y-4-p.y,t.x-p.x):Math.atan2(p.fy||1,p.fx||0);
  if(S.t==='nova'){const a0=W.rng()*6.28;for(let i=0;i<n;i++)fxShot(W,M,S,p.x,p.y-5,a0+i*6.2832/n,150,.75,mul)}
  else if(S.t==='fan'){for(let i=0;i<n;i++){const a=A+(n>1?(i/(n-1)-.5)*2*S.sp:0);fxShot(W,M,S,p.x,p.y-5,a,S.spd,S.len/S.spd,mul,{r:S.a==='thrust'?5:4})}}
  else if(S.t==='home'){for(let i=0;i<n;i++){const a=A+(i-(n-1)/2)*.7;fxShot(W,M,S,p.x,p.y-5,a,190,2.4,mul,{home:1,pierce:0,r:S.a==='orb'?5:4})}}
  else if(S.t==='boom'){const k=S.n?n:1;for(let i=0;i<k;i++)fxShot(W,M,S,p.x,p.y-5,A+(k>1?(i/(k-1)-.5)*2*(S.sp||.3):0),(S.spd||250)-10,(S.T||1.4)+.1,mul/Math.sqrt(k),{ret:1,r:S.rr||9})}
  else if(S.t==='pulse'){const r=S.r*(1+.05*brk);atkMotion(W,M,S,A);W.ev.push({k:'ring',x:p.x,y:p.y,r,c:S.c,t:.4,fill:1});W.ev.push({k:'sgx',t2:'emb',id:M.id,x:p.x,y:p.y,r,T:.5});W.ev.push({k:'ring',x:p.x,y:p.y,r:r*.6,c:'#ffffff',t:.3});
    for(const f of foesIn(W,p.x,p.y,r))hurtFoe(W,f,mul,{mi,src:'sk',echo:1,slow:S.slow,slowT:2,stun:S.stun,kb:S.stun?8:0,dx:(f.x-p.x)/(hyp(f.x-p.x,f.y-p.y)||1),dy:(f.y-p.y)/(hyp(f.x-p.x,f.y-p.y)||1)});
    if(S.heal)for(const m of W.party)if(!m.dead)healM(W,m,m.max*S.heal*kk,true)}
  else if(S.t==='rain'){const pool=live.slice();atkMotion(W,M,S,A);for(let i=0;i<n&&pool.length;i++){const f=pool.splice(Math.floor(W.rng()*pool.length),1)[0],x=f.x,y=f.y,r=S.r;
      W.ev.push({k:'ring',x,y,r,c:S.c,t:.5});W.later.push({t:.5,f:()=>{if(W.over||W.party[mi]!==M)return;W.ev.push({k:'ring',x,y,r,c:S.c,t:.25,fill:1});W.ev.push({k:'shake',v:2});if(S.a==='petal')W.ev.push({k:'petal',x,y,r});else for(let q=0;q<3;q++)W.ev.push({k:'cut',x,y:y-6,a:q*2.1+.5,c:S.c});
        for(const g of foesIn(W,x,y,r))hurtFoe(W,g,mul,{mi,src:'sk',echo:1,stag:S.stag})}})}}
  else if(S.t==='chain'){let cur=t&&hyp(t.x-p.x,t.y-p.y)<220?t:null,px=p.x,py=p.y-6,m2=mul;const done=new Set();
    for(let i=0;i<=n&&cur;i++){done.add(cur);W.ev.push({k:'sgx',t2:'bolt',x:px,y:py,x2:cur.x,y2:cur.y-6,c:S.c,T:.22});W.ev.push({k:'line',x:px,y:py,x2:cur.x,y2:cur.y-6,c:S.c,w:4});W.ev.push({k:'line',x:px,y:py,x2:cur.x,y2:cur.y-6,c:'#ffffff',w:2});W.ev.push({k:'ring',x:cur.x,y:cur.y-4,r:16,c:S.c,t:.25});W.ev.push({k:'cut',x:cur.x,y:cur.y-6,a:W.rng()*6.28,c:S.c});hurtFoe(W,cur,m2,{mi,src:'sk',echo:1,bleed:S.bleed});
      px=cur.x;py=cur.y-6;m2*=.85;let nx=null,bd=S.r;for(const g of live)if(!g.dead&&!done.has(g)){const d=hyp(g.x-px,g.y-py);if(d<bd){bd=d;nx=g}}cur=nx}}}
function rgPre(W,dt,I){const R=W.run,p=W.pl,m=R.mod;if(W.over)return;rgFxStep(W,dt);
  {const tr=W.map.traps;if(tr&&tr.length&&W.locked&&W.waveT<=0&&!R.pick){const lv=W.map.lv||1,D=24*FOE_ATK*(1+.07*(lv-1))*(RG_FOE_ATK[R.floor-1]||1);W.haz=W.haz||[];
    for(const t of tr){t.cd-=dt;if(t.cd>0)continue;t.cd=t.per;
      if(t.k==='spike')W.haz.push({k:'c',x:t.x,y:t.y,r:13,w:.9,t:0,dmg:D*.8,elem:null,lv,col:'#c8a070'});
      else if(t.k==='rock')W.haz.push({k:'c',x:p.x+(W.rng()-.5)*30,y:p.y+(W.rng()-.5)*30,r:20,w:1.1,t:0,dmg:D,elem:null,lv,col:'#b0a090'});
      else W.haz.push({k:'l',x:t.x,y:t.y,a:t.a,len:t.len,wid:t.k==='dart'?8:18,w:t.k==='dart'?.7:1,t:0,dmg:D*(t.k==='dart'?.7:1),elem:null,lv,col:t.k==='dart'?'#d0d0e0':'#ff7a3a'})}}}
  if(R.qFin>0){R.qFin-=dt;if(p.st==='idle'&&!R.pick){R.qFin=0;rgFinCast(W)}}
  if(m.stillNq&&!R.neo&&!p.mvg&&p.st==='idle')R.nq=Math.min(R.nqMax,R.nq+m.stillNq*dt);
  if(R.gg.includes('g_yeonhwan')&&R.dgCh<1){R.dgChT-=dt;if(R.dgChT<=0)R.dgCh=1}
  if(I.artSel){I.artSel=false;if(R.arts.length>1)R.sel=(R.sel+1)%R.arts.length}
  if(I.art){I.art=false;R.qArt=.4}if(R.qArt>0){R.qArt-=dt;if(p.st==='idle'&&!R.pick){R.qArt=0;rgCast(W)}}
  if(m.nqRegen&&!R.neo)R.nq=Math.min(R.nqMax,R.nq+m.nqRegen*dt);if(R.dgT>0)R.dgT-=dt;
  if(p.st==='dodge'){if(!R.dgOn){R.dgOn=true;p.dodgeCd*=m.dgCd||1;if(m.afterDodge)R.dgT=2.4;{const x0=p.x,y0=p.y;for(const g of R.gg.slice().sort((a,b)=>(b==='g_chukji')-(a==='g_chukji')))rgDodge(W,g,x0,y0)}
      if(m.dodgeWave){const M=W.party[W.act],f=nearestFoe(W,p.x,p.y,150),a=f?Math.atan2(f.y-p.y,f.x-p.x):Math.atan2(p.fy,p.fx);pShot(W,{spd:280,rng:150,r:10,mul:m.dodgeWave,pierce:2},a,W.act,'art')}}}
  else R.dgOn=false}
/* 경공: 회피가 시작될 때 한 번 */
function rgDodge(W,g,x0,y0){const R=W.run,p=W.pl,M=W.party[W.act],mi=W.act,e={mi,src:'art',echo:1,rg:1};
  if(g==='g_chukji'){for(let i=0;i<11;i++){if(solid(W,p.x+p.fx*6,p.y+p.fy*6,5))break;p.x+=p.fx*6;p.y+=p.fy*6}p.vx*=.25;p.vy*=.25;p.inv=Math.max(p.inv,.3);W.ev.push({k:'ghost',x:x0,y:y0,art:M.c.art,T:.3});W.ev.push({k:'line',x:x0,y:y0-5,x2:p.x,y2:p.y-5,c:'#8fe0d0',w:2})}
  else if(g==='g_yeonhwan'){if(R.dgCh>0){R.dgCh=0;R.dgChT=1.6;p.dodgeCd=.06}}
  else if(g==='g_janyeong'){W.ev.push({k:'ghost',x:x0,y:y0,art:M.c.art,T:.5});W.later.push({t:.5,f:()=>{W.ev.push({k:'ring',x:x0,y:y0,r:42,c:'#8fe0d0',t:.25});for(const f of foesIn(W,x0,y0,42))hurtFoe(W,f,1.6,Object.assign({stag:1},e))}})}
  else if(g==='g_dapseol'){p.inv=Math.max(p.inv,.5);W.later.push({t:.18,f:()=>{for(const f of foesIn(W,(x0+p.x)/2,(y0+p.y)/2,30))hurtFoe(W,f,1.3,Object.assign({stag:1},e))}})}
  else if(g==='g_eopung'){M.bHaste=Math.max(M.bHasteT>0?M.bHaste:0,.3);M.bHasteT=Math.max(M.bHasteT,2)}
  else if(g==='g_noegwang'){W.later.push({t:.22,f:()=>{W.ev.push({k:'line',x:x0,y:y0-5,x2:p.x,y2:p.y-5,c:'#ffe45a',w:6});segHit(W,M,x0,y0-5,p.x,p.y-5,20,1.5,Object.assign({stun:.5},e),'art')}})}}
function rgMul(W,M,f,o,src){const R=M.rg,m=R.mod,p=W.pl;let k=1;
  if(src==='art')k*=(1+(m.artB||0))*(1+RG_RES.dm*(R.artRes||0));if(m.lowHp)k*=1+m.lowHp*(1-M.hp/M.max);if(m.fullHp&&M.hp>=M.max*.9)k*=1+m.fullHp;if(m.boss&&f.e.boss)k*=1+m.boss;
  const ps=f.psnT>0,bl=f.bldT>0;if(m.vsPsn&&ps)k*=1+m.vsPsn;if(m.vsBleed&&bl)k*=1+m.vsBleed;if(m.vsBoth&&ps&&bl)k*=1+m.vsBoth;if(m.vsCold&&(f.slowT>0||f.frzT>0))k*=1+m.vsCold;if(m.vsStun&&f.stunT>0)k*=1+m.vsStun;
  if(m.afterDodge&&R.dgT>0)k*=1+m.afterDodge;if(m.first&&!f.touched)k*=1+m.first;if(m.goldDmg)k*=1+Math.min(.3,m.goldDmg*Math.floor(R.gold/100));if(m.shieldDmg&&p.shield>0)k*=1+m.shieldDmg;if(m.setCp&&R.jsT>W.t)k*=1+m.setCp;if(src==='atk'&&p.dbl)k*=2;return k}
function rgHit(W,M,f,o,src,dmg,crit){if(o.echo||o.rg)return;rgFg(M.rg,src==='atk'?1.2:.8);const R=M.rg,m=R.mod,mi=o.mi==null?W.act:o.mi,e={mi,src:'art',echo:1,rg:1};
  if(m.psnHit&&W.rng()<m.psnHit){f.psnD=Math.max(f.psnT>0?f.psnD:0,M.atk*M.dmB*.3);f.psnT=Math.max(f.psnT,5)}
  if(m.slowHit&&W.rng()<m.slowHit){f.slow=Math.max(f.slowT>0?f.slow:0,f.e.boss?.15:.3);f.slowT=Math.max(f.slowT,3)}
  if(crit&&m.bleedCrit){f.bldD=Math.max(f.bldT>0?f.bldD:0,M.atk*M.dmB*.35);f.bldT=Math.max(f.bldT,5)}
  if(crit&&m.critFrz&&!(f.rgFz>W.t)){f.rgFz=W.t+4;f.frzT=Math.max(f.frzT,f.e.boss?.25:.7);f.stunT=Math.max(f.stunT,f.e.boss?.25:.7)}
  if(crit&&m.critChain&&!(R.chainT>W.t)){R.chainT=W.t+.25;let g=null,bd=70;for(const q of W.foes){if(q.dead||q===f||q.st==='spawn')continue;const d=hyp(q.x-f.x,q.y-f.y);if(d<bd){bd=d;g=q}}
    if(g){W.ev.push({k:'line',x:f.x,y:f.y-6,x2:g.x,y2:g.y-6,c:'#b8e08a',w:2});hurtFoe(W,g,m.critChain,e)}}
  if(m.thunder){R.hitN++;if(R.hitN>=8){R.hitN=0;W.ev.push({k:'line',x:f.x,y:f.y-90,x2:f.x,y2:f.y,c:'#ffe45a',w:5});W.ev.push({k:'ring',x:f.x,y:f.y,r:38,c:'#ffe45a',t:.25});for(const g of foesIn(W,f.x,f.y,38))hurtFoe(W,g,m.thunder,Object.assign({stun:m.thunderStun?.8:0},e))}}}
function rgKill(W,f,M){if(f.rgK)return;f.rgK=1;const R=W.run,m=R.mod;{const G=W.rgm;G.kN=(G.kN||0)+1;if(G.kN>=1000)rgUnlockX(W,'k1000');if(f.elite){G.eN=(G.eN||0)+1;if(G.eN>=30)rgUnlockX(W,'e30')}}if(f.curse){const x=f.x,y=f.y;rgGold(W,12+R.floor*4,x,y);if(W.rng()<RG_CURSE_TIX){R.bonusTix=(R.bonusTix||0)+1;W.ev.push({k:'text',x,y:y-40,s:'초빙패 +1',c:'#ffd24a',big:1})}
    hazCirc(W,f,x,y,34,.7,1,'#ff3a3a');W.later.push({t:.7,f:()=>{if(W.over||!W.run)return;const o0=W.rng()*6.28;for(let i=0;i<10;i++)eShot(W,f,o0+i/10*6.2832,70,.6,'#ff3a3a')}})}   // 저주받은 적: 0.7초 뒤 그 자리가 터지고 붉은 탄이 퍼진다
  if(R.pc&&R.floor>=2&&!f.e.boss&&!f.e.life&&hash(f.x|0,f.y|0,R.kills)<RG_PC_BURST){const n=5+R.floor,o0=W.rng()*6.28;W.ev.push({k:'ring',x:f.x,y:f.y,r:14,c:'#ff8a6a',t:.3});W.later.push({t:.35,f:()=>{if(W.over||!W.run)return;for(let i=0;i<n;i++)eShot(W,f,o0+i/n*6.2832,62,.6,'#ff8a6a')}})}   // PC판: 2층부터 쓰러진 적이 가끔 탄을 뿌린다(0.35초 뒤)
  R.kills++;if(m.soulK&&(R.soul||0)<20){R.soul=(R.soul||0)+1;rgRecalc(W)}rgFg(R,f.e.boss?30:6);if(m.killNq)R.nq=Math.min(R.nqMax,R.nq+m.killNq);if(!f.e.boss){rgGold(W,(R.floor>=3?2:1)+(f.elite?3:0),f.x,f.y);if(W.rng()<(f.elite?RG_CHUNK[1]:RG_CHUNK[0])){const n=RG_CHUNK[2]+RG_CHUNK[3]*R.floor;rgGold(W,n);W.ev.push({k:'text',x:f.x,y:f.y-40,s:'은자 덩어리! +'+n,c:'#ffd24a',big:1});W.ev.push({k:'ring',x:f.x,y:f.y-4,r:26,c:'#ffd24a',t:.35})}}const mi=Math.max(0,W.party.indexOf(M||W.party[W.act])),e={mi,src:'art',echo:1,rg:1};
  if(m.coldKillNq&&(f.slowT>0||f.frzT>0))R.nq=Math.min(R.nqMax,R.nq+m.coldKillNq);
  if(m.killBoom){const x=f.x,y=f.y;W.later.push({t:.12,f:()=>{W.ev.push({k:'ring',x,y,r:44,c:'#ff6a7a',t:.3,fill:1});for(const g of foesIn(W,x,y,44))hurtFoe(W,g,m.killBoom,e)}})}
  // 독 폭발도 조금 뒤에 터뜨린다. 그 자리에서 바로 터뜨리면, 옆의 적이 죽으며 다시 이쪽(아직 '죽음' 표시 전)을 때려 끝없이 되돌았다 → 게임이 멈췄다(12/8 밤 사용자 신고)
  if(m.psnBoom&&f.psnT>0){const x=f.x,y=f.y,D=f.psnD;W.later.push({t:.1,f:()=>{W.ev.push({k:'ring',x,y,r:56,c:'#8fe36a',t:.35});for(const g of foesIn(W,x,y,56)){if(g===f||g.dead)continue;g.psnD=Math.max(g.psnT>0?g.psnD:0,D);g.psnT=Math.max(g.psnT,5);hurtFoe(W,g,.5,e)}}})}}
function rgJust(W,M){const R=M.rg,m=R.mod;rgFg(R,8);if(W.pl.dodgeCd>0)W.pl.dodgeCd*=.5;if(m.justNq)R.nq=Math.min(R.nqMax,R.nq+m.justNq);if(m.justHeal)healM(W,M,M.max*m.justHeal)}
function rgHurt(W,M,dmg,sx,sy){const R=M.rg,m=R.mod,p=W.pl;if(dmg<=0)return dmg;
  if(R.ward>0){R.ward=0;W.ev.push({k:'text',x:p.x,y:p.y-26,s:'금강부동',c:'#f0b060'});return 0}
  if(m.curPen)dmg=Math.round(dmg*(1+RG_CURSE_PEN*m.curPen));
  if(m.thorns&&!(R.thT>W.t)){R.thT=W.t+.8;const mi=W.act;W.later.push({t:.05,f:()=>{W.ev.push({k:'ring',x:p.x,y:p.y,r:46,c:'#f0b060',t:.25});for(const g of foesIn(W,p.x,p.y,46))hurtFoe(W,g,m.thorns,{mi,src:'art',echo:1,rg:1,stag:1})}})}
  if(dmg>=M.hp&&m.revive&&!R.revived&&W.party.filter(q=>!q.dead).length<=1){R.revived=1;M.hp=Math.round(M.max*.4);p.inv=1.5;W.ev.push({k:'text',x:p.x,y:p.y-36,s:'불사심법!',c:'#f0d870',big:1});W.ev.push({k:'ring',x:p.x,y:p.y,r:50,c:'#f0d870',t:.5});return 0}
  if(R.curN>=RG_CURSE_MARK&&M.hp>1){for(const q of W.party)if(!q.dead&&q!==M)q.hp=Math.min(q.hp,1);R.invNext=1.5;W.ev.push({k:'text',x:p.x,y:p.y-40,s:'저주의 낙인!',c:'#ff2a2a',big:1});W.ev.push({k:'shake',v:6});return M.hp-1}
  return dmg}

/* ── 시험용 봇의 길잡이: 고를 것은 첫째를 고르고, 볼일(상자·쉼터·계단)을 본 뒤, 안 가 본 방 → 우두머리 방으로 ── */
function rgBotGoal(W){const R=W.run,m=W.map,rm=R.rooms[R.cur];if(R.pick)rgTake(W,0);
  
  if(m.spots&&m.spots.some(q=>q.k==='npc'))rgNpcDo(W,0);if(R.botFind&&rm.sec&&!rm.sec.f&&!W.locked&&!R.pick){rgFind(W,rm);return null}
  const s=m.spots&&m.spots.find(q=>q.k!=='shop'&&q.k!=='npc'&&!(q.k==='stairs'&&R.rooms.some(r=>!r.clr&&(r.type==='fight'||r.type==='elite')&&r.known)));
  if(s){if(hyp(W.pl.x-s.x,W.pl.y-s.y)<26){const k=rgUse(W);if(k==='ask'){rgNextFloor(W,true);return null}if(k==='rest'){const a=rgAllies(W);rgRest(W,a[0]||(W.party.some(M=>M.hp<M.max*.6)?'heal':'train'))}return null}return[s.x,s.y+12]}
  if(rm.type==='shop'&&rm.goods)rm.goods.slice().reverse().forEach(g=>{if(g.t==='item'||W.party.some(M=>M.hp<M.max*.7))rgBuy(W,rm.goods.indexOf(g))});
  // 가장 가까운 「아직 안 깬 방」(우두머리는 맨 나중)으로 가는 첫 문
  const want=r=>(r.type!=='secret'||r.known)&&(!r.clr&&r.type!=='boss'||r.type!=='boss'&&!r.seen),goal=R.rooms.some(want)?want:r=>r.type==='boss';
  const prev={},q=[R.cur];prev[R.cur]=null;let hit=null;while(q.length&&hit==null){const i=q.shift();for(const d in R.rooms[i].nb){const j=R.rooms[i].nb[d];if(j in prev)continue;prev[j]=[i,d];if(goal(R.rooms[j])){hit=j;break}q.push(j)}}
  if(hit==null)return null;let j=hit;while(prev[j][0]!==R.cur)j=prev[j][0];const d=prev[j][1],e=m.exits.find(x=>x.dir===d);return[e.x+e.w/2,e.y+e.h/2]}
const rgMapT=rgMap;
/* 시험용 봇의 길 찾기: 벽·물을 돌아 목표로 가는 다음 칸 (방 안에 담과 못이 생겨 곧장 걸으면 걸린다) */
function rgPath(W,gx,gy){const m=W.map,p=W.pl,w=m.w,h=m.h,cl=(v,n)=>Math.max(0,Math.min(n-1,Math.floor(v/TS))),sx=cl(p.x,w),sy=cl(p.y,h),tx=cl(gx,w),ty=cl(gy,h);if(sx===tx&&sy===ty)return[gx,gy];
  const blk=k=>{const t=m.gt[k];return t===6||t===3},prev=new Int32Array(w*h).fill(-1),q=[ty*w+tx];prev[q[0]]=q[0];
  for(let i=0;i<q.length;i++){const c=q[i],x=c%w,y=(c/w)|0;if(x===sx&&y===sy)break;for(const e of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+e[0],ny=y+e[1];if(nx<0||ny<0||nx>=w||ny>=h)continue;const k=ny*w+nx;if(prev[k]>=0||blk(k))continue;prev[k]=c;q.push(k)}}
  const n=prev[sy*w+sx];if(n<0)return[gx,gy];return n===ty*w+tx?[gx,gy]:[(n%w)*TS+8,((n/w)|0)*TS+8]}
/* 12/9 사용자: "사범이랑 보스가 고장" → 벽·엄폐물 너머에 있으면 곧장 다가오다 벽에 막혀 서 있었다. 내 자리에서 퍼지는 거리 지도(0.25초마다)를 따라 돌아서 온다 */
function rgFlow(W){const m=W.map,p=W.pl,w=m.w,h=m.h,pk=Math.floor(p.y/TS)*w+Math.floor(p.x/TS);if(W.flow&&W.flow.m===m&&(W.flow.k===pk||W.flow.t>W.t))return W.flow.d;
  const d=new Int16Array(w*h).fill(-1),q=[pk];if(pk>=0&&pk<w*h)d[pk]=0;for(let i=0;i<q.length;i++){const c=q[i],x=c%w,y=(c/w)|0;for(const e of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+e[0],ny=y+e[1];if(nx<0||ny<0||nx>=w||ny>=h)continue;const k=ny*w+nx,t=m.gt[k];if(d[k]>=0||t===6||t===3)continue;d[k]=d[c]+1;q.push(k)}}
  W.flow={m,k:pk,t:W.t+.25,d};return d}
function rgSteer(W,f){const p=W.pl,dx=p.x-f.x,dy=p.y-f.y,L=hyp(dx,dy)||1,r=f.e.r||8;let clear=true;for(let s=10;s<L;s+=10){if(solid(W,f.x+dx/L*s,f.y+dy/L*s,Math.min(r,6))){clear=false;break}}if(clear)return null;
  const m=W.map,w=m.w,D=rgFlow(W),fx=Math.floor(f.x/TS),fy=Math.floor(f.y/TS);let best=null,bv=D[fy*w+fx]>=0?D[fy*w+fx]:1e9;
  for(const e of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=fx+e[0],ny=fy+e[1];if(nx<0||ny<0||nx>=w||ny>=m.h)continue;const v=D[ny*w+nx];if(v<0)continue;if(e[0]&&e[1]&&(D[fy*w+nx]<0||D[ny*w+fx]<0))continue;if(v<bv){bv=v;best=[nx*TS+8,ny*TS+8]}}
  if(!best)return null;const ux=best[0]-f.x,uy=best[1]-f.y,ul=hyp(ux,uy)||1;return[ux/ul,uy/ul]}
const rgMemberT=rgMember,rgTeamT=rgTeam;
