'use strict';
(()=>{
const $=id=>document.getElementById(id);
const lines=[
{speaker:'朝 · 会ったとき',text:'老师早上好。',py:[['老','lǎo'],['师','shī'],['早','zǎo'],['上','shang'],['好','hǎo']],ja:'先生、おはようございます。',file:'audio/morning.mp3'},
{speaker:'帰り · 別れるとき',text:'老师，再见！',py:[['老','lǎo'],['师','shī'],['，',''],['再','zài'],['见','jiàn']],ja:'先生、さようなら！',file:'audio/goodbye.mp3'}
];
const questions=[
{kind:'choose',label:'場面に合うあいさつ',line:0,scene:0,title:'朝、先生に会いました。何と言う？',opts:['早上好','晚上好','晚安'],correct:0,sound:'audio/morning.mp3',tip:'朝に会ったら「早上好」。'},
{kind:'choose',label:'聞き取り',line:0,scene:1,title:'これは、いつ会ったときのあいさつ？',opts:['朝','午後','夜'],correct:1,listen:true,file:'audio/afternoon.mp3',sound:'audio/afternoon.mp3',tip:'「下午好」は午後に会ったとき。'},
{kind:'choose',label:'場面に合うあいさつ',line:1,scene:2,title:'夜、先生に会いました。何と言う？',opts:['晚安','再见','晚上好'],correct:2,sound:'audio/evening.mp3',tip:'夜でも、会ったばかりなら「晚上好」です。'},
{kind:'choose',label:'聞き比べ',line:1,scene:2,title:'寝る前に別れるときは、どちら？',opts:['晚上好','晚安'],correct:1,sound:'audio/goodnight.mp3',tip:'「晚安」は寝る前。「我先去睡觉了，晚安！」'},
{kind:'choose',label:'ピンイン',line:0,scene:0,title:'「早上好」の「早」のピンインは？',opts:['zào','zǎo','zhǎo'],correct:1,sound:'audio/morning.mp3',tip:'「早」は zǎo（第3声）です。'},
{kind:'choose',label:'ピンイン',line:1,scene:2,title:'「晚上好」の「晚」のピンインは？',opts:['wàn','wān','wǎn'],correct:2,sound:'audio/evening.mp3',tip:'「晚」は wǎn（第3声）。「晚安」でも同じです。'},
{kind:'choose',label:'ピンイン',line:1,scene:1,title:'「再见」の「见」はどう読む？',opts:['jiàn','jiān','jiǎn'],correct:0,sound:'audio/goodbye.mp3',tip:'「见」は jiàn（第4声）。'},
{kind:'order',label:'文を組み立てる',line:0,scene:0,title:'朝のあいさつを、聞こえた順に並べよう',opts:['好','老师','早上'],correct:['老师','早上','好'],tip:'相手を最初に呼んで、それから「早上好」。'},
{kind:'order',label:'文を組み立てる',line:1,scene:1,title:'帰りのあいさつを、聞こえた順に並べよう',opts:['见','老师','再'],correct:['老师','再','见'],tip:'「老师，再见！」先生にさようならを言います。'},
{kind:'choose',label:'聞き取り',line:1,scene:1,title:'次はいつ会うと言っていますか？',opts:['明日','今日','あさって'],correct:0,listen:true,file:'audio/tomorrow.mp3',sound:'audio/tomorrow.mp3',tip:'「明天见」は「また明日」。'},
{kind:'speak',label:'音読',line:0,scene:0,title:'お手本を聞いて、まねして言おう'},
{kind:'speak',label:'音読',line:1,scene:1,title:'お手本を聞いて、まねして言おう'}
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
for(const key of glossary.querySelectorAll('[data-word-src]')){
 key.addEventListener('click',()=>{
  if(!glossary.open)return;
  const file=key.dataset.wordSrc;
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
 row.append(elem('span','',l.text.slice(-1)));return row;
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
 const activeLine=model.currentTime<1.68?0:1;
 window.KP_GREETING_STORY?.line(activeLine);
 (reviewing?review:root).querySelectorAll('.bubble').forEach((e,n)=>e.classList.toggle('active',n===activeLine));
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
 extra.append(elem('h2','',"時間や場面に合うあいさつ"));
 for(const [word,py,context,file] of [["下午好","xiàwǔ hǎo","午後に会ったとき","../../../assets/audio/pre4-glossary/checked-word-4e0b-5348-597d.mp3"],["晚上好","wǎnshang hǎo","夜に会ったとき","../../../assets/audio/pre4-glossary/checked-word-665a-4e0a-597d.mp3"],["晚安","wǎn’ān","寝る前に別れるとき","../../../assets/audio/pre4-glossary/checked-word-665a-5b89.mp3"],["明天见","míngtiān jiàn","明日も会う人と別れるとき","../../../assets/audio/pre4-glossary/checked-word-660e-5929-89c1.mp3"]]){
  const line=elem('div','extra-teaching-row');
  const note=elem('p','note',context);
  const sound=button('▶','line-play',()=>{window.KP_GREETING_STORY?.word(word);playModel(file);});
  sound.setAttribute('aria-label',word+'の例を聞く');
  const words=elem('p','line');words.lang='zh-CN';
  const ruby=elem('ruby','',word);ruby.append(elem('rt','',py));words.append(ruby);
  const group=elem('div','');group.append(note,words);line.append(group,sound);extra.append(line);
 }
 card.append(extra);
}
function drawDialogue(card,isReview){
 window.KP_GREETING_STORY?.teaching();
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
 window.KP_GREETING_STORY?.practice();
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
 if(i>=0)window.KP_GREETING_STORY?.practice();
 revisit.hidden=!practice;reviewBack.hidden=true;root.replaceChildren();delete $('dayScene').querySelector('.scene-mark').dataset.on;$('audioError').textContent='';locked=false;seq=[];
 lesson.classList.toggle('practice',i!==-1);
 $('bar').style.width=i<0?'0%':i>=questions.length?'100%':Math.round((i+1)/questions.length*100)+'%';
 $('counter').textContent=i<0?'準4級 · 第3課':i>=questions.length?'完了':(i+1)+' / '+questions.length;
 $('title').textContent=i>=questions.length?'レッスン完了':'朝・夜のあいさつと別れ';
 const card=elem('section','card');root.append(card);
 if(i<0){$('phase').textContent='あいさつと基本のやりとり';drawDialogue(card,false);return;}
 if(i>=questions.length){
  $('phase').textContent='おつかれさまでした';
  card.append(elem('h2','','今日の二文を、もう一度。'),...lines.map(l=>chinese(l.text)),
   elem('p','note','夜に会ったら「晚上好」、寝る前なら「晚安」。'));
  const row=elem('div','controls');
  row.append(button('▶ 二文を聞く','primary',()=>playModel('audio/dialogue.wav')),button('最初から','sub',()=>{attempts=corrections=spoken=0;move(-1);}));
  const route=elem('a','back','学習ロードに戻る');route.href=$('routeBack').href;
  const confirm=elem('a','back primary','確認問題へ');
  confirm.href='../../../practice-session.html?track=pre4&unit=pre4-u01&mode=station&lesson=3&autolisten=1&v=301.666';
  card.append(row,confirm,route,elem('p','note','学習記録は確認問題を終えると保存されます。'));return;
 }
 const q=questions[i],l=lines[q.line];
 const marker=$('dayScene').querySelector('.scene-mark');marker.dataset.on='1';marker.style.left=(q.scene*100/3)+'%';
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
