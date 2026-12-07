// Stockage persistant minimaliste : un fichier JSON écrit de façon atomique.
// Suffisant pour un usage personnel ; remplaçable par
// SQLite/PostgreSQL en gardant la même interface (getDb / save).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = process.env.DAILY_DATA_DIR || path.join(here, '..', 'data');
const FILE = path.join(DATA_DIR, 'db.json');

const EMPTY = () => ({
  profile: null,
  news: { items: [], updatedAt: null, sourcesOk: [], sourcesFailed: [] },
});

function load() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(FILE)) return EMPTY();
    const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    const base = EMPTY();
    // Seuls le profil et les actualités sont conservés (les anciennes versions stockaient aussi des comptes et des caches).
    const news = { ...base.news, ...(raw.news || {}) };
    news.items = (news.items || []).filter((it) => it.lang === 'fr');
    return { profile: raw.profile || null, news };
  } catch (err) {
    console.error('[db] lecture impossible, base vide utilisée :', err.message);
    return EMPTY();
  }
}

const db = load();
let timer = null;

export function getDb() {
  return db;
}

export function save() {
  clearTimeout(timer);
  timer = setTimeout(flush, 400);
}

export function flush() {
  clearTimeout(timer);
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db));
  fs.renameSync(tmp, FILE);
}

process.on('exit', () => {
  try { flush(); } catch { /* ignore */ }
});
