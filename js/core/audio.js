/* ==========================================================================
   Audio (Web Audio API), Haptics, Screen Wake Lock & Victory Confetti
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  const { KEYS, lsGet, lsSet } = M.storage;

  const haptics = {
    enabled: lsGet(KEYS.haptics, 'true') !== 'false',
    vibrate(pattern) {
      if (!this.enabled) return;
      try {
        if (navigator.vibrate) navigator.vibrate(pattern);
      } catch {}
    },
    tap() { this.vibrate(10); },
    light() { this.tap(); },
    select() { this.vibrate(14); },
    unlock() { this.vibrate([18, 28, 36]); },
    success() { this.vibrate([25, 40, 55]); },
    error() { this.vibrate([65, 38, 65]); },
    timerEnd() { this.vibrate([90, 50, 90, 50, 120]); },
    isEnabled() { return Boolean(this.enabled); },
    toggle() {
      this.enabled = !this.enabled;
      lsSet(KEYS.haptics, String(this.enabled));
      if (this.enabled) this.tap();
    },
  };

  const sound = {
    ctx: null,
    muted: lsGet(KEYS.muted, 'false') === 'true',
    ambientWanted: false,
    ambientNodes: null,
    visAttached: false,

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.visAttached) {
        this.visAttached = true;
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'hidden') {
            if (this.ctx && this.ctx.state === 'running' && this.ambientWanted) {
              this.ctx.suspend().catch(() => {});
            }
          } else if (document.visibilityState === 'visible') {
            if (this.ambientWanted && !this.muted) {
              if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
              } else if (!this.ambientNodes) {
                this.startAmbient();
              }
            }
          }
        });
      }
    },

    isAmbientActive() {
      return this.ambientWanted && !this.muted;
    },

    isMusicEnabled() {
      return this.isAmbientActive();
    },

    isSfxEnabled() {
      return !this.muted;
    },

    toggleMute() {
      this.muted = !this.muted;
      lsSet(KEYS.muted, String(this.muted));
      if (this.muted && this.ambientWanted) this.stopAmbientNodes();
      else if (!this.muted && this.ambientWanted) this.startAmbient();
    },

    toggleSfx() {
      this.toggleMute();
      if (!this.muted) this.playClick();
    },

    toggleAmbient() {
      this.ambientWanted = !this.ambientWanted;
      if (this.ambientWanted && !this.muted) this.startAmbient();
      else this.stopAmbientNodes();
    },

    toggleMusic() {
      if (this.muted && !this.ambientWanted) {
        this.muted = false;
        lsSet(KEYS.muted, 'false');
      }
      this.toggleAmbient();
    },

    startAmbient() {
      try {
        this.init();
        if (!this.ctx) return;
        this.stopAmbientNodes();
        const now = this.ctx.currentTime;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.055, now + 0.9);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(340, now);
        filter.Q.setValueAtTime(1.4, now);

        const lfo = this.ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(0.11, now);
        const lfoGain = this.ctx.createGain();
        lfoGain.gain.setValueAtTime(120, now);
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        const freqs = [
          { type: 'triangle', f: 146.83 },
          { type: 'sine', f: 220.0 },
          { type: 'sine', f: 174.61 },
        ];
        const oscs = freqs.map((item) => {
          const o = this.ctx.createOscillator();
          o.type = item.type;
          o.frequency.setValueAtTime(item.f, now);
          o.connect(filter);
          o.start();
          return o;
        });

        filter.connect(gain);
        gain.connect(this.ctx.destination);
        lfo.start();
        this.ambientNodes = { gain, filter, lfo, lfoGain, oscs };
      } catch {}
    },

    stopAmbientNodes() {
      if (!this.ambientNodes) return;
      try {
        this.ambientNodes.oscs.forEach((o) => { o.stop(); o.disconnect(); });
        this.ambientNodes.lfo.stop();
        this.ambientNodes.lfo.disconnect();
        this.ambientNodes.lfoGain.disconnect();
        this.ambientNodes.filter.disconnect();
        this.ambientNodes.gain.disconnect();
      } catch {}
      this.ambientNodes = null;
    },

    playClick(skipHaptic) {
      if (!skipHaptic) haptics.tap();
      if (this.muted) return;
      try {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.08);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(now + 0.08);
      } catch {}
    },

    playSelect() {
      haptics.select();
      if (this.muted) return;
      try {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.055);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(now + 0.055);
      } catch {}
    },

    playFlip() {
      haptics.tap();
      if (this.muted) return;
      try {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.09);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(now + 0.09);
      } catch {}
    },

    playUnlock() {
      haptics.unlock();
      if (this.muted) return;
      try {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [330, 495].forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          const t0 = now + i * 0.065;
          osc.frequency.setValueAtTime(freq, t0);
          gain.gain.setValueAtTime(0.001, t0);
          gain.gain.linearRampToValueAtTime(0.14, t0 + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.14);
        });
      } catch {}
    },

    playWarn() {
      haptics.error();
      if (this.muted) return;
      try {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.linearRampToValueAtTime(115, now + 0.14);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(now + 0.14);
      } catch {}
    },

    playSeal() {
      haptics.success();
      if (this.muted) return;
      try {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.setValueAtTime(330, now + 0.14);
        osc.frequency.setValueAtTime(440, now + 0.28);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(now + 0.8);
      } catch {}
    },

    playLoss() {
      haptics.error();
      if (this.muted) return;
      try {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.6);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(now + 0.6);
      } catch {}
    },

    playTimerEnd() {
      haptics.timerEnd();
      if (this.muted) return;
      try {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [
          { f: 523.25, off: 0, dur: 0.45 },
          { f: 392.0, off: 0.25, dur: 0.7 },
        ].forEach((b) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(b.f, now + b.off);
          gain.gain.setValueAtTime(0.001, now + b.off);
          gain.gain.linearRampToValueAtTime(0.22, now + b.off + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + b.off + b.dur);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + b.off);
          osc.stop(now + b.off + b.dur);
        });
      } catch {}
    },
  };

  const wakeLockMgr = {
    sentinel: null,
    requesting: false,
    retryTimer: null,
    async sync() {
      const app = M.app;
      const shouldLock = Boolean(app && app.keepAwake);
      if (!shouldLock) {
        this.release();
        return;
      }
      if (!('wakeLock' in navigator) || this.sentinel || this.requesting) return;
      if (document.visibilityState !== 'visible') return;
      this.requesting = true;
      try {
        const s = await navigator.wakeLock.request('screen');
        if (!M.app || !M.app.keepAwake) {
          s.release().catch(() => {});
          return;
        }
        this.sentinel = s;
        s.addEventListener('release', () => {
          if (this.sentinel === s) this.sentinel = null;
          if (M.app && M.app.keepAwake && document.visibilityState === 'visible') {
            clearTimeout(this.retryTimer);
            this.retryTimer = setTimeout(() => this.sync(), 600);
          }
        });
      } catch {
        // Retry automatically on next user gesture
      } finally {
        this.requesting = false;
      }
    },
    release() {
      clearTimeout(this.retryTimer);
      if (this.sentinel) {
        const s = this.sentinel;
        this.sentinel = null;
        s.release().catch(() => {});
      }
    },
  };

  function launchConfetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#f59e0b', '#fbbf24', '#10b981', '#a855f7', '#fef3c7', '#ef4444'];
    const particles = [];
    for (let i = 0; i < 110; i++) {
      const angle = (Math.random() * Math.PI) / 1.4 + Math.PI * 0.14;
      const speed = 5 + Math.random() * 10;
      particles.push({
        x: canvas.width / 2,
        y: canvas.height * 0.58,
        vx: Math.cos(angle) * speed * (Math.random() < 0.5 ? -1 : 1),
        vy: -Math.sin(angle) * speed - Math.random() * 4,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[i % colors.length],
        life: 1,
      });
    }

    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      particles.forEach((p) => {
        if (p.life <= 0) return;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.vx *= 0.99;
        p.rot += p.vrot;
        p.life -= 0.012;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (alive && frame < 180) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  M.haptics = haptics;
  M.sound = sound;
  M.wakeLockMgr = wakeLockMgr;
  M.launchConfetti = launchConfetti;
})(window);
