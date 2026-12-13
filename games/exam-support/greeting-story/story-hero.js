(() => {
 'use strict';
 const hero=document.querySelector('[data-story]');
 if(!hero)return;
 const img=hero.querySelector('img'),label=hero.querySelector('span');
 const base=new URL('./',document.currentScript.src);
 const frames={
  morning:['school-morning','朝の校門で小音が先生に挨拶する','朝の校門'],
  farewell:['school-farewell','帰り道の小音が先生を振り返って手を振る','帰りの校門'],
  goodnight:['home-goodnight','寝る前に小音がおうちの人に挨拶する','寝る前の部屋'],
  apology:['classroom-apology','遅れてきた小音が頭を下げ、先生が空いた席を示す','教室の入り口'],
  exchange:['school-exchange','学校の交流会で小音が自己紹介する','学校の交流会'],
  exchangeBye:['exchange-farewell','交流会の帰りに小音と友だちが手を振る','交流会の帰り'],
  afternoon:['school-afternoon','午後の校庭で小音が先生に挨拶する','午後の学校'],
  park:['park-evening','夕方の公園で小音が友だちと出会う','夕方の公園'],
  library:['library-apology','図書室で小音が取り違えた本を返す','休み時間の図書室'],
  foot:['hall-foot','廊下で小音が友だちの足を踏んでしまう','廊下で'],
  cup:['classroom-cup','コップを壊してしまった小音が友だちにあやまる','机のそばで'],
  hall:['school-hall','学校の廊下','小音の学校']
 };
 const intro={day:'morning',apology:'apology',exchange:'exchange',evening:'park',mistakes:'library'};
 const scenes={day:['morning','farewell'],apology:['apology','apology'],exchange:['exchange','exchange','exchangeBye'],evening:['afternoon','park','goodnight'],mistakes:['foot','library','cup']};
 const words={'下午好':'afternoon','晚上好':'park','晚安':'goodnight'};
 const key=hero.dataset.story;
 const url=p=>new URL(p+'.webp',base).href;
 function show(name){
  if(!frames[name])return;
  hero.hidden=false;
  const [file,alt,tag]=frames[name],src=url(file);
  if(img.src!==src)img.src=src;
  hero.dataset.storyFrame=name;
  if(img.alt!==alt)img.alt=alt;
  if(label.textContent!==tag)label.textContent=tag;
 }
 window.KP_GREETING_STORY={teaching:()=>show(intro[key]),line:i=>show(scenes[key]?.[i]),practice:scene=>{
  // Use context without showing the answer (e.g. a bedroom would reveal 寝る).
  if(key==='evening'&&scene===2){hero.hidden=true;return;}
  show(key==='evening'&&scene===1?'park':'hall');
 },word:w=>show(words[w])};
 if(!navigator.connection?.saveData){
  const warm=()=>{for(const name of new Set(['hall',...scenes[key]]))if(name!==intro[key]){const image=new Image();image.fetchPriority='low';image.src=url(frames[name][0]);}};
  if(document.readyState==='complete')warm();else window.addEventListener('load',warm,{once:true});
 }
})();
