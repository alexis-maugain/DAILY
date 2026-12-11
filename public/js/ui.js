// Outils d'interface partagés : échappement, icônes, dates, illustrations, toasts, célébration.

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const P = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  english: '<path d="M4 19 8.5 6h1L14 19M5.6 15h6.8"/><path d="M15 11.5c.6-1 1.6-1.5 2.8-1.5 1.8 0 2.7 1 2.7 2.8V19m0-3.6c-.9-.4-1.9-.5-2.8-.4-1.6.2-2.7 1-2.7 2.1 0 1.1.9 1.9 2.2 1.9 1.4 0 2.7-.9 3.3-2.4"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5.5 1-8.5z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  bookmarkFill: '<path d="M6 3h12v18l-6-4-6 4z" fill="currentColor"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v16H5.5A1.5 1.5 0 0 0 4 20.5zM4 20.5A1.5 1.5 0 0 0 5.5 22H20"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h0a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3 2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  logout: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
  translate: '<path d="M4 5h8M8 3v2M6 5c.5 3 2.5 5.5 5 7M10 5c-.5 3-2.5 6-6 8"/><path d="m13 21 4-9 4 9M14.5 18h5"/>',
  cards: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
};

export function icon(name, size = 20, cls = '') {
  return `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
}

// ---------- dates ----------

export function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'à l’instant';
  const m = Math.floor(diff / 60);
  if (m < 60) return `il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.floor(h / 24);
  return d === 1 ? 'hier' : `il y a ${d} jours`;
}

export function freshness(iso) {
  const h = (Date.now() - new Date(iso).getTime()) / 3600e3;
  if (h < 6) return { label: timeAgo(iso), cls: 'hot' };
  if (h < 24) return { label: timeAgo(iso), cls: 'fresh' };
  if (h < 48) return { label: timeAgo(iso), cls: 'recent' };
  return { label: timeAgo(iso), cls: 'older' };
}

export function fmtDateTime(iso) {
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

export function fmtDay(key) {
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(key + 'T12:00:00Z'));
}

// ---------- catégories ----------

export const CAT_LABELS = {
  ia: 'Intelligence artificielle', tech: 'Nouvelles technologies', science: 'Science et recherche', startups: 'Startups', economie: 'Économie', design: 'Design et créativité', environnement: 'Environnement', espace: 'Espace', sante: 'Santé', geopolitique: 'Géopolitique', futur: 'Futur et tendances',
  psychologie: 'Psychologie', technologie: 'Technologie', sciences: 'Sciences', histoire: 'Histoire', architecture: 'Architecture', philosophie: 'Philosophie', business: 'Business', art: 'Art', langues: 'Langues', anglais: 'Anglais', quiz: 'Quiz',
};
export const catLabel = (c) => CAT_LABELS[c] || (c ? c[0].toUpperCase() + c.slice(1) : '');

// ---------- illustrations éditoriales génératives ----------
// Compositions géométriques sobres (encre, sable, orange) propres à chaque thème.

function hash(str) {
  let h = 2166136261;
  for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {
  let s = seed || 1;
  return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296;
}

const PALETTES = [
  ['#151412', '#F1EADF', '#FF5A1F'],
  ['#F1EADF', '#151412', '#FF5A1F'],
  ['#FF5A1F', '#151412', '#F6F2EA'],
  ['#E9E1D3', '#FF5A1F', '#151412'],
  ['#2A2824', '#E9E1D3', '#FF7A45'],
];

export function cover(seed, theme = '', opts = {}) {
  const r = rng(hash(seed + theme));
  const [bg, fg, ac] = PALETTES[opts.palette ?? Math.floor(r() * PALETTES.length)];
  const W = 400, H = 260;
  let shapes = '';
  const t = theme;
  if (['espace', 'space'].includes(t)) {
    shapes += `<circle cx="${250 + r() * 60}" cy="${110 + r() * 40}" r="${70 + r() * 20}" fill="${ac}"/>`;
    shapes += `<ellipse cx="270" cy="130" rx="150" ry="26" fill="none" stroke="${fg}" stroke-width="3" transform="rotate(-14 270 130)"/>`;
    for (let i = 0; i < 26; i++) shapes += `<circle cx="${r() * W}" cy="${r() * H}" r="${r() * 2 + 0.6}" fill="${fg}" opacity="${0.4 + r() * 0.6}"/>`;
  } else if (['ia', 'tech', 'technologie', 'technology'].includes(t)) {
    for (let x = 0; x < 9; x++) for (let y = 0; y < 6; y++) {
      const on = r() > 0.62;
      shapes += `<rect x="${30 + x * 40}" y="${20 + y * 40}" width="22" height="22" rx="${on ? 11 : 3}" fill="${on ? ac : 'none'}" stroke="${fg}" stroke-width="1.5" opacity="${on ? 1 : 0.5}"/>`;
    }
  } else if (['environnement', 'environment', 'architecture', 'urbanisme'].includes(t)) {
    for (let i = 0; i < 7; i++) {
      const y = 70 + i * 26;
      shapes += `<path d="M0 ${y} C 100 ${y - 30 - r() * 20}, 200 ${y + 30}, 400 ${y - 10}" fill="none" stroke="${i % 3 === 0 ? ac : fg}" stroke-width="${i % 3 === 0 ? 6 : 2}"/>`;
    }
  } else if (['psychologie', 'philosophie', 'sciences', 'science', 'sante', 'health'].includes(t)) {
    const cx = 200 + (r() - 0.5) * 80;
    for (let i = 6; i > 0; i--) shapes += `<circle cx="${cx}" cy="130" r="${i * 22}" fill="${i === 2 ? ac : 'none'}" stroke="${fg}" stroke-width="1.6"/>`;
  } else if (['economie', 'business', 'startups', 'finance'].includes(t)) {
    let x = 30;
    for (let i = 0; i < 9; i++) {
      const h = 30 + r() * 150;
      shapes += `<rect x="${x}" y="${230 - h}" width="28" height="${h}" fill="${i === 6 ? ac : fg}" opacity="${i === 6 ? 1 : 0.85}"/>`;
      x += 40;
    }
  } else if (['design', 'art', 'creativite'].includes(t)) {
    shapes += `<rect x="40" y="40" width="140" height="140" fill="${fg}"/><circle cx="250" cy="120" r="80" fill="${ac}"/><path d="M200 230 L330 230 L265 140z" fill="none" stroke="${fg}" stroke-width="3"/>`;
  } else if (['geopolitique', 'histoire', 'monde'].includes(t)) {
    for (let i = 0; i < 12; i++) shapes += `<line x1="0" y1="${i * 24}" x2="${W}" y2="${i * 24 - 60}" stroke="${fg}" stroke-width="1" opacity=".5"/>`;
    shapes += `<circle cx="${120 + r() * 160}" cy="130" r="60" fill="${ac}"/><circle cx="${120 + r() * 160}" cy="130" r="60" fill="none" stroke="${fg}" stroke-width="2"/>`;
  } else {
    for (let i = 0; i < 5; i++) shapes += `<rect x="${r() * 300}" y="${r() * 180}" width="${60 + r() * 100}" height="${8 + r() * 30}" fill="${i === 0 ? ac : fg}" opacity="${i === 0 ? 1 : 0.7}" transform="rotate(${(r() - 0.5) * 30} 200 130)"/>`;
  }
  return `<svg class="cover-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="${W}" height="${H}" fill="${bg}"/>${shapes}</svg>`;
}

// Image d'actualité réelle avec repli sur une illustration si elle ne charge pas.
export function newsImage(item, cls = '') {
  const art = cover(item.id, item.category);
  if (!item.image) return `<div class="media ${cls}">${art}</div>`;
  return `<div class="media ${cls}" data-fb="${esc(art)}"><img src="${esc(item.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentElement.innerHTML=this.parentElement.dataset.fb" /></div>`;
}

// ---------- Markdown léger (réponses du professeur) ----------

export function md(text) {
  const lines = esc(text).split('\n');
  let html = '';
  let list = null;
  for (const raw of lines) {
    const line = raw.trim();
    const li = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)/);
    if (li) {
      const tag = /^\d/.test(line) ? 'ol' : 'ul';
      if (list !== tag) { if (list) html += `</${list}>`; html += `<${tag}>`; list = tag; }
      html += `<li>${inline(li[1])}</li>`;
      continue;
    }
    if (list) { html += `</${list}>`; list = null; }
    if (!line) continue;
    const h = line.match(/^#{1,4}\s+(.*)/);
    html += h ? `<h4>${inline(h[1])}</h4>` : `<p>${inline(line)}</p>`;
  }
  if (list) html += `</${list}>`;
  return html;
}
function inline(s) {
  return s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*(?!\s)(.+?)\*/g, '$1<em>$2</em>');
}

export const paragraphs = (text) => String(text || '').split(/\n\n+/).map((p) => `<p>${esc(p)}</p>`).join('');

// ---------- toasts & célébration ----------

export function toast(message, { type = 'info', icon: ic = null, timeout = 3200 } = {}) {
  const root = $('#toast-root');
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `${ic ? icon(ic, 18) : ''}<span>${esc(message)}</span>`;
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, timeout);
}


export function celebrate({ title, text, cta = 'Continuer' }) {
  const wrap = document.createElement('div');
  wrap.className = 'celebrate';
  const dots = Array.from({ length: 36 }, (_, i) => `<i style="--x:${Math.cos(i) * (120 + (i % 5) * 30)}px;--y:${Math.sin(i * 1.7) * (110 + (i % 4) * 30)}px;--d:${(i % 6) * 40}ms;--c:${i % 3 === 0 ? 'var(--accent)' : i % 3 === 1 ? 'var(--ink)' : 'var(--sand)'}"></i>`).join('');
  wrap.innerHTML = `<div class="celebrate-card" role="dialog" aria-modal="true"><div class="burst">${dots}<div class="burst-core">${icon('check', 34)}</div></div><h2>${esc(title)}</h2><p>${esc(text)}</p><button class="btn btn-primary">${esc(cta)}</button></div>`;
  document.body.appendChild(wrap);
  requestAnimationFrame(() => wrap.classList.add('show'));
  const close = () => { wrap.classList.remove('show'); setTimeout(() => wrap.remove(), 300); };
  wrap.querySelector('button').onclick = close;
  wrap.onclick = (e) => { if (e.target === wrap) close(); };
}

export function speak(text, lang = 'en-US') {
  if (!('speechSynthesis' in window)) {
    toast('La synthèse vocale n’est pas disponible sur ce navigateur.');
    return;
  }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.92;
  const voices = speechSynthesis.getVoices();
  const v = voices.find((x) => x.lang === lang && /Natural|Google|Samantha|Daniel|Online/i.test(x.name)) || voices.find((x) => x.lang.startsWith('en'));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Copié dans le presse-papiers', { icon: 'check' });
  } catch {
    toast('Copie impossible sur ce navigateur.');
  }
}

export async function shareText({ title, text, url }) {
  if (navigator.share) {
    try { await navigator.share({ title, text, url }); return; } catch { return; }
  }
  copyText([text, url].filter(Boolean).join('\n'));
}

export function loading(label = 'Chargement…') {
  return `<div class="loading"><span class="spinner"></span><span>${esc(label)}</span></div>`;
}

export function errorBox(err, retry = true) {
  return `<div class="error-box"><p>${esc(err.message || err)}</p>${retry ? '<button class="btn btn-ghost" data-action="retry">Réessayer</button>' : ''}</div>`;
}

