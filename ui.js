/* Dars — interface: views, player, sheets, gestures */
'use strict';

/* ---------- icons (light 1.6px line set) ---------- */
const NEXT_SHAPE = '<path d="M5.5 6.2v11.6a.7.7 0 0 0 1.1.6l8.2-5.8a.7.7 0 0 0 0-1.2L6.6 5.6a.7.7 0 0 0-1.1.6z"/><rect x="16.5" y="5.5" width="2.2" height="13" rx="1.1"/>';
const ICONS = {
  play: ['fill', '<path d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.4-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5z"/>'],
  pause: ['fill', '<rect x="6.3" y="4.8" width="4" height="14.4" rx="1.3"/><rect x="13.7" y="4.8" width="4" height="14.4" rx="1.3"/>'],
  next: ['fill', NEXT_SHAPE],
  prev: ['fill', '<g transform="matrix(-1 0 0 1 24 0)">' + NEXT_SHAPE + '</g>'],
  more: ['fill', '<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>'],
  check: ['', '<path d="M5 12.5l4.5 4.5L19 7.5"/>'],
  down: ['', '<path d="M6 9.5l6 6 6-6"/>'],
  left: ['', '<path d="M15 5.5l-6.5 6.5 6.5 6.5"/>'],
  plus: ['', '<path d="M12 5v14M5 12h14"/>'],
  bookmark: ['', '<path d="M7.5 4.5h9a1 1 0 0 1 1 1V20l-5.5-3.8L6.5 20V5.5a1 1 0 0 1 1-1z"/>'],
  repeat: ['', '<path d="M5 11V9.8A2.8 2.8 0 0 1 7.8 7H19"/><path d="M16.5 4.5 19 7l-2.5 2.5"/><path d="M19 13v1.2a2.8 2.8 0 0 1-2.8 2.8H5"/><path d="M7.5 19.5 5 17l2.5-2.5"/>'],
  moon: ['', '<path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z"/>'],
  gauge: ['', '<path d="M4.5 16.5a8 8 0 1 1 15 0"/><path d="M12 14.5l3.6-4.6"/>'],
  library: ['', '<rect x="4" y="4.5" width="4.2" height="15" rx="1.2"/><rect x="10" y="4.5" width="4.2" height="15" rx="1.2"/><path d="M16.3 6.3l3.7-1 2.4 12.8-3.7 1z" transform="translate(-1.6 0)"/>'],
  sliders: ['', '<path d="M4 8h8.5M17 8h3M4 16h3M11.5 16H20"/><circle cx="14.8" cy="8" r="2.2"/><circle cx="9.2" cy="16" r="2.2"/>'],
  trash: ['', '<path d="M5 7h14M10 7V5h4v2M7 7l.9 12h8.2L17 7"/>'],
  edit: ['', '<path d="M5 19l1-4L16.4 4.6a1.6 1.6 0 0 1 2.3 0l.7.7a1.6 1.6 0 0 1 0 2.3L9 18z"/>'],
  restart: ['', '<path d="M5 12a7 7 0 1 0 2.1-5"/><path d="M5 4.5v4.2h4.2"/>'],
  folder: ['', '<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6H10l2 2h6.5A1.5 1.5 0 0 1 20 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/>'],
  download: ['', '<path d="M12 4.5v11M7.5 11.5l4.5 4.5 4.5-4.5M5 19.5h14"/>'],
  upload: ['', '<path d="M12 15.5v-11M7.5 8.5L12 4l4.5 4.5M5 19.5h14"/>'],
  disk: ['', '<ellipse cx="12" cy="6.5" rx="7" ry="2.7"/><path d="M5 6.5v11c0 1.5 3.1 2.7 7 2.7s7-1.2 7-2.7v-11M5 12c0 1.5 3.1 2.7 7 2.7s7-1.2 7-2.7"/>'],
  check2: ['', '<circle cx="12" cy="12" r="8"/><path d="M8.5 12.3l2.4 2.4 4.6-4.9"/>']
};
function ic(name, cls) {
  const d = ICONS[name];
  if (!d) return '';
  return '<svg class="ic ' + d[0] + ' ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + d[1] + '</svg>';
}
function skipIcon(dir, n) {
  const arc = '<path d="M4.5 12a7.5 7.5 0 1 0 7.5-7.5"/><path d="M14.3 2.2 12 4.5l2.3 2.3"/>';
  const num = '<text x="12" y="15.2" text-anchor="middle" font-size="6.8" font-weight="700" fill="currentColor" stroke="none" font-family="Figtree,Vazirmatn,sans-serif">' + digits(n) + '</text>';
  return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (dir < 0 ? arc : '<g transform="matrix(-1 0 0 1 24 0)">' + arc + '</g>') + num + '</svg>';
}

/* ---------- history layers: Android back button closes the top-most layer ---------- */
const layers = [];
function pushLayer(l) { layers.push(l); history.pushState({ d: layers.length }, ''); }
addEventListener('popstate', () => { const l = layers.pop(); if (l) l.close(); });
function popLayer(type) {
  if (layers.length && layers[layers.length - 1].type === type) { history.back(); return; }
  const i = layers.map(x => x.type).lastIndexOf(type);
  if (i >= 0) { const l = layers.splice(i, 1)[0]; l.close(); }
}

/* ---------- toast ---------- */
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.innerHTML = '<div class="glass">' + esc(msg) + '</div>';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { const d = $('div', el); if (d) { d.classList.add('out'); setTimeout(() => { el.innerHTML = ''; }, 360); } }, 2300);
}
on('toast', e => toast(e.detail));

/* ---------- sheets ---------- */
const sheetEl = $('#sheet'), scrim = $('#scrim');
const SH = { open: false, closing: false, token: 0, queue: null, dismiss: null, lock: false };
function openSheet(html, mount, dismiss) {
  if (SH.closing) { SH.queue = () => openSheet(html, mount, dismiss); return; }
  SH.token++; SH.dismiss = dismiss || null;
  sheetEl.innerHTML = '<div class="panel"><div class="grab"></div>' + html + '</div>';
  if (mount) mount($('.panel', sheetEl));
  if (!SH.open) {
    SH.open = true;
    pushLayer({ type: 'sheet', close: hideSheet });
    scrim.classList.add('show');
    requestAnimationFrame(() => sheetEl.classList.add('show'));
  }
}
function hideSheet() {
  SH.open = false; SH.closing = false; SH.lock = false;
  scrim.classList.remove('show');
  sheetEl.classList.remove('show');
  const d = SH.dismiss; SH.dismiss = null;
  if (d) d();
  const q = SH.queue; SH.queue = null;
  if (q) setTimeout(q, 30);
}
function closeSheet() { if (SH.open && !SH.closing) { SH.closing = true; popLayer('sheet'); } }
scrim.addEventListener('click', () => { if (!SH.lock) closeSheet(); });

function settleLater(v, res) {
  const tk = SH.token;
  res(v);
  setTimeout(() => { if (SH.token === tk) closeSheet(); }, 60);
}
function menuSheet({ title, sub, items, checked }) {
  return new Promise(res => {
    const html = (title ? '<h3>' + esc(title) + '</h3>' : '') + (sub ? '<p class="sub">' + esc(sub) + '</p>' : '') +
      items.map((it, i) => '<button class="opt tap' + (it.danger ? ' danger' : '') + '" data-i="' + i + '">' + (it.icon ? ic(it.icon) : '') +
        '<span>' + esc(it.label) + '</span>' + (checked === i ? '<span class="tick">' + ic('check') + '</span>' : '') + '</button>').join('');
    openSheet(html, p => p.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) settleLater(+b.dataset.i, res); }), () => res(null));
  });
}
function promptSheet({ title, value = '', placeholder = '', ok = t('save') }) {
  return new Promise(res => {
    openSheet('<h3>' + esc(title) + '</h3><input type="text" id="pin" value="' + esc(value) + '" placeholder="' + esc(placeholder) + '" autocomplete="off" enterkeyhint="done">' +
      '<div class="btns"><button class="b tap" data-x="0">' + t('cancel') + '</button><button class="b main tap" data-x="1">' + esc(ok) + '</button></div>',
      p => {
        const inp = $('#pin', p);
        setTimeout(() => { inp.focus(); inp.select(); }, 380);
        p.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) settleLater(b.dataset.x === '1' ? inp.value : null, res); });
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); settleLater(inp.value, res); } });
      }, () => res(null));
  });
}
function confirmSheet({ title, text, ok, danger }) {
  return new Promise(res => {
    openSheet('<h3>' + esc(title) + '</h3>' + (text ? '<p class="sub">' + esc(text) + '</p>' : '') +
      '<div class="btns"><button class="b tap" data-x="0">' + t('cancel') + '</button><button class="b ' + (danger ? 'bad' : 'main') + ' tap" data-x="1">' + esc(ok) + '</button></div>',
      p => p.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) settleLater(b.dataset.x === '1', res); }), () => res(false));
  });
}

/* ---------- UI state ---------- */
const UI = { tab: 'home', bookId: null, filter: 'all', playerOpen: false };
const picker = $('#picker'), restorer = $('#restorer');
const coverImg = (opts, cls) => '<div class="cv ' + (cls || '') + '"><img src="' + Cover.url(opts) + '" alt="" draggable="false"></div>';

function continueTrack() {
  let tr = byId(localStorage.getItem('dars.last'));
  if (!tr) {
    tr = [...S.tracks].sort((a, b) => (b.lastPlayed || 0) - (a.lastPlayed || 0))[0];
    if (tr && !tr.lastPlayed) tr = null;
  }
  if (tr && tr.done && S.cur !== tr.id) {
    const l = bookTracks(tr.bookId), i = l.findIndex(x => x.id === tr.id);
    const nx = l.slice(i + 1).find(x => !x.done);
    if (nx) return { tr: nx, fresh: false };
  }
  if (!tr) {
    const b = S.books[0];
    const first = b && bookTracks(b.id)[0];
    return first ? { tr: first, fresh: true } : null;
  }
  return { tr, fresh: false };
}

/* ---------- views ---------- */
function renderView(still) {
  const view = $('#view');
  const y = still ? scrollY : 0;
  view.classList.toggle('still', !!still);
  view.innerHTML = UI.tab === 'settings' ? settingsHTML() : (UI.bookId && bookById(UI.bookId) ? bookHTML() : homeHTML());
  if (!still) { view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter'); scrollTo(0, 0); }
  else scrollTo(0, y);
  view.classList.toggle('playing-now', S.playing);
  if (UI.tab === 'settings') fillUsage();
}

function homeHTML() {
  const brand = '<div class="top"><div class="brand"><h1>' + t('appName') + '</h1>' + (lang() === 'fa' ? '' : '<span class="ar" aria-hidden="true">درس</span>') + '</div>';
  if (!S.books.length) {
    return brand + '</div><div class="empty">' + coverImg({ seed: 'welcome', kind: 'book', title: '' }) +
      '<h2>' + t('empty_title') + '</h2><p>' + t('empty_text') + '</p>' +
      '<button class="pill tap" data-act="add">' + t('choose_files') + '<span class="dot">' + ic('plus') + '</span></button></div>';
  }
  const mins = Stats.today(), streak = Stats.streak();
  const chips = (mins || streak) ? '<div class="stats">' +
    (streak ? '<span class="stat">' + ic('check2', '') + '<b>' + t('streak', { n: nf(streak) }) + '</b></span>' : '') +
    (mins ? '<span class="stat"><b>' + t('today_min', { n: nf(mins) }) + '</b></span>' : '') + '</div>' : '';
  let cont = '';
  const c = continueTrack();
  if (c) {
    const tr = c.tr, b = bookById(tr.bookId), pct = tr.dur ? Math.min(100, (tr.pos || 0) / tr.dur * 100) : 0;
    const playing = S.cur === tr.id && S.playing;
    cont = '<div class="bezel"><div class="core">' + coverImg(coverOpts(tr)) + '<div style="min-width:0">' +
      '<div class="kicker">' + (c.fresh ? t('lesson', { n: nf(trackNo(tr)) }) : t('continue')) + '</div>' +
      '<h3>' + esc(tr.title) + '</h3><div class="sub">' + esc(b ? b.name : '') + ' · ' + t('lesson', { n: nf(trackNo(tr)) }) + '</div>' +
      '<div class="bar"><i style="transform:scaleX(' + (pct / 100).toFixed(3) + ')"></i></div>' +
      '<button class="pill sm tap" data-act="play-continue" data-id="' + tr.id + '">' + (playing ? t('pause') : t('resume')) + '<span class="dot">' + ic(playing ? 'pause' : 'play') + '</span></button>' +
      '</div></div></div>';
  }
  const cards = S.books.map((b, i) => {
    const st = bookStats(b.id);
    return '<button class="course tap" data-act="open-book" data-id="' + b.id + '" style="--i:' + i + '">' + coverImg(bookCoverOpts(b)) +
      '<b>' + esc(b.name) + '</b><span>' + (st.total ? t('lessons_done', { done: nf(st.done), total: nf(st.total) }) : t('lessons_n', { n: nf(0) })) + '</span>' +
      '<div class="bar"><i style="transform:scaleX(' + st.frac.toFixed(3) + ')"></i></div></button>';
  }).join('');
  return brand + '</div>' + chips + (chips ? '<div style="height:20px"></div>' : '') + cont +
    '<div class="sec-head"><h2 class="h2">' + t('courses') + '</h2><button class="pill sm ghost tap" data-act="add">' + t('add_audio') + '<span class="dot">' + ic('plus') + '</span></button></div>' +
    '<div class="grid">' + cards + '</div>';
}

function bookHTML() {
  const b = bookById(UI.bookId), all = bookTracks(b.id), st = bookStats(b.id);
  let list = all.map((tr, i) => ({ tr, n: i + 1 }));
  if (UI.filter === 'todo') list = list.filter(x => !x.tr.done);
  if (UI.filter === 'done') list = list.filter(x => x.tr.done);
  const rows = list.map(({ tr, n }, i) => {
    const cur = S.cur === tr.id;
    const pct = tr.done ? 100 : (tr.dur ? Math.min(100, (tr.pos || 0) / tr.dur * 100) : 0);
    return '<div class="row tap' + (cur ? ' cur' : '') + (tr.done ? ' is-done' : '') + '" role="button" tabindex="0" data-act="play-row" data-id="' + tr.id + '" style="--i:' + i + '">' +
      coverImg({ seed: b.id, kind: 'track', num: trackNo(tr), title: tr.title, mini: true }) +
      '<div class="rt"><b>' + esc(tr.title) + '</b><span>' + (cur ? '<i class="eq"><i></i><i></i><i></i></i>' : '') + ft(tr.dur) +
      (!tr.done && tr.pos > 5 ? ' · ' + ft(tr.pos) : '') + '</span>' +
      (pct > 0 && pct < 100 ? '<div class="rp"><i style="width:' + pct.toFixed(1) + '%"></i></div>' : '') + '</div>' +
      '<button class="chk" data-act="toggle-done" data-id="' + tr.id + '" aria-pressed="' + !!tr.done + '" aria-label="' + t('mark_done') + '">' + ic('check') + '</button>' +
      '<button class="more" data-act="track-menu" data-id="' + tr.id + '" aria-label="' + t('more') + '">' + ic('more') + '</button></div>';
  }).join('');
  const seg = ['all', 'todo', 'done'].map(k => '<button data-act="filter" data-v="' + k + '" aria-pressed="' + (UI.filter === k) + '">' + t('f_' + k) + '</button>').join('');
  return '<div class="nav-row"><button class="iconbtn tap" data-act="back" aria-label="' + t('back') + '">' + ic('left', 'flip') + '</button>' +
    '<button class="iconbtn tap" data-act="book-menu" aria-label="' + t('course_options') + '">' + ic('more') + '</button></div>' +
    '<div class="bk-hero">' + coverImg(bookCoverOpts(b)) + '<div style="min-width:0"><h2>' + esc(b.name) + '</h2>' +
    '<p>' + t('lessons_done', { done: nf(st.done), total: nf(st.total) }) + '</p><div class="bar"><i style="transform:scaleX(' + st.frac.toFixed(3) + ')"></i></div></div></div>' +
    '<div class="tools"><div class="seg" role="group">' + seg + '</div><button class="pill sm ghost tap" data-act="add">' + t('add_audio') + '<span class="dot">' + ic('plus') + '</span></button></div>' +
    '<div class="list">' + (rows || '<p class="note" style="padding:28px 8px;text-align:center">' + t('nothing') + '</p>') + '</div>';
}

function settingsHTML() {
  const v = Settings.v;
  const sw = (k, label) => '<div class="set"><span class="lbl">' + label + '</span><button class="switch" role="switch" aria-checked="' + !!v[k] + '" aria-label="' + esc(label) + '" data-act="toggle" data-k="' + k + '"></button></div>';
  const th = (k, bg, dot) => '<button class="theme tap" data-act="set-theme" data-v="' + k + '" aria-pressed="' + (v.theme === k) + '"><span class="sw" style="background:' + bg + '"><b style="background:' + dot + '"></b></span>' + t('theme_' + k) + '</button>';
  return '<div class="top"><div class="brand"><h1>' + t('nav_settings') + '</h1></div></div>' +
    '<div class="card-title">' + t('language') + '</div><div class="card"><div class="in"><div class="set" style="border:0"><div class="seg" role="group" style="width:100%">' +
    '<button style="flex:1" data-act="set-lang" data-v="en" aria-pressed="' + (v.lang === 'en') + '">English</button>' +
    '<button style="flex:1" data-act="set-lang" data-v="fa" aria-pressed="' + (v.lang === 'fa') + '">فارسی</button></div></div></div></div>' +
    '<div class="card-title">' + t('appearance') + '</div><div class="card"><div class="in"><div class="themes">' +
    th('dark', '#0a1215', '#e4bf74') +
    th('system', 'linear-gradient(135deg,#0a1215 50%,#eddcbd 50%)', 'var(--accent)') +
    th('sand', '#eddcbd', '#1f4f8b') + th('peach', '#fbd9c6', '#b8304f') + '</div></div></div>' +
    '<div class="card-title">' + t('playback') + '</div><div class="card"><div class="in">' +
    sw('autoDone', t('auto_done')) + sw('autoNext', t('auto_next')) + sw('rewind', t('smart_rewind')) +
    '<div class="set"><span class="lbl">' + t('skip_secs') + '</span><div class="seg" role="group">' +
    [10, 15, 30].map(n => '<button data-act="set-skip" data-v="' + n + '" aria-pressed="' + (v.skip === n) + '">' + nf(n) + '</button>').join('') + '</div></div></div></div>' +
    '<div class="card-title">' + t('data') + '</div><div class="card"><div class="in">' +
    '<div class="btn-row">' + ic('disk') + '<span>' + t('storage') + '</span><em id="usage">…</em></div>' +
    '<button class="btn-row tap" data-act="backup">' + ic('download') + '<span>' + t('backup') + '</span></button>' +
    '<button class="btn-row tap" data-act="restore">' + ic('upload') + '<span>' + t('restore') + '</span></button>' +
    '<button class="btn-row danger tap" data-act="wipe">' + ic('trash') + '<span>' + t('wipe') + '</span></button></div></div>' +
    '<div class="card-title">' + t('about') + '</div><p class="note">' + t('about_text') + '</p><p class="note" style="margin-top:10px">' + t('install_tip') + '</p>';
}

async function fillUsage() {
  const el = $('#usage');
  if (!el) return;
  try {
    const e = await navigator.storage.estimate();
    const mb = (e.usage || 0) / 1048576;
    el.textContent = digits(mb >= 1024 ? (mb / 1024).toFixed(1) + ' GB' : Math.round(mb) + ' MB');
  } catch (x) { el.textContent = '—'; }
}

/* ---------- dock ---------- */
function renderTabs() {
  $('#tabs').innerHTML =
    '<button class="tap" data-act="tab" data-v="home" ' + (UI.tab === 'home' ? 'aria-current="page"' : '') + '>' + ic('library') + '<span>' + t('nav_library') + '</span></button>' +
    '<button class="tap" data-act="tab" data-v="settings" ' + (UI.tab === 'settings' ? 'aria-current="page"' : '') + '>' + ic('sliders') + '<span>' + t('nav_settings') + '</span></button>';
}
function renderMini() {
  const el = $('#mini'), tr = byId(S.cur);
  if (!tr) { el.classList.remove('show'); el.innerHTML = ''; fitDock(); return; }
  const b = bookById(tr.bookId);
  el.innerHTML = coverImg(Object.assign(coverOpts(tr), { mini: true })) +
    '<div class="mt"><b>' + esc(tr.title) + '</b><span>' + esc(b ? b.name : '') + '</span></div>' +
    '<button class="mb main tap" data-act="mini-toggle" aria-label="' + t('play') + '">' + ic(S.playing ? 'pause' : 'play') + '</button>' +
    '<button class="mb tap" data-act="mini-next" aria-label="' + t('next') + '">' + ic('next') + '</button>' +
    '<div class="mprog"><i></i></div>';
  el.dataset.act = 'mini-open';
  el.classList.add('show');
  updateTime();
  fitDock();
}
function fitDock() {
  document.documentElement.style.setProperty('--dock-h', $('#dock').offsetHeight + 'px');
}
new ResizeObserver(fitDock).observe($('#dock'));

/* ---------- player ---------- */
const playerEl = $('#player');
function renderPlayer() {
  const tr = byId(S.cur);
  if (!tr) { playerEl.innerHTML = ''; if (UI.playerOpen) closePlayer(); return; }
  const b = bookById(tr.bookId), n = trackNo(tr), sk = Settings.v.skip;
  const hasPrev = !!Player.neighbour(-1), hasNext = !!Player.neighbour(1);
  playerEl.innerHTML = '<div class="p-wrap">' +
    '<div class="p-head" id="pdrag"><button class="iconbtn tap" data-act="p-close" aria-label="' + t('close') + '">' + ic('down') + '</button>' +
    '<div class="mid"><b>' + esc(b ? b.name : '') + '</b>' + t('now_playing') + '</div>' +
    '<button class="iconbtn tap" data-act="p-menu" aria-label="' + t('more') + '">' + ic('more') + '</button></div>' +
    '<div class="p-cover' + (S.playing ? ' playing' : '') + '" id="pcover"><div class="cv">' + Cover.svg(coverOpts(tr)) + '</div></div>' +
    '<div class="p-title"><h2>' + esc(tr.title) + '</h2><p>' + t('lesson', { n: nf(n) }) + '</p></div>' +
    '<div class="seek"><div class="band" id="band"></div><input type="range" id="seek" min="0" max="1000" step="1" value="0" aria-label="Seek"></div>' +
    '<div class="times"><span id="tcur">0:00</span><span id="trem">-0:00</span></div>' +
    '<div class="ctl">' +
    '<button class="tap" data-act="p-prev" aria-label="' + t('prev') + '"' + (hasPrev ? '' : ' disabled') + '>' + ic('prev') + '</button>' +
    '<button class="tap" data-act="p-back" aria-label="' + t('sec_back', { n: sk }) + '">' + skipIcon(-1, sk) + '</button>' +
    '<button class="play tap" id="pplay" data-act="p-toggle" aria-label="' + t('play') + '">' + ic(S.playing ? 'pause' : 'play') + '</button>' +
    '<button class="tap" data-act="p-fwd" aria-label="' + t('sec_fwd', { n: sk }) + '">' + skipIcon(1, sk) + '</button>' +
    '<button class="tap" data-act="p-next" aria-label="' + t('next') + '"' + (hasNext ? '' : ' disabled') + '>' + ic('next') + '</button></div>' +
    '<div class="chips" id="chips"></div><div class="marks" id="marks"></div></div>';
  renderChips(); renderMarks(); bindSeek(); updateTime();
}
function renderChips() {
  const el = $('#chips');
  if (!el) return;
  const tr = byId(S.cur);
  if (!tr) return;
  const loopLabel = S.loop.b != null ? 'A–B' : S.loop.a != null ? 'A →' : t('loop');
  el.innerHTML =
    '<button class="chip tap" data-act="p-speed">' + ic('gauge') + '<span dir="ltr">' + digits(Settings.v.rate) + '×</span></button>' +
    '<button class="chip tap" data-act="p-loop" aria-pressed="' + (S.loop.a != null) + '">' + ic('repeat') + '<span>' + loopLabel + '</span></button>' +
    '<button class="chip tap" data-act="p-sleep" aria-pressed="' + !!S.sleep + '">' + ic('moon') + '<span id="sleepLbl">' + sleepLabel() + '</span></button>' +
    '<button class="chip tap" data-act="p-mark">' + ic('bookmark') + '<span>' + t('bookmark') + '</span></button>' +
    '<button class="chip tap" data-act="p-done" aria-pressed="' + !!tr.done + '">' + ic('check2') + '<span>' + t('done_chip') + '</span></button>';
}
function sleepLabel() {
  if (!S.sleep) return t('sleep');
  if (S.sleep.mode === 'end') return '⟲ 1';
  return nf(Math.max(1, Math.ceil((S.sleep.end - Date.now()) / 60000))) + (lang() === 'fa' ? ' د' : ' m');
}
function renderMarks() {
  const el = $('#marks');
  if (!el) return;
  const l = marksFor(S.cur);
  el.innerHTML = '<h3>' + t('bookmarks') + '</h3>' + (l.length ? l.map(m =>
    '<div class="mark tap" role="button" tabindex="0" data-act="mark-seek" data-id="' + m.id + '"><time>' + ft(m.t) + '</time><span>' + esc(m.note || t('bm_default')) + '</span>' +
    '<button class="more" data-act="mark-menu" data-id="' + m.id + '" aria-label="' + t('more') + '">' + ic('more') + '</button></div>').join('') : '<p>' + t('bm_empty') + '</p>');
}
function bindSeek() {
  const s = $('#seek');
  if (!s) return;
  const dur = () => (isFinite(A.duration) && A.duration) || (byId(S.cur) || {}).dur || 0;
  s.addEventListener('input', () => {
    S.seeking = true;
    const d = dur(), c = s.value / 1000 * d;
    s.style.setProperty('--p', (s.value / 10) + '%');
    $('#tcur').textContent = ft(c); $('#trem').textContent = '-' + ft(d - c);
  });
  s.addEventListener('change', () => { Player.seek(s.value / 1000 * dur()); S.seeking = false; });
  // if the touch is cancelled (e.g. a call comes in) the bar must not stay frozen
  s.addEventListener('pointercancel', () => { S.seeking = false; updateTime(); });
  s.addEventListener('blur', () => { S.seeking = false; });
}
function updateTime() {
  const tr = byId(S.cur);
  if (!tr) return;
  const d = (isFinite(A.duration) && A.duration) || tr.dur || 0, c = A.currentTime || 0;
  const mp = $('#mini .mprog i');
  if (mp) mp.style.transform = 'scaleX(' + (d ? Math.min(1, c / d) : 0).toFixed(4) + ')';
  const s = $('#seek');
  if (!s) return;
  if (!S.seeking) {
    s.value = d ? c / d * 1000 : 0;
    s.style.setProperty('--p', (d ? c / d * 100 : 0) + '%');
    $('#tcur').textContent = ft(c);
    $('#trem').textContent = '-' + ft(d - c);
  }
  const band = $('#band');
  if (band) {
    if (S.loop.a != null && d) {
      const a = S.loop.a / d * 100, b = (S.loop.b != null ? S.loop.b : S.loop.a) / d * 100;
      band.style.display = 'block'; band.style.left = a + '%'; band.style.width = Math.max(1, b - a) + '%';
    } else band.style.display = 'none';
  }
  const sl = $('#sleepLbl');
  if (sl && S.sleep) sl.textContent = sleepLabel();
}
function updatePlayState() {
  const pp = $('#pplay');
  if (pp) { pp.innerHTML = ic(S.playing ? 'pause' : 'play'); pp.setAttribute('aria-label', S.playing ? t('pause') : t('play')); }
  const pc = $('#pcover');
  if (pc) pc.classList.toggle('playing', S.playing);
  const mt = $('#mini [data-act=mini-toggle]');
  if (mt) { mt.innerHTML = ic(S.playing ? 'pause' : 'play'); mt.setAttribute('aria-label', S.playing ? t('pause') : t('play')); }
  $('#view').classList.toggle('playing-now', S.playing);
  const pcb = $('[data-act=play-continue]');
  if (pcb) { const c = continueTrack(); if (c && c.tr.id === S.cur) { pcb.innerHTML = (S.playing ? t('pause') : t('resume')) + '<span class="dot">' + ic(S.playing ? 'pause' : 'play') + '</span>'; } }
}

function openPlayer() {
  if (UI.playerOpen || !S.cur) return;
  UI.playerOpen = true;
  pushLayer({ type: 'player', close: hidePlayer });
  playerEl.setAttribute('aria-hidden', 'false');
  document.body.classList.add('player-open');
  requestAnimationFrame(() => playerEl.classList.add('open'));
}
function hidePlayer() {
  UI.playerOpen = false;
  playerEl.classList.remove('open', 'dragging');
  playerEl.style.transform = '';
  playerEl.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('player-open');
}
function closePlayer() { if (UI.playerOpen) popLayer('player'); }

/* drag the player down to dismiss, handing the finger's velocity to the close */
(function bindDrag() {
  let drag = false, y0 = 0, dy = 0, vy = 0, ly = 0, lt = 0;
  playerEl.addEventListener('pointerdown', e => {
    const head = e.target.closest('.p-head');
    if (!head || e.target.closest('button')) return;
    drag = true; y0 = ly = e.clientY; lt = performance.now(); dy = 0; vy = 0;
    head.setPointerCapture(e.pointerId);
    playerEl.classList.add('dragging');
  });
  playerEl.addEventListener('pointermove', e => {
    if (!drag) return;
    dy = Math.max(0, e.clientY - y0);
    const now = performance.now();
    vy = (e.clientY - ly) / Math.max(1, now - lt) * 1000;
    ly = e.clientY; lt = now;
    playerEl.style.transform = 'translateY(' + dy + 'px)';
  });
  const end = () => {
    if (!drag) return;
    drag = false;
    playerEl.classList.remove('dragging');
    const projected = dy + (vy / 1000) * 99;
    if (projected > innerHeight * 0.3) { playerEl.style.transform = 'translateY(102%)'; closePlayer(); }
    else playerEl.style.transform = '';
  };
  playerEl.addEventListener('pointerup', end);
  playerEl.addEventListener('pointercancel', end);
})();

/* ---------- flows ---------- */
async function chooseBook() {
  if (!S.books.length) {
    const name = await promptSheet({ title: t('course_name'), value: t('default_course'), ok: t('add') });
    if (name == null) return null;
    return (await addBook(name)).id;
  }
  const items = S.books.map(b => ({ icon: 'folder', label: b.name })).concat([{ icon: 'plus', label: t('new_course') }]);
  const i = await menuSheet({ title: t('import_to'), items });
  if (i == null) return null;
  if (i < S.books.length) return S.books[i].id;
  const name = await promptSheet({ title: t('course_name'), value: '', placeholder: t('default_course'), ok: t('add') });
  if (name == null) return null;
  return (await addBook(name)).id;
}
async function runImport(files, bookId) {
  SH.lock = true;
  openSheet('<h3>' + t('add_audio') + '</h3><p class="sub" id="ipt">' + t('importing', { i: nf(0), n: nf(files.length) }) + '</p><div class="prog"><i id="ipb"></i></div>');
  SH.lock = true;
  const r = await importFiles(files, bookId, (i, n) => {
    const p = $('#ipt'), b = $('#ipb');
    if (p) p.textContent = t('importing', { i: nf(i), n: nf(n) });
    if (b) b.style.width = (i / n * 100) + '%';
  });
  SH.lock = false;
  closeSheet();
  if (!UI.bookId && S.books.length) { /* stay on library */ }
  const msg = r.added === 1 ? t('added1') : t('added', { n: nf(r.added) });
  toast(r.skipped ? msg + ' · ' + t('skipped', { n: nf(r.skipped) }) : msg);
}
picker.addEventListener('change', async () => {
  const files = [...picker.files];
  picker.value = '';
  if (!files.length) return;
  const bid = UI.bookId || await chooseBook();
  if (bid) runImport(files, bid);
});
const folderPicker = $('#folderPicker');
async function addMenu() {
  const items = [{ icon: 'plus', label: t('pick_files') }, { icon: 'folder', label: t('pick_folder') }];
  const i = await menuSheet({ title: t('add_audio'), sub: t('pick_folder_hint'), items });
  if (i === 0) picker.click();
  else if (i === 1) folderPicker.click();
}
async function runImportMulti(groups) {
  SH.lock = true;
  const total = groups.reduce((n, g) => n + g.files.length, 0);
  openSheet('<h3>' + t('add_audio') + '</h3><p class="sub" id="ipt">' + t('importing', { i: nf(0), n: nf(total) }) + '</p><div class="prog"><i id="ipb"></i></div>');
  SH.lock = true;
  let base = 0, added = 0, skipped = 0;
  for (const g of groups) {
    const r = await importFiles(g.files, g.bookId, (i) => {
      const p = $('#ipt'), b = $('#ipb');
      if (p) p.textContent = t('importing', { i: nf(base + i), n: nf(total) });
      if (b) b.style.width = ((base + i) / total * 100) + '%';
    });
    added += r.added; skipped += r.skipped; base += g.files.length;
  }
  SH.lock = false;
  closeSheet();
  const msg = added === 1 ? t('added1') : t('added', { n: nf(added) });
  toast(skipped ? msg + ' · ' + t('skipped', { n: nf(skipped) }) : msg);
}
folderPicker.addEventListener('change', async () => {
  const files = [...folderPicker.files].filter(f => f.type.startsWith('audio/') || /\.(mp3|m4a|aac|wav|ogg|oga|opus|flac|wma|amr|mp4|webm)$/i.test(f.name));
  folderPicker.value = '';
  if (!files.length) { toast(t('nothing')); return; }
  // inside a course: everything goes into that course
  if (UI.bookId) { runImportMulti([{ files, bookId: UI.bookId }]); return; }
  // from the library: one course per sub-folder (or one course named after the folder)
  const byName = new Map();
  for (const f of files) {
    const parts = (f.webkitRelativePath || '').split('/');
    const name = parts.length > 2 ? parts[1] : (parts[0] || t('default_course'));
    if (!byName.has(name)) byName.set(name, []);
    byName.get(name).push(f);
  }
  const groups = [];
  for (const [name, fl] of byName) {
    let b = S.books.find(x => x.name.toLowerCase() === name.toLowerCase());
    if (!b) b = await addBook(name);
    groups.push({ files: fl, bookId: b.id });
  }
  runImportMulti(groups);
});
restorer.addEventListener('change', async () => {
  const f = restorer.files[0];
  restorer.value = '';
  if (!f) return;
  try { toast(t('restored', { n: nf(await applyBackup(JSON.parse(await f.text()))) })); }
  catch (e) { toast(t('restore_bad')); }
});

async function trackMenu(id) {
  const tr = byId(id);
  if (!tr) return;
  const items = [
    { k: 'done', icon: 'check2', label: tr.done ? t('mark_undone') : t('mark_done') },
    { k: 'rename', icon: 'edit', label: t('rename') },
    { k: 'restart', icon: 'restart', label: t('restart') }
  ];
  if (S.books.length > 1) items.push({ k: 'move', icon: 'folder', label: t('move') });
  items.push({ k: 'delete', icon: 'trash', label: t('delete'), danger: true });
  const i = await menuSheet({ title: tr.title, items });
  if (i == null) return;
  const k = items[i].k;
  if (k === 'done') { await setDone(id, !tr.done); toast(tr.done ? t('done_toast') : t('undone_toast')); }
  else if (k === 'rename') { const v = await promptSheet({ title: t('rename'), value: tr.title }); if (v != null) renameTrack(id, v); }
  else if (k === 'restart') resetTrack(id);
  else if (k === 'move') {
    const others = S.books.filter(b => b.id !== tr.bookId);
    const j = await menuSheet({ title: t('move'), items: others.map(b => ({ icon: 'folder', label: b.name })) });
    if (j != null) moveTrack(id, others[j].id);
  } else if (k === 'delete') {
    if (await confirmSheet({ title: t('confirm_track', { name: tr.title }), ok: t('delete'), danger: true })) deleteTrack(id);
  }
}
async function bookMenu() {
  const b = bookById(UI.bookId);
  if (!b) return;
  const items = [{ k: 'rename', icon: 'edit', label: t('rename_course') }, { k: 'delete', icon: 'trash', label: t('delete_course'), danger: true }];
  const i = await menuSheet({ title: b.name, items });
  if (i == null) return;
  if (items[i].k === 'rename') { const v = await promptSheet({ title: t('rename_course'), value: b.name }); if (v != null) renameBook(b.id, v); }
  else if (await confirmSheet({ title: t('confirm_course', { name: b.name }), ok: t('delete'), danger: true })) { closeBook(); deleteBook(b.id); }
}
async function speedMenu() {
  const rates = [0.6, 0.75, 0.9, 1, 1.15, 1.25, 1.5, 2];
  const i = await menuSheet({ title: t('speed'), items: rates.map(r => ({ label: digits(r) + '×' })), checked: rates.indexOf(Settings.v.rate) });
  if (i != null) Player.setRate(rates[i]);
}
async function sleepMenu() {
  const opts = [{ label: t('sleep_off'), v: null }, { label: t('sleep_min', { n: nf(10) }), v: 10 }, { label: t('sleep_min', { n: nf(20) }), v: 20 },
    { label: t('sleep_min', { n: nf(30) }), v: 30 }, { label: t('sleep_min', { n: nf(60) }), v: 60 }, { label: t('sleep_end'), v: 'end' }];
  const cur = !S.sleep ? 0 : S.sleep.mode === 'end' ? 5 : opts.findIndex(o => o.v === S.sleep.mins);
  const i = await menuSheet({ title: t('sleep_title'), items: opts, checked: cur });
  if (i == null) return;
  Player.setSleep(opts[i].v);
  toast(opts[i].v == null ? t('sleep_cleared') : opts[i].v === 'end' ? t('sleep_end_set') : t('sleep_set', { n: nf(opts[i].v) }));
}
async function markMenu(id) {
  const m = S.marks.find(x => x.id === id);
  if (!m) return;
  const items = [{ k: 'rename', icon: 'edit', label: t('rename') }, { k: 'delete', icon: 'trash', label: t('delete'), danger: true }];
  const i = await menuSheet({ title: ft(m.t), sub: m.note || t('bm_default'), items });
  if (i == null) return;
  if (items[i].k === 'delete') deleteMark(id);
  else { const v = await promptSheet({ title: t('bm_rename'), value: m.note || '' }); if (v != null) { m.note = v.trim(); updateMark(m); } }
}
async function playerMenu() {
  const tr = byId(S.cur);
  if (tr) trackMenu(tr.id);
}

function openBook(id) {
  UI.bookId = id; UI.filter = 'all';
  pushLayer({ type: 'book', close: () => { UI.bookId = null; renderView(false); } });
  renderView(false);
}
function closeBook() { if (UI.bookId) popLayer('book'); }
function setTab(v) {
  if (v === UI.tab && !UI.bookId) { scrollTo({ top: 0, behavior: 'smooth' }); return; }
  UI.tab = v;
  if (UI.bookId) { UI.bookId = null; const i = layers.map(x => x.type).lastIndexOf('book'); if (i >= 0) layers.splice(i, 1); }
  renderTabs(); renderView(false);
}

async function wipeAll() {
  if (!await confirmSheet({ title: t('wipe'), text: t('confirm_wipe'), ok: t('delete'), danger: true })) return;
  Player.stop();
  ['dars.last', 'dars.pos', 'dars.stats'].forEach(k => localStorage.removeItem(k));
  DB.close();
  await new Promise(r => { const q = indexedDB.deleteDatabase('dars'); q.onsuccess = q.onerror = q.onblocked = () => r(); setTimeout(r, 1500); });
  location.reload();
}

function downloadBackup() {
  const blob = new Blob([JSON.stringify(buildBackup(), null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'dars-progress-' + dayKey() + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

/* ---------- actions ---------- */
function rowPlay(id) {
  if (S.cur === id) { Player.toggle(); return; }
  Player.open(id);
}
const ACTIONS = {
  tab: el => setTab(el.dataset.v),
  'open-book': el => openBook(el.dataset.id),
  back: () => closeBook(),
  add: () => addMenu(),
  'book-menu': () => bookMenu(),
  filter: el => { UI.filter = el.dataset.v; renderView(true); },
  'play-row': el => rowPlay(el.dataset.id),
  'toggle-done': el => { const tr = byId(el.dataset.id); if (tr) setDone(tr.id, !tr.done); },
  'track-menu': el => trackMenu(el.dataset.id),
  'play-continue': el => rowPlay(el.dataset.id),
  'mini-open': () => openPlayer(),
  'mini-toggle': () => Player.toggle(),
  'mini-next': () => (Player.neighbour(1) ? Player.next() : Player.seek(0)),
  'p-close': () => closePlayer(),
  'p-menu': () => playerMenu(),
  'p-toggle': () => Player.toggle(),
  'p-prev': () => Player.prev(),
  'p-next': () => Player.next(),
  'p-back': () => Player.skip(-Settings.v.skip),
  'p-fwd': () => Player.skip(Settings.v.skip),
  'p-speed': () => speedMenu(),
  'p-sleep': () => sleepMenu(),
  'p-loop': () => {
    const r = Player.setLoopPoint();
    toast(r === 'a' ? t('loop_set_end') : r === 'b' ? t('loop_on') : t('loop_off'));
    renderChips(); updateTime();
  },
  'p-mark': () => { if (S.cur) { addMark(S.cur, A.currentTime, ''); toast(t('bm_saved')); } },
  'p-done': () => { const tr = byId(S.cur); if (tr) { setDone(tr.id, !tr.done); toast(tr.done ? t('done_toast') : t('undone_toast')); } },
  'mark-seek': el => { const m = S.marks.find(x => x.id === el.dataset.id); if (m) { Player.seek(m.t); Player.play(); } },
  'mark-menu': el => markMenu(el.dataset.id),
  'set-lang': el => { Settings.set('lang', el.dataset.v); applyLang(); renderAll(); },
  'set-theme': el => { Settings.set('theme', el.dataset.v); applyTheme(); renderView(true); },
  toggle: el => { Settings.set(el.dataset.k, !Settings.v[el.dataset.k]); renderView(true); },
  'set-skip': el => { Settings.set('skip', +el.dataset.v); renderView(true); if (S.cur) renderPlayer(); },
  backup: () => downloadBackup(),
  restore: () => restorer.click(),
  wipe: () => wipeAll()
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  if (el.dataset.act === 'mini-open' && e.target.closest('.mb')) return;
  const f = ACTIONS[el.dataset.act];
  if (f) { e.stopPropagation(); f(el); }
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-act]')) { e.preventDefault(); e.target.click(); }
});

/* ---------- events from the engine ---------- */
on('data', () => { renderView(true); renderMini(); renderChips(); });
on('track', () => { renderMini(); renderPlayer(); renderView(true); updatePlayState(); });
on('state', updatePlayState);
on('time', updateTime);
on('sleep', renderChips);
on('rate', renderChips);
on('marks', renderMarks);

function renderAll() {
  renderTabs(); renderView(true); renderMini();
  if (S.cur) renderPlayer();
}

/* ---------- start ---------- */
(async function init() {
  applyLang(); applyTheme();
  initMediaSession();
  try {
    await DB.open();
    await loadAll();
  } catch (e) {
    $('#view').innerHTML = '<p class="note" style="padding:40px 8px">Storage is unavailable in this browser mode. Open Dars in a normal (non-private) tab.</p>';
    return;
  }
  renderTabs();
  renderView(false);
  const c = continueTrack();
  // get the last lesson ready (paused) so Resume is instant and the lock-screen card is correct
  const lastId = localStorage.getItem('dars.last');
  if (lastId && byId(lastId)) await Player.open(lastId, { play: false });
  else renderMini();
  if (c) renderView(true);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
