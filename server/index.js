import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(here, '..');
try { process.loadEnvFile(path.join(ROOT, '.env')); } catch { /* pas de .env : variables système uniquement */ }

const { getDb, save, flush } = await import('./db.js');
const { getProfile, publicProfile } = await import('./profile.js');
const news = await import('./news.js');
const daily = await import('./daily.js');
const { WORDS, ARTICLES } = await import('../content/english.js');

const PORT = Number(process.env.PORT || 3000);
const PUBLIC = path.join(ROOT, 'public');
const NEWS_REFRESH_MIN = Number(process.env.NEWS_REFRESH_MINUTES || 20);

// ---------- utilitaires HTTP ----------

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };

function send(res, status, body, headers = {}) {
  const data = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': typeof body === 'object' && !Buffer.isBuffer(body) ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(data);
}

class HttpError extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code; }
}

async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const c of req) {
    size += c.length;
    if (size > 1_000_000) throw new HttpError(413, 'Requête trop volumineuse.');
    chunks.push(c);
  }
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new HttpError(400, 'JSON invalide.'); }
}

function serveStatic(req, res, pathname) {
  let p = decodeURIComponent(pathname);
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(PUBLIC, p));
  if (!file.startsWith(PUBLIC)) return send(res, 403, 'Interdit');
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      // SPA : toute route inconnue renvoie l'application.
      return fs.readFile(path.join(PUBLIC, 'index.html'), (e, buf) => (e ? send(res, 404, 'Introuvable') : send(res, 200, buf, { 'Content-Type': MIME['.html'] })));
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(file).pipe(res);
  });
}

// ---------- routeur ----------

const routes = [];
const route = (method, pattern, handler) => {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
  routes.push({ method, re, keys, handler });
};

// ---------- statut & profil ----------

route('GET', '/api/status', () => {
  const db = getDb();
  return {
    news: { updatedAt: db.news.updatedAt, count: db.news.items.length, sources: db.news.sourcesOk, failed: db.news.sourcesFailed.length },
    timezone: daily.TZ,
    today: daily.todayKey(),
  };
});

route('GET', '/api/me', (ctx) => {
  const user = getProfile();
  return { user: publicProfile(user) };
});


// ---------- accueil ----------

route('GET', '/api/today', (ctx) => {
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
  };
});

function lessonSummary(l) {
  return { id: l.id, title: l.title, kicker: l.kicker, category: l.category, minutes: l.minutes || 4, intro: l.intro, tags: l.tags };
}

// Choisie une fois par jour puis conservée, pour que l'étape du programme reste la même toute la journée.
function innovationOfDay(key) {
  const db = getDb();
  const pinned = db.news.innovation;
  if (pinned?.date === key && news.getItem(pinned.id)) return news.publicItem(news.getItem(pinned.id));
  const it = news.pickInnovation();
  if (it) { db.news.innovation = { date: key, id: it.id }; save(); }
  return it;
}

route('POST', '/api/activity', (ctx) => {
  const user = getProfile();
  const day = daily.recordActivity(user, ctx.body);
  const stats = daily.computeStats(user);
  save();
  return { program: daily.program(user), done: day.done, newBadges: stats.newBadges, streak: stats.streak };
});

route('POST', '/api/track/time', (ctx) => {
  const user = getProfile();
  const sec = Math.max(0, Math.min(Number(ctx.body.seconds) || 0, 1800));
  const key = daily.todayKey();
  const day = (user.state.days[key] ||= { done: {}, seconds: 0, activities: [] });
  day.seconds += sec;
  user.state.secondsTotal += sec;
  save();
  return { ok: true };
});

// ---------- actualités ----------

route('GET', '/api/news', (ctx) => {
  const window = Number(ctx.query.get('window') || 24);
  const category = ctx.query.get('category') || null;
  const r = news.listNews({ window: [24, 48, 168].includes(window) ? window : 24, category, limit: 120 });
  return { ...r, categories: news.CATEGORIES, updatedAt: getDb().news.updatedAt };
});

route('GET', '/api/news/top', () => ({ items: news.heuristicTop(5), mode: 'auto' }));

route('POST', '/api/news/refresh', async (ctx) => {
  const db = getDb();
  const last = db.news.updatedAt ? Date.now() - new Date(db.news.updatedAt).getTime() : Infinity;
  if (last > 60_000) await news.refreshNews();
  return { updatedAt: db.news.updatedAt, count: db.news.items.length, throttled: last <= 60_000 };
});

route('GET', '/api/news/:id', (ctx) => {
  const user = getProfile();
  const it = news.getItem(ctx.params.id);
  if (!it) throw new HttpError(404, 'Cette actualité n’est plus disponible (plus de 7 jours ou retirée du flux).');
  return { item: news.publicItem(it), saved: user.state.favorites.some((f) => f.type === 'news' && f.id === it.id) };
});

route('GET', '/api/brief', async (ctx) => {
  const key = daily.todayKey();
  const db = getDb();
  // Sélection automatique transparente : titres d'origine, aucune reformulation.
  const geo = news.freshest({ category: 'geopolitique', min: 3 }).items;
  const top = news.heuristicTop(8);
  const international = [...top.filter((t) => t.category === 'geopolitique'), ...geo].filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i).slice(0, 3);
  const innov = innovationOfDay(key);
  const trend = news.freshest({ category: 'futur', min: 1 }).items[0] || news.freshest({ category: 'ia', min: 1 }).items[0] || null;
  const surprise = news.freshest({ category: 'science', min: 1 }).items.find((x) => x.image) || null;
  const wrap = (it) => (it ? { id: it.id, titre: it.title, phrase: it.summary, item: it } : null);
  return { mode: 'auto', date: key, dateLabel: daily.dateLabel(key), generatedAt: db.news.updatedAt, intro: null, international: international.map(wrap), innovation: wrap(innov), tendance: wrap(trend), surprenant: wrap(surprise), aVenir: [] };
});

// ---------- culture générale ----------

route('GET', '/api/lessons', (ctx) => {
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

route('GET', '/api/lessons/:id', (ctx) => {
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

route('GET', '/api/english/today', (ctx) => {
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

route('GET', '/api/english/articles/:id', (ctx) => {
  const user = getProfile();
  const id = ctx.params.id === 'today' ? daily.dailyArticle().id : ctx.params.id;
  const a = daily.getArticle(id);
  if (!a) throw new HttpError(404, 'Article introuvable.');
  return { article: a, isToday: daily.dailyArticle().id === a.id };
});

route('POST', '/api/translate', async (ctx) => {
  const word = String(ctx.body.word || '').trim().toLowerCase().slice(0, 60);
  if (!word) throw new HttpError(400, 'Mot manquant.');
  const known = WORDS.find((w) => w.word.toLowerCase() === word);
  if (known) return { word, translation: known.fr, ipa: known.ipa, pos: known.pos, note: known.example, source: 'dictionnaire DAILY' };
  throw new HttpError(404, 'Mot absent du glossaire DAILY.');
});

route('POST', '/api/english/challenge', (ctx) => {
  const user = getProfile();
  const key = daily.todayKey();
  user.state.challenges[key] = { correct: Number(ctx.body.correct) || 0, total: Number(ctx.body.total) || 0 };
  daily.recordActivity(user, { type: 'challenge', refId: key, title: 'Mini English Challenge', category: 'anglais', minutes: 2 });
  const stats = daily.computeStats(user);
  save();
  return { ok: true, newBadges: stats.newBadges, program: daily.program(user) };
});

// ---------- vocabulaire ----------

route('GET', '/api/vocab', (ctx) => {
  const user = getProfile();
  const key = daily.todayKey();
  return { words: user.state.vocab.map((v) => ({ ...v, mastery: daily.mastery(v), isDue: v.due <= key })).sort((a, b) => (b.addedAt || '').localeCompare(a.addedAt || '')), today: key };
});

route('POST', '/api/vocab', (ctx) => {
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

route('DELETE', '/api/vocab/:word', (ctx) => {
  const user = getProfile();
  const w = decodeURIComponent(ctx.params.word).toLowerCase();
  user.state.vocab = user.state.vocab.filter((v) => v.word.toLowerCase() !== w);
  save();
  return { ok: true };
});

route('POST', '/api/vocab/:word/review', (ctx) => {
  const user = getProfile();
  const w = decodeURIComponent(ctx.params.word).toLowerCase();
  const v = user.state.vocab.find((x) => x.word.toLowerCase() === w);
  if (!v) throw new HttpError(404, 'Mot introuvable.');
  daily.reviewWord(v, !!ctx.body.correct);
  save();
  return { word: { ...v, mastery: daily.mastery(v) } };
});

// ---------- quiz ----------

route('GET', '/api/quiz/today', (ctx) => {
  const user = getProfile();
  return daily.buildQuiz(user);
});

route('POST', '/api/quiz/result', (ctx) => {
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

route('GET', '/api/quiz/history', (ctx) => {
  const user = getProfile();
  return { quizzes: [...user.state.quizzes].reverse() };
});

// ---------- connaissances, favoris, profil ----------

route('POST', '/api/knowledge', (ctx) => {
  const user = getProfile();
  const { type, id, title, tags, category } = ctx.body;
  if (!type || !id || !title) throw new HttpError(400, 'Contenu incomplet.');
  const added = daily.addKnowledge(user, { type, id, title, tags, category });
  const stats = daily.computeStats(user);
  save();
  return { added, newBadges: stats.newBadges, map: daily.knowledgeMap(user) };
});

route('GET', '/api/knowledge/map', (ctx) => {
  const user = getProfile();
  return daily.knowledgeMap(user);
});

route('POST', '/api/knowledge/connect', async (ctx) => {
  const user = getProfile();
  const { a, b } = ctx.body;
  const ed = daily.editorialConnection(a, b);
  if (ed) return { title: ed.title, text: ed.text, source: 'editorial' };
  throw new HttpError(404, 'Pas de connexion rédigée entre ces deux notions pour l’instant.');
});

route('POST', '/api/favorites', (ctx) => {
  const user = getProfile();
  const { type, id, title, meta } = ctx.body;
  if (!type || !id) throw new HttpError(400, 'Favori incomplet.');
  const i = user.state.favorites.findIndex((f) => f.type === type && f.id === id);
  if (i >= 0) user.state.favorites.splice(i, 1);
  else user.state.favorites.push({ type, id, title: String(title || '').slice(0, 200), meta: meta || {}, date: daily.todayKey() });
  save();
  return { saved: i < 0 };
});

// ---------- serveur ----------

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) return serveStatic(req, res, url.pathname);
  const r = routes.find((x) => x.method === req.method && x.re.test(url.pathname));
  if (!r) return send(res, 404, { error: 'Route inconnue.' });
  try {
    const m = url.pathname.match(r.re);
    const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
    const body = ['POST', 'PUT', 'DELETE'].includes(req.method) ? await readJson(req) : {};
    const out = await r.handler({ req, res, params, body, query: url.searchParams });
    send(res, 200, out);
  } catch (err) {
    const status = err.status || 500;
    if (status >= 500) console.error('[api]', req.method, url.pathname, err);
    send(res, status, { error: status === 500 ? 'Erreur interne.' : err.message, code: err.code || null });
  }
});

// Sans compte, l'application n'écoute que sur cette machine (HOST=0.0.0.0 pour l'ouvrir au réseau local).
const HOST = process.env.HOST || '127.0.0.1';
server.listen(PORT, HOST, () => {
  console.log(`\n  DAILY – Nourris ta curiosité\n  → http://localhost:${PORT}\n`);
});

// Actualisation automatique des actualités : au démarrage puis à intervalle régulier.
async function tick() {
  try {
    await news.refreshNews();
  } catch (e) {
    console.error('[tick]', e.message);
  }
}
tick();
setInterval(tick, NEWS_REFRESH_MIN * 60_000);

for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { flush(); process.exit(0); });
