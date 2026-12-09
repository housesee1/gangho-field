/* ───────── 데이터: 계열·인물·적·지도 ─────────
   인물 이름·기술·수치는 Claude가 지은 시험용. 그림은 강호외전 도트(걷는 그림). */
/* 계열·인물·무기는 15_chars.js */

/* 적. fw·fh 그림 한 칸(논리 크기), pats 공격 모양 (30_world의 doPat 참고) */
const ENEMY={
  wolf:{xp:12,n:'늑대',art:'ch_wolf',hp:240,atk:36,def:5,spd:74,r:6,sight:78,range:44,
    pats:[{k:'dash',w:.45,len:84,wid:12,spd:330,mul:1,rec:.55,cd:1.3}]},
  boar:{xp:22,n:'멧돼지',art:'ch_boar',hp:560,atk:52,def:25,spd:46,r:8,sight:80,range:80,armor:1,
    pats:[{k:'dash',w:.8,len:150,wid:16,spd:250,mul:1.3,rec:1.1,cd:1.6}]},
  snake:{xp:10,n:'독사',art:'ch_snake',hp:170,atk:28,def:0,spd:34,r:5,sight:95,range:80,keep:50,
    pats:[{k:'shot',w:.5,n:3,fan:.32,spd:72,mul:.8,rec:.5,cd:1.9,col:'#8fe36a'}]},
  thug:{xp:18,n:'산적',art:'ch_thug',elem:'demon',hp:400,atk:46,def:15,spd:52,r:6,sight:85,range:24,
    pats:[{k:'arc',w:.5,r:30,a:2.0,mul:1,rec:.5,cd:1.2,near:34},{k:'shot',w:.45,n:1,fan:0,spd:118,mul:.8,rec:.4,cd:1.6,col:'#e0b070',far:40}]},
  archer:{xp:16,n:'산적 궁수',art:'ch_thug2',elem:'demon',hp:290,atk:44,def:8,spd:46,r:6,sight:110,range:92,keep:60,
    pats:[{k:'shot',w:.55,n:1,fan:0,spd:175,mul:1,rec:.4,cd:1.5,col:'#f0e0a0',line:1},{k:'shot',w:.7,n:3,fan:.24,spd:150,mul:.8,rec:.5,cd:1.8,col:'#f0e0a0',line:1}]},
  daoist:{xp:24,n:'떠돌이 도사',art:'ch_daoist',elem:'dao',hp:460,atk:48,def:12,spd:50,r:6,sight:100,range:76,keep:46,
    pats:[{k:'ring',w:.6,n:10,spd:78,mul:.8,rec:.5,cd:1.6,col:'#8fd6f5'},{k:'shot',w:.45,n:3,fan:.3,spd:105,mul:.8,rec:.4,cd:1.4,col:'#8fd6f5'}]},
  monk:{xp:30,n:'파계승',art:'ch_x_fmonk',elem:'buddha',hp:760,atk:54,def:40,spd:44,r:7,sight:85,range:30,armor:1,
    pats:[{k:'slam',w:.85,r:42,mul:1.4,rec:.7,cd:1.6,ring:12,rspd:70,col:'#f5d070'}]},
  boss:{xp:320,n:'녹림 채주',art:'ch_B_chaeju',elem:'demon',boss:1,hp:6200,atk:62,def:30,spd:50,r:10,sight:200,range:36,armor:1,
    pats:[
      {k:'arc',w:.5,w2:.3,reps:3,r:44,a:2.2,mul:1.1,rec:.7,cd:1.0,fanN:5,fanSpd:95,col:'#ff9a6a',near:60},
      {k:'dash',w:.7,len:170,wid:20,spd:300,mul:1.5,rec:.9,cd:1.0,far:50},
      {k:'leap',w:.9,r:54,mul:1.7,rec:.8,cd:1.1,ring:16,rspd:80,col:'#ff9a6a',far:40},
      {k:'spiral',w:.5,dur:2.4,arms:3,rate:.11,spd:82,mul:.8,rec:.9,cd:1.2,col:'#ff7a8a'}]}};

/* ── 지도 ── 격자 글자는 10_ground.js의 GT와 같다. 물(~)·절벽(#)은 못 지나감 */
const OBJ={ // hw 반너비·dp 깊이 (발밑 기준 막힘 상자), 0이면 지나갈 수 있음
  oak:{hw:4,dp:5,v:3},pine:{hw:4,dp:5,v:3},maple:{hw:4,dp:5,v:3},plum:{hw:4,dp:5,v:3},bamboo:{hw:5,dp:5,v:3},
  bush:{hw:6,dp:5,v:2},rock:{hw:6,dp:6,v:2},stump:{hw:5,dp:5},crate:{hw:6,dp:7},barrel:{hw:5,dp:6},statue:{hw:6,dp:6},stele:{hw:5,dp:5},
  lantern:{hw:3,dp:3},well:{hw:9,dp:9},fire:{hw:0,dp:0},sign:{hw:0,dp:0},herb:{hw:0,dp:0},chest:{hw:7,dp:7},chestOpen:{hw:7,dp:7},
  npc:{hw:4,dp:4},house4r:{hw:31,dp:26},house4b:{hw:31,dp:26},house3t:{hw:23,dp:26},gate:{hw:0,dp:0},banner:{hw:2,dp:2},ban_demon:{hw:2,dp:2},cart:{hw:13,dp:9},stall:{hw:15,dp:10},fence:{hw:8,dp:3},dummy:{hw:4,dp:4}};
function mkMap(id,name,w,h,fill){
  const m={id,name,w,h,rows:[],objs:[],edge:6,spawns:[],exits:[],doors:[],start:[w*8,h*8]};
  for(let y=0;y<h;y++)m.rows.push(Array(w).fill(fill||'.'));
  m.set=(x,y,c)=>{if(x>=0&&y>=0&&x<w&&y<h)m.rows[y][x]=c};
  m.rect=(x,y,ww,hh,c)=>{for(let j=0;j<hh;j++)for(let i=0;i<ww;i++)m.set(x+i,y+j,c)};
  m.path=(pts,wd,c)=>{for(let k=0;k<pts.length-1;k++){let[x,y]=pts[k];const[x2,y2]=pts[k+1];for(;;){m.rect(x,y,wd,wd,c||'=');if(x===x2&&y===y2)break;if(x!==x2)x+=x<x2?1:-1;else y+=y<y2?1:-1}}};
  m.pond=(cx,cy,rx,ry)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const dx=(x-cx)/rx,dy=(y-cy)/ry;if(dx*dx+dy*dy<=1+(hash(x,y,5)-.5)*.25)m.set(x,y,'~')}};
  m.obj=(k,tx,ty,o)=>{const base=k.replace(/\d$/,''),d=OBJ[base]||OBJ[k]||{hw:0,dp:0};m.objs.push(Object.assign({k,x:tx*TS+8,y:ty*TS+15,hw:d.hw,dp:d.dp},o||{}))};
  m.done=()=>{m.gt=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)m.gt[y*w+x]=GT[m.rows[y][x]]||0;
    m.og=[];for(let i=0;i<w*h;i++)m.og.push(null);
    for(const o of m.objs){if(!o.hw)continue;const x0=Math.floor((o.x-o.hw-10)/TS),x1=Math.floor((o.x+o.hw+10)/TS),y0=Math.floor((o.y-o.dp-10)/TS),y1=Math.floor((o.y+10)/TS);
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(x>=0&&y>=0&&x<w&&y<h)(m.og[y*w+x]||(m.og[y*w+x]=[])).push(o)}
    return m};
  return m}

/* 들판 한 장(지방마다 하나): 아래쪽에 마을(모닥불·대장간·초빙), 위쪽 끝에 던전 문. 지방(REGION)에 따라 좌우를 뒤집고 색·나무·적을 바꾼다.
   길 모양과 지방 구성은 강호외전의 중원 지도(지방마다 마을+들판, 등급별 적)를 따랐다. */
function fieldMap(key){
  if(!REGION[key])key='shaanxi';const R=REGION[key],W=36,H=46,mir=!!R.mir,X=x=>mir?W-1-x:x,RX=(x,w)=>mir?W-x-w:x,m=mkMap('f_'+key,R.n+' · '+R.fn,W,H,'.');m.edge=1;m.reg=key;if(R.pal)m.pal=R.pal;
  const rect=(x,y,w,h,c)=>m.rect(RX(x,w),y,w,h,c);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(hash(x,y,3)<.12)m.set(x,y,',');
  rect(0,0,W,7,'#');rect(15,4,7,3,'s');                    // 북쪽 절벽과 던전 문 앞
  m.way=[[17,40],[17,31],[10,31],[10,21],[17,21],[17,7]].map(q=>[RX(q[0],2),q[1]]);m.path(m.way,2);
  rect(13,37,10,6,'s');for(const q of R.ponds||[])m.pond(X(q[0]),q[1],q[2],q[3]);for(const q of R.cliffs||[])rect(q[0],q[1],q[2],q[3],'#');
  const keep=[[12,35,12,9],[14,4,9,6]].map(r=>[RX(r[0],r[2]),r[1],r[2],r[3]]),near=(x,y)=>keep.some(r=>x>=r[0]&&y>=r[1]&&x<r[0]+r[2]&&y<r[1]+r[3]);
  const HERB=[[5,30],[30,34],[31,15],[4,13]],camps=[[17,28],[8,24],[26,19],[12,14],[26,12]].concat(HERB).map(c=>[X(c[0]),c[1]]);
  for(let y=7;y<H;y++)for(let x=0;x<W;x++){const c=m.rows[y][x];if(c!=='.'&&c!==',')continue;if(near(x,y))continue;
    let road=false;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const q=(m.rows[y+dy]||[])[x+dx];if(q==='='||q==='s')road=true}if(road)continue;
    const edge=Math.min(x,W-1-x,H-1-y),camp=camps.some(c=>Math.abs(c[0]-x)<5&&Math.abs(c[1]-y)<4);
    const p=edge<1?.95:edge<2?.75:edge<3?.4:camp?0:(R.dens||.07);
    if(hash(x,y,11)<p){const kinds=y<18?R.north:R.south;m.obj(kinds[Math.floor(hash(x,y,12)*kinds.length)]+Math.floor(hash(x,y,13)*3),x,y);if(edge<3)m.set(x,y,'d')}
    else if(!camp&&hash(x,y,14)<.035)m.obj(['bush0','bush1','rock0','rock1','stump'][Math.floor(hash(x,y,15)*5)],x,y)}
  m.obj('house4r',X(14),37);m.obj('house3t',X(21),37);m.obj('fire',X(17),39,{fire:1});m.obj('well',X(23),42);m.obj('lantern',X(14),40);m.obj('lantern',X(20),40);m.obj('sign',X(19),36);m.obj('stall',X(13),43);
  m.obj('npc',X(21),40,{npc:'ch_smith',name:'대장간'});m.smith=[X(21)*TS+8,40*TS+15];
  m.obj('npc',X(15),41,{npc:'ch_teller',name:'초빙'});m.inn=[X(15)*TS+8,41*TS+15];
  m.obj('gate',X(17),6,{gate:1});m.obj('ban_demon',X(15),7);m.obj('ban_demon',X(20),7);m.obj('lantern',X(15),8);m.obj('lantern',X(20),8);
  HERB.forEach((q,i)=>m.obj('herb',X(q[0]),q[1],{herb:1,hi:i}));                              // 지방 특산(줍는다. 하루에 한 번씩 다시 난다)
  m.start=[X(18)*TS+(mir?16:0),40*TS+8];m.fire=[X(17)*TS+8,39*TS+8];m.gateAt=[X(17)*TS+8,8*TS+4];
  m.exits.push({x:RX(16,4)*TS,y:6*TS,w:4*TS,h:14,to:'dungeon'});
  // [적,칸x,칸y,레벨,정예] — 마을에서 멀수록 레벨이 높다. 레벨은 던전 권장 레벨보다 4~1 낮다
  const POS=[[16,28,0],[19,27,0],[18,30,0],[8,24,1],[6,22,1],[10,26,1],[25,19,2],[28,20,2],[27,17,2],[12,14,3],[10,15,3],[14,13,3]];
  m.spawns=POS.map((q,i)=>[R.sp[i],X(q[0]),q[1],Math.max(1,R.rec-4+q[2])]);m.spawns.push([R.elite,X(26),12,R.rec,1]);
  m.hint='북쪽 '+R.dun.n+'의 문으로 들어가 '+ENEMY[ROOMS[R.dun.boss].waves[0][0][0]].n+'을(를) 쓰러뜨리자';
  return m.done()}

/* 산채의 방. 들어가면 문이 닫히고, 적을 모두 쓰러뜨리면 위쪽 문이 열린다. waves: 무리마다 [적,칸x,칸y] */
const ROOMS={
  wolves:{name:'늑대 우리',floor:'d',obs:[['rock0',4,5],['rock1',10,5],['stump',7,8],['rock0',4,10],['rock1',10,10]],
    waves:[[['wolf',4,4],['wolf',10,4],['wolf',7,6]],[['wolf',3,6],['wolf',11,6],['boar',7,4]]]},
  archers:{name:'망루',floor:'s',obs:[['crate',4,6],['crate',5,6],['crate',9,6],['crate',10,6],['barrel',7,9],['crate',3,10],['crate',11,10]],
    waves:[[['archer',4,4],['archer',10,4],['archer',7,3],['thug',6,7],['thug',8,7]],[['thug',4,5],['thug',10,5],['archer',7,4]]]},
  snakes:{name:'독사 굴',floor:'a',obs:[['rock0',5,5],['rock1',9,5],['rock1',5,9],['rock0',9,9],['bush0',7,7]],
    waves:[[['snake',3,3],['snake',11,3],['snake',3,8],['snake',11,8]],[['boar',5,4],['boar',9,4],['snake',7,3]]]},
  masters:{name:'객방',floor:'s',obs:[['statue',4,4],['statue',10,4],['lantern',4,10],['lantern',10,10],['stele',7,7]],
    waves:[[['daoist',5,4],['daoist',9,4],['monk',7,5]],[['monk',5,5],['archer',3,3],['archer',11,3],['daoist',9,5]]]},
  boss:{name:'채주의 방',floor:'s',big:1,obs:[['statue',3,3],['statue',13,3],['lantern',3,13],['lantern',13,13],['ban_demon',6,3],['ban_demon',10,3]],
    waves:[[['boss',8,5]]]}};
function roomMap(key,idx,total,lv0){
  // 휴대폰 세로 화면에 맞춰 방을 세로로 길게 잡는다. 방 자료의 칸 좌표(15×15 기준, 보스 방 17×17)는 세로만 늘려 옮긴다
  const R=ROOMS[key],S=R.big?17:15,H=R.big?24:22,ys=(H-5)/(S-5),Y=y=>Math.round(2+(y-2)*ys),m=mkMap('room'+idx,R.name,S,H,R.floor);m.edge=6;m.room=1;m.key=key;m.idx=idx;m.total=total;
  for(let y=0;y<H;y++)for(let x=0;x<S;x++){if(x<2||y<2||x>=S-2||y>=H-2)m.set(x,y,'#');else if(R.floor!=='s'&&hash(x+idx*7,y,21)<.1)m.set(x,y,R.floor==='d'?',':R.floor)}
  const c=S>>1;m.rect(c-1,0,3,2,R.floor==='s'?'s':'=');m.rect(c-1,H-2,3,2,R.floor==='s'?'s':'=');
  for(const o of R.obs)m.obj(o[0],o[1],Y(o[2]));
  m.start=[c*TS+8,(H-3)*TS+6];m.cx=c*TS+8;m.cy=Y(S>>1)*TS+8;
  m.doors=[{x:(c-1)*TS,y:0,w:3*TS,h:2*TS,exit:1},{x:(c-1)*TS,y:(H-2)*TS,w:3*TS,h:2*TS,back:1}];
  m.exits.push({x:(c-1)*TS,y:0,w:3*TS,h:10,to:'next'});
  m.lv=(lv0||DUN_REC)+[0,0,1,2][Math.min(idx,3)];m.waves=R.waves.map(w=>w.map(q=>[q[0],q[1],Y(q[2]),m.lv]));m.boss=!!R.big;
  return m.done()}

/* ── 지방과 그 던전 (운남·광서는 12/3 밤에 더함 — 무면회) (강호외전 중원 지도의 지방·등급·적 구성을 따옴. 적 수치와 보스 공격은 이 게임에 맞춰 새로 지음) ── */
Object.assign(ENEMY,{
  dog:Object.assign({},ENEMY.wolf,{n:'들개',art:'ch_x_dog'}),
  pirate:{xp:20,n:'수적',art:'ch_x_pirate',elem:'demon',hp:430,atk:48,def:15,spd:54,r:6,sight:90,range:60,
    pats:[{k:'dash',w:.5,len:100,wid:13,spd:300,mul:1.1,rec:.6,cd:1.4,far:30},{k:'arc',w:.45,r:30,a:2.0,mul:1,rec:.5,cd:1.1,near:34}]},
  harpoon:{xp:18,n:'수적 작살잡이',art:'ch_x_harpoon',elem:'demon',hp:300,atk:46,def:8,spd:46,r:6,sight:115,range:96,keep:64,
    pats:[{k:'shot',w:.6,n:1,fan:0,spd:200,mul:1.2,rec:.5,cd:1.5,col:'#b8e0f0',line:1},{k:'shot',w:.7,n:5,fan:.2,spd:140,mul:.7,rec:.6,cd:1.9,col:'#b8e0f0'}]},
  viper:{xp:14,n:'촉산 독사',art:'ch_x_viper',hp:210,atk:32,def:0,spd:38,r:5,sight:100,range:84,keep:52,
    pats:[{k:'shot',w:.5,n:5,fan:.26,spd:84,mul:.8,rec:.5,cd:1.8,col:'#8fe36a'}]},
  poisoner:{xp:24,n:'독술사',art:'ch_x_poisoner',elem:'outer',hp:380,atk:46,def:8,spd:48,r:6,sight:105,range:84,keep:56,
    pats:[{k:'shot',w:.5,n:5,fan:.22,spd:95,mul:.8,rec:.5,cd:1.6,col:'#8fe36a'},{k:'ring',w:.7,n:12,spd:64,mul:.8,rec:.6,cd:1.9,col:'#8fe36a'}]},
  sadoG:{xp:22,n:'사도련 졸개',art:'ch_x_sadoD',elem:'demon',hp:420,atk:48,def:14,spd:58,r:6,sight:95,range:56,
    pats:[{k:'dash',w:.4,len:92,wid:12,spd:340,mul:1,rec:.5,cd:1.2,far:26},{k:'shot',w:.4,n:2,fan:.18,spd:150,mul:.7,rec:.4,cd:1.4,col:'#d0a060'}]},
  sadoB:{xp:28,n:'사도련 칼잡이',art:'ch_x_sadoM',elem:'demon',hp:620,atk:54,def:24,spd:52,r:6,sight:90,range:30,
    pats:[{k:'arc',w:.45,w2:.25,reps:2,r:32,a:2.2,mul:1,rec:.6,cd:1.2,near:38},{k:'dash',w:.55,len:120,wid:14,spd:310,mul:1.2,rec:.7,cd:1.4,far:40}]},
  bloodC:{xp:26,n:'혈교 교도',art:'ch_x_bloodD',elem:'demon',hp:460,atk:50,def:12,spd:54,r:6,sight:100,range:72,keep:42,
    pats:[{k:'ring',w:.6,n:14,spd:84,mul:.8,rec:.5,cd:1.6,col:'#e04050'},{k:'shot',w:.45,n:3,fan:.28,spd:120,mul:.8,rec:.4,cd:1.4,col:'#e04050'}]},
  bloodW:{xp:34,n:'혈교 무사',art:'ch_x_bloodM',elem:'demon',hp:820,atk:58,def:36,spd:48,r:7,sight:90,range:36,armor:1,
    pats:[{k:'leap',w:.8,r:44,mul:1.5,rec:.7,cd:1.5,ring:10,rspd:78,col:'#e04050',far:30},{k:'arc',w:.5,r:34,a:2.2,mul:1.1,rec:.5,cd:1.2,near:40}]},
  b_henan:{xp:420,n:'녹림 두령',art:'ch_B_chief',elem:'demon',boss:1,hp:6000,atk:60,def:28,spd:52,r:10,sight:200,range:36,armor:1,
    pats:[{k:'arc',w:.5,w2:.28,reps:2,r:44,a:2.3,mul:1.1,rec:.7,cd:1.0,fanN:3,fanSpd:100,col:'#f0c070',near:60},
      {k:'dash',w:.65,len:180,wid:20,spd:320,mul:1.5,rec:.9,cd:1.0,far:50},
      {k:'slam',w:.85,r:56,mul:1.6,rec:.8,cd:1.1,ring:14,rspd:84,col:'#f0c070',near:70},
      {k:'shot',w:.6,n:7,fan:.2,spd:150,mul:.8,rec:.7,cd:1.1,col:'#f0c070',far:60}]},
  b_hubei:{xp:520,n:'장강 수채 채주',art:'ch_B_boss',elem:'demon',boss:1,hp:6400,atk:62,def:30,spd:54,r:10,sight:200,range:40,armor:1,
    pats:[{k:'dash',w:.55,len:200,wid:20,spd:360,mul:1.5,rec:.7,cd:.9,far:40},
      {k:'shot',w:.6,n:9,fan:.17,spd:165,mul:.8,rec:.7,cd:1.0,col:'#8fd6f5',far:50},
      {k:'leap',w:.85,r:56,mul:1.7,rec:.8,cd:1.1,ring:18,rspd:86,col:'#8fd6f5',far:40},
      {k:'spiral',w:.5,dur:2.6,arms:2,rate:.08,spd:92,mul:.8,rec:.9,cd:1.2,col:'#8fd6f5'},
      {k:'arc',w:.45,w2:.25,reps:3,r:44,a:2.2,mul:1.1,rec:.7,cd:1.0,near:56}]},
  b_sichuan:{xp:640,n:'독사랑군',art:'ch_B_k_doksa',elem:'outer',boss:1,hp:6000,atk:62,def:24,spd:56,r:9,sight:200,range:90,keep:50,armor:1,
    pats:[{k:'spiral',w:.5,dur:3,arms:4,rate:.13,spd:70,mul:.8,rec:.9,cd:1.1,col:'#8fe36a'},
      {k:'ring',w:.6,n:22,spd:76,mul:.8,rec:.6,cd:1.0,col:'#8fe36a'},
      {k:'shot',w:.5,n:9,fan:.16,spd:140,mul:.8,rec:.6,cd:1.0,col:'#c8f08a',far:40},
      {k:'leap',w:.8,r:50,mul:1.6,rec:.8,cd:1.1,ring:16,rspd:70,col:'#8fe36a',far:50},
      {k:'arc',w:.45,r:40,a:2.4,mul:1.1,rec:.6,cd:1.0,fanN:5,fanSpd:90,col:'#8fe36a',near:50}]},
  b_hunan:{xp:780,n:'사도련을 배신한 향주',art:'ch_B_k_cheonmyeon',elem:'demon',boss:1,hp:6200,atk:64,def:28,spd:62,r:9,sight:200,range:40,armor:1,
    pats:[{k:'dash',w:.42,len:190,wid:18,spd:400,mul:1.4,rec:.55,cd:.8,far:36},
      {k:'arc',w:.4,w2:.2,reps:4,r:42,a:2.2,mul:1,rec:.7,cd:.9,fanN:3,fanSpd:120,col:'#d0a060',near:56},
      {k:'shot',w:.5,n:11,fan:.2,spd:185,mul:.8,rec:.6,cd:.9,col:'#d0a060',far:44},
      {k:'leap',w:.7,r:52,mul:1.6,rec:.7,cd:1.0,ring:18,rspd:96,col:'#d0a060',far:50},
      {k:'spiral',w:.45,dur:2.2,arms:3,rate:.09,spd:100,mul:.8,rec:.8,cd:1.1,col:'#d0a060'}]},
  b_guizhou:{xp:940,n:'혈교를 배신한 향주',art:'ch_B_k_hyeolsu',elem:'demon',boss:1,hp:6600,atk:66,def:32,spd:56,r:10,sight:200,range:40,armor:1,
    pats:[{k:'leap',w:.8,r:62,mul:1.8,rec:.8,cd:1.0,ring:22,rspd:90,col:'#e04050',far:36},
      {k:'spiral',w:.5,dur:3,arms:5,rate:.12,spd:84,mul:.8,rec:.9,cd:1.1,col:'#ff5a6a'},
      {k:'arc',w:.45,w2:.25,reps:3,r:46,a:2.4,mul:1.1,rec:.7,cd:.9,fanN:7,fanSpd:105,col:'#e04050',near:60},
      {k:'dash',w:.55,len:210,wid:22,spd:350,mul:1.6,rec:.8,cd:.9,far:50},
      {k:'ring',w:.6,n:26,spd:88,mul:.8,rec:.6,cd:1.0,col:'#e04050'}]}});
Object.assign(ENEMY,{ // 무면회(운남·광서): 전원 가면. 수치는 귀주보다 조금 위(추정)
  panther:{xp:30,n:'산표범',art:'ch_x_panther',hp:480,atk:54,def:10,spd:80,r:6,sight:95,range:50,
    pats:[{k:'leap',w:.5,r:30,mul:1.3,rec:.5,cd:1.2,far:30},{k:'arc',w:.35,r:28,a:2.0,mul:1,rec:.4,cd:1.0,near:32}]},
  maskA:{xp:36,n:'가면 자객',art:'ch_x_maskA',elem:'demon',hp:520,atk:56,def:14,spd:70,r:6,sight:105,range:60,
    pats:[{k:'dash',w:.35,len:120,wid:12,spd:420,mul:1.1,rec:.5,cd:1.0,far:26},{k:'arc',w:.35,r:30,a:2.2,mul:1,rec:.4,cd:1.0,near:34}]},
  maskB:{xp:32,n:'가면 궁수',art:'ch_x_maskB',elem:'sword',hp:400,atk:54,def:10,spd:50,r:6,sight:120,range:104,keep:70,
    pats:[{k:'shot',w:.55,n:1,fan:0,spd:240,mul:1.3,rec:.5,cd:1.4,col:'#e8e0ff',line:1},{k:'shot',w:.6,n:3,fan:.16,spd:170,mul:.8,rec:.5,cd:1.6,col:'#e8e0ff'}]},
  maskS:{xp:38,n:'가면 술사',art:'ch_x_maskS',elem:'outer',hp:460,atk:56,def:10,spd:46,r:6,sight:110,range:96,keep:62,
    pats:[{k:'spiral',w:.5,dur:1.8,arms:3,rate:.12,spd:80,mul:.7,rec:.7,cd:1.8,col:'#c890ff'},{k:'ring',w:.6,n:16,spd:76,mul:.8,rec:.6,cd:1.7,col:'#c890ff'}]},
  maskE:{xp:44,n:'붉은 가면 자객',art:'ch_x_maskE',elem:'demon',hp:700,atk:62,def:22,spd:74,r:6,sight:105,range:56,
    pats:[{k:'dash',w:.32,len:140,wid:13,spd:440,mul:1.2,rec:.5,cd:.9,far:26},{k:'arc',w:.35,w2:.2,reps:3,r:32,a:2.2,mul:1,rec:.5,cd:1.0,near:36},{k:'shot',w:.4,n:3,fan:.2,spd:190,mul:.7,rec:.4,cd:1.2,col:'#ff8a8a',far:50}]},
  iron:{xp:46,n:'철가면 병사',art:'ch_x_iron',elem:'sword',hp:1100,atk:62,def:48,spd:40,r:7,sight:90,range:34,armor:1,
    pats:[{k:'slam',w:.8,r:46,mul:1.5,rec:.8,cd:1.4,ring:8,rspd:70,col:'#aab4c8',near:50},{k:'dash',w:.6,len:110,wid:16,spd:280,mul:1.3,rec:.8,cd:1.5,far:40}]},
  /* 소면 곡예사: 분신을 부른다(clone). 분신은 약하고 얼마 뒤 사라진다. 부를 때마다 자리를 뒤섞는다 */
  b_yunnan_c:{xp:0,n:'분신',art:'ch_x_clone',elem:'demon',hp:260,atk:40,def:10,spd:66,r:8,sight:200,range:44,life:14,
    pats:[{k:'dash',w:.5,len:150,wid:14,spd:360,mul:1,rec:.7,cd:1.3,far:30},{k:'shot',w:.5,n:3,fan:.2,spd:150,mul:.7,rec:.6,cd:1.4,col:'#d8a0ff'}]},
  b_yunnan:{xp:1100,n:'소면 곡예사',art:'ch_B_yunnan',elem:'demon',boss:1,hp:6800,atk:68,def:28,spd:68,r:9,sight:200,range:44,armor:1,
    clone:{k:'b_yunnan_c',n:2,every:16},rage:{say:'곡예사가 가면을 바꿔 쓴다!',add:[]},
    pats:[{k:'dash',w:.4,len:200,wid:18,spd:420,mul:1.5,rec:.55,cd:.8,far:36},
      {k:'shot',w:.5,n:9,fan:.18,spd:190,mul:.8,rec:.6,cd:.9,col:'#d8a0ff',far:44},
      {k:'leap',w:.65,r:50,mul:1.6,rec:.7,cd:1.0,ring:16,rspd:100,col:'#d8a0ff',far:50},
      {k:'arc',w:.38,w2:.2,reps:4,r:42,a:2.3,mul:1,rec:.7,cd:.9,fanN:3,fanSpd:130,col:'#d8a0ff',near:56},
      {k:'ring',w:.5,n:24,spd:92,mul:.8,rec:.5,cd:.9,col:'#d8a0ff'}]},
  /* 철면 장군: 앞쪽(guard.arc)에서 오는 공격은 guard.mul배만 받는다. 공격을 마친 틈·뒤쪽·궁극기는 그대로 먹힌다. 막힌 타격이 hits번 쌓이면 방패가 깨져 open초 동안 무방비. 체력 절반에서 가면이 깨지며 방패를 버린다 */
  b_guangxi:{xp:1300,n:'철면 장군',art:'ch_B_guangxi',art2:'ch_B_guangxi2',elem:'sword',boss:1,hp:7200,atk:72,def:40,spd:46,r:11,sight:200,range:40,armor:1,
    guard:{arc:2.4,mul:.25,hits:14,open:5},rage:{say:'철면이 깨졌다! 장군이 방패를 버린다!',add:['iron','iron']},
    pats:[{k:'slam',w:.85,r:60,mul:1.7,rec:.9,cd:1.0,ring:16,rspd:84,col:'#aab4c8',near:72},
      {k:'dash',w:.6,len:210,wid:24,spd:340,mul:1.7,rec:.9,cd:1.0,far:50},
      {k:'arc',w:.5,w2:.28,reps:3,r:50,a:2.6,mul:1.2,rec:.8,cd:1.0,fanN:5,fanSpd:100,col:'#aab4c8',near:64},
      {k:'leap',w:.85,r:62,mul:1.8,rec:.9,cd:1.1,ring:20,rspd:88,col:'#aab4c8',far:44},
      {k:'shot',w:.6,n:7,fan:.2,spd:160,mul:.8,rec:.7,cd:1.1,col:'#aab4c8',far:60}]}});
Object.assign(ENEMY,{ // 신병총의 망령: 신병의 옛 주인들. 뒤로 갈수록 세다(수치 추정)
  g1:{xp:1500,n:'설검객',art:'ch_G_1',elem:'sword',boss:1,hp:7200,atk:70,def:30,spd:60,r:9,sight:220,range:44,armor:1,rage:{say:'서리가 짙어진다!',add:[]},
    pats:[{k:'shot',w:.5,n:11,fan:.15,spd:170,mul:.8,rec:.6,cd:.9,col:'#a8dcff',far:40},{k:'spiral',w:.45,dur:2.6,arms:4,rate:.11,spd:86,mul:.8,rec:.8,cd:1.0,col:'#a8dcff'},
      {k:'dash',w:.45,len:210,wid:18,spd:400,mul:1.5,rec:.6,cd:.9,far:40},{k:'arc',w:.4,w2:.22,reps:3,r:46,a:2.4,mul:1.1,rec:.6,cd:.9,fanN:5,fanSpd:110,col:'#a8dcff',near:60},{k:'ring',w:.5,n:26,spd:90,mul:.8,rec:.5,cd:.9,col:'#a8dcff'}]},
  g2:{xp:1500,n:'철권 노승',art:'ch_G_2',elem:'buddha',boss:1,hp:8600,atk:76,def:46,spd:44,r:10,sight:220,range:38,armor:1,rage:{say:'노승이 가사를 벗어 던진다!',add:[]},
    pats:[{k:'slam',w:.9,r:66,mul:1.9,rec:.8,cd:.8,ring:18,rspd:80,col:'#f0c070',near:76},{k:'leap',w:.9,r:64,mul:1.9,rec:.8,cd:.9,ring:20,rspd:84,col:'#f0c070',far:40},
      {k:'arc',w:.55,w2:.35,reps:3,r:52,a:2.8,mul:1.3,rec:.8,cd:.9,near:64},{k:'dash',w:.7,len:170,wid:24,spd:300,mul:1.7,rec:.9,cd:1.0,far:50}]},
  g3:{xp:1500,n:'광도(狂刀)',art:'ch_G_3',elem:'demon',boss:1,hp:7400,atk:74,def:26,spd:66,r:9,sight:220,range:40,armor:1,rage:{say:'광도가 피에 취한다!',add:[]},rageSpd:1.5,
    pats:[{k:'dash',w:.38,len:220,wid:20,spd:440,mul:1.6,rec:.5,cd:.6,far:36},{k:'arc',w:.36,w2:.18,reps:5,r:46,a:2.4,mul:1,rec:.7,cd:.7,near:58},
      {k:'leap',w:.6,r:54,mul:1.7,rec:.6,cd:.8,ring:14,rspd:100,col:'#ff5a5a',far:44},{k:'shot',w:.45,n:7,fan:.2,spd:200,mul:.8,rec:.5,cd:.8,col:'#ff5a5a',far:50}]},
  g4:{xp:1500,n:'독수 부인',art:'ch_G_4',elem:'outer',boss:1,hp:7000,atk:72,def:24,spd:58,r:9,sight:220,range:96,keep:56,armor:1,rage:{say:'부인이 독 단지를 깨뜨린다!',add:['poisoner','poisoner','viper','viper']},
    pats:[{k:'spiral',w:.5,dur:3.2,arms:5,rate:.12,spd:74,mul:.8,rec:.9,cd:1.0,col:'#8fe36a'},{k:'ring',w:.55,n:28,spd:80,mul:.8,rec:.6,cd:.9,col:'#8fe36a'},
      {k:'shot',w:.5,n:11,fan:.15,spd:150,mul:.8,rec:.6,cd:.9,col:'#c8f08a',far:40},{k:'leap',w:.75,r:52,mul:1.6,rec:.8,cd:1.0,ring:20,rspd:74,col:'#8fe36a',far:50},{k:'arc',w:.45,r:42,a:2.4,mul:1.1,rec:.6,cd:.9,fanN:7,fanSpd:95,col:'#8fe36a',near:50}]},
  g5:{xp:1500,n:'수문 도인',art:'ch_G_5',elem:'dao',boss:1,hp:8200,atk:74,def:40,spd:50,r:10,sight:220,range:40,armor:1,guard:{arc:2.6,mul:.25,hits:16,open:5},rage:{say:'도인이 봉을 고쳐 쥔다!',add:[]},
    pats:[{k:'slam',w:.8,r:60,mul:1.7,rec:.9,cd:.9,ring:18,rspd:86,col:'#b8d8f0',near:72},{k:'arc',w:.48,w2:.26,reps:4,r:52,a:2.8,mul:1.2,rec:.8,cd:.9,near:64},
      {k:'shot',w:.55,n:9,fan:.18,spd:170,mul:.8,rec:.7,cd:1.0,col:'#b8d8f0',far:56},{k:'leap',w:.8,r:60,mul:1.8,rec:.9,cd:1.0,ring:22,rspd:90,col:'#b8d8f0',far:44},{k:'spiral',w:.5,dur:2.4,arms:3,rate:.1,spd:92,mul:.8,rec:.9,cd:1.1,col:'#b8d8f0'}]},
  g6:{xp:1500,n:'벽력수',art:'ch_G_6',elem:'outer',boss:1,hp:8800,atk:78,def:36,spd:56,r:11,sight:220,range:40,armor:1,rage:{say:'벽력이 연달아 떨어진다!',add:[]},rageSpd:1.3,
    pats:[{k:'leap',w:.6,r:58,mul:1.8,rec:.45,cd:.5,ring:16,rspd:96,col:'#ffe45a'},{k:'leap',w:.75,r:70,mul:2.0,rec:.6,cd:.6,ring:26,rspd:84,col:'#ffe45a',far:50},
      {k:'slam',w:.7,r:62,mul:1.8,rec:.7,cd:.7,ring:22,rspd:100,col:'#ffe45a',near:74},{k:'ring',w:.5,n:30,spd:96,mul:.8,rec:.5,cd:.8,col:'#ffe45a'}]},
  g7:{xp:1500,n:'참룡 장군',art:'ch_G_7',elem:'sword',boss:1,hp:8400,atk:78,def:38,spd:60,r:9,sight:220,range:44,armor:1,rage:{say:'장군이 친위병을 부른다!',add:['iron','iron']},
    pats:[{k:'dash',w:.45,len:240,wid:22,spd:420,mul:1.7,rec:.3,cd:.3},{k:'dash',w:.32,len:200,wid:20,spd:460,mul:1.5,rec:.3,cd:.3,far:30},{k:'dash',w:.6,len:260,wid:26,spd:380,mul:1.9,rec:.7,cd:.8,far:60},
      {k:'arc',w:.42,w2:.22,reps:3,r:50,a:2.6,mul:1.2,rec:.7,cd:.8,fanN:5,fanSpd:120,col:'#c8d8ff',near:60}]},
  g8:{xp:1500,n:'천수 낭자',art:'ch_G_8',elem:'outer',boss:1,hp:7600,atk:76,def:26,spd:62,r:9,sight:220,range:104,keep:64,armor:1,rage:{say:'천 개의 손이 펼쳐진다!',add:[]},
    pats:[{k:'spiral',w:.45,dur:3.6,arms:6,rate:.1,spd:88,mul:.8,rec:.8,cd:.8,col:'#ffb0d8'},{k:'ring',w:.45,n:34,spd:92,mul:.8,rec:.5,cd:.7,col:'#ffb0d8'},
      {k:'shot',w:.45,n:15,fan:.12,spd:190,mul:.8,rec:.5,cd:.8,col:'#ffd0e8',far:40},{k:'spiral',w:.45,dur:2.2,arms:8,rate:.16,spd:70,mul:.8,rec:.8,cd:.9,col:'#ffd0e8'},{k:'leap',w:.7,r:50,mul:1.6,rec:.7,cd:.9,ring:24,rspd:80,col:'#ffb0d8',far:50}]},
  g9c:{xp:0,n:'분신',art:'ch_G_9c',elem:'buddha',hp:320,atk:44,def:14,spd:68,r:8,sight:220,range:44,life:13,
    pats:[{k:'dash',w:.5,len:160,wid:14,spd:380,mul:1,rec:.7,cd:1.2,far:30},{k:'leap',w:.7,r:40,mul:1.1,rec:.7,cd:1.3,far:30}]},
  g9:{xp:1500,n:'원숭이 탈 무승',art:'ch_G_9',elem:'buddha',boss:1,hp:8200,atk:78,def:32,spd:70,r:9,sight:220,range:44,armor:1,clone:{k:'g9c',n:3,every:13},rage:{say:'털 한 줌이 전부 무승이 된다!',add:[]},
    pats:[{k:'dash',w:.38,len:220,wid:18,spd:440,mul:1.6,rec:.5,cd:.7,far:36},{k:'leap',w:.6,r:54,mul:1.8,rec:.6,cd:.8,ring:18,rspd:104,col:'#f0a040',far:44},
      {k:'arc',w:.36,w2:.2,reps:4,r:46,a:2.6,mul:1.1,rec:.6,cd:.8,fanN:3,fanSpd:130,col:'#f0a040',near:58},{k:'ring',w:.5,n:26,spd:96,mul:.8,rec:.5,cd:.8,col:'#f0a040'},{k:'slam',w:.7,r:58,mul:1.7,rec:.7,cd:.8,ring:16,rspd:90,col:'#f0a040',near:70}]},
  g10:{xp:2500,n:'검성(劍聖)',art:'ch_G_10',elem:'sword',boss:1,hp:9600,atk:82,def:38,spd:68,r:9,sight:240,range:44,armor:1,rage:{say:'검성이 눈을 뜬다!',add:[]},rageSpd:1.35,
    pats:[{k:'dash',w:.4,len:250,wid:22,spd:440,mul:1.8,rec:.5,cd:.6,far:40},{k:'arc',w:.36,w2:.18,reps:5,r:50,a:2.8,mul:1.1,rec:.6,cd:.7,fanN:9,fanSpd:120,col:'#e8f4ff',near:64},
      {k:'spiral',w:.42,dur:3.4,arms:6,rate:.1,spd:96,mul:.8,rec:.7,cd:.9,col:'#e8f4ff'},{k:'leap',w:.65,r:62,mul:1.9,rec:.6,cd:.8,ring:26,rspd:104,col:'#e8f4ff',far:44},
      {k:'ring',w:.45,n:34,spd:100,mul:.8,rec:.45,cd:.8,col:'#e8f4ff'},{k:'shot',w:.42,n:13,fan:.13,spd:210,mul:.8,rec:.5,cd:.7,col:'#e8f4ff',far:50}]}});
/* 12/9 진엔딩: 최고 난이도에서 숨은 층 우두머리를 깨면 열리는 "강호의 끝". 검성(g10)의 기술을 바탕으로 체력 세 배, 더 빠르고 더 촘촘하다 */
ENEMY.g11=Object.assign({},ENEMY.g10,{xp:5000,n:'빈칼의 주인',hp:28800,atk:70,def:46,spd:70,sight:300,rage:{say:'빈칼의 주인이 칼집을 버린다!',add:[]},rageSpd:1.3,
  pats:[{k:'dash',w:.4,len:260,wid:22,spd:450,mul:1.8,rec:.5,cd:.6,far:40},{k:'arc',w:.36,w2:.18,reps:5,r:52,a:2.9,mul:1.1,rec:.6,cd:.7,fanN:9,fanSpd:120,col:'#f4f0ff',near:64},
    {k:'spiral',w:.42,dur:3.6,arms:6,rate:.1,spd:96,mul:.8,rec:.65,cd:.9,col:'#f4f0ff'},{k:'leap',w:.65,r:66,mul:1.9,rec:.55,cd:.7,ring:30,rspd:110,col:'#f4f0ff',far:44},
    {k:'ring',w:.45,n:34,spd:102,mul:.8,rec:.45,cd:.8,col:'#f4f0ff'},{k:'shot',w:.42,n:13,fan:.13,spd:212,mul:.8,rec:.5,cd:.7,col:'#f4f0ff',far:50}]});
/* 신병총 차례: [망령, 신병, 레벨] */
const TOMB=[['g1','sb1',30],['g2','sb2',31],['g3','sb3',32],['g4','sb4',33],['g5','sb5',34],['g6','sb6',35],['g7','sb7',36],['g8','sb8',37],['g9','sb9',38],['g10','sb10',40]];
Object.assign(ENEMY,{ // 주간 토벌: 검귀 독고패 — 지방 우두머리들의 수를 모두 쓴다
  b_week:{xp:1500,n:'검귀 독고패',art:'ch_B_ronin',elem:'sword',boss:1,hp:9000,atk:70,def:34,spd:66,r:9,sight:220,range:40,armor:1,
    pats:[{k:'dash',w:.45,len:230,wid:22,spd:400,mul:1.7,rec:.6,cd:.7,far:40},
      {k:'arc',w:.4,w2:.2,reps:4,r:48,a:2.6,mul:1.1,rec:.6,cd:.8,fanN:9,fanSpd:115,col:'#c8d8ff',near:64},
      {k:'spiral',w:.45,dur:3.2,arms:6,rate:.11,spd:92,mul:.8,rec:.8,cd:1.0,col:'#9fb8ff'},
      {k:'leap',w:.7,r:60,mul:1.8,rec:.7,cd:.9,ring:24,rspd:100,col:'#c8d8ff',far:44},
      {k:'ring',w:.5,n:30,spd:96,mul:.8,rec:.5,cd:.9,col:'#9fb8ff'}]}});
{const R4=['rock0','rock1','rock0','rock1'],C4=['crate','crate','barrel','crate'],S4=['statue','statue','lantern','lantern'],
  rm=(name,floor,ob,w1,w2)=>({name,floor,obs:[[ob[0],4,5],[ob[1],10,5],[ob[2],4,10],[ob[3],10,10],[ob[0]==='statue'?'stele':'stump',7,8]],waves:[w1,w2]}),
  boss=(name,k,ban)=>({name,floor:'s',big:1,obs:[['statue',3,3],['statue',13,3],['lantern',3,13],['lantern',13,13],[ban||'ban_demon',6,3],[ban||'ban_demon',10,3]],waves:[[[k,8,5]]]});
 Object.assign(ROOMS,{
  h_dogs:rm('들개 우리','d',R4,[['dog',4,4],['dog',10,4],['dog',7,6],['boar',7,3]],[['dog',3,6],['dog',11,6],['boar',5,4],['boar',9,4]]),
  h_bandits:rm('도적 소굴','s',C4,[['thug',4,4],['thug',10,4],['thug',7,6],['archer',7,3]],[['thug',5,5],['thug',9,5],['archer',3,3],['archer',11,3]]),
  h_range:rm('활터','s',C4,[['archer',3,3],['archer',11,3],['archer',7,3],['thug',7,7]],[['archer',4,4],['archer',10,4],['monk',7,5]]),
  h_monks:rm('무너진 암자','s',S4,[['monk',5,5],['monk',9,5],['daoist',7,3]],[['monk',7,5],['daoist',4,4],['daoist',10,4],['thug',7,7]]),
  B_henan:boss('두령의 방','b_henan'),
  u_dock:rm('나루터','s',C4,[['pirate',4,4],['pirate',10,4],['pirate',7,6],['harpoon',7,3]],[['pirate',5,5],['pirate',9,5],['harpoon',3,3],['harpoon',11,3]]),
  u_tower:rm('망루','s',C4,[['harpoon',3,3],['harpoon',11,3],['harpoon',7,3],['pirate',6,7],['pirate',8,7]],[['harpoon',4,4],['harpoon',10,4],['pirate',7,5],['boar',7,8]]),
  u_reed:rm('갈대밭','a',R4,[['snake',3,3],['snake',11,3],['pirate',5,6],['pirate',9,6]],[['boar',5,4],['boar',9,4],['snake',7,3],['harpoon',7,6]]),
  u_hold:rm('창고','s',C4,[['pirate',4,5],['pirate',10,5],['daoist',7,3]],[['pirate',5,5],['pirate',9,5],['daoist',4,3],['daoist',10,3],['harpoon',7,3]]),
  B_hubei:boss('채주의 배','b_hubei'),
  c_nest:rm('독사 굴','a',R4,[['viper',3,3],['viper',11,3],['viper',3,8],['viper',11,8],['viper',7,5]],[['viper',5,4],['viper',9,4],['poisoner',7,3],['boar',7,7]]),
  c_lab:rm('독 달이는 방','s',C4,[['poisoner',4,4],['poisoner',10,4],['viper',7,6],['viper',7,3]],[['poisoner',3,3],['poisoner',11,3],['poisoner',7,3],['thug',7,7]]),
  c_bamboo:rm('묵죽 숲','d',['bamboo0','bamboo1','bamboo2','bamboo0'],[['thug',4,5],['thug',10,5],['poisoner',7,3],['viper',7,7]],[['monk',7,5],['poisoner',4,3],['poisoner',10,3],['viper',5,7],['viper',9,7]]),
  c_shrine:rm('버려진 사당','s',S4,[['daoist',5,4],['daoist',9,4],['poisoner',7,3],['monk',7,6]],[['monk',5,5],['monk',9,5],['poisoner',4,3],['poisoner',10,3]]),
  B_sichuan:boss('독룡굴 안쪽','b_sichuan'),
  n_gate:rm('분타 앞마당','s',C4,[['sadoG',4,4],['sadoG',10,4],['sadoG',7,6],['sadoB',7,3]],[['sadoB',5,5],['sadoB',9,5],['sadoG',3,3],['sadoG',11,3]]),
  n_den:rm('도박장','s',C4,[['sadoG',3,3],['sadoG',11,3],['sadoG',5,7],['sadoG',9,7],['archer',7,3]],[['sadoB',7,5],['archer',4,3],['archer',10,3],['sadoG',5,6],['sadoG',9,6]]),
  n_hall:rm('연무장','s',S4,[['sadoB',4,5],['sadoB',10,5],['sadoB',7,3]],[['sadoB',5,5],['sadoB',9,5],['daoist',4,3],['daoist',10,3],['sadoG',7,7]]),
  n_pier:rm('호숫가 창고','a',R4,[['harpoon',3,3],['harpoon',11,3],['sadoG',5,6],['sadoG',9,6],['sadoB',7,4]],[['sadoB',4,4],['sadoB',10,4],['harpoon',7,3],['sadoG',7,7]]),
  B_hunan:boss('향주의 방','b_hunan'),
  g_cave:rm('동굴 어귀','a',R4,[['viper',3,3],['viper',11,3],['bloodC',5,5],['bloodC',9,5]],[['bloodW',7,5],['bloodC',4,3],['bloodC',10,3],['viper',7,8]]),
  g_altar:rm('피의 제단','s',S4,[['bloodC',4,4],['bloodC',10,4],['bloodC',7,3],['bloodW',7,6]],[['bloodW',5,5],['bloodW',9,5],['bloodC',3,3],['bloodC',11,3]]),
  g_cell:rm('감옥','s',C4,[['bloodW',4,5],['bloodW',10,5],['bloodC',7,3]],[['bloodW',7,5],['bloodC',4,3],['bloodC',10,3],['sadoB',5,7],['sadoB',9,7]]),
  g_hall:rm('교도 숙소','s',C4,[['bloodC',3,3],['bloodC',11,3],['bloodC',5,7],['bloodC',9,7],['bloodW',7,4]],[['bloodW',4,4],['bloodW',10,4],['bloodC',7,3],['poisoner',7,7]]),
  B_guizhou:boss('향주의 제단','b_guizhou'),
  y_tea:rm('차밭 비탈','d',['bamboo0','bamboo1','bamboo2','bamboo0'],[['panther',4,4],['panther',10,4],['maskB',7,3],['maskA',7,7]],[['maskA',4,5],['maskA',10,5],['maskB',3,3],['maskB',11,3],['panther',7,7]]),
  y_work:rm('가면 공방','s',C4,[['maskA',4,4],['maskA',10,4],['maskS',7,3],['maskB',7,7]],[['maskE',7,5],['maskS',4,3],['maskS',10,3],['maskA',5,7],['maskA',9,7]]),
  y_store:rm('가면 창고','s',C4,[['maskB',3,3],['maskB',11,3],['maskB',7,3],['maskA',5,7],['maskA',9,7]],[['maskE',5,5],['maskE',9,5],['maskB',4,3],['maskB',10,3]]),
  y_stage:rm('곡예 무대','s',S4,[['maskS',5,4],['maskS',9,4],['maskA',4,7],['maskA',10,7]],[['maskE',7,5],['maskA',4,4],['maskA',10,4],['maskS',7,3]]),
  B_yunnan:boss('웃는 가면의 무대','b_yunnan','banner'),
  x_gate:rm('외성 문','s',C4,[['iron',5,5],['iron',9,5],['maskB',4,3],['maskB',10,3]],[['iron',7,5],['maskE',4,5],['maskE',10,5],['maskB',7,3]]),
  x_yard:rm('연병장','s',S4,[['iron',4,5],['iron',10,5],['iron',7,3]],[['iron',5,5],['iron',9,5],['maskS',4,3],['maskS',10,3],['maskE',7,7]]),
  x_hall:rm('술사의 방','s',S4,[['maskS',4,4],['maskS',10,4],['maskS',7,3],['iron',7,6]],[['maskS',3,3],['maskS',11,3],['maskE',5,6],['maskE',9,6],['iron',7,4]]),
  x_wall:rm('성벽 위','s',R4,[['maskB',3,3],['maskB',11,3],['maskB',7,3],['iron',5,7],['iron',9,7]],[['maskE',4,4],['maskE',10,4],['iron',7,5],['maskB',4,7],['maskB',10,7]]),
  B_guangxi:boss('장군의 누각','b_guangxi','banner'),G_1:boss('신병총','g1','banner'),G_2:boss('신병총','g2','banner'),G_3:boss('신병총','g3','banner'),G_4:boss('신병총','g4','banner'),G_5:boss('신병총','g5','banner'),G_6:boss('신병총','g6','banner'),G_7:boss('신병총','g7','banner'),G_8:boss('신병총','g8','banner'),G_9:boss('신병총','g9','banner'),G_10:boss('신병총','g10','banner'),G_11:boss('빈칼의 방','g11','banner'),B_week:boss('검귀의 폐관동','b_week','banner')})}
/* x·y 지도 그림 위 자리(%) · rec 던전 권장 레벨 · frag 던전에서 나오는 보구 조각 계열(any = 그때그때 아무 계열) · spec 특산 · sp 들판 적 열두 자리(가까운 곳→먼 곳) · elite 들판 정예 */
const REGION={
  shaanxi:{n:'섬서',fn:'녹림 어귀',tn:'청석촌',x:38,y:24,rec:5,frag:'dao',spec:'s_shaanxi',mg:'m_lo',nb:['henan','hubei','sichuan'],
    dun:{n:'녹림 산채',rooms:['wolves','archers','snakes','masters'],boss:'boss'},sp:['wolf','wolf','wolf','boar','snake','snake','thug','thug','archer','monk','thug','archer'],elite:'monk',
    north:['pine','pine','maple'],south:['oak','oak','plum','bamboo'],ponds:[[27,28,4.5,3.5],[6,36,2.6,2]]},
  henan:{n:'하남',fn:'숭산 기슭',tn:'등봉 고을',x:66,y:28,rec:7,frag:'buddha',spec:'s_henan',mg:'m_lo',nb:['shaanxi','hubei'],mir:1,
    dun:{n:'숭산 도적굴',rooms:['h_dogs','h_bandits','h_range','h_monks'],boss:'B_henan'},sp:['dog','dog','dog','boar','dog','boar','thug','thug','archer','monk','thug','archer'],elite:'monk',
    north:['maple','maple','pine'],south:['maple','oak','oak'],ponds:[[28,30,3.5,2.5]],
    pal:{grass:['#8a9a46','#98a84f','#a8b659','#788a3c','#c0cc6c'],dgrass:['#6c7a39','#788640','#849248','#5e6c33','#9aa652']}},
  hubei:{n:'호북',fn:'무당산 기슭',tn:'양양 고을',x:58,y:48,rec:9,frag:'sword',spec:'s_hubei',mg:'m_mid',nb:['shaanxi','henan','sichuan','hunan'],
    dun:{n:'장강 수채',rooms:['u_dock','u_tower','u_reed','u_hold'],boss:'B_hubei'},sp:['boar','snake','boar','pirate','pirate','harpoon','pirate','pirate','harpoon','daoist','pirate','harpoon'],elite:'pirate',
    north:['pine','pine','pine','bamboo'],south:['pine','oak','bamboo'],dens:.1,ponds:[[27,29,5,4],[6,36,3,2.4],[29,40,3,2]],cliffs:[[0,10,6,3],[29,23,7,3],[24,8,4,2]],
    pal:{grass:['#4a9058','#57a064','#66b070','#3c7e4a','#86c890'],dgrass:['#356e45','#3e7a4e','#488658','#2c603b','#5a9a68']}},
  sichuan:{n:'사천',fn:'촉도',tn:'성도 고을',x:26,y:54,rec:12,frag:'outer',spec:'s_sichuan',mg:'m_mid',nb:['shaanxi','hubei','guizhou'],mir:1,
    dun:{n:'독룡굴',rooms:['c_nest','c_lab','c_bamboo','c_shrine'],boss:'B_sichuan'},sp:['viper','viper','boar','thug','viper','poisoner','thug','poisoner','archer','monk','poisoner','daoist'],elite:'poisoner',
    north:['bamboo','bamboo','pine'],south:['bamboo','bamboo','oak'],dens:.12,ponds:[[27,29,3,2.4]],cliffs:[[0,10,7,3],[28,22,8,3],[0,26,4,3],[24,8,4,2]],
    pal:{grass:['#3f8a4a','#4a9a56','#58aa62','#32763c','#78c47e'],dgrass:['#2c6a3a','#357644','#3f824e','#245c31','#52965c']}},
  hunan:{n:'호남',fn:'동정호 변',tn:'악양 포구',x:60,y:70,rec:15,frag:'demon',spec:'s_hunan',mg:'m_hi',nb:['hubei','guizhou','guangxi'],
    dun:{n:'사도련 분타',rooms:['n_gate','n_den','n_hall','n_pier'],boss:'B_hunan'},sp:['snake','sadoG','sadoG','sadoG','harpoon','sadoG','sadoB','sadoB','archer','sadoB','sadoB','harpoon'],elite:'sadoB',
    north:['oak','plum','maple'],south:['plum','oak','oak','bamboo'],ponds:[[28,28,6,5],[5,36,3.4,2.6],[30,40,4,2.4],[4,18,3,2.2]],
    pal:{grass:['#62a650','#70b45a','#80c266','#52943f','#a0d67c'],dgrass:['#467e3f','#508a48','#5c9652','#3c7036','#70a862']}},
  guizhou:{n:'귀주',fn:'귀주 협곡',tn:'귀양 산마을',x:36,y:78,rec:18,frag:'any',spec:'s_guizhou',mg:'m_hi',nb:['sichuan','hunan','yunnan','guangxi'],mir:1,
    dun:{n:'혈교 분타',rooms:['g_cave','g_altar','g_cell','g_hall'],boss:'B_guizhou'},sp:['viper','viper','thug','bloodC','viper','bloodC','bloodC','bloodW','bloodC','bloodW','bloodW','bloodC'],elite:'bloodW',
    north:['pine','pine','maple'],south:['pine','maple','oak'],dens:.09,ponds:[[6,36,2.4,2]],cliffs:[[0,10,7,4],[28,22,8,4],[0,27,5,3],[24,8,4,2],[30,31,6,3]],
    pal:{grass:['#57784a','#628452','#6e905c','#48673e','#86a66e'],dgrass:['#3f5c3a','#486642','#52704a','#365230','#647f58']}},
  yunnan:{n:'운남',fn:'차밭 산길',tn:'대리 고을',x:15,y:90,rec:22,frag:'any',spec:'s_yunnan',mg:'m_hi',nb:['guizhou','sichuan','guangxi'],
    dun:{n:'가면 공방',rooms:['y_tea','y_work','y_store','y_stage'],boss:'B_yunnan'},sp:['panther','viper','panther','maskA','maskB','maskA','maskA','maskB','maskS','maskA','maskE','maskB'],elite:'maskE',
    north:['bamboo','pine','pine'],south:['bamboo','bamboo','plum'],dens:.11,ponds:[[27,29,3.4,2.6],[5,36,2.6,2]],cliffs:[[0,10,6,3],[29,22,7,3],[24,8,4,2]],
    pal:{grass:['#5a9a6a','#66a876','#74b684','#4c885c','#96cc9e'],dgrass:['#3f7654','#48825e','#528e68','#366a4a','#68a47a']}},
  guangxi:{n:'광서',fn:'계림 강변',tn:'계림 나루',x:58,y:90,rec:27,frag:'any',spec:'s_guangxi',mg:'m_hi',nb:['guizhou','hunan','yunnan'],mir:1,
    dun:{n:'무면회 외성',rooms:['x_gate','x_yard','x_hall','x_wall'],boss:'B_guangxi'},sp:['panther','maskB','iron','maskA','maskS','iron','maskE','maskB','iron','maskS','maskE','iron'],elite:'iron',
    north:['pine','oak','pine'],south:['oak','plum','bamboo'],dens:.08,ponds:[[27,28,6,4.5],[5,36,3.2,2.4],[30,40,3.6,2.2],[4,17,3,2.2]],cliffs:[[0,10,5,4],[30,22,6,4],[0,27,4,3],[24,8,4,2],[31,32,5,3]],
    pal:{grass:['#6a8f5a','#769c64','#84aa70','#5a7e4c','#a2c088'],dgrass:['#4a6c48','#547850','#5e845a','#3f603e','#72946a']}}};
const REG_ORDER=Object.keys(REGION).sort((a,b)=>REGION[a].rec-REGION[b].rec);
/* 재료를 얻는 곳(대장간에서 보여 준다) */
function matSrc(k){const a=[];for(const r of REG_ORDER){const R=REGION[r];if(R.spec===k)a.push(R.n+' 들판(줍기)·'+R.dun.n);else if(R.mg===k)a.push(R.dun.n+'('+R.n+')');else if(k==='f_'+R.frag||(R.frag==='any'&&k.slice(0,2)==='f_'))a.push(R.dun.n+'('+R.n+')')}
  if(k.slice(0,2)==='m_')return a.join(' · ')+(k==='m_hi'?' · 상급 던전 전부':' — 상급이면 훨씬 많이')+' · 무극천 · 대장간에서 서로 바꿀 수 있다';
  return a.length?a.join(' · '):k==='insight'?'초빙에서 가진 사람이 또 나올 때(★3 1 · ★4 3 · ★5 10) · 주간 토벌 · 무극천 수문장 — 편성 창 「수련」에 쓴다':k==='steel'?'모든 던전':'모든 던전 · 들판의 적'}

/* ── 무극천(끝없는 탑): 층마다 방 하나. 5층마다 우두머리. 적 레벨은 층을 따라 오른다 ── */
const TOWER_ROOMS=Object.keys(ROOMS).filter(k=>!ROOMS[k].big).sort(),TOWER_BOSS=Object.keys(ROOMS).filter(k=>ROOMS[k].big&&k!=='B_week'&&k!=='B_yunnan'&&k!=='B_guangxi'&&k[0]!=='G').sort().concat(['B_yunnan','B_guangxi']);
const towerLv=f=>Math.round(3+f*1.5);
/* 높은 층(51층~): 적 체력이 층마다 5%씩 더 붙고, 제한 시간이 생긴다 — 적 체력이 레벨에 비해 느리게 올라 높은 층이 "피하기만 잘하면 되는 곳"이 되어 있었다(자동 조작 측정: 보통 육성도 71층을 54초에 깸). 사용자 요청 12/4. 수치는 추정 */
const TOWER_HARD=50,towerHp=f=>f>TOWER_HARD?1+.05*(f-TOWER_HARD):1,towerLimit=f=>f>TOWER_HARD?(f%5===0?150:90):0;
function towerMap(f){const boss=f%5===0,key=boss?TOWER_BOSS[(f/5-1)%TOWER_BOSS.length]:TOWER_ROOMS[Math.floor(hash(f,7,3)*TOWER_ROOMS.length)%TOWER_ROOMS.length];
  const m=roomMap(key,0,1,towerLv(f));m.tower=f;m.idx=f-1;m.name='무극천 '+f+'층'+(boss?' · 수문장':'');return m}
/* ── 주간 토벌: 세 단계. 단계마다 일주일에 한 번 큰 보상 ── */
const WEEK_TIER=[{n:'하',lv:12,tix:8,ins:3,mat:{m_mid:4,steel:10}},{n:'중',lv:22,tix:12,ins:6,mat:{m_hi:3,m_mid:4}},{n:'상',lv:32,tix:20,ins:10,mat:{m_hi:8}}];
function tombMap(i){const T=TOMB[i],m=roomMap('G_'+(i+1),0,1,T[2]);m.tomb=i;m.name='신병총 · '+ENEMY[T[0]].n;return m}
function weekMap(t){const m=roomMap('B_week',0,1,WEEK_TIER[t].lv);m.week=t;m.name='검귀의 폐관동 · '+WEEK_TIER[t].n;return m}
/* 우두머리 고유 패턴(12/4): 바닥 예고 공격 세 가지 — rain 여러 자리에 차례로 떨어진다 · cross 우두머리에서 십자(+ 이어서 ×)로 뻗는다 · chase 내가 선 자리를 따라 연달아 터진다.
   ph:1 이라 분노(체력 절반 아래)했을 때, 합동 토벌, 무극천 31층부터만 쓴다 → 초반 던전의 첫 인상은 그대로다. 수치는 추정 */
{const add=(k,o)=>{const E=ENEMY[k];if(E&&E.pats)E.pats.push(Object.assign({ph:1,w:.5,rec:.45,cd:1.5},o))},
  rain=(say,col,n,r)=>({k:'rain',say,col,n:n||5,r:r||22,spread:74,hw:.85,gap:.17,mul:1}),cross=(say,col,sec)=>({k:'cross',say,col,len:190,wid:18,hw:.8,mul:1.1,second:sec?1:0,aim:1}),chase=(say,col,n)=>({k:'chase',say,col,n:n||4,r:24,hw:.7,gap:.42,mul:1});
 add('boss',rain('낙석!','#c8a070'));add('b_henan',cross('사방참!','#ff9a6a'));add('b_hubei',chase('물기둥!','#6ab8ff'));add('b_sichuan',rain('독우(毒雨)!','#8fe36a',6));
 add('b_hunan',cross('암영참!','#b08aff',1));add('b_guizhou',chase('혈조(血爪)!','#ff4a5a',5));add('b_yunnan',rain('칼춤!','#d8a0ff',7,20));add('b_guangxi',cross('파군(破軍)!','#ffd24a',1));
 add('g1',cross('설검 십자!','#a0e0ff',1));add('g2',chase('진각!','#ffc24a'));add('g3',cross('광란!','#ff5a4a',1));add('g4',rain('만독우!','#8fe36a',7));add('g5',chase('수뢰!','#6ab8ff',5));
 add('g6',rain('벽력!','#ffe45a',6,24));add('g7',cross('참룡!','#ffd24a',1));add('g8',rain('천수!','#d8a0ff',8,19));add('g9',chase('연환각!','#ffc24a',5));add('g10',cross('검성의 십자!','#ffffff',1));add('g10',chase('유성검!','#aef0ff',5));
 add('b_week',cross('귀검 십자!','#b0b8ff',1));add('b_week',rain('검우(劍雨)!','#b0b8ff',6))}
