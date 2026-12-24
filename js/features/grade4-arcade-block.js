/* A solvable, semantic line-clearing arcade puzzle. No graded-course state. */
(()=>{
'use strict';
const N=6, H=5, LETTERS=['A','B','C'], COLORS=['mint','amber','violet','blue','coral'];
const shapes=[[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]],[[0,0],[1,0],[0,1],[1,1]]];
const idx=(x,y)=>y*N+x, xy=i=>[i%N,Math.floor(i/N)];
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sizeOf=s=>[Math.max(...s.map(p=>p[0]))+1,Math.max(...s.map(p=>p[1]))+1];
function coords(shape,x,y){
 const cells=shape.map(([a,b])=>[a+x,b+y]);
 return cells.every(([a,b])=>a>=0&&a<N&&b>=0&&b<H)?cells.map(([a,b])=>idx(a,b)):null;
}
function generate(ids){
 // Construct the holes by reverse-placing distinct polyominoes into a two-row band.
 // A board is therefore never created without at least one complete solution.
 let top=1+Math.floor(Math.random()*2), picks=[], used=new Set(), board=Array(N*H).fill(null);
 const place=k=>{
   if(k===ids.length)return true;
   for(const shape of mix(shapes)){
     const [w,h]=sizeOf(shape);
     let pos=[]; for(let y=top;y<=top+2-h;y++)for(let x=0;x<=N-w;x++)pos.push([x,y]);
     for(const [x,y] of mix(pos)){
        const cells=coords(shape,x,y);
        if(cells.some(i=>used.has(i)))continue;
        cells.forEach(i=>used.add(i)); const ref=shape[Math.floor(Math.random()*shape.length)];
        picks.push({id:ids[k],label:LETTERS[k],shape,ref,x,y,anchor:idx(x+ref[0],y+ref[1]),color:COLORS[(ids[k]+k)%COLORS.length]});
        if(place(k+1))return true; picks.pop();cells.forEach(i=>used.delete(i));
     }
   }
   return false;
 };
 if(!place(0))throw new Error('Unsolvable initial band');
 for(let y=top;y<top+2;y++)for(let x=0;x<N;x++)if(!used.has(idx(x,y)))board[idx(x,y)]='stone';
 // A few decorative foundation cells outside the band provide an authentic board,
 // but never intersect required pieces or force a dead end.
 for(const y of [0,H-1])for(const x of mix([...Array(N).keys()]).slice(0,2))board[idx(x,y)]='stone';
 return {board,picks,band:[top,top+1],cleared:[]};
}
function valid(state,piece,x,y){
 const cells=coords(piece.shape,x,y);
 if(!cells||!cells.includes(piece.anchor)||cells.some(i=>state.board[i]))return null;
 if(state.picks.some(p=>p.id!==piece.id&&cells.includes(p.anchor)))return null;
 return cells;
}
function apply(state,piece,x,y){
 const cells=valid(state,piece,x,y);if(!cells)return null;
 const painted=state.board.slice();cells.forEach(i=>painted[i]=piece.color);
 const rows=[], cols=[], gone=new Set();
 for(let y=0;y<H;y++)if(Array.from({length:N},(_,x)=>painted[idx(x,y)]).every(Boolean)){rows.push(y);for(let x=0;x<N;x++)gone.add(idx(x,y))}
 for(let x=0;x<N;x++)if(Array.from({length:H},(_,y)=>painted[idx(x,y)]).every(Boolean)){cols.push(x);for(let y=0;y<H;y++)gone.add(idx(x,y))}
 const board=painted.slice();gone.forEach(i=>board[i]=null);
 return {board,picks:state.picks.filter(p=>p.id!==piece.id),band:state.band,cleared:[...new Set([...state.cleared,...rows])],painted,gone:[...gone],lines:rows.length+cols.length,cells};
}
function completable(state){
 if(!state.picks.length)return state.band.every(y=>state.cleared.includes(y));
 // Try every geometrically legal order/position of remaining pieces (at most 3).
 for(const piece of state.picks){
  for(let y=0;y<H;y++)for(let x=0;x<N;x++){
   const a=apply(state,piece,x,y);
   if(a&&completable(a))return true;
  }
 }
 return false;
}
function splitWave(ids){const out=[];let rest=[...ids];while(rest.length){let count=rest.length===4?2:Math.min(3,rest.length);out.push(rest.splice(0,count))}return out}
function mount(root,ctx){
 const esc=ctx.escape||((s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))),
 words=ctx.words||[], shuffle=ctx.shuffle||mix;
 let wave=0, waves=splitWave(shuffle(words.map((_,i)=>i))),state=generate(waves[0]),score=0,clearedWords=0,combo=0,selected=null,locked=false,dead=false,drag=null,timers=[],noteText='意味に合う場所へピースを置こう。',noteKind='';
 // The board and tray are real DOM geometry; pointer capture tracks the finger through scroll.
 root.classList.add('g4-block');
 function later(fn,ms){let id=setTimeout(()=>{timers=timers.filter(t=>t!==id);if(!dead)fn()},ms);timers.push(id);return id}
 function makeMini(p,extra=''){
  const [w,h]=sizeOf(p.shape);
  return '<span class="gb-mini '+p.color+' '+extra+'" style="--w:'+w+';--h:'+h+'" aria-hidden="true">'+p.shape.map(([x,y])=>'<i style="--x:'+x+';--y:'+y+'">'+(x===p.ref[0]&&y===p.ref[1]?'<b></b>':'')+'</i>').join('')+'</span>'
 }
 const safecol=c=>COLORS.includes(c)||c==='stone'?c:'stone';
 function cellMarkup(i,board=state.board,clear=[],newly=[]){
  const p=state.picks.find(p=>p.anchor===i);
  let cl='gb-cell'+(board[i]?' filled '+safecol(board[i]):'')+(p?' anchor':'')+(clear.includes(i)?' vanish':'')+(newly.includes(i)?' placed':'');
  const [x,y]=xy(i);const t=p&&!board[i]?p.label:'';
  return '<button type="button" class="'+cl+'" data-gb-cell="'+i+'" aria-label="'+(t?'場所 '+t:'マス '+(y+1)+'-'+(x+1))+'">'+(t?'<span>'+t+'</span>':'')+'</button>'
 }
 function render(board=state.board,clear=[],newly=[]){
   root.innerHTML='<div class="gb-top"><div class="gb-score"><small>スコア</small><strong>'+score+'</strong></div><div class="gb-count"><small>ことば</small><strong>'+clearedWords+' / '+words.length+'</strong></div><div class="gb-combo '+(combo>=2?'hot':'')+'"><small>コンボ</small><strong>×'+combo+'</strong></div></div>'+
   '<div class="gb-instruction"><b>意味に合う場所に落として、列を消そう！</b><span>ピースの小さなマークが A・B・C に重なるように。</span></div>'+
   '<div class="gb-clues">'+state.picks.map(p=>'<div class="gb-clue"><b>'+p.label+'</b><span>'+esc(words[p.id].jp)+'</span></div>').join('')+'</div>'+
   '<div class="gb-field" aria-label="ブロックパズル"><div class="gb-grid">'+board.map((_,i)=>cellMarkup(i,board,clear,newly)).join('')+'</div><div class="gb-celebrate" aria-live="polite"></div></div>'+
   '<div class="gb-tray" aria-label="ことばのピース">'+state.picks.map(p=>'<div class="gb-card-wrap"><button type="button" class="gb-piece '+p.color+(selected===p.id?' picked':'')+'" data-gb-piece="'+p.id+'" aria-pressed="'+(selected===p.id)+'">'+makeMini(p)+'<strong lang="zh-Hans" data-arcade-word="'+p.id+'">'+esc(words[p.id].zh)+'</strong><small class="arcade-pinyin">'+esc(words[p.id].py)+'</small></button><button class="gb-sound" type="button" data-gb-sound="'+p.id+'" aria-label="'+esc(words[p.id].zh)+'の音声">♪</button></div>').join('')+'</div>'+
   '<div class="gb-note '+noteKind+'" role="status">'+esc(noteText)+'</div>';
   const field=root.querySelector('.gb-field');if(ctx.art){field.style.backgroundImage='linear-gradient(130deg,#0d473ae8,#174a50e8),url("'+String(ctx.art).replace(/["\\\n\r]/g,'')+'")'}
 }
 function setNote(t,kind=''){noteText=t;noteKind=kind;const el=root.querySelector('.gb-note');if(el){el.textContent=t;el.className='gb-note '+kind}}
 function geometry(){const cells=[...root.querySelectorAll('[data-gb-cell]')];if(cells.length!==N*H)return null;const a=cells[0].getBoundingClientRect(),b=cells[1].getBoundingClientRect(),c=cells[N].getBoundingClientRect();return {cells,ax:a.left+a.width/2,ay:a.top+a.height/2,dx:b.left-a.left,dy:c.top-a.top,w:a.width,h:a.height}}
 function fitByPoint(piece,x,y){
   const g=geometry();if(!g)return null;
   const cx=(x-g.ax)/g.dx,cy=(y-g.ay)/g.dy;
   // The marked mini-cell sits precisely at the fingertip; find a legal fit
   // only if genuinely near the Japanese clue, not on the wrong side of board.
   if(cx<-.7||cx>N-.3||cy<-.7||cy>H-.3)return null;
   let choices=[];
   for(let row=0;row<H;row++)for(let col=0;col<N;col++){
     const a=apply(state,piece,col,row);if(!a)continue;
     const distance=Math.hypot(cx-col-piece.ref[0],cy-row-piece.ref[1]);
     if(distance<=.93)choices.push({x:col,y:row,a,distance})
   }
   choices.sort((a,b)=>a.distance-b.distance);
   return choices.find(c=>completable(c.a))||null
 }
 function chooseCell(piece,i){
   const g=geometry();if(!g)return;
   const r=g.cells[i].getBoundingClientRect();
   return fitByPoint(piece,r.left+r.width/2,r.top+r.height/2)
 }
 function success(piece,fit){
   if(locked||dead||!fit)return;
   let n=fit.a;locked=true;ctx.fx?.(true);
   clearedWords++;combo++;score+=100+Math.max(0,combo-1)*20+n.lines*180;
   selected=null;
   setNote(n.lines?n.lines+'列クリア！　＋'+(180*n.lines)+' pt':'ナイス！　'+words[piece.id].zh,'good');
   render(n.painted,n.gone,n.cells);const audio=Promise.resolve(ctx.play?.(piece.id)).catch(()=>{});
   if(n.lines){const pop=root.querySelector('.gb-celebrate');pop.textContent=n.lines>1?'ダブルクリア！':'ラインクリア！';pop.classList.add('show');for(let i=0;i<18;i++){const e=document.createElement('i');e.style.cssText='--x:'+((i*37)%100)+'%;--dx:'+(-60+i*7)+'px;--r:'+((i*53)%360)+'deg;--d:'+(i%4*45)+'ms';pop.appendChild(e)}}
   later(async()=>{
      await audio;if(dead)return;state=n;
      if(!state.picks.length){
         if(wave+1===waves.length){ctx.finish?.();return;}
         wave++;state=generate(waves[wave]);noteText='次のブロックがきたよ！';noteKind='good';
      }else{noteText='残りのピースを置こう。';noteKind=''}
      locked=false;render();if(state.picks.length)ctx.cue?.(state.picks[0].id)
   },n.lines?1000:620)
 }
 function fail(){ctx.fx?.(false);combo=0;let cc=root.querySelector('.gb-combo');if(cc){cc.classList.remove('hot');cc.querySelector('strong').textContent='×0'}setNote('意味と形が合う場所に置こう。','bad')}
 function clearPreview(){root.querySelectorAll('.gb-fit').forEach(el=>el.classList.remove('gb-fit'))}
 function select(id){selected=id;root.querySelectorAll('[data-gb-piece]').forEach(el=>{const on=+el.dataset.gbPiece===id;el.classList.toggle('picked',on);el.setAttribute('aria-pressed',String(on))})}
 function cleanupDrag(){if(!drag)return;drag.ghost?.remove();drag=null;clearPreview()}
 function createGhost(d,p,e){
   const g=geometry();if(!g)return;
   const ghost=document.createElement('div');ghost.className='gb-drag-ghost '+p.color;ghost.style.setProperty('--cell',g.w+'px');ghost.style.setProperty('--half',g.w/2+'px');
   const [w,h]=sizeOf(p.shape);ghost.style.width=((w-1)*g.dx+g.w)+'px';ghost.style.height=((h-1)*g.dy+g.h)+'px';
   for(const [x,y] of p.shape){const el=document.createElement('i');el.style.cssText='left:'+(x*g.dx)+'px;top:'+(y*g.dy)+'px;width:'+g.w+'px;height:'+g.h+'px';if(x===p.ref[0]&&y===p.ref[1])el.classList.add('mark');ghost.appendChild(el)}
   document.body.appendChild(ghost);d.ghost=ghost;d.offsetX=p.ref[0]*g.dx+g.w/2;d.offsetY=p.ref[1]*g.dy+g.h/2;
   moveGhost(d,e)
 }
 function moveGhost(d,e){if(d.ghost)d.ghost.style.transform='translate3d('+(e.clientX-d.offsetX)+'px,'+(e.clientY-d.offsetY)+'px,0)';clearPreview();d.fit=fitByPoint(d.p,e.clientX,e.clientY);if(d.fit)d.fit.a.cells.forEach(i=>root.querySelector('[data-gb-cell="'+i+'"]')?.classList.add('gb-fit'))}
 function down(e){
   if(locked||dead||drag||!e.isPrimary||e.button!==0)return;
   const b=e.target.closest('[data-gb-piece]');if(!b)return;
   const p=state.picks.find(p=>p.id===+b.dataset.gbPiece);if(!p)return;
   drag={p,el:b,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,ghost:null,fit:null};
   b.setPointerCapture?.(e.pointerId);select(p.id);
 }
 function move(e){
   if(!drag||drag.id!==e.pointerId)return;
   if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
   e.preventDefault();if(!drag.moved){drag.moved=true;createGhost(drag,drag.p,e)}else moveGhost(drag,e)
 }
 let suppressClick=0;
 function up(e,cancel=false){
   if(!drag||drag.id!==e.pointerId)return;
   const d=drag; if(d.moved&&!cancel)moveGhost(d,e);cleanupDrag();
   if(cancel)return;if(!d.moved){suppressClick=Date.now()+400;return}
   suppressClick=Date.now()+400;
   if(d.fit)success(d.p,d.fit);else fail()
 }
 function pointerup(e){up(e,false)}
 function pointercancel(e){up(e,true)}
 function click(e){
   if(dead||locked)return;const s=e.target.closest('[data-gb-sound]');if(s){ctx.play?.(+s.dataset.gbSound,{conceal:true});return}
   const b=e.target.closest('[data-gb-piece]');if(b){if(Date.now()>suppressClick)select(+b.dataset.gbPiece);return}
   const c=e.target.closest('[data-gb-cell]');if(c&&selected!==null){const p=state.picks.find(p=>p.id===selected);if(!p)return;let fit=chooseCell(p,+c.dataset.gbCell);if(fit)success(p,fit);else fail()}
 }
 root.addEventListener('pointerdown',down);root.addEventListener('pointermove',move);root.addEventListener('pointerup',pointerup);root.addEventListener('pointercancel',pointercancel);root.addEventListener('click',click);
 render();
 return ()=>{dead=true;timers.forEach(clearTimeout);cleanupDrag();root.removeEventListener('pointerdown',down);root.removeEventListener('pointermove',move);root.removeEventListener('pointerup',pointerup);root.removeEventListener('pointercancel',pointercancel);root.removeEventListener('click',click);root.classList.remove('g4-block')};
}
window.KP_G4_ARCADE_BLOCK=Object.freeze({mount,model:{generate,apply,valid,completable,splitWave}});
})();
