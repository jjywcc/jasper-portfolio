(function(){
// 6-Galaxy Dynamic Cosmic Background Engine
// Switches galaxies per chapter and warps/rotates dramatically with scroll progress!

const GALAXIES = [
  // 0: Personal Info — Sapphire & Ivory Logarithmic Spiral Galaxy
  { bg0: '#132b52', bg1: '#070e1d', c1: [120, 178, 255], c2: [242, 232, 210], mode: 'spiral' },
  // 1: Work Experience — Warm Champagne & Bronze Carina Dust Nebula
  { bg0: '#352210', bg1: '#0f0a07', c1: [242, 188, 114], c2: [204, 128, 76],  mode: 'nebula' },
  // 2: Education — Emerald Aurora & Precision Celestial Constellation
  { bg0: '#0e352d', bg1: '#050e0e', c1: [88, 224, 186],  c2: [204, 240, 228], mode: 'aurora' },
  // 3: Special Skills — Amethyst Pulsar & Concentric Orbital Waves
  { bg0: '#271742', bg1: '#0a0715', c1: [188, 146, 255], c2: [122, 188, 255], mode: 'pulsar' },
  // 4: Personal Projects — Alien Terracotta-Gold Horizon & Ringed Planet
  { bg0: '#381618', bg1: '#0e070b', c1: [245, 148, 124], c2: [245, 204, 134], mode: 'alien' },
  // 5: Achievements — Champagne Gold Celestial Crown & Starburst Bokeh
  { bg0: '#36290e', bg1: '#0e0b06', c1: [250, 210, 126], c2: [255, 244, 216], mode: 'crown' },
];

window.mountGalaxyEngine = function mountGalaxyEngine(canvas, getState) {
  const ctx = canvas.getContext('2d', { alpha: false });
  let w = 0, h = 0, raf = 0, last = 0;
  let smoothProg = 0, smoothChap = 0;
  let mx = -999, my = -999;
  const ripples = [];
  window.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  window.addEventListener('pointerdown', e => { ripples.push({ x: e.clientX, y: e.clientY, born: performance.now() }); if (ripples.length > 5) ripples.shift(); }, { passive: true });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let seed = 3137;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const stars = Array.from({ length: 650 }, (_, i) => ({
    a: rand() * Math.PI * 2,
    r: 0.06 + Math.pow(rand(), 0.78) * 0.72,
    arm: i % 3,
    sz: rand() < 0.94 ? 0.5 + rand() * 1.1 : 1.5 + rand() * 1.0,
    al: 0.25 + rand() * 0.7,
    ph: rand() * 6.28,
    x: rand(),
    y: rand(),
  }));

  function resize() {
    w = canvas.clientWidth || window.innerWidth;
    h = canvas.clientHeight || window.innerHeight;
    const d = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.floor(w * d));
    canvas.height = Math.max(1, Math.floor(h * d));
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function draw(now = 0) {
    raf = 0;
    if (document.hidden) return;
    const st = getState();
    if (st.paused) return;

    const dt = Math.min(50, now - last || 16);
    last = now;
    const targetChap = Math.max(0, Math.min(5, st.chapter ?? 0));
    const targetProg = st.progress ?? 0;
    smoothProg += (targetProg - smoothProg) * 0.10;
    smoothChap = targetChap;

    const g = GALAXIES[smoothChap] || GALAXIES[0];
    const t = now * 0.00035;
    const scrollShift = smoothProg;
    const cx = w * (0.52 + Math.sin(scrollShift * 0.9) * 0.14);
    const cy = h * (0.48 + Math.cos(scrollShift * 0.7) * 0.10);
    const unit = Math.max(w, h);

    // Rich deep cosmic backdrop shifting dramatically with scroll
    const bg = ctx.createRadialGradient(cx, cy, unit * 0.04, cx, cy, unit * 0.85);
    bg.addColorStop(0, g.bg0);
    bg.addColorStop(0.55, g.bg1);
    bg.addColorStop(1, '#020305');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const [r1, g1, b1] = g.c1;
    const [r2, g2, b2] = g.c2;

    // Mode-specific dramatic cosmic geometry driven by scrollShift!
    ctx.save();
    if (g.mode === 'spiral') {
      // Luminous galaxy core glow
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, unit * 0.34);
      core.addColorStop(0, `rgba(${r2},${g2},${b2},0.22)`);
      core.addColorStop(0.45, `rgba(${r1},${g1},${b1},0.16)`);
      core.addColorStop(1, 'transparent');
      ctx.fillStyle = core;
      ctx.beginPath(); ctx.arc(cx, cy, unit * 0.34, 0, Math.PI * 2); ctx.fill();
      // Rotating spiral nebula clouds
      for (let arm = 0; arm < 3; arm++) {
        const a0 = arm * (Math.PI * 2 / 3) + t * 0.35 + scrollShift * 0.85;
        for (let k = 1; k <= 6; k++) {
          const dist = k * unit * 0.068;
          const a = a0 + k * 0.38;
          const px = cx + Math.cos(a) * dist;
          const py = cy + Math.sin(a) * dist * 0.62;
          const gr = ctx.createRadialGradient(px, py, 0, px, py, unit * 0.17);
          gr.addColorStop(0, `rgba(${r1},${g1},${b1},0.20)`);
          gr.addColorStop(1, 'transparent');
          ctx.fillStyle = gr;
          ctx.beginPath(); ctx.arc(px, py, unit * 0.17, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (g.mode === 'nebula') {
      // Sweeping golden dust curtains shifting dramatically across frame on scroll
      for (let k = 0; k < 5; k++) {
        const px = w * (0.18 + k * 0.18) + Math.sin(scrollShift * 1.4 + k) * w * 0.16;
        const py = h * (0.35 + (k % 2) * 0.30) + Math.cos(scrollShift * 1.1 + k) * h * 0.12;
        const rad = unit * (0.24 + (k % 3) * 0.08);
        const gr = ctx.createRadialGradient(px, py, 0, px, py, rad);
        gr.addColorStop(0, `rgba(${k % 2 ? r1 : r2},${k % 2 ? g1 : g2},${k % 2 ? b1 : b2},0.25)`);
        gr.addColorStop(1, 'transparent');
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
      }
    } else if (g.mode === 'aurora') {
      // Flowing emerald aurora silk ribbons reacting to scroll
      for (let b = 0; b < 3; b++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 48) {
          const y = h * (0.28 + b * 0.18) + Math.sin(x * 0.004 + t * 2.2 + scrollShift * 1.8 + b) * 75;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${r1},${g1},${b1},0.28)`;
        ctx.lineWidth = 48 - b * 8;
        ctx.stroke();
      }
    } else if (g.mode === 'pulsar') {
      // Expanding pulsar gravitational waves (always positive modulo!)
      for (let k = 0; k < 7; k++) {
        const phase = (((k * 0.14 + t * 0.4 + scrollShift * 0.25) % 1) + 1) % 1;
        const rr = Math.max(1, phase * unit * 0.65);
        const fade = Math.max(0, 1 - phase);
        ctx.strokeStyle = `rgba(${r1},${g1},${b1},${fade * 0.42})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(cx, cy, rr, rr * 0.56, scrollShift * 0.45, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (g.mode === 'alien') {
      // Distant alien ringed planet gliding across sky with scroll!
      const px = w * 0.72 - scrollShift * w * 0.09;
      const py = h * 0.28 + Math.sin(scrollShift * 0.8) * 35;
      const pr = Math.min(w, h) * 0.15;
      const pGr = ctx.createRadialGradient(px - pr * 0.35, py - pr * 0.35, pr * 0.1, px, py, pr);
      pGr.addColorStop(0, `rgba(${r2},${g2},${b2},0.55)`);
      pGr.addColorStop(0.65, `rgba(${r1},${g1},${b1},0.32)`);
      pGr.addColorStop(1, 'rgba(14,7,11,0.04)');
      ctx.fillStyle = pGr;
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(${r2},${g2},${b2},0.46)`;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(px, py, pr * 1.95, pr * 0.42, -0.28 + scrollShift * 0.12, 0, Math.PI * 2); ctx.stroke();
    } else if (g.mode === 'crown') {
      // Champagne gold radial celestial rays rotating gently with scroll
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.25 + scrollShift * 0.7);
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        ctx.strokeStyle = `rgba(${r1},${g1},${b1},${i % 2 ? 0.24 : 0.11})`;
        ctx.lineWidth = i % 2 ? 2.4 : 1.2;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * 60, Math.sin(a) * 60); ctx.lineTo(Math.cos(a) * unit * 0.65, Math.sin(a) * unit * 0.65); ctx.stroke();
      }
    }
    ctx.restore();

    // Starfield particles with strong scroll-parallax & spiral drift
    const rot = t * 0.35 + scrollShift * 0.55;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      let sx, sy;
      if (g.mode === 'spiral' || g.mode === 'pulsar' || g.mode === 'crown') {
        const a = s.a + rot * (0.4 + (1 - s.r) * 0.9) + s.r * (g.mode === 'spiral' ? 2.8 : 0.6);
        const rad = s.r * unit * (0.68 + Math.sin(scrollShift * 0.7) * 0.08);
        sx = cx + Math.cos(a) * rad;
        sy = cy + Math.sin(a) * rad * 0.72;
      } else {
        sx = ((s.x * w - scrollShift * 140 * s.sz + w * 4) % w);
        sy = ((s.y * h + Math.sin(scrollShift + s.ph) * 28 + h * 4) % h);
      }
      const tw = s.al * (0.72 + 0.28 * Math.sin(now * 0.0018 + s.ph));
      const useWarm = (i % 3 === 0);
      // Gravity constellation pull & delicate champagne star-links near cursor!
      const dx = mx - sx, dy = my - sy, d2 = dx * dx + dy * dy;
      if (d2 < 14500 && d2 > 4) {
        const dist = Math.sqrt(d2), pull = (1 - dist / 120) * 14;
        sx += (dx / dist) * pull; sy += (dy / dist) * pull;
        if (i % 4 === 0) {
          ctx.strokeStyle = `rgba(${r1},${g1},${b1},${(1 - dist / 120) * 0.28})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(mx, my); ctx.stroke();
        }
      }
      ctx.fillStyle = useWarm ? `rgba(${r1},${g1},${b1},${tw})` : `rgba(${r2},${g2},${b2},${tw * 0.85})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.sz, 0, Math.PI * 2);
      ctx.fill();
    }

    // Expanding champagne gravity-wave ripples on click
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i], age = (now - rp.born) / 950;
      if (age >= 1) { ripples.splice(i, 1); continue; }
      ctx.strokeStyle = `rgba(${r1},${g1},${b1},${(1 - age) * 0.36})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, 14 + age * 150, 0, Math.PI * 2); ctx.stroke();
    }

    // Subtle real-world thematic motifs drifting inside each chapter's cosmos!
    ctx.save();
    ctx.fillStyle = `rgba(${r2},${g2},${b2},0.10)`;
    ctx.strokeStyle = `rgba(${r1},${g1},${b1},0.11)`;
    ctx.font = '500 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    const driftY = Math.sin(t * 2.2) * 14;
    if (smoothChap === 0) {
      // Personal Info: Hong Kong coordinates & subtle skyline bars
      ctx.fillText('22.3193° N · 114.1694° E · HONG KONG', w * 0.5, h * 0.14 + driftY * 0.4);
      const blds = [26, 48, 34, 62, 42, 74, 38, 52, 28];
      blds.forEach((bh, i) => ctx.fillRect(w * 0.5 - 110 + i * 26, h - bh - 12, 16, bh));
    } else if (smoothChap === 1) {
      // Work Experience: subtle QA wireframe cards & checkmarks
      for (let k = 0; k < 3; k++) {
        const rx = w * (0.16 + k * 0.34), ry = h * (0.24 + (k % 2) * 0.44) + driftY;
        ctx.strokeRect(rx - 44, ry - 26, 88, 52);
        ctx.fillText(['QA PASS ✓', 'WEB UPDATE', 'COMMUNITY'][k], rx, ry + 4);
      }
    } else if (smoothChap === 2) {
      // Education: floating mathematical & algorithmic notations
      ['∇L(θ)', 'O(log n)', 'P(A | B)', '∑ xᵢ / n', 'SFU · AI'].forEach((sym, i) => {
        ctx.fillText(sym, w * (0.14 + i * 0.18), h * (0.22 + (i % 2) * 0.54) + Math.sin(t * 2 + i) * 18);
      });
    } else if (smoothChap === 3) {
      // Special Skills: floating code & engine glyphs
      ['{ }', '</>', 'C#', 'Unity 3D', 'Three.js'].forEach((sym, i) => {
        ctx.fillText(sym, w * (0.15 + i * 0.175), h * (0.20 + ((i + 1) % 2) * 0.56) + Math.cos(t * 2 + i) * 16);
      });
    } else if (smoothChap === 4) {
      // Personal Projects: floating firefly spores & subtle forest silhouette
      for (let i = 0; i < 16; i++) {
        const fx = ((i * 97 + now * 0.018) % w), fy = h * 0.72 + Math.sin(now * 0.001 + i) * 60;
        ctx.fillStyle = `rgba(216,190,134,${0.18 + 0.14 * Math.sin(now * 0.003 + i)})`;
        ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (smoothChap === 5) {
      // Achievements: subtle ascending bar rays & milestone tags
      ['MATH', 'PHYSICS', 'UNITY', 'CASE'].forEach((sym, i) => {
        ctx.fillText(sym, w * (0.18 + i * 0.21), h * 0.84 - i * 16 + driftY * 0.5);
      });
    }
    ctx.restore();

    if (!reduced) raf = requestAnimationFrame(draw);
  }

  function start() { if (!raf) raf = requestAnimationFrame(draw); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  start();
  return { resize, start };
}

})();
