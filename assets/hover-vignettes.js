// Unique, Non-Generic Free-Floating Hover Expressions (No repetitive card boxes!)
// Each orbital 3D object expresses its own distinct kinetic/holographic signature on hover.

export function createHoverVignette() {
  const layer = document.createElement('div');
  layer.id = 'hoverFxLayer';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<canvas></canvas>';
  document.body.append(layer);

  const canvas = layer.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, active = -1, hx = 0, hy = 0, raf = 0, born = 0;

  function resize() {
    w = window.innerWidth; h = window.innerHeight;
    const d = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = w * d; canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function draw(now) {
    if (active < 0) { raf = 0; return; }
    const t = (now - born) * 0.001;
    const easeIn = Math.min(1, t / 0.28);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalAlpha = easeIn;

    if (active === 4) {
      // PERSONAL PROJECTS (Laptop): Pure upward holographic projection beam + typing coder hands + floating syntax!
      const beamTop = hy - 150;
      const beam = ctx.createLinearGradient(hx, hy - 10, hx, beamTop);
      beam.addColorStop(0, 'rgba(212, 148, 130, 0.26)');
      beam.addColorStop(1, 'rgba(212, 148, 130, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(hx - 24, hy - 8); ctx.lineTo(hx + 24, hy - 8);
      ctx.lineTo(hx + 108, beamTop); ctx.lineTo(hx - 108, beamTop);
      ctx.closePath(); ctx.fill();

      // Floating code streams & animated typing hands silhouette
      const cols = ['#f4f0e8', '#d8be86', '#d49482', '#9bb8d3'];
      for (let i = 0; i < 5; i++) {
        const lw = 38 + ((i * 37 + Math.floor(t * 24)) % 88);
        ctx.fillStyle = cols[i % cols.length];
        ctx.globalAlpha = easeIn * 0.85;
        ctx.fillRect(hx - 74, beamTop + 26 + i * 14, lw, 3.5);
      }
      // Subtle animated typing hands below code
      const lh = beamTop + 108 + Math.sin(t * 14) * 4;
      const rh = beamTop + 108 + Math.cos(t * 15) * 4;
      ctx.strokeStyle = 'rgba(244, 240, 232, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(hx - 28, lh, 16, 8, -0.2, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(hx + 28, rh, 16, 8, 0.2, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '500 10px Inter, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#d49482';
      ctx.fillText('LIVE PROTOTYPING · UNITY 3D', hx, beamTop + 10);
    } else if (active === 5) {
      // ACHIEVEMENTS (Trophy): Free-floating champagne starburst rays + orbiting serif accolade whispers!
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + t * 0.25;
        const r0 = 38, r1 = 88 + Math.sin(t * 3 + i) * 16;
        ctx.strokeStyle = i % 2 ? 'rgba(216, 190, 134, 0.45)' : 'rgba(244, 240, 232, 0.18)';
        ctx.lineWidth = i % 2 ? 1.4 : 0.8;
        ctx.beginPath(); ctx.moveTo(hx + Math.cos(a) * r0, hy + Math.sin(a) * r0);
        ctx.lineTo(hx + Math.cos(a) * r1, hy + Math.sin(a) * r1); ctx.stroke();
      }
      const words = ['Mathematics', 'Physics', 'Unity 3D', 'Case Study'];
      ctx.font = '400 13px "Playfair Display", Georgia, serif'; ctx.textAlign = 'center';
      words.forEach((word, i) => {
        const a = (i / 4) * Math.PI * 2 + t * 0.45 - 0.6;
        const rx = hx + Math.cos(a) * 116, ry = hy + Math.sin(a) * 86;
        ctx.fillStyle = 'rgba(244, 240, 232, 0.88)';
        ctx.fillText(word, rx, ry);
      });
    } else if (active === 2) {
      // EDUCATION (Book): Free-floating golden astrolabe arcs + drifting mathematical notations!
      ctx.strokeStyle = 'rgba(122, 176, 158, 0.42)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(hx, hy, 78, t * 0.8, t * 0.8 + Math.PI * 1.4); ctx.stroke();
      ctx.strokeStyle = 'rgba(201, 174, 126, 0.35)';
      ctx.beginPath(); ctx.arc(hx, hy, 102, -t * 0.6, -t * 0.6 + Math.PI * 1.2); ctx.stroke();
      const syms = ['∇L(θ)', 'O(log n)', 'P(A|B)', 'AI · SFU'];
      ctx.font = '500 12px Inter, sans-serif'; ctx.textAlign = 'center';
      syms.forEach((sym, i) => {
        const a = (i / 4) * Math.PI * 2 + t * 0.5;
        ctx.fillStyle = i % 2 ? '#c9ae7e' : '#7ab09e';
        ctx.fillText(sym, hx + Math.cos(a) * 108, hy + Math.sin(a) * 76);
      });
    } else if (active === 3) {
      // SPECIAL SKILLS (Toolkit): Kinetic orbiting magnetic satellite tags around the object!
      const tags = ['Python', 'C#', 'Unity 3D', 'Three.js', 'Web'];
      ctx.strokeStyle = 'rgba(166, 149, 196, 0.28)';
      ctx.beginPath(); ctx.ellipse(hx, hy, 118, 68, -0.18, 0, Math.PI * 2); ctx.stroke();
      tags.forEach((tag, i) => {
        const a = (i / tags.length) * Math.PI * 2 + t * 0.72;
        const px = hx + Math.cos(a) * 118, py = hy + Math.sin(a) * 68;
        ctx.fillStyle = 'rgba(10, 12, 18, 0.82)';
        ctx.strokeStyle = 'rgba(166, 149, 196, 0.62)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(px - 32, py - 11, 64, 22, 11); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f4f0e8'; ctx.font = '500 10px Inter, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tag, px, py);
      });
    } else if (active === 1) {
      // WORK EXPERIENCE (Briefcase): Concentric warm amber sonar ripples + floating milestone whispers
      for (let r = 0; r < 3; r++) {
        const rad = 34 + ((t * 48 + r * 36) % 108);
        ctx.strokeStyle = `rgba(200, 162, 113, ${Math.max(0, 1 - rad / 142) * 0.55})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(hx, hy, rad, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.font = '400 12px "Playfair Display", Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#e8dcc6';
      ctx.fillText('Field Notes · Digital QA · Community Care', hx, hy - 86);
    } else {
      // PERSONAL INFO (Profile): Celestial precision astrolabe ring with rotating degree ticks
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(t * 0.35);
      ctx.strokeStyle = 'rgba(155, 184, 211, 0.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0, 0, 88, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 82, Math.sin(a) * 82);
        ctx.lineTo(Math.cos(a) * (i % 6 === 0 ? 96 : 88), Math.sin(a) * (i % 6 === 0 ? 96 : 88));
        ctx.stroke();
      }
      ctx.restore();
      ctx.font = '500 10px Inter, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#9bb8d3';
      ctx.fillText('22.3° N · HONG KONG · AI YEAR 2', hx, hy - 102);
    }

    ctx.restore();
    raf = requestAnimationFrame(draw);
  }

  return {
    show(index, x, y) {
      if (active !== index) { active = index; born = performance.now(); }
      hx = x; hy = y;
      layer.classList.add('is-visible');
      if (!raf) raf = requestAnimationFrame(draw);
    },
    hide() {
      active = -1;
      layer.classList.remove('is-visible');
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    },
  };
}
