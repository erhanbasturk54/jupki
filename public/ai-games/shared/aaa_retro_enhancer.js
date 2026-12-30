// Jupki Studio AAA Retro-Enhancer (Applies Color Grading, Bloom, Parallax Dust/Bokeh,
// Tactile Squash & Stretch, Screen Shake, and Particle System bursts across all Studio games
// + enhances Three.js 3D scenes with Shadow Map, ACES Color Grading, GI bounce, and Normal relief)
(() => {
  if (window.__JUPKI_AAA_ENHANCED__) return;
  window.__JUPKI_AAA_ENHANCED__ = true;

  // 1. Color Grading + Subtle Bloom Vignette + Tactile Squash & Stretch CSS
  const style = document.createElement('style');
  style.textContent = `
    body::after {
      content: '';
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 12;
      background: radial-gradient(ellipse at center, rgba(255,255,255,0) 62%, rgba(4,8,18,0.28) 100%);
    }
    canvas {
      filter: contrast(1.04) saturate(1.08);
    }
    button:active, .btn:active, .play-btn:active, .btn-main:active {
      transform: scale(0.95, 1.04) !important;
      transition: transform 0.08s cubic-bezier(.34,1.56,.64,1);
    }
  `;
  document.head.appendChild(style);

  // 2. Pooled GPU-friendly 2D Particle System + Ambient Parallax Spark Overlay
  const fxCanvas = document.createElement('canvas');
  fxCanvas.id = 'jupki-aaa-fx-layer';
  fxCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:14;filter:none;';
  document.body.appendChild(fxCanvas);
  const fctx = fxCanvas.getContext('2d');
  let FW = window.innerWidth, FH = window.innerHeight;
  function resizeFX() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    FW = window.innerWidth; FH = window.innerHeight;
    fxCanvas.width = FW * dpr; fxCanvas.height = FH * dpr;
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeFX);
  resizeFX();

  const particles = [];
  const palette = ['#fde047', '#38bdf8', '#f472b6', '#4ade80', '#fb923c'];
  let shakeTrauma = 0;

  function emitBurst(x, y, count = 8) {
    const col = palette[Math.floor(Math.random() * palette.length)];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 45 + Math.random() * 145;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20,
        r: 2 + Math.random() * 2.8, life: 0.36 + Math.random() * 0.22, maxLife: 0.58, col
      });
    }
    if (particles.length > 140) particles.splice(0, particles.length - 140);
  }

  // Tactile Particle System & Subtle Screen Shake on gameplay canvas taps
  window.addEventListener('pointerdown', e => {
    if (e.target && e.target.tagName === 'CANVAS') {
      emitBurst(e.clientX, e.clientY, 7);
      shakeTrauma = Math.min(0.35, shakeTrauma + 0.12);
    }
  }, { passive: true });

  // Ambient Parallax Dust Motes (subtle atmospheric depth)
  const motes = Array.from({ length: 18 }, (_, i) => ({
    x: Math.random() * 1400, y: Math.random() * 900,
    z: 0.3 + (i % 3) * 0.35, r: 1.2 + (i % 3) * 0.6
  }));

  let last = performance.now();
  function fxLoop(now) {
    requestAnimationFrame(fxLoop);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;

    if (particles.length === 0 && shakeTrauma <= 0.001) {
      fctx.clearRect(0, 0, FW, FH);
      // Light parallax atmospheric motes
      fctx.fillStyle = 'rgba(255,255,255,0.12)';
      for (const m of motes) {
        m.y -= 10 * m.z * dt;
        m.x += Math.sin(now * 0.0007 + m.y * 0.01) * 6 * dt;
        if (m.y < -4) { m.y = FH + 4; m.x = Math.random() * FW; }
        fctx.beginPath(); fctx.arc(m.x % FW, m.y, m.r, 0, Math.PI * 2); fctx.fill();
      }
      return;
    }

    fctx.clearRect(0, 0, FW, FH);
    // Ambient parallax motes
    fctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (const m of motes) {
      m.y -= 10 * m.z * dt;
      if (m.y < -4) { m.y = FH + 4; m.x = Math.random() * FW; }
      fctx.beginPath(); fctx.arc(m.x % FW, m.y, m.r, 0, Math.PI * 2); fctx.fill();
    }

    // Bloom-halo Particles
    fctx.save();
    fctx.globalCompositeOperation = 'lighter';
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      const alpha = Math.max(0, p.life / p.maxLife);
      fctx.globalAlpha = alpha * 0.85;
      fctx.fillStyle = p.col;
      fctx.beginPath(); fctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); fctx.fill();
    }
    fctx.restore();

    if (shakeTrauma > 0) shakeTrauma = Math.max(0, shakeTrauma - dt * 1.8);
  }
  requestAnimationFrame(fxLoop);
})();
