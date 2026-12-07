// Progression enregistrée dans le navigateur (localStorage) : pas de compte, pas de serveur.
const KEY = 'daily.profile.v1';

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

let profile = null;

export function getProfile() {
  if (profile) return profile;
  try {
    profile = JSON.parse(localStorage.getItem(KEY));
  } catch {
    profile = null;
  }
  if (!profile || !profile.state) {
    profile = { createdAt: new Date().toISOString(), prefs: { goal: 15 }, state: emptyState() };
  }
  profile.prefs ||= { goal: 15 };
  profile.state = { ...emptyState(), ...profile.state };
  return profile;
}

export function save() {
  if (!profile) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    /* stockage plein ou désactivé : la progression ne sera pas gardée */
  }
}
