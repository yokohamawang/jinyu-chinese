/* Lesson 6 two-action microgame. It does not read or write course progress. */
(()=>{
'use strict';
const art='./games/exam-support/grade4-first/';
const audioBase='./assets/audio/course-lessons/';
const script=[
 ['妈妈|正在|做饭。','妈妈正在做饭。','お母さんは料理中。','phone-cook-301.802.webp','g4-daily-phone-a-301.802.mp3'],
 ['你|等一下，|我去|叫她。','你等一下，我去叫她。','ちょっと待って。呼んでくるね。','phone-door-301.802.webp','g4-daily-phone-b-301.802.mp3']
];
const zh=s=>'<span class="gm-token-line" lang="zh-Hans">'+s.split('|').map(word=>'<span class="gm-token g4-cn">'+(window.KP_GRADE4_PINYIN?.rubyHTML(word)||word)+'</span>').join('')+'</span>';
const pan='<svg viewBox="0 0 181 110" aria-hidden="true" class="gm-pan-art"><defs><radialGradient id="gpPan"><stop stop-color="#64766e"/><stop offset="1" stop-color="#273f37"/></radialGradient></defs><path d="M118 55l47-14c13-4 17 11 5 16l-47 17z" fill="#2b473e"/><ellipse cx="75" cy="62" rx="61" ry="34" fill="#152f26"/><ellipse cx="75" cy="58" rx="62" ry="33" fill="url(#gpPan)" stroke="#7e9589" stroke-width="3"/><ellipse cx="75" cy="58" rx="51" ry="24" fill="#273e35" stroke="#566f63" stroke-width="2"/></svg>';
const cake='<svg viewBox="0 0 84 60" aria-hidden="true" class="gm-cake"><ellipse cx="42" cy="34" rx="35" ry="20" fill="#a65e26"/><ellipse cx="42" cy="29" rx="35" ry="20" fill="#e8a74d"/><ellipse cx="42" cy="29" rx="28" ry="15" fill="#efbd67"/><path d="M28 23l16-6 13 5-15 7z" fill="#fff0a9"/><path d="M43 28l14-6v6l-14 7z" fill="#eec05d"/><path d="M28 23l15 5v7l-15-5z" fill="#f7d87b"/></svg>';
const phone='<svg class="gm-phone-icon" viewBox="0 0 48 48" aria-hidden="true"><path d="M11 9c3-3 6-2 8 2l3 5c1 2 0 4-4 6 3 5 6 8 11 10 2-4 4-5 6-4l5 3c4 2 5 5 2 8-4 5-11 5-17 2C15 37 7 29 5 19 4 15 7 12 11 9z" fill="#fffaf0"/></svg>';
function mount(root){
 if(!root)return;
 root.classList.add('gp-game','gm-kitchen');
 let stage=0,phase='ready',notice='',started=0,raf=0,timer=0,audio=null,drag=null,selected=false,suppress=false,tries=0,tapMode=false;
 const q=s=>root.querySelector(s);
 const btn=(id,t,m='')=>'<button type="button" data-phone="'+id+'" '+m+'>'+t+'</button>';
 const stopMotion=()=>{cancelAnimationFrame(raf);clearTimeout(timer);};
 const stopSound=()=>{if(audio){audio.pause();audio=null;}};
 function reset(n=0){stopMotion();stopSound();stage=n;phase='ready';notice='';tries=0;tapMode=false;drag=null;selected=false;draw();}
 const at=()=>{const x=((performance.now()-started)%3400)/1700;return x<1?x:2-x;};
 function meter(){
  if(stage!==0||phase!=='run'||!root.isConnected)return;
  const t=at(),m=q('.gm-meter'),mark=q('.gm-needle');
  if(mark){mark.style.left=(100*t)+'%';m.classList.toggle('is-gold',t>=.44&&t<=.76);}
  raf=requestAnimationFrame(meter);
 }
 function draw(){
  const done=phase==='done',row=script[stage],transfer=stage===1,active=phase==='run';
  const bg=transfer&&done?'phone-talk-301.802.webp':row[3];
  const top=transfer?'受話器をママに渡そう':'金色でパンケーキを返そう';
  const hint=transfer?(selected?'次にママのところを押す':'受話器をスライド。タップ2回でも渡せます。'):(active?'金色の帯に入ったらフライパンをタップ':'フライパンをタップしてスタート');
  const surface=transfer?(done?'':btn('receiver',phone+'<span>受話器</span>','class="gm-receiver" aria-pressed="'+selected+'"')+
       btn('mom','<img src="'+art+'phone-cook-301.802.webp" alt=""><span>ママ</span>','class="gm-mom" aria-label="ママに渡す"')):
    btn('pan',pan+cake+(phase==='ready'?'<span class="gm-start">タップで開始</span>':''),'class="gm-pan" '+((done||phase==='flip')?'disabled':'')+' aria-label="'+(active?'パンケーキを返す':'フライパンをタップしてスタート')+'"');
  const act=done?'<p class="gm-win" role="status">✦ '+(transfer?'ママが電話に出たよ！':'ふわっと一回転！ きれいに焼けたよ。')+'</p>'+
        btn('next',transfer?'もう一度遊ぶ':'次は電話を渡す ›','class="gp-main"'):
     '<p class="gm-hint">'+(tapMode&&!transfer?'タイミングなし。フライパンを押して返そう。':hint)+'</p>'+
     (notice?'<p class="gp-notice" role="status">'+notice+'</p>':'')+
     (!transfer&&tries>=2&&!tapMode?btn('easy','タイミングなしで遊ぶ','class="gp-quiet"'):'');
  root.innerHTML='<header class="gp-head"><small>おまけゲーム ・ '+(stage+1)+' / 2</small>'+btn('reset','やり直す','class="gp-quiet"')+'<h2>小音のキッチン大作戦</h2></header>'+
    '<div class="gm-brief"><h3>'+top+'</h3><div class="gm-audio">'+zh(row[0])+btn('listen','▶ 聞く','class="gp-quiet"')+'</div><small>'+row[2]+'</small></div>'+
    '<div class="gm-stage" data-phase="'+phase+'" data-kind="'+(transfer?'phone':'pan')+'"><img src="'+art+bg+'" alt="" width="840" height="420">'+
      surface+'</div>'+
    (!transfer?'<div class="gm-meter" aria-hidden="true"><i class="gm-zone"></i><i class="gm-needle"></i></div>':'')+act;
 }
 function finishPan(){
  stopMotion();phase='flip';notice='';draw();
  timer=setTimeout(()=>{if(!root.isConnected)return;phase='done';draw();q('[data-phone="next"]')?.focus({preventScroll:true});},630);
 }
 function deliver(){
  if(stage!==1||phase==='done')return;
  drag=null;selected=false;phase='done';notice='';draw();q('[data-phone="next"]')?.focus({preventScroll:true});
 }
 root.addEventListener('pointerdown',e=>{
  if(stage!==1||phase==='done'||!e.target.closest('[data-phone="receiver"]')||!e.isPrimary)return;
  suppress=false;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,moved:false};
  e.target.closest('[data-phone="receiver"]').setPointerCapture(e.pointerId);
 });
 root.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  drag.dx=e.clientX-drag.x;drag.dy=e.clientY-drag.y;
  if(Math.hypot(drag.dx,drag.dy)>7)drag.moved=true;
  if(drag.moved){
   const b=q('[data-phone="receiver"]');b.style.setProperty('--drag-x',drag.dx+'px');b.style.setProperty('--drag-y',drag.dy+'px');
   b.classList.add('is-dragging');
  }
 });
 const end=(e,cancel=false)=>{
  if(!drag||drag.id!==e.pointerId)return;
  const moved=drag.moved;drag=null;
  const rec=q('[data-phone="receiver"]');rec?.classList.remove('is-dragging');
  rec?.style.removeProperty('--drag-x');rec?.style.removeProperty('--drag-y');
  if(cancel||!moved)return;
  suppress=true;
  const box=q('[data-phone="mom"]').getBoundingClientRect();
  if(e.clientX>=box.left-12&&e.clientX<=box.right+12&&e.clientY>=box.top-12&&e.clientY<=box.bottom+12)deliver();
  else{notice='もう少し右のママのところへ。';draw();}
 };
 root.addEventListener('pointerup',end);
 root.addEventListener('pointercancel',e=>end(e,true));
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-phone]');if(!b||b.disabled||!root.contains(b))return;
  const k=b.dataset.phone;
  if(k==='reset'){reset(stage);return;}
  if(k==='next'&&phase==='done'){reset((stage+1)%2);root.querySelector('.gp-head')?.scrollIntoView({block:'nearest'});return;}
  if(k==='listen'){
   stopSound();window.KP_AUDIO_SESSION?.preparePlayback?.();
   const a=audio=new Audio(audioBase+script[stage][4]);a.play().catch(()=>{
    if(audio!==a)return;
    b.textContent='もう一度';b.setAttribute('aria-label','再生できませんでした。もう一度聞く');
   });return;
  }
  if(k==='easy'){tapMode=true;notice='';draw();return;}
  if(k==='pan'&&stage===0){
   if(tapMode){finishPan();return;}
   if(phase==='ready'){phase='run';started=performance.now();draw();meter();q('[data-phone="pan"]')?.focus({preventScroll:true});return;}
   if(phase!=='run')return;
   if(at()>=.44&&at()<=.76){finishPan();return;}
   tries++;notice='おっと、まだ！ 金色の帯で押そう。';draw();q('[data-phone="pan"]')?.focus({preventScroll:true});return;
  }
  if(k==='receiver'&&stage===1){if(suppress){suppress=false;return;}selected=!selected;notice='';draw();q(selected?'[data-phone="mom"]':'[data-phone="receiver"]')?.focus({preventScroll:true});return;}
  if(k==='mom'&&stage===1){if(selected)deliver();else{notice='まず受話器を選ぼう。';draw();}}
 });
 window.addEventListener('pagehide',()=>{stopMotion();stopSound();},{once:true});
 draw();
}
window.KP_G4_PHONE_GAME={mount};
})();
