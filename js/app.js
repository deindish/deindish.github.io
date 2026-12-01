import { t, pick, getLang, setLang, relTime, dayLabel, timeOfDay } from './i18n.js';
import { DemoBackend } from './backend-demo.js';
import { SUPABASE_URL } from './config.js';
import { AI_ENABLED } from './features.js';
import { dishArt } from './demo-art.js';
import { compressImage } from './image.js';
import { icon, logoSvg } from './icons.js';

const VERSION = '0.4.0';
const REACTIONS = ['😋', '❤️', '🔥', '👨‍🍳'];

let backend;
const isDemo = () => { try { return localStorage.getItem('dd.mode') === 'demo'; } catch { return false; } };
async function initBackend() {
  if (isDemo() || !SUPABASE_URL) { backend = new DemoBackend(); }
  else {
    const { SupabaseBackend } = await import('./backend-supabase.js');
    backend = new SupabaseBackend();
  }
  backend.onChange?.(() => { if (backend.kind !== 'demo') refresh().then(() => render({ preserve: true })).catch(() => {}); });
}
async function switchMode(demo) {
  try { demo ? localStorage.setItem('dd.mode', 'demo') : localStorage.removeItem('dd.mode'); } catch { /* ignore */ }
  await initBackend();
  await refresh();
  location.hash = '#/feed';
  render();
}
const app = document.getElementById('app');

const state = {
  session: null,
  couple: null,
  posts: [],
  savedTab: 'toCook',
  draft: { image: null, caption: '', wantAi: AI_ENABLED, replyTo: null },
  login: { email: '', name: '', sent: false },
  busy: false,
  installPrompt: null
};

// ---------- Hilfsfunktionen ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const artCache = new Map();
function imgSrc(p) {
  if (p.image) return p.image;
  const k = p.art + p.seed;
  if (!artCache.has(k)) artCache.set(k, dishArt(p.art, p.seed));
  return artCache.get(k);
}
const me = () => state.session?.userId;
const partner = () => state.couple?.members?.find(m => m.id !== me());
const nameOf = id => id === me() ? state.session.name : (state.couple?.members?.find(m => m.id === id)?.name ?? '?');
const initial = name => esc((name || '?').trim().charAt(0).toUpperCase());
const avatar = (id, cls = '') => `<span class="avatar ${id === me() ? '' : 'partner'} ${cls}">${initial(nameOf(id))}</span>`;
const dishName = p => p.ai ? pick(p.ai.dish) : '';

let toastTimer;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function go(hash) {
  if (location.hash === hash) render(); else location.hash = hash;
}

async function refresh() {
  state.session = await backend.getSession();
  state.couple = state.session ? await backend.getCouple() : null;
  state.posts = state.couple?.paired ? await backend.listPosts() : [];
}

function langSwitch() {
  const l = getLang();
  return `<div class="seg" role="group" aria-label="${t('language')}">
    <button data-act="lang" data-lang="de" class="${l === 'de' ? 'on' : ''}">DE</button>
    <button data-act="lang" data-lang="en" class="${l === 'en' ? 'on' : ''}">EN</button>
  </div>`;
}

function nav(active) {
  return `<nav class="nav">
    <a href="#/feed" class="${active === 'feed' ? 'active' : ''}">${icon.home}<span>${t('feed')}</span></a>
    <a href="#/new" class="fab" aria-label="${t('newPost')}">${icon.plus}</a>
    <a href="#/saved" class="${active === 'saved' ? 'active' : ''}">${icon.book}<span>${t('cookbook')}</span></a>
  </nav>`;
}

const demoBanner = () => backend.kind === 'demo' ? `<div class="demo-banner">${icon.sparkle.replace('<svg', '<svg width="14" height="14"')}<span>${t('demoBanner')}</span></div>` : '';

// ---------- Screens ----------
function viewWelcome() {
  const L = state.login;
  const demo = backend.kind === 'demo';
  const form = demo ? `
    <form id="login-form" autocomplete="on">
      <label class="field"><span>${t('yourName')}</span>
        <input class="input" name="name" required maxlength="30" placeholder="${t('namePh')}" autocomplete="given-name"></label>
      <button class="btn primary" type="submit">${t('startDemo')}</button>
      <button class="link-btn" type="button" data-act="leave-demo">${t('backToLogin')}</button>
    </form>` : !L.sent ? `
    <form id="login-form" autocomplete="on">
      <label class="field"><span>${t('yourName')}</span>
        <input class="input" name="name" required maxlength="30" placeholder="${t('namePh')}" autocomplete="given-name" value="${esc(L.name)}"></label>
      <label class="field"><span>${t('email')}</span>
        <input class="input" name="email" type="email" required placeholder="${t('emailPh')}" autocomplete="email" value="${esc(L.email)}"></label>
      <button class="btn primary" type="submit" ${state.busy ? 'disabled' : ''}>${state.busy ? '<span class="spin"></span>' : ''}${t('sendCode')}</button>
      <p class="hint">${t('loginHint')}</p>
      <button class="link-btn" type="button" data-act="try-demo">${t('tryDemo')}</button>
    </form>` : `
    <form id="code-form" autocomplete="one-time-code">
      <p class="hint" style="font-size:14px;color:var(--muted)">${t('codeSent', { email: esc(L.email) })}</p>
      <label class="field"><span>${t('codeLabel')}</span>
        <input class="input code" name="code" required inputmode="numeric" pattern="[0-9]{6,10}" maxlength="10" placeholder="123456" autocomplete="one-time-code"></label>
      <button class="btn primary" type="submit" ${state.busy ? 'disabled' : ''}>${state.busy ? '<span class="spin"></span>' : ''}${t('signIn')}</button>
      <div class="row-2">
        <button class="link-btn" type="button" data-act="resend">${t('resend')}</button>
        <button class="link-btn" type="button" data-act="change-email">${t('otherEmail')}</button>
      </div>
    </form>`;
  return `<div class="welcome">
    <div class="lang">${langSwitch()}</div>
    <div class="hero">
      <div class="logo">${logoSvg}</div>
      <h1>Dein<em>Dish</em></h1>
      <p class="tagline">${t('tagline')}</p>
    </div>
    ${form}
  </div>`;
}

function viewPair() {
  const c = state.couple;
  const invite = c && !c.paired ? `
    <div class="card">
      <h2>${t('inviteTitle')}</h2>
      <p>${t('inviteText')}</p>
      <div class="code-box">${esc(c.code)}</div>
      <button class="btn" data-act="share-code">${icon.share}${t('share')}</button>
      <p class="hint" style="margin-top:14px">${t('waiting')}</p>
      ${backend.kind === 'demo' ? `<button class="link-btn" style="width:100%" data-act="simulate-join">${t('simulateJoin')}</button>` : ''}
    </div>` : `
    <button class="btn primary" data-act="create-invite">${t('createInvite')}</button>`;

  return `<header class="topbar"><h1>${t('pairTitle')}</h1>${langSwitch()}</header>
  <main class="screen no-nav stack">
    ${demoBanner()}
    <div class="couple"><span class="avatar">${initial(state.session.name)}</span><span class="avatar partner">?</span></div>
    <p class="center" style="color:var(--muted);margin-top:8px">${t('pairSub')}</p>
    ${invite}
    <div class="divider">${t('or')}</div>
    <form id="join-form" class="stack">
      <label class="field"><span>${t('haveCode')}</span>
        <input class="input code" name="code" maxlength="6" placeholder="ABC123" autocomplete="off" autocapitalize="characters"></label>
      <button class="btn" type="submit">${t('join')}</button>
    </form>
  </main>`;
}

function postCard(p) {
  const mine = id => (p.reactions[id] || []).includes(me());
  const reacts = REACTIONS.map(e => {
    const n = (p.reactions[e] || []).length;
    return `<button class="react ${mine(e) ? 'on' : ''}" data-act="react" data-id="${p.id}" data-emoji="${e}" aria-pressed="${mine(e)}">${e}${n ? `<span class="n">${n}</span>` : ''}</button>`;
  }).join('');
  const saved = p.savedBy.includes(me());
  const last = p.comments[p.comments.length - 1];
  const nc = p.comments.length;
  const isMine = p.authorId === me();
  return `<article class="post">
    <div class="post-head">
      ${avatar(p.authorId)}
      <div class="who"><div class="name">${esc(isMine ? t('you') : nameOf(p.authorId))}</div>
        <div class="meta">${relTime(p.createdAt)}</div></div>
    </div>
    <button class="post-img-btn" data-act="open" data-id="${p.id}" aria-label="${esc(dishName(p) || t('whatIsIt'))}">
      <img class="post-img" src="${imgSrc(p)}" alt="${esc(dishName(p))}" loading="lazy">
      ${p.ai ? `<span class="dish-chip">${icon.sparkle}${esc(dishName(p))}</span>` : ''}
    </button>
    <div class="post-body">
      <p class="caption">${esc(p.caption)}</p>
      <div class="post-actions">
        ${reacts}
        <span class="spacer"></span>
        ${!isMine ? `<button class="ghost-btn ${saved ? 'on' : ''}" data-act="save" data-id="${p.id}" aria-pressed="${saved}">${saved ? icon.bookmarkFill : icon.bookmark}${saved ? t('saved') : t('save')}</button>` : ''}
      </div>
      ${last ? `<button class="last-comment link-reset" data-act="open" data-id="${p.id}" style="background:none;border:0;padding:0;text-align:left;width:100%">
        <b>${esc(last.authorId === me() ? t('you') : nameOf(last.authorId))}</b> ${esc(last.text)}
        ${nc > 1 ? `<br><span style="font-size:12px;color:var(--faint)">${t('comments', { n: nc })}</span>` : ''}
      </button>` : ''}
    </div>
  </article>`;
}

function viewFeed() {
  const p = partner();
  let body;
  if (!state.posts.length) {
    body = `<div class="empty">${icon.plate}<h2>${t('emptyFeedTitle')}</h2><p>${t('emptyFeedText')}</p></div>`;
  } else {
    let lastDay = '';
    body = state.posts.map(post => {
      const d = dayLabel(post.createdAt);
      const head = d !== lastDay ? `<div class="day-label">${esc(d)}</div>` : '';
      lastDay = d;
      return head + postCard(post);
    }).join('');
  }
  return `<header class="topbar">
    <h1>Dein<span class="brand-accent">Dish</span><span class="sub">${t('withPartner', { name: esc(p?.name ?? '') })}</span></h1>
    <a class="icon-btn" href="#/profile" aria-label="${t('profile')}" style="text-decoration:none">${avatar(me(), 'sm')}</a>
  </header>
  <main class="screen">${demoBanner()}${body}</main>${nav('feed')}`;
}

function aiSection(p) {
  const mine = p.authorId === me();
  const stale = p.aiStatus === 'pending' && Date.now() - p.createdAt > 3 * 60 * 1000;
  const retry = mine && backend.kind !== 'demo' && (p.aiStatus === 'error' || stale)
    ? `<button class="btn" style="margin-top:14px" data-act="retry-ai" data-id="${p.id}">${icon.sparkle}${t('aiRetry')}</button>` : '';
  if (p.aiStatus === 'error') {
    const notFood = p.ai?.not_food;
    return `<section class="ai pending">
      <span class="ai-label">${icon.sparkle}${t('aiBy')}</span>
      <h2 style="font-size:20px">${t(notFood ? 'aiNotFoodTitle' : 'aiErrorTitle')}</h2>
      <p class="desc">${t(notFood ? 'aiNotFoodText' : 'aiErrorText')}</p>${retry}
    </section>`;
  }
  if (p.aiStatus === 'pending' || (!p.ai && p.aiStatus !== 'off')) {
    const demo = backend.kind === 'demo' || !AI_ENABLED;
    return `<section class="ai pending">
      <span class="ai-label">${icon.sparkle}${t('aiBy')}</span>
      <h2 style="font-size:20px;display:flex;align-items:center;gap:10px">${demo ? '' : '<span class="spin"></span>'}${t(demo ? 'aiPendingTitle' : 'aiWorkingTitle')}</h2>
      <p class="desc">${t(demo ? 'aiPendingText' : 'aiWorkingText')}</p>${retry}
    </section>`;
  }
  if (!p.ai) return '';
  const a = p.ai;
  return `<section class="ai">
    <span class="ai-label">${icon.sparkle}${t('aiBy')}</span>
    <h2>${esc(pick(a.dish))}</h2>
    <p class="desc">${esc(pick(a.description))}</p>
    <div class="ai-facts">
      ${a.time ? `<span class="fact">⏱ ${t('minutes', { n: a.time })}</span>` : ''}
      ${a.servings ? `<span class="fact">🍽 ${t('servings', { n: a.servings })}</span>` : ''}
      ${a.difficulty ? `<span class="fact">${t('diff_' + a.difficulty)}</span>` : ''}
    </div>
    ${a.nutrition ? `<h3>${t('nutrition')}</h3>
    <div class="nutri">
      <div><b>${t('approx')} ${esc(a.nutrition.kcal)}</b><small>kcal</small></div>
      <div><b>${esc(a.nutrition.protein)} g</b><small>${t('protein')}</small></div>
      <div><b>${esc(a.nutrition.carbs)} g</b><small>${t('carbs')}</small></div>
      <div><b>${esc(a.nutrition.fat)} g</b><small>${t('fat')}</small></div>
    </div>
    <p class="ai-note" style="margin-top:6px">${t('nutritionNote')}</p>` : ''}
    <h3>${t('ingredients')}</h3>
    <ul class="ingredients">${pick(a.ingredients).map(i => `<li>${esc(i)}</li>`).join('')}</ul>
    <h3>${t('steps')}</h3>
    <ol class="steps">${pick(a.steps).map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <p class="ai-note">${t('aiNote')}</p>
  </section>`;
}

function viewPost(id) {
  const p = state.posts.find(x => x.id === id);
  if (!p) return viewFeed();
  const isMine = p.authorId === me();
  const saved = p.savedBy.includes(me());
  const comments = p.comments.length ? p.comments.map(c => `
    <div class="comment ${c.authorId === me() ? 'mine' : ''}">
      ${avatar(c.authorId, 'sm')}
      <div class="bubble">${esc(c.text)}<div class="t">${relTime(c.createdAt)}</div></div>
    </div>`).join('') : `<p style="color:var(--faint);margin:0">${t('noComments')}</p>`;
  return `<header class="topbar">
    <a class="icon-btn back" href="#/feed" aria-label="${t('back')}">${icon.back}</a>
    <h1 style="font-size:18px">${esc(isMine ? t('you') : nameOf(p.authorId))}<span class="sub">${esc(dayLabel(p.createdAt))} · ${timeOfDay(p.createdAt)}</span></h1>
    ${isMine ? `<button class="icon-btn" data-act="delete" data-id="${p.id}" aria-label="${t('delete')}">${icon.trash}</button>` : ''}
    ${!isMine ? `<button class="icon-btn" data-act="save" data-id="${p.id}" aria-pressed="${saved}" aria-label="${t('save')}" style="color:${saved ? 'var(--gold-2)' : 'inherit'}">${saved ? icon.bookmarkFill : icon.bookmark}</button>` : ''}
  </header>
  <main class="screen stack">
    <img class="detail-img" src="${imgSrc(p)}" alt="${esc(dishName(p))}">
    ${p.caption ? `<p style="margin:14px 2px 0;font-size:16px">${esc(p.caption)}</p>` : ''}
    ${aiSection(p)}
    ${!isMine && p.ai ? `<button class="btn" data-act="cooked" data-id="${p.id}">${icon.pot}${t('cookedIt')}</button>` : ''}
    <section class="comments">${comments}</section>
    <form class="comment-form" id="comment-form" data-id="${p.id}">
      <input class="input" name="text" placeholder="${t('commentPh')}" maxlength="500" autocomplete="off">
      <button class="send-btn" aria-label="Senden">${icon.send}</button>
    </form>
  </main>${nav('')}`;
}

function viewNew() {
  const d = state.draft;
  const reply = d.replyTo ? state.posts.find(x => x.id === d.replyTo) : null;
  const picker = d.image ? `
    <div class="preview-wrap">
      <img src="${d.image}" alt="">
      <button class="icon-btn" data-act="clear-image" aria-label="${t('back')}">${icon.close}</button>
    </div>` : `
    <div class="picker">
      ${icon.camera}
      <strong>${t('pickTitle')}</strong>
      <span>${t('pickText')}</span>
    </div>`;
  return `<header class="topbar">
    <a class="icon-btn back" href="#/feed" aria-label="${t('back')}">${icon.close}</a>
    <h1 style="font-size:20px">${t('newTitle')}</h1>
  </header>
  <main class="screen no-nav stack">
    ${reply ? `<div class="reply-to"><img src="${imgSrc(reply)}" alt="">${esc(t('replyTo', { name: nameOf(reply.authorId), dish: dishName(reply) }))}</div>` : ''}
    ${picker}
    <div class="row-2">
      <label class="btn">${icon.camera}${t('camera')}<input type="file" accept="image/*" capture="environment" class="sr-only" data-act="file"></label>
      <label class="btn">${icon.image}${t('gallery')}<input type="file" accept="image/*" class="sr-only" data-act="file"></label>
    </div>
    <label class="field"><span>${t('captionLabel')}</span>
      <textarea class="textarea" id="caption" maxlength="500" placeholder="${t('captionPh')}">${esc(d.caption)}</textarea></label>
    ${AI_ENABLED ? `<div class="toggle-row">
      <span style="color:var(--gold)">${icon.sparkle.replace('<svg', '<svg width="22" height="22"')}</span>
      <div class="txt">${t('aiToggle')}<small>${t('aiToggleSub')}</small></div>
      <label class="switch"><input type="checkbox" id="want-ai" ${d.wantAi ? 'checked' : ''} aria-label="${t('aiToggle')}"><i></i></label>
    </div>` : `<p class="hint">${t('aiSoon')}</p>`}
    <button class="btn primary" data-act="publish" ${d.image && !state.busy ? '' : 'disabled'}>
      ${state.busy ? `<span class="spin"></span>${t('posting')}` : `${icon.send}${t('post')}`}
    </button>
  </main>`;
}

function viewSaved() {
  const tab = state.savedTab;
  const list = state.posts.filter(p => p.authorId !== me() && (tab === 'toCook'
    ? p.savedBy.includes(me()) && !p.cookedBy.includes(me())
    : p.cookedBy.includes(me())));
  const body = list.length ? `<div class="grid">${list.map(p => `
    <button class="tile" data-act="open" data-id="${p.id}">
      <img src="${imgSrc(p)}" alt="" loading="lazy">
      ${tab === 'cooked' ? `<span class="badge">✓ ${t('cooked')}</span>` : ''}
      <div class="cap"><b>${esc(dishName(p) || p.caption || '—')}</b><small>${esc(t('from', { name: nameOf(p.authorId) }))}${p.ai?.time ? ' · ' + t('minutes', { n: p.ai.time }) : ''}</small></div>
    </button>`).join('')}</div>`
    : `<div class="empty">${icon.book}<h2>${t(tab === 'toCook' ? 'emptySavedTitle' : 'emptyCookedTitle')}</h2><p>${t(tab === 'toCook' ? 'emptySavedText' : 'emptyCookedText')}</p></div>`;
  return `<header class="topbar"><h1>${t('cookbook')}</h1>
    <a class="icon-btn" href="#/profile" aria-label="${t('profile')}" style="text-decoration:none">${avatar(me(), 'sm')}</a></header>
  <main class="screen">
    <div class="tabs" role="tablist">
      <button role="tab" class="${tab === 'toCook' ? 'on' : ''}" data-act="tab" data-tab="toCook">${t('toCook')}</button>
      <button role="tab" class="${tab === 'cooked' ? 'on' : ''}" data-act="tab" data-tab="cooked">${t('cooked')}</button>
    </div>
    ${body}
  </main>${nav('saved')}`;
}

function viewProfile() {
  const p = partner();
  const days = Math.max(1, Math.round((Date.now() - state.couple.createdAt) / 86400000));
  const cookedN = state.posts.filter(x => x.cookedBy.length).length;
  return `<header class="topbar">
    <a class="icon-btn back" href="#/feed" aria-label="${t('back')}">${icon.back}</a>
    <h1 style="font-size:20px">${t('profile')}</h1></header>
  <main class="screen stack">
    <div class="couple">${avatar(me())}${avatar(p?.id)}</div>
    <h2 class="center section-title" style="margin-top:6px">${esc(state.session.name)} &amp; ${esc(p?.name ?? '')}</h2>
    <div class="stats">
      <div class="stat"><b>${state.posts.length}</b><small>${t('posts')}</small></div>
      <div class="stat"><b>${days}</b><small>${t('together')}</small></div>
      <div class="stat"><b>${cookedN}</b><small>${t('cookedCount')}</small></div>
    </div>
    <div class="list">
      <div class="list-item"><span class="txt">${t('language')}</span>${langSwitch()}</div>
      <div class="list-item"><span class="txt">${t('connection')}</span><span class="pill">${backend.kind === 'demo' ? t('demoMode') : 'Supabase'}</span></div>
      <div class="list-item"><span class="txt">${t('aiProvider')}</span><span class="val">Gemini · ${AI_ENABLED ? t('aiOn') : t('aiOff')}</span></div>
      ${state.installPrompt ? `<button class="list-item" data-act="install"><span class="txt">${t('install')}</span>${icon.share}</button>` : ''}
    </div>
    <div class="list">
      ${backend.kind === 'demo' ? `<button class="list-item" data-act="reset">${t('resetDemo')}</button><button class="list-item" data-act="leave-demo">${t('leaveDemo')}</button>` : ''}
      <button class="list-item danger" data-act="signout">${t('signOut')}</button>
    </div>
    <p class="hint">DeinDish · ${t('version')} ${VERSION}</p>
  </main>${nav('')}`;
}

// ---------- Rendern ----------
let lastRoute = '';
let pairPoll;
function render(opts = {}) {
  const route = location.hash.replace(/^#/, '') || '/feed';
  let html;
  if (!state.session) html = viewWelcome();
  else if (!state.couple?.paired) html = viewPair();
  else if (route.startsWith('/post/')) html = viewPost(route.slice(6));
  else if (route === '/new') html = viewNew();
  else if (route === '/saved') html = viewSaved();
  else if (route === '/profile') html = viewProfile();
  else html = viewFeed();
  const keepScroll = route === lastRoute;
  const y = window.scrollY;
  // Eingaben retten, falls ein Live-Update neu zeichnet.
  const saved = keepScroll && opts.preserve ? [...app.querySelectorAll('input[name]:not([type=file]),textarea')].map(el => [el.name || el.id, el.value]) : [];
  const focusKey = keepScroll && opts.preserve && document.activeElement && app.contains(document.activeElement) ? (document.activeElement.name || document.activeElement.id) : null;
  app.innerHTML = html;
  for (const [k, v] of saved) {
    const el = app.querySelector(`[name="${k}"],#${CSS.escape(k)}`);
    if (el && !el.value) el.value = v;
  }
  if (focusKey) app.querySelector(`[name="${focusKey}"],#${CSS.escape(focusKey)}`)?.focus();
  clearInterval(pairPoll);
  if (state.session && state.couple && !state.couple.paired && backend.kind !== 'demo') {
    pairPoll = setInterval(() => refresh().then(() => { if (state.couple?.paired) { clearInterval(pairPoll); go('#/feed'); } }).catch(() => {}), 4000);
  }
  window.scrollTo(0, keepScroll ? y : 0);
  lastRoute = route;
}

async function update(fn) {
  try {
    await fn();
  } catch (e) {
    console.error(e);
    if (String(e.message).startsWith('ai-failed')) { toast(t('aiErrorTitle')); console.warn(e.message); return; }
    const known = { 'storage-full': 'storageFull', 'code-invalid': 'codeInvalid', 'code-wrong': 'codeWrong', 'rate-limit': 'rateLimit', 'offline': 'offline', 'already-paired': 'alreadyPaired', 'mail-failed': 'mailFailed' };
    toast(known[e.message] ? t(known[e.message]) : t('error') + ' ' + String(e.message || e));
  }
  await refresh();
  render();
}

// ---------- Ereignisse ----------
app.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'INPUT') return;
  const { act, id } = el.dataset;
  switch (act) {
    case 'lang': setLang(el.dataset.lang); render(); break;
    case 'open': go('#/post/' + id); break;
    case 'react': update(() => backend.toggleReaction(id, el.dataset.emoji)); break;
    case 'save': update(() => backend.toggleSaved(id)); break;
    case 'tab': state.savedTab = el.dataset.tab; render(); break;
    case 'create-invite': update(() => backend.createInvite()); break;
    case 'simulate-join': await update(() => backend.simulatePartnerJoin()); go('#/feed'); break;
    case 'share-code': {
      const text = t('shareText', { code: state.couple.code });
      if (navigator.share) navigator.share({ text }).catch(() => {});
      else { await navigator.clipboard?.writeText(text); toast('✓'); }
      break;
    }
    case 'cooked': {
      state.draft = { image: null, caption: t('cookedReply', { dish: dishName(state.posts.find(p => p.id === id)) }), wantAi: false, replyTo: id };
      go('#/new');
      break;
    }
    case 'clear-image': state.draft.image = null; render(); break;
    case 'publish': {
      const d = state.draft;
      d.caption = document.getElementById('caption')?.value ?? d.caption;
      d.wantAi = document.getElementById('want-ai')?.checked ?? d.wantAi;
      if (!d.image) return;
      state.busy = true; render();
      let ok = false;
      await update(async () => { await backend.createPost(d); ok = true; });
      state.busy = false;
      if (ok) {
        state.draft = { image: null, caption: '', wantAi: true, replyTo: null };
        toast(t('posted', { name: partner()?.name ?? '' }));
        go('#/feed');
      } else render();
      break;
    }
    case 'install':
      state.installPrompt?.prompt();
      state.installPrompt = null;
      render();
      break;
    case 'reset':
      if (confirm(t('resetConfirm'))) { await update(() => backend.reset()); go('#/feed'); }
      break;
    case 'signout':
      if (backend.kind === 'demo') { await backend.signOut(); await switchMode(false); }
      else { await update(() => backend.signOut()); state.login = { email: '', name: '', sent: false }; go('#/feed'); }
      break;
    case 'try-demo': await switchMode(true); break;
    case 'leave-demo': await switchMode(false); break;
    case 'resend': state.busy = true; render(); await update(() => backend.sendCode(state.login.email)); state.busy = false; render(); toast(t('codeResent')); break;
    case 'change-email': state.login.sent = false; render(); break;
    case 'retry-ai': update(() => backend.retryAi(id)); break;
    case 'delete':
      if (confirm(t('deleteConfirm'))) { await update(() => backend.deletePost(id)); go('#/feed'); }
      break;
  }
});

app.addEventListener('change', async e => {
  const el = e.target;
  if (el.dataset.act === 'file' && el.files?.[0]) {
    state.draft.caption = document.getElementById('caption')?.value ?? state.draft.caption;
    state.draft.wantAi = document.getElementById('want-ai')?.checked ?? state.draft.wantAi;
    try {
      state.draft.image = await compressImage(el.files[0]);
    } catch {
      toast(t('imgError'));
    }
    render();
  }
});

app.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  const data = Object.fromEntries(new FormData(f));
  if (f.id === 'login-form') {
    if (backend.kind === 'demo') { await update(() => backend.signIn(data)); return; }
    state.login = { email: data.email.trim(), name: data.name.trim(), sent: false };
    try { localStorage.setItem('dd.pendingName', state.login.name); } catch { /* ignore */ }
    state.busy = true; render();
    await update(async () => { await backend.sendCode(state.login.email); state.login.sent = true; });
    state.busy = false; render();
  } else if (f.id === 'code-form') {
    state.busy = true; render();
    await update(() => backend.verifyCode(state.login.email, data.code, state.login.name));
    state.busy = false; render();
  } else if (f.id === 'join-form') {
    await update(() => backend.joinWithCode(data.code));
    if (state.couple?.paired) go('#/feed');
  } else if (f.id === 'comment-form') {
    const text = data.text?.trim();
    if (text) await update(() => backend.addComment(f.dataset.id, text));
  }
});

window.addEventListener('hashchange', render);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); state.installPrompt = e; });

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  // Neue Version erkannt: einmal automatisch neu laden.
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloaded) { reloaded = true; location.reload(); }
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
    .then(reg => {
      reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    })
    .catch(() => {});
}

await initBackend();
try { await refresh(); } catch (e) { console.error(e); }
render();
