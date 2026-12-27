/* Node 逻辑测试：node tests/engine.test.js */
'use strict';

const assert = require('assert');
const E = require('../engine.js');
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

function step(game, seconds, input) {
  if (input !== undefined) game.setInput(input);
  const n = Math.round(seconds / DT);
  for (let i = 0; i < n; i++) game.update(DT);
}

function startGame(rows, opts) {
  opts = opts || {};
  const events = [];
  const g = new E.Game(rows, Object.assign({ onEvent: (t, d) => events.push({ t, d }), rng: () => 0.5 }, opts));
  g.events = events;
  step(g, E.INTRO_TIME + 0.02);
  assert.strictEqual(g.state, 'ready', 'intro 结束后进入 ready 等待玩家按键');
  g.start(); // 等价于玩家按下第一次有效输入
  assert.strictEqual(g.state, 'playing');
  return g;
}

function blankLevel(lines) {
  const rows = [];
  for (let y = 0; y < 16; y++) rows.push(((lines && lines[y]) || '').padEnd(28, ' ').slice(0, 28));
  return rows;
}

/* ------------------------------------------------------------------ */
/* 关卡数据                                                             */
/* ------------------------------------------------------------------ */

test('关卡数据：5 个包，共 434 关，尺寸/符号/起点/金块合法', () => {
  assert.deepStrictEqual(packs.map((p) => p.id), ['classic', 'championship', 'professional', 'revenge', 'fanbook']);
  assert.deepStrictEqual(packs.map((p) => p.levels.length), [150, 51, 150, 17, 66]);
  let total = 0;
  for (const p of packs) {
    for (const rows of p.levels) {
      total++;
      assert.strictEqual(rows.length, 16);
      for (const r of rows) assert.strictEqual(r.length, 28);
      const flat = rows.join('');
      assert.strictEqual((flat.match(/&/g) || []).length, 1, p.id + ' one runner');
      assert.ok((flat.match(/\$/g) || []).length >= 1, p.id + ' gold');
      assert.ok(!/[^ #@H\-XS$0&]/.test(flat), p.id + ' chars');
    }
  }
  assert.strictEqual(total, 434);
});

test('关卡数据：收齐金块后，每一关顶两行都有可攀出的梯子/隐藏梯', () => {
  for (const p of packs) {
    p.levels.forEach((rows, idx) => {
      let ok = false;
      for (let x = 0; x < 28; x++) {
        if ('HS'.includes(rows[0][x]) || 'HS'.includes(rows[1][x])) { ok = true; break; }
      }
      assert.ok(ok, `${p.id} #${idx + 1} 顶两行没有梯子或隐藏梯`);
    });
  }
});

/* ------------------------------------------------------------------ */
/* 跑者基础移动                                                         */
/* ------------------------------------------------------------------ */

test('经典第 1 关：起点、金块、守卫、隐藏梯解析正确', () => {
  const g = new E.Game(packs[0].levels[0]);
  assert.strictEqual(g.runner.x, 14);
  assert.strictEqual(g.runner.y, 14);
  assert.strictEqual(g.totalGold, 6);
  assert.strictEqual(g.guards.length, 3);
  assert.strictEqual(g.cur[0][18], ' '); // S 未出现
  assert.strictEqual(g.base[0][18], 'S');
});

test('地面左右移动、撞墙停住、不会穿墙', () => {
  const rows = blankLevel([
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '              ####',
    '              &   ',
    '############################',
  ]);
  // 起点 x=14，平台 x=14..17，墙 x=18
  rows[14] = '              &   @';
  const g = startGame(rows);
  step(g, 0.9, 'right');
  assert.ok(g.runner.x > 14, 'runner moved right');
  assert.ok(g.runner.x >= 17, 'reached near wall, x=' + g.runner.x);
  assert.ok(g.runner.x + g.runner.ox < 19, 'did not enter wall tile 18');
  // 向左走一段
  const before = g.runner.x + g.runner.ox;
  step(g, 0.25, 'left');
  assert.ok(g.runner.x + g.runner.ox < before, 'runner moved left');
});

test('从平台边缘走出会下落并落地', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '',
    '###',
    '&  ',
    '############################',
  ]);
  // 行 13 的砖块在 x=0..2，行14 起点在 x=0；向右走出后在 x=3 落到地面
  const g = startGame(rows);
  step(g, 0.65, 'right');
  assert.strictEqual(g.state, 'playing');
  assert.strictEqual(g.runner.y, 14);
  assert.ok(g.runner.x >= 3, 'runner walked off and landed, x=' + g.runner.x);
  assert.ok(Math.abs(g.runner.oy) < 0.01, 'landed centered');
});

test('爬梯子到顶行会被挡住，不会掉出屏幕', () => {
  const rows = blankLevel([
    'H',
    'H',
    'H',
    'H',
    'H',
    'H',
    'H',
    'H',
    'H',
    'H',
    'H',
    'H',
    'H',
    'H',
    '&',
    '####',
  ]);
  const g = startGame(rows);
  // 起点在 x=0 的地面，右侧没有梯子；梯子在 x=0 被起点覆盖，改到 x=1 并把起点放 x=0
  const rows2 = blankLevel([
    ' H',
    ' H',
    ' H',
    ' H',
    ' H',
    ' H',
    ' H',
    ' H',
    ' H',
    ' H',
    ' H',
    ' H',
    ' H',
    ' H',
    '&H',
    '###',
  ]);
  const g2 = startGame(rows2);
  step(g2, 0.2, 'right');
  assert.strictEqual(g2.runner.x, 1, 'walked onto ladder column');
  step(g2, 4.5, 'up');
  assert.strictEqual(g2.runner.y, 0);
  assert.ok(g2.runner.oy > -0.2, 'stopped near top center, oy=' + g2.runner.oy);
  assert.strictEqual(g2.state, 'playing', '没有收齐金块，不能过关');
});

test('绳索：从上方落下抓住绳子、可左右移动、按↓松手', () => {
  // 起点在绳索上方 (1,12)，下方 (1,13) 是绳索，会下落抓住绳线
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', ' &',
    '----',
    ' ###',
    '############################',
  ]);
  const g = startGame(rows);
  step(g, 0.5);
  assert.strictEqual(g.runner.y, 13, 'caught rope at row 13');
  assert.ok(g.runner.state === 'climbL' || g.runner.state === 'climbR', 'on rope state=' + g.runner.state);
  assert.ok(Math.abs(g.runner.oy) < 0.01, 'centered on rope');
  // 沿绳向右移动，再回到左侧空位上方
  const x0 = g.runner.x + g.runner.ox;
  step(g, 0.25, 'right');
  assert.ok(g.runner.x + g.runner.ox > x0, 'moved along rope');
  assert.strictEqual(g.runner.y, 13);
  step(g, 0.36, 'left');
  assert.strictEqual(g.runner.x, 0, 'back over empty column, x=' + g.runner.x);
  // 按↓松手，落到地面
  step(g, 0.8, 'down');
  assert.strictEqual(g.runner.y, 14);
  assert.ok(Math.abs(g.runner.oy) < 0.01, 'landed');
});

/* ------------------------------------------------------------------ */
/* 挖坑                                                                 */
/* ------------------------------------------------------------------ */

test('2.4 挖坑：挖开 → 开启 6 秒 → 合拢恢复砖块（较 2.3 延长 2 秒）', () => {
  assert.strictEqual(E.HOLE_OPEN_TIME, 6.0, '2.4 洞口开启时长由 4 秒延长至 6 秒');
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '', '',
    '&  ',
    '####',
  ]);
  const g = startGame(rows);
  g.queueDig(1);
  step(g, 0.05);
  assert.strictEqual(g.runner.state, 'digR');
  assert.strictEqual(g.cur[15][1], ' ');
  assert.ok(g.holeAt(1, 15), 'hole created');
  step(g, E.DIG_TIME - 0.05);
  assert.strictEqual(g.runner.state, 'digR');
  step(g, 0.1);
  assert.strictEqual(g.runner.state, 'right');
  let h = g.holeAt(1, 15);
  assert.strictEqual(h.phase, 'open');
  // 6 秒后进入 fill，再 0.45 秒恢复（从开始挖到复原合计约 6.93 秒）
  step(g, E.HOLE_OPEN_TIME - 0.1);
  h = g.holeAt(1, 15);
  assert.strictEqual(h.phase, 'open', 'still open before 6s');
  step(g, 0.2);
  assert.strictEqual(g.holeAt(1, 15).phase, 'fill');
  step(g, E.HOLE_FILL_TIME + 0.05);
  assert.strictEqual(g.holeAt(1, 15), null);
  assert.strictEqual(g.cur[15][1], '#');
});

test('挖坑条件：目标上方不是空位/有金块时不能挖', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '', '',
    '&$ ',
    '####',
  ]);
  const g = startGame(rows);
  g.queueDig(1);
  step(g, 0.1);
  assert.notStrictEqual(g.runner.state, 'digR');
  assert.strictEqual(g.cur[15][1], '#');
});

test('自己掉进坑里，砖块合拢时死亡', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '', '',
    '&  ',
    '####',
  ]);
  const g = startGame(rows);
  g.queueDig(1);
  step(g, E.DIG_TIME + 0.05); // 洞已打开
  // 向右走进洞里
  step(g, 0.4, 'right');
  assert.strictEqual(g.runner.x, 1);
  assert.strictEqual(g.runner.y, 15);
  // 等待合拢（按当前洞口时长常量，避免硬编码）
  step(g, E.HOLE_OPEN_TIME + E.HOLE_FILL_TIME + 0.2);
  assert.ok(['dying', 'dead'].includes(g.state), 'runner died, state=' + g.state);
});

/* ------------------------------------------------------------------ */
/* 过关                                                                 */
/* ------------------------------------------------------------------ */

test('收齐金块 → 隐藏梯出现 → 爬到顶行过关并加 1500', () => {
  const rows = blankLevel([
    '    S',
    '    S',
    '    S',
    '    H',
    '    H',
    '    H',
    '    H',
    '    H',
    '    H',
    '    H',
    '    H',
    '    H',
    '    H',
    '    H',
    '& $ H',
    '############################',
  ]);
  const g = startGame(rows);
  const s0 = g.score;
  // 向右经过金块 (2,14)，停在梯子 (4,14)
  step(g, 0.9, 'right');
  assert.strictEqual(g.collected, 1);
  assert.strictEqual(g.exitOpen, true);
  assert.strictEqual(g.cur[0][4], 'H');
  assert.strictEqual(g.cur[1][4], 'H');
  assert.strictEqual(g.score, s0 + E.SCORE_GOLD);
  assert.ok(g.events.some((e) => e.t === 'exitOpen'));
  // 爬到顶行
  step(g, 4.0, 'up');
  assert.strictEqual(g.state, 'winning', 'won, state=' + g.state);
  assert.strictEqual(g.score, s0 + E.SCORE_GOLD + E.SCORE_CLEAR);
  assert.ok(g.events.some((e) => e.t === 'win'));
});

/* ------------------------------------------------------------------ */
/* 守卫 AI / 陷阱 / 掩埋                                                 */
/* ------------------------------------------------------------------ */

test('守卫走向跑者并掉进坑里被困住，随后爬出', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '', '',
    '&   0',
    '#######',
  ]);
  // 起点 x=0，守卫 x=5；在 x=1 下方挖坑，守卫沿地面向左走会掉进去
  const g = startGame(rows);
  g.queueDig(1);
  step(g, 0.4); // 洞打开
  assert.ok(g.holeAt(1, 15));
  let trapped = false;
  for (let i = 0; i < 60 * 4 && !trapped; i++) {
    g.update(DT);
    const guard = g.guards[0];
    if (guard.state === 'trapL' || guard.state === 'trapR') trapped = true;
  }
  assert.ok(trapped, 'guard trapped, state=' + g.guards[0].state + ' pos=' + g.guards[0].x + ',' + g.guards[0].y);
  assert.ok(g.score >= E.SCORE_TRAP, 'trap score');
  assert.ok(g.events.some((e) => e.t === 'trap'));
  // 跑者别死：跑者一直在 x=0，守卫在 x=1 的坑里，距离 1 格
  assert.strictEqual(g.state, 'playing');
  // 等待陷阱晃动结束并爬出（原版困坑约 2.87 秒，再加爬出时间）
  let climbed = false;
  for (let i = 0; i < 60 * 6 && !climbed; i++) {
    g.update(DT);
    const guard = g.guards[0];
    if (guard.y < 15) climbed = true;
  }
  assert.ok(climbed, 'guard climbed out, y=' + g.guards[0].y + ' state=' + g.guards[0].state);
});

test('洞在守卫被困时合拢 → 守卫被埋、重生、加 75 分', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '', '',
    '&   0',
    '#######',
  ]);
  const g = startGame(rows);
  g.queueDig(1);
  step(g, 0.4);
  let guard = g.guards[0];
  let trapped = false;
  for (let i = 0; i < 60 * 4 && !trapped; i++) {
    g.update(DT);
    if (guard.state === 'trapL' || guard.state === 'trapR') trapped = true;
  }
  assert.ok(trapped);
  // 让洞立刻进入合拢末尾
  const hole = g.holeAt(1, 15);
  hole.phase = 'fill';
  hole.t = E.HOLE_FILL_TIME - 0.005;
  g.update(DT);
  assert.ok(guard.hidden, 'guard buried and hidden');
  assert.ok(g.events.some((e) => e.t === 'buried'));
  const scoreAfterBurial = g.score;
  assert.ok(scoreAfterBurial >= E.SCORE_TRAP + E.SCORE_BURIED);
  // 1 秒后在顶行/空位重生
  for (let i = 0; i < 90 && guard.hidden; i++) g.update(DT);
  assert.strictEqual(guard.hidden, false, 'guard respawned');
  assert.ok(g.events.some((e) => e.t === 'reborn'));
});

test('守卫会搬运金块，并在被困时把金块掉在坑上方', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '', '',
    '& $ 0',
    '#######',
  ]);
  const g = startGame(rows);
  // 守卫在 x=5 向左走，会经过 x=3 的金块
  let picked = false;
  for (let i = 0; i < 60 * 3 && !picked; i++) {
    g.update(DT);
    if (g.guards[0].gold) picked = true;
  }
  assert.ok(picked, 'guard picked up gold');
  const gold = g.guards[0].gold;
  assert.strictEqual(gold.visible, false);
  // 守卫掉进 x=1 的坑：先挖坑（守卫在 x=5 还在路上）
  // 由于此时守卫已经拿了金块，重新开局做完整流程更可靠
  const g2 = startGame(rows);
  g2.queueDig(1);
  step(g2, 0.35);
  const guard = g2.guards[0];
  let trapped = false;
  for (let i = 0; i < 60 * 5 && !trapped; i++) {
    g2.update(DT);
    if (guard.state === 'trapL' || guard.state === 'trapR') trapped = true;
  }
  assert.ok(trapped, 'guard trapped while carrying gold');
  const dropped = g2.golds.find((x) => x.visible && x.x === 1 && x.y === 14);
  assert.ok(dropped, 'gold dropped above hole');
  assert.strictEqual(guard.gold, null);
});

/* ------------------------------------------------------------------ */
/* 稳定性：全部关卡空跑                                                 */
/* ------------------------------------------------------------------ */

test('全部 434 关各模拟 5 秒不抛异常、实体不越界', () => {
  let total = 0;
  for (const p of packs) {
    p.levels.forEach((rows, idx) => {
      const g = new E.Game(rows, { rng: () => 0.37, levelNumber: idx + 1 });
      g.setInput(null);
      g.start(); // 跳过开场等待，直接模拟实际游玩
      for (let i = 0; i < 60 * 5; i++) {
        g.update(DT);
        if (g.state === 'dead' || g.state === 'won') break;
      }
      const r = g.runner;
      assert.ok(r.x >= 0 && r.x < 28 && r.y >= 0 && r.y < 16, `${p.id} #${idx + 1} runner out of bounds`);
      for (const gd of g.guards) {
        assert.ok(gd.x >= 0 && gd.x < 28 && gd.y >= 0 && gd.y < 16, `${p.id} #${idx + 1} guard out of bounds`);
      }
      total++;
    });
  }
  assert.strictEqual(total, 434);
});

test('全部 434 关：随机输入 10 秒不抛异常', () => {
  let seed = 123456789;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const dirs = ['left', 'right', 'up', 'down'];
  for (const p of packs) {
    p.levels.forEach((rows, idx) => {
      const g = new E.Game(rows, { rng: rand, levelNumber: idx + 1 });
      let input = null;
      for (let i = 0; i < 60 * 10; i++) {
        if (i % 25 === 0) {
          const r = rand();
          input = r < 0.25 ? null : dirs[Math.floor(rand() * 4)];
          g.setInput(input);
          if (rand() < 0.15) g.queueDig(rand() < 0.5 ? -1 : 1);
        }
        g.update(DT);
        if (g.state === 'dead' || g.state === 'won') break;
      }
      const r = g.runner;
      assert.ok(Number.isFinite(r.x + r.y + r.ox + r.oy), `${p.id} #${idx + 1} non-finite runner`);
    });
  }
});

/* ------------------------------------------------------------------ */
/* 原版速度与碰撞回归                                                     */
/* ------------------------------------------------------------------ */

test('速度：默认原版 NORMAL 1X（水平 4.6 格/秒），五档可实时调整', () => {
  assert.strictEqual(E.SPEED_MODES.length, 5);
  assert.strictEqual(E.SPEED_MODES[2].scale, 1);
  assert.ok(Math.abs(E.PLAYER_SPEED_X - 4.6) < 1e-9);
  const rows = blankLevel(['', '', '', '', '', '', '', '', '', '', '', '', '', '', '&     ', '########']);
  const slow = startGame(rows);
  slow.setSpeed(0);
  const fast = startGame(rows);
  fast.setSpeed(4);
  step(slow, 0.5, 'right');
  step(fast, 0.5, 'right');
  const dSlow = slow.runner.x + slow.runner.ox;
  const dFast = fast.runner.x + fast.runner.ox;
  assert.ok(dFast > dSlow * 2, `fast=${dFast} should be >2x slow=${dSlow}`);
  assert.strictEqual(fast.setSpeed(2).label, 'NORMAL');
  assert.strictEqual(fast.speedScale, 1);
});

test('碰撞：从梯子侧面跳下时，不被对角格上正在爬梯的守卫从侧面抓到', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', 'H', '', '', '', '&', '############################',
  ]);
  for (let y = 1; y <= 14; y++) rows[y] = rows[y].slice(0, 10) + 'H' + rows[y].slice(11);
  rows[14] = '          H';
  rows[15] = '############################';

  const g = startGame(rows);
  // 跑者从梯子 (10,11) 向右跳下，落在 (11,11) 附近；守卫正在梯子 (10,12) 向上爬
  const r = g.runner;
  r.x = 11; r.y = 11; r.ox = -0.4; r.oy = 0.4; r.state = 'fallL';
  const guard = g.guards[0] || (g.guards.push(g._makeGuard(10, 12)), g.guards[0]);
  guard.x = 10; guard.y = 12; guard.ox = 0.3; guard.oy = -0.3;
  guard.state = 'updown'; guard.hidden = false;
  // 双方像素中心仅相距 0.3 格，但格坐标是对角关系 → 原版不判碰撞
  g._detectCollision();
  assert.strictEqual(g.state, 'playing', 'diagonal ladder-side pass must not catch runner');

  // 2.6：守卫刚从梯子横迈出半步进入跑者所在格（身体仍贴着梯子），跑者还在下落 → 不能抓到
  guard.x = 11; guard.y = 11; guard.ox = 0; guard.oy = 0; guard.state = 'right';
  g._detectCollision();
  assert.strictEqual(g.state, 'playing', 'ladder-stepping guard must not catch falling runner');
  // 跑者落地站稳后，守卫与其同格接触仍然致命
  r.state = 'stop'; r.fallGrace = 0; r.oy = 0;
  g._detectCollision();
  assert.strictEqual(g.state, 'dying', 'same-tile contact after landing still kills runner');
});

test('碰撞：从梯子旁边下落时，不被旁边一列正在爬梯子的守卫抓到', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', 'H', '', '', '', '&', '############################',
  ]);
  for (let y = 1; y <= 14; y++) rows[y] = rows[y].slice(0, 10) + 'H' + rows[y].slice(11);
  rows[14] = '          H';
  rows[15] = '############################';

  const g = startGame(rows);
  const r = g.runner;
  const guard = g.guards[0] || (g.guards.push(g._makeGuard(10, 11)), g.guards[0]);

  // 跑者从梯子 (10,10) 侧面跳下，正在 (11,11) 下落；守卫在相邻一列梯子 (10,11) 上向上爬
  r.x = 11; r.y = 11; r.ox = -0.4; r.oy = 0.4; r.state = 'fallL';
  guard.x = 10; guard.y = 11; guard.ox = 0.3; guard.oy = 0;
  guard.state = 'updown'; guard.hidden = false;
  // 像素中心仅相距 0.3 格，但守卫正在爬梯子、跑者在旁边一列下落 → 不判接触
  g._detectCollision();
  assert.strictEqual(g.state, 'playing', 'climbing guard must not catch runner falling beside ladder');

  // 同一个守卫离开梯子（站在普通地面格）时，相邻接触仍然致命
  guard.x = 12; guard.y = 11; guard.ox = -0.45; guard.oy = 0; guard.state = 'left';
  r.x = 11; r.ox = 0.45; // 跑者中心 11.45，守卫中心 11.55，相距 0.1 格
  g._detectCollision();
  assert.strictEqual(g.state, 'dying', 'guard not on ladder still catches adjacent falling runner');

  // 跑者下落进守卫所在的梯子格（同一列相邻格）仍然会被抓
  const g2 = startGame(rows);
  const r2 = g2.runner;
  const guard2 = g2.guards[0] || (g2.guards.push(g2._makeGuard(10, 12)), g2.guards[0]);
  r2.x = 10; r2.y = 11; r2.ox = 0; r2.oy = 0.4; r2.state = 'fallL';
  guard2.x = 10; guard2.y = 12; guard2.ox = 0; guard2.oy = 0;
  guard2.state = 'updown'; guard2.hidden = false;
  g2._detectCollision();
  assert.strictEqual(g2.state, 'dying', 'falling onto guard on ladder below still kills runner');
});

/* ------------------------------------------------------------------ */
/* 2.0 三条 bug 回归                                                     */
/* ------------------------------------------------------------------ */

test('2.0 困坑：守卫掉坑后停留约 2.87 秒才爬出（TotalRecall AI v4 shakeTime）', () => {
  assert.deepStrictEqual(E.TRAP_SHAKE_TICKS, [51, 3, 3, 3, 3, 3]);
  assert.ok(Math.abs(E.TRAP_TIME - 66 / 23) < 1e-9, 'TRAP_TIME=' + E.TRAP_TIME);
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '', '',
    '&   0',
    '#######',
  ]);
  const g = startGame(rows);
  g.queueDig(1);
  step(g, 0.4);
  assert.ok(g.holeAt(1, 15), 'hole opened');
  const guard = g.guards[0];
  let trapped = false;
  for (let i = 0; i < 60 * 4 && !trapped; i++) {
    g.update(DT);
    if (guard.state === 'trapL' || guard.state === 'trapR') trapped = true;
  }
  assert.ok(trapped, 'guard trapped');
  let elapsed = 0;
  while ((guard.state === 'trapL' || guard.state === 'trapR') && elapsed < 5) {
    g.update(DT);
    elapsed += DT;
  }
  assert.strictEqual(guard.state, 'climbOut', 'guard starts climbing out after shake');
  assert.ok(Math.abs(elapsed - E.TRAP_TIME) < 0.05, `trap elapsed=${elapsed.toFixed(3)} expected=${E.TRAP_TIME.toFixed(3)}`);
  assert.ok(elapsed > 2.2, 'stay in hole must be much longer than 1.0 seconds');
});

test('2.0 挖洞：11 步重复帧序列 [0,1,2,2,3,4,4,5,6,6,7]，总时长 11/23 秒', () => {
  assert.deepStrictEqual(E.DIG_FRAME_SEQ, [0, 1, 2, 2, 3, 4, 4, 5, 6, 6, 7]);
  assert.ok(Math.abs(E.DIG_TIME - 11 / 23) < 1e-9, 'DIG_TIME=' + E.DIG_TIME);
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '', '',
    '&  ',
    '####',
  ]);
  const g = startGame(rows);
  g.queueDig(1);
  step(g, 0.02);
  assert.strictEqual(g.runner.state, 'digR');
  assert.strictEqual(g.holeAt(1, 15).phase, 'dig');
  // 第 11 步之前仍在挖，满 11/23 秒后洞才打开
  step(g, 10 / 23 - 0.02);
  assert.strictEqual(g.runner.state, 'digR', 'still digging on step 11');
  step(g, 1 / 23 + 0.03);
  assert.strictEqual(g.runner.state, 'right');
  assert.strictEqual(g.holeAt(1, 15).phase, 'open');
});

test('2.0 开场等待：未按键时守卫不动，首次方向/挖坑输入后才开始', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '', '',
    '&   0',
    '#######',
  ]);
  const g = new E.Game(rows, { rng: () => 0.5 });
  step(g, E.INTRO_TIME + 0.02);
  assert.strictEqual(g.state, 'ready', 'intro 后进入 ready');
  const guard = g.guards[0];
  const snap = () => [guard.x, guard.y, guard.ox, guard.oy, guard.state].join(',');
  const before = snap();
  const rx = g.runner.x;

  // 未按键等待 3 秒：守卫完全不动，主角原地不动
  step(g, 3);
  assert.strictEqual(g.state, 'ready');
  assert.strictEqual(snap(), before, 'guard must stay still before first key');
  assert.strictEqual(g.runner.x, rx);

  // 非游戏输入（清空输入 / 调速）不应唤醒守卫
  g.setInput(null);
  g.setSpeed(4);
  g.setSpeed(2);
  step(g, 0.5);
  assert.strictEqual(g.state, 'ready');
  assert.strictEqual(snap(), before);

  // 第一次方向输入唤醒，并且本次输入立即生效
  g.setInput('right');
  assert.strictEqual(g.state, 'playing');
  step(g, 0.3);
  assert.ok(g.runner.x + g.runner.ox > rx, 'runner moved right after key');
  assert.ok(guard.x + guard.ox < 5, 'guard started chasing after key');

  // 挖坑键同样能唤醒并立即挖坑
  const g2 = new E.Game(rows, { rng: () => 0.5 });
  step(g2, E.INTRO_TIME + 0.02);
  assert.strictEqual(g2.state, 'ready');
  g2.queueDig(1);
  assert.strictEqual(g2.state, 'playing');
  step(g2, 0.1);
  assert.strictEqual(g2.runner.state, 'digR');
});

/* ------------------------------------------------------------------ */
/* 2.2 五项修复回归                                                      */
/* ------------------------------------------------------------------ */

test('2.2 被埋携金：守卫被合拢的砖块夹死时，身上的金块消失并算作已被玩家吃掉', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '', '',
    '& $ 0',
    '#######',
  ]);
  const g = startGame(rows);
  const guard = g.guards[0];
  let picked = false;
  for (let i = 0; i < 60 * 3 && !picked; i++) {
    g.update(DT);
    if (guard.gold) picked = true;
  }
  assert.ok(picked, 'guard picked up gold');
  assert.strictEqual(g.collected, 0);
  assert.strictEqual(g.exitOpen, false);

  // 玩家挖开 (1,15)，让携带金块的守卫落入坑格；随后砖块合拢把它夹死
  g.queueDig(1);
  step(g, 0.05);
  assert.ok(g.holeAt(1, 15), 'hole created');
  guard.x = 1;
  guard.y = 15;
  guard.ox = 0;
  guard.oy = 0;
  guard.hole = true;
  guard.state = 'trapL';
  const hole = g.holeAt(1, 15);
  hole.phase = 'fill';
  hole.t = E.HOLE_FILL_TIME - 0.005;
  const s0 = g.score;
  g.update(DT);

  assert.ok(guard.hidden, 'guard buried');
  assert.strictEqual(guard.gold, null);
  assert.strictEqual(g.collected, 1, 'gold counted as collected by player');
  assert.strictEqual(g.lostGold, 0, 'gold must not be counted as lost');
  assert.strictEqual(g.score, s0 + E.SCORE_GOLD + E.SCORE_BURIED, 'gold score + buried score');
  assert.ok(g.golds.every((x) => !x.visible), 'gold vanished, nothing left inside the brick');
  assert.strictEqual(g.exitOpen, true, 'exit opens because the only gold counts as collected');
  assert.ok(g.events.some((e) => e.t === 'gold' && e.d.buried), 'gold event emitted for buried guard');
});

/* ------------------------------------------------------------------ */
/* 2.3 修复回归                                                          */
/* ------------------------------------------------------------------ */

test('2.3 洞合拢夹金：守卫在坑里把金块顶到头顶，头顶的洞口合拢时金块被夹没并按已吃结算', () => {
  // 第 13 行 (5,13) 与第 14 行 (5,14) 是上下叠着的两块砖，被玩家先后挖开，
  // 形成上下相连的两个洞口。守卫带着金块掉进下面的坑 (5,14)，金块被顶到头顶的 (5,13)，
  // 而 (5,13) 正好是上面那个还没合拢的洞口。
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '',
    '     #', // 13: 砖块 (5,13) —— 上面那个洞口
    '& 0  #$', // 14: 跑者 (0,14)、守卫 (2,14)、砖块 (5,14)、金块 (6,14)
    '########', // 15: 地面
  ]);
  const g = startGame(rows);
  const guard = g.guards[0];
  guard.stunT = 999; // 测试期间让守卫原地不动（弹开眩晕同款暂停），便于确定性布置场景
  const gold = g.golds[0];
  assert.ok(gold, 'level has one gold');
  gold.visible = false;
  guard.gold = gold;
  guard.goldTimer = 10;
  assert.strictEqual(g.collected, 0);

  // 玩家挖出的上下两个洞口：(5,13) 在上，(5,14) 在下
  g.holes.set(13 * 28 + 5, { x: 5, y: 13, phase: 'open', t: 0, dir: 1 });
  g.holes.set(14 * 28 + 5, { x: 5, y: 14, phase: 'open', t: 0, dir: 1 });
  g.cur[13][5] = ' ';
  g.cur[14][5] = ' ';
  assert.ok(g.holeAt(5, 13) && g.holeAt(5, 14), 'two stacked holes');

  // 守卫带着金块掉进下面的坑 (5,14) 被困住：金块自动出现在它头顶的 (5,13)
  guard.x = 5;
  guard.y = 14;
  guard.ox = 0;
  guard.oy = 0;
  guard.hole = true;
  guard.holey = 14;
  guard.state = 'trapL';
  guard.acc = 0;
  g._dropGoldTrapped(guard, 5, 14);
  assert.strictEqual(guard.gold, null, '金块离开守卫');
  assert.strictEqual(gold.visible, true, '金块出现在守卫头顶');
  assert.strictEqual(gold.x, 5);
  assert.strictEqual(gold.y, 13, '金块位于守卫头顶一格 (5,13)，也就是上面那个洞口里');
  assert.strictEqual(g.collected, 0, '此时还没被吃掉');

  // 头顶的洞口 (5,13) 合拢：金块必须被墙砖夹没，并按已被玩家吃掉结算
  const upper = g.holeAt(5, 13);
  upper.phase = 'fill';
  upper.t = E.HOLE_FILL_TIME - 0.005;
  const s0 = g.score;
  g.update(DT);

  assert.strictEqual(g.tile(5, 13), '#', '头顶的洞口已经合拢成砖块');
  assert.strictEqual(gold.visible, false, '金块不能留在合拢后的墙砖里');
  assert.strictEqual(gold.lost, false, '金块不算遗失');
  assert.strictEqual(g.collected, 1, '金块算作已被玩家吃掉');
  assert.strictEqual(g.lostGold, 0);
  assert.strictEqual(g.score, s0 + E.SCORE_GOLD, '加金块分');
  assert.strictEqual(g.exitOpen, true, '唯一金块已吃，出口开启');
  assert.ok(g.events.some((e) => e.t === 'gold' && e.d.crushed), 'gold 事件带 crushed 标记');
  assert.ok(!g.golds.some((x) => x.visible && g.tile(x.x, x.y) === '#'), '没有任何金块留在墙里');

  // 下面的坑 (5,14) 随后合拢埋掉守卫：金块已不在守卫身上，不会重复计分
  guard.stunT = 0;
  const lower = g.holeAt(5, 14);
  lower.phase = 'fill';
  lower.t = E.HOLE_FILL_TIME - 0.005;
  const s1 = g.score;
  g.update(DT);
  assert.ok(guard.hidden, '守卫被埋');
  assert.strictEqual(g.collected, 1, '金块只计一次');
  assert.strictEqual(g.score, s1 + E.SCORE_BURIED, '只加埋守卫分，不再重复加金块分');
});

test('2.3 洞合拢夹金：守卫搬运的金块掉进洞口时，洞口合拢同样夹没并按已吃结算', () => {
  // 守卫从 (2,14) 往右走，把金块放到 (3,14)；若 (3,14) 正好是还没合拢的洞口，合拢时必须夹没。
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '', '',
    '&  #  #$', // 14: 砖块 (3,14) 与 (6,14)，金块 (7,14)
    '########', // 15
  ]);
  const g = startGame(rows);
  const gold = g.golds[0];
  // 把金块放到洞口格 (3,14) 并让洞口处于合拢中
  g.holes.set(14 * 28 + 3, { x: 3, y: 14, phase: 'fill', t: E.HOLE_FILL_TIME - 0.005, dir: 1 });
  g.cur[14][3] = ' ';
  gold.x = 3;
  gold.y = 14;
  gold.visible = true;
  const s0 = g.score;
  g.update(DT);
  assert.strictEqual(g.tile(3, 14), '#');
  assert.strictEqual(gold.visible, false, '洞口合拢后金块不会留在墙砖里');
  assert.strictEqual(g.collected, 1);
  assert.strictEqual(g.lostGold, 0);
  assert.strictEqual(g.score, s0 + E.SCORE_GOLD);
  assert.ok(g.events.some((e) => e.t === 'gold' && e.d.crushed));
});

test('2.2 秘籍序列：上上下下左右左右 B A（末尾多按 B A 也兼容）', () => {
  assert.deepStrictEqual(E.CHEAT_SEQ, ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a']);
  const seq = E.CHEAT_SEQ.slice();
  assert.strictEqual(E.isCheatSequence(seq), true);
  assert.strictEqual(E.isCheatSequence(['x'].concat(seq)), true, '前面有多余按键不影响');
  // 逐键输入并统计触发次数（与 main.js 的检测方式一致）
  const feed = (keys) => {
    const buf = [];
    let hits = 0;
    for (const k of keys) {
      buf.push(k);
      if (buf.length > 16) buf.shift();
      if (E.isCheatSequence(buf)) hits++;
    }
    return hits;
  };
  assert.strictEqual(feed(seq), 1, '经典序列触发一次');
  assert.strictEqual(feed(seq.concat(['b', 'a'])), 1, '末尾多按 B A 仍然只触发一次（不会把秘籍又关掉）');
  assert.strictEqual(feed(['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b']), 0, '少一个键不触发');
  assert.strictEqual(E.isCheatSequence(['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'a', 'b']), false);
  assert.strictEqual(E.isCheatSequence([]), false);
  assert.strictEqual(E.isCheatSequence(null), false);
});

test('2.2 秘籍·穿敌：开启后守卫碰不到跑者，也不会触发弹开', () => {
  const rows = blankLevel(['', '', '', '', '', '', '', '', '', '', '', '', '', '', '&0    ', '######']);
  const g = startGame(rows);
  g.setCheat('on', true);
  g.setCheat('ghost', true);
  const r = g.runner;
  const guard = g.guards[0];
  guard.x = 1;
  guard.y = 14;
  guard.ox = 0;
  guard.oy = 0;
  guard.state = 'left';
  g._detectCollision();
  assert.strictEqual(g.state, 'playing', 'ghost: guard cannot kill runner');
  assert.strictEqual(guard.x, 1, 'ghost: guard is not bounced either');
  assert.ok(!g.events.some((e) => e.t === 'bounce'));
  // 同一格也不会死
  guard.x = r.x;
  guard.y = r.y;
  g._detectCollision();
  assert.strictEqual(g.state, 'playing');
});

test('2.2 秘籍·弹开：碰到守卫把它弹飞并眩晕，自己反方向弹开，不掉命', () => {
  assert.strictEqual(E.CHEAT_DEFAULT.bounce, true, '进入秘籍模式默认开启弹开');
  const rows = blankLevel(['', '', '', '', '', '', '', '', '', '', '', '', '', '', '&   0', '#######']);
  const g = startGame(rows);
  g.setCheat('on', true); // 默认：ghost=false, bounce=true
  assert.strictEqual(g.isCheat('bounce'), true);
  const r = g.runner;
  const guard = g.guards[0];
  // 守卫走到跑者右侧相邻格，两者像素中心仅相距 0.55 格
  guard.x = 1;
  guard.y = 14;
  guard.ox = -0.45;
  guard.oy = 0;
  guard.state = 'left';
  g._detectCollision();
  assert.strictEqual(g.state, 'playing', 'bounce: runner survives');
  assert.ok(g.events.some((e) => e.t === 'bounce'), 'bounce event');
  assert.strictEqual(guard.x, 1 + E.BOUNCE_DIST, 'guard knocked back BOUNCE_DIST tiles');
  assert.ok(guard.stunT > 0, 'guard stunned');
  assert.strictEqual(guard.ox, 0);
  assert.strictEqual(r.x, 0, 'runner stays at the left wall (cannot be pushed into wall)');
  // 眩晕期间守卫不动
  const gx = guard.x;
  step(g, 1.0);
  assert.strictEqual(guard.x, gx, 'stunned guard does not move');
  assert.strictEqual(guard.y, 14);
  // 眩晕结束后恢复行动
  step(g, 1.3);
  assert.ok(guard.x < gx || guard.ox !== 0, 'guard moves again after stun');
});

test('2.2 秘籍·穿墙：可以走进砖块与实心墙，人在墙里也不会被夹死', () => {
  const rows = blankLevel(['', '', '', '', '', '', '', '', '', '', '', '', '', '', '&@@@  ', '######']);
  const normal = startGame(rows);
  step(normal, 0.8, 'right');
  assert.strictEqual(normal.runner.x, 0, 'without cheat the wall blocks the runner');

  const g = startGame(rows);
  g.setCheat('on', true);
  g.setCheat('noclip', true);
  step(g, 0.9, 'right');
  assert.ok(g.runner.x >= 3, 'noclip: runner walked into the wall, x=' + g.runner.x);
  assert.strictEqual(g.state, 'playing', 'noclip: standing inside brick does not kill');
  // 在墙里也不会因合拢的砖块死亡
  const r = g.runner;
  g.cur[r.y][r.x] = '#';
  g._detectCollision();
  assert.strictEqual(g.state, 'playing', 'noclip: brick crush is disabled');
  // 关掉穿墙后，在墙里会被夹死
  g.setCheat('noclip', false);
  g._detectCollision();
  assert.strictEqual(g.state, 'dying', 'without noclip brick crush kills');
});

test('2.2 秘籍·大洞：一次凿开 3×3 范围的砖块，6 秒后一起合拢', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '',
    '&      ',
    '#######',
    '#######',
  ]);
  const g = startGame(rows);
  g.setCheat('on', true);
  g.setCheat('bigdig', true);
  g.queueDig(1);
  step(g, 0.05);
  assert.strictEqual(g.runner.state, 'digR');
  const dug = [];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 28; x++) {
      if (g.holeAt(x, y)) dug.push(x + ',' + y);
    }
  }
  assert.deepStrictEqual(dug.sort(), ['0,14', '0,15', '1,14', '1,15', '2,14', '2,15'], '3×3 around (1,14) clipped to bricks');
  assert.strictEqual(g.cur[14][3], '#', 'brick outside the 3×3 untouched');
  assert.strictEqual(g.cur[13][0], ' ', 'empty cell untouched');
  // 等挖洞动画结束，6 个洞同时处于 open
  step(g, E.DIG_TIME + 0.05);
  for (const k of dug) {
    const [x, y] = k.split(',').map(Number);
    assert.strictEqual(g.holeAt(x, y).phase, 'open', `hole ${k} open`);
  }
  // 小洞仍然只挖一格（关掉大洞后）
  const g2 = startGame(rows);
  g2.setCheat('on', true);
  g2.queueDig(1);
  step(g2, 0.05);
  let count = 0;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 28; x++) if (g2.holeAt(x, y)) count++;
  assert.strictEqual(count, 1, 'normal dig still digs exactly one tile');
});

test('2.2 秘籍·冻结：守卫原地不动；关掉后恢复追击', () => {
  const rows = blankLevel(['', '', '', '', '', '', '', '', '', '', '', '', '', '', '&   0', '#######']);
  const g = startGame(rows);
  g.setCheat('on', true);
  g.setCheat('freeze', true);
  const guard = g.guards[0];
  const snap = () => [guard.x, guard.y, guard.ox, guard.oy, guard.state].join(',');
  const before = snap();
  step(g, 3);
  assert.strictEqual(snap(), before, 'frozen guard does not move');
  g.setCheat('freeze', false);
  step(g, 1.5);
  assert.notStrictEqual(snap(), before, 'guard moves again after unfreeze');
});

test('2.2 秘籍·瞬移：出口未开时到最近金块，出口开启后直达出口顶端过关', () => {
  const rows = blankLevel([
    '    S',
    '    S',
    '    S',
    '    H',
    '    H',
    '    H',
    '    H',
    '    H',
    '    H',
    '    H',
    '    H',
    '    H',
    '    H',
    '    H',
    '& $ H',
    '############################',
  ]);
  const g = startGame(rows);
  assert.strictEqual(g.cheatTeleport(), false, 'teleport requires cheat mode');
  g.setCheat('on', true);
  assert.strictEqual(g.cheatTeleport(), true);
  assert.strictEqual(g.runner.x, 2, 'teleported onto nearest gold x');
  assert.strictEqual(g.runner.y, 14);
  g.update(DT); // 同一次更新里吃掉金块并打开出口
  assert.strictEqual(g.collected, 1);
  assert.strictEqual(g.exitOpen, true);
  assert.strictEqual(g.score, E.SCORE_GOLD);
  assert.ok(g.events.some((e) => e.t === 'teleport'));
  assert.strictEqual(g.cheatTeleport(), true);
  assert.strictEqual(g.runner.x, 4, 'teleported to exit column');
  assert.strictEqual(g.runner.y, 0, 'teleported to top row');
  g.update(DT);
  assert.strictEqual(g.state, 'winning', 'arriving at exit top wins');
});

test('2.2 秘籍·吸金：一键收齐全部金块并打开出口', () => {
  const rows = blankLevel(['', '', '', '', '', '', '', '', '', '', '', '', '', '', '& $  $', '######']);
  const g = startGame(rows);
  assert.strictEqual(g.cheatCollectAll(), false, 'requires cheat mode');
  g.setCheat('on', true);
  assert.strictEqual(g.cheatCollectAll(), true);
  assert.strictEqual(g.collected, 2);
  assert.strictEqual(g.exitOpen, true);
  assert.strictEqual(g.score, 2 * E.SCORE_GOLD);
  assert.ok(g.golds.every((x) => !x.visible));
  assert.strictEqual(g.cheatCollectAll(), false, 'nothing left to collect');
});

/* ------------------------------------------------------------------ */
/* 2.5 爬梯守卫与梯子两侧下落                                             */
/* ------------------------------------------------------------------ */

test('2.5 爬梯守卫绝不抓相邻列主角：覆盖所有主角状态与像素偏移', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', 'H', '', '', '', '&', '############################',
  ]);
  for (let y = 1; y <= 14; y++) rows[y] = rows[y].slice(0, 10) + 'H' + rows[y].slice(11);
  rows[15] = '############################';

  const g = startGame(rows);
  const r = g.runner;
  const guard = g.guards[0] || (g.guards.push(g._makeGuard(10, 11)), g.guards[0]);
  const states = ['fallL', 'fallR', 'stop', 'left', 'right', 'climbL', 'climbR', 'updown', 'digL', 'digR'];
  let cases = 0;
  for (const rs of states) {
    for (const rx of [9, 11]) {
      for (const ry of [10, 11, 12]) {
        for (const rox of [-0.5, -0.4, 0, 0.4, 0.5]) {
          for (const roy of [-0.4, 0, 0.4]) {
            for (const gox of [-0.5, 0, 0.5]) {
              r.x = rx; r.y = ry; r.ox = rox; r.oy = roy; r.state = rs;
              guard.x = 10; guard.y = 11; guard.ox = gox; guard.oy = 0;
              guard.state = 'updown'; guard.hidden = false;
              g.state = 'playing';
              g._detectCollision();
              assert.strictEqual(g.state, 'playing',
                `ladder guard must never catch adjacent runner: ${rs} (${rx},${ry}) ox=${rox} gox=${gox}`);
              cases++;
            }
          }
        }
      }
    }
  }
  assert.ok(cases > 1000, 'exhaustive matrix covered');

  // 同一梯子列：落到守卫所在格 / 相邻格仍然会被抓
  r.x = 10; r.y = 10; r.ox = 0; r.oy = 0.4; r.state = 'fallR';
  guard.x = 10; guard.y = 11; guard.ox = 0; guard.oy = 0; guard.state = 'updown';
  g.state = 'playing';
  g._detectCollision();
  assert.strictEqual(g.state, 'dying', 'same ladder column falling onto guard still kills');

  // 守卫已离开梯子、站到普通地面格：相邻接触仍然致命
  const g2 = startGame(rows);
  const r2 = g2.runner;
  const gd2 = g2.guards[0] || (g2.guards.push(g2._makeGuard(12, 11)), g2.guards[0]);
  r2.x = 11; r2.y = 11; r2.ox = 0.45; r2.oy = 0; r2.state = 'fallR';
  gd2.x = 12; gd2.y = 11; gd2.ox = -0.45; gd2.oy = 0; gd2.state = 'left'; gd2.hidden = false;
  assert.strictEqual(g2.tile(gd2.x, gd2.y), ' ', 'guard is off the ladder');
  g2._detectCollision();
  assert.strictEqual(g2.state, 'dying', 'ground guard still catches adjacent falling runner');
});

test('2.5 梯子两侧下落实机模拟：与爬梯守卫擦身而过并落地全程不死', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', 'H', '', '', '', '&', '############################',
  ]);
  for (let y = 1; y <= 13; y++) rows[y] = rows[y].slice(0, 10) + 'H' + rows[y].slice(11);
  rows[14] = '          H#####              '; // 跑者在 x=11 落到 (11,14) 的砖上
  rows[15] = '############################';

  const g = startGame(rows);
  const r = g.runner;
  const guard = g.guards[0] || (g.guards.push(g._makeGuard(10, 10)), g.guards[0]);
  g.setCheat('on', true);
  g.setCheat('freeze', true); // 冻结 AI，单独验证擦身与落地帧的碰撞判定
  guard.x = 10; guard.y = 9; guard.ox = 0; guard.oy = 0; guard.state = 'updown'; guard.hidden = false;
  r.x = 11; r.y = 2; r.ox = 0; r.oy = 0; r.state = 'fallR';
  g.setInput('none');

  let passedGuardRow = false;
  for (let i = 0; i < 180; i++) {
    g.update(DT);
    assert.strictEqual(g.state, 'playing', `died at tick ${i}, runner (${r.x},${r.y}) state=${r.state}, guard (${guard.x},${guard.y})`);
    if (r.y >= 9) passedGuardRow = true;
    // 守卫沿梯子缓慢上爬，与下落的主角在 9~10 行擦身而过
    if (i % 12 === 0 && guard.y > 3 && g.tile(guard.x, guard.y - 1) === 'H') {
      guard.y -= 1;
    }
  }
  assert.ok(passedGuardRow, 'runner actually passed the ladder guard row');
  assert.strictEqual(r.y, 13, 'runner landed safely on the brick below');
  assert.strictEqual(r.state, 'stop', 'runner came to rest beside ladder');
  assert.ok(!g.events.some((e) => e.t === 'die'), 'no die event');
});

test('2.6 真实第 075 关：守卫从梯子横迈半步追击时，不得抓到梯子旁下落的跑者', () => {
  const L = packs[2].levels[74]; // PROFESSIONAL #75（用户截图关卡）
  let cases = 0;
  for (const [gy, ry] of [[9, 4], [8, 4], [8, 5], [7, 5], [10, 5], [9, 6], [6, 3], [12, 7], [7, 3], [5, 2]]) {
    const g = new E.Game(L, { onEvent: (t) => { if (t === 'die') throw new Error(`unexpected death at gy=${gy} ry=${ry}`); } });
    step(g, E.INTRO_TIME + 0.02);
    g.start();
    const r = g.runner;
    r.x = 3; r.y = ry; r.ox = 0; r.oy = 0; r.state = 'fallR'; r.fallGrace = E.FALL_GRACE;
    const gd = g.guards[0];
    gd.hidden = false; gd.x = 2; gd.y = gy; gd.ox = 0; gd.oy = 0; gd.state = 'updown'; gd.acc = 0;
    for (let i = 0; i < 180 && g.state === 'playing'; i++) g.update(DT);
    assert.strictEqual(g.state, 'playing', `guard climbed out of ladder (gy=${gy}) must not catch falling runner (ry=${ry})`);
    cases++;
  }
  assert.strictEqual(cases, 10);
});

test('2.6 守卫掉陷阱时无论 goldTimer 为何，宝箱 100% 顶到头顶、绝不留在坑里', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '', '',
    '& 0  #$', // 14: 跑者 (0,14)、守卫 (2,14)、砖块 (5,14)、金块 (6,14)
    '########', // 15: 地面
  ]);
  for (let timer = -3; timer <= 22; timer++) {
    const g = startGame(rows);
    const gd = g.guards[0];
    const gold = g.golds[0];
    gold.visible = false;
    gd.gold = gold;
    gd.goldTimer = timer;
    // 玩家挖开 (5,14) 的洞，守卫带着宝箱从 (5,13) 掉进去
    g.holes.set(14 * 28 + 5, { x: 5, y: 14, phase: 'open', t: 0, dir: 1 });
    g.cur[14][5] = ' ';
    gd.x = 5; gd.y = 13; gd.ox = 0; gd.oy = 0.4; gd.state = 'fallR';
    gd.acc = 100; gd.hole = false; gd.holey = -1;
    for (let i = 0; i < 30 && gd.state !== 'trapR' && gd.state !== 'trapL'; i++) g.update(DT);
    assert.ok(gd.state === 'trapR' || gd.state === 'trapL', `guard trapped (timer=${timer})`);
    assert.strictEqual(gd.gold, null, `guard no longer carries gold (timer=${timer})`);
    assert.strictEqual(gold.visible, true, `gold visible (timer=${timer})`);
    assert.strictEqual(gold.x, 5, `gold x on guard column (timer=${timer})`);
    assert.strictEqual(gold.y, 13, `gold 100% on guard head (5,13), never in pit (timer=${timer})`);
    assert.strictEqual(g.collected, 0, `gold not counted as collected yet (timer=${timer})`);
    assert.ok(!g.events.some((e) => e.t === 'gold'), `no premature gold/trapped event (timer=${timer})`);
  }
});

test('2.6 守卫掉陷阱宝箱顶到头顶洞口：合拢时仍按已吃夹没（兼容 2.3）', () => {
  const rows = blankLevel([
    '', '', '', '', '', '', '', '', '', '', '', '', '',
    '     #', // 13: 头顶洞口
    '& 0  #$', // 14: 陷阱洞口
    '########', // 15
  ]);
  const g = startGame(rows);
  const gd = g.guards[0];
  const gold = g.golds[0];
  gold.visible = false;
  gd.gold = gold;
  gd.goldTimer = 0; // 最容易误把宝箱掉进坑里的临界值
  g.holes.set(13 * 28 + 5, { x: 5, y: 13, phase: 'open', t: 0, dir: 1 });
  g.holes.set(14 * 28 + 5, { x: 5, y: 14, phase: 'open', t: 0, dir: 1 });
  g.cur[13][5] = ' ';
  g.cur[14][5] = ' ';
  gd.x = 5; gd.y = 13; gd.ox = 0; gd.oy = 0.4; gd.state = 'fallR';
  gd.acc = 100; gd.hole = false; gd.holey = -1;
  for (let i = 0; i < 30 && gd.state !== 'trapR' && gd.state !== 'trapL'; i++) g.update(DT);
  assert.strictEqual(gold.visible, true);
  assert.strictEqual(gold.x, 5);
  assert.strictEqual(gold.y, 13, 'gold on head even when head is another open hole');
  const upper = g.holeAt(5, 13);
  upper.phase = 'fill';
  upper.t = E.HOLE_FILL_TIME - 0.005;
  g.update(DT);
  assert.strictEqual(gold.visible, false, 'crushed when upper hole closes');
  assert.strictEqual(g.collected, 1);
  assert.strictEqual(g.lostGold, 0);
  assert.ok(g.events.some((e) => e.t === 'gold' && e.d.crushed));
});

console.log(`\n${passed} tests passed${process.exitCode ? ' (with failures)' : ''}`);
