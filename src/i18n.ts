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

/**
 * Automatically detects the best display language from the user's OS & browser settings:
 * 1) Primary browser/system language (navigator.languages / navigator.language)
 * 2) Locale region tag (e.g., en-TR -> tr, en-US -> en)
 * 3) Secondary system languages (e.g., ['en-US', 'tr-TR'] -> tr)
 * 4) OS regional timezone (e.g., Europe/Istanbul -> tr, America/New_York -> en)
 */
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

  // 1. Primary language directly matches a non-English supported language (e.g. tr-TR, de-DE, es-MX)
  const primary = (locales[0] || '').toLowerCase();
  const primaryBase = primary.split('-')[0];
  if (primaryBase && primaryBase !== 'en' && SUPPORTED.has(primaryBase)) {
    return primaryBase as LangCode;
  }

  // 2. Explicit region code on any system locale (e.g. en-TR -> tr)
  for (const loc of locales) {
    const parts = loc.split(/[-_]/);
    if (parts.length >= 2) {
      const region = parts[parts.length - 1].toUpperCase();
      if (region && REGION_TO_LANG[region] && REGION_TO_LANG[region] !== 'en') {
        return REGION_TO_LANG[region];
      }
    }
  }

  // 3. Any secondary system language (e.g. Chrome in English on a Turkish system: ['en-US', 'tr-TR'])
  for (const loc of locales.slice(1)) {
    const base = loc.toLowerCase().split(/[-_]/)[0];
    if (base && base !== 'en' && SUPPORTED.has(base)) {
      return base as LangCode;
    }
  }

  // 4. OS Regional Timezone (e.g. Türkiye -> Europe/Istanbul -> tr; US -> America/New_York -> en)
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

export function resolveLang(setting: LangSetting): LangCode {
  return setting === 'auto' ? detectSystemLang() : setting;
}

export function detectDefaultLang(): LangCode {
  return resolveLang(loadSavedLangSetting());
}

/** Localized Turkish controls for all 32 built-in games (other languages fall back to clean English controls) */
export const CONTROLS_TR: Record<string, string> = {
  drivemad: 'D / Sağ / W = Gaz · A / Sol / S = Fren/Geri · Havada denge kur · R = Yeniden',
  subway: 'Sol / Sağ (veya Kaydır) şerit değiştir · Yukarı / Boşluk = Zıpla · Aşağı = Yuvarlan',
  moto: 'W / Sağ = Gaz · A / Sol = Havada Ters Takla · Sarı hız rampalarına bas · R = Yeniden',
  slither: 'Fare / Dokunma ile yön ver · Tıkla basılı tut veya Boşluk ile Turbo Hızlan!',
  hole: 'Fare / Dokunma ile kara deliği yönlendir · 60 saniyede şehri yut ve büyü!',
  crossy: 'Ok Tuşları / WASD veya Dokun/Kaydır ile trafik ve nehir kütüklerinden zıpla',
  geodash: 'Tıkla / Boşluk / Yukarı basılı tutarak neon dikenlerden ritmik zıpla',
  bubbles: 'Fare veya dokunmayla nişan al ve ateş et — 3+ aynı rengi eşleştirip düşür!',
  pacmaze: 'Ok Tuşları / WASD veya Kaydır ile yemleri topla · Büyük kürelerle hayaletleri ye!',
  drift: 'Tıkla / Boşluk / Dokun basılı tut = Sağa Drift · Bırak = Sola Dön',
  rope: 'Tıkla / Boşluk basılı tutarak kancaya tutun · Tepe noktada bırakıp uç!',
  hopper: 'Fare / Dokunma veya Sol-Sağ oklarla yön ver · Sarı yaylarla yükseğe fırlat!',
  flappy: 'Tıkla, Dokun veya Boşluk / Yukarı Ok ile kanat çırp',
  tetris: 'Ok Tuşları / WASD ile hareket ettir & döndür · Boşluk ile Hızlı İndir',
  knife: 'Tıkla / Dokun / Boşluk ile bıçak fırlat · Elmaları kes, bıçaklara çarpma',
  archery: 'Geriye sürükleyip bırakarak nişan al ve at · Rüzgârı hesaplayıp 12\'den vur!',
  soccer: 'Ok Tuşları / WASD ile hareket & zıpla · Boşluk ile Sert Şut çek!',
  fruit: 'Fareyi sürükle veya parmağını kaydırarak meyveleri kes — siyah bombalardan kaç!',
  snake: 'Ok Tuşları / WASD (veya mobil yön tuşları) ile yılanı yönlendir',
  game2048: 'Ok Tuşları, WASD veya kaydırarak aynı küpleri birleştirip 2048 yap',
  runner: 'Boşluk / Yukarı / Dokun ile Zıpla & Çift Zıpla',
  memory: 'Kartlara tıklayıp en az hamlede eşlerini bul',
  targetpop: 'Süre bitmeden balonları ve altın yıldızları patlat — bombalardan kaç!',
  xox: 'Bir kareye tıkla · Zor YZ, Kolay YZ veya 2 Kişilik mod seçebilirsin',
  shooter: 'Fare / Dokunma veya Ok Tuşları ile uzay gemisini yönet (Otomatik ateş)',
  breakout: 'Fare / Dokunma veya Sol-Sağ oklarla raketi kontrol edip tuğlaları kır',
  stack: 'Bloklar hizalandığında Tıkla veya Boşluk tuşuna basıp kuleyi yükselt',
  meteor: 'Fare, dokunma veya Ok Tuşları ile meteorlardan kaçıp yıldızları topla',
  pong: 'Fare / Dokunma veya Yukarı-Aşağı oklarla oyna · İlk 7 olan kazanır!',
  mole: 'Köstebeklere ve altın taçlara hızlıca vur — bombalara dokunma!',
  mines: 'Karelere tıklayıp aç · Sağ tık veya Bayrak Modu ile mayınları işaretle',
  colorpop: 'Yazılan kelimeye değil, YAZI RENGİNE tıkla (veya 1-4 tuşlarına bas)!',
};

export const COPY: Record<LangCode, Record<string, string>> = {
  en: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Free Online Games · Play Instantly!',
    byOriginals: 'by Jupki Originals',
    tagline: 'Play Instantly!',
    searchPlaceholder: 'Search 32+ games... (Drive, Subway, 2048)',
    random: 'Random',
    addGame: 'Add Game',
    signIn: 'Sign in with Google',
    signOut: 'Sign out',
    all: 'All',
    popular: 'Popular',
    arcade: 'Arcade',
    action: 'Action',
    puzzle: 'Puzzle',
    reflex: 'Reflex',
    classic: 'Classic',
    community: 'Community',
    favorites: 'Favorites',
    backToAll: 'All Games',
    anotherGame: 'Next Random',
    controls: 'CONTROLS',
    score: 'Score',
    best: 'Best',
    favorite: 'Favorite',
    favorited: 'Favorited',
    restart: 'Restart',
    leaderboard: 'Global Leaderboard',
    noScoresYet: 'No scores saved yet. Be #1!',
    saveScore: 'Save Score',
    scoreSaved: 'Saved to Leaderboard!',
    nextGames: 'Up Next',
    clickToPlay: 'Click & Play',
    emptyTitle: 'No games found',
    emptyDesc: 'Try another category or reset your search filter.',
    showAll: 'Show All Games',
    footerTag: 'Free online HTML5 games · Instant play on desktop & mobile',
    about: 'About',
    privacy: 'Privacy',
    terms: 'Terms',
    contact: 'Contact',
    openInBrowser: 'Open in Browser to Sign In',
    deleteGame: 'Delete',
    communityBadge: 'COMMUNITY',
    submitTitle: 'Publish an HTML5 Game to Jupki',
    submitHint: 'Paste an HTTPS embed URL (GameDistribution, GameMonetize, itch.io, or your own HTML5 game).',
    publishBtn: 'Publish Game',
    cancel: 'Cancel',
    favSignInHint: 'Sign in to sync favorites across devices',
  },
  tr: {
    autoLabel: 'Oto',
    pageTitle: 'Jupki — Ücretsiz Online Oyunlar · Hemen Oyna!',
    byOriginals: 'Jupki Yapımı',
    tagline: 'Hemen Oyna!',
    searchPlaceholder: '32+ oyun ara... (Drive, Subway, 2048)',
    random: 'Rastgele',
    addGame: 'Oyun Ekle',
    signIn: 'Google ile Giriş Yap',
    signOut: 'Çıkış',
    all: 'Tümü',
    popular: 'Popüler',
    arcade: 'Arcade',
    action: 'Aksiyon',
    puzzle: 'Bulmaca',
    reflex: 'Refleks',
    classic: 'Klasik',
    community: 'Topluluk',
    favorites: 'Favoriler',
    backToAll: 'Tüm Oyunlar',
    anotherGame: 'Başka Oyun',
    controls: 'KONTROLLER',
    score: 'Skor',
    best: 'En İyi',
    favorite: 'Favori',
    favorited: 'Favoride',
    restart: 'Yeniden',
    leaderboard: 'Global Liderlik Tablosu',
    noScoresYet: 'Henüz skor yok. İlk 1. sen ol!',
    saveScore: 'Skoru Kaydet',
    scoreSaved: 'Liderlik tablosuna kaydedildi!',
    nextGames: 'Sıradaki Oyunlar',
    clickToPlay: 'Tıkla & Geç',
    emptyTitle: 'Oyun bulunamadı',
    emptyDesc: 'Farklı bir kategori seçebilir veya aramayı temizleyebilirsin.',
    showAll: 'Tüm Oyunları Göster',
    footerTag: 'Ücretsiz online HTML5 oyunlar · İndirme yok, masaüstü ve mobilde hemen oyna',
    about: 'Hakkımızda',
    privacy: 'Gizlilik',
    terms: 'Koşullar',
    contact: 'İletişim',
    openInBrowser: 'Giriş İçin Tarayıcıda Aç',
    deleteGame: 'Sil',
    communityBadge: 'TOPLULUK',
    submitTitle: 'Jupki\'ye HTML5 Oyun Ekle',
    submitHint: 'GameDistribution, GameMonetize veya kendi HTTPS HTML5 oyun bağlantını yapıştır.',
    publishBtn: 'Oyunu Yayınla',
    cancel: 'İptal',
    favSignInHint: 'Favorilerini kaydetmek için giriş yap',
  },
  es: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Juegos Online Gratis · ¡Juega Ya!',
    byOriginals: 'por Jupki Originals',
    tagline: '¡Juega Ya!',
    searchPlaceholder: 'Buscar 32+ juegos... (Drive, Subway, 2048)',
    random: 'Aleatorio',
    addGame: 'Añadir Juego',
    signIn: 'Entrar con Google',
    signOut: 'Salir',
    all: 'Todos',
    popular: 'Popular',
    arcade: 'Arcade',
    action: 'Acción',
    puzzle: 'Puzle',
    reflex: 'Reflejos',
    classic: 'Clásicos',
    community: 'Comunidad',
    favorites: 'Favoritos',
    backToAll: 'Todos los Juegos',
    anotherGame: 'Otro Juego',
    controls: 'CONTROLES',
    score: 'Puntos',
    best: 'Mejor',
    favorite: 'Favorito',
    favorited: 'En Favoritos',
    restart: 'Reiniciar',
    leaderboard: 'Clasificación Global',
    noScoresYet: 'Aún no hay puntuaciones. ¡Sé el #1!',
    saveScore: 'Guardar Puntos',
    scoreSaved: '¡Guardado en el ranking!',
    nextGames: 'Siguientes',
    clickToPlay: 'Toca y Juega',
    emptyTitle: 'Sin resultados',
    emptyDesc: 'Prueba otra categoría o limpia tu búsqueda.',
    showAll: 'Ver Todos',
    footerTag: 'Juegos HTML5 gratis · Juega al instante sin descargas',
    about: 'Acerca de',
    privacy: 'Privacidad',
    terms: 'Términos',
    contact: 'Contacto',
    openInBrowser: 'Abrir en Navegador para Entrar',
    deleteGame: 'Eliminar',
    communityBadge: 'COMUNIDAD',
    submitTitle: 'Publicar un Juego HTML5 en Jupki',
    submitHint: 'Pega una URL HTTPS de GameDistribution, GameMonetize o tu propio juego.',
    publishBtn: 'Publicar Juego',
    cancel: 'Cancelar',
    favSignInHint: 'Inicia sesión para guardar favoritos',
  },
  pt: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Jogos Online Grátis · Jogue Agora!',
    byOriginals: 'por Jupki Originals',
    tagline: 'Jogue Agora!',
    searchPlaceholder: 'Buscar 32+ jogos... (Drive, Subway, 2048)',
    random: 'Aleatório',
    addGame: 'Enviar Jogo',
    signIn: 'Entrar com Google',
    signOut: 'Sair',
    all: 'Todos',
    popular: 'Popular',
    arcade: 'Arcade',
    action: 'Ação',
    puzzle: 'Quebra-cabeça',
    reflex: 'Reflexo',
    classic: 'Clássicos',
    community: 'Comunidade',
    favorites: 'Favoritos',
    backToAll: 'Todos os Jogos',
    anotherGame: 'Outro Jogo',
    controls: 'CONTROLES',
    score: 'Pontos',
    best: 'Recorde',
    favorite: 'Favorito',
    favorited: 'Favoritado',
    restart: 'Reiniciar',
    leaderboard: 'Ranking Global',
    noScoresYet: 'Sem pontuações ainda. Seja o #1!',
    saveScore: 'Salvar Pontuação',
    scoreSaved: 'Salvo no ranking!',
    nextGames: 'Próximos Jogos',
    clickToPlay: 'Clique e Jogue',
    emptyTitle: 'Nenhum jogo encontrado',
    emptyDesc: 'Tente outra categoria ou limpe a busca.',
    showAll: 'Mostrar Todos',
    footerTag: 'Jogos HTML5 grátis · Jogue sem baixar no PC ou celular',
    about: 'Sobre',
    privacy: 'Privacidade',
    terms: 'Termos',
    contact: 'Contato',
    openInBrowser: 'Abrir no Navegador para Entrar',
    deleteGame: 'Excluir',
    communityBadge: 'COMUNIDADE',
    submitTitle: 'Publicar Jogo HTML5 no Jupki',
    submitHint: 'Cole uma URL HTTPS de GameDistribution, GameMonetize ou seu jogo.',
    publishBtn: 'Publicar Jogo',
    cancel: 'Cancelar',
    favSignInHint: 'Entre para salvar seus favoritos',
  },
  de: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Kostenlose Online-Spiele · Sofort Spielen!',
    byOriginals: 'von Jupki Originals',
    tagline: 'Sofort Spielen!',
    searchPlaceholder: '32+ Spiele suchen... (Drive, Subway, 2048)',
    random: 'Zufall',
    addGame: 'Spiel Hinzufügen',
    signIn: 'Mit Google anmelden',
    signOut: 'Abmelden',
    all: 'Alle',
    popular: 'Beliebt',
    arcade: 'Arcade',
    action: 'Action',
    puzzle: 'Puzzle',
    reflex: 'Reflex',
    classic: 'Klassiker',
    community: 'Community',
    favorites: 'Favoriten',
    backToAll: 'Alle Spiele',
    anotherGame: 'Nächstes Spiel',
    controls: 'STEUERUNG',
    score: 'Punkte',
    best: 'Rekord',
    favorite: 'Favorit',
    favorited: 'Gemerkt',
    restart: 'Neu starten',
    leaderboard: 'Globale Rangliste',
    noScoresYet: 'Noch keine Punkte. Werde #1!',
    saveScore: 'Punkte Speichern',
    scoreSaved: 'In der Rangliste gespeichert!',
    nextGames: 'Weitere Spiele',
    clickToPlay: 'Klick & Spiel',
    emptyTitle: 'Keine Spiele gefunden',
    emptyDesc: 'Wähle eine andere Kategorie oder setze die Suche zurück.',
    showAll: 'Alle Spiele zeigen',
    footerTag: 'Kostenlose HTML5-Spiele · Sofort im Browser spielen',
    about: 'Über uns',
    privacy: 'Datenschutz',
    terms: 'AGB',
    contact: 'Kontakt',
    openInBrowser: 'Im Browser öffnen zum Anmelden',
    deleteGame: 'Löschen',
    communityBadge: 'COMMUNITY',
    submitTitle: 'HTML5-Spiel auf Jupki veröffentlichen',
    submitHint: 'Füge eine HTTPS-URL (GameDistribution, GameMonetize oder eigenes Spiel) ein.',
    publishBtn: 'Veröffentlichen',
    cancel: 'Abbrechen',
    favSignInHint: 'Anmelden um Favoriten zu speichern',
  },
  fr: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Jeux en Ligne Gratuits · Jouez Maintenant !',
    byOriginals: 'par Jupki Originals',
    tagline: 'Jouez Maintenant !',
    searchPlaceholder: 'Chercher 32+ jeux... (Drive, Subway, 2048)',
    random: 'Aléatoire',
    addGame: 'Ajouter un Jeu',
    signIn: 'Connexion Google',
    signOut: 'Déconnexion',
    all: 'Tous',
    popular: 'Populaire',
    arcade: 'Arcade',
    action: 'Action',
    puzzle: 'Puzzle',
    reflex: 'Réflexe',
    classic: 'Classiques',
    community: 'Communauté',
    favorites: 'Favoris',
    backToAll: 'Tous les Jeux',
    anotherGame: 'Jeu Suivant',
    controls: 'COMMANDES',
    score: 'Score',
    best: 'Record',
    favorite: 'Favori',
    favorited: 'En Favoris',
    restart: 'Rejouer',
    leaderboard: 'Classement Mondial',
    noScoresYet: 'Aucun score encore. Soyez n°1 !',
    saveScore: 'Enregistrer',
    scoreSaved: 'Score enregistré !',
    nextGames: 'À Suivre',
    clickToPlay: 'Cliquer & Jouer',
    emptyTitle: 'Aucun jeu trouvé',
    emptyDesc: 'Essayez une autre catégorie ou effacez la recherche.',
    showAll: 'Voir Tous les Jeux',
    footerTag: 'Jeux HTML5 gratuits · Jouez instantanément sur PC et mobile',
    about: 'À propos',
    privacy: 'Confidentialité',
    terms: 'Conditions',
    contact: 'Contact',
    openInBrowser: 'Ouvrir dans le navigateur',
    deleteGame: 'Supprimer',
    communityBadge: 'COMMUNAUTÉ',
    submitTitle: 'Publier un Jeu HTML5 sur Jupki',
    submitHint: 'Collez une URL HTTPS (GameDistribution, GameMonetize ou votre propre jeu).',
    publishBtn: 'Publier',
    cancel: 'Annuler',
    favSignInHint: 'Connectez-vous pour synchroniser vos favoris',
  },
  it: {
    autoLabel: 'Auto',
    pageTitle: 'Jupki — Giochi Online Gratis · Gioca Subito!',
    byOriginals: 'di Jupki Originals',
    tagline: 'Gioca Subito!',
    searchPlaceholder: 'Cerca 32+ giochi... (Drive, Subway, 2048)',
    random: 'Casuale',
    addGame: 'Aggiungi Gioco',
    signIn: 'Accedi con Google',
    signOut: 'Esci',
    all: 'Tutti',
    popular: 'Popolari',
    arcade: 'Arcade',
    action: 'Azione',
    puzzle: 'Puzzle',
    reflex: 'Riflessi',
    classic: 'Classici',
    community: 'Community',
    favorites: 'Preferiti',
    backToAll: 'Tutti i Giochi',
    anotherGame: 'Prossimo Gioco',
    controls: 'COMANDI',
    score: 'Punti',
    best: 'Record',
    favorite: 'Preferito',
    favorited: 'Nei Preferiti',
    restart: 'Ricomincia',
    leaderboard: 'Classifica Globale',
    noScoresYet: 'Nessun punteggio. Diventa il n°1!',
    saveScore: 'Salva Punti',
    scoreSaved: 'Salvato in classifica!',
    nextGames: 'Prossimi Giochi',
    clickToPlay: 'Clicca e Gioca',
    emptyTitle: 'Nessun gioco trovato',
    emptyDesc: 'Prova un\'altra categoria o azzera la ricerca.',
    showAll: 'Mostra Tutti',
    footerTag: 'Giochi HTML5 gratis · Gioca subito su PC e mobile',
    about: 'Chi siamo',
    privacy: 'Privacy',
    terms: 'Termini',
    contact: 'Contatti',
    openInBrowser: 'Apri nel browser per accedere',
    deleteGame: 'Elimina',
    communityBadge: 'COMMUNITY',
    submitTitle: 'Pubblica un Gioco HTML5 su Jupki',
    submitHint: 'Incolla un URL HTTPS (GameDistribution, GameMonetize o il tuo gioco).',
    publishBtn: 'Pubblica Gioco',
    cancel: 'Annulla',
    favSignInHint: 'Accedi per salvare i tuoi preferiti',
  },
  ru: {
    autoLabel: 'Авто',
    pageTitle: 'Jupki — Бесплатные Онлайн Игры · Играй Сразу!',
    byOriginals: 'от Jupki Originals',
    tagline: 'Играй Сразу!',
    searchPlaceholder: 'Поиск среди 32+ игр... (Drive, Subway, 2048)',
    random: 'Случайная',
    addGame: 'Добавить',
    signIn: 'Войти через Google',
    signOut: 'Выйти',
    all: 'Все',
    popular: 'Популярные',
    arcade: 'Аркады',
    action: 'Экшен',
    puzzle: 'Головоломки',
    reflex: 'Реакция',
    classic: 'Классика',
    community: 'Сообщество',
    favorites: 'Избранное',
    backToAll: 'Все Игры',
    anotherGame: 'Другая Игра',
    controls: 'УПРАВЛЕНИЕ',
    score: 'Счёт',
    best: 'Рекорд',
    favorite: 'В избранное',
    favorited: 'В избранном',
    restart: 'Заново',
    leaderboard: 'Мировой Рейтинг',
    noScoresYet: 'Пока нет рекордов. Стань №1!',
    saveScore: 'Сохранить',
    scoreSaved: 'Сохранено в рейтинге!',
    nextGames: 'Дальше',
    clickToPlay: 'Играть',
    emptyTitle: 'Игры не найдены',
    emptyDesc: 'Выберите другую категорию или очистите поиск.',
    showAll: 'Показать Все',
    footerTag: 'Бесплатные HTML5 игры · Мгновенный запуск на ПК и телефоне',
    about: 'О нас',
    privacy: 'Конфиденциальность',
    terms: 'Условия',
    contact: 'Контакты',
    openInBrowser: 'Откройте в браузере для входа',
    deleteGame: 'Удалить',
    communityBadge: 'СООБЩЕСТВО',
    submitTitle: 'Добавить HTML5 игру на Jupki',
    submitHint: 'Вставьте HTTPS-ссылку (GameDistribution, GameMonetize или свою игру).',
    publishBtn: 'Опубликовать',
    cancel: 'Отмена',
    favSignInHint: 'Войдите, чтобы сохранять избранное',
  },
};
