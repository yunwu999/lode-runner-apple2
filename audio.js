/*
 * LODE RUNNER · APPLE II — WebAudio 原版音效合成
 *
 * 全部由振荡器 / 噪声实时合成，不依赖外部音频文件。
 * 音色与节奏对照 Apple II 原版音效（下滑长音 fall、落地 down、拾金 getGold、
 * 收齐金块 goldFinish、挖坑 dig、守卫被困 trap、守卫重生 reborn、死亡 dead、
 * 过关 pass、通关 ending）逐条拟合：主频、包络、时长均按原版波形测量。
 */
(function (root) {
  'use strict';

  class Sound {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.muted = false;
      this.noiseBuffer = null;
      this.fallVoice = null;
      this.volume = 0.24;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          try { this.ctx.resume(); } catch (e) { /* ignore */ }
        }
        return;
      }
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : this.volume;
        this.master.connect(this.ctx.destination);

        // 0.5 秒白噪声，用于挖坑 / 落地等颗粒感
        const len = Math.floor(this.ctx.sampleRate * 0.5);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        this.noiseBuffer = buf;
      } catch (e) {
        this.ctx = null;
      }
    }

    setMuted(muted) {
      this.muted = !!muted;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.01);
      }
      if (this.muted) this.stopFall();
    }

    /* ------------------------------------------------------------------ */
    /* 基础发声                                                             */
    /* ------------------------------------------------------------------ */

    _tone(freq, start, dur, type, vol, freq2) {
      if (!this.ctx) return;
      const t0 = this.ctx.currentTime + Math.max(0, start || 0);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(Math.max(20, freq), t0);
      if (freq2 != null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq2), t0 + dur);
      }
      const v = Math.max(0.0002, vol == null ? 0.3 : vol);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(v, t0 + 0.004);
      g.gain.setValueAtTime(v, t0 + Math.max(0.005, dur * 0.72));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }

    _noise(start, dur, vol, cutoff) {
      if (!this.ctx || !this.noiseBuffer) return;
      const t0 = this.ctx.currentTime + Math.max(0, start || 0);
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(Math.max(0.0002, vol == null ? 0.2 : vol), t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      let node = src;
      if (cutoff) {
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = cutoff;
        src.connect(filter);
        node = filter;
      }
      node.connect(g);
      g.connect(this.master);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
    }

    /* ------------------------------------------------------------------ */
    /* 下落长音：从 ~2900Hz 起按 1/(a+bt) 持续下滑，最长 4.4 秒               */
    /* ------------------------------------------------------------------ */

    startFall() {
      if (!this.ctx) return;
      this.stopFall();
      const DUR = 4.4;
      const N = 160;
      const curve = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const t = (i / (N - 1)) * DUR;
        curve[i] = 1 / (0.000345 + 0.000378 * t);
      }
      const t0 = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(curve[0], t0);
      try {
        osc.frequency.setValueCurveAtTime(curve, t0, DUR);
      } catch (e) {
        osc.frequency.exponentialRampToValueAtTime(curve[N - 1], t0 + DUR);
      }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.34, t0 + 0.01);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + DUR + 0.05);
      this.fallVoice = { osc, g };
    }

    stopFall() {
      const v = this.fallVoice;
      this.fallVoice = null;
      if (!v || !this.ctx) return;
      const now = this.ctx.currentTime;
      try {
        v.g.gain.cancelScheduledValues(now);
        v.g.gain.setValueAtTime(v.g.gain.value || 0.0001, now);
        v.g.gain.linearRampToValueAtTime(0.0001, now + 0.04);
        v.osc.stop(now + 0.06);
      } catch (e) { /* 已结束则忽略 */ }
    }

    /* ------------------------------------------------------------------ */
    /* 播放入口                                                             */
    /* ------------------------------------------------------------------ */

    play(name) {
      if (this.muted) return;
      if (!this.ctx) this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        try { this.ctx.resume(); } catch (e) { /* ignore */ }
      }

      switch (name) {
        /* ---- 界面 ---- */
        case 'ui':
          this._tone(880, 0, 0.045, 'square', 0.16);
          break;
        case 'start':
        case 'levelStart':
          [392, 523, 659].forEach((f, i) => this._tone(f, i * 0.07, 0.08, 'square', 0.3));
          break;
        case 'gameOver':
          [392, 330, 262, 196].forEach((f, i) => this._tone(f, 0.05 + i * 0.16, 0.2, 'square', 0.34));
          this._tone(131, 0.72, 0.4, 'square', 0.3, 65);
          break;

        /* ---- 秘籍模式（2.2） ---- */
        case 'cheat':
          // 秘籍开启：五连上行琶音
          [523, 659, 784, 1047, 1319].forEach((f, i) => this._tone(f, i * 0.055, 0.06, 'square', 0.32));
          break;
        case 'cheatOff':
          // 秘籍关闭：三连下行
          [1047, 784, 523].forEach((f, i) => this._tone(f, i * 0.06, 0.07, 'square', 0.26));
          break;
        case 'bounce':
          // 弹开：短促上滑 + 一点噪声
          this._tone(420, 0, 0.09, 'square', 0.4, 1100);
          this._noise(0, 0.05, 0.16, 900);
          break;
        case 'teleport':
          // 瞬移：快速下滑拉链音
          this._tone(1800, 0, 0.14, 'square', 0.3, 220);
          break;
        case 'cheatGold':
          // 吸金：比拾金更长的上行
          [659, 784, 988, 1319].forEach((f, i) => this._tone(f, i * 0.045, 0.05, 'square', 0.34));
          break;

        /* ---- 3.0 双人对战音效 ---- */
        case 'copSwitch':
          // 切换警察：两声短促上滑提示
          this._tone(660, 0, 0.05, 'square', 0.3);
          this._tone(990, 0.06, 0.07, 'square', 0.32);
          break;
        case 'copSprint':
          // 警察冲刺：快速上滑 + 轻微噪声
          this._tone(320, 0, 0.24, 'square', 0.34, 980);
          this._noise(0, 0.16, 0.1, 1400);
          break;
        case 'steal':
          // 抢走宝箱：三连急促下行再回勾
          this._tone(1175, 0, 0.04, 'square', 0.36);
          this._tone(988, 0.045, 0.04, 'square', 0.36);
          this._tone(784, 0.09, 0.06, 'square', 0.38, 1047);
          break;
        case 'copWin':
          // 警察获胜：四连上行小号角
          [392, 523, 659, 784].forEach((f, i) => this._tone(f, i * 0.08, i === 3 ? 0.22 : 0.08, 'square', 0.36));
          break;
        case 'duelWin':
          // 双小偷对局结束：明亮的四连上行
          [523, 659, 784, 1047].forEach((f, i) => this._tone(f, i * 0.085, i === 3 ? 0.24 : 0.085, 'square', 0.34));
          break;

        /* ---- 原版游戏音效 ---- */
        case 'fall':
          this.startFall();
          break;
        case 'fallStop':
          this.stopFall();
          break;
        case 'down':
        case 'land':
          // 落地“砰”：200 → 70Hz 短促下滑 + 低频噪声
          this._tone(200, 0, 0.075, 'square', 0.5, 70);
          this._noise(0, 0.06, 0.22, 500);
          break;
        case 'getGold':
        case 'gold':
          // 拾金：三连下行 787 → 680 → 575Hz
          this._tone(787, 0, 0.036, 'square', 0.42);
          this._tone(680, 0.04, 0.036, 'square', 0.42);
          this._tone(575, 0.08, 0.05, 'square', 0.42);
          break;
        case 'goldFinish':
          // 收齐全部金块：784 → 988 → 1175Hz 三连上行
          this._tone(784, 0, 0.1, 'square', 0.3);
          this._tone(988, 0.11, 0.1, 'square', 0.3);
          this._tone(1175, 0.22, 0.11, 'square', 0.3);
          break;
        case 'dig':
          // 挖坑：~1.5kHz 方波以 20Hz 断续脉冲，后半段降为 ~1.35kHz，夹带低频颗粒噪声
          for (let i = 0; i < 12; i++) {
            const t = i * 0.052;
            this._tone(t < 0.34 ? 1518 : 1354, t, 0.032, 'square', 0.3);
            this._noise(t + 0.03, 0.022, 0.07, 360);
          }
          break;
        case 'trap':
        case 'buried':
          // 守卫被困：~1518Hz 短促单音
          this._tone(1518, 0, 0.07, 'square', 0.38);
          break;
        case 'reborn':
          // 守卫重生：1350 → 1180Hz 短促下滑
          this._tone(1350, 0, 0.13, 'square', 0.34, 1180);
          break;
        case 'dead':
        case 'die':
          // 跑者死亡：0.05s 静默后 205 → 385Hz 上行方波，尾部回落
          this._tone(205, 0.05, 0.4, 'square', 0.42, 385);
          this._tone(385, 0.45, 0.05, 'square', 0.38, 300);
          break;
        case 'pass':
        case 'win':
          // 过关：0.05s 后 15 连上行琶音，每个音 0.06s，强弱交替
          [196, 208, 233, 247, 277, 311, 370, 392, 440, 523, 659, 784, 988, 1568, 3136].forEach((f, i) => {
            this._tone(f, 0.05 + i * 0.06, 0.052, 'square', i % 2 === 0 ? 0.42 : 0.3);
          });
          break;
        case 'ending':
          // 通关旋律：原版 ending 音的主旋律走向
          [
            [466, 0.04, 0.07], [523, 0.1, 0.05], [466, 0.15, 0.06], [440, 0.21, 0.06],
            [523, 0.27, 0.05], [784, 0.31, 0.06], [932, 0.37, 0.07], [1392, 0.43, 0.08],
            [932, 0.51, 0.07], [1392, 0.58, 0.07], [1866, 0.65, 0.1], [1866, 0.76, 0.16],
          ].forEach(([f, t, d], i) => this._tone(f, t, d, 'square', i < 4 ? 0.34 : 0.26));
          break;
        default:
          break;
      }
    }
  }

  root.LodeAudio = { Sound };
})(typeof globalThis !== 'undefined' ? globalThis : this);
