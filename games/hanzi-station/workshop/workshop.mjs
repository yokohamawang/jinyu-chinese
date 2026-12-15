import {bank as firstBank} from './bank.mjs';
import {bank as secondBank} from './bank-station-two.mjs?v=301.565';
import {bank as thirdBank} from './bank-station-three.mjs?v=301.568';
import {bank as fourthBank} from './bank-station-four.mjs?v=301.575';
const station=new URLSearchParams(location.search).get('station');
const second=station==='02',third=station==='03',fourth=station==='04';
const requested=new URLSearchParams(location.search).get('deck')||'';
const practiceChar=new URLSearchParams(location.search).get('practice')||'';
const friendChars=['同','班','每','课'];
const extraChars=['上','银','医','院','认','识','去','年','春'];
const dailyChars=[..."经常雨路正做饭等已吃喝先改星期两"];
const practice=dailyChars.includes(practiceChar)||friendChars.includes(practiceChar)||extraChars.includes(practiceChar)||['戴','镜','旁','边'].includes(practiceChar);
const custom=/^pre4-u\d{2}-l\d{2}$/.test(requested);
let bank=fourth?fourthBank:third?thirdBank:second?secondBank:firstBank;
import {judge} from './geometry.mjs';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
let chars=fourth?[
 {char:'起',tail:'床',pinyin:'qǐ',hint:'起きる',key:'qi3'},
 {char:'再',tail:'见',pinyin:'zài',hint:'また',key:'zai'},
 {char:'见',tail:'面',pinyin:'jiàn',hint:'会う',key:'jian'}
]:third?[
 {char:'对',tail:'不起',pinyin:'duì',hint:'正しい',key:'dui'},
 {char:'起',tail:'床',pinyin:'qǐ',hint:'起きる',key:'qi3'},
 {char:'再',tail:'见',pinyin:'zài',hint:'また',key:'zai'}
]:second?[
 {char:'不',tail:'客气',pinyin:'bù',hint:'〜しない',key:'bu'},
 {char:'客',tail:'人',pinyin:'kè',hint:'お客さん',key:'ke'},
 {char:'气',tail:'',pinyin:'qì',hint:'空気・息',key:'qi'}
]:[
 {char:'你',tail:'好',pinyin:'nǐ',hint:'あなた',key:'ni'},
 {char:'好',tail:'!',pinyin:'hǎo',hint:'よい',key:'hao'},
 {char:'谢',tail:'谢',pinyin:'xiè',hint:'お礼',key:'xie'}
];
const embedded=true; // This teaching board is used inside the station.
const NS='http://www.w3.org/2000/svg',app=$('#app'),voice=$('#voice'),board=$('#board'),socket=$('#socket');
const rails=['find','trace','write'];
let phase='lobby',deck=[],index=0,pass=false,ink=[],archive=[],guides=true,draw=null,drag=null,timer=0,voiceTicket=0,voiceTimer=0,suppress=false;
const now=()=>deck[index];
const stage=n=>{if(embedded&&!practice)window.parent.postMessage({type:'kp-first-stage',stage:n,char:now().char},location.origin);};
const short=(s)=>{const t=[...s];for(let i=t.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[t[i],t[j]]=[t[j],t[i]];}return t;};
const elem=(name,attr={})=>{const e=document.createElementNS(NS,name);Object.entries(attr).forEach(([k,v])=>e.setAttribute(k,v));return e;};
const line=(p)=>p.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' ');
const lineElement=(p,live=false)=>elem('path',{d:line(p),class:'ink-line'+(live?' live-line':'')});
function stopAudio(){voiceTicket++;clearTimeout(voiceTimer);voice.pause();voice.onended=null;voice.onerror=null;$('#replay').disabled=false;}
function clear(){clearTimeout(timer);timer=0;pass=false;draw=null;$('#live-ink').replaceChildren();drag?.ghost?.remove();drag=null;stopAudio();}
function switchTo(name){
 phase=name;app.dataset.phase=name;$('#lobby').hidden=name!=='lobby';$('#done').hidden=name!=='done';
 $('#game').hidden=!rails.includes(name);$('#find').hidden=name!=='find';$('#write').hidden=!['trace','write'].includes(name);
 $('#quit').hidden=name==='lobby';$('#edition').hidden=name!=='lobby';
 all('.steps span').forEach((s,i)=>{s.classList.toggle('on',s.dataset.step===name);s.classList.toggle('past',i<rails.indexOf(name));if(s.dataset.step===name)s.setAttribute('aria-current','step');else s.removeAttribute('aria-current');});
 window.scrollTo({top:0,left:0,behavior:'instant'});
}
function ledgers(){
 const el=$('#ledger');el.replaceChildren();
 deck.forEach((d,i)=>{
  const c=document.createElement('div');c.className='ledger-tile'+(i<index?' cleared':i===index?' active':'');
  const title=document.createElement('b');title.lang='zh-Hans';title.textContent=i<index?d.char:String(i+1);
  c.append(title,i<index?' 修復済み':i===index?' 修復中':' 待機');el.append(c);
 });
}
function audio(automatic=false){
 stopAudio();const t=voiceTicket,button=$('#replay');button.disabled=true;button.innerHTML='<span aria-hidden="true">◖))</span> 再生中…';
 const done=(bad=false)=>{if(voiceTicket!==t)return;stopAudio();button.innerHTML='<span aria-hidden="true">◖))</span> '+(bad?'ことばを聞く':'もう一度聞く');
 if(bad)$('#find-status').textContent=automatic?'音声ボタンを押して聞いてみよう。':'音声を再生できません。ヒントでも遊べます。';};
 voice.onended=()=>done(false);voice.onerror=()=>done(true);voiceTimer=setTimeout(()=>done(true),5500);
 voice.src='assets/'+now().key+'.mp3';try{voice.play().catch(()=>done(true));}catch(_){done(true);}
}
function drawFind(){
 clear();switchTo('find');ledgers();const d=now();$('#scene').src='assets/'+d.key+'.webp';
 $('#tail').textContent=d.tail===d.char?'?':d.tail;$('#tail').classList.toggle('second-socket',d.tail===d.char);socket.textContent='?';socket.parentElement.classList.remove('restored');$('#hint').disabled=false;
 $('#replay').innerHTML='<span aria-hidden="true">◖))</span> ことばを聞く';
 $('#find-status').textContent='字をタップするか、空欄へ運ぼう。';
 const tiles=$('#tiles');tiles.replaceChildren();
 for(const choice of short(chars.map(o=>o.char))){
  const b=document.createElement('button');b.textContent=choice;b.lang='zh-Hans';b.dataset.char=choice;
  b.onclick=()=>{if(!suppress)choose(b);suppress=false;};
  b.onpointerdown=e=>{
   suppress=false;if(pass||drag||e.button!==0)return;
   drag={button:b,key:e.pointerId,sx:e.clientX,sy:e.clientY,ghost:null};
   b.setPointerCapture(e.pointerId);
  };
  b.onpointermove=e=>{
   if(!drag||drag.key!==e.pointerId)return;
   if(!drag.ghost&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>9){
    drag.ghost=document.createElement('span');drag.ghost.className='drag-chip';drag.ghost.lang='zh-Hans';drag.ghost.textContent=choice;document.body.append(drag.ghost);
   }
   if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';}
  };
  b.onpointerup=e=>{
   if(!drag||drag.key!==e.pointerId)return;
   if(drag.ghost){
    suppress=true;drag.ghost.remove();
    const r=socket.getBoundingClientRect();if(e.clientX>=r.left-22&&e.clientX<=r.right+22&&e.clientY>=r.top-22&&e.clientY<=r.bottom+22)choose(b);
   }
   drag=null;
  };
  b.onpointercancel=()=>{drag?.ghost?.remove();drag=null;};
  tiles.append(b);
 }
 audio(true);
}
function choose(b){
 if(phase!=='find'||pass)return;
 if(b.dataset.char!==now().char){
  $('#find-status').textContent='おしい！ 絵を見て、もう一度聞いてみよう。';
  b.classList.remove('wrong');requestAnimationFrame(()=>b.classList.add('wrong'));return;
 }
 pass=true;stopAudio();$('#replay').disabled=true;$('#hint').disabled=true;all('#tiles button').forEach(x=>x.disabled=true);
 socket.textContent=now().char;$('#tail').textContent=now().tail;socket.parentElement.classList.add('restored');
 $('#find-status').textContent='✓ '+now().char+now().tail+' · '+now().pinyin;
 timer=setTimeout(()=>beginWrite('trace'),730);
}
function model(){
 const d=bank[now().char], i=ink.length, show=phase==='trace'||guides;
 $('#model').replaceChildren(...(show?d.strokes.map((x,j)=>elem('path',{d:x,class:phase==='trace'&&j===i?'focus':''})):[]));
 const med=d.medians[i],guide=$('#guide');guide.replaceChildren();
 if(phase==='trace'&&med&&!pass){guide.append(elem('path',{d:line(med),class:'guide-path'}),elem('circle',{cx:med[0][0],cy:med[0][1],r:23,class:'start-point'}));}
 $('#ink').replaceChildren(...ink.map(p=>lineElement(p)));
 $('#counter').textContent=ink.length+' / '+d.strokes.length+' 画';$('#undo').disabled=!ink.length;
 $('#guide-toggle').hidden=phase!=='write';$('#guide-toggle').textContent=practice?(guides?'下書きを隠す':'下書きを表示'):(guides?'下書きあり':'下書きなし');$('#guide-toggle').setAttribute('aria-pressed',String(guides));
}
function beginWrite(name){
 clear();ink=[];guides=!practice||name==='trace';switchTo(name);
 if(practice)all('#practice-modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===name)));
 $('#write-title').textContent=(name==='trace'?'筆順をたどる':'自分で書く')+' · '+now().char;
 $('#draw-instruction').textContent=name==='trace'?'赤い点から指でなぞろう。':'思い出しながら一画ずつ。';
 $('#stamp').hidden=true;
 $('#writing-status').textContent=name==='trace'?'「'+now().char+'」の最初の一画から。':practice?'迷ったら「下書きを表示」で確認できます。':'慣れたら「下書きなし」に切り替えられます。';model();
}
function pos(e,r){return [(e.clientX-r.left)*1024/r.width,(e.clientY-r.top)*1024/r.height];}
board.onpointerdown=e=>{
 if(!['trace','write'].includes(phase)||pass||draw||e.button!==0)return;
 e.preventDefault();const rect=board.getBoundingClientRect();if(!rect.width)return;
 board.setPointerCapture(e.pointerId);
 const points=[pos(e,rect)],path=lineElement(points,true);$('#live-ink').replaceChildren(path);draw={key:e.pointerId,rect,points,path};
};
board.onpointermove=e=>{
 if(!draw||e.pointerId!==draw.key)return;
 const samples=e.getCoalescedEvents?.()||[e];
 for(const s of samples.length?samples:[e]){
  const p=pos(s,draw.rect),prev=draw.points.at(-1);
  if(Math.hypot(p[0]-prev[0],p[1]-prev[1])>4)draw.points.push(p);
 }
 draw.path.setAttribute('d',line(draw.points));
};
board.onpointercancel=e=>{if(draw?.key===e.pointerId){draw=null;$('#live-ink').replaceChildren();}};
board.onlostpointercapture=board.onpointercancel;
board.onpointerup=e=>{
 if(!draw||e.pointerId!==draw.key)return;
 const p=draw.points;p.push(pos(e,draw.rect));draw=null;$('#live-ink').replaceChildren();
 const target=bank[now().char].medians,i=ink.length,result=judge(p,target,i);
 if(result!=='ok'){
  const notes={order:'書き順を確認しよう。',direction:'線の向きが逆です。',start:'始める位置をもう一度。',short:'もう少し長く動かしてね。',shape:'この一画の形をもう一度。'};
  $('#writing-status').textContent=(i+1)+'画目：'+notes[result];return;
 }
 ink.push(p);model();
 $('#writing-status').textContent='✓ '+ink.length+'画目。';
 if(ink.length===target.length){
  pass=true;model();
  if(practice){
   $('#stamp').hidden=phase!=='write';
   $('#writing-status').textContent=phase==='trace'?'✓ なぞれました。「自分で書く」に挑戦しよう。':'✓ 書けました！ もう一度練習できます。';
   return;
  }
  if(phase==='trace'){
   $('#writing-status').textContent='筆順がつながった。次は自分の字で。';
   timer=setTimeout(()=>{stage(2);beginWrite('write');},780);
  }else{
   $('#stamp').hidden=false;$('#writing-status').textContent='朱印を押しました。';
   timer=setTimeout(()=>{stage(3);archive.push({d:now(),ink});index++;if(index===deck.length)finish();else if(embedded){ledgers();beginWrite('trace');}else drawFind();},1030);
  }
 }
};
$('#undo').onclick=()=>{
 if(!ink.length||draw)return;clearTimeout(timer);timer=0;pass=false;ink.pop();$('#stamp').hidden=true;model();$('#writing-status').textContent='一画戻しました。';
};
$('#guide-toggle').onclick=()=>{guides=!guides;model();};
$('#replay').onclick=()=>audio(false);
$('#hint').onclick=()=>{$('#find-status').textContent='意味：'+now().hint;};
function finish(){
 clear();switchTo('done');const display=$('#display');display.replaceChildren();
 for(const {d,ink} of archive){
  const card=document.createElement('div');card.className='display-tile';const svg=elem('svg',{viewBox:'0 0 1024 1024','aria-hidden':'true'});svg.append(...ink.map(x=>lineElement(x)));const p=document.createElement('p');p.lang='zh-Hans';p.textContent=d.char;card.append(svg,p);display.append(card);
 }
}
function start(){archive=[];index=0;deck=[...chars];if(embedded){ledgers();beginWrite('trace');}else drawFind();}
$('#start').onclick=start;$('#restart').onclick=start;
const dialog=$('#leave');
$('#quit').onclick=()=>{if(phase==='done'){clear();switchTo('lobby');return;}if(pass)return;stopAudio();if(phase==='find')$('#replay').innerHTML='<span aria-hidden="true">◖))</span> ことばを聞く';dialog.showModal();};
$('#stay').onclick=()=>dialog.close();$('#discard').onclick=()=>{dialog.close();clear();switchTo('lobby');};
addEventListener('pagehide',stopAudio);
if(embedded){
 document.documentElement.classList.add('embedded');
 if(practice){
  document.documentElement.classList.add('g4-workshop-practice');
  document.title=practiceChar+'の漢字工房 | KoePanda';
  $('#lobby').hidden=true;
  const sendPractice=(type)=>parent.postMessage({type,char:practiceChar,height:Math.ceil(app.getBoundingClientRect().height)},location.origin);
  const notice=$('#practice-load');
  notice.hidden=false;
  import(dailyChars.includes(practiceChar)?'./bank-grade4-daily.mjs?v=301.802':friendChars.includes(practiceChar)?'./bank-grade4-friend.mjs?v=301.782':extraChars.includes(practiceChar)?'./bank-grade4-next.mjs?v=301.798':'./bank-grade4-photo.mjs?v=301.771').then(({bank:practiceBank})=>{
   bank=practiceBank;
   chars=[{char:practiceChar}];
   $('#practice-modes').hidden=false;
   all('#practice-modes button').forEach(b=>b.onclick=()=>{if(phase!==b.dataset.mode&&!draw)beginWrite(b.dataset.mode);});
   $('#practice-reset').hidden=false;
   $('#practice-reset').onclick=()=>{if(!draw)beginWrite(phase);};
   start();
   notice.hidden=true;
   sendPractice('kp-g4-workshop-ready');
  }).catch(()=>{
   notice.textContent='筆順を読み込めませんでした。下の「再読み込み」でもう一度お試しください。';
   sendPractice('kp-g4-workshop-error');
  });
 }else if(custom){
  $('#lobby').hidden=true;
  addEventListener('message',e=>{
   const d=e.data;if(e.origin!==location.origin||e.source!==parent||d?.type!=='kp687-deck'||d.lessonId!==requested||!Array.isArray(d.rows)||d.rows.length!==3)return;
   if(d.rows.some(row=>!/^\p{Script=Han}$/u.test(row.char)||!row.strokes?.length||row.medians?.length!==row.strokes.length))return;
   bank=Object.fromEntries(d.rows.map(row=>[row.char,{strokes:row.strokes,medians:row.medians.map(line=>line.map(([x,y])=>[x,900-y]))}]));
   chars=d.rows.map(row=>({char:row.char,tail:'',pinyin:row.py,hint:row.meaning,key:''}));
   document.title=d.title+'の漢字工房 | KoePanda';
   $('.gold-label').textContent=d.title;
   all('.front-signs span').forEach((el,i)=>el.textContent=chars[i]?.char||'');
   start();
   parent.postMessage({type:'kp687-deck-ready'},location.origin);
  },false);
  parent.postMessage({type:'kp687-deck-request',view:'workshop',lessonId:requested},location.origin);
 }else start();
 const measure=()=>window.parent.postMessage({type:'kp-first-lesson-size',height:Math.ceil(app.getBoundingClientRect().height)},location.origin);
 if(typeof ResizeObserver==='function')new ResizeObserver(measure).observe(app);
 measure();
 // The parent shows the original quiz entry when all three verified stages are ready.
 if(fourth){document.title='见の駅の漢字工房 | KoePanda';$('.gold-label').textContent='船着き場の看板';all('.front-signs span').forEach((el,i)=>el.textContent=chars[i].char);}
 else if(third){document.title='对・起・再の漢字工房 | KoePanda';$('.gold-label').textContent='広場の看板';all('.front-signs span').forEach((el,i)=>el.textContent=chars[i].char);}
 else if(second){document.title='不・客・气の漢字工房 | KoePanda';$('.gold-label').textContent='案内所の看板';all('.front-signs span').forEach((el,i)=>el.textContent=chars[i].char);}
}
