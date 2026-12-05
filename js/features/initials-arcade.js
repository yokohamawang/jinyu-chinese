/* The six initials lessons share one listen/score lifecycle, not six copies of it. */
(() => {
  'use strict';
  const games = [
    ['kidsInitialsLesson',     'b p m f',     'boxes', '📦', 'おとのプレゼント', '聞こえた音のプレゼントを開けよう！', '🎁'],
    ['kidsInitialsDTNLLesson', 'd t n l',     'moles', '🐹', 'モグラたたき', '聞こえた音のモグラをタップ！', '🐹'],
    ['kidsInitialsGKHLesson',  'g k h',       'race',  '🏎️', 'ピンイン・レース', '車を音のレーンへ。スワイプでも動かせるよ。', '🚦'],
    ['kidsInitialsJQXLesson',  'j q x',       'claw',  '🧸', 'ぬいぐるみキャッチ', 'ぬいぐるみを選んで、キャッチ！', '🧸'],
    ['kidsInitialsZHRLesson',  'zh ch sh r',  'space', '🚀', 'スター・パトロール', '聞こえた音の星をねらって発射！', '☄️'],
    ['kidsInitialsZCSLesson',  'z c s',       'trail', '🌲', '森のたからもの', '聞こえた音の足場を選んで、宝箱まで進もう！', '🪵']
  ];
  const challenge = {moles:['p','m'],race:['d','t'],claw:['g','k'],space:['z','c','s'],trail:['zh','ch','sh']};
  const shuffle = values => {
    const copy = [...values];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  let endActiveGame;

  function open(game) {
    endActiveGame?.();
    const [, letters, mode, icon, title, instruction, piece] = game;
    const targets = letters.split(' ');
    const rounds = [0,1,2].flatMap(() => shuffle(targets));
    const dialog = document.createElement('dialog');
    dialog.className = 'kia-dialog';
    dialog.dataset.kiaMode = mode;
    dialog.setAttribute('aria-label', title);
    dialog.innerHTML = `
      <header><div><small>PINYIN ARCADE</small><h2>${icon} ${title}</h2></div><button type="button" class="kia-close" aria-label="閉じる">×</button></header>
      <div class="kia-hud"><span class="kia-stage"></span><strong class="kia-score"></strong></div>
      <div class="kia-meter" aria-hidden="true"><i></i></div>
      <div class="kia-scene">
        <div class="kia-actors" aria-hidden="true"></div>
        <div class="kia-board"></div>
        <div class="kia-overlay"><strong>${icon}</strong><span>${instruction}</span><button type="button" class="kia-start">スタート</button></div>
      </div>
      <div class="kia-result" aria-live="polite"></div>
      <footer><button type="button" class="kia-replay">🔊 もう一度聞く</button><button type="button" class="kia-action" hidden></button></footer>`;
    document.body.append(dialog);
    const $ = sel => dialog.querySelector(sel);
    const board = $('.kia-board'), scene = $('.kia-scene'), overlay = $('.kia-overlay'), start = $('.kia-start');
    const replay = $('.kia-replay'), action = $('.kia-action'), result = $('.kia-result'), actors = $('.kia-actors');
    const player = new Audio();
    player.preload = 'auto';
    player.playsInline = true;
    let index = 0, score = 0, run = 0, choices = [], selected = -1, inputToken = 0, timer;
    let phase = 'ready', ignoreRaceClick = false, heard = false;
    replay.disabled = true;
    const stagedChoices = () => {
      const distractors = index < targets.length ? targets : index < targets.length * 2 ? targets : [...targets, ...(challenge[mode] || [])];
      return shuffle([rounds[index], ...shuffle([...new Set(distractors)].filter(x => x !== rounds[index])).slice(0, 3)]);
    };
    // Story actions are visual only; scoring remains tied to the exact heard recording.
    function paintActor() {
      let actor = '';
      if (mode === 'race') actor = '🏎️';
      if (mode === 'claw') actor = '🪝';
      if (mode === 'space') actor = '🚀';
      if (mode === 'trail') actor = '🐼';
      actors.textContent = actor;
      const pos = selected < 0 ? 50 : 8 + 84 * (selected + .5) / choices.length;
      actors.style.setProperty('--kia-pos', pos + '%');
    }
    function sound() {
      const target = rounds[index];
      if (!target) return;
      const token = ++inputToken;
      player.pause();
      const src = './assets/audio/recorded/initial/' + target + '.wav';
      if (!player.src.endsWith('/' + target + '.wav')) player.src = src;
      else player.currentTime = 0;
      player.play().then(() => {
        if (token === inputToken && phase === 'play') heard = true;
      }).catch(() => {
        if (token === inputToken && phase === 'play' && !heard) result.textContent = '🔊 もう一度聞くボタンで音を再生してね';
      });
    }
    function paintHud() {
      $('.kia-stage').textContent = 'ステージ ' + Math.min(3, 1 + Math.floor(index / targets.length)) + '/3';
      $('.kia-score').textContent = '★ ' + score + (run > 1 ? ' · ' + run + ' COMBO' : '');
      const percent = index / rounds.length * 100;
      $('.kia-meter i').style.width = percent + '%';
      scene.style.setProperty('--kia-distance', percent * 1.5 + 'px');
    }
    function render() {
      phase = 'play';
      scene.dataset.reply = '';
      selected = -1;
      heard = false;
      choices = stagedChoices();
      board.style.setProperty('--kia-cols', choices.length);
      board.replaceChildren(...choices.map((letter, i) => {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'kia-tile';
        tile.style.setProperty('--n', i);
        tile.setAttribute('aria-label', letter);
        tile.innerHTML = `<span aria-hidden="true">${piece}</span><b>${letter}</b>`;
        tile.addEventListener('click', () => { if (!ignoreRaceClick) pick(i); });
        return tile;
      }));
      action.disabled = true;
      paintHud();
      paintActor();
      sound();
    }
    function pick(i) {
      if (phase !== 'play' || !choices[i]) return;
      if (!heard) { result.textContent = '🔊 先に音を聞いてね'; return; }
      scene.dataset.reply = '';
      selected = i;
      [...board.children].forEach((tile, j) => tile.classList.toggle('is-selected', j === i));
      paintActor();
      if (!action.hidden) {
        action.disabled = false;
        return;
      }
      check();
    }
    function check() {
      if (phase !== 'play' || selected < 0) return;
      if (choices[selected] !== rounds[index]) {
        run = 0;
        scene.dataset.reply = 'retry';
        board.children[selected].classList.remove('is-selected');
        selected = -1;
        action.disabled = true;
        paintActor();
        paintHud();
        result.textContent = 'おしい！ もう一度、音を聞いてみよう';
        sound();
        return;
      }
      phase = 'feedback';
      action.disabled = true;
      scene.dataset.reply = 'hit';
      if (mode === 'boxes') board.children[selected].firstElementChild.textContent = '🌟';
      if (mode === 'moles') board.children[selected].firstElementChild.textContent = '💫';
      run++;
      score += 10 + Math.min(5, run - 1);
      index++;
      paintHud();
      result.textContent = run > 1 ? '✨ せいかい！ ' + run + ' コンボ' : '✨ せいかい！';
      timer = setTimeout(() => index === rounds.length ? finish() : render(), 380);
    }
    function finish() {
      phase = 'done';
      board.replaceChildren();
      scene.dataset.reply = 'complete';
      replay.disabled = true;
      action.hidden = true;
      overlay.hidden = false;
      overlay.firstElementChild.textContent = '🏆';
      overlay.children[1].textContent = 'クリア！ ' + score + ' 点';
      start.textContent = 'もう一度あそぶ';
      start.focus({preventScroll:true});
    }
    function begin() {
      if (phase !== 'ready' && phase !== 'done') return;
      index = score = run = 0;
      overlay.hidden = true;
      replay.disabled = false;
      action.textContent = mode === 'claw' ? 'キャッチ！' : '発射！';
      action.hidden = mode !== 'claw' && mode !== 'space';
      result.textContent = instruction;
      render();
      replay.focus({preventScroll:true});
    }
    function close() {
      phase = 'closed';
      ++inputToken;
      clearTimeout(timer);
      player.pause();
      dialog.close();
      dialog.remove();
      endActiveGame = undefined;
    }
    if (mode === 'race') {
      let touch;
      scene.addEventListener('pointerdown', e => {
        ignoreRaceClick = false;
        if (phase === 'play') touch = [e.pointerId, e.clientX];
      });
      scene.addEventListener('pointerup', e => {
        const prev = touch; touch = null;
        if (!prev || prev[0] !== e.pointerId || Math.abs(e.clientX - prev[1]) < 24) return;
        ignoreRaceClick = true;
        setTimeout(() => {ignoreRaceClick = false;}, 0);
        const box = board.getBoundingClientRect();
        const lane = Math.floor((e.clientX - box.left) / (box.width / choices.length));
        pick(Math.min(choices.length - 1, Math.max(0, lane)));
      });
      scene.addEventListener('pointercancel', () => {touch = null;});
      dialog.addEventListener('keydown', e => {
        if (phase !== 'play' || !['ArrowLeft','ArrowRight'].includes(e.key) || e.repeat) return;
        e.preventDefault();
        selected = Math.min(choices.length - 1, Math.max(0, (selected < 0 ? Math.floor(choices.length / 2) : selected) + (e.key === 'ArrowRight' ? 1 : -1)));
        paintActor();
        board.children[selected]?.focus({preventScroll:true});
      });
    }
    replay.onclick = () => {if (phase === 'play') sound();};
    action.onclick = check;
    start.onclick = begin;
    $('.kia-close').onclick = close;
    dialog.addEventListener('cancel', e => {e.preventDefault(); close();});
    endActiveGame = close;
    paintHud();
    window.KPGameViewport.open(dialog, start);
  }

  function mount() {
    games.forEach(game => {
      const [id, letters, mode, icon, title, instruction] = game;
      const root = document.getElementById(id);
      const anchor = root?.querySelector('.kp-practice-check-entry');
      if (!anchor || root.querySelector('.kia-entry')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'kia-entry';
      button.dataset.kiaMode = mode;
      button.innerHTML = `<span aria-hidden="true">${icon}</span><div><small>ミニゲーム · ${letters}</small><strong>${title}</strong></div><b aria-hidden="true">›</b>`;
      anchor.after(button);
      button.addEventListener('click', () => open(game));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
})();
