/* Optional skill games: navigation and story editing. No learning records. */
(()=>{
'use strict';
const routes=[
 ['銀行までの近道',12,[8,4,5,6],{3:'🏥|医院|病院',6:'🏦|银行|銀行',10:'🏢|公司|会社'},['1:5','6:7','8:9','10:14'],'我在银行上班。先往北走两格，再往东走两格。','北は上、東は右。北に2マス進んでから曲がろう。'],
 ['病院へ届けよう',3,[2,1,5,9],{9:'🏥|医院|病院',12:'🏦|银行|銀行',15:'🏢|公司|会社'},['2:6','4:5','8:9','10:11'],'妹妹在医院工作。先往西走两格，再往南走两格。','西は左、南は下。西に2マス進むのが先。'],
 ['会社までもう一歩',15,[11,10,6,5],{0:'🏥|医院|病院',5:'🏢|公司|会社',8:'🏦|银行|銀行'},['0:4','7:11','9:10','12:13'],'他在公司上班。先往北走一格，再往西走一格，然后再往北、往西各走一格。','北、西、北、西。1マスずつ向きを変えよう。']
];
const H=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const zh=s=>'<span class="g4-cn" lang="zh-Hans">'+(window.KP_GRADE4_PINYIN?.rubyHTML(s)??H(s))+'</span>';
const btn=(a,t,at='')=>'<button type="button" data-game="'+a+'" '+at+'>'+t+'</button>';
const edge=(a,b)=>[Math.min(a,b),Math.max(a,b)].join(':');
const near=(a,b)=>Math.abs(a-b)===4||(Math.floor(a/4)===Math.floor(b/4)&&Math.abs(a-b)===1);
const dir={[-4]:'北',[-1]:'西',1:'東',4:'南'};
function mount(root,lesson){
 if(!root||![2,3].includes(lesson))return;
 if(lesson===3){film(root);return;}

 let round=0,steps,solved,finished=false,hint,message,audio;
 const stop=()=>{if(audio){audio.pause();audio=null;}};
 window.addEventListener('pagehide',stop,{once:true});
 const reset=()=>{stop();steps=[];solved=false;hint=false;message='';};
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
 function draw(focus){
  const title=routes[round][0];
  root.innerHTML='<section class="gn-game '+'gn-map'+'"><header class="gn-title"><div><small>おまけゲーム · 第'+(lesson+1)+'課</small><h2>'+'通勤ルート探し'+'</h2></div><b>'+(round+1)+' / 3</b></header>'+
   (finished?'<div class="gn-complete"><span aria-hidden="true">✦</span><p>三つのミッション、クリア！</p>'+btn('restart','もう一度遊ぶ')+'</div>':
    '<h3>'+title+'</h3>'+renderMap()+'<p class="gn-status" role="status">'+H(message)+'</p>'+(solved?'<div class="gn-pass">'+btn('next',round===2?'クリア画面へ':'次のステージへ')+'</div>':''))+'</section>';
  if(focus)root.querySelector(focus+':not([disabled])')?.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{
   const b=e.target.closest('[data-game]');if(!b||b.disabled||!root.contains(b))return;
   const {game}=b.dataset,n=Number(b.dataset.n);
   let focus='[data-game="'+game+'"]';
   if(game==='listen'){play('game-'+(round+1));return;}
   if(game==='walk'){
    const [,start,path,,closed]=routes[round],at=steps.at(-1)??start;
    if(!near(at,n)||closed.includes(edge(at,n))||steps.includes(n)||n===start||solved)return;
    steps.push(n);message='';focus='.gn-node:enabled';
    if(steps.length===path.length){solved=path.every((v,i)=>steps[i]===v);message=solved?'到着！ 指示どおりに職場に着きました。':'進む順番を見直そう。一歩ずつもどれます。';focus=solved?'[data-game="next"]':'[data-game="undo"]';}
   }else if(game==='undo'){steps.pop();message='一歩もどりました。';focus='.gn-node:enabled';}
   else if(game==='hint')hint=!hint;
   else if(game==='next'&&solved){if(round===2){stop();finished=true;focus='[data-game="restart"]';}else{round++;reset();focus='[data-game="listen"]';}}
   else if(game==='restart'){round=0;finished=false;reset();focus='[data-game="listen"]';}
   else return;
   draw(focus);
 });
 reset();draw();
}
const stills={
 spring:['memory-spring-301.798.webp','桜の校門'],library:['memory-library-301.799.webp','図書室'],album:['memory-album-301.798.webp','古いアルバム'],bank:['work-bank-301.799.webp','銀行'],town:['work-evening-301.798.webp','夕方の町'],class:['class.webp','教室'],morning:['friend-morning-301.782.webp','朝の通学路'],afternoon:['friend-afternoon-301.782.webp','放課後の分かれ道'],shop:['work-bookshop-301.799.webp','本屋']
};
const cases=[
 ['最初の出会いを復元','はじめて出会った場所と、そこで起きたことを復元しよう。',['我们是在学校门口认识的。','后来，我们在图书馆捡起了同一本书。'],'「学校」と「图书馆」は別々の学校ではありません。校門から、同じ本を拾った場所につなげよう。',['library','bank','spring','class'],['spring','library']],
 ['写真の取り違え','どちらも本のある場所。アルバムの持ち主が残したメモから、本物のカットを選ぼう。',['那不是书店，是学校的图书馆。','见面以后，我们一起看了以前的照片。'],'本を売る場所ではなく、学校で本を読む場所。最後は写真が写ったカット。',['shop','album','class','library','town'],['library','album']],
 ['消えた一日の記録','朝の出発から、写真を見返すまでの三カット。途中で予定が変わったことに注意。仮メモに誤りがあれば除外しよう。',['早上，我们一起去学校。','放学以后，我回家，他去图书馆。','后来，我们一起看了以前的照片。'],'二人が別の方向に進むカットが必要。図書館の中や夕方の町は、分かれ道ではありません。',['album','town','library','afternoon','morning','class'],['morning','afternoon','album']]
];
function film(root){
 let n=0, chosen=[], clueIndex=0, hint=false, step='edit', cursor=0, run=0, msg='', timer, seen=0, spliceAt=-1, draftOut=false;
 const counts=c=>c[5].length;
 const asset=id=>'./games/exam-support/grade4-first/'+stills[id][0];
 const shot=(id,active=false)=>'<img src="'+asset(id)+'" alt="'+H(stills[id][1])+'" '+(active?'fetchpriority="high"':'loading="lazy"')+'>';
 const ui=(a,t,extra='')=>btn(a,t,extra);
 const stop=()=>{clearTimeout(timer);run++;};
 function screen(){
   stop();cursor=0;step='show';draw();const ticket=run;
   const beat=()=>{if(ticket!==run||!root.isConnected)return;
    if(cursor+1<chosen.length){cursor++;draw();timer=setTimeout(beat,1650);}
    else{step='done';seen=Math.max(seen,n+1);draw('[data-game="next"]');}};
   timer=setTimeout(beat,1650);
 }
 function draw(focus){
  const c=cases[n],full=chosen.length===counts(c);
  const slots=chosen.map((id,i)=>ui('splice',shot(id)+'<span>'+(i+1)+'　'+H(stills[id][1])+(i===spliceAt?' ✓':'')+'</span>',
    'data-n="'+i+'" aria-pressed="'+(i===spliceAt)+'" aria-label="'+H((i+1)+'番 '+stills[id][1]+'を選ぶ')+'"')).join('');
  const clueTabs=c[2].map((_,i)=>ui('clue','手がかり '+(i+1),'data-n="'+i+'" aria-pressed="'+(clueIndex===i)+'"')).join('');
  const gallery=c[4].map(id=>{
   const index=chosen.indexOf(id);
   return ui('take',shot(id)+'<span class="gn-film-choice-name">'+H(stills[id][1])+'</span>'+
      '<span class="gn-film-choice-action">'+(index>=0?(index+1)+'枚目に選択済み ✓':'＋ この写真を選ぶ')+'</span>',
      'data-id="'+id+'" aria-label="'+H(stills[id][1])+'を選ぶ" aria-pressed="'+(index>=0)+'"');
  }).join('');
  let body='';
  if(step==='edit'){
   const action=full?'写真を確認して、短編を上映しよう。':'手がかりに合う写真を1枚タップ';
   body='<nav class="gn-film-flow" aria-label="遊び方"><span>① 手がかりを読む</span><span'+(full?'':' aria-current="step"')+'>② 写真を選ぶ</span><span'+(full?' aria-current="step"':'')+'>③ 上映する</span></nav>'+
    '<section class="gn-film-brief" aria-label="今の手がかり">'+
    '<div class="gn-film-evidence" aria-label="手がかりを切り替える">'+clueTabs+'</div>'+
    '<p class="gn-film-clue">'+zh(c[2][clueIndex])+'</p></section>'+
    '<div class="gn-film-pick-head"><h4>'+action+'</h4><b>'+chosen.length+' / '+counts(c)+'枚</b></div>'+
    '<div class="gn-film-gallery">'+gallery+'</div>'+
    (chosen.length?'<section class="gn-film-edit" aria-label="選んだ写真"><p class="gn-film-label">選んだ写真 <small>タップで入れ替え・取り消し</small></p><div class="gn-film-tape">'+slots+'</div>'+
    (spliceAt>=0?'<div class="gn-film-splice"><small>別の写真を押すと入れ替え</small>'+ui('remove','選んだ写真を外す')+'</div>':'')+'</section>':'')+
    (n===2&&full?'<aside class="gn-film-draft"><strong>最後にメモを確認</strong><p>下の仮メモは、手がかりと合っていますか？</p><p>'+zh('放学以后，我们一起去了图书馆。')+'</p>'+ui('draft',draftOut?'仮メモを戻す':'このメモを除外','aria-pressed="'+draftOut+'"')+(draftOut?'<b>　除外済み</b>':'')+'</aside>':'')+
    '<div class="gn-controls gn-film-actions">'+(full?ui('check','▶ 合っているか確認して上映','class="gn-film-check"'):'')+ui('hint',hint?'ヒントを閉じる':'ヒントを見る','aria-expanded="'+hint+'"')+'</div>'+
    (hint?'<p class="gn-hint">'+H(c[3])+'</p>':'')+'<p class="gn-status" role="status">'+H(msg)+'</p>';
  }else if(step==='show'||step==='done'){
   body='<div class="gn-film-projector" aria-live="polite"><div class="gn-film-frame">'+shot(chosen[cursor],true)+'</div><p>'+H(stills[chosen[cursor]][1])+' · '+(cursor+1)+' / '+chosen.length+'</p><div class="gn-film-subtitle">'+zh(c[2][cursor])+'</div></div>'+
    (step==='done'?'<p class="gn-film-success" role="status">✦ フィルムを復元しました！</p><div class="gn-controls">'+ui('next',n===2?'完成したフィルムを見る':'次のフィルムへ')+ui('replay','もう一度上映')+'</div>':'<p class="gn-status">上映中…</p>');
  }else{
   body='<p class="gn-film-success">✦ 三本のフィルムを復元しました。</p><div class="gn-film-shelf">'+cases.map((x,i)=>ui('review',shot(x[5][0])+'<span>'+H(x[0])+'</span>','data-n="'+i+'"')).join('')+'</div>'+ui('restart','最初から遊ぶ');
  }
  root.innerHTML='<section class="gn-game gn-film"><header class="gn-title"><div><small>おまけゲーム · 第4課</small><h2>思い出フィルム編集室</h2></div><b aria-label="'+(step==='shelf'?'全3話クリア':'第'+(n+1)+'話・全3話')+'">'+(step==='shelf'?seen:n+1)+' / 3</b></header><h3>'+(step==='shelf'?'復元したフィルム':H(c[0]))+'</h3>'+body+'</section>';
  if(focus)root.querySelector(focus)?.focus({preventScroll:true});
 }
 const reset=()=>{stop();chosen=[];clueIndex=0;hint=false;spliceAt=-1;draftOut=false;msg='';step='edit';draw();};
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-game]');if(!b||b.disabled||!root.contains(b))return;
  const a=b.dataset.game,i=Number(b.dataset.n),id=b.dataset.id,c=cases[n];
  let f='[data-game="'+a+'"]', nextAction=null;
  if(a==='draft'){draftOut=!draftOut;msg=draftOut?'仮メモを除外しました。':'仮メモを戻しました。';}
  else if(a==='splice'){
   if(spliceAt===i)spliceAt=-1;
   else if(spliceAt<0)spliceAt=i;
   else{[chosen[spliceAt],chosen[i]]=[chosen[i],chosen[spliceAt]];spliceAt=-1;msg='カットを入れ替えました。';}
   f+='[data-n="'+i+'"]';
  }else if(a==='take'){
   spliceAt=-1;
   const at=chosen.indexOf(id);
   if(at>=0){chosen.splice(at,1);clueIndex=Math.min(chosen.length,counts(c)-1);msg='写真を外しました。';}
   else if(chosen.length===counts(c)){msg='別の写真に変えるときは、先に選択済みの写真を外そう。';}
   else{
    chosen.push(id);clueIndex=Math.min(chosen.length,counts(c)-1);
    msg=chosen.length===counts(c)?'写真がそろいました。':'次の手がかりに合う写真を選ぼう。';
    nextAction=chosen.length===counts(c)?(n===2&&!draftOut?'[data-game="draft"]':'[data-game="check"]'):'.gn-film-brief';
   }
   f+='[data-id="'+id+'"]';
  }else if(a==='remove'){chosen.splice(spliceAt,1);spliceAt=-1;clueIndex=chosen.length;msg='写真を外しました。';f='[data-game="take"]';}
  else if(a==='clue'){clueIndex=i;f+='[data-n="'+i+'"]';}
  else if(a==='hint')hint=!hint;
  else if(a==='check'){
   if(c[5].every((x,i)=>x===chosen[i])&&n===2&&!draftOut){msg='カットは合っています。仮メモは本当に正しい？ 放課後の手がかりと比べよう。';}
   else if(c[5].every((x,i)=>x===chosen[i])){screen();root.querySelector('.gn-film-projector')?.scrollIntoView({block:'nearest'});return;}
   else msg=chosen.every(x=>c[5].includes(x))?'カットはそろいました。つなぐ順番を見直そう。':'別の場面がまざっています。手がかりと照らし合わせよう。';
  }else if(a==='next'){
   if(n===2||seen===3){step='shelf';draw('[data-game="review"]');}else{n++;reset();}
   root.querySelector('.gn-title')?.scrollIntoView({block:'start'});return;
  }
  else if(a==='review'){n=i;chosen=[...cases[i][5]];screen();return;}
  else if(a==='replay'){screen();return;}
  else if(a==='restart'){n=0;seen=0;reset();return;}
  else return;
  draw(f);
  if(nextAction){
   const aim=root.querySelector(nextAction);
   if(nextAction==='.gn-film-brief'){
    if(aim?.getBoundingClientRect().top<85)aim.scrollIntoView({block:'start'});
   }else if(aim){aim.scrollIntoView({block:'center'});aim.focus({preventScroll:true});}
  }
 });
 window.addEventListener('pagehide',stop,{once:true});draw();
}

window.KP_G4_NEXT_GAME={mount};
})();
