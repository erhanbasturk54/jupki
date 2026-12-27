import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Gamepad2,
  Globe,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  db,
  handleFirestoreError,
  OperationType,
  signInAdminWithPassword,
  signOutUser,
} from '../firebase';
import {
  FEATURED_STUDIO_GAMES,
  fetchMoreStudioGames,
  type StudioCategory,
  type StudioGame,
} from '../games/realCatalog';

export const ADMIN_EMAILS = ['admin@jupki.com', 'erhan5432@gmail.com', 'rossoeko@gmail.com'];

export function isAdminUser(u: User | null): boolean {
  if (!u || !u.email) return false;
  return ADMIN_EMAILS.includes(u.email.toLowerCase());
}

export interface PlayEventDoc {
  id: string;
  ownerId: string;
  gameId: string;
  gameTitle: string;
  category: string;
  day: string;
  lang: string;
  device: 'mobile' | 'desktop';
  createdAt: number;
}

export interface DailyMetricDoc {
  day: string;
  visits: number;
  plays: number;
  impressions: number;
  revenueCents: number;
  mobilePct: number;
  trPct: number;
  note: string;
  updatedAt: number;
}

export interface PortalConfigDoc {
  hiddenIds: string[];
  announcement: string;
  rpmCents: number;
  updatedAt: number;
}

type Granularity = 'daily' | 'weekly' | 'monthly';
type ChartMetric = 'traffic' | 'revenue' | 'impressions';
type AdminTab = 'analytics' | 'games' | 'settings';

function formatYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(ymd: string, delta: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return formatYMD(dt);
}

function parseYMD(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const TR_MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

function formatShortDay(ymd: string): string {
  const [, m, d] = ymd.split('-').map(Number);
  return `${d} ${TR_MONTHS[(m - 1) % 12]}`;
}

function getISOWeekKey(ymd: string): { key: string; label: string } {
  const dt = parseYMD(ymd);
  const dayNum = dt.getDay() || 7;
  const monday = new Date(dt);
  monday.setDate(dt.getDate() - (dayNum - 1));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const key = formatYMD(monday);
  const label = `${monday.getDate()} ${TR_MONTHS[monday.getMonth()]}–${sunday.getDate()} ${TR_MONTHS[sunday.getMonth()]}`;
  return { key, label };
}

function getMonthKey(ymd: string): { key: string; label: string } {
  const [y, m] = ymd.split('-').map(Number);
  return {
    key: `${y}-${String(m).padStart(2, '0')}`,
    label: `${TR_MONTHS[(m - 1) % 12]} ${y}`,
  };
}

interface BucketPoint {
  key: string;
  label: string;
  visits: number;
  plays: number;
  impressions: number;
  revenueUsd: number;
}

interface AdminPanelProps {
  user: User | null;
  onSignIn: () => Promise<User | null>;
  onBackHome: () => void;
  portalConfig: PortalConfigDoc;
  customGames: StudioGame[];
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  user,
  onSignIn,
  onBackHome,
  portalConfig,
  customGames,
}) => {
  const isAdmin = isAdminUser(user);
  const today = useMemo(() => formatYMD(new Date()), []);

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [granularity, setGranularity] = useState<Granularity>('daily');
  const [chartMetric, setChartMetric] = useState<ChartMetric>('traffic');
  const [startDate, setStartDate] = useState<string>(() => addDays(formatYMD(new Date()), -13));
  const [endDate, setEndDate] = useState<string>(() => formatYMD(new Date()));
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const [playEvents, setPlayEvents] = useState<PlayEventDoc[]>([]);
  const [dailyMetrics, setDailyMetrics] = useState<DailyMetricDoc[]>([]);
  const [favoritesCount, setFavoritesCount] = useState<number>(0);
  const [liveSessions, setLiveSessions] = useState<
    { id: string; page: string; gameTitle: string; lang: string; device: 'mobile' | 'desktop'; lastSeen: number }[]
  >([]);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [loadingData, setLoadingData] = useState<boolean>(false);

  // Daily metric entry form
  const [entryDay, setEntryDay] = useState<string>(() => formatYMD(new Date()));
  const [entryVisits, setEntryVisits] = useState<string>('0');
  const [entryPlays, setEntryPlays] = useState<string>('0');
  const [entryImpressions, setEntryImpressions] = useState<string>('0');
  const [entryRevenue, setEntryRevenue] = useState<string>('0.00');
  const [entryMobilePct, setEntryMobilePct] = useState<string>('65');
  const [entryTrPct, setEntryTrPct] = useState<string>('55');
  const [entryNote, setEntryNote] = useState<string>('');
  const [savingMetric, setSavingMetric] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Game Manager state
  const [gmFeed, setGmFeed] = useState<StudioGame[]>([]);
  const [brokenFeedIds, setBrokenFeedIds] = useState<Set<string>>(() => new Set());
  const [gmPage, setGmPage] = useState(2);
  const [gmLoading, setGmLoading] = useState(false);
  const [gmSearch, setGmSearch] = useState('');
  const [catalogSearch, setCatalogSearch] = useState('');

  // Portal settings form
  const [announcementInput, setAnnouncementInput] = useState(portalConfig.announcement);
  const [rpmInput, setRpmInput] = useState((portalConfig.rpmCents / 100).toFixed(2));
  const [savingConfig, setSavingConfig] = useState(false);

  // Admin password login form
  const [pwdInput, setPwdInput] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdError, setPwdError] = useState<string | null>(null);

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!pwdInput.trim() || pwdLoading) return;
    setPwdLoading(true);
    setPwdError(null);
    const res = await signInAdminWithPassword(pwdInput);
    setPwdLoading(false);
    if (res.user) {
      setPwdInput('');
    } else if (res.errorMessage) {
      setPwdError(res.errorMessage);
    }
  }

  useEffect(() => {
    setAnnouncementInput(portalConfig.announcement);
    setRpmInput((portalConfig.rpmCents / 100).toFixed(2));
  }, [portalConfig.announcement, portalConfig.rpmCents]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  }

  // Subscribe to admin Firestore collections only when signed in as verified admin
  useEffect(() => {
    if (!isAdmin) return;
    setLoadingData(true);

    const unsubPlays = onSnapshot(
      collection(db, 'play_events'),
      (snap) => {
        const list: PlayEventDoc[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (typeof data.day === 'string' && typeof data.gameId === 'string') {
            list.push({
              id: d.id,
              ownerId: String(data.ownerId || ''),
              gameId: String(data.gameId),
              gameTitle: String(data.gameTitle || data.gameId),
              category: String(data.category || 'arcade'),
              day: data.day,
              lang: String(data.lang || 'tr'),
              device: data.device === 'mobile' ? 'mobile' : 'desktop',
              createdAt: Number(data.createdAt || 0),
            });
          }
        });
        list.sort((a, b) => b.createdAt - a.createdAt);
        setPlayEvents(list);
        setLoadingData(false);
      },
      (err) => {
        setLoadingData(false);
        try { handleFirestoreError(err, OperationType.LIST, 'play_events'); } catch { /* logged */ }
      }
    );

    const unsubDaily = onSnapshot(
      collection(db, 'daily_metrics'),
      (snap) => {
        const list: DailyMetricDoc[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (typeof data.day === 'string') {
            list.push({
              day: data.day,
              visits: Number(data.visits || 0),
              plays: Number(data.plays || 0),
              impressions: Number(data.impressions || 0),
              revenueCents: Number(data.revenueCents || 0),
              mobilePct: Number(data.mobilePct ?? 60),
              trPct: Number(data.trPct ?? 50),
              note: String(data.note || ''),
              updatedAt: Number(data.updatedAt || 0),
            });
          }
        });
        list.sort((a, b) => b.day.localeCompare(a.day));
        setDailyMetrics(list);
      },
      (err) => {
        try { handleFirestoreError(err, OperationType.LIST, 'daily_metrics'); } catch { /* logged */ }
      }
    );

    const unsubFavs = onSnapshot(
      collection(db, 'favorites'),
      (snap) => setFavoritesCount(snap.size),
      () => { /* ignore */ }
    );

    const unsubLive = onSnapshot(
      collection(db, 'live_sessions'),
      (snap) => {
        const list: { id: string; page: string; gameTitle: string; lang: string; device: 'mobile' | 'desktop'; lastSeen: number }[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (typeof data.lastSeen === 'number') {
            list.push({
              id: d.id,
              page: String(data.page || '/'),
              gameTitle: String(data.gameTitle || 'Ana Sayfa'),
              lang: String(data.lang || 'tr'),
              device: data.device === 'mobile' ? 'mobile' : 'desktop',
              lastSeen: data.lastSeen,
            });
          }
        });
        setLiveSessions(list);
      },
      () => { /* ignore */ }
    );

    const clock = window.setInterval(() => setNowMs(Date.now()), 10000);

    return () => {
      unsubPlays();
      unsubDaily();
      unsubFavs();
      unsubLive();
      window.clearInterval(clock);
    };
  }, [isAdmin]);

  // Active concurrent visitors (heartbeat within last 105 seconds)
  const activeVisitors = useMemo(
    () => liveSessions.filter((s) => nowMs - s.lastSeen <= 105000),
    [liveSessions, nowMs]
  );

  const liveSummary = useMemo(() => {
    const mobile = activeVisitors.filter((s) => s.device === 'mobile').length;
    const desktop = activeVisitors.length - mobile;
    const tr = activeVisitors.filter((s) => s.lang === 'tr').length;
    const global = activeVisitors.length - tr;
    const byPage = new Map<string, number>();
    for (const s of activeVisitors) {
      byPage.set(s.gameTitle, (byPage.get(s.gameTitle) || 0) + 1);
    }
    const pages = Array.from(byPage.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    return { total: activeVisitors.length, mobile, desktop, tr, global, pages };
  }, [activeVisitors]);

  // Pre-fill daily entry form if a saved day is picked
  useEffect(() => {
    const existing = dailyMetrics.find((m) => m.day === entryDay);
    if (existing) {
      setEntryVisits(String(existing.visits));
      setEntryPlays(String(existing.plays));
      setEntryImpressions(String(existing.impressions));
      setEntryRevenue((existing.revenueCents / 100).toFixed(2));
      setEntryMobilePct(String(existing.mobilePct));
      setEntryTrPct(String(existing.trPct));
      setEntryNote(existing.note);
    }
  }, [entryDay, dailyMetrics]);

  // Quick date presets
  function applyPreset(preset: 'today' | '7d' | '30d' | '90d' | 'month' | 'year') {
    const now = new Date();
    const end = formatYMD(now);
    setEndDate(end);
    if (preset === 'today') {
      setStartDate(end);
      setGranularity('daily');
    } else if (preset === '7d') {
      setStartDate(addDays(end, -6));
      setGranularity('daily');
    } else if (preset === '30d') {
      setStartDate(addDays(end, -29));
      setGranularity('daily');
    } else if (preset === '90d') {
      setStartDate(addDays(end, -89));
      setGranularity('weekly');
    } else if (preset === 'month') {
      setStartDate(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`);
      setGranularity('daily');
    } else if (preset === 'year') {
      setStartDate(`${now.getFullYear()}-01-01`);
      setGranularity('monthly');
    }
  }

  // Normalized safe range
  const safeStart = startDate <= endDate ? startDate : endDate;
  const safeEnd = startDate <= endDate ? endDate : startDate;

  // Filter raw docs by selected date range
  const filteredPlays = useMemo(
    () => playEvents.filter((e) => e.day >= safeStart && e.day <= safeEnd),
    [playEvents, safeStart, safeEnd]
  );

  const filteredDaily = useMemo(
    () => dailyMetrics.filter((m) => m.day >= safeStart && m.day <= safeEnd),
    [dailyMetrics, safeStart, safeEnd]
  );

  // Build daily map combining saved daily_metrics + live play_events
  const combinedBuckets: BucketPoint[] = useMemo(() => {
    const dailyByDay = new Map<string, DailyMetricDoc>();
    for (const m of filteredDaily) dailyByDay.set(m.day, m);

    const livePlaysByDay = new Map<string, number>();
    for (const e of filteredPlays) {
      livePlaysByDay.set(e.day, (livePlaysByDay.get(e.day) || 0) + 1);
    }

    // Enumerate every day between safeStart and safeEnd (cap at 366 days for smooth rendering)
    const days: string[] = [];
    let cursor = safeStart;
    let guard = 0;
    while (cursor <= safeEnd && guard < 366) {
      days.push(cursor);
      cursor = addDays(cursor, 1);
      guard++;
    }

    const bucketMap = new Map<string, BucketPoint>();
    const rpmUsd = (portalConfig.rpmCents || 180) / 100;

    for (const day of days) {
      const m = dailyByDay.get(day);
      const liveP = livePlaysByDay.get(day) || 0;
      const plays = m ? Math.max(m.plays, liveP) : liveP;
      const visits = m ? m.visits : liveP;
      const impressions = m ? m.impressions : Math.round(plays * 1.4);
      const revenueUsd = m
        ? m.revenueCents / 100
        : Number(((impressions / 1000) * rpmUsd).toFixed(2));

      let key = day;
      let label = formatShortDay(day);
      if (granularity === 'weekly') {
        const w = getISOWeekKey(day);
        key = w.key;
        label = w.label;
      } else if (granularity === 'monthly') {
        const mo = getMonthKey(day);
        key = mo.key;
        label = mo.label;
      }

      const prev = bucketMap.get(key);
      if (prev) {
        prev.visits += visits;
        prev.plays += plays;
        prev.impressions += impressions;
        prev.revenueUsd = Number((prev.revenueUsd + revenueUsd).toFixed(2));
      } else {
        bucketMap.set(key, { key, label, visits, plays, impressions, revenueUsd });
      }
    }

    return Array.from(bucketMap.values());
  }, [filteredDaily, filteredPlays, safeStart, safeEnd, granularity, portalConfig.rpmCents]);

  const kpis = useMemo(() => {
    let visits = 0;
    let plays = 0;
    let impressions = 0;
    let revenueUsd = 0;
    for (const b of combinedBuckets) {
      visits += b.visits;
      plays += b.plays;
      impressions += b.impressions;
      revenueUsd += b.revenueUsd;
    }

    let mobileRatio = 0;
    let trRatio = 0;
    if (filteredPlays.length > 0) {
      const mob = filteredPlays.filter((e) => e.device === 'mobile').length;
      const tr = filteredPlays.filter((e) => e.lang === 'tr').length;
      mobileRatio = Math.round((mob / filteredPlays.length) * 100);
      trRatio = Math.round((tr / filteredPlays.length) * 100);
    } else if (filteredDaily.length > 0) {
      mobileRatio = Math.round(
        filteredDaily.reduce((s, d) => s + d.mobilePct, 0) / filteredDaily.length
      );
      trRatio = Math.round(
        filteredDaily.reduce((s, d) => s + d.trPct, 0) / filteredDaily.length
      );
    }

    return {
      visits,
      plays,
      impressions,
      revenueUsd: Number(revenueUsd.toFixed(2)),
      mobileRatio,
      trRatio,
    };
  }, [combinedBuckets, filteredPlays, filteredDaily]);

  const topGames = useMemo(() => {
    const counts = new Map<string, { title: string; category: string; count: number }>();
    for (const e of filteredPlays) {
      const prev = counts.get(e.gameId);
      if (prev) prev.count++;
      else counts.set(e.gameId, { title: e.gameTitle, category: e.category, count: 1 });
    }
    return Array.from(counts.entries())
      .map(([id, v]) => ({ id, ...v }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [filteredPlays]);

  const langBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of filteredPlays) {
      const code = e.lang.toUpperCase();
      counts.set(code, (counts.get(code) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [filteredPlays]);

  async function handleSaveDailyMetric(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin || !entryDay) return;
    setSavingMetric(true);
    try {
      const visits = Math.max(0, Math.round(Number(entryVisits) || 0));
      const plays = Math.max(0, Math.round(Number(entryPlays) || 0));
      const impressions = Math.max(0, Math.round(Number(entryImpressions) || 0));
      const revenueCents = Math.max(0, Math.round((Number(entryRevenue.replace(',', '.')) || 0) * 100));
      const mobilePct = Math.min(100, Math.max(0, Math.round(Number(entryMobilePct) || 0)));
      const trPct = Math.min(100, Math.max(0, Math.round(Number(entryTrPct) || 0)));

      await setDoc(doc(db, 'daily_metrics', entryDay), {
        day: entryDay,
        visits,
        plays,
        impressions,
        revenueCents,
        mobilePct,
        trPct,
        note: entryNote.trim().slice(0, 200),
        updatedAt: Date.now(),
      });
      showToast(`${entryDay} verisi kaydedildi!`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `daily_metrics/${entryDay}`);
    } finally {
      setSavingMetric(false);
    }
  }

  async function handleDeleteDailyMetric(day: string) {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'daily_metrics', day));
      showToast(`${day} kaydı silindi.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `daily_metrics/${day}`);
    }
  }

  async function handleSavePortalConfig(nextHidden?: string[]) {
    if (!isAdmin) return;
    setSavingConfig(true);
    try {
      const rpmCents = Math.min(10000, Math.max(0, Math.round((Number(rpmInput.replace(',', '.')) || 0) * 100)));
      await setDoc(doc(db, 'portal_config', 'settings'), {
        hiddenIds: nextHidden ?? portalConfig.hiddenIds,
        announcement: announcementInput.trim().slice(0, 180),
        rpmCents,
        updatedAt: Date.now(),
      });
      showToast('Site ayarları canlıya kaydedildi!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'portal_config/settings');
    } finally {
      setSavingConfig(false);
    }
  }

  async function handleToggleHideGame(gameId: string) {
    const exists = portalConfig.hiddenIds.includes(gameId);
    const next = exists
      ? portalConfig.hiddenIds.filter((id) => id !== gameId)
      : [...portalConfig.hiddenIds, gameId];
    await handleSavePortalConfig(next);
  }

  async function handleFetchGameMonetizeCatalog(pageNum: number) {
    setGmLoading(true);
    try {
      const { games } = await fetchMoreStudioGames(pageNum);
      setGmFeed(games);
      setGmPage(pageNum);
    } catch {
      showToast('GameMonetize kataloğu yüklenirken geçici hata oluştu.');
    } finally {
      setGmLoading(false);
    }
  }

  async function handlePinGameToShowcase(g: StudioGame, size: 'tile-2x2' | 'tile-1x1' = 'tile-1x1') {
    if (!isAdmin) return;
    try {
      const cat: StudioCategory = (g.categories.find((c) => c !== 'popular') as StudioCategory) || 'arcade';
      await setDoc(doc(db, 'custom_games', g.id), {
        id: g.id,
        slug: g.slug,
        title: g.title.slice(0, 120),
        category: cat,
        size,
        badge: 'NEW',
        badgeColor: '#0dbbd8',
        description: (g.description || '').slice(0, 600),
        descriptionTr: '',
        instructions: (g.instructions || '').slice(0, 400),
        instructionsTr: '',
        coverUrl: g.coverUrl,
        bannerUrl: g.bannerUrl || g.coverUrl,
        embedUrl: g.embedUrl,
        orientation: g.orientation === 'portrait' ? 'portrait' : 'landscape',
        createdAt: Date.now(),
      });
      showToast(`"${g.title}" vitrine eklendi!`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `custom_games/${g.id}`);
    }
  }

  async function handleRemoveCustomGame(gameId: string) {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'custom_games', gameId));
      showToast('Özel vitrin oyunu kaldırıldı.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `custom_games/${gameId}`);
    }
  }

  function handleExportCsv() {
    const header = 'Donem,Ziyaret,OyunOynanma,ReklamGosterimi,GelirUSD\n';
    const rows = combinedBuckets
      .map((b) => `"${b.label}",${b.visits},${b.plays},${b.impressions},${b.revenueUsd.toFixed(2)}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jupki-${granularity}-${safeStart}_${safeEnd}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ==================== AUTH GATE ====================
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-md w-full p-7 shadow-2xl text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#e6f9fc] text-[#0b8da3] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#0d223b] mb-2">
            Jupki Admin Paneli
          </h1>
          <p className="text-sm font-semibold text-[#537496] mb-5 leading-relaxed">
            Günlük, haftalık ve aylık grafikleri görmek ve oyunları yönetmek için admin şifreni gir.
          </p>

          <form onSubmit={(e) => void handlePasswordLogin(e)} className="space-y-3 text-left mb-4">
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                autoFocus
                autoComplete="current-password"
                value={pwdInput}
                onChange={(e) => {
                  setPwdInput(e.target.value);
                  if (pwdError) setPwdError(null);
                }}
                placeholder="Admin şifresi..."
                className="w-full bg-[#f4fafc] border-2 border-[#d6ecf5] focus:border-[#0dbbd8] rounded-2xl pl-4 pr-11 py-3 text-sm font-extrabold text-[#0d223b] outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a7fa6] hover:text-[#0d223b] p-1 cursor-pointer"
                aria-label={showPwd ? 'Şifreyi gizle' : 'Şifreyi göster'}
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {pwdError && (
              <div className="text-xs font-extrabold text-[#d61c5c] bg-[#fff0f4] rounded-xl px-3 py-2 text-center">
                {pwdError}
              </div>
            )}

            <button
              type="submit"
              disabled={pwdLoading || !pwdInput.trim()}
              className="btn-jupki bg-[#0dbbd8] hover:bg-[#0aa7c2] text-white py-3 text-sm shadow-md w-full disabled:opacity-60"
            >
              {pwdLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span>{pwdLoading ? 'Giriş yapılıyor...' : 'Şifre ile Giriş Yap'}</span>
            </button>
          </form>

          <div className="flex flex-col gap-2 pt-3 border-t border-[#eef6fa]">
            {!user ? (
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="btn-jupki bg-[#f4fafc] hover:bg-[#e5f5fa] text-[#3a5c7e] py-2.5 text-xs w-full"
              >
                <span>veya Yetkili Google Hesabı ile Gir</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="btn-jupki bg-[#ffe8ef] text-[#d61c5c] py-2.5 text-xs w-full"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Mevcut Hesaptan Çık ({user.email})</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBackHome}
              className="btn-jupki bg-[#eff8fb] text-[#0d223b] py-2.5 text-xs w-full"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Jupki.com Ana Sayfaya Dön</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== CHART CALCULATIONS ====================
  const chartW = 860;
  const chartH = 260;
  const padL = 52;
  const padR = 20;
  const padT = 20;
  const padB = 42;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const getPrimaryVal = (b: BucketPoint) =>
    chartMetric === 'revenue'
      ? b.revenueUsd
      : chartMetric === 'impressions'
        ? b.impressions
        : b.visits;

  const getSecondaryVal = (b: BucketPoint) =>
    chartMetric === 'traffic' ? b.plays : 0;

  const maxVal = Math.max(
    4,
    ...combinedBuckets.map((b) => Math.max(getPrimaryVal(b), getSecondaryVal(b)))
  );

  const count = combinedBuckets.length;
  const stepX = count > 1 ? plotW / (count - 1) : plotW;
  const barWidth = Math.max(6, Math.min(28, (plotW / Math.max(count, 1)) * 0.45));

  const xAt = (i: number) => (count === 1 ? padL + plotW / 2 : padL + i * stepX);
  const yAt = (v: number) => padT + plotH - (v / maxVal) * plotH;

  const linePath = combinedBuckets
    .map((b, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(getPrimaryVal(b)).toFixed(1)}`)
    .join(' ');

  const areaPath =
    combinedBuckets.length > 0
      ? `${linePath} L ${xAt(count - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${xAt(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  const allPortalGames = [...customGames, ...FEATURED_STUDIO_GAMES];
  const filteredCatalogGames = allPortalGames.filter((g) => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return true;
    return g.title.toLowerCase().includes(q) || g.categories.join(' ').toLowerCase().includes(q);
  });

  const filteredGmFeed = gmFeed.filter((g) => {
    if (!g.coverUrl || brokenFeedIds.has(g.id)) return false;
    const q = gmSearch.trim().toLowerCase();
    if (!q) return true;
    return g.title.toLowerCase().includes(q) || g.categories.join(' ').toLowerCase().includes(q);
  });

  const labelSkip = Math.max(1, Math.ceil(count / 10));

  return (
    <div className="min-h-screen pb-12 overflow-x-hidden">
      <div className="w-full max-w-[1320px] mx-auto px-3 sm:px-5 pt-4">
        {/* TOP ADMIN HEADER */}
        <header className="poki-topbar px-3.5 sm:px-4 py-3 mb-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 overflow-hidden">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={onBackHome}
                className="btn-jupki bg-[#eff8fb] hover:bg-[#dff3f9] text-[#0b8da3] px-3 py-1.5 text-xs shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Siteye Dön</span>
              </button>
              <div className="flex items-center gap-1.5 min-w-0">
                <ShieldCheck className="w-5 h-5 text-[#0dbbd8] shrink-0" />
                <h1 className="font-display text-base sm:text-xl font-bold text-[#0d223b] truncate">
                  <span className="sm:hidden">Jupki Admin</span>
                  <span className="hidden sm:inline">Jupki Admin Paneli</span>
                </h1>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void signOutUser()}
              className="lg:hidden p-2 rounded-full bg-[#f4fafc] hover:bg-[#e5f3f8] text-[#4b6b8f] cursor-pointer shrink-0"
              title="Çıkış"
              aria-label="Çıkış"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto bg-[#eff8fb] rounded-2xl sm:rounded-full p-1 gap-1">
              {(
                [
                  { id: 'analytics', label: 'Grafikler', fullLabel: 'Grafikler & Raporlar', icon: BarChart3 },
                  { id: 'games', label: 'Oyunlar', fullLabel: `Oyunlar (${allPortalGames.length})`, icon: Gamepad2 },
                  { id: 'settings', label: 'Ayarlar', fullLabel: 'Ayarlar', icon: Settings },
                ] as const
              ).map(({ id, label, fullLabel, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-extrabold cursor-pointer transition min-w-0 ${
                    activeTab === id
                      ? 'bg-[#0dbbd8] text-white shadow-sm'
                      : 'text-[#395d80] hover:bg-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate sm:hidden">{label}</span>
                  <span className="hidden sm:inline whitespace-nowrap">{fullLabel}</span>
                </button>
              ))}
            </div>

            <div className="hidden lg:flex items-center gap-2 bg-[#f4fafc] rounded-full pl-3 pr-1.5 py-1 shrink-0">
              <span className="text-xs font-bold text-[#4a6d8f] max-w-[180px] truncate">{user.email}</span>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="p-1.5 rounded-full hover:bg-white text-[#4b6b8f] cursor-pointer"
                title="Çıkış"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>

        {toast && (
          <div className="mb-4 bg-[#0d223b] text-white rounded-2xl px-4 py-2.5 text-xs font-bold flex items-center gap-2 shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-[#2dd4bf] shrink-0" />
            <span className="break-words">{toast}</span>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-4 sm:space-y-5">
            {/* LIVE REAL-TIME CONCURRENT VISITOR COUNTER BANNER */}
            <section className="bg-gradient-to-r from-[#082038] via-[#0c2d4d] to-[#0b4b6b] text-white rounded-3xl p-4 sm:p-5 shadow-xl overflow-hidden flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <div className="relative flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/10 shrink-0">
                  <span className="absolute inline-flex h-4 w-4 rounded-full bg-[#34d399] opacity-75 animate-ping" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-[#10b981]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest bg-[#10b981]/20 text-[#6ee7b7] px-2.5 py-0.5 rounded-full">
                      CANLI
                    </span>
                    <span className="text-xs font-bold text-[#9bc5e3]">
                      Şu An Sitedeki Anlık Ziyaretçi
                    </span>
                  </div>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5 mt-1">
                    <span className="font-display text-3xl sm:text-4xl font-bold text-white leading-none">
                      {liveSummary.total}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[#c6e5fa]">
                      <span className="bg-white/10 px-2.5 py-0.5 rounded-full">Mobil: {liveSummary.mobile}</span>
                      <span className="bg-white/10 px-2.5 py-0.5 rounded-full">Masaüstü: {liveSummary.desktop}</span>
                      <span className="bg-white/10 px-2.5 py-0.5 rounded-full">TR: {liveSummary.tr}</span>
                      <span className="bg-white/10 px-2.5 py-0.5 rounded-full">Yurt Dışı: {liveSummary.global}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                {liveSummary.pages.length === 0 ? (
                  <span className="text-xs font-semibold text-[#9bc5e3] bg-white/10 px-3 py-1.5 rounded-full">
                    Aktif oyun sekmeleri bekleniyor...
                  </span>
                ) : (
                  liveSummary.pages.map(([title, cnt]) => (
                    <span
                      key={title}
                      className="text-xs font-extrabold bg-white/12 text-white px-3 py-1.5 rounded-full border border-white/10 max-w-full truncate"
                    >
                      {title} <span className="text-[#ffe03b] ml-1">({cnt})</span>
                    </span>
                  ))
                )}
              </div>
            </section>

            {/* FILTER BAR: GRANULARITY + DATE PICKERS + QUICK PRESETS */}
            <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg space-y-3.5 overflow-hidden">
              <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
                {/* Daily / Weekly / Monthly Switcher */}
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="text-xs font-extrabold text-[#5a7fa6] uppercase tracking-wider shrink-0">
                    Görünüm:
                  </span>
                  <div className="grid grid-cols-3 sm:inline-flex flex-1 sm:flex-none bg-[#eff8fb] rounded-full p-1 gap-1">
                    {(
                      [
                        { id: 'daily', label: 'Günlük' },
                        { id: 'weekly', label: 'Haftalık' },
                        { id: 'monthly', label: 'Aylık' },
                      ] as { id: Granularity; label: string }[]
                    ).map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          setGranularity(g.id);
                          setHoveredIdx(null);
                        }}
                        className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition text-center ${
                          granularity === g.id
                            ? 'bg-[#0d223b] text-white shadow-sm'
                            : 'text-[#3a5c7e] hover:bg-white'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date Pickers + CSV */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center gap-2 min-w-0">
                  <label className="flex items-center justify-between gap-2 bg-[#eff8fb] border border-[#d6ecf5] rounded-2xl px-3 py-2 text-xs font-bold text-[#0d223b] min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-[#5a7fa6] shrink-0">
                      <Calendar className="w-3.5 h-3.5 text-[#0ca6c2]" />
                      <span>Başlangıç</span>
                    </span>
                    <input
                      type="date"
                      value={startDate}
                      max={today}
                      onChange={(e) => e.target.value && setStartDate(e.target.value)}
                      className="min-w-0 max-w-full bg-transparent font-extrabold text-[#0d223b] outline-none cursor-pointer text-right"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 bg-[#eff8fb] border border-[#d6ecf5] rounded-2xl px-3 py-2 text-xs font-bold text-[#0d223b] min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-[#5a7fa6] shrink-0">
                      <Calendar className="w-3.5 h-3.5 text-[#0ca6c2]" />
                      <span>Bitiş</span>
                    </span>
                    <input
                      type="date"
                      value={endDate}
                      max={today}
                      onChange={(e) => e.target.value && setEndDate(e.target.value)}
                      className="min-w-0 max-w-full bg-transparent font-extrabold text-[#0d223b] outline-none cursor-pointer text-right"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="sm:col-span-2 lg:col-span-1 btn-jupki bg-[#ffe03b] hover:bg-[#ffd60a] text-[#0d223b] px-4 py-2 text-xs w-full lg:w-auto"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV İndir</span>
                  </button>
                </div>
              </div>

              {/* Quick Date Presets */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-[#eef6fa]">
                <span className="text-[11px] font-extrabold text-[#6b8fb3] mr-1">Hızlı Tarih:</span>
                {(
                  [
                    { id: 'today', label: 'Bugün' },
                    { id: '7d', label: 'Son 7 Gün' },
                    { id: '30d', label: 'Son 30 Gün' },
                    { id: '90d', label: 'Son 90 Gün' },
                    { id: 'month', label: 'Bu Ay' },
                    { id: 'year', label: 'Bu Yıl' },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.id)}
                    className="px-3 py-1 rounded-full bg-[#f3f9fc] hover:bg-[#dff4fa] text-[#17406b] text-[11px] font-extrabold cursor-pointer transition"
                  >
                    {p.label}
                  </button>
                ))}
                <span className="w-full sm:w-auto sm:ml-auto text-[11px] font-bold text-[#6b8fb3] pt-1 sm:pt-0">
                  Aralık: {safeStart} → {safeEnd} ({combinedBuckets.length}{' '}
                  {granularity === 'daily' ? 'gün' : granularity === 'weekly' ? 'hafta' : 'ay'})
                </span>
              </div>
            </section>

            {/* 4 KPI CARDS */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
              <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg min-w-0 overflow-hidden flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="text-[10px] sm:text-xs font-extrabold text-[#5a7fa6] truncate">
                    TOPLAM ZİYARET
                  </span>
                  <TrendingUp className="w-4 h-4 text-[#0dbbd8] shrink-0" />
                </div>
                <div className="font-display text-xl sm:text-3xl font-bold text-[#0d223b] truncate">
                  {kpis.visits.toLocaleString('tr-TR')}
                </div>
                <div className="text-[11px] font-bold text-[#6b8fb3] mt-1 truncate">
                  Seçili tarih aralığı
                </div>
              </div>

              <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg min-w-0 overflow-hidden flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="text-[10px] sm:text-xs font-extrabold text-[#5a7fa6] truncate">
                    OYUN OYNANMA
                  </span>
                  <Gamepad2 className="w-4 h-4 text-[#f59e0b] shrink-0" />
                </div>
                <div className="font-display text-xl sm:text-3xl font-bold text-[#0d223b] truncate">
                  {kpis.plays.toLocaleString('tr-TR')}
                </div>
                <div className="text-[11px] font-bold text-[#6b8fb3] mt-1 truncate">
                  Toplam favori: {favoritesCount}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg min-w-0 overflow-hidden flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="text-[10px] sm:text-xs font-extrabold text-[#5a7fa6] truncate">
                    REKLAM &amp; GELİR
                  </span>
                  <Sparkles className="w-4 h-4 text-[#10b981] shrink-0" />
                </div>
                <div className="font-display text-xl sm:text-3xl font-bold text-[#059669] truncate">
                  ${kpis.revenueUsd.toFixed(2)}
                </div>
                <div className="text-[11px] font-bold text-[#6b8fb3] mt-1 truncate">
                  {kpis.impressions.toLocaleString('tr-TR')} gösterim
                </div>
              </div>

              <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg min-w-0 overflow-hidden flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="text-[10px] sm:text-xs font-extrabold text-[#5a7fa6] truncate">
                    MOBİL / TÜRKİYE
                  </span>
                  <Smartphone className="w-4 h-4 text-[#6366f1] shrink-0" />
                </div>
                <div className="font-display text-xl sm:text-3xl font-bold text-[#0d223b] truncate">
                  %{kpis.mobileRatio} / %{kpis.trRatio}
                </div>
                <div className="text-[11px] font-bold text-[#6b8fb3] mt-1 truncate">
                  Yurt dışı: %{Math.max(0, 100 - kpis.trRatio)}
                </div>
              </div>
            </section>

            {/* MAIN INTERACTIVE CHART */}
            <section className="bg-white rounded-3xl p-4 sm:p-6 shadow-lg overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
                <div className="min-w-0">
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#0d223b]">
                    {granularity === 'daily'
                      ? 'Günlük Performans Grafiği'
                      : granularity === 'weekly'
                        ? 'Haftalık Performans Grafiği'
                        : 'Aylık Performans Grafiği'}
                  </h2>
                  <p className="text-xs font-semibold text-[#6082a5]">
                    {loadingData
                      ? 'Canlı veriler yükleniyor...'
                      : 'Noktalara dokunarak veya üzerine gelerek detayları görebilirsin.'}
                  </p>
                </div>

                <div className="grid grid-cols-3 sm:inline-flex w-full md:w-auto bg-[#eff8fb] rounded-2xl sm:rounded-full p-1 gap-1">
                  {(
                    [
                      { id: 'traffic', label: 'Ziyaret & Oynanma', short: 'Trafik' },
                      { id: 'impressions', label: 'Reklam Gösterimi', short: 'Reklam' },
                      { id: 'revenue', label: 'Gelir ($)', short: 'Gelir ($)' },
                    ] as { id: ChartMetric; label: string; short: string }[]
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setChartMetric(m.id)}
                      className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-xl sm:rounded-full text-[11px] font-extrabold cursor-pointer transition text-center ${
                        chartMetric === m.id
                          ? 'bg-[#0dbbd8] text-white shadow-sm'
                          : 'text-[#3a5c7e] hover:bg-white'
                      }`}
                    >
                      <span className="sm:hidden">{m.short}</span>
                      <span className="hidden sm:inline">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative w-full overflow-x-auto pb-1">
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full min-w-[520px] h-auto select-none block"
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <defs>
                    <linearGradient id="jupkiAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor={chartMetric === 'revenue' ? '#10b981' : '#0dbbd8'}
                        stopOpacity="0.34"
                      />
                      <stop
                        offset="100%"
                        stopColor={chartMetric === 'revenue' ? '#10b981' : '#0dbbd8'}
                        stopOpacity="0.02"
                      />
                    </linearGradient>
                  </defs>

                  {/* Horizontal gridlines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                    const y = padT + plotH * (1 - ratio);
                    const val = maxVal * ratio;
                    const txt =
                      chartMetric === 'revenue'
                        ? `$${val.toFixed(val < 10 ? 1 : 0)}`
                        : Math.round(val).toLocaleString('tr-TR');
                    return (
                      <g key={ratio}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={chartW - padR}
                          y2={y}
                          stroke="#e6f1f7"
                          strokeWidth="1"
                        />
                        <text
                          x={padL - 8}
                          y={y + 4}
                          textAnchor="end"
                          fontSize="10"
                          fontWeight="700"
                          fill="#7395b8"
                        >
                          {txt}
                        </text>
                      </g>
                    );
                  })}

                  {/* Secondary Plays bars when in traffic mode */}
                  {chartMetric === 'traffic' &&
                    combinedBuckets.map((b, i) => {
                      const h = (b.plays / maxVal) * plotH;
                      return (
                        <rect
                          key={`bar-${b.key}`}
                          x={xAt(i) - barWidth / 2}
                          y={padT + plotH - h}
                          width={barWidth}
                          height={Math.max(0, h)}
                          rx="4"
                          fill="#ffe03b"
                          opacity={hoveredIdx === i ? 1 : 0.82}
                        />
                      );
                    })}

                  {/* Area + Line */}
                  {areaPath && <path d={areaPath} fill="url(#jupkiAreaGrad)" />}
                  {linePath && (
                    <path
                      d={linePath}
                      fill="none"
                      stroke={chartMetric === 'revenue' ? '#059669' : '#0dbbd8'}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Data points + X axis labels + hit targets */}
                  {combinedBuckets.map((b, i) => {
                    const cx = xAt(i);
                    const cy = yAt(getPrimaryVal(b));
                    const isHover = hoveredIdx === i;
                    return (
                      <g
                        key={b.key}
                        onMouseEnter={() => setHoveredIdx(i)}
                        onClick={() => setHoveredIdx(i)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={cx - Math.max(12, stepX / 2)}
                          y={padT}
                          width={Math.max(24, stepX)}
                          height={plotH + padB}
                          fill="transparent"
                        />
                        {isHover && (
                          <line
                            x1={cx}
                            y1={padT}
                            x2={cx}
                            y2={padT + plotH}
                            stroke="#0d223b"
                            strokeOpacity="0.2"
                            strokeDasharray="4 4"
                          />
                        )}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isHover ? 6 : count <= 31 ? 3.5 : 2.5}
                          fill={chartMetric === 'revenue' ? '#059669' : '#0dbbd8'}
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                        {(i % labelSkip === 0 || i === count - 1) && (
                          <text
                            x={cx}
                            y={chartH - 12}
                            textAnchor="middle"
                            fontSize="10"
                            fontWeight="700"
                            fill="#5d7fa3"
                          >
                            {b.label}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Hover Tooltip (kept outside horizontal scroll) */}
              {hoveredIdx !== null && combinedBuckets[hoveredIdx] && (
                <div className="mt-2 bg-[#0d223b] text-white rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold shadow-lg">
                  <span className="text-[#ffe03b] font-extrabold">
                    {combinedBuckets[hoveredIdx].label}
                  </span>
                  <span>Ziyaret: {combinedBuckets[hoveredIdx].visits.toLocaleString('tr-TR')}</span>
                  <span>Oynanma: {combinedBuckets[hoveredIdx].plays.toLocaleString('tr-TR')}</span>
                  <span>
                    Gösterim: {combinedBuckets[hoveredIdx].impressions.toLocaleString('tr-TR')}
                  </span>
                  <span className="text-[#34d399]">
                    Gelir: ${combinedBuckets[hoveredIdx].revenueUsd.toFixed(2)}
                  </span>
                </div>
              )}

              {/* Chart Legend */}
              <div className="flex flex-wrap items-center gap-4 mt-3 text-xs font-bold text-[#537496]">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ background: chartMetric === 'revenue' ? '#059669' : '#0dbbd8' }}
                  />
                  {chartMetric === 'revenue'
                    ? 'Gelir ($)'
                    : chartMetric === 'impressions'
                      ? 'Reklam Gösterimi'
                      : 'Ziyaret'}
                </span>
                {chartMetric === 'traffic' && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-[#ffe03b]" />
                    Oyun Oynanma
                  </span>
                )}
              </div>
            </section>

            {/* TWO-COLUMN ROW: TOP GAMES + DAILY DATA ENTRY */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
              {/* Top Played Games & Language Breakdown */}
              <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg space-y-5 min-w-0 overflow-hidden">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0d223b] mb-3">
                    En Çok Oynanan Oyunlar (Canlı)
                  </h3>
                  {topGames.length === 0 ? (
                    <p className="text-xs font-semibold text-[#6a8cb0] bg-[#f4fafc] rounded-2xl p-4 leading-relaxed">
                      Seçili tarih aralığında henüz canlı oyun oynanma kaydı yok. Ziyaretçiler oyun
                      açtıkça bu liste otomatik dolacak.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {topGames.map((g, idx) => {
                        const pct = Math.max(8, Math.round((g.count / topGames[0].count) * 100));
                        return (
                          <div key={g.id} className="min-w-0">
                            <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0d223b] mb-1">
                              <span className="truncate min-w-0">
                                {idx + 1}. {g.title}
                              </span>
                              <span className="text-[#0b8da3] shrink-0">{g.count} oynanma</span>
                            </div>
                            <div className="h-2 bg-[#edf7fb] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#0dbbd8] rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {langBreakdown.length > 0 && (
                  <div className="pt-4 border-t border-[#eef6fa]">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#5a7fa6] uppercase mb-2.5">
                      <Globe className="w-3.5 h-3.5 text-[#0dbbd8]" />
                      <span>Dil Dağılımı</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {langBreakdown.map(([code, cnt]) => (
                        <span
                          key={code}
                          className="px-3 py-1 rounded-full bg-[#eff8fb] text-[#0d223b] text-xs font-extrabold"
                        >
                          {code}: {cnt}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick External Dashboards */}
                <div className="pt-4 border-t border-[#eef6fa]">
                  <div className="text-xs font-extrabold text-[#5a7fa6] uppercase mb-2.5">
                    Bağlı Google &amp; Reklam Panelleri
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href="https://analytics.google.com/analytics/web/#/p571733096/realtime/overview"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-jupki bg-[#eef8fb] text-[#0b8da3] px-3 py-1.5 text-xs max-w-full"
                    >
                      <span className="truncate">Google Analytics 4</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                    <a
                      href="https://search.google.com/search-console?resource_id=https%3A%2F%2Fjupki.com%2F"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-jupki bg-[#eef8fb] text-[#0b8da3] px-3 py-1.5 text-xs max-w-full"
                    >
                      <span className="truncate">Search Console</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                    <a
                      href="https://gamemonetize.com/account/websites"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-jupki bg-[#fff7d6] text-[#92400e] px-3 py-1.5 text-xs max-w-full"
                    >
                      <span className="truncate">GameMonetize</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Daily GA4 + GameMonetize Revenue Logger */}
              <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg min-w-0 overflow-hidden">
                <h3 className="font-display text-base font-bold text-[#0d223b] mb-1">
                  Günlük GA4 / GameMonetize Verisi Kaydet
                </h3>
                <p className="text-xs font-semibold text-[#6082a5] mb-4 leading-relaxed">
                  Google Analytics ve GameMonetize raporundaki günlük rakamları buraya kaydederek
                  günlük / haftalık / aylık grafiklerde tek ekranda takip et.
                </p>

                <form onSubmit={(e) => void handleSaveDailyMetric(e)} className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    <label className="block col-span-2 sm:col-span-1 min-w-0">
                      <span className="block text-[11px] font-extrabold text-[#5a7fa6]">Tarih</span>
                      <input
                        type="date"
                        required
                        value={entryDay}
                        max={today}
                        onChange={(e) => setEntryDay(e.target.value)}
                        className="mt-1 w-full min-w-0 max-w-full bg-[#f4fafc] border border-[#d6ecf5] rounded-xl px-2.5 py-2 text-xs font-extrabold text-[#0d223b] outline-none"
                      />
                    </label>
                    <label className="block min-w-0">
                      <span className="block text-[11px] font-extrabold text-[#5a7fa6]">Ziyaretçi</span>
                      <input
                        type="number"
                        min={0}
                        value={entryVisits}
                        onChange={(e) => setEntryVisits(e.target.value)}
                        className="mt-1 w-full min-w-0 bg-[#f4fafc] border border-[#d6ecf5] rounded-xl px-2.5 py-2 text-xs font-extrabold text-[#0d223b] outline-none"
                      />
                    </label>
                    <label className="block min-w-0">
                      <span className="block text-[11px] font-extrabold text-[#5a7fa6]">Oyun Oynanma</span>
                      <input
                        type="number"
                        min={0}
                        value={entryPlays}
                        onChange={(e) => setEntryPlays(e.target.value)}
                        className="mt-1 w-full min-w-0 bg-[#f4fafc] border border-[#d6ecf5] rounded-xl px-2.5 py-2 text-xs font-extrabold text-[#0d223b] outline-none"
                      />
                    </label>
                    <label className="block min-w-0">
                      <span className="block text-[11px] font-extrabold text-[#5a7fa6]">
                        Reklam Gösterimi
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={entryImpressions}
                        onChange={(e) => setEntryImpressions(e.target.value)}
                        className="mt-1 w-full min-w-0 bg-[#f4fafc] border border-[#d6ecf5] rounded-xl px-2.5 py-2 text-xs font-extrabold text-[#0d223b] outline-none"
                      />
                    </label>
                    <label className="block min-w-0">
                      <span className="block text-[11px] font-extrabold text-[#5a7fa6]">Gelir ($)</span>
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        value={entryRevenue}
                        onChange={(e) => setEntryRevenue(e.target.value)}
                        className="mt-1 w-full min-w-0 bg-[#f4fafc] border border-[#d6ecf5] rounded-xl px-2.5 py-2 text-xs font-extrabold text-[#059669] outline-none"
                      />
                    </label>
                    <div className="col-span-2 sm:col-span-1 min-w-0">
                      <span className="block text-[11px] font-extrabold text-[#5a7fa6]">
                        Mobil % / TR %
                      </span>
                      <div className="mt-1 grid grid-cols-2 gap-1.5">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={entryMobilePct}
                          onChange={(e) => setEntryMobilePct(e.target.value)}
                          className="w-full min-w-0 bg-[#f4fafc] border border-[#d6ecf5] rounded-xl px-2 py-2 text-xs font-extrabold text-[#0d223b] outline-none"
                          title="Mobil %"
                          aria-label="Mobil yüzde"
                        />
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={entryTrPct}
                          onChange={(e) => setEntryTrPct(e.target.value)}
                          className="w-full min-w-0 bg-[#f4fafc] border border-[#d6ecf5] rounded-xl px-2 py-2 text-xs font-extrabold text-[#0d223b] outline-none"
                          title="Türkiye %"
                          aria-label="Türkiye yüzde"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={entryNote}
                      onChange={(e) => setEntryNote(e.target.value)}
                      placeholder="Not (isteğe bağlı, örn: Yeni SEO yayını)"
                      className="w-full sm:flex-1 min-w-0 bg-[#f4fafc] border border-[#d6ecf5] rounded-xl px-3 py-2 text-xs font-bold text-[#0d223b] outline-none"
                    />
                    <button
                      type="submit"
                      disabled={savingMetric}
                      className="btn-jupki bg-[#0dbbd8] hover:bg-[#0aa7c2] text-white px-5 py-2.5 sm:py-2 text-xs shadow-sm disabled:opacity-60 w-full sm:w-auto shrink-0"
                    >
                      {savingMetric ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Save className="w-3.5 h-3.5" />
                      )}
                      <span>Kaydet</span>
                    </button>
                  </div>
                </form>

                {/* Saved Daily Records Table */}
                {dailyMetrics.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-[#eef6fa] max-h-48 overflow-auto">
                    <table className="w-full min-w-[320px] text-left text-xs">
                      <thead>
                        <tr className="text-[10px] font-extrabold text-[#6b8fb3] uppercase">
                          <th className="py-1 pr-2">Tarih</th>
                          <th className="py-1 pr-2">Ziyaret</th>
                          <th className="py-1 pr-2">Oynanma</th>
                          <th className="py-1 pr-2">Gelir</th>
                          <th className="py-1 text-right">Sil</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f0f7fb]">
                        {dailyMetrics.slice(0, 15).map((m) => (
                          <tr
                            key={m.day}
                            className="hover:bg-[#f6fbfd] cursor-pointer"
                            onClick={() => setEntryDay(m.day)}
                          >
                            <td className="py-1.5 pr-2 font-extrabold text-[#0d223b] whitespace-nowrap">{m.day}</td>
                            <td className="py-1.5 pr-2 font-bold text-[#45678a]">{m.visits}</td>
                            <td className="py-1.5 pr-2 font-bold text-[#45678a]">{m.plays}</td>
                            <td className="py-1.5 pr-2 font-extrabold text-[#059669]">
                              ${(m.revenueCents / 100).toFixed(2)}
                            </td>
                            <td className="py-1.5 text-right">
                              <button
                                type="button"
                                onClick={(ev) => {
                                  ev.stopPropagation();
                                  void handleDeleteDailyMetric(m.day);
                                }}
                                className="text-[#d61c5c] hover:opacity-75 p-1 cursor-pointer"
                                title="Sil"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: GAME MANAGEMENT */}
        {activeTab === 'games' && (
          <div className="space-y-5">
            {/* Fetch & Pin from GameMonetize Live Feed */}
            <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold text-[#0d223b]">
                    GameMonetize Canlı Katalogdan Vitrine Oyun Ekle
                  </h2>
                  <p className="text-xs font-semibold text-[#6082a5]">
                    Beğendiğin oyunları tek tıkla ana sayfa vitrinine sabitleyebilirsin.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={gmLoading}
                  onClick={() => void handleFetchGameMonetizeCatalog(gmPage + 1)}
                  className="btn-jupki bg-[#0dbbd8] hover:bg-[#0aa7c2] text-white px-4 py-2 text-xs shrink-0"
                >
                  {gmLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>{gmFeed.length ? `Sonraki Sayfa (${gmPage + 1})` : 'Oyunları Getir'}</span>
                </button>
              </div>

              {gmFeed.length > 0 && (
                <>
                  <div className="flex items-center gap-2 bg-[#eff8fb] rounded-full px-3.5 py-2 mb-4 w-full sm:max-w-sm">
                    <Search className="w-4 h-4 text-[#0ca6c2] shrink-0" />
                    <input
                      type="text"
                      value={gmSearch}
                      onChange={(e) => setGmSearch(e.target.value)}
                      placeholder="Gelen oyunlarda ara..."
                      className="w-full min-w-0 bg-transparent text-xs font-bold text-[#0d223b] outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-h-96 overflow-y-auto pr-1">
                    {filteredGmFeed.map((g) => {
                      const alreadyPinned = allPortalGames.some((x) => x.id === g.id);
                      return (
                        <div
                          key={g.id}
                          className="flex items-center gap-2.5 bg-[#f5fafc] rounded-2xl p-2 border border-[#e3f1f7] min-w-0"
                        >
                          <img
                            src={g.coverUrl}
                            alt={g.title}
                            className="w-12 h-12 rounded-xl object-cover shrink-0"
                            onError={(e) => {
                              if (g.bannerUrl && e.currentTarget.src !== g.bannerUrl) {
                                e.currentTarget.src = g.bannerUrl;
                              } else {
                                setBrokenFeedIds((prev) => {
                                  if (prev.has(g.id)) return prev;
                                  const next = new Set(prev);
                                  next.add(g.id);
                                  return next;
                                });
                              }
                            }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-extrabold text-[#0d223b] truncate">
                              {g.title}
                            </div>
                            <div className="text-[10px] font-bold text-[#6b8fb3] uppercase truncate">
                              {g.categories[0]}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={alreadyPinned}
                            onClick={() => void handlePinGameToShowcase(g, 'tile-1x1')}
                            className={`px-2.5 py-1.5 rounded-full text-[11px] font-extrabold shrink-0 cursor-pointer ${
                              alreadyPinned
                                ? 'bg-[#e6f5ee] text-[#059669]'
                                : 'bg-[#ffe03b] hover:bg-[#ffd60a] text-[#0d223b]'
                            }`}
                          >
                            {alreadyPinned ? 'Vitrinde' : (
                              <span className="inline-flex items-center gap-0.5">
                                <Plus className="w-3 h-3" /> Ekle
                              </span>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </section>

            {/* Current Showcase Games (Hide/Show/Remove) */}
            <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="font-display text-base font-bold text-[#0d223b]">
                  Mevcut Vitrin Oyunları ({allPortalGames.length})
                </h2>
                <div className="flex items-center gap-2 bg-[#eff8fb] rounded-full px-3.5 py-2 w-full sm:w-64">
                  <Search className="w-4 h-4 text-[#0ca6c2] shrink-0" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Vitrin oyunlarında ara..."
                    className="w-full min-w-0 bg-transparent text-xs font-bold text-[#0d223b] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredCatalogGames.map((g) => {
                  const isHidden = portalConfig.hiddenIds.includes(g.id);
                  const isCustom = customGames.some((c) => c.id === g.id);
                  return (
                    <div
                      key={g.id}
                      className={`flex items-center gap-3 rounded-2xl p-2.5 border min-w-0 ${
                        isHidden
                          ? 'bg-[#fff5f7] border-[#ffd6e0] opacity-75'
                          : 'bg-[#f6fbfd] border-[#e3f1f7]'
                      }`}
                    >
                      <img
                        src={g.coverUrl}
                        alt={g.title}
                        onError={(e) => {
                          if (g.bannerUrl && e.currentTarget.src !== g.bannerUrl) {
                            e.currentTarget.src = g.bannerUrl;
                          } else if (!e.currentTarget.src.endsWith('/icon-512.png')) {
                            e.currentTarget.src = '/icon-512.png';
                          }
                        }}
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-extrabold text-[#0d223b] truncate">
                          {g.title}
                        </div>
                        <div className="text-[10px] font-bold text-[#6082a5] truncate">
                          {isCustom ? 'Admin Ekledi · ' : ''}
                          {g.categories.join(' · ')}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleToggleHideGame(g.id)}
                        className={`p-2 rounded-full cursor-pointer shrink-0 ${
                          isHidden
                            ? 'bg-[#ffe8ef] text-[#d61c5c]'
                            : 'bg-white text-[#0b8da3] shadow-sm'
                        }`}
                        title={isHidden ? 'Göster' : 'Gizle'}
                      >
                        {isHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => void handleRemoveCustomGame(g.id)}
                          className="p-2 rounded-full bg-[#ffe8ef] text-[#d61c5c] cursor-pointer shrink-0"
                          title="Kaldır"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: SITE & GOOGLE SETTINGS */}
        {activeTab === 'settings' && (
          <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-lg max-w-2xl space-y-5 overflow-hidden">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0d223b] mb-1">
                Site &amp; Gelir Ayarları
              </h2>
              <p className="text-xs font-semibold text-[#6082a5]">
                Burada yaptığın değişiklikler anında jupki.com üzerinde canlı olarak yansır.
              </p>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="text-xs font-extrabold text-[#0d223b]">
                  Üst Duyuru Bandı (Boş bırakılırsa gizlenir)
                </span>
                <input
                  type="text"
                  maxLength={180}
                  value={announcementInput}
                  onChange={(e) => setAnnouncementInput(e.target.value)}
                  placeholder="Örn: Yeni 3D yarış oyunları eklendi!"
                  className="mt-1.5 w-full min-w-0 bg-[#f4fafc] border border-[#d6ecf5] rounded-2xl px-4 py-2.5 text-sm font-bold text-[#0d223b] outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#0d223b]">
                  Tahmini Reklam RPM Değeri ($ / 1.000 Gösterim)
                </span>
                <input
                  type="number"
                  step="0.10"
                  min={0}
                  max={100}
                  value={rpmInput}
                  onChange={(e) => setRpmInput(e.target.value)}
                  className="mt-1.5 w-full sm:w-44 bg-[#f4fafc] border border-[#d6ecf5] rounded-2xl px-4 py-2.5 text-sm font-extrabold text-[#059669] outline-none"
                />
                <p className="text-[11px] font-semibold text-[#6b8fb3] mt-1">
                  Günlük gelir girilmeyen günlerde grafik tahmini bu RPM üzerinden hesaplanır.
                </p>
              </label>

              <button
                type="button"
                disabled={savingConfig}
                onClick={() => void handleSavePortalConfig()}
                className="btn-jupki bg-[#0dbbd8] hover:bg-[#0aa7c2] text-white px-5 py-2.5 text-xs shadow-md w-full sm:w-auto"
              >
                {savingConfig ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Ayarları Kaydet</span>
              </button>
            </div>

            <div className="pt-5 border-t border-[#eef6fa] space-y-2 text-xs font-bold text-[#4a6d8f] break-words">
              <div className="text-[#0d223b] font-extrabold">Aktif Entegrasyonlar</div>
              <div>• Google Analytics 4: <span className="text-[#059669]">G-MS96CK4PVM (Aktif)</span></div>
              <div>• Google Search Console: <span className="text-[#059669]">Doğrulandı · 41 HTTP 200 URL</span></div>
              <div>• GameMonetize ads.txt: <a href="/ads.txt" target="_blank" rel="noreferrer" className="text-[#0b8da3] underline">jupki.com/ads.txt</a></div>
              <div>• XML Site Haritası: <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="text-[#0b8da3] underline">jupki.com/sitemap.xml</a></div>
              <div>• Yetkili Admin Hesapları: {ADMIN_EMAILS.join(', ')}</div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
