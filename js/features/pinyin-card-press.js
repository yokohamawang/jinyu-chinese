(function(){
 const selector='#kidsCourse :is(#initialsLetterGrid,#dtnlLetterGrid,#gkhLetterGrid,#jqxLetterGrid,#zhrLetterGrid,#zcsLetterGrid,#cpvLetterGrid,#cpoLetterGrid,#cpnLetterGrid,#nsvLetterGrid,#bnvLetterGrid)>button';
 let pressed=null, pointer=null, generation=0;
 function clear(){generation++;pressed?.classList.remove('kp-model-pressed');pressed=null;pointer=null;}
 document.addEventListener('pointerdown',e=>{if(e.isPrimary===false||e.button!==0)return;const card=e.target.closest?.(selector);if(!card||card.disabled)return;clear();pressed=card;pointer=e.pointerId;card.classList.add('kp-model-pressed');},true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{if(e.pointerId===pointer)clear()},true);
 document.addEventListener('click',e=>{const card=e.target.closest?.(selector);if(!card||card.disabled)return;clear();pressed=card;card.classList.add('kp-model-pressed');const token=generation;setTimeout(()=>{if(token===generation&&pressed===card&&pointer===null)clear()},180);},true);
 window.addEventListener('blur',clear);window.addEventListener('pagehide',clear);
})();
