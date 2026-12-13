"use strict";
const $=s=>document.querySelector(s), NS="http://www.w3.org/2000/svg";
const page=$(".flight"), field=$(".field"), map=$("#map"), ship=$("#ship"), voice=$("#voice");
const gameAudio=window.KPArcadeAudio?.create(page,{theme:"winter"});
if(gameAudio?.button)page.querySelector("header > div").append(gameAudio.button);
const sectors=["出航","星環分岐","声調の宙域"];
const rows=["声母","介音","韻母"];
const data={gua:["g","u","ā"],huo:["h","u","ǒ"],jia:["j","i","ā"],qiao:["q","i","áo"]};
const missions=[["gua","jia","huo"],["qiao","huo","jia"],["gua","qiao","huo"]];
const finals={ā:["ǎ","à","á"],ǒ:["ō","ó","ò"],áo:["āo","ǎo","ào"]};
const fill=["#8bffff","#d8bbff","#ffd68d"];
let trip=0,sector=0,step=0,score=0,clean=0,chain=0,best=0,mistakes=0,choices=[],selected=[],trail=[],state="ready",token=0,raf,timer,quiet=matchMedia("(prefers-reduced-motion: reduce)").matches;
const id=()=>missions[sector][trip%3];
const letters=()=>data[id()];
function rand(a){return [...a].map(s=>[Math.random(),s]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);}
function el(name,className,content){const n=document.createElement(name);if(className)n.className=className;if(content!==undefined)n.textContent=content;return n;}
function message(str){$("#instruction").textContent=str;}
function stageLabel(){return sectors[sector]+"・"+(trip%3+1)+" / 3";}
function set(st){state=st;page.dataset.state=st;sync();}
function sync(){
  page.dataset.stage=sector;page.dataset.leg=step;$("#score").textContent=score;
  $("#brief").textContent=state==="ready"?"航法システム待機中":state==="done"?"星図完成":stageLabel();
  document.querySelectorAll(".legs span").forEach((n,i)=>{n.classList.toggle("here",i===sector&&state!=="ready"&&state!=="done");n.classList.toggle("past",i<sector||state==="done");});
  document.querySelectorAll(".gate-row").forEach(row=>{const i=Number(row.dataset.row);row.classList.toggle("is-active",i===step&&state==="playing");row.querySelectorAll("button").forEach(btn=>btn.disabled=state!=="playing"||i!==step);});
  $("#replay").disabled=!(state==="playing"||state==="moving");
  document.querySelectorAll(".parts b").forEach((n,i)=>n.textContent=selected[i]??"?");
  const stars=$("#stars");stars.setAttribute("aria-label","星図 "+trip+" / 9");
  stars.replaceChildren(...Array.from({length:9},(_,i)=>el("span",i<trip?"lit":"","✦")));
}
function options(){
  const [a,m,v]=letters(), heads=["g","h","j","q"].filter(x=>x!==a), cs=rand(heads);
  const end=sector===2?rand(finals[v]).slice(0,2):rand(Object.keys(finals).filter(x=>x!==v)).slice(0,sector===0?1:2);
  return [rand([a,...cs.slice(0,sector===0?1:2)]),sector===2?["i","—","u"]:["i","u"],rand([v,...end])];
}
function build(){
 choices=options();
 const frag=document.createDocumentFragment();
 for(const i of [2,1,0]){
  const row=el("div","gate-row");row.dataset.row=i;
  const label=el("h2");label.append(el("span",null,"GATE "+(i+1)),document.createTextNode(rows[i]));row.append(label);
  const set=el("div","channels");
  for(const [j,key] of choices[i].entries()){
   const bt=el("button","gate",key);bt.type="button";bt.dataset.letter=key;
   if(choices[i].length===2)bt.style.gridColumn=j===0?"1":"3";
   bt.setAttribute("aria-label",rows[i]+" "+(key==="—"?"なし":key));bt.addEventListener("click",e=>pick(i,key,bt,e.detail===0));
   set.append(bt);
  }row.append(set);frag.append(row);
 }map.replaceChildren(frag);routes();
}
function local(e){
 const f=field.getBoundingClientRect(),r=e.getBoundingClientRect();return {x:r.left+r.width/2-f.left-field.clientLeft,y:r.top+r.height/2-f.top-field.clientTop};
}
function startPoint(){return {x:field.clientWidth*.5,y:field.clientHeight*.93};}
function bez(a,b){
 const h=(b.y-a.y)*.52;return [{x:a.x,y:a.y+h},{x:b.x,y:b.y-h}];
}
function curve(a,b){
 const [p,q]=bez(a,b);return " C "+p.x+" "+p.y+" "+q.x+" "+q.y+" "+b.x+" "+b.y;
}
function path(a,b){return "M "+a.x+" "+a.y+curve(a,b);}
function activeEnd(){if(!trail.length)return startPoint(); const p=local(trail.at(-1)); return {x:p.x,y:p.y-15};}
function renderBeam(next){
 const p=startPoint();let d="M "+p.x+" "+p.y,last=p;for(const b of trail){const z=local(b);d+=curve(last,z);last=z;}if(next)d+=curve(last,next);
 for(const id of ["#beam","#beam-shadow"])$(id).setAttribute("d",d);
}
function routes(){
 const p=startPoint(), group=$("#links"), frag=document.createDocumentFragment();
 const all=i=>[...map.querySelectorAll('[data-row="'+i+'"] .gate')].map(local);
 let prev=[p];
 for(let i=0;i<3;i++){
  const nxt=all(i);
  for(const a of prev)for(const b of nxt){const x=document.createElementNS(NS,"path");x.classList.add("links");x.setAttribute("d",path(a,b));frag.append(x);}
  prev=nxt;
 }group.replaceChildren(frag);renderBeam();if(state!=="moving")moveShip(activeEnd(),0);
}
function moveShip(p,b){ship.style.left=p.x+"px";ship.style.top=p.y+"px";ship.style.setProperty("--bank",b+"deg");}
function burst(p,color,count){
 if(quiet)return;
 const holder=$("#particles");holder.replaceChildren(...Array.from({length:count},(_,i)=>{
  const b=el("i"),ang=i*2.4,dist=18+i%7*8;
  b.style.cssText="left:"+p.x+"px;top:"+p.y+"px;--spark:"+color+";--x:"+Math.cos(ang)*dist+"px;--y:"+Math.sin(ang)*dist+"px;--a:"+ang+"rad";return b;
 }));
}
function fly(btn,onReach){
 const began=performance.now(),duration=quiet?90:400;
 const draw=now=>{
  const a=activeEnd(),reached=local(btn),b={x:reached.x,y:reached.y-15},[p,q]=bez(a,b),t=Math.min(1,(now-began)/duration),q1=1-t;
  const pow=[q1**3,3*q1*q1*t,3*q1*t*t,t**3];
  const phase={x:a.x*pow[0]+p.x*pow[1]+q.x*pow[2]+b.x*pow[3],y:a.y*pow[0]+p.y*pow[1]+q.y*pow[2]+b.y*pow[3]};
  const bank=quiet?0:Math.sin(t*Math.PI)*Math.max(-35,Math.min(35,(b.x-a.x)*.4));
  moveShip(phase,bank);renderBeam(phase);
  if(t<1)raf=requestAnimationFrame(draw);else onReach(reached);
 };raf=requestAnimationFrame(draw);
}
function play(){
 const own=++token,src=new URL("../../assets/audio/p17-merged/"+id()+".wav",location.href).href,btn=$("#replay");
 if(voice.src===src){voice.pause();try{voice.currentTime=0}catch(_){}}
 else voice.src=src;
 btn.classList.add("is-playing");
 const finish=()=>{if(own===token){gameAudio?.listen(false);btn.classList.remove("is-playing");}};
 const fail=()=>{finish();if(own===token&&state==="playing")message("もう一度聞くを押して音を聞こう");};
 voice.onended=finish;voice.onerror=fail;
 gameAudio?.listen(true);const r=voice.play();if(r)r.catch(fail);
}
function upcoming(){message(["音のはじまり。声母ゲートへ","真ん中の音。i と u の星環へ","音の終わり。韻母と声調をえらぼう"][step]);}
function setup(focus){
 sector=Math.floor(trip/3);step=mistakes=0;selected=[];trail=[];$("#result").hidden=true;$("#particles").replaceChildren();
 build();set("playing");upcoming();play();if(focus)currentGate()?.focus({preventScroll:true});
}
function currentGate(){return map.querySelector('[data-row="'+step+'"] button');}
function pick(i,key,btn,keyboard){
 if(state!=="playing"||step!==i)return;
 const answer=letters()[i];
 if(key!==answer){
  mistakes++;chain=0;btn.classList.add("is-wrong");setTimeout(()=>btn.classList.remove("is-wrong"),300);
  message(["声母をもう一度聞こう","まんなかの音をもう一度聞こう","韻母と声調をもう一度聞こう"][i]);play();
  if(mistakes>=3)map.querySelectorAll('[data-row="'+step+'"] button').forEach(b=>{if(b.dataset.letter===answer)b.classList.add("is-hint");});
  return;
 }
 selected[i]=key;btn.classList.add("is-passed");btn.classList.remove("is-hint");
 set("moving");
 if(i===2)play();
 fly(btn,pos=>{
  if(voice.paused||voice.ended)gameAudio?.effect("crystal");
  trail.push(btn);renderBeam();burst(pos,fill[i],i===2?24:12);
  if(i<2){step++;set("playing");upcoming();if(keyboard)currentGate()?.focus({preventScroll:true});return;}
  chain++;best=Math.max(chain,best);if(!mistakes)clean++;score+=100+15*(chain-1);trip++;
  $("#result strong").textContent=selected.join("");$("#result").hidden=false;
  set("arrived");message(trip%3===0?"星図がつながった！":"星をひとつ発見！");
  timer=setTimeout(()=>trip===9?end():setup(keyboard),1250);
 });
}
function renderFinale(){
 const art=document.createElementNS(NS,"svg");art.setAttribute("viewBox","0 0 240 76");art.classList.add("constellation");art.setAttribute("aria-hidden","true");
 const pts=[[19,56],[42,34],[64,42],[87,21],[113,49],[137,40],[159,15],[183,31],[221,20]];
 const seq=pts.map(p=>p.join(",")).join(" ");
 for(const cls of ["line-glow","line-core"]){
  const line=document.createElementNS(NS,"polyline");line.setAttribute("points",seq);line.setAttribute("pathLength","1");line.setAttribute("class",cls);art.append(line);
 }
 for(const [i,p] of pts.entries()){
  const star=document.createElementNS(NS,"g");star.setAttribute("transform","translate("+p.join(" ")+")");star.classList.add("final-star");if(i%3===2)star.classList.add("blue");star.style.setProperty("--tick",i*.075+"s");
  const aura=document.createElementNS(NS,"circle");aura.setAttribute("r",i%3===2?7:5);aura.classList.add("halo");star.append(aura);
  const core=document.createElementNS(NS,"circle");core.setAttribute("r",i%3===2?3.6:2.6);core.classList.add("core");star.append(core);
  art.append(star);
 }
 const ring=document.createElementNS(NS,"ellipse");ring.setAttribute("cx","120");ring.setAttribute("cy","38");ring.setAttribute("rx","64");ring.setAttribute("ry","21");ring.classList.add("final-wave");art.prepend(ring);
 const burst=el("div","final-burst");burst.setAttribute("aria-hidden","true");
 for(let i=0;i<18;i++){
  const p=el("i"),angle=i*Math.PI*2/18;
  p.style.setProperty("--dx",Math.cos(angle)*(76+13*(i%3))+"px");p.style.setProperty("--dy",Math.sin(angle)*(30+8*(i%4))+"px");p.style.setProperty("--delay",(i%5)*.026+"s");burst.append(p);
 }
 $("#constellation").replaceChildren(art,burst);
}
function stopVoice(){
 ++token;voice.pause();gameAudio?.listen(false);$("#replay").classList.remove("is-playing");
}
function end(){
 stopVoice();gameAudio?.finish();set("done");
 $("#overline").textContent="CONSTELLATION COMPLETE";$("#title").textContent="星図が、つながった。";$("#intro").textContent="三つの宙域を通過。発見した星 9 / 9";
 renderFinale();
 const summary=$("#summary");summary.hidden=false;summary.replaceChildren(...[score+" 点","連続 "+best+" 航路","一発成功 "+clean+" / 9"].map(s=>el("b",null,s)));
 $("#start").textContent="もう一度フライトする";$("#overlay").hidden=false;$("#start").focus({preventScroll:true});
}
$("#start").addEventListener("click",e=>{
 gameAudio?.start();
 clearTimeout(timer);cancelAnimationFrame(raf);trip=sector=score=clean=chain=best=0;$("#overlay").hidden=true;setup(e.detail===0);
});
$("#replay").addEventListener("click",()=>{if(state==="playing"||state==="moving")play();});
addEventListener("pagehide",event=>{stopVoice();if(!event.persisted)gameAudio?.close();});
function motion(){page.classList.toggle("is-quiet",quiet);$("#quiet").setAttribute("aria-pressed",quiet);$("#quiet").textContent=quiet?"演出：控えめ（オン）":"演出を控えめに";}
$("#quiet").addEventListener("click",()=>{quiet=!quiet;motion();});
new ResizeObserver(routes).observe(field);motion();sync();
