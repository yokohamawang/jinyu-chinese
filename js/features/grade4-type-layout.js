/* Keep punctuation and its neighboring word in one line without touching lookup text. */
(()=>{
 'use strict';
 const content='.g4-cn,.chinese-line,.gd-clue [lang^="zh"],.g4-study-vocab dt [lang^="zh"],.g4-photo-demo-caption [lang^="zh"]';
 const open=new Set(Array.from('（「『《【'));
 const close=new Set(Array.from('。，、？！：；…）」』》】'));
 let queued=false;
 // Authored word cues also provide exact word boundaries for these lesson lines.
 // Keep each word and its ruby together without changing accessible text or lookup targets.
 const han=/^\p{Script=Han}+$/u;
 function packAuthoredWords(line){
  if(!line.closest('.g4-photo-learn,.g4-scene-question'))return;
  const raw=Array.from(line.querySelectorAll('[data-hanzi]')).map(n=>n.dataset.hanzi).join('').replace(/[^\p{Script=Han}]/gu,'');
  const all=window.KP_G4_EXTRA_WORD_CUES;
  if(!raw||!all||line.querySelector('[data-g4-authored-wrap]'))return;
  const words=Object.values(all).find(cue=>cue.map(row=>row[0]).join('')===raw);
  if(!words)return;
  let offset=0;
  const cells=[...line.children].map(node=>{
   const atoms=node.hasAttribute('data-hanzi')?[node]:[...node.querySelectorAll('[data-hanzi]')];
   const size=atoms.filter(n=>han.test(n.dataset.hanzi)).reduce((a,n)=>a+n.dataset.hanzi.length,0);
   const start=offset;offset+=size;
   return {node,start,end:offset};
  }).filter(cell=>cell.end>cell.start);
  if(offset!==raw.length)return;
  offset=0;
  for(const [word] of words){
   const start=offset;offset+=word.length;
   const groupCells=cells.filter(cell=>cell.start>=start&&cell.end<=offset);
   if(groupCells.length<2||groupCells[0].start!==start||groupCells.at(-1).end!==offset)continue;
   const nodes=groupCells.map(cell=>cell.node);
   if(nodes.some((n,i)=>i&&nodes[i-1].nextElementSibling!==n))continue;
   const group=document.createElement('span');
   group.className='g4-punct-pack';group.dataset.g4AuthoredWrap='';
   nodes[0].before(group);group.append(...nodes);
  }
 }
 function layout(){
  queued=false;
  document.querySelectorAll(content).forEach(line=>{
   packAuthoredWords(line);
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
