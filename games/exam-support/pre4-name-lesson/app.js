'use strict';
(()=>{
const $=id=>document.getElementById(id);
const lines=[
 {speaker:'友だち', chars:[['你','nǐ'],['叫','jiào'],['什','shén'],['么','me'],['名','míng'],['字','zi']],text:'你叫什么名字',punct:'？',ja:'お名前は何ですか？',words:['你','叫','什么','名字'],file:'ask-original.mp3'},
 {speaker:'小音',chars:[['我','wǒ'],['叫','jiào'],['小','xiǎo'],['音','yīn']],text:'我叫小音',punct:'。',ja:'小音といいます。',words:['我','叫','小音'],file:'reply-original.mp3'}
];
const pp=[
 [0,0,['nǐ','ní','nì']],[0,1,['jiāo','jiǎo','jiào']],[0,2,['shěn','shén','sén']],
 [0,3,['mó','mě','me']],[0,4,['míng','mǐng','mín']],[0,5,['zì','zhì','zi']],
 [1,0,['wó','wǒ','wō']],[1,1,['jiáo','jiào','jiǎo']],[1,2,['xiǎo','xiào','shǎo']],[1,3,['yín','yǐng','yīn']]
].map(([line,n,opts])=>({kind:'pinyin',line,n,opts,correct:lines[line].chars[n][1]}));
// Single-syllable feedback; tone and audio are keyed to each exercise slot.
// Preserve the separately edited neutral syllable when selecting the new quiet tail.
const cleanedPinyin=new Set(['ni3','jiao4','shen2','ming2','wo3','xiao3','yin1']);
function pinyinSource(q){const syllable=pinyinClips[q.line][q.n];return 'pinyin-human/'+(syllable==='zi0'?'clean616/':cleanedPinyin.has(syllable)?'clean615/':'')+syllable+'.mp3';}
const pinyinClips=[
 ['ni3','jiao4','shen2','me-neutral','ming2','zi0'],
 ['wo3','jiao4','xiao3','yin1']
];
const questions=pp.concat([
 {kind:'initial',line:0,char:'叫',hint:'jiào',opts:['q','j','x'],correct:'j'},
 {kind:'final',line:1,char:'小',hint:'xiǎo',opts:['ao','iao','ian'],correct:'iao'},
 {kind:'tone',line:0,char:'字',hint:'名前を聞く文の「字」',opts:['第2声','第4声','軽声'],correct:'軽声'},
 {kind:'order',line:0,opts:['名字','叫','你','什么']},
 {kind:'order',line:1,opts:['小音','我','叫']},
 {kind:'speak',line:0},{kind:'speak',line:1}
]);
const lesson=$('lesson'),root=$('content'),model=$('model'),recorded=$('recorded');
const review=$('review'),revisit=$('revisit'),reviewBack=$('reviewBack');
const glossary=$('glossary'), glossaryOpen=$('glossaryOpen'), audioSession=window.KP_AUDIO_SESSION;
const glossaryAudio=$('glossaryAudio'), glossaryStatus=$('glossaryStatus');
let glossaryPlayback=0, activeGlossaryKey=null;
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
const glossaryWordClips=Object.freeze({
 shenme:'pinyin/shenme.mp3',
 mingzi:'pinyin/mingzi.mp3',
 xiaoyin:'glossary/xiaoyin-301.737.wav'
});
function glossarySource(key){
 const word=key.dataset.glossaryWord;
 if(word)return Object.hasOwn(glossaryWordClips,word)?glossaryWordClips[word]:null;
 const [line,n]=key.dataset.glossarySyllable.split(':').map(Number);
 return pinyinSource({line,n});
}
for(const key of glossary.querySelectorAll('[data-glossary-syllable],[data-glossary-word]')){
 key.addEventListener('pointerdown',event=>{
  if(event.isPrimary&&event.button===0)key.classList.add('word-pressed');
 },{passive:true});
 for(const name of ['pointerup','pointercancel','pointerleave','blur']){
  key.addEventListener(name,()=>key.classList.remove('word-pressed'),{passive:true});
 }
 key.addEventListener('click',()=>{
  if(!glossary.open)return;
  const file=glossarySource(key);
  if(!file)return;
  stopGlossaryAudio();glossaryStatus.hidden=true;
  const playback=glossaryPlayback;activeGlossaryKey=key;key.classList.add('word-playing');
  if(glossaryAudio.getAttribute('src')!==file)glossaryAudio.setAttribute('src',file);
  else if(glossaryAudio.error)glossaryAudio.load();
  else glossaryAudio.currentTime=0;
  glossaryAudio.playbackRate=slow?.8:1;glossaryAudio.preservesPitch=true;glossaryAudio.webkitPreservesPitch=true;
  const failed=()=>{
   if(playback!==glossaryPlayback||!glossary.open)return;
   stopGlossaryAudio();glossaryStatus.textContent='再生できませんでした。ことばをもう一度タップしてください。';glossaryStatus.hidden=false;
  };
  glossaryAudio.onended=()=>{if(playback===glossaryPlayback&&glossaryAudio.ended)stopGlossaryAudio();};
  glossaryAudio.onerror=failed;glossaryAudio.play().catch(failed);
 });
}
let reviewing=false, savedPhase='', i=-1, slow=false, jp=false, currentSound=0, locked=false, attempts=0, corrections=0, spoken=0, seq=[],stopRecording=null,recordURL=null;
function elem(tag,cls='',txt=''){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
function button(label,cls,fn){const b=elem('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;}
function pinyin(line,mismatch=[]){
 const row=elem('div','line');row.lang='zh-CN';
 line.chars.forEach(([c,p],n)=>{const r=elem('ruby',mismatch.includes(n)?'warn':'',c);r.append(elem('rt','',p));row.append(r);});
 row.append(elem('span','',line.punct));return row;
}
function stopModel(){
 ++currentSound;model.onended=null;model.onerror=null;model.onpause=null;model.pause();
 lesson.querySelectorAll('.active').forEach(e=>e.classList.remove('active'));
}
function modelSpeed(){return slow?(model.getAttribute('src')?.startsWith('pinyin-human/') ? .8 : .88):1;}
function playModel(file,finish=()=>{},failed=()=>{}){
 stopModel();recorded.pause();$('audioError').replaceChildren();
 const token=currentSound;
 if(model.getAttribute('src')!==file)model.setAttribute('src',file);
 else if(model.error)model.load();
 else model.currentTime=0;
 model.playbackRate=modelSpeed();model.preservesPitch=true;model.webkitPreservesPitch=true;
 model.onended=()=>{if(token===currentSound&&model.ended&&model.getAttribute('src')===file){lesson.querySelectorAll('.active').forEach(e=>e.classList.remove('active'));finish();}};
 const onError=()=>{if(token===currentSound){$('audioError').textContent='音声を再生できませんでした。';if(i===-1) $('startAudio').textContent='▶ もう一度聞く';failed();}};
 model.onerror=onError;model.play().catch(onError);
}
model.addEventListener('timeupdate',()=>{
 if((i!==-1&&!reviewing)||model.paused||model.getAttribute('src')!=='dialogue-original.wav')return;
 (reviewing?review:root).querySelectorAll('.bubble').forEach((e,n)=>e.classList.toggle('active',n===(model.currentTime<1.776?0:1)));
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
let firstListeningPending=false;
function move(n){if(i<0&&n===0)firstListeningPending=true;cancelAdvance();stopModel();recorded.pause();if(stopRecording){stopRecording(false);stopRecording=null;}if(recordURL){URL.revokeObjectURL(recordURL);recordURL=null;recorded.removeAttribute('src');}
 i=n;render();
 // Only the first listening prompt in this run. Review keeps this question's state.
 const prompt=questions[i];
 if(firstListeningPending&&(prompt?.listen||prompt?.kind==='order')){
  firstListeningPending=false;
  // Invoke the same full-sentence playback as a manual tap, on the existing player.
  root.querySelector('#listen')?.click();
 }
}
function drawDialogue(card,isReview){
 for(const l of lines){
  const b=elem('div','bubble');const role=elem('div','role');
  const linePlay=button('▶','line-play',()=>{playModel(l.file);});
  linePlay.setAttribute('aria-label',l.speaker+'の文を聞く');
  role.append(elem('i'),elem('span','',l.speaker),linePlay);b.append(role,pinyin(l),elem('p','ja',l.ja));card.append(b);
 }
 const controls=elem('div','controls');
 const start=button('▶ 会話を聞く','primary',()=>{
  start.textContent='↻ 最初から聞く';
  playModel('dialogue-original.wav',isReview?()=>{start.textContent='↻ もう一度聞く';}:()=>move(0));
 });start.id=isReview?'reviewAudio':'startAudio';
 const continued=button(isReview?'練習に戻る':'練習へ','sub',isReview?resumePractice:()=>move(0));
 controls.append(start);
 if(isReview){
  continued.id='resumePractice';
  controls.append(continued);
 }else{
  continued.id='lessonPracticeStart';
  continued.classList.add('pre4-lesson-start');
  glossaryOpen.parentElement.classList.add('pre4-lesson-actions');
  glossaryOpen.after(continued);
 }
 card.append(controls,elem('p','note',isReview?'答えはそのまま。聞き直したら、同じ問題に戻れます。':'一度押すと、二人の会話が続けて流れます。'));hideTranslations();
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
 $('lessonPracticeStart')?.remove();
 glossaryOpen.parentElement.classList.remove('pre4-lesson-actions');
 const practice=i>=0&&i<questions.length;revisit.hidden=!practice;reviewBack.hidden=true;root.replaceChildren();$('audioError').textContent='';locked=false;seq=[];
 lesson.classList.toggle('practice',i!==-1);
 $('bar').style.width=i===-1?'0%':Math.round((i+1)/(questions.length+1)*100)+'%';
 $('counter').textContent=i<0?'レッスン 1':i>=questions.length?'完了':(i+1)+' / '+questions.length;
 $('title').textContent=i===-1?'名前を聞こう':i>=questions.length?'レッスン完了':'名前を聞こう';
 const card=elem('section','card');root.append(card);
 if(i===-1){
  $('phase').textContent='はじめまして';drawDialogue(card,false);return;
 }
 if(i>=questions.length){
  $('phase').textContent='おつかれさまでした';
  card.append(elem('h2','','会話をもう一度、通して聞こう。'),elem('p','status','2文の漢字を一字ずつ確認し、声調・語順'+(spoken?'と、録音した'+spoken+'文の聞き返し':'')+'を練習しました。'));
  for(const l of lines)card.append(pinyin(l));
  const row=elem('div','controls');row.append(button('▶ 会話を聞く','primary',()=>playModel('dialogue-original.wav')),button('最初から','sub',()=>{attempts=corrections=spoken=0;move(-1);}));card.append(row);
  const test=elem('a','back primary','確認問題へ');test.href='../../../practice-session.html?track=pre4&unit=pre4-u01&mode=station&lesson=1&autolisten=1&v=301.666';card.append(test,elem('p','note','いつもの確認問題で学習を記録できます。'));return;
 }
 const q=questions[i],l=lines[q.line];
 $('phase').textContent=q.kind==='speak'?'03 · まねして話す':q.kind==='order'?'02 · 会話を組み立てる':'01 · 音とピンイン';
 const names={pinyin:'漢字のピンインを選ぼう',initial:'最初の音（声母）を選ぼう',final:'後ろの音（韻母）を選ぼう',tone:'この文では、どの声調？',order:'聞こえた順に、ことばをタップ',speak:'お手本を聞いて、まねして言おう'};
 card.append(elem('h2','',names[q.kind]));
 if(q.kind==='speak'){speaking(card,q,l);return;}
 const status=elem('p','status');status.setAttribute('role','status');
 const modelBtn=button('▶ 文を聞く','sub',()=>{
  if(advancement?.file){playFeedback(advancement);return;}
  playModel(l.file);
 });modelBtn.id='listen';
 if(q.kind==='order'){
  const ja=elem('p','note',l.ja);card.append(ja,modelBtn);
  const slots=elem('div','dock'),pool=elem('div','opts');card.append(slots,pool,status);
  function checkOrder(){
   if(locked||seq.length!==l.words.length)return;
   attempts++;
   if(seq.join('|')!==l.words.join('|')){corrections++;status.textContent='もう一度聞こう。上のことばをタップすると外せます。';return;}
   locked=true;slots.replaceChildren(pinyin(l));pool.hidden=true;status.textContent='正解！';
   scheduleAdvance(550,l.file);
  }
  function redraw(){
   slots.replaceChildren();pool.replaceChildren();
   for(const t of seq)slots.append(button(t,'',()=>{seq.splice(seq.indexOf(t),1);status.textContent='';redraw();}));
   for(const t of q.opts){
    const b=button(t,'',()=>{seq.push(t);status.textContent='';redraw();checkOrder();});
    b.disabled=seq.includes(t);pool.append(b);
   }
  }
  redraw();return;
 }
 const target=elem('div','target',q.kind==='pinyin'?l.chars[q.n][0]:q.char);target.lang='zh-CN';card.append(target);
 if(q.kind==='pinyin'&&l.chars[q.n][0]==='叫'){const context=elem('p','note',l.text+l.punct);context.lang='zh-CN';card.append(context);}
 if(q.hint)card.append(elem('p','note',q.hint));
 card.append(modelBtn);
 const pool=elem('div','opts');
 for(const val of q.opts){
  const b=button(val,'',()=>{
    if(locked)return; attempts++;
    if(val!==q.correct){corrections++;b.classList.add('bad');status.textContent='もう一度。文の中の音を聞いてみよう。';return;}
    locked=true;pool.querySelectorAll('button').forEach(x=>x.disabled=true);b.classList.remove('bad');b.classList.add('ok');b.disabled=false;
    status.textContent=q.kind==='tone'?'正解。「名字」の「字」はこの文では軽く短く読みます。':'正解！';const context=pinyin(l);
    if(q.kind==='pinyin'){
      context.children[q.n].classList.add('warn');
      modelBtn.textContent='▶ 発音を聞き直す';
    }
    card.append(context);
    if(q.kind==='pinyin')scheduleAdvance(470,pinyinSource(q));
    else scheduleAdvance(q.kind==='tone'?1800:1100);
  });
  b.lang=q.kind==='tone'?'ja':'zh-Latn';pool.append(b);
 }
 card.append(pool,status);
}
function speaking(card,q,l){
 const local=i;
 card.append(pinyin(l));
 card.append(elem('p','note','読み終わると、自分の声が自動で流れます。'));
 const row=elem('div','controls'),tail=elem('div','controls'),info=elem('p','status');info.setAttribute('role','status');
 const playInfo=elem('p','status');playInfo.hidden=true;playInfo.setAttribute('role','status');
 const modelButton=button('▶ お手本','sub',()=>playModel(l.file));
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
  ++replaySequence;playInfo.hidden=true;
  stopModel();recorded.pause();rec.disabled=true;revisit.disabled=true;glossaryOpen.disabled=true;modelButton.disabled=true;own.disabled=true;next.disabled=true;info.textContent='マイクの許可を待っています…';
  const restoreControls=()=>{rec.disabled=false;revisit.disabled=false;glossaryOpen.disabled=false;modelButton.disabled=false;own.disabled=false;next.disabled=false;};
  let stream,m,stopTimer,show=true,scope=null,quietTimer;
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
   if(local!==i||reviewing||!root.contains(card)){closeMeter();audioSession.releaseMicrophone(stream);restoreControls();return;}
   m=audioSession.createRecorder(stream);const chunks=[];m.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   m.onstop=()=>{
    closeMeter();audioSession.releaseMicrophone(stream);if(!show||i!==local)return;
    rec.textContent='● もう一度録音';restoreControls();
    if(!chunks.length){info.textContent='録音がありません。もう一度試してください。';return;}
    if(recordURL)URL.revokeObjectURL(recordURL);
    recordURL=URL.createObjectURL(new Blob(chunks,{type:m.mimeType}));recorded.src=recordURL;
    own.hidden=false;info.textContent='録音できました。お手本と聞き比べてね。';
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
     const pcm=new Float32Array(meter.fftSize),started=performance.now();let voiced=0,last=0;
     quietTimer=setInterval(()=>{
      if(scope?.state!=='running')return;
      meter.getFloatTimeDomainData(pcm);let sum=0;for(const v of pcm)sum+=v*v;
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
 card.append(info,playInfo);
}
window.addEventListener('pagehide',()=>{clearTimeout(advanceTimer);if(stopRecording)stopRecording(false);stopModel();stopGlossaryAudio();recorded.pause();});
window.addEventListener('pageshow',resumeAdvance);
render();
})();
