/* The six initials lessons share one listen/score lifecycle, not six copies of it. */
(() => {
  'use strict';
  const games = [
    ['kidsInitialsLesson',     'b p m f',     'boxes', '📦', 'おとの宝さがし', '音を聞いて宝箱を開けよう！ 4つ集めると次の部屋へ。', '🎁'],
    ['kidsInitialsDTNLLesson', 'd t n l',     'moles', '🐹', 'モグラたたき', '聞こえた音のモグラをタップ！', '🐹'],
    ['kidsInitialsGKHLesson',  'g k h',       'race',  '🏎️', 'ピンイン・レース', '車を音のレーンへ。スワイプでも動かせるよ。', '🚦'],
    ['kidsInitialsJQXLesson',  'j q x',       'claw',  '🧸', 'ぬいぐるみキャッチ', '聞こえた音のぬいぐるみをタップ！', '🧸'],
    ['kidsInitialsZHRLesson',  'zh ch sh r',  'space', '🚀', 'スター・パトロール', '聞こえた音の隕石をタップ！', '☄️'],
    ['kidsInitialsZCSLesson',  'z c s',       'trail', '🌲', '森のたからもの', '音を聞いて丸太を選ぼう。9歩進んで宝箱を開けよう！', '🪵']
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
  const moleArt = `
    <span class="kia-mole-hole" aria-hidden="true"></span>
    <span class="kia-mole-window" aria-hidden="true">
      <svg class="kia-mole" viewBox="0 0 84 72" focusable="false">
        <path d="M17 42C9 41 4 33 8 26c3-6 10-8 16-5l3 12M65 42c8-1 12-9 8-16-3-6-10-8-16-5l-3 12" fill="#a47457" stroke="#56392d" stroke-width="3"/>
        <path d="M15 33c-3-4 0-7 4-6m45 6c3-4 0-7-4-6" fill="none" stroke="#e4a190" stroke-width="4" stroke-linecap="round"/>
        <path d="M8 71c2-10 9-18 14-22-4-7-3-13 0-21C26 18 33 13 42 13s16 5 20 15c3 8 4 14 0 21 5 4 12 12 14 22z" fill="#987058" stroke="#56392d" stroke-width="3"/>
        <path d="M34 15c-1-4-3-7-6-8m14 6c0-5 1-9 5-11" fill="none" stroke="#56392d" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M25 72c0-12 7-20 17-20s17 8 17 20" fill="#bd8d6d"/>
        <path d="M24 51c-2-7 5-12 12-13 4-1 8-1 12 0 7 1 14 6 12 13-2 7-9 10-18 10-9 0-16-3-18-10z" fill="#e7b58f"/>
        <g class="kia-mole-eyes" fill="#31241e"><circle cx="32" cy="32" r="3.4"/><circle cx="52" cy="32" r="3.4"/></g>
        <g class="kia-mole-eyes" fill="#f8e6cc"><circle cx="33" cy="31" r="1"/><circle cx="53" cy="31" r="1"/></g>
        <path d="M35 42c0-3 3-4 7-4s7 1 7 4c0 3-4 6-7 6s-7-3-7-6" fill="#624239"/>
        <path d="M38 52q4 4 8 0M25 44l-5-1m5 5-5 2m39-6 5-1m-5 5 5 2" fill="none" stroke="#714e3d" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
    </span>
    <span class="kia-mole-lip" aria-hidden="true"></span>`;
  const clawToys = ['🧸','🐰','🐼','🐱','🐶','🐥','🐨','🦊','🐧'];
  const clawRig = `<svg class="kia-claw-rig" viewBox="0 0 64 58" focusable="false">
      <path d="M31 0v17" stroke="#51365f" stroke-width="5"/>
      <rect x="23" y="12" width="18" height="14" rx="5" fill="#ffda83" stroke="#7b4a63" stroke-width="3"/>
      <path class="kia-claw-jaw-left" d="M28 24 15 33l-2 10 7 7" fill="none" stroke="#d38374" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="kia-claw-jaw-right" d="M36 24 49 33l2 10-7 7" fill="none" stroke="#d38374" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M25 18h14" stroke="#fff5b6" stroke-width="3" stroke-linecap="round"/>
      <circle cx="32" cy="26" r="4" fill="#fff2b7" stroke="#80506d" stroke-width="2"/>
    </svg>`;
  const raceArt = `
    <i class="kia-race-dust"></i><i class="kia-race-flame"></i>
    <svg class="kia-race-car" viewBox="0 0 76 106" focusable="false" aria-hidden="true">
      <defs>
        <linearGradient id="kia-race-body-metal" x1="0" x2="1" y1="0" y2=".9" gradientUnits="objectBoundingBox">
          <stop stop-color="#baf6ff"/><stop offset=".34" stop-color="#42d3dd"/><stop offset=".7" stop-color="#008ba7"/><stop offset="1" stop-color="#115572"/>
        </linearGradient>
        <linearGradient id="kia-race-canopy" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
          <stop stop-color="#122036"/><stop offset=".58" stop-color="#263f6a"/><stop offset="1" stop-color="#557cab"/>
        </linearGradient>
      </defs>
      <g fill="#0c1623" stroke="#6d8393" stroke-width="1.7">
        <rect x="4" y="23" width="15" height="24" rx="5"/><rect x="57" y="23" width="15" height="24" rx="5"/>
        <rect x="2" y="68" width="18" height="25" rx="6"/><rect x="56" y="68" width="18" height="25" rx="6"/>
      </g>
      <path d="M9 27v16m5-16v15m48-15v16m5-16v15M7 73v14m6-14v14m50-14v14m6-14v14" stroke="#ceeff5" stroke-opacity=".25" stroke-width="1.4"/>
      <path d="M7 16 28 13l10 4 10-4 21 3 3 9-16 3-18-6-18 6-16-3z" fill="#102338" stroke="#b7f9fa" stroke-width="2.2"/>
      <path d="M8 20 28 17l10 4 10-4 20 3" fill="none" stroke="#77e5ee" stroke-width="2.4"/>
      <path d="M36 8h4l6 16 2 22 10 10 1 23-8 17H25l-8-17 1-23 10-10 2-22z" fill="url(#kia-race-body-metal)" stroke="#072939" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M36 11h4l4 13 2 20-8 5-8-5 2-20z" fill="#e5fbff"/>
      <path d="M38 13v28m-16 20 8-8m24 8-8-8" stroke="#ffbc53" stroke-width="3" stroke-linecap="round"/>
      <path d="m30 48 8-6 8 6 3 11-5 15H32l-5-15z" fill="url(#kia-race-canopy)" stroke="#0c3856" stroke-width="2.2"/>
      <path d="m31 51 7-5 6 5-1 7-10 2z" fill="#a4ecff" fill-opacity=".78"/>
      <path d="m21 64 6 8 1 14H20l-2-11zm34 0-6 8-1 14h8l2-11z" fill="#103748" stroke="#6de8ed" stroke-width="1.4"/>
      <path d="M26 89 32 76h12l6 13" fill="none" stroke="#bff8ff" stroke-opacity=".9" stroke-width="1.8"/>
      <path d="M10 87h56l-3 12-9 4H22l-9-4z" fill="#152a3a" stroke="#91d7e8" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M16 91h44" stroke="#d6f4ff" stroke-width="2" stroke-linecap="round"/>
      <path d="M17 96h12m18 0h12" stroke="#ff855f" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M34 97h8" stroke="#ffd46e" stroke-width="2.3" stroke-linecap="round"/>
    </svg>`;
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
    const treasure = mode === 'boxes', claw = mode === 'claw', forest = mode === 'trail';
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
        ${claw ? '<div class="kia-claw-rack"><b></b><div class="kia-claw-slots"></div></div>' : ''}
        ${forest ? '<div class="kia-forest-map"><div><b>宝箱への道</b><strong></strong></div><ol aria-hidden="true"><li>🐾</li><li>🌿</li><li>🌉</li><li class="kia-forest-chest">🎁</li></ol><i aria-hidden="true"></i></div>' : ''}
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
    if (mode === 'race') actors.innerHTML = raceArt;
    if (claw) actors.innerHTML = clawRig;
    let clawStock = [];
    function paintClawRack(last = false) {
      $('.kia-claw-rack>b').textContent = 'コレクション　' + clawStock.length + '/' + rounds.length;
      $('.kia-claw-slots').replaceChildren(...rounds.map((_, i) => {
        const slot = document.createElement('span');
        slot.textContent = clawStock[i] || '·';
        if (clawStock[i]) slot.classList.add('has-toy');
        if (last && i === clawStock.length - 1) slot.classList.add('new-toy');
        return slot;
      }));
    }
    const player = new Audio();
    player.preload = 'auto';
    player.playsInline = true;
    let index = 0, score = 0, run = 0, bestRun = 0, choices = [], selected = -1, inputToken = 0, timer, badgeTimer, audio, chime;
    const gameAudio = window.KPArcadeAudio?.create(dialog,{theme:['race','moles','space'].includes(mode)?'swing':'winter',context:()=>audio});
    if(gameAudio)dialog.querySelector('footer').append(gameAudio.button);
    player.addEventListener('ended',()=>gameAudio?.listen(false));
    player.addEventListener('error',()=>gameAudio?.listen(false));
    const gameCue={boxes:'chest',moles:'mallet',claw:'claw',trail:'step'}[mode];
    let phase = 'ready', ignoreRaceClick = false, heard = false, raceLane = .5, racePreview = null, forestLane = .5;
    replay.disabled = true;
    const stagedChoices = () => {
      if (treasure) return chestOrder[Math.floor(index / targets.length)];
      const distractors = index < targets.length ? targets : index < targets.length * 2 ? targets : [...targets, ...(challenge[mode] || [])];
      return shuffle([rounds[index], ...shuffle([...new Set(distractors)].filter(x => x !== rounds[index])).slice(0, 3)]);
    };
    const character = {space:'🚀',trail:'🐼'};
    function paintActor(i = -1, preview = false) {
      if (mode !== 'race' && !claw) actors.textContent = character[mode] || '';
      const bounds = scene.getBoundingClientRect(), tile = board.children[i]?.getBoundingClientRect();
      if (mode === 'race') {
        const lane = tile && bounds.width ? (.07 + .86 * (tile.left - bounds.left + tile.width / 2) / bounds.width) : raceLane;
        const from = racePreview ?? raceLane;
        const y = bounds.height * .55;
        const turn = Math.sign(lane - from);
        const props = {'from-x': (preview ? lane : from) * bounds.width + 'px','from-y': y+'px',
          'to-x':lane * bounds.width+'px','to-y':y+'px','race-turn':(turn*26)+'deg',
          'slip-x':(-turn*32)+'px','lane-dx':(lane - from) * bounds.width+'px',
          'boost-dx':(.77*lane+.115-from)*bounds.width+'px','boost-dy':(-.19*bounds.height)+'px'};
        Object.entries(props).forEach(([key,value])=>scene.style.setProperty('--kia-'+key,value));
        racePreview = preview ? lane : null;
        if (!preview && tile) raceLane = lane;
        return;
      }
      const fromX = bounds.width * (mode === 'space' ? .17 : forest ? forestLane : .5);
      const fromY = claw ? Math.max(62,bounds.height * .29) : bounds.height * (forest ? .49 : .22);
      const toX = tile ? tile.left - bounds.left + tile.width / 2 : fromX;
      const toY = tile ? tile.top - bounds.top + tile.height * .33 : fromY;
      if (forest && tile && bounds.width) {
        forestLane = toX / bounds.width;
      }
      if (claw && tile) {
        const slot = $('.kia-claw-slots').children[clawStock.length]?.getBoundingClientRect();
        if (slot) {
          scene.style.setProperty('--kia-rack-x', (slot.left - bounds.left + slot.width/2) + 'px');
          scene.style.setProperty('--kia-rack-y', (slot.top - bounds.top + slot.height/2) + 'px');
        }
      }
      [['from-x',preview ? toX : fromX],['from-y',fromY],['to-x',toX],['to-y',toY]].forEach(([key,v]) => scene.style.setProperty('--kia-'+key, v+'px'));
      scene.style.setProperty('--kia-shot-length', Math.hypot(toX-fromX,toY-fromY)+'px');
      scene.style.setProperty('--kia-shot-angle', Math.atan2(toY-fromY,toX-fromX)+'rad');
    }
    function spaceShot() {
      const muted = () => {
        try { return localStorage.getItem('kp-lab-muted') === '1'; }
        catch (_) { return false; }
      };
      if (!audio || muted()) return;
      const token = inputToken, deadline = performance.now() + (reduced.matches ? 55 : 320);
      const playShot = () => {
        if (phase !== 'feedback' || token !== inputToken || performance.now() > deadline ||
            document.hidden || muted() || audio.state !== 'running' || (!player.paused && !player.ended)) return;
        try {
          const t = audio.currentTime + .005;
          const shot = audio.createOscillator(), gain = audio.createGain();
          shot.type = 'triangle';
          shot.frequency.setValueAtTime(1220, t);
          shot.frequency.exponentialRampToValueAtTime(245, t + .095);
          gain.gain.setValueAtTime(.0001, t);
          gain.gain.exponentialRampToValueAtTime(.14, t + .013);
          gain.gain.exponentialRampToValueAtTime(.0001, t + .12);
          shot.connect(gain); gain.connect(audio.destination);
          shot.onended = () => { shot.disconnect(); gain.disconnect(); };
          shot.start(t); shot.stop(t + .125);
        } catch (_) {}
      };
      // Never put the effect on top of the teaching audio, or carry it into another round.
      const whenReady = () => {
        if (phase !== 'feedback' || token !== inputToken || performance.now() > deadline) return;
        if (player.paused || player.ended) playShot();
        else player.addEventListener('ended', playShot, {once:true});
      };
      if (audio.state === 'running') whenReady();
      else if (audio.state !== 'closed') audio.resume().then(whenReady).catch(() => {});
    }
    function raceEngine() {
      const muted = () => {
        try { return localStorage.getItem('kp-lab-muted') === '1'; }
        catch (_) { return false; }
      };
      if (!audio || muted()) return;
      const token = inputToken, deadline = performance.now() + (reduced.matches ? 30 : 260);
      const current = () => phase === 'feedback' && token === inputToken && performance.now() <= deadline &&
        !document.hidden && !muted() && audio.state === 'running';
      const playEngine = () => {
        if (!current() || (!player.paused && !player.ended)) return;
        try {
          const t = audio.currentTime + .005;
          const mix = audio.createGain();
          mix.gain.setValueAtTime(.0001,t);
          mix.gain.exponentialRampToValueAtTime(.22,t+.035);
          mix.gain.exponentialRampToValueAtTime(.0001,t+.158);
          mix.connect(audio.destination);
          [['triangle',94,176,118,.86],['sine',188,354,237,.32]].forEach(([wave,low,peak,tail,level],i)=>{
            const motor = audio.createOscillator(), gain = audio.createGain();
            motor.type = wave;
            gain.gain.value = level;
            motor.frequency.setValueAtTime(low,t);
            motor.frequency.exponentialRampToValueAtTime(peak,t+.073);
            motor.frequency.exponentialRampToValueAtTime(tail,t+.156);
            motor.connect(gain); gain.connect(mix);
            motor.onended = () => { motor.disconnect(); gain.disconnect(); if (i === 1) mix.disconnect(); };
            motor.start(t); motor.stop(t+.163);
          });
        } catch (_) {}
      };
      const whenReady = () => {
        if (!current()) return;
        if (player.paused || player.ended) playEngine();
        else player.addEventListener('ended',playEngine,{once:true});
      };
      if (audio.state === 'running') whenReady();
      else if (audio.state !== 'closed') audio.resume().then(whenReady).catch(() => {});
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
      gameAudio?.listen(true);
      const src = './assets/audio/recorded/initial/' + target + '.wav';
      if (!player.src.endsWith('/' + target + '.wav')) player.src = src;
      else player.currentTime = 0;
      player.play().then(() => {
        if (token === inputToken && phase === 'play') heard = true;
      }).catch(() => {
        if (token === inputToken)gameAudio?.listen(false);
        if (token === inputToken && phase === 'play' && !heard) result.textContent = '🔊 もう一度聞くボタンで音を再生してね';
      });
    }
    function paintForest() {
      const map = $('.kia-forest-map');
      map.querySelector('strong').textContent = index + ' / ' + rounds.length + ' 歩';
      map.style.setProperty('--kia-map-progress', (index / rounds.length * 100) + '%');
      map.querySelectorAll('li').forEach((node,i)=>node.classList.toggle('is-visited',index >= i * targets.length));
      if (index === rounds.length) {
        map.classList.add('is-unlocked');
        map.querySelector('.kia-forest-chest').textContent = '💎';
      }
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
        } else if (mode === 'moles') {
          tile.innerHTML = moleArt + '<b>' + letter + '</b>';
        } else {
          tile.innerHTML = `<span aria-hidden="true">${claw ? clawToys[(index * 3 + i) % clawToys.length] : piece}</span><b>${letter}</b>`;
        }
        tile.addEventListener('click', () => { if (!ignoreRaceClick) pick(i); });
        return tile;
      }));
      const stage = 1 + Math.floor(index / targets.length);
      scene.dataset.stage = stage;
      if (mode === 'race') {
        delete scene.dataset.raceEnter;
        if (index % targets.length === 0) {
          raceLane = .5;
          void actors.offsetWidth; // Restart the entrance only on a new stage.
          scene.dataset.raceEnter = 'yes';
        }
      }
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
      if(gameCue)gameAudio?.effect(gameCue);
      const previousLane = raceLane;
      paintActor(selected);
      if (mode === 'race') {
        delete scene.dataset.raceEnter;
        if (Math.abs(raceLane - previousLane) > .015) raceEngine();
      }
      scene.dataset.reply = 'hit';
      const item = tile.firstElementChild.textContent;
      const spark = {boxes:'🎊',race:'⚡',space:'✷',trail:'✨'}[mode];
      const gain = 10 + Math.min(5, run);
      if (forest) {
        effect.innerHTML = '<div class="kia-trail-step"><i>✦</i><strong>＋1 歩</strong></div>';
      } else if (mode === 'race') {
        effect.innerHTML = '<div class="kia-race-gate"><i></i><strong>BOOST!</strong></div>';
      } else if (mode === 'space') {
        spaceShot();
        const shards = Array.from({length:8}, (_, i) => `<i style="--turn:${i * 45}deg;--reach:${32 + (i * 13) % 29}px"></i>`).join('');
        effect.innerHTML = `<div class="kia-plasma-path"><i></i><b></b></div><div class="kia-space-impact"><i class="kia-impact-ring"></i><i class="kia-impact-flare"></i><div class="kia-impact-shards">${shards}</div><strong>+${gain}</strong></div>`;
      } else if (claw) {
        effect.innerHTML = `<span class="kia-claw-loot">${item}</span><strong class="kia-claw-score">+${gain}</strong><i class="kia-claw-glint">✦　✦　✦</i>`;
      } else if (mode === 'moles') {
        tile.insertAdjacentHTML('beforeend', `<span class="kia-mole-hit" aria-hidden="true"><i class="kia-mole-hammer"></i><i class="kia-mole-burst"></i><i class="kia-mole-stars">★　✦　★</i><strong>+${gain}</strong></span>`);
      } else {
        effect.innerHTML = '<i></i><strong>' + spark + '</strong>';
      }
      if (treasure) {
        const [, ...roomPrizes] = treasureRooms[Math.floor(index / targets.length)];
        const prize = roomPrizes[selected];
        collected.set(choices[selected], prize);
        totalTreasure++;
        paintChest(tile, prize, true);
      }
      run++;
      bestRun = Math.max(bestRun, run);
      score += gain;
      index++;
      paintHud();
      if (treasure) paintInventory();
      if (forest) paintForest();
      const roomClear = treasure && collected.size === targets.length;
      result.textContent = forest ? (index === rounds.length ? '🎉 宝箱がひらいた！' : index % targets.length === 0 ? '🚩 一本道クリア！ 宝箱に近づいたよ' : '🐾 宝箱へ 1 歩すすんだ！') : roomClear ? '🎉 4つそろった！' : (treasure ? 'たからものゲット！' : (run > 1 ? run + ' コンボ！' : 'せいかい！')) + '　＋' + gain;
      timer = setTimeout(() => {
        if (claw) {
          clawStock.push(item);
          paintClawRack(true);
        }
        if (index === rounds.length) return finish();
        if (roomClear) {
          collected.clear();
          result.textContent = '🔔 あたらしい部屋へ！';
        } else if (treasure) {
          result.textContent = '🔔 次の音を聞いて開けよう！';
        }
        render();
      }, reduced.matches ? (roomClear ? 500 : 210) : (treasure ? (roomClear ? 1040 : 620) : mode === 'race' ? 690 : mode === 'moles' ? 690 : mode === 'claw' ? 1290 : mode === 'space' ? 840 : forest ? (index === rounds.length ? 1060 : 630) : 420));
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
      $('.kia-totals span').textContent = treasure ? 'たからもの ' + totalTreasure + '/12' : claw ? 'コレクション ' + clawStock.length + '/' + rounds.length : forest ? '宝箱に到着！ ' + index + '/' + rounds.length + ' 歩' : '最大 ' + bestRun + ' コンボ';
      const confetti = $('.kia-confetti');
      confetti.replaceChildren(...Array.from({length:38}, (_,i) => {
        const bit = document.createElement('i');
        bit.style.cssText = '--x:' + (i*29%101) + '%;--drift:' + (i*19%126-63) + 'px;--delay:' + (i*113%480) + 'ms;--burst:' + (1400+i*57%1000) + 'ms;--paper:' + ['#ffda66','#fb70aa','#7be8ff','#b3ff92','#fff6c7'][i%5];
        return bit;
      }));
      celebration.hidden = false;
      dialog.dataset.state = 'done';
      if(gameAudio)gameAudio.finish(fanfare);else fanfare();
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
      gameAudio?.start();
      index = score = run = bestRun = 0;
      raceLane = .5;
      racePreview = null;
      forestLane = .5;
      deal();
      if (claw) {
        clawStock = [];
        paintClawRack();
      }
      if (forest) {
        const map = $('.kia-forest-map');
        map.classList.remove('is-unlocked');
        map.querySelector('.kia-forest-chest').textContent = '🎁';
        paintForest();
      }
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
      gameAudio?.close();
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
    if (claw) paintClawRack();
    if (forest) paintForest();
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
