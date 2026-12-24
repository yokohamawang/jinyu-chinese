/* KoePanda beginner word tile-match: covered piles + collection tray.
   Each word has one Hanzi, one pinyin, one Japanese meaning tile.
   A solvable deal is built by ordering the words before hiding tiles.
   No network, scoring/records, or independent audio backend. */
(() => {
  'use strict';
  const KIND = [
    {label:'中国語', short:'漢', className:'han'},
    {label:'ピンイン', short:'音', className:'py'},
    {label:'日本語', short:'意', className:'jp'}
  ];
  const shuffleFallback = list => {
    const out=list.slice();
    for (let i=out.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [out[i],out[j]]=[out[j],out[i]];
    }
    return out;
  };
  const html = s => String(s??'').replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
  /* The earliest uncleared word always has a reachable tile at each of its
     three piles. Removing complete triples never changes this invariant. */
  function deal(n,randomize=shuffleFallback) {
    const order=randomize(Array.from({length:n},(_,i)=>i));
    const piles=[[],[],[],[]];
    order.forEach((word,index)=>{
      const chosen=randomize([0,1,2,3]).slice(0,3);
      const kinds=randomize([0,1,2]);
      chosen.forEach((pile,j)=>piles[pile].push({id:word*3+kinds[j],word,kind:kinds[j],pile}));
    });
    return {order,piles};
  }
  function mount(root,ctx) {
    const words=(ctx.words||[]).slice(), count=words.length;
    const esc=ctx.escape||html;
    const randomize=ctx.shuffle||shuffleFallback;
    let disposed=false,locked=false,finished=false,hintId=null,score=0;
    let field=deal(count,randomize), cleared=new Set(), tray=[], run=0, combo=0;
    let matchWord=-1;
    const timers=new Set();
    const play=(i,conceal=false)=>{try{return Promise.resolve(ctx.play?.(i,{conceal})).catch(()=>{})}catch(_){return Promise.resolve()}};
    const fx=ok=>{try{ctx.fx?.(ok)}catch(_){}};
    const schedule=(fn,ms)=>{
      const stamp=run;
      const t=setTimeout(()=>{timers.delete(t); if(!disposed&&stamp===run)fn()},ms);
      timers.add(t);
      return t;
    };
    const cancelTimers=()=>{timers.forEach(clearTimeout);timers.clear()};
    root.innerHTML='<section class="kp-p4match" aria-label="ことばタイル">'+
      '<div class="pm-intro"><span class="pm-spark" aria-hidden="true">✦</span><div><small>ことばマッチ</small><strong>3枚そろえて消そう！</strong></div></div>'+
      '<div class="pm-hud"><div><small>ことば</small><b data-pm-count>0 / '+count+'</b></div><div class="pm-progress"><i data-pm-progress></i></div><div><small>スコア</small><b data-pm-score>0</b></div></div>'+
      '<div class="pm-guide"><span class="pm-tag pm-type-han">漢</span><span class="pm-plus">＋</span><span class="pm-tag pm-type-py">音</span><span class="pm-plus">＋</span><span class="pm-tag pm-type-jp">意</span><span class="pm-arrow">＝</span><span class="pm-complete-icon" aria-hidden="true">✦</span><span>中国語・ピンイン・意味の3枚を集めよう</span></div>'+
      '<div class="pm-board" aria-label="積み重ねたタイル"></div>'+
      '<div class="pm-tray-head"><span>集めたタイル</span><span data-pm-traycount>0 / 6</span></div>'+
      '<div class="pm-tray" aria-label="タイルトレー"></div>'+
      '<div class="pm-note" role="status" aria-live="polite">重なったタイルの上からタップ！</div>'+
      '<div class="pm-controls"><button type="button" class="pm-undo" data-pm-undo disabled><span aria-hidden="true">↶</span> ひとつ戻す</button><button type="button" class="pm-hint" data-pm-hint><span aria-hidden="true">✧</span> ヒント</button><button type="button" class="pm-reset" data-pm-reset aria-label="最初からやり直す"><span aria-hidden="true">↻</span></button></div>'+
      '</section>';
    const section=root.querySelector('.kp-p4match');
    const board=root.querySelector('.pm-board'), trayEl=root.querySelector('.pm-tray'), note=root.querySelector('.pm-note');
    const undoButton=root.querySelector('[data-pm-undo]'), hintButton=root.querySelector('[data-pm-hint]');
    if (ctx.art) board.style.backgroundImage='linear-gradient(140deg,rgba(10,47,45,.72),rgba(13,51,65,.68)),url("'+String(ctx.art).replace(/["\\\n\r]/g,'')+'")';
    function label(tile) {
      const word=words[tile.word];
      return tile.kind===0?word.zh:tile.kind===1?word.py:word.jp;
    }
    function noteText(s,type='') {
      note.className='pm-note'+(type?' pm-note-'+type:'');
      note.textContent=s;
    }
    function tileMarkup(tile,isTray=false) {
      const k=KIND[tile.kind], val=label(tile);
      const lang=tile.kind===0?'zh-Hans':tile.kind===1?'zh-Latn-pinyin':'ja';
      const data=tile.kind===0?' data-arcade-word="'+tile.word+'"':'';
      const long=tile.kind===2&&Array.from(String(val)).length>13?' pm-card-long':'';
      return '<span class="pm-card pm-card-'+k.className+long+'"'+data+'><span class="pm-card-tag">'+(isTray?k.short:k.label)+'</span><span class="pm-card-value" lang="'+lang+'">'+esc(val)+'</span></span>';
    }
    function render() {
      if(disposed)return;
      root.querySelector('[data-pm-count]').textContent=cleared.size+' / '+count;
      root.querySelector('[data-pm-score]').textContent=score;
      root.querySelector('[data-pm-progress]').style.width=(count?100*cleared.size/count:0)+'%';
      root.querySelector('[data-pm-traycount]').textContent=tray.length+' / 6';
      board.innerHTML=field.piles.map((pile,p)=>{
        if(!pile.length)return '<div class="pm-pile pm-pile-empty" aria-hidden="true"><div class="pm-empty-mark">✦</div></div>';
        const top=pile[0],depth=Math.min(3,pile.length-1);
        return '<div class="pm-pile" data-pm-pile="'+p+'" style="--pm-depth:'+depth+'">'+
          Array.from({length:depth},(_,i)=>'<span class="pm-back" aria-hidden="true" style="--pm-layer:'+(depth-i)+'"></span>').join('')+
          '<button type="button" class="pm-top'+(hintId===top.id?' pm-highlight':'')+'" data-pm-pick="'+p+'" data-pm-tile="'+top.id+'" aria-label="'+esc(KIND[top.kind].label+' '+label(top))+'" '+(locked||finished||tray.length>=6?'disabled':'')+'>'+
          tileMarkup(top)+'<span class="pm-depth-count" aria-hidden="true">'+pile.length+'</span></button></div>';
      }).join('');
      trayEl.classList.toggle('pm-tray-full',tray.length>=6);
      trayEl.innerHTML=Array.from({length:6},(_,i)=>{
        const tile=tray[i];
        if(!tile)return '<span class="pm-slot pm-slot-empty" aria-hidden="true"></span>';
        const isMatched=tile.word===matchWord;
        return '<span class="pm-slot pm-slot-filled'+(isMatched?' pm-clearing':'')+'" data-pm-slot="'+tile.id+'">'+tileMarkup(tile,true)+'</span>';
      }).join('');
      undoButton.disabled=locked||finished||!tray.length;
      hintButton.disabled=locked||finished||tray.length>=6;
      section.classList.toggle('pm-is-locked',locked);
    }
    function spark() {
      const fly=document.createElement('div');
      fly.className='pm-confetti';fly.setAttribute('aria-hidden','true');
      fly.innerHTML=Array.from({length:14},(_,i)=>'<i style="--pm-x:'+((i%7)-3)*18+'px;--pm-y:'+(-22-(i%5)*14)+'px;--pm-r:'+((i*83)%360)+'deg;--pm-c:'+['#ffe5a2','#b6ffdd','#ffc487','#fff8d8','#d9bcff'][i%5]+'"></i>').join('');
      trayEl.append(fly);schedule(()=>fly.remove(),650);
    }
    function finishOnce(voice=Promise.resolve()) {
      if(disposed||finished)return;
      finished=true;locked=true;render();
      noteText('ぜんぶそろった！','good');
      // Let the final verified word/example recording finish before the result.
      const stamp=run;let sent=false;
      const done=()=>{if(disposed||stamp!==run||sent)return;sent=true;schedule(()=>ctx.finish?.(),650)};
      Promise.resolve(voice).then(done,done);schedule(done,5000);
    }
    function pick(index) {
      if(disposed||locked||finished||tray.length>=6)return;
      const pile=field.piles[index];if(!pile?.length)return;
      const tile=pile.shift();
      tray.push(tile);hintId=null;
      const selected=tray.filter(t=>t.word===tile.word);
      if(selected.length===3) {
        locked=true;
        matchWord=tile.word;
        combo++;
        score+=100+Math.min(50,(combo-1)*10);
        noteText('そろった！ '+words[tile.word].zh+'　+'+(100+Math.min(50,(combo-1)*10)),'good');
        fx(true);render();spark();const voice=play(tile.word);
        schedule(()=>{
          tray=tray.filter(t=>t.word!==tile.word);
          cleared.add(tile.word);matchWord=-1;locked=false;hintId=null;
          render();
          if(cleared.size===count)finishOnce(voice);
          else {noteText(combo>1?'連続 '+combo+'！　次の3枚を集めよう':'次の3枚を集めよう','good');const stamp=run,scoreStamp=score;const next=field.piles.find(p=>p.length)?.[0]?.word;Promise.resolve(voice).then(ok=>{if(ok!==false&&!disposed&&!locked&&!finished&&stamp===run&&scoreStamp===score&&next!==undefined&&tray.length===0)ctx.cue?.(next)})}
        },460);
      } else {
        if(tray.length>=6) {
          combo=0;fx(false);
          noteText('トレーがいっぱい！ ひとつ戻してね。','bad');
        } else noteText('同じことばの3枚をそろえよう');
        render();
        trayEl.querySelector('[data-pm-slot="'+tile.id+'"]')?.classList.add('pm-placed');
        if(tile.kind===0)play(tile.word,true);
      }
    }
    function undo() {
      if(disposed||locked||finished||!tray.length)return;
      const tile=tray.pop();field.piles[tile.pile].unshift(tile);
      hintId=null;combo=0;noteText('1枚もどしたよ。上のタイルをえらぼう。');render();
    }
    function hint() {
      if(disposed||locked||finished||tray.length>=6)return;
      // First remaining scheduled word cannot be covered by another uncleared
      // word, even if the player has removed later triples out of order.
      const target=field.order.find(i=>!cleared.has(i));
      const candidates=field.piles.map(p=>p[0]).filter(t=>t&&t.word===target);
      const tile=candidates.find(t=>t.id!==hintId)||candidates[0];
      const needed=3-tray.filter(t=>t.word===target).length;
      if(tile && tray.length+needed<=6) {
        hintId=tile.id;noteText('光っているタイルを選んでね。','hint');render();
      }else {hintId=null;noteText('ひとつ戻すと、次の3枚を集めやすいよ。','hint');render();}
    }
    function reset() {
      if(disposed)return;
      run++;cancelTimers();locked=false;finished=false;hintId=null;matchWord=-1;
      field=deal(count,randomize);cleared=new Set();tray=[];combo=0;score=0;
      noteText('重なったタイルの上からタップ！');render();
    }
    function click(e) {
      const target=e.target.closest('button');if(!target||!section.contains(target)||target.disabled)return;
      if(target.hasAttribute('data-pm-pick'))pick(Number(target.dataset.pmPick));
      else if(target.hasAttribute('data-pm-undo'))undo();
      else if(target.hasAttribute('data-pm-hint'))hint();
      else if(target.hasAttribute('data-pm-reset'))reset();
    }
    section.addEventListener('click',click);
    render();
    if(!count)finishOnce();
    return ()=>{disposed=true;run++;cancelTimers();section.removeEventListener('click',click)};
  }
  window.KP_PRE4_ARCADE_MATCH = Object.freeze({mount,model:{deal}});
})();
