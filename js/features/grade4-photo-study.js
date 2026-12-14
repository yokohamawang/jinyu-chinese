(function () {
  'use strict';
  const el = (root, sel) => root.querySelector(sel);
  const lineA = '你姐姐在哪儿？';
  const lineB = '老师旁边那个戴眼镜的人就是她。';
  const scene = './games/exam-support/grade4-first/photo.webp';
  const bars = [7,13,9,19,12,24,15,8,18,24,13,19,26,16,10,20,29,17,11,23,16,28,20,11,17,8,19,13,23,16,10,15,7,13,8];
  const waveform = '<svg class="g4-photo-wave" viewBox="0 0 350 32" preserveAspectRatio="none" focusable="false" aria-hidden="true">'+
    bars.map((height,i)=>'<rect x="'+(i*10+2)+'" y="'+((32-height)/2)+'" width="3" height="'+height+'" rx="1.5" style="--wave-delay:-'+((i*73)%760)+'ms;--wave-time:'+(510+(i*113)%390)+'ms"/>').join('')+'</svg>';
  const markup = `<section class="g4-card g4-photo-study" aria-labelledby="g4photo-heading">
    <div class="g4-photo-topline">
      <p class="g4-photo-kicker">第1章・第2課　写真ミッション</p>
      <p class="g4-photo-meter">ステップ <span data-photo-step>1</span>/3</p>
    </div>
    <h2 id="g4photo-heading">写真の中のお姉さんを探そう</h2>
    <figure class="g4-photo-picture"><img src="${scene}" width="830" height="464" alt="校庭の集合写真。小音、眼鏡をかけたレッサーパンダ、うさぎが並んでいます。"></figure>
    <section data-photo-panel="1">
      <h3 tabindex="-1">1　音を聞いて、手がかりを選ぶ</h3>
      <button type="button" class="g4-photo-audio" data-photo="listen" data-audio-state="idle" aria-label="手がかりを聞く">
        <span class="g4-photo-audio-icon" aria-hidden="true">▶</span>
        <span class="g4-photo-audio-label" aria-hidden="true">手がかりを聞く</span>
        ${waveform}
      </button>
      <p class="g4-photo-audio-error" data-photo-audio-error role="status"></p>
      <div class="g4-photo-options" aria-label="お姉さんの目印">
        <button type="button" data-photo="clue" data-correct="1">眼鏡をかけている</button>
        <button type="button" data-photo="clue">本を持っている</button>
        <button type="button" data-photo="clue">帽子をかぶっている</button>
      </div>
      <p class="g4-photo-feedback" data-photo-feedback role="status"></p>
      <details><summary>聞き取れなかったとき：会話を見る</summary>
        <p class="g4-cn" lang="zh-Hans">${lineA}<br>${lineB}</p><p class="jp">お姉さんはどこ？　先生の隣で眼鏡をかけている人が、お姉さんです。</p>
      </details>
      <button type="button" class="g4-photo-next" data-photo="next" hidden>次へ：ことばを並べる</button>
    </section>
    <section data-photo-panel="2" hidden>
      <h3 tabindex="-1">2　写真の説明を組み立てる</h3>
      <p>「眼鏡をかけている人」を、中国語の順番でタップ。</p>
      <p class="g4-photo-slot" data-photo-slot lang="zh-Hans" aria-live="polite">＿＿ ＋ ＿＿ ＋ ＿＿</p>
      <div class="g4-photo-options g4-photo-tiles" aria-label="並べることば">
        <button type="button" lang="zh-Hans" data-photo="tile">人</button><button type="button" lang="zh-Hans" data-photo="tile">戴眼镜</button><button type="button" lang="zh-Hans" data-photo="tile">的</button>
      </div>
      <div class="g4-photo-controls"><button type="button" data-photo="undo">一つ戻す</button><button type="button" class="g4-photo-primary" data-photo="check" disabled>答え合わせ</button></div>
      <p class="g4-photo-feedback" data-photo-feedback role="status"></p>
      <button type="button" class="g4-photo-next" data-photo="next" hidden>次へ：別の写真で使う</button>
    </section>
    <section data-photo-panel="3" hidden>
      <h3 tabindex="-1">3　別の写真に説明をつける</h3>
      <p class="g4-photo-note" lang="zh-Hans">这是我们班的照片。老师在中间。老师旁边穿蓝衣服的人是我姐姐。戴眼镜的人是我姐姐的同学。</p>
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
    const expected = ['戴眼镜', '的', '人'];
    const meter = el(root,'[data-photo-step]');
    const picture = el(root,'.g4-photo-picture');
    const back = el(root,'[data-photo="back"]');
    const panel = () => el(root,`[data-photo-panel="${step}"]`);
    const listen = el(root,'[data-photo="listen"]');
    const audioError = el(root,'[data-photo-audio-error]');
    const narrator = window.KP_COURSE_NARRATION;
    let audioRun = 0;
    let played = false;
    function audioState(state) {
      const playing = state === 'playing';
      const loading = state === 'loading';
      const label = playing ? '再生を止める' : loading ? '音声を準備中・タップで取り消す' : played ? 'もう一度聞く' : '手がかりを聞く';
      listen.dataset.audioState = state;
      listen.setAttribute('aria-label',label);
      el(listen,'.g4-photo-audio-label').textContent = loading ? '音声を準備中…' : label;
      el(listen,'.g4-photo-audio-icon').textContent = playing ? '■' : loading ? '…' : '▶';
    }
    function stopAudio() {
      if (listen.dataset.audioState === 'idle') return;
      audioRun++;
      narrator.stop();
      audioState('idle');
    }
    function playAudio() {
      if (listen.dataset.audioState !== 'idle') { stopAudio(); return; }
      const run = ++audioRun;
      const stillCurrent = () => run === audioRun && listen.isConnected;
      audioError.textContent = '';
      audioState('loading');
      narrator.play([lineA,lineB],{
        rate:.9,
        onStart(){ if (stillCurrent()) { played = true; audioState('playing'); } },
        onEnd(){ if (stillCurrent()) audioState('idle'); },
        onError(){ if (stillCurrent()) { audioState('idle'); audioError.textContent = '音声を再生できませんでした。もう一度お試しください。'; } }
      });
    }
    function updateStep(n) {
      stopAudio();
      step = n;
      meter.textContent = String(n);
      root.querySelectorAll('[data-photo-panel]').forEach(p => {p.hidden = Number(p.dataset.photoPanel) !== n});
      picture.hidden = n !== 1;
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
          playAudio();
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
  window.KP_GRADE4_PHOTO_STUDY = {markup,mount};
})();
