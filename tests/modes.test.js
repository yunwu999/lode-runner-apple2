/* Node 逻辑测试（3.0 双人模式）：node tests/modes.test.js */
'use strict';

const assert = require('assert');
const E = require('../engine.js');
const M = require('../modes.js');
const packs = require('../levels.js');

const DT = 1 / 60;
let passed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('  ok  ' + name);
  } catch (err) {
    console.error('FAIL  ' + name);
    console.error(err && err.stack ? err.stack : err);
    process.exitCode = 1;
  }
}

function blank(lines) {
  const rows = [];
  for (let y = 0; y < 16; y++) rows.push(((lines && lines[y]) || '').padEnd(28, ' ').slice(0, 28));
  return rows;
}

function step(game, seconds, input) {
  if (input !== undefined) game.setInput(input);
  const n = Math.round(seconds / DT);
  for (let i = 0; i < n; i++) game.update(DT);
}

function startDual(rows, Ctor, opts) {
  opts = opts || {};
  const events = [];
  const g = new Ctor(rows, Object.assign({ onEvent: (t, d) => events.push({ t, d }), rng: () => 0 }, opts));
  g.events = events;
  step(g, E.INTRO_TIME + 0.02);
  assert.strictEqual(g.state, 'ready', 'intro 结束后进入 ready 等待玩家按键');
  g.start();
  assert.strictEqual(g.state, 'playing');
  return g;
}

function ev(g, type) {
  return g.events.filter((e) => e.t === type);
}

/** 一个简单的单层房间：第 15 行整排砖块，第 14 行放角色。 */
function room(row14) {
  const lines = [];
  for (let y = 0; y < 14; y++) lines.push('');
  lines.push(row14);
  lines.push('############################');
  return blank(lines);
}

/** 带梯子出口的测试关：x=1 从第 1 行到第 13 行是梯子，第 0 行是隐藏梯 S。 */
function exitRoom(row14) {
  const lines = [];
  lines.push(' S                          ');
  for (let y = 1; y <= 13; y++) lines.push(' H                          ');
  lines.push(row14);
  lines.push('############################');
  return blank(lines);
}

/* ================================================================== */
/* 警察模式                                                             */
/* ================================================================== */

test('3.0 警察模式：初始化——P1 在起点，P2 随机成为地图上的一名警察', () => {
  const rows = room(' &  0    0    0            ');
  const g0 = new M.CopGame(rows, { rng: () => 0 });
  assert.strictEqual(g0.mode, 'cop');
  assert.strictEqual(g0.guards.length, 3);
  assert.strictEqual(g0.copIndex, 0);
  assert.strictEqual(g0.cop, g0.guards[0]);
  assert.strictEqual(g0.runner.x, 1);
  assert.strictEqual(g0.runner.y, 14);
  const g9 = new M.CopGame(rows, { rng: () => 0.999 });
  assert.strictEqual(g9.copIndex, 2, 'rng 接近 1 时随机到最后一名警察');
  assert.strictEqual(g9.cop, g9.guards[2]);
  assert.strictEqual(g9.copSprintCd, 0);
  assert.strictEqual(g9.lives, M.COP_LIVES, '警察模式小偷固定 3 条命');
  assert.strictEqual(g9.runner.invulnT, 0);
  assert.strictEqual(typeof g9.copDig, 'undefined', '警察没有打洞能力');
  assert.strictEqual('copDigLeft' in g9, false);
});

test('3.0 警察模式：关卡没有警察时随机补一名，保证 2 号玩家可玩', () => {
  const rows = room(' &     $                    ');
  const g = startDual(rows, M.CopGame);
  assert.strictEqual(g.guards.length, 1);
  assert.ok(g.cop);
  assert.notStrictEqual(g.cop.x, g.runner.x);
});

test('3.0 警察模式：2 号玩家方向键自由移动警察，P1 不动时不移动', () => {
  const rows = room(' &  0                      ');
  const g = startDual(rows, M.CopGame);
  const cop = g.cop;
  const x0 = cop.x;
  const y0 = cop.y;
  g.setInput2('right');
  step(g, 1.0);
  assert.ok(cop.x > x0, '警察应向右移动');
  assert.strictEqual(cop.y, y0);
  assert.strictEqual(g.runner.x, 1, 'P1 没按方向键，小偷保持不动');
  g.setInput2('left');
  const x1 = cop.x;
  step(g, 0.4);
  assert.ok(cop.x < x1, '改按左键后警察向左移动');
  g.setInput2(null);
});

test('3.0 警察模式：等待阶段（ready）任一玩家按键才唤醒，之前警察与小偷都不动', () => {
  const rows = room(' &  0                      ');
  const g = new M.CopGame(rows, { rng: () => 0.5 });
  step(g, E.INTRO_TIME + 0.05);
  assert.strictEqual(g.state, 'ready');
  const gx = g.cop.x;
  step(g, 0.5);
  assert.strictEqual(g.state, 'ready');
  assert.strictEqual(g.cop.x, gx, 'ready 期间警察不动');
  assert.strictEqual(g.runner.x, 1, 'ready 期间小偷不动');
  g.setInput2('right');
  assert.strictEqual(g.state, 'playing', '2 号玩家按方向键即可开始');
});

test('3.0 警察模式：切换警察——换到下一名、变红对象切换、冷却内不能连切', () => {
  // 小偷放在最右侧，避免切换冷却等待期间被 AI 警察抓到导致对局结束
  const rows = room('   0    0    0          &   ');
  const g = startDual(rows, M.CopGame);
  assert.strictEqual(g.cop, g.guards[0]);
  assert.strictEqual(g.copSwitch(), true);
  assert.strictEqual(g.cop, g.guards[1], '切换到下一名警察');
  assert.strictEqual(g.copIndex, 1);
  assert.ok(g.copSwitchCd > 0);
  assert.strictEqual(g.copSwitch(), false, '冷却期间不能连续切换');
  step(g, M.COP_SWITCH_CD + 0.05);
  assert.strictEqual(g.copSwitch(), true);
  assert.strictEqual(g.cop, g.guards[2]);
  step(g, M.COP_SWITCH_CD + 0.05);
  assert.strictEqual(g.copSwitch(), true);
  assert.strictEqual(g.cop, g.guards[0], '循环切换回第一名');
  assert.ok(ev(g, 'copSwitch').length >= 3);
});

test('3.0 警察模式：只有一名警察时切换无效；被埋/困坑的警察会被跳过', () => {
  const one = startDual(room(' &  0                      '), M.CopGame);
  assert.strictEqual(one.copSwitch(), false);

  const g = startDual(room(' &  0    0    0            '), M.CopGame);
  g.guards[1].hidden = true; // 被埋
  g.guards[2].state = 'trapL'; // 困在坑里
  assert.strictEqual(g.copSwitch(), false, '其余警察都不可用时切换失败');
  g.guards[1].hidden = false;
  assert.strictEqual(g.copSwitch(), true);
  assert.strictEqual(g.cop, g.guards[1], '跳过困坑的守卫，切换到被埋后重生的守卫');
});

test('3.0 警察模式：切换后原警察交还 AI，会继续追击小偷', () => {
  const rows = room(' & 0 0                      ');
  const g = startDual(rows, M.CopGame);
  assert.strictEqual(g.cop, g.guards[0]);
  const old = g.guards[0];
  const oldX = old.x;
  g.copSwitch();
  assert.strictEqual(g.cop, g.guards[1]);
  g.setInput2('right'); // 2 号玩家操控新警察往右走
  step(g, 0.8);
  assert.ok(old.x < oldX, '原警察恢复 AI 后向小偷（左侧）靠近');
});

test('3.0 警察模式：冲刺 2 秒加速 2 倍，冷却 8 秒', () => {
  const rows = room(' &  0                      ');
  const g = startDual(rows, M.CopGame);
  const cop = g.cop;
  assert.strictEqual(M.COP_SPRINT_TIME, 2.0);
  assert.strictEqual(M.COP_SPRINT_MULT, 2.0);
  assert.strictEqual(M.COP_SPRINT_CD, 8.0);
  // 普通速度 0.5 秒
  g.setInput2('right');
  step(g, 0.5);
  const normal = cop.x - 4;
  // 回到起点重置位移
  cop.x = 4;
  cop.ox = 0;
  cop.acc = 0;
  assert.strictEqual(g.copSprint(), true);
  assert.strictEqual(g.copSprintT, M.COP_SPRINT_TIME);
  assert.strictEqual(g.copSprintCd, M.COP_SPRINT_CD);
  assert.strictEqual(g.copSprint(), false, '冲刺期间 / 冷却内不能再次冲刺');
  step(g, 0.5);
  const boosted = cop.x - 4;
  assert.ok(boosted > normal * 1.8, `冲刺位移 ${boosted} 应约为普通位移 ${normal} 的 2 倍`);
  step(g, M.COP_SPRINT_TIME - 0.5 + 0.05);
  assert.strictEqual(g.copSprintT, 0, '2 秒后冲刺结束');
  assert.strictEqual(g.copSprint(), false, '冷却中不能冲刺');
  step(g, M.COP_SPRINT_CD);
  assert.strictEqual(g.copSprintCd, 0);
  assert.strictEqual(g.copSprint(), true, '冷却结束后可再次冲刺');
});

test('3.0 警察模式：取消打洞能力——没有 copDig / copDigLeft，跑动中也不会出现任何洞', () => {
  const rows = room(' &  0                      ');
  const g = startDual(rows, M.CopGame);
  assert.strictEqual(typeof g.copDig, 'undefined');
  assert.strictEqual('copDigLeft' in g, false);
  assert.strictEqual('copDigLock' in g, false);
  assert.strictEqual('COP_DIG_MAX' in M, false, '不再导出 COP_DIG_MAX');
  assert.strictEqual('COP_DIG_LOCK' in M, false, '不再导出 COP_DIG_LOCK');
  assert.strictEqual(M.COP_LIVES, 3);
  // P2 操控警察左右跑动、按冲刺，全程不会产生任何洞
  g.setInput2('right');
  step(g, 1.2);
  g.copSprint();
  step(g, 0.8);
  g.setInput2('left');
  step(g, 1.5);
  g.setInput2(null);
  assert.strictEqual(g.holes.size, 0, '警察模式下不会出现洞');
});

test('3.0 警察模式：所有警察之间可互相穿越，不会碰撞后卡住', () => {
  const rows = room(' & 0        0              ');
  const g = startDual(rows, M.CopGame, { rng: () => 0 });
  const cop = g.cop; // 被 P2 操控（无输入时静止）
  const ai = g.guards[1];
  // 1) 带 exclude 的查询不把其他警察当障碍；不带 exclude 的查询仍返回（跑者下落 / 重生落点判定沿用）
  assert.strictEqual(g.guardAt(cop.x, cop.y, ai), null, '带 exclude：别的警察不是障碍');
  assert.strictEqual(g.guardAt(cop.x, cop.y), cop, '不带 exclude：仍能找到该警察');

  // 2) AI 警察从后面走过静止的 P2 警察所在格：同一时刻可以站在同一格并继续前进
  const r = g.runner;
  r.x = 24; r.y = 14; r.ox = 0; r.oy = 0; r.state = 'stop'; r.fallGrace = 0; r.invulnT = 0;
  cop.x = 8; cop.y = 14; cop.ox = 0; cop.oy = 0; cop.acc = 0; cop.state = 'left';
  ai.x = 5; ai.y = 14; ai.ox = 0; ai.oy = 0; ai.acc = 0; ai.state = 'left';
  let overlap = 0;
  for (let i = 0; i < 150 && g.state === 'playing'; i++) {
    g.update(DT);
    if (ai.x === cop.x && ai.y === cop.y) overlap++;
  }
  assert.ok(overlap > 0, 'AI 警察应与静止的 P2 警察重叠穿过');
  assert.ok(ai.x > 9, `AI 警察应穿过 x=8 的警察继续向右，实际 x=${ai.x}`);
  assert.strictEqual(cop.x, 8, '静止的 P2 警察位置不变');

  // 3) 迎面相遇：P2 操控警察向右、AI 警察向左，互相穿过而不是顶牛卡死
  cop.x = 12; cop.y = 14; cop.ox = 0; cop.oy = 0; cop.acc = 0; cop.state = 'left';
  ai.x = 14; ai.y = 14; ai.ox = 0; ai.oy = 0; ai.acc = 0; ai.state = 'left';
  r.x = 3; r.y = 14; r.ox = 0; r.oy = 0; r.state = 'stop'; r.fallGrace = 0;
  g.setInput2('right');
  // 2P 警察采用普通 AI 警察的原始速度（明显慢于小偷），给足穿越时间
  for (let i = 0; i < 120 && g.state === 'playing'; i++) g.update(DT);
  g.setInput2(null);
  assert.strictEqual(g.state, 'playing');
  assert.ok(cop.x > 14, `P2 警察应穿过 AI 警察走到右侧，实际 x=${cop.x}`);
  assert.ok(ai.x < 12.5, `AI 警察应穿过 P2 警察走到左侧，实际 x=${ai.x}`);
});

test('3.0 警察模式：小偷被合拢的砖块夹住同样只扣 1 条命并从上方重生', () => {
  const rows = room(' &  0                      ');
  const g = startDual(rows, M.CopGame);
  const r = g.runner;
  r.x = 6; r.y = 14; r.ox = 0; r.oy = 0; r.state = 'stop';
  // 在 (6,15) 放一个已挖开的洞，让小偷掉进去
  g.holes.set(15 * 28 + 6, { x: 6, y: 15, phase: 'open', t: 0, dir: 1 });
  g.cur[15][6] = ' ';
  step(g, 0.4);
  assert.strictEqual(r.y, 15, '小偷掉进洞里');
  const h = g.holeAt(6, 15);
  h.phase = 'fill';
  h.t = E.HOLE_FILL_TIME - 0.005;
  step(g, DT + 0.01);
  assert.strictEqual(g.state, 'dying', '被合拢砖块夹住进入死亡演出，而不是直接判负');
  assert.strictEqual(g.deathCause, 'brick');
  assert.strictEqual(g.lives, 3, '还没扣命（等 deathDone 后由 afterThiefDeath 结算）');
  step(g, E.DEATH_TIME + 0.05);
  assert.strictEqual(g.state, 'dead');
  g.afterThiefDeath();
  assert.strictEqual(g.lives, 2, '只扣 1 条命');
  assert.strictEqual(g.state, 'playing');
  assert.ok(r.y <= 4, `从上方重生，实际 y=${r.y}`);
  assert.ok(r.invulnT > 0, '重生带无敌');
  assert.strictEqual(g.cur[15][6], '#', '洞复原');
});

test('3.0 警察模式：P2 红色警察抓到小偷只扣 1 条命并上方重生，3 条命耗尽才判警察胜', () => {
  const rows = room(' &  0                      ');
  const g = startDual(rows, M.CopGame);
  const cop = g.cop;
  const r = g.runner;
  // 第 1 次：P2 操控警察走到小偷身上
  cop.x = 3; cop.y = 14; cop.ox = 0; cop.oy = 0; cop.acc = 0;
  r.x = 1; r.y = 14; r.ox = 0; r.oy = 0; r.state = 'stop'; r.invulnT = 0;
  g.setInput2('left');
  step(g, 1.2);
  g.setInput2(null);
  assert.ok(ev(g, 'die').length >= 1, 'P2 警察碰到小偷会死亡');
  assert.strictEqual(g.winner, null, 'P2 抓到不直接结束对局');
  assert.strictEqual(g.state, 'dead');
  g.afterThiefDeath();
  assert.strictEqual(g.lives, 2, '3 → 2');
  assert.strictEqual(g.state, 'playing');
  assert.ok(r.y <= 4, `从上方随机位置重生，实际 y=${r.y}`);
  assert.ok(r.invulnT > 0, '重生带无敌');
  // 再死两次：3 条命全部耗尽
  for (let k = 0; k < 2; k++) {
    r.invulnT = 0;
    g._killRunner('guard');
    step(g, E.DEATH_TIME + 0.05);
    assert.strictEqual(g.state, 'dead');
    g.afterThiefDeath();
  }
  assert.strictEqual(g.lives, 0);
  assert.strictEqual(g.state, 'over');
  assert.strictEqual(g.winner, 'cop');
  assert.strictEqual(g.winReason, 'lives');
  assert.ok(ev(g, 'duelEnd').some((e) => e.d.winner === 'cop' && e.d.reason === 'lives' && e.d.lives === 0 && e.d.mode === 'cop'));
});

test('3.0 警察模式：AI 警察抓到小偷只扣 1 条命并上方重生，金块进度保留', () => {
  // 两名警察：rng≈1 让 P2 操控远端 x=20 的警察，x=4 的警察留给 AI
  const rows = room(' & 0 $              0       ');
  const g = startDual(rows, M.CopGame, { rng: () => 0.99 });
  // 先让小偷吃掉金块 (5,14)，再让 AI 警察抓住他
  g.runner.x = 5;
  g.runner.y = 14;
  step(g, 0.1);
  assert.strictEqual(g.collected, 1);
  assert.strictEqual(g.exitOpen, true);
  const guard = g.guards[0];
  g.runner.x = 4;
  g.runner.y = 14;
  g.runner.ox = 0;
  g.runner.oy = 0;
  g.runner.state = 'stop';
  g.runner.invulnT = 0;
  guard.x = 3;
  guard.y = 14;
  guard.ox = 0;
  guard.oy = 0;
  guard.state = 'right';
  step(g, 1.0);
  assert.ok(ev(g, 'die').length >= 1, '被 AI 警察碰到会死亡');
  assert.notStrictEqual(g.winner, 'cop', 'AI 抓人不直接判负');
  // 等 deathDone → main.js 调用 afterThiefDeath
  step(g, E.DEATH_TIME + 0.05);
  assert.strictEqual(g.state, 'dead');
  g.afterThiefDeath();
  assert.strictEqual(g.lives, 2, 'AI 抓到同样只扣 1 条命');
  assert.strictEqual(g.state, 'playing');
  assert.ok(g.runner.y <= 4, `从上方随机位置重生，实际 y=${g.runner.y}`);
  assert.ok(g.runner.invulnT > 0, '重生带无敌');
  assert.ok(!(g.runner.x === 1 && g.runner.y === 14), '不再回到起点');
  assert.strictEqual(g.collected, 1, '金块进度保留');
  assert.strictEqual(g.exitOpen, true);
  assert.strictEqual(g.guards[0].x, g.guardStarts[0].x, '警察回到出生点');
  assert.strictEqual(g.guards[0].y, g.guardStarts[0].y);
});

test('3.0 警察模式：小偷固定 3 条命（忽略外部 lives 设置），全部耗尽 → 警察获胜（reason=lives）', () => {
  const rows = room(' &  0                      ');
  const g = startDual(rows, M.CopGame, { lives: 5 });
  assert.strictEqual(g.lives, 3, '警察模式固定 3 条命');
  for (let k = 0; k < 2; k++) {
    g.state = 'dying';
    g.stateT = E.DEATH_TIME;
    step(g, 0.02);
    assert.strictEqual(g.state, 'dead');
    g.afterThiefDeath();
    assert.strictEqual(g.lives, 2 - k);
    assert.strictEqual(g.state, 'playing');
  }
  g.state = 'dying';
  g.stateT = E.DEATH_TIME;
  step(g, 0.02);
  g.afterThiefDeath();
  assert.strictEqual(g.lives, 0);
  assert.strictEqual(g.state, 'over');
  assert.strictEqual(g.winner, 'cop');
  assert.strictEqual(g.winReason, 'lives');
});

test('3.0 警察模式：重生点在关卡上方的随机位置（不同随机数落点不同），带无敌且无敌期不判定被抓', () => {
  const lines = [];
  for (let y = 0; y < 16; y++) lines.push('');
  lines[1] = '  #####                    '; // 第 1 行可站立平台（第 2 行砖块）
  lines[4] = '    ####                   '; // 第 3 行可站立平台
  lines[14] = ' &        0                ';
  lines[15] = '############################';
  const rows = blank(lines);
  const seen = new Set();
  for (let i = 0; i < 20; i++) {
    let n = 0;
    const rng = () => {
      n++;
      return ((i + 1) * 0.137 + n * 0.6180339887) % 1;
    };
    const g = startDual(rows, M.CopGame, { rng });
    g.runner.x = 10; g.runner.y = 14; g.runner.ox = 0; g.runner.oy = 0;
    g.state = 'dying';
    g.stateT = E.DEATH_TIME;
    step(g, 0.02);
    g.afterThiefDeath();
    const r = g.runner;
    assert.strictEqual(g.lives, 2);
    assert.strictEqual(g.state, 'playing');
    assert.ok(r.y <= 4, `应从关卡上方生成（y ≤ 4），实际 y=${r.y}`);
    assert.strictEqual(r.state, 'fallR', '生成后处于跳下 / 下落状态');
    assert.strictEqual(g.cur[r.y][r.x], ' ', '不会生成在墙里 / 金块 / 守卫 / 洞口上');
    assert.ok(r.invulnT > M.COP_INVULN_TIME - 0.05, '重生带 1.2 秒无敌');
    seen.add(r.x + ',' + r.y);
    // 无敌期内与警察同格也不会掉命
    const cop = g.cop;
    cop.hidden = false; cop.state = 'left'; cop.ox = 0; cop.oy = 0; cop.x = r.x; cop.y = r.y;
    g.update(DT);
    assert.strictEqual(g.state, 'playing', '无敌期内不会再次死亡');
    assert.strictEqual(g.lives, 2);
  }
  assert.ok(seen.size >= 4, `20 次重生应出现多个不同落点，实际 ${seen.size} 个`);
});

test('3.0 警察模式：重生后的小偷会自然跳下并落到可站立处，不会卡在半空', () => {
  const rows = room(' &  0                      ');
  const g = startDual(rows, M.CopGame);
  g.runner.x = 10; g.runner.y = 14;
  g.state = 'dying';
  g.stateT = E.DEATH_TIME;
  step(g, 0.02);
  g.afterThiefDeath();
  // 把警察暂时藏起来（不让它们重生干扰下落），避免再次被抓
  g.guards.forEach((gd) => { gd.hidden = true; gd.rebornT = 999; });
  step(g, 5.0);
  const r = g.runner;
  assert.strictEqual(r.dead, false);
  assert.ok(r.state !== 'fallR' && r.state !== 'fallL', `下落结束后应落地，实际 state=${r.state}`);
  assert.strictEqual(g.cur[r.y + 1][r.x], '#', '最终站在砖块上');
});

test('3.0 警察模式：小偷收齐金块并爬到顶行逃脱 → 小偷获胜', () => {
  const rows = exitRoom(' H & $' + ' '.repeat(14) + '0');
  const g = startDual(rows, M.CopGame);
  g.runner.x = 5;
  g.runner.y = 14;
  step(g, 0.05);
  assert.strictEqual(g.exitOpen, true, '收齐金块后隐藏梯打开');
  // 走到梯子 x=1，再一路向上爬到第 0 行
  g.runner.x = 1;
  g.runner.y = 14;
  g.runner.ox = 0;
  g.runner.oy = 0;
  g.runner.state = 'stop';
  g.setInput('up');
  step(g, 4.2);
  assert.strictEqual(g.state, 'winning', '到达顶行进入过关演出');
  assert.strictEqual(g.winner, 'thief');
  assert.strictEqual(g.winReason, 'escape');
  step(g, E.WIN_TIME + 0.1);
  assert.strictEqual(g.state, 'won');
  assert.ok(ev(g, 'winDone').length === 1);
});

test('3.0 警察模式：小偷死亡重生后洞复原、守卫复位、冲刺冷却重置', () => {
  const rows = room(' &  0    0                 ');
  const g = startDual(rows, M.CopGame);
  const r = g.runner;
  assert.strictEqual(g.tryDig(1), true, '小偷自己仍可以在侧下方挖洞');
  assert.ok(g.holeAt(2, 15), '洞出现在 (2,15)');
  assert.strictEqual(g.copSprint(), true);
  assert.ok(g.copSprintCd > 0);
  g._killRunner('guard');
  step(g, E.DEATH_TIME + 0.05);
  assert.strictEqual(g.state, 'dead');
  g.afterThiefDeath();
  assert.strictEqual(g.holes.size, 0, '洞全部清除');
  assert.strictEqual(g.cur[15][2], '#', '砖块复原');
  assert.strictEqual(g.copSprintCd, 0, '冲刺冷却重置');
  assert.strictEqual(g.copSprintT, 0);
  assert.strictEqual(g.cop, g.guards[g.copIndex], '2 号玩家仍操控同一名警察');
  assert.strictEqual(g.lives, 2);
  assert.ok(r.y <= 4 && r.invulnT > 0, '从上方随机位置重生并带无敌');
});

/* ================================================================== */
/* 双小偷模式                                                           */
/* ================================================================== */

test('3.0 双小偷模式：两名小偷随机出生在不同位置，地面铺满宝箱', () => {
  const rows = room(' &   0      $               ');
  const g = startDual(rows, M.ThiefDuelGame);
  assert.strictEqual(g.mode, 'duel');
  assert.ok(g.runner2, '存在第二名小偷');
  const a = g.runner;
  const b = g.runner2;
  assert.ok(!(a.x === b.x && a.y === b.y), '两名小偷不能重叠出生');
  assert.ok(g.guards.length >= 1);
  assert.ok(!g.guardAt(a.x, a.y) && !g.guardAt(b.x, b.y), '不能出生在警察身上');
  // 金块：地面（可站立格）除出生点与警察格之外每格一个
  assert.ok(g.totalGold >= 20, `地面宝箱应足够多，实际 ${g.totalGold}`);
  const cells = new Set();
  for (const gold of g.golds) {
    assert.ok(gold.visible);
    const key = gold.x + ',' + gold.y;
    assert.ok(!cells.has(key), '同一格不会重复放宝箱');
    cells.add(key);
    assert.ok(!(gold.x === a.x && gold.y === a.y), '出生点没有宝箱');
    assert.ok(!(gold.x === b.x && gold.y === b.y), '出生点没有宝箱');
    assert.ok(!g.guardAt(gold.x, gold.y), '警察格没有宝箱');
    assert.strictEqual(g.cur[gold.y][gold.x], ' ', '宝箱都在可通行格');
  }
  assert.strictEqual(g.totalGold, g.golds.length);
  // 关卡原有的空中金块（第 14 行之外的 $）不会保留
  assert.ok(!g.golds.some((x) => x.y !== 14), '宝箱只铺在地面格');
});

test('3.0 双小偷模式：出生点确实随机（不同随机数得到不同分布）', () => {
  const rows = room(' &        0                ');
  const seen = new Set();
  for (let i = 0; i < 24; i++) {
    let n = 0;
    const rng = () => {
      n++;
      return ((i + 1) * 0.137 + n * 0.6180339887) % 1;
    };
    const g = new M.ThiefDuelGame(rows, { rng });
    seen.add(g.runner.x + ',' + g.runner.y + '|' + g.runner2.x + ',' + g.runner2.y);
  }
  assert.ok(seen.size >= 6, `24 次构造应出现多种出生组合，实际 ${seen.size} 种`);
});

test('3.0 双小偷模式：出生点避开被卡住的位置——434 关 × 多种随机数，所有出生点都在可自由移动的格子上', () => {
  let total = 0;
  let mobile = 0;
  const stuck = [];
  for (const p of packs) {
    for (let i = 0; i < p.levels.length; i++) {
      for (const rv of [0.37, 0.11, 0.83, 0.59]) {
        const g = new M.ThiefDuelGame(p.levels[i], { rng: () => rv });
        for (const t of [g.runner, g.runner2]) {
          total++;
          if (M.isMobileCell(g, t.x, t.y, M.DUEL_MOBILE_MIN)) mobile++;
          else stuck.push(`${p.id} #${i + 1} (${t.x},${t.y})`);
        }
      }
    }
  }
  assert.strictEqual(stuck.length, 0, `不应有出生在卡死位置的格子：${stuck.slice(0, 5).join(' / ')}`);
  assert.strictEqual(mobile, total);
  assert.ok(total >= 3000, `样本量应足够大，实际 ${total}`);
});

test('3.0 双小偷模式：isMobileCell——封闭砖缝 / 死坑判定为不可移动，开阔地面可移动', () => {
  const lines = [];
  for (let y = 0; y < 16; y++) lines.push('');
  lines[0] = '  # #                      ';
  lines[1] = '  # #                      ';
  lines[2] = '  ###                      ';
  lines[11] = '    # #                    '; // 一个 2 格深的死坑：(5,11) / (5,12)，四周都是砖
  lines[12] = '    # #                    ';
  lines[13] = '    ###                    ';
  lines[14] = ' &        0                ';
  lines[15] = '############################';
  const g = startDual(blank(lines), M.ThiefDuelGame);
  assert.strictEqual(M.isMobileCell(g, 3, 1, M.DUEL_MOBILE_MIN), false, '三面砖块围住的砖缝不是可移动格');
  assert.strictEqual(M.isMobileCell(g, 5, 11, M.DUEL_MOBILE_MIN), false, '跳不出去的死坑不是可移动格');
  assert.strictEqual(M.isMobileCell(g, 5, 12, M.DUEL_MOBILE_MIN), false, '死坑底部不是可移动格');
  assert.strictEqual(M.isMobileCell(g, 10, 14, M.DUEL_MOBILE_MIN), true, '开阔地面是可移动格');
  assert.strictEqual(M.isMobileCell(g, 3, 15, M.DUEL_MOBILE_MIN), false, '实心砖块不可站立');
});

test('3.0 双小偷模式：自杀重生——立刻在随机位置重生、不扣宝箱、带无敌、2 秒冷却', () => {
  // 带顶部平台的房间：第 1 行是重生层（不铺宝箱，有 5 个候选格），第 14 行是铺满宝箱的地面
  const lines = [];
  for (let y = 0; y < 16; y++) lines.push('');
  lines[2] = '  #####                     ';
  lines[14] = ' &        0                ';
  lines[15] = '############################';
  const rows = blank(lines);
  let k = 0;
  const rng = () => {
    k++;
    return (k * 0.6180339887) % 1;
  };
  const g = startDual(rows, M.ThiefDuelGame, { rng });
  // 把警察暂时藏起来（不让它们重生），保证本测试只验证自杀重生本身
  g.guards.forEach((gd) => {
    gd.hidden = true;
    gd.rebornT = 999;
  });
  const a = g.runner;
  const b = g.runner2;
  assert.strictEqual(a.suicideCd, 0, '初始无冷却');
  a.x = 5; a.y = 14; a.ox = 0; a.oy = 0; a.state = 'stop';
  b.x = 22; b.y = 14; b.ox = 0; b.oy = 0; b.state = 'stop';
  a.gold = 3;
  b.gold = 2;
  const visBefore = g.golds.filter((x) => x.visible).length;
  const totalBefore = g.totalGold;
  const ev0 = ev(g, 'duelRespawn').length;
  assert.strictEqual(g.suicide(1), true, 'P1 自杀重生成功');
  assert.strictEqual(a.dead, false, '立刻重生，不进入死亡等待');
  assert.strictEqual(g.state, 'playing');
  assert.strictEqual(a.suicideCd, M.DUEL_SUICIDE_CD, '进入 2 秒冷却');
  assert.strictEqual(a.invulnT, M.DUEL_INVULN_TIME, '重生带 1.5 秒无敌');
  assert.strictEqual(a.gold, 3, '不扣宝箱');
  assert.strictEqual(b.gold, 2, '不影响对手宝箱');
  assert.strictEqual(g.totalGold, totalBefore);
  assert.strictEqual(g.golds.filter((x) => x.visible).length, visBefore, '不会掉落宝箱回场地');
  assert.strictEqual(g.cur[a.y][a.x], ' ', '重生在空格上');
  assert.strictEqual(a.y, 1, '重生在上方可站立的重生层（第 1 行平台）');
  assert.strictEqual(g.cur[a.y + 1][a.x], '#', '脚下有砖块支撑');
  assert.ok(!(a.x === b.x && a.y === b.y), '不会与另一名小偷重叠');
  const r1 = ev(g, 'duelRespawn')[ev0];
  assert.ok(r1 && r1.d.player === 1 && r1.d.suicide === true, '发出 duelRespawn { player:1, suicide:true }');
  // 冷却内不能再自杀
  assert.strictEqual(g.suicide(1), false, '2 秒冷却内不能再次自杀');
  step(g, M.DUEL_SUICIDE_CD - 0.1);
  assert.strictEqual(g.suicide(1), false, '冷却将尽仍不能用');
  step(g, 0.2);
  assert.strictEqual(a.suicideCd, 0, '冷却结束');
  // P2 也能自杀重生
  const ev1 = ev(g, 'duelRespawn').length;
  assert.strictEqual(g.suicide(2), true, 'P2 自杀重生成功');
  const r2 = ev(g, 'duelRespawn')[ev1];
  assert.ok(r2 && r2.d.player === 2 && r2.d.suicide === true);
  assert.strictEqual(b.suicideCd, M.DUEL_SUICIDE_CD);
  assert.strictEqual(b.dead, false);
  assert.strictEqual(b.invulnT, M.DUEL_INVULN_TIME);
  assert.ok(!(b.x === a.x && b.y === a.y), '不会重生到 P1 身上');
  // 死亡等待期间不能自杀
  a.suicideCd = 0;
  a.dead = true;
  a.respawnT = 0.5;
  assert.strictEqual(g.suicide(1), false, '死亡等待期间不能自杀');
  a.dead = false;
  a.respawnT = 0;
  // 非 playing 状态不能自杀
  g.state = 'over';
  assert.strictEqual(g.suicide(1), false);
  g.state = 'playing';
  // 随机位置：多次自杀（手动清冷却）落点应分散
  const seen = new Set();
  for (let i = 0; i < 16; i++) {
    a.suicideCd = 0;
    a.x = 3; a.y = 14;
    assert.strictEqual(g.suicide(1), true);
    seen.add(a.x + ',' + a.y);
  }
  assert.ok(seen.size >= 3, `多次自杀重生应落在不同随机位置，实际 ${seen.size} 种`);
});

test('3.0 双小偷模式：两名小偷各用各的按键独立移动', () => {
  const rows = room(' &        0                ');
  const g = startDual(rows, M.ThiefDuelGame);
  // 清空宝箱避免拾取干扰移动统计，但保留远端 1 个宝箱，避免「全部抢完」提前结算
  g.golds.forEach((x) => { x.visible = false; });
  const keep = g.golds[0];
  keep.x = 27; keep.y = 14; keep.visible = true;
  const guard = g.guards[0];
  guard.x = 25; guard.y = 14; guard.ox = 0; guard.oy = 0; guard.acc = 0;
  const a = g.runner;
  const b = g.runner2;
  // 把两人放到空旷处：a 在 (5,14)，b 在 (12,14)
  a.x = 5; a.y = 14; a.ox = 0; a.oy = 0; a.state = 'stop';
  b.x = 12; b.y = 14; b.ox = 0; b.oy = 0; b.state = 'stop';
  g.setInput('right');
  g.setInput2('left');
  step(g, 0.5);
  assert.ok(a.x > 5, 'P1 向右移动');
  assert.ok(b.x < 12, 'P2 向左移动');
  assert.ok(b.x > 7, '两人还相距较远，不会相撞');
  // 松开 P2 后 P1 仍继续走
  g.setInput2(null);
  const ax = a.x;
  step(g, 0.3);
  assert.ok(a.x > ax, '松开 P2 不影响 P1');
  g.setInput(null);
});

test('3.0 双小偷模式：各自吃宝箱分别计数', () => {
  const rows = room(' &        0                ');
  const g = startDual(rows, M.ThiefDuelGame);
  const a = g.runner;
  const b = g.runner2;
  // 找一个 a 旁边的金块，让 a 走上去；其余宝箱隐藏，只留远端 1 个避免提前结算
  const gx = g.golds.find((x) => x.y === 14 && x.x !== a.x && x.x !== b.x && !g.guardAt(x.x, x.y));
  const far = g.golds.find((x) => x !== gx);
  g.golds.forEach((x) => { x.visible = false; });
  gx.visible = true;
  far.x = 27; far.y = 14; far.visible = true;
  const guard = g.guards[0];
  guard.x = 25; guard.y = 14; guard.ox = 0; guard.oy = 0; guard.acc = 0;
  a.x = gx.x - 1;
  a.y = 14;
  a.ox = 0;
  a.oy = 0;
  a.state = 'stop';
  g.setInput('right');
  step(g, 0.4);
  g.setInput(null);
  assert.strictEqual(a.gold, 1, 'P1 吃到 1 个宝箱');
  assert.strictEqual(b.gold, 0, 'P2 计数不受影响');
  assert.ok(ev(g, 'gold').some((e) => e.d.by === 1));
});

test('3.0 双小偷模式：相撞时金块少的一方抢走多的一方 1 个宝箱，并互相弹开', () => {
  const rows = room(' &        0                ');
  const g = startDual(rows, M.ThiefDuelGame);
  g.golds.forEach((x) => { x.visible = false; });
  const keep = g.golds[0];
  keep.x = 27; keep.y = 14; keep.visible = true;
  const a = g.runner;
  const b = g.runner2;
  a.x = 5; a.y = 14; a.ox = 0; a.oy = 0; a.state = 'stop';
  b.x = 6; b.y = 14; b.ox = -0.5; b.oy = 0; b.state = 'stop';
  a.gold = 3;
  b.gold = 1;
  g.bumpCd = 0;
  step(g, DT);
  assert.strictEqual(a.gold, 2, '多的一方被抢走 1 个');
  assert.strictEqual(b.gold, 2, '少的一方抢到 1 个');
  assert.ok(ev(g, 'steal').length === 1);
  assert.ok(g.bumpCd > 0, '进入抢金冷却');
  assert.strictEqual(a.x, 4, 'P1 被弹开一格');
  assert.strictEqual(b.x, 7, 'P2 被弹开一格');
  // 冷却期间即使再次相撞也不会抢
  b.x = 5;
  b.ox = 0;
  a.x = 5;
  a.ox = 0;
  a.gold = 5;
  b.gold = 0;
  step(g, DT);
  assert.strictEqual(a.gold, 5, '冷却期间不再抢金');
  assert.strictEqual(b.gold, 0);
});

test('3.0 双小偷模式：金块数相同时相撞只弹开、不抢宝箱', () => {
  const rows = room(' &        0                ');
  const g = startDual(rows, M.ThiefDuelGame);
  g.golds.forEach((x) => { x.visible = false; });
  const keep = g.golds[0];
  keep.x = 27; keep.y = 14; keep.visible = true;
  const a = g.runner;
  const b = g.runner2;
  a.x = 5; a.y = 14; a.ox = 0; a.oy = 0; a.state = 'stop';
  b.x = 5; b.y = 14; b.ox = 0; b.oy = 0; b.state = 'stop';
  a.gold = 2;
  b.gold = 2;
  g.bumpCd = 0;
  step(g, DT);
  assert.strictEqual(a.gold, 2);
  assert.strictEqual(b.gold, 2);
  assert.strictEqual(ev(g, 'steal').length, 0);
  assert.ok(g.bumpCd > 0, '仍然触发弹开与冷却');
  assert.ok(a.bumpT > 0 && b.bumpT > 0, '双方短暂硬直');
});

test('3.0 双小偷模式：相撞硬直期间双方都被定住（不能移动、不能挖坑），结束后恢复', () => {
  const rows = room(' &        0                ');
  const g = startDual(rows, M.ThiefDuelGame);
  g.golds.forEach((x) => { x.visible = false; });
  const keep = g.golds[0];
  keep.x = 27; keep.y = 14; keep.visible = true;
  const a = g.runner;
  const b = g.runner2;
  a.x = 5; a.y = 14; a.ox = 0; a.oy = 0; a.state = 'stop';
  b.x = 6; b.y = 14; b.ox = -0.5; b.oy = 0; b.state = 'stop';
  a.gold = 2;
  b.gold = 1;
  g.bumpCd = 0;
  step(g, DT);
  assert.ok(a.bumpT > 0 && b.bumpT > 0, '进入硬直');
  const ax = a.x;
  const bx = b.x;
  // 硬直期间双方都按住向右并尝试挖坑
  g.setInput('right');
  g.setInput2('right');
  g.queueDig(1);
  g.queueDig2(1);
  step(g, 0.12);
  assert.strictEqual(a.x, ax, 'P1 硬直中不能移动');
  assert.strictEqual(b.x, bx, 'P2 硬直中不能移动');
  assert.strictEqual(g.holes.size, 0, '硬直中不能挖坑');
  // 硬直结束后双方恢复移动
  step(g, 0.4);
  assert.ok(a.x + a.ox > ax + 0.3, `P1 硬直结束后恢复移动（x=${a.x}+${a.ox.toFixed(2)}）`);
  assert.ok(b.x + b.ox > bx + 0.3, `P2 硬直结束后恢复移动（x=${b.x}+${b.ox.toFixed(2)}）`);
});

test('3.0 双小偷模式：被警察抓到 → 掉落 1 个宝箱、1 秒后从上方重生、生命无限', () => {
  const lines = [];
  for (let y = 0; y < 16; y++) lines.push('');
  lines[2] = '  #####                     '; // 顶部平台（第 2 行砖块），第 1 行可站立
  lines[14] = ' &        0                ';
  lines[15] = '############################';
  const rows = blank(lines);
  const g = startDual(rows, M.ThiefDuelGame);
  const a = g.runner;
  const b = g.runner2;
  a.x = 5; a.y = 14; a.ox = 0; a.oy = 0; a.state = 'stop';
  b.x = 20; b.y = 14; b.ox = 0; b.oy = 0; b.state = 'stop';
  // 清掉两人脚下的宝箱，保证「掉金」数量可精确断言
  g.golds.forEach((x) => { if ((x.x === 5 || x.x === 20) && x.y === 14) x.visible = false; });
  a.gold = 3;
  const beforeVisible = g.golds.filter((x) => x.visible).length;
  const totalBefore = g.totalGold;
  const guard = g.guards[0];
  guard.x = 5; guard.y = 14; guard.ox = 0; guard.oy = 0; guard.state = 'right';
  step(g, DT);
  assert.strictEqual(a.dead, true, '被警察碰到的小偷进入重生等待');
  assert.strictEqual(a.gold, 2, '死亡掉落 1 个宝箱');
  const afterVisible = g.golds.filter((x) => x.visible).length;
  assert.strictEqual(afterVisible, beforeVisible + 1, '掉落的宝箱回到场地');
  assert.strictEqual(g.totalGold, totalBefore, 'totalGold 不因掉落而变化');
  assert.ok(ev(g, 'duelDie').some((e) => e.d.player === 1 && e.d.cause === 'guard'));
  // 等重生
  guard.x = 10;
  guard.y = 14;
  step(g, M.DUEL_RESPAWN_TIME + 0.1);
  assert.strictEqual(a.dead, false, '1 秒后自动重生');
  assert.ok(a.y <= 1, `从上方重生，实际 y=${a.y}`);
  assert.ok(a.y >= 1 && g.cur[a.y + 1][a.x] === '#', '重生点踩在顶部平台上，不会悬空');
  assert.ok(a.invulnT > 0, '重生后带短暂无敌');
  assert.ok(ev(g, 'duelRespawn').some((e) => e.d.player === 1));
  assert.strictEqual(g.lives, 5, '双小偷模式不扣生命');
  // 可以反复死亡重生
  a.invulnT = 0;
  guard.x = a.x; guard.y = a.y; guard.ox = 0; guard.oy = 0; guard.state = 'right';
  step(g, DT);
  assert.strictEqual(a.dead, true, '可再次被抓，生命无限');
});

test('3.0 双小偷模式：重生点踩在实体上、避开封闭砖缝，不会悬空或卡死', () => {
  // 第 1 行 (3,1) 被三面砖块围住（上方也是砖，只有从下方挖洞才会掉进来），踩在砖上但左右都是砖，属于会卡死的砖缝
  const lines = [];
  for (let y = 0; y < 16; y++) lines.push('');
  lines[0] = '  # #                      ';
  lines[1] = '  # #                      ';
  lines[2] = '  ###                      ';
  lines[14] = ' &        0                ';
  lines[15] = '############################';
  const g = startDual(blank(lines), M.ThiefDuelGame);
  const a = g.runner;
  a.dead = true;
  a.respawnT = 0.02;
  a.x = 6;
  a.y = 14;
  g.golds.forEach((x) => { if (x.x === 6 && x.y === 14) x.visible = false; });
  step(g, 0.2);
  assert.strictEqual(a.dead, false, '已重生');
  assert.ok(!(a.x === 3 && a.y === 1), '不会重生在封闭砖缝里');
  assert.strictEqual(a.y, 14, '砖缝行被跳过后落到下一层可站立地面');
  assert.strictEqual(g.cur[a.y + 1][a.x], '#', '脚下有支撑');

  // 真实第一关：从上方平台重生，脚下有支撑
  const g2 = new M.ThiefDuelGame(packs[0].levels[0], { rng: () => 0.3 });
  step(g2, E.INTRO_TIME + 0.02);
  g2.start();
  const t = g2.runner2;
  t.dead = true;
  t.respawnT = 0.02;
  step(g2, 0.2);
  assert.strictEqual(t.dead, false, '真实关卡已重生');
  assert.ok(t.y <= 2, `真实关卡从上方重生，实际 y=${t.y}`);
  assert.ok(' #@H'.indexOf(g2.cur[t.y + 1][t.x]) >= 0 && g2.cur[t.y + 1][t.x] !== ' ', '真实关卡重生点脚下有支撑');
});

test('3.0 双小偷模式：重生无敌期内不会被警察抓', () => {
  const rows = room(' &        0                ');
  const g = startDual(rows, M.ThiefDuelGame);
  const a = g.runner;
  const guard = g.guards[0];
  a.x = 5; a.y = 14; a.ox = 0; a.oy = 0; a.state = 'stop';
  a.invulnT = 1.0;
  guard.x = 5; guard.y = 14; guard.ox = 0; guard.oy = 0; guard.state = 'right';
  step(g, DT);
  assert.strictEqual(a.dead, false, '无敌期内不判定被抓');
  a.invulnT = 0;
  step(g, DT);
  assert.strictEqual(a.dead, true, '无敌结束后恢复正常判定');
});

test('3.0 双小偷模式：掉进洞里砖块合拢同样死亡重生并掉金', () => {
  const rows = room(' &        0                ');
  const g = startDual(rows, M.ThiefDuelGame);
  const a = g.runner;
  const b = g.runner2;
  a.x = 6; a.y = 14; a.ox = 0; a.oy = 0; a.state = 'stop';
  b.x = 20; b.y = 14; b.ox = 0; b.oy = 0; b.state = 'stop';
  g.golds.forEach((x) => { if ((x.x === 6 || x.x === 20) && x.y === 14) x.visible = false; });
  a.gold = 2;
  // 在 (6,15) 放一个已挖开的洞
  g.holes.set(15 * 28 + 6, { x: 6, y: 15, phase: 'open', t: 0, dir: 1 });
  g.cur[15][6] = ' ';
  step(g, 0.4);
  assert.strictEqual(a.y, 15, '小偷掉进洞里');
  const h = g.holeAt(6, 15);
  h.phase = 'fill';
  h.t = E.HOLE_FILL_TIME - 0.005;
  step(g, DT + 0.01);
  assert.strictEqual(a.dead, true, '砖块合拢后小偷死亡');
  assert.strictEqual(a.gold, 1);
  assert.ok(ev(g, 'duelDie').some((e) => e.d.cause === 'brick'));
});

test('3.0 双小偷模式：警察追击最近的小偷，同距时优先追领先者', () => {
  const rows = room(' &   0                    ');
  const g = startDual(rows, M.ThiefDuelGame);
  const a = g.runner;
  const b = g.runner2;
  const guard = g.guards[0];
  guard.x = 10; guard.y = 14; guard.ox = 0; guard.oy = 0;
  a.x = 7; a.y = 14; a.ox = 0; a.oy = 0; a.state = 'stop'; a.dead = false;
  b.x = 14; b.y = 14; b.ox = 0; b.oy = 0; b.state = 'stop'; b.dead = false;
  assert.strictEqual(g._pickTarget(guard), a, '追更近的 P1');
  a.x = 4;
  assert.strictEqual(g._pickTarget(guard), b, 'P1 变远后追更近的 P2');
  // 同距：a 在 7，b 在 13，guard 在 10
  a.x = 7;
  b.x = 13;
  a.gold = 1;
  b.gold = 4;
  assert.strictEqual(g._pickTarget(guard), b, '同距时追领先的 P2');
  a.gold = 5;
  assert.strictEqual(g._pickTarget(guard), a, '同距时追领先的 P1');
  // 一名小偷死亡时追另一名
  b.dead = true;
  assert.strictEqual(g._pickTarget(guard), a);
});

test('3.0 双小偷模式：警察真的会朝最近的小偷移动，并且不捡金块', () => {
  const rows = room(' &        0                ');
  const g = startDual(rows, M.ThiefDuelGame);
  const a = g.runner;
  const b = g.runner2;
  const guard = g.guards[0];
  guard.x = 10; guard.y = 14; guard.ox = 0; guard.oy = 0; guard.state = 'right'; guard.acc = 0;
  a.x = 5; a.y = 14; a.ox = 0; a.oy = 0; a.state = 'stop';
  b.x = 24; b.y = 14; b.ox = 0; b.oy = 0; b.state = 'stop';
  // 只保留最右侧一个宝箱（避免「全部抢完」提前结算），同时验证警察不会捡走它
  g.golds.forEach((x) => { x.visible = false; });
  const keep = g.golds[0];
  keep.x = 27; keep.y = 14; keep.visible = true;
  step(g, 1.2);
  assert.ok(guard.x < 10, `警察应朝更近的 P1 向左移动，实际 x=${guard.x}`);
  assert.strictEqual(guard.gold, null, '双小偷模式的警察不携带金块');
  assert.strictEqual(keep.visible, true, '宝箱没有被警察捡走');
  assert.strictEqual(g.golds.filter((x) => x.visible).length, 1, '只有保留的那 1 个宝箱可见');
});

test('3.0 双小偷模式：爬梯子 / 贴梯警察抓不到从旁边下落的小偷（沿用 2.5 / 2.6 规则）', () => {
  const rows = blank([
    '', '', '', '', '', '', '', '',
    ' H                          ',
    ' H                          ',
    ' H                          ',
    ' H                          ',
    ' H                          ',
    ' H                          ',
    ' &     0                    ',
    '############################',
  ]);
  const g = startDual(rows, M.ThiefDuelGame);
  const a = g.runner;
  const b = g.runner2;
  const guard = g.guards[0];
  // 警察在左梯 x=1 上爬；P1 从旁边 x=2 下落经过守卫所在行
  guard.x = 1; guard.y = 12; guard.ox = 0; guard.oy = 0; guard.state = 'updown'; guard.acc = 0;
  a.x = 2; a.y = 12; a.ox = 0; a.oy = 0; a.state = 'stop'; a.fallGrace = 0.28;
  b.x = 20; b.y = 14; b.ox = 0; b.oy = 0; b.state = 'stop';
  const guardY = guard.y;
  step(g, 0.5);
  assert.ok(guard.y <= guardY, '守卫仍在爬梯');
  assert.strictEqual(a.dead, false, '从梯子旁下落不应被爬梯守卫抓到');
  assert.strictEqual(a.y, 14, '安全落地');
});

test('3.0 双小偷模式：关卡没有警察时随机补一名', () => {
  const rows = room(' &     $                    ');
  const g = startDual(rows, M.ThiefDuelGame);
  assert.strictEqual(g.guards.length, 1);
  assert.ok(!(g.guards[0].x === g.runner.x && g.guards[0].y === g.runner.y));
  assert.ok(!(g.guards[0].x === g.runner2.x && g.guards[0].y === g.runner2.y));
});

test('3.0 双小偷模式：梯子迷宫关（FAN BOOK #6，几乎无地面）也能补足宝箱并正常开局', () => {
  const rows = packs[4].levels[5];
  const g = startDual(rows, M.ThiefDuelGame);
  assert.ok(g.totalGold >= M.DUEL_MIN_GOLD, `补足后宝箱数 ${g.totalGold} 应 ≥ ${M.DUEL_MIN_GOLD}`);
  assert.ok(!(g.runner.x === g.runner2.x && g.runner.y === g.runner2.y));
  const e0 = g.events.length;
  step(g, 3);
  assert.strictEqual(g.state, 'playing');
  assert.ok(g.events.slice(e0).every((e) => e.t !== 'duelEnd' || e.d.reason === 'all'));
});

test('3.0 双小偷模式：全部宝箱抢完提前结算，金块多者获胜', () => {
  const rows = room(' &        0                ');
  const g = startDual(rows, M.ThiefDuelGame);
  const a = g.runner;
  const b = g.runner2;
  // 只留一个宝箱给 P1 吃
  g.golds.forEach((x) => { x.visible = false; });
  const last = g.golds[0];
  last.visible = true;
  last.x = 6;
  last.y = 14;
  g.totalGold = g.golds.length;
  a.x = 5; a.y = 14; a.ox = 0; a.oy = 0; a.state = 'stop';
  b.x = 20; b.y = 14; b.ox = 0; b.oy = 0; b.state = 'stop';
  a.gold = 4;
  b.gold = 2;
  g.setInput('right');
  step(g, 0.5);
  assert.strictEqual(g.state, 'over');
  assert.strictEqual(g.winner, 'p1');
  assert.strictEqual(g.winReason, 'all');
  const end = ev(g, 'duelEnd')[0];
  assert.strictEqual(end.d.p1, 5);
  assert.strictEqual(end.d.p2, 2);
});

test('3.0 双小偷模式：时间到按金块数判定胜负；相同为平局', () => {
  const rows = room(' &        0                ');
  const g = startDual(rows, M.ThiefDuelGame);
  g.runner.gold = 3;
  g.runner2.gold = 5;
  g.timeLeft = 0.01;
  step(g, 0.1);
  assert.strictEqual(g.state, 'over');
  assert.strictEqual(g.winner, 'p2');
  assert.strictEqual(g.winReason, 'time');
  const d = ev(g, 'duelEnd')[0].d;
  assert.strictEqual(d.p1, 3);
  assert.strictEqual(d.p2, 5);
  assert.strictEqual(d.timeLeft, 0);

  const g2 = startDual(rows, M.ThiefDuelGame);
  g2.runner.gold = 4;
  g2.runner2.gold = 4;
  g2.timeLeft = 0.01;
  step(g2, 0.1);
  assert.strictEqual(g2.winner, 'draw');
});

test('3.0 双小偷模式：434 关全部可以正常开局并模拟 3 秒不抛异常', () => {
  for (const p of packs) {
    for (let i = 0; i < p.levels.length; i++) {
      const g = new M.ThiefDuelGame(p.levels[i], { rng: () => 0.37 });
      assert.ok(g.runner && g.runner2, `${p.id} #${i + 1} 两名小偷`);
      assert.ok(!(g.runner.x === g.runner2.x && g.runner.y === g.runner2.y), `${p.id} #${i + 1} 出生点不同`);
      assert.ok(g.totalGold >= 1, `${p.id} #${i + 1} 至少有 1 个宝箱`);
      assert.ok(g.guards.length >= 1, `${p.id} #${i + 1} 至少 1 名警察`);
      step(g, E.INTRO_TIME + 0.02);
      g.start();
      for (let k = 0; k < 180; k++) g.update(DT);
    }
  }
});

test('3.0 警察模式：434 关全部可以正常开局并模拟 3 秒不抛异常', () => {
  for (const p of packs) {
    for (let i = 0; i < p.levels.length; i++) {
      const g = new M.CopGame(p.levels[i], { rng: () => 0.61 });
      assert.ok(g.cop, `${p.id} #${i + 1} 有可操控的警察`);
      step(g, E.INTRO_TIME + 0.02);
      g.start();
      g.setInput('right');
      g.setInput2('left');
      for (let k = 0; k < 180; k++) g.update(DT);
    }
  }
});

test('3.1 警察模式：90 秒到时，场上 + 警察携带的全部宝箱归小偷，按关卡原有流程开梯逃脱', () => {
  const g = startDual(exitRoom('&$0$                       '), M.CopGame);
  assert.strictEqual(g.copTimeLeft, 90);
  assert.strictEqual(g.copTimeoutDone, false);
  assert.strictEqual(g.exitOpen, false);
  const guard = g.guards[0];
  const held = g.golds.find((x) => x.visible);
  guard.gold = held;
  held.visible = false;
  guard.goldTimer = 10;
  assert.strictEqual(g.golds.filter((x) => x.visible).length, 1);
  g.copTimeLeft = 0.02;
  step(g, 0.05);
  assert.strictEqual(g.copTimeLeft, 0);
  assert.strictEqual(g.copTimeoutDone, true);
  assert.strictEqual(g.collected + g.lostGold, g.totalGold);
  assert.strictEqual(g.golds.filter((x) => x.visible).length, 0);
  assert.strictEqual(guard.gold, null);
  assert.strictEqual(g.exitOpen, true);
  assert.strictEqual(g.tile(1, 0), 'H');
  assert.strictEqual(g.state, 'playing', '时间到不会直接判胜，小偷仍需爬梯逃脱');
  g.runner.x = 1;
  g.runner.y = 0;
  g.runner.oy = 0;
  g._detectCollision();
  assert.strictEqual(g.state, 'winning');
  assert.strictEqual(g.winner, 'thief');
  assert.strictEqual(g.winReason, 'escape');
  // 倒计时只触发一次
  const before = g.collected;
  step(g, 0.05);
  assert.strictEqual(g.collected, before);
});

test('3.1 警察模式：等待玩家按键（ready）阶段不消耗 90 秒倒计时', () => {
  const g = new M.CopGame(exitRoom('&$0$                       '), { rng: () => 0 });
  step(g, E.INTRO_TIME + 0.02);
  assert.strictEqual(g.state, 'ready');
  step(g, 5);
  assert.strictEqual(g.copTimeLeft, 90);
  g.start();
  step(g, 1);
  assert.ok(g.copTimeLeft < 90 && g.copTimeLeft > 88);
});

test('3.1 警察模式：2P 切换到任意警察都使用普通 AI 警察原始速度，冲刺倍率保持不变', () => {
  const g = startDual(room(' & 0        0              '), M.CopGame, { rng: () => 0 });
  assert.strictEqual('COP_SPEED_FACTOR' in M, false, '不再使用 COP_SPEED_FACTOR');
  const guardSpeed = E.PLAYER_SPEED_X * E.guardSpeedFactor(g.guards.length);
  const dt = 0.01; // 单帧不足以走满一步，直接比较 acc 增速
  for (const guard of g.guards) {
    guard.hidden = false;
    guard.state = 'left';
    guard.stunT = 0;
  }
  for (let i = 0; i < g.guards.length; i++) {
    while (g.cop !== g.guards[i]) {
      g.copSwitchCd = 0;
      assert.strictEqual(g.copSwitch(), true);
    }
    const cop = g.cop;
    cop.acc = 0;
    g.copSprintT = 0;
    g._copTick(dt);
    assert.ok(Math.abs(cop.acc - guardSpeed * dt) < 1e-9,
      `警察 #${i} 普通速度 ${cop.acc / dt} 应等于普通 AI 警察 ${guardSpeed}`);

    cop.acc = 0;
    g.copSprintT = M.COP_SPRINT_TIME;
    g._copTick(dt);
    assert.ok(Math.abs(cop.acc - guardSpeed * M.COP_SPRINT_MULT * dt) < 1e-9,
      `警察 #${i} 冲刺速度应为 ${M.COP_SPRINT_MULT} 倍普通警察速度`);
    g.copSprintT = 0;
    cop.acc = 0;
  }
});

/* ================================================================== */
/* 单人模式不受影响                                                      */
/* ================================================================== */

test('3.0 单人模式未受影响：engine.js 的 Game 行为与 2.5 完全一致（无 mode、无 input2）', () => {
  const rows = room(' & 0 $                     ');
  const events = [];
  const g = new E.Game(rows, { onEvent: (t, d) => events.push({ t, d }), rng: () => 0.5 });
  assert.strictEqual(g.mode, undefined);
  assert.strictEqual(typeof g.setInput2, 'undefined');
  assert.strictEqual(typeof g.copSwitch, 'undefined');
  step(g, E.INTRO_TIME + 0.02);
  assert.strictEqual(g.state, 'ready');
  g.start();
  assert.strictEqual(g.state, 'playing');
  g.runner.x = 5;
  g.runner.y = 14;
  step(g, 0.05);
  assert.strictEqual(g.collected, 1);
  assert.strictEqual(g.exitOpen, true);
  assert.strictEqual(g.lives, 5);
  assert.strictEqual(g.score, E.SCORE_GOLD);
  // 单人被守卫抓到进入原有 dying → dead 流程
  g.runner.x = 3;
  g.runner.y = 14;
  g.runner.ox = 0;
  const guard = g.guards[0];
  guard.x = 4;
  guard.y = 14;
  guard.ox = -0.5;
  guard.state = 'left';
  step(g, DT);
  assert.strictEqual(g.state, 'dying');
  step(g, E.DEATH_TIME + 0.05);
  assert.strictEqual(g.state, 'dead');
});

console.log(`\n${passed} tests passed${process.exitCode ? ' (with failures)' : ''}`);
