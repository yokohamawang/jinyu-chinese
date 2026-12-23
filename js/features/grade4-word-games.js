/* Original Grade 4 vocabulary games; no course progress or scoring side effects. */
(()=>{
"use strict";
const WORDS=[[["同班","tóng bān","同じクラスにいる","games/exam-support/grade4-friend-lesson/audio/tongban.mp3"],["和","hé","〜と（人や物をつなぐ）","games/exam-support/grade4-friend-lesson/audio/he.mp3"],["每天","měi tiān","毎日","games/exam-support/grade4-friend-lesson/audio/meitian.mp3"],["一起","yì qǐ","一緒に","games/exam-support/grade4-friend-lesson/audio/yiqi.mp3"],["上课","shàng kè","授業を受ける","games/exam-support/grade4-friend-lesson/audio/shangke.mp3"]],[["姐姐","jiě jie","お姉さん","assets/audio/course-lessons/g4-lesson-2-vocab-1-301.816.mp3"],["哪儿","nǎ r","どこ","assets/audio/course-lessons/grade4-photo-where-301.769.wav"],["老师","lǎo shī","先生","assets/audio/course-lessons/g4-lesson-2-vocab-2-301.816.mp3"],["旁边","páng biān","すぐそば・隣","assets/audio/course-lessons/grade4-photo-listen-pangbian-301.773.mp3"],["那个","nà ge","あの・その","assets/audio/course-lessons/g4-lesson-2-vocab-3-301.816.mp3"],["眼镜","yǎn jìng","眼鏡","assets/audio/course-lessons/g4-lesson-2-vocab-4-301.816.mp3"],["戴眼镜","dài yǎn jìng","眼鏡をかける","assets/audio/course-lessons/g4-lesson-2-vocab-5-301.816.mp3"],["就是","jiù shì","まさに〜です","assets/audio/course-lessons/g4-lesson-2-vocab-6-301.816.mp3"]],[["上班","shàng bān","働く・出勤する","assets/audio/course-lessons/g4-next-work-shift-301.798.mp3"],["下班","xià bān","仕事を終える","assets/audio/course-lessons/g4-next-work-off-301.798.mp3"],["银行","yín háng","銀行","assets/audio/course-lessons/g4-next-work-bank-301.798.mp3"],["医院","yī yuàn","病院","assets/audio/course-lessons/g4-next-work-hospital-301.798.mp3"],["工作","gōng zuò","働く・仕事","assets/audio/course-lessons/g4-next-work-job-301.798.mp3"],["妹妹","mèi mei","妹","assets/audio/course-lessons/g4-next-work-sister-301.798.mp3"],["哪儿","nǎr","どこ","assets/audio/course-lessons/g4-next-work-where-301.798.mp3"]],[["认识","rèn shi","知り合う・知っている","assets/audio/course-lessons/g4-next-memory-know-301.798.mp3"],["去年","qù nián","去年","assets/audio/course-lessons/g4-next-memory-lastyear-301.798.mp3"],["春天","chūn tiān","春","assets/audio/course-lessons/g4-next-memory-spring-301.798.mp3"],["什么时候","shén me shí hou","いつ","assets/audio/course-lessons/g4-next-memory-when-301.798.mp3"],["在哪儿","zài nǎr","どこで","assets/audio/course-lessons/g4-next-memory-where-301.798.mp3"]],[["经常","jīng cháng","よく・しばしば","assets/audio/course-lessons/g4-daily-often-301.802.mp3"],["走路","zǒu lù","歩く","assets/audio/course-lessons/g4-lesson-5-vocab-1-301.816.mp3"],["学校","xué xiào","学校","assets/audio/course-lessons/g4-lesson-5-vocab-2-301.816.mp3"],["下雨","xià yǔ","雨が降る","assets/audio/course-lessons/g4-lesson-5-vocab-3-301.816.mp3"],["时候","shí hou","とき","assets/audio/course-lessons/g4-lesson-5-vocab-4-301.816.mp3"],["坐","zuò","（乗り物に）乗る","assets/audio/course-lessons/g4-lesson-5-vocab-5-301.816.mp3"],["公共汽车","gōng gòng qì chē","バス","assets/audio/course-lessons/g4-lesson-5-vocab-6-301.816.mp3"]],[["妈妈","mā ma","お母さん","assets/audio/course-lessons/g4-lesson-6-vocab-1-301.816.mp3"],["正在","zhèng zài","ちょうど〜している","assets/audio/course-lessons/g4-daily-ongoing-301.802.mp3"],["做饭","zuò fàn","料理をする","assets/audio/course-lessons/g4-lesson-6-vocab-2-301.816.mp3"],["等","děng","待つ","assets/audio/course-lessons/g4-lesson-6-vocab-3-301.816.mp3"],["一下","yí xià","ちょっと・少し","assets/audio/course-lessons/g4-lesson-6-vocab-4-301.816.mp3"],["叫","jiào","呼ぶ","assets/audio/course-lessons/g4-lesson-6-vocab-5-301.816.mp3"]],[["已经","yǐ jīng","もう・すでに","assets/audio/course-lessons/g4-daily-already-301.802.mp3"],["吃饭","chī fàn","食事をする","assets/audio/course-lessons/g4-lesson-7-vocab-1-301.816.mp3"],["还没","hái méi","まだ〜していない","assets/audio/course-lessons/g4-lesson-7-vocab-2-301.816.mp3"],["先","xiān","先に","assets/audio/course-lessons/g4-lesson-7-vocab-3-301.816.mp3"],["喝","hē","飲む","assets/audio/course-lessons/g4-lesson-7-vocab-4-301.816.mp3"],["点儿","diǎnr","少し","assets/audio/course-lessons/g4-lesson-7-vocab-5-301.816.mp3"],["水","shuǐ","水","assets/audio/course-lessons/g4-lesson-7-vocab-6-301.816.mp3"]],[["星期六","xīng qī liù","土曜日","assets/audio/course-lessons/g4-lesson-8-vocab-1-301.816.mp3"],["上午","shàng wǔ","午前","assets/audio/course-lessons/g4-lesson-8-vocab-2-301.816.mp3"],["有课","yǒu kè","授業がある","assets/audio/course-lessons/g4-lesson-8-vocab-3-301.816.mp3"],["那就","nà jiù","それなら・では","assets/audio/course-lessons/g4-lesson-8-vocab-4-301.816.mp3"],["改","gǎi","変える","assets/audio/course-lessons/g4-daily-change-301.802.mp3"],["改到","gǎi dào","〜に変更する","assets/audio/course-lessons/g4-lesson-8-vocab-5-301.816.mp3"],["下午","xià wǔ","午後","assets/audio/course-lessons/g4-lesson-8-vocab-6-301.816.mp3"],["两点","liǎng diǎn","2時","assets/audio/course-lessons/g4-lesson-8-vocab-7-301.816.mp3"]],[["去过","qù guo","行ったことがある","assets/audio/course-lessons/g4-l9-word-301.824.mp3"],["北京","běi jīng","北京","assets/audio/course-lessons/g4-l9-vocab-1-301.825.mp3"],["没去过","méi qù guo","行ったことがない","assets/audio/course-lessons/g4-l9-vocab-2-301.825.mp3"],["但是","dàn shì","しかし","assets/audio/course-lessons/g4-l9-vocab-3-301.825.mp3"],["上海","shàng hǎi","上海","assets/audio/course-lessons/g4-l9-vocab-4-301.825.mp3"]],[["作业","zuò yè","宿題","assets/audio/course-lessons/g4-l10-vocab-1-301.825.mp3"],["写完","xiě wán","書き終える","assets/audio/course-lessons/g4-l10-word-301.824.mp3"],["还没","hái méi","まだ〜していない","assets/audio/course-lessons/g4-l10-vocab-2-301.825.mp3"],["还有","hái yǒu","まだ〜がある","assets/audio/course-lessons/g4-l10-vocab-3-301.825.mp3"],["两道题","liǎng dào tí","二問","assets/audio/course-lessons/g4-l10-vocab-4-301.825.mp3"]],[["妹妹","mèi mei","妹","assets/audio/course-lessons/g4-l11-vocab-1-301.825.mp3"],["喜欢","xǐ huan","好きだ","assets/audio/course-lessons/g4-l11-vocab-2-301.825.mp3"],["游泳","yóu yǒng","泳ぐ","assets/audio/course-lessons/g4-l11-word-301.824.mp3"],["比","bǐ","〜より","assets/audio/course-lessons/g4-l11-vocab-3-301.825.mp3"],["快","kuài","速い","assets/audio/course-lessons/g4-l11-vocab-4-301.825.mp3"]],[["录音","lù yīn","録音","assets/audio/course-lessons/g4-l12-vocab-1-301.825.mp3"],["遍","biàn","全体を通して行う回数","assets/audio/course-lessons/g4-l12-word-301.824.mp3"],["一共","yí gòng","合わせて","assets/audio/course-lessons/g4-l12-vocab-2-301.825.mp3"],["分钟","fēn zhōng","分（時間）","assets/audio/course-lessons/g4-l12-vocab-3-301.825.mp3"]]];
const META=[
 ['block','教室のことばブロック','漢字を組み合わせて、ことばの列を完成させよう。','class.webp'],
 ['sound','声のレール','聞こえたことばの線路へ、小音の列車を進めよう。','photo-student-301.764.webp'],
 ['hand','お仕事カード便','依頼に合う中国語のカードを届けよう。','work-dawn-301.798.webp'],
 ['logic','ことばの記憶パズル','意味を手がかりに、ことばのピースを整理しよう。'],
 ['merge','通学ことば合成ラボ','二つのピースを合わせ、ことばを作ろう。'],
 ['block','台所ことばブロック','こま切れの漢字を並べ、ことばの列を消そう。'],
 ['sound','ことばの音レース','音を聞いて、正しいレーンへ進もう。'],
 ['hand','約束カード工房','手札を使って、ことばのメモを仕上げよう。'],
 ['merge','旅のことば合成ラボ','経験・地名を表すことばを組み合わせよう。'],
 ['logic','宿題のことばロック','意味に合うことばで、ロックを一つずつ開けよう。'],
 ['sound','声のスイムレース','聞こえた中国語のレーンを選んで進もう。'],
 ['block','録音ことばブロック','漢字のピースで、録音にまつわることばを完成。']
];
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const ruby=(z,p)=>'<span class="wg-zh" lang="zh-Hans" data-g4-native-pinyin>'+ (window.KP_GRADE4_PINYIN?.rubyHTML(z,p)||esc(z))+'</span>';
const zh=w=>ruby(w[0],w[1]);
const raw=z=>'<span class="wg-char" data-g4-py-muted lang="zh-Hans">'+esc(z)+'</span>';
const button=(key,body,cls='',attrs='')=>'<button type="button" data-wg="'+key+'" class="wg-btn '+cls+'" '+attrs+'>'+body+'</button>';
const pressed=v=>'aria-pressed="'+!!v+'"';
const shuffle=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;};
const art=lesson=>{
 const f=META[lesson]?.[3]||window.KP_G4_DAILY_ART?.[window.KP_G4_NEXT_LESSONS?.[lesson]?.hero]?.file||window.KP_G4_STUDY_STORIES?.[lesson]?.frames?.[0]?.file;
 return f?'./games/exam-support/grade4-first/'+f:'';
};
function entry(lesson){
 if(!META[lesson])return '';
 const [mode,title,desc]=META[lesson],img=art(lesson);
 return '<section id="g4-word-game-entry" class="g4-card wg-entry">'+(img?'<img src="'+esc(img)+'" alt="" width="100" height="100">':'')+'<div><small>ことばゲーム</small><h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p><a class="wg-entry-link" href="?lesson='+lesson+'&amp;part=words-game">遊ぶ　›</a></div></section>';
}
const chunks=(z)=>[...z];
const mergeRecipes={
 4:[[['经','常'],0],[['走','路'],1],[['学','校'],2],[['下','雨'],3],[['时','候'],4],[['公共','汽车'],6],[['坐','公共汽车'],5]],
 8:[[['去','过'],0],[['北','京'],1],[['没','去过'],2],[['但','是'],3],[['上','海'],4]]
};
function mount(root,lesson){
 if(!root||!META[lesson])return;
 const [mode,title,desc]=META[lesson],words=WORDS[lesson],size=words.length;
 let s, audio, audioSerial=0, timer=null, drag=null;
 root.classList.add('wg','wg-'+mode);root.dataset.wgLesson=lesson+1;
 function soundStop(){audioSerial++;if(audio){audio.onended=null;audio.onpause=null;audio.pause();audio=null;}root.querySelectorAll('.wg-speaking').forEach(x=>x.classList.remove('wg-speaking'));}
 function sound(i){
   if(!words[i])return;
   soundStop();const seq=audioSerial;const a=new Audio('./'+words[i][3]);audio=a;
   a.playbackRate=s.slow?.83:1;
   const highlight=()=>root.querySelectorAll('[data-wg-spoken="'+i+'"]').forEach(x=>x.classList.add('wg-speaking'));
   const clear=()=>{if(seq===audioSerial){root.querySelectorAll('.wg-speaking').forEach(x=>x.classList.remove('wg-speaking'));audio=null;}};
   a.onplaying=()=>{if(seq===audioSerial)highlight()};a.onended=clear;a.onpause=clear;
   const error=()=>{if(seq===audioSerial){clear();const n=root.querySelector('.wg-audio-status');if(n)n.textContent='音声を再生できません。もう一度お試しください。';}};
   a.onerror=error;try{window.KP_AUDIO_SESSION?.preparePlayback?.();a.play()?.catch(error)}catch(_){error()}
 }
 function stopTimer(){if(timer!==null){clearTimeout(timer);timer=null;}}
 function reset(){
   stopTimer();soundStop();s={done:false,stage:0,selected:null,filled:{},cleared:new Set(),solved:new Set(),mistakes:0,note:'',last:null,slow:false,heard:false,showing:false,attempt:0};
   const order=shuffle(words.map((_,i)=>i));
   s.order=order;s.deck=shuffle(order);s.rounds=[];
   if(mode==='block'){
     // Keep short rows; all pieces same geometry, so no shape-based answer shortcut.
     if(size===5){s.rounds=[order.slice(0,2),order.slice(2)];}else if(size===4){s.rounds=[order.slice(0,2),order.slice(2)];}else for(let i=0;i<size;i+=3)s.rounds.push(order.slice(i,i+3));
     buildBoard();
   }else if(mode==='sound')buildLanes();
   else if(mode==='logic'){s.slots=shuffle(order);s.deck=shuffle(order);}
   else if(mode==='hand'){s.requests=order;s.hand=shuffle([...order.slice(0,2),...shuffle(order.slice(2)).slice(0,Math.min(2,size-2))]);s.rest=order.filter(i=>!s.hand.includes(i));}
   else if(mode==='merge'){s.recipes=shuffle(mergeRecipes[lesson]);buildMerge();}
   render();
 }
 function buildBoard(){
   s.filled={};s.cleared=new Set();s.selected=null;
   s.pieces=shuffle(s.rounds[s.stage].flatMap(i=>chunks(words[i][0]).map((z,j)=>({id:i+'-'+j,z,owner:i}))));
 }
 function buildLanes(){
   const i=s.order[s.stage];s.lanes=shuffle([i,...shuffle(s.order.filter(x=>x!==i)).slice(0,Math.min(2,size-1))]);s.heard=false;s.showing=false;s.last=null;
 }
 function buildMerge(){
   s.selected=null;s.merge=[];s.showing=false;s.last=null;
   const [parts,i]=s.recipes[s.stage];
   const other=s.recipes.flatMap(([p,j])=>j!==i?p:[]).filter(z=>!parts.includes(z));
   s.mergePool=shuffle([...parts.map((z,j)=>({id:'t'+j,z})),...shuffle([...new Set(other)]).slice(0,4).map((z,j)=>({id:'d'+j,z}))]);
 }
 function done(){s.done=true;s.note='';s.selected=null;s.showing=false;render();}
 const replay=i=>button('replay-'+i,'▶','wg-audio','aria-label="'+esc(words[i][0])+'を聞く"');
 const solvedWord=i=>'<span class="wg-complete-word" data-wg-spoken="'+i+'">'+zh(words[i])+'</span>'+replay(i);
 function block(){
   const ids=s.rounds[s.stage],all=ids.every(i=>s.cleared.has(i));
   return '<p class="wg-guide">漢字を選んで、意味に合うマスへ。ドラッグでもOK。</p><div class="wg-board">'+ids.map(i=>{
     if(s.cleared.has(i))return '<div class="wg-row wg-cleared"><strong>'+esc(words[i][2])+'</strong><div class="wg-cleared-inner">'+solvedWord(i)+'<b aria-hidden="true">✓</b></div></div>';
     const slots=chunks(words[i][0]).map((_,j)=>{const key=i+'-'+j,p=s.pieces.find(v=>v.id===s.filled[key]);return button('cell-'+key,p?raw(p.z):'<span class="wg-empty">＋</span>','wg-cell '+(p?'wg-filled':''),'data-wg-cell="'+key+'" aria-label="'+(j+1)+'番目のマス"');});
     return '<div class="wg-row"><strong>'+esc(words[i][2])+'</strong><div class="wg-cells" style="--n:'+slots.length+'">'+slots.join('')+'</div></div>';
   }).join('')+'</div><div class="wg-tray-label">漢字ピース <small>'+ (all?'完成！':'選んで置く')+'</small></div><div class="wg-pieces">'+s.pieces.map(p=>{
     const used=Object.values(s.filled).includes(p.id);return button('piece-'+p.id,raw(p.z),'wg-piece', 'data-wg-piece="'+p.id+'" '+pressed(s.selected===p.id)+(used?' disabled':''));
   }).join('')+'</div>'+(all?button('advance',s.stage===s.rounds.length-1?'結果を見る':'次のステージへ','wg-primary'):button('clear','このステージをやり直す','wg-quiet'));
 }
 function lane(){
   const i=s.order[s.stage],correct=s.showing;
   return '<div class="wg-listening"><div class="wg-guide">音を聞いて、合うことばのレーンをタップ。</div><div class="wg-listen-actions">'+button('hear','▶ 音を聞く','wg-primary')+button('slow','ゆっくり','wg-quiet',pressed(s.slow))+'</div></div>'+
   '<div class="wg-lanes">'+s.lanes.map((x,j)=>'<div class="wg-lane '+(correct&&x===i?'wg-winning':'')+'"><div class="wg-track"><span class="wg-racer" aria-hidden="true">'+(lesson===10?'🏊':lesson===1?'🚃':'🐼')+'</span><i></i><span aria-hidden="true">⚑</span></div>'+button('lane-'+x,'<span data-wg-spoken="'+x+'">'+zh(words[x])+'</span>','wg-lane-label',(!s.heard||correct?'disabled ':'')+' aria-label="'+esc(words[x][0])+'"')+'</div>').join('')+'</div>'+
   (correct?'<div class="wg-reveal">'+solvedWord(i)+'<span>'+esc(words[i][2])+'</span></div>'+button('advance',s.stage===size-1?'結果を見る':'次の音へ','wg-primary'):'<div class="wg-sound-hint">'+(s.heard?'聞こえたレーンを選ぼう。':'まず「音を聞く」を押そう。')+'</div>');
 }
 function hand(){
   const pending=s.requests.filter(i=>!s.solved.has(i)), board=pending.slice(0,2);
   return '<p class="wg-guide">依頼を一つ選んで、手札から合う中国語のカードを届けよう。</p><div class="wg-requests">'+board.map(i=>button('request-'+i,'<small>依頼</small><b>'+esc(words[i][2])+'</b><span>'+ (s.selected===i?'カードを選ぶ':'タップして選ぶ')+'</span>','wg-request',pressed(s.selected===i))).join('')+'</div><div class="wg-tray-label">手札 <small>'+s.hand.length+'枚</small></div><div class="wg-hand-tray">'+s.hand.map(i=>button('hand-'+i,zh(words[i]),'wg-card','aria-label="'+esc(words[i][0])+'"')).join('')+'</div>'+
    (s.last!==null?'<div class="wg-reveal">'+solvedWord(s.last)+'<span>'+esc(words[s.last][2])+'　✓ 届けた</span></div>':'')+
    '<div class="wg-stamps" aria-label="届けたカード">'+Array.from({length:size},(_,j)=>'<i class="'+(j<s.solved.size?'collected':'')+'">'+(j<s.solved.size?'✓':'·')+'</i>').join('')+'</div>'+
    (s.solved.size===size?button('finish','結果を見る','wg-primary'):'');
 }
 function logic(){
   const all=s.solved.size===size;
   return '<p class="wg-guide">ことばのピースを選び、意味が合う場所へ。すべてのロックを開けよう。</p><div class="wg-logic-board">'+s.slots.map(i=>{
   const solved=s.solved.has(i);
   return solved?'<div class="wg-lock wg-unlocked"><b>✦ '+esc(words[i][2])+'</b><div class="wg-lock-word">'+solvedWord(i)+'</div></div>':button('lock-'+i,'<span class="wg-lock-icon" aria-hidden="true">🔒</span><b>'+esc(words[i][2])+'</b><small>＋</small>','wg-lock wg-lock-slot','aria-label="'+esc(words[i][2])+'のマス"');
   }).join('')+'</div><div class="wg-tray-label">ことばピース <small>残り '+(size-s.solved.size)+'</small></div><div class="wg-logic-tray">'+s.deck.map(i=>button('logic-'+i,zh(words[i]),'wg-card',pressed(s.selected===i)+(s.solved.has(i)?' disabled':''))).join('')+'</div>'+(all?button('finish','結果を見る','wg-primary'):'');
 }
 function merge(){
   const [parts,i]=s.recipes[s.stage];
   const target=lesson===4&&i===5?'バスに乗る':words[i][2];
   return '<p class="wg-guide">意味に合う二つのピースを合成しよう。順番も大切！</p><div class="wg-merge-machine"><span class="wg-target">'+esc(target)+'</span><div class="wg-merge-slots">'+[0,1].map(j=>{let p=s.mergePool.find(v=>v.id===s.merge[j]);return button('remove-'+j,p?raw(p.z):'＋','wg-merge-slot',s.showing?'disabled':'aria-label="'+(j+1)+'番目のピースを外す"')}).join('<span>＋</span>')+'</div><div class="wg-merge-glow '+(s.showing?'wg-merged':'')+'">'+(s.showing?(lesson===4&&i===5?ruby('坐公共汽车','zuò gōng gòng qì chē'):zh(words[i])):'<span>合成すると…</span>')+'</div></div>'+
   '<div class="wg-pieces wg-merge-pieces">'+s.mergePool.map(p=>button('merge-'+p.id,raw(p.z),'wg-piece',(s.merge.includes(p.id)||s.showing?'disabled ':'')+pressed(s.merge.includes(p.id)))).join('')+'</div>'+
   (s.showing?'<div class="wg-reveal">'+solvedWord(i)+(lesson===4&&i===5?replay(6):'')+'<span>'+esc(target)+'</span></div>'+button('advance',s.stage===s.recipes.length-1?'結果を見る':'次の合成へ','wg-primary'):'');
 }
 function render(){
   const progress=s.solved.size;
   const img=art(lesson);
   root.innerHTML='<div class="wg-head"><small>ことばゲーム ・ 第'+(lesson+1)+'課</small>'+button('reset','最初から','wg-quiet')+'</div>'+
   '<div class="wg-banner">'+(img?'<img src="'+esc(img)+'" alt="">':'')+'<div><h2>'+esc(title)+'</h2></div></div>'+
   '<div class="wg-progress"><span>集めたことば</span><b>'+progress+' / '+size+'</b><div class="wg-progress-track"><i style="width:'+100*progress/size+'%"></i></div></div>'+
   (s.done?'<section class="wg-result"><h3>✦ ことばコンプリート！</h3><p>'+size+'個のことばを集めました。</p><div class="wg-stars" aria-label="'+(s.mistakes===0?3:s.mistakes<=3?2:1)+'つ星">'+(s.mistakes===0?'✦ ✦ ✦':s.mistakes<=3?'✦ ✦ ☆':'✦ ☆ ☆')+'</div><div class="wg-review">'+words.map((w,i)=>'<div>'+solvedWord(i)+'<small>'+esc(w[2])+'</small></div>').join('')+'</div>'+button('reset','もう一度遊ぶ','wg-primary')+'</section>':({block, sound:lane, hand, logic, merge}[mode])())+
   '<div class="wg-note" role="status">'+esc(s.note)+'</div><div class="wg-audio-status" role="status"></div>';
 }
 function note(msg){s.note=msg;render();}
 function dropBlock(pid,key){
   const i=Number(key.split('-')[0]),p=s.pieces.find(v=>v.id===pid);
   if(!p||s.cleared.has(i)||!s.rounds[s.stage].includes(i))return;
   const old=Object.keys(s.filled).find(k=>s.filled[k]===pid);
   if(old)delete s.filled[old];
   s.filled[key]=pid;s.selected=null;s.note='';
   const letters=chunks(words[i][0]),placed=letters.map((_,j)=>s.pieces.find(p=>p.id===s.filled[i+'-'+j])?.z);
   if(placed.every(Boolean)){
     if(placed.join('')===words[i][0]){s.cleared.add(i);s.solved.add(i);s.last=i;render();sound(i);return;}
     s.note='漢字の順番を確かめよう。マスを押すとピースを戻せるよ。';s.mistakes++;
   }
   render();
 }
 function advance(){
   soundStop();s.note='';s.last=null;
   if(mode==='block'){if(s.stage===s.rounds.length-1){done();return;}s.stage++;buildBoard();}
   if(mode==='sound'){if(s.stage===size-1){done();return;}s.stage++;buildLanes();}
   if(mode==='merge'){if(s.stage===s.recipes.length-1){done();return;}s.stage++;buildMerge();}
   render();
 }
 function handle(key){
   if(key==='reset'){reset();return;}
   if(key.startsWith('replay-')){sound(Number(key.slice(7)));return;}
   if(s.done)return;
   s.note='';
   if(key==='finish'){if(s.solved.size===size)done();return;}
   if(key==='advance'){advance();return;}
   if(mode==='block'){
     if(key==='clear'){for(const k of Object.keys(s.filled))if(!s.cleared.has(Number(k.split('-')[0])))delete s.filled[k];s.selected=null;render();return;}
     if(key.startsWith('piece-')){const p=key.slice(6);s.selected=s.selected===p?null:p;render();return;}
     if(key.startsWith('cell-')){const k=key.slice(5);if(s.selected){dropBlock(s.selected,k);return;}if(s.filled[k])delete s.filled[k];render();return;}
   }
   if(mode==='sound'){
     if(key==='hear'){s.heard=true;render();sound(s.order[s.stage]);return;}
     if(key==='slow'){s.slow=!s.slow;s.heard=true;render();sound(s.order[s.stage]);return;}
     if(key.startsWith('lane-')&&s.heard&&!s.showing){
       const i=Number(key.slice(5));if(i===s.order[s.stage]){s.solved.add(i);s.showing=true;render();sound(i);}
       else{s.mistakes++;note('もう一度音を聞いてみよう。');sound(s.order[s.stage]);}return;
     }
   }
   if(mode==='hand'){
     if(key.startsWith('request-')){s.selected=Number(key.slice(8));render();return;}
     if(key.startsWith('hand-')){
       const i=Number(key.slice(5));
       if(s.selected===null){note('先に依頼を一つ選んでね。');return;}
       if(i!==s.selected){s.mistakes++;note('この依頼とは意味が違うよ。別のカードを届けよう。');sound(i);return;}
       s.solved.add(i);s.last=i;s.selected=null;s.hand=s.hand.filter(x=>x!==i);
       // Every visible request must be fulfillable from the remaining hand.
       const pending=s.requests.filter(x=>!s.solved.has(x));
       for(const j of pending.slice(0,2))if(!s.hand.includes(j)){s.hand.push(j);s.rest=s.rest.filter(x=>x!==j);}
       while(s.hand.length<Math.min(4,pending.length)&&s.rest.length)s.hand.push(s.rest.shift());
       s.hand=shuffle(s.hand);render();sound(i);return;
     }
   }
   if(mode==='logic'){
     if(key.startsWith('logic-')){const i=Number(key.slice(6));s.selected=s.selected===i?null:i;render();return;}
     if(key.startsWith('lock-')){const i=Number(key.slice(5));if(s.selected===null){note('先にことばのピースを選ぼう。');return;}
       if(s.selected!==i){s.mistakes++;note('このことばの意味を考えて、別のロックを試そう。');sound(s.selected);return;}
       s.solved.add(i);s.selected=null;render();sound(i);return;}
   }
   if(mode==='merge'&&!s.showing){
     if(key.startsWith('remove-')){s.merge.splice(Number(key.slice(7)),1);render();return;}
     if(key.startsWith('merge-')){
       if(s.merge.length===2){note('上のピースを押して外そう。');return;}
       s.merge.push(key.slice(6));const [parts,i]=s.recipes[s.stage];
       if(s.merge.length===2){
         const z=s.merge.map(id=>s.mergePool.find(p=>p.id===id)?.z).join('');
         if(z===parts.join('')){s.showing=true;s.solved.add(i);render();sound(i);return;}
         s.mistakes++;s.note='組み合わせを考えよう。上のピースをタップして外せるよ。';
       }
       render();return;
     }
   }
 }
 root.addEventListener('click',e=>{const b=e.target.closest('[data-wg]');if(!b||b.disabled)return;if(root.dataset.dragClick==='1'){delete root.dataset.dragClick;return;}handle(b.dataset.wg);});
 // Single-tile adaptation of the approved tolerant block controller: a release near a cell snaps,
 // pointer cancellation never changes the board; tap also works with a keyboard or screen reader.
 root.addEventListener('pointerdown',e=>{
   if(mode!=='block'||e.button!==0||!e.isPrimary)return;
   const b=e.target.closest('[data-wg-piece]:not(:disabled)');if(!b)return;
   drag={id:e.pointerId,pid:b.dataset.wgPiece,b,x:e.clientX,y:e.clientY,moving:false};b.setPointerCapture(e.pointerId);
 });
 root.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(!drag.moving&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
   if(!drag.moving){drag.moving=true;drag.clone=drag.b.cloneNode(true);drag.clone.removeAttribute('data-wg');drag.clone.classList.add('wg-drag');drag.clone.setAttribute('aria-hidden','true');document.body.append(drag.clone);}
   drag.clone.style.transform='translate3d('+(e.clientX-28)+'px,'+(e.clientY-28)+'px,0)';
 });
 function finishDrag(e,cancel=false){
   if(!drag||drag.id!==e.pointerId)return;
   const d=drag;drag=null;d.clone?.remove();
   if(!d.moving||cancel)return;
   const cells=[...root.querySelectorAll('[data-wg-cell]')].map(b=>{const r=b.getBoundingClientRect();return {b,d:Math.hypot(Math.max(r.left-e.clientX,0,e.clientX-r.right),Math.max(r.top-e.clientY,0,e.clientY-r.bottom))}}).sort((a,b)=>a.d-b.d);
   root.dataset.dragClick='1';setTimeout(()=>delete root.dataset.dragClick,250);
   if(cells[0]?.d<=15)dropBlock(d.pid,cells[0].b.dataset.wgCell);
 }
 root.addEventListener('pointerup',e=>finishDrag(e));root.addEventListener('pointercancel',e=>finishDrag(e,true));
 window.addEventListener('pagehide',()=>{soundStop();stopTimer();drag?.clone?.remove();},{once:true});
 reset();
 // Ensure both active requests always exist in the initial hand.
}
window.KP_G4_WORD_GAMES=Object.freeze({entry,mount,has:i=>!!META[i],vocab:WORDS});
})();
