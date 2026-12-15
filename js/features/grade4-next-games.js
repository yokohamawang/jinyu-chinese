/* Optional skill games: navigation and story editing. No learning records. */
(()=>{
'use strict';
const routes=[
 ['銀行までの近道',12,[8,4,5,6],{3:'🏥|医院|病院',6:'🏦|银行|銀行',10:'🏢|公司|会社'},['1:5','6:7','8:9','10:14'],'我在银行上班。先往北走两格，再往东走两格。','北は上、東は右。北に2マス進んでから曲がろう。'],
 ['病院へ届けよう',3,[2,1,5,9],{9:'🏥|医院|病院',12:'🏦|银行|銀行',15:'🏢|公司|会社'},['2:6','4:5','8:9','10:11'],'妹妹在医院工作。先往西走两格，再往南走两格。','西は左、南は下。西に2マス進むのが先。'],
 ['会社までもう一歩',15,[11,10,6,5],{0:'🏥|医院|病院',5:'🏢|公司|会社',8:'🏦|银行|銀行'},['0:4','7:11','9:10','12:13'],'他在公司上班。先往北走一格，再往西走一格，然后再往北、往西各走一格。','北、西、北、西。1マスずつ向きを変えよう。']
];
const decks=[
 ['学校ではじめて会った日','「去年」と「今年」、季節のことばがヒント。',['🌸|我们是去年春天在学校认识的。','📖|去年夏天，我们一起去图书馆。','🏫|今年春天，我们又在学校见面了。']],
 ['町で出会った友だち','中国語の月を読み取って、早い月から。',['🍵|我们是三月在茶馆认识的。','📷|五月，我们一起拍了照片。','🌿|六月，我们去公园玩儿。']],
 ['再会した日のアルバム','朝から夜まで。今度は4枚。',['🚉|早上，我在车站见到了小林。','📚|上午，我们去了图书馆。','🌳|下午，我们一起去公园。','✉️|晚上，我给小林发了消息。']]
];
const H=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const zh=s=>'<span lang="zh-Hans">'+(window.KP_GRADE4_PINYIN?.rubyHTML(s)??H(s))+'</span>';
const btn=(a,t,at='')=>'<button type="button" data-game="'+a+'" '+at+'>'+t+'</button>';
const edge=(a,b)=>[Math.min(a,b),Math.max(a,b)].join(':');
const near=(a,b)=>Math.abs(a-b)===4||(Math.floor(a/4)===Math.floor(b/4)&&Math.abs(a-b)===1);
const dir={[-4]:'北',[-1]:'西',1:'東',4:'南'};
function shuffle(n){const a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}if(a.every((v,i)=>v===i))a.push(a.shift());return a;}
function mount(root,lesson){
 if(!root||![2,3].includes(lesson))return;
 const map=lesson===2;
 let round=0,steps,slots,deck,selected,solved,finished=false,hint,message,audio;
 const stop=()=>{if(audio){audio.pause();audio=null;}};
 window.addEventListener('pagehide',stop,{once:true});
 const reset=()=>{stop();steps=[];slots=map?[]:Array(decks[round][2].length).fill(null);deck=shuffle(slots.length||1);selected=0;solved=false;hint=false;message='';};
 const cellPos=i=>[(i%4)*25+12.5,Math.floor(i/4)*25+12.5];
 const play=name=>{
   stop();window.KP_AUDIO_SESSION?.preparePlayback?.();
   const current=audio=new Audio('./assets/audio/course-lessons/g4-next-'+name+'-301.798.mp3');
   current.play().catch(()=>{if(current===audio&&root.isConnected)root.querySelector('.gn-status').textContent='音声を再生できませんでした。';});
 };
 function renderMap(){
  const [,start,path,places,closed,text,tip]=routes[round],trail=[start,...steps],current=trail.at(-1);
  const roads=[];
  for(let i=0;i<16;i++)for(let j=i+1;j<16;j++)if(near(i,j)&&!closed.includes(edge(i,j))){
    const [x1,y1]=cellPos(i),[x2,y2]=cellPos(j),lit=trail.some((v,k)=>k&&edge(trail[k-1],v)===edge(i,j));
    roads.push('<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="'+(lit?'gn-road gn-walked':'gn-road')+'"/>');
  }
  const nodes=Array.from({length:16},(_,n)=>{
    const p=places[n]?.split('|'),now=n===current,possible=!solved&&steps.length<path.length&&near(current,n)&&!closed.includes(edge(current,n))&&!trail.includes(n);
    const caption=p?p[2]:n===start?'出発点':'交差点 '+(n+1);
    const art=p?'<span aria-hidden="true">'+p[0]+'</span>'+zh(p[1]):now?'🐾':n===start?'🏠':'<i aria-hidden="true"></i>';
    return btn('walk',art,'data-n="'+n+'" aria-label="'+H((possible?dir[n-current]+'へ、':now?'現在地、':'')+caption)+'" '+(now?'aria-current="location" ':'')+'class="gn-node '+(now?'gn-here':'')+'" '+(possible?'':'disabled'));
  }).join('');
  return '<div class="gn-clue">'+zh(text)+btn('listen','▶ ヒントを聞く')+'</div><div class="gn-compass">↑ 北 <small>左：西　右：東　下：南</small></div><div class="gn-board" aria-label="町の地図"><svg viewBox="0 0 100 100" aria-hidden="true">'+roads.join('')+'</svg>'+nodes+'</div><div class="gn-controls">'+btn('undo','一歩もどる',steps.length&&!solved?'':'disabled')+btn('hint',hint?'ヒントを閉じる':'ヒントを見る','aria-expanded="'+hint+'"')+'<b>'+steps.length+' / '+path.length+' 歩</b></div>'+(hint?'<p class="gn-hint">'+tip+'</p>':'');
 }
 function renderTimeline(){
  const [,,cards]=decks[round],parts=cards.map(c=>c.split('|'));
  const strip=slots.map((id,i)=>btn('slot','<small>'+(i+1)+'</small><span aria-hidden="true">'+(id===null?'＋':parts[id][0])+'</span>','data-n="'+i+'" aria-label="'+H((i+1)+'番目、'+(id===null?'空き':parts[id][1]))+'" aria-pressed="'+(!solved&&i===selected)+'" '+(solved?'disabled':''))).join('');
  const placed=slots.map((id,i)=>id===null?'':'<li value="'+(i+1)+'" style="--i:'+i+'"><span aria-hidden="true">'+parts[id][0]+'</span> '+zh(parts[id][1])+'</li>').join('');
  const source=deck.map(id=>'<div class="gn-card">'+btn('place','<span aria-hidden="true">'+parts[id][0]+'</span>'+zh(parts[id][1])+(slots.includes(id)?'<small>配置済</small>':''),'data-n="'+id+'" '+(solved?'disabled':''))+
    btn('listen','▶','data-n="'+id+'" aria-label="'+H(parts[id][1]+'を聞く')+'"')+'</div>').join('');
  return '<p class="gn-guide">カードを古い順に入れよう。枠を選ぶと、置いたカードも移せます。</p><div class="gn-slots" aria-label="時間の順番">'+strip+'</div>'+
    (placed?'<ol class="gn-placed '+(solved?'gn-story-play':'')+'">'+placed+'</ol>':'')+'<div class="gn-deck">'+source+'</div><div class="gn-controls">'+
    btn('clear','枠を空にする',!solved&&slots[selected]!==null?'':'disabled')+btn('check','順番を確かめる',!solved&&slots.every(i=>i!==null)?'':'disabled')+
    btn('hint',hint?'ヒントを閉じる':'ヒントを見る','aria-expanded="'+hint+'"')+'</div>'+(hint?'<p class="gn-hint">'+decks[round][1]+'</p>':'');
 }
 function draw(focus){
  const title=map?routes[round][0]:decks[round][0];
  root.innerHTML='<section class="gn-game '+(map?'gn-map':'gn-timeline')+'"><header class="gn-title"><div><small>おまけゲーム · 第'+(lesson+1)+'課</small><h2>'+(map?'通勤ルート探し':'思い出フィルム編集室')+'</h2></div><b>'+(round+1)+' / 3</b></header>'+
   (finished?'<div class="gn-complete"><span aria-hidden="true">✦</span><p>三つのミッション、クリア！</p>'+btn('restart','もう一度遊ぶ')+'</div>':
    '<h3>'+title+'</h3>'+(map?renderMap():renderTimeline())+'<p class="gn-status" role="status">'+H(message)+'</p>'+(solved?'<div class="gn-pass">'+btn('next',round===2?'クリア画面へ':'次のステージへ')+'</div>':''))+'</section>';
  if(focus)root.querySelector(focus+':not([disabled])')?.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{
   const b=e.target.closest('[data-game]');if(!b||b.disabled||!root.contains(b))return;
   const {game}=b.dataset,n=Number(b.dataset.n);
   let focus='[data-game="'+game+'"]';
   if(game==='listen'){play(map?'game-'+(round+1):'tl-'+(round+1)+'-'+(n+1));return;}
   if(game==='walk'&&map){
    const [,start,path,,closed]=routes[round],at=steps.at(-1)??start;
    if(!near(at,n)||closed.includes(edge(at,n))||steps.includes(n)||n===start||solved)return;
    steps.push(n);message='';focus='.gn-node:enabled';
    if(steps.length===path.length){solved=path.every((v,i)=>steps[i]===v);message=solved?'到着！ 指示どおりに職場に着きました。':'進む順番を見直そう。一歩ずつもどれます。';focus=solved?'[data-game="next"]':'[data-game="undo"]';}
   }else if(game==='undo'&&map){steps.pop();message='一歩もどりました。';focus='.gn-node:enabled';}
   else if(game==='slot'&&!map){selected=n;focus='[data-game="slot"][data-n="'+n+'"]';}
   else if(game==='place'&&!map){const from=slots.indexOf(n);if(from===selected)return;if(from>=0)slots[from]=slots[selected];slots[selected]=n;const free=slots.indexOf(null);if(free>=0)selected=free;message='カードを並べました。';focus=free<0?'[data-game="check"]':'[data-game="slot"][data-n="'+selected+'"]';}
   else if(game==='clear'&&!map){slots[selected]=null;message='選んだ枠を空にしました。';focus='[data-game="slot"][data-n="'+selected+'"]';}
   else if(game==='check'&&!map){solved=slots.every((v,i)=>v===i);message=solved?'正しい順番です。思い出の1ページが完成！':'時を表すことばを、もう一度見てみよう。';if(solved)focus='[data-game="next"]';}
   else if(game==='hint')hint=!hint;
   else if(game==='next'&&solved){if(round===2){stop();finished=true;focus='[data-game="restart"]';}else{round++;reset();focus=map?'[data-game="listen"]':'[data-game="slot"]';}}
   else if(game==='restart'){round=0;finished=false;reset();focus=map?'[data-game="listen"]':'[data-game="slot"]';}
   else return;
   draw(focus);
 });
 reset();draw();
}
window.KP_G4_NEXT_GAME={mount};
})();
