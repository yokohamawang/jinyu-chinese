/* The first four Hanzi stations share this view. Original lesson state remains authoritative. */
(()=>{
 'use strict';
 const route=document.getElementById('pre4Route');if(!route)return;
 const panel=document.createElement('section');panel.className='kp-first';panel.hidden=true;
 panel.innerHTML='<div class="kp-first-title"><strong>你・好・谢の駅</strong><small id="kpFirstMode"></small></div><div class="kp-first-toolbar"><button type="button" id="kpFirstBack">学習ロード</button><nav class="kp-first-modes" aria-label="学習モード"><button type="button" data-new-mode="town">ことばの町</button><button type="button" data-new-mode="workshop">漢字工房</button></nav></div><div class="kp-first-slot"></div><p class="kp-first-status" role="status"></p><div class="kp-first-test"><button id="kpFirstRetry" hidden>もう一度保存</button><button id="kpFirstTest" hidden>ミニテストへ</button></div>';
 route.after(panel);
 const btns=[...panel.querySelectorAll('[data-new-mode]')],slot=panel.querySelector('.kp-first-slot');
 const back=panel.querySelector('#kpFirstBack'),testButton=panel.querySelector('#kpFirstTest'),nav=panel.querySelector('nav'),retry=panel.querySelector('#kpFirstRetry'),msg=panel.querySelector('.kp-first-status');
 const flow=()=>window.KP_HANZI_FIRST_STUDY;
 const names={'pre4-u01-l01':'你・好・谢の駅','pre4-u01-l02':'不・客・气の駅','pre4-u01-l03':'对・起・再の駅','pre4-u01-l04':'见の駅'};
 const second=()=>scope?.lessonId==='pre4-u01-l02';
 const third=()=>scope?.lessonId==='pre4-u01-l03';
 const fourth=()=>scope?.lessonId==='pre4-u01-l04';
 let scope=null,reviews=null,test=null,frame=null,mode='',returning=false,customDeck=null,frameTimer=null;
 function setMode(which){
  if(panel.hidden||mode===which||!['town','workshop','sort'].includes(which)||reviews&&which!=='town')return;
  mode=which;
  for(const b of btns)b.setAttribute('aria-pressed',String(b.dataset.newMode===which));
  clearTimeout(frameTimer);if(frame)frame.remove();
  frame=document.createElement('iframe');frame.className='kp-first-frame';frame.title={town:'ことばの町',workshop:'漢字工房',sort:'小音の郵便局'}[which];
  frame.setAttribute('allow','autoplay');
  frame.src='./games/hanzi-station/'+(which==='sort'?'post':which)+'/index.html?v='+(which==='town'?(reviews?(fourth()?'301.584':second()?'301.586':'301.579'):(third()?'301.709':'301.677')):which==='workshop'?'301.575':'301.577')+(which==='sort'?'':fourth()?'&station=04':third()?'&station=03':second()?'&station=02':'')+(reviews?'&review=1':'');
  // Bust only the adapted Town page; Workshop and the approved first four stay on their existing paths.
  if(customDeck){
   frame.src='./games/hanzi-station/'+which+'/index.html?v='+(which==='town'?'301.709':'301.691')+'&deck='+encodeURIComponent(scope.lessonId);
   const active=frame;
   clearTimeout(frameTimer);
   frameTimer=setTimeout(()=>{
     if(frame!==active||panel.hidden)return;
     msg.textContent='教習を読み込めませんでした。';
     const button=document.createElement('button');button.type='button';button.textContent='もう一度読み込む';
     button.onclick=()=>{msg.textContent='';const retryMode=mode;mode='';setMode(retryMode);};
     msg.append(' ',button);
   },10000);
  }
  slot.append(frame);
  window.scrollTo({top:0,left:0,behavior:'instant'});
 }
 function close(){
  clearTimeout(frameTimer);if(frame)frame.remove();
  customDeck=null;frame=null;mode='';scope=null;reviews=null;test=null;panel.hidden=true;
  document.body.classList.remove('kp-first-active');
 }
 function showReady(){testButton.hidden=panel.hidden||!!scope?.stationPreview||!!reviews||!flow()?.ready();}
 async function saveFeedback(event){
  const capture=scope;
  if(capture?.stationPreview)return;
  const ok=await (event?flow()?.review(event):flow()?.save());
  if(capture!==scope||panel.hidden)return;
  retry.hidden=!!ok;
  msg.textContent=ok?'':'まちがいを保存できません。通信を確認して、もう一度保存してください。';
 }
 async function leave(next){
  if(returning||panel.hidden)return;
  returning=true;back.disabled=true;
  try{
   const save=scope?.stationPreview||await flow()?.save();
   if(!save){msg.textContent='まちがいを保存できません。通信を確認してください。';retry.hidden=false;return;}
   const backToRoute=document.getElementById('backToPre4Route');
   await backToRoute?.onclick?.();
   if(typeof next==='function')next();
  }finally{returning=false;back.disabled=false;}
 }
 back.onclick=()=>leave();
 retry.onclick=()=>saveFeedback();
 testButton.onclick=()=>{if(flow()?.ready()&&test)leave(test);};
 btns.forEach(b=>b.onclick=()=>setMode(b.dataset.newMode));
 window.addEventListener('kp:leave-hanzi-lesson',close);
 window.addEventListener('kp:hanzi-stage-updated',showReady);
 window.addEventListener('message',e=>{
  if(!frame||panel.hidden||e.source!==frame.contentWindow||e.origin!==location.origin||scope!==window.KP_HANZI_SCOPE)return;
  const m=e.data;
  if(m?.type==='kp687-deck-request'&&customDeck){
   if(m.lessonId!==scope.lessonId||m.view!==mode)return;
   frame.contentWindow.postMessage({type:'kp687-deck',lessonId:scope.lessonId,
     title:scope.lessonTitle,rows:customDeck,preview:!!scope.stationPreview},location.origin);
   return;
  }
  if(m?.type==='kp687-deck-ready'&&customDeck){clearTimeout(frameTimer);msg.textContent='';return;}
  if((m?.type==='kp-first-lesson-size'||mode==='sort'&&m?.type==='kp-post-size')&&Number.isFinite(m.height)&&m.height>=100&&m.height<=1200){
   const h=(Math.ceil(m.height)+2)+'px';if(frame.style.height!==h)frame.style.height=h;
  }else if(m?.type==='kp-first-lesson-ready'&&mode==='town'&&reviews){
   frame.contentWindow.postMessage({type:'kp-first-lesson-review',rows:reviews},location.origin);
  }else if(m?.type==='kp-first-practice'&&mode==='town'&&!customDeck){
   if(m.event?.action==='retry'&&!reviews?.some(r=>r.word===m.event.word&&r.kind===m.event.kind&&r.variant===m.event.variant))return;
   void saveFeedback(m.event);
  }else if(m?.type==='kp-first-stage'&&!reviews&&!scope?.stationPreview){
   if((mode==='town'&&m.stage===1)||(mode==='workshop'&&(m.stage===2||m.stage===3)))flow()?.stage(m.char,m.stage);
  }else if(m?.type==='kp-first-lesson-open'){
   if(m.mode==='test'&&mode==='workshop'&&!scope?.stationPreview&&flow()?.ready()&&test)leave(test);
   if(m.mode==='workshop'&&mode==='town')setMode('workshop');
   if(!customDeck&&m.mode==='sort'&&mode==='town')setMode('sort');
   if(m.mode==='town'&&mode==='sort')setMode('town');
   if(m.mode==='route'&&mode==='town'&&reviews)leave();
  }
 });
 window.KP_HANZI_FIRST_STATION={
  open({onTest,townReviews}){
   scope=window.KP_HANZI_SCOPE;
   if(!scope?.lessonId||!flow())return false;
   const standard=Object.hasOwn(names,scope.lessonId);
   customDeck=standard?null:flow()?.deck(scope);
   if(!standard&&customDeck?.length!==scope.characters.length)return false;
   panel.querySelector('.kp-first-title strong').textContent=standard?names[scope.lessonId]:scope.lessonTitle;
   scope.stationPreview=!!scope.testUnlocked;
   const townButton=btns.find(b=>b.dataset.newMode==='town');
   townButton.textContent=customDeck?'ことばを学ぶ':fourth()?'ことばの船着き場':third()?'ことばの広場':second()?'ことばの案内所':'ことばの町';
   reviews=townReviews?.length?townReviews:null;
   test=onTest;
   nav.hidden=!!reviews;msg.textContent='';retry.hidden=true;
   panel.querySelector('#kpFirstMode').textContent=scope.stationPreview?'テストモード · 記録なし':reviews?'まちがい復習':customDeck?scope.title:fourth()?'復習：起・再 ／ 新しい字：见':third()?'「ごめんね」と「またね」':second()?'お客さんを迎えよう':'あいさつ広場';
   panel.hidden=false;document.body.classList.add('kp-first-active');setMode('town');showReady();return true;
  }
 };
})();
