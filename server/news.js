// Ingestion d'actualités réelles via les flux RSS/Atom officiels des rédactions.
// Aucune information n'est inventée : chaque élément provient d'un flux, avec
// sa date de publication réelle. Les éléments sans date valide sont ignorés et
// rien de plus ancien que 7 jours n'est conservé.
import crypto from 'node:crypto';
import { getDb, save } from './db.js';

export const CATEGORIES = [
  { id: 'ia', label: 'Intelligence artificielle', short: 'IA' },
  { id: 'tech', label: 'Nouvelles technologies', short: 'Tech' },
  { id: 'science', label: 'Science et recherche', short: 'Science' },
  { id: 'startups', label: 'Startups et entrepreneuriat', short: 'Startups' },
  { id: 'economie', label: 'Économie et business', short: 'Économie' },
  { id: 'design', label: 'Design et créativité', short: 'Design' },
  { id: 'environnement', label: 'Environnement et énergie', short: 'Environnement' },
  { id: 'espace', label: 'Espace et exploration', short: 'Espace' },
  { id: 'sante', label: 'Santé et médecine', short: 'Santé' },
  { id: 'geopolitique', label: 'Géopolitique et société', short: 'Monde' },
  { id: 'futur', label: 'Futur et tendances', short: 'Futur' },
];

// weight : 3 = grande rédaction généraliste, 2 = média spécialisé reconnu. Tous les flux sont en français.
export const FEEDS = [
  { source: 'Le Monde', url: 'https://www.lemonde.fr/international/rss_full.xml', cat: 'geopolitique', country: 'France', weight: 3 },
  { source: 'Le Monde', url: 'https://www.lemonde.fr/economie/rss_full.xml', cat: 'economie', country: 'France', weight: 3 },
  { source: 'Le Monde', url: 'https://www.lemonde.fr/sciences/rss_full.xml', cat: 'science', country: 'France', weight: 3 },
  { source: 'Le Monde', url: 'https://www.lemonde.fr/planete/rss_full.xml', cat: 'environnement', country: 'France', weight: 3 },
  { source: 'Le Monde', url: 'https://www.lemonde.fr/pixels/rss_full.xml', cat: 'tech', country: 'France', weight: 3 },
  { source: 'Le Monde', url: 'https://www.lemonde.fr/intelligence-artificielle/rss_full.xml', cat: 'ia', country: 'France', weight: 3 },
  { source: 'Le Monde', url: 'https://www.lemonde.fr/sante/rss_full.xml', cat: 'sante', country: 'France', weight: 3 },
  { source: 'Le Monde', url: 'https://www.lemonde.fr/espace/rss_full.xml', cat: 'espace', country: 'France', weight: 3 },
  { source: 'France 24', url: 'https://www.france24.com/fr/rss', cat: 'geopolitique', country: 'France', weight: 3 },
  { source: 'RFI', url: 'https://www.rfi.fr/fr/rss', cat: 'geopolitique', country: 'France', weight: 3 },
  { source: 'RFI', url: 'https://www.rfi.fr/fr/science/rss', cat: 'science', country: 'France', weight: 3 },
  { source: 'franceinfo', url: 'https://www.francetvinfo.fr/monde.rss', cat: 'geopolitique', country: 'France', weight: 3 },
  { source: 'franceinfo', url: 'https://www.francetvinfo.fr/economie.rss', cat: 'economie', country: 'France', weight: 3 },
  { source: 'franceinfo', url: 'https://www.francetvinfo.fr/sciences.rss', cat: 'science', country: 'France', weight: 3 },
  { source: 'franceinfo', url: 'https://www.francetvinfo.fr/internet.rss', cat: 'tech', country: 'France', weight: 3 },
  { source: 'franceinfo', url: 'https://www.francetvinfo.fr/sante.rss', cat: 'sante', country: 'France', weight: 3 },
  { source: 'franceinfo', url: 'https://www.francetvinfo.fr/environnement.rss', cat: 'environnement', country: 'France', weight: 3 },
  { source: 'Le Figaro', url: 'https://www.lefigaro.fr/rss/figaro_international.xml', cat: 'geopolitique', country: 'France', weight: 3 },
  { source: 'Le Figaro', url: 'https://www.lefigaro.fr/rss/figaro_economie.xml', cat: 'economie', country: 'France', weight: 3 },
  { source: 'Le Figaro', url: 'https://www.lefigaro.fr/rss/figaro_sciences.xml', cat: 'science', country: 'France', weight: 3 },
  { source: 'Le Figaro', url: 'https://www.lefigaro.fr/rss/figaro_secteur_high-tech.xml', cat: 'tech', country: 'France', weight: 3 },
  { source: 'Le Figaro', url: 'https://www.lefigaro.fr/rss/figaro_sante.xml', cat: 'sante', country: 'France', weight: 3 },
  { source: 'Courrier international', url: 'https://www.courrierinternational.com/feed/all/rss.xml', cat: 'geopolitique', country: 'France', weight: 3 },
  { source: 'Les Échos', url: 'https://services.lesechos.fr/rss/les-echos-tech-medias.xml', cat: 'tech', country: 'France', weight: 3 },
  { source: 'Les Échos', url: 'https://services.lesechos.fr/rss/les-echos-start-up.xml', cat: 'startups', country: 'France', weight: 3 },
  { source: 'Futura', url: 'https://www.futura-sciences.com/rss/actualites.xml', cat: 'science', country: 'France', weight: 2 },
  { source: 'Sciences et Avenir', url: 'https://www.sciencesetavenir.fr/rss.xml', cat: 'science', country: 'France', weight: 2 },
  { source: 'Numerama', url: 'https://www.numerama.com/feed/', cat: 'tech', country: 'France', weight: 2 },
  { source: '01net', url: 'https://www.01net.com/actualites/feed/', cat: 'tech', country: 'France', weight: 2 },
  { source: 'Frandroid', url: 'https://www.frandroid.com/feed', cat: 'tech', country: 'France', weight: 2 },
  { source: 'Journal du Geek', url: 'https://www.journaldugeek.com/feed/', cat: 'tech', country: 'France', weight: 2 },
  { source: 'ActuIA', url: 'https://www.actuia.com/feed/', cat: 'ia', country: 'France', weight: 2 },
  { source: 'Siècle Digital', url: 'https://siecledigital.fr/feed/', cat: 'tech', country: 'France', weight: 2 },
  { source: 'Maddyness', url: 'https://www.maddyness.com/feed/', cat: 'startups', country: 'France', weight: 2 },
  { source: 'Reporterre', url: 'https://reporterre.net/spip.php?page=backend', cat: 'environnement', country: 'France', weight: 2 },
  { source: 'AD Magazine', url: 'https://www.admagazine.fr/feed/rss', cat: 'design', country: 'France', weight: 2 },
  { source: 'Usbek & Rica', url: 'https://usbeketrica.com/fr/rss', cat: 'futur', country: 'France', weight: 2 },
];

// Mots-clés français (et quelques noms propres). Les frontières de mots tiennent compte des accents.
const words = (list) => new RegExp('(?<![\\p{L}\\d])(?:' + list.join('|') + ')(?![\\p{L}\\d])', 'iu');
const RULES = {
  ia: words(['ia', 'intelligence artificielle', 'openai', 'anthropic', 'chatgpt', 'llm', 'mistral ai', 'deepmind', 'gemini', 'claude', 'copilot', 'réseaux? de neurones', 'apprentissage automatique', 'chatbots?', 'générative', 'agents? ia', 'nvidia']),
  espace: words(['nasa', 'esa', 'cnes', 'spacex', 'fusées?', 'orbite', 'lune', 'lunaire', 'mars', 'astéroïdes?', 'comètes?', 'télescopes?', 'satellites?', 'astronautes?', 'spationautes?', 'galaxies?', 'station spatiale', 'starship', 'ariane', 'exoplanètes?', 'trou noir', 'spatial', 'spatiale', 'univers']),
  environnement: words(['climat', 'climatique', 'émissions?', 'renouvelables?', 'solaire', 'éolien(ne)?s?', 'énergie', 'carbone', 'biodiversité', 'pollution', 'canicule', 'inondations?', 'sécheresse', 'fossiles?', 'incendies?', 'cop\\d+', 'réchauffement', 'écologie', 'écologique', 'nucléaire']),
  startups: words(['start-?ups?', 'lève', 'levée de fonds', 'licornes?', 'fondateurs?', 'fondatrices?', 'investisseurs?', 'capital-risque', 'french tech', 'rachète', 'rachat', 'acquisition']),
  sante: words(['santé', 'cancers?', 'vaccins?', 'médicaments?', 'maladies?', 'médical(e)?', 'médecine', 'hôpital', 'hôpitaux', 'patients?', 'virus', 'épidémie', 'obésité', 'thérapie', 'essai clinique', 'alzheimer', 'grippe', 'soins']),
  economie: words(['économie', 'économique', 'inflation', 'taux', 'bourse', 'marchés?', 'droits de douane', 'commerce', 'pib', 'banque centrale', 'bce', 'récession', 'bénéfices?', 'emplois?', 'salaires?', 'budget', 'impôts?', 'entreprises?', 'industrie']),
  design: words(['design', 'designers?', 'architecture', 'architectes?', 'musée', 'exposition', 'artistes?', 'mobilier', 'décoration', 'mode', 'créatifs?', 'intérieurs?']),
  geopolitique: words(['guerre', 'élections?', 'président(e)?', 'gouvernement', 'ministre', 'parlement', 'sanctions?', 'cessez-le-feu', 'armée', 'militaire', 'otan', 'onu', 'diplomatie', 'diplomatique', 'manifestations?', 'réfugiés?', 'ukraine', 'russie', 'chine', 'israël', 'gaza', 'iran', 'trump']),
  futur: words(['futur', 'avenir', 'tendances?', 'robots?', 'humanoïdes?', 'quantique', 'autonome', 'métavers', 'fusion nucléaire', 'transhumanisme', 'prospective']),
  tech: words(['apple', 'google', 'microsoft', 'meta', 'amazon', 'smartphones?', 'iphone', 'android', 'puces?', 'semi-conducteurs?', 'logiciels?', 'applications?', 'tesla', 'cyber\\p{L}*', 'piratage', 'données', 'numérique', 'internet', 'réseaux sociaux']),
  science: words(['scientifiques?', 'chercheurs?', 'chercheuses?', 'étude', 'recherche', 'découverte', 'découvert', 'physique', 'biologie', 'chimie', 'espèces?', 'fossiles?', 'génome', 'adn', 'évolution', 'expérience', 'cnrs', 'inserm']),
};

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', hellip: '…', mdash: '—', ndash: '–', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç', ecirc: 'ê', ocirc: 'ô', icirc: 'î', uuml: 'ü', ouml: 'ö', auml: 'ä', laquo: '«', raquo: '»', euro: '€', pound: '£' };

function decode(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? m);
}

function stripTags(html) {
  return decode(decode(html).replace(/<(script|style|figure|figcaption)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function esc(name) {
  return name.replace(/[:.]/g, (c) => '\\' + c);
}

function tag(block, name) {
  const m = block.match(new RegExp(`<${esc(name)}(?:\\s[^>]*)?>([\\s\\S]*?)</${esc(name)}>`, 'i'));
  return m ? m[1] : '';
}

function pickImage(block, desc) {
  const candidates = [];
  for (const m of block.matchAll(/<media:content\b([^>]*)>/gi)) {
    const url = m[1].match(/url="([^"]+)"/i)?.[1];
    const w = Number(m[1].match(/width="(\d+)"/i)?.[1] || 0);
    const medium = m[1].match(/medium="([^"]+)"/i)?.[1];
    const type = m[1].match(/type="([^"]+)"/i)?.[1] || '';
    if (url && (!medium || medium === 'image') && (!type || type.startsWith('image'))) candidates.push({ url, w: w || 500 });
  }
  for (const m of block.matchAll(/<media:thumbnail\b([^>]*)>/gi)) {
    const url = m[1].match(/url="([^"]+)"/i)?.[1];
    const w = Number(m[1].match(/width="(\d+)"/i)?.[1] || 0);
    if (url) candidates.push({ url, w: w || 300 });
  }
  for (const m of block.matchAll(/<enclosure\b([^>]*)>/gi)) {
    const url = m[1].match(/url="([^"]+)"/i)?.[1];
    const type = m[1].match(/type="([^"]+)"/i)?.[1] || '';
    if (url && type.startsWith('image')) candidates.push({ url, w: 600 });
  }
  if (!candidates.length) {
    const html = decode(tag(block, 'content:encoded') || tag(block, 'content') || desc || '');
    const m = html.match(/<img[^>]+src="([^"]+)"/i);
    if (m && !/feeds\.|pixel|tracking|1x1/i.test(m[1])) candidates.push({ url: m[1], w: 600 });
  }
  if (!candidates.length) return null;
  candidates.sort((a, b) => b.w - a.w);
  let url = decode(candidates[0].url);
  // Les vignettes BBC existent en plus grande taille sur le même CDN.
  url = url.replace(/\/ace\/(standard|ws)\/\d+\//, '/ace/$1/976/');
  return url;
}

export function parseFeed(xml, feed) {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  const out = [];
  for (const b of blocks) {
    const title = stripTags(tag(b, 'title'));
    let link = decode(tag(b, 'link')).trim();
    if (!link || link.startsWith('<')) {
      link = b.match(/<link[^>]*rel="alternate"[^>]*href="([^"]+)"/i)?.[1] || b.match(/<link[^>]*href="([^"]+)"/i)?.[1] || '';
      link = decode(link);
    }
    const rawDate = tag(b, 'pubDate') || tag(b, 'published') || tag(b, 'dc:date') || tag(b, 'updated');
    const date = new Date(decode(rawDate).trim());
    if (!title || !link || Number.isNaN(date.getTime())) continue; // jamais d'actualité sans date vérifiable
    const descHtml = tag(b, 'description') || tag(b, 'summary') || tag(b, 'content:encoded') || tag(b, 'content');
    let summary = stripTags(descHtml);
    if (summary.length > 420) summary = summary.slice(0, 400).replace(/\s+\S*$/, '') + '…';
    out.push({
      id: crypto.createHash('sha1').update(link.replace(/[?#].*$/, '')).digest('hex').slice(0, 14),
      title,
      summary,
      link,
      publishedAt: date.toISOString(),
      source: feed.source,
      country: feed.country,
      lang: 'fr',
      weight: feed.weight,
      image: pickImage(b, descHtml),
      category: categorize(title + ' ' + summary, feed.cat),
      feedCat: feed.cat,
    });
  }
  return out;
}

export function categorize(text, feedCat) {
  const t = ' ' + text.toLowerCase() + ' ';
  const scores = {};
  for (const [cat, re] of Object.entries(RULES)) {
    const m = t.match(new RegExp(re.source, 'giu'));
    scores[cat] = m ? m.length : 0;
  }
  scores[feedCat] = (scores[feedCat] || 0) + 1.5;
  // IA et espace sont des sujets nets : un signal fort l'emporte sur la rubrique du flux.
  if (scores.ia >= 1 && ['tech', 'futur', 'science', 'economie', 'startups'].includes(feedCat)) scores.ia += 1;
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
}

async function fetchText(url, ms = 12000, maxBytes = 4_000_000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: { 'User-Agent': 'DailyReader/1.0 (personal RSS reader)', Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, text/html;q=0.8' },
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const reader = res.body.getReader();
    const chunks = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      size += value.length;
      if (size > maxBytes) { ctrl.abort(); break; }
    }
    return Buffer.concat(chunks).toString('utf8');
  } finally {
    clearTimeout(t);
  }
}

async function pool(items, size, fn) {
  const results = [];
  let i = 0;
  await Promise.all(Array.from({ length: size }, async () => {
    while (i < items.length) {
      const idx = i++;
      try { results[idx] = await fn(items[idx]); } catch (e) { results[idx] = e; }
    }
  }));
  return results;
}

const WEEK = 7 * 864e5;
const PROMO_RE = /bons? plans?|code promo|promotion|black friday|cyber monday|soldes|prix (cassé|choc|en baisse|fou|mini)|(-|à )\d+ ?%|meilleure offre|à moins de \d+|bon prix|french days|prime day|vente flash|\bpromo\b|guide d'achat|quel(le)? \S+ (acheter|choisir)/i;
let refreshing = null;

export function refreshNews() {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const db = getDb();
    const started = Date.now();
    const ok = [];
    const failed = [];
    const results = await pool(FEEDS, 8, async (feed) => {
      const xml = await fetchText(feed.url);
      return parseFeed(xml, feed);
    });
    const fresh = [];
    results.forEach((r, i) => {
      if (r instanceof Error || !Array.isArray(r)) failed.push(FEEDS[i].source + ' (' + FEEDS[i].url + ')');
      else { ok.push(FEEDS[i].source); fresh.push(...r); }
    });
    const now = Date.now();
    const byId = new Map();
    // Les anciens éléments gardent leur image trouvée / catégorie ; les nouveaux les remplacent sinon.
    // Seules les sources actuelles (françaises) sont conservées.
    const sources = new Set(FEEDS.map((f) => f.source));
    for (const it of db.news.items) if (it.lang === 'fr' && sources.has(it.source)) byId.set(it.id, it);
    for (const it of fresh) {
      const prev = byId.get(it.id);
      byId.set(it.id, { ...it, image: it.image || prev?.image || null, firstSeen: prev?.firstSeen || new Date(now).toISOString() });
    }
    const seenTitles = new Set();
    const items = [...byId.values()]
      .filter((it) => {
        const t = new Date(it.publishedAt).getTime();
        return t > now - WEEK && t < now + 2 * 3600e3; // ni trop vieux, ni daté dans le futur
      })
      .filter((it) => !PROMO_RE.test(it.title)) // bons plans et promotions : pas de l'actualité
      .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
      .filter((it) => {
        const key = it.title.toLowerCase().replace(/[^a-z0-9à-ÿ]+/g, ' ').trim();
        if (seenTitles.has(key)) return false;
        seenTitles.add(key);
        return true;
      });
    db.news.items = items;
    db.news.updatedAt = new Date().toISOString();
    db.news.sourcesOk = [...new Set(ok)];
    db.news.sourcesFailed = failed;
    save();
    console.log(`[news] ${items.length} actualités (≤7 j) depuis ${new Set(ok).size} rédactions en ${Date.now() - started} ms; échecs: ${failed.length}`);
    fillImages().catch(() => {});
    return items.length;
  })().finally(() => { refreshing = null; });
  return refreshing;
}

// Pour les articles sans image dans le flux, on lit la balise og:image de la page originale.
async function fillImages() {
  const db = getDb();
  const missing = db.news.items.filter((it) => !it.image && !it.imageTried).slice(0, 40);
  await pool(missing, 6, async (it) => {
    it.imageTried = true;
    const html = await fetchText(it.link, 8000, 300_000);
    const m = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
    if (m) it.image = decode(m[1]);
  });
  save();
}

export function hoursAgo(item) {
  return (Date.now() - new Date(item.publishedAt).getTime()) / 3600e3;
}

export function listNews({ window = 24, category = null, lang = null, limit = 80 } = {}) {
  const items = getDb().news.items;
  const filter = (h) => items.filter((it) => hoursAgo(it) <= h && (!category || it.category === category) && (!lang || it.lang === lang));
  let used = Number(window) || 24;
  let res = filter(used);
  return { items: res.slice(0, limit).map(publicItem), window: used, total: res.length };
}

// Fenêtre adaptative : 24 h d'abord, 48 h si nécessaire, 7 jours en dernier recours.
export function freshest({ category = null, min = 6, lang = null } = {}) {
  for (const w of [24, 48, 168]) {
    const r = listNews({ window: w, category, lang, limit: 200 });
    if (r.total >= min || w === 168) return r;
  }
}

export function getItem(id) {
  return getDb().news.items.find((it) => it.id === id) || null;
}

export function publicItem(it) {
  if (!it) return null;
  const { weight, imageTried, feedCat, ...rest } = it;
  return rest;
}

const STOP = new Set('the a an of to in on for and or with from by at as is are was were be has have after over new says said will its it this that their his her how why what who into amid more than about not but up out us uk de la le les des du un une et en à au aux pour sur par dans avec sans plus moins comme mais après avant contre entre vers selon cette celle ceux leur leurs sont être avoir fait faire deux trois tout tous toute toutes elle elles nous vous ils quoi pourquoi comment quand alors encore depuis sous très peut doit veut'.split(' '));
function keywords(title) {
  return new Set(title.toLowerCase().replace(/[^a-z0-9à-ÿ\s]/g, ' ').split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w)));
}

// Sélection éditoriale sans IA : une histoire couverte par plusieurs rédactions
// différentes est probablement importante. On diversifie catégories et sources.
export function heuristicTop(n = 5) {
  const { items } = freshest({ min: 15 });
  const raw = items.map((it) => getItem(it.id));
  const kw = raw.map((it) => keywords(it.title));
  const scored = raw.map((it, i) => {
    let coverage = 0;
    const sources = new Set([it.source]);
    raw.forEach((other, j) => {
      if (i === j || sources.has(other.source)) return;
      let common = 0;
      for (const w of kw[i]) if (kw[j].has(w)) common++;
      if (common >= 2) { coverage++; sources.add(other.source); }
    });
    const recency = Math.max(0, 24 - hoursAgo(it)) / 24;
    return { it, score: coverage * 2 + it.weight + recency * 2 + (it.image ? 0.5 : 0) };
  });
  scored.sort((a, b) => b.score - a.score);
  const picked = [];
  const catCount = {};
  for (const { it } of scored) {
    if (picked.length >= n) break;
    if ((catCount[it.category] || 0) >= 2) continue;
    if (picked.some((p) => [...keywords(p.title)].filter((w) => kw[raw.indexOf(it)].has(w)).length >= 2)) continue;
    catCount[it.category] = (catCount[it.category] || 0) + 1;
    picked.push(it);
  }
  return picked.map(publicItem);
}

// Vocabulaire fort (une invention, une découverte, une première) et vocabulaire d'appoint (le domaine).
const INNOVATION_STRONG = words(['dévoile', 'dévoilé(e)?s?', 'invente', 'inventé(e)?s?', 'invention', 'prototypes?', 'découvr\\p{L}*', 'découvertes?', 'première mondiale', 'pour la première fois', 'inédit(e)?s?', 'révolutionnaires?', 'percée', 'chercheurs?', 'chercheuses?', 'scientifiques?', 'ingénieurs?', 'mis(e)? au point', 'met au point', 'nouvel(le)?s? (?:espèce|méthode|technique|matériau|traitement|médicament|vaccin|robot|puce|batterie|télescope|capteur|implant|thérapie|approche|technologie)']);
const INNOVATION_DOMAIN = words(['robots?', 'robotique', 'puces?', 'batteries?', 'vaccins?', 'thérapies?', 'traitements?', 'télescopes?', 'fusées?', 'sondes?', 'satellites?', 'matériaux?', 'capteurs?', 'implants?', 'quantique', 'fusion', 'solaire', 'gènes?', 'génétique', 'crispr', 'enzymes?', 'algorithmes?', 'exosquelettes?', 'drones?', 'impression 3d', 'réacteurs?', 'cellules?', 'bactéries?', 'neurones?', 'ia', 'intelligence artificielle']);
const NEGATIVE_RE = words(['livres?', 'à découvrir', 'récap\\p{L}*', 'en 1\\d\\d\\d', 'entretien', 'tribune', 'chroniques?', 'police', 'policiers?', 'gendarmes?', 'manifestants?', 'lacrymogènes?', 'grenades?', 'armes?', 'missiles?', 'morts?', 'meurt', 'décès', 'décédé(e)?', 'tué(e)?s?', 'guerre', 'attaques?', 'attentat', 'procès', 'plaintes?', 'accidents?', 'licenciements?', 'scandales?', 'interpellé(e)?s?', 'fusillade', 'démission\\p{L}*', 'interdit(e)?s?', 'interdiction', 'fraude', 'condamn\\p{L}*', 'anniversaire', 'il y a \\d+ ans', 'quiz', 'podcast', 'newsletter', 'bourse', 'actionnaires?', 'enquête', 'tribunal', 'juges?', 'amendes?', 'fuites?', 'piratage', 'pannes?', 'rappel', 'levée de fonds', 'valorisation', 'test', 'comparatif', 'critique', 'horoscope', 'météo', 'mots croisés']);
// Une innovation, c'est à la fois un geste (découverte, invention…) et un domaine technique ou scientifique.
const innovationScore = (it) => {
  const t = it.title, s = it.summary || '';
  const strong = INNOVATION_STRONG.test(t) || INNOVATION_STRONG.test(s);
  const domain = INNOVATION_DOMAIN.test(t) || INNOVATION_DOMAIN.test(s);
  if (!strong || !domain) return 0;
  return (INNOVATION_STRONG.test(t) ? 3 : 0) + (INNOVATION_DOMAIN.test(t) ? 2 : 0) + (INNOVATION_STRONG.test(s) ? 1 : 0) + (INNOVATION_DOMAIN.test(s) ? 1 : 0);
};
export const _innovationScore = innovationScore; // pour vérifier la sélection

// L'innovation du jour : une vraie actualité récente (48 h max si possible) dans un domaine d'innovation.
export function pickInnovation() {
  const cats = ['ia', 'tech', 'science', 'espace', 'sante', 'environnement', 'futur'];
  for (const w of [48, 168]) {
    const pool = listNews({ window: w, limit: 300 }).items
      .map((it) => getItem(it.id))
      .filter((it) => cats.includes(it.category) && it.image && !NEGATIVE_RE.test(it.title + ' ' + it.summary))
      .map((it) => ({ it, score: innovationScore(it) }))
      .filter((x) => x.score >= 4)
      // Les plus clairement « innovation » d'abord, puis médias spécialisés (Nature, MIT Tech Review…), puis les plus récentes.
      .sort((a, b) => b.score - a.score || a.it.weight - b.it.weight || new Date(b.it.publishedAt) - new Date(a.it.publishedAt))
      .map((x) => x.it);
    if (pool.length) return publicItem(pool[0]);
  }
  return null;
}
