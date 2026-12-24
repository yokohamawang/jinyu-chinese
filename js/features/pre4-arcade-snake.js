/* KoePanda Pre4 direct-drag snake. Uses independently verified lesson audio via parent; no synthesized effects. */
(()=>{
window.KP_PRE4_ARCADE_SNAKE={mount(root,gameCtx){
const acAbort=new AbortController(),oldBoxSizing=root.style.boxSizing;root.style.boxSizing='border-box';root.classList.add('kpsnake');root.innerHTML="<div class=\"shell\" aria-label=\"準4級 ことばスネーク\">\n<header><div class=\"brand\"><img class=\"logo\" src=\"./assets/%20%20%20%20mouth/xiaoyin-head-p0-final.webp\" alt=\"\"><div><strong>KoePanda</strong><small>準4級 ・ ことばスネーク</small></div></div><div class=\"controls\"><button class=\"icon-btn\" id=\"sound\" aria-label=\"音声のオン・オフ\" aria-pressed=\"true\">♫</button><button class=\"icon-btn\" id=\"pause\" aria-label=\"一時停止\">Ⅱ</button></div></header>\n<div class=\"stats\"><div class=\"stat\"><small>スコア</small><b id=\"score\">0</b></div><div class=\"stat\"><small>コンボ</small><b id=\"combo\">×0</b></div><div class=\"stat\"><small>ライフ</small><span class=\"life\" id=\"life\">♥♥♥</span></div></div>\n<section class=\"hud\"><div><div class=\"target-label\"><i></i><span id=\"progress\">集めたことば 0 / 7</span></div><strong id=\"hint\">意味に合うことばを集めよう</strong></div><button id=\"hear\" aria-label=\"中国語をもう一度聞く\">▶</button><div class=\"hud-track\"><i id=\"meter\"></i><div id=\"gems\" aria-hidden=\"true\"><b></b><b></b><b></b><b></b><b></b><b></b><b></b></div></div></section>\n<div class=\"field\" id=\"field\"><canvas id=\"canvas\" role=\"img\" aria-label=\"小音をドラッグで操作するゲーム盤\"></canvas><div id=\"toast\" role=\"status\"><b></b><span></span></div><div id=\"overlay\"><div class=\"panel\" id=\"panel\"></div></div></div>\n<footer><span><span class=\"gesture\">☝</span> 小音をドラッグ</span><span class=\"best\" id=\"best\">BEST 0</span></footer></div>";
'use strict';
const WORDS=gameCtx.words;
const N=8, $=id=>root.querySelector('#'+id), cn=$('canvas'),field=$('field'),ctx=cn.getContext('2d');
const img=new Image();img.src='./assets/%20%20%20%20mouth/xiaoyin-head-p0-final.webp';
const cheer=new Image();cheer.src='./assets/hanzi/xiaoyin/xiaoyin-cheer.webp';
const garden=new Image();if(gameCtx.art)garden.src=gameCtx.art;
let size=320,cell=40,dpr=1,raf=0,last=0,body=[],trail=[],bodyCount=3,keyDir=null,touch=null,dragOffset=null;
let mode='idle',foods=[],rocks=[],particles=[],rings=[],popups=[],score=0,combo=0,lives=3,collected=0,order=[],target=-1;
let audioOn=true,activeVoiceDone=null,voiceTimer=0,winTimer=0,toastTimer=0,spawnAt=0,resumeAt=0,shakeUntil=0,boostUntil=0,roundSerial=0,audioToken=0,moving=false;
let best=0;try{best=Number(localStorage.getItem('kp-pre4-snake-best-'+gameCtx.lesson)||0)}catch(e){}
const palette=[['#fff5c4','#ffc764','#e48f37'],['#e3ffeb','#76e7bd','#268f70'],['#fce7ff','#efa6e5','#a957a9'],['#e4f7ff','#8edaff','#397fc3'],['#ffe0cf','#ff9c87','#bd5360']];
const fireflies=Array.from({length:30},(_,i)=>({x:Math.sin(i*44.73)*.47+.5,y:Math.cos(i*31.1)*.47+.5,r:.6+(i%3)*.45,t:i*1.31}));
const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y, rand=n=>Math.floor(Math.random()*n);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const pos=(x,y)=>({x,y}), copy=a=>a.map(o=>({...o}));
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function resize(){size=field.getBoundingClientRect().width-4;dpr=Math.min(window.devicePixelRatio||1,2.5);cn.width=Math.round(size*dpr);cn.height=Math.round(size*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);cell=size/N}
const ro=new ResizeObserver(resize);ro.observe(field);resize();
function newBody(){trail=[pos(2,4),pos(1.2,4),pos(.4,4),pos(0,4)];bodyCount=3;keyDir=touch=dragOffset=null;resumeAt=0;sampleBody()}
function sampleBody(){
 const next=[{...trail[0]}];let travelled=0, wanted=.72;
 for(let i=1;i<trail.length&&next.length<bodyCount;i++){
  const a=trail[i-1],b=trail[i],d=Math.hypot(b.x-a.x,b.y-a.y);
  if(d<.00001)continue;
  while(travelled+d>=wanted&&next.length<bodyCount){const k=(wanted-travelled)/d;next.push(pos(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k));wanted+=.72}
  travelled+=d;
 }
 while(next.length<bodyCount)next.push({...trail.at(-1)});
 body=next;
}
function addTrail(p){
 trail.unshift(p);let length=0;
 for(let i=1;i<trail.length;i++){length+=Math.hypot(trail[i].x-trail[i-1].x,trail[i].y-trail[i-1].y);if(length>bodyCount*.72+1.6){trail.length=i+1;break}}
 sampleBody();
}
function status(){if(acAbort.signal.aborted)return;
 $('score').textContent=score;$('combo').textContent='×'+combo;
 $('life').textContent='♥'.repeat(lives)+'♡'.repeat(3-lives);
 $('progress').textContent='集めたことば '+collected+' / '+WORDS.length;
 $('hint').textContent=target<0?(mode==='won'?'すべて集めた！':'意味に合うことばを集めよう'):WORDS[target].jp;
 $('meter').style.width=(collected/WORDS.length*100)+'%';if($('gems').children.length!==WORDS.length){$('gems').innerHTML='<b></b>'.repeat(WORDS.length)}for(const [i,g] of [...$('gems').children].entries())g.classList.toggle('filled',i<collected);$('combo').parentElement.classList.toggle('fever',combo>=3);
 $('best').textContent='BEST '+best;
 const listen=$('hear'),word=WORDS[target],direct=!!(word?.audio||word?.clip),example=!!word?.example?.clip;
 listen.hidden=!(direct||example);listen.style.display=direct||example?'':'none';listen.disabled=!audioOn||!(direct||example);
 listen.textContent=direct?'▶単語':'▶例文';listen.style.fontSize='12px';listen.setAttribute('aria-label',direct?'単語の音声を聞く':example?'例文の音声を聞く':'音声なし');
}
// Playback is owned by the lesson controller: never invent a file URL, use
// contextual example recordings where marked, and keep visual play available.
function hasVoice(i){const w=WORDS[i];return !!(w?.audio||w?.clip||w?.example?.clip)}
function cancelVoice(){
 roundSerial++;audioToken++;clearTimeout(voiceTimer);voiceTimer=0;activeVoiceDone=null;
 try{gameCtx.stop?.()}catch(e){}
}
function playWord(i,after){
 if(i<0||!WORDS[i]||acAbort.signal.aborted){after?.();return}
 const token=++audioToken;clearTimeout(voiceTimer);activeVoiceDone=null;
 try{gameCtx.stop?.()}catch(e){}
 let called=false;
 const done=()=>{if(called||token!==audioToken||acAbort.signal.aborted)return;called=true;clearTimeout(voiceTimer);voiceTimer=0;activeVoiceDone=null;after?.()};
 if(!audioOn||!hasVoice(i)){if(after){voiceTimer=setTimeout(done,270);activeVoiceDone=done}return}
 activeVoiceDone=done;
 // Allow full recorded example sentences to finish, rather than cutting off
 // their latter half with the old fixed 2.5-second spawn timer.
 voiceTimer=setTimeout(done,8000);
 try{Promise.resolve(gameCtx.play?.(i)).then(done,done)}catch(e){done()}
}
function effect(ok){try{gameCtx.fx?.(ok)}catch(e){}}
function headsafe(p){return !body.some(b=>Math.hypot(b.x-p.x,b.y-p.y)<.8)&&!rocks.some(r=>same(r,p))}
function spawn(){
 if(mode!=='playing'||collected>=WORDS.length)return;
 target=order[collected];foods=[];
 const others=shuffle(WORDS.map((w,i)=>i).filter(i=>i!==target)).slice(0,2), tutorial=collected===0&&score===0&&!moving;
 const list=tutorial?others:shuffle([target,...others]);
 if(tutorial)foods.push({...pos(4,4),id:target,palette:rand(palette.length),phase:0});
 for(const id of list){
 const options=[];
 for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const p=pos(x,y);if(headsafe(p)&&foods.every(f=>Math.hypot(f.x-x,f.y-y)>=1.95)&&Math.hypot(body[0].x-x,body[0].y-y)>1.3)options.push(p)}
 if(!options.length){for(let y=0;y<N;y++)for(let x=1;x<N-1;x++){const p=pos(x,y);if(headsafe(p)&&foods.every(f=>!same(f,p)))options.push(p)}}
 if(options.length){const p=options[rand(options.length)];foods.push({...p,id,palette:rand(palette.length),phase:Math.random()*6.28})}
 }
 // Ensure the first target exists even on a crowded late board.
 if(!foods.some(f=>f.id===target)){const p=Array.from({length:N*N},(_,i)=>pos(i%N,Math.floor(i/N))).find(headsafe);if(p)foods.unshift({...p,id:target,palette:0,phase:0})}
 resumeAt=tutorial?0:performance.now()+1200;status();playWord(target)
}
function setBest(){if(score>best){best=score;try{localStorage.setItem('kp-pre4-snake-best-'+gameCtx.lesson,String(best))}catch(e){}}}
function setToast(major,minor,bad=false){clearTimeout(toastTimer);const t=$('toast');t.querySelector('b').textContent=major;t.querySelector('span').textContent=minor;t.style.whiteSpace='normal';t.style.overflowWrap='anywhere';t.classList.toggle('bad',bad);t.classList.add('active');toastTimer=setTimeout(()=>t.classList.remove('active'),820)}
function burst(p,good){const xx=(p.x+.5)*cell, yy=(p.y+.5)*cell;const colors=good?['#fff4b1','#ffe187','#76ffba','#b9fff1','#fda876']:['#ffb390','#ffd1a6'];for(let i=0;i<(good?48:14);i++){let a=Math.random()*Math.PI*2,v=good?60+Math.random()*155:26+Math.random()*65;particles.push({x:xx,y:yy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:good?2.2+Math.random()*3:1.8+Math.random()*2.5,c:colors[rand(colors.length)],life:good?.8+Math.random()*.45:.48,t:0,star:good&&i%4===0})}
 rings.push({x:xx,y:yy,r:8,t:0,color:good?'#fff0a0':'#ffb28a',ttl:.60});if(good)rings.push({x:xx,y:yy,r:3,t:-.13,color:'#b5ffd0',ttl:.67});shakeUntil=performance.now()+(good?85:160);if(good)boostUntil=performance.now()+750;
}
function earn(f){
 for(const id of ['score','combo']){const el=$(id).parentElement;el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit');}
 const w=WORDS[f.id];burst(f,true);effect(true);combo++;score+=100+Math.min(80,(combo-1)*20);collected++;bodyCount++;sampleBody();setBest();setToast(w.zh,w.py+'　+'+(100+Math.min(80,(combo-1)*20)));foods=[];target=-1;status();
 if(collected===WORDS.length){const endStart=performance.now();playWord(f.id,()=>{winTimer=setTimeout(()=>{if(!acAbort.signal.aborted&&mode==='playing'&&collected===WORDS.length){mode='won';cancelVoice();status();showOverlay('won');gameCtx.finish?.({native:true})}},Math.max(0,900-(performance.now()-endStart)))});return}
 // Give beginners an unobstructed first four rounds; only the longest game
 // adds one rock as a genuine route-planning challenge.
 if(collected===4&&WORDS.length>=6){const p=Array.from({length:N*N},(_,i)=>pos(i%N,Math.floor(i/N))).filter(p=>headsafe(p)&&Math.hypot(body[0].x-p.x,body[0].y-p.y)>3);if(p.length)rocks.push(p[rand(p.length)])}
 const serial=roundSerial;spawnAt=performance.now()+8500;
 playWord(f.id,()=>{if(mode==='playing'&&serial===roundSerial&&target<0&&collected<WORDS.length){spawnAt=0;spawn()}})
}
function miss(f){burst(f,false);effect(false);combo=0;setToast(WORDS[f.id].zh,WORDS[f.id].jp+'　もう一度',true);foods=foods.filter(x=>x!==f);if(bodyCount>3){bodyCount--;sampleBody()}status();if(target>=0)playWord(target)}
function collision(){lives--;combo=0;shakeUntil=performance.now()+280;effect(false);setToast('気をつけて！','もう一度進もう',true);status();if(lives<=0){mode='lost';cancelVoice();showOverlay('lost');return}newBody();rocks=rocks.filter(r=>!body.some(b=>same(b,r)));foods=[];target=-1;spawnAt=performance.now()+300}
function moveAlong(goal){
 if(mode!=='playing'||collected>=WORDS.length)return;
 const h=body[0],dest=pos(clamp(goal.x,0,N-1),clamp(goal.y,0,N-1));
 const dx=dest.x-h.x,dy=dest.y-h.y,d=Math.hypot(dx,dy);
 if(d<.005)return;
 // Sweep the entire dragged path for food or rocks, even if a fast finger skips pixels.
 const steps=Math.ceil(d/.11);
 for(let i=1;i<=steps;i++){
   const next=pos(h.x+dx*i/steps,h.y+dy*i/steps);
   if(rocks.some(r=>Math.hypot(r.x-next.x,r.y-next.y)<.56)){collision();return}
   moving=true;addTrail(next);
   const f=foods.find(f=>Math.hypot(f.x-next.x,f.y-next.y)<.52);
   if(f){if(f.id===target)earn(f);else miss(f)}
   if(mode!=='playing'||collected>=WORDS.length)return;
 }
}
function moveSnake(dt){
 if(!keyDir||mode!=='playing'||target<0||performance.now()<resumeAt)return;
 const h=body[0],speed=collected<2?1.08:1.18;
 moveAlong(pos(h.x+keyDir.x*speed*dt,h.y+keyDir.y*speed*dt))
}
function newGame(){root.querySelectorAll('.win-confetti').forEach(x=>x.remove());$('overlay').classList.remove('win');cancelVoice();clearTimeout(toastTimer);clearTimeout(winTimer);$('toast').classList.remove('active');mode='playing';moving=false;score=combo=collected=0;lives=3;rocks=[];foods=[];particles=[];rings=[];popups=[];order=shuffle(WORDS.map((w,i)=>i));target=-1;spawnAt=0;newBody();$('overlay').hidden=true;$('pause').textContent='Ⅱ';$('pause').setAttribute('aria-label','一時停止');status();spawn()}
function showOverlay(m){if(acAbort.signal.aborted)return;const panel=$('panel');const start=m==='idle',win=m==='won',paused=m==='paused';const overlay=$('overlay');overlay.classList.toggle('win',win);overlay.querySelector('.win-confetti')?.remove();if(win){const confetti=document.createElement('div');confetti.className='win-confetti';for(let i=0;i<25;i++){const piece=document.createElement('i');piece.style.cssText='--x:'+rand(100)+'%;--d:'+(rand(1500)/1000)+'s;--sz:'+(5+rand(6))+'px;--color:'+['#ffd570','#8bffd1','#ffb793','#e6c6ff'][i%4];confetti.appendChild(piece)}overlay.appendChild(confetti)}
 panel.innerHTML=(win?'<img src="./assets/hanzi/xiaoyin/xiaoyin-cheer.webp" alt="">':'<img src="./assets/%20%20%20%20mouth/xiaoyin-head-p0-final.webp" alt="">')+
 '<h1>'+(start?'ことばスネーク':win?'大成功！':paused?'ひとやすみ':'もう一回！')+'</h1>'+
 (win||m==='lost'?'<div class="result-score">'+score+'<span style="font-size:14px"> pt</span></div>':'')+
 '<p>'+(start?'小音の顔をつかんでドラッグ！指を動かした分だけ進むよ。上の日本語に合うことばを集めよう。':win?WORDS.length+'つのことばをコンプリート！':paused?'準備ができたら再開しよう。':collected+' / '+WORDS.length+' のことばを集めたよ。')+'</p>'+
 '<button class="start" id="start">'+(start?'スタート':paused?'つづける':'もう一度')+'</button>';
 $('overlay').hidden=false;
 $('start').onclick=()=>{if(paused){mode='playing';$('overlay').hidden=true;$('pause').textContent='Ⅱ';$('pause').setAttribute('aria-label','一時停止');last=performance.now();if(target>=0){resumeAt=performance.now()+1200;playWord(target)}else if(collected<WORDS.length)spawnAt=performance.now()+150;}else newGame()}
}
function pause(){if(mode==='playing'&&collected===WORDS.length)return;if(mode==='playing'){mode='paused';keyDir=touch=dragOffset=null;cancelVoice();$('pause').textContent='▶';$('pause').setAttribute('aria-label','再開');showOverlay('paused')}else if(mode==='paused')$('start').click()}
function pointOnBoard(e){
 const r=cn.getBoundingClientRect();
 return pos((e.clientX-r.left)/r.width*N-.5,(e.clientY-r.top)/r.height*N-.5)
}
field.addEventListener('pointerdown',e=>{
 if(mode!=='playing'||e.target.closest('button')||touch!==null)return;
 e.preventDefault();const p=pointOnBoard(e),h=body[0];touch=e.pointerId;keyDir=null;
 // Touching the head snaps its center to the finger. Dragging from elsewhere
 // is also supported as relative control, without a teleport at pointerdown.
 const near=Math.hypot(h.x-p.x,h.y-p.y)<.78;
 dragOffset=near?pos(0,0):pos(h.x-p.x,h.y-p.y);
 field.setPointerCapture(e.pointerId);
 if(near)moveAlong(p)
},{signal:acAbort.signal});
function dragAt(e){
 if(touch!==e.pointerId||!dragOffset)return;
 const samples=typeof e.getCoalescedEvents==='function'?e.getCoalescedEvents():[];
 for(const sample of samples.length?samples:[e]){
  if(touch!==e.pointerId||!dragOffset)break;
  const p=pointOnBoard(sample);moveAlong(pos(p.x+dragOffset.x,p.y+dragOffset.y))
 }
}
field.addEventListener('pointermove',e=>{if(touch===e.pointerId){e.preventDefault();dragAt(e)}},{signal:acAbort.signal});
field.addEventListener('pointerup',e=>{if(touch===e.pointerId){dragAt(e);touch=dragOffset=null}},{signal:acAbort.signal});
function stopTouch(e){if(touch===e.pointerId)touch=dragOffset=null}
field.addEventListener('pointercancel',stopTouch,{signal:acAbort.signal});
field.addEventListener('lostpointercapture',stopTouch,{signal:acAbort.signal});
const KEYMAP={ArrowLeft:pos(-1,0),ArrowRight:pos(1,0),ArrowUp:pos(0,-1),ArrowDown:pos(0,1)};
window.addEventListener('keydown',e=>{if(KEYMAP[e.key]&&mode==='playing'){e.preventDefault();keyDir=KEYMAP[e.key]}else if(e.code==='Space'&&mode==='playing'){e.preventDefault();pause()}},{signal:acAbort.signal});
window.addEventListener('keyup',e=>{if(keyDir&&KEYMAP[e.key]&&same(keyDir,KEYMAP[e.key]))keyDir=null},{signal:acAbort.signal});
window.addEventListener('blur',()=>{keyDir=touch=dragOffset=null},{signal:acAbort.signal});
$('pause').onclick=pause;$('hear').onclick=()=>{if(mode==='playing'&&target>=0){resumeAt=Math.max(resumeAt,performance.now()+1200);playWord(target)}};
$('sound').onclick=()=>{audioOn=!audioOn;$('sound').setAttribute('aria-pressed',String(audioOn));$('sound').textContent=audioOn?'♫':'♪';status();if(!audioOn){try{gameCtx.stop?.()}catch(e){};activeVoiceDone?.()}else if(mode==='playing'&&target>=0)playWord(target)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing')pause()},{signal:acAbort.signal});
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function dot(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function star(x,y,r,color,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.44:r;ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d)}ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.restore()}
function ground(t){
 // A living, sunlit jade garden; the teaching art stays recognizable beneath play.
 let sky=ctx.createLinearGradient(0,0,size,size);sky.addColorStop(0,'#a2c56a');sky.addColorStop(.32,'#599d60');sky.addColorStop(.72,'#327f57');sky.addColorStop(1,'#19594b');ctx.fillStyle=sky;ctx.fillRect(0,0,size,size);
 if(garden.complete&&garden.naturalWidth){const crop=Math.min(garden.naturalWidth,garden.naturalHeight);ctx.globalAlpha=.22;ctx.drawImage(garden,(garden.naturalWidth-crop)/2,(garden.naturalHeight-crop)/2,crop,crop,0,0,size,size);ctx.globalAlpha=1}
 const light=ctx.createRadialGradient(size*.13,0,0,size*.13,0,size*.88);light.addColorStop(0,'#fff6b24c');light.addColorStop(1,'#fff6b200');ctx.fillStyle=light;ctx.fillRect(0,0,size,size);
 const shade=ctx.createLinearGradient(0,size*.2,0,size);shade.addColorStop(0,'#164e3800');shade.addColorStop(1,'#0c4d3d38');ctx.fillStyle=shade;ctx.fillRect(0,0,size,size);
 // Soft, organic foliage framing the board, without hiding the words.
 for(const [x,y] of [[0,0],[size,0],[0,size],[size,size]]){
  ctx.save();ctx.translate(x,y);ctx.scale(x===0?1:-1,y===0?1:-1);
  for(let k=0;k<3;k++){
   ctx.strokeStyle=k===1?'#d4d98d85':'#48794da0';ctx.lineWidth=3.5+k;
   ctx.beginPath();ctx.moveTo(4+k*12,-9);ctx.quadraticCurveTo(17+k*12,33,9+k*8,65);ctx.stroke();
   for(let j=0;j<3;j++){
    let c=ctx.createLinearGradient(0,9+k*10,30,31+k*9);c.addColorStop(0,'#d9eeaa9c');c.addColorStop(1,'#3377499f');ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(15+k*9+j*6,18+j*14,14,4.8,-.5+j*.11,0,Math.PI*2);ctx.fill()
   }
  }ctx.restore()
 }
 ctx.lineWidth=1.5;ctx.strokeStyle='#fceab76b';rr(4,4,size-8,size-8,15);ctx.stroke();
 for(const f of fireflies){const x=f.x*size+Math.sin(t/1300+f.t)*5,y=f.y*size+Math.cos(t/1400+f.t)*6,a=.23+.2*Math.sin(t/620+f.t);ctx.shadowBlur=10;ctx.shadowColor='#fff1ac';dot(x,y,f.r+.25,'rgba(255,247,177,'+clamp(a,.04,.48)+')')}ctx.shadowBlur=0
}
function drawRock(p,t){let x=(p.x+.5)*cell,y=(p.y+.5)*cell;ctx.save();ctx.translate(x,y);ctx.shadowColor='#061f1d';ctx.shadowBlur=4;ctx.shadowOffsetY=4;let g=ctx.createLinearGradient(-14,-12,15,14);g.addColorStop(0,'#e7cc8b');g.addColorStop(.4,'#a07946');g.addColorStop(1,'#654f3a');ctx.fillStyle=g;rr(-cell*.35,-cell*.34,cell*.7,cell*.68,cell*.2);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle='#d9c39a';ctx.lineWidth=1.5;rr(-cell*.28,-cell*.27,cell*.56,cell*.54,cell*.16);ctx.stroke();ctx.fillStyle='#79a75b';ctx.beginPath();ctx.ellipse(-7,-10,10,5,-.4,0,Math.PI*2);ctx.fill();ctx.restore()}
function food(f,t){
 const w=WORDS[f.id],x=(f.x+.5)*cell,y=(f.y+.5)*cell+Math.sin(t/520+f.phase)*2.5,colors=palette[f.palette];
 const chars=[...w.zh],lines=chars.length>4?[chars.slice(0,Math.ceil(chars.length/2)).join(''),chars.slice(Math.ceil(chars.length/2)).join('')]:[w.zh];const ww=Math.max(cell*1.15,Math.min(cell*1.80,Math.max(...lines.map(x=>[...x].length))*cell*.43+10)),hh=cell*(lines.length>1?1.26:.90);
 ctx.save();ctx.translate(x,y);ctx.shadowColor=colors[0];ctx.shadowBlur=12+Math.sin(t/350+f.phase)*4;ctx.shadowOffsetY=3;
 // Rounded faceted candy gem, with a dark edge and high-contrast label.
 const gem=(pad=0)=>{const a=ww/2-pad,b=hh/2-pad,c=Math.min(9,a*.25);ctx.beginPath();ctx.moveTo(-a+c,-b);ctx.lineTo(a-c,-b);ctx.quadraticCurveTo(a,-b,a,-b+c);ctx.lineTo(a,b-c);ctx.quadraticCurveTo(a,b,a-c,b);ctx.lineTo(-a+c,b);ctx.quadraticCurveTo(-a,b,-a,b-c);ctx.lineTo(-a,-b+c);ctx.quadraticCurveTo(-a,-b,-a+c,-b);ctx.closePath()};
 let g=ctx.createLinearGradient(0,-hh/2,0,hh/2);g.addColorStop(0,colors[0]);g.addColorStop(.32,colors[1]);g.addColorStop(1,colors[2]);ctx.fillStyle=g;gem();ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 ctx.lineWidth=2;ctx.strokeStyle=colors[0];ctx.stroke();
 ctx.globalAlpha=.40;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-ww/2+7,-hh/2+3);ctx.lineTo(ww/2-7,-hh/2+3);ctx.lineTo(ww/2-12,-hh/2+8);ctx.lineTo(-ww/2+12,-hh/2+8);ctx.closePath();ctx.fill();
 ctx.globalAlpha=.28;ctx.strokeStyle='#fff';ctx.lineWidth=1;gem(4);ctx.stroke();ctx.globalAlpha=1;
 const font=Math.max(12,Math.min(cell*.52,(ww-9)/Math.max(...lines.map(x=>[...x].length)),23));ctx.font='900 '+font+'px "Noto Sans CJK SC","Hiragino Sans",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#183c2d';lines.forEach((line,i)=>ctx.fillText(line,0,1+(i-(lines.length-1)/2)*font*1.06));
 ctx.shadowColor=colors[0];ctx.shadowBlur=8;star(-ww*.39,-hh*.45,3.2+Math.sin(t/270+f.phase),'#fffbe3',t/1700+f.phase);ctx.shadowBlur=0;ctx.restore()
}
function snake(t){
 if(!body.length)return;
 const segments=body;
 // Tail/head follow continuous tracks and wrap without drawing across the board.
 for(let i=segments.length-1;i>=0;i--){let p=segments[i],x=(p.x+.5)*cell,y=(p.y+.5)*cell,rad=cell*(i===0?.48:.36);
 if(i>0){const next=segments[i-1],nx=(next.x+.5)*cell,ny=(next.y+.5)*cell;if(Math.hypot(nx-x,ny-y)<cell*1.55){ctx.lineWidth=cell*.65;ctx.lineCap='round';ctx.strokeStyle='#53ad78';ctx.shadowColor='#c1ffa8';ctx.shadowBlur=6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(nx,ny);ctx.stroke();ctx.shadowBlur=0}}
 const g=ctx.createRadialGradient(x-rad*.35,y-rad*.45,1,x,y,rad);g.addColorStop(0,i===0?'#fff3b3':'#eeffcf');g.addColorStop(.28,'#bcf4ab');g.addColorStop(.64,'#57c58b');g.addColorStop(1,'#1b795b');ctx.shadowColor=t<boostUntil?'#fff4a9':'#c5f8a777';ctx.shadowBlur=t<boostUntil?15:i===0?10:6;dot(x,y,rad,g);ctx.shadowBlur=0;ctx.strokeStyle='#9aefb89c';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(x,y,rad-1,0,Math.PI*2);ctx.stroke();
 if(i>0){ctx.fillStyle='#f1ffe1a5';ctx.beginPath();ctx.ellipse(x-rad*.28,y-rad*.37,rad*.42,rad*.21,-.48,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#eaffc448';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x,y,rad*.68,.15,1.8);ctx.stroke()}
 if(i===0){ctx.save();ctx.beginPath();ctx.arc(x,y,rad-2,0,Math.PI*2);ctx.clip();if(img.complete&&img.naturalWidth)ctx.drawImage(img,x-rad,y-rad,rad*2,rad*2);ctx.restore();ctx.strokeStyle=t<boostUntil?'#fff9ad':'#fff0bd';ctx.lineWidth=t<boostUntil?3:2;ctx.beginPath();ctx.arc(x,y,rad-1,0,Math.PI*2);ctx.stroke()}
 }
}
function drawEffects(dt,t){
 particles=particles.filter(p=>p.t<p.life);for(const p of particles){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=50*dt;ctx.globalAlpha=Math.max(0,1-p.t/p.life);ctx.shadowColor=p.c;ctx.shadowBlur=7;if(p.star)star(p.x,p.y,p.r*2.05,p.c,p.t*4);else dot(p.x,p.y,p.r,p.c)}ctx.globalAlpha=1;ctx.shadowBlur=0;
 rings=rings.filter(r=>r.t<r.ttl);for(const r of rings){r.t+=dt;if(r.t<0)continue;ctx.globalAlpha=Math.max(0,(1-r.t/r.ttl)*.8);ctx.strokeStyle=r.color;ctx.lineWidth=3*(1-r.t/r.ttl)+.5;ctx.beginPath();ctx.arc(r.x,r.y,r.r+r.t*85,0,Math.PI*2);ctx.stroke()}ctx.globalAlpha=1
}
function guide(t){
 if(mode!=='playing')return;
 if(touch!==null){
   const h=body[0],x=(h.x+.5)*cell,y=(h.y+.5)*cell;
   ctx.save();ctx.strokeStyle='#feeb9aca';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,cell*.51,0,Math.PI*2);ctx.stroke();ctx.restore()
 }
 if(!moving&&touch===null&&!keyDir){
   const x=size*.5,y=size*.9;ctx.globalAlpha=.9+.1*Math.sin(t/240);ctx.fillStyle='#fff5c5';rr(x-91,y-17,182,30,14);ctx.fill();ctx.font='800 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#31583b';ctx.fillText('小音の顔をドラッグ',x,y-2);ctx.globalAlpha=1
 }
}
function frame(t){if(!root.isConnected||acAbort.signal.aborted)return;
 const dt=last?Math.min((t-last)/1000,.055):0;last=t;
 if(mode==='playing'&&collected<WORDS.length){
   if(spawnAt&&target<0&&t>=spawnAt){spawnAt=0;spawn()}
   moveSnake(dt)
 }
 ctx.save();ctx.clearRect(0,0,size,size);if(t<shakeUntil){ctx.translate(Math.sin(t*.15)*1.7,Math.cos(t*.17)*1.5)}
 ground(t);rocks.forEach(r=>drawRock(r,t));foods.forEach(f=>food(f,t));snake(t);drawEffects(dt,t);guide(t);ctx.restore();raf=requestAnimationFrame(frame)
}
newBody();showOverlay('idle');status();raf=requestAnimationFrame(frame);

return ()=>{acAbort.abort();mode='disposed';cancelAnimationFrame(raf);ro.disconnect();cancelVoice();clearTimeout(toastTimer);clearTimeout(winTimer);root.classList.remove('kpsnake');root.style.boxSizing=oldBoxSizing;};
}};})();
