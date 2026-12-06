// Every completed sentence, including the final answer and its replay, uses
// the same small, bundled audio asset. No device TTS startup is needed.
const clips=new Map();
const ids=['ni-0','ni-1','hao-0','hao-1','xie-0','xie-1'];
function get(id){
 if(clips.has(id))return clips.get(id);
 const url=new URL('./assets/sentences/'+id+'.mp3',import.meta.url).href;
 const audio=new Audio();audio.preload='auto';audio.playsInline=true;audio.src=url;
 const entry={audio,url,busy:false,blob:null};clips.set(id,entry);
 return entry;
}
function setWarmed(entry){
 if(entry.blob&&!entry.busy&&entry.audio.src!==entry.blob){
  entry.audio.src=entry.blob;
  entry.audio.load();
 }
}
let warmed=false;
export function warmSentences(){
 if(warmed)return;warmed=true;
 for(const id of ids){
  const e=get(id);
  // Fetch explicitly, since iOS may ignore the preload hint for media.
  fetch(e.url).then(r=>{if(!r.ok)throw Error('voice');return r.blob()})
   .then(b=>{if(b.size&&!e.blob){e.blob=URL.createObjectURL(b);setWarmed(e);}}).catch(()=>{});
 }
}
export function playSentence(word,variant,{onStart,onEnd,onError}){
 const id=word+'-'+variant;
 if(!ids.includes(id)){onError();return ()=>{};}
 const entry=get(id),a=entry.audio;
 entry.busy=true;let active=true,started=false;
 const lo=()=>{if(active&&!started){started=true;onStart();}};
 const done=()=>{if(active){stop();onEnd();}};
 const fail=()=>{if(active){stop();onError();}};
 function stop(){
  if(!active)return;
  active=false;
  a.removeEventListener('playing',lo);a.removeEventListener('ended',done);a.removeEventListener('error',fail);
  a.pause();entry.busy=false;
  try{a.currentTime=0;}catch{}
  setWarmed(entry);
 }
 a.addEventListener('playing',lo);a.addEventListener('ended',done);a.addEventListener('error',fail);
 try{window.KP_AUDIO_SESSION?.preparePlayback?.();a.currentTime=0;const promise=a.play();promise?.catch(fail);}catch{fail();}
 return stop;
}
