/* Reflect direct touch immediately, including Safari, without intercepting taps or scroll. */
(()=>{
 'use strict';
 const pressable='.g4-study-vocab button,.g4-sentence-listen,.gd-game button,#lesson button,#lesson .return,.g4-go,.g4-pinyin-switch,.g4-lesson-char-choices button,.g4-part-menu a,.g4-card .choices>button,.g4-card button.g4-fixed-listen,.g4-photo-learn button.g4-photo-demo-btn';
 let down;
 const clear=()=>{down?.node.classList.remove('g4-touch-down');down=null;};
 const options={capture:true,passive:true};
 document.addEventListener('pointerdown',event=>{
  clear();
  if(event.pointerType==='mouse'||!event.isPrimary)return;
  const node=event.target.closest?.(pressable);
  if(!node||node.matches(':disabled,[aria-disabled="true"]'))return;
  down={id:event.pointerId,node,x:event.clientX,y:event.clientY};
  node.classList.add('g4-touch-down');
 },options);
 document.addEventListener('pointermove',event=>{
  if(event.pointerId===down?.id&&Math.hypot(event.clientX-down.x,event.clientY-down.y)>9)clear();
 },options);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,event=>{
  if(event.pointerId===down?.id)clear();
 },options);
 window.addEventListener('pagehide',clear);
})();
