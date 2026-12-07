// Profil local unique : pas de compte, pas de mot de passe.
// Toute la progression est enregistrée dans data/db.json sur cette machine.
import { getDb, save } from './db.js';

export function emptyState() {
  return {
    days: {}, // 'YYYY-MM-DD' -> { done: {stepId: true}, seconds, activities: [] }
    knowledge: [], // {type, id, title, tags, category, date}
    lessonsRead: [], // ids des leçons
    articlesRead: [], // {id, title, category, source, date, kind}
    favorites: [], // {type, id, title, meta, date}
    vocab: [], // {word, translation, example, exampleFr, source, addedAt, box, due, reviews, correct}
    quizzes: [], // {date, score, total, wrong: []}
    challenges: {}, // date -> {correct, total}
    badges: {}, // id -> date
    secondsTotal: 0,
  };
}

export function getProfile() {
  const db = getDb();
  if (!db.profile) {
    db.profile = { name: '', createdAt: new Date().toISOString(), prefs: { level: 'B1', goal: 15, categories: [] }, state: emptyState() };
    save();
  }
  return db.profile;
}

export function publicProfile(p) {
  return { name: p.name, prefs: p.prefs, createdAt: p.createdAt };
}
