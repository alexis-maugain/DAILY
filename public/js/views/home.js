import { get } from '../api.js';
import { esc, icon, cover, newsImage, freshness, catLabel, loading, errorBox, copyText, shareText } from '../ui.js';
import { store, markDone } from '../app.js';
import { renderNews } from './explore.js';

export async function renderHome(main) {
  main.innerHTML = loading('Préparation de ton DAILY…');
  let t;
  try {
    t = await get('/today');
  } catch (e) {
    main.innerHTML = errorBox(e);
    main.querySelector('[data-action=retry]').onclick = () => renderHome(main);
    return;
  }
  store.program = t.program;
  const p = t.program;
  const done = (id) => p.steps.find((s) => s.id === id)?.done;
  const tick = (id) => (done(id) ? `<span class="done-tag">${icon('check', 13)} Fait</span>` : '');
  const nbDone = p.steps.filter((s) => s.done).length;

  main.innerHTML = `
  <div class="fade-in">
    <header class="today-head">
      <div class="eyebrow accent">${esc(t.dateLabel)}</div>
      <h1 class="h1">Ce que tu apprends aujourd’hui</h1>
      <p class="muted">${p.completed ? 'Tout est fait pour aujourd’hui. À demain !' : `${nbDone} sur ${p.steps.length} · environ ${p.remaining} min restantes`}</p>
    </header>

    <div class="discover stagger">
      ${innovationCard(t.innovation, tick('innovation'))}
      <a class="card card-link dcard" href="#/lesson/${t.lesson.id}">
        <div class="media tall">${cover(t.lesson.id, t.lesson.category)}</div>
        <div class="body">
          <span class="num">02 · LE SUJET DU JOUR ${tick('lesson')}</span>
          <span class="eyebrow">${esc(t.lesson.kicker || catLabel(t.lesson.category))}</span>
          <h3>${esc(t.lesson.title)}</h3>
          <div class="foot"><span>${icon('clock', 14)} ${t.lesson.minutes} min de lecture</span>${icon('arrow', 18)}</div>
        </div>
      </a>
      <a class="card card-link dcard word" href="#/english/word">
        <div class="body">
          <span class="num" style="color:#fff">03 · 10 MOTS ANGLAIS ${tick('word')}</span>
          <div class="big-word" style="margin-top:8px">${esc(t.words[0].word)}</div>
          <div class="muted">${t.words.slice(1, 4).map((w) => esc(w.word)).join(' · ')}…</div>
          <div class="foot"><span>4 min · B2 → C1</span>${icon('arrow', 18)}</div>
        </div>
      </a>
      <a class="card card-link dcard" href="#/english/read/today">
        <div class="body">
          <span class="num">04 · READ IN ENGLISH ${tick('english')}</span>
          <span class="eyebrow">${esc(t.article.topic)} · niveau ${esc(t.article.level)}</span>
          <h3>${esc(t.article.title)}</h3>
          <p class="muted small" style="margin:0">${esc(t.article.excerpt.slice(0, 110))}…</p>
          <div class="foot"><span>${icon('clock', 14)} ${t.article.minutes} min</span>${icon('arrow', 18)}</div>
        </div>
      </a>
      <a class="card card-link dcard fact" href="#/fact">
        <div class="body">
          <span class="num">05 · LE SAVAIS-TU ? ${tick('fact')}</span>
          <div class="quote-mark">“</div>
          <h3 style="font-size:19px">${esc(t.fact.hook)}</h3>
          <div class="foot"><span>1 min</span>${icon('arrow', 18)}</div>
        </div>
      </a>
    </div>

    <section class="section">
      <a class="brief-banner card-link" href="#/quiz">
        <div class="brief-sun">${icon('quiz', 28)}</div>
        <div>
          <div class="eyebrow accent">06 · Le quiz du jour ${tick('quiz')}</div>
          <h3 class="h3" style="margin-top:4px">5 questions pour retenir ce que tu as appris</h3>
          <p class="muted small" style="margin:4px 0 0">Culture générale, vocabulaire anglais et compréhension de l’article.</p>
        </div>
        <span class="btn btn-primary">${done('quiz') ? 'Revoir' : 'Commencer'} ${icon('arrow', 18)}</span>
      </a>
    </section>
  </div>`;
}

function innovationCard(it, tag = '') {
  if (!it) {
    return `<div class="card dcard"><div class="media wide">${cover('no-innov', 'tech')}</div><div class="body"><span class="num">01 · L’INNOVATION DU JOUR</span><h3>Les actualités sont en cours de chargement.</h3><p class="muted small">Aucune innovation récente n’a encore été trouvée dans les flux. Reviens dans quelques minutes.</p></div></div>`;
  }
  const f = freshness(it.publishedAt);
  return `
    <a class="card card-link dcard" href="#/innovation">
      ${newsImage(it, 'wide')}
      <div class="body">
        <span class="num">01 · L’INNOVATION DU JOUR ${tag}</span>
        <div class="meta"><span class="src">${esc(it.source)}</span><span class="dot"></span><span class="fresh-tag ${f.cls}">${f.label}</span><span class="dot"></span><span>${esc(catLabel(it.category))}</span></div>
        <h3>${esc(it.title)}</h3>
        <p class="muted small" style="margin:0">${esc(it.summary.slice(0, 180))}</p>
        <div class="foot"><span>${icon('clock', 14)} 3 min</span>${icon('arrow', 18)}</div>
      </div>
    </a>`;
}

export async function renderInnovation(main) {
  main.innerHTML = loading();
  const t = await get('/today');
  if (!t.innovation) {
    main.innerHTML = `<div class="empty">${icon('refresh', 40)}<p>Aucune innovation récente n’a encore été chargée depuis les sources. Réessaie dans quelques minutes.</p><a class="btn btn-ghost" href="#/">Retour</a></div>`;
    return;
  }
  return renderNews(main, t.innovation.id, { innovation: true });
}

export async function renderFact(main) {
  main.innerHTML = loading();
  const t = await get('/today');
  const f = t.fact;
  const text = `${f.hook}\n\n${f.detail}\n\n— Découvert sur DAILY`;
  main.innerHTML = `
  <article class="reader fade-in" data-reading>
    <a class="back" href="#/">${icon('back', 18)} Accueil</a>
    <div class="eyebrow accent">05 · Le savais-tu ?</div>
    <div class="card" style="margin-top:18px">
      <div class="media wide">${cover(f.id, f.category, { palette: 0 })}</div>
      <div class="card-pad" style="padding:30px">
        <span class="pill">${esc(catLabel(f.category))}</span>
        <h1 class="h1" style="margin:16px 0">${esc(f.hook)}</h1>
        <div class="prose"><p>${esc(f.detail)}</p></div>
        <div class="convo" style="padding:20px;margin-top:10px;background:var(--sand-2);border:0"><div class="eyebrow">Pour le raconter</div><div class="tell" style="margin-top:8px">${esc(f.tell)}</div></div>
        <div class="btn-row" style="margin-top:24px">
          <button class="btn btn-primary" data-learned>${icon('check', 18)} Je ne le savais pas !</button>
          <button class="btn btn-soft" data-copy>${icon('copy', 16)} Copier</button>
          <button class="btn btn-soft" data-share>${icon('share', 16)} Partager</button>
        </div>
      </div>
    </div>
  </article>`;
  main.querySelector('[data-copy]').onclick = () => copyText(text);
  main.querySelector('[data-share]').onclick = () => shareText({ title: 'Le savais-tu ?', text });
  const learned = main.querySelector('[data-learned]');
  const done = t.program.steps.find((s) => s.id === 'fact')?.done;
  const setDone = () => { learned.innerHTML = `${icon('check', 18)} Ajouté à tes découvertes`; learned.disabled = true; };
  if (done) setDone();
  learned.onclick = async () => {
    await markDone('fact', { refId: f.id, title: f.hook, category: f.category, minutes: 1 });
    setDone();
  };
}
