const $=id=>document.getElementById(id);
const sceneBase='../town/assets/';
const scenes={
 wake:{name:'朝、起きる',image:'qi3.webp',word:'起床',file:'wake'},
 leave:{name:'手を振って別れる',image:'zai.webp',word:'再见',file:'bye'},
 meet:{name:'友だちに会う',image:'jian.webp',word:'见面',file:'meet'}
};
const letters=['见','起','再'], chunks=['再见','我们','明天'];
const pinyin={'见':'jiàn','起':'qǐ','再':'zài','再见':'zàijiàn','我们':'wǒmen','明天':'míngtiān'};
function label(b,v){const ruby=document.createElement('ruby'),rt=document.createElement('rt');rt.textContent=pinyin[v];ruby.append(v,rt);b.replaceChildren(ruby);b.setAttribute('aria-label',v);b.lang='zh-Hans';}
const valid=[['我们','明天','再见'],['明天','我们','再见']];
let phase=0,round=0,picked=[],busy=false,timeout=0,finalPhrase='',finalAudio='',playing=null;
const ids=['wake','meet','bye','sentence','sentence-alt','short','short-alt'];
const audio=new Map(ids.map(n=>{const a=new Audio();a.preload='auto';a.src='audio/'+n+'.mp3';return [n,a];}));
function play(key){
 playing?.pause();
 const a=audio.get(key);if(!a)return;
 window.KP_AUDIO_SESSION?.preparePlayback?.();
 playing=a;
 try{a.currentTime=0;a.play().catch(()=>{});}catch(_){}
}
function rotate(xs){const n=round%xs.length;return xs.slice(n).concat(xs.slice(0,n));}
function button(text,go){
 const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=go;return b;
}
function status(s){$('feedback').textContent=s;}
function bump(b,s){status(s);b.classList.remove('miss');requestAnimationFrame(()=>b.classList.add('miss'));}
function stopTiles(){for(const b of $('tiles').querySelectorAll('button'))b.disabled=true;}
function next(b,message,key){
 busy=true;b.classList.add('good');stopTiles();status(message);play(key);
 // Only the visual beat is timed; speech cannot hold up the stage.
 timeout=setTimeout(()=>{phase++;picked=[];busy=false;render();},720);
}
function drawSlots(count,removable){
 const wrap=$('slots');wrap.replaceChildren();wrap.hidden=false;
 for(let i=0;i<count;i++){
  const value=picked[i],b=button(value||'・',()=>{if(!busy&&removable&&value){picked.splice(i,1);drawOrder();status('');}});
  b.disabled=!value||!removable||busy;b.className=value?'filled':'';
  b.setAttribute('aria-label',value?value+' を戻す':(i+1)+' 番目の空欄');wrap.append(b);
 }
}
function drawOrder(){
 const secondRound=round%2===1, pool=secondRound?['见','明天','我们','再见']:chunks;
 const allowed=secondRound?[...valid,['明天','见'],['我们','明天','见']]:valid;
 drawSlots(3,true);
 const place=$('tiles');place.replaceChildren();
 for(const v of rotate(pool)){
  const b=button(v,()=>{
   if(busy||picked.includes(v))return;
   const tryNext=[...picked,v];
   if(!allowed.some(order=>tryNext.every((part,i)=>part===order[i]))){bump(b,'別の順番に置いてみよう。');return;}
   picked=tryNext;
   const index=allowed.findIndex(sequence=>sequence.length===picked.length&&picked.every((part,i)=>sequence[i]===part));
   if(index>=0){
    finalPhrase=picked.join('')+'！';finalAudio=['sentence','sentence-alt','short','short-alt'][index];
    phase=3;busy=false;play(finalAudio);render();$('finish-focus').focus();return;
   }
   drawOrder();status('');const nextTile=place.querySelector('button:not([disabled])');nextTile?.focus({preventScroll:true});
  });
  label(b,v);b.disabled=picked.includes(v);place.append(b);
 }
}
function drawWord(){
 drawSlots(2,false);
 const place=$('tiles');place.replaceChildren();
 for(const v of rotate(letters)){
  const b=button(v,()=>{
   if(busy)return;
   if(v!==['再','见'][picked.length]){bump(b,picked.length?'「会う」を表す字は？':'最初は「また」を表す字。');return;}
   picked.push(v);drawSlots(2,false);b.disabled=true;
   if(picked.length===2)next(b,'灯りがついた！　再见 · zàijiàn','bye');
   else{status('次は「会う」を表す字。');place.querySelector('button:not([disabled])')?.focus({preventScroll:true});}
  });
  label(b,v);b.disabled=picked.includes(v);place.append(b);
 }
}
function drawScenes(){
 const target=round%3===1?'wake':round%3===2?'meet':'leave';
 $('task').textContent=target==='wake'?'朝の場面を探そう。':target==='meet'?'出会う場面を探そう。':'「またね」の場面はどれ？';
 $('clue').textContent='絵を選ぶと、船着き場に灯りがともります。';
 for(const id of rotate(Object.keys(scenes))){
  const data=scenes[id],b=button('',()=>{
   if(busy)return;
   if(id!==target){bump(b,'ことばに合う場面をもう一度。');return;}
   next(b,'ぴったり。 '+data.word,data.file);
  });
  b.className='scene';const img=document.createElement('img');img.src=sceneBase+data.image;img.alt='';img.width=238;img.height=90;
  const name=document.createElement('span');name.textContent=data.name;b.append(img,name);$('tiles').append(b);
 }
}
function render(){
 $('game').dataset.step=phase;
 for(const [i,mark] of [...document.querySelectorAll('.checkpoints li')].entries()){
  mark.classList.toggle('lit',i<phase);mark.classList.toggle('here',i===phase);
  if(i===phase)mark.setAttribute('aria-current','step');else mark.removeAttribute('aria-current');
 }
 $('play').hidden=phase===3;$('done').hidden=phase!==3;
 if(phase===3){$('say').textContent=finalPhrase;return;}
 $('stage').textContent=['1 / 3　場面を選ぶ','2 / 3　字をつなぐ','3 / 3　文を組み立てる'][phase];
 $('tiles').replaceChildren();$('slots').hidden=true;status('');
 if(phase===0){drawScenes();return;}
 if(phase===1){$('task').textContent='「またね」を二つの字で。';$('clue').textContent='字を順番にタップして、舟の灯りをつけよう。';drawWord();return;}
 $('task').textContent='明日また会う約束をしよう。';$('clue').textContent=round%2?'短い言い方でも大丈夫。カードを順番に選ぼう。':'カードを順番に選ぼう。置いたカードは押すと戻せます。';drawOrder();
}
$('again').onclick=()=>{clearTimeout(timeout);playing?.pause();round++;phase=0;busy=false;picked=[];render();$('task').focus();};
$('replay').onclick=()=>play(finalAudio);
addEventListener('pagehide',()=>{clearTimeout(timeout);playing?.pause();});
$('task').tabIndex=-1;const h=$('done').querySelector('h2');h.id='finish-focus';h.tabIndex=-1;
render();
