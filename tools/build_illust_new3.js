// illust_new3.html 만들기: 신규 ★5 3기 15명(new5c.js)만 담은 일괄 생성 페이지. 틀은 illust_tpl.html 그대로, 저장소·묶음 이름만 따로(예전 45장과 섞이지 않게).
const fs=require('fs'),P=__dirname+'/../',N=require('./new5c.js');
const list=N.map(c=>({id:c.id,n:c.n,sect:c.sect,star:5,sex:c.sex,look:c.look}));
let h=fs.readFileSync(__dirname+'/illust_tpl.html','utf8');const rep=(a,b)=>{if(!h.includes(a))throw new Error('틀에서 못 찾음: '+a);h=h.split(a).join(b)};
rep('/*CHARS*/',JSON.stringify(list));rep("indexedDB.open('gf_illust',1)","indexedDB.open('gf_illust_new3',1)");rep('gangho-illust.zip','gangho-illust-new3.zip');rep('<h1>일러스트 한꺼번에 만들기</h1>','<h1>신규 ★5 3기 15명 일러스트 만들기</h1>');
fs.writeFileSync(P+'illust_new3.html',h);console.log('illust_new3.html ·',list.length,'명 ·',Math.round(fs.statSync(P+'illust_new3.html').size/1024),'KB');
