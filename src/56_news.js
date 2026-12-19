/* ───────── 새 소식 창 · 진동 ─────────
   NEWS 맨 위가 가장 새 소식이다. 패치할 때마다 맨 위에 한 묶음을 더한다(v 는 날짜+차수, 겹치지 않게).
   「이어서 한다」로 들어올 때 아직 못 본 소식이 있으면 한 번 띄운다. 처음 시작하는 사람에게는 띄우지 않는다. 도움말 창에서 다시 볼 수 있다. */
const NEWS=[
 {v:'2026-12-19a',rg:1,t:"무공 40종 · 비급 52종",s:[
  ["새 무공 35종","몸을 도는 검, 하늘에서 꽂히는 검, 적을 잇는 번개, 낙인 뒤 폭발, 끌어당기는 소용돌이, 지나간 자리가 터지는 질주, 쫓아가는 비도, 되돌아오는 표창, 독을 한꺼번에 터뜨리기 등. 몇은 해금해야 나온다 — 4층 도달 · 첫 완주 · 정예 30 · 극성 · 적 1000."],
  ["새 비급 44종 — 숫자 말고 일이 벌어지는 것","평타 열 번째마다 번개, 치명타에 검기, 독이 곁으로 옮고, 쓰러진 적이 침을 뿌리고, 피한 자리가 터지고, 맞으면 피의 침이 터지고, 같은 적을 일곱 번 치면 점혈… 새 무공을 키우는 것(검 +2자루, 번개 +3번 등), 방·은자와 엮인 것(무결, 노름꾼, 기습)도."],
  ["각성 비급","조건을 채우면 그 판 동안 깨어난다 — 스무 번 맞으면 금강불괴, 쉰을 쓰러뜨리면 타통임독, 치명타 마흔 번이면 심검, 무공 열 번이면 이기어검."],
  ["양날 비급","크게 얻고 크게 잃는 비급 열하나. 공격 +40% 대신 최대 체력 -25%, 쓰러질 때 한 번 5초 버티는 회광반조 등. 이름이 주황색이다."],
  ["상급 무공의 대가","상급 무공은 쓸 때 체력 5%를 바친다."],
  ["하품 무공","싸고 약한 무공도 섞여 나온다(회색 이름)."],
  ["설정 탭 · 대화","설정창을 소리 · 조작 · 화면 · 도움말 · 기타 탭으로 나눴다. 대화는 화면 아무 곳이나 눌러도 넘어간다."]]},
 {v:'2026-12-17b',rg:1,t:"회피 · 공격 모습",s:[
  ["회피가 보인다","회피하면 바람 줄기가 일고 내 색 잔상이 남는다. 무적인 동안 몸이 반짝이고, 간발에 피하면 금빛 고리가 퍼진다. 회피 단추에 다시 쓸 때까지 남은 시간이 찬다."],
  ["칠 때 내딛는다","평타를 칠 때마다 쏜 쪽으로 한 걸음 내딛고, 손끝에서 무기 빛이 번쩍인다. 네 번째 수는 크게 내딛는 마무리 한 수."],
  ["덜 가린다","내 몸 가까이의 탄과 몸을 도는 탄이 옅어져 캐릭터가 잘 보인다."]]},
 {v:'2026-12-17a',rg:1,t:"정예와 우두머리",s:[
  ["정예 성질","정예가 이제 성질을 갖고 나온다(4층부터는 둘). 몸에 감긴 색 기운과 머리 위 이름표로 알아볼 수 있다. 거체(단단하고 밀리지 않음) · 질풍(빠르고 쉬지 않음) · 재생(안 맞으면 체력이 찬다) · 분열(쓰러지면 둘로 갈라짐) · 폭혈(쓰러진 자리가 곧 터진다) · 수호(곁의 동료가 덜 아프다 — 수호자부터 잡자). 1층에도 가끔 나온다."],
  ["우두머리 3단계","우두머리가 더 단단해졌다. 분노하면 발밑에 붉은 낙인을 찍는다 — 원 밖으로 피하자. 체력이 바닥나면 「필사의 각오」로 기를 모았다가 사방으로 터뜨리고, 더 빨라진다."]]},
 {v:'2026-12-16i',rg:1,t:"은자 · 독 · 발도술",s:[
  ["은자가 귀해졌다","적을 잡거나 방을 정리할 때 받는 은자가 줄었다. 대신 가끔 적이 은자 덩어리를 떨군다(정예는 더 자주). 상점에서 이것저것 다 사기는 어렵다 — 고르고 골라 사자."],
  ["당화린의 독","독 안개가 화면을 가리지 않게 옅게 깔리고, 대신 독 장판이 훨씬 아파졌다. 걸으면서 깔고 적을 끌어들이자."],
  ["발도술","발도술을 들면 어떤 사람의 탄이든 정말 코앞까지만 나간다(멀리 날던 위청랑 별빛도)."]]},
 {v:'2026-12-16h',rg:1,t:"움직이는 그림",s:[
  ["그림이 살아 움직인다","열다섯 사람의 그림이 이제 가만히 있지 않는다. 머리카락과 옷자락이 바람에 흩날리고, 숨을 쉬듯 몸이 살짝 오르내린다. 겉화면 · 객잔의 인물 그림 · 초빙으로 얻었을 때의 카드 · 궁극기 얼굴 컷인 모두, 각성한 모습도 마찬가지다. 매설화에게는 매화 꽃잎이 날린다."],
  ["끄는 법","폰이 뜨거워지거나 느려지면 「놀이 방법」 창의 「움직이는 그림」에서 끌 수 있다. 끄면 예전처럼 멈춘 그림이 나온다."]]},
 {v:'2026-12-16g',rg:1,t:"열다섯 사람 · 새 그림",s:[
  ["전용 무기","열다섯 사람마다 자기만 쓸 수 있는 무기가 생겼다(매화검·칠성검·옥소·금강권갑·금련장·뇌령검·청죽·일점홍검·복마권·천마검·혈영사·천금선·빙백장·녹옥장·기관독갑 — 일러스트에서 든 그 무기). 그 사람이 대표로 나섰을 때만 드물게 나오고, 먹으면 평타 모양이 바뀐다."],
  ["돌파 낮춰 나서기","던전 문에서 한계돌파 단계를 골라 낮춰서 나설 수 있다(각성 없이도). 낮춘 채로 끝까지 깨면 「가장 낮은 돌파로 깬 기록」이 남는다 — 실력 자랑. 궁극기 얼굴 컷인도 크게 바꿨다."],
  ["탄 성질 비급","평타와 무공 탄의 모양을 바꾸는 비급 아홉 가지가 생겼다. 추영결(유도) · 관일결(관통) · 분광화영(맞으면 셋으로 갈라짐) · 회선결(돌아오며 다시 벰) · 태산압정(크고 느리고 셈) · 쌍룡출해(두 발씩) · 벽력탄(맞은 자리 폭발) · 만독흔(지나간 자리에 독 안개) · 발도술(코앞까지만 나가는 대신 아주 셈). 전부 겹친다 — 모아서 나만의 공격을 짜 보자."],
  ["무공 공명","들고 있는 비급 중 무공과 갈래(검·장·암기·음공·신법·기공·빙·뇌·독·혈)가 같은 것 하나마다 그 무공이 세진다 — 피해 +20% · 범위 +10% · 내공 소모 -10%. 셋이 모이면 극성: 탄 한 갈래 더, 고리 한 번 더, 빛줄기 두 줄, 금빛 테두리. 새 비급 다섯 가지(뇌격결·뇌운심법·금강장력·칠살표결·만무귀종)가 생겼고, 무공 그림도 새로 그렸다."],
  ["새 평타 그림","평타도 새로 그린 그림으로 바뀌었다. 매화 송이·별·금빛 장풍·검은 마기·핏빛 초승달·쇠 부채·댓잎·얼음 창·붉은 빛줄기, 번개 줄기·금빛 충격·떨어지는 타구봉·태극 바람·불광 고리·독 안개 웅덩이."],
  ["새 궁극기 연출","열다섯 사람의 궁극기에 새로 그린 큰 이펙트 그림이 붙었다. 얼굴 컷인 뒤로 매화·별빛·태극·만다라·연꽃·낙뢰·회오리·아홉 줄기 빛·충격파·검은 연꽃·핏빛 소용돌이·주사위·눈꽃·금빛 용·독 안개가 화면을 채웠다가 가라앉는다."],
  ["더 세게, 더 화려하게","모두의 피해가 크게 올랐다(기본 공격은 사람마다 따로 맞춰 고르게, 기술·궁극기까지 전부 1.5배). 평타는 사람마다 매화·별빛·검은 불꽃·핏빛 초승달·쇠 부채·댓잎·얼음 창·번개·내려꽂히는 주먹과 봉으로 생김새가 달라졌고, 기술을 쓰면 사람마다 다른 큰 문양이 터진다."],
  ["새로 그린 방","방의 벽과 바닥을 새로 그렸다. 숲은 나무 덤불, 대숲은 대나무, 동굴은 암벽, 전각은 흰 벽과 붉은 기둥처럼 곳마다 벽이 다르고, 방 테두리가 둥글거나 비스듬해졌다. 전은자의 평타는 쇠 부채 두 자루로 바뀌었다."],
  ["풀돌 각성","한계돌파 5단계를 채우면 그 인물이 각성한다. 각성 영상이 나오고, 그 뒤로는 겉화면·객잔·궁극기 컷인의 그림이 각성한 모습으로 바뀐다."],
  ["뒤로 가기 막기","아이폰에서 화면 가장자리를 밀어 창이 나가 버리던 것을 막았다."]]}
];   // 12/16 사용자: "공지 너무 길어, 최근 공지 몇 개 빼고 싹 다 지우자" → 최근 여섯 가지만 남겼다

function newsHtml(){return NEWS.filter(n=>!ROGUE||n.rg).map((n,i)=>`<h1${i?' style="margin-top:14px"':''}>${n.t}</h1>`+n.s.map(x=>`<div class="rg"><b style="color:#f3cf6a">${x[0]}</b><br><span class="sub">${x[1]}</span></div>`).join('')).join('')}
function newsOpen(){let p=$('pNews');if(!p){p=document.createElement('div');p.className='panel';p.id='pNews';p.innerHTML='<div class="box"><div id="newsBox"></div><button class="pri" id="newsX">닫기</button></div>';$('pHelp').parentNode.appendChild(p);p.querySelector('#newsX').addEventListener('click',()=>show(null))}
  $('newsBox').innerHTML=newsHtml();show('pNews');p.scrollTop=0;try{localStorage.setItem('gf_news',NEWS[0].v)}catch(e){}}
let newsOnce=false;
function newsMaybe(){if(newsOnce)return false;newsOnce=true;let seen='';try{seen=localStorage.getItem('gf_news')||''}catch(e){}if(seen===NEWS[0].v||typeof W==='undefined'||!W)return false;
  const old=ROGUE||W.clears||W.pullN||Object.keys(W.own).length>3||W.tower.best>0;if(!old){try{localStorage.setItem('gf_news',NEWS[0].v)}catch(e){}return false}newsOpen();return true}
/* 진동: 치명타·피격·우두머리 격파·궁극기. 안드로이드 브라우저만 된다(아이폰은 브라우저가 막는다). 도움말 창에서 끈다(gf_vib) */
let vibMode='on',vibLast=0;try{if(localStorage.getItem('gf_vib')==='off')vibMode='off'}catch(e){}
function buzz(p,gap){if(vibMode!=='on'||!navigator.vibrate)return;const t=Date.now();if(t-vibLast<(gap||0))return;vibLast=t;try{navigator.vibrate(p)}catch(e){}}
function vibEvent(e){const k=e.k;if(k==='hit'){if(e.crit&&!e.small)buzz(12,90)}else if(k==='phit')buzz(35,120);else if(k==='die'){if(e.boss)buzz([50,40,120])}else if(k==='cutin'||k==='joint')buzz(45);else if(k==='over')buzz([80,60,80])}
function setVib(k){vibMode=k==='off'?'off':'on';try{localStorage.setItem('gf_vib',vibMode)}catch(e){}for(const b of document.querySelectorAll('#vibBox button'))b.classList.toggle('pri',b.dataset.k===vibMode);if(vibMode==='on')buzz(30)}
{const s0=sfxEvent;sfxEvent=function(e){s0(e);vibEvent(e)}}
window.addEventListener('load',()=>{const g=$('go');if(g)g.addEventListener('click',()=>setTimeout(newsMaybe,400));const h=$('hNews');if(h)h.addEventListener('click',newsOpen);for(const b of document.querySelectorAll('#vibBox button'))b.addEventListener('click',()=>setVib(b.dataset.k));for(const b of document.querySelectorAll('#vibBox button'))b.classList.toggle('pri',b.dataset.k===vibMode)});
