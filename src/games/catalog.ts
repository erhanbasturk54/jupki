export type GameCategory = 'action' | 'arcade' | 'puzzle' | 'reflex' | 'classic';

export interface BuiltinGame {
  id: string;
  slug: string;
  title: string;
  categories: (GameCategory | 'popular')[];
  size: 'tile-2x2' | 'tile-2x1' | 'tile-1x1';
  badge?: string;
  badgeColor?: string;
  controls: string;
  artSvg: string;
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

export const ART_SVGS: Record<string, string> = {
  flappy: `<svg viewBox="0 0 240 240" class="tile-art" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="flSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#33b5ff"/><stop offset="70%" stop-color="#9ee5ff"/><stop offset="100%" stop-color="#e3f8ff"/></linearGradient><linearGradient id="flPipe" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#43d14b"/><stop offset="35%" stop-color="#87f46e"/><stop offset="100%" stop-color="#229934"/></linearGradient></defs><rect width="240" height="240" fill="url(#flSky)"/><circle cx="52" cy="52" r="24" fill="#fff7b2" opacity="0.9"/><g fill="#fff" opacity="0.88"><ellipse cx="176" cy="54" rx="28" ry="13"/><ellipse cx="192" cy="48" rx="18" ry="11"/><ellipse cx="70" cy="148" rx="34" ry="14"/><ellipse cx="90" cy="142" rx="20" ry="12"/></g><rect x="155" y="0" width="44" height="72" fill="url(#flPipe)" stroke="#176e24" stroke-width="3"/><rect x="148" y="64" width="58" height="20" rx="5" fill="url(#flPipe)" stroke="#176e24" stroke-width="3"/><rect x="155" y="156" width="44" height="84" fill="url(#flPipe)" stroke="#176e24" stroke-width="3"/><rect x="148" y="148" width="58" height="20" rx="5" fill="url(#flPipe)" stroke="#176e24" stroke-width="3"/><path d="M0 210 Q60 175 120 205 T240 200 L240 240 L0 240 Z" fill="#52cc58"/><rect y="218" width="240" height="22" fill="#e8c87d"/><g transform="translate(88,118) rotate(-12)"><ellipse cx="0" cy="0" rx="28" ry="23" fill="#ffd426" stroke="#b86b00" stroke-width="3.5"/><ellipse cx="-6" cy="4" rx="15" ry="10" fill="#fff2a8" stroke="#c97a00" stroke-width="2.5"/><circle cx="11" cy="-7" r="9" fill="#fff" stroke="#1e293b" stroke-width="2.5"/><circle cx="14" cy="-7" r="4" fill="#0f172a"/><circle cx="15.5" cy="-8.5" r="1.5" fill="#fff"/><path d="M22 -2 L38 4 L22 10 Z" fill="#ff6b2b" stroke="#b33900" stroke-width="2.5" stroke-linejoin="round"/></g></svg>`,
  snake: `<svg viewBox="0 0 240 240" class="tile-art" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="snBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#19c37d"/><stop offset="100%" stop-color="#0d8a55"/></linearGradient></defs><rect width="240" height="240" fill="url(#snBg)"/><g fill="#21d187" opacity="0.45"><rect x="0" y="0" width="48" height="48"/><rect x="96" y="0" width="48" height="48"/><rect x="192" y="0" width="48" height="48"/><rect x="48" y="48" width="48" height="48"/><rect x="144" y="48" width="48" height="48"/><rect x="0" y="96" width="48" height="48"/><rect x="96" y="96" width="48" height="48"/><rect x="192" y="96" width="48" height="48"/><rect x="48" y="144" width="48" height="48"/><rect x="144" y="144" width="48" height="48"/><rect x="0" y="192" width="48" height="48"/><rect x="96" y="192" width="48" height="48"/><rect x="192" y="192" width="48" height="48"/></g><circle cx="176" cy="72" r="26" fill="#ff5470" opacity="0.32"/><circle cx="176" cy="74" r="18" fill="#ff3b5c" stroke="#99112a" stroke-width="3"/><ellipse cx="170" cy="67" rx="5" ry="3.5" fill="#ff9eb0" transform="rotate(-25 170 67)"/><path d="M176 56 Q183 43 192 48 Q185 59 176 56 Z" fill="#8df542" stroke="#1e7a20" stroke-width="2"/><path d="M36 188 L36 130 Q36 106 60 106 L104 106 Q126 106 126 128 L126 154 Q126 174 148 174 L178 174" fill="none" stroke="#1557a8" stroke-width="36" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 188 L36 130 Q36 106 60 106 L104 106 Q126 106 126 128 L126 154 Q126 174 148 174 L178 174" fill="none" stroke="#42a5ff" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(178,174)"><path d="M14 0 L28 -5 M14 0 L28 5" stroke="#ff4265" stroke-width="3.5" stroke-linecap="round"/><circle cx="0" cy="0" r="19" fill="#42a5ff" stroke="#1557a8" stroke-width="3.5"/><circle cx="6" cy="-8" r="6" fill="#fff"/><circle cx="8" cy="-8" r="3" fill="#0f172a"/><circle cx="6" cy="8" r="6" fill="#fff"/><circle cx="8" cy="8" r="3" fill="#0f172a"/></g></svg>`,
  game2048: `<svg viewBox="0 0 240 240" class="tile-art" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g2048" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff9933"/><stop offset="100%" stop-color="#ff4d6d"/></linearGradient></defs><rect width="240" height="240" fill="url(#g2048)"/><rect x="20" y="20" width="200" height="200" rx="22" fill="#5e2a3b" opacity="0.32"/><rect x="30" y="30" width="84" height="84" rx="16" fill="#fff2cc" stroke="#fff" stroke-width="2"/><text x="72" y="84" text-anchor="middle" font-size="34" font-weight="900" fill="#7a5436" font-family="system-ui">512</text><rect x="126" y="30" width="84" height="84" rx="16" fill="#ffbe3b" stroke="#fff7c2" stroke-width="2"/><text x="168" y="84" text-anchor="middle" font-size="30" font-weight="900" fill="#fff" font-family="system-ui">1024</text><rect x="30" y="126" width="84" height="84" rx="16" fill="#ff6b4a" stroke="#ffd2c7" stroke-width="2"/><text x="72" y="180" text-anchor="middle" font-size="34" font-weight="900" fill="#fff" font-family="system-ui">256</text><rect x="126" y="126" width="84" height="84" rx="16" fill="#ffd500" stroke="#ffffff" stroke-width="3.5"/><text x="168" y="179" text-anchor="middle" font-size="30" font-weight="900" fill="#522c00" font-family="system-ui">2048</text></svg>`,
  breakout: `<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice" class="tile-art" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="brBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#13315c"/><stop offset="100%" stop-color="#0b1e3b"/></linearGradient></defs><rect width="360" height="180" fill="url(#brBg)"/><g stroke="rgba(255,255,255,0.45)" stroke-width="1.5"><rect x="24" y="18" width="58" height="20" rx="6" fill="#ff4d6d"/><rect x="88" y="18" width="58" height="20" rx="6" fill="#ff8c2b"/><rect x="152" y="18" width="58" height="20" rx="6" fill="#ffd83b"/><rect x="216" y="18" width="58" height="20" rx="6" fill="#43d96b"/><rect x="280" y="18" width="58" height="20" rx="6" fill="#2cc8ff"/><rect x="24" y="44" width="58" height="20" rx="6" fill="#ff8c2b"/><rect x="88" y="44" width="58" height="20" rx="6" fill="#ffd83b"/><rect x="216" y="44" width="58" height="20" rx="6" fill="#2cc8ff"/><rect x="280" y="44" width="58" height="20" rx="6" fill="#ff4d6d"/><rect x="56" y="70" width="58" height="20" rx="6" fill="#43d96b"/><rect x="246" y="70" width="58" height="20" rx="6" fill="#ffd83b"/></g><path d="M135 142 Q165 98 182 62" stroke="#7ce8ff" stroke-width="5" stroke-dasharray="6 6" fill="none" opacity="0.65"/><circle cx="182" cy="60" r="10" fill="#ffffff" stroke="#38d9ff" stroke-width="3"/><rect x="115" y="144" width="130" height="18" rx="9" fill="#32c5ff" stroke="#ffffff" stroke-width="3"/></svg>`,
  shooter: `<svg viewBox="0 0 240 240" class="tile-art" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="spBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#071a38"/><stop offset="100%" stop-color="#0d3566"/></linearGradient></defs><rect width="240" height="240" fill="url(#spBg)"/><g fill="#fff"><circle cx="32" cy="34" r="2"/><circle cx="96" cy="24" r="1.6"/><circle cx="204" cy="46" r="2.4"/><circle cx="48" cy="128" r="1.8"/><circle cx="212" cy="142" r="2"/></g><g transform="translate(62,56)"><ellipse cx="0" cy="0" rx="22" ry="13" fill="#ff5470" stroke="#ff9db0" stroke-width="2.5"/><circle cx="-8" cy="-2" r="3.5" fill="#fff"/><circle cx="8" cy="-2" r="3.5" fill="#fff"/></g><g transform="translate(174,66)"><ellipse cx="0" cy="0" rx="20" ry="12" fill="#ffb82e" stroke="#ffe599" stroke-width="2.5"/><circle cx="-7" cy="-2" r="3" fill="#1e293b"/><circle cx="7" cy="-2" r="3" fill="#1e293b"/></g><rect x="116" y="76" width="8" height="34" rx="4" fill="#47f5ff"/><circle cx="120" cy="70" r="14" fill="#ffe14d" opacity="0.7"/><g transform="translate(120,172)"><polygon points="0,-36 28,24 8,14 0,24 -8,14 -28,24" fill="#2cc8ff" stroke="#ffffff" stroke-width="3" stroke-linejoin="round"/><ellipse cx="0" cy="-6" rx="7" ry="12" fill="#ffe14d"/><polygon points="-7,22 0,40 7,22" fill="#ff7426"/></g></svg>`,
  stack: `<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice" class="tile-art" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="stBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff758c"/><stop offset="100%" stop-color="#ffb15c"/></linearGradient></defs><rect width="360" height="180" fill="url(#stBg)"/><rect x="85" y="136" width="190" height="24" rx="7" fill="#3a86ff" stroke="#fff" stroke-width="2.5"/><rect x="96" y="110" width="168" height="24" rx="7" fill="#06d6a0" stroke="#fff" stroke-width="2.5"/><rect x="108" y="84" width="144" height="24" rx="7" fill="#ffd166" stroke="#fff" stroke-width="2.5"/><rect x="120" y="58" width="120" height="24" rx="7" fill="#ff5c8a" stroke="#fff" stroke-width="2.5"/><rect x="158" y="28" width="112" height="24" rx="7" fill="#ffffff" stroke="#ffe066" stroke-width="3"/></svg>`,
  runner: `<svg viewBox="0 0 240 240" class="tile-art" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="rnSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff9a3c"/><stop offset="65%" stop-color="#ffd966"/><stop offset="100%" stop-color="#fff0a6"/></linearGradient></defs><rect width="240" height="240" fill="url(#rnSky)"/><circle cx="182" cy="56" r="28" fill="#fff5cc"/><path d="M0 180 Q70 140 140 175 T240 165 L240 240 L0 240 Z" fill="#ff7847"/><rect y="182" width="240" height="58" fill="#2e4057"/><rect y="182" width="240" height="8" fill="#52e396"/><polygon points="154,182 172,138 190,182" fill="#ff3b5c" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><g transform="translate(86,112) rotate(-14)"><rect x="-24" y="-24" width="48" height="48" rx="12" fill="#2cc8ff" stroke="#ffffff" stroke-width="4"/><circle cx="6" cy="-4" r="5" fill="#fff"/><circle cx="8" cy="-4" r="2.5" fill="#0f172a"/><circle cx="-8" cy="-4" r="5" fill="#fff"/><circle cx="-6" cy="-4" r="2.5" fill="#0f172a"/><path d="M-6 10 Q2 17 10 10" stroke="#0f172a" stroke-width="3" fill="none" stroke-linecap="round"/></g><circle cx="170" cy="86" r="11" fill="#ffd900" stroke="#fff" stroke-width="2.5"/></svg>`,
  memory: `<svg viewBox="0 0 240 240" class="tile-art" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="mmBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#00b4d8"/><stop offset="100%" stop-color="#0077b6"/></linearGradient></defs><rect width="240" height="240" fill="url(#mmBg)"/><g transform="translate(82,118) rotate(-10)"><rect x="-42" y="-54" width="84" height="108" rx="16" fill="#ffffff" stroke="#caf0f8" stroke-width="3"/><polygon points="0,-24 8,-6 27,-4 12,8 17,27 0,17 -17,27 -12,8 -27,-4 -8,-6" fill="#ffb703"/></g><g transform="translate(154,124) rotate(10)"><rect x="-42" y="-54" width="84" height="108" rx="16" fill="#ffe14d" stroke="#ffffff" stroke-width="3.5"/><text x="0" y="16" text-anchor="middle" font-size="48" font-weight="900" fill="#184e77" font-family="system-ui">?</text></g></svg>`,
  targetpop: `<svg viewBox="0 0 240 240" class="tile-art" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="tpBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#48cae4"/><stop offset="100%" stop-color="#90e0ef"/></linearGradient></defs><rect width="240" height="240" fill="url(#tpBg)"/><path d="M74 146 Q68 185 82 215" stroke="#fff" stroke-width="3" fill="none"/><ellipse cx="74" cy="104" rx="34" ry="42" fill="#ff4d6d" stroke="#fff" stroke-width="3"/><path d="M162 126 Q172 168 156 205" stroke="#fff" stroke-width="3" fill="none"/><ellipse cx="162" cy="84" rx="30" ry="38" fill="#ffd166" stroke="#fff" stroke-width="3"/><path d="M124 192 Q120 218 128 238" stroke="#fff" stroke-width="3" fill="none"/><ellipse cx="124" cy="158" rx="28" ry="34" fill="#06d6a0" stroke="#fff" stroke-width="3"/><circle cx="74" cy="104" r="14" fill="none" stroke="#fff" stroke-width="3.5"/></svg>`,
  xox: `<svg viewBox="0 0 240 240" class="tile-art" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="xoBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2ec4b6"/><stop offset="100%" stop-color="#0b8793"/></linearGradient></defs><rect width="240" height="240" fill="url(#xoBg)"/><g stroke="rgba(255,255,255,0.65)" stroke-width="6" stroke-linecap="round"><line x1="92" y1="30" x2="92" y2="210"/><line x1="148" y1="30" x2="148" y2="210"/><line x1="30" y1="92" x2="210" y2="92"/><line x1="30" y1="148" x2="210" y2="148"/></g><g stroke="#ffe03b" stroke-width="10" stroke-linecap="round"><line x1="44" y1="44" x2="76" y2="76"/><line x1="76" y1="44" x2="44" y2="76"/><line x1="104" y1="104" x2="136" y2="136"/><line x1="136" y1="104" x2="104" y2="136"/><line x1="164" y1="164" x2="196" y2="196"/><line x1="196" y1="164" x2="164" y2="196"/></g><circle cx="180" cy="60" r="18" fill="none" stroke="#ff5c8a" stroke-width="10"/><circle cx="60" cy="180" r="18" fill="none" stroke="#ff5c8a" stroke-width="10"/></svg>`,
};

export const BUILTIN_GAMES: BuiltinGame[] = [
  {
    id: 'flappy', slug: 'flappy-sky', title: 'Flappy Sky',
    categories: ['popular', 'reflex', 'arcade'], size: 'tile-2x2',
    badge: 'HOT', badgeColor: '#ff4d6d',
    controls: 'Click, Tap, or Space / Up Arrow to flap',
    artSvg: ART_SVGS.flappy, kind: 'builtin',
  },
  {
    id: 'snake', slug: 'neon-snake', title: 'Neon Snake',
    categories: ['popular', 'classic', 'arcade'], size: 'tile-2x2',
    badge: 'CLASSIC', badgeColor: '#16a34a',
    controls: 'Arrow Keys / WASD (or mobile D-pad) to steer',
    artSvg: ART_SVGS.snake, kind: 'builtin',
  },
  {
    id: 'game2048', slug: '2048-cube', title: '2048 Cube',
    categories: ['popular', 'puzzle', 'classic'], size: 'tile-2x2',
    badge: 'PUZZLE', badgeColor: '#f59e0b',
    controls: 'Arrow Keys, WASD, or swipe to merge matching cubes',
    artSvg: ART_SVGS.game2048, kind: 'builtin',
  },
  {
    id: 'breakout', slug: 'brick-breaker', title: 'Brick Breaker',
    categories: ['arcade', 'classic'], size: 'tile-2x1',
    badge: 'NEW', badgeColor: '#0284c7',
    controls: 'Move mouse / touch or Left & Right arrows to control paddle',
    artSvg: ART_SVGS.breakout, kind: 'builtin',
  },
  {
    id: 'shooter', slug: 'galaxy-blaster', title: 'Galaxy Blaster',
    categories: ['popular', 'action', 'arcade'], size: 'tile-2x2',
    badge: 'ACTION', badgeColor: '#e11d48',
    controls: 'Mouse / Touch or Arrow Keys to pilot (Auto-fire lasers)',
    artSvg: ART_SVGS.shooter, kind: 'builtin',
  },
  {
    id: 'stack', slug: 'stack-tower', title: 'Stack Tower',
    categories: ['reflex', 'arcade'], size: 'tile-2x1',
    badge: 'FAST', badgeColor: '#ea580c',
    controls: 'Click or press Space when aligned to stack perfectly',
    artSvg: ART_SVGS.stack, kind: 'builtin',
  },
  {
    id: 'runner', slug: 'jump-dash', title: 'Jump Dash',
    categories: ['reflex', 'action'], size: 'tile-1x1',
    controls: 'Space / Up / Tap to Jump & Double-Jump',
    artSvg: ART_SVGS.runner, kind: 'builtin',
  },
  {
    id: 'memory', slug: 'memory-match', title: 'Memory Match',
    categories: ['puzzle'], size: 'tile-1x1',
    controls: 'Click cards to match pairs in the fewest moves',
    artSvg: ART_SVGS.memory, kind: 'builtin',
  },
  {
    id: 'targetpop', slug: 'balloon-pop', title: 'Balloon Pop',
    categories: ['reflex', 'action'], size: 'tile-1x1',
    badge: '45s', badgeColor: '#0ea5e9',
    controls: 'Pop balloons & gold stars before time runs out — avoid bombs!',
    artSvg: ART_SVGS.targetpop, kind: 'builtin',
  },
  {
    id: 'xox', slug: 'tic-tac-toe', title: 'Tic-Tac-Toe Arena',
    categories: ['classic', 'puzzle'], size: 'tile-1x1',
    badge: '2P', badgeColor: '#0d9488',
    controls: 'Click a square · Switch between Hard AI, Easy AI, or 2-Player',
    artSvg: ART_SVGS.xox, kind: 'builtin',
  },
];
