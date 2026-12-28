(function(){
'use strict';
const bank=window.KP_PINYIN_CUMULATIVE_BANK, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let unit=new URLSearchParams(location.search).get('unit')||'P0-U1';if(!bank.order.includes(unit))unit='P0-U1';
let mode=bank.order.indexOf(unit)%2===0?'block':'snake';
const requestedMode=new URLSearchParams(location.search).get('mode');if(['block','drop','snake'].includes(requestedMode))mode=requestedMode;
const isBlocks=()=>mode!=='snake',modeTitle=()=>mode==='drop'?'落下ブロック':mode==='block'?'音ブロック':'音のスネーク';
const board=$('#board'),tray=$('#tray'),overlay=$('#overlay'),listen=$('#listen'),audio=document.createElement('audio');
audio.id='pc-voice';audio.playsInline=true;audio.preload='auto';audio.hidden=true;document.body.append(audio);
const COLORS=['mint','pink','gold','blue','violet','coral'],N=7,SHAPES=[[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[0,1],[0,2],[1,2]]];
let rounds=[],q=null,round=0,score=0,combo=0,peak=0,first=0,wrong=false,active=false,heard=false,busy=false,dead=false,token=0,voiceToken=0,drag=null,selected=null,tiles=[],pieces=[],head={x:.5,y:.78},tail=[],gems=[],colliding=false,fxTimer=0,nextTimer=0,voiceFailTimer=0;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rand=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function el(tag,cls,text){let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function button(cls,text,action){const b=el('button',cls,text);b.type='button';if(action)b.addEventListener('click',action);return b}
function feedback(text,kind=''){const f=$('#feedback');f.textContent=text;f.className='pc-feedback '+kind}
function updateScore(){ $('#score').textContent=score;$('#combo').textContent=combo;$('#count').textContent=round+' / '+rounds.length;$('#progress i').style.width=(rounds.length?round/rounds.length*100:0)+'%'; }
function stopAudio(){voiceToken++;clearTimeout(voiceFailTimer);audio.pause();audio.onplaying=null;audio.onended=null;audio.onerror=null;listen.classList.remove('playing')}
function play(){
 if(!active||!q||busy)return;
 stopAudio();const v=voiceToken,expected=q.id,src=new URL(q.audio,location.href).href;
 heard=false;listen.disabled=true;listen.textContent='♪ 再生中';listen.classList.add('playing');feedback('音をよく聞こう。');
 let attempt=0,finished=false,retrying=false,started=false;
 const current=()=>v===voiceToken&&active&&q?.id===expected;
 const fail=(err,a)=>{
  if(!current()||a!==attempt||finished||retrying)return;
  clearTimeout(voiceFailTimer);
  // A transient media abort or load error gets one automatic retry, using
  // the same original clip. Browser autoplay denial needs a user tap.
  if(attempt===1&&err?.name!=='NotAllowedError'){
   retrying=true;audio.onplaying=null;audio.onended=null;audio.onerror=null;audio.pause();
   voiceFailTimer=setTimeout(()=>{if(current())start(true)},160);return;
  }
  finished=true;heard=false;listen.disabled=false;listen.textContent='▶ 聞き直す';listen.classList.remove('playing');feedback('音が聞けませんでした。「聞き直す」を押してね。','try');
 };
 function start(reload=false){
  if(!current())return;retrying=false;started=false;const a=++attempt;
  audio.onplaying=()=>{if(!current()||a!==attempt||retrying||finished)return;if(audio.currentSrc!==src||audio.readyState<2)return;started=true;clearTimeout(voiceFailTimer);voiceFailTimer=setTimeout(()=>fail(null,a),9000);feedback('音をよく聞こう。')};
  audio.onended=()=>{if(!current()||a!==attempt||retrying||finished)return;if(!started||audio.currentSrc!==src||!audio.ended)return;finished=true;clearTimeout(voiceFailTimer);heard=true;listen.classList.remove('playing');listen.disabled=false;listen.textContent='▶ もう一度';feedback(mode==='drop'?'音のピースを空きマスへ！':mode==='block'?'聞こえた音のピースを置こう！':'聞こえた音の宝石へ、頭を動かそう！')};
  audio.onerror=()=>fail(audio.error,a);
  // Explicitly reset the decoder for every question/ replay, including
  // Safari's reused media element. Only accept events for the actual source,
  // not the requested src attribute or a delayed event from the old clip.
  audio.pause();if(audio.src!==src)audio.src=src;audio.load();
  voiceFailTimer=setTimeout(()=>fail(null,a),9000);
  try{const pending=audio.play();if(pending?.catch)pending.catch(err=>fail(err,a))}catch(err){fail(err,a)}
 }
 start();
}
// Touch gestures belong to the arcade, not Safari text selection/scrolling.
// Scope this protection to this iframe/game, leaving the normal lesson page
// and keyboard/button interactions intact.
const gameRoot=$('#pc-game');
if(new URLSearchParams(location.search).get('embedded')==='1')gameRoot.classList.add('pc-embedded');
function inGame(target){return !!target&&gameRoot.contains(target)}
function clearGameSelection(){const selection=window.getSelection?.();if(selection&&selection.rangeCount&&inGame(selection.anchorNode))selection.removeAllRanges()}
for(const type of ['selectstart','contextmenu','dragstart']){
 gameRoot.addEventListener(type,e=>{if(e.cancelable)e.preventDefault();clearGameSelection()});
}
document.addEventListener('selectionchange',()=>{if(active)clearGameSelection()});
document.addEventListener('touchmove',e=>{if(active&&e.cancelable)e.preventDefault()},{passive:false,capture:true});
document.addEventListener('touchstart',e=>{if(active&&e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false,capture:true});
for(const type of ['gesturestart','gesturechange']){
 document.addEventListener(type,e=>{if(active&&e.cancelable)e.preventDefault()},{passive:false});
}
function stopDrag(){const old=drag;drag=null;if(old){old.ghost?.remove();try{old.el.releasePointerCapture?.(old.pointerId)}catch(_){}}clearPreview()}
function cancel(){token++;stopAudio();stopDrag();releaseSnake();clearTimeout(nextTimer);clearTimeout(fxTimer);active=false;heard=false;busy=false;colliding=false}
function showMenu(){
 cancel();$('#pc-game').classList.add('pc-menu');$$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 $('#title').textContent=modeTitle();
 $('#instruction').textContent=mode==='drop'?'空きマスへ直接置けるよ。最上段からは落下、横一列で上のブロックが下がるよ。':mode==='block'?'ピースを空いているマスへ。縦・横1列そろうと消えるよ。':'頭をつかんで指で動かすと、しっぽがついてくるよ。';
 $('#source').textContent='ここまでの範囲';$('#question').textContent='準備はいい？';listen.disabled=true;listen.textContent='▶ 聞く';
 board.className='pc-board '+(mode==='drop'?'block drop':mode);board.replaceChildren();tray.replaceChildren();
 overlay.hidden=false;$('#overlayTitle').textContent=mode==='drop'?'宝石を落としてつなごう！':mode==='block'?'音の宝石を並べよう！':'音の宝石を集めよう！';
 $('#overlayText').textContent=mode==='drop'?'空きマスに直接置こう。最上段からは自動落下。横一列を消すと上のブロックが下がるよ。':mode==='block'?'聞こえた音のピースを置くとボーナス。列を消してコンボをねらおう。':'聞こえた音の宝石をたべると、からだが伸びるよ。ゆっくり動かして大丈夫。';
 $('#start').textContent='スタート　›';feedback('音を聞いて、スタート！');round=0;rounds=bank.draft(unit);score=combo=peak=0;updateScore();window.scrollTo(0,0);
}
function init(){
 cancel();rounds=bank.draft(unit);round=score=combo=peak=first=0;wrong=false;active=true;busy=false;heard=false;overlay.hidden=true;$('#pc-game').classList.remove('pc-menu');window.scrollTo(0,0);board.className='pc-board '+(mode==='drop'?'block drop':mode);
 head={x:.5,y:.78};tail=Array.from({length:5},(_,i)=>({x:.5-(i+1)*.035,y:.78+(i+1)*.012}));tiles=Array(N*N).fill(null);
 if(isBlocks()){for(let x=0;x<4;x++)tiles[(N-1)*N+x]='violet';for(let x=0;x<3;x++)tiles[(N-2)*N+x]='blue';buildBoard();}
 else buildSnake();
 nextQuestion();
}
function choicesFor(q){return shuffle([q.answer,...shuffle(q.choices.filter(x=>x!==q.answer)).slice(0,2)])}
function nextQuestion(){
 if(dead||!active)return;if(round>=rounds.length){finish();return}
 q=rounds[round];wrong=false;busy=false;heard=false;colliding=false;selected=null;
 $('#source').textContent=(round+1)+'問目';$('#question').textContent=q.kind==='light'?'軽声はどこ？':'どの音が聞こえた？';
 listen.disabled=false;listen.textContent='▶ 聞く';updateScore();
 if(isBlocks())makePieces();else makeGems();
 play();
}
function wrongAttempt(){
 if(!heard||busy||!active)return;
 wrong=true;combo=0;updateScore();feedback('もう一度、音を聞いてみよう。','try');
}
function repeatQuestion(after){
 if(!active||!q)return;
 const t=token,id=q.id;stopAudio();heard=false;listen.disabled=true;listen.textContent='♪ 再生準備';
 feedback('もう一度、音を聞いてみよう。','try');
 clearTimeout(nextTimer);nextTimer=setTimeout(()=>{if(t===token&&active&&q?.id===id){if(after)after();play()}},350);
}
function correct(extra=0){
 if(!active||busy||!heard)return;
 busy=true;heard=false;listen.disabled=true;listen.textContent='次の音へ…';if(!wrong)first++;combo++;peak=Math.max(peak,combo);round++;
 const gain=100+Math.max(0,combo-1)*40+extra;score+=gain;updateScore();
 feedback('✦ '+q.answer+'　+'+gain+' pt'+(combo>1?'　COMBO '+combo:''),'good');
 board.classList.add('celebrate');clearTimeout(fxTimer);fxTimer=setTimeout(()=>board.classList.remove('celebrate'),480);
 stopAudio();const t=token;clearTimeout(nextTimer);nextTimer=setTimeout(()=>{if(t===token&&active)nextQuestion()},600);
}
function finish(){
 cancel();$('#pc-game').classList.add('pc-menu');overlay.hidden=false;$('#overlayTitle').textContent='音のぼうけんクリア！';$('#overlayText').textContent=score+' pt　・　最大コンボ '+peak+'　・　初回正解 '+first+' / '+rounds.length;$('#start').textContent='もう一度あそぶ';
 listen.disabled=true;$('#question').textContent='おめでとう！';feedback('ここまでの音を、全部集めたね。','good');window.scrollTo(0,0);
}
function buildBoard(){
 board.replaceChildren();board.className='pc-board block'+(mode==='drop'?' drop':'');
 const grid=el('div','pc-grid');for(let i=0;i<N*N;i++){const b=button('pc-cell','',()=>{if(selected&&!busy)placePiece(selected,i%N,Math.floor(i/N))});b.dataset.cell=i;b.setAttribute('aria-label','マス '+(Math.floor(i/N)+1)+'-'+(i%N+1));grid.append(b)}board.append(grid);renderCells();
 const tip=el('span','pc-board-tag','BLOCK GARDEN');board.append(tip);
}
function renderCells(clears=[]){$$('.pc-cell').forEach((b,i)=>{b.className='pc-cell'+(tiles[i]?' filled '+tiles[i]:'')+(clears.includes(i)?' clearing':'');b.textContent=tiles[i]?'✧':''});}
function cells(shape,x,y){let a=shape.map(([dx,dy])=>[x+dx,y+dy]);if(a.some(([u,v])=>u<0||v<0||u>=N||v>=N))return null;return a.map(([u,v])=>v*N+u)}
function valid(shape,x,y){const a=cells(shape,x,y);return a&&a.every(i=>!tiles[i])?a:null}
function landing(shape,x){if(!valid(shape,x,0))return null;let y=0;while(valid(shape,x,y+1))y++;return {x,y,cells:valid(shape,x,y)}}
// Choose the actual target cell. Only an explicit top-row placement falls.
function dropFit(shape,x,y){
 if(y===0){const fit=landing(shape,x);return fit?{...fit,targetY:0,fromTop:true}:null}
 const a=valid(shape,x,y);return a?{x,y,cells:a,targetY:y,fromTop:false}:null
}
function canPlace(shape){for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(valid(shape,x,y))return true;return false}
function boardFull(){return !canPlace(SHAPES[0])}
function makePieces(){
 if(boardFull()){tiles.fill(null);renderCells();feedback('盤面を新しくしたよ。音集めはそのまま続くよ。','good')}
 let pool=SHAPES.filter(canPlace);if(!pool.length)pool=[SHAPES[0]];
 const labels=choicesFor(q);const introductory=mode==='drop'&&round===0&&canPlace(SHAPES[3]);pieces=labels.map((label,i)=>({label,shape:introductory?SHAPES[3]:rand(pool),color:COLORS[(Math.floor(Math.random()*6)+i)%6]}));
 tray.replaceChildren();tray.className='pc-tray blocks';
 pieces.forEach((p,i)=>{
  const b=button('pc-piece '+p.color,'',()=>{if(!busy&&!drag){selected=p;setPicked()}});b.dataset.piece=i;
  b.setAttribute('aria-label',p.label+'のピース');
  const shape=el('span','pc-mini'),w=Math.max(...p.shape.map(x=>x[0]))+1,h=Math.max(...p.shape.map(x=>x[1]))+1;
  shape.style.setProperty('--w',w);shape.style.setProperty('--h',h);p.shape.forEach(([x,y])=>{const t=el('i');t.style.gridColumn=x+1;t.style.gridRow=y+1;shape.append(t)});
  b.append(shape,el('strong','',p.label));tray.append(b);
  b.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||busy)return;e.preventDefault();clearGameSelection();selected=p;setPicked();drag={p,el:b,pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,moved:false,fit:null,ghost:null};try{b.setPointerCapture(e.pointerId)}catch(_){}});
 });
}
function setPicked(){$$('.pc-piece').forEach((b,i)=>b.classList.toggle('picked',pieces[i]===selected))}
function clearPreview(){$$('.pc-preview').forEach(b=>b.classList.remove('pc-preview'))}
function fitPoint(p,x,y){
 const grid=$('.pc-grid');if(!grid)return null;const rect=grid.getBoundingClientRect(),cell=$('.pc-cell').getBoundingClientRect(),stepX=(rect.width-cell.width)/(N-1),stepY=(rect.height-cell.height)/(N-1);
 if(mode==='drop'){
  if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)return null;
  const second=$('.pc-cell[data-cell="1"]').getBoundingClientRect(),below=$('.pc-cell[data-cell="7"]').getBoundingClientRect();
  const col=Math.round((x-cell.left-cell.width/2)/(second.left-cell.left)),row=Math.round((y-cell.top-cell.height/2)/(below.top-cell.top));
  return dropFit(p.shape,col,row)
 }
 const xx=Math.round((x-rect.left-cell.width/2)/stepX),yy=Math.round((y-rect.top-cell.height/2)/stepY),a=valid(p.shape,xx,yy);
 return a?{x:xx,y:yy,cells:a}:null;
}
function ghost(d){
 const first=$('.pc-cell').getBoundingClientRect(),g=$('.pc-grid').getBoundingClientRect(),sx=(g.width-first.width)/(N-1),sy=(g.height-first.height)/(N-1),v=el('div','pc-ghost '+d.p.color);
 d.p.shape.forEach(([x,y])=>{const i=el('i');i.style.cssText='left:'+x*sx+'px;top:'+y*sy+'px;width:'+first.width+'px;height:'+first.height+'px';v.append(i)});
 document.body.append(v);d.ghost=v;d.dx=first.width/2;d.dy=first.height/2;
}
window.addEventListener('pointermove',e=>{
 if(!drag||drag.pointerId!==e.pointerId)return;const d=drag;if(!d.moved&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<4)return;
 e.preventDefault();if(!d.moved){d.moved=true;ghost(d)}
 d.ghost.style.transform='translate3d('+(e.clientX-d.dx)+'px,'+(e.clientY-d.dy)+'px,0)';clearPreview();d.fit=fitPoint(d.p,e.clientX,e.clientY);
 d.fit?.cells.forEach(i=>$('.pc-cell[data-cell="'+i+'"]')?.classList.add('pc-preview'))
},{passive:false});
window.addEventListener('pointerup',e=>{
 if(!drag||drag.pointerId!==e.pointerId)return;const d=drag,fit=d.moved?fitPoint(d.p,e.clientX,e.clientY):null;stopDrag();
 if(fit)placePiece(d.p,fit.x,fit.targetY??fit.y);else if(d.moved)feedback('空いているマスに合わせて置こう。','try')
});
window.addEventListener('pointercancel',()=>stopDrag());
function placePiece(p,x,y){
 if(!active||busy||!heard){feedback('先に音を聞こう。','try');return}
 if(mode==='drop'){placeDropPiece(p,x,y);return}
 const a=valid(p.shape,x,y);if(!a){feedback('そこには置けないよ。空いているマスへ。','try');return}
 const isRight=p.label===q.answer;selected=null;setPicked();a.forEach(i=>tiles[i]=p.color);
 let gone=new Set(),lines=0;
 for(let r=0;r<N;r++){const row=Array.from({length:N},(_,c)=>r*N+c);if(row.every(i=>tiles[i])){lines++;row.forEach(i=>gone.add(i))}}
 for(let c=0;c<N;c++){const col=Array.from({length:N},(_,r)=>r*N+c);if(col.every(i=>tiles[i])){lines++;col.forEach(i=>gone.add(i))}}
 renderCells([...gone]);const t=token;busy=true;
 setTimeout(()=>{if(t!==token||!active)return;gone.forEach(i=>tiles[i]=null);renderCells();busy=false;
  if(isRight)correct(lines*150+Math.max(0,lines-1)*100);
  else{score+=a.length*10+lines*80;wrongAttempt();makePieces();updateScore();if(lines){board.classList.add('celebrate');clearTimeout(fxTimer);fxTimer=setTimeout(()=>board.classList.remove('celebrate'),420)}repeatQuestion()}
 },lines?320:100);
}
// Drop mode intentionally keeps original free-placement rules separate.
function compactRows(before,rows){
 const clear=new Set(rows),next=Array(N*N).fill(null),moves=[];let dest=N-1;
 for(let src=N-1;src>=0;src--){if(clear.has(src))continue;
  for(let c=0;c<N;c++){const value=before[src*N+c];next[dest*N+c]=value;if(value&&dest!==src)moves.push({i:dest*N+c,d:dest-src})}
  dest--;
 }
 return {next,moves};
}
function placeDropPiece(p,x,y){
 const fit=dropFit(p.shape,x,y);
 if(!fit){feedback('そこには置けないよ。空いているマスへ。','try');return}
 const isRight=p.label===q.answer,t=token,grid=$('.pc-grid'),r=grid.getBoundingClientRect();
 selected=null;setPicked();busy=true;
 const step=$('.pc-cell[data-cell="7"]').getBoundingClientRect().top-$('.pc-cell[data-cell="0"]').getBoundingClientRect().top;
 const falling=el('div','pc-fall '+p.color);
 for(const idx of fit.cells){let cell=$('.pc-cell[data-cell="'+idx+'"]').getBoundingClientRect(),i=el('i');i.style.cssText='left:'+(cell.left-r.left-grid.clientLeft)+'px;top:'+(cell.top-r.top-grid.clientTop)+'px;width:'+cell.width+'px;height:'+cell.height+'px';falling.append(i)}
 falling.style.setProperty('--fall',fit.fromTop?-(fit.y+1)*step+'px':'0px');if(!fit.fromTop)falling.style.animation='none';grid.append(falling);
 if(fit.fromTop)feedback('宝石が落ちるよ！');
 setTimeout(()=>{
  falling.remove();if(t!==token||!active)return;
  fit.cells.forEach(i=>tiles[i]=p.color);
  const rows=[];for(let y=0;y<N;y++)if(tiles.slice(y*N,(y+1)*N).every(Boolean))rows.push(y);
  const gone=rows.flatMap(y=>Array.from({length:N},(_,c)=>y*N+c));
  renderCells(gone);
  const settle=()=>{
   if(t!==token||!active)return;busy=false;
   if(isRight)correct(rows.length*150+Math.max(0,rows.length-1)*100);
   else{score+=fit.cells.length*10+rows.length*80;wrongAttempt();makePieces();updateScore();repeatQuestion();}
  };
  if(!rows.length){settle();return}
  board.classList.add('celebrate');feedback('✦ '+rows.length+'列消えた！ 上のブロックが落ちるよ。','good');
  setTimeout(()=>{
   if(t!==token||!active)return;
   const result=compactRows(tiles,rows);tiles=result.next;renderCells();
   for(const m of result.moves){let e=$('.pc-cell[data-cell="'+m.i+'"]');if(e?.animate&&!window.matchMedia('(prefers-reduced-motion:reduce)').matches)e.animate([{transform:'translateY('+(-m.d*step)+'px)'},{transform:'translateY(0)'}],{duration:190,easing:'cubic-bezier(.3,.1,.8,1)'})}
   setTimeout(()=>{if(t===token&&active){board.classList.remove('celebrate');settle()}},205);
  },320)
 },fit.fromTop?260:120);
}
let snakePointer=null;
function releaseSnake(e){
 const old=snakePointer;if(!old||(e&&old.id!==e.pointerId))return;
 snakePointer=null;try{if(old.el.hasPointerCapture?.(old.id))old.el.releasePointerCapture(old.id)}catch(_){}
}
function followSnake(e){
 if(!snakePointer||snakePointer.id!==e.pointerId||!active||mode!=='snake')return;
 e.preventDefault();
 const arena=$('.pc-arena');if(!arena)return;const r=arena.getBoundingClientRect();
 if(!r.width||!r.height)return;
 // Keep the grab offset fixed on the head, even between questions.
 const samples=e.getCoalescedEvents?.()||[];
 for(const sample of [...samples,e]){
  moveHead((sample.clientX-r.left-snakePointer.dx)/r.width,(sample.clientY-r.top-snakePointer.dy)/r.height,false);
 }
 drawSnake();checkSnakeHit();
}
window.addEventListener('pointermove',followSnake,{passive:false});
window.addEventListener('pointerup',releaseSnake);
window.addEventListener('pointercancel',releaseSnake);
window.addEventListener('blur',()=>releaseSnake());
function buildSnake(){
 board.replaceChildren();board.className='pc-board snake';tray.replaceChildren();tray.className='pc-tray';
 const arena=el('div','pc-arena');arena.setAttribute('aria-label','音の宝石のフィールド');board.append(arena);
 for(let i=0;i<tail.length;i++)arena.append(el('span','pc-tail'));
 const h=button('pc-headpiece','🐼');h.setAttribute('aria-label','小音の頭（ドラッグ）');h.id='pc-snake-head';arena.append(h);
 h.addEventListener('pointerdown',e=>{
  if(!active||!e.isPrimary||e.button!==0||snakePointer)return;
  const r=arena.getBoundingClientRect();snakePointer={id:e.pointerId,el:h,dx:e.clientX-(r.left+head.x*r.width),dy:e.clientY-(r.top+head.y*r.height)};
  try{h.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();clearGameSelection();
 });
 h.addEventListener('lostpointercapture',releaseSnake);
 h.addEventListener('contextmenu',e=>e.preventDefault());
 h.addEventListener('keydown',e=>{const step=.07,dir={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];if(dir){e.preventDefault();moveHead(head.x+dir[0],head.y+dir[1])}});
 drawSnake();
}
function drawSnake(){
 const arena=$('.pc-arena');if(!arena)return;const h=$('#pc-snake-head');h.style.left=head.x*100+'%';h.style.top=head.y*100+'%';
 let tails=[...arena.querySelectorAll('.pc-tail')];while(tails.length<tail.length){const s=el('span','pc-tail');arena.insertBefore(s,h);tails.push(s)}
 tails.forEach((t,i)=>{const p=tail[i];if(!p)return;t.style.left=p.x*100+'%';t.style.top=p.y*100+'%';t.style.setProperty('--tail',i)});
}
function moveHead(x,y,render=true){
 if(!active)return;const arena=$('.pc-arena');if(!arena)return;
 const w=arena.clientWidth,h=arena.clientHeight;if(!w||!h)return;
 const radius=25,tx=clamp(x,radius/w,1-radius/w),ty=clamp(y,radius/h,1-radius/h);
 const ox=head.x,oy=head.y,dx=(tx-ox)*w,dy=(ty-oy)*h;
 // Follow the entire path in short steps, so a rapid diagonal turn cannot
 // create a gap or pile the whole tail onto its new destination.
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/5));
 for(let step=1;step<=steps;step++){
  head={x:ox+(tx-ox)*step/steps,y:oy+(ty-oy)*step/steps};
  let lead=head;
  for(let i=0;i<tail.length;i++){
   const p=tail[i],vx=(lead.x-p.x)*w,vy=(lead.y-p.y)*h,dist=Math.hypot(vx,vy);
   const spacing=i===0?16:Math.max(11,15-i*.24);
   if(dist>spacing){p.x=lead.x-vx/dist*spacing/w;p.y=lead.y-vy/dist*spacing/h}
   lead=p;
  }
 }
 if(render){drawSnake();checkSnakeHit()}
}
function checkSnakeHit(){
 if(!active||busy||!heard||colliding)return;const arena=$('.pc-arena');if(!arena)return;
 const w=arena.clientWidth,h=arena.clientHeight;
 const hit=gems.find(g=>Math.hypot((head.x-g.x)*w,(head.y-g.y)*h)<(g.r||34));if(!hit)return;
 colliding=true;
 if(hit.label===q.answer){hit.el.classList.add('collected');tail.push({...tail.at(-1)});drawSnake();correct(50*Math.floor(round/4));}
 else{wrongAttempt();hit.el.classList.add('miss');repeatQuestion(()=>{hit.el.classList.remove('miss');colliding=false})}
}
function makeGems(){
 const arena=$('.pc-arena');arena.querySelectorAll('.pc-gem').forEach(x=>x.remove());
 const labels=choicesFor(q),spots=shuffle([[.22,.2],[.50,.2],[.78,.2],[.22,.49],[.50,.49],[.78,.49],[.22,.76],[.78,.76]]).filter(([x,y])=>Math.hypot((head.x-x)*arena.clientWidth,(head.y-y)*arena.clientHeight)>78);
 if(spots.length<labels.length)spots.push(...[[.18,.14],[.82,.15],[.48,.5]]);
 gems=labels.map((label,i)=>{const [x,y]=spots[i],b=el('span','pc-gem '+COLORS[(i+Math.floor(Math.random()*6))%6],label);b.style.left=x*100+'%';b.style.top=y*100+'%';arena.append(b);return {label,x,y,el:b,r:37}});
 board.classList.remove('celebrate');
}
listen.addEventListener('click',play);$('#start').addEventListener('click',init);$('#restart').addEventListener('click',showMenu);
$$('[data-mode]').forEach(b=>b.addEventListener('click',()=>{if(mode===b.dataset.mode)return;mode=b.dataset.mode;showMenu()}));
window.addEventListener('pagehide',()=>{dead=true;cancel();audio.remove()},{once:true});
const end=bank.order.indexOf(unit);$('#scope').textContent=end===0?'四声だけからスタート':bank.names[unit]+' までの総復習';
showMenu();
})();

