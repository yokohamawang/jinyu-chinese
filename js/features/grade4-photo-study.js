(function () {
  'use strict';
  const el = (root, sel) => root.querySelector(sel);
  const lineA = '你姐姐在哪儿？';
  const lineB = '老师旁边那个戴眼镜的人就是她。';
  const passage = '这是我们班的照片。老师在中间。老师旁边穿蓝衣服的人是我姐姐。戴眼镜的人是我姐姐的同学。';
  const scene = './games/exam-support/grade4-first/photo-student-301.764.webp';
  const bars = [7,13,9,19,12,24,15,8,18,24,13,19,26,16,10,20,29,17,11,23,16,28,20,11,17,8,19,13,23,16,10,15,7,13,8];
  const waveform = '<svg class="g4-photo-wave" viewBox="0 0 350 32" preserveAspectRatio="none" focusable="false" aria-hidden="true">'+
    bars.map((height,i)=>'<rect x="'+(i*10+2)+'" y="'+((32-height)/2)+'" width="3" height="'+height+'" rx="1.5" style="--wave-delay:-'+((i*73)%760)+'ms;--wave-time:'+(510+(i*113)%390)+'ms"/>').join('')+'</svg>';
  const picture = `<figure class="g4-photo-picture g4-photo-cinema" id="g4-lesson-photo" tabindex="-1" data-photo-shot="poster"><img class="g4-cinema-photo" src="${scene}" width="830" height="464" alt="校庭の集合写真。小音、眼鏡をかけたレッサーパンダ、うさぎが並んでいます。"><span class="g4-cinema-backdrop" aria-hidden="true"></span><span class="g4-cinema-actor g4-actor-ask" aria-hidden="true"></span><span class="g4-cinema-actor g4-actor-answer" aria-hidden="true"></span><span class="g4-cinema-name" data-cinema-name hidden></span></figure>`;
  function demoControlsFor(demoTitle, demoNote) {
    return '<button type="button" class="g4-photo-demo-btn" data-photo-demo data-demo-state="idle" aria-label="'+demoTitle+'を再生（音声付き）">'+
    '<span class="g4-demo-medallion" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path class="g4-demo-play" d="M9 5.75a.8.8 0 0 1 1.2-.69l10 6.25a.8.8 0 0 1 0 1.38l-10 6.25a.8.8 0 0 1-1.2-.69Z"/><rect class="g4-demo-stop" x="7" y="7" width="10" height="10" rx="2"/></svg></span>'+
    '<span class="g4-demo-copy" aria-hidden="true"><strong>'+demoTitle+'</strong><small data-demo-note>'+demoNote+'</small></span>'+
    '<span class="g4-demo-line" aria-hidden="true">'+waveform+'</span></button>'+
    '<button type="button" data-photo-demo-echo hidden>▶ 答えを聞いてまねする</button><p class="g4-photo-demo-caption" data-photo-demo-caption role="status"></p>';
  }
  const demoTitle='写真のひとコマ';
  const demoControls=demoControlsFor(demoTitle,'小音と友だち ・ 約5秒').replace('（音声付き）','（音声付き・約5秒）');
  function chineseCaption(text){const span=document.createElement('span');span.lang='zh-Hans';span.textContent=text;return span;}
  function follow(root,i){
    root.querySelectorAll('.g4-dialogue-line').forEach((row,n)=>{
      if(n===i)row.setAttribute('data-g4-speaking','true');
      else row.removeAttribute('data-g4-speaking');
    });
  }
  function mountDemo(root,beforePlay){
    if(!root)return;
    const stage=el(root,'.g4-photo-cinema'),button=el(root,'[data-photo-demo]'),caption=el(root,'[data-photo-demo-caption]'),name=el(root,'[data-cinema-name]');
    const narrator=window.KP_COURSE_NARRATION,echo=el(root,'[data-photo-demo-echo]');
    let generation=0,playing=false,stopWords=null;
    const setDemoState=(state,replay=false)=>{
      button.dataset.demoState=state;
      const note=el(button,'[data-demo-note]');
      const playing=state==='playing',loading=state==='loading';
      button.setAttribute('aria-label',playing?'再生を止める':loading?'音声の準備を取り消す':demoTitle+(replay?'をもう一度再生':'を再生（音声付き・約5秒）'));
      note.textContent=loading?'音声を準備中…':replay?'もう一度 ・ 約5秒':'小音と友だち ・ 約5秒';
    };
    const ready=()=>{playing=false;stopWords?.();stopWords=null;follow(root,-1);setDemoState('idle',true);};
    const reset=()=>{stage.dataset.photoShot='poster';name.hidden=true;};
    const stop=()=>{++generation;if(playing)narrator.stop();reset();caption.textContent='';echo.hidden=true;ready();};
    function cue(i,clock){
      const speaker=i===0?'小音':'友だち';
      stage.dataset.photoShot=i===0?'question':'answer';name.hidden=false;name.textContent=speaker;
      caption.replaceChildren(speaker+'：',chineseCaption(i===0?lineA:lineB));follow(root,-1);
      stopWords?.();stopWords=null;
      if(clock){
       const line=root.querySelectorAll('.g4-dialogue-line .g4-cn')[i];
       stopWords=window.KP_G4_WORD_FOLLOW?.start(line,i===0?'photo-question-301.786.mp3':'photo-reply-301.786.mp3',clock);
      }
    }
    button.addEventListener('click',()=>{
      if(playing){stop();return;}
      beforePlay?.();
      const run=++generation,current=()=>generation===run&&stage.isConnected;
      playing=true;echo.hidden=true;setDemoState('loading');caption.textContent='音声を準備しています…';name.hidden=true;
      stage.dataset.photoShot='loading';
      narrator.play([lineA,lineB],{
        rate:.9,
        onStart(){if(current()){setDemoState('playing');cue(0);}},
        onClip(i,_,clock){if(current())cue(i,clock);},
        onEnd(){if(current()){ready();if(stage.dataset.photoShot==='answer')echo.hidden=false;}},
        onError(){if(current()){reset();caption.textContent='音声を再生できませんでした。もう一度お試しください。';ready();}}
      });
    });
    root.addEventListener('click',event=>{if(playing&&event.target.closest('button[data-act]'))stop();},true);
    echo.addEventListener('click',()=>el(root,'[data-act="sentence-1"]')?.click());
    window.addEventListener('pagehide',stop,{once:true});
  }
  const html = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function pictureFor(first, second){
    const shot=(frame,phase)=>'<img class="g4-cinema-photo g4-story-beat g4-story-'+phase+'" src="./games/exam-support/grade4-first/'+html(frame.file)+'" width="830" height="464" alt="'+html(frame.alt)+'"'+(phase==='answer'?' hidden':'')+'>';
    return '<figure class="g4-photo-picture g4-photo-cinema g4-story-cinema" tabindex="-1" data-photo-shot="poster">'+shot(first,'poster')+shot(second,'answer')+
      '<span class="g4-cinema-name" data-cinema-name hidden></span></figure>';
  }
  function mountStory(root,story,beforePlay){
    if(!root)return;
    const stage=el(root,'.g4-story-cinema'),button=el(root,'[data-photo-demo]'),caption=el(root,'[data-photo-demo-caption]');
    const name=el(root,'[data-cinema-name]'),echo=el(root,'[data-photo-demo-echo]'),notes=el(root,'[data-demo-note]');
    const frames=[el(stage,'.g4-story-poster'),el(stage,'.g4-story-answer')];
    const audio=new Audio();audio.preload='none';audio.src=story.source||'./assets/audio/course-lessons/'+story.file;
    let active=false,beat=-1,run=0,stopWords=null;
    const state=(value,note=story.note)=>{
      button.dataset.demoState=value;notes.textContent=note;
      button.setAttribute('aria-label',value==='playing'?'再生を止める':value==='loading'?'音声の準備を取り消す':story.title+'を再生（音声付き）');
    };
    const frame=(i)=>{
      stopWords?.();stopWords=null;
      if(active&&i>=0){
       const line=root.querySelectorAll('.g4-dialogue-line .g4-cn')[i];
       const key=(story.source||story.file)+'#'+i;
       stopWords=window.KP_G4_WORD_FOLLOW?.start(line,key,()=>audio.paused?NaN:audio.currentTime);
      }
      follow(root,active&&!stopWords?i:-1);
      if(i===beat)return;
      beat=i;stage.dataset.photoShot=i===1?'answer':i===0?'question':'poster';
      frames[0].hidden=i===1;frames[1].hidden=i!==1;name.hidden=i<0;
      if(i>=0){name.textContent=story.roles[i];caption.replaceChildren(story.roles[i]+'：',chineseCaption(story.lines[i]));}
      else caption.textContent='';
    };
    const stop=()=>{++run;active=false;audio.pause();state('idle');frame(-1);echo.hidden=true;};
    const failed=()=>{if(!active)return;stop();caption.textContent='音声を再生できませんでした。もう一度お試しください。';};
    audio.onplaying=()=>{if(active){state('playing','再生中');frame(audio.currentTime>=story.cut?1:0);}};
    audio.ontimeupdate=()=>{if(active&&!audio.paused){const next=audio.currentTime>=story.cut?1:0;if(next!==beat)frame(next);}};
    audio.onended=()=>{if(active){active=false;frame(1);state('idle','もう一度');echo.hidden=false;}};
    audio.onerror=failed;
    audio.onpause=()=>{if(active&&!audio.ended)stop();};
    button.addEventListener('click',()=>{
      if(active){stop();return;}
      beforePlay();window.KP_COURSE_NARRATION.stop();const now=++run;active=true;echo.hidden=true;frame(-1);
      caption.textContent='音声を準備しています…';state('loading','音声を準備中…');
      window.KP_AUDIO_SESSION?.preparePlayback?.();
      try{if(audio.error)audio.load();else audio.currentTime=0;audio.play().catch(()=>{if(now===run)failed();});}
      catch(_){if(now===run)failed();}
    });
    root.addEventListener('click',event=>{
      if(active&&event.target.closest('button[data-act]'))stop();
    },true);
    echo.addEventListener('click',()=>el(root,'[data-act="sentence-1"]')?.click());
    window.addEventListener('pagehide',stop,{once:true});
  }
  const markup = `<section class="g4-card g4-photo-study" aria-labelledby="g4photo-heading">
    <div class="g4-photo-topline">
      <p class="g4-photo-meter">ステップ <span data-photo-step>1</span>/3</p>
    </div>
    <h2 id="g4photo-heading">写真の中のお姉さんを探そう</h2>
        <section data-photo-panel="1">
      <h3 tabindex="-1">1　返事を聞いて、目印を選ぶ</h3>
      <a class="g4-photo-reference" href="#g4-lesson-photo">写真を見返す</a>
      <button type="button" class="g4-photo-audio" data-photo="listen" data-audio-state="idle" aria-label="返事だけ聞く">
        <span class="g4-photo-audio-icon" aria-hidden="true">▶</span>
        <span class="g4-photo-audio-label" aria-hidden="true">返事だけ聞く</span>
        ${waveform}
      </button>
      <p class="g4-photo-audio-error" data-photo-audio-error role="status"></p>
      <div class="g4-photo-options" aria-label="お姉さんの目印">
        <button type="button" data-photo="clue" data-correct="1">眼鏡をかけている</button>
        <button type="button" data-photo="clue">本を持っている</button>
        <button type="button" data-photo="clue">帽子をかぶっている</button>
      </div>
      <p class="g4-photo-feedback" data-photo-feedback role="status"></p>
      <button type="button" class="g4-photo-next" data-photo="next" hidden>次へ：ことばを並べる</button>
    </section>
    <section data-photo-panel="2" hidden>
      <h3 tabindex="-1">2　別の人を説明する</h3>
      <p>「かばんを持っている人」を、中国語の順番でタップ。</p>
      <p class="g4-photo-slot" data-photo-slot lang="zh-Hans" aria-live="polite">＿＿ ＋ ＿＿ ＋ ＿＿</p>
      <div class="g4-photo-options g4-photo-tiles" aria-label="並べることば">
        <button type="button" lang="zh-Hans" data-photo="tile">人</button><button type="button" lang="zh-Hans" data-photo="tile">拿着书包</button><button type="button" lang="zh-Hans" data-photo="tile">的</button>
      </div>
      <div class="g4-photo-controls"><button type="button" data-photo="undo">一つ戻す</button><button type="button" class="g4-photo-primary" data-photo="check" disabled>答え合わせ</button></div>
      <p class="g4-photo-feedback" data-photo-feedback role="status"></p>
      <button type="button" class="g4-photo-next" data-photo="next" hidden>次へ：別の写真で使う</button>
    </section>
    <section data-photo-panel="3" hidden>
      <h3 tabindex="-1">3　別の写真に説明をつける</h3>
      <div class="g4-photo-note g4-photo-passage" lang="zh-Hans">${passage.match(/[^。]+。/g).map(line=>'<p>'+line+'</p>').join('')}</div>
      <button type="button" class="g4-photo-audio" data-photo="listen-passage" data-audio-state="idle" aria-label="本文を聞く">
        <span class="g4-photo-audio-icon" aria-hidden="true">▶</span>
        <span class="g4-photo-audio-label" aria-hidden="true">本文を聞く</span>${waveform}
      </button><p class="g4-photo-audio-error" data-photo-audio-error role="status"></p>
      <p>この写真では、お姉さんはどの人？</p>
      <div class="g4-photo-options"><button type="button" data-photo="reading">眼鏡をかけている人</button><button type="button" data-photo="reading" data-correct="1">青い服を着ている人</button></div>
      <p class="g4-photo-feedback" data-photo-feedback role="status"></p>
      <div data-photo-write hidden>
        <label for="g4-photo-writing">「先生の隣にいる人は私の姉です」を中国語で書いてみよう。</label>
        <textarea id="g4-photo-writing" lang="zh-Hans" rows="2" autocomplete="off" placeholder="中国語で入力"></textarea>
        <button type="button" class="g4-photo-primary" data-photo="model">解答例を見る</button>
        <div class="g4-photo-model" data-photo-example hidden>
          <strong>解答例</strong><p lang="zh-Hans">老师旁边的人是我姐姐。</p>
          <p lang="zh-Hans">在老师旁边的人是我姐姐。</p>
          <p>どちらも自然です。説明を先に置いてから「的＋人」を続けます。</p>
        </div>
      </div>
    </section>
    <div class="g4-photo-controls g4-photo-footer"><button type="button" data-photo="back" hidden>前のステップ</button></div>
  </section>`;
  function mount(root) {
    if (!root) return;
    let step = 1;
    const chosen = [];
    const expected = ['拿着书包', '的', '人'];
    const meter = el(root,'[data-photo-step]');
    const back = el(root,'[data-photo="back"]');
    const panel = () => el(root,`[data-photo-panel="${step}"]`);
    const listen = el(root,'[data-photo="listen"]');
    const passagePlayer = el(root,'[data-photo="listen-passage"]');
    const playHistory=new WeakSet();
    let activePlayer=null;
    window.KP_GRADE4_INK?.mount(el(root,'#g4-photo-writing'));
    const narrator = window.KP_COURSE_NARRATION;
    let audioRun = 0;
    function audioState(control,state) {
      const playing = state === 'playing';
      const loading = state === 'loading';
      const passageMode=control===passagePlayer;
      const base=passageMode?'本文を聞く':'返事だけ聞く';
      const replay=passageMode?'本文をもう一度聞く':'返事をもう一度聞く';
      const label = playing ? '再生を止める' : loading ? '音声を準備中・タップで取り消す' : playHistory.has(control) ? replay : base;
      control.dataset.audioState = state;
      control.setAttribute('aria-label',label);
      el(control,'.g4-photo-audio-label').textContent = loading ? '音声を準備中…' : label;
      el(control,'.g4-photo-audio-icon').textContent = playing ? '■' : loading ? '…' : '▶';
    }
    function stopAudio() {
      if(!activePlayer)return;
      const control=activePlayer;activePlayer=null;
      audioRun++;
      narrator.stop();
      audioState(control,'idle');
    }
    const fold = root.closest('details');
    fold?.addEventListener('toggle',()=>{if(!fold.open) stopAudio();});
    function playAudio(control) {
      if(activePlayer===control){stopAudio();return;}
      stopAudio();
      activePlayer=control;
      const run=++audioRun,error=el(panel(),'[data-photo-audio-error]');
      const stillCurrent=()=>run===audioRun&&control.isConnected;
      error.textContent='';
      audioState(control,'loading');
      narrator.play(control===passagePlayer?passage:lineB,{
        rate:.9,
        onStart(){if(stillCurrent()){playHistory.add(control);audioState(control,'playing');}},
        onEnd(){if(stillCurrent()){activePlayer=null;audioState(control,'idle');}},
        onError(){if(stillCurrent()){activePlayer=null;audioState(control,'idle');error.textContent='音声を再生できませんでした。もう一度お試しください。';}}
      });
    }
    function updateStep(n) {
      stopAudio();
      step = n;
      meter.textContent = String(n);
      root.querySelectorAll('[data-photo-panel]').forEach(p => {p.hidden = Number(p.dataset.photoPanel) !== n});
      back.hidden = n === 1;
      panel().querySelector('h3').focus({preventScroll:true});
      root.scrollIntoView({block:'start',behavior:'instant'});
    }
    const part2 = el(root,'[data-photo-panel="2"]');
    const check = el(part2,'[data-photo="check"]');
    const undo = el(part2,'[data-photo="undo"]');
    undo.disabled = true;
    function draw() {
      el(part2,'[data-photo-slot]').textContent = [...chosen.map(b => b.textContent), ...Array(3-chosen.length).fill('＿＿')].join(' ＋ ');
      part2.querySelectorAll('[data-photo="tile"]').forEach(b => { b.disabled = chosen.includes(b); });
      undo.disabled = !chosen.length;
      check.disabled = chosen.length !== 3;
    }
    function reply(msg, ok) {
      const f = el(panel(),'[data-photo-feedback]');
      f.textContent = msg;
      f.dataset.ok = ok ? 'yes' : 'no';
    }
    root.addEventListener('click', e => {
      const b = e.target.closest('button[data-photo]');
      if (!b || !root.contains(b) || b.disabled) return;
      switch (b.dataset.photo) {
        case 'listen':
        case 'listen-passage':
          playAudio(b);
          break;
        case 'clue':
          if (b.dataset.correct) {
            b.classList.add('g4-photo-right');
            reply('正解！「戴眼镜」が聞こえました。写真では眼鏡をかけたレッサーパンダです。',true);
            el(panel(),'[data-photo="next"]').hidden = false;
          } else reply('もう一度聞いて、「何を身につけているか」に注目しよう。',false);
          break;
        case 'next': updateStep(step+1); break;
        case 'back': updateStep(step-1); break;
        case 'tile': chosen.push(b); draw(); break;
        case 'undo': chosen.pop(); draw(); reply('',false); break;
        case 'check':
          if (chosen.every((x,i) => x.textContent === expected[i])) {
            reply('正解！「説明 ＋ 的 ＋ 人」の順です。',true);
            el(panel(),'[data-photo="next"]').hidden = false;
            check.disabled = undo.disabled = true;
          } else {
            reply('どんな人かを先に。「人」は最後に置きます。',false);
            chosen.length = 0;
            draw();
          }
          break;
        case 'reading':
          if (b.dataset.correct) {
            b.classList.add('g4-photo-right');
            reply('正解！「穿蓝衣服」が目印。眼鏡の人はお姉さんのクラスメートです。',true);
            el(panel(),'[data-photo-write]').hidden = false;
          } else reply('眼鏡の人は「谁的同学」か、最後の文を読んでみよう。',false);
          break;
        case 'model':
          el(panel(),'[data-photo-example]').hidden = false;
          b.hidden = true;
          break;
      }
    });
  }
  window.KP_GRADE4_PHOTO_STUDY = {markup,picture,demoControls,mountDemo,mount,pictureFor,demoControlsFor,mountStory};
})();
