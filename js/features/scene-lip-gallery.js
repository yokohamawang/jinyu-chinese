/* Speaker-specific original-art lip animation. The base image and recordings stay
 * unchanged. Each localized animated canvas patch is sampled from the existing
 * artwork; no face is guessed at runtime. Audio clock drives seven phonetic mouth shapes with opening levels. */
(()=>{'use strict';
 const pilot=window.KP_SCENE_LIPS, data=window.KP_SCENE_LIP_GALLERY_DATA;
 if(!data)return;
 const reduce=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let screen=null,canvas=null,image=null,clip=null,entry=null,patches=[],audio=null,raf=0,active=false,serial=0,last=-1,resizeObserver=null,usingPilot=false;
 function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
 function makePatch(im,a){
   if(!a)return null;
   const iw=im.naturalWidth,ih=im.naturalHeight,x=iw*a[0]/100,y=ih*a[1]/100,mw=Math.max(3,iw*a[2]/100),mh=Math.max(2,ih*a[3]/100),closed=!!a[4];
   const rx=Math.max(mw*.93,4), ry=Math.max(mh*1.7,mw*.47,5);
   const x0=Math.max(0,Math.floor(x-rx)),y0=Math.max(0,Math.floor(y-ry)),x1=Math.min(iw,Math.ceil(x+rx)),y1=Math.min(ih,Math.ceil(y+ry)),w=x1-x0,h=y1-y0;
   if(w<4||h<4)return null;
   const cx=x-x0,cy=y-y0,base=new Array(21);
   // Phone-aligned visemes: narrow consonants, spread, rounded,
   // wide-open, mid and labiodental. Energy modulates opening, not shape.
   const forms=[[.88,.14],[.73,.28],[1.05,.43],[.56,.82],[1.0,1.0],[.82,.62],[.90,.23]];
   for(let level=0;level<21;level++){
     const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(!g)return null;
     const shape=Math.floor(level/3), intensity=level?(level%3+1)/3:0;
     const [fw,fh]=forms[shape];
     const factorW=.88+(fw-.88)*intensity;
     // Raised opening for voiced frames on a phone; retain a fully closed rest.
     const naturalH=.14+(fh-.14)*intensity;
     const factorH=level===0?.14:Math.min(1.22,Math.pow(naturalH,.72)*1.15);
     const l=clamp(cx-mw*.5,.1,w-1),r=clamp(cx+mw*.5,l+.5,w-.1),t=clamp(cy-mh*.5,.1,h-1),b=clamp(cy+mh*.5,t+.5,h-.1);
     const dl=clamp(cx-(r-l)*factorW/2,.1,w-1),dr=clamp(cx+(r-l)*factorW/2,dl+.5,w-.1);
     const dt=clamp(t+mh*.08*(1-factorH),.1,h-1),db=clamp(dt+(b-t)*(closed?1:factorH),dt+.5,h-.1);
     const sx=[0,l,r,w],sy=[0,t,b,h],dx=[0,dl,dr,w],dy=[0,dt,db,h];
     if(closed){
       g.drawImage(im,x0,y0,w,h,0,0,w,h);
       if(level>=3){
         const rw=Math.max(.55,mw*.41*factorW),rh=Math.max(.35,Math.min(mw*.32,Math.max(mh*.68,mw*.29)*factorH));
         const yy=clamp(cy+rh*.35,1,h-1);
         g.save();g.beginPath();g.ellipse(cx,yy,rw,rh,0,0,Math.PI*2);g.clip();
         const shade=g.createLinearGradient(0,yy-rh,0,yy+rh);shade.addColorStop(0,'rgba(34,18,17,.87)');shade.addColorStop(.55,'rgba(42,20,22,.97)');shade.addColorStop(1,'rgba(116,61,53,.86)');g.fillStyle=shade;g.fillRect(cx-rw-1,yy-rh-1,rw*2+2,rh*2+2);g.restore();
       }
     }else{
       for(let j=0;j<3;j++)for(let i=0;i<3;i++){
         const sw=sx[i+1]-sx[i],sh=sy[j+1]-sy[j],dw=dx[i+1]-dx[i],dh=dy[j+1]-dy[j];
         if(sw>.01&&sh>.01&&dw>.01&&dh>.01)g.drawImage(im,x0+sx[i],y0+sy[j],sw,sh,dx[i],dy[j],dw,dh);
       }
     }
     // Feather the original-image patch so that there is no visible boundary.
     g.save();g.globalCompositeOperation='destination-in';g.translate(cx,cy);g.scale(Math.max(3,Math.min(cx,w-cx)),Math.max(3,Math.min(cy,h-cy)));const fade=g.createRadialGradient(0,0,.55,0,0,1);fade.addColorStop(0,'#fff');fade.addColorStop(.75,'rgba(255,255,255,.93)');fade.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=fade;g.fillRect(-2,-2,4,4);g.restore();base[level]=c;
   }
   return {x:x0,y:y0,w,h,frames:base,closed};
 }
 function fit(){if(!screen||!canvas||!image?.naturalWidth)return null;const sw=screen.clientWidth,sh=screen.clientHeight;if(!sw||!sh)return null;const dpr=Math.min(2,window.devicePixelRatio||1),cw=Math.round(sw*dpr),ch=Math.round(sh*dpr);const changed=canvas.width!==cw||canvas.height!==ch;if(changed){canvas.width=cw;canvas.height=ch;last=-1;}const scale=Math.max(cw/image.naturalWidth,ch/image.naturalHeight);return {cw,ch,scale,ox:(cw-image.naturalWidth*scale)/2,oy:(ch-image.naturalHeight*scale)/2};}
 function speakerAt(){if(!entry)return -1;let who=entry[1];const when=audio?.currentTime||0;for(const turn of (entry[3]||[])){if(when>=turn[0])who=turn[1];else break;}return who;}
 function draw(level,force=false){if(!canvas||!image||!patches.length||!entry)return;const f=fit();const who=speakerAt(),stamp=who+":"+level;if(!f||(!force&&last===stamp))return;last=stamp;const g=canvas.getContext('2d');if(!g)return;g.clearRect(0,0,f.cw,f.ch);for(let i=0;i<patches.length;i++){const p=patches[i];if(!p)continue;const n=i===who?level:0;if(p.closed&&n===0)continue;g.drawImage(p.frames[n],f.ox+p.x*f.scale,f.oy+p.y*f.scale,p.w*f.scale,p.h*f.scale);}canvas.dataset.mouth=String(level);canvas.dataset.viseme=String(Math.floor(level/3));canvas.dataset.speaker=String(who);}
 function current(){if(!entry||entry[1]<0||!audio||!active||audio.paused||audio.ended)return 0;const states=entry[2],i=clamp(Math.floor(audio.currentTime/.03),0,states.length-1);return parseInt(states[i],36)||0;}
 function tick(){raf=0;if(!active||!audio||audio.paused||audio.ended){active=false;draw(0);return;}draw(current());raf=requestAnimationFrame(tick);}
 function stop(){if(usingPilot){pilot?.stop();return;}active=false;cancelAnimationFrame(raf);raf=0;draw(0);}
 function cleanup(){serial++;active=false;cancelAnimationFrame(raf);raf=0;resizeObserver?.disconnect();resizeObserver=null;if(canvas)canvas.remove();if(screen)screen.classList.remove('kp-lip-gallery');canvas=null;image=null;patches=[];entry=null;audio=null;last=-1;}
 function setScene(el,episode,shot,a){
   if(usingPilot){pilot?.stop();pilot?.setScene(el,null,0,a);usingPilot=false;}cleanup();
   if(!episode||reduce())return;
   entry=data.lines[episode.id+':'+shot];if(!entry)return;
   screen=el;audio=a;last=-1;const mine=++serial, src=episode.shots[shot]?.img;
   // An absent/off-camera speaker has no speaking mouth. If a listener is visible,
   // keep that mouth quietly closed, with the original illustration intact.
   canvas=document.createElement('canvas');canvas.className='kp-lip-gallery-canvas';canvas.setAttribute('aria-hidden','true');canvas.dataset.scene=episode.id;canvas.dataset.line=String(shot);screen.insertBefore(canvas,screen.querySelector('.vignette'));screen.classList.add('kp-lip-gallery');
   const im=new Image();image=im;const init=()=>{if(mine!==serial||!im.naturalWidth)return;try{patches=(data.positions[String(entry[0])]||[]).map(p=>makePatch(im,p));draw(current(),true);if(window.ResizeObserver){resizeObserver=new ResizeObserver(()=>draw(current(),true));resizeObserver.observe(screen)}}catch(_){cleanup();}};
   im.onload=init;im.onerror=()=>{if(mine===serial)cleanup()};im.src=src;
   if(im.complete&&im.naturalWidth){im.onload=null;init();}
 }
 function start(){if(usingPilot){pilot?.start();return;}if(!entry||!canvas||!audio)return;active=true;cancelAnimationFrame(raf);tick();}
 window.KP_SCENE_LIPS={setScene,start,stop};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(audio&&!audio.paused&&!audio.ended)start()});window.addEventListener('pagehide',cleanup);
})();
