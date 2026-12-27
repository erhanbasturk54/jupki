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

const catalogSrc = fs.readFileSync(catalogPath, 'utf8');
const match = catalogSrc.match(/export const FEATURED_STUDIO_GAMES: StudioGame\[\] = (\[[\s\S]*?\n\]);/);
if (!match) {
  throw new Error('Could not parse FEATURED_STUDIO_GAMES from src/games/realCatalog.ts');
}
const games = JSON.parse(match[1]);
const baseHtml = fs.readFileSync(distIndexPath, 'utf8');
const today = new Date().toISOString().slice(0, 10);

// 1. Enrich homepage dist/index.html with ItemList JSON-LD & <noscript> indexable catalog links
const itemListLd = {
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

const homeNoscript = `<noscript>
  <main style="max-width:960px;margin:24px auto;padding:20px;background:#fff;border-radius:16px;font-family:sans-serif;color:#0d223b">
    <h1>Jupki — Free Online 3D &amp; HTML5 Games</h1>
    <p>Play curated free online racing, shooting, action, sports, .io, arcade and puzzle games instantly in your browser on Jupki.com — no downloads required.</p>
    <ul>
      ${games
        .map(
          (g) =>
            `<li><a href="/game/${escapeHtml(g.slug)}/">${escapeHtml(g.title)}</a> — ${escapeHtml((g.description || '').slice(0, 140))}</li>`
        )
        .join('\n      ')}
    </ul>
  </main>
</noscript>`;

const enrichedHomeHtml = baseHtml
  .replace(
    '</head>',
    `  <script type="application/ld+json">${JSON.stringify(itemListLd)}</script>\n</head>`
  )
  .replace('<div id="root"></div>', `<div id="root"></div>\n${homeNoscript}`);

fs.writeFileSync(distIndexPath, enrichedHomeHtml, 'utf8');

// 2. Generate pre-rendered HTTP 200 static SEO pages for every featured game (/game/<slug>/index.html)
for (const g of games) {
  const canonical = `${SITE_URL}/game/${g.slug}/`;
  const pageTitle = `${g.title} — Play Free Online on Jupki`;
  const desc = (g.description || `Play ${g.title} free online instantly in your browser on Jupki.com.`).slice(0, 160);
  const fullDesc = g.description || desc;
  const cover = g.coverUrl || `${SITE_URL}/icon-512.png`;
  const genres = (g.categories || ['arcade']).filter((c) => c !== 'popular').map(genreLabel);

  const gameLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: g.title,
    url: canonical,
    image: cover,
    description: fullDesc,
    genre: genres.length ? genres : ['Browser Game'],
    applicationCategory: 'Game',
    operatingSystem: 'Any (Web Browser)',
    gamePlatform: ['Web Browser', 'Desktop', 'Mobile'],
    playMode: 'SinglePlayer',
    inLanguage: ['en', 'tr'],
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
        name: g.title,
        item: canonical,
      },
    ],
  };

  const relatedLinks = games
    .filter((other) => other.slug !== g.slug)
    .slice(0, 8)
    .map((other) => `<li><a href="/game/${escapeHtml(other.slug)}/">${escapeHtml(other.title)}</a></li>`)
    .join('');

  const gameNoscript = `<noscript>
  <article style="max-width:800px;margin:24px auto;padding:20px;background:#fff;border-radius:16px;font-family:sans-serif;color:#0d223b">
    <h1>${escapeHtml(g.title)}</h1>
    <p>${escapeHtml(fullDesc)}</p>
    ${g.descriptionTr ? `<p lang="tr">${escapeHtml(g.descriptionTr)}</p>` : ''}
    ${g.instructions ? `<p><strong>Controls:</strong> ${escapeHtml(g.instructions)}</p>` : ''}
    <p><a href="/">Back to all free games on Jupki.com</a></p>
    <ul>${relatedLinks}</ul>
  </article>
</noscript>`;

  let html = baseHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(pageTitle)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(desc)}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeHtml(pageTitle)}" />`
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
    `<meta name="twitter:title" content="${escapeHtml(pageTitle)}" />`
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
  html = html.replace(
    '</head>',
    `  <script type="application/ld+json">${JSON.stringify(gameLd)}</script>\n  <script type="application/ld+json">${JSON.stringify(breadcrumbLd)}</script>\n</head>`
  );
  html = html.replace('<div id="root"></div>', `<div id="root"></div>\n${gameNoscript}`);

  const gameDir = path.join(distDir, 'game', g.slug);
  fs.mkdirSync(gameDir, { recursive: true });
  fs.writeFileSync(path.join(gameDir, 'index.html'), html, 'utf8');
}

// 3. Generate Google Image-enhanced sitemap.xml with canonical HTTP 200 URLs
const sitemapLines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  `  <url><loc>${SITE_URL}/</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>`,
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

// 4. Generate HTTP 200 noindex shell for /admin/
const adminDir = path.join(distDir, 'admin');
fs.mkdirSync(adminDir, { recursive: true });
const adminHtml = baseHtml
  .replace(/<title>[\s\S]*?<\/title>/, '<title>Jupki Admin Paneli</title>')
  .replace(
    /<meta name="robots" content="[^"]*"\s*\/?>/,
    '<meta name="robots" content="noindex, nofollow" />'
  );
fs.writeFileSync(path.join(adminDir, 'index.html'), adminHtml, 'utf8');

console.log(`SEO prerender complete: 1 homepage + ${games.length} HTTP-200 game pages + /admin/ (noindex) + image sitemap.xml`);
