export const scenes=[
 {key:'class', stamp:'同班', title:'クラスメート', cue:'関係が分かるように、空欄を埋めよう', slots:['我',null,'同班。'], picks:['和小林','在教室','给小林'], answer:['和小林'], zh:'我和小林同班。', py:'Wǒ hé Xiǎolín tóngbān.', ja:'私と小林さんは同じクラスです。', note:'「和」は一緒にする相手をつなぎます。'},
 {key:'photo', stamp:'姐姐', title:'写真に写っているのは？', cue:'どの人か分かるように、空欄を埋めよう', slots:['老师',null,null,'的人','是我姐姐。'], picks:['戴眼镜','前面','旁边','拿着书'], answer:['旁边','戴眼镜'], zh:'老师旁边戴眼镜的人是我姐姐。', py:'Lǎoshī pángbiān dài yǎnjìng de rén shì wǒ jiějie.', ja:'先生の隣で眼鏡をかけている人が姉です。', note:'「戴眼镜＋的＋人」で、どんな人か説明できます。'},
 {key:'bank', stamp:'银行', title:'お姉さんの仕事', cue:'聞こえたことばを、順番にタップ', slots:[null,null,null], picks:['上班','在医院','我姐姐','在银行','去学校'], answer:['我姐姐','在银行','上班'], zh:'我姐姐在银行上班。', py:'Wǒ jiějie zài yínháng shàngbān.', ja:'姉は銀行で働いています。', note:'働く場所「在银行」は、動作「上班」の前です。'},
 {key:'library', stamp:'图书馆', title:'はじめて会った場所', cue:'聞こえたことばを、順番にタップ', slots:['我们',null,null], picks:['在教室','认识的','是在图书馆','上课','是在银行'], answer:['是在图书馆','认识的'], zh:'我们是在图书馆认识的。', py:'Wǒmen shì zài túshūguǎn rènshi de.', ja:'私たちは図書室で知り合ったんです。', note:'「是…的」で、すでに起きたことの場所を強調します。'}
];
if(typeof document!=='undefined')main();

function main(){
 const $=id=>document.getElementById(id), book=$('book'), deck=$('deck'), tiles=$('tiles'), player=$('voice');
 let idx=0,step=0,phase='intro',ready=false, generation=0, cancel=()=>{}, timer, advance, shown=false;
 const preloads=scenes.map(s=>{const img=new Image();img.src='./'+s.key+'.webp';return img});
 const audio=(key,rate)=>new Promise(resolve=>{
  cancel(); let settled=false,timeout;
  function end(ok){if(settled)return;settled=true;clearTimeout(timeout);player.removeEventListener('ended',success);player.removeEventListener('error',fail);resolve(ok);}
  const success=()=>end(true),fail=()=>end(false);
  cancel=()=>{end(false);player.pause();};
  player.addEventListener('ended',success,{once:true});player.addEventListener('error',fail,{once:true});
  player.src='./audio/'+key+'.mp3?v=zh4';player.playbackRate=rate;
  timeout=setTimeout(()=>{player.pause();end(false);},8500);
  try{player.play().catch(fail);}catch{fail();}
 });
 function enabling(ok){ready=ok;for(const tile of tiles.children)tile.setAttribute('aria-disabled',String(!ok||tile.classList.contains('used')));}
 function play(rate=1){
  const stamp=++generation;enabling(false);$('status').textContent='聞いてみよう';
  return audio(scenes[idx].key,rate).then(ok=>{
   if(stamp!==generation||phase!=='listen')return;
   enabling(true);$('status').textContent=ok?'下のことばをタップ':'聞けなかったら「もう一度聞く」を押してね。';
  });
 }
 function render(){
  clearTimeout(advance);clearTimeout(timer);phase='listen';ready=false;step=0;shown=false;
  const s=scenes[idx];book.dataset.view=s.key;book.classList.remove('lit','done');$('scene').textContent=s.title;$('count').textContent=idx+1+' / '+scenes.length;
  $('intro').hidden=true;$('ending').hidden=true;$('recap').hidden=true;deck.hidden=false;$('stage').hidden=false;$('slots').hidden=false;$('result').hidden=true;$('pinyin').hidden=true;
  $('pron').setAttribute('aria-expanded','false');$('pron').textContent='ピンインを表示';
  $('instruction').textContent=s.cue;$('replay').disabled=false;$('slow').disabled=false;
  $('progress').replaceChildren(...scenes.map((_,i)=>Object.assign(document.createElement('i'),{className:i<idx?'done':i===idx?'here':''})));
  $('slots').replaceChildren(...s.slots.map(val=>{
   const el=document.createElement('span');el.className='slot'+(val?'':' blank');el.lang='zh-Hans';el.textContent=val??'＋';return el;
  }));
  $('slots').querySelector('.blank').classList.add('active');
  tiles.replaceChildren(...s.picks.map(val=>{
   const b=document.createElement('button');b.type='button';b.className='tile';b.lang='zh-Hans';b.textContent=val;b.addEventListener('click',()=>choose(val,b));return b;
  }));
  play();
 }
 function choose(val,b){
  if(!ready||phase!=='listen'||b.classList.contains('used'))return;
  const s=scenes[idx];
  if(val!==s.answer[step]){
   b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');$('status').textContent='もう一度聞いて、別のことばを試そう。';return;
  }
  b.classList.add('used');b.setAttribute('aria-disabled','true');
  const slot=$('slots').querySelector('.blank');slot.textContent=val;slot.className='slot filled';
  if(++step<s.answer.length){
   $('slots').querySelector('.blank').classList.add('active');$('status').textContent='続きのことばをタップ';return;
  }
  phase='result';generation++;enabling(false);$('replay').disabled=true;$('slow').disabled=true;
  $('status').textContent='文ができた！';$('instruction').textContent='アルバムに追加';
  $('answer').textContent=s.zh;$('meaning').textContent=s.ja;$('explain').textContent=s.note;$('pinyin').textContent=s.py;
  $('pinyin').hidden=false;$('result').hidden=false;$('slots').hidden=true;$('photo-stamp').textContent=s.stamp;book.classList.add('lit');$('progress').children[idx].className='done';
  const spoken=audio(s.key,1);
  Promise.all([spoken,new Promise(r=>{timer=setTimeout(r,3250);})]).then(()=>{
   if(phase!=='result')return;
   let delay=shown?2200:0;
   advance=setTimeout(()=>{if(phase!=='result')return;if(++idx<scenes.length)render();else finish();},delay);
  });
 }
 function finish(){
  phase='done';book.classList.remove('lit');book.classList.add('done');$('stage').hidden=true;$('ending').hidden=false;deck.hidden=true;
  $('recap').replaceChildren(...scenes.map(s=>{
   const d=document.createElement('details'), label=document.createElement('summary'), img=document.createElement('img'), zh=document.createElement('strong'), ja=document.createElement('p'), py=document.createElement('p'), sound=document.createElement('button');
   label.textContent=s.title;img.src='./'+s.key+'.webp';img.alt='';img.loading='lazy';zh.textContent=s.zh;zh.lang='zh-Hans';zh.dataset.g4NativePinyin='';ja.textContent=s.ja;py.textContent=s.py;py.lang='zh-Latn-pinyin';sound.className='short';sound.textContent='♪ この文を聞く';
   sound.onclick=()=>audio(s.key,1);
   d.append(label,img,zh,ja,py,sound);return d;
  }));$('recap').hidden=false;
 }
 function start(){idx=0;render();}
 $('start').onclick=start;$('restart').onclick=start;$('replay').onclick=()=>play();$('slow').onclick=()=>play(.73);
 $('pron').onclick=()=>{shown=true;const node=$('pinyin');node.hidden=!node.hidden;$('pron').textContent=node.hidden?'ピンインを表示':'ピンインを隠す';$('pron').setAttribute('aria-expanded',String(!node.hidden));};
 window.addEventListener('pagehide',()=>{cancel();generation++;clearTimeout(advance);clearTimeout(timer);});
}
