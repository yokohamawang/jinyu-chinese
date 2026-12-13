import {W,H,levels,empty,fit,aim,place,lift,rows} from './engine.mjs?v=board7';
if(window.parent!==window)document.querySelector('.brand').hidden=true;
const $=id=>document.getElementById(id), board=$('board'), tray=$('tray'), status=$('status');
const audio=window.KPArcadeAudio?.create(document.querySelector('.shell'),{theme:'winter'});
const moveAudio=id=>{if(audio?.button)$(id)?.append(audio.button);};
moveAudio('intro-audio');
window.addEventListener('pagehide',event=>{if(!event.persisted)audio?.close();});
const colors=['a','b','c','d','e','f','g'], orders=[[4,0,2,3,1],[2,4,0,3,1],[4,3,6,5,1,0,2]];
let i=0, l, state, past, selected=null, drag=null, preview=[];
const cellButtons=[], pieceButtons=[];
$('help-content').append(document.querySelector('.rules').cloneNode(true));
function tile(x){const b=document.createElement('span');b.className='mini';b.textContent=x.char;b.style.gridArea=(x.y+1)+' / '+(x.x+1);return b;}
function previewClear(){for(const b of preview){b.classList.remove('drop-ok','drop-no');delete b.dataset.ghost;} preview=[];}
let returning, returnTimer;
function clearReturn(){
 if(!returning)return;
 clearTimeout(returnTimer);returning.sprite.remove();
 returning.sources.forEach(b=>b.classList.remove('drag-source'));
 returning=null;
}
function clearDrag(returnHome=false){
 previewClear();
 tray.classList.remove('return-target');
 if(!drag)return;
 const d=drag;drag=null;
 cancelAnimationFrame(d.frame);
 d.button.classList.remove('dragging');
 if(d.button.hasPointerCapture(d.id))d.button.releasePointerCapture(d.id);
 if(returnHome&&d.sprite&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   clearReturn();returning=d;
   d.sprite.classList.add('returning');
   d.sprite.style.transform=translate(d.homeX,d.homeY);
   returnTimer=setTimeout(clearReturn,150);
 }else{
   d.sprite?.remove();
   d.sources?.forEach(b=>b.classList.remove('drag-source'));
 }
}
function setup(index){
 clearDrag();clearReturn();i=index;l=levels[i];state=empty();past=[];selected=null;
 $('intro').hidden=true;$('result').hidden=true;$('play').hidden=false;moveAudio('round-audio');
 $('stage').textContent='ステージ '+(i+1)+' / '+levels.length;
 $('level-title').textContent=l.title;
 $('clues').replaceChildren(...l.clues.map((s,n)=>{
   const e=document.createElement('div');e.innerHTML='<b></b><span></span><strong aria-hidden="true"></strong>';e.firstChild.textContent=n+1;e.children[1].textContent=s;return e;
 }));
 board.replaceChildren();tray.replaceChildren();cellButtons.length=0;pieceButtons.length=0;
 l.board.forEach((v,n)=>{
   const b=document.createElement('button');b.type='button';b.className='cell';
   b.dataset.cell=n;
   b.addEventListener('click',()=>{
     if(state.cells[n]){select(state.cells[n].p);return;}
     if(selected==null)return;
     const lead=l.templates[selected].shape[0];
     const {r,c}=aim(l,state,selected,Math.floor(n/W),n%W,lead);
     drop(selected,r,c);
   });
   bindDrag(b,()=>{
     const p=state.cells[n]?.p;if(p==null)return null;
     const part=state.cells.map((v,k)=>v?.p===p?k:-1).filter(k=>k>=0);
     return {p,grab:{y:Math.floor(n/W)-Math.min(...part.map(k=>Math.floor(k/W))),x:n%W-Math.min(...part.map(k=>k%W))}};
   });
   board.append(b);cellButtons.push(b);
 });
 for(const p of orders[i]){
   const b=document.createElement('button'), pieces=l.templates[p].shape;
   b.type='button';b.className='piece '+colors[p];b.dataset.p=p;
   b.setAttribute('aria-label',(pieces.map(v=>v.char).filter(Boolean).join('・')||'空白')+' のブロック');
   const icon=document.createElement('span');icon.className='shape';icon.style.setProperty('--cols',1+Math.max(...pieces.map(v=>v.x)));icon.style.setProperty('--rows',1+Math.max(...pieces.map(v=>v.y)));
   icon.append(...pieces.map(tile));b.append(icon);
   b.addEventListener('click',()=>{if(state.used.has(p))putBack(p);else select(p);});
   bindDrag(b,e=>{
     if(state.used.has(p))return null;
     const raw=e.target.closest('.mini'), k=raw?[...icon.children].indexOf(raw):-1;
     return {p,grab:pieces[Math.max(0,k)]};
   });
   tray.append(b);pieceButtons[p]=b;
 }
 status.textContent='';paint();
 window.scrollTo(0,0);
}
function select(p){
 selected=selected===p?null:p;status.textContent='';paintSelection();
}
function bindDrag(b,getPiece){
 b.addEventListener('pointerdown',e=>{
   if(drag||b.disabled||!e.isPrimary||e.button!==0)return;
   const piece=getPiece(e);if(!piece)return;
   clearReturn();
   const source=e.target.closest('.mini')||(b.classList.contains('piece')?b.querySelector('.mini'):b);
   const rect=source.getBoundingClientRect();
   drag={...piece,id:e.pointerId,button:b,x:e.clientX,y:e.clientY,moving:false,rect,frame:0,key:null};
   b.setPointerCapture(e.pointerId);
 });
 b.addEventListener('pointermove',e=>{
   if(drag?.button!==b||drag.id!==e.pointerId)return;
   const d=drag;
   if(!d.moving&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<4)return;
   if(!d.moving){
     d.moving=true;selected=d.p;b.classList.add('dragging');paintSelection();
     beginSprite(d);
   }
   d.cursorX=e.clientX;d.cursorY=e.clientY;
   if(!d.frame)d.frame=requestAnimationFrame(()=>{
     d.frame=0;if(drag!==d)return;
     drawDrag(d);
   });
 });
 b.addEventListener('pointerup',e=>{
   if(drag?.button!==b||drag.id!==e.pointerId)return;
   if(!drag.moving){clearDrag();return;}
   const p=drag.p,a=anchor(e.clientX,e.clientY);
   const valid=a?.tray?state.used.has(p):Boolean(a&&fit(l,state,p,a.r,a.c));
   clearDrag(!valid);
   const suppress=ev=>ev.stopImmediatePropagation();
   b.addEventListener('click',suppress,true);
   setTimeout(()=>b.removeEventListener('click',suppress,true),0);
   if(a?.tray)putBack(p);else if(a)drop(p,a.r,a.c);
 });
 b.addEventListener('pointercancel',e=>{if(drag?.button===b&&drag.id===e.pointerId)clearDrag(true);});
 b.addEventListener('lostpointercapture',e=>{if(drag?.button===b&&drag.id===e.pointerId)clearDrag(true);});
 b.addEventListener('contextmenu',e=>{if(b.classList.contains('piece')||b.classList.contains('filled'))e.preventDefault();});
}
function translate(x,y){return 'translate3d('+x+'px,'+y+'px,0)';}
function beginSprite(d){
   const first=cellButtons[0].getBoundingClientRect();
   const stepX=cellButtons[1].getBoundingClientRect().left-first.left;
   const stepY=cellButtons[W].getBoundingClientRect().top-first.top;
   d.geometry={x:first.left,y:first.top,stepX,stepY,w:first.width,h:first.height,tray:tray.getBoundingClientRect(),scrollX:window.scrollX,scrollY:window.scrollY};
   const onBoard=state.used.has(d.p);
   const w=onBoard?first.width:d.rect.width,h=onBoard?first.height:d.rect.height;
   const dx=onBoard?stepX:w+2,dy=onBoard?stepY:h+2;
   const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
   d.offsetX=d.grab.x*dx+clamp(d.x-d.rect.left,0,w);
   d.offsetY=d.grab.y*dy+clamp(d.y-d.rect.top,0,h);
   d.homeX=d.rect.left-d.grab.x*dx;d.homeY=d.rect.top-d.grab.y*dy;
   d.sources=onBoard?cellButtons.filter((_,n)=>state.cells[n]?.p===d.p):[d.button];
   d.sources.forEach(b=>b.classList.add('drag-source'));
   const sprite=d.sprite=document.createElement('div');
   sprite.className='drag-sprite '+colors[d.p];
   sprite.setAttribute('aria-hidden','true');
   for(const v of l.templates[d.p].shape){
     const tile=document.createElement('span');
     tile.textContent=v.char;
     Object.assign(tile.style,{left:(v.x*dx)+'px',top:(v.y*dy)+'px',width:w+'px',height:h+'px',fontSize:Math.max(16,Math.min(31,w*.67))+'px'});
     sprite.append(tile);
   }
   sprite.style.transform=translate(d.x-d.offsetX,d.y-d.offsetY);
   document.body.append(sprite);
}
function anchor(x,y){
 const {geometry:g,grab,p}=drag;
 const vx=x+window.scrollX-g.scrollX,vy=y+window.scrollY-g.scrollY;
 if(vx>=g.tray.left&&vx<g.tray.right&&vy>=g.tray.top&&vy<g.tray.bottom)return {tray:true};
 const ix=(vx-g.x+(g.stepX-g.w)/2)/g.stepX,iy=(vy-g.y+(g.stepY-g.h)/2)/g.stepY;
 if(ix<0||ix>=W||iy<0||iy>=H)return null;
 return aim(l,state,p,Math.floor(iy),Math.floor(ix),grab);
}
function drawDrag(d){
 const a=anchor(d.cursorX,d.cursorY);
 d.sprite.style.transform=translate(d.cursorX-d.offsetX,d.cursorY-d.offsetY);
 const key=!a?'outside':a.tray?'tray':a.r+':'+a.c+':'+Boolean(a.snapped);
 if(d.key===key)return;
 d.key=key;
 previewClear();
 tray.classList.toggle('return-target',Boolean(a?.tray&&state.used.has(d.p)));
 if(!a||a.tray)return;
 const valid=fit(l,state,d.p,a.r,a.c);
 for(const v of l.templates[d.p].shape){
   const r=a.r+v.y,c=a.c+v.x;if(r<0||c<0||r>=H||c>=W)continue;
   const target=cellButtons[r*W+c];
   // Do not mark a slot occupied by a different piece as available.
   target.classList.add(valid?'drop-ok':'drop-no');
   if(valid&&a.snapped&&v.char)target.dataset.ghost=v.char;
   preview.push(target);
 }
}
function paintSelection(){
 for(const [n,b] of cellButtons.entries()){
   const pressed=selected!=null&&state.cells[n]?.p===selected;
   b.classList.toggle('selected',pressed);
   if(state.cells[n])b.setAttribute('aria-pressed',String(pressed));else b.removeAttribute('aria-pressed');
 }
 for(const b of pieceButtons){
   const p=Number(b.dataset.p),used=state.used.has(p),pressed=selected===p;
   b.classList.toggle('is-used',used);
   b.disabled=used&&!pressed;
   b.setAttribute('aria-pressed',String(pressed));
   const name=l.templates[p].shape.map(v=>v.char).filter(Boolean).join('・')||'空白';
   b.setAttribute('aria-label',name+(used?' のブロックを戻す':' のブロック'));
 }
}
function paint(){
 for(const [n,b] of cellButtons.entries()){
   const v=l.board[n],placed=state.cells[n],gold=!['#','-','.'].includes(v);
   b.className='cell '+(v==='-'?'off':v==='#'?'stone':gold?'gold':'open')+(placed?' filled '+colors[placed.p]:'');
   b.textContent=placed?.char||(gold?'·':'');
   b.disabled=v==='-'||v==='#';
   b.setAttribute('aria-label',(Math.floor(n/W)+1)+'行 '+(n%W+1)+'列 '+((placed?(placed.char||'空白ブロック')+'、移動できます':null)||(gold?'漢字':v==='.'?'すき間':'置かなくていい')));
 }
 const rs=rows(l,state);[...$('clues').children].forEach((el,k)=>{el.lastChild.textContent=rs[k].correct?'✓':'';if(rs[k].correct)for(let x=0;x<W;x++)cellButtons[(l.at+k)*W+x].classList.add('row-done');});
 $('undo').disabled=!past.length;paintSelection();
}
function putBack(p){
 const proposed=lift(state,p);if(proposed===state)return;
 past.push(state);state=proposed;selected=null;status.textContent='';paint();
}
function drop(p,r,c){
 if(p==null)return;
 const proposed=place(l,state,p,r,c);if(!proposed){status.textContent='ここには置けません';return;}
 if(proposed===state){selected=null;status.textContent='';paintSelection();return;}
 past.push(state);state=proposed;selected=null;status.textContent='';paint();
 const ss=rows(l,state),cleared=ss.every(x=>x.correct),last=i===levels.length-1;
 if(cleared&&last)audio?.finish();
 else{audio?.effect(cleared?'crystal':'step');if(cleared)audio?.listen(true);}
 if(cleared){
   moveAudio('result-audio');
   $('play').hidden=true;$('result').hidden=false;
   $('result-stage').textContent='ステージ '+(i+1)+' / '+levels.length;
   $('result-title').textContent=i===levels.length-1?'全ステージクリア！':'ステージクリア！';
   $('result-words').replaceChildren(...l.lines.map(line=>{
     const p=document.createElement('p');p.textContent=line.replace(/[.#]/g,'');return p;
   }));
   $('next').textContent=i===levels.length-1?'もう一度':'次のステージ';$('next').focus({preventScroll:true});
 } else if(ss.some(x=>x.full&&!x.correct))status.textContent='ことばの順番を見直そう';
}
$('undo').onclick=()=>{if(past.length){state=past.pop();selected=null;status.textContent='';paint();}};
$('reset').onclick=()=>setup(i);
$('hint').onclick=()=>{const ix=rows(l,state).findIndex(x=>!x.correct);if(ix>=0)status.textContent=(ix+1)+'番：'+l.lines[ix].replace(/[.#]/g,'');};
$('rules').onclick=()=>$('help').showModal();
$('start').onclick=()=>{setup(0);audio?.start();};
$('next').onclick=()=>{setup((i+1)%levels.length);audio?.start();};
