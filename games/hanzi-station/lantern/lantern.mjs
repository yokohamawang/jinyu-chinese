const $=id=>document.getElementById(id);
const sceneBase='../town/assets/';
const phrases={
 morning:{
  name:'朝の港',reply:'早上好！',spark:'朝の光がさした！',setting:'朝焼けの水路',clock:true,word:['起','床'],meaning:'「起きる」と「ベッド」をつなごう。',
  heard:'wake',pool:['七点','起床','我'],sentences:[[['我','七点','起床'],'morning'],[['七点','我','起床'],'morning-alt']],
  sentenceClue:'7時に起きると伝えよう。'
 },
 bridge:{
  name:'出会いの橋',reply:'你好！',spark:'橋の灯りが出会った！',setting:'花明かりの水路',word:['见','面'],meaning:'「会う」を表す二つの字。',
  heard:'meet',pool:['再见','明天','我们','见面'],sentences:[[['我们','明天','见面'],'meet-sentence'],[['明天','我们','见面'],'meet-sentence-alt']],
  sentenceClue:'明日、待ち合わせをしよう。'
 },
 farewell:{
  name:'またねの灯台',reply:null,spark:'対岸も灯りで返事をした！',setting:'星明かりの水路',word:['再','见'],meaning:'「また」と「会う」をつなごう。',
  heard:'bye',pool:['再见','我们','明天','见'],sentences:[[['我们','明天','再见'],'sentence'],[['明天','我们','再见'],'sentence-alt'],[['明天','见'],'short'],[['我们','明天','见'],'short-alt']],
  sentenceClue:'また明日。「明天见」のように短く言っても大丈夫。'
 }
};
const pinyin={'见':'jiàn','起':'qǐ','再':'zài','床':'chuáng','面':'miàn','再见':'zàijiàn','我们':'wǒmen','明天':'míngtiān','七点':'qī diǎn','起床':'qǐchuáng','我':'wǒ','见面':'jiànmiàn'};
const routeOrder=['farewell','bridge','morning'];
const easyHints={farewell:['またね','手を振ってお別れ','zai.webp','ふたりが手を振って「またね」。'],bridge:['会う','友だちと待ち合わせ','jian.webp','橋の上で、ふたりが会えた！'],morning:['起きる','朝、目がさめた','qi3.webp','朝日がさして、小音が起きたよ！']};
let guided=true,dock='farewell',phase=1,picked=[],busy=false,timeout=0,leg=0,tour=[...routeOrder],finalPhrase='',finalAudio=null,playing=null;
const visits=new Set();try{for(const v of JSON.parse(sessionStorage.getItem('kp-lantern-map-576')||'[]'))if(v in phrases)visits.add(v);}catch{}
let attempts=0,mapOpen=visits.size>0;
const audio=new Map();
function sound(key){
 if(!audio.has(key)){const a=new Audio();a.preload='auto';a.src='audio/'+key+'.mp3';audio.set(key,a);}
 return audio.get(key);
}
function play(key){
 if(!key)return;playing?.pause();const a=sound(key);
 window.KP_AUDIO_SESSION?.preparePlayback?.();
 playing=a;try{a.currentTime=0;a.play().catch(()=>{});}catch(_){}
}
function rotate(xs){const n=(attempts-1)%xs.length;return xs.slice(n).concat(xs.slice(0,n));}
function button(text,go){
 const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=go;return b;
}
function label(b,v){
 const ruby=document.createElement('ruby'),rt=document.createElement('rt');rt.textContent=pinyin[v]||'';ruby.append(v,rt);b.replaceChildren(ruby);b.setAttribute('aria-label',v);b.lang='zh-Hans';
}
function status(s){$('feedback').textContent=s;}
function bump(b,s){status(s);b.classList.remove('miss');requestAnimationFrame(()=>b.classList.add('miss'));}
function stopTiles(){for(const b of document.querySelectorAll('#tiles button,#sky-tiles button'))b.disabled=true;}
function next(b,message,key){
 busy=true;b.classList.add('good');stopTiles();status(message);play(key);
 if(phase===1)$('game').classList.add('word-magic');
 $('game').classList.add('sailing');timeout=setTimeout(()=>{phase++;picked=[];busy=false;render();$('task').focus({preventScroll:true});},620);
}
function loadBoat(text,ready=false){
 const c=$('cargo');c.hidden=!text;c.textContent=text||'';c.lang='zh-Hans';
 $('game').dataset.loaded=String(ready);
}
function dockChoice(which){
 if(phase!==-1||!(which in phrases))return;
 tour=[which,...routeOrder.filter(key=>key!==which)];leg=0;beginLeg(which,true);
}
function beginLeg(which,focus=false){
 resetScreen();dock=which;attempts++;phase=guided?1:0;
 const d=phrases[dock];sound(d.heard);d.sentences.forEach(([,key])=>sound(key));
 render();
 if(!guided&&dock==='farewell')play(d.heard);
 if(focus)$('task').focus({preventScroll:true});
}
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function ghostTile(v,x,y) {
 const node=document.createElement('span');node.className='flying-card';node.lang='zh-Hans';node.textContent=v;
 node.setAttribute('aria-hidden','true');node.style.left=x+'px';node.style.top=y+'px';document.body.append(node);return node;
}
function flyToDeck(b,v){
 if(reduced())return;
 const target=$('slots').querySelector('button:not(.filled)')||$('slots');
 const src=b.getBoundingClientRect(),dst=target.getBoundingClientRect();
 if(!dst.width||!src.width)return;
 const ghost=ghostTile(v,src.x+src.width/2,src.y+src.height/2);
 const a=ghost.animate([{transform:'translate(-50%,-50%)'},{transform:'translate(calc(-50% + '+(dst.x+dst.width/2-src.x-src.width/2)+'px),calc(-50% + '+(dst.y+dst.height/2-src.y-src.height/2)+'px)) scale(.76)'}],{duration:280,easing:'cubic-bezier(.3,.7,.35,1)'});
 a.finished.then(()=>ghost.remove(),()=>ghost.remove());
}
function allowDrag(b,v){
 const click=b.onclick;let drag=null,suppress=false;
 b.classList.add('cargo-card');b.onclick=e=>{if(suppress){suppress=false;return;}click(e);};
 const hit=(x,y)=>{
  const r=$('slots').getBoundingClientRect(),boat=$('craft').getBoundingClientRect();
  return x>=Math.min(r.left,boat.left)-9&&x<=Math.max(r.right,boat.right)+9&&y>=boat.top-12&&y<=Math.max(r.bottom,boat.bottom)+12;
 };
 b.onpointerdown=e=>{
  suppress=false;if(busy||b.disabled||e.button!==0||drag)return;
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,ghost:null};b.setPointerCapture(e.pointerId);
 };
 b.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9)drag.ghost=ghostTile(v,e.clientX,e.clientY);
  if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';$('slots').classList.toggle('drop-ready',hit(e.clientX,e.clientY));}
 };
 function end(e,place){
  if(drag?.id!==e.pointerId)return;
  const dragged=!!drag.ghost;drag.ghost?.remove();drag=null;$('slots').classList.remove('drop-ready');
  if(!dragged)return;
  suppress=true;if(place&&hit(e.clientX,e.clientY))click(e);
 }
 b.onpointerup=e=>end(e,true);b.onpointercancel=e=>end(e,false);b.onlostpointercapture=e=>end(e,false);
}
function drawSlots(count,removable,landed=-1){
 const wrap=$('slots');wrap.replaceChildren();wrap.hidden=false;
 for(let i=0;i<count;i++){
  const value=picked[i],b=button(value||'・',()=>{if(!busy&&removable&&value){picked.splice(i,1);drawOrder();loadBoat(picked.join(''));status('');}});
  b.disabled=!value||!removable||busy;b.className=value?'filled':'';
  if(phase===1&&value&&i===(dock==='bridge'?1:0))b.classList.add('anchor');
  if(value)label(b,value);
  if(i===landed)b.classList.add('just-loaded');
  b.setAttribute('aria-label',value?(removable?value+' を戻す':value):(i+1)+' 番目の空欄');wrap.append(b);
 }
}
function paintPier(arrived=false){
 const sign=$('destination').querySelector('b');
 sign.textContent=dock?(guided?(arrived?phrases[dock].word.join(''):'おとどけ先'):phrases[dock].name):'';
 sign.lang=guided&&arrived?'zh-Hans':'ja';
}
function paintReply(arrived){
 const reply=arrived&&phrases[dock]?.reply;
 $('reply-text').textContent=reply||'';
 $('harbor-reply').hidden=!reply;
}
function sail(key){
 busy=true;stopTiles();$('sky-tiles').hidden=true;
 finalPhrase=picked.join('')+(dock==='morning'?'。':'！');finalAudio=key;
 loadBoat('',true);
 status('荷物がそろった！');
 // Start the phrase on the final loading gesture, while the browser permits audio.
 play(key);
 const game=$('game');game.dataset.voyage='loaded';
 timeout=setTimeout(()=>{
  game.dataset.voyage='sailing';status('出航！');
  timeout=setTimeout(()=>{
   game.dataset.voyage='docked';paintPier(true);game.classList.add('word-magic');
   paintReply(true);
   if(guided&&dock==='farewell')$('slots').hidden=true;
   if(!guided){visits.add(dock);try{sessionStorage.setItem('kp-lantern-map-576',JSON.stringify([...visits]));}catch{}}
   status(guided?easyHints[dock][3]:phrases[dock].spark);
   timeout=setTimeout(()=>{
    if(leg+1<tour.length){leg++;beginLeg(tour[leg],true);return;}
    phase=3;busy=false;render();$('finish-focus').focus({preventScroll:true});
   },reduced()?1250:2180);
  },reduced()?120:1180);
 },300);
}
function drawOrder(){
 const d=phrases[dock],place=$('tiles');drawSlots(3,true);place.replaceChildren();
 for(const v of rotate(d.pool)){
  const b=button(v,()=>{
   if(busy||picked.includes(v))return;
   const proposed=[...picked,v];
   if(!d.sentences.some(([order])=>proposed.every((part,i)=>part===order[i]))){bump(b,'別の順番に置いてみよう。');return;}
   flyToDeck(b,v);picked=proposed;loadBoat(picked.join(''));
   const fit=d.sentences.find(([order])=>order.length===picked.length&&picked.every((part,i)=>part===order[i]));
   if(fit){
    drawSlots(fit[0].length,false,picked.length-1);sail(fit[1]);return;
   }
   drawOrder();status('');place.querySelector('button:not([disabled])')?.focus({preventScroll:true});
  });
  label(b,v);allowDrag(b,v);b.disabled=picked.includes(v);place.append(b);
 }
}
function drawWord(){
 const d=phrases[dock],gap=dock==='bridge'?0:1,anchor=1-gap;
 const trial=guided?{farewell:['见','起'],bridge:['再','见'],morning:['面','床']}[dock]:{morning:['见','床','面'],bridge:['再','见','起'],farewell:['面','起','见']}[dock];
 picked[anchor]=d.word[anchor];drawSlots(2,false);
 const place=$('sky-tiles');place.replaceChildren();place.hidden=false;
 for(const v of rotate(trial)){
  const b=button(v,()=>{
   if(busy)return;
   if(v!==d.word[gap]){bump(b,'舟の字とつながる一字を探そう。');return;}
   flyToDeck(b,v);picked[gap]=v;drawSlots(2,false,gap);
   if(guided){
    sail(d.heard);return;
   }
   next(b,d.spark+'　'+d.word.join(''),d.heard);
  });
  label(b,v);allowDrag(b,v);place.append(b);
 }
}
function drawClocks(){
 $('task').textContent='七点の時計を見つけよう。';
 $('clue').textContent='「七点」は7時。正しい時計の荷物を舟にのせて。';
 for(const n of rotate([9,7,5])){
  const b=button('',()=>{if(busy)return;if(n!==7){bump(b,'短い針が7を指す時計だよ。');return;}next(b,'七点 · qī diǎn','seven');});
  b.className='clock-tile';b.setAttribute('aria-label',n+'時');
  const face=document.createElement('span');face.className='clock-face';face.style.setProperty('--hand',n*30+'deg');face.setAttribute('aria-hidden','true');
  for(const [i,text] of ['12','3','6','9'].entries()){const mark=document.createElement('i');mark.textContent=text;mark.className='mark'+i;face.append(mark);}
  const long=document.createElement('span');long.className='clock-long';const short=document.createElement('span');short.className='clock-short';face.append(long,short);
  b.append(face);$('tiles').append(b);
 }
}
function drawScenes(){
 const scenes=[['会いに来た友だち','jian.webp'],['手を振ってお別れ','zai.webp'],['朝、目がさめた','qi3.webp']];
 $('task').textContent='「见面」の場面はどれ？';$('clue').textContent='橋で待ち合わせ。会う場面を選ぼう。';
 for(const [name,img] of rotate(scenes)){
  const b=button('',()=>{if(busy)return;if(img!=='jian.webp'){bump(b,'友だちが出会う場面を探そう。');return;}next(b,'その場面だね。　见面','meet');});
  b.className='scene';const image=document.createElement('img');image.src=sceneBase+img;image.alt='';image.width=236;image.height=90;
  const text=document.createElement('span');text.textContent=name;b.append(image,text);$('tiles').append(b);
 }
}
function drawListen(){
 $('task').textContent='聞こえた別れのことばは？';$('clue').textContent='ヒント：またね。';$('listen').hidden=false;
 for(const v of rotate(['见面','起床','再见'])){
  const b=button(v,()=>{if(busy)return;if(v!=='再见'){bump(b,'「また会おう」のことばを選ぼう。');return;}next(b,'手紙の行き先が分かった。');});
  label(b,v);$('tiles').append(b);
 }
}
function render(){
 $('game').dataset.guide=String(guided);document.documentElement.classList.toggle('guided',guided);
 $('guide-step').hidden=!guided||phase===3;$('guide-step').textContent=(leg+1)+' / '+tour.length;
 $('open-map').hidden=!guided||phase!==3;
 $('destination').hidden=phase<1;paintPier(phase===3);
 $('game').dataset.step=phase;$('game').dataset.route=dock||'map';$('game').classList.remove('sailing');
 const map=phase===-1,first=map&&!mapOpen;
 $('game').dataset.tour=String(first);
 $('docks').hidden=!map;$('intro').hidden=!map;$('boat-guide').hidden=!first;$('sky-tiles').hidden=true;
 $('map-badge').textContent=first?'はじめての配達':'三つの水路';
 $('map-title').textContent=first?'「またね」を舟で届けよう。':'次はどの港に行く？';
 $('map-instruction').textContent=first?'空欄に字を入れる → 文を舟にのせる → そろうと出航。':'港ごとに違うことばを届けよう。';
 $('all-docks').hidden=visits.size>0;
 $('all-docks').textContent=mapOpen?'最初の配達に戻る':'ほかの港も見る';
 $('all-docks').setAttribute('aria-expanded',String(mapOpen));
 $('collected').hidden=first;
 $('collected').textContent='灯り '+visits.size+' / 3';
 for(const b of $('docks').querySelectorAll('button')){
  const route=b.dataset.dock;b.hidden=first&&route!=='farewell';
  b.classList.toggle('visited',visits.has(route));
  b.setAttribute('aria-label',first?'最初の配達をはじめる':phrases[route].name);
 }
 $('route-banner').hidden=phase===-1||guided;$('route-name').textContent=dock?phrases[dock].name:'';
 $('water-label').textContent=guided?'かんたん配達':dock?phrases[dock].setting:'ことばの船着き場';
 paintReply(phase===3);
 $('checkpoints').hidden=phase===-1||guided;
 for(const [i,mark] of [...document.querySelectorAll('.checkpoints li')].entries()){
  mark.classList.toggle('lit',i<phase);mark.classList.toggle('here',i===phase);
  if(i===phase)mark.setAttribute('aria-current','step');else mark.removeAttribute('aria-current');
 }
 $('play').hidden=phase<0||phase===3;$('done').hidden=phase!==3;
 if(phase===-1){$('slots').hidden=true;loadBoat('');return;}
 if(phase===3){$('again').textContent=guided?'もう一度あそぶ':'港を選んで、もう一度';$('say').textContent=finalPhrase;$('arrival').textContent='3 / 3　配達完了';$('end-count').textContent=guided?'再见 ・ 见面 ・ 起床。三つの港に灯りがともったよ。':'三つの港に、灯りがそろった！';return;}
 $('stage').textContent=['1 / 3　荷物を探す','2 / 3　ことばをつなぐ','3 / 3　文を届ける'][phase];
 $('tiles').replaceChildren();$('slots').hidden=true;$('listen').hidden=true;status('');
 if(phase===0){if(dock==='morning')drawClocks();else if(dock==='bridge')drawScenes();else drawListen();return;}
 const d=phrases[dock];
 if(phase===1){loadBoat('');if(guided)$('stage').textContent='ことばの荷物';
  $('task').textContent=guided?'空いている場所に、字をのせよう':'舟の空欄に、一字落とそう。';
  $('clue').textContent=guided?'「'+easyHints[dock][0]+'」。字がそろうと出発！':d.meaning+' 上の字をタップして荷台に落とそう。';
  if(guided){const data=easyHints[dock],img=document.createElement('img');img.className='story-picture';img.src=sceneBase+data[2];img.alt=data[1];$('task').prepend(img);}
  drawWord();return;}
 loadBoat(phrases[dock].word.join(''));$('task').textContent='カードを舟にのせよう。';$('clue').textContent=d.sentenceClue;drawOrder();
}
for(const b of $('docks').querySelectorAll('button'))b.onclick=()=>dockChoice(b.dataset.dock);
$('all-docks').onclick=()=>{if(phase!==-1)return;mapOpen=!mapOpen;render();};
$('listen').onclick=()=>play('bye');
function resetScreen(){
 clearTimeout(timeout);playing?.pause();busy=false;picked=[];delete $('game').dataset.voyage;
 $('game').classList.remove('word-magic');
}
function showMap(){
 resetScreen();guided=false;phase=-1;mapOpen=true;dock='';render();$('map-title').focus({preventScroll:true});
}
function easyTrip(focus=false){
 guided=true;tour=[...routeOrder];leg=0;
 for(const key of tour)sound(phrases[key].heard);
 beginLeg(tour[leg],focus);
}
$('open-map').onclick=showMap;
$('easy-return').onclick=()=>easyTrip(true);
$('again').onclick=()=>guided?easyTrip(true):showMap();
$('replay').onclick=()=>play(finalAudio);
addEventListener('pagehide',()=>{clearTimeout(timeout);playing?.pause();});
$('task').tabIndex=-1;const h=$('done').querySelector('h2');h.id='finish-focus';h.tabIndex=-1;
easyTrip();
