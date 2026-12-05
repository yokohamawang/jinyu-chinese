/* Owns P21's iframe and hands completed full rounds to the existing results flow. */
(function(){
 'use strict';
 const skill={
  b:'initial-b-p',p:'initial-b-p',z:'initial-z-zh',zh:'initial-z-zh',an:'final-an-ang',ang:'final-an-ang',in:'final-in-ing',ing:'final-in-ing',
  yin:'whole-yin-ying',ying:'whole-yin-ying',zhi:'whole-zhi-zi',chi:'whole-chi-ci',mama:'neutral',baba:'neutral',xuexi:'neutral',xuexiao:'neutral',
  bo1:'two-onset',po1:'two-onset',mo1:'two-onset',fo1:'two-onset',gua:'three-medial',huo:'three-medial',jia:'three-final',qiao:'three-final',
  tone2:'tone-23',tone3:'tone-23',xu:'spelling',qu:'spelling',liu:'spelling',gui:'spelling',nihao:'sandhi',henhao:'sandhi'
 };
 let frame=null, pendingReward=null;
 function stop(){frame?.remove();frame=null;pendingReward=null;}
 function open(){
  stop();const host=document.getElementById('kidsFinalPinyinExam');if(!host)return;
  frame=document.createElement('iframe');frame.className='kp-master-frame';frame.title='ピンインマスター：最終テスト';
  frame.allow='autoplay';frame.src='./games/pinyin-master/index.html?v=301.551';
  host.appendChild(frame);
 }
 function trigger(name,detail){window.dispatchEvent(new CustomEvent(name,{detail}));}
 window.addEventListener('koepandaP21Open',open);
 window.addEventListener('koepandaP21Stop',stop);
 window.addEventListener('koepandaP21Back',()=>{
  if(!frame?.contentDocument?.querySelector('#app')?.dataset.mode){trigger('koepandaP21Leave');return;}
  frame.contentWindow?.postMessage({type:'kp-master-request-leave'},location.origin);
 });
 window.addEventListener('message',e=>{
  if(!frame||e.origin!==location.origin||e.source!==frame.contentWindow||frame.parentElement?.hidden)return;
  const d=e.data;if(!d||typeof d!=='object')return;
  if(d.type==='kp-master-height'&&Number.isFinite(d.height)&&d.height>=200&&d.height<=3000)frame.style.height=(Math.ceil(d.height)+1)+'px';
  if(d.type==='kp-master-top')window.scrollTo({top:0,left:0,behavior:'instant'});
  if(d.type==='kp-master-leave')trigger('koepandaP21Leave');
  if(d.type==='kp-master-score'&&d.total===12&&Number.isInteger(d.score)&&d.score>=0&&d.score<=12){
   const perfect=d.score===12;
   const config={score:d.score,total:12,title:perfect?'全問正解！':'最後までできたね！',kicker:'最終テスト',message:perfect?'小音も大よろこび！ よくがんばりました。':'間違えた問題を、小音ともう一度練習しよう。'};
   pendingReward=perfect?null:config;
   if(perfect){
    try{localStorage.setItem('koepandaFinalP21Complete','1');}catch(_){}
    trigger('koepandaCompoundProgressChanged');
    window.koepandaQueueResultCelebration?.(config,120);
   }
  }
  if(d.type==='kp-master-reward'&&pendingReward){
   window.koepandaQueueResultCelebration?.(pendingReward,0);pendingReward=null;
  }
  if(d.type==='kp-master-focus'&&Array.isArray(d.keys)){
   const keys=[...new Set(d.keys.slice(0,12).filter(k=>typeof k==='string'&&Object.hasOwn(skill,k)).map(k=>skill[k]))];
   if(keys.length&&window.koepandaOpenPinyinUnit?.('P18'))trigger('koepandaP18ExamFocus',keys);
  }
 });
})();
