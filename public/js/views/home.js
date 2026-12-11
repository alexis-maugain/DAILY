import { get } from '../api.js';
import { getWeather, findCity, resolveCity, savedCity, useMyPosition } from '../weather.js';
import { esc, icon, cover, newsImage, freshness, catLabel, loading, errorBox, copyText, shareText, toast } from '../ui.js';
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
  const q = t.quote;
  const l = t.lesson;

  main.innerHTML = `
  <div class="fade-in home">
    <header class="hello">
      <div>
        <h1 class="display">Bonjour.</h1>
        <div class="eyebrow accent" style="margin-top:8px">${esc(t.dateLabel)}</div>
      </div>
      <div class="weather" id="weather"><span class="muted small">Météo…</span></div>
    </header>

    <section class="quotes">
      <figure class="quote-card">
        <div class="eyebrow">Quote of the day</div>
        <blockquote lang="en">“${esc(q.en)}”</blockquote>
        <p class="qfr">${esc(q.fr)}</p>
        <figcaption><strong>${esc(q.author)}</strong> · ${esc(q.source)}</figcaption>
      </figure>
    </section>

    <section class="section">
      <div class="section-head"><div><div class="eyebrow">Actualités</div><h2>3 informations récentes</h2></div><a class="btn btn-ghost btn-sm" href="#/explore">Toutes les actus</a></div>
      ${t.news.length ? `<div class="grid grid-3">${t.news.map(newsCard).join('')}</div>` : `<p class="muted">Les actualités sont en cours de chargement.</p>`}
    </section>

    <section class="section">
      <div class="grid grid-2">
        <a class="card card-link dcard" href="#/lesson/${l.id}">
          <div class="media wide">${cover(l.id, l.category)}</div>
          <div class="body">
            <span class="num">APPRENDRE · LE SUJET DU JOUR</span>
            <span class="eyebrow">${esc(l.kicker || catLabel(l.category))}</span>
            <h3>${esc(l.title)}</h3>
            ${l.intro ? `<p class="muted small" style="margin:0">${esc(l.intro.slice(0, 170))}${l.intro.length > 170 ? '…' : ''}</p>` : ''}
            <div class="foot"><span>${icon('clock', 14)} ${l.minutes} min · expliqué simplement</span>${icon('arrow', 18)}</div>
          </div>
        </a>
        ${discoverCard(t.innovation)}
      </div>
    </section>

    <section class="section">
      <div class="section-head"><div><div class="eyebrow">Design et créativité</div><h2>Des projets pour nourrir ton regard</h2></div></div>
      ${t.design.length ? `<div class="grid grid-3">${t.design.map((d) => newsCard(d, true)).join('')}</div>` : `<p class="muted">Aucun projet récent trouvé dans les médias de design pour l’instant.</p>`}
    </section>
  </div>`;

  mountWeather(main.querySelector('#weather'));
}

function newsCard(it, withSummary = false) {
  const f = freshness(it.publishedAt);
  return `
    <a class="card card-link dcard" href="#/news/${it.id}">
      ${newsImage(it, 'wide')}
      <div class="body">
        <div class="meta"><span class="src">${esc(it.source)}</span><span class="dot"></span><span class="fresh-tag ${f.cls}">${f.label}</span></div>
        <h3 style="font-size:18px">${esc(it.title)}</h3>
        ${withSummary && it.summary ? `<p class="muted small" style="margin:0">${esc(it.summary.slice(0, 140))}${it.summary.length > 140 ? '…' : ''}</p>` : ''}
      </div>
    </a>`;
}

function discoverCard(it) {
  if (!it) {
    return `<div class="card dcard"><div class="media wide">${cover('no-innov', 'tech')}</div><div class="body"><span class="num">À DÉCOUVRIR</span><h3>Rien de nouveau pour l’instant.</h3><p class="muted small">Aucune technologie, aucun outil ni projet récent n’a encore été trouvé dans les flux. Reviens dans un moment.</p></div></div>`;
  }
  const f = freshness(it.publishedAt);
  return `
    <a class="card card-link dcard" href="#/innovation">
      ${newsImage(it, 'wide')}
      <div class="body">
        <span class="num">À DÉCOUVRIR · TECHNOLOGIE, OUTIL OU PROJET</span>
        <div class="meta"><span class="src">${esc(it.source)}</span><span class="dot"></span><span class="fresh-tag ${f.cls}">${f.label}</span></div>
        <h3>${esc(it.title)}</h3>
        <p class="muted small" style="margin:0">${esc(it.summary.slice(0, 170))}</p>
        <div class="foot"><span>${icon('clock', 14)} 3 min</span>${icon('arrow', 18)}</div>
      </div>
    </a>`;
}

// ---------- météo ----------

async function mountWeather(box) {
  const render = async () => {
    box.innerHTML = '<span class="muted small">Météo…</span>';
    try {
      const w = await getWeather(await resolveCity());
      const note = { position: `${icon('globe', 12)} Ta position`, défaut: 'Position non autorisée : Nantes par défaut', choisie: '' }[w.from];
      box.innerHTML = `<div class="w-main"><span class="w-emoji">${w.emoji}</span><span class="w-temp">${w.temp}°</span></div><div class="w-info"><div><strong>${esc(w.city)}</strong> · ${esc(w.label)}</div><div class="muted small">Max ${w.max}° · Min ${w.min}°${w.rain !== null ? ` · Pluie ${w.rain} %` : ''}</div>${note ? `<div class="muted small w-note">${note}</div>` : ''}<button class="w-change" data-city>Changer de ville</button></div>`;
    } catch {
      box.innerHTML = `<div class="w-info"><div class="muted small">Météo indisponible pour le moment.</div><button class="w-change" data-city>Changer de ville</button></div>`;
    }
    box.querySelector('[data-city]').onclick = ask;
  };
  const ask = () => {
    box.innerHTML = `<form class="w-form"><input name="q" placeholder="Ta ville" required autofocus /><button class="btn btn-primary btn-sm">OK</button></form><button class="w-change" data-here>${savedCity() ? 'Revenir à ma position' : 'Annuler'}</button>`;
    box.querySelector('form').onsubmit = async (e) => {
      e.preventDefault();
      const c = await findCity(new FormData(e.currentTarget).get('q')).catch(() => null);
      if (!c) toast('Ville introuvable.');
      render();
    };
    box.querySelector('[data-here]').onclick = () => { useMyPosition(); render(); };
  };
  render();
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
