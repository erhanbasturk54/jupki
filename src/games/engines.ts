import { SFX } from './sfx';
import { EXTRA_ENGINES } from './extraEngines';
import { createDriveWildEngine } from './driveWild';
import { MORE_ENGINES } from './moreEngines';
import { POPULAR_PACK_A } from './popularPackA';
import { POPULAR_PACK_B } from './popularPackB';

export interface GameRuntimeApi {
  onScore: (score: number) => void;
  onGameOver?: (finalScore: number) => void;
  getBest: () => number;
}

export interface GameInstance {
  restart: () => void;
  unmount: () => void;
}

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

function drawOverlayCard(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  title: string,
  subtitle: string,
  btnText: string,
  accent = '#ffe03b'
) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 26, 48, 0.62)';
  ctx.fillRect(0, 0, W, H);
  const cw = 320, ch = 188, cx = (W - cw) / 2, cy = (H - ch) / 2;
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, cx, cy, cw, ch, 22);
  ctx.fill();

  ctx.fillStyle = '#123154';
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

  ctx.fillStyle = accent === '#ffe03b' ? '#162942' : '#ffffff';
  ctx.font = '900 15px ui-rounded, system-ui, sans-serif';
  ctx.fillText(btnText, W / 2, by + 27);
  ctx.restore();
}

function createCanvasStage(container: HTMLElement, W = 640, H = 420) {
  container.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;

  function getPos(evt: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / W, rect.height / H);
    const drawW = W * scale;
    const drawH = H * scale;
    const offX = (rect.width - drawW) / 2;
    const offY = (rect.height - drawH) / 2;
    return {
      x: (evt.clientX - rect.left - offX) / scale,
      y: (evt.clientY - rect.top - offY) / scale,
    };
  }
  return { canvas, ctx, W, H, getPos };
}

export const GAME_ENGINES: Record<string, EngineFactory> = {
  /* -------------------- 1. FLAPPY SKY -------------------- */
  flappy(container, api) {
    const { canvas, ctx, W, H } = createCanvasStage(container, 640, 420);
    let raf = 0, lastT = 0;
    let state: 'ready' | 'playing' | 'over' = 'ready';
    let bird = { x: 175, y: 195, vy: 0, rot: 0, wing: 0 };
    let pipes: { x: number; topH: number; gap: number; passed: boolean }[] = [];
    let particles: { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; r: number; color: string }[] = [];
    const clouds = [{ x: 90, y: 62, s: 1 }, { x: 310, y: 45, s: 0.8 }, { x: 520, y: 78, s: 1.15 }];
    let groundX = 0, score = 0, spawnTimer = 0;

    function reset() {
      state = 'ready';
      bird = { x: 175, y: 195, vy: 0, rot: 0, wing: 0 };
      pipes = []; particles = []; score = 0; spawnTimer = 0;
      api.onScore(0);
    }

    function die() {
      if (state === 'over') return;
      state = 'over';
      SFX.play('over');
      api.onGameOver?.(score);
    }

    function flap() {
      if (state === 'ready') state = 'playing';
      else if (state === 'over') { reset(); state = 'playing'; }
      bird.vy = -310;
      SFX.play('jump');
      for (let i = 0; i < 6; i++) {
        particles.push({
          x: bird.x - 10, y: bird.y + 4,
          vx: -60 - Math.random() * 80, vy: (Math.random() - 0.5) * 90,
          life: 0.45, maxLife: 0.45, r: 3 + Math.random() * 3, color: '#fff4a3'
        });
      }
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
        e.preventDefault();
        flap();
      }
    };
    const onPtr = (e: PointerEvent) => { e.preventDefault(); flap(); };

    window.addEventListener('keydown', onKey);
    canvas.addEventListener('pointerdown', onPtr);

    function update(dt: number) {
      clouds.forEach((c) => { c.x -= 22 * c.s * dt; if (c.x < -70) c.x = W + 70; });
      if (state !== 'over') { groundX = (groundX - 185 * dt) % 48; bird.wing += dt * 12; }
      if (state === 'ready') { bird.y = 195 + Math.sin(performance.now() / 240) * 10; return; }

      if (state === 'playing') {
        bird.vy += 860 * dt;
        bird.y += bird.vy * dt;
        bird.rot = Math.max(-0.45, Math.min(1.2, bird.vy / 420));

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTimer = 1.52;
          const gap = Math.max(108, 134 - Math.min(score, 25) * 0.9);
          const minTop = 50, maxTop = H - 64 - gap - 50;
          pipes.push({ x: W + 40, topH: minTop + Math.random() * (maxTop - minTop), gap, passed: false });
        }

        const speed = 185 + Math.min(score * 2.4, 85);
        for (let i = pipes.length - 1; i >= 0; i--) {
          const p = pipes[i];
          p.x -= speed * dt;
          if (!p.passed && p.x + 28 < bird.x) {
            p.passed = true; score++; api.onScore(score); SFX.play('score');
          }
          if (p.x < -80) pipes.splice(i, 1);
          const r = 14;
          if (bird.x + r > p.x && bird.x - r < p.x + 58) {
            if (bird.y - r < p.topH || bird.y + r > p.topH + p.gap) die();
          }
        }
        if (bird.y + 15 >= H - 56 || bird.y - 15 <= 0) {
          bird.y = Math.min(bird.y, H - 71);
          die();
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
    }

    function draw() {
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#30b5ff'); sky.addColorStop(0.72, '#9ce4ff'); sky.addColorStop(1, '#dcf8ff');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = 'rgba(255, 245, 175, 0.85)';
      ctx.beginPath(); ctx.arc(540, 68, 30, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      clouds.forEach((c) => {
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, 34 * c.s, 14 * c.s, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x + 18 * c.s, c.y - 7 * c.s, 22 * c.s, 12 * c.s, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#7ad979';
      ctx.beginPath(); ctx.moveTo(0, H - 56);
      for (let x = 0; x <= W; x += 160) ctx.quadraticCurveTo(x + 80, H - 105, x + 160, H - 56);
      ctx.fill();

      pipes.forEach((p) => {
        const g = ctx.createLinearGradient(p.x, 0, p.x + 58, 0);
        g.addColorStop(0, '#37c442'); g.addColorStop(0.32, '#86f26b'); g.addColorStop(1, '#1d8a2d');
        ctx.fillStyle = g; ctx.strokeStyle = '#156620'; ctx.lineWidth = 3;
        ctx.fillRect(p.x + 4, 0, 50, p.topH); ctx.strokeRect(p.x + 4, -2, 50, p.topH + 2);
        roundRect(ctx, p.x, p.topH - 22, 58, 22, 5); ctx.fill(); ctx.stroke();
        const botY = p.topH + p.gap;
        ctx.fillRect(p.x + 4, botY, 50, H - botY - 56); ctx.strokeRect(p.x + 4, botY, 50, H - botY - 56);
        roundRect(ctx, p.x, botY, 58, 22, 5); ctx.fill(); ctx.stroke();
      });

      ctx.fillStyle = '#e7c574'; ctx.fillRect(0, H - 56, W, 56);
      ctx.fillStyle = '#4ad152'; ctx.fillRect(0, H - 56, W, 14);
      ctx.fillStyle = '#33b53b';
      for (let x = groundX; x < W + 48; x += 48) ctx.fillRect(x, H - 56, 22, 14);

      particles.forEach((pt) => {
        ctx.globalAlpha = pt.life / pt.maxLife;
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(bird.x, bird.y); ctx.rotate(bird.rot);
      ctx.fillStyle = '#ffd426'; ctx.strokeStyle = '#a85f00'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 20, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff2a8';
      ctx.beginPath(); ctx.ellipse(-5, 3 + Math.sin(bird.wing) * 4, 10, 6.5, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(8, -5, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(10, -5, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff6b2b'; ctx.strokeStyle = '#ad3600'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(16, -2); ctx.lineTo(28, 3); ctx.lineTo(16, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(15, 42, 74, 0.55)'; ctx.lineWidth = 5;
      ctx.font = '900 38px ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.strokeText(String(score), W / 2, 54); ctx.fillText(String(score), W / 2, 54);

      if (state === 'ready') {
        drawOverlayCard(ctx, W, H, 'Flappy Sky', 'Fly through pipes!\nClick, Tap or Space to jump', '▶ PLAY');
      } else if (state === 'over') {
        const best = Math.max(score, api.getBest());
        drawOverlayCard(ctx, W, H, 'Game Over!', `Score: ${score} · Best: ${best}\nTap or press Space to retry`, '↻ PLAY AGAIN', '#25a4f5');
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
        canvas.removeEventListener('pointerdown', onPtr);
      }
    };
  },

  /* -------------------- 2. NEON SNAKE -------------------- */
  snake(container, api) {
    container.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'w-full h-full flex flex-col items-center justify-center relative bg-[#0c7a4c]';
    const canvas = document.createElement('canvas');
    const W = 640, H = 420;
    canvas.width = W; canvas.height = H;
    wrap.appendChild(canvas);

    const dpad = document.createElement('div');
    dpad.className = 'sm:hidden absolute bottom-2 right-2 grid grid-cols-3 gap-1 opacity-90';
    dpad.innerHTML = `
      <div></div><button data-dir="U" class="w-10 h-10 rounded-xl bg-white/90 text-[#104731] font-black shadow">▲</button><div></div>
      <button data-dir="L" class="w-10 h-10 rounded-xl bg-white/90 text-[#104731] font-black shadow">◀</button>
      <button data-dir="D" class="w-10 h-10 rounded-xl bg-white/90 text-[#104731] font-black shadow">▼</button>
      <button data-dir="R" class="w-10 h-10 rounded-xl bg-white/90 text-[#104731] font-black shadow">▶</button>
    `;
    wrap.appendChild(dpad);
    container.appendChild(wrap);

    const ctx = canvas.getContext('2d')!;
    const CELL = 20, COLS = W / CELL, ROWS = H / CELL;
    let raf = 0, lastT = 0, acc = 0;
    let state: 'playing' | 'over' = 'playing';
    let snake: { x: number; y: number }[] = [];
    let dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 };
    let apple = { x: 20, y: 10 };
    let golden: { x: number; y: number; ttl: number } | null = null;
    let score = 0;
    let particles: { x: number; y: number; vx: number; vy: number; life: number; color: string }[] = [];

    function spawnFood(avoidGold: boolean) {
      for (let t = 0; t < 200; t++) {
        const x = Math.floor(Math.random() * COLS);
        const y = Math.floor(Math.random() * ROWS);
        if (snake.some((s) => s.x === x && s.y === y)) continue;
        if (avoidGold && golden && golden.x === x && golden.y === y) continue;
        if (!avoidGold && apple.x === x && apple.y === y) continue;
        return { x, y };
      }
      return { x: 5, y: 5 };
    }

    function reset() {
      state = 'playing';
      snake = [{ x: 12, y: 10 }, { x: 11, y: 10 }, { x: 10, y: 10 }, { x: 9, y: 10 }];
      dir = { x: 1, y: 0 }; nextDir = { x: 1, y: 0 };
      apple = spawnFood(true); golden = null; score = 0; acc = 0; particles = [];
      api.onScore(0);
    }

    function setDirection(nx: number, ny: number) {
      if (state === 'over') { reset(); return; }
      if (nx === -dir.x && ny === -dir.y) return;
      nextDir = { x: nx, y: ny };
    }

    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if (e.code === 'ArrowUp' || e.code === 'KeyW') setDirection(0, -1);
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') setDirection(0, 1);
      else if (e.code === 'ArrowLeft' || e.code === 'KeyA') setDirection(-1, 0);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') setDirection(1, 0);
      else if (e.code === 'Space' && state === 'over') reset();
    };
    const onClick = () => { if (state === 'over') reset(); };

    dpad.addEventListener('pointerdown', (e) => {
      const btn = (e.target as HTMLElement).closest('button');
      if (!btn) return;
      e.preventDefault();
      const d = btn.dataset.dir;
      if (d === 'U') setDirection(0, -1);
      if (d === 'D') setDirection(0, 1);
      if (d === 'L') setDirection(-1, 0);
      if (d === 'R') setDirection(1, 0);
    });

    window.addEventListener('keydown', onKey);
    canvas.addEventListener('pointerdown', onClick);

    function burst(gx: number, gy: number, color: string) {
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2, sp = 50 + Math.random() * 110;
        particles.push({ x: gx * CELL + 10, y: gy * CELL + 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45, color });
      }
    }

    function step() {
      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS || snake.some((s) => s.x === head.x && s.y === head.y)) {
        state = 'over'; SFX.play('over'); api.onGameOver?.(score); return false;
      }
      snake.unshift(head);
      let ate = false;
      if (head.x === apple.x && head.y === apple.y) {
        score += 10; api.onScore(score); SFX.play('score'); burst(apple.x, apple.y, '#ff4d6d');
        apple = spawnFood(true); ate = true;
        if (!golden && Math.random() < 0.25) {
          const g = spawnFood(false); golden = { x: g.x, y: g.y, ttl: 6.5 };
        }
      } else if (golden && head.x === golden.x && head.y === golden.y) {
        score += 30; api.onScore(score); SFX.play('win'); burst(golden.x, golden.y, '#ffe03b');
        golden = null; ate = true;
      }
      if (!ate) snake.pop();
      return true;
    }

    function update(dt: number) {
      if (state === 'playing') {
        const stepTime = Math.max(0.068, 0.125 - Math.min(score, 250) * 0.00022);
        acc += dt;
        while (acc >= stepTime) { acc -= stepTime; if (!step()) break; }
        if (golden) { golden.ttl -= dt; if (golden.ttl <= 0) golden = null; }
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
    }

    function draw() {
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#18b874' : '#15a869';
          ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        }
      }
      const pulse = 1 + Math.sin(performance.now() / 160) * 0.1;
      ctx.fillStyle = '#ff3b5c';
      ctx.beginPath(); ctx.arc(apple.x * CELL + 10, apple.y * CELL + 11, 8 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9ef01a';
      ctx.beginPath(); ctx.ellipse(apple.x * CELL + 13, apple.y * CELL + 3, 4, 2.5, -0.5, 0, Math.PI * 2); ctx.fill();

      if (golden) {
        ctx.fillStyle = '#ffe03b';
        ctx.beginPath(); ctx.arc(golden.x * CELL + 10, golden.y * CELL + 10, 8.5 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      }

      for (let i = snake.length - 1; i >= 0; i--) {
        const s = snake[i], ratio = i / Math.max(1, snake.length - 1);
        ctx.fillStyle = i === 0 ? '#36a3ff' : `hsl(${206 + ratio * 18}, 92%, ${54 - ratio * 10}%)`;
        roundRect(ctx, s.x * CELL + 1.5, s.y * CELL + 1.5, CELL - 3, CELL - 3, i === 0 ? 7 : 5); ctx.fill();
        if (i === 0) {
          const ex1 = s.x * CELL + 10 + dir.x * 4 - dir.y * 4;
          const ey1 = s.y * CELL + 10 + dir.y * 4 + dir.x * 4;
          const ex2 = s.x * CELL + 10 + dir.x * 4 + dir.y * 4;
          const ey2 = s.y * CELL + 10 + dir.y * 4 - dir.x * 4;
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(ex1, ey1, 3.2, 0, Math.PI * 2); ctx.arc(ex2, ey2, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.arc(ex1 + dir.x, ey1 + dir.y, 1.6, 0, Math.PI * 2); ctx.arc(ex2 + dir.x, ey2 + dir.y, 1.6, 0, Math.PI * 2); ctx.fill();
        }
      }

      particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life * 2);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;

      if (state === 'over') {
        drawOverlayCard(ctx, W, H, 'Crashed!', `Score: ${score} · Best: ${Math.max(score, api.getBest())}\nGold apples give +30 bonus!`, '↻ PLAY AGAIN', '#25a4f5');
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
        canvas.removeEventListener('pointerdown', onClick);
      }
    };
  },

  /* -------------------- 3. 2048 CUBE -------------------- */
  game2048(container, api) {
    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'w-full h-full flex flex-col items-center justify-center p-2.5 sm:p-4 bg-gradient-to-br from-[#ff9838] to-[#ff4d6d] relative overflow-hidden';
    root.innerHTML = `
      <div style="width:min(92cqw, calc(100cqh - 68px), 350px)" class="flex flex-col">
        <div class="flex items-center justify-between mb-2 text-white shrink-0">
          <div class="flex items-center gap-2">
            <span class="bg-white/20 backdrop-blur px-3 py-1 rounded-xl text-xs font-black">SCORE: <span id="g2Score">0</span></span>
            <span id="g2WonBadge" class="hidden bg-[#ffe03b] text-[#3d2100] px-2.5 py-1 rounded-xl text-xs font-black">🎉 2048!</span>
          </div>
          <button id="g2UndoBtn" type="button" class="bg-white/25 hover:bg-white/35 text-white px-3 py-1 rounded-xl text-xs font-black transition cursor-pointer">↶ Undo</button>
        </div>
        <div id="g2Board" class="w-full grid grid-cols-4 gap-2 bg-[#5a2638]/40 p-2 sm:p-2.5 rounded-2xl aspect-square shadow-inner"></div>
      </div>
      <div id="g2Over" class="hidden absolute inset-0 bg-[#0d1d34]/75 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl p-6 text-center max-w-xs w-full shadow-2xl">
          <div class="text-3xl mb-1">🧩</div>
          <h3 class="text-xl font-black text-[#123154] mb-1">No Moves Left!</h3>
          <p id="g2OverText" class="text-xs font-bold text-[#5a7fa6] mb-4"></p>
          <button id="g2RetryBtn" type="button" class="btn-jupki bg-[#25a4f5] text-white px-5 py-2.5 text-sm shadow-[0_4px_0_#1074b5]">↻ Play Again</button>
        </div>
      </div>
    `;
    container.appendChild(root);

    const boardEl = root.querySelector('#g2Board') as HTMLDivElement;
    const scoreEl = root.querySelector('#g2Score') as HTMLSpanElement;
    const wonBadge = root.querySelector('#g2WonBadge') as HTMLSpanElement;
    const overEl = root.querySelector('#g2Over') as HTMLDivElement;
    const overText = root.querySelector('#g2OverText') as HTMLParagraphElement;
    const undoBtn = root.querySelector('#g2UndoBtn') as HTMLButtonElement;

    const COLORS: Record<number, [string, string]> = {
      0: ['rgba(255,255,255,0.22)', 'transparent'],
      2: ['#fff8e6', '#6b4d35'], 4: ['#ffebc2', '#6b4d35'], 8: ['#ffb357', '#fff'],
      16: ['#ff884d', '#fff'], 32: ['#ff624d', '#fff'], 64: ['#ff3b5c', '#fff'],
      128: ['#ffd147', '#4f2c00'], 256: ['#ffc226', '#4f2c00'], 512: ['#ffb000', '#fff'],
      1024: ['#24b8ff', '#fff'], 2048: ['#00d68f', '#fff'],
    };

    let grid: number[][] = [], score = 0, prevState: { grid: number[][]; score: number } | null = null, won = false;
    let touchStart: { x: number; y: number } | null = null;

    function addRandom() {
      const empty: [number, number][] = [];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (grid[r][c] === 0) empty.push([r, c]);
      if (!empty.length) return;
      const [r, c] = empty[Math.floor(Math.random() * empty.length)];
      grid[r][c] = Math.random() < 0.9 ? 2 : 4;
    }

    function render(mergedKeys = new Set<string>()) {
      boardEl.innerHTML = '';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const v = grid[r][c];
          const [bg, fg] = COLORS[v] || ['#1e293b', '#ffffff'];
          const cell = document.createElement('div');
          const sz = v >= 1024 ? 'text-lg sm:text-xl' : v >= 128 ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl';
          cell.className = `rounded-xl flex items-center justify-center font-black select-none ${sz} ${mergedKeys.has(r + ',' + c) ? 'anim-pop' : ''}`;
          cell.style.background = bg;
          cell.style.color = fg;
          cell.style.boxShadow = v ? '0 3px 0 rgba(0,0,0,0.14)' : 'none';
          cell.textContent = v ? String(v) : '';
          boardEl.appendChild(cell);
        }
      }
      scoreEl.textContent = String(score);
      api.onScore(score);
      wonBadge.classList.toggle('hidden', !won);
      undoBtn.style.opacity = prevState ? '1' : '0.45';
    }

    function canMove() {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (grid[r][c] === 0) return true;
          if (c < 3 && grid[r][c] === grid[r][c + 1]) return true;
          if (r < 3 && grid[r][c] === grid[r + 1][c]) return true;
        }
      }
      return false;
    }

    function slideLine(line: number[]) {
      const vals = line.filter((v) => v !== 0);
      const out: number[] = [];
      let gained = 0;
      const mergedIdx: number[] = [];
      for (let i = 0; i < vals.length; i++) {
        if (vals[i] === vals[i + 1]) {
          const nv = vals[i] * 2;
          out.push(nv); mergedIdx.push(out.length - 1); gained += nv;
          if (nv === 2048 && !won) { won = true; SFX.play('win'); }
          i++;
        } else out.push(vals[i]);
      }
      while (out.length < 4) out.push(0);
      return { out, gained, mergedIdx };
    }

    function move(dir: 'L' | 'R' | 'U' | 'D') {
      const backup = grid.map((r) => [...r]);
      const backupScore = score;
      let moved = false, totalGain = 0;
      const mergedKeys = new Set<string>();

      for (let i = 0; i < 4; i++) {
        const line: number[] = [];
        for (let j = 0; j < 4; j++) {
          if (dir === 'L') line.push(grid[i][j]);
          if (dir === 'R') line.push(grid[i][3 - j]);
          if (dir === 'U') line.push(grid[j][i]);
          if (dir === 'D') line.push(grid[3 - j][i]);
        }
        const { out, gained, mergedIdx } = slideLine(line);
        totalGain += gained;
        for (let j = 0; j < 4; j++) {
          let r = i, c = j;
          if (dir === 'R') c = 3 - j;
          if (dir === 'U') { r = j; c = i; }
          if (dir === 'D') { r = 3 - j; c = i; }
          if (grid[r][c] !== out[j]) moved = true;
          grid[r][c] = out[j];
          if (mergedIdx.includes(j)) mergedKeys.add(r + ',' + c);
        }
      }

      if (!moved) return;
      prevState = { grid: backup, score: backupScore };
      score += totalGain;
      if (totalGain > 0) SFX.play('merge', Math.log2(totalGain)); else SFX.play('click');
      addRandom();
      render(mergedKeys);

      if (!canMove()) {
        SFX.play('over');
        api.onGameOver?.(score);
        overText.textContent = `Score: ${score} · Best: ${Math.max(score, api.getBest())}`;
        overEl.classList.remove('hidden');
      }
    }

    function reset() {
      grid = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
      score = 0; prevState = null; won = false;
      overEl.classList.add('hidden');
      addRandom(); addRandom(); render();
    }

    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') move('L');
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') move('R');
      else if (e.code === 'ArrowUp' || e.code === 'KeyW') move('U');
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') move('D');
    };

    boardEl.addEventListener('pointerdown', (e) => { touchStart = { x: e.clientX, y: e.clientY }; });
    boardEl.addEventListener('pointerup', (e) => {
      if (!touchStart) return;
      const dx = e.clientX - touchStart.x, dy = e.clientY - touchStart.y;
      touchStart = null;
      if (Math.hypot(dx, dy) < 22) return;
      if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'R' : 'L');
      else move(dy > 0 ? 'D' : 'U');
    });

    undoBtn.addEventListener('click', () => {
      if (!prevState) return;
      grid = prevState.grid; score = prevState.score; prevState = null;
      overEl.classList.add('hidden'); SFX.play('click'); render();
    });
    root.querySelector('#g2RetryBtn')?.addEventListener('click', reset);
    window.addEventListener('keydown', onKey);
    reset();

    return { restart: reset, unmount() { window.removeEventListener('keydown', onKey); } };
  },

  /* -------------------- 4. BRICK BREAKER -------------------- */
  breakout(container, api) {
    const { canvas, ctx, W, H, getPos } = createCanvasStage(container, 640, 420);
    let raf = 0, lastT = 0;
    let state: 'playing' | 'over' = 'playing';
    let paddle = { x: W / 2, w: 112, h: 14, wideTimer: 0 };
    let balls: { x: number; y: number; vx: number; vy: number; r: number; trail: { x: number; y: number }[] }[] = [];
    let bricks: { x: number; y: number; w: number; h: number; hp: number; color: string }[] = [];
    let powerups: { x: number; y: number; type: 'wide' | 'multi' }[] = [];
    let particles: { x: number; y: number; vx: number; vy: number; life: number; color: string }[] = [];
    let score = 0, lives = 3, level = 1;
    const keys = { left: false, right: false };
    const ROW_COLORS = ['#ff4d6d', '#ff8c2b', '#ffd83b', '#3ad66b', '#2cc8ff'];

    function buildLevel(lv: number) {
      bricks = [];
      const cols = 9, rows = Math.min(6, 4 + Math.floor((lv - 1) / 2));
      const pad = 8, bw = (W - 60 - (cols - 1) * pad) / cols, bh = 22;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          bricks.push({
            x: 30 + c * (bw + pad), y: 48 + r * (bh + pad), w: bw, h: bh,
            hp: r === 0 && lv >= 2 ? 2 : 1, color: ROW_COLORS[r % ROW_COLORS.length]
          });
        }
      }
    }

    function spawnBall() {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 0.7;
      const sp = 310 + level * 22;
      balls = [{ x: paddle.x, y: H - 46, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: 8, trail: [] }];
    }

    function reset() {
      state = 'playing'; score = 0; lives = 3; level = 1;
      paddle = { x: W / 2, w: 112, h: 14, wideTimer: 0 };
      powerups = []; particles = [];
      buildLevel(level); spawnBall(); api.onScore(0);
    }

    const onMove = (e: PointerEvent) => { const p = getPos(e); paddle.x = Math.max(paddle.w / 2, Math.min(W - paddle.w / 2, p.x)); };
    const onDown = (e: PointerEvent) => { onMove(e); if (state === 'over') reset(); };
    const onKD = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); keys.left = true; }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); keys.right = true; }
      if (e.code === 'Space' && state === 'over') { e.preventDefault(); reset(); }
    };
    const onKU = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKD);
    window.addEventListener('keyup', onKU);

    function update(dt: number) {
      if (state !== 'playing') return;
      if (keys.left) paddle.x -= 440 * dt;
      if (keys.right) paddle.x += 440 * dt;
      if (paddle.wideTimer > 0) { paddle.wideTimer -= dt; paddle.w = 160; } else paddle.w = 112;
      paddle.x = Math.max(paddle.w / 2, Math.min(W - paddle.w / 2, paddle.x));

      for (let bi = balls.length - 1; bi >= 0; bi--) {
        const b = balls[bi];
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 7) b.trail.shift();
        b.x += b.vx * dt; b.y += b.vy * dt;

        if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx); SFX.play('click'); }
        if (b.x + b.r > W) { b.x = W - b.r; b.vx = -Math.abs(b.vx); SFX.play('click'); }
        if (b.y - b.r < 0) { b.y = b.r; b.vy = Math.abs(b.vy); SFX.play('click'); }

        const py = H - 30;
        if (b.vy > 0 && b.y + b.r >= py && b.y - b.r <= py + paddle.h && b.x >= paddle.x - paddle.w / 2 - 4 && b.x <= paddle.x + paddle.w / 2 + 4) {
          const hit = (b.x - paddle.x) / (paddle.w / 2);
          const sp = Math.min(480, Math.hypot(b.vx, b.vy) * 1.015);
          const ang = -Math.PI / 2 + hit * 1.05;
          b.vx = Math.cos(ang) * sp; b.vy = Math.sin(ang) * sp; b.y = py - b.r;
          SFX.play('jump');
        }

        for (let i = bricks.length - 1; i >= 0; i--) {
          const br = bricks[i];
          if (b.x + b.r > br.x && b.x - b.r < br.x + br.w && b.y + b.r > br.y && b.y - b.r < br.y + br.h) {
            const ox = Math.min(b.x + b.r - br.x, br.x + br.w - (b.x - b.r));
            const oy = Math.min(b.y + b.r - br.y, br.y + br.h - (b.y - b.r));
            if (ox < oy) b.vx *= -1; else b.vy *= -1;
            br.hp--;
            if (br.hp <= 0) {
              score += 15; api.onScore(score); SFX.play('pop', Math.random() * 5);
              for (let k = 0; k < 8; k++) particles.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, vx: (Math.random() - 0.5) * 180, vy: (Math.random() - 0.5) * 180, life: 0.4, color: br.color });
              if (Math.random() < 0.17) powerups.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, type: Math.random() < 0.5 ? 'wide' : 'multi' });
              bricks.splice(i, 1);
            } else SFX.play('hit');
            break;
          }
        }
        if (b.y > H + 20) balls.splice(bi, 1);
      }

      if (balls.length === 0) {
        lives--;
        if (lives <= 0) { state = 'over'; SFX.play('over'); api.onGameOver?.(score); }
        else { SFX.play('hit'); spawnBall(); }
      }

      for (let i = powerups.length - 1; i >= 0; i--) {
        const p = powerups[i];
        p.y += 145 * dt;
        if (p.y >= H - 36 && p.y <= H - 10 && Math.abs(p.x - paddle.x) < paddle.w / 2 + 12) {
          SFX.play('win');
          if (p.type === 'wide') paddle.wideTimer = 9;
          else if (balls.length < 4 && balls[0]) balls.push({ x: balls[0].x, y: balls[0].y, vx: -balls[0].vx, vy: -Math.abs(balls[0].vy), r: 8, trail: [] });
          powerups.splice(i, 1);
        } else if (p.y > H + 20) powerups.splice(i, 1);
      }

      if (bricks.length === 0) {
        level++; score += 100; api.onScore(score); SFX.play('win'); buildLevel(level); spawnBall();
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
    }

    function draw() {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#10294e'); bg.addColorStop(1, '#09182e');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#9ac8f5'; ctx.font = '800 14px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText(`Level ${level}`, 20, 26);
      ctx.textAlign = 'right'; ctx.fillText('❤️'.repeat(Math.max(0, lives)), W - 20, 26);

      bricks.forEach((br) => {
        ctx.fillStyle = br.color; roundRect(ctx, br.x, br.y, br.w, br.h, 6); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(br.x + 4, br.y + 3, br.w - 8, 5);
        if (br.hp > 1) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; roundRect(ctx, br.x + 1, br.y + 1, br.w - 2, br.h - 2, 6); ctx.stroke(); }
      });

      powerups.forEach((p) => {
        ctx.fillStyle = p.type === 'wide' ? '#ffe03b' : '#3ad66b';
        roundRect(ctx, p.x - 24, p.y - 10, 48, 20, 10); ctx.fill();
        ctx.fillStyle = '#0f2540'; ctx.font = '900 11px system-ui'; ctx.textAlign = 'center';
        ctx.fillText(p.type === 'wide' ? 'WIDE' : '2x BALL', p.x, p.y + 4);
      });

      ctx.fillStyle = paddle.wideTimer > 0 ? '#ffe03b' : '#2ec5ff';
      roundRect(ctx, paddle.x - paddle.w / 2, H - 30, paddle.w, paddle.h, 8); ctx.fill();

      balls.forEach((b) => {
        b.trail.forEach((t, idx) => {
          ctx.globalAlpha = ((idx + 1) / (b.trail.length + 2)) * 0.45;
          ctx.fillStyle = '#7de5ff'; ctx.beginPath(); ctx.arc(t.x, t.y, b.r * 0.75, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
      });

      particles.forEach((pt) => { ctx.globalAlpha = Math.max(0, pt.life * 2.4); ctx.fillStyle = pt.color; ctx.fillRect(pt.x - 3, pt.y - 3, 6, 6); });
      ctx.globalAlpha = 1;

      if (state === 'over') {
        drawOverlayCard(ctx, W, H, 'Game Over!', `Score: ${score} · Level: ${level}\nBest: ${Math.max(score, api.getBest())}`, '↻ PLAY AGAIN', '#25a4f5');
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

  /* -------------------- 5. GALAXY BLASTER -------------------- */
  shooter(container, api) {
    const { canvas, ctx, W, H, getPos } = createCanvasStage(container, 640, 420);
    let raf = 0, lastT = 0;
    let state: 'playing' | 'over' = 'playing';
    let ship = { x: W / 2, y: H - 56, targetX: W / 2, targetY: H - 56, invuln: 0, tripleTimer: 0 };
    const stars = Array.from({ length: 55 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: 1 + Math.random() * 2.2 }));
    let bullets: { x: number; y: number; vx: number; vy: number }[] = [];
    let enemies: { x: number; y: number; hp: number; r: number; vy: number; phase: number; sway: number; color: string; shootCd: number }[] = [];
    let eBullets: { x: number; y: number; vy: number }[] = [];
    let particles: { x: number; y: number; vx: number; vy: number; life: number; color: string }[] = [];
    let pickups: { x: number; y: number }[] = [];
    let score = 0, lives = 3, wave = 1, fireCd = 0, spawnCd = 0.6;
    const keys: Record<string, boolean> = {};

    function reset() {
      state = 'playing';
      ship = { x: W / 2, y: H - 56, targetX: W / 2, targetY: H - 56, invuln: 0, tripleTimer: 0 };
      bullets = []; enemies = []; eBullets = []; particles = []; pickups = [];
      score = 0; lives = 3; wave = 1; fireCd = 0; spawnCd = 0.5;
      api.onScore(0);
    }

    const onMove = (e: PointerEvent) => {
      const p = getPos(e);
      ship.targetX = Math.max(26, Math.min(W - 26, p.x));
      ship.targetY = Math.max(H * 0.45, Math.min(H - 28, p.y));
    };
    const onDown = (e: PointerEvent) => { onMove(e); if (state === 'over') reset(); };
    const onKD = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      keys[e.code] = true;
      if (e.code === 'Space' && state === 'over') reset();
    };
    const onKU = (e: KeyboardEvent) => { keys[e.code] = false; };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKD);
    window.addEventListener('keyup', onKU);

    function explode(x: number, y: number, color: string, count = 12) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2, sp = 50 + Math.random() * 140;
        particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45, color });
      }
    }

    function hitShip() {
      lives--; ship.invuln = 1.6; explode(ship.x, ship.y, '#47f5ff', 16);
      if (lives <= 0) { state = 'over'; SFX.play('over'); api.onGameOver?.(score); }
      else SFX.play('hit');
    }

    function update(dt: number) {
      stars.forEach((s) => { s.y += s.s * 38 * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } });
      if (state !== 'playing') return;

      if (keys.ArrowLeft || keys.KeyA) ship.targetX -= 360 * dt;
      if (keys.ArrowRight || keys.KeyD) ship.targetX += 360 * dt;
      if (keys.ArrowUp || keys.KeyW) ship.targetY -= 260 * dt;
      if (keys.ArrowDown || keys.KeyS) ship.targetY += 260 * dt;
      ship.targetX = Math.max(26, Math.min(W - 26, ship.targetX));
      ship.targetY = Math.max(H * 0.42, Math.min(H - 28, ship.targetY));
      ship.x += (ship.targetX - ship.x) * Math.min(1, dt * 16);
      ship.y += (ship.targetY - ship.y) * Math.min(1, dt * 16);
      if (ship.invuln > 0) ship.invuln -= dt;
      if (ship.tripleTimer > 0) ship.tripleTimer -= dt;
      wave = 1 + Math.floor(score / 180);

      fireCd -= dt;
      if (fireCd <= 0) {
        fireCd = ship.tripleTimer > 0 ? 0.16 : 0.21;
        bullets.push({ x: ship.x, y: ship.y - 22, vx: 0, vy: -520 });
        if (ship.tripleTimer > 0) {
          bullets.push({ x: ship.x - 12, y: ship.y - 12, vx: -85, vy: -500 });
          bullets.push({ x: ship.x + 12, y: ship.y - 12, vx: 85, vy: -500 });
        }
        SFX.play('laser');
      }

      spawnCd -= dt;
      if (spawnCd <= 0) {
        spawnCd = Math.max(0.32, 0.95 - wave * 0.07);
        const heavy = Math.random() < Math.min(0.35, wave * 0.07);
        enemies.push({
          x: 34 + Math.random() * (W - 68), y: -26, hp: heavy ? 3 : 1, r: heavy ? 22 : 16,
          vy: heavy ? 78 + wave * 6 : 115 + wave * 11, phase: Math.random() * Math.PI * 2,
          sway: heavy ? 30 : 65, color: heavy ? '#ffb703' : '#ff4d6d', shootCd: 1.2 + Math.random() * 1.4
        });
      }

      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i]; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.y < -15) bullets.splice(i, 1);
      }

      for (let i = eBullets.length - 1; i >= 0; i--) {
        const eb = eBullets[i]; eb.y += eb.vy * dt;
        if (eb.y > H + 15) { eBullets.splice(i, 1); continue; }
        if (ship.invuln <= 0 && Math.hypot(eb.x - ship.x, eb.y - ship.y) < 19) { eBullets.splice(i, 1); hitShip(); }
      }

      for (let i = enemies.length - 1; i >= 0; i--) {
        const en = enemies[i];
        en.y += en.vy * dt;
        en.x = Math.max(24, Math.min(W - 24, en.x + Math.sin(en.y / 38 + en.phase) * en.sway * dt));
        en.shootCd -= dt;
        if (en.shootCd <= 0 && en.y > 20 && en.y < H - 150) { en.shootCd = 2 + Math.random(); eBullets.push({ x: en.x, y: en.y + 14, vy: 220 + wave * 12 }); }

        let dead = false;
        for (let j = bullets.length - 1; j >= 0; j--) {
          const b = bullets[j];
          if (Math.hypot(b.x - en.x, b.y - en.y) < en.r + 6) {
            bullets.splice(j, 1); en.hp--;
            if (en.hp <= 0) {
              score += en.r > 18 ? 30 : 10; api.onScore(score); SFX.play('pop', 2); explode(en.x, en.y, en.color, 14);
              if (Math.random() < 0.14) pickups.push({ x: en.x, y: en.y });
              enemies.splice(i, 1); dead = true;
            } else SFX.play('hit');
            break;
          }
        }
        if (dead) continue;
        if (ship.invuln <= 0 && Math.hypot(en.x - ship.x, en.y - ship.y) < en.r + 16) { explode(en.x, en.y, en.color, 10); enemies.splice(i, 1); hitShip(); continue; }
        if (en.y > H + 30) enemies.splice(i, 1);
      }

      for (let i = pickups.length - 1; i >= 0; i--) {
        const p = pickups[i]; p.y += 120 * dt;
        if (Math.hypot(p.x - ship.x, p.y - ship.y) < 28) { ship.tripleTimer = 7; SFX.play('win'); pickups.splice(i, 1); }
        else if (p.y > H + 20) pickups.splice(i, 1);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
    }

    function draw() {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#071630'); bg.addColorStop(1, '#0d2e5c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#fff';
      stars.forEach((s) => { ctx.globalAlpha = 0.35 + s.s * 0.22; ctx.fillRect(s.x, s.y, s.s, s.s); });
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#47f5ff'; bullets.forEach((b) => { roundRect(ctx, b.x - 3, b.y - 10, 6, 18, 3); ctx.fill(); });
      ctx.fillStyle = '#ff6b6b'; eBullets.forEach((eb) => { ctx.beginPath(); ctx.arc(eb.x, eb.y, 5, 0, Math.PI * 2); ctx.fill(); });

      pickups.forEach((p) => {
        ctx.fillStyle = '#ffe03b'; ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#123154'; ctx.font = '900 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('3x', p.x, p.y + 4);
      });

      enemies.forEach((en) => {
        ctx.fillStyle = en.color; ctx.beginPath(); ctx.ellipse(en.x, en.y, en.r, en.r * 0.68, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(en.x - 6, en.y - 2, 3.2, 0, Math.PI * 2); ctx.arc(en.x + 6, en.y - 2, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(en.x - 6, en.y - 1, 1.5, 0, Math.PI * 2); ctx.arc(en.x + 6, en.y - 1, 1.5, 0, Math.PI * 2); ctx.fill();
      });

      if (ship.invuln <= 0 || Math.floor(ship.invuln * 14) % 2 === 0) {
        ctx.save(); ctx.translate(ship.x, ship.y);
        ctx.fillStyle = '#ff8c2b'; ctx.beginPath(); ctx.moveTo(-6, 16); ctx.lineTo(0, 26 + Math.random() * 7); ctx.lineTo(6, 16); ctx.fill();
        ctx.fillStyle = '#2cc8ff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(20, 16); ctx.lineTo(6, 10); ctx.lineTo(0, 18); ctx.lineTo(-6, 10); ctx.lineTo(-20, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe03b'; ctx.beginPath(); ctx.ellipse(0, -4, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      particles.forEach((pt) => { ctx.globalAlpha = Math.max(0, pt.life * 2.2); ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2); ctx.fill(); });
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#bfe3ff'; ctx.font = '800 14px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText(`Wave ${wave}` + (ship.tripleTimer > 0 ? '  ⚡ 3x LASER!' : ''), 18, 26);
      ctx.textAlign = 'right'; ctx.fillText('❤️'.repeat(Math.max(0, lives)), W - 18, 26);

      if (state === 'over') {
        drawOverlayCard(ctx, W, H, 'Ship Destroyed!', `Score: ${score} · Wave: ${wave}\nBest: ${Math.max(score, api.getBest())}`, '↻ PLAY AGAIN', '#25a4f5');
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

  /* -------------------- 6. STACK TOWER -------------------- */
  stack(container, api) {
    const { canvas, ctx, W, H } = createCanvasStage(container, 640, 420);
    let raf = 0, lastT = 0;
    let state: 'playing' | 'over' = 'playing';
    let blocks: { x: number; y: number; w: number; color: string }[] = [];
    let current: { x: number; y: number; w: number; dir: number; speed: number; color: string } | null = null;
    let debris: { x: number; y: number; w: number; vy: number; rot: number; vrot: number; color: string }[] = [];
    let popups: { x: number; y: number; text: string; life: number }[] = [];
    let camY = 0, targetCamY = 0, score = 0, streak = 0;
    const BH = 28;
    const colorFor = (i: number) => `hsl(${(i * 22 + 195) % 360}, 86%, 58%)`;

    function spawnNext() {
      const top = blocks[blocks.length - 1];
      const dir = blocks.length % 2 === 0 ? 1 : -1;
      current = { x: dir === 1 ? 40 : W - 40 - top.w, y: top.y - BH, w: top.w, dir, speed: Math.min(460, 215 + score * 9), color: colorFor(blocks.length) };
      targetCamY = Math.max(0, (blocks.length - 6) * BH);
    }

    function reset() {
      state = 'playing'; score = 0; streak = 0; camY = 0; targetCamY = 0; debris = []; popups = [];
      blocks = [{ x: W / 2 - 115, y: H - 54, w: 230, color: colorFor(0) }];
      api.onScore(0); spawnNext();
    }

    function drop() {
      if (state === 'over') { reset(); return; }
      if (!current) return;
      const prev = blocks[blocks.length - 1];
      const diff = current.x - prev.x, absDiff = Math.abs(diff);

      if (absDiff >= current.w) {
        debris.push({ x: current.x, y: current.y, w: current.w, vy: 40, rot: 0, vrot: current.dir * 2, color: current.color });
        current = null; state = 'over'; SFX.play('over'); api.onGameOver?.(score); return;
      }

      if (absDiff <= 7) {
        streak++;
        const bonusW = streak >= 4 ? Math.min(230, prev.w + 8) : prev.w;
        blocks.push({ x: prev.x - (bonusW - prev.w) / 2, y: current.y, w: bonusW, color: current.color });
        score += 2; popups.push({ x: W / 2, y: current.y - 12, text: `PERFECT! x${streak}`, life: 0.9 });
        SFX.play('stack', score + 4);
      } else {
        streak = 0;
        const ox = Math.max(prev.x, current.x), ow = current.w - absDiff;
        blocks.push({ x: ox, y: current.y, w: ow, color: current.color });
        debris.push({ x: diff > 0 ? ox + ow : current.x, y: current.y, w: absDiff, vy: 0, rot: 0, vrot: diff > 0 ? 2.4 : -2.4, color: current.color });
        score += 1; SFX.play('stack', score);
      }
      api.onScore(score); spawnNext();
    }

    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'Enter') { e.preventDefault(); drop(); }
    };
    const onPtr = (e: PointerEvent) => { e.preventDefault(); drop(); };

    window.addEventListener('keydown', onKey);
    canvas.addEventListener('pointerdown', onPtr);

    function update(dt: number) {
      camY += (targetCamY - camY) * Math.min(1, dt * 7);
      if (state === 'playing' && current) {
        current.x += current.dir * current.speed * dt;
        if (current.x <= 24) { current.x = 24; current.dir = 1; }
        if (current.x + current.w >= W - 24) { current.x = W - 24 - current.w; current.dir = -1; }
      }
      for (let i = debris.length - 1; i >= 0; i--) {
        const d = debris[i]; d.vy += 680 * dt; d.y += d.vy * dt; d.rot += d.vrot * dt;
        if (d.y > H + camY + 120) debris.splice(i, 1);
      }
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i]; p.y -= 42 * dt; p.life -= dt;
        if (p.life <= 0) popups.splice(i, 1);
      }
    }

    function draw() {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#1e2f54'); bg.addColorStop(1, '#31588a');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      ctx.save(); ctx.translate(0, camY);
      blocks.forEach((b) => {
        ctx.fillStyle = b.color; roundRect(ctx, b.x, b.y, b.w, BH - 2, 6); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(b.x + 4, b.y + 3, b.w - 8, 5);
      });
      if (current) {
        ctx.fillStyle = current.color; roundRect(ctx, current.x, current.y, current.w, BH - 2, 6); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
      }
      debris.forEach((d) => {
        ctx.save(); ctx.translate(d.x + d.w / 2, d.y + BH / 2); ctx.rotate(d.rot);
        ctx.fillStyle = d.color; ctx.globalAlpha = 0.8; ctx.fillRect(-d.w / 2, -BH / 2, d.w, BH - 2); ctx.restore();
      });
      ctx.globalAlpha = 1;
      popups.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = '#ffe03b';
        ctx.font = '900 20px ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.text, p.x, p.y);
      });
      ctx.globalAlpha = 1; ctx.restore();

      ctx.fillStyle = '#fff'; ctx.font = '900 40px ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(score), W / 2, 54);
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '700 13px ui-rounded, system-ui, sans-serif'; ctx.fillText('Tap or press Space when aligned!', W / 2, 76);

      if (state === 'over') {
        drawOverlayCard(ctx, W, H, 'Tower Fell!', `Score: ${score} · Best: ${Math.max(score, api.getBest())}\n4 Perfects in a row widen your block!`, '↻ PLAY AGAIN', '#25a4f5');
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
        canvas.removeEventListener('pointerdown', onPtr);
      }
    };
  },

  /* -------------------- 7. JUMP DASH -------------------- */
  runner(container, api) {
    const { canvas, ctx, W, H } = createCanvasStage(container, 640, 420);
    let raf = 0, lastT = 0;
    let state: 'playing' | 'over' = 'playing';
    const GROUND = H - 72;
    let hero = { x: 110, y: GROUND - 38, vy: 0, w: 36, h: 38, jumps: 0, rot: 0 };
    let obstacles: { x: number; y: number; w: number; h: number; air: boolean }[] = [];
    let coins: { x: number; y: number; r: number }[] = [];
    let dust: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    let dist = 0, bonus = 0, speed = 290, spawnCd = 1, coinCd = 0.7;

    function reset() {
      state = 'playing';
      hero = { x: 110, y: GROUND - 38, vy: 0, w: 36, h: 38, jumps: 0, rot: 0 };
      obstacles = []; coins = []; dust = []; dist = 0; bonus = 0; speed = 290; spawnCd = 0.9; coinCd = 0.6;
      api.onScore(0);
    }

    function jump() {
      if (state === 'over') { reset(); return; }
      if (hero.jumps < 2) {
        hero.vy = hero.jumps === 0 ? -490 : -430; hero.jumps++; SFX.play('jump');
        for (let i = 0; i < 6; i++) dust.push({ x: hero.x + 12, y: hero.y + hero.h, vx: -60 - Math.random() * 60, vy: -20 - Math.random() * 50, life: 0.35 });
      }
    }

    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); jump(); }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); hero.vy = Math.max(hero.vy, 420); }
    };
    const onPtr = (e: PointerEvent) => { e.preventDefault(); jump(); };

    window.addEventListener('keydown', onKey);
    canvas.addEventListener('pointerdown', onPtr);

    function update(dt: number) {
      if (state !== 'playing') return;
      speed = Math.min(520, 290 + dist * 0.25);
      dist += speed * dt * 0.08;
      const sc = Math.floor(dist) + bonus;
      api.onScore(sc);

      hero.vy += 1320 * dt; hero.y += hero.vy * dt;
      if (hero.y >= GROUND - hero.h) { hero.y = GROUND - hero.h; hero.vy = 0; hero.jumps = 0; hero.rot = 0; }
      else hero.rot += dt * 7;

      spawnCd -= dt;
      if (spawnCd <= 0) {
        spawnCd = Math.max(0.75, 1.45 - dist * 0.0012) + Math.random() * 0.45;
        const air = Math.random() < 0.28 && dist > 35;
        obstacles.push({ x: W + 30, y: air ? GROUND - 88 : GROUND - 36, w: air ? 36 : 30 + Math.random() * 14, h: air ? 26 : 36, air });
      }
      coinCd -= dt;
      if (coinCd <= 0) { coinCd = 0.8 + Math.random() * 0.9; coins.push({ x: W + 30, y: GROUND - 34 - Math.random() * 90, r: 10 }); }

      for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i]; o.x -= speed * dt;
        if (o.x + o.w < -20) { obstacles.splice(i, 1); continue; }
        if (hero.x + 6 < o.x + o.w - 5 && hero.x + hero.w - 6 > o.x + 5 && hero.y + 6 < o.y + o.h - 4 && hero.y + hero.h - 4 > o.y + 5) {
          state = 'over'; SFX.play('over'); api.onGameOver?.(sc);
        }
      }
      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i]; c.x -= speed * dt;
        if (Math.hypot((hero.x + hero.w / 2) - c.x, (hero.y + hero.h / 2) - c.y) < 26) { bonus += 15; SFX.play('score'); coins.splice(i, 1); }
        else if (c.x < -20) coins.splice(i, 1);
      }
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i]; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt;
        if (d.life <= 0) dust.splice(i, 1);
      }
    }

    function draw() {
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#ff8e3c'); sky.addColorStop(0.65, '#ffd76a'); sky.addColorStop(1, '#fff3b8');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff8d4'; ctx.beginPath(); ctx.arc(510, 86, 36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#253952'; ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = '#38d98b'; ctx.fillRect(0, GROUND, W, 10);

      coins.forEach((c) => { ctx.fillStyle = '#ffd900'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
      obstacles.forEach((o) => {
        if (o.air) { ctx.fillStyle = '#ff4d6d'; roundRect(ctx, o.x, o.y, o.w, o.h, 8); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(o.x + 6, o.y + 8, 8, 8); }
        else { ctx.fillStyle = '#ff3b5c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(o.x, o.y + o.h); ctx.lineTo(o.x + o.w / 2, o.y); ctx.lineTo(o.x + o.w, o.y + o.h); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      });
      dust.forEach((d) => { ctx.globalAlpha = Math.max(0, d.life * 2.5); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(d.x, d.y, 4, 0, Math.PI * 2); ctx.fill(); });
      ctx.globalAlpha = 1;

      ctx.save(); ctx.translate(hero.x + hero.w / 2, hero.y + hero.h / 2); ctx.rotate(hero.rot);
      ctx.fillStyle = '#24b8ff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      roundRect(ctx, -hero.w / 2, -hero.h / 2, hero.w, hero.h, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-6, -4, 4, 0, Math.PI * 2); ctx.arc(7, -4, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(-4.5, -4, 2, 0, Math.PI * 2); ctx.arc(8.5, -4, 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const sc = Math.floor(dist) + bonus;
      ctx.fillStyle = '#1b3554'; ctx.font = '900 24px ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(`Score: ${sc}`, 20, 36);
      if (state === 'over') {
        drawOverlayCard(ctx, W, H, 'Wipeout!', `Score: ${sc} · Best: ${Math.max(sc, api.getBest())}\nTap mid-air to Double-Jump!`, '↻ PLAY AGAIN', '#25a4f5');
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
        canvas.removeEventListener('pointerdown', onPtr);
      }
    };
  },

  /* -------------------- 8. MEMORY MATCH -------------------- */
  memory(container, api) {
    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'w-full h-full flex flex-col items-center justify-center p-2.5 sm:p-4 bg-gradient-to-br from-[#00b4d8] to-[#0077b6] relative overflow-hidden';
    root.innerHTML = `
      <div id="memWrap" style="width:min(94cqw, calc((100cqh - 68px) * 1.32), 430px)" class="flex flex-col">
        <div class="flex items-center justify-between gap-2 mb-2 text-white text-[11px] sm:text-xs font-black shrink-0">
          <div class="flex items-center gap-1.5">
            <button data-size="12" class="mem-diff px-2.5 py-1 rounded-xl bg-[#ffe03b] text-[#172c47] cursor-pointer">4x3 Easy</button>
            <button data-size="16" class="mem-diff px-2.5 py-1 rounded-xl bg-white/25 text-white cursor-pointer">4x4 Medium</button>
          </div>
          <div class="bg-white/20 px-2.5 py-1 rounded-xl whitespace-nowrap">Moves: <span id="memMoves">0</span> · Pts: <span id="memScore">0</span></div>
        </div>
        <div id="memGrid" class="w-full grid grid-cols-4 gap-2"></div>
      </div>
      <div id="memWin" class="hidden absolute inset-0 bg-[#0d1d34]/75 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl p-6 text-center max-w-xs w-full shadow-2xl">
          <div class="text-4xl mb-1">🎉</div>
          <h3 class="text-xl font-black text-[#123154] mb-1">Sharp Memory!</h3>
          <p id="memWinText" class="text-xs font-bold text-[#5a7fa6] mb-4"></p>
          <button id="memAgainBtn" type="button" class="btn-jupki bg-[#25a4f5] text-white px-5 py-2.5 text-sm shadow-[0_4px_0_#1074b5]">↻ Play Again</button>
        </div>
      </div>
    `;
    container.appendChild(root);

    const ICONS = ['🚀', '👑', '⚡', '💎', '🦊', '🍕', '🎸', '🌈', '🏆', '🎯', '🐙', '🍀'];
    const wrapEl = root.querySelector('#memWrap') as HTMLDivElement;
    const gridEl = root.querySelector('#memGrid') as HTMLDivElement;
    const movesEl = root.querySelector('#memMoves') as HTMLSpanElement;
    const scoreEl = root.querySelector('#memScore') as HTMLSpanElement;
    const winEl = root.querySelector('#memWin') as HTMLDivElement;
    const winText = root.querySelector('#memWinText') as HTMLParagraphElement;
    const diffBtns = root.querySelectorAll('.mem-diff');

    let pairCount = 6;
    let cards: { idx: number; icon: string; flipped: boolean; matched: boolean }[] = [];
    let flipped: typeof cards = [];
    let matched = 0, moves = 0, score = 0, streak = 0, lock = false, timer = 0;

    function reset(newTotal?: number) {
      window.clearTimeout(timer);
      if (newTotal) pairCount = newTotal / 2;
      wrapEl.style.width =
        pairCount === 8
          ? 'min(92cqw, calc(100cqh - 68px), 350px)'
          : 'min(94cqw, calc((100cqh - 68px) * 1.32), 430px)';
      diffBtns.forEach((b) => {
        const el = b as HTMLButtonElement;
        const active = Number(el.dataset.size) === pairCount * 2;
        el.className = active
          ? 'mem-diff px-2.5 py-1 rounded-xl bg-[#ffe03b] text-[#172c47] cursor-pointer'
          : 'mem-diff px-2.5 py-1 rounded-xl bg-white/25 text-white cursor-pointer';
      });
      const chosen = ICONS.slice(0, pairCount);
      const deck = [...chosen, ...chosen].sort(() => Math.random() - 0.5);
      cards = deck.map((icon, idx) => ({ idx, icon, flipped: false, matched: false }));
      flipped = []; matched = 0; moves = 0; score = 0; streak = 0; lock = false;
      winEl.classList.add('hidden'); movesEl.textContent = '0'; scoreEl.textContent = '0';
      api.onScore(0); render();
    }

    function render() {
      gridEl.innerHTML = '';
      cards.forEach((c, idx) => {
        const el = document.createElement('div');
        el.className = `mem-card aspect-square ${c.flipped ? 'flipped' : ''} ${c.matched ? 'matched' : ''}`;
        el.innerHTML = `
          <div class="mem-inner">
            <div class="mem-face bg-[#ffe14d] border-2 border-white shadow-[0_4px_0_rgba(0,0,0,0.16)] text-2xl font-black text-[#12456e]">?</div>
            <div class="mem-face mem-back ${c.matched ? 'bg-[#d8ffe8] border-[#3ad66b]' : 'bg-white border-white'} border-2 shadow-[0_4px_0_rgba(0,0,0,0.14)] text-3xl sm:text-4xl">${c.icon}</div>
          </div>
        `;
        el.addEventListener('click', () => flip(idx));
        gridEl.appendChild(el);
      });
    }

    function flip(idx: number) {
      const c = cards[idx];
      if (lock || c.flipped || c.matched) return;
      c.flipped = true; flipped.push(c); SFX.play('click'); render();
      if (flipped.length === 2) {
        moves++; movesEl.textContent = String(moves);
        const [a, b] = flipped;
        if (a.icon === b.icon) {
          a.matched = b.matched = true; matched++; streak++; score += 50 * streak;
          scoreEl.textContent = String(score); api.onScore(score); SFX.play('score'); flipped = []; render();
          if (matched === pairCount) {
            score += Math.max(0, (pairCount * 4 - moves) * 15);
            scoreEl.textContent = String(score); api.onScore(score); SFX.play('win'); api.onGameOver?.(score);
            winText.textContent = `Completed in ${moves} moves! Score: ${score}`;
            timer = window.setTimeout(() => winEl.classList.remove('hidden'), 350);
          }
        } else {
          streak = 0; lock = true;
          timer = window.setTimeout(() => { a.flipped = b.flipped = false; flipped = []; lock = false; render(); }, 680);
        }
      }
    }

    diffBtns.forEach((b) => b.addEventListener('click', () => reset(Number((b as HTMLButtonElement).dataset.size))));
    root.querySelector('#memAgainBtn')?.addEventListener('click', () => reset());
    reset(12);
    return { restart: () => reset(), unmount() { window.clearTimeout(timer); } };
  },

  /* -------------------- 9. BALLOON POP -------------------- */
  targetpop(container, api) {
    const { canvas, ctx, W, H, getPos } = createCanvasStage(container, 640, 420);
    let raf = 0, lastT = 0;
    let state: 'playing' | 'over' = 'playing';
    let balloons: { x: number; y: number; r: number; vy: number; sway: number; type: 'normal' | 'star' | 'bomb'; color: string }[] = [];
    let rings: { x: number; y: number; r: number; maxR: number; color: string; life: number }[] = [];
    let popups: { x: number; y: number; text: string; color: string; life: number }[] = [];
    let timeLeft = 45, score = 0, combo = 0, spawnCd = 0.2;
    const PALETTE = ['#ff4d6d', '#ff9f1c', '#2ec4b6', '#3a86ff', '#a259ff', '#38d98b'];

    function reset() {
      state = 'playing'; balloons = []; rings = []; popups = []; timeLeft = 45; score = 0; combo = 0; spawnCd = 0.2;
      api.onScore(0);
    }

    function spawn() {
      const roll = Math.random();
      const type = roll < 0.14 ? 'bomb' : roll < 0.28 ? 'star' : 'normal';
      balloons.push({
        x: 50 + Math.random() * (W - 100), y: H + 42, r: type === 'star' ? 24 : 28 + Math.random() * 10,
        vy: 85 + Math.random() * 85 + (45 - timeLeft) * 1.4, sway: Math.random() * Math.PI * 2, type,
        color: type === 'bomb' ? '#1f2937' : type === 'star' ? '#ffd500' : PALETTE[Math.floor(Math.random() * PALETTE.length)]
      });
    }

    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      if (state === 'over') { reset(); return; }
      const p = getPos(e);
      let hitAny = false;
      for (let i = balloons.length - 1; i >= 0; i--) {
        const b = balloons[i];
        if (Math.hypot(p.x - b.x, p.y - b.y) <= b.r + 10) {
          hitAny = true;
          rings.push({ x: b.x, y: b.y, r: b.r * 0.6, maxR: b.r * 2.1, color: b.color, life: 0.35 });
          if (b.type === 'bomb') {
            combo = 0; score = Math.max(0, score - 25); timeLeft = Math.max(0, timeLeft - 3);
            popups.push({ x: b.x, y: b.y, text: '-25 💥', color: '#ff3b5c', life: 0.85 }); SFX.play('hit');
          } else if (b.type === 'star') {
            combo++; const pts = 30 + Math.min(combo, 6) * 5; score += pts; timeLeft = Math.min(50, timeLeft + 2);
            popups.push({ x: b.x, y: b.y, text: `+${pts} ⭐ +2s`, color: '#ffe03b', life: 0.9 }); SFX.play('win');
          } else {
            combo++; const mult = combo >= 8 ? 3 : combo >= 4 ? 2 : 1; const pts = 10 * mult; score += pts;
            popups.push({ x: b.x, y: b.y, text: mult > 1 ? `+${pts} (x${mult})` : `+${pts}`, color: '#ffffff', life: 0.75 }); SFX.play('pop', combo % 7);
          }
          api.onScore(score); balloons.splice(i, 1); break;
        }
      }
      if (!hitAny) combo = 0;
    };

    canvas.addEventListener('pointerdown', onDown);

    function update(dt: number) {
      if (state === 'playing') {
        timeLeft -= dt;
        if (timeLeft <= 0) { timeLeft = 0; state = 'over'; SFX.play('win'); api.onGameOver?.(score); }
        spawnCd -= dt;
        if (spawnCd <= 0) { spawnCd = Math.max(0.28, 0.58 - (45 - timeLeft) * 0.005); spawn(); }
        for (let i = balloons.length - 1; i >= 0; i--) {
          const b = balloons[i]; b.y -= b.vy * dt; b.sway += dt * 2.8; b.x += Math.sin(b.sway) * 32 * dt;
          if (b.y < -60) balloons.splice(i, 1);
        }
      }
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i]; r.r += (r.maxR - r.r) * dt * 10; r.life -= dt;
        if (r.life <= 0) rings.splice(i, 1);
      }
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i]; p.y -= 48 * dt; p.life -= dt;
        if (p.life <= 0) popups.splice(i, 1);
      }
    }

    function draw() {
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#38bdf8'); sky.addColorStop(1, '#bae6fd');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

      balloons.forEach((b) => {
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(b.x, b.y + b.r); ctx.quadraticCurveTo(b.x + 6, b.y + b.r + 18, b.x - 3, b.y + b.r + 34); ctx.stroke();
        ctx.fillStyle = b.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r * 0.88, b.r, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (b.type === 'star' || b.type === 'bomb') { ctx.font = '20px system-ui'; ctx.textAlign = 'center'; ctx.fillText(b.type === 'star' ? '⭐' : '💣', b.x, b.y + 7); }
      });

      rings.forEach((r) => { ctx.globalAlpha = Math.max(0, r.life * 2.8); ctx.strokeStyle = r.color; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke(); });
      ctx.globalAlpha = 1;
      popups.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life * 1.4); ctx.fillStyle = p.color; ctx.strokeStyle = 'rgba(15,35,64,0.6)'; ctx.lineWidth = 3;
        ctx.font = '900 18px ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.strokeText(p.text, p.x, p.y); ctx.fillText(p.text, p.x, p.y);
      });
      ctx.globalAlpha = 1;

      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      roundRect(ctx, 16, 14, 130, 34, 17); ctx.fill();
      roundRect(ctx, W - 146, 14, 130, 34, 17); ctx.fill();
      ctx.fillStyle = timeLeft <= 10 ? '#e11d48' : '#123154';
      ctx.font = '900 16px ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`⏱ ${Math.ceil(timeLeft)}s`, 81, 36);
      ctx.fillStyle = '#123154'; ctx.fillText(`🎯 ${score}`, W - 81, 36);

      if (state === 'over') {
        drawOverlayCard(ctx, W, H, "Time's Up!", `Total Score: ${score}\nBest: ${Math.max(score, api.getBest())}`, '↻ PLAY AGAIN', '#25a4f5');
      }
    }

    function loop(ts: number) {
      const dt = Math.min(0.05, (ts - (lastT || ts)) / 1000);
      lastT = ts; update(dt); draw();
      raf = requestAnimationFrame(loop);
    }

    reset();
    raf = requestAnimationFrame(loop);
    return { restart: reset, unmount() { cancelAnimationFrame(raf); canvas.removeEventListener('pointerdown', onDown); } };
  },

  /* -------------------- 10. TIC-TAC-TOE ARENA -------------------- */
  xox(container, api) {
    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'w-full h-full flex flex-col items-center justify-center p-2.5 sm:p-4 bg-gradient-to-br from-[#2ec4b6] to-[#0b8793] overflow-hidden';
    root.innerHTML = `
      <div style="width:min(92cqw, calc(100cqh - 110px), 330px)" class="flex flex-col">
        <div class="flex items-center justify-center gap-1.5 mb-2 text-[11px] sm:text-xs font-black shrink-0">
          <button data-mode="hard" class="xox-mode px-2.5 py-1 rounded-xl cursor-pointer whitespace-nowrap">🤖 Hard AI</button>
          <button data-mode="easy" class="xox-mode px-2.5 py-1 rounded-xl cursor-pointer whitespace-nowrap">🙂 Easy AI</button>
          <button data-mode="pvp"  class="xox-mode px-2.5 py-1 rounded-xl cursor-pointer whitespace-nowrap">👥 2 Players</button>
        </div>
        <div class="flex items-center justify-between text-xs font-black text-white bg-white/20 rounded-2xl px-3.5 py-1.5 mb-2 shrink-0">
          <span>X: <b id="xoxW">0</b></span>
          <span id="xoxTurn" class="bg-[#ffe03b] text-[#172c47] px-2.5 py-0.5 rounded-full">Turn: X</span>
          <span>O: <b id="xoxL">0</b></span>
        </div>
        <div id="xoxBoard" class="w-full grid grid-cols-3 gap-2 bg-white/20 p-2.5 rounded-3xl aspect-square"></div>
      </div>
    `;
    container.appendChild(root);

    const boardEl = root.querySelector('#xoxBoard') as HTMLDivElement;
    const turnEl = root.querySelector('#xoxTurn') as HTMLSpanElement;
    const wEl = root.querySelector('#xoxW') as HTMLElement;
    const lEl = root.querySelector('#xoxL') as HTMLElement;
    const modeBtns = root.querySelectorAll('.xox-mode');

    const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    let mode: 'hard' | 'easy' | 'pvp' = 'hard';
    let board = Array(9).fill(''), turn = 'X', over = false, winLine: number[] | null = null;
    let wins = 0, losses = 0, aiTimer = 0;

    function checkWin(b: string[]) {
      for (const line of LINES) {
        const [a, c, d] = line;
        if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a], line };
      }
      if (b.every(Boolean)) return { winner: 'D', line: null };
      return null;
    }

    function minimax(b: string[], isMax: boolean): number {
      const res = checkWin(b);
      if (res) return res.winner === 'O' ? 10 : res.winner === 'X' ? -10 : 0;
      let best = isMax ? -99 : 99;
      for (let i = 0; i < 9; i++) {
        if (!b[i]) {
          b[i] = isMax ? 'O' : 'X';
          const val = minimax(b, !isMax);
          b[i] = '';
          best = isMax ? Math.max(best, val) : Math.min(best, val);
        }
      }
      return best;
    }

    function aiPick() {
      const empty = board.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
      if (!empty.length) return -1;
      if (mode === 'easy' && Math.random() < 0.6) return empty[Math.floor(Math.random() * empty.length)];
      let bestScore = -99, bestMove = empty[0];
      for (const i of empty) {
        board[i] = 'O';
        const sc = minimax(board, false);
        board[i] = '';
        if (sc > bestScore) { bestScore = sc; bestMove = i; }
      }
      return bestMove;
    }

    function render() {
      modeBtns.forEach((b) => {
        const el = b as HTMLButtonElement;
        const act = el.dataset.mode === mode;
        el.className = act ? 'xox-mode px-3 py-1.5 rounded-xl bg-[#ffe03b] text-[#172c47] shadow cursor-pointer' : 'xox-mode px-3 py-1.5 rounded-xl bg-white/25 text-white cursor-pointer';
      });
      boardEl.innerHTML = '';
      board.forEach((val, idx) => {
        const btn = document.createElement('button');
        const isWin = winLine && winLine.includes(idx);
        btn.className = `rounded-2xl font-black text-4xl sm:text-5xl flex items-center justify-center transition cursor-pointer shadow-[0_4px_0_rgba(0,0,0,0.14)] ${isWin ? 'bg-[#ffe03b] anim-pop' : 'bg-white hover:bg-[#f2fbff]'}`;
        btn.style.color = val === 'X' ? '#0e7bc7' : '#ff4d6d';
        btn.textContent = val;
        btn.addEventListener('click', () => play(idx));
        boardEl.appendChild(btn);
      });
      wEl.textContent = String(wins); lEl.textContent = String(losses);
    }

    function play(idx: number) {
      if (over) { newRound(); return; }
      if (board[idx] || (mode !== 'pvp' && turn === 'O')) return;
      place(idx);
      if (!over && mode !== 'pvp' && turn === 'O') {
        aiTimer = window.setTimeout(() => { const m = aiPick(); if (m >= 0) place(m); }, 340);
      }
    }

    function place(idx: number) {
      board[idx] = turn; SFX.play('click');
      const res = checkWin(board);
      if (res) {
        over = true; winLine = res.line;
        if (res.winner === 'X') { wins++; api.onScore(wins); api.onGameOver?.(wins); turnEl.textContent = '🎉 X Wins! (Tap)'; SFX.play('win'); }
        else if (res.winner === 'O') { losses++; turnEl.textContent = 'O Wins! (Tap)'; SFX.play('over'); }
        else { turnEl.textContent = 'Draw! (Tap)'; SFX.play('pop'); }
      } else { turn = turn === 'X' ? 'O' : 'X'; turnEl.textContent = `Turn: ${turn}`; }
      render();
    }

    function newRound() {
      window.clearTimeout(aiTimer);
      board = Array(9).fill(''); turn = 'X'; over = false; winLine = null;
      turnEl.textContent = 'Turn: X'; render();
    }

    modeBtns.forEach((b) => b.addEventListener('click', () => { mode = (b as HTMLButtonElement).dataset.mode as 'hard' | 'easy' | 'pvp'; newRound(); }));
    newRound();
    return { restart: newRound, unmount() { window.clearTimeout(aiTimer); } };
  },
  ...EXTRA_ENGINES,
  drivemad: createDriveWildEngine,
  ...MORE_ENGINES,
  ...POPULAR_PACK_A,
  ...POPULAR_PACK_B,
};
