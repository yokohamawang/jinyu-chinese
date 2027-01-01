(() => {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pathMarkup = () => '<svg class="kp-long-trail-path" aria-hidden="true" focusable="false"><path class="kp-path-edge"/><path class="kp-path-fill"/><path class="kp-path-dash"/></svg>';
  const chapterTone=(chapter,index)=>((Math.max(1,Number(chapter.colorIndex??chapter.number)||index+1)-1)%4)+1;
  // All chapters and lessons share one ordered list and one vector path.
  function markup(label, chapters, palette, {accordion=false,opened=''}={}) {
    const stops = chapters.map((chapter, index) => {
      const count=chapter.lessons.filter(l=>l.done).length;
      const cleared=chapter.lessons.length>0&&count===chapter.lessons.length;
      const expanded=!accordion||opened===chapter.id;
      const hide=expanded?'':' hidden';
      const extra=chapter.supplement;
      const extraLink=extra?`<a class="kp-trail-supplement" id="${esc(chapter.id)}-supplement" href="${esc(extra.href)}"${hide}><span>${esc(extra.title)}</span><span aria-hidden="true">›</span></a>`:'';
      const toggle=accordion?`<button type="button" class="kp-chapter-toggle" aria-label="${esc(chapter.title)}" aria-expanded="${expanded}" aria-controls="${chapter.lessons.map(l=>esc(l.id)).join(' ')}"><i aria-hidden="true"></i></button>`:'';
      const head=`<li class="kp-trail-chapter" id="${esc(chapter.id)}" data-landscape="${esc(palette)}" data-kp-chapter-tone="${chapterTone(chapter,index)}">
        <div class="pre4-landmark"><span class="pre4-landmark-pin" aria-hidden="true">${accordion&&cleared?'✓':'⚑'}</span><div class="pre4-landmark-label">
          <span class="kp-trail-chapter-number">第${chapter.number??index+1}章</span><h2>${esc(chapter.title)}</h2>
          ${accordion&&cleared?'<span class="kp-chapter-cleared">✓ クリア</span>':''}
          ${chapter.goal?`<small class="kp-chapter-goal"${hide}>${esc(chapter.goal)}</small>`:''}
          <small>${count} / ${chapter.lessons.length} レッスン完了</small>${extraLink}${toggle}</div></div></li>`;
      const lessons=chapter.lessons.map(lesson=>{
        const status=lesson.done?'完了':lesson.locked?'ロック中':'学習する';
        return `<li class="kp-trail-lesson${lesson.locked?' is-locked':lesson.done?' is-done':' is-open'}" id="${esc(lesson.id)}" data-landscape="${esc(palette)}"${accordion?` data-kp-lesson-of="${esc(chapter.id)}"${hide}`:''}><a class="pre4-landmark" ${lesson.locked?'aria-disabled="true"':`href="${esc(lesson.href)}"`} aria-label="${esc(lesson.title+' · '+status)}"><span class="pre4-landmark-pin" aria-hidden="true">${lesson.locked?'🔒':lesson.done?'✓':esc(lesson.icon||'◈')}</span><span class="pre4-landmark-label"><strong>${esc(lesson.title)}</strong>${lesson.note?`<small>${esc(lesson.note)}</small>`:''}</span></a></li>`;
      }).join('');
      return head+lessons;
    }).join('');
    const picker=chapters.length>1?`<label>章へ移動 <select data-kp-chapter-jump><option value="">章を選ぶ</option>${chapters.map((c,i)=>`<option value="${esc(c.id)}">第${esc(c.number??i+1)}章 · ${esc(c.title)}</option>`).join('')}</select></label>`:'';
    return `<div class="kp-trail-guide"><span>色つきのノード：学習できる　✓ 完了　🔒 未解放</span><small>${accordion?'章の見出しを押すと、レッスンが開きます。':'各章の最初のレッスンから始められます。'}</small>${picker}</div><section class="pre4-trail kp-long-trail${accordion?' kp-chapter-accordion':''}" aria-label="${esc(label)}">${pathMarkup()}<ol class="pre4-trail-stops" role="list">${stops}</ol></section>`;
  }
  function mount(root, anchor, {inlinePanels=false}={}) {
    const trail=root.querySelector('.kp-long-trail, .pre4-trail--world');
    if(!trail)return;
    const svg=trail.querySelector(':scope > svg');
    const list=trail.querySelector(':scope > .pre4-trail-stops');
    const pins=[...list.querySelectorAll(':scope > li > .pre4-landmark > .pre4-landmark-pin')];
    const chapters=[...list.querySelectorAll(inlinePanels?':scope > li[data-kp-chapter-tone]':':scope > .kp-trail-chapter[data-kp-chapter-tone]')];
    const createSvg=name=>document.createElementNS('http://www.w3.org/2000/svg',name);
    const bands=chapters.map(row=>{
      const band=createSvg('rect');
      band.setAttribute('data-kp-chapter-tone',row.dataset.kpChapterTone);
      band.setAttribute('x','0');
      return band;
    });
    if(bands.length){const field=createSvg('g');field.classList.add('kp-chapter-fields');field.append(...bands);svg.prepend(field);}
    const paint=()=>{
      const rect=svg.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      svg.setAttribute('viewBox',`0 0 ${rect.width} ${rect.height}`);
      // Put each boundary halfway through the gap after the previous chapter's last lesson.
      const boundaries=[0,...chapters.slice(1).map(row=>{
        const next=row.getBoundingClientRect();
        let previous=row.previousElementSibling;
        while(previous?.hidden)previous=previous.previousElementSibling;
        const prev=previous.getBoundingClientRect();
        return Math.round((prev.bottom+next.top)/2-rect.top);
      }),rect.height];
      bands.forEach((band,n)=>{
        band.setAttribute('y',boundaries[n]);
        band.setAttribute('width',rect.width);
        band.setAttribute('height',Math.max(0,boundaries[n+1]-boundaries[n]));
      });
      const visiblePins=inlinePanels?pins.flatMap(pin=>{
        const panel=pin.closest('li').querySelector(':scope > .kp-pre4-stage-panel:not([hidden])');
        return panel?[pin,...panel.querySelectorAll('.kp-trail-lesson > .pre4-landmark > .pre4-landmark-pin')]:[pin];
      }):pins;
      const points=visiblePins.filter(pin=>!pin.closest('li')?.hidden).map(pin=>{const p=pin.getBoundingClientRect();const row=pin.closest('.pre4-landmark').getBoundingClientRect();const panel=inlinePanels?null:pin.closest('li').querySelector(':scope > .kp-pre4-stage-panel:not([hidden])');return [p.left-rect.left+p.width/2,p.top-rect.top+p.height/2,Math.max(0,row.height/2-23),panel?.getBoundingClientRect(),pin];});
      let d='';
      points.forEach(([x,y,approach],i)=>{
        if(!i){d=`M ${x} ${y}`;return;}
        const [a,b,departure,panel,previousPin]=points[i-1];
        // The overview trail must not cross behind an expanded lesson trail.
        if(panel){
          const head=Math.max(b,panel.top-rect.top-4);
          const tail=Math.min(y,panel.bottom-rect.top+4);
          d+=` L ${a} ${head} M ${x} ${tail} L ${x} ${y}`;
          return;
        }
        // Follow the side of a tall description before bending across to the next stop.
        const tools=inlinePanels&&previousPin.closest('.g4-subtrail')&&
          !points[i][4].closest('.g4-subtrail')?previousPin.closest('.g4-stage-panel').querySelector('.g4-chapter-tools'):null;
        const to=y-approach;
        const from=Math.max(b+departure,tools?Math.min(to-12,tools.getBoundingClientRect().bottom-rect.top):b);
        const dy=to-from;
        if(from>b)d+=` L ${a} ${from}`;
        d+=` C ${a} ${from+dy*.62}, ${x} ${to-dy*.62}, ${x} ${to}`;
        if(approach)d+=` L ${x} ${y}`;
      });
      svg.querySelectorAll('path').forEach(p=>p.setAttribute('d',d));
    };
    paint();
    const observer=window.ResizeObserver?new ResizeObserver(paint):null;
    if(observer)observer.observe(trail);else window.addEventListener('resize',paint);
    const suspend=()=>{observer?.disconnect();window.removeEventListener('resize',paint);};
    const resume=event=>{
      if(!event.persisted)return;
      if(observer)observer.observe(trail);else window.addEventListener('resize',paint);
      paint();
    };
    window.addEventListener('pagehide',suspend);
    window.addEventListener('pageshow',resume);
    const accordion=trail.classList.contains('kp-chapter-accordion');
    const setExpanded=(row,open)=>{
      const toggle=row.querySelector('.kp-chapter-toggle');
      if(!toggle)return;
      toggle.setAttribute('aria-expanded',String(open));
      for(const el of row.querySelectorAll('.kp-chapter-goal,.kp-trail-supplement'))el.hidden=!open;
      for(const lesson of trail.querySelectorAll('[data-kp-lesson-of]')){
        if(lesson.dataset.kpLessonOf===row.id)lesson.hidden=!open;
      }
    };
    if(accordion)trail.addEventListener('click',event=>{
      // Use the real button hit box, plus the chapter flag. A pseudo-element
      // expanding a text-only button can move on pointerdown when pressed
      // styling creates a containing block, losing the click on mobile.
      const hit=event.target.closest('.kp-chapter-toggle,.pre4-landmark-pin,.pre4-landmark-label');
      const row=hit?.closest('.kp-trail-chapter');
      if(!row||row.closest('.kp-long-trail')!==trail||event.target.closest('a[href]'))return;
      const toggle=row.querySelector('.kp-chapter-toggle');
      if(!toggle)return;
      setExpanded(row,toggle.getAttribute('aria-expanded')!=='true');
      paint();
    });
    const jump=id=>{
      if(!id)return;
      const node=document.getElementById(id);
      if(!node||!trail.contains(node))return;
      if(accordion){
        const row=node.classList.contains('kp-trail-chapter')?node:document.getElementById(node.dataset.kpLessonOf);
        if(row){setExpanded(row,true);paint();}
      }
      node.scrollIntoView({block:'center',behavior:'auto'});
    };
    const select=root.querySelector('[data-kp-chapter-jump]');
    if(select)select.addEventListener('change',()=>{jump(select.value);select.value='';});
    if(anchor)requestAnimationFrame(()=>jump(anchor));
    return ()=>{suspend();window.removeEventListener('pagehide',suspend);window.removeEventListener('pageshow',resume);};
  }
  window.KP_LONG_TRAIL={markup,mount,pathMarkup};
})();
