const data=[
 {act:'おやつの時間を聞く',scene:'greet',ask:'聞いて、ぴったりの字をタップ',pattern:['几',null,'吃点心？'],answer:['点'],choices:['半','点','什'],prompt:'when',line:[['几点','Jǐ diǎn'],['吃','chī'],['点心？','diǎnxin']],ja:'何時におやつを食べる？',note:'「几点」で何時、「点心」でおやつ。'},
 {act:'3時半にしよう',scene:'greet',reveal:'tools',ask:'聞こえた時刻を完成させよう',pattern:['三点',null,'吃点心。'],answer:['半'],choices:['什','点','半'],prompt:'time',badge:'15:30',line:[['三点半','Sān diǎn bàn'],['吃','chī'],['点心。','diǎnxin']],ja:'3時半におやつを食べよう。',note:'「半」を足すと、3時ではなく3時半。'},
 {act:'おやつを選ぶ',scene:'tools',reveal:'painting',ask:'聞いて、ぴったりの字をタップ',pattern:['你想吃',null,'么？'],answer:['什'],choices:['什','半','点'],prompt:'what',badge:'15:30',line:[['你','Nǐ'],['想','xiǎng'],['吃','chī'],['什么？','shénme']],ja:'何が食べたい？'},
 {act:'聞いて注文する',scene:'painting',ask:'聞こえた食べ物の絵をタップ',pattern:['我要','一个',null],answer:['包子'],choices:['面条','包子','蛋糕'],dishes:true,prompt:'bun',badge:'15:30',line:[['我','Wǒ'],['要','yào'],['一个','yí ge'],['包子。','bāozi']],ja:'中華まんを1つください。'},
 {act:'せいろを開けよう',scene:'painting',ask:'聞こえた順にことばをタップ',answer:['点心','好了','一起吃吧'],choices:['一起吃吧','点心','好了'],prompt:'ready',badge:'15:30',line:[['点心','Diǎnxin'],['好了，','hǎo le'],['一起吃吧！','yìqǐ chī ba']],ja:'おやつができたよ。一緒に食べよう！'}
];
const pinyin={'几':'jǐ','点':'diǎn','吃点心？':'chī diǎnxin','吃点心。':'chī diǎnxin','半':'bàn','什':'shén','三点':'sān diǎn','你想吃':'nǐ xiǎng chī','么？':'me','我要':'wǒ yào','一个':'yí ge','包子':'bāozi','蛋糕':'dàngāo','面条':'miàntiáo','点心':'diǎnxin','好了':'hǎo le','一起吃吧':'yìqǐ chī ba'};
const dishes={
 '包子':{alt:'中華まん',svg:'<ellipse cx="42" cy="43" rx="32" ry="10" fill="#ead8a2"/><ellipse cx="42" cy="41" rx="28" ry="7" fill="#fff2c9"/><path d="M20 34c3-10 10-13 17-18 3-2 5-3 8-1 5 5 16 6 20 19 2 8-10 12-23 12S18 42 20 34Z" fill="#fffdf1" stroke="#c59b68" stroke-width="1.3"/><path d="M43 17c-1 6-10 8-12 16m13-16c0 6 6 9 7 17m-9-14c-1 6-3 9-3 16m8-17c3 4 11 8 12 13" stroke="#d3b080" stroke-width="1.8" fill="none" stroke-linecap="round"/>'},
 '面条':{alt:'麺',svg:'<path d="M12 29q5 24 30 24t30-24Z" fill="#87cac4" stroke="#25595b" stroke-width="2"/><ellipse cx="42" cy="29" rx="30" ry="9" fill="#ffda81" stroke="#5c744b" stroke-width="1.5"/><path d="M23 28q5-5 10 0t10 0 10 0 10 0m-34 5q5-4 10 0t10 0 10 0" fill="none" stroke="#b87828" stroke-width="2" stroke-linecap="round"/><path d="M47 22 68 9m-14 15 23-12" stroke="#92503f" stroke-width="2.4" stroke-linecap="round"/>'},
 '蛋糕':{alt:'ケーキ',svg:'<ellipse cx="42" cy="47" rx="33" ry="8" fill="#ead8a2"/><path d="M19 24 43 12 67 24v21H19Z" fill="#f5c481" stroke="#925847" stroke-width="1.5"/><path d="M19 27h48v6H19Zm0 11h48v4H19Z" fill="#fff5df"/><path d="m19 24 24-12 24 12Z" fill="#fff7e7" stroke="#a96958" stroke-width="1.5"/><path d="M38 16c-7-6-2-11 2-9 2-4 8-2 8 2 0 4-4 7-7 9Z" fill="#cc543e"/><path d="m39 7 2-4 2 3 4-1-2 4" fill="#7a9652"/>'}
};
function dishMarkup(key){return '<svg viewBox="0 0 84 58" aria-hidden="true" width="68" height="47">'+dishes[key].svg+'</svg>';}
const $=id=>document.getElementById(id), movie=$('movie'),voice=$('voice'),tiles=$('tiles'),slots=$('slots');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
for(const stem of ['greet','tools','painting','finished']){const img=new Image();img.src='./'+stem+'.webp'}
let cancelAudio=()=>{},idx=0,step=0,phase='intro',ready=false,busy=false,turn=0,activeSlots=[];
function audio(key,rate=1) {
 cancelAudio();
 return new Promise(resolve=>{
  let timeout, done=false;
  const finish=ok=>{if(done)return;done=true;clearTimeout(timeout);voice.removeEventListener('ended',end);voice.removeEventListener('error',fail);resolve(ok)};
  const end=()=>finish(true),fail=()=>finish(false);
  cancelAudio=()=>{finish(false);voice.pause()};
  voice.addEventListener('ended',end,{once:true});voice.addEventListener('error',fail,{once:true});
  voice.src='./audio/'+key+'.mp3?v=301.592';voice.playbackRate=rate;timeout=setTimeout(()=>{voice.pause();finish(false)},9500);
  try {voice.play().catch(fail);}catch{fail()}
 })
}
const sentence=(el,text)=>{
 const py=document.createElement('small');py.textContent=pinyin[text];
 const glyph=document.createElement('span');glyph.lang='zh-Hans';glyph.textContent=text;
 el.replaceChildren(py,glyph);
};
function enable(ok){
 ready=ok; for (const b of tiles.children) b.setAttribute('aria-disabled',String(!ok));
}
async function prompt(rate=1){
 const stamp=++turn;
 enable(false);$('hint').textContent='よく聞こう';
 const ok=await audio(data[idx].prompt,rate);
 if(stamp!==turn||phase!=='play')return;
 enable(true);
 $('hint').textContent=ok?data[idx].ask:'音を聞けなかったら、もう一度聞いてね。';
}
function render(){
 phase='play';ready=false;busy=false;step=0;const row=data[idx];
 movie.classList.remove('celebrate','closing','unveil');movie.dataset.scene=row.scene;
 $('shop-time').hidden=!row.badge;$('shop-time').textContent=row.badge||'';$('order').hidden=true;
 $('act').textContent=row.act;$('count').textContent=(idx+1)+' / '+data.length;
 $('stage').hidden=false;$('result').hidden=true;slots.hidden=false;$('deck').hidden=false;$('intro').hidden=true;$('ending').hidden=true;
 $('guide').textContent=row.ask;
 $('track').replaceChildren(...data.map((_,i)=>Object.assign(document.createElement('i'),{className:i<idx?'done':i===idx?'here':''})));
 activeSlots=[];
 slots.replaceChildren(...(row.pattern??row.answer.map(()=>null)).map(glyph=>{
  const slot=document.createElement('span');slot.className='slot';
  if(glyph){slot.classList.add('fixed');sentence(slot,glyph);}
  else{slot.textContent='';if(!activeSlots.length)slot.classList.add('active');activeSlots.push(slot)}
  return slot;
 }));
 tiles.style.setProperty('--cols',row.choices.length);tiles.dataset.count=row.choices.length;
 tiles.replaceChildren(...row.choices.map(text=>{
  const b=document.createElement('button');b.type='button';b.className='tile';
  if(row.dishes){b.classList.add('dish-tile');b.innerHTML=dishMarkup(text);b.setAttribute('aria-label',dishes[text].alt);}
  else sentence(b,text);
  b.addEventListener('click',()=>choose(b,text));return b;
 }));
 $('replay').disabled=false;$('slow').disabled=false;prompt();
}
function leap(b,s){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!b.animate)return wait(30);
 const a=b.getBoundingClientRect(), z=s.getBoundingClientRect(), f=document.createElement('div');f.className='fly';
 f.setAttribute('aria-hidden','true');f.innerHTML=b.innerHTML;
 Object.assign(f.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});document.body.append(f);
 const x=z.left+z.width/2-a.left-a.width/2,y=z.top+z.height/2-a.top-a.height/2;
 const motion=f.animate([{transform:'translate(0,0) rotate(0)'},{offset:.56,transform:'translate('+x*.54+'px,'+(y*.43-23)+'px) scale(1.05) rotate(-6deg)'},{transform:'translate('+x+'px,'+y+'px) scale(.74) rotate(0)',opacity:.75}],{duration:340,easing:'cubic-bezier(.24,.65,.45,1)'});
 return motion.finished.catch(()=>{}).then(()=>f.remove())
}
async function choose(b,text){
 if(!ready||busy||phase!=='play'||b.classList.contains('used'))return;
 const row=data[idx];
 if(text!==row.answer[step]){
  b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');
  $('hint').textContent=row.dishes?'もう一度聞いて、別の絵を試そう。':'もう一度聞いて、別のことばを試そう。';return;
 }
 busy=true;
 const slot=activeSlots[step];const flight=leap(b,slot);b.classList.add('used');
 const final=step===row.answer.length-1;
 const spoken=final?audio(row.prompt,.84):null;
 await flight;sentence(slot,text);slot.className='slot filled';step++;
 if(step<row.answer.length){activeSlots[step].classList.add('active');busy=false;$('hint').textContent='いいね。つぎの字をタップ。';return}
 phase='result';enable(false);$('replay').disabled=true;$('slow').disabled=true;$('hint').textContent='できた！';
 const ruby=row.line.map(([zh,py])=>{const r=document.createElement('ruby'), t=document.createElement('rt');r.append(zh);t.textContent=py;r.append(t);return r;});
 $('result-zh').replaceChildren(...ruby);$('result-ja').textContent=row.ja;
 $('guide').textContent='文ができた！';$('result').hidden=false;slots.hidden=true;
 if(idx===1){$('shop-time').textContent='15:30';$('shop-time').hidden=false;}
 if(row.dishes){$('order').innerHTML=dishMarkup(text)+'<strong lang="zh-Hans">包子 × 1</strong>';$('order').hidden=false;}

 if(row.reveal)movie.dataset.scene=row.reveal;
 movie.classList.add('celebrate');
 if(idx===data.length-1)movie.classList.add('unveil');
 $('note').textContent=row.note||'';$('note').hidden=!row.note;
 $('track').children[idx].className='done';
 await Promise.all([spoken,wait(3100)]);
 await wait(500);
 if(++idx<data.length){movie.classList.add('closing');await wait(300);render();}
 else{
  phase='end';movie.dataset.scene='finished';$('shop-time').hidden=true;$('order').hidden=true;$('stage').hidden=true;$('deck').hidden=true;$('ending').hidden=false;
 }
}
function start(){idx=0;render()}
$('slow').addEventListener('click',()=>{if(phase==='play'&&!busy)prompt(.73)});
$('end-replay').addEventListener('click',()=>{if(phase==='end')audio(data.at(-1).prompt,.84)});
$('start').addEventListener('click',start);
$('restart').addEventListener('click',start);
$('replay').addEventListener('click',()=>{if(phase==='play'&&!busy)prompt()});
