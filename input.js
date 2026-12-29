/*
 * LODE RUNNER · APPLE II TRIBUTE — 输入绑定与手柄轮询（纯逻辑，可在 Node 中测试）
 *
 * 设备分配：1P / 2P 各自独立选择键盘或某一只已连接手柄；
 * 键位绑定：玩家动作（方向 / 挖左 / 挖右 / 切换警察 / 冲刺 / 原地重生）与通用 UI 动作
 *          （暂停 / 确认 / 返回 / 重开）均可在设置页自定义，默认与 3.0 键盘键位逐项一致。
 * 手柄只依赖浏览器原生 Gamepad API（standard mapping），不需要任何驱动。
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LodeInput = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STORAGE_KEY = 'lode_runner_input_v1';
  const VERSION = 2;
  const DEADZONE = 0.4;

  const DIRECTIONS = ['up', 'down', 'left', 'right'];
  const PLAYER_ACTIONS = ['up', 'down', 'left', 'right', 'digLeft', 'digRight', 'switchCop', 'sprint', 'suicide'];
  const UI_ACTIONS = ['pause', 'confirm', 'back', 'retry'];

  const ACTION_LABELS = {
    up: { zh: '向上 / 爬梯', en: 'UP / LADDER' },
    down: { zh: '向下 / 爬梯', en: 'DOWN / LADDER' },
    left: { zh: '向左', en: 'LEFT' },
    right: { zh: '向右', en: 'RIGHT' },
    digLeft: { zh: '向左挖坑', en: 'DIG LEFT' },
    digRight: { zh: '向右挖坑', en: 'DIG RIGHT' },
    switchCop: { zh: '切换警察（P2）', en: 'SWITCH COP (P2)' },
    sprint: { zh: '冲刺（P2）', en: 'SPRINT (P2)' },
    suicide: { zh: '原地重生', en: 'RESPAWN IN PLACE' },
    pause: { zh: '暂停 / 继续', en: 'PAUSE / RESUME' },
    confirm: { zh: '确认 / 跳过', en: 'CONFIRM / SKIP' },
    back: { zh: '返回 / 取消', en: 'BACK / CANCEL' },
    retry: { zh: '重开本关', en: 'RESTART LEVEL' },
  };

  // Gamepad API standard mapping 按钮名（Xbox / PS5 DualSense / Switch Pro 物理位置对应）
  const PAD_BUTTONS = [
    ['A', 'A / ×'],
    ['B', 'B / ○'],
    ['X', 'X / □'],
    ['Y', 'Y / △'],
    ['LB', 'LB / L1'],
    ['RB', 'RB / R1'],
    ['LT', 'LT / L2'],
    ['RT', 'RT / R2'],
    ['Back', 'BACK / SHARE'],
    ['Start', 'START / OPTIONS'],
    ['LS', 'L3'],
    ['RS', 'R3'],
    ['DPAD_UP', '十字键 ↑'],
    ['DPAD_DOWN', '十字键 ↓'],
    ['DPAD_LEFT', '十字键 ←'],
    ['DPAD_RIGHT', '十字键 →'],
    ['Home', 'HOME / PS'],
  ];
  const PAD_TOKENS = new Set([
    'DPAD_UP', 'DPAD_DOWN', 'DPAD_LEFT', 'DPAD_RIGHT',
    'AXIS_UP', 'AXIS_DOWN', 'AXIS_LEFT', 'AXIS_RIGHT',
    ...PAD_BUTTONS.map((x) => x[0]),
  ]);
  const MODIFIER_KEYS = new Set(['ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight',
    'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight', 'CapsLock', 'NumLock', 'ScrollLock']);

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function defaultPlayerBindings(player) {
    if (player === 'p1') {
      return {
        keyboard: {
          up: ['ArrowUp', 'KeyW'],
          down: ['ArrowDown', 'KeyS'],
          left: ['ArrowLeft', 'KeyA'],
          right: ['ArrowRight', 'KeyD'],
          digLeft: ['KeyZ', 'Comma'],
          digRight: ['KeyX', 'Period'],
          switchCop: [],
          sprint: [],
          suicide: ['KeyB'],
        },
        gamepad: {
          up: ['DPAD_UP', 'AXIS_UP'],
          down: ['DPAD_DOWN', 'AXIS_DOWN'],
          left: ['DPAD_LEFT', 'AXIS_LEFT'],
          right: ['DPAD_RIGHT', 'AXIS_RIGHT'],
          digLeft: ['X'],
          digRight: ['B'],
          switchCop: ['Y', 'LB'],
          sprint: ['RB', 'RT'],
          suicide: ['Back', 'LT'],
        },
      };
    }
    return {
      keyboard: {
        up: ['KeyI'],
        down: ['KeyK'],
        left: ['KeyJ'],
        right: ['KeyL'],
        digLeft: ['KeyU'],
        digRight: ['KeyO'],
        switchCop: ['KeyH'],
        sprint: ['Space'],
        suicide: ['KeyN'],
      },
      gamepad: {
        up: ['DPAD_UP', 'AXIS_UP'],
        down: ['DPAD_DOWN', 'AXIS_DOWN'],
        left: ['DPAD_LEFT', 'AXIS_LEFT'],
        right: ['DPAD_RIGHT', 'AXIS_RIGHT'],
        digLeft: ['X'],
        digRight: ['B'],
        switchCop: ['Y', 'LB'],
        sprint: ['RB', 'RT'],
        suicide: ['Back', 'LT'],
      },
    };
  }

  function defaultUIBindings() {
    return {
      keyboard: {
        pause: ['KeyP', 'Escape'],
        confirm: ['Enter', 'Space'],
        back: ['Escape', 'KeyC', 'KeyP'],
        retry: ['KeyR'],
      },
      gamepad: {
        // PS5 / 通用手柄菜单语义：○(B) 确认，×(A) 取消/返回，Start 暂停/继续
        pause: ['Start'],
        confirm: ['B'],
        back: ['A', 'Back'],
        retry: [],
      },
    };
  }

  function defaultSettings() {
    return {
      version: VERSION,
      assignments: { p1: 'keyboard', p2: 'keyboard' },
      bindings: {
        p1: defaultPlayerBindings('p1'),
        p2: defaultPlayerBindings('p2'),
        ui: defaultUIBindings(),
      },
    };
  }

  const KEY_CODE_RE = /^(Key[A-Z]|Digit[0-9]|Arrow(Up|Down|Left|Right)|Numpad[0-9]|Numpad(Add|Subtract|Multiply|Divide|Decimal|Enter)|Space|Enter|Escape|Tab|Backspace|Comma|Period|Slash|Semicolon|Quote|Backquote|BracketLeft|BracketRight|Minus|Equal|ShiftLeft|ShiftRight|ControlLeft|ControlRight|AltLeft|AltRight|MetaLeft|MetaRight|CapsLock|PageUp|PageDown|Home|End|Insert|Delete|Pause|F[1-12])$/;

  function isKeyCode(code) {
    return typeof code === 'string' && KEY_CODE_RE.test(code);
  }

  function isPadToken(token) {
    return typeof token === 'string' && PAD_TOKENS.has(token);
  }

  function isValidAssignment(value, player) {
    if (value === 'keyboard') return true;
    if (value === 'auto' && player === 'p1') return true;
    return typeof value === 'string' && /^pad:[0-3]$/.test(value);
  }

  /** 校验并归一化任意外部配置；任何非法字段回退默认，绝不产生半损坏配置。 */
  function normalizeSettings(raw) {
    const out = defaultSettings();
    if (!raw || typeof raw !== 'object') return out;
    if (raw.assignments && typeof raw.assignments === 'object') {
      for (const p of ['p1', 'p2']) {
        if (isValidAssignment(raw.assignments[p], p)) out.assignments[p] = raw.assignments[p];
      }
    }
    const b = raw.bindings;
    if (b && typeof b === 'object') {
      const scopes = [
        ['p1', 'keyboard', PLAYER_ACTIONS],
        ['p1', 'gamepad', PLAYER_ACTIONS],
        ['p2', 'keyboard', PLAYER_ACTIONS],
        ['p2', 'gamepad', PLAYER_ACTIONS],
        ['ui', 'keyboard', UI_ACTIONS],
        ['ui', 'gamepad', UI_ACTIONS],
      ];
      for (const [owner, device, actions] of scopes) {
        const src = b[owner] && b[owner][device];
        if (!src || typeof src !== 'object') continue;
        for (const action of actions) {
          const val = src[action];
          if (!Array.isArray(val)) continue;
          const valid = val.filter((t) => device === 'keyboard' ? isKeyCode(t) : isPadToken(t));
          // 同一作用域内去重，避免重复绑定
          out.bindings[owner][device][action] = [...new Set(valid)];
        }
      }
      // 3.1 v1 → v2：把旧版 UI 手柄默认（A 确认 / B 返回）迁移为 PS 习惯（○ 确认 / × 取消）；
      // 若用户已自定义过 UI 手柄键位则不覆盖。
      const oldUi = b.ui && b.ui.gamepad;
      const wasDefaultV1 = Number(raw.version || 0) < 2 && oldUi &&
        Array.isArray(oldUi.confirm) && oldUi.confirm.join(',') === 'A' &&
        Array.isArray(oldUi.back) && oldUi.back.join(',') === 'B,Back';
      if (wasDefaultV1) out.bindings.ui.gamepad = defaultUIBindings().gamepad;
    }
    return out;
  }

  function loadSettings(storage) {
    try {
      return normalizeSettings(JSON.parse((storage || localStorage).getItem(STORAGE_KEY) || 'null'));
    } catch (e) {
      return defaultSettings();
    }
  }

  function saveSettings(storage, settings) {
    try {
      (storage || localStorage).setItem(STORAGE_KEY, JSON.stringify(normalizeSettings(settings)));
      return true;
    } catch (e) {
      return false;
    }
  }

  /** 作用域：'p1.keyboard' | 'p1.gamepad' | 'p2.keyboard' | 'p2.gamepad' | 'ui.keyboard' | 'ui.gamepad' */
  function scopeMap(settings, scope) {
    const parts = String(scope || '').split('.');
    if (parts.length !== 2) return null;
    const [owner, device] = parts;
    if (!settings.bindings[owner] || !settings.bindings[owner][device]) return null;
    return settings.bindings[owner][device];
  }

  function actionsOfScope(scope) {
    return scope.startsWith('ui.') ? UI_ACTIONS : PLAYER_ACTIONS;
  }

  /** 返回同一作用域内已占用 token 的其他动作名（不含 action 自身） */
  function findConflict(settings, scope, action, token) {
    const map = scopeMap(settings, scope);
    if (!map) return [];
    return actionsOfScope(scope).filter((a) => a !== action && Array.isArray(map[a]) && map[a].includes(token));
  }

  /** 把 token 绑定到 scope.action，并自动从同作用域其他动作中移除，返回新的配置对象 */
  function setBinding(settings, scope, action, token) {
    const map = scopeMap(settings, scope);
    if (!map || !actionsOfScope(scope).includes(action)) return settings;
    const valid = scope.endsWith('.keyboard') ? isKeyCode(token) : isPadToken(token);
    if (!valid) return settings;
    const next = clone(settings);
    const target = scopeMap(next, scope);
    for (const a of actionsOfScope(scope)) {
      target[a] = (target[a] || []).filter((t) => t !== token);
    }
    target[action] = [token];
    return next;
  }

  function resetBindings(settings) {
    const next = clone(settings);
    next.bindings = {
      p1: defaultPlayerBindings('p1'),
      p2: defaultPlayerBindings('p2'),
      ui: defaultUIBindings(),
    };
    return next;
  }

  function tokenLabel(token, device) {
    if (device === 'keyboard') return keyLabel(token);
    if (token === 'DPAD_UP') return '十字键 ↑';
    if (token === 'DPAD_DOWN') return '十字键 ↓';
    if (token === 'DPAD_LEFT') return '十字键 ←';
    if (token === 'DPAD_RIGHT') return '十字键 →';
    if (token === 'AXIS_UP') return '摇杆 ↑';
    if (token === 'AXIS_DOWN') return '摇杆 ↓';
    if (token === 'AXIS_LEFT') return '摇杆 ←';
    if (token === 'AXIS_RIGHT') return '摇杆 →';
    const item = PAD_BUTTONS.find((x) => x[0] === token);
    return item ? item[1] : String(token || '—');
  }

  function keyLabel(code) {
    if (!code) return '—';
    if (/^Key[A-Z]$/.test(code)) return code.slice(3);
    if (/^Digit[0-9]$/.test(code)) return code.slice(5);
    const names = {
      ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
      Space: 'SPACE', Enter: 'ENTER', Escape: 'ESC', Comma: ',', Period: '.',
      ShiftLeft: 'L-SHIFT', ShiftRight: 'R-SHIFT', Backspace: 'BACK', Tab: 'TAB',
      BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Slash: '/',
      Semicolon: ';', Quote: "'", Backquote: '`',
    };
    return names[code] || code;
  }

  function bindingLabel(settings, scope, action) {
    const map = scopeMap(settings, scope);
    const list = (map && map[action]) || [];
    const device = scope.endsWith('.keyboard') ? 'keyboard' : 'gamepad';
    if (!list.length) return '—';
    return list.map((t) => tokenLabel(t, device)).join(' / ');
  }

  /* ------------------------------------------------------------------ */
  /* 手柄读取（Gamepad API standard mapping）                              */
  /* ------------------------------------------------------------------ */

  function connectedPads(getPads) {
    let list = [];
    try {
      list = Array.from(getPads ? getPads() : (typeof navigator !== 'undefined' && navigator.getGamepads
        ? navigator.getGamepads() : []));
    } catch (e) { list = []; }
    return list.filter((p) => p && p.connected).map((p) => ({
      index: Number(p.index) || 0,
      id: String(p.id || 'Gamepad'),
      mapping: String(p.mapping || ''),
    }));
  }

  function padTokens(pad, deadzone) {
    const dz = typeof deadzone === 'number' ? deadzone : DEADZONE;
    const out = new Set();
    if (!pad) return out;
    const bs = pad.buttons || [];
    const axes = pad.axes || [];
    const pressed = (i) => {
      const b = bs[i];
      return !!(b && (b.pressed || (typeof b.value === 'number' && b.value > 0.5)));
    };
    const btnTokens = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start', 'LS', 'RS'];
    for (let i = 0; i < btnTokens.length; i++) if (pressed(i)) out.add(btnTokens[i]);
    if (pressed(16)) out.add('Home');
    if (pressed(12)) out.add('DPAD_UP');
    if (pressed(13)) out.add('DPAD_DOWN');
    if (pressed(14)) out.add('DPAD_LEFT');
    if (pressed(15)) out.add('DPAD_RIGHT');
    const ax = Number(axes[0]) || 0;
    const ay = Number(axes[1]) || 0;
    if (ax < -dz) out.add('AXIS_LEFT');
    if (ax > dz) out.add('AXIS_RIGHT');
    if (ay < -dz) out.add('AXIS_UP');
    if (ay > dz) out.add('AXIS_DOWN');
    return out;
  }

  /** 把已按下的 token 集合映射为动作集合（按键按住时方向有效，其余动作由调用方取上升沿） */
  function actionsForTokens(map, tokens) {
    const out = new Set();
    if (!map || !tokens) return out;
    for (const action of Object.keys(map)) {
      const list = map[action];
      if (!Array.isArray(list)) continue;
      for (const t of list) if (tokens.has(t)) { out.add(action); break; }
    }
    return out;
  }

  function padPlayerActions(settings, player, tokens) {
    return actionsForTokens(settings.bindings[player].gamepad, tokens);
  }

  function padUIActions(settings, tokens) {
    return actionsForTokens(settings.bindings.ui.gamepad, tokens);
  }

  function keyPlayerActions(settings, player, code) {
    const out = [];
    const map = settings.bindings[player].keyboard;
    for (const action of PLAYER_ACTIONS) {
      if (Array.isArray(map[action]) && map[action].includes(code)) out.push(action);
    }
    return out;
  }

  function keyUIActions(settings, code) {
    const out = [];
    const map = settings.bindings.ui.keyboard;
    for (const action of UI_ACTIONS) {
      if (Array.isArray(map[action]) && map[action].includes(code)) out.push(action);
    }
    return out;
  }

  /** 从当前按住的方向 token 栈取一个方向：优先最近按下的十字键，否则取绝对值较大的摇杆主轴 */
  function dirFromStack(stack, actionMap, axes) {
    if (!stack || !stack.length || !actionMap) return null;
    const tokenToDir = Object.create(null);
    for (const dir of DIRECTIONS) {
      for (const t of (actionMap[dir] || [])) tokenToDir[t] = dir;
    }
    const dpad = [...stack].reverse().find((t) => t.startsWith('DPAD_') && tokenToDir[t]);
    if (dpad) return tokenToDir[dpad];
    const ax = axes ? Number(axes[0]) || 0 : 0;
    const ay = axes ? Number(axes[1]) || 0 : 0;
    const dz = DEADZONE;
    let axisDir = null;
    if (Math.abs(ax) >= dz || Math.abs(ay) >= dz) {
      axisDir = Math.abs(ax) >= Math.abs(ay)
        ? (ax < 0 ? 'AXIS_LEFT' : 'AXIS_RIGHT')
        : (ay < 0 ? 'AXIS_UP' : 'AXIS_DOWN');
    }
    const token = axisDir && stack.includes(axisDir) && tokenToDir[axisDir]
      ? axisDir
      : [...stack].reverse().find((t) => t.startsWith('AXIS_') && tokenToDir[t]);
    return token ? tokenToDir[token] : null;
  }

  /** 设备分配解析：未连接的手柄自动回退键盘，P1 的 'auto' 取第一只已连接手柄 */
  function resolveAssignments(settings, pads) {
    const list = Array.isArray(pads) ? pads : connectedPads();
    const byIndex = new Map(list.map((p) => [Number(p.index), p]));
    const resolve = (value, player) => {
      if (value === 'auto' && player === 'p1') {
        return list.length ? { device: 'gamepad', padIndex: list[0].index, fallback: false } : { device: 'keyboard', padIndex: null, fallback: true };
      }
      if (typeof value === 'string' && /^pad:(\d+)$/.test(value)) {
        const idx = Number(value.slice(4));
        return byIndex.has(idx)
          ? { device: 'gamepad', padIndex: idx, fallback: false }
          : { device: 'keyboard', padIndex: null, fallback: true };
      }
      return { device: 'keyboard', padIndex: null, fallback: false };
    };
    return {
      p1: resolve(settings.assignments.p1, 'p1'),
      p2: resolve(settings.assignments.p2, 'p2'),
    };
  }

  return {
    STORAGE_KEY, VERSION, DEADZONE,
    DIRECTIONS, PLAYER_ACTIONS, UI_ACTIONS, ACTION_LABELS, PAD_BUTTONS, PAD_TOKENS, MODIFIER_KEYS,
    clone, defaultSettings, defaultPlayerBindings, defaultUIBindings,
    isKeyCode, isPadToken, isValidAssignment,
    normalizeSettings, loadSettings, saveSettings,
    scopeMap, actionsOfScope, findConflict, setBinding, resetBindings,
    tokenLabel, keyLabel, bindingLabel,
    connectedPads, padTokens, actionsForTokens,
    padPlayerActions, padUIActions, keyPlayerActions, keyUIActions,
    dirFromStack, resolveAssignments,
  };
});
