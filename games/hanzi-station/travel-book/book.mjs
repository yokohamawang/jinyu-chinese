const data=[
 {act:'はじまりの本',scene:'cover',mode:'字を入れる',ask:'本一冊',pattern:['一',null,'书'],answer:['本'],choices:['日','本','人'],prompt:'book',result:'own',stamp:'一冊',line:['Wǒ yǒu yì běn shū.','我有一本书。','私は本を一冊持っています。']},
 {act:'日本から来た友だち',scene:'japan',mode:'字をつなぐ',ask:'日本人',pattern:['日',null,null],answer:['本','人'],choices:['人','中','本'],prompt:'japanese',result:'hello-jp',stamp:'日本',line:['Nǐ hǎo, wǒ shì Rìběn rén.','你好，我是日本人。','こんにちは。私は日本人です。']},
 {act:'中国のページ',scene:'china',mode:'字を入れる',ask:'中国',pattern:[null,'国'],answer:['中'],choices:['本','人','中'],prompt:'china',result:'this-cn',stamp:'中国',line:['Zhè shì Zhōngguó.','这是中国。','ここは中国です。']},
 {act:'中国から来た友だち',scene:'china',mode:'ことばを並べる',ask:'私は中国人です',answer:['我','是','中国人'],choices:['中国人','我','是'],prompt:'self',result:'hello-cn',stamp:'朋友',line:['Nǐ hǎo, wǒ shì Zhōngguó rén.','你好，我是中国人。','こんにちは。私は中国人です。']},
 {act:'いっしょに読もう',scene:'together',mode:'ことばを並べる',ask:'一緒に本を読もう！',answer:['我们','一起','读书吧'],choices:['一起','读书吧','我们'],prompt:'read-together',result:'read-together',stamp:'完成',line:['Wǒmen yìqǐ dúshū ba!','我们一起读书吧！','一緒に本を読もう！']}
];
const pinyin={'一':'yì','本':'běn','书':'shū','日':'rì','人':'rén','中':'zhōng','国':'guó','我':'wǒ','是':'shì','中国人':'Zhōngguó rén','我们':'wǒmen','一起':'yìqǐ','读书吧':'dúshū ba'};
const $=id=>document.getElementById(id), movie=$('movie'),voice=$('voice'),tiles=$('tiles'),slots=$('slots');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
for(const stem of ['cover','japan','china','together']){const img=new Image();img.src='./'+stem+'.webp'}
let cancelAudio=()=>{},idx=0,step=0,phase='intro',ready=false,busy=false,turn=0,activeSlots=[];
function audio(key) {
 cancelAudio();
 return new Promise(resolve=>{
  let timeout, done=false;
  const finish=ok=>{if(done)return;done=true;clearTimeout(timeout);voice.removeEventListener('ended',end);voice.removeEventListener('error',fail);resolve(ok)};
  const end=()=>finish(true),fail=()=>finish(false);
  cancelAudio=()=>{finish(false);voice.pause()};
  voice.addEventListener('ended',end,{once:true});voice.addEventListener('error',fail,{once:true});
  voice.src='./audio/'+key+'.mp3?v=301.592';timeout=setTimeout(()=>{voice.pause();finish(false)},9500);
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
async function prompt(){
 const stamp=++turn;
 enable(false);$('hint').textContent='よく聞こう';
 const ok=await audio(data[idx].prompt);
 if(stamp!==turn||phase!=='play')return;
 enable(true);
 $('hint').textContent=ok?'左から順にタップ':'字をタップ。右上から聞き直せます。';
}
function render(){
 phase='play';ready=false;busy=false;step=0;const row=data[idx];
 movie.classList.remove('celebrate','closing');movie.dataset.scene=row.scene;$('seal').textContent=row.stamp;
 $('act').textContent=row.act;$('count').textContent=(idx+1)+' / '+data.length;
 $('stage').hidden=false;$('result').hidden=true;slots.hidden=false;$('deck').hidden=false;$('intro').hidden=true;$('ending').hidden=true;
 $('guide').textContent=row.mode+'：'+row.ask;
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
 $('replay').disabled=false;prompt();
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
 await flight;sentence(slot,text);slot.className='slot filled';step++;
 if(step<row.answer.length){activeSlots[step].classList.add('active');busy=false;$('hint').textContent='いいね。つぎの字をタップ。';return}
 phase='result';enable(false);$('replay').disabled=true;$('hint').textContent='ページがひらいた！';
 ['result-py','result-zh','result-ja'].forEach((k,j)=>$(k).textContent=row.line[j]);
 $('guide').textContent=(row.pattern??row.answer).map((token,i)=>token??row.answer[(row.pattern.slice(0,i).filter(x=>!x)).length]).join('');$('result').hidden=false;slots.hidden=true;
 movie.classList.add('celebrate');
 await Promise.all([audio(row.result),wait(2300)]);
 await wait(600);
 if(++idx<data.length){movie.classList.add('closing');await wait(300);render();}
 else{
  phase='end';movie.dataset.scene='together';$('stage').hidden=true;$('deck').hidden=true;$('ending').hidden=false;
 }
}
function start(){idx=0;render()}
$('start').addEventListener('click',start);
$('restart').addEventListener('click',start);
$('replay').addEventListener('click',()=>{if(phase==='play'&&!busy)prompt()});
