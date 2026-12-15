// video_awake.html 만들기: 풀돌 각성 영상. 시작 = 지금 일러스트(video_v2_src/<id>.jpg), 끝 = 페이지에서 인물마다 고르는 각성 그림. 받는 이름 awake_<id>.mp4
const fs=require('fs'),P=__dirname+'/../',M=require('./motions_awake.js');
const L=[['maeseolhwa','매설화','화산'],['wicheongrang','위청랑','종남'],['yusoyo','유소요','무당'],['bangsohong','방소홍','소림'],['jeonghye','정혜','아미'],['noeso','뇌소','곤륜'],['cheongseong5','청아','청성'],['danchaeun','단채운','점창'],['gongdong5','금아','공동'],['heukryeon','흑련','천마신교'],['blood5','적령','혈교'],['jeoneunja','전은자','사도련'],['ice5','설리','북해빙궁'],['beggar5','소소','개방'],['tang5','당화린','사천당가']];
const list=L.map(([id,n,sect])=>({id,n,sect,file:'awake_'+id+'.mp4',p:M[id],img:'data:image/jpeg;base64,'+fs.readFileSync(P+'video_v2_src/'+id+'.jpg').toString('base64'),end:fs.existsSync(P+'illust_v2/awake/'+id+'.jpg')?'data:image/jpeg;base64,'+fs.readFileSync(P+'illust_v2/awake/'+id+'.jpg').toString('base64'):''}));
let h=fs.readFileSync(__dirname+'/video_v2_tpl.html','utf8');const rep=(a,b)=>{if(!h.includes(a))throw new Error('틀에서 못 찾음: '+a);h=h.split(a).join(b)};
rep('/*H1*/강호열전 등장 영상 만들기','강호열전 풀돌 각성 영상 만들기');rep('/*INTRO*/확정한 15인 그림으로 뽑기 등장 영상을 만든다. 시작 장면과 끝 장면을 같은 그림으로 지정하므로, 영상이 끝나면 게임의 멈춘 그림으로 끊김 없이 이어진다.','지금 그림에서 시작해 각성한 모습으로 변하는 영상을 만든다. 확정한 각성 그림 15장이 끝 장면으로 이미 들어 있다. 다른 그림으로 바꾸려면 「각성 그림 고르기」를 쓴다.');
rep('<title>강호열전 등장 영상 만들기</title>','<title>강호열전 풀돌 각성 영상 만들기</title>');
rep('/*CFG*/{"db":"gf_video_v2","pend":"gfv2_pend","zip":"gangho-video-v2.zip","awake":false}','{"db":"gf_video_awake3","pend":"gfaw3_pend","zip":"gangho-video-awake.zip","awake":true,"old":["gf_video_awake"],"oldPend":["gfaw_pend"]}');
rep('<label><input type="checkbox" id="useEnd" checked style="width:auto"> 끝 장면을 같은 그림으로 지정한다 (끊김 방지)</label>','<input type="checkbox" id="useEnd" checked style="display:none">');
rep('① 아래에서 한 명만 「만들기」로 시험한다 → ② 마음에 들면 「남은 것 전부 만들기」','① 한 명만 「만들기」로 시험한다 → ② 마음에 들면 「남은 것 전부 만들기」');
rep('<option value="6">6초</option>','<option value="6" selected>6초</option>');
h=h.replace('/*ITEMS*/[]',()=>JSON.stringify(list)).replace('/*COMMON*/""',()=>JSON.stringify(M._common));
fs.writeFileSync(P+'video_awake.html',h);console.log('video_awake.html ·',list.length,'명 ·',Math.round(fs.statSync(P+'video_awake.html').size/1024),'KB');
