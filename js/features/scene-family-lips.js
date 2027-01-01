/* Family-photo speech: original-audio syllable timings + image-specific human
 * mouth shapes. Only the identified speaker's lips animate; the other boy remains
 * exactly as photographed. Overrides the generic amplitude-only effect here. */
(()=>{'use strict';
 const general=window.KP_SCENE_LIPS, source='assets/illustrations/pre4-course-stories-v1/family-neutral.webp';
 const lines={
  'p-u02-1:0':{actor:'right',timing:[[.321,.429,'a'],[.431,.492,'i',.45],[.492,.587,'i'],[.589,.690,'i',.47],[.694,.941,'i']]}, // tā shì shéi
  'p-u02-1:1':{actor:'left',timing:[[.386,.612,'a'],[.615,.714,'i',.45],[.724,.868,'i'],[.872,1.113,'o'],[1.143,1.220,'i',.45],[1.224,1.532,'i'],[1.554,1.634,'i',.45],[1.638,2.185,'i']]}, // tā shì wǒ jiě jie
  'p-u02-2:0':{actor:'right',timing:[[.270,.436,'i'],[.443,.485,'i',.45],[.486,.576,'a'],[.577,.752,'o'],[.790,.850,'i',.45],[.853,.932,'i'],[.956,1.034,'o',.50],[1.035,1.211,'o'],[1.218,1.480,'i']]}, // nǐ jiā yǒu jǐ kǒu rén
  'p-u02-3:0':{actor:'right',timing:[[.319,.441,'i'],[.458,.512,'i',.45],[.514,.610,'i'],[.614,.668,'i',.64],[.670,.799,'a'],[.806,.934,'o'],[.963,1.230,'a']]} // nǐ jīn nián duō dà
 };
 // Pixel-aligned crops mapped to the original 510 x 340 photograph.
 for(const id of ['p-u02-2:1','p-u02-3:1','p-extra-01-1:0','p-extra-01-1:1','p-extra-01-2:0','p-extra-01-2:1']){
   lines[id]={actor:id.endsWith(':0')?'right':'left',phones:window.KP_SCENE_LIP_GALLERY_DATA?.phones[id]||''};
 }
 const boxes={left:[174,115,45,35],right:[362,137,49,39]};
 const poses=['a','i','o'],folder='./assets/illustrations/scene-lip-family/';
 const loaded=new Map();
 const motionOff=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let screen,canvas,clip,audio,ctx,actor,images={},resizeObserver,raf=0,active=false,selected=false,revision=0,last='',weights={a:0,i:0,o:0},lastTs=0;
 function fetchPose(k){if(!loaded.has(k))loaded.set(k,new Promise((ok,bad)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=bad;im.src=folder+k+'.webp?v=301.905';}));return loaded.get(k);}
 function frame(){if(!clip||!audio||!active||audio.paused||audio.ended)return ['rest',0];const t=audio.currentTime;
 if(clip.phones){const code=parseInt(clip.phones[Math.min(clip.phones.length-1,Math.floor(t/.03))],36)||0,shape=Math.floor(code/3),energy=(code%3+1)/3;if(!shape)return ['rest',0];return [shape===3?'o':shape===4?'a':'i',energy*({1:.45,2:.9,3:1,4:1,5:.7,6:.4}[shape]||.6)];}
 let segment=clip.timing.find(([s,e])=>t>=s&&t<e);if(!segment)return ['rest',0];let [s,e,name,intensity=1]=segment;
   // Soft coarticulation: close smoothly at real gaps and do not jump instantly
   // from a wide vowel to a narrow one when a syllable begins.
   const a=Math.min(1,(t-s)/.028,(e-t)/.035)*intensity;return [name,Math.max(0,a)];}
 function render(ts=performance.now(),force=false){if(!canvas||!screen||!ctx)return;let w=screen.clientWidth,h=screen.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,2),cw=Math.round(w*d),ch=Math.round(h*d);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;force=true;}
   let [state,amount]=frame(),dt=Math.min(.045,Math.max(.008,(ts-lastTs)/1000||.016));lastTs=ts;const mix=Math.min(1,dt/.035);let fading=false;for(const v of poses){const target=v===state?amount:0;weights[v]+=(target-weights[v])*mix;if(Math.abs(target-weights[v])<.02)weights[v]=target;else fading=true;}
   const key=state+'|'+poses.map(k=>Math.round(weights[k]*20)).join(',')+'|'+cw+'|'+ch;if(!force&&last===key&&!fading)return;last=key;ctx.clearRect(0,0,cw,ch);
   const [x,y,bw,bh]=boxes[actor],scale=Math.max(cw/510,ch/340),ox=(cw-510*scale)/2,oy=(ch-340*scale)/2;
   const dx=ox+x*scale,dy=oy+y*scale,pw=bw*scale,ph=bh*scale;
   // Blend compatible mouth frames in a local scratch surface; feather only at
   // the boundary. The unchanged original photograph supplies the rest pose.
   let blend=document.createElement('canvas');blend.width=Math.max(2,Math.round(pw));blend.height=Math.max(2,Math.round(ph));const g=blend.getContext('2d');
   let sum=poses.reduce((n,k)=>n+(images[k]?weights[k]:0),0);if(sum>.015&&g){let used=0;for(const v of poses){let f=weights[v];if(!images[v]||f<.015)continue;g.globalAlpha=used?f/(used+f):1;g.drawImage(images[v],0,0,blend.width,blend.height);used+=f;}g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.translate(blend.width/2,blend.height/2);g.scale(blend.width/2,blend.height/2);const mask=g.createRadialGradient(0,0,.50,0,0,1.04);mask.addColorStop(0,'white');mask.addColorStop(.69,'rgba(255,255,255,.93)');mask.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=mask;g.fillRect(-1.05,-1.05,2.1,2.1);ctx.globalAlpha=Math.min(1,sum);ctx.drawImage(blend,dx,dy,pw,ph);ctx.globalAlpha=1;}
   canvas.dataset.pose=state;canvas.dataset.actor=actor;canvas.dataset.strength=String(Math.round(amount*100)); }
 function tick(ts){raf=0;if(!active||!audio||audio.paused||audio.ended){active=false;weights={a:0,i:0,o:0};render(ts,true);return;}render(ts);raf=requestAnimationFrame(tick)}
 function halt(){active=false;cancelAnimationFrame(raf);raf=0;weights={a:0,i:0,o:0};last='';render(performance.now(),true);}
 function detach(){revision++;halt();resizeObserver?.disconnect();resizeObserver=null;canvas?.remove();screen?.classList.remove('kp-family-lip');canvas=null;ctx=null;clip=null;audio=null;images={};last='';}
 function setScene(el,episode,index,a){if(selected){detach();selected=false;}const key=episode?.id+':'+index,conf=lines[key];if(!episode||episode.shots[index]?.img!==source||!conf||motionOff()){general?.setScene(el,episode,index,a);return;}
   general?.setScene(el,null,0,a);selected=true;screen=el;clip=conf;audio=a;actor=conf.actor;images={};weights={a:0,i:0,o:0};last='';lastTs=0;const rev=++revision;canvas=document.createElement('canvas');canvas.className='kp-family-lip-canvas';canvas.setAttribute('aria-hidden','true');canvas.dataset.actor=actor;canvas.dataset.pose='rest';canvas.dataset.scene=episode.id;canvas.dataset.line=String(index);screen.insertBefore(canvas,screen.querySelector('.vignette'));screen.classList.add('kp-family-lip');ctx=canvas.getContext('2d');
   if(window.ResizeObserver){resizeObserver=new ResizeObserver(()=>render(performance.now(),true));resizeObserver.observe(screen);}
   Promise.all(poses.map(v=>fetchPose(actor+'-'+v).then(im=>[v,im]))).then(list=>{if(rev!==revision)return;images=Object.fromEntries(list);canvas.dataset.ready='true';render(performance.now(),true);}).catch(()=>{if(rev===revision){images={};canvas.dataset.ready='false';}});render(performance.now(),true);
 }
 function start(){if(!selected){general?.start();return;}active=true;cancelAnimationFrame(raf);tick(performance.now());}
 function stop(){if(!selected){general?.stop();return;}halt();}
 window.KP_SCENE_LIPS={setScene,start,stop};
 document.addEventListener('visibilitychange',()=>{if(!selected)return;if(document.hidden)halt();else if(audio&&!audio.paused&&!audio.ended)start();});window.addEventListener('pagehide',()=>{if(selected)detach();});
 // Preload local crops after the document has settled so the first spoken syllable
 // is not lost even if the user taps immediately after entering a family scene.
 setTimeout(()=>{for(const side of ['left','right'])for(const pose of poses)fetchPose(side+'-'+pose).catch(()=>{});},120);
})();
