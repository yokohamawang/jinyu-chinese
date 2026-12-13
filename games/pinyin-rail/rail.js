"use strict";
const $=s=>document.querySelector(s);
const cab=$(".cab"),voice=$("#voice"),yard=$("#yard"),runner=$("#runner");
const gameAudio=window.KPArcadeAudio?.create(cab,{theme:"swing"});
if(gameAudio?.button)cab.querySelector("header > div").append(gameAudio.button);
const stageNames=["双駅区間","入換区間","夜の急行"];
const names=["灯の駅","川の駅"];
const deck={
  bo:["b","ō","bo1"], po:["p","ō","po1"], mo:["m","ō","mo1"], fo:["f","ō","fo1"],
  de:["d","ē","de1"], te:["t","ē","te1"], ne:["n","ē","ne1"], le:["l","ē","le1"],
  ge:["g","ē","ge1"], ke:["k","ē","ke1"], he:["h","ē","he1"],
  ji:["j","ī","ji1"], qi:["q","ī","qi1"], xi:["x","ī","xi1"]
};
const plans=[[["bo","mo"],["po","fo"]],[["de","le"],["te","ne"]],[["qi","ge"],["ji","ke"]]];
const cohorts={o:["b","p","m","f"],e:["d","t","n","l","g","k","h"],i:["j","q","x"]};
const vowels=["ō","ó","ǒ","ò","ē","é","ě","è","ī","í","ǐ","ì"];
let stage,left,active,selected,point,chain,best,counts,errors,first,orders,memory,mode="ready",quiet=matchMedia("(prefers-reduced-motion: reduce)").matches,timer,audioToken=0,raf;
function setMode(value){mode=value;cab.dataset.state=value;sync();}
function random(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;}
function phase(i){return i===0?["ō","ē","ī"]:i===1?["e","o","i"].map(x=>({e:"é",o:"ó",i:"í"})[x]):vowels;}
function current(){return deck[left[active][0]];}
function build(){
 const [head,tail]=current(), own=({ō:"o",ē:"e",ī:"i"})[tail];
 const pool=stage===2?cohorts[own].filter(x=>x!==head):Object.values(cohorts).flat().filter(x=>x!==head);
 const toneOptions=stage===0?phase(0):stage===1?[...phase(0),...phase(1)]:vowels;
 const tonePool=toneOptions.filter(x=>x!==tail);
 const otherTones=vowels.filter(x=>x.normalize("NFD")[0]===own&&x!==tail);
 const others=stage===2?random(otherTones).slice(0,2):random(tonePool).slice(0,2);
 orders={engine:random([head,...random(pool).slice(0,2)]),car:random([tail,...others])};
}
function announce(s){$("#instruction").textContent=s;}
function prepare(stockFocus){
 const key=left[active][0];
 let slot=memory.get(key);
 if(!slot){selected={engine:null,car:null};build();slot={selected,errors:0,orders};memory.set(key,slot);}
 selected=slot.selected;errors=slot.errors;orders=slot.orders;cab.dataset.dest=active;
 $("#dispatch").textContent=names[active]+" · "+(stage+1)+" / 3";
 $("#joint-engine").textContent=selected.engine??"？";$("#joint-car").textContent=selected.car??"？";
 const frag=document.createDocumentFragment();
 for(const [index,kind] of ["engine","car"].entries()){
  const row=document.createElement("div");row.className="row";
  const label=document.createElement("span");label.className="row-label";label.textContent=index?"客車":"機関車";row.append(label);
  for(const item of orders[kind]){
   const b=document.createElement("button");b.type="button";b.className="stock";b.dataset.kind=kind;b.dataset.item=item;
   b.setAttribute("aria-label",label.textContent+" "+item);b.setAttribute("aria-pressed",selected[kind]===item);
   const a=document.createElement("span");a.className="body";a.setAttribute("aria-hidden","true");const l=document.createElement("span");l.className="letter";l.textContent=item;
   b.append(a,l);b.addEventListener("click",()=>select(kind,item,b));row.append(b);
  }frag.append(row);
 }yard.replaceChildren(frag);
 setMode("listen");
 announce("聞こえた音の機関車と客車をえらぼう");
 if(stockFocus) $("#listen").focus({preventScroll:true});
 play();
}
function sync(){
 $("#score").textContent=point??0;
 document.querySelectorAll(".journey span").forEach((e,i)=>{e.classList.toggle("here",i===stage&&mode!=="done"&&mode!=="ready");e.classList.toggle("past",mode==="done"||i<stage);if(i===stage&&mode!=="done"&&mode!=="ready")e.setAttribute("aria-current","step");else e.removeAttribute("aria-current");});
 document.querySelectorAll(".station").forEach((e,i)=>{
  const on=i===active&&["listen","moving"].includes(mode), pending=left?.[i]?.length;
  e.disabled=!pending||mode!=="listen";
  e.setAttribute("aria-pressed",on);
  e.querySelector("small").textContent=mode==="done"?"運行完了":mode==="ready"?"待機中":on?(mode==="moving"?"入線中":"運行中"):pending?"呼び出し":"到着済み";
  e.querySelector("b").textContent=counts?.[i]??0;
 });
 $("#listen").disabled=mode!=="listen";
 yard.querySelectorAll("button").forEach(b=>b.disabled=mode!=="listen");
}
function play(){
 if(!left?.[active]?.length)return;
 const id=++audioToken,src=new URL("../../assets/audio/p16/"+current()[2]+".wav",location.href).href;
 if(voice.src===src){voice.pause();try{voice.currentTime=0}catch(_){}}
 else voice.src=src;
 $("#listen").classList.add("is-playing");
 const clean=()=>{if(id===audioToken){gameAudio?.listen(false);$("#listen").classList.remove("is-playing");}};
 voice.onended=clean;
 voice.onerror=()=>{clean();if(id===audioToken&&mode==="listen")announce("音を読み込めません。もう一度聞くを押してね");};
 gameAudio?.listen(true);voice.play().catch(()=>{if(id===audioToken){clean();if(mode==="listen")announce("もう一度聞くを押して音を聞こう");}});
}
function select(kind,item,b){
 if(mode!=="listen")return;
 const t=current(), key=kind==="engine"?0:1;
 if(item!==t[key]){
  errors++;memory.get(left[active][0]).errors=errors;chain=0;
  announce(kind==="engine"?"おしい。音のはじまりを聞き直そう":"おしい。音の終わりを聞き直そう");
  b.setAttribute("aria-invalid","true");setTimeout(()=>b.removeAttribute("aria-invalid"),320);play();
  if(errors>=3){for(const el of yard.querySelectorAll("button"))if(el.dataset.kind===kind&&el.dataset.item===t[key])el.classList.add("is-hint");}
  return;
 }
 selected[kind]=item;
 b.setAttribute("aria-pressed","true");b.classList.remove("is-hint");
 $(kind==="engine"?"#joint-engine":"#joint-car").textContent=item;
 if(selected.engine&&selected.car)dispatch();
 else announce(kind==="engine"?"機関車を連結。次は客車！":"客車を連結。次は機関車！");
}
function flares(n=20){
 const f=document.createDocumentFragment();
 for(let k=0;k<n;k++){const b=document.createElement("i"),a=k*2.4,r=18+(k*9)%74;
 b.style.cssText="--ang:"+a+"rad;--x:"+Math.cos(a)*r+"px;--y:"+Math.sin(a)*r+"px;--delay:"+(k%4)*45+"ms;--spark:"+ (k%2?"#ffe29a":"#8effe9");f.append(b);}
 $("#burst").replaceChildren(f);
}
function roll(dest,t,duration,onArrive){
 cancelAnimationFrame(raf);
 const p=$("#route"+dest), length=p.getTotalLength(), started=performance.now();
 runner.replaceChildren();runner.hidden=false;
 const pieces=t.slice(0,2).map((letter,i)=>{
  const car=document.createElement("div");car.className="moving-car "+(i?"carriage":"locomotive");
  const cargo=document.createElement("span");cargo.className="cargo";
  const glyph=document.createElement("span");glyph.className="cargo-glyph";glyph.textContent=letter;
  cargo.append(glyph);car.append(cargo);runner.append(car);return car;
 });
 let track=[],span=0,width=0,height=0;
 const draw=now=>{
  const q=Math.min(1,(now-started)/duration), w=runner.clientWidth,h=runner.clientHeight;
  if(w!==width||h!==height){
   width=w;height=h;span=0;track=[];
   for(let i=0;i<=64;i++){
    const a=p.getPointAtLength(length*i/64), x=a.x*w/420,y=a.y*h/250,last=track.at(-1);
    if(last)span+=Math.hypot(x-last.x,y-last.y);
    track.push({x,y,d:span});
   }
  }
  const gap=width<450?50:54, begin=gap+9;
  const x=begin+(span-begin)*(quiet?1:q*q*(3-2*q));
  pieces.forEach((el,i)=>{
   const d=Math.min(span,x-gap*i), j=Math.max(1,track.findIndex(pt=>pt.d>=d));
   const a=track[j-1],b=track[j];
   const f=Math.min(1,Math.max(0,(d-a.d)/(b.d-a.d||1))),dx=b.x-a.x,dy=b.y-a.y;
   el.style.left=(a.x+dx*f)+"px";el.style.top=(a.y+dy*f)+"px";
   el.style.setProperty("--turn",Math.atan2(dy,dx)*180/Math.PI+"deg");
  });
  if(q<1)raf=requestAnimationFrame(draw);else onArrive();
 };raf=requestAnimationFrame(draw);
}
function dispatch(){
 const t=current(),dest=active;chain++;best=Math.max(best,chain);if(!errors)first++;point+=100+(chain-1)*15;
 $("#stage-note").textContent=t[0]+" + "+t[1]+(chain>=3?"　⚡ "+chain:"");
 const arrival=$("#arrival");
 announce("連結OK！ "+names[dest]+"へ出発");setMode("moving");play();
 roll(dest,t,quiet?330:1060,()=>{
  if(voice.paused||voice.ended)gameAudio?.effect("train");
  counts[dest]++;left[dest].shift();sync();flares(chain>=3?26:16);
  arrival.querySelector("strong").textContent=t[0]+t[1];arrival.hidden=false;cab.classList.add("arrived");
  timer=setTimeout(()=>{
   runner.hidden=true;arrival.hidden=true;cab.classList.remove("arrived");
   if(!left[0].length&&!left[1].length){
    if(stage===2){end();return;}
    stage++;loadStage();return;
   }
   active=left[1-dest].length?1-dest:dest;prepare();
  },quiet?550:680);
 });
}
function loadStage(){
 left=plans[stage].map(p=>stage===0?[...p]:random(p));active=0;prepare();
 if(stage>0)announce(stageNames[stage]+"へ。二つの駅に列車を届けよう");
}
function stopVoice(){
 ++audioToken;voice.pause();gameAudio?.listen(false);$("#listen").classList.remove("is-playing");
}
function end(){
 stopVoice();gameAudio?.finish();setMode("done");flares(34);
 $("#card-label").textContent="ROUTE COMPLETE";$("#card-title").textContent="二つの駅が、つながった。";$("#card-copy").textContent="12本の列車、全便到着！";$("#start").textContent="もう一度運転する";
 $("#record").hidden=false;
 $("#record").replaceChildren(...[point+" 点","連続 "+best+" 本","一発成功 "+first+" / 12",names[0]+" "+counts[0]+"本",names[1]+" "+counts[1]+"本"].map(s=>{const b=document.createElement("b");b.textContent=s;return b;}));
 $("#overlay").hidden=false;$("#start").focus({preventScroll:true});
}
function begin(){
 gameAudio?.start();
 clearTimeout(timer);cancelAnimationFrame(raf);stage=point=chain=best=first=0;counts=[0,0];memory=new Map();$("#overlay").hidden=true;runner.hidden=true;$("#arrival").hidden=true;cab.classList.remove("arrived");$("#burst").replaceChildren();loadStage();$("#listen").focus({preventScroll:true});
}
$("#start").addEventListener("click",begin);$("#listen").addEventListener("click",()=>{if(mode==="listen")play();});
document.querySelectorAll(".station").forEach((e,i)=>e.addEventListener("click",()=>{if(mode==="listen"&&left[i].length&&active!==i){active=i;prepare(true);}else if(mode==="listen"&&i===active)play();}));
addEventListener("pagehide",event=>{stopVoice();if(!event.persisted)gameAudio?.close();});
function updateQuiet(){cab.classList.toggle("is-quiet",quiet);$("#reduced").setAttribute("aria-pressed",quiet);$("#reduced").textContent=quiet?"演出：控えめ（オン）":"演出を控えめに";}
$("#reduced").addEventListener("click",()=>{quiet=!quiet;updateQuiet();});updateQuiet();sync();
