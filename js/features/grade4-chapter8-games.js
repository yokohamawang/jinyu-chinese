/* Four story missions. Independent from study, graded exercises and progress. */
(()=>{
'use strict';
const title={
 28:['工作室の引き渡し','仕事の状況を聞き分けて、二枚の作業票を正しく届けよう。'],
 29:['自習室の見取り図','中国語のメモをもとに、部屋の様子を再現しよう。'],
 30:['味見パスポート','今までの経験を聞いて、家族の食卓をお手伝い。'],
 31:['もうすぐ駅に着く','車内で降りる準備をし、駅に着いたら降りよう。']
};
const lines=[
 [['我','完成','了','今天','的','工作。'],['她','还没','完成','作业。']],
 [['门','开着。'],['桌上','放着','一本','书。']],
 [['我','尝过','这种','菜。'],['妹妹','没','尝过。']],
 [['火车','快要','到','了。'],['我们','准备','下车','吧。']]
];
const how=[
 '会話を聞く → 作業票を選ぶ → 渡す先を選ぶ。二枚の票を仕分けよう。',
 '二つの文を聞いて、扉の状態、本の場所と数を再現しよう。',
 '同じ料理について二人が話しているよ。食べた経験のある人にスタンプを押そう。',
 '列車はまだ走っているよ。会話を聞いて、着く前に行動しよう。'
];
const finish=[
 ['二枚の票を届けた！','「完成了」は終わったこと。「还没完成」はまだ終わっていないこと。'],
 ['部屋の様子を再現できた！','「开着」「放着」は、その状態が続いていること。'],
 ['味見のお手伝いができた！','「尝过」は味わった経験があること。「没尝过」はまだ経験がないこと。'],
 ['無事に下車できた！','「快要到了」はもうすぐ着くこと。「准备下车」は降りる準備をすること。']
];
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const authoredReadings={'了':'le','了。':'le 。','的':'de','妹妹':'mèi mei','开着。':'kāi zhe 。','开着':'kāi zhe','关着':'guān zhe','放着':'fàng zhe','一本':'yì běn','两本':'liǎng běn','还没':'hái méi','吧。':'ba 。'};
const zh=parts=>{
 const word=x=>'<span class="gc3-word">'+(window.KP_GRADE4_PINYIN?.rubyHTML(x,authoredReadings[x])||esc(x))+'</span>';
 const out=[];
 for(let i=0;i<parts.length;i++){
   if(i+1<parts.length&&/^(了|吧)[。？！]?$/.test(parts[i+1])){out.push('<span class="cg8-word-group">'+word(parts[i])+word(parts[i+1])+'</span>');i++;}
   else out.push(word(parts[i]));
 }
 return '<span class="gc3-zh" lang="zh-Hans">'+out.join('')+'</span>';
};
const btn=(key,label,k='',attrs='')=>'<button type="button" data-cg8="'+key+'" class="gc3-btn '+k+'" '+attrs+'>'+label+'</button>';
const pressed=v=>'aria-pressed="'+!!v+'"';
const group=(...items)=>'<div class="gc3-grid">'+items.join('')+'</div>';
const primary=(key,label,ok=true)=>btn(key,label,'gc3-primary',ok?'':'disabled');
const paper=(body,k='')=>'<div class="gc3-paper '+k+'">'+body+'</div>';
function mount(root,lesson,route){
 if(!root||!route||!title[lesson])return;
 const n=lesson-28,init=()=>({phase:0,done:false,note:'',selected:'',jobs:{me:'',her:''},door:'',place:'',count:0,stamp:'',prepared:false,review:1});
 let s=init(),clip,serial=0;
 root.classList.add('gc3','cg8');
 function clearWords(){root.querySelectorAll('.cg8-reading').forEach(x=>x.classList.remove('cg8-reading'));}
 function stop(){serial++;if(clip){clip.pause();clip=null;}clearWords();}
 function play(i){
   stop();const file=route.clip(i===0?'first':'second'),ticket=serial;
   if(!file)return;const a=new Audio('./assets/audio/course-lessons/'+file);clip=a;
   const cues=window.KP_G4_EXTRA_WORD_CUES?.[file]||[];
   const sync=()=>{if(ticket!==serial)return;const words=root.querySelectorAll('[data-cg8-line="'+i+'"] .gc3-word');words.forEach((w,j)=>w.classList.toggle('cg8-reading',!!cues[j]&&a.currentTime>=cues[j][1]&&a.currentTime<cues[j][2]));};
   a.addEventListener('timeupdate',sync);a.addEventListener('ended',()=>{if(ticket===serial)clearWords();});
   a.play().catch(()=>{if(ticket===serial&&root.isConnected)root.querySelector('.gc3-note').textContent='音声を再生できませんでした。もう一度お試しください。';});
 }
 const win=()=>{s.done=true;s.note='';};
 function work(){
   const slip=(id,label)=>btn(id,'<span class="cg8-slip-icon">▤</span><b>'+label+'</b><small>'+(s.jobs[id]==='submit'?'提出箱へ':s.jobs[id]==='bench'?'作業台へ':'行き先：未定')+'</small>','cg8-slip',pressed(s.selected===id));
   const zone=(id,label)=>btn(id,'<span class="cg8-zone-icon">'+(id==='submit'?'📥':'🛠')+'</span><b>'+label+'</b><small>'+Object.values(s.jobs).filter(x=>x===id).length+'枚</small>','cg8-zone',s.selected?'':'disabled');
   return paper('<strong>① 作業票を選ぶ</strong>'+group(slip('me','小音（我）'),slip('her','友だち（她）'))+'<strong>② 行き先をタップ</strong>'+group(zone('submit','提出箱'),zone('bench','作業台に戻す'))+primary('check-work','仕分けを確かめる',!!s.jobs.me&&!!s.jobs.her),'cg8-work');
 }
 function room(){
   const count=s.count,door=s.door,place=s.place;
   return paper('<div class="cg8-plan" aria-label="自習室の見取り図"><div class="cg8-door '+(door==='open'?'cg8-open':'')+'"><i></i><span>入口</span></div><div class="cg8-table">机'+(place==='table'?'<span>'+('📘'.repeat(count))+'</span>':'')+'</div><div class="cg8-floor">床'+(place==='floor'?'<span>'+('📘'.repeat(count))+'</span>':'')+'</div></div>'+
     '<div class="cg8-room-picks"><strong>扉</strong>'+group(btn('open',zh(['开着']),'',pressed(door==='open')),btn('closed',zh(['关着']),'',pressed(door==='closed')))+
     '<strong>場所</strong>'+group(btn('table',zh(['桌上']),'',pressed(place==='table')),btn('floor',zh(['地上']),'',pressed(place==='floor')))+
     '<strong>本の数</strong>'+group(btn('one',zh(['一本']),'',pressed(count===1)),btn('two',zh(['两本']),'',pressed(count===2)))+'</div>'+
     primary('check-room','見取り図を完成',!!door&&!!place&&!!count),'cg8-room');
 }
 function taste(){
   const person=(id,label)=>btn(id,'<span class="cg8-pass-tag">TASTE PASS</span><b>'+label+'</b><small>'+(s.stamp===id?'✓ 経験あり':'スタンプ欄')+'</small>','cg8-pass',pressed(s.stamp===id));
   return paper('<div class="cg8-dish"><span aria-hidden="true">🍲</span>'+zh(['这种','菜'])+'</div>'+
     (!s.phase?'<strong>食べたことがある人にスタンプ</strong>'+group(person('me','小音（我）'),person('sister','妹（妹妹）')):
       '<strong>次は、初めて食べる人に料理を届けよう</strong>'+group(btn('serve-me','小音（我）'),btn('serve-sister','妹（妹妹）'))),'cg8-taste');
 }
 function train(){
   const labels=['走行中','準備OK','到着'];
   return paper('<div class="cg8-rail">'+labels.map((x,i)=>'<span class="'+(s.phase===i?'cg8-now':'')+'">'+(i===s.phase?'🚆 ':i<s.phase?'✓ ':'')+x+'</span>').join('')+'</div>'+
    (s.phase===0?'<strong>もうすぐ着く。今は何をする？</strong>'+group(btn('prepare',zh(['准备','下车'])),btn('exit-early',zh(['下车'])))+'<small>走行中は、降りることはできません。</small>':
     s.phase===1?'<div class="cg8-bags">🎒 準備できた</div>'+primary('arrive','列車が駅に着くまで進める'):
     '<div class="cg8-arrival">駅に到着！</div>'+primary('exit',zh(['下车']).replace('gc3-zh','gc3-zh cg8-exit-zh'))),'cg8-train');
 }
 const panels=[work,room,taste,train];
 function render(focus=''){
   // The room and work images reveal the result, so they wait until the state has been completed.
   const showArt=s.done||(n===2&&s.phase===1)||(n===3&&s.phase<2);
   const alt=(s.done?s.review===1:(n===2&&s.phase===1)||(n===3&&s.phase===1));
   const frame=showArt&&(window.KP_G4_DAILY_ART?.[route.hero+(alt?'-detail':'')]||window.KP_G4_DAILY_ART?.[route.hero]);
   root.innerHTML='<div class="gc3-head"><small>おまけゲーム ・ 第'+(lesson+1)+'課</small>'+btn('reset','最初から','gc3-reset')+'</div><h2>'+esc(title[lesson][0])+'</h2>'+
     '<div class="cg8-story">'+(frame?'<figure class="gc3-scene"><img src="./games/exam-support/grade4-first/'+esc(frame.file)+'" alt="'+esc(frame.alt)+'" width="840" height="420"><figcaption>'+('場面 '+(alt?2:1)+' / 2')+'</figcaption></figure>':'')+(s.done?'<div class="cg8-review">'+group(btn('review-0','場面 1','',pressed(s.review===0)),btn('review-1','場面 2','',pressed(s.review===1)))+'</div>':'')+
     '<div class="cg8-dialogue">'+lines[n].map((parts,i)=>'<div class="cg8-line" data-cg8-line="'+i+'">'+zh(parts)+btn('listen-'+i,'▶','gc3-listen','aria-label="'+(i+1)+'文目を聞く"')+'</div>').join('')+'</div></div>'+
     (s.done?'<section class="gc3-success" tabindex="-1"><h3>✦ '+finish[n][0]+'</h3><p>'+finish[n][1]+'</p>'+primary('reset','もう一度遊ぶ')+'</section>':'<p class="gc3-directions">'+how[n]+'</p><div class="gc3-actions">'+panels[n]()+'</div>')+'<p class="gc3-note" role="status">'+esc(s.note)+'</p>';
   if(focus)(s.done?root.querySelector('.gc3-success'):root.querySelector('[data-cg8="'+focus+'"]:not(:disabled)'))?.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{
   const key=e.target.closest('[data-cg8]')?.dataset.cg8;if(!key)return;
   if(key==='listen-0'||key==='listen-1'){play(Number(key.slice(-1)));return;}
   if(key==='reset'){stop();s=init();render(key);return;}
   if(s.done){if(key==='review-0'||key==='review-1'){s.review=Number(key.slice(-1));stop();render(key);}return;}s.note='';let focus=key;
   if(n===0){
     if(key==='me'||key==='her')s.selected=key;
     if((key==='submit'||key==='bench')&&s.selected){s.jobs[s.selected]=key;s.selected='';}
     if(key==='check-work'&&s.jobs.me&&s.jobs.her){
       if(s.jobs.me==='submit'&&s.jobs.her==='bench')win();
       else s.note='「完成了」と「还没完成」を聞き比べよう。作業票は何度でも動かせます。';
     }
   }else if(n===1){
     if(key==='open'||key==='closed')s.door=key;
     if(key==='table'||key==='floor')s.place=key;
     if(key==='one'||key==='two')s.count=key==='one'?1:2;
     if(key==='check-room'&&s.door&&s.place&&s.count){
       if(s.door==='open'&&s.place==='table'&&s.count===1)win();
       else s.note=s.door!=='open'?'「门开着」は扉が開いている状態。':s.place!=='table'?'「桌上」は机の上。':'「一本」は一冊。';
     }
   }else if(n===2){
     if(!s.phase&&(key==='me'||key==='sister')){
       if(key==='me'){s.stamp='me';s.phase=1;focus='serve-sister';}
       else s.note='「妹妹没尝过」。まだ味わったことがないのは妹。';
     }else if(s.phase===1){
       if(key==='serve-sister')win();
       if(key==='serve-me')s.note='初めて味わうのは、まだ経験がない人。';
     }
   }else{
     if(!s.phase&&key==='exit-early')s.note='「快要到了」は到着前。まず降りる準備をしよう。';
     if(!s.phase&&key==='prepare'){s.phase=1;s.prepared=true;focus='arrive';}
     if(s.phase===1&&key==='arrive'){s.phase=2;focus='exit';}
     if(s.phase===2&&s.prepared&&key==='exit')win();
   }
   stop();render(focus);
 });
 window.addEventListener('pagehide',stop,{once:true});render();
}
window.KP_G4_CH8_GAMES=Object.freeze({title,mount});
})();
