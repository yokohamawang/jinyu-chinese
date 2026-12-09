'use strict';
(() => {
  const voice = document.querySelector('#voice');
  const listen = document.querySelector('#listen');
  const audioStatus = document.querySelector('#audioStatus');
  const options = [...document.querySelectorAll('.options button')];
  const status = document.querySelector('#status');
  const result = document.querySelector('#result');
  const source = voice.getAttribute('src');
  let played = false;
  let solved = false;
  let playAttempt = 0;
  const failed = attempt => {
    if (attempt !== playAttempt) return;
    listen.textContent = '▶ もう一度聞く';
    audioStatus.textContent = '音声を再生できませんでした。もう一度お試しください。';
  };
  listen.addEventListener('click', () => {
    const attempt = ++playAttempt;
    audioStatus.textContent = '';
    if (voice.error) {
      voice.src = source;
      voice.load();
    } else {
      voice.pause();
      if (voice.readyState > 0) voice.currentTime = 0;
    }
    voice.onerror = () => failed(attempt);
    listen.textContent = '↻ 最初から聞く';
    voice.play().catch(() => failed(attempt));
  });
  voice.addEventListener('ended', () => {
    played = true;
    if (!solved && !options.some(item => item.classList.contains("wrong"))) status.textContent = "";
    listen.textContent = '↻ もう一度聞く';
    audioStatus.textContent = '';
  });
  options.forEach(option => option.addEventListener('click', () => {
    if (solved) return;
    if (!played) {
      status.textContent = 'まず「音声を聞く」を押してください。';
      return;
    }
    options.forEach(item => item.classList.remove('wrong'));
    if (!option.hasAttribute('data-correct')) {
      option.classList.add('wrong');
      status.textContent = 'おしい！ もう一度聞いてみましょう。';
      return;
    }
    solved = true;
    option.classList.add('correct');
    options.forEach(item => item.setAttribute('aria-disabled', 'true'));
    status.textContent = '正解！';
    result.hidden = false;
  }));
})();
