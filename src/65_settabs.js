/* ───────── 설정창 탭 (12/19) ─────────
   사용자: "설정창을 나누자 탭을 소리탭 뭐시기 탭 이렇게" · "설정창이 밑으로 너무 기니까 탭 나눠"
   소리(음량·진동) · 조작(자동 공격·조준·자판) · 화면(화면 크기·궁극기 연출·이펙트·빛·움직이는 그림) · 도움말(놀이 방법·인물·연계) · 기타(새 소식·로그인·기록 지우기).
   마지막으로 본 탭을 기억한다(gf_settab). 첫 화면의 「놀이 방법」은 도움말 탭으로 연다 */
(function(){const st=document.createElement('style');st.textContent=`
#setTabs{display:flex;gap:4px;position:sticky;top:-1px;z-index:2;background:#151a22;padding:6px 0 8px;margin:-4px 0 4px}
#setTabs button{flex:1;margin:0;padding:8px 2px;font-size:13px;border-radius:6px;opacity:.6}
#setTabs button.on{opacity:1;background:#3a4a66;border-color:#8fb0e0;color:#fff}
#pHelp .stab{display:none}#pHelp .stab.on{display:block}#pHelp .stab>h1:first-child{margin-top:4px}#pHelp .stab h1{margin-top:14px}
#pHelp .setEtc button{display:block;width:100%;margin:8px 0}#pHelp>.box{min-height:min(78vh,640px)}`;document.head.appendChild(st)})();
function setTab(k){const box=document.getElementById('setTabs');if(!box)return;if(!document.querySelector('#pHelp .stab[data-t="'+k+'"]'))k='snd';
  for(const b of box.querySelectorAll('button'))b.classList.toggle('on',b.dataset.t===k);for(const s of document.querySelectorAll('#pHelp .stab'))s.classList.toggle('on',s.dataset.t===k);
  try{localStorage.setItem('gf_settab',k)}catch(e){}const p=document.getElementById('pHelp');if(p)p.scrollTop=0}
{const box=document.getElementById('setTabs');if(box){for(const b of box.querySelectorAll('button'))b.addEventListener('click',()=>setTab(b.dataset.t));
  let k='snd';try{k=localStorage.getItem('gf_settab')||'snd'}catch(e){}setTab(k);
  const bh=document.getElementById('bHelp');if(bh)bh.addEventListener('click',()=>{let k='snd';try{k=localStorage.getItem('gf_settab')||'snd'}catch(e){}if(k==='help')k='snd';setTab(k)});
  const hw=document.getElementById('how');if(hw)hw.addEventListener('click',()=>{setTab('help');const g=document.getElementById('guide');if(g)g.open=true})}}

/* ───────── 대화는 화면 아무 곳이나 눌러 넘긴다 (12/19) ─────────
   사용자: "보스방 들어가면 대화를 하는데 위에 말을 눌러야 되는 게 불편해, 화면만 눌러도 가능하게" — 대화(talkQ) 중에는 어디를 눌러도 talkNext.
   열린 창(.panel.on)이 있으면 그 창을 쓰게 둔다. 손가락 하나로 두 번 넘어가지 않게 0.15초 간격 */
{let last=0;document.addEventListener('pointerdown',ev=>{if(typeof talkQ==='undefined'||!talkQ)return;if(document.querySelector('.panel.on'))return;const now=performance.now();ev.preventDefault();ev.stopPropagation();if(now-last<150)return;last=now;talkNext()},true);
  const h=document.getElementById('talkH');if(h){const o=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');Object.defineProperty(h,'textContent',{set(v){o.set.call(this,v==='누르면 넘어간다'?'화면을 누르면 넘어간다':v)},get(){return o.get.call(this)}})}}
