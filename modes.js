/*
 * LODE RUNNER · APPLE II TRIBUTE — 3.0 双人对战模式
 *
 * 在完全不改动 engine.js（单人模式规则引擎）的前提下，用子类扩展出两个双人模式：
 *
 *   1. 警察模式（CopGame）
 *      - P1 仍是原来的小偷（完全复用单人跑者逻辑），共 3 条命
 *      - P2 随机成为地图上的一名警察，可用 IJKL 自由移动；被 P2 操控的警察显示为红色
 *      - P2 可随时按 H 切换到下一名警察；被切换到的警察变红，原警察交还 AI
 *      - 警察之间可以互相穿越，不会互相挡路 / 卡住；警察没有挖洞能力
 *      - P2 技能：冲刺 2 秒（速度 ×2，冷却 8 秒）
 *      - 任意警察抓到小偷 / 小偷被合拢砖块封住 → 扣 1 条命；还有命则从关卡上方随机位置
 *        重生并跳下；3 条命耗尽 → 警察胜；小偷收齐金块并逃到顶行 → 小偷胜
 *      - 每关限时 90 秒；时间到仍未抓到小偷 → 场上与警察携带的全部宝箱直接归小偷并打开逃生梯，小偷需爬到顶行逃脱过关
 *
 *   2. 双小偷模式（ThiefDuelGame）
 *      - P1（白色）、P2（绿色）都是小偷，开局随机出生在可自由移动的不同位置
 *      - 地面铺满宝箱（每个可站立的地面格一个金块；梯子迷宫类关卡补充到梯子/绳索格）
 *      - 警察仍按单人 AI 追击两名小偷（每名警察追最近的小偷，同距时优先追领先者）
 *      - 小偷被警察抓到 / 掉进坑里合拢 → 从上方随机可移动位置重生（无限生命），并掉落 1 个宝箱回到场地
 *      - 两名小偷相撞：金块少的一方从多的一方抢走 1 个宝箱（2 秒冷却，双方弹开并短暂硬直）
 *      - 被卡住时可「自杀重生」（B / N 或状态条按钮）：立刻在随机可移动位置重生
 *      - 限时 90 秒；宝箱全部抢完或时间到 → 金块多者获胜，相同则平局
 *
 * 所有对局结果通过事件 'duelEnd'（data = summary()）或 'win' / 'winDone'（小偷逃脱）通知界面层。
 */
(function (root) {
  'use strict';

  const E = root.LodeEngine || (typeof require === 'function' ? require('./engine.js') : null);
  const COLS = E.COLS;
  const ROWS = E.ROWS;
  const KEY_DIRS = ['left', 'right', 'up', 'down'];

  /* ------------------------------------------------------------------ */
  /* 3.0 双人模式参数（平衡用，改这里即可）                                 */
  /* ------------------------------------------------------------------ */

  // 警察模式
  const COP_LIVES = 3; // 小偷在警察模式下的生命数（3 条命全部耗尽才判负）
  const COP_SPRINT_TIME = 2.0; // 冲刺持续 2 秒
  const COP_SPRINT_MULT = 2.0; // 冲刺期间速度倍率
  const COP_SPRINT_CD = 8.0; // 冲刺冷却（秒）
  const COP_SWITCH_CD = 1.2; // 切换警察冷却（秒）
  const COP_INVULN_TIME = 1.2; // 小偷重生后的短暂无敌（秒）
  const COP_TIME_LIMIT = 90; // 警察模式每关限时（秒）；到时全部宝箱归小偷并开启逃生梯

  // 双小偷模式
  const DUEL_TIME_LIMIT = 90; // 每回合限时（秒）
  const DUEL_RESPAWN_TIME = 1.0; // 被抓后重生等待（秒）
  const DUEL_INVULN_TIME = 1.5; // 重生后的无敌时间（秒）
  const DUEL_BUMP_CD = 2.0; // 互撞抢金冷却（秒）
  const DUEL_BUMP_STUN = 0.28; // 互撞后的短暂硬直（秒）
  const DUEL_STEAL = 1; // 每次相撞抢走的宝箱数
  const DUEL_MIN_GOLD = 12; // 地面宝箱少于该数量时，用梯子/绳索格补足
  const DUEL_SUICIDE_CD = 2.0; // 自杀重生冷却（秒）
  const DUEL_MOBILE_MIN = 12; // 出生 / 重生位置至少能到达这么多格，才算「没有被卡住」

  /* ------------------------------------------------------------------ */
  /* 通用小工具                                                           */
  /* ------------------------------------------------------------------ */

  /** 可作为站立点的格子：空位、不是隐藏梯、脚下是砖/实心墙/梯子（底行视为实地）。 */
  function standCells(game, opts) {
    opts = opts || {};
    const y0 = opts.yMin == null ? 1 : opts.yMin;
    const y1 = opts.yMax == null ? ROWS - 1 : opts.yMax;
    const out = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = 0; x < COLS; x++) {
        if (game.cur[y][x] !== ' ') continue;
        if (game.base[y][x] === 'S') continue;
        const below = y === ROWS - 1 ? '@' : game.cur[y + 1][x];
        if (below !== '#' && below !== '@' && below !== 'H') continue;
        if (opts.noGold && game.goldAt(x, y)) continue;
        if (opts.noGuard && game.guardAt(x, y)) continue;
        if (opts.avoid && opts.avoid.some((p) => p && p.x === x && p.y === y)) continue;
        out.push({ x, y });
      }
    }
    return out;
  }

  function pickOne(game, list) {
    if (!list || !list.length) return null;
    const i = Math.floor(game.rng() * list.length) % list.length;
    return list[i];
  }

  /**
   * 从上往下找第一层「有可站立空位」的行：空位、脚踩砖/实心墙/梯子（不会悬空），
   * 且左右至少一侧能走出去，避免重生在封闭砖缝里卡死。
   * accept(x, y) 可选：额外过滤条件（例如只接受可自由移动的格子）。
   */
  function topStandRow(game, exclude, accept) {
    const open = (c) => c === ' ' || c === 'H' || c === '-';
    for (let y = 0; y < ROWS; y++) {
      const cands = [];
      for (let x = 0; x < COLS; x++) {
        if (game.cur[y][x] !== ' ') continue;
        if (game.base[y][x] === 'S') continue;
        const below = y === ROWS - 1 ? '@' : game.cur[y + 1][x];
        if (below !== '#' && below !== '@' && below !== 'H') continue;
        const l = x > 0 ? game.cur[y][x - 1] : '@';
        const r = x < COLS - 1 ? game.cur[y][x + 1] : '@';
        if (!open(l) && !open(r)) continue;
        if (game.isHole(x, y)) continue;
        if (game.goldAt(x, y)) continue;
        if (game.guardAt(x, y)) continue;
        if (exclude && exclude(x, y)) continue;
        if (accept && !accept(x, y)) continue;
        cands.push(x);
      }
      if (cands.length) return { y, cands };
    }
    return null;
  }

  /**
   * 判断 (x, y) 是否「没有被卡住」：按跑者真实可走的移动（左右走入可通行格、向下走入空位/假砖/绳索、
   * 在梯子上向上爬）做有向搜索，能到达的格子数 ≥ minSize 才算可以自由活动。
   * 用于双小偷模式的出生 / 重生位置筛选，尽量避免生成在封闭砖缝或只能进不能出的坑里。
   */
  function isMobileCell(game, x, y, minSize) {
    const startTile = game.cur[y][x];
    if (startTile !== ' ' && startTile !== 'H' && startTile !== '-') return false;
    const open = (xx, yy) => {
      if (xx < 0 || xx >= COLS || yy < 0 || yy >= ROWS) return false;
      const t = game.cur[yy][xx];
      return t === ' ' || t === 'H' || t === '-';
    };
    const seen = new Set([y * COLS + x]);
    const queue = [[x, y]];
    while (queue.length) {
      const cur = queue.pop();
      const cx = cur[0];
      const cy = cur[1];
      const here = game.cur[cy][cx];
      const nexts = [];
      if (open(cx - 1, cy)) nexts.push([cx - 1, cy]);
      if (open(cx + 1, cy)) nexts.push([cx + 1, cy]);
      if (cy + 1 < ROWS) {
        const b = game.cur[cy + 1][cx];
        if (b === ' ' || b === 'H' || b === '-' || b === 'X') nexts.push([cx, cy + 1]);
      }
      if (here === 'H' && open(cx, cy - 1)) nexts.push([cx, cy - 1]);
      for (let i = 0; i < nexts.length; i++) {
        const nx = nexts[i][0];
        const ny = nexts[i][1];
        const k = ny * COLS + nx;
        if (seen.has(k)) continue;
        seen.add(k);
        if (seen.size >= minSize) return true;
        queue.push([nx, ny]);
      }
    }
    return seen.size >= minSize;
  }

  /** 小偷实体（与 Game.resetLevel 里的 runner 字段完全一致，外加双人模式专用字段）。 */
  function makeThief(x, y, id, face) {
    return {
      x,
      y,
      ox: 0,
      oy: 0,
      state: 'stop',
      face: face || 1,
      animT: 0,
      moving: false,
      digDir: 0,
      digT: 0,
      fallGrace: 0,
      dead: false,
      id: id || 1,
      gold: 0,
      invulnT: 0,
      respawnT: 0,
      bumpT: 0,
      suicideCd: 0,
    };
  }

  /* ================================================================== */
  /* 警察模式                                                             */
  /* ================================================================== */

  class CopGame extends E.Game {
    resetLevel() {
      E.Game.prototype.resetLevel.call(this);
      this._initCop();
    }

    _initCop() {
      this.mode = 'cop';
      this.input2 = this.input2 || null;
      this.digBuffer2 = null;
      this.winner = null;
      this.winReason = null;
      this.lives = COP_LIVES; // 警察模式：小偷固定 3 条命
      this.copSprintT = 0;
      this.copSprintCd = 0;
      this.copSwitchCd = 0;
      this.copSwitchCount = 0;
      this.digBuffer = null;
      this.copTimeLeft = COP_TIME_LIMIT;
      this.copTimeoutDone = false;

      // 小偷出生点
      let sx = 1;
      let sy = ROWS - 2;
      for (let y = 0; y < ROWS; y++) {
        const x = (this.rows[y] || '').indexOf('&');
        if (x >= 0) {
          sx = x;
          sy = y;
          break;
        }
      }
      this.startPos = { x: sx, y: sy };
      this.runner.invulnT = 0;

      // 关卡原本没有警察时随机补一名，保证 2 号玩家总有警察可操控
      if (this.guards.length === 0) {
        const p = pickOne(this, standCells(this, { noGold: true, noGuard: true, avoid: [this.startPos] }));
        if (p) this.guards.push(this._makeGuard(p.x, p.y));
      }
      this.guardStarts = this.guards.map((g) => ({ x: g.x, y: g.y }));
      if (this.guards.length > 0) {
        this.copIndex = Math.floor(this.rng() * this.guards.length) % this.guards.length;
        this.cop = this.guards[this.copIndex];
      } else {
        this.copIndex = -1;
        this.cop = null;
      }
    }

    /**
     * 警察之间可以互相穿越：引擎在判断守卫移动 / 寻路时都会传入「正在移动的守卫」作为 exclude，
     * 这里对带 exclude 的查询一律返回 null（不把其他警察当作障碍），避免两个警察迎面卡死；
     * 不带 exclude 的查询（跑者下落、挖坑、守卫重生落点等）保持引擎原逻辑。
     */
    guardAt(x, y, exclude) {
      if (exclude) return null;
      return E.Game.prototype.guardAt.call(this, x, y, exclude);
    }

    /* --------------------------- 输入 --------------------------- */

    setInput2(dir) {
      const valid = KEY_DIRS.indexOf(dir) >= 0;
      this.input2 = valid ? dir : null;
      if (valid) this._wake();
    }

    /** 2 号玩家切换警察：换成下一名可用的（未被埋、未困坑）警察。 */
    copSwitch() {
      if (this.state === 'ready') this._wake();
      if (this.state !== 'playing') return false;
      if (this.copSwitchCd > 0) return false;
      const n = this.guards.length;
      if (n < 2) return false;
      let next = -1;
      for (let k = 1; k < n; k++) {
        const idx = (this.copIndex + k) % n;
        const g = this.guards[idx];
        if (g.hidden || g.state === 'reborn' || g.state === 'trapL' || g.state === 'trapR') continue;
        next = idx;
        break;
      }
      if (next < 0) return false;
      this.copIndex = next;
      this.cop = this.guards[next];
      this.cop.acc = 0;
      this.cop.moving = false;
      this.copSwitchCd = COP_SWITCH_CD;
      this.copSwitchCount++;
      this.emit('copSwitch', { index: next, x: this.cop.x, y: this.cop.y });
      return true;
    }

    /** 2 号玩家冲刺：2 秒内速度 ×2，冷却 8 秒。（警察没有挖洞能力） */
    copSprint() {
      if (this.state === 'ready') this._wake();
      if (this.state !== 'playing') return false;
      const g = this.cop;
      if (!g || g.hidden || g.state === 'trapL' || g.state === 'trapR' || g.state === 'climbOut' || g.state === 'reborn') return false;
      if (this.copSprintCd > 0 || this.copSprintT > 0) return false;
      this.copSprintT = COP_SPRINT_TIME;
      this.copSprintCd = COP_SPRINT_CD;
      this.emit('copSprint', { x: g.x, y: g.y });
      return true;
    }

    /* --------------------------- 主循环 --------------------------- */

    update(dt) {
      dt = Math.min(Math.max(dt, 0), 0.05) * this.speedScale;

      if (this.state === 'intro') {
        this.stateT += dt;
        if (this.stateT >= E.INTRO_TIME) {
          this.state = 'ready';
          this.stateT = 0;
          this.emit('ready');
          if (this.inputKey || this.input2) this._wake();
        }
        return;
      }
      if (this.state === 'ready') {
        this.stateT += dt;
        return;
      }
      if (this.state === 'dying') {
        this.stateT += dt;
        if (this.stateT >= E.DEATH_TIME) {
          this.state = 'dead';
          this.emit('deathDone', { cause: this.deathCause });
        }
        return;
      }
      if (this.state === 'winning') {
        this.stateT += dt;
        if (this.stateT >= E.WIN_TIME) {
          this.state = 'won';
          this.emit('winDone');
        }
        return;
      }
      if (this.state !== 'playing') return;

      this.time += dt;
      if (!this.copTimeoutDone) {
        this.copTimeLeft = Math.max(0, this.copTimeLeft - dt);
        if (this.copTimeLeft <= 0) this._copTimeout();
      }
      if (this.copSprintT > 0) this.copSprintT = Math.max(0, this.copSprintT - dt);
      if (this.copSprintCd > 0) this.copSprintCd = Math.max(0, this.copSprintCd - dt);
      if (this.copSwitchCd > 0) this.copSwitchCd = Math.max(0, this.copSwitchCd - dt);
      if (this.runner.invulnT > 0) this.runner.invulnT = Math.max(0, this.runner.invulnT - dt);
      if (this.runner.fallGrace > 0) this.runner.fallGrace -= dt;
      if (this.digBuffer) {
        this.digBuffer.ttl -= dt;
        if (this.digBuffer.ttl <= 0) this.digBuffer = null;
      }

      this._updateHoles(dt);
      this._runnerTick(dt);
      this._copTick(dt);
      this._aiTick(dt);
      if (this.state === 'playing') this._detectCollision();
    }

    /* --------------------------- 2 号玩家警察 --------------------------- */

    _copTick(dt) {
      const g = this.cop;
      if (!g || g.hidden || g.state === 'reborn') return;
      if (g.state === 'trapL' || g.state === 'trapR' || g.state === 'climbOut') {
        g.moving = false;
        return;
      }
      // 2P 操控的警察与普通 AI 警察使用完全一致的原始速度，仅冲刺时叠加倍率
      const base = E.PLAYER_SPEED_X * E.guardSpeedFactor(this.guards.length);
      const speed = base * (this.copSprintT > 0 ? COP_SPRINT_MULT : 1);
      g.acc += speed * dt;
      let steps = 0;
      while (g.acc >= E.GUARD_STEP && steps < 12) {
        g.acc -= E.GUARD_STEP;
        steps++;
        this._copStep(g, this.input2);
        if (g.hidden || g.state === 'trapL' || g.state === 'trapR' || g.state === 'reborn') {
          g.acc = 0;
          break;
        }
      }
      if (g.acc > E.GUARD_STEP * 2) g.acc = E.GUARD_STEP;
    }

    _copStep(g, dir) {
      if (this._aiFalling(g)) {
        this._aiMoveGuard(g, 'fall');
        return;
      }
      if (!dir) {
        this._aiMoveGuard(g, 'none');
        return;
      }
      this._aiMoveGuard(g, dir);
    }

    /* --------------------------- AI 与警察杂务 --------------------------- */

    _aiTick(dt) {
      if (this.isCheat('freeze')) return;
      const guardSpeed = E.PLAYER_SPEED_X * E.guardSpeedFactor(this.guards.length);
      for (let i = 0; i < this.guards.length; i++) {
        const g = this.guards[i];

        if (g.hidden) {
          g.rebornT -= dt;
          if (g.rebornT <= 0) this._respawnGuard(g);
          continue;
        }
        if (g.stunT > 0) {
          g.stunT -= dt;
          g.moving = false;
          g.acc = 0;
          continue;
        }
        if (g.state === 'trapL' || g.state === 'trapR') {
          g.trapT += dt;
          g.acc = 0;
          if (g.trapT >= E.TRAP_TIME) {
            g.state = 'climbOut';
            g.trapT = 0;
            g.animT = 0;
          }
        } else if (g === this.cop) {
          // 人类操控的警察：只有被困后自动爬出交给 AI，其余移动由 _copTick 负责
          if (g.state === 'climbOut') {
            g.acc += guardSpeed * dt;
            let steps = 0;
            while (g.acc >= E.GUARD_STEP && steps < 4) {
              g.acc -= E.GUARD_STEP;
              steps++;
              E.Game.prototype._guardStep.call(this, g);
              if (g.hidden || g.state !== 'climbOut') {
                g.acc = 0;
                break;
              }
            }
          }
        } else {
          g.acc += guardSpeed * dt;
          let steps = 0;
          while (g.acc >= E.GUARD_STEP && steps < 4) {
            g.acc -= E.GUARD_STEP;
            this._guardStep(g);
            steps++;
            if (g.hidden || g.state === 'trapL' || g.state === 'trapR' || g.state === 'reborn') {
              g.acc = 0;
              break;
            }
          }
          if (g.acc > E.GUARD_STEP * 2) g.acc = E.GUARD_STEP;
        }

        if (g.hidden) continue;

        // 警察（含 2 号玩家）同样会捡起金块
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

    /* --------------------------- 碰撞与胜负 --------------------------- */

    _detectCollision() {
      const r = this.runner;

      // 吃金块
      const gold = this.goldAt(r.x, r.y);
      if (gold) {
        gold.visible = false;
        this.collected++;
        this.score += E.SCORE_GOLD;
        this.emit('gold', { x: gold.x, y: gold.y, score: this.score });
        this._checkExit();
      }

      // 小偷收齐金块后到达顶行：小偷获胜
      if (this.exitOpen && r.y === 0 && Math.abs(r.oy) <= 0.26) {
        this._win();
        return;
      }

      // 被合拢的砖块封住（自己挖的坑）：扣 1 条命
      if (this.tile(r.x, r.y) === '#') {
        this._killRunner('brick');
        return;
      }

      if (this.isCheat('ghost')) return;
      if (r.invulnT > 0) return; // 重生后的短暂无敌

      // 撞到任意警察（红色 2 号玩家或橙色 AI）：一律扣 1 条命；沿用单人 2.5 / 2.6 的梯子豁免规则
      for (let i = 0; i < this.guards.length; i++) {
        const g = this.guards[i];
        if (g.hidden || g.state === 'reborn') continue;
        const dgx = Math.abs(g.x - r.x);
        const dgy = Math.abs(g.y - r.y);
        if (dgx + dgy > 1) continue;
        const guardOnLadder = g.state === 'updown' || this.tile(g.x, g.y) === 'H';
        if (guardOnLadder && g.x !== r.x) continue;
        const guardTouchingLadder =
          guardOnLadder || this.tile(g.x - 1, g.y) === 'H' || this.tile(g.x + 1, g.y) === 'H';
        const runnerFalling = r.state === 'fallL' || r.state === 'fallR' || r.fallGrace > 0;
        if (runnerFalling && guardTouchingLadder && !guardOnLadder) continue;
        const dx = Math.abs(g.x + g.ox - (r.x + r.ox));
        const dy = Math.abs(g.y + g.oy - (r.y + r.oy));
        if (dx < 0.62 && dy < 0.62) {
          if (this.isCheat('bounce')) {
            if (this.bounceCd <= 0) this._bounceGuard(g);
            return;
          }
          this._killRunner('guard');
          return;
        }
      }
    }

    /**
     * 90 秒限时到：地图上剩余宝箱 + 所有警察身上携带的宝箱全部直接归小偷；
     * 之后完全沿用关卡原有节奏（_checkExit() 自动开逃生梯，小偷自行逃脱过关）。
     */
    _copTimeout() {
      if (this.copTimeoutDone || this.state !== 'playing') return;
      this.copTimeoutDone = true;
      this.copTimeLeft = 0;
      for (let i = 0; i < this.golds.length; i++) {
        const gold = this.golds[i];
        if (!gold.visible) continue;
        gold.visible = false;
        gold.lost = false;
        this.collected++;
        this.score += E.SCORE_GOLD;
      }
      for (let i = 0; i < this.guards.length; i++) {
        const g = this.guards[i];
        if (!g.gold) continue;
        const gold = g.gold;
        g.gold = null;
        g.goldTimer = 0;
        gold.visible = false;
        gold.lost = false;
        this.collected++;
        this.score += E.SCORE_GOLD;
      }
      this._checkExit();
    }

    _win() {
      if (this.state !== 'playing') return;
      this.winner = 'thief';
      this.winReason = 'escape';
      E.Game.prototype._win.call(this);
    }

    /** 小偷死亡（被任意警察抓到 / 被合拢砖块封住）后由 main.js 调用：扣 1 条命，还有命则从上方重生。 */
    afterThiefDeath() {
      if (this.state !== 'dead') return;
      this.lives -= 1;
      if (this.lives <= 0) {
        this.lives = 0;
        this.state = 'over';
        this.winner = 'cop';
        this.winReason = 'lives';
        this.emit('duelEnd', this.summary());
        return;
      }
      this.respawnThief();
    }

    /**
     * 从关卡上方的随机位置重生：优先选前 5 行里「下方还有空位」的格子，生成后自然跳下 / 下落；
     * 没有这种格子时退而选最上方一层可站立的平台。不会落在守卫、金块、洞口或隐藏梯上。
     */
    _pickTopSpawn() {
      const drops = [];
      const maxY = Math.min(4, ROWS - 2);
      for (let y = 0; y <= maxY; y++) {
        for (let x = 0; x < COLS; x++) {
          if (this.cur[y][x] !== ' ') continue;
          if (this.base[y][x] === 'S') continue;
          if (this.isHole(x, y) || this.goldAt(x, y) || this.guardAt(x, y)) continue;
          const below = this.cur[y + 1][x];
          if (below !== ' ' && below !== '-' && below !== 'X') continue;
          drops.push({ x, y });
        }
      }
      if (drops.length) return pickOne(this, drops);
      const top = topStandRow(this, (x, y) => !!this.guardAt(x, y) || !!this.goldAt(x, y));
      if (top) return { x: pickOne(this, top.cands), y: top.y };
      return { x: this.startPos.x, y: this.startPos.y };
    }

    /** 警察回到出生点、洞复原；小偷从上方随机位置生成并跳下；已吃的金块进度保留。 */
    respawnThief() {
      for (const [, h] of this.holes) {
        if (this.base[h.y][h.x] === '#' && this.cur[h.y][h.x] === ' ') this.cur[h.y][h.x] = '#';
      }
      this.holes.clear();
      for (let i = 0; i < this.guards.length; i++) {
        const g = this.guards[i];
        const s = this.guardStarts[i] || { x: g.x, y: g.y };
        if (g.gold) {
          g.gold.visible = true;
          g.gold.lost = false;
          g.gold = null;
        }
        g.x = s.x;
        g.y = s.y;
        g.ox = 0;
        g.oy = 0;
        g.state = 'left';
        g.animT = 0;
        g.moving = false;
        g.hole = false;
        g.holey = -1;
        g.goldTimer = 0;
        g.trapT = 0;
        g.rebornT = 0;
        g.hidden = false;
        g.acc = 0;
        g.stunT = 0;
      }
      const r = this.runner;
      const p = this._pickTopSpawn();
      r.x = p.x;
      r.y = p.y;
      r.ox = 0;
      r.oy = 0;
      r.state = 'fallR'; // 从上方生成并跳下（下方为空则自然下落，落在平台上则立即站稳）
      r.face = 1;
      r.animT = 0;
      r.moving = false;
      r.digT = 0;
      r.fallGrace = E.FALL_GRACE || 0.28;
      r.dead = false;
      r.invulnT = COP_INVULN_TIME;
      this.state = 'playing';
      this.stateT = 0;
      this.deathCause = null;
      this.digBuffer = null;
      this.copSprintT = 0;
      this.copSprintCd = 0;
      this.copSwitchCd = 0;
      this.emit('respawn', { x: r.x, y: r.y });
    }

    summary() {
      return {
        mode: 'cop',
        winner: this.winner,
        reason: this.winReason,
        gold: this.collected,
        totalGold: this.totalGold,
        lives: this.lives,
        score: this.score,
        copIndex: this.copIndex,
        guardCount: this.guards.length,
      };
    }
  }

  /* ================================================================== */
  /* 双小偷模式                                                           */
  /* ================================================================== */

  class ThiefDuelGame extends E.Game {
    resetLevel() {
      E.Game.prototype.resetLevel.call(this);
      this._initDuel();
    }

    _initDuel() {
      this.mode = 'duel';
      this.input2 = this.input2 || null;
      this.digBuffer2 = null;
      this.holeOwner = new Map();
      this.winner = null;
      this.winReason = null;
      this.score2 = 0;
      this.timeLeft = DUEL_TIME_LIMIT;
      this.bumpCd = 0;
      this.digBuffer = null;

      // 0) 先清掉关卡原有金块（下面重新铺），并确定顶部「重生层」：
      //    最上方可站立的整行不铺宝箱，作为被抓后从上方重生的落点（不会白捡宝箱，也不会悬空）。
      //    只有该行确实在画面上方（底部以上至少 3 行）时才留空，避免单层测试房间被清空。
      this.golds = [];
      this.totalGold = 0;
      this.collected = 0;
      this.lostGold = 0;
      this.exitOpen = false;
      const top = topStandRow(this);
      this.respawnRow = top && top.y < ROWS - 3 ? top.y : -1;

      // 1) 选两名小偷的随机出生点：
      //    - 不生在顶部重生层（免得脚下没宝箱）；
      //    - 只选「可自由移动」的格子（isMobileCell：能走到足够大的区域），尽量避免生成在封闭砖缝 / 死坑里；
      //    - 优先彼此相距 ≥ 6 格，避免开局贴脸。
      const mobile = (p) => isMobileCell(this, p.x, p.y, DUEL_MOBILE_MIN);
      const stands = standCells(this, { noGuard: true }).filter((p) => p.y !== this.respawnRow);
      let pool = stands.filter(mobile);
      if (pool.length < 2) pool = stands.slice();
      if (pool.length < 2) pool = standCells(this, { noGuard: true, yMin: 0 }).filter(mobile);
      if (pool.length < 2) pool = standCells(this, { noGuard: true, yMin: 0 });
      let s1 = pickOne(this, pool);
      if (!s1) s1 = { x: 1, y: ROWS - 2 };
      const others = pool.filter((p) => p.x !== s1.x || p.y !== s1.y);
      const far = others.filter((p) => Math.abs(p.x - s1.x) + Math.abs(p.y - s1.y) >= 6);
      let s2 = pickOne(this, far.length ? far : others);
      if (!s2) s2 = { x: Math.min(COLS - 2, s1.x + 1), y: s1.y };

      this.startPos = { x: s1.x, y: s1.y };
      this.startPos2 = { x: s2.x, y: s2.y };
      const r1 = makeThief(s1.x, s1.y, 1, 1);
      this.runner = r1;
      this.runner2 = makeThief(s2.x, s2.y, 2, -1);

      // 2) 关卡原本没有警察时随机补一名，让「警察继续追击」成立
      if (this.guards.length === 0) {
        const p = pickOne(this, standCells(this, { noGuard: true, avoid: [s1, s2] }));
        if (p) this.guards.push(this._makeGuard(p.x, p.y));
      }

      // 3) 重建金块：地面铺满宝箱（不再沿用关卡原有的空中金块布局；顶部重生层留空）
      const occupied = (x, y) => this.guardAt(x, y) || (x === s1.x && y === s1.y) || (x === s2.x && y === s2.y);
      const placeGold = (x, y) => {
        this.golds.push({ x, y, visible: true, lost: false });
        this.totalGold++;
      };
      for (let y = 1; y < ROWS; y++) {
        if (y === this.respawnRow) continue;
        for (let x = 0; x < COLS; x++) {
          if (this.cur[y][x] !== ' ') continue;
          if (this.base[y][x] === 'S') continue;
          const below = y === ROWS - 1 ? '@' : this.cur[y + 1][x];
          if (below !== '#' && below !== '@' && below !== 'H') continue;
          if (occupied(x, y)) continue;
          placeGold(x, y);
        }
      }
      // 梯子迷宫类关卡（地面格极少）补充到梯子 / 绳索 / 其余空位，保证有足够的宝箱可抢
      if (this.totalGold < DUEL_MIN_GOLD) {
        const has = new Set(this.golds.map((g) => g.y * COLS + g.x));
        for (let y = 0; y < ROWS && this.totalGold < 48; y++) {
          if (y === this.respawnRow) continue;
          for (let x = 0; x < COLS && this.totalGold < 48; x++) {
            const t = this.cur[y][x];
            if (t !== 'H' && t !== '-' && t !== ' ') continue;
            if (this.base[y][x] === 'S') continue;
            if (occupied(x, y)) continue;
            if (has.has(y * COLS + x)) continue;
            placeGold(x, y);
            has.add(y * COLS + x);
          }
        }
      }
    }

    /* --------------------------- 输入 --------------------------- */

    setInput2(dir) {
      const valid = KEY_DIRS.indexOf(dir) >= 0;
      this.input2 = valid ? dir : null;
      if (valid) this._wake();
    }

    queueDig2(dir) {
      if (this.state === 'ready') this._wake();
      if (this.state !== 'playing') return;
      this.digBuffer2 = { dir: dir < 0 ? -1 : 1, ttl: 0.18 };
    }

    /**
     * 自杀重生（被卡住时的自救）：立刻在随机可移动位置重生，不扣宝箱、不等待；
     * 每次使用后 2 秒冷却，避免被当成无限瞬移。
     */
    suicide(which) {
      if (this.state === 'ready') this._wake();
      if (this.state !== 'playing') return false;
      const t = which === 2 ? this.runner2 : this.runner;
      if (!t || t.dead) return false;
      if (t.suicideCd > 0) return false;
      t.suicideCd = DUEL_SUICIDE_CD;
      t.bumpT = 0;
      this._respawnThief(t, true);
      return true;
    }

    /* --------------------------- 主循环 --------------------------- */

    update(dt) {
      dt = Math.min(Math.max(dt, 0), 0.05) * this.speedScale;

      if (this.state === 'intro') {
        this.stateT += dt;
        if (this.stateT >= E.INTRO_TIME) {
          this.state = 'ready';
          this.stateT = 0;
          this.emit('ready');
          if (this.inputKey || this.input2) this._wake();
        }
        return;
      }
      if (this.state === 'ready') {
        this.stateT += dt;
        return;
      }
      if (this.state !== 'playing') return;

      this.time += dt;
      if (this.bumpCd > 0) this.bumpCd -= dt;
      if (this.digBuffer) {
        this.digBuffer.ttl -= dt;
        if (this.digBuffer.ttl <= 0) this.digBuffer = null;
      }
      if (this.digBuffer2) {
        this.digBuffer2.ttl -= dt;
        if (this.digBuffer2.ttl <= 0) this.digBuffer2 = null;
      }

      this._updateHoles(dt);
      this._tickThief(1, dt);
      this._tickThief(2, dt);
      this._aiTick(dt);
      if (this.state === 'playing') this._duelCollisions(dt);
    }

    _tickThief(which, dt) {
      const t = which === 1 ? this.runner : this.runner2;
      if (t.dead) {
        t.respawnT -= dt;
        if (t.respawnT <= 0) this._respawnThief(t);
        return;
      }
      if (t.bumpT > 0) t.bumpT = Math.max(0, t.bumpT - dt);
      if (t.invulnT > 0) t.invulnT = Math.max(0, t.invulnT - dt);
      if (t.suicideCd > 0) t.suicideCd = Math.max(0, t.suicideCd - dt);
      if (t.fallGrace > 0) t.fallGrace -= dt;

      // 临时把 this.runner / inputKey / digBuffer 换成当前小偷，复用单人的 _runnerTick
      const keepRunner = this.runner;
      const keepKey = this.inputKey;
      const keepDig = this.digBuffer;
      this.runner = t;
      if (which === 2) {
        this.inputKey = t.bumpT > 0 ? null : this.input2;
        this.digBuffer = t.bumpT > 0 ? null : this.digBuffer2;
      } else {
        this.inputKey = t.bumpT > 0 ? null : keepKey;
        this.digBuffer = t.bumpT > 0 ? null : keepDig;
      }
      E.Game.prototype._runnerTick.call(this, dt);
      if (which === 2) this.digBuffer2 = this.digBuffer;
      this.runner = keepRunner;
      this.inputKey = keepKey;
      this.digBuffer = keepDig;
    }

    tryDig(dir) {
      const ok = E.Game.prototype.tryDig.call(this, dir);
      if (ok) {
        const t = this.runner;
        const owner = t === this.runner2 ? 2 : 1;
        const d = dir < 0 ? -1 : 1;
        this.holeOwner.set((t.y + 1) * COLS + (t.x + d), owner);
      }
      return ok;
    }

    /* --------------------------- 警察 AI --------------------------- */

    _pickTarget(g) {
      const a = this.runner;
      const b = this.runner2;
      if (a.dead && b.dead) return null;
      if (a.dead) return b;
      if (b.dead) return a;
      const da = Math.abs(a.x - g.x) + Math.abs(a.y - g.y);
      const db = Math.abs(b.x - g.x) + Math.abs(b.y - g.y);
      if (da < db) return a;
      if (db < da) return b;
      // 距离相同：优先追金块更多的领先者（温和的平衡机制）
      if (a.gold !== b.gold) return a.gold > b.gold ? a : b;
      return (g.x + g.y) % 2 ? a : b;
    }

    _guardStep(g) {
      if (g.hidden || g.state === 'trapL' || g.state === 'trapR' || g.state === 'reborn') return;
      const target = this._pickTarget(g);
      if (!target) return;
      const keep = this.runner;
      this.runner = target;
      E.Game.prototype._guardStep.call(this, g);
      this.runner = keep;
    }

    _aiTick(dt) {
      if (this.isCheat('freeze')) return;
      const guardSpeed = E.PLAYER_SPEED_X * E.guardSpeedFactor(this.guards.length);
      for (let i = 0; i < this.guards.length; i++) {
        const g = this.guards[i];
        if (g.hidden) {
          g.rebornT -= dt;
          if (g.rebornT <= 0) this._respawnGuard(g);
          continue;
        }
        if (g.stunT > 0) {
          g.stunT -= dt;
          g.moving = false;
          g.acc = 0;
          continue;
        }
        if (g.state === 'trapL' || g.state === 'trapR') {
          g.trapT += dt;
          g.acc = 0;
          if (g.trapT >= E.TRAP_TIME) {
            g.state = 'climbOut';
            g.trapT = 0;
            g.animT = 0;
          }
        } else {
          g.acc += guardSpeed * dt;
          let steps = 0;
          while (g.acc >= E.GUARD_STEP && steps < 4) {
            g.acc -= E.GUARD_STEP;
            this._guardStep(g);
            steps++;
            if (g.hidden || g.state === 'trapL' || g.state === 'trapR' || g.state === 'reborn') {
              g.acc = 0;
              break;
            }
          }
          if (g.acc > E.GUARD_STEP * 2) g.acc = E.GUARD_STEP;
        }
        if (g.hidden) continue;
        // 双小偷模式：警察只负责追击，不捡金块（宝箱全部留给两名小偷争抢）
        if (this.tile(g.x, g.y) === '#') this._buryGuard(g);
      }
    }

    /** 顶部第一层可站立平台（委托模块级 topStandRow，保留方法名方便测试 / 子类使用）。 */
    _topStandRow(exclude, accept) {
      return topStandRow(this, exclude, accept);
    }

    _respawnGuard(g) {
      const found = topStandRow(
        this,
        (x, y) =>
          (this.runner && this.runner.x === x && this.runner.y === y) ||
          (this.runner2 && this.runner2.x === x && this.runner2.y === y)
      );
      if (!found) {
        g.rebornT = 0.15;
        return;
      }
      const chosen = {
        x: found.cands[Math.floor(this.rng() * found.cands.length) % found.cands.length],
        y: found.y,
      };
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

    _buryGuard(g) {
      if (g.gold) {
        const gold = g.gold;
        g.gold = null;
        gold.visible = true;
        gold.lost = false;
      }
      g.hidden = true;
      g.state = 'reborn';
      g.rebornT = E.REBORN_TIME;
      g.acc = 0;
      g.hole = false;
      g.holey = -1;
      g.goldTimer = 0;
      this.emit('buried', { x: g.x, y: g.y });
    }

    /* --------------------------- 金块与洞口 --------------------------- */

    _checkExit() {
      /* 双小偷模式没有出口与隐藏梯：胜负只看金块数量 */
    }

    _crushGoldAt(x, y) {
      for (let i = 0; i < this.golds.length; i++) {
        const gold = this.golds[i];
        if (!gold.visible || gold.x !== x || gold.y !== y) continue;
        gold.visible = false;
        gold.lost = false;
        const owner = this.holeOwner.get(y * COLS + x);
        if (owner === 1) {
          this.runner.gold += 1;
          this.score += E.SCORE_GOLD;
          this.emit('gold', { x, y, by: 1, crushed: true, score: this.score });
        } else if (owner === 2) {
          this.runner2.gold += 1;
          this.score2 += E.SCORE_GOLD;
          this.emit('gold', { x, y, by: 2, crushed: true, score: this.score2 });
        } else {
          this.totalGold = Math.max(0, this.totalGold - 1);
          this.emit('gold', { x, y, crushed: true, vanished: true });
        }
      }
    }

    _dropGoldTrapped(g, x, y) {
      // 双小偷模式下警察不会携带金块；保留兜底：真携带时把金块放回坑上方或原地
      if (!g.gold) return;
      const gold = g.gold;
      g.gold = null;
      g.goldTimer = -2;
      const head = y > 0 ? this.cur[y - 1][x] : null;
      if (head !== null && head !== '#' && head !== '@' && head !== 'X') {
        gold.x = x;
        gold.y = y - 1;
      } else {
        gold.x = x;
        gold.y = y;
      }
      gold.visible = true;
      gold.lost = false;
      this.emit('goldDrop', { x: gold.x, y: gold.y });
    }

    /* --------------------------- 碰撞与抢夺 --------------------------- */

    _guardTouches(g, r) {
      const dgx = Math.abs(g.x - r.x);
      const dgy = Math.abs(g.y - r.y);
      if (dgx + dgy > 1) return false;
      const guardOnLadder = g.state === 'updown' || this.tile(g.x, g.y) === 'H';
      if (guardOnLadder && g.x !== r.x) return false;
      const guardTouchingLadder =
        guardOnLadder || this.tile(g.x - 1, g.y) === 'H' || this.tile(g.x + 1, g.y) === 'H';
      const runnerFalling = r.state === 'fallL' || r.state === 'fallR' || r.fallGrace > 0;
      if (runnerFalling && guardTouchingLadder && !guardOnLadder) return false;
      const dx = Math.abs(g.x + g.ox - (r.x + r.ox));
      const dy = Math.abs(g.y + g.oy - (r.y + r.oy));
      return dx < 0.62 && dy < 0.62;
    }

    _duelCollisions(dt) {
      const a = this.runner;
      const b = this.runner2;
      const list = [a, b];

      // 1) 吃金块 / 被合拢砖块封住
      for (let k = 0; k < 2; k++) {
        const t = list[k];
        if (t.dead) continue;
        const gold = this.goldAt(t.x, t.y);
        if (gold) {
          gold.visible = false;
          t.gold += 1;
          if (k === 0) this.score += E.SCORE_GOLD;
          else this.score2 += E.SCORE_GOLD;
          this.emit('gold', { x: gold.x, y: gold.y, by: k + 1, score: k === 0 ? this.score : this.score2 });
        }
        if (this.tile(t.x, t.y) === '#') {
          this._killThief(t, 'brick');
        }
      }

      // 2) 撞到警察（重生无敌期内不判定）
      for (let i = 0; i < this.guards.length; i++) {
        const g = this.guards[i];
        if (g.hidden || g.state === 'reborn') continue;
        for (let k = 0; k < 2; k++) {
          const t = list[k];
          if (t.dead || t.invulnT > 0) continue;
          if (this._guardTouches(g, t)) this._killThief(t, 'guard');
        }
      }

      // 3) 两名小偷相撞：金块少的一方抢走多的一方 1 个宝箱
      if (!a.dead && !b.dead && this.bumpCd <= 0) {
        const dx = Math.abs(a.x + a.ox - (b.x + b.ox));
        const dy = Math.abs(a.y + a.oy - (b.y + b.oy));
        if (dx < 0.62 && dy < 0.62) this._bumpThieves(a, b);
      }

      // 4) 结束条件：宝箱抢光 / 时间到
      if (this.state !== 'playing') return;
      let remain = 0;
      for (let i = 0; i < this.golds.length; i++) {
        if (this.golds[i].visible && !this.golds[i].lost) remain++;
      }
      if (remain === 0) {
        this._endDuel('all');
        return;
      }
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this._endDuel('time');
      }
    }

    _bumpThieves(a, b) {
      this.bumpCd = DUEL_BUMP_CD;
      a.bumpT = DUEL_BUMP_STUN;
      b.bumpT = DUEL_BUMP_STUN;

      let poor = null;
      let rich = null;
      if (a.gold < b.gold) {
        poor = a;
        rich = b;
      } else if (b.gold < a.gold) {
        poor = b;
        rich = a;
      }
      if (poor && rich) {
        const n = Math.min(DUEL_STEAL, rich.gold);
        poor.gold += n;
        rich.gold -= n;
        this.emit('steal', {
          from: rich.id,
          to: poor.id,
          n,
          x: rich.x,
          y: rich.y,
          p1: a.gold,
          p2: b.gold,
        });
      }
      // 双方各向反方向弹开一格（能走才弹）
      const dir = a.x <= b.x ? -1 : 1;
      this._knockThief(a, dir);
      this._knockThief(b, -dir);
    }

    _knockThief(t, dir) {
      const nx = t.x + dir;
      if (this.inBounds(nx, t.y) && this.canMove(nx, t.y) && !this.guardAt(nx, t.y)) {
        t.x = nx;
        t.ox = 0;
        t.oy = 0;
        t.state = 'stop';
        t.moving = false;
        t.animT = 0;
      }
    }

    _killThief(t, cause) {
      if (t.dead) return;
      if (cause === 'guard' && t.invulnT > 0) return;
      t.dead = true;
      t.respawnT = DUEL_RESPAWN_TIME;
      t.moving = false;
      t.state = 'stop';
      t.digT = 0;
      t.ox = 0;
      t.oy = 0;
      const player = t === this.runner ? 1 : 2;
      let dropped = false;
      if (t.gold > 0) {
        t.gold -= 1;
        this._dropThiefGold(t.x, t.y);
        dropped = true;
      }
      this.emit('duelDie', {
        player,
        cause,
        x: t.x,
        y: t.y,
        dropped,
        p1: this.runner.gold,
        p2: this.runner2.gold,
      });
    }

    /** 死亡掉落 1 个宝箱回到场地（不改变 totalGold：只是从小偷口袋回到地图上）。 */
    _dropThiefGold(x, y) {
      let pos = null;
      if (this.inBounds(x, y) && this.cur[y][x] === ' ' && !this.isHole(x, y)) pos = { x, y };
      if (!pos) {
        for (let yy = y - 1; yy >= 0 && !pos; yy--) {
          if (this.cur[yy][x] === ' ' && !this.isHole(x, yy)) pos = { x, y: yy };
        }
      }
      if (!pos) {
        for (let yy = 1; yy < ROWS && !pos; yy++) {
          for (let xx = 0; xx < COLS && !pos; xx++) {
            if (this.cur[yy][xx] === ' ' && !this.isHole(xx, yy)) pos = { x: xx, y: yy };
          }
        }
      }
      if (!pos) return;
      this.golds.push({ x: pos.x, y: pos.y, visible: true, lost: false });
      this.emit('goldDrop', { x: pos.x, y: pos.y, from: 'death' });
    }

    _respawnThief(t, suicide) {
      const other = t === this.runner ? this.runner2 : this.runner;
      const exclude = (x, y) => other && !other.dead && other.x === x && other.y === y;
      // 优先选「可自由移动」的重生点（isMobileCell），避免重生在封闭砖缝 / 死坑里再次被卡住
      const mobile = (x, y) => isMobileCell(this, x, y, DUEL_MOBILE_MIN);
      const found = topStandRow(this, exclude, mobile) || topStandRow(this, exclude);
      if (!found) {
        t.respawnT = 0.2;
        return;
      }
      const chosen = {
        x: found.cands[Math.floor(this.rng() * found.cands.length) % found.cands.length],
        y: found.y,
      };
      t.x = chosen.x;
      t.y = chosen.y;
      t.ox = 0;
      t.oy = 0;
      t.state = 'stop';
      t.face = 1;
      t.animT = 0;
      t.moving = false;
      t.digDir = 0;
      t.digT = 0;
      t.fallGrace = 0;
      t.dead = false;
      t.respawnT = 0;
      t.invulnT = DUEL_INVULN_TIME;
      t.bumpT = 0;
      this.emit('duelRespawn', {
        player: t === this.runner ? 1 : 2,
        x: t.x,
        y: t.y,
        suicide: !!suicide,
      });
    }

    _endDuel(reason) {
      if (this.state !== 'playing') return;
      const p1 = this.runner.gold;
      const p2 = this.runner2.gold;
      const winner = p1 > p2 ? 'p1' : p2 > p1 ? 'p2' : 'draw';
      this.state = 'over';
      this.stateT = 0;
      this.winner = winner;
      this.winReason = reason;
      this.runner.moving = false;
      this.runner2.moving = false;
      this.emit('duelEnd', this.summary());
    }

    summary() {
      return {
        mode: 'duel',
        winner: this.winner,
        reason: this.winReason,
        p1: this.runner.gold,
        p2: this.runner2.gold,
        p1Score: this.score,
        p2Score: this.score2,
        timeLeft: Math.max(0, Math.ceil(this.timeLeft)),
        totalGold: this.totalGold,
      };
    }
  }

  const api = {
    CopGame,
    ThiefDuelGame,
    COP_LIVES,
    COP_SPRINT_TIME,
    COP_SPRINT_MULT,
    COP_SPRINT_CD,
    COP_SWITCH_CD,
    COP_INVULN_TIME,
    DUEL_TIME_LIMIT,
    DUEL_RESPAWN_TIME,
    DUEL_INVULN_TIME,
    DUEL_BUMP_CD,
    DUEL_BUMP_STUN,
    DUEL_STEAL,
    DUEL_MIN_GOLD,
    DUEL_SUICIDE_CD,
    DUEL_MOBILE_MIN,
    isMobileCell,
  };

  root.LodeModes = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
