/* ───────── 새 소식 창 · 진동 ─────────
   NEWS 맨 위가 가장 새 소식이다. 패치할 때마다 맨 위에 한 묶음을 더한다(v 는 날짜+차수, 겹치지 않게).
   「이어서 한다」로 들어올 때 아직 못 본 소식이 있으면 한 번 띄운다. 처음 시작하는 사람에게는 띄우지 않는다. 도움말 창에서 다시 볼 수 있다. */
const NEWS=[
 {v:'2026-12-05c',t:'인연 30쌍 · 이야기 65편',s:[
  ['새 얼굴들의 인연이 늘었다','3기 열다섯 명이 저마다 인연 6~7개를 갖게 되었다(전에는 4개). 처음 서른 명과 15쌍, 지난 신규와 8쌍, 새 얼굴끼리 7쌍.'],
  ['처음 서른 명의 이야기','매설화와 흑련의 「숙적」처럼 처음부터 있던 인연 35쌍에도 이야기가 생겼다. 이제 모든 인연(178쌍)에 이야기가 있다. 처음 보면 초빙패 2장.']]},
 {v:'2026-12-05b',t:'인연 이야기 이어 보기',s:[
  ['이야기를 보고 나면 보던 자리로','인연 이야기가 끝나면 편성 창의 보던 인물·보던 자리로 바로 돌아온다. 이야기를 하나 볼 때마다 창을 다시 열 필요가 없다.']]},
 {v:'2026-12-05a',t:'신규 ★5 15명 (3기)',s:[
  ['문파마다 한 명씩, 새 ★5 열다섯','화산 서도화 · 종남 위청랑 · 무당 유소요 · 소림 방소홍 · 아미 묘음 · 곤륜 비연 · 청성 소담 · 점창 단채운 · 공동 곽단 · 천마신교 묵란 · 혈교 홍라 · 사도련 전은자 · 북해빙궁 동아 · 개방 추령 · 사천당가 당수아. 이제 문파마다 ★5가 세 명이다. 저마다 싸우는 장치가 다르다 — 간발 반격, 한 적만 쫓기, 깨지면 터지는 강기, 세 번 잇는 발차기, 팀 전원 강화, 달릴수록 세지는 기술, 끝없는 평타, 멀수록 센 검, 상태 받아먹기, 그림자, 적 묶기, 주사위, 한기, 끌어모으기, 침 거두기.'],
  ['픽업 초빙이 3기로 바뀌었다','픽업 초빙에서 ★5가 나오면 80%가 이번 열다섯 명 가운데 하나다. 지난 신규 15명(2기)은 이제 기존 초빙과 선택권으로 얻는다. 초빙 창의 픽업 탭에서 인물을 누르면 시험장에서 먼저 써 볼 수 있다(처음 깨면 초빙패).'],
  ['인연 67쌍 · 이야기 67편','새 열다섯 명은 같은 문파 선배 둘, 다른 문파 한 명, 새 얼굴끼리 한 명 이상과 인연이 있다. 같은 문파 ★5 셋을 함께 편성하면 세 사람 합격이 된다. 지난 신규 15명과 처음 서른 명 사이에도 다른 문파 인연 14쌍이 새로 생겼다. 인연 이야기를 처음 보면 초빙패 2장.']]},
 {v:'2026-12-04f',t:'새 인연 14쌍',s:[
  ['신규 ★5의 인연이 늘었다','신규 ★5 15명이 저마다 인연 5개 이상을 갖게 되었다(전에는 3~4개). 육추영–뇌소 「별과 벼락」을 비롯해 14쌍. 인연이 있는 두 사람을 함께 편성하면 피해 +15%와 합동기가 생기고, 인연 이야기를 처음 보면 초빙패 2장을 받는다.']]},
 {v:'2026-12-04e',t:'비무대회',s:[
  ['비무대회가 열린다','지도 창 「비무대회 열기」. 가진 인물 4·8·16·32명을 골라 토너먼트를 연다. 두 사람은 피하지 않고 평타를 주고받으며 기술과 궁극기를 되는 대로 쓴다. 지금 육성 상태(레벨·돌파·무기·수련) 그대로 싸우고, 나는 지켜본다(빠르게·건너뛰기 됨). 인연이 있는 두 사람이 만나면 특별한 맞대결로 알려 준다. 보상도 횟수 제한도 없다.'],
  ['전적·칭호·명예의 전당','인물마다 승패·연승·상대 전적이 쌓이고, 전적에 따라 호적수·천적·설욕의 대상 같은 비무 관계가 생긴다. 우승과 기록에 따라 칭호를 얻는다(편성 창의 인물 정보에서 확인·대표 칭호 고르기). 「명예의 전당」에서 순위와 지난 대회 대진표를 본다.'],
  ['비무대 새 단장','관전 화면이 싸움터와 같은 도트와 기술·궁극기 이펙트로 바뀌었다. 달려들고 밀려나고, 마지막 일격은 느리게 보인다. 경기 전에 이길 쪽을 찍어 두면 적중 기록이 남는다(걸리는 것은 없다). 1대1에서 지나치게 약하거나 강하던 인물의 세기를 고르게 맞췄다.'],
  ['비무의 종류','일반(육성 그대로) · 공정(육성을 지우고 타고난 능력만) · 신예(별 등급 이하만) · 문파(한 문파끼리 또는 문파 대표끼리). 지난 우승자 시드 배정도 고를 수 있다.']]},
 {v:'2026-12-04b',t:'12월 4일 소식 (둘째)',s:[
  ['순위 보상은 다음 주에','무극천·합동 토벌 순위 보상은 이제 주가 끝나 순위가 굳은 뒤, 다음 주에 「지난주 순위」로 받는다. 주말에 먼저 받아 두는 방식은 없어졌다.'],
  ['편성 저장','편성 창에 저장 칸 셋. 「지금 편성 저장」으로 담고, 칸을 눌러 불러온다.'],
  ['수련 한꺼번에','인물 정보의 수련에 「한꺼번에 올리기」. 가진 깨달음이 닿는 데까지 낮은 단계부터 고르게 올린다.'],
  ['도감','★5 전체 인원이 30명으로 바르게 보인다.']]},
 {v:'2026-12-04',t:'12월 4일 소식',s:[
  ['합동 토벌','지도 창에서 도전. 2분 동안 우두머리에게 넣은 피해로 친구들과 겨룬다. 하루 3번, 그날 최고점만 더한다. 보상과 순위는 기록 창 「순위」.'],
  ['경지','기록 창 「경지」. 무극천·던전·신병·문파 숙련을 고루 채우면 삼류부터 현경까지 오른다. 오를 때마다 초빙패와 모든 인물 최종 피해 +5%.'],
  ['무극천','51층부터 적 체력이 더 붙고 제한 시간이 생겼다(50층까지는 그대로). 시작 층을 5층 단위로 고를 수 있다. 「역대 순위」는 순위 탭 아래.'],
  ['우두머리의 새 공격','우두머리마다 바닥에 붉게 예고되는 공격이 하나씩 생겼다(낙석·십자 참격·따라오는 폭발). 체력이 절반 아래로 떨어지면 쓰고, 무극천 31층부터와 합동 토벌에서는 처음부터 쓴다. 붉은 자리가 다 차기 전에 벗어난다.'],
  ['픽업 초빙','픽업에서 ★5가 나오면 80%가 신규 인물이다.'],
  ['화면','지방마다 다른 빛과 날씨, 던전 안의 어둠과 등불, 새 창 모양. 느리면 도움말 창 「빛과 분위기」에서 끈다.'],
  ['그 밖에','신규 ★5 15명의 게임 속 모습을 일러스트에 맞게 손봤다. 홈 화면에 추가하면 앱처럼 전체 화면으로 열린다. 진동(안드로이드).']]}];
function newsHtml(){return NEWS.map((n,i)=>`<h1${i?' style="margin-top:14px"':''}>${n.t}</h1>`+n.s.map(x=>`<div class="rg"><b style="color:#f3cf6a">${x[0]}</b><br><span class="sub">${x[1]}</span></div>`).join('')).join('')}
function newsOpen(){let p=$('pNews');if(!p){p=document.createElement('div');p.className='panel';p.id='pNews';p.innerHTML='<div class="box"><div id="newsBox"></div><button class="pri" id="newsX">닫기</button></div>';$('pHelp').parentNode.appendChild(p);p.querySelector('#newsX').addEventListener('click',()=>show(null))}
  $('newsBox').innerHTML=newsHtml();show('pNews');p.scrollTop=0;try{localStorage.setItem('gf_news',NEWS[0].v)}catch(e){}}
function newsMaybe(){let seen='';try{seen=localStorage.getItem('gf_news')||''}catch(e){}if(seen===NEWS[0].v||typeof W==='undefined'||!W)return false;
  const old=W.clears||W.pullN||Object.keys(W.own).length>3||W.tower.best>0;if(!old){try{localStorage.setItem('gf_news',NEWS[0].v)}catch(e){}return false}newsOpen();return true}
/* 진동: 치명타·피격·우두머리 격파·궁극기. 안드로이드 브라우저만 된다(아이폰은 브라우저가 막는다). 도움말 창에서 끈다(gf_vib) */
let vibMode='on',vibLast=0;try{if(localStorage.getItem('gf_vib')==='off')vibMode='off'}catch(e){}
function buzz(p,gap){if(vibMode!=='on'||!navigator.vibrate)return;const t=Date.now();if(t-vibLast<(gap||0))return;vibLast=t;try{navigator.vibrate(p)}catch(e){}}
function vibEvent(e){const k=e.k;if(k==='hit'){if(e.crit&&!e.small)buzz(12,90)}else if(k==='phit')buzz(35,120);else if(k==='die'){if(e.boss)buzz([50,40,120])}else if(k==='cutin'||k==='joint')buzz(45);else if(k==='over')buzz([80,60,80])}
function setVib(k){vibMode=k==='off'?'off':'on';try{localStorage.setItem('gf_vib',vibMode)}catch(e){}for(const b of document.querySelectorAll('#vibBox button'))b.classList.toggle('pri',b.dataset.k===vibMode);if(vibMode==='on')buzz(30)}
{const s0=sfxEvent;sfxEvent=function(e){s0(e);vibEvent(e)}}
window.addEventListener('load',()=>{const g=$('go');if(g)g.addEventListener('click',()=>setTimeout(newsMaybe,400));const h=$('hNews');if(h)h.addEventListener('click',newsOpen);for(const b of document.querySelectorAll('#vibBox button'))b.addEventListener('click',()=>setVib(b.dataset.k));for(const b of document.querySelectorAll('#vibBox button'))b.classList.toggle('pri',b.dataset.k===vibMode)});
