// ALBAB FIRE PRO v3.0 — Multi-Channel Pro Audio Engine (Master/SFX/BGM Buses, Lobby Music, Footsteps, Skills, Vehicles, Heartbeat)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;

    this.masterGain = null;
    this.sfxGain = null;
    this.bgmGain = null;

    this.volMaster = 0.85;
    this.volSfx = 0.9;
    this.volBgm = 0.55;
    this.footstepsEnabled = true;

    this.bgmTimer = null;
    this.bgmStep = 0;
    this.bgmPlaying = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain.connect(this.masterGain);
      this.bgmGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this._applyVolumes();
      this._buildNoiseBuffer();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.muted ? null : this.ctx;
  }

  _buildNoiseBuffer() {
    const sr = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, sr * 1.4, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buf;
  }

  setVolumes(masterPct, sfxPct, bgmPct, footsteps = true) {
    this.volMaster = Math.max(0, Math.min(1, masterPct / 100));
    this.volSfx = Math.max(0, Math.min(1, sfxPct / 100));
    this.volBgm = Math.max(0, Math.min(1, bgmPct / 100));
    this.footstepsEnabled = !!footsteps;
    this._applyVolumes();
  }

  _applyVolumes() {
    if (!this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volMaster, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.volSfx, now, 0.03);
    this.bgmGain.gain.setTargetAtTime(this.volBgm * 0.42, now, 0.05);
  }

  toggleMute() {
    this.muted = !this.muted;
    this._applyVolumes();
    return this.muted;
  }

  // ==================== EPIC LOBBY BGM LOOP ====================
  startLobbyBgm() {
    if (this.bgmPlaying) return;
    this.bgmPlaying = true;
    this.bgmStep = 0;
    const bassLine = [110, 110, 130.81, 110, 146.83, 146.83, 130.81, 98];
    const leadLine = [440, 0, 523.25, 493.88, 587.33, 0, 523.25, 392];

    const tick = () => {
      if (!this.bgmPlaying) return;
      const ctx = this.ctx;
      if (ctx && !this.muted && this.volBgm > 0.01 && ctx.state === "running") {
        const now = ctx.currentTime;
        const step = this.bgmStep % bassLine.length;

        // Tactical synth bass pulse
        const bOsc = ctx.createOscillator();
        const bFlt = ctx.createBiquadFilter();
        const bG = ctx.createGain();
        bOsc.type = "sawtooth";
        bOsc.frequency.setValueAtTime(bassLine[step], now);
        bFlt.type = "lowpass";
        bFlt.frequency.setValueAtTime(360, now);
        bFlt.frequency.exponentialRampToValueAtTime(140, now + 0.36);
        bG.gain.setValueAtTime(0.24, now);
        bG.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        bOsc.connect(bFlt); bFlt.connect(bG); bG.connect(this.bgmGain);
        bOsc.start(now); bOsc.stop(now + 0.4);

        // Kick thump on even beats
        if (step % 2 === 0) {
          const kOsc = ctx.createOscillator();
          const kG = ctx.createGain();
          kOsc.type = "sine";
          kOsc.frequency.setValueAtTime(125, now);
          kOsc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
          kG.gain.setValueAtTime(0.32, now);
          kG.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          kOsc.connect(kG); kG.connect(this.bgmGain);
          kOsc.start(now); kOsc.stop(now + 0.17);
        }

        // Subtle hi-hat shimmer
        if (this.noiseBuffer) {
          const hh = ctx.createBufferSource();
          hh.buffer = this.noiseBuffer;
          const hF = ctx.createBiquadFilter();
          hF.type = "highpass"; hF.frequency.value = 6500;
          const hG = ctx.createGain();
          hG.gain.setValueAtTime(step % 2 === 1 ? 0.08 : 0.035, now);
          hG.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
          hh.connect(hF); hF.connect(hG); hG.connect(this.bgmGain);
          hh.start(now); hh.stop(now + 0.065);
        }

        // Heroic atmospheric lead note
        const lf = leadLine[step];
        if (lf > 0 && this.bgmStep >= 8) {
          const lOsc = ctx.createOscillator();
          const lG = ctx.createGain();
          lOsc.type = "triangle";
          lOsc.frequency.setValueAtTime(lf, now);
          lG.gain.setValueAtTime(0.11, now);
          lG.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
          lOsc.connect(lG); lG.connect(this.bgmGain);
          lOsc.start(now); lOsc.stop(now + 0.44);
        }
        this.bgmStep++;
      }
      this.bgmTimer = setTimeout(tick, 420);
    };
    tick();
  }

  stopLobbyBgm() {
    this.bgmPlaying = false;
    clearTimeout(this.bgmTimer);
    this.bgmTimer = null;
  }

  // ==================== CINEMATIC OPENING ====================
  playOpeningTheme() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(115, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.95);
    subG.gain.setValueAtTime(0.36, now);
    subG.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    sub.connect(subG); subG.connect(this.sfxGain);
    sub.start(now); sub.stop(now + 1.12);

    [261.63, 329.63, 392.0, 523.25].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const flt = ctx.createBiquadFilter();
      osc.type = "sawtooth";
      const t = now + 0.1 + idx * 0.1;
      osc.frequency.setValueAtTime(f, t);
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(1800, t);
      flt.frequency.exponentialRampToValueAtTime(420, t + 0.72);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.76);
      osc.connect(flt); flt.connect(g); g.connect(this.sfxGain);
      osc.start(t); osc.stop(t + 0.78);
    });
  }

  // ==================== COMBAT & WEAPONS ====================
  playShot(weaponId, distance = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const vol = Math.max(0.03, Math.min(1, 1 - distance / 185)) * 0.45;
    if (vol <= 0.035) return;

    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    let dur = 0.14, freq = 1200, q = 1.0, punch = 140;
    if (weaponId === "KATANA") { this.playKatanaSlash(); return; }
    if (weaponId === "MP40" || weaponId === "P90") { dur = 0.082; freq = 1900; punch = 198; }
    else if (weaponId === "UMP") { dur = 0.1; freq = 1520; punch = 165; }
    else if (weaponId === "AK47") { dur = 0.18; freq = 900; punch = 112; }
    else if (weaponId === "SCAR") { dur = 0.12; freq = 1450; punch = 160; }
    else if (weaponId === "GROZA") { dur = 0.11; freq = 1680; q = 1.3; punch = 175; }
    else if (weaponId === "M1887" || weaponId === "M1014") { dur = 0.31; freq = 560; q = 0.7; punch = 88; }
    else if (weaponId === "AWM") { dur = 0.42; freq = 800; q = 0.6; punch = 68; }
    else if (weaponId === "DEAGLE") { dur = 0.22; freq = 1050; q = 0.9; punch = 105; }
    else if (weaponId === "USP") { dur = 0.1; freq = 2150; punch = 225; }

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(freq, now);
    filter.frequency.exponentialRampToValueAtTime(210, now + dur);
    filter.Q.value = q;

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(filter); filter.connect(gain); gain.connect(this.sfxGain);
    noise.start(now); noise.stop(now + dur);

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(punch, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + Math.min(dur, 0.15));
    og.gain.setValueAtTime(vol * 0.75, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + Math.min(dur, 0.15));
    osc.connect(og); og.connect(this.sfxGain);
    osc.start(now); osc.stop(now + Math.min(dur, 0.15));
  }

  playFootstep(sprinting = false) {
    if (!this.footstepsEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = sprinting ? 520 : 380;
    const g = ctx.createGain();
    g.gain.setValueAtTime(sprinting ? 0.085 : 0.05, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    n.connect(f); f.connect(g); g.connect(this.sfxGain);
    n.start(now); n.stop(now + 0.07);
  }

  playEnginePulse(speedRatio = 0.5) {
    if (!this.footstepsEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(52 + speedRatio * 75, now);
    flt.type = "lowpass"; flt.frequency.value = 260;
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(flt); flt.connect(g); g.connect(this.sfxGain);
    osc.start(now); osc.stop(now + 0.17);
  }

  playHeartbeat() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.18].forEach((off, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(i === 0 ? 64 : 52, now + off);
      osc.frequency.exponentialRampToValueAtTime(30, now + off + 0.12);
      g.gain.setValueAtTime(0.22, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.13);
      osc.connect(g); g.connect(this.sfxGain);
      osc.start(now + off); osc.stop(now + off + 0.14);
    });
  }

  playSkill(skillId) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (skillId === "aura_albab") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.setValueAtTime(f, now + i * 0.06);
        g.gain.setValueAtTime(0.18, now + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.35);
        o.connect(g); g.connect(this.sfxGain); o.start(now + i * 0.06); o.stop(now + i * 0.06 + 0.36);
      });
    } else if (skillId === "cyber_dome") {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(180, now); o.frequency.exponentialRampToValueAtTime(640, now + 0.35);
      g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      o.connect(g); g.connect(this.sfxGain); o.start(now); o.stop(now + 0.42);
    } else if (skillId === "phantom_scan") {
      [1100, 1650].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.setValueAtTime(f, now + i * 0.14);
        g.gain.setValueAtTime(0.2, now + i * 0.14); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.3);
        o.connect(g); g.connect(this.sfxGain); o.start(now + i * 0.14); o.stop(now + i * 0.14 + 0.32);
      });
    } else {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(260, now); o.frequency.exponentialRampToValueAtTime(880, now + 0.25);
      g.gain.setValueAtTime(0.24, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      o.connect(g); g.connect(this.sfxGain); o.start(now); o.stop(now + 0.32);
    }
  }

  playExplosion(distance = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const vol = Math.max(0.05, Math.min(1, 1 - distance / 195)) * 0.68;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const flt = ctx.createBiquadFilter();
    flt.type = "lowpass"; flt.frequency.setValueAtTime(640, now); flt.frequency.exponentialRampToValueAtTime(60, now + 0.88);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
    noise.connect(flt); flt.connect(g); g.connect(this.sfxGain);
    noise.start(now); noise.stop(now + 0.94);

    const sub = ctx.createOscillator(), sg = ctx.createGain();
    sub.type = "sine"; sub.frequency.setValueAtTime(98, now); sub.frequency.exponentialRampToValueAtTime(24, now + 0.56);
    sg.gain.setValueAtTime(vol * 0.92, now); sg.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    sub.connect(sg); sg.connect(this.sfxGain); sub.start(now); sub.stop(now + 0.6);
  }

  playHit(isHeadshot = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = isHeadshot ? "triangle" : "sine";
    osc.frequency.setValueAtTime(isHeadshot ? 1560 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(isHeadshot ? 2450 : 300, now + (isHeadshot ? 0.13 : 0.06));
    g.gain.setValueAtTime(isHeadshot ? 0.32 : 0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (isHeadshot ? 0.15 : 0.07));
    osc.connect(g); g.connect(this.sfxGain);
    osc.start(now); osc.stop(now + (isHeadshot ? 0.15 : 0.07));
  }

  playStreak() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880, 1174.66].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(f, now + i * 0.08);
      g.gain.setValueAtTime(0.22, now + i * 0.08); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.25);
      o.connect(g); g.connect(this.sfxGain); o.start(now + i * 0.08); o.stop(now + i * 0.08 + 0.26);
    });
  }

  playAirdropAlert() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 554.37, 659.25].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(f, now + i * 0.12);
      g.gain.setValueAtTime(0.16, now + i * 0.12); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.28);
      o.connect(g); g.connect(this.sfxGain); o.start(now + i * 0.12); o.stop(now + i * 0.12 + 0.3);
    });
  }

  playReload() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.16].forEach((off, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "square"; o.frequency.setValueAtTime(i === 0 ? 420 : 690, now + off);
      g.gain.setValueAtTime(0.09, now + off); g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.07);
      o.connect(g); g.connect(this.sfxGain); o.start(now + off); o.stop(now + off + 0.07);
    });
  }

  playPickup() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(540, now); o.frequency.exponentialRampToValueAtTime(1040, now + 0.11);
    g.gain.setValueAtTime(0.15, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    o.connect(g); g.connect(this.sfxGain); o.start(now); o.stop(now + 0.12);
  }

  playParachuteOpen() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const f = ctx.createBiquadFilter(); f.type = "lowpass";
    f.frequency.setValueAtTime(920, now); f.frequency.exponentialRampToValueAtTime(180, now + 0.45);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    n.connect(f); f.connect(g); g.connect(this.sfxGain); n.start(now); n.stop(now + 0.48);
  }

  playGlooWall() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(280, now); o.frequency.exponentialRampToValueAtTime(85, now + 0.19);
    g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    o.connect(g); g.connect(this.sfxGain); o.start(now); o.stop(now + 0.21);
  }

  playGlooShatter() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const n = ctx.createBufferSource(); n.buffer = this.noiseBuffer;
    const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 1800;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.28, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    n.connect(f); f.connect(g); g.connect(this.sfxGain); n.start(now); n.stop(now + 0.28);
  }

  playKatanaSlash() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const n = ctx.createBufferSource(); n.buffer = this.noiseBuffer;
    const f = ctx.createBiquadFilter(); f.type = "bandpass";
    f.frequency.setValueAtTime(2400, now); f.frequency.exponentialRampToValueAtTime(520, now + 0.18);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.32, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    n.connect(f); f.connect(g); g.connect(this.sfxGain); n.start(now); n.stop(now + 0.21);
  }

  playSmokeHiss() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const n = ctx.createBufferSource(); n.buffer = this.noiseBuffer;
    const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 1400;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    n.connect(f); f.connect(g); g.connect(this.sfxGain); n.start(now); n.stop(now + 0.92);
  }

  playUiTap() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(760, now); o.frequency.exponentialRampToValueAtTime(1140, now + 0.05);
    g.gain.setValueAtTime(0.14, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    o.connect(g); g.connect(this.sfxGain); o.start(now); o.stop(now + 0.065);
  }

  playSlide() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const n = ctx.createBufferSource(); n.buffer = this.noiseBuffer;
    const f = ctx.createBiquadFilter(); f.type = "bandpass";
    f.frequency.setValueAtTime(980, now); f.frequency.exponentialRampToValueAtTime(280, now + 0.42);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.26, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    n.connect(f); f.connect(g); g.connect(this.sfxGain); n.start(now); n.stop(now + 0.47);
  }

  playScopeZoom(zoomId = "2x") {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pitchMap = { "1x": 520, "2x": 680, "4x": 860, "8x": 1120 };
    const freq = pitchMap[zoomId] || 700;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(freq * 0.78, now); o.frequency.exponentialRampToValueAtTime(freq, now + 0.065);
    g.gain.setValueAtTime(0.16, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    o.connect(g); g.connect(this.sfxGain); o.start(now); o.stop(now + 0.085);
  }

  playBooyah() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle";
      const t = now + idx * 0.1;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      o.connect(g); g.connect(this.sfxGain); o.start(t); o.stop(t + 0.52);
    });
  }
}

export const sound = new SoundEngine();
