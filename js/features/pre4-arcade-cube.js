/* KoePanda Pre4 Word Cube: 2×2 beginner boards, exact shortest hints, fixed meaning plaques. */
(() => {
  'use strict';
  const escFallback = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const range = n => Array.from({length:n}, (_,i) => i);
  const random = n => Math.floor(Math.random()*n);
  const shift = (arr, cols, rows, axis, line, step) => {
    const result = arr.slice(), count = axis==='row'?cols:rows;
    for (let k=0;k<count;k++) {
      const from = axis==='row'?line*cols+k:k*cols+line;
      const toK = (k+step+count)%count;
      const to = axis==='row'?line*cols+toK:toK*cols+line;
      result[to] = arr[from];
    }
    return result;
  };
  // Blank slots are interchangeable. No learner is asked to distinguish
  // two visually identical empty pieces, and every word appears exactly once.
  const solved=(board,indices)=>board.every((id,pos)=>id===pos||(indices[id]<0&&indices[pos]<0));
  function boards(n) {
    const result=[];
    const count=Math.ceil(n/4);
    if(!count)return result;
    const size=Math.floor(n/count),extra=n%count;
    let base=0;
    for(let i=0;i<count;i++){
      const k=size+(i<extra?1:0),indices=range(k).map(j=>base+j);
      base+=k;
      while(indices.length<4)indices.push(-1);
      result.push({indices,cols:2,rows:2});
    }
    return result;
  }
  const moves=[
    {axis:'row',line:0,step:1},{axis:'row',line:1,step:1},
    {axis:'col',line:0,step:1},{axis:'col',line:1,step:1}
  ];
  // Four labeled tiles have only 24 positions. Breadth-first search yields
  // an exact shortest route; left/right (and up/down) agree on a two-cell row.
  function shortestPath(board,indices){
    const queue=[{board:board.slice(),path:[]}], seen=new Set([board.join(',')]);
    for(let j=0;j<queue.length;j++){
      const node=queue[j];
      if(solved(node.board,indices))return node.path;
      for(const move of moves){
        const next=shift(node.board,2,2,move.axis,move.line,move.step);
        const key=next.join(',');
        if(seen.has(key))continue;
        seen.add(key);queue.push({board:next,path:[...node.path,move]});
      }
    }
    return null;
  }
  function scramble(indices,round=0) {
    const goal=range(4),queue=[goal],seen=new Set([goal.join(',')]), candidates=[];
    // Keep early lessons gentle: exactly two optimal moves on the first board,
    // exactly three on the second (or nearest available on a single-word board).
    const difficulty=round===0?2:3;
    for(let j=0;j<queue.length;j++){
      const board=queue[j],path=shortestPath(board,indices);
      if(path?.length) candidates.push({board:board.slice(),path});
      for(const move of moves){
        const next=shift(board,2,2,move.axis,move.line,move.step),key=next.join(',');
        if(seen.has(key))continue;
        seen.add(key);queue.push(next);
      }
    }
    const preferred=candidates.filter(c=>c.path.length===difficulty);
    const pool=preferred.length?preferred:candidates.filter(c=>c.path.length===Math.max(0,...candidates.filter(d=>d.path.length<=difficulty).map(d=>d.path.length)));
    return pool[random(pool.length)]||{board:goal,path:[]};
  }

  function mount(root,ctx) {
    const words=ctx.words||[], esc=ctx.escape||escFallback;
    const stages=boards(words.length);
    if(!stages.length){root.textContent='このレッスンのことばは準備中です。';return ()=>{};}
    let stage=0, board=[], initialBoard=[], cols=2,rows=2,indices=[], slots=[],pieces=[];
    let controlTouch=null, controlMute=null;
    let moveCount=0, disposed=false,busy=false,drag=null,clickMuteUntil=0, completionTimer=0, voiceSequence=0, heard=new Set(), moving=false, motionLayer=null, emphasisTimer=0;
    const timers=new Set();
    const tourId=String(ctx.lesson ?? 0);
    const delay=(fn,ms)=>{
      const id=setTimeout(()=>{timers.delete(id);if(!disposed)fn()},ms);
      timers.add(id);return id;
    };
    const clear=()=>{for(const id of timers)clearTimeout(id);timers.clear();completionTimer=0;emphasisTimer=0};
    const el=(id)=>root.querySelector('[data-cube="'+id+'"]');
    const getWord=(position)=> words[indices[position]];
    const playOne=position=>{if(indices[position]>=0 && words[indices[position]]){heard.add(indices[position]);if(!hasClip(words[indices[position]])&&!hasExample(words[indices[position]]))return Promise.resolve();return Promise.resolve(ctx.play?.(indices[position])).catch(()=>{});}return Promise.resolve()};
    const wordPlay=position=>{voiceSequence++;return playOne(position)};
    async function speakMany(positions, onDone) {
      const seq=++voiceSequence;
      for(const pos of positions){if(disposed||seq!==voiceSequence)return;await playOne(pos);}
      if(!disposed&&seq===voiceSequence)onDone?.();
    }
    const actualMatches=()=>board.reduce((n,id,pos)=>n+(id===pos&&indices[pos]>=0?1:0),0);
    const GUIDE='→ 横一行　↓ 縦一列（端から反対側へ）';
    const stageWordCount=()=>indices.filter(i=>i>=0).length;
    root.innerHTML='<div class="kp-cube kp-pre4-cube" data-cube-lesson="'+esc(tourId)+'">'+
      '<div class="kp-cube-banner"><div class="kp-cube-art"></div><span class="kp-cube-mark" aria-hidden="true">◆</span>'+
      '<div class="kp-cube-titlecopy"><span class="kp-cube-kicker">準4級・ことばゲーム</span><h2>ことばキューブ</h2><p>中国語と意味をそろえよう！</p></div></div>'+
      '<div class="kp-cube-hud"><span class="kp-cube-stat" data-cube="phase"></span><span class="kp-cube-stat kp-cube-count" data-cube="count"></span><span class="kp-cube-stat" data-cube="moves">0 手</span></div>'+
      '<div class="kp-cube-guide"><b>日本語はそのまま。中国語のピースだけ動かそう。</b><span data-cube="tip" class="kp-cube-tip" role="status">→ 横一行　↓ 縦一列（端から反対側へ）</span></div>'+
      '<div class="kp-cube-grid" data-cube="board" role="group" aria-label="ことばキューブ盤"></div>'+
      '<div class="kp-cube-footer"><span class="kp-cube-hint">スワイプでも動く ・ ♪ のピースは音声</span><button class="kp-cube-help" type="button" data-cube="help" aria-label="次の一手のヒント">✦ <span>ヒント</span></button><button class="kp-cube-reset" type="button" data-cube="reset" aria-label="今のステージをやり直す">↻<span>やり直す</span></button></div>'+
      '<div class="kp-cube-reward" data-cube="reward" role="status" hidden><b>✦ ぜんぶそろった！ ✦</b><span>次のステージへ</span></div></div>';
    const shell=root.querySelector('.kp-cube'), grid=el('board'), banner=shell.querySelector('.kp-cube-art');
    if(ctx.art)banner.style.backgroundImage='linear-gradient(90deg,#0a2145dd 1%,#0b204975 42%,#17396a22),url("'+String(ctx.art).replace(/["\\\r\n]/g,'')+'")';
    const hasClip=w=>!!(w?.audio||w?.clip);
    const hasExample=w=>!hasClip(w)&&!!w?.example?.clip;
    const tileHTML=position=>{
      const w=getWord(position);
      return w?'<span class="kp-cube-word" lang="zh-Hans" data-g4-py-muted>'+esc(w.zh)+'</span>'+
        '<span class="kp-cube-pinyin arcade-pinyin" aria-hidden="true">'+esc(w.py)+'</span>'+
        (hasClip(w)?'<span class="kp-pre4-cube-audio" aria-hidden="true">♪</span>':hasExample(w)?'<span class="kp-pre4-cube-audio" aria-hidden="true">♪ 例文</span>':''):
        '<span class="kp-cube-empty" aria-hidden="true">◇</span><span class="kp-cube-pinyin arcade-pinyin">空き</span>';
    };
    const makeButton=(label,cls,text)=>{
      const b=document.createElement('button'); b.type='button'; b.className=cls;b.setAttribute('aria-label',label);b.textContent=text;return b;
    };
    function setup(nextStage,reset=false) {
      if(disposed)return;
      clear();clearMotion();voiceSequence++;heard=new Set(); stage=nextStage; busy=false; moving=false; drag=null; moveCount=0;
      const config=stages[stage]; indices=config.indices;cols=config.cols;rows=config.rows;
      if(!reset)initialBoard=scramble(indices,stage).board;
      board=initialBoard.slice(); slots=[];pieces=[];
      grid.innerHTML='';grid.style.setProperty('--cube-cols',cols);
      el('phase').textContent='ステージ '+(stage+1)+'/'+stages.length;
      el('tip').textContent=GUIDE;
      el('reward').hidden=true;
      // Labels are fixed in place; language tiles move independently.
      for(let r=0;r<rows;r++){
        for(let c=0;c<cols;c++){
          const position=r*cols+c, w=getWord(position);
          const slot=document.createElement('div');slot.className='kp-cube-slot';
          slot.dataset.cubeSlot=position;slot.style.gridRow=String(r+1);slot.style.gridColumn=String(c+1);
          const label=document.createElement('div');label.className='kp-cube-meaning';
          label.innerHTML=w?'<span>'+esc(w.jp)+'</span>':'<span>空き</span>';
          const dock=document.createElement('div');dock.className='kp-cube-dock';
          slot.append(label,dock);grid.appendChild(slot);slots.push(slot);
        }
        const arrow=makeButton('横 '+(r+1)+' 行を右に回す','kp-cube-arrow kp-cube-arrow-row','↻');
        arrow.dataset.cubeAxis='row';arrow.dataset.cubeLine=r;
        arrow.style.gridRow=String(r+1);arrow.style.gridColumn=String(cols+1);
        arrow.innerHTML='<small>横'+(r+1)+'</small><span aria-hidden="true">→</span>';
        grid.appendChild(arrow);
      }
      for(let c=0;c<cols;c++){
        const arrow=makeButton('縦 '+(c+1)+' 列を下に回す','kp-cube-arrow kp-cube-arrow-col','↓');
        arrow.dataset.cubeAxis='col';arrow.dataset.cubeLine=c;
        arrow.style.gridRow=String(rows+1);arrow.style.gridColumn=String(c+1);
        arrow.innerHTML='<small>縦'+(c+1)+'</small><span aria-hidden="true">↓</span>';
        grid.appendChild(arrow);
      }
      for(let id=0;id<board.length;id++){
        const w=getWord(id), b=makeButton(w?(w.zh+' '+w.py+(hasClip(w)?'、単語を聞く':hasExample(w)?'、例文を聞く':'、音声準備中')):'空きピース','kp-cube-piece','');
        b.innerHTML=tileHTML(id);b.dataset.cubePiece=id;b.dataset.cubeWordId=indices[id]; if(indices[id]>=0)b.dataset.arcadeWord=indices[id]; b.draggable=false;
        pieces.push(b);
      }
      place();drawHUD();
    }
    function place() {
      board.forEach((id,pos)=>{
        const slot=slots[pos], piece=pieces[id];
        slot.querySelector('.kp-cube-dock').appendChild(piece);
        piece.dataset.cubePos=pos;
        const correct=id===pos&&indices[pos]>=0;
        slot.classList.toggle('kp-cube-matched',correct);
        piece.classList.toggle('kp-cube-good',correct);
        piece.classList.toggle('kp-cube-blank',indices[id]<0);
      });
    }
    function drawHUD(){
      const n=actualMatches(),total=stageWordCount();
      el('count').innerHTML='<span aria-hidden="true">✦</span> '+n+' / '+total+' そろった';
      el('moves').textContent=moveCount+' 手';
      const pct=total? n/total : 0;
      el('count').style.setProperty('--cube-progress',pct);
    }
    function renderBurst(positions) {
      for(const pos of positions) {
        const slot=slots[pos]; slot.classList.remove('kp-cube-spark');
        void slot.offsetWidth;slot.classList.add('kp-cube-spark');
        delay(()=>slot.classList.remove('kp-cube-spark'),600);
      }
    }
    function clearEmphasis(){
      grid.querySelectorAll('.kp-cube-line-active').forEach(e=>e.classList.remove('kp-cube-line-active'));
      delete grid.dataset.cubeMovingAxis;
      grid.classList.remove('kp-cube-show-help');
    }
    function emphasize(axis,line,step){
      if(emphasisTimer){clearTimeout(emphasisTimer);timers.delete(emphasisTimer);emphasisTimer=0;}
      clearEmphasis();
      grid.dataset.cubeMovingAxis=axis;
      const positions=axis==='row'?range(cols).map(c=>line*cols+c):range(rows).map(r=>r*cols+line);
      positions.forEach(pos=>slots[pos].classList.add('kp-cube-line-active'));
      grid.querySelector('[data-cube-axis="'+axis+'"][data-cube-line="'+line+'"]')?.classList.add('kp-cube-line-active');
      const direction=axis==='row'?(step>0?'右':'左'):(step>0?'下':'上');
      el('tip').textContent=(axis==='row'?'横':'縦')+(line+1)+' のピース全部を'+direction+'へ';
      return positions;
    }
    function clearMotion(){
      motionLayer?.remove();motionLayer=null;
      pieces.forEach(p=>{p.classList.remove('kp-cube-in-motion');p.style.transform=''});
      clearEmphasis();
    }
    function rotate(axis,line,step=1) {
      if(disposed||busy||moving)return;
      const length=axis==='row'?cols:rows;
      if(length<=1)return;
      clearPreview();
      const positions=emphasize(axis,line,step);
      const old=board.slice(), next=shift(board,cols,rows,axis,line,step);
      moving=true;
      const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const settle=()=>{
        clearMotion();board=next;moveCount++;place();drawHUD();moving=false;
        emphasize(axis,line,step);
        emphasisTimer=delay(()=>{clearEmphasis();el('tip').textContent=GUIDE;},650);
        afterMove(old);
      };
      if(reduced || !pieces[0]?.animate){settle();return;}
      // Animate every tile in the same direction. The edge tile exits the
      // lane and enters from the opposite edge, including two-cell lanes.
      delay(()=>{
        const docks=positions.map(pos=>slots[pos].querySelector('.kp-cube-dock').getBoundingClientRect());
        const bounds=grid.getBoundingClientRect(), horizontal=axis==='row';
        const left=Math.min(...docks.map(r=>r.left)),top=Math.min(...docks.map(r=>r.top));
        const right=Math.max(...docks.map(r=>r.right)),bottom=Math.max(...docks.map(r=>r.bottom));
        const layer=document.createElement('div');layer.className='kp-cube-motion';layer.setAttribute('aria-hidden','true');
        Object.assign(layer.style,{left:(left-bounds.left)+'px',top:(top-bounds.top)+'px',width:(right-left)+'px',height:(bottom-top)+'px'});
        grid.appendChild(layer);motionLayer=layer;
        function ghost(id,rect,x,y,dx,dy){
          const g=document.createElement('div');g.className=pieces[id].className.replace('kp-cube-in-motion','')+' kp-cube-ghost';
          g.innerHTML=pieces[id].innerHTML;
          Object.assign(g.style,{left:x+'px',top:y+'px',width:rect.width+'px',height:rect.height+'px'});
          layer.appendChild(g);
          g.animate([{transform:'translate(0,0)'},{transform:'translate('+dx+'px,'+dy+'px)'}],{duration:510,easing:'cubic-bezier(.35,.03,.22,1)',fill:'forwards'});
        }
        positions.forEach((pos,k)=>{
          const id=old[pos],from=docks[k],targetIndex=(k+step+length)%length,to=docks[targetIndex];
          const wrap=k+step<0||k+step>=length;
          const x=from.left-left,y=from.top-top,tx=to.left-left,ty=to.top-top;
          pieces[id].classList.add('kp-cube-in-motion');
          if(!wrap){ghost(id,from,x,y,tx-x,ty-y);return;}
          const span=horizontal?right-left:bottom-top;
          const exit=horizontal?(step>0?span:-from.width):(step>0?span:-from.height);
          if(horizontal){
            ghost(id,from,x,y,exit-x,0);
            const enter=step>0?-to.width:span;
            ghost(id,to,enter,ty,tx-enter,0);
          }else{
            ghost(id,from,x,y,0,exit-y);
            const enter=step>0?-to.height:span;
            ghost(id,to,tx,enter,0,ty-enter);
          }
        });
        delay(settle,520);
      },100);
    }
    function afterMove(old) {
      const newMatches=board.map((id,pos)=>id===pos&&old[pos]!==id&&indices[pos]>=0?pos:-1).filter(x=>x>=0);
      if(newMatches.length){
        ctx.fx?.(true);renderBurst(newMatches);
      }
      if(solved(board,indices)){
        busy=true;const reward=el('reward');reward.hidden=false;
        reward.querySelector('span').textContent=stage===stages.length-1?'クリア！':'次のキューブへ…';
        // Before progressing, replay the last aligned terms and any words that
        // were already aligned by the scramble or not heard during movement.
        const unplayed=indices.map((i,p)=>i>=0&&!heard.has(i)?p:-1).filter(i=>i>=0);
        speakMany([...new Set([...newMatches,...unplayed])],()=>{
          completionTimer=delay(()=>{
            if(stage+1<stages.length)setup(stage+1);else ctx.finish?.();
          },850);
        });
      }else if(newMatches.length)speakMany(newMatches);
    }
    function getLinePositions(pos,axis) {
      if(axis==='row')return range(cols).map(c=>Math.floor(pos/cols)*cols+c);
      return range(rows).map(r=>r*cols+pos%cols);
    }
    function clearPreview() {for(const p of pieces)p.style.transform='';grid.classList.remove('kp-cube-dragging')}
    function down(e) {
      const p=e.target.closest('[data-cube-piece]');
      if(!p||busy||moving||disposed||e.isPrimary===false||e.button!==0)return;
      const rect=p.getBoundingClientRect();
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,pos:Number(p.dataset.cubePos),width:rect.width,height:rect.height,axis:null,dx:0,dy:0};
      grid.setPointerCapture?.(e.pointerId);
    }
    function move(e) {
      if(!drag||drag.id!==e.pointerId||busy||moving)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      drag.dx=dx;drag.dy=dy;
      if(!drag.axis && Math.max(Math.abs(dx),Math.abs(dy))>7){
        drag.axis=Math.abs(dx)>Math.abs(dy)?'row':'col';
        grid.classList.add('kp-cube-dragging');
      }
      if(!drag.axis)return;
      e.preventDefault();
      const horizontal=drag.axis==='row';
      const direction=(horizontal?dx:dy)>0?1:-1;
      emphasize(drag.axis,horizontal?Math.floor(drag.pos/cols):drag.pos%cols,direction);
      const amount=Math.max(-8,Math.min(8,horizontal?dx:dy));
      for(const pos of getLinePositions(drag.pos,drag.axis)){
        const p=pieces[board[pos]];
        p.style.transform=horizontal?'translateX('+amount+'px)':'translateY('+amount+'px)';
      }
    }
    function up(e,cancel=false) {
      if(!drag||e.pointerId!==drag.id)return;
      const d=drag;drag=null;
      if(grid.hasPointerCapture?.(e.pointerId))grid.releasePointerCapture(e.pointerId);
      const dx=e.clientX-d.x,dy=e.clientY-d.y;
      const axis=d.axis|| (Math.abs(dx)>Math.abs(dy)?'row':'col');
      const amount=axis==='row'?dx:dy;
      if(!cancel && Math.abs(amount)>=Math.max(16,(axis==='row'?d.width:d.height)*.18)){
        clickMuteUntil=performance.now()+300;
        rotate(axis,axis==='row'?Math.floor(d.pos/cols):d.pos%cols,amount>0?1:-1);
      }else{clearPreview();clearEmphasis();el('tip').textContent=GUIDE;if(!cancel&&!d.axis) {clickMuteUntil=performance.now()+300;wordPlay(board[d.pos])}}
      grid.classList.remove('kp-cube-dragging');
    }
    function showHint(){
      const path=shortestPath(board,indices);
      if(!path?.length)return;
      const next=path[0];
      emphasize(next.axis,next.line,next.step);
      grid.classList.add('kp-cube-show-help');
      const label=(next.axis==='row'?'横':'縦')+(next.line+1);
      el('tip').textContent='ヒント：あと '+path.length+' 手。光る '+label+' を押そう！';
    }
    const getControl=e=>e.target.closest('[data-cube="reset"],[data-cube="help"],[data-cube-axis]');
    function actControl(b){
      if(!b||busy||moving||disposed)return;
      if(b.dataset.cube==='reset'){setup(stage,true);return;}
      if(b.dataset.cube==='help'){showHint();return;}
      if(b.dataset.cubeAxis)rotate(b.dataset.cubeAxis,Number(b.dataset.cubeLine));
    }
    // On touch, a drag immediately before a new tap can make some engines
    // suppress the synthetic click. The real short pointer press still counts,
    // with a guard against firing twice when the click does follow.
    function controlDown(e){
      const b=getControl(e);
      if(!b||e.pointerType==='mouse'||e.isPrimary===false||e.button!==0)return;
      controlTouch={id:e.pointerId,b,x:e.clientX,y:e.clientY};
    }
    function controlUp(e){
      if(!controlTouch||controlTouch.id!==e.pointerId)return;
      const d=controlTouch;controlTouch=null;
      if(getControl(e)!==d.b||Math.hypot(e.clientX-d.x,e.clientY-d.y)>14)return;
      controlMute={b:d.b,until:performance.now()+500};
      actControl(d.b);
    }
    function controlCancel(e){
      if(controlTouch?.id===e.pointerId)controlTouch=null;
    }
    function click(e){
      const b=getControl(e);
      if(b){
        if(controlMute?.b===b&&performance.now()<controlMute.until){controlMute=null;return;}
        actControl(b);return;
      }
      if(busy||moving||disposed)return;
      const p=e.target.closest('[data-cube-piece]');
      if(p&&performance.now()>clickMuteUntil)wordPlay(Number(p.dataset.cubePiece));
    }
    function keydown(e) {
      const p=e.target.closest('[data-cube-piece]');
      if(!p||busy||moving)return;
      const pos=Number(p.dataset.cubePos), axis=e.key==='ArrowLeft'||e.key==='ArrowRight'?'row':e.key==='ArrowUp'||e.key==='ArrowDown'?'col':null;
      if(!axis)return;
      e.preventDefault();rotate(axis,axis==='row'?Math.floor(pos/cols):pos%cols,e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1);
    }
    const cancelPointer=e=>up(e,true);
    grid.addEventListener('pointerdown',down);grid.addEventListener('pointermove',move,{passive:false});
    grid.addEventListener('pointerup',up);grid.addEventListener('pointercancel',cancelPointer);
    root.addEventListener('click',click);grid.addEventListener('keydown',keydown);
    root.addEventListener('pointerdown',controlDown);root.addEventListener('pointerup',controlUp);root.addEventListener('pointercancel',controlCancel);
    setup(0);
    return ()=>{disposed=true;voiceSequence++;clear();clearMotion();clearPreview();grid.removeEventListener('pointerdown',down);grid.removeEventListener('pointermove',move);grid.removeEventListener('pointerup',up);grid.removeEventListener('pointercancel',cancelPointer);root.removeEventListener('click',click);grid.removeEventListener('keydown',keydown);root.removeEventListener('pointerdown',controlDown);root.removeEventListener('pointerup',controlUp);root.removeEventListener('pointercancel',controlCancel);};
  }
  window.KP_PRE4_ARCADE_CUBE=Object.freeze({mount,boards,scramble,shift,shortestPath,solved});
})();
