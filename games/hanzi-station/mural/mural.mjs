const data=[
 {act:'はじめまして',scene:'greet',mode:'字を入れる',ask:'どこの国の人ですか？',pattern:['你是','哪',null,'人？'],answer:['国'],choices:['人','中','国'],prompt:'which',result:'which',line:['Nǐ shì nǎ guó rén?','你是哪国人？','どこの国の人ですか？']},
 {act:'自己紹介',scene:'greet',mode:'ことばを並べる',ask:'私は中国人です',answer:['我是','中国人'],choices:['日本人','中国人','我是'],prompt:'self',result:'you',line:['Wǒ shì Zhōngguó rén, nǐ ne?','我是中国人，你呢？','私は中国人です。あなたは？']},
 {act:'みんなを呼ぼう',scene:'tools',mode:'字を入れる',ask:'友達のみんな',pattern:['朋友',null],answer:['们'],choices:['国','们','人'],prompt:'friends',result:'invite',line:['Péngyoumen, lái huàhuà ba!','朋友们，来画画吧！','みんな、絵を描こう！']},
 {act:'いっしょに描こう',scene:'painting',mode:'聞き分け',ask:'最初に聞こえたことばを選ぼう。',answer:['咱们'],choices:['我们','你们','咱们'],prompt:'lets',result:'lets',note:'咱们 は聞き手も含む「私たち」。我们 も聞き手を含むことがあります。',line:['Zánmen yìqǐ huàhuà ba!','咱们一起画画吧！','いっしょに絵を描こう！']},
 {act:'大きな絵ができた！',scene:'painting',mode:'ことばを並べる',ask:'これは私たちの絵だよ！',answer:['这是','咱们的','画'],choices:['咱们的','画','这是'],prompt:'ours',result:'ours',line:['Zhè shì zánmen de huà!','这是咱们的画！','これは私たちの絵だよ！']}
];
const pinyin={'你是':'nǐ shì','哪':'nǎ','人？':'rén','国':'guó','人':'rén','中':'zhōng','我是':'wǒ shì','中国人':'Zhōngguó rén','日本人':'Rìběn rén','朋友':'péngyou','们':'men','我们':'wǒmen','你们':'nǐmen','咱们':'zánmen','这是':'zhè shì','咱们的':'zánmen de','画':'huà'};
const $=id=>document.getElementById(id), movie=$('movie'),voice=$('voice'),tiles=$('tiles'),slots=$('slots');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
for(const stem of ['greet','tools','painting','finished']){const img=new Image();img.src='./'+stem+'.webp'}
let cancelAudio=()=>{},idx=0,step=0,phase='intro',ready=false,busy=false,turn=0,activeSlots=[];
function audio(key) {
 cancelAudio();
 return new Promise(resolve=>{
  let timeout, done=false;
  const finish=ok=>{if(done)return;done=true;clearTimeout(timeout);voice.removeEventListener('ended',end);voice.removeEventListener('error',fail);resolve(ok)};
  const end=()=>finish(true),fail=()=>finish(false);
  cancelAudio=()=>{finish(false);voice.pause()};
  voice.addEventListener('ended',end,{once:true});voice.addEventListener('error',fail,{once:true});
  voice.src='./audio/'+key+'.mp3?v=301.593';timeout=setTimeout(()=>{voice.pause();finish(false)},9500);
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
 $('hint').textContent=ok?(data[idx].mode==='聞き分け'?'聞こえたことばをタップ':'左から順にタップ'):'字をタップ。右上から聞き直せます。';
}
function render(){
 phase='play';ready=false;busy=false;step=0;const row=data[idx];
 movie.classList.remove('celebrate','closing','unveil');movie.dataset.scene=row.scene;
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
  $('hint').textContent=row.mode==='聞き分け'?'最初の音をもう一度聞いて、選び直そう。':'ちがう字も試してみよう。';return;
 }
 busy=true;
 const slot=activeSlots[step];const flight=leap(b,slot);b.classList.add('used');
 await flight;sentence(slot,text);slot.className='slot filled';step++;
 if(step<row.answer.length){activeSlots[step].classList.add('active');busy=false;$('hint').textContent='いいね。つぎの字をタップ。';return}
 phase='result';enable(false);$('replay').disabled=true;$('hint').textContent='色がそろった！';
 ['result-py','result-zh','result-ja'].forEach((k,j)=>$(k).textContent=row.line[j]);
 $('guide').textContent=(row.pattern??row.answer).map((token,i)=>token??row.answer[(row.pattern.slice(0,i).filter(x=>!x)).length]).join('');$('result').hidden=false;slots.hidden=true;
 movie.classList.add('celebrate');
 if(idx===data.length-1)movie.classList.add('unveil');
 $('note').textContent=row.note||'';$('note').hidden=!row.note;
 $('track').children[idx].className='done';
 await Promise.all([audio(row.result),wait(2300)]);
 await wait(600);
 if(++idx<data.length){movie.classList.add('closing');await wait(300);render();}
 else{
  phase='end';movie.dataset.scene='finished';$('stage').hidden=true;$('deck').hidden=true;$('ending').hidden=false;
 }
}
function start(){idx=0;render()}
$('start').addEventListener('click',start);
$('restart').addEventListener('click',start);
$('replay').addEventListener('click',()=>{if(phase==='play'&&!busy)prompt()});
