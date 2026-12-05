/* Only the first Hanzi station uses this view. Original lesson state remains authoritative. */
(()=>{
 'use strict';
 const route=document.getElementById('pre4Route');if(!route)return;
 const panel=document.createElement('section');panel.className='kp-first';panel.hidden=true;
 panel.innerHTML='<div class="kp-first-title"><strong>你・好・谢の駅</strong><small id="kpFirstMode"></small></div><div class="kp-first-toolbar"><button type="button" id="kpFirstBack">学習ロード</button><nav class="kp-first-modes" aria-label="学習モード"><button type="button" data-new-mode="town">ことばの町</button><button type="button" data-new-mode="workshop">漢字工房</button></nav></div><div class="kp-first-slot"></div><p class="kp-first-status" role="status"></p><div class="kp-first-test"><button id="kpFirstRetry" hidden>もう一度保存</button><button id="kpFirstTest" hidden>ミニテストへ</button><button id="kpFirstLegacy" hidden>もとの学習画面</button></div>';
 route.after(panel);
 const btns=[...panel.querySelectorAll('[data-new-mode]')],slot=panel.querySelector('.kp-first-slot');
 const back=panel.querySelector('#kpFirstBack'),testButton=panel.querySelector('#kpFirstTest'),nav=panel.querySelector('nav'),retry=panel.querySelector('#kpFirstRetry'),old=panel.querySelector('#kpFirstLegacy'),msg=panel.querySelector('.kp-first-status');
 const flow=()=>window.KP_HANZI_FIRST_STUDY;
 let scope=null,reviews=null,test=null,frame=null,mode='',returning=false;
 function fitFrame(){
  if(!frame||panel.hidden||mode==='sort')return;
  const chrome=slot.getBoundingClientRect().top+window.scrollY;
  const height=Math.max(245,Math.floor((window.visualViewport?.height||window.innerHeight)-chrome-12));
  frame.contentWindow?.postMessage({type:'kp-first-lesson-viewport',height},location.origin);
 }
 function setMode(which){
  if(panel.hidden||mode===which||!['town','workshop','sort'].includes(which)||reviews&&which!=='town')return;
  mode=which;
  for(const b of btns)b.setAttribute('aria-pressed',String(b.dataset.newMode===which));
  if(frame)frame.remove();
  frame=document.createElement('iframe');frame.className='kp-first-frame';frame.title={town:'ことばの町',workshop:'漢字工房',sort:'郵便分けゲーム'}[which];
  frame.setAttribute('allow','autoplay');
  frame.src='./games/hanzi-station/'+which+'/index.html'+(reviews?'?review=1':'');
  frame.addEventListener('load',fitFrame);slot.append(frame);
  window.scrollTo({top:0,left:0,behavior:'instant'});
 }
 function close(){
  if(frame)frame.remove();
  frame=null;mode='';scope=null;reviews=null;test=null;panel.hidden=true;
  document.body.classList.remove('kp-first-active');
 }
 function showReady(){testButton.hidden=panel.hidden||!!reviews||!flow()?.ready();}
 async function saveFeedback(event){
  const capture=scope;
  const ok=await (event?flow()?.review(event):flow()?.save());
  if(capture!==scope||panel.hidden)return;
  retry.hidden=!!ok;
  msg.textContent=ok?'':'まちがいを保存できません。通信を確認して、もう一度保存してください。';
 }
 async function leave(next){
  if(returning||panel.hidden)return;
  returning=true;back.disabled=true;
  try{
   const save=await flow()?.save();
   if(!save){msg.textContent='まちがいを保存できません。通信を確認してください。';retry.hidden=false;return;}
   const backToRoute=document.getElementById('backToPre4Route');
   await backToRoute?.onclick?.();
   if(typeof next==='function')next();
  }finally{returning=false;back.disabled=false;}
 }
 back.onclick=()=>leave();
 retry.onclick=()=>saveFeedback();
 testButton.onclick=()=>{if(flow()?.ready()&&test)leave(test);};
 old.onclick=()=>close();
 btns.forEach(b=>b.onclick=()=>setMode(b.dataset.newMode));
 window.addEventListener('resize',fitFrame);
 window.visualViewport?.addEventListener('resize',fitFrame);
 window.addEventListener('kp:leave-hanzi-lesson',close);
 window.addEventListener('kp:hanzi-stage-updated',showReady);
 window.addEventListener('message',e=>{
  if(!frame||panel.hidden||e.source!==frame.contentWindow||e.origin!==location.origin||scope!==window.KP_HANZI_SCOPE)return;
  const m=e.data;
  if(m?.type==='kp-first-lesson-size'&&Number.isFinite(m.height)&&m.height>=100&&m.height<=1200){
   const h=(Math.ceil(m.height)+2)+'px';if(frame.style.height!==h)frame.style.height=h;
  }else if(m?.type==='kp-first-lesson-ready'&&mode==='town'&&reviews){
   frame.contentWindow.postMessage({type:'kp-first-lesson-review',rows:reviews},location.origin);
  }else if(m?.type==='kp-first-practice'&&mode==='town'){
   if(m.event?.action==='retry'&&!reviews?.some(r=>r.word===m.event.word&&r.kind===m.event.kind&&r.variant===m.event.variant))return;
   void saveFeedback(m.event);
  }else if(m?.type==='kp-first-stage'&&!reviews){
   if((mode==='town'&&m.stage===1)||(mode==='workshop'&&(m.stage===2||m.stage===3)))flow()?.stage(m.char,m.stage);
  }else if(m?.type==='kp-first-lesson-open'){
   if(m.mode==='test'&&mode==='workshop'&&flow()?.ready()&&test)leave(test);
   if(m.mode==='workshop'&&mode==='town')setMode('workshop');
   if(m.mode==='sort'&&mode==='town')setMode('sort');
   if(m.mode==='town'&&mode==='sort')setMode('town');
   if(m.mode==='route'&&mode==='town'&&reviews)leave();
  }
 });
 window.KP_HANZI_FIRST_STATION={
  open({onTest,townReviews}){
   scope=window.KP_HANZI_SCOPE;
   if(scope?.lessonId!=='pre4-u01-l01'||scope.testUnlocked||!flow())return false;
   reviews=townReviews?.length?townReviews:null;
   test=onTest;
   nav.hidden=!!reviews;old.hidden=!!reviews;msg.textContent='';retry.hidden=true;
   panel.querySelector('#kpFirstMode').textContent=reviews?'まちがい復習':'あいさつ広場';
   panel.hidden=false;document.body.classList.add('kp-first-active');setMode('town');showReady();return true;
  }
 };
})();
