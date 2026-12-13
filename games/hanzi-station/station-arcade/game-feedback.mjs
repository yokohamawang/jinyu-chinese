let context=null,muted=false;
try{muted=localStorage.getItem('kp-lab-muted')==='1';}catch{}
export function armSound(){
 if(muted)return;
 try{
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!context&&Audio)context=new Audio();
   if(context?.state==='suspended')void context.resume().catch(()=>{});
 }catch{}
}
export function gameSoundMuted(){return muted;}
export function gameAudioContext(){armSound();return context;}
export function soundButton(){
 const b=document.createElement('button');b.type='button';b.className='game-sound';
 const paint=()=>{b.textContent=muted?'効果音 オフ':'効果音 オン';b.setAttribute('aria-pressed',String(!muted));};
 b.onclick=()=>{muted=!muted;try{localStorage.setItem('kp-lab-muted',muted?'1':'0');}catch{}if(!muted)armSound();paint();window.dispatchEvent(new Event('kp-lab-soundchange'));};
 paint();return b;
}
export function chime(clear=false){
 if(muted||context?.state!=='running')return;
 const start=context.currentTime+.012, tune=clear?[523.25,659.25,783.99,1046.50]:[659.25,783.99,1046.50];
 for(const [i,hz] of tune.entries()){
   const t=start+i*(clear ? .105 : .072),len=clear ? .25 : .16;
   const tone=context.createOscillator(),gain=context.createGain();
   tone.type=i===0?'triangle':'sine';tone.frequency.value=hz;
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.08,t+.013);gain.gain.exponentialRampToValueAtTime(.0001,t+len);
   tone.connect(gain);gain.connect(context.destination);tone.start(t);tone.stop(t+len+.01);
 }
}
export function sparkAt(board,x,y,style){
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
 const burst=document.createElement('span');burst.className='game-sparks '+style;burst.setAttribute('aria-hidden','true');
 burst.style.left=x+'px';burst.style.top=y+'px';
 for(let i=0;i<8;i++){
   const s=document.createElement('i'), a=(i/8)*Math.PI*2, span=i%2===0?30:19;
   s.style.setProperty('--dx',Math.cos(a)*span+'px');s.style.setProperty('--dy',Math.sin(a)*span+'px');
   s.style.setProperty('--tilt',(i*29)+'deg');burst.append(s);
 }
 board.append(burst);window.setTimeout(()=>burst.remove(),420);return true;
}
