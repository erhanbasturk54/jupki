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

export const POPULAR_PACK_B: Record<string, EngineFactory> = {
  /* ==================== 5. ROAD HOPPER (Crossy Road Style) ==================== */
  crossy(container, api) {
    const { canvas, ctx, W, H } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;

    const LANE_H = 38;
    const COLS = 15;
    const COL_W = W / COLS;

    interface Mover { x: number; w: number; color: string; }
    interface Lane { idx: number; kind: 'grass' | 'road' | 'river'; speed: number; movers: Mover[]; }

    let lanes = new Map<number, Lane>();
    let player = { x: W / 2, row: 0, hopAnim: 0 };
    let camRow = 2.5;
    let maxRow = 0, score = 0;
    let state: 'playing' | 'over' = 'playing';
    let touchStart: { x: number; y: number } | null = null;

    const CAR_COLORS = ['#ef4444', '#3b82f6', '#facc15', '#f97316', '#a855f7'];

    function getLane(idx: number): Lane {
      if (lanes.has(idx)) return lanes.get(idx)!;
      let kind: Lane['kind'] = 'grass';
      if (idx > 1) {
        const r = Math.random();
        kind = r < 0.56 ? 'road' : r < 0.8 ? 'river' : 'grass';
      }
      const dir = Math.random() < 0.5 ? 1 : -1;
      const spd = kind === 'grass' ? 0 : dir * (78 + Math.random() * 95 + Math.min(80, idx * 1.1));
      const movers: Mover[] = [];
      if (kind === 'road') {
        const count = 2 + Math.floor(Math.random() * 2);
        for (let i = 0; i < count; i++) {
          movers.push({ x: i * (W / count) + Math.random() * 55, w: 46 + (Math.random() < 0.35 ? 26 : 0), color: CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)] });
        }
      } else if (kind === 'river') {
        const count = 3;
        for (let i = 0; i < count; i++) {
          movers.push({ x: i * (W / count) + Math.random() * 30, w: 96 + Math.random() * 34, color: '#92400e' });
        }
      }
      const lane: Lane = { idx, kind, speed: spd, movers };
      lanes.set(idx, lane);
      return lane;
    }

    function reset() {
      lanes = new Map();
      for (let i = -2; i <= 18; i++) getLane(i);
      player = { x: W / 2, row: 0, hopAnim: 0 };
      camRow = 3.2; maxRow = 0; score = 0; state = 'playing';
      api.onScore(0);
    }

    function hop(dx: number, dRow: number) {
      if (state === 'over') { reset(); return; }
      player.x = Math.max(22, Math.min(W - 22, player.x + dx * COL_W));
      player.row = Math.max(Math.floor(camRow) - 4, player.row + dRow);
      player.hopAnim = 1;
      SFX.play('jump');
      if (player.row > maxRow) {
        maxRow = player.row;
        score = maxRow * 10;
        api.onScore(score);
      }
      for (let i = player.row + 1; i <= player.row + 15; i++) getLane(i);
    }

    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) e.preventDefault();
      if (state === 'over') { if (e.code === 'Space' || e.code === 'Enter') reset(); return; }
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') hop(0, 1);
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') hop(0, -1);
      else if (e.code === 'ArrowLeft' || e.code === 'KeyA') hop(-1, 0);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') hop(1, 0);
    };
    const onPtrDown = (e: PointerEvent) => {
      e.preventDefault();
      if (state === 'over') { reset(); return; }
      touchStart = { x: e.clientX, y: e.clientY };
    };
    const onPtrUp = (e: PointerEvent) => {
      if (!touchStart || state !== 'playing') return;
      const dx = e.clientX - touchStart.x, dy = e.clientY - touchStart.y;
      touchStart = null;
      if (Math.hypot(dx, dy) < 18) { hop(0, 1); return; }
      if (Math.abs(dx) > Math.abs(dy)) hop(dx > 0 ? 1 : -1, 0);
      else hop(0, dy < 0 ? 1 : -1);
    };

    window.addEventListener('keydown', onKey);
    canvas.addEventListener('pointerdown', onPtrDown);
    window.addEventListener('pointerup', onPtrUp);

    function update(dt: number) {
      if (player.hopAnim > 0) player.hopAnim = Math.max(0, player.hopAnim - dt * 8);
      if (state !== 'playing') return;

      const minRow = Math.floor(camRow) - 5;
      const maxGen = Math.floor(camRow) + 12;
      for (let r = minRow; r <= maxGen; r++) {
        const ln = getLane(r);
        for (const m of ln.movers) {
          m.x += ln.speed * dt;
          if (ln.speed > 0 && m.x > W + 30) m.x = -m.w - 30;
          if (ln.speed < 0 && m.x + m.w < -30) m.x = W + 30;
        }
      }

      // Check current lane hazard
      const curLane = getLane(player.row);
      if (curLane.kind === 'road') {
        for (const m of curLane.movers) {
          if (player.x + 11 > m.x + 4 && player.x - 11 < m.x + m.w - 4) {
            state = 'over'; SFX.play('over'); api.onGameOver?.(score); return;
          }
        }
      } else if (curLane.kind === 'river') {
        let onLog = false;
        for (const m of curLane.movers) {
          if (player.x > m.x - 4 && player.x < m.x + m.w + 4) {
            onLog = true;
            player.x += curLane.speed * dt;
            break;
          }
        }
        if (!onLog || player.x < 4 || player.x > W - 4) {
          state = 'over'; SFX.play('over'); api.onGameOver?.(score); return;
        }
      }

      const targetCam = Math.max(camRow, player.row + 3.0);
      camRow += (targetCam - camRow) * Math.min(1, dt * 7);
    }

    function rowToY(row: number) {
      return H - 64 - (row - (camRow - 3.2)) * LANE_H;
    }

    function draw() {
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(0, 0, W, H);

      const minRow = Math.floor(camRow) - 6;
      const maxGen = Math.floor(camRow) + 10;
      for (let r = minRow; r <= maxGen; r++) {
        const ln = getLane(r);
        const y = rowToY(r);
        if (y < -LANE_H || y > H + LANE_H) continue;

        if (ln.kind === 'grass') {
          ctx.fillStyle = r % 2 === 0 ? '#4ade80' : '#22c55e';
          ctx.fillRect(0, y, W, LANE_H + 1);
        } else if (ln.kind === 'road') {
          ctx.fillStyle = '#334155';
          ctx.fillRect(0, y, W, LANE_H + 1);
          ctx.strokeStyle = 'rgba(255,255,255,0.28)';
          ctx.setLineDash([16, 16]);
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(0, y + LANE_H / 2); ctx.lineTo(W, y + LANE_H / 2); ctx.stroke();
          ctx.setLineDash([]);
          for (const m of ln.movers) {
            ctx.fillStyle = m.color;
            roundRect(ctx, m.x, y + 6, m.w, LANE_H - 12, 7); ctx.fill();
            ctx.fillStyle = '#bae6fd';
            const wx = ln.speed > 0 ? m.x + m.w - 16 : m.x + 6;
            roundRect(ctx, wx, y + 9, 10, LANE_H - 18, 3); ctx.fill();
          }
        } else {
          ctx.fillStyle = '#0ea5e9';
          ctx.fillRect(0, y, W, LANE_H + 1);
          for (const m of ln.movers) {
            ctx.fillStyle = '#b45309';
            roundRect(ctx, m.x, y + 6, m.w, LANE_H - 12, 8); ctx.fill();
            ctx.fillStyle = '#d97706';
            roundRect(ctx, m.x + 5, y + 9, m.w - 10, 6, 3); ctx.fill();
          }
        }
      }

      // Cute white voxel chicken / hopper
      const py = rowToY(player.row) + LANE_H / 2 - Math.sin(player.hopAnim * Math.PI) * 10;
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath(); ctx.ellipse(player.x, rowToY(player.row) + LANE_H / 2 + 10, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, player.x - 13, py - 14, 26, 26, 7); ctx.fill();
      ctx.fillStyle = '#ef4444';
      roundRect(ctx, player.x - 4, py - 19, 8, 7, 3); ctx.fill();
      ctx.fillStyle = '#f59e0b';
      roundRect(ctx, player.x - 5, py - 3, 10, 6, 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(player.x - 5, py - 7, 2.2, 0, Math.PI * 2); ctx.arc(player.x + 5, py - 7, 2.2, 0, Math.PI * 2); ctx.fill();

      // HUD
      ctx.fillStyle = 'rgba(15,23,42,0.72)';
      roundRect(ctx, 14, 12, 134, 34, 14); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.font = '900 16px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`★ ${score}`, 26, 35);

      if (state === 'over') {
        drawCard(ctx, W, H, 'Squashed!', `Score: ${score} · Rows: ${maxRow}\nBest: ${Math.max(score, api.getBest())}`, '↻ HOP AGAIN', '#22c55e');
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

  /* ==================== 6. GEO PULSE (Geometry Dash Neon Rhythm) ==================== */
  geodash(container, api) {
    const { canvas, ctx, W, H } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;

    const FLOOR = H - 72;
    interface GeoObj { x: number; y: number; w: number; h: number; kind: 'spike' | 'block' | 'pad'; }
    let objs: GeoObj[] = [];
    let cube = { x: 130, y: FLOOR - 34, vy: 0, rot: 0, grounded: true };
    let holding = false, speed = 310, dist = 0, score = 0, spawnX = 520, pulse = 0;
    let trail: { x: number; y: number; a: number }[] = [];
    let state: 'playing' | 'over' = 'playing';

    function spawnPattern() {
      const pat = Math.floor(Math.random() * 5);
      if (pat === 0) {
        objs.push({ x: spawnX, y: FLOOR - 34, w: 32, h: 34, kind: 'spike' });
        spawnX += 210;
      } else if (pat === 1) {
        objs.push({ x: spawnX, y: FLOOR - 34, w: 30, h: 34, kind: 'spike' });
        objs.push({ x: spawnX + 30, y: FLOOR - 34, w: 30, h: 34, kind: 'spike' });
        spawnX += 250;
      } else if (pat === 2) {
        objs.push({ x: spawnX, y: FLOOR - 38, w: 40, h: 38, kind: 'block' });
        objs.push({ x: spawnX + 40, y: FLOOR - 34, w: 30, h: 34, kind: 'spike' });
        objs.push({ x: spawnX + 70, y: FLOOR - 72, w: 46, h: 72, kind: 'block' });
        spawnX += 290;
      } else if (pat === 3) {
        objs.push({ x: spawnX, y: FLOOR - 12, w: 36, h: 12, kind: 'pad' });
        objs.push({ x: spawnX + 72, y: FLOOR - 34, w: 30, h: 34, kind: 'spike' });
        objs.push({ x: spawnX + 102, y: FLOOR - 34, w: 30, h: 34, kind: 'spike' });
        objs.push({ x: spawnX + 132, y: FLOOR - 34, w: 30, h: 34, kind: 'spike' });
        spawnX += 320;
      } else {
        objs.push({ x: spawnX, y: FLOOR - 36, w: 92, h: 36, kind: 'block' });
        objs.push({ x: spawnX + 34, y: FLOOR - 70, w: 28, h: 34, kind: 'spike' });
        spawnX += 270;
      }
    }

    function reset() {
      objs = [];
      cube = { x: 130, y: FLOOR - 34, vy: 0, rot: 0, grounded: true };
      holding = false; speed = 315; dist = 0; score = 0; spawnX = 500; trail = [];
      state = 'playing';
      for (let i = 0; i < 6; i++) spawnPattern();
      api.onScore(0);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (state === 'over') reset(); else holding = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') holding = false;
    };
    const onPtrDown = (e: PointerEvent) => { e.preventDefault(); if (state === 'over') reset(); else holding = true; };
    const onPtrUp = () => { holding = false; };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPtrDown);
    window.addEventListener('pointerup', onPtrUp);

    function update(dt: number) {
      pulse += dt * 5.2;
      if (state !== 'playing') return;

      speed = Math.min(460, 315 + dist * 0.015);
      const dx = speed * dt;
      dist += dx;
      score = Math.floor(dist * 0.08);
      api.onScore(score);

      if (holding && cube.grounded) {
        cube.vy = -530;
        cube.grounded = false;
        SFX.play('jump');
      }

      const prevBottom = cube.y + 34;
      cube.vy += 1720 * dt;
      cube.y += cube.vy * dt;
      cube.grounded = false;

      if (cube.y + 34 >= FLOOR) {
        cube.y = FLOOR - 34;
        cube.vy = 0;
        cube.grounded = true;
        cube.rot = Math.round(cube.rot / (Math.PI / 2)) * (Math.PI / 2);
      } else {
        cube.rot += dt * 7.8;
      }

      spawnX -= dx;
      while (spawnX < W + 240) spawnPattern();

      trail.push({ x: cube.x, y: cube.y + 17, a: 0.7 });
      if (trail.length > 16) trail.shift();
      trail.forEach((t) => { t.x -= dx; t.a = Math.max(0, t.a - dt * 2.4); });

      for (let i = objs.length - 1; i >= 0; i--) {
        const o = objs[i];
        o.x -= dx;
        if (o.x + o.w < -60) { objs.splice(i, 1); continue; }

        if (o.kind === 'pad') {
          if (cube.x + 30 > o.x && cube.x + 4 < o.x + o.w && cube.y + 34 >= o.y && cube.y <= o.y + o.h) {
            cube.vy = -660; cube.grounded = false; SFX.play('score');
          }
        } else if (o.kind === 'block') {
          if (cube.x + 30 > o.x && cube.x + 4 < o.x + o.w && cube.y + 34 > o.y && cube.y < o.y + o.h) {
            if (prevBottom <= o.y + 12 && cube.vy >= 0) {
              cube.y = o.y - 34; cube.vy = 0; cube.grounded = true;
              cube.rot = Math.round(cube.rot / (Math.PI / 2)) * (Math.PI / 2);
            } else {
              state = 'over'; SFX.play('over'); api.onGameOver?.(score); return;
            }
          }
        } else {
          // Forgiving inner triangle hitbox for spike
          if (cube.x + 26 > o.x + 7 && cube.x + 8 < o.x + o.w - 7 && cube.y + 30 > o.y + 9 && cube.y + 6 < o.y + o.h) {
            state = 'over'; SFX.play('over'); api.onGameOver?.(score); return;
          }
        }
      }
    }

    function draw() {
      const beat = 0.5 + 0.5 * Math.sin(pulse);
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#1e1b4b');
      bg.addColorStop(1, '#3b0764');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Pulsing synth grid
      ctx.strokeStyle = `rgba(217, 70, 239, ${0.12 + beat * 0.12})`;
      ctx.lineWidth = 1.5;
      const off = (dist * 0.35) % 48;
      for (let x = -off; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, FLOOR); ctx.stroke(); }
      for (let y = 0; y < FLOOR; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // Neon Floor
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, FLOOR, W, H - FLOOR);
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(0, FLOOR, W, 4);

      // Trail
      trail.forEach((t) => {
        ctx.fillStyle = `rgba(0, 229, 255, ${t.a * 0.45})`;
        ctx.fillRect(t.x, t.y - 6, 12, 12);
      });

      // Objects
      for (const o of objs) {
        if (o.kind === 'spike') {
          ctx.fillStyle = '#ff385c';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(o.x, o.y + o.h);
          ctx.lineTo(o.x + o.w / 2, o.y);
          ctx.lineTo(o.x + o.w, o.y + o.h);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (o.kind === 'block') {
          ctx.fillStyle = '#0284c7';
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 2.5;
          roundRect(ctx, o.x, o.y, o.w, o.h, 6);
          ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = '#fde047';
          roundRect(ctx, o.x, o.y, o.w, o.h, 6); ctx.fill();
        }
      }

      // Neon Geometry Cube
      ctx.save();
      ctx.translate(cube.x + 17, cube.y + 17);
      ctx.rotate(cube.rot);
      ctx.fillStyle = '#ffe03b';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundRect(ctx, -17, -17, 34, 34, 6);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-8, -7, 6, 6);
      ctx.fillRect(3, -7, 6, 6);
      ctx.fillRect(-8, 4, 17, 5);
      ctx.restore();

      // HUD
      ctx.fillStyle = 'rgba(15,23,42,0.68)';
      roundRect(ctx, 14, 12, 142, 34, 14); ctx.fill();
      ctx.fillStyle = '#00e5ff';
      ctx.font = '900 16px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`⚡ ${score}`, 26, 35);

      if (state === 'over') {
        drawCard(ctx, W, H, 'Crashed!', `Score: ${score} · Best: ${Math.max(score, api.getBest())}\nHold Space or Tap to chain jumps!`, '↻ RETRY PULSE', '#d946ef');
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
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        canvas.removeEventListener('pointerdown', onPtrDown);
        window.removeEventListener('pointerup', onPtrUp);
      },
    };
  },

  /* ==================== 7. BUBBLE BLAST (Classic Bubble Shooter) ==================== */
  bubbles(container, api) {
    const { canvas, ctx, W, H, getPos } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;

    const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7'];
    const R = 15;
    const COLS = 12;
    const LEFT = Math.floor((W - COLS * R * 2) / 2);
    const RIGHT = LEFT + COLS * R * 2;
    const TOP = 24;
    const ROW_H = R * 1.75;

    interface Bubble { r: number; c: number; color: string; }
    let grid: (string | null)[][] = [];
    let shooterX = W / 2, shooterY = H - 32;
    let aimAngle = -Math.PI / 2;
    let curColor = COLORS[0], nextColor = COLORS[1];
    let shot: { x: number; y: number; vx: number; vy: number; color: string; active: boolean } = { x: 0, y: 0, vx: 0, vy: 0, color: COLORS[0], active: false };
    let score = 0, shotsUntilDrop = 6;
    let state: 'playing' | 'over' = 'playing';

    function cellXY(r: number, c: number) {
      const offset = (r % 2 === 1) ? R : 0;
      return { x: LEFT + R + c * R * 2 + offset, y: TOP + R + r * ROW_H };
    }

    function randColor() {
      const active = new Set<string>();
      for (const row of grid) for (const c of row) if (c) active.add(c);
      const list = active.size > 0 ? Array.from(active) : COLORS;
      return list[Math.floor(Math.random() * list.length)];
    }

    function reset() {
      grid = Array.from({ length: 13 }, () => Array(COLS).fill(null));
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < COLS - (r % 2); c++) {
          grid[r][c] = COLORS[Math.floor(Math.random() * COLORS.length)];
        }
      }
      curColor = randColor();
      nextColor = randColor();
      shot.active = false;
      score = 0; shotsUntilDrop = 6; state = 'playing';
      api.onScore(0);
    }

    function neighbors(r: number, c: number): [number, number][] {
      const odd = r % 2 === 1;
      const dirs = odd
        ? [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0], [1, 1]]
        : [[-1, -1], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 0]];
      const out: [number, number][] = [];
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < grid.length && nc >= 0 && nc < COLS - (nr % 2)) out.push([nr, nc]);
      }
      return out;
    }

    function snapShot() {
      let bestR = 0, bestC = 0, bestD = 9999;
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < COLS - (r % 2); c++) {
          if (grid[r][c]) continue;
          const p = cellXY(r, c);
          const d = Math.hypot(p.x - shot.x, p.y - shot.y);
          if (d < bestD) { bestD = d; bestR = r; bestC = c; }
        }
      }
      grid[bestR][bestC] = shot.color;
      shot.active = false;

      // Flood-fill matching color cluster
      const visited = new Set<string>();
      const cluster: [number, number][] = [[bestR, bestC]];
      visited.add(`${bestR},${bestC}`);
      for (let i = 0; i < cluster.length; i++) {
        const [cr, cc] = cluster[i];
        for (const [nr, nc] of neighbors(cr, cc)) {
          const k = `${nr},${nc}`;
          if (!visited.has(k) && grid[nr][nc] === shot.color) {
            visited.add(k);
            cluster.push([nr, nc]);
          }
        }
      }

      if (cluster.length >= 3) {
        for (const [cr, cc] of cluster) grid[cr][cc] = null;
        // Drop any bubbles not connected to top row!
        const rooted = new Set<string>();
        const q: [number, number][] = [];
        for (let c = 0; c < COLS; c++) {
          if (grid[0][c]) { rooted.add(`0,${c}`); q.push([0, c]); }
        }
        for (let i = 0; i < q.length; i++) {
          const [cr, cc] = q[i];
          for (const [nr, nc] of neighbors(cr, cc)) {
            const k = `${nr},${nc}`;
            if (!rooted.has(k) && grid[nr][nc]) { rooted.add(k); q.push([nr, nc]); }
          }
        }
        let dropped = 0;
        for (let r = 0; r < grid.length; r++) {
          for (let c = 0; c < COLS; c++) {
            if (grid[r][c] && !rooted.has(`${r},${c}`)) { grid[r][c] = null; dropped++; }
          }
        }
        score += cluster.length * 10 + dropped * 25;
        api.onScore(score);
        SFX.play(dropped > 0 ? 'win' : 'pop', Math.min(6, cluster.length));
      } else {
        SFX.play('click');
        shotsUntilDrop--;
        if (shotsUntilDrop <= 0) {
          shotsUntilDrop = 6;
          grid.pop();
          const newRow: (string | null)[] = Array(COLS).fill(null);
          for (let c = 0; c < COLS; c++) newRow[c] = COLORS[Math.floor(Math.random() * COLORS.length)];
          grid.unshift(newRow);
        }
      }

      // Check win (board empty -> spawn fresh wave + bonus) or loss (reached bottom row)
      const anyLeft = grid.some((row) => row.some(Boolean));
      if (!anyLeft) {
        score += 200; api.onScore(score); SFX.play('win');
        for (let r = 0; r < 5; r++) for (let c = 0; c < COLS - (r % 2); c++) grid[r][c] = COLORS[Math.floor(Math.random() * COLORS.length)];
      }
      if (grid[11].some(Boolean) || grid[12].some(Boolean)) {
        state = 'over'; SFX.play('over'); api.onGameOver?.(score); return;
      }
      curColor = nextColor;
      nextColor = randColor();
    }

    function fire() {
      if (state === 'over') { reset(); return; }
      if (shot.active) return;
      shot = { x: shooterX, y: shooterY, vx: Math.cos(aimAngle) * 560, vy: Math.sin(aimAngle) * 560, color: curColor, active: true };
      SFX.play('laser');
    }

    const onMove = (e: PointerEvent) => {
      const p = getPos(e);
      aimAngle = Math.max(-Math.PI + 0.18, Math.min(-0.18, Math.atan2(p.y - shooterY, p.x - shooterX)));
    };
    const onDown = (e: PointerEvent) => { e.preventDefault(); onMove(e); fire(); };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);

    function update(dt: number) {
      if (!shot.active || state !== 'playing') return;
      shot.x += shot.vx * dt;
      shot.y += shot.vy * dt;
      if (shot.x - R < LEFT) { shot.x = LEFT + R; shot.vx = Math.abs(shot.vx); SFX.play('click'); }
      if (shot.x + R > RIGHT) { shot.x = RIGHT - R; shot.vx = -Math.abs(shot.vx); SFX.play('click'); }
      if (shot.y - R <= TOP) { snapShot(); return; }
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < COLS - (r % 2); c++) {
          if (!grid[r][c]) continue;
          const p = cellXY(r, c);
          if (Math.hypot(p.x - shot.x, p.y - shot.y) <= R * 1.92) {
            snapShot();
            return;
          }
        }
      }
    }

    function drawBubble(x: number, y: number, color: string) {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(x, y, R - 1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath(); ctx.arc(x - 4, y - 5, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    function draw() {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0f172a');
      bg.addColorStop(1, '#1e3a5f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Playfield wall frame
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      roundRect(ctx, LEFT - 4, TOP - 4, RIGHT - LEFT + 8, H - TOP - 8, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(56,189,248,0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Danger line
      const dangerY = TOP + 11 * ROW_H;
      ctx.strokeStyle = 'rgba(239,68,68,0.45)';
      ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(LEFT, dangerY); ctx.lineTo(RIGHT, dangerY); ctx.stroke();
      ctx.setLineDash([]);

      // Aim dotted line
      if (!shot.active && state === 'playing') {
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.setLineDash([5, 7]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(shooterX, shooterY);
        ctx.lineTo(shooterX + Math.cos(aimAngle) * 165, shooterY + Math.sin(aimAngle) * 165);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Grid bubbles
      const bubblesList: Bubble[] = [];
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < COLS - (r % 2); c++) {
          const col = grid[r][c];
          if (col) bubblesList.push({ r, c, color: col });
        }
      }
      for (const b of bubblesList) {
        const p = cellXY(b.r, b.c);
        drawBubble(p.x, p.y, b.color);
      }

      if (shot.active) drawBubble(shot.x, shot.y, shot.color);
      drawBubble(shooterX, shooterY, curColor);

      // Left HUD: Score & Next Bubble
      ctx.fillStyle = 'rgba(15,23,42,0.72)';
      roundRect(ctx, 14, 24, 108, 72, 14); ctx.fill();
      ctx.fillStyle = '#94a3b8'; ctx.font = '800 11px ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('SCORE', 68, 44);
      ctx.fillStyle = '#fde047'; ctx.font = '900 22px ui-rounded, system-ui, sans-serif';
      ctx.fillText(`${score}`, 68, 76);

      ctx.fillStyle = 'rgba(15,23,42,0.72)';
      roundRect(ctx, RIGHT + 18, 24, 108, 72, 14); ctx.fill();
      ctx.fillStyle = '#94a3b8'; ctx.font = '800 11px ui-rounded, system-ui, sans-serif';
      ctx.fillText('NEXT', RIGHT + 72, 44);
      drawBubble(RIGHT + 72, 70, nextColor);

      if (state === 'over') {
        drawCard(ctx, W, H, 'Bubbles Overflowed!', `Score: ${score} · Best: ${Math.max(score, api.getBest())}\nPop big clusters to drop bubbles below!`, '↻ PLAY AGAIN', '#3b82f6');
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

  /* ==================== 8. CHOMP MAZE (Pac-Man Neon Arcade) ==================== */
  pacmaze(container, api) {
    const { canvas, ctx, W, H } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;

    // 19 cols x 13 rows crisp symmetric neon arcade maze
    const MAP_TEMPLATE = [
      '###################',
      '#o.......#.......o#',
      '#.##.###.#.###.##.#',
      '#.................#',
      '#.##.#.#####.#.##.#',
      '#....#...#...#....#',
      '####.### # ###.####',
      '#....#       #....#',
      '#.##.#.#####.#.##.#',
      '#.................#',
      '#.##.###.#.###.##.#',
      '#o...............o#',
      '###################',
    ];
    const ROWS = MAP_TEMPLATE.length;
    const COLS = MAP_TEMPLATE[0].length;
    const CELL = 26;
    const OX = Math.floor((W - COLS * CELL) / 2);
    const OY = Math.floor((H - ROWS * CELL) / 2) + 16;

    interface Ghost { x: number; y: number; dx: number; dy: number; color: string; homeX: number; homeY: number; }
    let maze: string[][] = [];
    let pac = { x: 9, y: 9, dx: 1, dy: 0, nextDx: 1, nextDy: 0, mouth: 0 };
    let ghosts: Ghost[] = [];
    let frightTimer = 0, score = 0, lives = 3, level = 1;
    let stepAcc = 0, ghostAcc = 0;
    let state: 'playing' | 'over' = 'playing';
    let touchStart: { x: number; y: number } | null = null;

    function loadLevel() {
      maze = MAP_TEMPLATE.map((row) => row.split(''));
      pac = { x: 9, y: 9, dx: 1, dy: 0, nextDx: 1, nextDy: 0, mouth: 0 };
      ghosts = [
        { x: 8, y: 7, dx: 1, dy: 0, color: '#ef4444', homeX: 8, homeY: 7 },
        { x: 9, y: 7, dx: -1, dy: 0, color: '#f472b6', homeX: 9, homeY: 7 },
        { x: 10, y: 7, dx: 0, dy: -1, color: '#38bdf8', homeX: 10, homeY: 7 },
        { x: 9, y: 5, dx: 1, dy: 0, color: '#fb923c', homeX: 9, homeY: 5 },
      ];
      frightTimer = 0;
    }

    function reset() {
      score = 0; lives = 3; level = 1; state = 'playing';
      api.onScore(0);
      loadLevel();
    }

    function isWall(cx: number, cy: number) {
      if (cy < 0 || cy >= ROWS || cx < 0 || cx >= COLS) return true;
      return maze[cy][cx] === '#';
    }

    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) e.preventDefault();
      if (state === 'over') { if (e.code === 'Space' || e.code === 'Enter') reset(); return; }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { pac.nextDx = -1; pac.nextDy = 0; }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { pac.nextDx = 1; pac.nextDy = 0; }
      else if (e.code === 'ArrowUp' || e.code === 'KeyW') { pac.nextDx = 0; pac.nextDy = -1; }
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') { pac.nextDx = 0; pac.nextDy = 1; }
    };
    const onPtrDown = (e: PointerEvent) => {
      e.preventDefault();
      if (state === 'over') { reset(); return; }
      touchStart = { x: e.clientX, y: e.clientY };
    };
    const onPtrUp = (e: PointerEvent) => {
      if (!touchStart || state !== 'playing') return;
      const dx = e.clientX - touchStart.x, dy = e.clientY - touchStart.y;
      touchStart = null;
      if (Math.hypot(dx, dy) < 12) return;
      if (Math.abs(dx) > Math.abs(dy)) { pac.nextDx = dx > 0 ? 1 : -1; pac.nextDy = 0; }
      else { pac.nextDx = 0; pac.nextDy = dy > 0 ? 1 : -1; }
    };

    window.addEventListener('keydown', onKey);
    canvas.addEventListener('pointerdown', onPtrDown);
    window.addEventListener('pointerup', onPtrUp);

    function stepPac() {
      if (!isWall(pac.x + pac.nextDx, pac.y + pac.nextDy)) {
        pac.dx = pac.nextDx; pac.dy = pac.nextDy;
      }
      if (!isWall(pac.x + pac.dx, pac.y + pac.dy)) {
        pac.x += pac.dx; pac.y += pac.dy;
      }
      const cell = maze[pac.y][pac.x];
      if (cell === '.') {
        maze[pac.y][pac.x] = ' ';
        score += 10; api.onScore(score); SFX.play('click');
      } else if (cell === 'o') {
        maze[pac.y][pac.x] = ' ';
        score += 50; frightTimer = 7.0; api.onScore(score); SFX.play('score');
      }
      // Check clear level
      let dotsLeft = 0;
      for (const row of maze) for (const c of row) if (c === '.' || c === 'o') dotsLeft++;
      if (dotsLeft === 0) {
        level++; score += 200; api.onScore(score); SFX.play('win'); loadLevel();
      }
    }

    function stepGhosts() {
      for (const g of ghosts) {
        const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        const valid = dirs.filter(([dx, dy]) => !isWall(g.x + dx, g.y + dy) && !(dx === -g.dx && dy === -g.dy));
        const choices = valid.length > 0 ? valid : dirs.filter(([dx, dy]) => !isWall(g.x + dx, g.y + dy));
        if (choices.length > 0) {
          // Chase or flee from player
          choices.sort((a, b) => {
            const da = Math.hypot((g.x + a[0]) - pac.x, (g.y + a[1]) - pac.y);
            const db = Math.hypot((g.x + b[0]) - pac.x, (g.y + b[1]) - pac.y);
            return frightTimer > 0 ? db - da : da - db;
          });
          const pick = Math.random() < 0.72 ? choices[0] : choices[Math.floor(Math.random() * choices.length)];
          g.dx = pick[0]; g.dy = pick[1];
          g.x += g.dx; g.y += g.dy;
        }
      }
    }

    function checkGhostHits() {
      for (const g of ghosts) {
        if (g.x === pac.x && g.y === pac.y) {
          if (frightTimer > 0) {
            score += 200; api.onScore(score); SFX.play('win');
            g.x = g.homeX; g.y = g.homeY;
          } else {
            lives--;
            SFX.play('over');
            if (lives <= 0) {
              state = 'over'; api.onGameOver?.(score); return;
            }
            pac.x = 9; pac.y = 9;
            ghosts.forEach((gh) => { gh.x = gh.homeX; gh.y = gh.homeY; });
          }
        }
      }
    }

    function update(dt: number) {
      if (state !== 'playing') return;
      pac.mouth += dt * 11;
      if (frightTimer > 0) frightTimer = Math.max(0, frightTimer - dt);

      stepAcc += dt;
      const pacStep = Math.max(0.11, 0.165 - (level - 1) * 0.01);
      if (stepAcc >= pacStep) { stepAcc = 0; stepPac(); checkGhostHits(); }

      ghostAcc += dt;
      const ghostStep = frightTimer > 0 ? 0.28 : Math.max(0.15, 0.22 - (level - 1) * 0.012);
      if (ghostAcc >= ghostStep) { ghostAcc = 0; stepGhosts(); checkGhostHits(); }
    }

    function draw() {
      ctx.fillStyle = '#050b18';
      ctx.fillRect(0, 0, W, H);

      // Top HUD bar (above maze!)
      ctx.fillStyle = 'rgba(30,58,138,0.45)';
      roundRect(ctx, OX, 8, COLS * CELL, 34, 12); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.font = '900 15px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`★ ${score}   ·   Lv ${level}`, OX + 14, 30);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ff385c';
      ctx.fillText('♥'.repeat(Math.max(0, lives)), OX + COLS * CELL - 14, 30);

      // Maze walls & pellets
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const x = OX + c * CELL, y = OY + r * CELL;
          const ch = maze[r][c];
          if (ch === '#') {
            ctx.fillStyle = '#1d4ed8';
            roundRect(ctx, x + 2, y + 2, CELL - 4, CELL - 4, 5); ctx.fill();
            ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 1.2; ctx.stroke();
          } else if (ch === '.') {
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(x + CELL / 2, y + CELL / 2, 2.8, 0, Math.PI * 2); ctx.fill();
          } else if (ch === 'o') {
            const pulseR = 6 + Math.sin(performance.now() * 0.008) * 1.4;
            ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.arc(x + CELL / 2, y + CELL / 2, pulseR, 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      // Pac Hero
      const px = OX + pac.x * CELL + CELL / 2;
      const py = OY + pac.y * CELL + CELL / 2;
      const open = 0.25 + 0.35 * Math.abs(Math.sin(pac.mouth));
      const ang = Math.atan2(pac.dy, pac.dx);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.arc(px, py, CELL * 0.44, ang + open, ang + Math.PI * 2 - open);
      ctx.closePath();
      ctx.fill();

      // Ghosts
      for (const g of ghosts) {
        const gx = OX + g.x * CELL + CELL / 2;
        const gy = OY + g.y * CELL + CELL / 2;
        ctx.fillStyle = frightTimer > 0 ? '#2563eb' : g.color;
        ctx.beginPath();
        ctx.arc(gx, gy - 2, CELL * 0.4, Math.PI, 0);
        ctx.lineTo(gx + CELL * 0.4, gy + CELL * 0.38);
        ctx.lineTo(gx - CELL * 0.4, gy + CELL * 0.38);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(gx - 3.5, gy - 3, 2.8, 0, Math.PI * 2); ctx.arc(gx + 3.5, gy - 3, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(gx - 3, gy - 3, 1.4, 0, Math.PI * 2); ctx.arc(gx + 4, gy - 3, 1.4, 0, Math.PI * 2); ctx.fill();
      }

      if (state === 'over') {
        drawCard(ctx, W, H, 'Chomped!', `Score: ${score} · Level ${level}\nBest: ${Math.max(score, api.getBest())}`, '↻ PLAY AGAIN', '#fde047');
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
};
