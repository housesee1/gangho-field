/* ───── 신규 ★5 15명 (문파마다 하나) — 아직 숨김 ─────
   CHARS에는 들어 있지만 CHAR_IDS에는 없다 → 뽑기·선택권·도감·편성 목록·전원 얻기에 나오지 않는다. 일러스트·영상이 준비되면 newOpen()을 부르게 바꿔 공개한다.
   설정 문서(신규 ★5 15명 — 설정·스펙 초안)를 지금 있는 장치로 옮긴 것. 어려운 장치 넷은 사용자와 정한 대로 단순하게:
   백운하의 진 = 느려지는 장판 · 한월의 얼음벽 = 탄 지우기 + 호신강기 · 철연화의 누르고 있기 = 때리면 쌓이는 「축경」이 차면 강화 기술 · 천면호의 흉내 = 다른 두 사람이 나타나 한 번씩 침.
   새 표시: nw(신규) · mark(꽃 표식) · focus(집중) · grit(금강) · chain(튀는 번개) · skReset · medic(평타 회복) · form.undying — 30_world.js의 hurtFoe·hurtPlayer·stepPlayer·killFoe와 31_new5.js의 PRIM에서 쓴다. 수치는 전부 추정 */
const thrustB=COMBO.thrust.map(h=>Object.assign({},h,{bleed:.25}));
const NEW5=[
 ['hua',5,'진무결','남',P('낙화','finisher',.3,'마무리 일격 피해 +30%'),
   SK('낙화참',7,'앞을 크게 베어 꽃 표식을 심는다',.4,[[.18,'beam',{len:96,w:20,mul:2.6,stag:1,noprc:1,heavy:1}]]),
   UL('만개','주위를 크게 베고, 적에게 심긴 꽃 표식을 모두 터뜨린다',1.1,[[.3,'ring',{r:108,mul:3.6,kb:18,clear:120,fill:1,heavy:1}],[.7,'markBurst',{per:1.3}]]),
   {id:'jinmugyeol',hp:1250,atk:122,def:40,mark:1,combo:[H(.13,.36,1.1,200,80,12,{kb:9}),H(.13,.36,1.1,200,80,12,{kb:9}),H(.2,.52,2.3,200,96,16,{fin:1,kb:24,heavy:1})],
    dev:'마무리 일격과 기술이 적에게 꽃 표식을 심는다(다섯까지). 궁극기가 표식을 모두 터뜨린다 — 표식 하나마다 큰 추가 피해'}],
 ['jong',5,'육추영','여',P('원시','far',.25,'멀리 있는 적에게 피해 +25%'),
   SK('유성일관',6,'일직선으로 길게 꿰뚫는 검기',.4,[[.16,'beam',{len:180,w:8,mul:2.8,stag:1}]]),
   UL('추성낙','꿰뚫는 검기 여섯 발. 모두 반드시 치명타',1.3,[0,1,2,3,4,5].map(i=>[.15+i*.17,'beam',{len:200,w:7,mul:1.9,crit:1}])),
   {id:'yukchuyeong',hp:1000,atk:125,def:30,aim:160,focus:{v:.15,max:3},combo:[H(.1,.3,.75,340,150,6,{fx:'thrust'}),H(.1,.3,.75,340,150,6,{fx:'thrust'}),H(.16,.46,1.6,360,160,8,{fx:'thrust',fin:1,kb:12,prc:1})],
    dev:'기본 공격이 모두 멀리 날아가는 검기다. 움직이지 않고 서 있으면 1초마다 집중이 쌓인다(셋까지, 하나마다 피해 +15%). 걷거나 회피하면 사라진다'}],
 ['wudang',5,'백운하','여',P('선수','teamVsSlow',.15,'편성에 있으면, 느려진 적이 아군 누구에게든 피해를 15% 더 받는다'),
   SK('포진',9,'진을 깐다. 8초 동안 진 안의 적은 느려지고 계속 피해를 입는다',.35,[[.15,'zone',{r:60,T:8,mul:.45,slow:.3,rng:90}]]),
   UL('양의전도','넓게 쳐서 기절시키고 앞에 큰 진을 남긴다',1.0,[[.35,'ring',{r:104,mul:4.4,stun:2,clear:120,fill:1}],[.4,'zone',{r:84,T:8,mul:.5,slow:.35,rng:1}]]),
   {id:'baegunha',hp:1200,atk:105,def:42,dev:'진을 깔아 자리를 잡는다. 진 안의 적은 느려지고, 느려진 적은 팀 전체에게 더 아프게 맞는다. 교체해도 진은 남는다'}],
 ['shaolin',5,'석연','여',P('근신','near',.22,'가까운 적에게 피해 +22%'),
   SK('금강고',8,'호신강기를 두르고 주위를 쳐 기절시킨다',.4,[[0,'shield',{pct:.2,T:5}],[.18,'ring',{r:52,mul:2.2,stun:.8,heavy:1}]]),
   UL('불괴금신','넓게 쳐서 기절시키고 6초 동안 두꺼운 호신강기를 두른다',1.0,[[.3,'ring',{r:100,mul:4.4,stun:1.5,heavy:1,clear:120,fill:1}],[.35,'shield',{pct:.45,T:6}]]),
   {id:'seokyeon',hp:1550,atk:90,def:60,grit:1,dev:'맞을 때마다 금강이 쌓인다(다섯까지). 다음 마무리 일격이 금강 하나마다 20% 더 세다'}],
 ['emei',5,'능운','여',P('표설','atkUp',.18,'기본 공격 피해 +18%'),
   SK('표설장',5,'꿰뚫고 지나가며 쳐서 느리게 한다',.26,[[0,'dash',{spd:330,inv:.4}],[.24,'dashHit',{w:20,mul:2.2,stag:1,slow:.4}]]),
   UL('대설만천','쌓인 표설만큼 주위를 여러 번 친다',1.6,[[.1,'stackCuts',{base:6,per:3,r:100,mul:.9,end:2.4}]]),
   {id:'neungun',hp:1150,atk:108,def:36,stk:{n:18,name:'표설',on:'hit'},combo:[H(.07,.2,.62,180,60,8,{kb:6,fx:'palm'}),H(.07,.2,.62,180,60,8,{kb:6,fx:'palm'}),H(.07,.2,.62,180,60,8,{kb:6,fx:'palm'}),H(.12,.36,1.4,170,76,12,{kb:22,fin:1,fx:'palm',heavy:1})],
    dev:'빠른 장법으로 때릴 때마다 표설이 쌓인다(18까지). 궁극기는 쌓인 만큼 더 많이 친다(6~12번)'}],
 ['kunlun',5,'뇌소','여',P('뇌정','critUp',.15,'치명 확률 +15%'),
   SK('뇌전보',5,'적 뒤로 번개처럼 돌아가 베고 잠깐 기절시킨다',.26,[[0,'blink',{rng:140,inv:.3}],[.1,'ring',{r:36,mul:2.3,stun:.5,stag:1}]]),
   UL('구천뇌동','번개를 일곱 번 내리꽂고 크게 터뜨린다',1.3,[...cuts(.15,7,.12,100,.85),[1.05,'ring',{r:104,mul:2.6,stun:1,clear:120,fill:1}]]),
   {id:'noeso',hp:1050,atk:122,def:32,chain:{n:3,v:.5,r:70},dev:'기술·궁극기·마무리 일격이 맞으면 번개가 가까운 적 셋에게 튄다(피해 절반)'}],
 ['cheongseong',5,'죽영','여',P('그늘','execute',.3,'체력 3할 아래인 적에게 피해 +30%'),
   SK('엽하참',5,'적 뒤로 넘어가 벤다. 반드시 치명타',.24,[[0,'blink',{rng:140,inv:.35}],[.1,'ring',{r:32,mul:2.0,crit:1,stag:1}]]),
   UL('천죽난무','적 사이를 일곱 번 건너뛰며 벤다. 그동안 무적',1.3,[0,1,2,3,4,5,6].map(i=>[.1+i*.16,'hop',{mul:1.7}])),
   {id:'jugyeong',hp:1000,atk:124,def:30,skReset:1,dev:'적을 쓰러뜨리면 기술을 바로 다시 쓸 수 있다. 기술은 늘 적의 등 뒤로 넘어간다'}],
 ['jeomchang',5,'염하','여',P('잔불','vsBleed',.25,'화상 입은 적에게 피해 +25%'),
   SK('적하',6,'달군 검으로 길게 찔러 화상을 입힌다',.36,[[.15,'beam',{len:130,w:10,mul:2.4,bleed:.5,bleedT:6}]]),
   UL('낙일분천','넓게 태우고, 적에게 남은 화상을 한꺼번에 터뜨린다',1.0,[[.3,'ring',{r:106,mul:4.2,bleed:.5,bleedT:6,clear:120,fill:1}],[.6,'ignite',{k:.8}]]),
   {id:'yeomha',hp:1000,atk:124,def:30,combo:thrustB,dev:'찌를 때마다 화상을 입힌다(출혈과 같은 지속 피해로 친다). 궁극기가 남은 화상을 한꺼번에 터뜨린다'}],
 ['gongdong',5,'철연화','여',P('후발','vsStun',.3,'기절한 적에게 피해 +30%'),
   SK('붕산',6,'크게 친다',.42,[[.2,'ring',{r:50,mul:2.3,heavy:1,kb:20,stag:1}]]),
   UL('태산압정','뛰어올라 내려찍어 기절시킨다. 축경이 바로 가득 찬다',1.0,[[.4,'ring',{r:110,mul:5.0,heavy:1,stun:1.5,clear:120,fill:1}],[.45,'gain',{stk:1}]]),
   {id:'cheolyeonhwa',hp:1350,atk:120,def:42,stk:{n:8,name:'축경',on:'hit'},sk2:SK('붕산 · 만축',0,'가득 모은 일격. 반드시 치명타, 2초 기절',.5,[[.26,'ring',{r:64,mul:6.0,heavy:1,crit:1,stun:2,kb:30,fill:1}]]),
    combo:[H(.16,.44,1.3,170,66,12,{kb:14,fx:'palm'}),H(.26,.62,2.7,150,88,16,{kb:36,fin:1,fx:'palm',heavy:1})],
    dev:'느리고 무거운 두 번 치기. 때릴 때마다 축경이 쌓이고(여덟까지), 가득 차면 기술이 「붕산 · 만축」으로 바뀐다 — 재사용을 기다리지 않고 나가며 반드시 치명타'}],
 ['demon',5,'사무흔','남',P('광전','lowHp',.3,'체력이 절반 아래일 때 피해 +30%'),
   SK('혈도참',5,'제 체력을 깎아 앞을 크게 벤다',.4,[[0,'cost',{hp:.08}],[.18,'beam',{len:92,w:22,mul:3.2,heavy:1,noprc:1,stag:1}]]),
   UL('마군강림','마기를 터뜨리고 8초 동안 쓰러지지 않는다. 그동안 공격이 빨라지고 피를 빨아들인다',.9,[[.32,'ring',{r:110,mul:4.4,kb:22,maki:1,clear:130,fill:1}],[.34,'form',{T:8,ls:.08,haste:.3}]]),
   {id:'samuheun',hp:1300,atk:118,def:38,form:{undying:1},dev:'체력을 깎아 싸우고, 체력이 낮을수록 세다. 궁극기를 쓰면 8초 동안 체력이 1 아래로 내려가지 않는다'}],
 ['blood',5,'백사의','여',P('의원의 손','swapHeal',.06,'교체해 들어오면 아군 모두 체력 6% 회복'),
   SK('혈침',7,'제 체력을 써서 아군 모두를 회복시키고 6초 동안 공격을 올린다',.4,[[0,'cost',{hp:.15}],[.15,'heal',{all:1,pct:.2}],[.15,'teamBuff',{atk:.2,T:6}]]),
   UL('환혈대법','제 체력을 써서 쓰러진 동료를 일으키고, 주위를 베며, 10초 동안 아군 모두가 피를 빨아들인다',1.0,[[0,'cost',{hp:.2}],[.3,'revive',{pct:.5}],[.35,'ring',{r:96,mul:2.6,clear:120,fill:1}],[.4,'teamBuff',{ls:.1,T:10}]]),
   {id:'baeksaui',hp:1350,atk:102,def:34,medic:.04,dev:'기본 공격이 맞으면 체력이 가장 낮은 아군을 조금 회복시킨다(피해의 4%). 기술과 궁극기는 제 체력을 써서 아군을 살린다'}],
 ['sado',5,'천면호','여',P('기습','firstHit',.4,'아직 맞지 않은 적에게 피해 +40%'),
   SK('천면표',5,'부채꼴로 표창 일곱 개',.32,[[.13,'shots',{n:7,fan:.14,spd:270,rng:130,r:5,mul:1.0,fx:'needle'}]]),
   UL('천면만화','편성의 다른 두 사람의 가면을 쓰고 한 번씩 크게 친다(그 사람의 공격력과 계열로). 혼자면 표창 폭풍',1.2,[[.25,'mimic',{mul:3.2,r:104}],[.9,'ring',{r:104,mul:2.2,clear:120,fill:1}]]),
   {id:'cheonmyeonho',hp:950,atk:112,def:28,dev:'궁극기가 편성에 따라 달라진다. 같이 나온 두 사람이 셀수록, 적의 약점 계열일수록 세다'}],
 ['ice',5,'한월','남',P('빙갑','dr',.18,'받는 피해 -18%'),
   SK('빙벽',8,'얼음벽을 세워 주위의 탄을 지우고 호신강기를 두른다. 가까운 적은 언다',.4,[[0,'shield',{pct:.25,T:6}],[.16,'ring',{r:50,mul:1.8,frz:.8,clear:80}]]),
   UL('만년빙성','넓게 얼리고 탄을 모두 지운 뒤 두꺼운 얼음 갑옷을 두른다. 앞에 서리 장판이 남는다',1.0,[[.3,'ring',{r:108,mul:4.0,frz:1.6,clear:150,fill:1}],[.35,'shield',{pct:.4,T:8}],[.4,'zone',{r:80,T:6,mul:.4,slow:.4,rng:1}]]),
   {id:'hanwol',hp:1500,atk:95,def:58,aim:110,combo:[H(.12,.34,1.1,190,70,12,{kb:10,slow:.25}),H(.12,.34,1.1,190,70,12,{kb:10,slow:.25}),H(.18,.5,2.1,190,86,16,{fin:1,kb:26,heavy:1,slow:.4})],
    dev:'넓은 얼음 검으로 가까이서 싸우는 방패. 벨 때마다 적이 느려지고, 기술과 궁극기로 탄을 지우며 버틴다'}],
 ['beggar',5,'노삼','남',P('취보','dodgeBuff',.6,'회피 직후 첫 공격 피해 +60%'),
   SK('음주',8,'한 모금 마신다. 체력을 조금 되찾고 6초 동안 공격이 세고 빨라진다',.4,[[.1,'heal',{pct:.12}],[.1,'buff',{atk:.3,haste:.3,T:6}]]),
   UL('항룡유회','꿰뚫고 지나간 뒤 크게 내려쳐 기절시킨다',1.0,[[0,'dash',{spd:340,inv:.6}],[.26,'dashHit',{w:24,mul:3.0,stag:1,heavy:1}],[.5,'ring',{r:104,mul:3.8,heavy:1,stun:1.2,clear:120,fill:1}]]),
   {id:'nosam',hp:1350,atk:104,def:46,dev:'마시면 세지고, 피하면 더 세게 친다. 취한 동안 몰아치는 싸움꾼'}],
 ['tang',5,'당소뢰','여',P('연쇄 폭발','extraCut',1.5,'적을 쓰러뜨리면 가까운 적이 한 번 더 폭발에 휩쓸린다'),
   SK('매설',4,'발밑에 지뢰를 묻는다(셋까지). 적이 밟으면 터져 기절시킨다',.25,[[.1,'mine',{mul:2.2,r:46,stun:1,max:3,T:14}]]),
   UL('벽력만천','폭뢰 열두 발을 퍼붓고 남은 지뢰를 모두 터뜨린다',1.4,[[.1,'barrage',{n:12,gap:.09,r:42,mul:1.0,rad:90}],[1.2,'mineBoom',{}]]),
   {id:'dangsoroe',hp:1100,atk:115,def:33,combo:[H(.1,.3,.7,220,130,7,{pierce:0,kb:8,fx:'needle'}),H(.1,.3,.7,220,130,7,{pierce:0,kb:8,fx:'needle'}),H(.14,.42,1.6,220,130,9,{pierce:0,kb:14,fx:'needle',fin:1,heavy:1})],
    dev:'폭뢰를 던지고 지뢰를 깐다. 지뢰는 적이 밟으면 터지고, 궁극기가 남은 지뢰를 모두 함께 터뜨린다'}]];
const NEW_IDS=[];
for(const r of NEW5){const[sk,star,n,sex,pas,skl,ult,o]=r,S=SECT[sk],b=BASE[S.st],id=o.id;
  CHARS[id]=Object.assign({id,n,sex,sk0:sk,sect:S.n,elem:S.elem,wt:S.wt,star,art:'ch_n_'+id,c:S.c,hp:b[0],atk:b[1],def:b[2],spd:b[3],aim:b[4],
    combo:COMBO[S.st],atkN:S.n+' '+WTYPE_N(S.wt),sk:skl,ult,pas,dm:1,gauge:sk==='demon'?'마기':null,nw:1,hidden:1},o);
  NEW_IDS.push(id)}
const NEW_LIVE=true;   // ← 공개 스위치: true로 바꾸면 신규 15명이 기존 초빙·선택권·도감·편성에 나오고 픽업 초빙이 열린다
function newOpen(){for(const id of NEW_IDS)if(!CHAR_IDS.includes(id)){CHAR_IDS.push(id);CHARS[id].hidden=0}}   // 공개할 때 한 번 부른다(아직 아무 데서도 안 부른다)
Object.assign(BRK_FX,{jinmugyeol:[{sk:.3},{atk:.25},{ult:.5,refund:30}],yukchuyeong:[{crit:.1},{cdm:.5},{ult:.6}],baegunha:[{dur:.5},{dr:.15},{ult:.6,ultShield:.25}],
  seokyeon:[{dr:.15},{atk:.3},{ult:.6,ultHeal:.2}],neungun:[{stk:1},{atk:.25},{ult:.5,refund:40}],noeso:[{cd:.7},{crit:.15,sk:.3},{ult:.6}],
  jugyeong:[{sk:.3},{cdm:.6},{ult:.5,killQi:10}],yeomha:[{sk:.4},{all:.15},{ult:.6}],cheolyeonhwa:[{stk:1},{sk:.5},{ult:.6,fury:[.3,6]}],
  samuheun:[{ls:.05},{atk:.3},{ult:.6,ultHeal:.4}],baeksaui:[{dur:.5},{ultHeal:.2},{ult:.5,refund:40}],cheonmyeonho:[{sk:.4},{crit:.15},{ult:.6,ultCd:1}],
  hanwol:[{dr:.15},{dur:.5,sk:.3},{ult:.6,ultShield:.3}],nosam:[{dur:.5},{atk:.3},{ult:.6,refund:30}],dangsoroe:[{cd:.7},{sk:.5},{ult:.6}]});
Object.assign(TEAM_PAS,{jinmugyeol:['낙화',{ult:.1}],yukchuyeong:['길잡이 별',{crit:.05}],baegunha:['포석',{dr:.08}],seokyeon:['반석',{hp:.08}],neungun:['은방울',{atk:.1}],noeso:['뇌명',{cdm:.15}],
  jugyeong:['뒷수습',{boss:.08}],yeomha:['불씨',{first:.08}],cheolyeonhwa:['큰 등',{hp:.08}],samuheun:['선봉',{atk:.1}],baeksaui:['처방',{regen:.015}],cheonmyeonho:['소문',{qi:.1}],
  hanwol:['세 걸음',{dr:.08}],nosam:['술동무',{killQi:3}],dangsoroe:['화약 냄새',{sk:.1}]});
BOND.push(...[["jinmugyeol", "maeseolhwa", "사형과 사매", "낙화매설", "산문을 막은 사형, 그 뒤를 이은 사매"], ["yukchuyeong", "jong5", "원근쌍성", "유성추성", "가까이서 찌르는 검과 멀리서 쏘는 검"], ["baegunha", "wudang5", "수담", "태극포진", "말없이 바둑으로 나누는 대화"], ["seokyeon", "shaolin5", "맞는 법", "금강항마", "\"맞는 법부터 배워라\" 한마디로 십 년"], ["neungun", "jeonghye", "착한 사저", "불광표설", "살리는 손과 쓰러뜨리는 손"], ["noeso", "kunlun5", "놀잇감", "운룡뇌정", "한쪽만 맞수라 믿는 사이"], ["jugyeong", "cheongseong5", "불러 준 이름", "청풍죽영", "장부에 없는 이름을 불러 준 유일한 사람"], ["yeomha", "jeomchang5", "뜸과 한 방", "낙일사일", "한 방에 끝내려는 언니, 뜸을 들이는 동생"], ["cheolyeonhwa", "gongdong5", "못 이긴 사매", "붕산칠상", "한 번도 못 이긴 사저의 느린 주먹"], ["samuheun", "heukryeon", "죽지만 마라", "천마혈검", "소교주가 선봉장에게 하는 유일한 당부"], ["baeksaui", "blood5", "약을 짓는 사람", "혈의혈하", "성녀의 갈증을 누그러뜨리는 의원"], ["cheonmyeonho", "sado5", "떼인 값", "암영천면", "일감을 주고받지만 셈이 안 끝난 사이"], ["hanwol", "ice5", "세 걸음", "빙벽빙백", "궁주 곁, 정확히 세 걸음 뒤"], ["nosam", "beggar5", "삼촌", "취룡항룡", "술값과 장법을 맞바꾼 사이"], ["dangsoroe", "tang5", "화약 금지", "벽력천기", "기관에 화약을 넣자는 사촌, 매번 거절하는 소가주"], ["jinmugyeol", "samuheun", "산문의 밤", "낙화혈검", "십 년 전 화산 습격 때 산문에서 맞붙은 두 사람"], ["jinmugyeol", "cheolyeonhwa", "느린 것들", "만개붕산", "느려서 강하다는 걸 서로 알아본 사이"], ["yukchuyeong", "dangsoroe", "멀리서 치는 사람들", "추성벽력", "가까이 가기 싫어하는 두 사람"], ["yukchuyeong", "hanwol", "움직이지 않는 둘", "추성빙벽", "벽 뒤에서 쏘면 완벽하다"], ["baegunha", "hanwol", "진과 벽", "태극빙성", "자리를 지키는 법을 아는 사람들"], ["baegunha", "nosam", "술과 바둑", "취중포석", "취한 사람에게만 지는 바둑"], ["baegunha", "cheonmyeonho", "읽히지 않는 수", "천면포진", "유일하게 세 수 앞을 못 읽은 상대"], ["seokyeon", "cheolyeonhwa", "돌과 산", "금강붕산", "맞는 사람과 한 번만 치는 사람"], ["seokyeon", "samuheun", "다쳐도 웃는 둘", "불괴마군", "맞고 웃는 이유는 서로 다르다"], ["seokyeon", "nosam", "공양간 뒷문", "취권금강", "술 호리병을 돌 틈에 숨겨 주는 사이"], ["neungun", "noeso", "성질 급한 둘", "표설뇌동", "만나면 누가 먼저 치나 내기한다"], ["neungun", "jugyeong", "촉의 그늘", "표설죽영", "사천에서 같은 일을 맡았던 밤"], ["noeso", "yeomha", "불과 번개", "뇌화", "급한 번개와 느긋한 불"], ["jugyeong", "cheonmyeonho", "얼굴 없는 사이", "무면쌍영", "서로의 본얼굴을 묻지 않는다"], ["yeomha", "dangsoroe", "불장난", "낙일벽력", "불씨와 화약이 만나면"], ["baeksaui", "jeonghye", "살리는 손", "혈련자비", "방법은 달라도 살리려는 마음은 같다"], ["baeksaui", "samuheun", "단골 환자", "혈의마군", "가장 자주 실려 오는 사람"], ["yukchuyeong", "noeso", "별과 벼락", "추성뇌정", "한 걸음도 안 움직이는 사람과 한시도 가만히 못 있는 사람"], ["yukchuyeong", "yeomha", "기다리는 두 사람", "낙일추성", "한 사람은 서서, 한 사람은 불을 붙여 놓고 기다린다"], ["noeso", "dangsoroe", "시끄러운 둘", "뇌성벽력", "목소리 큰 두 사람이 만나면 산이 울린다"], ["dangsoroe", "nosam", "불 옆에 두면 안 되는 둘", "취룡벽력", "술 냄새와 화약 냄새는 같이 두는 게 아니다"], ["nosam", "jinmugyeol", "말 없는 잔", "낙화취룡", "말 많은 주정뱅이의 술을 말없이 받아 주는 사람"], ["jinmugyeol", "hanwol", "문을 막는 사람들", "낙화빙벽", "산문을 막았던 사람과 궁문을 지키는 사람"], ["hanwol", "seokyeon", "무너지지 않는 것들", "금강빙벽", "맞고도 서 있는 사람과 벽을 세우는 사람"], ["neungun", "cheolyeonhwa", "빠른 손, 느린 주먹", "표설붕산", "열여덟 번 치는 동안 한 번 친다. 그 한 번이 더 아프다"], ["neungun", "samuheun", "쓰러뜨리는 법", "표설혈검", "강한 상대만 찾는 마군이 눈여겨본 아미의 이단아"], ["cheolyeonhwa", "yeomha", "느긋한 두 사람", "붕산낙일", "서두르는 법이 없다. 몸부터 풀고, 불부터 지핀다"], ["jugyeong", "baeksaui", "뒷수습하는 사람들", "취죽혈의", "남이 벌인 일을 말없이 치우는 두 사람"], ["jugyeong", "baegunha", "보이지 않는 자리", "태극취죽", "자리를 놓는 사람과 흔적 없이 지나가는 사람"], ["baeksaui", "cheonmyeonho", "얼굴과 피", "천면혈의", "얼굴은 바꿔도 피는 못 속인다"], ["cheonmyeonho", "noeso", "흉내 낼 수 없는 것", "천면뇌동", "무공은 따라 해도 벼락은 못 따라 한다"]]);
if(NEW_LIVE)newOpen();
