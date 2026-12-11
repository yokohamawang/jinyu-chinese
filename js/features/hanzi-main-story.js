/* Read-only visual enhancement for the native Hanzi teaching card. */
(()=>{
 'use strict';
 const main=document.getElementById('pre4Learning');
 const title=document.querySelector('#pre4Learning .pre4-learning-nav');
 const map=window.KP_HANZI_MAIN_STORY_MAP;
 const routeBack=document.getElementById('backToPre4Route'), routeTitle=document.getElementById('pre4LessonProgress');
 const defaultBack=routeBack?.textContent;
 if(!main||!title||!map)return;
 const fig=document.createElement('figure');
 fig.className='kp684-main-story';fig.hidden=true;
 fig.setAttribute('aria-label','漢字を使う場面');
 fig.innerHTML='<div class="kp684-main-art"><div class="kp685-scene-frame"><img class="kp684-main-image" alt="" decoding="async"><img class="kp684-main-cast" alt="" decoding="async" hidden><div class="kp684-main-clock" aria-hidden="true" hidden></div></div><span class="kp684-main-badge">漢字を使う場面</span></div><figcaption><span class="kp684-main-roman" hidden></span><div class="kp684-main-line" lang="zh-Hans"></div><span class="kp684-main-ja" lang="ja"></span></figcaption>';
 title.after(fig);
 const art=fig.querySelector('.kp684-main-art'), image=fig.querySelector('.kp684-main-image'), cast=fig.querySelector('.kp684-main-cast'), clock=fig.querySelector('.kp684-main-clock');
 const sentence=fig.querySelector('.kp684-main-line'), roman=fig.querySelector('.kp684-main-roman'), ja=fig.querySelector('.kp684-main-ja');
 let active=null, activeScope=null;
 const drawClock=xy=>{
  clock.hidden=!xy;
  if(!xy){art.style.removeProperty('--kp685-clock-anchor');return;}
  const [x,y,d,h,m]=xy;
  art.style.setProperty('--kp685-clock-anchor',-Math.max(32,Math.min(68,y))+'%');
  clock.style.cssText='left:'+x+'%;top:'+y+'%;width:'+d+'%';
  const ticks=Array.from({length:12},(_,n)=>'<path d="M50 14v'+(n%3===0?8:4)+'" transform="rotate('+(n*30)+' 50 50)"/>').join('');
  clock.innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="#553018"/><circle cx="50" cy="50" r="46" fill="#c88c49"/><circle cx="50" cy="50" r="41" fill="#f6e5bc"/><g stroke="#6c4626" stroke-width="2.1" stroke-linecap="round">'+ticks+'</g><g stroke="#432c1c" stroke-linecap="round"><path d="M50 50V28" stroke-width="5" transform="rotate('+(h*30+m/2)+' 50 50)"/><path d="M50 50V19" stroke-width="3" transform="rotate('+(m*6)+' 50 50)"/></g><circle cx="50" cy="50" r="3" fill="#432c1c"/></svg>';
 };
 const reveal=img=>{img.style.removeProperty('visibility');};
 image.addEventListener('load',()=>{if(active){reveal(image);art.removeAttribute('data-picture-error');}});
 image.addEventListener('error',()=>{if(active)art.setAttribute('data-picture-error','');});
 cast.addEventListener('load',()=>reveal(cast));
 const load=(img,src)=>{
  if(img.getAttribute('src')===src)return;
  // Don't show the previous character's scene while its replacement loads.
  img.style.visibility='hidden';
  img.src=src;
  if(img.complete&&img.naturalWidth)reveal(img);
 };
 function show(scope,ch){
  const id=/^pre4-u(\d{2})-l(\d{2})$/.exec(scope?.lessonId||'');
  const data=id&&!scope.launchTest&&!main.hasAttribute('data-route-quiz')&&map[id[1]+'-'+id[2]]?.[ch];
  if(!data){
   if(activeScope&&routeBack)routeBack.textContent=defaultBack;
   active=activeScope=null;fig.hidden=true;
   document.body.classList.remove('kp685-main-study');
   return;
  }
  if(activeScope!==scope){
   activeScope=scope;
   if(routeBack)routeBack.textContent='‹ 学習ロード';
   if(routeTitle&&scope.lessonTitle)routeTitle.textContent=scope.lessonTitle;
   document.body.classList.add('kp685-main-study');
   // Only reset scroll on entrance. Do not fight users scrolling or switching glyphs.
   window.scrollTo({top:0,left:0,behavior:'instant'});
   requestAnimationFrame(()=>{
    if(activeScope===scope&&!main.hidden)window.scrollTo({top:0,left:0,behavior:'instant'});
   });
  }
  active=data;
  fig.querySelector('.kp684-main-badge').textContent=scope.reviewCharacters?.includes(ch)
    ? '復習 · 漢字を使う場面':'漢字を使う場面';
  art.toggleAttribute('data-reel',!!data.tile);
  if(data.tile){art.style.setProperty('--kp684-x',String(data.tile[0]));art.style.setProperty('--kp684-y',String(data.tile[1]));}
  load(image,data.src);
  cast.hidden=!data.cast;
  if(data.cast)load(cast,data.cast);
  drawClock(data.clock);
  ja.textContent=data.ja;
  roman.textContent=data.py||'';
  roman.hidden=!data.py;
  if(data.ruby?.length===Array.from(data.zh).length){
   const fragment=document.createDocumentFragment();
   Array.from(data.zh).forEach(( glyph,i)=>{
    const accent=glyph===ch?document.createElement('em'):document.createTextNode(glyph);
    if(glyph===ch)accent.textContent=glyph;
    if(data.ruby[i]){const wrapper=document.createElement('ruby'),rt=document.createElement('rt');rt.textContent=data.ruby[i];wrapper.append(accent,rt);fragment.append(wrapper);}
    else fragment.append(accent);
   });
   sentence.replaceChildren(fragment);
  }else sentence.replaceChildren(...Array.from(data.zh,glyph=>{
   if(glyph!==ch)return document.createTextNode(glyph);
   const em=document.createElement('em');em.textContent=glyph;return em;
  }));
  art.toggleAttribute('data-picture-error',image.complete&&!image.naturalWidth);
  fig.hidden=false;
 }
 window.KP_HANZI_MAIN_STORY={show};
 window.addEventListener('kp:leave-hanzi-lesson',()=>show(null,''));
})();
