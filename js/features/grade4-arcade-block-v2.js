/* KoePanda: free-placement word blocks. Keeps lesson-indexed recordings and independent game scores. */
(()=>{
'use strict';
const N=8,S=N*N,COLORS=['mint','amber','violet','blue','coral','rose'];
const SHAPES=[
 [[0,0]], [[0,0],[1,0]], [[0,0],[0,1]], [[0,0],[1,0],[2,0]], [[0,0],[0,1],[0,2]],
 [[0,0],[1,0],[0,1]], [[0,0],[1,0],[1,1]], [[0,0],[0,1],[1,1]], [[1,0],[0,1],[1,1]],
 [[0,0],[1,0],[0,1],[1,1]], [[0,0],[1,0],[2,0],[3,0]], [[0,0],[0,1],[0,2],[0,3]],
 [[0,0],[1,0],[2,0],[1,1]], [[0,0],[0,1],[0,2],[1,2]], [[0,0],[1,0],[2,0],[2,1]],
 [[0,0],[1,0],[1,1],[2,1]], [[1,0],[2,0],[0,1],[1,1]], [[0,0],[1,0],[0,1],[1,1],[2,1]]
];
const index=(x,y)=>y*N+x, width=shape=>Math.max(...shape.map(p=>p[0]))+1,height=shape=>Math.max(...shape.map(p=>p[1]))+1;
const mix=arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const coords=(shape,x,y)=>shape.every(([a,b])=>x+a>=0&&x+a<N&&y+b>=0&&y+b<N)?shape.map(([a,b])=>index(x+a,y+b)):null;
function fits(board,shape,x,y){const cells=coords(shape,x,y);return cells&&cells.every(i=>!board[i])?cells:null}
function place(board,shape,x,y,color,gem=false){
 const cells=fits(board,shape,x,y);if(!cells)return null;
 const painted=board.slice();cells.forEach((i,k)=>painted[i]={color,gem:gem&&k===0});
 const rows=[],cols=[],gone=new Set();
 for(let y=0;y<N;y++)if(Array.from({length:N},(_,x)=>painted[index(x,y)]).every(Boolean)){rows.push(y);for(let x=0;x<N;x++)gone.add(index(x,y))}
 for(let x=0;x<N;x++)if(Array.from({length:N},(_,y)=>painted[index(x,y)]).every(Boolean)){cols.push(x);for(let y=0;y<N;y++)gone.add(index(x,y))}
 const next=painted.slice();let gems=0;gone.forEach(i=>{if(painted[i]?.gem)gems++;next[i]=null});
 return {board:next,painted,cells,gone:[...gone],lines:rows.length+cols.length,gems};
}
function slots(board,shape){const out=[];for(let y=0;y<=N-height(shape);y++)for(let x=0;x<=N-width(shape);x++)if(fits(board,shape,x,y))out.push([x,y]);return out}
function findPlan(board,shapes,budget={left:1800}){
 if(!shapes.length)return true;if(--budget.left<0)return false;
 for(let k=0;k<shapes.length;k++){const shape=shapes[k],rest=shapes.filter((_,i)=>i!==k);
  const positions=slots(board,shape).map(([x,y])=>[x,y,place(board,shape,x,y,'mint')]).sort((a,b)=>b[2].lines-a[2].lines);
  for(const [x,y,p] of positions){if(findPlan(p.board,rest,budget))return true;if(budget.left<0)return false}
 }return false;
}
function startBoard(){
 const b=Array(S).fill(null);
 // A clear opportunity is visible at the beginning, with no forced answer positions.
 for(let x=0;x<5;x++)b[index(x,7)]={color:'violet',gem:false};
 for(let x=0;x<3;x++)b[index(x,6)]={color:'blue',gem:false};
 for(let x=6;x<8;x++)b[index(x,5)]={color:'coral',gem:false};
 return b;
}
function batchShapes(board,first=false){
 if(first)return [SHAPES[3],SHAPES[6],SHAPES[9]];
 const density=board.filter(Boolean).length/S;
 const pool=density>.68?SHAPES.slice(0,10):SHAPES.slice(1);
 for(let i=0;i<18;i++){const s=Array.from({length:3},()=>pool[Math.floor(Math.random()*pool.length)]);if(findPlan(board,s))return s}
 const options=SHAPES.filter(s=>slots(board,s).length);if(!options.length)return [];
 // A fair rescue tray, not a board reset. At least one move is possible.
 for(let i=0;i<12;i++){const s=[options[Math.floor(Math.random()*options.length)],SHAPES[0],SHAPES[0]];if(findPlan(board,s))return s}
 return [SHAPES[0],SHAPES[0],SHAPES[0]];
}
function mount(root,ctx){
 const words=ctx.words||[],esc=ctx.escape||((s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
 if(!words.length){root.textContent='ことばを読み込めませんでした。';return ()=>{}}
 root.classList.add('g4-block','kp-word-block-v2');
 const lessonKey='kp-word-block-best-v2:'+String(ctx.unit||'g4')+':'+String(ctx.station??ctx.lesson??0);
 let best=0;try{best=Number(localStorage.getItem(lessonKey))||0}catch(_){}
 let board, tray, score, lines, combo, peak, matched, target, selected, drag, dead=false,locked=false,gameover=false,done=false,turn=0,last=null,feedback='',timers=new Set(),token=0, serial=0;
 const btn=(cls,attr,i,html,label)=>'<button type="button" class="'+cls+'" '+attr+'="'+i+'" aria-label="'+esc(label)+'">'+html+'</button>';
 function later(fn,ms){const t=setTimeout(()=>{timers.delete(t);if(!dead)fn()},ms);timers.add(t);return t}
 function clearTimers(){for(const t of timers)clearTimeout(t);timers.clear()}
 function saveBest(){if(score<=best)return;best=score;try{localStorage.setItem(lessonKey,String(best))}catch(_){}}
 function chooseWords(n){
  let missing=mix(words.map((_,i)=>i).filter(i=>!matched.has(i))),all=mix(words.map((_,i)=>i));
  let picks=[];if(missing.length)picks.push(missing[0]);
  for(const i of [...missing.slice(1),...all])if(!picks.includes(i)&&picks.length<n)picks.push(i);
  while(picks.length<n)picks.push(all[picks.length%all.length]);
  return mix(picks)
 }
 function newTray(first=false){
  const shapes=batchShapes(board,first),ids=chooseWords(shapes.length),palette=mix(COLORS);
  tray=shapes.map((shape,k)=>({uid:++serial,slot:k,word:ids[k],shape,color:palette[k%palette.length],ref:shape[Math.floor(shape.length/2)]}));
 }
 function available(){return tray.filter(p=>slots(board,p.shape).length)}
 function setTarget(){
  const possible=available(),distinct=new Set(tray.map(p=>words[p.word].jp));
  if(!possible.length||tray.length<2||distinct.size<2){target=null;return}
  if(target!==null&&possible.some(p=>p.word===target))return;
  const missing=possible.filter(p=>!matched.has(p.word)),choices=missing.length?missing:possible;
  target=mix(choices)[0].word
 }
 function reset(){
  clearTimers();cleanDrag();ctx.stop?.();token++;board=startBoard();score=0;lines=0;combo=0;peak=0;matched=new Set();target=null;selected=null;locked=false;gameover=false;done=false;turn=0;last=null;feedback='好きな場所にピースを置こう！';newTray(true);setTarget();render()
 }
 function shapeMarkup(p){const w=width(p.shape),h=height(p.shape);return '<span class="wb-mini '+p.color+'" style="--w:'+w+';--h:'+h+'" aria-hidden="true">'+p.shape.map(([x,y])=>'<i style="--x:'+x+';--y:'+y+'"></i>').join('')+'</span>'}
 function cellMarkup(i,paint=board,clear=[],newly=[]){const cell=paint[i];let cl='wb-cell'+(cell?' filled '+cell.color:'')+(cell?.gem?' gem':'')+(clear.includes(i)?' vanish':'')+(newly.includes(i)?' placed':'');return btn(cl,'data-wb-cell',i,cell?.gem?'<span>✦</span>':'','マス '+(Math.floor(i/N)+1)+'-'+(i%N+1))}
 function render(paint=board,clear=[],newly=[],effect=null){
  const complete=matched.size===words.length, targetWord=target===null?null:words[target];
  root.dataset.wbScore=score;root.dataset.wbLines=lines;root.dataset.wbMatched=matched.size;root.dataset.wbCombo=combo;root.dataset.wbGameover=String(gameover);
  root.innerHTML=
   '<div class="wb-header"><span class="wb-best">♛ BEST <b>'+best.toLocaleString('ja-JP')+'</b></span><button type="button" class="wb-reset" data-wb-reset aria-label="やり直す">↻</button></div>'+
   '<div class="wb-score-panel"><div><small>SCORE</small><strong class="wb-score-number">'+score.toLocaleString('ja-JP')+'</strong></div><span class="wb-chain '+(combo>1?'hot':'')+'">COMBO <b>'+combo+'</b></span></div>'+
   '<div class="wb-study"><div class="wb-study-top"><span>ことばミッション</span><b>'+matched.size+' / '+words.length+'</b><div class="wb-progress" aria-hidden="true"><i style="width:'+100*matched.size/words.length+'%"></i></div>'+(complete?'<button class="wb-result-top" type="button" data-wb-finish>結果 ›</button>':'')+'</div>'+
   (targetWord?'<div class="wb-prompt"><span><small>この意味のピースでボーナス</small><strong>'+esc(targetWord.jp)+'</strong></span><button class="wb-listen" type="button" data-wb-listen="'+target+'" aria-label="ヒントの音声を聞く">▶</button></div>':'<div class="wb-prompt"><span><strong>'+(complete?'ことばクリア！':'列をそろえよう！')+'</strong><small>自由に置いてハイスコアを目指そう</small></span></div>')+'</div>'+
   '<div class="wb-field '+(effect?.lines?'pulse':'')+'" aria-label="ブロックパズル"><div class="wb-grid">'+paint.map((_,i)=>cellMarkup(i,paint,clear,newly)).join('')+'</div><div class="wb-pop'+(effect?' show':'')+'" aria-live="polite">'+(effect?'<div><small>'+esc(effect.label)+'</small><strong>+'+effect.points+'</strong>'+(effect.lines&&combo>1?'<b>COMBO '+combo+'</b>':'')+'</div>'+Array.from({length:22},(_,i)=>'<i style="--x:'+((i*39)%100)+'%;--dx:'+(-85+i*8)+'px;--r:'+((i*53)%360)+'deg;--d:'+(i%4*34)+'ms"></i>').join(''):'')+'</div></div>'+
   '<div class="wb-tray" aria-label="ブロックのピース">'+Array.from({length:3},(_,k)=>{const p=tray.find(x=>x.slot===k);if(!p)return '<div class="wb-empty-slot" aria-hidden="true">✓</div>';const w=words[p.word];return '<div class="wb-card"><button type="button" class="wb-piece '+p.color+(selected===p.uid?' picked':'')+'" data-wb-piece="'+p.uid+'" aria-pressed="'+String(selected===p.uid)+'" aria-label="'+esc(w.zh)+'のピース">'+shapeMarkup(p)+'<strong lang="zh-Hans">'+esc(w.zh)+'</strong><small class="arcade-pinyin">'+esc(w.py)+'</small></button><button class="wb-sound" type="button" data-wb-sound="'+p.word+'" aria-label="'+esc(w.zh)+'の音声">♪</button></div>'}).join('')+'</div>'+
   '<div class="wb-feedback" role="status">'+(last!==null?'<span><strong lang="zh-Hans">'+esc(words[last].zh)+'</strong> <small>'+esc(words[last].py)+'</small><br>'+esc(words[last].jp)+'</span><button class="wb-review" type="button" data-wb-sound="'+last+'" aria-label="もう一度聞く">▶</button>':'<span>'+esc(feedback)+'</span>')+'</div>'+
   '<div class="wb-foot"><span>指で置く・タップでもOK　縦横1列で消える</span>'+(complete?'<button type="button" data-wb-finish>学習結果 ›</button>':'')+'</div>'+
   (gameover?'<div class="wb-over" role="dialog" aria-label="ゲーム終了"><div><span>GAME OVER</span><h2>'+ (complete?'ことばクリア！':'ナイスチャレンジ！')+'</h2><strong>'+score.toLocaleString('ja-JP')+' pt</strong><p>'+lines+' ライン · 最大 '+peak+' コンボ<br>ことば '+matched.size+' / '+words.length+'</p><button type="button" data-wb-reset>もう一度あそぶ</button>'+(complete?'<button class="wb-end" type="button" data-wb-finish>学習結果を見る</button>':'')+'</div></div>':'');
  if(ctx.art){const f=root.querySelector('.wb-field');f.style.setProperty('--wb-art','url("'+String(ctx.art).replace(/["\\\n\r]/g,'')+'")')}
 }
 function updateSelected(){root.querySelectorAll('[data-wb-piece]').forEach(el=>{const yes=+el.dataset.wbPiece===selected;el.classList.toggle('picked',yes);el.setAttribute('aria-pressed',String(yes))})}
 function select(p){selected=p.uid;updateSelected()}
 function invalid(){ctx.fx?.(false);feedback='空いているマスに置こう';last=null;const f=root.querySelector('.wb-feedback');if(f)f.innerHTML='<span>'+esc(feedback)+'</span>';root.querySelector('.wb-field')?.classList.add('invalid');later(()=>root.querySelector('.wb-field')?.classList.remove('invalid'),220)}
 function tryMove(p,x,y){
  if(dead||locked||gameover||done||!tray.some(t=>t.uid===p.uid))return false;
  const isMatch=target!==null&&words[p.word].jp===words[target].jp;
  const result=place(board,p.shape,x,y,p.color,isMatch);if(!result){invalid();return false}
  locked=true;turn++;selected=null;last=p.word;const fresh=isMatch&&!matched.has(p.word);
  if(isMatch){matched.add(p.word);target=null}
  if(result.lines){combo++;peak=Math.max(peak,combo);lines+=result.lines}else combo=0;
  const points=p.shape.length*10+(fresh?100:isMatch?45:0)+result.lines*130+Math.max(0,result.lines-1)*110+Math.max(0,combo-1)*80+result.gems*70;
  score+=points;saveBest();tray=tray.filter(t=>t.uid!==p.uid);board=result.board;
  ctx.fx?.(true);Promise.resolve(ctx.play?.(p.word,{conceal:true})).catch(()=>{});
  // Keep the board live, regardless of recording duration. Only a short clear animation locks placement.
  const effect=result.lines?{lines:result.lines,points,label:result.lines>1?'MULTI CLEAR!':'LINE CLEAR!'}:isMatch?{lines:0,points,label:fresh?'ことばGET！':'BONUS!'}:null;
  render(result.painted,result.gone,result.cells,effect);
  later(()=>{
   if(done)return;
   if(!tray.length)newTray();
   if(!available().length){gameover=true;ctx.music?.setActive?.(false);saveBest()}else setTarget();
   locked=false;render();
  },result.lines?460:200);
  return true
 }
 function geometry(){const cells=[...root.querySelectorAll('[data-wb-cell]')];if(cells.length!==S)return null;const a=cells[0].getBoundingClientRect(),b=cells[1].getBoundingClientRect(),c=cells[N].getBoundingClientRect();return {cells,left:a.left+a.width/2,top:a.top+a.height/2,dx:b.left-a.left,dy:c.top-a.top,w:a.width,h:a.height}}
 function fitPoint(p,px,py){
  const g=geometry();if(!g)return null;const xx=(px-g.left)/g.dx-p.ref[0],yy=(py-g.top)/g.dy-p.ref[1];
  // The piece reference cell follows the finger; preview is exact and never snaps to an unrelated position.
  const x=Math.round(xx),y=Math.round(yy);const cells=fits(board,p.shape,x,y);return cells?{x,y,cells}:null
 }
 function clearPreview(){root.querySelectorAll('.wb-preview').forEach(e=>e.classList.remove('wb-preview'))}
 function cleanDrag(){if(drag){drag.ghost?.remove();try{drag.el.releasePointerCapture?.(drag.pointer)}catch(_){}drag=null}clearPreview()}
 function makeGhost(d,e){
  const g=geometry();if(!g)return;
  const ghost=document.createElement('div');ghost.className='wb-drag-ghost '+d.p.color;ghost.style.width=((width(d.p.shape)-1)*g.dx+g.w)+'px';ghost.style.height=((height(d.p.shape)-1)*g.dy+g.h)+'px';
  for(const [x,y] of d.p.shape){const i=document.createElement('i');i.style.cssText='left:'+(x*g.dx)+'px;top:'+(y*g.dy)+'px;width:'+g.w+'px;height:'+g.h+'px';ghost.append(i)}document.body.append(ghost);
  d.ghost=ghost;d.ox=d.p.ref[0]*g.dx+g.w/2;d.oy=d.p.ref[1]*g.dy+g.h/2;moveGhost(d,e)
 }
 function moveGhost(d,e){if(d.ghost)d.ghost.style.transform='translate3d('+(e.clientX-d.ox)+'px,'+(e.clientY-d.oy)+'px,0)';clearPreview();d.fit=fitPoint(d.p,e.clientX,e.clientY);if(d.fit)d.fit.cells.forEach(i=>root.querySelector('[data-wb-cell="'+i+'"]')?.classList.add('wb-preview'))}
 let suppressClick=0;
 function down(e){if(dead||locked||gameover||done||drag||!e.isPrimary||e.button!==0)return;const el=e.target.closest('[data-wb-piece]');if(!el)return;const p=tray.find(t=>t.uid===+el.dataset.wbPiece);if(!p)return;drag={p,el,pointer:e.pointerId,x:e.clientX,y:e.clientY,moved:false,ghost:null,fit:null};el.setPointerCapture?.(e.pointerId);select(p)}
 function move(e){if(!drag||drag.pointer!==e.pointerId)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;e.preventDefault();if(!drag.moved){drag.moved=true;makeGhost(drag,e)}else moveGhost(drag,e)}
 function up(e,cancel=false){if(!drag||drag.pointer!==e.pointerId)return;const d=drag;if(d.moved&&!cancel)moveGhost(d,e);cleanDrag();suppressClick=Date.now()+400;if(cancel||!d.moved)return;if(d.fit)tryMove(d.p,d.fit.x,d.fit.y);else invalid()}
 function pointerup(e){up(e)}function pointercancel(e){up(e,true)}
 function click(e){
  if(dead||done)return;
  if(e.target.closest('[data-wb-reset]')){ctx.music?.setActive?.(true);reset();return}
  if(e.target.closest('[data-wb-finish]')){if(matched.size===words.length){done=true;cleanDrag();clearTimers();ctx.stop?.();ctx.finish?.()}return}
  const sound=e.target.closest('[data-wb-sound]');if(sound){ctx.play?.(+sound.dataset.wbSound,{conceal:true});return}
  const listen=e.target.closest('[data-wb-listen]');if(listen){ctx.play?.(+listen.dataset.wbListen,{conceal:true});return}
  if(locked||gameover)return;const piece=e.target.closest('[data-wb-piece]');if(piece){const p=tray.find(t=>t.uid===+piece.dataset.wbPiece);if(p&&Date.now()>suppressClick)select(p);return}
  const cell=e.target.closest('[data-wb-cell]');if(cell&&selected!==null){const p=tray.find(t=>t.uid===selected);if(!p)return;const i=+cell.dataset.wbCell;tryMove(p,i%N-p.ref[0],Math.floor(i/N)-p.ref[1])}
 }
 root.addEventListener('pointerdown',down);root.addEventListener('pointermove',move);root.addEventListener('pointerup',pointerup);root.addEventListener('pointercancel',pointercancel);root.addEventListener('click',click);
 reset();
 return ()=>{dead=true;clearTimers();cleanDrag();root.removeEventListener('pointerdown',down);root.removeEventListener('pointermove',move);root.removeEventListener('pointerup',pointerup);root.removeEventListener('pointercancel',pointercancel);root.removeEventListener('click',click);root.classList.remove('g4-block','kp-word-block-v2')}
}
window.KP_G4_ARCADE_BLOCK=Object.freeze({mount,model:{N,SHAPES,startBoard,batchShapes,fits,place,slots,findPlan}});
})();
