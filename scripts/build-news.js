// Produit public/data/news.json à partir des flux RSS.
// Usage : node scripts/build-news.js [--prev <url ou fichier du news.json précédent>]
// Le news.json précédent permet de garder les articles des 7 derniers jours
// et l'innovation du jour déjà choisie (elle ne change pas en cours de journée).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchNews } from './fetch-news.js';
import { setNews, getItem, pickInnovation } from '../public/js/core/news.js';
import { todayKey } from '../public/js/core/daily.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const OUT = path.join(ROOT, 'public', 'data', 'news.json');

async function readPrev(src) {
  try {
    if (/^https?:/.test(src)) {
      const res = await fetch(src, { headers: { 'Cache-Control': 'no-cache' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    }
    return JSON.parse(fs.readFileSync(src, 'utf8'));
  } catch (e) {
    console.log(`[news] pas de news.json précédent (${e.message}) : on repart des flux seuls.`);
    return {};
  }
}

export async function buildNews(prevSrc = OUT) {
  const prev = await readPrev(prevSrc);
  const news = await fetchNews(prev);
  setNews(news);
  const key = todayKey();
  if (prev.innovation?.date === key && getItem(prev.innovation.id)) {
    news.innovation = prev.innovation;
  } else {
    const it = pickInnovation();
    news.innovation = it ? { date: key, id: it.id } : null;
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(news));
  return news;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--prev');
  const news = await buildNews(i > 0 ? process.argv[i + 1] : OUT);
  if (!news.items.length) {
    console.error('[news] aucune actualité récupérée : on arrête pour ne pas publier un site vide.');
    process.exit(1);
  }
}
