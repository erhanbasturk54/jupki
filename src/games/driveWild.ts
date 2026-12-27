import { SFX } from './sfx';
import type { GameInstance, GameRuntimeApi } from './engines';

interface TerrainSeg {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind: 'grass' | 'wood' | 'stone' | 'ramp';
}

interface DropPlank {
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
  rot: number;
  vrot: number;
  touched: boolean;
  timer: number;
  dropped: boolean;
}

interface Seesaw {
  cx: number;
  cy: number;
  halfLen: number;
  angle: number;
  omega: number;
  maxAngle: number;
}

interface Crate {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  smashed: boolean;
}

interface HazardZone {
  x1: number;
  x2: number;
  y: number;
  kind: 'water' | 'lava';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

interface LevelDef {
  name: string;
  theme: 'meadow' | 'canyon' | 'sunset' | 'volcano';
  startX: number;
  startY: number;
  finishX: number;
  finishY: number;
  segments: TerrainSeg[];
  planks?: { x: number; y: number; w: number }[];
  seesaws?: { cx: number; cy: number; halfLen: number }[];
  crates?: { x: number; y: number }[];
  hazards?: HazardZone[];
}

function chainSegs(pts: [number, number][], kind: TerrainSeg['kind'] = 'grass'): TerrainSeg[] {
  const out: TerrainSeg[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    out.push({ x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1], kind });
  }
  return out;
}

function makePlanks(startX: number, y: number, count: number, w = 52): { x: number; y: number; w: number }[] {
  const out: { x: number; y: number; w: number }[] = [];
  for (let i = 0; i < count; i++) out.push({ x: startX + i * w, y, w: w - 2 });
  return out;
}

const LEVELS: LevelDef[] = [
  {
    name: '1 · Sunny Hills',
    theme: 'meadow',
    startX: 110, startY: 255, finishX: 1580, finishY: 310,
    segments: [
      ...chainSegs([
        [-120, 320], [280, 320], [390, 290], [490, 322], [610, 276],
        [720, 325], [840, 325], [960, 270], [1040, 270], [1150, 322],
        [1300, 292], [1420, 310], [1820, 310],
      ], 'grass'),
    ],
    crates: [{ x: 1190, y: 292 }, { x: 1222, y: 292 }, { x: 1206, y: 262 }],
  },
  {
    name: '2 · Timber Bridge',
    theme: 'meadow',
    startX: 110, startY: 250, finishX: 1620, finishY: 300,
    segments: [
      ...chainSegs([[-120, 310], [420, 310], [500, 305]], 'grass'),
      ...chainSegs([[820, 305], [960, 305], [1080, 265], [1180, 305], [1820, 305]], 'grass'),
    ],
    planks: makePlanks(500, 306, 6, 54),
    hazards: [{ x1: 495, x2: 830, y: 392, kind: 'water' }],
  },
  {
    name: '3 · Twin Ramps',
    theme: 'canyon',
    startX: 100, startY: 260, finishX: 1780, finishY: 305,
    segments: [
      ...chainSegs([[-120, 320], [360, 320], [490, 262]], 'ramp'),
      ...chainSegs([[625, 315], [980, 315], [1120, 248]], 'ramp'),
      ...chainSegs([[1290, 305], [1980, 305]], 'grass'),
    ],
    hazards: [
      { x1: 480, x2: 635, y: 396, kind: 'water' },
      { x1: 1110, x2: 1300, y: 396, kind: 'water' },
    ],
    crates: [{ x: 1450, y: 277 }, { x: 1482, y: 277 }, { x: 1466, y: 247 }],
  },
  {
    name: '4 · Seesaw Canyon',
    theme: 'canyon',
    startX: 100, startY: 250, finishX: 1660, finishY: 295,
    segments: [
      ...chainSegs([[-120, 310], [470, 310]], 'stone'),
      ...chainSegs([[850, 305], [1040, 275], [1160, 305], [1340, 295], [1880, 295]], 'stone'),
    ],
    seesaws: [{ cx: 660, cy: 312, halfLen: 185 }],
    hazards: [{ x1: 465, x2: 855, y: 400, kind: 'water' }],
  },
  {
    name: '5 · Blocky Stairs',
    theme: 'sunset',
    startX: 100, startY: 290, finishX: 1780, finishY: 290,
    segments: [
      ...chainSegs([
        [-120, 350], [360, 350], [410, 328], [520, 328], [570, 304],
        [680, 304], [730, 278], [840, 278], [890, 252], [1040, 252],
        [1110, 278], [1220, 278], [1290, 312], [1430, 312], [1500, 290], [1980, 290],
      ], 'stone'),
    ],
    crates: [{ x: 940, y: 224 }, { x: 972, y: 224 }, { x: 1340, y: 284 }],
  },
  {
    name: '6 · Crate Smash',
    theme: 'meadow',
    startX: 100, startY: 255, finishX: 1820, finishY: 300,
    segments: [
      ...chainSegs([[-120, 315], [560, 315], [680, 265], [760, 315], [1020, 315], [1140, 255]], 'ramp'),
      ...chainSegs([[1310, 300], [2020, 300]], 'grass'),
    ],
    hazards: [{ x1: 1135, x2: 1315, y: 400, kind: 'water' }],
    crates: [
      { x: 430, y: 287 }, { x: 462, y: 287 }, { x: 446, y: 257 },
      { x: 860, y: 287 }, { x: 892, y: 287 }, { x: 924, y: 287 }, { x: 876, y: 257 }, { x: 908, y: 257 },
      { x: 1520, y: 272 }, { x: 1552, y: 272 }, { x: 1536, y: 242 },
    ],
  },
  {
    name: '7 · Broken Viaduct',
    theme: 'sunset',
    startX: 100, startY: 240, finishX: 1920, finishY: 295,
    segments: [
      ...chainSegs([[-120, 300], [360, 300]], 'stone'),
      ...chainSegs([[730, 300], [970, 300], [1070, 268], [1160, 300]], 'stone'),
      ...chainSegs([[1530, 295], [2120, 295]], 'stone'),
    ],
    planks: [
      ...makePlanks(362, 301, 7, 53),
      ...makePlanks(1162, 300, 7, 53),
    ],
    hazards: [
      { x1: 355, x2: 735, y: 400, kind: 'water' },
      { x1: 1155, x2: 1535, y: 400, kind: 'water' },
    ],
  },
  {
    name: '8 · Mega Peak',
    theme: 'canyon',
    startX: 100, startY: 285, finishX: 1960, finishY: 315,
    segments: [
      ...chainSegs([
        [-120, 345], [320, 345], [500, 280], [680, 200], [860, 150],
        [980, 150], [1140, 220], [1310, 305], [1460, 325], [1590, 285],
        [1720, 315], [2160, 315],
      ], 'grass'),
    ],
    crates: [{ x: 910, y: 122 }, { x: 942, y: 122 }, { x: 1410, y: 297 }],
  },
  {
    name: '9 · Double Seesaw',
    theme: 'sunset',
    startX: 100, startY: 245, finishX: 1980, finishY: 295,
    segments: [
      ...chainSegs([[-120, 305], [400, 305]], 'stone'),
      ...chainSegs([[760, 305], [1020, 305]], 'stone'),
      ...chainSegs([[1380, 295], [1620, 295], [1730, 260], [1820, 295], [2180, 295]], 'stone'),
    ],
    seesaws: [
      { cx: 580, cy: 308, halfLen: 175 },
      { cx: 1200, cy: 302, halfLen: 175 },
    ],
    hazards: [
      { x1: 395, x2: 765, y: 402, kind: 'lava' },
      { x1: 1015, x2: 1385, y: 402, kind: 'lava' },
    ],
  },
  {
    name: '10 · Volcano Finale',
    theme: 'volcano',
    startX: 100, startY: 245, finishX: 2240, finishY: 285,
    segments: [
      ...chainSegs([[-120, 305], [340, 305], [450, 255]], 'ramp'),
      ...chainSegs([[600, 305], [800, 305]], 'stone'),
      ...chainSegs([[1170, 305], [1360, 275], [1480, 305]], 'stone'),
      ...chainSegs([[1850, 285], [2440, 285]], 'stone'),
    ],
    planks: makePlanks(802, 306, 7, 53),
    seesaws: [{ cx: 1665, cy: 296, halfLen: 180 }],
    hazards: [
      { x1: 445, x2: 605, y: 400, kind: 'lava' },
      { x1: 795, x2: 1175, y: 400, kind: 'lava' },
      { x1: 1475, x2: 1855, y: 400, kind: 'lava' },
    ],
    crates: [
      { x: 670, y: 277 }, { x: 702, y: 277 },
      { x: 1960, y: 257 }, { x: 1992, y: 257 }, { x: 1976, y: 227 },
    ],
  },
];

const THEMES = {
  meadow: {
    skyTop: '#38bdf8', skyBot: '#dcfce7', hill1: '#7dd3fc', hill2: '#86efac',
    grassTop: '#22c55e', grassEdge: '#15803d', dirt: '#b47846', dirtDark: '#854d27',
  },
  canyon: {
    skyTop: '#60a5fa', skyBot: '#fef08a', hill1: '#fdba74', hill2: '#fb923c',
    grassTop: '#84cc16', grassEdge: '#4d7c0f', dirt: '#c26d3a', dirtDark: '#9a3412',
  },
  sunset: {
    skyTop: '#6366f1', skyBot: '#fda4af', hill1: '#c084fc', hill2: '#f472b6',
    grassTop: '#fbbf24', grassEdge: '#d97706', dirt: '#64748b', dirtDark: '#334155',
  },
  volcano: {
    skyTop: '#1e1b4b', skyBot: '#991b1b', hill1: '#450a0a', hill2: '#7f1d1d',
    grassTop: '#f97316', grassEdge: '#c2410c', dirt: '#3f3f46', dirtDark: '#18181b',
  },
};

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createDriveWildEngine(container: HTMLElement, api: GameRuntimeApi): GameInstance {
  container.innerHTML = '';
  const W = 640;
  const H = 420;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;

  let raf = 0;
  let lastT = 0;
  let levelIdx = 0;
  let totalScore = 0;
  let state: 'playing' | 'crashed' | 'levelwin' | 'allwin' = 'playing';
  let stateTimer = 0;
  let levelTime = 0;
  let failReason = 'Flipped Over!';

  let gas = false;
  let rev = false;
  let activePointers = new Map<number, 'gas' | 'rev'>();

  // Truck physical state (rigid chassis + 2 spring-suspension wheels)
  const WHEEL_OFFSET_X = 29;
  const SUSP_REST = 22;
  const WHEEL_R = 16;

  let car = {
    x: 110, y: 250, vx: 0, vy: 0, angle: 0, omega: 0,
    rearComp: 0, frontComp: 0,
    rearSpin: 0, frontSpin: 0,
    rearGrounded: false, frontGrounded: false,
    upsideDownTime: 0,
  };

  let camX = 0;
  let camY = 0;
  let shake = 0;
  let planks: DropPlank[] = [];
  let seesaws: Seesaw[] = [];
  let crates: Crate[] = [];
  let particles: Particle[] = [];
  let dustCd = 0;
  let engineSoundCd = 0;

  function loadLevel(idx: number) {
    levelIdx = idx;
    const lv = LEVELS[levelIdx];
    car = {
      x: lv.startX, y: lv.startY, vx: 0, vy: 0, angle: 0, omega: 0,
      rearComp: 0, frontComp: 0, rearSpin: 0, frontSpin: 0,
      rearGrounded: false, frontGrounded: false, upsideDownTime: 0,
    };
    planks = (lv.planks || []).map((p) => ({
      x: p.x, y: p.y, w: p.w, h: 14, vy: 0, rot: 0, vrot: 0, touched: false, timer: 0, dropped: false,
    }));
    seesaws = (lv.seesaws || []).map((s) => ({
      cx: s.cx, cy: s.cy, halfLen: s.halfLen, angle: 0, omega: 0, maxAngle: 0.34,
    }));
    crates = (lv.crates || []).map((c) => ({
      x: c.x, y: c.y, size: 28, vx: 0, vy: 0, rot: 0, vrot: 0, smashed: false,
    }));
    particles = [];
    camX = car.x - 190;
    camY = 0;
    shake = 0;
    levelTime = 0;
    state = 'playing';
    stateTimer = 0;
  }

  function resetAll() {
    totalScore = 0;
    api.onScore(0);
    loadLevel(0);
  }

  function spawnParticles(x: number, y: number, color: string, count: number, spread = 140) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 30 + Math.random() * spread;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        r: 2.5 + Math.random() * 4.5, color, life: 0.45 + Math.random() * 0.4, maxLife: 0.85,
      });
    }
  }

  function triggerCrash(reason: string, color = '#ef4444') {
    if (state !== 'playing') return;
    state = 'crashed';
    stateTimer = 0;
    failReason = reason;
    shake = 12;
    SFX.play('over');
    spawnParticles(car.x, car.y, color, 24, 210);
    spawnParticles(car.x, car.y, '#fbbf24', 14, 180);
    if (totalScore > 0) api.onGameOver?.(totalScore);
  }

  function triggerWin() {
    if (state !== 'playing') return;
    const speedBonus = Math.max(20, Math.round(180 - levelTime * 8));
    totalScore += 120 + speedBonus;
    api.onScore(totalScore);
    SFX.play('win');
    spawnParticles(car.x, car.y - 20, '#fde047', 26, 220);
    spawnParticles(car.x, car.y - 20, '#38bdf8', 18, 200);
    if (levelIdx >= LEVELS.length - 1) {
      state = 'allwin';
      api.onGameOver?.(totalScore);
    } else {
      state = 'levelwin';
    }
    stateTimer = 0;
  }

  function getCanvasPos(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / W, rect.height / H);
    const ox = (rect.width - W * scale) / 2;
    const oy = (rect.height - H * scale) / 2;
    return { x: (e.clientX - rect.left - ox) / scale, y: (e.clientY - rect.top - oy) / scale };
  }

  function updateTouchFlags() {
    let g = false, r = false;
    activePointers.forEach((v) => {
      if (v === 'gas') g = true;
      if (v === 'rev') r = true;
    });
    gas = g;
    rev = r;
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
    if (['ArrowRight', 'KeyD', 'ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA', 'ArrowDown', 'KeyS', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.code === 'KeyR') {
      loadLevel(levelIdx);
      return;
    }
    if (state === 'crashed' && (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight' || e.code === 'KeyD')) {
      if (stateTimer > 0.25) loadLevel(levelIdx);
      return;
    }
    if (state === 'levelwin' && (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight' || e.code === 'KeyD')) {
      if (stateTimer > 0.25) loadLevel(levelIdx + 1);
      return;
    }
    if (state === 'allwin' && (e.code === 'Space' || e.code === 'Enter')) {
      resetAll();
      return;
    }
    if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'ArrowUp' || e.code === 'KeyW') gas = true;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowDown' || e.code === 'KeyS') rev = true;
  };

  const onKeyUp = (e: KeyboardEvent) => {
    if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'ArrowUp' || e.code === 'KeyW') gas = false;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowDown' || e.code === 'KeyS') rev = false;
  };

  const onPtrDown = (e: PointerEvent) => {
    e.preventDefault();
    const pos = getCanvasPos(e);
    // Level switcher arrows in top-center HUD
    if (pos.y < 52 && pos.x > W / 2 - 125 && pos.x < W / 2 - 82) {
      loadLevel((levelIdx - 1 + LEVELS.length) % LEVELS.length);
      SFX.play('click');
      return;
    }
    if (pos.y < 52 && pos.x > W / 2 + 82 && pos.x < W / 2 + 125) {
      loadLevel((levelIdx + 1) % LEVELS.length);
      SFX.play('click');
      return;
    }
    if (state === 'crashed') { loadLevel(levelIdx); return; }
    if (state === 'levelwin') { loadLevel(levelIdx + 1); return; }
    if (state === 'allwin') { resetAll(); return; }
    const side: 'gas' | 'rev' = pos.x >= W * 0.44 ? 'gas' : 'rev';
    activePointers.set(e.pointerId, side);
    updateTouchFlags();
  };

  const onPtrUp = (e: PointerEvent) => {
    if (activePointers.has(e.pointerId)) {
      activePointers.delete(e.pointerId);
      updateTouchFlags();
    }
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPtrDown);
  window.addEventListener('pointerup', onPtrUp);
  window.addEventListener('pointercancel', onPtrUp);

  // Closest point on segment & upward normal check
  function collideCircleWithSeg(
    cx: number, cy: number, radius: number,
    x1: number, y1: number, x2: number, y2: number
  ): { hit: boolean; nx: number; ny: number; pen: number; px: number; py: number } | null {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-4) return null;
    const t = Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / lenSq));
    const px = x1 + t * dx;
    const py = y1 + t * dy;
    let vx = cx - px;
    let vy = cy - py;
    const dist = Math.hypot(vx, vy);
    if (dist >= radius || dist < 1e-5) return null;
    // Prefer upward surface normal so wheels ride cleanly over segments
    const segLen = Math.sqrt(lenSq);
    let snx = dy / segLen;
    let sny = -dx / segLen;
    if (sny > 0) { snx = -snx; sny = -sny; }
    // Ensure circle center is on the upper side (or shallow penetration)
    const sideDot = vx * snx + vy * sny;
    if (sideDot < -radius * 0.75) return null;
    const nx = vx / dist;
    const ny = vy / dist;
    return { hit: true, nx: (nx * 0.4 + snx * 0.6), ny: (ny * 0.4 + sny * 0.6), pen: radius - dist, px, py };
  }

  function stepPhysics(dt: number) {
    const lv = LEVELS[levelIdx];
    const SUB = 6;
    const sdt = dt / SUB;
    const GRAV = 760;

    // Collect active solid segments (terrain + unfallen planks + seesaws)
    for (let s = 0; s < SUB; s++) {
      // Gravity & air drag
      car.vy += GRAV * sdt;
      car.vx *= Math.pow(0.992, sdt * 60);
      car.vy *= Math.pow(0.995, sdt * 60);
      car.omega *= Math.pow(0.92, sdt * 60);

      const cos = Math.cos(car.angle);
      const sin = Math.sin(car.angle);
      // Chassis down vector
      const downX = -sin;
      const downY = cos;

      const driveInput = (gas ? 1 : 0) - (rev ? 1 : 0);

      // Build combined dynamic surfaces
      const dynSegs: { x1: number; y1: number; x2: number; y2: number; plankIdx?: number; seesawIdx?: number }[] = [];
      for (const seg of lv.segments) dynSegs.push(seg);
      planks.forEach((p, idx) => {
        if (!p.dropped) dynSegs.push({ x1: p.x, y1: p.y, x2: p.x + p.w, y2: p.y, plankIdx: idx });
      });
      seesaws.forEach((sw, idx) => {
        const sc = Math.cos(sw.angle) * sw.halfLen;
        const ss = Math.sin(sw.angle) * sw.halfLen;
        dynSegs.push({ x1: sw.cx - sc, y1: sw.cy - ss, x2: sw.cx + sc, y2: sw.cy + ss, seesawIdx: idx });
      });

      // Evaluate two suspension wheels
      let groundedCount = 0;
      const wheelSpecs: { side: -1 | 1; key: 'rear' | 'front' }[] = [
        { side: -1, key: 'rear' },
        { side: 1, key: 'front' },
      ];

      let rearG = false, frontG = false;

      for (const ws of wheelSpecs) {
        const localX = ws.side * WHEEL_OFFSET_X;
        const attachX = car.x + cos * localX;
        const attachY = car.y + sin * localX;
        const wx = attachX + downX * SUSP_REST;
        const wy = attachY + downY * SUSP_REST;

        let bestHit: { nx: number; ny: number; pen: number; px: number; py: number; plankIdx?: number; seesawIdx?: number } | null = null;
        for (const seg of dynSegs) {
          const hit = collideCircleWithSeg(wx, wy, WHEEL_R, seg.x1, seg.y1, seg.x2, seg.y2);
          if (hit && (!bestHit || hit.pen > bestHit.pen)) {
            bestHit = { ...hit, plankIdx: seg.plankIdx, seesawIdx: seg.seesawIdx };
          }
        }

        if (bestHit) {
          groundedCount++;
          if (ws.key === 'rear') { rearG = true; car.rearComp = Math.min(16, bestHit.pen); }
          else { frontG = true; car.frontComp = Math.min(16, bestHit.pen); }

          // Normalize normal
          const nLen = Math.hypot(bestHit.nx, bestHit.ny) || 1;
          const nx = bestHit.nx / nLen;
          const ny = bestHit.ny / nLen;

          // Lever arm from car center to contact point
          const rx = bestHit.px - car.x;
          const ry = bestHit.py - car.y;

          // Point velocity at wheel contact
          const pvx = car.vx - car.omega * ry;
          const pvy = car.vy + car.omega * rx;
          const vn = pvx * nx + pvy * ny;

          // Spring + damper force (chunky bouncy Drive Mad suspension!)
          const kSpring = 86;
          const kDamp = 9.2;
          const fNorm = Math.max(0, bestHit.pen * kSpring - vn * kDamp);

          car.vx += nx * fNorm * sdt;
          car.vy += ny * fNorm * sdt;
          const torque = (rx * (ny * fNorm) - ry * (nx * fNorm)) * 0.00055;
          car.omega += torque * sdt;

          // Hard positional depenetration for extreme hits
          if (bestHit.pen > 9) {
            const push = (bestHit.pen - 9) * 0.45;
            car.x += nx * push;
            car.y += ny * push;
          }

          // Tangent along surface (pointing right)
          let tx = -ny;
          let ty = nx;
          if (tx < 0) { tx = -tx; ty = -ty; }

          const vt = pvx * tx + pvy * ty;
          if (driveInput !== 0) {
            const targetSpeed = driveInput > 0 ? 315 : -215;
            const accel = (targetSpeed - vt) * 3.8;
            const clamped = Math.max(-520, Math.min(560, accel));
            car.vx += tx * clamped * sdt;
            car.vy += ty * clamped * sdt;
            // Subtle wheelie torque on punchy throttle (classic Drive Mad feel!)
            car.omega -= driveInput * 1.15 * sdt;
          } else {
            // Rolling brake/friction when coasting
            car.vx -= tx * vt * 1.3 * sdt;
            car.vy -= ty * vt * 1.3 * sdt;
          }

          // Interact with collapsing plank
          if (bestHit.plankIdx !== undefined) {
            planks[bestHit.plankIdx].touched = true;
          }
          // Interact with seesaw
          if (bestHit.seesawIdx !== undefined) {
            const sw = seesaws[bestHit.seesawIdx];
            const arm = bestHit.px - sw.cx;
            sw.omega += arm * 0.0046 * sdt;
          }
        } else {
          if (ws.key === 'rear') car.rearComp *= 0.82;
          else car.frontComp *= 0.82;
        }
      }

      car.rearGrounded = rearG;
      car.frontGrounded = frontG;

      // Mid-air pitch control (iconic Drive Mad air balance!)
      if (groundedCount === 0 && driveInput !== 0) {
        car.omega -= driveInput * 4.4 * sdt;
      }

      // Clamp angular velocity
      car.omega = Math.max(-5.5, Math.min(5.5, car.omega));

      // Integrate chassis
      car.x += car.vx * sdt;
      car.y += car.vy * sdt;
      car.angle += car.omega * sdt;

      // Roof / roll-cage ground hit check (crash if flipped!)
      const roofX = car.x - downX * 22;
      const roofY = car.y - downY * 22;
      for (const seg of dynSegs) {
        const rHit = collideCircleWithSeg(roofX, roofY, 13, seg.x1, seg.y1, seg.x2, seg.y2);
        if (rHit && Math.cos(car.angle) < 0.25) {
          triggerCrash('Truck Flipped!');
          return;
        }
      }

      // Update seesaws
      for (const sw of seesaws) {
        sw.omega -= sw.angle * 3.8 * sdt;
        sw.omega *= Math.pow(0.95, sdt * 60);
        sw.angle += sw.omega * sdt;
        if (sw.angle > sw.maxAngle) { sw.angle = sw.maxAngle; sw.omega *= -0.25; }
        if (sw.angle < -sw.maxAngle) { sw.angle = -sw.maxAngle; sw.omega *= -0.25; }
      }
    }

    // Wheel visual spin
    const driveInput = (gas ? 1 : 0) - (rev ? 1 : 0);
    const spinSpeed = (car.rearGrounded || car.frontGrounded) ? car.vx / WHEEL_R : driveInput * 12;
    car.rearSpin += spinSpeed * dt;
    car.frontSpin += spinSpeed * dt;

    // Collapsing bridge planks
    for (const p of planks) {
      if (p.touched && !p.dropped) {
        p.timer += dt;
        if (p.timer > 0.34) {
          p.dropped = true;
          p.vy = 45;
          p.vrot = (Math.random() - 0.5) * 4;
          SFX.play('hit');
        }
      }
      if (p.dropped) {
        p.vy += 680 * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
      }
    }

    // Smashable crates
    for (const c of crates) {
      if (!c.smashed) {
        if (Math.hypot(car.x - c.x, car.y - c.y) < 42) {
          c.smashed = true;
          c.vx = car.vx * 0.8 + 130 + Math.random() * 80;
          c.vy = -170 - Math.random() * 110;
          c.vrot = (Math.random() - 0.5) * 14;
          car.vx *= 0.94;
          SFX.play('stack', 2);
          spawnParticles(c.x, c.y, '#d97706', 8, 130);
          spawnParticles(c.x, c.y, '#fef3c7', 5, 110);
        }
      } else {
        c.vy += 640 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rot += c.vrot * dt;
      }
    }

    // Dust & exhaust particles
    dustCd -= dt;
    if (dustCd <= 0 && (car.rearGrounded || car.frontGrounded) && Math.abs(car.vx) > 55) {
      dustCd = 0.055;
      const cos = Math.cos(car.angle), sin = Math.sin(car.angle);
      const bx = car.x - cos * 34 - sin * 24;
      const by = car.y - sin * 34 + cos * 24;
      particles.push({
        x: bx, y: by, vx: -car.vx * 0.18 + (Math.random() - 0.5) * 28,
        vy: -18 - Math.random() * 26, r: 4 + Math.random() * 4,
        color: lv.theme === 'volcano' ? '#fca5a5' : '#fef3c7', life: 0.35, maxLife: 0.35,
      });
    }

    // Subtle rev sound
    engineSoundCd -= dt;
    if (gas && engineSoundCd <= 0 && (car.rearGrounded || car.frontGrounded)) {
      engineSoundCd = 0.22;
      SFX.play('click');
    }

    // Upside-down stall check
    if (Math.cos(car.angle) < -0.55) {
      car.upsideDownTime += dt;
      if (car.upsideDownTime > 0.75) {
        triggerCrash('Truck Flipped!');
        return;
      }
    } else {
      car.upsideDownTime = 0;
    }

    // Hazard / fall out of bounds
    for (const hz of lv.hazards || []) {
      if (car.x > hz.x1 && car.x < hz.x2 && car.y > hz.y - 12) {
        triggerCrash(hz.kind === 'lava' ? 'Fell in Lava!' : 'Splashdown!', hz.kind === 'lava' ? '#f97316' : '#38bdf8');
        return;
      }
    }
    if (car.y > 475 || car.x < -100) {
      triggerCrash('Off the Track!');
      return;
    }

    // Finish line check!
    if (car.x >= lv.finishX) {
      triggerWin();
    }
  }

  function update(dt: number) {
    stateTimer += dt;
    if (state === 'playing') {
      levelTime += dt;
      stepPhysics(dt);
    }

    // Smooth camera look-ahead
    const targetCamX = Math.max(-40, car.x - 210 + Math.max(-40, Math.min(115, car.vx * 0.28)));
    const targetCamY = Math.max(-140, Math.min(40, car.y - 255));
    camX += (targetCamX - camX) * Math.min(1, dt * 6.5);
    camY += (targetCamY - camY) * Math.min(1, dt * 5.0);
    if (shake > 0) shake = Math.max(0, shake - dt * 28);

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += 320 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function drawWheel(x: number, y: number, spin: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spin);
    // Tire outer knobby ring
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, 0, WHEEL_R, 0, Math.PI * 2);
    ctx.fill();
    // Tread bumps
    ctx.fillStyle = '#0f172a';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (WHEEL_R - 1), Math.sin(a) * (WHEEL_R - 1), 3.1, 0, Math.PI * 2);
      ctx.fill();
    }
    // Bright rim
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(0, 0, WHEEL_R * 0.56, 0, Math.PI * 2);
    ctx.fill();
    // Hub spokes
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-7, 0); ctx.lineTo(7, 0);
    ctx.moveTo(0, -7); ctx.lineTo(0, 7);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawTruck() {
    const cos = Math.cos(car.angle);
    const sin = Math.sin(car.angle);
    const downX = -sin;
    const downY = cos;

    const rearX = car.x - cos * WHEEL_OFFSET_X + downX * (SUSP_REST - car.rearComp * 0.65);
    const rearY = car.y - sin * WHEEL_OFFSET_X + downY * (SUSP_REST - car.rearComp * 0.65);
    const frontX = car.x + cos * WHEEL_OFFSET_X + downX * (SUSP_REST - car.frontComp * 0.65);
    const frontY = car.y + sin * WHEEL_OFFSET_X + downY * (SUSP_REST - car.frontComp * 0.65);

    // Suspension struts
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(car.x - cos * (WHEEL_OFFSET_X - 4), car.y - sin * (WHEEL_OFFSET_X - 4));
    ctx.lineTo(rearX, rearY);
    ctx.moveTo(car.x + cos * (WHEEL_OFFSET_X - 4), car.y + sin * (WHEEL_OFFSET_X - 4));
    ctx.lineTo(frontX, frontY);
    ctx.stroke();

    // Chunky Fancade-style Red Monster Truck Body
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);

    // Rear bed + main lower chassis (dark shadow bevel)
    ctx.fillStyle = '#991b1b';
    roundRect(ctx, -40, -6, 82, 20, 6);
    ctx.fill();

    // Main bright red pickup body
    ctx.fillStyle = '#ef4444';
    roundRect(ctx, -40, -10, 82, 18, 6);
    ctx.fill();

    // Top highlight stripe
    ctx.fillStyle = '#f87171';
    roundRect(ctx, -37, -9, 76, 5, 3);
    ctx.fill();

    // Cab & yellow rollbar
    ctx.fillStyle = '#dc2626';
    roundRect(ctx, -15, -26, 36, 18, 6);
    ctx.fill();

    // Cyan tinted windshield
    ctx.fillStyle = '#7dd3fc';
    roundRect(ctx, -10, -23, 27, 11, 3);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(-7, -22, 8, 9);

    // Rollbar behind cab
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-26, -10);
    ctx.lineTo(-16, -24);
    ctx.lineTo(-14, -10);
    ctx.stroke();

    // Racing stripe & headlight
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-38, -1, 76, 4);
    ctx.fillStyle = '#fef9c3';
    roundRect(ctx, 37, -7, 6, 8, 2);
    ctx.fill();
    // Rear bumper
    ctx.fillStyle = '#334155';
    roundRect(ctx, -44, -4, 6, 12, 2);
    ctx.fill();
    ctx.restore();

    // Draw chunky wheels on top of suspension struts
    drawWheel(rearX, rearY, car.rearSpin);
    drawWheel(frontX, frontY, car.frontSpin);
  }

  function draw() {
    const lv = LEVELS[levelIdx];
    const th = THEMES[lv.theme];

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, th.skyTop);
    sky.addColorStop(1, th.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Sun / moon
    ctx.fillStyle = lv.theme === 'volcano' ? 'rgba(251,146,60,0.45)' : 'rgba(255,253,224,0.85)';
    ctx.beginPath();
    ctx.arc(540 - camX * 0.04, 78, 38, 0, Math.PI * 2);
    ctx.fill();

    // Parallax clouds
    ctx.fillStyle = lv.theme === 'volcano' ? 'rgba(127,29,29,0.35)' : 'rgba(255,255,255,0.68)';
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 230 - camX * 0.14) % (W + 180) + (W + 180)) % (W + 180) - 90;
      const cy = 54 + (i % 3) * 32;
      roundRect(ctx, cx, cy, 72, 22, 11);
      ctx.fill();
      roundRect(ctx, cx + 16, cy - 11, 40, 18, 9);
      ctx.fill();
    }

    // Parallax blocky hills
    ctx.fillStyle = th.hill1;
    for (let i = -1; i < 8; i++) {
      const hx = i * 190 - ((camX * 0.22) % 190);
      ctx.beginPath();
      ctx.moveTo(hx, H);
      ctx.lineTo(hx + 70, H - 150 - (i % 2) * 30);
      ctx.lineTo(hx + 190, H);
      ctx.closePath();
      ctx.fill();
    }

    // World space camera transform
    ctx.save();
    const sx = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    const sy = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    ctx.translate(-camX + sx, -camY + sy);

    // Hazards (water / lava)
    const now = performance.now() * 0.004;
    for (const hz of lv.hazards || []) {
      const isLava = hz.kind === 'lava';
      const g = ctx.createLinearGradient(0, hz.y, 0, hz.y + 160);
      g.addColorStop(0, isLava ? '#fb923c' : '#38bdf8');
      g.addColorStop(1, isLava ? '#b91c1c' : '#0369a1');
      ctx.fillStyle = g;
      ctx.fillRect(hz.x1, hz.y, hz.x2 - hz.x1, 180);
      // Animated surface ripples
      ctx.fillStyle = isLava ? '#fef08a' : '#bae6fd';
      for (let x = hz.x1 + 8; x < hz.x2 - 14; x += 28) {
        const wy = hz.y + Math.sin(now + x * 0.06) * 3;
        roundRect(ctx, x, wy, 18, 5, 2.5);
        ctx.fill();
      }
    }

    // Static terrain polygons with chunky 2.5D bevelled cap
    for (const seg of lv.segments) {
      // Dirt body underneath
      ctx.fillStyle = seg.kind === 'stone' ? '#475569' : th.dirt;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.lineTo(seg.x2, 540);
      ctx.lineTo(seg.x1, 540);
      ctx.closePath();
      ctx.fill();

      // Deeper strata band
      ctx.fillStyle = seg.kind === 'stone' ? '#334155' : th.dirtDark;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1 + 26);
      ctx.lineTo(seg.x2, seg.y2 + 26);
      ctx.lineTo(seg.x2, 540);
      ctx.lineTo(seg.x1, 540);
      ctx.closePath();
      ctx.fill();

      // Top bright surface cap
      ctx.strokeStyle = seg.kind === 'ramp' ? '#f59e0b' : seg.kind === 'stone' ? '#94a3b8' : th.grassTop;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1 + 4);
      ctx.lineTo(seg.x2, seg.y2 + 4);
      ctx.stroke();

      // Crisp top highlight
      ctx.strokeStyle = seg.kind === 'ramp' ? '#fde047' : seg.kind === 'stone' ? '#e2e8f0' : '#bbf7d0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
    }

    // Collapsing wooden bridge planks
    for (const p of planks) {
      ctx.save();
      ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.touched ? '#f97316' : '#d97706';
      roundRect(ctx, -p.w / 2, -p.h / 2, p.w, p.h, 4);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(-p.w / 2 + 4, -p.h / 2 + 2, p.w - 8, 3);
      // Rivets
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(-p.w / 2 + 8, 1, 2.3, 0, Math.PI * 2);
      ctx.arc(p.w / 2 - 8, 1, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Seesaws
    for (const sw of seesaws) {
      // Fulcrum pillar
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(sw.cx - 18, sw.cy + 140);
      ctx.lineTo(sw.cx, sw.cy + 2);
      ctx.lineTo(sw.cx + 18, sw.cy + 140);
      ctx.closePath();
      ctx.fill();
      // Rotating beam
      ctx.save();
      ctx.translate(sw.cx, sw.cy);
      ctx.rotate(sw.angle);
      ctx.fillStyle = '#f59e0b';
      roundRect(ctx, -sw.halfLen, -7, sw.halfLen * 2, 16, 6);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-sw.halfLen + 6, -5, sw.halfLen * 2 - 12, 4);
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(0, 1, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Smashable crates
    for (const c of crates) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = '#b45309';
      roundRect(ctx, -c.size / 2, -c.size / 2, c.size, c.size, 4);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-c.size / 2 + 4, -c.size / 2 + 4, c.size - 8, c.size - 8);
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-c.size / 2 + 4, -c.size / 2 + 4);
      ctx.lineTo(c.size / 2 - 4, c.size / 2 - 4);
      ctx.moveTo(c.size / 2 - 4, -c.size / 2 + 4);
      ctx.lineTo(-c.size / 2 + 4, c.size / 2 - 4);
      ctx.stroke();
      ctx.restore();
    }

    // Checkered Finish Line Arch
    const fx = lv.finishX;
    const fy = lv.finishY;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(fx - 4, fy - 108, 8, 108);
    ctx.fillStyle = '#0f172a';
    roundRect(ctx, fx - 6, fy - 114, 52, 34, 5);
    ctx.fill();
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 5; col++) {
        ctx.fillStyle = (r + col) % 2 === 0 ? '#ffffff' : '#0f172a';
        ctx.fillRect(fx - 3 + col * 9.2, fy - 111 + r * 9.5, 9.2, 9.5);
      }
    }

    // Truck
    drawTruck();

    // Particles
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // === HUD ===
    // Progress bar along top
    const prog = Math.max(0, Math.min(1, (car.x - lv.startX) / (lv.finishX - lv.startX)));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    roundRect(ctx, W / 2 - 120, 12, 240, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 13px ui-rounded, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`◀   ${lv.name}   ▶`, W / 2, 32);

    // Thin progress bar under pill
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    roundRect(ctx, W / 2 - 90, 48, 180, 6, 3);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    roundRect(ctx, W / 2 - 90, 48, 180 * prog, 6, 3);
    ctx.fill();

    // Score pill top-left
    ctx.fillStyle = 'rgba(15, 23, 42, 0.48)';
    roundRect(ctx, 14, 12, 122, 32, 14);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.font = '900 14px ui-rounded, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`★ ${totalScore}`, 26, 33);

    // Restart hint top-right
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    roundRect(ctx, W - 118, 12, 104, 32, 14);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '800 12px ui-rounded, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`R · Restart`, W - 66, 32);

    // Subtle visual pedals at bottom corners for touch & desktop clarity
    if (state === 'playing') {
      // Reverse / Brake pedal (bottom-left)
      ctx.fillStyle = rev ? 'rgba(239,68,68,0.88)' : 'rgba(15,23,42,0.42)';
      roundRect(ctx, 18, H - 64, 92, 46, 14);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 13px ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('◀ BRAKE', 64, H - 36);

      // Gas pedal (bottom-right)
      ctx.fillStyle = gas ? 'rgba(34,197,94,0.9)' : 'rgba(15,23,42,0.42)';
      roundRect(ctx, W - 110, H - 64, 92, 46, 14);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText('GAS ▶', W - 64, H - 36);
    }

    // Overlays
    if (state !== 'playing') {
      ctx.fillStyle = 'rgba(10, 22, 40, 0.62)';
      ctx.fillRect(0, 0, W, H);
      const cw = 330, ch = 190, cx = (W - cw) / 2, cy = (H - ch) / 2;
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, cx, cy, cw, ch, 22);
      ctx.fill();
      ctx.textAlign = 'center';

      if (state === 'crashed') {
        ctx.fillStyle = '#dc2626';
        ctx.font = '900 25px ui-rounded, system-ui, sans-serif';
        ctx.fillText(failReason, W / 2, cy + 52);
        ctx.fillStyle = '#475569';
        ctx.font = '700 14px ui-rounded, system-ui, sans-serif';
        ctx.fillText(`Level ${levelIdx + 1}/${LEVELS.length} · Score: ${totalScore}`, W / 2, cy + 84);
        ctx.fillText('Tip: Feather Gas & Brake mid-air to land flat!', W / 2, cy + 106);
        ctx.fillStyle = '#ffe03b';
        roundRect(ctx, W / 2 - 96, cy + ch - 58, 192, 44, 14);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = '900 15px ui-rounded, system-ui, sans-serif';
        ctx.fillText('↻ RETRY LEVEL', W / 2, cy + ch - 31);
      } else if (state === 'levelwin') {
        ctx.fillStyle = '#15803d';
        ctx.font = '900 25px ui-rounded, system-ui, sans-serif';
        ctx.fillText('LEVEL CLEAR! 🏁', W / 2, cy + 52);
        ctx.fillStyle = '#475569';
        ctx.font = '700 14px ui-rounded, system-ui, sans-serif';
        ctx.fillText(`Time: ${levelTime.toFixed(1)}s · Total Score: ${totalScore}`, W / 2, cy + 86);
        ctx.fillText(`Next up: ${LEVELS[levelIdx + 1].name}`, W / 2, cy + 108);
        ctx.fillStyle = '#22c55e';
        roundRect(ctx, W / 2 - 96, cy + ch - 58, 192, 44, 14);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 15px ui-rounded, system-ui, sans-serif';
        ctx.fillText('NEXT LEVEL ▶', W / 2, cy + ch - 31);
      } else {
        ctx.fillStyle = '#d97706';
        ctx.font = '900 25px ui-rounded, system-ui, sans-serif';
        ctx.fillText('ALL 10 LEVELS WON! 🏆', W / 2, cy + 52);
        ctx.fillStyle = '#475569';
        ctx.font = '700 14px ui-rounded, system-ui, sans-serif';
        ctx.fillText(`Champion Score: ${totalScore}`, W / 2, cy + 86);
        ctx.fillText(`Best: ${Math.max(totalScore, api.getBest())}`, W / 2, cy + 108);
        ctx.fillStyle = '#0dbbd8';
        roundRect(ctx, W / 2 - 96, cy + ch - 58, 192, 44, 14);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 15px ui-rounded, system-ui, sans-serif';
        ctx.fillText('↻ PLAY AGAIN', W / 2, cy + ch - 31);
      }
    }
  }

  function loop(ts: number) {
    const dt = Math.min(0.04, (ts - (lastT || ts)) / 1000);
    lastT = ts;
    update(dt);
    draw();
    raf = requestAnimationFrame(loop);
  }

  resetAll();
  raf = requestAnimationFrame(loop);

  return {
    restart: () => loadLevel(levelIdx),
    unmount() {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPtrDown);
      window.removeEventListener('pointerup', onPtrUp);
      window.removeEventListener('pointercancel', onPtrUp);
    },
  };
}
