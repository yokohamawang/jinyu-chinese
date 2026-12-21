/* 301.353 — lesson quiz: listening, pinyin input, stroke order and real handwriting.
   Uses the existing handwriting canvas; does not implement a second handwriting recognizer. */
(()=>{
 'use strict';
 const popup=document.createElement('section');popup.id='kp351Test';popup.className='kp351-test';popup.hidden=true;
 popup.setAttribute('role','dialog');popup.setAttribute('aria-modal','true');popup.setAttribute('aria-label','漢字のミニテスト');
 popup.innerHTML='<div class="kp351-test-card"><header><div><small id="kp353TestLesson">今日の漢字</small><h2>ミニテスト</h2></div><button type="button" id="kp351Close" aria-label="テストを閉じる">×</button></header><div id="kp351TestBody" class="kp351-test-body" aria-live="polite"></div></div>';
 document.body.append(popup);
 const body=popup.querySelector('#kp351TestBody'),subtitle=popup.querySelector('#kp353TestLesson');
 let feedbackOverlay=null,entries=[],questions=[],index=0,score=0,errors=[],corrects=[],locked=false,awaitingWriting=false,writingMistake=false,writingWrongStroke=0,lessonId='',reviewOnly=false,reviewRows=[],saving=false,previewOnly=false,onExit,originalPass=null,immediateReview=false,stopQuizAudio=null,alreadyPassed=false;
 const shuffle=arr=>{const result=arr.slice();for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result};
 const add=(tag,cls,text,parent=body)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;parent.append(n);return n};
 const button=(label,fn,cls='')=>{const n=add('button','kp351-action '+cls,label);n.type='button';n.onclick=fn;return n};
 // Historic quiz speech used the same Mandarin voice selected in the course.
 // Do not replace a usable course voice with the older bundled quiz recordings.
 const explicitReadings=new Map([
   ['乐',{pinyin:'yuè',speech:'月',file:'yue4'}],
   ['兴',{pinyin:'xìng',speech:'姓',file:'xing4'}],
   ['便',{pinyin:'pián',speech:'骈',file:'pian2'}],
   ['个',{pinyin:'gè',speech:'各',file:'ge4'}]
 ]);
 function quizAudio(launch,item,onEnd,onError,onStart=()=>{}){
   const explicit=explicitReadings.get(item.char);
   const reading=explicit?.pinyin===item.pinyin?explicit:null;
   const bank=window.KP_HANZI_MEDIA_RECORDINGS;
   let active=true,stopSpeech,stopMedia;
   let sourceKey=item.char;
   if(reading&&bank){
     sourceKey='quiz679:'+item.char;
     bank[sourceKey]='/assets/audio/hanzi-quiz/301.679/'+reading.file+'.mp3';
   }
   const finish=cb=>{if(active){active=false;cb();}};
   const fallback=()=>{
     if(!active)return;
     try{stopMedia=launch(sourceKey,()=>finish(onEnd),()=>finish(onError));}
     catch(_){finish(onError);}
   };
   try{
     const synth=window.speechSynthesis,session=window.KP_AUDIO_SESSION;
     const voices=synth?.getVoices?.()||[];
     // If a handset exposes voices, only select Mandarin Simplified. When
     // Safari hasn't enumerated them yet, ask for zh-CN just as the course does.
     const canSpeak=synth&&session?.speakMandarinWithRecovery&&
       (!voices.length||voices.some(v=>/^zh[-_](CN|Hans)/i.test(v.lang)));
     if(canSpeak)stopSpeech=session.speakMandarinWithRecovery(reading?.speech||item.char,{
       rate:.66,onStart,onResult:({failure,started})=>{
         if(!active)return;
         if(!failure)finish(onEnd);
         else if(!started)fallback();
         else finish(onError);
       }
     });
     else fallback();
   }catch(_){fallback();}
   return ()=>{active=false;stopSpeech?.();stopMedia?.();};
 }
 const answerKey=q=>q.type==='pinyin'?q.item.pinyin:q.type==='stroke'?String(q.stroke+1):q.item.char;
 const toneMarks={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'};
 const cleanPinyin=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'').replace(/u:|v/g,'ü');
 const barePinyin=value=>value.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g,'').normalize('NFC');
 function withTone(word,n){
   if(n===0||n===5)return word;
   let at=word.indexOf('a');
   if(at<0)at=word.indexOf('e');
   if(at<0&&word.includes('ou'))at=word.indexOf('o');
   if(at<0)for(let i=word.length-1;i>=0;i--)if(toneMarks[word[i]]){at=i;break}
   return at<0?word:word.slice(0,at)+toneMarks[word[at]][n-1]+word.slice(at+1);
 }
 const normalize=value=>cleanPinyin(value).replace(/([a-zü]+)([0-5])/g,(_,word,tone)=>withTone(word,Number(tone)));
 function pinyinAnswer(q){
   const form=add('form','kp837-pinyin');
   const input=add('input','kp353-pinyin-input',undefined,form);
   input.type='text';input.autocapitalize='off';input.autocomplete='off';input.spellcheck=false;
   input.inputMode='text';input.enterKeyHint='done';input.maxLength=24;
   input.placeholder='例：ma';input.setAttribute('aria-label','ピンインのつづり');
   const group=add('div','kp837-tones',undefined,form);group.setAttribute('role','group');group.setAttribute('aria-label','声調を選ぶ');
   const texts=['1声','2声','3声','4声','軽声'];
   let selected=-1, answer='';
   const tones=texts.map((label,i)=>{
     const btn=add('button','kp837-tone',undefined,group);btn.type='button';
     add('span','kp837-tone-label',label,btn);
     add('span','kp837-tone-value','',btn).lang='zh-Latn-pinyin';
     btn.onclick=()=>{selected=i;input.blur();sync()};
     return btn;
   });
   const check=add('button','kp351-action primary','答え合わせ',form);check.type='submit';
   function sync(){
     const typed=cleanPinyin(input.value), normalized=normalize(typed), base=barePinyin(normalized);
     const valid=/^[a-zü]+$/.test(base)&&/[aeiouü]/.test(base)&&!/[0-9]/.test(normalized);
     const forms=valid?texts.map((_,i)=>withTone(base,i+1)):[];
     const direct=valid&&(typed!==barePinyin(typed)||/[0-5]$/.test(typed))?forms.indexOf(normalized):-1;
     const tone=selected>=0?selected:direct;
     answer=tone>=0?forms[tone]||'':'';
     tones.forEach((btn,i)=>{
       btn.disabled=!valid;
       btn.setAttribute('aria-pressed',String(valid&&tone===i));
       btn.lastElementChild.textContent=forms[i]||'';
       btn.setAttribute("aria-label", forms[i]?texts[i]+" "+forms[i]:texts[i]);
     });
     check.disabled=!answer;
   }
   input.addEventListener('input',()=>{selected=-1;sync()});
   input.addEventListener('compositionend',()=>{selected=-1;sync()});
   form.onsubmit=event=>{
     event.preventDefault();
     if(!answer||locked)return;
     input.disabled=true;tones.forEach(btn=>{btn.disabled=true});check.disabled=true;
     resolve(q,answer,answer===normalize(q.item.pinyin));
   };
   sync();
 }
 const allRows=()=>entries.map(e=>e.char);
 const play=char=>{try{if(typeof playHanziSystemVoice==='function')playHanziSystemVoice(char);else if(typeof playHanziRecognitionCharacter==='function')playHanziRecognitionCharacter(char)}catch(_){}};
 function exitTest(){
   if(saving||popup.hidden)return;
   stopQuizAudio?.();
   popup.hidden=true;
   awaitingWriting=false;
   hideAnswerFeedback();
   const leave=onExit;onExit=undefined;leave?.();
 }
 popup.querySelector('#kp351Close').onclick=exitTest;
 function makeQuestions(){
   // A six-question lesson assessment with all four required question families.
   const order=shuffle(entries);
   const pick=i=>order[i%order.length];
   questions=[{type:'listen',item:pick(0)},{type:'pinyin',item:pick(1)},
     {type:'stroke',item:pick(2)},{type:'writing',item:pick(0)},
     {type:'listen',item:pick(1)},{type:'pinyin',item:pick(2)}];
   if(lessonId===window.KP_HANZI_SCOPE?.unitId&&entries.length>3){
     questions=shuffle(entries).slice(0,10).map((item,i)=>({item,type:['listen','pinyin','stroke','writing'][i%4]}));
   }
   if(reviewOnly){
     const allowed=new Set(['listen','pinyin','stroke','writing']);
     questions=reviewRows.filter(row=>allowed.has(row.type)).map(row=>({type:row.type,stroke:row.stroke,item:entries.find(e=>e.char===row.char)})).filter(q=>q.item);
     if(!questions.length)questions=[{type:'listen',item:pick(0)}];
   }
   questions.forEach(q=>{if(q.type==='stroke'&&!Number.isInteger(q.stroke))q.stroke=Math.floor(Math.random()*q.item.strokes.length)});
   index=0;score=0;errors=[];corrects=[];locked=false;awaitingWriting=false;writingMistake=false;
 }
 async function getProgress(){
   const client=await window.KP_ACCOUNT_API?.getClient?.();const auth=client?(await client.auth.getUser()).data:null;
   if(!auth?.user)return null;
   const unitId=window.KP_HANZI_SCOPE?.unitId||'pre4-u01';
   const {data,error}=await client.from('course_progress').select('status,completed_at,review_checks').eq('user_id',auth.user.id).eq('course_id','hanzi-pre4-course').eq('unit_id',unitId).maybeSingle();
   if(error)throw error;return {client,user:auth.user,unitId,data};
 }
 // Keep mistake history (attempt count, last wrong answer and correction status).
 // A correct later answer marks a record reviewed, but never erases the mistake.
 const passingScore=()=>lessonId===window.KP_HANZI_SCOPE?.unitId?8:5;
 function canCompleteAfterReview(checks){
   const fullTotal=passingScore()===8?10:6;
   const records=checks['mistakes:'+lessonId]||[];
   return !checks['unitTest:'+lessonId]?.passed_at&&records.length>0&&records.every(row=>row.reviewed_at)&&
     (checks['testHistory:'+lessonId]||[]).some(a=>a.total===fullTotal&&a.review!==true);
 }
 function updateAttempt(checks){
   const key='mistakes:'+lessonId,historyKey='testHistory:'+lessonId;
   const records=Array.isArray(checks[key])?checks[key].map(row=>({...row})):[];
   const history=checks[historyKey]||[],now=new Date().toISOString();
   errors.forEach(err=>{
     let row=records.find(r=>r.char===err.char&&r.type===err.type);
     if(!row){row={char:err.char,type:err.type,first_at:now,attempts:0};records.push(row)}
     row.attempts++;row.last_at=now;row.wrong=err.wrong;row.correct=err.correct;row.reviewed_at=null;
   });
   corrects.forEach(item=>{
     const row=records.find(r=>r.char===item.char&&r.type===item.type);
     if(row&&!errors.some(err=>err.char===item.char&&err.type===item.type))row.reviewed_at=now;
   });
   checks[key]=records;
   checks[historyKey]=[...history,{date:now,score,total:questions.length,review:reviewOnly,
     errors:errors.map(err=>({char:err.char,type:err.type}))}].slice(-25);
   return reviewOnly&&errors.length===0&&corrects.length>0&&canCompleteAfterReview(checks);
 }
 async function recordAttempt(){
   if(previewOnly)return {correctedPass:false};
   const account=await getProgress();
   if(!account){
     const unit=window.KP_HANZI_SCOPE?.unitId||'pre4-u01';
     let correctedPass=false;
     window.KP_HANZI_GUEST?.update(unit,checks=>{correctedPass=updateAttempt(checks)});
     return {correctedPass};
   }
   const {client,user,unitId,data}=account,checks={...(data?.review_checks||{})};
   const correctedPass=updateAttempt(checks);
   const now=new Date().toISOString();
   const payload={user_id:user.id,course_id:'hanzi-pre4-course',unit_id:unitId,status:data?.status||'started',review_checks:checks,last_visited_at:now,updated_at:now};
   if(data?.completed_at)payload.completed_at=data.completed_at;
   const {error}=await client.from('course_progress').upsert(payload,{onConflict:'user_id,course_id,unit_id'});
   if(error)throw error;
   return {correctedPass};
 }
 function intro(){
   body.replaceChildren();add('div','kp351-mascot','🐼');add('h3','kp351-title','今日の漢字、覚えたかな？');
   add('p','kp351-description',reviewOnly?'以前まちがえた問題を復習しよう。':('聞く・ピンイン・筆順・書く の'+(lessonId===window.KP_HANZI_SCOPE?.unitId?'10問。8問':'6問。5問')+'正解でクリア！'));
   add('p','kp351-description','まちがえても大丈夫。答えを確認して、もう一度挑戦しよう。');
   button('テストを始める',()=>{makeQuestions();renderQuestion()},'primary');
   const note=add('p','kp351-description','まちがえた問題は復習記録に残ります。');note.style.fontSize='12px';
 }
 function resolve(q,value,correct){
   if(locked)return;locked=true;
   if(correct){score++;corrects.push({char:q.item.char,type:q.type})}
   else errors.push({char:q.item.char,type:q.type,wrong:String(value),correct:answerKey(q),stroke:q.stroke});
   const message=correct?(q.type==='pinyin'?'○ 正解！ '+answerKey(q):'○ 正解！ よくできました。'):q.type==='writing'
     ?('× '+String(value)+'。その筆画の始点・方向を確認して、もう一度練習しよう。')
     :('× 「'+q.item.char+'」は「'+q.item.pinyin+'」。正解：'+answerKey(q));
   showAnswerFeedback(q,value,correct,message);
 
 }
 function showAnswerFeedback(q,value,correct,message){
   // Separate feedback layer: avoids pushing the question, input and next action offscreen.
   const overlay=document.createElement('div');overlay.id='kp361AnswerOverlay';overlay.className='kp361-answer-overlay';
   overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');body.append(overlay);feedbackOverlay=overlay;
   const inner=document.createElement('section');inner.className='kp361-answer-card';overlay.append(inner);
   const head=document.createElement('h3');head.className=correct?'kp361-correct':'kp361-incorrect';head.textContent=correct?'○ 正解！':'× おしい！';inner.append(head);
   const summary=document.createElement('p');summary.className='kp361-answer-summary';summary.textContent=message.replace(/^[○×]\\s*/, '');inner.append(summary);
   if(!correct){
     const given=document.createElement('p');given.className='kp361-answer-detail';given.textContent='あなたの答え：'+String(value);inner.append(given);
     const expected=document.createElement('p');expected.className='kp361-answer-detail';
     expected.textContent='正解：'+answerKey(q)+(q.type==='listen'?'（'+q.item.pinyin+'）':'');
     inner.append(expected);
     if(q.type==='listen'||q.type==='pinyin'){
       const replay=document.createElement('button');replay.type='button';replay.className='kp351-action';
       replay.textContent='正しい発音を聞く';inner.append(replay);
       const status=document.createElement('p');status.setAttribute('role','status');inner.append(status);
       replay.onclick=()=>{
         stopQuizAudio?.();
         if(window.KP_HANZI_QUIZ_AUDIO){
           status.textContent='';
           stopQuizAudio=quizAudio(window.KP_HANZI_QUIZ_AUDIO,q.item,()=>{},()=>{
             status.textContent='音声を再生できませんでした。もう一度お試しください。';
           });
         }else play(q.item.char);
       };
     }
   }
   const next=document.createElement('button');next.type='button';next.className='kp351-action primary';
   next.textContent=index===questions.length-1?'結果を見る':'次の問題へ';
   next.onclick=()=>{stopQuizAudio?.();overlay.hidden=true;if(index===questions.length-1)result();else{index++;renderQuestion()}};
   inner.append(next);next.focus({preventScroll:true});
 }
 function hideAnswerFeedback(){if(feedbackOverlay)feedbackOverlay.hidden=true;feedbackOverlay=null}
 function choices(options,correct,q){
   const grid=add('div','kp351-options');
   options.forEach(value=>{
     const n=add('button','',value,grid);n.type='button';n.onclick=()=>{
       if(locked)return;grid.querySelectorAll('button').forEach(b=>{b.disabled=true;if(normalize(b.textContent)===normalize(correct))b.classList.add('is-correct')});
       if(normalize(value)!==normalize(correct))n.classList.add('is-wrong');
       resolve(q,value,normalize(value)===normalize(correct));
     };
   });
 }
 function renderQuestion(){
   stopQuizAudio?.();hideAnswerFeedback();locked=false;awaitingWriting=false;body.replaceChildren();const q=questions[index];
   add('div','kp351-counter',(index+1)+' / '+questions.length+'問');
   const line=add('div','kp351-bar');add('span','',undefined,line).style.width=((index+1)/questions.length*100)+'%';
   const labels={listen:'音を聞いて、漢字を選ぼう',pinyin:'この字のピンインを書こう',stroke:'色のついた線は何画目？',writing:'いつもの書き方で、最後まで書こう'};
   add('h3','kp351-question',labels[q.type]);
   const display=add('div','kp351-stimulus');
   if(q.type==='listen'){
     const audio=add('button','kp351-audio','🔊',display);audio.type='button';audio.setAttribute('aria-label','発音を聞く');
     // A listening question must never have two identically pronounced answers.
     const distinct=new Set([normalize(q.item.pinyin)]);
     const others=shuffle(entries).filter(x=>{
       const sound=normalize(x.pinyin);
       if(x.char===q.item.char||distinct.has(sound))return false;
       distinct.add(sound);return true;
     }).slice(0,2).map(x=>x.char);
     choices(shuffle([q.item.char,...others]),q.item.char,q);
     const launch=window.KP_HANZI_QUIZ_AUDIO;
     if(launch){
       const options=body.querySelectorAll('.kp351-options button');
       const status=add('p','kp351-description','');status.setAttribute('role','status');
       let heard=false;
       options.forEach(option=>{option.disabled=true;});
       audio.onclick=()=>{
         stopQuizAudio?.();audio.disabled=true;status.textContent='音声を再生しています…';
         stopQuizAudio=quizAudio(launch,q.item,()=>{
           heard=true;audio.disabled=false;status.textContent='';
           options.forEach(option=>{option.disabled=false;});
         },()=>{
           audio.disabled=false;
           status.textContent=heard?'もう一度聞くには音声ボタンを押してください。':'音声を再生できませんでした。音声ボタンで再試行してください。';
         });
       };
       audio.onclick();
     }else{
       audio.onclick=()=>play(q.item.char);
       play(q.item.char);
     }
   }else if(q.type==='pinyin'){
     add('strong','',q.item.char,display);
     add('p','kp351-description','ピンインを入力して、声調を選ぼう。');
     pinyinAnswer(q);
   }else if(q.type==='stroke'){
     const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 1024 1024');svg.setAttribute('class','kp353-stroke-quiz');
     // Match the learning-page SVG coordinate system. Source stroke paths use Y-up coordinates.
     const glyph=document.createElementNS('http://www.w3.org/2000/svg','g');
     glyph.setAttribute('transform','scale(1,-1) translate(0,-900)');
     q.item.strokes.forEach((path,i)=>{const shape=document.createElementNS('http://www.w3.org/2000/svg','path');shape.setAttribute('d',path);shape.setAttribute('fill',i===q.stroke?'#14957b':'#d4dcd6');glyph.append(shape)});
     svg.append(glyph);display.append(svg);
     const indexes=Array.from({length:q.item.strokes.length},(_,i)=>String(i+1));
     choices(shuffle([String(q.stroke+1),...shuffle(indexes.filter(x=>x!==String(q.stroke+1))).slice(0,3)]),String(q.stroke+1),q);
   }else{
     add('strong','',q.item.char,display);
     add('p','kp351-description','下のボタンから、いつもの手書き画面で書いてね。');
     button('手書きで答える',()=>{
       if(locked)return;awaitingWriting=true;writingMistake=false;writingWrongStroke=0;popup.hidden=true;
       window.dispatchEvent(new CustomEvent('kp-hanzi-test-writing-start',{detail:{char:q.item.char,lessonId}}));
     },'primary');
   }
 }
 window.addEventListener('kp-hanzi-test-writing-error',event=>{if(awaitingWriting){writingMistake=true;writingWrongStroke=Number(event.detail?.stroke)||0}});
 window.addEventListener('kp-hanzi-test-writing-complete',event=>{
   if(!awaitingWriting||!questions[index]||event.detail?.char!==questions[index].item.char)return;
   awaitingWriting=false;popup.hidden=false;body.replaceChildren();
   add('h3','kp351-question',writingMistake?'最後まで書けたね。まちがえた筆画も復習しよう。':'最後まで書けたね！');
   resolve(questions[index],writingMistake?(writingWrongStroke?('第'+writingWrongStroke+'画で修正'):'筆画の修正あり'):'完了',!writingMistake);
 });
 window.addEventListener('kp-hanzi-test-writing-cancel',()=>{if(awaitingWriting){awaitingWriting=false;popup.hidden=false;renderQuestion()}});
 function confirmPass(score,total){
   button('合格を記録してごほうびへ',()=>{
     if(popup.hidden)return;
     popup.hidden=true;
     window.dispatchEvent(new CustomEvent('kp-hanzi-unit-test-passed',{detail:{score,total,lessonId}}));
   },'primary');
 }
 async function recoverCorrectedTest(){
   saving=true;
   body.replaceChildren();add('h3','kp351-title','訂正した記録を確認しています…');
   try{
     const account=await getProgress();
     const checks=account?account.data?.review_checks:window.KP_HANZI_GUEST?.checks(window.KP_HANZI_SCOPE?.unitId);
     body.replaceChildren();
     if(canCompleteAfterReview(checks||{})){
       add('h3','kp351-title','訂正が終わりました');
       confirmPass(6,6);
     }else add('h3','kp351-title','訂正の記録を確認できませんでした');
   }catch(error){
     body.replaceChildren();add('h3','kp351-title','記録を読み込めませんでした');
     button('もう一度確認する',recoverCorrectedTest,'primary');
   }finally{
     saving=false;button(onExit?'単元一覧へ戻る':'戻る',exitTest);
   }
 }
 async function result(){
   if(saving)return;saving=true;body.replaceChildren();add('h3','kp351-title','学習記録を保存しています…');
   let saved=null;try{saved=await recordAttempt()}catch(error){console.warn('[Koepanda] mistakes save failed',error)}
   saving=false;
   if(!saved){body.replaceChildren();add('h3','kp351-title','記録を保存できませんでした');add('p','kp351-description','ログインと通信を確認して、もう一度保存しよう。');button('保存を再試行',result,'primary');return}
   const passed=reviewOnly?saved.correctedPass:score>=passingScore();
   body.replaceChildren();add('div','kp351-mascot',passed?'🎉':'🌱');
   const title=previewOnly?'テストモードの結果':alreadyPassed&&!reviewOnly?'復習テストの結果':passed?'合格！ レッスンクリア！':
     reviewOnly?(errors.length?'もう一度、まちがいを確認しよう':immediateReview?'まちがえた問題を直せたね！':'復習ができました'):'あと少し！ 復習してみよう';
   add('h3','kp351-title',title);
   add('div','kp351-score',score+' / '+questions.length+'問 正解');
   if(errors.length){
     if(!previewOnly)add('p','kp351-description','まちがえた問題は復習ノートに記録しました。');
     const review=add('div','kp351-review');errors.forEach(e=>add('span','',e.char+' · '+e.type+' · '+e.correct,review));
   }
   if(passed&&!previewOnly&&!reviewOnly&&!alreadyPassed)originalPass={score,total:questions.length};
   if(errors.length){
     button('まちがえた問題だけ練習',()=>{
       const seen=new Set();
       reviewRows=errors.filter(row=>{
         const key=JSON.stringify([row.char,row.type,row.stroke]);
         if(seen.has(key))return false;
         seen.add(key);return true;
       });
       reviewOnly=true;immediateReview=true;
       makeQuestions();renderQuestion();
     },passed?'':'primary');
   }
   if(originalPass)confirmPass(originalPass.score,originalPass.total);
   else if(passed&&!previewOnly&&!alreadyPassed){
     const total=passingScore()===8?10:6;
     confirmPass(total,total);
   }
   else if(reviewOnly||previewOnly||alreadyPassed)button(onExit?'単元一覧へ戻る':'戻る',exitTest,errors.length?'':'primary');
   else{button('もう一度チャレンジ',()=>{makeQuestions();renderQuestion()},errors.length?'':'primary');button(onExit?'単元一覧へ戻る':'学習に戻る',exitTest)}

 }
 window.KP_HANZI_UNIT_TEST={
   // Town uses this same Mandarin voice and polyphone mapping for bare prompts.
   // The quiz itself still calls the original function with its original fallback.
   playLearningPrompt(item,{onStart,onEnd,onError,playStatic}){
     const launch=window.KP_HANZI_QUIZ_AUDIO;
     if(!launch||!item?.char)return playStatic(onStart,onEnd,onError);
     return quizAudio((key,done,fail)=>key.startsWith('quiz679:')
       ? launch(key,done,fail)
       : playStatic(onStart,done,fail),item,onEnd,onError,onStart);
   },
   open(chars,options={}){
     if(saving||!Array.isArray(chars)||chars.length<3)return;
     originalPass=null;immediateReview=false;alreadyPassed=!!options.alreadyPassed;
     lessonId=options.lessonId||'pre4-u01';
     entries=chars.map(char=>{const source=HANZI_LESSONS.find(x=>x.char===char);return source?{char,pinyin:source.pinyin,strokes:source.strokes}:null}).filter(Boolean);
     if(entries.length!==chars.length||entries.some(e=>!e.pinyin||!Array.isArray(e.strokes)||!e.strokes.length))return;
     hideAnswerFeedback();subtitle.textContent=options.lessonTitle||'今日の漢字';previewOnly=!!options.previewOnly;reviewOnly=!!options.reviewOnly;reviewRows=options.reviewRows||[];onExit=options.onExit;popup.hidden=false;
     if(options.resumeCorrected&&reviewOnly&&!previewOnly)void recoverCorrectedTest();else intro();
   },close(){stopQuizAudio?.();popup.hidden=true;awaitingWriting=false;hideAnswerFeedback();onExit=undefined},isWriting:()=>awaitingWriting,isOpen:()=>!popup.hidden||awaitingWriting
 };
})();
