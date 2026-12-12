/* P19 owns the iframe lifecycle; the roadmap owns chapter progress. */
(function(){
 'use strict';
 let frame=null;
 function stop(){if(frame)frame.remove();frame=null;}
 function open(){
  stop();const host=document.getElementById('kidsNeutralToneLesson');if(!host)return;
  frame=document.createElement('iframe');frame.className='kp-light-studio-frame';frame.title='音のスタジオ：軽声のひみつ';
  frame.setAttribute('allow','autoplay');frame.src='./games/light-tone-studio/index.html?v=301.719';
  host.appendChild(frame);
 }
 window.addEventListener('koepandaP19Open',open);window.addEventListener('koepandaP19Stop',stop);
 window.addEventListener('message',event=>{
  if(!frame||event.origin!==location.origin||event.source!==frame.contentWindow)return;
  const data=event.data;if(!data||typeof data!=='object')return;
  if(data.type==='kp-light-studio-height'&&Number.isFinite(data.height)&&data.height>=220&&data.height<=1300){
   frame.style.height=(Math.ceil(data.height)+1)+'px';
  }
  if(data.type==='kp-light-studio-complete'){
   try{localStorage.setItem('koepandaNeutralP19Complete','1');}catch(_){return;}
   window.KP_PINYIN_CHAPTER_STATE?.refresh?.();
  }
 });
})();
