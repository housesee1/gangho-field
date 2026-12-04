// video_new3.html 만들기: 신규 ★5 가운데 재료 그림(video_fg/<id>.webp)이 있는 사람만. 배경은 저번에 만든 문파 배경(video_bg/<문파>.jpg)을 미리 넣어 둔다(다시 만들 필요 없음).
const fs=require('fs'),P=__dirname+'/../',N=require('./new5c.js'),M=require('./motions.js'),MN=require('./motions_new3.js');
const list=[],miss=[];
for(const c of N){const f=P+'video_fg/'+c.id+'.webp';if(!fs.existsSync(f)){miss.push(c.n);continue}if(!MN[c.id])throw new Error('움직임 글 없음: '+c.id);const b=P+'video_bg/'+c.sk+'.jpg';
  list.push({id:c.id,file:'char_'+c.id+'.mp4',n:c.n,sect:c.sect,kind:'i2v',p:MN[c.id],col:c.c,bgp:M._bg[c.sk],fg:'data:image/webp;base64,'+fs.readFileSync(f).toString('base64'),bg0:fs.existsSync(b)?'data:image/jpeg;base64,'+fs.readFileSync(b).toString('base64'):null})}
let h=fs.readFileSync(__dirname+'/video_tpl.html','utf8');const rep=(a,b)=>{if(!h.includes(a))throw new Error('틀에서 못 찾음: '+a);h=h.split(a).join(b)};
rep("indexedDB.open('gf_video',1)","indexedDB.open('gf_video_new3',1)");rep('gangho-video.zip','gangho-video-new3.zip');rep('<h1>영상 한꺼번에 만들기</h1>','<h1>신규 ★5 3기 영상 만들기</h1>');rep("'gf_vpend'","'gf_vpend_new3'");
rep("textContent='배경 있음'}","textContent='배경 있음'}for(const c of IT)if(c.bg0&&!bg[c.id]&&$('bs_'+c.id)){bg[c.id]=c.bg0;$('bs_'+c.id).className='st ok';$('bs_'+c.id).textContent='배경 있음 (저번 문파 배경)'}");
h=h.replace('/*ITEMS*/',()=>JSON.stringify(list)).replace('/*COMMON*/',()=>JSON.stringify(M._common)).replace('/*GCOMMON*/',()=>JSON.stringify(M._gcommon)).replace('/*GATE*/',()=>JSON.stringify(M._gate)).replace('/*BGCOMMON*/',()=>JSON.stringify(M._bgcommon));
fs.writeFileSync(P+'video_new3.html',h);console.log('video_new3.html ·',list.length,'명 ·',Math.round(fs.statSync(P+'video_new3.html').size/1024),'KB',miss.length?'· 그림이 아직 없는 사람: '+miss.join(' '):'');
