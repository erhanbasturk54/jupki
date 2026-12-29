export type StudioCategory = 'racing' | 'action' | 'shooter' | 'sports' | 'arcade' | 'puzzle' | 'io' | 'two-player';

export interface StudioGame {
  id: string;
  slug: string;
  title: string;
  categories: (StudioCategory | 'popular')[];
  size: 'tile-2x2' | 'tile-1x1';
  badge?: string;
  badgeColor?: string;
  description: string;
  descriptionTr?: string;
  instructions?: string;
  instructionsTr?: string;
  coverUrl: string;
  bannerUrl?: string;
  embedUrl: string;
  orientation: 'landscape' | 'portrait' | 'all' | string;
  provider: string;
  kind: 'studio';
}

/* Mathematically balanced Bento order (100% GameMonetize):
   20 × (2x2) + 20 × (1x1) = 100 cells = exact 10×10 on desktop & 4×25 on mobile with ZERO gaps! */
export const FEATURED_STUDIO_GAMES: StudioGame[] = [];

interface GameMonetizeItem {
  id: string;
  title: string;
  description?: string;
  instructions?: string;
  url: string;
  category?: string;
  tags?: string;
  thumb: string;
  width?: string | number;
  height?: string | number;
}

const CATEGORY_MAP: Record<string, StudioCategory> = {
  racing: 'racing',
  shooting: 'shooter',
  sports: 'sports',
  soccer: 'sports',
  '.io': 'io',
  multiplayer: 'two-player',
  '2 player': 'two-player',
  puzzle: 'puzzle',
  bejeweled: 'puzzle',
  action: 'action',
  stickman: 'action',
  adventure: 'action',
  '3d': 'action',
  arcade: 'arcade',
  hypercasual: 'arcade',
  clicker: 'arcade',
  boys: 'arcade',
  girls: 'arcade',
};

function decodeEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function trimClean(str: string, maxLen: number): string {
  const s = decodeEntities(str);
  if (s.length <= maxLen) return s;
  const cut = s.slice(0, maxLen);
  const lastSentence = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  if (lastSentence >= Math.floor(maxLen * 0.45)) return cut.slice(0, lastSentence + 1).trim();
  const lastSpace = cut.lastIndexOf(' ');
  return lastSpace > 60 ? `${cut.slice(0, lastSpace).replace(/[\s,;:-]+$/, '')}...` : `${cut}...`;
}

function makeSlug(title: string, id: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56) || 'game';
  return `${base}-${id}`;
}

export function mapRawCategory(raw?: string, tags?: string): StudioCategory {
  const key = (raw || '').toLowerCase().trim();
  const tagLow = (tags || '').toLowerCase();
  if (tagLow.includes('2 player') || tagLow.includes('two player') || tagLow.includes('multiplayer')) return 'two-player';
  if (tagLow.includes('.io')) return 'io';
  if (tagLow.includes('soccer') || tagLow.includes('football') || tagLow.includes('basketball')) return 'sports';
  if (tagLow.includes('racing') || tagLow.includes('drifting') || tagLow.includes('truck')) return 'racing';
  if (tagLow.includes('fps') || tagLow.includes('sniper') || tagLow.includes('shooter')) return 'shooter';
  return CATEGORY_MAP[key] || 'arcade';
}

/**
 * Fetches additional verified real HTML5 / 3D WebGL games live from GameMonetize's official public JSON feed.
 * All games run under jupki.com's verified GameMonetize ads.txt for direct publisher revenue sharing.
 */
export async function fetchMoreStudioGames(
  page: number,
  _category?: StudioCategory | 'all' | 'popular'
): Promise<{ games: StudioGame[]; hasMore: boolean }> {
  const url = `https://gamemonetize.com/feed.php?format=0&num=40&page=${page}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Feed HTTP ${res.status}`);
  const data = (await res.json()) as GameMonetizeItem[];
  const items = Array.isArray(data) ? data : [];

  const games: StudioGame[] = items
    .filter((it) => {
      if (!it || !it.id || !it.title || !it.url || typeof it.thumb !== 'string') return false;
      const thumb = it.thumb.trim();
      return /^https?:\/\/.+\.(jpg|jpeg|png|webp)(\?.*)?$/i.test(thumb);
    })
    .map((it) => {
      const title = decodeEntities(it.title);
      const cat = mapRawCategory(it.category, it.tags);
      const w = Number(it.width) || 1280;
      const h = Number(it.height) || 720;
      const thumb = it.thumb.trim();
      return {
        id: `gm-${it.id}`,
        slug: makeSlug(title, it.id),
        title,
        categories: [cat],
        size: 'tile-1x1',
        description: trimClean(it.description || '', 420),
        instructions: trimClean(it.instructions || '', 260),
        // Use GameMonetize's official guaranteed thumb directly (many games have no 512x512.jpg variant)
        coverUrl: thumb,
        bannerUrl: thumb,
        embedUrl: it.url,
        orientation: h > w ? 'portrait' : 'landscape',
        provider: 'GameMonetize',
        kind: 'studio',
      };
    });

  return { games, hasMore: items.length >= 20 };
}
