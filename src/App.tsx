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
  ChevronLeft,
  Dices,
  Heart,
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
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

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

  // 2. Public community games catalog listener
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

  // 3. Global leaderboard listener for active game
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

  // Browser back/forward navigation sync
  useEffect(() => {
    const onPop = () => {
      const found = getGameFromUrl(allGames);
      setActiveGameSlug(found ? found.slug : null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [allGames]);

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
    setActiveGameSlug(game.slug);
    window.history.pushState({}, '', `/game/${game.slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goHome() {
    SFX.play('click');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setIsFullscreen(false);
    setActiveGameSlug(null);
    window.history.pushState({}, '', '/');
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

  const categories: { id: FilterCat; label: string; icon: string }[] = [
    { id: 'all', label: t.all, icon: '✨' },
    { id: 'popular', label: t.popular, icon: '🔥' },
    { id: 'arcade', label: t.arcade, icon: '🕹️' },
    { id: 'action', label: t.action, icon: '🚀' },
    { id: 'puzzle', label: t.puzzle, icon: '🧩' },
    { id: 'reflex', label: t.reflex, icon: '⚡' },
    { id: 'classic', label: t.classic, icon: '🏆' },
    { id: 'community', label: t.community, icon: '🌐' },
    { id: 'favorites', label: t.favorites, icon: '❤️' },
  ];

  const relatedGames = useMemo(
    () => allGames.filter((g) => g.slug !== activeGame?.slug).slice(0, 10),
    [allGames, activeGame?.slug]
  );

  function renderGameTileArtwork(g: PortalGame) {
    if (g.kind === 'builtin') {
      return <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: g.artSvg }} />;
    }
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center p-3 text-white tile-art"
        style={{
          background: `linear-gradient(145deg, ${g.accentColor}, #123154)`,
        }}
      >
        <div className="text-4xl sm:text-5xl drop-shadow mb-1">{g.icon}</div>
      </div>
    );
  }

  return (
    <div className="relative z-10 max-w-[1260px] mx-auto px-3 sm:px-5 py-4 sm:py-6 min-h-screen flex flex-col">
      {/* Auth Fallback / Notice Banner */}
      {authBanner && (
        <div
          role="alert"
          className="mb-3 bg-white border-2 border-[#ffe03b] rounded-2xl px-4 py-2.5 shadow-md flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#123154]"
        >
          <span>{authBanner.msg}</span>
          <div className="flex items-center gap-2">
            {authBanner.fallbackUrl && (
              <a
                href={authBanner.fallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-jupki bg-[#25a4f5] text-white px-3 py-1.5 text-xs"
              >
                {t.openInBrowser}
              </a>
            )}
            <button
              type="button"
              onClick={() => setAuthBanner(null)}
              className="text-[#5a7fa6] hover:text-[#123154] p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ==================== HOME VIEW ==================== */}
      {!activeGame ? (
        <main className="flex-1">
          {/* Top Utility Bar: Categories + Search + Language + Auth */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 max-w-full lg:max-w-[65%]">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    SFX.play('click');
                    setActiveCategory(cat.id);
                  }}
                  className={`cat-pill ${activeCategory === cat.id ? 'active' : ''}`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Desktop Search */}
              <div className="hidden sm:flex items-center gap-2 bg-white/95 border-2 border-white rounded-full px-3 py-1.5 shadow-[0_4px_0_rgba(12,66,118,0.14)] w-52">
                <Search className="w-4 h-4 text-[#2582c9] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full bg-transparent text-xs font-bold text-[#14355a] placeholder-[#7195b8] outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-[#6f92b5] hover:text-[#14355a] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Language Picker */}
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => setLang(e.target.value as LangCode)}
                className="bg-white/95 border-2 border-white rounded-full px-2.5 py-1.5 text-xs font-black text-[#164069] shadow-[0_4px_0_rgba(12,66,118,0.14)] cursor-pointer outline-none"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.flag} {l.label}
                  </option>
                ))}
              </select>

              {/* Auth Button */}
              {user ? (
                <div className="flex items-center gap-1.5 bg-white/95 border-2 border-white rounded-full pl-2 pr-1.5 py-1 shadow-[0_4px_0_rgba(12,66,118,0.14)]">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="" className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[#ffe03b] text-[#123154] text-xs font-black flex items-center justify-center">
                      {(user.displayName || 'P')[0]}
                    </div>
                  )}
                  <span className="text-xs font-black text-[#123154] max-w-[90px] truncate hidden md:inline">
                    {user.displayName || user.email?.split('@')[0]}
                  </span>
                  <button
                    type="button"
                    onClick={() => signOutUser()}
                    className="p-1 rounded-full hover:bg-[#eef6ff] text-[#4c7299] cursor-pointer"
                    title={t.signOut}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => void ensureSignedIn()}
                  className="btn-jupki bg-white text-[#153e6b] px-3 py-1.5 text-xs border-2 border-white shadow-[0_4px_0_rgba(12,66,118,0.14)]"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#25a4f5]" />
                  <span>{t.signIn}</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile Search Drawer */}
          {mobileSearchOpen && (
            <div className="sm:hidden mb-3">
              <div className="flex items-center gap-2 bg-white border-2 border-white rounded-2xl px-3.5 py-2.5 shadow-[0_4px_0_rgba(12,66,118,0.14)]">
                <Search className="w-4 h-4 text-[#2582c9] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full bg-transparent text-sm font-bold text-[#14355a] outline-none"
                />
              </div>
            </div>
          )}

          {/* POKI-STYLE BENTO GRID */}
          <section aria-label="Jupki Game Catalog">
            <div className="bento-grid">
              {/* Top-Left 2x1 Brand Nav Tile */}
              <div className="tile-nav nav-tile-card p-3 sm:p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#ffe03b] to-[#ff881a] flex items-center justify-center font-black text-xl text-[#172c47] shadow-[0_3px_0_#cc6c00]">
                      J
                    </div>
                    <div>
                      <h1 className="text-xl font-black tracking-tight text-[#123154] leading-none">
                        JUPKI
                      </h1>
                      <div className="text-[11px] font-extrabold text-[#3b8ed0]">{t.tagline}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMuted(SFX.toggle())}
                    className="w-8 h-8 rounded-xl bg-[#eef7ff] hover:bg-[#ddf0ff] text-[#154575] flex items-center justify-center cursor-pointer"
                    aria-label="Toggle Sound"
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex items-center gap-1.5 mt-2">
                  <button
                    type="button"
                    onClick={openRandomGame}
                    className="btn-jupki flex-1 bg-[#25a4f5] text-white py-1.5 px-2 text-xs shadow-[0_3px_0_#1074b5]"
                  >
                    <Dices className="w-3.5 h-3.5" />
                    <span>{t.random}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(true)}
                    className="btn-jupki bg-[#ffe03b] text-[#172c47] py-1.5 px-2.5 text-xs shadow-[0_3px_0_#d49d00]"
                    title={t.addGame}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span className="hidden xs:inline">{t.addGame}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileSearchOpen((v) => !v)}
                    className="sm:hidden btn-jupki bg-[#eef7ff] text-[#174878] p-1.5 text-xs"
                    aria-label="Search"
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Game Tiles */}
              {filteredGames.map((g) => {
                const isFiltered = activeCategory !== 'all' || searchQuery.trim() !== '';
                const baseSize = g.kind === 'builtin' ? g.size : 'tile-1x1';
                const sizeClass = isFiltered
                  ? baseSize === 'tile-2x2'
                    ? 'tile-2x1'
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
                        className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide text-white shadow-sm"
                        style={{ background: g.badgeColor }}
                      >
                        {g.badge}
                      </span>
                    )}
                    {g.kind === 'community' && (
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide text-[#123154] bg-[#ffe03b] shadow-sm">
                        {t.communityBadge}
                      </span>
                    )}

                    {best > 0 ? (
                      <span className="absolute top-2.5 right-2.5 bg-white/95 text-[#123154] px-2 py-0.5 rounded-full text-[10px] font-black shadow-sm">
                        🏆 {best}
                      </span>
                    ) : isFav ? (
                      <span className="absolute top-2.5 right-2.5 bg-white/95 px-1.5 py-0.5 rounded-full text-[11px] shadow-sm">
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
              <div className="mt-6 bg-white/95 rounded-3xl p-8 text-center shadow-[0_8px_0_rgba(12,66,118,0.14)] max-w-md mx-auto">
                <div className="text-4xl mb-2">🎮</div>
                <h2 className="text-lg font-black text-[#14355a] mb-1">{t.emptyTitle}</h2>
                <p className="text-xs font-bold text-[#5d81a8] mb-4">
                  {activeCategory === 'favorites' && !user ? t.favSignInHint : t.emptyDesc}
                </p>
                <div className="flex items-center justify-center gap-2">
                  {activeCategory === 'favorites' && !user && (
                    <button
                      type="button"
                      onClick={() => void ensureSignedIn()}
                      className="btn-jupki bg-[#ffe03b] text-[#172c47] px-4 py-2 text-xs shadow-[0_3px_0_#d49d00]"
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
                    className="btn-jupki bg-[#25a4f5] text-white px-5 py-2 text-xs shadow-[0_3px_0_#1276b8]"
                  >
                    {t.showAll}
                  </button>
                </div>
              </div>
            )}
          </section>
        </main>
      ) : (
        /* ==================== GAME PLAYER VIEW ==================== */
        <section className="flex-1" aria-label="Game Player">
          <div className="flex items-center justify-between gap-2 mb-3">
            <button
              type="button"
              onClick={goHome}
              className="btn-jupki bg-white text-[#153e6b] px-4 py-2 text-xs sm:text-sm border-2 border-white shadow-[0_4px_0_rgba(12,66,118,0.15)]"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{t.backToAll}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openRandomGame}
                className="btn-jupki bg-[#ffe03b] text-[#1a2b44] px-3.5 py-2 text-xs border-2 border-[#fff3a1] shadow-[0_4px_0_#d49d00]"
              >
                <Dices className="w-4 h-4" />
                <span>{t.anotherGame}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_270px] gap-4 items-start">
            {/* Main Stage Shell */}
            <div>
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

                {/* Poki Bottom Action Bar */}
                <div className="bg-white px-3.5 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#e5f2ff]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border-2 border-[#d9ecff]">
                      {renderGameTileArtwork(activeGame)}
                    </div>
                    <div className="min-w-0">
                      <h1 className="text-base sm:text-lg font-black text-[#123154] leading-tight truncate">
                        {activeGame.title}
                      </h1>
                      <div className="flex items-center gap-2 text-xs font-bold text-[#5a7fa6]">
                        <span className="capitalize">
                          {activeGame.kind === 'builtin'
                            ? activeGame.categories.join(' · ')
                            : `${activeGame.category} · ${activeGame.authorName}`}
                        </span>
                        {activeGame.kind === 'builtin' && (
                          <>
                            <span>·</span>
                            <span className="text-[#0e7bc7] font-extrabold">
                              {t.best}: {myBestScores[activeGame.id] || 0}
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
                        className="btn-jupki bg-[#ffe03b] text-[#172c47] px-3 py-2 text-xs shadow-[0_3px_0_#d49d00]"
                      >
                        <Trophy className="w-3.5 h-3.5" />
                        <span>{t.saveScore} ({liveScore})</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => void handleToggleFavorite(activeGame.id)}
                      className={`btn-jupki px-3 py-2 text-xs border ${
                        favoriteIds.has(activeGame.id)
                          ? 'bg-[#fff0f4] text-[#c72959] border-[#ffc4d6]'
                          : 'bg-[#f2f7fc] text-[#45688f] border-[#dceafa]'
                      }`}
                    >
                      <Heart
                        className="w-3.5 h-3.5"
                        fill={favoriteIds.has(activeGame.id) ? 'currentColor' : 'none'}
                      />
                      <span className="hidden sm:inline">
                        {favoriteIds.has(activeGame.id) ? t.favorited : t.favorite}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMuted(SFX.toggle())}
                      className="btn-jupki bg-[#f2f7fc] text-[#164069] px-2.5 py-2 text-xs border border-[#dceafa]"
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
                        className="btn-jupki bg-[#24a2f4] text-white px-3 py-2 text-xs shadow-[0_3px_0_#1074b5]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{t.restart}</span>
                      </button>
                    )}

                    {activeGame.kind === 'community' && user && user.uid === activeGame.ownerId && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteCommunityGame(activeGame)}
                        className="btn-jupki bg-[#fff0f4] text-[#c72959] px-3 py-2 text-xs border border-[#ffc4d6]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.deleteGame}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      className="btn-jupki bg-[#163a63] text-white px-2.5 py-2 text-xs shadow-[0_3px_0_#0b213a]"
                      aria-label="Fullscreen"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Controls & Live Score Bar */}
                <div className="bg-[#f4faff] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#38608a] border-t border-[#e4f1ff]">
                  <div className="flex items-center gap-2">
                    <span className="bg-[#dff1ff] text-[#0e6cb0] px-2 py-0.5 rounded-md font-black text-[11px]">
                      {t.controls}
                    </span>
                    <span>
                      {activeGame.kind === 'builtin' ? activeGame.controls : activeGame.description}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {scoreStatus && (
                      <span className="text-[#15803d] font-black">{scoreStatus}</span>
                    )}
                    {activeGame.kind === 'builtin' && (
                      <div className="bg-white border border-[#cce6ff] text-[#11365e] px-3 py-0.5 rounded-full font-black">
                        {t.score}: {liveScore}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sidebar: Global Leaderboard + Next Games */}
            <aside className="space-y-4">
              {activeGame.kind === 'builtin' && (
                <div className="bg-white/95 backdrop-blur rounded-3xl p-4 border-2 border-white shadow-[0_6px_0_rgba(12,66,118,0.14)]">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-xs font-black uppercase tracking-wider text-[#123154] flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-[#f59e0b]" />
                      {t.leaderboard}
                    </h2>
                  </div>

                  {leaderboard.length === 0 ? (
                    <p className="text-xs font-bold text-[#6084a8] py-3 text-center bg-[#f4faff] rounded-2xl">
                      {t.noScoresYet}
                    </p>
                  ) : (
                    <ol className="space-y-1.5">
                      {leaderboard.map((row, idx) => (
                        <li
                          key={row.id}
                          className={`flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                            idx === 0
                              ? 'bg-[#fff7cc] text-[#5e3a00]'
                              : row.ownerId === user?.uid
                              ? 'bg-[#e6f4ff] text-[#0e5996]'
                              : 'bg-[#f6faff] text-[#1e4269]'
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

              <div className="bg-white/92 backdrop-blur rounded-3xl p-3.5 border-2 border-white shadow-[0_6px_0_rgba(12,66,118,0.14)]">
                <div className="flex items-center justify-between mb-2.5 px-1">
                  <h2 className="text-xs font-black uppercase tracking-wider text-[#1c4b7a]">
                    {t.nextGames}
                  </h2>
                  <span className="text-[11px] font-extrabold text-[#3c97d8]">{t.clickToPlay}</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-2 gap-2.5">
                  {relatedGames.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => openGame(g)}
                      className="game-tile aspect-square text-left"
                      style={{ borderRadius: '15px', borderWidth: '2px' }}
                    >
                      {renderGameTileArtwork(g)}
                      <div className="tile-overlay" style={{ padding: '7px' }}>
                        <div className="tile-title" style={{ fontSize: '12px' }}>
                          {g.title}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* Footer with AdSense-Ready Legal Links */}
      <footer className="mt-7 bg-white/92 backdrop-blur rounded-3xl px-5 py-4 border-2 border-white shadow-[0_6px_0_rgba(12,66,118,0.12)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#ffe03b] to-[#ff881a] flex items-center justify-center shadow-[0_3px_0_#d17700] text-[#172c47] font-black text-lg">
            J
          </div>
          <div>
            <div className="font-black text-[#123357] text-sm">Jupki.com</div>
            <div className="text-xs font-bold text-[#5278a1]">{t.footerTag}</div>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-3 text-xs font-extrabold text-[#1c4b7a]">
          {(['about', 'privacy', 'terms', 'contact'] as LegalTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setLegalTab(tab)}
              className="hover:text-[#0d7bd1] cursor-pointer"
            >
              {t[tab]}
            </button>
          ))}
        </nav>
      </footer>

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
