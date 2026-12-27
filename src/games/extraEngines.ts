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
  ctx.fillStyle = 'rgba(8, 22, 42, 0.66)';
  ctx.fillRect(0, 0, W, H);
  const cw = 320, ch = 186, cx = (W - cw) / 2, cy = (H - ch) / 2;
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
  const bw = 190, bh = 44, bx = (W - bw) / 2, by = cy + ch - 58;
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
    const offX = (rect.width - W * scale) / 2;
    const offY = (rect.height - H * scale) / 2;
    return { x: (evt.clientX - rect.left - offX) / scale, y: (evt.clientY - rect.top - offY) / scale };
  }
  return { canvas, ctx, W, H, getPos };
}

export const EXTRA_ENGINES: Record<string, EngineFactory> = {
  /* -------------------- 11. FRUIT SLICE -------------------- */
  fruit(container, api) {
    const { canvas, ctx, W, H, getPos } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;
    let state: 'playing' | 'over' = 'playing';
    let score = 0, lives = 3, spawnCd = 0.4, slashing = false;

    const FRUITS = [
      { rind: '#22c55e', flesh: '#ff3b5c', r: 28, pts: 15 }, // watermelon
      { rind: '#ff8800', flesh: '#ffb703', r: 24, pts: 10 }, // orange
      { rind: '#84cc16', flesh: '#bef264', r: 22, pts: 12 }, // kiwi
      { rind: '#e11d48', flesh: '#ff6b8b', r: 22, pts: 12 }, // strawberry
      { rind: '#eab308', flesh: '#fef08a', r: 23, pts: 10 }, // lemon
    ];

    interface FruitObj { x: number; y: number; vx: number; vy: number; r: number; rot: number; vrot: number; bomb: boolean; rind: string; flesh: string; pts: number; }
    interface HalfObj { x: number; y: number; vx: number; vy: number; r: number; rot: number; vrot: number; rind: string; flesh: string; side: number; life: number; }
    interface DropObj { x: number; y: number; vx: number; vy: number; r: number; color: string; life: number; }
    interface PopObj { x: number; y: number; text: string; color: string; life: number; }

    let items: FruitObj[] = [];
    let halves: HalfObj[] = [];
    let drops: DropObj[] = [];
    let popups: PopObj[] = [];
    let trail: { x: number; y: number; life: number }[] = [];
    let comboCount = 0, comboTimer = 0;

    function reset() {
      state = 'playing'; score = 0; lives = 3; spawnCd = 0.35;
      items = []; halves = []; drops = []; popups = []; trail = [];
      comboCount = 0; comboTimer = 0;
      api.onScore(0);
    }

    function launchWave() {
      const count = 1 + Math.floor(Math.random() * (score > 120 ? 3 : 2));
      for (let i = 0; i < count; i++) {
        const isBomb = Math.random() < 0.16 && score >= 20;
        const f = FRUITS[Math.floor(Math.random() * FRUITS.length)];
        const startX = 90 + Math.random() * (W - 180);
        const dirToCenter = (W / 2 - startX) * (0.4 + Math.random() * 0.5);
        items.push({
          x: startX, y: H + 34,
          vx: dirToCenter + (Math.random() - 0.5) * 90,
          vy: -(490 + Math.random() * 115),
          r: isBomb ? 24 : f.r,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 4,
          bomb: isBomb,
          rind: isBomb ? '#1e293b' : f.rind,
          flesh: isBomb ? '#ff3b5c' : f.flesh,
          pts: f.pts,
        });
      }
    }

    function sliceAt(px: number, py: number) {
      if (state !== 'playing') return;
      trail.push({ x: px, y: py, life: 0.16 });
      if (trail.length > 18) trail.shift();

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        if (Math.hypot(px - it.x, py - it.y) <= it.r + 14) {
          items.splice(i, 1);
          if (it.bomb) {
            SFX.play('over');
            for (let k = 0; k < 22; k++) {
              const a = Math.random() * Math.PI * 2, sp = 70 + Math.random() * 200;
              drops.push({ x: it.x, y: it.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 5, color: k % 2 ? '#ff3b5c' : '#ffe03b', life: 0.6 });
            }
            state = 'over';
            api.onGameOver?.(score);
            return;
          }
          comboCount++;
          comboTimer = 0.25;
          const bonus = comboCount >= 3 ? comboCount * 5 : 0;
          const gained = it.pts + bonus;
          score += gained;
          api.onScore(score);
          SFX.play('pop', comboCount % 6);

          halves.push(
            { x: it.x - 6, y: it.y, vx: it.vx - 75, vy: it.vy - 40, r: it.r, rot: it.rot, vrot: -4, rind: it.rind, flesh: it.flesh, side: -1, life: 1.2 },
            { x: it.x + 6, y: it.y, vx: it.vx + 75, vy: it.vy - 40, r: it.r, rot: it.rot, vrot: 4, rind: it.rind, flesh: it.flesh, side: 1, life: 1.2 }
          );
          for (let k = 0; k < 12; k++) {
            const a = Math.random() * Math.PI * 2, sp = 50 + Math.random() * 140;
            drops.push({ x: it.x, y: it.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3 + Math.random() * 3.5, color: it.flesh, life: 0.55 });
          }
          popups.push({
            x: it.x, y: it.y - 10,
            text: comboCount >= 3 ? `+${gained} (${comboCount}x!)` : `+${gained}`,
            color: comboCount >= 3 ? '#ffe03b' : '#ffffff',
            life: 0.75,
          });
        }
      }
    }

    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      if (state === 'over') { reset(); return; }
      slashing = true;
      const p = getPos(e);
      sliceAt(p.x, p.y);
    };
    const onMove = (e: PointerEvent) => {
      const p = getPos(e);
      if (slashing || e.buttons === 1) sliceAt(p.x, p.y);
    };
    const onUp = () => { slashing = false; };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    function update(dt: number) {
      if (comboTimer > 0) { comboTimer -= dt; if (comboTimer <= 0) comboCount = 0; }
      for (let i = trail.length - 1; i >= 0; i--) { trail[i].life -= dt; if (trail[i].life <= 0) trail.splice(i, 1); }

      if (state === 'playing') {
        spawnCd -= dt;
        if (spawnCd <= 0) {
          spawnCd = Math.max(0.65, 1.35 - Math.min(score, 300) * 0.0018);
          launchWave();
        }
        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          it.vy += 640 * dt;
          it.x += it.vx * dt;
          it.y += it.vy * dt;
          it.rot += it.vrot * dt;
          if (it.y > H + 60 && it.vy > 0) {
            items.splice(i, 1);
            if (!it.bomb) {
              lives--;
              SFX.play('hit');
              if (lives <= 0) { state = 'over'; SFX.play('over'); api.onGameOver?.(score); }
            }
          }
        }
      }
      for (let i = halves.length - 1; i >= 0; i--) {
        const h = halves[i]; h.vy += 700 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vrot * dt; h.life -= dt;
        if (h.life <= 0) halves.splice(i, 1);
      }
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i]; d.vy += 420 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt;
        if (d.life <= 0) drops.splice(i, 1);
      }
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i]; p.y -= 45 * dt; p.life -= dt;
        if (p.life <= 0) popups.splice(i, 1);
      }
    }

    function draw() {
      // Warm sunlit dojo wood backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#5c3317'); bg.addColorStop(1, '#3b1f0e');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255, 215, 160, 0.08)';
      ctx.lineWidth = 2;
      for (let y = 42; y < H; y += 54) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // Juice drops
      drops.forEach((d) => {
        ctx.globalAlpha = Math.max(0, d.life * 1.8);
        ctx.fillStyle = d.color;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Sliced halves
      halves.forEach((h) => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, h.life);
        ctx.translate(h.x, h.y);
        ctx.rotate(h.rot);
        ctx.beginPath();
        ctx.arc(0, 0, h.r, h.side > 0 ? 0 : Math.PI, h.side > 0 ? Math.PI : Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = h.rind; ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, h.r * 0.78, h.side > 0 ? 0 : Math.PI, h.side > 0 ? Math.PI : Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = h.flesh; ctx.fill();
        ctx.restore();
      });
      ctx.globalAlpha = 1;

      // Whole fruits & bombs
      items.forEach((it) => {
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.rotate(it.rot);
        if (it.bomb) {
          ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#ff3b5c'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, it.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.font = '22px system-ui'; ctx.textAlign = 'center'; ctx.fillText('💣', 0, 8);
        } else {
          ctx.fillStyle = it.rind; ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, it.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = it.flesh;
          ctx.beginPath(); ctx.arc(0, 0, it.r * 0.76, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath(); ctx.ellipse(-it.r * 0.25, -it.r * 0.28, it.r * 0.22, it.r * 0.12, -0.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });

      // Glowing Katana Slash Trail
      if (trail.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1], p1 = trail[i];
          const w = (i / trail.length) * 11;
          ctx.strokeStyle = '#38f5ff';
          ctx.lineWidth = w + 5;
          ctx.globalAlpha = Math.max(0, p1.life * 4);
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = w * 0.55;
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
        }
        ctx.restore();
      }

      popups.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life * 1.4);
        ctx.fillStyle = p.color; ctx.strokeStyle = '#1f1006'; ctx.lineWidth = 3;
        ctx.font = '900 18px ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.strokeText(p.text, p.x, p.y); ctx.fillText(p.text, p.x, p.y);
      });
      ctx.globalAlpha = 1;

      // HUD
      ctx.fillStyle = '#fff5e1'; ctx.font = '900 22px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText(`🍉 ${score}`, 20, 34);
      ctx.textAlign = 'right'; ctx.fillText('❤️'.repeat(Math.max(0, lives)), W - 20, 34);

      if (state === 'over') {
        drawCard(ctx, W, H, 'Dojo Cleared!', `Score: ${score} · Best: ${Math.max(score, api.getBest())}\nDrag fast to slice multi-fruit combos!`, '↻ SLICE AGAIN', '#25a4f5');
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
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      }
    };
  },

  /* -------------------- 12. METEOR DODGE -------------------- */
  meteor(container, api) {
    const { canvas, ctx, W, H, getPos } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;
    let state: 'playing' | 'over' = 'playing';
    let player = { x: W / 2, y: H / 2, tx: W / 2, ty: H / 2, r: 16, shield: false };
    let meteors: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
    let crystals: { x: number; y: number; shield: boolean; pulse: number }[] = [];
    let particles: { x: number; y: number; vx: number; vy: number; life: number; color: string }[] = [];
    const stars = Array.from({ length: 50 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: 1 + Math.random() * 2 }));
    let elapsed = 0, bonus = 0, spawnCd = 0.4, crystalCd = 1.6;
    const keys: Record<string, boolean> = {};

    function reset() {
      state = 'playing';
      player = { x: W / 2, y: H / 2, tx: W / 2, ty: H / 2, r: 16, shield: false };
      meteors = []; crystals = []; particles = [];
      elapsed = 0; bonus = 0; spawnCd = 0.4; crystalCd = 1.2;
      api.onScore(0);
    }

    const onMove = (e: PointerEvent) => { const p = getPos(e); player.tx = Math.max(20, Math.min(W - 20, p.x)); player.ty = Math.max(20, Math.min(H - 20, p.y)); };
    const onDown = (e: PointerEvent) => { onMove(e); if (state === 'over') reset(); };
    const onKD = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      keys[e.code] = true;
      if (e.code === 'Space' && state === 'over') reset();
    };
    const onKU = (e: KeyboardEvent) => { keys[e.code] = false; };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKD);
    window.addEventListener('keyup', onKU);

    function spawnMeteor() {
      const edge = Math.floor(Math.random() * 4);
      let x = 0, y = 0;
      if (edge === 0) { x = Math.random() * W; y = -28; }
      else if (edge === 1) { x = W + 28; y = Math.random() * H; }
      else if (edge === 2) { x = Math.random() * W; y = H + 28; }
      else { x = -28; y = Math.random() * H; }
      const ang = Math.atan2(player.y - y + (Math.random() - 0.5) * 160, player.x - x + (Math.random() - 0.5) * 160);
      const sp = 145 + Math.min(240, elapsed * 5.5) + Math.random() * 75;
      meteors.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: 14 + Math.random() * 13 });
    }

    function update(dt: number) {
      if (state !== 'playing') return;
      elapsed += dt;
      const sc = Math.floor(elapsed * 5) + bonus;
      api.onScore(sc);

      if (keys.ArrowLeft || keys.KeyA) player.tx -= 320 * dt;
      if (keys.ArrowRight || keys.KeyD) player.tx += 320 * dt;
      if (keys.ArrowUp || keys.KeyW) player.ty -= 320 * dt;
      if (keys.ArrowDown || keys.KeyS) player.ty += 320 * dt;
      player.tx = Math.max(20, Math.min(W - 20, player.tx));
      player.ty = Math.max(20, Math.min(H - 20, player.ty));
      player.x += (player.tx - player.x) * Math.min(1, dt * 15);
      player.y += (player.ty - player.y) * Math.min(1, dt * 15);

      spawnCd -= dt;
      if (spawnCd <= 0) {
        spawnCd = Math.max(0.22, 0.72 - elapsed * 0.01);
        spawnMeteor();
      }
      crystalCd -= dt;
      if (crystalCd <= 0 && crystals.length < 3) {
        crystalCd = 2.6;
        crystals.push({ x: 50 + Math.random() * (W - 100), y: 50 + Math.random() * (H - 100), shield: !player.shield && Math.random() < 0.28, pulse: 0 });
      }

      for (let i = crystals.length - 1; i >= 0; i--) {
        const c = crystals[i]; c.pulse += dt * 5;
        if (Math.hypot(player.x - c.x, player.y - c.y) < player.r + 16) {
          if (c.shield) { player.shield = true; SFX.play('win'); }
          else { bonus += 25; SFX.play('score'); }
          for (let k = 0; k < 10; k++) particles.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160, life: 0.4, color: c.shield ? '#48f5ff' : '#ffe03b' });
          crystals.splice(i, 1);
        }
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx * dt; m.y += m.vy * dt;
        if (m.x < -70 || m.x > W + 70 || m.y < -70 || m.y > H + 70) { meteors.splice(i, 1); continue; }
        if (Math.hypot(player.x - m.x, player.y - m.y) < player.r + m.r - 4) {
          if (player.shield) {
            player.shield = false; SFX.play('hit');
            for (let k = 0; k < 16; k++) particles.push({ x: m.x, y: m.y, vx: (Math.random() - 0.5) * 200, vy: (Math.random() - 0.5) * 200, life: 0.45, color: '#48f5ff' });
            meteors.splice(i, 1);
          } else {
            state = 'over'; SFX.play('over'); api.onGameOver?.(sc);
          }
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
    }

    function draw() {
      const bg = ctx.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 420);
      bg.addColorStop(0, '#132a63'); bg.addColorStop(1, '#060c21');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#fff';
      stars.forEach((s) => { ctx.globalAlpha = 0.4 + s.s * 0.2; ctx.fillRect(s.x, s.y, s.s, s.s); });
      ctx.globalAlpha = 1;

      crystals.forEach((c) => {
        const s = 12 + Math.sin(c.pulse) * 2.5;
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.pulse * 0.4);
        ctx.fillStyle = c.shield ? '#48f5ff' : '#ffe03b';
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.7, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.7, 0); ctx.closePath();
        ctx.fill(); ctx.stroke(); ctx.restore();
      });

      meteors.forEach((m) => {
        // Fire tail
        ctx.strokeStyle = 'rgba(255, 130, 30, 0.55)'; ctx.lineWidth = m.r * 1.3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 0.14, m.y - m.vy * 0.14); ctx.stroke();
        ctx.fillStyle = '#e03131'; ctx.strokeStyle = '#ff9f1c'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });

      // Player Orb
      if (player.shield) {
        ctx.strokeStyle = '#72f5ff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(player.x, player.y, player.r + 10, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#00e5ff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      particles.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life * 2); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill(); });
      ctx.globalAlpha = 1;

      const sc = Math.floor(elapsed * 5) + bonus;
      ctx.fillStyle = '#d4f3ff'; ctx.font = '900 18px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText(`⚡ ${sc}`, 18, 30);

      if (state === 'over') {
        drawCard(ctx, W, H, 'Meteor Impact!', `Score: ${sc} · Best: ${Math.max(sc, api.getBest())}\nGrab gold stars (+25) & cyan shields!`, '↻ PLAY AGAIN', '#25a4f5');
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
        window.removeEventListener('keydown', onKD);
        window.removeEventListener('keyup', onKU);
      }
    };
  },

  /* -------------------- 13. CYBER PONG -------------------- */
  pong(container, api) {
    const { canvas, ctx, W, H, getPos } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;
    let state: 'playing' | 'over' = 'playing';
    let pY = H / 2, aiY = H / 2;
    let pScore = 0, aiScore = 0, totalScore = 0, rally = 0;
    let puck = { x: W / 2, y: H / 2, vx: 290, vy: 140, r: 9, trail: [] as { x: number; y: number }[] };
    const keys = { up: false, down: false };

    function serve(dir: number) {
      rally = 0;
      const ang = (Math.random() - 0.5) * 0.8;
      puck = { x: W / 2, y: H / 2, vx: Math.cos(ang) * 300 * dir, vy: Math.sin(ang) * 300, r: 9, trail: [] };
    }

    function reset() {
      state = 'playing'; pY = H / 2; aiY = H / 2; pScore = 0; aiScore = 0; totalScore = 0;
      api.onScore(0); serve(1);
    }

    const onMove = (e: PointerEvent) => { pY = Math.max(46, Math.min(H - 46, getPos(e).y)); };
    const onDown = (e: PointerEvent) => { onMove(e); if (state === 'over') reset(); };
    const onKD = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); keys.up = true; }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); keys.down = true; }
      if (e.code === 'Space' && state === 'over') { e.preventDefault(); reset(); }
    };
    const onKU = (e: KeyboardEvent) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = false;
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKD);
    window.addEventListener('keyup', onKU);

    function update(dt: number) {
      if (state !== 'playing') return;
      if (keys.up) pY -= 380 * dt;
      if (keys.down) pY += 380 * dt;
      pY = Math.max(46, Math.min(H - 46, pY));

      // Smart fair AI
      const aiTarget = puck.vx > 0 ? puck.y : H / 2;
      const aiSpeed = 240 + pScore * 18;
      if (aiY < aiTarget - 8) aiY += aiSpeed * dt;
      else if (aiY > aiTarget + 8) aiY -= aiSpeed * dt;
      aiY = Math.max(46, Math.min(H - 46, aiY));

      puck.trail.push({ x: puck.x, y: puck.y });
      if (puck.trail.length > 9) puck.trail.shift();

      puck.x += puck.vx * dt; puck.y += puck.vy * dt;
      if (puck.y - puck.r < 10) { puck.y = 10 + puck.r; puck.vy = Math.abs(puck.vy); SFX.play('click'); }
      if (puck.y + puck.r > H - 10) { puck.y = H - 10 - puck.r; puck.vy = -Math.abs(puck.vy); SFX.play('click'); }

      // Player paddle (x=34)
      if (puck.vx < 0 && puck.x - puck.r <= 44 && puck.x >= 22 && Math.abs(puck.y - pY) <= 46) {
        const hit = (puck.y - pY) / 46;
        const sp = Math.min(540, Math.hypot(puck.vx, puck.vy) * 1.06);
        puck.vx = Math.cos(hit * 0.95) * sp; puck.vy = Math.sin(hit * 0.95) * sp; puck.x = 44 + puck.r;
        rally++; totalScore += 5; api.onScore(totalScore); SFX.play('jump');
      }
      // AI paddle (x=W-34)
      if (puck.vx > 0 && puck.x + puck.r >= W - 44 && puck.x <= W - 22 && Math.abs(puck.y - aiY) <= 46) {
        const hit = (puck.y - aiY) / 46;
        const sp = Math.min(540, Math.hypot(puck.vx, puck.vy) * 1.05);
        puck.vx = -Math.cos(hit * 0.95) * sp; puck.vy = Math.sin(hit * 0.95) * sp; puck.x = W - 44 - puck.r;
        SFX.play('pop');
      }

      if (puck.x > W + 15) {
        pScore++; totalScore += 30 + rally * 3; api.onScore(totalScore); SFX.play('score');
        if (pScore >= 7) { totalScore += 100; api.onScore(totalScore); state = 'over'; SFX.play('win'); api.onGameOver?.(totalScore); }
        else serve(-1);
      } else if (puck.x < -15) {
        aiScore++; SFX.play('hit');
        if (aiScore >= 7) { state = 'over'; SFX.play('over'); api.onGameOver?.(totalScore); }
        else serve(1);
      }
    }

    function draw() {
      const bg = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 420);
      bg.addColorStop(0, '#132f66'); bg.addColorStop(1, '#07122a');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(72, 202, 228, 0.25)'; ctx.lineWidth = 3;
      ctx.strokeRect(10, 10, W - 20, H - 20);
      ctx.setLineDash([12, 12]);
      ctx.beginPath(); ctx.moveTo(W / 2, 10); ctx.lineTo(W / 2, H - 10); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 54, 0, Math.PI * 2); ctx.stroke();

      // Big match scores
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.font = '900 54px ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(pScore), W * 0.28, 72);
      ctx.fillText(String(aiScore), W * 0.72, 72);

      // Paddles
      ctx.fillStyle = '#00e5ff'; roundRect(ctx, 26, pY - 42, 16, 84, 8); ctx.fill();
      ctx.fillStyle = '#ff3864'; roundRect(ctx, W - 42, aiY - 42, 16, 84, 8); ctx.fill();

      // Puck trail & puck
      puck.trail.forEach((t, idx) => {
        ctx.globalAlpha = ((idx + 1) / (puck.trail.length + 2)) * 0.45;
        ctx.fillStyle = '#ffe066';
        ctx.beginPath(); ctx.arc(t.x, t.y, puck.r * 0.85, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#ffe03b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(puck.x, puck.y, puck.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      if (state === 'over') {
        const won = pScore >= 7;
        drawCard(ctx, W, H, won ? '🏆 You Win!' : 'AI Wins!', `Match ${pScore} - ${aiScore} · Points: ${totalScore}\nBest: ${Math.max(totalScore, api.getBest())}`, '↻ PLAY AGAIN', won ? '#10b981' : '#25a4f5');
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
        window.removeEventListener('keydown', onKD);
        window.removeEventListener('keyup', onKU);
      }
    };
  },

  /* -------------------- 14. MOLE BONK -------------------- */
  mole(container, api) {
    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'w-full h-full flex flex-col items-center justify-center p-2.5 sm:p-4 bg-gradient-to-b from-[#38bdf8] via-[#7dd3fc] to-[#22c55e] relative select-none overflow-hidden';
    root.innerHTML = `
      <div style="width:min(92cqw, calc(100cqh - 68px), 350px)" class="flex flex-col">
        <div class="flex items-center justify-between mb-2 text-xs font-black text-[#0d223b] shrink-0">
          <span class="bg-white/95 px-3 py-1 rounded-full shadow">⏱ <span id="mTime">45</span>s</span>
          <span id="mCombo" class="bg-[#ffe03b] px-3 py-1 rounded-full shadow hidden">🔥 x2</span>
          <span class="bg-white/95 px-3 py-1 rounded-full shadow">🏆 <span id="mScore">0</span></span>
        </div>
        <div id="mGrid" class="w-full grid grid-cols-3 gap-2.5 bg-[#15803d]/45 p-2.5 sm:p-3 rounded-3xl shadow-inner aspect-square"></div>
      </div>
      <div id="mOver" class="hidden absolute inset-0 bg-[#081a30]/75 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl p-6 text-center max-w-xs w-full shadow-2xl">
          <div class="text-4xl mb-1">👑</div>
          <h3 class="text-xl font-black text-[#0d223b] mb-1">Time's Up!</h3>
          <p id="mOverTxt" class="text-xs font-bold text-[#5a7fa6] mb-4"></p>
          <button id="mRetry" type="button" class="btn-jupki bg-[#0dbbd8] text-white px-5 py-2.5 text-sm">↻ Play Again</button>
        </div>
      </div>
    `;
    container.appendChild(root);

    const gridEl = root.querySelector('#mGrid') as HTMLDivElement;
    const timeEl = root.querySelector('#mTime') as HTMLSpanElement;
    const scoreEl = root.querySelector('#mScore') as HTMLSpanElement;
    const comboEl = root.querySelector('#mCombo') as HTMLSpanElement;
    const overEl = root.querySelector('#mOver') as HTMLDivElement;
    const overTxt = root.querySelector('#mOverTxt') as HTMLParagraphElement;

    type HoleKind = 'empty' | 'mole' | 'king' | 'bomb';
    let holes: HoleKind[] = Array(9).fill('empty');
    let score = 0, timeLeft = 45, combo = 0, alive = true;
    let tickId = 0, spawnId = 0;
    const holeTimers: number[] = Array(9).fill(0);

    function render() {
      gridEl.innerHTML = '';
      holes.forEach((h, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'aspect-square rounded-2xl bg-[#5c3312] border-b-4 border-[#3d1f09] flex items-center justify-center text-4xl sm:text-5xl shadow-inner cursor-pointer transition active:scale-95 overflow-hidden relative';
        if (h === 'mole') btn.innerHTML = '<span class="anim-pop">🐹</span>';
        else if (h === 'king') btn.innerHTML = '<span class="anim-pop">👑</span>';
        else if (h === 'bomb') btn.innerHTML = '<span class="anim-pop">💣</span>';
        else btn.innerHTML = '<span class="w-10 h-3 rounded-full bg-black/35 mt-8"></span>';
        btn.addEventListener('pointerdown', (e) => { e.preventDefault(); bonk(i); });
        gridEl.appendChild(btn);
      });
      scoreEl.textContent = String(score);
      timeEl.textContent = String(timeLeft);
      comboEl.classList.toggle('hidden', combo < 3);
      comboEl.textContent = `🔥 x${combo}`;
    }

    function bonk(i: number) {
      if (!alive || holes[i] === 'empty') return;
      const k = holes[i];
      holes[i] = 'empty';
      window.clearTimeout(holeTimers[i]);
      if (k === 'bomb') {
        combo = 0; score = Math.max(0, score - 20); SFX.play('hit');
      } else if (k === 'king') {
        combo++; score += 30 + Math.min(combo, 8) * 3; timeLeft = Math.min(50, timeLeft + 1); SFX.play('win');
      } else {
        combo++; score += 10 + (combo >= 4 ? 5 : 0); SFX.play('pop', combo % 6);
      }
      api.onScore(score);
      render();
    }

    function spawnOne() {
      if (!alive) return;
      const empties = holes.map((v, idx) => (v === 'empty' ? idx : -1)).filter((idx) => idx >= 0);
      if (empties.length) {
        const idx = empties[Math.floor(Math.random() * empties.length)];
        const r = Math.random();
        holes[idx] = r < 0.15 ? 'bomb' : r < 0.3 ? 'king' : 'mole';
        render();
        const stayMs = Math.max(580, 1150 - (45 - timeLeft) * 11);
        holeTimers[idx] = window.setTimeout(() => {
          if (holes[idx] !== 'empty') { holes[idx] = 'empty'; render(); }
        }, stayMs);
      }
      spawnId = window.setTimeout(spawnOne, Math.max(320, 680 - (45 - timeLeft) * 7));
    }

    function clearTimers() {
      window.clearInterval(tickId);
      window.clearTimeout(spawnId);
      holeTimers.forEach((id) => window.clearTimeout(id));
    }

    function reset() {
      clearTimers();
      holes = Array(9).fill('empty'); score = 0; timeLeft = 45; combo = 0; alive = true;
      overEl.classList.add('hidden'); api.onScore(0); render();
      tickId = window.setInterval(() => {
        timeLeft--;
        if (timeLeft <= 0) {
          timeLeft = 0; alive = false; clearTimers();
          SFX.play('win'); api.onGameOver?.(score);
          overTxt.textContent = `Score: ${score} · Best: ${Math.max(score, api.getBest())}`;
          overEl.classList.remove('hidden');
        }
        render();
      }, 1000);
      spawnOne();
    }

    root.querySelector('#mRetry')?.addEventListener('click', reset);
    reset();
    return { restart: reset, unmount: clearTimers };
  },

  /* -------------------- 15. NEON MINES -------------------- */
  mines(container, api) {
    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'w-full h-full flex flex-col items-center justify-center p-2.5 sm:p-3 bg-gradient-to-br from-[#0ea5e9] to-[#0b4f82] relative select-none overflow-hidden';
    root.innerHTML = `
      <div style="width:min(92cqw, calc(100cqh - 68px), 360px)" class="flex flex-col">
        <div class="flex items-center justify-between gap-2 mb-2 text-xs font-black text-white shrink-0">
          <span class="bg-white/20 px-3 py-1 rounded-xl">💣 <span id="mnLeft">10</span></span>
          <button id="mnFlagToggle" type="button" class="px-3 py-1 rounded-xl bg-white/25 hover:bg-white/35 cursor-pointer">⛏️ Dig Mode</button>
          <span class="bg-white/20 px-3 py-1 rounded-xl">⏱ <span id="mnTime">0</span>s</span>
        </div>
        <div id="mnGrid" class="w-full grid grid-cols-9 gap-1 bg-[#07213d]/60 p-1.5 sm:p-2 rounded-2xl aspect-square"></div>
      </div>
      <div id="mnOver" class="hidden absolute inset-0 bg-[#081a30]/75 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl p-6 text-center max-w-xs w-full shadow-2xl">
          <div id="mnIcon" class="text-4xl mb-1">🎉</div>
          <h3 id="mnTitle" class="text-xl font-black text-[#0d223b] mb-1">Board Cleared!</h3>
          <p id="mnMsg" class="text-xs font-bold text-[#5a7fa6] mb-4"></p>
          <button id="mnRetry" type="button" class="btn-jupki bg-[#0dbbd8] text-white px-5 py-2.5 text-sm">↻ Play Again</button>
        </div>
      </div>
    `;
    container.appendChild(root);

    const N = 9, MINES = 10;
    const gridEl = root.querySelector('#mnGrid') as HTMLDivElement;
    const leftEl = root.querySelector('#mnLeft') as HTMLSpanElement;
    const timeEl = root.querySelector('#mnTime') as HTMLSpanElement;
    const flagBtn = root.querySelector('#mnFlagToggle') as HTMLButtonElement;
    const overEl = root.querySelector('#mnOver') as HTMLDivElement;
    const iconEl = root.querySelector('#mnIcon') as HTMLDivElement;
    const titleEl = root.querySelector('#mnTitle') as HTMLHeadingElement;
    const msgEl = root.querySelector('#mnMsg') as HTMLParagraphElement;

    interface Cell { mine: boolean; open: boolean; flag: boolean; adj: number; }
    let cells: Cell[] = [];
    let firstClick = true, flagMode = false, over = false, secs = 0, timerId = 0;

    const NUM_COLORS = ['', '#0284c7', '#16a34a', '#dc2626', '#7c3aed', '#b45309', '#0d9488', '#1e293b', '#475569'];

    function neighbors(idx: number) {
      const r = Math.floor(idx / N), c = idx % N, out: number[] = [];
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < N && nc >= 0 && nc < N) out.push(nr * N + nc);
      }
      return out;
    }

    function placeMines(safeIdx: number) {
      const banned = new Set([safeIdx, ...neighbors(safeIdx)]);
      let placed = 0;
      while (placed < MINES) {
        const i = Math.floor(Math.random() * N * N);
        if (banned.has(i) || cells[i].mine) continue;
        cells[i].mine = true; placed++;
      }
      for (let i = 0; i < N * N; i++) {
        cells[i].adj = neighbors(i).filter((n) => cells[n].mine).length;
      }
    }

    function reveal(idx: number) {
      const cell = cells[idx];
      if (cell.open || cell.flag) return;
      cell.open = true;
      if (cell.adj === 0 && !cell.mine) neighbors(idx).forEach(reveal);
    }

    function render() {
      gridEl.innerHTML = '';
      let flags = 0;
      cells.forEach((c, idx) => {
        if (c.flag) flags++;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `rounded-md font-black text-xs sm:text-sm flex items-center justify-center cursor-pointer transition ${
          c.open
            ? c.mine ? 'bg-[#ff3b5c] text-white' : 'bg-[#eef6fb]'
            : 'bg-[#2dd4bf] hover:bg-[#5eead4] shadow-[inset_0_-2px_0_rgba(0,0,0,0.2)]'
        }`;
        if (c.open) {
          if (c.mine) btn.textContent = '💣';
          else if (c.adj > 0) { btn.textContent = String(c.adj); btn.style.color = NUM_COLORS[c.adj]; }
        } else if (c.flag) {
          btn.textContent = '🚩';
        }
        btn.addEventListener('click', () => tap(idx, flagMode));
        btn.addEventListener('contextmenu', (e) => { e.preventDefault(); tap(idx, true); });
        gridEl.appendChild(btn);
      });
      leftEl.textContent = String(Math.max(0, MINES - flags));
      timeEl.textContent = String(secs);
      flagBtn.textContent = flagMode ? '🚩 Flag Mode' : '⛏️ Dig Mode';
      flagBtn.className = flagMode
        ? 'px-3 py-1.5 rounded-xl bg-[#ffe03b] text-[#0d223b] cursor-pointer'
        : 'px-3 py-1.5 rounded-xl bg-white/25 hover:bg-white/35 cursor-pointer';
    }

    function tap(idx: number, isFlag: boolean) {
      if (over) return;
      const cell = cells[idx];
      if (isFlag) {
        if (!cell.open) { cell.flag = !cell.flag; SFX.play('click'); render(); }
        return;
      }
      if (cell.flag || cell.open) return;
      if (firstClick) {
        firstClick = false;
        placeMines(idx);
        timerId = window.setInterval(() => { secs++; timeEl.textContent = String(secs); }, 1000);
      }
      if (cell.mine) {
        over = true; window.clearInterval(timerId);
        cells.forEach((c) => { if (c.mine) c.open = true; });
        SFX.play('over'); render();
        iconEl.textContent = '💥'; titleEl.textContent = 'Boom!';
        msgEl.textContent = `Hit a mine at ${secs}s. Try again!`;
        overEl.classList.remove('hidden');
        return;
      }
      reveal(idx);
      SFX.play('click');
      const openedSafe = cells.filter((c) => c.open && !c.mine).length;
      const sc = openedSafe * 5;
      api.onScore(sc);
      if (openedSafe === N * N - MINES) {
        over = true; window.clearInterval(timerId);
        const winScore = sc + Math.max(50, 400 - secs * 2);
        api.onScore(winScore); api.onGameOver?.(winScore);
        SFX.play('win');
        iconEl.textContent = '🏆'; titleEl.textContent = 'Minefield Cleared!';
        msgEl.textContent = `Time: ${secs}s · Score: ${winScore}`;
        overEl.classList.remove('hidden');
      }
      render();
    }

    function reset() {
      window.clearInterval(timerId);
      cells = Array.from({ length: N * N }, () => ({ mine: false, open: false, flag: false, adj: 0 }));
      firstClick = true; flagMode = false; over = false; secs = 0;
      overEl.classList.add('hidden'); api.onScore(0); render();
    }

    flagBtn.addEventListener('click', () => { flagMode = !flagMode; SFX.play('click'); render(); });
    root.querySelector('#mnRetry')?.addEventListener('click', reset);
    reset();
    return { restart: reset, unmount() { window.clearInterval(timerId); } };
  },

  /* -------------------- 16. COLOR DASH (STROOP REFLEX) -------------------- */
  colorpop(container, api) {
    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'w-full h-full flex flex-col items-center justify-center p-3 sm:p-4 bg-gradient-to-br from-[#0ec5d8] to-[#0a6d9c] relative select-none overflow-hidden';
    root.innerHTML = `
      <div style="width:min(92cqw, 390px)" class="text-center">
        <div class="flex items-center justify-between text-xs font-black text-white mb-2">
          <span class="bg-white/20 px-3 py-1 rounded-full">STREAK: <span id="cpStreak">0</span></span>
          <span class="bg-white/20 px-3 py-1 rounded-full">TAP THE INK COLOR!</span>
        </div>
        <div class="w-full h-3 bg-white/25 rounded-full overflow-hidden mb-3">
          <div id="cpBar" class="h-full bg-[#ffe03b] transition-none" style="width:100%"></div>
        </div>
        <div class="bg-white rounded-3xl py-5 sm:py-7 px-4 shadow-xl mb-3">
          <div id="cpWord" class="text-4xl sm:text-5xl font-black tracking-wider">RED</div>
        </div>
        <div id="cpBtns" class="grid grid-cols-2 gap-2.5 sm:gap-3"></div>
      </div>
      <div id="cpOver" class="hidden absolute inset-0 bg-[#081a30]/75 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl p-6 text-center max-w-xs w-full shadow-2xl">
          <div class="text-4xl mb-1">⚡</div>
          <h3 class="text-xl font-black text-[#0d223b] mb-1">Brain Freeze!</h3>
          <p id="cpOverTxt" class="text-xs font-bold text-[#5a7fa6] mb-4"></p>
          <button id="cpRetry" type="button" class="btn-jupki bg-[#0dbbd8] text-white px-5 py-2.5 text-sm">↻ Play Again</button>
        </div>
      </div>
    `;
    container.appendChild(root);

    const PALETTE = [
      { id: 'red', label: 'RED', hex: '#ef4444' },
      { id: 'blue', label: 'BLUE', hex: '#2563eb' },
      { id: 'yellow', label: 'YELLOW', hex: '#eab308' },
      { id: 'green', label: 'GREEN', hex: '#16a34a' },
    ];

    const wordEl = root.querySelector('#cpWord') as HTMLDivElement;
    const barEl = root.querySelector('#cpBar') as HTMLDivElement;
    const streakEl = root.querySelector('#cpStreak') as HTMLSpanElement;
    const btnsEl = root.querySelector('#cpBtns') as HTMLDivElement;
    const overEl = root.querySelector('#cpOver') as HTMLDivElement;
    const overTxt = root.querySelector('#cpOverTxt') as HTMLParagraphElement;

    let score = 0, streak = 0, answerId = 'red', timeLeft = 1, maxTime = 3.2, raf = 0, lastT = 0, over = false;

    function nextRound() {
      const ink = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      let textObj = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      if (Math.random() < 0.75) {
        const others = PALETTE.filter((p) => p.id !== ink.id);
        textObj = others[Math.floor(Math.random() * others.length)];
      }
      answerId = ink.id;
      wordEl.textContent = textObj.label;
      wordEl.style.color = ink.hex;
      maxTime = Math.max(1.05, 3.0 - streak * 0.075);
      timeLeft = maxTime;
      streakEl.textContent = String(streak);
    }

    function pick(id: string) {
      if (over) return;
      if (id === answerId) {
        streak++;
        const mult = streak >= 10 ? 3 : streak >= 5 ? 2 : 1;
        score += 10 * mult;
        api.onScore(score);
        SFX.play('pop', streak % 7);
        nextRound();
      } else {
        endGame();
      }
    }

    function endGame() {
      over = true;
      SFX.play('over');
      api.onGameOver?.(score);
      overTxt.textContent = `Score: ${score} · Streak: ${streak} · Best: ${Math.max(score, api.getBest())}`;
      overEl.classList.remove('hidden');
    }

    function buildBtns() {
      btnsEl.innerHTML = '';
      PALETTE.forEach((p, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'py-3.5 rounded-2xl text-white font-black text-base shadow-[0_5px_0_rgba(0,0,0,0.2)] cursor-pointer transition active:translate-y-0.5';
        b.style.background = p.hex;
        b.textContent = `${p.label} (${idx + 1})`;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); pick(p.id); });
        btnsEl.appendChild(b);
      });
    }

    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === '1') pick('red');
      else if (e.key === '2') pick('blue');
      else if (e.key === '3') pick('yellow');
      else if (e.key === '4') pick('green');
      else if (e.code === 'Space' && over) { e.preventDefault(); reset(); }
    };

    function loop(ts: number) {
      const dt = Math.min(0.05, (ts - (lastT || ts)) / 1000);
      lastT = ts;
      if (!over && streak > 0) {
        timeLeft -= dt;
        barEl.style.width = `${Math.max(0, (timeLeft / maxTime) * 100)}%`;
        if (timeLeft <= 0) endGame();
      } else if (!over) {
        barEl.style.width = '100%';
      }
      raf = requestAnimationFrame(loop);
    }

    function reset() {
      score = 0; streak = 0; over = false;
      overEl.classList.add('hidden');
      api.onScore(0);
      nextRound();
    }

    buildBtns();
    window.addEventListener('keydown', onKey);
    root.querySelector('#cpRetry')?.addEventListener('click', reset);
    reset();
    raf = requestAnimationFrame(loop);

    return {
      restart: reset,
      unmount() { cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); }
    };
  },
};
