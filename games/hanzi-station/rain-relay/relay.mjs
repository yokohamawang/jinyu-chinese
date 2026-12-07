const $=s=>document.querySelector(s);
const scene=$('#scene'),cast=$('#runner'),cue=$('#cue'),prompt=$('#prompt'),card=$('#linecard'),sentence=$('#sentence'),translation=$('#phrase-ja'),options=$('#options'),start=$('#start'),rehear=$('#listen'),sound=$('#sound'),voice=$('#voice'),endScreen=$('#result'),count=$('#count'),mode=$('#mode');
const stride=$('#stride');
const story=[
 {id:'umbrella',gap:[0,1],parts:['妈','妈'],warm:true,sprite:'mom',zh:['妈','妈','送','伞','来','了'],py:['mā','ma','sòng','sǎn','lái','le'],ja:'お母さんが傘を届けに来てくれた。'},
 {id:'work',gap:[0,1],parts:['医','生'],warm:true,sprite:'doctor',zh:['医','生','来','上','班','了'],py:['yī','shēng','lái','shàng','bān','le'],ja:'お医者さんが仕事に来た。'},
 {id:'nurse',gap:[0,1,2,3,4],parts:['妈妈','是','护士'],warm:false,sprite:'nurse',zh:['妈','妈','是','护','士'],py:['mā','ma','shì','hù','shì'],ja:'お母さんは看護師です。'},
 {id:'together',gap:[0,1,2,3,4,5,6,7,8],parts:['妈妈','和医生','一起工作'],warm:false,sprite:'doctor',zh:['妈','妈','和','医','生','一','起','工','作'],py:['mā','ma','hé','yī','shēng','yì','qǐ','gōng','zuò'],ja:'お母さんとお医者さんは一緒に働く。'},
 {id:'exam',gap:[0,1,2,3,4,5,6],parts:['医生','给小熊','看病'],warm:false,sprite:'doctor-in',zh:['医','生','给','小','熊','看','病'],py:['yī','shēng','gěi','xiǎo','xióng','kàn','bìng'],ja:'お医者さんが子グマを診る。'},
 {id:'home',gap:[0,1,2,3,4,5,6,7,8],parts:['雨停了，','我们','回家吧'],warm:false,sprite:'mom',zh:['雨','停','了','，','我','们','回','家','吧'],py:['yǔ','tíng','le','','wǒ','men','huí','jiā','ba'],ja:'雨がやんだよ。おうちに帰ろう。'}
];
for(const nam of ['doctor','nurse','child','doctor-in','mom-idle','mom-step','doctor-idle','doctor-step']){const img=new Image();img.src=nam+'.webp';}
for(const item of story){const a=new Audio('audio/'+item.id+'.mp3?v=301.593');a.preload='auto';}
const motion=matchMedia('(prefers-reduced-motion:reduce)');
let index=0,run=0,starts=0,stamps=0,muted=false,locked=false,errors=0,cancelAudio=null,clock=null,speechTick=0,placed=0;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function play(key){
 cancelAudio?.();voice.pause();if(muted)return Promise.resolve();
 const src=new URL('audio/'+key+'.mp3?v=301.593',document.baseURI).href;
 if(voice.src!==src)voice.src=src;else voice.currentTime=0;
 return new Promise(resolve=>{
  const end=()=>{clearTimeout(cap);voice.removeEventListener('ended',end);voice.removeEventListener('error',end);if(cancelAudio===end)cancelAudio=null;resolve();};
  const cap=setTimeout(end,5200);
  cancelAudio=end;voice.addEventListener('ended',end,{once:true});voice.addEventListener('error',end,{once:true});
  try{voice.play().catch(end);}catch{end();}
 });
}
const current=()=>story[index];
function glyph(ch,py){const el=document.createElement('span');el.className='glyph';const p=document.createElement('small');p.textContent=py;const h=document.createElement('span');h.lang='zh-Hans';h.textContent=ch;el.append(p,h);return el;}
function writeLine(d,revealed){
 card.hidden=false;translation.hidden=!revealed;translation.textContent=d.ja;
 const bits=[];
 const gapOffsets=new Map();
 let p=0;
 d.parts.forEach((seg,i)=>{gapOffsets.set(d.gap[p],{segment:i,count:Array.from(seg).length});p+=Array.from(seg).length;});
 let spoken='';
 for(let i=0;i<d.zh.length;i++){
  const g=gapOffsets.get(i);
  if(g){
   const group=document.createElement('span');group.className='word-slot';
   if(!revealed&&g.segment>=placed){
    group.classList.add('blank',d.warm?'slot-char':'slot-word');
    if(g.segment===placed)group.classList.add('slot-next');
    group.setAttribute('aria-label','空欄 '+(g.segment+1));spoken+='空欄';
   }else{
    group.classList.add('filled');
    for(let j=i;j<i+g.count;j++){const ch=d.zh[j];if(ch==='，'){const comma=document.createElement('span');comma.textContent=ch;group.append(comma);}else group.append(glyph(ch+(j===d.zh.length-1?'。':''),d.py[j]));spoken+=ch;}
   }
   bits.push(group);i+=g.count-1;
  }else{bits.push(glyph(d.zh[i]+(i===d.zh.length-1?'。':''),d.py[i]));spoken+=d.zh[i];}
 }
 sentence.replaceChildren(...bits);sentence.setAttribute('aria-label',spoken+'。');
}
function timed(){if(motion.matches||scene.dataset.speaking==='true')return false;const elapsed=(performance.now()-starts)%4400;return elapsed>=1680&&elapsed<=2450;}
function stopClock(){if(clock!==null){clearInterval(clock);clock=null;}}
function drawWindow(){
 if(scene.dataset.phase!=='round')return;
 const ok=timed();scene.dataset.window=ok?'yes':'no';
 cue.textContent=ok?'いまだ！':scene.dataset.speaking==='true'?'中国語を聞こう':motion.matches?'いつでも選べるよ':'傘の列が近づくよ';
}
async function listenFirst(d){
 const token=++speechTick;
 if(scene.dataset.speaking!=='false'){scene.dataset.speaking='true';drawWindow();}
 await play(d.id);
 if(token!==speechTick||scene.dataset.phase!=='round')return;
 if(scene.dataset.speaking==='true'){starts=performance.now();scene.dataset.speaking='false';drawWindow();}
}
function setupRound(){
 locked=false;errors=0;placed=0;stopClock();endScreen.hidden=true;start.hidden=true;options.hidden=false;rehear.hidden=false;cue.hidden=false;
 const d=current();
 scene.dataset.beat=d.id;scene.dataset.phase='round';scene.dataset.warm=String(d.warm);scene.dataset.bonus='no';scene.dataset.speaking='true';scene.dataset.window='no';
 scene.style.setProperty('--offset',['0%','-13%','-16%','-20%','0%','-8%'][index]);
 const canStep=d.sprite==='mom'||d.sprite==='doctor';
 scene.dataset.walk=String(canStep);
 cast.src=d.sprite+(canStep?'-idle.webp':'.webp');
 if(canStep)stride.src=d.sprite+'-step.webp';
 mode.textContent=d.warm?'組み合わせ':'文の組み立て';
 prompt.textContent=d.warm?'漢字を２つつなげよう。':'聞いた順にことばをタップ。';
 writeLine(d,false);
 drawOptions(d);
 drawWindow();clock=setInterval(drawWindow,75);listenFirst(d);
}
function drawOptions(d){
 const single={妈:['妈','mā'],医:['医','yī'],生:['生','shēng']};
 const order=d.warm?(index===0?['生','妈','医']:['生','妈','医']):[d.parts[2],d.parts[0],d.parts[1]];
 if(run%2===0)order.reverse();
 options.replaceChildren(...order.map(label=>{
  const b=document.createElement('button');b.type='button';b.className='option';b.setAttribute('aria-label',label);
  if(d.warm)b.append(glyph(...single[label]));
  else{
   const k=d.parts.indexOf(label);
   const pos=d.parts.slice(0,k).reduce((n,x)=>n+Array.from(x).length,0);
   const accent=document.createElement('span');accent.className='chunk';
   const p=document.createElement('small');p.textContent=d.py.slice(pos,pos+Array.from(label).length).filter(Boolean).join(' ');
   const written=document.createElement('strong');written.lang='zh-Hans';written.textContent=label;accent.append(p,written);b.append(accent);
   b.disabled=k<placed;
  }
  b.onclick=()=>choose(b,label);return b;
 }));
}
async function choose(b,label){
 if(locked||scene.dataset.phase!=='round')return;
 const d=current();
 if(label!==d.parts[placed]){b.setAttribute('aria-invalid','true');setTimeout(()=>b.removeAttribute('aria-invalid'),380);prompt.textContent=++errors>1?'もう一度聞いてみよう。':'おしい！ もう一度。';listenFirst(d);return;}
 placed++;writeLine(d,false);
 if(placed<d.parts.length){prompt.textContent=d.warm?'あと１文字。':'その調子、次のことばを選ぼう。';if(!d.warm)drawOptions(d);return;}
 locked=true;const token=run,bonus=timed();speechTick++;stopClock();if(bonus)stamps++;
 scene.dataset.bonus=bonus?'yes':'no';scene.dataset.window='no';scene.dataset.speaking='false';scene.dataset.phase='run';cue.textContent=bonus?'✦ 傘の列にぴったり！':'✓ 文ができた！';
 mode.textContent='正解！';prompt.textContent='声に出してみよう。';options.hidden=true;rehear.hidden=true;
 writeLine(d,true);
 await Promise.all([play(d.id),wait(2450)]);
 if(token!==run)return;index++;count.textContent=index+' / '+story.length;if(index===story.length)finish();else setupRound();
}
function finish(){
 stopClock();scene.dataset.phase='done';cue.hidden=true;card.hidden=true;endScreen.hidden=false;start.hidden=false;start.textContent='もう一度走る　↻';
 prompt.textContent='雨の日のお話、６つの文ができたよ。';
 $('#total').textContent=stamps?'✦ 傘の列にぴったり '+stamps+' 回':'６つの場面をクリア！';
}
start.onclick=()=>{run++;index=0;stamps=0;count.textContent='0 / '+story.length;setupRound();};
rehear.onclick=()=>listenFirst(current());
sound.onclick=()=>{muted=!muted;if(muted){voice.pause();cancelAudio?.();}sound.setAttribute('aria-pressed',String(muted));sound.textContent=muted?'音声 切':'音声 入';};
