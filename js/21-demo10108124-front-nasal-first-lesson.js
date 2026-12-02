(function(){
  "use strict";
  var mouthCrops={a:[18,145],e:[881,145],o:[451,145],i:[18,632],u:[451,632],ü:[881,632]};
  function photo(pose,live,index){var p=mouthCrops[pose];return '<svg '+(live?'class="nsv-pose nsv-pose-'+index+'" ':'')+'x="0" y="0" width="144" height="132" viewBox="'+p[0]+' '+p[1]+' 412 378" aria-hidden="true"><image href="./assets/articulation/vowel-mouth-101.png" width="1312" height="1199" /></svg>'}
  function mouthDiagram(letter,live,instance){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)live=false;
    var poses={an:[[68,30],[68,19]],en:[[70,17],[72,13]],in:[[76,13],[76,10]],un:[[34,19],[68,16]],'ün':[[34,15],[42,13]]};
    var begin=poses[letter][0],end=poses[letter][1],id='nsv-mouth-'+instance;
    function paths(p){
      var w=p[0],h=p[1],l=90-w/2,r=90+w/2,top=60-h/2,bottom=60+h/2;
      return {
        opening:'M'+l+' 60 C'+l+' '+(top+3)+' '+(90-w*.25)+' '+top+' 90 '+top+' C'+(90+w*.25)+' '+top+' '+r+' '+(top+3)+' '+r+' 60 C'+r+' '+(bottom-3)+' '+(90+w*.25)+' '+bottom+' 90 '+bottom+' C'+(90-w*.25)+' '+bottom+' '+l+' '+(bottom-3)+' '+l+' 60 Z',
        upper:'M'+l+' 60 C'+(l+w*.15)+' '+(top-8)+' 78 '+(top-8)+' 90 '+(top-5)+' C102 '+(top-8)+' '+(r-w*.15)+' '+(top-8)+' '+r+' 60 C'+(r-w*.20)+' '+(top+1)+' 100 '+top+' 90 '+top+' C80 '+top+' '+(l+w*.20)+' '+(top+1)+' '+l+' 60 Z',
        lower:'M'+l+' 60 C'+(l+w*.20)+' '+(bottom-1)+' 80 '+bottom+' 90 '+bottom+' C100 '+bottom+' '+(r-w*.20)+' '+(bottom-1)+' '+r+' 60 C'+(r-w*.15)+' '+(bottom+10)+' 102 '+(bottom+11)+' 90 '+(bottom+11)+' C78 '+(bottom+11)+' '+(l+w*.15)+' '+(bottom+10)+' '+l+' 60 Z',
        highlight:'M'+(l+w*.23)+' '+(bottom+5)+' Q90 '+(bottom+9)+' '+(r-w*.23)+' '+(bottom+5)
      };
    }
    var start=paths(begin),finish=paths(end);
    function motion(kind){return live?'<animate attributeName="d" values="'+start[kind]+';'+start[kind]+';'+finish[kind]+';'+finish[kind]+';'+start[kind]+'" keyTimes="0;.16;.64;.86;1" dur="5.2s" repeatCount="indefinite"/>':''}
    var pose=live?start:finish;
    var rounded=letter==='un'||letter==='ün',teethStart=rounded?.12:.85,teethEnd=letter==='ün'?.18:.8;
    return '<svg class="nsv-art-svg nsv-mouth-diagram" data-letter="'+letter+'" viewBox="0 0 180 132" aria-hidden="true"><defs><linearGradient id="'+id+'-skin" x2="0" y2="1"><stop stop-color="#fff8f3"/><stop offset="1" stop-color="#fae7dc"/></linearGradient><linearGradient id="'+id+'-upper" x2="0" y2="1"><stop stop-color="#bf7472"/><stop offset=".5" stop-color="#da9490"/><stop offset="1" stop-color="#a45d61"/></linearGradient><linearGradient id="'+id+'-lower" x2="0" y2="1"><stop stop-color="#d68a87"/><stop offset=".5" stop-color="#e8aaa2"/><stop offset="1" stop-color="#b96e70"/></linearGradient><radialGradient id="'+id+'-inside"><stop stop-color="#542832"/><stop offset="1" stop-color="#301c27"/></radialGradient><clipPath id="'+id+'-clip"><path class="nsv-mouth-clip" d="'+pose.opening+'">'+motion('opening')+'</path></clipPath></defs><rect x="5" y="6" width="170" height="120" rx="22" fill="url(#'+id+'-skin)"/><path d="M84 14 Q88 19 86 24 M96 14 Q92 19 94 24" fill="none" stroke="#dbbbae" stroke-width="1" opacity=".4"/><ellipse cx="90" cy="99" rx="45" ry="6" fill="#cfaba0" opacity=".1"/><g transform="translate(-30 -20) scale(1.333333)"><path class="nsv-mouth-opening" d="'+pose.opening+'" fill="url(#'+id+'-inside)">'+motion('opening')+'</path><g clip-path="url(#'+id+'-clip)"><path d="M46 43 Q90 48 134 43 L132 59 Q90 65 48 59 Z" fill="#fffaf0" stroke="#dccfc4" stroke-width=".5" opacity="'+(live?teethStart:teethEnd)+'">'+(live?'<animate attributeName="opacity" values="'+teethStart+';'+teethStart+';'+teethEnd+';'+teethEnd+';'+teethStart+'" keyTimes="0;.16;.64;.86;1" dur="5.2s" repeatCount="indefinite"/>':'')+'</path><path d="M69 81 Q90 74 111 81" fill="none" stroke="#b87a7c" stroke-width="5" opacity=".22"/></g><path class="nsv-lip nsv-lip-upper" d="'+pose.upper+'" fill="url(#'+id+'-upper)" stroke="#a96a69" stroke-width=".55">'+motion('upper')+'</path><path class="nsv-lip nsv-lip-lower" d="'+pose.lower+'" fill="url(#'+id+'-lower)" stroke="#b77472" stroke-width=".55">'+motion('lower')+'</path><path d="'+pose.highlight+'" fill="none" stroke="#fff4e9" stroke-width="1.4" stroke-linecap="round" opacity=".25">'+motion('highlight')+'</path></g><text x="90" y="118" text-anchor="middle" font-size="9" fill="#678174">正面から見た口形の目安</text></svg>';
  }
  function nsvDiagram(letter,mode,instance){return mode==='live'?window.KP134.front(letter,true,'nsv-'+instance):mode==='contact'?window.KP134.front(letter,false,'nsv-'+instance):window.KP134.mechanism(letter,'nsv-'+instance)}
  function route(letter){
    var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,marks=letter==='un'?['u','e','n']:[guide[letter].poses[0],'n'];
    var values=marks.length===3?'12;89;166;166;12':'12;166;166;12';
    var times=marks.length===3?'0;.24;.48;.86;1':'0;.48;.86;1';
    return '<svg class="nsv-route" viewBox="0 0 180 54" aria-hidden="true"><path d="M12 22H166" stroke="#cfdfd2" stroke-width="3" fill="none"/>'+marks.map(function(p,i){var x=marks.length===3?[12,89,166][i]:[12,166][i];return '<circle cx="'+x+'" cy="22" r="4" fill="#dbeadf"/><text x="'+x+'" y="46" text-anchor="middle" fill="#376e53" font-size="14">'+p+'</text>'}).join('')+'<circle class="nsv-flow-dot" cx="'+(reduced?166:12)+'" cy="22" r="5" fill="#3c9975">'+(reduced?'':'<animate attributeName="cx" values="'+values+'" keyTimes="'+times+'" dur="5.2s" repeatCount="indefinite"/>')+'</circle></svg>';
  }


  var letters=['an','en','in','un','ün'];
  var guide={"an": {"hanzi": "安", "pinyin": "ān", "ipa": "[an]", "cue": "短い n へ", "tip": "母音から短い n へ。舌の前部の収め方には、話者や発話条件による違いがあります。", "poses": ["a"], "labels": ["口形の目安", "舌・息の基本図"], "notes": ["口形には個人差があります", "調音部位の基本図。舌の実測動画ではありません。"], "audio": "./assets/audio/course-134/an1.wav?v=301.280"}, "en": {"hanzi": "恩", "pinyin": "ēn", "ipa": "[ən]", "cue": "短い n へ", "tip": "母音から短い n へ。舌の前部の収め方には、話者や発話条件による違いがあります。", "poses": ["e"], "labels": ["口形の目安", "舌・息の基本図"], "notes": ["口形には個人差があります", "調音部位の基本図。舌の実測動画ではありません。"], "audio": "./assets/audio/course-134/en1.wav?v=301.280"}, "in": {"hanzi": "音", "pinyin": "yīn", "ipa": "[in]", "cue": "短い n へ", "tip": "母音から短い n へ。舌の前部の収め方には、話者や発話条件による違いがあります。", "poses": ["i"], "labels": ["口形の目安", "舌・息の基本図"], "notes": ["口形には個人差があります", "調音部位の基本図。舌の実測動画ではありません。"], "audio": "./assets/audio/course-134/yin1.wav?v=301.280"}, "un": {"hanzi": "温", "pinyin": "wēn", "ipa": "[uən]", "cue": "短い n へ", "tip": "u の丸い唇から、短い e を通って少し横に開き、n へ。", "poses": ["u"], "labels": ["口形の目安", "舌・息の基本図"], "notes": ["口形には個人差があります", "調音部位の基本図。舌の実測動画ではありません。"], "audio": "./assets/audio/course-134/wen1.wav?v=301.280"}, "ün": {"hanzi": "晕", "pinyin": "yūn", "ipa": "[yn]", "cue": "短い n へ", "tip": "ü の小さく丸い唇を比較的保ち、小さい変化で n に収めます。", "poses": ["ü"], "labels": ["口形の目安", "舌・息の基本図"], "notes": ["口形には個人差があります", "調音部位の基本図。舌の実測動画ではありません。"], "audio": "./assets/audio/course-134/yun1.wav?v=301.280"}};;
  var quizTotal=letters.length+1,passScore=quizTotal-1;
  var selected='an',root,recordings={},recorder=null,stream=null,pendingRecord=false,recordToken=0,recordTimer=0;
  var playback=null,modelAudio=null,modelCache={},artFrame=0,modelToken=0,playingTimer=0,quizTimer=0,resultTimer=0,quiz={active:false,order:[],index:0,score:0,answered:false},celebration=null;
  function el(id){return document.getElementById(id)}
  function feedback(id,text,kind){var box=el(id);box.textContent=text;box.className=(id==='nsvModelFeedback'?'nsv-model-feedback':'nsv-feedback')+(kind?' is-'+kind:'')}
  function complete(){try{return localStorage.getItem('koepandaCompoundP12Complete')==='1'}catch(e){return false}}
  function redrawRecordingControls(){
    var busy=pendingRecord||!!(recorder&&recorder.state==='recording');
    root.querySelectorAll('[data-nsv-letter]').forEach(function(b){b.disabled=busy});
    el('nsvModel').disabled=busy;el('nsvToQuiz').disabled=busy;
    el('nsvPlayback').disabled=busy||!recordings[selected];
    el('nsvPracticeTarget').textContent='練習する音：'+selected;
    if(!busy){el('nsvRecord').textContent=recordings[selected]?'↻ もう一度録音':'● 録音する';el('nsvRecord').disabled=false;el('nsvRecord').classList.remove('is-recording');el('nsvRecord').removeAttribute('aria-busy')}
  }
  function stopSound(){
    modelToken++;clearTimeout(playingTimer);cancelAnimationFrame(artFrame);artFrame=0;
    try{if(window.KP134)window.KP134.stopFor(root)}catch(e){}
    
    if(modelAudio){try{modelAudio.pause();modelAudio.currentTime=0}catch(e){}modelAudio=null}
    if(playback){try{playback.pause()}catch(e){}}
    root.querySelectorAll('.is-playing').forEach(function(b){b.classList.remove('is-playing')});
    root.querySelectorAll('#nsvModel[aria-busy],#nsvQuizListen[aria-busy]').forEach(function(b){b.removeAttribute('aria-busy')});
  }
  function resetArt(){window.KP134.progress(root,selected,matchMedia('(prefers-reduced-motion: reduce)').matches?1:0)}
  function finishAudioArt(){cancelAnimationFrame(artFrame);artFrame=0;if(!root)return;root.querySelectorAll('#nsvArticulation svg').forEach(function(svg){try{svg.pauseAnimations();svg.setCurrentTime(5.2*.75)}catch(e){}})}
  function syncAudioArt(audio){
    cancelAnimationFrame(artFrame);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var svgs=root.querySelectorAll('#nsvArticulation svg');svgs.forEach(function(svg){svg.pauseAnimations();svg.setCurrentTime(0)});
    function tick(){if(modelAudio!==audio||audio.paused||audio.ended){artFrame=0;return}var fraction=audio.duration?Math.min(1,audio.currentTime/audio.duration):0;svgs.forEach(function(svg){svg.setCurrentTime(5.2*.75*fraction)});artFrame=requestAnimationFrame(tick)}tick();
  }
  function recordedAudio(letter){
    if(!modelCache[letter]){var audio=new Audio(guide[letter].audio);audio.preload='auto';audio.playsInline=true;audio.playbackRate=.9;audio.defaultPlaybackRate=.9;audio.preservesPitch=true;modelCache[letter]=audio}
    return modelCache[letter];
  }
  async function playModel(letter,button,forQuiz){
    if(pendingRecord||(recorder&&recorder.state==='recording'))return;
    stopSound();var token=modelToken,index=quiz.index,fb=forQuiz?'nsvQuizFeedback':'nsvModelFeedback';
    button.classList.add('is-playing');button.setAttribute('aria-busy','true');
    if(forQuiz&&!quiz.answered){quiz.heard=false;el('nsvMatchAnswers').querySelectorAll('button').forEach(function(b){b.disabled=true})}
    feedback(fb,'お手本を準備しています…');
    function clear(){button.classList.remove('is-playing');button.removeAttribute('aria-busy')}
    try{await window.KP134.play(letter,{root:root,button:button,onCancel:clear,onPlaying:function(){if(token===modelToken&&!forQuiz){feedback(fb,'聞いて・見て・まねよう。')}},onEnded:function(){if(token!==modelToken)return;clear();if(forQuiz&&quiz.active&&quiz.index===index&&!quiz.answered){quiz.heard=true;el('nsvMatchAnswers').querySelectorAll('button').forEach(function(b){b.disabled=b.classList.contains('is-matched')});feedback(fb,'聞こえた音を選ぼう。')}},onError:function(){if(token===modelToken){clear();feedback(fb,'音声を読み込めませんでした。もう一度押してね。','bad')}}})}
    catch(e){if(e&&e.name==='AbortError')return;if(token===modelToken){clear();feedback(fb,'音声を再生できませんでした。もう一度押してね。','bad')}}
  }
  function renderArt(){window.KP135.park(root,'nsv');
    el('nsvArticulation').innerHTML=window.KP134.panel(selected,'nsv');window.KP135.mount(root,'nsv',selected);
    var activeCard=root.querySelector('[data-nsv-letter=\"'+selected+'\"]');if(activeCard)el('nsvLetterGrid').appendChild(el('nsvArticulation'));
    var item=guide[selected];el('nsvStaticGuide').innerHTML='<div class="nsv-static-views">'+item.labels.map(function(label,i){return '<figure><strong>'+label+'</strong>'+nsvDiagram(selected,i===0?'contact':'release','static'+i)+'<figcaption>'+item.notes[i]+'</figcaption></figure>'}).join('')+'</div>';el('nsvStaticLetter').textContent=selected;el('nsvStaticNote').textContent='左は口形、右は調音部位と息の基本図です。図を大きな舌の動きとしてまねせず、お手本と録音を聞きくらべよう。自然な発話には個人差があります。';
    if(root.hidden||!root.classList.contains('is-roadmap-lesson-active')||matchMedia('(prefers-reduced-motion: reduce)').matches)root.querySelectorAll('.nsv-art-svg,.nsv-route').forEach(function(svg){svg.pauseAnimations();svg.setCurrentTime(0)})
  }
  function revealTeachingArt(){}
  function select(letter,listen){
    if(pendingRecord||(recorder&&recorder.state==='recording'))return;
    selected=letter;root.querySelectorAll('[data-nsv-letter]').forEach(function(b){var active=b.dataset.nsvLetter===letter;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active))});
    var item=guide[letter];el('nsvFocusLetter').textContent=letter;el('nsvFocusGuide').textContent=item.hanzi+' '+item.pinyin+' · '+item.ipa;el('nsvFocusTip').textContent=item.cue+'。'+item.tip;
    el('nsvModel').textContent='▶ '+letter+' のお手本を聞く';feedback('nsvModelFeedback','');feedback('nsvPracticeFeedback',recordings[letter]?'この音の録音を聞き返せます。':'');
    renderArt();redrawRecordingControls();if(listen)playModel(letter,el('nsvModel'),false);
  }
  function mimeType(){var types=['audio/mp4','audio/webm;codecs=opus','audio/webm'];for(var i=0;i<types.length;i++)try{if(MediaRecorder.isTypeSupported(types[i]))return types[i]}catch(e){}return ''}
  async function toggleRecord(){
    if(pendingRecord)return;
    if(recorder&&recorder.state==='recording'){recorder.stop();return}
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==='undefined'){feedback('nsvPracticeFeedback','このブラウザでは録音を使えません。','bad');return}
    stopSound();pendingRecord=true;var token=++recordToken,letter=selected,chunks=[];
    el('nsvRecord').disabled=true;el('nsvRecord').textContent='マイクを準備中…';el('nsvRecord').setAttribute('aria-busy','true');redrawRecordingControls();
    feedback('nsvPracticeFeedback','マイクを準備しています…');
    try{
      var media=await window.KP134.microphone();
      if(token!==recordToken){window.KP134.releaseMicrophone(media);return}
      stream=media;var mt=mimeType(),rec=new MediaRecorder(media,mt?{mimeType:mt}:undefined);recorder=rec;
      rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
      rec.onstop=function(){
        clearTimeout(recordTimer);window.KP134.releaseMicrophone(media);if(stream===media)stream=null;if(recorder===rec)recorder=null;
        if(token!==recordToken)return;
        var blob=new Blob(chunks,{type:rec.mimeType||mt||'audio/mp4'});
        if(blob.size){if(recordings[letter])URL.revokeObjectURL(recordings[letter]);recordings[letter]=URL.createObjectURL(blob);window.KP_PINYIN_ASSESS.run(blob,el('nsvPracticeFeedback'),{key:letter,label:guide[letter].pinyin,reference:guide[letter].hanzi,current:function(){return token===recordToken&&selected===letter&&!root.hidden}})}else feedback('nsvPracticeFeedback','録音を保存できませんでした。もう一度録音してね。','bad');
        redrawRecordingControls();
      };
      rec.onerror=function(){feedback('nsvPracticeFeedback','録音を続けられませんでした。もう一度試してね。','bad');try{rec.stop()}catch(e){}window.KP134.releaseMicrophone(media)};
      pendingRecord=false;rec.start(100);el('nsvRecord').disabled=false;el('nsvRecord').removeAttribute('aria-busy');el('nsvRecord').textContent='■ 録音を止める';el('nsvRecord').classList.add('is-recording');redrawRecordingControls();
      feedback('nsvPracticeFeedback','録音中… もう一度押すと止まります。10秒で自動停止。');recordTimer=setTimeout(function(){if(rec.state==='recording')rec.stop()},10000);
    }catch(e){if(token!==recordToken)return;pendingRecord=false;if(stream){window.KP134.releaseMicrophone(stream);stream=null}recorder=null;redrawRecordingControls();feedback('nsvPracticeFeedback','マイクの許可を確認して、もう一度試してね。','bad')}
  }
  async function playRecording(){
    if(!recordings[selected]||pendingRecord||(recorder&&recorder.state==='recording'))return;
    stopSound();var button=el('nsvPlayback');function clear(){button.classList.remove('is-playing')}
    try{await window.KP134.play(selected,{root:root,clipUrl:recordings[selected],rate:1,referenceVisual:false,button:button,onPlaying:function(){button.classList.add('is-playing')},onEnded:clear,onCancel:clear,onError:function(){clear();feedback('nsvPracticeFeedback','録音を再生できませんでした。もう一度試してね。','bad')}})}catch(e){clear()}
  }

  function quizOrder(){
    var source=letters.concat(letters[Math.floor(Math.random()*letters.length)]),orders=[],seen={};
    function visit(prefix,left){if(!left.length){var key=prefix.join('');if(!seen[key]){seen[key]=true;orders.push(prefix)}return}left.forEach(function(l,i){if(prefix[prefix.length-1]!==l)visit(prefix.concat(l),left.slice(0,i).concat(left.slice(i+1)))})}
    visit([],source);return orders[Math.floor(Math.random()*orders.length)];
  }
  var kpMatchState={active:null,matched:{},first:{},firstScore:0};
  function renderQuestion(){
    window.KP_CHAPTER_CORRECTION.reset('nsv',el('nsvQuizFeedback').parentElement,el('nsvResult'));
    var box=el('nsvQuizChoices');if(!box)return;box.replaceChildren();
    var panel=el('nsvQuizPanel');var board=panel.querySelector('.kp-match-board');
    if(!board){board=document.createElement('div');board.className='kp-match-board';board.setAttribute('aria-label','音声と発音のペア合わせ');
      var left=document.createElement('section');left.className='kp-match-column';left.innerHTML='<h3>発音を選ぶ</h3>';var right=document.createElement('section');right.className='kp-match-column';right.innerHTML='<h3>音を聞く</h3>';
      var answers=document.createElement('div');answers.className='kp-match-answer-list';answers.id='nsvMatchAnswers';var audio=document.createElement('div');audio.className='kp-match-audio-list';audio.id='nsvMatchAudio';left.appendChild(answers);right.appendChild(audio);board.append(left,right);box.parentNode.insertBefore(board,box);box.hidden=true;
    }
    var answers=el('nsvMatchAnswers'),audio=el('nsvMatchAudio');answers.replaceChildren();audio.replaceChildren();
    window.KP134.shuffle(letters.slice()).forEach(function(letter){var b=document.createElement('button');b.type='button';b.className='kp-match-answer';b.textContent=letter;b.dataset.answer=letter;b.disabled=true;b.setAttribute('aria-label','発音 '+letter);b.addEventListener('click',function(){answer(letter,b)});answers.appendChild(b)});
    quiz.order.forEach(function(letter,i){var b=document.createElement('button');b.type='button';b.className='kp-match-audio';b.dataset.letter=letter;b.innerHTML='<span class="kp-match-speaker" aria-hidden="true">🔊</span>';b.setAttribute('aria-label','音声 '+(i+1)+' を聞く');b.addEventListener('click',function(){if(kpMatchState.matched[i])return;kpMatchState.active=i;quiz.index=i;quiz.answered=false;audio.querySelectorAll('button').forEach(function(x){x.classList.toggle('is-active',x===b);x.classList.remove('is-try-again')});el('nsvMatchAnswers').querySelectorAll('button').forEach(function(x){x.disabled=true});playModel(letter,b,true)});audio.appendChild(b)});
    var oldListen=el('nsvQuizListen');if(oldListen)oldListen.hidden=true;var count=el('nsvQuizCount');if(count)count.textContent='0 / '+quiz.order.length+' ペア · 初回 0 正解';var next=el('nsvQuizNext');if(next)next.hidden=true;feedback('nsvQuizFeedback','右の音声カードを押して、左から同じ音を選ぼう。');
  }
  
  function startQuiz(){
    if(pendingRecord||(recorder&&recorder.state==='recording'))return;
    stopSound();clearTimeout(quizTimer);clearTimeout(resultTimer);quiz={active:true,order:window.KP134.shuffle(letters.slice()),index:0,score:0,answered:false,heard:false};kpMatchState={active:null,matched:{},first:{},firstScore:0};el('nsvToQuiz').hidden=true;el('nsvResult').hidden=true;el('nsvQuizPanel').hidden=false;root.querySelector('.nsv-practice').hidden=true;renderQuestion();
    el('nsvQuizPanel').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }
  function answer(letter,button){
    var i=kpMatchState.active;if(i===null||!quiz.heard||kpMatchState.matched[i])return;var correct=quiz.order[i]===letter,answers=el('nsvMatchAnswers'),audio=el('nsvMatchAudio'),card=audio.children[i];quiz.heard=false;answers.querySelectorAll('button').forEach(function(b){b.disabled=true});
    if(!Object.prototype.hasOwnProperty.call(kpMatchState.first,i))kpMatchState.first[i]=correct;
    if(correct){window.KP_CHAPTER_CORRECTION.clear(el('nsvQuizFeedback').parentElement);kpMatchState.matched[i]=true;if(kpMatchState.first[i])kpMatchState.firstScore++;button.classList.add('is-matched');button.disabled=true;card.classList.remove('is-active','is-playing');card.classList.add('is-matched');card.disabled=true;var done=Object.keys(kpMatchState.matched).length;var count=el('nsvQuizCount');if(count)count.textContent=done+' / '+quiz.order.length+' ペア · 初回 '+kpMatchState.firstScore+' 正解';feedback('nsvQuizFeedback','ぴったり！ペアがつながったよ ✨','good');kpMatchState.active=null;if(done===quiz.order.length){quiz.score=kpMatchState.firstScore;quiz.active=true;setTimeout(finishQuiz,520)}else answers.querySelectorAll('button').forEach(function(b){b.disabled=b.classList.contains('is-matched')})}
    else{button.classList.add('is-wrong');setTimeout(function(){button.classList.remove('is-wrong')},460);card.classList.add('is-try-again');feedback('nsvQuizFeedback','おしい！同じ音声カードをもう一度聞いてみよう 👂','bad');window.KP_CHAPTER_CORRECTION.wrong('nsv',el('nsvQuizFeedback').parentElement,window.KP_CHAPTER_CORRECTION.model(quiz.order[i]),window.KP_CHAPTER_CORRECTION.model(letter));}
  }
  function nextQuestion(){if(!quiz.active||!quiz.answered||quiz.index>=quizTotal-1)return;quiz.index++;renderQuestion();playModel(quiz.order[quiz.index],el('nsvQuizListen'),true)}
  function showResultStage(){
    if(!celebration||typeof window.koepandaShowResultCelebration!=='function')return;
    var stage=window.koepandaShowResultCelebration(celebration);if(stage)stage.classList.add('is-nsv-result');
  }
  function finishQuiz(){
    quiz.active=false;stopSound();var passed=quiz.score>=Math.ceil(quiz.order.length*passScore/quizTotal);el('nsvQuizPanel').hidden=true;el('nsvResult').hidden=false;el('nsvRetry').hidden=passed;el('nsvReturn').hidden=!passed;
    el('nsvResultMark').textContent=passed?'✓':'↻';el('nsvResultTitle').textContent=passed?'ミニチェック合格！':'もう一度、聞き比べよう';el('nsvResultScore').textContent=quiz.order.length+'問中 '+quiz.score+'問正解';
    var message=passed?'an・en・in・un・ün の音色を聞き分けられたね。':'はじめの口形と、音のつながりを聞き比べよう。';el('nsvResultMessage').textContent=message;
    if(passed){try{localStorage.setItem('koepandaCompoundP12Complete','1')}catch(e){}el('nsvCompleteBadge').hidden=false}
    celebration={score:quiz.score,total:quiz.order.length,passed:passed,title:passed?'前鼻韻母 クリア！':'あと一歩！',message:message};
    if(window.koepandaAttachResultReplay){window.koepandaAttachResultReplay(el('nsvResult'),celebration);var replay=el('nsvResult').querySelector('.koepanda-result-reopen');if(replay)replay.onclick=showResultStage}
    if(!window.KP_CHAPTER_CORRECTION.finish('nsv',el('nsvResult')))resultTimer=setTimeout(showResultStage,90);
    el('nsvResult').scrollIntoView({block:'center',behavior:'smooth'});
  }
  function cleanup(){
    stopSound();root.querySelectorAll('.nsv-route').forEach(function(svg){try{svg.pauseAnimations()}catch(e){}});recordToken++;pendingRecord=false;clearTimeout(recordTimer);clearTimeout(quizTimer);clearTimeout(resultTimer);
    var stage=document.querySelector('#koepandaResultStage.is-nsv-result');if(stage)stage.remove();
    if(recorder&&recorder.state==='recording')try{recorder.stop()}catch(e){}
    if(stream){window.KP134.releaseMicrophone(stream);stream=null}recorder=null;redrawRecordingControls();
    feedback('nsvPracticeFeedback',recordings[selected]?'この音の録音を聞き返せます。':'');feedback('nsvModelFeedback','');
    quiz.active=false;el('nsvQuizPanel').hidden=true;el('nsvToQuiz').hidden=false;root.querySelector('.nsv-practice').hidden=false
  }
  function init(){
    root=el('kidsFrontNasalLesson');if(!root)return;root.querySelectorAll('.nsv-group-nav,[data-nsv-group]').forEach(function(n){n.remove()});['nsvLetterGrid','nsvFreeChoice'].forEach(function(id){el(id).removeAttribute('data-group')});root.querySelectorAll('.nsv-zone-head p').forEach(function(p){p.textContent=p.textContent.replace('両グループの','').replace('グループを選び、好きな音をタップして聞こう。','好きな音を選び、お手本を聞こう。')});window.KP134.attach(root,letters);root.kpPlayCurrentModel=function(){playModel(selected,el('nsvModel'),false)};
    letters.forEach(function(letter){var item=guide[letter],button=document.createElement('button');button.type='button';button.className='nsv-letter-card';button.dataset.nsvLetter=letter;button.innerHTML='<span class="compound-card-top"><span>音をつなぐ · タップしてお手本を聞く</span><span aria-hidden="true">🔊</span></span>'+'<span class="compound-main-row"><strong>'+letter+'</strong><small class="compound-ipa">'+item.ipa+'</small></span>'+'<span class="compound-model">'+(item.hanzi?(item.hanzi+' '+item.pinyin):('韻母の音 '+item.pinyin))+'</span>'+'<span class="compound-cue">'+item.cue+'</span><span class="compound-tip">'+item.tip+'</span>';button.onclick=function(){select(letter,true);revealTeachingArt()};el('nsvLetterGrid').appendChild(button);
      var free=document.createElement('button');free.type='button';free.dataset.nsvLetter=letter;free.textContent=letter;free.onclick=function(){select(letter,true)};el('nsvFreeChoice').appendChild(free)});
    el('nsvModel').onclick=function(){playModel(selected,this,false)};el('nsvRecord').onclick=toggleRecord;el('nsvPlayback').onclick=playRecording;el('nsvToQuiz').onclick=startQuiz;el('nsvRetry').onclick=startQuiz;
    el('nsvQuizListen').onclick=function(){if(quiz.active)playModel(quiz.order[quiz.index],this,true)};el('nsvQuizNext').onclick=nextQuestion;
    el('nsvReturn').onclick=function(){cleanup();var back=el('pinyinLessonBack');if(back)back.click();window.dispatchEvent(new CustomEvent('koepandaInitialProgressChanged',{detail:{P12:complete()}}))};
    root.addEventListener('click',function(e){var button=e.target.closest('button');if(!button||button.matches('[id$=LetterGrid]>button'))return;button.classList.add('is-pressed');setTimeout(function(){button.classList.remove('is-pressed')},160)});
    var wasActive=false,observer=new MutationObserver(function(){var active=!root.hidden&&root.classList.contains('is-roadmap-lesson-active')&&root.getClientRects().length>0;if(wasActive&&!active)cleanup();else if(!wasActive&&active)resetArt();wasActive=active});observer.observe(root,{attributes:true,attributeFilter:['hidden','class']});
    if(el('kidsCourse'))observer.observe(el('kidsCourse'),{attributes:true,attributeFilter:['hidden','class','style']});observer.observe(document.body,{attributes:true,attributeFilter:['class']});
    var motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
    if(motionPreference.addEventListener)motionPreference.addEventListener('change',function(){renderArt();resetArt()});
    window.addEventListener('pagehide',cleanup);el('nsvCompleteBadge').hidden=!complete();select('an',false);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();

})();
