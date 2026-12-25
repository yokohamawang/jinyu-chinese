const $=s=>document.querySelector(s);
const hero=$('#hero'), target=$('#target'), choices=$('#choices'), feedback=$('#feedback');
const audio=$('#speech-track'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const phases=[
 {name:'見つける',prompt:'向こうに誰かいる。空欄に一字を入れよう。',hint:'「見える」は「看见」。jiàn の字を探そう。',slots:[['看','kàn'],null],key:'见',cue:'look',audio:'see',line:'看见',py:'kàn jiàn',ja:'見える・目にする',message:'見つけた！',speech:'看见了！',options:[['见','jiàn'],['起','qǐ'],['再','zài']]},
 {name:'会いに行く',prompt:'ふたりが待ち合わせ。会うときのことばを選ぼう。',hint:'これから会うなら「见面」。お別れは「再见」。',slots:[null],key:'见面',cue:'meet',audio:'meet',line:'见面',py:'jiàn miàn',ja:'会う・顔を合わせる',message:'会えた！',speech:'见面！',options:[['见面','jiàn miàn'],['再见','zài jiàn']]},
 {name:'帰り道',prompt:'友だちが手を振って帰るよ。また明日、なんて言う？',hint:'会ったときは「你好」。帰りぎわは「明天见」。',slots:[null],key:'明天见',cue:'bye',audio:'bye',line:'明天见',py:'míng tiān jiàn',ja:'また明日',message:'向こうで友だちも手を振った！',speech:'明天见！',options:[['你好','nǐ hǎo'],['明天见','míng tiān jiàn']]},
];
const alternate={...phases[2],prompt:'友だちがもう帰るよ。別れのあいさつは？',hint:'会ったときは「你好」。帰りぎわは「再见」。',key:'再见',cue:'farewell',audio:'farewell',line:'再见',py:'zài jiàn',ja:'さようなら',speech:'再见！',options:[['你好','nǐ hǎo'],['再见','zài jiàn']]};
const script=n=>n===2&&run%2===1?alternate:phases[n];
let run=0,current=-1,locked=false,tries=0,muted=false,active=null;
const stop=()=>{
 if(active){active();active=null;}
 audio.pause();audio.removeAttribute('src');audio.load();
};
function voice(file){
 stop();
 if(muted)return Promise.resolve();
 return new Promise(resolve=>{
  let timer;const finish=()=>{
   clearTimeout(timer);audio.removeEventListener('ended',finish);audio.removeEventListener('error',finish);
   if(active===finish)active=null;
   resolve();
  };
  active=finish;audio.addEventListener('ended',finish,{once:true});audio.addEventListener('error',finish,{once:true});
  timer=setTimeout(finish,5200);
  audio.src='./audio/'+file+'.mp3?v=301.593';
  audio.play().catch(finish);
 });
}
function option(c,py,act,ja=''){
 const b=document.createElement('button');b.type='button';b.className='choice';b.lang='zh-Hans';b.dataset.key=c;
 const say=document.createElement('small');say.lang='zh-Latn-pinyin';say.textContent=py;
 const glyph=document.createElement('span');glyph.textContent=c;
 b.append(say,glyph);if(ja){const meaning=document.createElement('span');meaning.lang='ja';meaning.className='recap-ja';meaning.textContent=ja.replace(/・/g,"\n");b.append(meaning)}b.addEventListener('click',()=>act(b,c));return b;
}
function tile(d,win){
 target.replaceChildren(...d.slots.map(slot=>{
  const el=document.createElement('span');el.className='tile';
  if(!slot&&!win){el.classList.add('open');el.setAttribute('aria-label','空欄');return el;}
  const [glyph,py]=slot||[d.key,d.options.find(o=>o[0]===d.key)[1]];
  const a=document.createElement('small');a.lang='zh-Latn-pinyin';a.textContent=py;
  el.append(a,document.createTextNode(glyph));
  if(!slot)el.classList.add('filled');
  return el;
 }));
 if(win){const ja=document.createElement('span');ja.className='answer-ja';ja.lang='ja';ja.textContent=d.ja;target.append(ja)}
}
function phase(n,focus=false){
 current=n;locked=false;tries=0;
 const d=script(n);
 hero.dataset.stage=String(n+1);hero.dataset.open='no';hero.dataset.greet='no';
 const label=$('.scene-label');label.textContent=['灯り市の入口','待ち合わせの広場','友だちの帰り道'][n];label.hidden=false;
 $('.speech').hidden=true;$('#scene-name').textContent=d.name;$('#prompt').textContent=d.prompt;
 $('.result').hidden=true;$('.play').hidden=false;feedback.textContent='';
 choices.style.setProperty('--choices',d.options.length);
 const order=run%2?d.options:[...d.options].reverse();
 choices.replaceChildren(...order.map(([han,py])=>option(han,py,choose)));
 tile(d,false); dots(n);
 if(focus)$('button.choice').focus({preventScroll:true});
}
function dots(n){[...$('.beats').children].forEach((li,i)=>li.classList.toggle('on',i<n));}
function fly(b,word){
 if(reduced.matches)return;
 const hole=target.querySelector('.open');
 if(!hole)return;
 const a=b.getBoundingClientRect(),z=hole.getBoundingClientRect();
 const chip=document.createElement('i');chip.className='flying';chip.textContent=word;chip.setAttribute('aria-hidden','true');
 chip.style.left=(a.left+a.width/2)+'px';chip.style.top=(a.top+a.height/2)+'px';
 document.body.append(chip);
 const dx=z.left+z.width/2-(a.left+a.width/2),dy=z.top+z.height/2-(a.top+a.height/2);
 chip.animate([{transform:'translate(-50%,-50%) scale(.95)',opacity:.95},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale(.82)',opacity:.05}],{duration:340,easing:'cubic-bezier(.14,.71,.38,1)'}).finished.then(()=>chip.remove(),()=>chip.remove());
}
function spark(x,y){
 const nodes=hero.querySelector('.burst');
 for(let i=0;i<(reduced.matches?3:23);i++){
  const dot=document.createElement('i'),a=i*2.4,rad=25+(i*17)%86;
  dot.style.cssText='--x:'+x+'%;--y:'+y+'%;--s:'+(3+(i%4))+'px;--color:'+['#ffda74','#ffc2ad','#fff0c0'][i%3];
  nodes.append(dot);const dx=rad*Math.cos(a),dy=rad*Math.sin(a)-18;
  dot.animate([{opacity:1,transform:'translate(0,0)'},{opacity:0,transform:'translate('+dx+'px,'+dy+'px)'}],{duration:reduced.matches?220:500+(i%7)*75,easing:'cubic-bezier(.15,.67,.47,1)'}).finished.then(()=>dot.remove(),()=>dot.remove());
 }
}
async function choose(b,c){
 if(locked)return;
 const n=current,d=script(n),focus=b.matches(':focus-visible');
 if(c!==d.key){
  tries++;feedback.textContent=d.hint;b.classList.add('miss');
  b.animate([{translate:'0'},{translate:'-4px'},{translate:'4px'},{translate:'0'}],{duration:reduced.matches?1:230});
  if(tries>1)choices.querySelector('[data-key="'+d.key+'"]').classList.add('guided');
  return;
 }
 locked=true;
 [...choices.children].forEach(btn=>btn.setAttribute('aria-disabled','true'));b.classList.add('picked');
 fly(b,c);tile(d,true);hero.dataset.open='yes';feedback.textContent=d.message;
 const say=$('.speech');say.textContent=d.speech;say.hidden=false;
 spark(n===0?69:58,n===2?40:48);dots(n+1);
 // Keep "见面" and the greeting in a single user-triggered media play on mobile.
 if(n===1){
  const greeting=new Promise(resolve=>setTimeout(()=>{
   hero.dataset.greet='yes';say.textContent='你好！';feedback.textContent='会えたら、まず「你好！」';
   spark(49,43);resolve();
  },1244));
  await Promise.all([voice('meet-hello'),greeting,new Promise(r=>setTimeout(r,2375))]);
 }else{
  await Promise.all([voice(d.audio),new Promise(r=>setTimeout(r,2200))]);
 }
 if(n<2){phase(n+1,focus);void voice(script(current).cue);return;}
 result(focus);
}
function result(focus){
 hero.dataset.stage='4';$('.scene-label').textContent=run%2?'✓ またね':'✓ また明日';
 $('.result h2').textContent=run%2?'またね！':'また明日！';
 $('.play').hidden=true;$('.result').hidden=false;
 $('#recap').replaceChildren(...phases.map((_,i)=>script(i)).map(d=>option(d.line,d.py,()=>{if(muted){muted=false;setSound();}void voice(d.audio);},d.ja)));
 if(focus)$('#replay').focus({preventScroll:true});
}
function launch(from){
 const focus=from.matches(':focus-visible');
 run++;hero.dataset.route=run%2?'rose':'amber';
 phase(0,focus);void voice(script(current).cue);
}
function setSound(){
 const b=$('#sound');b.setAttribute('aria-pressed',String(muted));b.setAttribute('aria-label',muted?'音をつける':'音を消す');
 if(muted)stop();
}
$('#sound').onclick=()=>{muted=!muted;setSound();};
$('#listen').onclick=()=>{if(locked)return;if(muted){muted=false;setSound();}void voice(script(current).cue);};
$('#start').onclick=e=>launch(e.currentTarget);
$('#replay').onclick=e=>launch(e.currentTarget);
addEventListener('pagehide',stop);
const assets=[...document.querySelectorAll('.actor img')];
Promise.all(assets.map(i=>i.decode())).then(()=>{$('#start').disabled=false},()=>{$('#start').textContent='画像を読み込めませんでした'});
