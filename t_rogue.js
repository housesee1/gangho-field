// 로그라이크 시험판: 봇으로 여러 인물이 한 판씩. 오류 없이 끝나는지, 층 구성·보상·되돌리기가 맞는지
const {A,run}=require('./bot.js');let bad=0;const ok=(c,s)=>{if(!c){bad++;console.log('  ✗ '+s)}};
const quick=process.argv[2]==='quick',ids=quick?['hua3','tang3','maeseolhwa','dangsua']:A.CHAR_IDS.filter((id,i)=>i%4===0);
// 층 구성: 씨앗 200개
{const {W}=run(3,{rogue:'hua3',own:['hua3'],mins:.01});for(let s=1;s<=200;s++){const R=W.run;R.rng=require('./bot.js').A.rgFloor?R.rng:R.rng;R.floor=1+s%3;const rooms=A.rgFloor(W),t=k=>rooms.filter(r=>r.type===k).length;
  ok(rooms.length===10&&t('start')===1&&t('boss')===1&&t('shop')===1&&t('rest')===1&&t('chest')===1&&t('fight')===5,'방 종류 수 (씨앗 '+s+')');
  ok(Object.keys(rooms.find(r=>r.type==='boss').nb).length===1,'우두머리 방은 막다른 곳');
  const seen=new Set([0]),q=[0];while(q.length){const i=q.shift();for(const d in rooms[i].nb){const j=rooms[i].nb[d];if(!seen.has(j)){seen.add(j);q.push(j)}}}ok(seen.size===10,'모든 방이 이어져 있다');
  for(const r of rooms)for(const d in r.nb)ok(rooms[r.nb[d]].nb[{n:'s',s:'n',e:'w',w:'e'}[d]]===r.i,'문이 양쪽으로 통한다')}}
let win=0,n=0;for(const id of ids){const r=run(11+n*7,{rogue:id,own:[id,'hua3','emei3'],mins:16});n++;const W=r.W;let L=W.rgLast;if(!L&&W.run)L=A.rgEnd(W,false);
  ok(!!L,id+': 판이 끝난다');if(!L)continue;if(L.win)win++;ok(L.tix>0&&L.ins>=0,id+': 보상');ok(!W.run&&W.own[id]&&W.own[id].lv===1&&!W.own[id].rg,id+': 판이 끝나면 가진 사람이 그대로 돌아온다');
  console.log('  '+A.CHARS[id].n.padEnd(5,'　'),L.win?'깸':L.floor+'층에서 쓰러짐','·',L.time+'초','· 방',L.rooms,'· 초빙패',L.tix,'· 일행',L.ids.length)}
console.log('끝까지 깬 판 '+win+'/'+n);ok(win>0,'봇이 한 번은 끝까지 간다');
console.log(bad?'로그라이크 시험 실패 '+bad:'로그라이크 시험 모두 통과');process.exit(bad?1:0);
