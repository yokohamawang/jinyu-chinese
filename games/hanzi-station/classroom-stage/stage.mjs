const data=[
 {act:'朝のあいさつ',scene:'classroom',mode:'字をつなぐ',ask:'先生',answer:['老','师'],choices:['师','生','老'],prompt:'laoshi',result:'greet',line:['Lǎoshī hǎo!','老师好！','先生、こんにちは！']},
 {act:'地球儀を見よう',scene:'globe',mode:'字をつなぐ',ask:'日本',answer:['日','本'],choices:['本','日','生'],prompt:'riben',result:'map',line:['Zhè shì Rìběn.','这是日本。','これは日本です。']},
 {act:'自己紹介',scene:'globe',mode:'文をつくる',ask:'私は日本人です',answer:['我是','日本人'],choices:['日本人','老师','我是'],prompt:'person',result:'person',line:['Wǒ shì Rìběn rén.','我是日本人。','私は日本人です。']},
 {act:'ケーキのひみつ',scene:'birthday',mode:'字をつなぐ',ask:'誕生日',answer:['生','日'],choices:['日','师','生'],prompt:'shengri',result:'cake',line:['Zhè shì shēngrì dàngāo.','这是生日蛋糕。','これは誕生日ケーキです。']},
 {act:'今日は何の日？',scene:'birthday',mode:'文をつくる',ask:'今日は先生の誕生日です',answer:['今天','是','老师的','生日'],choices:['生日','老师的','今天','是'],prompt:'today',result:'today',line:['Jīntiān shì lǎoshī de shēngrì.','今天是老师的生日。','今日は先生の誕生日です。']},
 {act:'先生へのお祝い',scene:'birthday',mode:'文をつくる',ask:'先生、お誕生日おめでとう',answer:['老师','生日','快乐'],choices:['快乐','老师','生日'],prompt:'wish',result:'wish',line:['Lǎoshī, shēngrì kuàilè!','老师，生日快乐！','先生、お誕生日おめでとうございます！']}
];
const pinyin={'老':'lǎo','师':'shī','生':'shēng','日':'rì','本':'běn','日本人':'Rìběn rén','老师':'lǎoshī','我是':'wǒ shì','生日':'shēngrì','老师的':'lǎoshī de','今天':'jīntiān','是':'shì','快乐':'kuàilè'};
const $=id=>document.getElementById(id), movie=$('movie'),voice=$('voice'),tiles=$('tiles'),slots=$('slots');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
for(const stem of ['classroom','globe','birthday']){const img=new Image();img.src='./'+stem+'.webp'}
let cancelAudio=()=>{},idx=0,step=0,phase='intro',ready=false,busy=false,turn=0;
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
 $('hint').textContent=ok?'左から順にタップ':'字をタップ。右上から聞き直せます。';
}
function render(){
 phase='play';ready=false;busy=false;step=0;const row=data[idx];
 movie.classList.remove('celebrate');movie.dataset.scene=row.scene;
 $('act').textContent=row.act;$('count').textContent=(idx+1)+' / '+data.length;
 $('stage').hidden=false;$('result').hidden=true;slots.hidden=false;$('deck').hidden=false;$('intro').hidden=true;$('ending').hidden=true;
 $('guide').textContent=row.mode+'：'+row.ask;
 $('track').replaceChildren(...data.map((_,i)=>Object.assign(document.createElement('i'),{className:i<idx?'done':i===idx?'here':''})));
 slots.replaceChildren(...row.answer.map((_,i)=>Object.assign(document.createElement('span'),{className:'slot'+(i===0?' active':''),textContent:'·'})));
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
 const motion=f.animate([{transform:'translate(0,0) rotate(0)'},{offset:.56,transform:'translate('+x*.54+'px,'+(y*.43-23)+'px) scale(1.05) rotate(-6deg)'},{transform:'translate('+x+'px,'+y+'px) scale(.74) rotate(0)',opacity:.75}],{duration:340,easing:'cubic-bezier(.18,.56,.26,1)'});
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
 const slot=slots.children[step];const flight=leap(b,slot);b.classList.add('used');
 await flight;sentence(slot,text);slot.className='slot filled';step++;
 if(step<row.answer.length){slots.children[step].classList.add('active');busy=false;$('hint').textContent='いいね。つぎの字をタップ。';return}
 phase='result';enable(false);$('replay').disabled=true;$('hint').textContent='ことばがつながった！';
 ['result-py','result-zh','result-ja'].forEach((k,j)=>$(k).textContent=row.line[j]);
 $('guide').textContent=row.answer.join('');$('result').hidden=false;slots.hidden=true;
 movie.classList.add('celebrate');
 await Promise.all([audio(row.result),wait(2300)]);
 await wait(600);
 if(++idx<data.length)render();
 else{
  phase='end';$('stage').hidden=true;$('deck').hidden=true;$('ending').hidden=false;
 }
}
function start(){idx=0;render()}
$('start').addEventListener('click',start);
$('restart').addEventListener('click',start);
$('replay').addEventListener('click',()=>{if(phase==='play'&&!busy)prompt()});
