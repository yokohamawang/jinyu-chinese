const musicBase=new URL('../../../assets/audio/completion/',import.meta.url);
const sources={calm:'play-winter.mp3',swing:'play-swing.mp3',clear:'game-clear-long.mp3'};
const MUSIC_KEY='kp-lab-bgm';
export function createGameMusic(mode,{audioContext,isMuted,fallback}){
 const mood=['tiles','paths','wheels'].includes(mode)?'calm':'swing';
 const buffers=new Map();
 let playing=null,clear=null,inRound=false,wanted=true,change=0;
 try{const pref=localStorage.getItem(MUSIC_KEY);wanted=pref===null||pref==='1';}catch{}
 const button=document.createElement('button');button.type='button';button.className='game-sound game-bgm';
 const paint=()=>{button.textContent=wanted&&!isMuted()?'BGM オン':'BGM オフ';button.setAttribute('aria-pressed',String(wanted&&!isMuted()));button.disabled=isMuted();};
 const stopOne=s=>{if(!s)return;try{s.stop()}catch{}};
 function stop(){change++;stopOne(playing);stopOne(clear);playing=null;clear=null;}
 function buffer(ctx,key){
   if(!buffers.has(key))buffers.set(key,fetch(new URL(sources[key],musicBase)).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(e=>{buffers.delete(key);throw e}));
   return buffers.get(key);
 }
 async function play(key,volume,loop){
   const seq=++change,ctx=audioContext();
   if(!ctx)return;
   try{
     if(ctx.state==='suspended')await ctx.resume();
     const b=await buffer(ctx,key);
     if(seq!==change||document.hidden||isMuted()||(loop&&(!inRound||!wanted)))return;
     const s=ctx.createBufferSource(),g=ctx.createGain(),t=ctx.currentTime;
     s.buffer=b;s.loop=loop;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.13);s.connect(g);g.connect(ctx.destination);
     s.onended=()=>{s.disconnect();g.disconnect();if(clear===s)clear=null;};
     if(loop)playing=s;else clear=s;
     s.start();
   }catch{if(!loop&&seq===change&&!isMuted()&&!document.hidden)fallback();}
 }
 function resume(){if(wanted&&inRound&&!isMuted()&&!document.hidden&&!playing)void play(mood,.22,true);}
 button.onclick=()=>{if(isMuted())return;wanted=!wanted;try{localStorage.setItem(MUSIC_KEY,wanted?'1':'0')}catch{} paint();if(!wanted&&inRound)stop();else resume();};
 window.addEventListener('kp-lab-soundchange',()=>{paint();if(isMuted())stop();else resume();});
 window.addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else resume();});
 paint();
 return {button,start(){inRound=true;if(!playing||clear)stop();const ctx=isMuted()?null:audioContext();if(ctx)void buffer(ctx,'clear').catch(()=>{});resume();},finish(last){inRound=false;stop();if(last&&!isMuted()&&!document.hidden)void play('clear',.40,false);},leave(){inRound=false;stop();}};
}
