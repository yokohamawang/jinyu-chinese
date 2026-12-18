'use strict';
(()=>{
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const mode=params.get('mode');
if(mode==='speak')document.documentElement.dataset.grade4Speaking='true';
if(mode==='study'){location.replace('../../../grade4.html?lesson=0&part=study&v=301.811');return;}
const scoped=mode==='study'||mode==='speak';
const courseId=mode==='speak'&&/^\d+$/.test(params.get('lesson')||'')&&typeof lessons!=='undefined'&&Number(params.get('lesson'))<lessons.length?Number(params.get('lesson')):0;
const course=courseId>0?lessons[courseId]:null;
const title=course?.[0]||'友だちを紹介する';
const returnLabel=courseId<2?'小節一覧へ':'レッスンへ戻る';
if(scoped){$('routeBack').href='../../../grade4.html?lesson='+courseId;$('routeBack').textContent=returnLabel;}
if(course){
 document.title=title+' | KoePanda 中検4級';
 const hero=document.querySelector('.hero');
 if(courseId===1){
  const img=hero.querySelector('img');img.src='../grade4-first/photo-student-301.764.webp';
  img.alt='校庭で撮った集合写真';hero.querySelector('span').textContent='集合写真を見ながら';
 }else{
  const frame=window.KP_G4_STUDY_STORIES?.[courseId]?.frames?.[0];
  if(frame){const img=hero.querySelector('img');img.src='../grade4-first/'+frame.file;img.alt=frame.alt;hero.querySelector('span').textContent=window.KP_G4_STUDY_STORIES[courseId].title;}
  else hero.remove();
 }
}
const photoClips=['audio/photo-question-301.786.mp3','audio/photo-reply-301.786.mp3'];
const authored=window.KP_G4_NEXT_LESSONS?.[courseId];
const assetBase='../../../assets/audio/course-lessons/';
const authoredAudio=id=>{
 if(!authored||!id)return null;
 const file=authored.clip?authored.clip(id):'g4-next-'+id+'-301.798.mp3';
 return file?assetBase+file:null;
};
const authoredRef=i=>authoredAudio(authored?.dialogue[i]);
const lines=course?[4,6].map((at,i)=>({speaker:i===0?'一文目':'二文目',text:course[at],ja:course[at+1],file:courseId===1?photoClips[i]:authoredRef(i)})):[
 {speaker:'小音',text:'我和小林同班。',ja:'私と小林さんは同じクラスです。',file:'audio/first.mp3'},
 {speaker:'小音',text:'我们每天一起上课。',ja:'私たちは毎日一緒に授業を受けます。',file:'audio/second.mp3'}
];
const questions=[
 {kind:'choose',label:'聞き取り',line:0,title:'二人はどんな関係ですか？',opts:['同じクラスの友だち','先生と生徒','兄と妹','同じ家に住む友だち'],correct:0,listen:true,tip:'「同班」は同じクラスという意味です。'},
 {kind:'choose',label:'聞き取り',line:1,title:'二人はどのくらいの頻度で一緒に授業を受けますか？',opts:['毎週','ときどき','毎日','今日だけ'],correct:2,listen:true,tip:'「每天」が聞こえたら「毎日」です。'},
 {kind:'choose',label:'ピンイン',line:0,title:'「同班」のピンインを選ぼう',opts:['tóngbǎn','tóngbān','tǒngbān','tòngbān'],correct:1,sound:'audio/tongban.mp3',tip:'「同」は第2声、「班」は第1声です。'},
 {kind:'choose',label:'声調の組み合わせ',line:0,title:'「同班」と声調の組み合わせが同じことばは？',opts:['同学','每天','上课','明天'],correct:3,sound:'audio/tongban.mp3',tip:'同班（tóngbān）と明天（míngtiān）は、どちらも第2声＋第1声です。'},
 {kind:'choose',label:'文法・空欄補充',line:1,title:'「一緒に」の意味になるように、空欄を埋めよう',stem:'我们每天［　］上课。',opts:['已经','一起','只','又'],correct:1,tip:'「一起」は一緒にする動作「上课」の前に置きます。'},
 {kind:'order',label:'語順整序',line:1,title:'聞こえた順に、ことばをタップ',opts:['一起','上课','我们','每天'],correct:['我们','每天','一起','上课'],tip:'この文は「私たち → 毎日 → 一緒に → 授業を受ける」の順です。'},
 {kind:'choose',label:'読解',line:0,title:'放課後、図書室へ行くのは誰ですか？',passage:'我和小林同班。放学以后，小林去图书馆。我回家。',opts:['小林だけ','二人とも','話し手だけ','二人とも行かない'],correct:0,tip:'「小林去图书馆」「我回家」と、二人の行き先が分かれています。'},
 {kind:'write',label:'日文中訳',line:1,title:'中国語で書こう',target:'私たちは毎日一緒に授業を受けます。'},
 {kind:'speak',label:'音読',line:0,title:'お手本を聞いて、まねして言おう'},
 {kind:'speak',label:'音読',line:1,title:'お手本を聞いて、まねして言おう'}
];
if(course)questions.splice(0,questions.length-2);
const lesson=$('lesson'),root=$('content'),model=$('model'),recorded=$('recorded');
const review=$('review'),revisit=$('revisit'),reviewBack=$('reviewBack');
const glossary=$('glossary'), glossaryOpen=$('glossaryOpen'), audioSession=window.KP_AUDIO_SESSION;
const glossaryAudio=$('glossaryAudio'), glossaryStatus=$('glossaryStatus');
if(mode==='study')glossaryOpen.closest('footer').hidden=true;
let glossaryPlayback=0, activeGlossaryKey=null;
const narrator=window.KP_COURSE_NARRATION;
const nativeClips=new Map();
const packedClips=new Map();
function warmReference(line){
 if(line.file)return;
 const entry=window.KP_COURSE_CLIPS?.[line.text];
 if(!entry)return;
 const [file,offset,length]=entry;
 if(!packedClips.has(file)){
  const request=fetch('../../../assets/audio/course-lessons/'+file).then(r=>{
   if(!r.ok)throw Error('reference audio unavailable');
   return r.arrayBuffer();
  });
  packedClips.set(file,request);
 }
 packedClips.get(file).then(bytes=>{
  if(offset<0||length<4||offset+length>bytes.byteLength)return;
  const clip=bytes.slice(offset,offset+length),header=new Uint8Array(clip,0,4);
  const wave=header[0]===82&&header[1]===73&&header[2]===70&&header[3]===70;
  nativeClips.set(line.text,URL.createObjectURL(new Blob([clip],{type:wave?'audio/wav':'audio/mpeg'})));
 }).catch(()=>{});
}
const referenceFile=line=>line.file||nativeClips.get(line.text);
let referenceUi=null;
function clearReferenceUi(){
 if(!referenceUi)return;
 referenceUi.button.textContent=referenceUi.resetLabel??'▶ お手本';
 referenceUi=null;
}
if(course){
 const words=courseId===1?(window.KP_GRADE4_LESSON2_WORDS||[]):
   (window.KP_G4_NEXT_LESSONS?.[courseId]?.vocab||[[course[1],null,course[3]]]);
 const dl=glossary.querySelector('dl');dl.classList.add('speak-words');
 dl.replaceChildren(...words.map(([zh,pinyin,meaning,clip])=>{
   const term=elem('span','',zh);term.lang='zh-CN';
   if(pinyin)term.dataset.g4Reading=pinyin;
   const item=elem('div'),dt=elem('dt'),file=authoredAudio(clip);
   if(file){
    const key=elem('button','gloss-key');key.type='button';key.dataset.wordAudio=file;
    key.setAttribute('aria-label',zh+'の発音を聞く');
    const play=elem('span','gloss-play','▶');play.setAttribute('aria-hidden','true');
    term.classList.add('gloss-hanzi');key.append(term,play);dt.append(key);
   }else dt.append(term);
   item.append(dt,elem('dd','',meaning));return item;
 }));
 glossary.querySelector('button[data-clip]')?.remove();
}
function stopGlossaryAudio(){
 ++glossaryPlayback;glossaryAudio.onended=null;glossaryAudio.onerror=null;glossaryAudio.pause();
 activeGlossaryKey?.classList.remove('word-playing');activeGlossaryKey=null;
}
glossaryOpen.onclick=()=>{
 stopModel();recorded.pause();glossaryStatus.hidden=true;
 glossary.showModal();clearTimeout(advanceTimer);
};
glossary.addEventListener('close',()=>{
 stopGlossaryAudio();glossaryOpen.focus({preventScroll:true});
 // A learner may open the glossary while correct-answer feedback is playing.
 // Restore that exact pending answer rather than leaving the question locked.
 if(!reviewing&&advancement?.file&&!advancement.finished)playFeedback(advancement);
 else resumeAdvance();
});
for(const key of glossary.querySelectorAll('[data-clip],[data-word-audio]')){
 key.addEventListener('click',()=>{
  if(!glossary.open)return;
  const file=key.dataset.wordAudio||'audio/'+key.dataset.clip+'.mp3';
  stopGlossaryAudio();glossaryStatus.hidden=true;
  const playback=glossaryPlayback;activeGlossaryKey=key;key.classList.add('word-playing');
  if(glossaryAudio.getAttribute('src')!==file)glossaryAudio.setAttribute('src',file);
  else if(glossaryAudio.error)glossaryAudio.load();
  else glossaryAudio.currentTime=0;
  glossaryAudio.playbackRate=slow?.8:1;glossaryAudio.preservesPitch=true;glossaryAudio.webkitPreservesPitch=true;
  const failed=()=>{
   if(playback!==glossaryPlayback||!glossary.open)return;
   stopGlossaryAudio();glossaryStatus.textContent='再生できませんでした。漢字をもう一度タップしてください。';glossaryStatus.hidden=false;
  };
  glossaryAudio.onended=()=>{if(playback===glossaryPlayback&&glossaryAudio.ended)stopGlossaryAudio();};
  glossaryAudio.onerror=failed;glossaryAudio.play().catch(failed);
 });
}
let captureEpoch=0;
let reviewing=false, savedPhase='', i=-1, slow=false, jp=false, currentSound=0, locked=false, attempts=0, corrections=0, spoken=0, seq=[],stopRecording=null,recordURL=null;
function elem(tag,cls='',txt=''){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
function button(label,cls,fn){const b=elem('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;}
function chinese(text){const n=elem('p','chinese-line',text);n.lang='zh-CN';return n;}
let stopWordFollow=null,dialogueBeat=-1;
function markReference(target,file){
 stopWordFollow?.();stopWordFollow=null;
 lesson.querySelectorAll('[data-g4-speaking]').forEach(n=>n.removeAttribute('data-g4-speaking'));
 stopWordFollow=window.KP_G4_WORD_FOLLOW?.start(target,file,()=>model.paused?NaN:model.currentTime);
 if(!stopWordFollow)target?.setAttribute('data-g4-speaking','true');
}
function stopModel(){
 dialogueBeat=-1;markReference(null);
 ++currentSound;clearReferenceUi();if(course)narrator?.stop();model.onplaying=null;model.onended=null;model.onerror=null;model.onpause=null;model.pause();
 lesson.querySelectorAll('.active').forEach(e=>e.classList.remove('active'));
}
function modelSpeed(){return slow?.88:1;}
function playModel(file,finish=()=>{},failed=()=>{},started=()=>{},ui=null){
 stopModel();recorded.pause();$('audioError').replaceChildren();
 const token=currentSound;
 if(ui)referenceUi=ui;
 audioSession?.preparePlayback?.();
 if(model.getAttribute('src')!==file)model.setAttribute('src',file);
 else if(model.error)model.load();
 else {try{model.currentTime=0;}catch(_){}}
 model.playbackRate=modelSpeed();model.preservesPitch=true;model.webkitPreservesPitch=true;
 model.onended=()=>{if(token===currentSound&&model.ended&&model.getAttribute('src')===file){lesson.querySelectorAll('.active').forEach(e=>e.classList.remove('active'));finish();}};
 const onError=()=>{if(token===currentSound){$('audioError').textContent='音声を再生できませんでした。';if(i===-1) $('startAudio').textContent='▶ もう一度聞く';failed();}};
 model.onplaying=()=>{if(token===currentSound)started();};
 model.onerror=onError;model.play().catch(onError);
}
function modelError(){ $('audioError').textContent='音声を再生できませんでした。'; }
function playLine(line,button,status){
 if(referenceUi?.button===button){stopModel();return;}
 status.textContent='';
 const ui={button},target=button.closest('.speak-card')?.querySelector('.chinese-line');
 const onStart=()=>{if(referenceUi===ui){button.textContent='■ お手本を止める';markReference(target,file);}};
 const onEnd=()=>{if(referenceUi===ui){clearReferenceUi();markReference(null);}};
 const onError=()=>{onEnd();status.textContent='お手本を再生できませんでした。もう一度お試しください。';};
 const file=referenceFile(line);
 if(file){playModel(file,onEnd,onError,onStart,ui);button.textContent='音声を準備中…';return;}
 stopModel();recorded.pause();$('audioError').replaceChildren();
 referenceUi=ui;button.textContent='音声を準備中…';
 if(narrator)narrator.play(line.text,{rate:slow?.7:.9,onStart,onEnd,onError});else onError();
}
function playDialogue(done){
 if(!course){
  const finish=()=>{markReference(null);done?.();};
  playModel('audio/dialogue.wav',finish,()=>markReference(null));return;
 }
 const files=lines.map(referenceFile);
 if(files.every(Boolean)){
  const bubble=(index)=>(reviewing?review:root).querySelectorAll('.bubble .chinese-line')[index];
  const finish=()=>{markReference(null);done?.();};
  playModel(files[0],()=>playModel(files[1],finish,finish,()=>markReference(bubble(1),files[1])),finish,()=>markReference(bubble(0),files[0]));
  return;
 }
 stopModel();recorded.pause();$('audioError').replaceChildren();
 narrator.play(lines.map(l=>l.text),{rate:slow?.7:.9,onEnd:done,onError:modelError});
}
model.addEventListener('timeupdate',()=>{
 if((i!==-1&&!reviewing)||model.paused||model.getAttribute('src')!=='audio/dialogue.wav')return;
 const next=model.currentTime<1.968?0:1;
 if(next===dialogueBeat)return;
 dialogueBeat=next;
 const line=(reviewing?review:root).querySelectorAll('.bubble .chinese-line')[next];
 markReference(line,'dialogue.wav#'+next);
});
function hideTranslations(){lesson.querySelectorAll('.ja').forEach(e=>e.hidden=!jp);}
$('translation').onclick=()=>{jp=!jp;$('translation').setAttribute('aria-pressed',String(jp));hideTranslations();};
$('slow').onclick=()=>{slow=!slow;$('slow').setAttribute('aria-pressed',String(slow));model.playbackRate=modelSpeed();};
// Auto-advance only a correct objective answer. Returning to the dialogue
// suspends the timer without discarding the answer or the current question.
let advancement=null,advanceTimer;
function cancelAdvance(){clearTimeout(advanceTimer);advancement=null;}
function scheduleAdvance(delay,file=null){
 advancement={index:i,delay,file,finished:!file};resumeAdvance();
 if(file)playFeedback(advancement);
}
function playFeedback(job){
 if(!job||job!==advancement||reviewing)return;
 job.finished=false;resumeAdvance();
 playModel(job.file,()=>{
  if(job!==advancement)return;
  job.finished=true;resumeAdvance();
 },()=>{
  if(job!==advancement||reviewing)return;
  const skip=button('音声なしで進む','sub',()=>{
   if(job!==advancement)return;job.finished=true;resumeAdvance();
  });
  $('audioError').append(' ',button('もう一度聞く','sub',()=>playFeedback(job)),' ',skip);
 });
}
function resumeAdvance(){
 clearTimeout(advanceTimer);
 if(!advancement?.finished||reviewing||glossary.open||document.hidden)return;
 const job=advancement;
 const tick=()=>{
  if(advancement!==job||job.index!==i||reviewing||glossary.open||document.hidden)return;
  if(!model.paused&&!model.ended){advanceTimer=setTimeout(tick,100);return;}
  move(job.index+1);
  const heading=root.querySelector('h2');
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
 };
 advanceTimer=setTimeout(tick,job.delay);
}
document.addEventListener('visibilitychange',resumeAdvance);
function move(n){cancelAdvance();stopModel();recorded.pause();if(stopRecording){stopRecording(false);stopRecording=null;}if(recordURL){URL.revokeObjectURL(recordURL);recordURL=null;recorded.removeAttribute('src');}
 i=n;render();
}
function drawStudyWords(card){
 const words=Array.from(glossary.querySelectorAll('.word-list > div'),row=>{
   const term=row.querySelector('.gloss-hanzi'),key=row.querySelector('[data-clip]');
   return [term.textContent,term.dataset.g4Reading,row.querySelector('dd').textContent,key.dataset.clip];
 });
 const renderer=window.KP_GRADE4_STUDY_VOCAB;
 card.insertAdjacentHTML('beforeend',renderer.render(words,'「一起」は動作の前に置きます。',clip=>'audio/'+clip+'.mp3'));
 const section=card.querySelector('.g4-study-vocab'),status=section.querySelector('[role="status"]');
 section.addEventListener('click',event=>{
   const key=event.target.closest('button[data-fixed-file]');
   if(!key)return;
   if(referenceUi?.button===key){stopModel();return;}
   status.textContent='';
   const ui={button:key,resetLabel:'▶'};
   const reset=()=>{if(referenceUi===ui)clearReferenceUi();};
   playModel(key.dataset.fixedFile,reset,()=>{reset();status.textContent='再生できませんでした。もう一度お試しください。';},()=>{
     if(referenceUi===ui)key.textContent='■';
   },ui);
 });
}
function drawDialogue(card,isReview){
 for(const l of lines){
  const b=elem('div','bubble');const role=elem('div','role');
  role.append(elem('i'),elem('span','',l.speaker));b.append(role,chinese(l.text),elem('p','ja',l.ja));card.append(b);
 }
 const controls=elem('div','controls');
 const start=button('▶ 会話を聞く','primary',()=>{
  start.textContent='↻ 最初から聞く';
  playDialogue(isReview||mode==='study'?()=>{start.textContent='↻ もう一度聞く';}:()=>move(0));
 });start.id=isReview?'reviewAudio':'startAudio';
 const continued=button(isReview?'練習に戻る':mode==='study'?'まねして話す':'練習へ','sub',isReview?resumePractice:mode==='study'?()=>location.assign('?mode=speak&v=301.787'):()=>move(0));
 if(isReview)continued.id='resumePractice';
 controls.append(start,continued);card.append(controls,elem('p','note',isReview?'答えはそのまま。聞き直したら、同じ問題に戻れます。':'二つの文を続けて聞きます。'));hideTranslations();
}
function resumePractice(){
 stopModel();$('audioError').textContent='';reviewing=false;
 review.hidden=true;review.replaceChildren();root.hidden=false;revisit.hidden=false;reviewBack.hidden=true;
 lesson.classList.add('practice');$('phase').textContent=savedPhase;
 revisit.focus({preventScroll:true});
 if(advancement?.file&&!advancement.finished)playFeedback(advancement);else resumeAdvance();
}
reviewBack.onclick=resumePractice;
revisit.onclick=()=>{
 if(reviewing||i<0||i>=questions.length||stopRecording)return;
 stopModel();recorded.pause();$('audioError').textContent='';reviewing=true;clearTimeout(advanceTimer);
 savedPhase=$('phase').textContent;$('phase').textContent='会話のおさらい';
 revisit.hidden=true;reviewBack.hidden=false;root.hidden=true;review.hidden=false;lesson.classList.remove('practice');
 const card=elem('section','card');review.replaceChildren(card);drawDialogue(card,true);
 $('reviewAudio').focus({preventScroll:true});
};
function render(){
 const practice=i>=0&&i<questions.length;
 revisit.hidden=!practice;reviewBack.hidden=true;root.replaceChildren();$('audioError').textContent='';locked=false;seq=[];
 lesson.classList.toggle('practice',i!==-1);
 $('bar').style.width=i<0?'0%':i>=questions.length?'100%':Math.round((mode==='speak'?(i-questions.length+3)/2:(i+1)/questions.length)*100)+'%';
 $('counter').textContent=i<0?'4級 · 第1課':i>=questions.length?'完了':mode==='speak'?(i-questions.length+3)+' / 2':(i+1)+' / '+questions.length;
 $('title').textContent=i>=questions.length?'レッスン完了':title;
 const card=elem('section','card');root.append(card);
 if(i<0){$('phase').textContent='人と出会う';drawDialogue(card,false);if(mode==='study')drawStudyWords(card);return;}
 if(i>=questions.length){
  $('phase').textContent='おつかれさまでした';
  card.append(elem('h2','','今日の二文を、もう一度。'),...lines.map(l=>chinese(l.text)),
   elem('p','note',course?'お手本を聞いて、もう一度まねしてみましょう。':'「同班」で関係、「毎日」で頻度、「一緒に」でだれかとする行動を伝えました。'));
  const row=elem('div','controls');
  row.append(button('▶ 二文を聞く','primary',()=>playDialogue()),button('最初から','sub',()=>{attempts=corrections=spoken=0;move(mode==='speak'?questions.length-2:-1);}));
  const route=elem('a','back','学習ロードに戻る');route.href=$('routeBack').href;
  const confirm=elem('a','back primary','確認問題へ');
  confirm.href='../../../grade4.html?lesson=0&layout=classic&practice=1';
  if(scoped){route.textContent=returnLabel;card.append(row,route);}else card.append(row,confirm,route,elem('p','note','学習記録は確認問題を終えると保存されます。'));return;
 }
 const q=questions[i],l=lines[q.line];
 $('phase').textContent=q.label;card.append(elem('h2','',q.title));
 if(q.kind==='speak'){speaking(card,q,l);return;}
 if(q.kind==='write'){writeTranslation(card,q,l);return;}
 if(q.stem)card.append(chinese(q.stem));
 if(q.passage){const text=chinese(q.passage);text.id='readPassage';card.append(text);}
 const status=elem('p','status');status.setAttribute('role','status');
 if(q.listen||q.kind==='order'){
  const hear=button('▶ 聞く','sub',()=>{
   if(advancement?.file){playFeedback(advancement);return;}
   playModel(l.file);
  });
  hear.id='listen';card.append(hear);
 }
 const pool=elem('div','opts chips-answers');
 function correct(){
  locked=true;status.textContent=q.tip;
  for(const b of pool.querySelectorAll('button'))b.disabled=true;
  const file=q.sound??(q.passage?null:l.file);
  scheduleAdvance(file?1250:2600,file);
 }
 if(q.kind==='order'){
  const dock=elem('div','dock');dock.setAttribute('aria-label','選んだことば');card.append(dock,pool,status);
  function redraw(){
   dock.replaceChildren();pool.replaceChildren();
   for(const w of seq){const placed=button(w,'sub',()=>{if(!locked){seq.splice(seq.indexOf(w),1);status.textContent='';redraw();}});placed.lang='zh-CN';dock.append(placed);}
   for(const w of q.opts){
    const tile=button(w,'',()=>{
     if(locked||seq.includes(w))return;
     seq.push(w);status.textContent='';redraw();
     if(seq.length!==q.correct.length)return;
     attempts++;
     if(seq.join('|')!==q.correct.join('|')){
      corrections++;status.textContent='音声の順番と違います。選んだことばを押すと外せます。';return;
     }
     dock.replaceChildren(chinese(l.text));correct();
    });tile.disabled=seq.includes(w);tile.lang='zh-CN';pool.append(tile);
   }
  }
  redraw();return;
 }
 q.opts.forEach((choice,index)=>{
  const tile=button(choice,'',()=>{
   if(locked)return;attempts++;
   if(index!==q.correct){corrections++;tile.classList.add('bad');status.textContent=q.listen?'もう一度、音声を聞いてみよう。':'もう一度考えてみよう。';return;}
   tile.classList.remove('bad');tile.classList.add('ok');correct();
  });pool.append(tile);
 });
 card.append(pool,status);

}
function writeTranslation(card,q,l){
 card.classList.add('write-card');card.append(elem('p','status',q.target));
 const tabs=elem('div','write-tabs'),grid=elem('div','write-grid');
 const input=elem('textarea','write-input');input.placeholder='中国語で書く';input.lang='zh-CN';
 input.setAttribute('aria-label','中国語の訳');input.spellcheck=false;
 const controls=elem('div','controls'),result=elem('section','translation-result');result.hidden=true;
 let mode='hand',submitted=false;
 const cells=[],ink=new Set();
 const hand=button('手書き','chip',()=>change('hand'));
 const type=button('入力','chip',()=>change('type'));
 tabs.append(hand,type);
 const undo=button('書き直す','sub',()=>{
  if(submitted)return;
  if(mode==='type')input.value='';
  else{for(const c of cells)c.getContext('2d').clearRect(0,0,c.width,c.height);ink.clear();}
  update();
 });
 const check=button('解答例を見る','primary',()=>{
  if(check.disabled||submitted)return;
  submitted=true;input.readOnly=true;
  hand.disabled=type.disabled=undo.disabled=check.disabled=true;result.hidden=false;
  let note='書いた文と解答例を見比べよう。漢字と語順を確認できます。';
  if(mode==='type'){
   const value=input.value.trim().replace(/[\s，、。！？!?.,]/g,'');
   const samples=new Set(['我们每天一起上课','我們每天一起上課','我们天天一起上课','我們天天一起上課']);
   note=samples.has(value)?'意味と語順が合っています。':'別の言い方もできます。意味と語順を解答例と見比べよう。';
  }
  result.append(elem('p','note',note),chinese(l.text));
  const next=button('音読へ','primary',()=>move(i+1));
  const row=elem('div','controls');row.append(button('▶ 解答例を聞く','sub',()=>playModel(l.file)),next);result.append(row);
  playModel(l.file);result.scrollIntoView({block:'nearest'});
 });
 function change(m){if(submitted)return;mode=m;grid.hidden=m!=='hand';input.hidden=m!=='type';hand.setAttribute('aria-pressed',String(m==='hand'));type.setAttribute('aria-pressed',String(m==='type'));update();}
 function update(){check.disabled=mode==='hand'?ink.size<1:!input.value.trim();undo.disabled=check.disabled;}
 let drawing=null;
 const block=e=>{if(e.cancelable)e.preventDefault();};
 for(const event of ['contextmenu','selectstart','dragstart','dblclick','gesturestart','gesturechange','gestureend'])grid.addEventListener(event,block,{passive:false});
 function startStroke(c,ctx,n,point,kind,id){
  if(submitted||drawing)return false;
  const r=c.getBoundingClientRect();
  const pointAt=p=>[Math.max(0,Math.min(c.width,(p.clientX-r.left-c.clientLeft)*c.width/c.clientWidth)),Math.max(0,Math.min(c.height,(p.clientY-r.top-c.clientTop)*c.height/c.clientHeight))];
  let [x,y]=pointAt(point);
  ctx.beginPath();ctx.arc(x,y,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();
  drawing={c,kind,id,paint(p){
   const [nx,ny]=pointAt(p);if(x===nx&&y===ny)return;
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(nx,ny);ctx.stroke();x=nx;y=ny;
  }};
  ink.add(n);update();return true;
 }
 for(let n=0;n<8;n++){
  const cell=elem('div','write-cell'),c=elem('canvas');c.width=c.height=240;
  c.setAttribute('aria-label',(n+1)+'文字目の手書き欄');cells.push(c);cell.append(c);grid.append(cell);
  const ctx=c.getContext('2d');ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=ctx.fillStyle='#215b48';ctx.lineWidth=7;
  // Cancel the touch before iOS can turn successive strokes into zoom or selection.
  c.addEventListener('touchstart',e=>{
   block(e);const t=e.changedTouches[0];if(t)startStroke(c,ctx,n,t,'touch',t.identifier);
  },{passive:false});
  c.addEventListener('touchmove',e=>{
   block(e);if(drawing?.c!==c||drawing.kind!=='touch')return;
   for(const t of e.changedTouches)if(t.identifier===drawing.id)drawing.paint(t);
  },{passive:false});
  for(const event of ['touchend','touchcancel'])c.addEventListener(event,e=>{
   block(e);if(drawing?.c!==c||drawing.kind!=='touch')return;
   for(const t of e.changedTouches)if(t.identifier===drawing.id){
    if(event==='touchend')drawing.paint(t);drawing=null;break;
   }
  },{passive:false});
  c.addEventListener('pointerdown',e=>{
   if(e.pointerType==='touch'||e.button!==0)return;
   block(e);if(startStroke(c,ctx,n,e,'pointer',e.pointerId))c.setPointerCapture(e.pointerId);
  },{passive:false});
  c.addEventListener('pointermove',e=>{if(drawing?.c===c&&drawing.kind==='pointer'&&e.pointerId===drawing.id)drawing.paint(e);});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(event,e=>{
   if(drawing?.c===c&&drawing.kind==='pointer'&&e.pointerId===drawing.id){
    if(event==='pointerup')drawing.paint(e);
    drawing=null;
   }
  });
 }
 input.addEventListener('input',update);
 controls.append(undo,check);card.append(tabs,grid,input,controls,result);
 change('hand');
}
function speaking(card,q,l){
 const local=i;
 card.classList.add('speak-card');
 card.append(chinese(l.text),elem('p','ja',l.ja));hideTranslations();
 card.append(elem('p','note','録音はこの画面で聞き返せます。保存・送信はされません。'));
 const row=elem('div','controls'),tail=elem('div','controls'),info=elem('p','status');info.setAttribute('role','status');
 const playInfo=elem('p','status');playInfo.hidden=true;playInfo.setAttribute('role','status');
 const referenceStatus=elem('p','status');referenceStatus.setAttribute('role','status');
 const modelButton=button('▶ お手本','sub',()=>playLine(l,modelButton,referenceStatus));
 let replaySequence=0;
 const own=button('▶ 自分の声','sub',()=>{
  const playback=++replaySequence;playInfo.hidden=true;stopModel();recorded.currentTime=0;
  recorded.play().catch(()=>{if(playback===replaySequence&&i===local&&root.contains(own)){playInfo.textContent='自動で再生できないときは「自分の声」を押してください。';playInfo.hidden=false;}});
 });own.hidden=true;
 const next=button('スキップ ›','sub',()=>move(i+1));
 let once=false;
 const rec=button('● 録音する','primary',async()=>{
  if(stopRecording){stopRecording(true);return;}
  if(!audioSession||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){info.textContent='このブラウザでは録音できません。お手本を聞いて練習できます。';return;}
  const attempt=++captureEpoch;
  ++replaySequence;playInfo.hidden=true;
  stopModel();recorded.pause();rec.disabled=true;revisit.disabled=true;glossaryOpen.disabled=true;modelButton.disabled=true;own.disabled=true;next.disabled=true;info.textContent='マイクの許可を待っています…';
  const restoreControls=()=>{rec.disabled=false;revisit.disabled=false;glossaryOpen.disabled=false;modelButton.disabled=false;own.disabled=false;next.disabled=false;};
  let stream,m,stopTimer,show=true,scope=null,quietTimer,meterFrames=0,voiced=0;
  const closeMeter=()=>{clearInterval(quietTimer);scope?.close().catch(()=>{});scope=null;};
  try{
   const pending=audioSession.getMicrophone({audio:true});
   // Start the silence meter while the recording click still counts as a user gesture.
   // A permission prompt can otherwise leave a context created after await suspended.
   try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(AC){scope=new AC();scope.resume().catch(()=>{});}
   }catch{closeMeter();}
   stream=await pending;
   if(attempt!==captureEpoch||local!==i||reviewing||!root.contains(card)){closeMeter();audioSession.releaseMicrophone(stream);restoreControls();return;}
   m=audioSession.createRecorder(stream);const chunks=[];m.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   m.onstop=()=>{
    closeMeter();audioSession.releaseMicrophone(stream);if(!show||attempt!==captureEpoch||i!==local)return;
    rec.textContent='● もう一度録音';restoreControls();
    if(!chunks.length){info.textContent='録音がありません。もう一度試してください。';return;}
    if(recordURL)URL.revokeObjectURL(recordURL);
    recordURL=URL.createObjectURL(new Blob(chunks,{type:m.mimeType}));recorded.src=recordURL;
    own.hidden=false;
    info.textContent=meterFrames>=8&&voiced<160
     ? '声が小さいか、ほとんど入りませんでした。少し近づいて、もう一度読んでね。'
     : meterFrames>=12&&voiced<400
      ? '声が入っていた時間が短めです。文の最後まで読めたか、聞き直してみよう。'
      : '録音できました。お手本と聞き比べてね。';
    if(!once){spoken++;once=true;}
    own.click();next.textContent=i+1>=questions.length?'練習を終える':'次の文を録音';
   };
   m.start(100);
   rec.disabled=false;rec.textContent='■ 止めて聞く';modelButton.disabled=true;next.disabled=true;
   info.textContent='録音中：画面の文を読んでね。';
   const stop=(keep)=>{show=keep;closeMeter();clearTimeout(stopTimer);if(m.state!=='inactive')m.stop();stopRecording=null;};
   stopRecording=stop;stopTimer=setTimeout(()=>stop(true),12000);
   m.onerror=()=>{m.onstop=null;stop(false);audioSession.releaseMicrophone(stream);restoreControls();rec.textContent='● もう一度録音';info.textContent='録音を続けられませんでした。もう一度試してください。';};
   // Detect a pause only after a minimum amount of clear speech; manual stop stays available.
   try{
    if(scope){
     scope.resume().catch(()=>{});
     const meter=scope.createAnalyser();meter.fftSize=1024;scope.createMediaStreamSource(stream).connect(meter);
     const pcm=new Float32Array(meter.fftSize),started=performance.now();let last=0;
     quietTimer=setInterval(()=>{
      if(scope?.state!=='running')return;
      meter.getFloatTimeDomainData(pcm);++meterFrames;let sum=0;for(const v of pcm)sum+=v*v;
      const now=performance.now(),loud=Math.sqrt(sum/pcm.length)>.018;
      if(loud){voiced+=80;last=now;}
      if(voiced>=360&&now-started>1550&&now-last>1150)stop(true);
     },80);
    }
   }catch{closeMeter();}
  }catch(error){closeMeter();if(stream)audioSession.releaseMicrophone(stream);if(local===i){restoreControls();info.textContent=audioSession.microphoneErrorMessage(error);}}
 });
 row.append(rec,modelButton);tail.append(own,next);
 card.append(row,tail);
 card.append(referenceStatus,info,playInfo);
}
window.addEventListener('pagehide',()=>{
 ++captureEpoch;clearTimeout(advanceTimer);if(stopRecording)stopRecording(false);stopModel();stopGlossaryAudio();recorded.pause();
 if(recordURL){URL.revokeObjectURL(recordURL);recordURL=null;recorded.removeAttribute('src');}
});
window.addEventListener('pageshow',event=>{
 if(event.persisted&&questions[i]?.kind==='speak'){
   glossaryOpen.disabled=false;revisit.disabled=false;
   if(reviewing)resumePractice();render();
 }
 resumeAdvance();
});
if(course)lines.forEach(warmReference);
else if(mode!=='speak'){model.preload='auto';model.src='audio/dialogue.wav';}
if(mode==='speak')i=questions.length-2;
render();
})();
