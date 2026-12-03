/* Four-tone listening guide and four-question check. */
(function(){
  'use strict';
  const tones=window.KOEPANDA_KIDS_FIRST_LESSON?.tones;
  if(!tones)return;

  function init(){
    const get=id=>document.getElementById(id);
    const lesson=get('p0ToneAdventure'), quiz=get('p0MiniGame');
    const listen=get('p0GameListen'), next=get('p0GameNext');
    const feedback=get('p0GameFeedback'), choices=get('p0GameChoices');
    const dialog=get('p0PracticeDialog'), opener=get('p0PracticeOpen');
    const close=get('p0PracticeClose');
    const questions=[
      {answer:0}, {answer:3},
      {answer:2}, {answer:1}
    ];
    let round=0, score=0, attempted=false, answered=false, finished=false;
    let request=0, ready=false;

    function enableAnswers(enabled){
      ready=enabled;
      choices.querySelectorAll('button').forEach(button=>{button.disabled=!enabled;});
    }
    async function playQuestion(){
      if(answered||finished||!dialog.open)return;
      const previouslyReady=ready;
      enableAnswers(false);
      feedback.textContent='第'+(round+1)+'問 / 全4問 · 音を聞いて選ぼう';
      listen.textContent='🔊 読み込み中…';
      const ticket=++request;
      const audio=await window.koepandaPlayToneIntro(tones[questions[round].answer].tone);
      if(ticket!==request||!dialog.open||answered||finished)return;
      if(audio){
        // The shared player resolves on playing, before trailing silence.
        enableAnswers(true);
        listen.textContent='🔊 再生中';
        const ended=()=>{if(ticket===request)listen.textContent='🔊 もういちど聞く';};
        if(audio.ended)ended(); else audio.addEventListener('ended',ended,{once:true});
      }else{
        enableAnswers(previouslyReady);
        listen.textContent='🔊 問題の音を聞く';
        feedback.textContent='音声を再生できませんでした。もう一度押してね。';
      }
    }
    function finish(){
      finished=true;
      ++request;
      listen.hidden=true;
      choices.replaceChildren();
      feedback.textContent='四声のミニチェック終了！　初回で正解 '+score+' / 4';
      next.textContent='もう一度挑戦する';
      next.hidden=false;
      window.KP134?.stopFor(lesson);
      window.KP_PINYIN_CHAPTER_STATE?.markComplete('P0-U1');
      const celebration={
        score:score,total:4,kicker:'四声の聞き分け',title:'ミニチェック終了！',
        message:'4問できたね。スコアは最初に選んだ答えの正解数だよ。'
      };
      if(window.KP_CHAPTER_CORRECTION.finish(quiz,quiz))window.koepandaAttachResultReplay?.(quiz,celebration);
      else {
        dialog.close();
        window.koepandaShowResultCelebration?.(celebration);
      }
    }
    function select(index,button){
      if(!ready||answered||finished)return;
      const answer=questions[round].answer;
      if(index!==answer){
        attempted=true;
        feedback.textContent='もう一度聞いて、選び直してね。';
        window.KP_CHAPTER_CORRECTION.wrong(quiz,quiz,window.KP_CHAPTER_CORRECTION.tone('a',tones[answer].tone,tones[answer].mark),window.KP_CHAPTER_CORRECTION.tone('a',tones[index].tone,tones[index].mark));
        return;
      }
      window.KP_CHAPTER_CORRECTION.clear(quiz);
      if(!attempted)score++;
      answered=true;
      listen.textContent='🔊 もういちど聞く';
      ++request;
      enableAnswers(false);
      button.classList.add('is-good');
      if(round===questions.length-1){finish();return;}
      feedback.textContent='✨ 正解！ '+tones[answer].label+'（'+tones[answer].jp+'）';
      feedback.classList.add('is-good');
      next.hidden=false;
    }
    function render(){
      ++request;
      attempted=false; answered=false; ready=false;
      choices.replaceChildren();
      quiz.querySelector('.koepanda-result-reopen')?.remove();
      listen.hidden=false;
      listen.textContent='🔊 問題の音を聞く';
      next.hidden=true;
      next.textContent='つぎの音 →';
      feedback.className='p0-game-feedback';
      feedback.textContent='第'+(round+1)+'問 / 全4問 · 音を聞いて選ぼう';
      tones.forEach((tone,index)=>{
        const button=document.createElement('button');
        button.type='button'; button.className='p0-game-choice'; button.disabled=true;
        button.dataset.tone=tone.tone;
        const label=document.createElement('span');
        label.className='p0-practice-tone';
        label.append(tone.tone+'声');
        const mark=document.createElement('strong');
        mark.textContent=tone.mark;
        label.append(mark);
        const art=document.createElement('img');
        art.src='./assets/images/tone-practice/tone-'+tone.tone+'.webp';
        art.alt='';
        art.width=585;
        art.height=200;
        button.append(label,art);
        button.addEventListener('click',()=>select(index,button));
        choices.appendChild(button);
      });
    }
    listen.addEventListener('click',()=>{
      if(answered&&!finished){window.koepandaPlayToneIntro(tones[questions[round].answer].tone);return;}
      playQuestion();
    });
    next.addEventListener('click',()=>{
      if(!answered&&!finished)return;
      if(finished){window.KP_CHAPTER_CORRECTION.reset(quiz,quiz);round=0; score=0; finished=false;}else{round++;}
      render();
      playQuestion();
    });
    opener.addEventListener('click',()=>{
      dialog.showModal();
      (listen.hidden ? next : listen).focus();
    });
    close.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{
      if(dialog.open)return;
      ++request;
      window.KP134?.stopFor(lesson);
      if(!finished){
        listen.textContent=ready||answered?'🔊 もういちど聞く':'🔊 問題の音を聞く';
      }
    });

    const cards=lesson.querySelectorAll('.p0-road-card[data-tone]');
    const labels=['高く平ら','低めから一気に上へ','低く下げてから上がる','高い所から一気に下へ'];
    cards.forEach(card=>card.addEventListener('click',()=>{
      ++request;
      const number=Number(card.dataset.tone);
      cards.forEach(other=>other.classList.toggle('is-active',other===card));
      get('kidsToneHint').textContent=number+'声：'+labels[number-1]+'。道の形と音の動きをいっしょに感じよう。';
      window.koepandaPlayToneIntro(number);
    }));
    render();
    window.addEventListener('koepandaToneGuideClose',()=>{
      if(dialog.open)dialog.close();
      ++request;
      window.KP134?.stop();
      window.KP_CHAPTER_CORRECTION.reset(quiz,quiz);
      round=0; score=0; finished=false;
      render();
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
