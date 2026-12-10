'use strict';
(()=>{
const $=id=>document.getElementById(id);
const lines=[
 {speaker:'小音',text:'谢谢你。',py:[['谢','xiè'],['谢','xie'],['你','nǐ']],ja:'ありがとう。',file:'audio/thanks.mp3'},
 {speaker:'友だち',text:'不客气。',py:[['不','bú'],['客','kè'],['气','qi']],ja:'どういたしまして。',file:'audio/reply.mp3'}
];
const questions=[
 {kind:'choose',label:'聞き取り',line:0,title:'聞こえたひとことは、どんな意味？',opts:['ありがとう','ごめんなさい','さようなら'],correct:0,listen:true,tip:'「谢谢你」は相手にお礼を伝える表現です。'},
 {kind:'choose',label:'会話の返事',line:0,title:'お礼を言われたら、どう返す？',opts:['对不起','再见','不客气'],correct:2,listen:true,sound:'audio/reply.mp3',tip:'「谢谢你」には「不客气」と返せます。'},
 {kind:'choose',label:'ピンイン',line:0,title:'最初の「谢」はどう読む？',opts:['xiě','xiè','xié'],correct:1,sound:'audio/thanksword.mp3',tip:'一つ目は第4声。続けて「xièxie」と発音します。'},
 {kind:'choose',label:'ピンイン',line:0,title:'「谢谢」の二つ目の「谢」は？',opts:['xiē','xie','xiè'],correct:1,sound:'audio/thanksword.mp3',tip:'二つ目は軽声。短く軽く発音します。'},
 {kind:'choose',label:'ピンイン',line:0,title:'「你」のピンインは？',opts:['ní','nì','nǐ'],correct:2,sound:'audio/ni.mp3',tip:'「你」は nǐ（第3声）です。'},
 {kind:'choose',label:'文の中の声調',line:1,title:'「不客气」の「不」は、ここではどう読む？',opts:['bù','bú','bǔ'],correct:1,sound:'audio/reply.mp3',tip:'「客」が第4声なので、この「不」は bú になります。'},
 {kind:'choose',label:'ピンイン',line:1,title:'「客」のピンインは？',opts:['kè','kě','kē'],correct:0,sound:'audio/ke.mp3',tip:'「客」は kè（第4声）です。'},
 {kind:'choose',label:'文の中の声調',line:1,title:'「不客气」の最後の「气」は？',opts:['qí','qì','qi'],correct:2,sound:'audio/reply.mp3',tip:'「不客气」の最後は軽声。単独の「气」や「空气」では qì（第4声）です。'},
 {kind:'order',label:'文を組み立てる',line:0,title:'聞こえた順に、タップしよう',opts:['你','谢'],correct:['谢','谢','你'],tip:'「谢」を二回、最後に「你」。'},
 {kind:'order',label:'文を組み立てる',line:1,title:'聞こえた順に、タップしよう',opts:['气','不','客'],correct:['不','客','气'],tip:'「不・客・气」で一つの返事です。'},
 {kind:'choose',label:'場面で聞き取る',line:0,title:'何のお礼を言っていますか？',listen:true,file:'audio/book.mp3',sound:'audio/book.mp3',opts:['本をありがとう','本を貸してください','どうぞおかけください'],correct:0,tip:'谢谢你的书：本をありがとう。'},
 {kind:'choose',label:'ことばを広げる',line:1,title:'聞こえたことばを選ぼう',listen:true,file:'audio/bucuo.mp3',sound:'audio/bucuo.mp3',opts:['不错','客人','空气'],correct:0,tip:'不错：いいね、悪くない。「不」はこのことばでも bú です。'},
 {kind:'choose',label:'ことばを広げる',line:1,title:'聞こえたことばを選ぼう',listen:true,file:'audio/keren.mp3',sound:'audio/keren.mp3',opts:['空气','不错','客人'],correct:2,tip:'客人：お客さん。'},
 {kind:'choose',label:'ことばを広げる',line:1,title:'聞こえたことばを選ぼう',listen:true,file:'audio/kongqi.mp3',sound:'audio/kongqi.mp3',opts:['客人','空气','不错'],correct:1,tip:'空气：空気。「气」はここでは第4声です。'},
 {kind:'speak',label:'音読',line:0,title:'お手本を聞いて、まねして言おう'},
 {kind:'speak',label:'音読',line:1,title:'お手本を聞いて、まねして言おう'}
];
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
for(const key of glossary.querySelectorAll('[data-clip]')){
 key.addEventListener('click',()=>{
  if(!glossary.open)return;
  const file='audio/'+key.dataset.clip+'.mp3';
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
let reviewing=false, savedPhase='', i=-1, slow=false, jp=false, currentSound=0, locked=false, attempts=0, corrections=0, spoken=0, seq=[],stopRecording=null,recordURL=null;
function elem(tag,cls='',txt=''){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
function button(label,cls,fn){const b=elem('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;}
function chinese(text){const n=elem('p','chinese-line',text);n.lang='zh-CN';return n;}
function withPinyin(l){
 const row=elem('p','line');row.lang='zh-CN';
 for(const [w,py] of l.py){const r=elem('ruby','',w);r.append(elem('rt','',py));row.append(r);}
 row.append(elem('span','','。'));return row;
}
function stopModel(){
 ++currentSound;model.onended=null;model.onerror=null;model.onpause=null;model.pause();
 lesson.querySelectorAll('.active').forEach(e=>e.classList.remove('active'));
}
function modelSpeed(){return slow?.88:1;}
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
 if((i!==-1&&!reviewing)||model.paused||model.getAttribute('src')!=='audio/dialogue.wav')return;
 (reviewing?review:root).querySelectorAll('.bubble').forEach((e,n)=>e.classList.toggle('active',n===(model.currentTime<1.512?0:1)));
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
function drawExtraWords(card){
 const extra=elem('section','extra-teaching');
 extra.append(elem('h2','',"「不・客・气」を使う別のことば"));
 for(const [word,py,context,file] of [["不错","búcuò","ほめるとき：「いいね」","audio/bucuo.mp3"],["客人","kèrén","家や店に来る人：「お客さん」","audio/keren.mp3"],["空气","kōngqì","私たちの周りにある「空気」","audio/kongqi.mp3"]]){
  const line=elem('div','extra-teaching-row');
  const note=elem('p','note',context);
  const sound=button('▶','line-play',()=>playModel(file));
  sound.setAttribute('aria-label',word+'の例を聞く');
  const words=elem('p','line');words.lang='zh-CN';
  const ruby=elem('ruby','',word);ruby.append(elem('rt','',py));words.append(ruby);
  const group=elem('div','');group.append(note,words);line.append(group,sound);extra.append(line);
 }
 card.append(extra);
}
function drawDialogue(card,isReview){
 for(const l of lines){
  const b=elem('div','bubble');const role=elem('div','role');
  role.append(elem('i'),elem('span','',l.speaker));b.append(role,withPinyin(l),elem('p','ja',l.ja));card.append(b);
 }
 const controls=elem('div','controls');
 const start=button('▶ 会話を聞く','primary',()=>{
  start.textContent='↻ 最初から聞く';
  playModel('audio/dialogue.wav',isReview?()=>{start.textContent='↻ もう一度聞く';}:()=>move(0));
 });start.id=isReview?'reviewAudio':'startAudio';
 const continued=button(isReview?'練習に戻る':'練習へ','sub',isReview?resumePractice:()=>move(0));
 if(isReview)continued.id='resumePractice';
 controls.append(start,continued);card.append(controls,elem('p','note',isReview?'答えはそのまま。聞き直したら、同じ問題に戻れます。':'二つの文を続けて聞きます。'));drawExtraWords(card);hideTranslations();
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
 $('bar').style.width=i<0?'0%':i>=questions.length?'100%':Math.round((i+1)/questions.length*100)+'%';
 $('counter').textContent=i<0?'準4級 · 第2課':i>=questions.length?'完了':(i+1)+' / '+questions.length;
 $('title').textContent=i>=questions.length?'レッスン完了':'お礼に返事をしよう';
 const card=elem('section','card');root.append(card);
 if(i<0){$('phase').textContent='あいさつと基本のやりとり';drawDialogue(card,false);return;}
 if(i>=questions.length){
  $('phase').textContent='おつかれさまでした';
  card.append(elem('h2','','今日の二文を、もう一度。'),...lines.map(l=>chinese(l.text)),
   elem('p','note','本を借りたときや、誰かに助けてもらったときに「谢谢你」「不客气」を使ってみよう。'));
  const row=elem('div','controls');
  row.append(button('▶ 二文を聞く','primary',()=>playModel('audio/dialogue.wav')),button('最初から','sub',()=>{attempts=corrections=spoken=0;move(-1);}));
  const route=elem('a','back','学習ロードに戻る');route.href=$('routeBack').href;
  const confirm=elem('a','back primary','確認問題へ');
  confirm.href='../../../practice-session.html?track=pre4&unit=pre4-u01&mode=station&autolisten=1&v=301.666&lesson=2';
  card.append(row,confirm,route,elem('p','note','学習記録は確認問題を終えると保存されます。'));return;
 }
 const q=questions[i],l=lines[q.line];
 $('phase').textContent=q.label;card.append(elem('h2','',q.title));
 if(q.kind==='speak'){speaking(card,q,l);return;}
 
 if(q.stem)card.append(chinese(q.stem));
 if(q.passage){const text=chinese(q.passage);text.id='readPassage';card.append(text);}
 const status=elem('p','status');status.setAttribute('role','status');
 if(q.listen||q.kind==='order'){
  const hear=button('▶ 聞く','sub',()=>{
   if(advancement?.file){playFeedback(advancement);return;}
   playModel(q.file??l.file);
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
   seq.forEach((w,n)=>dock.append(button(w,'sub',()=>{if(!locked){seq.splice(n,1);status.textContent='';redraw();}})));
   for(const w of q.opts){
    const tile=button(w,'',()=>{
     if(locked||seq.filter(x=>x===w).length>=q.correct.filter(x=>x===w).length)return;
     seq.push(w);status.textContent='';redraw();
     if(seq.length!==q.correct.length)return;
     attempts++;
     if(seq.join('|')!==q.correct.join('|')){
      corrections++;status.textContent='音声の順番と違います。選んだことばを押すと外せます。';return;
     }
     dock.replaceChildren(chinese(l.text));correct();
    });tile.disabled=seq.filter(x=>x===w).length>=q.correct.filter(x=>x===w).length;tile.lang='zh-CN';pool.append(tile);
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
function speaking(card,q,l){
 const local=i;
 card.append(withPinyin(l));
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
   if(local!==i||reviewing||!root.contains(card)){closeMeter();audioSession.releaseMicrophone(stream);restoreControls();return;}
   m=audioSession.createRecorder(stream);const chunks=[];m.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   m.onstop=()=>{
    closeMeter();audioSession.releaseMicrophone(stream);if(!show||i!==local)return;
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
 card.append(info,playInfo);
}
window.addEventListener('pagehide',()=>{clearTimeout(advanceTimer);if(stopRecording)stopRecording(false);stopModel();stopGlossaryAudio();recorded.pause();});
window.addEventListener('pageshow',resumeAdvance);
render();
})();
