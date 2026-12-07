import {secondDeck,recognitionDeck} from './station-two.mjs?v=301.580';
import {thirdDeck} from './station-three.mjs?v=301.568';
const station=new URLSearchParams(location.search).get('station');
const second=station==='02',third=station==='03';
const $=s=>document.querySelector(s),houses=[...document.querySelectorAll('.house')];
const firstDeck=[
 {before:'',fill:'你',after:'好！',ship:'你',cue:'会った人に「こんにちは」。'},
 {before:'你',fill:'好',after:'！',ship:'好',cue:'「你好」の二文字目。'},
 {before:'',fill:'谢',after:'谢你！',ship:'谢',cue:'プレゼントをもらって「ありがとう」。'},
 {before:'欢迎',fill:'你',after:'！',ship:'你',cue:'「ようこそ、あなたを歓迎します」。'},
 {before:'今天真',fill:'好',after:'！',ship:'好',cue:'「今日は本当にいい日だね！」'},
 {before:'谢',fill:'谢',after:'你的帮助！',ship:'谢',cue:'助けてくれた人にお礼をとどけよう。'},
 {before:'',fill:'你',after:'来了！',ship:'你',cue:'友だちに「来てくれたんだ！」。'}
];
const reading=[
 [[],['Nǐ'],['hǎo']],
 [['Nǐ'],['hǎo'],[]],
 [[],['Xiè'],['xie','nǐ']],
 [['Huān','yíng'],['nǐ'],[]],
 [['Jīn','tiān','zhēn'],['hǎo'],[]],
 [['Xiè'],['xie'],['nǐ','de','bāng','zhù']],
 [[],['Nǐ'],['lái','le']]
];
firstDeck.forEach((q,i)=>q.reading=reading[i]);
const deck=third?thirdDeck:second?secondDeck:firstDeck;
const letters=third?['对','起','再']:second?['不','客','气']:['你','好','谢'];
const desks={'不':'返事の窓口','客':'来客の窓口','气':'天気・空気'};
let atDesk=false,stamps=new Set(),recognition=second;
document.documentElement.classList.add('post-physical',third?'post-bridge':second?'post-desk':'post-stamp');
if(third){
 document.documentElement.classList.add('post-station-three');
 document.title='広場のことば橋 | KoePanda';
 $('#post-office h1').textContent='広場のことば橋';
 $('#post-office header .eyebrow').textContent='KOEPANDA · 広場の夕便';
 $('#scene').setAttribute('aria-label','夕暮れのことば広場');
 ['对','起','再'].forEach((ch,i)=>{const house=houses[i];house.dataset.letter=ch;house.querySelector('b').textContent=ch;house.setAttribute('aria-label',ch+' のポスト');});
}
if(second){
 document.documentElement.classList.add('post-station-two','post-recognition');
 document.title='小音のことば案内所 | KoePanda';
 $('#post-office h1').textContent='小音のことば案内所';
 $('#post-office header .eyebrow').textContent='KOEPANDA · 案内所便';
 $('#scene').setAttribute('aria-label','灯りがともる案内所');
 ['不','客','气'].forEach((ch,i)=>{const house=houses[i];house.dataset.letter=ch;house.querySelector('b').textContent=ch;house.setAttribute('aria-label',ch+' のポスト');});
}
$('#intro p').textContent=third?'一字ずつ橋をつなごう。完成すると、小音が橋を渡るよ。':second?'看板を直すと、窓に明かりがつくよ。':'手紙の空欄に、上の字の切手を貼って届けよう。';
$('#post-start').textContent=third?'橋をつなぐ':second?'看板を直しに行く':'切手を貼りに行く';
function signWindows(){
 const group=$('#sign-windows');
 group.hidden=!recognition;
 $('#sign-mission').hidden=!recognition||count===3;
 if(!recognition)return;
 group.replaceChildren(...recognitionDeck.map((q,i)=>{
  const win=document.createElement('div'),sign=document.createElement('span');
  win.className='sign-window';win.setAttribute('role','img');
  sign.className='sign-slot';sign.lang='zh-Hans';
  if(i<count){win.classList.add('repaired');sign.textContent=q.fill;win.setAttribute('aria-label',q.fill+' の看板は取り付け済み');}
  else if(i===count&&index===count){win.classList.add('active');win.setAttribute('aria-label',(i+1)+'番目の看板を直す');}
  else win.setAttribute('aria-label',(i+1)+'番目の看板はまだ空いている');
  win.append(sign);return win;
 }));
}
if(second)$('#round-count').textContent='0 / 3 枚';
function presentTargets(firstPhase=false){
 const n=recognition?(round-1)%letters.length:second&&!firstPhase?(index+1)%letters.length:0;
 houses.forEach((h,i)=>{
  const ch=letters[(i+n)%letters.length],label=firstPhase?desks[ch]:ch;
  h.dataset.letter=ch;h.querySelector('b').textContent=label;h.setAttribute('aria-label',firstPhase?label:ch);
  h.querySelector('b').lang=firstPhase?'ja':'zh-Hans';
 });
 $('#scene').classList.toggle('lanes',firstPhase);
 $('#job-label').textContent=recognition?'お手本':firstPhase?'用件に合う窓口を選ぶ':third?'橋に入れる一字':second?'窓口で、ひとこと': '切手を貼る場所';
}
function bridgeTiles(pop=false){
 if(!third)return;
 const walk=$('#bridge-deck');walk.hidden=false;
 const planned=Math.min(12,queue.length);
 walk.replaceChildren(...Array.from({length:planned},(_,i)=>{
  const s=document.createElement('span');const q=queue[i];
  s.className=i<count?'placed'+(pop&&i===count-1?' fresh':''):i===count?'gap':'waiting';if(i<count)s.textContent=q.fill;
  return s;
 }));
}
function flyGlyph(h,ch,dest=$('#blank')){if(!dest||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const a=h.getBoundingClientRect(),b=dest.getBoundingClientRect();
 const token=document.createElement('span');token.className='post-fly-glyph';token.textContent=ch;token.setAttribute('aria-hidden','true');
 token.style.left=(a.left+a.width/2)+'px';token.style.top=(a.top+a.height/2)+'px';document.body.append(token);
 const x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.top-a.height/2;
 const v=token.animate([{transform:'translate(-50%,-50%)'},{transform:'translate(calc(-50% + '+x+'px),calc(-50% + '+y+'px)) scale(.78)'}],{duration:310,easing:'ease-in-out'});
 v.finished.then(()=>token.remove(),()=>token.remove());
}
const preference='kp-hanzi-town-pinyin';
let pinyin=true,answerVisible=false;
try{pinyin=localStorage.getItem(preference)!=='off';}catch{}
function paintLetter(q){
 const task=$('#task'),button=$('#post-pinyin');
 task.replaceChildren();task.classList.toggle('no-pinyin',!pinyin);
 button.setAttribute('aria-pressed',String(pinyin));button.textContent=pinyin?'ピンイン：入':'ピンイン：切';
 let prev;
 function add(text,pinyinRows,isAnswer=false){
  let idx=0;
  for(const ch of text){
   if(!/\p{Script=Han}/u.test(ch)){
    const tail=document.createElement('span');tail.className='letter-punct';tail.textContent=ch;
    (prev||task).append(tail);continue;
   }
   const unit=document.createElement('span');unit.className='letter-unit';
   const ruby=document.createElement('ruby'),base=document.createElement('span'),rt=document.createElement('rt');
   const concealed=isAnswer&&!answerVisible;
   if(isAnswer){ruby.id='blank';ruby.className=concealed?'blank':recognition&&!unlocked?'model':'filled';}
   base.className='letter-glyph';base.textContent=concealed?'　':ch;
   if(concealed)base.setAttribute('aria-label','空欄');
   rt.lang='zh-Latn';rt.hidden=!pinyin;
   rt.textContent=concealed?'':pinyinRows[idx];
   ruby.append(base,rt);unit.append(ruby);task.append(unit);prev=unit;idx++;
  }
 }
 add(q.before,q.reading[0]);add(q.fill,q.reading[1],true);add(q.after,q.reading[2]);
}
$('#post-pinyin').onclick=()=>{
 pinyin=!pinyin;
 try{localStorage.setItem(preference,pinyin?'on':'off');}catch{}
 const q=queue[index];if(q)paintLetter(q);
};
const line=q=>q.before+q.fill+q.after;
let queue=[],index=0,misses=new Map(),unlocked=false,mode='normal',count=0,round=0;
let voice=null,serial=0,measureTimer=0,wait=0,land=0,rebound=0;
const embedded=parent!==window;
const back=document.querySelector('.post-return');if(back)back.hidden=embedded;
function tell(type,body={}){if(embedded)parent.postMessage({type,...body},location.origin);}
function stopVoice(){clearTimeout(wait);serial++;voice?.();voice=null;$('#listen').removeAttribute('aria-busy');}
function say(txt,rate=.76,cb=()=>{}){
 stopVoice();let ticket=serial;
 const end=(bad=false)=>{if(ticket!==serial)return;stopVoice();cb(bad);};
 wait=setTimeout(()=>end(true),3200);
 try{const go=window.KP_AUDIO_SESSION?.speakMandarin;if(!go)end(true);else {const v=go(txt,{rate,immediate:true,onStart:()=>{if(ticket===serial)$('#listen').setAttribute('aria-busy','true');},onEnd:()=>end(),onError:()=>end(true)});if(ticket===serial)voice=v;}}
 catch{end(true);}
}
let sentencePlayer=null;
const sentenceClips={
 '你好！':'nihao','谢谢你！':'xiexieni','欢迎你！':'huanyingni','今天真好！':'jintianzhenhao',
 '谢谢你的帮助！':'xiexiebangzhu','你来了！':'nilaile','不用谢！':'buyongxie','客人来了。':'kerenlaile',
 '今天的天气很好。':'tianqihenhao','不要着急。':'buyaozhaoji','欢迎客人！':'huanyingkeren',
 '空气很清新。':'kongqihenqingxin','不客气！':'bukeqi',
 '对不起！':'duibuqi',
 '你说得对。':'ni-shuo-de-dui',
 '起来吧！':'qilai-ba',
 '明天再见！':'mingtian-zaijian',
 '我七点起床。':'wo-qidian-qichuang',
 '请再说一遍。':'qing-zai-shuo-yibian',
 '再来一次！':'zai-lai-yici'
};
function saySentence(q,cb=()=>{}){
 stopVoice();const ticket=serial;
 const end=(bad=false)=>{if(ticket!==serial)return;stopVoice();cb(bad);};
 const clip=sentenceClips[line(q)];
 if(!clip){end(true);return;}
 try{
  const audio=sentencePlayer??=new Audio();
  const src=new URL('./audio/'+(third?'bridge-zh/':'sentences-zh/')+clip+'.mp3?v=301.593',import.meta.url).href;
  if(audio.src!==src)audio.src=src;
  audio.currentTime=0;
  audio.onplaying=()=>{if(ticket===serial)$('#listen').setAttribute('aria-busy','true');};
  audio.onended=()=>end();audio.onerror=()=>end(true);
  voice=()=>{audio.onplaying=audio.onended=audio.onerror=null;audio.pause();};
  wait=setTimeout(()=>end(true),5200);
  window.KP_AUDIO_SESSION?.preparePlayback?.();
  audio.play().catch(()=>end(true));
 }catch{end(true);}
}
function read(automatic=false){
 const q=queue[index];if(!q||unlocked)return;
 if(recognition){say(q.fill,.76,bad=>{if(bad)$('#feedback').textContent='音が出なくても、お手本を見て続けられるよ。';});return;}
 const readResult=bad=>{if(bad)$('#feedback').textContent=automatic?'音が出ないときは「もう一度聞く」を押してね。':'音声を再生できません。手紙のヒントで続けられます。';};
 // Hide the answer visually, but play the complete prompt.
 saySentence(q,readResult);
}
function reset(){
 clearTimeout(land);clearTimeout(rebound);stopVoice();
 houses.forEach(h=>h.classList.remove('miss','land'));$('#flight').className='';
}
function start(which){
 reset();mode=which;recognition=second&&which!=='express';
 document.documentElement.classList.toggle('post-recognition',recognition);index=count=0;round++;misses.clear();stamps.clear();houses.forEach(h=>h.classList.remove('lit'));
 $('#scene').classList.remove('win','served');$('.courier').classList.remove('move');
 const regular=round===1?[2,0,4,3,5]:round%2?[0,5,6,1,2]:[3,1,5,6,2]; const fast=[6,1,5,0,4,2,3];
 queue=(recognition?recognitionDeck: (which==='express'?fast:regular).map(i=>deck[i])).map(q=>({...q}));$('#intro').hidden=true;$('#letter').hidden=false;$('#done').hidden=true;
 $('#job-board').hidden=false;$('#post-ink').hidden=recognition;
 render();
}
function render(){
 reset();unlocked=false;atDesk=!second||recognition;
 if(index===queue.length){finish();return;}
 const q=queue[index];answerVisible=recognition;paintLetter(q);presentTargets(second&&!recognition);bridgeTiles();signWindows();
 $('#scene').classList.remove('served');
 $('#post-ink').textContent=third?'道 '+count+' / '+queue.length:recognition?'とどけた字 '+stamps.size+' / 3':second?'窓口 '+count+' 件':'切手 '+stamps.size+' / 3';
 $('#context').hidden=recognition;$('#context').textContent=q.cue;$('#round-count').textContent=count+' / '+queue.length+(recognition?' 枚':' 通');$('#listen').disabled=false;
 $('#feedback').textContent=recognition?'':second?'案内先を決めてから、ひとことを完成させよう。':third?'空欄に合う字で、道を一つつなごう。':'空欄に合う字の切手をタップ。';
 houses.forEach(h=>h.disabled=false);
 read(true);
}
function deliver(h){
 if(unlocked||index>=queue.length)return;
 const q=queue[index];
 if(second&&!atDesk){
  if(h.dataset.letter!==q.ship){h.classList.remove('miss');requestAnimationFrame(()=>h.classList.add('miss'));$('#feedback').textContent='用件のヒントを読んで、もう一度。';return;}
  atDesk=true;presentTargets(false);$('#job-label').textContent=desks[q.ship]+' · 応対する';$('#scene').classList.add('served');$('#feedback').textContent='窓口が開いた。空欄に入る字を選ぼう。';return;
 }
 reset();
 if(h.dataset.letter!==q.ship){
  if(!recognition&&!q.recheck)misses.set(q.ship,line(q));
  h.classList.add('miss');if(!recognition)$('#flight').className='bounce';
  $('#feedback').textContent=third?'その石は合わないみたい。':recognition?'上のお手本と見くらべてみよう。':second?'応対のことばをもう一度。':'その切手は手紙の空欄と合わないよ。';
  if(!recognition)rebound=setTimeout(()=>read(true),420);return;
 }
 unlocked=true;houses.forEach(b=>b.disabled=true);$('#listen').disabled=true;
 const target=recognition?$('#sign-windows .active .sign-slot'):null;
 const scene=$('#scene').getBoundingClientRect(),box=(target||h).getBoundingClientRect();
 const x=box.left+box.width/2-scene.left;
 $('.courier').style.setProperty('--distance',(x-scene.width*.07-25)+'px');
 $('.courier').classList.remove('move'); void $('.courier').offsetWidth;$('.courier').classList.add('move');
 if(!recognition){$('#flight').style.setProperty('--target',(x-scene.width/2)+'px');$('#flight').className='fly';}
 if(!third)flyGlyph(h,q.fill,target||$('#blank'));
 answerVisible=true;paintLetter(q);
 const seen=new Set(queue.filter(x=>x.recheck).map(x=>x.ship));
 if(index===queue.length-1){for(const [ch,missedLine] of misses){if(!seen.has(ch)){const alt=deck.find(o=>o.ship===ch&&line(o)!==missedLine);if(alt)queue.push({...alt,recheck:true});}}misses.clear();}
 const began=performance.now(),pace=recognition?1050:mode==='express'?1150:1740;
 land=setTimeout(()=>{if(!recognition)h.classList.add('lit','land');count++;stamps.add(q.fill);bridgeTiles(true);signWindows();
 $('#round-count').textContent=count+' / '+queue.length+(third?' 本':recognition?' 枚':second?' 件':' 通');
 $('#feedback').textContent=third?'道がつながった！':recognition?'看板がついた！':second?'ことばが伝わった！':'切手がぴったり。とどいた！';
 $('#post-ink').textContent=third?'道 '+count+' / '+queue.length:recognition?'とどけた字 '+stamps.size+' / 3':second?'窓口 '+count+' 件':'切手 '+stamps.size+' / 3';},recognition?330:720);
 if(recognition){rebound=setTimeout(()=>{index++;render();},pace);return;}
 const advance=()=>{rebound=setTimeout(()=>{index++;render();},Math.max(160,pace-(performance.now()-began)));};
 saySentence(q,advance);
}
function finish(){
 unlocked=true;$('#letter').hidden=true;$('#feedback').textContent='';
 $('#scene').classList.add('win');$('#done').hidden=false;
 $('#job-board').hidden=true;$('#scene').classList.remove('lanes');signWindows();
 $('#done-title').textContent=third?'橋を渡れた！':recognition?'案内所に明かりがついた！':second?'みんな案内できた！':'切手の手紙がとどいた！';
 $('#close-copy').textContent=third?'ことばの石を '+count+' 個つないで、小音は向こう岸へ。':recognition?'不・客・气。3つの看板を直せたね。':second?count+' 件の用件に、ことばで答えました。':count+' 通の手紙をとどけました。集めた切手は '+stamps.size+' 種類。';
 if(second){$('#again').textContent=recognition?'もう一度あそぶ':'字さがしに戻る';$('#express').textContent=recognition?'場面にチャレンジ':'場面でもう一度';}
}
houses.forEach(h=>h.addEventListener('click',()=>deliver(h)));
$('#listen').onclick=()=>read();$('#again').onclick=()=>start('normal');$('#express').onclick=()=>start('express');
addEventListener('pagehide',reset);
if(embedded)new ResizeObserver(()=>{cancelAnimationFrame(measureTimer);measureTimer=requestAnimationFrame(()=>tell('kp-post-size',{height:Math.ceil($('#post-office').getBoundingClientRect().height)}));}).observe($('#post-office'));
if(second)signWindows();
$('#post-start').onclick=()=>start('normal');
