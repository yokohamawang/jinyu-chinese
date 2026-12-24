/* Grade 4: vocabulary pearl cannon. Canvas physics is shared by the guide and live shot. */
(()=>{
'use strict';
const W=320,H=316,SHOT_R=8,ORIGIN={x:160,y:287},RAD=32;
const PAL=[['#fef3c2','#ffd16b','#e99331'],['#d6fff3','#6de8c8','#168fa1'],['#f5dfff','#c0a0ff','#7851c9'],['#ffe4df','#ffa698','#e15a82'],['#dceeff','#84beff','#436fc0']];
const sameRound=(arr,i)=>arr.some(b=>b.index===i);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function vec(a){return {x:Math.sin(a),y:-Math.cos(a)}}
function findHit(p,bubbles){return bubbles.find(b=>!b.dead&&Math.hypot(b.x-p.x,b.y-p.y)<=b.r+SHOT_R)||null;}
function move(p,step,bubbles){
 p.x+=p.vx*step;p.y+=p.vy*step;
 if(p.x<SHOT_R+4){p.x=(SHOT_R+4)*2-p.x;p.vx=Math.abs(p.vx);p.bounces++;}
 if(p.x>W-SHOT_R-4){p.x=(W-SHOT_R-4)*2-p.x;p.vx=-Math.abs(p.vx);p.bounces++;}
 const hit=findHit(p,bubbles);if(hit)return {hit};
 if(p.y<=SHOT_R+4||p.bounces>4)return {hit:null};
 return null;
}
function trajectory(angle,bubbles,withPoints){
 const v=vec(angle),p={...ORIGIN,vx:v.x,vy:v.y,bounces:0},points=[{x:p.x,y:p.y}];
 for(let i=0;i<470;i++){
  const r=move(p,2,bubbles);
  if(withPoints&&(i%5===0||r))points.push({x:p.x,y:p.y});
  if(r)return {hit:r.hit,bounces:p.bounces,points};
 }
 return {hit:null,bounces:p.bounces,points};
}
function canReach(bubbles,target){for(let i=-75;i<=75;i++){if(trajectory(i*Math.PI/180,bubbles,false).hit?.index===target)return true}return false;}
function bubbleLayout(total,stage){
 if(stage===0||total<=3)return [[62,89],[160,65],[258,89]].slice(0,total);
 if(stage===1)return [[65,72],[160,61],[255,72],[160,145]].slice(0,total);
 return [[61,66],[160,56],[259,66],[103,140],[217,140]].slice(0,total);
}
function mount(root,ctx){
 if(!root||!ctx?.words?.length)return ()=>{};
 const words=ctx.words,shuffle=a=>ctx.shuffle(a.slice()),order=shuffle(words.map((_,i)=>i));
 const doc=root.ownerDocument,win=doc.defaultView||window;
 const random=Math.random;let round=0,bubbles=[],shot=null,angle=0,aiming=false,pointer=null,keyboard=false;
 let disposed=false,raf=0,lastTime=0,score=0,combo=0,phase='ready',nextAt=0,particles=[],rings=[],toastUntil=0,toast=null;
 let ambient=0,voiceDone=true,voiceDeadline=0,voiceRun=0;
 root.classList.add('g4-bubble-game');
 root.innerHTML='<div class="g4-bubble-top"><div class="g4-bubble-quest"><div class="g4-bubble-kicker"><span class="g4-bubble-level"></span><span class="g4-bubble-progress"></span></div><strong class="g4-bubble-meaning"></strong></div><button type="button" class="g4-bubble-listen" aria-label="中国語の発音を聞く"><i aria-hidden="true"></i><span>聞く</span></button></div><div class="g4-bubble-board"><canvas class="g4-bubble-canvas" tabindex="0" role="application" aria-label="ことばバブル・指で狙って離して発射。左右キーとスペースでも遊べます"></canvas><div class="g4-bubble-points"><span class="g4-bubble-score">0 pt</span><span class="g4-bubble-combo">0 COMBO</span></div><div class="g4-bubble-toast" aria-live="polite"></div></div><div class="g4-bubble-help"><span>☝</span><span>指でねらって離すと発射。壁でもはね返るよ。</span></div>';
 const q=s=>root.querySelector(s),canvas=q('canvas'),g=canvas.getContext('2d');
 const label=q('.g4-bubble-meaning'),level=q('.g4-bubble-level'),progress=q('.g4-bubble-progress'),toastEl=q('.g4-bubble-toast'),combEl=q('.g4-bubble-combo'),scoreEl=q('.g4-bubble-score');
 const pic=new Image(); if(ctx.art)pic.src=ctx.art;
 const mascot=new Image(); mascot.src='./assets/%20%20%20%20mouth/xiaoyin-head-p0-final.webp';
 const resize=()=>{const r=canvas.getBoundingClientRect();const d=Math.min(win.devicePixelRatio||1,2.5);if(r.width>0){canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);}};
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;observer?.observe(canvas);resize();
 const events=[];function on(el,name,fn,opt){el.addEventListener(name,fn,opt);events.push(()=>el.removeEventListener(name,fn,opt));}
 const stageFor=()=>Math.min(2,Math.floor(round*3/order.length));
 function updateHud(){
   level.textContent='STAGE '+(stageFor()+1); progress.textContent=(round+1)+' / '+order.length;
   label.textContent=words[order[round]].jp; scoreEl.textContent=score+' pt'; combEl.textContent=combo+' COMBO';
   combEl.classList.toggle('is-hot',combo>=2);
 }
 function randChoice(choices){return choices[Math.floor(random()*choices.length)];}
 function build(){
   if(disposed)return; phase='ready'; shot=null; aimReset(); toast=null; toastUntil=0;toastEl.className='g4-bubble-toast';toastEl.textContent='';
   const stage=stageFor(),n=Math.min(words.length,stage===0?3:stage===1?4:5),target=order[round];
   const choices=[target,...shuffle(words.map((_,i)=>i).filter(i=>i!==target)).slice(0,n-1)];
   let chosen=null;
   for(let attempt=0;attempt<18;attempt++){
     const layout=bubbleLayout(n,stage),mix=shuffle(choices);
     const set=layout.map((p,i)=>({x:p[0],y:p[1],r:RAD,index:mix[i],color:Math.floor(random()*PAL.length),dead:false,kick:0}));
     // A bumper appears in the last stage; do not generate a blocked puzzle.
     if(stage===2&&n>=4)set.push({x:160,y:205,r:15,index:-1,color:0,dead:false,kick:0,rock:true});
     if(canReach(set,target)){chosen=set;break;}
   }
   if(!chosen){const layout=bubbleLayout(n,0);chosen=layout.map((p,i)=>({x:p[0],y:p[1],r:RAD,index:choices[i],color:i%PAL.length,dead:false,kick:0}));}
   // Safety for very short lessons: all target cards always exist and are physically reachable.
   if(!sameRound(chosen,target)||!canReach(chosen,target))chosen=[{x:160,y:72,r:RAD,index:target,color:0,dead:false,kick:0}];
   bubbles=chosen;updateHud();ctx.cue?.(target);
 }
 function aimReset(){aiming=false;keyboard=false;pointer=null;angle=0;}
 function showToast(text,sub,ok){toast={text,sub,ok};toastEl.className='g4-bubble-toast '+(ok?'is-good':'is-bad');toastEl.textContent='';const strong=doc.createElement('strong');strong.textContent=text;const small=doc.createElement('span');if(ok){strong.dataset.arcadeWord=String(order[round]);const py=doc.createElement('span');py.className='arcade-pinyin';py.textContent=words[order[round]].py+'  ';const points=doc.createElement('span');points.textContent=sub;small.append(py,points);}else small.textContent=sub;toastEl.append(strong,small);toastUntil=performance.now()+900;}
 function point(e){const r=canvas.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/r.width*W,0,W),y:clamp((e.clientY-r.top)/r.height*H,0,H)};}
 function setAim(p){angle=clamp(Math.atan2(p.x-ORIGIN.x,Math.max(20,ORIGIN.y-p.y)),-1.31,1.31);}
 function fire(){if(phase!=='ready'||shot)return;toastUntil=0;toastEl.className='g4-bubble-toast';toastEl.textContent='';const v=vec(angle);shot={...ORIGIN,vx:v.x,vy:v.y,bounces:0,trail:[]};phase='flight';aimReset();}
 on(canvas,'pointerdown',e=>{if(disposed||phase!=='ready'||e.button>0||e.isPrimary===false)return;pointer=e.pointerId;aiming=true;keyboard=false;setAim(point(e));canvas.setPointerCapture?.(pointer);e.preventDefault();});
 on(canvas,'pointermove',e=>{if(pointer!==e.pointerId||!aiming)return;setAim(point(e));e.preventDefault();});
 on(canvas,'pointerup',e=>{if(pointer!==e.pointerId||!aiming)return;setAim(point(e));try{canvas.releasePointerCapture?.(pointer)}catch{};fire();e.preventDefault();});
 on(canvas,'pointercancel',e=>{if(pointer===e.pointerId)aimReset();});
 on(canvas,'lostpointercapture',e=>{if(pointer===e.pointerId)aimReset();});
 on(canvas,'keydown',e=>{if(phase!=='ready')return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();keyboard=true;angle=clamp(angle+(e.key==='ArrowLeft'?-.065:.065),-1.31,1.31);}else if(e.key===' '||e.key==='Enter'){e.preventDefault();fire();}});
 on(q('.g4-bubble-listen'),'click',()=>{if(!disposed&&phase!=='celebrate'&&phase!=='finished')ctx.play(order[round],{conceal:true});});
 function burst(b,ok){
  const x=b?.x??(shot?.x||ORIGIN.x),y=b?.y??(shot?.y||ORIGIN.y),colors=ok?['#fffbc9','#9cfbf4','#ffb76b','#d9c0ff']:['#ff937d','#ffe2d4','#8ab5cf'];
  for(let i=0;i<(ok?30:10);i++){let t=random()*Math.PI*2,s=35+random()*(ok?145:70);particles.push({x,y,vx:Math.cos(t)*s,vy:Math.sin(t)*s,life:.48+random()*.45,t:0,c:randChoice(colors),r:1.4+random()*3.4});}
  rings.push({x,y,t:0,life:.7,c:ok?'#ffedaa':'#ff9d8b'});
 }
 function finishShot(result,time){
   const b=result.hit,correct=b?.index===order[round],bounce=shot.bounces;
   burst(b,correct);
   if(correct){b.dead=true;combo++;score+=100+Math.min(60,(combo-1)*10)+Math.min(30,bounce*15);phase='celebrate';nextAt=time+1050;ctx.fx?.(true);voiceDone=false;voiceDeadline=time+12500;const token=++voiceRun;showToast(words[order[round]].zh,'+'+(100+Math.min(60,(combo-1)*10)+Math.min(30,bounce*15)),true);Promise.resolve(ctx.play(order[round])).catch(()=>{}).finally(()=>{if(token===voiceRun)voiceDone=true;});scoreEl.textContent=score+' pt';combEl.textContent=combo+' COMBO';combEl.classList.toggle('is-hot',combo>=2);}
   else{combo=0;phase='retry';nextAt=time+480;if(b)b.kick=1;ctx.fx?.(false);combEl.textContent='0 COMBO';combEl.classList.remove('is-hot');showToast(b?.rock?'岩に当たった！':b?'ちがうことば':'もう一度',b?.rock?'壁を使ってねらおう':b?.index>=0?words[b.index].zh+' ・ '+words[b.index].jp:'光のガイドを使おう',false);}
   shot=null;
 }
 function tick(time){
   if(disposed)return;if(!root.isConnected){cleanup();return;}const dt=lastTime?Math.min((time-lastTime)/1000,.045):0;lastTime=time;ambient+=dt;
   if(phase==='flight'&&shot){let left=560*dt;while(left>0&&shot){let step=Math.min(2,left);left-=step;const r=move(shot,step,bubbles);if(r){finishShot(r,time);break;}}if(shot){shot.trail.push({x:shot.x,y:shot.y});if(shot.trail.length>12)shot.trail.shift();}}
   if(phase==='retry'&&time>=nextAt){phase='ready';}
   if(phase==='celebrate'&&time>=nextAt&&(voiceDone||time>=voiceDeadline)){if(round+1>=order.length){phase='finished';ctx.finish();}else{round++;build();}}
   if(toastUntil&&time>=toastUntil&&(phase!=='celebrate'||voiceDone||time>=voiceDeadline)){toastEl.className='g4-bubble-toast';toastEl.textContent='';toastUntil=0;toast=null;}
   bubbles.forEach(b=>b.kick=Math.max(0,b.kick-dt*3));
   for(const p of particles){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=50*dt;}particles=particles.filter(p=>p.t<p.life);
   for(const r of rings)r.t+=dt;rings=rings.filter(r=>r.t<r.life);
   if(g&&canvas.width&&canvas.height)draw(time);
   if(!disposed)raf=win.requestAnimationFrame(tick);
 }
 function disk(x,y,r,fill){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=fill;g.fill();}
 function stroke(x,y,r,c,width){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=width;g.stroke();}
 function star(x,y,r,c){g.save();g.fillStyle=c;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.25,y-r*.25);g.lineTo(x+r,y);g.lineTo(x+r*.25,y+r*.25);g.lineTo(x,y+r);g.lineTo(x-r*.25,y+r*.25);g.lineTo(x-r,y);g.lineTo(x-r*.25,y-r*.25);g.closePath();g.fill();g.restore();}
 function backdrop(time){
   const grad=g.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#164c73');grad.addColorStop(.45,'#15536c');grad.addColorStop(1,'#092d4f');g.fillStyle=grad;g.fillRect(0,0,W,H);
   if(pic.complete&&pic.naturalWidth){let ratio=Math.max(W/pic.naturalWidth,H/pic.naturalHeight),iw=pic.naturalWidth*ratio,ih=pic.naturalHeight*ratio;g.globalAlpha=.21;g.drawImage(pic,(W-iw)/2,(H-ih)/2,iw,ih);g.globalAlpha=1;}
   const light=g.createRadialGradient(40,15,4,40,15,260);light.addColorStop(0,'#e5f9c84a');light.addColorStop(1,'#e5f9c800');g.fillStyle=light;g.fillRect(0,0,W,H);
   const tint=g.createLinearGradient(0,0,0,H);tint.addColorStop(0,'#052b5523');tint.addColorStop(1,'#081f4ab0');g.fillStyle=tint;g.fillRect(0,0,W,H);
   g.strokeStyle='#99dfe34c';g.lineWidth=1.4;g.beginPath();g.moveTo(12,16);g.lineTo(12,H-20);g.moveTo(W-12,16);g.lineTo(W-12,H-20);g.stroke();
   for(let i=0;i<18;i++){const x=(i*79+33)%W,y=(i*59+(Math.sin(time/1200+i)*6)+H)%H;g.globalAlpha=.20+Math.sin(time/650+i)*.13;star(x,y,1.2+i%3*.7,'#e2f8ca');}g.globalAlpha=1;
 }
 function drawBubble(b,time){
   if(b.dead)return;const x=b.x+(b.kick?Math.sin(b.kick*20)*b.kick*6:0),y=b.y,r=b.r;
   if(b.rock){g.save();g.shadowColor='#101d37';g.shadowBlur=8;disk(x,y,r,'#13394a');g.shadowBlur=0;stroke(x,y,r-1,'#e8c77c',2);stroke(x,y,r-5,'#7d99ae',1);g.fillStyle='#ffe1a7';g.font='bold 13px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('◉',x,y);g.restore();return;}
   const pal=PAL[b.color],gr=g.createRadialGradient(x-r*.37,y-r*.5,r*.06,x,y,r);gr.addColorStop(0,pal[0]);gr.addColorStop(.44,pal[1]);gr.addColorStop(1,pal[2]);
   g.save();g.shadowColor=pal[1];g.shadowBlur=12;disk(x,y,r,gr);g.shadowBlur=0;stroke(x,y,r-1,'#ffffffc8',1.6);stroke(x,y,r-4,'#ffffff46',1.3);
   g.fillStyle='#fff7';g.beginPath();g.ellipse(x-r*.28,y-r*.53,r*.39,r*.13,-.35,0,Math.PI*2);g.fill();
   const txt=words[b.index]?.zh||'',chars=Array.from(txt),lines=chars.length>3?[chars.slice(0,Math.ceil(chars.length/2)).join(''),chars.slice(Math.ceil(chars.length/2)).join('')]:[txt];
   g.textAlign='center';g.textBaseline='middle';g.font='900 '+(lines.length>1?18:chars.length>2?18:23)+'px "Noto Sans CJK SC","Hiragino Sans",sans-serif';g.fillStyle='#113247';
   lines.forEach((s,i)=>g.fillText(s,x,y+(i-(lines.length-1)/2)*20+1,2*r-11));
   if((time/800+b.index)%3<.9)star(x+r*.56,y-r*.63,3.2,'#fffce5');g.restore();
 }
 function pearl(x,y,r,color='#9df4ef'){const gr=g.createRadialGradient(x-r*.5,y-r*.55,0,x,y,r);gr.addColorStop(0,'#fffdf0');gr.addColorStop(.45,color);gr.addColorStop(1,'#23a5c0');g.save();g.shadowColor=color;g.shadowBlur=9;disk(x,y,r,gr);g.shadowBlur=0;stroke(x,y,r-.5,'#d8ffff',1.2);g.restore();}
 function drawCannon(){
   // Stationary shooter is always clearly visible. The projectile follows the guide exactly.
   g.save();g.translate(ORIGIN.x,ORIGIN.y);const mag=g.createLinearGradient(0,-12,0,19);mag.addColorStop(0,'#ffeeb2');mag.addColorStop(1,'#da8c38');disk(0,0,24,'#102b4d');stroke(0,0,24,'#ffe5a4',2);disk(0,0,20,mag);
   if(mascot.complete&&mascot.naturalWidth){g.save();g.beginPath();g.arc(0,0,17,0,2*Math.PI);g.clip();const iw=mascot.naturalWidth,ih=mascot.naturalHeight,s=Math.max(34/iw,34/ih);g.drawImage(mascot,-iw*s/2,-ih*s/2,iw*s,ih*s);g.restore();}else{g.fillStyle='#17394b';g.font='bold 15px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('●',0,0);}
   g.restore();if(phase==='ready'){const v=vec(angle);pearl(ORIGIN.x+v.x*15,ORIGIN.y+v.y*15,SHOT_R,'#b4fff4');}
 }
 function draw(time){
   g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);g.clearRect(0,0,W,H);backdrop(time);
   if(phase==='ready'&&(aiming||keyboard)){const tr=trajectory(angle,bubbles,true),c='#f3ffdb';g.save();for(let i=1;i<tr.points.length;i++){const p=tr.points[i];g.globalAlpha=Math.max(.28,.95-i*.013);disk(p.x,p.y,2.4,c);}g.globalAlpha=1;const end=tr.points.at(-1);if(end)stroke(end.x,end.y,10,'#fff2a0',1.7);g.restore();}
   bubbles.forEach(b=>drawBubble(b,time));
   if(shot){shot.trail.forEach((p,i)=>{g.globalAlpha=i/shot.trail.length*.55;disk(p.x,p.y,1+4*i/shot.trail.length,'#bcffed');});g.globalAlpha=1;pearl(shot.x,shot.y,SHOT_R,'#aaffed');}
   for(const r of rings){let f=r.t/r.life;g.globalAlpha=1-f;stroke(r.x,r.y,12+f*55,r.c,3*(1-f)+.5);}g.globalAlpha=1;
   for(const p of particles){let a=1-p.t/p.life;g.globalAlpha=a;star(p.x,p.y,p.r,p.c);}g.globalAlpha=1;
   drawCannon();
 }
 function cleanup(){if(disposed)return;disposed=true;observer?.disconnect();win.cancelAnimationFrame(raf);events.forEach(fn=>fn());root.classList.remove('g4-bubble-game');}
 build();raf=win.requestAnimationFrame(tick);return cleanup;
}
window.KP_G4_ARCADE_BUBBLE=Object.freeze({mount});
})();
