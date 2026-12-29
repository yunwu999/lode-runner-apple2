/* tests/hidpad.test.js — DualSense WebHID 原始报告解析单测 */
const assert = require('node:assert/strict');
const H = require('../hidpad.js');

function compact(lx, ly, rx, ry, b0, b1) {
  const b = new Array(77).fill(0);
  b[0] = lx; b[1] = ly; b[2] = rx; b[3] = ry; b[4] = b0; b[5] = b1;
  return b;
}
function pressed(pad, idx) { return pad.buttons[idx].pressed; }

// 1. 空闲紧凑报告：摇杆居中、无按键、hat=8
{
  const p = H.decodeDualSense(compact(128, 128, 128, 128, 0x08, 0x00), 0x01);
  assert.ok(p);
  assert.deepEqual(p.axes, [0, 0, 0, 0]);
  assert.equal(p.buttons.length, 18);
  assert.ok(p.buttons.every((b) => !b.pressed));
}

// 2. 左摇杆与右摇杆模拟轴
{
  const p = H.decodeDualSense(compact(255, 0, 64, 192, 0x08, 0x00), 0x01);
  assert.deepEqual(p.axes, [127 / 128, -1, -64 / 128, 64 / 128]);
}

// 3. 面键：□ × ○ △ 分别对应标准按钮 2/0/1/3
{
  assert.equal(pressed(H.decodeDualSense(compact(128, 128, 128, 128, 0x18, 0), 1), H.BTN.SQUARE), true);
  assert.equal(pressed(H.decodeDualSense(compact(128, 128, 128, 128, 0x28, 0), 1), H.BTN.CROSS), true);
  assert.equal(pressed(H.decodeDualSense(compact(128, 128, 128, 128, 0x48, 0), 1), H.BTN.CIRCLE), true);
  assert.equal(pressed(H.decodeDualSense(compact(128, 128, 128, 128, 0x88, 0), 1), H.BTN.TRIANGLE), true);
}

// 4. 十字键 hat 0..8 映射
{
  const dirs = [
    [0, 'up'], [1, 'up,right'], [2, 'right'], [3, 'down,right'],
    [4, 'down'], [5, 'down,left'], [6, 'left'], [7, 'up,left'], [8, '']
  ];
  for (const [hat, want] of dirs) {
    const p = H.decodeDualSense(compact(128, 128, 128, 128, hat, 0), 1);
    const got = ['up', 'down', 'left', 'right'].filter((d) => pressed(p, H.BTN['DPAD_' + d.toUpperCase()])).join(',');
    assert.equal(got, want, `hat=${hat}`);
  }
}

// 5. 肩键 / 扳机 / Create / Options / L3 / R3
{
  const p = H.decodeDualSense(compact(128, 128, 128, 128, 0x08, 0xff), 1);
  for (const k of ['L1', 'R1', 'L2', 'R2', 'CREATE', 'OPTIONS', 'L3', 'R3']) {
    assert.equal(pressed(p, H.BTN[k]), true, k);
  }
}

// 6. Linux/通用 reportId=0x31 完整布局
{
  const b = new Array(78).fill(0);
  b[2] = 128; b[3] = 128; b[4] = 128; b[5] = 128;
  b[10] = 0x22; // hat=2(right) + CROSS(0x20)
  b[11] = 0x20; // Options
  b[12] = 0x01; // PS
  const p = H.decodeDualSense(b, 0x31);
  assert.equal(pressed(p, H.BTN.CROSS), true);
  assert.equal(pressed(p, H.BTN.DPAD_RIGHT), true);
  assert.equal(pressed(p, H.BTN.OPTIONS), true);
  assert.equal(pressed(p, H.BTN.HOME), true);
  assert.equal(pressed(p, H.BTN.DPAD_UP), false);
}

// 7. 非法/过短报告返回 null
{
  assert.equal(H.decodeDualSense([], 1), null);
  assert.equal(H.decodeDualSense([1, 2, 3], 1), null);
}

console.log('hidpad.test.js: 7 groups passed');
