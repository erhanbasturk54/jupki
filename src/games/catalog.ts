export type GameCategory = 'action' | 'arcade' | 'puzzle' | 'reflex' | 'classic';

export interface BuiltinGame {
  id: string;
  slug: string;
  title: string;
  categories: (GameCategory | 'popular')[];
  size: 'tile-2x2' | 'tile-1x1';
  badge?: string;
  badgeColor?: string;
  controls: string;
  coverUrl: string;
  kind: 'builtin';
}

export interface CommunityGameDoc {
  id: string;
  title: string;
  slug: string;
  embedUrl: string;
  category: GameCategory;
  description: string;
  accentColor: string;
  icon: string;
  ownerId: string;
  authorName: string;
  createdAt: number;
  kind: 'community';
}

export type PortalGame = BuiltinGame | CommunityGameDoc;

export interface GameScoreDoc {
  id: string;
  gameId: string;
  ownerId: string;
  playerName: string;
  score: number;
  updatedAt: number;
}

/* Mathematically balanced Bento order:
   12 × (2x2) + 12 × (1x1) = 60 cells = exact 10×6 on desktop & 4×15 on mobile with ZERO gaps! */
export const BUILTIN_GAMES: BuiltinGame[] = [
  // Band 1 (Rows 1-2, Desktop 10×2 = 20 cells): [2x2][2x2][1x1][1x1][2x2][2x2] + [1x1][1x1]
  {
    id: 'drivemad', slug: 'drive-wild', title: 'Drive Wild',
    categories: ['popular', 'action', 'arcade'], size: 'tile-2x2',
    badge: 'HOT', badgeColor: '#ef4444',
    controls: 'D / Right / W = Gas · A / Left / S = Brake/Reverse · Balance mid-air · R = Restart',
    coverUrl: '/covers/drivemad.webp', kind: 'builtin',
  },
  {
    id: 'drift', slug: 'drift-rush', title: 'Drift Rush',
    categories: ['popular', 'action', 'reflex'], size: 'tile-2x2',
    badge: 'NEW', badgeColor: '#ff385c',
    controls: 'Hold Click / Space / Touch to Drift Right · Release to steer Left',
    coverUrl: '/covers/drift.webp', kind: 'builtin',
  },
  {
    id: 'rope', slug: 'rope-swing', title: 'Rope Swing',
    categories: ['action', 'reflex'], size: 'tile-1x1',
    badge: 'NEW', badgeColor: '#0ea5e9',
    controls: 'Hold Click / Space to Grapple & Swing · Release at peak to soar',
    coverUrl: '/covers/rope.webp', kind: 'builtin',
  },
  {
    id: 'hopper', slug: 'sky-hopper', title: 'Sky Hopper',
    categories: ['arcade', 'reflex'], size: 'tile-1x1',
    controls: 'Move Mouse / Touch or Left & Right arrows · Hit yellow springs to boost!',
    coverUrl: '/covers/hopper.webp', kind: 'builtin',
  },
  {
    id: 'flappy', slug: 'flappy-sky', title: 'Flappy Sky',
    categories: ['popular', 'reflex', 'arcade'], size: 'tile-2x2',
    badge: 'HOT', badgeColor: '#ff385c',
    controls: 'Click, Tap, or Space / Up Arrow to flap',
    coverUrl: '/covers/flappy.webp', kind: 'builtin',
  },
  {
    id: 'tetris', slug: 'block-drop', title: 'Block Drop',
    categories: ['popular', 'puzzle', 'classic'], size: 'tile-2x2',
    badge: 'NEW', badgeColor: '#8b5cf6',
    controls: 'Arrows / WASD to Move & Rotate · Space for Hard Drop',
    coverUrl: '/covers/tetris.webp', kind: 'builtin',
  },
  {
    id: 'knife', slug: 'knife-spin', title: 'Knife Spin',
    categories: ['reflex', 'arcade'], size: 'tile-1x1',
    controls: 'Click / Tap / Space to throw knives · Slice apples & avoid stuck blades',
    coverUrl: '/covers/knife.webp', kind: 'builtin',
  },
  {
    id: 'archery', slug: 'bow-master', title: 'Bow Master',
    categories: ['action', 'arcade'], size: 'tile-1x1',
    controls: 'Drag back & release to aim and shoot · Watch the wind for bullseyes!',
    coverUrl: '/covers/archery.webp', kind: 'builtin',
  },

  // Band 2 (Rows 3-4, Desktop 10×2 = 20 cells): [1x1][1x1][2x2][2x2][2x2][2x2] + [1x1][1x1]
  {
    id: 'runner', slug: 'jump-dash', title: 'Jump Dash',
    categories: ['reflex', 'action'], size: 'tile-1x1',
    controls: 'Space / Up / Tap to Jump & Double-Jump',
    coverUrl: '/covers/runner.webp', kind: 'builtin',
  },
  {
    id: 'memory', slug: 'memory-match', title: 'Memory Match',
    categories: ['puzzle'], size: 'tile-1x1',
    controls: 'Click cards to match pairs in the fewest moves',
    coverUrl: '/covers/memory.webp', kind: 'builtin',
  },
  {
    id: 'soccer', slug: 'turbo-soccer', title: 'Turbo Soccer',
    categories: ['popular', 'action', 'arcade'], size: 'tile-2x2',
    badge: 'NEW', badgeColor: '#16a34a',
    controls: 'Arrow Keys / WASD to Move & Jump · Space to Power Kick!',
    coverUrl: '/covers/soccer.webp', kind: 'builtin',
  },
  {
    id: 'fruit', slug: 'fruit-slice', title: 'Fruit Slice',
    categories: ['popular', 'action', 'reflex'], size: 'tile-2x2',
    controls: 'Drag mouse or swipe to slice fruits — avoid black bombs!',
    coverUrl: '/covers/fruit.webp', kind: 'builtin',
  },
  {
    id: 'snake', slug: 'neon-snake', title: 'Neon Snake',
    categories: ['popular', 'classic', 'arcade'], size: 'tile-2x2',
    controls: 'Arrow Keys / WASD (or mobile D-pad) to steer',
    coverUrl: '/covers/snake.webp', kind: 'builtin',
  },
  {
    id: 'game2048', slug: '2048-cube', title: '2048 Cube',
    categories: ['popular', 'puzzle', 'classic'], size: 'tile-2x2',
    controls: 'Arrow Keys, WASD, or swipe to merge matching cubes',
    coverUrl: '/covers/game2048.webp', kind: 'builtin',
  },
  {
    id: 'targetpop', slug: 'balloon-pop', title: 'Balloon Pop',
    categories: ['reflex', 'action'], size: 'tile-1x1',
    controls: 'Pop balloons & gold stars before time runs out — avoid bombs!',
    coverUrl: '/covers/targetpop.webp', kind: 'builtin',
  },
  {
    id: 'xox', slug: 'tic-tac-toe', title: 'Tic-Tac-Toe',
    categories: ['classic', 'puzzle'], size: 'tile-1x1',
    controls: 'Click a square · Switch between Hard AI, Easy AI, or 2-Player',
    coverUrl: '/covers/xox.webp', kind: 'builtin',
  },

  // Band 3 (Rows 5-6, Desktop 10×2 = 20 cells): [2x2][2x2][2x2][2x2][1x1][1x1] + [1x1][1x1]
  {
    id: 'shooter', slug: 'galaxy-blaster', title: 'Galaxy Blaster',
    categories: ['popular', 'action', 'arcade'], size: 'tile-2x2',
    controls: 'Mouse / Touch or Arrow Keys to pilot (Auto-fire lasers)',
    coverUrl: '/covers/shooter.webp', kind: 'builtin',
  },
  {
    id: 'breakout', slug: 'brick-breaker', title: 'Brick Breaker',
    categories: ['arcade', 'classic'], size: 'tile-2x2',
    controls: 'Move mouse / touch or Left & Right arrows to control paddle',
    coverUrl: '/covers/breakout.webp', kind: 'builtin',
  },
  {
    id: 'stack', slug: 'stack-tower', title: 'Stack Tower',
    categories: ['reflex', 'arcade'], size: 'tile-2x2',
    controls: 'Click or press Space when aligned to stack perfectly',
    coverUrl: '/covers/stack.webp', kind: 'builtin',
  },
  {
    id: 'meteor', slug: 'meteor-dodge', title: 'Meteor Dodge',
    categories: ['popular', 'action', 'reflex'], size: 'tile-2x2',
    controls: 'Move mouse, touch, or Arrow keys to dodge meteors & collect stars',
    coverUrl: '/covers/meteor.webp', kind: 'builtin',
  },
  {
    id: 'pong', slug: 'cyber-pong', title: 'Cyber Pong',
    categories: ['arcade', 'classic'], size: 'tile-1x1',
    controls: 'Move mouse / touch or Up & Down arrows · First to 7 wins!',
    coverUrl: '/covers/pong.webp', kind: 'builtin',
  },
  {
    id: 'mole', slug: 'mole-bonk', title: 'Mole Bonk',
    categories: ['arcade', 'reflex'], size: 'tile-1x1',
    controls: 'Tap moles & golden crowns fast — skip the bombs!',
    coverUrl: '/covers/mole.webp', kind: 'builtin',
  },
  {
    id: 'mines', slug: 'neon-mines', title: 'Neon Mines',
    categories: ['classic', 'puzzle'], size: 'tile-1x1',
    controls: 'Click to reveal tiles · Right-click or toggle Flag Mode to mark mines',
    coverUrl: '/covers/mines.webp', kind: 'builtin',
  },
  {
    id: 'colorpop', slug: 'color-dash', title: 'Color Dash',
    categories: ['puzzle', 'reflex'], size: 'tile-1x1',
    controls: 'Tap the INK color (or press 1-4) — do not read the word!',
    coverUrl: '/covers/colorpop.webp', kind: 'builtin',
  },
];
