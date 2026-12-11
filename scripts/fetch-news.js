// Lecture des flux RSS/Atom officiels des rédactions (exécuté par Node, pas par le navigateur).
// Aucune information n'est inventée : chaque élément provient d'un flux, avec sa date de
// publication réelle. Les éléments sans date valide sont ignorés, rien de plus de 7 jours n'est gardé.
import crypto from 'node:crypto';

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
  { source: 'Journal du Design', url: 'https://www.journal-du-design.fr/feed/', cat: 'design', country: 'France', weight: 2 },
  { source: 'Creapills', url: 'https://creapills.com/feed', cat: 'design', country: 'France', weight: 2 },
  { source: 'Graphéine', url: 'https://www.grapheine.com/feed', cat: 'design', country: 'France', weight: 2 },
  { source: 'Étapes', url: 'https://etapes.com/feed/', cat: 'design', country: 'France', weight: 2 },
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

// Lit tous les flux et fusionne avec les actualités précédentes (prev), en gardant 7 jours.
export async function fetchNews(prev = {}) {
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
  const sources = new Set(FEEDS.map((f) => f.source));
  for (const it of prev.items || []) if (sources.has(it.source)) byId.set(it.id, it);
  for (const it of fresh) {
    const old = byId.get(it.id);
    byId.set(it.id, { ...it, image: it.image || old?.image || null, imageTried: old?.imageTried || false, firstSeen: old?.firstSeen || new Date(now).toISOString() });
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
  await fillImages(items);
  console.log(`[news] ${items.length} actualités (≤7 j) depuis ${new Set(ok).size} rédactions en ${Date.now() - started} ms; échecs: ${failed.length}`);
  return { items, updatedAt: new Date().toISOString(), sourcesOk: [...new Set(ok)], sourcesFailed: failed };
}

// Pour les articles sans image dans le flux, on lit la balise og:image de la page originale.
async function fillImages(items) {
  const missing = items.filter((it) => !it.image && !it.imageTried).slice(0, 60);
  await pool(missing, 6, async (it) => {
    it.imageTried = true;
    const html = await fetchText(it.link, 8000, 300_000);
    const m = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
    if (m) it.image = decode(m[1]);
  });
}
