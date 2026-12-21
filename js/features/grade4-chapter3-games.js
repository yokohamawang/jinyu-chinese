/* Grade 4 / Chapter 3. Story games use course recordings and never save study progress. */
(() => {
'use strict';
const ASSET='./games/exam-support/grade4-first/';
const title={
 8:['小林の旅アルバム','会話を手がかりに、写真をアルバムのページへ。'],
 9:['宿題の提出係','ノートを預かって、残っている問題を片づけよう。'],
 10:['プールのレース','実況を聞いて、二人の泳ぎをレースで再現しよう。'],
 11:['小音の録音スタジオ','回数と時間を聞き分け、再生ログを再現しよう。']
};
const scripts={
 8:[['你','去过','北京','吗？'],['我','没去过','北京，','但是','去过','上海。']],
 9:[['你的','作业','写完了','吗？'],['还没','写完，','还有','两道题。']],
 10:[['妹妹','喜欢','游泳。'],['她','游得','比','我','快。']],
 11:[['这段','录音','我','听了','三遍。'],['一共','听了','十五分钟。']]
};
const directions=[
 '会話を聞こう。写真を選び、次に入れたいページを押そう。',
 '返事を聞いて、残った問題の数だけ付せんを貼ろう。',
 '会話を聞こう。速いほうのレーンにブーストを置いて、レースを始めよう。',
 '会話を聞こう。再生ボタンで、回数と合計時間を再現しよう。'
];
const endings=[
 ['アルバムができた！','「去过」は行ったことがある。「没去过」はまだ行ったことがない。'],
 ['宿題を提出できた！','「还没写完」はまだ書き終えていない。「写完了」は書き終えた。'],
 ['レースを再現できた！','「她游得比我快」は、妹のほうが話し手より速く泳ぐこと。'],
 ['再生ログができた！','「三遍」は通して聞いた回数。「十五分钟」は聞いた時間。']
];
const scenes=[
 ['図書室で話す小音と小林','二人が写真をのぞき込む旅のアルバム'],
 ['宿題のノートを机で開く小音','宿題ノートを確かめる小音'],
 ['プールで泳ぎを見る二人','プールを泳ぐ妹と小音'],
 ['録音を聞く小音と小林','録音の再生を確かめる小音']
];
const places={bj:'北京',sh:'上海'}, tabs={seen:'行ったことがある',unseen:'まだ行ったことがない'};
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const zh=words=>'<span class="gc3-zh" lang="zh-Hans">'+words.map(w=>'<span class="gc3-word">'+(window.KP_GRADE4_PINYIN?.rubyHTML(w)||escape(w))+'</span>').join('')+'</span>';
function btn(action,label,kind='',more=''){
 return '<button type="button" class="gc3-btn '+kind+'" data-gc3="'+action+'" '+more+'>'+label+'</button>';
}
const landmark=place=>place==='bj'
 ? '<svg viewBox="0 0 144 70" aria-hidden="true"><path d="M0 53 31 30l25 9 24-27 32 22 32-14v50H0Z" fill="#a2b78c"/><path d="m0 62 33-11 14-20 25 11 20-16 22 6 30-17" fill="none" stroke="#eedab2" stroke-width="9"/><path d="M37 29h14v14H37m49-29h14v13H86m40-17h13v13h-13" fill="#b77c4d"/></svg>'
 : '<svg viewBox="0 0 144 70" aria-hidden="true"><path d="M0 57h144v13H0Z" fill="#80b5b7"/><path d="M14 57V42h19v15m68 0V28h10v29m3 0V34h13v23M45 57V31h11v26" fill="#61939c"/><path d="M75 10v47m-8 0 8-20 8 20" stroke="#667f91" stroke-width="4"/><circle cx="75" cy="38" r="8" fill="#dd9277"/><circle cx="75" cy="23" r="5" fill="#dd9277"/></svg>';
function initial(){
 return {pick:'', slots:{seen:'',unseen:''}, phase:0, flags:0, fixed:0, lane:'', race:false, result:'', log:[], busy:false, step:'', done:false, note:''};
}
function mount(root,i,route){
 const no=i-8, config=title[i];if(!config||!root||!route)return;
 root.classList.add('gc3','gc3-theme-'+no);
 let s=initial(), audio, timer, life=0;
 function stop(){if(audio){audio.pause();audio=null;}}
 function clear(){stop();clearTimeout(timer);life++;}
 function play(n){
   const f=route.clip(n);if(!f)return;
   stop();
   const a=new Audio('./assets/audio/course-lessons/'+f);
   audio=a;
   a.play().catch(()=>{if(audio===a&&root.isConnected)root.querySelector('.gc3-note').textContent='音声を再生できませんでした。もう一度お試しください。';});
 }
 function win(){s.done=true;s.note='';}
 function album(){
   const cards=Object.keys(places).map(k=>btn('card-'+k,'<span class="gc3-city-pic gc3-city-'+k+'">'+landmark(k)+'</span>'+zh([places[k]]),'gc3-card','aria-pressed="'+(k===s.pick)+'"')).join('');
   const slots=Object.entries(tabs).map(([k,l])=>btn('tab-'+k,'<strong>'+l+'</strong><span>'+(s.slots[k]?zh([places[s.slots[k]]]):'＋')+'</span>','gc3-slot')).join('');
   return '<div class="gc3-grid">'+cards+'</div><div class="gc3-grid">'+slots+'</div>'+btn('check','アルバムを閉じる','gc3-primary',s.slots.seen&&s.slots.unseen?'':'disabled');
 }
 function notebook(){
   if(s.phase===0)return '<div class="gc3-paper"><strong>残っている問題</strong><span class="gc3-flag-track" aria-hidden="true">'+Array.from({length:s.flags},()=>'<i></i>').join('')+'</span><output>'+s.flags+' 問</output></div><div class="gc3-grid">'+btn('less','− 付せんを外す','',s.flags?'':'disabled')+btn('more','＋ 付せんを貼る','',s.flags<6?'':'disabled')+'</div>'+btn('check','残りを確認する','gc3-primary',s.flags?'':'disabled');
   return '<div class="gc3-paper"><strong>残ったところを仕上げよう</strong><div class="gc3-grid">'+[0,1].map(n=>btn('fix-'+n,'問題 '+(n+1)+(s.fixed&(1<<n)?' ✓':' · 取りかかる'),'',s.fixed&(1<<n)?'disabled':'')).join('')+'</div><output>'+((s.fixed&1?1:0)+(s.fixed&2?1:0))+' / 2 問 完了</output></div>'+btn('submit','提出トレーへ','gc3-primary',s.fixed===3?'':'disabled');
 }
 function pool(){
   return '<div class="gc3-pool">'+[['me','小音（我）'],['sister','妹（她）']].map(([k,l])=>'<div class="gc3-lane"><div>'+btn('lane-'+k,l+(s.lane===k?' ⚡':''),'gc3-lane-pick','aria-pressed="'+(s.lane===k)+'" '+(s.race?'disabled':''))+'<span class="gc3-track"><span class="gc3-swimmer '+(s.lane===k?'gc3-fast':'')+(s.result?' gc3-finish':'')+(s.race?' gc3-racing':'')+'" aria-hidden="true">🏊</span></span></div></div>').join('')+'</div>'+
   btn('race','レースを始める','gc3-primary',s.lane&&!s.race?'':'disabled');
 }
 function tape(){
   const times=s.log.filter(x=>x===5).length, mins=s.log.reduce((a,b)=>a+b,0);
   return '<div class="gc3-tape'+(s.busy?' gc3-tracking':'')+'"><div class="gc3-grid"><div><strong>通して聞いた回数</strong><output>'+times+' 回</output></div><div><strong>合計時間</strong><output>'+mins+' 分</output></div></div><div class="gc3-meter"><span></span></div><div class="gc3-reels" aria-hidden="true">'+s.log.map(n=>'<i class="'+(n===5?'':'partial')+'">'+n+'</i>').join('')+'</div></div>'+
   '<div class="gc3-grid">'+btn('full','▶ 最後まで・5分','',s.busy||s.log.length>=6?'disabled':'')+btn('partial','▷ 途中まで・2分','',s.busy||s.log.length>=6?'disabled':'')+'</div>'+btn('undo','一つ戻す','',s.log.length&&!s.busy?'':'disabled')+btn('check','ログを確認する','gc3-primary',s.log.length&&!s.busy?'':'disabled');
 }
 function render(focus=''){
   const alt=s.done||no===1&&s.phase===1;
   const art=ASSET+'chapter3-'+(i+1)+(alt?'-detail':'')+'-301.824.webp';
   const panel=[album,notebook,pool,tape][no];
   root.innerHTML='<div class="gc3-head"><small>おまけゲーム ・ 第'+(i+1)+'課</small>'+btn('reset','最初から','gc3-reset')+'</div>'+
    '<h2>'+config[0]+'</h2><figure class="gc3-scene'+(s.done?' gc3-celebrate':'')+'"><img alt="'+scenes[no][alt?1:0]+'" src="'+art+'" width="840" height="420"><figcaption>'+(!alt?'場面 1 / 2':'場面 2 / 2')+'</figcaption></figure>'+
    '<div class="gc3-script"><div class="gc3-clue-head"><strong>会話</strong>'+btn('listen','▶ 会話を聞く','gc3-listen')+'</div>'+scripts[i].map(words=>'<div>'+zh(words)+'</div>').join('')+'</div>'+
    (s.done?'<section class="gc3-success" tabindex="-1"><h3>✦ '+endings[no][0]+'</h3><p>'+endings[no][1]+'</p>'+btn('reset','もう一度遊ぶ','gc3-primary')+'</section>'
    :'<p class="gc3-directions">'+(no===1&&s.phase===1?'付せんの問題を二つ仕上げてから、提出しよう。':directions[no])+'</p><div class="gc3-actions">'+panel()+'</div>')+
    '<p class="gc3-note" role="status">'+s.note+'</p>';
   if(!focus)return;
   const target=s.done?root.querySelector('.gc3-success'):root.querySelector('[data-gc3="'+focus+'"]:not(:disabled)');
   target?.focus({preventScroll:true});
 }
 function hear(){
   play('first');
   const first=audio;if(first)first.addEventListener('ended',()=>{if(audio===first&&root.isConnected)play('second');},{once:true});
 }
 root.addEventListener('click',e=>{
   const a=e.target.closest('[data-gc3]')?.dataset.gc3;
   if(!a)return;
   if(a==='listen'){hear();return;}
   if(a==='reset'){clear();s=initial();render('reset');return;}
   if(s.done||s.busy||s.race)return;
   s.note='';
   if(no===0){
     if(a.startsWith('card-')){const k=a.slice(5);s.pick=s.pick===k?'':k;}
     if(a.startsWith('tab-')){
       const k=a.slice(4);
       if(s.pick){for(const k2 of Object.keys(s.slots))if(s.slots[k2]===s.pick)s.slots[k2]='';s.slots[k]=s.pick;s.pick='';}
       else if(s.slots[k])s.slots[k]='';
       else s.note='先に北京か上海の写真を選ぼう。';
     }
     if(a==='check'){
       if(s.slots.seen==='sh'&&s.slots.unseen==='bj')win();
       else s.note='「没去过」の後ろの町はどちら？ 会話をもう一度聞いてみよう。';
     }
   }else if(no===1){
     if(a==='more')s.flags++;
     if(a==='less')s.flags--;
     if(a==='check'){
       if(s.flags===2){s.phase=1;render('fix-0');return;}
       s.note='「还有」の後ろを聞こう。「道」は問題を数えるときに使うよ。';
     }
     if(a==='fix-0')s.fixed|=1;
     if(a==='fix-1')s.fixed|=2;
     if(a==='submit'&&s.fixed===3)win();
   }else if(no===2){
     if(a.startsWith('lane-')){s.lane=a.slice(5);s.result='';}
     if(a==='race'&&s.lane){
       s.race=true;s.result='';render();const ticket=life;
       timer=setTimeout(()=>{
         if(ticket!==life||!root.isConnected)return;
         s.race=false;s.result=s.lane;
         if(s.lane==='sister')win();else s.note='今は小音が先に到着したよ。「她」はどちら？ ブーストを移してみよう。';
         render(s.done?'race':'lane-sister');
       },window.matchMedia('(prefers-reduced-motion: reduce)').matches?120:1450);return;
     }
   }else{
     if(a==='undo')s.log.pop();
     if(a==='full'||a==='partial'){
       s.busy=true;render();const ticket=life;
       timer=setTimeout(()=>{
         if(ticket!==life||!root.isConnected)return;
         s.busy=false;s.log.push(a==='full'?5:2);render(a);
       },420);return;
     }
     if(a==='check'){
       if(s.log.length===3&&s.log.every(n=>n===5))win();
       else s.note='途中までの再生は「遍」に入らないけれど、時間には入るよ。';
     }
   }
   render(a);
 });
 window.addEventListener('pagehide',clear,{once:true});
 render();
}
window.KP_G4_CH3_GAMES={mount,title};
})();
