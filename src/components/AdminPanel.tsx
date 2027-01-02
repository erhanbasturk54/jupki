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
  Flag,
  Gamepad2,
  Globe,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Plus,
  Radio,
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
import aiCatalogRaw from '../games/aiCatalog.json';
const AI_STUDIO_GAMES: StudioGame[] = aiCatalogRaw as StudioGame[];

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

function formatFullTrDate(ymd: string): string {
  if (!ymd || !ymd.includes('-')) return ymd;
  const [y, m, d] = ymd.split('-').map(Number);
  return `${d} ${TR_MONTHS[(m - 1) % 12]} ${y}`;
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
  const [startDate, setStartDate] = useState<string>(() => addDays(formatYMD(new Date()), -6));
  const [endDate, setEndDate] = useState<string>(() => formatYMD(new Date()));
  const [draftStart, setDraftStart] = useState<string>(() => addDays(formatYMD(new Date()), -6));
  const [draftEnd, setDraftEnd] = useState<string>(() => formatYMD(new Date()));
  const [customRangeActive, setCustomRangeActive] = useState<boolean>(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const [playEvents, setPlayEvents] = useState<PlayEventDoc[]>([]);
  const [dailyMetrics, setDailyMetrics] = useState<DailyMetricDoc[]>([]);
  const [favoritesCount, setFavoritesCount] = useState<number>(0);
  const [liveSessions, setLiveSessions] = useState<
    { id: string; page: string; gameTitle: string; lang: string; device: 'mobile' | 'desktop'; lastSeen: number }[]
  >([]);
  const [reportedGames, setReportedGames] = useState<
    { id: string; gameId: string; gameTitle: string; slug: string; reason: string; device: string; lang: string; createdAt: number }[]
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
  const [gmPage, setGmPage] = useState(0);
  const [gmLoading, setGmLoading] = useState(false);
  const [brokenFeedIds, setBrokenFeedIds] = useState<Set<string>>(() => new Set());
  const [gmSearch, setGmSearch] = useState('');
  const [gmSkippedCount, setGmSkippedCount] = useState(0);
  const [catalogSearch, setCatalogSearch] = useState('');

  // Portal settings form
  const [announcementInput, setAnnouncementInput] = useState(portalConfig.announcement);
  const [rpmInput, setRpmInput] = useState((portalConfig.rpmCents / 100).toFixed(2));
  const [savingConfig, setSavingConfig] = useState(false);

  useEffect(() => {
    setAnnouncementInput(portalConfig.announcement);
    setRpmInput((portalConfig.rpmCents / 100).toFixed(2));
  }, [portalConfig.announcement, portalConfig.rpmCents]);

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

    const unsubReports = onSnapshot(
      collection(db, 'game_reports'),
      (snap) => {
        const list: { id: string; gameId: string; gameTitle: string; slug: string; reason: string; device: string; lang: string; createdAt: number }[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (typeof data.gameId === 'string') {
            list.push({
              id: d.id,
              gameId: data.gameId,
              gameTitle: String(data.gameTitle || data.gameId),
              slug: String(data.slug || ''),
              reason: String(data.reason || 'Sorun bildirildi'),
              device: String(data.device || 'desktop'),
              lang: String(data.lang || 'tr'),
              createdAt: Number(data.createdAt || 0),
            });
          }
        });
        list.sort((a, b) => b.createdAt - a.createdAt);
        setReportedGames(list);
      },
      () => { /* ignore */ }
    );

    const clock = window.setInterval(() => setNowMs(Date.now()), 10000);

    return () => {
      unsubPlays();
      unsubDaily();
      unsubFavs();
      unsubLive();
      unsubReports();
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

  // Switch chart view via Günlük / Haftalık / Aylık cards
  function selectViewMode(mode: Granularity) {
    const end = formatYMD(new Date());
    setGranularity(mode);
    setCustomRangeActive(false);
    setHoveredIdx(null);
    setEndDate(end);
    setDraftEnd(end);
    if (mode === 'daily') {
      const start = addDays(end, -6);
      setStartDate(start);
      setDraftStart(start);
    } else if (mode === 'weekly') {
      const start = addDays(end, -55); // last 8 weeks
      setStartDate(start);
      setDraftStart(start);
    } else {
      const now = new Date();
      const startDt = new Date(now.getFullYear(), now.getMonth() - 5, 1); // last 6 months
      const start = formatYMD(startDt);
      setStartDate(start);
      setDraftStart(start);
    }
  }

  function handleQueryDateRange(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const s = draftStart <= draftEnd ? draftStart : draftEnd;
    const en = draftStart <= draftEnd ? draftEnd : draftStart;
    setStartDate(s);
    setEndDate(en);
    setDraftStart(s);
    setDraftEnd(en);
    setGranularity('daily');
    setCustomRangeActive(true);
    setHoveredIdx(null);
  }

  // Normalized safe range
  const safeStart = startDate <= endDate ? startDate : endDate;
  const safeEnd = startDate <= endDate ? endDate : startDate;

  // Unified daily visitor lookup combining live_sessions, play_events, and daily_metrics
  const visitorData = useMemo(() => {
    const dailyByDay = new Map<string, DailyMetricDoc>();
    for (const m of dailyMetrics) dailyByDay.set(m.day, m);

    const uniqueDevicesByDay = new Map<string, Set<string>>();
    const playsByDay = new Map<string, number>();

    const addDevice = (day: string, uid: string) => {
      if (!day || !uid) return;
      let set = uniqueDevicesByDay.get(day);
      if (!set) {
        set = new Set<string>();
        uniqueDevicesByDay.set(day, set);
      }
      set.add(uid);
    };

    for (const s of liveSessions) {
      if (s.lastSeen > 0) {
        addDevice(formatYMD(new Date(s.lastSeen)), s.id);
      }
    }

    for (const e of playEvents) {
      playsByDay.set(e.day, (playsByDay.get(e.day) || 0) + 1);
      addDevice(e.day, e.ownerId || e.id);
    }

    const visitsForDay = (day: string): number => {
      const m = dailyByDay.get(day);
      const uniqueLive = uniqueDevicesByDay.get(day)?.size || 0;
      const base = Math.max(m ? m.visits : 0, uniqueLive);
      return day === today ? Math.max(base, activeVisitors.length) : base;
    };

    // 24h unique devices
    const devices24h = new Set<string>();
    const cutoff24h = nowMs - 86400000;
    for (const s of liveSessions) {
      if (s.lastSeen >= cutoff24h) devices24h.add(s.id);
    }
    for (const e of playEvents) {
      if (e.createdAt >= cutoff24h) devices24h.add(e.ownerId || e.id);
    }

    const todayVisits = visitsForDay(today);

    // Weekly (last 7 days inclusive)
    let weeklyVisits = 0;
    for (let i = 6; i >= 0; i--) {
      weeklyVisits += visitsForDay(addDays(today, -i));
    }

    // Monthly (current calendar month)
    const monthStart = `${today.slice(0, 7)}-01`;
    let monthlyVisits = 0;
    let cur = monthStart;
    let guard = 0;
    while (cur <= today && guard < 32) {
      monthlyVisits += visitsForDay(cur);
      cur = addDays(cur, 1);
      guard++;
    }

    return {
      dailyByDay,
      playsByDay,
      visitsForDay,
      unique24h: Math.max(devices24h.size, activeVisitors.length, todayVisits),
      today: todayVisits,
      weekly: weeklyVisits,
      monthly: Math.max(monthlyVisits, weeklyVisits),
    };
  }, [dailyMetrics, liveSessions, playEvents, activeVisitors.length, today, nowMs]);

  // Filter raw docs by selected date range
  const filteredPlays = useMemo(
    () => playEvents.filter((e) => e.day >= safeStart && e.day <= safeEnd),
    [playEvents, safeStart, safeEnd]
  );

  const filteredDaily = useMemo(
    () => dailyMetrics.filter((m) => m.day >= safeStart && m.day <= safeEnd),
    [dailyMetrics, safeStart, safeEnd]
  );

  // Build daily/weekly/monthly buckets combining saved daily_metrics + live sessions & plays
  const combinedBuckets: BucketPoint[] = useMemo(() => {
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
      const m = visitorData.dailyByDay.get(day);
      const liveP = visitorData.playsByDay.get(day) || 0;
      const plays = m ? Math.max(m.plays, liveP) : liveP;
      const visits = visitorData.visitsForDay(day);
      const impressions = m ? m.impressions : Math.round(plays * 1.4);
      const revenueUsd = m
        ? m.revenueCents / 100
        : Number(((impressions / 1000) * rpmUsd).toFixed(2));

      let key = day;
      let label = day === today ? 'Bugün' : formatShortDay(day);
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
  }, [visitorData, safeStart, safeEnd, granularity, portalConfig.rpmCents, today]);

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
      try { handleFirestoreError(err, OperationType.DELETE, `daily_metrics/${day}`); } catch { /* logged */ }
      showToast('Kayıt silinemedi, lütfen tekrar dene.');
    }
  }

  async function handleSavePortalConfig(nextHidden?: string[], silentToast?: string) {
    if (!isAdmin) return;
    setSavingConfig(true);
    try {
      const isHiddenOnlyUpdate = nextHidden !== undefined;
      const rpmCents = isHiddenOnlyUpdate
        ? portalConfig.rpmCents
        : Math.min(10000, Math.max(0, Math.round((Number(rpmInput.replace(',', '.')) || 0) * 100)));
      const announcement = isHiddenOnlyUpdate
        ? portalConfig.announcement.slice(0, 180)
        : announcementInput.trim().slice(0, 180);
      const hiddenList = (nextHidden ?? portalConfig.hiddenIds).slice(0, 200);
      await setDoc(doc(db, 'portal_config', 'settings'), {
        hiddenIds: hiddenList,
        announcement,
        rpmCents,
        updatedAt: Date.now(),
      });
      if (silentToast !== '') {
        showToast(silentToast || 'Site ayarları canlıya kaydedildi!');
      }
    } catch (err) {
      try { handleFirestoreError(err, OperationType.WRITE, 'portal_config/settings'); } catch { /* logged */ }
      showToast('Ayarlar kaydedilemedi, lütfen tekrar dene.');
    } finally {
      setSavingConfig(false);
    }
  }

  async function handleToggleHideGame(gameId: string) {
    const exists = portalConfig.hiddenIds.includes(gameId);
    const next = exists
      ? portalConfig.hiddenIds.filter((id) => id !== gameId)
      : [...portalConfig.hiddenIds, gameId];
    await handleSavePortalConfig(next, exists ? 'Oyun tekrar görünür yapıldı.' : 'Oyun gizlendi.');
  }

  const normalizeEmbed = (u: string) => u.trim().toLowerCase().replace(/\/+$/, '');

  const deletedIds = useMemo(() => {
    const set = new Set<string>();
    for (const id of portalConfig.hiddenIds) {
      if (id.startsWith('del:')) set.add(id.slice(4));
    }
    return set;
  }, [portalConfig.hiddenIds]);

  const hiddenOnlyCount = useMemo(
    () => portalConfig.hiddenIds.filter((id) => !id.startsWith('del:')).length,
    [portalConfig.hiddenIds]
  );

  const allPortalGames = useMemo(() => {
    const seenIds = new Set<string>();
    const seenEmbeds = new Set<string>();
    const list: StudioGame[] = [];
    for (const g of [...customGames, ...AI_STUDIO_GAMES, ...FEATURED_STUDIO_GAMES]) {
      const emb = normalizeEmbed(g.embedUrl || '');
      if (deletedIds.has(g.id) || seenIds.has(g.id) || (emb && seenEmbeds.has(emb))) continue;
      seenIds.add(g.id);
      if (emb) seenEmbeds.add(emb);
      list.push(g);
    }
    return list;
  }, [customGames, deletedIds]);

  const normalizeTitle = (t: string) => t.trim().toLowerCase().replace(/\s+/g, ' ');

  const existingGameKeys = useMemo(() => {
    const ids = new Set<string>();
    const slugs = new Set<string>();
    const embeds = new Set<string>();
    const titles = new Set<string>();
    for (const g of allPortalGames) {
      ids.add(g.id);
      slugs.add(g.slug);
      if (g.embedUrl) embeds.add(normalizeEmbed(g.embedUrl));
      if (g.title) titles.add(normalizeTitle(g.title));
    }
    return { ids, slugs, embeds, titles };
  }, [allPortalGames]);

  function isAlreadyOnSite(g: StudioGame): boolean {
    if (existingGameKeys.ids.has(g.id)) return true;
    if (existingGameKeys.slugs.has(g.slug)) return true;
    if (g.embedUrl && existingGameKeys.embeds.has(normalizeEmbed(g.embedUrl))) return true;
    if (g.title && existingGameKeys.titles.has(normalizeTitle(g.title))) return true;
    return false;
  }

  async function handleFetchGameMonetizeCatalog(startPage: number) {
    setGmLoading(true);
    try {
      const fresh: StudioGame[] = [];
      const batchSeenIds = new Set<string>();
      const batchSeenEmbeds = new Set<string>();
      const batchSeenTitles = new Set<string>();
      let skipped = 0;
      let lastPage = startPage;

      for (let attempt = 0; attempt < 3; attempt++) {
        const pageNum = startPage + attempt;
        lastPage = pageNum;
        const { games, hasMore } = await fetchMoreStudioGames(pageNum);
        for (const g of games) {
          const emb = normalizeEmbed(g.embedUrl || '');
          const ttl = normalizeTitle(g.title || '');
          if (isAlreadyOnSite(g)) {
            skipped++;
            continue;
          }
          if (
            batchSeenIds.has(g.id) ||
            (emb && batchSeenEmbeds.has(emb)) ||
            (ttl && batchSeenTitles.has(ttl))
          ) {
            continue;
          }
          batchSeenIds.add(g.id);
          if (emb) batchSeenEmbeds.add(emb);
          if (ttl) batchSeenTitles.add(ttl);
          fresh.push(g);
        }
        if (fresh.length >= 12 || !hasMore) break;
      }

      setGmFeed(fresh);
      setGmSkippedCount(skipped);
      setGmPage(lastPage);
      if (fresh.length === 0) {
        showToast('Bu sayfadaki tüm oyunlar zaten sitende mevcut, sonraki sayfayı dene.');
      }
    } catch {
      showToast('GameMonetize kataloğu yüklenirken geçici hata oluştu.');
    } finally {
      setGmLoading(false);
    }
  }

  async function handlePinGameToShowcase(g: StudioGame, size: 'tile-2x2' | 'tile-1x1' = 'tile-1x1') {
    if (!isAdmin) return;
    if (isAlreadyOnSite(g)) {
      setGmFeed((prev) => prev.filter((item) => item.id !== g.id));
      showToast(`"${g.title}" zaten sitende mevcut.`);
      return;
    }
    try {
      const safeId = (g.id || `gm-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
      const rawSlug = (g.slug || g.title || safeId)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 88);
      const safeSlug = rawSlug.length >= 2 ? rawSlug : `game-${Date.now()}`;
      const toHttps = (u: string) => u.trim().replace(/^http:\/\//i, 'https://').slice(0, 500);
      const safeCover = toHttps(g.coverUrl || '');
      const safeBanner = toHttps(g.bannerUrl || g.coverUrl || '');
      const safeEmbed = toHttps(g.embedUrl || '');
      if (!safeCover.startsWith('https://') || !safeEmbed.startsWith('https://')) {
        showToast('Geçersiz oyun veya kapak bağlantısı.');
        return;
      }
      const cat: StudioCategory = (g.categories.find((c) => c !== 'popular') as StudioCategory) || 'arcade';
      await setDoc(doc(db, 'custom_games', safeId), {
        id: safeId,
        slug: safeSlug,
        title: (g.title || 'Game').trim().slice(0, 120),
        category: cat,
        size,
        badge: 'NEW',
        badgeColor: '#0dbbd8',
        description: (g.description || '').slice(0, 600),
        descriptionTr: '',
        instructions: (g.instructions || '').slice(0, 400),
        instructionsTr: '',
        coverUrl: safeCover,
        bannerUrl: safeBanner.startsWith('https://') ? safeBanner : safeCover,
        embedUrl: safeEmbed,
        orientation: g.orientation === 'portrait' ? 'portrait' : 'landscape',
        createdAt: Date.now(),
      });
      // If this game was previously hidden or deleted (del:id), clear those flags so it appears live immediately!
      const delKey = `del:${safeId}`;
      if (portalConfig.hiddenIds.includes(safeId) || portalConfig.hiddenIds.includes(delKey)) {
        const cleaned = portalConfig.hiddenIds.filter((id) => id !== safeId && id !== delKey);
        await handleSavePortalConfig(cleaned, '');
      }
      setGmFeed((prev) => prev.filter((item) => item.id !== g.id));
      showToast(`"${g.title}" siteye ve kategorisine eklendi!`);
    } catch (err) {
      try { handleFirestoreError(err, OperationType.WRITE, `custom_games/${g.id}`); } catch { /* logged */ }
      showToast('Oyun eklenirken hata oluştu, lütfen tekrar dene.');
    }
  }

  async function handleDeletePortalGame(g: StudioGame) {
    if (!isAdmin) return;
    if (!window.confirm(`"${g.title}" oyununu siteden kalıcı olarak silmek istiyor musun?`)) return;
    const isCustom = customGames.some((c) => c.id === g.id);
    try {
      if (isCustom) {
        await deleteDoc(doc(db, 'custom_games', g.id));
      } else {
        const delKey = `del:${g.id}`;
        const cleaned = portalConfig.hiddenIds.filter((id) => id !== g.id && id !== delKey);
        await handleSavePortalConfig([...cleaned, delKey], '');
      }
      showToast(`"${g.title}" siteden silindi.`);
    } catch (err) {
      try { handleFirestoreError(err, OperationType.DELETE, `custom_games/${g.id}`); } catch { /* logged */ }
      showToast('Oyun silinemedi, lütfen tekrar dene.');
    }
  }

  async function handleRestoreDeletedGames() {
    if (!isAdmin || deletedIds.size === 0) return;
    if (!window.confirm(`Silinen ${deletedIds.size} yerleşik oyunu tekrar siteye geri yüklemek istiyor musun?`)) return;
    const restored = portalConfig.hiddenIds.filter((id) => !id.startsWith('del:'));
    await handleSavePortalConfig(restored, `${deletedIds.size} silinen oyun geri yüklendi!`);
  }

  async function handleDismissReport(reportId: string) {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'game_reports', reportId));
      showToast('Bildirim kapatıldı.');
    } catch (err) {
      try { handleFirestoreError(err, OperationType.DELETE, `game_reports/${reportId}`); } catch { /* logged */ }
      showToast('Bildirim kapatılamadı.');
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

  // ==================== BAR CHART CALCULATIONS ====================
  const maxBarVisits = Math.max(1, ...combinedBuckets.map((b) => b.visits));
  const activeBar = hoveredIdx !== null ? combinedBuckets[hoveredIdx] : null;
  const isScrollableBars = combinedBuckets.length > 10;

  const filteredCatalogGames = allPortalGames.filter((g) => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return true;
    return g.title.toLowerCase().includes(q) || g.categories.join(' ').toLowerCase().includes(q);
  });

  const filteredGmFeed = gmFeed.filter((g) => {
    if (!g.coverUrl || brokenFeedIds.has(g.id) || isAlreadyOnSite(g)) return false;
    const q = gmSearch.trim().toLowerCase();
    if (!q) return true;
    return g.title.toLowerCase().includes(q) || g.categories.join(' ').toLowerCase().includes(q);
  });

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
            {/* CARD 1: CANLI ZİYARETÇİ (ONLY Şu An Sitede & Bugünkü Ziyaretçi) */}
            <section
              className="rounded-3xl p-5 sm:p-6 shadow-lg border border-[#d6ecf5] overflow-hidden relative"
              style={{
                background:
                  'radial-gradient(circle at 0% 0%, rgba(16, 185, 129, 0.11) 0%, rgba(255, 255, 255, 0) 44%), #ffffff',
              }}
            >
              <div className="flex items-center gap-2.5 mb-4">
                <span className="relative flex h-3.5 w-3.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10b981] opacity-70" />
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#10b981] shadow-[0_0_10px_rgba(16,185,129,0.55)]" />
                </span>
                <Radio className="w-5 h-5 text-[#059669] shrink-0" />
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#0d223b] tracking-tight">
                  Canlı Ziyaretçi
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="bg-[#ecfdf5] border border-[#a7f3d0] rounded-2xl p-4 sm:p-5 min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-[#059669] truncate">
                    Şu An Sitede
                  </div>
                  <div className="font-display text-3xl sm:text-4xl font-bold text-[#0d223b] mt-2 leading-none">
                    {liveSummary.total.toLocaleString('tr-TR')}
                  </div>
                </div>

                <div className="bg-[#f4fafc] border border-[#d6ecf5] rounded-2xl p-4 sm:p-5 min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-[#5a7fa6] truncate">
                    Bugünkü Ziyaretçi
                  </div>
                  <div className="font-display text-3xl sm:text-4xl font-bold text-[#0d223b] mt-2 leading-none">
                    {visitorData.today.toLocaleString('tr-TR')}
                  </div>
                </div>
              </div>
            </section>

            {/* CARD 2: ZİYARETÇİ İSTATİSTİKLERİ (GÜNLÜK / HAFTALIK / AYLIK + BAR GRAFİK + TARİH SORGULA) */}
            <section className="bg-white border border-[#d6ecf5] rounded-3xl p-5 sm:p-6 shadow-lg overflow-hidden space-y-5">
              {/* Header */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-start gap-2.5">
                    <BarChart3 className="w-5 h-5 text-[#0dbbd8] shrink-0 mt-0.5" />
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#0d223b] leading-snug">
                      Ziyaretçi İstatistikleri (Günlük / Haftalık / Aylık)
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-[#5a7fa6] mt-1">
                    {loadingData
                      ? 'Canlı veriler yükleniyor...'
                      : `24 saatte ${visitorData.unique24h.toLocaleString('tr-TR')} tekil cihaz`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="btn-jupki bg-[#ffe03b] hover:bg-[#ffd60a] text-[#0d223b] px-3.5 py-2 text-xs shrink-0 shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV İndir</span>
                </button>
              </div>

              {/* 3 Interactive Summary Cards: Günlük / Haftalık / Aylık */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
                <button
                  type="button"
                  onClick={() => selectViewMode('daily')}
                  className={`text-left rounded-2xl p-3.5 sm:p-5 border transition cursor-pointer min-w-0 ${
                    granularity === 'daily' && !customRangeActive
                      ? 'bg-[#ecfdf5]/70 border-[#10b981] ring-1 ring-[#10b981]/25'
                      : 'bg-[#f4fafc] border-[#dceef6] hover:border-[#b7dfef]'
                  }`}
                >
                  <div className="text-xs sm:text-sm font-extrabold text-[#059669] truncate">
                    Günlük
                  </div>
                  <div className="font-display text-2xl sm:text-4xl font-bold text-[#0d223b] mt-1.5 leading-none truncate">
                    {visitorData.today.toLocaleString('tr-TR')}
                  </div>
                  <div className="text-[11px] sm:text-xs font-bold text-[#6082a5] mt-1.5 truncate">
                    Bugün
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => selectViewMode('weekly')}
                  className={`text-left rounded-2xl p-3.5 sm:p-5 border transition cursor-pointer min-w-0 ${
                    granularity === 'weekly' && !customRangeActive
                      ? 'bg-[#eff9fc] border-[#0dbbd8] ring-1 ring-[#0dbbd8]/25'
                      : 'bg-[#f4fafc] border-[#dceef6] hover:border-[#b7dfef]'
                  }`}
                >
                  <div className="text-xs sm:text-sm font-extrabold text-[#0284c7] truncate">
                    Haftalık
                  </div>
                  <div className="font-display text-2xl sm:text-4xl font-bold text-[#0d223b] mt-1.5 leading-none truncate">
                    {visitorData.weekly.toLocaleString('tr-TR')}
                  </div>
                  <div className="text-[11px] sm:text-xs font-bold text-[#6082a5] mt-1.5 truncate">
                    Son 7 gün
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => selectViewMode('monthly')}
                  className={`text-left rounded-2xl p-3.5 sm:p-5 border transition cursor-pointer min-w-0 ${
                    granularity === 'monthly' && !customRangeActive
                      ? 'bg-[#f5f3ff]/80 border-[#8b5cf6] ring-1 ring-[#8b5cf6]/25'
                      : 'bg-[#f4fafc] border-[#dceef6] hover:border-[#b7dfef]'
                  }`}
                >
                  <div className="text-xs sm:text-sm font-extrabold text-[#7c3aed] truncate">
                    Aylık
                  </div>
                  <div className="font-display text-2xl sm:text-4xl font-bold text-[#0d223b] mt-1.5 leading-none truncate">
                    {visitorData.monthly.toLocaleString('tr-TR')}
                  </div>
                  <div className="text-[11px] sm:text-xs font-bold text-[#6082a5] mt-1.5 truncate">
                    Bu ay
                  </div>
                </button>
              </div>

              {/* Vertical Gradient Bar Chart */}
              <div className="bg-[#f7fbfd] border border-[#e3f1f7] rounded-2xl p-3.5 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h3 className="text-sm sm:text-base font-extrabold text-[#0d223b]">
                    {customRangeActive
                      ? `${formatFullTrDate(safeStart)} – ${formatFullTrDate(safeEnd)} Ziyaretçi Grafiği`
                      : granularity === 'daily'
                        ? 'Son 7 Günlük Ziyaretçi Grafiği'
                        : granularity === 'weekly'
                          ? 'Son 8 Haftalık Ziyaretçi Grafiği'
                          : 'Son 6 Aylık Ziyaretçi Grafiği'}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-bold text-[#5a7fa6]">
                    <span>
                      Ziyaret: <strong className="text-[#0d223b]">{kpis.visits.toLocaleString('tr-TR')}</strong>
                    </span>
                    <span>·</span>
                    <span>
                      Oynanma: <strong className="text-[#0284c7]">{kpis.plays.toLocaleString('tr-TR')}</strong>
                    </span>
                    <span>·</span>
                    <span>
                      Gelir: <strong className="text-[#059669]">${kpis.revenueUsd.toFixed(2)}</strong>
                    </span>
                  </div>
                </div>

                <div
                  className={isScrollableBars ? 'w-full overflow-x-auto no-scrollbar pb-2' : 'w-full'}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <div
                    className={`flex items-end justify-between gap-2 sm:gap-3 pt-2 ${
                      isScrollableBars ? 'min-w-max' : 'w-full'
                    }`}
                  >
                    {combinedBuckets.map((b, i) => {
                      const isTodayBar = b.key === today || b.label === 'Bugün';
                      const ratio = b.visits > 0 ? b.visits / maxBarVisits : 0;
                      const barHeightPx =
                        b.visits > 0 ? Math.max(16, Math.round(ratio * 144)) : 6;
                      const isActive = hoveredIdx === i;

                      return (
                        <button
                          key={b.key}
                          type="button"
                          onMouseEnter={() => setHoveredIdx(i)}
                          onClick={() => setHoveredIdx(i === hoveredIdx ? null : i)}
                          className={`group flex flex-col items-center justify-end cursor-pointer focus:outline-none ${
                            isScrollableBars ? 'w-12 sm:w-14 shrink-0' : 'flex-1 min-w-0'
                          }`}
                        >
                          <span
                            className={`text-xs sm:text-sm font-extrabold mb-2 transition ${
                              isActive ? 'text-[#059669] scale-110' : 'text-[#0d223b]'
                            }`}
                          >
                            {b.visits.toLocaleString('tr-TR')}
                          </span>
                          <div className="w-full flex items-end justify-center h-[148px]">
                            <div
                              className={`w-full max-w-[56px] rounded-t-xl transition-all duration-300 shadow-sm ${
                                isActive ? 'brightness-110 scale-[1.03]' : ''
                              }`}
                              style={{
                                height: `${barHeightPx}px`,
                                background: isTodayBar
                                  ? 'linear-gradient(180deg, #34d399 0%, #059669 100%)'
                                  : 'linear-gradient(180deg, #1fd1e8 0%, #0984c0 100%)',
                                opacity: b.visits === 0 ? 0.25 : 1,
                              }}
                            />
                          </div>
                          <span
                            className={`text-[11px] sm:text-xs font-bold mt-2.5 truncate max-w-full ${
                              isTodayBar ? 'text-[#0d223b] font-extrabold' : 'text-[#5a7fa6]'
                            }`}
                          >
                            {b.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selected / Hovered Bar Detail Strip */}
                {activeBar && (
                  <div className="mt-4 bg-[#0d223b] text-white rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold shadow-md">
                    <span className="text-[#ffe03b] font-extrabold">{activeBar.label}</span>
                    <span>Ziyaretçi: {activeBar.visits.toLocaleString('tr-TR')}</span>
                    <span>Oyun Oynanma: {activeBar.plays.toLocaleString('tr-TR')}</span>
                    <span>Gösterim: {activeBar.impressions.toLocaleString('tr-TR')}</span>
                    <span className="text-[#34d399]">Gelir: ${activeBar.revenueUsd.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Divider + Tarih Aralığına Göre Ziyaretçi Sorgula */}
              <form
                onSubmit={handleQueryDateRange}
                className="pt-4 border-t border-[#e6f2f7] space-y-3.5"
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-[#059669] shrink-0" />
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#0d223b]">
                    Tarih Aralığına Göre Ziyaretçi Sorgula
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <span className="block text-xs sm:text-sm font-bold text-[#5a7fa6]">
                      Başlangıç
                    </span>
                    <label className="relative flex items-center justify-center bg-[#eff8fb] border border-[#cde8f3] hover:border-[#0dbbd8] rounded-2xl h-12 sm:h-[52px] px-4 cursor-pointer transition">
                      <span className="text-sm sm:text-base font-extrabold text-[#0d223b] select-none">
                        {formatFullTrDate(draftStart)}
                      </span>
                      <input
                        type="date"
                        aria-label="Başlangıç Tarihi"
                        value={draftStart}
                        max={today}
                        onChange={(e) => e.target.value && setDraftStart(e.target.value)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </label>
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <span className="block text-xs sm:text-sm font-bold text-[#5a7fa6]">
                      Bitiş
                    </span>
                    <label className="relative flex items-center justify-center bg-[#eff8fb] border border-[#cde8f3] hover:border-[#0dbbd8] rounded-2xl h-12 sm:h-[52px] px-4 cursor-pointer transition">
                      <span className="text-sm sm:text-base font-extrabold text-[#0d223b] select-none">
                        {formatFullTrDate(draftEnd)}
                      </span>
                      <input
                        type="date"
                        aria-label="Bitiş Tarihi"
                        value={draftEnd}
                        max={today}
                        onChange={(e) => e.target.value && setDraftEnd(e.target.value)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#10b981] hover:bg-[#059669] active:scale-[0.99] text-white font-extrabold text-sm sm:text-base rounded-2xl py-3.5 flex items-center justify-center gap-2 shadow-md shadow-[#10b981]/20 cursor-pointer transition"
                >
                  <Search className="w-4 h-4 stroke-[2.5]" />
                  <span>Tarihi Göster</span>
                </button>
              </form>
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
                  </div>
                </div>
              </div>

              {/* Daily GA4 + Revenue Logger */}
              <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg min-w-0 overflow-hidden">
                <h3 className="font-display text-base font-bold text-[#0d223b] mb-1">
                  Günlük GA4 / Gelir Verisi Kaydet
                </h3>
                <p className="text-xs font-semibold text-[#6082a5] mb-4 leading-relaxed">
                  Google Analytics ve reklam raporundaki günlük rakamları buraya kaydederek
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
            {reportedGames.length > 0 && (
              <section className="bg-[#fff7f7] border border-[#fecaca] rounded-3xl p-4 sm:p-5 shadow-lg overflow-hidden">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <Flag className="w-4 h-4 text-[#dc2626] shrink-0" />
                    <h2 className="font-display text-base font-bold text-[#7f1d1d]">
                      Oyuncuların Bildirdiği Sorunlu Oyunlar ({reportedGames.length})
                    </h2>
                  </div>
                </div>
                <div className="space-y-2.5">
                  {reportedGames.map((r) => {
                    const alreadyHidden = portalConfig.hiddenIds.includes(r.gameId);
                    return (
                      <div
                        key={r.id}
                        className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#fee2e2] rounded-2xl px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-extrabold text-[#0d223b] truncate">
                            {r.gameTitle}
                          </div>
                          <div className="text-[11px] font-bold text-[#64748b]">
                            {r.reason} · {r.device} · {r.lang.toUpperCase()}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {!alreadyHidden && (
                            <button
                              type="button"
                              onClick={() => void handleToggleHideGame(r.gameId)}
                              className="px-3 py-1.5 rounded-full bg-[#dc2626] hover:bg-[#b91c1c] text-white text-[11px] font-extrabold cursor-pointer"
                            >
                              Oyunu Gizle
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleDismissReport(r.id)}
                            className="px-3 py-1.5 rounded-full bg-[#eff8fb] hover:bg-[#ddf0f7] text-[#0d223b] text-[11px] font-extrabold cursor-pointer"
                          >
                            Bildirimi Kapat
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Fetch & Pin ONLY Brand-New Games from GameMonetize Live Feed */}
            <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold text-[#0d223b]">
                    GameMonetize Canlı Katalog — Yeni Oyun Ekle
                  </h2>
                  <p className="text-xs font-semibold text-[#6082a5]">
                    Sitende zaten bulunan oyunlar otomatik gizlenir; buraya yalnızca yeni oyunlar düşer.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {gmPage > 1 && (
                    <button
                      type="button"
                      disabled={gmLoading}
                      onClick={() => void handleFetchGameMonetizeCatalog(1)}
                      className="btn-jupki bg-[#eff8fb] hover:bg-[#ddf0f7] text-[#0d223b] px-3 py-2 text-xs shrink-0"
                    >
                      <span>Sayfa 1</span>
                    </button>
                  )}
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
                    <span>{gmPage > 0 ? `Sonraki Yeni Oyunlar (Sayfa ${gmPage + 1})` : 'Yeni Oyunları Getir'}</span>
                  </button>
                </div>
              </div>

              {gmPage > 0 && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2 bg-[#eff8fb] rounded-full px-3.5 py-2 w-full sm:max-w-sm">
                      <Search className="w-4 h-4 text-[#0ca6c2] shrink-0" />
                      <input
                        type="text"
                        value={gmSearch}
                        onChange={(e) => setGmSearch(e.target.value)}
                        placeholder="Yeni oyunlarda ara..."
                        className="w-full min-w-0 bg-transparent text-xs font-bold text-[#0d223b] outline-none"
                      />
                    </div>
                    <div className="inline-flex items-center gap-2 text-[11px] font-extrabold text-[#059669] bg-[#ecfdf5] border border-[#a7f3d0] rounded-full px-3 py-1">
                      <span>{filteredGmFeed.length} yeni oyun</span>
                      {gmSkippedCount > 0 && (
                        <span className="text-[#5a7fa6]">· {gmSkippedCount} mevcut gizlendi</span>
                      )}
                    </div>
                  </div>
                  {filteredGmFeed.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-h-96 overflow-y-auto pr-1">
                      {filteredGmFeed.map((g) => (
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
                            onClick={() => void handlePinGameToShowcase(g, 'tile-1x1')}
                            className="px-2.5 py-1.5 rounded-full text-[11px] font-extrabold shrink-0 cursor-pointer bg-[#ffe03b] hover:bg-[#ffd60a] text-[#0d223b]"
                          >
                            <span className="inline-flex items-center gap-0.5">
                              <Plus className="w-3 h-3" /> Ekle
                            </span>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-[#f5fafc] border border-[#e3f1f7] rounded-2xl p-5 text-center text-xs font-bold text-[#5a7fa6]">
                      Bu listedeki tüm oyunlar zaten sitende mevcut veya aramana uyan yeni oyun yok.{' '}
                      <span className="text-[#0b8da3]">"Sonraki Yeni Oyunlar"</span> butonuna basarak devam edebilirsin.
                    </div>
                  )}
                </>
              )}
            </section>

            {/* Current Showcase Games (Hide/Show/Remove) */}
            <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-display text-base font-bold text-[#0d223b]">
                    Sitedeki Tüm Oyunlar ({allPortalGames.length})
                  </h2>
                  <p className="text-[11px] font-bold text-[#6082a5]">
                    Ana sayfada her gece 00:00’da değişen 100 oyun gösterilir; yeni eklenen tüm oyunlar kendi kategorilerinde otomatik listelenir.
                    {hiddenOnlyCount > 0
                      ? ` · Aktif: ${Math.max(0, allPortalGames.length - hiddenOnlyCount)} · Gizli: ${hiddenOnlyCount}`
                      : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  {deletedIds.size > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleRestoreDeletedGames()}
                      className="btn-jupki bg-[#ecfdf5] hover:bg-[#d1fae5] text-[#047857] border border-[#a7f3d0] px-3 py-2 text-xs shrink-0"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Silinenleri Geri Yükle ({deletedIds.size})</span>
                    </button>
                  )}
                  <div className="flex items-center gap-2 bg-[#eff8fb] rounded-full px-3.5 py-2 flex-1 sm:w-64">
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
                        <div className="flex items-center gap-1.5 min-w-0">
                          <a
                            href={`/game/${g.slug}/`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-extrabold text-[#0d223b] hover:text-[#0b8da3] truncate no-underline"
                          >
                            {g.title}
                          </a>
                          {g.badge && (
                            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-[#ecfdf5] text-[#059669] shrink-0">
                              {g.badge}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] font-bold text-[#6082a5] truncate">
                          {isCustom ? 'Admin Ekledi · ' : g.provider ? `${g.provider} · ` : ''}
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
                      <button
                        type="button"
                        onClick={() => void handleDeletePortalGame(g)}
                        className="p-2 rounded-full bg-[#ffe8ef] hover:bg-[#ffd6e3] text-[#d61c5c] cursor-pointer shrink-0 transition"
                        title="Oyunu Sil"
                        aria-label="Oyunu Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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
              <div className="text-[#0d223b] font-extrabold">Aktif Entegrasyonlar &amp; Güvenlik</div>
              <div>• Bot &amp; Reklam Tıklama Koruması (IVT): <span className="text-[#059669]">Aktif (WebDriver/Headless engel · isTrusted tıklama · Click-Bomb 30dk kilit · İframe gizleme engel · robots.txt)</span></div>
              <div>• Google Analytics 4: <span className="text-[#059669]">G-MS96CK4PVM (Aktif)</span></div>
              <div>• Google Search Console: <span className="text-[#059669]">Doğrulandı · {64 + allPortalGames.length * 6} HTTP 200 URL (6 Dil: EN/TR/DE/ES/PT/FR + Çok Dilli Oyun SEO)</span></div>
              <div>• XML Site Haritası: <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="text-[#0b8da3] underline">jupki.com/sitemap.xml</a></div>
              <div>• Yetkili Admin Hesapları: {ADMIN_EMAILS.join(', ')}</div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
