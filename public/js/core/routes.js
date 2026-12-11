// L'« API » de DAILY, exécutée directement dans le navigateur.
// Les contenus (leçons, anglais…) sont dans public/content, la progression dans localStorage,
// et les actualités dans data/news.json, mis à jour toutes les heures à partir des flux RSS.
import * as daily from './daily.js';
import * as news from './news.js';
import { getProfile, save } from './store.js';
import { WORDS, ARTICLES } from '../../content/english.js';
import { QUOTES } from '../../content/quotes.js';

export class HttpError extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code; }
}

const NEWS_URL = new URL('../../data/news.json', import.meta.url);
let newsLoaded = null;
let newsFetchedAt = 0;

function fetchNews(fresh = false) {
  newsFetchedAt = Date.now();
  newsLoaded = fetch(NEWS_URL, { cache: fresh ? 'no-store' : 'no-cache' })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
    .then((n) => news.setNews(n))
    .catch(() => news.setNews({ items: [], updatedAt: null }));
  return newsLoaded;
}
function loadNews() {
  // Les actualités sont relues si la page reste ouverte plus de 20 minutes.
  if (!newsLoaded || Date.now() - newsFetchedAt > 20 * 60_000) return fetchNews();
  return newsLoaded;
}

export const routes = [];
const route = (method, pattern, handler) => {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
  routes.push({ method, re, keys, handler });
};

// ---------- statut ----------

route('GET', '/status', async () => {
  await loadNews();
  const n = news.getNews();
  return {
    news: { updatedAt: n.updatedAt, count: n.items.length, sources: n.sourcesOk, failed: n.sourcesFailed.length },
    timezone: daily.TZ,
    today: daily.todayKey(),
  };
});

// ---------- accueil ----------

route('GET', '/today', async () => {
  await loadNews();
  const user = getProfile();
  const key = daily.todayKey();
  const lesson = daily.dailyLesson(key);
  const words = daily.dailyWords(key);
  const article = daily.dailyArticle(key);
  const fact = daily.dailyFact(key);
  const innovation = innovationOfDay(key);
  const stats = daily.computeStats(user, key);
  const kmap = daily.knowledgeMap(user);
  save();
  return {
    date: key,
    dateLabel: daily.dateLabel(key),
    program: daily.program(user, key),
    stats: { streak: stats.streak, activeToday: stats.activeToday, curiosity: stats.curiosity, wordsDue: stats.wordsDue, newBadges: stats.newBadges },
    innovation,
    lesson: lessonSummary(lesson),
    words,
    article: { id: article.id, title: article.title, level: article.level, topic: article.topic, minutes: article.minutes, excerpt: article.paragraphs[0].en },
    fact,
    conversation: daily.conversationFact(key),
    connection: kmap.suggestions[0] || null,
    nextUp: kmap.nextUp[0] || null,
    quote: QUOTES[daily.dayNumber(key) % QUOTES.length],
    news: news.heuristicTop(3),
    design: designOfDay(key),
  };
});

// Les projets design du jour restent les mêmes toute la journée sur cet appareil.
function designOfDay(key) {
  const user = getProfile();
  const pin = user.design;
  if (pin?.date === key) {
    const items = pin.ids.map((id) => news.getItem(id)).filter(Boolean);
    if (items.length === pin.ids.length && items.length) return items.map(news.publicItem);
  }
  const picks = news.designPicks(3);
  if (picks.length) { user.design = { date: key, ids: picks.map((p) => p.id) }; save(); }
  return picks;
}


function lessonSummary(l) {
  return { id: l.id, title: l.title, kicker: l.kicker, category: l.category, minutes: l.minutes || 4, intro: l.intro, tags: l.tags };
}

// Choisie une fois par jour puis conservée : d'abord le choix publié dans news.json,
// sinon celui déjà fait sur cet appareil aujourd'hui, sinon un nouveau choix.
function innovationOfDay(key) {
  const user = getProfile();
  for (const pin of [news.getNews().innovation, user.innovation]) {
    if (pin?.date === key && news.getItem(pin.id)) return news.publicItem(news.getItem(pin.id));
  }
  const it = news.pickInnovation();
  if (it) { user.innovation = { date: key, id: it.id }; save(); }
  return it;
}

// ---------- actualités ----------

route('GET', '/news', async (ctx) => {
  await loadNews();
  const window = Number(ctx.query.get('window') || 24);
  const category = ctx.query.get('category') || null;
  const r = news.listNews({ window: [24, 48, 168].includes(window) ? window : 24, category, limit: 120 });
  return { ...r, categories: news.CATEGORIES, updatedAt: news.getNews().updatedAt };
});

route('GET', '/news/top', async () => {
  await loadNews();
  return { items: news.heuristicTop(5), mode: 'auto' };
});

route('POST', '/news/refresh', async () => {
  const throttled = Date.now() - newsFetchedAt < 60_000;
  if (!throttled) await fetchNews(true);
  const n = news.getNews();
  return { updatedAt: n.updatedAt, count: n.items.length, throttled };
});

route('GET', '/news/:id', async (ctx) => {
  await loadNews();
  const user = getProfile();
  const it = news.getItem(ctx.params.id);
  if (!it) throw new HttpError(404, 'Cette actualité n’est plus disponible (plus de 7 jours ou retirée du flux).');
  return { item: news.publicItem(it), saved: user.state.favorites.some((f) => f.type === 'news' && f.id === it.id) };
});

route('GET', '/brief', async () => {
  await loadNews();
  const key = daily.todayKey();
  // Sélection automatique transparente : titres d'origine, aucune reformulation.
  const geo = news.freshest({ category: 'geopolitique', min: 3 }).items;
  const top = news.heuristicTop(8);
  const international = [...top.filter((t) => t.category === 'geopolitique'), ...geo].filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i).slice(0, 3);
  const innov = innovationOfDay(key);
  const trend = news.freshest({ category: 'futur', min: 1 }).items[0] || news.freshest({ category: 'ia', min: 1 }).items[0] || null;
  const surprise = news.freshest({ category: 'science', min: 1 }).items.find((x) => x.image) || null;
  const wrap = (it) => (it ? { id: it.id, titre: it.title, phrase: it.summary, item: it } : null);
  return { mode: 'auto', date: key, dateLabel: daily.dateLabel(key), generatedAt: news.getNews().updatedAt, intro: null, international: international.map(wrap), innovation: wrap(innov), tendance: wrap(trend), surprenant: wrap(surprise), aVenir: [] };
});

route('POST', '/activity', (ctx) => {
  const user = getProfile();
  const day = daily.recordActivity(user, ctx.body);
  const stats = daily.computeStats(user);
  save();
  return { program: daily.program(user), done: day.done, newBadges: stats.newBadges, streak: stats.streak };
});

route('POST', '/track/time', (ctx) => {
  const user = getProfile();
  const sec = Math.max(0, Math.min(Number(ctx.body.seconds) || 0, 1800));
  const key = daily.todayKey();
  const day = (user.state.days[key] ||= { done: {}, seconds: 0, activities: [] });
  day.seconds += sec;
  user.state.secondsTotal += sec;
  save();
  return { ok: true };
});

// ---------- culture générale ----------

route('GET', '/lessons', (ctx) => {
  const user = getProfile();
  const key = daily.todayKey();
  const today = daily.dailyLesson(key);
  const read = new Set(user.state.lessonsRead);
  const known = new Set(user.state.knowledge.filter((k) => k.type === 'lesson').map((k) => k.id));
  const favs = new Set(user.state.favorites.filter((f) => f.type === 'lesson').map((f) => f.id));
  return {
    today: lessonSummary(today),
    lessons: daily.allLessons().map((l) => ({ ...lessonSummary(l), read: read.has(l.id), known: known.has(l.id), favorite: favs.has(l.id) })),
  };
});

route('GET', '/lessons/:id', (ctx) => {
  const user = getProfile();
  const id = ctx.params.id === 'today' ? daily.dailyLesson().id : ctx.params.id;
  const l = daily.getLesson(id);
  if (!l) throw new HttpError(404, 'Leçon introuvable.');
  return {
    lesson: l,
    isToday: daily.dailyLesson().id === l.id,
    known: user.state.knowledge.some((k) => k.type === 'lesson' && k.id === l.id),
    favorite: user.state.favorites.some((f) => f.type === 'lesson' && f.id === l.id),
  };
});

// ---------- anglais ----------

route('GET', '/english/today', (ctx) => {
  const user = getProfile();
  const key = daily.todayKey();
  const words = daily.dailyWords(key);
  const article = daily.dailyArticle(key);
  return {
    words: words.map((w) => ({ ...w, saved: user.state.vocab.some((v) => v.word === w.word) })),
    article: { id: article.id, title: article.title, level: article.level, topic: article.topic, minutes: article.minutes, excerpt: article.paragraphs[0].en },
    articles: ARTICLES.map((a) => ({ id: a.id, title: a.title, level: a.level, topic: a.topic, minutes: a.minutes, read: user.state.articlesRead.some((x) => x.id === 'en:' + a.id) })),
    challenges: daily.dailyChallenges(key),
    challengeDone: user.state.challenges[key] || null,
    vocabDue: user.state.vocab.filter((v) => v.due <= key).length,
    vocabCount: user.state.vocab.length,
    done: user.state.days[key]?.done || {},
  };
});

route('GET', '/english/articles/:id', (ctx) => {
  const user = getProfile();
  const id = ctx.params.id === 'today' ? daily.dailyArticle().id : ctx.params.id;
  const a = daily.getArticle(id);
  if (!a) throw new HttpError(404, 'Article introuvable.');
  return { article: a, isToday: daily.dailyArticle().id === a.id };
});

route('POST', '/translate', async (ctx) => {
  const word = String(ctx.body.word || '').trim().toLowerCase().slice(0, 60);
  if (!word) throw new HttpError(400, 'Mot manquant.');
  const known = WORDS.find((w) => w.word.toLowerCase() === word);
  if (known) return { word, translation: known.fr, ipa: known.ipa, pos: known.pos, note: known.example, source: 'dictionnaire DAILY' };
  throw new HttpError(404, 'Mot absent du glossaire DAILY.');
});

route('POST', '/english/challenge', (ctx) => {
  const user = getProfile();
  const key = daily.todayKey();
  user.state.challenges[key] = { correct: Number(ctx.body.correct) || 0, total: Number(ctx.body.total) || 0 };
  daily.recordActivity(user, { type: 'challenge', refId: key, title: 'Mini English Challenge', category: 'anglais', minutes: 2 });
  const stats = daily.computeStats(user);
  save();
  return { ok: true, newBadges: stats.newBadges, program: daily.program(user) };
});

// ---------- vocabulaire ----------

route('GET', '/vocab', (ctx) => {
  const user = getProfile();
  const key = daily.todayKey();
  return { words: user.state.vocab.map((v) => ({ ...v, mastery: daily.mastery(v), isDue: v.due <= key })).sort((a, b) => (b.addedAt || '').localeCompare(a.addedAt || '')), today: key };
});

route('POST', '/vocab', (ctx) => {
  const user = getProfile();
  const { word, translation, example, exampleFr, source } = ctx.body;
  if (!word || !translation) throw new HttpError(400, 'Mot et traduction requis.');
  const w = String(word).trim().slice(0, 60);
  if (user.state.vocab.some((v) => v.word.toLowerCase() === w.toLowerCase())) return { ok: true, already: true };
  const key = daily.todayKey();
  user.state.vocab.push({ word: w, translation: String(translation).slice(0, 120), example: String(example || '').slice(0, 300), exampleFr: String(exampleFr || '').slice(0, 300), source: String(source || '').slice(0, 120), addedAt: key, box: 0, due: daily.addDays(key, 1), reviews: 0, correct: 0 });
  const stats = daily.computeStats(user);
  save();
  return { ok: true, count: user.state.vocab.length, newBadges: stats.newBadges };
});

route('DELETE', '/vocab/:word', (ctx) => {
  const user = getProfile();
  const w = decodeURIComponent(ctx.params.word).toLowerCase();
  user.state.vocab = user.state.vocab.filter((v) => v.word.toLowerCase() !== w);
  save();
  return { ok: true };
});

route('POST', '/vocab/:word/review', (ctx) => {
  const user = getProfile();
  const w = decodeURIComponent(ctx.params.word).toLowerCase();
  const v = user.state.vocab.find((x) => x.word.toLowerCase() === w);
  if (!v) throw new HttpError(404, 'Mot introuvable.');
  daily.reviewWord(v, !!ctx.body.correct);
  save();
  return { word: { ...v, mastery: daily.mastery(v) } };
});

// ---------- quiz ----------

route('GET', '/quiz/today', (ctx) => {
  const user = getProfile();
  return daily.buildQuiz(user);
});

route('POST', '/quiz/result', (ctx) => {
  const user = getProfile();
  const key = daily.todayKey();
  const total = Math.max(1, Math.min(10, Number(ctx.body.total) || 5));
  const score = Math.max(0, Math.min(total, Number(ctx.body.score) || 0));
  const wrong = (Array.isArray(ctx.body.wrong) ? ctx.body.wrong : []).slice(0, 10).map((w) => ({ prompt: String(w.prompt || '').slice(0, 300), correct: String(w.correct || '').slice(0, 200), explanation: String(w.explanation || '').slice(0, 500), link: w.link || null }));
  user.state.quizzes = user.state.quizzes.filter((q) => q.date !== key);
  user.state.quizzes.push({ date: key, score, total, wrong });
  daily.recordActivity(user, { type: 'quiz', refId: key, title: `Quiz du jour : ${score}/${total}`, category: 'quiz', minutes: 2 });
  const stats = daily.computeStats(user);
  save();
  return { ok: true, newBadges: stats.newBadges, program: daily.program(user), average: stats.quizAverage };
});

route('GET', '/quiz/history', (ctx) => {
  const user = getProfile();
  return { quizzes: [...user.state.quizzes].reverse() };
});

// ---------- connaissances, favoris, profil ----------

route('POST', '/knowledge', (ctx) => {
  const user = getProfile();
  const { type, id, title, tags, category } = ctx.body;
  if (!type || !id || !title) throw new HttpError(400, 'Contenu incomplet.');
  const added = daily.addKnowledge(user, { type, id, title, tags, category });
  const stats = daily.computeStats(user);
  save();
  return { added, newBadges: stats.newBadges, map: daily.knowledgeMap(user) };
});

route('GET', '/knowledge/map', (ctx) => {
  const user = getProfile();
  return daily.knowledgeMap(user);
});

route('POST', '/knowledge/connect', async (ctx) => {
  const user = getProfile();
  const { a, b } = ctx.body;
  const ed = daily.editorialConnection(a, b);
  if (ed) return { title: ed.title, text: ed.text, source: 'editorial' };
  throw new HttpError(404, 'Pas de connexion rédigée entre ces deux notions pour l’instant.');
});

route('POST', '/favorites', (ctx) => {
  const user = getProfile();
  const { type, id, title, meta } = ctx.body;
  if (!type || !id) throw new HttpError(400, 'Favori incomplet.');
  const i = user.state.favorites.findIndex((f) => f.type === type && f.id === id);
  if (i >= 0) user.state.favorites.splice(i, 1);
  else user.state.favorites.push({ type, id, title: String(title || '').slice(0, 200), meta: meta || {}, date: daily.todayKey() });
  save();
  return { saved: i < 0 };
});

// ---------- appel d'une route ----------

export async function handle(method, path, body = {}) {
  const url = new URL(path, 'http://daily.local');
  const r = routes.find((x) => x.method === method && x.re.test(url.pathname));
  if (!r) throw new HttpError(404, 'Route inconnue.');
  const m = url.pathname.match(r.re);
  const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
  return r.handler({ params, body, query: url.searchParams });
}
