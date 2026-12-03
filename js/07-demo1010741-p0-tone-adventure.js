/* Four-tone listening guide and four-question check. */
(function(){
  'use strict';
  const tones=window.KOEPANDA_KIDS_FIRST_LESSON?.tones;
  if(!tones)return;

  // Canvas coordinates match the coaster artwork. The wheel center follows the rail.
  const rails=[
    () => 119,
    x => 163-x*.145,
    x => 78+72*Math.sin(Math.PI*x/585)**2,
    x => 79+x*.145
  ];
  const trainOutline=[
    [234,111],[238,100],[248,98],[249,86],[234,70],[232,57],
    [238,49],[247,47],[254,51],[267,42],[288,40],[300,36],
    [311,38],[314,47],[324,52],[327,70],[320,85],[330,92],
    [330,99],[341,102],[344,111],[342,133],[329,135],[328,145],
    [307,148],[304,137],[275,137],[272,146],[252,147],[249,138],[234,134]
  ];
  function ride(button,art,source,index){
    if(!source?.naturalWidth||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const canvas=document.createElement('canvas');
    canvas.width=585;
    canvas.height=200;
    canvas.className='p0-practice-ride';
    canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    button.querySelector('canvas')?.remove();
    art.hidden=true;
    art.parentElement.append(canvas);
    const rail=rails[index];
    let start;
    function frame(now){
      if(!canvas.isConnected||!canvas.closest('dialog[open]'))return;
      start??=now;
      const progress=Math.min(1,(now-start)/1180);
      const x=43+499*progress;
      const y=rail(x);
      ctx.fillStyle='#b3cf8b';
      ctx.fillRect(0,0,585,200);
      ctx.drawImage(source,38,0,189,137,0,0,585,156);
      ctx.drawImage(source,39,169,52,30,0,154,585,46);
      ctx.strokeStyle='#9b6138';
      ctx.lineWidth=8;
      for(let p=24;p<585;p+=61){
        ctx.beginPath();ctx.moveTo(p,rail(p));ctx.lineTo(p,200);ctx.stroke();
      }
      for(const [color,width,offset] of [['#955735',12,4],['#dca26b',7,1],['#ffe0a7',2,-3]]){
        ctx.beginPath();
        for(let p=0;p<=585;p+=3)ctx.lineTo(p,rail(p)+offset);
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
      }
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(Math.atan2(rail(x+1)-rail(x-1),2));
      ctx.scale(.66,.66);
      ctx.translate(-289,-146);
      ctx.beginPath();
      for(const [px,py] of trainOutline)ctx.lineTo(px,py);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(source,0,0);
      ctx.restore();
      if(progress<1)window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  function init(){
    const get=id=>document.getElementById(id);
    const lesson=get('p0ToneAdventure'), quiz=get('p0MiniGame');
    const listen=get('p0GameListen'), next=get('p0GameNext');
    const feedback=get('p0GameFeedback'), choices=get('p0GameChoices');
    const dialog=get('p0PracticeDialog'), opener=get('p0PracticeOpen');
    const close=get('p0PracticeClose'), content=get('p0PracticeScroll');
    const compare=get('p0PracticeCompare');
    function clearComparison(){
      window.KP_CHAPTER_CORRECTION.clear(compare);
      compare.hidden=true;
      choices.querySelectorAll('.is-wrong').forEach(b=>b.classList.remove('is-wrong'));
    }
    const questions=[
      {answer:0}, {answer:3},
      {answer:2}, {answer:1}
    ];
    let round=0, score=0, attempted=false, answered=false, finished=false;
    let request=0, ready=false;

    function setNextAvailable(available){
      next.classList.toggle('is-waiting', !available);
      next.disabled=!available;
      next.removeAttribute('aria-hidden');
    }
    function enableAnswers(enabled){
      ready=enabled;
      choices.querySelectorAll('button').forEach(button=>{button.disabled=!enabled;});
    }
    async function playQuestion(){
      if(answered||finished||!dialog.open)return;
      const previouslyReady=ready;
      enableAnswers(false);
      if(compare.hidden)feedback.textContent='第'+(round+1)+'問 / 全4問 · 音を聞いて選ぼう';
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
      clearComparison();
      dialog.classList.add('is-result');
      ++request;
      listen.hidden=true;
      choices.replaceChildren();
      feedback.textContent='四声のミニチェック終了！　初回で正解 '+score+' / 4';
      next.textContent='もう一度挑戦する';
      setNextAvailable(true);
      window.KP134?.stopFor(lesson);
      window.KP_PINYIN_CHAPTER_STATE?.markComplete('P0-U1');
      const celebration={
        score:score,total:4,kicker:'四声の聞き分け',title:'ミニチェック終了！',
        message:'4問できたね。スコアは最初に選んだ答えの正解数だよ。'
      };
      if(window.KP_CHAPTER_CORRECTION.finish(quiz,content)){
        window.koepandaAttachResultReplay?.(content,celebration);
        content.querySelector('.koepanda-result-reopen')?.addEventListener('click',()=>dialog.close(),{capture:true});
      }else {
        dialog.close();
        window.koepandaShowResultCelebration?.(celebration);
      }
    }
    function select(index,button){
      if(!ready||answered||finished)return;
      const answer=questions[round].answer;
      if(index!==answer){
        attempted=true;
        clearComparison();
        button.classList.add('is-wrong');
        feedback.textContent='小音と聞きくらべ · 選び直してね。';
        window.KP_CHAPTER_CORRECTION.wrong(quiz,compare,window.KP_CHAPTER_CORRECTION.tone('a',tones[answer].tone,tones[answer].mark),window.KP_CHAPTER_CORRECTION.tone('a',tones[index].tone,tones[index].mark));
        compare.querySelectorAll('.kp-chapter-correction > div').forEach(row=>{
          const control=row.querySelector('button'), tip=row.querySelector('span');
          if(control&&tip)control.append(tip);
        });
        compare.hidden=false;
        return;
      }
      clearComparison();
      if(!attempted)score++;
      answered=true;
      listen.textContent='🔊 もういちど聞く';
      ++request;
      enableAnswers(false);
      button.classList.add('is-good');
      playAnswer(button,answer);
      if(round===questions.length-1)next.textContent='結果を見る';
      feedback.textContent='✨ 正解！ '+tones[answer].label+'（'+tones[answer].jp+'）';
      feedback.classList.add('is-good');
      setNextAvailable(true);
    }
    function playAnswer(button,answer){
      window.koepandaPlayToneIntro(tones[answer].tone);
      const art=button?.querySelector('img');
      if(art)ride(button,art,choices.querySelector('[data-tone="1"] img'),answer);
    }
    function render(){
      ++request;
      clearComparison();
      dialog.classList.remove('is-result');
      attempted=false; answered=false; ready=false;
      choices.replaceChildren();
      content.querySelector('.koepanda-result-reopen')?.remove();
      content.scrollTop=0;
      listen.hidden=false;
      listen.textContent='🔊 問題の音を聞く';
      setNextAvailable(false);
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
        const artSlot=document.createElement('span');
        artSlot.className='p0-practice-art';
        artSlot.append(art);
        button.append(label,artSlot);
        button.addEventListener('click',()=>select(index,button));
        choices.appendChild(button);
      });
    }
    listen.addEventListener('click',()=>{
      if(answered&&!finished){playAnswer(choices.querySelector('.is-good'),questions[round].answer);return;}
      playQuestion();
    });
    next.addEventListener('click',()=>{
      if(!answered&&!finished)return;
      if(answered&&!finished&&round===questions.length-1){finish();return;}
      if(finished){window.KP_CHAPTER_CORRECTION.reset(quiz,content,compare);round=0; score=0; finished=false;}else{round++;}
      render();
      playQuestion();
    });
    // Lock the small viewport height, never the transient toolbar-hidden height.
    let layoutWidth=0;
    function lockPracticeHeight(){
      dialog.style.removeProperty('--practice-locked-height');
      layoutWidth=document.documentElement.clientWidth;
      const height=dialog.getBoundingClientRect().height;
      if(height>0)dialog.style.setProperty('--practice-locked-height',height+'px');
      const art=choices.querySelector('.p0-practice-art');
      if(art && art.clientHeight>0)dialog.style.setProperty('--practice-card-art-height',art.clientHeight+'px');
    }
    window.addEventListener('resize',()=>{
      if(dialog.open && document.documentElement.clientWidth!==layoutWidth)lockPracticeHeight();
    });
    opener.addEventListener('click',()=>{
      dialog.style.removeProperty('--practice-locked-height');
      dialog.showModal();
      lockPracticeHeight();
      (listen.hidden ? next : listen).focus({preventScroll:true});
    });
    close.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{
      if(dialog.open)return;
      dialog.style.removeProperty('--practice-locked-height');
      ++request;
      choices.querySelectorAll('canvas').forEach(canvas=>{
        canvas.previousElementSibling.hidden=false;
        canvas.remove();
      });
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
      window.KP_CHAPTER_CORRECTION.reset(quiz,content,compare);
      round=0; score=0; finished=false;
      render();
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
