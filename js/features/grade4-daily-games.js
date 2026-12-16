/* Four Chapter 2 bonus games; their state never writes course completion. */
(()=>{
'use strict';
const html=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const zh=(text,hint)=>'<span lang="zh-Hans" data-g4-reading="'+html(hint||'')+'">'+(window.KP_GRADE4_PINYIN?.rubyHTML(text,hint)||html(text))+'</span>';
const rooms=[
 [[0,1,2,3],[0,1,0,2],[0,1,3,4]],
 [[0,0,1,2],[0,1,3,1],[0,1,3,4]],
 [[0,1,3,2],[0,1,0,1],[4,1,3,4]]
];
const roomNames=['玄関','廊下','客間','台所','庭'];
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
 const mode=lesson-5;
 const route=window.KP_G4_NEXT_LESSONS[lesson];
 let level=0,filled=[],pos=0,called=false,spent=false,done=false,status='',audio=null;
 const stop=()=>{if(audio){audio.pause();audio=null;}};
 window.addEventListener('pagehide',stop,{once:true});
 const reset=()=>{stop();filled=[];pos=0;called=false;spent=false;done=false;status='';draw();};
 function win(msg){done=true;status=msg;}
 function telephone(){
  const grid=rooms[level],target=[3,6,10][level];
  return '<p>小音のいるマスから、上下左右の部屋に動けます。まず台所のそばでお母さんを呼び、客間の電話をつなごう。</p><div class="gd-rooms">'+grid.flat().map((room,i)=>textButton('room'+i,'<span aria-hidden="true">'+(pos===i?'🐼':['🚪','↔','☎️','🍳','🌿'][room])+'</span><small>'+roomNames[room]+'</small>','aria-label="'+roomNames[room]+(pos===i?' 小音がいる':'')+'" '+(pos===i?'aria-current="location" ':'')+(done?'disabled':''))).join('')+'</div>'+
  '<div class="gd-actions">'+textButton('call',zh('叫妈妈','jiào mā ma')+' <small>お母さんを呼ぶ</small>',done||!adjacent(pos,target)?'disabled':'')+textButton('connect','☎️ つなぐ','class="gd-primary"'+(done||grid.flat()[pos]!==2||!called?' disabled':''))+'</div>';
 }
 function meal(){
  const s=mealStages[level];
  return '<div class="gd-clue">'+zh(s.text)+(s.audio?textButton('audio','▶ 聞く'):'')+'</div>'+
   '<p>'+s.hint+' 食べ物を押してトレーにのせよう。</p><div class="gd-food">'+s.menu.map(x=>textButton('food:'+x,'<span aria-hidden="true">'+food[x][1]+'</span>'+zh(food[x][0]),filled.includes(x)||done?'disabled':'')).join('')+'</div><div class="gd-tray" aria-label="トレー">'+
   Array.from({length:s.order.length},(_,i)=>filled[i]?textButton('remove:'+i,food[filled[i]][1]+zh(food[filled[i]][0]),done?'disabled':'aria-label="'+food[filled[i]][0]+'をトレーから外す"'):'<span aria-label="空き">＋</span>').join('')+' </div>'+textButton('serve','出す','class="gd-primary"'+(done||filled.length!==s.order.length?' disabled':''));
 }
 function draw(focus){
  root.innerHTML='<div class="gd-head"><div><small>おまけゲーム ・ '+(level+1)+' / 3</small><h2>'+html(route.game[0])+'</h2></div>'+textButton('reset','やり直す')+'</div>'+
   '<div class="gd-body">'+[telephone,meal][mode]()+'</div>'+
   '<p class="gd-status'+(done?' gd-done':'')+'" role="status">'+html(status)+'</p>'+
   (done?(level===2?'<p class="gd-finale">全ステージクリア！ ✦</p>':textButton('next','次のステージ　›','class="gd-primary"')):'');
  if(focus)root.querySelector('button[data-move="'+CSS.escape(focus)+'"]:not(:disabled)')?.focus({preventScroll:true});
 }
 function adjacent(a,b){return Math.abs(a%4-b%4)+Math.abs(Math.floor(a/4)-Math.floor(b/4))===1;}
 root.classList.add('gd-game');
 root.addEventListener('click',e=>{
  const key=e.target.closest('[data-move]');if(!key||key.disabled)return;
  const id=key.dataset.move;if(id==='reset'){reset();return;}if(id==='next'){level++;reset();return;}if(done)return;
  if(id==='audio'){stop();audio=new Audio('./assets/audio/course-lessons/'+route.clip(mealStages[level].audio));audio.play().catch(()=>{status='音声を再生できませんでした。';draw(id);});return;}
  if(id.startsWith('room')){
   const n=+id.slice(4),room=rooms[level].flat()[n];if(!adjacent(n,pos)){status='隣の部屋に一歩ずつ移動しよう。';}
   else if(room===3){status='火を使っている台所には入らず、隣から声をかけよう。';}
   else{pos=n;status=called?'お母さんが来るよ。客間の電話へ。':'「妈妈正在做饭。」台所のそばへ行こう。';}
  }else if(id==='call'){called=true;status='「你等一下，我去叫她。」お母さんに声が届いた！';}
  else if(id==='connect'&&called)win('電話がつながった！');
  else if(id.startsWith('food:')){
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

