// Actualités côté navigateur : tri, fenêtres de fraîcheur, top 5 et innovation du jour.
// Les actualités elles-mêmes viennent de data/news.json, produit à partir des flux RSS
// des rédactions (scripts/fetch-news.js). Rien n'est inventé ni reformulé ici.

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

let NEWS = { items: [], updatedAt: null, sourcesOk: [], sourcesFailed: [], innovation: null };
export function setNews(n) {
  NEWS = { items: [], sourcesOk: [], sourcesFailed: [], ...n };
}
export function getNews() {
  return NEWS;
}

const words = (list) => new RegExp('(?<![\\p{L}\\d])(?:' + list.join('|') + ')(?![\\p{L}\\d])', 'iu');

export function hoursAgo(item) {
  return (Date.now() - new Date(item.publishedAt).getTime()) / 3600e3;
}

export function listNews({ window = 24, category = null, lang = null, limit = 80 } = {}) {
  const items = NEWS.items;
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
  return NEWS.items.find((it) => it.id === id) || null;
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

// Design et créativité : projets récents des médias de design (Journal du Design, Creapills, Graphéine, Étapes, AD).
const DESIGN_NEGATIVE = words(['cadeaux?', 'soldes', 'promo\\p{L}*', 'black friday', 'shopping', 'sélection', 'horoscope', 'brèves', 'newsletter', 'recrute', 'offre d’emploi', 'podcast']);
export function designPicks(n = 3) {
  for (const w of [48, 168]) {
    const pool = NEWS.items
      .filter((it) => it.feedCat === 'design' && it.image && hoursAgo(it) <= w && !DESIGN_NEGATIVE.test(it.title))
      .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    // Une seule pièce par média d'abord, pour varier les regards.
    const seen = new Set();
    const picked = [];
    for (const it of pool) if (!seen.has(it.source)) { seen.add(it.source); picked.push(it); }
    for (const it of pool) if (picked.length < n && !picked.includes(it)) picked.push(it);
    if (picked.length >= Math.min(n, 1) && (picked.length >= n || w === 168)) return picked.slice(0, n).map(publicItem);
  }
  return [];
}
