import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dices,
  Download,
  Flag,
  Flame,
  Gamepad2,
  Globe,
  Heart,
  Home,
  Loader2,
  LogIn,
  LogOut,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import {
  auth,
  db,
  ensureAnonymousSession,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import { AdSenseBanner, ADSENSE_SLOTS } from './components/AdSenseBanner';
import {
  COPY,
  detectSystemLang,
  LANGUAGES,
  loadSavedLangSetting,
  saveLangSetting,
  translateGameText,
  type LangCode,
  type LangSetting,
} from './i18n';
import {
  FEATURED_STUDIO_GAMES,
  fetchMoreStudioGames,
  type StudioCategory,
  type StudioGame,
} from './games/realCatalog';
import aiCatalogRaw from './games/aiCatalog.json';
const AI_STUDIO_GAMES: StudioGame[] = aiCatalogRaw as StudioGame[];
import { SFX } from './games/sfx';
import { LegalModal, type LegalTab } from './components/LegalModal';
import type { PortalConfigDoc } from './components/AdminPanel';
import {
  CATEGORY_SEO,
  FAQS_BY_LANG,
  getCategorySeoCopy,
  type SeoCategoryId,
} from './seoData';
import {
  allowAction,
  allowGameOpen,
  clearIvtCooldown,
  detectAutomatedBot,
  getIvtLockRemainingMs,
  isThirdPartyFramed,
  isTrustedInteraction,
  recordIframeBlurBounce,
} from './utils/botGuard';

const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);

type FilterCat = 'all' | 'new' | 'popular' | StudioCategory | 'favorites';

const GA_MEASUREMENT_ID = 'G-MS96CK4PVM';

function todayYMD(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function trackAnalytics(path: string, title: string, game?: { id: string; title: string; categories: string[] }) {
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag !== 'function') return;
  gtag('config', GA_MEASUREMENT_ID, {
    page_path: path,
    page_title: title,
  });
  if (game) {
    gtag('event', 'play_game', {
      game_id: game.id,
      game_title: game.title,
      game_category: game.categories[0] || 'arcade',
    });
  }
}

function getLangPrefixFromPath(): 'tr' | 'de' | 'es' | 'pt' | 'fr' | null {
  const m = window.location.pathname.match(/^\/(tr|de|es|pt|fr)(?:\/|$)/);
  return m ? (m[1] as 'tr' | 'de' | 'es' | 'pt' | 'fr') : null;
}

function getSlugFromPath(): string | null {
  const m = window.location.pathname.match(/^(?:\/(?:tr|de|es|pt|fr))?\/game\/([a-z0-9-]+)\/?$/);
  return m ? m[1] : null;
}

function getCategoryFromPath(): FilterCat {
  if (window.location.hash === '#favorites') return 'favorites';
  if (window.location.hash === '#new') return 'new';
  const m = window.location.pathname.match(
    /^(?:\/(?:tr|de|es|pt|fr))?\/category\/(new|popular|racing|shooter|action|sports|io|puzzle|arcade|two-player)\/?$/
  );
  return m ? (m[1] as FilterCat) : 'all';
}

function getLegalFromPath(): LegalTab | null {
  const m = window.location.pathname.match(/^\/(about|privacy|terms|contact)\/?$/);
  return m ? (m[1] as LegalTab) : null;
}

const RECENT_STORAGE_KEY = 'jupki_recent_slugs';
const VOTES_STORAGE_KEY = 'jupki_my_votes';
const FAVORITES_STORAGE_KEY = 'jupki_favorite_ids';
const STREAK_STORAGE_KEY = 'jupki_play_streak_v1';

interface PlayStreak {
  count: number;
  lastDay: string;
  best: number;
}

function getPrevIstanbulDayKey(now = new Date()): string {
  return getIstanbulDayKey(new Date(now.getTime() - 24 * 60 * 60 * 1000));
}

function loadPlayStreak(): PlayStreak {
  try {
    const raw = window.localStorage.getItem(STREAK_STORAGE_KEY);
    if (!raw) return { count: 0, lastDay: '', best: 0 };
    const parsed = JSON.parse(raw) as Partial<PlayStreak>;
    const lastDay = typeof parsed.lastDay === 'string' ? parsed.lastDay : '';
    const savedCount = typeof parsed.count === 'number' && parsed.count > 0 ? Math.floor(parsed.count) : 0;
    const best = typeof parsed.best === 'number' && parsed.best > 0 ? Math.floor(parsed.best) : savedCount;
    const today = getIstanbulDayKey();
    const yesterday = getPrevIstanbulDayKey();
    const activeCount = lastDay === today || lastDay === yesterday ? savedCount : 0;
    return { count: activeCount, lastDay, best };
  } catch {
    return { count: 0, lastDay: '', best: 0 };
  }
}

function recordDailyPlayStreak(prev: PlayStreak): PlayStreak {
  const today = getIstanbulDayKey();
  const yesterday = getPrevIstanbulDayKey();
  if (prev.lastDay === today && prev.count > 0) return prev;
  const nextCount = prev.lastDay === yesterday ? prev.count + 1 : 1;
  const next: PlayStreak = {
    count: nextCount,
    lastDay: today,
    best: Math.max(prev.best, nextCount),
  };
  try {
    window.localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore storage quota */
  }
  return next;
}

function loadLocalFavorites(): Set<string> {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? new Set(parsed.filter((id): id is string => typeof id === 'string'))
      : new Set();
  } catch {
    return new Set();
  }
}

function saveLocalFavorites(ids: Set<string>): void {
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    /* ignore storage quota */
  }
}

function loadMyLocalVotes(): Record<string, 1 | -1> {
  try {
    const raw = window.localStorage.getItem(VOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveMyLocalVotes(votes: Record<string, 1 | -1>): void {
  try {
    window.localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(votes));
  } catch {
    /* ignore */
  }
}

function loadRecentSlugs(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((s): s is string => typeof s === 'string').slice(0, 10)
      : [];
  } catch {
    return [];
  }
}

function saveRecentSlug(slug: string, prev: string[]): string[] {
  const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 10);
  try {
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore storage quota */
  }
  return next;
}

const SEEN_NEW_STORAGE_KEY = 'jupki_seen_new_games_v1';

function loadSeenNewGameIds(): Set<string> {
  try {
    const raw = window.localStorage.getItem(SEEN_NEW_STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.filter((v): v is string => typeof v === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function saveSeenNewGameIds(ids: Set<string>) {
  try {
    window.localStorage.setItem(SEEN_NEW_STORAGE_KEY, JSON.stringify(Array.from(ids).slice(-500)));
  } catch {
    /* ignore storage quota */
  }
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isAdminPath(): boolean {
  return /^\/admin\/?$/.test(window.location.pathname);
}

function isPlainLeftClick(e: React.MouseEvent): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

const JupkiLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <img
    src="/logo.webp"
    alt="Jupki"
    decoding="async"
    className={`block select-none object-contain ${
      compact ? 'h-9 w-auto' : 'h-10 sm:h-11 w-auto'
    }`}
  />
);

const HOME_DAILY_LIMIT = 100;
const DESKTOP_BENTO_2X2_INDICES = new Set([
  0, 1, 4, 5, 10, 11, 12, 13, 16, 17, 18, 19, 26, 27, 28, 29, 32, 33, 34, 35,
]);

function getIstanbulDayKey(now = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Istanbul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now);
  } catch {
    return todayYMD();
  }
}

function seededShuffle<T>(items: readonly T[], seedKey: string): T[] {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedKey.length; i++) {
    h ^= seedKey.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  const nextRand = () => {
    h = (h + 0x6d2b79f5) >>> 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function getMobileBentoSize(idx: number, total?: number): 'tile-2x2' | 'tile-1x1' | 'tile-2x1' {
  if (total === 10) {
    if (idx === 0) return 'tile-2x2';
    if (idx === 3 || idx === 6) return 'tile-2x1';
    return 'tile-1x1';
  }
  if (idx >= 88) {
    return idx === 88 ? 'tile-2x2' : 'tile-1x1';
  }
  const m = idx % 11;
  if (m === 0 || m === 9) return 'tile-2x2';
  if (m === 7) return 'tile-2x1';
  return 'tile-1x1';
}

export default function App() {
  const [langSetting, setLangSetting] = useState<LangSetting>(
    () => getLangPrefixFromPath() || loadSavedLangSetting()
  );
  const [systemLang, setSystemLang] = useState<LangCode>(() => detectSystemLang());
  const lang: LangCode = langSetting === 'auto' ? systemLang : langSetting;
  const t = COPY[lang];
  const langUrlPrefix =
    lang === 'tr' || lang === 'de' || lang === 'es' || lang === 'pt' || lang === 'fr'
      ? `/${lang}`
      : '';
  const getCategoryHref = (cid: string) => `${langUrlPrefix}/category/${cid}/`;
  const getGameHref = (slug: string) => `${langUrlPrefix}/game/${slug}/`;
  const absAssetUrl = (u?: string) => {
    const s = (u || '').trim();
    if (!s) return 'https://jupki.com/icon-512.png';
    return /^https?:\/\//i.test(s) ? s : `https://jupki.com${s.startsWith('/') ? '' : '/'}${s}`;
  };

  useEffect(() => {
    const onLangChange = () => setSystemLang(detectSystemLang());
    window.addEventListener('languagechange', onLangChange);
    return () => window.removeEventListener('languagechange', onLangChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function handleChangeLang(next: LangSetting) {
    setLangSetting(next);
    saveLangSetting(next);
  }

  const [authUser, setAuthUser] = useState<User | null>(null);
  const user: User | null = authUser && !authUser.isAnonymous ? authUser : null;
  const [authBanner, setAuthBanner] = useState<{ msg: string; fallbackUrl?: string } | null>(null);

  const [extraStudioGames, setExtraStudioGames] = useState<StudioGame[]>([]);
  const [feedPage, setFeedPage] = useState(2);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreFeed, setHasMoreFeed] = useState(true);

  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => loadLocalFavorites());
  const [seenNewGameIds, setSeenNewGameIds] = useState<Set<string>>(() => loadSeenNewGameIds());

  const [activeCategory, setActiveCategory] = useState<FilterCat>(() => getCategoryFromPath());
  const [searchQuery, setSearchQuery] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('q') || '';
    } catch {
      return '';
    }
  });
  const [searchDrawerOpen, setSearchDrawerOpen] = useState(false);

  const [activeGameSlug, setActiveGameSlug] = useState<string | null>(() => getSlugFromPath());
  const [adminMode, setAdminMode] = useState<boolean>(() => isAdminPath());
  const [portalConfig, setPortalConfig] = useState<PortalConfigDoc>({
    hiddenIds: [],
    announcement: '',
    rpmCents: 180,
    updatedAt: 0,
  });
  const [customGames, setCustomGames] = useState<StudioGame[]>([]);
  const [brokenGameIds, setBrokenGameIds] = useState<Set<string>>(() => new Set());
  const [iframeNonce, setIframeNonce] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMobileGrid, setIsMobileGrid] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [isPhoneShell, setIsPhoneShell] = useState(() =>
    typeof window !== 'undefined' ? Math.min(window.innerWidth, window.innerHeight) < 600 : false
  );
  const [stageViewportSize, setStageViewportSize] = useState<{ w: number; h: number }>(() => {
    if (typeof window === 'undefined') return { w: 0, h: 0 };
    const vv = window.visualViewport;
    return {
      w: Math.round(vv?.width || window.innerWidth),
      h: Math.round(vv?.height || window.innerHeight),
    };
  });
  const [mobileLangOpen, setMobileLangOpen] = useState(false);
  const [dailySeedKey, setDailySeedKey] = useState<string>(() => getIstanbulDayKey());
  const botCheck = useMemo(() => detectAutomatedBot(), []);
  const thirdPartyFramed = useMemo(() => isThirdPartyFramed(), []);
  const [humanVerified, setHumanVerified] = useState(false);
  const [ivtLocked, setIvtLocked] = useState<boolean>(() => getIvtLockRemainingMs() > 0);

  const [legalTab, setLegalTab] = useState<LegalTab | null>(() => getLegalFromPath());
  const [recentSlugs, setRecentSlugs] = useState<string[]>(() => loadRecentSlugs());
  const [playStreak, setPlayStreak] = useState<PlayStreak>(() => loadPlayStreak());
  const [shareCopied, setShareCopied] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [voteStats, setVoteStats] = useState<Record<string, { likes: number; dislikes: number }>>({});
  const [myVotes, setMyVotes] = useState<Record<string, 1 | -1>>(() => loadMyLocalVotes());
  const [reportedIds, setReportedIds] = useState<Set<string>>(() => new Set());

  const stageShellRef = useRef<HTMLDivElement | null>(null);
  const gameIframeRef = useRef<HTMLIFrameElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  function markGameImageBroken(gameId: string) {
    setBrokenGameIds((prev) => {
      if (prev.has(gameId)) return prev;
      const next = new Set(prev);
      next.add(gameId);
      return next;
    });
  }

  const allGames: StudioGame[] = useMemo(() => {
    const hidden = new Set(portalConfig.hiddenIds);
    const seenSlugs = new Set<string>();
    const seenIds = new Set<string>();
    const seenEmbeds = new Set<string>();
    const list: StudioGame[] = [];
    for (const g of [...customGames, ...AI_STUDIO_GAMES, ...FEATURED_STUDIO_GAMES, ...extraStudioGames]) {
      const hasCover = Boolean(g.coverUrl && g.coverUrl.trim());
      const emb = (g.embedUrl || '').trim().toLowerCase().replace(/\/+$/, '');
      if (
        !hasCover ||
        brokenGameIds.has(g.id) ||
        hidden.has(g.id) ||
        hidden.has(`del:${g.id}`) ||
        seenSlugs.has(g.slug) ||
        seenIds.has(g.id) ||
        (emb && seenEmbeds.has(emb))
      ) {
        continue;
      }
      seenSlugs.add(g.slug);
      seenIds.add(g.id);
      if (emb) seenEmbeds.add(emb);
      list.push(g);
    }
    return list;
  }, [customGames, extraStudioGames, portalConfig.hiddenIds, brokenGameIds]);

  const recentGames: StudioGame[] = useMemo(() => {
    if (!recentSlugs.length) return [];
    const bySlug = new Map(allGames.map((g) => [g.slug, g]));
    return recentSlugs
      .map((s) => bySlug.get(s))
      .filter((g): g is StudioGame => Boolean(g));
  }, [recentSlugs, allGames]);

  const activeGame: StudioGame | null = useMemo(() => {
    if (!activeGameSlug) return null;
    return allGames.find((g) => g.slug === activeGameSlug) || null;
  }, [activeGameSlug, allGames]);

  const activeCatSeo =
    !activeGame && activeCategory !== 'all' && activeCategory !== 'new' && activeCategory !== 'favorites'
      ? CATEGORY_SEO[activeCategory as SeoCategoryId]
      : null;

  useEffect(() => {
    const catCopy = activeCatSeo ? getCategorySeoCopy(activeCatSeo, lang) : null;
    const gameTitleByLang: Record<string, (name: string) => string> = {
      tr: (n) => `${n} Oyna — Ücretsiz Online | Jupki`,
      de: (n) => `${n} — Kostenlos Online Spielen | Jupki`,
      es: (n) => `${n} — Juega Gratis Online | Jupki`,
      pt: (n) => `${n} — Jogue Grátis Online | Jupki`,
      fr: (n) => `${n} — Jouer Gratuitement en Ligne | Jupki`,
    };
    const pageTitle = activeGame
      ? (gameTitleByLang[lang] ? gameTitleByLang[lang](activeGame.title) : `${activeGame.title} — Play Free Online on Jupki`)
      : catCopy
        ? catCopy.title
        : t.pageTitle;
    const pageDesc = activeGame
      ? ((lang === 'tr' && activeGame.descriptionTr) || activeGame.description || t.seoBody1).slice(0, 160)
      : catCopy
        ? catCopy.desc
        : t.seoBody1;
    const relPath = activeGame
      ? `/game/${activeGame.slug}/`
      : activeCatSeo
        ? `/category/${activeCatSeo.id}/`
        : '/';
    const canonical = activeGame
      ? `https://jupki.com${getGameHref(activeGame.slug)}`
      : activeCatSeo
        ? `https://jupki.com${getCategoryHref(activeCatSeo.id)}`
        : langUrlPrefix
          ? `https://jupki.com${langUrlPrefix}/`
          : 'https://jupki.com/';
    const image = activeGame ? absAssetUrl(activeGame.coverUrl) : 'https://jupki.com/icon-512.png';

    document.title = pageTitle;
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) el.setAttribute('content', content);
    };
    setMeta('meta[name="description"]', pageDesc);
    setMeta('meta[property="og:title"]', pageTitle);
    setMeta('meta[property="og:description"]', pageDesc);
    setMeta('meta[property="og:image"]', image);
    setMeta('meta[property="og:url"]', canonical);
    setMeta('meta[name="twitter:title"]', pageTitle);
    setMeta('meta[name="twitter:description"]', pageDesc);
    setMeta('meta[name="twitter:image"]', image);
    const canonEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonEl) canonEl.setAttribute('href', canonical);

    // Keep reciprocal hreflang tags synced on SPA route changes
    const alts: Array<[string, string]> = [
      ['en', `https://jupki.com${relPath}`],
      ['tr', `https://jupki.com/tr${relPath}`],
      ['de', `https://jupki.com/de${relPath}`],
      ['es', `https://jupki.com/es${relPath}`],
      ['pt', `https://jupki.com/pt${relPath}`],
      ['fr', `https://jupki.com/fr${relPath}`],
      ['x-default', `https://jupki.com${relPath}`],
    ];
    for (const [hl, href] of alts) {
      let el = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${hl}"]`);
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', 'alternate');
        el.setAttribute('hreflang', hl);
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    }
  }, [activeGame, activeCatSeo, lang, langUrlPrefix, t.pageTitle, t.seoBody1]);

  const [translatedDesc, setTranslatedDesc] = useState<string | null>(null);
  const [translatedInstr, setTranslatedInstr] = useState<string | null>(null);

  useEffect(() => {
    setTranslatedDesc(null);
    setTranslatedInstr(null);
    if (!activeGame) return;
    if (lang === 'en') return;
    if (lang === 'tr' && activeGame.descriptionTr && (!activeGame.instructions || activeGame.instructionsTr)) {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    const run = async () => {
      if (activeGame.description && !(lang === 'tr' && activeGame.descriptionTr)) {
        const d = await translateGameText(
          `${activeGame.id}_d`,
          activeGame.description,
          lang,
          controller.signal
        );
        if (!cancelled) setTranslatedDesc(d);
      }
      if (activeGame.instructions && !(lang === 'tr' && activeGame.instructionsTr)) {
        const ins = await translateGameText(
          `${activeGame.id}_i`,
          activeGame.instructions,
          lang,
          controller.signal
        );
        if (!cancelled) setTranslatedInstr(ins);
      }
    };

    void run();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeGame, lang]);

  const displayDescription = activeGame
    ? lang === 'tr' && activeGame.descriptionTr
      ? activeGame.descriptionTr
      : lang === 'en'
        ? activeGame.description
        : translatedDesc || activeGame.description
    : '';

  const displayInstructions = activeGame
    ? lang === 'tr' && activeGame.instructionsTr
      ? activeGame.instructionsTr
      : lang === 'en'
        ? activeGame.instructions || ''
        : translatedInstr || activeGame.instructions || ''
    : '';

  // 0. Trusted Human Interaction Proof + Iframe Ad Click-Bombing Shield
  useEffect(() => {
    if (botCheck.isBot || thirdPartyFramed) return;
    const markHuman = (e: Event) => {
      if (e.isTrusted) {
        setHumanVerified(true);
      }
    };
    const opts: AddEventListenerOptions = { passive: true };
    window.addEventListener('pointermove', markHuman, opts);
    window.addEventListener('pointerdown', markHuman, opts);
    window.addEventListener('touchstart', markHuman, opts);
    window.addEventListener('keydown', markHuman, opts);
    window.addEventListener('scroll', markHuman, opts);
    return () => {
      window.removeEventListener('pointermove', markHuman, opts);
      window.removeEventListener('pointerdown', markHuman, opts);
      window.removeEventListener('touchstart', markHuman, opts);
      window.removeEventListener('keydown', markHuman, opts);
      window.removeEventListener('scroll', markHuman, opts);
    };
  }, [botCheck.isBot, thirdPartyFramed]);

  useEffect(() => {
    if (!activeGame || botCheck.isBot || thirdPartyFramed || ivtLocked) return;
    // Never track iframe blur bounces on our own same-origin ad-free Jupki Studio games!
    const embedUrl = activeGame.embedUrl || '';
    const isExternalThirdParty =
      /^https?:\/\//i.test(embedUrl) && !embedUrl.includes(window.location.hostname);
    if (!isExternalThirdParty) return;

    const onWindowBlur = () => {
      if (gameIframeRef.current && document.activeElement === gameIframeRef.current) {
        const tripped = recordIframeBlurBounce();
        if (tripped) {
          setIvtLocked(true);
        }
      }
    };
    window.addEventListener('blur', onWindowBlur);
    return () => window.removeEventListener('blur', onWindowBlur);
  }, [activeGame, botCheck.isBot, thirdPartyFramed, ivtLocked]);

  useEffect(() => {
    if (!ivtLocked) return;
    const rem = getIvtLockRemainingMs();
    if (rem <= 0) {
      setIvtLocked(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setIvtLocked(getIvtLockRemainingMs() > 0);
    }, Math.min(rem + 250, 60000));
    return () => window.clearTimeout(timer);
  }, [ivtLocked]);

  // 1. Firebase Auth + Local-First & Silent Cloud Favorites + Verified Human Presence
  useEffect(() => {
    let unsubFavs: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setAuthUser(u);
      unsubFavs?.();
      unsubFavs = null;
      if (!u) {
        if (!isAdminPath() && !botCheck.isBot && !thirdPartyFramed && humanVerified) {
          void ensureAnonymousSession();
        }
        return;
      }
      let syncedInitial = false;
      const favQ = query(collection(db, 'favorites'), where('ownerId', '==', u.uid));
      unsubFavs = onSnapshot(
        favQ,
        (snap) => {
          const cloudIds = new Set<string>();
          snap.forEach((d) => {
            const data = d.data();
            if (typeof data.gameId === 'string') cloudIds.add(data.gameId);
          });
          if (!syncedInitial) {
            syncedInitial = true;
            const localIds = loadLocalFavorites();
            const merged = new Set<string>([...localIds, ...cloudIds]);
            saveLocalFavorites(merged);
            setFavoriteIds(merged);
            for (const gid of localIds) {
              if (!cloudIds.has(gid) && /^[a-zA-Z0-9_-]{1,80}$/.test(gid)) {
                void setDoc(doc(db, 'favorites', `${u.uid}_${gid}`), {
                  gameId: gid,
                  ownerId: u.uid,
                  createdAt: Date.now(),
                }).catch(() => { /* non-blocking cloud backfill */ });
              }
            }
          } else {
            saveLocalFavorites(cloudIds);
            setFavoriteIds(cloudIds);
          }
        },
        () => {
          /* keep local favorites seamlessly if cloud sync is unavailable */
        }
      );
    });
    return () => {
      unsubAuth();
      unsubFavs?.();
    };
  }, [botCheck.isBot, thirdPartyFramed, humanVerified]);

  // 1b. Live Visitor Presence Heartbeat (real-time concurrent visitor counter for /admin/ — humans only)
  useEffect(() => {
    if (!authUser || adminMode || botCheck.isBot || thirdPartyFramed || !humanVerified) return;

    const sendHeartbeat = () => {
      if (document.visibilityState === 'hidden') return;
      const isMobile = window.innerWidth < 768;
      const page = activeGame ? getGameHref(activeGame.slug) : (langUrlPrefix ? `${langUrlPrefix}/` : '/');
      const gameTitle = activeGame ? activeGame.title.slice(0, 120) : 'Ana Sayfa';
      void setDoc(doc(db, 'live_sessions', authUser.uid), {
        ownerId: authUser.uid,
        page: page.slice(0, 140),
        gameTitle,
        lang,
        device: isMobile ? 'mobile' : 'desktop',
        lastSeen: Date.now(),
      }).catch(() => { /* non-blocking heartbeat */ });
    };

    sendHeartbeat();
    const timer = window.setInterval(sendHeartbeat, 45000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') sendHeartbeat();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [authUser, adminMode, activeGame, lang, botCheck.isBot, thirdPartyFramed, humanVerified]);

  // 2. Public Portal Config & Admin-Curated Custom Games
  useEffect(() => {
    const unsubCfg = onSnapshot(
      doc(db, 'portal_config', 'settings'),
      (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        setPortalConfig({
          hiddenIds: Array.isArray(d.hiddenIds) ? d.hiddenIds.filter((x): x is string => typeof x === 'string') : [],
          announcement: typeof d.announcement === 'string' ? d.announcement : '',
          rpmCents: typeof d.rpmCents === 'number' ? d.rpmCents : 180,
          updatedAt: typeof d.updatedAt === 'number' ? d.updatedAt : 0,
        });
      },
      () => { /* optional config */ }
    );

    const unsubCustom = onSnapshot(
      collection(db, 'custom_games'),
      (snap) => {
        const list: StudioGame[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (typeof data.title === 'string' && typeof data.embedUrl === 'string' && typeof data.slug === 'string') {
            list.push({
              id: typeof data.id === 'string' ? data.id : d.id,
              slug: data.slug,
              title: data.title,
              categories: [(data.category as StudioCategory) || 'arcade', 'popular'],
              size: data.size === 'tile-2x2' ? 'tile-2x2' : 'tile-1x1',
              badge: typeof data.badge === 'string' && data.badge ? data.badge : undefined,
              badgeColor: typeof data.badgeColor === 'string' ? data.badgeColor : '#0dbbd8',
              description: typeof data.description === 'string' ? data.description : '',
              descriptionTr: typeof data.descriptionTr === 'string' && data.descriptionTr ? data.descriptionTr : undefined,
              instructions: typeof data.instructions === 'string' ? data.instructions : '',
              instructionsTr: typeof data.instructionsTr === 'string' && data.instructionsTr ? data.instructionsTr : undefined,
              coverUrl: typeof data.coverUrl === 'string' ? data.coverUrl : '/icon-512.png',
              bannerUrl: typeof data.bannerUrl === 'string' ? data.bannerUrl : undefined,
              embedUrl: data.embedUrl,
              orientation: typeof data.orientation === 'string' ? data.orientation : 'landscape',
              provider: 'GameMonetize',
              kind: 'studio',
            });
          }
        });
        setCustomGames(list);
      },
      () => { /* optional custom games */ }
    );

    const unsubVotes = onSnapshot(
      collection(db, 'game_votes'),
      (snap) => {
        const stats: Record<string, { likes: number; dislikes: number }> = {};
        snap.forEach((d) => {
          const data = d.data();
          if (typeof data.gameId === 'string' && (data.vote === 1 || data.vote === -1)) {
            if (!stats[data.gameId]) stats[data.gameId] = { likes: 0, dislikes: 0 };
            if (data.vote === 1) stats[data.gameId].likes++;
            else stats[data.gameId].dislikes++;
          }
        });
        setVoteStats(stats);
      },
      () => { /* optional public votes */ }
    );

    return () => {
      unsubCfg();
      unsubCustom();
      unsubVotes();
    };
  }, []);

  // 3. Browser history popstate + PWA install prompt listener
  useEffect(() => {
    const onPop = () => {
      setIsFullscreen(false);
      setMobileLangOpen(false);
      const prefix = getLangPrefixFromPath();
      if (prefix) setLangSetting(prefix);
      setAdminMode(isAdminPath());
      setActiveGameSlug(getSlugFromPath());
      setActiveCategory(getCategoryFromPath());
      setLegalTab(getLegalFromPath());
    };
    const onInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('beforeinstallprompt', onInstallPrompt);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('beforeinstallprompt', onInstallPrompt);
    };
  }, []);

  // 3b. Automatic 00:00 (Europe/Istanbul) daily homepage rotation watcher
  useEffect(() => {
    const tick = () => {
      const nextKey = getIstanbulDayKey();
      setDailySeedKey((prev) => (prev === nextKey ? prev : nextKey));
    };
    const timer = window.setInterval(tick, 30000);
    const onVis = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  useEffect(() => {
    if (searchDrawerOpen) setTimeout(() => searchInputRef.current?.focus(), 60);
  }, [searchDrawerOpen]);

  useEffect(() => {
    const pulseTimers: number[] = [];
    const clearPulseTimers = () => {
      while (pulseTimers.length) {
        window.clearTimeout(pulseTimers.pop());
      }
    };

    const pulseIframeResize = () => {
      const el = gameIframeRef.current;
      if (!el) return;
      el.style.width = 'calc(100% - 1px)';
      window.requestAnimationFrame(() => {
        if (gameIframeRef.current) {
          gameIframeRef.current.style.width = '100%';
        }
      });
    };

    const syncViewport = () => {
      const vv = window.visualViewport;
      const w = Math.round(vv?.width || window.innerWidth);
      const h = Math.round(vv?.height || window.innerHeight);
      setStageViewportSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      setIsMobileGrid(w < 768);
      setIsPhoneShell(Math.min(w, h) < 600);
    };

    const onResizeOrRotate = () => {
      syncViewport();
      clearPulseTimers();
      // iOS Safari & Android Chrome fire orientationchange before visualViewport settles;
      // re-sync dimensions and nudge the cross-origin game iframe so WebGL canvases fill 100% width.
      for (const delay of [80, 280, 620]) {
        pulseTimers.push(
          window.setTimeout(() => {
            syncViewport();
            pulseIframeResize();
          }, delay)
        );
      }
    };

    const onFs = () => {
      const docAny = document as Document & { webkitFullscreenElement?: Element | null };
      if (!document.fullscreenElement && !docAny.webkitFullscreenElement) {
        try {
          (screen.orientation as ScreenOrientation & { unlock?: () => void })?.unlock?.();
        } catch {
          /* ignore */
        }
        setIsFullscreen(false);
      }
      onResizeOrRotate();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
        setMobileLangOpen(false);
      }
    };

    syncViewport();
    document.addEventListener('fullscreenchange', onFs);
    document.addEventListener('webkitfullscreenchange', onFs);
    window.addEventListener('resize', onResizeOrRotate);
    window.addEventListener('orientationchange', onResizeOrRotate);
    window.visualViewport?.addEventListener('resize', onResizeOrRotate);
    try {
      screen.orientation?.addEventListener?.('change', onResizeOrRotate);
    } catch {
      /* ignore */
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearPulseTimers();
      document.removeEventListener('fullscreenchange', onFs);
      document.removeEventListener('webkitfullscreenchange', onFs);
      window.removeEventListener('resize', onResizeOrRotate);
      window.removeEventListener('orientationchange', onResizeOrRotate);
      window.visualViewport?.removeEventListener('resize', onResizeOrRotate);
      try {
        screen.orientation?.removeEventListener?.('change', onResizeOrRotate);
      } catch {
        /* ignore */
      }
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const isPhoneImmersiveGame = Boolean(activeGame && isPhoneShell && !adminMode);

  useEffect(() => {
    document.body.classList.toggle('jupki-fs-lock', isFullscreen || isPhoneImmersiveGame);
    if (!isFullscreen && !isPhoneImmersiveGame) {
      try {
        (screen.orientation as ScreenOrientation & { unlock?: () => void })?.unlock?.();
      } catch {
        /* ignore */
      }
    }
    return () => {
      document.body.classList.remove('jupki-fs-lock');
    };
  }, [isFullscreen, isPhoneImmersiveGame]);

  // Load next batch of real GameMonetize games on demand
  async function handleLoadMoreGames() {
    if (loadingMore) return;
    setLoadingMore(true);
    SFX.play('click');
    try {
      const targetCat = activeCategory === 'favorites' || activeCategory === 'new' ? 'all' : activeCategory;
      const nextPage = feedPage + 1;
      const { games, hasMore } = await fetchMoreStudioGames(nextPage, targetCat);
      setFeedPage(nextPage);
      setHasMoreFeed(hasMore);
      if (games.length > 0) {
        setExtraStudioGames((prev) => [...prev, ...games]);
      }
    } catch {
      /* ignore transient network errors */
    } finally {
      setLoadingMore(false);
    }
  }

  async function ensureSignedIn(): Promise<User | null> {
    if (auth.currentUser && !auth.currentUser.isAnonymous) return auth.currentUser;
    const res = await signInWithGoogle();
    if (res.user) {
      setAuthBanner(null);
      return res.user;
    }
    if (res.errorMessage) {
      setAuthBanner({ msg: res.errorMessage, fallbackUrl: res.popupFallbackUrl });
    }
    return null;
  }

  async function handleToggleFavorite(gameId: string) {
    const isFav = favoriteIds.has(gameId);
    const next = new Set(favoriteIds);
    if (isFav) next.delete(gameId);
    else next.add(gameId);
    setFavoriteIds(next);
    saveLocalFavorites(next);
    SFX.play('pop');

    try {
      const activeAuthUser = auth.currentUser || (await ensureAnonymousSession());
      if (!activeAuthUser) return;
      const docId = `${activeAuthUser.uid}_${gameId}`;
      if (isFav) {
        await deleteDoc(doc(db, 'favorites', docId));
      } else if (/^[a-zA-Z0-9_-]{1,80}$/.test(gameId)) {
        await setDoc(doc(db, 'favorites', docId), {
          gameId,
          ownerId: activeAuthUser.uid,
          createdAt: Date.now(),
        });
      }
    } catch {
      /* local favorites already saved; cloud sync is non-blocking */
    }
  }

  function handleReloadGame(e?: React.MouseEvent) {
    if (!isTrustedInteraction(e) || botCheck.isBot || thirdPartyFramed || ivtLocked) return;
    // Prevent ad-refresh bombing: max 5 manual reloads / 60s, min 4s gap
    if (!allowAction('reload', 5, 60 * 1000, 4000)) return;
    SFX.play('click');
    setIframeNonce((n) => n + 1);
  }

  function openGame(g: StudioGame, e?: React.MouseEvent) {
    if (!isTrustedInteraction(e)) return;
    if (botCheck.isBot || thirdPartyFramed) return;
    if (!allowGameOpen()) {
      setIvtLocked(getIvtLockRemainingMs() > 0);
      return;
    }
    setHumanVerified(true);
    SFX.play('click');
    setAdminMode(false);
    setLegalTab(null);
    setSearchDrawerOpen(false);
    setMobileLangOpen(false);
    setShareCopied(false);
    setIframeNonce(0);
    setActiveGameSlug(g.slug);
    setRecentSlugs((prev) => saveRecentSlug(g.slug, prev));
    setPlayStreak((prev) => recordDailyPlayStreak(prev));
    const nextPath = getGameHref(g.slug);
    window.history.pushState({}, '', nextPath);
    trackAnalytics(nextPath, `${g.title} — Jupki`, g);
    // Deduplicate play_events per game (1 event per 5 minutes) to prevent artificial play inflation
    if (auth.currentUser && allowAction(`play:${g.id}`, 1, 5 * 60 * 1000)) {
      const isMobile = window.innerWidth < 768;
      void addDoc(collection(db, 'play_events'), {
        ownerId: auth.currentUser.uid,
        gameId: g.id.slice(0, 80),
        gameTitle: g.title.slice(0, 120),
        category: g.categories[0] || 'arcade',
        day: todayYMD(),
        lang,
        device: isMobile ? 'mobile' : 'desktop',
        createdAt: Date.now(),
      }).catch(() => { /* non-blocking telemetry */ });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openLegal(tab: LegalTab) {
    SFX.play('click');
    setLegalTab(tab);
    window.history.pushState({}, '', `/${tab}/`);
  }

  function closeLegal() {
    setLegalTab(null);
    if (getLegalFromPath()) {
      window.history.pushState({}, '', '/');
    }
  }

  async function handleShareGame(g: StudioGame) {
    SFX.play('click');
    const url = `https://jupki.com${getGameHref(g.slug)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${g.title} — Jupki`, url });
        return;
      }
    } catch {
      /* user cancelled or unsupported — fall back to clipboard */
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    } catch {
      /* ignore clipboard restrictions */
    }
  }

  async function handleInstallPwa() {
    if (!installPrompt) return;
    SFX.play('click');
    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
    } catch {
      /* ignore */
    }
    setInstallPrompt(null);
  }

  async function handleVoteGame(gameId: string, vote: 1 | -1, e?: React.MouseEvent) {
    if (!isTrustedInteraction(e) || botCheck.isBot || thirdPartyFramed) return;
    if (!allowAction('vote', 10, 60 * 1000, 600)) return;
    setHumanVerified(true);
    SFX.play('pop');
    const prevVote = myVotes[gameId];
    const nextVotes = { ...myVotes };
    const removing = prevVote === vote;
    if (removing) delete nextVotes[gameId];
    else nextVotes[gameId] = vote;
    setMyVotes(nextVotes);
    saveMyLocalVotes(nextVotes);

    // Optimistic count adjustment for immediate responsiveness
    setVoteStats((prev) => {
      const cur = prev[gameId] || { likes: 0, dislikes: 0 };
      let { likes, dislikes } = cur;
      if (prevVote === 1) likes = Math.max(0, likes - 1);
      if (prevVote === -1) dislikes = Math.max(0, dislikes - 1);
      if (!removing) {
        if (vote === 1) likes += 1;
        else dislikes += 1;
      }
      return { ...prev, [gameId]: { likes, dislikes } };
    });

    try {
      const activeAuthUser = auth.currentUser || (await ensureAnonymousSession());
      if (!activeAuthUser) return;
      const docId = `${activeAuthUser.uid}_${gameId}`;
      if (removing) {
        await deleteDoc(doc(db, 'game_votes', docId));
      } else {
        await setDoc(doc(db, 'game_votes', docId), {
          ownerId: activeAuthUser.uid,
          gameId: gameId.slice(0, 80),
          vote,
          updatedAt: Date.now(),
        });
      }
    } catch {
      /* non-blocking vote write */
    }
  }

  async function handleReportGame(g: StudioGame, e?: React.MouseEvent) {
    if (!isTrustedInteraction(e) || botCheck.isBot || thirdPartyFramed) return;
    if (reportedIds.has(g.id)) return;
    if (!allowAction('report', 3, 5 * 60 * 1000, 1500)) return;
    setHumanVerified(true);
    SFX.play('click');
    setReportedIds((prev) => new Set(prev).add(g.id));
    try {
      const activeAuthUser = auth.currentUser || (await ensureAnonymousSession());
      if (!activeAuthUser) return;
      const isMobile = window.innerWidth < 768;
      const docId = `${activeAuthUser.uid}_${g.id}`;
      await setDoc(doc(db, 'game_reports', docId), {
        ownerId: activeAuthUser.uid,
        gameId: g.id.slice(0, 80),
        gameTitle: g.title.slice(0, 120),
        slug: g.slug.slice(0, 90),
        reason: 'Oyun açılmıyor / kırık ekran',
        device: isMobile ? 'mobile' : 'desktop',
        lang,
        createdAt: Date.now(),
      });
    } catch {
      /* non-blocking report write */
    }
  }

  function unlockOrientationSafe() {
    try {
      (screen.orientation as ScreenOrientation & { unlock?: () => void })?.unlock?.();
    } catch {
      /* ignore unsupported browsers */
    }
  }

  async function lockOrientationForGame(orientation?: string) {
    const target = orientation === 'portrait' ? 'portrait' : 'landscape';
    try {
      const orient = screen.orientation as ScreenOrientation & {
        lock?: (o: string) => Promise<void>;
      };
      if (typeof orient?.lock === 'function') {
        await orient.lock(target);
      }
    } catch {
      /* iOS Safari / desktop browsers ignore lock(); handled via CSS fullscreen + rotate hint */
    }
  }

  async function exitFullscreenMode() {
    unlockOrientationSafe();
    const docAny = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (docAny.webkitFullscreenElement && docAny.webkitExitFullscreen) {
        await docAny.webkitExitFullscreen();
      }
    } catch {
      /* ignore */
    }
    setIsFullscreen(false);
  }

  function goHome(resetFilters = false) {
    SFX.play('click');
    if (isFullscreen || document.fullscreenElement) void exitFullscreenMode();
    setMobileLangOpen(false);
    setAdminMode(false);
    setLegalTab(null);
    setActiveGameSlug(null);
    if (resetFilters) {
      setActiveCategory('all');
      setSearchQuery('');
    }
    const homePath = langUrlPrefix ? `${langUrlPrefix}/` : '/';
    window.history.pushState({}, '', homePath);
    trackAnalytics(homePath, t.pageTitle);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function selectCategory(cat: FilterCat) {
    SFX.play('click');
    if (isFullscreen || document.fullscreenElement) void exitFullscreenMode();
    setMobileLangOpen(false);
    setAdminMode(false);
    setLegalTab(null);
    setActiveGameSlug(null);
    setSearchQuery('');
    if (cat === 'new') {
      markNewGamesSeen(newGames);
    }
    const nextCat: FilterCat = activeCategory === cat && !activeGameSlug ? 'all' : cat;
    setActiveCategory(nextCat);
    const homePath = langUrlPrefix ? `${langUrlPrefix}/` : '/';
    const nextPath =
      nextCat === 'favorites'
        ? `${homePath}#favorites`
        : nextCat === 'new'
          ? `${homePath}#new`
          : nextCat !== 'all'
            ? getCategoryHref(nextCat)
            : homePath;
    window.history.pushState({}, '', nextPath);
    const seoInfo =
      nextCat !== 'all' && nextCat !== 'new' && nextCat !== 'favorites'
        ? CATEGORY_SEO[nextCat as SeoCategoryId]
        : null;
    trackAnalytics(
      nextPath,
      nextCat === 'favorites'
        ? `${t.favorites} — Jupki`
        : nextCat === 'new'
          ? `${t.new} — Jupki`
          : seoInfo
            ? getCategorySeoCopy(seoInfo, lang).title
            : t.pageTitle
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openRandomGame(e?: React.MouseEvent) {
    const pool = allGames.filter((g) => g.slug !== activeGameSlug);
    if (!pool.length) return;
    openGame(pool[Math.floor(Math.random() * pool.length)], e);
  }

  async function toggleFullscreen() {
    SFX.play('click');
    const el = stageShellRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
      | null;
    if (!el) return;

    if (isFullscreen) {
      await exitFullscreenMode();
      return;
    }

    setIsFullscreen(true);
    try {
      if (typeof el.requestFullscreen === 'function') {
        await el.requestFullscreen();
      } else if (typeof el.webkitRequestFullscreen === 'function') {
        await el.webkitRequestFullscreen();
      }
    } catch {
      /* CSS fixed edge-to-edge fullscreen (iOS Safari / embedded webviews) remains active */
    }
    await lockOrientationForGame(activeGame?.orientation);
  }

  const isDefaultBento = activeCategory === 'all' && !searchQuery.trim();

  // Strictly 100 daily-rotating games on homepage (rotates automatically at 00:00 Europe/Istanbul)
  const dailyHomeGames = useMemo(() => {
    const extraIdSet = new Set(extraStudioGames.map((ex) => ex.id));
    const portalPool = allGames.filter((g) => !extraIdSet.has(g.id));
    return seededShuffle(portalPool, `jupki-${dailySeedKey}`).slice(0, HOME_DAILY_LIMIT);
  }, [allGames, extraStudioGames, dailySeedKey]);

  const getGameTrendScore = (g: StudioGame): number => {
    const st = voteStats[g.id];
    const likes = st?.likes || 0;
    const dislikes = st?.dislikes || 0;
    const total = likes + dislikes;
    if (total > 0) {
      const pct = (likes / total) * 100;
      return 10000 + (likes - dislikes * 1.5) * 100 + pct;
    }
    return g.categories.includes('popular') ? 500 : 100;
  };

  // Top 10 live trending games ranked by real player votes (with smooth popular fallback)
  const trendingGames = useMemo(() => {
    const extraIdSet = new Set(extraStudioGames.map((ex) => ex.id));
    const pool = allGames.filter((g) => !extraIdSet.has(g.id));
    return pool
      .slice()
      .sort((a, b) => getGameTrendScore(b) - getGameTrendScore(a))
      .slice(0, 10);
  }, [allGames, extraStudioGames, voteStats]);

  // Newly added games: Admin custom + AI studio + NEW/YENİ badged first, filled with newest releases (highest ID first) + loaded feed games
  const newGames = useMemo(() => {
    const aiIds = new Set(AI_STUDIO_GAMES.map((g) => g.id));
    const customIds = new Set(customGames.map((g) => g.id));
    const extraIds = new Set(extraStudioGames.map((g) => g.id));
    const priority: StudioGame[] = [];
    const rest: StudioGame[] = [];
    const extras: StudioGame[] = [];

    for (const g of allGames) {
      const b = (g.badge || '').trim().toUpperCase();
      if (customIds.has(g.id) || aiIds.has(g.id) || b === 'YENİ' || b === 'YENI' || b === 'NEW') {
        priority.push(g);
      } else if (extraIds.has(g.id)) {
        extras.push(g);
      } else {
        rest.push(g);
      }
    }

    const extractNumId = (id: string) => {
      const m = id.match(/(\d+)$/);
      return m ? Number(m[1]) : 0;
    };
    rest.sort((a, b) => extractNumId(b.id) - extractNumId(a.id));

    const minShow = Math.max(36, priority.length + extras.length);
    const merged = [...priority, ...rest];
    const base = merged.slice(0, Math.min(merged.length, Math.max(36, priority.length)));
    if (extras.length > 0) {
      const seen = new Set(base.map((g) => g.id));
      for (const ex of extras) {
        if (!seen.has(ex.id)) {
          base.push(ex);
          seen.add(ex.id);
        }
      }
    }
    return base.slice(0, Math.max(minShow, base.length));
  }, [allGames, customGames, extraStudioGames]);

  function markNewGamesSeen(games: readonly StudioGame[]) {
    if (!games.length) return;
    setSeenNewGameIds((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (const g of games) {
        if (!next.has(g.id)) {
          next.add(g.id);
          changed = true;
        }
      }
      if (!changed) return prev;
      saveSeenNewGameIds(next);
      return next;
    });
  }

  const unseenNewCount = useMemo(
    () => newGames.filter((g) => !seenNewGameIds.has(g.id)).length,
    [newGames, seenNewGameIds]
  );

  useEffect(() => {
    if (activeCategory === 'new' && newGames.length > 0) {
      markNewGamesSeen(newGames);
    }
  }, [activeCategory, newGames]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (activeCategory === 'all' && !q) {
      return dailyHomeGames;
    }
    const source = activeCategory === 'new' ? newGames : allGames;
    const list = source.filter((g) => {
      if (activeCategory === 'favorites' && !favoriteIds.has(g.id)) return false;
      if (activeCategory !== 'all' && activeCategory !== 'new' && activeCategory !== 'favorites') {
        if (!g.categories.includes(activeCategory)) return false;
      }
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.categories.join(' ').toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        (g.descriptionTr || '').toLowerCase().includes(q)
      );
    });
    if (activeCategory === 'popular' && !q) {
      return list.slice().sort((a, b) => getGameTrendScore(b) - getGameTrendScore(a));
    }
    return list;
  }, [allGames, dailyHomeGames, newGames, activeCategory, searchQuery, favoriteIds, voteStats]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allGames.slice(0, 15);
    return allGames.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.categories.join(' ').toLowerCase().includes(q) ||
        (g.descriptionTr || '').toLowerCase().includes(q)
    );
  }, [allGames, searchQuery]);

  const catThumb = (cat: StudioCategory | 'popular', fallbackIdx: number) =>
    allGames.find((g) => g.categories.includes(cat))?.coverUrl ||
    allGames[fallbackIdx]?.coverUrl ||
    '/icon-512.png';

  const pokiCategories: { id: FilterCat; label: string; thumb: string }[] = [
    { id: 'new', label: t.new, thumb: newGames[0]?.coverUrl || allGames[0]?.coverUrl || '/icon-512.png' },
    { id: 'popular', label: t.popular, thumb: allGames[0]?.coverUrl || '/icon-512.png' },
    { id: 'two-player', label: t['two-player'], thumb: catThumb('two-player', 0) },
    { id: 'racing', label: t.racing, thumb: catThumb('racing', 0) },
    { id: 'shooter', label: t.shooter, thumb: catThumb('shooter', 0) },
    { id: 'action', label: t.action, thumb: catThumb('action', 0) },
    { id: 'sports', label: t.sports, thumb: catThumb('sports', 0) },
    { id: 'io', label: t.io, thumb: catThumb('io', 0) },
    { id: 'puzzle', label: t.puzzle, thumb: catThumb('puzzle', 0) },
    { id: 'arcade', label: t.arcade, thumb: catThumb('arcade', 0) },
    { id: 'favorites', label: t.favorites, thumb: allGames[0]?.coverUrl || '/icon-512.png' },
  ];

  const relatedGames = useMemo(
    () => allGames.filter((g) => g.slug !== activeGame?.slug),
    [allGames, activeGame?.slug]
  );
  const leftRailGames = relatedGames.slice(0, 4);
  const rightRailGames = relatedGames.slice(4, 8);

  function renderGameTileArtwork(g: StudioGame, eager = false, highPriority = false) {
    return (
      <img
        src={g.coverUrl}
        alt={g.title}
        width={512}
        height={512}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={highPriority ? 'high' : undefined}
        decoding="async"
        onLoad={(e) => {
          if (e.currentTarget.naturalWidth < 32 || e.currentTarget.naturalHeight < 32) {
            markGameImageBroken(g.id);
          }
        }}
        onError={(e) => {
          if (g.bannerUrl && e.currentTarget.src !== g.bannerUrl) {
            e.currentTarget.src = g.bannerUrl;
          } else {
            markGameImageBroken(g.id);
          }
        }}
        className="tile-art w-full h-full object-cover"
      />
    );
  }

  if (adminMode) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          </div>
        }
      >
        <AdminPanel
          user={user}
          onSignIn={ensureSignedIn}
          onBackHome={() => goHome(false)}
          portalConfig={portalConfig}
          customGames={customGames}
        />
      </Suspense>
    );
  }

  const mobileHeroGame = recentGames[0] || dailyHomeGames[0] || allGames[0] || null;
  const mobileHeroIsRecent = recentGames.length > 0;

  return (
    <div className="min-h-screen flex flex-col">
      <div
        className={
          isPhoneImmersiveGame
            ? 'flex-1 w-full'
            : 'flex-1 w-full max-w-[1320px] mx-auto px-3 sm:px-5 pt-3 sm:pt-5 pb-12'
        }
      >
        {!isPhoneImmersiveGame && portalConfig.announcement && (
          <div className="mb-3 bg-[#0d223b] text-white rounded-2xl px-4 py-2 text-xs font-extrabold text-center shadow-md">
            {portalConfig.announcement}
          </div>
        )}

        {/* MOBILE POKI FLOATING WHITE PILL HEADER (matching photo-1.jpg) */}
        {!isPhoneImmersiveGame && (
          <div className="md:hidden mb-3.5 relative">
            <header className="poki-topbar px-3 py-2 flex items-center">
              <a
                href={langUrlPrefix ? `${langUrlPrefix}/` : '/'}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    goHome(true);
                  }
                }}
                className="cursor-pointer bg-transparent border-0 p-0 pr-3 mr-1 border-r border-[#e4f2f6] flex items-center shrink-0"
                aria-label="Jupki Home"
              >
                <img
                  src="/logo.webp"
                  alt="Jupki"
                  decoding="async"
                  className="block select-none object-contain h-8 w-auto"
                />
              </a>

              <div className="flex-1 flex items-center justify-around">
                <button
                  type="button"
                  onClick={() => selectCategory('popular')}
                  className={`poki-icon-btn w-9 h-9 ${
                    activeCategory === 'popular'
                      ? 'bg-[#e6f9fc] text-[#0dbbd8]'
                      : 'text-[#0d223b] hover:bg-[#f2fafc]'
                  }`}
                  title={t.popular}
                  aria-label={t.popular}
                >
                  <Flame className="w-5 h-5 stroke-[2.2]" />
                </button>

                <button
                  type="button"
                  onClick={() => selectCategory('new')}
                  className={`relative poki-icon-btn w-9 h-9 ${
                    activeCategory === 'new'
                      ? 'bg-[#ecfdf5] text-[#059669]'
                      : 'text-[#0d223b] hover:bg-[#f2fafc]'
                  }`}
                  title={t.new}
                  aria-label={t.new}
                >
                  <Sparkles className="w-5 h-5 stroke-[2.2]" />
                  {unseenNewCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#10b981] text-white text-[9px] font-black flex items-center justify-center leading-none">
                      {unseenNewCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => selectCategory('favorites')}
                  className={`relative poki-icon-btn w-9 h-9 ${
                    activeCategory === 'favorites'
                      ? 'bg-[#fff0f5] text-[#d61c5c]'
                      : 'text-[#0d223b] hover:bg-[#f2fafc]'
                  }`}
                  title={t.favorites}
                  aria-label={t.favorites}
                >
                  <Heart
                    className="w-5 h-5 stroke-[2.2]"
                    fill={activeCategory === 'favorites' || favoriteIds.size > 0 ? '#d61c5c' : 'none'}
                    color={activeCategory === 'favorites' || favoriteIds.size > 0 ? '#d61c5c' : 'currentColor'}
                  />
                  {favoriteIds.size > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#d61c5c] text-white text-[9px] font-black flex items-center justify-center leading-none">
                      {favoriteIds.size}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    SFX.play('click');
                    setMobileLangOpen(false);
                    setSearchDrawerOpen(true);
                  }}
                  className="poki-icon-btn w-9 h-9 text-[#0d223b] hover:bg-[#f2fafc]"
                  title={t.searchPlaceholder}
                  aria-label="Search games"
                >
                  <Search className="w-5 h-5 stroke-[2.2]" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    SFX.play('click');
                    setMobileLangOpen((v) => !v);
                  }}
                  className={`poki-icon-btn w-9 h-9 ${
                    mobileLangOpen
                      ? 'bg-[#e6f9fc] text-[#0dbbd8]'
                      : 'text-[#0d223b] hover:bg-[#f2fafc]'
                  }`}
                  title="Language & Menu"
                  aria-label="Language & Menu"
                >
                  <Globe className="w-5 h-5 stroke-[2.2]" />
                </button>
              </div>
            </header>

            {mobileLangOpen && (
              <div className="mt-2 bg-white rounded-2xl p-3 shadow-xl border border-[#e3f3f8] space-y-2.5 animate-fade-in">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      handleChangeLang('auto');
                      setMobileLangOpen(false);
                    }}
                    className={`px-2.5 py-1.5 rounded-full text-[11px] font-extrabold cursor-pointer ${
                      langSetting === 'auto'
                        ? 'bg-[#0dbbd8] text-white'
                        : 'bg-[#eff8fb] text-[#0d223b]'
                    }`}
                  >
                    {t.autoLabel} ({systemLang.toUpperCase()})
                  </button>
                  {LANGUAGES.map((l) => (
                    <button
                      key={`mob-lang-${l.code}`}
                      type="button"
                      onClick={() => {
                        handleChangeLang(l.code);
                        setMobileLangOpen(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-full text-[11px] font-extrabold cursor-pointer ${
                        langSetting === l.code
                          ? 'bg-[#0dbbd8] text-white'
                          : 'bg-[#eff8fb] text-[#0d223b]'
                      }`}
                    >
                      {l.flag} {l.label}
                    </button>
                  ))}
                </div>

              </div>
            )}
          </div>
        )}

        {/* DESKTOP UNIFIED CLEAN TOP HEADER BAR */}
        {!isPhoneImmersiveGame && (
          <header className="hidden md:flex poki-topbar px-4 py-2.5 mb-4 items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 shrink-0">
              <a
                href={langUrlPrefix ? `${langUrlPrefix}/` : '/'}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    goHome(true);
                  }
                }}
                className="cursor-pointer bg-transparent border-0 p-0 flex items-center"
                aria-label="Jupki Home"
              >
                <JupkiLogo compact={Boolean(activeGame)} />
              </a>

              {activeGame && (
                <a
                  href={langUrlPrefix ? `${langUrlPrefix}/` : '/'}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      goHome(false);
                    }
                  }}
                  className="btn-jupki bg-[#eaf9fc] text-[#0b8da3] px-3 py-1.5 text-xs inline-flex no-underline"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>{t.backToAll}</span>
                </a>
              )}
            </div>

            <div className="flex items-center gap-2 bg-[#eff8fb] border border-[#dceef5] rounded-full px-3.5 py-2 flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#0ca6c2] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeGame) goHome(false);
                }}
                placeholder={t.searchPlaceholder}
                className="w-full bg-transparent text-xs font-bold text-[#0d223b] placeholder-[#7397b8] outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-[#5c7fa3] hover:text-[#0d223b] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {playStreak.count > 0 && (
                <div
                  className="inline-flex items-center gap-1 px-2.5 h-9 rounded-full bg-gradient-to-r from-[#fff4e5] to-[#ffe4cc] border border-[#ffd0a1] text-[#c2410c] text-xs font-extrabold shadow-sm select-none"
                  title={`${t.streakBest}: ${playStreak.best}`}
                >
                  <Flame className="w-4 h-4 text-[#f97316] fill-[#f97316]" />
                  <span>{playStreak.count}</span>
                  <span className="hidden xl:inline text-[11px] font-bold">{t.streakDay}</span>
                </div>
              )}

              <button
                type="button"
                onClick={openRandomGame}
                className="poki-icon-btn px-3.5 h-9 bg-[#ffe03b] hover:bg-[#ffd60a] text-[#0d223b] text-xs font-extrabold gap-1.5 shadow-sm"
                title={t.random}
              >
                <Dices className="w-4 h-4" />
                <span>{t.random}</span>
              </button>

              <button
                type="button"
                onClick={() => selectCategory('favorites')}
                className={`inline-flex poki-icon-btn px-3 h-9 text-xs font-extrabold gap-1.5 shadow-sm ${
                  !activeGame && activeCategory === 'favorites'
                    ? 'bg-[#d61c5c] text-white'
                    : 'bg-[#fff0f5] hover:bg-[#ffe4ee] text-[#d61c5c]'
                }`}
                title={t.favorites}
                aria-label={t.favorites}
              >
                <Heart
                  className="w-4 h-4"
                  fill={favoriteIds.size > 0 || (!activeGame && activeCategory === 'favorites') ? 'currentColor' : 'none'}
                />
                <span className="hidden lg:inline">{t.favorites}</span>
                {favoriteIds.size > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none font-black ${
                      !activeGame && activeCategory === 'favorites'
                        ? 'bg-white/25 text-white'
                        : 'bg-[#d61c5c] text-white'
                    }`}
                  >
                    {favoriteIds.size}
                  </span>
                )}
              </button>

              <div className="inline-flex items-center bg-[#eff8fb] rounded-full px-2.5 h-9">
                <Globe className="w-3.5 h-3.5 text-[#0ca6c2] mr-1" />
                <select
                  aria-label="Language"
                  value={langSetting}
                  onChange={(e) => handleChangeLang(e.target.value as LangSetting)}
                  className="bg-transparent text-xs font-extrabold text-[#0d223b] cursor-pointer outline-none"
                >
                  <option value="auto">
                    {t.autoLabel} ({systemLang.toUpperCase()})
                  </option>
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.flag} {l.label}
                    </option>
                  ))}
                </select>
              </div>

              {user ? (
                <div className="flex items-center gap-1.5 bg-[#eff8fb] rounded-full pl-1.5 pr-1.5 h-9">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      className="w-6 h-6 rounded-full"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[#ffe03b] text-[#0d223b] text-xs font-black flex items-center justify-center">
                      {(user.displayName || 'P')[0]}
                    </div>
                  )}
                  <span className="text-xs font-extrabold text-[#0d223b] max-w-[80px] truncate hidden lg:inline">
                    {user.displayName || user.email?.split('@')[0]}
                  </span>
                  <button
                    type="button"
                    onClick={() => signOutUser()}
                    className="p-1 rounded-full hover:bg-white text-[#4b6b8f] cursor-pointer"
                    title={t.signOut}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => void ensureSignedIn()}
                  className="btn-jupki bg-[#0dbbd8] hover:bg-[#0aa7c2] text-white px-3.5 py-2 text-xs shadow-sm"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{t.signIn}</span>
                </button>
              )}
            </div>
          </header>
        )}

        {!isPhoneImmersiveGame && authBanner && (
          <div className="mb-4 bg-white rounded-2xl px-4 py-3 shadow-lg flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0d223b]">{authBanner.msg}</span>
            <div className="flex items-center gap-2">
              {authBanner.fallbackUrl && (
                <a
                  href={authBanner.fallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-jupki bg-[#0dbbd8] text-white px-3.5 py-1.5 text-xs"
                >
                  {t.openInBrowser}
                </a>
              )}
              <button
                type="button"
                onClick={() => setAuthBanner(null)}
                className="text-xs font-bold text-[#5a7fa6] hover:text-[#0d223b] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {!activeGame ? (
          /* ==================== POKI HOMEPAGE BENTO GRID ==================== */
          <main>
            {/* MOBILE POKI "TEKRAR OYNA / HEMEN OYNA" HERO BANNER CARD (photo-1.jpg) */}
            {isDefaultBento && mobileHeroGame && (
              <a
                href={getGameHref(mobileHeroGame.slug)}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    openGame(mobileHeroGame, e);
                  }
                }}
                className="md:hidden mb-4 bg-white rounded-[22px] p-2.5 pr-3.5 shadow-[0_10px_28px_rgba(4,54,68,0.14)] flex items-center gap-3 no-underline active:scale-[0.985] transition"
              >
                <div className="w-14 h-14 rounded-[14px] overflow-hidden shrink-0 shadow-sm bg-[#0c233c]">
                  {renderGameTileArtwork(mobileHeroGame, true, true)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1488f5]">
                    {mobileHeroIsRecent ? (
                      <RotateCcw className="w-3.5 h-3.5 stroke-[2.5]" />
                    ) : (
                      <Flame className="w-3.5 h-3.5 stroke-[2.5]" />
                    )}
                    <span>{mobileHeroIsRecent ? t.playAgain : t.playNow}</span>
                    {playStreak.count > 0 && (
                      <span
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#fff3e0] text-[#c2410c] text-[10px] font-black leading-none"
                        title={`${t.streakBest}: ${playStreak.best}`}
                      >
                        <Flame className="w-3 h-3 text-[#f97316] fill-[#f97316]" />
                        <span>{playStreak.count}</span>
                      </span>
                    )}
                  </div>
                  <div className="font-display text-[17px] font-bold text-[#0d223b] leading-snug truncate mt-0.5">
                    {mobileHeroGame.title}
                  </div>
                </div>
                <span className="w-11 h-11 rounded-full bg-[#1488f5] text-white flex items-center justify-center shadow-md shrink-0">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </span>
              </a>
            )}

            {/* DESKTOP TOP QUICK CATEGORY BAR (CRAWLABLE LINKS) */}
            <nav
              aria-label="Quick Categories"
              className="hidden md:flex mb-3.5 items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
            >
              <a
                href={langUrlPrefix ? `${langUrlPrefix}/` : '/'}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    goHome(true);
                  }
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap no-underline transition shadow-sm shrink-0 ${
                  activeCategory === 'all' && !searchQuery.trim()
                    ? 'bg-[#ffe03b] text-[#0d223b]'
                    : 'bg-white/95 text-[#0d223b] hover:bg-white'
                }`}
              >
                {t.all}
              </a>
              <button
                type="button"
                onClick={() => selectCategory('new')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap transition shadow-sm shrink-0 cursor-pointer ${
                  activeCategory === 'new'
                    ? 'bg-[#10b981] text-white'
                    : 'bg-white/95 text-[#059669] hover:bg-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.new}</span>
                {unseenNewCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none font-black ${
                      activeCategory === 'new'
                        ? 'bg-white/25 text-white'
                        : 'bg-[#ecfdf5] text-[#059669]'
                    }`}
                  >
                    {unseenNewCount}
                  </span>
                )}
              </button>
              {(
                ['two-player', 'racing', 'shooter', 'action', 'sports', 'io', 'puzzle', 'arcade'] as SeoCategoryId[]
              ).map((cid) => (
                <a
                  key={`quick-${cid}`}
                  href={getCategoryHref(cid)}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      selectCategory(cid);
                    }
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap no-underline transition shadow-sm shrink-0 ${
                    activeCategory === cid
                      ? 'bg-[#0d223b] text-white'
                      : 'bg-white/95 text-[#0d223b] hover:bg-white'
                  }`}
                >
                  {t[cid] || cid}
                </a>
              ))}
              <button
                type="button"
                onClick={() => selectCategory('favorites')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap transition shadow-sm shrink-0 cursor-pointer ${
                  activeCategory === 'favorites'
                    ? 'bg-[#d61c5c] text-white'
                    : 'bg-white/95 text-[#d61c5c] hover:bg-white'
                }`}
              >
                <Heart
                  className="w-3.5 h-3.5"
                  fill={activeCategory === 'favorites' || favoriteIds.size > 0 ? 'currentColor' : 'none'}
                />
                <span>{t.favorites}</span>
                {favoriteIds.size > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none font-black ${
                      activeCategory === 'favorites'
                        ? 'bg-white/25 text-white'
                        : 'bg-[#ffe8ef] text-[#d61c5c]'
                    }`}
                  >
                    {favoriteIds.size}
                  </span>
                )}
              </button>
            </nav>

            {isDefaultBento && recentGames.length > 0 && (
              <section
                aria-label={t.recentlyPlayed}
                className="hidden md:block mb-4 bg-white/95 rounded-2xl px-3.5 py-3 shadow-md"
              >
                <div className="flex items-center gap-1.5 mb-2 text-xs font-extrabold uppercase tracking-wide text-[#0d223b]">
                  <Clock className="w-3.5 h-3.5 text-[#0dbbd8]" />
                  <span>{t.recentlyPlayed}</span>
                </div>
                <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
                  {recentGames.map((g) => (
                    <a
                      key={`recent-${g.id}`}
                      href={getGameHref(g.slug)}
                      onClick={(e) => {
                        if (isPlainLeftClick(e)) {
                          e.preventDefault();
                          openGame(g, e);
                        }
                      }}
                      title={g.title}
                      className="game-tile w-16 h-16 sm:w-20 sm:h-20 shrink-0"
                    >
                      {renderGameTileArtwork(g, true)}
                      <div className="tile-overlay">
                        <div className="tile-title">{g.title}</div>
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            )}
            {(activeCategory !== 'all' || searchQuery.trim()) && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 bg-white/95 rounded-2xl px-4 py-2.5 shadow-md">
                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#0d223b]">
                  <a
                    href={langUrlPrefix ? `${langUrlPrefix}/` : '/'}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        goHome(true);
                      }
                    }}
                    className="text-[#0b8da3] hover:underline no-underline"
                  >
                    Jupki
                  </a>
                  <ChevronRight className="w-3.5 h-3.5 text-[#7ca0c2]" />
                  <span>
                    {searchQuery.trim()
                      ? `"${searchQuery.trim()}"`
                      : t[activeCategory] || activeCategory}
                  </span>
                  <span className="text-xs font-bold text-[#5a7fa6]">({filteredGames.length})</span>
                </nav>
                <a
                  href={langUrlPrefix ? `${langUrlPrefix}/` : '/'}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      goHome(true);
                    }
                  }}
                  className="btn-jupki bg-[#eff8fb] text-[#0b8da3] px-3 py-1 text-xs no-underline"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{t.showAll}</span>
                </a>
              </div>
            )}

            <section aria-label="Featured Games">
              <div
                className={
                  isDefaultBento || (activeCategory === 'all' && !searchQuery.trim())
                    ? 'poki-grid'
                    : 'poki-filtered-grid'
                }
              >
                {filteredGames.map((g, idx) => {
                  const isFav = favoriteIds.has(g.id);
                  const isBentoMode = activeCategory === 'all' && !searchQuery.trim();
                  const sizeClass = isBentoMode
                    ? isMobileGrid
                      ? getMobileBentoSize(idx, filteredGames.length)
                      : filteredGames.length <= 15 || DESKTOP_BENTO_2X2_INDICES.has(idx)
                        ? 'tile-2x2'
                        : 'tile-1x1'
                    : 'aspect-square';
                  const showRecentReplayBadge =
                    isMobileGrid && idx === 0 && recentSlugs.includes(g.slug);

                  return (
                    <a
                      key={g.id}
                      href={getGameHref(g.slug)}
                      onClick={(e) => {
                        if (isPlainLeftClick(e)) {
                          e.preventDefault();
                          openGame(g, e);
                        }
                      }}
                      aria-label={`Play ${g.title}`}
                      className={`game-tile text-left ${sizeClass}`}
                    >
                      {renderGameTileArtwork(g, idx < 6, idx < 4)}

                      {showRecentReplayBadge && (
                        <span className="absolute top-2 left-2 z-10 w-7 h-7 rounded-full bg-white shadow-md flex items-center justify-center text-[#1488f5] pointer-events-none">
                          <RotateCcw className="w-4 h-4 stroke-[2.5]" />
                        </span>
                      )}

                      {g.badge && (
                        <span
                          className="inline-block absolute bottom-2 right-2 z-10 px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wider text-white shadow-md uppercase pointer-events-none"
                          style={{ background: g.badgeColor }}
                        >
                          {g.badge}
                        </span>
                      )}

                      {isFav && (
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            void handleToggleFavorite(g.id);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.stopPropagation();
                              void handleToggleFavorite(g.id);
                            }
                          }}
                          title={t.favorited}
                          aria-label={t.favorited}
                          className="absolute top-2 right-2 z-20 bg-white/95 hover:scale-110 transition w-7 h-7 rounded-full shadow-md flex items-center justify-center text-[#e11d48] cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5" fill="currentColor" />
                        </span>
                      )}

                      <div className="tile-overlay">
                        <div className="tile-title">{g.title}</div>
                      </div>
                    </a>
                  );
                })}
              </div>

              {filteredGames.length === 0 && !loadingMore && (
                <div className="mt-8 bg-white rounded-3xl p-8 text-center shadow-xl max-w-md mx-auto">
                  {allGames.length === 0 ? (
                    <>
                      <div className="w-12 h-12 rounded-2xl bg-[#e6f9fc] text-[#0dbbd8] mx-auto mb-3 flex items-center justify-center">
                        <Gamepad2 className="w-6 h-6" />
                      </div>
                      <h2 className="font-display text-xl font-bold text-[#0d223b] mb-1.5">
                        {lang === 'tr' ? 'Yeni Oyunlar Çok Yakında!' : 'New Games Coming Soon!'}
                      </h2>
                      <p className="text-xs font-semibold text-[#5a7fa6] leading-relaxed">
                        {lang === 'tr'
                          ? 'Jupki oyun kütüphanesi yenileniyor. Reklamsız ve özel oyunlarımız çok yakında burada olacak.'
                          : 'Our game library is being refreshed. Fresh new games are arriving soon on Jupki.com.'}
                      </p>
                    </>
                  ) : (
                    <>
                      {activeCategory === 'favorites' && (
                        <div className="w-12 h-12 rounded-2xl bg-[#fff0f5] text-[#d61c5c] mx-auto mb-3 flex items-center justify-center">
                          <Heart className="w-6 h-6" />
                        </div>
                      )}
                      <h2 className="font-display text-xl font-bold text-[#0d223b] mb-1.5">
                        {activeCategory === 'favorites' ? t.favEmptyTitle || t.emptyTitle : t.emptyTitle}
                      </h2>
                      <p className="text-xs font-semibold text-[#5a7fa6] mb-5 leading-relaxed">
                        {activeCategory === 'favorites' ? t.favSignInHint : t.emptyDesc}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => goHome(true)}
                          className="btn-jupki bg-[#0dbbd8] text-white px-5 py-2 text-xs"
                        >
                          {t.showAll}
                        </button>
                        {activeCategory === 'favorites' && (
                          <button
                            type="button"
                            onClick={openRandomGame}
                            className="btn-jupki bg-[#ffe03b] text-[#0d223b] px-4 py-2 text-xs"
                          >
                            <Dices className="w-3.5 h-3.5" />
                            <span>{t.random}</span>
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* LOAD MORE REAL GAMEMONETIZE GAMES BUTTON (category views only; homepage is strictly 100 daily games) */}
              {hasMoreFeed && activeCategory !== 'all' && activeCategory !== 'favorites' && !searchQuery.trim() && (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={() => void handleLoadMoreGames()}
                    className="btn-jupki bg-white hover:bg-[#fffdf0] text-[#0d223b] px-6 py-3 text-sm shadow-xl border-2 border-white/80 disabled:opacity-70"
                  >
                    {loadingMore ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#0ca6c2]" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-[#f59e0b]" />
                    )}
                    <span>{loadingMore ? t.loadingMore : t.loadMore}</span>
                  </button>
                </div>
              )}
            </section>

            {/* NEWLY ADDED GAMES STRIP (Jupki Studio & Admin Additions) */}
            {isDefaultBento && newGames.length > 0 && (
              <section
                aria-label={t.new}
                className="mt-7 bg-white/95 rounded-3xl p-4 sm:p-5 shadow-lg"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#10b981] to-[#0dbbd8] text-white flex items-center justify-center shadow-sm shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-sm sm:text-base font-bold text-[#0d223b] leading-tight truncate">
                        {t.new}
                      </h2>
                      <p className="text-[11px] font-semibold text-[#5a7fa6] truncate">
                        {t.newSubtitle}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectCategory('new')}
                    className="btn-jupki bg-[#ecfdf5] hover:bg-[#d1fae5] text-[#059669] px-3 py-1.5 text-xs shrink-0 cursor-pointer"
                  >
                    <span>{t.seeAll}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
                  {newGames.slice(0, 12).map((g) => (
                    <a
                      key={`new-${g.id}`}
                      href={getGameHref(g.slug)}
                      onClick={(e) => {
                        if (isPlainLeftClick(e)) {
                          e.preventDefault();
                          openGame(g, e);
                        }
                      }}
                      aria-label={`Play ${g.title}`}
                      className="game-tile w-24 h-24 sm:w-28 sm:h-28 shrink-0 text-left"
                    >
                      {renderGameTileArtwork(g)}
                      <span
                        className="absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-full text-[9px] font-black leading-none text-white shadow-sm uppercase pointer-events-none"
                        style={{ background: g.badgeColor || '#10b981' }}
                      >
                        {g.badge || 'YENİ'}
                      </span>
                      <div className="tile-overlay">
                        <div className="tile-title">{g.title}</div>
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* LIVE TOP RATED & TRENDING GAMES STRIP (ranked by real player votes) */}
            {isDefaultBento && trendingGames.length > 0 && (
              <section
                aria-label={t.trendingTitle}
                className="mt-7 bg-white/95 rounded-3xl p-4 sm:p-5 shadow-lg"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#ff7b00] to-[#ff3b5c] text-white flex items-center justify-center shadow-sm shrink-0">
                      <Flame className="w-4 h-4 fill-current" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-sm sm:text-base font-bold text-[#0d223b] leading-tight truncate">
                        {t.trendingTitle}
                      </h2>
                      <p className="text-[11px] font-semibold text-[#5a7fa6] truncate">
                        {t.trendingSubtitle}
                      </p>
                    </div>
                  </div>
                  <a
                    href={getCategoryHref('popular')}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        selectCategory('popular');
                      }
                    }}
                    className="btn-jupki bg-[#eff8fb] hover:bg-[#ddf3f9] text-[#0b8da3] px-3 py-1.5 text-xs no-underline shrink-0"
                  >
                    <span>{t.seeAll}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
                  {trendingGames.map((g, idx) => {
                    const st = voteStats[g.id];
                    const total = (st?.likes || 0) + (st?.dislikes || 0);
                    const pct = total > 0 ? Math.round(((st?.likes || 0) / total) * 100) : null;
                    const rankBg =
                      idx === 0
                        ? 'bg-[#f59e0b] text-white'
                        : idx === 1
                          ? 'bg-[#64748b] text-white'
                          : idx === 2
                            ? 'bg-[#c2410c] text-white'
                            : 'bg-[#0d223b]/85 text-white';

                    return (
                      <a
                        key={`trend-${g.id}`}
                        href={getGameHref(g.slug)}
                        onClick={(e) => {
                          if (isPlainLeftClick(e)) {
                            e.preventDefault();
                            openGame(g, e);
                          }
                        }}
                        aria-label={`Play ${g.title}`}
                        className="game-tile w-24 h-24 sm:w-28 sm:h-28 shrink-0 text-left"
                      >
                        {renderGameTileArtwork(g)}
                        <span
                          className={`absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-full text-[10px] font-black leading-none shadow-sm pointer-events-none ${rankBg}`}
                        >
                          #{idx + 1}
                        </span>
                        {pct !== null && (
                          <span className="absolute top-1.5 right-1.5 z-10 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#10b981] text-white text-[9px] font-black leading-none shadow-sm pointer-events-none">
                            <ThumbsUp className="w-2.5 h-2.5" />
                            <span>%{pct}</span>
                          </span>
                        )}
                        <div className="tile-overlay">
                          <div className="tile-title">{g.title}</div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </section>
            )}

            {/* SIGNATURE POKI CATEGORY CARDS STRIP (CRAWLABLE LINKS) */}
            <section aria-label="Game Categories" className="mt-7">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {pokiCategories.map((cat) =>
                  cat.id === 'favorites' || cat.id === 'new' ? (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => selectCategory(cat.id)}
                      className={`poki-cat-card ${activeCategory === cat.id ? 'active' : ''}`}
                    >
                      <img
                        src={cat.thumb}
                        alt=""
                        width={48}
                        height={48}
                        loading="lazy"
                        onError={(e) => {
                          if (!e.currentTarget.src.endsWith('/icon-512.png')) {
                            e.currentTarget.src = '/icon-512.png';
                          }
                        }}
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover shrink-0 shadow-sm"
                      />
                      <span className="font-display font-bold text-[12px] sm:text-[15px] leading-tight uppercase tracking-wide text-[#0d223b] line-clamp-2 break-words min-w-0">
                        {cat.label}
                        {cat.id === 'favorites' && favoriteIds.size > 0
                          ? ` (${favoriteIds.size})`
                          : cat.id === 'new' && unseenNewCount > 0
                            ? ` (${unseenNewCount})`
                            : ''}
                      </span>
                    </button>
                  ) : (
                    <a
                      key={cat.id}
                      href={getCategoryHref(cat.id)}
                      onClick={(e) => {
                        if (isPlainLeftClick(e)) {
                          e.preventDefault();
                          selectCategory(cat.id);
                        }
                      }}
                      className={`poki-cat-card ${activeCategory === cat.id ? 'active' : ''}`}
                    >
                      <img
                        src={cat.thumb}
                        alt=""
                        width={48}
                        height={48}
                        loading="lazy"
                        onError={(e) => {
                          if (!e.currentTarget.src.endsWith('/icon-512.png')) {
                            e.currentTarget.src = '/icon-512.png';
                          }
                        }}
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover shrink-0 shadow-sm"
                      />
                      <span className="font-display font-bold text-[12px] sm:text-[15px] leading-tight uppercase tracking-wide text-[#0d223b] line-clamp-2 break-words min-w-0">
                        {cat.label}
                      </span>
                    </a>
                  )
                )}
              </div>
            </section>

            {/* POKI-STYLE MULTILINGUAL SEO CONTENT & FAQ CARD FOR GOOGLE INDEXING */}
            <section
              aria-label="About Jupki Games"
              className="mt-7 bg-white/95 rounded-3xl p-5 sm:p-7 shadow-lg space-y-5"
            >
              <div>
                <h1 className="font-display text-lg sm:text-xl font-bold text-[#0d223b] mb-2">
                  {activeCatSeo ? getCategorySeoCopy(activeCatSeo, lang).heading : t.seoTitle}
                </h1>
                <p className="text-xs sm:text-sm font-semibold text-[#3f6285] leading-relaxed mb-2">
                  {activeCatSeo ? getCategorySeoCopy(activeCatSeo, lang).intro : t.seoBody1}
                </p>
                {!activeCatSeo && (
                  <p className="text-xs sm:text-sm font-semibold text-[#5a7fa6] leading-relaxed">
                    {t.seoBody2}
                  </p>
                )}
              </div>

              {/* Crawlable Category Quick Links */}
              <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#e8f3f8]">
                {(Object.keys(CATEGORY_SEO) as SeoCategoryId[]).map((cid) => (
                  <a
                    key={cid}
                    href={getCategoryHref(cid)}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        selectCategory(cid);
                      }
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-extrabold no-underline transition ${
                      activeCategory === cid
                        ? 'bg-[#0dbbd8] text-white'
                        : 'bg-[#eff8fb] text-[#0b8da3] hover:bg-[#ddf3f9]'
                    }`}
                  >
                    {t[cid] || cid}
                  </a>
                ))}
              </div>

              {/* Collapsible FAQ Accordion (matches FAQPage JSON-LD) */}
              <div className="pt-3 border-t border-[#e8f3f8]">
                <h2 className="font-display text-sm sm:text-base font-bold text-[#0d223b] mb-2.5">
                  {(FAQS_BY_LANG[lang] || FAQS_BY_LANG.en).title}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(FAQS_BY_LANG[lang] || FAQS_BY_LANG.en).items.map((item) => (
                    <details
                      key={item.q}
                      className="bg-[#f5fafc] border border-[#e3f1f7] rounded-2xl px-4 py-2.5 group"
                    >
                      <summary className="text-xs sm:text-sm font-extrabold text-[#0d223b] cursor-pointer list-none flex items-center justify-between gap-2">
                        <span>{item.q}</span>
                        <ChevronRight className="w-4 h-4 text-[#0ca6c2] shrink-0 transition-transform group-open:rotate-90" />
                      </summary>
                      <p className="mt-2 text-xs font-semibold text-[#4c6f91] leading-relaxed">
                        {item.a}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          </main>
        ) : (
          /* ==================== POKI REAL GAME PLAY PAGE ==================== */
          <section aria-label="Game Stage">
            {/* Visual Breadcrumb matching BreadcrumbList JSON-LD (desktop/tablet) */}
            {!isPhoneImmersiveGame && (
              <nav
                aria-label="Breadcrumb"
                className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-white/95 drop-shadow-sm px-1"
              >
                <a
                  href={langUrlPrefix ? `${langUrlPrefix}/` : '/'}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      goHome(true);
                    }
                  }}
                  className="hover:underline text-white no-underline"
                >
                  Jupki
                </a>
                <ChevronRight className="w-3.5 h-3.5 text-white/75" />
                {(() => {
                  const primaryCat =
                    (activeGame.categories.find((c) => c !== 'popular') as SeoCategoryId) || 'popular';
                  return (
                    <a
                      href={getCategoryHref(primaryCat)}
                      onClick={(e) => {
                        if (isPlainLeftClick(e)) {
                          e.preventDefault();
                          selectCategory(primaryCat);
                        }
                      }}
                      className="hover:underline text-white no-underline"
                    >
                      {t[primaryCat] || primaryCat}
                    </a>
                  );
                })()}
                <ChevronRight className="w-3.5 h-3.5 text-white/75" />
                <span className="text-[#fff3a1] truncate max-w-[240px] sm:max-w-md">
                  {activeGame.title}
                </span>
              </nav>
            )}

            <div className={isPhoneImmersiveGame ? '' : 'grid grid-cols-1 xl:grid-cols-[118px_1fr_118px] gap-4 items-start'}>
              {/* Left Thumbnail Rail */}
              {!isPhoneImmersiveGame && (
                <div className="hidden xl:grid grid-cols-1 gap-3.5">
                  {leftRailGames.map((g) => (
                    <a
                      key={g.id}
                      href={getGameHref(g.slug)}
                      onClick={(e) => {
                        if (isPlainLeftClick(e)) {
                          e.preventDefault();
                          openGame(g, e);
                        }
                      }}
                      className="game-tile aspect-square text-left"
                      aria-label={`Play ${g.title}`}
                    >
                      {renderGameTileArtwork(g, true)}
                      <div className="tile-overlay">
                        <div className="tile-title">{g.title}</div>
                      </div>
                    </a>
                  ))}
                </div>
              )}

              {/* Center Real Game Stage */}
              <div className="min-w-0 space-y-4">
                <div
                  ref={stageShellRef}
                  className={`stage-shell ${
                    isFullscreen || isPhoneImmersiveGame ? 'stage-fullscreen' : ''
                  }`}
                  style={
                    isPhoneImmersiveGame && stageViewportSize.w > 0 && stageViewportSize.h > 0
                      ? { width: stageViewportSize.w, height: stageViewportSize.h }
                      : undefined
                  }
                >
                  <div
                    className={`stage-canvas-wrap ${
                      activeGame.orientation === 'portrait' ? 'stage-portrait' : ''
                    }`}
                  >
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <img
                        src={activeGame.bannerUrl || activeGame.coverUrl}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="absolute inset-0 w-full h-full object-cover opacity-30 blur-md scale-110"
                      />
                      {!botCheck.isBot && !thirdPartyFramed && !ivtLocked && humanVerified && (
                        <Loader2 className="relative z-10 w-9 h-9 text-white animate-spin drop-shadow" />
                      )}
                    </div>

                    {thirdPartyFramed ? (
                      <div className="relative z-20 flex flex-col items-center justify-center text-center p-6 max-w-sm">
                        <div className="w-14 h-14 rounded-2xl bg-white/15 text-[#ffe03b] flex items-center justify-center mb-3">
                          <ShieldCheck className="w-8 h-8" />
                        </div>
                        <p className="text-white font-display font-bold text-base mb-3">
                          {activeGame.title}
                        </p>
                        <a
                          href={`https://jupki.com${getGameHref(activeGame.slug)}`}
                          target="_top"
                          rel="noopener noreferrer"
                          className="btn-jupki bg-[#1488f5] text-white px-5 py-2.5 text-xs no-underline shadow-lg"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          <span>Jupki.com</span>
                        </a>
                      </div>
                    ) : botCheck.isBot || ivtLocked ? (
                      <div className="relative z-20 flex flex-col items-center justify-center text-center p-6 max-w-sm bg-[#081424]/85 backdrop-blur-md rounded-3xl border border-white/15 shadow-2xl">
                        <div className="w-12 h-12 rounded-2xl bg-[#10b981]/20 text-[#34d399] flex items-center justify-center mb-3">
                          <ShieldCheck className="w-6 h-6" />
                        </div>
                        <div className="font-display text-base font-bold text-white mb-1.5">
                          {lang === 'tr' ? 'Bot & Güvenlik Koruması Aktif' : 'Security Shield Active'}
                        </div>
                        <p className="text-xs font-semibold text-white/80 leading-relaxed m-0">
                          {lang === 'tr'
                            ? 'Otomatik veya çok hızlı tıklama algılandı. Reklam ve oyun güvenliği için erişim geçici olarak duraklatıldı.'
                            : 'Automated or unusually rapid click activity was detected. Game loading is temporarily paused for safety.'}
                        </p>
                        {!botCheck.isBot && ivtLocked && (
                          <button
                            type="button"
                            onClick={(e) => {
                              if (!isTrustedInteraction(e)) return;
                              clearIvtCooldown();
                              setIvtLocked(false);
                              setHumanVerified(true);
                            }}
                            className="btn-jupki bg-[#1488f5] hover:bg-[#0d77dc] text-white px-5 py-2.5 text-xs mt-4 shadow-lg"
                          >
                            <Play className="w-4 h-4 fill-current" />
                            <span>{lang === 'tr' ? 'Oyuna Devam Et' : 'Continue Playing'}</span>
                          </button>
                        )}
                      </div>
                    ) : !humanVerified ? (
                      <div className="relative z-20 flex flex-col items-center justify-center text-center p-6">
                        <div className="w-24 h-24 rounded-3xl overflow-hidden shadow-2xl ring-4 ring-white/25 mb-4 bg-[#0c233c]">
                          {renderGameTileArtwork(activeGame, true, true)}
                        </div>
                        <div className="font-display text-lg sm:text-xl font-bold text-white drop-shadow mb-4">
                          {activeGame.title}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            if (!isTrustedInteraction(e)) return;
                            SFX.play('click');
                            setHumanVerified(true);
                            setPlayStreak((prev) => recordDailyPlayStreak(prev));
                          }}
                          className="btn-jupki bg-[#1488f5] hover:bg-[#0d77dc] text-white px-7 py-3 text-sm shadow-2xl"
                        >
                          <Play className="w-5 h-5 fill-current" />
                          <span>{t.playNow}</span>
                        </button>
                      </div>
                    ) : (
                      <iframe
                        ref={gameIframeRef}
                        key={`${activeGame.id}-${iframeNonce}`}
                        src={activeGame.embedUrl}
                        title={activeGame.title}
                        className="relative z-20 w-full h-full border-0 bg-transparent"
                        allow="fullscreen; autoplay; gamepad; accelerometer; gyroscope; clipboard-write; web-share"
                        allowFullScreen
                      />
                    )}

                    {/* ICONIC POKI FLOATING LEFT-EDGE HOME BUTTON (< [Jupki Logo] -> direct home) */}
                    {isPhoneImmersiveGame && (
                      <button
                        type="button"
                        onClick={() => goHome(false)}
                        className="fixed left-0 z-[60] flex items-center bg-white rounded-r-[18px] shadow-[0_6px_22px_rgba(4,30,54,0.3)] pl-1.5 pr-2 py-1.5 gap-1 active:scale-95 transition cursor-pointer"
                        style={{ top: 'max(12px, env(safe-area-inset-top))' }}
                        title={t.backToAll}
                        aria-label={t.backToAll}
                      >
                        <ChevronLeft className="w-5 h-5 text-[#1488f5] stroke-[2.8] shrink-0" />
                        <span className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center ring-2 ring-[#0d223b]/10 bg-[#0dbbd8] shrink-0">
                          <img
                            src="/favicon.png"
                            alt="Jupki"
                            className="w-full h-full object-cover"
                          />
                        </span>
                      </button>
                    )}

                    {/* DESKTOP / TABLET FLOATING FULLSCREEN CONTROLS */}
                    {isFullscreen && !isPhoneImmersiveGame && (
                      <div
                        className="fixed z-40 flex items-center gap-1.5 bg-[#081424]/75 backdrop-blur-md border border-white/15 rounded-full p-1 shadow-xl"
                        style={{
                          top: 'max(10px, env(safe-area-inset-top))',
                          right: 'max(10px, env(safe-area-inset-right))',
                        }}
                      >
                        <button
                          type="button"
                          onClick={(e) => handleReloadGame(e)}
                          className="poki-icon-btn w-8 h-8 bg-white/10 hover:bg-white/20 text-white"
                          title={t.restart}
                          aria-label={t.restart}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleFullscreen()}
                          className="poki-icon-btn h-8 px-2.5 bg-[#0dbbd8] hover:bg-[#0aa7c2] text-white text-xs font-extrabold gap-1"
                          title={t.exitFullscreen}
                          aria-label={t.exitFullscreen}
                        >
                          <Minimize2 className="w-3.5 h-3.5" />
                          <span>{t.exitFullscreen}</span>
                        </button>
                      </div>
                    )}

                  </div>

                  {/* Signature Poki Crisp White Bottom Bar (desktop/tablet non-fullscreen) */}
                  {!isFullscreen && !isPhoneImmersiveGame && (
                    <div className="bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 shadow-sm">
                          {renderGameTileArtwork(activeGame, true, true)}
                        </div>
                        <div className="min-w-0">
                          <h1 className="font-display text-lg sm:text-xl font-bold text-[#0d223b] leading-tight truncate">
                            {activeGame.title}
                          </h1>
                          <div className="flex items-center gap-2 text-xs font-bold text-[#5a7fa6]">
                            <span>{t.studioTag}</span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#eff7fa] text-[#0b8da3] text-[10px] font-extrabold">
                              <Smartphone
                                className={`w-3 h-3 ${
                                  activeGame.orientation !== 'portrait' ? 'rotate-90' : ''
                                }`}
                              />
                              <span>
                                {activeGame.orientation === 'portrait'
                                  ? t.portraitLabel
                                  : t.landscapeLabel}
                              </span>
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                        {/* Like / Dislike Rating Pill */}
                        {(() => {
                          const st = voteStats[activeGame.id] || { likes: 0, dislikes: 0 };
                          const totalVotes = st.likes + st.dislikes;
                          const pct = totalVotes > 0 ? Math.round((st.likes / totalVotes) * 100) : null;
                          const myV = myVotes[activeGame.id];
                          return (
                            <div className="inline-flex items-center bg-[#eff7fa] rounded-full p-0.5 gap-0.5">
                              <button
                                type="button"
                                onClick={(e) => void handleVoteGame(activeGame.id, 1, e)}
                                className={`poki-icon-btn h-8 px-2.5 text-xs font-extrabold gap-1 ${
                                  myV === 1
                                    ? 'bg-[#10b981] text-white'
                                    : 'text-[#3c6082] hover:bg-white'
                                }`}
                                title={t.like}
                                aria-label={t.like}
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                                {pct !== null && (
                                  <span className="text-[11px]">%{pct}</span>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={(e) => void handleVoteGame(activeGame.id, -1, e)}
                                className={`poki-icon-btn w-8 h-8 ${
                                  myV === -1
                                    ? 'bg-[#f43f5e] text-white'
                                    : 'text-[#5a7fa6] hover:bg-white'
                                }`}
                                title={t.dislike}
                                aria-label={t.dislike}
                              >
                                <ThumbsDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })()}

                        <button
                          type="button"
                          onClick={() => void handleToggleFavorite(activeGame.id)}
                          className={`poki-icon-btn px-3 h-9 text-xs font-extrabold gap-1.5 ${
                            favoriteIds.has(activeGame.id)
                              ? 'bg-[#ffe8ef] text-[#d61c5c]'
                              : 'bg-[#eff7fa] text-[#3c6082] hover:bg-[#e0f2f7]'
                          }`}
                        >
                          <Heart
                            className="w-4 h-4"
                            fill={favoriteIds.has(activeGame.id) ? 'currentColor' : 'none'}
                          />
                          <span className="hidden sm:inline">
                            {favoriteIds.has(activeGame.id) ? t.favorited : t.favorite}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleShareGame(activeGame)}
                          className={`poki-icon-btn px-3 h-9 text-xs font-extrabold gap-1.5 ${
                            shareCopied
                              ? 'bg-[#e6f5ee] text-[#059669]'
                              : 'bg-[#eff7fa] text-[#3c6082] hover:bg-[#e0f2f7]'
                          }`}
                          title={shareCopied ? t.copied : t.share}
                          aria-label={t.share}
                        >
                          {shareCopied ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Share2 className="w-4 h-4" />
                          )}
                          <span className="hidden sm:inline">
                            {shareCopied ? t.copied : t.share}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => void handleReportGame(activeGame, e)}
                          disabled={reportedIds.has(activeGame.id)}
                          className={`poki-icon-btn h-9 px-2.5 text-xs font-extrabold gap-1 ${
                            reportedIds.has(activeGame.id)
                              ? 'bg-[#fef3c7] text-[#b45309]'
                              : 'bg-[#eff7fa] text-[#5a7fa6] hover:bg-[#fee2e2] hover:text-[#dc2626]'
                          }`}
                          title={reportedIds.has(activeGame.id) ? t.reportedThanks : t.reportGame}
                          aria-label={t.reportGame}
                        >
                          <Flag className="w-3.5 h-3.5" />
                          {reportedIds.has(activeGame.id) && (
                            <span className="hidden md:inline text-[11px]">{t.reportedThanks}</span>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleReloadGame(e)}
                          className="poki-icon-btn w-9 h-9 bg-[#0dbbd8] hover:bg-[#0aa7c2] text-white"
                          title={t.restart}
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => void toggleFullscreen()}
                          className="poki-icon-btn px-3.5 h-9 bg-[#0d223b] hover:bg-[#173c66] text-white text-xs font-extrabold gap-1.5 shadow-sm"
                          aria-label={t.fullscreen}
                          title={t.fullscreen}
                        >
                          <Maximize2 className="w-4 h-4" />
                          <span>{t.fullscreen}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Poki-style Below-Game Google AdSense Slot (Zero in-game interruption, Zero CLS, IVT-protected) */}
                {!isPhoneImmersiveGame && (
                  <AdSenseBanner
                    slot={ADSENSE_SLOTS.belowGame}
                    label={lang === 'tr' ? 'Reklam' : 'Advertisement'}
                    allowed={!botCheck.isBot && !thirdPartyFramed && !ivtLocked && humanVerified}
                  />
                )}

                {/* Game Info, Controls & SEO FAQ Card (desktop/tablet) */}
                {!isPhoneImmersiveGame && (displayDescription || displayInstructions) && (
                  <article className="bg-white rounded-2xl p-5 shadow-lg space-y-4">
                    {displayDescription && (
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <h2 className="bg-[#e3f8fb] text-[#0b8da3] px-3 py-0.5 rounded-full text-[11px] font-extrabold tracking-wider uppercase">
                            {t.aboutGame} — {activeGame.title}
                          </h2>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {activeGame.categories.map((c) => (
                              <a
                                key={c}
                                href={getCategoryHref(c)}
                                onClick={(e) => {
                                  if (isPlainLeftClick(e)) {
                                    e.preventDefault();
                                    selectCategory(c);
                                  }
                                }}
                                className="text-xs font-extrabold text-[#0b8da3] hover:underline no-underline"
                              >
                                {t[c] || c}
                              </a>
                            ))}
                          </div>
                        </div>
                        <p className="text-sm font-semibold text-[#2b4d70] leading-relaxed">
                          {displayDescription}
                        </p>
                      </div>
                    )}

                    {displayInstructions && (
                      <div className="pt-3 border-t border-[#e8f2f8]">
                        <h3 className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#0b8da3] uppercase mb-1.5">
                          <Gamepad2 className="w-3.5 h-3.5" />
                          <span>{t.howToPlay}</span>
                        </h3>
                        <p className="text-xs sm:text-sm font-semibold text-[#47688a] leading-relaxed">
                          {displayInstructions}
                        </p>
                      </div>
                    )}

                    <div className="pt-3 border-t border-[#e8f2f8] grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <details className="rounded-xl bg-[#f5fbfd] border border-[#e2f2f8] px-3.5 py-2.5">
                        <summary className="font-extrabold text-[#0d223b] cursor-pointer">
                          {lang === 'tr'
                            ? `${activeGame.title} ücretsiz ve indirmeden oynanır mı?`
                            : lang === 'de'
                              ? `Ist ${activeGame.title} kostenlos ohne Download?`
                              : lang === 'es'
                                ? `¿Es gratis jugar ${activeGame.title} sin descargar?`
                                : lang === 'pt'
                                  ? `${activeGame.title} é grátis sem baixar?`
                                  : lang === 'fr'
                                    ? `${activeGame.title} est-il gratuit sans téléchargement ?`
                                    : `Is ${activeGame.title} free to play with no download?`}
                        </summary>
                        <p className="mt-1.5 font-semibold text-[#47688a] leading-relaxed">
                          {lang === 'tr'
                            ? `Evet! ${activeGame.title} oyununu Jupki.com üzerinde tamamen ücretsiz, kurulumsuz ve oyun içi kesici reklam olmadan hemen oynayabilirsin.`
                            : lang === 'de'
                              ? `Ja! Spiele ${activeGame.title} 100 % kostenlos direkt im Browser auf Jupki.com ohne Download.`
                              : lang === 'es'
                                ? `¡Sí! Juega ${activeGame.title} 100 % gratis directamente en tu navegador en Jupki.com sin descargas.`
                                : lang === 'pt'
                                  ? `Sim! Jogue ${activeGame.title} 100% grátis direto no navegador no Jupki.com sem baixar nada.`
                                  : lang === 'fr'
                                    ? `Oui ! Jouez gratuitement à ${activeGame.title} directement dans votre navigateur sur Jupki.com.`
                                    : `Yes! Play ${activeGame.title} 100% free directly in your browser on Jupki.com with zero downloads and no intrusive in-game popups.`}
                        </p>
                      </details>
                      <details className="rounded-xl bg-[#f5fbfd] border border-[#e2f2f8] px-3.5 py-2.5">
                        <summary className="font-extrabold text-[#0d223b] cursor-pointer">
                          {lang === 'tr'
                            ? `${activeGame.title} telefon ve tablette çalışır mı?`
                            : lang === 'de'
                              ? `Läuft ${activeGame.title} auf Handy und Tablet?`
                              : lang === 'es'
                                ? `¿Funciona ${activeGame.title} en móvil y tablet?`
                                : lang === 'pt'
                                  ? `${activeGame.title} funciona no celular?`
                                  : lang === 'fr'
                                    ? `${activeGame.title} fonctionne-t-il sur mobile ?`
                                    : `Can I play ${activeGame.title} on mobile & tablet?`}
                        </summary>
                        <p className="mt-1.5 font-semibold text-[#47688a] leading-relaxed">
                          {lang === 'tr'
                            ? `Evet, ${activeGame.title} iPhone, Android telefon, tablet ve bilgisayar tarayıcılarında tam ekran ve dokunmatik destekle akıcı çalışır.`
                            : lang === 'de'
                              ? `Ja, ${activeGame.title} läuft flüssig auf iPhone, Android, Tablet und PC im Vollbildmodus.`
                              : lang === 'es'
                                ? `Sí, ${activeGame.title} funciona con fluidez en iPhone, Android, tablets y PC con controles táctiles.`
                                : lang === 'pt'
                                  ? `Sim, ${activeGame.title} funciona perfeitamente em Android, iPhone, tablets e PC com controles por toque.`
                                  : lang === 'fr'
                                    ? `Oui, ${activeGame.title} fonctionne parfaitement sur iPhone, Android, tablette et ordinateur.`
                                    : `Yes, ${activeGame.title} runs smoothly on iPhone, Android, tablets, and desktop browsers with full touch and keyboard support.`}
                        </p>
                      </details>
                    </div>
                  </article>
                )}

                {/* Related Games Grid (desktop/tablet) */}
                {!isPhoneImmersiveGame && (
                  <div>
                    <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white drop-shadow mb-2.5 px-1">
                      {t.nextGames}
                    </h2>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                      {relatedGames.slice(0, 12).map((g) => (
                        <a
                          key={g.id}
                          href={getGameHref(g.slug)}
                          onClick={(e) => {
                            if (isPlainLeftClick(e)) {
                              e.preventDefault();
                              openGame(g, e);
                            }
                          }}
                          className="game-tile aspect-square text-left"
                        >
                          {renderGameTileArtwork(g)}
                          <div className="tile-overlay">
                            <div className="tile-title">{g.title}</div>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Thumbnail Rail */}
              {!isPhoneImmersiveGame && (
                <div className="hidden xl:grid grid-cols-1 gap-3.5">
                  {rightRailGames.map((g) => (
                    <a
                      key={g.id}
                      href={getGameHref(g.slug)}
                      onClick={(e) => {
                        if (isPlainLeftClick(e)) {
                          e.preventDefault();
                          openGame(g, e);
                        }
                      }}
                      className="game-tile aspect-square text-left"
                      aria-label={`Play ${g.title}`}
                    >
                      {renderGameTileArtwork(g, true)}
                      <div className="tile-overlay">
                        <div className="tile-title">{g.title}</div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      {/* SIGNATURE POKI WHITE CURVED FOOTER */}
      {!isPhoneImmersiveGame && (
        <footer className="relative bg-white mt-auto pt-7 pb-8 px-4 sm:px-8 shadow-[0_-10px_32px_rgba(6,44,72,0.14)] rounded-t-[32px]">
          <div className="max-w-[1320px] mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <JupkiLogo />
              <div className="hidden sm:block w-px h-7 bg-[#e3eff5]" />
              <p className="text-xs font-semibold text-[#4f7296] max-w-md">{t.footerTag}</p>
            </div>

            <nav className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs font-extrabold text-[#163a63]">
              {installPrompt && (
                <button
                  type="button"
                  onClick={() => void handleInstallPwa()}
                  className="btn-jupki bg-[#0dbbd8] hover:bg-[#0aa7c2] text-white px-3 py-1.5 text-xs shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.installApp}</span>
                </button>
              )}
              {(['about', 'privacy', 'terms', 'contact'] as LegalTab[]).map((tab) => (
                <a
                  key={tab}
                  href={`/${tab}/`}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      openLegal(tab);
                    }
                  }}
                  className="hover:text-[#0dbbd8] no-underline text-[#163a63] cursor-pointer transition"
                >
                  {t[tab]}
                </a>
              ))}
            </nav>
          </div>
        </footer>
      )}

      {/* MOBILE SEARCH OVERLAY */}
      {searchDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#082038]/65 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchDrawerOpen(false);
          }}
        >
          <div className="bg-white rounded-3xl w-full max-w-2xl p-4 sm:p-6 shadow-2xl mt-4">
            <div className="flex items-center gap-2.5 bg-[#eef8fb] rounded-2xl px-3.5 py-2.5 mb-4">
              <Search className="w-4 h-4 sm:w-5 sm:h-5 text-[#0ca6c2] shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full min-w-0 bg-transparent text-sm sm:text-base font-bold text-[#0d223b] placeholder-[#7397b8] outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-[#5c7fa3] hover:text-[#0d223b] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchDrawerOpen(false)}
                className="poki-icon-btn w-8 h-8 bg-white text-[#0d223b] shadow-sm shrink-0"
                aria-label="Close Search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 max-h-[60vh] overflow-y-auto p-1">
              {searchResults.map((g) => (
                <a
                  key={g.id}
                  href={getGameHref(g.slug)}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      openGame(g, e);
                    }
                  }}
                  className="game-tile aspect-square text-left"
                >
                  {renderGameTileArtwork(g)}
                  <div className="tile-overlay">
                    <div className="tile-title">{g.title}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {legalTab && <LegalModal tab={legalTab} lang={lang} onClose={closeLegal} />}
    </div>
  );
}
