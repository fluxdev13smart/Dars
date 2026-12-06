/* Dars — core: settings, storage (IndexedDB), library, audio engine, media session */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bus = new EventTarget();
const emit = (n, d) => bus.dispatchEvent(new CustomEvent(n, { detail: d }));
const on = (n, f) => bus.addEventListener(n, f);
const sleepMs = ms => new Promise(r => setTimeout(r, ms));
const COLL = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

/* ---------- settings ---------- */
const DEFAULTS = { lang: 'en', theme: 'dark', autoDone: true, autoNext: true, skip: 15, rewind: true, rate: 1 };
const Settings = {
  v: (() => {
    try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem('dars.settings') || '{}')); }
    catch (e) { return Object.assign({}, DEFAULTS); }
  })(),
  set(k, val) {
    this.v[k] = val;
    try { localStorage.setItem('dars.settings', JSON.stringify(this.v)); } catch (e) {}
  }
};

/* ---------- language ---------- */
const lang = () => Settings.v.lang;
function t(key, vars) {
  let s = (I18N[lang()] && I18N[lang()][key]) || I18N.en[key] || key;
  if (vars) for (const k in vars) s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
  return s;
}
const FA = '۰۱۲۳۴۵۶۷۸۹';
const digits = s => (lang() === 'fa' ? String(s).replace(/\d/g, d => FA[+d]) : String(s));
const nf = n => digits(n);
function ft(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const p = n => String(n).padStart(2, '0');
  return digits(h ? h + ':' + p(m) + ':' + p(s) : m + ':' + p(s));
}
function applyLang() {
  const html = document.documentElement;
  html.lang = lang();
  html.dir = lang() === 'fa' ? 'rtl' : 'ltr';
  document.title = lang() === 'fa' ? 'درس' : 'Dars';
}

/* ---------- theme ---------- */
const THEME_COLORS = { dark: '#0a1215', sand: '#eadbbd', peach: '#fbdcca' };
const lightQuery = matchMedia('(prefers-color-scheme: light)');
function effTheme() {
  const th = Settings.v.theme;
  if (th === 'system') return lightQuery.matches ? 'sand' : 'dark';
  return THEME_COLORS[th] ? th : 'dark';
}
function applyTheme() {
  const e = effTheme();
  document.documentElement.dataset.theme = e;
  const m = $('meta[name=theme-color]');
  if (m) m.content = THEME_COLORS[e];
}
lightQuery.addEventListener('change', () => { if (Settings.v.theme === 'system') applyTheme(); });

/* ---------- IndexedDB ---------- */
const DB = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('dars', 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        d.createObjectStore('books', { keyPath: 'id' });
        d.createObjectStore('tracks', { keyPath: 'id' });
        d.createObjectStore('blobs');
        d.createObjectStore('marks', { keyPath: 'id' });
      };
      r.onsuccess = () => { this.db = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  },
  tx(store, mode, fn) {
    return new Promise((res, rej) => {
      const tx = this.db.transaction(store, mode);
      const os = tx.objectStore(store);
      let out;
      const q = fn(os);
      if (q && 'onsuccess' in q) q.onsuccess = () => { out = q.result; };
      tx.oncomplete = () => res(out);
      tx.onerror = tx.onabort = () => rej(tx.error);
    });
  },
  all: s => DB.tx(s, 'readonly', o => o.getAll()),
  get: (s, k) => DB.tx(s, 'readonly', o => o.get(k)),
  put: (s, v, k) => DB.tx(s, 'readwrite', o => (k === undefined ? o.put(v) : o.put(v, k))),
  del: (s, k) => DB.tx(s, 'readwrite', o => o.delete(k)),
  close() { if (this.db) this.db.close(); }
};

/* ---------- library state ---------- */
const S = { books: [], tracks: [], marks: [], cur: null, playing: false, loop: { a: null, b: null }, sleep: null, seeking: false };

const byId = id => S.tracks.find(x => x.id === id);
const bookById = id => S.books.find(x => x.id === id);
const bookTracks = bid => S.tracks.filter(x => x.bookId === bid).sort((a, b) => COLL.compare(a.file, b.file));
const trackIndex = tr => bookTracks(tr.bookId).findIndex(x => x.id === tr.id) + 1;
/* Lesson number shown on covers: taken from the file names when every file has a distinct number
   ("Lesson 7", "07 - Greetings"), otherwise the position in the list. */
const numCache = {};
function trackNo(tr) {
  const l = bookTracks(tr.bookId), sig = l.map(x => x.file).join('|');
  let c = numCache[tr.bookId];
  if (!c || c.sig !== sig) {
    c = numCache[tr.bookId] = { sig, map: {} };
    const pick = (f, w) => { const m = f.replace(/\.[^.]+$/, '').match(/\d+/g); return m ? parseInt(m[w === 'first' ? 0 : m.length - 1], 10) : null; };
    for (const w of ['first', 'last']) {
      const nums = l.map(x => pick(x.file, w));
      if (nums.every(n => n != null) && new Set(nums).size === nums.length) { l.forEach((x, i) => { c.map[x.id] = nums[i]; }); break; }
    }
  }
  return c.map[tr.id] != null ? c.map[tr.id] : trackIndex(tr);
}
function bookStats(bid) {
  const l = bookTracks(bid);
  const done = l.filter(x => x.done).length;
  let frac = 0;
  l.forEach(x => { frac += x.done ? 1 : (x.dur ? Math.min(1, (x.pos || 0) / x.dur) : 0); });
  return { total: l.length, done, frac: l.length ? frac / l.length : 0 };
}
const coverOpts = tr => {
  const b = bookById(tr.bookId);
  return { seed: b ? b.id : 'x', kind: 'track', num: trackNo(tr), title: tr.title };
};
const bookCoverOpts = b => ({ seed: b.id, kind: 'book', title: b.name });

async function loadAll() {
  [S.books, S.tracks, S.marks] = await Promise.all([DB.all('books'), DB.all('tracks'), DB.all('marks')]);
  // position saved synchronously on pagehide may be newer than the database copy
  try {
    const p = JSON.parse(localStorage.getItem('dars.pos') || 'null');
    const tr = p && byId(p.id);
    if (tr && p.at >= (tr.saved || 0)) tr.pos = p.pos;
  } catch (e) {}
}

/* ---------- listening stats ---------- */
const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const Stats = {
  pending: 0,
  read() { try { return JSON.parse(localStorage.getItem('dars.stats') || '{}'); } catch (e) { return {}; } },
  add(sec) { this.pending += sec; },
  flush() {
    if (!this.pending) return;
    const s = this.read(), k = dayKey();
    s[k] = (s[k] || 0) + this.pending;
    this.pending = 0;
    const keys = Object.keys(s).sort();
    while (keys.length > 90) delete s[keys.shift()];
    try { localStorage.setItem('dars.stats', JSON.stringify(s)); } catch (e) {}
  },
  today() { this.flush(); return Math.round((this.read()[dayKey()] || 0) / 60); },
  streak() {
    this.flush();
    const s = this.read();
    let n = 0;
    const d = new Date();
    if ((s[dayKey(d)] || 0) < 60) d.setDate(d.getDate() - 1);
    while ((s[dayKey(d)] || 0) >= 60) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
};

/* ---------- library operations ---------- */
const cleanTitle = f => f.replace(/\.[^.]+$/, '').replace(/_+/g, ' ').replace(/\s{2,}/g, ' ').trim() || f;

async function addBook(name) {
  const b = { id: uid(), name: name.trim() || t('default_course'), created: Date.now() };
  S.books.push(b);
  await DB.put('books', b);
  return b;
}
async function renameBook(id, name) {
  const b = bookById(id);
  if (!b || !name.trim()) return;
  b.name = name.trim();
  await DB.put('books', b);
  emit('data');
}
async function deleteTrack(id) {
  if (S.cur === id) Player.stop();
  S.tracks = S.tracks.filter(x => x.id !== id);
  const gone = S.marks.filter(m => m.trackId === id);
  S.marks = S.marks.filter(m => m.trackId !== id);
  await DB.del('tracks', id);
  await DB.del('blobs', id);
  for (const m of gone) await DB.del('marks', m.id);
  emit('data');
}
async function deleteBook(id) {
  for (const tr of bookTracks(id)) await deleteTrack(tr.id);
  S.books = S.books.filter(b => b.id !== id);
  await DB.del('books', id);
  emit('data');
}
async function saveTrack(tr) { tr.saved = Date.now(); await DB.put('tracks', tr); }
async function setDone(id, val) {
  const tr = byId(id);
  if (!tr) return;
  tr.done = val;
  if (val && S.cur !== id) tr.pos = 0;
  await saveTrack(tr);
  emit('data');
}
async function resetTrack(id) {
  const tr = byId(id);
  if (!tr) return;
  tr.pos = 0; tr.done = false;
  if (S.cur === id) A.currentTime = 0;
  await saveTrack(tr);
  emit('data');
}
async function moveTrack(id, bookId) {
  const tr = byId(id);
  if (!tr) return;
  tr.bookId = bookId;
  await saveTrack(tr);
  emit('data');
}
async function renameTrack(id, title) {
  const tr = byId(id);
  if (!tr || !title.trim()) return;
  tr.title = title.trim();
  await saveTrack(tr);
  emit('data');
  if (S.cur === id) setMediaSession(tr);
}

function probeDuration(file) {
  return new Promise(res => {
    const a = new Audio();
    const u = URL.createObjectURL(file);
    let fin = false;
    const done = v => { if (fin) return; fin = true; URL.revokeObjectURL(u); a.removeAttribute('src'); res(isFinite(v) && v > 0 ? v : 0); };
    a.preload = 'metadata';
    a.onloadedmetadata = () => done(a.duration);
    a.onerror = () => done(0);
    setTimeout(() => done(a.duration), 5000);
    a.src = u;
  });
}

async function importFiles(files, bookId, onProgress) {
  const have = new Set(bookTracks(bookId).map(x => x.file + '|' + x.size));
  const list = [...files].filter(f => f.type.startsWith('audio/') || /\.(mp3|m4a|aac|wav|ogg|oga|opus|flac|wma|amr|mp4|webm)$/i.test(f.name))
    .sort((a, b) => COLL.compare(a.name, b.name));
  let added = 0, skipped = 0, i = 0;
  for (const f of list) {
    i++;
    if (onProgress) onProgress(i, list.length);
    if (have.has(f.name + '|' + f.size)) { skipped++; continue; }
    const dur = await probeDuration(f);
    const tr = { id: uid(), bookId, title: cleanTitle(f.name), file: f.name, size: f.size, dur, done: false, pos: 0, added: Date.now(), lastPlayed: 0 };
    await DB.put('blobs', f, tr.id);
    await saveTrack(tr);
    S.tracks.push(tr);
    have.add(f.name + '|' + f.size);
    added++;
  }
  emit('data');
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  return { added, skipped, ignored: files.length - list.length };
}

/* ---------- bookmarks ---------- */
const marksFor = id => S.marks.filter(m => m.trackId === id).sort((a, b) => a.t - b.t);
async function addMark(trackId, time, note) {
  const m = { id: uid(), trackId, t: time, note: note || '', created: Date.now() };
  S.marks.push(m);
  await DB.put('marks', m);
  emit('marks');
  return m;
}
async function updateMark(m) { await DB.put('marks', m); emit('marks'); }
async function deleteMark(id) {
  S.marks = S.marks.filter(m => m.id !== id);
  await DB.del('marks', id);
  emit('marks');
}

/* ---------- backup / restore (progress only; audio is never copied) ---------- */
function buildBackup() {
  const key = tr => ({ file: tr.file, size: tr.size });
  return {
    app: 'dars', v: 1, at: new Date().toISOString(),
    tracks: S.tracks.map(tr => Object.assign(key(tr), { course: (bookById(tr.bookId) || {}).name || '', done: !!tr.done, pos: tr.pos || 0 })),
    marks: S.marks.map(m => { const tr = byId(m.trackId); return tr ? Object.assign(key(tr), { t: m.t, note: m.note }) : null; }).filter(Boolean)
  };
}
async function applyBackup(data) {
  if (!data || data.app !== 'dars' || !Array.isArray(data.tracks)) throw new Error('bad');
  let n = 0;
  for (const r of data.tracks) {
    const tr = S.tracks.find(x => x.file === r.file && x.size === r.size);
    if (!tr) continue;
    tr.done = !!r.done; tr.pos = r.pos || 0;
    await saveTrack(tr);
    n++;
  }
  for (const r of data.marks || []) {
    const tr = S.tracks.find(x => x.file === r.file && x.size === r.size);
    if (!tr || S.marks.some(m => m.trackId === tr.id && Math.abs(m.t - r.t) < 0.5)) continue;
    await addMark(tr.id, r.t, r.note);
  }
  emit('data');
  return n;
}

/* ---------- audio engine ---------- */
const A = document.getElementById('audio');
A.preservesPitch = true;
let pendingStart = 0, lastTick = 0, lastSave = 0, lastPos = 0, objectUrl = null;

async function coverPngFor(tr) {
  try { return await Cover.png(coverOpts(tr), 512); } catch (e) { return null; }
}

function setMediaSession(tr) {
  if (!('mediaSession' in navigator) || !tr) return;
  const b = bookById(tr.bookId);
  const base = { title: tr.title, artist: b ? b.name : 'Dars', album: 'Dars' };
  try { navigator.mediaSession.metadata = new MediaMetadata(base); } catch (e) { return; }
  coverPngFor(tr).then(u => {
    if (u && S.cur === tr.id) {
      try { navigator.mediaSession.metadata = new MediaMetadata(Object.assign({}, base, { artwork: [{ src: u, sizes: '512x512', type: 'image/png' }] })); } catch (e) {}
    }
  });
}
function updatePositionState() {
  if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) return;
  if (!isFinite(A.duration) || !A.duration) return;
  try { navigator.mediaSession.setPositionState({ duration: A.duration, playbackRate: A.playbackRate || 1, position: Math.min(A.currentTime, A.duration) }); } catch (e) {}
}
function initMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const set = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch (e) {} };
  set('play', () => Player.play());
  set('pause', () => Player.pause());
  set('previoustrack', () => Player.prev());
  set('nexttrack', () => Player.next());
  set('seekbackward', d => Player.skip(-(d && d.seekOffset || Settings.v.skip)));
  set('seekforward', d => Player.skip(d && d.seekOffset || Settings.v.skip));
  set('seekto', d => { if (d && d.seekTime != null) Player.seek(d.seekTime); });
  set('stop', () => Player.pause());
}

function persistPos(force) {
  const tr = byId(S.cur);
  if (!tr || !isFinite(A.currentTime)) return;
  tr.pos = A.currentTime;
  try { localStorage.setItem('dars.pos', JSON.stringify({ id: tr.id, pos: tr.pos, at: Date.now() })); } catch (e) {}
  if (force) saveTrack(tr);
  Stats.flush();
}

const Player = {
  async open(id, o = {}) {
    const play = o.play !== false;
    const tr = byId(id);
    if (!tr) return;
    if (S.cur && S.cur !== id) persistPos(true);
    const blob = await DB.get('blobs', id);
    if (!blob) { emit('toast', t('err_play')); return; }
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(blob);
    S.cur = id;
    S.loop = { a: null, b: null };
    A.src = objectUrl;
    A.playbackRate = Settings.v.rate || 1;
    let start = o.from != null ? o.from : (tr.pos || 0);
    if (start > 0 && tr.dur && start > tr.dur - 5) start = 0;
    if (o.from == null && start > 10 && Settings.v.rewind) start = Math.max(0, start - 3);
    pendingStart = start;
    tr.lastPlayed = Date.now();
    try { localStorage.setItem('dars.last', id); } catch (e) {}
    saveTrack(tr);
    setMediaSession(tr);
    emit('track');
    if (play) await this.play();
  },
  async play() {
    if (!S.cur) return;
    try { await A.play(); } catch (e) { if (e && e.name !== 'AbortError') emit('toast', t('err_play')); }
  },
  pause() { A.pause(); },
  toggle() { A.paused ? this.play() : this.pause(); },
  seek(sec) {
    if (!isFinite(A.duration)) return;
    A.currentTime = Math.max(0, Math.min(A.duration, sec));
    emit('time');
  },
  skip(d) { this.seek(A.currentTime + d); },
  neighbour(step) {
    const tr = byId(S.cur);
    if (!tr) return null;
    const l = bookTracks(tr.bookId);
    return l[l.findIndex(x => x.id === tr.id) + step] || null;
  },
  next() { const n = this.neighbour(1); if (n) this.open(n.id, { from: 0 }); },
  prev() {
    if (A.currentTime > 3) return this.seek(0);
    const p = this.neighbour(-1);
    if (p) this.open(p.id, { from: 0 }); else this.seek(0);
  },
  stop() {
    A.pause();
    S.cur = null;
    A.removeAttribute('src');
    A.load();
    if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; }
    emit('track');
  },
  setRate(r) {
    Settings.set('rate', r);
    A.playbackRate = r;
    emit('rate');
  },
  setLoopPoint() {
    const cur = A.currentTime;
    if (S.loop.a == null) { S.loop = { a: cur, b: null }; return 'a'; }
    if (S.loop.b == null) {
      if (cur - S.loop.a < 0.8) return 'a';
      S.loop.b = cur;
      A.currentTime = S.loop.a;
      return 'b';
    }
    S.loop = { a: null, b: null };
    return 'off';
  },
  setSleep(v) {
    if (S.sleepTimer) clearTimeout(S.sleepTimer);
    if (v == null) S.sleep = null;
    else if (v === 'end') S.sleep = { mode: 'end' };
    else {
      S.sleep = { mode: 'time', end: Date.now() + v * 60000, mins: v };
      S.sleepTimer = setTimeout(sleepCheck, v * 60000 + 200);
    }
    emit('sleep');
  }
};

function sleepCheck() {
  if (S.sleep && S.sleep.mode === 'time' && Date.now() >= S.sleep.end) {
    S.sleep = null;
    emit('sleep');
    let v = 1;
    const iv = setInterval(() => {
      v -= 0.12;
      try { A.volume = Math.max(0, v); } catch (e) {}
      if (v <= 0) { clearInterval(iv); A.pause(); try { A.volume = 1; } catch (e) {} }
    }, 250);
  }
}

function onTime() {
  const tr = byId(S.cur);
  if (!tr) return;
  const now = performance.now();
  if (S.loop.b != null && A.currentTime >= S.loop.b) A.currentTime = S.loop.a || 0;
  if (!A.paused && lastTick) {
    const dt = (now - lastTick) / 1000;
    if (dt > 0 && dt < 3) Stats.add(dt);
  }
  lastTick = now;
  if (now - lastSave > 2000) {
    lastSave = now;
    persistPos(false);
    if (now - lastPos > 6000) { lastPos = now; saveTrack(tr); }
  }
  sleepCheck();
  emit('time');
}

A.addEventListener('timeupdate', onTime);
A.addEventListener('loadedmetadata', () => {
  const tr = byId(S.cur);
  if (pendingStart > 0) { try { A.currentTime = pendingStart; } catch (e) {} }
  pendingStart = 0;
  if (tr && isFinite(A.duration) && Math.abs((tr.dur || 0) - A.duration) > 1) { tr.dur = A.duration; saveTrack(tr); emit('data'); }
  updatePositionState();
  emit('time');
});
A.addEventListener('play', () => { S.playing = true; lastTick = performance.now(); if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing'; emit('state'); });
A.addEventListener('pause', () => { S.playing = false; lastTick = 0; persistPos(true); if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused'; emit('state'); });
A.addEventListener('seeked', () => { updatePositionState(); emit('time'); });
A.addEventListener('ratechange', updatePositionState);
A.addEventListener('error', () => { if (S.cur) emit('toast', t('err_play')); });
A.addEventListener('ended', () => {
  const tr = byId(S.cur);
  if (!tr) return;
  tr.pos = 0;
  if (Settings.v.autoDone) tr.done = true;
  saveTrack(tr);
  emit('data');
  if (S.sleep && S.sleep.mode === 'end') { S.sleep = null; emit('sleep'); return; }
  if (Settings.v.autoNext) {
    const n = Player.neighbour(1);
    if (n) { Player.open(n.id, { from: 0 }); return; }
  }
});
setInterval(() => { if (!A.paused) updatePositionState(); }, 5000);

document.addEventListener('visibilitychange', () => { if (document.hidden) persistPos(true); });
addEventListener('pagehide', () => persistPos(true));
