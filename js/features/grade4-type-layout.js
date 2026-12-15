/* Keep punctuation and its neighboring word in one line without touching lookup text. */
(()=>{
 'use strict';
 const content='.g4-cn,.chinese-line,.gd-clue [lang^="zh"],.g4-study-vocab dt [lang^="zh"]';
 const open=new Set(Array.from('（「『《【'));
 const close=new Set(Array.from('。，、？！：；…）」』》】'));
 let queued=false;
 function layout(){
  queued=false;
  document.querySelectorAll(content).forEach(line=>{
   for(const mark of [...line.children]){
    const glyph=mark.dataset.hanzi;
    if(!open.has(glyph)&&!close.has(glyph))continue;
    const leading=open.has(glyph),next=leading?mark.nextElementSibling:mark.previousElementSibling;
    if(!next||next.matches('.g4-embedded-py,.g4-pinyin-note'))continue;
    if(next.classList.contains('g4-punct-pack')){
     if(leading)next.prepend(mark);else next.append(mark);
     continue;
    }
    const group=document.createElement('span');group.className='g4-punct-pack';
    const first=leading?mark:next;
    first.before(group);group.append(first,leading?next:mark);
   }
  });
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(layout);}}
 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
 schedule();
})();
