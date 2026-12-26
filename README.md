# Jupki.com — Free Online HTML5 Games Portal

Poki-style global browser gaming portal built with React, TypeScript, Vite, Tailwind CSS, and 10 handcrafted HTML5 games + community iframe game studio, global leaderboards, cloud favorites, and 5-language auto-detection (EN / TR / ES / PT / DE).

## Live Domain (`jupki.com`) DNS Setup for GitHub Pages

Add these DNS records at your domain registrar:

| Type | Host / Name | Value |
| :--- | :--- | :--- |
| `A` | `@` | `185.199.108.153` |
| `A` | `@` | `185.199.109.153` |
| `A` | `@` | `185.199.110.153` |
| `A` | `@` | `185.199.111.153` |
| `CNAME` | `www` | `erhanbasturk54.github.io` |

Once DNS propagates, enable **Enforce HTTPS** in **Settings → Pages**.

## Local Development

```bash
npm install
npm run dev
```
