import { get, post, del } from '../api.js';
import { esc, icon, cover, fmtDay, loading, toast, speak } from '../ui.js';
import { store, markDone, applyProgress, startReading } from '../app.js';

// =============== HUB ===============

export async function renderEnglish(main) {
  main.innerHTML = loading();
  const t = await get('/english/today');
  main.innerHTML = `
  <div class="fade-in">
    <div class="eyebrow accent">English · B2 → C1</div>
    <h1 class="display" style="margin:10px 0 6px">Improve your <em class="serif" style="color:var(--accent-ink);font-weight:500">English.</em></h1>
    <p class="lead" style="max-width:640px">Chaque jour : 10 mots, un article et un mini-défi, choisis pour passer du niveau B2 au niveau C1.</p>
    <div class="btn-row" style="margin:18px 0 8px"><a class="btn btn-ghost btn-sm" href="#/english/vocab">${icon('book', 16)} Mon vocabulaire · ${t.vocabCount}</a><a class="btn btn-primary btn-sm" href="#/english/flashcards">${icon('cards', 16)} Réviser${t.vocabDue ? ` · ${t.vocabDue}` : ''}</a></div>

    <div class="grid grid-2" style="margin-top:10px">
      <a class="word-hero card-link" href="#/english/word">
        <div class="eyebrow">Les 10 mots du jour ${t.done.word ? '· ✓ fait' : ''}</div>
        <div class="w">${esc(t.words[0].word)}</div>
        <div class="ipa">${t.words.slice(1, 5).map((w) => esc(w.word)).join(' · ')}…</div>
        <div style="margin-top:20px;display:flex;align-items:center;gap:8px;font-weight:600">Apprendre les 10 mots ${icon('arrow', 18)}</div>
      </a>
      <a class="card card-link dcard" href="#/english/read/${t.article.id}">
        <div class="media">${cover(t.article.id, t.article.topic.toLowerCase())}</div>
        <div class="body">
          <span class="num">READ IN ENGLISH · ${esc(t.article.level)} ${t.done.english ? '· ✓ LU' : ''}</span>
          <h3>${esc(t.article.title)}</h3>
          <p class="muted small" style="margin:0">${esc(t.article.excerpt.slice(0, 140))}…</p>
          <div class="foot"><span>${icon('clock', 14)} ${t.article.minutes} min · glossaire et traduction</span>${icon('arrow', 16)}</div>
        </div>
      </a>
    </div>

    <section class="section">
      <a class="brief-banner card-link" href="#/english/challenge">
        <div class="brief-sun">${icon('quiz', 28)}</div>
        <div><div class="eyebrow accent">Mini English Challenge · 2 min</div><h3 class="h3" style="margin-top:4px">${t.challengeDone ? `Défi du jour réussi : ${t.challengeDone.correct}/${t.challengeDone.total}` : '3 exercices de niveau avancé'}</h3><p class="muted small" style="margin:4px 0 0">${t.challenges.map((c) => ({ complete: 'Compléter', translate: 'Traduire', choose: 'Choisir le bon mot', correct: 'Corriger une erreur', definition: 'Expression idiomatique', order: 'Remettre dans l’ordre' })[c.type]).join(' · ')}</p></div>
        <span class="btn ${t.challengeDone ? 'btn-ghost' : 'btn-primary'}">${t.challengeDone ? 'Refaire' : 'Relever le défi'}</span>
      </a>
    </section>

    <section class="section">
      <div class="section-head"><div><div class="eyebrow">Bibliothèque</div><h2>Tous les articles</h2></div></div>
      <div class="grid grid-3">${t.articles.map((a) => `
        <a class="card card-link card-pad" href="#/english/read/${a.id}">
          <div class="meta"><span class="pill ${a.level === 'C1' ? 'accent' : ''}">${a.level}</span><span>${esc(a.topic)}</span>${a.read ? `<span class="pill">${icon('check', 12)} Lu</span>` : ''}</div>
          <h3 class="h3" style="margin:10px 0 6px;font-size:19px">${esc(a.title)}</h3>
          <span class="small muted">${a.minutes} min</span>
        </a>`).join('')}</div>
    </section>
  </div>`;
}

// =============== LES 10 MOTS DU JOUR ===============

function shuffled(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export async function renderWord(main) {
  main.innerHTML = loading();
  const t = await get('/english/today');
  const words = t.words;
  main.innerHTML = `
  <div class="reader fade-in">
    <a class="back" href="#/english">${icon('back', 18)} English</a>
    <div class="eyebrow accent">Les 10 mots du jour · B2 → C1</div>
    <h1 class="h1" style="margin:10px 0 6px">Lis, écoute, puis vérifie</h1>
    <p class="muted" style="margin:0 0 22px">Lis chaque mot et son exemple à voix haute, puis fais le petit test en bas de la page. À la fin du test, les 10 mots sont ajoutés à tes révisions.</p>

    <ol class="wlist">${words.map((w, i) => `
      <li class="witem">
        <div class="wtop">
          <span class="wnum">${i + 1}</span>
          <div style="flex:1;min-width:0">
            <div class="wword">${esc(w.word)} <span class="wipa">/${esc(w.ipa)}/ · ${esc(w.pos)}</span></div>
            <div class="wfr">${esc(w.fr)}</div>
          </div>
          <button class="icon-btn" data-say="${esc(w.word)}" aria-label="Écouter « ${esc(w.word)} »">${icon('sound', 18)}</button>
        </div>
        <div class="wex"><button class="link-say" data-say="${esc(w.example)}" aria-label="Écouter l’exemple">${icon('sound', 14)}</button><div><div class="en">${esc(w.example)}</div><div class="fr">${esc(w.exampleFr)}</div></div></div>
      </li>`).join('')}</ol>


    <section class="section" style="margin-top:34px">
      <div class="eyebrow accent">Petit test · 10 questions</div>
      <div class="card card-pad" style="margin-top:12px" id="wquiz"></div>
    </section>
  </div>`;
  main.querySelectorAll('[data-say]').forEach((b) => (b.onclick = () => speak(b.dataset.say)));

  let saved = words.every((w) => w.saved);
  const saveAll = async () => {
    if (saved) return;
    saved = true;
    for (const w of words) {
      await post('/vocab', { word: w.word, translation: w.fr, example: w.example, exampleFr: w.exampleFr, source: 'Mots du jour' }).catch(() => {});
    }
  };

  const box = main.querySelector('#wquiz');
  const order = shuffled(words);
  let i = 0;
  let score = 0;
  const ask = () => {
    if (i >= order.length) {
      box.innerHTML = `<div style="font:600 28px var(--serif)">${score} / ${order.length}</div><p class="muted" style="margin:6px 0 16px">${score >= 8 ? 'Excellent !' : 'Relis les mots où tu t’es trompé.'} Les 10 mots sont dans tes révisions : ils reviendront demain dans les flashcards.</p><div class="btn-row"><button class="btn btn-soft" data-again>Recommencer</button><a class="btn btn-primary" href="#/">Retour à l’accueil</a></div>`;
      box.querySelector('[data-again]').onclick = () => { i = 0; score = 0; ask(); };
      saveAll();
      markDone('word', { refId: t.words[0].word, title: '10 mots anglais', category: 'anglais', minutes: 4 });
      return;
    }
    const w = order[i];
    const opts = shuffled([w.fr, ...shuffled(words.filter((x) => x !== w)).slice(0, 3).map((x) => x.fr)]);
    const answer = opts.indexOf(w.fr);
    box.innerHTML = `<div class="small muted" style="margin-bottom:6px">Question ${i + 1} sur ${order.length}</div><div style="font-weight:600;font-size:18px">Que signifie « ${esc(w.word)} » ?</div>
      <div class="qcm">${opts.map((o, k) => `<button class="opt" data-o="${k}"><span class="key">${'ABCD'[k]}</span>${esc(o)}</button>`).join('')}</div><div class="fb"></div>`;
    box.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      const ok = Number(b.dataset.o) === answer;
      if (ok) score++;
      box.querySelectorAll('.opt').forEach((x) => { x.disabled = true; if (Number(x.dataset.o) === answer) x.classList.add('correct'); });
      if (!ok) b.classList.add('wrong');
      box.querySelector('.fb').innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}"><strong>${ok ? 'Well done!' : 'Not quite.'}</strong>« ${esc(w.word)} » = ${esc(w.fr)}.<div class="extra">${esc(w.example)}</div></div><div class="btn-row" style="margin-top:12px"><button class="btn btn-primary" data-next>${i + 1 < order.length ? 'Question suivante' : 'Voir mon score'} ${icon('arrow', 16)}</button></div>`;
      box.querySelector('[data-next]').onclick = () => { i++; ask(); };
    }));
  };
  ask();
}

// =============== LECTEUR ===============

function tokenize(text, glossary) {
  const keys = Object.keys(glossary).map((k) => k.toLowerCase());
  return esc(text).replace(/[A-Za-z][A-Za-z'’-]*/g, (m) => {
    const known = keys.includes(m.toLowerCase()) || keys.includes(m.toLowerCase().replace(/[’']s$/, ''));
    return `<span class="w${known ? ' known' : ''}" data-w="${m}">${m}</span>`;
  });
}

function mountReader(root, { paragraphs, glossary = {}, source }) {
  let popover = null;
  const closePop = () => { popover?.remove(); popover = null; };
  root.querySelector('.en-text').innerHTML = paragraphs.map((p, i) => `
    <p data-p="${i}">${tokenize(p.en, glossary)}<span class="fr-line" hidden>${esc(p.fr)}</span></p>`).join('');
  root.querySelector('[data-fr-all]')?.addEventListener('click', (e) => {
    const lines = root.querySelectorAll('.fr-line');
    const show = [...lines].some((l) => l.hidden);
    lines.forEach((l) => (l.hidden = !show));
    e.currentTarget.innerHTML = `${icon('translate', 16)} ${show ? 'Masquer' : 'Afficher'} la traduction`;
  });
  root.querySelector('[data-listen]')?.addEventListener('click', () => speak(paragraphs.map((p) => p.en).join(' ')));
  root.querySelector('.en-text').addEventListener('click', async (e) => {
    const span = e.target.closest('.w');
    if (!span) return;
    e.stopPropagation();
    closePop();
    const word = span.dataset.w.replace(/[’']s$/, '');
    const pText = paragraphs[Number(span.closest('[data-p]').dataset.p)].en;
    const sentence = (pText.match(/[^.!?]+[.!?]?/g) || [pText]).find((s) => s.includes(span.dataset.w)) || pText;
    const lower = word.toLowerCase();
    const gKey = Object.keys(glossary).find((k) => k.toLowerCase() === lower) || Object.keys(glossary).find((k) => k.includes(' ') && k.toLowerCase().split(/[\s-]/).includes(lower) && pText.toLowerCase().includes(k.toLowerCase()));
    popover = document.createElement('div');
    popover.className = 'popover';
    const rect = span.getBoundingClientRect();
    popover.style.left = Math.max(10, Math.min(window.scrollX + rect.left - 20, window.scrollX + document.documentElement.clientWidth - 300)) + 'px';
    popover.style.top = window.scrollY + rect.bottom + 8 + 'px';
    popover.addEventListener('click', (ev) => ev.stopPropagation());
    document.body.appendChild(popover);
    const fill = (w, tr, extra = '') => {
      popover.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><div class="pw">${esc(w)}</div><button class="icon-btn" style="width:32px;height:32px;background:transparent;color:var(--bg);border-color:rgba(255,255,255,.25)" data-say>${icon('sound', 15)}</button></div><div class="pt">${esc(tr)}</div>${extra ? `<div class="pn">${esc(extra)}</div>` : ''}<div class="btn-row"><button class="btn btn-accent" data-add>${icon('plus', 14)} Mon vocabulaire</button><button class="btn btn-soft" data-close>Fermer</button></div>`;
      popover.querySelector('[data-say]').onclick = () => speak(w);
      popover.querySelector('[data-close]').onclick = closePop;
      popover.querySelector('[data-add]').onclick = async (ev) => {
        const r = await post('/vocab', { word: w, translation: tr, example: sentence.trim(), source: source || 'Read in English' });
        ev.currentTarget.innerHTML = `${icon('check', 14)} ${r.already ? 'Déjà enregistré' : 'Enregistré'}`;
        ev.currentTarget.disabled = true;
      };
    };
    if (gKey) return fill(gKey, glossary[gKey], 'Glossaire de l’article');
    popover.innerHTML = `<div class="pw">${esc(word)}</div><div class="loading" style="padding:10px 0;justify-content:flex-start;color:#BDB5A7"><span class="spinner"></span>Traduction…</div>`;
    try {
      const r = await post('/translate', { word, sentence });
      if (popover) fill(word, r.translation, [r.ipa ? `/${r.ipa}/` : '', r.pos, r.note].filter(Boolean).join(' · '));
    } catch (err) {
      if (!popover) return;
      popover.innerHTML = `<div class="pw">${esc(word)}</div><div class="pn" style="margin:8px 0 12px">Ce mot n’est pas dans le glossaire de l’article. Tu peux le chercher dans un dictionnaire :</div><div class="btn-row"><a class="btn btn-soft" href="https://www.wordreference.com/enfr/${encodeURIComponent(word.toLowerCase())}" target="_blank" rel="noopener noreferrer">WordReference ${icon('external', 14)}</a><button class="btn btn-soft" data-close>Fermer</button></div>`;
      popover.querySelector('[data-close]').onclick = closePop;
    }
  });
  document.addEventListener('click', closePop);
  window.addEventListener('hashchange', () => { closePop(); document.removeEventListener('click', closePop); }, { once: true });
}

function mountQuestions(root, questions, onDone) {
  const box = root.querySelector('.en-questions');
  const answers = {};
  box.innerHTML = questions.map((q, qi) => `
    <div class="card card-pad" style="margin-top:12px" data-q="${qi}">
      <div style="font-weight:600;font-size:17px">${qi + 1}. ${esc(q.q)}</div>
      <div class="qcm">${q.options.map((o, oi) => `<button class="opt" data-o="${oi}"><span class="key">${'ABCD'[oi]}</span>${esc(o)}</button>`).join('')}</div>
    </div>`).join('');
  box.querySelectorAll('[data-q]').forEach((card) => {
    const q = questions[Number(card.dataset.q)];
    card.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      card.querySelectorAll('.opt').forEach((x) => { x.disabled = true; if (Number(x.dataset.o) === q.answer) x.classList.add('correct'); });
      if (Number(b.dataset.o) !== q.answer) b.classList.add('wrong');
      answers[card.dataset.q] = Number(b.dataset.o) === q.answer;
      if (Object.keys(answers).length === questions.length) onDone(Object.values(answers).filter(Boolean).length);
    }));
  });
}

const readerShell = ({ back, eyebrow, title, meta, media = '' }) => `
  <article class="reader fade-in" data-reading>
    <a class="back" href="${back}">${icon('back', 18)} English</a>
    <div class="reader-head">
      <div class="meta">${eyebrow}</div>
      <h1 lang="en">${esc(title)}</h1>
      <div class="meta">${meta}</div>
    </div>
    ${media}
    <div class="notice" style="margin-bottom:22px">${icon('translate', 18)}<div>Les mots soulignés sont expliqués dans le glossaire : touche-les pour voir leur traduction et les enregistrer. Pour les autres, un lien vers le dictionnaire s’affiche.</div></div>
    <div class="btn-row" style="margin-bottom:18px"><button class="btn btn-soft btn-sm" data-fr-all>${icon('translate', 16)} Afficher la traduction</button><button class="btn btn-soft btn-sm" data-listen>${icon('sound', 16)} Écouter</button></div>
    <div class="prose en-text" lang="en"></div>
    <section class="section" style="margin-top:36px"><div class="eyebrow accent">Comprehension check</div><div class="en-questions"></div></section>
  </article>`;

export async function renderReader(main, id) {
  main.innerHTML = loading();
  const r = await get('/english/articles/' + id);
  const a = r.article;
  main.innerHTML = readerShell({
    back: '#/english',
    eyebrow: `${r.isToday ? '<span class="pill accent">04 · Read in English</span>' : ''}<span class="pill">${esc(a.level)}</span><span class="pill">${esc(a.topic)}</span>`,
    title: a.title,
    meta: `${icon('clock', 14)} ${a.minutes} min de lecture`,
    media: `<div class="media wide">${cover(a.id, a.topic.toLowerCase())}</div>`,
  });
  startReading();
  mountReader(main, { paragraphs: a.paragraphs, glossary: a.glossary, source: a.title });
  mountQuestions(main, a.questions, (score) => {
    toast(`Comprehension : ${score}/${a.questions.length}`, { icon: 'check' });
    // Tout article lu jusqu'au bout compte pour l'étape « Lire un article en anglais ».
    markDone('english', { refId: 'en:' + a.id, title: a.title, category: 'anglais', minutes: 4 });
  });
}

// =============== MINI CHALLENGE ===============

const TYPE_LABEL = { complete: 'Complète la phrase', translate: 'Traduis', choose: 'Choisis le bon mot', correct: 'Corrige l’erreur', definition: 'Retrouve la définition', order: 'Remets les mots dans l’ordre' };

export async function renderChallenge(main) {
  main.innerHTML = loading();
  const t = await get('/english/today');
  const list = t.challenges;
  let idx = 0;
  let correct = 0;
  const draw = () => {
    if (idx >= list.length) return finish();
    const c = list[idx];
    main.innerHTML = `
    <div class="quiz-wrap fade-in">
      <a class="back" href="#/english">${icon('back', 18)} English</a>
      <div class="eyebrow accent">Mini English Challenge · ${idx + 1}/${list.length}</div>
      <div class="quiz-progress">${list.map((_, i) => `<i class="${i < idx ? 'done' : i === idx ? 'now' : ''}"></i>`).join('')}</div>
      <div class="pill">${TYPE_LABEL[c.type]}</div>
      <h2 class="quiz-q" ${c.type === 'translate' ? '' : 'lang="en"'}>${esc(c.prompt)}</h2>
      <div id="ex"></div>
      <div class="fb"></div>
      <div class="btn-row" style="margin-top:20px" id="next" hidden><button class="btn btn-primary">${idx + 1 < list.length ? 'Suivant' : 'Voir mon résultat'} ${icon('arrow', 18)}</button></div>
    </div>`;
    const ex = main.querySelector('#ex');
    const reveal = (ok, answerText) => {
      if (ok) correct++;
      main.querySelector('.fb').innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}"><strong>${ok ? 'Great job!' : `Réponse : ${esc(answerText)}`}</strong>${esc(c.explanation)}</div>`;
      const n = main.querySelector('#next');
      n.hidden = false;
      n.querySelector('button').onclick = () => { idx++; draw(); };
    };
    if (c.type === 'order') {
      const tokens = c.words.map((w, i) => ({ w, i }));
      const placed = [];
      ex.innerHTML = `<div class="order-zone" id="zone"></div><div class="btn-row" id="bank" style="margin-top:14px"></div><div class="btn-row" style="margin-top:14px"><button class="btn btn-accent btn-sm" id="check" disabled>Valider</button><button class="btn btn-ghost btn-sm" id="reset">Recommencer</button></div>`;
      const redraw = () => {
        ex.querySelector('#zone').innerHTML = placed.map((p) => `<span class="token placed">${esc(p.w)}</span>`).join('') || '<span class="small muted">Touche les mots dans le bon ordre</span>';
        ex.querySelector('#bank').innerHTML = tokens.filter((x) => !placed.includes(x)).map((x) => `<button class="token" data-i="${x.i}">${esc(x.w)}</button>`).join('');
        ex.querySelectorAll('#bank [data-i]').forEach((b) => (b.onclick = () => { placed.push(tokens[Number(b.dataset.i)]); redraw(); }));
        ex.querySelector('#check').disabled = placed.length !== tokens.length;
      };
      redraw();
      ex.querySelector('#reset').onclick = () => { placed.length = 0; redraw(); };
      ex.querySelector('#check').onclick = () => {
        const ok = placed.map((p) => p.w).join(' ').toLowerCase() === c.solution.toLowerCase();
        ex.querySelectorAll('button').forEach((b) => (b.disabled = true));
        reveal(ok, c.solution);
      };
    } else {
      ex.innerHTML = `<div class="qcm">${c.options.map((o, i) => `<button class="opt" data-o="${i}" lang="en"><span class="key">${'ABCD'[i]}</span>${esc(o)}</button>`).join('')}</div>`;
      ex.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
        ex.querySelectorAll('.opt').forEach((x) => { x.disabled = true; if (Number(x.dataset.o) === c.answer) x.classList.add('correct'); });
        const ok = Number(b.dataset.o) === c.answer;
        if (!ok) b.classList.add('wrong');
        reveal(ok, c.options[c.answer]);
      }));
    }
  };
  const finish = async () => {
    const r = await post('/english/challenge', { correct, total: list.length }).catch((e) => { toast(e.message); return null; });
    applyProgress(r);
    main.innerHTML = `<div class="quiz-wrap fade-in" style="text-align:center;padding-top:30px">
      <div class="eyebrow accent">Mini English Challenge</div>
      <div class="score-big" style="margin:20px 0">${correct}<small>/${list.length}</small></div>
      <h2 class="h2">${correct === list.length ? 'Flawless. Bravo !' : correct >= 2 ? 'Nice work!' : 'Chaque erreur est une leçon.'}</h2>
      <p class="muted" style="margin:10px 0 26px">Un nouveau défi t’attend demain, avec d’autres formats.</p>
      <div class="btn-row" style="justify-content:center"><a class="btn btn-primary" href="#/">Retour au programme</a><a class="btn btn-ghost" href="#/english/vocab">Mon vocabulaire</a></div>
    </div>`;
  };
  draw();
}

// =============== VOCABULAIRE ===============

export async function renderVocab(main) {
  main.innerHTML = loading();
  const r = await get('/vocab');
  const due = r.words.filter((w) => w.isDue).length;
  main.innerHTML = `
  <div class="fade-in">
    <a class="back" href="#/english">${icon('back', 18)} English</a>
    <div class="section-head" style="margin-bottom:6px"><div><div class="eyebrow accent">Mon vocabulaire personnel</div><h1 class="h1" style="margin-top:8px">${r.words.length} mot${r.words.length > 1 ? 's' : ''}</h1></div>
      <a class="btn btn-accent" href="#/english/flashcards">${icon('cards', 18)} ${due ? `Réviser ${due} mot${due > 1 ? 's' : ''}` : 'Flashcards'}</a></div>
    <p class="muted">Répétition espacée : chaque mot revient après 1, 2, 4, 7, 15 puis 30 jours si tu t’en souviens — et dès le lendemain sinon.</p>
    <form class="card card-pad" id="add" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;align-items:end;margin:20px 0">
      <div class="field"><label>Mot ou expression</label><input name="word" required placeholder="e.g. to figure out" lang="en"></div>
      <div class="field"><label>Traduction</label><input name="translation" required placeholder="comprendre"></div>
      <div class="field"><label>Exemple (facultatif)</label><input name="example" lang="en"></div>
      <button class="btn btn-primary">${icon('plus', 16)} Ajouter</button>
    </form>
    <div class="vocab-table">${r.words.map((w) => `
      <div class="card vrow">
        <div><div class="vw" lang="en">${esc(w.word)}</div><div class="small muted">Appris le ${esc(fmtDay(w.addedAt))}${w.source ? ' · ' + esc(w.source) : ''}</div></div>
        <div><div class="vt">${esc(w.translation)}</div>${w.example ? `<div class="vex" lang="en">${esc(w.example)}</div>` : ''}</div>
        <div><div class="small" style="margin-bottom:6px;font-weight:600">${esc(w.mastery.level)}</div><div class="meter"><i style="width:${w.mastery.pct}%"></i></div></div>
        <div class="small muted">${w.isDue ? '<span class="pill accent">À réviser</span>' : `Révision le ${esc(fmtDay(w.due))}`}</div>
        <div class="btn-row" style="gap:6px"><button class="icon-btn" data-say="${esc(w.word)}" aria-label="Écouter">${icon('sound', 16)}</button><button class="icon-btn" data-del="${esc(w.word)}" aria-label="Supprimer">${icon('trash', 16)}</button></div>
      </div>`).join('') || `<div class="empty">${icon('book', 40)}<p>Ton vocabulaire est vide. Enregistre le mot du jour ou touche un mot dans un article.</p></div>`}</div>
  </div>`;
  main.querySelectorAll('[data-say]').forEach((b) => (b.onclick = () => speak(b.dataset.say)));
  main.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => {
    if (!confirm(`Retirer « ${b.dataset.del} » de ton vocabulaire ?`)) return;
    await del('/vocab/' + encodeURIComponent(b.dataset.del));
    renderVocab(main);
  }));
  main.querySelector('#add').onsubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await post('/vocab', { ...data, source: 'Ajout manuel' });
      toast(res.already ? 'Ce mot est déjà dans ton vocabulaire' : 'Mot ajouté', { icon: 'check' });
      renderVocab(main);
    } catch (err) { toast(err.message); }
  };
}

export async function renderFlashcards(main) {
  main.innerHTML = loading();
  const r = await get('/vocab');
  let deck = r.words.filter((w) => w.isDue);
  const practice = !deck.length;
  if (practice) deck = [...r.words].sort((a, b) => (a.box || 0) - (b.box || 0)).slice(0, 10);
  let i = 0;
  let known = 0;
  if (!deck.length) {
    main.innerHTML = `<div class="reader"><a class="back" href="#/english/vocab">${icon('back', 18)} Vocabulaire</a><div class="empty">${icon('cards', 44)}<p>Aucun mot à réviser. Ajoute des mots à ton vocabulaire pour commencer.</p></div></div>`;
    return;
  }
  const draw = () => {
    if (i >= deck.length) {
      main.innerHTML = `<div class="quiz-wrap fade-in" style="text-align:center;padding-top:30px"><div class="eyebrow accent">Révision terminée</div><div class="score-big" style="margin:20px 0">${known}<small>/${deck.length}</small></div><h2 class="h2">${known === deck.length ? 'Mémoire d’éléphant !' : 'Les mots oubliés reviendront demain.'}</h2><p class="muted" style="margin:10px 0 24px">La répétition espacée planifie automatiquement ta prochaine révision.</p><div class="btn-row" style="justify-content:center"><a class="btn btn-primary" href="#/english/vocab">Mon vocabulaire</a><a class="btn btn-ghost" href="#/">Accueil</a></div></div>`;
      return;
    }
    const w = deck[i];
    main.innerHTML = `
    <div class="fade-in">
      <a class="back" href="#/english/vocab">${icon('back', 18)} Vocabulaire</a>
      <div style="text-align:center;margin-bottom:20px"><div class="eyebrow accent">${practice ? 'Entraînement libre' : 'Révision du jour'} · ${i + 1}/${deck.length}</div></div>
      <div class="flash-wrap">
        <div class="flash" id="card">
          <div class="face"><div class="eyebrow" style="margin-bottom:14px">Que signifie…</div><div class="fw" lang="en">${esc(w.word)}</div>${w.example ? `<p class="muted" lang="en" style="margin-top:16px;font-style:italic">${esc(w.example.replace(new RegExp(w.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), '___'))}</p>` : ''}<div class="small muted" style="margin-top:22px">Touche pour retourner</div></div>
          <div class="face back-face"><div class="eyebrow" style="color:#BDB5A7;margin-bottom:14px">${esc(w.word)}</div><div class="ft">${esc(w.translation)}</div>${w.exampleFr ? `<p style="color:#BDB5A7;margin-top:16px">${esc(w.exampleFr)}</p>` : ''}</div>
        </div>
        <div class="btn-row" style="justify-content:center;margin-top:24px" id="grade" hidden>
          <button class="btn btn-ghost" data-g="0">${icon('x', 18)} À revoir</button>
          <button class="btn btn-accent" data-g="1">${icon('check', 18)} Je savais</button>
        </div>
        <div style="text-align:center;margin-top:14px"><button class="btn btn-soft btn-sm" data-say>${icon('sound', 16)} Écouter</button></div>
      </div>
    </div>`;
    const card = main.querySelector('#card');
    card.onclick = () => { card.classList.toggle('flipped'); main.querySelector('#grade').hidden = false; };
    main.querySelector('[data-say]').onclick = () => speak(w.word);
    main.querySelectorAll('[data-g]').forEach((b) => (b.onclick = async () => {
      const ok = b.dataset.g === '1';
      if (ok) known++;
      if (!practice) await post(`/vocab/${encodeURIComponent(w.word)}/review`, { correct: ok }).catch(() => {});
      i++;
      draw();
    }));
  };
  draw();
}
