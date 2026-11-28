// Luxury Spatial Acoustic Engine (v12): Glass-Harp / Kalimba Plucks, Mechanical Watch Tick & Silky Air Whoosh
export function createSoundEngine() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  // Warm resonant Kalimba / Glass-Harp harmonic pluck
  function pluck(freq, dur = 0.42, vol = 0.045, delay = 0) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const overtone = c.createOscillator();
    const gain = c.createGain();
    const filter = c.createBiquadFilter();

    osc.type = 'sine';
    overtone.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    overtone.frequency.setValueAtTime(freq * 2.003, t0);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 3.8, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(240, freq * 1.2), t0 + dur);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    const overGain = c.createGain();
    overGain.gain.setValueAtTime(0.18, t0);

    osc.connect(filter);
    overtone.connect(overGain);
    overGain.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);

    osc.start(t0);
    overtone.start(t0);
    osc.stop(t0 + dur + 0.02);
    overtone.stop(t0 + dur + 0.02);
  }

  // Soft filtered air whoosh for silky transitions
  function whoosh(dur = 0.48, vol = 0.028) {
    const c = ensure();
    if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(420, c.currentTime);
    bp.frequency.exponentialRampToValueAtTime(1150, c.currentTime + dur * 0.5);
    bp.frequency.exponentialRampToValueAtTime(320, c.currentTime + dur);
    bp.Q.value = 1.4;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, c.currentTime);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start();
  }

  // Pentatonic warm ivory-gold frequencies (D major / B minor celestial scale)
  const scale = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33];

  return {
    hover(i = 0) {
      pluck(scale[Math.abs(i) % scale.length] * 1.5, 0.24, 0.022);
    },
    click() {
      // Crisp Swiss-watch tactile tick + glass chime
      pluck(880, 0.14, 0.030);
      pluck(1318.5, 0.26, 0.018, 0.03);
    },
    switchGalaxy(i = 0) {
      whoosh(0.42, 0.022);
      const base = scale[Math.abs(i) % scale.length];
      pluck(base, 0.65, 0.032, 0.02);
      pluck(base * 1.5, 0.72, 0.020, 0.09);
    },
    irisDive() {
      whoosh(0.95, 0.036);
      pluck(220, 1.1, 0.038, 0.05);
      pluck(329.63, 1.1, 0.026, 0.18);
      pluck(440, 1.2, 0.022, 0.34);
    },
    gateSwitch(on = true) {
      if (on) {
        pluck(440, 0.36, 0.042, 0);
        pluck(554.37, 0.42, 0.036, 0.06);
        pluck(659.25, 0.55, 0.032, 0.13);
      } else {
        pluck(440, 0.30, 0.032, 0);
        pluck(329.63, 0.38, 0.026, 0.06);
      }
    },
    blueprint(on = true) {
      pluck(on ? 740 : 493.88, 0.28, 0.030);
      pluck(on ? 1108.73 : 369.99, 0.36, 0.022, 0.05);
    },
    toggleMute() {
      muted = !muted;
      if (!muted) this.click();
      return muted;
    }
  };
}
