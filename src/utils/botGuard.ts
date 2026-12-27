/**
 * Multi-layer Invalid Traffic (IVT), Bot, Scraper & Ad Click-Bombing Protection Shield for Jupki.com.
 *
 * Protects GameMonetize / Google AdSense publisher accounts and admin analytics from:
 *  1. Automated headless browsers (WebDriver, Puppeteer, Playwright, Selenium, PhantomJS)
 *  2. Synthetic JavaScript clicks (event.isTrusted === false)
 *  3. Click-bombing & rapid ad-iframe reload bursts (sliding-window rate limits + 30-min IVT lock)
 *  4. Hidden third-party clickjacking iframes (window.self !== window.top)
 *  5. Direct-URL zero-interaction hit bots (waits for a trusted human signal before mounting ad iframes)
 *
 * SEO crawlers (Googlebot, Bingbot, Mediapartners-Google, AdsBot-Google) still receive full static
 * HTML, metadata, JSON-LD, and links, while ad/game iframes & telemetry stay cleanly blocked for bots.
 */

const BOT_UA_RE =
  /(headlesschrome|phantomjs|slimerjs|puppeteer|playwright|selenium|webdriver|nightmare|scrapy|python-requests|python-urllib|aiohttp|curl\/|wget\/|go-http-client|java\/|axios\/|node-fetch|libwww-perl|httrack|ahrefsbot|semrushbot|mj12bot|dotbot|blexbot|bytespider|petalbot|dataforseobot|ccbot|gptbot|claudebot|lighthouse|gtmetrix|pingdom|pagespeed|uptimerobot|statuscake|bot\b|crawler|spider)/i;

const IVT_LOCK_KEY = 'jupki_ivt_guard_until';
const IVT_CLICKS_KEY = 'jupki_ivt_ad_bounces';
const GAME_OPENS_KEY = 'jupki_ivt_game_opens';

export interface BotCheckResult {
  isBot: boolean;
  reason: string | null;
}

let cachedBotCheck: BotCheckResult | null = null;

export function detectAutomatedBot(): BotCheckResult {
  if (cachedBotCheck) return cachedBotCheck;
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { isBot: false, reason: null };
  }

  const nav = navigator as Navigator & { webdriver?: boolean };
  const win = window as unknown as Record<string, unknown>;

  if (nav.webdriver === true) {
    cachedBotCheck = { isBot: true, reason: 'webdriver' };
    return cachedBotCheck;
  }

  const automationGlobals = [
    '__playwright',
    '__pw_manual',
    '_phantom',
    'callPhantom',
    '__nightmare',
    'domAutomation',
    'domAutomationController',
    '_selenium',
    '__selenium_unwrapped',
    '__webdriver_evaluate',
    '__driver_evaluate',
    '__webdriver_script_fn',
  ];
  for (const key of automationGlobals) {
    if (key in win && win[key]) {
      cachedBotCheck = { isBot: true, reason: `global:${key}` };
      return cachedBotCheck;
    }
  }

  // ChromeDriver / Selenium cdc_ properties on document or window
  try {
    const docKeys = Object.keys(document as unknown as Record<string, unknown>);
    if (docKeys.some((k) => /^\$?cdc_/.test(k) || /^__webdriver/.test(k))) {
      cachedBotCheck = { isBot: true, reason: 'chromedriver' };
      return cachedBotCheck;
    }
  } catch {
    /* ignore */
  }

  const ua = navigator.userAgent || '';
  if (!ua || BOT_UA_RE.test(ua)) {
    cachedBotCheck = { isBot: true, reason: 'ua' };
    return cachedBotCheck;
  }

  // Headless anomaly: zero outer dimensions + no languages
  if (
    window.outerWidth === 0 &&
    window.outerHeight === 0 &&
    (!navigator.languages || navigator.languages.length === 0)
  ) {
    cachedBotCheck = { isBot: true, reason: 'headless-viewport' };
    return cachedBotCheck;
  }

  cachedBotCheck = { isBot: false, reason: null };
  return cachedBotCheck;
}

export function isThirdPartyFramed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.self === window.top) return false;
    // Same-origin framing check
    const topHost = window.top?.location?.hostname || '';
    return topHost !== window.location.hostname;
  } catch {
    // Cross-origin ancestor threw SecurityError -> definitely third-party framed
    return true;
  }
}

export function isTrustedInteraction(e?: { isTrusted?: boolean; nativeEvent?: Event } | Event | null): boolean {
  if (!e) return true;
  if ('nativeEvent' in e && e.nativeEvent && typeof e.nativeEvent.isTrusted === 'boolean') {
    return e.nativeEvent.isTrusted;
  }
  if ('isTrusted' in e && typeof e.isTrusted === 'boolean') {
    return e.isTrusted;
  }
  return true;
}

function readTimestamps(key: string, storage: Storage): number[] {
  try {
    const raw = storage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((n): n is number => typeof n === 'number') : [];
  } catch {
    return [];
  }
}

function writeTimestamps(key: string, storage: Storage, list: number[]): void {
  try {
    storage.setItem(key, JSON.stringify(list));
  } catch {
    /* ignore quota errors */
  }
}

/**
 * Returns remaining lock milliseconds if this browser was temporarily locked due to
 * invalid traffic / rapid click-bombing behavior.
 */
export function getIvtLockRemainingMs(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const until = Number(window.localStorage.getItem(IVT_LOCK_KEY) || '0');
    if (until > Date.now()) return until - Date.now();
    if (until > 0) window.localStorage.removeItem(IVT_LOCK_KEY);
  } catch {
    /* ignore */
  }
  return 0;
}

export function triggerIvtCooldown(durationMs: number): void {
  if (typeof window === 'undefined') return;
  try {
    const until = Date.now() + durationMs;
    const prev = Number(window.localStorage.getItem(IVT_LOCK_KEY) || '0');
    if (until > prev) {
      window.localStorage.setItem(IVT_LOCK_KEY, String(until));
    }
  } catch {
    /* ignore */
  }
}

/**
 * Sliding-window rate limiter for opening games to prevent automated traffic/ad-refresh spam.
 * Allows normal human browsing (up to 10 game switches/min and 35 per 15 min) while blocking bots.
 */
export function allowGameOpen(): boolean {
  if (typeof window === 'undefined') return true;
  if (detectAutomatedBot().isBot || isThirdPartyFramed()) return false;
  if (getIvtLockRemainingMs() > 0) return false;

  const now = Date.now();
  const list = readTimestamps(GAME_OPENS_KEY, window.sessionStorage).filter(
    (ts) => now - ts < 15 * 60 * 1000
  );
  const lastMinute = list.filter((ts) => now - ts < 60 * 1000);
  const lastEvent = list[list.length - 1] || 0;

  // Reject inhuman sub-350ms double-click spam
  if (now - lastEvent < 350) return false;

  // Burst detection: >10 game switches in 60s or >35 in 15m -> short 60s safety cooldown
  if (lastMinute.length >= 10 || list.length >= 35) {
    triggerIvtCooldown(60 * 1000);
    return false;
  }

  list.push(now);
  writeTimestamps(GAME_OPENS_KEY, window.sessionStorage, list);
  return true;
}

/**
 * Tracks rapid external ad-iframe click-out bounces (window.blur while game iframe is focused).
 * Normal players rarely click ads 5+ times within 2 minutes; rapid repeated ad clicks are the
 * #1 cause of GameMonetize / Google AdSense Invalid Traffic bans.
 * Returns true if click-bombing threshold was tripped (locks ad/game iframe for 30 minutes).
 */
export function recordIframeBlurBounce(): boolean {
  if (typeof window === 'undefined') return false;
  const now = Date.now();
  const list = readTimestamps(IVT_CLICKS_KEY, window.localStorage).filter(
    (ts) => now - ts < 120 * 1000
  );
  // Debounce within 1.5s so a single normal click doesn't count twice
  if (list.length > 0 && now - list[list.length - 1] < 1500) {
    return getIvtLockRemainingMs() > 0;
  }
  list.push(now);
  writeTimestamps(IVT_CLICKS_KEY, window.localStorage, list);

  if (list.length >= 5) {
    // 30-minute ad/game iframe safety shield against click-bombing
    triggerIvtCooldown(30 * 60 * 1000);
    return true;
  }
  return false;
}

// In-memory action rate limiter for votes, reports, reloads, and play_event dedupe
const actionHistory = new Map<string, number[]>();

export function allowAction(bucket: string, maxCount: number, windowMs: number, minGapMs = 0): boolean {
  if (detectAutomatedBot().isBot || isThirdPartyFramed()) return false;
  const now = Date.now();
  const prev = (actionHistory.get(bucket) || []).filter((ts) => now - ts < windowMs);
  if (minGapMs > 0 && prev.length > 0 && now - prev[prev.length - 1] < minGapMs) {
    return false;
  }
  if (prev.length >= maxCount) return false;
  prev.push(now);
  actionHistory.set(bucket, prev);
  return true;
}
