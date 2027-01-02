'use strict';
const main=document.querySelector('main');
const back=document.querySelector('.pr-back');
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function mapHeader(title, description, icon) {
    return `<header class="pre4-map-heading">
      <div><h1>${escape(title)}</h1><p>${escape(description)}</p></div>
      ${icon ? `<span class="pre4-map-heading-icon" aria-hidden="true">${icon}</span>` :
        '<img src="./assets/hanzi/teacher-avatar.webp" alt="" width="92" height="92">'}
    </header>`;
  }

  function landmark({href, anchor, palette, icon, title, note, topic, locked, done, chapter, cleared, isLesson}) {
    return `<li${anchor ? ` id="${escape(anchor)}"` : ''}${isLesson?` class="kp-trail-lesson ${locked?'is-locked':done?'is-done':'is-open'}"`:''} data-landscape="${palette}">
      <a class="pre4-landmark" ${locked?'aria-disabled="true"':'href="'+href+'"'}>
        <span class="pre4-landmark-pin" aria-hidden="true">${locked?'🔒':done?'✓':icon}</span>
        <span class="pre4-landmark-label">
          ${chapter?'<span class="g4-chapter-number">'+escape(chapter)+'</span>':''}
          <strong>${escape(title)}</strong>
          ${cleared?'<span class="g4-chapter-cleared">✓ クリア</span>':''}
          ${topic ? `<span>${escape(topic)}</span>` : ''}
          ${locked?'<small>前のレッスンに合格すると開きます</small>':note ? `<small${isLesson?' lang="zh-Hans"':''}>${escape(note)}</small>` : ''}
        </span>
      </a>
    </li>`;
  }

  function trailMap(level, label, stops) {
    return `<section class="pre4-trail pre4-trail--${level}${level==='lessons'?' kp-long-trail g4-subtrail':''}" aria-label="${escape(label)}">
      ${level==='world'?window.KP_LONG_TRAIL.pathMarkup():''}
      <ol class="pre4-trail-stops" role="list">${stops.map(landmark).join('')}</ol>
    </section>`;
  }



const stages=['人と出会う','毎日のくらし','ことばの森','買い物と食事','場所とお出かけ','気持ちとお願い','疑問と否定','時制とアスペクト','修飾と結果','方向と比較','変化と特殊文型','複文と接続'];
const icons=['🏡','🌤️','🌳','🧺','🚋','🌷','🔍','⏳','📝','🧭','🌿','🌈'];
const palettes=['hello','daily','grammar','town','out','talk','hello','daily','grammar','town','out','talk'];
const params=new URLSearchParams(location.search);
const indexParam=(name,max)=>/^\d+$/.test(params.get(name)||'') && Number(params.get(name))<max ? Number(params.get(name)) : -1;
const lesson=indexParam('lesson',lessons.length);
const stage=lesson>=0 ? Math.floor(lesson/4) : indexParam('stage',stages.length);
const chapterWords=indexParam('words',stages.length);
const paper=indexParam('mock',grade4MockReadings.length);
const photoPart=lesson>=0&&(lesson<=1||window.KP_G4_NEXT_LESSONS?.[lesson])?params.get('part'):null;
const speakingPath='./games/exam-support/grade4-friend-lesson/index.html';
function openSpeaking(){location.replace(speakingPath+'?mode=speak&lesson='+lesson+'&v=301.835');}
function speakingLink(){return link('?lesson='+lesson+'&part=speak','まねして話す');}
const authoredRoute=(i=lesson)=>window.KP_G4_NEXT_LESSONS?.[i];
const sceneRoute=()=>lesson===1?window.KP_GRADE4_PHOTO_ROUTE:params.get('layout')==='classic'?null:lesson===0?window.KP_GRADE4_FRIEND:authoredRoute();
const scoreTypes=()=>authoredRoute()&&sceneSession?Object.keys(authoredRoute().questions).map(Number):lessonTypes;
let vocabStart=0;
let vocabEnd=0;
const dictionary=window.KP_PRE4_LOOKUP.words();
Object.entries(baseGlosses).forEach(([w,g])=>dictionary.set(w,g));
lessons.forEach(([,word,reading,meaning])=>dictionary.set(word,[reading,meaning]));
grade4Vocabulary.flat().forEach(([word,reading,meaning])=>dictionary.set(word,[reading,meaning]));
for(const [term,reading,meaning] of [
 ['哪儿','nǎr','どこ'],['这儿','zhèr','ここ'],['那儿','nàr','そこ・あそこ'],
 ['点儿','diǎnr','少し'],['玩儿','wánr','遊ぶ'],['会儿','huìr','しばらく'],
 ['块儿','kuàir','かけら・まとまり'],['事儿','shìr','こと・用事']
])if(!dictionary.has(term)||term==='哪儿')dictionary.set(term,[reading,meaning]);
window.KP_PRE4_LOOKUP.mount(main,()=>dictionary,lesson===1?{
 enhanceDialog:()=>true,
 beforeLookup:()=>window.KP_COURSE_NARRATION.stop(),
 playWord:(term,callbacks)=>{
   window.KP_COURSE_NARRATION.play(term,{rate:.86,singleWord:true,...callbacks});
   return ()=>window.KP_COURSE_NARRATION.stop();
 }
}:{});
 function workshopStatus(frame,state){
 const status=main.querySelector('[data-photo-char-status]');
 if(!status||!frame.isConnected)return;
 status.replaceChildren();
 if(state==='ready'){frame.dataset.ready='1';return;}
 status.textContent=state==='error'?'漢字工房を開けませんでした。':'読み込みに時間がかかっています。';
 const retry=document.createElement('button');retry.type='button';retry.textContent='再読み込み';
 retry.onclick=()=>openPhotoWorkshop(frame.dataset.char,true);
 status.append(' ',retry);
}
function openPhotoWorkshop(char,retry=false){
 const available=lesson===0?window.KP_GRADE4_FRIEND?.workshop.map(entry=>entry[0]):lesson===1?['戴','镜','旁','边']:authoredRoute()?.workshop.map(entry=>entry[0]);
 if(!available?.includes(char))return;
 const pad=main.querySelector('[data-photo-char-pad]'),status=main.querySelector('[data-photo-char-status]');
 if(!pad||!status)return;
 const current=pad.querySelector('iframe');
 if(current?.dataset.char===char&&!retry)return;
 pad.parentElement.querySelectorAll('.g4-lesson-char-choices button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.act==='photo-char-'+char)));
 status.textContent='漢字工房を開いています…';
 const frame=document.createElement('iframe');
 frame.className='g4-workshop-frame';frame.dataset.char=char;
 frame.title=char+'の漢字工房';
 frame.src='./games/hanzi-station/workshop/index.html?practice='+encodeURIComponent(char)+'&v='+(lesson>=4?'301.802':'301.798');
 pad.replaceChildren(frame);
 setTimeout(()=>{
  if(frame.dataset.ready!=='1'&&!frame.dataset.error)workshopStatus(frame,'slow');
 },8500);
}
window.addEventListener('message',event=>{
 if(event.origin!==location.origin)return;
 const frame=main.querySelector('[data-photo-char-pad] iframe');
 if(!frame||event.source!==frame.contentWindow)return;
 const {type,height,char}=event.data||{};
 if(type==='kp-first-lesson-size'){
  if(Number.isFinite(height)&&height>=200&&height<=1600)frame.style.height=Math.ceil(height+3)+'px';
 }else if(char===frame.dataset.char){
  if(type==='kp-g4-workshop-ready'){
   if(Number.isFinite(height)&&height>=200&&height<=1600)frame.style.height=Math.ceil(height+3)+'px';
   workshopStatus(frame,'ready');
  }else if(type==='kp-g4-workshop-error'){
   frame.dataset.error='1';workshopStatus(frame,'error');
  }
 }
});
function photoLessonLine(zh,ja,n,fixed,label=n===0?'質問':'返事'){
  return '<div class="g4-dialogue-line"><div class="g4-dialogue-original"><p class="pre4-lookup-sentence g4-cn" lang="zh-Hans" data-g4-raw="'+escape(zh)+'">'+g4Ruby(zh)+'</p>'+
   '<button type="button" class="g4-sentence-listen" data-act="sentence-'+n+'" data-sentence-state="idle"'+(fixed?' data-fixed-file="'+escape(fixed)+'" data-icon-only data-resume-label="▶"':'')+' aria-label="'+escape(label)+'の文を聞く"><span aria-hidden="true">▶</span></button></div><p class="jp">'+escape(ja)+'</p>'+
   '<p class="g4-sentence-status" role="status"></p></div>';
 }
const g4Ruby=(text,hint)=>window.KP_GRADE4_PINYIN?.rubyHTML(text,hint)??escape(text);
const markZh=(value,cls='')=>'<span class="'+cls+'" lang="zh-Hans">'+escape(value)+'</span>';
// Japanese guidance stays a flat line of text. Chinese examples are marked explicitly.
const grammarParticles={的:'de',得:'de',地:'de',了:'le'};
const explain=q=>'<p class="g4-explanation" lang="ja">'+escape(q.tip??'')+'</p>'+
 (q.example?'<div class="g4-explanation-example" lang="zh-Hans">'+escape(q.example)+'</div>':'')+
 (q.translationAlternates?.length?'<section class="g4-translation-alternatives" aria-label="別解例"><strong>別解の例</strong>'+q.translationAlternates.map(t=>'<p class="g4-explanation-example" lang="zh-Hans">'+escape(t)+'</p>').join('')+'<p class="g4-explanation">意味・語順が正しければ、ここにない自然な表現も正解です。</p></section>':'');
const zhChoices=(key,q)=>!!q.choiceZh||q.label==='聞き取り・応答'||q.label==='語順・指定位置'||q.label==='読解・文脈'||
 /^筆記・(文法|声調|文の選択)$/.test(q.label||'')||
 (!q.audioChoices&&key.split(':').length===3&&Number(key.split(':')[2])===8);
const line=(zh,ja)=>'<div><p class="pre4-lookup-sentence g4-cn" lang="zh-Hans" data-g4-raw="'+escape(zh)+'">'+g4Ruby(zh)+'</p><p class="jp">'+escape(ja)+'</p></div>';
const card=body=>'<section class="g4-card">'+body+'</section>';
const link=(url,title)=>'<a class="g4-go" href="'+url+'">'+title+'</a>';
let lessonListen=null;
function stopLessonListen(){
 const current=lessonListen;if(!current)return;
 lessonListen=null;clearTimeout(current.timer);
 const {audio,button,target}=current;
 current.stopWords?.();target?.removeAttribute('data-g4-word-audio');
 target?.removeAttribute('data-g4-speaking');
 audio.onplaying=audio.onended=audio.onerror=audio.onpause=null;
 audio.pause();
 if(button.isConnected){button.dataset.listenState='idle';if(button.classList.contains('g4-sentence-listen'))button.dataset.sentenceState='idle';setListenIcon(button,button.dataset.resumeLabel||(button.dataset.act==='practice-line-audio'?'▶ 文をもう一度聞く':'▶ もう一度聞く'));}
}
function listenTarget(button){
 return button.closest('.g4-dialogue-line,.g4-study-vocab dl > div')||
   (button.dataset.act==='practice-line-audio'&&button.previousElementSibling?.matches('.g4-cn')?button.previousElementSibling:null);
}
function setListenIcon(button,label){const icon=button.matches('.g4-sentence-listen')?button.firstElementChild:button;if(icon)icon.textContent=label;}
window.addEventListener('pagehide',stopLessonListen);
function playLessonListen(file,button,status=button.nextElementSibling){
 const same=lessonListen?.button===button;
 stopLessonListen();
 status.textContent='';
 if(same)return;
 window.KP_COURSE_NARRATION.stop();
 const audio=new Audio();
 const playback={audio,button,target:listenTarget(button),timer:null};lessonListen=playback;
 const owns=()=>lessonListen===playback;
 const fail=()=>{
  if(!owns())return;
  stopLessonListen();
  if(status.isConnected)status.textContent='音声を再生できませんでした。もう一度お試しください。';
 };
 button.dataset.listenState='loading';if(button.matches('.g4-sentence-listen'))button.dataset.sentenceState='loading';setListenIcon(button,button.hasAttribute('data-icon-only')?'…':'読み込み中…（タップで停止）');
 audio.onplaying=()=>{
  if(!owns())return;
  clearTimeout(playback.timer);
  if(!playback.stopWords){
   const target=playback.target;
   playback.stopWords=window.KP_G4_WORD_FOLLOW?.start(target?.matches('.g4-cn')?target:target?.querySelector('.g4-cn'),file,()=>audio.paused?NaN:audio.currentTime);
   if(target?.closest('.g4-study-vocab'))target.setAttribute('data-g4-word-audio','true');
   else if(!playback.stopWords)target?.setAttribute('data-g4-speaking','true');
  }
  button.dataset.listenState='playing';if(button.matches('.g4-sentence-listen'))button.dataset.sentenceState='playing';setListenIcon(button,button.hasAttribute('data-icon-only')?'■':'■ 再生中');
 };
 audio.onended=audio.onpause=()=>{if(owns())stopLessonListen();};
 audio.onerror=fail;
 playback.timer=setTimeout(fail,9000);
 try{
  window.KP_AUDIO_SESSION?.preparePlayback?.();
  audio.src=file.startsWith('./games/exam-support/grade4-friend-lesson/audio/')?file:'./assets/audio/course-lessons/'+file;
  // Call play in the same touch/click, before any fetch or decode awaits.
  const pending=audio.play();pending?.catch(fail);
 }catch{fail();}
}
function show(body){stopLessonListen();window.KP_COURSE_NARRATION.stop();main.innerHTML=body;main.classList.add('pre4-journey');main.removeAttribute('aria-busy');window.scrollTo(0,0);}
function button(title,action,primary=false){return '<button type="button" data-act="'+action+'" class="'+(primary?'primary':'')+'">'+escape(title)+'</button>';}
function speak(text,onError,singleWord=false){
 const status=main.querySelector('[data-course-audio-status]');
 if(status)status.textContent='';
 window.KP_COURSE_NARRATION.play(text,{rate:.9,singleWord,onError:onError||(()=>{
   if(status?.isConnected){status.textContent='音声を再生できませんでした。もう一度お試しください。';return;}
   const container=main.querySelector('.g4-card');
   if(!container)return;
   const note=document.createElement('p');
   note.dataset.courseAudioStatus='';note.setAttribute('role','status');
   note.textContent='音声を再生できませんでした。もう一度お試しください。';container.prepend(note);
 })});
}
let progress;
const stageHref=(n,stop='')=>'./grade4.html?stage='+n+(stop?'#'+stop:'');
const stageId=i=>'grade4-chapter-'+i;
const lessonId=i=>'grade4-lesson-'+i;
const stageTone=i=>i%4+1;
function renderStage(panel,n){
 const chapterLessons=lessons.slice(n*4,n*4+4);
 const stops=chapterLessons.map((row,i)=>({
   anchor:lessonId(n*4+i),locked:!progress.unlocked(n,i+1),done:progress.done(n,i+1),href:'?lesson='+(n*4+i),
   icon:['🌱','🍃','🌼','🍀'][i],palette:palettes[n],title:row[0],note:row[1],isLesson:true
 }));
 const supplement=n===0?'./games/exam-support/grade4-first/index.html?v=301.779':'./games/exam-support/grade4-scenes/index.html?chapter='+n+'&v=301.779';
 const title=window.KP_EXAM_SCENE_TITLES?.grade4[n]||stages[n];
 const summaryId='g4-chapter-summary-'+n;
 const reviewLinks=[
   {href:supplement,label:'場面練習',detail:title},
   {href:'?words='+n,label:'ことばの教室',detail:grade4Vocabulary[n].length+'語'},
   {href:'?challenge='+n,label:'章末チャレンジ',detail:'全'+chapterChallengeCount(n)+'問 · 聴解・読解'}
 ];
 panel.innerHTML=trailMap('lessons',stages[n]+'のレッスン',stops)+
   '<section class="g4-chapter-tools g4-chapter-summary" aria-labelledby="'+summaryId+'">'+
   '<h3 id="'+summaryId+'">第'+(n+1)+'章のまとめ</h3>'+
   '<ul class="g4-chapter-summary-links">'+reviewLinks.map(item=>
    '<li><a href="'+escape(item.href)+'"><span><b>'+escape(item.label)+'</b><small>'+escape(item.detail)+'</small></span><span class="g4-summary-arrow" aria-hidden="true">›</span></a></li>'
   ).join('')+'</ul></section>';

}
async function map(){
 progress??=await window.KP_LESSON_UNLOCK.load('grade4-lessons');
 const counts=stages.map((_,i)=>Array.from({length:4},(_,l)=>progress.done(i,l+1)).filter(Boolean).length);
 const stops=stages.map((title,i)=>({
   href:stageHref(i),anchor:stageId(i),icon:icons[i],palette:palettes[i],title,
   chapter:'第'+(i+1)+'章',note:counts[i]+' / 4 レッスン完了',cleared:counts[i]===4
 }));
 back.href='./index.html?open=learn';back.setAttribute('aria-label','トップの学習マップへ戻る');
 show(mapHeader('4級のぼうけん','章の見出しを押すと、すぐ下にレッスンが開きます。')+
  (window.KP_COURSE_OVERVIEW?.markup('grade4')||'')+trailMap('world','学習ルート',stops)+
  '<nav class="pre4-journey-links"><a href="./practice-routes.html?track=scenario&amp;learn=grade4">実用会話 · 場面で学ぼう <span aria-hidden="true">›</span></a><a href="./scene-theater.html?v=301.930" data-kp-theater-catalog>場面シアター一覧（全48場面） <span aria-hidden="true">›</span></a></nav>'+
  '<nav class="pre4-journey-links"><a href="?exam=1">4級の模擬試験</a><a href="?review=1">まちがえた問題を復習</a></nav>');
 const world=main.querySelector('.pre4-trail--world');world.classList.add('kp-pre4-world-inline','g4-world-inline');
 const chapters=stages.map((_,i)=>{
   const row=document.getElementById(stageId(i)),header=row.querySelector(':scope > a'),panel=document.createElement('section');
   row.dataset.g4Tone=String(stageTone(i));
   row.dataset.kpChapterTone=row.dataset.g4Tone;
   panel.id='grade4StagePanel-'+i;panel.className='kp-pre4-stage-panel g4-stage-panel';
   panel.dataset.g4Panel=String(i);panel.hidden=true;row.append(panel);
   header.dataset.kpRegion=String(i);header.setAttribute('aria-expanded','false');header.setAttribute('aria-controls',panel.id);
   return {header,panel,ready:false};
 });
 window.KP_LONG_TRAIL.mount(main,undefined,{inlinePanels:true});
 function setOpen(i,open){
   const c=chapters[i];c.panel.hidden=!open;c.header.setAttribute('aria-expanded',String(open));
   if(open&&!c.ready){renderStage(c.panel,i);c.ready=true;}
 }
 const openIds=()=>chapters.flatMap((c,i)=>c.panel.hidden?[]:[i]);
 const stateFor=ids=>({...history.state,kpGrade4Open:ids});
 let viewTicket=0;
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 function requestView(initial=false){
   const ticket=++viewTicket,query=new URLSearchParams(location.search),anchor=location.hash.slice(1);
   const leaf=/^grade4-lesson-(\d+)$/.exec(anchor),leafIndex=leaf?Number(leaf[1]):-1;
   const raw=query.get('stage'),stored=history.state?.kpGrade4Open;
   let selected=leafIndex>=0&&leafIndex<lessons.length?Math.floor(leafIndex/4):
    raw!==null&&/^\d+$/.test(raw)&&Number(raw)<stages.length?Number(raw):-1;
   if(initial===true&&selected<0&&!anchor&&!Array.isArray(stored)){
     const partial=counts.map((count,i)=>({count,i})).reverse().find(c=>c.count>0&&c.count<4);
     if(partial)selected=partial.i;
     else {selected=counts.findIndex(n=>n<4);if(selected<0)selected=stages.length-1;}
   }
   const ids=new Set(Array.isArray(stored)?stored:[]);
   if(selected>=0)ids.add(selected);
   chapters.forEach((_,i)=>setOpen(i,ids.has(i)));
   const stop=anchor||(initial===true&&selected>=0?stageId(selected):'');
   if(stop)requestAnimationFrame(()=>{
     if(ticket===viewTicket)document.getElementById(stop)?.scrollIntoView({block:'center',behavior:'auto'});
   });
 }
 main.addEventListener('click',event=>{
   if(event.button||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
   const panelLink=event.target.closest('.g4-stage-panel a[href]');
   if(panelLink){
     const owner=Number(panelLink.closest('[data-g4-panel]').dataset.g4Panel);
     const stop=panelLink.closest('.kp-trail-lesson')?.id||stageId(owner);
     history.replaceState(stateFor(openIds()),'',stageHref(owner,stop));
     return;
   }
   const header=event.target.closest('.g4-world-inline a[data-kp-region]');
   if(!header)return;
   event.preventDefault();
   const i=Number(header.dataset.kpRegion),open=chapters[i].panel.hidden,ticket=++viewTicket;
   const top=header.getBoundingClientRect().top;
   const keep=()=>{
     if(ticket!==viewTicket)return;
     const shift=header.getBoundingClientRect().top-top;
     if(Math.abs(shift)>1)window.scrollBy({top:shift,behavior:'instant'});
   };
   const ids=open?openIds().concat(i):openIds().filter(n=>n!==i);
   const last=ids.at(-1);
   history.pushState(stateFor(ids),'',open?stageHref(i):last!==undefined?stageHref(last):'./grade4.html');
   setOpen(i,open);keep();requestAnimationFrame(keep);
 });
 window.addEventListener('popstate',requestView);
 requestView(true);
}
function sceneIcon(scene){
 return '<svg viewBox="0 0 24 24" class="g4-scene-icon" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+scene.icon+'</svg>';
}
function currentPhotoScene(k){
 const route=sceneRoute();
 if(reviewing||!baseTotal||!route||(!sceneSession&&lesson!==1))return null;
 const parts=k.split(':');if(parts.length!==3||Number(parts[1])!==lesson)return null;
 return route.scenes.find(s=>s.types.includes(Number(parts[2])))||null;
}
function sceneHeader(scene,label,title){
 const route=sceneRoute();
 const step=route.scenes.indexOf(scene);
 const stops=route.scenes.map((_,i)=>'<span class="'+(i===step?'is-here':i<step?'is-past':'')+'"></span>').join('');
 return '<div class="g4-scene-meter" data-tone="'+scene.tone+'">'+sceneIcon(scene)+
  '<div><small>場面 '+(step+1)+' / '+route.scenes.length+'</small><strong>'+escape(title||scene.name)+'</strong></div>'+
  '<div class="g4-scene-meter-stops" aria-hidden="true">'+stops+'</div></div>'+
  '<small class="g4-scene-qno">'+escape(label)+' · '+(position+1)+' / '+queue.length+'</small>';
}
const photoFrames={
 workSisters:{wide:true,file:'work-sisters-301.799.webp',alt:'朝の食卓で、花の髪飾りをつけた姉と、水色のヘアバンドをつけた妹が向かい合う。',cue:'朝ごはんを終えたら、姉妹はそれぞれの職場へ。二人はどこで働いているのかな？'},
 workPlaces:{wide:true,file:'work-places-301.799.webp',alt:'花の髪飾りの姉は銀行の窓口。水色のヘアバンドの妹は病院で患者と話している。',cue:'姉は銀行の窓口へ。妹は病院で患者を迎えます。'},
 workBank:{file:'work-bank-301.799.webp',alt:'銀行の窓口で、花の髪飾りのパンダが客を案内している。',cue:'銀行の窓口で働く人が、一日の仕事を紹介します。'},
 workHospital:{file:'work-hospital-301.799.webp',alt:'水色のヘアバンドのパンダが、病院で来院した客と話している。',cue:'病院に場面が変わりました。どこで働くかをことばにしてみよう。'},
 workBookshop:{wide:true,file:'work-bookshop-301.799.webp',alt:'水色のヘアバンドの妹が、仕事帰りに本屋で棚から本を取る。',cue:'仕事を終えた妹が立ち寄ったのは、本屋でした。'},
 memoryLibrary:{wide:true,file:'memory-library-301.799.webp',alt:'図書館の本棚の前で、小音と小林が落ちた本を一緒に拾う。',cue:'二人の出会いは、図書館の本棚の前。'},
 workDawn:{file:'work-dawn-301.798.webp',alt:'朝の町角。小音が地図を広げ、通りを行き交う人を見ている。',cue:'朝の町が動き出した。みんな、どうやって仕事に行くのかな。'},
 workEvening:{file:'work-evening-301.798.webp',alt:'夕暮れの町角。店の明かりのそばで二人が待ち合わせる。',cue:'仕事を終えたら、町で待ち合わせ。次はどこへ行こう。'},
 memoryAlbum:{file:'memory-album-301.798.webp',alt:'小音と友だちがテーブルで古いアルバムを開く。',cue:'アルバムを開くと、二人が初めて会った日の話が始まった。'},
 memorySpring:{file:'memory-spring-301.798.webp',alt:'花の咲いた校庭で、ランドセルを背負った二人が初めて手を振る。',cue:'花の下で交わした、はじめまして。'},
 friendsClass:{file:'class.webp',alt:'教室で隣り合って授業を受ける小音と小林。',cue:'教室で、小音がとなりの友だちを紹介する。'},
 friendsMorning:{pano:true,file:'friend-morning-301.782.webp',alt:'朝の校門を小音と小林がいっしょに通る。',cue:'ベルが鳴る前に、二人はいっしょに教室へ。'},
 friendsAfternoon:{pano:true,file:'friend-afternoon-301.782.webp',alt:'放課後の分かれ道。小林は本を持って図書館へ、小音は家へ向かう。',cue:'放課後、二人は分かれ道で手を振った。'},
 library:{file:'mission-library-301.777.webp',alt:'図書館の入口で地図を広げる子と、本を手にした先生。',cue:'約束の相手は、図書館の入口で待っている。'},
 dog:{file:'mission-dog-301.777.webp',alt:'ソファのすぐ隣、敷物の上に座る子犬。',cue:'読書コーナーから、首輪の鈴が聞こえた。'},
 umbrella:{file:'mission-umbrella-301.780.webp',alt:'木の椅子のすぐ横に、赤い傘がある。',cue:'椅子のすぐそばに、赤い傘が見つかった。'},
 rain:{file:'mission-rain-301.777.webp',alt:'雨の町角で地図を持ち、道を探しているパンダ。',cue:'雨が降り出した。町の人の声を頼りにしよう。'},
 station:{file:'mission-station-301.780.webp',alt:'緑の服の子は駅の入口。別の子は切符売り場の窓口のそばで、かばんの中を探している。',cue:'もうすぐ出発。入口と切符売り場では、二人が別々の場所にいる。'},
 album:{file:'mission-album-301.777.webp',alt:'入口の前で白い服の子が舞い落ちる葉に手を伸ばしている。',cue:'葉っぱが舞い込んだ一瞬を、アルバムの一枚に。'},
 photoMemo:{file:'mission-photo-memo-301.812.webp',alt:'校庭の集合写真。中央に王先生、写真の左に赤い服の生徒、右に紺の服の生徒が立っている。',cue:'アルバムの写真とメモを見比べてみよう。'},
 sister:{file:'photo-student-301.764.webp',alt:'校庭で撮った集合写真。眼鏡をかけた子が並んでいる。',cue:'集合写真の顔をよく見て、もう一枚に説明をつけよう。'}
};
function photoArt(id){
 const frame=photoFrames[id]||window.KP_G4_DAILY_ART?.[id];if(!frame)return '';
 return '<figure class="g4-mission-art'+(frame.pano?' g4-friend-panorama':frame.wide?' g4-story-wide':'')+'" data-art="'+id+'"><img src="./games/exam-support/grade4-first/'+frame.file+'" width="'+(frame.pano?920:frame.wide?840:720)+'" height="'+(frame.pano?257:frame.wide?420:405)+'" alt="'+escape(frame.alt)+'">'+
 '<span class="g4-art-spark" aria-hidden="true">✦</span><figcaption>'+escape(frame.cue)+'</figcaption></figure>';
}
const partRecordsKey='koepanda.grade4.lesson'+(lesson+1)+'.parts.v1';
let sceneSession=false;
function photoStorage(){
 const scope=progress?.localPracticeScope;
 return scope?[localStorage,partRecordsKey+':'+scope]:[sessionStorage,partRecordsKey];
}
function photoRecords(){
 try{const [storage,name]=photoStorage();return JSON.parse(storage.getItem(name)||'{}')||{};}
 catch(_){return {};}
}
function theaterEntry(){const scene={5:'phone',12:'shop',13:'l14',15:'food',18:'train',26:'l27'}[lesson]||('l'+String(lesson+1).padStart(2,'0'));return '<nav class="kp-theater-launch kp-theater-launch--lesson" aria-label="実用会話の練習"><a class="kp-theater-card"  href="./scene-theater.html?scene='+scene+'&amp;lesson='+lesson+'&amp;v=301.930"><span class="kp-theater-icon" aria-hidden="true">🎬</span><span class="kp-theater-text"><strong>この課の場面練習</strong><small>実用会話 · 文法・日中訳</small></span><span class="kp-theater-arrow" aria-hidden="true">›</span></a></nav>';}
function wordGameEntry(){return window.KP_G4_WORD_GAMES?.entry(lesson)||'';}
function restoreWordEntry(){if(location.hash==='#g4-word-game-entry')requestAnimationFrame(()=>document.querySelector('#g4-word-game-entry')?.scrollIntoView({block:'nearest'}));}
function photoLessonNav(){return '<a class="g4-part-return" href="?lesson='+lesson+'">‹　小節一覧へ</a>';}
function friendsStudy(){
 const route=window.KP_GRADE4_FRIEND;
 if(!route){study();return;}
 back.href='?stage=0#grade4-lesson-0';
 if(photoPart==='hanzi'){
   back.href='?lesson=0';
   const chars=route.workshop.map(([char,py])=>'<button type="button" data-act="photo-char-'+char+'" aria-pressed="false"><strong lang="zh-Hans">'+g4Ruby(char,py)+'</strong></button>').join('');
   show(mapHeader('漢字工房','第1課',icons[0])+
     '<section class="g4-card g4-lesson-chars g4-workshop-stop"><p>この課で習ったことばから、練習する字を選ぼう。</p><div class="g4-lesson-char-choices">'+chars+'</div><div data-photo-char-pad></div><p data-photo-char-status role="status"></p></section>'+photoLessonNav());
   return;
 }
 if(photoPart==='study'){
   const [,,,,a,ja,b,jb]=lessons[0],pilot=window.KP_GRADE4_PHOTO_STUDY;
   const scene={file:'class.webp',alt:'教室で隣り合って授業を受ける小音と小林'};
   const story={title:'教室のひとコマ',note:'小音と小林',lines:[a,b],roles:['小音','小音'],source:friendRecording('dialogue','wav'),cut:1.968};
   back.href='?lesson=0';
   studyCard(pilot.pictureFor(scene,scene),pilot.demoControlsFor(story.title,story.note),
      photoLessonLine(a,ja,0,friendRecording('first'),'一文目')+
      photoLessonLine(b,jb,1,friendRecording('second'),'二文目'),
      lessonWords(friendWords,'「和」は相手をつなぎ、「一起」は一緒にすることを表します。',f=>friendRecording(f)));
   pilot.mountStory(main.querySelector('.g4-photo-learn'),story,stopLessonListen);
   return;
 }
 if(photoPart==='speak'){openSpeaking();return;}
 if(photoPart==='pair'){
   back.href='?lesson=0#g4-friend-game';
   show('<section class="g4-card gh-shell" aria-label="教室のペア探し"><div id="g4-friend-pair"></div></section>'+photoLessonNav());
   route.mount(main.querySelector('#g4-friend-pair'));return;
 }
 if(route.scenes.some(scene=>scene.id===photoPart)){
   sceneSession=true;back.href='?lesson=0';
   startLesson().catch(()=>show(card('練習を開けませんでした。'+link('?lesson=0','小節一覧へ'))));return;
 }
 const records=photoRecords();
 const row=(part,icon,title,note)=>'<li><a href="?lesson=0&amp;part='+part+'"><span class="g4-part-icon" aria-hidden="true">'+icon+'</span><span><strong>'+title+'</strong><small>'+note+'</small></span></a></li>';
 const chars=route.workshop.map(([z,py])=>'<span lang="zh-Hans">'+g4Ruby(z,py)+'</span>').join(' ・ ');
 show(mapHeader('友だちを紹介する','第1課',icons[0])+
 '<section class="g4-card g4-part-menu" aria-label="会話と漢字"><h2>まず学ぶ</h2><ol>'+
 row('study','💬','会話とことば','教室の会話を聞く・ことば '+friendWords.length+'項目')+
 row('speak','🎙','まねして話す','お手本を聞いて録音し、聞き比べる')+
 row('hanzi','✍','漢字工房',chars)+'</ol></section>'+
 '<section class="g4-card g4-part-menu" aria-label="場面練習"><h2>友だちと過ごす一日</h2><p>教室から放課後へ。好きな場面から練習できます。</p><ol>'+
 route.scenes.map(scene=>'<li data-tone="'+scene.tone+'"><a href="?lesson=0&amp;part='+scene.id+'">'+sceneIcon(scene)+'<span><strong>'+escape(scene.name)+'</strong><small>'+escape(scene.cue)+' · '+scene.types.length+'問'+(records[scene.id]?' <span class="g4-part-done">✓ 済</span>':'')+'</small></span></a></li>').join('')+
 '</ol></section>'+theaterEntry()+route.preview()+wordGameEntry());
 restoreWordEntry();
 if(location.hash==='#g4-friend-game')requestAnimationFrame(()=>document.querySelector('#g4-friend-game')?.scrollIntoView({block:'nearest'}));
}
function nextStudy(){
 const route=authoredRoute(),[title,, , ,a,ja,b,jb]=lessons[lesson];
 const href='?lesson='+lesson;
 const linkTo=(part)=>href+'&amp;part='+part;
 back.href='?stage='+stage+'#grade4-lesson-'+lesson;
 if(lesson===5&&photoPart==='study'&&location.hash==='#g4-phone-film'){location.replace(href+'&part=game#g4-phone-film');return;}
 if(photoPart==='study'){
   back.href=href;
   const pilot=window.KP_GRADE4_PHOTO_STUDY;
   const config=window.KP_G4_STUDY_STORIES[lesson];
   const story={...config,lines:[a,b]};
   const wordPath=file=>route.clip?route.clip(file):'g4-next-'+file+'-301.798.mp3';
   const dialogue=photoLessonLine(a,ja,0,wordPath(route.dialogue[0]),'一文目')+
     photoLessonLine(b,jb,1,wordPath(route.dialogue[1]),'二文目');
   studyCard(pilot.pictureFor(...story.frames),pilot.demoControlsFor(escape(story.title),escape(story.note)),
     dialogue,lessonWords(route.vocab,route.glossTip,wordPath));
   pilot.mountStory(main.querySelector('.g4-photo-learn'),story,stopLessonListen);
   return;
 }
 if(photoPart==='hanzi'){
   back.href=href;
   const choices=route.workshop.map(([z,py])=>'<button type="button" data-act="photo-char-'+z+'" aria-pressed="false"><strong lang="zh-Hans">'+g4Ruby(z,py)+'</strong></button>').join('');
   show(mapHeader('漢字工房','第'+(lesson+1)+'課',icons[stage])+
    '<section class="g4-card g4-lesson-chars g4-workshop-stop"><p>字を選んで、なぞってから書こう。</p><div class="g4-lesson-char-choices">'+choices+'</div><div data-photo-char-pad></div><p data-photo-char-status role="status"></p></section>'+photoLessonNav());return;
 }
 const phoneExtra=lesson===5?window.KP_G4_PHONE_FILM:null;
 if(photoPart==='game'&&phoneExtra){
   back.href=href+'#g4-next-game-entry';
   show(mapHeader('電話が鳴ったら','第6課',icons[stage])+
     '<section class="g4-card">'+phoneExtra.markup()+'</section>'+photoLessonNav());
   phoneExtra.mount(main,stopLessonListen);
   return;
 }
 const storyGame=[window.KP_G4_CH3_GAMES,window.KP_G4_CH4_GAMES,window.KP_G4_CH5_GAMES,window.KP_G4_CH6_GAMES,window.KP_G4_CH7_GAMES,window.KP_G4_CH8_GAMES,window.KP_G4_FINAL_STORIES].find(pack=>pack?.title[lesson]);
 const gameInfo=storyGame?.title[lesson]||route.game;
 const game=storyGame??(lesson===5||!route.game?null:lesson<4?window.KP_G4_NEXT_GAME:window.KP_G4_DAILY_GAME);
 if(photoPart==='game'&&game){
   back.href=href+'#g4-next-game-entry';
   show('<section class="g4-card gh-shell"><div id="g4-next-game"></div></section>'+photoLessonNav());
   game.mount(main.querySelector('#g4-next-game'),lesson,route);return;
 }
 if(route.scenes.some(scene=>scene.id===photoPart)){
   sceneSession=true;back.href=href;
   startLesson().catch(()=>show(card('練習を開けませんでした。'+link(href,'小節一覧へ'))));return;
 }
 const records=photoRecords();
 const row=(part,icon,label,note)=>'<li><a href="'+linkTo(part)+'"><span class="g4-part-icon" aria-hidden="true">'+icon+'</span><span><strong>'+label+'</strong><small>'+note+'</small></span></a></li>';
 const chars=route.workshop.map(([z,py])=>'<span lang="zh-Hans">'+g4Ruby(z,py)+'</span>').join(' ・ ');
 show(mapHeader(title,'第'+(lesson+1)+'課',icons[stage])+
  '<section class="g4-card g4-part-menu"><h2>まず学ぶ</h2><ol>'+
  row('study','💬','会話とことば','場面を見て、会話とことばを聞く')+
  row('speak','🎙','まねして話す','お手本を聞いて録音し、聞き比べる')+
  row('hanzi','✍','漢字工房',chars)+'</ol></section>'+
  '<section class="g4-card g4-part-menu"><h2>'+escape(route.arc)+'</h2><p>'+escape(route.intro)+'</p><ol>'+
  route.scenes.map(scene=>'<li data-tone="'+scene.tone+'"><a href="'+linkTo(scene.id)+'">'+sceneIcon(scene)+'<span><strong>'+escape(window.KP_G4_LISTENING_SCENES?.[lesson+1]?.[scene.types[0]]?.title||scene.name)+'</strong><small>'+escape(scene.cue)+' · '+scene.types.length+'問'+(records[scene.id]?' <span class="g4-part-done">✓ 済</span>':'')+'</small></span></a></li>').join('')+'</ol></section>'+theaterEntry()+
  (phoneExtra?'<section class="g4-card g4-next-promo" id="g4-next-game-entry">'+photoArt(route.hero)+'<div><small>おまけ</small><h2>電話が鳴ったら</h2><p>小音とお母さんの会話を、短編で見よう。</p>'+link(linkTo('game'),'短編を見る　›')+'</div></section>':game?'<section class="g4-card g4-next-promo" id="g4-next-game-entry">'+photoArt(route.hero)+'<div><small>おまけゲーム</small><h2>'+escape(gameInfo[0])+'</h2><p>'+escape(gameInfo[1])+'</p>'+link(linkTo('game'),'遊ぶ　›')+'</div></section>':'')+wordGameEntry());
 restoreWordEntry();
 if(location.hash==='#g4-next-game-entry')requestAnimationFrame(()=>document.querySelector('#g4-next-game-entry')?.scrollIntoView({block:'nearest'}));
}
const lessonWords=(words,tip,fixedSource)=>window.KP_GRADE4_STUDY_VOCAB.render(words,tip,fixedSource,lesson+1);
const friendRecording=(file,ext='mp3')=>'./games/exam-support/grade4-friend-lesson/audio/'+file+'.'+ext;
const friendWords=[
 ['同班','tóng bān','同じクラスにいる','tongban'],
 ['和','hé','〜と（人や物をつなぐ）','he'],
 ['每天','měi tiān','毎日','meitian'],
 ['一起','yì qǐ','一緒に','yiqi'],
 ['上课','shàng kè','授業を受ける','shangke']
];
function studyCard(picture,player,dialogue,glossary){
 show(mapHeader('会話とことば','第'+(lesson+1)+'課',icons[stage])+
  '<section class="g4-card g4-photo-learn">'+picture+player+dialogue+glossary+'<hr>'+speakingLink()+'</section>'+photoLessonNav());
}
function study(){
 const [title,word,py,meaning,a,ja,b,jb,,,,,tip]=lessons[lesson];
 back.href='?stage='+stage+'#grade4-lesson-'+lesson;
 const pilot=lesson===1&&window.KP_GRADE4_PHOTO_STUDY;
 const route=window.KP_GRADE4_PHOTO_ROUTE;
 const words=pilot&&window.KP_GRADE4_LESSON2_WORDS;
 const glossary=words?.length?lessonWords(words,tip):
   '<hr><section id="wordCard"><h2><b lang="zh-Hans" >'+g4Ruby(word,py)+'</b></h2><p>'+escape(meaning)+'</p></section><p>'+escape(tip)+'</p>'+button('▶ '+word+'を聞く','word');
 const dialogue=(pilot?pilot.demoControls:button('▶ 会話を聞く','audio'))+(pilot?photoLessonLine(a,ja,0)+photoLessonLine(b,jb,1):line(a,ja)+line(b,jb))+glossary;
 if(!pilot||!route){
   window.KP_COURSE_NARRATION.prefetch([a,b]);
   show(mapHeader(title,'会話を聞いて、気になることばをタップ',icons[stage])+card(dialogue+'<p>お手本を聞いて録音し、聞き比べる</p>'+speakingLink()+button('練習へ','start',true)));
   return;
 }
 if(photoPart==='study'){
   back.href='?lesson=1';
   window.KP_COURSE_NARRATION.prefetch([a,b]);
   studyCard(pilot.picture,pilot.demoControls,
      photoLessonLine(a,ja,0,friendRecording('photo-question-301.786'))+
      photoLessonLine(b,jb,1,friendRecording('photo-reply-301.786')),glossary);
   pilot.mountDemo(main.querySelector('.g4-photo-learn'),stopLessonListen);
   return;
 }
 if(photoPart==='hanzi'){
   back.href='?lesson=1';
   const choices=['戴','镜','旁','边'].map((char,i)=>'<button type="button" data-act="photo-char-'+char+'" aria-pressed="false"><strong lang="zh-Hans" >'+g4Ruby(char,['dài','jìng','páng','biān'][i])+'</strong></button>').join('');
   show(mapHeader('漢字工房','第2課',icons[stage])+
      '<section class="g4-card g4-lesson-chars g4-workshop-stop"><p>練習したい字を選ぼう。筆順を見て、なぞってから書いてみよう。</p><div class="g4-lesson-char-choices">'+choices+'</div><div data-photo-char-pad></div><p data-photo-char-status role="status"></p></section>'+photoLessonNav());
   return;
 }
 const hunt=window.KP_GRADE4_HUNT;
 if(photoPart==='hunt'&&hunt){
   back.href='?lesson=1#g4-hunt-entry';
   show('<section class="g4-card gh-shell" aria-label="小音の写真探偵"><div id="g4-hunt-game"></div></section>'+photoLessonNav());
   hunt.mount(main.querySelector('#g4-hunt-game'));
   return;
 }
 if(route.scenes.some(scene=>scene.id===photoPart)){
   sceneSession=true;
   back.href='?lesson=1';
   startLesson().catch(()=>show(card('練習を開けませんでした。'+link('?lesson=1','小節一覧へ'))));
   return;
 }
 const records=photoRecords();
 show(mapHeader(title,'第2課',icons[stage])+
 '<section class="g4-card g4-part-menu" aria-label="会話と漢字"><h2>まず学ぶ</h2><ol>'+
 '<li><a href="?lesson=1&amp;part=study"><span class="g4-part-icon" aria-hidden="true">💬</span><span><strong>会話とことば</strong><small>写真で会話を聞く・ことば '+(words?.length||1)+'項目</small></span></a></li>'+
 '<li><a href="?lesson=1&amp;part=speak"><span class="g4-part-icon" aria-hidden="true">🎙</span><span><strong>まねして話す</strong><small>お手本を聞いて録音し、聞き比べる</small></span></a></li>'+
 '<li><a href="?lesson=1&amp;part=hanzi"><span class="g4-part-icon" aria-hidden="true">✍</span><span><strong>漢字工房</strong><small><span lang="zh-Hans">戴</span> ・ <span lang="zh-Hans">镜</span> ・ <span lang="zh-Hans">旁</span> ・ <span lang="zh-Hans">边</span></small></span></a></li></ol></section>'+
 '<section class="g4-card g4-part-menu" aria-label="場面練習"><h2>写真探偵のミッション</h2><p>好きな場面から。区切りごとに終われます。</p><ol>'+
 route.scenes.map(scene=>'<li data-tone="'+scene.tone+'"><a href="?lesson=1&amp;part='+scene.id+'">'+sceneIcon(scene)+'<span><strong>'+escape(scene.name)+'</strong><small>'+escape(scene.cue)+' · '+scene.types.length+'問'+(records[scene.id]?' <span class="g4-part-done">✓ 済</span>':'')+'</small></span></a></li>').join('')+'</ol></section>'+theaterEntry()+(hunt?.preview()||'')+wordGameEntry());
 restoreWordEntry();
 if(location.hash==='#g4-hunt-entry')requestAnimationFrame(()=>document.querySelector('#g4-hunt-entry')?.scrollIntoView({block:'nearest'}));
}
const hasVocabRecording=word=>!!window.KP_COURSE_CLIPS?.[word];
const vocabAudioLabel=word=>hasVocabRecording(word)?'▶ 録音':'▶ 端末音声';
function vocabulary(){
 back.href='?stage='+chapterWords;
 const words=grade4Vocabulary[chapterWords];
 const labels=['意味を選ぶ','音を聞き分ける','簡体字を書く'];
 const groups=Array.from({length:Math.ceil(words.length/7)},(_,group)=>{
   const start=group*7;
   const rows=words.slice(start,start+7);
   const examples=[grade4VocabularyContexts[chapterWords],...grade4SentenceLessons[chapterWords]]
     .filter((example,index)=>index===group);
   return card('<h2>'+markZh(rows[0][0],'g4-inline-chinese')+' 〜 '+markZh(rows.at(-1)[0],'g4-inline-chinese')+'</h2>'+
     '<dl class="g4-vocab">'+rows.map(([word,reading,meaning],index)=>'<div><dt><b lang="zh-Hans" >'+g4Ruby(word,reading)+'</b></dt><dd>'+escape(meaning)+'</dd>'+
       '<button type="button" data-act="word-say-'+encodeURIComponent(word)+'" data-vocab-word="1" data-vocab-label="'+escape(vocabAudioLabel(word))+'" aria-label="'+escape(word+'：'+vocabAudioLabel(word))+'">'+escape(vocabAudioLabel(word))+'</button><details><summary>例文</summary>'+line(grade4WordExamples[chapterWords][start+index],'')+button('▶ 例文を聞く','say-'+encodeURIComponent(grade4WordExamples[chapterWords][start+index]))+'</details></div>').join('')+'</dl><p class="g4-vocab-audio-status" role="status" aria-live="polite"></p>'+
     examples.map(([word,zh,ja,tip])=>'<div class="g4-reading"><h3>'+markZh(word,'g4-inline-chinese')+' の使い方</h3>'+
       line(zh,ja)+button('▶ 例文を聞く','say-'+encodeURIComponent(zh))+'<p>'+escape(tip)+'</p></div>').join('')+
     '<div class="g4-vocab-actions">'+labels.map((label,mode)=>button(label,'vocab-'+start+'-'+mode)).join('')+'</div>');
 });
 const recorded=words.filter(([w])=>hasVocabRecording(w)).length;
 show(mapHeader('ことばの教室',stages[chapterWords]+' · '+words.length+'語',icons[chapterWords])+
   card('<p>収録音声 '+recorded+' / '+words.length+'語。未収録の語は端末音声（参考）と表示します。<br><a href="./assets/audio/course-lessons/grade4-vocab-recordings-credits.html">単語音声の出典・ライセンス</a></p>')+groups.join(''));
}
function examMap(){
 back.href='./grade4.html';
 show(mapHeader('4級の模擬試験','リスニング20問・筆記40問', '🎯')+
   card('<p>各科目100点。リスニングは収録済み音声を再生します。応答問題は音声の選択肢、文章問題は文字の選択肢です。筆記の文章読解は5つの空欄と内容理解の6問をまとめて解きます。日中翻訳は解答例を見て自分で採点します。</p>'+
     grade4MockReadings.map((_,index)=>link('?mock='+index,'模擬試験 第'+(index+1)+'回')).join('')));
}
const types=['読解','ピンイン','語の意味','漢字を書く','聞き取り','日本語から中国語へ','読解','聞き取り','ことばの運用','語順','聞き取り','読解'];
types.push('まとまりのある読解','まとまりのある聴解','別の場面で使う','一文を組み立てる');
const challenge=indexParam('challenge',stages.length);
const key=(i,t)=>'grade4:'+i+':'+t;
function getKey(key){
 if(typeof key!=='string')return false;
 const parts=key.split(':');
 if(parts[0]!=='grade4'||!parts.slice(1).every(part=>/^(0|[1-9]\d*)$/.test(part)))return false;
 const [,a,b,c,d]=parts.map(Number);
 if(parts.length===3)return a<lessons.length&&(b<types.length||(a===1&&Object.hasOwn(window.KP_GRADE4_PHOTO_ROUTE?.additions||{},b)||Object.hasOwn(authoredRoute(a)?.questions||{},b)));
 if(parts.length===4&&c===13)return a<stages.length&&b<chapterChallengeCount(a);
 if(parts.length===4&&c===14)return a<grade4RecordedShort.length&&b<20;
 if(parts.length===4&&c===15)return a<grade4ReadingGroups.length&&b>=50&&b<56;
 if(parts.length===4)return a<mockPapers.length&&b<mockPapers[a].length&&(c===10||c===12);
 return parts.length===5&&a<grade4Vocabulary.length&&b<grade4Vocabulary[a].length&&c<3&&d===11;
}
const missed=new Set();
let queue=[],position=0,score=0,answered=false,reviewing=false,baseTotal=0,baseScore=0,starting=false;
const lessonTypes=[0,1,2,3,4,5,8,9,10,11];
async function startLesson(){
 if(starting)return;starting=true;
 const start=main.querySelector('[data-act="start"]');if(start)start.disabled=true;
 try{
 const route=sceneRoute();
 const selected=sceneSession&&route?.scenes.find(s=>s.id===photoPart);
 queue=(selected?selected.types:route?route.types:lessonTypes).map(t=>key(lesson,t));baseTotal=selected?selected.types.filter(t=>scoreTypes().includes(t)).length:lessonTypes.length;baseScore=0;
 const engine=window.KP_ADAPTIVE_PRACTICE;
 if(!route&&engine&&lesson>0){
 const completed=Array.from({length:lesson},(_,i)=>i).filter(i=>progress?.done(Math.floor(i/4),i%4+1));
 if(completed.length){
 const previous=completed[completed.length-1];
 const prior=lessonTypes.map(t=>key(previous,t)),valid=new Set(completed.flatMap(i=>lessonTypes.map(t=>key(i,t))));
 const rows=await engine.rows('grade4');
 const related={0:11,1:10,2:11,3:2,4:11,5:9,8:9,9:8,10:11,11:10};
 queue.push(...engine.select({fixed:queue,rows,previous:mix(prior),eligible:k=>valid.has(k),variants:k=>{const [,i,t]=k.split(':').map(Number);return related[t]===undefined?[]:[key(i,related[t])];},limit:3}));
 }
 }question();}finally{starting=false;if(start?.isConnected)start.disabled=false;}
}
const mix=items=>{const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function vocabularyExercise(stage,index,mode){
 const words=grade4Vocabulary[stage];
 const [word,reading,meaning]=words[index];
 const peers=[words[(index+3)%words.length],words[(index+8)%words.length],words[(index+13)%words.length]];
 const tip=word+'（'+reading+'）＝ '+meaning;
 if(mode===0)return {label:'語の意味',prompt:'このことばの意味は？',body:'<p class="g4-cn">'+escape(word)+'</p>',choices:[meaning,...peers.map(row=>row[2])],tip};
 if(mode===1){const recorded=hasVocabRecording(word);return {label:recorded?'録音・聞き取り':'端末音声・参考練習',prompt:'聞こえたことばを選ぼう',audio:word,recordingParts:recorded?[word]:null,choiceZh:true,choices:[word,...peers.map(row=>row[0])],tip};}
 return {label:'漢字を書く',prompt:'簡体字で書いてみよう',body:'<p>'+escape(reading)+' ／ '+escape(meaning)+'</p>',word,tip};
}
function exercise(k){
 const parts=k.split(':');
 if(parts.length===4&&parts[3]==='13')return chapterChallengeQuestion(Number(parts[1]),Number(parts[2]));
 if(parts.length===4&&parts[3]==='14')return recordedMockQuestion(Number(parts[1]),Number(parts[2]));
 if(parts.length===4&&parts[3]==='15')return mockReadingQuestion(Number(parts[1]),Number(parts[2]));
 const authored=parts.length===3&&authoredRoute(Number(parts[1]))?.questions[parts[2]];
 if(authored){
   const body=authored.lines?'<div class="g4-reading">'+authored.lines.map(text=>line(text,'')).join('')+'</div>':
    authored.hint?'<p>'+escape(authored.hint)+'</p>':authored.translation?'<p>「'+escape(authored.translation)+'」を中国語で書きましょう。</p>':'';
   return {...authored,body};
 }
 if(parts.length===3&&parts[1]==='0'&&params.get('layout')!=='classic'&&window.KP_GRADE4_FRIEND?.questions[parts[2]]){
   const q=window.KP_GRADE4_FRIEND.questions[parts[2]];
   return q.lines?{...q,body:'<div class="g4-reading">'+q.lines.map(text=>line(text,'')).join('')+'</div>'}:q;
 }
 if(parts.length===4){const old=(parts[3]==='10'?legacyPapers:mockPapers)[Number(parts[1])][Number(parts[2])];return Number(parts[2])<20?{...old,label:'旧問題・端末読み上げ'}:old;}
 if(parts.length===5)return vocabularyExercise(...parts.slice(1,4).map(Number));
 return lessonExercise(k);
}
// Chapter 1, lesson 2: test the same skills in new situations without replaying
// the model conversation. Keep the practice type and saved keys unchanged.
function photoTransferQuestion(type){
 switch(type){
  case 0: return {art:'library',label:'読解',prompt:'地図を持っているのは誰？',readAloud:'小林在图书馆门口等我。小林旁边那个拿着地图的人是小王。拿着书的人是老师。',
   body:'<div class="g4-reading g4-transfer-reading"><small>図書館で待ち合わせ</small>'+
    line('小林在图书馆门口等我。','')+line('小林旁边那个拿着地图的人是小王。','')+line('拿着书的人是老师。','')+'</div>',
   choices:['王さん','林さん','先生','話している人'],tip:'「拿着地图的人」は地図を持っている人。本文では、その人を「小王」と紹介しています。'};
  case 1: return {label:'ピンイン・発音',prompt:'抜けたピンインを選ぼう',compactPinyin:true,fixedListen:'grade4-photo-listen-pangbian-301.773.mp3',
   body:'<div class="g4-py-example"><span lang="zh-Hans">旁边</span><span>páng <b aria-label="空欄">＿＿</b></span></div>',audio:'旁边',
   choices:['biān','piān','biǎn','biàn'],tip:'páng は上がる第2声、biān は高く平らな第1声。'};
  case 2: return {art:'dog',label:'ことばの意味',prompt:'犬はどこにいる？',body:line('小狗在沙发旁边。',''),
   choices:['ソファのすぐそば','ソファの下','ソファの上','ソファの前'],example:'旁边',tip:'ソファのすぐそば。前・上・下とは区別しましょう。'};
  case 4: return {revealArt:'umbrella',label:'聞き取り',prompt:'聞こえた内容に合う案内を選ぼう',body:'<p class="g4-scene-hint">雨宿りした店で、傘の場所を聞こう。</p>',audio:'雨伞在椅子旁边。',fixedListen:'grade4-photo-listen-umbrella-301.773.mp3',
   choices:['傘は椅子のそば','傘は机のそば','かばんは椅子のそば','傘は椅子の下'],tip:'「雨伞」は傘。「椅子旁边」は椅子のそば。物と場所の両方を聞き取ります。'};
  case 5: return {art:'station',label:'日文中訳・記述',handwrite:true,prompt:'駅で待っている人を、一文で説明しよう',
   body:'<p>「切符売り場の窓口のそばに立っている人は、私のクラスメートです。」を中国語にしましょう。</p>',
   model:'站在售票窗口旁边的人是我的同学。',
   tip:'「站在售票窗口旁边」が「人」を説明します。「售票窗口旁边站着的人是我同学。」のような言い方もできます。意味と語順を見比べましょう。'};
  case 8: return {choiceZh:true,grammarParticles:true,label:'文法・空欄',prompt:'空欄に合う一字は？',body:line('拿着车票＿＿人在门口等我。',''),
   choices:['的','得','地','了'],complete:'拿着车票的人在门口等我。',answerListen:'grade4-cloze-ticket-301.792.mp3',tip:'「切符を持っている」という説明と「人」の間に「的」を入れます。'};
  case 9: return {art:'album',label:'語順',prompt:'「白い服を着ている人は入口にいます。」',words:['穿白衣服','的','人','在','门口'],
   tip:'どんな人かを先に。「穿白衣服＋的＋人」と組み立ててから、場所を続けます。',solution:'穿白衣服的人在门口。',answerListen:'grade4-order-album-301.792.mp3'};
  case 10: return {label:'聞き取り',prompt:'腕時計と地図は、それぞれどこにある？',audio:'我的手表在照片旁边，地图在电脑下面。',fixedListen:'grade4-photo-listen-watch-301.773.mp3',
   choices:['腕時計：写真のそば ／ 地図：パソコンの下','腕時計：パソコンの下 ／ 地図：写真のそば','腕時計：写真の下 ／ 地図：パソコンのそば','腕時計：パソコンのそば ／ 地図：写真の下'],
   tip:'「手表在照片旁边」で腕時計の場所、「地图在电脑下面」で地図の場所が分かります。'};
  case 11: return {art:'station',label:'読解',prompt:'窓口のそばにいるのはどちら？',readAloud:'穿绿衣服的人在门口。正在找车票的人在窗口旁边。',
   body:'<div class="g4-reading g4-transfer-reading"><small>駅の入口で</small>'+line('穿绿衣服的人在门口。','')+line('正在找车票的人在窗口旁边。','')+'</div>',
   choices:['切符を探している人','緑の服を着ている人','どちらも窓口のそば','どちらも入口'],tip:'「窗口旁边」は窓口のそば。「门口」は入口。場所と人物の特徴を結びつけます。'};
  default: return null;
 }
}
// Chapter challenge keys are separate from lesson question IDs (and from mocks).
// The old keys remain intact for previous review records.
const chapterChallengeKey=(chapter,index)=>'grade4:'+chapter+':'+index+':13';
const chapterOldCount=chapter=>2+grade4ChapterReading[chapter][2].length;
const chapterChallengeCount=chapter=>chapterOldCount(chapter)+grade4ChapterListening[chapter][2].length;
function chapterChallengeQuestion(chapter,index){
 const oldCount=chapterOldCount(chapter);
 if(index>=oldCount){
   const [title,parts,questions]=grade4ChapterListening[chapter];
   const step=index-oldCount,[prompt,...answer]=questions[step];
   return {label:'章末・応用聴解',prompt,
     body:'<div class="g4-reading"><small>'+escape(title)+'</small><p class="g4-explanation">収録音声を聞いて答えましょう。全'+questions.length+'問、'+(step+1)+'問目です。</p></div>',
     audio:parts.join(''),recordingParts:parts,choices:answer.slice(0,4),choiceZh:true,tip:answer[4],
     transcript:(step===questions.length-1||reviewing)?parts.join(''):null};
 }
 const row=stories[chapter], passage=row[1];
 // A listening exercise must have an exact indexed project recording.
 // Keep both legacy comprehension questions, but use written comprehension
 // when an exact complete recording has not been supplied.
 if(index<2){
   const at=index===0?7:2;
   const recorded=index===0&&!!window.KP_COURSE_CLIPS?.[passage];
   return {label:recorded?'章末・聴解':'章末・読解',prompt:row[at],
     body:recorded?'<p class="g4-explanation">録音を聞いて、内容に合う答えを選びましょう。</p>':
     '<div class="g4-reading g4-transfer-reading"><small>'+escape(row[0])+'</small>'+line(passage,'')+'</div>',
     audio:recorded?passage:null,recordingParts:recorded?[passage]:null,choices:row.slice(at+1,at+4),choiceZh:true,tip:row[at+4],transcript:recorded?passage:null};
 }
 const [title,text,questions]=grade4ChapterReading[chapter];
 const [prompt,...answer]=questions[index-2];
 return {label:'章末・応用読解',prompt,body:'<div class="g4-reading g4-transfer-reading"><small>'+escape(title)+'</small>'+line(text,'')+'</div>',
   choices:answer.slice(0,4),choiceZh:true,tip:answer[4]};
}
function lessonExercise(k){
 const [,ix,tx]=k.split(':');const i=Number(ix),t=Number(tx);
 if(i===1){
  const extra=window.KP_GRADE4_PHOTO_ROUTE?.additions[t];
  if(extra)return {...extra,body:extra.lines?'<div class="g4-reading">'+extra.lines.map(s=>line(s,'')).join('')+'</div>':extra.body};
  const q=photoTransferQuestion(t);if(q)return q;
 }
 const [title,w,p,m,a,ja,b,jb,prompt,yes,no,other,tip]=lessons[i];
 if(t===10||t===11){const peers=[lessons[(i+1)%lessons.length],lessons[(i+7)%lessons.length]];const choices=[...new Set([ja,jb,...peers.map(r=>r[5])])];return {label:t===10?'聞き取り':'読解',prompt:t===10?'音声に合う日本語を選ぼう':'文の意味を選ぼう',audio:t===10?a:null,body:t===11?line(a,''):'',choices,tip:a+' ／ '+ja};}
 if(t===9){const [prompt,...words]=sentenceOrder[i];return {prompt,words,tip,solution:words.join('')};}
 if(t===8){const [sentence,yes,no,other,tip]=transfer[i];return {prompt:'空欄に合うことばは？',body:line(sentence,''),choiceZh:true,choices:[yes,no,other],complete:sentence.replace(/＿{2,}|_{2,}/,yes),tip};}
 if(t>=6){
   const story=stories[Math.floor(i/4)],at=t===6?2:7;
   return {prompt:story[at],body:t===6?line(story[1],''):'',audio:t===7?story[1]:null,choices:story.slice(at+1,at+4),tip:story[at+4],transcript:story[1]};
 }
 const peers=[lessons[(i+1)%lessons.length],lessons[(i+7)%lessons.length]];
 if(t===0)return {prompt:i>=24?'最初の文の意味は？':prompt,body:'<div class="g4-reading"><small>会話を読もう · ことばをタップすると意味が見られます</small>'+line(a,'')+line(b,'')+'</div><h3>答えをひとつ選ぼう</h3>',choices:[yes,no,other],tip};
 if(t===1||t===2){const col=t===1?2:3;return {prompt:t===1?'このことばの読み方は？':'このことばの意味は？',body:'<p class="g4-cn">'+escape(w)+'</p>',choices:[lessons[i][col],...(t===1?toneChoices[i]:peers.map(r=>r[col]))],tip:w+'（'+p+'）＝ '+m+'。'+tip};}
 if(t===3)return {prompt:'簡体字で書いてみよう',body:'<p>'+p+' ／ '+m+'</p>',word:w,tip:w+'（'+p+'）＝ '+m};
 if(t===4)return {prompt:'音声に合う日本語を選ぼう',audio:b,choices:[jb,...peers.map(r=>r[7])],tip:b+' ／ '+jb};
 return {prompt:'日本語に合う中国語を一字ずつ書こう',body:'<p>'+ja+'</p>',word:a,tip};
}
function buildMock(round){
 const start=round*10;
 const fromLesson=(offset,type)=>lessonExercise(key((start+offset)%lessons.length,type));
 const replies=grade4MockReplies.slice(start,start+10).map(([audio,...row])=>({
   label:'リスニング・応答',prompt:'最も自然な返事を選ぼう',audio,choices:row.slice(0,4),tip:row[4],transcript:audio,points:5
 }));
 const listeningTexts=stories.map((row,i)=>[row[0],row[1],[2,7].map((at,j)=>[
   ...row.slice(at,at+4),grade4ListeningDistractors[i][j],row[at+4]
 ])]).concat(grade4MockExtraListening);
 const passages=listeningTexts.slice(round*5,round*5+5).flatMap(([,audio,questions])=>
   questions.map(([prompt,...row])=>({label:'リスニング・文章',prompt,audio,choices:row.slice(0,4),tip:row[4],transcript:audio,points:5})));
 const shortWritten=[1,8,9].flatMap((type,section)=>Array.from({length:10},(_,i)=>{
   const q=fromLesson(i+section*5,type);
   const lessonIndex=(start+i+section*5)%lessons.length;
   if(type===1){
     const extra=grade4PinyinDistractors[lessonIndex];
     q.choices.push(q.choices.includes(extra)?q.choices[0].normalize('NFD').replace(/[\u0300-\u0304\u030c]/g,'').normalize('NFC'):extra);
   }
   if(type===8)q.choices.push(grade4ClozeDistractors[lessonIndex]);
   return {...q,label:['筆記・ピンインと声調','筆記・文法','筆記・語順'][section],points:2};
 }));
 const [,reading,questions]=grade4MockReadings[round];
 const comprehension=questions.map(([prompt,...row],i)=>({
   label:'筆記・文章読解',prompt,body:line(reading,''),choices:row.slice(0,4),tip:row[4],points:i===3||i===5?4:3
 }));
 const translation=Array.from({length:4},(_,i)=>({...fromLesson(4+i,5),label:'筆記・日中翻訳',points:5}));
 return [...replies,...passages,...shortWritten,...comprehension,...translation];
}
const legacyPapers=grade4MockReadings.map((_,i)=>buildMock(i));
function tonePattern(reading){
 const marks='̄́̌̀';
 return [...reading.normalize('NFD')].filter(c=>marks.includes(c)).map(c=>marks.indexOf(c)+1).join('・');
}
function examPaper(round){
 const questions=legacyPapers[round].map(q=>({...q}));
 const tones=new Map();
 for(const row of grade4Vocabulary.flat()){
   const pattern=tonePattern(row[1]);
   if([...row[0]].length!==2||pattern.length!==3)continue;
   if(!tones.has(pattern))tones.set(pattern,[]);
   tones.get(pattern).push(row);
 }
 const groups=[...tones.values()].filter(g=>g.length>=6);
 for(let i=0;i<5;i++){
   const j=round*5+i, same=groups[j%groups.length],other=groups[(j+1)%groups.length];
   const rows=[other[j%other.length],...Array.from({length:3},(_,n)=>same[(j+n)%same.length])];
   questions[20+i]={prompt:'声調の組み合わせが異なる語はどれ？',label:'筆記・声調',choices:rows.map(r=>r[0]),points:2,
     tip:rows.map(([w,py])=>w+' '+py+'（'+tonePattern(py)+'）').join(' ／ ')};
   const item=round*10+i;
   const row=lessons[item];
   questions[40+i]={prompt:'日本語と同じ意味の文は？',body:'<p>'+escape(row[5])+'</p>',label:'筆記・文の選択',points:2,
    choices:[row[4],...([1,5,9].map(n=>lessons[(item+n)%lessons.length][4]))],tip:row[12]};
 }
 grade4LongListening[round].forEach(([audio,...items],group)=>items.forEach((item,i)=>{
   const [prompt,...choices]=item.split('|');
   questions[10+group*5+i]={audio,prompt,choices,transcript:audio,label:'リスニング・文章',points:5,tip:'本文の手がかりを確認しましょう。'+choices[0]};
 }));
 grade4ReadingGaps[round].forEach(([correct,phrase,a,b,c,tip],i)=>{
   const passage=grade4MockReadings[round][1];
   const masked=passage.replace(phrase,phrase.replace(correct,'＿＿'));
   if(masked===passage)throw Error('Missing passage phrase: '+phrase);
   questions[50+i]={label:'筆記・文章読解',prompt:'前後を読んで空欄に合う語を選ぼう',body:line(masked,''),choiceZh:true,choices:[correct,a,b,c],points:questions[50+i].points,tip};
 });
 // Keep the original legacyPapers and review keys. Only the current mock paper's
 // four written translation items use an independent textarea/handwriting answer.
 grade4MockTranslations[round].forEach((t,i)=>{
   const points=questions[56+i].points;
   questions[56+i]={label:'筆記・日中翻訳',prompt:'日本語を中国語に訳しましょう',
     body:'<p lang="ja">'+escape(t.ja)+'</p><p class="g4-explanation">まず自分で一文を書いてから、解答例と見比べましょう。</p>',
     model:t.model,translationAlternates:t.alternates,handwrite:true,tip:t.tip,points};
 });
 questions.slice(0,20).forEach(q=>q.audioChoices=true);
 return questions;
}
const mockPapers=legacyPapers.map((_,round)=>examPaper(round));
// Preserve legacy review keys; use distinct revisions for recorded listening
// and the six new grouped reading questions. Other written keys are unchanged.
const mockKey=(round,index)=>'grade4:'+round+':'+index+':'+(index<20?14:index>=50&&index<56?15:12);
// Compute all five gap offsets against the SAME unmodified original passage, not
// against previous replacements. This also checks anchor uniqueness and ordering.
const mockReadingNumbers=['1','2','3','4','5','6'];
function mockReadingPassage(round){
 const original=grade4MockReadings[round][1],gaps=grade4ReadingGroups[round].gaps;
 const offsets=gaps.map(([correct,anchor])=>{
   const start=original.indexOf(anchor),within=anchor.indexOf(correct);
   if(start<0||start!==original.lastIndexOf(anchor)||within<0||within!==anchor.lastIndexOf(correct))throw Error('Invalid reading gap anchor');
   return {start:start+within,length:correct.length};
 });
 let pos=0,masked='';
 offsets.forEach(({start,length},i)=>{
   if(start<pos)throw Error('Overlapping or out-of-order reading gaps');
   masked+=escape(original.slice(pos,start))+'<span class="g4-mock-gap" aria-label="空欄'+(i+1)+'">'+mockReadingNumbers[i]+'</span>';
   pos=start+length;
 });
 return masked+escape(original.slice(pos));
}
function mockReadingQuestion(round,index){
 const n=index-50,group=grade4ReadingGroups[round];
 const entry=n<5?group.gaps[n]:group.match;
 const choices=n<5?[entry[0],...entry.slice(2,5)]:entry.slice(0,4),tip=entry[n<5?5:4];
 return {label:'筆記・文章読解',prompt:n<5?'空欄（'+mockReadingNumbers[n]+'）に合うことばを選ぼう':'本文の内容と一致するものを選ぼう',
  body:'<div class="g4-mock-passage"><small>'+escape(grade4MockReadings[round][0])+' · 共通の文章 1〜6</small><p lang="zh-Hans" class="g4-mock-text">'+mockReadingPassage(round)+'</p></div>',
  choiceZh:true,choices,tip,points:mockPapers[round][index].points,mockReading:{round,n}};
}
const mockReadingAttempts=new Map();
function mockReadingGroupResult(round){
 const rows=Array.from({length:6},(_,n)=>{
   const q=mockReadingQuestion(round,n+50),a=mockReadingAttempts.get(n);
   return '<li class="'+(a?.ok?'correct':'incorrect')+'"><strong>'+mockReadingNumbers[n]+' '+(a?.ok?'正解':'不正解')+'</strong>'+
    '<p lang="zh-Hans">あなたの答え：'+escape(a?.selected??'—')+'</p><p lang="zh-Hans">正解：'+escape(q.choices[0])+'</p>'+explain(q)+'</li>';
 });
 const total=[...mockReadingAttempts.values()].reduce((sum,a)=>sum+(a.ok?a.points:0),0);
 return '<section class="g4-mock-reading-result" aria-label="文章読解の解答と解説"><h3>文章読解の結果　'+total+' / 20点</h3>'+
  '<details open><summary>完成した文章</summary><p class="g4-mock-text" lang="zh-Hans">'+escape(grade4MockReadings[round][1])+'</p></details><ol>'+rows.join('')+'</ol></section>';
}
function recordedMockQuestion(round,index){
 if(index<10){
   const [prompt,...row]=grade4RecordedShort[round][index];
   return {label:'リスニング・応答',prompt:'最も自然な返事を選ぼう',
     body:'<p class="g4-explanation">質問・返事1〜4を順に聞いて選びましょう。</p>',
     audio:prompt,recordingParts:[prompt],audioChoices:true,choiceZh:true,
     choices:row.slice(0,4),tip:row[4],transcript:prompt,points:5};
 }
 const group=Math.floor((index-10)/5),item=(index-10)%5;
 const entry=grade4RecordedLong[round][group];
 const [prompt,...row]=entry.items[item];
 return {label:'リスニング・文章',prompt,
   body:'<p class="g4-explanation">録音を聞き、内容に合う答えを選びましょう。選択肢は文字で表示します。</p>',
   audio:entry.parts.join(''),recordingParts:entry.parts,choices:row.slice(0,4),choiceZh:true,
   tip:row[4],transcript:(item===4||reviewing)?entry.parts.join(''):null,points:5};
}
const vocabularyKey=(stage,index,mode)=>'grade4:'+stage+':'+index+':'+mode+':11';
const sectionScores={listening:0,written:0};
let currentOptions=[],finishTimer,finishing=false;
function lessonReadingControls(root,lineAudio){
 if(!root||paper>=0||chapterWords>=0||challenge>=0||!/^grade4:\d+:\d+$/.test(queue[position]||''))return;
 root.querySelectorAll('.pre4-lookup-sentence').forEach(lineEl=>{
   const sentence=(lineEl.dataset.g4Raw||lineEl.textContent)?.trim();
   if(!sentence||lineEl.closest('.g4-transfer-reading')||/＿＿/.test(sentence)||
      !/[。！？]/.test(sentence)||lineEl.parentElement.querySelector('[data-act="practice-line-audio"]'))return;
   const b=document.createElement('button');b.type='button';b.className='g4-practice-line-audio';
   b.dataset.act='practice-line-audio';b.dataset.speak=sentence;b.textContent='▶ 文を聞く';
   if(lineAudio&&Object.hasOwn(lineAudio,sentence))b.dataset.fixedFile=lineAudio[sentence];
   const status=document.createElement('span');status.className='g4-practice-line-status';status.setAttribute('role','status');
   lineEl.after(b,status);
 });
}
function question(){
 clearTimeout(finishTimer);finishing=false;
 const k=queue[position],q=exercise(k);answered=false;
 const scene=currentPhotoScene(k);
 const setup=scene&&q.label==='聞き取り'?window.KP_G4_LISTENING_SCENES?.[lesson+1]?.[Number(k.split(':')[2])]:null;
 const sceneHint=setup?.caption?'<p class="g4-scene-hint">'+escape(setup.caption)+'</p>':'';
 const prefix=label=>scene?sceneHeader(scene,label,setup?.title):'<small>'+escape(label)+' · '+(position+1)+' / '+queue.length+(baseTotal&&!reviewing&&position>=baseTotal?' · おさらい':'')+'</small>';
 const questionCard=body=>scene?'<section class="g4-card g4-scene-question">'+body+'</section>':card(body);
 if(q.words){
   show(questionCard(prefix(q.label||'一文を組み立てる')+'<h2>'+escape(q.prompt)+'</h2>'+photoArt(q.art)+'<p>ことばをドラッグ、または順番にタップ</p><div id="g4slots"></div><hr><div id="g4bank"></div>'+button('答え合わせ','order',true)+'<div id="feedback" aria-live="polite"></div>'));
   const submit=main.querySelector('[data-act="order"]');
   let order;
   const builder=window.KP_SENTENCE_TILES({words:q.words,bank:mix(q.words.map((_,i)=>i)),slots:main.querySelector('#g4slots'),choices:main.querySelector('#g4bank'),onChange(values){order=values;submit.disabled=values.includes(null);}});
   submit.onclick=()=>{if(order.includes(null)||answered)return;builder.lock();grade([q.words,...(q.orderAlternates||[])].some(answer=>order.length===answer.length&&order.every((v,i)=>q.words[v]===answer[i])));};
   return;
 }
 currentOptions=q.choices?mix(q.choices):[];
 const noHint=q.compactPinyin||!!q.mockReading||/ピンイン|読み方|声調/.test(q.prompt+' '+(q.label||''));
 const option=(v,j)=>{
   if(q.mapChoices)return '<button type="button" data-act="pick'+j+'" class="g4-scene-map-choice">'+v.split(' ／ ').map(s=>'<span>'+escape(s)+'</span>').join('')+'</button>';
   if(!q.audioChoices&&zhChoices(k,q))return '<button type="button" data-act="pick'+j+'" data-g4-chinese="'+escape(v)+'" lang="zh-Hans"'+
      (q.grammarParticles?' data-g4-reading="'+escape(grammarParticles[v])+'"':'')+'>'+escape(v)+'</button>';
   return button(q.audioChoices?'選択肢 '+(j+1):v,'pick'+j);
 };
 const input=q.word?'<div id="g4write"></div>':currentOptions.length?'<div class="choices'+(q.compactPinyin?' g4-py-choices':q.mapChoices?' g4-scene-map-choices':'')+'">'+currentOptions.map(option).join('')+'</div>':'<textarea aria-label="中国語の答え" lang="zh" id="response"></textarea>'+button(q.model?'解答例と見比べる':'答え合わせ','check',true);
 show(questionCard(prefix(q.label||types[Number(queue[position].split(':')[2])])+'<h2>'+escape(q.prompt)+'</h2>'+photoArt(q.art)+sceneHint+(noHint?'<div data-g4-py-muted>'+(q.body||'')+'</div>':q.body||'')+(q.fixedListen?'<button type="button" data-act="listen" class="g4-fixed-listen" data-listen-state="idle">▶ 聞く</button><p class="g4-fixed-listen-status" role="status"></p>':q.recordingParts?button('▶ 録音を聞く','listen')+'<p class="g4-fixed-listen-status" role="status" aria-live="polite"></p>':q.audio?button('▶ 聞く','listen'):'')+(q.readAloud?button('▶ 本文を聞く','read-passage')+'<p class="g4-read-status" role="status"></p>':'')+((noHint&&(q.label?.includes('声調')||q.mockReading))?'<div data-g4-py-muted>'+input+'</div>':input)+'<div id="feedback" aria-live="polite"></div>'));
 lessonReadingControls(main,q.lineAudio);
 if(q.handwrite)window.KP_GRADE4_INK?.mount(main.querySelector('#response'));
 if(q.word)window.KP_HANDWRITE(main.querySelector('#g4write'),q.word,ok=>grade(ok));
}
function lessonAnswerSentence(k,q){
 if(paper>=0||chapterWords>=0||challenge>=0||!/^grade4:\d+:\d+$/.test(k))return '';
 const text=q.complete||q.solution||'';
 return text&&!/[。！？]$/.test(text)?text+'。':text;
}
let pendingWrite=Promise.resolve(true);
function grade(ok,selectedIndex){
 if(answered)return;answered=true;stopLessonListen();
 const k=queue[position],q=exercise(k),sentence=lessonAnswerSentence(k,q);
 if(q.recordingParts)window.KP_COURSE_NARRATION.stop();
 const autoRead=!!(sentence&&q.answerListen);
 const deferReading=!!q.mockReading&&paper>=0&&!reviewing;
 if(!autoRead&&!deferReading){if(ok)window.KP_AUDIO_SESSION?.playCorrectAnswer?.();else window.KP_WRONG_ANSWER_SOUND?.play();}
 if(ok){score++;if(baseTotal&&!reviewing&&(sceneSession||lesson===1&&window.KP_GRADE4_PHOTO_ROUTE?scoreTypes().includes(Number(k.split(':')[2])):position<baseTotal))baseScore++;missed.delete(k);if(paper>=0&&!reviewing)sectionScores[position<20?'listening':'written']+=q.points;}else missed.add(k);
 if(deferReading){
   const {round,n}=q.mockReading;
   mockReadingAttempts.set(n,{ok,points:q.points,selected:currentOptions[selectedIndex]});
   main.querySelectorAll('.choices button').forEach((b,i)=>{b.disabled=true;if(i===selectedIndex){b.classList.add('g4-mock-selected');b.setAttribute('aria-pressed','true');}});
   const feedback=main.querySelector('#feedback');
   feedback.innerHTML=n===5?mockReadingGroupResult(round)+button('次へ','next',true):
    '<div class="g4-mock-answer-saved" role="status">回答しました（'+(n+1)+' / 6）。6問すべて解いてから、解答と解説を確認できます。</div>'+button('次へ','next',true);
   feedback.scrollIntoView({block:'nearest'});
   const api=window.KP_ACCOUNT_API;if(api?.recordPracticeAttempt)pendingWrite=pendingWrite.then(()=>api.recordPracticeAttempt(k,'grade4',ok)).catch(()=>false);
   return;
 }
 if(q.choices){main.querySelectorAll('.choices button').forEach((b,i)=>{const right=currentOptions[i]===q.choices[0];if(right||i===selectedIndex){b.classList.add(right?'g4-correct':'g4-wrong');if(b.hasAttribute('data-g4-chinese')){b.dataset.g4Chinese=currentOptions[i];}b.textContent=(right?'○ ':'× ')+currentOptions[i];}else if(q.recordingParts&&q.audioChoices){b.textContent=currentOptions[i];}});}
 main.querySelectorAll('button[data-act]:not([data-act="listen"]):not([data-act="read-passage"]):not([data-act="practice-line-audio"]),textarea').forEach(el=>el.disabled=true);
 document.querySelector('#feedback').classList.toggle('g4-py-result',!!q.compactPinyin);
 const response=q.word||q.model||q.solution||q.choices?.[0]||'';
 const answer=q.compactPinyin?'<span class="g4-py-answer" lang="zh-Hans">'+g4Ruby('旁边','páng biān')+'</span>':
   sentence?'<div class="g4-answered-sentence">'+line(sentence,'')+'</div>':q.example||!response?'':'<p class="g4-answer-line">'+(q.word||q.model||q.solution||zhChoices(k,q)?markZh(response):escape(response))+'</p>';
 document.querySelector('#feedback').innerHTML='<div class="g4-feedback"><strong>'+(ok?'○ 正解！':'× 不正解 · ここを確認しよう')+'</strong>'+answer+(q.revealArt?photoArt(q.revealArt):'')+explain(q)+
 (q.transcript?'<details><summary>本文を読む</summary>'+line(q.transcript,'')+'</details>':'')+'</div>'+
 button(position+1===queue.length?'結果を見る':'次へ','next',true);
 if(ok)main.querySelector('.g4-mission-art')?.classList.add('is-solved');
 lessonReadingControls(main.querySelector('#feedback'),q.lineAudio);
 if(autoRead){
   const control=main.querySelector('.g4-answered-sentence [data-act="practice-line-audio"]');
   if(control){control.dataset.fixedFile=q.answerListen;playLessonListen(q.answerListen,control);}
 }
 if(q.compactPinyin){
   const next=main.querySelector('[data-act="next"]');
   const bottom=(window.visualViewport?.height||innerHeight)+(window.visualViewport?.offsetTop||0)-52;
   const excess=next.getBoundingClientRect().bottom-bottom;
   if(excess>0)window.scrollBy({top:excess,behavior:'instant'});
 }else document.querySelector('#feedback').scrollIntoView({block:'nearest'});
 const api=window.KP_ACCOUNT_API;if(!(lesson>=0&&progress?.preview)&&api?.recordPracticeAttempt)pendingWrite=pendingWrite.then(()=>api.recordPracticeAttempt(k,'grade4',ok)).catch(()=>false);
 if(position+1===queue.length&&paper<0){window.KoepandaRewardReveal?.prepareRewardAudio?.();if(!sentence&&!currentPhotoScene(k)){const index=position;finishTimer=setTimeout(()=>{if(answered&&!finishing&&position===index)finish();},2200);}}
}
async function finishPhotoPart(){
 const route=sceneRoute(), scene=route.scenes.find(s=>s.id===photoPart), total=scoreTypes().length;
 const records=photoRecords();
 records[scene.id]={correct:baseScore,score};
 try{const [storage,name]=photoStorage();storage.setItem(name,JSON.stringify(records));}catch(_){}
 const completed=route.scenes.filter(s=>records[s.id]);
 const next=route.scenes.find(s=>!records[s.id]);
 const all=completed.length===route.scenes.length;
 const combined=completed.reduce((n,s)=>n+records[s.id].correct,0);
 const retry='<a class="g4-part-return" href="?lesson='+lesson+'&amp;part='+scene.id+'">この場面をもう一度</a>';
 show(card('<h2>'+escape(scene.name)+' · 結果</h2><p>'+queue.length+'問中 '+score+'問できました。</p>'+
   '<p>場面 '+completed.length+' / '+route.scenes.length+' 完了</p>'+
   (all?'<p>合格判定：'+combined+' / '+total+'問</p><p id="g4PassStatus" role="status">合格記録を確認しています…</p>':'')+
   (next?link('?lesson='+lesson+'&part='+next.id,'次の場面へ'):'')+retry+photoLessonNav()));
 if(!all)return;
 const wasDone=progress.done(stage,lesson%4+1);
 const node=main.querySelector('#g4PassStatus');
 try{
   const message=await progress.finish(stage,lesson%4+1,combined,total);
   if(node.isConnected)node.textContent=message;
   if(!wasDone&&!progress.preview&&combined>=Math.ceil(total*.8)){
     const completion=window.KP_ACCOUNT_API?.recordLearningCompletion?.('practice','grade4-'+lesson);
     window.KP_PRACTICE_COMPLETE?.present({root:main,score:combined,total:total,activityKey:'practice.grade4.?stage='+stage+'.'+lesson,completion,reward:true});
   }
 }catch(_){if(node.isConnected)node.textContent='合格記録を保存できませんでした。通信を確認し、この場面をもう一度お試しください。';}
}
async function finish(){
 if(finishing)return;finishing=true;clearTimeout(finishTimer);
 if(sceneSession&&!reviewing)return finishPhotoPart();
 let passMessage='',passWrite=null;
 if(!reviewing && lesson>=0 && paper<0 && chapterWords<0 && challenge<0){
   passMessage='合格記録を確認しています…';passWrite=Promise.resolve().then(()=>progress.finish(stage,lesson%4+1,baseTotal?baseScore:score,baseTotal||queue.length));
 }
 const preview=lesson>=0&&progress?.preview;
 const completion=!reviewing&&!preview?window.KP_ACCOUNT_API?.recordLearningCompletion?.('practice',paper>=0?'grade4-mock-'+paper:
   chapterWords>=0?'grade4-words-'+chapterWords+'-'+vocabStart:challenge>=0?'grade4-stage-'+challenge:'grade4-'+lesson):null;
 const destination=params.has('review')?'./index.html?open=practice':paper>=0?'?exam=1':chapterWords>=0?'?words='+chapterWords:
   challenge>=0?'?stage='+challenge:lesson>=0?'?stage='+stage:'./grade4.html';
 const points=paper>=0&&!reviewing?'<section class="g4-mock-score"><p>リスニング '+sectionScores.listening+' / 100点　筆記 '+sectionScores.written+' / 100点</p>'+
   '<p class="g4-explanation">'+(sectionScores.listening>=60&&sectionScores.written>=60?'両科目とも目安に到達しました。':sectionScores.listening<60&&sectionScores.written<60?'両科目をもう一度復習してみましょう。':sectionScores.listening<60?'リスニングを重点的に復習しましょう。':'筆記を重点的に復習しましょう。')+'</p>'+
   '<small>中検4級の合格基準は通常、両科目それぞれ60点ですが、回次により調整されます。この模擬試験の点数は学習の目安です。</small></section>':'';
 const photoRoute=lesson===1&&!reviewing&&window.KP_GRADE4_PHOTO_ROUTE;
 show(card('<h2>'+(photoRoute?'探偵ノートが完成！':'おつかれさま！')+'</h2><p>'+queue.length+'問中 '+score+'問できました。</p>'+(photoRoute?'<p>合格判定の問題：'+baseScore+' / '+baseTotal+'問</p>':'')+points+(passMessage?'<p id="g4PassStatus">'+escape(passMessage)+'</p>':'')+
   (missed.size?button('まちがえた問題をもう一度','retry',true):'')+link(lesson>=0&&paper<0&&chapterWords<0&&challenge<0&&!params.has('review')?destination+'#grade4-lesson-'+lesson:destination,'ルートへ戻る')));
 if(passWrite)passWrite.then(message=>{const el=main.querySelector('#g4PassStatus');if(el)el.textContent=message;}).catch(()=>{const el=main.querySelector('#g4PassStatus');if(el)el.textContent='合格記録を保存できませんでした。通信を確認してください。';});
 window.KP_PRACTICE_COMPLETE?.present({root:main,score,total:queue.length,rewardScore:baseTotal&&!reviewing?baseScore:score,rewardTotal:baseTotal&&!reviewing?baseTotal:queue.length,activityKey:'practice.grade4.'+destination+'.'+lesson,completion,reward:!preview&&!reviewing&&(!passWrite||baseScore>=Math.ceil(baseTotal*.8))});
}
async function review(){
 back.href='./index.html?open=practice';let rows;
 try{rows=await window.KP_ACCOUNT_API?.getPracticeReviewQueue('grade4',params.has('scheduled')?{dueOnly:true,includeMastered:true}:undefined);}catch{show(card('復習の記録を読み込めませんでした。'+button('もう一度','load')));return;}
 const scheduled=params.has('scheduled');
 queue=(rows||[]).filter(r=>(scheduled||r.wrong_count>0)&&getKey(r.item_key)).sort((a,b)=>scheduled?(Number(Boolean(a.mastered_at))-Number(Boolean(b.mastered_at))||b.wrong_count-a.wrong_count||Date.parse(a.due_at)-Date.parse(b.due_at)):0).map(r=>r.item_key);
 if(scheduled)queue=queue.slice(0,10);
 if(queue.length){reviewing=true;position=score=0;question();}else show(card('<h2>復習する問題はありません</h2><p>ゲストは練習結果から、その場で解き直せます。</p>'+link('./index.html?open=practice','練習ひろばに戻る')));
}
main.addEventListener('click',e=>{
 const selected=e.target.closest('.kp-lookup-word');
 const card=main.querySelector('#wordCard');
 if(selected && lesson===1)return; // The glossary must not replace this lesson’s teaching word.
 if(selected && card){
   const word=selected.dataset.term;
   const listen=main.querySelector('[data-act="word"]');
   listen.dataset.word=word;
   listen.textContent='▶ '+word+'を聞く';
   main.querySelectorAll('.kp-lookup-word').forEach(el=>el.setAttribute('aria-pressed',String(el===selected)));
   const display=(reading,meaning)=>{
     card.innerHTML='<h2><b lang="zh-Hans" >'+g4Ruby(word,reading)+'</b></h2><p>'+escape(meaning)+'</p>';
   };
   const gloss=dictionary.get(word);
   if(gloss)display(gloss[0],gloss[1]);
   else {
     display('','辞書を確認中…');
     window.KP_READING_LOOKUP.lookup(word).then(entry=>{
       if(card.isConnected && listen.dataset.word===word)display(entry?.readings.join(' / ')||'',entry?.gloss||'辞書に見つかりませんでした。');
     }).catch(()=>{if(card.isConnected && listen.dataset.word===word)display('','辞書を読み込めませんでした。');});
   }
   return;
 }
 const action=e.target.closest('[data-act]')?.dataset.act;if(!action)return;
 if(action.startsWith('word-say-')){
   const b=e.target.closest('button[data-act]');
   if(b?.dataset.fixedFile){playLessonListen(b.dataset.fixedFile,b,main.querySelector('.g4-study-word-status'));return;}
   stopLessonListen();
   const vocab=!!b.dataset.vocabWord,word=decodeURIComponent(action.slice(9));
   const target=listenTarget(b),status=vocab?b.closest('.g4-card')?.querySelector('.g4-vocab-audio-status'):main.querySelector('.g4-study-word-status');
   if(b.dataset.listenState==='playing'||b.dataset.listenState==='loading'){window.KP_COURSE_NARRATION.stop();return;}
   if(status)status.textContent='';
   b.dataset.listenState='loading';
   window.KP_COURSE_NARRATION.play(word,{rate:.9,singleWord:true,recordingOnly:vocab&&hasVocabRecording(word),
    onStart(){b.dataset.listenState='playing';b.textContent='■';target?.setAttribute('data-g4-word-audio','true');},
    onEnd(){b.dataset.listenState='idle';b.textContent=vocab?b.dataset.vocabLabel:'▶';target?.removeAttribute('data-g4-word-audio');},
    onError(){if(status)status.textContent='音声を再生できませんでした。もう一度お試しください。';}
   });
   return;
 }
 if(action.startsWith('say-')){
   speak(decodeURIComponent(action.slice(4)));
   return;
 }
 if(action.startsWith('vocab-')){
   const [,offset,mode]=action.split('-').map(Number);
   vocabStart=offset;
   vocabEnd=Math.min(vocabStart+7,grade4Vocabulary[chapterWords].length);
   queue=Array.from({length:vocabEnd-vocabStart},(_,i)=>vocabularyKey(chapterWords,vocabStart+i,mode));
   back.href='?words='+chapterWords;
   question();
   return;
 }
 if(action.startsWith('photo-char-')){
  openPhotoWorkshop(action.slice(11));return;
 }
 if(action==='practice-line-audio'){
  const b=e.target.closest('[data-act]'),status=b.nextElementSibling;
  if(b.dataset.fixedFile){playLessonListen(b.dataset.fixedFile,b);return;}
  stopLessonListen();
  const target=listenTarget(b);
  const idle=()=>{b.dataset.playing='';b.textContent='▶ 文をもう一度聞く';target?.removeAttribute('data-g4-speaking');};
  if(b.dataset.playing){window.KP_COURSE_NARRATION.stop();idle();return;}
  b.dataset.playing='1';b.textContent='準備中…';if(status)status.textContent='';
  window.KP_COURSE_NARRATION.play(b.dataset.speak,{rate:.9,onStart:()=>{b.textContent='■ 止める';target?.setAttribute('data-g4-speaking','true');},onEnd:idle,
   onError:()=>{idle();if(status)status.textContent='音声を再生できませんでした。';}});return;
 }
 if(action==='load'){review();return;}
 if(action==='sentence-0'||action==='sentence-1'){
   const control=e.target.closest('[data-act]');
   const description=action==='sentence-0'?'質問':'返事';
   const status=control.closest('.g4-dialogue-line').querySelector('.g4-sentence-status');
   if(control.dataset.fixedFile){playLessonListen(control.dataset.fixedFile,control,status);return;}
   if(lesson!==1)return;
   const setState=(state,icon,label)=>{control.dataset.sentenceState=state;control.firstElementChild.textContent=icon;control.setAttribute('aria-label',label);};
   const idle=()=>setState('idle','▶',description+'の文を聞く');
   if(control.dataset.sentenceState!=='idle'){window.KP_COURSE_NARRATION.stop();idle();return;}
   status.textContent='';
   setState('loading','…','音声の準備を取り消す');
   window.KP_COURSE_NARRATION.play(lessons[1][action==='sentence-0'?4:6],{
    rate:.9,onStart:()=>setState('playing','■',description+'の再生を止める'),onEnd:idle,
    onError:()=>{idle();status.textContent='音声を再生できませんでした。もう一度お試しください。';}
   });
   return;
 }
 if(action==='audio'||action==='word'){const r=lessons[lesson];speak(action==='audio'?[r[4],r[6]]:(e.target.closest('[data-act]').dataset.word||r[1]), undefined, action==='word');return;}
 if(action==='start'){startLesson().catch(()=>show(card('練習を開けませんでした。'+link(location.search,'もう一度'))));return;}
 if(action==='retry'){queue=[...missed];position=score=0;reviewing=true;question();return;}
 const q=exercise(queue[position]);
 if(action==='read-passage'&&q.readAloud){
   stopLessonListen();
   const control=e.target.closest('[data-act]'),status=main.querySelector('.g4-read-status');
   const idle=()=>{control.dataset.playing='';control.textContent='▶ 本文をもう一度聞く';};
   if(control.dataset.playing){window.KP_COURSE_NARRATION.stop();idle();return;}
   status.textContent='';control.dataset.playing='1';control.textContent='音声を準備中…';
   window.KP_COURSE_NARRATION.play(q.readAloud,{rate:.9,onStart:()=>control.textContent='■ 止める',onEnd:idle,
    onError:()=>{idle();status.textContent='音声を再生できませんでした。もう一度お試しください。';}});
   return;
 }
 if(action==='listen'){
   if(q.fixedListen){playLessonListen(q.fixedListen,e.target.closest('[data-act="listen"]'));return;}
   if(q.recordingParts){
     const control=e.target.closest('[data-act="listen"]'),status=main.querySelector('.g4-fixed-listen-status');
     if(control.dataset.playing==='1'){window.KP_COURSE_NARRATION.stop();return;}
     const clear=()=>{if(control.isConnected){delete control.dataset.playing;control.textContent='▶ もう一度聞く';status.textContent='';}};
     control.dataset.playing='1';control.textContent='■ 停止';status.textContent='録音を準備しています…';
     const parts=q.audioChoices?[...q.recordingParts,...currentOptions]:q.recordingParts;
     window.KP_COURSE_NARRATION.play(parts,{rate:.9,recordingOnly:true,recordingGap:q.audioChoices ? .8 : .55,
       onClip:(i)=>{if(control.isConnected)status.textContent=q.audioChoices?(i===0?'質問':'選択肢 '+i):'本文を再生中…';},
       onEnd:clear,onError:()=>{clear();if(status.isConnected)status.textContent='録音を再生できませんでした。もう一度お試しください。';}});
     return;
   }
   const feedback=main.querySelector('#feedback');
   speak(q.audio+(q.audioChoices?'。'+currentOptions.map((v,i)=>['一','二','三','四'][i]+'。'+v).join('。'):''),()=>{
     if(feedback.isConnected&&!answered)feedback.textContent='中国語の音声を再生できませんでした。端末の読み上げ音声を確認して、もう一度お試しください。';
   });
   return;
 }
 if(action.startsWith('pick'))grade(currentOptions[Number(action.slice(4))]===q.choices[0],Number(action.slice(4)));
 if(action==='check'){
   const input=document.querySelector('#response');if(!input.value.trim()){input.focus();return;}
   input.readOnly=true;e.target.disabled=true;
   document.querySelector('#feedback').innerHTML='<h3>解答例</h3>'+line(q.model,'')+explain(q)+
     button(q.translationAlternates?'意味と語順が合っていた（5点）':'意味と語順が合っていた','yes')+
     button(q.translationAlternates?'復習に入れる（0点）':'復習に入れる','no');
  lessonReadingControls(main.querySelector('#feedback'),q.lineAudio);return;
 }
 if(action==='yes'||action==='no')grade(action==='yes');
 if(action==='next'&&answered&&!finishing){clearTimeout(finishTimer);position++;if(position<queue.length)question();else finish();}
});
async function start(){
 if(stage>=0 && paper<0 && chapterWords<0 && challenge<0 && !params.has('review') && !params.has('exam')){
   progress=await window.KP_LESSON_UNLOCK.load('grade4-lessons');
   if(lesson>=0&&!progress.unlocked(stage,lesson%4+1)){location.replace('?stage='+stage+'#grade4-lesson-'+lesson);return;}
 }
if(paper>=0){
 back.href='?exam=1';
 mockReadingAttempts.clear();
 queue=mockPapers[paper].map((_,index)=>mockKey(paper,index));
 question();
}else if(params.has('exam'))examMap();
else if(chapterWords>=0)vocabulary();
else if(challenge>=0){
 back.href='?stage='+challenge;
 // Present the new recorded comprehension first. Retain all five old IDs
 // and their order, so stored review results remain meaningful.
 const oldCount=chapterOldCount(challenge),total=chapterChallengeCount(challenge);
 queue=[...Array.from({length:total-oldCount},(_,i)=>oldCount+i),...Array.from({length:oldCount},(_,i)=>i)].map(i=>chapterChallengeKey(challenge,i));question();
}else if(params.has('review'))review();
else if(lesson>=0 && params.get('part')==='words-game' && window.KP_G4_WORD_GAMES?.has(lesson)){
 back.href='?lesson='+lesson+'#g4-word-game-entry';
 show('<section class="g4-card gh-shell"><div id="g4-word-game"></div></section><a class="g4-part-return" href="?lesson='+lesson+'#g4-word-game-entry">‹　小節一覧へ</a>');
 window.KP_G4_WORD_GAMES.mount(main.querySelector('#g4-word-game'),lesson);
}
else if(lesson>=0 && params.get('part')==='speak')openSpeaking();
else if(lesson===0 && params.get('layout')!=='classic')friendsStudy();
else if(authoredRoute()&&params.get('layout')!=='classic')nextStudy();
else if(lesson===0 && params.get('layout')==='classic' && params.get('practice')==='1'){
 back.href='?stage=0#grade4-lesson-0';
 await startLesson();
}
else if(lesson>=0)study();else await map();
}
start().catch(()=>show(card('学習記録を読み込めませんでした。'+link(location.search,'もう一度読み込む'))));
