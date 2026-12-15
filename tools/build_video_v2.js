// video_v2.html 만들기: 확정 15인(illust_v2/final) 그림을 시작·끝 장면으로 쓰는 등장 영상 일괄 페이지.
//   node tools/build_video_v2.js   (그림은 미리 python3 tools/video_v2_src.py 로 video_v2_src/<id>.jpg 를 만들어 둔다)
const fs=require('fs'),P=__dirname+'/../',M=require('./motions_v2.js');
const L=[['maeseolhwa','매설화','화산'],['wicheongrang','위청랑','종남'],['yusoyo','유소요','무당'],['bangsohong','방소홍','소림'],['jeonghye','정혜','아미'],['noeso','뇌소','곤륜'],['cheongseong5','청아','청성'],['danchaeun','단채운','점창'],['gongdong5','금아','공동'],['heukryeon','흑련','천마신교'],['blood5','적령','혈교'],['jeoneunja','전은자','사도련'],['ice5','설리','북해빙궁'],['beggar5','소소','개방'],['tang5','당화린','사천당가']];
const list=L.map(([id,n,sect])=>{if(!M[id])throw new Error('움직임 글 없음: '+id);return{id,n,sect,file:'char_'+id+'.mp4',p:M[id],img:'data:image/jpeg;base64,'+fs.readFileSync(P+'video_v2_src/'+id+'.jpg').toString('base64')}});
let h=fs.readFileSync(__dirname+'/video_v2_tpl.html','utf8');
h=h.replace('/*H1*/','').replace('/*INTRO*/','');
h=h.replace('/*ITEMS*/[]',()=>JSON.stringify(list)).replace('/*COMMON*/""',()=>JSON.stringify(M._common));
fs.writeFileSync(P+'video_v2.html',h);console.log('video_v2.html ·',list.length,'명 ·',Math.round(fs.statSync(P+'video_v2.html').size/1024),'KB');
