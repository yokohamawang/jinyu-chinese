import {bank,kinds,titles,focusLabels,historyFor,keyToFocus,draft} from './adventure.mjs?v=301.546';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const embedded=window.parent!==window;
if(embedded)document.documentElement.classList.add('embedded');
const map=$('#map'),audio=new Audio(),slots=$('#slots'),choices=$('#choices'),live=$('#live');
audio.playsInline=true;
const nodes=[],points=[[34,153],[108,103],[180,145],[249,90],[319,129],[391,73]],ns='http://www.w3.org/2000/svg';
function svg(parent,type,attrs){const n=document.createElementNS(ns,type);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);$(parent).append(n);return n;}
for(let k=0;k<43;k++)svg('#stars','circle',{cx:(k*71+4)%440,cy:(k*31+8)%112,r:k%7===0?1.3:.64,fill:k%3?'#c4e8f0':'#d4ccff',opacity:.32+k%5*.11});
points.forEach(([x,y],i)=>{const g=svg('#nodes','circle',{cx:x,cy:y,r:9,class:'node'});nodes.push(g);const t=svg('#nodes','text',{x,y:y+3,'text-anchor':'middle',fill:'#081a2c','font-size':9,'font-weight':900,'pointer-events':'none'});t.textContent=i+1;});
let examSkills=[],historyRows=[],forced=[],legacyRows=[],personal=false, roundErrors=new Set(),actualOld=new Map(),persisting=false,roundNo=0,items=[],index=0,part=0,stage='home',busy=false,missed=false,assisted=false,safeResult=false,first=0,token=0,mediaTimer=0,timers=new Set(),outcomes=new Map(),retryAdded=new Set(),taskChoices=[];
const pad=n=>String(n).padStart(2,'0');
const after=(ms,fn)=>{const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id;};
function stop(){token++;clearTimeout(mediaTimer);for(const id of timers)clearTimeout(id);timers.clear();audio.pause();audio.onended=null;audio.onerror=null;busy=false;}
function show(which){stage=which;$('#start').hidden=which!=='home';$('#play').hidden=which!=='play';$('#result').hidden=which!=='result';$('#home').hidden=which==='home';}
function progress(){ $('#progress').textContent=pad(index)+' / '+pad(items.length||12); }
function animate(i){const [x,y]=points[i];$('#craft').style.transform='translate('+x+'px,'+y+'px)';nodes.forEach((n,j)=>n.classList.toggle('active',j===i));}
function playList(urls,done,failed=done){
 if(!urls.length){done();return;}
 const rev=++token;audio.pause();let n=0;
 function one(){
  if(rev!==token)return;
  const finish=()=>{if(rev!==token)return;clearTimeout(mediaTimer);if(++n<urls.length)after(350,one);else done();};
  const fail=()=>{if(rev===token){token++;clearTimeout(mediaTimer);audio.pause();failed();}};
  audio.onerror=fail;audio.onended=finish;mediaTimer=setTimeout(fail,6500);audio.src=urls[n];
  try{audio.play().catch(fail)}catch(_){fail();}

 }
 one();
}
function permute(a){return [...a].sort((x,y)=>hash(x)-hash(y));}
function hash(x){return [...(String(index+roundNo)+x)].reduce((a,c)=>Math.imul(a^c.codePointAt(0),16777619),2166136261)>>>0}
function setBusy(v){busy=v;$('#replay').disabled=v;$('#compare').disabled=v;[...choices.children].forEach(b=>b.disabled=v);}
function drawSlots(q){slots.hidden=!q.parts;slots.replaceChildren();if(!q.parts)return;
 q.parts.forEach((p,i)=>{const s=document.createElement('span');s.textContent=i<part?p:(i+1);s.className=i<part?'filled':i===part?'at':'';slots.append(s);});
}
function drawChoices(q){
 choices.replaceChildren();
 const syms=['―','↗','∨','↘'];
 const values=q.parts?permute([q.parts[part],...q.alts[part]]):permute(q.choices);
 taskChoices=values;
 for(const value of values){const b=document.createElement('button');b.dataset.option=value;b.textContent=q.kind==='tone'&&!q.legacyKey?syms[q.choices.indexOf(value)]:value;if(q.kind==='tone'&&!q.legacyKey)b.setAttribute('aria-label',value);if(value.length>4)b.classList.add('word');b.addEventListener('click',()=>pick(value));choices.append(b);}
 setBusy(busy);
}
function hear(msg='信号を受信中…',markAssist=false,compare=false){
 const q=items[index];if(!q?.audio)return;
 if(markAssist)assisted=true;
 live.textContent=msg;
 setBusy(true);
 playList(compare&&q.other?[q.audio,q.other]:[q.audio],()=>{setBusy(false);live.textContent=compare?'聞き比べたら、元の信号をもう一度聞けるよ。':'信号を受信した。';},()=>{setBusy(false);live.textContent='音が再生されませんでした。「もう一度聞く」を押してください。';});
}
function render(){
 stop();part=0;missed=false;assisted=false;
 const q=items[index];show('play');map.classList.remove('hit','clear');$('#burst').textContent='';
 $('#play').className='panel route-'+q.kind;progress();animate(kinds.indexOf(q.kind));
 $('#mode').textContent=titles[q.kind];$('#tag').hidden=!q.review;$('#replay').hidden=!q.audio;$('#compare').hidden=true;
 $('#prompt').textContent=q.prompt||(q.kind==='tone'&&!q.legacyKey?'聞こえた声調の形を選ぼう。':q.parts?'聞いた音を、左から順に組み立てよう。':'聞こえた音と同じゲートを選ぼう。');
 live.textContent='';drawSlots(q);drawChoices(q);if(q.audio)hear();
}
function addVariation(q){
 if(retryAdded.has(q.focus)||retryAdded.size>=3)return;
 const later=items.slice(index+3).find(item=>item.focus===q.focus);
 if(later){later.review=true;retryAdded.add(q.focus);return;}
 const variant=bank.find(p=>p.focus===q.focus&&!items.some(x=>x.id===p.id));
 if(variant&&items.length-index>=3){items.push({...variant,review:true});retryAdded.add(q.focus);progress();}
}
function pick(value){
 if(busy||stage!=='play'||!taskChoices.includes(value))return;
 const q=items[index],expected=q.parts?q.parts[part]:q.answer;
 if(value!==expected){
  missed=true;roundErrors.add(q.focus);addVariation(q);
  if(q.audio){$('#compare').hidden=!q.other;hear(q.note&&q.parts?'部品を確かめよう。もう一度聞いてみよう。':'もう一度、同じ信号を聞こう。');}else live.textContent=q.note;
  return;
 }
 if(q.parts){
  part++;drawSlots(q);
  if(part<q.parts.length){drawChoices(q);return;}
 }
 const rec=outcomes.get(q.focus)||{ok:0,recheck:false,hadReview:false};
 rec.hadReview||=q.review;
 if(!missed&&!assisted){first++;rec.ok++;}else if(missed)rec.recheck=true;
 if(q.legacyKey&&(!actualOld.has(q.legacyKey)||missed))actualOld.set(q.legacyKey,!missed&&!assisted);
 outcomes.set(q.focus,rec);
 setBusy(true);$('#compare').hidden=true;
 nodes[kinds.indexOf(q.kind)].classList.add('lit');$('#burst').textContent=q.target||value;map.classList.add('hit');
 live.textContent=q.note||'信号がつながった！';
 const hitAt=performance.now();
 const advance=()=>after(Math.max(180,720-(performance.now()-hitAt)),()=>{index++;if(index>=items.length)finish();else render();});
 if(q.parts)playList([q.audio],advance);else advance();
}
function begin(custom=null){
 stop();safeResult=false;roundErrors=new Set();actualOld=new Map();
 const h=historyFor(historyRows,forced);const keys=new Set(Object.values(h.links).flat());
 const ordered=legacyRows.filter(([key])=>keys.has(key)).flatMap(([key,item])=>{
   const focus=keyToFocus(key),sample=bank.find(q=>q.focus===focus);
   if(!sample||typeof item?.audioUrl!=='string'||!/^assets\/audio\/[a-zA-Z0-9.\/_-]+\.wav$/.test(item.audioUrl)||item.audioUrl.includes('..')||!Array.isArray(item.choices)||!item.choices.includes(item.answer))return [];
   return [{id:'legacy-'+key,kind:sample.kind,focus,audio:'../../'+item.audioUrl,answer:item.answer,choices:item.choices,note:item.note,legacyKey:key}];
 });
 items=custom||draft(h.weights,roundNo++,ordered);index=0;first=0;outcomes=new Map();retryAdded=new Set();nodes.forEach(n=>n.classList.remove('lit'));render();
}
function sendResult(){
 if(!personal||window.parent===window)return;
 const results=[];
 for(const [focus,outcome] of outcomes){
   if(roundErrors.has(focus)||outcome.ok)results.push({key:'capstone:'+focus,correct:!roundErrors.has(focus)&&outcome.ok>0});
 }
 for(const [key,correct] of actualOld)results.push({key,correct});
 if(results.length){persisting=true;$('#sync').textContent='復習記録を保存中…';window.parent.postMessage({type:'kp-capstone-result',results},location.origin);}
}
function prioritized(){return [...outcomes].filter(([,v])=>v.recheck).sort((a,b)=>Number(b[1].hadReview)-Number(a[1].hadReview)).map(([k])=>k);}
function finish(){
 stop();safeResult=true;show('result');progress();map.classList.remove('hit');map.classList.add('clear');$('#burst').textContent='MISSION CLEAR!';
 const stable=[...outcomes].filter(([,v])=>v.hadReview&&v.ok>=2&&!v.recheck).map(([k])=>focusLabels[k]);
 const next=prioritized();
 $('#score').textContent='ヒントなしで '+first+' / '+items.length+'。';$('#passed').textContent=stable.length?'この回で二度できた：'+stable.slice(0,3).join('、'):'全ルートの信号をつないだ！';
 $('#focus').textContent=next.length?'次の重点：'+next.slice(0,3).map(k=>focusLabels[k]).join('、'):'いまの回に要復習の音はありません。';
 $('#focusplay').hidden=!next.length;$('#sync').textContent='';sendResult();
}
function home(){stop();items=[];index=0;show('home');map.classList.remove('hit','clear');$('#burst').textContent='';nodes.forEach(n=>n.classList.remove('lit'));progress();animate(0);}
$('#launch').addEventListener('click',()=>begin());
$('#exam-focus').addEventListener('click',()=>{
 if(stage!=='home'||persisting)return;
 const selections=examSkills.map(k=>bank.filter(q=>q.focus===k));
 const practice=[...selections.map(list=>list[0]),...selections.map(list=>list[1])].filter(Boolean).slice(0,12);
 if(practice.length)begin(practice.map(q=>({...q,review:true})));
});$('#home').addEventListener('click',home);$('#restart').addEventListener('click',home);
$('#replay').addEventListener('click',()=>{if(!busy&&stage==='play')hear();});
$('#compare').addEventListener('click',()=>{if(!busy&&stage==='play')hear('二つの音を聞き比べよう。',true,true);});
$('#focusplay').addEventListener('click',()=>{if(!safeResult||persisting)return;const ns=prioritized(),n=ns.flatMap(k=>bank.filter(p=>p.focus===k).slice(0,3)).slice(0,5);if(n.length)begin(n.map(q=>({...q,review:true})));});
function historyMessage(data){
 if(data.type==='kp-capstone-exam-focus'){
  examSkills=Array.isArray(data.skills)?[...new Set(data.skills)].filter(k=>Object.hasOwn(focusLabels,k)&&bank.some(q=>q.focus===k)).slice(0,12):[];
  $('#exam-focus').hidden=!examSkills.length;
  $('#exam-focus-label').hidden=!examSkills.length;
  $('#exam-focus-label').textContent=examSkills.map(k=>focusLabels[k]).join('、');
 }else if(data.type==='kp-capstone-history'){
  personal=!!data.signedIn&&data.available;historyRows=Array.isArray(data.rows)?data.rows:[];forced=Array.isArray(data.due)?data.due:[];legacyRows=Array.isArray(data.legacy)?data.legacy:[];
  const count=Object.keys(historyFor(historyRows,forced).weights).length;
  $('#history').textContent=personal?(count?'過去のまちがいから '+count+' 組を重点候補にしました。':'記録に合わせて出題します。いまは全分野をバランスよく。'):data.available?'ゲストモード：記録は保存しません。':'記録に接続できないため、この回は保存しません。';
 }else if(data.type==='kp-capstone-due'){forced=Array.isArray(data.due)?data.due:[];if(Array.isArray(data.legacy))legacyRows=[...new Map([...legacyRows,...data.legacy])];}
 else if(data.type==='kp-capstone-sync-error'){persisting=false;$('#sync').textContent='復習記録を保存できませんでした。';}
 else if(data.type==='kp-capstone-synced'){persisting=false;$('#sync').textContent='復習記録を保存しました。';window.parent.postMessage({type:'kp-capstone-ready'},location.origin);}
}
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===window.parent&&e.data&&typeof e.data==='object')historyMessage(e.data);});
if(window.parent!==window){window.parent.postMessage({type:'kp-capstone-ready'},location.origin);setTimeout(()=>{if($('#history').textContent==='復習データを確認しています…')$('#history').textContent='記録を待たずに練習をはじめられます。';},3500);}
else $('#history').textContent='ゲストモード：記録は保存しません。';

addEventListener('pagehide',home);home();
if(embedded){
 const shell=document.querySelector('main');let lastHeight=0,raf=0;
 const size=()=>{raf=0;const height=Math.ceil(shell.getBoundingClientRect().height);if(height!==lastHeight){lastHeight=height;window.parent.postMessage({type:'kp-capstone-height',height},location.origin);}};
 new ResizeObserver(()=>{if(!raf)raf=requestAnimationFrame(size);}).observe(shell);
 size();
}
