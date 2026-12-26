export type GameCategory = 'action' | 'arcade' | 'puzzle' | 'reflex' | 'classic';

export interface BuiltinGame {
  id: string;
  slug: string;
  title: string;
  categories: (GameCategory | 'popular')[];
  size: 'tile-3x3' | 'tile-2x2' | 'tile-2x1' | 'tile-1x1';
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

export const BUILTIN_GAMES: BuiltinGame[] = [
  {
    id: 'flappy', slug: 'flappy-sky', title: 'Flappy Sky',
    categories: ['popular', 'reflex', 'arcade'], size: 'tile-3x3',
    badge: 'HOT', badgeColor: '#ff385c',
    controls: 'Click, Tap, or Space / Up Arrow to flap',
    coverUrl: '/covers/flappy.webp', kind: 'builtin',
  },
  {
    id: 'snake', slug: 'neon-snake', title: 'Neon Snake',
    categories: ['popular', 'classic', 'arcade'], size: 'tile-2x2',
    badge: 'CLASSIC', badgeColor: '#10b981',
    controls: 'Arrow Keys / WASD (or mobile D-pad) to steer',
    coverUrl: '/covers/snake.webp', kind: 'builtin',
  },
  {
    id: 'game2048', slug: '2048-cube', title: '2048 Cube',
    categories: ['popular', 'puzzle', 'classic'], size: 'tile-2x2',
    badge: 'PUZZLE', badgeColor: '#f59e0b',
    controls: 'Arrow Keys, WASD, or swipe to merge matching cubes',
    coverUrl: '/covers/game2048.webp', kind: 'builtin',
  },
  {
    id: 'shooter', slug: 'galaxy-blaster', title: 'Galaxy Blaster',
    categories: ['popular', 'action', 'arcade'], size: 'tile-2x2',
    badge: 'ACTION', badgeColor: '#e11d48',
    controls: 'Mouse / Touch or Arrow Keys to pilot (Auto-fire lasers)',
    coverUrl: '/covers/shooter.webp', kind: 'builtin',
  },
  {
    id: 'breakout', slug: 'brick-breaker', title: 'Brick Breaker',
    categories: ['arcade', 'classic'], size: 'tile-2x2',
    badge: 'NEW', badgeColor: '#0284c7',
    controls: 'Move mouse / touch or Left & Right arrows to control paddle',
    coverUrl: '/covers/breakout.webp', kind: 'builtin',
  },
  {
    id: 'stack', slug: 'stack-tower', title: 'Stack Tower',
    categories: ['reflex', 'arcade'], size: 'tile-2x2',
    badge: 'FAST', badgeColor: '#ea580c',
    controls: 'Click or press Space when aligned to stack perfectly',
    coverUrl: '/covers/stack.webp', kind: 'builtin',
  },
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
    id: 'targetpop', slug: 'balloon-pop', title: 'Balloon Pop',
    categories: ['reflex', 'action'], size: 'tile-1x1',
    badge: '45s', badgeColor: '#0ea5e9',
    controls: 'Pop balloons & gold stars before time runs out — avoid bombs!',
    coverUrl: '/covers/targetpop.webp', kind: 'builtin',
  },
  {
    id: 'xox', slug: 'tic-tac-toe', title: 'Tic-Tac-Toe Arena',
    categories: ['classic', 'puzzle'], size: 'tile-1x1',
    badge: '2P', badgeColor: '#0d9488',
    controls: 'Click a square · Switch between Hard AI, Easy AI, or 2-Player',
    coverUrl: '/covers/xox.webp', kind: 'builtin',
  },
];
