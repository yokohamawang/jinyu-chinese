/* Grade 4 lesson 5: short turn-based transport challenges. No real timer or course writes. */
(()=>{
'use strict';
const art='./games/exam-support/grade4-first/';
const sounds='./assets/audio/course-lessons/g4-daily-';
const means={
 walk:{text:'走路',py:'zǒu lù',ja:'歩く',face:'👟'},
 bike:{text:'骑自行车',py:'qí zì xíng chē',ja:'自転車',face:'🚲'},
 bus:{text:'坐公共汽车',py:'zuò gōng gòng qì chē',ja:'バス',face:'🚌'}
};
const scenes=[
 {title:'学校へ出発！',help:'家の前にバスが来るよ。乗ると一気に進めます。',limit:3,end:5,stops:[[0,3]],frame:'routine-walk-301.802.webp'},
 {title:'水たまりをこえよう',help:'水たまりはバスで通れます。まずバス停まで行こう。',limit:3,end:5,stops:[[1,4]],water:3,rain:true,frame:'routine-bus-301.802.webp'},
 {title:'忘れたかばんを届けよう',help:'自転車は2マス。かばんの場所にぴったり止まろう。',limit:4,end:6,stops:[[3,5]],water:4,bag:2,bike:true,frame:'routine-window-301.802.webp'},
 {title:'ボーナス：二つのバス停',help:'バス券は1枚。水たまりのない区間では温存しよう。',limit:4,end:6,stops:[[0,2],[3,5]],water:4,bag:2,bike:true,frame:'routine-bike-301.802.webp'}
];
const fresh=s=>({position:0,turns:s.limit,pass:1,bag:false});
const esc=x=>String(x).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const ruby=(text,py)=>window.KP_GRADE4_PINYIN?.rubyHTML(text,py)||esc(text);
const blocked=(s,m,key)=>{
 const here=m.position,end=s.end;
 if(key==='bus'){
  if(!m.pass)return {why:'バス券を使いました'};
  const route=s.stops.find(([from])=>from===here);
  if(!route)return {why:'バス停から乗れます'};
  return {to:route[1]};
 }
 if(key==='bike'&&(s.rain||s.water!=null&&here>=s.water))return {why:'ぬれた道では乗れません'};
 const to=here+(key==='walk'?1:2);
 if(to>end)return {why:'学校を通りすぎます'};
 if(s.water!=null&&here<s.water&&to>=s.water)return {why:'水たまりは通れません'};
 return {to};
};
const tile=(s,i)=>{
 if(i===s.end)return ['🏫','学校'];
 if(i===s.bag)return ['🎒','かばん'];
 if(i===s.water)return ['💧','水たまり'];
 if(s.stops.some(([from])=>i===from))return [i===0?'🏠':'🚏',i===0?'家・バス停':'バス停'];
 if(s.stops.some(([,to])=>i===to))return ['🚏','バス停'];
 return i===0?['🏠','家']:['•','道'];
};
const possible=s=>['walk',...(s.bike?['bike']:[]),'bus'];
const won=(s,m)=>m.position===s.end&&(s.bag==null||m.bag);
const moved=(s,m,key,to)=>({position:to,turns:m.turns-1,pass:m.pass-(key==='bus'?1:0),bag:m.bag||to===s.bag});
function reachable(s,m){
 if(won(s,m))return true;
 if(!m.turns||m.position===s.end)return false;
 return possible(s).some(key=>{
  const {to}=blocked(s,m,key);
  return to!==undefined&&reachable(s,moved(s,m,key,to));
 });
}
function mount(root){
 if(!root)return;
 root.classList.add('cm-game');
 let level=0,m=fresh(scenes[0]),history=[],last=null,status='',sound=null;
 const button=(id,text,attrs='')=>'<button type="button" data-cm="'+id+'" '+attrs+'>'+text+'</button>';
 const stop=()=>{if(sound){sound.pause();sound=null;}};
 const reset=(i=level)=>{stop();level=i;m=fresh(scenes[i]);history=[];last=null;status='';draw();};
 function draw(focus){
  const s=scenes[level],success=won(s,m),done=success||!reachable(s,m);
  const reason=s.bag!=null&&!m.bag&&m.position>s.bag?'かばんを通りすぎたよ。':!m.turns?'学校に着く前に手数がなくなったよ。':
    s.water!=null&&m.position<s.water&&!s.stops.some(([from,to])=>from>=m.position&&to>s.water&&m.pass)?'この先の水たまりを渡れないよ。':'この先は残りの手数では間に合わないよ。';
  const options=possible(s);
  const moves=Object.fromEntries(options.map(k=>[k,blocked(s,m,k)]));
  const view=Array.from({length:s.end+1},(_,i)=>{
   const [face,label]=tile(s,i),isHere=i===m.position;
   const routes=done?[]:options.filter(k=>moves[k].to===i);
   return '<li data-tile="'+i+'" class="'+(isHere?'cm-here ':'')+(i===s.water?'cm-water ':'')+(routes.length?'cm-target':'')+'" aria-label="'+esc(label+(isHere?'、小音がここにいます':''))+'">'+
      '<span class="cm-prop" aria-hidden="true">'+(m.bag&&i===s.bag?'✓':face)+'</span><small>'+(i===s.end?'学校':'')+'</small>'+
      (isHere?'<span class="cm-avatar" aria-hidden="true">🐼'+(last?'<i>'+means[last.via].face+'</i>':'')+'</span>':'')+
      (routes.length?'<span class="cm-targets" aria-hidden="true">'+routes.map(k=>means[k].face).join('')+'</span>':'')+'</li>';
  }).join('');
  const cards=options.map(k=>{
   const q=moves[k],v=means[k],delta=q.to-m.position;
   return button(k,'<span class="cm-vehicle" aria-hidden="true">'+v.face+'</span><span class="cm-zh g4-cn" lang="zh-Hans">'+ruby(v.text,v.py)+'</span>'+
   '<span class="cm-card-detail">'+esc(q.why||('→ '+delta+'マス'))+'</span>',q.why?'disabled':'aria-label="'+v.ja+'で'+delta+'マス進む"');
  }).join('');
  root.dataset.level=String(level+1);root.dataset.position=String(m.position);
  root.innerHTML='<header class="cm-top"><div><small>おまけゲーム ・ '+(level===3?'ボーナス':('ステージ '+(level+1)+' / 3'))+'</small><h2>小音の通学作戦</h2></div>'+
   (done?'':button('reset','やり直す','class="cm-quiet"'))+'</header>'+
   '<div class="cm-goal"><b>'+esc(done?(success?'🎉 学校に着いた！':'もう一度チャレンジ！'):s.title)+'</b>'+
   '<span>'+esc(done?(success?'やったね。小音と教室に入ろう。':reason):(s.bag!=null?'🎒 かばんを取って、学校まで進もう':'🏫 '+s.limit+'手以内で学校まで進もう'))+'</span></div>'+
   '<div class="cm-board'+(success?' cm-arrived':'')+'" style="--tiles:'+(s.end+1)+'"><img src="'+art+(success?'class.webp':s.frame)+'" alt="" aria-hidden="true" width="830" height="465">'+
   '<ol aria-label="家から学校までの道">'+view+'</ol>'+(success?'<span class="cm-stamp" aria-label="ステージクリア">★ クリア！</span>':'')+'</div>'+
   '<div class="cm-counters"><span>残り <b>'+m.turns+'</b>手</span><span>🎟️ バス券 '+m.pass+'枚</span>'+(s.bag!=null?'<span>🎒 '+(m.bag?'持っている':'まだ')+'</span>':(s.rain?'<span>🌧️ 雨</span>':''))+'</div>'+
   (done?'<div class="cm-end">'+(success?button('next',level===2?'ボーナスへ ›':level===3?'最初から遊ぶ':'次のステージ ›','class="cm-primary"'):button('reset','すぐにやり直す','class="cm-primary"'))+
     (history.length?button('undo','一手戻す','class="cm-quiet"'):'')+'</div>':
    '<div class="cm-choice-head"><strong>下のカードをタップして進む</strong>'+((history.length)?button('undo','一手戻す','class="cm-quiet"'):'')+'</div>'+
    '<div class="cm-actions">'+cards+'</div>')+
   (status?'<p class="cm-status" role="status">'+esc(status)+'</p>':'')+
   (!done?'<details class="cm-hint"><summary>ヒント</summary><p>'+esc(s.help)+'</p></details>'+
      (level<2?button('listen',level?'▶ 雨の日の例文を聞く':'▶ 晴れの日の例文を聞く','class="cm-quiet cm-listen"'):''):'');
  if(last){
   const actor=root.querySelector('.cm-avatar'),old=root.querySelector('[data-tile="'+last.from+'"]'),tile=actor?.parentElement;
   if(actor&&old&&tile)actor.style.setProperty('--from-x',(old.getBoundingClientRect().left-tile.getBoundingClientRect().left)+'px');
  }
  if(focus)root.querySelector(focus)?.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-cm]');if(!b||b.disabled)return;
  const k=b.dataset.cm,s=scenes[level];
  if(k==='reset'){reset();return;}
  if(k==='next'){reset((level+1)%scenes.length);root.querySelector('.cm-top').scrollIntoView({block:'start'});return;}
  if(k==='undo'){
   if(history.length){m=history.pop();last=null;status='一手戻しました。';draw('[data-cm="undo"]');}return;
  }
  if(k==='listen'){
   stop();window.KP_AUDIO_SESSION?.preparePlayback?.();
   const a=sound=new Audio(sounds+(level?'routine-b':'routine-a')+'-301.802.mp3');
   a.play().catch(()=>{if(a===sound){status='音声を再生できませんでした。';draw();}});return;
  }
  if(!means[k]||m.turns<1||m.position===s.end||!reachable(s,m))return;
  const q=blocked(s,m,k);if(q.why)return;
  history.push(m);last={from:m.position,via:k};m=moved(s,m,k,q.to);
  status=q.to===s.bag?'🎒 かばんを見つけました！':m.position===s.end?'':(!m.turns?'':means[k].ja+'で'+(q.to-last.from)+'マス進んだ！');
  const done=!reachable(s,m)||won(s,m);
  draw(done?'.cm-primary':'[data-cm="'+k+'"]:enabled');
 });
 window.addEventListener('pagehide',stop,{once:true});draw();
}
window.KP_G4_COMMUTE_GAME={mount};
})();
