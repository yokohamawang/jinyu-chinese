const $=s=>document.querySelector(s),choices=['你','好','谢'];
const names=[['nǐ','＿好','＿们'],['hǎo','你＿','很＿'],['xiè','＿＿你','＿＿大家']];
const deck=[[0,2,1],[1,0,2],[2,1,0]];
let pos=[],stats=[],delivered=0,selected=null,drag=null,suppress=false,round=-1;
const announce=s=>$('#status').textContent=s;
function start(){
 round++;pos=[0,0,0];stats=[0,0,0];delivered=0;selected=null;
 $('#play').hidden=false;$('#finish').hidden=true;draw();
 announce('荷物を出口に引くか、荷物と出口を順に押そう。');
}
function parcel(lane,step){
 if(step>=3)return null;
 const k=deck[(lane+round)%3][step];return {k,label:names[k][(step+round)%3]};
}
function draw(){
 $('#number').textContent=delivered+' / 9';
 const lanes=$('#lanes'),gates=$('#gates');lanes.replaceChildren();gates.replaceChildren();
 pos.forEach((i,l)=>{
  const lane=document.createElement('div'),label=document.createElement('small'),rack=document.createElement('div');
  lane.className='lane';label.textContent='レーン '+(l+1);rack.className='parcels';lane.append(label,rack);lanes.append(lane);
  const item=parcel(l,i),ahead=parcel(l,i+1);
  if(!item){const end=document.createElement('small');end.textContent='搬送完了';rack.append(end);return;}
  const b=document.createElement('button');b.type='button';b.className='box';b.lang='zh-Hans';b.dataset.lane=l;b.textContent=item.label;
  b.setAttribute('aria-label','レーン '+(l+1)+'、荷物 '+item.label);
  b.setAttribute('aria-pressed',String(selected===l));
  b.onclick=()=>{if(!suppress)select(l);suppress=false;};
  b.onpointerdown=e=>{if(e.button!==0||drag)return;suppress=false;drag={lane:l,x:e.clientX,y:e.clientY,id:e.pointerId,ghost:null};b.setPointerCapture(e.pointerId);};
  b.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9){drag.ghost=document.createElement('span');drag.ghost.className='ghost';drag.ghost.lang='zh-Hans';drag.ghost.textContent=item.label;document.body.append(drag.ghost);}
   if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';}
  };
  b.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   const moved=!!drag.ghost;drag.ghost?.remove();drag=null;
   if(moved){
    suppress=true; const gate=document.elementFromPoint(e.clientX,e.clientY)?.closest('button.gate');
    if(gate)deliver(l,Number(gate.dataset.k));else select(l);
   }
  };
  b.onpointercancel=e=>{if(drag?.id===e.pointerId){drag.ghost?.remove();drag=null;}};
  rack.append(b);
  if(ahead){const q=document.createElement('span');q.className='nextbox';q.textContent='次 '+ahead.label;rack.append(q);}
 });
 choices.forEach((c,k)=>{
  const b=document.createElement('button');b.type='button';b.className='gate';b.dataset.k=k;
  const big=document.createElement('b');big.lang='zh-Hans';big.textContent=c;const small=document.createElement('small');small.textContent='届いた '+stats[k];b.append(big,small);
  b.onclick=()=>{if(selected===null){announce('先に、運ぶ荷物を選ぼう。');return;}deliver(selected,k);};gates.append(b);
 });
}
function select(l){
 selected=l;document.querySelectorAll('.box').forEach(x=>x.setAttribute('aria-pressed',String(Number(x.dataset.lane)===l)));announce('「'+parcel(l,pos[l]).label+'」は、どの出口？');
}
function deliver(l,k){
 const job=parcel(l,pos[l]);if(!job)return;
 if(job.k!==k){select(l);const box=document.querySelector('.box[data-lane="'+l+'"]');box?.classList.remove('miss');requestAnimationFrame(()=>box?.classList.add('miss'));announce('出口が違います。荷物はそのまま、もう一度。');return;}
 pos[l]++;stats[k]++;delivered++;selected=null;draw();
 document.querySelector('.gate[data-k="'+k+'"]')?.classList.add('hit');announce('✓ 「'+choices[k]+'」に届いた！');
 if(delivered===9){$('#play').hidden=true;$('#finish').hidden=false;const q=$('#totals');q.replaceChildren(...choices.map((c,i)=>{const x=document.createElement('span');x.textContent=c+' × '+stats[i];return x;}));}
}
$('#again').onclick=start;start();
if(window.parent!==window){
 const shell=$('#sort'),measure=()=>window.parent.postMessage({type:'kp-first-lesson-size',height:Math.ceil(shell.getBoundingClientRect().height)},location.origin);
 new ResizeObserver(measure).observe(shell);
}
