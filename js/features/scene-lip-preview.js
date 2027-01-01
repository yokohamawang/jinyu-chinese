// First, opt-in scene pilot: mouth openness follows the original recording timeline.
// Three image-generated mouth states; no alteration to the original scene/audio.
(()=>{
'use strict';
const timeline=[{"step":0.04,"states":[0,0,0,0,0,0,0,0,1,2,2,2,1,1,2,2,1,1,1,2,2,2,2,1,1,1,1,2,2,2,2,2,1,0,0,0,0,0,0,0,0,0,1,2,2,2,1,1,2,2,2,2,2,1,1,0,0,0,0,0,0,0,0],"duration":2.52},{"step":0.04,"states":[0,0,0,0,0,0,0,2,2,2,2,2,2,2,1,1,2,2,1,1,1,1,2,2,2,1,1,1,1,2,2,2,2,2,1,1,1,0,0,0,0,0,0,0,0,0,0],"duration":1.872}];
let screen=null,audio=null,index=0,raf=0,attached=false,loaded=false;
const noMotion=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function frame(speaker,state){if(!screen)return;const left=screen.querySelector('.kp-mouth-left'),right=screen.querySelector('.kp-mouth-right');if(left)left.dataset.mouth=String(speaker===0?state:0);if(right)right.dataset.mouth=String(speaker===1?state:0);}
function stop(){cancelAnimationFrame(raf);raf=0;if(attached)frame(-1,0)}
function remove(){stop();if(screen){screen.classList.remove('kp-lip-pilot');screen.querySelectorAll('.kp-mouth-layer').forEach(el=>el.remove())}attached=false}
function setScene(el,episode,shot,a){
 if(!episode||episode.id!=='p-u10-2'||noMotion()){remove();return}
 screen=el;audio=a;index=shot;stop();
 if(!attached||!screen.querySelector('.kp-mouth-left')){
   for(const side of ['left','right']){const box=document.createElement('div');box.className='kp-mouth-layer kp-mouth-'+side;box.setAttribute('aria-hidden','true');box.dataset.mouth='0';box.innerHTML='<i class="kp-mouth-closed"></i><i class="kp-mouth-mid"></i>';screen.insertBefore(box,screen.querySelector('.vignette'));}
   screen.classList.add('kp-lip-pilot');attached=true;
   if(!loaded){loaded=true;for(const kind of ['closed','mid']){const im=new Image();im.src='./assets/illustrations/scene-lip-preview/u10-02-'+kind+'.webp'}}
 }
 frame(-1,0)
}
function start(){if(!attached||!audio)return;cancelAnimationFrame(raf);const tick=()=>{if(!attached||!audio||audio.paused||audio.ended){stop();return}const t=timeline[index],n=Math.max(0,Math.min(t.states.length-1,Math.floor(audio.currentTime/t.step)));frame(index===0?0:1,t.states[n]||0);raf=requestAnimationFrame(tick)};tick();}
window.KP_SCENE_LIPS={setScene,start,stop};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});window.addEventListener('pagehide',remove)
})();
