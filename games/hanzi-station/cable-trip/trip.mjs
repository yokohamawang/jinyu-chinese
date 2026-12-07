const data=[
 {act:'待ち合わせ',scene:'greet',ask:'聞いて、字をひとつ入れよう',pattern:['星',null,'一','见！'],answer:['期'],choices:['一','期','两'],prompt:'meet',stamp:'月曜日',line:[['星期一','Xīngqīyī'],['见！','jiàn']],ja:'月曜日に会おう！'},
 {act:'きっぷ売り場',scene:'tools',ask:'きっぷは何枚？',pattern:['请给我',null,'张票。'],answer:['一'],choices:['两','一','三'],prompt:'one',stamp:'1 枚',tickets:1,line:[['请','Qǐng'],['给','gěi'],['我','wǒ'],['一张','yì zhāng'],['票。','piào']],ja:'切符を1枚ください。',note:'「一」は「张」の前では yì。'},
 {act:'友達ときっぷを合わせる',scene:'tools',reveal:'painting',ask:'ふたりで何枚？',pattern:['我们有',null,'张票。'],answer:['两'],choices:['三','一','两'],prompt:'two',stamp:'2 枚',tickets:2,line:[['我们','Wǒmen'],['有','yǒu'],['两张','liǎng zhāng'],['票。','piào']],ja:'ふたりで切符を2枚持っています。',note:'枚数を数えるときは「两张」。'},
 {act:'出発の時刻',scene:'painting',ask:'聞こえた時刻の時計をタップ',pattern:['现在',null,'了。'],answer:['两点半'],choices:['两点','一点半','两点半'],clocks:true,prompt:'now',stamp:'2:30',line:[['现在','Xiànzài'],['两点半','liǎng diǎn bàn'],['了。','le']],ja:'今、2時半です。',note:'長い針が6を指すと「半」。'},
 {act:'いよいよ出発',scene:'painting',ask:'聞こえた順にことばをタップ',answer:['我们','两点半','出发'],choices:['两点半','出发','我们'],prompt:'depart',stamp:'出発',line:[['我们','Wǒmen'],['两点半','liǎng diǎn bàn'],['出发！','chūfā']],ja:'2時半に出発しよう！'}
];
const pinyin={'星':'xīng','期':'qī','一':'yī','两':'liǎng','见！':'jiàn','请给我':'qǐng gěi wǒ','张票。':'zhāng piào','三':'sān','我们有':'wǒmen yǒu','现在':'xiànzài','了。':'le','两点':'liǎng diǎn','一点半':'yì diǎn bàn','两点半':'liǎng diǎn bàn','我们':'wǒmen','出发':'chūfā'};
const times={'两点':[60,0,'2:00'],'一点半':[45,180,'1:30'],'两点半':[75,180,'2:30']};
function clockMarkup(hour,minute){
 return '<svg viewBox="0 0 56 56" aria-hidden="true" width="55" height="55"><circle cx="28" cy="28" r="25" fill="#fff7df" stroke="#d69d53" stroke-width="2"/><path d="M28 7v3M49 28h-3M28 49v-3M7 28h3" stroke="#415b60" stroke-width="2" stroke-linecap="round"/><path d="M28 28V15" stroke="#254c53" stroke-width="5" stroke-linecap="round" transform="rotate('+hour+' 28 28)"/><path d="M28 28V9" stroke="#a34a31" stroke-width="2.5" stroke-linecap="round" transform="rotate('+minute+' 28 28)"/><circle cx="28" cy="28" r="3" fill="#254c53"/></svg>';
}
const $=id=>document.getElementById(id), movie=$('movie'),voice=$('voice'),tiles=$('tiles'),slots=$('slots');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
for(const stem of ['greet','tools','painting','finished']){const img=new Image();img.src='./'+stem+'.webp'}
let stamps={};
let cancelAudio=()=>{},idx=0,step=0,phase='intro',ready=false,busy=false,turn=0,activeSlots=[];
function audio(key,rate=1) {
 cancelAudio();
 return new Promise(resolve=>{
  let timeout, done=false;
  const finish=ok=>{if(done)return;done=true;clearTimeout(timeout);voice.removeEventListener('ended',end);voice.removeEventListener('error',fail);resolve(ok)};
  const end=()=>finish(true),fail=()=>finish(false);
  cancelAudio=()=>{finish(false);voice.pause()};
  voice.addEventListener('ended',end,{once:true});voice.addEventListener('error',fail,{once:true});
  voice.src='./audio/'+key+'.mp3?v=301.593';voice.playbackRate=rate;timeout=setTimeout(()=>{voice.pause();finish(false)},9500);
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
 $('trip-pass').hidden=false;$('ticket-show').hidden=true;$('clock-show').hidden=true;updatePass();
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
  if(row.clocks){const t=times[text];b.classList.add('clock-tile');b.innerHTML=clockMarkup(t[0],t[1])+'<span>'+t[2]+'</span>';}
  else{sentence(b,text);if(idx===1&&text==='一')b.querySelector('small').textContent='yì';}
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
  $('hint').textContent='もう一度聞いて、別の答えを試そう。';return;
 }
 busy=true;
 const slot=activeSlots[step];const flight=leap(b,slot);b.classList.add('used');
 const final=step===row.answer.length-1;
 const spoken=final?audio(row.prompt,.84):null;
 await flight;sentence(slot,text);if(idx===1)slot.querySelector('small').textContent='yì';slot.className='slot filled';step++;
 if(step<row.answer.length){activeSlots[step].classList.add('active');busy=false;$('hint').textContent='いいね。つぎの字をタップ。';return}
 phase='result';enable(false);$('replay').disabled=true;$('slow').disabled=true;$('hint').textContent='できた！';
 const ruby=row.line.map(([zh,py])=>{const r=document.createElement('ruby'), t=document.createElement('rt');r.append(zh);t.textContent=py;r.append(t);return r;});
 $('result-zh').replaceChildren(...ruby);$('result-ja').textContent=row.ja;
 $('guide').textContent='文ができた！';$('result').hidden=false;slots.hidden=true;
 if(idx===0)stamps.day=row.stamp;
 if(row.tickets){stamps.tickets=row.stamp;$('ticket-show').replaceChildren(...Array.from({length:row.tickets},()=>Object.assign(document.createElement('i'),{textContent:'✦'})));$('ticket-show').hidden=false;}
 if(row.clocks){stamps.time=row.stamp;$('clock-show').innerHTML=clockMarkup(75,180)+'<strong>2:30</strong>';$('clock-show').hidden=false;}
 updatePass();
 if(row.reveal)movie.dataset.scene=row.reveal;
 movie.classList.add('celebrate');
 if(idx===data.length-1)movie.classList.add('unveil');
 $('note').textContent=row.note||'';$('note').hidden=!row.note;
 $('track').children[idx].className='done';
 await Promise.all([spoken,wait(3100)]);
 await wait(500);
 if(++idx<data.length){movie.classList.add('closing');await wait(300);render();}
 else{
  phase='end';movie.dataset.scene='finished';$('trip-pass').hidden=true;$('ticket-show').hidden=true;$('clock-show').hidden=true;$('stage').hidden=true;$('deck').hidden=true;$('ending').hidden=false;
 }
}
function updatePass(){
 for(const [k,placeholder] of [['day','曜日'],['tickets','きっぷ'],['time','時刻']]){
  const el=$('pass-'+k), value=stamps[k]||placeholder;
  if(el.textContent!==value){el.textContent=value;el.classList.remove('ink');if(stamps[k]){void el.offsetWidth;el.classList.add('ink');}}
  el.classList.toggle('filled',Boolean(stamps[k]));
 }
}
function start(){idx=0;stamps={};render()}
$('slow').addEventListener('click',()=>{if(phase==='play'&&!busy)prompt(.73)});
$('end-replay').addEventListener('click',()=>{if(phase==='end')audio(data.at(-1).prompt,.84)});
$('start').addEventListener('click',start);
$('restart').addEventListener('click',start);
$('replay').addEventListener('click',()=>{if(phase==='play'&&!busy)prompt()});
