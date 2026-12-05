/* The six initials lessons share one listen/score lifecycle, not six copies of it. */
(() => {
  'use strict';
  const games = [
    ['kidsInitialsLesson',     'b p m f',     'boxes', '📦', 'おとの宝さがし', '音を聞いて宝箱を開けよう！ 4つ集めると次の部屋へ。', '🎁'],
    ['kidsInitialsDTNLLesson', 'd t n l',     'moles', '🐹', 'モグラたたき', '聞こえた音のモグラをタップ！', '🐹'],
    ['kidsInitialsGKHLesson',  'g k h',       'race',  '🏎️', 'ピンイン・レース', '車を音のレーンへ。スワイプでも動かせるよ。', '🚦'],
    ['kidsInitialsJQXLesson',  'j q x',       'claw',  '🧸', 'ぬいぐるみキャッチ', '聞こえた音のぬいぐるみをタップ！', '🧸'],
    ['kidsInitialsZHRLesson',  'zh ch sh r',  'space', '🚀', 'スター・パトロール', '聞こえた音の隕石をタップ！', '☄️'],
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
  const themes = {
    boxes: ['プレゼント大成功！', '🎁', ['🎁','🎈','🪅','🎀']],
    moles: ['モグラまつり、大成功！', '🏆', ['✦','🌼','🍀','⭐']],
    race: ['ゴールイン！', '🏁', ['🏁','⚡','🏎️','✦']],
    claw: ['ぬいぐるみゲット！', '🧸', ['🧸','🐰','🐼','🐱']],
    space: ['ミッションコンプリート！', '🚀', ['✦','🪐','⭐','☄️']],
    trail: ['たからもの発見！', '💎', ['✨','💎','🍃','🌼']]
  };
  const treasureRooms = [
    ['おやつの部屋', '🍓','🍩','🧁','🍬'],
    ['おもちゃの部屋', '🧸','🪁','🪀','🎲'],
    ['星の部屋', '🌙','🪐','🌟','💎']
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let endActiveGame;

  function open(game) {
    endActiveGame?.();
    const [, letters, mode, icon, title, instruction, piece] = game;
    const targets = letters.split(' ');
    const treasure = mode === 'boxes';
    let rounds, chestOrder, collected, totalTreasure;
    const deal = () => {
      rounds = [0,1,2].flatMap(() => shuffle(targets));
      chestOrder = [0,1,2].map(() => shuffle(targets));
      collected = new Map();
      totalTreasure = 0;
    };
    deal();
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
        <div class="kia-effect" aria-hidden="true"></div>
        <div class="kia-stage-badge" aria-hidden="true" hidden></div>
        ${treasure ? '<div class="kia-inventory"><b></b><div class="kia-pockets"></div></div>' : ''}
        <div class="kia-board"></div>
        <div class="kia-overlay"><strong>${icon}</strong><span>${instruction}</span><button type="button" class="kia-start">スタート</button></div>
      </div>
      <div class="kia-result" aria-live="polite"></div>
      <footer><button type="button" class="kia-replay">🔊 もう一度聞く</button></footer>
      <section class="kia-celebration" hidden aria-label="ゲーム結果">
        <div class="kia-confetti" aria-hidden="true"></div>
        <div class="kia-finale-art" aria-hidden="true"></div>
        <div class="kia-finale-copy"><small>✦　STAGE CLEAR　✦</small><h3></h3><div class="kia-totals"><strong></strong><span></span></div>
          <div class="kia-finale-buttons"><button type="button" class="kia-again">もう一度あそぶ</button><button type="button" class="kia-back">もどる</button></div>
        </div>
      </section>`;
    document.body.append(dialog);
    const $ = sel => dialog.querySelector(sel);
    const board = $('.kia-board'), scene = $('.kia-scene'), overlay = $('.kia-overlay'), start = $('.kia-start');
    const replay = $('.kia-replay'), result = $('.kia-result'), actors = $('.kia-actors');
    const effect = $('.kia-effect'), badge = $('.kia-stage-badge'), celebration = $('.kia-celebration');
    const again = $('.kia-again'), [victory, award, pieces] = themes[mode];
    const player = new Audio();
    player.preload = 'auto';
    player.playsInline = true;
    let index = 0, score = 0, run = 0, bestRun = 0, choices = [], selected = -1, inputToken = 0, timer, badgeTimer, audio, chime;
    let phase = 'ready', ignoreRaceClick = false, heard = false;
    replay.disabled = true;
    const stagedChoices = () => {
      if (treasure) return chestOrder[Math.floor(index / targets.length)];
      const distractors = index < targets.length ? targets : index < targets.length * 2 ? targets : [...targets, ...(challenge[mode] || [])];
      return shuffle([rounds[index], ...shuffle([...new Set(distractors)].filter(x => x !== rounds[index])).slice(0, 3)]);
    };
    const character = {race:'🏎️',claw:'🪝',space:'🚀',trail:'🐼'};
    function paintActor(i = -1, preview = false) {
      actors.textContent = character[mode] || '';
      const bounds = scene.getBoundingClientRect(), tile = board.children[i]?.getBoundingClientRect();
      const fromX = bounds.width * (mode === 'space' ? .17 : .5);
      const fromY = bounds.height * (mode === 'race' ? .28 : .22);
      const toX = tile ? tile.left - bounds.left + tile.width / 2 : fromX;
      const toY = tile ? tile.top - bounds.top + tile.height * .33 : fromY;
      [['from-x',preview ? toX : fromX],['from-y',fromY],['to-x',toX],['to-y',toY]].forEach(([key,v]) => scene.style.setProperty('--kia-'+key, v+'px'));
      scene.style.setProperty('--kia-shot-length', Math.hypot(toX-fromX,toY-fromY)+'px');
      scene.style.setProperty('--kia-shot-angle', Math.atan2(toY-fromY,toX-fromX)+'rad');
    }
    function fanfare() {
      if (!audio || audio.state !== 'running') return;
      const at = audio.currentTime;
      chime = audio.createGain();
      chime.connect(audio.destination);
      [523.25,659.25,783.99,1046.5,1318.51].forEach((freq, i) => {
        const note = audio.createOscillator(), volume = audio.createGain(), t = at+i*.109;
        note.type = 'triangle';
        note.frequency.value = freq;
        volume.gain.setValueAtTime(.0001,t);
        volume.gain.exponentialRampToValueAtTime(.095,t+.018);
        volume.gain.exponentialRampToValueAtTime(.0001,t+(i<4?.23:.55));
        note.connect(volume).connect(chime);
        note.start(t); note.stop(t+(i<4?.24:.56));
      });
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
      $('.kia-stage').textContent = 'ステージ ' + (scene.dataset.stage || '1') + '/3';
      $('.kia-score').textContent = '★ ' + score + (run > 1 ? ' · ' + run + ' COMBO' : '');
      const percent = index / rounds.length * 100;
      $('.kia-meter i').style.width = percent + '%';
      scene.style.setProperty('--kia-distance', percent * 1.5 + 'px');
    }
    function render() {
      phase = 'play';
      scene.dataset.reply = '';
      delete scene.dataset.stage;
      effect.replaceChildren();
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
        if (treasure) {
          tile.innerHTML = '<span class="kia-chest" aria-hidden="true"><i></i><em></em></span><b>' + letter + '</b>';
          if (collected.has(letter)) paintChest(tile, collected.get(letter), false);
        } else {
          tile.innerHTML = `<span aria-hidden="true">${mode === 'claw' ? pieces[i % pieces.length] : piece}</span><b>${letter}</b>`;
        }
        tile.addEventListener('click', () => { if (!ignoreRaceClick) pick(i); });
        return tile;
      }));
      const stage = 1 + Math.floor(index / targets.length);
      scene.dataset.stage = stage;
      if (treasure) paintInventory();
      if (index && index % targets.length === 0 && !treasure) {
        badge.textContent = stage === 3 ? '★ ファイナルステージ！' : '★ ステージ 2 スタート！';
        badge.hidden = false;
        clearTimeout(badgeTimer);
        badgeTimer = setTimeout(() => {badge.hidden = true;}, 900);
      }
      paintHud();
      paintActor();
      sound();
    }
    function paintChest(tile, prize, animate) {
      tile.disabled = true;
      tile.classList.add('is-open');
      if (animate) tile.classList.add('is-opening');
      tile.querySelector('.kia-chest em').textContent = prize;
    }
    function paintInventory() {
      const n = Math.min(2, Math.floor((index - (phase === 'feedback' ? 1 : 0)) / targets.length));
      const [room] = treasureRooms[n];
      $('.kia-inventory b').textContent = room + '　' + collected.size + '/4';
      $('.kia-pockets').replaceChildren(...Array.from({length:4},(_,j)=>{
        const pocket = document.createElement('i');
        pocket.textContent = [...collected.values()][j] || '✦';
        pocket.classList.toggle('has-prize', j < collected.size);
        return pocket;
      }));
    }
    function pick(i) {
      if (phase !== 'play' || !choices[i] || (treasure && collected.has(choices[i]))) return;
      if (!heard) { result.textContent = '🔊 先に音を聞いてね'; return; }
      scene.dataset.reply = '';
      board.querySelector('.is-miss')?.classList.remove('is-miss');
      selected = i;
      [...board.children].forEach((tile, j) => tile.classList.toggle('is-selected', j === i));
      check();
    }
    function check() {
      if (phase !== 'play' || selected < 0) return;
      const tile = board.children[selected];
      if (choices[selected] !== rounds[index]) {
        run = 0;
        scene.dataset.reply = 'retry';
        tile.classList.remove('is-selected');
        tile.classList.add('is-miss');
        selected = -1;
        paintHud();
        result.textContent = 'おしい！ もう一度、音を聞いてみよう';
        sound();
        return;
      }
      phase = 'feedback';
      paintActor(selected);
      scene.dataset.reply = 'hit';
      const item = tile.firstElementChild.textContent;
      const spark = mode === 'claw' ? item : {boxes:'🎊',moles:'💫',race:'⚡',space:'✷',trail:'✨'}[mode];
      effect.innerHTML = '<i></i><strong>' + spark + '</strong>';
      if (treasure) {
        const [, ...roomPrizes] = treasureRooms[Math.floor(index / targets.length)];
        const prize = roomPrizes[selected];
        collected.set(choices[selected], prize);
        totalTreasure++;
        paintChest(tile, prize, true);
      }
      if (mode === 'moles') tile.firstElementChild.textContent = '💫';
      const gain = 10 + Math.min(5, run);
      run++;
      bestRun = Math.max(bestRun, run);
      score += gain;
      index++;
      paintHud();
      if (treasure) paintInventory();
      const roomClear = treasure && collected.size === targets.length;
      result.textContent = roomClear ? '🎉 4つそろった！' : (treasure ? 'たからものゲット！' : (run > 1 ? run + ' コンボ！' : 'せいかい！')) + '　＋' + gain;
      timer = setTimeout(() => {
        if (index === rounds.length) return finish();
        if (roomClear) {
          collected.clear();
          result.textContent = '🔔 あたらしい部屋へ！';
        } else if (treasure) {
          result.textContent = '🔔 次の音を聞いて開けよう！';
        }
        render();
      }, reduced.matches ? (roomClear ? 500 : 210) : (treasure ? (roomClear ? 1040 : 620) : mode === 'claw' ? 660 : mode === 'space' ? 540 : 420));
    }
    function finish() {
      phase = 'done';
      ++inputToken;
      player.pause();
      replay.disabled = true;
      clearTimeout(badgeTimer);
      badge.hidden = true;
      $('.kia-finale-art').textContent = award;
      $('.kia-finale-copy h3').textContent = victory;
      $('.kia-totals strong').textContent = score + ' 点';
      $('.kia-totals span').textContent = treasure ? 'たからもの ' + totalTreasure + '/12' : '最大 ' + bestRun + ' コンボ';
      const confetti = $('.kia-confetti');
      confetti.replaceChildren(...Array.from({length:38}, (_,i) => {
        const bit = document.createElement('i');
        bit.style.cssText = '--x:' + (i*29%101) + '%;--drift:' + (i*19%126-63) + 'px;--delay:' + (i*113%480) + 'ms;--burst:' + (1400+i*57%1000) + 'ms;--paper:' + ['#ffda66','#fb70aa','#7be8ff','#b3ff92','#fff6c7'][i%5];
        return bit;
      }));
      celebration.hidden = false;
      dialog.dataset.state = 'done';
      fanfare();
      again.focus({preventScroll:true});
    }
    function begin() {
      if (phase !== 'ready' && phase !== 'done') return;
      chime?.disconnect();
      chime = undefined;
      if (!audio) {
        const AudioEngine = window.AudioContext || window.webkitAudioContext;
        if (AudioEngine) { try { audio = new AudioEngine(); } catch (_) {} }
      }
      if (audio?.state === 'suspended') audio.resume().catch(() => {});
      index = score = run = bestRun = 0;
      deal();
      delete dialog.dataset.state;
      celebration.hidden = true;
      overlay.hidden = true;
      replay.disabled = false;
      result.textContent = instruction;
      render();
      replay.focus({preventScroll:true});
    }
    function close() {
      phase = 'closed';
      ++inputToken;
      clearTimeout(timer);
      clearTimeout(badgeTimer);
      player.pause();
      audio?.close().catch(() => {});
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
        paintActor(selected, true);
        board.children[selected]?.focus({preventScroll:true});
      });
    }
    replay.onclick = () => {if (phase === 'play') sound();};
    again.onclick = begin;
    window.KPGameViewport.bind(again);
    $('.kia-back').onclick = close;
    window.KPGameViewport.bind($('.kia-back'));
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
