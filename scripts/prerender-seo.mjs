import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const catalogPath = path.join(rootDir, 'src', 'games', 'realCatalog.ts');
const distIndexPath = path.join(distDir, 'index.html');

const SITE_URL = 'https://jupki.com';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function absUrl(u = '') {
  const s = String(u || '').trim();
  if (!s) return `${SITE_URL}/icon-512.png`;
  if (/^https?:\/\//i.test(s)) return s;
  return `${SITE_URL}${s.startsWith('/') ? '' : '/'}${s}`;
}

const CATEGORIES = [
  {
    id: 'popular',
    labelEn: 'Popular Games',
    labelTr: 'Popüler Oyunlar',
    labelDe: 'Beliebte Spiele',
    labelEs: 'Juegos Populares',
    labelPt: 'Jogos Populares',
    labelFr: 'Jeux Populaires',
    titleEn: 'Popular Free Online Games — Play Top 3D & HTML5 Games on Jupki',
    descEn:
      'Play the most popular free online 3D and HTML5 games instantly on Jupki.com — racing, FPS shooters, survival, sports and .io games with zero downloads.',
    headingEn: 'Popular Free Online Games',
    headingTr: 'En Popüler Ücretsiz Online Oyunlar',
    headingPt: 'Jogos Online Grátis Mais Populares',
    headingFr: 'Jeux en Ligne Gratuits les Plus Populaires',
    introEn:
      'Explore Jupki’s most played 3D WebGL and HTML5 browser hits. Every game launches instantly on desktop, tablet, and mobile with zero downloads.',
    introTr:
      'Jupki’de en çok oynanan 3D ve HTML5 tarayıcı oyunlarını keşfet. Tüm oyunlar bilgisayar, tablet ve telefonda indirme gerektirmeden anında açılır.',
    introPt:
      'Descubra os jogos 3D WebGL e HTML5 mais jogados do Jupki. Todos abrem na hora no PC, tablet e celular sem precisar baixar nada.',
    introFr:
      'Découvrez les jeux 3D WebGL et HTML5 les plus joués sur Jupki. Chaque jeu se lance instantanément sur PC, tablette et mobile sans téléchargement.',
    keywords: 'popular online games, free browser games, 3d webgl games, ücretsiz popüler oyunlar, jogos online gratis, jeux gratuits en ligne',
  },
  {
    id: 'racing',
    labelEn: 'Racing Games',
    labelTr: 'Araba Yarışı & Drift',
    labelDe: 'Rennspiele',
    labelEs: 'Juegos de Carreras',
    labelPt: 'Jogos de Corrida',
    labelFr: 'Jeux de Course',
    titleEn: 'Free Racing & Car Drift Games Online — Play 3D Driving Games | Jupki',
    descEn:
      'Play free 3D car racing, drift, rally, motorcycle stunt, bus and truck simulator games directly in your browser on Jupki.com — no downloads needed.',
    headingEn: 'Free Racing, Drift & Driving Games',
    headingTr: 'Ücretsiz Araba Yarışı, Drift ve Sürüş Oyunları',
    headingPt: 'Jogos Grátis de Corrida, Drift e Carros 3D',
    headingFr: 'Jeux Gratuits de Course, Drift et Conduite 3D',
    introEn:
      'Burn rubber across asphalt, ice, mountain cliffs and neon highways! Master drifting, nitro boosts, rally stages, stunt bikes and heavy cargo truck deliveries.',
    introTr:
      'Asfalt, buz, dağ yolları ve otoyollarda hızını göster! Drift, nitro, ralli etapları, motosiklet rampaları ve kamyon sürüş oyunlarını ücretsiz oyna.',
    introPt:
      'Acelere no asfalto, no gelo, nas montanhas e nas rodovias! Domine o drift, nitro, rali, motos acrobáticas e caminhões 3D grátis.',
    introFr:
      'Foncez sur l’asphalte, la glace, les routes de montagne et les autoroutes ! Maîtrisez le drift, le nitro, le rallye et les cascades à moto.',
    keywords: 'racing games, car drift games, 3d driving games, araba yarışı oyunları, jogos de corrida, jeux de course voiture',
  },
  {
    id: 'shooter',
    labelEn: 'Shooter & FPS Games',
    labelTr: 'Silah & FPS Oyunları',
    labelDe: 'Shooter & FPS Spiele',
    labelEs: 'Juegos de Disparos',
    labelPt: 'Jogos de Tiro & FPS',
    labelFr: 'Jeux de Tir & FPS',
    titleEn: 'Free 3D FPS & Shooter Games Online — Play Browser Shooters | Jupki',
    descEn:
      'Play free 5v5 tactical FPS, zombie survival shooters, arena deathmatch and 3D action gun games online on Jupki.com — instant WebGL gameplay.',
    headingEn: 'Free 3D FPS, Tactical & Zombie Shooter Games',
    headingTr: 'Ücretsiz 3D FPS, Taktiksel ve Zombi Nişancı Oyunları',
    headingPt: 'Jogos Grátis de Tiro, FPS 3D e Zumbis',
    headingFr: 'Jeux Gratuits de Tir, FPS 3D et Zombies',
    introEn:
      'Lock and load in fast-paced 5v5 street FPS matches, third-person tactical war zones, time-loop boss arenas and endless 3D zombie survival waves.',
    introTr:
      '5v5 sokak çatışmaları, üçüncü şahıs taktiksel savaş alanları, zaman döngülü boss arenaları ve zombi dalgalarına karşı 3D nişancı oyunlarına hemen katıl.',
    introPt:
      'Entre em combates FPS 5v5, missões de sniper, zonas de guerra táticas e ondas infinitas de zumbis em 3D direto no navegador.',
    introFr:
      'Plongez dans des matchs FPS 5v5 rapides, des missions de sniper, des zones de guerre tactiques et des vagues infinies de zombies 3D.',
    keywords: 'fps games, 3d shooter games, zombie shooter, silah oyunları, jogos de tiro 3d, jeux de tir fps',
  },
  {
    id: 'action',
    labelEn: 'Action & Parkour Games',
    labelTr: 'Aksiyon & Obby Parkur',
    labelDe: 'Action & Parkour Spiele',
    labelEs: 'Juegos de Acción',
    labelPt: 'Jogos de Ação & Obby',
    labelFr: 'Jeux d’Action & Obby',
    titleEn: 'Free 3D Action, Parkour & Survival Games Online | Jupki',
    descEn:
      'Play free 3D action, obby parkour, open-world chases, stickman fighting, horror escape and sandbox destruction games instantly on Jupki.com.',
    headingEn: 'Free Action, Obby Parkour & Adventure Games',
    headingTr: 'Ücretsiz Aksiyon, Obby Parkur ve Macera Oyunları',
    headingPt: 'Jogos Grátis de Ação, Obby Parkour e Aventura',
    headingFr: 'Jeux Gratuits d’Action, Parkour Obby et Aventure',
    introEn:
      'Jump into open-world heists, 50-door hotel horror escapes, floating obby obstacle courses, stickman martial arts clashes and physics destruction sandboxes.',
    introTr:
      'Açık dünya kovalamacaları, 50 kapılı korku oteli, uçan obby parkurları, çöp adam savaşları ve fizik tabanlı yıkım oyunlarında maceraya atıl.',
    introPt:
      'Encare fugas de terror, pistas de obby parkour, batalhas stickman em 3D e missões cheias de adrenalina sem baixar nada.',
    introFr:
      'Relevez des défis de parkour obby, des évasions d’horreur, des combats stickman 3D et des aventures intenses sans téléchargement.',
    keywords: 'action games, obby parkour games, survival games, aksiyon oyunları, jogos de ação, jeux d action parkour',
  },
  {
    id: 'sports',
    labelEn: 'Sports Games',
    labelTr: 'Spor Oyunları',
    labelDe: 'Sportspiele',
    labelEs: 'Juegos de Deportes',
    labelPt: 'Jogos de Esportes',
    labelFr: 'Jeux de Sport',
    titleEn: 'Free Sports Games Online — Soccer, Basketball & Volleyball | Jupki',
    descEn:
      'Play free online penalty shootout soccer, rooftop basketball shootout and 6v6 arcade volleyball games instantly in your browser on Jupki.com.',
    headingEn: 'Free Online Soccer, Basketball & Volleyball Games',
    headingTr: 'Ücretsiz Online Futbol, Basketbol ve Voleybol Oyunları',
    headingPt: 'Jogos Online Grátis de Futebol, Basquete e Esportes',
    headingFr: 'Jeux Gratuits de Football, Basket et Sports en Ligne',
    introEn:
      'Bend game-winning penalty kicks, drain rooftop basketball swishes against crosswinds and dominate 6v6 national team volleyball tournaments.',
    introTr:
      'Kavisli penaltı golleri at, rüzgâra karşı çatı basketbolunda seri yakala ve 6v6 milli takım voleybol turnuvalarında kupayı kaldır.',
    introPt:
      'Faça gols decisivos nos pênaltis, acerte cestas de basquete, suba no ringue de boxe 3D e vença torneios de vôlei grátis.',
    introFr:
      'Marquez des pénaltys décisifs, enchaînez les paniers de basket, montez sur le ring de boxe 3D et gagnez des tournois de volley.',
    keywords: 'sports games, soccer penalty games, basketball games, futbol oyunları, jogos de futebol, jeux de football sport',
  },
  {
    id: 'io',
    labelEn: '.IO Games',
    labelTr: '.IO Oyunları',
    labelDe: '.IO Spiele',
    labelEs: 'Juegos .IO',
    labelPt: 'Jogos .IO',
    labelFr: 'Jeux .IO',
    titleEn: 'Free .IO & Arena Games Online — Play Instant Multiplayer Hits | Jupki',
    descEn:
      'Play fast-paced free .io snake battles, arena fighters and competitive browser games on Jupki.com with zero downloads on desktop and mobile.',
    headingEn: 'Free .IO & Competitive Arena Games',
    headingTr: 'Ücretsiz .IO ve Rekabetçi Arena Oyunları',
    headingPt: 'Jogos .IO Grátis e Arenas Competitivas',
    headingFr: 'Jeux .IO Gratuits et Arènes Compétitives',
    introEn:
      'Grow your 3D snake, outsmart rivals in fast arena skirmishes and climb to the top in quick-session .io games built for desktop and touch screens.',
    introTr:
      '3D yılanını büyüt, hızlı arena savaşlarında rakiplerini alt et ve masaüstü ile mobilde anında oynanan .io oyunlarında zirveye çık.',
    introPt:
      'Faça sua cobra 3D crescer, libere tornados gigantes e domine arenas multiplayer .io rápidas no PC e no celular.',
    introFr:
      'Faites grandir votre serpent 3D, déclenchez des tornades géantes et dominez les arènes multijoueurs .io sur PC et mobile.',
    keywords: 'io games, snake io games, arena browser games, io oyunları, jogos io, jeux io multijoueur',
  },
  {
    id: 'puzzle',
    labelEn: 'Puzzle & Brain Games',
    labelTr: 'Bulmaca & Zeka Oyunları',
    labelDe: 'Puzzle & Denkspiele',
    labelEs: 'Juegos de Puzle',
    labelPt: 'Jogos de Puzzle & Lógica',
    labelFr: 'Jeux de Puzzle & Logique',
    titleEn: 'Free Puzzle & Brain Games Online — 2048, Match 3 & Physics | Jupki',
    descEn:
      'Play free online 3D Cube 2048, Match-3 candy puzzles and physics bankshot brain teasers instantly on Jupki.com — relaxing and sharp fun.',
    headingEn: 'Free Puzzle, 2048 & Match-3 Brain Games',
    headingTr: 'Ücretsiz Bulmaca, 2048 ve Zeka Oyunları',
    headingPt: 'Jogos Grátis de Puzzle, 2048 e Raciocínio',
    headingFr: 'Jeux Gratuits de Puzzle, 2048 et Logique',
    introEn:
      'Sharpen your mind with physics 2048 cube merging, 100-level Match-3 combos and clever ricochet bankshot puzzles playable anywhere.',
    introTr:
      'Fizik motorlu 2048 küp birleştirme, 100 bölümlü 3’lü eşleştirme komboları ve akıllı sektirme bulmacalarıyla zihnini çalıştır.',
    introPt:
      'Treine seu raciocínio com cubos 2048 em 3D, combos Match-3 de 100 fases e quebra-cabeças de lógica relaxantes.',
    introFr:
      'Stimulez votre esprit avec 2048 en 3D, des combos Match-3 à 100 niveaux et des casse-têtes de logique accessibles partout.',
    keywords: 'puzzle games, 2048 games, match 3 games, bulmaca oyunları, jogos de quebra cabeça, jeux de puzzle réflexion',
  },
  {
    id: 'arcade',
    labelEn: 'Arcade Games',
    labelTr: 'Arcade Oyunları',
    labelDe: 'Arcade Spiele',
    labelEs: 'Juegos Arcade',
    labelPt: 'Jogos Arcade',
    labelFr: 'Jeux d’Arcade',
    titleEn: 'Free Arcade & Endless Games Online — Instant Browser Fun | Jupki',
    descEn:
      'Play free online arcade, endless runners, tank wave shooters, sandbox games and quick-reflex HTML5 classics on Jupki.com.',
    headingEn: 'Free Arcade & Endless Browser Games',
    headingTr: 'Ücretsiz Arcade ve Refleks Oyunları',
    headingPt: 'Jogos Arcade e de Reflexo Grátis',
    headingFr: 'Jeux d’Arcade et de Réflexes Gratuits',
    introEn:
      'Jump straight into instant arcade action — dodge obstacles above the clouds, defend cities from robot swarms and chase high scores on any screen.',
    introTr:
      'Anında arcade eğlencesine dal — bulutların üzerinde engelleri aş, şehri mekanik sürülerden koru ve her ekranda yeni rekorlar kır.',
    introPt:
      'Mergulhe na ação arcade instantânea, desvie de obstáculos, defenda estações espaciais e bata recordes em qualquer tela.',
    introFr:
      'Plongez dans l’action arcade instantanée, évitez les obstacles, défendez des stations spatiales et battez vos records.',
    keywords: 'arcade games, endless runner games, html5 games, arcade oyunları, jogos arcade, jeux d arcade gratuits',
  },
  {
    id: 'two-player',
    labelEn: '2 Player Games',
    labelTr: '2 Kişilik Oyunlar',
    labelDe: '2 Spieler Spiele',
    labelEs: 'Juegos de 2 Jugadores',
    labelPt: 'Jogos de 2 Jogadores',
    labelFr: 'Jeux à 2 Joueurs',
    titleEn: 'Free 2 Player & Multiplayer Games Online — Play With Friends | Jupki',
    descEn:
      'Play free 2 player, local co-op, 1v1 duels and online multiplayer browser games with friends on Jupki.com — zero downloads on PC and mobile.',
    headingEn: 'Free 2 Player & Multiplayer Games',
    headingTr: 'Ücretsiz 2 Kişilik ve Çok Oyunculu Oyunlar',
    headingPt: 'Jogos Grátis de 2 Jogadores e Multiplayer',
    headingFr: 'Jeux Gratuits à 2 Joueurs et Multijoueurs',
    introEn:
      'Challenge your friends in 1v1 duels, split-screen racing, soccer shootouts, stickman battles and online multiplayer arenas — instant play with zero downloads.',
    introTr:
      'Arkadaşınla 1v1 düellolar, araba yarışları, futbol maçları, çöp adam savaşları ve çok oyunculu arenalarda hemen kapış — indirme gerektirmez.',
    introPt:
      'Desafie seus amigos em duelos 1v1, Gamão 3D, tiros em equipe, corridas Obby e arenas multiplayer instantâneas sem baixar.',
    introFr:
      'Défiez vos amis dans des duels 1v1, Backgammon 3D, matchs en équipe, courses Obby et arènes multijoueurs sans téléchargement.',
    keywords: '2 player games, two player games, multiplayer games, 2 kişilik oyunlar, jogos de 2 jogadores, jeux à 2 joueurs',
  },
];

const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

function genreLabel(cat) {
  const map = {
    popular: 'Popular',
    racing: 'Racing',
    action: 'Action',
    shooter: 'Shooter',
    sports: 'Sports',
    arcade: 'Arcade',
    puzzle: 'Puzzle',
    io: 'Multiplayer .IO',
    'two-player': '2 Player Multiplayer',
  };
  return map[cat] || 'Browser Game';
}

const ALT_LOCALES = [
  { code: 'tr', ogLocale: 'tr_TR', prefix: '/tr', homeTitle: 'Jupki — Ücretsiz Online Oyunlar · İndirmeden Hemen Oyna', homeDesc: 'Jupki.com üzerinde 100+ ücretsiz 3D araba yarışı, 2 kişilik oyunlar, FPS nişancı, aksiyon, spor, .io ve bulmaca oyunlarını indirmeden hemen oyna!', homeH1: 'Jupki — Ücretsiz Online 3D ve HTML5 Oyunlar' },
  { code: 'de', ogLocale: 'de_DE', prefix: '/de', homeTitle: 'Jupki — Kostenlose Online-Spiele · Sofort im Browser Spielen', homeDesc: 'Spiele 100+ kostenlose 3D-Rennspiele, 2-Spieler-Spiele, FPS-Shooter, Action, Sport, .IO und Puzzle-Spiele sofort im Browser auf Jupki.com — ohne Download.', homeH1: 'Jupki — Kostenlose Online 3D- & HTML5-Spiele' },
  { code: 'es', ogLocale: 'es_ES', prefix: '/es', homeTitle: 'Jupki — Juegos Online Gratis · Juega al Instante Sin Descargas', homeDesc: 'Juega gratis a más de 100 juegos online en 3D y HTML5: carreras, 2 jugadores, disparos FPS, acción, deportes, .io y puzles en Jupki.com.', homeH1: 'Jupki — Juegos Online Gratis en 3D y HTML5' },
  { code: 'pt', ogLocale: 'pt_BR', prefix: '/pt', homeTitle: 'Jupki — Jogos Online Grátis · Jogue Agora Sem Baixar', homeDesc: 'Jogue grátis mais de 100 jogos online em 3D e HTML5 no Jupki.com: corrida, 2 jogadores, tiro FPS, ação, esportes, .io e quebra-cabeças no navegador!', homeH1: 'Jupki — Jogos Online Grátis em 3D e HTML5' },
  { code: 'fr', ogLocale: 'fr_FR', prefix: '/fr', homeTitle: 'Jupki — Jeux en Ligne Gratuits · Jouez Sans Téléchargement', homeDesc: 'Jouez gratuitement à plus de 100 jeux en ligne 3D et HTML5 sur Jupki.com : course, 2 joueurs, tir FPS, action, sport, .io et puzzle instantanément !', homeH1: 'Jupki — Jeux en Ligne Gratuits 3D & HTML5' },
];

function buildHreflang(relPath) {
  const enUrl = `${SITE_URL}${relPath}`;
  return [
    { lang: 'en', href: enUrl },
    { lang: 'tr', href: `${SITE_URL}/tr${relPath}` },
    { lang: 'de', href: `${SITE_URL}/de${relPath}` },
    { lang: 'es', href: `${SITE_URL}/es${relPath}` },
    { lang: 'pt', href: `${SITE_URL}/pt${relPath}` },
    { lang: 'fr', href: `${SITE_URL}/fr${relPath}` },
    { lang: 'x-default', href: enUrl },
  ];
}

function applyPageMeta(
  baseHtml,
  { title, desc, cover, canonical, ldBlocks, noscriptHtml, htmlLang = 'en', ogLocale = 'en_US', hreflangLinks = [] }
) {
  let html = baseHtml;
  html = html.replace(/<html lang="[^"]*">/, `<html lang="${escapeHtml(htmlLang)}">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(desc)}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeHtml(desc)}" />`
  );
  html = html.replace(
    /<meta property="og:image" content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${escapeHtml(cover)}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`
  );
  html = html.replace(
    /<meta property="og:locale" content="[^"]*"\s*\/?>/,
    `<meta property="og:locale" content="${escapeHtml(ogLocale)}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeHtml(desc)}" />`
  );
  html = html.replace(
    /<meta name="twitter:image" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${escapeHtml(cover)}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  if (hreflangLinks && hreflangLinks.length) {
    const altTags = hreflangLinks
      .map((a) => `  <link rel="alternate" hreflang="${escapeHtml(a.lang)}" href="${escapeHtml(a.href)}" />`)
      .join('\n');
    html = html.replace('</head>', `${altTags}\n</head>`);
  }
  if (ldBlocks && ldBlocks.length) {
    const ldTags = ldBlocks
      .map((obj) => `  <script type="application/ld+json">${safeJsonLd(obj)}</script>`)
      .join('\n');
    html = html.replace('</head>', `${ldTags}\n</head>`);
  }
  if (noscriptHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root"></div>\n${noscriptHtml}`);
  }
  return html;
}

async function fetchLiveFirestoreCatalog() {
  const cfgPath = path.join(rootDir, 'firebase-applet-config.json');
  if (!fs.existsSync(cfgPath)) return { customGames: [], hiddenIds: new Set() };
  try {
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    const base = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents`;
    const headers = { 'Content-Type': 'application/json', Referer: `${SITE_URL}/` };

    const [gamesRes, settingsRes] = await Promise.all([
      fetch(`${base}:runQuery?key=${cfg.apiKey}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'custom_games' }], limit: 500 } }),
        signal: AbortSignal.timeout(10000),
      }),
      fetch(`${base}/portal_config/settings?key=${cfg.apiKey}`, {
        headers: { Referer: `${SITE_URL}/` },
        signal: AbortSignal.timeout(10000),
      }),
    ]);

    const hiddenIds = new Set();
    if (settingsRes.ok) {
      const s = await settingsRes.json();
      for (const v of s?.fields?.hiddenIds?.arrayValue?.values || []) {
        if (v?.stringValue) hiddenIds.add(v.stringValue);
      }
    }

    const customGames = [];
    if (gamesRes.ok) {
      const rows = await gamesRes.json();
      for (const row of Array.isArray(rows) ? rows : []) {
        const f = row?.document?.fields;
        if (!f) continue;
        const str = (k) => (typeof f[k]?.stringValue === 'string' ? f[k].stringValue.trim() : '');
        const slug = str('slug');
        const title = str('title');
        const id = str('id');
        const coverUrl = str('coverUrl');
        const embedUrl = str('embedUrl');
        const category = str('category') || 'arcade';
        if (!slug || !title || !id || !coverUrl || !/^[a-z0-9-]+$/.test(slug)) continue;
        customGames.push({
          id,
          slug,
          title,
          categories: [category],
          description: str('description') || `Play ${title} free online directly in your browser on Jupki.com.`,
          descriptionTr: str('descriptionTr'),
          instructions: str('instructions'),
          instructionsTr: str('instructionsTr'),
          coverUrl,
          bannerUrl: str('bannerUrl') || coverUrl,
          embedUrl,
          orientation: str('orientation') || 'landscape',
          isCustom: true,
        });
      }
    }
    return { customGames, hiddenIds };
  } catch (err) {
    console.warn('[prerender-seo] Live Firestore catalog sync skipped (offline fallback):', err?.message || err);
    return { customGames: [], hiddenIds: new Set() };
  }
}

const catalogSrc = fs.readFileSync(catalogPath, 'utf8');
const match = catalogSrc.match(/export const FEATURED_STUDIO_GAMES: StudioGame\[\] = (\[[\s\S]*?\]);/);
if (!match) {
  throw new Error('Could not parse FEATURED_STUDIO_GAMES from src/games/realCatalog.ts');
}
const staticGames = JSON.parse(match[1]);

const aiCatalogPath = path.join(rootDir, 'src', 'games', 'aiCatalog.json');
let aiGames = [];
if (fs.existsSync(aiCatalogPath)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(aiCatalogPath, 'utf8'));
    if (Array.isArray(parsed)) aiGames = parsed;
  } catch {
    aiGames = [];
  }
}

const { customGames: liveCustomGames, hiddenIds } = await fetchLiveFirestoreCatalog();

const games = [];
const seenSlugs = new Set();
const seenIds = new Set();
const seenEmbeds = new Set();
for (const g of [...liveCustomGames, ...aiGames, ...staticGames]) {
  const emb = (g.embedUrl || '').trim().toLowerCase().replace(/\/+$/, '');
  if (!g.slug || !g.coverUrl || hiddenIds.has(g.id) || hiddenIds.has(`del:${g.id}`) || seenSlugs.has(g.slug) || seenIds.has(g.id) || (emb && seenEmbeds.has(emb))) {
    continue;
  }
  seenSlugs.add(g.slug);
  seenIds.add(g.id);
  if (emb) seenEmbeds.add(emb);
  games.push(g);
}
const liveAddedCount = games.filter((g) => g.isCustom).length;

const baseHtml = fs.readFileSync(distIndexPath, 'utf8');
const today = new Date().toISOString().slice(0, 10);

// 1. Enrich homepage dist/index.html with ItemList + localized FAQPage JSON-LD & indexable links
function buildHomeFaqLd(code) {
  const map = {
    en: [
      ['Are all games on Jupki.com completely free to play?', 'Yes! Every 3D WebGL and HTML5 game on Jupki.com is 100% free to play with no subscriptions, no downloads, and no intrusive in-game ad popups.'],
      ['Do I need to download or install anything to play?', 'No downloads or plugins are needed. All 100+ Jupki games launch directly inside your desktop or mobile web browser in seconds.'],
      ['Can I play Jupki games on my phone or tablet?', 'Yes, every Jupki game is optimized for iPhone, Android smartphones, tablets, and desktop computers with responsive touch and keyboard controls.'],
      ['How do I save my favorite games?', 'Click the Favorite heart icon on any game to save it locally or sign in with Google to sync your favorite titles across all devices.'],
    ],
    tr: [
      ['Jupki.com üzerindeki tüm oyunlar gerçekten ücretsiz mi?', 'Evet! Jupki.com’daki 100+ 3D WebGL ve HTML5 oyunun tamamı %100 ücretsizdir; abonelik, indirme veya oyun içi kesici reklam yoktur.'],
      ['Oyun oynamak için indirme veya kurulum gerekiyor mu?', 'Hayır, hiçbir dosya veya uygulama indirmenize gerek yok. Tüm oyunlar bilgisayar, telefon ve tablet tarayıcısında saniyeler içinde açılır.'],
      ['Jupki oyunları telefonda ve tablette çalışır mı?', 'Evet, tüm oyunlar iPhone, Android telefon, tablet ve bilgisayar ekranlarına özel dokunmatik ve klavye kontrolleriyle uyumludur.'],
      ['Favori oyunlarımı nasıl kaydederim?', 'Herhangi bir oyundaki kalp (Favori) butonuna tıklayarak oyunlarını kaydedebilir, Google ile giriş yapıp tüm cihazlarında senkronize edebilirsin.'],
    ],
    de: [
      ['Sind alle Spiele auf Jupki.com kostenlos?', 'Ja! Alle 100+ 3D-WebGL- und HTML5-Spiele auf Jupki.com sind zu 100 % kostenlos ohne Abo oder Download.'],
      ['Muss ich etwas herunterladen, um zu spielen?', 'Nein, alle Spiele starten direkt in Sekunden in deinem Desktop- oder Mobil-Browser ohne Installation.'],
      ['Funktionieren Jupki-Spiele auf Handy und Tablet?', 'Ja, alle Spiele unterstützen Touch-Steuerung auf iPhone, Android und Tablet sowie Tastatur und Maus am PC.'],
    ],
    es: [
      ['¿Todos los juegos en Jupki.com son gratis?', '¡Sí! Los más de 100 juegos 3D WebGL y HTML5 en Jupki.com son 100 % gratis, sin suscripciones ni descargas.'],
      ['¿Necesito descargar algo para jugar?', 'No necesitas instalar nada: todos los juegos cargan al instante directamente en tu navegador web.'],
      ['¿Puedo jugar en celular y tablet?', 'Sí, Jupki funciona perfectamente en iPhone, Android, tablets y PC con controles táctiles y de teclado.'],
    ],
    pt: [
      ['Todos os jogos no Jupki.com são gratuitos?', 'Sim! Todos os mais de 100 jogos 3D WebGL e HTML5 no Jupki.com são 100% grátis, sem downloads e sem anúncios interrompendo a partida.'],
      ['Preciso baixar algum aplicativo para jogar?', 'Não! Todos os jogos abrem na hora diretamente no navegador do seu celular, tablet ou computador.'],
      ['Os jogos funcionam no celular?', 'Sim, todos os jogos são otimizados para Android, iPhone, tablet e PC com controles por toque e teclado.'],
    ],
    fr: [
      ['Tous les jeux sur Jupki.com sont-ils gratuits ?', 'Oui ! Plus de 100 jeux 3D WebGL et HTML5 sur Jupki.com sont 100 % gratuits, sans abonnement ni téléchargement.'],
      ['Faut-il installer quelque chose pour jouer ?', 'Aucun téléchargement requis : chaque jeu démarre instantanément dans votre navigateur PC ou mobile.'],
      ['Puis-je jouer sur téléphone et tablette ?', 'Oui, Jupki est optimisé pour iPhone, Android, tablettes et ordinateurs avec commandes tactiles et clavier.'],
    ],
  };
  const pairs = map[code] || map.en;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: pairs.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

function buildCatFaqLd(code, label, count, top3Names) {
  const l = label.toLowerCase();
  const map = {
    en: [
      [`Are ${label} on Jupki.com free to play?`, `Yes! All ${count} ${l} on Jupki.com are 100% free to play online with no downloads or registration.`],
      [`What are the best ${l} on Jupki?`, `Top ${l} on Jupki.com include ${top3Names}, all playable instantly in your desktop or mobile browser.`],
      [`Can I play ${l} on mobile and desktop?`, `Yes, Jupki ${l} run smoothly in Chrome, Safari, and Edge across PC, tablet, iPhone, and Android.`],
    ],
    tr: [
      [`Jupki.com’daki ${label} ücretsiz mi?`, `Evet! Jupki.com üzerindeki ${count} adet ${l} %100 ücretsizdir; indirme veya üyelik gerektirmeden hemen oynanır.`],
      [`En popüler ${l} hangileri?`, `Jupki’de en çok oynanan ${l} arasında ${top3Names} yer alır; hepsi tarayıcıda anında açılır.`],
      [`${label} telefondan oynanabilir mi?`, `Evet, tüm ${l} iPhone, Android telefon, tablet ve bilgisayarda dokunmatik ve klavye desteğiyle sorunsuz çalışır.`],
    ],
    de: [
      [`Sind die ${label} auf Jupki.com kostenlos?`, `Ja! Alle ${count} ${label} auf Jupki.com sind 100 % kostenlos ohne Download oder Anmeldung spielbar.`],
      [`Welche sind die beliebtesten ${label}?`, `Zu den Top-${label} zählen ${top3Names} — alle direkt im Browser auf PC und Handy spielbar.`],
    ],
    es: [
      [`¿Son gratis los ${l} en Jupki.com?`, `¡Sí! Los ${count} ${l} en Jupki.com son 100 % gratis, sin descargas ni registro.`],
      [`¿Cuáles son los mejores ${l}?`, `Entre los más jugados destacan ${top3Names}, disponibles al instante en PC y móvil.`],
    ],
    pt: [
      [`Os ${l} no Jupki.com são gratuitos?`, `Sim! Todos os ${count} ${l} no Jupki.com são 100% grátis, sem precisar baixar nada.`],
      [`Quais são os melhores ${l}?`, `Os destaques incluem ${top3Names}, todos jogáveis instantaneamente no celular e computador.`],
    ],
    fr: [
      [`Les ${l} sur Jupki.com sont-ils gratuits ?`, `Oui ! Les ${count} ${l} sur Jupki.com sont 100 % gratuits, sans téléchargement ni inscription.`],
      [`Quels sont les meilleurs ${l} ?`, `Parmi les plus populaires figurent ${top3Names}, jouables immédiatement sur PC et mobile.`],
    ],
  };
  const pairs = map[code] || map.en;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: pairs.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

const buildHomeItemListLd = (prefix = '', name = 'Popular Free Online Games on Jupki') => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name,
  url: `${SITE_URL}${prefix}/`,
  numberOfItems: games.length,
  itemListElement: games.slice(0, 24).map((g, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: g.title,
    url: `${SITE_URL}${prefix}/game/${g.slug}/`,
    image: absUrl(g.coverUrl),
  })),
});

const homeItemListLd = buildHomeItemListLd('', 'Popular Free Online Games on Jupki');
const homeFaqLd = buildHomeFaqLd('en');

const homeNoscript = `<noscript>
  <main style="max-width:960px;margin:24px auto;padding:20px;background:#fff;border-radius:16px;font-family:sans-serif;color:#0d223b">
    <h1>Jupki — Free Online 3D &amp; HTML5 Games</h1>
    <p>Play ${games.length}+ curated free online racing, 2-player, shooting, action, sports, .io, arcade and puzzle games instantly in your browser on Jupki.com — zero downloads, no in-game ads.</p>
    <p lang="tr">Jupki.com üzerinde ${games.length}+ ücretsiz 3D araba yarışı, 2 kişilik, FPS nişancı, aksiyon, obby parkur, spor, .io, bulmaca ve arcade oyunlarını indirmeden hemen oyna.</p>
    <nav aria-label="Game Categories">
      <h2>Game Categories</h2>
      <ul>
        ${CATEGORIES.map(
          (c) => `<li><a href="/category/${escapeHtml(c.id)}/">${escapeHtml(c.labelEn)} (${escapeHtml(c.labelTr)})</a> — ${escapeHtml(c.descEn)}</li>`
        ).join('\n        ')}
      </ul>
    </nav>
    <section>
      <h2>Featured Free Online Games</h2>
      <ul>
        ${games
          .map(
            (g) =>
              `<li><a href="/game/${escapeHtml(g.slug)}/">${escapeHtml(g.title)}</a> — ${escapeHtml((g.description || '').slice(0, 140))}</li>`
          )
          .join('\n        ')}
      </ul>
    </section>
  </main>
</noscript>`;

const homeHreflangs = buildHreflang('/');
const homeHreflangTags = homeHreflangs
  .map((a) => `  <link rel="alternate" hreflang="${escapeHtml(a.lang)}" href="${escapeHtml(a.href)}" />`)
  .join('\n');

const enrichedHomeHtml = baseHtml
  .replace(
    '</head>',
    `${homeHreflangTags}\n  <script type="application/ld+json">${safeJsonLd(homeItemListLd)}</script>\n  <script type="application/ld+json">${safeJsonLd(homeFaqLd)}</script>\n</head>`
  )
  .replace('<div id="root"></div>', `<div id="root"></div>\n${homeNoscript}`);

fs.writeFileSync(distIndexPath, enrichedHomeHtml, 'utf8');

// 1b. Generate localized HTTP 200 homepages for TR, DE, ES, PT, FR (/tr/, /de/, /es/, /pt/, /fr/)
const catLabelForLoc = (c, code) =>
  ({ tr: c.labelTr, de: c.labelDe, es: c.labelEs, pt: c.labelPt, fr: c.labelFr }[code] || c.labelEn);

for (const loc of ALT_LOCALES) {
  const canonical = `${SITE_URL}${loc.prefix}/`;
  const locNoscript = `<noscript>
  <main style="max-width:960px;margin:24px auto;padding:20px;background:#fff;border-radius:16px;font-family:sans-serif;color:#0d223b">
    <h1>${escapeHtml(loc.homeH1)}</h1>
    <p>${escapeHtml(loc.homeDesc)}</p>
    <nav aria-label="Categories">
      <ul>
        ${CATEGORIES.map(
          (c) => `<li><a href="${loc.prefix}/category/${escapeHtml(c.id)}/">${escapeHtml(catLabelForLoc(c, loc.code))}</a></li>`
        ).join('\n        ')}
      </ul>
    </nav>
    <ul>
      ${games
        .map(
          (g) =>
            `<li><a href="${loc.prefix}/game/${escapeHtml(g.slug)}/">${escapeHtml(g.title)}</a> — ${escapeHtml(((loc.code === 'tr' && g.descriptionTr) || g.description || '').slice(0, 140))}</li>`
        )
        .join('\n      ')}
    </ul>
  </main>
</noscript>`;
  const locHtml = applyPageMeta(baseHtml, {
    title: loc.homeTitle,
    desc: loc.homeDesc,
    cover: `${SITE_URL}/icon-512.png`,
    canonical,
    htmlLang: loc.code,
    ogLocale: loc.ogLocale,
    hreflangLinks: homeHreflangs,
    ldBlocks: [buildHomeItemListLd(loc.prefix, loc.homeH1), buildHomeFaqLd(loc.code)],
    noscriptHtml: locNoscript,
  });
  const locDir = path.join(distDir, loc.code);
  fs.mkdirSync(locDir, { recursive: true });
  fs.writeFileSync(path.join(locDir, 'index.html'), locHtml, 'utf8');
}

// 2. Generate 54 pre-rendered HTTP 200 static Category Landing Pages (9 categories × 6 languages)
const categorySitemapMeta = [];

for (const cat of CATEGORIES) {
  const canonical = `${SITE_URL}/category/${cat.id}/`;
  const catGames =
    cat.id === 'popular'
      ? games
      : games.filter((g) => Array.isArray(g.categories) && g.categories.includes(cat.id));
  const listGames = catGames.length ? catGames : games.slice(0, 12);
  const cover = absUrl(listGames[0]?.coverUrl);
  const top3Names =
    listGames
      .slice(0, 3)
      .map((g) => g.title)
      .join(', ') || 'Jupki Originals';

  categorySitemapMeta.push({
    id: cat.id,
    loc: canonical,
    cover,
    title: cat.headingEn,
    count: listGames.length,
  });

  const buildCatItemListLd = (prefix, heading) => ({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${heading} — Jupki`,
    url: `${SITE_URL}${prefix}/category/${cat.id}/`,
    numberOfItems: listGames.length,
    itemListElement: listGames.map((g, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: g.title,
      url: `${SITE_URL}${prefix}/game/${g.slug}/`,
      image: absUrl(g.coverUrl),
    })),
  });

  const itemListLd = buildCatItemListLd('', cat.headingEn);

  const collectionPageLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: cat.headingEn,
    url: canonical,
    description: cat.descEn,
    keywords: cat.keywords,
    inLanguage: 'en',
    isPartOf: {
      '@type': 'WebSite',
      name: 'Jupki',
      url: `${SITE_URL}/`,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: listGames.length,
      itemListElement: listGames.slice(0, 12).map((g, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${SITE_URL}/game/${g.slug}/`,
        name: g.title,
      })),
    },
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Jupki Games', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: cat.labelEn, item: canonical },
    ],
  };

  const catFaqLd = buildCatFaqLd('en', cat.labelEn, listGames.length, top3Names);

  const otherCatLinks = CATEGORIES.filter((c) => c.id !== cat.id)
    .map((c) => `<li><a href="/category/${escapeHtml(c.id)}/">${escapeHtml(c.labelEn)}</a></li>`)
    .join('');

  const catNoscript = `<noscript>
  <main style="max-width:960px;margin:24px auto;padding:20px;background:#fff;border-radius:16px;font-family:sans-serif;color:#0d223b">
    <nav aria-label="Breadcrumb"><a href="/">Jupki Home</a> &rsaquo; <span>${escapeHtml(cat.labelEn)}</span></nav>
    <h1>${escapeHtml(cat.headingEn)}</h1>
    <p>${escapeHtml(cat.introEn)}</p>
    <ul>
      ${listGames
        .map(
          (g) =>
            `<li><a href="/game/${escapeHtml(g.slug)}/">${escapeHtml(g.title)}</a> — ${escapeHtml((g.description || '').slice(0, 140))}</li>`
        )
        .join('\n      ')}
    </ul>
    <nav aria-label="Other Categories">
      <h3>More Free Game Categories</h3>
      <ul>${otherCatLinks}</ul>
    </nav>
  </main>
</noscript>`;

  const catHreflangs = buildHreflang(`/category/${cat.id}/`);

  const html = applyPageMeta(baseHtml, {
    title: cat.titleEn,
    desc: cat.descEn.slice(0, 160),
    cover,
    canonical,
    hreflangLinks: catHreflangs,
    ldBlocks: [collectionPageLd, itemListLd, breadcrumbLd, catFaqLd],
    noscriptHtml: catNoscript,
  });

  const catDir = path.join(distDir, 'category', cat.id);
  fs.mkdirSync(catDir, { recursive: true });
  fs.writeFileSync(path.join(catDir, 'index.html'), html, 'utf8');

  const locCopyByLang = {
    tr: {
      title: `${cat.headingTr} — Ücretsiz Online Oyna | Jupki`,
      desc: cat.introTr.slice(0, 160),
      heading: cat.headingTr,
      intro: cat.introTr,
      label: cat.labelTr,
      homeName: 'Jupki Oyunları',
    },
    de: {
      title: `Kostenlose ${cat.labelDe} Online — Sofort Spielen | Jupki`,
      desc: `Spiele kostenlose ${cat.labelDe} auf Jupki.com — ${top3Names} und mehr sofort ohne Download!`.slice(0, 160),
      heading: `Kostenlose ${cat.labelDe} Online`,
      intro: `Entdecke ${listGames.length} kostenlose 3D- und HTML5-Spiele wie ${top3Names} direkt im Browser auf PC, Tablet und Handy.`,
      label: cat.labelDe,
      homeName: 'Jupki Spiele',
    },
    es: {
      title: `${cat.labelEs} Gratis Online — Juega Ya | Jupki`,
      desc: `Juega gratis online a los mejores ${cat.labelEs.toLowerCase()} como ${top3Names} al instante en Jupki.com sin descargas.`.slice(0, 160),
      heading: `${cat.labelEs} Gratis Online`,
      intro: `Disfruta de ${listGames.length} juegos 3D y HTML5 gratis como ${top3Names} en PC, tablet y móvil sin descargas.`,
      label: cat.labelEs,
      homeName: 'Juegos Jupki',
    },
    pt: {
      title: `${cat.headingPt} — Jogue Grátis Online | Jupki`,
      desc: `${cat.introPt}`.slice(0, 160),
      heading: cat.headingPt,
      intro: `${cat.introPt} Jogue ${top3Names} e mais ${listGames.length} títulos grátis no navegador.`,
      label: cat.labelPt,
      homeName: 'Jogos Jupki',
    },
    fr: {
      title: `${cat.headingFr} — Jouez Gratuitement en Ligne | Jupki`,
      desc: `${cat.introFr}`.slice(0, 160),
      heading: cat.headingFr,
      intro: `${cat.introFr} Jouez à ${top3Names} et ${listGames.length} jeux gratuits sans téléchargement.`,
      label: cat.labelFr,
      homeName: 'Jeux Jupki',
    },
  };

  for (const loc of ALT_LOCALES) {
    const lc = locCopyByLang[loc.code];
    const locCanonical = `${SITE_URL}${loc.prefix}/category/${cat.id}/`;
    const locBreadcrumbLd = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: lc.homeName, item: `${SITE_URL}${loc.prefix}/` },
        { '@type': 'ListItem', position: 2, name: lc.label, item: locCanonical },
      ],
    };
    const locItemListLd = buildCatItemListLd(loc.prefix, lc.heading);
    const locCollectionLd = {
      ...collectionPageLd,
      name: lc.heading,
      url: locCanonical,
      description: lc.desc,
      inLanguage: loc.code,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: listGames.length,
        itemListElement: listGames.slice(0, 12).map((g, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${SITE_URL}${loc.prefix}/game/${g.slug}/`,
          name: g.title,
        })),
      },
    };
    const locCatFaqLd = buildCatFaqLd(loc.code, lc.label, listGames.length, top3Names);
    const locCatNoscript = `<noscript>
  <main style="max-width:960px;margin:24px auto;padding:20px;background:#fff;border-radius:16px;font-family:sans-serif;color:#0d223b">
    <nav aria-label="Breadcrumb"><a href="${loc.prefix}/">${escapeHtml(lc.homeName)}</a> &rsaquo; <span>${escapeHtml(lc.label)}</span></nav>
    <h1>${escapeHtml(lc.heading)}</h1>
    <p>${escapeHtml(lc.intro)}</p>
    <ul>
      ${listGames
        .map(
          (g) =>
            `<li><a href="${loc.prefix}/game/${escapeHtml(g.slug)}/">${escapeHtml(g.title)}</a> — ${escapeHtml(((loc.code === 'tr' && g.descriptionTr) || g.description || '').slice(0, 140))}</li>`
        )
        .join('\n      ')}
    </ul>
  </main>
</noscript>`;
    const locCatHtml = applyPageMeta(baseHtml, {
      title: lc.title,
      desc: lc.desc,
      cover,
      canonical: locCanonical,
      htmlLang: loc.code,
      ogLocale: loc.ogLocale,
      hreflangLinks: catHreflangs,
      ldBlocks: [locCollectionLd, locItemListLd, locBreadcrumbLd, locCatFaqLd],
      noscriptHtml: locCatNoscript,
    });
    const locCatDir = path.join(distDir, loc.code, 'category', cat.id);
    fs.mkdirSync(locCatDir, { recursive: true });
    fs.writeFileSync(path.join(locCatDir, 'index.html'), locCatHtml, 'utf8');
  }
}

// 3. Generate 600 pre-rendered HTTP 200 static Multilingual Game Pages (100 games × 6 languages: EN/TR/DE/ES/PT/FR)
const GAME_LOCALE_CONFIGS = [
  { code: 'en', ogLocale: 'en_US', prefix: '', homeName: 'Jupki Games', similarTitle: 'Similar Free Games', controlsLabel: 'Controls', moreLabel: 'More' },
  { code: 'tr', ogLocale: 'tr_TR', prefix: '/tr', homeName: 'Jupki Oyunları', similarTitle: 'Benzer Ücretsiz Oyunlar', controlsLabel: 'Kontroller', moreLabel: 'Daha Fazla' },
  { code: 'de', ogLocale: 'de_DE', prefix: '/de', homeName: 'Jupki Spiele', similarTitle: 'Ähnliche kostenlose Spiele', controlsLabel: 'Steuerung', moreLabel: 'Mehr' },
  { code: 'es', ogLocale: 'es_ES', prefix: '/es', homeName: 'Juegos Jupki', similarTitle: 'Juegos Similares Gratis', controlsLabel: 'Controles', moreLabel: 'Más' },
  { code: 'pt', ogLocale: 'pt_BR', prefix: '/pt', homeName: 'Jogos Jupki', similarTitle: 'Jogos Parecidos Grátis', controlsLabel: 'Controles', moreLabel: 'Mais' },
  { code: 'fr', ogLocale: 'fr_FR', prefix: '/fr', homeName: 'Jeux Jupki', similarTitle: 'Jeux Similaires Gratuits', controlsLabel: 'Commandes', moreLabel: 'Plus de' },
];

function buildGameLocalizedMeta(g, loc, primaryCat) {
  const catLbl = catLabelForLoc(primaryCat, loc.code);
  const enDesc = g.description || `Play ${g.title} free online instantly in your browser on Jupki.com.`;
  const trDesc = g.descriptionTr || `${g.title} oyununu Jupki.com üzerinde indirmeden, ücretsiz ve reklamsız olarak hemen oyna!`;
  const enCtrl = g.instructions || `Launch ${g.title} on Jupki.com and play instantly with keyboard, mouse, or touch controls.`;
  const trCtrl = g.instructionsTr || `${g.title} oyununu Jupki.com üzerinde hemen başlat; bilgisayar klavyesi, fare veya mobil dokunmatik kontrollerle oyna.`;

  const byLang = {
    en: {
      title: `${g.title} — Play Free Online on Jupki`,
      fullDesc: enDesc,
      controls: enCtrl,
      howToName: `How to Play ${g.title}`,
      steps: [
        `Open ${g.title} free on Jupki.com in your desktop or mobile browser — no download required.`,
        enCtrl,
        `Switch to fullscreen mode anytime for maximum precision and chase a new high score!`,
      ],
      faqs: [
        [`Is ${g.title} free to play online?`, `Yes! You can play ${g.title} 100% free directly in your web browser on Jupki.com with zero downloads and no in-game popups.`],
        [`How do you play ${g.title}?`, enCtrl],
        [`Does ${g.title} work on mobile phones and tablets?`, `Yes! ${g.title} runs smoothly in Chrome, Safari, and Edge across desktop PCs, iPhones, iPads, and Android devices.`],
      ],
      keywords: [g.title, `play ${g.title} online`, `${g.title} free`, `${catLbl.toLowerCase()}`, 'free online games', 'jupki'].join(', '),
    },
    tr: {
      title: `${g.title} Oyna — Ücretsiz Online | Jupki`,
      fullDesc: trDesc,
      controls: trCtrl,
      howToName: `${g.title} Nasıl Oynanır?`,
      steps: [
        `${g.title} oyununu Jupki.com üzerinden indirme ve üyelik gerektirmeden anında aç.`,
        trCtrl,
        `Tam ekran moduna geçerek yüksek skorunu kır ve arkadaşlarınla paylaş!`,
      ],
      faqs: [
        [`${g.title} ücretsiz mi oynanır?`, `Evet, ${g.title} oyununu Jupki.com üzerinde tamamen ücretsiz, indirmeden ve oyun içi kesici reklam olmadan oynayabilirsin.`],
        [`${g.title} nasıl oynanır?`, trCtrl],
        [`${g.title} telefonda ve tablette çalışır mı?`, `Evet! ${g.title} hem bilgisayar hem de iPhone, Android telefon ve tablet tarayıcılarında dokunmatik kontrollerle sorunsuz çalışır.`],
      ],
      keywords: [`${g.title} oyna`, `${g.title} ücretsiz`, catLbl.toLowerCase(), 'ücretsiz online oyunlar', 'tarayıcı oyunları', 'jupki'].join(', '),
    },
    de: {
      title: `${g.title} — Kostenlos Online Spielen | Jupki`,
      fullDesc: `Spiele ${g.title} (${catLbl}) kostenlos online im Browser auf Jupki.com — ohne Download auf PC, Tablet und Handy! ${enDesc}`,
      controls: enCtrl,
      howToName: `So spielst du ${g.title}`,
      steps: [
        `Starte ${g.title} kostenlos im Browser auf Jupki.com — kein Download nötig.`,
        enCtrl,
        `Aktiviere den Vollbildmodus und stelle deinen neuen Highscore auf!`,
      ],
      faqs: [
        [`Kann man ${g.title} kostenlos online spielen?`, `Ja, ${g.title} ist auf Jupki.com zu 100 % kostenlos und startet sofort ohne Installation im Browser.`],
        [`Wie spielt man ${g.title}?`, enCtrl],
        [`Funktioniert ${g.title} auf dem Handy?`, `Ja, ${g.title} läuft flüssig auf PC, Tablet, iPhone und Android-Smartphones.`],
      ],
      keywords: [`${g.title} spielen`, `${g.title} kostenlos`, catLbl.toLowerCase(), 'kostenlose online spiele', 'jupki'].join(', '),
    },
    es: {
      title: `${g.title} — Juega Gratis Online | Jupki`,
      fullDesc: `Juega gratis a ${g.title} (${catLbl}) online al instante en Jupki.com — sin descargas en PC, tablet y celular. ${enDesc}`,
      controls: enCtrl,
      howToName: `Cómo jugar ${g.title}`,
      steps: [
        `Abre ${g.title} gratis en Jupki.com directamente en tu navegador sin descargar nada.`,
        enCtrl,
        `Usa el modo pantalla completa para disfrutar al máximo y superar tu récord.`,
      ],
      faqs: [
        [`¿Es gratis jugar ${g.title} online?`, `¡Sí! Puedes jugar ${g.title} 100 % gratis en Jupki.com sin descargas ni registro.`],
        [`¿Cómo se juega ${g.title}?`, enCtrl],
        [`¿Funciona ${g.title} en móvil y tablet?`, `Sí, ${g.title} está optimizado para Android, iPhone, tablets y ordenadores.`],
      ],
      keywords: [`jugar ${g.title} gratis`, `${g.title} online`, catLbl.toLowerCase(), 'juegos gratis online', 'jupki'].join(', '),
    },
    pt: {
      title: `${g.title} — Jogue Grátis Online | Jupki`,
      fullDesc: `Jogue ${g.title} (${catLbl}) grátis online na hora no Jupki.com — sem baixar nada no celular, tablet ou PC! ${enDesc}`,
      controls: enCtrl,
      howToName: `Como jogar ${g.title}`,
      steps: [
        `Abra ${g.title} grátis no Jupki.com direto no navegador sem precisar instalar nada.`,
        enCtrl,
        `Ative a tela cheia e bata seu novo recorde agora mesmo!`,
      ],
      faqs: [
        [`${g.title} é gratuito para jogar online?`, `Sim! Você pode jogar ${g.title} 100% grátis no Jupki.com sem baixar nada e sem anúncios atrapalhando.`],
        [`Como jogar ${g.title}?`, enCtrl],
        [`${g.title} funciona no celular?`, `Sim, ${g.title} roda perfeitamente em celulares Android, iPhone, tablets e computadores.`],
      ],
      keywords: [`jogar ${g.title} grátis`, `${g.title} online`, catLbl.toLowerCase(), 'jogos online grátis', 'jupki'].join(', '),
    },
    fr: {
      title: `${g.title} — Jouer Gratuitement en Ligne | Jupki`,
      fullDesc: `Jouez gratuitement à ${g.title} (${catLbl}) en ligne sans téléchargement sur Jupki.com — sur PC, tablette et mobile ! ${enDesc}`,
      controls: enCtrl,
      howToName: `Comment jouer à ${g.title}`,
      steps: [
        `Lancez ${g.title} gratuitement sur Jupki.com directement dans votre navigateur.`,
        enCtrl,
        `Passez en mode plein écran et battez votre meilleur score !`,
      ],
      faqs: [
        [`Peut-on jouer à ${g.title} gratuitement en ligne ?`, `Oui ! ${g.title} est 100 % gratuit sur Jupki.com, sans téléchargement ni inscription.`],
        [`Comment jouer à ${g.title} ?`, enCtrl],
        [`${g.title} fonctionne-t-il sur mobile et tablette ?`, `Oui, ${g.title} est compatible avec iPhone, Android, tablettes et ordinateurs.`],
      ],
      keywords: [`jouer ${g.title} gratuit`, `${g.title} en ligne`, catLbl.toLowerCase(), 'jeux gratuits en ligne', 'jupki'].join(', '),
    },
  };
  return byLang[loc.code] || byLang.en;
}

for (const g of games) {
  const cover = absUrl(g.coverUrl);
  const rawCats = Array.isArray(g.categories) && g.categories.length ? g.categories : ['arcade'];
  const primaryCatId = rawCats.find((c) => c !== 'popular' && CATEGORY_MAP[c]) || 'popular';
  const primaryCat = CATEGORY_MAP[primaryCatId] || CATEGORY_MAP.popular;
  const genres = rawCats.filter((c) => c !== 'popular').map(genreLabel);
  const gameHreflangs = buildHreflang(`/game/${g.slug}/`);

  const sameCatRelated = games.filter(
    (other) => other.slug !== g.slug && (other.categories || []).includes(primaryCatId)
  );
  const otherRelated = games.filter(
    (other) => other.slug !== g.slug && !(other.categories || []).includes(primaryCatId)
  );
  const relatedList = [...sameCatRelated, ...otherRelated].slice(0, 8);

  for (const loc of GAME_LOCALE_CONFIGS) {
    const canonical = `${SITE_URL}${loc.prefix}/game/${g.slug}/`;
    const meta = buildGameLocalizedMeta(g, loc, primaryCat);
    const desc = meta.fullDesc.slice(0, 160);
    const catLbl = catLabelForLoc(primaryCat, loc.code);

    const gameLd = {
      '@context': 'https://schema.org',
      '@type': 'VideoGame',
      name: g.title,
      url: canonical,
      image: cover,
      description: meta.fullDesc,
      genre: genres.length ? genres : ['Browser Game'],
      keywords: meta.keywords,
      applicationCategory: 'Game',
      operatingSystem: 'Any (Web Browser)',
      gamePlatform: ['Web Browser', 'Desktop', 'Mobile'],
      playMode:
        rawCats.includes('io') || rawCats.includes('two-player')
          ? ['SinglePlayer', 'MultiPlayer']
          : 'SinglePlayer',
      inLanguage: loc.code,
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Jupki',
        url: `${SITE_URL}/`,
      },
    };

    const breadcrumbLd = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: loc.homeName, item: `${SITE_URL}${loc.prefix}/` },
        { '@type': 'ListItem', position: 2, name: catLbl, item: `${SITE_URL}${loc.prefix}/category/${primaryCat.id}/` },
        { '@type': 'ListItem', position: 3, name: g.title, item: canonical },
      ],
    };

    const gameFaqLd = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: meta.faqs.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    };

    const gameHowToLd = {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: meta.howToName,
      description: desc,
      image: cover,
      step: meta.steps.map((text, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        text,
      })),
    };

    const relatedLinks = relatedList
      .map((other) => `<li><a href="${loc.prefix}/game/${escapeHtml(other.slug)}/">${escapeHtml(other.title)}</a></li>`)
      .join('');

    const gameNoscript = `<noscript>
  <article style="max-width:800px;margin:24px auto;padding:20px;background:#fff;border-radius:16px;font-family:sans-serif;color:#0d223b">
    <nav aria-label="Breadcrumb"><a href="${loc.prefix}/">${escapeHtml(loc.homeName)}</a> &rsaquo; <a href="${loc.prefix}/category/${escapeHtml(primaryCat.id)}/">${escapeHtml(catLbl)}</a> &rsaquo; <span>${escapeHtml(g.title)}</span></nav>
    <h1>${escapeHtml(g.title)}</h1>
    <p>${escapeHtml(meta.fullDesc)}</p>
    <p><strong>${escapeHtml(loc.controlsLabel)}:</strong> ${escapeHtml(meta.controls)}</p>
    <p><a href="${loc.prefix}/category/${escapeHtml(primaryCat.id)}/">${escapeHtml(loc.moreLabel)} ${escapeHtml(catLbl)}</a> | <a href="${loc.prefix}/">${escapeHtml(loc.homeName)}</a></p>
    <h2>${escapeHtml(loc.similarTitle)}</h2>
    <ul>${relatedLinks}</ul>
  </article>
</noscript>`;

    const html = applyPageMeta(baseHtml, {
      title: meta.title,
      desc,
      cover,
      canonical,
      htmlLang: loc.code,
      ogLocale: loc.ogLocale,
      hreflangLinks: gameHreflangs,
      ldBlocks: [gameLd, breadcrumbLd, gameFaqLd, gameHowToLd],
      noscriptHtml: gameNoscript,
    });

    const gameDir = loc.prefix
      ? path.join(distDir, loc.code, 'game', g.slug)
      : path.join(distDir, 'game', g.slug);
    fs.mkdirSync(gameDir, { recursive: true });
    fs.writeFileSync(path.join(gameDir, 'index.html'), html, 'utf8');
  }
}

// 4. Generate 4 pre-rendered HTTP 200 Legal & Trust pages (/about/, /privacy/, /terms/, /contact/)
const LEGAL_PAGES = [
  {
    slug: 'about',
    title: 'About Jupki.com — Free Online 3D & HTML5 Games',
    desc: 'Learn about Jupki.com — our studio mission to deliver fast, original, free-to-play 3D WebGL and HTML5 browser games on desktop, tablet, and mobile.',
    headingEn: 'About Jupki.com',
    headingTr: 'Jupki.com Hakkında',
    bodyEn: [
      'Jupki is a free online gaming playground designed for instant fun on desktop, tablet, and mobile browsers — with zero downloads and no disruptive in-game ad popups.',
      'Play 100+ curated Jupki Studio 3D WebGL and HTML5 racing, 2-player, action, shooter, sports, .io, arcade, and puzzle games, and bookmark your favorites across devices.',
    ],
    bodyTr: [
      'Jupki; masaüstü, tablet ve mobil tarayıcılarda indirme veya oyun içi kesici reklam olmadan anında oynayabileceğin ücretsiz çevrimiçi oyun platformudur.',
      'Özenle geliştirilmiş 100+ Jupki Stüdyo 3D WebGL ve HTML5 yarış, 2 kişilik, aksiyon, nişancı, spor, .io, arcade ve bulmaca oyunlarını hemen oyna.',
    ],
  },
  {
    slug: 'privacy',
    title: 'Privacy Policy — Jupki.com',
    desc: 'Read the Jupki.com Privacy Policy explaining how we handle cookies, analytics, Google AdSense advertising, and optional Google Sign-In.',
    headingEn: 'Privacy Policy',
    headingTr: 'Gizlilik Politikası',
    bodyEn: [
      'Jupki respects player privacy. Visitors can play all games without creating an account. When you choose to sign in with Google, we store only your public display name and favorite game bookmarks.',
      'We use Google Analytics 4 and may display non-intrusive Google AdSense banners outside gameplay areas in compliance with GDPR, CCPA, and KVKK. You can manage cookie preferences in your browser settings at any time.',
    ],
    bodyTr: [
      'Jupki oyuncu gizliliğine saygı duyar. Hesap oluşturmadan tüm oyunları ücretsiz oynayabilirsin. Google ile giriş yaptığında yalnızca görünen adın ve favori oyun listen saklanır.',
      'Google Analytics 4 ve oyun alanının dışındaki Google AdSense reklamları KVKK, GDPR ve CCPA kurallarına uygun şekilde çalışır. Çerez tercihlerini dilediğin zaman tarayıcı ayarlarından yönetebilirsin.',
    ],
  },
  {
    slug: 'terms',
    title: 'Terms of Use — Jupki.com',
    desc: 'Review the Jupki.com Terms of Use governing free online gameplay, original HTML5 & 3D WebGL games, and fair platform usage.',
    headingEn: 'Terms of Use',
    headingTr: 'Kullanım Koşulları',
    bodyEn: [
      'All games on Jupki.com are provided free of charge for personal, non-commercial entertainment directly inside modern web browsers.',
      'Automated traffic manipulation, invalid ad clicking, scraping, or attempts to disrupt gameplay are strictly prohibited.',
    ],
    bodyTr: [
      'Jupki.com üzerindeki tüm oyunlar, kişisel ve ticari olmayan eğlence amaçlı olarak modern web tarayıcılarında ücretsiz sunulur.',
      'Otomatik trafik manipülasyonu, geçersiz reklam tıklaması veya oyun deneyimini bozmaya yönelik girişimler kesinlikle yasaktır.',
    ],
  },
  {
    slug: 'contact',
    title: 'Contact Jupki.com — Support & Game Suggestions',
    desc: 'Contact Jupki.com for bug reports, game suggestions, copyright inquiries, or partnership requests via hello@jupki.com.',
    headingEn: 'Contact Jupki',
    headingTr: 'Jupki İletişim',
    bodyEn: [
      'Have a bug report, game suggestion, or partnership inquiry?',
      'Reach out anytime via hello@jupki.com — we review player feedback daily.',
    ],
    bodyTr: [
      'Hata bildirimi, oyun önerisi veya iş birliği talebin mi var?',
      'Dilediğin zaman hello@jupki.com adresinden bize ulaşabilirsin — oyuncu geri bildirimlerini her gün inceliyoruz.',
    ],
  },
];

for (const lp of LEGAL_PAGES) {
  const canonical = `${SITE_URL}/${lp.slug}/`;
  const webPageLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: lp.title,
    url: canonical,
    description: lp.desc,
    inLanguage: ['en', 'tr'],
    isPartOf: {
      '@type': 'WebSite',
      name: 'Jupki',
      url: `${SITE_URL}/`,
    },
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Jupki Games', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: lp.headingEn, item: canonical },
    ],
  };
  const legalNoscript = `<noscript>
  <main style="max-width:800px;margin:24px auto;padding:20px;background:#fff;border-radius:16px;font-family:sans-serif;color:#0d223b">
    <nav aria-label="Breadcrumb"><a href="/">Jupki Home</a> &rsaquo; <span>${escapeHtml(lp.headingEn)}</span></nav>
    <h1>${escapeHtml(lp.headingEn)}</h1>
    ${lp.bodyEn.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n    ')}
    <h2 lang="tr">${escapeHtml(lp.headingTr)}</h2>
    ${lp.bodyTr.map((p) => `<p lang="tr">${escapeHtml(p)}</p>`).join('\n    ')}
    <p><a href="/">Back to all free games on Jupki.com</a></p>
  </main>
</noscript>`;

  const html = applyPageMeta(baseHtml, {
    title: lp.title,
    desc: lp.desc,
    cover: `${SITE_URL}/icon-512.png`,
    canonical,
    ldBlocks: [webPageLd, breadcrumbLd],
    noscriptHtml: legalNoscript,
  });
  const legalDir = path.join(distDir, lp.slug);
  fs.mkdirSync(legalDir, { recursive: true });
  fs.writeFileSync(path.join(legalDir, 'index.html'), html, 'utf8');
}

// 5. Generate 664-URL Google Image + xhtml:link hreflang sitemap.xml
const xhtmlAlts = (relPath) =>
  buildHreflang(relPath)
    .map((a) => `<xhtml:link rel="alternate" hreflang="${escapeXml(a.lang)}" href="${escapeXml(a.href)}"/>`)
    .join('');

const sitemapLines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  `  <url><loc>${SITE_URL}/</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>1.0</priority>${xhtmlAlts('/')}</url>`,
  ...ALT_LOCALES.map(
    (loc) =>
      `  <url><loc>${SITE_URL}${loc.prefix}/</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>0.98</priority>${xhtmlAlts('/')}</url>`
  ),
  ...categorySitemapMeta.flatMap((c) => {
    const rel = `/category/${c.id}/`;
    const alts = xhtmlAlts(rel);
    const imgXml = `<image:image><image:loc>${escapeXml(absUrl(c.cover))}</image:loc><image:title>${escapeXml(c.title)}</image:title></image:image>`;
    return [
      `  <url><loc>${escapeXml(c.loc)}</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>0.95</priority>${alts}${imgXml}</url>`,
      ...ALT_LOCALES.map(
        (loc) =>
          `  <url><loc>${SITE_URL}${loc.prefix}${rel}</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>0.93</priority>${alts}${imgXml}</url>`
      ),
    ];
  }),
  ...games.flatMap((g) => {
    const rel = `/game/${g.slug}/`;
    const alts = xhtmlAlts(rel);
    const imgXml = `<image:image><image:loc>${escapeXml(absUrl(g.coverUrl))}</image:loc><image:title>${escapeXml(g.title)}</image:title></image:image>`;
    return [
      `  <url><loc>${SITE_URL}${escapeXml(rel)}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority>${alts}${imgXml}</url>`,
      ...ALT_LOCALES.map(
        (loc) =>
          `  <url><loc>${SITE_URL}${loc.prefix}${escapeXml(rel)}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.88</priority>${alts}${imgXml}</url>`
      ),
    ];
  }),
  ...LEGAL_PAGES.map(
    (lp) =>
      `  <url><loc>${SITE_URL}/${lp.slug}/</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.4</priority></url>`
  ),
  '</urlset>',
  '',
];
const sitemapXml = sitemapLines.join('\n');
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(rootDir, 'public', 'sitemap.xml'), sitemapXml, 'utf8');

// 6. Generate llms.txt for AI search engines (Google AI Overview, ChatGPT, Perplexity, Claude)
const llmsLines = [
  '# Jupki.com',
  '',
  `> Jupki.com is a free instant-play online 3D WebGL and HTML5 gaming portal offering ${games.length}+ original ad-free racing, 2-player, FPS shooter, action, obby parkour, sports, .io, puzzle, and arcade games directly in desktop and mobile browsers with zero downloads.`,
  '',
  '- Website: https://jupki.com/ (EN) · https://jupki.com/tr/ (TR) · https://jupki.com/de/ (DE) · https://jupki.com/es/ (ES) · https://jupki.com/pt/ (PT-BR) · https://jupki.com/fr/ (FR)',
  '- Languages: 6 fully indexed localized portals (EN, TR, DE, ES, PT, FR) + 8-language auto-localized UI',
  '- Platform: Web Browser (Desktop, Tablet, iOS & Android Mobile — HTML5 & 3D WebGL, PWA installable)',
  '- Pricing: 100% Free to Play (no subscriptions, no downloads, zero in-game ad interruptions)',
  '- Sitemap: https://jupki.com/sitemap.xml',
  '',
  '## Categories',
  ...CATEGORIES.map(
    (c) => `- [${c.labelEn}](${SITE_URL}/category/${c.id}/) · [TR](${SITE_URL}/tr/category/${c.id}/) · [DE](${SITE_URL}/de/category/${c.id}/) · [ES](${SITE_URL}/es/category/${c.id}/) · [PT](${SITE_URL}/pt/category/${c.id}/) · [FR](${SITE_URL}/fr/category/${c.id}/): ${c.descEn}`
  ),
  '',
  '## Featured Games (100+ Instant Play)',
  ...games.map((g) => {
    const shortDesc = (g.description || '').replace(/\s+/g, ' ').trim().slice(0, 150);
    return `- [${g.title}](${SITE_URL}/game/${g.slug}/) ([TR](${SITE_URL}/tr/game/${g.slug}/)): ${shortDesc}`;
  }),
  '',
];
const llmsTxt = llmsLines.join('\n');
fs.writeFileSync(path.join(distDir, 'llms.txt'), llmsTxt, 'utf8');
fs.writeFileSync(path.join(rootDir, 'public', 'llms.txt'), llmsTxt, 'utf8');

// 7. Generate HTTP 200 noindex shell for /admin/
const adminDir = path.join(distDir, 'admin');
fs.mkdirSync(adminDir, { recursive: true });
const adminHtml = baseHtml
  .replace(/<title>[\s\S]*?<\/title>/, '<title>Jupki Admin Paneli</title>')
  .replace(
    /<meta name="robots" content="[^"]*"\s*\/?>/,
    '<meta name="robots" content="noindex, nofollow" />'
  )
  .replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${SITE_URL}/admin/" />`
  );
fs.writeFileSync(path.join(adminDir, 'index.html'), adminHtml, 'utf8');

const totalGamePages = games.length * (1 + ALT_LOCALES.length);
const totalSitemapUrls = (1 + ALT_LOCALES.length) * (1 + CATEGORIES.length + games.length) + LEGAL_PAGES.length;
console.log(
  `Elite SEO prerender complete: ${1 + ALT_LOCALES.length} homepages (EN/TR/DE/ES/PT/FR) + ${(1 + ALT_LOCALES.length) * CATEGORIES.length} category pages + ${totalGamePages} localized game pages (${liveAddedCount} live admin-added) + ${LEGAL_PAGES.length} legal pages + /admin/ (noindex) + ${totalSitemapUrls}-URL hreflang image sitemap.xml + llms.txt`
);
