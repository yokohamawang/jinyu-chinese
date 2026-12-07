/* Static Mandarin for the original Hanzi course. Uses regular media on iOS. */
(function(){
 'use strict';
 const assetRoot=new URL('../../',document.currentScript.src);

 const retain=new Map();
 let playing;
 const normalize=t=>String(t??'').trim().replace(/[。！？.!?]+$/u,'');
 function urlFor(key){
  const item=window.KP_HANZI_MEDIA_RECORDINGS?.[key];
  if(!item)return null;
  if(item[0]==='/')return new URL(item.slice(1),assetRoot).href;
  if(retain.has(key)){const u=retain.get(key);retain.delete(key);retain.set(key,u);return u;}
  const bytes=Uint8Array.from(atob(item),c=>c.charCodeAt(0));
  const url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));retain.set(key,url);
  if(retain.size>35){const oldest=retain.keys().next().value;URL.revokeObjectURL(retain.get(oldest));retain.delete(oldest);}
  return url;
 }
 function stop(){
  const op=playing;if(!op)return;
  playing=null;op.active=false;clearTimeout(op.timer);
  if(op.clip){op.clip.onended=op.clip.onerror=op.clip.onplaying=null;op.clip.pause();}
  window.KP_COURSE_NARRATION?.stop();
  op.options.onStop?.();
 }
 function play(text,options={}){
  stop();const key=normalize(text);if(!key)return ()=>{};
  const op={active:true,clip:null,options,timer:null};playing=op;
  function finish(error){
   if(!op.active||playing!==op)return;
   playing=null;op.active=false;clearTimeout(op.timer);
   if(op.clip){op.clip.onended=op.clip.onerror=op.clip.onplaying=null;if(error)op.clip.pause();}
   if(error)options.onError?.();else options.onEnd?.();
  }
  const close=()=>{if(playing===op)stop();};
  try{
   const href=urlFor(key);
   if(href){
    window.KP_AUDIO_SESSION?.preparePlayback();
    const clip=new Audio(href);op.clip=clip;clip.preload='auto';clip.playsInline=true;
    clip.onplaying=()=>{if(op.active)options.onStart?.();};
    clip.onended=()=>finish(false);clip.onerror=()=>finish(true);
    op.timer=setTimeout(()=>finish(true),9000);
    clip.play().catch(()=>finish(true));return close;
   }
   if(!window.KP_COURSE_NARRATION){finish(true);return close;}
   let failed=false;
   window.KP_COURSE_NARRATION.play(String(text).trim(),{rate:.87,singleWord:Array.from(key).length===1,
    onStart:options.onStart, onEnd:()=>{queueMicrotask(()=>{if(!failed)finish(false);});},
    onError:()=>{failed=true;finish(true);}
   });
  }catch{finish(true);}
  return close;
 }
 window.KP_HANZI_LESSON_VOICE={play,stop};
 window.addEventListener('pagehide',()=>{stop();for(const u of retain.values())URL.revokeObjectURL(u);retain.clear();});
})();
