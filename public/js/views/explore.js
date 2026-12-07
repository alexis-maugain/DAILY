import { get, post } from '../api.js';
import { esc, icon, cover, newsImage, freshness, fmtDateTime, timeAgo, catLabel, loading, errorBox, paragraphs, toast } from '../ui.js';
import { store, markDone, startReading } from '../app.js';

const state = { window: 24, category: null };

// =============== EXPLORER ===============

export async function renderExplore(main, tab = 'news') {
  main.innerHTML = `
  <div class="fade-in">
    <div class="eyebrow accent">Explorer</div>
    <h1 class="display" style="margin:10px 0 6px">Le monde, <em class="serif" style="color:var(--accent-ink);font-weight:500">en ce moment.</em></h1>
    <p class="lead" style="max-width:640px">Actualités vérifiées et datées, culture générale et liens entre tes connaissances.</p>
    <nav class="tabs" style="margin-top:22px">
      <a href="#/explore" class="${tab === 'news' ? 'on' : ''}">Actualités & innovations</a>
      <a href="#/explore/culture" class="${tab === 'culture' ? 'on' : ''}">Culture générale</a>
      <a href="#/explore/connexions" class="${tab === 'connexions' ? 'on' : ''}">Connexions</a>
    </nav>
    <div id="tab-body"></div>
  </div>`;
  const body = main.querySelector('#tab-body');
  if (tab === 'culture') return renderCulture(body);
  if (tab === 'connexions') return renderConnections(body);
  return renderNewsTab(body);
}

async function renderNewsTab(body) {
  body.innerHTML = `
    <section class="section" style="margin-top:30px">
      <div class="section-head"><div><div class="eyebrow">Sélection</div><h2>Les 5 actualités à ne pas manquer</h2></div><span id="top-mode"></span></div>
      <div id="top5">${loading()}</div>
    </section>
    <section class="section">
      <div class="section-head"><div><div class="eyebrow">Fil d’actualité</div><h2>Dernières informations</h2></div></div>
      <div class="toolbar">
        <div class="seg" role="tablist">
          ${[[24, 'Dernières 24 h'], [48, '48 heures'], [168, 'Cette semaine']].map(([w, l]) => `<button data-w="${w}" class="${state.window === w ? 'on' : ''}">${l}</button>`).join('')}
        </div>
        <div class="btn-row"><span class="small muted" id="updated"></span><button class="btn btn-ghost btn-sm" id="refresh">${icon('refresh', 16)} Actualiser</button></div>
      </div>
      <div class="chips" id="chips"></div>
      <div id="feed" style="margin-top:18px">${loading()}</div>
    </section>`;

  loadTop(body);
  loadFeed(body);
  body.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => {
    state.window = Number(b.dataset.w);
    body.querySelectorAll('[data-w]').forEach((x) => x.classList.toggle('on', x === b));
    loadFeed(body);
  }));
  body.querySelector('#refresh').onclick = async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner" style="width:14px;height:14px"></span> Actualisation…`;
    try {
      const r = await post('/news/refresh');
      toast(r.throttled ? 'Le fil vient déjà d’être actualisé.' : `${r.count} actualités récentes chargées`, { icon: 'check' });
      loadFeed(body);
      loadTop(body);
    } catch (err) { toast(err.message); }
    btn.disabled = false;
    btn.innerHTML = `${icon('refresh', 16)} Actualiser`;
  };
}

async function loadTop(body) {
  const el = body.querySelector('#top5');
  try {
    const r = await get('/news/top');
    if (!r.items.length) { el.innerHTML = `<div class="empty">Pas encore assez d’actualités chargées.</div>`; return; }
    body.querySelector('#top-mode').innerHTML = `<span class="pill" title="Classement automatique : histoires couvertes par plusieurs rédactions, fraîcheur et diversité">Sélection automatique</span>`;
    const [lead, ...rest] = r.items;
    el.innerHTML = `<div class="top5 stagger">
      <a class="card card-link lead-story" href="#/news/${lead.id}">
        ${newsImage(lead, 'wide')}
        <div class="body">
          <div class="meta"><span class="num" style="font-size:22px;font-family:var(--serif)">1</span><span class="src">${esc(lead.source)}</span><span class="dot"></span>${fresh(lead)}<span class="dot"></span><span>${esc(catLabel(lead.category))}</span></div>
          <h3 style="margin-top:10px">${esc(lead.title)}</h3>
          <p class="why">${esc(lead.summary)}</p>
        </div>
      </a>
      ${rest.map((it, i) => `
        <a class="card card-link mini-story" href="#/news/${it.id}">
          <span class="rank">${i + 2}</span>
          <div><div class="meta" style="margin-bottom:4px"><span class="src">${esc(it.source)}</span><span class="dot"></span>${fresh(it)}</div><h4>${esc(it.title)}</h4></div>
          ${newsImage(it)}
        </a>`).join('')}
    </div>`;
  } catch (e) {
    el.innerHTML = errorBox(e, false);
  }
}

const fresh = (it) => { const f = freshness(it.publishedAt); return `<span class="fresh-tag ${f.cls}" title="${esc(fmtDateTime(it.publishedAt))}">${f.label}</span>`; };

async function loadFeed(body) {
  const feed = body.querySelector('#feed');
  feed.innerHTML = loading();
  try {
    const q = new URLSearchParams({ window: state.window });
    if (state.category) q.set('category', state.category);
    const r = await get('/news?' + q);
    body.querySelector('#updated').textContent = r.updatedAt ? `Mis à jour ${timeAgo(r.updatedAt)}` : '';
    const chips = body.querySelector('#chips');
    chips.innerHTML = `<button class="chip ${!state.category ? 'on' : ''}" data-c="">Toutes</button>` + r.categories.map((c) => `<button class="chip ${state.category === c.id ? 'on' : ''}" data-c="${c.id}">${esc(c.label)}</button>`).join('');
    chips.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => { state.category = b.dataset.c || null; loadFeed(body); }));
    let notice = '';
    if (r.total < 4 && state.window < 168) {
      notice = `<div class="notice" style="margin-bottom:16px">${icon('clock', 18)}<div>Peu d’actualités dans cette catégorie sur ${state.window === 24 ? 'les dernières 24 heures' : '48 heures'}. <button class="btn btn-sm btn-ghost" id="widen" style="margin-left:6px">Élargir à ${state.window === 24 ? '48 h' : '7 jours'}</button></div></div>`;
    }
    if (!r.items.length) {
      feed.innerHTML = notice + `<div class="empty">${icon('globe', 40)}<p>Aucune actualité publiée dans cette fenêtre pour cette catégorie.</p></div>`;
    } else {
      feed.innerHTML = notice + `<div class="news-list stagger">${r.items.map(newsCard).join('')}</div>
        <p class="small muted" style="margin-top:20px">${r.total} actualité${r.total > 1 ? 's' : ''} · uniquement des articles publiés ${state.window === 24 ? 'ces dernières 24 heures' : state.window === 48 ? 'ces dernières 48 heures' : 'ces 7 derniers jours'}, avec leur date réelle de publication.</p>`;
    }
    feed.querySelector('#widen')?.addEventListener('click', () => {
      state.window = state.window === 24 ? 48 : 168;
      body.querySelectorAll('[data-w]').forEach((x) => x.classList.toggle('on', Number(x.dataset.w) === state.window));
      loadFeed(body);
    });
  } catch (e) {
    feed.innerHTML = errorBox(e);
    feed.querySelector('[data-action=retry]').onclick = () => loadFeed(body);
  }
}

export function newsCard(it) {
  return `
    <a class="card card-link ncard" href="#/news/${it.id}">
      ${newsImage(it)}
      <div class="body">
        <div class="meta"><span class="src">${esc(it.source)}</span><span class="dot"></span>${fresh(it)}</div>
        <h3>${esc(it.title)}</h3>
        ${it.summary ? `<p>${esc(it.summary)}</p>` : ''}
        <div class="meta" style="margin-top:2px"><span>${esc(catLabel(it.category))}</span><span class="dot"></span><span>${esc(it.country)}</span></div>
      </div>
    </a>`;
}

// =============== ARTICLE D'ACTUALITÉ ===============

export async function renderNews(main, id, opts = {}) {
  main.innerHTML = loading();
  let r;
  try {
    r = await get('/news/' + id);
  } catch (e) {
    main.innerHTML = `<a class="back" href="#/explore">${icon('back', 18)} Explorer</a>` + errorBox(e, false);
    return;
  }
  const it = r.item;
  const f = freshness(it.publishedAt);
  const ageH = (Date.now() - new Date(it.publishedAt)) / 3600e3;
  main.innerHTML = `
  <article class="reader fade-in" data-reading>
    <a class="back" href="${opts.innovation ? '#/' : '#/explore'}">${icon('back', 18)} ${opts.innovation ? 'Accueil' : 'Explorer'}</a>
    <div class="reader-head">
      <div class="meta">${opts.innovation ? '<span class="pill accent">01 · L’innovation du jour</span>' : ''}<span class="pill">${esc(catLabel(it.category))}</span><span class="pill">${esc(it.country)}</span></div>
      <h1>${esc(it.title)}</h1>
      <div class="meta">
        <span class="src">${esc(it.source)}</span><span class="dot"></span>
        <span>Publié le ${esc(fmtDateTime(it.publishedAt))}</span><span class="dot"></span>
        <span class="fresh-tag ${f.cls}">${f.label}</span>
      </div>
    </div>
    ${ageH > 48 ? `<div class="notice" style="margin-bottom:18px">${icon('clock', 18)}<div>Cette information date de plus de 48 heures : elle n’est plus présentée comme une dernière nouvelle.</div></div>` : ''}
    ${newsImage(it, 'wide')}
    <div class="explain-block"><h3>${icon('book', 18)} Le résumé de la rédaction</h3><p>${esc(it.summary || 'La source ne fournit pas de résumé : lis l’article original.')}</p></div>
    <div class="source-box">
      <div><div class="eyebrow">Source</div><div style="font-weight:600;margin-top:2px">${esc(it.source)} · ${esc(fmtDateTime(it.publishedAt))}</div></div>
      <a class="btn btn-primary btn-sm" href="${esc(it.link)}" target="_blank" rel="noopener noreferrer">Lire l’article original ${icon('external', 16)}</a>
    </div>
    <div class="btn-row">
      <button class="btn btn-soft" data-save>${icon(r.saved ? 'bookmarkFill' : 'bookmark', 18)} ${r.saved ? 'Sauvegardé' : 'Sauvegarder'}</button>
      <button class="btn btn-soft" data-know>${icon('plus', 18)} Ajouter à mes connaissances</button>
      ${opts.innovation ? `<button class="btn btn-accent" data-done>${icon('check', 18)} J’ai découvert cette innovation</button>` : ''}
    </div>
  </article>`;
  startReading();

  const meta = { refId: it.id, title: it.title, category: it.category, source: it.source, link: it.link };
  const readTimer = setTimeout(() => { if (location.hash.includes(it.id) || opts.innovation) markDone('news', { ...meta, minutes: 2 }); }, 20000);
  window.addEventListener('hashchange', () => clearTimeout(readTimer), { once: true });

  main.querySelector('[data-save]').onclick = async (e) => {
    const b = e.currentTarget;
    const s = await post('/favorites', { type: 'news', id: it.id, title: it.title, meta: { source: it.source, link: it.link, image: it.image, category: it.category } });
    b.innerHTML = `${icon(s.saved ? 'bookmarkFill' : 'bookmark', 18)} ${s.saved ? 'Sauvegardé' : 'Sauvegarder'}`;
    toast(s.saved ? 'Ajouté à tes articles sauvegardés' : 'Retiré des sauvegardes');
  };
  main.querySelector('[data-know]').onclick = async (e) => {
    const r2 = await post('/knowledge', { type: 'news', id: it.id, title: it.title, category: it.category, tags: [it.category, ...keywordsOf(it.title)] });
    e.currentTarget.innerHTML = `${icon('check', 18)} Dans tes connaissances`;
    e.currentTarget.disabled = true;
    toast(r2.added ? 'Ajouté à ta carte des connaissances' : 'Déjà dans tes connaissances');
  };
  const done = main.querySelector('[data-done]');
  if (done) {
    const already = store.program?.steps?.find((s) => s.id === 'innovation')?.done;
    if (already) { done.disabled = true; done.innerHTML = `${icon('check', 18)} Découverte du jour validée`; }
    done.onclick = async () => {
      await markDone('innovation', { ...meta, minutes: 3 });
      done.disabled = true;
      done.innerHTML = `${icon('check', 18)} Découverte du jour validée`;
      toast('Innovation du jour découverte', { icon: 'check' });
    };
  }
}

function keywordsOf(title) {
  const map = { 'ia': 'ia', 'intelligence artificielle': 'ia', robot: 'robots', climat: 'environnement', spatial: 'espace', santé: 'santé', chine: 'chine', économie: 'économie', énergie: 'énergie', ukraine: 'ukraine', russie: 'russie' };
  return Object.entries(map).filter(([k]) => new RegExp(`(?<!\\p{L})${k}`, 'iu').test(title)).map(([, v]) => v);
}

// =============== MORNING BRIEF ===============

export async function renderBrief(main) {
  main.innerHTML = `<div class="reader"><a class="back" href="#/">${icon('back', 18)} Accueil</a>${loading('Sélection des actualités…')}</div>`;
  let b;
  try {
    b = await get('/brief');
  } catch (e) {
    main.innerHTML = `<div class="reader"><a class="back" href="#/">${icon('back', 18)} Accueil</a>${errorBox(e)}</div>`;
    main.querySelector('[data-action=retry]').onclick = () => renderBrief(main);
    return;
  }
  const story = (x, n) => x && x.item ? `
    <a class="card card-link list-row" href="#/news/${x.item.id}" style="align-items:flex-start;padding:18px">
      ${n ? `<span class="serif" style="font-size:30px;color:var(--accent);line-height:1;width:28px">${n}</span>` : ''}
      <div style="flex:1">
        <div class="meta" style="margin-bottom:6px"><span class="src">${esc(x.item.source)}</span><span class="dot"></span>${fresh(x.item)}<span class="dot"></span><span>${esc(x.item.country)}</span></div>
        <h3 class="h3" style="font-size:20px">${esc(x.titre)}</h3>
        <p class="muted" style="margin:6px 0 0;font-size:15px">${esc(x.phrase)}</p>
      </div>
      ${newsImage(x.item)}
    </a>` : '';
  const block = (title, ic, x) => x && x.item ? `<section class="section" style="margin-top:34px"><div class="eyebrow" style="display:flex;gap:8px;align-items:center">${icon(ic, 16)} ${title}</div><div style="margin-top:12px">${story(x)}</div></section>` : '';
  const done = store.program?.steps?.find((s) => s.id === 'brief')?.done;
  main.innerHTML = `
  <article class="reader fade-in" data-reading>
    <a class="back" href="#/">${icon('back', 18)} Accueil</a>
    <div class="eyebrow accent">Morning Brief</div>
    <h1 class="display" style="margin:10px 0 8px">L’essentiel du jour</h1>
    <div class="meta"><span style="text-transform:capitalize">${esc(b.dateLabel)}</span><span class="dot"></span><span>Lecture : 4 min</span><span class="dot"></span><span>Sélection automatique · actualisé ${esc(timeAgo(b.generatedAt))}</span></div>
    ${b.intro ? `<p class="lead" style="margin-top:22px">${esc(b.intro)}</p>` : ''}
    <section class="section" style="margin-top:34px">
      <div class="eyebrow" style="display:flex;gap:8px;align-items:center">${icon('globe', 16)} 3 actualités internationales</div>
      <div class="grid" style="margin-top:12px;gap:12px">${(b.international || []).map((x, i) => story(x, i + 1)).join('') || '<p class="muted">Pas encore assez d’actualités internationales récentes.</p>'}</div>
    </section>
    ${block('L’innovation à découvrir', 'spark', b.innovation)}
    ${block('La tendance à suivre', 'trend', b.tendance)}
    ${block('L’info surprenante', 'star', b.surprenant)}
    ${b.aVenir?.length ? `<section class="section" style="margin-top:34px"><div class="eyebrow" style="display:flex;gap:8px;align-items:center">${icon('calendar', 16)} À venir</div><div class="grid" style="margin-top:12px;gap:10px">${b.aVenir.map((x) => `<a class="card card-pad card-link" href="#/news/${x.id}" style="padding:16px 18px"><strong>${esc(x.texte)}</strong><div class="meta" style="margin-top:4px">Selon ${esc(x.item?.source || '')}</div></a>`).join('')}</div></section>` : ''}
    <div class="btn-row" style="margin-top:36px"><button class="btn btn-accent" data-done ${done ? 'disabled' : ''}>${icon('check', 18)} ${done ? 'Brief lu' : 'J’ai lu le brief'}</button><a class="btn btn-ghost" href="#/explore">Tout le fil d’actualité</a></div>
  </article>`;
  startReading();
  main.querySelector('[data-done]').onclick = async (e) => {
    await markDone('brief', { refId: b.date, title: 'Morning Brief', category: 'geopolitique', minutes: 3 });
    e.currentTarget.disabled = true;
    e.currentTarget.innerHTML = `${icon('check', 18)} Brief lu`;
  };
}

// =============== CULTURE GÉNÉRALE ===============

let libFilter = 'all';

async function renderCulture(body) {
  body.innerHTML = loading();
  const r = await get('/lessons');
  const t = r.today;
  const draw = () => {
    const list = r.lessons.filter((l) => libFilter === 'all' || (libFilter === 'unread' && !l.read) || (libFilter === 'fav' && l.favorite) || (libFilter === 'known' && l.known));
    body.innerHTML = `
    <section class="section" style="margin-top:30px">
      <a class="card card-link" href="#/lesson/${t.id}" style="display:grid;grid-template-columns:1fr;overflow:hidden">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">
          <div class="media" style="aspect-ratio:auto;min-height:260px">${cover(t.id, t.category)}</div>
          <div class="card-pad" style="padding:30px;display:flex;flex-direction:column;gap:12px;justify-content:center">
            <span class="num">LE SUJET DU JOUR</span>
            <span class="eyebrow">${esc(t.kicker || catLabel(t.category))}</span>
            <h2 class="h1">${esc(t.title)}</h2>
            <p class="muted" style="margin:0">${esc(t.intro)}</p>
            <span class="btn btn-primary" style="align-self:flex-start;margin-top:8px">Lire · ${t.minutes} min ${icon('arrow', 18)}</span>
          </div>
        </div>
      </a>
    </section>
    <section class="section">
      <div class="section-head"><div><div class="eyebrow">Bibliothèque</div><h2>Tous les sujets</h2></div></div>
      <div class="chips" style="margin-bottom:18px">
        ${[['all', 'Tous'], ['unread', 'À découvrir'], ['known', 'Dans mes connaissances'], ['fav', 'Favoris']].map(([k, l]) => `<button class="chip ${libFilter === k ? 'on' : ''}" data-f="${k}">${l}</button>`).join('')}
      </div>
      <div class="grid grid-3 stagger">
        ${list.map((l) => `
          <a class="card card-link dcard" href="#/lesson/${l.id}">
            <div class="media">${cover(l.id, l.category)}</div>
            <div class="body">
              <div class="meta"><span class="eyebrow">${esc(l.kicker || catLabel(l.category))}</span>${l.read ? `<span class="pill">${icon('check', 12)} Lu</span>` : ''}${l.favorite ? icon('bookmarkFill', 14) : ''}</div>
              <h3 style="font-size:19px">${esc(l.title)}</h3>
              <div class="foot"><span>${l.minutes} min</span>${icon('arrow', 16)}</div>
            </div>
          </a>`).join('') || '<p class="muted">Aucun sujet dans ce filtre.</p>'}
      </div>
    </section>`;
    body.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { libFilter = b.dataset.f; draw(); }));
  };
  draw();
}

// =============== LEÇON ===============

export async function renderLesson(main, id) {
  main.innerHTML = loading();
  const r = await get('/lessons/' + id);
  const l = r.lesson;
  const answered = {};
  main.innerHTML = `
  <article class="reader fade-in" data-reading>
    <a class="back" href="#/explore/culture">${icon('back', 18)} Culture générale</a>
    <div class="reader-head">
      <div class="meta">${r.isToday ? '<span class="pill accent">02 · Le sujet du jour</span>' : ''}<span class="pill">${esc(l.kicker || catLabel(l.category))}</span></div>
      <h1>${esc(l.title)}</h1>
      <div class="meta">${icon('clock', 14)} ${l.minutes || 4} min de lecture<span class="dot"></span>${(l.tags || []).map((t) => `#${esc(t)}`).join(' ')}</div>
    </div>
    <div class="media wide">${cover(l.id, l.category)}</div>
    <div class="prose dropcap"><p class="lead" style="font-size:22px">${esc(l.intro)}</p></div>
    <div class="prose">
      ${l.sections.map((s) => `<h2>${esc(s.heading)}</h2>${paragraphs(s.body)}`).join('')}
    </div>
    ${l.figures?.length ? `<div class="figures">${l.figures.map((f) => `<div class="figure"><b>${esc(f.value)}</b><span>${esc(f.label)}</span></div>`).join('')}</div>` : ''}
    ${l.examples?.length ? `<h2 class="h3" style="margin:34px 0 14px">Exemples concrets</h2><ul class="examples">${l.examples.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}
    <div class="prose" style="margin-top:34px"><h2>En conclusion</h2><p>${esc(l.conclusion)}</p></div>
    <div class="card card-pad" style="margin-top:10px"><div class="eyebrow" style="margin-bottom:12px">Les éléments essentiels</div><ol class="takeaways">${l.takeaways.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></div>
    <div class="callout"><div class="eyebrow">L’information à retenir</div><p>${esc(l.essential)}</p></div>

    <section class="section" style="margin-top:40px">
      <div class="eyebrow accent">Vérifie ta compréhension</div>
      <h2 class="h2" style="margin:6px 0 4px">3 questions</h2>
      <div id="lq"></div>
    </section>

    <div class="card card-pad" style="margin-top:34px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between">
      <div><strong>Tu as compris l’essentiel ?</strong><div class="small muted">Ajoute ce sujet à ta carte des connaissances.</div></div>
      <div class="btn-row">
        <button class="btn btn-accent" data-know ${r.known ? 'disabled' : ''}>${icon(r.known ? 'check' : 'plus', 18)} ${r.known ? 'Dans mes connaissances' : 'Ajouter à mes connaissances'}</button>
        <button class="icon-btn ${r.favorite ? 'on' : ''}" data-fav aria-label="Favori">${icon('bookmark', 18)}</button>
      </div>
    </div>
  </article>`;
  startReading();

  const lq = main.querySelector('#lq');
  lq.innerHTML = l.questions.map((q, qi) => `
    <div class="card card-pad" style="margin-top:14px" data-q="${qi}">
      <div style="font-weight:600;font-size:17px">${qi + 1}. ${esc(q.q)}</div>
      <div class="qcm">${q.options.map((o, oi) => `<button class="opt" data-o="${oi}"><span class="key">${'ABCD'[oi]}</span>${esc(o)}</button>`).join('')}</div>
      <div class="fb"></div>
    </div>`).join('');
  const activity = { refId: l.id, title: l.title, category: l.category, minutes: 4 };
  const lessonType = r.isToday ? 'lesson' : 'lesson-extra';
  lq.querySelectorAll('[data-q]').forEach((card) => {
    const qi = Number(card.dataset.q);
    const q = l.questions[qi];
    card.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      const oi = Number(b.dataset.o);
      card.querySelectorAll('.opt').forEach((x) => { x.disabled = true; if (Number(x.dataset.o) === q.answer) x.classList.add('correct'); });
      const ok = oi === q.answer;
      if (!ok) b.classList.add('wrong');
      card.querySelector('.fb').innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}"><strong>${ok ? 'Exact !' : 'Pas tout à fait.'}</strong>${esc(q.explanation || '')}</div>`;
      answered[qi] = ok;
      if (Object.keys(answered).length === l.questions.length) {
        const score = Object.values(answered).filter(Boolean).length;
        markDone(lessonType, activity);
        toast(`${score}/${l.questions.length} — ${score === l.questions.length ? 'parfait !' : 'leçon terminée'}`, { icon: 'check' });
      }
    }));
  });

  main.querySelector('[data-know]').onclick = async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    const k = await post('/knowledge', { type: 'lesson', id: l.id, title: l.title, tags: l.tags, category: l.category });
    await markDone(lessonType, activity);
    b.innerHTML = `${icon('check', 18)} Dans mes connaissances`;
    toast(k.map.suggestions.length ? 'Ajouté ! Une nouvelle connexion est disponible.' : 'Ajouté à tes connaissances', { icon: 'check' });
  };
  main.querySelector('[data-fav]').onclick = async (e) => {
    const b = e.currentTarget;
    const s = await post('/favorites', { type: 'lesson', id: l.id, title: l.title, meta: { category: l.category } });
    b.classList.toggle('on', s.saved);
    toast(s.saved ? 'Ajouté à tes sujets favoris' : 'Retiré des favoris');
  };
}

// =============== CONNEXIONS ===============

async function renderConnections(body) {
  body.innerHTML = loading();
  const m = await get('/knowledge/map');
  if (!m.nodes.length) {
    body.innerHTML = `<div class="empty" style="margin-top:30px">${icon('link', 44)}<h3 class="h3" style="color:var(--ink);margin:10px 0">Ta carte des connaissances est vide</h3><p>Lis un sujet de culture générale ou une actualité, puis touche « Ajouter à mes connaissances ». DAILY reliera progressivement tes découvertes entre elles.</p><a class="btn btn-primary" href="#/lesson/today">Commencer par le sujet du jour</a></div>`;
    return;
  }
  body.innerHTML = `
    <section class="section" style="margin-top:30px">
      <div class="section-head"><div><div class="eyebrow">Ta carte personnelle</div><h2>${m.nodes.length} notion${m.nodes.length > 1 ? 's' : ''}, ${m.links.length} lien${m.links.length > 1 ? 's' : ''}</h2></div></div>
      <div class="kmap">${mapSvg(m)}</div>
      <p class="small muted" style="margin-top:10px">Les points orange sont tes découvertes ; les étiquettes au centre sont les notions qu’elles partagent.</p>
    </section>
    ${m.suggestions.length ? `<section class="section"><div class="section-head"><div><div class="eyebrow">Ce qui relie tes découvertes</div><h2>Connexions</h2></div></div><div class="grid grid-2">${m.suggestions.map((s) => `
      <div class="card conn-card"><div class="pair">${esc(s.aTitle)} <span class="x">×</span> ${esc(s.bTitle)}</div><h3 class="h3">${esc(s.title)}</h3><div class="muted" style="margin-top:10px">${paragraphs(s.text)}</div></div>`).join('')}</div></section>` : ''}
    ${m.pairs.length ? `<section class="section"><div class="section-head"><div><div class="eyebrow">Notions partagées</div><h2>Liens à explorer</h2></div></div><div class="grid grid-2">${m.pairs.map((p, i) => `
      <div class="card conn-card"><div class="pair">${esc(p.aTitle)} <span class="x">×</span> ${esc(p.bTitle)}</div><div class="meta">Notions communes : ${p.shared.map((s) => `<span class="pill">${esc(s)}</span>`).join(' ')}</div></div>`).join('')}</div></section>` : ''}
    ${m.nextUp.length ? `<section class="section"><div class="section-head"><div><div class="eyebrow">Pour enrichir ta carte</div><h2>Prochains sujets conseillés</h2></div></div><div class="grid grid-3">${m.nextUp.map((n) => `<a class="card card-link card-pad" href="#/lesson/${n.lessonId}"><div class="eyebrow accent">${esc(n.link)}</div><h3 class="h3" style="margin:8px 0">${esc(n.title)}</h3><p class="small muted" style="margin:0">Se relie à « ${esc(n.because)} »</p></a>`).join('')}</div></section>` : ''}`;
}

function mapSvg(m) {
  const W = 900, H = 520, cx = W / 2, cy = H / 2;
  const tags = m.tags.slice(0, 10);
  const tagPos = {};
  tags.forEach((t, i) => {
    const a = (i / tags.length) * Math.PI * 2 - Math.PI / 2;
    const rad = tags.length > 1 ? 120 : 0;
    tagPos[t.tag] = [cx + Math.cos(a) * rad * 1.5, cy + Math.sin(a) * rad];
  });
  const nodes = m.nodes.map((n, i) => {
    const a = (i / m.nodes.length) * Math.PI * 2 - Math.PI / 2 + 0.2;
    return { ...n, x: cx + Math.cos(a) * 380, y: cy + Math.sin(a) * 210 };
  });
  let edges = '';
  nodes.forEach((n) => n.tags.forEach((t) => { if (tagPos[t]) edges += `<line x1="${n.x}" y1="${n.y}" x2="${tagPos[t][0]}" y2="${tagPos[t][1]}" stroke="var(--line)" stroke-width="1.4"/>`; }));
  const tagEls = tags.map((t) => `<g><rect x="${tagPos[t.tag][0] - (t.tag.length * 3.6 + 12)}" y="${tagPos[t.tag][1] - 13}" width="${t.tag.length * 7.2 + 24}" height="26" rx="13" fill="var(--ink)"/><text x="${tagPos[t.tag][0]}" y="${tagPos[t.tag][1] + 4}" text-anchor="middle" style="fill:var(--bg);font-weight:600">${esc(t.tag)}</text></g>`).join('');
  const nodeEls = nodes.map((n) => {
    const href = n.type === 'lesson' ? `#/lesson/${n.id}` : n.type === 'news' ? `#/news/${n.id}` : '#';
    const label = n.title.length > 34 ? n.title.slice(0, 32) + '…' : n.title;
    const anchor = n.x < cx - 40 ? 'end' : n.x > cx + 40 ? 'start' : 'middle';
    const dx = anchor === 'end' ? -16 : anchor === 'start' ? 16 : 0;
    const dy = anchor === 'middle' ? (n.y < cy ? -16 : 24) : 4;
    return `<a href="${href}" class="node"><circle cx="${n.x}" cy="${n.y}" r="10" fill="${n.type === 'lesson' ? 'var(--accent)' : 'var(--surface)'}" stroke="var(--accent)" stroke-width="2.5"/><text x="${n.x + dx}" y="${n.y + dy}" text-anchor="${anchor}">${esc(label)}</text></a>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Carte des connaissances">${edges}${tagEls}${nodeEls}</svg>`;
}
