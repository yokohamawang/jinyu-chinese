const data=[
 {act:'1 · 朝の出発',scene:'greet',reveal:'school',day:0,ask:'聞いて、字をひとつ入れよう',pattern:[null,'天','要','上学。'],answer:['今'],choices:['明','星','今'],prompt:'school',line:[['今天','Jīntiān'],['要','yào'],['上学。','shàngxué']],ja:'今日は学校へ行く日です。',note:'「今」＋「天」で「今日」。'},
 {act:'2 · 学校の朝',scene:'school',day:0,ask:'聞こえた曜日を入れよう',pattern:['今天','是',null],answer:['星期一'],choices:['星期天','星期一','星期二'],prompt:'monday',line:[['今天','Jīntiān'],['是','shì'],['星期一。','xīngqīyī']],ja:'今日は月曜日です。'},
 {act:'3 · 週末の約束',scene:'school',reveal:'garden',day:6,ask:'最初に聞こえた曜日は？',pattern:[null,'见！'],answer:['星期天'],choices:['星期一','星期二','星期天'],prompt:'sunday',line:[['星期天','Xīngqītiān'],['见！','jiàn']],ja:'日曜日に会おう！',note:'「星期天」は日曜日。'},
 {act:'4 · 日曜日の読書',scene:'garden',day:6,ask:'聞こえたことばを順にタップ',pattern:['星期天，',null,null,null],answer:['我们','一起','读书吧'],choices:['读书吧','我们','一起'],prompt:'reading',line:[['星期天，','Xīngqītiān'],['我们','wǒmen'],['一起','yìqǐ'],['读书吧！','dúshū ba']],ja:'日曜日、一緒に本を読もう！'}
];
const pinyin={'要':'yào','上学。':'shàngxué','今':'jīn','天':'tiān','星':'xīng','明':'míng','今天':'jīntiān','是':'shì','星期一':'xīngqīyī','星期二':'xīngqī’èr','星期天':'xīngqītiān','星期天，':'xīngqītiān','见！':'jiàn','我们':'wǒmen','一起':'yìqǐ','读书吧':'dúshū ba'};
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
 $('calendar').hidden=false;for(const date of $('calendar').children)date.classList.remove('current');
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
  const b=document.createElement('button');b.type='button';b.className='tile';sentence(b,text);b.addEventListener('click',()=>choose(b,text));return b;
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
  $('hint').textContent='ちがう字も試してみよう。';return;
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
 $('calendar').children[row.day].classList.add('current');
 if(row.reveal)movie.dataset.scene=row.reveal;
 movie.classList.add('celebrate');
 if(idx===data.length-1)movie.classList.add('unveil');
 $('note').textContent=row.note||'';$('note').hidden=!row.note;
 $('track').children[idx].className='done';
 await Promise.all([spoken,wait(3100)]);
 await wait(500);
 if(++idx<data.length){movie.classList.add('closing');await wait(300);render();}
 else{
  phase='end';movie.dataset.scene='finished';$('calendar').hidden=true;$('stage').hidden=true;$('deck').hidden=true;$('ending').hidden=false;
 }
}
function start(){idx=0;render()}
$('slow').addEventListener('click',()=>{if(phase==='play'&&!busy)prompt(.73)});
$('end-replay').addEventListener('click',()=>{if(phase==='end')audio(data.at(-1).prompt,.84)});
$('start').addEventListener('click',start);
$('restart').addEventListener('click',start);
$('replay').addEventListener('click',()=>{if(phase==='play'&&!busy)prompt()});
