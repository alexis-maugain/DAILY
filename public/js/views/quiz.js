import { get, post } from '../api.js';
import { esc, icon, loading, fmtDay } from '../ui.js';
import { applyProgress } from '../app.js';

const LINKS = { lesson: (l) => `#/lesson/${l.id}`, news: (l) => `#/news/${l.id}`, word: () => '#/english/word', article: (l) => `#/english/read/${l.id}`, fact: () => '#/fact', vocab: () => '#/english/flashcards' };
const linkOf = (l) => (l && LINKS[l.type] ? LINKS[l.type](l) : null);

export async function renderQuiz(main) {
  main.innerHTML = loading();
  const [quiz, hist] = await Promise.all([get('/quiz/today'), get('/quiz/history')]);
  if (quiz.alreadyDone) return showDone(main, quiz, hist.quizzes);
  intro(main, quiz, hist.quizzes);
}

function intro(main, quiz, history) {
  main.innerHTML = `
  <div class="quiz-wrap fade-in">
    <div class="eyebrow accent">Quiz quotidien</div>
    <h1 class="display" style="margin:10px 0">Teste tes connaissances.</h1>
    <p class="lead">5 questions tirées de ce que tu découvres sur DAILY : le sujet du jour, l’actualité, l’anglais et tes révisions.</p>
    <div class="grid grid-2" style="margin:26px 0">
      ${quiz.questions.map((q, i) => `<div class="card card-pad" style="padding:16px 18px;display:flex;gap:12px;align-items:center"><span class="num">0${i + 1}</span><span style="font-weight:600">${esc(q.kind)}</span></div>`).join('')}
    </div>
    <button class="btn btn-accent" data-start>Commencer · 2 min ${icon('arrow', 18)}</button>
    ${history.length ? `<section class="section"><div class="eyebrow" style="margin-bottom:12px">Tes derniers quiz</div>${historyChart(history)}</section>` : ''}
  </div>`;
  main.querySelector('[data-start]').onclick = () => play(main, quiz);
}

function play(main, quiz) {
  const qs = quiz.questions;
  let i = 0;
  const results = [];
  const draw = () => {
    const q = qs[i];
    main.innerHTML = `
    <div class="quiz-wrap fade-in">
      <div class="meta" style="justify-content:space-between"><span class="eyebrow accent">Question ${i + 1}/${qs.length}</span><span class="pill">${esc(q.kind)}</span></div>
      <div class="quiz-progress">${qs.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'now' : ''}"></i>`).join('')}</div>
      ${q.format === 'tf' ? '<div class="eyebrow">Vrai ou faux ?</div>' : ''}
      <h2 class="quiz-q">${esc(q.prompt)}</h2>
      <div class="qcm" ${q.format === 'tf' ? 'style="grid-template-columns:1fr 1fr"' : ''}>${q.options.map((o, k) => `<button class="opt" data-o="${k}"><span class="key">${q.format === 'tf' ? (k ? 'F' : 'V') : 'ABCD'[k]}</span>${esc(o)}</button>`).join('')}</div>
      <div class="fb"></div>
      <div class="btn-row" style="margin-top:20px" id="next" hidden><button class="btn btn-primary">${i + 1 < qs.length ? 'Question suivante' : 'Voir mon score'} ${icon('arrow', 18)}</button></div>
    </div>`;
    main.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      const pick = Number(b.dataset.o);
      const ok = pick === q.answer;
      main.querySelectorAll('.opt').forEach((x) => { x.disabled = true; if (Number(x.dataset.o) === q.answer) x.classList.add('correct'); });
      if (!ok) b.classList.add('wrong');
      results.push({ q, ok });
      const href = linkOf(q.link);
      main.querySelector('.fb').innerHTML = `
        <div class="feedback ${ok ? 'good' : 'bad'}">
          <strong>${ok ? 'Bonne réponse !' : `Raté — la bonne réponse : ${esc(q.options[q.answer])}`}</strong>
          ${esc(q.explanation)}
          ${q.extra ? `<div class="extra">${icon('spark', 14)} ${esc(q.extra)}</div>` : ''}
          ${href && !ok ? `<div style="margin-top:10px"><a class="small" style="font-weight:600;color:var(--accent-ink)" href="${href}">Revoir la notion →</a></div>` : ''}
        </div>`;
      const n = main.querySelector('#next');
      n.hidden = false;
      n.querySelector('button').onclick = () => { i++; if (i < qs.length) draw(); else finish(main, quiz, results); };
    }));
  };
  draw();
}

async function finish(main, quiz, results) {
  const score = results.filter((r) => r.ok).length;
  const wrong = results.filter((r) => !r.ok).map(({ q }) => ({ prompt: q.prompt, correct: q.options[q.answer], explanation: q.explanation, link: q.link }));
  main.innerHTML = loading('Calcul de ton score…');
  const r = await post('/quiz/result', { score, total: results.length, wrong }).catch(() => null);
  applyProgress(r);
  const hist = await get('/quiz/history');
  showDone(main, { ...quiz, alreadyDone: { date: quiz.date, score, total: results.length, wrong } }, hist.quizzes, true);
}

const MESSAGES = [
  [5, 'Sans faute. Impressionnant !'],
  [4, 'Excellent travail.'],
  [3, 'Joli score, continue comme ça.'],
  [0, 'Chaque erreur est une notion de plus à retenir.'],
];

function showDone(main, quiz, history, fresh = false) {
  const d = quiz.alreadyDone;
  const msg = MESSAGES.find(([min]) => d.score >= min)[1];
  main.innerHTML = `
  <div class="quiz-wrap fade-in">
    <div style="text-align:center;padding-top:10px">
      <div class="eyebrow accent">${fresh ? 'Quiz terminé' : 'Quiz du jour déjà fait'}</div>
      <div class="score-big" style="margin:18px 0 8px">${d.score}<small>/${d.total}</small></div>
      <h2 class="h2">${msg}</h2>
      <p class="muted" style="margin:10px 0 0">Un nouveau quiz t’attend demain, construit à partir de tes nouvelles découvertes.</p>
    </div>
    ${d.wrong?.length ? `<section class="section"><div class="eyebrow" style="margin-bottom:12px">Les notions à revoir</div><div class="grid" style="gap:10px">${d.wrong.map((w) => {
      const href = linkOf(w.link);
      return `<div class="card review-item"><div class="q">${esc(w.prompt)}</div><div class="a">${icon('check', 14)} ${esc(w.correct)}</div><p class="small muted" style="margin:6px 0 0">${esc(w.explanation)}</p>${href ? `<a class="btn btn-soft btn-sm" style="margin-top:12px" href="${href}">Revoir la notion ${icon('arrow', 14)}</a>` : ''}</div>`;
    }).join('')}</div></section>` : ''}
    <section class="section"><div class="eyebrow" style="margin-bottom:12px">Évolution de tes scores</div>${historyChart(history)}</section>
    <div class="btn-row" style="margin-top:30px;justify-content:center"><a class="btn btn-primary" href="#/">Retour au programme</a><button class="btn btn-ghost" data-retry>Refaire le quiz</button></div>
  </div>`;
  main.querySelector('[data-retry]').onclick = async () => {
    const q = await get('/quiz/today');
    play(main, q);
  };
}

export function historyChart(history) {
  const pts = [...history].reverse().slice(-14);
  if (!pts.length) return '<p class="muted">Pas encore d’historique.</p>';
  const W = 640, H = 180, pad = 28;
  const x = (i) => pad + (pts.length === 1 ? (W - 2 * pad) / 2 : (i * (W - 2 * pad)) / (pts.length - 1));
  const y = (q) => H - pad - (q.score / q.total) * (H - 2 * pad);
  const path = pts.map((q, i) => `${i ? 'L' : 'M'}${x(i)},${y(q)}`).join(' ');
  const area = `${path} L${x(pts.length - 1)},${H - pad} L${x(0)},${H - pad} Z`;
  return `<div class="card card-pad chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Évolution des scores">
    ${[0, 0.5, 1].map((t) => `<line x1="${pad}" x2="${W - pad}" y1="${H - pad - t * (H - 2 * pad)}" y2="${H - pad - t * (H - 2 * pad)}" stroke="var(--line)" stroke-dasharray="${t ? '3 4' : ''}"/><text x="4" y="${H - pad - t * (H - 2 * pad) + 4}" font-size="11" fill="var(--muted)">${Math.round(t * 5)}</text>`).join('')}
    <path d="${area}" fill="var(--accent-soft)" opacity=".7"/>
    <path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>
    ${pts.map((q, i) => `<circle cx="${x(i)}" cy="${y(q)}" r="4.5" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.5"><title>${fmtDay(q.date)} : ${q.score}/${q.total}</title></circle>`).join('')}
    ${pts.map((q, i) => (i % Math.ceil(pts.length / 7) === 0 || i === pts.length - 1 ? `<text x="${x(i)}" y="${H - 6}" font-size="11" text-anchor="middle" fill="var(--muted)">${fmtDay(q.date)}</text>` : '')).join('')}
  </svg></div>`;
}
