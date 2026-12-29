/* Node 逻辑测试（3.1 手柄控制与自定义键位）：node tests/input.test.js */
'use strict';

const assert = require('assert');
const I = require('../input.js');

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

function pad(idx, opts) {
  const o = opts || {};
  const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }));
  for (const k of Object.keys(o.buttons || {})) {
    const n = typeof k === 'string' && /^\d+$/.test(k) ? Number(k) : k;
    buttons[n] = { pressed: true, value: 1 };
  }
  return { index: idx, id: o.id || 'Mock DualSense (STANDARD GAMEPAD)', mapping: o.mapping || 'standard', connected: o.connected !== false, buttons, axes: o.axes || [0, 0, 0, 0] };
}

function memStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}

test('默认键位与 3.0 键盘操作完全一致（P1 / P2 / UI）', () => {
  const d = I.defaultSettings();
  assert.deepStrictEqual(d.bindings.p1.keyboard.up, ['ArrowUp', 'KeyW']);
  assert.deepStrictEqual(d.bindings.p1.keyboard.down, ['ArrowDown', 'KeyS']);
  assert.deepStrictEqual(d.bindings.p1.keyboard.left, ['ArrowLeft', 'KeyA']);
  assert.deepStrictEqual(d.bindings.p1.keyboard.right, ['ArrowRight', 'KeyD']);
  assert.deepStrictEqual(d.bindings.p1.keyboard.digLeft, ['KeyZ', 'Comma']);
  assert.deepStrictEqual(d.bindings.p1.keyboard.digRight, ['KeyX', 'Period']);
  assert.deepStrictEqual(d.bindings.p1.keyboard.suicide, ['KeyB']);
  assert.deepStrictEqual(d.bindings.p2.keyboard.up, ['KeyI']);
  assert.deepStrictEqual(d.bindings.p2.keyboard.down, ['KeyK']);
  assert.deepStrictEqual(d.bindings.p2.keyboard.left, ['KeyJ']);
  assert.deepStrictEqual(d.bindings.p2.keyboard.right, ['KeyL']);
  assert.deepStrictEqual(d.bindings.p2.keyboard.digLeft, ['KeyU']);
  assert.deepStrictEqual(d.bindings.p2.keyboard.digRight, ['KeyO']);
  assert.deepStrictEqual(d.bindings.p2.keyboard.switchCop, ['KeyH']);
  assert.deepStrictEqual(d.bindings.p2.keyboard.sprint, ['Space']);
  assert.deepStrictEqual(d.bindings.p2.keyboard.suicide, ['KeyN']);
  assert.deepStrictEqual(d.bindings.ui.keyboard.pause, ['KeyP', 'Escape']);
  assert.deepStrictEqual(d.bindings.ui.keyboard.confirm, ['Enter', 'Space']);
  assert.deepStrictEqual(d.bindings.ui.keyboard.back, ['Escape', 'KeyC', 'KeyP']);
  assert.deepStrictEqual(d.bindings.ui.keyboard.retry, ['KeyR']);
  assert.deepStrictEqual(d.assignments, { p1: 'keyboard', p2: 'keyboard' });
});

test('手柄默认绑定符合 standard mapping（X 挖左 / B 挖右 / Y 切警察 / RB 冲刺 / Back 重生 / Start 暂停）', () => {
  const d = I.defaultSettings();
  const g = d.bindings.p1.gamepad;
  assert.deepStrictEqual(g.digLeft, ['X']);
  assert.deepStrictEqual(g.digRight, ['B']);
  assert.deepStrictEqual(g.switchCop, ['Y', 'LB']);
  assert.deepStrictEqual(g.sprint, ['RB', 'RT']);
  assert.deepStrictEqual(g.suicide, ['Back', 'LT']);
  assert.deepStrictEqual(d.bindings.ui.gamepad.pause, ['Start']);
  assert.deepStrictEqual(d.bindings.ui.gamepad.confirm, ['B']); // ○ 确认
  assert.deepStrictEqual(d.bindings.ui.gamepad.back, ['A', 'Back']); // × 取消/返回
  assert.deepStrictEqual(d.bindings.ui.gamepad.retry, []);
  assert.deepStrictEqual(d.bindings.p2.gamepad, I.clone(g));
});

test('normalizeSettings 对空 / 非法 / 半损坏数据全部安全回退', () => {
  assert.deepStrictEqual(I.normalizeSettings(null), I.defaultSettings());
  assert.deepStrictEqual(I.normalizeSettings({ version: 99, assignments: { p1: 'pad:9', p2: 'hack' }, bindings: { p1: { keyboard: { up: 'ArrowUp' } } } }), I.defaultSettings());
  const mixed = I.normalizeSettings({
    assignments: { p1: 'pad:1', p2: 'auto' },
    bindings: { p1: { keyboard: { digLeft: ['KeyQ', 'KeyQ', 'BAD', 12] } } },
  });
  assert.strictEqual(mixed.assignments.p1, 'pad:1');
  assert.strictEqual(mixed.assignments.p2, 'keyboard'); // auto 只允许 P1
  assert.deepStrictEqual(mixed.bindings.p1.keyboard.digLeft, ['KeyQ']);
  assert.deepStrictEqual(mixed.bindings.p1.keyboard.digRight, ['KeyX', 'Period']); // 其他字段保留默认
});

test('loadSettings / saveSettings 往返一致且忽略坏 JSON', () => {
  const st = memStorage();
  assert.deepStrictEqual(I.loadSettings(st), I.defaultSettings());
  const s = I.setBinding(I.defaultSettings(), 'p2.keyboard', 'digLeft', 'KeyV');
  assert.strictEqual(I.saveSettings(st, s), true);
  assert.deepStrictEqual(I.loadSettings(st), s);
  st.setItem(I.STORAGE_KEY, '{not json');
  assert.deepStrictEqual(I.loadSettings(st), I.defaultSettings());
});

test('findConflict 与 setBinding：同作用域冲突自动清除，不同作用域互不干扰', () => {
  const d = I.defaultSettings();
  assert.deepStrictEqual(I.findConflict(d, 'p1.keyboard', 'digLeft', 'KeyX'), ['digRight']);
  assert.deepStrictEqual(I.findConflict(d, 'p1.keyboard', 'digLeft', 'KeyQ'), []);
  assert.deepStrictEqual(I.findConflict(d, 'p1.keyboard', 'up', 'KeyI'), []); // P2 键不算冲突
  assert.deepStrictEqual(I.findConflict(d, 'p1.gamepad', 'digLeft', 'KeyX'), []); // 设备不同不算冲突
  const s = I.setBinding(d, 'p1.keyboard', 'digLeft', 'KeyX');
  assert.deepStrictEqual(s.bindings.p1.keyboard.digLeft, ['KeyX']);
  assert.deepStrictEqual(s.bindings.p1.keyboard.digRight, ['Period']); // KeyX 被移除，保留另一个默认别名
  assert.deepStrictEqual(d.bindings.p1.keyboard.digRight, ['KeyX', 'Period']); // 原对象不变
  assert.deepStrictEqual(I.findConflict(s, 'p1.keyboard', 'digRight', 'KeyX'), ['digLeft']);
});

test('setBinding 拒绝非法 token 与非法作用域，resetBindings 只重置键位保留设备分配', () => {
  const d = I.defaultSettings();
  assert.strictEqual(I.setBinding(d, 'p1.keyboard', 'up', 'BADTOKEN'), d);
  assert.strictEqual(I.setBinding(d, 'p1.keyboard', 'up', 'A'), d); // 手柄 token 不能绑到键盘
  assert.strictEqual(I.setBinding(d, 'p1.gamepad', 'up', 'ArrowUp'), d);
  assert.strictEqual(I.setBinding(d, 'unknown.keyboard', 'up', 'KeyQ'), d);
  assert.strictEqual(I.setBinding(d, 'p1.keyboard', 'unknown', 'KeyQ'), d);
  const a = Object.assign(I.defaultSettings(), { assignments: { p1: 'pad:0', p2: 'keyboard' } });
  const changed = I.setBinding(a, 'p1.keyboard', 'up', 'KeyQ');
  const reset = I.resetBindings(changed);
  assert.deepStrictEqual(reset.bindings, I.defaultSettings().bindings);
  assert.deepStrictEqual(reset.assignments, { p1: 'pad:0', p2: 'keyboard' });
});

test('tokenLabel / bindingLabel 输出中英友好标识', () => {
  assert.strictEqual(I.keyLabel('KeyZ'), 'Z');
  assert.strictEqual(I.keyLabel('ArrowUp'), '↑');
  assert.strictEqual(I.tokenLabel('A', 'gamepad'), 'A / ×');
  assert.strictEqual(I.tokenLabel('X', 'gamepad'), 'X / □');
  assert.strictEqual(I.tokenLabel('Start', 'gamepad'), 'START / OPTIONS');
  assert.strictEqual(I.bindingLabel(I.defaultSettings(), 'p1.keyboard', 'up'), '↑ / W');
  assert.strictEqual(I.bindingLabel(I.defaultSettings(), 'p1.gamepad', 'digLeft'), 'X / □');
});

test('padTokens：十字键、按钮、轴死区与 LT/RT 轴值', () => {
  assert.strictEqual(I.padTokens(null).size, 0);
  const p1 = pad(0, { buttons: { 2: true }, axes: [0, 0.2] });
  assert.deepStrictEqual([...I.padTokens(p1)], ['X']); // 0.2 < 死区
  const p2 = pad(1, { buttons: { 7: true, 12: true }, axes: [-0.9, 0] });
  const t = I.padTokens(p2);
  assert.ok(t.has('RT') && t.has('DPAD_UP') && t.has('AXIS_LEFT'));
  const p3 = pad(2, { buttons: { 6: true }, axes: [0, 0.41] }); // LT value=1, axis 0.41 > 0.4
  const t3 = I.padTokens(p3);
  assert.ok(t3.has('LT') && t3.has('AXIS_DOWN'));
});

test('padPlayerActions / padUIActions / keyPlayerActions / keyUIActions 解析正确', () => {
  const d = I.defaultSettings();
  assert.deepStrictEqual([...I.padPlayerActions(d, 'p1', I.padTokens(pad(0, { buttons: { 2: true } })))], ['digLeft']);
  assert.deepStrictEqual([...I.padUIActions(d, I.padTokens(pad(0, { buttons: { 9: true } })))], ['pause']);
  assert.deepStrictEqual(I.keyPlayerActions(d, 'p1', 'KeyZ'), ['digLeft']);
  assert.deepStrictEqual(I.keyPlayerActions(d, 'p2', 'Space'), ['sprint']);
  assert.deepStrictEqual(I.keyUIActions(d, 'Escape'), ['pause', 'back']);
});

test('dirFromStack：优先最近十字键，否则按摇杆主轴', () => {
  const map = I.defaultSettings().bindings.p1.gamepad;
  assert.strictEqual(I.dirFromStack(['AXIS_RIGHT', 'DPAD_UP'], map, [0, 0]), 'up');
  assert.strictEqual(I.dirFromStack(['AXIS_RIGHT', 'AXIS_DOWN'], map, [0.9, -0.3]), 'right');
  assert.strictEqual(I.dirFromStack(['AXIS_UP'], map, [0, -0.8]), 'up');
  assert.strictEqual(I.dirFromStack(['A'], map, [0, 0]), null);
  assert.strictEqual(I.dirFromStack([], map, [0, 0]), null);
});

test('connectedPads / resolveAssignments：双手柄 / 一手柄一键盘 / 断连回退 / auto', () => {
  const getPads = () => [pad(0, { id: 'DualSense A' }), pad(1, { id: 'DualSense B' }), null];
  const pads = I.connectedPads(getPads);
  assert.strictEqual(pads.length, 2);
  assert.strictEqual(pads[0].index, 0);
  const both = Object.assign(I.defaultSettings(), { assignments: { p1: 'pad:0', p2: 'pad:1' } });
  assert.deepStrictEqual(I.resolveAssignments(both, pads), {
    p1: { device: 'gamepad', padIndex: 0, fallback: false },
    p2: { device: 'gamepad', padIndex: 1, fallback: false },
  });
  const mixed = Object.assign(I.defaultSettings(), { assignments: { p1: 'pad:0', p2: 'keyboard' } });
  assert.strictEqual(I.resolveAssignments(mixed, pads).p2.device, 'keyboard');
  // 手柄断开 → 自动回退键盘
  const onlyOne = I.connectedPads(() => [pad(0, { id: 'DualSense A' }), null]);
  const r = I.resolveAssignments(both, onlyOne);
  assert.deepStrictEqual(r.p2, { device: 'keyboard', padIndex: null, fallback: true });
  assert.strictEqual(r.p1.device, 'gamepad');
  // auto 取第一只手柄，无手柄回退键盘
  const auto = Object.assign(I.defaultSettings(), { assignments: { p1: 'auto', p2: 'keyboard' } });
  assert.strictEqual(I.resolveAssignments(auto, pads).p1.padIndex, 0);
  assert.deepStrictEqual(I.resolveAssignments(auto, []).p1, { device: 'keyboard', padIndex: null, fallback: true });
});

test('v1 旧配置自动迁移为 ○ 确认 / × 取消，保留自定义键位与设备分配', () => {
  const old = I.defaultSettings();
  old.version = 1;
  old.assignments = { p1: 'auto', p2: 'keyboard' };
  old.bindings.ui.gamepad = { pause: ['Start'], confirm: ['A'], back: ['B', 'Back'], retry: ['A'] };
  old.bindings.p1.keyboard.up = ['KeyT'];
  const migrated = I.normalizeSettings(old);
  assert.strictEqual(migrated.version, 2);
  assert.deepStrictEqual(migrated.bindings.ui.gamepad.confirm, ['B']);
  assert.deepStrictEqual(migrated.bindings.ui.gamepad.back, ['A', 'Back']);
  assert.deepStrictEqual(migrated.bindings.ui.gamepad.retry, []);
  assert.deepStrictEqual(migrated.assignments, { p1: 'auto', p2: 'keyboard' });
  assert.deepStrictEqual(migrated.bindings.p1.keyboard.up, ['KeyT']);
  // 已自定义 UI 手柄绑定则不被迁移覆盖
  const custom = I.normalizeSettings(Object.assign({}, old, {
    bindings: Object.assign({}, old.bindings, {
      ui: { keyboard: old.bindings.ui.keyboard, gamepad: { pause: ['Start'], confirm: ['Y'], back: ['X'], retry: [] } }
    })
  }));
  assert.deepStrictEqual(custom.bindings.ui.gamepad.confirm, ['Y']);
});

console.log(`\n${passed} tests passed${process.exitCode ? ' (with failures)' : ''}`);
