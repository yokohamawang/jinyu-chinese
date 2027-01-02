import {installContextReview} from "../shared/context-review.mjs?v=301.928";
const $=s=>document.querySelector(s);
const stage=$('.stage'),cast=$('.cast'),markup=$('#markup'),prompt=$('#prompt'),tiles=$('#tiles'),start=$('#start'),listen=$('#listen'),film=$('#film'),panel=$('#panel'),album=$('#album'),done=$('#finished'),sound=$('#sound'),tag=$('#tag');
const words={
  friend:{chars:[['朋','péng'],['友','you']],audio:'pengyou-lesson',photo:'friend'},
  dad:{chars:[['爸','bà'],['爸','ba']],audio:'baba-lesson',photo:'dad'}
};
const caption=$('#scene-caption');
const extensions={
 friend:{intro:['我的好朋友','wǒ de hǎo péngyou','私の仲のいい友だち'],result:['和朋友照相','hé péngyou zhàoxiàng','友だちと写真を撮る']},
 dad:{intro:['这是我爸爸','zhè shì wǒ bàba','こちらは私の父です'],result:['和爸爸合影','hé bàba héyǐng','お父さんと一緒に写真を撮る']}
};
function showCaption([zh,py,ja]){
 caption.querySelector('.phrase-zh').textContent=zh;
 caption.querySelector('.phrase-pinyin').textContent=py;
 caption.querySelector('.phrase-ja').textContent=ja;
 caption.hidden=false;
}
const rounds=[
 {training:true,key:'friend',missing:0,choices:[['爸','bà'],['朋','péng'],['友','yǒu']]},
 {training:true,key:'dad',missing:0,choices:[['友','yǒu'],['爸','bà'],['朋','péng']]},
 {training:false,key:'friend'},
 {training:false,key:'dad'}
];
let attempt=0,index=0,muted=false,busy=false,errors=0,shots=[],active=null,run=0;
const playback=$('#studio-audio');
const warm=Object.fromEntries(Object.entries(words).map(([k,w])=>{const a=new Audio('audio/'+w.audio+'.mp3?v=301.593');a.preload='auto';return[k,a]}));
function play(key,isPhrase=false) {
 if(active){active.pause();active.currentTime=0;active=null;}
 if(muted)return Promise.resolve();
 const a=playback,src=isPhrase?new URL('audio/'+key+'.mp3?v=301.593',document.baseURI).href:warm[key].src;
 if(a.src!==src)a.src=src;
 active=a;
 return new Promise(resolve=>{
   const end=()=>{clearTimeout(max);a.removeEventListener('ended',end);a.removeEventListener('error',end);resolve();};
   const max=setTimeout(end,isPhrase?6200:3800);a.addEventListener('ended',end,{once:true});a.addEventListener('error',end,{once:true});
   a.currentTime=0;a.play().catch(end);
 });
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function round(){const base=rounds[index];return {...base,missing:index===0&&attempt%2===0?1:base.missing,key:!base.training&&attempt%2===0?rounds[rounds.length+1-index].key:base.key};}
function glyph([char,pinyin]){const r=document.createElement('ruby');r.className='han';const p=document.createElement('small');p.textContent=pinyin;r.append(p,document.createTextNode(char));return r;}
function makeTile(chars,match,aria){const b=document.createElement('button');b.className='tile';b.type='button';b.setAttribute('aria-label',aria);b.append(...chars.map(glyph));b.onclick=()=>select(b,match);return b;}
function labels(w){return w.chars.map(x=>x[0]).join('');}
function drawStrip(){tag.textContent='フィルム '+shots.length+' / '+rounds.length;film.replaceChildren(...rounds.map((_,i)=>{const d=document.createElement('div');d.className='thumb'+(shots[i]?' taken':'');if(shots[i]){const im=new Image();im.src=words[shots[i]].photo+'.webp';im.alt=labels(words[shots[i]]);d.append(im);}return d;}));}
function drawWord(visible,full=false){const r=round(),w=words[r.key];markup.hidden=!visible;markup.replaceChildren(...w.chars.map((ch,i)=>{if(full||i!==r.missing)return glyph(ch);const slot=document.createElement('span');slot.className='missing';slot.setAttribute('aria-label','空欄');return slot;}));}
function showRound(){
 const r=round(),w=words[r.key];busy=false;errors=0;
 caption.hidden=true;stage.dataset.state='round';stage.dataset.last=String(!r.training);
 cast.src=w.photo+'.webp';start.hidden=true;tiles.hidden=false;listen.hidden=false;
 prompt.textContent=r.training?'聞こえたことばを完成させよう。':'聞こえたことばを選ぼう。';
 drawWord(r.training);const opt=r.training?r.choices.map(x=>[x]):[words.dad.chars,words.friend.chars];
 if(index===0&&r.missing===1)opt[2]=[['友','you']];
 const ordering=r.training&&attempt%2===0?[opt[2],opt[0],opt[1]]:opt;
 const answer=r.training?w.chars[r.missing][0]:labels(w);
 tiles.replaceChildren(...ordering.map(x=>{const lbl=x.map(c=>c[0]).join('');return makeTile(x,lbl===answer,lbl)}));
 play(r.key);
}
function finish(){
 caption.hidden=true;stage.dataset.state='done';markup.hidden=true;done.hidden=false;
 album.replaceChildren(...shots.map((key,i)=>{const w=words[key];const b=document.createElement('button');b.type='button';b.className='album-card';b.setAttribute('aria-label',labels(w)+'を聞く・写真'+(i+1));const pic=new Image();pic.src=w.photo+'.webp';pic.alt='';if(!rounds[i].training)pic.style.scale='-1 1';const label=document.createElement('span'),p=document.createElement('small');p.textContent=w.chars.map(c=>c[1]).join(' ');label.append(p,document.createTextNode(labels(w)));b.append(pic,label);b.onclick=()=>play(key);return b;}));
 tiles.hidden=true;listen.hidden=true;start.hidden=false;start.textContent='もう一度撮る　↻';
 prompt.textContent='写真をタップすると、ことばを聞けるよ。';$('#contextReview').hidden=false;
}
async function select(b,match){
 if(busy||stage.dataset.state!=='round')return;
 const {key,training}=round();
 if(!match){b.dataset.error='true';setTimeout(()=>delete b.dataset.error,320);prompt.textContent=++errors>1?'もう一度聞いてみよう。':'おしい！ もう一度。';play(key);return;}
 busy=true;const stamp=run;[...tiles.children].forEach(t=>t.disabled=true);b.dataset.picked='true';
 const variant=training?'intro':'result';
 drawWord(true,true);stage.dataset.state='capture';prompt.textContent='撮れた！';listen.hidden=true;tiles.hidden=true;
 showCaption(extensions[key][variant]);
 shots.push(key);drawStrip();
 await Promise.all([play(variant+'-'+key,true),sleep(2400)]);if(stamp!==run)return;
 index++;if(index===rounds.length)finish();else showRound();
}
start.onclick=()=>{$('#contextReview').hidden=true;run++;attempt++;index=0;shots=[];done.hidden=true;drawStrip();showRound();};
listen.onclick=()=>play(round().key);
sound.onclick=()=>{muted=!muted;if(muted&&active){active.pause();active.dispatchEvent(new Event('ended'));}sound.setAttribute('aria-pressed',String(muted));sound.setAttribute('aria-label',muted?'音声をオンにする':'音声をミュート');sound.textContent=muted?'音声 切':'音声 入';};
drawStrip();

installContextReview("photo", $("#contextReview"),{stopGameAudio:()=>{if(active){active.pause();active=null;}},isMuted:()=>muted});
