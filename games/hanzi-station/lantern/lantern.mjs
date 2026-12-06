const $=id=>document.getElementById(id);
const sceneBase='../town/assets/';
const phrases={
 morning:{
  name:'朝の港',reply:'早上好！',spark:'朝の光がさした！',setting:'朝焼けの水路',clock:true,word:['起','床'],meaning:'「起きる」と「ベッド」をつなごう。',
  heard:'wake',pool:['七点','起床','我'],sentences:[[['我','七点','起床'],'morning'],[['七点','我','起床'],'morning-alt']],
  sentenceClue:'7時に起きると伝えよう。'
 },
 bridge:{
  name:'出会いの橋',reply:'明天见！',spark:'橋の灯りが出会った！',setting:'花明かりの水路',word:['见','面'],meaning:'「会う」を表す二つの字。',
  heard:'meet',pool:['再见','明天','我们','见面'],sentences:[[['我们','明天','见面'],'meet-sentence'],[['明天','我们','见面'],'meet-sentence-alt']],
  sentenceClue:'明日、待ち合わせをしよう。'
 },
 farewell:{
  name:'またねの灯台',reply:'再见！',spark:'対岸も灯りで返事をした！',setting:'星明かりの水路',word:['再','见'],meaning:'「また」と「会う」をつなごう。',
  heard:'bye',pool:['再见','我们','明天','见'],sentences:[[['我们','明天','再见'],'sentence'],[['明天','我们','再见'],'sentence-alt'],[['明天','见'],'short'],[['我们','明天','见'],'short-alt']],
  sentenceClue:'また明日。「明天见」のように短く言っても大丈夫。'
 }
};
const pinyin={'见':'jiàn','起':'qǐ','再':'zài','床':'chuáng','面':'miàn','再见':'zàijiàn','我们':'wǒmen','明天':'míngtiān','七点':'qī diǎn','起床':'qǐchuáng','我':'wǒ','见面':'jiànmiàn'};
let guided=true,dock='farewell',phase=1,picked=[],busy=false,timeout=0,finalPhrase='',finalAudio=null,playing=null,pendingCargo=null;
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
 $('game').dataset.loaded=String(ready);$('boat-go').hidden=!ready;
}
function dockChoice(which){
 if(phase!==-1||!(which in phrases))return;
 $('game').classList.remove('word-magic');dock=which;attempts++;phase=0;busy=false;picked=[];pendingCargo=null;
 const d=phrases[dock];sound(d.heard);d.sentences.forEach(([,key])=>sound(key));
 if(dock==='farewell')play(d.heard);
 render();$('task').focus({preventScroll:true});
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
function drawSlots(count,removable){
 const wrap=$('slots');wrap.replaceChildren();wrap.hidden=false;
 for(let i=0;i<count;i++){
  const value=picked[i],b=button(value||'・',()=>{if(!busy&&removable&&value){picked.splice(i,1);drawOrder();loadBoat(picked.join(''));status('');}});
  b.disabled=!value||!removable||busy;b.className=value?'filled':'';
  if(phase===1&&value&&i===(dock==='bridge'?1:0))b.classList.add('anchor');
  if(value)label(b,value);
  b.setAttribute('aria-label',value?value+' を戻す':(i+1)+' 番目の空欄');wrap.append(b);
 }
}
function arrive(key){
 finalPhrase=picked.join('')+(dock==='morning'?'。':'！');finalAudio=key;phase=3;busy=false;
 if(!guided){visits.add(dock);try{sessionStorage.setItem('kp-lantern-map-576',JSON.stringify([...visits]));}catch{}}
 play(key);render();$('finish-focus').focus({preventScroll:true});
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
    pendingCargo={key:fit[1],phrase:picked.join('')};busy=true;drawSlots(3,false);stopTiles();
    loadBoat(pendingCargo.phrase,true);status('積み込み完了。舟の「舟を出す」をタップ！');
    $('boat-go').focus({preventScroll:true});return;
   }
   drawOrder();status('');place.querySelector('button:not([disabled])')?.focus({preventScroll:true});
  });
  label(b,v);allowDrag(b,v);b.disabled=picked.includes(v);place.append(b);
 }
}
function drawWord(){
 const d=phrases[dock],gap=dock==='bridge'?0:1,anchor=1-gap;
 const trial=guided?['见','起']:{morning:['见','床','面'],bridge:['再','见','起'],farewell:['面','起','见']}[dock];
 picked[anchor]=d.word[anchor];drawSlots(2,false);
 const place=$('sky-tiles');place.replaceChildren();place.hidden=false;
 for(const v of rotate(trial)){
  const b=button(v,()=>{
   if(busy)return;
   if(v!==d.word[gap]){bump(b,'舟の字とつながる一字を探そう。');return;}
   flyToDeck(b,v);picked[gap]=v;drawSlots(2,false);loadBoat(picked.join(''));
   if(guided){
    busy=true;pendingCargo={key:'bye',phrase:'再见'};b.classList.add('good');stopTiles();$('sky-tiles').hidden=true;
    $('game').classList.add('word-magic');$('guide-step').textContent='② 舟をタップ';
    loadBoat('再见',true);status('できた！ つぎは舟をタップ。');$('boat-go').focus({preventScroll:true});
    return;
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
 $('guide-step').hidden=!guided||phase===3;$('open-map').hidden=!guided;
 $('game').dataset.step=phase;$('game').dataset.route=dock||'map';$('game').classList.remove('sailing');
 const map=phase===-1,first=map&&!mapOpen;
 $('game').dataset.tour=String(first);
 $('docks').hidden=!map;$('intro').hidden=!map;$('boat-guide').hidden=!first;$('sky-tiles').hidden=true;
 $('map-badge').textContent=first?'はじめての配達':'三つの水路';
 $('map-title').textContent=first?'「またね」を舟で届けよう。':'次はどの港に行く？';
 $('map-instruction').textContent=first?'空欄に字を入れる → 文を舟にのせる → 舟をタップ。':'港ごとに違うことばを届けよう。';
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
 $('harbor-reply').hidden=phase!==3;
 if(phase===3)$('reply-text').textContent=phrases[dock].reply;
 $('checkpoints').hidden=phase===-1||guided;
 for(const [i,mark] of [...document.querySelectorAll('.checkpoints li')].entries()){
  mark.classList.toggle('lit',i<phase);mark.classList.toggle('here',i===phase);
  if(i===phase)mark.setAttribute('aria-current','step');else mark.removeAttribute('aria-current');
 }
 $('play').hidden=phase<0||phase===3;$('done').hidden=phase!==3;
 if(phase===-1){$('slots').hidden=true;loadBoat('');return;}
 if(phase===3){$('again').textContent=guided?'もう一回あそぶ':'次の港を選ぶ';$('slots').hidden=true;loadBoat(finalPhrase.replace(/[。！]$/u,''));$('say').textContent=finalPhrase;$('arrival').textContent=phrases[dock].name+'　到着';$('end-count').textContent=guided?'「またね」がとどいたよ。':visits.size===3?'三つの港に、灯りがそろった！':'港に灯った灯り　'+visits.size+' / 3';return;}
 $('stage').textContent=['1 / 3　荷物を探す','2 / 3　ことばをつなぐ','3 / 3　文を届ける'][phase];
 $('tiles').replaceChildren();$('slots').hidden=true;$('listen').hidden=true;status('');
 if(phase===0){if(dock==='morning')drawClocks();else if(dock==='bridge')drawScenes();else drawListen();return;}
 const d=phrases[dock];
 if(phase===1){loadBoat('');$('guide-step').textContent='① 上の字をタップ';if(guided)$('stage').textContent='かんたん配達';$('task').textContent=guided?'「またね」の一字をのせよう':'舟の空欄に、一字落とそう。';$('clue').textContent=guided?'舟の「再□」に入る字をえらんでね。':d.meaning+' 上の字をタップして荷台に落とそう。';drawWord();return;}
 loadBoat(phrases[dock].word.join(''));$('task').textContent='カードを舟にのせよう。';$('clue').textContent=d.sentenceClue;drawOrder();
}
for(const b of $('docks').querySelectorAll('button'))b.onclick=()=>dockChoice(b.dataset.dock);
$('all-docks').onclick=()=>{if(phase!==-1)return;mapOpen=!mapOpen;render();};
$('listen').onclick=()=>play('bye');
function resetScreen(){
 clearTimeout(timeout);playing?.pause();busy=false;picked=[];pendingCargo=null;
 $('game').classList.remove('word-magic');
}
function showMap(){
 resetScreen();guided=false;phase=-1;mapOpen=true;dock='';render();$('map-title').focus({preventScroll:true});
}
function easyTrip(focus=false){
 resetScreen();guided=true;dock='farewell';phase=1;attempts++;sound('bye');render();
 if(focus)$('task').focus({preventScroll:true});
}
$('open-map').onclick=showMap;
$('easy-return').onclick=()=>easyTrip(true);
$('again').onclick=()=>guided?easyTrip(true):showMap();
$('boat-go').onclick=()=>{
 if((phase!==2&&!guided)||!pendingCargo)return;
 const key=pendingCargo.key;pendingCargo=null;arrive(key);
};
$('replay').onclick=()=>play(finalAudio);
addEventListener('pagehide',()=>{clearTimeout(timeout);playing?.pause();});
$('task').tabIndex=-1;const h=$('done').querySelector('h2');h.id='finish-focus';h.tabIndex=-1;
easyTrip();
