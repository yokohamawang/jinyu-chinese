/* Original KoePanda photo jigsaw. No study-record or score mutations. */
(()=>{
'use strict';
let serial=0;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Each seam is shared by its adjacent pieces, with genuine dovetail curves.
function seam(x1,y1,x2,y2,sign){
  if(!sign)return 'L'+x2+' '+y2;
  const dx=x2-x1,dy=y2-y1,nx=dy/100,ny=-dx/100;
  const xy=(t,b=0)=>[(x1+dx*t+nx*b*sign).toFixed(2),(y1+dy*t+ny*b*sign).toFixed(2)].join(' ');
  return 'L'+xy(.35)+' C'+xy(.41)+' '+xy(.39,13)+' '+xy(.5,13)+' C'+xy(.61,13)+' '+xy(.59)+' '+xy(.65)+' L'+x2+' '+y2;
}
function pathFor(r,c,rows){
  const x=c*100,y=r*100,h=(a,b)=>(a+b)%2?1:-1,v=(a,b)=>(a+b)%2?1:-1;
  return 'M'+x+' '+y+
    seam(x,y,x+100,y,r? -h(r-1,c):0)+
    seam(x+100,y,x+100,y+100,c===0?v(r,c):0)+
    seam(x+100,y+100,x,y+100,r<rows-1?h(r,c):0)+
    seam(x,y+100,x,y,c===1?-v(r,0):0)+'Z';
}
function groupsFor(n){
  if(n<=6)return [Array.from({length:n},(_,i)=>i)];
  const k=Math.ceil(n/4),size=Math.ceil(n/k),a=[];
  for(let i=0;i<n;i+=size)a.push(Array.from({length:Math.min(size,n-i)},(_,j)=>i+j));
  return a;
}
function mount(root,ctx){
  const words=ctx.words||[],uid='kpj'+(++serial),shuf=a=>ctx.shuffle?ctx.shuffle(a.slice()):a.slice().sort(()=>Math.random()-.5);
  const groups=groupsFor(words.length);
  let page=0,placed=0,total=0,combo=0,selected=null,board=[],done=new Set(),drag=null,suppressUntil=0,locked=false,dead=false,geometry=null;
  let timeout=null,feedbackTimer=null;
  const pending=new Set();
  const escape=ctx.escape||esc;
  const later=(fn,ms)=>{const id=setTimeout(()=>{pending.delete(id);if(!dead&&root.isConnected)fn()},ms);pending.add(id);return id};
  const stopAll=()=>{pending.forEach(clearTimeout);pending.clear();};
  const $=s=>root.querySelector(s);
  const play=(i,conceal=false)=>{try{return ctx.play?.(i,{conceal})}catch(_){return undefined}};
  const fx=ok=>{try{ctx.fx?.(ok)}catch(_){}};
  const art=ctx.art||'./games/exam-support/grade4-first/class.webp';
  const playIcon='<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4 2.5L13 8 4 13.5Z" fill="currentColor"/></svg>';
  root.classList.add('g4-jigsaw');
  root.innerHTML='<section class="jig-game" aria-label="ことばフォトパズル">'+
    '<div class="jig-hud"><div class="jig-photo-count"><i aria-hidden="true">▧</i><b class="jig-round"></b></div><div class="jig-progress"><div class="jig-progress-label">ピース <b class="jig-count">0 / '+words.length+'</b></div><div class="jig-meter"><i></i></div></div><div class="jig-combo" aria-live="polite">✦ <b>0</b></div></div>'+
    '<div class="jig-guide">ことばを意味の合う場所へドラッグ。<span>▶ いつでも音を聞けるよ</span></div>'+
    '<div class="jig-board-shell"><div class="jig-board"></div><div class="jig-photo-flash" aria-hidden="true"><span>写真完成！</span></div><div class="jig-effects" aria-hidden="true"></div></div>'+
    '<div class="jig-tray-title"><span>ことばのピース</span><small>中国語を見て選ぼう</small></div><div class="jig-tray"></div>'+
    '<p class="jig-status" aria-live="polite">ピースをつかんで移動しよう！</p></section>';
  const boardEl=$('.jig-board'),tray=$('.jig-tray'),status=$('.jig-status'),shell=$('.jig-board-shell');
  const artwork=(x,y,w,h,clip)=>'<image href="'+esc(art)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid slice" '+(clip?'clip-path="url(#'+clip+')"':'')+'/>';
  function updateProgress(){
    $('.jig-count').textContent=total+' / '+words.length;
    $('.jig-round').textContent='写真 '+(page+1)+'/'+groups.length;
    $('.jig-combo b').textContent=combo;
    $('.jig-combo').classList.toggle('hot',combo>=2);
    $('.jig-meter i').style.width=(words.length?total/words.length*100:0)+'%';
  }
  function hint(text,type=''){
    if(feedbackTimer)clearTimeout(feedbackTimer);
    status.textContent=text;status.className='jig-status '+type;
    if(type)feedbackTimer=later(()=>{status.className='jig-status';status.textContent='ピースをつかんで移動しよう！'},1200);
  }
  function stage(){
    if(dead)return;
    placed=0;done=new Set();selected=null;locked=false;
    root.classList.remove('jig-cleared');
    $('.jig-photo-flash').classList.remove('show');
    $('.jig-effects').textContent='';
    status.className='jig-status';status.textContent='意味をヒントに、写真を完成させよう。';
    const ids=shuf(groups[page]||[]),rows=Math.max(2,Math.ceil(ids.length/2)),num=rows*2;
    board=Array(num).fill(null);
    const positions=shuf(Array.from({length:num},(_,i)=>i));
    ids.forEach((id,i)=>board[positions[i]]=id);
    const paths=board.map((_,i)=>pathFor(Math.floor(i/2),i%2,rows));
    const viewH=rows*100,zoom=page?1.2:1,cropX=-(200*(zoom-1))/2,cropY=-(viewH*(zoom-1))/2;
    geometry={rows,paths,viewH,zoom,cropX,cropY};
    let svg='<svg class="jig-art" viewBox="0 0 200 '+viewH+'" preserveAspectRatio="none" aria-hidden="true"><defs>';
    paths.forEach((p,i)=>svg+='<clipPath id="'+uid+'c'+i+'"><path d="'+p+'"/></clipPath>');
    svg+='</defs><rect width="200" height="'+viewH+'" fill="#123b51"/>';
    svg+='<g opacity=".19">'+artwork(cropX,cropY,200*zoom,viewH*zoom)+'</g>';
    // The cut contours physically interlock; a successfully placed chunk exposes
    // its original contiguous fragment (not unrelated icons or stock imagery).
    paths.forEach((p,i)=>svg+='<g class="jig-fragment'+(board[i]===null?' fixed':'')+'" data-fragment="'+i+'">'+artwork(cropX,cropY,200*zoom,viewH*zoom,uid+'c'+i)+'<path class="jig-fragment-rim" d="'+p+'" fill="none" stroke="#fff3b2" stroke-width="1.4"/></g>');
    paths.forEach((p,i)=>{if(board[i]!==null)svg+='<path d="'+p+'" class="jig-unfilled-path" data-mask="'+i+'" fill="#173b53" fill-opacity=".79" stroke="#a5c7d6" stroke-width="1.6" stroke-dasharray="2.5 2.2"/>'});
    boardEl.style.setProperty('--rows',rows);
    boardEl.innerHTML=svg+'</svg><div class="jig-cells">'+board.map((id,i)=>{
      if(id===null)return '<div aria-hidden="true"></div>';
      const w=words[id];
      return '<div class="jig-slot" data-jig-slot="'+i+'" data-arcade-word="'+id+'" role="group" aria-label="'+esc(w.jp)+'"><button type="button" class="jig-slot-clue" data-jig-place aria-label="'+esc(w.jp)+'、ここに置く">'+escape(w.jp)+'</button><button type="button" class="jig-slot-listen" data-jig-listen aria-label="'+esc(w.jp)+'の音声を聞く">'+playIcon+'</button></div>';
    }).join('')+'</div>';
    const palette=['gold','rose','ice','lilac','lime','amber'];
    tray.style.setProperty('--tray-cols',ids.length===4||ids.length===2?2:3);
    tray.innerHTML=shuf(ids).map((id,i)=>{
      const w=words[id];
      return '<button type="button" data-jig-tile="'+id+'" class="jig-tile jig-'+palette[i%palette.length]+'" aria-label="'+esc(w.zh)+' '+esc(w.py)+'"><span class="jig-puzzle-mark" aria-hidden="true"></span><span class="jig-term" lang="zh-Hans">'+escape(w.zh)+'</span><span class="jig-pinyin arcade-pinyin">'+escape(w.py)+'</span></button>';
    }).join('');
    updateProgress();
  }
  function select(id){
    if(dead||locked||done.has(id))return;
    selected=selected===id?null:id;
    root.querySelectorAll('[data-jig-tile]').forEach(b=>{const on=Number(b.dataset.jigTile)===selected;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))});
    if(selected!==null)hint('意味が合う場所に置いてね。');
  }
  function particles(slot){
    const e=$('[data-jig-slot="'+slot+'"]'),r=e.getBoundingClientRect(),br=shell.getBoundingClientRect(),effects=$('.jig-effects');
    for(let i=0;i<25;i++){
      const p=document.createElement('i'),ang=(i/25)*Math.PI*2,dist=22+Math.random()*60;
      p.style.cssText='left:'+(r.left+r.width/2-br.left)+'px;top:'+(r.top+r.height/2-br.top)+'px;--dx:'+Math.cos(ang)*dist+'px;--dy:'+Math.sin(ang)*dist+'px;--tone:'+['#ffe383','#9af4ff','#fff','#ffd39e'][i%4]+';--d:'+(440+i%5*70)+'ms;--size:'+(3+i%4)+'px';
      effects.append(p);later(()=>p.remove(),820);
    }
  }
  function completeRound(played){
    locked=true;
    root.classList.add('jig-cleared');
    $('.jig-photo-flash').classList.add('show');
    hint('写真が完成したよ！','jig-good');
    const advance=()=>{if(dead)return;if(page+1<groups.length){page++;stage();ctx.cue?.(groups[page][0])}else ctx.finish?.()};
    // Let word audio and the complete picture breathe before advancing.
    const started=performance.now();let advanced=false;const safelyAdvance=()=>{if(advanced||dead)return;advanced=true;const delay=Math.max(0,1400-(performance.now()-started));timeout=later(advance,delay)};
    if(played&&typeof played.then==='function'){played.then(safelyAdvance,safelyAdvance);later(safelyAdvance,12500)}else timeout=later(safelyAdvance,1600);
  }
  function attempt(id,slot){
    if(dead||locked||done.has(id))return;
    const expected=board[slot],node=$('[data-jig-slot="'+slot+'"]');
    if(expected===null||expected===undefined||done.has(expected)||!node)return;
    if(id!==expected){
      combo=0;updateProgress();fx(false);
      node.classList.remove('jig-wrong');void node.offsetWidth;node.classList.add('jig-wrong');
      later(()=>node.classList.remove('jig-wrong'),420);
      hint('意味をもう一度確かめてね。','jig-bad');return;
    }
    done.add(id);placed++;total++;combo++;selected=null;
    const tile=$('[data-jig-tile="'+id+'"]');
    if(tile){tile.classList.add('jig-used');tile.disabled=true;tile.setAttribute('aria-hidden','true')}
    root.querySelectorAll('.jig-tile.selected').forEach(t=>t.classList.remove('selected'));
    $('[data-mask="'+slot+'"]')?.remove();
    $('[data-fragment="'+slot+'"]')?.classList.add('revealed');
    node.classList.add('jig-placed');node.setAttribute('aria-label',words[id].zh+'、もう一度聞く');
    node.innerHTML='<button type="button" class="jig-replay" data-jig-listen aria-label="'+esc(words[id].zh)+'、もう一度聞く">'+playIcon+'</button>';
    particles(slot);updateProgress();fx(true);
    const played=play(id);
    hint(combo>1?combo+' コンボ！ '+words[id].zh+' ✓':words[id].zh+' ✓','jig-good');
    if(placed===groups[page].length)completeRound(played);else {const next=board.find(x=>x!==null&&!done.has(x));const stamp=total;Promise.resolve(played).then(ok=>{if(ok!==false&&!dead&&!locked&&stamp===total&&selected===null&&next!==undefined)ctx.cue?.(next)})}
  }
  const pointerDown=e=>{
    const tile=e.target.closest('[data-jig-tile]:not(:disabled)');
    if(!tile||dead||locked||e.button!==0||!e.isPrimary)return;
    if(drag)return;
    drag={id:e.pointerId,term:Number(tile.dataset.jigTile),tile,x:e.clientX,y:e.clientY,ghost:null,moved:false};
    try{tile.setPointerCapture(e.pointerId)}catch(_){}
  };
  const pointerMove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<3)return;
    if(!drag.moved){
      drag.moved=true;drag.tile.classList.add('jig-dragging');
      const r=drag.tile.getBoundingClientRect(),ghost=drag.tile.cloneNode(true);
      ghost.removeAttribute('data-jig-tile');ghost.removeAttribute('id');ghost.setAttribute('aria-hidden','true');
      ghost.classList.add('jig-ghost');ghost.classList.remove('jig-dragging','selected');
      const idx=board.indexOf(drag.term),cell=$('[data-jig-slot="'+idx+'"]'),cr=cell?.getBoundingClientRect();
      // During the drag, the real jigsaw fragment flips face-up in the user's hand.
      // All tray silhouettes are equivalent: the Japanese/audio clue, rather than
      // uniquely shaped backs, is the reliable way to choose a matching piece.
      const g=geometry,x=(idx%2)*100,y=Math.floor(idx/2)*100,clip=uid+'ghost';
      if(g&&idx>=0){
        const fragment='<svg class="jig-ghost-art" viewBox="'+(x-14)+' '+(y-14)+' 128 128" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="'+clip+'"><path d="'+g.paths[idx]+'"/></clipPath></defs>'+artwork(g.cropX,g.cropY,200*g.zoom,g.viewH*g.zoom,clip)+'<path d="'+g.paths[idx]+'" fill="none" stroke="#fff0a6" stroke-width="2.2"/></svg>';
        ghost.insertAdjacentHTML('afterbegin',fragment);ghost.classList.add('jig-face-up');
      }
      const w=cr?cr.width*1.23:r.width,h=cr?cr.height*1.23:r.height;
      ghost.style.width=w+'px';ghost.style.height=h+'px';
      ghost.style.position='fixed';ghost.style.left='0';ghost.style.top='0';
      ghost.style.zIndex='2147483000';ghost.style.pointerEvents='none';ghost.style.margin='0';
      drag.w=w;drag.h=h;drag.ghost=ghost;
      // Fixed drag layer must escape any overflow clipping in a host card.
      document.body.append(ghost);
    }
    e.preventDefault();
    drag.ghost.style.transform='translate3d('+(e.clientX-drag.w/2)+'px,'+(e.clientY-drag.h/2)+'px,0) scale(1.06)';
    const nearest=nearSlot(e.clientX,e.clientY,22);
    root.querySelectorAll('.jig-hover').forEach(n=>n.classList.remove('jig-hover'));
    if(nearest)nearest.node.classList.add('jig-hover');
  };
  function nearSlot(x,y,tolerance){
    let best=null;
    root.querySelectorAll('[data-jig-slot]:not(.jig-placed)').forEach(node=>{
      const r=node.getBoundingClientRect(),distance=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));
      if(distance>tolerance)return;
      const score=distance*10+Math.hypot(x-(r.left+r.right)/2,y-(r.top+r.bottom)/2)/100;
      if(!best||score<best.score)best={score,node,slot:Number(node.dataset.jigSlot)};
    });
    return best;
  }
  function pointerEnd(e,cancel=false){
    if(!drag||drag.id!==e.pointerId)return;
    const d=drag;drag=null;d.tile.classList.remove('jig-dragging');d.ghost?.remove();
    root.querySelectorAll('.jig-hover').forEach(n=>n.classList.remove('jig-hover'));
    if(!d.moved)return;
    suppressUntil=performance.now()+450;
    if(!cancel){const best=nearSlot(e.clientX,e.clientY,27);if(best)attempt(d.term,best.slot)}
  }
  const pointerCancel=e=>pointerEnd(e,true);
  const click=e=>{
    const tile=e.target.closest('[data-jig-tile]'),slot=e.target.closest('[data-jig-slot]');
    if(!tile&&!slot)return;
    if(tile&&performance.now()<suppressUntil){e.preventDefault();return}
    if(tile&&!tile.disabled){const id=Number(tile.dataset.jigTile);select(id);if(selected===id)play(id,true);return}
    if(slot){const i=Number(slot.dataset.jigSlot),id=board[i];if(id===null||locked)return;
      if(e.target.closest('[data-jig-listen]')||done.has(id)||selected===null){play(id,!done.has(id));slot.classList.add('jig-listening');later(()=>slot.classList.remove('jig-listening'),600)}
      else attempt(selected,i);
    }
  };
  root.addEventListener('pointerdown',pointerDown);
  root.addEventListener('pointermove',pointerMove,{passive:false});
  root.addEventListener('pointerup',pointerEnd);
  root.addEventListener('pointercancel',pointerCancel);
  root.addEventListener('lostpointercapture',pointerCancel);
  root.addEventListener('click',click);
  if(words.length)stage();else later(()=>ctx.finish?.(),0);
  return ()=>{
    dead=true;stopAll();clearTimeout(feedbackTimer);clearTimeout(timeout);drag?.ghost?.remove();drag=null;
    root.removeEventListener('pointerdown',pointerDown);root.removeEventListener('pointermove',pointerMove);
    root.removeEventListener('pointerup',pointerEnd);root.removeEventListener('pointercancel',pointerCancel);
    root.removeEventListener('lostpointercapture',pointerCancel);root.removeEventListener('click',click);
  };
}
window.KP_G4_ARCADE_JIGSAW=Object.freeze({mount});
})();
