import { get, post } from './api.js';
import { $, esc, icon, toast, celebrate } from './ui.js';
import { renderHome, renderFact, renderInnovation } from './views/home.js';
import { renderExplore, renderNews, renderBrief, renderLesson } from './views/explore.js';
import { renderEnglish, renderWord, renderReader, renderChallenge, renderVocab, renderFlashcards } from './views/english.js';
import { renderQuiz } from './views/quiz.js';

export const store = { status: null, program: null };

// ---------- navigation ----------

const TABS = [
  { id: 'home', label: 'Accueil', icon: 'home', href: '#/' },
  { id: 'explore', label: 'Explorer', icon: 'compass', href: '#/explore' },
  { id: 'english', label: 'English', icon: 'english', href: '#/english' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', href: '#/quiz' },
];

function renderNav(active) {
  $('#tabbar').innerHTML = TABS.map((t) => `<a href="${t.href}" class="${t.id === active ? 'active' : ''}" aria-label="${t.label}">${icon(t.icon, 22)}<span>${t.label}</span></a>`).join('');
  $('#sidebar').innerHTML = `
    <a class="brand" href="#/"><span class="logo-mark">D</span><span><span class="brand-name">DAILY</span><br><span class="brand-tag">Nourris ta curiosité</span></span></a>
    ${TABS.map((t) => `<a class="nav-link ${t.id === active ? 'active' : ''}" href="${t.href}">${icon(t.icon, 20)}${t.label}</a>`).join('')}`;
}

const ROUTES = [
  [/^\/?$/, 'home', () => renderHome],
  [/^\/brief$/, 'home', () => renderBrief],
  [/^\/innovation$/, 'home', () => renderInnovation],
  [/^\/fact$/, 'home', () => renderFact],
  [/^\/explore(?:\/(news|culture|connexions))?$/, 'explore', () => renderExplore],
  [/^\/news\/([\w-]+)$/, 'explore', () => renderNews],
  [/^\/lesson\/([\w-]+)$/, 'explore', () => renderLesson],
  [/^\/english$/, 'english', () => renderEnglish],
  [/^\/english\/word$/, 'english', () => renderWord],
  [/^\/english\/read\/([\w-]+)$/, 'english', () => renderReader],
  [/^\/english\/challenge$/, 'english', () => renderChallenge],
  [/^\/english\/vocab$/, 'english', () => renderVocab],
  [/^\/english\/flashcards$/, 'english', () => renderFlashcards],
  [/^\/quiz$/, 'quiz', () => renderQuiz],
];

let readingStart = null;
function flushReading() {
  if (readingStart) {
    const sec = Math.round((Date.now() - readingStart) / 1000);
    if (sec >= 8) post('/track/time', { seconds: sec }).catch(() => {});
  }
  readingStart = null;
}
export function startReading() {
  readingStart = Date.now();
}

async function router() {
  flushReading();
  const path = location.hash.replace(/^#/, '') || '/';
  const main = $('#main');
  const match = ROUTES.find(([re]) => re.test(path));
  if (!match) { location.hash = '#/'; return; }
  const [re, tab, view] = match;
  const params = path.match(re).slice(1);
  renderNav(tab);
  main.scrollTo?.(0, 0);
  window.scrollTo(0, 0);
  try {
    await view()(main, ...params);
  } catch (err) {
    console.error(err);
    main.innerHTML = `<div class="error-box"><p>${esc(err.message)}</p><a class="btn btn-ghost" href="#/">Retour à l’accueil</a></div>`;
  }
}

// ---------- activités & progression ----------

export async function markDone(type, data = {}) {
  const before = store.program?.completed;
  try {
    const r = await post('/activity', { type, ...data });
    applyProgress(r, before);
    return r;
  } catch (e) {
    toast(e.message);
    return null;
  }
}

export function applyProgress(r, before = store.program?.completed) {
  if (!r) return;
  if (r.program) {
    const wasDone = before;
    store.program = r.program;
    if (!wasDone && r.program.completed) {
      setTimeout(() => celebrate({ title: 'Programme du jour terminé', text: `Tes ${r.program.total} minutes de curiosité sont faites. Ton cerveau te remercie — à demain !`, cta: 'Parfait' }), 300);
    }
  }
}

// ---------- démarrage ----------

export async function boot() {
  try {
    store.status = await get('/status');
  } catch (e) {
    $('#main').innerHTML = `<div class="error-box"><p>${esc(e.message)}</p></div>`;
    return;
  }
  router();
}

window.addEventListener('hashchange', router);
window.addEventListener('beforeunload', flushReading);
document.addEventListener('visibilitychange', () => { if (document.hidden) flushReading(); else if (readingStart === null && document.querySelector('[data-reading]')) startReading(); });

boot();
