// Web Audio API Synthesizer for "빈 교실의 마지막 5분"
// Zero external audio files — all SFX and ambient tones are synthesized cleanly.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientOn = false;
    this.ambientNodes = null;
    this.lastEraseTime = 0;
    this.finaleAudio = null;
    this.finaleFadeTimer = null;
    this.finalePlaying = false;
    this.mainBgmAudio = null;
    this.mainBgmFadeTimer = null;
    this.mainBgmTargetVol = 0.3;
    this.windowBuffers = null;
    this.windowLoading = null;
    this.windowMasterGain = null;
    this.windowActive = false;
    this.windowTargetVol = 0.34;
    this.windowTimers = [];
    this.windowSources = new Set();
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.mainBgmAudio) {
      this.mainBgmAudio.muted = muted;
    }
    if (this.finaleAudio) {
      this.finaleAudio.muted = muted;
    }
    if (this.windowMasterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.windowMasterGain.gain.cancelScheduledValues(now);
      this.windowMasterGain.gain.setTargetAtTime(
        muted || !this.windowActive ? 0.0001 : this.windowTargetVol,
        now,
        0.2
      );
    }
  }

  // Soft wooden typewriter tick for VN dialogue
  playTypeTick() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    const baseFreq = 520 + Math.random() * 110;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.65, now + 0.032);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.028, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.038);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.042);
  }

  // Wooden door knock "똑, 똑, 똑"
  playDoorKnock() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const knockTimes = [0, 0.24, 0.48];
    knockTimes.forEach((offset) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195 + Math.random() * 20, t);
      osc.frequency.exponentialRampToValueAtTime(75, t + 0.065);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  // Wooden classroom sliding door open "드르륵—"
  playDoorSlide() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const dur = 0.52;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      // Subtle wooden rail rumble
      const mod = 0.65 + 0.35 * Math.sin(i * 0.045);
      ch[i] = (Math.random() * 2 - 1) * mod;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(340, now);
    filter.frequency.linearRampToValueAtTime(260, now + dur);
    filter.Q.setValueAtTime(1.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.06);
    gain.gain.setValueAtTime(0.09, now + dur - 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur);
  }

  // Soft warm button click
  playClick() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.055);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // Filtered white noise burst for chalkboard eraser
  playChalkErase() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    if (now - this.lastEraseTime < 0.07) return;
    this.lastEraseTime = now;

    const duration = 0.11;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.7;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100 + Math.random() * 450, now);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + duration);
  }

  // Thermal receipt printer "드르륵" sound
  playReceiptPrint() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(180 + (i % 3) * 35, t);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.032, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.045);
    }

    // Subtle paper tear at the end
    const tearStart = now + steps * 0.055 + 0.05;
    const tearDur = 0.16;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * tearDur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1800, tearStart);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.04, tearStart);
    g.gain.exponentialRampToValueAtTime(0.001, tearStart + tearDur);
    noise.connect(hp);
    hp.connect(g);
    g.connect(ctx.destination);
    noise.start(tearStart);
    noise.stop(tearStart + tearDur);
  }

  // Crisp mechanical light switch "딸깍"
  playLightSwitch() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const makeClick = (offset, freq, vol) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(120, t + 0.03);

      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.04);
    };

    makeClick(0, 1450, 0.12);
    makeClick(0.045, 920, 0.15);
  }

  // Airy paper plane swoosh
  playPaperPlane() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const dur = 0.55;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.28);
    filter.frequency.exponentialRampToValueAtTime(520, now + dur);
    filter.Q.setValueAtTime(2.5, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur);
  }

  // Warm Ghibli-style completion chime (Fmaj7 arpeggio)
  playChime() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [349.23, 440.0, 523.25, 659.25]; // F4, A4, C5, E5
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.055, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.9);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  }

  // Toggle gentle warm sunset ambient pad (soft sine harmonics + filtered breeze)
  toggleAmbient(enable) {
    this.ambientOn = enable;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (enable && !this.ambientNodes) {
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.connect(ctx.destination);

      // Warm Fmaj9 chord pad (very soft)
      const freqs = [174.61, 220.0, 261.63, 329.63, 392.0];
      const oscs = freqs.map((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        // Subtle gentle detune for warmth
        osc.detune.setValueAtTime((i - 2) * 3.5, ctx.currentTime);
        g.gain.setValueAtTime(i < 2 ? 0.14 : 0.07, ctx.currentTime);
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
        return osc;
      });

      // Slow LFO breathing on master filter
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.12, ctx.currentTime);
      lfoGain.gain.setValueAtTime(0.015, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(masterGain.gain);
      lfo.start();

      this.ambientNodes = { masterGain, oscs, lfo };
    }

    if (this.ambientNodes) {
      const now = ctx.currentTime;
      this.ambientNodes.masterGain.gain.cancelScheduledValues(now);
      this.ambientNodes.masterGain.gain.setTargetAtTime(
        enable && !this.muted && !this.finalePlaying ? 0.075 : 0.0001,
        now,
        0.5
      );
    }
  }

  // Play default main lo-fi BGM at 30% volume with smooth fade-in
  playMainBgm(targetVol = 0.3) {
    if (typeof window === 'undefined') return;
    this.mainBgmTargetVol = targetVol;

    if (this.mainBgmFadeTimer) {
      clearInterval(this.mainBgmFadeTimer);
      this.mainBgmFadeTimer = null;
    }

    if (!this.mainBgmAudio) {
      this.mainBgmAudio = new Audio('./assets/audio/main_bgm.mp3');
      this.mainBgmAudio.loop = true;
      this.mainBgmAudio.preload = 'auto';
      this.mainBgmAudio.volume = 0.01;
    }

    this.mainBgmAudio.muted = this.muted;
    if (this.mainBgmAudio.paused) {
      this.mainBgmAudio.play().catch(() => {});
    }

    const startVol = this.mainBgmAudio.volume;
    const totalSteps = 24; // ~1.2s smooth fade-in
    let step = 0;
    this.mainBgmFadeTimer = setInterval(() => {
      step += 1;
      if (!this.mainBgmAudio) {
        clearInterval(this.mainBgmFadeTimer);
        return;
      }
      this.mainBgmAudio.volume = Math.max(
        0,
        Math.min(1, startVol + (targetVol - startVol) * (step / totalSteps))
      );
      if (step >= totalSteps) {
        clearInterval(this.mainBgmFadeTimer);
        this.mainBgmFadeTimer = null;
      }
    }, 50);
  }

  // Smoothly fade out & pause main BGM (used when gazing at sunset window or entering finale)
  pauseMainBgm() {
    if (this.mainBgmFadeTimer) {
      clearInterval(this.mainBgmFadeTimer);
      this.mainBgmFadeTimer = null;
    }

    if (this.mainBgmAudio && !this.mainBgmAudio.paused) {
      const startVol = this.mainBgmAudio.volume;
      const totalSteps = 16; // ~0.8s smooth fade-out
      let step = 0;
      this.mainBgmFadeTimer = setInterval(() => {
        step += 1;
        if (!this.mainBgmAudio) {
          clearInterval(this.mainBgmFadeTimer);
          return;
        }
        this.mainBgmAudio.volume = Math.max(
          0,
          startVol * (1 - step / totalSteps)
        );
        if (step >= totalSteps) {
          this.mainBgmAudio.pause();
          clearInterval(this.mainBgmFadeTimer);
          this.mainBgmFadeTimer = null;
        }
      }, 50);
    }
  }

  // Smoothly fade in the Finale & Ending Credits piano/strings OST
  playFinaleOst() {
    if (typeof window === 'undefined') return;
    this.finalePlaying = true;
    this.pauseMainBgm();

    // Fade out synthesized ambient pad so it doesn't clash with the OST
    if (this.ambientNodes?.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.ambientNodes.masterGain.gain.cancelScheduledValues(now);
      this.ambientNodes.masterGain.gain.setTargetAtTime(0.0001, now, 0.35);
    }

    if (this.finaleFadeTimer) {
      clearInterval(this.finaleFadeTimer);
      this.finaleFadeTimer = null;
    }

    if (!this.finaleAudio) {
      this.finaleAudio = new Audio('./assets/audio/finale_ost.mp3');
      this.finaleAudio.loop = true;
      this.finaleAudio.preload = 'auto';
    }

    this.finaleAudio.muted = this.muted;
    this.finaleAudio.currentTime = 0;
    this.finaleAudio.volume = 0.01;
    this.finaleAudio.play().catch(() => {});

    const targetVol = 0.35;
    const stepMs = 50;
    const totalSteps = 36; // ~1.8s smooth fade-in
    let step = 0;
    this.finaleFadeTimer = setInterval(() => {
      step += 1;
      if (!this.finaleAudio) {
        clearInterval(this.finaleFadeTimer);
        return;
      }
      this.finaleAudio.volume = Math.min(targetVol, (step / totalSteps) * targetVol);
      if (step >= totalSteps) {
        clearInterval(this.finaleFadeTimer);
        this.finaleFadeTimer = null;
      }
    }, stepMs);
  }

  // Smoothly fade out the Finale OST when leaving the ending scene
  stopFinaleOst() {
    this.finalePlaying = false;
    if (this.finaleFadeTimer) {
      clearInterval(this.finaleFadeTimer);
      this.finaleFadeTimer = null;
    }

    if (this.finaleAudio && !this.finaleAudio.paused) {
      const startVol = this.finaleAudio.volume;
      let step = 0;
      const totalSteps = 16; // ~0.8s fade-out
      this.finaleFadeTimer = setInterval(() => {
        step += 1;
        if (!this.finaleAudio) {
          clearInterval(this.finaleFadeTimer);
          return;
        }
        this.finaleAudio.volume = Math.max(0, startVol * (1 - step / totalSteps));
        if (step >= totalSteps) {
          this.finaleAudio.pause();
          this.finaleAudio.currentTime = 0;
          clearInterval(this.finaleFadeTimer);
          this.finaleFadeTimer = null;
        }
      }, 50);
    }

    // Restore ambient pad if it was turned on
    if (this.ambientOn && !this.muted && this.ambientNodes?.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.ambientNodes.masterGain.gain.cancelScheduledValues(now);
      this.ambientNodes.masterGain.gain.setTargetAtTime(0.075, now, 0.6);
    }
  }

  // Load & cache both sunset breeze layers for seamless crossfade mixing
  async loadWindowBuffers(ctx) {
    if (this.windowBuffers) return this.windowBuffers;
    if (!this.windowLoading) {
      const urls = [
        './assets/audio/window_breeze_1.mp3',
        './assets/audio/window_breeze_2.mp3',
      ];
      this.windowLoading = Promise.all(
        urls.map(async (url) => {
          const res = await fetch(url);
          const arr = await res.arrayBuffer();
          return ctx.decodeAudioData(arr);
        })
      )
        .then((buffers) => {
          this.windowBuffers = buffers;
          return buffers;
        })
        .catch((err) => {
          console.warn('Failed to load window breeze audio:', err);
          this.windowLoading = null;
          return null;
        });
    }
    return this.windowLoading;
  }

  // Schedules one track with 3-second overlapping crossfades so there is zero gap or click
  _startSeamlessLayer(ctx, buffer, layerGainVal, initialFade = true) {
    if (!this.windowActive || !this.windowMasterGain || !buffer) return;

    const padStart = buffer.duration > 4 ? 0.08 : 0;
    const padEnd = buffer.duration > 4 ? 0.12 : 0;
    const usableDur = Math.max(1.5, buffer.duration - padStart - padEnd);
    const fadeDur = Math.min(3.0, usableDur / 3);

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const gainNode = ctx.createGain();
    const now = ctx.currentTime;

    if (initialFade) {
      gainNode.gain.setValueAtTime(0.0001, now);
      gainNode.gain.linearRampToValueAtTime(layerGainVal, now + fadeDur);
    } else {
      gainNode.gain.setValueAtTime(layerGainVal, now);
    }

    // Smooth fade-out at the end of this cycle
    const fadeOutStart = now + Math.max(0.1, usableDur - fadeDur);
    gainNode.gain.setValueAtTime(layerGainVal, fadeOutStart);
    gainNode.gain.linearRampToValueAtTime(0.0001, now + usableDur);

    src.connect(gainNode);
    gainNode.connect(this.windowMasterGain);

    this.windowSources.add(src);
    src.onended = () => {
      this.windowSources.delete(src);
      try {
        src.disconnect();
        gainNode.disconnect();
      } catch {
        // ignore
      }
    };

    src.start(now, padStart, usableDur);

    // Schedule next overlapping copy right as this cycle begins fading out
    const nextDelayMs = Math.max(500, (usableDur - fadeDur) * 1000);
    const timerId = setTimeout(() => {
      this._startSeamlessLayer(ctx, buffer, layerGainVal, true);
    }, nextDelayMs);
    this.windowTimers.push(timerId);
  }

  // Play layered evening breeze (rustling leaves + deep wind) seamlessly in Window scene
  async playWindowAmbient(targetVol = 0.38) {
    if (typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.windowTargetVol = targetVol;

    if (!this.windowMasterGain) {
      this.windowMasterGain = ctx.createGain();
      this.windowMasterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      this.windowMasterGain.connect(ctx.destination);
    }

    const wasActive = this.windowActive;
    this.windowActive = true;

    // Smoothly ramp master volume to target
    const now = ctx.currentTime;
    this.windowMasterGain.gain.cancelScheduledValues(now);
    this.windowMasterGain.gain.setTargetAtTime(
      this.muted ? 0.0001 : targetVol,
      now,
      0.45
    );

    if (wasActive) return;

    const buffers = await this.loadWindowBuffers(ctx);
    if (!buffers || !this.windowActive) return;

    // Layer 1: rustling leaves & breeze (0.78), Layer 2: warm deep evening wind (0.58)
    this._startSeamlessLayer(ctx, buffers[0], 0.78, true);
    this._startSeamlessLayer(ctx, buffers[1], 0.58, true);
  }

  stopWindowAmbient() {
    this.windowActive = false;
    this.windowTimers.forEach(clearTimeout);
    this.windowTimers = [];

    if (this.windowMasterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.windowMasterGain.gain.cancelScheduledValues(now);
      this.windowMasterGain.gain.setTargetAtTime(0.0001, now, 0.22);
    }

    const sourcesToStop = Array.from(this.windowSources);
    setTimeout(() => {
      if (this.windowActive) return;
      sourcesToStop.forEach((src) => {
        try {
          src.stop();
        } catch {
          // already ended
        }
      });
    }, 750);
  }
}

export const soundEngine = new SoundEngine();
