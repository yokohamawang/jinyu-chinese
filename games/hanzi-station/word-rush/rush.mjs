import {installContextReview} from "../shared/context-review.mjs?v=301.928";
import {rounds,makeRun,fire,land,select,release,word} from "./course.mjs?v=301.586";
const $=(id)=>document.getElementById(id), root=$("rush"), train=$("train"), art=$("art"), fx=$("effects");
const spacing=545, loopLength=spacing*rounds.length+82, CRUISE=79;
const fleet=[train,...rounds.slice(1).map(()=>{
 const t=train.cloneNode(true);
 t.removeAttribute("id");
 t.querySelectorAll("[id]").forEach(node=>node.removeAttribute("id"));
 train.parentNode.append(t);return t;
})];
const allSlots=fleet.map(t=>[...t.querySelectorAll(".slot")]);
fleet.slice(1).forEach((t,k)=>{
 const full=t.querySelector("image"), ns=full.namespaceURI;
 for(const [x,width] of [[56,307],[374,217]]){
   const car=document.createElementNS(ns,"svg");
   for(const [name,value] of Object.entries({x,y:318,width,height:109,viewBox:"318 0 217 109",preserveAspectRatio:"none"}))car.setAttribute(name,String(value));
   const sprite=full.cloneNode(true);sprite.setAttribute("x","0");sprite.setAttribute("y","0");
   car.append(sprite);t.insertBefore(car,full);
 }
 full.remove();
 const slot=allSlots[k+1][0];
 slot.setAttribute("transform","translate(-54 0)");
 slot.dataset.shift="-54";
});
const allChars=allSlots.map(a=>a.map(c=>c.querySelector(".carGlyph")));
const allPinyin=allSlots.map(a=>a.map(c=>c.querySelector(".carPinyin")));
function bellows(t,left,right){
 const ns=t.namespaceURI;
 const g=document.createElementNS(ns,"g");
 g.setAttribute("class","bellows");
 const add=(tag,attrs)=>{
   const el=document.createElementNS(ns,tag);
   Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));
   g.append(el);
 };
 add("rect",{x:left,y:343,width:right-left,height:72,rx:6,fill:"#3a2834",stroke:"#b78364","stroke-width":1.4});
 for(let x=left+3;x<right-1;x+=3.3)add("path",{d:"M"+x+" 346v65",stroke:"#d4a78e","stroke-width":".85",opacity:".43"});
 add("path",{d:"M"+(left+1)+" 410H"+(right-1)+"M"+(left+1)+" 346H"+(right-1),stroke:"#f4cc9c","stroke-width":"1",opacity:".75"});
 t.insertBefore(g,t.firstChild);
}
fleet.forEach((t,i)=>{
 // The first two joins to following pairs. The tail on the open loop does not attach to the nose.
 if(i<2)bellows(t,580,610);
 // Join the image's factory connection behind the first pair and the two split trailing wagons.
 bellows(t,i===0?358:354,i===0?378:382);
});
const progress=$("progress"), instruction=$("instruction"), announce=$("speech");
const fullMeaning={guest:"お客さん",air:"空気",good:"いいね・悪くない"};
const pods=[...document.querySelectorAll(".pod")];

const svgNS="http://www.w3.org/2000/svg";
const lines=Array.from({length:15},(_,i)=>{
 const node=document.createElementNS(svgNS,"path"); node.dataset.n=i; $("speedLines").append(node);return node;
});
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const acClass=window.AudioContext||window.webkitAudioContext;
let context=null;
try{if(acClass)context=new acClass();}catch{}
const loadClip=(name)=>{
 const clip={buffer:null};
 if(context)fetch("./audio/"+name+".mp3?v=301.593").then(res=>{if(!res.ok)throw Error();return res.arrayBuffer()}).then(b=>context.decodeAudioData(b)).then(b=>{clip.buffer=b}).catch(()=>{});
 return clip;
};
const clips=Object.fromEntries(rounds.map(r=>{
 const clip=loadClip(r.audio), fallback=new Audio("./audio/"+r.audio+"-tap.mp3?v=301.593"); fallback.preload="auto";
 clip.fallback=fallback;
 return [r.audio,clip];
}));
let audioEnabled=false, passingVoice=null, passingFallback=null, resultVoice=null;
const resumeAudio=()=>{
 if(context&&context.state!=="running")context.resume().catch(()=>{});
};
root.addEventListener("click",e=>{
 if(!e.isTrusted)return;
 audioEnabled=true;resumeAudio();
},true);
const scheduleClip=(clip,ms=0)=>{
 if(!context||context.state==="closed"||!clip.buffer)return null;
 const source=context.createBufferSource();
 source.buffer=clip.buffer;source.connect(context.destination);
 source.start(context.currentTime+ms/1000);
 return source;
};
function stopPassingVoice(){
 if(passingVoice){try{passingVoice.stop();}catch{} passingVoice=null;}
 if(passingFallback){passingFallback.pause();passingFallback=null;}
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopPassingVoice();});
const clipAtImpact=(key,ms)=>{
 const c=clips[key];
 stopPassingVoice();
 // A completed word always owns the audio channel, including while waiting for impact.
 try{
   const source=scheduleClip(c,ms);
   if(source){
     resultVoice=source;
     source.onended=()=>{if(resultVoice===source)resultVoice=null;};
     return;
   }
 }catch{}
 // Keep the existing gesture-time fallback for a completed word.
 c.fallback.currentTime=0;c.fallback.play().catch(()=>{});
};
let run=makeRun(), shot=null, burst=[], sparks=[], lockAt=0, pos=0, last=0, sx=1, sy=1;
let camera=-48, visibleIndex=-1;
const getCars=()=>allSlots[run.index], getChars=()=>allChars[run.index];
const convoyX=(index)=>((index*spacing-camera+loopLength/2)%loopLength+loopLength)%loopLength-loopLength/2;
// Listen to the full word as a clue, while leaving the blank visually empty.
// Each active word has an exact existing recording, also used after success.
const heardOnPass=rounds.map(()=>false);
const listenButton=$("listenWord");
function wordOnPass(i,manual=false){
 if(i<0||!rounds[i]||run.completed.has(i)||run.phase!=="ready"||resultVoice)return false;
 const clip=clips[rounds[i].audio];
 if(!clip)return false;
 if(manual){stopPassingVoice();resumeAudio();}
 if(passingVoice||passingFallback)return false;
 try{
   const source=scheduleClip(clip);
   if(source){
     heardOnPass[i]=true;passingVoice=source;
     source.onended=()=>{if(passingVoice===source)passingVoice=null;};
     return true;
   }
 }catch{}
 // On first manual tap, if decoding is still pending, play the existing HTML audio.
 if(manual){
   const player=clip.fallback;player.currentTime=0;
   heardOnPass[i]=true;passingFallback=player;
   const done=()=>{if(passingFallback===player)passingFallback=null;};
   player.addEventListener("ended",done,{once:true});
   player.play().catch(()=>{done();heardOnPass[i]=false;});
   return true;
 }
 return false;
}
listenButton.addEventListener("click",()=>wordOnPass(visibleIndex,true));
function voicePassingCar(){
 rounds.forEach((r,i)=>{
   const slot=allSlots[i][r.target];
   const x=Number(slot.querySelector(".bullseye").getAttribute("cx"))+Number(slot.dataset.shift||0)+convoyX(i);
   if(x<8||x>632)heardOnPass[i]=false;
 });
 listenButton.disabled=run.phase!=="ready"||visibleIndex<0;
 if(!audioEnabled||context?.state!=="running"||document.hidden||run.phase!=="ready"||passingVoice||passingFallback||resultVoice||
    Object.values(clips).some(c=>!c.fallback.paused&&!c.fallback.ended))return;
 if(visibleIndex>=0&&!heardOnPass[visibleIndex])wordOnPass(visibleIndex);
}

function measure(){sx=root.clientWidth/640;sy=root.clientHeight/620;}
new ResizeObserver(measure).observe(root);measure();
function sync(){
 root.dataset.round=run.index;
 root.dataset.phase=run.phase==="ready"&&visibleIndex<0?"waiting":run.phase;
 [...progress.children].forEach((p,i)=>p.classList.toggle("on",i<run.hits));
 progress.setAttribute("aria-label",run.hits+" / "+rounds.length);
}
function show(){
 const r=rounds[run.index];
 allSlots.forEach((slots,j)=>slots.forEach((c,i)=>{
  const round=rounds[j], solved=run.completed.has(j), isTarget=i===round.target;
  c.classList.toggle("open",isTarget&&!solved);
  c.classList.toggle("locked",isTarget&&solved);
  allChars[j][i].textContent=isTarget?(solved?round.answer:""):round.given;
  allPinyin[j][i].textContent=isTarget&&!solved?"":round.pinyin[i];
 }));
 pods.forEach((p,i)=>{p.classList.remove("firing");p.querySelector(".bubble").textContent=r.tiles[i];p.setAttribute("aria-label",r.tiles[i]);p.removeAttribute("aria-disabled");});
 const waiting=visibleIndex<0;
 root.classList.toggle("passing",waiting);
 pods.forEach(p=>p.setAttribute("aria-disabled",String(waiting)));
 instruction.textContent=waiting?"次の車両がくるよ":"空いた車両に、漢字をとばそう";
 sync();
}
const screenPoint=(slot,index=run.index)=>{
 const car=allSlots[index][slot], matrix=car.getScreenCTM(), bounds=root.getBoundingClientRect();
 const glass=car.querySelector(".bullseye");
 const point=new DOMPoint(Number(glass.getAttribute("cx")),Number(glass.getAttribute("cy"))).matrixTransform(matrix);
 return {x:point.x-bounds.x,y:point.y-bounds.y};
};
function findVisible(){
 const options=rounds.flatMap((r,i)=>{
   if(run.completed.has(i))return [];
   const slot=allSlots[i][r.target];
   const cx=Number(slot.querySelector(".bullseye").getAttribute("cx"))+Number(slot.dataset.shift||0)+convoyX(i);
   return cx>=8 && cx<=632 ? [{i,cx}] : [];
 }).sort((a,b)=>a.cx-b.cx);
 return options.some(o=>o.i===visibleIndex)?visibleIndex:options[0]?.i??-1;
}
function aim(){
 if(run.phase!=="ready")return;
 const nowVisible=findVisible();
 if(nowVisible===visibleIndex)return;
 visibleIndex=nowVisible;
 if(nowVisible>=0)select(run,nowVisible);
 show();
}
const bubblePoint=p=>{
 const b=p.querySelector(".bubble").getBoundingClientRect(),rr=root.getBoundingClientRect();
 return {x:b.x-rr.x+b.width/2,y:b.y-rr.y+b.height/2, scale:b.width/64};
};
function shoot(e){
 if(run.phase!=="ready"||visibleIndex<0||findVisible()!==visibleIndex)return;
 const p=e.currentTarget;
 const f=fire(run,p.getAttribute("aria-label"));if(!f)return;
 const src=bubblePoint(p);
 const n=document.createElement("div"); n.className="shot"+(p.dataset.side==="1"?" teal":"");n.textContent=f.tile; n.lang="zh-CN";
 fx.append(n);p.classList.add("firing");pods.forEach(x=>x.setAttribute("aria-disabled","true"));
 const target=screenPoint(f.round.target), dist=Math.hypot(src.x-target.x,src.y-target.y);
 const untilExit=1000*Math.max(0,target.x-2)/(CRUISE*sx);
 const duration=reduced?180:Math.max(56,Math.min(430,140+dist*1.05,untilExit*.83));
 shot={...f,src,n,p,t:performance.now(),duration};sync();
 if(f.hit)clipAtImpact(f.round.audio,duration);
}
pods.forEach(p=>p.addEventListener("click",shoot));
function pop(x,y,t){
 const ring=document.createElement("div");ring.className="ring";fx.append(ring);burst.push({ring,x,y,t});
 for(let i=0;i<20;i++){
  const a=i*2.39996,d=30+(i*13)%79,node=document.createElement("i");node.className="petal";
  node.style.setProperty("--size",(5+i%9)+"px");node.style.setProperty("--pc",["#ffefb9","#79e8e2","#ffa393"][i%3]);
  fx.append(node);sparks.push({node,x,y,t,dx:Math.cos(a)*d,dy:Math.sin(a)*d,angle:a});
 }
}
function done(){
 sync(); $("launch").hidden=true;$("final").hidden=false;
 if(document.activeElement?.classList.contains("pod"))$("replay").focus({preventScroll:true});
 announce.textContent="ことばが 3 つ つながった！";listenButton.hidden=true;
}
$("replay").addEventListener("click",()=>{
 stopPassingVoice();heardOnPass.fill(false);listenButton.hidden=false;
 run=makeRun();lockAt=0;camera=-48;visibleIndex=-1;announce.textContent=""; $("launch").hidden=false;$("final").hidden=true;aim();
 pods[0].focus({preventScroll:true});
});
function frame(now){
 const dt=Math.max(0,Math.min(.04,(now-(last||now-16))/1000));last=now;
 if(!reduced){camera=(camera+dt*CRUISE)%loopLength;pos+=dt*216;}
 aim();
 const shift=(p,l)=>"translate("+(p%l)+" 0)";
 const left=r=>Math.max(0,Math.min(1,r));
 $("clouds").setAttribute("transform",shift(pos*.038,590));
 $("far").setAttribute("transform",shift(pos*.1,640));
 $("near").setAttribute("transform",shift(pos*.48,340));
 $("ties").setAttribute("transform",shift(pos,92));
 $("lightFlow").setAttribute("transform",shift(pos*1.27,181));
 $("speedLines").setAttribute("opacity",reduced?"0":".19");
 for(const l of lines){
   const n=Number(l.dataset.n), x=(pos*(1.1+n*.025)+83*n)%810-136, y=236+(n*121)%253;
   l.setAttribute("d","M"+x+" "+y+"h"+(21+(n*13)%32));
   l.setAttribute("stroke-width",n%6===0?2:1);l.style.opacity=n%3===0?".75":".31";
 }
 const heightFactor=Math.min(1.05,sx/sy*1.22);
 fleet.forEach((t,i)=>{
   const x=convoyX(i);
   t.setAttribute("transform","translate("+x+" 431) scale(1 "+heightFactor+") translate(0 -431)");
   t.classList.toggle("activeTrain",i===visibleIndex&&run.phase!=="finished");
 });
 if(shot){
   const s=shot, a=left((now-s.t)/s.duration), dest=screenPoint(s.round.target);
   let x,y,k;
   if(s.hit){
     const u=1-Math.pow(1-a,1.45);
     x=s.src.x+(dest.x-s.src.x)*u;
     y=s.src.y+(dest.y-s.src.y)*u;
     k=s.src.scale*(1-.26*u);
     s.n.style.setProperty("--tilt",Math.atan2(dest.y-s.src.y,dest.x-s.src.x)*180/Math.PI+"deg");
   }else{
     x=s.src.x+(dest.x-s.src.x)*Math.sin(a*Math.PI)*.42; y=s.src.y-Math.sin(a*Math.PI)*Math.min(72,(s.src.y-dest.y)*.5);k=s.src.scale*(1-.25*Math.sin(a*Math.PI));
   }
   s.n.style.transform="translate3d("+x+"px,"+y+"px,0) scale("+k+")";
   if(a===1){
     land(run,s);s.p.classList.remove("firing");s.n.remove();shot=null;
     if(s.hit){
       getChars()[s.round.target].textContent=s.tile;
       allPinyin[run.index][s.round.target].textContent=s.round.pinyin[s.round.target];
       getCars()[s.round.target].classList.remove("open");
       getCars()[s.round.target].classList.add("locked");
       announce.textContent=word(s.round)+"。"+fullMeaning[s.round.audio];
       instruction.replaceChildren();const label=document.createElement("strong");label.lang="zh-Hans";label.textContent=word(s.round);const ja=document.createElement("span");ja.lang="ja";ja.textContent=fullMeaning[s.round.audio];instruction.append(label,ja);
       lockAt=now+Math.max(2300,(clips[s.round.audio].buffer?.duration||1.03)*1000+550);
       fleet[run.index].classList.add("flashed");
       pop(dest.x,dest.y,now);
     }else{
       pods.forEach(p=>p.removeAttribute("aria-disabled"));
       instruction.textContent="もうひとつの漢字をためそう";
     }
     sync();
   }
 }
 if(run.phase==="locked"&&now>=lockAt){
   fleet[run.index].classList.remove("flashed");
   release(run);
   if(run.phase==="finished"){done();}
   else{
     const next=(run.index+1)%rounds.length;
     if(reduced)camera=next*spacing-48;
     visibleIndex=-1;show();aim();
   }
 }
 burst=burst.filter(o=>{let p=left((now-o.t)/365);if(p>=1){o.ring.remove();return false;}o.ring.style.transform="translate3d("+o.x+"px,"+o.y+"px,0) scale("+(1+p*(reduced?.35:1.7))+")";o.ring.style.opacity=1-p;return true;});
 sparks=sparks.filter(o=>{let p=left((now-o.t)/460);if(p>=1){o.node.remove();return false;}const k=reduced?.22:1; o.node.style.transform="translate3d("+(o.x+o.dx*p*k)+"px,"+(o.y+o.dy*p*k+p*p*12)+"px,0) rotate("+o.angle+"rad)";o.node.style.opacity=1-p;return true;});
 voicePassingCar();
 requestAnimationFrame(frame);
}
aim(); requestAnimationFrame(frame);

installContextReview("rush", $("contextReview"),{stopGameAudio:()=>{stopPassingVoice();if(resultVoice){try{resultVoice.stop();}catch{}resultVoice=null;}for(const c of Object.values(clips))c.fallback.pause();}});
