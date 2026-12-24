/* Optional vocabulary arcade audio. Existing CC0 tracks from KoePanda's audio library.
   Music preference is independent of instructional pronunciation. */
(()=>{
'use strict';
function create(root,mode){
 const Ctx=window.AudioContext||window.webkitAudioContext;
 const controller=new AbortController(),opts={capture:true,passive:true,signal:controller.signal};
 const pref='kp-word-arcade-bgm';
 let context=null,enabled=true,started=false,active=true,disposed=false,loop=null,gain=null,loading=null,buffer=null,epoch=0,ducked=false,pending=null,buttons=[];
 try{enabled=localStorage.getItem(pref)!=='0'}catch(_){}
 const track=['CUBE','JIGSAW','MATCH'].includes(mode)?'play-winter.mp3':'play-swing.mp3';
 function getContext(){if(!Ctx||disposed)return null;return context??=new Ctx()}
 function paint(){
  for(const b of buttons){b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',enabled?'BGM オン・押すとオフ':'BGM オフ・押すとオン');b.title=enabled?'BGM オン':'BGM オフ';b.textContent=enabled?'♪':'♪ ×';}
  root.dataset.arcadeBgm=enabled?(loop?'playing':'ready'):'off';
 }
 function stopMusic(){epoch++;loading=null;const s=loop,g=gain;loop=gain=null;if(s){try{s.stop()}catch(_){}try{s.disconnect();g.disconnect()}catch(_){}}paint()}
 function volume(){if(gain&&context){const t=context.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(ducked?.022:.14,t,.055)}}
 async function startMusic(){
  if(disposed||!started||!active||!enabled||document.hidden||loop||loading)return;
  const c=getContext();if(!c)return;
  const token=++epoch;
  const req=(async()=>{
   try{
    if(!buffer)buffer=fetch('./assets/audio/completion/'+track).then(r=>{if(!r.ok)throw Error('BGM unavailable');return r.arrayBuffer()}).then(b=>c.decodeAudioData(b)).catch(e=>{buffer=null;throw e});
    const b=await buffer;
    if(disposed||token!==epoch||!enabled||!active||document.hidden||c.state!=='running')return;
    const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;g.gain.value=ducked?.022:.14;s.connect(g);g.connect(c.destination);s.start();loop=s;gain=g;paint();
   }catch(_){if(token===epoch){root.dataset.arcadeBgm='unavailable'}}
   finally{if(token===epoch)loading=null}
  })();loading=req;await req;
 }
 function prime(){
  if(disposed)return;
  try{window.KP_AUDIO_SESSION?.preparePlayback();const c=getContext();if(!c)return;started=true;const resumed=c.state==='running'?Promise.resolve():c.resume();resumed.then(()=>{if(!disposed){startMusic();if(pending){const fn=pending;pending=null;fn()}}}).catch(()=>{})}catch(_){}
 }
 function bind(button){
  if(!button)return;
  buttons.push(button);paint();
  button.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem(pref,enabled?'1':'0')}catch(_){}if(enabled){prime();startMusic()}else stopMusic();paint()},{signal:controller.signal});
 }
 function cue(fn){if(disposed)return;if(started&&context?.state==='running')fn();else pending=fn}
 function setActive(on){active=on;if(on)startMusic();else{pending=null;stopMusic()}}
 function visibility(){if(document.hidden){stopMusic();pending=null}else if(started){startMusic()}}
 for(const event of ['pointerdown','pointerup','touchend','keydown','click'])root.addEventListener(event,prime,opts);
 document.addEventListener('visibilitychange',visibility,{signal:controller.signal});
 function dispose(){if(disposed)return;disposed=true;pending=null;controller.abort();stopMusic();if(context)context.close().catch(()=>{})}
 paint();
 return {context:getContext,prime,cue,cancelCue(){pending=null},bind,setActive,duck(on){ducked=!!on;volume()},dispose};
}
window.KP_ARCADE_AUDIO=Object.freeze({create});
})();
