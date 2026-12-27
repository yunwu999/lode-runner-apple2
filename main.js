/*
 * LODE RUNNER · APPLE II TRIBUTE — 界面、输入、进度与主循环
 */
(function () {
  'use strict';

  const packs = window.LODE_PACKS || [];
  const E = window.LodeEngine;
  const R = window.LodeRender;
  const sound = new window.LodeAudio.Sound();

  const $ = (id) => document.getElementById(id);
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const pad3 = (n) => String(n).padStart(3, '0');
  const formatScore = (n) => String(Math.max(0, Math.floor(n || 0))).padStart(7, '0').slice(-7);
  const pad2 = (n) => String(n).padStart(2, '0');
  const STORAGE_KEY = 'lode_runner_apple2_v1';
  const DIFF_CN = ['', '入门', '普通', '进阶', '困难', '专家'];

  function getPack(id) {
    return packs.find((p) => p.id === id) || packs[0];
  }

  /* ------------------------------------------------------------------ */
  /* 存档                                                                 */
  /* ------------------------------------------------------------------ */

  function defaultProgress() {
    return { completed: [], best: {}, lastLevel: 0, carryScore: 0, carryLives: 5, bestRun: 0 };
  }

  function loadSave() {
    let raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    } catch (e) {
      raw = null;
    }
    const out = { sound: true, speed: 2, lastPack: 'classic', progress: {} };
    if (raw && typeof raw === 'object') {
      out.sound = raw.sound !== false;
      if (Number.isInteger(raw.speed)) out.speed = clamp(raw.speed, 0, E.SPEED_MODES.length - 1);
      if (packs.some((p) => p.id === raw.lastPack)) out.lastPack = raw.lastPack;
      if (raw.progress && typeof raw.progress === 'object') {
        for (const p of packs) {
          const src = raw.progress[p.id];
          if (!src || typeof src !== 'object') continue;
          const pr = defaultProgress();
          if (Array.isArray(src.completed)) {
            pr.completed = [...new Set(src.completed.filter((i) => Number.isInteger(i) && i >= 0 && i < p.count))];
          }
          if (src.best && typeof src.best === 'object') {
            for (const k of Object.keys(src.best)) {
              const i = Number(k);
              const v = Number(src.best[k]);
              if (Number.isInteger(i) && i >= 0 && i < p.count && isFinite(v) && v > 0) pr.best[i] = v;
            }
          }
          pr.lastLevel = Number.isInteger(src.lastLevel) ? clamp(src.lastLevel, 0, p.count - 1) : 0;
          pr.carryScore = Math.max(0, Number(src.carryScore) || 0);
          pr.carryLives = clamp(Number(src.carryLives) || 5, 1, 99);
          pr.bestRun = Math.max(0, Number(src.bestRun) || 0);
          out.progress[p.id] = pr;
        }
      }
    }
    return out;
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (e) {
      /* 隐私模式下忽略 */
    }
  }

  let save = loadSave();

  function getProgress(id) {
    if (!save.progress[id]) save.progress[id] = defaultProgress();
    return save.progress[id];
  }

  /* ------------------------------------------------------------------ */
  /* 运行状态                                                             */
  /* ------------------------------------------------------------------ */

  let pack = getPack(save.lastPack);
  let packId = pack.id;
  let levelIndex = 0;
  let levelStartScore = 0;
  let levelStartLives = 5;

  let game = null;
  let attractGame = null;
  let renderer = null;
  let levelPreviewCtx = null;

  let appScreen = 'title';
  let levelSelectReturn = 'title';
  let helpReturn = 'title';
  let levelSelectPack = packId;
  let selectedLevel = 0;

  let banner = null;
  let hintTimer = 0;
  let hintShown = false;
  let accumulator = 0;
  let lastFrame = performance.now();
  let uiTime = 0;

  let touchCapable = false;
  const keyDirs = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
  };
  let keyDirStack = [];
  let touchDirStack = [];

  /* ------------------------------------------------------------------ */
  /* 秘籍模式（2.2）：只在内存里保存，不写存档；刷新页面或回到标题即恢复平常   */
  /* ------------------------------------------------------------------ */

  const CHEAT_ABILITY_ORDER = ['ghost', 'bounce', 'noclip', 'bigdig', 'freeze', 'immortal'];
  // 秘籍序列只认方向键与 B / A 这四个键码（不干扰 WASD 移动）
  const CHEAT_KEYMAP = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
    KeyB: 'b',
    KeyA: 'a',
  };
  let cheatState = Object.assign({}, E.CHEAT_DEFAULT);
  let cheatSeqBuf = [];

  /* ------------------------------------------------------------------ */
  /* 初始化                                                               */
  /* ------------------------------------------------------------------ */

  function init() {
    R.initSprites();
    renderer = new R.Renderer($('game'));
    attractGame = new E.Game(packs[0].levels[0], { levelNumber: 1, levelName: 'CLASSIC' });
    attractGame.state = 'playing';

    levelPreviewCtx = $('preview').getContext('2d');
    levelPreviewCtx.imageSmoothingEnabled = false;

    sound.muted = !save.sound;
    refreshSoundUI();
    refreshSpeedUI();
    refreshCheatUI();

    buildPackCards();
    refreshTitle();
    bindUI();
    bindInput();

    touchCapable = detectTouch();
    setScreen('title');
    showOverlay('title');
    persist();
    requestAnimationFrame(frame);
  }

  function detectTouch() {
    try {
      if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
    } catch (e) { /* ignore */ }
    return navigator.maxTouchPoints > 0 && window.innerWidth <= 900;
  }

  /* ------------------------------------------------------------------ */
  /* 标题页                                                               */
  /* ------------------------------------------------------------------ */

  function diffDots(n) {
    let out = '';
    for (let i = 1; i <= 5; i++) out += i <= n ? '●' : '<span class="off">●</span>';
    return out;
  }

  function buildPackCards() {
    const grid = $('packGrid');
    grid.innerHTML = '';
    packs.forEach((p, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pack-card';
      b.dataset.pack = p.id;
      b.setAttribute('role', 'radio');
      b.innerHTML =
        `<span class="pack-no">${pad2(idx + 1)}</span>` +
        `<span class="pack-done hidden"></span>` +
        `<span class="pack-en">${p.name}</span>` +
        `<span class="pack-zh">${p.zh}</span>` +
        `<span class="pack-meta">` +
        `<span class="pack-count">${p.count}<small>关</small></span>` +
        `<span class="pack-diff" aria-label="难度 ${p.difficulty} / 5">${diffDots(p.difficulty)}</span>` +
        `</span>`;
      b.addEventListener('click', () => selectPack(p.id));
      grid.appendChild(b);
    });
  }

  function refreshTitle() {
    pack = getPack(packId);
    const pr = getProgress(pack.id);

    document.querySelectorAll('.pack-card').forEach((card) => {
      const id = card.dataset.pack;
      const p = getPack(id);
      const prog = getProgress(id);
      const selected = id === pack.id;
      card.classList.toggle('selected', selected);
      card.setAttribute('aria-checked', selected ? 'true' : 'false');
      const dot = card.querySelector('.pack-done');
      if (dot) dot.classList.toggle('hidden', prog.completed.length < p.count);
    });

    $('packDesc').innerHTML =
      `${pack.desc} <b>${pack.source}</b> · 难度：${DIFF_CN[pack.difficulty]} · 已通关 ${pr.completed.length}/${pack.count}` +
      (pr.bestRun ? ` · 最高分 ${pr.bestRun}` : '');

    if (pr.completed.length >= pack.count) {
      $('startLabel').textContent = '再玩一次 · 从第 1 关';
    } else if (pr.lastLevel > 0 || pr.carryScore > 0 || pr.completed.length > 0) {
      $('startLabel').textContent = `继续 · LEVEL ${pad3(pr.lastLevel + 1)}`;
    } else {
      $('startLabel').textContent = '开始游戏 · 从第 1 关';
    }
  }

  function selectPack(id) {
    if (packId !== id) {
      packId = id;
      pack = getPack(id);
      save.lastPack = id;
      persist();
      sound.init();
      sound.play('ui');
    }
    refreshTitle();
  }

  function startSelectedPack() {
    const p = getPack(packId);
    const pr = getProgress(p.id);
    sound.init();
    if (pr.completed.length >= p.count) {
      startGame(p.id, 0, { score: 0, lives: 5 });
    } else {
      startGame(p.id, pr.lastLevel, { score: pr.carryScore, lives: pr.carryLives });
    }
  }

  /* ------------------------------------------------------------------ */
  /* 关卡选择                                                             */
  /* ------------------------------------------------------------------ */

  function levelStats(rows) {
    let gold = 0;
    let guards = 0;
    for (const row of rows) {
      for (const ch of row) {
        if (ch === '$') gold++;
        else if (ch === '0') guards++;
      }
    }
    return { gold, guards };
  }

  function renderLevelTabs() {
    const wrap = $('levelTabs');
    wrap.innerHTML = '';
    packs.forEach((p) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tab' + (p.id === levelSelectPack ? ' active' : '');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', p.id === levelSelectPack ? 'true' : 'false');
      b.innerHTML = `<span class="pixel">${p.name}</span><span>${p.zh}</span><span class="tab-count">${p.count}</span>`;
      b.addEventListener('click', () => {
        if (levelSelectPack === p.id) return;
        levelSelectPack = p.id;
        selectedLevel = 0;
        sound.init();
        sound.play('ui');
        renderLevelSelect();
      });
      wrap.appendChild(b);
    });
  }

  function renderLevelGrid(scrollToSelected) {
    const lp = getPack(levelSelectPack);
    const pr = getProgress(lp.id);
    const done = new Set(pr.completed);
    const grid = $('levelGrid');
    const frag = document.createDocumentFragment();
    for (let i = 0; i < lp.levels.length; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lv-btn' + (done.has(i) ? ' done' : '') + (i === selectedLevel ? ' sel' : '');
      b.dataset.i = String(i);
      b.textContent = pad3(i + 1);
      b.title = `LEVEL ${pad3(i + 1)}${done.has(i) ? ' · 已通关' : ''}`;
      b.setAttribute('aria-label', `第 ${i + 1} 关${done.has(i) ? '，已通关' : ''}`);
      frag.appendChild(b);
    }
    grid.innerHTML = '';
    grid.appendChild(frag);

    if (scrollToSelected) {
      requestAnimationFrame(() => {
        const el = grid.querySelector('.lv-btn.sel');
        const wrap = $('levelGridWrap');
        if (!el || !wrap) return;
        const top = el.offsetTop - wrap.clientHeight / 2 + el.clientHeight / 2;
        wrap.scrollTop = Math.max(0, top);
      });
    }
  }

  function renderLevelPreview() {
    const lp = getPack(levelSelectPack);
    const rows = lp.levels[selectedLevel];
    const pr = getProgress(lp.id);
    const st = levelStats(rows);
    const done = pr.completed.includes(selectedLevel);
    const best = Number(pr.best[selectedLevel]) || 0;

    $('previewTitle').textContent = `${lp.name} / ${pad3(selectedLevel + 1)} / ${lp.count}`;
    $('previewZh').textContent = `${lp.zh}${done ? ' · 已通关' : ''}`;
    $('previewStats').textContent = `金块 ${st.gold} · 守卫 ${st.guards} · 难度 ${DIFF_CN[lp.difficulty]}`;
    $('previewBest').textContent = best ? `本关最佳 +${best}` : '本关尚未通关';
    $('previewDesc').textContent = lp.desc;
    $('playLevelLabel').textContent = `开始第 ${selectedLevel + 1} 关`;
    R.drawStaticBoard(levelPreviewCtx, rows, uiTime);
  }

  function renderLevelSelect() {
    renderLevelTabs();
    renderLevelGrid(true);
    renderLevelPreview();
  }

  function openLevelSelect(returnTo) {
    if (returnTo === 'game') {
      clearInputs();
      hideHint();
    }
    levelSelectReturn = returnTo || 'title';
    levelSelectPack = packId;
    if (levelSelectReturn === 'title') {
      const pr = getProgress(packId);
      selectedLevel = clamp(pr.lastLevel || 0, 0, pack.count - 1);
    } else {
      selectedLevel = clamp(levelIndex, 0, pack.count - 1);
    }
    renderLevelSelect();
    setScreen('levelselect');
    showOverlay('levels');
    sound.init();
    sound.play('ui');
  }

  function closeLevelSelect() {
    const ret = levelSelectReturn;
    sound.play('ui');
    if (ret === 'title') {
      showTitle();
    } else if (ret === 'pause') {
      setScreen('pause');
      showOverlay('pause');
    } else if (ret === 'gameover') {
      setScreen('gameover');
      showOverlay('gameover');
    } else if (ret === 'complete') {
      setScreen('complete');
      showOverlay('complete');
    } else {
      setScreen('game');
      showOverlay(null);
      accumulator = 0;
      lastFrame = performance.now();
    }
  }

  function startLevelFromSelect() {
    sound.init();
    startGame(levelSelectPack, selectedLevel, { score: 0, lives: 5 });
  }

  /* ------------------------------------------------------------------ */
  /* 帮助                                                                 */
  /* ------------------------------------------------------------------ */

  function openHelp(returnTo) {
    helpReturn = returnTo || 'title';
    setScreen('help');
    showOverlay('help');
    sound.init();
    sound.play('ui');
  }

  function closeHelp() {
    sound.play('ui');
    if (helpReturn === 'pause') {
      setScreen('pause');
      showOverlay('pause');
    } else {
      showTitle();
    }
  }

  /* ------------------------------------------------------------------ */
  /* 游戏流程                                                             */
  /* ------------------------------------------------------------------ */

  function startGame(pid, index, opts) {
    opts = opts || {};
    pack = getPack(pid);
    packId = pack.id;
    save.lastPack = packId;
    levelIndex = clamp(index, 0, pack.levels.length - 1);
    levelStartScore = Math.max(0, Math.floor(opts.score || 0));
    levelStartLives = clamp(Math.floor(opts.lives == null ? 5 : opts.lives), 1, 99);

    const pr = getProgress(packId);
    pr.lastLevel = levelIndex;
    pr.carryScore = levelStartScore;
    pr.carryLives = levelStartLives;
    persist();

    clearInputs();
    game = new E.Game(pack.levels[levelIndex], {
      score: levelStartScore,
      lives: levelStartLives,
      levelNumber: levelIndex + 1,
      levelName: pack.name,
      speedIndex: save.speed,
      cheat: Object.assign({}, cheatState),
      onEvent: handleGameEvent,
    });
    accumulator = 0;
    setScreen('game');
    showOverlay(null);
    updateRunTag();
    refreshSoundUI();
    refreshCheatUI();

    if (!hintShown && !opts.auto) {
      hintShown = true;
      showHintFor(6.5);
    } else {
      hideHint();
    }

    if (!opts.auto && !opts.noFullscreen) enterFullscreen();
  }

  function updateRunTag() {
    if (!pack) return;
    $('runTag').textContent = `${pack.name} ${pad3(levelIndex + 1)}/${pad3(pack.count)}`;
  }

  function handleGameEvent(type, data) {
    if (!game) return;

    switch (type) {
      case 'dig':
        sound.play('dig');
        break;
      case 'gold':
        sound.play(data && data.all ? 'cheatGold' : 'getGold');
        break;
      case 'bounce':
        sound.play('bounce');
        break;
      case 'teleport':
        sound.play('teleport');
        break;
      case 'exitOpen':
        // 收齐全部金块：原版 goldFinish 三连上行
        sound.play('goldFinish');
        break;
      case 'fall':
        sound.play('fall');
        break;
      case 'land':
        sound.stopFall();
        sound.play('down');
        break;
      case 'ropeGrab':
        // 抓住绳索：下滑音戛然而止
        sound.stopFall();
        break;
      case 'trap':
        sound.play('trap');
        break;
      case 'buried':
        sound.play('trap');
        break;
      case 'reborn':
        if (data && data.guard) data.guard._rebornAt = uiTime;
        sound.play('reborn');
        break;
      case 'die':
        sound.stopFall();
        sound.play('dead');
        break;
      case 'win':
        onLevelWin(data);
        break;
      case 'winDone':
        onWinDone();
        break;
      case 'deathDone':
        onDeathDone();
        break;
      default:
        break;
    }
  }

  function onLevelWin(data) {
    const pr = getProgress(packId);
    const idx = levelIndex;
    if (!pr.completed.includes(idx)) pr.completed.push(idx);
    const gain = Math.max(0, game.score - levelStartScore);
    // 秘籍模式下通关不刷新最高分，避免作弊成绩混进正常记录
    if (!cheatState.on) {
      pr.best[idx] = Math.max(Number(pr.best[idx]) || 0, gain);
      pr.bestRun = Math.max(Number(pr.bestRun) || 0, game.score);
    }
    pr.lastLevel = Math.min(idx + 1, pack.levels.length - 1);
    pr.carryScore = game.score;
    pr.carryLives = game.lives;
    persist();

    // 过关：播放原版 pass 律动音，画面中央翻出橙色 CONGRATULATIONS 横幅（2.2）
    sound.play('pass');
  }

  function onWinDone() {
    if (appScreen !== 'game' || !game) return;
    if (levelIndex + 1 < pack.levels.length) {
      startGame(packId, levelIndex + 1, { score: game.score, lives: game.lives, auto: true });
    } else {
      showComplete();
    }
  }

  function onDeathDone() {
    if (appScreen !== 'game' || !game) return;
    // 秘籍「不死之身」：掉命后生命不减
    if (!(cheatState.on && cheatState.immortal)) game.lives -= 1;
    const pr = getProgress(packId);
    pr.carryLives = Math.max(1, game.lives);
    persist();

    if (game.lives <= 0) {
      showGameOver();
      return;
    }

    game.resetLevel();
    accumulator = 0;
  }

  function pauseGame(auto) {
    if (appScreen !== 'game' || !game) return;
    if (game.state !== 'playing' && game.state !== 'intro' && game.state !== 'ready') return;
    clearInputs();
    hideHint();
    sound.stopFall();
    setScreen('pause');
    showOverlay('pause');
    $('pauseInfo').textContent = `${pack.name} / LEVEL ${pad3(levelIndex + 1)} / ${pad3(pack.count)}`;
    $('pauseScore').textContent = formatScore(game.score);
    $('pauseLives').textContent = pad3(game.lives);
    $('pauseGold').textContent = `${game.collected} / ${game.totalGold}`;
    if (!auto) sound.play('ui');
  }

  function resumeGame() {
    if (appScreen !== 'pause') return;
    setScreen('game');
    showOverlay(null);
    accumulator = 0;
    lastFrame = performance.now();
    sound.play('ui');
  }

  function restartLevel() {
    if (!game) return;
    sound.stopFall();
    sound.play('ui');
    startGame(packId, levelIndex, { score: levelStartScore, lives: levelStartLives, auto: true });
  }

  function showGameOver() {
    const pr = getProgress(packId);
    pr.lastLevel = levelIndex;
    pr.carryScore = levelStartScore;
    pr.carryLives = 5;
    persist();

    setScreen('gameover');
    showOverlay('gameover');
    $('gameoverInfo').textContent = `${pack.name} / LEVEL ${pad3(levelIndex + 1)} / ${pad3(pack.count)}`;
    $('gameoverScore').textContent = formatScore(game.score);
    $('gameoverLevel').textContent = `${pad3(levelIndex + 1)} / ${pad3(pack.count)}`;
    sound.play('gameOver');
  }

  function retryAfterGameOver() {
    startGame(packId, levelIndex, { score: levelStartScore, lives: levelStartLives });
  }

  function showComplete() {
    const pr = getProgress(packId);
    setScreen('complete');
    showOverlay('complete');
    $('completeInfo').textContent = `${pack.name} / ${pack.zh} / ${pack.count} OF ${pack.count}`;
    $('completeScore').textContent = formatScore(game.score);
    $('completeBest').textContent = formatScore(pr.bestRun);
    sound.play('ending');
  }

  function againAfterComplete() {
    startGame(packId, 0, { score: 0, lives: 5 });
  }

  function showTitle() {
    if (cheatState.on) setCheatMode(false, true);
    cheatSeqBuf = [];
    game = null;
    banner = null;
    sound.stopFall();
    clearInputs();
    hideHint();
    setScreen('title');
    showOverlay('title');
    refreshTitle();
  }

  /* ------------------------------------------------------------------ */
  /* 秘籍模式（2.2）                                                       */
  /* ------------------------------------------------------------------ */

  function syncCheatToGame() {
    if (game) game.applyCheat(cheatState);
  }

  /** 开关秘籍总开关。关闭时把所有能力复位为默认（弹开开、其余关），界面不留痕迹。 */
  function setCheatMode(on, silent) {
    cheatState.on = !!on;
    if (!cheatState.on) {
      Object.keys(E.CHEAT_DEFAULT).forEach((k) => {
        cheatState[k] = E.CHEAT_DEFAULT[k];
      });
      cheatSeqBuf = [];
      if (appScreen === 'cheat') closeCheatPanel(true);
    }
    syncCheatToGame();
    refreshCheatUI();
    if (!silent) sound.play(cheatState.on ? 'cheat' : 'cheatOff');
  }

  function toggleCheatAbility(key) {
    if (!cheatState.on || key === 'on' || !(key in cheatState)) return;
    cheatState[key] = !cheatState[key];
    syncCheatToGame();
    refreshCheatUI();
    sound.play('ui');
  }

  function refreshCheatUI() {
    const badge = $('cheatBadge');
    if (badge) badge.classList.toggle('hidden', !cheatState.on);
    document.querySelectorAll('#cheatList [data-cheat]').forEach((b) => {
      const on = !!(cheatState.on && cheatState[b.dataset.cheat]);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      const st = b.querySelector('.cheat-state');
      if (st) st.textContent = on ? 'ON' : 'OFF';
    });
  }

  function openCheatPanel() {
    if (!cheatState.on || appScreen !== 'game' || !game) return;
    if (game.state !== 'playing' && game.state !== 'intro' && game.state !== 'ready') return;
    clearInputs();
    hideHint();
    sound.stopFall();
    setScreen('cheat');
    showOverlay('cheat');
    refreshCheatUI();
    sound.play('ui');
  }

  function closeCheatPanel(silent) {
    if (appScreen !== 'cheat') return;
    setScreen('game');
    showOverlay(null);
    accumulator = 0;
    lastFrame = performance.now();
    if (!silent) sound.play('ui');
  }

  /* ------------------------------------------------------------------ */
  /* 屏幕 / 覆盖层切换                                                     */
  /* ------------------------------------------------------------------ */

  const OVERLAY_IDS = {
    title: 'ovTitle',
    levels: 'ovLevels',
    help: 'ovHelp',
    pause: 'ovPause',
    gameover: 'ovGameover',
    complete: 'ovComplete',
    cheat: 'ovCheat',
  };

  function showOverlay(name) {
    Object.values(OVERLAY_IDS).forEach((id) => $(id).classList.add('hidden'));
    if (name && OVERLAY_IDS[name]) $(OVERLAY_IDS[name]).classList.remove('hidden');
    document.body.dataset.overlay = name || '';
  }

  function setScreen(s) {
    appScreen = s;
    document.body.dataset.screen = s;
    const inGame = s === 'game' && !!game;
    $('toolbar').classList.toggle('hidden', !inGame);
    if (!inGame) {
      $('hint').classList.add('hidden');
      $('touch').classList.add('hidden');
    } else {
      refreshTouch();
      if (hintTimer > 0) $('hint').classList.remove('hidden');
    }
  }

  function refreshTouch() {
    const show = touchCapable && appScreen === 'game' && !!game;
    $('touch').classList.toggle('hidden', !show);
    if (!show) {
      touchDirStack = [];
      document.querySelectorAll('.tbtn.on').forEach((el) => el.classList.remove('on'));
    }
  }

  function showHintFor(seconds) {
    hintTimer = seconds;
    const hint = $('hint');
    if (touchCapable) {
      hint.innerHTML = '方向键移动 · 点击 <b>Z</b> / <b>X</b> 挖坑 · 收齐金块后爬到顶行';
    } else {
      hint.innerHTML =
        '<kbd>←</kbd><kbd>→</kbd> 移动 · <kbd>↑</kbd><kbd>↓</kbd> 爬梯 / 绳索 · <kbd>Z</kbd> 左挖 · <kbd>X</kbd> 右挖 · <kbd>[</kbd><kbd>]</kbd> 调速 · <kbd>P</kbd> 暂停';
    }
    if (appScreen === 'game') hint.classList.remove('hidden');
  }

  function hideHint() {
    hintTimer = 0;
    $('hint').classList.add('hidden');
  }

  /* ------------------------------------------------------------------ */
  /* 音效 / 全屏                                                          */
  /* ------------------------------------------------------------------ */

  function refreshSoundUI() {
    document.body.classList.toggle('sound-off', !save.sound);
    const btn = $('btnSound');
    if (btn) btn.title = save.sound ? '音效：开 (M)' : '音效：关 (M)';
  }

  function refreshSpeedUI() {
    const mode = E.SPEED_MODES[save.speed] || E.SPEED_MODES[2];
    const btn = $('btnSpeed');
    if (btn) {
      btn.textContent = (Math.round(mode.scale * 100) / 100) + 'X';
      btn.title = `运行速度：${mode.zh}（${mode.label}）· 按 [ / ] 调整`;
      btn.setAttribute('aria-label', btn.title);
    }
    document.querySelectorAll('#speedPicker [data-speed]').forEach((b) => {
      const on = Number(b.dataset.speed) === save.speed;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function setSpeed(index) {
    const i = clamp(Math.round(index), 0, E.SPEED_MODES.length - 1);
    if (i === save.speed && game && game.speedIndex === i) return;
    save.speed = i;
    if (game) game.setSpeed(i);
    persist();
    refreshSpeedUI();
    sound.init();
    sound.play('ui');
  }

  function toggleSound() {
    save.sound = !save.sound;
    persist();
    sound.init();
    sound.setMuted(!save.sound);
    refreshSoundUI();
    if (save.sound) sound.play('ui');
  }

  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function enterFullscreen() {
    if (isFullscreen()) return;
    const el = document.documentElement;
    const fn = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!fn) return;
    try {
      const p = fn.call(el);
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {
      /* 浏览器不允许时忽略，页面本身已经铺满视口 */
    }
  }

  function exitFullscreen() {
    const fn = document.exitFullscreen || document.webkitExitFullscreen;
    if (!fn) return;
    try {
      const p = fn.call(document);
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) { /* ignore */ }
  }

  function toggleFullscreen() {
    if (isFullscreen()) exitFullscreen();
    else enterFullscreen();
  }

  /* ------------------------------------------------------------------ */
  /* 输入                                                                 */
  /* ------------------------------------------------------------------ */

  function applyInput() {
    if (!game) return;
    let dir = null;
    if (touchDirStack.length) dir = touchDirStack[touchDirStack.length - 1].dir;
    else if (keyDirStack.length) dir = keyDirs[keyDirStack[keyDirStack.length - 1]] || null;
    game.setInput(dir);
  }

  function clearInputs() {
    keyDirStack = [];
    touchDirStack = [];
    if (game) game.setInput(null);
    document.querySelectorAll('.tbtn.on').forEach((el) => el.classList.remove('on'));
  }

  function bindInput() {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) onWindowBlur();
    });

    // 触屏按钮
    document.querySelectorAll('#touch [data-dir]').forEach((btn) => {
      const dir = btn.dataset.dir;
      const token = 'touch:' + dir;
      const down = (e) => {
        e.preventDefault();
        try { btn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        btn.classList.add('on');
        const i = touchDirStack.findIndex((t) => t.token === token);
        if (i >= 0) touchDirStack.splice(i, 1);
        touchDirStack.push({ token, dir });
        applyInput();
        sound.init();
      };
      const up = (e) => {
        if (e) e.preventDefault();
        btn.classList.remove('on');
        const i = touchDirStack.findIndex((t) => t.token === token);
        if (i >= 0) touchDirStack.splice(i, 1);
        applyInput();
      };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
      btn.addEventListener('lostpointercapture', () => up(null));
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    });

    document.querySelectorAll('#touch [data-dig]').forEach((btn) => {
      const dir = Number(btn.dataset.dig);
      const down = (e) => {
        e.preventDefault();
        btn.classList.add('on');
        sound.init();
        if (game) game.queueDig(dir);
        window.setTimeout(() => btn.classList.remove('on'), 140);
      };
      const up = (e) => {
        e.preventDefault();
        btn.classList.remove('on');
      };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    });

    window.addEventListener('pointerdown', () => sound.init(), { passive: true });
    window.addEventListener('resize', () => {
      touchCapable = detectTouch();
      if (appScreen === 'game') refreshTouch();
    });
    document.addEventListener('fullscreenchange', () => {
      lastFrame = performance.now();
    });
  }

  function onWindowBlur() {
    clearInputs();
    if (appScreen === 'game' && game && (game.state === 'playing' || game.state === 'intro' || game.state === 'ready')) {
      pauseGame(true);
    }
  }

  function onKeyDown(e) {
    const code = e.code;

    if (code === 'KeyM') {
      e.preventDefault();
      toggleSound();
      return;
    }
    if (code === 'KeyF') {
      e.preventDefault();
      toggleFullscreen();
      return;
    }
    if (code === 'BracketLeft' || code === 'Minus') {
      e.preventDefault();
      setSpeed(save.speed - 1);
      return;
    }
    if (code === 'BracketRight' || code === 'Equal') {
      e.preventDefault();
      setSpeed(save.speed + 1);
      return;
    }

    if (appScreen === 'game') {
      // 秘籍序列：↑ ↑ ↓ ↓ ← → ← → B A（末尾多按 B A 也兼容）；再输一次则退出秘籍模式
      if (!e.repeat && CHEAT_KEYMAP[code]) {
        cheatSeqBuf.push(CHEAT_KEYMAP[code]);
        if (cheatSeqBuf.length > 16) cheatSeqBuf.shift();
        if (E.isCheatSequence(cheatSeqBuf)) {
          cheatSeqBuf = [];
          const turnOn = !cheatState.on;
          setCheatMode(turnOn);
          if (turnOn) openCheatPanel();
          return;
        }
      }
      // 秘籍模式下的快捷键：C 面板 / T 瞬移 / G 吸金
      if (cheatState.on) {
        if (code === 'KeyC') {
          e.preventDefault();
          if (!e.repeat) openCheatPanel();
          return;
        }
        if (code === 'KeyT') {
          e.preventDefault();
          if (!e.repeat && game) game.cheatTeleport();
          return;
        }
        if (code === 'KeyG') {
          e.preventDefault();
          if (!e.repeat && game) game.cheatCollectAll();
          return;
        }
      }
      if (keyDirs[code]) {
        e.preventDefault();
        if (!e.repeat) {
          const i = keyDirStack.indexOf(code);
          if (i >= 0) keyDirStack.splice(i, 1);
          keyDirStack.push(code);
          applyInput();
        }
        return;
      }
      if (code === 'KeyZ' || code === 'Comma') {
        e.preventDefault();
        if (!e.repeat && game) {
          game.queueDig(-1);
          sound.init();
        }
        return;
      }
      if (code === 'KeyX' || code === 'Period') {
        e.preventDefault();
        if (!e.repeat && game) {
          game.queueDig(1);
          sound.init();
        }
        return;
      }
      if (code === 'KeyP' || code === 'Escape') {
        e.preventDefault();
        pauseGame(false);
        return;
      }
      if (code === 'KeyR') {
        e.preventDefault();
        if (!e.repeat) restartLevel();
        return;
      }
      if (code === 'KeyL') {
        e.preventDefault();
        if (!e.repeat) openLevelSelect('game');
        return;
      }
      if (code === 'Enter' || code === 'Space') {
        e.preventDefault();
        if (game && (game.state === 'winning' || game.state === 'intro') && game.stateT > 0.4) {
          game.stateT = 999;
        }
        return;
      }
      return;
    }

    // 秘籍面板打开时：Esc / C / P 关闭；数字键 1-6 切换对应能力；其余按键屏蔽
    if (appScreen === 'cheat') {
      if (code === 'Escape' || code === 'KeyC' || code === 'KeyP') {
        e.preventDefault();
        closeCheatPanel();
        return;
      }
      if (/^Digit[1-6]$/.test(code)) {
        e.preventDefault();
        if (!e.repeat) toggleCheatAbility(CHEAT_ABILITY_ORDER[Number(code.slice(5)) - 1]);
      }
      return;
    }

    if (code === 'Escape') {
      if (appScreen === 'pause') {
        e.preventDefault();
        resumeGame();
      } else if (appScreen === 'levelselect') {
        e.preventDefault();
        closeLevelSelect();
      } else if (appScreen === 'help') {
        e.preventDefault();
        closeHelp();
      }
      return;
    }

    if (appScreen === 'pause') {
      if (code === 'KeyP') {
        e.preventDefault();
        resumeGame();
        return;
      }
      if (code === 'KeyR') {
        e.preventDefault();
        restartLevel();
        return;
      }
      if (code === 'KeyL') {
        e.preventDefault();
        openLevelSelect('pause');
        return;
      }
    }

    if (appScreen === 'title' && code === 'Enter' && !e.repeat) {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag !== 'BUTTON') {
        e.preventDefault();
        startSelectedPack();
      }
    }
  }

  function onKeyUp(e) {
    const code = e.code;
    if (keyDirs[code]) {
      const i = keyDirStack.indexOf(code);
      if (i >= 0) keyDirStack.splice(i, 1);
      applyInput();
    }
  }

  /* ------------------------------------------------------------------ */
  /* 按钮事件                                                             */
  /* ------------------------------------------------------------------ */

  function bindUI() {
    $('btnStart').addEventListener('click', startSelectedPack);
    $('btnChoose').addEventListener('click', () => openLevelSelect('title'));
    $('btnHelp').addEventListener('click', () => openHelp('title'));

    // 工具栏
    $('btnPause').addEventListener('click', () => pauseGame(false));
    $('btnRestart').addEventListener('click', restartLevel);
    $('btnLevels').addEventListener('click', () => openLevelSelect('game'));
    $('btnSound').addEventListener('click', toggleSound);
    $('btnSpeed').addEventListener('click', () => setSpeed((save.speed + 1) % E.SPEED_MODES.length));
    $('speedPicker').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-speed]');
      if (btn) setSpeed(Number(btn.dataset.speed));
    });
    $('btnFull').addEventListener('click', toggleFullscreen);

    // 关卡选择
    $('levelGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('.lv-btn');
      if (!btn) return;
      const i = Number(btn.dataset.i);
      if (!Number.isInteger(i)) return;
      selectedLevel = i;
      $('levelGrid').querySelectorAll('.lv-btn').forEach((b) => b.classList.toggle('sel', b === btn));
      renderLevelPreview();
      sound.init();
      sound.play('ui');
    });
    $('levelGrid').addEventListener('dblclick', (e) => {
      const btn = e.target.closest('.lv-btn');
      if (!btn) return;
      selectedLevel = Number(btn.dataset.i) || 0;
      startLevelFromSelect();
    });
    $('btnPlayLevel').addEventListener('click', startLevelFromSelect);
    document.querySelectorAll('[data-close="levels"]').forEach((b) => b.addEventListener('click', closeLevelSelect));
    document.querySelectorAll('[data-close="help"]').forEach((b) => b.addEventListener('click', closeHelp));
    $('ovLevels').addEventListener('click', (e) => {
      if (e.target === $('ovLevels')) closeLevelSelect();
    });
    $('ovHelp').addEventListener('click', (e) => {
      if (e.target === $('ovHelp')) closeHelp();
    });

    // 暂停
    $('btnResume').addEventListener('click', resumeGame);
    $('btnPauseRestart').addEventListener('click', restartLevel);
    $('btnPauseHelp').addEventListener('click', () => openHelp('pause'));
    $('btnPauseLevels').addEventListener('click', () => openLevelSelect('pause'));
    $('btnPauseTitle').addEventListener('click', showTitle);

    // 游戏结束
    $('btnRetry').addEventListener('click', retryAfterGameOver);
    $('btnGameoverLevels').addEventListener('click', () => openLevelSelect('gameover'));
    $('btnGameoverTitle').addEventListener('click', showTitle);

    // 全部通关
    $('btnCompleteAgain').addEventListener('click', againAfterComplete);
    $('btnCompleteLevels').addEventListener('click', () => openLevelSelect('complete'));
    $('btnCompleteTitle').addEventListener('click', showTitle);

    // 秘籍面板（平时隐藏，只有输入秘籍序列后才可能出现）
    $('cheatList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cheat]');
      if (btn) toggleCheatAbility(btn.dataset.cheat);
    });
    document.querySelectorAll('[data-close="cheat"]').forEach((b) => {
      b.addEventListener('click', () => closeCheatPanel());
    });
    $('ovCheat').addEventListener('click', (e) => {
      if (e.target === $('ovCheat')) closeCheatPanel();
    });
  }

  /* ------------------------------------------------------------------ */
  /* 渲染辅助                                                             */
  /* ------------------------------------------------------------------ */

  function currentWipe() {
    if (!game) return { progress: 0 };
    const st = game.state;
    const t = game.stateT;
    if (st === 'intro') return { progress: clamp(1 - t / 0.3, 0, 1) };
    if (st === 'winning') return { progress: clamp((t - (R.BANNER_TOTAL + 0.35)) / 0.4, 0, 1) };
    if (st === 'dead' || st === 'won') return { progress: 1 };
    return { progress: 0 };
  }

  function drawScene() {
    if (appScreen === 'game' && game) {
      renderer.render(game, { time: uiTime, wipe: currentWipe() });
    } else if (game && (appScreen === 'pause' || appScreen === 'help' || appScreen === 'levelselect' || appScreen === 'cheat')) {
      renderer.render(game, { time: uiTime, wipe: currentWipe() });
    } else if (game && (appScreen === 'gameover' || appScreen === 'complete')) {
      renderer.render(game, { time: uiTime, wipe: { progress: 1 } });
    } else {
      renderer.render(attractGame, { time: uiTime, wipe: { progress: 0 } });
    }
  }

  /* ------------------------------------------------------------------ */
  /* 主循环                                                               */
  /* ------------------------------------------------------------------ */

  function frame(now) {
    window.requestAnimationFrame(frame);

    let dt = (now - lastFrame) / 1000;
    lastFrame = now;
    if (!isFinite(dt) || dt < 0) dt = 0;
    if (dt > 0.1) dt = 0.1;
    uiTime += dt;

    renderer.updateFx(dt);

    if (appScreen === 'game' && game) {
      if (banner) {
        banner.age += dt;
        if (banner.age > banner.duration) banner = null;
      }
      accumulator += dt;
      const step = 1 / 60;
      let loops = 0;
      while (accumulator >= step && loops < 6) {
        accumulator -= step;
        loops++;
        const cur = game;
        cur.update(step);
        if (game !== cur || appScreen !== 'game') break;
      }
      if (accumulator > step * 6) accumulator = 0;
      if (hintTimer > 0) {
        hintTimer -= dt;
        if (hintTimer <= 0) hideHint();
      }
    } else {
      accumulator = 0;
    }

    drawScene();

    if (appScreen === 'levelselect') {
      const lp = getPack(levelSelectPack);
      if (lp && lp.levels[selectedLevel]) R.drawStaticBoard(levelPreviewCtx, lp.levels[selectedLevel], uiTime);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
