/* Lesson 6: a sound-led sequence. The same media clock drives cuts, captions and word cues. */
(()=>{
'use strict';
const art='./games/exam-support/grade4-first/';
const folder='./assets/audio/course-lessons/';
const chapters=[{"title":"着信","image":"phone-ring-301.820.webp","alt":"小音の家。着信した電話。","visual":"ring","caption":"電話が鳴った。","speaker":"ナレーション","line":"来电话了！","ja":"電話だ！","start":0,"end":2.523,"speechAt":0.96},{"title":"小音が出る","image":"phone-approach-301.820.webp","alt":"小音が電話の音に気づき、受話器を取る。","visual":"enter","caption":"小音が電話に出た。","speaker":"","line":"","ja":"","start":2.523,"end":3.733,"speechAt":3.133},{"title":"料理中","image":"phone-cook-301.802.webp","alt":"お母さんが台所で料理をしている。","visual":"cook","caption":"","speaker":"小音","line":"妈妈正在做饭。","ja":"お母さんは今、料理をしています。","start":3.733,"end":6.163,"speechAt":4.043,"cue":"g4-daily-phone-a-301.802.mp3","leadImage":"phone-door-301.802.webp","switchAt":4.703},{"title":"待ってて","image":"phone-door-301.802.webp","alt":"小音が電話の相手に少し待ってほしいと伝える。","visual":"wait","caption":"","speaker":"小音","line":"你等一下，我去叫她。","ja":"ちょっと待って。呼んでくるね。","start":6.163,"end":9.591,"speechAt":6.303,"cue":"g4-daily-phone-b-301.802.mp3"},{"title":"ママを呼ぶ","image":"phone-stop-301.820.webp","alt":"お母さんが声に気づいて手を止める。","visual":"stop","caption":"お母さんが手を止めて、こちらを向いた。","speaker":"小音","line":"妈妈！","ja":"お母さん！","start":9.591,"end":11.556,"speechAt":10.231},{"title":"受け渡し","image":"phone-handoff-301.820.webp","alt":"小音がスマートフォンをお母さんに渡す。","visual":"handoff","caption":"小音が戻ってきたお母さんに電話を渡した。","speaker":"","line":"","ja":"","start":11.556,"end":12.386,"speechAt":11.966},{"title":"電話に出る","image":"phone-talk-301.802.webp","alt":"お母さんが電話を受け取り、小音がそばにいる。","visual":"answer","caption":"お母さんが電話に出た。","speaker":"お母さん","line":"喂，您好。","ja":"もしもし、こんにちは。","start":12.386,"end":14.746,"speechAt":12.566}];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const zh=s=>'<span class="g4-cn" lang="zh-Hans">'+(window.KP_GRADE4_PINYIN?.rubyHTML(s)||esc(s))+'</span>';
const stageMarkup=()=>'<section class="g24-film" id="g4-phone-film" aria-labelledby="g24-film-title">'+
 '<h2 id="g24-film-title">電話が鳴ったら</h2><div class="g24-stage" data-visual="ring"><img width="864" height="500" alt=""><span class="g24-cut"></span>'+
 '<div class="g24-effects" aria-hidden="true"><i></i><i></i><i></i></div><aside class="g24-listener" hidden><img src="'+art+'phone-wait-301.802.webp" width="180" height="122" alt="電話の向こうで待つ相手"><span>電話の相手</span></aside></div>'+
 '<div class="g24-subtitle" aria-live="off"></div>'+
 '<div class="g24-controls"><button type="button" data-film="play" class="g24-main">▶ 短編を見る</button><button type="button" data-film="repeat" aria-label="このコマをもう一度再生">↻ コマ再生</button><button type="button" data-film="ja" aria-pressed="false">日本語</button></div>'+
 '<div class="g24-strip" aria-label="見たいコマを選ぶ"></div><p class="g24-status" role="status"></p></section>';
function mount(root,beforePlay){
 const film=root?.querySelector('#g4-phone-film');if(!film)return;
 const q=s=>film.querySelector(s),screen=q('.g24-stage'),picture=q('img'),subtitle=q('.g24-subtitle'),cuts=q('.g24-strip');
 const state=q('.g24-status'),play=q('[data-film="play"]');
 const audio=new Audio(folder+'g4-phone-episode-301.820.mp3');audio.preload='metadata';
 let current=-1,preview=false,sceneImage='',raf=0,ja=false,stopWords=null,run=0,started=false,finished=false,clip=null;
 const thumbs=chapters.map(({title},i)=>'<button type="button" data-film="shot'+i+'"><b>'+String(i+1).padStart(2,'0')+'</b><span>'+esc(title)+'</span></button>');
 cuts.innerHTML=thumbs.join('');
 for(const c of chapters){const p=new Image();p.src=art+c.image;}
 function clearWords(){stopWords?.();stopWords=null;}
 function highlight(c){
  const source=clip||audio;
  if(!c.cue||source.paused)return;
  const clock=()=>source.paused?NaN:source.currentTime+(source===clip?c.start:0)-c.speechAt;
  stopWords=window.KP_G4_WORD_FOLLOW?.start(subtitle.querySelector('.g4-cn'),c.cue,clock);
 }
 function renderCaption(c){
  clearWords();
  subtitle.innerHTML='<small>'+esc(c.speaker||c.title)+'</small>'+
   (c.line?zh(c.line):'<p class="g24-scene-note">'+esc(c.caption)+'</p>')+
   (ja&&c.ja?'<p class="g24-ja">'+esc(c.ja)+'</p>':'');
  highlight(c);
 }
 function showImage(c,t){
  const next=c.leadImage&&Number.isFinite(t)&&t<c.switchAt?c.leadImage:c.image;
  if(next===sceneImage)return;
  sceneImage=next;picture.src=art+next;
  picture.alt=next===c.leadImage?'小音が電話の相手に話している。':c.alt;
  screen.dataset.visual=next===c.leadImage?'enter':c.visual;
  screen.classList.remove('is-scene');void screen.offsetWidth;screen.classList.add('is-scene');
 }
 function frame(i){
  if(i===current)return;
  current=i;const c=chapters[i];
  showImage(c,audio.paused?NaN:audio.currentTime);
  q('.g24-cut').textContent=(i+1)+' / '+chapters.length+'　'+c.title;
  q('.g24-listener').hidden=c.visual!=='wait';
  cuts.querySelectorAll('button').forEach((b,n)=>{if(n===i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});
  renderCaption(c);
 }
 function label(){
  play.textContent=!audio.paused?'Ⅱ 一時停止':preview?'▶ 最初から見る':finished?'▶ もう一度見る':started?'▶ 続きから見る':'▶ 短編を見る';
  screen.classList.toggle('is-playing',!audio.paused||!!(clip&&!clip.paused));
 }
 function stopClip(){if(clip){const old=clip;clip=null;old.pause();}clearWords();label();}
 function halt(){cancelAnimationFrame(raf);stopClip();if(!audio.paused)audio.pause();label();}
 function fromClock(){
  if(audio.paused||!film.isConnected)return false;
  const t=audio.currentTime;
  let i=0;for(let j=1;j<chapters.length&&t>=chapters[j].start;j++)i=j;
  frame(i);showImage(chapters[i],t);
  return true;
 }
 function sync(){if(fromClock())raf=requestAnimationFrame(sync);}
 audio.addEventListener('timeupdate',fromClock);
 audio.addEventListener('playing',()=>{cancelAnimationFrame(raf);started=true;label();renderCaption(chapters[current]);sync();});
 audio.addEventListener('pause',()=>{cancelAnimationFrame(raf);clearWords();label();});
 audio.addEventListener('ended',()=>{finished=true;halt();});
 audio.addEventListener('error',()=>{halt();state.textContent='音声を再生できませんでした。もう一度お試しください。';});
 function start(){
  const token=++run;
  state.textContent='';beforePlay?.();window.KP_COURSE_NARRATION?.stop();window.KP_AUDIO_SESSION?.preparePlayback?.();
  audio.play().catch(()=>{if(token===run){halt();state.textContent='音声を再生できませんでした。もう一度お試しください。';}});
 }
 film.addEventListener('click',e=>{
  const key=e.target.closest('button[data-film]')?.dataset.film;if(!key)return;
  if(key==='ja'){ja=!ja;q('[data-film=ja]').setAttribute('aria-pressed',String(ja));renderCaption(chapters[current]);return;}
  if(key.startsWith('shot')){
   run++;halt();preview=true;
   frame(Number(key.slice(4)));label();return;
  }
  if(key==='repeat'){
   run++;halt();preview=true;label();beforePlay?.();window.KP_COURSE_NARRATION?.stop();window.KP_AUDIO_SESSION?.preparePlayback?.();
   state.textContent='';
   const sample=clip=new Audio(folder+'g4-phone-episode-shot-'+(current+1)+'-301.820.mp3');
   sample.onplaying=()=>{if(sample===clip){label();renderCaption(chapters[current]);}};
   sample.ontimeupdate=()=>{if(sample===clip)showImage(chapters[current],chapters[current].start+sample.currentTime);};
   sample.onended=()=>{if(sample===clip)stopClip();};
   sample.play().catch(()=>{if(sample===clip){stopClip();state.textContent='このコマの音声を再生できませんでした。';}});return;
  }
  if(key==='play'){
   if(!audio.paused){run++;halt();return;}
   stopClip();
   if(finished||preview||audio.ended){finished=false;preview=false;try{audio.currentTime=0;}catch(_){}frame(0);}
   start();
  }
 });
 root.addEventListener('click',e=>{if(e.target.closest('button[data-act]')){run++;halt();}},true);
 window.addEventListener('pagehide',()=>{run++;halt();},{once:true});
 frame(0);
}
window.KP_G4_PHONE_FILM={markup:stageMarkup,mount};
})();
