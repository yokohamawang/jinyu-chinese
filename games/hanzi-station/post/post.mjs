import {secondDeck} from './station-two.mjs?v=301.567';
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
if(third){
 document.documentElement.classList.add('post-station-three');
 document.title='広場の配達ゲーム | KoePanda';
 $('#post-office h1').textContent='広場の配達ゲーム';
 $('#post-office header .eyebrow').textContent='KOEPANDA · 広場の夕便';
 $('#scene').setAttribute('aria-label','夕暮れのことば広場');
 ['对','起','再'].forEach((ch,i)=>{const house=houses[i];house.dataset.letter=ch;house.querySelector('b').textContent=ch;house.setAttribute('aria-label',ch+' のポスト');});
}
if(second){
 document.documentElement.classList.add('post-station-two');
 document.title='案内所の配達ゲーム | KoePanda';
 $('#post-office h1').textContent='案内所の配達ゲーム';
 $('#post-office header .eyebrow').textContent='KOEPANDA · 案内所便';
 $('#scene').setAttribute('aria-label','灯りがともる案内所');
 ['不','客','气'].forEach((ch,i)=>{const house=houses[i];house.dataset.letter=ch;house.querySelector('b').textContent=ch;house.setAttribute('aria-label',ch+' のポスト');});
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
   if(isAnswer){ruby.id='blank';ruby.className=concealed?'blank':'filled';}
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
function read(automatic=false){
 const q=queue[index];if(!q||unlocked)return;
 // Read the surrounding words, not the answer.
 const bits=[q.before,q.after].map(s=>s.replace(/^[！，。]+/,'' )).filter(s=>/\p{Script=Han}/u.test(s));
 if(bits.length)say(bits.join('，'),.68,bad=>{if(bad)$('#feedback').textContent=automatic?'音が出ないときは「もう一度聞く」を押してね。':'音声を再生できません。手紙のヒントで続けられます。';});
}
function reset(){
 clearTimeout(land);clearTimeout(rebound);stopVoice();
 houses.forEach(h=>h.classList.remove('miss','land'));$('#flight').className='';
}
function start(which){
 reset();mode=which;index=count=0;round++;misses.clear();houses.forEach(h=>h.classList.remove('lit'));
 $('#scene').classList.remove('win');$('.courier').classList.remove('move');
 const regular=round===1?[2,0,4,3,5]:round%2?[0,5,6,1,2]:[3,1,5,6,2]; const fast=[6,1,5,0,4,2,3];
 queue=(which==='express'?fast:regular).map(i=>({...deck[i]}));$('#intro').hidden=true;$('#letter').hidden=false;$('#done').hidden=true;
 render();
}
function render(){
 reset();unlocked=false;
 if(index===queue.length){finish();return;}
 const q=queue[index];answerVisible=false;paintLetter(q);
 $('#context').textContent=q.cue;$('#round-count').textContent=count+' / '+queue.length+' 通';$('#listen').disabled=false;
 $('#feedback').textContent=count===0?'空欄に入る字のポストをタップ。':'つぎの手紙が来たよ。';
 houses.forEach(h=>h.disabled=false);
 read(true);
}
function deliver(h){
 if(unlocked||index>=queue.length)return;
 const q=queue[index];reset();
 if(h.dataset.letter!==q.ship){
  if(!q.recheck)misses.set(q.ship,line(q));
  h.classList.add('miss');$('#flight').className='bounce';
  $('#feedback').textContent='手紙が戻ってきた。もう一度とどけよう。';
  rebound=setTimeout(()=>read(true),420);return;
 }
 unlocked=true;houses.forEach(b=>b.disabled=true);$('#listen').disabled=true;
 const scene=$('#scene').getBoundingClientRect(),box=h.getBoundingClientRect();
 const x=box.left+box.width/2-scene.left;
 $('.courier').style.setProperty('--distance',(x-scene.width*.07-25)+'px');
 $('.courier').classList.remove('move'); void $('.courier').offsetWidth;$('.courier').classList.add('move');
 $('#flight').style.setProperty('--target',(x-scene.width/2)+'px');$('#flight').className='fly';
 answerVisible=true;paintLetter(q);
 const seen=new Set(queue.filter(x=>x.recheck).map(x=>x.ship));
 if(index===queue.length-1){for(const [ch,missedLine] of misses){if(!seen.has(ch)){const alt=deck.find(o=>o.ship===ch&&line(o)!==missedLine);if(alt)queue.push({...alt,recheck:true});}}misses.clear();}
 const began=performance.now(),pace=mode==='express'?1150:1740;
 land=setTimeout(()=>{h.classList.add('lit','land');count++;$('#round-count').textContent=count+' / '+queue.length+' 通';$('#feedback').textContent='✦ とどいた！';},720);
 say(line(q),.73,()=>{rebound=setTimeout(()=>{index++;render();},Math.max(160,pace-(performance.now()-began)));});
}
function finish(){
 unlocked=true;$('#letter').hidden=true;$('#feedback').textContent='';
 $('#scene').classList.add('win');$('#done').hidden=false;
 $('#close-copy').textContent=count+' 通の手紙をとどけました。窓の灯りがきれいだね。';
}
houses.forEach(h=>h.addEventListener('click',()=>deliver(h)));
$('#listen').onclick=()=>read();$('#again').onclick=()=>start('normal');$('#express').onclick=()=>start('express');
addEventListener('pagehide',reset);
if(embedded)new ResizeObserver(()=>{cancelAnimationFrame(measureTimer);measureTimer=requestAnimationFrame(()=>tell('kp-post-size',{height:Math.ceil($('#post-office').getBoundingClientRect().height)}));}).observe($('#post-office'));
$('#post-start').onclick=()=>start('normal');
