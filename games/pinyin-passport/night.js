"use strict";
const $=s=>document.querySelector(s),game=$(".game"),voice=$("#voice"),feedback=$("#feedback"),choices=$("#choices"),replay=$("#replay"),cover=$("#cover"),start=$("#start"),arrival=$("#arrival");
const river=new URLSearchParams(location.search).get("route")==="river",xs=[70,210,350];
const gameAudio=window.KPArcadeAudio?.create(game,{theme:river?"winter":"swing"});
if(gameAudio?.button)game.querySelector("header > div").append(gameAudio.button);
if(window.parent!==window)game.dataset.embedded="true";
const colors=river?valley.colors:["#ff79cb","#70f3ee","#ffdb83"];
const alphabet=river?valley.alphabet:{zhi:"zhī",chi:"chī",shi:"shī",ri:"rì",zi:"zì",ci:"cì",si:"sī"};
const landmarks=river?valley.landmarks:{zhi:"星の門",chi:"月見通り",shi:"ガラスの鐘楼",ri:"夜汽車の広場",zi:"光の市場",ci:"水鏡の橋",si:"空色タワー"};
const nearby=river?valley.nearby:{zhi:["zi","chi","shi"],chi:["ci","zhi","shi"],shi:["si","zhi","chi"],ri:["zhi","zi","si"],zi:["zhi","ci","si"],ci:["chi","si","zi"],si:["shi","ci","zi"]};
const tours=river?valley.tours:[["zhi","chi","shi","ri","zi","ci","si"],["chi","shi","ri","zi","zhi","ci","si"],["shi","zhi","ri","ci","zi","si","chi"]];
const districts=river?valley.districts:["星明かりの入口","ネオンの大通り","光のランドマーク"];
const motion=matchMedia("(prefers-reduced-motion: reduce)");
const total=tours[0].length;
const ARRIVAL_READ_MS=1200;
const routeDefs=river?valley.roads:[
 "M210 268 C209 222 156 220 112 195 S76 168 70 143",
 "M210 268 C209 220 211 184 210 143",
 "M210 268 C211 222 264 220 308 195 S344 168 350 143"
];
let mode="intro",turn=0,index=0,miss=0,clean=0,audioId=0,frame=0,timer=0,runId=0,active=-1,deck=[],stamps=[];
const svgNS="http://www.w3.org/2000/svg";
function svg(tag,attrs,parent){
 const el=document.createElementNS(svgNS,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
 parent.appendChild(el);return el;
}
function rand(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function shuffle(items){const a=[...items];for(let n=a.length-1;n>0;n--){const k=Math.floor(Math.random()*(n+1));[a[n],a[k]]=[a[k],a[n]];}return a;}
const sky=$("#skyline"), stars=$("#stars"),R=rand(295);
for(let i=0;i<77;i++){
 const x=R()*420,y=R()*120,r=R();
 svg("circle",{cx:x,cy:y,r:r>.92?1.35:.48+r*.39,fill:r>.8?"#a6f9ff":"#f1c2f7",opacity:.24+R()*.64},stars);
 if(r>.95){svg("path",{d:`M${x-3} ${y}h6m-3-3v6`,stroke:"#edc8ff","stroke-width":.5,opacity:.63},stars);}
}
if(river){
 game.dataset.theme="valley";game.dataset.route="river";document.title="山と川の道 | KoePanda";
 $(".top h1").childNodes[0].textContent="山と川の道 ";$(".top h1 small").textContent="整体認読 ②";
 $(".meter small").textContent="/ 9";$(".pill").textContent="CHAPTER 02 · 9 STOPS";
 $(".panel h2").replaceChildren("音をたどって、",document.createElement("br"),"峡谷をこえよう。");
 $(".panel p").textContent="耳をすまして、橋・山道・トンネルへ。";
 start.textContent="峡谷へ出発";feedback.textContent="9つの音で、山と川をめぐろう。";
 $("#district").textContent=districts[0];drawValley(svg,$,rand);
}
for(let x=-5;!river&&x<428;){
 const w=8+R()*24,h=14+R()*62,y=148-h;
 const col=x%3>1?"#181630":"#151731";
 svg("rect",{x,y,width:w,height:h+2,fill:col,stroke:"#58365d","stroke-width":.55},sky);
 svg("path",{d:`M${x} ${y}h${w}l5 4v${h-2}h-5V${y}z`,fill:"#161832",stroke:"#49365b","stroke-width":.45},sky);
 if(h>47&&R()>.47)svg("path",{d:`M${x+w/2} ${y}v-${5+R()*12}`,stroke:"#c871df","stroke-width":.7},sky);
 for(let yy=y+5;yy<143;yy+=5){
  for(let xx=x+3;xx<x+w-2;xx+=5)if(R()>.46){
   svg("rect",{x:xx,y:yy,width:2.2,height:2,fill:["#f49ecd","#77d7f1","#edb58a"][Math.floor(R()*3)],opacity:.25+R()*.47},sky);
  }
 }
 x+=w+2;
}
const lanes=[],gates=[],traces=[];
for(let i=0;i<3;i++){
 const x=xs[i], lane=svg("g",{class:"lane",style:`--lane:${colors[i]}`},$("#streets"));
 const d=routeDefs[i];
 for(const cl of ["road-line","road-base","road-dash","road-highlight"]){
  const el=svg("path",{class:cl,d,...(cl==="road-highlight"?{pathLength:1}:{})},lane);
  if(cl==="road-highlight")traces.push(el);
 }
 lanes.push(lane);
 const g=svg("g",{class:"gate",style:`--lane:${colors[i]}`,transform:`translate(${x} 120)`},$("#gates"));
 if(river){drawValleyGate(svg,g,i);}else{
 svg("path",{d:"M-39 41v-42l10-12h58l10 12v42h-8V1l-5-5h-52l-5 5v40Z",class:"gate-frame"},g);
 svg("path",{d:"M-43 44v-46l12-15h62l12 15v46 M-30 8h60",class:"gate-strip"},g);
 svg("rect",{x:-23,y:-12,width:46,height:10,rx:4,fill:"#0e1428",stroke:colors[i],"stroke-width":.7},g);
 const label=svg("text",{x:0,y:-4.5,"text-anchor":"middle",class:"gate-label"},g);label.textContent=["01","02","03"][i];
 for(const off of [-35,35])svg("circle",{cx:off,cy:1,r:2.2,class:"gate-eye"},g);
 }
 gates.push(g);
}
function showMode(value){
 mode=value;game.dataset.mode=value;
 replay.disabled=value!=="listen";
 for(const button of choices.children)button.disabled=value!=="listen";
 cover.hidden=value!=="intro"&&value!=="done";
}
function stopVoice(){
 ++audioId;voice.pause();gameAudio?.listen(false);replay.classList.remove("is-playing");
}
function listen(){
 const id=++audioId,key=deck[index];if(!key)return;
 const url=new URL("../../assets/audio/recorded/whole/"+key+".wav",location.href).href;
 voice.pause();
 if(voice.src!==url){voice.src=url;}else{try{voice.currentTime=0;}catch(_){}}
 replay.classList.add("is-playing");
 const ended=()=>{if(id===audioId){gameAudio?.listen(false);replay.classList.remove("is-playing");}};
 const failed=()=>{if(id!==audioId)return;ended();if(mode==="listen")feedback.textContent="🔊 を押して、もう一度聞こう。";};
 voice.onended=ended;voice.onerror=failed;gameAudio?.listen(true);voice.play().catch(failed);
}
function vehicle(x,y,s,a=0){
 $("#traveler").setAttribute("transform",`translate(${x} ${y}) scale(${s}) rotate(${a})`);
}
function sceneReset(){
 for(let i=0;i<3;i++){
  lanes[i].classList.remove("on");gates[i].classList.remove("on");traces[i].style.strokeDasharray="0 1";
 }
 arrival.hidden=true;$("#spark").replaceChildren();delete game.dataset.lane;$("#traveler").style.opacity="";vehicle(210,268,1);
}
function ledger(fresh=false){
 const el=$("#ledger");el.replaceChildren();
 for(let i=0;i<total;i++){
  const t=document.createElement("span"),o=stamps[i];
  t.className="ticket"+(o?" ink":"")+(fresh&&i===stamps.length-1?" fresh":"");
  t.textContent=o?alphabet[o.key]:String(i+1).padStart(2,"0");
  if(o){t.style.setProperty("--ink",colors[o.lane]);t.title=landmarks[o.key];t.setAttribute("aria-label",(river?valley.han[o.key]+" ":"")+landmarks[o.key]+" "+alphabet[o.key]);}else{t.setAttribute("aria-hidden","true");}
  el.append(t);
 }
 $("#count").textContent=stamps.length;
}
function question(keyboard=false){
 sceneReset();active=-1;miss=0;
 const zone=river?Math.floor(index/3):index<2?0:index<5?1:2;
 game.dataset.zone=String(zone);$("#districtNo").textContent=(river?"VALLEY 0":"DISTRICT 0")+(zone+1);$("#district").textContent=districts[zone];
 const key=deck[index],selection=shuffle([key,...shuffle(nearby[key]).slice(0,2)]);
 choices.replaceChildren(...selection.map((k,i)=>{
  const b=document.createElement("button"),number=document.createElement("small"),term=document.createElement("b");
  b.className="sign";b.type="button";b.dataset.key=k;b.style.setProperty("--x",xs[i]/4.2+"%");b.style.setProperty("--lane",colors[i]);
  number.textContent=river?valley.gateNames[i]:"GATE 0"+(i+1);number.setAttribute("aria-hidden","true");term.textContent=alphabet[k];b.append(number,term);
  b.addEventListener("click",e=>choose(k,i,b,e.detail===0));return b;
 }));
 showMode("listen");feedback.textContent=river?(index>=6?"似た音に注意。どの道かな？":"聞こえた音の道をタップ。"):(index===0?"聞こえた音のゲートをタップ。":"次のゲートの音を聞こう。");listen();
 if(keyboard)choices.firstElementChild.focus({preventScroll:true});
}
function emit(x,y,n=15,seed=44,replace=true,offset=0){
 if(motion.matches)return;
 const parent=$("#spark"),gen=rand(seed);if(replace)parent.replaceChildren();
 for(let i=0;i<n;i++){
  const a=i*2.399,r=6+gen()*28,dx=Math.cos(a)*r,dy=Math.sin(a)*r*.66;
  svg("circle",{class:"spark",cx:x+dx,cy:y+dy,r:1+gen()*2.3,style:`animation-delay:${offset+(i%5)*14}ms`},parent);
 }
}
function choose(k,i,b,keyboard){
 if(mode!=="listen")return;
 if(k!==deck[index]){
  ++miss;b.classList.remove("wrong");requestAnimationFrame(()=>{if(b.isConnected)b.classList.add("wrong");});
  b.addEventListener("animationend",()=>b.classList.remove("wrong"),{once:true});
  if(miss>=3)choices.querySelector('[data-key="'+deck[index]+'"]').classList.add("hint");
  feedback.textContent="別の道だった。音を聞き直そう。";listen();return;
 }
 if(!miss)++clean;
 active=i;game.dataset.lane=String(i);stopVoice();gameAudio?.effect(river?"splash":"step");showMode("drive");feedback.textContent=river?["正解！ 光る橋を渡ろう。","正解！ 山道を駆け上がろう。","正解！ トンネルを抜けよう。"][i]:"正解！ 光の道を走ろう。";
 game.style.setProperty("--picked",colors[i]);
 [...choices.children].forEach((btn,j)=>{btn.classList.toggle("chosen",i===j);btn.classList.toggle("faint",i!==j);btn.classList.remove("hint","wrong");});
 lanes[i].classList.add("on");traces[i].style.strokeDasharray=".09 1";
 const path=traces[i],length=path.getTotalLength(),origin=performance.now(),sequence=runId,duration=motion.matches?45:river&&i===2?765:690;
 const tick=(t)=>{
  if(sequence!==runId||mode!=="drive")return;
  const raw=Math.max(0,Math.min(1,(t-origin)/duration));
  const p=1-Math.pow(1-raw,1.4),a=path.getPointAtLength(p*length),q=path.getPointAtLength(Math.min(length,p*length+4));
  const dx=q.x-a.x;
  vehicle(a.x,a.y,1-.65*p,Math.max(-22,Math.min(22,dx*8)));
  if(river&&i===2&&!motion.matches&&p>.84)$("#traveler").style.opacity=String(Math.max(0,1-(p-.84)/.16));
  path.style.strokeDasharray=`${0.09+p} 1`;
  if(raw<1){frame=requestAnimationFrame(tick);return;}
  reach(k,i,keyboard,sequence);
 };
 frame=requestAnimationFrame(tick);
}
function reach(k,i,keyboard,sequence){
 if(sequence!==runId||active!==i)return;
 gates[i].classList.add("on");emit(xs[i],133,17,index+64);
 stamps.push({key:k,lane:i});ledger(true);
 $("#stampText").textContent=alphabet[k];$("#landmarkText").textContent=(river?valley.han[k]+" · ":"")+landmarks[k];arrival.hidden=false;
 feedback.textContent=landmarks[k]+"のスタンプをゲット！";
 timer=setTimeout(()=>{
  if(sequence!==runId)return;
  if(++index===deck.length){finish();return;}question(keyboard);
 },ARRIVAL_READ_MS);
}
function begin(e){
 ++runId;clearTimeout(timer);cancelAnimationFrame(frame);stopVoice();gameAudio?.start();
 deck=[...tours[turn%tours.length]];turn++;index=0;clean=0;stamps=[];ledger();question(e.detail===0);
}
function finish(){
 stopVoice();gameAudio?.finish();showMode("done");arrival.hidden=true;choices.replaceChildren();
 for(let i=0;i<3;i++){
  lanes[i].classList.add("on");gates[i].classList.add("on");traces[i].style.strokeDasharray="1 1";
 }
 $("#traveler").style.opacity="";vehicle(350,143,.34);emit(70,115,11,244,true,160);emit(210,115,11,245,false,250);emit(350,115,11,246,false,330);
 $(".pill").textContent="ROUTE CLEAR · "+total+" / "+total;
 $(".panel h2").replaceChildren(river?"山と川の道":"ネオン街道",document.createElement("br"),river?"踏破！":"制覇！");
 $(".panel p").textContent=(river?"全ルート開通！ 一発正解 ":"全ゲート開通！ 一発正解 ")+clean+" / "+total;
 start.textContent="もう一度ドライブ";feedback.textContent=river?"峡谷のスタンプがすべてそろった。":"街のスタンプがすべてそろった。";
 start.focus({preventScroll:true});
}
start.addEventListener("click",begin);replay.addEventListener("click",()=>{if(mode==="listen")listen();});
addEventListener("pagehide",event=>{stopVoice();if(!event.persisted)gameAudio?.close();});
vehicle(210,268,1);ledger();
