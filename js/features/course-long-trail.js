(() => {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // All chapters and lessons share one ordered list and one vector path.
  function markup(label, chapters, palette) {
    let row = 1;
    const stops = chapters.map((chapter, index) => {
      const count = chapter.lessons.filter(l => l.done).length;
      const extra=chapter.supplement;
      const extraLink=extra?`<a class="kp-trail-supplement" id="${esc(chapter.id)}-supplement" href="${esc(extra.href)}"><span>補助練習<small>${esc(extra.title)}</small></span><span aria-hidden="true">›</span></a>`:'';
      const head = `<li class="kp-trail-chapter" id="${esc(chapter.id)}" data-landscape="${esc(palette)}" style="--trail-row:${row++}">
        <div class="pre4-landmark"><span class="pre4-landmark-pin" aria-hidden="true">⚑</span><div class="pre4-landmark-label"><span class="kp-trail-chapter-number">第${chapter.number??index+1}章</span><h2>${esc(chapter.title)}</h2>${chapter.goal?`<small>${esc(chapter.goal)}</small>`:''}<small>${count} / ${chapter.lessons.length} レッスン完了</small>${extraLink}</div></div></li>`;
      const lessons = chapter.lessons.map((lesson,i) => {
        const r = row + Math.floor(i/2), col = i%4===1||i%4===2?2:1;
        const status = lesson.done?'完了':lesson.locked?'ロック中':'学習する';
        return `<li class="kp-trail-lesson${lesson.locked?' is-locked':lesson.done?' is-done':' is-open'}" id="${esc(lesson.id)}" data-landscape="${esc(palette)}" style="--trail-row:${r};--trail-col:${col}"><a class="pre4-landmark" ${lesson.locked?'aria-disabled="true"':`href="${esc(lesson.href)}"`} aria-label="${esc(lesson.title+' · '+status)}"><span class="pre4-landmark-pin" aria-hidden="true">${lesson.locked?'🔒':lesson.done?'✓':esc(lesson.icon||'◈')}</span><span class="pre4-landmark-label"><strong>${esc(lesson.title)}</strong>${lesson.note?`<small>${esc(lesson.note)}</small>`:''}</span></a></li>`;
      }).join('');
      row += Math.ceil(chapter.lessons.length/2);
      return head+lessons;
    }).join('');
    return `<div class="kp-trail-guide"><span>色つきのノード：学習できる　✓ 完了　🔒 未解放</span><small>各章の最初のレッスンから始められます。</small>${chapters.length>1?`<label>章へ移動 <select data-kp-chapter-jump><option value="">章を選ぶ</option>${chapters.map(c=>`<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('')}</select></label>`:''}</div><section class="pre4-trail kp-long-trail" aria-label="${esc(label)}"><svg class="kp-long-trail-path" aria-hidden="true" focusable="false"><path class="kp-path-edge"/><path class="kp-path-fill"/><path class="kp-path-dash"/></svg><ol class="pre4-trail-stops" role="list">${stops}</ol></section>`;
  }
  function mount(root, anchor) {
    const trail=root.querySelector('.kp-long-trail');
    if(!trail)return;
    const svg=trail.querySelector('svg'), pins=[...trail.querySelectorAll('.pre4-landmark-pin')];
    const paint=()=>{
      const rect=svg.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      svg.setAttribute('viewBox',`0 0 ${rect.width} ${rect.height}`);
      const points=pins.map(pin=>{const p=pin.getBoundingClientRect();return [p.left-rect.left+p.width/2,p.top-rect.top+p.height/2];});
      let d='';
      points.forEach(([x,y],i)=>{
        if(!i){d=`M ${x} ${y}`;return;}
        const [a,b]=points[i-1],dy=y-b,dx=x-a;
        if(Math.abs(dy)<22){const bend=Math.min(24,Math.abs(dx)*.14);d+=` C ${a+dx*.30} ${b-bend}, ${x-dx*.30} ${y+bend}, ${x} ${y}`;}
        else {const bend=Math.abs(dx)<25?Math.min(26,rect.width*.06)*(a>rect.width/2?1:-1):0;d+=` C ${a+bend} ${b+dy*.45}, ${x+bend} ${y-dy*.45}, ${x} ${y}`;}
      });
      svg.querySelectorAll('path').forEach(p=>p.setAttribute('d',d));
    };
    paint();
    const observer=window.ResizeObserver?new ResizeObserver(paint):null;
    if(observer)observer.observe(trail);else window.addEventListener('resize',paint);
    window.addEventListener('pagehide',()=>{observer?.disconnect();window.removeEventListener('resize',paint);},{once:true});
    const jump=id=>{if(!id)return;const node=document.getElementById(id);if(node&&trail.contains(node))node.scrollIntoView({block:'center',behavior:'auto'});};
    const select=root.querySelector('[data-kp-chapter-jump]');
    if(select)select.addEventListener('change',()=>{jump(select.value);select.value='';});
    if(anchor)requestAnimationFrame(()=>jump(anchor));
  }
  window.KP_LONG_TRAIL={markup,mount};
})();
