/* Integrate the pinyin arcade games without replacing lessons or mini tests. */
(() => {
  'use strict';
  const games = [
    {mode:'p14', lesson:'kidsWholeSyllableLesson', anchor:'#kp163Start', open:'koepandaP14Open', leave:'koepandaP14Close', page:'pinyin-passport', beforeQuiz:true, title:'ネオン街道', icon:'✦', summary:'7つの音をまるごと聞いて、光の街を走ろう。'},
    {mode:'p15', lesson:'kidsWholeSyllableP15', anchor:'#kp175Start', open:'koepandaP15Open', leave:'koepandaP15Close', page:'pinyin-passport', beforeQuiz:true, route:'river', title:'山と川の道', icon:'◇', summary:'9つの音を聞き分けて、橋・山道・トンネルへ。'},
    {mode:'p16', lesson:'kidsTwoSpellingP16', anchor:'#kp192QuizGo', open:'koepandaP16Open', leave:'koepandaP16Close', page:'pinyin-rail', title:'ピンイン列車', icon:'🚆', summary:'音を聞いて、二つの駅に列車を届けよう。'},
    {mode:'p17', lesson:'kidsThreeSpellingLesson', anchor:'.kp223-test-entry', open:'koepandaP17Open', leave:'koepandaP17Close', page:'pinyin-starring', title:'星環フライト', icon:'✧', summary:'声母・介音・韻母のゲートを抜けて、星を集めよう。'}
  ];
  let active;
  let serial=0;
  function start(game, entry) {
    active?.dispose(false);
    window.dispatchEvent(new CustomEvent('koepandaSpellingArcadePause',{detail:game.mode}));
    const d = document.createElement('dialog');
    d.className = 'ksp-dialog';
    d.dataset.game = game.mode;
    const h=document.createElement('header');
    const label=document.createElement('strong');
    label.id='ksp-label-'+(++serial);
    label.textContent=game.title;
    d.setAttribute('aria-labelledby', label.id);
    const close=document.createElement('button');
    close.className='ksp-close';close.type='button';close.textContent='×';
    close.setAttribute('aria-label','ミニゲームを閉じる');
    h.append(label,close);
    const frame=document.createElement('iframe');
    frame.title=game.title;
    frame.setAttribute('allow','autoplay');
    frame.src='./games/'+game.page+'/index.html?v=301.545'+(game.route?'&route='+encodeURIComponent(game.route):'');
    d.append(h,frame);
    let disposed=false;
    function dispose(restore=true) {
      if(disposed)return;
      disposed=true;
      window.removeEventListener(game.leave, leave);
      if(d.open)d.close();
      // Removing the browsing context also stops any playing voice and animations.
      d.remove();
      if(active?.d===d)active=null;
      if(restore)requestAnimationFrame(()=>{
        if(!active&&entry.isConnected&&entry.getClientRects().length)entry.focus({preventScroll:true});
      });
    }
    const leave=()=>dispose(false);
    close.addEventListener('click',()=>dispose());
    d.addEventListener('cancel',e=>{e.preventDefault();dispose()});
    d.addEventListener('close',()=>dispose());
    frame.addEventListener('load',()=>{
      if(disposed)return;
      frame.contentDocument?.addEventListener('keydown',e=>{
        if(e.key==='Escape'){e.preventDefault();dispose()}
      });
    });
    window.addEventListener(game.leave,leave);
    document.body.append(d);
    active={d,dispose};
    if(window.KPGameViewport)window.KPGameViewport.open(d,close);else d.showModal();
    close.focus({preventScroll:true});
  }
  function mount(game){
    const root=document.getElementById(game.lesson), anchor=root?.querySelector(game.anchor);
    if(!anchor||root.querySelector('.ksp-entry'))return;
    const b=document.createElement('button');b.type='button';b.className='ksp-entry';b.dataset.game=game.mode;
    const icon=document.createElement('span');icon.className='ksp-icon';icon.textContent=game.icon;icon.setAttribute('aria-hidden','true');
    const copy=document.createElement('span');copy.className='ksp-copy';
    const small=document.createElement('small');small.textContent='ミニゲーム';
    const title=document.createElement('strong');title.textContent=game.title;
    const sub=document.createElement('span');sub.textContent=game.summary;
    const arrow=document.createElement('span');arrow.className='ksp-arrow';arrow.textContent='›';arrow.setAttribute('aria-hidden','true');
    copy.append(small,title,sub);b.append(icon,copy,arrow);
    b.addEventListener('click',()=>start(game,b));
    if(game.beforeQuiz){
      const refresh=()=>{b.disabled=anchor.disabled;};
      refresh();
      new MutationObserver(refresh).observe(anchor,{attributes:true,attributeFilter:['disabled']});
      (anchor.closest('.kp192-quiz-entrance')||anchor).before(b);
    }else anchor.before(b);
  }
  games.forEach(game=>window.addEventListener(game.open,()=>mount(game)));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>games.forEach(mount),{once:true});
  else games.forEach(mount);
})();
