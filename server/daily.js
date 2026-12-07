// Logique « quotidienne » : programme du jour, quiz, progression, badges, répétition espacée.
import { LESSONS } from '../content/lessons.js';
import { WORDS, ARTICLES, CHALLENGES } from '../content/english.js';
import { FACTS } from '../content/facts.js';
import { CONNECTIONS } from '../content/connections.js';

export const TZ = process.env.DAILY_TIMEZONE || 'Europe/Paris';

export function todayKey(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
export function dayNumber(key) {
  return Math.floor(Date.parse(key + 'T00:00:00Z') / 864e5);
}
export function addDays(key, n) {
  return new Date(Date.parse(key + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
}
export function dateLabel(key) {
  return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(key + 'T12:00:00Z'));
}

// ---------- Programme ----------

export const STEPS = {
  brief: { label: 'Lire le Morning Brief', minutes: 3, route: '#/brief' },
  innovation: { label: "Découvrir l'innovation du jour", minutes: 2, route: '#/innovation' },
  lesson: { label: 'Apprendre le sujet du jour', minutes: 3, route: '#/lesson/today' },
  english: { label: 'Lire un article en anglais', minutes: 4, route: '#/english/read/today' },
  word: { label: 'Apprendre 10 mots anglais', minutes: 4, route: '#/english/word' },
  quiz: { label: 'Faire le quiz quotidien', minutes: 2, route: '#/quiz' },
  challenge: { label: 'Mini English Challenge', minutes: 2, route: '#/english/challenge' },
  fact: { label: 'Le savais-tu ?', minutes: 1, route: '#/fact' },
};

export const PROGRAMS = {
  5: ['word', 'quiz', 'fact'],
  10: ['innovation', 'lesson', 'word', 'fact'],
  15: ['innovation', 'lesson', 'english', 'word', 'quiz'],
  20: ['brief', 'innovation', 'lesson', 'english', 'word', 'quiz', 'challenge'],
};

export function program(user, key = todayKey()) {
  const goal = PROGRAMS[user.prefs.goal] ? user.prefs.goal : 15;
  const done = user.state.days[key]?.done || {};
  const steps = PROGRAMS[goal].map((id) => ({ id, ...STEPS[id], done: !!done[id] }));
  const total = steps.reduce((s, x) => s + x.minutes, 0);
  const remaining = steps.filter((s) => !s.done).reduce((s, x) => s + x.minutes, 0);
  return { goal, steps, total, remaining, completed: steps.every((s) => s.done), progress: steps.filter((s) => s.done).length / steps.length };
}

// ---------- Contenus du jour ----------

export function allLessons() {
  return LESSONS;
}
export function getLesson(id) {
  return allLessons().find((l) => l.id === id) || null;
}
export function dailyLesson(key = todayKey()) {
  return LESSONS[dayNumber(key) % LESSONS.length];
}
// 10 nouveaux mots par jour, pris à la suite dans la liste (niveau B2 → C1).
export const WORDS_PER_DAY = 10;
export function dailyWords(key = todayKey()) {
  const start = (dayNumber(key) * WORDS_PER_DAY) % WORDS.length;
  return Array.from({ length: WORDS_PER_DAY }, (_, i) => WORDS[(start + i) % WORDS.length]);
}
// Tous les articles sont de niveau B2 ou C1 : un par jour, en rotation.
export function dailyArticle(key = todayKey()) {
  return ARTICLES[dayNumber(key) % ARTICLES.length];
}
export function getArticle(id) {
  return ARTICLES.find((a) => a.id === id) || null;
}
export function dailyFact(key = todayKey()) {
  return FACTS[dayNumber(key) % FACTS.length];
}
export function conversationFact(key = todayKey()) {
  return FACTS[(dayNumber(key) * 11 + 5) % FACTS.length];
}
export function dailyChallenges(key = todayKey()) {
  const dn = dayNumber(key);
  // Trois formats différents chaque jour pour éviter la monotonie.
  const out = [];
  const usedTypes = new Set();
  for (let i = 0; out.length < 3 && i < CHALLENGES.length; i++) {
    const c = CHALLENGES[(dn * 5 + i * 7) % CHALLENGES.length];
    if (usedTypes.has(c.type)) continue;
    usedTypes.add(c.type);
    out.push({ ...c, id: `${key}-${out.length}` });
  }
  return out;
}

// ---------- Quiz ----------

const MYTHS = {
  muraille: 'La Grande Muraille de Chine est visible à l’œil nu depuis l’espace.',
  'vikings-casques': 'Les Vikings portaient des casques à cornes au combat.',
  'banane-baie': 'Botaniquement, la fraise est une baie mais pas la banane.',
  'venus-jour': 'Sur Vénus, une journée est plus courte qu’une journée sur Terre.',
  'requins-arbres': 'Les premiers arbres sont apparus avant les premiers requins.',
  'cerveau-energie': 'Le cerveau consomme environ 2 % de l’énergie du corps.',
};

function shuffleSeeded(arr, seed) {
  const a = [...arr];
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function buildQuiz(user, key = todayKey()) {
  const dn = dayNumber(key);
  const lesson = dailyLesson(key);
  const words = dailyWords(key);
  const word = words[dn % words.length];
  const article = dailyArticle(key);
  const fact = dailyFact(key);
  const qs = [];

  const lq = lesson.questions[0];
  qs.push({ id: 'lesson', kind: 'Culture générale', format: 'mcq', prompt: lq.q, options: lq.options, answer: lq.answer, explanation: lq.explanation, extra: `À retenir : ${lesson.essential}`, link: { type: 'lesson', id: lesson.id, title: lesson.title } });

  const myth = MYTHS[fact.id];
  const useMyth = myth && dn % 2 === 1;
  qs.push({ id: 'fact', kind: 'Le savais-tu ?', format: 'tf', prompt: useMyth ? myth : fact.hook, options: ['Vrai', 'Faux'], answer: useMyth ? 1 : 0, explanation: fact.detail, extra: fact.tell, link: { type: 'fact', id: fact.id } });

  const distract = shuffleSeeded(WORDS.filter((w) => w.word !== word.word), dn).slice(0, 3).map((w) => w.fr);
  const opts = shuffleSeeded([word.fr, ...distract], dn + 3);
  qs.push({ id: 'word', kind: 'Vocabulaire', format: 'mcq', prompt: `Que signifie « ${word.word} » ?`, options: opts, answer: opts.indexOf(word.fr), explanation: `${word.word} /${word.ipa}/ : ${word.fr}.`, extra: `${word.example} — ${word.exampleFr}`, link: { type: 'word', id: word.word } });

  const aq = article.questions[dn % article.questions.length];
  qs.push({ id: 'english', kind: 'Compréhension', format: 'mcq', prompt: aq.q, options: aq.options, answer: aq.answer, explanation: `D’après l’article « ${article.title} ».`, extra: 'Relis l’article pour retrouver le passage exact.', link: { type: 'article', id: article.id, title: article.title } });

  // Révision : un mot du vocabulaire perso à revoir, sinon le sujet d'hier.
  const due = user.state.vocab.filter((v) => v.due <= key);
  if (due.length) {
    const v = due[dn % due.length];
    const others = shuffleSeeded(WORDS.filter((w) => w.fr !== v.translation), dn + 7).slice(0, 3).map((w) => w.fr);
    const o = shuffleSeeded([v.translation, ...others], dn + 11);
    qs.push({ id: 'review', kind: 'Révision', format: 'mcq', prompt: `Révision : que veut dire « ${v.word} » ?`, options: o, answer: o.indexOf(v.translation), explanation: `${v.word} : ${v.translation}.`, extra: v.example || '', link: { type: 'vocab', id: v.word } });
  } else {
    const prev = dailyLesson(addDays(key, -1));
    const pq = prev.questions[1] || prev.questions[0];
    qs.push({ id: 'review', kind: 'Révision', format: 'mcq', prompt: pq.q, options: pq.options, answer: pq.answer, explanation: pq.explanation, extra: `Sujet d’hier : « ${prev.title} »`, link: { type: 'lesson', id: prev.id, title: prev.title } });
  }
  return { date: key, questions: qs, alreadyDone: user.state.quizzes.find((q) => q.date === key) || null };
}

// ---------- Répétition espacée (système de Leitner) ----------

const INTERVALS = [0, 1, 2, 4, 7, 15, 30];
export function reviewWord(v, correct, key = todayKey()) {
  v.reviews = (v.reviews || 0) + 1;
  if (correct) {
    v.correct = (v.correct || 0) + 1;
    v.box = Math.min((v.box || 0) + 1, INTERVALS.length - 1);
  } else {
    v.box = 1;
  }
  v.due = addDays(key, INTERVALS[v.box]);
  v.lastReview = key;
  return v;
}
export function mastery(v) {
  const box = v.box || 0;
  if (box >= 5) return { level: 'Maîtrisé', pct: 100 };
  if (box >= 3) return { level: 'En bonne voie', pct: 70 };
  if (box >= 1) return { level: 'En apprentissage', pct: 40 };
  return { level: 'Nouveau', pct: 10 };
}

// ---------- Progression ----------

function activeDays(state) {
  return Object.entries(state.days)
    .filter(([, d]) => Object.keys(d.done || {}).length || (d.activities || []).length)
    .map(([k]) => k)
    .sort();
}

export function streaks(state, key = todayKey()) {
  const set = new Set(activeDays(state));
  let current = 0;
  let cursor = set.has(key) ? key : addDays(key, -1);
  while (set.has(cursor)) { current++; cursor = addDays(cursor, -1); }
  let best = 0;
  let run = 0;
  let prev = null;
  for (const k of [...set].sort()) {
    run = prev && addDays(prev, 1) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return { current, best, activeToday: set.has(key), totalDays: set.size };
}

const CURIOSITY = [
  { min: 0, name: 'Curieux débutant' },
  { min: 25, name: 'Esprit éveillé' },
  { min: 75, name: 'Explorateur' },
  { min: 150, name: 'Érudit en herbe' },
  { min: 300, name: 'Polymathe' },
];

export const BADGES = [
  { id: 'premier-pas', name: 'Premier pas', desc: '1 jour d’apprentissage', icon: 'spark' },
  { id: 'curieux', name: 'Curieux', desc: '7 jours consécutifs', icon: 'flame' },
  { id: 'explorateur', name: 'Explorateur', desc: '30 sujets découverts', icon: 'compass' },
  { id: 'english-lover', name: 'English Lover', desc: '50 mots appris', icon: 'chat' },
  { id: 'esprit-ouvert', name: 'Esprit ouvert', desc: '10 catégories explorées', icon: 'globe' },
  { id: 'passionne', name: 'Passionné', desc: '100 découvertes', icon: 'star' },
  { id: 'sans-faute', name: 'Sans faute', desc: '5/5 à un quiz quotidien', icon: 'check' },
  { id: 'lecteur', name: 'Grand lecteur', desc: '25 articles lus', icon: 'book' },
];

export function computeStats(user, key = todayKey()) {
  const s = user.state;
  const st = streaks(s, key);
  const activities = Object.values(s.days).flatMap((d) => d.activities || []);
  const categories = {};
  for (const a of [...s.articlesRead, ...s.knowledge]) if (a.category) categories[a.category] = (categories[a.category] || 0) + 1;
  const topics = new Set([...s.lessonsRead, ...s.knowledge.filter((k) => k.type === 'lesson').map((k) => k.id)]);
  const discoveries = activities.length;
  const wordsLearned = s.vocab.length;
  const perfect = s.quizzes.some((q) => q.score === q.total && q.total >= 5);
  const checks = {
    'premier-pas': st.totalDays >= 1,
    curieux: st.best >= 7,
    explorateur: topics.size + s.knowledge.filter((k) => k.type !== 'lesson').length >= 30,
    'english-lover': wordsLearned >= 50,
    'esprit-ouvert': Object.keys(categories).length >= 10,
    passionne: discoveries >= 100,
    'sans-faute': perfect,
    lecteur: s.articlesRead.length >= 25,
  };
  const newly = [];
  for (const [id, ok] of Object.entries(checks)) {
    if (ok && !s.badges[id]) { s.badges[id] = key; newly.push(id); }
  }
  const level = [...CURIOSITY].reverse().find((l) => discoveries >= l.min);
  const next = CURIOSITY.find((l) => l.min > discoveries);
  return {
    streak: st.current,
    bestStreak: st.best,
    activeToday: st.activeToday,
    activeDays: st.totalDays,
    topics: topics.size,
    articles: s.articlesRead.length,
    words: wordsLearned,
    wordsMastered: s.vocab.filter((v) => (v.box || 0) >= 5).length,
    wordsDue: s.vocab.filter((v) => v.due <= key).length,
    discoveries,
    minutes: Math.round(s.secondsTotal / 60),
    categories,
    quizzes: s.quizzes.slice(-30).map((q) => ({ date: q.date, score: q.score, total: q.total })),
    quizAverage: s.quizzes.length ? Math.round((100 * s.quizzes.reduce((a, q) => a + q.score / q.total, 0)) / s.quizzes.length) : null,
    badges: BADGES.map((b) => ({ ...b, earned: s.badges[b.id] || null })),
    newBadges: newly,
    curiosity: { name: level.name, points: discoveries, next: next ? { name: next.name, at: next.min } : null, from: level.min },
  };
}

// ---------- Activités ----------

export function recordActivity(user, a, key = todayKey()) {
  const s = user.state;
  const day = (s.days[key] ||= { done: {}, seconds: 0, activities: [] });
  if (STEPS[a.type]) day.done[a.type] = true;
  const entry = { type: a.type, refId: a.refId || null, title: String(a.title || '').slice(0, 200), category: a.category || null, at: new Date().toISOString() };
  const dup = day.activities.find((x) => x.type === entry.type && x.refId === entry.refId);
  if (!dup) day.activities.push(entry);
  if (a.minutes && !dup) s.secondsTotal += Math.min(Number(a.minutes) || 0, 30) * 60;
  if (['lesson', 'lesson-extra'].includes(a.type) && a.refId && !s.lessonsRead.includes(a.refId)) s.lessonsRead.push(a.refId);
  if (['innovation', 'news', 'english', 'brief-item'].includes(a.type) && a.refId && !s.articlesRead.some((x) => x.id === a.refId)) {
    s.articlesRead.push({ id: a.refId, title: entry.title, category: a.category || null, source: a.source || null, date: key, kind: a.type, link: a.link || null });
  }
  return day;
}

export function addKnowledge(user, k, key = todayKey()) {
  const s = user.state;
  if (s.knowledge.some((x) => x.type === k.type && x.id === k.id)) return false;
  s.knowledge.push({ type: k.type, id: k.id, title: String(k.title).slice(0, 200), tags: (k.tags || []).slice(0, 8).map((t) => String(t).toLowerCase()), category: k.category || null, date: key });
  return true;
}

// ---------- Carte des connaissances ----------

export function knowledgeMap(user) {
  const nodes = user.state.knowledge;
  const links = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const shared = nodes[i].tags.filter((t) => nodes[j].tags.includes(t));
      if (shared.length) links.push({ a: i, b: j, shared });
    }
  }
  const tagCount = {};
  nodes.forEach((n) => n.tags.forEach((t) => { tagCount[t] = (tagCount[t] || 0) + 1; }));
  const ids = new Set(nodes.filter((n) => n.type === 'lesson').map((n) => n.id));
  const suggestions = CONNECTIONS.filter((c) => ids.has(c.a) && ids.has(c.b)).map((c) => ({ ...c, aTitle: getLesson(c.a)?.title, bTitle: getLesson(c.b)?.title, source: 'editorial' }));
  // Paires partageant des notions mais sans lien éditorial : l'IA peut les expliquer.
  const linkedPairs = links
    .filter((l) => !suggestions.some((s) => [s.a, s.b].includes(nodes[l.a].id) && [s.a, s.b].includes(nodes[l.b].id)))
    .slice(0, 6)
    .map((l) => ({ a: nodes[l.a].id, b: nodes[l.b].id, aType: nodes[l.a].type, bType: nodes[l.b].type, aTitle: nodes[l.a].title, bTitle: nodes[l.b].title, shared: l.shared, source: 'shared-tags' }));
  // Prochaines leçons qui créeraient un lien avec ce que l'utilisateur connaît déjà.
  const nextUp = CONNECTIONS.filter((c) => ids.has(c.a) !== ids.has(c.b)).map((c) => {
    const missing = ids.has(c.a) ? c.b : c.a;
    const known = ids.has(c.a) ? c.a : c.b;
    return { lessonId: missing, title: getLesson(missing)?.title, because: getLesson(known)?.title, link: c.title };
  }).filter((x, i, arr) => arr.findIndex((y) => y.lessonId === x.lessonId) === i).slice(0, 3);
  return { nodes, links, tags: Object.entries(tagCount).sort((a, b) => b[1] - a[1]).map(([tag, count]) => ({ tag, count })), suggestions, pairs: linkedPairs, nextUp };
}

export function editorialConnection(a, b) {
  return CONNECTIONS.find((c) => (c.a === a && c.b === b) || (c.a === b && c.b === a)) || null;
}
