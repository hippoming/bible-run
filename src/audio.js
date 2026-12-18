(function (global) {
  'use strict';

  const MELODY_NORMAL = [
    523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
    523.25, 587.33, 659.25, 783.99, 1046.5, 880.0, 783.99, 0,
    698.46, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 659.25,
    587.33, 659.25, 783.99, 880.0, 783.99, 0, 659.25, 587.33
  ];

  const BASS_NORMAL = [
    261.63, 0, 261.63, 392.0, 220.0, 0, 220.0, 329.63,
    174.61, 0, 174.61, 261.63, 196.0, 0, 196.0, 246.94,
    174.61, 0, 174.61, 261.63, 196.0, 0, 196.0, 293.66,
    220.0, 0, 220.0, 329.63, 196.0, 0, 246.94, 0
  ];

  const MELODY_GRACE = [
    783.99, 880.0, 1046.5, 1174.66, 1318.51, 1174.66, 1046.5, 880.0,
    783.99, 1046.5, 1318.51, 1567.98, 1318.51, 1046.5, 1174.66, 0
  ];

  const SFX_MANIFEST = {
    jump: { src: 'assets/audio/sfx_jump.mp3', pool: 3, vol: 0.52 },
    doublejump: { src: 'assets/audio/sfx_doublejump.mp3', pool: 3, vol: 0.56 },
    slide: { src: 'assets/audio/sfx_slide.mp3', pool: 2, vol: 0.45 },
    manna: { src: 'assets/audio/sfx_manna.mp3', pool: 6, vol: 0.46 },
    fruit: { src: 'assets/audio/sfx_fruit.mp3', pool: 5, vol: 0.52 },
    coin: { src: 'assets/audio/sfx_coin.mp3', pool: 5, vol: 0.45 },
    water: { src: 'assets/audio/sfx_water.mp3', pool: 2, vol: 0.64 },
    letter: { src: 'assets/audio/sfx_letter.mp3', pool: 2, vol: 0.65 },
    powerup: { src: 'assets/audio/sfx_powerup.mp3', pool: 2, vol: 0.68 },
    grace: { src: 'assets/audio/sfx_grace.mp3', pool: 2, vol: 0.72 },
    hit: { src: 'assets/audio/sfx_hit.mp3', pool: 2, vol: 0.75 },
    smash: { src: 'assets/audio/sfx_smash.mp3', pool: 4, vol: 0.62 },
    land: { src: 'assets/audio/sfx_land.mp3', pool: 3, vol: 0.34 },
    click: { src: 'assets/audio/sfx_click.mp3', pool: 3, vol: 0.48 },
    gameover: { src: 'assets/audio/sfx_gameover.mp3', pool: 1, vol: 0.68 }
  };

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.bgmEnabled = true;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.bgmMode = 'stopped';
      this.lastJellyTime = 0;
      this.jellyPitchStep = 0;

      // Kenney MP3 효과음: file:// 에서만 Audio 풀 생성, http/https(모바일 웹)는 Web Audio 메모리 버퍼 전용!
      this.sfxPools = {};
      this.sfxBuffers = {};
      this.sfxBuffersLoading = false;
      if (typeof location === 'undefined' || location.protocol === 'file:') {
        this.initSfxPools();
      }

      // 실제 찬양 MP3 BGM 트랙 (챕터별 동적 전환 지원)
      this.bgmTrackSrc = '';
      this.bgmAudio = null;
      this.useTrackBgm = false;
      this.setBgmTrack('assets/audio/bgm_stage1.mp3');
    }

    setBgmTrack(src) {
      const cleanSrc = String(src || '').trim();
      if (!cleanSrc) {
        if (this.bgmAudio) {
          try { this.bgmAudio.pause(); } catch (_) {}
        }
        this.bgmTrackSrc = '';
        this.useTrackBgm = false;
        return false;
      }
      if (this.bgmTrackSrc === cleanSrc && this.bgmAudio) {
        return this.useTrackBgm;
      }
      if (this.bgmAudio) {
        try { this.bgmAudio.pause(); } catch (_) {}
      }
      this.bgmTrackSrc = cleanSrc;
      const audio = new Audio(cleanSrc);
      audio.preload = 'auto';
      audio.loop = true;
      audio.volume = 0.62;
      this.bgmAudio = audio;
      this.useTrackBgm = true;
      audio.addEventListener('error', () => {
        if (this.bgmAudio === audio) {
          this.useTrackBgm = false;
          if (this.bgmMode !== 'stopped' && this.bgmEnabled && !this.muted) {
            this.startBgmLoop();
          }
        }
      });
      return true;
    }

    initSfxPools() {
      Object.entries(SFX_MANIFEST).forEach(([key, cfg]) => {
        const voices = [];
        for (let i = 0; i < cfg.pool; i++) {
          const audio = new Audio(cfg.src);
          audio.preload = 'auto';
          audio.volume = cfg.vol;
          voices.push(audio);
        }
        this.sfxPools[key] = { voices, cursor: 0, vol: cfg.vol };
      });
    }

    loadSfxBuffers() {
      if (this.sfxBuffersLoading || !this.ctx) return;
      if (typeof location !== 'undefined' && location.protocol === 'file:') return;
      this.sfxBuffersLoading = true;
      Object.entries(SFX_MANIFEST).forEach(([key, cfg]) => {
        fetch(cfg.src)
          .then((res) => (res.ok ? res.arrayBuffer() : null))
          .then((buf) => (buf && this.ctx ? this.ctx.decodeAudioData(buf) : null))
          .then((decoded) => {
            if (decoded) this.sfxBuffers[key] = decoded;
          })
          .catch(() => {});
      });
    }

    playClip(key, options) {
      if (this.muted) return false;
      const entry = this.sfxPools[key];
      const vol = Math.max(0, Math.min(1, (options && options.vol) != null ? options.vol : (entry ? entry.vol : 0.5)));
      const rate = (options && options.rate) || 1.0;

      // Web Audio 메모리 버퍼가 준비되어 있으면 메인 스레드 랙·iOS 노치 깜빡임 없이 즉시 재생!
      if (this.ctx && this.sfxBuffers[key]) {
        try {
          const src = this.ctx.createBufferSource();
          src.buffer = this.sfxBuffers[key];
          src.playbackRate.value = rate;
          const gain = this.ctx.createGain();
          gain.gain.value = vol;
          src.connect(gain);
          gain.connect(this.ctx.destination);
          src.start(0);
          return true;
        } catch (_) {
          return false;
        }
      }

      // http/https(모바일 웹앱)에서는 HTML5 <audio> 효과음 폴백을 쓰지 않음!
      // (iOS Dynamic Island 미디어 세션 깜빡임 + 메인 스레드 랙 원천 차단 -> 호출부에서 경량 Web Audio 신스로 자동 폴백)
      if (typeof location !== 'undefined' && location.protocol !== 'file:') {
        return false;
      }

      if (!entry || entry.voices.length === 0) return false;

      const audio = entry.voices[entry.cursor % entry.voices.length];
      entry.cursor += 1;

      try {
        audio.pause();
        audio.currentTime = 0;
        audio.playbackRate = rate;
        if ('preservesPitch' in audio) audio.preservesPitch = false;
        if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = false;
        audio.volume = vol;
        const p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        return true;
      } catch (_) {
        return false;
      }
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.loadSfxBuffers();
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) {
        this.stopBgmTimer();
        if (this.bgmAudio) this.bgmAudio.muted = true;
      } else {
        if (this.bgmAudio) this.bgmAudio.muted = !this.bgmEnabled;
        if (this.bgmEnabled && this.bgmMode !== 'stopped') {
          if (this.useTrackBgm) this.resumeBgmTrack();
          else this.startBgmLoop();
        }
      }
      return this.muted;
    }

    toggleBgm() {
      this.bgmEnabled = !this.bgmEnabled;
      if (!this.bgmEnabled) {
        this.stopBgmTimer();
        if (this.bgmAudio) this.bgmAudio.muted = true;
      } else {
        if (this.bgmAudio) this.bgmAudio.muted = this.muted;
        if (!this.muted && this.bgmMode !== 'stopped') {
          if (this.useTrackBgm) this.resumeBgmTrack();
          else this.startBgmLoop();
        }
      }
      return this.bgmEnabled;
    }

    startBgmTrack(startTimeSec) {
      if (!this.bgmAudio || !this.useTrackBgm) return;
      try {
        this.bgmAudio.currentTime = Math.max(0, startTimeSec || 0);
        this.bgmAudio.muted = this.muted || !this.bgmEnabled;
        const p = this.bgmAudio.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_) {
        // ignore
      }
    }

    pauseBgmTrack() {
      if (!this.bgmAudio) return;
      try {
        this.bgmAudio.pause();
      } catch (_) {
        // ignore
      }
    }

    resumeBgmTrack() {
      if (!this.bgmAudio || !this.useTrackBgm) return;
      try {
        this.bgmAudio.muted = this.muted || !this.bgmEnabled;
        const p = this.bgmAudio.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_) {
        // ignore
      }
    }

    stopBgmTrack() {
      if (!this.bgmAudio) return;
      try {
        this.bgmAudio.pause();
        this.bgmAudio.currentTime = 0;
      } catch (_) {
        // ignore
      }
    }

    seekBgmTrack(sec) {
      if (!this.bgmAudio) return;
      try {
        this.bgmAudio.currentTime = Math.max(0, Math.min(this.bgmAudio.duration || 300, sec));
      } catch (_) {
        // ignore
      }
    }

    getBgmTime() {
      if (!this.bgmAudio || !this.useTrackBgm) return 0;
      return this.bgmAudio.currentTime || 0;
    }

    isBgmPlaying() {
      return !!(this.bgmAudio && !this.bgmAudio.paused && !this.bgmAudio.ended);
    }

    setBgmMode(mode) {
      if (this.bgmMode === mode) return;
      this.bgmMode = mode;
      this.stopBgmTimer();
      if (this.useTrackBgm) {
        if (mode === 'stopped') {
          this.pauseBgmTrack();
        } else {
          this.bgmAudio.volume = mode === 'grace' ? 0.72 : 0.62;
          if (!this.isBgmPlaying()) this.resumeBgmTrack();
        }
        return;
      }
      if (mode !== 'stopped' && this.bgmEnabled && !this.muted) {
        this.startBgmLoop();
      }
    }

    stopBgmTimer() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }

    startBgmLoop() {
      this.stopBgmTimer();
      const stepMs = this.bgmMode === 'fast' ? 128 : this.bgmMode === 'grace' ? 138 : 162;
      this.bgmTimer = setInterval(() => {
        if (this.muted || !this.bgmEnabled || this.bgmMode === 'stopped') return;
        this.playBgmStep();
      }, stepMs);
    }

    playBgmStep() {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const isGrace = this.bgmMode === 'grace';
      const melody = isGrace ? MELODY_GRACE : MELODY_NORMAL;
      const idx = this.bgmStep % melody.length;
      const bassIdx = this.bgmStep % BASS_NORMAL.length;
      const freq = melody[idx];
      const bassFreq = BASS_NORMAL[bassIdx];
      const pitchShift = this.bgmMode === 'fast' ? 1.122 : 1.0;

      if (freq > 0) {
        this.playTone({
          type: isGrace ? 'sine' : 'triangle',
          startFreq: freq * pitchShift,
          endFreq: freq * pitchShift,
          duration: 0.13,
          gain: isGrace ? 0.05 : 0.04
        });
      }

      if (bassFreq > 0) {
        this.playTone({
          type: 'sine',
          startFreq: bassFreq * (isGrace ? 1.25 : 1.0),
          endFreq: bassFreq * 0.98,
          duration: 0.15,
          gain: 0.04
        });
      }

      if (this.bgmStep % 2 === 0) {
        this.playTone({
          type: 'triangle',
          startFreq: this.bgmStep % 4 === 0 ? 115 : 165,
          endFreq: 52,
          duration: 0.05,
          gain: 0.03
        });
      }

      this.bgmStep += 1;
    }

    playTone({
      type = 'sine',
      startFreq = 440,
      endFreq = 440,
      duration = 0.12,
      gain = 0.14,
      delay = 0
    }) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, startFreq), now);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }

      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(gain, now + 0.01);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playClick() {
      this.playClip('click');
    }

    playLand() {
      this.playClip('land', { rate: 0.94 + Math.random() * 0.14 });
    }

    playJump(isDouble) {
      if (isDouble) {
        this.playClip('doublejump', { rate: 1.08 });
      } else {
        this.playClip('jump', { rate: 1.0 });
      }
    }

    playSlide() {
      this.playClip('slide', { rate: 1.05 });
    }

    playJelly(kind) {
      const now = performance.now();
      if (now - this.lastJellyTime < 420) {
        this.jellyPitchStep = Math.min(12, this.jellyPitchStep + 1);
      } else {
        this.jellyPitchStep = 0;
      }
      this.lastJellyTime = now;

      // 연속 획득 시 쿠키런처럼 음정이 경쾌하게 올라감!
      const rate = 0.96 + this.jellyPitchStep * 0.042;

      if (kind === 'starFruit' || kind === 'rainbowFruit') {
        this.playClip('fruit', { rate: Math.min(1.48, rate * (kind === 'rainbowFruit' ? 1.12 : 1.0)) });
      } else if (kind === 'talent') {
        this.playClip('coin', { rate: Math.min(1.38, 1.0 + this.jellyPitchStep * 0.028) });
      } else {
        this.playClip('manna', { rate: Math.min(1.5, rate) });
      }
    }

    playLetter() {
      this.playClip('letter', { rate: 1.06 });
    }

    playPowerup() {
      this.playClip('powerup', { rate: 1.0 });
    }

    playGraceStart() {
      this.playClip('grace', { rate: 1.0 });
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
        this.playTone({ type: 'sine', startFreq: f, endFreq: f * 1.03, duration: 0.18, gain: 0.09, delay: i * 0.05 });
      });
    }

    playPotion() {
      this.playClip('water', { rate: 1.04 });
    }

    playSmash() {
      this.playClip('smash', { rate: 0.95 + Math.random() * 0.18 });
    }

    playHit() {
      this.playClip('hit', { rate: 0.96 });
    }

    playRescue() {
      this.playClip('powerup', { rate: 1.15 });
    }

    playGameOver() {
      this.playClip('gameover', { rate: 0.96 });
    }
  }

  global.BibleRunAudio = SoundEngine;
})(window);
