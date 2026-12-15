/* Four Chapter 2 bonus games; their state never writes course completion. */
(()=>{
'use strict';
const html=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const zh=(text,hint)=>'<span lang="zh-Hans" data-g4-reading="'+html(hint||'')+'">'+(window.KP_GRADE4_PINYIN?.rubyHTML(text,hint)||html(text))+'</span>';
const scenes=[
 [['月','☀️','走路'],['火','🌧️','坐公共汽车'],['水','☀️','走路']],
 [['月','🚲','骑自行车'],['火','🌧️','坐公共汽车'],['水','🚲','骑自行车'],['木','☀️','走路']],
 [['月','🌧️','坐公共汽车'],['火','☀️','走路'],['水','🚲','骑自行车'],['木','🌧️','坐公共汽车'],['金','☀️','走路']]
];
const tickets=[['走路','zǒu lù','👟','晴れの日は歩く'],['坐公共汽车','zuò gōng gòng qì chē','🚌','雨の日はバス'],['骑自行车','qí zì xíng chē','🚲','自転車の日は自転車']];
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
const planners=[
 {sentence:'星期六上午我有课。那就改到下午吧。',blocked:[1,1,0,1,0,0,1,1],valid:[2,3],span:1,cols:4},
 {sentence:'星期天上午没空。下午两点以后见面吧。',blocked:[0,1,0,0,1,0,1,0],valid:[7],span:1,cols:4},
 {sentence:'星期六下午两点有课。星期天下午两点开始，一起学习两个小时吧。',blocked:[0,1,1,0,1,0,0,0],valid:[6],span:2,cols:4}
];
const times=['10時','12時','14時','15時'];
function textButton(id,label,attrs=''){return '<button type="button" data-move="'+html(id)+'" '+attrs+'>'+label+'</button>';}
function mount(root,lesson){
 const mode=lesson-4;
 const route=window.KP_G4_NEXT_LESSONS[lesson];
 let level=0,selected=null,filled=[],pos=0,called=false,spent=false,done=false,status='',audio=null;
 const stop=()=>{if(audio){audio.pause();audio=null;}};
 window.addEventListener('pagehide',stop,{once:true});
 const reset=()=>{stop();selected=null;filled=[];pos=0;called=false;spent=false;done=false;status='';draw();};
 function win(msg){done=true;status=msg;}
 function commute(){
  const week=scenes[level];
  const counters=Object.fromEntries(tickets.map(([n])=>[n,week.filter(x=>x[2]===n).length-filled.filter(x=>x===n).length]));
  return '<p>① パスを選ぶ　② 曜日のマスを押して置く</p><div class="gd-ticket">'+tickets.map(([name,py,emoji,tip],i)=>!week.some(x=>x[2]===name)?'':textButton('ticket'+i,'<span aria-hidden="true">'+emoji+'</span>'+zh(name,py)+'<small>'+tip+' ・ 残り '+counters[name]+'</small>','aria-pressed="'+(selected===name)+'"'+(!counters[name]||done?' disabled':''))).join('')+'</div>'+
  '<div class="gd-week">'+week.map(([day,icon],i)=>textButton('day'+i,day+'<span>'+icon+'</span><small>'+(filled[i]?zh(filled[i]):'＋')+'</small>','aria-label="'+day+'曜日 '+(filled[i]?'配置済み':'空き')+'" '+(done?'disabled':''))).join('')+'</div>'+textButton('check','できた','class="gd-primary"'+(done||week.some((x,i)=>!filled[i])?' disabled':''));
 }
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
 function plan(){
  const s=planners[level];
  return '<div class="gd-clue">'+zh(s.sentence)+'</div><p>授業や別の用事のマスは使えません。入れたい時刻を押して'+(s.span>1?'、連続する二コマを選びましょう。':'、約束を動かしましょう。')+'</p>'+
   '<div class="gd-calendar"><span></span>'+times.map(x=>'<span>'+x+'</span>').join('')+[0,1].map(row=>'<b>'+(row?'日':'土')+'</b>'+times.map((x,i)=>{
    const at=row*s.cols+i,busy=s.blocked[at],active=selected!==null&&at>=selected&&at<selected+s.span&&Math.floor(at/s.cols)===Math.floor(selected/s.cols);
    return textButton('slot'+at,busy?'×':active?'◆':'○','aria-label="'+(row?'日曜':'土曜')+x+' '+(busy?'用事あり':'空き')+'" aria-pressed="'+active+'"'+(busy||done?' disabled':''));
   }).join('')).join('')+'</div>'+textButton('book','この予定にする','class="gd-primary"'+(done||selected===null?' disabled':''));
 }
 function draw(focus){
  root.innerHTML='<div class="gd-head"><div><small>おまけゲーム ・ '+(level+1)+' / 3</small><h2>'+html(route.game[0])+'</h2></div>'+textButton('reset','やり直す')+'</div>'+
   '<div class="gd-body">'+[commute,telephone,meal,plan][mode]()+'</div>'+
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
  if(id.startsWith('ticket')){selected=tickets[+id.slice(6)][0];status='置く曜日を選ぼう。';}
  else if(id.startsWith('day')){
   const n=+id.slice(3);if(filled[n]){filled[n]=null;status='パスを戻しました。';}
   else if(selected&&scenes[level].filter(x=>x[2]===selected).length>filled.filter(x=>x===selected).length){filled[n]=selected;status='パスを置きました。';}
   else status='先に残っているパスを選びましょう。';
  }else if(id==='check'){
   if(scenes[level].every((x,i)=>filled[i]===x[2]))win('全部の曜日を無事に通学できた！');
   else status='天気のマークとパスの組み合わせを見直そう。置いたパスを押すと戻せます。';
  }else if(id.startsWith('room')){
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
  }else if(id.startsWith('slot')){
   const at=+id.slice(4),s=planners[level];
   if(s.span>1&&(at%s.cols+s.span>s.cols||s.blocked[at+1]))status='続けて空いている二コマを探そう。';
   else{selected=at;status='選んだ時刻でよければ決定しよう。';}
  }else if(id==='book'){
   if(planners[level].valid.includes(selected))win('約束を変更できた。待ち合わせに行こう！');
   else status='曜日と時刻を、上のひと言でもう一度確かめよう。';
  }
  draw(id);
 });
 draw();
}
window.KP_G4_DAILY_GAME={mount};
})();
