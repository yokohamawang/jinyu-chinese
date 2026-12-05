"use strict";
/* Coherent terrain and gate variants for the second chapter. */
const valley=Object.freeze({
 alphabet:{yi:"yī",wu:"wū",yu:"yú",ye:"yē",yue:"yuē",yuan:"yuān",yin:"yīn",yun:"yūn",ying:"yīng"},
 han:{yi:"衣",wu:"乌",yu:"鱼",ye:"椰",yue:"曰",yuan:"鸳",yin:"音",yun:"晕",ying:"鹰"},
 landmarks:{yi:"朝霧のランプ",wu:"山影の水車",yu:"しずくの泉",ye:"風の見張り台",yue:"三日月のアーチ",yuan:"琥珀の古橋",yin:"木もれ日の道",yun:"雲のトンネル",ying:"星映しの湖"},
 nearby:{yi:["wu","yu"],wu:["yu","yi"],yu:["wu","yi"],ye:["yue","yuan"],yue:["ye","yuan"],yuan:["yue","yun"],yin:["ying","yun"],yun:["yuan","yin"],ying:["yin","yun"]},
 tours:[["yi","wu","yu","ye","yue","yuan","yin","yun","ying"],["wu","yu","yi","ye","yuan","yue","yun","ying","yin"],["yu","yi","wu","yue","ye","yuan","ying","yin","yun"]],
 districts:["青の谷","水鏡の峡谷","星あかりの峠"],
 colors:["#ffce7b","#83edff","#cbb4ff"],
 roads:["M210 268 C205 226 158 213 119 196 S68 174 70 143","M210 268 C213 222 176 216 191 182 S218 165 210 143","M210 268 C216 226 257 219 304 202 S352 175 350 143"],
 gateNames:["橋","山道","トンネル"]
});

function drawValley(svg,q,rand){
 const mountain=q("#skyline"), defs=q(".scene defs"), ground=q("#valley-ground"), rng=rand(547);
 for(const [id,stops] of [
  ["val-sky",["#101a34","#326a84","#ad777d"]],
  ["val-land",["#142e3d","#081e2c"]],
  ["val-water",["#215f77","#103e58","#111f3e"]]
 ]){
  const grad=svg("linearGradient",{id,x2:"0%",y2:"100%"},defs);
  stops.forEach((c,i)=>svg("stop",{offset:i/(stops.length-1),"stop-color":c},grad));
 }
 const aurora=svg("radialGradient",{id:"val-glow"},defs);
 svg("stop",{"stop-color":"#e4aaaf","stop-opacity":.9},aurora);
 svg("stop",{offset:1,"stop-color":"#e4aaaf","stop-opacity":0},aurora);
 svg("ellipse",{cx:219,cy:113,rx:160,ry:65,fill:"url(#val-glow)",opacity:.6},mountain);
 const shapes=[
  ["#5c6a89","M-10 152 29 91 53 101 78 66 118 114 149 73 176 88 240 41 269 76 284 69 319 117 361 64 394 98 434 73 440 161Z"],
  ["#3c5978","M-10 139 22 114 52 102 102 127 138 95 160 106 187 90 225 137 248 107 279 118 306 94 331 109 369 96 422 116 434 168Z"],
  ["#23495d","M-10 150 29 137 57 123 89 140 136 132 164 116 215 148 249 130 288 133 329 119 371 143 434 124 437 181Z"],
  ["#153d43","M-4 166 43 153 79 158 117 145 161 156 192 149 223 156 262 151 299 155 339 141 380 154 428 144 433 185Z"]
 ];
 for(const [fill,d] of shapes)svg("path",{d,fill},mountain);
 svg("path",{d:"M203 76l37-35 28 34-19-9-10 7-7-12-9 12z M66 79l12-13 16 19-9-4-6 4-4-7z M344 84l17-20 19 19-13-5-7 6-5-5z",fill:"#dbdef1",opacity:.78},mountain);
 svg("path",{d:"M0 151Q110 134 193 152T420 146V330H0Z",fill:"url(#val-land)"},ground);
 svg("path",{d:"M180 150Q266 170 230 195T38 330H319Q356 290 321 255T294 200Q303 164 250 150Z",fill:"url(#val-water)",stroke:"#78e3fc","stroke-opacity":.35,"stroke-width":1.5,class:"val-water"},ground);
 for(let i=0;i<28;i++){
  const y=153+rng()*176, t=(y-153)/177, x=(197-159*t)+rng()*(43+226*t), width=3+rng()*(9+29*t);
  svg("path",{d:`M${x} ${y}h${width}`,stroke:i%4?"#86ebff":"#ffe4ca",opacity:.10+rng()*.34,"stroke-width":.5+t*.57,"stroke-linecap":"round",class:"ripple",style:`--r:${i%7}`},ground);
 }
 function tree(x,y,h,c){
  svg("path",{d:`M${x} ${y-h}l-${h*.22} ${h*.56}h${h*.12}l-${h*.16} ${h*.35}h${h*.22}v${h*.1}h${h*.08}v-${h*.1}h${h*.22}l-${h*.16} -${h*.35}h${h*.12}z`,fill:c},ground);
 }
 for(let i=0;i<51;i++){
  const y=155+rng()*168,t=(y-155)/165,left=i%2===0;
  const x=left?rng()*(80-50*t):420-rng()*(76-42*t),h=6+rng()*(8+t*32);
  tree(x,y,h,i%4?"#10353a":"#28615c");
  if(i%7===0)svg("circle",{cx:x+5,cy:y-3,r:1.3,fill:"#f9db8d",opacity:.83,class:"firefly",style:`--r:${i%5}`},ground);
 }
 svg("path",{d:"M178 138c15-18 5-40 25-50m-12 53c13-17 5-41 21-53",stroke:"#aed9ea","stroke-opacity":.32,"stroke-width":2.1,fill:"none"},ground);
}
function drawValleyGate(svg,g,i){
 const P=(d,cl)=>svg("path",{d,class:cl},g);
 if(i===0){
  P("M-39 42V-6h5v48m68 0V-6h5v48M-45 14Q0-35 45 14M-45 24Q0-25 45 24","gate-strip bridge-wire");
  P("M-38 25h76v10h-76z","gate-frame bridge-base");
  for(const x of [-29,-18,-7,7,18,29])P(`M${x} 3v25`,"gate-strip");
 }else if(i===1){
  P("M-48 40l18-26 9 9 21-36 12 17 9-7 27 43H-48Z","gate-frame peak");
  P("M-8 4l8-17L10 1 4-1-1 3l-3-3z","gate-strip snowfall");
  P("M-30 42V10m0 2h19l-4 6 4 6h-19","gate-strip");
 }else{
  P("M-45 39v-13c0-23 19-38 45-38s45 15 45 38v13Z","gate-frame tunnel-shell");
  P("M-32 39V25C-32 10-17 0 0 0s32 10 32 25v14Z","gate-strip tunnel-core");
  P("M-38 38V25C-38 7-21-6 0-6S38 7 38 25v13","gate-strip tunnel-ring");
 }
 for(const x of [-34,34])svg("circle",{cx:x,cy:28,r:2.45,class:"gate-eye"},g);
}
