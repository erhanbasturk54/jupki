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

const CATEGORIES = [
  {
    id: 'popular',
    labelEn: 'Popular Games',
    labelTr: 'Popüler Oyunlar',
    titleEn: 'Popular Free Online Games — Play Top 3D & HTML5 Games on Jupki',
    descEn:
      'Play the most popular free online 3D and HTML5 games instantly on Jupki.com — racing, FPS shooters, survival, sports and .io games with zero downloads.',
    headingEn: 'Popular Free Online Games',
    headingTr: 'En Popüler Ücretsiz Online Oyunlar',
    introEn:
      'Explore Jupki’s most played 3D WebGL and HTML5 browser hits. Every game launches instantly on desktop, tablet, and mobile with zero downloads.',
    introTr:
      'Jupki’de en çok oynanan 3D ve HTML5 tarayıcı oyunlarını keşfet. Tüm oyunlar bilgisayar, tablet ve telefonda indirme gerektirmeden anında açılır.',
    keywords: 'popular online games, free browser games, 3d webgl games, ücretsiz popüler oyunlar, online oyun oyna',
  },
  {
    id: 'racing',
    labelEn: 'Racing Games',
    labelTr: 'Araba Yarışı & Drift',
    titleEn: 'Free Racing & Car Drift Games Online — Play 3D Driving Games | Jupki',
    descEn:
      'Play free 3D car racing, drift, rally, motorcycle stunt, bus and truck simulator games directly in your browser on Jupki.com — no downloads needed.',
    headingEn: 'Free Racing, Drift & Driving Games',
    headingTr: 'Ücretsiz Araba Yarışı, Drift ve Sürüş Oyunları',
    introEn:
      'Burn rubber across asphalt, ice, mountain cliffs and neon highways! Master drifting, nitro boosts, rally stages, stunt bikes and heavy cargo truck deliveries.',
    introTr:
      'Asfalt, buz, dağ yolları ve otoyollarda hızını göster! Drift, nitro, ralli etapları, motosiklet rampaları ve kamyon sürüş oyunlarını ücretsiz oyna.',
    keywords: 'racing games, car drift games, 3d driving games, araba yarışı oyunları, drift oyunları',
  },
  {
    id: 'shooter',
    labelEn: 'Shooter & FPS Games',
    labelTr: 'Silah & FPS Oyunları',
    titleEn: 'Free 3D FPS & Shooter Games Online — Play Browser Shooters | Jupki',
    descEn:
      'Play free 5v5 tactical FPS, zombie survival shooters, arena deathmatch and 3D action gun games online on Jupki.com — instant WebGL gameplay.',
    headingEn: 'Free 3D FPS, Tactical & Zombie Shooter Games',
    headingTr: 'Ücretsiz 3D FPS, Taktiksel ve Zombi Nişancı Oyunları',
    introEn:
      'Lock and load in fast-paced 5v5 street FPS matches, third-person tactical war zones, time-loop boss arenas and endless 3D zombie survival waves.',
    introTr:
      '5v5 sokak çatışmaları, üçüncü şahıs taktiksel savaş alanları, zaman döngülü boss arenaları ve zombi dalgalarına karşı 3D nişancı oyunlarına hemen katıl.',
    keywords: 'fps games, 3d shooter games, zombie shooter, silah oyunları, nişancı oyunları',
  },
  {
    id: 'action',
    labelEn: 'Action & Parkour Games',
    labelTr: 'Aksiyon & Obby Parkur',
    titleEn: 'Free 3D Action, Parkour & Survival Games Online | Jupki',
    descEn:
      'Play free 3D action, obby parkour, open-world chases, stickman fighting, horror escape and sandbox destruction games instantly on Jupki.com.',
    headingEn: 'Free Action, Obby Parkour & Adventure Games',
    headingTr: 'Ücretsiz Aksiyon, Obby Parkur ve Macera Oyunları',
    introEn:
      'Jump into open-world heists, 50-door hotel horror escapes, floating obby obstacle courses, stickman martial arts clashes and physics destruction sandboxes.',
    introTr:
      'Açık dünya kovalamacaları, 50 kapılı korku oteli, uçan obby parkurları, çöp adam savaşları ve fizik tabanlı yıkım oyunlarında maceraya atıl.',
    keywords: 'action games, obby parkour games, survival games, aksiyon oyunları, parkur oyunları',
  },
  {
    id: 'sports',
    labelEn: 'Sports Games',
    labelTr: 'Spor Oyunları',
    titleEn: 'Free Sports Games Online — Soccer, Basketball & Volleyball | Jupki',
    descEn:
      'Play free online penalty shootout soccer, rooftop basketball shootout and 6v6 arcade volleyball games instantly in your browser on Jupki.com.',
    headingEn: 'Free Online Soccer, Basketball & Volleyball Games',
    headingTr: 'Ücretsiz Online Futbol, Basketbol ve Voleybol Oyunları',
    introEn:
      'Bend game-winning penalty kicks, drain rooftop basketball swishes against crosswinds and dominate 6v6 national team volleyball tournaments.',
    introTr:
      'Kavisli penaltı golleri at, rüzgâra karşı çatı basketbolunda seri yakala ve 6v6 milli takım voleybol turnuvalarında kupayı kaldır.',
    keywords: 'sports games, soccer penalty games, basketball games, futbol oyunları, spor oyunları',
  },
  {
    id: 'io',
    labelEn: '.IO Games',
    labelTr: '.IO Oyunları',
    titleEn: 'Free .IO & Arena Games Online — Play Instant Multiplayer Hits | Jupki',
    descEn:
      'Play fast-paced free .io snake battles, arena fighters and competitive browser games on Jupki.com with zero downloads on desktop and mobile.',
    headingEn: 'Free .IO & Competitive Arena Games',
    headingTr: 'Ücretsiz .IO ve Rekabetçi Arena Oyunları',
    introEn:
      'Grow your 3D snake, outsmart rivals in fast arena skirmishes and climb to the top in quick-session .io games built for desktop and touch screens.',
    introTr:
      '3D yılanını büyüt, hızlı arena savaşlarında rakiplerini alt et ve masaüstü ile mobilde anında oynanan .io oyunlarında zirveye çık.',
    keywords: 'io games, snake io games, arena browser games, io oyunları, yılan oyunları',
  },
  {
    id: 'puzzle',
    labelEn: 'Puzzle & Brain Games',
    labelTr: 'Bulmaca & Zeka Oyunları',
    titleEn: 'Free Puzzle & Brain Games Online — 2048, Match 3 & Physics | Jupki',
    descEn:
      'Play free online 3D Cube 2048, Match-3 candy puzzles and physics bankshot brain teasers instantly on Jupki.com — relaxing and sharp fun.',
    headingEn: 'Free Puzzle, 2048 & Match-3 Brain Games',
    headingTr: 'Ücretsiz Bulmaca, 2048 ve Zeka Oyunları',
    introEn:
      'Sharpen your mind with physics 2048 cube merging, 100-level Match-3 combos and clever ricochet bankshot puzzles playable anywhere.',
    introTr:
      'Fizik motorlu 2048 küp birleştirme, 100 bölümlü 3’lü eşleştirme komboları ve akıllı sektirme bulmacalarıyla zihnini çalıştır.',
    keywords: 'puzzle games, 2048 games, match 3 games, bulmaca oyunları, zeka oyunları',
  },
  {
    id: 'arcade',
    labelEn: 'Arcade Games',
    labelTr: 'Arcade Oyunları',
    titleEn: 'Free Arcade & Endless Games Online — Instant Browser Fun | Jupki',
    descEn:
      'Play free online arcade, endless runners, tank wave shooters, sandbox games and quick-reflex HTML5 classics on Jupki.com.',
    headingEn: 'Free Arcade & Endless Browser Games',
    headingTr: 'Ücretsiz Arcade ve Refleks Oyunları',
    introEn:
      'Jump straight into instant arcade action — dodge obstacles above the clouds, defend cities from robot swarms and chase high scores on any screen.',
    introTr:
      'Anında arcade eğlencesine dal — bulutların üzerinde engelleri aş, şehri mekanik sürülerden koru ve her ekranda yeni rekorlar kır.',
    keywords: 'arcade games, endless runner games, html5 games, arcade oyunları, tarayıcı oyunları',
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
  };
  return map[cat] || 'Browser Game';
}

function applyPageMeta(baseHtml, { title, desc, cover, canonical, ldBlocks, noscriptHtml }) {
  let html = baseHtml;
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

const catalogSrc = fs.readFileSync(catalogPath, 'utf8');
const match = catalogSrc.match(/export const FEATURED_STUDIO_GAMES: StudioGame\[\] = (\[[\s\S]*?\n\]);/);
if (!match) {
  throw new Error('Could not parse FEATURED_STUDIO_GAMES from src/games/realCatalog.ts');
}
const games = JSON.parse(match[1]);
const baseHtml = fs.readFileSync(distIndexPath, 'utf8');
const today = new Date().toISOString().slice(0, 10);

// 1. Enrich homepage dist/index.html with ItemList + FAQPage JSON-LD & <noscript> indexable category + game links
const homeItemListLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Popular Free Online Games on Jupki',
  url: `${SITE_URL}/`,
  numberOfItems: games.length,
  itemListElement: games.slice(0, 24).map((g, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: g.title,
    url: `${SITE_URL}/game/${g.slug}/`,
    image: g.coverUrl,
  })),
};

const homeFaqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Are all games on Jupki.com completely free to play?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes! Every 3D WebGL and HTML5 game on Jupki.com is 100% free to play with no subscriptions or hidden fees.',
      },
    },
    {
      '@type': 'Question',
      name: 'Do I need to download or install anything to play?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No downloads or plugins are needed. All games launch directly inside your desktop or mobile web browser in seconds.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I play Jupki games on my phone or tablet?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes, Jupki is optimized for iPhone, Android smartphones, tablets, and desktop computers with full touch and keyboard/mouse support.',
      },
    },
    {
      '@type': 'Question',
      name: 'How do I save my favorite games?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Sign in for free with Google and click the Favorite heart icon on any game to sync your favorite titles across all your devices.',
      },
    },
  ],
};

const homeNoscript = `<noscript>
  <main style="max-width:960px;margin:24px auto;padding:20px;background:#fff;border-radius:16px;font-family:sans-serif;color:#0d223b">
    <h1>Jupki — Free Online 3D &amp; HTML5 Games</h1>
    <p>Play curated free online racing, shooting, action, sports, .io, arcade and puzzle games instantly in your browser on Jupki.com — no downloads required.</p>
    <p lang="tr">Jupki.com üzerinde ücretsiz 3D araba yarışı, FPS nişancı, aksiyon, obby parkur, spor, .io, bulmaca ve arcade oyunlarını indirmeden hemen oyna.</p>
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

const enrichedHomeHtml = baseHtml
  .replace(
    '</head>',
    `  <script type="application/ld+json">${safeJsonLd(homeItemListLd)}</script>\n  <script type="application/ld+json">${safeJsonLd(homeFaqLd)}</script>\n</head>`
  )
  .replace('<div id="root"></div>', `<div id="root"></div>\n${homeNoscript}`);

fs.writeFileSync(distIndexPath, enrichedHomeHtml, 'utf8');

// 2. Generate 8 pre-rendered HTTP 200 static Category Landing Pages (/category/<id>/index.html)
const categorySitemapMeta = [];

for (const cat of CATEGORIES) {
  const canonical = `${SITE_URL}/category/${cat.id}/`;
  const catGames =
    cat.id === 'popular'
      ? games
      : games.filter((g) => Array.isArray(g.categories) && g.categories.includes(cat.id));
  const listGames = catGames.length ? catGames : games.slice(0, 12);
  const cover = listGames[0]?.coverUrl || `${SITE_URL}/icon-512.png`;
  const top3Names = listGames
    .slice(0, 3)
    .map((g) => g.title)
    .join(', ');

  categorySitemapMeta.push({
    id: cat.id,
    loc: canonical,
    cover,
    title: cat.headingEn,
    count: listGames.length,
  });

  const itemListLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${cat.headingEn} on Jupki`,
    url: canonical,
    numberOfItems: listGames.length,
    itemListElement: listGames.map((g, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: g.title,
      url: `${SITE_URL}/game/${g.slug}/`,
      image: g.coverUrl,
    })),
  };

  const collectionPageLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: cat.headingEn,
    url: canonical,
    description: cat.descEn,
    keywords: cat.keywords,
    inLanguage: ['en', 'tr'],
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
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Jupki Games',
        item: `${SITE_URL}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: cat.labelEn,
        item: canonical,
      },
    ],
  };

  const catFaqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Are ${cat.labelEn} on Jupki.com free to play?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Yes! All ${listGames.length} featured ${cat.labelEn.toLowerCase()} on Jupki.com are 100% free to play online with no downloads or registration.`,
        },
      },
      {
        '@type': 'Question',
        name: `What are the most popular ${cat.labelEn.toLowerCase()} on Jupki?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Top ${cat.labelEn.toLowerCase()} on Jupki.com include ${top3Names}, all playable instantly in your desktop or mobile browser.`,
        },
      },
      {
        '@type': 'Question',
        name: `Can I play ${cat.labelEn.toLowerCase()} on mobile and desktop?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Yes, Jupki ${cat.labelEn.toLowerCase()} run directly in Chrome, Safari, and Edge across desktop PCs, tablets, iPhones, and Android devices.`,
        },
      },
    ],
  };

  const otherCatLinks = CATEGORIES.filter((c) => c.id !== cat.id)
    .map((c) => `<li><a href="/category/${escapeHtml(c.id)}/">${escapeHtml(c.labelEn)}</a></li>`)
    .join('');

  const catNoscript = `<noscript>
  <main style="max-width:960px;margin:24px auto;padding:20px;background:#fff;border-radius:16px;font-family:sans-serif;color:#0d223b">
    <nav aria-label="Breadcrumb"><a href="/">Jupki Home</a> &rsaquo; <span>${escapeHtml(cat.labelEn)}</span></nav>
    <h1>${escapeHtml(cat.headingEn)}</h1>
    <p>${escapeHtml(cat.introEn)}</p>
    <h2 lang="tr">${escapeHtml(cat.headingTr)}</h2>
    <p lang="tr">${escapeHtml(cat.introTr)}</p>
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

  const html = applyPageMeta(baseHtml, {
    title: cat.titleEn,
    desc: cat.descEn.slice(0, 160),
    cover,
    canonical,
    ldBlocks: [collectionPageLd, itemListLd, breadcrumbLd, catFaqLd],
    noscriptHtml: catNoscript,
  });

  const catDir = path.join(distDir, 'category', cat.id);
  fs.mkdirSync(catDir, { recursive: true });
  fs.writeFileSync(path.join(catDir, 'index.html'), html, 'utf8');
}

// 3. Generate 40 pre-rendered HTTP 200 static Game Pages (/game/<slug>/index.html)
for (const g of games) {
  const canonical = `${SITE_URL}/game/${g.slug}/`;
  const pageTitle = `${g.title} — Play Free Online on Jupki`;
  const desc = (g.description || `Play ${g.title} free online instantly in your browser on Jupki.com.`).slice(0, 160);
  const fullDesc = g.description || desc;
  const cover = g.coverUrl || `${SITE_URL}/icon-512.png`;
  const rawCats = Array.isArray(g.categories) && g.categories.length ? g.categories : ['arcade'];
  const primaryCatId = rawCats.find((c) => c !== 'popular' && CATEGORY_MAP[c]) || 'popular';
  const primaryCat = CATEGORY_MAP[primaryCatId] || CATEGORY_MAP.popular;
  const genres = rawCats.filter((c) => c !== 'popular').map(genreLabel);
  const keywords = [
    g.title,
    `play ${g.title} online`,
    `${g.title} free`,
    ...genres.map((gr) => `${gr.toLowerCase()} game`),
    'free online games',
    'jupki',
  ].join(', ');

  const gameLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: g.title,
    url: canonical,
    image: cover,
    description: fullDesc,
    genre: genres.length ? genres : ['Browser Game'],
    keywords,
    applicationCategory: 'Game',
    operatingSystem: 'Any (Web Browser)',
    gamePlatform: ['Web Browser', 'Desktop', 'Mobile'],
    playMode: rawCats.includes('io') ? ['SinglePlayer', 'MultiPlayer'] : 'SinglePlayer',
    inLanguage: ['en', 'tr', 'es', 'pt', 'de', 'fr', 'it', 'ru'],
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
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Jupki Games',
        item: `${SITE_URL}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: primaryCat.labelEn,
        item: `${SITE_URL}/category/${primaryCat.id}/`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: g.title,
        item: canonical,
      },
    ],
  };

  const gameFaqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Is ${g.title} free to play online?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Yes, you can play ${g.title} 100% free directly in your web browser on Jupki.com with no downloads or account required.`,
        },
      },
      {
        '@type': 'Question',
        name: `How do you play ${g.title}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text:
            g.instructions ||
            `Launch ${g.title} directly on Jupki.com and use your keyboard, mouse, or touchscreen controls to play instantly.`,
        },
      },
      {
        '@type': 'Question',
        name: `Does ${g.title} work on mobile phones and tablets?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Yes! ${g.title} runs inside modern HTML5 and WebGL browsers across desktop PCs, laptops, tablets, iPhones, and Android smartphones.`,
        },
      },
    ],
  };

  const sameCatRelated = games.filter(
    (other) => other.slug !== g.slug && (other.categories || []).includes(primaryCatId)
  );
  const otherRelated = games.filter(
    (other) => other.slug !== g.slug && !(other.categories || []).includes(primaryCatId)
  );
  const relatedLinks = [...sameCatRelated, ...otherRelated]
    .slice(0, 8)
    .map((other) => `<li><a href="/game/${escapeHtml(other.slug)}/">${escapeHtml(other.title)}</a></li>`)
    .join('');

  const gameNoscript = `<noscript>
  <article style="max-width:800px;margin:24px auto;padding:20px;background:#fff;border-radius:16px;font-family:sans-serif;color:#0d223b">
    <nav aria-label="Breadcrumb"><a href="/">Jupki Home</a> &rsaquo; <a href="/category/${escapeHtml(primaryCat.id)}/">${escapeHtml(primaryCat.labelEn)}</a> &rsaquo; <span>${escapeHtml(g.title)}</span></nav>
    <h1>${escapeHtml(g.title)}</h1>
    <p>${escapeHtml(fullDesc)}</p>
    ${g.descriptionTr ? `<p lang="tr">${escapeHtml(g.descriptionTr)}</p>` : ''}
    ${g.instructions ? `<p><strong>Controls:</strong> ${escapeHtml(g.instructions)}</p>` : ''}
    ${g.instructionsTr ? `<p lang="tr"><strong>Kontroller:</strong> ${escapeHtml(g.instructionsTr)}</p>` : ''}
    <p><a href="/category/${escapeHtml(primaryCat.id)}/">More ${escapeHtml(primaryCat.labelEn)}</a> | <a href="/">All Free Games on Jupki.com</a></p>
    <h2>Similar Games</h2>
    <ul>${relatedLinks}</ul>
  </article>
</noscript>`;

  const html = applyPageMeta(baseHtml, {
    title: pageTitle,
    desc,
    cover,
    canonical,
    ldBlocks: [gameLd, breadcrumbLd, gameFaqLd],
    noscriptHtml: gameNoscript,
  });

  const gameDir = path.join(distDir, 'game', g.slug);
  fs.mkdirSync(gameDir, { recursive: true });
  fs.writeFileSync(path.join(gameDir, 'index.html'), html, 'utf8');
}

// 4. Generate 49-URL Google Image-enhanced sitemap.xml (1 home + 8 categories + 40 games)
const sitemapLines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  `  <url><loc>${SITE_URL}/</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>`,
  ...categorySitemapMeta.map(
    (c) =>
      `  <url><loc>${escapeXml(c.loc)}</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>0.95</priority><image:image><image:loc>${escapeXml(c.cover)}</image:loc><image:title>${escapeXml(c.title)}</image:title></image:image></url>`
  ),
  ...games.map(
    (g) =>
      `  <url><loc>${SITE_URL}/game/${escapeXml(g.slug)}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority><image:image><image:loc>${escapeXml(g.coverUrl)}</image:loc><image:title>${escapeXml(g.title)}</image:title></image:image></url>`
  ),
  '</urlset>',
  '',
];
const sitemapXml = sitemapLines.join('\n');
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(rootDir, 'public', 'sitemap.xml'), sitemapXml, 'utf8');

// 5. Generate llms.txt for AI search engines (Google AI Overview, ChatGPT, Perplexity, Claude)
const llmsLines = [
  '# Jupki.com',
  '',
  '> Jupki.com is a free instant-play online 3D WebGL and HTML5 gaming portal offering racing, FPS shooter, action, obby parkour, sports, .io, puzzle, and arcade games directly in desktop and mobile browsers with zero downloads.',
  '',
  '- Website: https://jupki.com/',
  '- Languages: Auto-localized UI in 8 languages (English, Turkish, Spanish, Portuguese, German, French, Italian, Russian)',
  '- Platform: Web Browser (Desktop, Tablet, iOS & Android Mobile — HTML5 & 3D WebGL)',
  '- Pricing: 100% Free to Play (ad-supported, no subscriptions or downloads)',
  '- Sitemap: https://jupki.com/sitemap.xml',
  '',
  '## Categories',
  ...CATEGORIES.map(
    (c) => `- [${c.labelEn}](${SITE_URL}/category/${c.id}/): ${c.descEn}`
  ),
  '',
  '## Featured Games',
  ...games.map((g) => {
    const shortDesc = (g.description || '').replace(/\s+/g, ' ').trim().slice(0, 150);
    return `- [${g.title}](${SITE_URL}/game/${g.slug}/): ${shortDesc}`;
  }),
  '',
];
const llmsTxt = llmsLines.join('\n');
fs.writeFileSync(path.join(distDir, 'llms.txt'), llmsTxt, 'utf8');
fs.writeFileSync(path.join(rootDir, 'public', 'llms.txt'), llmsTxt, 'utf8');

// 6. Generate HTTP 200 noindex shell for /admin/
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

const totalSitemapUrls = 1 + CATEGORIES.length + games.length;
console.log(
  `Elite SEO prerender complete: 1 homepage + ${CATEGORIES.length} category pages + ${games.length} game pages + /admin/ (noindex) + ${totalSitemapUrls}-URL image sitemap.xml + llms.txt`
);
