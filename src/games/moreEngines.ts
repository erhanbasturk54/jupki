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
  const cw = 326, ch = 188, cx = (W - cw) / 2, cy = (H - ch) / 2;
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
  const bw = 192, bh = 44, bx = (W - bw) / 2, by = cy + ch - 58;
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

export const MORE_ENGINES: Record<string, EngineFactory> = {
  /* ==================== 1. DRIFT RUSH (Drift Boss Isometric) ==================== */
  drift(container, api) {
    const { canvas, ctx, W, H } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;
    let state: 'ready' | 'playing' | 'falling' | 'over' = 'ready';
    let holding = false;

    interface Tile { gx: number; gy: number; coin: boolean; collected: boolean; }
    let tiles: Tile[] = [];
    let tileSet = new Set<string>();
    let headX = 0, headY = 0;

    let car = { gx: 0, gy: 0, dir: 0, fallY: 0, speed: 3.55, trail: [] as { gx: number; gy: number; a: number }[] };
    let score = 0, coins = 0, distScore = 0;

    function addTile(gx: number, gy: number, allowCoin = true) {
      const k = `${gx},${gy}`;
      if (tileSet.has(k)) return;
      tileSet.add(k);
      tiles.push({ gx, gy, coin: allowCoin && Math.random() < 0.24, collected: false });
    }

    function extendTrack() {
      while (tiles.length < 75) {
        // Generate segments of 2-6 tiles alternating +x and +y (always advancing forward!)
        const goX = Math.random() < 0.5;
        const len = 2 + Math.floor(Math.random() * 4);
        for (let i = 0; i < len; i++) {
          if (goX) headX++; else headY++;
          addTile(headX, headY, true);
        }
      }
    }

    function reset() {
      tiles = [];
      tileSet = new Set();
      headX = 0; headY = 0;
      for (let i = 0; i <= 5; i++) {
        headY = i;
        addTile(0, i, false);
      }
      extendTrack();
      car = { gx: 0, gy: 0.4, dir: 0, fallY: 0, speed: 3.6, trail: [] };
      score = 0; coins = 0; distScore = 0;
      holding = false;
      state = 'ready';
      api.onScore(0);
    }

    // Isometric projection centered around camera
    const TILE_W = 54;
    const TILE_H = 31;
    function iso(gx: number, gy: number, camGx: number, camGy: number) {
      const rx = gx - camGx;
      const ry = gy - camGy;
      return {
        x: W * 0.5 + (rx - ry) * (TILE_W * 0.5),
        y: H * 0.62 - (rx + ry) * (TILE_H * 0.5),
      };
    }

    function startOrHold(down: boolean) {
      if (down && state === 'over') { reset(); return; }
      if (down && state === 'ready') { state = 'playing'; SFX.play('click'); }
      holding = down;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.code === 'Space' || e.code === 'ArrowRight' || e.code === 'ArrowUp' || e.code === 'KeyD') {
        e.preventDefault();
        startOrHold(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowRight' || e.code === 'ArrowUp' || e.code === 'KeyD') {
        startOrHold(false);
      }
    };
    const onPtrDown = (e: PointerEvent) => { e.preventDefault(); startOrHold(true); };
    const onPtrUp = () => startOrHold(false);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPtrDown);
    window.addEventListener('pointerup', onPtrUp);
    window.addEventListener('pointercancel', onPtrUp);

    function update(dt: number) {
      if (state === 'falling') {
        car.fallY += 460 * dt;
        if (car.fallY > 230) {
          state = 'over';
          api.onGameOver?.(score);
        }
        return;
      }
      if (state !== 'playing') return;

      car.speed = Math.min(6.4, 3.6 + score * 0.0045);
      const targetDir = holding ? 1 : 0; // 0 = +Y (up-left), 1 = +X (up-right)
      car.dir += (targetDir - car.dir) * Math.min(1, dt * 16);

      const moveX = holding ? car.speed * dt : 0;
      const moveY = holding ? 0 : car.speed * dt;
      car.gx += moveX;
      car.gy += moveY;

      car.trail.push({ gx: car.gx, gy: car.gy, a: 0.7 });
      if (car.trail.length > 26) car.trail.shift();
      car.trail.forEach((p) => { p.a = Math.max(0, p.a - dt * 1.6); });

      distScore = Math.max(distScore, Math.floor((car.gx + car.gy) * 3));
      score = distScore + coins * 10;
      api.onScore(score);

      // Check on-track (generous 0.62 half-width feel like Drift Boss)
      let onTrack = false;
      for (const t of tiles) {
        if (Math.abs(car.gx - t.gx) <= 0.64 && Math.abs(car.gy - t.gy) <= 0.64) {
          onTrack = true;
          if (t.coin && !t.collected && Math.hypot(car.gx - t.gx, car.gy - t.gy) < 0.55) {
            t.collected = true;
            coins++;
            SFX.play('score');
          }
          break;
        }
      }

      // Prune far behind tiles & extend ahead
      while (tiles.length > 0 && (tiles[0].gx + tiles[0].gy) < (car.gx + car.gy - 14)) {
        const old = tiles.shift()!;
        tileSet.delete(`${old.gx},${old.gy}`);
      }
      extendTrack();

      if (!onTrack) {
        state = 'falling';
        SFX.play('over');
      }
    }

    function drawTile(t: Tile, camGx: number, camGy: number) {
      const p = iso(t.gx, t.gy, camGx, camGy);
      const hw = TILE_W * 0.56;
      const hh = TILE_H * 0.56;
      const depth = 20;

      // Left side face
      ctx.fillStyle = '#0f294a';
      ctx.beginPath();
      ctx.moveTo(p.x - hw, p.y);
      ctx.lineTo(p.x, p.y + hh);
      ctx.lineTo(p.x, p.y + hh + depth);
      ctx.lineTo(p.x - hw, p.y + depth);
      ctx.closePath();
      ctx.fill();

      // Right side face
      ctx.fillStyle = '#1e3a5f';
      ctx.beginPath();
      ctx.moveTo(p.x + hw, p.y);
      ctx.lineTo(p.x, p.y + hh);
      ctx.lineTo(p.x, p.y + hh + depth);
      ctx.lineTo(p.x + hw, p.y + depth);
      ctx.closePath();
      ctx.fill();

      // Top asphalt diamond
      const isAlt = (t.gx + t.gy) % 2 === 0;
      ctx.fillStyle = isAlt ? '#334155' : '#3b4a62';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - hh);
      ctx.lineTo(p.x + hw, p.y);
      ctx.lineTo(p.x, p.y + hh);
      ctx.lineTo(p.x - hw, p.y);
      ctx.closePath();
      ctx.fill();

      // Glowing cyan/pink edge accents
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Center road dot
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Gold coin
      if (t.coin && !t.collected) {
        const bob = Math.sin(performance.now() * 0.006 + t.gx) * 3;
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y - 10 + bob, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    function draw() {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0f172a');
      bg.addColorStop(0.55, '#1e1b4b');
      bg.addColorStop(1, '#312e81');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const camGx = car.gx + 1.1;
      const camGy = car.gy + 1.1;

      // Sort back-to-front by (gx + gy) descending so farther tiles draw first
      const sorted = [...tiles].sort((a, b) => (b.gx + b.gy) - (a.gx + a.gy));
      for (const t of sorted) drawTile(t, camGx, camGy);

      // Drift skid trail
      for (const tr of car.trail) {
        const tp = iso(tr.gx, tr.gy, camGx, camGy);
        ctx.fillStyle = `rgba(56, 189, 248, ${tr.a * 0.45})`;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sports Car
      const cp = iso(car.gx, car.gy, camGx, camGy);
      ctx.save();
      ctx.translate(cp.x, cp.y - 7 + car.fallY);
      const angle = -0.52 + car.dir * 1.04;
      ctx.rotate(angle);
      // Drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      roundRect(ctx, -16, -8, 32, 18, 6);
      ctx.fill();
      // Car body
      ctx.fillStyle = '#ff385c';
      roundRect(ctx, -17, -11, 34, 18, 7);
      ctx.fill();
      // Windshield
      ctx.fillStyle = '#7dd3fc';
      roundRect(ctx, -5, -8, 12, 12, 3);
      ctx.fill();
      // Spoiler & headlights
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-16, -9, 4, 14);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(14, -9, 3, 4);
      ctx.fillRect(14, 1, 3, 4);
      ctx.restore();

      // HUD
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 28px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${score}`, 22, 40);
      ctx.fillStyle = '#facc15';
      ctx.font = '800 14px ui-rounded, system-ui, sans-serif';
      ctx.fillText(`● ${coins} coins`, 22, 62);

      if (state === 'ready') {
        ctx.fillStyle = 'rgba(15,23,42,0.58)';
        roundRect(ctx, W / 2 - 165, H - 72, 330, 44, 14);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 14px ui-rounded, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('HOLD Click / Space = Drift Right · RELEASE = Left', W / 2, H - 45);
      }

      if (state === 'over') {
        drawCard(ctx, W, H, 'Drifted Off!', `Score: ${score} · Best: ${Math.max(score, api.getBest())}\nHold to steer Right, Release to steer Left!`, '↻ DRIFT AGAIN', '#ff385c');
      }
    }

    function loop(ts: number) {
      const dt = Math.min(0.05, (ts - (lastT || ts)) / 1000);
      lastT = ts;
      update(dt);
      draw();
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
        window.removeEventListener('pointercancel', onPtrUp);
      },
    };
  },

  /* ==================== 2. BLOCK DROP (Neon 3D Tetris) ==================== */
  tetris(container, api) {
    const { canvas, ctx, W, H, getPos } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;

    const COLS = 10, ROWS = 20;
    const CELL = 19;
    const BX = 128;
    const BY = 20;

    const SHAPES: { mat: number[][]; color: string; hi: string }[] = [
      { mat: [[1, 1, 1, 1]], color: '#06b6d4', hi: '#a5f3fc' }, // I
      { mat: [[1, 1], [1, 1]], color: '#facc15', hi: '#fef9c3' }, // O
      { mat: [[0, 1, 0], [1, 1, 1]], color: '#a855f7', hi: '#e9d5ff' }, // T
      { mat: [[0, 1, 1], [1, 1, 0]], color: '#22c55e', hi: '#bbf7d0' }, // S
      { mat: [[1, 1, 0], [0, 1, 1]], color: '#ef4444', hi: '#fecaca' }, // Z
      { mat: [[1, 0, 0], [1, 1, 1]], color: '#3b82f6', hi: '#bfdbfe' }, // J
      { mat: [[0, 0, 1], [1, 1, 1]], color: '#f97316', hi: '#fed7aa' }, // L
    ];

    let board: (string | null)[][] = [];
    let bag: number[] = [];
    let cur = { mat: [[1]], color: '#06b6d4', hi: '#fff', x: 3, y: 0 };
    let nextIdx = 0;
    let score = 0, lines = 0, level = 1;
    let dropAcc = 0;
    let state: 'playing' | 'over' = 'playing';
    let flashRows: number[] = [];
    let flashTimer = 0;

    function pullBag(): number {
      if (bag.length === 0) {
        bag = [0, 1, 2, 3, 4, 5, 6];
        for (let i = bag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [bag[i], bag[j]] = [bag[j], bag[i]];
        }
      }
      return bag.pop()!;
    }

    function collides(mat: number[][], px: number, py: number): boolean {
      for (let r = 0; r < mat.length; r++) {
        for (let c = 0; c < mat[r].length; c++) {
          if (!mat[r][c]) continue;
          const nx = px + c, ny = py + r;
          if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
          if (ny >= 0 && board[ny][nx]) return true;
        }
      }
      return false;
    }

    function spawnPiece() {
      const idx = nextIdx;
      nextIdx = pullBag();
      const s = SHAPES[idx];
      cur = {
        mat: s.mat.map((row) => [...row]),
        color: s.color,
        hi: s.hi,
        x: Math.floor((COLS - s.mat[0].length) / 2),
        y: -1,
      };
      if (collides(cur.mat, cur.x, cur.y + 1)) {
        state = 'over';
        SFX.play('over');
        api.onGameOver?.(score);
      }
    }

    function rotateMat(m: number[][]): number[][] {
      const rows = m.length, cols = m[0].length;
      const res: number[][] = Array.from({ length: cols }, () => Array(rows).fill(0));
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) res[c][rows - 1 - r] = m[r][c];
      return res;
    }

    function tryRotate() {
      const rot = rotateMat(cur.mat);
      for (const kick of [0, -1, 1, -2, 2]) {
        if (!collides(rot, cur.x + kick, cur.y)) {
          cur.mat = rot;
          cur.x += kick;
          SFX.play('click');
          return;
        }
      }
    }

    function lockPiece() {
      for (let r = 0; r < cur.mat.length; r++) {
        for (let c = 0; c < cur.mat[r].length; c++) {
          if (!cur.mat[r][c]) continue;
          const ny = cur.y + r;
          if (ny < 0) { state = 'over'; SFX.play('over'); api.onGameOver?.(score); return; }
          board[ny][cur.x + c] = cur.color;
        }
      }
      const cleared: number[] = [];
      for (let r = ROWS - 1; r >= 0; r--) {
        if (board[r].every((cell) => cell !== null)) cleared.push(r);
      }
      if (cleared.length > 0) {
        flashRows = cleared;
        flashTimer = 0.16;
        for (const r of cleared) board.splice(r, 1);
        for (let i = 0; i < cleared.length; i++) board.unshift(Array(COLS).fill(null));
        lines += cleared.length;
        level = 1 + Math.floor(lines / 8);
        const pts = [0, 100, 300, 500, 800][cleared.length] || 800;
        score += pts * level;
        api.onScore(score);
        SFX.play(cleared.length >= 4 ? 'win' : 'score');
      } else {
        SFX.play('stack', 1);
      }
      spawnPiece();
    }

    function hardDrop() {
      let dropped = 0;
      while (!collides(cur.mat, cur.x, cur.y + 1)) { cur.y++; dropped++; }
      score += dropped * 2;
      api.onScore(score);
      lockPiece();
    }

    function reset() {
      board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
      bag = [];
      nextIdx = pullBag();
      score = 0; lines = 0; level = 1; dropAcc = 0;
      flashRows = []; flashTimer = 0;
      state = 'playing';
      api.onScore(0);
      spawnPiece();
    }

    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (state === 'over') {
        if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); reset(); }
        return;
      }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); if (!collides(cur.mat, cur.x - 1, cur.y)) cur.x--; }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); if (!collides(cur.mat, cur.x + 1, cur.y)) cur.x++; }
      else if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); tryRotate(); }
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); if (!collides(cur.mat, cur.x, cur.y + 1)) { cur.y++; score++; api.onScore(score); } }
      else if (e.code === 'Space') { e.preventDefault(); hardDrop(); }
    };

    const onPtr = (e: PointerEvent) => {
      e.preventDefault();
      if (state === 'over') { reset(); return; }
      const p = getPos(e);
      // Right-side touch controls buttons
      if (p.x > BX + COLS * CELL + 24 && p.y > 240) {
        if (p.y < 305) { tryRotate(); return; }
        if (p.x < BX + COLS * CELL + 100) { if (!collides(cur.mat, cur.x - 1, cur.y)) cur.x--; return; }
        if (p.x < BX + COLS * CELL + 166) { hardDrop(); return; }
        if (!collides(cur.mat, cur.x + 1, cur.y)) cur.x++;
        return;
      }
      if (p.x < BX) { if (!collides(cur.mat, cur.x - 1, cur.y)) cur.x--; }
      else if (p.x > BX + COLS * CELL) { if (!collides(cur.mat, cur.x + 1, cur.y)) cur.x++; }
      else tryRotate();
    };

    window.addEventListener('keydown', onKey);
    canvas.addEventListener('pointerdown', onPtr);

    function drawBlock(x: number, y: number, color: string, alpha = 1) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      roundRect(ctx, x + 1, y + 1, CELL - 2, CELL - 2, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.fillRect(x + 3, y + 3, CELL - 6, 4);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + 3, y + CELL - 5, CELL - 6, 3);
      ctx.restore();
    }

    function update(dt: number) {
      if (flashTimer > 0) flashTimer = Math.max(0, flashTimer - dt);
      if (state !== 'playing') return;
      const interval = Math.max(0.11, 0.72 - (level - 1) * 0.065);
      dropAcc += dt;
      if (dropAcc >= interval) {
        dropAcc = 0;
        if (!collides(cur.mat, cur.x, cur.y + 1)) cur.y++;
        else lockPiece();
      }
    }

    function draw() {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#09142b');
      bg.addColorStop(1, '#172554');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Board frame
      ctx.fillStyle = '#0b1933';
      roundRect(ctx, BX - 6, BY - 6, COLS * CELL + 12, ROWS * CELL + 12, 12);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Grid lines
      ctx.strokeStyle = 'rgba(148,163,184,0.1)';
      ctx.lineWidth = 1;
      for (let c = 1; c < COLS; c++) {
        ctx.beginPath(); ctx.moveTo(BX + c * CELL, BY); ctx.lineTo(BX + c * CELL, BY + ROWS * CELL); ctx.stroke();
      }
      for (let r = 1; r < ROWS; r++) {
        ctx.beginPath(); ctx.moveTo(BX, BY + r * CELL); ctx.lineTo(BX + COLS * CELL, BY + r * CELL); ctx.stroke();
      }

      // Locked cells
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const col = board[r][c];
          if (col) drawBlock(BX + c * CELL, BY + r * CELL, col);
        }
      }

      // Ghost piece
      let gy = cur.y;
      while (!collides(cur.mat, cur.x, gy + 1)) gy++;
      for (let r = 0; r < cur.mat.length; r++) {
        for (let c = 0; c < cur.mat[r].length; c++) {
          if (cur.mat[r][c] && gy + r >= 0) {
            drawBlock(BX + (cur.x + c) * CELL, BY + (gy + r) * CELL, cur.color, 0.24);
          }
        }
      }

      // Active piece
      for (let r = 0; r < cur.mat.length; r++) {
        for (let c = 0; c < cur.mat[r].length; c++) {
          if (cur.mat[r][c] && cur.y + r >= 0) {
            drawBlock(BX + (cur.x + c) * CELL, BY + (cur.y + r) * CELL, cur.color);
          }
        }
      }

      if (flashTimer > 0 && flashRows.length > 0) {
        ctx.fillStyle = `rgba(255,255,255,${flashTimer * 4})`;
        ctx.fillRect(BX, BY, COLS * CELL, ROWS * CELL);
      }

      // Side Panel (Next + Stats + Touch Pad)
      const px = BX + COLS * CELL + 24;
      const pw = 206;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, px, BY, pw, 114, 14);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.font = '800 12px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('NEXT PIECE', px + 14, BY + 24);
      const ns = SHAPES[nextIdx];
      for (let r = 0; r < ns.mat.length; r++) {
        for (let c = 0; c < ns.mat[r].length; c++) {
          if (ns.mat[r][c]) drawBlock(px + 60 + c * CELL, BY + 42 + r * CELL, ns.color);
        }
      }

      // Score / Level card
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, px, BY + 126, pw, 96, 14);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.font = '900 22px ui-rounded, system-ui, sans-serif';
      ctx.fillText(`${score}`, px + 14, BY + 160);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '800 13px ui-rounded, system-ui, sans-serif';
      ctx.fillText(`Lines: ${lines}   ·   Lv ${level}`, px + 14, BY + 190);
      ctx.fillStyle = '#7dd3fc';
      ctx.font = '700 11px ui-rounded, system-ui, sans-serif';
      ctx.fillText('Space: Hard Drop · ↑: Rotate', px + 14, BY + 210);

      // Clean touch buttons
      ctx.fillStyle = 'rgba(56,189,248,0.22)';
      roundRect(ctx, px, 250, pw, 44, 12);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 13px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('↻ ROTATE', px + pw / 2, 277);

      const btns = [
        { x: px, w: 64, label: '◀' },
        { x: px + 71, w: 64, label: '⬇' },
        { x: px + 142, w: 64, label: '▶' },
      ];
      btns.forEach((b) => {
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        roundRect(ctx, b.x, 306, b.w, 48, 12);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 18px ui-rounded, system-ui, sans-serif';
        ctx.fillText(b.label, b.x + b.w / 2, 337);
      });

      if (state === 'over') {
        drawCard(ctx, W, H, 'Stack Full!', `Score: ${score} · Lines: ${lines}\nBest: ${Math.max(score, api.getBest())}`, '↻ PLAY AGAIN', '#06b6d4');
      }
    }

    function loop(ts: number) {
      const dt = Math.min(0.05, (ts - (lastT || ts)) / 1000);
      lastT = ts;
      update(dt);
      draw();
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
      },
    };
  },

  /* ==================== 3. TURBO SOCCER (1v1 Physics Head Soccer) ==================== */
  soccer(container, api) {
    const { canvas, ctx, W, H, getPos } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;

    const FLOOR = H - 56;
    const GOAL_W = 46;
    const GOAL_H = 128;

    let p1 = { x: 160, y: FLOOR, vx: 0, vy: 0, kickCd: 0, kickAnim: 0 };
    let ai = { x: W - 160, y: FLOOR, vx: 0, vy: 0, kickCd: 0, kickAnim: 0 };
    let ball = { x: W / 2, y: 150, vx: 0, vy: 0, r: 15, rot: 0 };
    let pScore = 0, aiScore = 0, timeLeft = 60;
    let state: 'playing' | 'goal' | 'over' = 'playing';
    let goalBanner = '';
    let goalTimer = 0;
    let keys = new Set<string>();
    let confetti: { x: number; y: number; vx: number; vy: number; c: string; life: number }[] = [];

    function resetPositions(kickoffTo: -1 | 1 = 1) {
      p1 = { x: 165, y: FLOOR, vx: 0, vy: 0, kickCd: 0, kickAnim: 0 };
      ai = { x: W - 165, y: FLOOR, vx: 0, vy: 0, kickCd: 0, kickAnim: 0 };
      ball = { x: W / 2, y: 140, vx: kickoffTo * 45, vy: -80, r: 15, rot: 0 };
    }

    function reset() {
      pScore = 0; aiScore = 0; timeLeft = 60;
      state = 'playing'; confetti = [];
      resetPositions(1);
      api.onScore(0);
    }

    function triggerKick(who: typeof p1, dir: 1 | -1) {
      if (who.kickCd > 0) return;
      who.kickCd = 0.28;
      who.kickAnim = 0.16;
      const dist = Math.hypot(ball.x - (who.x + dir * 20), ball.y - (who.y - 20));
      if (dist < 48) {
        ball.vx = dir * 480 + who.vx * 0.4;
        ball.vy = -310 - Math.random() * 80;
        SFX.play('pop', 4);
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space', 'KeyA', 'KeyD', 'KeyW'].includes(e.code)) e.preventDefault();
      if (state === 'over' && (e.code === 'Space' || e.code === 'Enter')) { reset(); return; }
      keys.add(e.code);
      if (e.code === 'Space') triggerKick(p1, 1);
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);

    let touchDir = 0;
    const onPtrDown = (e: PointerEvent) => {
      e.preventDefault();
      if (state === 'over') { reset(); return; }
      const p = getPos(e);
      if (p.x > W * 0.66) {
        if (p1.y >= FLOOR - 1) { p1.vy = -450; SFX.play('jump'); }
        triggerKick(p1, 1);
      } else if (p.x < W * 0.33) {
        touchDir = -1;
      } else {
        touchDir = 1;
      }
    };
    const onPtrUp = () => { touchDir = 0; };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPtrDown);
    window.addEventListener('pointerup', onPtrUp);

    function collidePlayerBall(pl: typeof p1, dir: 1 | -1) {
      const cx = pl.x, cy = pl.y - 24;
      const dx = ball.x - cx, dy = ball.y - cy;
      const d = Math.hypot(dx, dy);
      const minD = 22 + ball.r;
      if (d < minD && d > 0.01) {
        const nx = dx / d, ny = dy / d;
        ball.x = cx + nx * minD;
        ball.y = cy + ny * minD;
        ball.vx = nx * 270 + pl.vx * 0.65 + dir * 35;
        ball.vy = Math.min(-180, ny * 290 + pl.vy * 0.45);
        SFX.play('pop', 2);
      }
    }

    function update(dt: number) {
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.vy += 280 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.life -= dt;
        if (c.life <= 0) confetti.splice(i, 1);
      }
      if (state === 'goal') {
        goalTimer -= dt;
        if (goalTimer <= 0) {
          state = 'playing';
          resetPositions(goalBanner.includes('YOU') ? -1 : 1);
        }
        return;
      }
      if (state !== 'playing') return;

      timeLeft -= dt;
      if (timeLeft <= 0 && pScore !== aiScore) {
        timeLeft = 0;
        state = 'over';
        const finalPts = pScore * 100 + (pScore > aiScore ? 250 : 0);
        api.onScore(finalPts);
        api.onGameOver?.(finalPts);
        SFX.play(pScore > aiScore ? 'win' : 'over');
        return;
      }

      // Player movement
      const move = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0) + touchDir;
      p1.vx = Math.max(-1, Math.min(1, move)) * 275;
      if ((keys.has('ArrowUp') || keys.has('KeyW')) && p1.y >= FLOOR - 1) {
        p1.vy = -460;
        SFX.play('jump');
      }
      p1.vy += 1180 * dt;
      p1.x = Math.max(GOAL_W + 18, Math.min(W - GOAL_W - 18, p1.x + p1.vx * dt));
      p1.y = Math.min(FLOOR, p1.y + p1.vy * dt);
      if (p1.y >= FLOOR) p1.vy = 0;
      p1.kickCd = Math.max(0, p1.kickCd - dt);
      p1.kickAnim = Math.max(0, p1.kickAnim - dt);

      // Smart AI movement
      const targetX = ball.x > W * 0.35 ? ball.x + 26 : W * 0.72;
      const aiDiff = targetX - ai.x;
      ai.vx = Math.abs(aiDiff) > 10 ? Math.sign(aiDiff) * 235 : 0;
      if (ball.x > W * 0.45 && Math.abs(ball.x - ai.x) < 75 && ball.y < FLOOR - 55 && ai.y >= FLOOR - 1) {
        ai.vy = -445;
      }
      if (Math.hypot(ball.x - ai.x, ball.y - (ai.y - 20)) < 46 && ball.x < ai.x) {
        triggerKick(ai, -1);
      }
      ai.vy += 1180 * dt;
      ai.x = Math.max(GOAL_W + 18, Math.min(W - GOAL_W - 18, ai.x + ai.vx * dt));
      ai.y = Math.min(FLOOR, ai.y + ai.vy * dt);
      if (ai.y >= FLOOR) ai.vy = 0;
      ai.kickCd = Math.max(0, ai.kickCd - dt);
      ai.kickAnim = Math.max(0, ai.kickAnim - dt);

      // Ball physics
      ball.vy += 760 * dt;
      ball.vx *= Math.pow(0.994, dt * 60);
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.rot += ball.vx * dt * 0.04;

      if (ball.y + ball.r > FLOOR) {
        ball.y = FLOOR - ball.r;
        ball.vy = -Math.abs(ball.vy) * 0.78;
        if (Math.abs(ball.vy) < 40) ball.vy = 0;
      }
      if (ball.y - ball.r < 12) { ball.y = 12 + ball.r; ball.vy = Math.abs(ball.vy) * 0.7; }

      // Crossbar bounces
      const crossbarY = FLOOR - GOAL_H;
      if (ball.x < GOAL_W + ball.r && Math.abs(ball.y - crossbarY) < ball.r + 6) {
        ball.vy = -Math.abs(ball.vy) - 100; ball.vx = Math.abs(ball.vx) * 0.8 + 80; SFX.play('hit');
      }
      if (ball.x > W - GOAL_W - ball.r && Math.abs(ball.y - crossbarY) < ball.r + 6) {
        ball.vy = -Math.abs(ball.vy) - 100; ball.vx = -Math.abs(ball.vx) * 0.8 - 80; SFX.play('hit');
      }

      // Walls above goals
      if (ball.x - ball.r < 0 && ball.y < crossbarY) { ball.x = ball.r; ball.vx = Math.abs(ball.vx) * 0.8; }
      if (ball.x + ball.r > W && ball.y < crossbarY) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx) * 0.8; }

      collidePlayerBall(p1, 1);
      collidePlayerBall(ai, -1);

      // Goal detection!
      if (ball.x > W - GOAL_W + 6 && ball.y > crossbarY) {
        pScore++;
        api.onScore(pScore * 100);
        goalBanner = '⚽ GOAL! YOU SCORE!';
        state = 'goal'; goalTimer = 1.25; SFX.play('win');
        for (let i = 0; i < 32; i++) {
          confetti.push({ x: W - 40, y: FLOOR - 60, vx: -80 - Math.random() * 240, vy: -120 - Math.random() * 200, c: ['#fde047', '#38bdf8', '#22c55e', '#f43f5e'][i % 4], life: 1.2 });
        }
      } else if (ball.x < GOAL_W - 6 && ball.y > crossbarY) {
        aiScore++;
        goalBanner = 'CPU SCORED!';
        state = 'goal'; goalTimer = 1.25; SFX.play('over');
      }
    }

    function drawPlayer(pl: typeof p1, jersey: string, dir: 1 | -1) {
      ctx.save();
      ctx.translate(pl.x, pl.y);
      // Cleat / Kick foot
      const kickOff = pl.kickAnim > 0 ? dir * 16 : dir * 5;
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, kickOff - 9, -10, 18, 10, 4);
      ctx.fill();
      // Big head soccer style body + oversized head
      ctx.fillStyle = jersey;
      roundRect(ctx, -15, -36, 30, 28, 10);
      ctx.fill();
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(0, -42, 17, 0, Math.PI * 2);
      ctx.fill();
      // Hair / headband
      ctx.fillStyle = jersey;
      roundRect(ctx, -16, -56, 32, 8, 4);
      ctx.fill();
      // Eyes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(dir * 6, -42, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function draw() {
      // Stadium sky & floodlights
      const sky = ctx.createLinearGradient(0, 0, 0, FLOOR);
      sky.addColorStop(0, '#0c4a6e');
      sky.addColorStop(1, '#38bdf8');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Stadium crowd silhouettes
      ctx.fillStyle = 'rgba(15,23,42,0.28)';
      ctx.fillRect(0, FLOOR - 84, W, 84);
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = ['#f43f5e', '#facc15', '#38bdf8', '#a855f7', '#ffffff'][i % 5];
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        ctx.arc(10 + i * 16, FLOOR - 42 - (i % 3) * 14, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Lush striped pitch
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#16a34a' : '#22c55e';
        ctx.fillRect(i * (W / 10), FLOOR, W / 10 + 1, H - FLOOR);
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, FLOOR, W, 4);

      // Goals + nets
      const gy = FLOOR - GOAL_H;
      [0, W - GOAL_W].forEach((gx) => {
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(gx, gy, GOAL_W, GOAL_H);
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1;
        for (let y = gy; y < FLOOR; y += 16) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + GOAL_W, y); ctx.stroke(); }
        for (let x = gx; x <= gx + GOAL_W; x += 15) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, FLOOR); ctx.stroke(); }
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.strokeRect(gx, gy, GOAL_W, GOAL_H);
      });

      drawPlayer(p1, '#0ea5e9', 1);
      drawPlayer(ai, '#ef4444', -1);

      // Soccer ball
      ctx.save();
      ctx.translate(ball.x, ball.y);
      ctx.rotate(ball.rot);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, 0, ball.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 8, Math.sin(a) * 8, 3.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      confetti.forEach((c) => { ctx.fillStyle = c.c; ctx.fillRect(c.x, c.y, 6, 6); });

      // Scoreboard
      ctx.fillStyle = 'rgba(15,23,42,0.78)';
      roundRect(ctx, W / 2 - 120, 12, 240, 42, 14);
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#38bdf8'; ctx.font = '900 22px ui-rounded, system-ui, sans-serif';
      ctx.fillText(`${pScore}`, W / 2 - 70, 41);
      ctx.fillStyle = '#ef4444';
      ctx.fillText(`${aiScore}`, W / 2 + 70, 41);
      ctx.fillStyle = timeLeft <= 0 ? '#fde047' : '#ffffff';
      ctx.font = '900 15px ui-rounded, system-ui, sans-serif';
      ctx.fillText(timeLeft <= 0 ? 'GOLDEN' : `${Math.ceil(timeLeft)}s`, W / 2, 39);

      if (state === 'goal') {
        ctx.fillStyle = 'rgba(15,23,42,0.75)';
        roundRect(ctx, W / 2 - 150, H / 2 - 36, 300, 68, 18);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.font = '900 26px ui-rounded, system-ui, sans-serif';
        ctx.fillText(goalBanner, W / 2, H / 2 + 8);
      }

      if (state === 'over') {
        const won = pScore > aiScore;
        const pts = pScore * 100 + (won ? 250 : 0);
        drawCard(ctx, W, H, won ? 'YOU WIN! 🏆' : 'FULL TIME', `Final: ${pScore} - ${aiScore} · Points: ${pts}\nArrows/WASD to Move & Jump · Space = Kick`, '↻ REMATCH', won ? '#22c55e' : '#0ea5e9');
      }
    }

    function loop(ts: number) {
      const dt = Math.min(0.05, (ts - (lastT || ts)) / 1000);
      lastT = ts;
      update(dt);
      draw();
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

  /* ==================== 4. ROPE SWING (Stickman Hook Style) ==================== */
  rope(container, api) {
    const { canvas, ctx, W, H } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;

    interface Anchor { x: number; y: number; }
    let anchors: Anchor[] = [];
    let pads: { x: number; y: number; w: number }[] = [];
    let hero = { x: 90, y: 180, vx: 210, vy: -80, rot: 0 };
    let hooked: Anchor | null = null;
    let ropeLen = 120;
    let holding = false;
    let camX = 0;
    let score = 0;
    let finishX = 1650;
    let stageNum = 1;
    let state: 'playing' | 'over' = 'playing';

    function buildStage(num: number) {
      stageNum = num;
      anchors = [];
      pads = [];
      finishX = 1450 + num * 260;
      for (let x = 220; x < finishX - 100; x += 185) {
        anchors.push({ x, y: 112 + Math.sin(x * 0.015 + num) * 26 });
      }
      for (let x = 320; x < finishX - 180; x += 410) {
        pads.push({ x, y: H - 36, w: 78 });
      }
      hero = { x: 80, y: 175, vx: 245, vy: -95, rot: 0 };
      hooked = null;
      holding = false;
      camX = 0;
    }

    function reset() {
      score = 0;
      state = 'playing';
      api.onScore(0);
      buildStage(1);
    }

    function tryHook() {
      if (state === 'over') { reset(); return; }
      holding = true;
      let best: Anchor | null = null;
      let bestDist = 260;
      for (const a of anchors) {
        if (a.x < hero.x - 45) continue;
        const d = Math.hypot(a.x - hero.x, a.y - hero.y);
        if (d < bestDist) { bestDist = d; best = a; }
      }
      if (best) {
        hooked = best;
        ropeLen = Math.max(68, Math.min(200, bestDist));
        SFX.play('pop', 3);
      }
    }

    function releaseHook() {
      holding = false;
      if (hooked) {
        // Give crisp release slingshot boost!
        hero.vx = Math.max(hero.vx, 220);
        hero.vy = Math.min(hero.vy, -135);
        hooked = null;
        SFX.play('jump');
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!holding) tryHook();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') releaseHook();
    };
    const onPtrDown = (e: PointerEvent) => { e.preventDefault(); tryHook(); };
    const onPtrUp = () => releaseHook();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPtrDown);
    window.addEventListener('pointerup', onPtrUp);

    function update(dt: number) {
      if (state !== 'playing') return;
      hero.vy += 680 * dt;
      hero.x += hero.vx * dt;
      hero.y += hero.vy * dt;

      if (hooked) {
        const dx = hero.x - hooked.x;
        const dy = hero.y - hooked.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist > ropeLen) {
          const nx = dx / dist, ny = dy / dist;
          hero.x = hooked.x + nx * ropeLen;
          hero.y = hooked.y + ny * ropeLen;
          const vRad = hero.vx * nx + hero.vy * ny;
          if (vRad > 0) {
            hero.vx -= vRad * nx;
            hero.vy -= vRad * ny;
          }
          // Gentle forward swing pump
          hero.vx += 130 * dt;
        }
        hero.rot = Math.atan2(dy, dx) - Math.PI / 2;
      } else {
        hero.rot += dt * 7.5;
      }

      // Bounce pads
      for (const pad of pads) {
        if (hero.x > pad.x - pad.w / 2 && hero.x < pad.x + pad.w / 2 && hero.y + 16 > pad.y && hero.vy > 0) {
          hero.y = pad.y - 16;
          hero.vy = -520;
          hero.vx = Math.max(hero.vx, 250);
          SFX.play('stack', 4);
        }
      }

      const distPts = Math.floor(hero.x * 0.08) + (stageNum - 1) * 150;
      if (distPts > score) { score = distPts; api.onScore(score); }

      if (hero.x >= finishX) {
        score += 120;
        api.onScore(score);
        SFX.play('win');
        buildStage(stageNum + 1);
        return;
      }

      if (hero.y > H + 45) {
        state = 'over';
        SFX.play('over');
        api.onGameOver?.(score);
      }

      camX += (Math.max(0, hero.x - 190) - camX) * Math.min(1, dt * 7);
    }

    function draw() {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0ea5e9');
      bg.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.translate(-camX, 0);

      // Finish ribbon
      ctx.fillStyle = '#fde047';
      ctx.fillRect(finishX, 0, 10, H);
      for (let y = 0; y < H; y += 20) {
        ctx.fillStyle = (y / 20) % 2 === 0 ? '#0f172a' : '#ffffff';
        ctx.fillRect(finishX, y, 10, 10);
      }

      // Bounce pads
      for (const pad of pads) {
        ctx.fillStyle = '#f97316';
        roundRect(ctx, pad.x - pad.w / 2, pad.y, pad.w, 16, 8);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(pad.x - pad.w / 2 + 8, pad.y + 3, pad.w - 16, 4);
      }

      // Anchors
      for (const a of anchors) {
        const isAct = hooked === a;
        ctx.strokeStyle = isAct ? '#fde047' : 'rgba(15,23,42,0.28)';
        ctx.lineWidth = isAct ? 4 : 2;
        ctx.beginPath(); ctx.arc(a.x, a.y, isAct ? 15 : 11, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = isAct ? '#ff385c' : '#ffffff';
        ctx.beginPath(); ctx.arc(a.x, a.y, 7, 0, Math.PI * 2); ctx.fill();
      }

      // Rope
      if (hooked) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(hooked.x, hooked.y); ctx.lineTo(hero.x, hero.y); ctx.stroke();
      }

      // Acrobat ball-stickman
      ctx.save();
      ctx.translate(hero.x, hero.y);
      ctx.rotate(hero.rot);
      ctx.fillStyle = '#ff385c';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(4, -3, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(5, -3, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.restore();

      // HUD
      ctx.fillStyle = 'rgba(15,23,42,0.58)';
      roundRect(ctx, 14, 12, 174, 34, 14);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 15px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Stage ${stageNum}  ·  ★ ${score}`, 26, 34);

      if (hero.x < 380 && state === 'playing') {
        ctx.fillStyle = 'rgba(15,23,42,0.55)';
        roundRect(ctx, W / 2 - 154, H - 44, 308, 30, 12);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 12px ui-rounded, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('HOLD Click / Space to Grapple & Swing', W / 2, H - 25);
      }

      if (state === 'over') {
        drawCard(ctx, W, H, 'Missed the Swing!', `Score: ${score} · Stage ${stageNum}\nRelease at the upward peak for maximum launch!`, '↻ SWING AGAIN', '#ff385c');
      }
    }

    function loop(ts: number) {
      const dt = Math.min(0.05, (ts - (lastT || ts)) / 1000);
      lastT = ts;
      update(dt);
      draw();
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

  /* ==================== 5. SKY HOPPER (Doodle Jump Style) ==================== */
  hopper(container, api) {
    const { canvas, ctx, W, H, getPos } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;

    interface Plat { x: number; y: number; w: number; kind: 'normal' | 'move' | 'break' | 'spring'; vx: number; broken?: boolean; }
    let plats: Plat[] = [];
    let hero = { x: W / 2, y: H - 70, vx: 0, vy: -500, dir: 1 };
    let score = 0, maxClimb = 0;
    let state: 'playing' | 'over' = 'playing';
    let keys = new Set<string>();
    let targetX: number | null = null;

    function spawnPlat(y: number): Plat {
      const r = Math.random();
      const kind: Plat['kind'] = r < 0.14 ? 'spring' : r < 0.34 ? 'move' : r < 0.48 ? 'break' : 'normal';
      return {
        x: 60 + Math.random() * (W - 180),
        y,
        w: 84,
        kind,
        vx: kind === 'move' ? (Math.random() < 0.5 ? 1 : -1) * (80 + Math.random() * 65) : 0,
      };
    }

    function reset() {
      plats = [{ x: W / 2 - 55, y: H - 28, w: 110, kind: 'normal', vx: 0 }];
      for (let y = H - 82; y > -40; y -= 56) plats.push(spawnPlat(y));
      hero = { x: W / 2, y: H - 68, vx: 0, vy: -520, dir: 1 };
      score = 0; maxClimb = 0; state = 'playing'; targetX = null;
      api.onScore(0);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (state === 'over' && (e.code === 'Space' || e.code === 'Enter')) { reset(); return; }
      keys.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
    const onPtr = (e: PointerEvent) => {
      if (state === 'over') { reset(); return; }
      targetX = getPos(e).x;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPtr);
    canvas.addEventListener('pointermove', (e) => { if (e.buttons > 0 || e.pointerType === 'mouse') targetX = getPos(e).x; });

    function update(dt: number) {
      if (state !== 'playing') return;
      let move = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
      if (move !== 0) {
        targetX = null;
        hero.vx = move * 340;
        hero.dir = move;
      } else if (targetX !== null) {
        const diff = targetX - hero.x;
        hero.vx = Math.max(-360, Math.min(360, diff * 7.5));
        if (Math.abs(diff) > 4) hero.dir = Math.sign(diff);
      } else {
        hero.vx *= Math.pow(0.88, dt * 60);
      }

      hero.vy += 1080 * dt;
      hero.x += hero.vx * dt;
      hero.y += hero.vy * dt;

      // Wrap horizontally
      if (hero.x < -16) hero.x = W + 16;
      if (hero.x > W + 16) hero.x = -16;

      // Move platforms
      for (const p of plats) {
        if (p.vx !== 0) {
          p.x += p.vx * dt;
          if (p.x < 16 || p.x + p.w > W - 16) p.vx = -p.vx;
        }
      }

      // Landing on platforms when falling
      if (hero.vy > 0) {
        for (const p of plats) {
          if (p.broken) continue;
          if (hero.x + 14 > p.x && hero.x - 14 < p.x + p.w && hero.y + 18 >= p.y && hero.y + 18 <= p.y + 18) {
            if (p.kind === 'break') {
              p.broken = true;
              SFX.play('hit');
            } else {
              hero.vy = p.kind === 'spring' ? -820 : -530;
              SFX.play(p.kind === 'spring' ? 'win' : 'jump');
            }
            break;
          }
        }
      }

      // Scroll world down when climbing above midline
      if (hero.y < H * 0.44) {
        const dy = H * 0.44 - hero.y;
        hero.y = H * 0.44;
        maxClimb += dy;
        score = Math.floor(maxClimb * 0.25);
        api.onScore(score);
        plats.forEach((p) => { p.y += dy; });
        plats = plats.filter((p) => p.y < H + 30);
        let highest = Math.min(...plats.map((p) => p.y));
        while (highest > -30) {
          highest -= 52 + Math.random() * 14;
          plats.push(spawnPlat(highest));
        }
      }

      if (hero.y > H + 40) {
        state = 'over';
        SFX.play('over');
        api.onGameOver?.(score);
      }
    }

    function draw() {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0284c7');
      bg.addColorStop(1, '#bae6fd');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle notebook/sky grid
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }

      for (const p of plats) {
        if (p.broken) continue;
        ctx.fillStyle = p.kind === 'spring' ? '#facc15' : p.kind === 'move' ? '#38bdf8' : p.kind === 'break' ? '#d97706' : '#22c55e';
        roundRect(ctx, p.x, p.y, p.w, 13, 6);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(p.x + 6, p.y + 2, p.w - 12, 3);
        if (p.kind === 'spring') {
          ctx.fillStyle = '#ef4444';
          roundRect(ctx, p.x + p.w / 2 - 12, p.y - 8, 24, 9, 4);
          ctx.fill();
        }
      }

      // Cute Jupki Hopper
      ctx.save();
      ctx.translate(hero.x, hero.y);
      ctx.fillStyle = '#ffe03b';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundRect(ctx, -17, -18, 34, 34, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(hero.dir * 5 - 4, -4, 3, 0, Math.PI * 2);
      ctx.arc(hero.dir * 5 + 6, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#0f172a';
      ctx.font = '900 24px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`↑ ${score}`, 20, 36);

      if (state === 'over') {
        drawCard(ctx, W, H, 'Sky Fall!', `Height Score: ${score} · Best: ${Math.max(score, api.getBest())}\nYellow springs launch you super high!`, '↻ HOP AGAIN', '#22c55e');
      }
    }

    function loop(ts: number) {
      const dt = Math.min(0.05, (ts - (lastT || ts)) / 1000);
      lastT = ts;
      update(dt);
      draw();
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
        canvas.removeEventListener('pointerdown', onPtr);
      },
    };
  },

  /* ==================== 6. KNIFE SPIN (Knife Hit Style) ==================== */
  knife(container, api) {
    const { canvas, ctx, W, H } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;

    const CX = W / 2, CY = 158, LOG_R = 66;
    let angle = 0, spinVel = 1.9, spinTimer = 0;
    let stuck: number[] = []; // angles relative to log
    let apples: { a: number; hit: boolean }[] = [];
    let flying: { y: number; active: boolean } = { y: H - 55, active: false };
    let knivesLeft = 7;
    let stage = 1, score = 0;
    let hitFlash = 0;
    let state: 'playing' | 'over' = 'playing';

    function loadStage(st: number) {
      stage = st;
      knivesLeft = 6 + Math.min(6, st);
      stuck = [];
      const pre = Math.min(4, Math.floor((st - 1) / 2));
      for (let i = 0; i < pre; i++) stuck.push((i / Math.max(1, pre)) * Math.PI * 2 + 0.4);
      apples = [{ a: 1.2, hit: false }, { a: 4.3, hit: false }];
      spinVel = (1.8 + st * 0.25) * (st % 2 === 0 ? -1 : 1);
      flying = { y: H - 55, active: false };
    }

    function reset() {
      score = 0;
      state = 'playing';
      api.onScore(0);
      loadStage(1);
    }

    function throwKnife() {
      if (state === 'over') { reset(); return; }
      if (flying.active || knivesLeft <= 0) return;
      flying = { y: H - 58, active: true };
      SFX.play('laser');
    }

    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); throwKnife(); }
    };
    const onPtr = (e: PointerEvent) => { e.preventDefault(); throwKnife(); };

    window.addEventListener('keydown', onKey);
    canvas.addEventListener('pointerdown', onPtr);

    function update(dt: number) {
      if (hitFlash > 0) hitFlash = Math.max(0, hitFlash - dt * 5);
      if (state !== 'playing') return;

      spinTimer += dt;
      if (stage >= 2 && spinTimer > 2.4) {
        spinTimer = 0;
        spinVel = (Math.random() < 0.45 ? -1 : 1) * (1.7 + Math.random() * (1.2 + stage * 0.2));
      }
      angle = (angle + spinVel * dt) % (Math.PI * 2);

      if (flying.active) {
        flying.y -= 1150 * dt;
        if (flying.y <= CY + LOG_R) {
          flying.active = false;
          // Impact angle on log (bottom of log is PI/2 in world space)
          const hitA = ((Math.PI / 2 - angle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);

          // Check collision with existing knives
          for (const sa of stuck) {
            let diff = Math.abs(hitA - sa);
            diff = Math.min(diff, Math.PI * 2 - diff);
            if (diff < 0.23) {
              state = 'over';
              SFX.play('over');
              api.onGameOver?.(score);
              return;
            }
          }

          // Check apple bonus
          for (const ap of apples) {
            if (ap.hit) continue;
            let diff = Math.abs(hitA - ap.a);
            diff = Math.min(diff, Math.PI * 2 - diff);
            if (diff < 0.26) {
              ap.hit = true;
              score += 25;
              SFX.play('score');
            }
          }

          stuck.push(hitA);
          knivesLeft--;
          score += 10;
          hitFlash = 1;
          api.onScore(score);
          SFX.play('stack', stuck.length);

          if (knivesLeft <= 0) {
            score += 50;
            api.onScore(score);
            SFX.play('win');
            loadStage(stage + 1);
          }
        }
      }
    }

    function drawKnife(x: number, y: number, rot = 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      // Blade
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(0, -28); ctx.lineTo(6, 4); ctx.lineTo(-6, 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, -24, 3, 28);
      // Hilt
      ctx.fillStyle = '#f59e0b';
      roundRect(ctx, -8, 4, 16, 5, 2); ctx.fill();
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, -4, 9, 8, 18, 3); ctx.fill();
      ctx.restore();
    }

    function draw() {
      const bg = ctx.createRadialGradient(CX, CY, 30, CX, CY, 380);
      bg.addColorStop(0, '#1e3a5f');
      bg.addColorStop(1, '#091529');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Stuck knives rotating with log
      for (const sa of stuck) {
        const wa = angle + sa;
        const kx = CX + Math.cos(wa) * (LOG_R + 18);
        const ky = CY + Math.sin(wa) * (LOG_R + 18);
        drawKnife(kx, ky, wa - Math.PI / 2);
      }

      // Bonus apples
      for (const ap of apples) {
        if (ap.hit) continue;
        const wa = angle + ap.a;
        const ax = CX + Math.cos(wa) * (LOG_R + 12);
        const ay = CY + Math.sin(wa) * (LOG_R + 12);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(ax, ay, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(ax - 1, ay - 14, 4, 5);
      }

      // Spinning Timber Target Log
      ctx.save();
      ctx.translate(CX, CY - hitFlash * 5);
      ctx.rotate(angle);
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.arc(0, 0, LOG_R, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.arc(0, 0, LOG_R - 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(0, 0, LOG_R - 20, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // Ready / Flying Knife
      if (knivesLeft > 0) drawKnife(CX, flying.active ? flying.y : H - 55, 0);

      // Remaining knife pips on left
      for (let i = 0; i < knivesLeft; i++) {
        ctx.fillStyle = '#38bdf8';
        roundRect(ctx, 24, H - 36 - i * 16, 26, 8, 4);
        ctx.fill();
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 22px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Stage ${stage} · ${score}`, 20, 36);

      if (state === 'over') {
        drawCard(ctx, W, H, 'Blade Clashed!', `Score: ${score} · Stage ${stage}\nBest: ${Math.max(score, api.getBest())}`, '↻ THROW AGAIN', '#f59e0b');
      }
    }

    function loop(ts: number) {
      const dt = Math.min(0.05, (ts - (lastT || ts)) / 1000);
      lastT = ts;
      update(dt);
      draw();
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
      },
    };
  },

  /* ==================== 7. BOW MASTER (Physics Archery) ==================== */
  archery(container, api) {
    const { canvas, ctx, W, H, getPos } = makeStage(container, 640, 420);
    let raf = 0, lastT = 0;

    const BOW_X = 94, BOW_Y = 250;
    let dragging = false;
    let dragStart = { x: BOW_X, y: BOW_Y };
    let dragCur = { x: BOW_X, y: BOW_Y };
    let arrow: { x: number; y: number; vx: number; vy: number; active: boolean } = { x: BOW_X, y: BOW_Y, vx: 0, vy: 0, active: false };
    let target = { x: 520, y: 210, vy: 55, r: 44 };
    let wind = 0;
    let score = 0, streak = 0, arrowsLeft = 8;
    let popup = { text: '', timer: 0, color: '#fde047' };
    let state: 'playing' | 'over' = 'playing';

    function nextRound() {
      target.x = 430 + Math.random() * 145;
      target.y = 115 + Math.random() * 185;
      target.vy = (Math.random() < 0.5 ? 1 : -1) * Math.min(130, 35 + score * 0.16);
      wind = Math.round((Math.random() - 0.5) * 90);
      arrow.active = false;
    }

    function reset() {
      score = 0; streak = 0; arrowsLeft = 8;
      state = 'playing'; dragging = false;
      popup = { text: '', timer: 0, color: '#fde047' };
      api.onScore(0);
      nextRound();
    }

    function getLaunchVel() {
      const dx = dragStart.x - dragCur.x;
      const dy = dragStart.y - dragCur.y;
      const mag = Math.min(160, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      return { vx: Math.cos(ang) * mag * 5.2, vy: Math.sin(ang) * mag * 5.2, mag };
    }

    const onPtrDown = (e: PointerEvent) => {
      e.preventDefault();
      if (state === 'over') { reset(); return; }
      if (arrow.active) return;
      dragging = true;
      dragStart = getPos(e);
      dragCur = { ...dragStart };
    };
    const onPtrMove = (e: PointerEvent) => {
      if (!dragging) return;
      dragCur = getPos(e);
    };
    const onPtrUp = () => {
      if (!dragging) return;
      dragging = false;
      const v = getLaunchVel();
      if (v.mag < 16) return;
      arrow = { x: BOW_X, y: BOW_Y, vx: v.vx, vy: v.vy, active: true };
      arrowsLeft--;
      SFX.play('jump');
    };

    canvas.addEventListener('pointerdown', onPtrDown);
    window.addEventListener('pointermove', onPtrMove);
    window.addEventListener('pointerup', onPtrUp);

    function update(dt: number) {
      if (popup.timer > 0) popup.timer = Math.max(0, popup.timer - dt);
      if (state !== 'playing') return;

      target.y += target.vy * dt;
      if (target.y < 85 || target.y > H - 70) target.vy = -target.vy;

      if (arrow.active) {
        arrow.vx += wind * dt;
        arrow.vy += 430 * dt;
        arrow.x += arrow.vx * dt;
        arrow.y += arrow.vy * dt;

        // Check hit on target plane
        if (Math.abs(arrow.x - target.x) < 14 && Math.abs(arrow.y - target.y) <= target.r) {
          const dist = Math.abs(arrow.y - target.y);
          arrow.active = false;
          let pts = 15;
          if (dist < 11) {
            pts = 50;
            streak++;
            arrowsLeft = Math.min(10, arrowsLeft + 1);
            popup = { text: `BULLSEYE! +${pts * streak} (+1 Arrow)`, timer: 1.1, color: '#fde047' };
            SFX.play('win');
          } else if (dist < 26) {
            pts = 30;
            streak++;
            popup = { text: `GREAT! +${pts * Math.max(1, streak)}`, timer: 0.9, color: '#38bdf8' };
            SFX.play('score');
          } else {
            streak = 0;
            popup = { text: `HIT +${pts}`, timer: 0.8, color: '#ffffff' };
            SFX.play('pop', 2);
          }
          score += pts * Math.max(1, streak);
          api.onScore(score);
          if (arrowsLeft <= 0) { state = 'over'; api.onGameOver?.(score); }
          else nextRound();
          return;
        }

        if (arrow.x > W + 30 || arrow.y > H + 30 || arrow.x < -30) {
          arrow.active = false;
          streak = 0;
          popup = { text: 'MISS!', timer: 0.7, color: '#f87171' };
          SFX.play('hit');
          if (arrowsLeft <= 0) {
            state = 'over';
            SFX.play('over');
            api.onGameOver?.(score);
          } else {
            nextRound();
          }
        }
      }
    }

    function draw() {
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0284c7');
      sky.addColorStop(0.75, '#7dd3fc');
      sky.addColorStop(1, '#bbf7d0');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(0, H - 36, W, 36);

      // Target board
      const rings: [number, string][] = [
        [target.r, '#ffffff'],
        [target.r * 0.76, '#0ea5e9'],
        [target.r * 0.52, '#ef4444'],
        [target.r * 0.25, '#facc15'],
      ];
      for (const [rad, col] of rings) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(target.x, target.y, rad * 0.42, rad, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bow
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(BOW_X - 10, BOW_Y, 34, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();

      // Dotted trajectory preview while dragging
      if (dragging) {
        const v = getLaunchVel();
        if (v.mag > 16) {
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          for (let i = 1; i <= 12; i++) {
            const t = i * 0.06;
            const px = BOW_X + v.vx * t + 0.5 * wind * t * t;
            const py = BOW_Y + v.vy * t + 0.5 * 430 * t * t;
            ctx.beginPath(); ctx.arc(px, py, 3.2 - i * 0.14, 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      // Flying arrow
      if (arrow.active) {
        ctx.save();
        ctx.translate(arrow.x, arrow.y);
        ctx.rotate(Math.atan2(arrow.vy, arrow.vx));
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(14, 0); ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(11, -5); ctx.lineTo(11, 5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-24, -4, 7, 8);
        ctx.restore();
      }

      // HUD
      ctx.fillStyle = 'rgba(15,23,42,0.65)';
      roundRect(ctx, 16, 12, 238, 36, 12);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 15px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`★ ${score}   ·   Arrows: ${arrowsLeft}`, 28, 35);

      ctx.fillStyle = 'rgba(15,23,42,0.65)';
      roundRect(ctx, W - 156, 12, 140, 36, 12);
      ctx.fill();
      ctx.fillStyle = '#bae6fd';
      ctx.textAlign = 'center';
      ctx.fillText(`Wind: ${wind > 0 ? '▶' : wind < 0 ? '◀' : '·'} ${Math.abs(wind)}`, W - 86, 35);

      if (popup.timer > 0) {
        ctx.fillStyle = popup.color;
        ctx.font = '900 22px ui-rounded, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(popup.text, W / 2, 86);
      }

      if (!dragging && !arrow.active && state === 'playing') {
        ctx.fillStyle = 'rgba(15,23,42,0.58)';
        roundRect(ctx, 16, H - 56, 326, 32, 10);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 12px ui-rounded, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Drag backwards anywhere & release to shoot!', 16 + 163, H - 36);
      }

      if (state === 'over') {
        drawCard(ctx, W, H, 'Quiver Empty!', `Score: ${score} · Best: ${Math.max(score, api.getBest())}\nBullseyes refund an extra arrow!`, '↻ SHOOT AGAIN', '#f59e0b');
      }
    }

    function loop(ts: number) {
      const dt = Math.min(0.05, (ts - (lastT || ts)) / 1000);
      lastT = ts;
      update(dt);
      draw();
      raf = requestAnimationFrame(loop);
    }

    reset();
    raf = requestAnimationFrame(loop);
    return {
      restart: reset,
      unmount() {
        cancelAnimationFrame(raf);
        canvas.removeEventListener('pointerdown', onPtrDown);
        window.removeEventListener('pointermove', onPtrMove);
        window.removeEventListener('pointerup', onPtrUp);
      },
    };
  },
};
