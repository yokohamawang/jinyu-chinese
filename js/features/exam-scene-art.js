/* Shared illustration renderer. It receives a curated description for each sentence;
   it has no link to course playback, question scoring or progress. */
(()=>{'use strict';
const R=(x,y,w,h,r,f,s='none',a=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" opacity="${a}"/>`;
const C=(x,y,r,f,s='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}"/>`;
const E=(x,y,rx,ry,f,a=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${a}"/>`;
const P=(d,f='none',s='none',w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const G=(x,y,z,b)=>`<g transform="translate(${x} ${y}) scale(${z})">${b}</g>`;
const navy='#344963', oat='#f7e7c4', white='#fff6de', copper='#b4745b', gold='#e7a966', teal='#567f78', pine='#3c645a', red='#c66d5c', blue='#6086a7', pale='#b9cfcb', ink='#3c4854', cream='#f9f1db';
const outline=(d,f)=>P(d,f,ink,2);
const bag=c=>R(-36,-26,72,65,18,c,ink)+P('M-14-25q0-18 14-18t14 18 M-33 5h66', 'none',ink,4)+R(-18,9,37,15,5,white);
const book=(c=teal)=>outline('M-48-25 39-30 50-20v48l-89 5-9-9Z',c)+P('M-40 24 47 19v8l-86 5Z',white)+P('M-29-17l50-3m-49 14 44-3','none',white,3);
const shirt=c=>outline('M-25-37-50-21-40 2-27-3v43h54V-3l13 5 10-23-25-16-12 4q-13 13-26 0Z',c)+P('M-15-32q15 15 30 0m-15 11v58','none','#8c938f',2)+R(8,-7,13,13,3,'none','#969c95');
const shoe=(c=red)=>outline('M-41 5q12-9 15-32l19-6L4-16l22 8q21 5 21 20v13h-89Z',c)+R(-45,17,94,11,6,white)+P('m-17-14 18 5m-21 3 21 5','none',white,3);
const cup=(c=teal,drink='#9b663b')=>P('M30-23q39-13 34 12-3 16-27 16','none',c,9)+outline('M-37-27h73L26 22q-4 9-25 9t-25-9Z',c)+E(0,-25,36,8,drink)+P('M-43 37h88','none','#9a7e64',5);
const apple=(c=red)=>outline('M0-25c-51-31-46 47-14 60Q-2 40 0 35q12 5 18-1c32-15 29-86-18-59Z',c)+P('M-1-24q-3-13 3-23','none',pine,4)+P('M1-29q3-17 21-11-6 12-21 11Z',teal);
const cloud=()=>E(0,13,50,18,'#e3e7e5')+C(-26,3,22,'#e8e9e4')+C(3,-8,30,'#eef0e9')+C(30,1,21,'#e9ece8');
const bench=()=>R(-56,-24,112,15,4,copper)+R(-56,-2,112,15,4,copper)+R(-62,15,124,11,4,'#9e6d55')+P('M-48-26v62 M48-26v62','none',ink,5);
const desk=()=>R(-62,-26,124,13,5,'#a66f55')+R(-51,-12,102,16,3,'#bc8c68')+P('M-47 0v43M47 0v43','none','#775941',8);
const chair=()=>R(-31,-41,62,28,6,'#b98162')+R(-39,9,78,10,5,'#a76e52')+P('M-25-13v51M25-13v51','none','#775941',7);
const label=(x,y,str,size,color=ink,weight=680)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="${size}" font-weight="${weight}">${xml(str)}</text>`;
function calendar(mark=''){
 const [kind,value,day]=mark.split(':');
 const month=kind==='month'?Number(value):0;
 const dates=month>0?31:kind==='month'?30:31;
 const offset=kind==='month'?(month?4:5):0;
 let out=R(-135,-102,281,217,20,'#344963','none',.18)+R(-143,-110,281,217,20,'#fffdf5','#52736c')+
  R(-143,-110,281,40,17,'#285b53')+R(-143,-92,281,22,0,'#285b53')+
  [-93,88].map(x=>C(x,-101,9,'#d6e2d5')+P(`M${x} -116v15`,'none','#e6b56b',6)).join('')+
  label(-2,-83,month?month+'月':'カレンダー',19,'#fff5da',780);
 for(let col=0;col<7;col++){
   const x=-116+col*38, on=kind==='weekday'&&Number(value)===col;
   if(on)out+=R(x-16,-66,32,168,10,'#ead8aa');
   out+=label(x,-48,['月','火','水','木','金','土','日'][col],17,col===6?'#a63d33':col===5?'#255384':'#315d53',740);
 }
 for(let i=1;i<=dates;i++){
   const j=i-1+offset,x=-116+(j%7)*38,y=-24+23*Math.floor(j/7);
   const on=kind==='month'&&i===Number(day);
   if(on)out+=R(x-16,y-18,32,23,7,'#22695d');
   out+=label(x,y,String(i),20,on?'#fff':j%7===6?'#a63d33':'#293d4a',720);
 }
 return out;
}
const key=()=>C(-25,-9,15,gold,ink)+C(-25,-9,6,white)+P('M-14-3 38 26m-12-7 5-8m-17 3 5-8','none',gold,10);
const rail=c=>outline('M-60-15Q-55-30-36-30h63q23 0 43 30v17H-60Z',c)+R(-49,-20,80,18,6,'#cce0df')+P('M-55 12H67','none',white,4)+C(-35,21,7,ink)+C(44,21,7,ink)+P('M-72 33H73','none','#696e73',4);
const bus=c=>R(-62,-30,124,56,13,c,ink)+R(-52,-20,104,22,4,'#cfe2d9')+P('M-24-20v22m26-22v22m27-22v22m-87 9H58','none',ink,3)+C(-36,26,10,ink)+C(37,26,10,ink)+C(-35,26,4,white)+C(37,26,4,white);
const building=(c=blue)=>R(-54,-37,108,77,4,c,ink)+R(-13,9,27,32,3,white)+R(-39,-15,20,18,3,white)+R(19,-15,20,18,3,white);
const home=()=>building(teal)+outline('M-63-32 0-70 63-32Z',red);
const trees=()=>P('M-35 42v-43M18 42v-66','none','#977963',7)+C(-36,-11,25,'#80a28a')+C(19,-27,34,pine)+C(26,-35,19,'#80a28a');
const windows=()=>R(-70,-48,140,91,8,'#b8d4d5',ink)+P('M0-45v84 M-64 0H64','none',white,4)+P('M-62 29Q-19-4 18 28 43 8 62 18v20H-62Z','#91a892');
const recipe={
 book:()=>book(),dictionary:()=>book(red)+P('M-9-6v20m-10-9H2','none',white,3),bag:()=>bag(blue),case:()=>bag(copper)+R(-45,-25,90,62,8,copper,ink)+P('M-25-22V34M25-22v56','none',oat,5),
 shirt:()=>shirt('#dfae87'),blueshirt:()=>shirt(blue),whiteshirt:()=>shirt(white),blackshirt:()=>shirt(ink),coat:()=>shirt(teal),pants:()=>outline('M-32-40h64l5 80H8L0-13-8 40h-29Z',blue),
 shoes:()=>shoe(),shoesbig:()=>G(0,0,1.22,shoe(blue)),apple:()=>apple(),fruit:()=>G(-32,9,.8,apple(gold))+G(0,-10,.94,apple(red))+G(31,9,.8,apple('#86a37c')),
 milk:()=>outline('M-26-21-13-41h33l15 19v59h-61Z',white)+P('M-25-21h59m-11-16v14m-44 40h54','none',blue,9)+C(5,0,8,blue),
 tea:()=>cup(teal,'#a8874c')+P('M-9-42Q-19-53-10-61m20 19q-10-11 0-19','none','#aa9690',3),
 coffee:()=>cup(copper,'#634d42'),cup:()=>cup(blue,'#d9cec1'),water:()=>R(-21,-34,42,74,11,'#a5cbd9',ink)+R(-13,-46,26,15,3,blue)+R(-16,-7,32,26,4,white),
 bread:()=>outline('M-53 17q6-46 46-53q38-4 58 41 4 12-16 20l-65 8Q-53 31-53 17Z',gold)+P('M-24-13l13 10M-3-21 11-9M18-17l13 12','none',white,5),
 noodle:()=>E(0,-6,57,18,white)+P('M-57-5q12 38 57 38t57-38','white',ink,2)+P('M-30-10q10-12 20 0t20 0 20 0M-24-5q10-12 20 0t20 0 20 0','none',gold,4)+P('M-19 0 39-51M-12 3 50-45','none','#916b50',4),
 plate:()=>E(0,7,60,28,'#e5eee8')+E(0,7,45,20,white)+E(0,8,37,14,'#e9d7b6'),chop:()=>P('M-37 19l74-39m-68 52 71-43','none',copper,6),
 chili:()=>outline('M-41-16Q-8-3 33-21 20 18-28 23L-47 15q25 0 6-31Z',red)+P('M35-21q11 1 15 13','none',pine,4),
 pan:()=>E(-6,12,50,21,ink)+E(-6,7,42,14,'#a9856a')+P('M35 9l44-20','none',ink,10)+C(-13,6,8,gold)+C(10,2,8,red),
 sugar:()=>R(-24,-19,36,35,4,white,'#c6bba5')+R(1,-1,30,32,4,cream,'#b7a996'),
 desk,chair,bench,calendar,key,trees,window:windows,house:home,
 bed:()=>R(-64,-11,128,46,9,teal,ink)+R(-61,-18,42,20,7,white)+R(-26,-14,86,39,7,'#88a598')+P('M-63-37v77m124-3v8','none',copper,6),
 door:()=>R(-39,-69,78,121,7,'#566d70')+outline('M-38-66 14-48 14 52h-52Z','#aa8260')+C(5,1,5,white)+P('M-47 53H48','none',copper,4),
 train:()=>rail(teal),bus:()=>bus(gold),taxi:()=>outline('M-54 8-43-9-24-27H21L43-8 59 1v24H-55Z',gold)+R(-26,-24,52,17,4,pale)+C(-30,23,10,ink)+C(37,23,10,ink)+R(-8,-34,22,6,3,white),
 plane:()=>outline('M-63-3Q-2-18 40-12 58-13 70 0L46 7l-30-2-39 29-7-3 22-26-38 2-18 9-5-4 13-15-11-20 6-2Z',white)+P('M20-7l20 1','none',blue,4),
 bike:()=>C(-38,8,24,'none',ink)+C(40,8,24,'none',ink)+P('M-38 8 0 4 39 8 18-24-10-24-38 8 0 4-21-32M18-24l9-10 14-2m-73 4h21','none',red,5),
 railpin:()=>R(-41,-28,82,38,7,blue,ink)+P('M0 10v34M-28-8h55','none',white,5)+P('M0 11v26','none',ink,5),
 school:()=>building('#bb9479')+R(-26,-55,52,18,4,gold)+P('M0-56v-16l22 2-22 9','none',red,3),
 bank:()=>building('#8797a2')+outline('M-60-38 0-64 60-38Z',white)+C(0,-45,8,gold),
 post:()=>building('#ba7c70')+R(-28,-62,56,24,5,white)+P('M-18-57 0-45 18-57','none',red,3),
 beijing:()=>P('M-67 20h134v18H-67Z',copper)+P('M-48-1h96v20h-96Z',red)+P('M-63 3Q-20-13-15-19h30Q26-6 63 3Z',pine)+P('M-34-17Q-13-24-7-40H7q4 16 27 23Z',teal)+P('M-52 39h106','none',white,4),
 shanghai:()=>R(-44,-35,27,70,3,blue)+R(13,-52,30,86,3,teal)+P('M-2 36V-61','none',ink,5)+C(-2,-26,13,red)+C(-2,-6,9,red)+R(-51,36,112,4,2,copper),
 tower:()=>R(-32,-66,64,108,5,blue)+P('M-16-50h33m-33 19h33m-33 19h33m-33 19h33','none',white,4),towersmall:()=>R(-30,-20,60,61,5,teal)+P('M-14-8h29m-29 17h29m-29 17h29','none',white,4),
 umbrella:()=>outline('M-57-6Q-43-45 0-45T57-6Q30-19 14-5 0-14-13-5-32-16-57-6Z',red)+P('M0-44v70q2 20 15 11','none',ink,4),
 med:()=>R(-49,-29,98,58,11,white,ink)+P('M0-16v32m-17-16h34','none',red,10),
 phone:()=>R(-23,-44,46,88,8,ink)+R(-18,-35,36,64,4,blue)+C(0,35,4,white)+R(-10,-40,20,3,1,white),
 tv:()=>R(-61,-37,122,72,9,ink)+R(-51,-27,102,51,6,blue)+P('M-40 19q18-22 36 0 18-28 44-18v19','none',pale,3)+P('M-25 42h50','none',ink,6),
 screen:()=>R(-66,-41,132,82,5,ink)+R(-58,-33,116,66,4,blue)+P('M-13-19 20 0-13 19Z',white)+P('M-19 48h38','none',ink,5),
 headphones:()=>P('M-46 12v-15a46 46 0 0 1 92 0v15','none',navy,11)+R(-50,-8,22,38,9,copper)+R(28,-8,22,38,9,copper),
 music:()=>P('M-18 17v-51l49-11v51','none',blue,6)+E(-26,18,13,9,blue)+E(22,8,13,9,blue),
 frame:()=>R(-62,-42,124,84,8,copper)+R(-54,-33,108,67,5,oat)+[-27,0,27].map((x,i)=>C(x,-4,10,[teal,blue,red][i])+E(x,16,14,11,[teal,blue,red][i])).join(''),
 cake:()=>R(-49,-11,98,43,11,gold)+E(0,-10,49,12,white)+P('M-25-18v-19m25 19v-23m25 23v-19','none',red,4)+C(-25,-40,4,gold)+C(0,-45,4,gold)+C(25,-40,4,gold),
 board:()=>R(-60,-40,120,71,5,copper)+R(-54,-34,108,58,3,pine)+P('M-39-12h52m-52 11h74','none','#d7e4d8',3),
 paper:()=>R(-47,-41,94,82,7,white,'#bfae97')+P('M-35-19h65m-65 14h54m-54 14h62m-62 14h41','none','#a9a99d',2),
 pen:()=>P('M-44 27 30-37','none',blue,13)+P('M-50 34-42 22','none',ink,4),
 clock:()=>C(0,2,47,'#354b5c')+C(0,0,43,'#fffdf5','#6f7c75')+
  Array.from({length:12},(_,i)=>{const theta=i*Math.PI/6;
   return label(Math.sin(theta)*33,Math.round(-Math.cos(theta)*33+3),String(i||12),9,ink,740);
  }).join('')+C(0,0,3,gold),
 arrowR:()=>P('M-37 0h72M15-18 35 0 15 18','none',teal,7),
 arrowL:()=>P('M37 0h-72m20-18L-35 0l20 18','none',teal,7),
 box:()=>outline('M-46-22 0-40 46-22V29L0 43-46 28Z',gold)+P('M-46-22 0-2l46-20M0-2v45','none',copper,3),
 boxsmall:()=>G(0,16,.63,recipe.box()),
 ticket:()=>R(-58,-24,116,48,8,white,copper)+P('M32-20v40m-71-19h50m-50 13h38','none',copper,3),
 card:()=>R(-52,-29,104,58,9,blue)+R(-41,-18,82,36,5,white)+C(-24,1,10,gold)+P('M-9 0h30','none',blue,4),
 tag:()=>outline('M-45-15-19-36h60v67h-86Z',white)+C(-21,-21,5,copper)+P('M-25 2h50m-50 12h41','none','#b4a18a',3),
 receipt:()=>outline('M-36-42h72v83l-7-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6Z',white)+P('M-23-20h47m-47 14h47m-47 14h37','none','#aa9183',3),
 menu:()=>book(copper)+P('M-12-17v27m-7-28v11m14-11v11m19-12v31','none',white,2),
 basket:()=>P('M-37-4q0-41 37-41t37 41','none',copper,6)+outline('M-55-5h110L44 34h-88Z',gold)+P('M-42 8h84m-75 13h66','none',copper,3),
 scale:()=>R(-42,1,84,40,10,blue,ink)+P('M-56-19h112q-9 21-56 21t-56-21Z',white,ink,2)+R(-15,12,30,14,4,white),
 sun:()=>C(0,0,32,'#f4c67b')+[0,60,120,180,240,300].map(x=>`<g transform="rotate(${x})">${P('M0-39v-11','none','#e7b670',4)}</g>`).join(''),
 moon:()=>P('M19-42A44 44 0 1 0 39 18C4 23-12-11 19-42Z','#f6dda3'),stars:()=>[[-33,-13],[0,-35],[33,-12]].map(([x,y])=>G(x,y,1,P('M0-11 3-3 11 0 3 4 0 12-4 3-12 0-3-3Z',gold))).join(''),
 cloud,rain:()=>cloud()+[-29,0,25].map(x=>P(`M${x} 26l-9 19`,'none',blue,4)).join(''),
 snow:()=>C(0,0,34,'#b9d1d8')+[0,60,120].map(x=>`<g transform="rotate(${x})">${P('M0-26V26m-8-20L0-15l8-5m-16 40L0 15l8 5','none',white,4)}</g>`).join(''),
 fan:()=>C(0,-14,37,'#d7dfd6',blue)+C(0,-14,6,blue)+P('M0-14q-48-18-21-26 15-2 21 26m0 0q37-29 36-9-2 20-36 9m0 0q7 44-9 33-11-15 9-33m0 38v16m-22 3h44',blue,blue,4),
 swim:()=>P('M-63 21q10-7 20 0t20 0 20 0 20 0 20 0 20 0M-63 33q10-7 20 0t20 0 20 0 20 0 20 0 20 0','none',blue,4)+C(24,-6,12,'#c98f71')+P('M-39 12Q-21-16 7 9l11 3m-42-1 5-25 22-14','none',teal,10),
 walk:()=>C(10,-41,11,copper)+P('M7-27-4 2l-28 24m28-24 24 27M4-20l-28 12m29-10 23 13','none',teal,8),
 run:()=>C(24,-37,11,copper)+P('M20-23 3-4l-32-1-13 21m45-20 18 17-21 22M14-15l13 9 16-12','none',red,8),
 ruler:()=>R(-17,-45,34,90,5,gold)+[-30,-17,-4,9,22,35].map((y,i)=>P(`M-15 ${y}h${i%2?10:16}`,'none',ink,2)).join(''),
 head:()=>C(0,-2,29,'#e7b38c')+P('M-22-22q12-21 34-9l-8 16 16-1 6 11','none',ink,7)+P('M-44-19l-11-11m17-7-3-13','none',red,5),
 leg:()=>P('M-18-42 13-5-3 32l29 5','none',blue,15)+P('M23-14l12-8M26 0l18 3','none',red,4),
 hand:()=>P('M-42 12l23-4 13-15 42 1q17 0 14 10l-37 20-29 0-24 12Z','#dba781',ink,2),
 handR:()=>P('M-14 39l-9-26-16-16q-6-10 3-12l19 12v-27q0-11 8-10l4 27 1-34q6-6 10 1l4 33 5-27q8-5 9 3v27l7-14q8-7 11 0L21 37Z','#e5af85',ink,2),
 brokencup:()=>P('M-51-26h42l-8 11 11 12-9 25h-27Z',blue,ink,2)+P('M9 27l14-24L12-9l9-14h32L39 15Z',blue,ink,2)+P('M-9 35l9-11 7 12Z',gold),
 shelves:()=>R(-59,-43,118,85,5,copper)+P('M-54-1H53m-54-11v-25m-13 25v-20m-15 20v-22m50 67V10m13 23V15','none',white,6),
 chart:()=>R(-49,-42,98,84,8,white)+P('M-34-21v47h69','none',blue,3)+P('M-27 16l19-19 18 8 24-27m-17 1 18-2-2 18','none',teal,5),
 quiet:()=>P('M-31-11h16L5-29v58l-20-18h-16Z',blue)+P('M18-9l24 20m-23 0L40-9','none',red,5),
 eye:()=>P('M-49 0Q0-49 49 0 0 49-49 0Z',white,ink,3)+C(0,0,16,blue)+C(0,0,7,ink),
 check:()=>C(0,0,36,'#d1e2cf')+P('M-17 1l12 12 25-30','none',teal,7),
 repeat:()=>P('M-36-2a36 32 0 1 1 7 21m-7-21 18-8m-18 8-8-18','none',teal,6),
 talk:()=>R(-47,-31,93,52,16,white,ink)+P('M-19 19-4 32 1 18Z',white,ink,2)+[-17,0,17].map(x=>C(x,-5,4,teal)).join(''),
 knock:()=>P('M-37-10l17 10m-9-29 17 19m0-30 7 19','none',gold,5),
 heart:()=>P('M0 31C-53 4-54-24-31-28-11-34-2-18 0-13c6-13 18-21 34-15C57-20 49 5 0 31Z',red),
};
const scenePal={
 home:['#ded8c9','#b4a58d','#d6c09e'],door:['#d5ded0','#8f9e8b','#c9b598'],class:['#c6d6d5','#94aca6','#d2b89c'],clinic:['#d9e9e3','#84a8a0','#bdcdbe'],library:['#d9cdb9','#a07b64','#baa58a'],park:['#cbdccf','#85a290','#aeb59a'],office:['#d2d9da','#85949b','#bcb196'],travel:['#cddce0','#88a1aa','#c6bda3'],bed:['#d7ced5','#9c93a1','#b4a4a6'],table:['#ecdec4','#bfa085','#d3b490'],cafe:['#e7d1ba','#ad8974','#d1ab8a'],kitchen:['#e7dcc8','#96a885','#ceb293'],shop:['#dfd6cb','#b2887d','#c0ad9a'],street:['#cbdce4','#809da3','#adb3a4'],station:['#c6d8e3','#7b97a6','#adb9bb'],market:['#e6d8ba','#bd937c','#d2bb99'],airport:['#d6e0e4','#8ba4ae','#bdc2bc'],pool:['#c8dce2','#76adb6','#a9c7d0']};
function background(k,dark,raining){
 const [a,b,c]=scenePal[k]||scenePal.home, indoor=['home','door','class','clinic','library','office','bed','table','cafe','kitchen','shop','market'].includes(k);
 const isRail=['station','travel','airport'].includes(k);
 let s=R(0,0,760,284,0,'url(#kpWall)');
 s+=raining?'':E(160,55,260,119,'#fff2c7',.18);
 if(indoor)s+=P('M45 13v182M707 13v182','none','#fff0d4',3);
 if(indoor){
  s+=R(0,0,760,12,0,b)+P('M98 12V210M650 12v198','none',b,3)+R(0,196,760,88,0,c)+R(0,192,760,7,0,b)+P('M0 253h760m-640-55-32 86m185-86-14 86m173-86 14 86m153-86 38 86','none','#c0a987',2);
  if(k==='library')s+=G(632,102,1.24,recipe.shelves())+G(128,105,1.08,recipe.shelves());
  else if(k==='class')s+=G(608,87,1.36,recipe.board())+G(140,89,.98,windows());
  else if(k==='kitchen')s+=R(426,154,315,44,4,teal)+R(427,146,314,13,5,'#b49378')+G(620,72,.84,windows())+G(510,132,.55,recipe.pan());
  else if(k==='shop'||k==='market'){
   s+=R(351,12,380,42,8,red)+[0,1,2,3,4,5].map((_,i)=>R(367+i*60,13,29,39,4,'#f7ddae')).join('');
   s+=R(409,70,299,102,7,'#fff3d7','#b18366',.78)+P('M411 112h296m-296 43h296','none',copper,5);
   if(k==='market')for(let j=0;j<4;j++)s+=G(442+j*68,97,.46,j%2?recipe.fruit():recipe.basket());
   else s+=G(464,111,.60,shirt('#d3a17d'))+G(565,111,.60,shirt(teal))+G(664,111,.60,shoe(blue));
  }
  else if(k==='cafe'||k==='table')s+=G(627,89,1.12,windows())+R(530,149,220,23,7,copper)+P('M549 173v46m179-46v46','none',copper,5);
  else if(k==='clinic')s+=G(641,82,.75,recipe.med())+R(588,127,125,59,7,'#fff7e2')+P('M601 145h100M603 185v18m95-18v18','none','#88b2a8',4);
  else if(k==='bed')s+=G(616,85,1.02,windows())+G(127,83,.51,recipe.frame())+R(460,125,244,82,16,'#a494aa','none',.35);
  else if(k==='office')s+=G(611,82,.96,windows())+G(127,83,.69,recipe.shelves())+P('M346 1v48 m-17 0h34','none','#d0a679',4);
  else if(k==='door')s+=R(526,25,173,170,16,'#e4cbab','#aa8c70')+G(120,88,.63,windows());
  else s+=G(621,89,1.12,windows())+G(114,81,.6,recipe.frame());
 }else{
  s+=(raining?'':C(590,63,40,dark?'#e5d4b3':'#f5d3a3'))+P('M0 141q100-82 220-7 105-66 248 8 145-61 292 3v139H0Z',b)+P('M0 189q163-55 333 5 200-68 427-10v100H0Z',c)+P('M0 242q249-69 401-22 143 38 359 3v61H0Z',dark?'#77818c':'#d0c5ae');
  if(k==='park')s+=G(102,145,.93,trees())+G(656,148,1.16,trees())+G(701,211,.55,bench());
  if(k==='street')for(let j=0;j<4;j++)s+=G(104+j*171,154,0.64,building(['#ae9e8b',teal,'#b79e8b',blue][j]));
  if(isRail)s+=P('M0 239h760m-760 14h760','none','#79898d',3)+P('M42 162V47h676v115M42 54h676m-514 1v104m179-104v104m179-104v104','none','#eef1e8',7);
  if(k==='pool')s+=R(257,155,503,123,20,'#95bcc9')+P('M276 186h454m-454 28h454m-454 28h454','none','#d7eff0',4);
 }
 return [s,a,b];
}
const jackets={e:'#8d747f',g:red,b:blue,f:teal,m:'#8c7297',t:'#7b886c',d:'#dce9e4',s:'#b48260',p:'#9c8476'};
function actor(role,x,y,z,idx,active,walk,seat,gesture){
 const f=role==='j'?blue:jackets[role]||red, grown='fmtdsej'.includes(role), long='gmej'.includes(role), skin=['#dfa680','#ecc199','#d59c76','#efc7a1'][idx%4], hair=['#35404b','#463b40','#3d3436','#465064'][idx%4];
 const right=gesture==='phone'||gesture==='call'?'M22-48 34-38 28-80':gesture==='pain'?'M22-48 32-30 25-88':gesture==='read'||gesture==='write'||gesture==='cook'?'M22-48 39-15 20-9':active?'M22-48 44-21 23-17':'M22-48 44-21 11 3';
 const hand=gesture==='phone'||gesture==='call'?[28,-80]:gesture==='pain'?[25,-88]:['read','write','cook'].includes(gesture)?[20,-9]:active?[65,-36]:[53,-19];
 let b=E(0,41,36,8,ink,.18)+P(seat?'M-20 6l2 17 23 0m10-17 3 25 15 0':walk?'M-13 5l-13 22-18 7m58-29 7 21 19 7':'M-15 5v31m31-31v31','none',navy,14)
 +P(seat?'M3 28h11m16 9h11':walk?'M-44 34l-8 2m90-1 10 1':'M-16 37h-13m45 0h13','none',ink,8)
 +P('M-23-53Q0-66 23-53l12 66h-70Z',f,ink,2)
 +P('M-20-49l-21 27-13 12 '+right,'none',f,16)
 +C(-55,-10,7,skin)+C(...hand,7,skin)
 +R(-11,-72,22,18,6,skin)+C(-28,-95,7,skin)+C(28,-95,7,skin)+E(0,-97,28,33,skin)
 +P(long?'M-29-91q-8-48 28-45 40 1 31 45l-1 34-15-6 9-34q-19-6-25-18-6 17-29 24v24l-10-6z':'M-30-95q-8-42 27-42 37 0 34 41-14-14-16-23-17 12-42 17Z',hair)
 +C(-10,-97,2.45,ink)+C(10,-97,2.45,ink)+E(-15,-88,5,2.5,'#dc8e79',.6)+E(15,-88,5,2.5,'#dc8e79',.6)+P('M-5-86q6 5 12-1','none','#8e544b',2.5);
 if(role==='d')b+=P('M-16-55 0-44 16-55m-5 23h15M0-22v32','none',teal,2);
 if(role==='s')b+=P('M-18-47v17h36v-17m-36 17-7 39h51l-8-39','#e0c7a7','#a18369',2);
 if(role==='t')b+=P('M-21-101h15v12h-15zM7-101h15v12H7zM-6-96H7','none',ink,1.7);
 return G(x,y,z*(grown?1.0:.90),b);
}
const environments=new Set(Object.keys(scenePal));
const allowed=new Set(Object.keys(recipe));
const xml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const memo=new WeakMap();
function draw(host,scene,dialogueFacts=false){
 if(!host||!Array.isArray(scene))return;
 const signature=scene.join('|')+'|'+dialogueFacts;
 if(memo.get(host)===signature)return;memo.set(host,signature);
 const [type,roles,props,title,fact,visual]=scene;
 if(!environments.has(type))throw Error('Unknown scene palette');
 const items=props.split(',').map(s=>s.split('@'));
 const dateScene=items.some(([id])=>id==='calendar');
 const timeScene=items.some(([id])=>id==='clock');
 const gesture=visual?.startsWith('act:')?visual.slice(4):'';
 const has=id=>items.some(q=>q[0]===id);
 const dark=has('moon')&&!has('sun'),[bg,a,b]=background(type,dark,has('rain'));
 const sw=dark?'#68738b':a;
 let picture=`<svg viewBox="0 0 760 284" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="kpWall" x2="0" y2="1"><stop stop-color="${sw}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`+bg;
 const weather=/^(rain|sun|snow|moon|cloud|stars)$/;
 const prop=id=>{
  if(id==='calendar')return calendar(dialogueFacts?visual:'');
  if(id!=='clock'||!dialogueFacts||!fact)return recipe[id]();
  const time=fact.match(/(\d{1,2}):(\d{2})/);if(!time)return recipe.clock();
  const h=Number(time[1]),m=Number(time[2]);
  return recipe.clock()+`<g transform="rotate(${30*(h%12)+.5*m})">${P('M0 0v-21','none',ink,5)}</g><g transform="rotate(${m*6})">${P('M0 0v-28','none',teal,3)}</g>`+C(0,0,3,ink);
 };
 const wx=items.filter(x=>weather.test(x[0]));
 wx.forEach(([id],i)=>{picture+=G(dateScene?73+i*264:665-i*83,dateScene?47:65,wx.length>1?.65:.86,recipe[id]());});
 if(has('rain')&&!has('sun')&&['street','park','station'].includes(type)){picture+=Array.from({length:18},(_,i)=>P(`M${12+i*42} ${36+(i*49)%117}l-6 13`,'none','#748fa6',2)).join('');}
 const actors=[...roles];
 if(has('blueshirt')&&items.some(x=>x[0]==='blueshirt'&&x[1]==='right')&&actors.length>1)actors[actors.length-1]='j';
 const left=actors.length===4?90:actors.length===3?103:actors.length===2?120:164;
 const spacing=actors.length===4?86:actors.length===3?103:124;
 const walk=has('walk')||has('run')||gesture==='leave';
 const seated=type==='table'||gesture==='read'||gesture==='write'||gesture==='sit';
 const clinical=type==='clinic'&&(has('head')||has('leg')||has('handR'));
 actors.forEach((r,i)=>{
  const x=left+i*spacing,y=seated?196:194,z=dateScene?1.01:actors.length>=3?.91:1.14;
  if(seated)picture+=G(x-16,y+10,.83,chair());
  picture+=actor(r,x,y,z,i,i===0||type==='clinic',walk,seated,clinical&&i===actors.length-1?'pain':gesture);
  if((gesture==='phone'||gesture==='call')&&i===0)picture+=G(x+32,y-93,.32,recipe.phone());
 });
 const objects=items.filter(x=>!weather.test(x[0])&&x[0]!=='calendar');
 // Props connected spatially to the same desk, chair or bag share an anchor.
 const inside=objects.find(x=>x[1]==='inside');
 const anchored=objects.find(x=>x[1]==='top'||x[1]==='under'||x[1]==='beside');
 if(inside||anchored){
  const anchor=(has('desk')?'desk':has('chair')?'chair':has('shelves')?'shelves':'bag');
  const spot=anchor==='desk'?{x:527,y:199}:anchor==='chair'?{x:527,y:204}:anchor==='shelves'?{x:527,y:190}:{x:527,y:196};
  picture+=E(spot.x,243,128,11,ink,.13)+G(spot.x,spot.y,anchor==='bag'?1.15:1.22,recipe[anchor]());
  for(const [id,pos] of objects){
   if(id===anchor)continue;
   if(!allowed.has(id))throw Error(id);
   let [x,y,z]=pos==='top'?[spot.x,anchor==='chair'?spot.y-13:spot.y-41,.61]:pos==='under'?[spot.x,spot.y+24,.66]:pos==='beside'||pos==='right'?[spot.x+122,spot.y+5,.87]:pos==='inside'?[spot.x+7,has('desk')?spot.y+20:spot.y-25,.46]:[spot.x+113,spot.y,.72];
   picture+=G(x,y,z,prop(id));
  }
 }else{
  const spacing=objects.length>2?107:objects.length===2?137:0;
  const center=actors.length>=3?545:529;
  objects.forEach(([id],j)=>{
   if(!allowed.has(id))throw Error(id);
   if(gesture==='phone'&&id==='phone')return;
   let x=center+spacing*(j-(objects.length-1)/2);
   if(dateScene)x=315+j*55;
   const amountScene=has('scale')&&has('apple');
   if(amountScene&&(id==='scale'||id==='apple'))x=504;
   const focus=objects.length===1&&!dateScene;
   const extra=dark?'#b9a4b1':'#fff3d8';
   if(focus)picture+=E(x,157,104,95,extra,.48);
   if(amountScene&&id==='apple')return;
   const symbol=/^(sun|moon|chart|calendar|clock|ear|music|talk|repeat|headphones|heart|check|eye|tag|knock|quiet|arrow|stars)/.test(id);
   const clock=id==='clock';
   const y=clock&&!dateScene?130:symbol?138:196;
   const scale=dateScene?.83:clock?1.55:objects.length>2?.99:objects.length===2?1.19:1.43;
   if(!symbol)picture+=E(x,236,55*scale,8,ink,.12);
   picture+=G(x,y,scale,prop(id));
   if(amountScene&&id==='scale'){
    picture+=G(x-25,y-45,.66,apple())+G(x+21,y-47,.75,apple());
    if(dialogueFacts&&fact?.includes('3斤'))picture+=G(x+2,y-77,.61,apple(gold));
   }
  });
 }
 if(dateScene)picture+=G(556,148,1.24,prop('calendar'));
 if(gesture==='read')picture+=G(left+21,180,.82,book(teal));
 if(gesture==='write')picture+=G(left+29,193,.71,recipe.paper())+G(left+36,174,.46,recipe.pen());
 if(gesture==='cook')picture+=G(left+35,185,.87,recipe.pan());
 if(gesture==='swim')picture+=G(342,219,1.17,recipe.swim());
 if(gesture==='handover')picture+=G(left+73,155,.79,has('dictionary')?recipe.dictionary():book());
 if(dialogueFacts&&fact){
  // These values (dates, counts, prices) are only shown after answering.
  const w=Math.min(420,Math.max(146,[...fact].length*19+34));
  const badgeX=dateScene?18:743-w;
  picture+=R(badgeX,231,w,42,14,'#fff6dd','#95715c')+`<text x="${badgeX+w/2}" y="258" font-size="20" fill="#263f50" font-family="system-ui,sans-serif" font-weight="760" text-anchor="middle">${xml(fact)}</text>`;
 }
 picture+='</svg>';
 host.innerHTML=picture;
 host.dataset.scene=title;
}
window.KP_EXAM_SCENE_ART={draw,allowed,sceneTypes:environments};
})();
