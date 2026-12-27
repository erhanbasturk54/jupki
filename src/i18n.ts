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

export const COPY: Record<LangCode, Record<string, string>> = {
  en: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Free Online Games · Play Instantly!',
    studioTag: 'Instant WebGL & HTML5 Game',
    tagline: 'Play Instantly!',
    searchPlaceholder: 'Search games... (Moto X3M, Shooter, Soccer)',
    random: 'Random',
    addGame: 'Add Game',
    signIn: 'Sign in with Google',
    signOut: 'Sign out',
    all: 'All Games',
    popular: 'Popular',
    racing: 'Racing & Cars',
    shooter: 'Shooter',
    action: 'Action',
    sports: 'Sports',
    io: '.IO Games',
    arcade: 'Arcade',
    puzzle: 'Puzzle',
    reflex: 'Reflex',
    classic: 'Classic',
    community: 'Community',
    favorites: 'Favorites',
    backToAll: 'All Games',
    aboutGame: 'ABOUT THIS GAME',
    controls: 'ABOUT & CONTROLS',
    favorite: 'Favorite',
    favorited: 'Favorited',
    restart: 'Reload Game',
    fullscreen: 'Fullscreen',
    nextGames: 'More Games Like This',
    loadMore: 'Load More Games',
    loadingMore: 'Loading real games...',
    emptyTitle: 'No games found',
    emptyDesc: 'Try another category or clear your search filter.',
    showAll: 'Show All Games',
    footerTag: 'Free online HTML5 & 3D WebGL games · Instant play on desktop & mobile',
    about: 'About',
    privacy: 'Privacy',
    terms: 'Terms',
    contact: 'Contact',
    openInBrowser: 'Open in Browser to Sign In',
    deleteGame: 'Delete',
    communityBadge: 'COMMUNITY',
    submitTitle: 'Publish an HTML5 Game to Jupki',
    submitHint: 'Paste an HTTPS embed URL (GamePix, GameMonetize, GameDistribution, or your own HTML5 game).',
    publishBtn: 'Publish Game',
    cancel: 'Cancel',
    favSignInHint: 'Sign in to sync favorites across devices',
  },
  tr: {
    autoLabel: 'Oto',
    pageTitle: 'Jupki — Ücretsiz Online Oyunlar · Hemen Oyna!',
    studioTag: 'Anında 3D & HTML5 Oyun',
    tagline: 'Hemen Oyna!',
    searchPlaceholder: 'Oyun ara... (Moto X3M, Araba, Futbol)',
    random: 'Rastgele',
    addGame: 'Oyun Ekle',
    signIn: 'Google ile Giriş Yap',
    signOut: 'Çıkış',
    all: 'Tüm Oyunlar',
    popular: 'Popüler',
    racing: 'Yarış & Araba',
    shooter: 'Nişancı',
    action: 'Aksiyon',
    sports: 'Spor',
    io: '.IO Oyunları',
    arcade: 'Arcade',
    puzzle: 'Bulmaca',
    reflex: 'Refleks',
    classic: 'Klasik',
    community: 'Topluluk',
    favorites: 'Favoriler',
    backToAll: 'Tüm Oyunlar',
    aboutGame: 'OYUN HAKKINDA',
    controls: 'OYUN BİLGİSİ',
    favorite: 'Favori',
    favorited: 'Favoride',
    restart: 'Yeniden Yükle',
    fullscreen: 'Tam Ekran',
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
    deleteGame: 'Sil',
    communityBadge: 'TOPLULUK',
    submitTitle: 'Jupki\'ye HTML5 Oyun Ekle',
    submitHint: 'GamePix, GameMonetize, GameDistribution veya kendi HTTPS HTML5 oyun bağlantını yapıştır.',
    publishBtn: 'Oyunu Yayınla',
    cancel: 'İptal',
    favSignInHint: 'Favorilerini kaydetmek için giriş yap',
  },
  es: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Juegos Online Gratis · ¡Juega Ya!',
    studioTag: 'Juego 3D y HTML5',
    tagline: '¡Juega Ya!',
    searchPlaceholder: 'Buscar juegos... (Moto X3M, Carreras, Fútbol)',
    random: 'Aleatorio',
    addGame: 'Añadir Juego',
    signIn: 'Entrar con Google',
    signOut: 'Salir',
    all: 'Todos',
    popular: 'Popular',
    racing: 'Carreras',
    shooter: 'Disparos',
    action: 'Acción',
    sports: 'Deportes',
    io: 'Juegos .IO',
    arcade: 'Arcade',
    puzzle: 'Puzle',
    reflex: 'Reflejos',
    classic: 'Clásicos',
    community: 'Comunidad',
    favorites: 'Favoritos',
    backToAll: 'Todos los Juegos',
    aboutGame: 'SOBRE EL JUEGO',
    controls: 'INFORMACIÓN',
    favorite: 'Favorito',
    favorited: 'En Favoritos',
    restart: 'Recargar',
    fullscreen: 'Pantalla Completa',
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
    deleteGame: 'Eliminar',
    communityBadge: 'COMUNIDAD',
    submitTitle: 'Publicar un Juego HTML5 en Jupki',
    submitHint: 'Pega una URL HTTPS de GamePix, GameMonetize o tu propio juego.',
    publishBtn: 'Publicar Juego',
    cancel: 'Cancelar',
    favSignInHint: 'Inicia sesión para guardar favoritos',
  },
  pt: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Jogos Online Grátis · Jogue Agora!',
    studioTag: 'Jogo 3D e HTML5',
    tagline: 'Jogue Agora!',
    searchPlaceholder: 'Buscar jogos... (Moto X3M, Corrida, Futebol)',
    random: 'Aleatório',
    addGame: 'Enviar Jogo',
    signIn: 'Entrar com Google',
    signOut: 'Sair',
    all: 'Todos',
    popular: 'Popular',
    racing: 'Corrida',
    shooter: 'Tiro',
    action: 'Ação',
    sports: 'Esportes',
    io: 'Jogos .IO',
    arcade: 'Arcade',
    puzzle: 'Puzzle',
    reflex: 'Reflexo',
    classic: 'Clássicos',
    community: 'Comunidade',
    favorites: 'Favoritos',
    backToAll: 'Todos os Jogos',
    aboutGame: 'SOBRE O JOGO',
    controls: 'INFORMAÇÕES',
    favorite: 'Favorito',
    favorited: 'Favoritado',
    restart: 'Recarregar',
    fullscreen: 'Tela Cheia',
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
    deleteGame: 'Excluir',
    communityBadge: 'COMUNIDADE',
    submitTitle: 'Publicar Jogo HTML5 no Jupki',
    submitHint: 'Cole uma URL HTTPS de GamePix, GameMonetize ou seu jogo.',
    publishBtn: 'Publicar Jogo',
    cancel: 'Cancelar',
    favSignInHint: 'Entre para salvar seus favoritos',
  },
  de: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Kostenlose Online-Spiele · Sofort Spielen!',
    studioTag: '3D- & HTML5-Spiel',
    tagline: 'Sofort Spielen!',
    searchPlaceholder: 'Spiele suchen... (Moto X3M, Rennen, Shooter)',
    random: 'Zufall',
    addGame: 'Spiel Hinzufügen',
    signIn: 'Mit Google anmelden',
    signOut: 'Abmelden',
    all: 'Alle Spiele',
    popular: 'Beliebt',
    racing: 'Rennen',
    shooter: 'Shooter',
    action: 'Action',
    sports: 'Sport',
    io: '.IO Spiele',
    arcade: 'Arcade',
    puzzle: 'Puzzle',
    reflex: 'Reflex',
    classic: 'Klassiker',
    community: 'Community',
    favorites: 'Favoriten',
    backToAll: 'Alle Spiele',
    aboutGame: 'ÜBER DAS SPIEL',
    controls: 'INFOS',
    favorite: 'Favorit',
    favorited: 'Gemerkt',
    restart: 'Neu laden',
    fullscreen: 'Vollbild',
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
    deleteGame: 'Löschen',
    communityBadge: 'COMMUNITY',
    submitTitle: 'HTML5-Spiel auf Jupki veröffentlichen',
    submitHint: 'Füge eine HTTPS-URL (GamePix, GameMonetize oder eigenes Spiel) ein.',
    publishBtn: 'Veröffentlichen',
    cancel: 'Abbrechen',
    favSignInHint: 'Anmelden um Favoriten zu speichern',
  },
  fr: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Jeux en Ligne Gratuits · Jouez Maintenant !',
    studioTag: 'Jeu 3D & HTML5',
    tagline: 'Jouez Maintenant !',
    searchPlaceholder: 'Chercher des jeux... (Moto X3M, Course, Tir)',
    random: 'Aléatoire',
    addGame: 'Ajouter',
    signIn: 'Connexion Google',
    signOut: 'Déconnexion',
    all: 'Tous',
    popular: 'Populaire',
    racing: 'Course',
    shooter: 'Tir',
    action: 'Action',
    sports: 'Sports',
    io: 'Jeux .IO',
    arcade: 'Arcade',
    puzzle: 'Puzzle',
    reflex: 'Réflexe',
    classic: 'Classiques',
    community: 'Communauté',
    favorites: 'Favoris',
    backToAll: 'Tous les Jeux',
    aboutGame: 'À PROPOS DU JEU',
    controls: 'INFOS',
    favorite: 'Favori',
    favorited: 'En Favoris',
    restart: 'Recharger',
    fullscreen: 'Plein Écran',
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
    deleteGame: 'Supprimer',
    communityBadge: 'COMMUNAUTÉ',
    submitTitle: 'Publier un Jeu HTML5 sur Jupki',
    submitHint: 'Collez une URL HTTPS (GamePix, GameMonetize ou votre propre jeu).',
    publishBtn: 'Publier',
    cancel: 'Annuler',
    favSignInHint: 'Connectez-vous pour synchroniser vos favoris',
  },
  it: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Giochi Online Gratis · Gioca Subito!',
    studioTag: 'Gioco 3D e HTML5',
    tagline: 'Gioca Subito!',
    searchPlaceholder: 'Cerca giochi... (Moto X3M, Corse, Calcio)',
    random: 'Casuale',
    addGame: 'Aggiungi',
    signIn: 'Accedi con Google',
    signOut: 'Esci',
    all: 'Tutti',
    popular: 'Popolari',
    racing: 'Corse',
    shooter: 'Sparatutto',
    action: 'Azione',
    sports: 'Sport',
    io: 'Giochi .IO',
    arcade: 'Arcade',
    puzzle: 'Puzzle',
    reflex: 'Riflessi',
    classic: 'Classici',
    community: 'Community',
    favorites: 'Preferiti',
    backToAll: 'Tutti i Giochi',
    aboutGame: 'INFO SUL GIOCO',
    controls: 'INFO',
    favorite: 'Preferito',
    favorited: 'Nei Preferiti',
    restart: 'Ricarica',
    fullscreen: 'Schermo Intero',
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
    deleteGame: 'Elimina',
    communityBadge: 'COMMUNITY',
    submitTitle: 'Pubblica un Gioco HTML5 su Jupki',
    submitHint: 'Incolla un URL HTTPS (GamePix, GameMonetize o il tuo gioco).',
    publishBtn: 'Pubblica Gioco',
    cancel: 'Annulla',
    favSignInHint: 'Accedi per salvare i tuoi preferiti',
  },
  ru: {
    autoLabel: 'Авто',
    pageTitle: 'Jupki — Бесплатные Онлайн Игры · Играй Сразу!',
    studioTag: '3D и HTML5 Игра',
    tagline: 'Играй Сразу!',
    searchPlaceholder: 'Поиск игр... (Moto X3M, Гонки, Шутер)',
    random: 'Случайная',
    addGame: 'Добавить',
    signIn: 'Войти через Google',
    signOut: 'Выйти',
    all: 'Все Игры',
    popular: 'Популярные',
    racing: 'Гонки',
    shooter: 'Шутеры',
    action: 'Экшен',
    sports: 'Спорт',
    io: '.IO Игры',
    arcade: 'Аркады',
    puzzle: 'Головоломки',
    reflex: 'Реакция',
    classic: 'Классика',
    community: 'Сообщество',
    favorites: 'Избранное',
    backToAll: 'Все Игры',
    aboutGame: 'ОБ ИГРЕ',
    controls: 'ИНФО',
    favorite: 'В избранное',
    favorited: 'В избранном',
    restart: 'Перезагрузить',
    fullscreen: 'На весь экран',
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
    deleteGame: 'Удалить',
    communityBadge: 'СООБЩЕСТВО',
    submitTitle: 'Добавить HTML5 игру на Jupki',
    submitHint: 'Вставьте HTTPS-ссылку (GamePix, GameMonetize или свою игру).',
    publishBtn: 'Опубликовать',
    cancel: 'Отмена',
    favSignInHint: 'Войдите, чтобы сохранять избранное',
  },
};
