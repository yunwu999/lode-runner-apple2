/*
 * LODE RUNNER · APPLE II TRIBUTE — 核心玩法引擎
 *
 * 纯逻辑实现，不依赖 DOM，可在浏览器或 Node 中运行。
 * 规则与手感参考：
 *   - Simon Hung / LodeRunner_TotalRecall（关卡与原始规则）
 *   - Viacheslav Chimishuk / loderunner-ng（C 语言重制，物理与守卫 AI 说明）
 *   - Marcelo Lv Cabral / Lode-Runner-Roku（Apple II 版对照）
 *
 * 坐标约定：
 *   地图 28 列 × 16 行，每格 10×11 逻辑像素（Apple II 原版 280×192 画面）。
 *   实体的 x/y 是“中心所在的格子”，ox/oy 是中心相对格子中心的偏移（单位：格）。
 *   渲染时左上角 = ((x + ox) * 10, (y + oy) * 11)。
 */
(function (root) {
  'use strict';

  const COLS = 28;
  const ROWS = 16;
  const TILE = 10; // 逻辑像素：格宽 10、格高 11（与 Apple II 原版 280×192 画面一致）
  const TILE_H = 11;

  // 原版速度（TotalRecall ver1 / NORMAL：23Hz tick，每 tick 移动 8 基础像素；
  // 基础格 40×44 像素 → 水平 4.6 格/秒、垂直 4.18 格/秒，
  // 守卫按原版 movePolicy 表随守卫数量减速）
  const TICK_FPS = 23;
  const BASE_TILE_W = 40;
  const BASE_TILE_H = 44;
  const BASE_MOVE = 8;
  const PLAYER_SPEED_X = (TICK_FPS * BASE_MOVE) / BASE_TILE_W; // 4.6 格/秒
  const PLAYER_SPEED_Y = (TICK_FPS * BASE_MOVE) / BASE_TILE_H; // ≈4.1818 格/秒
  const GUARD_STEP = 0.07; // 守卫单步（格），对应原版每 tick 8/40 格
  const GUARD_STEP_Y = GUARD_STEP * (PLAYER_SPEED_Y / PLAYER_SPEED_X);

  // TotalRecall movePolicy[guardCount] 的每守卫平均移动概率
  const GUARD_POLICY = [
    0,
    2 / 3,   // 1 守卫：[0, 1, 1]
    1 / 2,   // 2 守卫：[1, 1, 1, 1, 1, 1] / 2
    4 / 9,   // 3 守卫：[1, 2, 1, 1, 2, 1] / 18
    5 / 12,  // 4 守卫：[1, 2, 2, 1, 2, 2] / 24
    2 / 5,   // 5 守卫：[2, 2, 2, 2, 2, 2] / 30
    1 / 3,   // 6 守卫：[2, 2, 3, 2, 2, 3] / 36
    1 / 3,   // 7 守卫：[2, 3, 3, 2, 3, 3] / 42
    3 / 8,   // 8 守卫：[3, 3, 3, 3, 3, 3] / 48
    10 / 27, // 9 守卫：[3, 3, 4, 3, 3, 4] / 54
    2 / 5,   // 10 守卫：[3, 4, 4, 3, 4, 4] / 60
    4 / 11,  // 11 守卫：[4, 4, 4, 4, 4, 4] / 66
  ];

  function guardSpeedFactor(count) {
    return GUARD_POLICY[clamp(count, 1, GUARD_POLICY.length - 1)] || 0.36;
  }

  // 速度档位：对应 TotalRecall speedMode = [14, 18, 23, 29, 35] FPS，23 为原版 NORMAL
  const SPEED_MODES = [14, 18, 23, 29, 35].map((fps, index) => ({
    index,
    fps,
    scale: fps / TICK_FPS,
    label: ['VERY SLOW', 'SLOW', 'NORMAL', 'FAST', 'VERY FAST'][index],
    zh: ['极慢', '慢速', '原版', '快速', '极快'][index],
  }));

  // 计时（原版 NORMAL 档，秒）
  const INTRO_TIME = 0.45;
  // 挖洞动画：TotalRecall AI>=3 的 11 步帧序列（帧 2/4/6 各重复一次形成停顿），
  // 每个主 tick（23Hz）推进一步，共 11/23 ≈ 0.478 秒。
  const DIG_FRAME_SEQ = [0, 1, 2, 2, 3, 4, 4, 5, 6, 6, 7];
  const DIG_TIME = DIG_FRAME_SEQ.length / TICK_FPS;
  // 2.4：由 4.0 秒延长至 6.0 秒（挖洞开始到砖块复原的总时长 +2 秒），
  // 保证绕路拾取金块后仍能从原洞口返回，不会在回来前合拢（第 19 关等）。
  const HOLE_OPEN_TIME = 6.0;
  const HOLE_FILL_TIME = 0.45;
  // 2.6：主角开始下落或从梯子横跳离开时，开启短暂的碰撞保护宽限，
  // 覆盖下落帧、擦身帧和落地那一帧，避免贴着梯子的守卫反手抓人。
  const FALL_GRACE = 0.28;
  // 守卫困坑晃动：TotalRecall AI v4（默认）shakeTime = [51,3,3,3,3,3]，
  // 共 66 tick = 66/23 ≈ 2.87 秒（源码注释：为还原 Apple II 原版，让跑者能连挖三坑穿过三个守卫）。
  const TRAP_SHAKE_TICKS = [51, 3, 3, 3, 3, 3];
  const TRAP_TIME = TRAP_SHAKE_TICKS.reduce((a, b) => a + b, 0) / TICK_FPS;
  const REBORN_TIME = 1.0;
  const DEATH_TIME = 0.65;
  const WIN_TIME = 4.4; // 原版过关横幅翻转动画约 3.66 秒，之后短暂停顿

  // 计分
  const SCORE_GOLD = 250;
  const SCORE_TRAP = 75;
  const SCORE_BURIED = 75;
  const SCORE_CLEAR = 1500;

  // 秘籍模式（2.2）：上上下下左右左右 B A（经典 Konami 码；末尾多按 B A 也兼容）
  const CHEAT_SEQ = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a'];
  // 进入秘籍模式时默认开启「弹开」：碰到守卫不会死，而是把守卫弹飞并眩晕
  const CHEAT_DEFAULT = {
    on: false,
    ghost: false,    // 穿敌：守卫碰不到你
    bounce: true,    // 弹开：碰到守卫把它弹飞眩晕，自己被弹开
    noclip: false,   // 穿墙：可穿过砖块/实心墙，在墙里不会被夹死
    bigdig: false,   // 大洞：一次凿开 3×3 的砖
    freeze: false,   // 冻结：守卫原地不动
    immortal: false, // 不死：掉命后生命不减
  };
  const BOUNCE_DIST = 4; // 守卫被弹开的格数上限
  const BOUNCE_STUN = 2.0; // 守卫被弹开后的眩晕时间（秒）
  const BOUNCE_CD = 0.4; // 弹开冷却，避免同一帧反复触发

  /** 最近按下的按键里，末尾是否正好凑齐秘籍序列。 */
  function isCheatSequence(keys) {
    if (!keys || keys.length < CHEAT_SEQ.length) return false;
    const off = keys.length - CHEAT_SEQ.length;
    for (let i = 0; i < CHEAT_SEQ.length; i++) {
      if (keys[off + i] !== CHEAT_SEQ[i]) return false;
    }
    return true;
  }

  const KEY_DIRS = ['left', 'right', 'up', 'down'];
  const RIGHT_LOOKING = { right: true, climbR: true, fallR: true };

  function lookingRight(state) {
    return !!RIGHT_LOOKING[state];
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  class Game {
    constructor(rows, opts) {
      opts = opts || {};
      this.rows = rows;
      this.score = opts.score || 0;
      this.lives = opts.lives == null ? 5 : opts.lives;
      this.onEvent = opts.onEvent || function () {};
      this.rng = opts.rng || Math.random;
      this.levelNumber = opts.levelNumber || 1;
      this.levelName = opts.levelName || '';
      this.speedIndex = clamp(opts.speedIndex == null ? 2 : opts.speedIndex, 0, SPEED_MODES.length - 1);
      this.speedScale = SPEED_MODES[this.speedIndex].scale;

      this.inputKey = null;
      this.digBuffer = null;
      this.time = 0;
      // 秘籍状态跨关卡保留（由 main.js 保存并在新建 Game 时传入），死亡重开本关也不清空
      this.cheat = Object.assign({}, CHEAT_DEFAULT, opts.cheat || {});
      this.bounceCd = 0;

      this.resetLevel();
    }

    /* ------------------------------------------------------------------ */
    /* 初始化 / 重置                                                        */
    /* ------------------------------------------------------------------ */

    resetLevel() {
      this.state = 'intro';
      this.stateT = 0;
      this.time = 0;
      this.deathCause = null;
      this.winBonus = 0;
      this.digBuffer = null;
      this.bounceCd = 0;

      this.base = [];
      this.cur = [];
      this.golds = [];
      this.guards = [];
      this.holes = new Map();
      this.collected = 0;
      this.lostGold = 0;
      this.totalGold = 0;
      this.exitOpen = false;

      let sx = 1;
      let sy = ROWS - 2;

      for (let y = 0; y < ROWS; y++) {
        const baseRow = [];
        const curRow = [];
        const row = this.rows[y] || '';
        for (let x = 0; x < COLS; x++) {
          const ch = row[x] || ' ';
          let base = ch;
          let cur = ch;
          switch (ch) {
            case '$':
              this.golds.push({ x, y, visible: true, lost: false });
              this.totalGold++;
              base = ' ';
              cur = ' ';
              break;
            case '0':
              this.guards.push(this._makeGuard(x, y));
              base = ' ';
              cur = ' ';
              break;
            case '&':
              sx = x;
              sy = y;
              base = ' ';
              cur = ' ';
              break;
            case 'S':
              base = 'S';
              cur = ' ';
              break;
            case '#':
            case '@':
            case 'H':
            case '-':
            case 'X':
              break;
            default:
              base = ' ';
              cur = ' ';
          }
          baseRow.push(base);
          curRow.push(cur);
        }
        this.base.push(baseRow);
        this.cur.push(curRow);
      }

      this.runner = {
        x: sx,
        y: sy,
        ox: 0,
        oy: 0,
        state: 'stop',
        face: 1,
        animT: 0,
        moving: false,
        digDir: 0,
        digT: 0,
        fallGrace: 0, // 2.6：下落 / 从梯子侧跳下后的碰撞保护宽限（秒）
        dead: false,
      };
    }

    _makeGuard(x, y) {
      return {
        x,
        y,
        ox: 0,
        oy: 0,
        state: 'left',
        animT: 0,
        moving: false,
        hole: false,
        holey: -1,
        gold: null,
        goldTimer: 0,
        trapT: 0,
        rebornT: 0,
        hidden: false,
        acc: 0,
        stunT: 0,
      };
    }

    /* ------------------------------------------------------------------ */
    /* 地图查询                                                             */
    /* ------------------------------------------------------------------ */

    inBounds(x, y) {
      return x >= 0 && x < COLS && y >= 0 && y < ROWS;
    }

    /** 当前实际阻挡/可通行类型；越界当作实心砖。 */
    tile(x, y) {
      if (!this.inBounds(x, y)) return '@';
      return this.cur[y][x];
    }

    baseTile(x, y) {
      if (!this.inBounds(x, y)) return '@';
      return this.base[y][x];
    }

    /** 被挖开的砖块（含正在挖/合拢） */
    isHole(x, y) {
      return this.inBounds(x, y) && this.base[y][x] === '#' && this.cur[y][x] === ' ';
    }

    holeAt(x, y) {
      return this.holes.get(y * COLS + x) || null;
    }

    /** 可走入的格子：空、梯子、绳索。假砖 X 横向不可入。 */
    canMove(x, y) {
      if (!this.inBounds(x, y)) return false;
      const t = this.cur[y][x];
      return t === ' ' || t === 'H' || t === '-';
    }

    emptyLike(x, y) {
      return this.inBounds(x, y) && this.cur[y][x] === ' ';
    }

    /** 跑者能否进入该格：平时按 canMove；秘籍「穿墙」时只要不出界都能进。 */
    _canEnter(x, y) {
      if (this.isCheat('noclip')) return this.inBounds(x, y);
      return this.canMove(x, y);
    }

    guardAt(x, y, exclude) {
      for (let i = 0; i < this.guards.length; i++) {
        const g = this.guards[i];
        if (g !== exclude && !g.hidden && g.x === x && g.y === y) return g;
      }
      return null;
    }

    goldAt(x, y) {
      for (let i = 0; i < this.golds.length; i++) {
        const g = this.golds[i];
        if (g.visible && !g.lost && g.x === x && g.y === y) return g;
      }
      return null;
    }

    /** 供渲染/测试使用的实体中心（格坐标）。 */
    entityPos(e) {
      return { x: e.x + e.ox + 0.5, y: e.y + e.oy + 0.5 };
    }

    emit(type, data) {
      try {
        this.onEvent(type, data || {});
      } catch (err) {
        // 事件回调不应影响模拟
        if (typeof console !== 'undefined') console.error('[event handler]', err);
      }
    }

    /* ------------------------------------------------------------------ */
    /* 外部输入                                                             */
    /* ------------------------------------------------------------------ */

    setInput(dir) {
      const valid = KEY_DIRS.indexOf(dir) >= 0;
      this.inputKey = valid ? dir : null;
      // 关卡开场（intro → ready）等待玩家第一次有效方向输入后才正式开始
      if (valid) this._wake();
    }

    setSpeed(index) {
      this.speedIndex = clamp(Math.round(index), 0, SPEED_MODES.length - 1);
      this.speedScale = SPEED_MODES[this.speedIndex].scale;
      return SPEED_MODES[this.speedIndex];
    }

    queueDig(dir) {
      if (this.state === 'ready') this._wake();
      if (this.state !== 'playing') return;
      this.digBuffer = { dir: dir < 0 ? -1 : 1, ttl: 0.18 };
    }

    /* 开始本关：由有效游戏输入（方向 / 挖坑）触发，测试也可直接调用。 */
    start() {
      if (this.state === 'intro') {
        this.state = 'ready';
        this.stateT = 0;
      }
      return this._wake();
    }

    _wake() {
      if (this.state !== 'ready') return false;
      this.state = 'playing';
      this.stateT = 0;
      this.time = 0;
      this.emit('playStart');
      return true;
    }

    /* ------------------------------------------------------------------ */
    /* 秘籍模式（2.2）                                                      */
    /* ------------------------------------------------------------------ */

    /** 秘籍里的某项能力此刻是否生效（总开关打开才算）。 */
    isCheat(key) {
      return !!(this.cheat.on && this.cheat[key]);
    }

    setCheat(key, value) {
      if (!(key in this.cheat)) return false;
      this.cheat[key] = !!value;
      return true;
    }

    toggleCheat(key) {
      if (!(key in this.cheat)) return false;
      this.cheat[key] = !this.cheat[key];
      return this.cheat[key];
    }

    /** 用一份完整状态覆盖当前秘籍设置（main.js 跨关卡同步用）。 */
    applyCheat(state) {
      if (!state) return;
      Object.keys(this.cheat).forEach((k) => {
        if (k in state) this.cheat[k] = !!state[k];
      });
    }

    /** 瞬移：出口已开启时直接到出口顶端（下一帧过关）；否则到最近的金块上（顺手吃掉）。 */
    cheatTeleport() {
      if (!this.cheat.on || this.state !== 'playing') return false;
      const r = this.runner;
      let tx = -1;
      let ty = -1;
      if (this.exitOpen) {
        for (let x = 0; x < COLS; x++) {
          if (this.base[0][x] === 'S' && this.cur[0][x] === 'H') {
            tx = x;
            ty = 0;
            break;
          }
        }
      }
      if (tx < 0) {
        let best = Infinity;
        for (let i = 0; i < this.golds.length; i++) {
          const g = this.golds[i];
          if (!g.visible || g.lost) continue;
          const d = Math.abs(g.x - r.x) + Math.abs(g.y - r.y);
          if (d < best) {
            best = d;
            tx = g.x;
            ty = g.y;
          }
        }
      }
      if (tx < 0) return false;
      r.x = tx;
      r.y = ty;
      r.ox = 0;
      r.oy = 0;
      r.state = 'stop';
      r.moving = false;
      r.digT = 0;
      r.animT = 0;
      this.emit('teleport', { x: tx, y: ty });
      return true;
    }

    /** 吸金：把本关还没被吃掉的金块全部收走（计入已吃并加金块分），从而打开出口。 */
    cheatCollectAll() {
      if (!this.cheat.on || this.state !== 'playing') return false;
      let n = 0;
      for (let i = 0; i < this.golds.length; i++) {
        const g = this.golds[i];
        if (!g.visible || g.lost) continue;
        g.visible = false;
        this.collected++;
        this.score += SCORE_GOLD;
        n++;
      }
      if (!n) return false;
      this.emit('gold', { all: true, count: n, score: this.score });
      this._checkExit();
      return true;
    }

    /* ------------------------------------------------------------------ */
    /* 主循环                                                               */
    /* ------------------------------------------------------------------ */

    update(dt) {
      // 速度档位统一缩放游戏内时间：移动、动画、洞、过关演出同步变速
      dt = Math.min(Math.max(dt, 0), 0.05) * this.speedScale;

      if (this.state === 'intro') {
        this.stateT += dt;
        if (this.stateT >= INTRO_TIME) {
          this.state = 'ready';
          this.stateT = 0;
          this.emit('ready');
          // 若开场遮罩期间玩家已经按住方向键，视为已按键，直接开始
          if (this.inputKey) this._wake();
        }
        return;
      }

      // 等待玩家按键：主角原地闪烁（stateT 用于闪烁相位），守卫与洞完全静止
      if (this.state === 'ready') {
        this.stateT += dt;
        return;
      }

      if (this.state === 'dying') {
        this.stateT += dt;
        if (this.stateT >= DEATH_TIME) {
          this.state = 'dead';
          this.emit('deathDone', { cause: this.deathCause });
        }
        return;
      }

      if (this.state === 'winning') {
        this.stateT += dt;
        if (this.stateT >= WIN_TIME) {
          this.state = 'won';
          this.emit('winDone');
        }
        return;
      }

      if (this.state !== 'playing') return;

      this.time += dt;
      if (this.bounceCd > 0) this.bounceCd -= dt;
      if (this.runner.fallGrace > 0) this.runner.fallGrace -= dt;
      if (this.digBuffer) {
        this.digBuffer.ttl -= dt;
        if (this.digBuffer.ttl <= 0) this.digBuffer = null;
      }

      this._updateHoles(dt);
      this._runnerTick(dt);
      this._aiTick(dt);
      if (this.state === 'playing') this._detectCollision();
    }

    /* ------------------------------------------------------------------ */
    /* 砖块 / 洞                                                            */
    /* ------------------------------------------------------------------ */

    _updateHoles(dt) {
      for (const [key, h] of this.holes) {
        h.t += dt;
        if (h.phase === 'dig') {
          if (h.t >= DIG_TIME) {
            h.phase = 'open';
            h.t = 0;
          }
        } else if (h.phase === 'open') {
          if (h.t >= HOLE_OPEN_TIME) {
            h.phase = 'fill';
            h.t = 0;
            this.emit('holeFilling', { x: h.x, y: h.y });
          }
        } else if (h.phase === 'fill') {
          if (h.t >= HOLE_FILL_TIME) {
            this.holes.delete(key);
            this.cur[h.y][h.x] = '#';
            // 2.3：洞口合拢时，若格内还留有金块（典型情况：守卫在坑里把金块顶到头顶，
            // 而头顶正好是另一个还没合拢的洞口），金块随合拢的墙砖一起被夹没，
            // 按已被玩家吃掉结算，绝不允许留在墙砖里。
            this._crushGoldAt(h.x, h.y);
            this.emit('brickRestored', { x: h.x, y: h.y });
          }
        }
      }
    }

    /** 2.3：把落在指定格里的可见金块夹没，并算作已被玩家吃掉（计入 collected、加金块分）。 */
    _crushGoldAt(x, y) {
      for (let i = 0; i < this.golds.length; i++) {
        const gold = this.golds[i];
        if (!gold.visible || gold.x !== x || gold.y !== y) continue;
        gold.visible = false;
        gold.lost = false;
        this.collected++;
        this.score += SCORE_GOLD;
        this.emit('gold', { x, y, score: this.score, crushed: true });
        this._checkExit();
      }
    }

    /* ------------------------------------------------------------------ */
    /* 跑者                                                                 */
    /* ------------------------------------------------------------------ */

    _runnerTick(dt) {
      const r = this.runner;
      // 原版 x/y 每 tick 同为 8 基础像素，但格宽/格高不同 → 水平略快于垂直
      const stepX = PLAYER_SPEED_X * dt;
      const stepY = PLAYER_SPEED_Y * dt;
      r.moving = false;

      // 正在挖坑：原地完成动作
      if (r.state === 'digL' || r.state === 'digR') {
        r.digT += dt;
        r.animT += dt;
        if (r.digT >= DIG_TIME) {
          r.state = r.digDir < 0 ? 'left' : 'right';
          r.face = r.digDir < 0 ? -1 : 1;
          r.animT = 0;
        }
        return;
      }

      const x = r.x;
      const y = r.y;
      const curTile = this.tile(x, y);
      const below = this.tile(x, y + 1);

      // 重力：下方为空/假砖/绳索，且脚下不是梯子/绳索，且下方没有守卫
      const gravity =
        (this.emptyLike(x, y + 1) || below === 'X' || below === '-') &&
        curTile !== '-' &&
        curTile !== 'H' &&
        !this.guardAt(x, y + 1);

      if (r.state === 'fallL' || r.state === 'fallR' || gravity) {
        r.fallGrace = FALL_GRACE;
        let st = r.state;
        const wasFalling = st === 'fallL' || st === 'fallR';
        if (st === 'left' || st === 'climbL') st = 'fallL';
        else if (st === 'right' || st === 'climbR' || st === 'updown') st = 'fallR';
        else if (st === 'stop') st = r.face < 0 ? 'fallL' : 'fallR';
        r.state = st;
        r.face = st === 'fallL' ? -1 : 1;
        if (!wasFalling) this.emit('fall'); // 开始下落：播放原版下滑长音

        let ny = y;
        let noy = r.oy + stepY;
        const nox = 0;
        if (noy > 0.5) {
          ny += 1;
          noy -= 1;
        }

        // 下落时穿过绳索所在格，中心越过绳线的一瞬间抓住绳索
        if (this.tile(x, ny) === '-' && noy > 0 && noy <= stepY * 1.001) {
          r.x = x;
          r.y = ny;
          r.ox = 0;
          r.oy = 0;
          r.state = st === 'fallL' ? 'climbL' : 'climbR';
          r.animT = 0;
          r.moving = true;
          this.emit('ropeGrab');
          return;
        }

        // 落地判定
        const below2 = this.tile(x, ny + 1);
        const blocked =
          !(this.emptyLike(x, ny + 1) || below2 === 'X' || below2 === '-') ||
          !!this.guardAt(x, ny + 1);
        if (noy >= 0 && blocked) {
          noy = 0;
          r.state = 'stop';
          r.animT = 0;
          this.emit('land'); // 落地：停止下滑音并播放落地声
        }

        r.x = x;
        r.y = ny;
        r.ox = nox;
        r.oy = noy;
        r.moving = true;
        r.animT += dt;
        return;
      }

      // 挖坑输入（带短暂缓冲）
      if (this.digBuffer) {
        const dir = this.digBuffer.dir;
        this.digBuffer = null;
        if (this.tryDig(dir)) return;
      }

      const key = this.inputKey;
      if (!key) {
        r.animT += dt * 0.25;
        return;
      }

      let nx = x;
      let ny = y;
      let nox = r.ox;
      let noy = r.oy;
      let st = r.state;
      let move = false;

      switch (key) {
        case 'left': {
          nox -= stepX;
          noy = 0;
          if (nox < -0.5) {
            nx -= 1;
            nox += 1;
          }
          if (nox < 0 && !this._canEnter(nx - 1, ny)) {
            move = false;
          } else {
            st = this.tile(nx, ny) === '-' ? 'climbL' : 'left';
            if (this.tile(x, y) === 'H') r.fallGrace = FALL_GRACE; // 从梯子半路往外跳
            r.face = -1;
            move = true;
          }
          break;
        }
        case 'right': {
          nox += stepX;
          noy = 0;
          if (nox > 0.5) {
            nx += 1;
            nox -= 1;
          }
          if (nox > 0 && !this._canEnter(nx + 1, ny)) {
            move = false;
          } else {
            st = this.tile(nx, ny) === '-' ? 'climbR' : 'right';
            if (this.tile(x, y) === 'H') r.fallGrace = FALL_GRACE; // 从梯子半路往外跳
            r.face = 1;
            move = true;
          }
          break;
        }
        case 'up': {
          noy -= stepY;
          nox = 0;
          if (noy < -0.5) {
            ny -= 1;
            noy += 1;
          }
          const onladder = this.tile(nx, ny) === 'H';
          // 穿墙术：不必在梯子上，也能向上穿过任何格子（出界除外）
          const upBlocked = this.isCheat('noclip')
            ? !this.inBounds(nx, ny - 1)
            : !onladder || !this.canMove(nx, ny - 1);
          if (noy < 0 && upBlocked) {
            move = false;
          } else {
            st = 'updown';
            move = true;
          }
          break;
        }
        case 'down': {
          noy += stepY;
          nox = 0;
          if (noy > 0.5) {
            ny += 1;
            noy -= 1;
          }
          if (st === 'updown' && noy < 0 && this.emptyLike(nx, ny)) {
            st = 'fallR';
            r.face = 1;
            move = true;
          } else if (noy > 0 && !this._canEnter(nx, ny + 1) && this.tile(nx, ny + 1) !== 'X') {
            move = false;
          } else {
            if (this.tile(nx, ny) === '-') {
              if (this.tile(nx, ny + 1) === 'H') {
                st = 'updown';
              } else {
                st = st === 'climbR' ? 'fallR' : 'fallL';
                r.face = st === 'fallR' ? 1 : -1;
              }
            } else {
              st = 'updown';
            }
            move = true;
          }
          break;
        }
        default:
          break;
      }

      if (move) {
        r.x = nx;
        r.y = ny;
        r.ox = nox;
        r.oy = noy;
        r.moving = true;
        r.animT += dt;
      }
      if (st !== r.state) {
        r.state = st;
        if (move) r.animT = 0;
      }
    }

    tryDig(dir) {
      const r = this.runner;
      if (r.state === 'digL' || r.state === 'digR' || r.state === 'fallL' || r.state === 'fallR') {
        return false;
      }
      const tx = r.x + dir;
      const ty = r.y + 1;
      if (!this.inBounds(tx, ty)) return false;
      if (this.cur[ty][tx] !== '#') return false;
      if (this.cur[r.y][tx] !== ' ') return false;
      if (this.goldAt(tx, r.y)) return false;
      if (this.guardAt(tx, r.y)) return false;

      // 秘籍「大洞」：以目标格为中心，把周围 3×3 内所有完好砖块一起凿开；
      // 只动 base 为 '#' 且当前仍是砖块的格子，不碰实心墙 @、已有洞口、金块与守卫。
      const cells = [];
      if (this.isCheat('bigdig')) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = tx + dx;
            const y = ty + dy;
            if (!this.inBounds(x, y)) continue;
            if (this.base[y][x] !== '#' || this.cur[y][x] !== '#') continue;
            if (this.goldAt(x, y) || this.guardAt(x, y)) continue;
            cells.push({ x, y });
          }
        }
      } else {
        cells.push({ x: tx, y: ty });
      }

      const d = dir < 0 ? -1 : 1;
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        this.holes.set(c.y * COLS + c.x, { x: c.x, y: c.y, phase: 'dig', t: 0, dir: d });
        this.cur[c.y][c.x] = ' ';
      }
      r.state = d < 0 ? 'digL' : 'digR';
      r.digDir = d;
      r.digT = 0;
      r.ox = 0;
      r.face = r.digDir;
      r.animT = 0;
      r.moving = false;
      this.emit('dig', { x: tx, y: ty, dir: r.digDir, cells: cells.length });
      return true;
    }

    /* ------------------------------------------------------------------ */
    /* 守卫 AI（移植自 TotalRecall / loderunner-ng 的扫描式 AI）              */
    /* ------------------------------------------------------------------ */

    _tileNH(x, y, t) {
      if (t === '#') {
        const cur = this.tile(x, y);
        return cur === '#' || this.isHole(x, y);
      }
      return this.tile(x, y) === t;
    }

    _aiScanLevel(g) {
      const rx = this.runner.x;
      const ry = this.runner.y;
      if (ry !== g.y) return null;

      let gx = g.x;
      const gy = g.y;
      let guardLoop = 0;
      while (gx !== rx && guardLoop++ < 64) {
        const lvl = this.cur[gy][gx];
        const nextlvl = gy < ROWS - 1 ? this.cur[gy + 1][gx] : '@';
        const hole = this.isHole(gx, gy + 1);
        const gd = this.guardAt(gx, gy + 1, g);
        const supported =
          lvl === 'H' ||
          lvl === '-' ||
          (nextlvl === ' ' && hole) ||
          nextlvl === '@' ||
          nextlvl === 'H' ||
          nextlvl === '#' ||
          !!gd ||
          !!this.goldAt(gx, gy + 1);
        if (supported) {
          if (gx < rx) gx++;
          else gx--;
        } else {
          break;
        }
      }

      if (gx === rx) {
        if (g.x < rx) return 'right';
        if (g.x > rx) return 'left';
        return g.ox < this.runner.ox ? 'right' : 'left';
      }
      return null;
    }

    _aiScanDown(x, y, startx) {
      if (y === ROWS - 1 || this._tileNH(x, y + 1, '#') || this._tileNH(x, y + 1, '@')) {
        return 255;
      }

      let loops = 0;
      while (
        y < ROWS - 1 &&
        !this._tileNH(x, y + 1, '#') &&
        !this._tileNH(x, y + 1, '@') &&
        loops++ < 64
      ) {
        if (!this._tileNH(x, y, ' ')) {
          if (x > 0) {
            const l =
              this._tileNH(x - 1, y + 1, '#') ||
              this._tileNH(x - 1, y + 1, '@') ||
              this._tileNH(x - 1, y + 1, 'H') ||
              this._tileNH(x - 1, y, '-');
            if (l && y >= this.runner.y) break;
          }
          if (x < COLS - 1) {
            const r =
              this._tileNH(x + 1, y + 1, '#') ||
              this._tileNH(x + 1, y + 1, '@') ||
              this._tileNH(x + 1, y + 1, 'H') ||
              this._tileNH(x + 1, y, '-');
            if (r && y >= this.runner.y) break;
          }
        }
        y++;
      }

      if (y === this.runner.y) return Math.abs(startx - x);
      if (y > this.runner.y) return 200 + (y - this.runner.y);
      return 100 + (this.runner.y - y);
    }

    _aiScanUp(x, y, startx) {
      if (!this._tileNH(x, y, 'H')) return 255;

      let loops = 0;
      while (y > 0 && this._tileNH(x, y, 'H') && loops++ < 64) {
        y--;
        if (x > 0) {
          const l =
            this._tileNH(x - 1, y + 1, '#') ||
            this._tileNH(x - 1, y + 1, '@') ||
            this._tileNH(x - 1, y + 1, 'H') ||
            this._tileNH(x - 1, y, '-');
          if (l && y <= this.runner.y) break;
        }
        if (x < COLS - 1) {
          const r =
            this._tileNH(x + 1, y + 1, '#') ||
            this._tileNH(x + 1, y + 1, '@') ||
            this._tileNH(x + 1, y + 1, 'H') ||
            this._tileNH(x + 1, y, '-');
          if (r && y <= this.runner.y) break;
        }
      }

      if (y === this.runner.y) return Math.abs(startx - x);
      if (y > this.runner.y) return 200 + (y - this.runner.y);
      return 100 + (this.runner.y - y);
    }

    _aiScanHorizontal(x, y, left) {
      let rating = 255;
      const startx = x;
      const dx = left ? -1 : 1;
      let loops = 0;

      while (loops++ < COLS) {
        if (left && x === 0) break;
        if (!left && x === COLS - 1) break;

        const next = this.cur[y][x + dx];
        if (next === '#' || next === '@') break;

        const climb = this._tileNH(x + dx, y, 'H') || this._tileNH(x + dx, y, '-');
        const walk =
          y === ROWS - 1 ||
          this._tileNH(x + dx, y + 1, '#') ||
          this._tileNH(x + dx, y + 1, '@') ||
          this._tileNH(x + dx, y + 1, 'H');

        x += dx;
        let r = this._aiScanDown(x, y, startx);
        const q = this._aiScanUp(x, y, startx);
        if (q < r) r = q;
        if (r <= rating) rating = r;

        if (!climb && !walk) break;
      }
      return rating;
    }

    _aiFalling(g) {
      const cur = this.tile(g.x, g.y);
      if (cur === 'H') return false;
      if (cur === '-' && Math.abs(g.oy) <= 0.3) return false;
      if (g.oy < 0) return true;
      if (g.y < ROWS - 1) {
        const below = this.tile(g.x, g.y + 1);
        if (
          below !== '#' &&
          below !== '@' &&
          below !== 'H' &&
          !this.guardAt(g.x, g.y + 1, g)
        ) {
          return true;
        }
      }
      return false;
    }

    _aiScan(g) {
      const noDown = g.hole;
      if (g.state === 'climbOut') return 'up';
      if (!noDown && this._aiFalling(g)) return 'fall';

      const lvl = this._aiScanLevel(g);
      if (lvl) return lvl;

      let score = 255;
      let dir = 'none';
      let s;
      if (!noDown) {
        s = this._aiScanDown(g.x, g.y, g.x);
        if (s < score) {
          score = s;
          dir = 'down';
        }
      }
      s = this._aiScanUp(g.x, g.y, g.x);
      if (s < score) {
        score = s;
        dir = 'up';
      }
      s = this._aiScanHorizontal(g.x, g.y, true);
      if (s < score) {
        score = s;
        dir = 'left';
      }
      s = this._aiScanHorizontal(g.x, g.y, false);
      if (s < score) {
        score = s;
        dir = 'right';
      }
      return dir;
    }

    _dropGoldAt(g, x, y) {
      if (g.goldTimer < 0) {
        g.goldTimer++;
        return;
      }
      if (g.goldTimer > 0) {
        g.goldTimer--;
        return;
      }
      if (
        g.goldTimer === 0 &&
        g.gold &&
        this.cur[y][x] === ' ' &&
        !this.isHole(x, y) && // 2.6：金块绝不掉进玩家挖的洞口里，掉落陷阱时由 _dropGoldTrapped 顶到守卫头顶
        (y === ROWS - 1 || this.cur[y + 1][x] === '#' || this.cur[y + 1][x] === '@' || this.cur[y + 1][x] === 'H')
      ) {
        const gold = g.gold;
        gold.x = x;
        gold.y = y;
        gold.visible = true;
        gold.lost = false;
        g.gold = null;
        g.goldTimer = -1;
        this.emit('goldDrop', { x, y });
      }
    }

    _dropGoldTrapped(g, x, y) {
      if (!g.gold) return;
      const gold = g.gold;
      g.gold = null;
      g.goldTimer = -2;
      // 2.6：只要头顶不是实心砖（含空位、洞口、梯子、绳索），宝箱 100% 顶到守卫头顶 (x, y-1)，
      // 绝不留在陷阱坑里；只有头顶是实心墙时才按「已被玩家吃掉」结算。
      const head = y > 0 ? this.cur[y - 1][x] : null;
      if (head !== null && head !== '#' && head !== '@' && head !== 'X') {
        gold.x = x;
        gold.y = y - 1;
        gold.visible = true;
        gold.lost = false;
        this.emit('goldDrop', { x, y: y - 1 });
      } else {
        // 2.2：坑上方没有空位可掉时，金块随守卫一起消失，同样算作已被玩家吃掉
        gold.visible = false;
        gold.lost = false;
        this.collected++;
        this.score += SCORE_GOLD;
        this.emit('gold', { x: gold.x, y: gold.y, score: this.score, trapped: true });
        this._checkExit();
      }
    }

    _aiMoveGuard(g, d) {
      let nx = g.x;
      let ny = g.y;
      let nox = g.ox;
      let noy = g.oy;
      let st = g.state;
      let move = false;

      switch (d) {
        case 'down': {
          noy += GUARD_STEP_Y;
          nox = 0;
          if (noy > 0.5) {
            ny += 1;
            noy -= 1;
            this._dropGoldAt(g, nx, ny);
          }
          const blocked =
            !!this.guardAt(nx, ny, g) ||
            (noy >= 0 && !!this.guardAt(nx, ny + 1, g)) ||
            (noy >= 0 &&
              !this.canMove(nx, ny + 1) &&
              this.tile(nx, ny + 1) !== 'X');
          if (!blocked) {
            if (this.tile(nx, ny) !== 'H' && this.tile(nx, ny + 1) !== 'H') {
              st = lookingRight(g.state) ? 'fallR' : 'fallL';
            } else {
              st = 'updown';
            }
            move = true;
          }
          break;
        }
        case 'fall': {
          noy += GUARD_STEP_Y;
          nox = 0;
          if (noy > 0.5) {
            ny += 1;
            noy -= 1;
            this._dropGoldAt(g, nx, ny);
          }
          let trapped = false;
          if (noy < 0 && this.isHole(nx, ny)) {
            g.holey = ny;
          }
          if (noy >= 0) {
            if (this.isHole(nx, ny) && g.holey === ny) {
              trapped = true;
              g.hole = true;
              noy = 0;
              this._dropGoldTrapped(g, nx, ny);
              this.score += SCORE_TRAP;
              this.emit('trap', { x: nx, y: ny, score: this.score });
            } else if (
              this.guardAt(nx, ny, g) ||
              (!this.canMove(nx, ny + 1) && this.tile(nx, ny + 1) !== 'X')
            ) {
              noy = 0;
            }
          }
          const right = lookingRight(g.state);
          st = right ? (trapped ? 'trapR' : 'fallR') : trapped ? 'trapL' : 'fallL';
          if (trapped) {
            g.trapT = 0;
            g.acc = 0;
          }
          move = true;
          break;
        }
        case 'left': {
          nox -= GUARD_STEP;
          noy = 0;
          if (nox < -0.5) {
            nx -= 1;
            nox += 1;
            g.hole = false;
            g.holey = -1;
            this._dropGoldAt(g, nx, ny);
          }
          if (this.guardAt(nx, ny, g) || (nox < 0 && !this.canMove(nx - 1, ny))) {
            move = false;
          } else {
            st = this.tile(nx, ny) === '-' ? 'climbL' : 'left';
            move = true;
          }
          break;
        }
        case 'none': {
          if (
            ny < ROWS - 1 &&
            this.isHole(nx, ny + 1) &&
            !this.guardAt(nx, ny + 1, g)
          ) {
            st = 'fallR';
            g.hole = false;
            g.holey = -1;
            move = true;
          }
          break;
        }
        case 'right': {
          nox += GUARD_STEP;
          noy = 0;
          if (nox > 0.5) {
            nx += 1;
            nox -= 1;
            g.hole = false;
            g.holey = -1;
            this._dropGoldAt(g, nx, ny);
          }
          if (this.guardAt(nx, ny, g) || (nox > 0 && !this.canMove(nx + 1, ny))) {
            move = false;
          } else {
            st = this.tile(nx, ny) === '-' ? 'climbR' : 'right';
            move = true;
          }
          break;
        }
        case 'up': {
          noy -= GUARD_STEP_Y;
          nox = 0;
          if (noy < -0.5) {
            ny -= 1;
            noy += 1;
            this._dropGoldAt(g, nx, ny);
          }
          const onladder = this.tile(nx, ny) === 'H';
          const climbOut = g.state === 'climbOut';
          if (climbOut) {
            if (this.isHole(nx, ny) && g.holey === ny) {
              if (!this.guardAt(nx, ny - 1, g) && this.canMove(nx, ny - 1)) {
                move = true;
              }
            } else {
              st = 'updown';
              move = true;
            }
          } else if (
            this.guardAt(nx, ny, g) ||
            (noy < 0 && !!this.guardAt(nx, ny - 1, g)) ||
            (noy < 0 && (!onladder || !this.canMove(nx, ny - 1)))
          ) {
            move = false;
          } else {
            st = 'updown';
            move = true;
          }
          break;
        }
        default:
          break;
      }

      if (move) {
        g.x = nx;
        g.y = ny;
        g.ox = nox;
        g.oy = noy;
        g.moving = true;
        g.animT += GUARD_STEP;
      } else {
        g.moving = false;
      }
      if (st !== g.state) {
        g.state = st;
        if (move) g.animT = 0;
      }
    }

    _guardStep(g) {
      if (g.hidden || g.state === 'trapL' || g.state === 'trapR' || g.state === 'reborn') return;
      const d = this._aiScan(g);
      this._aiMoveGuard(g, d);
    }

    _buryGuard(g) {
      // 2.2：被墙砖夹死的守卫如果身上带着金块，金块随墙砖一起消失，
      // 并直接算作已被玩家吃掉（计入 collected、加金块分），不再留在墙里或记为遗失。
      if (g.gold) {
        const gold = g.gold;
        gold.visible = false;
        gold.lost = false;
        g.gold = null;
        this.collected++;
        this.score += SCORE_GOLD;
        this.emit('gold', { x: gold.x, y: gold.y, score: this.score, buried: true });
      }
      g.hidden = true;
      g.state = 'reborn';
      g.rebornT = REBORN_TIME;
      g.acc = 0;
      g.hole = false;
      g.holey = -1;
      g.goldTimer = 0;
      this.score += SCORE_BURIED;
      this.emit('buried', { x: g.x, y: g.y, score: this.score });
      this._checkExit();
    }

    _respawnGuard(g) {
      // 先在 y=1 找空位，再试 y=0，最后从第 2 行往下找
      const rowOrder = [1, 0];
      for (let y = 2; y < ROWS; y++) rowOrder.push(y);

      let chosen = null;
      for (let i = 0; i < rowOrder.length && !chosen; i++) {
        const y = rowOrder[i];
        const candidates = [];
        for (let x = 0; x < COLS; x++) {
          if (this.cur[y][x] !== ' ') continue;
          if (this.isHole(x, y)) continue;
          if (this.goldAt(x, y)) continue;
          if (this.guardAt(x, y)) continue;
          if (this.runner.x === x && this.runner.y === y) continue;
          candidates.push(x);
        }
        if (candidates.length) {
          const x = candidates[Math.floor(this.rng() * candidates.length) % candidates.length];
          chosen = { x, y };
        }
      }

      if (!chosen) {
        g.rebornT = 0.15;
        return;
      }

      g.x = chosen.x;
      g.y = chosen.y;
      g.ox = 0;
      g.oy = 0;
      g.hidden = false;
      g.hole = false;
      g.holey = -1;
      g.gold = null;
      g.goldTimer = 0;
      g.acc = 0;
      g.animT = 0;
      g.trapT = 0;
      g.stunT = 0;
      g.state = 'fallR';
      if (!this._aiFalling(g)) g.state = 'right';
      this.emit('reborn', { x: g.x, y: g.y, guard: g });
    }

    _aiTick(dt) {
      // 秘籍「冻结」：守卫完全静止（不追人、不捡金、也不重生）
      if (this.isCheat('freeze')) return;
      const guardSpeed = PLAYER_SPEED_X * guardSpeedFactor(this.guards.length);
      for (let i = 0; i < this.guards.length; i++) {
        const g = this.guards[i];

        if (g.hidden) {
          g.rebornT -= dt;
          if (g.rebornT <= 0) this._respawnGuard(g);
          continue;
        }

        // 被秘籍弹开的守卫：眩晕期间原地不动
        if (g.stunT > 0) {
          g.stunT -= dt;
          g.moving = false;
          g.acc = 0;
          continue;
        }

        if (g.state === 'trapL' || g.state === 'trapR') {
          g.trapT += dt;
          g.acc = 0;
          if (g.trapT >= TRAP_TIME) {
            g.state = 'climbOut';
            g.trapT = 0;
            g.animT = 0;
          }
        } else {
          g.acc += guardSpeed * dt;
          let steps = 0;
          while (g.acc >= GUARD_STEP && steps < 4) {
            g.acc -= GUARD_STEP;
            this._guardStep(g);
            steps++;
            if (g.hidden || g.state === 'trapL' || g.state === 'trapR' || g.state === 'reborn') {
              g.acc = 0;
              break;
            }
          }
          if (g.acc > GUARD_STEP * 2) g.acc = GUARD_STEP;
        }

        if (g.hidden) continue;

        // 守卫拾取金块
        if (!g.gold && g.goldTimer === 0) {
          const gold = this.goldAt(g.x, g.y);
          if (gold) {
            g.gold = gold;
            gold.visible = false;
            g.goldTimer = 8 + Math.floor(this.rng() * 13);
          }
        }

        // 砖块合拢时被埋在墙里
        if (this.tile(g.x, g.y) === '#') {
          this._buryGuard(g);
        }
      }
    }

    /* ------------------------------------------------------------------ */
    /* 碰撞、金块、过关、死亡                                                */
    /* ------------------------------------------------------------------ */

    _checkExit() {
      if (!this.exitOpen && this.collected + this.lostGold >= this.totalGold) {
        this.exitOpen = true;
        for (let y = 0; y < ROWS; y++) {
          for (let x = 0; x < COLS; x++) {
            if (this.base[y][x] === 'S') this.cur[y][x] = 'H';
          }
        }
        this.emit('exitOpen');
      }
    }

    _detectCollision() {
      const r = this.runner;

      // 吃金块
      const gold = this.goldAt(r.x, r.y);
      if (gold) {
        gold.visible = false;
        this.collected++;
        this.score += SCORE_GOLD;
        this.emit('gold', { x: gold.x, y: gold.y, score: this.score });
        this._checkExit();
      }

      // 到达顶行（收齐金块后）
      if (this.exitOpen && r.y === 0 && Math.abs(r.oy) <= 0.26) {
        this._win();
        return;
      }

      // 被合拢的砖块封住（秘籍「穿墙」时人在墙里也不会被夹死）
      if (this.tile(r.x, r.y) === '#' && !this.isCheat('noclip')) {
        this._killRunner('brick');
        return;
      }

      // 秘籍「穿敌」：守卫碰不到你，跳过全部接触判定
      if (this.isCheat('ghost')) return;

      // 撞到守卫：按 Apple II 原版 checkCollision 规则
      // 只检查跑者所在格及其上下左右四邻格内的守卫（不检查对角格），
      // 且两者像素中心距离足够近时才判定；因此从梯子侧面跳下时，
      // 与梯子下方/侧下方正在爬梯的守卫擦肩（对角格）不会被凭空抓到。
      for (let i = 0; i < this.guards.length; i++) {
        const g = this.guards[i];
        if (g.hidden || g.state === 'reborn') continue;
        const dgx = Math.abs(g.x - r.x);
        const dgy = Math.abs(g.y - r.y);
        if (dgx + dgy > 1) continue; // 同格或四邻格之外一律不碰撞
        // 2.5 / 2.6：守卫正在爬梯子（updown 或身处 H 梯格）时，**任何状态**下都绝对不能
        // 抓到相邻列（梯子两侧）的主角——不只是 fallL/fallR 下落帧，还包括刚落地的
        // stop、起步离开的 left/right 等帧。
        const guardOnLadder = g.state === 'updown' || this.tile(g.x, g.y) === 'H';
        if (guardOnLadder && g.x !== r.x) continue;
        // 2.6：守卫刚从梯子横迈出半步（身体仍贴着梯子：g.x±1 为 H 梯格，但脚下已不是 H，
        // 如 g.x=3, ox=-0.44 而梯子在 x=2）时，AI 会横向追击并抓到从梯子两侧下落的跑者。
        // 只要主角正在下落或从梯子半路往外跳（fallGrace 宽限窗口），紧挨梯子的守卫
        // 一律不得判定抓到他；主角落地站稳、或守卫彻底离开梯子后恢复正常碰撞。
        const guardTouchingLadder =
          guardOnLadder || this.tile(g.x - 1, g.y) === 'H' || this.tile(g.x + 1, g.y) === 'H';
        const runnerFalling = r.state === 'fallL' || r.state === 'fallR' || r.fallGrace > 0;
        // 只豁免「守卫已离开 H 梯格、但身体仍贴着梯子」的情况；守卫仍在 H 梯格且与
        // 主角同列（正面落到梯子上的守卫身上）依然按原规则致死。
        if (runnerFalling && guardTouchingLadder && !guardOnLadder) continue;
        const dx = Math.abs(g.x + g.ox - (r.x + r.ox));
        const dy = Math.abs(g.y + g.oy - (r.y + r.oy));
        if (dx < 0.62 && dy < 0.62) {
          // 秘籍「弹开」：碰到守卫时把守卫弹飞并眩晕，自己也被弹开，不会死
          if (this.isCheat('bounce')) {
            if (this.bounceCd <= 0) this._bounceGuard(g);
            return;
          }
          this._killRunner('guard');
          return;
        }
      }
    }

    /** 秘籍「弹开」：把守卫沿远离跑者的方向弹开数格并眩晕，跑者反方向弹开一格。 */
    _bounceGuard(g) {
      const r = this.runner;
      let dir;
      if (g.x > r.x) dir = 1;
      else if (g.x < r.x) dir = -1;
      else dir = r.face < 0 ? -1 : 1;

      let moved = 0;
      while (moved < BOUNCE_DIST) {
        const nx = g.x + dir;
        if (!this.inBounds(nx, g.y)) break;
        if (!this.canMove(nx, g.y)) break;
        if (this.guardAt(nx, g.y, g)) break;
        g.x = nx;
        moved++;
      }
      g.ox = 0;
      g.oy = 0;
      g.moving = false;
      g.acc = 0;
      g.hole = false;
      g.holey = -1;
      g.stunT = BOUNCE_STUN;
      g.state = dir > 0 ? 'right' : 'left';

      // 跑者向反方向弹开一格（能走才弹，避免被推进墙里）
      const bx = r.x - dir;
      if (this.inBounds(bx, r.y) && this.canMove(bx, r.y) && !this.guardAt(bx, r.y)) {
        r.x = bx;
        r.ox = 0;
        r.oy = 0;
      }
      r.state = 'stop';
      r.moving = false;
      r.animT = 0;
      this.bounceCd = BOUNCE_CD;
      this.emit('bounce', { x: g.x, y: g.y, dir, moved });
    }

    _killRunner(cause) {
      if (this.state !== 'playing') return;
      this.state = 'dying';
      this.stateT = 0;
      this.deathCause = cause;
      this.runner.dead = true;
      this.runner.moving = false;
      this.emit('die', { cause, x: this.runner.x, y: this.runner.y });
    }

    _win() {
      if (this.state !== 'playing') return;
      this.state = 'winning';
      this.stateT = 0;
      this.winBonus = SCORE_CLEAR;
      this.score += SCORE_CLEAR;
      this.runner.moving = false;
      this.emit('win', { bonus: SCORE_CLEAR, score: this.score });
    }
  }

  const api = {
    Game,
    COLS,
    ROWS,
    TILE,
    TILE_H,
    TICK_FPS,
    PLAYER_SPEED_X,
    PLAYER_SPEED_Y,
    GUARD_STEP,
    GUARD_STEP_Y,
    guardSpeedFactor,
    SPEED_MODES,
    INTRO_TIME,
    DIG_FRAME_SEQ,
    DIG_TIME,
    HOLE_OPEN_TIME,
    HOLE_FILL_TIME,
    TRAP_SHAKE_TICKS,
    TRAP_TIME,
    REBORN_TIME,
    DEATH_TIME,
    WIN_TIME,
    SCORE_GOLD,
    SCORE_TRAP,
    SCORE_BURIED,
    SCORE_CLEAR,
    CHEAT_SEQ,
    CHEAT_DEFAULT,
    BOUNCE_DIST,
    BOUNCE_STUN,
    BOUNCE_CD,
    isCheatSequence,
    clamp,
  };

  root.LodeEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
