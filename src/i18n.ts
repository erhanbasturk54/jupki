export type LangCode = 'en' | 'tr' | 'es' | 'pt' | 'de' | 'fr' | 'it' | 'ru';
export type LangSetting = 'auto' | LangCode;

const LANG_PREF_KEY = 'jupki_lang_pref';

export const LANGUAGES: { code: LangCode; label: string; flag: string }[] = [
  { code: 'en', label: 'EN', flag: '🇺🇸' },
  { code: 'tr', label: 'TR', flag: '🇹🇷' },
  { code: 'es', label: 'ES', flag: '🇪🇸' },
  { code: 'pt', label: 'PT', flag: '🇧🇷' },
  { code: 'de', label: 'DE', flag: '🇩🇪' },
  { code: 'fr', label: 'FR', flag: '🇫🇷' },
  { code: 'it', label: 'IT', flag: '🇮🇹' },
  { code: 'ru', label: 'RU', flag: '🇷🇺' },
];

const SUPPORTED = new Set<string>(['en', 'tr', 'es', 'pt', 'de', 'fr', 'it', 'ru']);

const REGION_TO_LANG: Record<string, LangCode> = {
  TR: 'tr',
  US: 'en', GB: 'en', CA: 'en', AU: 'en', NZ: 'en', IE: 'en',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es', UY: 'es',
  BR: 'pt', PT: 'pt',
  DE: 'de', AT: 'de',
  FR: 'fr',
  IT: 'it',
  RU: 'ru', BY: 'ru',
};

function langFromTimezone(tz: string): LangCode | null {
  if (!tz) return null;
  if (tz === 'Europe/Istanbul' || tz === 'Asia/Istanbul') return 'tr';
  if (tz === 'Europe/Berlin' || tz === 'Europe/Vienna') return 'de';
  if (tz === 'Europe/Paris') return 'fr';
  if (tz === 'Europe/Rome') return 'it';
  if (tz === 'Europe/Lisbon' || tz === 'America/Sao_Paulo' || tz === 'America/Fortaleza' || tz === 'America/Recife' || tz === 'America/Bahia' || tz === 'America/Manaus' || tz === 'America/Belem') return 'pt';
  if (tz === 'Europe/Madrid' || tz === 'America/Mexico_City' || tz.startsWith('America/Argentina/') || tz === 'America/Bogota' || tz === 'America/Lima' || tz === 'America/Santiago' || tz === 'America/Caracas' || tz === 'America/Monterrey') return 'es';
  if (tz === 'Europe/Moscow' || tz === 'Europe/Samara' || tz === 'Asia/Yekaterinburg' || tz === 'Asia/Novosibirsk' || tz === 'Europe/Minsk') return 'ru';
  if (tz.startsWith('America/New_York') || tz.startsWith('America/Chicago') || tz.startsWith('America/Denver') || tz.startsWith('America/Los_Angeles') || tz === 'America/Phoenix' || tz === 'Europe/London' || tz.startsWith('Australia/')) return 'en';
  return null;
}

export function detectSystemLang(): LangCode {
  const locales: string[] = [];
  if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages)) locales.push(...navigator.languages);
    if (navigator.language) locales.push(navigator.language);
  }

  let intlLocale = '';
  let intlTz = '';
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions();
    intlLocale = resolved.locale || '';
    intlTz = resolved.timeZone || '';
    if (intlLocale) locales.push(intlLocale);
  } catch {
    /* ignore */
  }

  const primary = (locales[0] || '').toLowerCase();
  const primaryBase = primary.split('-')[0];
  if (primaryBase && primaryBase !== 'en' && SUPPORTED.has(primaryBase)) {
    return primaryBase as LangCode;
  }

  for (const loc of locales) {
    const parts = loc.split(/[-_]/);
    if (parts.length >= 2) {
      const region = parts[parts.length - 1].toUpperCase();
      if (region && REGION_TO_LANG[region] && REGION_TO_LANG[region] !== 'en') {
        return REGION_TO_LANG[region];
      }
    }
  }

  for (const loc of locales.slice(1)) {
    const base = loc.toLowerCase().split(/[-_]/)[0];
    if (base && base !== 'en' && SUPPORTED.has(base)) {
      return base as LangCode;
    }
  }

  const tzLang = langFromTimezone(intlTz);
  if (tzLang) return tzLang;

  return 'en';
}

export function loadSavedLangSetting(): LangSetting {
  try {
    const saved = window.localStorage.getItem(LANG_PREF_KEY);
    if (saved && (saved === 'auto' || SUPPORTED.has(saved))) {
      return saved as LangSetting;
    }
  } catch {
    /* ignore */
  }
  return 'auto';
}

export function saveLangSetting(setting: LangSetting): void {
  try {
    if (setting === 'auto') window.localStorage.removeItem(LANG_PREF_KEY);
    else window.localStorage.setItem(LANG_PREF_KEY, setting);
  } catch {
    /* ignore */
  }
}

const memTranslateCache = new Map<string, string>();

function readCachedTranslation(key: string): string | null {
  if (memTranslateCache.has(key)) return memTranslateCache.get(key)!;
  try {
    const val = window.localStorage.getItem(key);
    if (val) {
      memTranslateCache.set(key, val);
      return val;
    }
  } catch {
    /* ignore */
  }
  return null;
}

function writeCachedTranslation(key: string, val: string): void {
  memTranslateCache.set(key, val);
  try {
    window.localStorage.setItem(key, val);
  } catch {
    /* ignore quota errors */
  }
}

/**
 * Translates English game descriptions / instructions into the visitor's active language
 * using a free CORS-enabled public endpoint and caches results in localStorage.
 */
export async function translateGameText(
  cacheId: string,
  text: string,
  targetLang: LangCode,
  signal?: AbortSignal
): Promise<string> {
  const clean = (text || '').trim();
  if (!clean || targetLang === 'en') return clean;

  const cacheKey = `jupki_tr_${targetLang}_${cacheId}`;
  const cached = readCachedTranslation(cacheKey);
  if (cached) return cached;

  try {
    const snippet = clean.slice(0, 480);
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(snippet)}&langpair=en|${targetLang}`;
    const res = await fetch(url, { signal });
    if (!res.ok) return clean;
    const data = (await res.json()) as {
      responseStatus?: number;
      quotaFinished?: boolean;
      responseData?: { translatedText?: string };
    };
    const translated = data?.responseData?.translatedText?.trim();
    if (
      data?.responseStatus === 200 &&
      !data?.quotaFinished &&
      translated &&
      !translated.toUpperCase().includes('MYMEMORY WARNING')
    ) {
      writeCachedTranslation(cacheKey, translated);
      return translated;
    }
  } catch {
    /* keep original text if aborted or offline */
  }
  return clean;
}

export const COPY: Record<LangCode, Record<string, string>> = {
  en: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Free Online Games · Play Instantly!',
    studioTag: 'Instant 3D & HTML5 Game',
    tagline: 'Play Instantly!',
    searchPlaceholder: 'Search games... (Drift, FPS, Zombie, Obby)',
    random: 'Random',
    signIn: 'Sign in with Google',
    signOut: 'Sign out',
    all: 'All Games',
    new: 'New Games',
    newSubtitle: 'Freshly added games on Jupki',
    popular: 'Popular',
    racing: 'Racing & Cars',
    shooter: 'Shooter',
    action: 'Action',
    sports: 'Sports',
    io: '.IO Games',
    arcade: 'Arcade',
    puzzle: 'Puzzle',
    'two-player': '2 Player',
    recentlyPlayed: 'Recently Played',
    trendingTitle: 'Top Rated & Trending',
    trendingSubtitle: 'Live ranking by player likes',
    seeAll: 'See All',
    streakDay: 'day streak',
    streakBest: 'Best streak',
    playAgain: 'Play again',
    playNow: 'Play now',
    gameMenu: 'Game Menu',
    share: 'Share',
    copied: 'Link Copied!',
    installApp: 'Install App',
    like: 'Like',
    dislike: 'Dislike',
    likedRatio: 'liked',
    reportGame: 'Report Issue',
    reportedThanks: 'Reported — Thanks!',
    favorites: 'Favorites',
    backToAll: 'All Games',
    aboutGame: 'ABOUT THIS GAME',
    howToPlay: 'HOW TO PLAY',
    favorite: 'Favorite',
    favorited: 'Favorited',
    restart: 'Reload Game',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit',
    rotateLandscape: 'Rotate your phone sideways for landscape mode',
    rotatePortrait: 'Hold your phone upright for portrait mode',
    landscapeLabel: 'Landscape',
    portraitLabel: 'Portrait',
    nextGames: 'More Games Like This',
    loadMore: 'Load More Games',
    loadingMore: 'Loading games...',
    emptyTitle: 'No games found',
    emptyDesc: 'Try another category or clear your search filter.',
    showAll: 'Show All Games',
    footerTag: 'Free online HTML5 & 3D WebGL games · Instant play on desktop & mobile',
    about: 'About',
    privacy: 'Privacy',
    terms: 'Terms',
    contact: 'Contact',
    openInBrowser: 'Open in Browser to Sign In',
    favEmptyTitle: 'No favorite games yet',
    favSignInHint: 'Tap the heart (❤️) button on any game to save it right here on Jupki — no sign-in needed!',
    seoTitle: 'Free Online Games on Jupki.com',
    seoBody1: 'Jupki offers the best free online 3D WebGL and HTML5 browser games — play instantly on desktop, tablet, or mobile with zero downloads, pop-ups, or logins required.',
    seoBody2: 'Discover top-rated racing & drift simulators, 5v5 tactical FPS shooters, zombie survival adventures, soccer & basketball sports games, multiplayer .io arenas, obby parkour runs, and classic puzzles updated daily.',
  },
  tr: {
    autoLabel: 'Oto',
    pageTitle: 'Jupki — Ücretsiz Online Oyunlar · Hemen Oyna!',
    studioTag: 'Anında 3D & HTML5 Oyun',
    tagline: 'Hemen Oyna!',
    searchPlaceholder: 'Oyun ara... (Drift, FPS, Araba, Zombi)',
    random: 'Rastgele',
    signIn: 'Google ile Giriş Yap',
    signOut: 'Çıkış',
    all: 'Tüm Oyunlar',
    new: 'Yeni Oyunlar',
    newSubtitle: 'Jupki’ye en son eklenen oyunlar',
    popular: 'Popüler',
    racing: 'Yarış & Araba',
    shooter: 'Nişancı',
    action: 'Aksiyon',
    sports: 'Spor',
    io: '.IO Oyunları',
    arcade: 'Arcade',
    puzzle: 'Bulmaca',
    'two-player': '2 Kişilik',
    recentlyPlayed: 'Son Oynadıkların',
    trendingTitle: 'En Çok Beğenilen & Trend Oyunlar',
    trendingSubtitle: 'Oyuncu beğenilerine göre canlı sıralama',
    seeAll: 'Tümünü Gör',
    streakDay: 'günlük seri',
    streakBest: 'En iyi seri',
    playAgain: 'Tekrar oyna',
    playNow: 'Hemen oyna',
    gameMenu: 'Oyun Menüsü',
    share: 'Paylaş',
    copied: 'Link Kopyalandı!',
    installApp: 'Uygulamayı Kur',
    like: 'Beğen',
    dislike: 'Beğenme',
    likedRatio: 'beğenildi',
    reportGame: 'Sorun Bildir',
    reportedThanks: 'Bildirildi, teşekkürler!',
    favorites: 'Favoriler',
    backToAll: 'Tüm Oyunlar',
    aboutGame: 'OYUN HAKKINDA',
    howToPlay: 'NASIL OYNANIR',
    favorite: 'Favori',
    favorited: 'Favoride',
    restart: 'Yeniden Yükle',
    fullscreen: 'Tam Ekran',
    exitFullscreen: 'Çık',
    rotateLandscape: 'Yatay tam ekran için telefonunu yan çevir',
    rotatePortrait: 'Dikey tam ekran için telefonunu dik tut',
    landscapeLabel: 'Yatay',
    portraitLabel: 'Dikey',
    nextGames: 'Benzer Oyunlar',
    loadMore: 'Daha Fazla Oyun Yükle',
    loadingMore: 'Yeni oyunlar yükleniyor...',
    emptyTitle: 'Oyun bulunamadı',
    emptyDesc: 'Farklı bir kategori seçebilir veya aramayı temizleyebilirsin.',
    showAll: 'Tüm Oyunları Göster',
    footerTag: 'Ücretsiz online HTML5 ve 3D oyunlar · İndirme yok, masaüstü ve mobilde hemen oyna',
    about: 'Hakkımızda',
    privacy: 'Gizlilik',
    terms: 'Koşullar',
    contact: 'İletişim',
    openInBrowser: 'Giriş İçin Tarayıcıda Aç',
    favEmptyTitle: 'Henüz favori oyun eklemedin',
    favSignInHint: 'Herhangi bir oyunda kalp (❤️) butonuna dokunarak hemen Jupki içinde favorilerine kaydedebilirsin — üyelik gerekmez!',
    seoTitle: 'Jupki.com — Ücretsiz Online Oyunlar',
    seoBody1: 'Jupki, bilgisayar, tablet ve telefonda indirme veya kurulum gerektirmeden anında oynayabileceğin en popüler ücretsiz 3D ve HTML5 tarayıcı oyunlarını bir araya getirir.',
    seoBody2: 'Araba yarışı ve drift oyunları, 5v5 taktiksel FPS nişancı oyunları, zombi hayatta kalma maceraları, futbol ve basketbol spor oyunları, .io arenaları, obby parkurları ve bulmaca oyunlarını ücretsiz keşfet.',
  },
  es: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Juegos Online Gratis · ¡Juega Ya!',
    studioTag: 'Juego 3D y HTML5',
    tagline: '¡Juega Ya!',
    searchPlaceholder: 'Buscar juegos... (Drift, FPS, Carreras, Zombi)',
    random: 'Aleatorio',
    signIn: 'Entrar con Google',
    signOut: 'Salir',
    all: 'Todos',
    new: 'Nuevos Juegos',
    newSubtitle: 'Juegos recién añadidos a Jupki',
    popular: 'Popular',
    racing: 'Carreras',
    shooter: 'Disparos',
    action: 'Acción',
    sports: 'Deportes',
    io: 'Juegos .IO',
    arcade: 'Arcade',
    puzzle: 'Puzle',
    'two-player': '2 Jugadores',
    recentlyPlayed: 'Jugados Recientemente',
    trendingTitle: 'Tendencias y Mejor Valorados',
    trendingSubtitle: 'Ranking en vivo según votos',
    seeAll: 'Ver Todo',
    streakDay: 'días seguidos',
    streakBest: 'Mejor racha',
    playAgain: 'Jugar de nuevo',
    playNow: 'Jugar ahora',
    gameMenu: 'Menú',
    share: 'Compartir',
    copied: '¡Enlace Copiado!',
    installApp: 'Instalar App',
    like: 'Me gusta',
    dislike: 'No me gusta',
    likedRatio: 'gustó',
    reportGame: 'Reportar Error',
    reportedThanks: '¡Reportado, gracias!',
    favorites: 'Favoritos',
    backToAll: 'Todos los Juegos',
    aboutGame: 'SOBRE EL JUEGO',
    howToPlay: 'CÓMO JUGAR',
    favorite: 'Favorito',
    favorited: 'En Favoritos',
    restart: 'Recargar',
    fullscreen: 'Pantalla Completa',
    exitFullscreen: 'Salir',
    rotateLandscape: 'Gira tu teléfono en horizontal para jugar mejor',
    rotatePortrait: 'Coloca tu teléfono en vertical para este juego',
    landscapeLabel: 'Horizontal',
    portraitLabel: 'Vertical',
    nextGames: 'Juegos Similares',
    loadMore: 'Cargar Más Juegos',
    loadingMore: 'Cargando juegos...',
    emptyTitle: 'Sin resultados',
    emptyDesc: 'Prueba otra categoría o limpia tu búsqueda.',
    showAll: 'Ver Todos',
    footerTag: 'Juegos HTML5 y 3D gratis · Juega al instante sin descargas',
    about: 'Acerca de',
    privacy: 'Privacidad',
    terms: 'Términos',
    contact: 'Contacto',
    openInBrowser: 'Abrir en Navegador',
    favEmptyTitle: 'Aún no tienes favoritos',
    favSignInHint: 'Toca el corazón (❤️) en cualquier juego para guardarlo aquí en Jupki — ¡sin registro!',
    seoTitle: 'Juegos Online Gratis en Jupki.com',
    seoBody1: 'Jupki reúne los mejores juegos online gratis en 3D WebGL y HTML5 para jugar al instante en PC, tablet o móvil sin descargas ni registros.',
    seoBody2: 'Disfruta de juegos de carreras y drift, shooters FPS, supervivencia zombi, fútbol, baloncesto, arenas .io, parkour obby y puzles actualizados cada día.',
  },
  pt: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Jogos Online Grátis · Jogue Agora!',
    studioTag: 'Jogo 3D e HTML5',
    tagline: 'Jogue Agora!',
    searchPlaceholder: 'Buscar jogos... (Drift, FPS, Corrida, Zumbi)',
    random: 'Aleatório',
    signIn: 'Entrar com Google',
    signOut: 'Sair',
    all: 'Todos',
    new: 'Novos Jogos',
    newSubtitle: 'Jogos recém-adicionados no Jupki',
    popular: 'Popular',
    racing: 'Corrida',
    shooter: 'Tiro',
    action: 'Ação',
    sports: 'Esportes',
    io: 'Jogos .IO',
    arcade: 'Arcade',
    puzzle: 'Puzzle',
    'two-player': '2 Jogadores',
    recentlyPlayed: 'Jogados Recentemente',
    trendingTitle: 'Mais Curtidos & Em Alta',
    trendingSubtitle: 'Ranking ao vivo pelos votos dos jogadores',
    seeAll: 'Ver Todos',
    streakDay: 'dias seguidos',
    streakBest: 'Melhor sequência',
    playAgain: 'Jogar novamente',
    playNow: 'Jogar agora',
    gameMenu: 'Menu',
    share: 'Compartilhar',
    copied: 'Link Copiado!',
    installApp: 'Instalar App',
    like: 'Curtir',
    dislike: 'Não curtir',
    likedRatio: 'gostaram',
    reportGame: 'Reportar Erro',
    reportedThanks: 'Reportado, obrigado!',
    favorites: 'Favoritos',
    backToAll: 'Todos os Jogos',
    aboutGame: 'SOBRE O JOGO',
    howToPlay: 'COMO JOGAR',
    favorite: 'Favorito',
    favorited: 'Favoritado',
    restart: 'Recarregar',
    fullscreen: 'Tela Cheia',
    exitFullscreen: 'Sair',
    rotateLandscape: 'Vire o celular na horizontal para jogar melhor',
    rotatePortrait: 'Segure o celular na vertical para este jogo',
    landscapeLabel: 'Horizontal',
    portraitLabel: 'Vertical',
    nextGames: 'Mais Jogos',
    loadMore: 'Carregar Mais Jogos',
    loadingMore: 'Carregando jogos...',
    emptyTitle: 'Nenhum jogo encontrado',
    emptyDesc: 'Tente outra categoria ou limpe a busca.',
    showAll: 'Mostrar Todos',
    footerTag: 'Jogos HTML5 e 3D grátis · Jogue sem baixar no PC ou celular',
    about: 'Sobre',
    privacy: 'Privacidade',
    terms: 'Termos',
    contact: 'Contato',
    openInBrowser: 'Abrir no Navegador',
    favEmptyTitle: 'Nenhum favorito ainda',
    favSignInHint: 'Toque no coração (❤️) em qualquer jogo para salvar aqui no Jupki — sem precisar de login!',
    seoTitle: 'Jogos Online Grátis no Jupki.com',
    seoBody1: 'O Jupki traz os melhores jogos online grátis em 3D WebGL e HTML5 para jogar instantaneamente no PC, tablet ou celular sem downloads.',
    seoBody2: 'Explore jogos de corrida e drift, tiro FPS, sobrevivência zumbi, futebol, basquete, arenas .io, parkour obby e quebra-cabeças atualizados todos os dias.',
  },
  de: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Kostenlose Online-Spiele · Sofort Spielen!',
    studioTag: '3D- & HTML5-Spiel',
    tagline: 'Sofort Spielen!',
    searchPlaceholder: 'Spiele suchen... (Drift, FPS, Rennen, Zombie)',
    random: 'Zufall',
    signIn: 'Mit Google anmelden',
    signOut: 'Abmelden',
    all: 'Alle Spiele',
    new: 'Neue Spiele',
    newSubtitle: 'Neu hinzugefügte Spiele auf Jupki',
    popular: 'Beliebt',
    racing: 'Rennen',
    shooter: 'Shooter',
    action: 'Action',
    sports: 'Sport',
    io: '.IO Spiele',
    arcade: 'Arcade',
    puzzle: 'Puzzle',
    'two-player': '2 Spieler',
    recentlyPlayed: 'Zuletzt Gespielt',
    trendingTitle: 'Top Bewertet & Trends',
    trendingSubtitle: 'Live-Ranking nach Spieler-Likes',
    seeAll: 'Alle ansehen',
    streakDay: 'Tage Serie',
    streakBest: 'Beste Serie',
    playAgain: 'Nochmal spielen',
    playNow: 'Jetzt spielen',
    gameMenu: 'Menü',
    share: 'Teilen',
    copied: 'Link Kopiert!',
    installApp: 'App installieren',
    like: 'Gefällt mir',
    dislike: 'Gefällt mir nicht',
    likedRatio: 'positiv',
    reportGame: 'Problem melden',
    reportedThanks: 'Gemeldet — Danke!',
    favorites: 'Favoriten',
    backToAll: 'Alle Spiele',
    aboutGame: 'ÜBER DAS SPIEL',
    howToPlay: 'STEUERUNG',
    favorite: 'Favorit',
    favorited: 'Gemerkt',
    restart: 'Neu laden',
    fullscreen: 'Vollbild',
    exitFullscreen: 'Beenden',
    rotateLandscape: 'Drehe dein Handy ins Querformat für Vollbild',
    rotatePortrait: 'Halte dein Handy hochkant für dieses Spiel',
    landscapeLabel: 'Querformat',
    portraitLabel: 'Hochformat',
    nextGames: 'Ähnliche Spiele',
    loadMore: 'Mehr Spiele laden',
    loadingMore: 'Spiele werden geladen...',
    emptyTitle: 'Keine Spiele gefunden',
    emptyDesc: 'Wähle eine andere Kategorie oder setze die Suche zurück.',
    showAll: 'Alle Spiele zeigen',
    footerTag: 'Kostenlose HTML5- & 3D-Spiele · Sofort im Browser spielen',
    about: 'Über uns',
    privacy: 'Datenschutz',
    terms: 'AGB',
    contact: 'Kontakt',
    openInBrowser: 'Im Browser öffnen',
    favEmptyTitle: 'Noch keine Favoriten',
    favSignInHint: 'Tippe bei einem Spiel auf das Herz (❤️), um es direkt auf Jupki zu speichern — ganz ohne Anmeldung!',
    seoTitle: 'Kostenlose Online-Spiele auf Jupki.com',
    seoBody1: 'Auf Jupki spielst du die besten kostenlosen 3D-WebGL- und HTML5-Browserspiele sofort auf PC, Tablet und Smartphone — ganz ohne Download.',
    seoBody2: 'Entdecke Renn- und Drift-Spiele, taktische 5v5-FPS-Shooter, Zombie-Survival, Fußball, Basketball, .IO-Arenen, Obby-Parkour und spannende Puzzles.',
  },
  fr: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Jeux en Ligne Gratuits · Jouez Maintenant !',
    studioTag: 'Jeu 3D & HTML5',
    tagline: 'Jouez Maintenant !',
    searchPlaceholder: 'Chercher des jeux... (Drift, FPS, Course, Zombie)',
    random: 'Aléatoire',
    signIn: 'Connexion Google',
    signOut: 'Déconnexion',
    all: 'Tous',
    new: 'Nouveaux Jeux',
    newSubtitle: 'Jeux récemment ajoutés sur Jupki',
    popular: 'Populaire',
    racing: 'Course',
    shooter: 'Tir',
    action: 'Action',
    sports: 'Sports',
    io: 'Jeux .IO',
    arcade: 'Arcade',
    puzzle: 'Puzzle',
    'two-player': '2 Joueurs',
    recentlyPlayed: 'Joués Récemment',
    trendingTitle: 'Tendances & Mieux Notés',
    trendingSubtitle: 'Classement en direct selon les votes',
    seeAll: 'Tout voir',
    streakDay: 'j de série',
    streakBest: 'Record',
    playAgain: 'Rejouer',
    playNow: 'Jouer',
    gameMenu: 'Menu',
    share: 'Partager',
    copied: 'Lien Copié !',
    installApp: 'Installer',
    like: 'J’aime',
    dislike: 'Je n’aime pas',
    likedRatio: 'aimé',
    reportGame: 'Signaler',
    reportedThanks: 'Signalé, merci !',
    favorites: 'Favoris',
    backToAll: 'Tous les Jeux',
    aboutGame: 'À PROPOS DU JEU',
    howToPlay: 'COMMANDES',
    favorite: 'Favori',
    favorited: 'En Favoris',
    restart: 'Recharger',
    fullscreen: 'Plein Écran',
    exitFullscreen: 'Quitter',
    rotateLandscape: 'Tournez votre téléphone en mode paysage',
    rotatePortrait: 'Tenez votre téléphone en mode portrait',
    landscapeLabel: 'Paysage',
    portraitLabel: 'Portrait',
    nextGames: 'Jeux Similaires',
    loadMore: 'Charger Plus de Jeux',
    loadingMore: 'Chargement des jeux...',
    emptyTitle: 'Aucun jeu trouvé',
    emptyDesc: 'Essayez une autre catégorie ou effacez la recherche.',
    showAll: 'Voir Tous les Jeux',
    footerTag: 'Jeux HTML5 & 3D gratuits · Jouez instantanément sur PC et mobile',
    about: 'À propos',
    privacy: 'Confidentialité',
    terms: 'Conditions',
    contact: 'Contact',
    openInBrowser: 'Ouvrir dans le navigateur',
    favEmptyTitle: 'Aucun jeu favori pour le moment',
    favSignInHint: 'Cliquez sur le cœur (❤️) dans un jeu pour le sauvegarder ici sur Jupki — sans inscription !',
    seoTitle: 'Jeux en Ligne Gratuits sur Jupki.com',
    seoBody1: 'Jupki propose les meilleurs jeux gratuits en 3D WebGL et HTML5 à jouer instantanément sur PC, tablette et mobile sans aucun téléchargement.',
    seoBody2: 'Découvrez des jeux de course et drift, FPS tactiques 5v5, survie zombie, football, basket, arènes .io, parkour obby et puzzles mis à jour chaque jour.',
  },
  it: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Giochi Online Gratis · Gioca Subito!',
    studioTag: 'Gioco 3D e HTML5',
    tagline: 'Gioca Subito!',
    searchPlaceholder: 'Cerca giochi... (Drift, FPS, Corse, Zombie)',
    random: 'Casuale',
    signIn: 'Accedi con Google',
    signOut: 'Esci',
    all: 'Tutti',
    new: 'Nuovi Giochi',
    newSubtitle: 'Giochi aggiunti di recente su Jupki',
    popular: 'Popolari',
    racing: 'Corse',
    shooter: 'Sparatutto',
    action: 'Azione',
    sports: 'Sport',
    io: 'Giochi .IO',
    arcade: 'Arcade',
    puzzle: 'Puzzle',
    'two-player': '2 Giocatori',
    recentlyPlayed: 'Giocati di Recente',
    trendingTitle: 'Di Tendenza & Più Amati',
    trendingSubtitle: 'Classifica live dai voti dei giocatori',
    seeAll: 'Vedi tutti',
    streakDay: 'giorni di fila',
    streakBest: 'Record',
    playAgain: 'Gioca ancora',
    playNow: 'Gioca ora',
    gameMenu: 'Menu',
    share: 'Condividi',
    copied: 'Link Copiato!',
    installApp: 'Installa App',
    like: 'Mi piace',
    dislike: 'Non mi piace',
    likedRatio: 'piaciuto',
    reportGame: 'Segnala',
    reportedThanks: 'Segnalato, grazie!',
    favorites: 'Preferiti',
    backToAll: 'Tutti i Giochi',
    aboutGame: 'INFO SUL GIOCO',
    howToPlay: 'COMANDI',
    favorite: 'Preferito',
    favorited: 'Nei Preferiti',
    restart: 'Ricarica',
    fullscreen: 'Schermo Intero',
    exitFullscreen: 'Esci',
    rotateLandscape: 'Ruota il telefono in orizzontale per il gioco',
    rotatePortrait: 'Tieni il telefono in verticale per questo gioco',
    landscapeLabel: 'Orizzontale',
    portraitLabel: 'Verticale',
    nextGames: 'Giochi Simili',
    loadMore: 'Carica Altri Giochi',
    loadingMore: 'Caricamento giochi...',
    emptyTitle: 'Nessun gioco trovato',
    emptyDesc: 'Prova un\'altra categoria o azzera la ricerca.',
    showAll: 'Mostra Tutti',
    footerTag: 'Giochi HTML5 e 3D gratis · Gioca subito su PC e mobile',
    about: 'Chi siamo',
    privacy: 'Privacy',
    terms: 'Termini',
    contact: 'Contatti',
    openInBrowser: 'Apri nel browser',
    favEmptyTitle: 'Nessun preferito ancora',
    favSignInHint: 'Tocca il cuore (❤️) su qualsiasi gioco per salvarlo qui su Jupki — senza registrazione!',
    seoTitle: 'Giochi Online Gratis su Jupki.com',
    seoBody1: 'Jupki raccoglie i migliori giochi online gratuiti in 3D WebGL e HTML5 da giocare subito su PC, tablet o smartphone senza download.',
    seoBody2: 'Scopri giochi di corse e drift, sparatutto FPS 5v5, sopravvivenza zombie, calcio, basket, arene .io, parkour obby e puzzle aggiornati ogni giorno.',
  },
  ru: {
    autoLabel: 'Авто',
    pageTitle: 'Jupki — Бесплатные Онлайн Игры · Играй Сразу!',
    studioTag: '3D и HTML5 Игра',
    tagline: 'Играй Сразу!',
    searchPlaceholder: 'Поиск игр... (Drift, FPS, Гонки, Зомби)',
    random: 'Случайная',
    signIn: 'Войти через Google',
    signOut: 'Выйти',
    all: 'Все Игры',
    new: 'Новые Игры',
    newSubtitle: 'Недавно добавленные игры на Jupki',
    popular: 'Популярные',
    racing: 'Гонки',
    shooter: 'Шутеры',
    action: 'Экшен',
    sports: 'Спорт',
    io: '.IO Игры',
    arcade: 'Аркады',
    puzzle: 'Головоломки',
    'two-player': 'На двоих',
    recentlyPlayed: 'Недавние',
    trendingTitle: 'В тренде и лучшие',
    trendingSubtitle: 'Рейтинг по оценкам игроков',
    seeAll: 'Все игры',
    streakDay: 'дн. подряд',
    streakBest: 'Рекорд',
    playAgain: 'Играть снова',
    playNow: 'Играть сейчас',
    gameMenu: 'Меню',
    share: 'Поделиться',
    copied: 'Скопировано!',
    installApp: 'Установить',
    like: 'Нравится',
    dislike: 'Не нравится',
    likedRatio: 'понравилось',
    reportGame: 'Сообщить',
    reportedThanks: 'Отправлено, спасибо!',
    favorites: 'Избранное',
    backToAll: 'Все Игры',
    aboutGame: 'ОБ ИГРЕ',
    howToPlay: 'УПРАВЛЕНИЕ',
    favorite: 'В избранное',
    favorited: 'В избранном',
    restart: 'Перезагрузить',
    fullscreen: 'На весь экран',
    exitFullscreen: 'Выйти',
    rotateLandscape: 'Поверните телефон горизонтально для полного экрана',
    rotatePortrait: 'Держите телефон вертикально для этой игры',
    landscapeLabel: 'Горизонтальная',
    portraitLabel: 'Вертикальная',
    nextGames: 'Похожие Игры',
    loadMore: 'Загрузить Ещё Игры',
    loadingMore: 'Загрузка игр...',
    emptyTitle: 'Игры не найдены',
    emptyDesc: 'Выберите другую категорию или очистите поиск.',
    showAll: 'Показать Все',
    footerTag: 'Бесплатные HTML5 и 3D игры · Мгновенный запуск на ПК и телефоне',
    about: 'О нас',
    privacy: 'Конфиденциальность',
    terms: 'Условия',
    contact: 'Контакты',
    openInBrowser: 'Открыть в браузере',
    favEmptyTitle: 'Пока нет избранных игр',
    favSignInHint: 'Нажмите на сердце (❤️) в любой игре, чтобы сохранить её прямо на Jupki — без регистрации!',
    seoTitle: 'Бесплатные Онлайн Игры на Jupki.com',
    seoBody1: 'На Jupki собраны лучшие бесплатные 3D WebGL и HTML5 браузерные игры — запускайте мгновенно на ПК, планшете и телефоне без скачивания.',
    seoBody2: 'Гонки и дрифт, тактические 5v5 FPS-шутеры, выживание против зомби, футбол, баскетбол, .io-арены, обби-паркур и головоломки доступны бесплатно каждый день.',
  },
};
