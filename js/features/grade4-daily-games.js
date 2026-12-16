/* Four Chapter 2 bonus games; their state never writes course completion. */
(()=>{
'use strict';
const html=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const zh=(text,hint)=>'<span lang="zh-Hans" data-g4-reading="'+html(hint||'')+'">'+(window.KP_GRADE4_PINYIN?.rubyHTML(text,hint)||html(text))+'</span>';
const mealStages=[
 {text:'我还没吃，想先喝点儿水。',order:['water'],menu:['rice','water','tea'],hint:'まだ食べていない。今、先にほしいものは？',audio:'meal-b'},
 {text:'我想先喝水，再吃米饭。',order:['water','rice'],menu:['tea','rice','water','apple'],hint:'「先…再…」の順にトレーへ。'},
 {text:'我已经喝水了。想吃米饭和苹果。',order:['rice','apple'],menu:['tea','rice','water','apple','bun'],hint:'もう済んだことはのせない。残りはどれ？'}
];
const food={rice:['米饭','🍚'],water:['水','🥛'],tea:['茶','🍵'],apple:['苹果','🍎'],bun:['包子','🥟']};
function textButton(id,label,attrs=''){return '<button type="button" data-move="'+html(id)+'" '+attrs+'>'+label+'</button>';}
function mount(root,lesson){
 if(lesson===4){window.KP_G4_COMMUTE_GAME.mount(root);return;}
 if(lesson===7){window.KP_G4_MEETING_GAME.mount(root,window.KP_G4_NEXT_LESSONS[lesson]);return;}
 if(lesson===5){window.KP_G4_PHONE_GAME.mount(root);return;}
 if(lesson!==6)return;
 const route=window.KP_G4_NEXT_LESSONS[lesson];
 let level=0,filled=[],done=false,status='',audio=null;
 const stop=()=>{if(audio){audio.pause();audio=null;}};
 window.addEventListener('pagehide',stop,{once:true});
 const reset=()=>{stop();filled=[];done=false;status='';draw();};
 function win(msg){done=true;status=msg;}
 function meal(){
  const s=mealStages[level];
  return '<div class="gd-clue">'+zh(s.text)+(s.audio?textButton('audio','▶ 聞く'):'')+'</div>'+
   '<p>'+s.hint+' 食べ物を押してトレーにのせよう。</p><div class="gd-food">'+s.menu.map(x=>textButton('food:'+x,'<span aria-hidden="true">'+food[x][1]+'</span>'+zh(food[x][0]),filled.includes(x)||done?'disabled':'')).join('')+'</div><div class="gd-tray" aria-label="トレー">'+
   Array.from({length:s.order.length},(_,i)=>filled[i]?textButton('remove:'+i,food[filled[i]][1]+zh(food[filled[i]][0]),done?'disabled':'aria-label="'+food[filled[i]][0]+'をトレーから外す"'):'<span aria-label="空き">＋</span>').join('')+' </div>'+textButton('serve','出す','class="gd-primary"'+(done||filled.length!==s.order.length?' disabled':''));
 }
 function draw(focus){
  root.innerHTML='<div class="gd-head"><div><small>おまけゲーム ・ '+(level+1)+' / 3</small><h2>'+html(route.game[0])+'</h2></div>'+textButton('reset','やり直す')+'</div>'+
   '<div class="gd-body">'+meal()+'</div>'+
   '<p class="gd-status'+(done?' gd-done':'')+'" role="status">'+html(status)+'</p>'+
   (done?(level===2?'<p class="gd-finale">全ステージクリア！ ✦</p>':textButton('next','次のステージ　›','class="gd-primary"')):'');
  if(focus)root.querySelector('button[data-move="'+CSS.escape(focus)+'"]:not(:disabled)')?.focus({preventScroll:true});
 }
 root.classList.add('gd-game');
 root.addEventListener('click',e=>{
  const key=e.target.closest('[data-move]');if(!key||key.disabled)return;
  const id=key.dataset.move;if(id==='reset'){reset();return;}if(id==='next'){level++;reset();return;}if(done)return;
  if(id==='audio'){stop();audio=new Audio('./assets/audio/course-lessons/'+route.clip(mealStages[level].audio));audio.play().catch(()=>{status='音声を再生できませんでした。';draw(id);});return;}
  if(id.startsWith('food:')){
   if(filled.length<mealStages[level].order.length)filled.push(id.slice(5));
   else status='トレーがいっぱいです。のせた品を押すと戻せます。';
  }else if(id.startsWith('remove:')){filled.splice(+id.slice(7),1);status='品物を戻しました。';}
  else if(id==='serve'){
   const wanted=mealStages[level].order;
   if(filled.every((x,i)=>x===wanted[i]))win('ぴったりのトレー。いただきます！');
   else status='もう一度注文を見て、品物と順番を確かめよう。';
  }
  draw(id);
 });
 draw();
}
window.KP_G4_DAILY_GAME={mount};
})();
