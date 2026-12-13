/* Optional, voice-safe audio shared by game dialogs. Does not play in lesson views. */
(() => {
  'use strict';
  const BASE='/assets/audio/completion/';
  const BGM='kp-lab-bgm', MUTE='kp-lab-muted';
  const patterns={
    chest:[['triangle',510,840,.105,0],['sine',780,1175,.10,.037]],
    mallet:[['triangle',190,88,.11,0],['sine',320,142,.068,.009]],
    claw:[['triangle',720,460,.085,0],['sine',940,1340,.08,.055]],
    step:[['triangle',320,245,.082,0],['sine',620,880,.103,.027]],
    splash:[['sine',680,280,.105,0],['sine',410,810,.08,.05]],
    crystal:[['triangle',1180,500,.107,0],['sine',510,830,.09,.06]],
    train:[['triangle',330,475,.095,0],['sine',460,540,.117,.06]]
  };
  const read=key=>{try{return localStorage.getItem(key)}catch(_){return null}};
  const put=(key,value)=>{try{localStorage.setItem(key,value)}catch(_){}};
  const muted=()=>read(MUTE)==='1';
  const raw=new Map();
  function data(name){
    if(!raw.has(name))raw.set(name,fetch(BASE+name).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).catch(error=>{raw.delete(name);throw error;}));
    return raw.get(name);
  }
  function create(root,{theme='winter',context}={}){
    const loopName=theme==='swing'?'play-swing.mp3':'play-winter.mp3', winName='game-clear-long.mp3';
    let ctx=null,own=false,phase='ready',speaking=false,wanted=read(BGM)!=='0',pendingEffect=null,loop=null,win=null,epoch=0,closed=false,mutedHere=muted();
    const buffers=new Map(),playing=new Set();let waking=null;
    const button=document.createElement('button');button.type='button';button.className='kp-arcade-bgm-toggle';
    const canSfx=()=>!closed&&!mutedHere&&!muted()&&!document.hidden;
    const bgmOn=()=>wanted&&canSfx();
    const label=()=>{button.textContent=mutedHere||muted()?'音をオン':wanted?'BGM オン':'BGM オフ';button.setAttribute('aria-pressed',String(bgmOn()));};
    function arm(){
      if(closed||mutedHere||muted())return false;
      try {
        if(!ctx){ctx=context?.();if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;ctx=new C();own=true;}}
        if(ctx.state!=='running'&&ctx.state!=='closed'&&!waking){const pending=ctx.resume();waking=pending;const settle=()=>{if(waking===pending)waking=null;};pending.then(settle,settle);}
        return ctx.state!=='closed';
      }catch(_){return false;}
    }
    function decoded(name){
      if(!buffers.has(name)){
        buffers.set(name,data(name).then(bytes=>ctx.decodeAudioData(bytes.slice(0))).catch(error=>{buffers.delete(name);throw error}));
      }
      return buffers.get(name);
    }
    function stop(n){if(n)try{n.node.stop()}catch(_){}}
    function volume(){
      if(!loop)return;
      const t=ctx.currentTime,g=loop.gain.gain;
      g.cancelScheduledValues(t);
      if(speaking||!bgmOn())g.setValueAtTime(0,t); else g.setTargetAtTime(.15,t,.085);
    }
    function launch(buffer,shouldLoop,level){
      const node=ctx.createBufferSource(),gain=ctx.createGain();
      node.buffer=buffer;node.loop=shouldLoop;gain.gain.value=level;node.connect(gain);gain.connect(ctx.destination);
      node.onended=()=>{node.disconnect();gain.disconnect();if(loop?.node===node)loop=null;if(win?.node===node)win=null;};
      node.start();
      return {node,gain};
    }
    function reloadLoop(){
      const ticket=++epoch;
      if(loop){volume();return;}
      if(phase!=='play'||!bgmOn()||!arm())return;
      Promise.all([decoded(loopName),waking]).then(([buffer])=>{
        if(ticket!==epoch||phase!=='play'||!bgmOn()||ctx.state!=='running'||loop)return;
        loop=launch(buffer,true,0);volume();
      }).catch(()=>{});
    }
    function start(){
      if(closed)return;
      phase='play';pendingEffect=null;speaking=false;stop(win);win=null;
      if(!arm())return;
      decoded(winName).catch(()=>{});
      reloadLoop();
    }
    function listen(active){
      speaking=Boolean(active);if(speaking)pendingEffect=null;
      volume();
      if(!speaking&&pendingEffect){
        const p=pendingEffect;pendingEffect=null;
        if(performance.now()<p.until)effect(p.style);
      }
    }
    function effect(style){
      if(phase!=='play'||!canSfx())return;
      if(speaking){pendingEffect={style,until:performance.now()+230};return;}
      if(!ctx||ctx.state!=='running')return;
      const plan=patterns[style]||patterns.step;
      try{
        plan.forEach(([wave,a,b,len,delay])=>{
          const at=ctx.currentTime+.004+delay,osc=ctx.createOscillator(),gain=ctx.createGain();
          osc.type=wave;osc.frequency.setValueAtTime(a,at);osc.frequency.exponentialRampToValueAtTime(b,at+len);
          gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.10,at+.012);gain.gain.exponentialRampToValueAtTime(.0001,at+len);
          osc.connect(gain);gain.connect(ctx.destination);playing.add(osc);
          osc.onended=()=>{playing.delete(osc);osc.disconnect();gain.disconnect();};
          osc.start(at);osc.stop(at+len+.004);
        });
      }catch(_){}
    }
    function finish(fallback){
      if(phase!=='play'||closed)return;
      phase='done';pendingEffect=null;const ticket=++epoch;
      stop(loop);loop=null;if(!canSfx()||!arm())return;
      Promise.all([decoded(winName),waking]).then(([buffer])=>{
        if(ticket!==epoch||phase!=='done'||!canSfx()||ctx.state!=='running')return;
        win=launch(buffer,false,.42);
      }).catch(()=>{if(ticket===epoch&&phase==='done'&&canSfx())fallback?.()});
    }
    function hide(){
      if(document.hidden){epoch++;stop(loop);loop=null;stop(win);win=null;}
      else if(!closed&&phase==='play')reloadLoop();
    }
    function sync(e){
      if(e.key!==BGM&&e.key!==MUTE)return;
      wanted=read(BGM)!=='0';mutedHere=muted();label();
      if(mutedHere){epoch++;stop(win);win=null;stop(loop);loop=null;}else reloadLoop();
    }
    button.onclick=()=>{
      if(mutedHere||muted()){
        mutedHere=false;put(MUTE,'0');wanted=true;
      }else wanted=!wanted;
      put(BGM,wanted?'1':'0');label();if(phase==='play')reloadLoop();
    };
    const header=root.querySelector('header');
    if(header){const close=header.querySelector('[aria-label="閉じる"]');if(close?.parentElement===header)header.insertBefore(button,close);else header.append(button);}
    else root.prepend(button);
    label();
    document.addEventListener('visibilitychange',hide);
    window.addEventListener('storage',sync);
    function close(){
      if(closed)return;closed=true;phase='closed';epoch++;
      stop(loop);stop(win);playing.forEach(x=>{try{x.stop()}catch(_){}});playing.clear();
      document.removeEventListener('visibilitychange',hide);window.removeEventListener('storage',sync);
      if(own&&ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});
    }
    return {start,listen,effect,finish,close,button};
  }
  window.KPArcadeAudio={create,muted};
})();
