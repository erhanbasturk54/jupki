import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const DIST_DIR = path.join(__dirname, 'dist');

const BUILTIN_SEO_GAMES = [
  { slug: 'flappy-sky', title: 'Flappy Sky', desc: 'Fly through pipes, dodge obstacles and beat the global high score on Jupki!' },
  { slug: 'neon-snake', title: 'Neon Snake', desc: 'Eat glowing apples and golden stars in this fast classic arcade snake game.' },
  { slug: '2048-cube', title: '2048 Cube', desc: 'Slide and merge matching numbers to reach the 2048 tile and beyond.' },
  { slug: 'brick-breaker', title: 'Brick Breaker', desc: 'Smash neon bricks, catch wide-paddle and multi-ball power-ups!' },
  { slug: 'galaxy-blaster', title: 'Galaxy Blaster', desc: 'Pilot your starfighter against waves of alien invaders with triple lasers.' },
  { slug: 'stack-tower', title: 'Stack Tower', desc: 'Time every tap with precision to build the tallest colorful tower.' },
  { slug: 'jump-dash', title: 'Jump Dash', desc: 'Run, jump, double-jump over spikes and collect coins in an endless dash.' },
  { slug: 'memory-match', title: 'Memory Match', desc: 'Flip cards, build combo streaks and test your memory in record moves.' },
  { slug: 'balloon-pop', title: 'Balloon Pop', desc: '45-second arcade frenzy! Pop balloons and stars while avoiding bombs.' },
  { slug: 'tic-tac-toe', title: 'Tic-Tac-Toe Arena', desc: 'Challenge unbeatable AI or play 2-player local matches instantly.' }
];

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

app.disable('x-powered-by');

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', brand: 'Jupki' });
});

app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(
    'User-agent: *\nAllow: /\nSitemap: https://jupki.com/sitemap.xml\n'
  );
});

app.get('/sitemap.xml', (_req, res) => {
  const base = 'https://jupki.com';
  const urls = [
    `<url><loc>${base}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>`,
    ...BUILTIN_SEO_GAMES.map(
      (g) => `<url><loc>${base}/game/${g.slug}</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>`
    )
  ].join('\n  ');
  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${urls}\n</urlset>\n`
  );
});

// Serve static assets from Vite build
app.use(express.static(DIST_DIR, { maxAge: '7d', index: false }));

// SPA fallback with dynamic per-game SEO meta tags
app.get('/{*splat}', (req, res) => {
  const indexPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) {
    res.status(503).send('Build output missing.');
    return;
  }
  let html = fs.readFileSync(indexPath, 'utf8');
  const match = req.path.match(/^\/game\/([a-z0-9-]+)\/?$/);
  if (match) {
    const game = BUILTIN_SEO_GAMES.find((g) => g.slug === match[1]);
    if (game) {
      const pageTitle = `${game.title} — Play Free on Jupki`;
      html = html
        .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(pageTitle)}</title>`)
        .replace(
          /<meta name="description" content="[^"]*" \/>/,
          `<meta name="description" content="${escapeHtml(game.desc)}" />`
        )
        .replace(
          /<meta property="og:title" content="[^"]*" \/>/,
          `<meta property="og:title" content="${escapeHtml(pageTitle)}" />`
        )
        .replace(
          /<meta property="og:description" content="[^"]*" \/>/,
          `<meta property="og:description" content="${escapeHtml(game.desc)}" />`
        )
        .replace(
          /<link rel="canonical" href="[^"]*" \/>/,
          `<link rel="canonical" href="https://jupki.com/game/${game.slug}" />`
        );
    }
  }
  res.setHeader('Cache-Control', 'no-cache');
  res.type('html').send(html);
});

app.listen(PORT, HOST, () => {
  console.log(`Jupki server listening at http://localhost:${PORT}`);
});
