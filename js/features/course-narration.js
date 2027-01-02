/* Fixed lesson recordings for Pre-4/4. Native Mandarin only for unrecorded text. */
(function(){
 'use strict';
 const base=new URL('../../assets/audio/course-lessons/',document.currentScript.src);
 const recordings=window.KP_COURSE_CLIPS||Object.create(null);
 const packs=new Map(), decoded=new Map();
 const clean=text=>String(text??'').trim().normalize('NFC');
 const variants=new Map();
 const endMark=/[。！？.!?]+$/u;
 for(const [line,clip] of Object.entries(recordings)){
  if(!endMark.test(line))continue;
  const stem=line.replace(endMark,'');
  variants.set(stem,variants.has(stem)?null:clip);
 }
 const lookup=text=>{
  const val=clean(text);
  return recordings[val]||(!endMark.test(val)&&variants.get(val))||null;
 };
 let context,active;
 function own(op){return active===op&&!op.stopped;}
 function finish(op,error=false){
  if(!own(op))return;
  active=null;op.stopped=true;clearTimeout(op.timer);
  op.source=null;op.utterance=null;op.callbacks.onEnd?.();
  if(error)op.callbacks.onError?.();
 }
 function stop(){
  const op=active;if(!op)return;
  active=null;op.stopped=true;clearTimeout(op.timer);
  if(op.source){op.source.onended=null;try{op.source.stop();}catch{}}
  if(op.utterance){
   op.utterance.onstart=op.utterance.onend=op.utterance.onerror=op.utterance.onboundary=null;
   const synth=window.speechSynthesis;
   if(synth&&(synth.speaking||synth.pending))synth.cancel();
   window.KP_TEACHER_SPEECH?.stop();
  }
  op.callbacks.onEnd?.();
 }
 function native(op,text){
  const synth=window.speechSynthesis;
  if(!synth||!window.SpeechSynthesisUtterance){finish(op,true);return;}
  let u,started=false,ticks=0;
  try{
   u=new SpeechSynthesisUtterance(text);op.utterance=u;
   u.lang='zh-CN';u.rate=op.callbacks.rate??.9;
   const voices=synth.getVoices(),chinese=voices.filter(v=>/^zh(?:[-_]|$)/i.test(v.lang));
   u.voice=chinese.find(v=>/^zh[-_](?:CN|Hans)/i.test(v.lang)&&v.localService)||
     chinese.find(v=>/^zh[-_](?:CN|Hans)/i.test(v.lang))||chinese.find(v=>!/^zh[-_](?:HK|YUE)/i.test(v.lang))||null;
   if(voices.length&&!u.voice){finish(op,true);return;}
   if(synth.paused)synth.resume();
   u.onstart=()=>{
    if(!own(op))return;started=true;clearTimeout(op.timer);op.callbacks.onStart?.();
    const max=Date.now()+Math.min(35000,Math.max(6200,5000+Array.from(text).length*520));
    const watch=()=>{if(!own(op))return;ticks=(!synth.speaking&&!synth.pending&&!synth.paused)?ticks+1:0;
      if(ticks>=2)finish(op);else if(Date.now()>max){stop();op.callbacks.onError?.();}else op.timer=setTimeout(watch,240);};
    op.timer=setTimeout(watch,700);
   };
   u.onend=()=>finish(op,!started);
   u.onerror=()=>finish(op,true);
   u.onboundary=e=>{if(own(op))op.callbacks.onBoundary?.(e,u.text);};
   window.KP_TEACHER_SPEECH?.bind(u,{singleWord:op.callbacks.singleWord});
   op.timer=setTimeout(()=>{
    if(!own(op)||started)return;
    stop();op.callbacks.onError?.();
   },2600);
   // Cancel only the player we own on a real interruption, never on an idle tap.
   synth.speak(u);
  }catch{finish(op,true);}
 }
 function pack(file){
  if(packs.has(file)){const hit=packs.get(file);packs.delete(file);packs.set(file,hit);return hit;}
  const wait=fetch(new URL(file,base)).then(r=>{
    if(!r.ok)throw Error('course audio unavailable');return r.arrayBuffer();
  }).catch(error=>{packs.delete(file);throw error;});
  packs.set(file,wait);if(packs.size>12)packs.delete(packs.keys().next().value);return wait;
 }
 function decode(ctx,bytes){
   return new Promise((resolve,reject)=>{
    try{const pending=ctx.decodeAudioData(bytes,resolve,reject);if(pending?.then)pending.then(resolve,reject);}
    catch(error){reject(error);}
   });
 }
 function findBuffer(ctx, clip, slow){
   const [name,start,length,slowStart,slowLength]=clip;
   const offset=slow&&slowLength?slowStart:start; const count=slow&&slowLength?slowLength:length;
   const key=name+':'+offset+':'+count;
   if(decoded.has(key)){const v=decoded.get(key);decoded.delete(key);decoded.set(key,v);return v;}
   const wait=pack(name).then(buffer=>{
     if(offset<0||count<1||offset+count>buffer.byteLength)throw Error('invalid course audio range');
     return decode(ctx,buffer.slice(offset,offset+count));
   }).catch(error=>{decoded.delete(key);throw error;});
   decoded.set(key,wait);if(decoded.size>36)decoded.delete(decoded.keys().next().value);return wait;
 }
 function play(text,callbacks={}){
   stop();const parts=(Array.isArray(text)?text:[text]).map(clean).filter(Boolean);
   if(!parts.length)return;
   const op={stopped:false,callbacks,utterance:null,source:null,timer:null};active=op;
   window.KP_AUDIO_SESSION?.preparePlayback();
   const clips=parts.map(part=>callbacks.recordingClips?.[part] || lookup(part));
   const Ctx=window.AudioContext||window.webkitAudioContext;
   const fallback=()=>callbacks.recordingOnly?finish(op,true):native(op,parts.join(''));
   if(!Ctx||!clips.every(Boolean)){fallback();return;}
   try{
    if(!context||context.state==='closed')context=new Ctx();
    const ctx=context;
    const resumed=ctx.state==='running'?Promise.resolve():ctx.resume();
    op.timer=setTimeout(()=>{if(own(op)){stop();op.callbacks.onError?.();}},8000);
    Promise.all([resumed,Promise.all(clips.map(clip=>findBuffer(ctx,clip,(callbacks.rate??.9)<.75)))])
     .then(([,buffers])=>{
      if(!own(op))return;
      if(ctx.state!=='running')throw Error('audio context suspended');
      clearTimeout(op.timer);
      let i=0;
      function next(){
        if(!own(op))return;
        if(i===buffers.length){finish(op);return;}
        const src=ctx.createBufferSource();
        src.buffer=buffers[i++];if(Number.isFinite(callbacks.recordingRate))src.playbackRate.value=Math.max(.5,Math.min(2,callbacks.recordingRate));src.connect(ctx.destination);op.source=src;
        const wait=i===1?0.012:(Number.isFinite(callbacks.recordingGap)?Math.max(0,Math.min(2,callbacks.recordingGap)):.09);
        src.onended=()=>{src.disconnect();if(own(op))next();};
        const startsAt=ctx.currentTime+wait;
        src.start(startsAt);
        if(i===1)callbacks.onStart?.();
        if(callbacks.onClip){
         const index=i-1;
         op.timer=setTimeout(()=>{if(own(op)&&op.source===src)callbacks.onClip(index,parts[index],()=>ctx.currentTime-startsAt);},wait*1000);
        }
      }
      next();
     })
     .catch(()=>{if(own(op)){clearTimeout(op.timer);fallback();}});
   }catch{fallback();}
 }
 function prefetch(text){
   if(navigator.connection?.saveData)return;
   const entries=(Array.isArray(text)?text:[text]).map(lookup).filter(Boolean);
   const files=[...new Set(entries.map(record=>record[0]))];
   files.slice(0,2).forEach(file=>pack(file).catch(()=>{}));
 }
 window.KP_COURSE_NARRATION={play,stop,prefetch};
 window.addEventListener('pagehide',stop);
})();
