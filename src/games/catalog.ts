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
  {
    id: 'fruit', slug: 'fruit-slice', title: 'Fruit Slice',
    categories: ['popular', 'action', 'reflex'], size: 'tile-2x2',
    badge: 'NEW', badgeColor: '#ff385c',
    controls: 'Drag mouse or swipe to slice fruits — avoid black bombs!',
    coverUrl: '/covers/fruit.webp', kind: 'builtin',
  },
  {
    id: 'meteor', slug: 'meteor-dodge', title: 'Meteor Dodge',
    categories: ['popular', 'action', 'reflex'], size: 'tile-2x2',
    badge: 'NEW', badgeColor: '#f97316',
    controls: 'Move mouse, touch, or Arrow keys to dodge meteors & collect stars',
    coverUrl: '/covers/meteor.webp', kind: 'builtin',
  },
  {
    id: 'pong', slug: 'cyber-pong', title: 'Cyber Pong',
    categories: ['arcade', 'classic'], size: 'tile-1x1',
    badge: 'NEW', badgeColor: '#0284c7',
    controls: 'Move mouse / touch or Up & Down arrows · First to 7 wins!',
    coverUrl: '/covers/pong.webp', kind: 'builtin',
  },
  {
    id: 'mole', slug: 'mole-bonk', title: 'Mole Bonk',
    categories: ['arcade', 'reflex'], size: 'tile-1x1',
    badge: '45s', badgeColor: '#16a34a',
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
    badge: 'FAST', badgeColor: '#eab308',
    controls: 'Tap the INK color (or press 1-4) — do not read the word!',
    coverUrl: '/covers/colorpop.webp', kind: 'builtin',
  },
];
