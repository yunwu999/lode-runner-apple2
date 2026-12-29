/* hidpad.js — DualSense WebHID 无驱动适配层（3.1） *
 * 把 Windows 蓝牙 DualSense 的 WebHID 原始报告解析为标准 Gamepad 形状对象，
 * 让 main.js 现有的手柄轮询逻辑无需区分来源即可使用。
 * 标准 Gamepad API 能正常识别手柄时本模块不介入。
 */
(function (root) {
  'use strict';

  var VENDOR_SONY = 0x054c;
  var PRODUCT_DUALSENSE = 0x0ce6;
  var PRODUCT_DUALSENSE_EDGE = 0x0cef;
  var STALE_MS = 800;

  // 标准 Gamepad 按钮索引（与 Gamepad API standard mapping 一致）
  var BTN = {
    CROSS: 0, CIRCLE: 1, SQUARE: 2, TRIANGLE: 3,
    L1: 4, R1: 5, L2: 6, R2: 7,
    CREATE: 8, OPTIONS: 9, L3: 10, R3: 11,
    DPAD_UP: 12, DPAD_DOWN: 13, DPAD_LEFT: 14, DPAD_RIGHT: 15,
    HOME: 16, TOUCHPAD: 17
  };

  function hatToButtons(hat) {
    var out = { up: false, down: false, left: false, right: false };
    // Linux ps_gamepad_hat_mapping: 0=上,1=右上,2=右,3=右下,4=下,5=左下,6=左,7=左上,8=中
    switch (hat) {
      case 0: out.up = true; break;
      case 1: out.up = true; out.right = true; break;
      case 2: out.right = true; break;
      case 3: out.down = true; out.right = true; break;
      case 4: out.down = true; break;
      case 5: out.down = true; out.left = true; break;
      case 6: out.left = true; break;
      case 7: out.up = true; out.left = true; break;
      default: break;
    }
    return out;
  }

  function makePad(id) {
    var buttons = [];
    for (var i = 0; i < 18; i++) buttons.push({ pressed: false, value: 0 });
    return { id: id, index: 0, connected: true, axes: [0, 0, 0, 0], buttons: buttons };
  }

  function setBtn(pad, idx, on) {
    pad.buttons[idx] = { pressed: !!on, value: on ? 1 : 0 };
  }

  function axisFromByte(v) {
    // DualSense 摇杆中心 128，范围 0..255 → -1..1
    return Math.max(-1, Math.min(1, ((v == null ? 128 : v) - 128) / 128));
  }

  /**
   * 解析 DualSense HID 输入报告，返回标准 Gamepad 形状对象。
   * - Windows BTHENUM 蓝牙 reportId=0x01, len=77（紧凑布局）：
   *     b[0]=LX, b[1]=LY, b[2]=RX, b[3]=RY,
   *     b[4]=低4位十字键 hat + 高4位 □×○△,
   *     b[5]=L1/R1/L2/R2/Create/Options/L3/R3
   * - Linux/通用 reportId=0x31, len=78（完整布局，data[2] 起为 struct dualsense_input_report）：
   *     d[0]=LX, d[1]=LY, d[2]=RX, d[3]=RY, d[4]=L2, d[5]=R2, d[6]=seq,
   *     d[7]=buttons[0] (hat + □×○△), d[8]=buttons[1], d[9]=buttons[2]
   * - USB reportId=0x01, len=64（data[0] 起为 struct dualsense_input_report）
   */
  function decodeDualSense(bytes, reportId) {
    var b = bytes || [];
    var pad = makePad('DualSense WebHID (054C/0CE6)');
    var lx, ly, rx, ry, b0, b1, b2;

    if (reportId === 0x31 && b.length >= 12) {
      lx = b[2]; ly = b[3]; rx = b[4]; ry = b[5];
      b0 = b[10]; b1 = b[11]; b2 = b[12] || 0;
    } else if (b.length >= 64 && (b[0] === 0x01 || b[0] === 0x31)) {
      // 部分平台把 reportId 包含在 data[0]
      lx = b[1]; ly = b[2]; rx = b[3]; ry = b[4];
      b0 = b[9]; b1 = b[10]; b2 = b[11] || 0;
    } else if (b.length >= 8) {
      // Windows BTHENUM 紧凑蓝牙报告
      lx = b[0]; ly = b[1]; rx = b[2]; ry = b[3];
      b0 = b[4]; b1 = b[5]; b2 = 0;
    } else {
      return null;
    }

    pad.axes = [axisFromByte(lx), axisFromByte(ly), axisFromByte(rx), axisFromByte(ry)];

    // buttons[0]: 低4位 hat，高4位面键
    var hat = b0 & 0x0f;
    var h = hatToButtons(hat);
    setBtn(pad, BTN.SQUARE, !!(b0 & 0x10));
    setBtn(pad, BTN.CROSS, !!(b0 & 0x20));
    setBtn(pad, BTN.CIRCLE, !!(b0 & 0x40));
    setBtn(pad, BTN.TRIANGLE, !!(b0 & 0x80));

    // buttons[1]: L1/R1/L2/R2/Create/Options/L3/R3
    setBtn(pad, BTN.L1, !!(b1 & 0x01));
    setBtn(pad, BTN.R1, !!(b1 & 0x02));
    setBtn(pad, BTN.L2, !!(b1 & 0x04));
    setBtn(pad, BTN.R2, !!(b1 & 0x08));
    setBtn(pad, BTN.CREATE, !!(b1 & 0x10));
    setBtn(pad, BTN.OPTIONS, !!(b1 & 0x20));
    setBtn(pad, BTN.L3, !!(b1 & 0x40));
    setBtn(pad, BTN.R3, !!(b1 & 0x80));

    setBtn(pad, BTN.DPAD_UP, h.up);
    setBtn(pad, BTN.DPAD_DOWN, h.down);
    setBtn(pad, BTN.DPAD_LEFT, h.left);
    setBtn(pad, BTN.DPAD_RIGHT, h.right);

    if (b2) {
      setBtn(pad, BTN.HOME, !!(b2 & 0x01));
      setBtn(pad, BTN.TOUCHPAD, !!(b2 & 0x02));
    }
    return pad;
  }

  var state = {
    device: null,
    pad: null,
    lastAt: 0,
    status: 'idle',
    message: '',
    listeners: []
  };

  function emit() {
    for (var i = 0; i < state.listeners.length; i++) {
      try { state.listeners[i](state.status, state.message); } catch (_) {}
    }
  }

  function isSupported() {
    return typeof navigator !== 'undefined' && !!(navigator.hid);
  }

  function attachDevice(dev) {
    state.device = dev;
    dev.addEventListener('inputreport', function (e) {
      var bytes = Array.from(new Uint8Array(e.data.buffer));
      var pad = decodeDualSense(bytes, e.reportId);
      if (!pad) return;
      pad.id = (dev.productName || 'DualSense') + ' (WebHID)';
      state.pad = pad;
      state.lastAt = Date.now();
      if (state.status !== 'connected') {
        state.status = 'connected';
        state.message = pad.id;
        emit();
      }
    });
    dev.addEventListener('disconnect', function () {
      state.device = null;
      state.pad = null;
      state.status = 'idle';
      state.message = '手柄已断开';
      emit();
    });
    state.status = 'connected';
    state.message = (dev.productName || 'DualSense') + ' (WebHID)';
    emit();
  }

  async function connect() {
    if (!isSupported()) {
      state.status = 'unsupported';
      state.message = '当前浏览器不支持 WebHID（请用 Chrome/Edge）';
      emit();
      return false;
    }
    try {
      var devs = await navigator.hid.requestDevice({
        filters: [{ vendorId: VENDOR_SONY }]
      });
      if (!devs || !devs.length) {
        state.message = '未选择设备';
        emit();
        return false;
      }
      var dev = devs.find(function (d) {
        return d.productId === PRODUCT_DUALSENSE || d.productId === PRODUCT_DUALSENSE_EDGE;
      }) || devs[0];
      if (!dev.opened) await dev.open();
      attachDevice(dev);
      return true;
    } catch (err) {
      state.status = 'error';
      state.message = err && err.message ? err.message : String(err);
      emit();
      return false;
    }
  }

  async function autoConnect() {
    if (!isSupported() || state.device) return false;
    try {
      var devs = await navigator.hid.getDevices();
      var dev = devs.find(function (d) {
        return d.vendorId === VENDOR_SONY &&
          (d.productId === PRODUCT_DUALSENSE || d.productId === PRODUCT_DUALSENSE_EDGE);
      });
      if (!dev) return false;
      if (!dev.opened) await dev.open();
      attachDevice(dev);
      return true;
    } catch (_) {
      return false;
    }
  }

  function getPads() {
    if (!state.device || !state.pad) return [];
    if (Date.now() - state.lastAt > STALE_MS) return [];
    return [state.pad];
  }

  function getStatus() {
    return { status: state.status, message: state.message, connected: !!state.device };
  }

  var api = {
    isSupported: isSupported,
    connect: connect,
    autoConnect: autoConnect,
    getPads: getPads,
    getStatus: getStatus,
    onStatus: function (fn) { state.listeners.push(fn); },
    decodeDualSense: decodeDualSense,
    BTN: BTN
  };

  root.LodeHidPad = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
