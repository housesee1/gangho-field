// illust.html 만들기: 인물 명단(src/15_chars.js)과 생김새(looks.js)를 illust_tpl.html에 넣는다
const fs=require('fs'),P=__dirname+'/../';const {A}=require(P+'bot.js'),L=require('./looks.js');
const list=A.CHAR_IDS.map(id=>{const c=A.CHARS[id];if(!L[id])throw new Error('생김새 없음: '+id);return{id,n:c.n,sect:c.sect,star:c.star,sex:c.sex,look:L[id]}});
fs.writeFileSync(P+'illust.html',fs.readFileSync(__dirname+'/illust_tpl.html','utf8').replace('/*CHARS*/',JSON.stringify(list)));console.log('illust.html ·',list.length,'명 ·',Math.round(fs.statSync(P+'illust.html').size/1024),'KB');
