// Correct-answer playback only. Exact existing course clips take priority.
// Rendered synthetic clips supplement only utterances with no exact recording.
(()=>{
'use strict';
const clips=window.KP_SCENE_MISSION_AUDIO||{},cache=new Map(),buffers=new Map(),pending=new Map();
const a=new Audio();a.playsInline=true;a.preload='auto';a.preservesPitch=true;
let token=0,activeCard=null,activeDone=null;
const status=(card,msg)=>{const el=card?.querySelector('.kp-ms-voice-status');if(el)el.textContent=msg};
function settle(reason){const done=activeDone;activeDone=null;if(activeCard)status(activeCard,'');activeCard=null;done?.(reason)}
function stop(){token++;a.pause();settle('stopped')}
function get(zh){
 const d=clips[zh];if(!d)return Promise.reject(Error('missing audio'));
 if(!d.pack)return Promise.resolve(d.url);
 if(cache.has(zh))return Promise.resolve(cache.get(zh));
 if(pending.has(zh))return pending.get(zh);
 let buf=buffers.get(d.url);if(!buf){buf=fetch(d.url).then(r=>{if(!r.ok)throw Error('unavailable');return r.arrayBuffer()}).catch(e=>{buffers.delete(d.url);throw e});buffers.set(d.url,buf);if(buffers.size>12)buffers.delete(buffers.keys().next().value)}
 const job=buf.then(b=>{const [start,len]=d.pack;if(!Number.isInteger(start)||!Number.isInteger(len)||start<0||len<1||start+len>b.byteLength)throw Error('invalid clip');const url=URL.createObjectURL(new Blob([b.slice(start,start+len)],{type:'audio/mpeg'}));cache.set(zh,url);if(cache.size>48){const key=cache.keys().next().value;const old=cache.get(key);if(old!==a.src){URL.revokeObjectURL(old);cache.delete(key)}}return url}).finally(()=>pending.delete(zh));
 pending.set(zh,job);return job;
}
function prefetch(tasks){for(const t of tasks)get(t.correct).catch(()=>{})}
// Prime the reusable media element inside the initial tap. A tiny silent WAV
// enables later playback of asynchronously loaded clips on restrictive browsers.
const SILENT='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQgAAAAAAAAAAAAAAA==';
function prime(){if(a.dataset.primed)return;a.dataset.primed='1';try{a.src=SILENT;const result=a.play();result?.catch(()=>{delete a.dataset.primed})}catch(_){delete a.dataset.primed}}
function play(zh,card,done){
 stop();const d=clips[zh];if(!d){status(card,'音声は準備中です');done?.('missing');return}
 const my=token;activeCard=card;activeDone=typeof done==='function'?done:null;status(card,'音声を準備中…');
 const failed=msg=>{if(my!==token)return;const cb=activeDone;activeDone=null;activeCard=null;status(card,msg);cb?.('error')};
 const start=url=>{if(my!==token)return;if(!card.isConnected){settle('detached');return}try{window.KP_AUDIO_SESSION?.preparePlayback();a.src=url;a.playbackRate=d.kind==='recorded'?.92:1;a.currentTime=0;const p=a.play();p?.then(()=>{if(my===token&&card.isConnected)status(card,'')}).catch(()=>{failed('もう一度「聞く」を押してください。')})}catch(_){failed('もう一度「聞く」を押してください。')}};
 // A cached clip or a stand-alone recording begins in the button's click event.
 if(!d.pack)start(d.url);else if(cache.has(zh))start(cache.get(zh));else get(zh).then(start).catch(()=>{failed('音声を読み込めませんでした。もう一度お試しください。')});
}
a.addEventListener('ended',()=>settle('ended'));a.addEventListener('error',()=>{if(activeCard){const card=activeCard,cb=activeDone;activeDone=null;activeCard=null;status(card,'音声を再生できませんでした。');cb?.('error')}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pagehide',()=>{stop();for(const u of cache.values())URL.revokeObjectURL(u);cache.clear();buffers.clear()});
window.KP_SCENE_MISSION_VOICE={get,prefetch,play,stop,prime,has:zh=>!!clips[zh],kind:zh=>clips[zh]?.kind};
})();
