'use strict';
import {arcadeStations} from './arcade-data.mjs?v=301.854';
import {createGameMusic} from './music.mjs?v=301.752';
import {armSound,soundButton,gameAudioContext,gameSoundMuted} from './game-feedback.mjs?v=301.743';
const stationId=new URLSearchParams(location.search).get('station');
const station=arcadeStations[stationId], root=new URL('../../../',import.meta.url);
const game=document.querySelector('#game'),H=document.querySelector('#huntBtn'),T=document.querySelector('#tileBtn');
let mode=station?.mode||'hunt',stage=0,score=0,combo=0,serial=0,voice=null,voiceSeq=0,voiceUrl=null,packSource=null,wordContext=null,started=false,finished=false;
const music=createGameMusic('paths',{audioContext:gameAudioContext,isMuted:gameSoundMuted,fallback:()=>{}});
document.querySelector('#soundTools').append(soundButton(),music.button);
const packs=new Map();
const voiceRecordings=()=>window.KP_HANZI_MEDIA_RECORDINGS||{};
const stopVoice=()=>{voiceSeq++;if(voice){voice.onended=voice.onerror=null;voice.pause();voice=null}if(packSource){try{packSource.stop()}catch{}packSource=null;}if(voiceUrl){URL.revokeObjectURL(voiceUrl);voiceUrl=null;}};
function startMusic(){if(!started){started=true;armSound();if(!finished)music.start()}}
window.addEventListener('pagehide',()=>{stopVoice();music.leave()});
document.querySelector('#closeGame').onclick=()=>{stopVoice();music.leave();if(window.parent!==window)window.parent.postMessage({type:'kp-station-arcade-close',stationId},location.origin);else location.href=new URL('hanzi-practice.html',root).href;};
const $=s=>document.querySelector(s),el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
const btn=(text,cls,fn)=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b;};
const shuffle=xs=>{let a=xs.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;};
const words=()=>station.rounds[stage];
function listen(w){
 stopVoice();started=true;music.leave();const stamp=voiceSeq,done=()=>{if(stamp!==voiceSeq)return;stopVoice();if(!finished)music.start();};
 try{
   if(w.clip){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx){status('音声を再生できません。');return}const ctx=wordContext||(wordContext=new Ctx());
    const [name,at,len]=w.clip, key=new URL('assets/audio/course-lessons/'+name,root).href;
    if(!packs.has(key))packs.set(key,fetch(key).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).catch(e=>{packs.delete(key);throw e}));
    Promise.resolve(ctx.resume()).then(()=>packs.get(key)).then(b=>ctx.decodeAudioData(b.slice(at,at+len))).then(buffer=>{if(stamp!==voiceSeq)return;const a=ctx.createBufferSource();packSource=a;a.buffer=buffer;a.connect(ctx.destination);a.onended=done;a.start()}).catch(()=>{status('音声をもう一度押してください。');done()});return;}
   let href=w.audio?new URL(w.audio,root).href:null;
   if(w.voice){const a=voiceRecordings()[w.zh];if(a?.startsWith('/'))href=new URL(a.slice(1),root).href;else if(a){let bin=Uint8Array.from(atob(a),c=>c.charCodeAt(0));voiceUrl=URL.createObjectURL(new Blob([bin],{type:'audio/mpeg'}));href=voiceUrl;}}
   if(!href){status('音声を準備できませんでした。');done();return;}
   voice=new Audio(href);voice.playsInline=true;voice.preload='auto';voice.onended=done;voice.onerror=()=>{status('音声をもう一度押してください。');done()};voice.play().catch(()=>{status('音声をもう一度押してください。');done()});
 }catch{done();}
}
function speaker(w,clue=false){const b=btn(w.example?'▶ 例文':'▶','speaker'+(w.example?' example-speaker':''),()=>listen(w));b.setAttribute('aria-label',(clue?w.jp:w.zh)+(w.example?'の例文を聞く':'の中国語を聞く'));return b;}
function scaffold(){game.replaceChildren();let stats=el('div','scorebar');stats.innerHTML='<span>STAGE <b id="stage">'+(stage+1)+'/2</b></span><span><b id="points">'+score+'</b> PT</span><span><b id="combo">'+combo+'</b> COMBO</span>';game.append(stats);}
function tally(){ $('#points').textContent=score;$('#combo').textContent=combo;}
function status(msg,bad=false){let e=$('#status');if(!e)return;e.textContent=msg;e.classList.toggle('bad',bad);}
function feedback(){let s=el('div','feedback','');s.id='status';s.setAttribute('role','status');game.append(s);}
function particles(host,x,y){let box=el('div','particles');host.append(box);for(let i=0;i<14;i++){let p=el('i');p.style.left=x+'px';p.style.top=y+'px';let a=i*Math.PI*2/14,r=30+Math.random()*45;p.style.setProperty('--x',Math.cos(a)*r+'px');p.style.setProperty('--y',Math.sin(a)*r+'px');box.append(p)}setTimeout(()=>box.remove(),600);}
function controls(){let bar=el('div','controls');bar.append(btn('やり直す','quiet',()=>{score=0;combo=0;show(mode,stage)}));game.append(bar);return bar;}
function resultWord(w){let r=el('span','result-word'),chars=Array.from(w.zh),syllables=w.py.trim().split(/\s+/);if(chars.length===syllables.length){chars.forEach((ch,i)=>{let unit=el('span','result-unit'),p=el('span','result-pinyin',syllables[i]),z=el('span','result-hanzi',ch);p.lang='zh-Latn';z.lang='zh-Hans';unit.append(p,z);r.append(unit)})}else{let unit=el('span','result-unit'),p=el('span','result-pinyin',w.py),z=el('span','result-hanzi',w.zh);p.lang='zh-Latn';z.lang='zh-Hans';unit.append(p,z);r.append(unit)}return r;}
function finish(bar,desc){finished=true;music.leave();let f=el('div','finish');f.append(el('strong','','ステージクリア！'),el('p','',desc));let list=el('div','finish-review');words().forEach(w=>{let row=el('div','review-line');row.append(resultWord(w),el('span','review-jp',w.jp));row.append(speaker(w));list.append(row)});f.append(list);game.insertBefore(f,bar);if(stage===0)bar.append(btn('次のステージ','primary',()=>show(mode,1)));else bar.append(btn('もう一度','primary',()=>{score=0;combo=0;show(mode,0)}));}
function show(m,s=0){serial++;stopVoice();music.leave();finished=false;mode=m;stage=s;H.setAttribute('aria-selected',String(mode==='hunt'));T.setAttribute('aria-selected',String(mode==='tile'));scaffold();if(mode==='hunt')hunt();else tile();if(started)music.start();}
H.onclick=()=>{started=true;score=combo=0;show('hunt')};T.onclick=()=>{started=true;score=combo=0;show('tile')};
const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function straight(n,i,dx,dy,len){let list=[];for(let j=0;j<len;j++){let x=i%n+j*dx,y=Math.floor(i/n)+j*dy;if(x<0||x>=n||y<0||y>=n)return [];list.push(y*n+x)}return list}
export function boardgen(n,terms){
 const targetChars=new Set(terms.flatMap(w=>Array.from(w.zh)));
 const filler=[...new Set(Array.from('考帅明反区牛用日月妈爸本中国学上早晚人好你谢见同门自白田目王主今令月外个他她'))].filter(ch=>!targetChars.has(ch));
 for(let k=0;k<300;k++){
  let b=Array(n*n).fill(''),paths=[];
  for(let w of terms){let choices=[];for(let i=0;i<b.length;i++)for(let [dx,dy]of dirs){let p=straight(n,i,dx,dy,w.zh.length);if(p.length&&p.every(j=>!b[j]))choices.push(p)}
   if(!choices.length)break;let p=choices[Math.floor(Math.random()*choices.length)];p.forEach((j,i)=>b[j]=w.zh[i]);paths.push(p)
  }
  if(paths.length!==terms.length)continue;let blanks=shuffle(filler);b=b.map(c=>c||blanks.pop());if(b.some(c=>!c))continue;
  if(terms.every(w=>{const matches=new Set();for(let i=0;i<b.length;i++)for(let [dx,dy]of dirs){let p=straight(n,i,dx,dy,w.zh.length);if(p.map(j=>b[j]).join('')===w.zh)matches.add(p.slice().sort((a,b)=>a-b).join(','));}return matches.size===1;}))return {b,paths}
 }
 throw Error('board generation failed')
}
function hunt(){
 const token=serial,terms=words(),n=Math.max(stage===0?4:5,...terms.map(w=>Array.from(w.zh).length)),{b,paths}=boardgen(n,terms),found=new Set(),foundCells=new Set(),clueList=el('div','clues'),clues=[];
 game.append(el('p','hint','日本語・音声をヒントに、となり合う漢字をつなごう。1文字のことばはタップ。'),clueList);
 terms.forEach((w,i)=>{let c=el('div','clue'),result=el('span','result',''),playButton=speaker(w,true);c.append(el('span','',w.jp),result,playButton);clueList.append(c);clues.push({c,result});});
 const board=el('div','board');board.style.setProperty('--n',n);board.setAttribute('aria-label','漢字の宝石');game.append(board);let cells=b.map((ch,i)=>{let x=el('button','cell',ch);x.type='button';x.lang='zh-Hans';x.dataset.i=i;board.append(x);return x;});
 let svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('line');board.append(svg);let drawPath=document.createElementNS(svg.namespaceURI,'path');svg.append(drawPath);
 feedback();let bar=controls(),origin=-1,selected=[],drag=null,done=false;
 function paint(p=[]){selected=p;cells.forEach((c,i)=>{c.classList.toggle('chosen',p.includes(i));c.classList.toggle('found',foundCells.has(i));});let r=board.getBoundingClientRect();drawPath.setAttribute('d',p.map((j,k)=>{let t=cells[j].getBoundingClientRect();return (k?'L':'M')+(t.left-r.left+t.width/2-2)+' '+(t.top-r.top+t.height/2-2)}).join(' '))}
 function path(a,z){let dx=z%n-a%n,dy=Math.floor(z/n)-Math.floor(a/n);if(dx===0&&dy===0)return [a];if(dx!==0&&dy!==0&&Math.abs(dx)!==Math.abs(dy))return [a];return straight(n,a,Math.sign(dx),Math.sign(dy),Math.max(Math.abs(dx),Math.abs(dy))+1)}
 function hit(x,y){let r=board.getBoundingClientRect();if(x<r.left||x>r.right||y<r.top||y>r.bottom)return -1;let best=-1,d=Infinity;cells.forEach((c,i)=>{let r=c.getBoundingClientRect(),v=Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2);if(v<d){d=v;best=i}});return best;}
 function submit(p){if(done)return;startMusic();if(p.length<1||(!terms.some((w,i)=>!found.has(i)&&w.zh.length===p.length))|| (p.length>2&&terms.some((w,i)=>!found.has(i)&&w.zh===b[p[0]]+b[p.at(-1)]))){origin=-1;paint();status('となり合う字をつなごう');return}origin=-1;let s=p.map(j=>b[j]).join(''),k=terms.findIndex(w=>w.zh===s);paint();
  if(found.has(k)){status('もう集めたことばだよ');return}if(k<0){combo=0;tally();status('もう一度さがそう',true);p.forEach(j=>cells[j].classList.add('wrong'));setTimeout(()=>p.forEach(j=>cells[j].classList.remove('wrong')),270);return}
  found.add(k);p.forEach(j=>foundCells.add(j));clues[k].c.classList.add('done');clues[k].result.replaceChildren(resultWord(terms[k]));score+=100+combo*25;combo++;tally();paint();listen(terms[k]);const r=board.getBoundingClientRect(),t=cells[p.at(-1)].getBoundingClientRect();particles(board,t.left-r.left+t.width/2,t.top-r.top+t.height/2);status('見つけた！　'+terms[k].zh+'  '+terms[k].py);
  if(found.size===terms.length){done=true;cells.forEach(c=>c.disabled=true);finish(bar,terms.map(w=>w.zh).join('・')+'　を集めたよ！');}
 }
 board.addEventListener('pointerdown',e=>{if(done||!e.isPrimary||e.button!==0)return;let i=hit(e.clientX,e.clientY);if(i<0)return;e.preventDefault();drag={id:e.pointerId,start:i,x:e.clientX,y:e.clientY,moved:false};board.setPointerCapture(e.pointerId);if(origin===-1)paint([i]);});
 board.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;let i=hit(e.clientX,e.clientY);if(i<0)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8)drag.moved=true;if(drag.moved)paint(path(drag.start,i));});
 board.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;let d=drag;drag=null;let i=hit(e.clientX,e.clientY);if(d.moved){submit(i<0?selected:path(d.start,i));return}if(origin<0){if(terms.some((w,k)=>!found.has(k)&&w.zh===b[d.start]))submit([d.start]);else{origin=d.start;paint([origin])}}else if(origin===d.start){origin=-1;paint()}else{let p=path(origin,d.start);if(p.length>1)submit(p);else{origin=d.start;paint([origin]);status('となり合う字をつなごう')}}});
 board.addEventListener('pointercancel',()=>{drag=null;origin=-1;paint()});cells.forEach((c,i)=>c.addEventListener('click',e=>{if(e.detail!==0||done)return;if(origin<0){if(terms.some((w,k)=>!found.has(k)&&w.zh===b[i]))submit([i]);else{origin=i;paint([i])}}else{let p=path(origin,i);if(p.length>1)submit(p);else{origin=i;paint([i]);status('となり合う字をつなごう')}}}));
}
function tile(){
 const token=serial,terms=words(),makeLayer=()=>shuffle(terms.flatMap((w,k)=>[0,1,2].map(face=>({k,face}))));const top=makeLayer(),under=makeLayer(),stacks=top.map((x,i)=>[{...under[i],from:i},{...x,from:i}]);
 const CAP=6;let tray=[],total=0,busy=false,done=false;
 game.append(el('p','hint','漢字・ピンイン・意味の3枚を集めよう。満杯でも、3枚そろう札は消せるよ！'));
 let board=el('div','tiles'),holders=stacks.map(()=>{let h=el('div','pile');board.append(h);return h});game.append(board);
 let label=el('div','tray-label');label.append(el('span','','トレー  最大6枚'),el('span','','0 / 6 組'));game.append(label);
 let shelf=el('div','tray'),slots=Array.from({length:CAP},()=>{let s=el('div','slot');shelf.append(s);return s});game.append(shelf);let lastMatch=el('div','last-match');lastMatch.hidden=true;game.append(lastMatch);feedback();let bar=controls();let undo=btn('1枚戻す','quiet',()=>{if(busy||done||!tray.length)return;let x=tray.pop();stacks[x.from].push(x);status('1枚戻したよ');paint()});bar.prepend(undo);
 const reshuffle=btn('まぜる','quiet',()=>{if(busy||done)return;
  const remaining=[...stacks.flat(),...tray];tray=[];
  const groups=[];for(let k=0;k<terms.length;k++){
   const faces=[0,1,2].map(face=>remaining.filter(x=>x.k===k&&x.face===face));
   for(let j=0;j<faces[0].length;j++)groups.push(faces.map(a=>a[j]));
  }
  const shuffled=shuffle(groups),top=shuffle(shuffled.slice(0,3).flat()),under=shuffle(shuffled.slice(3).flat());
  stacks.forEach((stack,i)=>{stack.length=0;if(under[i])stack.push({...under[i],from:i});if(top[i])stack.push({...top[i],from:i})});
  status('札をまぜたよ');paint();
 });bar.prepend(reshuffle);
 function card(x,active=false){let w=terms[x.k],a=el(active?'button':'div','tile');if(active){a.type='button';a.onclick=()=>pick(x.from,a)}a.dataset.face=x.face;a.dataset.long=String([w.zh,w.py,w.jp][x.face].length>10);a.append(el('span','cap',['漢字','ピンイン','意味'][x.face]),el('span','label',[w.zh,w.py,w.jp][x.face]));return a}
 function paint(){holders.forEach((h,i)=>{let s=stacks[i];h.classList.toggle('layered',s.length>1);h.replaceChildren();if(s.length)h.append(card(s.at(-1),true));});slots.forEach((s,i)=>{s.classList.remove('pop');s.replaceChildren(tray[i]?card(tray[i]):el('span','empty','·'))});label.lastChild.textContent=total+' / 6 組';undo.disabled=busy||!tray.length||done;reshuffle.disabled=busy||done;}
 function matching(x){
  const q=tray.map((w,i)=>({w,i})).filter(({w})=>w.k===x.k);
  return [0,1,2].filter(f=>f!==x.face).map(f=>q.find(({w})=>w.face===f)).filter(Boolean);
 }
 function settle(x,chosen){
  const ids=new Set(chosen.map(y=>y.i));
  chosen.forEach(({i})=>slots[i].classList.add('pop'));
  const w=terms[x.k];lastMatch.replaceChildren(resultWord(w),el('span','review-jp',w.jp));lastMatch.append(speaker(w));lastMatch.hidden=false;
  score+=150+combo*30;combo++;tally();status('そろった！');
  setTimeout(()=>{if(serial!==token)return;tray=tray.filter((_,i)=>!ids.has(i));total++;busy=false;paint();particles(shelf,shelf.clientWidth/2,20);if(total===6){done=true;undo.disabled=true;reshuffle.disabled=true;finish(bar,'6組のことばを完成させたよ！')}},400);
 }
 function pick(i,a){
  startMusic();if(busy||done||!stacks[i].length)return;
  const x=stacks[i].at(-1),match=matching(x),full=tray.length>=CAP,willClear=match.length===2;
  if(full&&!willClear){status('満杯だよ。3枚そろう札を選ぶか、1枚戻そう。',true);return;}
  busy=true;stacks[i].pop();
  const src=a.getBoundingClientRect(),targetIndex=full?match[0].i:tray.length,dst=slots[targetIndex].getBoundingClientRect(),ghost=el('div','float');
  ghost.style.cssText='left:'+src.left+'px;top:'+src.top+'px;width:'+src.width+'px;height:'+src.height+'px';ghost.append(card(x));document.body.append(ghost);
  if(!full)tray.push(x);
  if(willClear)listen(terms[x.k]);
  paint();if(!full)slots[targetIndex].style.visibility='hidden';
  requestAnimationFrame(()=>{ghost.style.transform='translate('+(dst.left-src.left)+'px,'+(dst.top-src.top)+'px) scale('+dst.width/src.width+','+dst.height/src.height+')'});
  setTimeout(()=>{ghost.remove();if(serial!==token)return;slots.forEach(s=>s.style.visibility='');
   if(willClear){settle(x,full?match:[...match,{w:x,i:targetIndex}]);return}
   busy=false;paint();if(tray.length>=CAP)status('満杯でも、3枚そろう札は消せるよ。');else status('あと'+(2-match.length)+'枚でそろうよ');
  },240);
 }

 paint();
}
if(station){
 const hero=document.querySelector('.hero');hero.style.setProperty('--art','url("'+new URL(station.art,root).href+'")');
 show(mode);
}else{game.textContent='学習ロードの駅からゲームを開こう。';H.disabled=T.disabled=true;}

