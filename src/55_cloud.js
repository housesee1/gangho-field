/* ───────── 아이디 로그인과 서버 저장 (Firebase) ─────────
   사용자 결정(2026-12-03): 강호외전의 Firebase 프로젝트(gangho-oejeon)를 같이 쓴다 — 강호외전에서 만든 아이디·비밀번호 그대로 로그인된다.
   저장은 강호외전(saves/<uid>)과 다른 칸 field/<uid> 문서 하나. 강호외전 기록은 건드리지 않는다. 방식은 강호외전 79o_cloud.js를 따랐다(SDK 없이 REST만).
   · data = 기기 저장과 같은 JSON 글자 · t = 저장한 때 · id · n(동료 수) · lv(최고 레벨)는 고르는 화면에 보일 것
   · 기기에 저장될 때 서버에도 올린다(1분에 한 번까지). 화면을 떠날 때도 올린다. 로그인하지 않으면 기기에만 남는다
   · 이메일을 받지 않으므로 비밀번호를 잊으면 되찾을 수 없다
   Firestore 규칙에 field/{uid} 칸을 더해야 한다(HANDOVER.md). 이 작업 공간에서는 Firebase에 접속할 수 없어 가짜 서버로만 시험했다(t_cloud.py). */
const FB={apiKey:'AIzaSyDJ6huzlbkIIhXuAW6CZDG2QqYFTCpBy7I',projectId:'gangho-oejeon'},AUTHKEY='gf_auth',IDDOM='@id.gangho-oejeon.firebaseapp.com';
const FBAUTH='https://identitytoolkit.googleapis.com/v1/accounts:',FBTOK='https://securetoken.googleapis.com/v1/token',FBDOC=`https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents/field/`;
function cloudAuth(){try{return JSON.parse(localStorage.getItem(AUTHKEY))||null}catch(e){return null}}
function cloudSet(a){try{if(a)localStorage.setItem(AUTHKEY,JSON.stringify(a));else localStorage.removeItem(AUTHKEY)}catch(e){}}
const CLERR={EMAIL_EXISTS:'이미 있는 아이디다. 내 아이디라면 「로그인」을 누르자 (강호외전에서 만든 아이디도 여기서 쓴다)',INVALID_LOGIN_CREDENTIALS:'아이디나 비밀번호가 맞지 않는다',EMAIL_NOT_FOUND:'없는 아이디다. 「새 아이디 만들기」를 누르자',INVALID_PASSWORD:'비밀번호가 맞지 않는다',
  WEAK_PASSWORD:'비밀번호는 여섯 글자 이상이어야 한다',TOO_MANY_ATTEMPTS_TRY_LATER:'너무 여러 번 틀렸다. 잠시 뒤에 다시 해 보자',OPERATION_NOT_ALLOWED:'서버에서 아이디 로그인이 꺼져 있다',USER_DISABLED:'막힌 아이디다',NET:'서버에 닿지 못했다. 인터넷을 확인하고 다시 해 보자',
  PERMISSION_DENIED:'서버가 받지 않는다 (Firestore 규칙에 이 칸이 아직 없다)',NOT_FOUND:'서버에 저장소가 없다'};
const clMsg=e=>{const c=String(e&&e.message||e).split(' ')[0];return CLERR[c]||('서버에서 문제가 생겼다 ('+c+')')};
async function fbFetch(url,opt){let r;try{r=await fetch(url,opt)}catch(e){throw new Error('NET')}let j=null;try{j=await r.json()}catch(e){}
  if(!r.ok){const er=j&&j.error||{},m=String(er.message||'');throw new Error(/^[A-Z][A-Z_0-9]+(\s|$)/.test(m)?m:String(er.status||r.status))}return j}
async function cloudSign(make,id,pw){const j=await fbFetch(FBAUTH+(make?'signUp':'signInWithPassword')+'?key='+FB.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:id.toLowerCase()+IDDOM,password:pw,returnSecureToken:true})});
  const a={id,uid:j.localId,rt:j.refreshToken,tok:j.idToken,exp:Date.now()+(+j.expiresIn||3600)*1000-60000,sync:0};cloudSet(a);return a}
async function cloudToken(){const a=cloudAuth();if(!a)throw new Error('NOAUTH');if(a.tok&&Date.now()<a.exp)return a.tok;
  const j=await fbFetch(FBTOK+'?key='+FB.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(a.rt)});
  a.tok=j.id_token;a.rt=j.refresh_token||a.rt;a.exp=Date.now()+(+j.expires_in||3600)*1000-60000;cloudSet(a);return a.tok}
async function cloudGet(){const a=cloudAuth(),tok=await cloudToken();let j;try{j=await fbFetch(FBDOC+a.uid,{headers:{Authorization:'Bearer '+tok}})}catch(e){if(/^(NOT_FOUND|404)/.test(e.message))return null;throw e}
  const f=j&&j.fields||{};if(ROGUE){if(!f.rg)return null;const o=JSON.parse(f.rg.stringValue);if(!o||o.rv!==RG_RV)return null;const s=svInfo(o);return{data:f.rg.stringValue,t:+(f.rgt&&f.rgt.integerValue)||0,n:s.n,lv:s.lv}}if(!f.data)return null;return{data:f.data.stringValue,t:+(f.t&&f.t.integerValue)||0,n:+(f.n&&f.n.integerValue)||0,lv:+(f.lv&&f.lv.integerValue)||0}}
async function cloudPut(str,info){const a=cloudAuth(),tok=await cloudToken(),t=Date.now();
  // 로그라이크 시험판: 같은 문서(field/<uid>)의 다른 칸(rg·rgt)에만 쓴다 — updateMask 로 그 칸만 바꾸므로 기존 게임의 기록(data)은 그대로 남는다. (기존 게임이 저장하면 문서를 통째로 바꾸므로 rg 칸은 사라진다 → 시험판이 다음에 저장할 때 다시 올린다)
  if(ROGUE){await fbFetch(FBDOC+a.uid,{method:'PATCH',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({fields:{rg:{stringValue:str},rgt:{integerValue:String(t)},id:{stringValue:a.id}}})});   // 문서를 통째로 바꾼다 → 옛 게임의 기록(data 칸)은 이때 지워진다(사용자 12/8: 아이디·로그인만 빼고 다 지워도 된다). 옛 게임이 쓰던 방식 그대로라 서버 규칙도 그대로 통한다
    if(!a.rk0){try{await fbFetch(FBRANK+a.uid,{method:'DELETE',headers:{Authorization:'Bearer '+tok}})}catch(e){}const c=cloudAuth();if(c){c.rk0=1;cloudSet(c)}}   // 옛 순위표 기록도 한 번 지워 본다(규칙이 막으면 그냥 둔다)
const b=cloudAuth();if(b){b.rsync=t;cloudSet(b)}return t}
  await fbFetch(FBDOC+a.uid,{method:'PATCH',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({fields:{data:{stringValue:str},t:{integerValue:String(t)},n:{integerValue:String(info.n)},lv:{integerValue:String(info.lv)},id:{stringValue:a.id}}})});
  const b=cloudAuth();if(b){b.sync=t;cloudSet(b)}return t}
const FBRANK=FBDOC.replace('/field/','/rank/');let rankSent='';
/* 순위표: rank/<uid> 문서에 아이디·역대 최고 층·이번 주 최고 층·경지(rm)·합동 토벌 주간 점수(rd, 주 rdk)·지난주 기록(주 pwk, 층 pwbest, 토벌 prd)을 적는다. 지난주 순위는 이 지난주 기록으로 매긴다(새 주에 아직 안 들어온 사람은 wk·rdk 가 지난주 그대로라 그 값을 쓴다)(본인만 쓴다, 로그인한 사람은 모두 읽는다) */
async function rankPut(){const a=cloudAuth();if(!a||!W||ROGUE)return;const wk=W.tower.wk.k===W.week.k?W.tower.wk.best:0,rd=raidScore(W),lw=prevWeek(W.week.k),pw=towerPrev(W),prd=raidPrev(W),sig=[W.tower.best,W.week.k,wk,W.realm|0,rd,pw,prd].join();if(sig===rankSent||(!W.tower.best&&!wk&&!rd&&!pw&&!prd))return;const tok=await cloudToken();
  await fbFetch(FBRANK+a.uid,{method:'PATCH',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({fields:{id:{stringValue:a.id},best:{integerValue:String(W.tower.best)},wk:{stringValue:W.week.k},wbest:{integerValue:String(wk)},rm:{integerValue:String(W.realm|0)},rd:{integerValue:String(rd)},rdk:{stringValue:W.week.k},pwk:{stringValue:lw},pwbest:{integerValue:String(pw)},prd:{integerValue:String(prd)},t:{integerValue:String(Date.now())}}})});rankSent=sig}
async function rankList(){const tok=await cloudToken(),j=await fbFetch(FBRANK.slice(0,-1)+'?pageSize=300',{headers:{Authorization:'Bearer '+tok}});
  return(j.documents||[]).map(d=>{const f=d.fields||{};return{uid:d.name.split('/').pop(),id:f.id&&f.id.stringValue||'?',best:+(f.best&&f.best.integerValue)||0,wk:f.wk&&f.wk.stringValue||'',wbest:+(f.wbest&&f.wbest.integerValue)||0,rm:Math.min(8,+(f.rm&&f.rm.integerValue)||0),rd:+(f.rd&&f.rd.integerValue)||0,rdk:f.rdk&&f.rdk.stringValue||'',pwk:f.pwk&&f.pwk.stringValue||'',pwbest:+(f.pwbest&&f.pwbest.integerValue)||0,prd:+(f.prd&&f.prd.integerValue)||0,t:+(f.t&&f.t.integerValue)||0}})}
const svInfo=o=>{const ids=Object.keys(o&&o.own||{});return{n:ids.length,lv:Math.max(1,...ids.map(id=>o.own[id].lv||1))}};
const clWhen=t=>{if(!t)return'';const d=new Date(t),p=n=>String(n).padStart(2,'0');return`${d.getMonth()+1}월 ${d.getDate()}일 ${p(d.getHours())}:${p(d.getMinutes())}`};
/* 서버에 올리기. 실패해도 기기 기록은 그대로다 */
let clBusy=false,clWarned=0,clLast=0,clTimer=null,clHold=false;
async function cloudPush(quiet){if(!cloudAuth()||clBusy||clHold||!W)return false;clBusy=true;
  try{const o=saveObj();await cloudPut(JSON.stringify(o),svInfo(o));clLast=Date.now();try{await rankPut()}catch(e){}clWarned=0;if(!quiet)toast('서버에 저장했다',1.8);return true}
  catch(e){if(!clWarned++||!quiet)toast('서버에 저장하지 못했다 — 기기에는 저장되어 있다 ('+clMsg(e)+')',4);return false}finally{clBusy=false}}
/* 기기에 저장될 때마다 불린다: 1분에 한 번까지만 서버에 올린다 */
function cloudTouch(){if(!cloudAuth()||clTimer||clHold)return;clTimer=setTimeout(()=>{clTimer=null;cloudPush(true)},Math.max(4000,60000-(Date.now()-clLast)))}
/* 서버 기록을 이 기기에 덮어쓰고 다시 연다 */
function cloudLoad(rem){clHold=true;try{const o=JSON.parse(rem.data);if(ROGUE){if(!o||o.rv!==RG_RV)throw 0;localStorage.setItem(RG_SAVE,rem.data);const a=cloudAuth();if(a){a.rsync=rem.t;cloudSet(a)}noSave=true;location.reload();return true}if(!o||o.v!==2)throw 0;localStorage.setItem(SAVE,rem.data);const a=cloudAuth();if(a){a.sync=rem.t;cloudSet(a)}noSave=true;localStorage.setItem(SAVE,rem.data);location.reload();return true}catch(e){clHold=false;toast('서버의 기록을 읽지 못했다',3);return false}}
function clBox(h){$('cloudBox').innerHTML=h;show('pCloud')}
const clBack=()=>{if(clFromTitle)show('pIntro');else show(null);cloudBtn()};let clFromTitle=true;
/* 로그인 뒤: 서버 기록과 기기 기록을 맞춘다 */
async function cloudSync(){let rem;try{rem=await cloudGet()}catch(e){toast(clMsg(e),4);clBack();return}const a=cloudAuth(),loc=saveObj(),li=svInfo(loc),fresh=li.n<=3&&li.lv<=1&&!loc.pullN&&!loc.clears&&!(loc.tower&&loc.tower.best)&&!(loc.rgm&&loc.rgm.runs);   // 막 시작한 빈 기록이면 묻지 않고 서버 것을 받는다
  if(!rem){await cloudPush(true);toast(`${a.id}(으)로 로그인했다 · 이 기기의 기록을 서버에 올렸다`,3);clBack();return}
  if(fresh){cloudLoad(rem);return}
  clBox(`<p>서버에도, 이 기기에도 기록이 있다. <b style="color:#ff8a7a">고르지 않은 쪽은 덮어쓴다.</b></p>
    <button class="pri" id="clS">서버의 기록으로<small>동료 ${rem.n}명 · 최고 Lv.${rem.lv} · ${clWhen(rem.t)}에 저장</small></button><button id="clD">이 기기의 기록으로<small>동료 ${li.n}명 · 최고 Lv.${li.lv}</small></button>`);
  $('clS').onclick=()=>cloudLoad(rem);$('clD').onclick=async()=>{await cloudPush(true);toast('이 기기의 기록을 서버에 올렸다',3);clBack()}}
function openLogin(){clBox(`<p class="sub">아이디로 로그인하면 기록이 서버에도 저장된다. 다른 기기에서 같은 아이디로 들어오면 이어 할 수 있다.<br><b>강호외전에서 만든 아이디가 있으면 그대로 쓴다.</b> (기록은 게임마다 따로다)<br><b style="color:#ff8a7a">이메일을 받지 않으므로 비밀번호를 잊으면 되찾을 수 없다.</b> 다른 곳에서 쓰는 비밀번호는 쓰지 말자.</p>
    <input id="clId" class="cin" placeholder="아이디 (영문·숫자 3~16자)" autocapitalize="off" autocomplete="username" maxlength="16"><input id="clPw" class="cin" type="password" placeholder="비밀번호 (6자 이상)" autocomplete="current-password" maxlength="40">
    <p class="sub" id="clMsgP"></p><button class="pri" id="clIn">로그인</button><button id="clNew">새 아이디 만들기</button><button id="clX">돌아간다</button>`);
  const msg=t=>{$('clMsgP').innerHTML=`<b style="color:#ff8a7a">${t}</b>`};$('clX').onclick=clBack;
  const go=async make=>{const id=$('clId').value.trim(),pw=$('clPw').value;if(!/^[A-Za-z0-9_]{3,16}$/.test(id))return msg('아이디는 영문·숫자·밑줄로 3~16자');if(pw.length<6)return msg('비밀번호는 여섯 글자 이상');
    $('clMsgP').textContent=make?'만드는 중…':'들어가는 중…';try{await cloudSign(make,id,pw)}catch(er){return msg(clMsg(er))}await cloudSync()};
  $('clIn').onclick=()=>go(false);$('clNew').onclick=()=>go(true)}
function openAccount(){const a=cloudAuth();clBox(`<p><b>${a.id}</b> <span class="sub">로그인 중. 기록이 서버에도 저장된다.${a.sync?'<br>마지막으로 서버에 저장한 때: '+clWhen(a.sync):''}</span></p>
    <button class="pri" id="clUp">지금 기록을 서버에 올린다</button><button id="clDown">서버의 기록을 불러온다<small>이 기기의 기록을 덮어쓴다</small></button><button id="clOut">로그아웃<small>기기의 기록은 남는다</small></button><button id="clX">돌아간다</button>`);
  $('clX').onclick=clBack;$('clUp').onclick=async()=>{saveNow();await cloudPush(false);clBack()};
  $('clDown').onclick=async()=>{let rem;try{rem=await cloudGet()}catch(er){toast(clMsg(er),4);return}if(!rem){toast('서버에 아직 기록이 없다',3);return}cloudLoad(rem)};
  $('clOut').onclick=()=>{cloudSet(null);toast('로그아웃했다',2);clBack()}}
function cloudBtn(){const a=cloudAuth();for(const id of ['tLogin','hLogin']){const b=$(id);if(b)b.innerHTML=a?`${a.id}<small>로그인 중 · 서버에 저장</small>`:'로그인<small>아이디로 기록을 서버에 저장 · 다른 기기에서 이어 하기</small>'}}
/* 처음 열 때: 로그인 중이면 서버에 더 새 기록이 있는지 한 번 본다 */
function cloudBoot(){cloudBtn();$('tLogin').onclick=()=>{clFromTitle=true;cloudAuth()?openAccount():openLogin()};$('hLogin').onclick=()=>{clFromTitle=false;cloudAuth()?openAccount():openLogin()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&cloudAuth()&&W){saveNow();cloudPush(true)}});
  const a=cloudAuth();if(!a)return;cloudGet().then(rem=>{if(!rem||rem.t<=((ROGUE?a.rsync:a.sync)||0)+5000)return;const li=svInfo(saveObj());
    clBox(`<p>다른 기기에서 <b>${clWhen(rem.t)}</b>에 저장한 더 새 기록이 서버에 있다. <span class="sub">(동료 ${rem.n}명 · 최고 Lv.${rem.lv})</span><br><span class="sub">이 기기의 기록: 동료 ${li.n}명 · 최고 Lv.${li.lv}</span></p>
      <button class="pri" id="clY">서버의 기록을 불러온다</button><button id="clN">이 기기의 기록으로 계속한다<small>다음에 저장할 때 서버 기록을 덮어쓴다</small></button>`);
    $('clY').onclick=()=>cloudLoad(rem);$('clN').onclick=()=>{const b=cloudAuth();b[ROGUE?'rsync':'sync']=rem.t;cloudSet(b);show('pIntro')}}).catch(()=>{})}

{const b0=boot;boot=async function(){await b0();cloudBoot();sndBoot();if(ROGUE)rgBoot()}}
boot();
