/* Optional compound-final listening game. Existing lesson/quiz state is untouched. */
(()=>{'use strict';
const chapters=[
  {id:'kidsCompoundAIEIUILesson',name:'ひだまり果樹園',theme:'orchard',mode:'pick',keys:['ai','ei','ui'],icon:'🍎',note:'音を聞いて、実った果物をタップして収穫しよう'},
  {id:'kidsCompoundAOOUIULesson',name:'くだもの牧場',theme:'farm',mode:'catch',keys:['ao','ou','iu'],icon:'🍊',note:'左右にかごを動かして、落ちる果物をキャッチ！'},
  {id:'kidsCompoundIEUEERLesson',name:'星空の果樹園',theme:'night',mode:'drift',keys:['ie','üe','er'],icon:'🍇',note:'動く果物を追いかけて、かごでキャッチしよう'}
];
const fruit=['🍎','🍐','🍊','🍑','🍓','🍇','🍋','🥝','🍒'];
let active=null;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function close(){if(active){active.dispose();active=null}}

function open(c){
  close();window.KPVowelTrailActivities?.close();
  const d=document.createElement('dialog');
  d.className='kh-dialog kh-'+c.theme;
  d.innerHTML='<header><div><small>FRUIT ADVENTURE</small><strong></strong></div><button class="kh-close" aria-label="閉じる">×</button></header>'+
    '<div class="kh-hud"><span class="kh-count"></span><span class="kh-score"></span></div><div class="kh-meter"><i></i></div>'+
    '<div class="kh-scene"><div class="kh-land"></div><div class="kh-targets"></div><div class="kh-basket-wrap"><div class="kh-basket" aria-hidden="true"><div class="kh-basket-back"></div><div class="kh-basket-load"></div><div class="kh-basket-front"></div></div></div><div class="kh-fx" aria-hidden="true"></div></div>'+
    '<p class="kh-status" aria-live="polite"></p><button class="kh-start">▶ スタート</button>';
  document.body.append(d);
  d.querySelector('header strong').textContent=c.name;
  const $=s=>d.querySelector(s), field=$('.kh-targets'), fx=$('.kh-fx'), status=$('.kh-status'), control=$('.kh-start'), basket=$('.kh-basket'), basketWrap=$('.kh-basket-wrap'), scene=$('.kh-scene');
  let n=0,score=0,ready=false,miss=false,epoch=0,ctx=null,finished=false,collected=[];
  const gameAudio=window.KPArcadeAudio?.create(d,{theme:c.theme==='farm'?'swing':'winter',context:()=>ctx});
  const timers=new Set(),nodes=new Set();
  const qs=Array.from({length:3},()=>shuffle(c.keys)).flat();
  const live=()=>active?.d===d&&d.isConnected;
  const movers=[];
  let raf=0,basketX=.5,dragging=false,pointerId=null;

  function later(fn,ms){const t=setTimeout(()=>{timers.delete(t);if(live())fn()},ms);timers.add(t)}
  function stopLoop(){if(raf){cancelAnimationFrame(raf);raf=0}movers.length=0}
  function dispose(){gameAudio?.close();stopLoop();timers.forEach(clearTimeout);timers.clear();window.KP134?.stopFor(d);nodes.forEach(o=>{try{o.stop()}catch(_){}});if(ctx)ctx.close().catch(()=>{});try{d.close()}catch(_){}d.remove()}
  active={d,dispose};
  $('.kh-close').onclick=close;
  d.addEventListener('cancel',e=>{e.preventDefault();close()});

  function unlock(){try{const C=window.AudioContext||window.webkitAudioContext;if(C){ctx=ctx||new C();ctx.resume().catch(()=>{})}}catch(_){}}
  function chime(end=false){if(window.KPArcadeAudio?.muted()||!ctx||ctx.state!=='running')return;const start=ctx.currentTime;const notes=end?[523,659,784,1047]:c.theme==='night'?[740,988,1175]:c.theme==='farm'?[440,587,784]:[659,880];notes.forEach((hz,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=start+i*(end?.15:.065);o.type='sine';o.frequency.setValueAtTime(hz,t);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.12,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.24);o.connect(g);g.connect(ctx.destination);nodes.add(o);o.onended=()=>{nodes.delete(o);o.disconnect();g.disconnect()};o.start(t);o.stop(t+.26)})}
  function hud(){$('.kh-count').textContent=`${Math.min(n+1,qs.length)} / ${qs.length}`;$('.kh-score').textContent=`★ ${score}　🍎 ${collected.length}`;$('.kh-meter i').style.width=`${n/qs.length*100}%`;renderBasketLoad()}
  function renderBasketLoad(){const load=$('.kh-basket-load');if(!load)return;load.innerHTML=collected.slice(-6).map(x=>`<span>${x}</span>`).join('')}
  function scatter(source,end=false){const r=source.getBoundingClientRect(),s=fx.getBoundingClientRect();const marks=c.theme==='night'?['✦','★','✨','❄']:c.theme==='farm'?['✦','🍂','✧','⭐']:['✿','✦','❀','⭐'];for(let j=0;j<(end?64:28);j++){const p=document.createElement('span'),a=Math.random()*Math.PI*2,dist=35+Math.random()*155;p.textContent=marks[j%marks.length];p.style.cssText=`left:${end?Math.random()*100+'%':r.left+r.width/2-s.left+'px'};top:${end?'-15px':r.top+r.height/2-s.top+'px'};--x:${end?(Math.random()-.5)*120:Math.cos(a)*dist}px;--y:${end?s.height+35:Math.sin(a)*dist+45}px;--rot:${Math.random()*620-310}deg;--time:${end?3+Math.random()*3:.8+Math.random()*.6}s;--delay:${end?Math.random()*1.8:0}s;color:${['#ffcf39','#fff6bb','#ff7f9c','#8ef0ba','#8ad5ff'][j%5]};font-size:${12+Math.random()*14}px`;fx.append(p);later(()=>p.remove(),end?8000:1800)}}
  function basketRect(){return basket.getBoundingClientRect()}
  function setBasketX(p){basketX=clamp(p,.12,.88);basketWrap.style.setProperty('--basket-x',String(basketX))}
  function attachBasketControls(enabled){basketWrap.classList.toggle('is-movable',enabled); if(!enabled){setBasketX(.5); return;} const onDown=e=>{dragging=true;pointerId=e.pointerId;try{scene.setPointerCapture(pointerId)}catch(_){} moveFromEvent(e)}; const onMove=e=>{if(!dragging||e.pointerId!==pointerId)return;moveFromEvent(e)}; const onUp=e=>{if(e.pointerId!==pointerId)return;dragging=false;pointerId=null}; function moveFromEvent(e){const rect=scene.getBoundingClientRect();setBasketX((e.clientX-rect.left)/rect.width)}; scene.onpointerdown=onDown; scene.onpointermove=onMove; scene.onpointerup=onUp; scene.onpointercancel=onUp; scene.onpointerleave=e=>{if(dragging&&e.pointerId===pointerId)onUp(e)};}

  function correctResult(targetEl,icon,label){if(!miss)score++; const r=targetEl.getBoundingClientRect(),s=basket.getBoundingClientRect(); const m=new DOMMatrix(getComputedStyle(targetEl).transform==='none'?'matrix(1,0,0,1,0,0)':getComputedStyle(targetEl).transform); targetEl.style.setProperty('--from-x',`${m.m41}px`); targetEl.style.setProperty('--from-y',`${m.m42}px`); targetEl.style.setProperty('--catch-x',`${m.m41+s.left+s.width/2-r.left-r.width/2}px`); targetEl.style.setProperty('--catch-y',`${m.m42+s.top+s.height/2-r.top-r.height/2}px`); targetEl.classList.add('kh-caught'); later(()=>{collected.push(icon);hud();scatter(basket); basket.classList.remove('kh-bounce'); void basket.offsetWidth; basket.classList.add('kh-bounce'); chime();},650); status.textContent='正解！ '+label; later(()=>advanceOrFinish(),1500)}
  function advanceOrFinish(){n++; if(n<qs.length){render(); play()} else {finished=true; stopLoop(); hud(); field.innerHTML='<div class="kh-result"><span>🏆</span><strong>大収穫！</strong><small>さいごまでよくできたね！</small></div>'; status.textContent=`★ ${score} / ${qs.length} 初回正解`; scatter(basket,true); if(gameAudio)gameAudio.finish(()=>chime(true));else chime(true);  control.hidden=false; control.textContent='もう一度'; control.onclick=()=>open(c)} }
  function wrongResult(replayDelay=650){miss=true;ready=false;status.textContent='おしい！もう一度聞こう';later(()=>{if(!finished){render(); miss=true; play()}},replayDelay)}

  function play(){if(!live()||finished)return;gameAudio?.listen(true);ready=false;field.querySelectorAll('button,.kh-fruit-faller').forEach(b=>b.disabled=true);status.textContent='音をよく聞いてね';const e=++epoch;let settled=false;function fail(){if(!live()||e!==epoch||settled)return;settled=true;gameAudio?.listen(false);status.textContent='音声を再生できませんでした';control.hidden=false;control.textContent='もう一度聞く';control.onclick=()=>{control.hidden=true;play()}}try{Promise.resolve(window.KP134.play(qs[n],{root:d,onEnded(){if(!live()||e!==epoch||settled)return;settled=true;gameAudio?.listen(false);ready=true;status.textContent=c.mode==='pick'?'聞こえた音の果物をタップ！':'聞こえた音の果物を、かごでキャッチ！'; if(c.mode==='pick') field.querySelectorAll('button:not(.kh-miss)').forEach(b=>b.disabled=false);else startCatchRound()},onError:fail})).catch(fail)}catch(_){fail()}}

  function startCatchRound(){
    stopLoop();field.replaceChildren();const q=qs[n];const extras=c.mode==='drift'&&n>=3?shuffle(chapters.slice(0,2).flatMap(x=>x.keys)).slice(0,1):[];
    const opts=shuffle([...c.keys,...extras]),icons=shuffle(fruit);const duration=c.mode==='drift'?Math.max(4300,6100-n*170):Math.max(5200,6900-n*170);
    opts.forEach((key,i)=>{const el=document.createElement('div');el.className='kh-fruit-faller';el.innerHTML=`<span class="kh-fruit-art" aria-hidden="true">${icons[i]}</span><b>${key}</b>`;field.append(el);movers.push({el,key,icon:icons[i],lane:(i+.5)/opts.length,phase:Math.random()*6,dead:false})});
    let start=null;const tick=now=>{if(!live()||finished||!ready)return;if(start===null)start=now;const sr=scene.getBoundingClientRect(),br=basketRect();const t=(now-start)/duration;
      for(const m of movers){if(m.dead)continue;const w=m.el.offsetWidth,h=m.el.offsetHeight;const x=clamp(sr.width*m.lane-w/2+(c.mode==='drift'?Math.sin(t*7+m.phase)*22:0),0,sr.width-w-4);const y=8+t*(sr.height-h+12);m.el.style.transform=`translate(${x}px,${y}px)`;const fr=m.el.getBoundingClientRect();const center=fr.left+fr.width/2;const atRim=fr.bottom>=br.top+7&&fr.top<br.top+22;
        if(atRim&&center>br.left+5&&center<br.right-5){ready=false;if(m.key===q){correctResult(m.el,m.icon,q)}else{m.el.classList.add('kh-miss');wrongResult(700)}return;}
        if(fr.top>sr.bottom){m.dead=true;m.el.remove();if(m.key===q){ready=false;status.textContent='もう一度チャレンジ！';later(()=>{render();play()},650);return;}}
      }raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);
  }
  function renderPick(){ready=false;miss=false;field.replaceChildren();hud(); const q=qs[n], extras=[]; const opts=shuffle([...c.keys,...extras]); const icons=shuffle(fruit); field.style.setProperty('--cols',opts.length); field.classList.remove('kh-free'); opts.forEach((key,i)=>{const b=document.createElement('button');b.className='kh-fruit';b.type='button';b.disabled=true;b.setAttribute('aria-label',key);b.innerHTML=`<span class="kh-fruit-art" aria-hidden="true">${icons[i]}</span><b>${key}</b>`;b.style.setProperty('--phase',`${-i*.73}s`);b.onclick=()=>{if(!ready||finished)return; ready=false; field.querySelectorAll('button').forEach(z=>z.disabled=true); if(key!==q){ b.classList.add('kh-miss'); wrongResult(650); return;} correctResult(b,icons[i],q)};field.append(b)})}
  function renderCatchLike(){ready=false;miss=false; field.classList.add('kh-free'); stopLoop();field.replaceChildren();hud();}
  function render(){ if(c.mode==='pick') renderPick(); else renderCatchLike(); }

  window.KPGameViewport.open(d,control);
  attachBasketControls(c.mode!=='pick');
  render();
  status.textContent=c.note;
  control.onclick=()=>{unlock();gameAudio?.start();control.hidden=true;play()};
}

function mount(){chapters.forEach(c=>{const root=document.getElementById(c.id),check=root?.querySelector('.kp-practice-check-entry');if(!check||root.querySelector('.kh-entry'))return;const b=document.createElement('button');b.type='button';b.className='kh-entry kh-'+c.theme;b.innerHTML=`<span aria-hidden="true">${c.icon}</span><div><small>ミニゲーム</small><strong>${c.name}</strong><em>${c.note}</em></div><b aria-hidden="true">›</b>`;b.onclick=()=>open(c);check.before(b)})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();window.KPFruitHarvest={close};
})();
