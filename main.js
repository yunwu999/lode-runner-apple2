/*
 * LODE RUNNER · APPLE II TRIBUTE — 界面、输入、进度与主循环
 */
(function () {
  'use strict';

  const packs = window.LODE_PACKS || [];
  const E = window.LodeEngine;
  const M = window.LodeModes;
  const R = window.LodeRender;
  const sound = new window.LodeAudio.Sound();
  const DONATE = window.LODE_DONATE || {};
  const IN = window.LodeInput || null;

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
  /* 3.0 双人模式辅助                                                     */
  /* ------------------------------------------------------------------ */

  function isDualGame(g) {
    return !!(g && g.mode && g.mode !== 'solo');
  }

  function formatTime(sec) {
    const t = Math.max(0, Math.ceil(sec || 0));
    return pad2(Math.floor(t / 60)) + ':' + pad2(t % 60);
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
  let gameMode = 'solo'; // 3.0：'solo' 单人（冻结）| 'cop' 警察模式 | 'duel' 双小偷模式
  let pendingDuelResult = null; // 双人对局结束后延迟弹出的结算数据
  let duelToast = { text: '', kind: '', t: 0 };
  let lastDuelBarHtml = '';
  let attractGame = null;
  let renderer = null;
  let levelPreviewCtx = null;

  let appScreen = 'title';
  let levelSelectReturn = 'title';
  let levelSelectMode = 'solo'; // 选关页当前要开始的模式：'solo' | 'cop' | 'duel'
  let settingsReturn = 'title';
  let donateReturn = 'settings'; // 捐助页返回目标：'settings' 设置页 | 'title' 首页（首页底部「支持作者 · 请求捐助」入口）
  let levelSelectPack = packId;
  let selectedLevel = 0;

  const MODE_LABEL = {
    solo: ['SOLO', '单人模式'],
    cop: ['COP MODE', '警察模式'],
    duel: ['GOLD DUEL', '双小偷模式'],
  };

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
  // 3.0 双人模式 2 号玩家键位：IJKL 移动（U / O 挖洞，H 切换警察，Space 冲刺）
  const keyDirs2 = {
    KeyI: 'up',
    KeyJ: 'left',
    KeyK: 'down',
    KeyL: 'right',
  };
  let keyDirStack = [];
  let keyDirStack2 = [];
  let touchDirStack = [];
  const DUEL_RESULT_DELAY = 0.45;

  /* 3.1 手柄与自定义键位状态 */
  let inputCfg = IN ? IN.loadSettings() : null;
  const padEdit = { p1: 'keyboard', p2: 'keyboard', ui: 'gamepad' };
  let padCapture = null; // { scope, action, btn }
  let padsCache = [];
  const padPrevTokens = new Map(); // padIndex -> Set(token)
  const padDirStacks = { p1: [], p2: [] };
  let padDir1 = null;
  let padDir2 = null;
  let padTestLast = '';
  let padStatusLast = '';
  let padFocusEl = null; // 手柄菜单光标当前所在按钮
  let keyDirMap1 = Object.assign({}, keyDirs);
  let keyDirMap2 = Object.assign({}, keyDirs2);

  function rebuildKeyDirMaps() {
    if (!IN) { keyDirMap1 = keyDirs; keyDirMap2 = keyDirs2; return; }
    keyDirMap1 = {};
    keyDirMap2 = {};
    for (const dir of IN.DIRECTIONS) {
      for (const code of (inputCfg.bindings.p1.keyboard[dir] || [])) keyDirMap1[code] = dir;
      for (const code of (inputCfg.bindings.p2.keyboard[dir] || [])) keyDirMap2[code] = dir;
    }
  }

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
    refreshFullUI();
    refreshCheatUI();
    if (IN) {
      rebuildKeyDirMaps();
      padEdit.p1 = inputCfg.assignments.p1 === 'keyboard' ? 'keyboard' : 'gamepad';
      padEdit.p2 = inputCfg.assignments.p2 === 'keyboard' ? 'keyboard' : 'gamepad';
      refreshPads();
    }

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
  /* 首页（3.0 改版：只放单人入口、双人两个入口与设置，选关在下一页）        */
  /* ------------------------------------------------------------------ */

  function refreshTitle() {
    pack = getPack(packId);
    const pr = getProgress(pack.id);

    // 单人入口副标题：显示当前关卡集与续关进度（简洁一行，不堆砌）
    const soloDesc = $('soloDesc');
    if (soloDesc) {
      let txt = `${pack.count} 关 · ${pack.zh}`;
      if (pr.completed.length >= pack.count) {
        txt = `${pack.count} 关全部通关 · 可从第 1 关再玩`;
      } else if (pr.completed.length > 0 || pr.lastLevel > 0) {
        txt = `继续 · LEVEL ${pad3(pr.lastLevel + 1)} · 已通关 ${pr.completed.length}/${pack.count}`;
      }
      soloDesc.textContent = txt;
    }

    const dualTip = `${pack.name} · 下一页可选择关卡`;
    const btnCop = $('btnCopMode');
    const btnDuel = $('btnDuelMode');
    if (btnCop) btnCop.title = '警察模式：P1 小偷（3 条命） vs P2 警察 · ' + dualTip;
    if (btnDuel) btnDuel.title = '双小偷模式：P1 白色 vs P2 绿色 · 抢宝箱 · ' + dualTip;
  }

  /** 首页 → 单人入口：进入第二页选择关卡，选好再开始（沿用单人续关进度）。 */
  function startSoloMode() {
    sound.init();
    sound.play('ui');
    openLevelSelect('title', 'solo');
  }

  /** 首页 → 双人入口：进入第二页选择本局地图，再以对应模式开局（不写入单人进度）。 */
  function startDualMode(mode) {
    sound.init();
    sound.play('ui');
    openLevelSelect('title', mode === 'duel' ? 'duel' : 'cop');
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
    $('playLevelLabel').textContent =
      levelSelectMode === 'solo'
        ? `开始第 ${selectedLevel + 1} 关`
        : `开始第 ${selectedLevel + 1} 关 · ${(MODE_LABEL[levelSelectMode] || MODE_LABEL.solo)[1]}`;
    R.drawStaticBoard(levelPreviewCtx, rows, uiTime);
  }

  /** 选关页顶部模式条：明确告诉玩家这一局将以哪种模式开始。 */
  function renderLevelModeBar() {
    const ml = MODE_LABEL[levelSelectMode] || MODE_LABEL.solo;
    const kicker = $('levelKicker');
    const title = $('levelTitle');
    const bar = $('levelModeBar');
    if (kicker) kicker.textContent = `SELECT LEVEL · ${ml[0]}`;
    if (title) title.textContent = `选择关卡 · ${ml[1]}`;
    if (bar) bar.dataset.mode = levelSelectMode;
    if ($('levelModeTag')) $('levelModeTag').textContent = ml[0];
    if ($('levelModeName')) $('levelModeName').textContent = ml[1];
    if ($('levelModeHint')) {
      $('levelModeHint').textContent =
        levelSelectMode === 'solo'
          ? '选好关卡后开始 · 进度自动保存'
          : levelSelectMode === 'cop'
            ? 'P1 小偷 3 条命逃脱 · P2 操控红色警察追捕'
            : 'P1 白色 vs P2 绿色 · 同场抢宝箱 90 秒';
    }
  }

  function renderLevelSelect() {
    renderLevelModeBar();
    renderLevelTabs();
    renderLevelGrid(true);
    renderLevelPreview();
  }

  function openLevelSelect(returnTo, mode) {
    const ret = returnTo || 'title';
    if (ret === 'game') {
      clearInputs();
      hideHint();
    }
    levelSelectReturn = ret;
    if (ret === 'title') {
      // 从首页进入第二页：按入口决定模式；单人沿用上次进度所在关卡，双人从第 1 关开始选
      levelSelectMode = mode === 'cop' || mode === 'duel' ? mode : 'solo';
      levelSelectPack = packId;
      if (levelSelectMode === 'solo') {
        const pr = getProgress(packId);
        selectedLevel = clamp(pr.lastLevel || 0, 0, pack.count - 1);
      } else {
        selectedLevel = 0;
      }
    } else {
      // 游戏内（暂停 / 结算 / 通关）打开选关：沿用当前对局模式与关卡
      levelSelectMode = mode || (game && game.mode) || gameMode || 'solo';
      levelSelectPack = packId;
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
    } else if (ret === 'duel') {
      setScreen('duel');
      showOverlay('duel');
    } else {
      setScreen('game');
      showOverlay(null);
      accumulator = 0;
      lastFrame = performance.now();
    }
  }

  function startLevelFromSelect() {
    sound.init();
    const mode = levelSelectMode || 'solo';
    if (mode === 'solo') {
      const lp = getPack(levelSelectPack);
      const pr = getProgress(lp.id);
      // 从首页进来且选中的正是上次进度所在关卡 → 接着上次的分数与生命继续（与旧版「继续游戏」一致）
      const carry =
        levelSelectReturn === 'title' &&
        pr.completed.length < lp.count &&
        selectedLevel === clamp(pr.lastLevel || 0, 0, lp.count - 1);
      startGame(levelSelectPack, selectedLevel, carry ? { score: pr.carryScore, lives: pr.carryLives } : { score: 0, lives: 5 });
    } else {
      startGame(levelSelectPack, selectedLevel, { mode });
    }
  }

  /* ------------------------------------------------------------------ */
  /* 设置与说明                                                           */
  /* ------------------------------------------------------------------ */

  function openSettings(returnTo) {
    settingsReturn = returnTo || 'title';
    setScreen('settings');
    showOverlay('settings');
    refreshSpeedUI();
    refreshSoundUI();
    refreshFullUI();
    if (IN) refreshPads();
    sound.init();
    sound.play('ui');
  }

  function closeSettings() {
    if (padCapture) cancelCapture();
    showPadConflict('');
    sound.play('ui');
    if (settingsReturn === 'pause') {
      setScreen('pause');
      showOverlay('pause');
    } else if (settingsReturn === 'game') {
      setScreen('game');
      showOverlay(null);
      accumulator = 0;
      lastFrame = performance.now();
    } else {
      showTitle();
    }
  }

  /* ------------------------------------------------------------------ */
  /* 支持作者（捐助页，3.0 定版；配置见 donate.js）                          */
  /* ------------------------------------------------------------------ */

  function safeHttpUrl(u) {
    const s = String(u || '').trim();
    return /^https:\/\/[^\s]+$/i.test(s) ? s : '';
  }

  function safeImageSrc(u) {
    const s = String(u || '').trim();
    if (!s) return '';
    if (/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i.test(s)) return s;
    if (/^assets\/[a-z0-9._/-]+$/i.test(s) && s.indexOf('..') < 0) return s;
    return '';
  }

  function renderDonate() {
    // 支付宝收款码：有图就显示；未配置或加载失败则显示「即将补充」占位
    const box = $('qrBox');
    const img = $('alipayQr');
    const cap = $('alipayCap');
    const src = safeImageSrc(DONATE.alipayQr);
    const emptyText = '作者尚未上传收款码，请稍后再来看看，或通过 GitHub 联系。';
    const showEmpty = () => {
      box.classList.remove('has-qr');
      img.removeAttribute('src');
      cap.textContent = emptyText;
    };
    img.onload = () => {
      box.classList.add('has-qr');
      cap.textContent = '打开支付宝「扫一扫」，捐助任意金额。';
    };
    img.onerror = showEmpty;
    if (src) {
      if (img.getAttribute('src') !== src) img.src = src;
      if (img.complete && img.naturalWidth === 0) showEmpty();
      else if (img.complete && img.naturalWidth > 0) img.onload();
    } else {
      showEmpty();
    }

    // PayPal（海外推荐渠道）：配置了 https 链接才显示按钮
    const url = safeHttpUrl(DONATE.paypal);
    const btn = $('paypalBtn');
    const soon = $('paypalSoon');
    const pcap = $('paypalCap');
    if (url) {
      btn.href = url;
      btn.classList.remove('hidden');
      soon.classList.add('hidden');
      pcap.textContent = '支持 Visa / Mastercard 与 PayPal 余额，自动折算为人民币。';
    } else {
      btn.classList.add('hidden');
      btn.removeAttribute('href');
      soon.classList.remove('hidden');
      pcap.textContent = 'PayPal 是中国大陆个人接收海外捐助最方便的渠道，作者开通后会显示在这里。';
    }
  }

  function openDonate(returnTo) {
    donateReturn = returnTo === 'title' ? 'title' : 'settings';
    renderDonate();
    $('donateBackLabel').textContent = donateReturn === 'title' ? '返回首页' : '返回设置';
    setScreen('donate');
    showOverlay('donate');
    sound.init();
    sound.play('ui');
  }

  function closeDonate() {
    sound.play('ui');
    if (donateReturn === 'title') {
      showTitle();
    } else {
      setScreen('settings');
      showOverlay('settings');
    }
  }

  /* ------------------------------------------------------------------ */
  /* 游戏流程                                                             */
  /* ------------------------------------------------------------------ */

  function startGame(pid, index, opts) {
    opts = opts || {};
    const mode = opts.mode || 'solo';
    const solo = mode === 'solo';
    gameMode = mode;
    pack = getPack(pid);
    packId = pack.id;
    levelIndex = clamp(index, 0, pack.levels.length - 1);

    if (solo) {
      // 单人模式：与 2.5 完全一致的存档与续关流程（冻结）
      save.lastPack = packId;
      levelStartScore = Math.max(0, Math.floor(opts.score || 0));
      levelStartLives = clamp(Math.floor(opts.lives == null ? 5 : opts.lives), 1, 99);

      const pr = getProgress(packId);
      pr.lastLevel = levelIndex;
      pr.carryScore = levelStartScore;
      pr.carryLives = levelStartLives;
      persist();
    } else {
      // 双人模式：只记录最近选择的关卡集，不触碰单人进度 / 最高分 / 通关记录
      save.lastPack = packId;
      persist();
      levelStartScore = 0;
      levelStartLives = 5;
    }

    clearInputs();
    pendingDuelResult = null;
    clearToast();
    lastDuelBarHtml = '';
    const gopts = {
      score: solo ? levelStartScore : 0,
      lives: solo ? levelStartLives : 5,
      levelNumber: levelIndex + 1,
      levelName: pack.name,
      speedIndex: save.speed,
      onEvent: handleGameEvent,
    };
    if (solo) {
      gopts.cheat = Object.assign({}, cheatState);
      game = new E.Game(pack.levels[levelIndex], gopts);
    } else if (mode === 'cop') {
      game = new M.CopGame(pack.levels[levelIndex], gopts);
    } else {
      game = new M.ThiefDuelGame(pack.levels[levelIndex], gopts);
    }
    accumulator = 0;
    setScreen('game');
    showOverlay(null);
    updateRunTag();
    refreshSoundUI();
    refreshCheatUI();
    refreshDuelBar();

    if (!solo) {
      // 双人模式开局提示目标与分工（键位常驻显示在顶部状态条里，不再重复）
      showHintFor(5.5);
    } else if (!hintShown && !opts.auto) {
      hintShown = true;
      showHintFor(6.5);
    } else {
      hideHint();
    }

    if (!opts.auto && !opts.noFullscreen) enterFullscreen();
  }

  function updateRunTag() {
    if (!pack) return;
    const tag = isDualGame(game) ? (game.mode === 'cop' ? 'POLICE · ' : 'DUEL · ') : '';
    $('runTag').textContent = `${tag}${pack.name} ${pad3(levelIndex + 1)}/${pad3(pack.count)}`;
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
      /* ---- 3.0 双人模式事件 ---- */
      case 'copSwitch':
        sound.play('copSwitch');
        showToast(`切换到 ${((data && data.index) || 0) + 1} 号警察`, 'cop', 1.1);
        break;
      case 'copSprint':
        sound.play('copSprint');
        showToast('警察冲刺！', 'cop', 0.9);
        break;
      case 'steal':
        if (data) {
          sound.play('steal');
          showToast(`P${data.to} 抢走 P${data.from} 的 1 个宝箱！`, 'steal', 1.5);
        }
        break;
      case 'duelDie':
        sound.stopFall();
        sound.play('dead');
        if (data) {
          const how = data.cause === 'brick' ? '被合拢的砖块夹住' : '被警察抓住';
          showToast(`P${data.player} ${how}${data.dropped ? '，掉落 1 个宝箱' : ''}`, 'die', 1.3);
        }
        break;
      case 'duelRespawn':
        sound.play('reborn');
        if (data && data.suicide) showToast(`P${data.player} 原地重生`, 'suicide', 1.1);
        break;
      case 'duelEnd':
        onDuelEnd(data);
        break;
      case 'respawn':
        sound.play('reborn');
        showToast(`小偷从上方重生 · 剩余 ${game.lives} 条命`, 'die', 1.3);
        break;
      default:
        break;
    }
  }

  function onLevelWin(data) {
    // 3.0 警察模式：小偷收齐金块并爬到顶行逃脱 → 只播过关音与横幅，不写单人进度
    if (game.mode === 'cop') {
      sound.play('pass');
      return;
    }
    if (game.mode === 'duel') return;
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
    if (game.mode === 'cop') {
      showDuelResult(game.summary());
      return;
    }
    if (game.mode === 'duel') return;
    if (levelIndex + 1 < pack.levels.length) {
      startGame(packId, levelIndex + 1, { score: game.score, lives: game.lives, auto: true });
    } else {
      showComplete();
    }
  }

  function onDeathDone() {
    if (appScreen !== 'game' || !game) return;
    if (game.mode === 'cop') {
      // 警察模式：AI 警察 / 自己的洞导致小偷死亡 → 交给 CopGame 扣命或判定警察胜
      game.afterThiefDeath();
      accumulator = 0;
      return;
    }
    if (game.mode === 'duel') return;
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
    if (game.mode === 'duel') {
      $('pauseInfo').textContent = `DUEL · ${pack.name} / LEVEL ${pad3(levelIndex + 1)} / ${pad3(pack.count)}`;
      $('pauseLblA').textContent = 'P1 宝箱';
      $('pauseLblB').textContent = 'P2 宝箱';
      $('pauseLblC').textContent = '剩余时间';
      $('pauseScore').textContent = pad3(game.runner.gold);
      $('pauseLives').textContent = pad3(game.runner2.gold);
      $('pauseGold').textContent = formatTime(game.timeLeft);
    } else {
      const tag = game.mode === 'cop' ? 'POLICE · ' : '';
      $('pauseInfo').textContent = `${tag}${pack.name} / LEVEL ${pad3(levelIndex + 1)} / ${pad3(pack.count)}`;
      $('pauseLblA').textContent = '得分';
      $('pauseLblB').textContent = '剩余生命';
      $('pauseLblC').textContent = '金块';
      $('pauseScore').textContent = formatScore(game.score);
      $('pauseLives').textContent = pad3(game.lives);
      $('pauseGold').textContent = `${game.collected} / ${game.totalGold}`;
    }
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
    if (isDualGame(game)) {
      startGame(packId, levelIndex, { mode: game.mode, auto: true });
    } else {
      startGame(packId, levelIndex, { score: levelStartScore, lives: levelStartLives, auto: true });
    }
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

  /* ------------------------------------------------------------------ */
  /* 3.0 双人对局结算 / 提示 / 状态条                                       */
  /* ------------------------------------------------------------------ */

  function onDuelEnd(data) {
    if (!game || !isDualGame(game)) return;
    // 延迟一小会儿再弹结算，让玩家看清最后一幕（抓到 / 洞口合拢 / 抢完宝箱）
    pendingDuelResult = { data: data || game.summary(), delay: DUEL_RESULT_DELAY };
    sound.stopFall();
  }

  function showDuelResult(data) {
    if (!game || !data) return;
    pendingDuelResult = null;
    clearInputs();
    hideHint();
    clearToast();
    sound.stopFall();

    const isCop = data.mode === 'cop';
    const title = $('duelTitle');
    const tag = isCop ? 'POLICE' : 'DUEL';
    $('duelInfo').textContent = `${tag} · ${pack.name} / LEVEL ${pad3(levelIndex + 1)} / ${pad3(pack.count)}`;
    title.classList.remove('win-cop', 'win-draw', 'win-p2');

    let noteText = '';
    let soundName = 'duelWin';
    if (isCop) {
      $('duelKicker').textContent = 'POLICE MODE';
      $('duelLblA').textContent = '金块进度';
      $('duelLblB').textContent = '剩余生命';
      $('duelValA').textContent = `${data.gold} / ${data.totalGold}`;
      $('duelValB').textContent = pad3(data.lives);
      const lives = M.COP_LIVES || 3;
      if (data.winner === 'cop') {
        title.textContent = 'COP WIN';
        title.classList.add('win-cop');
        soundName = 'copWin';
        noteText = `小偷的 ${lives} 条命全部耗尽，警察获胜！`;
      } else {
        title.textContent = 'THIEF WIN';
        soundName = 'pass';
        noteText = '小偷收齐了全部金块并爬到顶行成功逃脱，小偷获胜！';
      }
      noteText += ` 金块进度 ${data.gold}/${data.totalGold} · 得分 ${formatScore(data.score)}。`;
    } else {
      $('duelKicker').textContent = 'GOLD DUEL';
      $('duelLblA').textContent = 'P1 宝箱';
      $('duelLblB').textContent = 'P2 宝箱';
      $('duelValA').textContent = pad3(data.p1);
      $('duelValB').textContent = pad3(data.p2);
      if (data.winner === 'p1') {
        title.textContent = 'P1 WIN';
        noteText = '1 号小偷（白色）抢到了更多宝箱，P1 获胜！';
      } else if (data.winner === 'p2') {
        title.textContent = 'P2 WIN';
        title.classList.add('win-p2');
        noteText = '2 号小偷（绿色）抢到了更多宝箱，P2 获胜！';
      } else {
        title.textContent = 'DRAW';
        title.classList.add('win-draw');
        noteText = '两名小偷抢到的宝箱一样多，平局！';
      }
      noteText += data.reason === 'all' ? ' 场上的宝箱被全部抢光。' : ' 90 秒时间到。';
      noteText += ` P1 得分 ${formatScore(data.p1Score)} · P2 得分 ${formatScore(data.p2Score)}。`;
    }
    $('duelNote').textContent = noteText;

    setScreen('duel');
    showOverlay('duel');
    sound.play(soundName);
  }

  function duelAgain() {
    if (!game) {
      showTitle();
      return;
    }
    const mode = game.mode === 'duel' ? 'duel' : 'cop';
    sound.play('ui');
    startGame(packId, levelIndex, { mode, auto: true });
  }

  function showToast(text, kind, seconds) {
    duelToast.text = text;
    duelToast.kind = kind || '';
    duelToast.t = seconds || 1.3;
    renderToast();
  }

  function clearToast() {
    duelToast.t = 0;
    duelToast.text = '';
    renderToast();
  }

  function renderToast() {
    const el = $('duelToast');
    if (!el) return;
    const show = duelToast.t > 0 && appScreen === 'game' && isDualGame(game);
    if (show) {
      el.textContent = duelToast.text;
      el.dataset.kind = duelToast.kind;
    }
    el.classList.toggle('hidden', !show);
  }

  /** 双人模式状态条（DOM）：实时显示双方宝箱 / 技能冷却 / 剩余时间。 */
  /**
   * 双人模式布局：按顶部状态条的实际高度写入 --duel-reserve，
   * 让舞台整体下移并等比缩小，正好给状态条让出一条顶部黑边（不遮挡棋盘顶行出口层）。
   */
  function syncDualLayout() {
    const bar = $('duelBar');
    const body = document.body;
    if (!bar || !body.classList.contains('dual-mode') || bar.classList.contains('hidden')) {
      body.style.removeProperty('--duel-reserve');
      return;
    }
    const rect = bar.getBoundingClientRect();
    const h = Math.ceil(rect.height || 0);
    if (h > 0) body.style.setProperty('--duel-reserve', Math.ceil(rect.bottom) + 8 + 'px');
  }

  function refreshDuelBar() {
    const bar = $('duelBar');
    if (!bar) return;
    const show = appScreen === 'game' && !!game && isDualGame(game);
    if (bar._shown !== show) {
      bar._shown = show;
      bar.classList.toggle('hidden', !show);
      syncDualLayout();
    }
    if (!show) return;
    let html;
    if (game.mode === 'cop') {
      const sprint =
        game.copSprintT > 0
          ? '<b class="on">冲刺中</b>'
          : game.copSprintCd > 0
            ? `冲刺 ${game.copSprintCd.toFixed(1)}s`
            : '<b class="on">冲刺就绪</b>';
      const lives = M.COP_LIVES || 3;
      html =
        `<span class="db-chip p1"><em>P1 小偷</em>金块 <b>${game.collected}/${game.totalGold}</b> · 生命 <b>${game.lives}/${lives}</b></span>` +
        `<span class="db-chip p2"><em>P2 警察 #${game.copIndex + 1}/${game.guards.length}</em>` +
        `<span class="db-skill">${sprint}</span></span>` +
        `<span class="db-chip time"><em>剩余时间</em><b>${formatTime(game.copTimeLeft)}</b></span>` +
        `<span class="db-chip keys"><kbd>H</kbd> 切换警察 · <kbd>Space</kbd> 冲刺</span>`;
    } else {
      const sbtn = (which) => {
        const t = which === 2 ? game.runner2 : game.runner;
        const cd = t && t.suicideCd > 0 ? t.suicideCd.toFixed(1) + 's' : '';
        return (
          `<button type="button" class="db-suicide s${which}${cd ? ' cd' : ''}" data-suicide="${which}"` +
          `${cd ? ' disabled' : ''} title="立刻在随机可移动位置重生（不扣宝箱）">` +
          `${cd ? '重生 ' + cd : '重生'} <kbd>${which === 2 ? 'N' : 'B'}</kbd></button>`
        );
      };
      html =
        `<span class="db-chip p1"><em>P1 小偷</em>宝箱 <b>${pad3(game.runner.gold)}</b></span>` +
        `<span class="db-chip p2"><em>P2 小偷</em>宝箱 <b>${pad3(game.runner2.gold)}</b></span>` +
        `<span class="db-chip time"><em>剩余时间</em><b>${formatTime(game.timeLeft)}</b></span>` +
        `<span class="db-chip keys">P1 <kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> <kbd>Z</kbd><kbd>X</kbd> · P2 <kbd>I</kbd><kbd>J</kbd><kbd>K</kbd><kbd>L</kbd> <kbd>U</kbd><kbd>O</kbd></span>` +
        `<span class="db-chip suicide-chip"><em>卡住时</em>P1 ${sbtn(1)} P2 ${sbtn(2)}</span>`;
    }
    if (html !== lastDuelBarHtml) {
      lastDuelBarHtml = html;
      bar.innerHTML = html;
      syncDualLayout();
    }
  }

  function showTitle() {
    if (cheatState.on) setCheatMode(false, true);
    cheatSeqBuf = [];
    game = null;
    gameMode = 'solo';
    levelSelectMode = 'solo';
    pendingDuelResult = null;
    banner = null;
    sound.stopFall();
    clearInputs();
    hideHint();
    setScreen('title');
    clearToast();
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
    if (badge) badge.classList.toggle('hidden', !cheatState.on || isDualGame(game));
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
    settings: 'ovSettings',
    donate: 'ovDonate',
    pause: 'ovPause',
    gameover: 'ovGameover',
    complete: 'ovComplete',
    duel: 'ovDuel',
    cheat: 'ovCheat',
  };

  function showOverlay(name) {
    Object.values(OVERLAY_IDS).forEach((id) => $(id).classList.add('hidden'));
    if (name && OVERLAY_IDS[name]) {
      const ov = $(OVERLAY_IDS[name]);
      ov.classList.remove('hidden');
      // 每次打开都把弹窗/内容区的滚动位置复位（防止焦点或 scrollIntoView 把弹窗内部滚偏）
      ov.scrollTop = 0;
      ov.querySelectorAll('.modal, .level-body, .settings-body, .donate-body').forEach((n) => { n.scrollTop = 0; });
    }
    document.body.dataset.overlay = name || '';
    initPadMenuFocus();
  }

  function setScreen(s) {
    appScreen = s;
    document.body.dataset.screen = s;
    document.body.classList.toggle('dual-mode', isDualGame(game));
    const inGame = s === 'game' && !!game;
    $('toolbar').classList.toggle('hidden', !inGame);
    if (!inGame) {
      $('hint').classList.add('hidden');
      $('touch').classList.add('hidden');
    } else {
      refreshTouch();
      if (hintTimer > 0) $('hint').classList.remove('hidden');
    }
    refreshDuelBar();
    if (s !== 'game') {
      if (duelToast.t > 0 || duelToast.text) clearToast();
    } else {
      renderToast();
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
    const mode = game && game.mode;
    if (mode === 'cop') {
      hint.innerHTML = touchCapable
        ? '<b>P1 小偷</b> 偷光金块并爬到顶行逃脱即胜（3 条命）　<b>P2 警察</b> 抓一次扣 1 条命，耗光即胜　·　键位见顶部状态条'
        : '<b>P1 小偷</b> 偷光金块并爬到顶行逃脱即胜（3 条命）　<b>P2 红色警察</b> 抓一次扣 1 条命，耗光即胜　·　键位见顶部状态条';
    } else if (mode === 'duel') {
      hint.innerHTML = touchCapable
        ? '<b>P1</b> 白 vs <b>P2</b> 绿 争抢宝箱 · 90 秒内多者获胜 · 撞上对手抢 1 个 · 卡住点顶部「重生」　·　键位见顶部状态条'
        : '<b>P1 白色</b> 与 <b>P2 绿色</b> 争抢宝箱 · 90 秒内多者获胜 · 撞上对手抢 1 个 · 卡住按 <kbd>B</kbd> / <kbd>N</kbd> 重生　·　键位见顶部状态条';
    } else if (touchCapable) {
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
    const sb = $('setSound');
    if (sb) {
      sb.textContent = save.sound ? '音效 开' : '音效 关';
      sb.setAttribute('aria-pressed', save.sound ? 'true' : 'false');
      sb.classList.toggle('on', !!save.sound);
    }
  }

  /** 设置页与全屏按钮的状态同步（进入 / 退出全屏时也会调用）。 */
  function refreshFullUI() {
    const fb = $('setFull');
    if (!fb) return;
    const on = isFullscreen();
    fb.textContent = on ? '退出全屏' : '全屏显示';
    fb.setAttribute('aria-pressed', on ? 'true' : 'false');
    fb.classList.toggle('on', on);
  }

  function refreshSpeedUI() {
    const mode = E.SPEED_MODES[save.speed] || E.SPEED_MODES[2];
    const btn = $('btnSpeed');
    if (btn) {
      btn.textContent = (Math.round(mode.scale * 100) / 100) + 'X';
      btn.title = `运行速度：${mode.zh}（${mode.label}）· 按 [ / ] 调整`;
      btn.setAttribute('aria-label', btn.title);
    }
    // 暂停面板与设置页各有一组速度选择器，统一按 data-speed 同步
    document.querySelectorAll('.speed-picker [data-speed]').forEach((b) => {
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
    else if (keyDirStack.length) dir = keyDirMap1[keyDirStack[keyDirStack.length - 1]] || null;
    else if (padDir1) dir = padDir1;
    game.setInput(dir);
  }

  function applyInput2() {
    if (!game || !isDualGame(game)) return;
    let dir = null;
    if (keyDirStack2.length) dir = keyDirMap2[keyDirStack2[keyDirStack2.length - 1]] || null;
    else if (padDir2) dir = padDir2;
    game.setInput2(dir);
  }

  function clearInputs() {
    keyDirStack = [];
    keyDirStack2 = [];
    touchDirStack = [];
    padDirStacks.p1 = [];
    padDirStacks.p2 = [];
    padDir1 = null;
    padDir2 = null;
    // 注意：不清空 padPrevTokens，否则暂停时仍在按下的手柄键会被误判为新按下，导致瞬间又继续
    if (game) {
      game.setInput(null);
      if (isDualGame(game)) game.setInput2(null);
    }
    document.querySelectorAll('.tbtn.on').forEach((el) => el.classList.remove('on'));
  }

  function bindInput() {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    // 键盘或鼠标接管时撤掉手柄光标，避免两套高亮并存
    window.addEventListener('keydown', clearPadFocus);
    window.addEventListener('pointerdown', clearPadFocus, true);
    if (IN) {
      window.addEventListener('gamepadconnected', () => refreshPads());
      window.addEventListener('gamepaddisconnected', () => {
        padPrevTokens.clear();
        padDirStacks.p1 = [];
        padDirStacks.p2 = [];
        padDir1 = null;
        padDir2 = null;
        refreshPads();
      });
    }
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
      syncDualLayout();
    });
    document.addEventListener('fullscreenchange', () => {
      lastFrame = performance.now();
      refreshFullUI();
    });
    document.addEventListener('webkitfullscreenchange', refreshFullUI);
  }

  function onWindowBlur() {
    clearInputs();
    if (appScreen === 'game' && game && (game.state === 'playing' || game.state === 'intro' || game.state === 'ready')) {
      pauseGame(true);
    }
  }

  // 对局中的确认键：双人模式在 intro/ready 阶段需正式 start() 才会进入 playing（启动 90 秒倒计时）
  // 单人模式保持原有「仅跳过开场/过关动画」行为，完全不变
  function confirmGameStart() {
    if (!game) return;
    if (isDualGame(game) && (game.state === 'intro' || game.state === 'ready')) {
      sound.init();
      game.start();
      return;
    }
    if ((game.state === 'winning' || game.state === 'intro') && game.stateT > 0.4) {
      game.stateT = 999;
    }
  }

  function onKeyDown(e) {
    const code = e.code;

    // 3.1 键位捕获态：等待新按键或 Esc 取消
    if (padCapture) {
      e.preventDefault();
      if (code === 'Escape') { cancelCapture(); return; }
      if (padCapture.scope.endsWith('.keyboard') && IN.isKeyCode(code) && !IN.MODIFIER_KEYS.has(code)) {
        completeCapture(code);
      }
      return;
    }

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
      const dual = isDualGame(game);

      // 秘籍序列与秘籍快捷键只在单人模式生效（冻结单人逻辑；双人模式不启用秘籍）
      if (!dual) {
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
      }

      // 3.1 键位自定义：把键盘按键映射为玩家动作（默认与 3.0 逐项一致）
      const a1 = IN ? IN.keyPlayerActions(inputCfg, 'p1', code) : [];
      const a2 = (dual && IN) ? IN.keyPlayerActions(inputCfg, 'p2', code) : [];

      // P2 方向（双人模式）
      if (dual && game && keyDirMap2[code]) {
        e.preventDefault();
        if (!e.repeat) {
          const i = keyDirStack2.indexOf(code);
          if (i >= 0) keyDirStack2.splice(i, 1);
          keyDirStack2.push(code);
          applyInput2();
        }
        return;
      }
      // P2 动作：左/右挖坑（仅双小偷）、切换警察 / 冲刺（仅警察模式）、原地重生（仅双小偷）
      if (dual && game && a2.length) {
        e.preventDefault();
        if (!e.repeat) {
          if (a2.includes('digLeft') || a2.includes('digRight')) {
            if (game.mode === 'duel') {
              sound.init();
              game.queueDig2(a2.includes('digLeft') ? -1 : 1);
            }
          } else if (a2.includes('switchCop') && game.mode === 'cop') {
            game.copSwitch();
          } else if (a2.includes('sprint') && game.mode === 'cop' && (game.state === 'playing' || game.state === 'ready')) {
            game.copSprint();
          } else if (a2.includes('suicide') && game.mode === 'duel') {
            sound.init();
            game.suicide(2);
          }
        }
        return;
      }

      // P1 方向
      if (keyDirMap1[code]) {
        e.preventDefault();
        if (!e.repeat) {
          const i = keyDirStack.indexOf(code);
          if (i >= 0) keyDirStack.splice(i, 1);
          keyDirStack.push(code);
          applyInput();
        }
        return;
      }
      // P1 动作：左/右挖坑、原地重生（仅双小偷）
      if (a1.length && game) {
        e.preventDefault();
        if (!e.repeat) {
          if (a1.includes('digLeft') || a1.includes('digRight')) {
            game.queueDig(a1.includes('digLeft') ? -1 : 1);
            sound.init();
          } else if (a1.includes('suicide') && game.mode === 'duel') {
            sound.init();
            game.suicide(1);
          }
        }
        return;
      }
      // 通用 UI 动作（暂停 / 重开 / 确认）；KeyC 在对局中保留 3.0 行为（不触发暂停）
      const uiActs = IN ? IN.keyUIActions(inputCfg, code) : [];
      if ((uiActs.includes('pause') || uiActs.includes('back')) && code !== 'KeyC') {
        e.preventDefault();
        pauseGame(false);
        return;
      }
      if (uiActs.includes('retry')) {
        e.preventDefault();
        if (!e.repeat) restartLevel();
        return;
      }
      if (!dual && code === 'KeyL') {
        e.preventDefault();
        if (!e.repeat) openLevelSelect('game');
        return;
      }
      if (uiActs.includes('confirm') || code === 'Enter' || code === 'Space') {
        e.preventDefault();
        confirmGameStart();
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

    if (appScreen === 'duel') {
      if (code === 'Enter' || code === 'Space') {
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag !== 'BUTTON') {
          e.preventDefault();
          if (!e.repeat) duelAgain();
        }
      } else if (code === 'Escape') {
        e.preventDefault();
        if (!e.repeat) showTitle();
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
      } else if (appScreen === 'settings') {
        e.preventDefault();
        closeSettings();
      } else if (appScreen === 'donate') {
        e.preventDefault();
        closeDonate();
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
        startSoloMode();
      }
    }

    // 3.1 自定义通用键位在非对局界面的补充响应（默认键位已由上方分支处理）
    if (IN && !e.repeat) {
      for (const a of IN.keyUIActions(inputCfg, code)) {
        if (a === 'back') {
          if (appScreen === 'settings') { closeSettings(); return; }
          if (appScreen === 'donate') { closeDonate(); return; }
          if (appScreen === 'levelselect') { closeLevelSelect(); return; }
        } else if (a === 'pause' && appScreen === 'pause') {
          resumeGame(); return;
        } else if (a === 'retry' && appScreen === 'pause') {
          restartLevel(); return;
        }
      }
    }
  }

  function onKeyUp(e) {
    const code = e.code;
    if (keyDirMap1[code]) {
      const i = keyDirStack.indexOf(code);
      if (i >= 0) keyDirStack.splice(i, 1);
      applyInput();
    }
    if (keyDirMap2[code]) {
      const j = keyDirStack2.indexOf(code);
      if (j >= 0) keyDirStack2.splice(j, 1);
      applyInput2();
    }
  }

  /* ------------------------------------------------------------------ */
  /* 按钮事件                                                             */
  /* ------------------------------------------------------------------ */

  function bindUI() {
    // 首页：单人入口 / 双人两个入口 / 设置（都先进入第二页选关或设置页）
    $('btnStart').addEventListener('click', startSoloMode);
    $('btnCopMode').addEventListener('click', () => startDualMode('cop'));
    $('btnDuelMode').addEventListener('click', () => startDualMode('duel'));
    $('btnSettings').addEventListener('click', () => openSettings('title'));
    // 首页最下方：支持作者 · 请求捐助 → 直接打开捐助页（关闭时返回首页）
    $('btnHomeDonate').addEventListener('click', () => openDonate('title'));

    // 工具栏
    $('btnPause').addEventListener('click', () => pauseGame(false));
    $('btnRestart').addEventListener('click', restartLevel);
    $('btnLevels').addEventListener('click', () => openLevelSelect('game'));
    $('btnSound').addEventListener('click', toggleSound);
    $('btnSpeed').addEventListener('click', () => setSpeed((save.speed + 1) % E.SPEED_MODES.length));
    // 运行速度选择器：暂停面板与设置页各有一组，统一委托
    document.querySelectorAll('.speed-picker').forEach((picker) => {
      picker.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-speed]');
        if (btn) setSpeed(Number(btn.dataset.speed));
      });
    });
    $('btnFull').addEventListener('click', toggleFullscreen);

    // 设置页：音效 / 全屏 / 打开捐助页
    $('setSound').addEventListener('click', toggleSound);
    $('setFull').addEventListener('click', toggleFullscreen);
    $('btnOpenDonate').addEventListener('click', () => openDonate('settings'));
    document.querySelectorAll('[data-close="donate"]').forEach((b) => b.addEventListener('click', closeDonate));
    $('ovDonate').addEventListener('click', (e) => {
      if (e.target === $('ovDonate')) closeDonate();
    });

    // 双小偷模式：点击状态条里的「重生」按钮（键盘 B / N 的鼠标触屏等价物）
    $('duelBar').addEventListener('click', (e) => {
      const b = e.target.closest('[data-suicide]');
      if (!b || b.disabled || !game || game.mode !== 'duel' || appScreen !== 'game') return;
      e.preventDefault();
      sound.init();
      game.suicide(Number(b.dataset.suicide) === 2 ? 2 : 1);
    });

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
    document.querySelectorAll('[data-close="settings"]').forEach((b) => b.addEventListener('click', closeSettings));
    $('ovLevels').addEventListener('click', (e) => {
      if (e.target === $('ovLevels')) closeLevelSelect();
    });
    $('ovSettings').addEventListener('click', (e) => {
      if (e.target === $('ovSettings')) closeSettings();
    });

    // 暂停
    $('btnResume').addEventListener('click', resumeGame);
    $('btnPauseRestart').addEventListener('click', restartLevel);
    $('btnPauseHelp').addEventListener('click', () => openSettings('pause'));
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

    // 3.0 双人对局结算
    $('btnDuelAgain').addEventListener('click', duelAgain);
    $('btnDuelLevels').addEventListener('click', () => openLevelSelect('duel'));
    $('btnDuelTitle').addEventListener('click', showTitle);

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

    if (IN) bindPadUI();
  }

  /* ------------------------------------------------------------------ */
  /* 3.1 手柄控制与自定义键位设置页                                        */
  /* ------------------------------------------------------------------ */

  function shortPadName(id) {
    return String(id || '').replace(/\s*\(STANDARD GAMEPAD.*$/i, '').replace(/\s*\(Vendor:.*$/i, '').slice(0, 26);
  }

  function getActivePads() {
    let raw = [];
    try { raw = Array.from(navigator.getGamepads ? navigator.getGamepads() : []); } catch (e) { raw = []; }
    const pads = raw.filter((p) => p && p.connected);
    // WebHID 打开 DualSense 后 Chrome 常会同时暴露标准 Gamepad 接口；
    // 此时只使用原生 standard mapping，避免同一只手柄被重复计为两只。
    const nativeDualSense = pads.some((p) => /054c|0ce6|dualsense/i.test(String(p.id || '')));
    const hid = (!nativeDualSense && window.LodeHidPad) ? window.LodeHidPad.getPads() : [];
    for (const p of hid) {
      p.index = pads.length ? Math.max(...pads.map((x) => x.index)) + 1 : 0;
      pads.push(p);
    }
    return pads;
  }

  function refreshPads() {
    if (!IN) return;
    padsCache = getActivePads();
    const active = new Set(padsCache.map((p) => p.index));
    for (const k of [...padPrevTokens.keys()]) if (!active.has(k)) padPrevTokens.delete(k);
    const dot = $('padStatusDot');
    const txt = $('padStatusText');
    if (dot && txt) {
      dot.classList.toggle('on', padsCache.length > 0);
      txt.textContent = padsCache.length
        ? `已连接 ${padsCache.length} 只手柄：${padsCache.map((p) => '#' + (p.index + 1) + ' ' + shortPadName(p.id)).join(' · ')}`
        : '未检测到手柄 / No gamepad · 连接后按任意键唤醒';
      txt.classList.toggle('hid-on', padsCache.some((p) => /WebHID/.test(p.id)));
    }
    if (appScreen === 'settings') renderPadPanel();
  }

  function showPadConflict(msg) {
    const el = $('padConflict');
    if (!el) return;
    if (msg) { el.textContent = msg; el.classList.remove('hidden'); }
    else el.textContent = '';
  }

  function detectPreset() {
    const a = inputCfg.assignments;
    if (a.p1 === 'keyboard' && a.p2 === 'keyboard') return 'keyboard';
    if (/^pad:/.test(a.p1) && /^pad:/.test(a.p2) && a.p1 !== a.p2) return 'dualpad';
    if (/^pad:/.test(a.p1) && a.p2 === 'keyboard') return 'pad1key';
    if (a.p1 === 'keyboard' && /^pad:/.test(a.p2)) return 'key1pad';
    return '';
  }

  function renderPadPanel() {
    if (!IN || !$('padPanel')) return;
    const res = IN.resolveAssignments(inputCfg, padsCache);
    const preset = detectPreset();
    document.querySelectorAll('#padPresets [data-preset]').forEach((b) => {
      const n = b.dataset.preset;
      b.classList.toggle('on', n === preset);
      b.disabled = (n === 'dualpad' && padsCache.length < 2) ||
        ((n === 'pad1key' || n === 'key1pad') && padsCache.length < 1);
    });

    for (const who of ['p1', 'p2']) {
      const upper = who.toUpperCase();
      const host = $('padAssign' + upper);
      if (host) {
        host.innerHTML = '';
        const opts = [{ value: 'keyboard', label: '键盘' }];
        if (who === 'p1') opts.push({ value: 'auto', label: '自动（首只手柄）' });
        padsCache.forEach((p, i) => opts.push({ value: 'pad:' + p.index, label: '手柄 ' + (i + 1) + ' · ' + shortPadName(p.id) }));
        for (const o of opts) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'opt-btn pad-opt' + (inputCfg.assignments[who] === o.value ? ' on' : '');
          b.dataset.assign = o.value;
          b.textContent = o.label;
          b.title = o.label;
          host.appendChild(b);
        }
      }
      const tag = $('pad' + upper + 'Tag');
      if (tag) {
        const pi = res[who].device === 'gamepad' ? padsCache.findIndex((p) => p.index === res[who].padIndex) : -1;
        tag.textContent = pi >= 0 ? '手柄 ' + (pi + 1) + (res[who].fallback ? '（已回退）' : '') : '键盘';
      }
      const tabs = $('padTabs' + upper);
      if (tabs) tabs.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.tab === padEdit[who]));
      const list = $('padBind' + upper);
      if (list) {
        list.innerHTML = '';
        const scope = who + '.' + padEdit[who];
        for (const a of IN.PLAYER_ACTIONS) {
          const row = document.createElement('div');
          row.className = 'pad-bind-row';
          const sp = document.createElement('span');
          sp.textContent = IN.ACTION_LABELS[a].zh;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'pad-bind-btn';
          btn.dataset.scope = scope;
          btn.dataset.action = a;
          btn.textContent = IN.bindingLabel(inputCfg, scope, a);
          btn.title = IN.ACTION_LABELS[a].zh + ' / ' + IN.ACTION_LABELS[a].en;
          row.appendChild(sp);
          row.appendChild(btn);
          list.appendChild(row);
        }
      }
    }

    const uiTabs = $('padTabsUI');
    if (uiTabs) uiTabs.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.tab === padEdit.ui));
    const uiList = $('padBindUI');
    if (uiList) {
      uiList.innerHTML = '';
      const scope = 'ui.' + padEdit.ui;
      for (const a of IN.UI_ACTIONS) {
        const row = document.createElement('div');
        row.className = 'pad-bind-row';
        const sp = document.createElement('span');
        sp.textContent = IN.ACTION_LABELS[a].zh;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pad-bind-btn';
        btn.dataset.scope = scope;
        btn.dataset.action = a;
        btn.textContent = IN.bindingLabel(inputCfg, scope, a);
        btn.title = IN.ACTION_LABELS[a].zh + ' / ' + IN.ACTION_LABELS[a].en;
        row.appendChild(sp);
        row.appendChild(btn);
        uiList.appendChild(row);
      }
    }

    const hint = $('padCaptureHint');
    if (hint) {
      if (padCapture) {
        hint.classList.remove('hidden');
        hint.textContent = padCapture.scope.endsWith('.gamepad')
          ? `等待手柄输入「${IN.ACTION_LABELS[padCapture.action].zh}」… 按手柄按钮 / 十字键，Esc 取消`
          : `等待键盘输入「${IN.ACTION_LABELS[padCapture.action].zh}」… 按新按键，Esc 取消`;
      } else hint.classList.add('hidden');
    }
  }

  function startCapture(btn) {
    if (!IN || !btn || !btn.dataset.scope || !btn.dataset.action) return;
    padCapture = { scope: btn.dataset.scope, action: btn.dataset.action, btn: null };
    showPadConflict('');
    renderPadPanel();
    const next = document.querySelector(`.pad-bind-btn[data-scope="${padCapture.scope}"][data-action="${padCapture.action}"]`);
    if (next) { padCapture.btn = next; next.classList.add('capturing'); next.textContent = '请按键…'; }
    sound.play('ui');
  }

  function cancelCapture() {
    padCapture = null;
    renderPadPanel();
  }

  function completeCapture(token) {
    if (!padCapture || !IN) return;
    const scope = padCapture.scope;
    const action = padCapture.action;
    const conflicts = IN.findConflict(inputCfg, scope, action, token);
    inputCfg = IN.setBinding(inputCfg, scope, action, token);
    IN.saveSettings(null, inputCfg);
    rebuildKeyDirMaps();
    padCapture = null;
    renderPadPanel();
    const label = IN.tokenLabel(token, scope.endsWith('.keyboard') ? 'keyboard' : 'gamepad');
    if (conflicts.length) {
      const names = conflicts.map((a) => IN.ACTION_LABELS[a].zh).join('、');
      showPadConflict(`「${label}」原先绑定在「${names}」，已自动解除该处绑定。`);
      window.setTimeout(() => { if (!padCapture) showPadConflict(''); }, 5000);
    } else showPadConflict('');
    sound.play('ui');
  }

  function applyPadPreset(name) {
    if (!IN || !padsCache.length) return;
    const first = padsCache[0].index;
    let a;
    if (name === 'dualpad') {
      if (padsCache.length < 2) return;
      a = { p1: 'pad:' + first, p2: 'pad:' + padsCache[1].index };
    } else if (name === 'pad1key') a = { p1: 'pad:' + first, p2: 'keyboard' };
    else if (name === 'key1pad') a = { p1: 'keyboard', p2: 'pad:' + first };
    else a = { p1: 'keyboard', p2: 'keyboard' };
    inputCfg = IN.clone(inputCfg);
    inputCfg.assignments = a;
    IN.saveSettings(null, inputCfg);
    padEdit.p1 = a.p1 === 'keyboard' ? 'keyboard' : 'gamepad';
    padEdit.p2 = a.p2 === 'keyboard' ? 'keyboard' : 'gamepad';
    padDirStacks.p1 = []; padDirStacks.p2 = [];
    padDir1 = null; padDir2 = null;
    applyInput(); applyInput2();
    showPadConflict('');
    renderPadPanel();
    sound.play('ui');
  }

  function setPadAssignment(who, value) {
    if (!IN || !IN.isValidAssignment(value, who)) return;
    inputCfg = IN.clone(inputCfg);
    inputCfg.assignments[who] = value;
    IN.saveSettings(null, inputCfg);
    padEdit[who] = value === 'keyboard' ? 'keyboard' : 'gamepad';
    padDirStacks[who] = [];
    if (who === 'p1') { padDir1 = null; applyInput(); }
    else { padDir2 = null; applyInput2(); }
    renderPadPanel();
    sound.play('ui');
  }

  function bindPadUI() {
    $('btnPadRefresh').addEventListener('click', () => { refreshPads(); sound.play('ui'); });
    const hidBtn = $('btnHidConnect');
    if (hidBtn && window.LodeHidPad) {
      hidBtn.addEventListener('click', async () => {
        hidBtn.disabled = true;
        hidBtn.textContent = '连接中…';
        const ok = await window.LodeHidPad.connect();
        hidBtn.disabled = false;
        hidBtn.textContent = ok ? '已连接 ✓' : '连接 PS5 手柄';
        refreshPads();
        sound.play(ok ? 'start' : 'ui');
      });
      window.LodeHidPad.onStatus(() => {
        refreshPads();
        const h = window.LodeHidPad.getStatus();
        const txt = $('padStatusText');
        if (txt && h.status === 'connected') txt.classList.add('hid-on');
        else if (txt) txt.classList.remove('hid-on');
      });
      window.LodeHidPad.autoConnect().then((ok) => {
        if (ok) {
          if (hidBtn) hidBtn.textContent = '已连接 ✓';
          refreshPads();
        }
      });
    }
    $('btnPadReset').addEventListener('click', () => {
      inputCfg = IN.resetBindings(inputCfg);
      IN.saveSettings(null, inputCfg);
      rebuildKeyDirMaps();
      showPadConflict('');
      renderPadPanel();
      sound.play('ui');
    });
    $('padPresets').addEventListener('click', (e) => {
      const b = e.target.closest('[data-preset]');
      if (b && !b.disabled) applyPadPreset(b.dataset.preset);
    });
    $('padAssignP1').addEventListener('click', (e) => {
      const b = e.target.closest('[data-assign]');
      if (b) setPadAssignment('p1', b.dataset.assign);
    });
    $('padAssignP2').addEventListener('click', (e) => {
      const b = e.target.closest('[data-assign]');
      if (b) setPadAssignment('p2', b.dataset.assign);
    });
    $('padPanel').addEventListener('click', (e) => {
      const tabHost = e.target.closest('.pad-tabs');
      if (tabHost) {
        const b = e.target.closest('button[data-tab]');
        if (b) {
          if (tabHost.id === 'padTabsP1') padEdit.p1 = b.dataset.tab;
          else if (tabHost.id === 'padTabsP2') padEdit.p2 = b.dataset.tab;
          else if (tabHost.id === 'padTabsUI') padEdit.ui = b.dataset.tab;
          renderPadPanel();
        }
        return;
      }
      const bindBtn = e.target.closest('.pad-bind-btn[data-scope]');
      if (bindBtn) startCapture(bindBtn);
    });
  }

  function activeMenuButtons() {
    const overlay = document.querySelector('.overlay:not(.hidden)');
    if (!overlay) return [];
    return [...overlay.querySelectorAll('button')].filter((b) =>
      !b.disabled && b.offsetParent !== null && b.getBoundingClientRect().width > 0);
  }

  function clearPadFocus() {
    if (padFocusEl) padFocusEl.classList.remove('pad-focus');
    padFocusEl = null;
  }

  function padMenuFocus(el) {
    if (!el) return;
    if (padFocusEl && padFocusEl !== el) padFocusEl.classList.remove('pad-focus');
    padFocusEl = el;
    el.classList.add('pad-focus');
    try { el.focus({ preventScroll: true }); } catch (_) { el.focus(); }
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function initPadMenuFocus() {
    clearPadFocus();
    if (typeof getActivePads !== 'function' || !getActivePads().length) return;
    const overlay = document.querySelector('.overlay:not(.hidden)');
    if (!overlay) return;
    const btns = activeMenuButtons();
    if (!btns.length) return;
    const preferred = (appScreen === 'pause' && $('btnResume')) ||
      btns.find((b) => b.classList.contains('btn-primary')) ||
      btns.find((b) => /继续|开始|RESUME|START|PLAY/.test(b.textContent)) ||
      btns[0];
    padMenuFocus(preferred);
  }

  function padMenuNav(dir) {
    if (padCapture) return;
    const btns = activeMenuButtons();
    if (!btns.length) return;
    const cur = (padFocusEl && btns.includes(padFocusEl)) ? padFocusEl
      : (btns.includes(document.activeElement) ? document.activeElement : null);
    if (!cur) { padMenuFocus(btns[0]); sound.play('ui'); return; }
    const cr = cur.getBoundingClientRect();
    const cx = cr.left + cr.width / 2, cy = cr.top + cr.height / 2;
    let best = null, bestScore = Infinity;
    for (const b of btns) {
      if (b === cur) continue;
      const r = b.getBoundingClientRect();
      const dx = (r.left + r.width / 2) - cx, dy = (r.top + r.height / 2) - cy;
      let primary, perp;
      if (dir === 'up') { primary = -dy; perp = Math.abs(dx); }
      else if (dir === 'down') { primary = dy; perp = Math.abs(dx); }
      else if (dir === 'left') { primary = -dx; perp = Math.abs(dy); }
      else { primary = dx; perp = Math.abs(dy); }
      if (primary < 6) continue;
      const score = primary + perp * 2.2;
      if (score < bestScore) { bestScore = score; best = b; }
    }
    if (!best) {
      const idx = btns.indexOf(cur);
      const step = (dir === 'down' || dir === 'right') ? 1 : -1;
      best = btns[(idx + step + btns.length) % btns.length];
    }
    padMenuFocus(best);
    sound.play('ui');
  }

  function padMenuConfirm() {
    if (padCapture) return;
    const btns = activeMenuButtons();
    const el = (padFocusEl && btns.includes(padFocusEl)) ? padFocusEl
      : (btns.includes(document.activeElement) ? document.activeElement : btns[0]);
    if (el) { padMenuFocus(el); el.click(); return; }
    if (appScreen === 'title') startSoloMode();
    else if (appScreen === 'game') confirmGameStart();
  }

  function handlePadBack() {
    if (appScreen === 'settings') closeSettings();
    else if (appScreen === 'donate') closeDonate();
    else if (appScreen === 'levelselect') closeLevelSelect();
    else if (appScreen === 'pause') resumeGame();
    else if (appScreen === 'cheat') closeCheatPanel();
    else if (appScreen === 'duel') showTitle();
  }

  function dispatchPadGameAction(who, action) {
    if (!game) return;
    const n = who === 'p2' ? 2 : 1;
    if (action === 'digLeft' || action === 'digRight') {
      const d = action === 'digLeft' ? -1 : 1;
      sound.init();
      if (n === 2) { if (game.mode === 'duel') game.queueDig2(d); }
      else game.queueDig(d);
    } else if (action === 'switchCop' && n === 2 && game.mode === 'cop') {
      game.copSwitch();
    } else if (action === 'sprint' && n === 2 && game.mode === 'cop' && (game.state === 'playing' || game.state === 'ready')) {
      game.copSprint();
    } else if (action === 'suicide' && game.mode === 'duel') {
      sound.init();
      game.suicide(n);
    }
  }

  function updatePadTest(pads, res) {
    const el = $('padTestText');
    if (!el) return;
    let txt = '—';
    if (pads.length) {
      txt = pads.map((p) => {
        const t = IN.padTokens(p);
        const owner = res.p1.device === 'gamepad' && res.p1.padIndex === p.index ? 'P1'
          : res.p2.device === 'gamepad' && res.p2.padIndex === p.index ? 'P2' : '空闲';
        const dirs = [...t].filter((x) => x.startsWith('AXIS_') || x.startsWith('DPAD_')).map((x) => IN.tokenLabel(x, 'gamepad')).slice(0, 2);
        const pressed = [...t].filter((x) => !x.startsWith('AXIS_') && !x.startsWith('DPAD_')).map((x) => IN.tokenLabel(x, 'gamepad')).slice(0, 6);
        return `${owner} #${p.index + 1}${dirs.length ? ' [' + dirs.join(',') + ']' : ''}${pressed.length ? ' ' + pressed.join(',') : ''}`;
      }).join('  |  ');
    }
    if (txt !== padTestLast) { padTestLast = txt; el.textContent = txt; }
  }

  function pollGamepads() {
    if (!IN) return;
    const pads = getActivePads();
    const sig = pads.map((p) => p.index + ':' + p.id).join('|');
    if (sig !== padStatusLast) { padStatusLast = sig; refreshPads(); }
    const res = IN.resolveAssignments(inputCfg, pads);
    const dirEdges = [];
    const uiActions = new Set();
    let confirmEdge = false;

    for (const pad of pads) {
      const tokens = IN.padTokens(pad);
      const prev = padPrevTokens.get(pad.index) || new Set();
      const edges = [...tokens].filter((t) => !prev.has(t));
      padPrevTokens.set(pad.index, tokens);

      if (padCapture && padCapture.scope.endsWith('.gamepad')) {
        const hit = edges.find((t) => IN.isPadToken(t));
        if (hit) { completeCapture(hit); return; } // 本帧不再把绑定按键当成游戏/菜单输入
      }

      const owners = [];
      if (res.p1.device === 'gamepad' && res.p1.padIndex === pad.index) owners.push('p1');
      if (res.p2.device === 'gamepad' && res.p2.padIndex === pad.index) owners.push('p2');
      for (const who of owners) {
        const map = inputCfg.bindings[who].gamepad;
        const stack = padDirStacks[who];
        const tokenToDir = Object.create(null);
        for (const d of IN.DIRECTIONS) for (const t of (map[d] || [])) tokenToDir[t] = d;
        for (let i = stack.length - 1; i >= 0; i--) if (!tokens.has(stack[i]) || !tokenToDir[stack[i]]) stack.splice(i, 1);
        for (const t of edges) if (tokenToDir[t]) stack.push(t);
        const dir = IN.dirFromStack(stack, map, pad.axes);
        if (who === 'p1' && dir !== padDir1) { padDir1 = dir; applyInput(); }
        if (who === 'p2' && dir !== padDir2) { padDir2 = dir; applyInput2(); }
        if (appScreen === 'game' && game && edges.length) {
          for (const a of IN.padPlayerActions(inputCfg, who, new Set(edges))) dispatchPadGameAction(who, a);
        }
      }

      if (edges.length) {
        const u = IN.padUIActions(inputCfg, new Set(edges));
        if (appScreen === 'game') {
          if (u.has('pause')) uiActions.add('pause');
          if (u.has('confirm')) confirmEdge = true;
        } else {
          for (const a of u) {
            uiActions.add(a);
            if (a === 'confirm') confirmEdge = true;
          }
          for (const t of edges) {
            const d = IN.dirFromStack([t], inputCfg.bindings.p1.gamepad, pad.axes);
            if (d) dirEdges.push(d);
          }
        }
      }
    }
    if (res.p1.device !== 'gamepad' && padDir1) { padDir1 = null; applyInput(); }
    if (res.p2.device !== 'gamepad' && padDir2) { padDir2 = null; applyInput2(); }
    for (const d of dirEdges) padMenuNav(d);
    if (confirmEdge) padMenuConfirm();
    if (uiActions.has('pause')) {
      if (appScreen === 'game') pauseGame(false);
      else if (appScreen === 'pause') resumeGame();
    }
    if (uiActions.has('back')) handlePadBack();
    if (uiActions.has('retry') && (appScreen === 'game' || appScreen === 'pause')) restartLevel();
    updatePadTest(pads, res);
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
    if (st === 'dead') return { progress: 1 };
    if (st === 'won') return { progress: game.mode === 'cop' ? 0 : 1 };
    return { progress: 0 };
  }

  function drawScene() {
    if (appScreen === 'game' && game) {
      renderer.render(game, { time: uiTime, wipe: currentWipe() });
    } else if (game && (appScreen === 'pause' || appScreen === 'settings' || appScreen === 'donate' || appScreen === 'levelselect' || appScreen === 'cheat' || appScreen === 'duel')) {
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
    if (IN) pollGamepads();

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
      // 3.0 双人对局结束：短暂延迟后弹出结算面板
      if (pendingDuelResult) {
        pendingDuelResult.delay -= dt;
        if (pendingDuelResult.delay <= 0) {
          const data = pendingDuelResult.data;
          pendingDuelResult = null;
          showDuelResult(data);
        }
      }
      if (appScreen === 'game') {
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
        if (duelToast.t > 0) {
          duelToast.t -= dt;
          if (duelToast.t <= 0) {
            duelToast.t = 0;
            renderToast();
          }
        }
        refreshDuelBar();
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

  if (IN) {
    window.LODE_PAD = {
      getState: () => ({
        config: IN.clone(inputCfg),
        pads: padsCache.slice(),
        resolved: IN.resolveAssignments(inputCfg, padsCache),
        capture: padCapture ? { scope: padCapture.scope, action: padCapture.action } : null,
        padDir1, padDir2,
        screen: appScreen,
      }),
      refresh: refreshPads,
      getGame: () => game,
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
