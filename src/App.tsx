import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Dices,
  Globe,
  Heart,
  Home,
  LogIn,
  LogOut,
  Maximize2,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import { COPY, detectDefaultLang, LANGUAGES, type LangCode } from './i18n';
import {
  BUILTIN_GAMES,
  type CommunityGameDoc,
  type GameCategory,
  type GameScoreDoc,
  type PortalGame,
} from './games/catalog';
import { GAME_ENGINES, type GameInstance } from './games/engines';
import { SFX } from './games/sfx';
import { AddGameModal } from './components/AddGameModal';
import { LegalModal, type LegalTab } from './components/LegalModal';

type FilterCat = 'all' | 'popular' | GameCategory | 'community' | 'favorites';

function slugify(str: string): string {
  return (
    str
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'game'
  );
}

function getGameFromUrl(allGames: PortalGame[]): PortalGame | null {
  const m = window.location.pathname.match(/^\/game\/([a-z0-9-]+)\/?$/);
  if (!m) return null;
  return allGames.find((g) => g.slug === m[1]) || null;
}

const JupkiLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="inline-flex flex-col items-start select-none leading-none">
    <span
      className={`font-black tracking-tight text-[#0d2744] ${
        compact ? 'text-[19px]' : 'text-[26px]'
      }`}
      style={{ letterSpacing: '-0.04em' }}
    >
      Jupki
    </span>
    <svg
      viewBox="0 0 88 12"
      className={compact ? 'w-11 h-2 -mt-0.5' : 'w-16 h-2.5 -mt-0.5'}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 3 C 24 12, 64 12, 84 3"
        stroke="#0ec5d8"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
    </svg>
  </div>
);

export default function App() {
  const [lang, setLang] = useState<LangCode>(() => detectDefaultLang());
  const t = COPY[lang];

  const [user, setUser] = useState<User | null>(null);
  const [authBanner, setAuthBanner] = useState<{ msg: string; fallbackUrl?: string } | null>(null);

  const [communityGames, setCommunityGames] = useState<CommunityGameDoc[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [leaderboard, setLeaderboard] = useState<GameScoreDoc[]>([]);
  const [myBestScores, setMyBestScores] = useState<Record<string, number>>({});

  const [activeCategory, setActiveCategory] = useState<FilterCat>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchDrawerOpen, setSearchDrawerOpen] = useState(false);

  const [activeGameSlug, setActiveGameSlug] = useState<string | null>(() => {
    const m = window.location.pathname.match(/^\/game\/([a-z0-9-]+)\/?$/);
    return m ? m[1] : null;
  });

  const [liveScore, setLiveScore] = useState(0);
  const [scoreStatus, setScoreStatus] = useState<string | null>(null);
  const [muted, setMuted] = useState(SFX.isMuted());
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageShellRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameInstance | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const myBestRef = useRef<Record<string, number>>({});
  myBestRef.current = myBestScores;

  const allGames: PortalGame[] = useMemo(
    () => [...BUILTIN_GAMES, ...communityGames],
    [communityGames]
  );

  const activeGame: PortalGame | null = useMemo(() => {
    if (!activeGameSlug) return null;
    return allGames.find((g) => g.slug === activeGameSlug) || null;
  }, [activeGameSlug, allGames]);

  // 1. Auth state + private user favorites + personal best scores
  useEffect(() => {
    let unsubFavs: (() => void) | null = null;
    let unsubMyScores: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      unsubFavs?.();
      unsubFavs = null;
      unsubMyScores?.();
      unsubMyScores = null;

      if (!u) {
        setFavoriteIds(new Set());
        setMyBestScores({});
        return;
      }

      const favQ = query(collection(db, 'favorites'), where('ownerId', '==', u.uid));
      unsubFavs = onSnapshot(
        favQ,
        (snap) => {
          const next = new Set<string>();
          snap.forEach((d) => {
            const data = d.data();
            if (typeof data.gameId === 'string') next.add(data.gameId);
          });
          setFavoriteIds(next);
        },
        (err) => {
          try { handleFirestoreError(err, OperationType.LIST, 'favorites'); } catch { /* logged */ }
        }
      );

      const myScoreQ = query(collection(db, 'scores'), where('ownerId', '==', u.uid));
      unsubMyScores = onSnapshot(
        myScoreQ,
        (snap) => {
          const map: Record<string, number> = {};
          snap.forEach((d) => {
            const data = d.data();
            if (typeof data.gameId === 'string' && typeof data.score === 'number') {
              map[data.gameId] = Math.max(map[data.gameId] || 0, data.score);
            }
          });
          setMyBestScores(map);
        },
        (err) => {
          try { handleFirestoreError(err, OperationType.LIST, 'scores'); } catch { /* logged */ }
        }
      );
    });

    return () => {
      unsubAuth();
      unsubFavs?.();
      unsubMyScores?.();
    };
  }, []);

  // 2. Public community games catalog
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'games'),
      (snap) => {
        const list: CommunityGameDoc[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (typeof data.title === 'string' && typeof data.embedUrl === 'string') {
            list.push({
              id: d.id,
              title: data.title,
              slug: typeof data.slug === 'string' ? data.slug : d.id,
              embedUrl: data.embedUrl,
              category: (data.category as GameCategory) || 'arcade',
              description: typeof data.description === 'string' ? data.description : '',
              accentColor: typeof data.accentColor === 'string' ? data.accentColor : '#25a4f5',
              icon: typeof data.icon === 'string' ? data.icon : '🎮',
              ownerId: typeof data.ownerId === 'string' ? data.ownerId : '',
              authorName: typeof data.authorName === 'string' ? data.authorName : 'Creator',
              createdAt: typeof data.createdAt === 'number' ? data.createdAt : 0,
              kind: 'community',
            });
          }
        });
        list.sort((a, b) => b.createdAt - a.createdAt);
        setCommunityGames(list);
      },
      (err) => {
        try { handleFirestoreError(err, OperationType.LIST, 'games'); } catch { /* logged */ }
      }
    );
    return () => unsub();
  }, []);

  // 3. Global leaderboard for active game
  useEffect(() => {
    if (!activeGame) {
      setLeaderboard([]);
      return;
    }
    const q = query(collection(db, 'scores'), where('gameId', '==', activeGame.id));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows: GameScoreDoc[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (typeof data.score === 'number') {
            rows.push({
              id: d.id,
              gameId: String(data.gameId || activeGame.id),
              ownerId: String(data.ownerId || ''),
              playerName: String(data.playerName || 'Player'),
              score: data.score,
              updatedAt: Number(data.updatedAt || 0),
            });
          }
        });
        rows.sort((a, b) => b.score - a.score || a.updatedAt - b.updatedAt);
        setLeaderboard(rows.slice(0, 10));
      },
      (err) => {
        try { handleFirestoreError(err, OperationType.LIST, 'scores'); } catch { /* logged */ }
      }
    );
    return () => unsub();
  }, [activeGame?.id]);

  useEffect(() => {
    const onPop = () => {
      const found = getGameFromUrl(allGames);
      setActiveGameSlug(found ? found.slug : null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [allGames]);

  useEffect(() => {
    if (searchDrawerOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchDrawerOpen]);

  // Mount built-in HTML5 game engine
  useEffect(() => {
    engineRef.current?.unmount();
    engineRef.current = null;
    setLiveScore(0);
    setScoreStatus(null);

    if (!activeGame || activeGame.kind !== 'builtin' || !stageRef.current) return;
    const factory = GAME_ENGINES[activeGame.id];
    if (!factory) return;

    const inst = factory(stageRef.current, {
      onScore: (sc) => setLiveScore(sc),
      onGameOver: (finalSc) => {
        if (finalSc > 0 && auth.currentUser && finalSc > (myBestRef.current[activeGame.id] || 0)) {
          void saveHighScore(activeGame.id, finalSc, true);
        }
      },
      getBest: () => myBestRef.current[activeGame.id] || 0,
    });
    engineRef.current = inst;

    return () => {
      inst.unmount();
      if (engineRef.current === inst) engineRef.current = null;
    };
  }, [activeGame?.id, activeGame?.kind]);

  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) setIsFullscreen(false);
    };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  async function ensureSignedIn(): Promise<User | null> {
    if (auth.currentUser) return auth.currentUser;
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

  async function saveHighScore(gameId: string, scoreVal: number, silent = false) {
    if (scoreVal <= 0) return;
    const u = silent ? auth.currentUser : await ensureSignedIn();
    if (!u) return;

    const cleanScore = Math.min(1000000, Math.max(0, Math.floor(scoreVal)));
    const prev = myBestRef.current[gameId] || 0;
    if (cleanScore <= prev) {
      if (!silent) setScoreStatus(`${t.best}: ${prev}`);
      return;
    }

    const docId = `${gameId}_${u.uid}`;
    const playerName = (u.displayName || u.email?.split('@')[0] || 'Player').slice(0, 50);
    try {
      await setDoc(doc(db, 'scores', docId), {
        gameId,
        ownerId: u.uid,
        playerName,
        score: cleanScore,
        updatedAt: Date.now(),
      });
      setScoreStatus(t.scoreSaved);
      SFX.play('win');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `scores/${docId}`);
    }
  }

  async function handleToggleFavorite(gameId: string) {
    const u = await ensureSignedIn();
    if (!u) return;
    const docId = `${u.uid}_${gameId}`;
    const isFav = favoriteIds.has(gameId);
    try {
      if (isFav) {
        await deleteDoc(doc(db, 'favorites', docId));
      } else {
        await setDoc(doc(db, 'favorites', docId), {
          gameId,
          ownerId: u.uid,
          createdAt: Date.now(),
        });
      }
      SFX.play('pop');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `favorites/${docId}`);
    }
  }

  async function handlePublishGame(payload: {
    title: string;
    embedUrl: string;
    category: GameCategory;
    description: string;
    accentColor: string;
    icon: string;
  }) {
    const u = await ensureSignedIn();
    if (!u) throw new Error('Please sign in with Google first to publish a game.');

    const slug = `${slugify(payload.title)}-${Math.floor(100 + Math.random() * 899)}`;
    const authorName = (u.displayName || u.email?.split('@')[0] || 'Creator').slice(0, 60);
    try {
      await addDoc(collection(db, 'games'), {
        title: payload.title,
        slug,
        embedUrl: payload.embedUrl,
        category: payload.category,
        description: payload.description,
        accentColor: payload.accentColor,
        icon: payload.icon,
        ownerId: u.uid,
        authorName,
        createdAt: Date.now(),
      });
      SFX.play('win');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'games');
    }
  }

  async function handleDeleteCommunityGame(game: CommunityGameDoc) {
    if (!user || user.uid !== game.ownerId) return;
    try {
      await deleteDoc(doc(db, 'games', game.id));
      goHome();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `games/${game.id}`);
    }
  }

  function openGame(game: PortalGame) {
    SFX.play('click');
    setSearchDrawerOpen(false);
    setActiveGameSlug(game.slug);
    window.history.pushState({}, '', `/game/${game.slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goHome(resetCat = false) {
    SFX.play('click');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setIsFullscreen(false);
    setActiveGameSlug(null);
    if (resetCat) {
      setActiveCategory('all');
      setSearchQuery('');
    }
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openRandomGame() {
    const pool = allGames.filter((g) => g.slug !== activeGameSlug);
    if (!pool.length) return;
    openGame(pool[Math.floor(Math.random() * pool.length)]);
  }

  function toggleFullscreen() {
    SFX.play('click');
    const el = stageShellRef.current;
    if (!el) return;
    if (!document.fullscreenElement && el.requestFullscreen) {
      el.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => setIsFullscreen((v) => !v));
    } else if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      setIsFullscreen((v) => !v);
    }
  }

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allGames.filter((g) => {
      if (activeCategory === 'favorites' && !favoriteIds.has(g.id)) return false;
      if (activeCategory === 'community' && g.kind !== 'community') return false;
      if (
        activeCategory !== 'all' &&
        activeCategory !== 'favorites' &&
        activeCategory !== 'community'
      ) {
        if (g.kind === 'builtin') {
          if (!g.categories.includes(activeCategory)) return false;
        } else {
          if (g.category !== activeCategory) return false;
        }
      }
      if (q) {
        const cats = g.kind === 'builtin' ? g.categories.join(' ') : g.category;
        if (!g.title.toLowerCase().includes(q) && !cats.includes(q)) return false;
      }
      return true;
    });
  }, [allGames, activeCategory, searchQuery, favoriteIds]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allGames;
    return allGames.filter((g) => {
      const cats = g.kind === 'builtin' ? g.categories.join(' ') : g.category;
      return g.title.toLowerCase().includes(q) || cats.includes(q);
    });
  }, [allGames, searchQuery]);

  const pokiCategories: { id: FilterCat; label: string; icon: string; bg: string }[] = [
    { id: 'popular', label: t.popular, icon: '🔥', bg: 'linear-gradient(135deg,#ff5858,#ff944d)' },
    { id: 'arcade', label: t.arcade, icon: '🕹️', bg: 'linear-gradient(135deg,#24b8ff,#0e7bc7)' },
    { id: 'action', label: t.action, icon: '🚀', bg: 'linear-gradient(135deg,#ff3b5c,#c81d4e)' },
    { id: 'puzzle', label: t.puzzle, icon: '🧩', bg: 'linear-gradient(135deg,#ffbe3b,#ff7c2b)' },
    { id: 'reflex', label: t.reflex, icon: '⚡', bg: 'linear-gradient(135deg,#06d6a0,#0b9c7a)' },
    { id: 'classic', label: t.classic, icon: '🏆', bg: 'linear-gradient(135deg,#3a86ff,#1e54c4)' },
    { id: 'community', label: t.community, icon: '🌐', bg: 'linear-gradient(135deg,#00b4d8,#0077b6)' },
    { id: 'favorites', label: t.favorites, icon: '❤️', bg: 'linear-gradient(135deg,#ff4d8d,#d61c5c)' },
  ];

  const relatedGames = useMemo(
    () => allGames.filter((g) => g.slug !== activeGame?.slug),
    [allGames, activeGame?.slug]
  );
  const leftRailGames = relatedGames.slice(0, 4);
  const rightRailGames = relatedGames.slice(4, 8);

  function renderGameTileArtwork(g: PortalGame) {
    if (g.kind === 'builtin') {
      return <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: g.artSvg }} />;
    }
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center p-3 text-white tile-art"
        style={{ background: `linear-gradient(145deg, ${g.accentColor}, #102a49)` }}
      >
        <div className="text-4xl sm:text-5xl drop-shadow">{g.icon}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Main Playground Container */}
      <div className="flex-1 w-full max-w-[1380px] mx-auto px-3 sm:px-5 pt-3 sm:pt-4 pb-10">
        {/* Auth Fallback Banner */}
        {authBanner && (
          <div
            role="alert"
            className="mb-3 bg-white rounded-2xl px-4 py-2.5 shadow-lg flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#0f243d]"
          >
            <span>{authBanner.msg}</span>
            <div className="flex items-center gap-2">
              {authBanner.fallbackUrl && (
                <a
                  href={authBanner.fallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-jupki bg-[#0ec1d9] text-white px-3.5 py-1.5 text-xs"
                >
                  {t.openInBrowser}
                </a>
              )}
              <button
                type="button"
                onClick={() => setAuthBanner(null)}
                className="text-[#5a7fa6] hover:text-[#0f243d] p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ==================== HOME VIEW (PURE POKI BENTO WALL) ==================== */}
        {!activeGame ? (
          <main>
            {/* Subtle Floating Action Strip (Only shown when filtered OR compact top-right tools) */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                {activeCategory !== 'all' && (
                  <button
                    type="button"
                    onClick={() => {
                      SFX.play('click');
                      setActiveCategory('all');
                    }}
                    className="btn-jupki bg-white text-[#0d2744] px-3.5 py-1.5 text-xs shadow-md"
                  >
                    <Home className="w-3.5 h-3.5 text-[#0ec1d9]" />
                    <span>{t.all}</span>
                    <span className="bg-[#ffe03b] text-[#0d2744] px-2 py-0.5 rounded-full text-[11px] font-black ml-1 uppercase">
                      {pokiCategories.find((c) => c.id === activeCategory)?.label}
                    </span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="btn-jupki bg-[#ffe03b] text-[#0d2744] px-3 py-1.5 text-xs shadow-md"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.addGame}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMuted(SFX.toggle())}
                  className="poki-icon-btn w-8 h-8 bg-white/90 text-[#0d2744] shadow-md"
                  aria-label="Toggle Sound"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <div className="inline-flex items-center bg-white/90 rounded-full px-2 py-1 shadow-md">
                  <Globe className="w-3.5 h-3.5 text-[#0ec1d9] mr-1" />
                  <select
                    aria-label="Language"
                    value={lang}
                    onChange={(e) => setLang(e.target.value as LangCode)}
                    className="bg-transparent text-xs font-black text-[#0d2744] cursor-pointer outline-none"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.flag} {l.label}
                      </option>
                    ))}
                  </select>
                </div>

                {user ? (
                  <div className="flex items-center gap-1.5 bg-white/95 rounded-full pl-1.5 pr-1.5 py-1 shadow-md">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="" className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-[#ffe03b] text-[#0d2744] text-xs font-black flex items-center justify-center">
                        {(user.displayName || 'P')[0]}
                      </div>
                    )}
                    <span className="text-xs font-black text-[#0d2744] max-w-[80px] truncate hidden sm:inline">
                      {user.displayName || user.email?.split('@')[0]}
                    </span>
                    <button
                      type="button"
                      onClick={() => signOutUser()}
                      className="p-1 rounded-full hover:bg-[#eef8fa] text-[#4b6b8f] cursor-pointer"
                      title={t.signOut}
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => void ensureSignedIn()}
                    className="btn-jupki bg-white text-[#0d2744] px-3 py-1.5 text-xs shadow-md"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#0ec1d9]" />
                    <span className="hidden sm:inline">{t.signIn}</span>
                  </button>
                )}
              </div>
            </div>

            {/* POKI DENSE GAME WALL */}
            <section aria-label="Jupki Game Playground">
              <div className="poki-grid">
                {/* Iconic Poki Top-Left 2x1 Floating White Brand & Action Tile */}
                <div className="tile-nav poki-nav-tile flex items-center justify-between px-3.5 py-2.5 gap-2">
                  <button
                    type="button"
                    onClick={() => goHome(true)}
                    className="cursor-pointer bg-transparent border-0 p-0 text-left"
                    aria-label="Jupki Home"
                  >
                    <JupkiLogo />
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        SFX.play('click');
                        setSearchDrawerOpen(true);
                      }}
                      className="poki-icon-btn w-10 h-10 bg-[#edf9fb] hover:bg-[#d8f4f8] text-[#0d2744]"
                      aria-label="Search games"
                      title={t.searchPlaceholder}
                    >
                      <Search className="w-5 h-5 text-[#0ea8c2]" strokeWidth={2.6} />
                    </button>

                    <button
                      type="button"
                      onClick={openRandomGame}
                      className="poki-icon-btn w-10 h-10 bg-[#fff6cc] hover:bg-[#ffe87a] text-[#0d2744]"
                      aria-label={t.random}
                      title={t.random}
                    >
                      <Dices className="w-5 h-5 text-[#d97706]" strokeWidth={2.4} />
                    </button>
                  </div>
                </div>

                {/* Full-Bleed Borderless Poki Game Tiles */}
                {filteredGames.map((g) => {
                  const isFiltered = activeCategory !== 'all';
                  const baseSize = g.kind === 'builtin' ? g.size : 'tile-1x1';
                  const sizeClass = isFiltered
                    ? baseSize === 'tile-3x3' || baseSize === 'tile-2x2'
                      ? 'tile-2x2'
                      : 'tile-1x1'
                    : baseSize;
                  const best = myBestScores[g.id] || 0;
                  const isFav = favoriteIds.has(g.id);

                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => openGame(g)}
                      aria-label={`Play ${g.title}`}
                      className={`game-tile text-left ${sizeClass}`}
                    >
                      {renderGameTileArtwork(g)}

                      {g.kind === 'builtin' && g.badge && (
                        <span
                          className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider text-white shadow"
                          style={{ background: g.badgeColor }}
                        >
                          {g.badge}
                        </span>
                      )}
                      {g.kind === 'community' && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider text-[#0d2744] bg-[#ffe03b] shadow">
                          {t.communityBadge}
                        </span>
                      )}

                      {best > 0 ? (
                        <span className="absolute top-2 right-2 bg-white/95 text-[#0d2744] px-2 py-0.5 rounded-full text-[10px] font-black shadow">
                          🏆 {best}
                        </span>
                      ) : isFav ? (
                        <span className="absolute top-2 right-2 bg-white/95 w-6 h-6 rounded-full text-[11px] shadow flex items-center justify-center">
                          ❤️
                        </span>
                      ) : null}

                      <div className="tile-overlay">
                        <div className="tile-title">{g.title}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {filteredGames.length === 0 && (
                <div className="mt-6 bg-white rounded-3xl p-8 text-center shadow-xl max-w-md mx-auto">
                  <div className="text-4xl mb-2">🎮</div>
                  <h2 className="text-lg font-black text-[#0d2744] mb-1">{t.emptyTitle}</h2>
                  <p className="text-xs font-bold text-[#5a7fa6] mb-4">
                    {activeCategory === 'favorites' && !user ? t.favSignInHint : t.emptyDesc}
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    {activeCategory === 'favorites' && !user && (
                      <button
                        type="button"
                        onClick={() => void ensureSignedIn()}
                        className="btn-jupki bg-[#ffe03b] text-[#0d2744] px-4 py-2 text-xs"
                      >
                        {t.signIn}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCategory('all');
                        setSearchQuery('');
                      }}
                      className="btn-jupki bg-[#0ec1d9] text-white px-5 py-2 text-xs"
                    >
                      {t.showAll}
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* SIGNATURE POKI CATEGORY CARDS STRIP BELOW THE WALL */}
            <section aria-label="Game Categories" className="mt-7">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {pokiCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      SFX.play('click');
                      setActiveCategory(activeCategory === cat.id ? 'all' : cat.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`poki-cat-card ${activeCategory === cat.id ? 'active' : ''}`}
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 shadow-sm"
                      style={{ background: cat.bg }}
                    >
                      {cat.icon}
                    </div>
                    <span className="font-black text-xs sm:text-sm uppercase tracking-wide text-[#0d2744] truncate">
                      {cat.label}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </main>
        ) : (
          /* ==================== AUTHENTIC POKI GAME PLAY PAGE ==================== */
          <section aria-label="Game Stage">
            {/* Compact Poki Top Navigation Bar */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="poki-nav-tile inline-flex items-center gap-2 px-3 py-1.5">
                <button
                  type="button"
                  onClick={() => goHome(false)}
                  className="cursor-pointer bg-transparent border-0 p-0"
                  aria-label="Jupki Home"
                >
                  <JupkiLogo compact />
                </button>
                <div className="w-px h-6 bg-[#e2f1f6] mx-0.5" />
                <button
                  type="button"
                  onClick={() => goHome(false)}
                  className="poki-icon-btn w-8 h-8 bg-[#eef9fb] hover:bg-[#d8f4f8] text-[#0d2744]"
                  title={t.backToAll}
                >
                  <Home className="w-4 h-4 text-[#0ea8c2]" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    SFX.play('click');
                    setSearchDrawerOpen(true);
                  }}
                  className="poki-icon-btn w-8 h-8 bg-[#eef9fb] hover:bg-[#d8f4f8] text-[#0d2744]"
                  title={t.searchPlaceholder}
                >
                  <Search className="w-4 h-4 text-[#0ea8c2]" />
                </button>
              </div>

              <button
                type="button"
                onClick={openRandomGame}
                className="btn-jupki bg-[#ffe03b] text-[#0d2744] px-4 py-2 text-xs shadow-md"
              >
                <Dices className="w-4 h-4" />
                <span>{t.anotherGame}</span>
              </button>
            </div>

            {/* 3-Column Poki Play Arena: Left Rail | Center Game Stage | Right Rail */}
            <div className="grid grid-cols-1 xl:grid-cols-[118px_1fr_118px] gap-4 items-start">
              {/* Left Thumbnail Rail (Desktop XL) */}
              <div className="hidden xl:grid grid-cols-1 gap-3">
                {leftRailGames.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => openGame(g)}
                    className="game-tile aspect-square text-left"
                    aria-label={`Play ${g.title}`}
                  >
                    {renderGameTileArtwork(g)}
                    <div className="tile-overlay" style={{ padding: '7px' }}>
                      <div className="tile-title" style={{ fontSize: '11px' }}>{g.title}</div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Center Stage + Info + Global Leaderboard */}
              <div className="min-w-0 space-y-4">
                <div ref={stageShellRef} className={`stage-shell ${isFullscreen ? 'stage-fullscreen' : ''}`}>
                  <div className="stage-canvas-wrap">
                    {activeGame.kind === 'builtin' ? (
                      <div ref={stageRef} className="w-full h-full flex items-center justify-center" />
                    ) : (
                      <iframe
                        src={activeGame.embedUrl}
                        title={activeGame.title}
                        className="w-full h-full border-0 bg-black"
                        allow="fullscreen; autoplay; gamepad"
                        sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups"
                      />
                    )}
                  </div>

                  {/* Signature Poki Crisp White Bottom Game Bar */}
                  <div className="bg-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 shadow-sm">
                        {renderGameTileArtwork(activeGame)}
                      </div>
                      <div className="min-w-0">
                        <h1 className="text-base sm:text-lg font-black text-[#0d2744] leading-tight truncate">
                          {activeGame.title}
                        </h1>
                        <div className="flex items-center gap-2 text-xs font-bold text-[#5a7fa6]">
                          <span>
                            {activeGame.kind === 'builtin'
                              ? 'by Jupki Studio'
                              : `by ${activeGame.authorName}`}
                          </span>
                          {activeGame.kind === 'builtin' && (
                            <>
                              <span>·</span>
                              <span className="text-[#0c94ad] font-black">
                                {t.score}: {liveScore}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {activeGame.kind === 'builtin' && liveScore > 0 && (
                        <button
                          type="button"
                          onClick={() => void saveHighScore(activeGame.id, liveScore, false)}
                          className="btn-jupki bg-[#ffe03b] text-[#0d2744] px-3.5 py-2 text-xs shadow-sm"
                        >
                          <Trophy className="w-3.5 h-3.5" />
                          <span>{t.saveScore}</span>
                        </button>
                      )}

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
                        onClick={() => setMuted(SFX.toggle())}
                        className="poki-icon-btn w-9 h-9 bg-[#eff7fa] hover:bg-[#e0f2f7] text-[#0d2744]"
                        aria-label="Toggle Sound"
                      >
                        {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>

                      {activeGame.kind === 'builtin' && (
                        <button
                          type="button"
                          onClick={() => {
                            SFX.play('click');
                            setLiveScore(0);
                            setScoreStatus(null);
                            engineRef.current?.restart();
                          }}
                          className="poki-icon-btn w-9 h-9 bg-[#0ec1d9] hover:bg-[#0badc4] text-white"
                          title={t.restart}
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}

                      {activeGame.kind === 'community' && user && user.uid === activeGame.ownerId && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteCommunityGame(activeGame)}
                          className="poki-icon-btn px-3 h-9 bg-[#ffe8ef] text-[#d61c5c] text-xs font-extrabold gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{t.deleteGame}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={toggleFullscreen}
                        className="poki-icon-btn w-9 h-9 bg-[#0d2744] hover:bg-[#173c66] text-white"
                        aria-label="Fullscreen"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Below Stage: Controls + Global Leaderboard */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-2xl p-4 shadow-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="bg-[#e3f8fb] text-[#0b8da3] px-2.5 py-0.5 rounded-full text-[11px] font-black tracking-wider">
                        {t.controls}
                      </span>
                      {scoreStatus && (
                        <span className="text-xs font-black text-[#15803d]">{scoreStatus}</span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-[#2b4d70] leading-relaxed">
                      {activeGame.kind === 'builtin' ? activeGame.controls : activeGame.description}
                    </p>
                    {activeGame.kind === 'builtin' && (
                      <div className="mt-3 pt-3 border-t border-[#edf5fa] flex items-center justify-between text-xs font-extrabold text-[#4c6f91]">
                        <span>{t.best}: {myBestScores[activeGame.id] || 0}</span>
                        <span className="capitalize">{activeGame.categories.join(' · ')}</span>
                      </div>
                    )}
                  </div>

                  {activeGame.kind === 'builtin' && (
                    <div className="bg-white rounded-2xl p-4 shadow-lg">
                      <h2 className="text-xs font-black uppercase tracking-wider text-[#0d2744] flex items-center gap-1.5 mb-2.5">
                        <Trophy className="w-4 h-4 text-[#f59e0b]" />
                        {t.leaderboard}
                      </h2>
                      {leaderboard.length === 0 ? (
                        <p className="text-xs font-bold text-[#6084a8] py-3 text-center bg-[#f4fbfd] rounded-xl">
                          {t.noScoresYet}
                        </p>
                      ) : (
                        <ol className="space-y-1">
                          {leaderboard.slice(0, 5).map((row, idx) => (
                            <li
                              key={row.id}
                              className={`flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                                idx === 0
                                  ? 'bg-[#fff7cc] text-[#5e3a00]'
                                  : row.ownerId === user?.uid
                                  ? 'bg-[#e3f8fb] text-[#096b7d]'
                                  : 'bg-[#f6fafc] text-[#1e4269]'
                              }`}
                            >
                              <span className="truncate pr-2">
                                {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`}{' '}
                                {row.playerName}
                              </span>
                              <span className="font-black tabular-nums">{row.score}</span>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  )}
                </div>

                {/* Mobile/Tablet Related Games Grid */}
                <div className="xl:hidden">
                  <div className="flex items-center justify-between mb-2 px-1">
                    <h2 className="text-xs font-black uppercase tracking-wider text-white drop-shadow">
                      {t.nextGames}
                    </h2>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                    {relatedGames.slice(0, 10).map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => openGame(g)}
                        className="game-tile aspect-square text-left"
                      >
                        {renderGameTileArtwork(g)}
                        <div className="tile-overlay" style={{ padding: '7px' }}>
                          <div className="tile-title" style={{ fontSize: '12px' }}>{g.title}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Thumbnail Rail (Desktop XL) */}
              <div className="hidden xl:grid grid-cols-1 gap-3">
                {rightRailGames.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => openGame(g)}
                    className="game-tile aspect-square text-left"
                    aria-label={`Play ${g.title}`}
                  >
                    {renderGameTileArtwork(g)}
                    <div className="tile-overlay" style={{ padding: '7px' }}>
                      <div className="tile-title" style={{ fontSize: '11px' }}>{g.title}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* SIGNATURE POKI WHITE CURVED FOOTER */}
      <footer className="relative bg-white mt-auto pt-7 pb-8 px-4 sm:px-8 shadow-[0_-10px_30px_rgba(6,44,72,0.12)] rounded-t-[32px]">
        <div className="max-w-[1340px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <JupkiLogo />
            <div className="hidden sm:block w-px h-7 bg-[#e3eff5]" />
            <p className="text-xs font-bold text-[#4f7296] max-w-md">{t.footerTag}</p>
          </div>

          <nav className="flex flex-wrap items-center gap-4 text-xs font-extrabold text-[#163a63]">
            {(['about', 'privacy', 'terms', 'contact'] as LegalTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setLegalTab(tab)}
                className="hover:text-[#0ec1d9] cursor-pointer transition"
              >
                {t[tab]}
              </button>
            ))}
          </nav>
        </div>
      </footer>

      {/* POKI SLIDE-DOWN SEARCH & DISCOVERY OVERLAY */}
      {searchDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#082038]/65 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchDrawerOpen(false);
          }}
        >
          <div className="bg-white rounded-3xl w-full max-w-2xl p-4 sm:p-6 shadow-2xl mt-4">
            <div className="flex items-center gap-3 bg-[#eef8fb] rounded-2xl px-4 py-3 mb-4">
              <Search className="w-5 h-5 text-[#0ea8c2] shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full bg-transparent text-base font-extrabold text-[#0d2744] placeholder-[#7397b8] outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-[#5c7fa3] hover:text-[#0d2744] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchDrawerOpen(false)}
                className="poki-icon-btn w-8 h-8 bg-white text-[#0d2744] shadow-sm shrink-0"
                aria-label="Close Search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 max-h-[60vh] overflow-y-auto p-1">
              {searchResults.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => openGame(g)}
                  className="game-tile aspect-square text-left"
                >
                  {renderGameTileArtwork(g)}
                  <div className="tile-overlay" style={{ padding: '7px' }}>
                    <div className="tile-title" style={{ fontSize: '12px' }}>{g.title}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <AddGameModal
          t={t}
          onClose={() => setShowAddModal(false)}
          onSubmit={handlePublishGame}
        />
      )}

      {legalTab && <LegalModal tab={legalTab} onClose={() => setLegalTab(null)} />}
    </div>
  );
}
