import { SFX } from './sfx';
import type { GameInstance, GameRuntimeApi } from './engines';

type EngineFactory = (container: HTMLElement, api: GameRuntimeApi) => GameInstance;

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCard(ctx: CanvasRenderingContext2D, W: number, H: number, title: string, subtitle: string, btn: string, accent = '#ffe03b') {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 22, 42, 0.68)';
  ctx.fillRect(0, 0, W, H);
  const cw = 330, ch = 188, cx = (W - cw) / 2, cy = (H - ch) / 2;
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, cx, cy, cw, ch, 22);
  ctx.fill();
  ctx.fillStyle = '#0d223b';
  ctx.font = '900 25px ui-rounded, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, W / 2, cy + 54);
  ctx.fillStyle = '#4e7399';
  ctx.font = '700 14px ui-rounded, system-ui, sans-serif';
  subtitle.split('\n').forEach((line, i) => ctx.fillText(line, W / 2, cy + 86 + i * 22));
  const bw = 194, bh = 44, bx = (W - bw) / 2, by = cy + ch - 58;
  ctx.fillStyle = accent;
  roundRect(ctx, bx, by, bw, bh, 14);
  ctx.fill();
  ctx.fillStyle = accent === '#ffe03b' ? '#0d223b' : '#ffffff';
  ctx.font = '900 15px ui-rounded, system-ui, sans-serif';
  ctx.fillText(btn, W / 2, by + 27);
  ctx.restore();
}

function makeStage(container: HTMLElement, W = 640, H = 420) {
  container.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;
  function getPos(evt: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / W, rect.height / H);
    const ox = (rect.width - W * scale) / 2;
    const oy = (rect.height - H * scale) / 2;
    return { x: (evt.clientX - rect.left - ox) / scale, y: (evt.clientY - rect.top - oy) / scale };
  }
  return { canvas, ctx, W, H, getPos };
}

export const POPULAR_PACK_A: Record<string, EngineFactory> = {
  /* ==================== 1. SUBWAY DASH (3-Lane 3D Runner) ==================== */
  subway(container, api) {
    const { canvas, ctx, W, H } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;

    interface Obs { lane: number; z: number; kind: 'train' | 'low' | 'high'; color: string; }
    interface Coin { lane: number; z: number; collected: boolean; }

    let state: 'playing' | 'over' = 'playing';
    let lane = 1, visualLane = 1;
    let jumpY = 0, jumpVy = 0, rollTimer = 0;
    let speed = 1.05, dist = 0, coins = 0, score = 0;
    let obs: Obs[] = [];
    let coinList: Coin[] = [];
    let spawnCd = 0.65, coinCd = 0.25, railScroll = 0;
    let touchStart: { x: number; y: number } | null = null;

    function reset() {
      state = 'playing';
      lane = 1; visualLane = 1;
      jumpY = 0; jumpVy = 0; rollTimer = 0;
      speed = 1.05; dist = 0; coins = 0; score = 0;
      obs = []; coinList = [];
      spawnCd = 0.7; coinCd = 0.3; railScroll = 0;
      api.onScore(0);
    }

    function moveLeft() { if (lane > 0) { lane--; SFX.play('click'); } }
    function moveRight() { if (lane < 2) { lane++; SFX.play('click'); } }
    function doJump() {
      if (jumpY <= 1) { jumpVy = 420; rollTimer = 0; SFX.play('jump'); }
    }
    function doRoll() {
      if (jumpY > 4) jumpVy = -520;
      rollTimer = 0.55;
      SFX.play('click');
    }

    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyW', 'KeyS'].includes(e.code)) e.preventDefault();
      if (state === 'over') { if (e.code === 'Space' || e.code === 'Enter') reset(); return; }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') moveLeft();
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') moveRight();
      else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') doJump();
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') doRoll();
    };

    const onPtrDown = (e: PointerEvent) => {
      e.preventDefault();
      if (state === 'over') { reset(); return; }
      touchStart = { x: e.clientX, y: e.clientY };
    };
    const onPtrUp = (e: PointerEvent) => {
      if (!touchStart || state !== 'playing') return;
      const dx = e.clientX - touchStart.x;
      const dy = e.clientY - touchStart.y;
      touchStart = null;
      if (Math.hypot(dx, dy) < 16) { doJump(); return; }
      if (Math.abs(dx) > Math.abs(dy)) { if (dx < 0) moveLeft(); else moveRight(); }
      else { if (dy < 0) doJump(); else doRoll(); }
    };

    window.addEventListener('keydown', onKey);
    canvas.addEventListener('pointerdown', onPtrDown);
    window.addEventListener('pointerup', onPtrUp);

    // Perspective projector: z in [0 (camera/player), 1 (horizon)]
    const HORIZON_Y = 128;
    const BASE_Y = 392;
    function project(laneFloat: number, z: number) {
      const p = Math.pow(1 - z, 1.55); // 0 at horizon, 1 at player
      const y = HORIZON_Y + (BASE_Y - HORIZON_Y) * p;
      const spread = 32 + 135 * p;
      const x = W / 2 + (laneFloat - 1) * spread;
      const scale = 0.16 + 0.84 * p;
      return { x, y, scale, p };
    }

    function update(dt: number) {
      if (state !== 'playing') return;
      speed = Math.min(2.15, 1.05 + dist * 0.00055);
      dist += speed * dt * 52;
      railScroll = (railScroll + speed * dt * 2.4) % 1;
      score = Math.floor(dist) + coins * 15;
      api.onScore(score);

      visualLane += (lane - visualLane) * Math.min(1, dt * 16);
      if (jumpY > 0 || jumpVy !== 0) {
        jumpVy -= 1280 * dt;
        jumpY += jumpVy * dt;
        if (jumpY <= 0) { jumpY = 0; jumpVy = 0; }
      }
      if (rollTimer > 0) rollTimer = Math.max(0, rollTimer - dt);

      spawnCd -= dt;
      if (spawnCd <= 0) {
        spawnCd = Math.max(0.46, 1.05 - (speed - 1) * 0.42);
        const lanes = [0, 1, 2].sort(() => Math.random() - 0.5);
        const count = Math.random() < 0.42 ? 2 : 1;
        const colors = ['#ef4444', '#2563eb', '#eab308', '#16a34a'];
        for (let i = 0; i < count; i++) {
          const r = Math.random();
          const kind: Obs['kind'] = r < 0.52 ? 'train' : r < 0.78 ? 'low' : 'high';
          obs.push({ lane: lanes[i], z: 1.0, kind, color: colors[Math.floor(Math.random() * colors.length)] });
        }
      }

      coinCd -= dt;
      if (coinCd <= 0) {
        coinCd = 0.75;
        const cl = Math.floor(Math.random() * 3);
        for (let i = 0; i < 4; i++) coinList.push({ lane: cl, z: 0.96 + i * 0.055, collected: false });
      }

      for (let i = obs.length - 1; i >= 0; i--) {
        const o = obs[i];
        o.z -= speed * dt * (o.kind === 'train' ? 0.58 : 0.48);
        if (o.z < -0.14) { obs.splice(i, 1); continue; }
        // Player sits at z ≈ 0.08
        if (o.z < 0.14 && o.z > 0.01 && Math.abs(visualLane - o.lane) < 0.44) {
          const clearedLow = o.kind === 'low' && jumpY > 28;
          const clearedHigh = o.kind === 'high' && rollTimer > 0;
          if (!clearedLow && !clearedHigh) {
            state = 'over';
            SFX.play('over');
            api.onGameOver?.(score);
            return;
          }
        }
      }

      for (let i = coinList.length - 1; i >= 0; i--) {
        const c = coinList[i];
        c.z -= speed * dt * 0.48;
        if (c.z < -0.1) { coinList.splice(i, 1); continue; }
        if (!c.collected && c.z < 0.14 && c.z > 0.01 && Math.abs(visualLane - c.lane) < 0.48) {
          c.collected = true;
          coins++;
          SFX.play('score');
        }
      }
    }

    function draw() {
      // Vibrant sunset city sky
      const sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y + 20);
      sky.addColorStop(0, '#0284c7');
      sky.addColorStop(1, '#bae6fd');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, HORIZON_Y + 20);

      // City skyline silhouettes
      ctx.fillStyle = '#38bdf8';
      const bldgs = [30, 88, 155, 220, 390, 455, 520, 580];
      bldgs.forEach((bx, idx) => {
        const bh = 42 + (idx % 3) * 22;
        ctx.fillRect(bx, HORIZON_Y - bh, 46, bh + 6);
      });

      // Gravel bed
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, HORIZON_Y, W, H - HORIZON_Y);

      // 3 Track beds + rails + ties
      for (let l = 0; l < 3; l++) {
        const top = project(l, 1);
        const bot = project(l, 0);
        const tw = 24, bw = 118;
        ctx.fillStyle = l === 1 ? '#475569' : '#3f4f66';
        ctx.beginPath();
        ctx.moveTo(top.x - tw / 2, top.y);
        ctx.lineTo(top.x + tw / 2, top.y);
        ctx.lineTo(bot.x + bw / 2, bot.y);
        ctx.lineTo(bot.x - bw / 2, bot.y);
        ctx.closePath();
        ctx.fill();

        // Steel rails
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2.5;
        [-0.36, 0.36].forEach((off) => {
          ctx.beginPath();
          ctx.moveTo(top.x + tw * off, top.y);
          ctx.lineTo(bot.x + bw * off, bot.y);
          ctx.stroke();
        });
      }

      // Scrolling sleepers
      for (let i = 0; i < 10; i++) {
        const z = ((i / 10) + (1 - railScroll * 0.1)) % 1;
        const left = project(0, z), right = project(2, z);
        ctx.strokeStyle = 'rgba(15,23,42,0.35)';
        ctx.lineWidth = 1.5 + (1 - z) * 4;
        ctx.beginPath();
        ctx.moveTo(left.x - 45 * left.scale, left.y);
        ctx.lineTo(right.x + 45 * right.scale, right.y);
        ctx.stroke();
      }

      // Draw sorted coins & obstacles far-to-near
      const drawables: { z: number; draw: () => void }[] = [];
      for (const c of coinList) {
        if (c.collected || c.z > 1 || c.z < 0) continue;
        drawables.push({
          z: c.z,
          draw: () => {
            const p = project(c.lane, c.z);
            const r = 13 * p.scale;
            ctx.fillStyle = '#facc15';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = Math.max(1, 2.5 * p.scale);
            ctx.beginPath(); ctx.arc(p.x, p.y - 24 * p.scale, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          },
        });
      }
      for (const o of obs) {
        if (o.z > 1 || o.z < -0.05) continue;
        drawables.push({
          z: o.z,
          draw: () => {
            const p = project(o.lane, Math.max(0, o.z));
            const s = p.scale;
            if (o.kind === 'train') {
              const tw = 96 * s, th = 112 * s;
              ctx.fillStyle = o.color;
              roundRect(ctx, p.x - tw / 2, p.y - th, tw, th, 10 * s);
              ctx.fill();
              // Roof highlight
              ctx.fillStyle = 'rgba(255,255,255,0.22)';
              roundRect(ctx, p.x - tw * 0.44, p.y - th + 4 * s, tw * 0.88, 18 * s, 5 * s);
              ctx.fill();
              // Windshield
              ctx.fillStyle = '#0f172a';
              roundRect(ctx, p.x - tw * 0.36, p.y - th * 0.72, tw * 0.72, th * 0.28, 5 * s);
              ctx.fill();
              // Glowing headlights
              ctx.fillStyle = '#fef08a';
              ctx.beginPath();
              ctx.arc(p.x - tw * 0.28, p.y - th * 0.24, 7 * s, 0, Math.PI * 2);
              ctx.arc(p.x + tw * 0.28, p.y - th * 0.24, 7 * s, 0, Math.PI * 2);
              ctx.fill();
            } else if (o.kind === 'low') {
              const bw = 96 * s, bh = 38 * s;
              ctx.fillStyle = '#f97316';
              roundRect(ctx, p.x - bw / 2, p.y - bh, bw, bh * 0.55, 5 * s);
              ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(p.x - bw * 0.35, p.y - bh + 4 * s, bw * 0.2, bh * 0.35);
              ctx.fillRect(p.x + bw * 0.15, p.y - bh + 4 * s, bw * 0.2, bh * 0.35);
              ctx.fillStyle = '#94a3b8';
              ctx.fillRect(p.x - bw * 0.42, p.y - bh * 0.45, 7 * s, bh * 0.45);
              ctx.fillRect(p.x + bw * 0.42 - 7 * s, p.y - bh * 0.45, 7 * s, bh * 0.45);
            } else {
              // High overhead barrier (Roll under!)
              const bw = 100 * s, bh = 95 * s;
              ctx.fillStyle = '#64748b';
              ctx.fillRect(p.x - bw * 0.45, p.y - bh, 8 * s, bh);
              ctx.fillRect(p.x + bw * 0.45 - 8 * s, p.y - bh, 8 * s, bh);
              ctx.fillStyle = '#ef4444';
              roundRect(ctx, p.x - bw / 2, p.y - bh, bw, 36 * s, 6 * s);
              ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.font = `900 ${Math.max(8, Math.round(14 * s))}px ui-rounded, system-ui, sans-serif`;
              ctx.textAlign = 'center';
              ctx.fillText('ROLL ▼', p.x, p.y - bh + 23 * s);
            }
          },
        });
      }
      drawables.sort((a, b) => b.z - a.z);
      drawables.forEach((d) => d.draw());

      // Runner character at z = 0.08
      const rp = project(visualLane, 0.08);
      const isRoll = rollTimer > 0;
      const bodyH = isRoll ? 26 : 56;
      const py = rp.y - jumpY * 0.72;
      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y - 2, Math.max(10, 22 - jumpY * 0.08), 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Hoodie + cap
      ctx.fillStyle = '#0ea5e9';
      roundRect(ctx, rp.x - 18, py - bodyH, 36, bodyH - 8, 12);
      ctx.fill();
      ctx.fillStyle = '#ffe03b';
      ctx.beginPath();
      ctx.arc(rp.x, py - bodyH - (isRoll ? 4 : 11), isRoll ? 13 : 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff385c';
      roundRect(ctx, rp.x - 15, py - bodyH - (isRoll ? 14 : 24), 30, 10, 5);
      ctx.fill();

      // HUD
      ctx.fillStyle = 'rgba(15,23,42,0.68)';
      roundRect(ctx, 14, 12, 178, 34, 14);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 15px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`★ ${score}  ·  ● ${coins}`, 26, 34);

      ctx.fillStyle = 'rgba(15,23,42,0.55)';
      roundRect(ctx, W - 214, 12, 200, 34, 14);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '800 12px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('←→ Lanes · ↑ Jump · ↓ Roll', W - 114, 33);

      if (state === 'over') {
        drawCard(ctx, W, H, 'Busted!', `Score: ${score} · Coins: ${coins}\nBest: ${Math.max(score, api.getBest())}`, '↻ RUN AGAIN', '#ff385c');
      }
    }

    function loop(ts: number) {
      const dt = Math.min(0.05, (ts - (lastT || ts)) / 1000);
      lastT = ts; update(dt); draw();
      raf = requestAnimationFrame(loop);
    }

    reset();
    raf = requestAnimationFrame(loop);
    return {
      restart: reset,
      unmount() {
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onKey);
        canvas.removeEventListener('pointerdown', onPtrDown);
        window.removeEventListener('pointerup', onPtrUp);
      },
    };
  },

  /* ==================== 2. MOTO STUNT (Moto X3M Dirt Bike Physics) ==================== */
  moto(container, api) {
    const { canvas, ctx, W, H, getPos } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;

    interface StuntCourse { name: string; pts: [number, number][]; boosts: number[]; finishX: number; }
    const COURSES: StuntCourse[] = [
      {
        name: '1 · Desert Dunes', finishX: 1850, boosts: [420, 1180],
        pts: [[-100, 325], [260, 325], [460, 295], [640, 232], [750, 232], [890, 315], [1160, 315], [1340, 238], [1480, 295], [1660, 310], [2100, 310]],
      },
      {
        name: '2 · Mega Backflip', finishX: 2050, boosts: [360, 1020, 1520],
        pts: [[-100, 330], [280, 330], [490, 250], [560, 225], [790, 320], [1000, 320], [1200, 230], [1300, 225], [1500, 315], [1710, 255], [1860, 305], [2300, 305]],
      },
      {
        name: '3 · Canyon Peaks', finishX: 2180, boosts: [340, 880, 1460],
        pts: [[-100, 330], [250, 330], [430, 240], [580, 295], [760, 220], [920, 310], [1140, 240], [1320, 315], [1540, 220], [1740, 295], [1940, 265], [2420, 295]],
      },
    ];

    let courseIdx = 0;
    let bike = { x: 90, y: 270, vx: 0, vy: 0, angle: 0, omega: 0, grounded: false, airRot: 0, spin: 0 };
    let flips = 0, score = 0, state: 'playing' | 'crashed' | 'win' = 'playing';
    let popup = { text: '', timer: 0 };
    let camX = 0;
    let gas = false, brake = false, leanL = false, leanR = false;
    let ptrMap = new Map<number, 'gas' | 'back'>();
    let sparks: { x: number; y: number; vx: number; vy: number; life: number; c: string }[] = [];

    function terrainAt(x: number): { y: number; slope: number } {
      const pts = COURSES[courseIdx].pts;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
        if (x >= x1 && x <= x2) {
          const t = (x - x1) / Math.max(1, x2 - x1);
          return { y: y1 + (y2 - y1) * t, slope: Math.atan2(y2 - y1, x2 - x1) };
        }
      }
      const last = pts[pts.length - 1];
      return { y: last[1], slope: 0 };
    }

    function loadCourse(idx: number) {
      courseIdx = idx;
      bike = { x: 90, y: 280, vx: 0, vy: 0, angle: 0, omega: 0, grounded: false, airRot: 0, spin: 0 };
      flips = 0; state = 'playing'; camX = 0; sparks = [];
      popup = { text: '', timer: 0 };
    }

    function resetAll() {
      score = 0;
      api.onScore(0);
      loadCourse(0);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) e.preventDefault();
      if (e.code === 'KeyR') { loadCourse(courseIdx); return; }
      if (state === 'crashed' && (e.code === 'Space' || e.code === 'Enter')) { loadCourse(courseIdx); return; }
      if (state === 'win' && (e.code === 'Space' || e.code === 'Enter')) { loadCourse((courseIdx + 1) % COURSES.length); return; }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') gas = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') brake = true;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') leanL = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { leanR = true; gas = true; }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') gas = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') brake = false;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') leanL = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { leanR = false; gas = false; }
    };
    const onPtrDown = (e: PointerEvent) => {
      e.preventDefault();
      if (state === 'crashed') { loadCourse(courseIdx); return; }
      if (state === 'win') { loadCourse((courseIdx + 1) % COURSES.length); return; }
      const p = getPos(e);
      ptrMap.set(e.pointerId, p.x >= W * 0.45 ? 'gas' : 'back');
      gas = Array.from(ptrMap.values()).includes('gas');
      leanL = Array.from(ptrMap.values()).includes('back');
    };
    const onPtrUp = (e: PointerEvent) => {
      ptrMap.delete(e.pointerId);
      gas = Array.from(ptrMap.values()).includes('gas');
      leanL = Array.from(ptrMap.values()).includes('back');
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPtrDown);
    window.addEventListener('pointerup', onPtrUp);

    function update(dt: number) {
      if (popup.timer > 0) popup.timer = Math.max(0, popup.timer - dt);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vy += 420 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
        if (s.life <= 0) sparks.splice(i, 1);
      }
      if (state !== 'playing') return;

      const course = COURSES[courseIdx];
      bike.vy += 760 * dt;
      bike.x += bike.vx * dt;
      bike.y += bike.vy * dt;
      bike.spin += bike.vx * dt * 0.08;

      const g = terrainAt(bike.x);
      const wheelBottom = bike.y + 22;

      if (wheelBottom >= g.y) {
        // Check landing flip bonus or crash!
        const normAng = Math.atan2(Math.sin(bike.angle - g.slope), Math.cos(bike.angle - g.slope));
        if (!bike.grounded && Math.abs(normAng) > 1.75) {
          state = 'crashed';
          SFX.play('over');
          for (let i = 0; i < 20; i++) sparks.push({ x: bike.x, y: bike.y, vx: (Math.random() - 0.5) * 260, vy: -80 - Math.random() * 160, life: 0.65, c: '#f97316' });
          if (score > 0) api.onGameOver?.(score);
          return;
        }
        if (!bike.grounded && Math.abs(bike.airRot) > Math.PI * 1.55) {
          const count = Math.max(1, Math.round(Math.abs(bike.airRot) / (Math.PI * 2)));
          flips += count;
          const pts = count * 150;
          score += pts;
          api.onScore(score);
          popup = { text: `${count > 1 ? count + 'x ' : ''}STUNT FLIP! +${pts}`, timer: 1.2 };
          SFX.play('win');
        }
        bike.airRot = 0;
        bike.grounded = true;
        bike.y = g.y - 22;
        if (bike.vy > 0) bike.vy = 0;
        // Align smoothly to terrain slope unless doing wheelie
        bike.angle += (g.slope - bike.angle) * Math.min(1, dt * 11);
        bike.omega *= 0.7;

        const accel = (gas ? 420 : 0) - (brake ? 320 : 0);
        bike.vx += (accel + Math.sin(g.slope) * 240) * dt;
        bike.vx = Math.max(-140, Math.min(440, bike.vx * Math.pow(0.985, dt * 60)));

        // Boost pads!
        for (const bx of course.boosts) {
          if (Math.abs(bike.x - bx) < 28 && bike.vx > 80) {
            bike.vx = Math.max(bike.vx, 455);
            bike.vy = -210;
            bike.grounded = false;
            SFX.play('jump');
            for (let i = 0; i < 8; i++) sparks.push({ x: bike.x - 14, y: bike.y + 18, vx: -120 - Math.random() * 80, vy: -40 - Math.random() * 60, life: 0.35, c: '#fde047' });
          }
        }
      } else {
        bike.grounded = false;
        const rotInput = (leanR ? 1 : 0) - (leanL ? 1 : 0);
        bike.omega += rotInput * 13 * dt;
        bike.omega = Math.max(-6.8, Math.min(6.8, bike.omega * Math.pow(0.96, dt * 60)));
        bike.angle += bike.omega * dt;
        bike.airRot += bike.omega * dt;
      }

      if (bike.x >= course.finishX) {
        score += 200;
        api.onScore(score);
        api.onGameOver?.(score);
        state = 'win';
        SFX.play('win');
      }

      camX += (Math.max(-30, bike.x - 190 + bike.vx * 0.25) - camX) * Math.min(1, dt * 6);
    }

    function draw() {
      const course = COURSES[courseIdx];
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#f97316');
      sky.addColorStop(0.55, '#fdba74');
      sky.addColorStop(1, '#fef3c7');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Desert sun
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath(); ctx.arc(520, 78, 36, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(-camX, 0);

      // Terrain fill
      ctx.fillStyle = '#9a3412';
      ctx.beginPath();
      ctx.moveTo(course.pts[0][0], H + 80);
      course.pts.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(course.pts[course.pts.length - 1][0], H + 80);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      course.pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();

      // Boost chevrons
      for (const bx of course.boosts) {
        const g = terrainAt(bx);
        ctx.save();
        ctx.translate(bx, g.y - 4);
        ctx.rotate(g.slope);
        ctx.fillStyle = '#fde047';
        roundRect(ctx, -24, -6, 48, 8, 4);
        ctx.fill();
        ctx.restore();
      }

      // Finish arch
      const fg = terrainAt(course.finishX);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(course.finishX - 4, fg.y - 104, 8, 104);
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, course.finishX - 4, fg.y - 110, 48, 32, 4);
      ctx.fill();
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#fff' : '#0f172a';
        ctx.fillRect(course.finishX - 1 + c * 10, fg.y - 107 + r * 9, 10, 9);
      }

      // Dirt Bike + Rider
      ctx.save();
      ctx.translate(bike.x, bike.y);
      ctx.rotate(bike.angle);
      // Wheels
      [-22, 22].forEach((wx) => {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(wx, 12, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath(); ctx.arc(wx, 12, 6, 0, Math.PI * 2); ctx.fill();
      });
      // Neon green motocross frame
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-22, 12); ctx.lineTo(-4, -6); ctx.lineTo(14, -10); ctx.lineTo(22, 12);
      ctx.moveTo(-4, -6); ctx.lineTo(10, 6);
      ctx.stroke();
      // Rider + helmet
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, -10, -24, 16, 18, 6); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(0, -30, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      roundRect(ctx, 2, -33, 9, 6, 2); ctx.fill();
      ctx.restore();

      sparks.forEach((s) => { ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x, s.y, 3.5, 0, Math.PI * 2); ctx.fill(); });
      ctx.restore();

      // HUD
      ctx.fillStyle = 'rgba(15,23,42,0.62)';
      roundRect(ctx, 14, 12, 152, 34, 14); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.font = '900 15px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`★ ${score} · Flips ${flips}`, 24, 34);

      ctx.fillStyle = 'rgba(15,23,42,0.58)';
      roundRect(ctx, W / 2 - 96, 12, 192, 34, 14); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 13px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(course.name, W / 2, 33);

      // Pedals
      if (state === 'playing') {
        ctx.fillStyle = leanL ? 'rgba(239,68,68,0.88)' : 'rgba(15,23,42,0.45)';
        roundRect(ctx, 16, H - 58, 96, 42, 12); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '900 12px ui-rounded, system-ui, sans-serif';
        ctx.fillText('↺ FLIP', 64, H - 33);

        ctx.fillStyle = gas ? 'rgba(34,197,94,0.9)' : 'rgba(15,23,42,0.45)';
        roundRect(ctx, W - 112, H - 58, 96, 42, 12); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillText('GAS ▶', W - 64, H - 33);
      }

      if (popup.timer > 0) {
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.font = '900 24px ui-rounded, system-ui, sans-serif';
        ctx.strokeText(popup.text, W / 2, 92);
        ctx.fillText(popup.text, W / 2, 92);
      }

      if (state === 'crashed') {
        drawCard(ctx, W, H, 'Wipeout!', `Score: ${score} · Flips: ${flips}\nHold ← mid-air to pull off Backflips!`, '↻ RETRY COURSE', '#f97316');
      } else if (state === 'win') {
        drawCard(ctx, W, H, 'COURSE CLEAR! 🏁', `Score: ${score} · Flips: ${flips}\nBest: ${Math.max(score, api.getBest())}`, 'NEXT COURSE ▶', '#22c55e');
      }
    }

    function loop(ts: number) {
      const dt = Math.min(0.04, (ts - (lastT || ts)) / 1000);
      lastT = ts; update(dt); draw();
      raf = requestAnimationFrame(loop);
    }

    resetAll();
    raf = requestAnimationFrame(loop);
    return {
      restart: () => loadCourse(courseIdx),
      unmount() {
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        canvas.removeEventListener('pointerdown', onPtrDown);
        window.removeEventListener('pointerup', onPtrUp);
      },
    };
  },

  /* ==================== 3. SLITHER ARENA (Slither.io Neon Worms) ==================== */
  slither(container, api) {
    const { canvas, ctx, W, H, getPos } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;

    const WORLD = 1400;
    interface Orb { x: number; y: number; r: number; c: string; val: number; }
    interface Worm {
      name: string; color: string; headColor: string; isPlayer: boolean;
      angle: number; targetAngle: number; speed: number; boost: boolean;
      mass: number; segs: { x: number; y: number }[]; aiTimer: number;
    }

    const PALETTE = ['#38bdf8', '#f43f5e', '#facc15', '#22c55e', '#c084fc', '#fb923c'];
    let worms: Worm[] = [];
    let orbs: Orb[] = [];
    let mouse = { x: W * 0.7, y: H * 0.5 };
    let boosting = false;
    let state: 'playing' | 'over' = 'playing';
    let score = 0;

    function makeWorm(name: string, x: number, y: number, color: string, isPlayer: boolean, len = 18): Worm {
      const segs = [];
      for (let i = 0; i < len; i++) segs.push({ x: x - i * 6, y });
      return {
        name, color, headColor: '#ffffff', isPlayer,
        angle: 0, targetAngle: 0, speed: 148, boost: false,
        mass: len, segs, aiTimer: 0.4,
      };
    }

    function spawnOrbs(n: number) {
      for (let i = 0; i < n; i++) {
        orbs.push({
          x: 60 + Math.random() * (WORLD - 120),
          y: 60 + Math.random() * (WORLD - 120),
          r: 4 + Math.random() * 3.5,
          c: PALETTE[Math.floor(Math.random() * PALETTE.length)],
          val: 1,
        });
      }
    }

    function reset() {
      worms = [makeWorm('YOU', WORLD / 2, WORLD / 2, '#00e5ff', true, 16)];
      const names = ['Viper', 'Neon', 'Blaze', 'Nova', 'Zed', 'Bolt'];
      for (let i = 0; i < 6; i++) {
        worms.push(makeWorm(
          names[i],
          150 + Math.random() * (WORLD - 300),
          150 + Math.random() * (WORLD - 300),
          PALETTE[(i + 1) % PALETTE.length],
          false,
          14 + Math.floor(Math.random() * 14)
        ));
      }
      orbs = [];
      spawnOrbs(180);
      boosting = false;
      state = 'playing';
      score = 0;
      api.onScore(0);
    }

    const onMove = (e: PointerEvent) => { mouse = getPos(e); };
    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      if (state === 'over') { reset(); return; }
      mouse = getPos(e);
      boosting = true;
    };
    const onUp = () => { boosting = false; };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.code === 'Space') { e.preventDefault(); if (state === 'over') reset(); else boosting = true; }
    };
    const onKeyUp = (e: KeyboardEvent) => { if (e.code === 'Space') boosting = false; };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    function killWorm(w: Worm) {
      // Burst into glowing loot orbs!
      for (let i = 0; i < w.segs.length; i += 2) {
        orbs.push({ x: w.segs[i].x + (Math.random() - 0.5) * 10, y: w.segs[i].y + (Math.random() - 0.5) * 10, r: 7.5, c: w.color, val: 3 });
      }
      if (w.isPlayer) {
        state = 'over';
        SFX.play('over');
        api.onGameOver?.(score);
      } else {
        // Respawn AI snake elsewhere
        const rx = 160 + Math.random() * (WORLD - 320);
        const ry = 160 + Math.random() * (WORLD - 320);
        const nw = makeWorm(w.name, rx, ry, w.color, false, 15);
        w.segs = nw.segs; w.mass = nw.mass; w.angle = Math.random() * Math.PI * 2;
      }
    }

    function update(dt: number) {
      if (state !== 'playing') return;
      const player = worms[0];
      player.targetAngle = Math.atan2(mouse.y - H / 2, mouse.x - W / 2);
      player.boost = boosting && player.mass > 12;

      for (const w of worms) {
        if (!w.isPlayer) {
          w.aiTimer -= dt;
          if (w.aiTimer <= 0) {
            w.aiTimer = 0.4 + Math.random() * 0.7;
            const h = w.segs[0];
            if (h.x < 140 || h.x > WORLD - 140 || h.y < 140 || h.y > WORLD - 140) {
              w.targetAngle = Math.atan2(WORLD / 2 - h.y, WORLD / 2 - h.x);
            } else {
              // Seek nearby big orb
              let bestO: Orb | null = null, bestD = 260;
              for (const o of orbs) {
                const d = Math.hypot(o.x - h.x, o.y - h.y);
                if (d < bestD) { bestD = d; bestO = o; }
              }
              w.targetAngle = bestO ? Math.atan2(bestO.y - h.y, bestO.x - h.x) : w.angle + (Math.random() - 0.5) * 1.4;
            }
          }
        }

        // Smooth turn
        const diff = Math.atan2(Math.sin(w.targetAngle - w.angle), Math.cos(w.targetAngle - w.angle));
        w.angle += Math.max(-4.8 * dt, Math.min(4.8 * dt, diff));
        const spd = w.boost ? 235 : 145;
        if (w.boost) w.mass = Math.max(12, w.mass - dt * 2.5);

        const head = w.segs[0];
        const nx = head.x + Math.cos(w.angle) * spd * dt;
        const ny = head.y + Math.sin(w.angle) * spd * dt;
        w.segs.unshift({ x: nx, y: ny });
        const maxLen = Math.floor(w.mass * 2.2);
        while (w.segs.length > maxLen) w.segs.pop();

        // Arena wall collision
        if (nx < 16 || nx > WORLD - 16 || ny < 16 || ny > WORLD - 16) {
          killWorm(w);
          if (w.isPlayer) return;
          continue;
        }

        // Eat orbs
        for (let i = orbs.length - 1; i >= 0; i--) {
          const o = orbs[i];
          if (Math.hypot(nx - o.x, ny - o.y) < 16 + o.r) {
            w.mass += o.val * 0.55;
            if (w.isPlayer) {
              score = Math.floor((w.mass - 16) * 10);
              api.onScore(score);
              SFX.play('pop', o.val);
            }
            orbs.splice(i, 1);
          }
        }
      }

      if (orbs.length < 150) spawnOrbs(25);

      // Head-to-body collisions between worms
      for (const a of worms) {
        const ah = a.segs[0];
        for (const b of worms) {
          if (a === b) continue;
          for (let i = 2; i < b.segs.length; i += 2) {
            if (Math.hypot(ah.x - b.segs[i].x, ah.y - b.segs[i].y) < 13) {
              if (!a.isPlayer && b.isPlayer) {
                score += 60;
                api.onScore(score);
                SFX.play('win');
              }
              killWorm(a);
              if (a.isPlayer) return;
              break;
            }
          }
        }
      }
    }

    function draw() {
      const p = worms[0].segs[0];
      const camX = p.x - W / 2;
      const camY = p.y - H / 2;

      ctx.fillStyle = '#071326';
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.translate(-camX, -camY);

      // Hex/dot neon grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      const startX = Math.max(0, Math.floor(camX / 48) * 48);
      const startY = Math.max(0, Math.floor(camY / 48) * 48);
      for (let x = startX; x <= Math.min(WORLD, camX + W + 48); x += 48) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, WORLD); ctx.stroke();
      }
      for (let y = startY; y <= Math.min(WORLD, camY + H + 48); y += 48) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WORLD, y); ctx.stroke();
      }

      // Red glowing arena boundary
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, WORLD - 8, WORLD - 8);

      // Glowing orbs
      for (const o of orbs) {
        if (o.x < camX - 20 || o.x > camX + W + 20 || o.y < camY - 20 || o.y > camY + H + 20) continue;
        ctx.fillStyle = o.c;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
      }

      // Draw worms
      for (const w of worms) {
        const rad = Math.min(16, 8.5 + w.mass * 0.08);
        for (let i = w.segs.length - 1; i >= 0; i -= 2) {
          const s = w.segs[i];
          ctx.fillStyle = i % 4 === 0 ? w.color : 'rgba(255,255,255,0.85)';
          if (i > 0) ctx.fillStyle = w.color;
          ctx.beginPath(); ctx.arc(s.x, s.y, rad, 0, Math.PI * 2); ctx.fill();
          if (w.boost && i % 6 === 0) {
            ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.stroke();
          }
        }
        // Eyes on head
        const h = w.segs[0];
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(w.angle);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(4, -4.5, 3.6, 0, Math.PI * 2); ctx.arc(4, 4.5, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(5.5, -4.5, 1.8, 0, Math.PI * 2); ctx.arc(5.5, 4.5, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Top-left Score pill
      ctx.fillStyle = 'rgba(15,23,42,0.72)';
      roundRect(ctx, 14, 12, 168, 34, 14); ctx.fill();
      ctx.fillStyle = '#00e5ff';
      ctx.font = '900 14px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`★ ${score} · Len ${Math.floor(worms[0].mass)}`, 24, 34);

      // Mini top-right live Arena Leaderboard
      const top = [...worms].sort((a, b) => b.mass - a.mass).slice(0, 4);
      ctx.fillStyle = 'rgba(15,23,42,0.65)';
      roundRect(ctx, W - 146, 12, 132, 92, 12); ctx.fill();
      ctx.font = '800 11px ui-rounded, system-ui, sans-serif';
      top.forEach((w, idx) => {
        ctx.fillStyle = w.isPlayer ? '#fde047' : '#cbd5e1';
        ctx.textAlign = 'left';
        ctx.fillText(`${idx + 1}. ${w.name}`, W - 136, 32 + idx * 19);
        ctx.textAlign = 'right';
        ctx.fillText(`${Math.floor(w.mass)}`, W - 24, 32 + idx * 19);
      });

      if (state === 'over') {
        drawCard(ctx, W, H, 'Snake Crushed!', `Score: ${score} · Best: ${Math.max(score, api.getBest())}\nHold Click or Space to Turbo Boost!`, '↻ PLAY AGAIN', '#00e5ff');
      }
    }

    function loop(ts: number) {
      const dt = Math.min(0.05, (ts - (lastT || ts)) / 1000);
      lastT = ts; update(dt); draw();
      raf = requestAnimationFrame(loop);
    }

    reset();
    raf = requestAnimationFrame(loop);
    return {
      restart: reset,
      unmount() {
        cancelAnimationFrame(raf);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
      },
    };
  },

  /* ==================== 4. HOLE RUSH (Hole.io City Swallower) ==================== */
  hole(container, api) {
    const { canvas, ctx, W, H, getPos } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;

    const MAP = 1100;
    interface Prop { x: number; y: number; r: number; h: number; color: string; top: string; kind: 'cone' | 'tree' | 'car' | 'house'; eaten: boolean; }
    interface HoleActor { name: string; x: number; y: number; r: number; color: string; isPlayer: boolean; tx: number; ty: number; }

    let props: Prop[] = [];
    let actors: HoleActor[] = [];
    let mouse = { x: W / 2, y: H / 2 };
    let score = 0, timeLeft = 60;
    let state: 'playing' | 'over' = 'playing';

    function reset() {
      props = [];
      for (let i = 0; i < 145; i++) {
        const roll = Math.random();
        const kind: Prop['kind'] = roll < 0.34 ? 'cone' : roll < 0.66 ? 'tree' : roll < 0.86 ? 'car' : 'house';
        props.push({
          x: 60 + Math.random() * (MAP - 120),
          y: 60 + Math.random() * (MAP - 120),
          r: kind === 'cone' ? 9 : kind === 'tree' ? 16 : kind === 'car' ? 23 : 35,
          h: kind === 'cone' ? 10 : kind === 'tree' ? 18 : kind === 'car' ? 14 : 30,
          color: kind === 'cone' ? '#f97316' : kind === 'tree' ? '#16a34a' : kind === 'car' ? '#ef4444' : '#3b82f6',
          top: kind === 'cone' ? '#fed7aa' : kind === 'tree' ? '#4ade80' : kind === 'car' ? '#fca5a5' : '#93c5fd',
          kind, eaten: false,
        });
      }
      actors = [
        { name: 'YOU', x: MAP / 2, y: MAP / 2, r: 22, color: '#00e5ff', isPlayer: true, tx: MAP / 2, ty: MAP / 2 },
        { name: 'Rival 1', x: 240, y: 260, r: 21, color: '#f43f5e', isPlayer: false, tx: 400, ty: 300 },
        { name: 'Rival 2', x: MAP - 240, y: MAP - 260, r: 21, color: '#facc15', isPlayer: false, tx: 600, ty: 500 },
      ];
      score = 0; timeLeft = 60; state = 'playing';
      api.onScore(0);
    }

    const onMove = (e: PointerEvent) => { mouse = getPos(e); };
    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      if (state === 'over') { reset(); return; }
      mouse = getPos(e);
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);

    function update(dt: number) {
      if (state !== 'playing') return;
      timeLeft -= dt;
      if (timeLeft <= 0) {
        timeLeft = 0;
        state = 'over';
        SFX.play('win');
        api.onGameOver?.(score);
        return;
      }

      const player = actors[0];
      const dx = mouse.x - W / 2, dy = mouse.y - H / 2;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const spd = Math.min(185, dist * 2.2);
        player.x = Math.max(player.r, Math.min(MAP - player.r, player.x + (dx / dist) * spd * dt));
        player.y = Math.max(player.r, Math.min(MAP - player.r, player.y + (dy / dist) * spd * dt));
      }

      // Rival AI holes seek edible props
      for (const a of actors) {
        if (a.isPlayer) continue;
        if (Math.hypot(a.tx - a.x, a.ty - a.y) < 35) {
          const edible = props.filter((p) => !p.eaten && p.r < a.r * 0.92);
          if (edible.length) {
            const pick = edible[Math.floor(Math.random() * edible.length)];
            a.tx = pick.x; a.ty = pick.y;
          } else {
            a.tx = 120 + Math.random() * (MAP - 240);
            a.ty = 120 + Math.random() * (MAP - 240);
          }
        }
        const adx = a.tx - a.x, ady = a.ty - a.y, ad = Math.hypot(adx, ady) || 1;
        a.x = Math.max(a.r, Math.min(MAP - a.r, a.x + (adx / ad) * 135 * dt));
        a.y = Math.max(a.r, Math.min(MAP - a.r, a.y + (ady / ad) * 135 * dt));
      }

      // Swallow props smaller than hole radius
      for (const a of actors) {
        for (const p of props) {
          if (p.eaten || p.r >= a.r * 0.92) continue;
          if (Math.hypot(a.x - p.x, a.y - p.y) < a.r * 0.88) {
            p.eaten = true;
            a.r = Math.min(82, Math.sqrt(a.r * a.r + p.r * p.r * 0.22));
            if (a.isPlayer) {
              score += Math.round(p.r * 2);
              api.onScore(score);
              SFX.play('pop', Math.min(6, Math.floor(p.r / 6)));
            }
          }
        }
      }
    }

    function draw() {
      const p = actors[0];
      const camX = p.x - W / 2;
      const camY = p.y - H / 2;

      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.translate(-camX, -camY);

      // City block streets
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, 0, MAP, MAP);
      ctx.fillStyle = '#cbd5e1';
      for (let gx = 40; gx < MAP - 40; gx += 220) {
        for (let gy = 40; gy < MAP - 40; gy += 220) {
          roundRect(ctx, gx, gy, 170, 170, 16);
          ctx.fill();
        }
      }

      // Holes (drawn under remaining city props)
      for (const a of actors) {
        ctx.fillStyle = a.color;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r + 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#020617';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 11px ui-rounded, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(a.name, a.x, a.y + a.r + 16);
      }

      // 2.5D Extruded city props
      for (const pr of props) {
        if (pr.eaten) continue;
        if (pr.x < camX - 50 || pr.x > camX + W + 50 || pr.y < camY - 50 || pr.y > camY + H + 50) continue;
        // Shadow
        ctx.fillStyle = 'rgba(15,23,42,0.22)';
        ctx.beginPath(); ctx.ellipse(pr.x + 5, pr.y + 6, pr.r, pr.r * 0.75, 0, 0, Math.PI * 2); ctx.fill();
        if (pr.kind === 'house' || pr.kind === 'car') {
          ctx.fillStyle = pr.color;
          roundRect(ctx, pr.x - pr.r, pr.y - pr.r * 0.75, pr.r * 2, pr.r * 1.5, 6); ctx.fill();
          ctx.fillStyle = pr.top;
          roundRect(ctx, pr.x - pr.r + 3, pr.y - pr.r * 0.75 - pr.h * 0.45, pr.r * 2 - 6, pr.r * 1.15, 5); ctx.fill();
        } else {
          ctx.fillStyle = pr.color;
          ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = pr.top;
          ctx.beginPath(); ctx.arc(pr.x - pr.r * 0.2, pr.y - pr.r * 0.25, pr.r * 0.55, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();

      // HUD
      ctx.fillStyle = 'rgba(15,23,42,0.75)';
      roundRect(ctx, 14, 12, 160, 34, 14); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 15px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`★ ${score} · Size ${Math.round(p.r)}`, 26, 34);

      ctx.fillStyle = 'rgba(15,23,42,0.75)';
      roundRect(ctx, W - 110, 12, 96, 34, 14); ctx.fill();
      ctx.fillStyle = timeLeft <= 10 ? '#f87171' : '#fde047';
      ctx.textAlign = 'center';
      ctx.fillText(`⏱ ${Math.ceil(timeLeft)}s`, W - 62, 34);

      if (state === 'over') {
        drawCard(ctx, W, H, "Time's Up!", `Swallowed Score: ${score} · Size: ${Math.round(p.r)}\nBest: ${Math.max(score, api.getBest())}`, '↻ PLAY AGAIN', '#0ea5e9');
      }
    }

    function loop(ts: number) {
      const dt = Math.min(0.05, (ts - (lastT || ts)) / 1000);
      lastT = ts; update(dt); draw();
      raf = requestAnimationFrame(loop);
    }

    reset();
    raf = requestAnimationFrame(loop);
    return {
      restart: reset,
      unmount() {
        cancelAnimationFrame(raf);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerdown', onDown);
      },
    };
  },
};
