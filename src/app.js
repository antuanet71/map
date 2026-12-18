'use strict';
/* Mapa de aula — todo se guarda en este ordenador (IndexedDB). Sin conexiones externas. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3);
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const nameKey = s => norm(s).split(' ').filter(Boolean).sort().join(' ');
const hueOf = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const initials = n => n.trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();

const ICON = {
  help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.4-2.7 4"/><circle cx="12" cy="17.4" r=".6" fill="currentColor"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  upall: '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-4"/><path d="M14 4h6M14 8h6"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  crop: '<svg viewBox="0 0 24 24"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></svg>',
  file: '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><circle cx="12" cy="13" r="2"/><path d="M8.5 18a3.5 3.5 0 0 1 7 0"/></svg>',
  rotL: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/></svg>',
  rotR: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4h-4"/></svg>',
  seat: '<svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="5" rx="1.5"/><path d="M6 16v4M18 16v4"/><circle cx="8.5" cy="6.5" r="2.2"/><circle cx="15.5" cy="6.5" r="2.2"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7c1.6 0 3.1-.4 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/></svg>',
  layout: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12"/></svg>',
  palette: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2s-1-1.5-1-2.5S14 15 15 15h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.1"/><circle cx="10" cy="7" r="1.1"/><circle cx="15" cy="7.5" r="1.1"/></svg>',
  undo: '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  pencil: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  brush: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="15" height="6" rx="2"/><path d="M18 7h3v5h-9v3"/><rect x="10.5" y="15" width="3" height="6" rx="1"/></svg>',
  image: '<svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5.5-5.5 4 4 2.5-2.5L21 19"/></svg>',
  download: '<svg viewBox="0 0 24 24"><path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14"/></svg>',
  share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.5M8.2 13.2l7.6 4.5"/></svg>',
  move: '<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>',
  door: '<svg viewBox="0 0 40 40"><path d="M2 2v36" stroke-width="3"/><path d="M2 38A36 36 0 0 0 38 2" stroke-dasharray="3 3" opacity=".6"/><path d="M2 38L38 2" opacity=".0"/></svg>',
};

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
/* «Pistas»: lo que conviene tener en cuenta al sentar a cada alumno. Nombres y colores editables. */
const PISTA_DEF = {
  apoya: { label: 'Puede apoyar', color: '#4caf7d' },
  necesita: { label: 'Necesita apoyo', color: '#eea43a' },
  suma: { label: 'Buena compañía', color: '#4a8fe0' },
  atencion: { label: 'Mejor cerca del profe', color: '#9b6fd6' },
  distrae: { label: 'Se distrae con facilidad', color: '#6b7486' },
};
const pista = k => {
  if (k.startsWith('c_')) { const c = (S.settings.customPistas || []).find(x => 'c_' + x.id === k); return c || { label: '', color: '#999' }; }
  return { ...PISTA_DEF[k], ...((S.settings.pistas || {})[k] || {}) };
};
const pl = k => pista(k).label;
const customPistas = () => S.settings.customPistas || [];
const allPistaKeys = () => ['apoya', 'necesita', 'suma', 'atencion', 'distrae', ...customPistas().map(c => 'c_' + c.id)];
const studentDots = s => [s.learn, s.coexist, s.distrae ? 'distrae' : '', ...customPistas().filter(c => s.flags?.[c.id]).map(c => 'c_' + c.id)].filter(Boolean);
const LEARN = { get apoya() { return pl('apoya'); }, get necesita() { return pl('necesita'); } };
const COEX = { get suma() { return pl('suma'); }, get atencion() { return pl('atencion'); } };
const insertedRules = new Set();
function applyPistaColors() {
  const root = document.documentElement.style, sheet = document.styleSheets[0];
  for (const k of allPistaKeys()) {
    root.setProperty('--c-' + k, pista(k).color);
    if (k.startsWith('c_') && !insertedRules.has(k)) { try { sheet.insertRule(`.dot.${k}{background:var(--c-${k})}`, sheet.cssRules.length); insertedRules.add(k); } catch { } }
  }
}
const REASONS = ['Hablan mucho', 'No se llevan bien', 'Pierden el tiempo'];
const ACCENTS = [['Lavanda', '#7464e8'], ['Mar', '#2b88b8'], ['Salvia', '#3f8f6e'], ['Coral', '#d9674f'], ['Ciruela', '#a24d8f'], ['Tinta', '#3b4766']];

/* ---------------- almacenamiento local ---------------- */
const DB = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('mapa-de-aula', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => { this.db = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  },
  get(k) {
    return new Promise((res, rej) => {
      if (!this.db) return res(undefined);
      const t = this.db.transaction('kv').objectStore('kv').get(k);
      t.onsuccess = () => res(t.result); t.onerror = () => rej(t.error);
    });
  },
  set(k, v) {
    return new Promise((res, rej) => {
      if (!this.db) return res();
      const tx = this.db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(v, k);
      tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
    });
  },
};

/* ---------------- estado ---------------- */
let S;                       // estado completo
let query = '';
let drawerMode = null;       // {type:'student', id} | {type:'design'} | {type:'theme'}
let drag = null;
let sideTab = 'list';        // list | student | brush
let curStudent = null;
let brush = null;            // 'learn:apoya' | 'coexist:atencion' | 'distrae:1' | 'clear'             // {sid, from}
const undoStack = [];
const photos = new Map();    // nameKey -> {url, base}
let photoDir = null;         // FileSystemDirectoryHandle
let photoState = 'none';     // none | needs-permission | loaded | session

const cls = () => S.classes.find(c => c.id === S.currentClassId) || S.classes[0];
const arr = () => { const c = cls(); return c.arrangements.find(a => a.id === c.currentArrangementId) || c.arrangements[0]; };
const stu = id => cls().students.find(s => s.id === id);

function defaultLayout() { return { orientation: 'vertical', desk: 'start', groupSize: 2, groups: 12, cols: 3, windows: 'a', door: 'front-b' }; }
function newArrangement(name, layout, seats = {}) { return { id: uid(), name, createdAt: Date.now(), layout: JSON.parse(JSON.stringify(layout)), seats: { ...seats } }; }
function newClass(name, names = []) {
  const L = defaultLayout();
  L.groups = Math.max(6, Math.ceil(names.length / L.groupSize) || 12);
  const a = newArrangement(MONTHS[new Date().getMonth()], L);
  return { id: uid(), name, students: names.map(n => newStudent(n)), conflicts: [], arrangements: [a], currentArrangementId: a.id };
}
function newStudent(name) { return { id: uid(), name: name.trim(), learn: '', coexist: '', distrae: false, notes: '' }; }

const DEMO_NAMES = ['Gretchen Bennett', 'LingLing Bouvier', 'Vanessa Doofenshmirtz', 'Rod Flanders', 'Todd Flanders', 'Ferb Fletcher', 'Candace Flynn', 'Phineas Flynn', 'Isabella Garcia-Shapiro', 'Stacy Hirano', 'Calvin Hobbes', 'John Johnny', 'Jeremy Johnson', 'Jessica Lovejoy', 'Sherri Mackleberry', 'Terri Mackleberry', 'Nelson Muntz', 'Poonam Nahasapeema', 'Janey Powell', 'Martin Prince', 'Lisa Simpson', 'Bart Simpson', 'Samantha Stanky', 'Adyson Sweetwater', 'Allison Taylor', 'Baljeet Tjinder', 'Milhouse Van Houten', 'Buford Van Stomm', 'Alex Whitney', 'Ralph Wiggum'];
function demoState() {
  const names = DEMO_NAMES;
  const c = newClass('Clase de ejemplo', names);
  c.demo = true;
  const st = c.students;
  ['apoya', '', '', 'necesita', '', '', 'apoya', '', '', 'necesita', '', '', 'apoya', '', '', 'necesita', '', '', 'apoya'].forEach((v, i) => st[i].learn = v);
  st[1].coexist = 'suma'; st[7].coexist = 'atencion'; st[13].coexist = 'atencion'; st[10].coexist = 'suma'; st[20].coexist = 'suma';
  st[5].distrae = true; st[16].distrae = true;
  c.conflicts = [
    { id: uid(), a: st[7].id, b: st[13].id, reason: 'Hablan mucho' },
    { id: uid(), a: st[3].id, b: st[21].id, reason: 'Pierden el tiempo' },
  ];
  const L = defaultLayout(); L.groups = 15;
  const sep = newArrangement('Septiembre', L);
  sep.createdAt = Date.now() - 86400000 * 85;
  st.forEach((s, i) => { sep.seats[`${Math.floor(i / 2)}-${i % 2}`] = s.id; });
  const nov = newArrangement('Noviembre', L);
  const order = [4, 9, 0, 15, 11, 2, 18, 3, 6, 22, 1, 19, 12, 8, 23, 17, 26, 13, 28, 5, 24, 10];
  order.forEach((si, k) => { nov.seats[`${Math.floor(k / 2)}-${k % 2}`] = st[si].id; });
  c.arrangements = [sep, nov];
  c.currentArrangementId = nov.id;
  return { version: 1, currentClassId: c.id, settings: { accent: ACCENTS[0][1], size: 'm', showTags: true }, classes: [c] };
}

let saveT;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => DB.set('state', S).catch(() => toast('No he podido guardar. Revisa el espacio del navegador.', 'warn')), 200);
}
function snapshot() { undoStack.push(JSON.stringify(S)); if (undoStack.length > 50) undoStack.shift(); $('#undoBtn').disabled = false; }
function undo() {
  if (!undoStack.length) return;
  S = JSON.parse(undoStack.pop());
  $('#undoBtn').disabled = !undoStack.length;
  save(); render(); renderDrawer(); toast('Deshecho');
}
function commit() { save(); render(); renderDrawer(); }

/* ---------------- utilidades de asientos ---------------- */
/* mesas: las de la cuadrícula se numeran 0..groups-1; las sueltas (colocadas a mano) tienen clave 'x<id>' */
const extrasOf = L => L.extras || [];
const allGroups = L => [...Array.from({ length: L.groups }, (_, g) => g), ...extrasOf(L).map(e => 'x' + e.id)];
const gsize = (L, g) => typeof g === 'string' ? (extrasOf(L).find(e => 'x' + e.id === g)?.size || 0) : L.groupSize;
const seatIds = L => allGroups(L).flatMap(g => Array.from({ length: gsize(L, g) }, (_, i) => g + '-' + i));
const groupOf = k => { const g = k.split('-')[0]; return g[0] === 'x' ? g : +g; };
/* orden visual de las mesas (se puede cambiar arrastrándolas; las demás se apartan) */
function orderOf(L) {
  const all = allGroups(L), set = new Set(all.map(String));
  const kept = (L.order || []).filter(k => set.has(String(k)));
  const seen = new Set(kept.map(String));
  return [...kept, ...all.filter(k => !seen.has(String(k)))];
}
/* filas de mesas (de la pizarra hacia el fondo). Cada fila puede tener distinto número de mesas */
function rowsOf(L) {
  const all = allGroups(L).map(String), set = new Set(all);
  let rows;
  if (L.rows) {
    const seen = new Set();
    rows = L.rows.map(r => r.map(String).filter(k => set.has(k) && !seen.has(k) && seen.add(k))).filter(r => r.length);
    const missing = all.filter(k => !seen.has(k));
    for (const k of missing) { const last = rows[rows.length - 1]; if (last && last.length < L.cols) last.push(k); else rows.push([k]); }
  } else {
    const ord = orderOf(L).map(String); rows = [];
    for (let i = 0; i < ord.length; i += L.cols) rows.push(ord.slice(i, i + L.cols));
  }
  return rows;
}
const keyBack = k => k[0] === 'x' ? k : +k;
const groupLabel = (L, g) => typeof g === 'string' ? `Mesa ${L.groups + extrasOf(L).findIndex(e => 'x' + e.id === g) + 1}` : `Mesa ${g + 1}`;
const seatOf = (a, sid) => { for (const k in a.seats) if (a.seats[k] === sid) return k; return null; };
const members = (a, g) => { const r = []; for (let i = 0; i < gsize(a.layout, g); i++) { const s = a.seats[g + '-' + i]; if (s) r.push(s); } return r; };
const sameShape = (x, y) => x.groupSize === y.groupSize && x.groups === y.groups;
const conflictBetween = (a, b) => cls().conflicts.find(c => (c.a === a && c.b === b) || (c.a === b && c.b === a));

function nameParts(s) {
  if (s.first !== undefined) return { first: s.first || '', last: s.last || '' };
  const t = s.name.trim().split(/\s+/);
  const n = t.length >= 4 ? t.length - 2 : 1;
  return { first: t.slice(0, n).join(' '), last: t.slice(n).join(' ') };
}
function shortName(id) {
  const s = typeof id === 'string' ? stu(id) : id; if (!s) return '';
  const np = nameParts(s), first = np.first.split(' ')[0] || np.last;
  const dup = cls().students.some(o => o.id !== s.id && nameParts(o).first.split(' ')[0] === first);
  return dup && np.last ? `${first} ${np.last.replace(/^(de |del |la |los |las )+/i, '').slice(0, 2)}.` : first;
}

/* paredes con ventanas: 'a' izquierda, 'b' derecha, 'k' fondo · se guarda como 'a,k' (antes: 'a' | 'b' | 'both' | 'none') */
function winSet(L) { const w = L.windows || 'none'; return new Set(w === 'both' ? ['a', 'b'] : w === 'none' ? [] : w.split(',').filter(Boolean)); }
const winStr = set => set.size ? ['a', 'b', 'k'].filter(x => set.has(x)).join(',') : 'none';
/* posición de una mesa respecto a paredes, ventanas y puerta */
function spot(L, g) {
  const rows = rowsOf(L), key = String(g);
  let r = rows.findIndex(row => row.includes(key)); if (r < 0) r = 0;
  const row = rows[r] || [], c = row.indexOf(key);
  const nearA = c === 0, nearB = c === row.length - 1, front = r === 0, back = r === rows.length - 1;
  const ws = winSet(L), win = (ws.has('a') && nearA) || (ws.has('b') && nearB) || (ws.has('k') && back);
  let door = false;
  if (L.door && L.door !== 'none') {
    const [end, side] = L.door.split('-');
    door = (end === 'front' ? front : back) && (side === 'a' ? nearA : nearB);
  }
  return { win, door, front, back };
}

/* ---------------- pistas al colocar ---------------- */
function hintsFor(sid, seatKey) {
  const c = cls(), a = arr(), g = groupOf(seatKey), s = stu(sid), out = [];
  const displaced = a.seats[seatKey];
  const mates = members(a, g).filter(x => x !== sid && x !== displaced);
  for (const m of mates) {
    const cf = conflictBetween(sid, m);
    if (cf) out.push(['warn', `Mejor lejos de ${shortName(m)}${cf.reason ? ' · ' + cf.reason.toLowerCase() : ''}`]);
  }
  const sp = spot(a.layout, g);
  if (s.distrae && S.settings.showTags) {
    if (sp.win) out.push(['warn', `Junto a la ventana · ${pl('distrae').toLowerCase()}`]);
    if (sp.door) out.push(['warn', `Junto a la puerta · ${pl('distrae').toLowerCase()}`]);
    if (sp.front && !sp.win && !sp.door) out.push(['good', 'Cerca de la pizarra, buen sitio para concentrarse']);
  }
  for (const o of [...c.arrangements].sort((x, y) => x.createdAt - y.createdAt)) {
    if (o.id === a.id) continue;
    if (sameShape(o.layout, a.layout) && o.seats[seatKey] === sid) out.push(['info', `Ya se sentó aquí en ${o.name}`]);
    const os = seatOf(o, sid);
    if (os) {
      const shared = mates.filter(m => members(o, groupOf(os)).includes(m));
      if (shared.length) out.push(['info', `Ya compartió mesa con ${shared.map(shortName).join(' y ')} en ${o.name}`]);
    }
  }
  if (S.settings.showTags) {
    const all = [...mates, sid].map(stu);
    const need = all.filter(x => x.learn === 'necesita').length, help = all.filter(x => x.learn === 'apoya').length;
    if (all.length > 1 && need && help && (s.learn === 'apoya' || s.learn === 'necesita')) out.push(['good', 'Buena pareja de apoyo']);
    else if (need >= 2 && !help) out.push(['soft', 'En esta mesa nadie hace de apoyo']);
    if (all.filter(x => x.coexist === 'atencion').length >= 2) out.push(['soft', 'Coinciden dos alumnos que requieren atención']);
  }
  if (!out.length) out.push(['ok', `Sitio nuevo para ${shortName(sid)}`]);
  return out;
}

function groupIssues(a, g) {
  const m = members(a, g), out = [];
  for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) {
    const cf = conflictBetween(m[i], m[j]);
    if (cf) out.push(`${shortName(m[i])} y ${shortName(m[j])}: mejor separados${cf.reason ? ' (' + cf.reason.toLowerCase() + ')' : ''}`);
  }
  if (S.settings.showTags) {
    const sp = spot(a.layout, g);
    for (const id of m) {
      const s = stu(id);
      if (s && s.distrae && (sp.win || sp.door)) out.push(`${shortName(id)} se distrae y está junto a ${sp.win ? 'la ventana' : 'la puerta'}`);
    }
  }
  return out;
}

/* ---------------- render ---------------- */
function avatarHTML(s, extraDots = true) {
  const p = photoFor(s);
  const dots = extraDots ? studentDots(s).map(d => `<i class="dot ${d}"></i>`).join('') : '';
  const cr = p && s.crop ? ` data-crop="${s.crop.z},${s.crop.x},${s.crop.y}"` : '';
  return `<span class="avatar" data-hue="${hueOf(s.name)}"${cr}>${p ? `<span class="ph"><img src="${p.url}" alt="" draggable="false"></span>` : esc(initials(s.name))}<span class="dots">${dots}</span></span>`;
}
function photoFor(s) { return photos.get(nameKey(s.name)) || (s.photo && (photos.get(orlaKey(s.photo)) || photos.get(photoKey(s.photo)))) || demoToon(s); }
// en la clase de ejemplo, cada alumno lleva su retrato ilustrado
const demoPhotoCache = new Map();
function demoToon(s) {
  const c = cls(); if (!c || !c.demo) return null; const i = DEMO_NAMES.indexOf(s.name); if (i < 0 || !DEMO_PHOTOS[i]) return null;
  if (!demoPhotoCache.has(i)) demoPhotoCache.set(i, { url: DEMO_PHOTOS[i] });
  return demoPhotoCache.get(i);
}
function paintHues(root) {
  $$('[data-hue]', root).forEach(el => {
    el.style.setProperty('--h', el.dataset.hue);
    if (el.dataset.crop) { const [z, x, y] = el.dataset.crop.split(',').map(Number); el.style.setProperty('--cz', z); el.style.setProperty('--cx', x + '%'); el.style.setProperty('--cy', y + '%'); }
  });
}
function openCrop(s) {
  const p = photoFor(s); if (!p) return;
  const cr = { z: 1, x: 0, y: 0, ...(s.crop || {}) };
  modal(`<h3>Encuadrar la foto</h3><p>Arrastra la foto para colocar la cara en el centro y usa la barra para acercar o alejar.</p>
    <div class="cropbox"><span class="avatar big" id="cav"><span class="ph"><img src="${p.url}" alt="" draggable="false"></span></span></div>
    <div class="croprow"><span>Alejar</span><input type="range" id="cz" min="0.5" max="2.5" step="0.01" value="${cr.z}"><span>Acercar</span></div>
    <div class="mactions"><button class="pill ghost" id="creset">Como estaba</button><span class="spacer"></span><button class="pill ghost" data-close>Cancelar</button><button class="pill primary" id="ok">Guardar</button></div>`, card => {
    const av = card.querySelector('#cav');
    const draw = () => { av.style.setProperty('--cz', cr.z); av.style.setProperty('--cx', cr.x + '%'); av.style.setProperty('--cy', cr.y + '%'); card.querySelector('#cz').value = cr.z; };
    draw();
    card.querySelector('#cz').oninput = e => { cr.z = +e.target.value; draw(); };
    av.addEventListener('wheel', e => { e.preventDefault(); cr.z = Math.max(.5, Math.min(2.5, cr.z - e.deltaY * .001)); draw(); }, { passive: false });
    let d = null;
    av.addEventListener('pointerdown', e => { d = { x: e.clientX, y: e.clientY, ox: cr.x, oy: cr.y }; av.setPointerCapture(e.pointerId); av.classList.add('grabbing'); });
    av.addEventListener('pointermove', e => { if (!d) return; const s0 = av.offsetWidth; cr.x = Math.max(-60, Math.min(60, d.ox + (e.clientX - d.x) / s0 * 100)); cr.y = Math.max(-60, Math.min(60, d.oy + (e.clientY - d.y) / s0 * 100)); draw(); });
    const up = () => { d = null; av.classList.remove('grabbing'); };
    av.addEventListener('pointerup', up); av.addEventListener('pointercancel', up);
    card.querySelector('#creset').onclick = () => { cr.z = 1; cr.x = 0; cr.y = 0; draw(); };
    card.querySelector('#ok').onclick = () => {
      snapshot();
      const r2 = v => Math.round(v * 100) / 100;
      if (cr.z === 1 && !cr.x && !cr.y) delete s.crop; else s.crop = { z: r2(cr.z), x: r2(cr.x), y: r2(cr.y) };
      closeModal(); commit(); renderStudentPanel();
    };
  });
}

/* giro de cada mesa: la espiga orienta las mesas hacia la pizarra; además se puede girar a mano */
function deskAngles(L) {
  const out = {}, H = false, TV = S.settings.teacherView !== false;
  rowsOf(L).forEach(row => {
    const n = row.length;
    row.forEach((k, i) => {
      let a = 0;
      if (L.style === 'espiga' && n > 1) {
        const mid = (n - 1) / 2, side = i < mid ? -1 : i > mid ? 1 : 0; // -1 izquierda/arriba, 1 derecha/abajo
        const deg = gsize(L, keyBack(k)) >= 4 ? 25 : 20;
        if (H) a = side * deg;            // pizarra a la izquierda
        else if (TV) a = side * deg;      // pizarra abajo
        else a = -side * deg;             // pizarra arriba
      }
      a += (L.rot && L.rot[k]) || 0;
      a = ((a % 360) + 540) % 360 - 180;
      out[k] = a;
    });
  });
  return out;
}
function rotateDesk(k, d) {
  const L = arr().layout; snapshot();
  L.rot = { ...(L.rot || {}) };
  const v = (L.rot[k] || 0) + d;
  if (v % 360 === 0) delete L.rot[k]; else L.rot[k] = ((v % 360) + 540) % 360 - 180;
  commit();
}

function render() {
  const c = cls(), a = arr(), L = a.layout;
  document.documentElement.style.setProperty('--accent', S.settings.accent);
  applyPistaColors();
  document.documentElement.style.setProperty('--zoom', S.settings.zoom || 1);
  S.settings.teacherView = true;
  document.body.className = `${wiz ? 'wizopen ' : ''}size-l${S.settings.showTags ? '' : ' notags'}${S.settings.shape === 'circle' ? '' : ' sq'}`;

  $('#className').textContent = c.name;
  $('#arrTabs').innerHTML = [...c.arrangements].sort((x, y) => x.createdAt - y.createdAt)
    .map(o => `<button class="tab${o.id === a.id ? ' on' : ''}" data-arr="${o.id}" title="Doble clic para renombrar">${esc(o.name)}</button>`).join('')
    + `<button class="tab add" id="newArrBtn" title="Nueva distribución">${ICON.plus}</button>`;
  $('#addPhotos').classList.toggle('attn', photoState === 'needs-permission');

  // banner
  const banner = $('#banner');
  if (c.demo) {
    banner.innerHTML = `Esta es una clase de ejemplo: toca, arrastra y prueba. <button class="pill" id="tourBtn">Ver recorrido</button>${canInstall() ? `<button class="pill" id="dlBtn">${ICON.download}Instalar la app</button>` : ''}<button class="pill primary" id="startMine">Crear mi clase</button>`;
  } else if (photoState === 'needs-permission') {
    banner.innerHTML = `Tus fotos están guardadas en «${esc(photoDir.name)}». <button class="pill primary" id="reconnect">Mostrar fotos</button>`;
  } else banner.innerHTML = '';
  banner.hidden = !banner.innerHTML;
  $('#installBtn').hidden = !(installEvt && canInstall());
  $('#app').classList.toggle('withbanner', !banner.hidden);

  renderList();

  // aula
  const issuesByGroup = [];
  let groupsHTML = '';
  const angles = deskAngles(L); let plain = false;
  const groupHTML = (g, extraCls = '') => {
    const issues = groupIssues(a, g); issuesByGroup.push(issues);
    const size = gsize(L, g);
    let seats = '';
    for (let i = 0; i < size; i++) {
      const k = g + '-' + i, sid = a.seats[k], s = sid && stu(sid);
      seats += s
        ? `<div class="seat filled" data-seat="${k}" data-sid="${s.id}" draggable="${brush ? 'false' : 'true'}" title="${esc(s.name)}">${avatarHTML(s)}<button class="xback" title="Devolver a la lista">${ICON.back}</button><span class="sname">${esc(shortName(s))}</span></div>`
        : `<div class="seat empty" data-seat="${k}"><span class="avatar">${ICON.plus}</span><span class="sname"></span></div>`;
    }
    const tools = `<span class="xhandle" title="Arrastra la mesa para cambiarla de sitio">${ICON.move}</span><span class="xrot" title="Arrastra para girar la mesa · doble clic: enderezar">${ICON.rotR}</span><button class="xdel" title="Quitar esta mesa">${ICON.trash}</button>`;
    const ang = plain ? 0 : (angles[String(g)] || 0);
    const side = !plain && L.style === 'espiga' && size >= 4 ? ' sided' : '';
    return `<div class="group gs-${size}${side}${extraCls}${issues.length ? ' warn' : ''}${ang ? ' rot' : ''}" data-g="${g}"${ang ? ` data-ang="${ang}"` : ''}><div class="table"><i class="dv"></i><i class="dh"></i><i class="dc"></i></div>${issues.length ? `<span class="gflag" title="${esc(issues.join('\n'))}">!</span>` : ''}${tools}${seats}</div>`;
  };
  const paintRoom = () => {
  groupsHTML = rowsOf(L).map((row, r) => `<div class="grow" data-r="${r}">${row.map(k => groupHTML(keyBack(k), k[0] === 'x' ? ' xgroup' : '')).join('')}</div>`).join('');
  const deskLabel = 'Mesa del profesor';
  const TV = S.settings.teacherView !== false;
  $('#stage').innerHTML = `<div class="fit" id="fit"><div class="room vertical shape-${L.orientation === 'horizontal' ? 'h' : L.orientation === 'square' ? 'q' : 'v'}${TV ? ' tv' : ''}${L.style === 'espiga' ? ' espiga' : ''}${Object.values(angles).some(Boolean) ? ' rotated' : ''}" id="room">
      <div class="front d-${L.desk}"><div class="board"></div><div class="tdesk">${deskLabel}</div></div>
      <div class="groups" id="groups">${groupsHTML}</div>
    </div></div>`;
  };
  // con espiga o mesas giradas, el aula conserva el tamaño y la forma que tiene en filas
  let lock = null;
  if (L.style === 'espiga' || Object.values(angles).some(Boolean)) {
    plain = true; paintRoom(); shapeRoom(L); lock = [$('#room').offsetWidth, $('#room').offsetHeight]; plain = false;
  }
  paintRoom();
  $$('#groups .group[data-ang]').forEach(el => {
    el.style.setProperty('--rot', el.dataset.ang + 'deg');
    // reserva el hueco que ocupa la mesa girada para que no pise a las vecinas
    const r = el.dataset.ang * Math.PI / 180, c = Math.abs(Math.cos(r)), sn = Math.abs(Math.sin(r)), w = el.offsetWidth, h = el.offsetHeight;
    el.style.margin = `${Math.max(0, (w * sn + h * c - h) / 2)}px ${Math.max(0, (w * c + h * sn - w) / 2)}px`;
  });
  // mesas colocadas a mano fuera de las filas (la CSP no deja estilos en el HTML: se ponen aquí)
  for (const [g, o] of Object.entries(L.off || {})) { const el = $(`#groups .group[data-g="${g}"]`); if (el) { el.style.left = (+o[0] || 0) + 'px'; el.style.top = (+o[1] || 0) + 'px'; el.style.zIndex = 2; } }
  groupZoom = 1;
  if (lock) lockRoom(lock); else shapeRoom(L);
  decorateRoom($('#room'), L);
  fitRoom();
  $('#stage').classList.toggle('designing', sideTab === 'design');
  renderRoomTools();
  paintHues($('#stage'));
  paintHues($('#list'));
  $('#undoBtn').disabled = !undoStack.length;
}

let groupZoom = 1;
function lockRoom([lw, lh]) {
  const room = $('#room'), gr = $('#groups');
  const w = room.offsetWidth, h = room.offsetHeight, gw = gr.scrollWidth, gh = gr.offsetHeight;
  const z = Math.min(1, (lw - (w - gw)) / gw, (lh - (h - gh)) / gh);
  if (z < 1) { gr.style.zoom = z; groupZoom = z; }
  room.style.width = lw + 'px'; room.style.height = lh + 'px';
}
function shapeRoom(L) {
  const room = $('#room'); if (!room) return;
  room.style.minWidth = room.style.minHeight = '';
  const w = room.offsetWidth, h = room.offsetHeight;
  if (L.orientation === 'horizontal') { if (w < h * 1.4) room.style.minWidth = Math.ceil(h * 1.4) + 'px'; }
  else if (L.orientation === 'square') { if (h < w) room.style.minHeight = w + 'px'; else room.style.minWidth = h + 'px'; }
  else if (h < w * 1.15) room.style.minHeight = Math.ceil(w * 1.15) + 'px';
}
/* el aula siempre se ve entera: se encoge para caber en el espacio disponible */
let roomScale = 1, viewZoom = 1;
function fitRoom() {
  const st = $('#stage'), room = $('#room'), fit = $('#fit'); if (!room || !fit) return;
  room.style.transform = '';
  const w = room.offsetWidth, h = room.offsetHeight;
  const aw = st.clientWidth - 40, ah = st.clientHeight - 40;
  roomScale = Math.min(1, aw / w, ah / h) * viewZoom;
  room.style.transform = Math.abs(roomScale - 1) > .001 ? `scale(${roomScale})` : '';
  fit.style.width = (w * roomScale) + 'px'; fit.style.height = (h * roomScale) + 'px';
  applyPan();
}
/* el plano se mueve arrastrando el fondo; siempre queda al menos un trozo a la vista */
let panX = 0, panY = 0;
function applyPan() {
  const st = $('#stage'), fit = $('#fit'); if (!st || !fit) return;
  const fw = fit.offsetWidth, fh = fit.offsetHeight, keep = 120;
  const mx = Math.max(0, (st.clientWidth + fw) / 2 - keep), my = Math.max(0, (st.clientHeight + fh) / 2 - keep);
  panX = Math.max(-mx, Math.min(mx, panX)); panY = Math.max(-my, Math.min(my, panY));
  fit.style.transform = `translate(calc(-50% + ${panX}px), calc(-50% + ${panY}px))`;
}
function centerRoom() { panX = panY = 0; applyPan(); }
const seatPx = () => parseFloat(getComputedStyle(document.body).getPropertyValue('--seat')) || 78;
function addExtra(size, rowIndex, afterKey) {
  const a = arr(), L = a.layout;
  const rows = rowsOf(L);
  L.extras = extrasOf(L);
  const e = { id: uid(), size }, key = 'x' + e.id;
  L.extras.push(e);
  // por defecto va al final de la fila del fondo; luego la arrastras entre las mesas que quieras
  const r = rowIndex ?? rows.length - 1;
  const row = rows[r] || (rows[r] = []);
  const at = afterKey != null ? row.indexOf(String(afterKey)) + 1 : row.length;
  row.splice(at, 0, key);
  L.rows = rows;
  return key;
}
function addExtraUI(size) {
  snapshot(); addExtra(size); commit();
  toast('Mesa añadida al fondo. Arrástrala donde quieras.');
}
/* saca a un alumno a una mesa individual junto a la suya */
function seatAlone(sid) {
  const a = arr(), L = a.layout, from = seatOf(a, sid);
  snapshot();
  let r, after;
  if (from) { const g = String(groupOf(from)); const rows = rowsOf(L); r = rows.findIndex(x => x.includes(g)); after = g; }
  const key = addExtra(1, r, after);
  if (from) delete a.seats[from];
  a.seats[key + '-0'] = sid;
  commit();
  toast(`${shortName(sid)} tiene ahora una mesa individual. Puedes moverla arrastrándola.`, '', true);
}
function removeDesk(gs) {
  if (gs[0] === 'x') return removeExtra(gs);
  const a = arr(), L = a.layout, g = +gs;
  if (L.groups <= 1 && !extrasOf(L).length) return toast('El aula necesita al menos una mesa', 'warn');
  snapshot();
  const mapK = k => { if (k[0] === 'x') return k; const n = +k; return n > g ? String(n - 1) : String(n); };
  const freed = [];
  const seats = {};
  for (const [k, sid] of Object.entries(a.seats)) {
    const [gk, i] = k.split('-');
    if (gk === String(g)) { if (sid) freed.push(sid); continue; }
    seats[`${mapK(gk)}-${i}`] = sid;
  }
  a.seats = seats;
  const rows = rowsOf(L).map(r => r.filter(k => k !== String(g)).map(mapK)).filter(r => r.length);
  if (L.rot) { const nr = {}; for (const [k, v] of Object.entries(L.rot)) if (k !== String(g)) nr[mapK(k)] = v; L.rot = nr; }
  if (L.off) { const no = {}; for (const [k, v] of Object.entries(L.off)) if (k !== String(g)) no[mapK(k)] = v; L.off = no; }
  if (L.order) L.order = L.order.map(String).filter(k => k !== String(g)).map(mapK).map(keyBack);
  L.groups -= 1; L.rows = rows;
  commit();
  if (freed.length) setSideTab('list');
  toast(freed.length ? `Mesa quitada · ${freed.map(id => shortName(stu(id))).join(', ')} vuelve${freed.length > 1 ? 'n' : ''} a la lista` : 'Mesa quitada', '', true);
}
function removeExtra(g) {
  const a = arr(), L = a.layout;
  snapshot();
  for (const k of Object.keys(a.seats)) if (groupOf(k) === g) delete a.seats[k];
  L.extras = extrasOf(L).filter(e => 'x' + e.id !== g);
  L.rows = rowsOf(L);
  commit(); toast('Mesa quitada', '', true);
}
function bindRoomDecor() {
  const stage = $('#stage'); let dd = null;
  stage.addEventListener('pointerdown', e => {
    if (sideTab !== 'design' || e.button !== 0) return;
    const d = e.target.closest('.door,.tdesk'); if (!d) return;
    e.preventDefault(); e.stopPropagation();
    const room = $('#room'), L = arr().layout;
    dd = { kind: d.classList.contains('door') ? 'door' : 'desk', room, orig: d.classList.contains('door') ? L.door : L.desk };
    room.setPointerCapture(e.pointerId); document.body.classList.add('noselect');
  }, true);
  stage.addEventListener('pointermove', e => {
    if (!dd) return;
    const L = arr().layout, r = dd.room.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const TV = S.settings.teacherView !== false;
    if (dd.kind === 'door') {
      const v = `${(y > .5) === TV ? 'front' : 'back'}-${x < .5 ? 'a' : 'b'}`;
      if (v !== L.door) { L.door = v; decorateRoom(dd.room, L); }
    } else {
      const v = x < .36 ? 'start' : x > .64 ? 'end' : 'center';
      if (v !== L.desk) { L.desk = v; const f = dd.room.querySelector('.front'); f.className = 'front d-' + v; }
    }
  });
  const end = () => {
    if (!dd) return; const L = arr().layout, k = dd.kind === 'door' ? 'door' : 'desk', v = L[k];
    L[k] = dd.orig; dd = null; document.body.classList.remove('noselect');
    if (v !== L[k]) setLayout({ [k]: v });
  };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('click', e => {
    const h = e.target.closest('.wallhit'); if (!h) return;
    const has = winSet(arr().layout), w = h.dataset.wall; has.has(w) ? has.delete(w) : has.add(w);
    setLayout({ windows: winStr(has) });
  });
}
function bindExtras() {
  let mv = null;
  const stage = $('#stage');
  stage.addEventListener('pointerdown', e => {
    const el = e.target.closest('.group'); if (!el || e.target.closest('.seat.filled,.xdel,.xrot,.xback') || brush || e.button !== 0) return;
    e.preventDefault();
    if (picked) return;
    mv = { el, L: arr().layout, sx: e.clientX, sy: e.clientY, x0: e.clientX, y0: e.clientY, moved: false, pid: e.pointerId, home: el.parentElement, homeNext: el.nextElementSibling, mode: 'free' };
  });
  stage.addEventListener('pointermove', e => {
    if (!mv) return;
    if (!mv.moved && Math.hypot(e.clientX - mv.sx, e.clientY - mv.sy) < 6) return;
    if (!mv.moved) { mv.moved = true; try { mv.el.setPointerCapture(mv.pid); } catch { } mv.el.classList.add('moving'); document.body.classList.add('noselect'); }
    const H = false;
    const follow = () => { mv.el.style.translate = `${(e.clientX - mv.sx) / roomScale / groupZoom}px ${(e.clientY - mv.sy) / roomScale / groupZoom}px`; };
    follow();
    // ¿el ratón está dentro de una fila? entonces la fila se abre para hacerle sitio.
    // Si está fuera de las filas (detrás, en un pasillo…), la mesa va libre y se queda donde la sueltes.
    const rowsEl = $$('#groups .grow');
    let best = null;
    for (const re of rowsEl) {
      const items = [...re.children].filter(x => x !== mv.el); if (!items.length) continue;
      const rs = items.map(x => x.getBoundingClientRect());
      const top = Math.min(...rs.map(r => r.top)), bot = Math.max(...rs.map(r => r.bottom));
      const left = Math.min(...rs.map(r => r.left)), right = Math.max(...rs.map(r => r.right));
      const band = (bot - top) * 0.28;
      const cxs = rs.map(r => r.left + r.width / 2).sort((a, b) => a - b);
      if (cxs.length >= 2 && e.clientY > top + band && e.clientY < bot - band && e.clientX > cxs[0] && e.clientX < cxs[cxs.length - 1]) { best = re; break; }
    }
    if (!best) {
      if (mv.mode !== 'free') {   // vuelve a su sitio y sigue al ratón libre
        const b0 = mv.el.getBoundingClientRect(); mv.el.style.translate = '';
        const c0 = mv.el.getBoundingClientRect();
        mv.home.insertBefore(mv.el, mv.homeNext && mv.homeNext.parentElement === mv.home ? mv.homeNext : null);
        const a0 = mv.el.getBoundingClientRect();
        mv.sx += a0.left - c0.left; mv.sy += a0.top - c0.top; mv.mode = 'free'; follow();
      }
      return;
    }
    mv.mode = 'row';
    const items = [...best.children].filter(x => x !== mv.el);
    let idx = items.findIndex(x => { const r = x.getBoundingClientRect(); return H ? e.clientY < r.top + r.height / 2 : e.clientX < r.left + r.width / 2; });
    if (idx < 0) idx = items.length;
    const ref = items[idx] || null;
    if (mv.el.parentElement === best && mv.el.nextElementSibling === ref) return;
    if (mv.el.parentElement === best && ref === null && best.lastElementChild === mv.el) return;
    const before = mv.el.getBoundingClientRect();
    mv.el.style.translate = '';
    const b0 = mv.el.getBoundingClientRect();
    best.insertBefore(mv.el, ref);
    const a0 = mv.el.getBoundingClientRect();
    mv.sx += a0.left - b0.left; mv.sy += a0.top - b0.top;
    follow();
  });
  stage.addEventListener('pointermove', e => { if (mv) { mv.sxEnd = e.clientX; mv.syEnd = e.clientY; } }, true);
  const end = () => {
    if (!mv) return;
    const m = mv; mv = null;
    m.el.classList.remove('moving'); m.el.style.translate = ''; document.body.classList.remove('noselect');
    if (!m.moved) return;
    snapshot();
    const key = String(m.el.dataset.g);
    m.L.off = { ...(m.L.off || {}) };
    if (m.mode === 'free') {
      const o = m.L.off[key] || [0, 0];
      const dx = (m.sxEnd - m.sx) / roomScale / groupZoom, dy = (m.syEnd - m.sy) / roomScale / groupZoom;
      let nx = o[0] + dx, ny = o[1] + dy;
      const k = roomScale * groupZoom, r0 = m.el.getBoundingClientRect(), DX = m.sxEnd - m.sx, DY = m.syEnd - m.sy;   // dónde ha quedado (el arrastre ya se quitó)
      const me = { left: r0.left + DX, right: r0.right + DX, top: r0.top + DY, width: r0.width, height: r0.height };
      const mcx = me.left + me.width / 2, mcy = me.top + me.height / 2;
      let bx = null, by = null;
      for (const o2 of $$('#groups .group')) {
        if (o2 === m.el) continue;
        const r = o2.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        // columnas: mismo centro o mismo borde izquierdo / derecho
        for (const [mine, theirs] of [[mcx, cx], [me.left, r.left], [me.right, r.right]]) { const d = theirs - mine; if (Math.abs(d) < 18 && (bx === null || Math.abs(d) < Math.abs(bx))) bx = d; }
        const dyc = cy - mcy; if (Math.abs(dyc) < 18 && (by === null || Math.abs(dyc) < Math.abs(by))) by = dyc;
      }
      if (bx !== null) nx += bx / k;
      if (by !== null) ny += by / k;
      // que no se salga del aula
      const rr = $('#room').getBoundingClientRect(), pad = 6;
      const L2 = me.left + (bx || 0), T2 = me.top + (by || 0);
      if (L2 < rr.left + pad) nx += (rr.left + pad - L2) / k;
      if (L2 + me.width > rr.right - pad) nx -= (L2 + me.width - rr.right + pad) / k;
      if (T2 < rr.top + pad) ny += (rr.top + pad - T2) / k;
      if (T2 + me.height > rr.bottom - pad) ny -= (T2 + me.height - rr.bottom + pad) / k;
      m.L.off[key] = [Math.round(nx), Math.round(ny)];
    } else {
      delete m.L.off[key];   // colocada en una fila: vuelve a alinearse con las demás
      m.L.rows = $$('#groups .grow').map(re => [...re.children].map(x => x.dataset.g)).filter(r => r.length);
    }
    if (!Object.keys(m.L.off).length) delete m.L.off;
    commit();
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  // girar arrastrando el asa: ajusta de 5 en 5 grados y se pega a 0, 45, 90…
  let rt = null;
  stage.addEventListener('pointerdown', e => {
    const h = e.target.closest('.xrot'); if (!h || e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const el = h.closest('.group'), key = String(el.dataset.g), L = arr().layout;
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const manual = (L.rot && L.rot[key]) || 0, total = +(el.dataset.ang || 0);
    rt = { el, key, cx, cy, a0: Math.atan2(e.clientY - cy, e.clientX - cx), manual, auto: total - manual, cur: manual };
    h.setPointerCapture(e.pointerId);
    el.classList.add('rotating', 'rot'); document.body.classList.add('noselect');
    rt.badge = document.createElement('span'); rt.badge.className = 'rotbadge'; el.appendChild(rt.badge);
  });
  stage.addEventListener('pointermove', e => {
    if (!rt) return;
    let d = (Math.atan2(e.clientY - rt.cy, e.clientX - rt.cx) - rt.a0) * 180 / Math.PI;
    let tot = rt.auto + rt.manual + d;
    const near = Math.round(tot / 45) * 45;
    tot = Math.abs(tot - near) < 6 ? near : Math.round(tot / 5) * 5;
    tot = ((tot % 360) + 540) % 360 - 180;
    rt.cur = tot - rt.auto;
    rt.el.style.setProperty('--rot', tot + 'deg');
    rt.badge.textContent = (tot > 0 ? '+' : '') + tot + '°';
  });
  const endRot = () => {
    if (!rt) return;
    const { key, cur, manual } = rt; rt.el.classList.remove('rotating'); document.body.classList.remove('noselect'); rt.badge.remove(); rt = null;
    if (Math.round(cur) !== Math.round(manual)) rotateDesk(key, Math.round(cur) - manual); else render();
  };
  stage.addEventListener('pointerup', endRot); stage.addEventListener('pointercancel', endRot);
  stage.addEventListener('dblclick', e => {
    const h = e.target.closest('.xrot'); if (!h) return;
    const key = String(h.closest('.group').dataset.g), m = (arr().layout.rot || {})[key] || 0;
    if (m) rotateDesk(key, -m);
  });
  stage.addEventListener('click', e => { const b = e.target.closest('.xback'); if (b) { e.stopPropagation(); const sid = b.closest('.seat').dataset.sid; place(sid, null); setSideTab('list'); toast(`${shortName(stu(sid))} vuelve a la lista`); } }, true);
  stage.addEventListener('click', e => { const d = e.target.closest('.xdel'); if (d) { e.stopPropagation(); removeDesk(d.closest('.group').dataset.g); } });
}

function decorateRoom(room, L) {
  room.querySelectorAll('.win,.wlabel,.door,.wallhit').forEach(x => x.remove());
  if (sideTab === 'design') [['left', 'a'], ['right', 'b'], ['top', 'k']].forEach(([w, k]) => { const h = document.createElement('div'); h.className = 'wallhit ' + w; h.dataset.wall = k; h.title = 'Poner o quitar ventanas'; room.appendChild(h); });
  const H = false;
  const wallA = H ? 'top' : 'left', wallB = H ? 'bottom' : 'right';
  const addWin = side => {
    const w = document.createElement('div');
    w.className = `win ${side}${H ? '' : ' v'}`; w.title = 'Ventanas';
    room.appendChild(w);
    const lb = document.createElement('span'); lb.className = 'wlabel'; lb.textContent = 'Ventanas';
    if (H || side === 'top' || side === 'bottom') { lb.style.left = '50%'; lb.style.transform = 'translateX(-50%)'; lb.style[side] = '-36px'; w.classList.remove('v'); }
    else { lb.style.top = '50%'; lb.style[side] = '-38px'; lb.style.writingMode = 'vertical-rl'; lb.style.transform = 'translateY(-50%)' + (side === 'left' ? ' rotate(180deg)' : ''); }
    room.appendChild(lb);
  };
  const ws = winSet(L);
  if (ws.has('a')) addWin(wallA);
  if (ws.has('b')) addWin(wallB);
  if (ws.has('k')) addWin('top'); // fondo del aula (la pizarra está abajo)
  if (L.door && L.door !== 'none') {
    const [end, side] = L.door.split('-');
    const wall = side === 'a' ? wallA : wallB;
    const d = document.createElement('div'); d.className = 'door'; d.title = 'Puerta';
    d.innerHTML = '<span>Puerta</span>';
    // la puerta es un hueco marcado en la pared
    const TV = S.settings.teacherView !== false;
    const along = end === 'front' ? (H ? 'left' : TV ? 'bottom' : 'top') : (H ? 'right' : TV ? 'top' : 'bottom');
    const vWall = wall === 'left' || wall === 'right';
    d.classList.add(vWall ? 'vw' : 'hw');
    d.style[along] = '5%';
    d.style[wall] = '-22px';
    room.appendChild(d);
  }
}

function renderList() {
  const c = cls(), a = arr();
  $('#count').textContent = c.students.length;
  const q = norm(query);
  const list = c.students.filter(s => !q || norm(s.name).includes(q)).sort((x, y) => x.name.localeCompare(y.name, 'es', { numeric: true }));
  const free = list.filter(s => !seatOf(a, s.id)), placed = list.filter(s => seatOf(a, s.id));
  const item = s => {
    const k = seatOf(a, s.id);
    return `<div class="stu${k ? ' placed' : ''}" draggable="${brush ? 'false' : 'true'}" data-sid="${s.id}" title="${esc(s.name)}">${avatarHTML(s)}<span class="nm">${esc(shortName(s))}</span></div>`;
  };
  let h = '';
  if (!c.students.length) h = `<div class="startopts"><div class="privnote">${ICON.lock}<div><b>Nombres y fotos se quedan aquí</b><span>Nada se envía por internet. Ni la orla, ni las fotos, ni los nombres.</span></div></div><button class="bigopt" data-add="orla">${ICON.file}<div><b>Orla en PDF o imagen</b><span>Educamos, Alexia, PLC Globaleduca u otra</span></div></button><button class="howto" data-guide>${ICON.help || ''}¿Cómo descargo la orla? (Educamos, Alexia)</button>
    <button class="bigopt" data-add="photos">${ICON.camera}<div><b>Carpeta de fotos</b><span>Una foto por alumno</span></div></button>
    <button class="bigopt" data-add="list">${ICON.plus}<div><b>Escribir la lista</b><span>Sin fotos</span></div></button><button class="howto subtle" data-sample>¿Usas otra plataforma? Ayúdame a añadirla</button></div>`;
  else {
    if (free.length) h += `<div class="sec">Por colocar · ${free.length}</div><div class="tiles">` + free.map(item).join('') + '</div>';
    else if (!q) h += `<div class="sec">Por colocar</div><div class="emptylist">¡Todos tienen sitio! 🎉</div>`;
    if (placed.length) h += `<div class="sec">En su sitio · ${placed.length}</div><div class="tiles">` + placed.map(item).join('') + '</div>';
  }
  $('#list').innerHTML = h;
  $('#blist').innerHTML = h;
  paintHues($('#blist'));
  $('#legend').innerHTML = allPistaKeys().map(k => `<span><i class="dot ${k}"></i>${esc(pl(k))}</span>`).join('');
}

/* ---------------- arrastrar y soltar ---------------- */
function place(sid, seatKey) {
  const a = arr();
  const from = seatOf(a, sid);
  if (from === seatKey) return;
  if (!seatKey && !from) return;
  snapshot();
  if (!seatKey) { delete a.seats[from]; commit(); return; }
  const occupant = a.seats[seatKey];
  if (from) delete a.seats[from];
  a.seats[seatKey] = sid;
  if (occupant && from) a.seats[from] = occupant;
  commit();
  const warns = hintsAfter(sid, seatKey);
  if (warns.length) toast(warns[0], 'warn');
}
function hintsAfter(sid, seatKey) {
  const a = arr(), m = members(a, groupOf(seatKey)).filter(x => x !== sid);
  return m.map(x => conflictBetween(sid, x) && `${shortName(sid)} y ${shortName(x)} mejor separados${conflictBetween(sid, x).reason ? ' · ' + conflictBetween(sid, x).reason.toLowerCase() : ''}`).filter(Boolean);
}

function showHint(el, sid) {
  $('#hint').classList.remove('taghint');
  const k = el.dataset.seat, hs = hintsFor(sid, k), r = el.getBoundingClientRect(), h = $('#hint');
  h.innerHTML = hs.map(([t, txt]) => `<div class="${t}"><i></i><span>${esc(txt)}</span></div>`).join('');
  h.style.left = (r.left + r.width / 2) + 'px';
  h.style.top = r.top + 'px';
  h.hidden = false;
  el.classList.toggle('bad', hs.some(x => x[0] === 'warn'));
}
function hideHint() { $('#hint').hidden = true; }

function bindDnD() {
  document.addEventListener('dragstart', e => {
    const el = e.target.closest?.('[data-sid][draggable]');
    if (!el) return;
    drag = { sid: el.dataset.sid, from: el.dataset.seat || null };
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', drag.sid);
    requestAnimationFrame(() => el.classList.add('dragging'));
  });
  document.addEventListener('dragend', () => {
    drag = null; hideHint();
    $$('.dragging,.over').forEach(x => x.classList.remove('dragging', 'over', 'bad'));
    $('aside.side').classList.remove('dropping');
  });
  const stage = $('#stage');
  stage.addEventListener('dragover', e => {
    const seat = e.target.closest('.seat');
    if (!seat || !drag) return;
    e.preventDefault(); e.dataTransfer.dropEffect = 'move';
    if (!seat.classList.contains('over')) {
      $$('.seat.over').forEach(x => x.classList.remove('over', 'bad'));
      seat.classList.add('over');
      if (seat.dataset.sid !== drag.sid) showHint(seat, drag.sid); else hideHint();
    }
  });
  // al pasar el ratón por un alumno, sus etiquetas
  stage.addEventListener('mouseover', e => {
    if (picked) { const s2 = e.target.closest('.seat'); if (s2 && s2.dataset.sid !== picked && !s2.contains(e.relatedTarget)) { $('#hint').classList.remove('taghint'); showHint(s2, picked); } return; }
    const seat = e.target.closest('.seat.filled');
    if (!seat || drag || brush || !S.settings.showTags || seat.contains(e.relatedTarget)) return;
    const st = stu(seat.dataset.sid); if (!st) return;
    const tags = studentDots(st).map(k => [k, pl(k)]);
    const h = $('#hint'), r = seat.querySelector('.avatar').getBoundingClientRect();
    h.innerHTML = `<div class="hname">${esc(st.name)}</div>` + (tags.length ? tags.map(([c, l]) => `<div><i class="dot ${c}"></i><span>${esc(l)}</span></div>`).join('') : '<div class="hnone">Sin pistas</div>');
    h.style.left = (r.left + r.width / 2) + 'px'; h.style.top = r.top + 'px'; h.hidden = false; h.classList.add('taghint');
  });
  stage.addEventListener('mouseout', e => {
    const seat = e.target.closest('.seat.filled');
    if (seat && !seat.contains(e.relatedTarget) && !drag) { $('#hint').hidden = true; $('#hint').classList.remove('taghint'); }
  });
  stage.addEventListener('dragleave', e => {
    const seat = e.target.closest('.seat');
    if (seat && !seat.contains(e.relatedTarget)) { seat.classList.remove('over', 'bad'); hideHint(); }
  });
  stage.addEventListener('drop', e => {
    const seat = e.target.closest('.seat');
    if (!seat || !drag) return;
    e.preventDefault(); hideHint();
    place(drag.sid, seat.dataset.seat);
  });
  // todo el panel izquierdo recibe a los alumnos que se levantan del aula
  const side = $('aside.side');
  side.addEventListener('dragover', e => { if (drag && drag.from) { e.preventDefault(); side.classList.add('dropping'); } });
  side.addEventListener('dragleave', e => { if (!side.contains(e.relatedTarget)) side.classList.remove('dropping'); });
  side.addEventListener('drop', e => { if (drag && drag.from) { e.preventDefault(); side.classList.remove('dropping'); const sid = drag.sid; place(sid, null); if (sideTab !== 'list') setSideTab('list'); toast(`${shortName(stu(sid))} vuelve a la lista`); } });
}

/* ---------------- colocar automáticamente ---------------- */
function autoPlace(mode) {
  const c = cls(), a = arr(), L = a.layout, ids = seatIds(L);
  const fixed = {};
  if (mode === 'fill') for (const k of ids) if (a.seats[k]) fixed[k] = a.seats[k];
  const taken = new Set(Object.values(fixed));
  const pool = c.students.map(s => s.id).filter(id => !taken.has(id));
  const free = ids.filter(k => !fixed[k]);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const left = Math.max(0, pool.length - free.length);
  const assign = free.map((k, i) => pool[i] || null);
  const prev = c.arrangements.filter(o => o.id !== a.id);
  const together = new Map();
  const pk = (x, y) => x < y ? x + '|' + y : y + '|' + x;
  for (const o of prev) for (const g of allGroups(o.layout)) {
    const m = members(o, g);
    for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) together.set(pk(m[i], m[j]), (together.get(pk(m[i], m[j])) || 0) + 1);
  }
  const prevSeat = new Set();
  for (const o of prev) if (sameShape(o.layout, L)) for (const k in o.seats) prevSeat.add(k + '#' + o.seats[k]);
  const spots = Object.fromEntries(allGroups(L).map(g => [g, spot(L, g)]));
  const byId = new Map(c.students.map(s => [s.id, s]));
  const seatsMap = () => { const m = { ...fixed }; free.forEach((k, i) => { if (assign[i]) m[k] = assign[i]; }); return m; };
  const cost = () => {
    const m = seatsMap(); let t = 0;
    for (const g of allGroups(L)) {
      const gs = gsize(L, g);
      const ms = []; for (let i = 0; i < gs; i++) { const s = m[g + '-' + i]; if (s) ms.push(s); }
      for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
        if (conflictBetween(ms[i], ms[j])) t += 100;
        t += 4 * (together.get(pk(ms[i], ms[j])) || 0);
      }
      const st = ms.map(x => byId.get(x));
      const need = st.filter(x => x.learn === 'necesita').length, help = st.filter(x => x.learn === 'apoya').length;
      if (need && !help) t += 5 * need;
      if (help >= 2 && !need) t += 2;
      const att = st.filter(x => x.coexist === 'atencion').length; if (att >= 2) t += 8 * (att - 1);
      if (spots[g].win || spots[g].door) t += 7 * st.filter(x => x.distrae).length;
      if (ms.length === 1 && gs > 1) t += 2;
    }
    for (const k in m) if (prevSeat.has(k + '#' + m[k])) t += 3;
    return t;
  };
  let cur = cost();
  const n = free.length;
  for (let it = 0; it < 6000 && n > 1; it++) {
    const i = Math.floor(Math.random() * n), j = Math.floor(Math.random() * n);
    if (i === j || (!assign[i] && !assign[j])) continue;
    [assign[i], assign[j]] = [assign[j], assign[i]];
    const nc = cost();
    if (nc <= cur) cur = nc; else [assign[i], assign[j]] = [assign[j], assign[i]];
  }
  snapshot();
  a.seats = seatsMap();
  commit();
  const bad = allGroups(L).map(g => groupIssues(a, g)).flat().length;
  toast(left ? `Faltan ${left} sitios: añade mesas en Diseño del aula` : bad ? 'Hecho. Revisa las mesas marcadas con «!»' : '¡Listo! Todas las mesas están equilibradas ✨', left ? 'warn' : '');
}

/* ---------------- fotos (solo lectura local) ---------------- */
const IMG = /\.(jpe?g|png|webp|gif|avif|bmp)$/i;
async function readDir(handle) {
  clearPhotos();
  const files = [];
  for await (const [name, entry] of handle.entries()) {
    if (entry.kind === 'file' && IMG.test(name)) files.push(await entry.getFile());
  }
  await addPhotos(files);
}
/* ---- nombres a partir del nombre del archivo ----
   "03 - García López, Lucía.jpg" · "Lucía_García_12.png" · "GARCIA LOPEZ LUCIA (2).jpeg" */
const COMMON_FIRST = new Set('lucia hugo martina mateo sofia leo valeria daniel paula alvaro julia manuel emma pablo carla adrian alba diego noa marcos irene bruno lola iker maria jose juan antonio ana laura marta sara elena carmen david javier jorge alejandro sergio carlos miguel angel rafael fernando luis francisco pedro raul ivan ruben oscar victor alberto andres gonzalo jaime nicolas samuel marco gabriel aitana claudia lara olivia chloe ainhoa nerea ines natalia andrea cristina patricia rocio silvia beatriz alicia blanca daniela mia triana vera candela abril jimena carlota celia eva lucas enzo thiago dylan izan gael aaron alex unai eric rodrigo mario oliver liam teo hector joel pau marc pol arnau jan biel nil ona aina mireia nuria montse jordi xavier'.split(' '));
const cap = w => w.split('-').map(x => x ? x[0].toLocaleUpperCase('es') + x.slice(1).toLocaleLowerCase('es') : x).join('-');
const SMALL = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'da', 'van', 'von']);
const prettyWord = (w, i) => (i > 0 && SMALL.has(w.toLowerCase())) ? w.toLowerCase() : cap(w);
function cleanBase(base) {
  return base.replace(/\([^)]*\)/g, ' ').replace(/[_.\-–—]+/g, ' ').replace(/\d+/g, ' ').replace(/\s*,\s*/g, ', ').replace(/\s+/g, ' ').replace(/^[ ,]+|[ ,]+$/g, '').trim();
}
/* order = 'nf' (Nombre Apellidos) o 'af' (Apellidos Nombre). Con coma siempre es "Apellidos, Nombre". */
/* une partículas a la palabra siguiente: "de la Fuente" cuenta como un solo apellido */
function units(clean) {
  const out = []; let buf = [];
  for (const w of clean.split(' ').filter(Boolean)) {
    // un número suelto ("Apellido 1", "Pedro II") va con la palabra anterior
    if (!buf.length && out.length && /^(\d+|[IVX]{1,4})$/.test(w)) { out[out.length - 1] += ' ' + w; continue; }
    buf.push(w);
    if (!SMALL.has(w.toLowerCase())) { out.push(buf.join(' ')); buf = []; }
  }
  if (buf.length) out.push(buf.join(' '));
  return out;
}
/* order = 'nf' (Nombre Apellidos) o 'af' (Apellidos Nombre). Con coma siempre es "Apellidos, Nombre". */
function splitName(clean, order) {
  if (clean.includes(',')) {
    const [last, first] = clean.split(',').map(x => x.trim());
    return { first: first || '', last: last || '', comma: true };
  }
  const t = units(clean);
  if (t.length < 2) return { first: t[0] || '', last: '', comma: false };
  // normalmente hay dos apellidos: con 2 o 3 palabras el nombre es una sola palabra
  const nName = t.length >= 4 ? t.length - 2 : 1;
  return order === 'af'
    ? { last: t.slice(0, t.length - nName).join(' '), first: t.slice(t.length - nName).join(' '), comma: false }
    : { first: t.slice(0, nName).join(' '), last: t.slice(nName).join(' '), comma: false };
}
const fullName = x => [x.first, x.last].filter(Boolean).join(' ').split(/\s+/).filter(Boolean).map(prettyWord).join(' ');
/* adivina el orden de un archivo concreto; null si no está claro */
function detectOrder(clean) {
  if (clean.includes(',')) return 'comma';
  const t = units(clean); if (t.length < 2) return null;
  const a = COMMON_FIRST.has(norm(t[0])), z = COMMON_FIRST.has(norm(t[t.length - 1]));
  return a && !z ? 'nf' : z && !a ? 'af' : null;
}
function guessOrder(cleans) {
  let nf = 0, af = 0;
  for (const c of cleans) { const d = detectOrder(c); if (d === 'nf') nf++; if (d === 'af') af++; }
  return af > nf ? 'af' : 'nf';
}
const photoKey = base => nameKey(cleanBase(base).replace(',', ' '));
/* fotos de la orla: clave con todas las letras y cifras ("Nombre1" ≠ "Nombre2"); el nombre del archivo, en cambio, ignora cifras */
const orlaKey = base => nameKey(base);

/* Reduce cada foto a una miniatura cuadrada (cualquier proporción: 1:1, 4:3, 3:4, 16:9…).
   Recorte centrado; en fotos verticales se sube un poco el encuadre para no cortar la cara. */
const THUMB = 240;
async function makeThumb(file) {
  const key = `thumb5:${file.name}:${file.size}:${file.lastModified}`;
  try { const cached = await DB.get(key); if (cached) return cached; } catch { }
  const blob = await frameImage(file, { keep: file.name.startsWith('orla-') });   // orla: tal cual; resto: cara centrada
  try { await DB.set(key, blob); } catch { }
  return blob;
}
async function addPhotos(files) {
  let i = 0;
  const work = async () => {
    while (i < files.length) {
      const f = files[i++];
      try {
        const blob = await makeThumb(f);
        const base = f.name.replace(/\.[^.]+$/, '');
        photos.set(photoKey(base), { url: URL.createObjectURL(blob), base, clean: cleanBase(base) });
      } catch (err) { console.warn('foto', f.name, err); }
    }
  };
  await Promise.all([work(), work(), work(), work()]);
}
function clearPhotos() { for (const [k, p] of [...photos]) if (!p.pdf) { URL.revokeObjectURL(p.url); photos.delete(k); } }

async function pickPhotoFolder() {
  if (window.showDirectoryPicker) {
    try {
      const h = await window.showDirectoryPicker({ id: 'fotos-alumnos', mode: 'read' });
      photoDir = h; toast('Preparando las fotos…'); await readDir(h);
      try { await DB.set('photoDir', h); } catch { }
      photoState = 'loaded';
      afterPhotos();
    } catch (e) { if (e.name !== 'AbortError') $('#dirInput').click(); }
  } else $('#dirInput').click();
}
async function reconnectPhotos() {
  try {
    if (await photoDir.requestPermission({ mode: 'read' }) === 'granted') { await readDir(photoDir); photoState = 'loaded'; afterPhotos(); }
  } catch { toast('No he podido abrir la carpeta. Elígela de nuevo en Fotos.', 'warn'); }
}
function afterPhotos() {
  render(); renderDrawer();
  const c = cls();
  const matched = c.students.filter(s => photoFor(s)).length;
  toast(c.students.length ? `${photos.size} fotos leídas · ${matched} de ${c.students.length} alumnos con foto` : `${photos.size} fotos leídas`);
  if (orphanPhotos().length && (c.students.length === 0 || matched === 0)) openImport();
}
function orphanPhotos() {
  const known = new Set(cls().students.flatMap(s => [nameKey(s.name), s.photo ? photoKey(s.photo) : '']));
  return [...photos.entries()].filter(([k, p]) => !known.has(k) && !p.pdf).map(([, p]) => p);
}

/* ---------------- asistente: crear la clase paso a paso ---------------- */
let wiz = null;
const WSTEPS = ['Tu aula', 'Tus alumnos', 'Colócalos', 'Pistas'];
function openWizard() {
  if (tour) endTour();
  snapshot();
  const c = newClass('Mi clase', []);
  S.classes = S.classes.filter(x => !x.demo);
  S.classes.push(c); S.currentClassId = c.id;
  c.fresh = true;
  commit(); setSideTab('list');
  toast('Primero, tus alumnos. Luego, el aula.');
}
// clase recién creada: al llegar los primeros alumnos, pongo las mesas justas y paso al aula
function freshDone() {
  const c = cls(); if (!c.fresh || !c.students.length) return;
  delete c.fresh; fitSeatsToClass(); save();
  const L = arr().layout;
  setSideTab('design'); $('#toasts').innerHTML = '';
  toast(`${c.students.length} alumnos · ${L.groups} mesas de ${L.groupSize}. Ahora, cómo es tu aula.`);
}
function openWizardOld(step = 1) {
  if (!wiz) {
    snapshot();
    const prev = S.currentClassId, c = newClass('Mi clase', []);
    S.classes.push(c); S.currentClassId = c.id;
    wiz = { prev, id: c.id, rmdemo: S.classes.some(x => x.demo) };
    commit();
  }
  wiz.step = step; closeDrawer(); drawWizard();
}
function endWizard(cancel) {
  if (!wiz) return;
  if (cancel) { S.classes = S.classes.filter(c => c.id !== wiz.id); S.currentClassId = S.classes.some(c => c.id === wiz.prev) ? wiz.prev : S.classes[0].id; }
  wiz = null; closeModal(); document.body.classList.remove('wizopen'); commit();
}
function drawWizard() {
  if (!wiz) return;
  const c = cls(), L = arr().layout, st = wiz.step, n = c.students.length;
  const head = `<div class="wsteps">${WSTEPS.map((t, i) => `<button class="wstep${i + 1 === st ? ' on' : ''}${i + 1 < st ? ' done' : ''}" data-wgo="${i + 1}"${i + 1 > st ? ' disabled' : ''}><b>${i + 1 < st ? '✓' : i + 1}</b>${t}</button>`).join('')}</div>`;
  const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${L[key] === v ? 'on' : ''}" data-wset="${key}" data-val="${v}">${l}</button>`).join('')}</div>`;
  let body = '', foot = '';
  if (st === 1) {
    body = `<h3>¿Cómo es tu aula?</h3><p>Elige y mira el plano a la izquierda: cambia al momento. Luego podrás retocarlo todo en «Diseño del aula».</p>
      <label class="f">Nombre de la clase<input class="txt" id="wname" value="${esc(c.name)}"></label>
      <h4>Forma del aula</h4><div class="cards two">
        <button class="card${L.orientation !== 'horizontal' ? ' on' : ''}" data-wset="orientation" data-val="vertical">${miniRoom('vertical')}Alargada</button>
        <button class="card${L.orientation === 'horizontal' ? ' on' : ''}" data-wset="orientation" data-val="horizontal">${miniRoom('horizontal')}Ancha</button></div>
      <h4>Cómo se sientan</h4><div class="cards">${[[2, 'Parejas'], [4, 'Grupos de 4'], [5, 'Grupos de 5']].map(([v, l]) => `<button class="card${L.groupSize === v ? ' on' : ''}" data-wset="groupSize" data-val="${v}">${miniGroup(v)}${l}</button>`).join('')}</div>
      <h4>Colocación</h4>${seg('style', [['normal', 'En filas'], ['espiga', 'En espiga']])}
      <h4>Ventanas</h4>${seg('windows', [['none', 'Sin'], ['a', 'Izquierda'], ['b', 'Derecha'], ['both', 'Ambos lados']])}
      <h4>Puerta</h4>${seg('door', [['front-a', 'Delante izq.'], ['front-b', 'Delante dcha.'], ['back-a', 'Fondo izq.'], ['back-b', 'Fondo dcha.']])}
      <h4>Mesa del profesor</h4>${seg('desk', [['start', 'Izquierda'], ['center', 'Centro'], ['end', 'Derecha']])}
      ${wiz.rmdemo ? `<label class="switch">Borrar la clase de ejemplo<input type="checkbox" id="wrm" checked></label>` : ''}`;
    foot = `<button class="pill ghost" id="wcancel">Cancelar</button><span class="spacer"></span><button class="pill primary" id="wnext">Siguiente</button>`;
  } else if (st === 2) {
    body = `<h3>Tus alumnos</h3><p>${n ? `Ya tienes <b>${n} alumnos</b>. Puedes añadir más o seguir.` : 'Elige cómo traerlos. Nada sale de este ordenador.'}</p>
      <button class="bigopt" id="wOrla">${ICON.file}<div><b>Orla en PDF</b><span>Saco las fotos, los nombres y la clase de una vez.</span></div></button>
      <button class="bigopt" id="wFolder">${ICON.camera}<div><b>Carpeta de fotos</b><span>Cada foto con el nombre del alumno: «Lucía García.jpg».</span></div></button>
      <details class="bigopt pastebox"${n ? '' : ''}><summary>${ICON.plus}<div><b>Pegar la lista</b><span>Un alumno por línea, sin fotos.</span></div></summary>
        <textarea class="txt" id="wnames" rows="6" placeholder="Lucía García&#10;Hugo Martínez&#10;…"></textarea><button class="pill" id="wPaste">Añadir a la clase</button></details>`;
    foot = `<button class="pill ghost" data-wgo="1">Atrás</button><span class="spacer"></span><button class="pill primary" id="wnext"${n ? '' : ' disabled'}>Siguiente</button>`;
  } else if (st === 3) {
    const seats = seatIds(L).length, placed = Object.values(arr().seats).filter(Boolean).length;
    body = `<h3>Colócalos</h3><p>He preparado <b>${seats} sitios</b> para tus <b>${n} alumnos</b>.${placed ? ` Ya hay ${placed} sentados.` : ''}</p>
      <button class="bigopt" id="wAuto">${ICON.sparkle}<div><b>Propón tú una colocación</b><span>Reparto a todos y luego muevo lo que quiera arrastrando.</span></div></button>
      <button class="bigopt" id="wHand">${ICON.seat}<div><b>Prefiero sentarlos yo</b><span>Arrastra cada alumno de la lista a su sitio. Para levantarlo, arrástralo de vuelta a la lista o pulsa ↩ sobre su foto.</span></div></button>`;
    foot = `<button class="pill ghost" data-wgo="2">Atrás</button><span class="spacer"></span><button class="pill primary" id="wnext">Siguiente</button>`;
  } else {
    body = `<h3>Añade pistas</h3><p>Las pistas te ayudan a decidir quién se sienta con quién. Son discretas: solo un punto de color sobre la foto.</p>
      <div class="wpistas">${allPistaKeys().map(k => `<span class="tchip"><i class="dot ${k}"></i>${esc(pl(k))}</span>`).join('')}</div>
      <p>Con el <b>Pincel</b> marcas a varios alumnos de una pasada: eliges una pista y vas tocando sus fotos. También puedes ponerlas una a una en la ficha de cada alumno.</p>
      <button class="bigopt" id="wBrush">${ICON.brush || ICON.sparkle}<div><b>Abrir el Pincel</b><span>Empiezo a marcar ahora.</span></div></button>`;
    foot = `<button class="pill ghost" data-wgo="3">Atrás</button><span class="spacer"></span><button class="pill primary" id="wdone">Terminar</button>`;
  }
  modal(`${head}<div class="wbody">${body}</div><div class="mactions">${foot}</div>`, card => {
    const on = (id, f) => { const el = card.querySelector('#' + id); if (el) el.onclick = f; };
    card.onclick = e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.wgo) { wiz.step = +t.dataset.wgo; return drawWizard(); }
      if (t.dataset.wset) { setLayout({ [t.dataset.wset]: /^\d+$/.test(t.dataset.val) ? +t.dataset.val : t.dataset.val }); return drawWizard(); }
    };
    const nm = card.querySelector('#wname'); if (nm) nm.oninput = () => { c.name = nm.value.trim() || 'Mi clase'; save(); $('#className').textContent = c.name; };
    on('wcancel', () => endWizard(true));
    on('wnext', () => {
      if (wiz.step === 1 && card.querySelector('#wrm')?.checked) { S.classes = S.classes.filter(x => !x.demo); wiz.rmdemo = false; if (!S.classes.some(x => x.id === wiz.prev)) wiz.prev = wiz.id; commit(); }
      if (wiz.step === 2) fitSeatsToClass();
      wiz.step++; drawWizard();
    });
    on('wOrla', () => pickOrla());
    on('wFolder', () => { closeModal(); pickPhotoFolder(); });
    on('wPaste', () => {
      const names = card.querySelector('#wnames').value.split(/\n|;/).map(x => x.trim()).filter(Boolean); if (!names.length) return;
      snapshot(); const ex = new Set(c.students.map(s => nameKey(s.name)));
      names.filter(x => !ex.has(nameKey(x))).forEach(x => c.students.push(newStudent(x))); commit();
      fitSeatsToClass(); wiz.step = 3; drawWizard();
    });
    on('wAuto', () => { autoPlace('all'); wiz.step = 4; drawWizard(); });
    on('wHand', () => { setSideTab('list'); wiz.step = 4; drawWizard(); });
    on('wBrush', () => { endWizard(); setSideTab('brush'); });
    on('wdone', () => { endWizard(); toast('¡Clase lista! Todo se guarda solo en este ordenador.'); });
  });
  $('#modal').classList.add('wizard');
  if (!document.body.classList.contains('wizopen')) { document.body.classList.add('wizopen'); fitRoom(); }
}
function fitSeatsToClass() {
  const c = cls(), L = arr().layout, n = c.students.length; if (!n) return;
  const xs = seatIds(L).length - L.groups * L.groupSize;
  const g = Math.max(1, Math.ceil(Math.max(0, n - xs) / L.groupSize));
  if (g !== L.groups) setLayout({ groups: g });
}

/* ---------------- ayuda: manual breve y recorrido con consejos ---------------- */
const TOUR = [
  { sel: '#sidetabs [data-stab="list"]', tab: 'list', t: 'Tus alumnos', d: 'Tráelos de la orla (Educamos, Alexia, PLC Globaleduca…), de una carpeta de fotos o escribiendo la lista. Saco nombres y fotos solo, y pongo las mesas que hacen falta. Al crear tu clase te enseño cómo descargar la orla.' },
  { sel: '#sidetabs [data-stab="design"]', tab: 'design', t: 'Tu aula', d: 'Elige la forma, cuántas mesas por fila y si van en filas o en espiga. La puerta y la mesa del profesor se arrastran; toca una pared para poner ventanas.' },
  { sel: '#stage .seat.filled', t: 'Clic y clic', d: 'Toca a un alumno y después su nuevo sitio. Si está ocupado, se cambian. También puedes arrastrarlo.' },
  { sel: '#stage .seat.filled', t: 'Doble clic: su ficha', d: 'Nombre, pistas, con quién mejor no sentarlo y dónde se ha sentado antes.' },
  { sel: '#autoBtn', tab: 'list', t: 'Colocar ✨', d: 'Propongo una colocación que reparte apoyos, separa a quien no funciona junto y no repite sitios ni compañeros.' },
  { sel: '#sidetabs [data-stab="brush"]', tab: 'brush', t: 'Pistas', d: 'Elige una pista y toca a varios alumnos de una pasada. Son discretas: un punto de color. El ojo las oculta para proyectar.' },
  { sel: '#stage .group', t: 'Mover y girar mesas', d: 'Arrastra una mesa entre otras y la fila se abre. Con el asa de la esquina la giras; con la × la quitas.' },
  { sel: '.zoomctl', t: 'Zoom', d: 'Con la rueda del ratón te acercas al aula. Pulsa el porcentaje para verla entera.' },
  { sel: '#arrTabs', t: 'Distribuciones', d: 'Guarda cada cambio de sitios con su fecha. Te aviso si alguien repite sitio o compañero.' },
  { sel: '#shareBtn', t: 'Imagen del mapa', d: 'Guarda el plano como imagen PNG o PDF, o imprímelo. El archivo se queda en tu ordenador.' },
  { sel: '#privBtn', t: 'Tuya y en tu ordenador', d: 'Nada sale de aquí. Desde este botón puedes instalar la app en tu ordenador y usarla sin internet.' },
  { sel: '#helpBtn', t: 'Siempre a mano', d: 'Pulsa aquí para repetir este recorrido cuando quieras.' }
];
let tour = null;
function startTour() { closeModal(); unpick(); tour = { i: 0 }; tourStep(0); }
function endTour() {
  tour = null; $('#tip').hidden = true; $$('.tipfocus').forEach(x => x.classList.remove('tipfocus'));
  if (!S.settings.tourDone) { S.settings.tourDone = true; save(); }
}
function tourStep(i) {
  if (!tour) return;
  if (i < 0) i = 0;
  if (i >= TOUR.length) return endTour();
  tour.i = i; const st = TOUR[i];
  if (st.tab && sideTab !== st.tab) setSideTab(st.tab);
  setTimeout(placeTip, 60);
}
function placeTip() {
  if (!tour) return;
  const st = TOUR[tour.i], el = $(st.sel), tip = $('#tip');
  $$('.tipfocus').forEach(x => x.classList.remove('tipfocus'));
  if (!el) return tourStep(tour.i + 1);
  el.classList.add('tipfocus');
  tip.innerHTML = `<div class="tipn">${tour.i + 1} de ${TOUR.length}</div><b>${st.t}</b><p>${st.d}</p>
    <div class="tipbar"><button class="linkbtn" id="tipSkip">Saltar</button><span class="spacer"></span>${tour.i ? '<button class="pill ghost" id="tipBack">Atrás</button>' : ''}<button class="pill primary" id="tipNext">${tour.i === TOUR.length - 1 ? 'Empezar' : 'Siguiente'}</button></div>`;
  tip.hidden = false;
  const r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight, W = innerWidth, H = innerHeight;
  let x, y, side;
  if (r.right + tw + 18 < W && r.left < W * .45) { x = r.right + 14; y = r.top + r.height / 2 - th / 2; side = 'l'; }
  else if (r.bottom + th + 18 < H) { x = r.left + r.width / 2 - tw / 2; y = r.bottom + 14; side = 't'; }
  else { x = r.left + r.width / 2 - tw / 2; y = r.top - th - 14; side = 'b'; }
  x = Math.max(12, Math.min(W - tw - 12, x)); y = Math.max(12, Math.min(H - th - 12, y));
  tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.dataset.side = side;
}
function openHelp() {
  const item = (ic, t, d) => `<div class="hitem"><span class="hic">${ICON[ic] || ''}</span><div><b>${t}</b><p>${d}</p></div></div>`;
  modal(`<h3>Cómo funciona</h3><div class="help-list">
    ${item('camera', '1 · Alumnos', 'Sube la orla en PDF (Educamos, Alexia, PLC Globaleduca u otra), una carpeta de fotos («Lucía García.jpg») o escribe la lista. Pongo las mesas justas para todos.')}
    ${item('layout', '2 · Aula', 'Forma (alargada, cuadrada o ancha), mesas de 2, 4 o 5, en filas o en espiga. Añade mesas individuales, dobles o triples y arrástralas donde quieras. Arrastra la puerta y la mesa del profesor; toca una pared para las ventanas.')}
    ${item('seat', 'Colocar', 'Un clic en el alumno y otro en su sitio. Doble clic abre su ficha. ✨ Colocar propone una distribución. «Todos a la lista» levanta a toda la clase.')}
    ${item('brush', '3 · Pistas', 'Elige una pista y toca a los alumnos. En «Editar» cambias nombres y colores o creas pistas nuevas. El ojo las oculta antes de proyectar.')}
    ${item('rotR', 'Mesas', 'Arrastra una mesa entre otras y la fila se abre. Gírala con el asa de su esquina (doble clic la endereza). Quítala con la ×.')}
    ${item('plus', 'Distribuciones', 'Cada cambio puede guardarse con fecha (+ arriba). Al mover a alguien te aviso si ya se sentó ahí o con ese compañero.')}
    ${item('image', 'Imagen del mapa', 'Guarda el plano en PNG o PDF, o imprímelo. Fotos y pistas solo si tú lo eliges.')}
    ${item('lock', 'Privacidad', 'Todo se queda en este ordenador. La app tiene bloqueada cualquier conexión a internet.')}
    <div class="hkeys"><span><kbd>Ctrl</kbd>+<kbd>Z</kbd> deshacer</span><span><kbd>Esc</kbd> soltar</span><span>Rueda: zoom</span></div></div>
    <div class="mactions"><button class="pill" id="hTour">Ver el recorrido</button><button class="pill" id="hOrla">Cómo descargar la orla</button><span class="spacer"></span><button class="pill primary" data-close>Entendido</button></div>`, card => {
    card.classList.add('wide');
    card.querySelector('#hTour').onclick = startTour;
    card.querySelector('#hOrla').onclick = () => openOrlaGuide();
  });
}

const isLocalFile = () => location.protocol === 'file:';
/* instalar como app (PWA): solo desde la web; el service worker guarda la app para usarla sin internet */
let installEvt = null;
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches;
const canInstall = () => !isLocalFile() && !isInstalled();
function setupPWA() {
  if (isLocalFile() || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').catch(() => { });
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; render(); });
  addEventListener('appinstalled', () => { installEvt = null; render(); toast('¡Instalada! Ya la tienes como una app más en tu ordenador.'); });
}
async function installApp() {
  if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice.catch(() => null); if (r && r.outcome === 'accepted') installEvt = null; return; }
  openPrivacy();
}
function installBox() {
  if (isInstalled()) return `<div class="dlbox ok">${ICON.lock}<div><b>Ya está instalada</b><span>La usas como una app más del ordenador. Funciona sin internet.</span></div></div>`;
  if (isLocalFile()) return '';
  const edge = /Edg\//.test(navigator.userAgent);
  return `<div class="dlbox"><div class="dlsteps"><b>Instálala en tu ordenador</b>
      ${installEvt ? `<span>Pulsa «Instalar» y confirma. Aparecerá como una app más, con su icono.</span>`
      : edge ? `<span>En Edge: menú <b>···</b> › <b>Aplicaciones</b> › <b>Instalar este sitio como aplicación</b>.</span>`
      : `<span>En Chrome: pulsa el icono de instalar <b>⊕</b> a la derecha de la barra de direcciones, o menú <b>⋮</b> › <b>Enviar, guardar y compartir</b> › <b>Instalar página como aplicación</b>.</span>`}
      <span>Después se abre desde el escritorio o el menú de inicio y funciona sin internet.</span></div>
      ${installEvt ? `<button class="pill primary" id="doInstall">${ICON.download || ''}Instalar</button>` : ''}</div>`;
}
function openPrivacy() {
  modal(`<div class="privhero">${ICON.lock}</div><h3 class="center">Nada sale de tu ordenador</h3>
    <div class="privlist"><div>✓ Ni nombres ni fotos se envían a ningún sitio.</div><div>✓ La orla se lee aquí mismo, en tu navegador.</div><div>✓ La app tiene bloqueada cualquier conexión a internet.</div><div>✓ Todo se guarda solo en este ordenador.</div></div>
    ${installBox()}
    <div class="mactions"><span class="spacer"></span><button class="pill primary" data-close>Entendido</button></div>`, card => {
    const b = card.querySelector('#doInstall'); if (b) b.onclick = () => { closeModal(); installApp(); };
  });
}

/* ---------------- muestra anónima de otras plataformas ---------------- */
const SAMPLE_EMAIL = 'map@acercate.pro';
const KEEP_WORDS = new Set(('clase materia curso escolar grupo grupos alumno alumna alumnos alumnado orla nombre nombres apellido apellidos tutor tutora fecha página pág de del la las el los y e en evaluación centro colegio instituto unidad nivel etapa eso bachillerato bach primaria infantil fp asignatura área profesor profesora docente listado lista fotos foto fotografías fotografía cuadrante seguimiento académico año primero segundo tercero cuarto quinto sexto 1º 2º 3º 4º 5º 6º informe trimestre').split(' '));
/* Solo se conservan palabras de cabecera completas (3+ letras) dentro de una frase de 2+ palabras.
   Los PDF a veces parten los nombres en trozos («e», «y», «en»…): un trozo suelto nunca se conserva. */
function anonText(t) {
  const phrase = (t.match(/[\p{L}\p{N}º]+/gu) || []).length >= 2;
  const keep = w => phrase && KEEP_WORDS.has(w.toLowerCase()) && (w.length >= 3 || /^\dº$/.test(w));
  return t.replace(/[\p{L}\p{N}º]+/gu, w => keep(w) ? w : w.replace(/\p{Lu}/gu, 'A').replace(/\p{Ll}/gu, 'a').replace(/\p{N}/gu, '9').replace(/[^Aa9]/g, 'a'));
}
async function makeFingerprint(file, platform) {
  const u8 = new Uint8Array(await file.arrayBuffer());
  let data, err = '';
  try { data = await parseOrlaPDF(u8, { trace: true }); } catch (e) { err = String(e && e.message || e); }
  return {
    tipo: 'huella anónima de orla · Mapa de aula',
    nota: 'Sin fotos ni nombres: las letras se cambian por A/a y los números por 9. Solo quedan medidas, tipos de letra y palabras de cabecera.',
    plataforma: platform || '', bytes: u8.length, error: err,
    info: data?.info || null,
    leido: data ? { alumnos: data.students.length, cabecera: data.header.slice(0, 12).map(anonText) } : null,
    paginas: (data?.trace || []).slice(0, 3).map(pg => ({ ...pg, text: pg.text.slice(0, 400).map(r => ({ ...r, s: anonText(r.s) })) })),
    totalPaginas: data?.trace?.length || 0
  };
}
function downloadBlob(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function openSample() {
  const step = (n, t, extra = '') => `<div class="sstep"><span class="gnum">${n}</span><div><b>${t}</b>${extra}</div></div>`;
  modal(`<h3>¿Usas otra plataforma?</h3><p>Ayúdame a que la app lea la orla de tu plataforma (Séneca, Moodle, Alexia…).</p>
    <div class="fields"><input class="txt" id="splat" placeholder="¿Qué plataforma usas?" autofocus></div>
    <div class="ssteps">
      ${step(1, 'Descarga de tu plataforma el PDF con las fotos de tus alumnos')}
      ${step(2, 'Crea la huella anónima', `<span>Un archivo sin fotos ni nombres, hecho aquí mismo.</span><button class="pill" id="sMake">${ICON.file || ''}Elegir el PDF y crear la huella</button><div id="sOut"></div>`)}
      ${step(3, 'Haz capturas de los menús hasta llegar a la orla')}
      ${step(4, 'Envíame la huella y las capturas', SAMPLE_EMAIL ? `<span>Escribe a esta dirección desde tu correo (Gmail, Outlook…) y adjunta el archivo <b>huella-orla….json</b> de tu carpeta Descargas y las capturas.</span>
        <div class="smail"><code id="sAddr">${esc(SAMPLE_EMAIL)}</code><button class="pill" id="sCopy">Copiar la dirección</button><button class="pill ghost" id="sMail">Abrir mi app de correo</button></div>` : '')}
    </div>
    <div class="gwarn"><span class="gnum">!</span><div>Nunca envíes la orla original: lleva <b>fotos y nombres de menores</b>. Solo la huella.</div></div>
    <div class="mactions"><span class="gpriv">${ICON.lock || ''}La orla no sale de tu ordenador</span><span class="spacer"></span><button class="pill primary" data-close>Cerrar</button></div>`, card => {
    card.classList.add('wide');
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/pdf,.pdf';
    inp.onchange = async () => {
      const f = inp.files[0]; inp.value = ''; if (!f) return;
      const out = card.querySelector('#sOut'); out.textContent = 'Creando la huella…';
      const fp = await makeFingerprint(f, card.querySelector('#splat').value.trim());
      const name = 'huella-orla' + (fp.plataforma ? '-' + fp.plataforma.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : '') + '.json';
      downloadBlob(new Blob([JSON.stringify(fp, null, 1)], { type: 'application/json' }), name);
      const pg = fp.paginas[0];
      const lines = [];
      if (pg) for (const r of [...pg.text].filter(r => !r.rot).sort((a, b) => b.y - a.y || a.x - b.x)) { const l = lines.find(l => Math.abs(l.y - r.y) < 2.5); if (l) l.s += r.s; else lines.push({ y: r.y, s: r.s }); }
      const sample = lines.slice(0, 7).map(l => l.s.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
      out.innerHTML = `<div class="sdone">✓ Guardada en Descargas: <b>${esc(name)}</b> · ${fp.totalPaginas} pág. · ${fp.paginas.reduce((n, p) => n + p.images.length, 0)} imágenes</div>${sample ? `<pre class="spre">${esc(sample)}</pre><span class="ssub">Así se ve el texto en la huella: sin nombres.</span>` : ''}`;
    };
    card.querySelector('#sMake').onclick = () => inp.click();
    const copy = card.querySelector('#sCopy');
    if (copy) copy.onclick = async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(SAMPLE_EMAIL); ok = true; } catch { }
      if (!ok) { const r = document.createRange(); r.selectNodeContents(card.querySelector('#sAddr')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); try { ok = document.execCommand('copy'); } catch { } }
      copy.textContent = ok ? '✓ Copiada' : 'Selecciónala y copia';
      setTimeout(() => copy.textContent = 'Copiar la dirección', 2500);
    };
    const mail = card.querySelector('#sMail');
    if (mail) mail.onclick = () => {
      const plat = card.querySelector('#splat').value.trim() || 'mi plataforma';
      const body = `Hola:\n\nUso ${plat} y me gustaría importar su orla en Mapa de aula.\n\nAdjunto:\n- La huella anónima (archivo huella-orla….json, sin fotos ni nombres).\n- Capturas de los menús para llegar a la orla.\n\nPasos en ${plat}:\n1. \n2. \n3. \n\nGracias.`;
      location.href = `mailto:${SAMPLE_EMAIL}?subject=${encodeURIComponent('Orla de muestra: ' + plat)}&body=${encodeURIComponent(body)}`;
    };
  });
}

/* ---------------- tu opinión ----------------
   La app no envía nada: abre en otra pestaña el formulario de acercate.pro y allí se escribe la opinión. */
const FEEDBACK_URL = 'https://acercate.pro/apps/map/opinion/';
function openFeedback() {
  const a = document.createElement('a'); a.href = FEEDBACK_URL; a.target = '_blank'; a.rel = 'noopener noreferrer';
  document.body.appendChild(a); a.click(); a.parentNode.removeChild(a);
}

/* ---------------- orla de Educamos ---------------- */
function openOrlaGuide(plat = 'edu') {
  const step = (n, t) => `<div class="gstep"><span class="gnum">${n}</span><b>${t}</b></div>`;
  const lstep = (n, t, d) => `<div class="glstep"><span class="gnum">${n}</span><div><b>${t}</b>${d ? `<span>${d}</span>` : ''}</div></div>`;
  const edu = `<div class="guide">
      <div class="gcol">${step(1, 'Evaluación › Informes')}<img class="gshot" alt="" src="__IMG_edu1__"><div class="gstep g4">${step(4, 'Descarga el PDF y súbelo aquí')}</div></div>
      <div class="gcol">${step(2, 'Listados · Listado · Orlas de fotografías · PDF')}${step(3, 'Elige clase y materia')}<img class="gshot" alt="" src="__IMG_edu2__">
        <div class="gwarn"><span class="gnum">!</span><div><b>¿Optativa?</b> Marca <b>Clases vinculadas</b> y saldrán juntos los alumnos de varias clases.</div></div></div>
    </div>`;
  const alexia = `<div class="glist">
      ${lstep(1, 'Entra en Alexia', 'Con tu usuario de profesor o administrador, en el portal web de tu centro.')}
      ${lstep(2, 'Gestión › Académico › Grupos', 'O directamente <b>Mis grupos</b> si eres tutor o das clase en ese grupo.')}
      ${lstep(3, 'Elige el grupo', 'Haz clic sobre el curso o grupo del que quieres la orla.')}
      ${lstep(4, 'Imprimir / Informes', 'Dentro de la ficha del grupo, en el icono de la impresora (arriba a la derecha). Elige <b>Orla</b>, <b>Listado con fotos</b> o <b>Ficha fotográfica de alumnos</b>: el nombre depende de tu colegio.')}
      ${lstep(5, 'Exportar o Descargar en PDF', 'Guarda el PDF en tu ordenador y súbelo aquí.')}
    </div>`;
  modal(`<h3>Descarga la orla</h3>
    <div class="seg gplat"><button data-plat="edu">Educamos</button><button data-plat="alexia">Alexia</button></div>
    <div id="gbody"></div>
    <div class="mactions"><span class="gpriv">${ICON.lock || ''}El PDF no sale de tu ordenador</span><span class="spacer"></span><button class="pill ghost" id="gOther">¿Otra plataforma?</button><button class="pill ghost" data-close>Cerrar</button><button class="pill primary" id="gUp">Subir la orla</button></div>`, card => {
    card.classList.add('guidecard');
    const show = k => { card.querySelector('#gbody').innerHTML = k === 'alexia' ? alexia : edu; card.querySelectorAll('[data-plat]').forEach(b => b.classList.toggle('on', b.dataset.plat === k)); };
    card.querySelectorAll('[data-plat]').forEach(b => b.onclick = () => show(b.dataset.plat));
    show(plat);
    card.querySelector('#gUp').onclick = () => { closeModal(); pickOrla(); };
    card.querySelector('#gOther').onclick = openSample;
  });
}
function pickOrla() { $('#pdfInput').click(); }
function splitOrlaName(n) {
  // Educamos: "Apellidos, Nombre" (a veces "Nombre de" → el "de" va con los apellidos)
  const i = n.indexOf(',');
  if (i < 0) { const sp = splitName(n, 'nf'); return { first: fullName({ first: sp.first }), last: fullName({ last: sp.last }) }; }
  let last = n.slice(0, i).trim(), first = n.slice(i + 1).trim();
  const part = /\s+(de la|de los|de las|del|de|da|do|dos|van|von)$/i.exec(first);
  if (part) { first = first.slice(0, part.index).trim(); last = part[1].toLowerCase() + ' ' + last; }
  return { first, last };
}
/* la foto de la orla viene entera pero en el PDF solo se ve una parte (círculo, marco): se recorta esa parte */
async function cropOrlaPhoto(blob, c) {
  const bmp = await createImageBitmap(blob);
  const sx = c.x * bmp.width, sy = c.y * bmp.height, sw = c.w * bmp.width, sh = c.h * bmp.height;
  const k = Math.min(1, 600 / Math.max(sw, sh));
  const cv = document.createElement('canvas'); cv.width = Math.round(sw * k); cv.height = Math.round(sh * k);
  const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(bmp, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
  bmp.close?.();
  return new Promise(r => cv.toBlob(r, 'image/jpeg', 0.92));
}
async function importOrla(file) {
  toast('Leyendo la orla…');
  let data;
  const isImg = /^image\//.test(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
  if (isImg) {
    try {
      const bmp = await createImageBitmap(file);
      const boxes = await detectPortraits(bmp);
      const blobs = boxes.length ? await cropPortraits(bmp, boxes) : [];
      data = { students: blobs.map(b => ({ name: '', jpeg: b })), clase: '', image: true };
    } catch (e) { console.warn(e); return toast('No he podido abrir esa imagen.', 'warn'); }
    if (!data.students.length) return toast('No he encontrado retratos en esa imagen. Prueba con la orla en PDF o con una carpeta de fotos.', 'warn');
  } else {
    try { data = await parseOrlaPDF(new Uint8Array(await file.arrayBuffer())); }
    catch (e) { console.warn(e); return toast('No he podido leer ese PDF. ¿Es una orla con fotos y nombres?', 'warn'); }
  }
  if (!data.students.length) return toast('No he encontrado alumnos con foto en ese PDF. Si es la orla de tu plataforma, ayúdame a añadirla desde «¿Usas otra plataforma?».', 'warn');
  const rows = await Promise.all(data.students.map(async s => {
    const sp = splitOrlaName(s.name);
    let jpeg = s.jpeg;
    if (!jpeg) return { ...sp, group: s.group, num: s.num, file: null, url: '', on: true };   // orla sin fotos: solo nombres
    if (s.crop) try { jpeg = await cropOrlaPhoto(new Blob([s.jpeg], { type: 'image/jpeg' }), s.crop); } catch (e) { console.warn(e); }
    const f = new File([jpeg], `orla-${s.num ?? ''}-${s.name || 'foto'}.jpg`, { type: 'image/jpeg', lastModified: 1 });
    let url = ''; try { url = URL.createObjectURL(await makeThumb(f)); } catch { }
    return { ...sp, group: s.group, num: s.num, file: f, url, on: true };
  }));
  const c0 = cls();
  const suggested = [data.clase, data.materia].filter(Boolean).join(' · ') || 'Mi clase';
  let target = c0.demo || c0.students.length ? 'new' : 'current';
  const demoExists = S.classes.some(c => c.demo);
  const groups = [...new Set(rows.map(r => r.group).filter(Boolean))];
  const noPhotos = !data.image && rows.every(r => !r.file);
  modal(`<h3>Orla de la clase</h3>
    ${data.image ? `<p>He recortado <b>${rows.length} fotos</b> de la imagen. Los nombres de una imagen no los puedo leer sin internet: pégalos aquí en orden (de izquierda a derecha y de arriba abajo), uno por línea, o escríbelos en cada foto.</p>
    <textarea class="txt" id="opaste" rows="4" placeholder="Carlos Méndez\nAndrea Flores\n…"></textarea>
    <div class="note">${ICON.lock}<span>La imagen se ha leído aquí mismo, en este navegador: no se ha enviado a ningún sitio.</span></div>` : `<p>He encontrado <b>${rows.length} alumnos</b>${noPhotos ? '' : ' con su foto'}${data.clase ? ` en «${esc(data.clase)}»` : ''}${data.curso ? ` (${esc(data.curso)})` : ''}${groups.length > 1 ? `, de los grupos ${groups.map(esc).join(' y ')}` : ''}. Revisa los nombres si quieres y listo.</p>${noPhotos ? `<div class="note">${ICON.camera || ''}<span>Este PDF no trae las fotos (solo los huecos). Añado los nombres y luego puedes poner las fotos desde una carpeta con el botón de la cámara.</span></div>` : ''}
    <div class="note">${ICON.lock}<span>El PDF se ha leído aquí mismo, en este navegador: no se ha enviado a ningún sitio. Solo guardo las fotos reducidas en este ordenador.</span></div>`}
    <div class="fields">
      <div class="seg" id="otarget"><button data-t="new">Crear una clase nueva</button><button data-t="current">Añadir a «${esc(c0.name)}»</button></div>
      <label class="f" id="onamef">Nombre de la clase<input class="txt" id="oname" value="${esc(suggested)}"></label>
      ${demoExists ? `<label class="switch" id="ormf">Borrar la clase de ejemplo<input type="checkbox" id="rmdemo" checked></label>` : ''}
      <div class="irows" id="irows">${rows.map((r, i) => `<div class="irow" data-i="${i}">
        <input type="checkbox" class="ion" checked title="Incluir">
        <span class="avatar">${r.url ? `<img src="${r.url}" alt="">` : ''}</span>
        <div class="inames"><div class="ipair"><input class="txt ifirst" value="${esc(r.first)}" placeholder="Nombre">
        <button class="iconbtn iswap" title="Intercambiar nombre y apellidos">⇄</button>
        <input class="txt ilast" value="${esc(r.last)}" placeholder="Apellidos"></div>
        <span class="ifile">${r.num != null ? `Nº ${r.num}` : ''}${r.group ? ` · ${esc(r.group)}` : ''}</span></div></div>`).join('')}</div></div>
    <div class="mactions"><button class="pill ghost" data-close>Cancelar</button><button class="pill primary" id="ok">Añadir ${rows.length} alumnos</button></div>`, card => {
    card.classList.add('wide');
    const drawT = () => {
      $$('#otarget button', card).forEach(b => b.classList.toggle('on', b.dataset.t === target));
      card.querySelector('#onamef').hidden = target !== 'new';
      const rm = card.querySelector('#ormf'); if (rm) rm.hidden = target !== 'new';
    };
    drawT();
    $$('#otarget button', card).forEach(b => b.onclick = () => { target = b.dataset.t; drawT(); });
    const box = card.querySelector('#irows'), cnt = () => rows.filter(r => r.on).length;
    const paste = card.querySelector('#opaste');
    if (paste) paste.addEventListener('input', () => {
      const names = paste.value.split(/\r?\n|\t|;/).map(x => x.replace(/^\s*\d+[.)\-\s]+/, '').trim()).filter(Boolean);
      rows.forEach((r, i) => {
        const sp = names[i] ? splitOrlaName(names[i]) : { first: '', last: '' };
        r.first = sp.first; r.last = sp.last;
        const row = box.querySelector(`.irow[data-i="${i}"]`);
        row.querySelector('.ifirst').value = r.first; row.querySelector('.ilast').value = r.last;
      });
    });
    box.addEventListener('input', e => {
      const row = e.target.closest('.irow'); if (!row || e.target.matches('.ion')) return;
      const r = rows[+row.dataset.i]; r.first = row.querySelector('.ifirst').value; r.last = row.querySelector('.ilast').value;
    });
    box.addEventListener('change', e => {
      if (!e.target.matches('.ion')) return;
      const row = e.target.closest('.irow'); rows[+row.dataset.i].on = e.target.checked; row.classList.toggle('off', !e.target.checked);
      card.querySelector('#ok').textContent = `Añadir ${cnt()} alumnos`;
    });
    box.addEventListener('click', e => {
      const b = e.target.closest('.iswap'); if (!b) return;
      const row = b.closest('.irow'), r = rows[+row.dataset.i];
      [r.first, r.last] = [r.last, r.first];
      row.querySelector('.ifirst').value = r.first; row.querySelector('.ilast').value = r.last;
    });
    card.querySelector('#ok').onclick = async () => {
      snapshot();
      let c = cls();
      if (target === 'new') {
        c = newClass(card.querySelector('#oname').value.trim() || suggested, []);
        if (card.querySelector('#rmdemo')?.checked) S.classes = S.classes.filter(x => !x.demo);
        S.classes.push(c); S.currentClassId = c.id;
      }
      const stored = [];
      let added = 0, matched = 0, dups = 0;
      const seen = new Set();
      for (const [ri, r] of rows.entries()) {
        if (!r.on) continue;
        let first = r.first.trim(), last = r.last.trim();
        if (data.image && !first && !last) { first = 'Alumno'; last = (ri >= 26 ? String.fromCharCode(64 + Math.floor(ri / 26)) : '') + String.fromCharCode(65 + ri % 26); }  // sin números (el nombre de la foto ignora cifras); se renombra luego en la ficha
        // nombres repetidos en la misma orla: cada uno es un alumno distinto → «Andrea Flores B»
        if (seen.has(nameKey(fullName({ first, last })))) { const b0 = last; let k = 1; do last = `${b0} ${String.fromCharCode(65 + k++)}`.trim(); while (seen.has(nameKey(fullName({ first, last }))) && k < 26); dups++; }
        seen.add(nameKey(fullName({ first, last })));
        const name = fullName({ first, last });
        if (!name) continue;
        const base = last ? `${last}, ${first}` : first;
        let blob = null; if (r.file) try { blob = await makeThumb(r.file); } catch { }
        if (blob) { photos.set(orlaKey(base), { url: URL.createObjectURL(blob), base, clean: cleanBase(base), pdf: true }); stored.push({ base, blob, framed: 2, orig: r.file }); }
        let st = c.students.find(s => nameKey(s.name) === nameKey(name));
        if (st) matched++; else { st = newStudent(name); st.first = first; st.last = last; c.students.push(st); added++; }
        if (blob) st.photo = base;
        if (r.group) st.group = r.group;
      }
      try {
        const prev = (await DB.get('pdfPhotos')) || [];
        const keys = new Set(stored.map(x => orlaKey(x.base)));
        await DB.set('pdfPhotos', [...prev.filter(x => !keys.has(orlaKey(x.base))), ...stored]);
      } catch { }
      rows.forEach(r => r.url && URL.revokeObjectURL(r.url));
      const L = arr().layout;
      if (c.students.length > seatIds(L).length) L.groups = Math.ceil((c.students.length - (seatIds(L).length - L.groups * L.groupSize)) / L.groupSize);
      closeModal(); closeDrawer(); commit();
      if (c.name === 'Mi clase') { c.name = suggested; save(); render(); }
      fitSeatsToClass(); setSideTab('list');
      toast(`${added} alumnos añadidos${noPhotos ? '' : ' con su foto'}${matched ? ` · ${matched} ya estaban (les pongo la foto)` : ''}${dups ? ` · ${dups} nombres repetidos llevan una letra (B, C…) para distinguirlos` : ''}. ¡Ya puedes colocarlos!`);
      freshDone();
    };
  });
}
async function loadOrlaPhotos() {
  try {
    const list = (await DB.get('pdfPhotos')) || [];
    let changed = false;
    for (const x of list) if (x.framed !== 2 && (x.orig || !x.framed)) { try { x.blob = await frameImage(x.orig || x.blob, { keep: true }); x.framed = 2; changed = true; } catch { } }
    if (changed) DB.set('pdfPhotos', list).catch(() => { });
    for (const x of list) photos.set(orlaKey(x.base), { url: URL.createObjectURL(x.blob), base: x.base, clean: cleanBase(x.base), pdf: true });
  } catch { }
}

/* ---------------- modales ---------------- */
function modal(html, onMount) {
  const m = $('#modal'), card = $('#mcard'); m.classList.remove('wizard');
  card.innerHTML = html; m.hidden = false; paintHues(card);
  onMount && onMount(card);
  const f = card.querySelector('[autofocus]'); f && setTimeout(() => f.focus(), 30);
}
function closeModal() {
  const m = $('#modal'), wasWiz = m.classList.contains('wizard');
  m.hidden = true; $('#mcard').innerHTML = ''; m.classList.remove('wizard');
  // si se cierra una ventana abierta desde el asistente, el asistente vuelve
  if (wiz && !wasWiz) setTimeout(() => { if (wiz && $('#modal').hidden) drawWizard(); }, 0);
}

function openAddStudents() {
  modal(`<h3>Añadir alumnos</h3><p>Escribe o pega la lista, un alumno por línea. Si sus fotos se llaman igual, aparecerán solas.</p>
    <div class="fields"><textarea class="txt" id="names" rows="9" placeholder="Lucía García&#10;Hugo Martínez&#10;…" autofocus></textarea></div>
    <div class="mactions"><button class="pill ghost" data-close>Cancelar</button><button class="pill primary" id="ok">Añadir</button></div>`, card => {
    card.querySelector('#ok').onclick = () => {
      const names = card.querySelector('#names').value.split(/\n|;/).map(x => x.trim()).filter(Boolean);
      if (!names.length) return closeModal();
      const c = cls(); snapshot();
      const existing = new Set(c.students.map(s => nameKey(s.name)));
      const add = names.filter(n => !existing.has(nameKey(n)));
      add.forEach(n => c.students.push(newStudent(n)));
      closeModal(); commit();
      toast(`${add.length} alumno${add.length === 1 ? '' : 's'} añadido${add.length === 1 ? '' : 's'}${add.length < names.length ? ` · ${names.length - add.length} ya estaban` : ''}`);
      freshDone();
    };
  });
}

function openNewClass(first) {
  const demoExists = S.classes.some(c => c.demo);
  modal(`<h3>${first ? 'Crear mi clase' : 'Nueva clase'}</h3><p>Ponle un nombre y elige la carpeta de fotos: saco los nombres de los archivos. Si lo prefieres, pega la lista.</p>
    <div class="fields"><label class="f">Nombre de la clase<input class="txt" id="cname" placeholder="Ej.: 3º B" autofocus></label>
    <label class="f">O pega los alumnos, uno por línea (opcional)<textarea class="txt" id="names" rows="7" placeholder="Lucía García&#10;Hugo Martínez&#10;…"></textarea></label>
    ${demoExists ? `<label class="switch">Borrar la clase de ejemplo<input type="checkbox" id="rmdemo" checked></label>` : ''}</div>
    <button class="orlabtn" id="fromOrla">${ICON.file}<div><b>Sube la orla en PDF</b><span>Saco las fotos, los nombres y la clase. El PDF no sale de tu ordenador.</span></div></button>
    <div class="mactions"><button class="pill ghost" data-close>Cancelar</button><button class="pill" id="fromPhotos">${ICON.camera}Crear desde fotos</button><button class="pill primary" id="ok">Crear clase</button></div>`, card => {
    card.querySelector('#fromOrla').onclick = () => { closeModal(); pickOrla(); };
    card.querySelector('#fromPhotos').onclick = () => {
      snapshot();
      const c = newClass(card.querySelector('#cname').value.trim() || 'Mi clase', []);
      if (card.querySelector('#rmdemo')?.checked) S.classes = S.classes.filter(x => !x.demo);
      S.classes.push(c); S.currentClassId = c.id;
      closeModal(); closeDrawer(); commit();
      pickPhotoFolder();
    };
    card.querySelector('#ok').onclick = () => {
      const name = card.querySelector('#cname').value.trim() || 'Mi clase';
      const names = card.querySelector('#names').value.split(/\n|;/).map(x => x.trim()).filter(Boolean);
      snapshot();
      const c = newClass(name, names);
      if (card.querySelector('#rmdemo')?.checked) S.classes = S.classes.filter(x => !x.demo);
      S.classes.push(c); S.currentClassId = c.id;
      closeModal(); closeDrawer(); commit();
      toast(names.length ? `Clase creada con ${names.length} alumnos. ¡Arrástralos a sus mesas!` : 'Clase creada. Añade alumnos cuando quieras.');
    };
  });
}

function openClasses() {
  const list = S.classes.map(c => `<div class="citem${c.id === S.currentClassId ? ' on' : ''}"><button class="nm" data-go="${c.id}">${esc(c.name)} <small>· ${c.students.length} alumnos</small></button>
    <button class="iconbtn" data-ren="${c.id}" title="Renombrar">${ICON.pencil}</button>${S.classes.length > 1 ? `<button class="iconbtn danger" data-del="${c.id}" title="Eliminar">${ICON.trash}</button>` : ''}</div>`).join('');
  modal(`<h3>Mis clases</h3><p>Cada clase guarda sus alumnos, sus pistas y su historial.</p><div class="clist">${list}</div>
    <div class="mactions"><button class="pill ghost" data-close>Cerrar</button><button class="pill primary" id="nc">${ICON.plus}Nueva clase</button></div>`, card => {
    card.querySelector('#nc').onclick = () => { closeModal(); openWizard(1); };
    $$('[data-go]', card).forEach(b => b.onclick = () => { S.currentClassId = b.dataset.go; closeModal(); closeDrawer(); commit(); });
    $$('[data-ren]', card).forEach(b => b.onclick = () => askText('Renombrar clase', S.classes.find(c => c.id === b.dataset.ren).name, v => { snapshot(); S.classes.find(c => c.id === b.dataset.ren).name = v; commit(); }));
    $$('[data-del]', card).forEach(b => b.onclick = () => {
      const c = S.classes.find(x => x.id === b.dataset.del);
      confirmBox(`¿Eliminar «${c.name}»?`, 'Se borrarán sus alumnos, pistas e historial. Puedes deshacerlo justo después con ↶.', 'Eliminar', () => {
        snapshot(); S.classes = S.classes.filter(x => x.id !== c.id);
        if (S.currentClassId === c.id) S.currentClassId = S.classes[0].id;
        closeDrawer(); commit();
      });
    });
  });
}

function askText(title, value, cb) {
  modal(`<h3>${esc(title)}</h3><div class="fields"><input class="txt" id="v" value="${esc(value)}" autofocus></div>
    <div class="mactions"><button class="pill ghost" data-close>Cancelar</button><button class="pill primary" id="ok">Guardar</button></div>`, card => {
    const go = () => { const v = card.querySelector('#v').value.trim(); closeModal(); if (v) cb(v); };
    card.querySelector('#ok').onclick = go;
    card.querySelector('#v').onkeydown = e => { if (e.key === 'Enter') go(); };
  });
}
function confirmBox(title, text, btn, cb) {
  modal(`<h3>${esc(title)}</h3><p>${esc(text)}</p><div class="mactions"><button class="pill ghost" data-close>Cancelar</button><button class="pill primary" id="ok">${esc(btn)}</button></div>`,
    card => card.querySelector('#ok').onclick = () => { closeModal(); cb(); });
}

function openNewArrangement() {
  const c = cls();
  let name = MONTHS[new Date().getMonth()];
  if (c.arrangements.some(a => a.name === name)) name += ' (2)';
  let mode = 'copy';
  modal(`<h3>Nueva distribución</h3><p>La actual se queda guardada en el historial, para que puedas ver quién se sentó dónde.</p>
    <div class="fields"><label class="f">Nombre<input class="txt" id="v" value="${esc(name)}" autofocus></label>
    <button class="option on" data-m="copy"><div><b>Partir de «${esc(arr().name)}»</b><span>Copio la colocación actual y la vas cambiando.</span></div></button>
    <button class="option" data-m="empty"><div><b>Aula vacía</b><span>Mismas mesas, todos los alumnos vuelven a la lista.</span></div></button>
    <button class="option" data-m="auto"><div><b>Proponer una nueva ✨</b><span>Coloco a todos evitando repetir sitio y compañeros.</span></div></button></div>
    <div class="mactions"><button class="pill ghost" data-close>Cancelar</button><button class="pill primary" id="ok">Crear</button></div>`, card => {
    $$('.option', card).forEach(o => o.onclick = () => { mode = o.dataset.m; $$('.option', card).forEach(x => x.classList.toggle('on', x === o)); });
    card.querySelector('#ok').onclick = () => {
      const v = card.querySelector('#v').value.trim() || name;
      snapshot();
      const a = newArrangement(v, arr().layout, mode === 'copy' ? arr().seats : {});
      c.arrangements.push(a); c.currentArrangementId = a.id;
      closeModal(); commit();
      if (mode === 'auto') { undoStack.pop(); autoPlace('all'); }
    };
  });
}
function openEditArrangement(id) {
  const c = cls(), a = c.arrangements.find(x => x.id === id);
  const d = new Date(a.createdAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  modal(`<h3>Distribución «${esc(a.name)}»</h3><p>Creada el ${d}.</p>
    <div class="fields"><label class="f">Nombre<input class="txt" id="v" value="${esc(a.name)}" autofocus></label></div>
    <div class="mactions">${c.arrangements.length > 1 ? `<button class="pill ghost danger" id="del">${ICON.trash}Eliminar</button><span class="spacer"></span>` : ''}<button class="pill ghost" data-close>Cancelar</button><button class="pill primary" id="ok">Guardar</button></div>`, card => {
    card.querySelector('#ok').onclick = () => { snapshot(); a.name = card.querySelector('#v').value.trim() || a.name; closeModal(); commit(); };
    const del = card.querySelector('#del');
    if (del) del.onclick = () => {
      snapshot(); c.arrangements = c.arrangements.filter(x => x.id !== id);
      if (c.currentArrangementId === id) c.currentArrangementId = c.arrangements[c.arrangements.length - 1].id;
      closeModal(); commit(); toast(`«${a.name}» eliminada`, '', true);
    };
  });
}

function openAuto() {
  let mode = Object.keys(arr().seats).length ? 'fill' : 'all';
  modal(`<h3>Colocar automáticamente ✨</h3><p>Separo a quienes no funcionan bien juntos, reparto los apoyos, alejo de ventanas y puerta a quien se distrae, y evito repetir sitios y compañeros de otras distribuciones.</p>
    <div class="fields">
    <button class="option${mode === 'fill' ? ' on' : ''}" data-m="fill"><div><b>Completar los sitios libres</b><span>No muevo a quien ya está sentado.</span></div></button>
    <button class="option${mode === 'all' ? ' on' : ''}" data-m="all"><div><b>Recolocar a toda la clase</b><span>Propongo una distribución nueva desde cero.</span></div></button></div>
    <div class="mactions"><button class="pill ghost" data-close>Cancelar</button><button class="pill primary" id="ok">${ICON.sparkle}Colocar</button></div>`, card => {
    $$('.option', card).forEach(o => o.onclick = () => { mode = o.dataset.m; $$('.option', card).forEach(x => x.classList.toggle('on', x === o)); });
    card.querySelector('#ok').onclick = () => { closeModal(); autoPlace(mode); };
  });
}

function openPhotosModal() {
  const c = cls();
  const known = new Set(c.students.map(s => nameKey(s.name)));
  const orphan = orphanPhotos().map(p => p.base);
  const noPhoto = c.students.filter(s => !photoFor(s));
  const loaded = photos.size > 0;
  modal(`<h3>Fotos de los alumnos</h3>
    <p>Elige la carpeta del ordenador donde guardas las fotos. Cada foto debe llamarse como el alumno, por ejemplo <b>Lucía García.jpg</b>.</p>
    <div class="note">${ICON.lock}<span>Las fotos se leen directamente de tu carpeta: no salen nunca de este ordenador. Las reduzco automáticamente para que todo vaya ágil, y valen fotos cuadradas, 4:3, verticales…</span></div>
    ${loaded ? `<div class="fields">
      <div><b>${photos.size}</b> fotos en «${esc(photoDir?.name || 'la carpeta elegida')}» · <b>${c.students.length - noPhoto.length}</b> de ${c.students.length} alumnos con foto.</div>
      ${noPhoto.length ? `<div><div class="sub">Sin foto:</div><div class="chips">${noPhoto.slice(0, 30).map(s => `<span class="chip">${esc(s.name)}</span>`).join('')}</div></div>` : ''}
      ${orphan.length ? `<div><div class="sub">Fotos sin alumno en esta clase (${orphan.length}):</div><div class="chips">${orphan.slice(0, 30).map(n => `<span class="chip">${esc(n)}</span>`).join('')}</div></div>` : ''}
    </div>` : '<div class="fields"></div>'}
    <button class="orlabtn" id="fromOrla">${ICON.file}<div><b>Sube la orla en PDF</b><span>Saco las fotos, los nombres y la clase. El PDF no sale de tu ordenador.</span></div></button>
    <div class="mactions"><button class="pill ghost" data-close>Cerrar</button>
    ${orphan.length ? `<button class="pill" id="addOrph">${ICON.plus}Crear ${orphan.length} alumnos desde las fotos</button>` : ''}
    <button class="pill primary" id="pick">${ICON.camera}${loaded ? 'Cambiar carpeta' : 'Elegir carpeta'}</button></div>`, card => {
    card.querySelector('#pick').onclick = () => { closeModal(); pickPhotoFolder(); };
    card.querySelector('#fromOrla').onclick = () => { closeModal(); pickOrla(); };
    const ao = card.querySelector('#addOrph');
    if (ao) ao.onclick = () => openImport();
  });
}


function openImport() {
  const list = orphanPhotos().sort((a, b) => a.clean.localeCompare(b.clean, 'es', { numeric: true }));
  if (!list.length) return toast('Todas las fotos tienen ya su alumno');
  let order = guessOrder(list.map(p => p.clean));
  const rows = list.map(p => ({ p, on: true, edited: null, det: detectOrder(p.clean) }));
  const count = () => rows.filter(r => r.on).length;
  const draw = card => {
    card.querySelector('#irows').innerHTML = rows.map((r, i) => {
      const sp = r.edited || splitName(r.p.clean, r.det === 'nf' || r.det === 'af' ? r.det : order);
      return `<div class="irow${r.on ? '' : ' off'}" data-i="${i}">
        <input type="checkbox" class="ion"${r.on ? ' checked' : ''} title="Incluir">
        <span class="avatar"><img src="${r.p.url}" alt=""></span>
        <div class="inames"><div class="ipair"><input class="txt ifirst" value="${esc(r.edited ? sp.first : fullName({ first: sp.first }))}" placeholder="Nombre">
        <button class="iconbtn iswap" title="Intercambiar nombre y apellidos">⇄</button>
        <input class="txt ilast" value="${esc(r.edited ? sp.last : fullName({ last: sp.last }))}" placeholder="Apellidos"></div>
        <span class="ifile">${!r.det && !r.edited ? '<b class="check">Revisa</b> ' : ''}Archivo: ${esc(r.p.base)}</span></div></div>`;
    }).join('');
    $$('.seg button', card).forEach(b => b.classList.toggle('on', b.dataset.order === order));
    card.querySelector('#ok').textContent = `Añadir ${count()} alumnos`;
  };
  const hasPlain = list.some(p => !detectOrder(p.clean));
  modal(`<h3>Crear la lista desde las fotos</h3>
    <p>He sacado ${list.length} nombres de los archivos, quitando números, guiones y extensiones. Distingo solo si van como «Nombre Apellidos» o «Apellidos, Nombre»; échales un vistazo y corrige lo que haga falta con ⇄ o escribiendo.</p>
    <div class="fields">${hasPlain ? `<div><div class="sub">Cuando no lo tengo claro (marcados con «Revisa»), entiendo que van como…</div>
      <div class="seg"><button data-order="nf">Nombre Apellidos</button><button data-order="af">Apellidos Nombre</button></div></div>` : ''}
      <div class="irows" id="irows"></div></div>
    <div class="mactions"><button class="pill ghost" data-close>Cancelar</button><button class="pill primary" id="ok">Añadir</button></div>`, card => {
    card.classList.add('wide');
    draw(card);
    $$('.seg button', card).forEach(b => b.onclick = () => { order = b.dataset.order; rows.forEach(r => r.edited = null); draw(card); });
    const box = card.querySelector('#irows');
    box.addEventListener('input', e => {
      const row = e.target.closest('.irow'); if (!row || e.target.matches('.ion')) return;
      rows[+row.dataset.i].edited = { first: row.querySelector('.ifirst').value, last: row.querySelector('.ilast').value };
    });
    box.addEventListener('change', e => {
      if (!e.target.matches('.ion')) return;
      const row = e.target.closest('.irow'); rows[+row.dataset.i].on = e.target.checked;
      row.classList.toggle('off', !e.target.checked);
      card.querySelector('#ok').textContent = `Añadir ${count()} alumnos`;
    });
    box.addEventListener('click', e => {
      const b = e.target.closest('.iswap'); if (!b) return;
      const row = b.closest('.irow'), r = rows[+row.dataset.i];
      r.edited = { first: row.querySelector('.ilast').value, last: row.querySelector('.ifirst').value };
      row.querySelector('.ifirst').value = r.edited.first; row.querySelector('.ilast').value = r.edited.last;
    });
    card.querySelector('#ok').onclick = () => {
      const c = cls(); snapshot(); let n = 0;
      for (const r of rows) if (r.on) {
        const sp = r.edited || splitName(r.p.clean, r.det === 'nf' || r.det === 'af' ? r.det : order);
        const name = fullName({ first: sp.first.trim(), last: sp.last.trim() });
        if (!name) continue;
        const st = newStudent(name); st.first = fullName({ first: sp.first.trim() }); st.last = fullName({ last: sp.last.trim() }); st.photo = r.p.base; c.students.push(st); n++;
      }
      const L = arr().layout;
      if (c.students.length > seatIds(L).length) L.groups = Math.ceil((c.students.length - (seatIds(L).length - L.groups * L.groupSize)) / L.groupSize);
      closeModal(); commit();
      toast(`${n} alumnos añadidos con su foto. ¡Ya puedes colocarlos!`);
      freshDone();
      if (wiz) { fitSeatsToClass(); wiz.step = 3; drawWizard(); }
    };
  });
}

/* ---------------- panel lateral derecho ---------------- */
function openDrawer(mode) { if (mode?.type === 'design') setSideTab('design'); else if (mode?.type === 'theme') openSettings(); }
function closeDrawer() { renderDrawer(); }

const miniRoom = (o) => {
  const H = o === 'horizontal';
  if (o === 'square') return `<svg class="mini" viewBox="0 0 90 52"><rect x="20" y="1" width="50" height="50" rx="6" fill="#f3efe8"/><rect x="33" y="44" width="24" height="3" rx="1.5" fill="#3f5a4c"/>${[0, 1, 2, 3].map(c => [0, 1, 2].map(r => `<rect x="${24 + c * 11}" y="${7 + r * 11}" width="8" height="6" rx="1.5" fill="#e3d2b6"/>`).join('')).join('')}</svg>`;
  const desk = (x, y) => `<rect x="${x}" y="${y}" width="9" height="6" rx="1.5" fill="#e3d2b6"/>`;
  return H
    ? `<svg class="mini" viewBox="0 0 90 52"><rect x="4" y="5" width="82" height="44" rx="6" fill="#f3efe8"/><rect x="30" y="42" width="30" height="3" rx="1.5" fill="#3f5a4c"/>${[0, 1, 2, 3, 4].map(c => [0, 1].map(r => desk(12 + c * 14, 12 + r * 13)).join('')).join('')}</svg>`
    : `<svg class="mini" viewBox="0 0 90 52"><rect x="27" y="1" width="36" height="50" rx="6" fill="#f3efe8"/><rect x="36" y="44" width="18" height="3" rx="1.5" fill="#3f5a4c"/>${[0, 1, 2].map(c => [0, 1, 2, 3].map(r => desk(30 + c * 10.5, 6 + r * 9)).join('')).join('')}</svg>`;
  return H
    ? `<svg class="mini" viewBox="0 0 90 52"><rect x="1" y="1" width="88" height="50" rx="6" fill="#f3efe8"/><rect x="5" y="12" width="3" height="28" rx="1.5" fill="#3f5a4c"/>${[0, 1, 2, 3].map(c => [0, 1].map(r => `<rect x="${20 + c * 17}" y="${10 + r * 18}" width="12" height="12" rx="3" fill="#e3d2b6"/>`).join('')).join('')}</svg>`
    : `<svg class="mini" viewBox="0 0 90 52"><rect x="20" y="1" width="50" height="50" rx="6" fill="#f3efe8"/><rect x="33" y="44" width="24" height="3" rx="1.5" fill="#3f5a4c"/>${[0, 1, 2].map(c => [0, 1, 2].map(r => `<rect x="${26 + c * 14}" y="${6 + r * 12}" width="10" height="8" rx="2" fill="#e3d2b6"/>`).join('')).join('')}</svg>`;
};
const miniGroup = n => {
  const pos = { 2: [[22, 26], [46, 26]], 4: [[24, 14], [48, 14], [24, 38], [48, 38]], 5: [[20, 14], [42, 14], [20, 38], [42, 38], [66, 26]] }[n];
  const w = n === 5 ? 56 : 44;
  return `<svg class="mini" viewBox="0 0 90 52"><rect x="${n === 5 ? 14 : 23}" y="18" width="${w}" height="16" rx="5" fill="#ecdfc9"/>${pos.map(([x, y]) => `<circle cx="${x + (n === 2 ? 1 : 0)}" cy="${y}" r="8" fill="currentColor" opacity=".55"/>`).join('')}</svg>`;
};

function renderDrawer() {
  renderStudentPanel();
  if (sideTab === 'design') { const sc = $('#dsg').scrollTop; $('#dsg').innerHTML = designHTML(); $('#dsg').scrollTop = sc; }
  if (sideTab === 'brush') renderBrushbar();
  $('#stage').classList.toggle('designing', sideTab === 'design');
}
function renderStudentPanel() {
  const w = $('#swrap');
  if (curStudent && !stu(curStudent)) curStudent = null;
  w.innerHTML = curStudent ? studentHTML(stu(curStudent)) : `<div class="emptylist">Doble clic en un alumno para ver su ficha.</div>`;
  paintHues(w);
  $$('.seat.selected,.stu.selected').forEach(x => x.classList.remove('selected'));
  if (curStudent && sideTab === 'student') $$(`[data-sid="${curStudent}"]`).forEach(x => x.classList.add('selected'));
}
function setSideTab(t) {
  const was = sideTab; sideTab = t;
  $$('#sidetabs button').forEach(b => b.classList.toggle('on', b.dataset.stab === t));
  document.body.classList.toggle('tab-design', t === 'design');
  $('#pDesign').hidden = t !== 'design'; $('#pList').hidden = t !== 'list'; $('#pStudent').hidden = t !== 'student'; $('#pBrush').hidden = t !== 'brush';
  if (t !== 'brush' && brush) setBrush(null);
  unpick();
  renderDrawer();
  if ((was === 'design') !== (t === 'design')) render();
}
/* zoom del aula con la rueda (sin que el navegador haga zoom) y arrastrando el fondo para moverse */
function setViewZoom(z, cx, cy) {
  const st = $('#stage'), room = $('#room'); if (!room) return;
  z = Math.max(1, Math.min(3, z)); if (Math.abs(z - viewZoom) < .001) { if (z === 1 && cx == null) centerRoom(); return; }
  const r0 = room.getBoundingClientRect(), sr = st.getBoundingClientRect();
  if (cx == null) { cx = sr.left + sr.width / 2; cy = sr.top + sr.height / 2; }
  const rx = (cx - r0.left) / r0.width, ry = (cy - r0.top) / r0.height;
  viewZoom = z; fitRoom();
  const r1 = room.getBoundingClientRect();
  panX -= r1.left + rx * r1.width - cx; panY -= r1.top + ry * r1.height - cy;
  if (z === 1 && arguments.length < 2) panX = panY = 0;
  applyPan();
  const zf = $('#zFit'); if (zf) zf.textContent = Math.round(viewZoom * 100) + '%';
  st.classList.toggle('zoomed', viewZoom > 1);
}
let suppressClick = false;
function bindZoom() {
  const st = $('#stage');
  st.addEventListener('wheel', e => { e.preventDefault(); setViewZoom(viewZoom * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0018)), e.clientX, e.clientY); }, { passive: false });
  let pan = null;
  st.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('.group,.seat,.door,.tdesk,.wallhit,.xrot,.xhandle,.xdel,.roomtools,button')) return;
    pan = { x: e.clientX, y: e.clientY, px: panX, py: panY, on: false, id: e.pointerId };
  });
  st.addEventListener('pointermove', e => {
    if (!pan) return;
    const dx = e.clientX - pan.x, dy = e.clientY - pan.y;
    if (!pan.on) { if (Math.hypot(dx, dy) < 5) return; pan.on = true; st.setPointerCapture(pan.id); st.classList.add('panning'); }
    panX = pan.px + dx; panY = pan.py + dy; applyPan();
  });
  st.addEventListener('click', e => { if (suppressClick) { e.stopPropagation(); e.preventDefault(); suppressClick = false; } }, true);
  st.addEventListener('dblclick', e => { if (!e.target.closest('.group,.seat,.door,.tdesk,.wallhit,.roomtools,button')) centerRoom(); });
  const end = () => { if (pan && pan.on) { suppressClick = true; setTimeout(() => suppressClick = false, 50); } pan = null; st.classList.remove('panning'); };
  st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
}
function renderRoomTools() {
  const n = Object.values(arr().seats).filter(Boolean).length;
  $('#roomTools').innerHTML = `<div class="zoomctl"><button id="zOut" title="Alejar">−</button><button id="zFit" title="Ver el aula entera">${Math.round(viewZoom * 100)}%</button><button id="zIn" title="Acercar">+</button></div>`
    + `<button class="pill" id="allBack" title="${n ? 'Devuelve a todos los alumnos a la lista' : 'Ahora mismo no hay nadie sentado'}"${n ? '' : ' disabled'}>${ICON.upall}Todos a la lista</button>`;
}
function allToList() {
  const a = arr(); if (!Object.values(a.seats).some(Boolean)) return;
  snapshot(); a.seats = {}; commit(); setSideTab('list');
  toast('Todos vuelven a la lista', '', true);
}
/* un clic: coger al alumno para llevarlo a otro sitio · doble clic: su ficha */
let picked = null;
function pick(sid) {
  if (picked === sid) return unpick();
  picked = sid; document.body.classList.add('picking');
  $$('.picked').forEach(x => x.classList.remove('picked'));
  $$(`[data-sid="${sid}"]`).forEach(x => x.classList.add('picked'));
}
function unpick() { picked = null; document.body.classList.remove('picking'); $$('.picked').forEach(x => x.classList.remove('picked')); hideHint(); }

function miniStyle(s, gs = 2) {
  if (s === 'espiga' && gs >= 4) {
    const g = (x, y, a) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 5}" y="${y - 10}" width="10" height="20" rx="2"/>${[-6, 6].map(dy => [-9, 9].map(dx => `<circle cx="${x + dx}" cy="${y + dy}" r="3" class="mc"/>`).join('')).join('')}</g>`;
    return `<svg class="mini" viewBox="0 0 94 50">${g(18, 20, 25)}${g(47, 20, 0)}${g(76, 20, -25)}<rect x="27" y="42" width="40" height="4" rx="2" class="mb"/></svg>`;
  }
  const r = s === 'espiga' ? [-22, -22, 0, 22, 22] : [0, 0, 0, 0, 0];
  const xs = [8, 26, 47, 68, 86];
  const desk = (x, y, a) => `<rect x="${x - 7}" y="${y - 4}" width="14" height="8" rx="2" transform="rotate(${a} ${x} ${y})"/>`;
  return `<svg class="mini" viewBox="0 0 94 50">${[12, 28].map(y => xs.map((x, i) => desk(x, y, -r[i])).join('')).join('')}<rect x="27" y="42" width="40" height="4" rx="2" class="mb"/></svg>`;
}
function designHTML() {
  const a = arr(), L = a.layout, c = cls(), n = c.students.length, total = seatIds(L).length, O = L.orientation || 'vertical';
  const card = (key, v, inner, label) => `<button class="card${L[key] === v ? ' on' : ''}" data-set="${key}" data-val="${v}">${inner}<span>${label}</span></button>`;
  const xdesk = k => `<svg class="mini" viewBox="0 0 60 30"><rect x="${30 - k * 9}" y="9" width="${k * 18}" height="12" rx="3" fill="#ecdfc9"/>${Array.from({ length: k - 1 }, (_, i) => `<path d="M${30 - k * 9 + (i + 1) * 18} 10v10" stroke="#c9b48f" stroke-dasharray="2 2" fill="none"/>`).join('')}</svg>`;
  return `<div class="dhint"><div><span class="dhi"><svg viewBox="0 0 24 24"><path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11m0-1V4.5a1.5 1.5 0 0 1 3 0V11m0-.5V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.6-2.2L3.6 14a1.5 1.5 0 0 1 2.3-1.9L8 14"/></svg></span><span><b>Arrastra</b> la puerta y la mesa del profe</span></div><div><span class="dhi"><svg viewBox="0 0 24 24"><rect x="4" y="3.5" width="16" height="17" rx="1.5"/><path d="M12 3.5v17M4 12h16"/></svg></span><span><b>Toca una pared</b> (a los lados o al fondo) para poner o quitar ventanas.</span></div></div>
    <div class="dsec"><div class="lbl">Forma</div><div class="cards">
      ${card('orientation', 'vertical', miniRoom('vertical'), 'Alargada').replace(`data-val="vertical"`, `data-val="vertical"${O === 'vertical' ? '' : ''}`)}${card('orientation', 'square', miniRoom('square'), 'Cuadrada')}${card('orientation', 'horizontal', miniRoom('horizontal'), 'Ancha')}</div></div>
    <div class="dsec"><div class="lbl">Mesas</div><div class="cards">${[[2, 'Parejas'], [4, 'De 4'], [5, 'De 5']].map(([v, l]) => card('groupSize', v, miniGroup(v), l)).join('')}</div></div>
    <div class="dsec"><div class="seg">${[['normal', 'En filas'], ['espiga', 'En espiga']].map(([v, l]) => `<button class="${(L.style || 'normal') === v ? 'on' : ''}" data-set="style" data-val="${v}">${l}</button>`).join('')}</div></div>
    <div class="dsec two"><div><div class="lbl">Número</div><div class="stepper"><button data-step="groups" data-d="-1">−</button><b>${L.groups}</b><button data-step="groups" data-d="1">+</button></div></div>
      <div><div class="lbl">Por fila</div><div class="stepper"><button data-step="cols" data-d="-1">−</button><b>${L.cols}</b><button data-step="cols" data-d="1">+</button></div></div></div>
    ${n && total !== n ? `<button class="linkbtn fitbtn" id="fitSeats">${total} sitios · ajustar a ${n} alumnos</button>` : ''}
    <div class="dsec"><div class="lbl">Añadir mesa</div><div class="cards">${[1, 2, 3].map(k => `<button class="card" data-addx="${k}">${xdesk(k)}<span>${['Individual', 'Doble', 'Triple'][k - 1]}</span></button>`).join('')}</div></div>
    ${L.rot && Object.keys(L.rot).length ? `<button class="pill ghost" id="unrot">${ICON.rotL}Enderezar mesas</button>` : ''}
    <div class="pfoot pfoot2"><button class="pill ghost" data-stab="list">← Alumnos</button><span class="spacer"></span>${n && Object.values(a.seats).filter(Boolean).length >= n ? `<button class="pill ghost" data-stab="brush">Pistas →</button><button class="pill primary pwide" data-auto>${ICON.sparkle || ''}Recolocar</button>` : `<button class="pill primary pwide" data-auto>${ICON.sparkle || ''}Colocar</button>`}</div>`;
}

function openSettings() {
  const st = S.settings;
  modal(`<h3>Ajustes</h3><div class="settings">
    <div class="lbl">Color</div><div class="swatches">${ACCENTS.map(([n, c]) => `<button class="swatch${st.accent === c ? ' on' : ''}" data-accent="${c}" data-c="${c}" title="${n}"></button>`).join('')}</div>
    <div class="lbl">Fotos</div><div class="seg"><button class="${st.shape !== 'circle' ? 'on' : ''}" data-shape="sq">Cuadradas</button><button class="${st.shape === 'circle' ? 'on' : ''}" data-shape="circle">Redondas</button></div>
    <div class="row zoomrow"><span class="sub">Zoom</span><input type="range" id="zoom" min="1" max="1.8" step="0.05" value="${st.zoom || 1}"><b id="zoomv">${Math.round((st.zoom || 1) * 100)}%</b></div>
    <div class="note">${ICON.lock}<span>Todo se queda en este ordenador.</span></div></div>
    <div class="mactions"><button class="pill ghost" id="sFeedback">★ Tu opinión</button><span class="spacer"></span><button class="pill primary" data-close>Listo</button></div>`, card => {
    card.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.id === 'sFeedback') return openFeedback();
      if (t.dataset.accent) S.settings.accent = t.dataset.accent;
      else if (t.dataset.size) S.settings.size = t.dataset.size;
      else if (t.dataset.shape) S.settings.shape = t.dataset.shape;
      else return;
      save(); render(); const sc = card.scrollTop; openSettings(); $('#mcard').scrollTop = sc;
    });
    $$('[data-c]', card).forEach(b => b.style.setProperty('--c', b.dataset.c));
    card.querySelector('#zoom').oninput = e => { document.documentElement.style.setProperty('--zoom', e.target.value); card.querySelector('#zoomv').textContent = Math.round(e.target.value * 100) + '%'; };
    card.querySelector('#zoom').onchange = e => { S.settings.zoom = +e.target.value; save(); };
  });
}

function themeHTML() {
  const st = S.settings;
  return `<div class="dhead"><h3>Personalizar</h3><button class="iconbtn" data-closedrawer>${ICON.close}</button></div>
  <div class="block"><h4>Color</h4><div class="swatches">${ACCENTS.map(([n, c]) => `<button class="swatch${st.accent === c ? ' on' : ''}" data-accent="${c}" data-c="${c}" title="${n}"></button>`).join('')}</div></div>
  <div class="block"><h4>Forma de las fotos</h4><div class="seg"><button class="${st.shape !== 'circle' ? 'on' : ''}" data-shape="sq">Cuadrada redondeada</button><button class="${st.shape === 'circle' ? 'on' : ''}" data-shape="circle">Redonda</button></div><p class="help">La cuadrada deja ver más de cada foto.</p></div>
  <div class="block"><h4>Zoom de las fotos</h4><div class="row zoomrow"><input type="range" id="zoom" min="1" max="1.8" step="0.05" value="${st.zoom || 1}"><b id="zoomv">${Math.round((st.zoom || 1) * 100)}%</b></div><p class="help">Acerca la cara dentro del círculo, sin cambiar el tamaño de las fichas.</p></div>
  <div class="block"><h4>Tamaño de las fichas</h4><div class="seg">${[['s', 'Pequeño'], ['m', 'Mediano'], ['l', 'Grande']].map(([v, l]) => `<button class="${st.size === v ? 'on' : ''}" data-size="${v}">${l}</button>`).join('')}</div></div>
  <div class="block"><h4>Punto de vista</h4><label class="switch">Pizarra abajo (como lo ve el profesor)<input type="checkbox" id="teacherView"${st.teacherView !== false ? ' checked' : ''}></label><p class="help">Apágalo para ver el aula como la ven los alumnos, con la pizarra arriba.</p></div>
  <div class="block"><h4>Pistas</h4><p class="help">Cambia el nombre o el color de cada pista, o crea las tuyas.</p>
    <div class="plist">${allPistaKeys().map(k => `<div class="prow"><button class="pcolor" data-k="${k}" title="Color"></button><input class="txt plabel" data-k="${k}" value="${esc(pl(k))}">${k.startsWith('c_') ? `<button class="iconbtn" data-delpista="${k.slice(2)}" title="Borrar esta pista">${ICON.close}</button>` : ''}</div>`).join('')}</div>
    <button class="pill" id="addPista">${ICON.plus}Nueva pista</button>
    <label class="switch">Mostrar pistas y avisos<input type="checkbox" id="showTags"${st.showTags ? ' checked' : ''}></label>
  <p class="help">Apágalas antes de proyectar el mapa en clase: los puntos de colores desaparecen y nadie ve nada.</p></div>
  <div class="block"><h4>Privacidad</h4><div class="note">${ICON.lock}<span>Todo se guarda solo en este navegador de este ordenador. La aplicación tiene bloqueada cualquier conexión a internet, así que ningún dato ni foto puede salir de aquí.</span></div></div>
  <div class="block"><h4>Tu opinión</h4><p class="help">¿Qué te parece la app? ¿Qué mejorarías?</p><button class="pill" id="openFeedback">★ Dar mi opinión</button></div>`;
}

const openSec = { tags: true, pairs: false, hist: false };
function studentHTML(s) {
  const c = cls(), a = arr();
  const k = seatOf(a, s.id);
  const chips = (key, map) => Object.entries(map).map(([v, l]) => `<button class="tchip${s[key] === v ? ' on' : ''}" data-tag="${key}" data-val="${v}"><i class="dot ${v}"></i>${l}</button>`).join('');
  const mine = c.conflicts.filter(x => x.a === s.id || x.b === s.id);
  const others = c.students.filter(o => o.id !== s.id && !mine.some(x => x.a === o.id || x.b === o.id)).sort((x, y) => x.name.localeCompare(y.name, 'es', { numeric: true }));
  const arrs = [...c.arrangements].sort((x, y) => x.createdAt - y.createdAt);
  const histRow = o => {
    const ok = seatOf(o, s.id);
    if (!ok) return `<div class="hrow"><b>${esc(o.name)}</b><span>Sin sitio</span></div>`;
    const m = members(o, groupOf(ok)).filter(x => x !== s.id).map(shortName);
    return `<div class="hrow"><b>${esc(o.name)}</b><span>${m.length ? 'Con ' + esc(m.join(', ')) : 'Sin compañero'}</span></div>`;
  };
  const pairNames = mine.map(x => stu(x.a === s.id ? x.b : x.a)).filter(Boolean).map(o => shortName(o));
  const sec = (id, title, summary, body) => `<details class="sec2" data-sec="${id}"${openSec[id] ? ' open' : ''}><summary><span class="st">${title}</span><span class="ss">${summary}</span>${ICON.chev}</summary><div class="sb">${body}</div></details>`;
  return `<div class="dhead"><button class="linkbtn" data-stab="list">← Lista</button><span class="spacer"></span><button class="iconbtn danger" id="rmStu" title="Quitar de la clase">${ICON.trash}</button></div>
  <div class="profile2"><div class="pav">${avatarHTML(s, false)}${photoFor(s) ? `<button class="cropbtn" id="cropBtn" title="Encuadrar la foto">${ICON.crop}</button>` : ''}</div><div class="pinfo"><div class="nameedit"><input class="txt" id="firstIn" value="${esc(nameParts(s).first)}" placeholder="Nombre" title="Nombre"><button class="iconbtn" id="swapNames" title="Intercambiar nombre y apellidos">⇄</button><input class="txt" id="lastIn" value="${esc(nameParts(s).last)}" placeholder="Apellidos" title="Apellidos"></div>
    <div class="subrow"><span class="sub">${s.group ? `${esc(s.group)} · ` : ''}${k ? `Sentado en «${esc(a.name)}»` : `Sin sitio en «${esc(a.name)}»`}</span>${!k || gsize(a.layout, groupOf(k)) > 1 ? `<button class="linkbtn" id="seatAlone">Sentar solo</button>` : ''}${k ? `<button class="linkbtn" id="toList">A la lista</button>` : ''}</div></div></div>
  ${sec('tags', 'Pistas', '', `
    <div class="trow"><span class="tl">Aprendizaje</span><div class="tchips">${chips('learn', LEARN)}</div></div>
    <div class="trow"><span class="tl">Convivencia</span><div class="tchips">${chips('coexist', COEX)}</div></div>
    <div class="trow"><span class="tl">Atención</span><div class="tchips"><button class="tchip${s.distrae ? ' on' : ''}" data-flip="distrae" title="Te aviso si lo colocas junto a una ventana o la puerta"><i class="dot distrae"></i>${esc(pl('distrae'))}</button></div></div>
    ${customPistas().length ? `<div class="trow"><span class="tl">Otras</span><div class="tchips">${customPistas().map(c => `<button class="tchip${s.flags?.[c.id] ? ' on' : ''}" data-cflag="${c.id}"><i class="dot c_${c.id}"></i>${esc(c.label)}</button>`).join('')}</div></div>` : ''}
    <p class="help">Pulsa una pista otra vez para quitarla.</p>`)}
  ${sec('pairs', 'Mejor separados de…', pairNames.length ? esc(pairNames.join(', ')) : 'Nadie', `
    <div class="pairlist">${mine.map(x => { const o = stu(x.a === s.id ? x.b : x.a); return o ? `<div class="pair">${avatarHTML(o, false)}<span class="nm">${esc(o.name)}<br><span class="rs">${esc(x.reason || 'Sin motivo')}</span></span><button class="iconbtn" data-unpair="${x.id}" title="Quitar">${ICON.close}</button></div>` : ''; }).join('')}</div>
    ${others.length ? `<select class="sel" id="pairWith"><option value="">Añadir alumno…</option>${others.map(o => `<option value="${o.id}">${esc(o.name)}</option>`).join('')}</select>
    <div class="chips" id="reasons" hidden>${REASONS.map(r => `<button class="chip" data-reason="${esc(r)}">${esc(r)}</button>`).join('')}<button class="chip" data-reason="">Sin motivo</button></div>` : ''}`)}
  ${sec('hist', 'Historial', arrs.length > 1 ? `${arrs.length} distribuciones` : '', `<div class="hist">${arrs.map(histRow).join('')}</div>`)}`;
}

/* ---------------- pincel de etiquetas ---------------- */
const brushes = () => [['learn:apoya', 'apoya'], ['learn:necesita', 'necesita'], ['coexist:suma', 'suma'], ['coexist:atencion', 'atencion'], ['distrae:1', 'distrae'], ...customPistas().map(c => ['flag:' + c.id, 'c_' + c.id])].map(([v, d]) => [v, pl(d), d]).concat([['clear', 'Borrar todas', '']]);
function hasBrush(st, b) {
  if (b === 'clear') return false;
  const [k, v] = b.split(':');
  if (k === 'flag') return !!st.flags?.[v];
  return k === 'distrae' ? !!st.distrae : st[k] === v;
}
function applyBrush(st, b, on) {
  if (b === 'clear') { st.learn = ''; st.coexist = ''; st.distrae = false; st.flags = {}; return; }
  const [k, v] = b.split(':');
  if (k === 'flag') { st.flags = st.flags || {}; if (on) st.flags[v] = true; else delete st.flags[v]; }
  else if (k === 'distrae') st.distrae = on; else st[k] = on ? v : '';
}
function setBrush(b) {
  brush = b;
  if (b && !S.settings.showTags) { S.settings.showTags = true; save(); }
  document.body.classList.toggle('painting', !!b);
  renderBrushbar(); render();
}
let editPistas = false;
function renderBrushbar() {
  const c = cls(), count = v => c.students.filter(s => hasBrush(s, v)).length;
  $('#bopts').innerHTML = `<div class="side-head"><h2>Pistas</h2>
      <button class="iconbtn${S.settings.showTags ? '' : ' off'}" id="eyeTags" title="${S.settings.showTags ? 'Ocultar pistas (para proyectar)' : 'Mostrar pistas'}">${S.settings.showTags ? ICON.eye : ICON.eyeOff}</button>
      <button class="linkbtn" id="editPistas">${editPistas ? 'Listo' : 'Editar'}</button></div>
    ${editPistas ? `<div class="plist">${allPistaKeys().map(k => `<div class="prow"><button class="pcolor" data-k="${k}" title="Color"></button><input class="txt plabel" data-k="${k}" value="${esc(pl(k))}">${k.startsWith('c_') ? `<button class="iconbtn" data-delpista="${k.slice(2)}" title="Borrar">${ICON.close}</button>` : ''}</div>`).join('')}</div>
      <button class="pill ghost" id="addPista">${ICON.plus}Nueva pista</button>`
    : `<div class="brows">${brushes().map(([v, l, d]) => `<button class="brow${brush === v ? ' on' : ''}" data-brush="${v}">${d ? `<i class="dot ${d}"></i>` : ICON.trash}<span>${l}</span>${d ? `<small>${count(v) || ''}</small>` : ''}</button>`).join('')}</div>
      <p class="tip">${brush ? 'Toca a los alumnos para marcarlos o desmarcarlos.' : 'Elige una pista y toca a los alumnos.'}</p>`}`;
  paintPcolors($('#bopts'));
}
/* selector de color: paleta de colores bien distintos + código hexadecimal */
const PALETTE = ['#2e9d5b', '#e0a019', '#2f74d0', '#8a4fd1', '#64748b', '#14a3a3', '#ee7a1f', '#d9468f', '#8b5a2b', '#8cc63f', '#1f3a8a', '#2b2b2b'];
function paintPcolors(root) { $$('.pcolor', root).forEach(b => b.style.background = pista(b.dataset.k).color); }
function setPistaColor(k, v) {
  snapshot();
  if (k.startsWith('c_')) customPistas().find(c => 'c_' + c.id === k).color = v;
  else { S.settings.pistas = S.settings.pistas || {}; S.settings.pistas[k] = { ...(S.settings.pistas[k] || {}), color: v }; }
  save(); applyPistaColors(); paintPcolors(document);
}
function openColorPop(btn) {
  closeColorPop();
  const k = btn.dataset.k, cur = pista(k).color.toLowerCase();
  const pop = document.createElement('div'); pop.className = 'cpop'; pop.id = 'cpop';
  pop.innerHTML = `<div class="cgrid">${PALETTE.map(c => `<button class="cdot${c === cur ? ' on' : ''}" data-col="${c}" title="${c}"></button>`).join('')}</div>
    <label class="chex"><span class="cprev"></span><input id="chexIn" maxlength="7" spellcheck="false" value="${cur}" placeholder="#2f74d0"><button class="pill primary" id="chexOk">OK</button></label>`;
  document.body.appendChild(pop);
  $$('.cdot', pop).forEach(d => d.style.background = d.dataset.col);
  const prev = pop.querySelector('.cprev'), inp = pop.querySelector('#chexIn');
  const norm = v => { v = v.trim().replace(/^#?/, '#'); if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + v.slice(1).split('').map(x => x + x).join(''); return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null; };
  prev.style.background = cur;
  inp.addEventListener('input', () => { const v = norm(inp.value); prev.style.background = v || 'transparent'; inp.classList.toggle('bad', !v); });
  const apply = () => { const v = norm(inp.value); if (v) { setPistaColor(k, v); closeColorPop(); } else inp.focus(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') apply(); if (e.key === 'Escape') closeColorPop(); });
  pop.querySelector('#chexOk').onclick = apply;
  pop.addEventListener('click', e => { const d = e.target.closest('.cdot'); if (d) { setPistaColor(k, d.dataset.col); closeColorPop(); } });
  const r = btn.getBoundingClientRect(), pw = 232;
  pop.style.left = Math.min(innerWidth - pw - 10, r.left) + 'px';
  pop.style.top = Math.min(innerHeight - 170, r.bottom + 6) + 'px';
  setTimeout(() => document.addEventListener('pointerdown', outsideColorPop, true), 0);
}
function outsideColorPop(e) { if (!e.target.closest('#cpop')) closeColorPop(); }
function closeColorPop() { $('#cpop')?.remove(); document.removeEventListener('pointerdown', outsideColorPop, true); }
function bindBrush() {
  $('#bopts').addEventListener('click', e => {
    const b = e.target.closest('[data-brush]'); if (b) return setBrush(brush === b.dataset.brush ? null : b.dataset.brush);
    if (e.target.closest('#editPistas')) { editPistas = !editPistas; if (editPistas) setBrush(null); return renderBrushbar(); }
    if (e.target.closest('#eyeTags')) { S.settings.showTags = !S.settings.showTags; save(); render(); renderBrushbar(); toast(S.settings.showTags ? 'Pistas visibles' : 'Pistas ocultas · lista para proyectar'); }
  });
  let sweep = null; // {on, done:Set}
  const paint = el => {
    const sid = el.dataset.sid; if (!sid || sweep.done.has(sid)) return;
    sweep.done.add(sid);
    applyBrush(stu(sid), brush, sweep.on);
    $$(`[data-sid="${sid}"]`).forEach(x => { x.classList.add('brushed'); const d = x.querySelector('.dots'); if (d) { const s2 = stu(sid); d.innerHTML = studentDots(s2).map(t => `<i class="dot ${t}"></i>`).join(''); } });
  };
  document.addEventListener('pointerdown', e => {
    if (!brush || e.button !== 0) return;
    const el = e.target.closest('.seat.filled,.stu'); if (!el) return;
    e.preventDefault();
    snapshot();
    sweep = { on: !hasBrush(stu(el.dataset.sid), brush), done: new Set() };
    paint(el);
  });
  document.addEventListener('pointerover', e => {
    if (!sweep) return;
    const el = e.target.closest('.seat.filled,.stu'); if (el) paint(el);
  });
  document.addEventListener('pointerup', () => {
    if (!sweep) return;
    const n = sweep.done.size; sweep = null;
    commit();
    renderBrushbar();
    if (n > 1) toast(`${n} alumnos marcados`);
  });
}

/* ---------------- compartir (sin internet: un archivo que tú decides cómo pasar) ---------------- */
let shareOpts = { photos: false, tags: false };
function openShare() {
  shareOpts.fmt = shareOpts.fmt || 'png';
  modal(`<h3>Imagen del mapa</h3>
    <div class="fields">
      <div class="seg fmtseg"><button data-fmt="png">Imagen PNG</button><button data-fmt="pdf">PDF</button></div>
      <label class="switch">Incluir las fotos<input type="checkbox" id="shPhotos"${shareOpts.photos ? ' checked' : ''}></label>
      <label class="switch">Incluir las pistas<input type="checkbox" id="shTags"${shareOpts.tags ? ' checked' : ''}></label>
      <div class="note">${ICON.lock}<span>Se guarda en tu ordenador. Nada se envía: tú decides qué hacer con el archivo.</span></div>
    </div>
    <div class="mactions"><button class="pill ghost" id="shPrint">Imprimir</button><button class="pill ghost" id="shCopy">Copiar</button><span class="spacer"></span><button class="pill ghost" data-close>Cancelar</button><button class="pill primary" id="shFile">Guardar</button></div>`, card => {
    const read = () => { shareOpts = { ...shareOpts, photos: card.querySelector('#shPhotos').checked, tags: card.querySelector('#shTags').checked }; };
    const sync = () => { $$('[data-fmt]', card).forEach(b => b.classList.toggle('on', b.dataset.fmt === shareOpts.fmt)); card.querySelector('#shCopy').hidden = shareOpts.fmt !== 'png'; };
    $$('[data-fmt]', card).forEach(b => b.onclick = () => { shareOpts.fmt = b.dataset.fmt; sync(); });
    sync();
    card.querySelector('#shCopy').onclick = async () => { read(); closeModal(); await copyShare(); };
    card.querySelector('#shPrint').onclick = () => { read(); closeModal(); printPlan(); };
    card.querySelector('#shFile').onclick = async () => { read(); closeModal(); await downloadShare(); };
  });
}
/* PDF de una página con la imagen del mapa (JPEG), hecho aquí mismo */
async function imageToPDF(blob) {
  const img = await createImageBitmap(blob);
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0);
  const jpg = new Uint8Array(await (await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.92))).arrayBuffer());
  const land = img.width > img.height, PW = land ? 842 : 595, PH = land ? 595 : 842, m = 28;
  const sc = Math.min((PW - 2 * m) / img.width, (PH - 2 * m) / img.height), w = img.width * sc, h = img.height * sc;
  const x = (PW - w) / 2, y = (PH - h) / 2, f = v => v.toFixed(2);
  const content = `q ${f(w)} 0 0 ${f(h)} ${f(x)} ${f(y)} cm /Im0 Do Q`;
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const push = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; };
  push('%PDF-1.4\n');
  const obj = (n, body, stream) => { offs[n] = len; push(`${n} 0 obj\n${body}\n`); if (stream) { push('stream\n'); push(stream); push('\nendstream\n'); } push('endobj\n'); };
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  obj(4, `<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>`, jpg);
  obj(5, `<< /Length ${content.length} >>`, content);
  const xref = len;
  push(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(n => String(offs[n]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}
function planTitle() {
  const d = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  return { title: `${cls().name} · ${arr().name}`, date: d };
}
async function toDataURL(url) {
  const img = new Image(); img.src = url; await img.decode();
  const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
  cv.getContext('2d').drawImage(img, 0, 0);
  return cv.toDataURL('image/jpeg', 0.85);
}
async function snapshotRoom(opts) {
  const room = $('#room').cloneNode(true);
  room.removeAttribute('id'); room.style.transform = '';
  room.querySelectorAll('.xhandle,.xdel,.gflag').forEach(x => x.remove());
  room.querySelectorAll('[draggable]').forEach(x => x.removeAttribute('draggable'));
  room.querySelectorAll('.group.warn').forEach(x => x.classList.remove('warn'));
  room.querySelectorAll('.selected,.brushed,.over').forEach(x => x.classList.remove('selected', 'brushed', 'over'));
  if (!opts.tags) room.querySelectorAll('.dots').forEach(x => x.remove());
  for (const ph of room.querySelectorAll('.ph')) {
    const img = ph.querySelector('img');
    if (opts.photos) img.src = await toDataURL(img.src);
    else { const seat = ph.closest('[data-sid]'); const st = seat && stu(seat.dataset.sid); ph.replaceWith(document.createTextNode(st ? initials(st.name) : '')); }
  }
  return room;
}
/* dibuja el aula en una imagen (PNG) a partir de lo que se ve en pantalla */
async function renderPlanImage(opts) {
  const room = $('#room'), rr = room.getBoundingClientRect(), k = 1 / roomScale, S2 = 2;
  const W = room.offsetWidth, Hh = room.offsetHeight, M = 30, HEAD = 64;
  const cv = document.createElement('canvas');
  cv.width = (W + M * 2) * S2; cv.height = (Hh + M * 2 + HEAD) * S2;
  const ctx = cv.getContext('2d'); ctx.scale(S2, S2);
  const font = (w, px) => `${w} ${px}px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif`;
  const box = el => { const r = el.getBoundingClientRect(); return { x: M + (r.left - rr.left) * k, y: HEAD + M + (r.top - rr.top) * k, w: r.width * k, h: r.height * k }; };
  const rrect = (b, rad, fill, stroke, lw = 1.5, dash) => { ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, rad); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.setLineDash(dash || []); ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); ctx.setLineDash([]); } };
  const text = (t, x, y, f, col, align = 'center') => { ctx.font = f; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); };
  const cssv = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  // fondo y título
  ctx.fillStyle = '#f5f2ec'; ctx.fillRect(0, 0, cv.width, cv.height);
  const { title, date } = planTitle();
  text(title, (W + M * 2) / 2, 28, font(700, 20), '#2a2833');
  text(`${date} · Solo para el profesorado`, (W + M * 2) / 2, 52, font(500, 12), '#8b8794');
  rrect({ x: M - 6, y: HEAD + M - 6, w: W + 12, h: Hh + 12 }, 30, '#ebe5da');
  rrect({ x: M, y: HEAD + M, w: W, h: Hh }, 26, '#ffffff');
  for (const el of room.querySelectorAll('.win')) rrect(box(el), 3, '#9fd3ef');
  for (const el of room.querySelectorAll('.door')) { const b = box(el); rrect(b, 4, '#b8875a'); ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h / 2); if (b.h > b.w) ctx.rotate(-Math.PI / 2); text('PUERTA', 0, 0, font(700, 9), '#fff'); ctx.restore(); }
  for (const el of room.querySelectorAll('.board')) { const b = box(el); rrect(b, 5, '#3f5a4c'); ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h / 2); if (b.h > b.w) ctx.rotate(-Math.PI / 2); text('PIZARRA', 0, 0, font(700, 9), 'rgba(255,255,255,.8)'); ctx.restore(); }
  for (const el of room.querySelectorAll('.tdesk')) { const b = box(el); rrect(b, 7, '#f7f0e5', '#ece1cf'); ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h / 2); if (b.h > b.w) ctx.rotate(-Math.PI / 2); text('Mesa del profesor', 0, 0, font(650, 10.5), '#9c7f5b'); ctx.restore(); }
  for (const el of room.querySelectorAll('.group .table')) rrect(box(el), 18, '#f7f0e5', '#ece1cf');
  const dotCol = Object.fromEntries(allPistaKeys().map(k => [k, pista(k).color]));
  const z = S.settings.zoom || 1;
  for (const seat of room.querySelectorAll('.seat')) {
    const av = seat.querySelector('.avatar'); const b = box(av); const cx = b.x + b.w / 2, cy = b.y + b.h / 2, rad = b.w / 2;
    const avPath = (r) => { ctx.beginPath(); if (S.settings.shape === 'circle') ctx.arc(cx, cy, r, 0, Math.PI * 2); else ctx.roundRect(cx - r, cy - r, r * 2, r * 2, r * 0.56); };
    if (seat.classList.contains('empty')) { avPath(rad - 1); ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.strokeStyle = '#ddd2c0'; ctx.stroke(); ctx.setLineDash([]); continue; }
    const st = stu(seat.dataset.sid); if (!st) continue;
    avPath(rad + 3); ctx.fillStyle = '#fff'; ctx.fill();
    const img = av.querySelector('img');
    ctx.save(); avPath(rad); ctx.clip();
    if (img && opts.photos) {
      const iw = img.naturalWidth, ih = img.naturalHeight, sw = iw / z, sh = ih / z;
      ctx.drawImage(img, (iw - sw) * 0.5, (ih - sh) * 0.28, sw, sh, b.x, b.y, b.w, b.h);
    } else {
      const h = hueOf(st.name);
      ctx.fillStyle = `hsl(${h} 60% 90%)`; ctx.fillRect(b.x, b.y, b.w, b.h);
      text(initials(st.name), cx, cy + 1, font(700, b.w * 0.34), `hsl(${h} 35% 32%)`);
    }
    ctx.restore();
    if (opts.tags) {
      const ds = studentDots(st);
      ds.forEach((d, i) => { const x = cx + rad * 0.62 - (ds.length - 1 - i) * 15, y = cy + rad * 0.78; ctx.beginPath(); ctx.arc(x, y, 7.5, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fillStyle = dotCol[d]; ctx.fill(); });
    }
    const nm = seat.querySelector('.sname'); const nb = box(nm);
    ctx.font = font(600, 12.5); const tw = ctx.measureText(nm.textContent).width + 12;
    rrect({ x: nb.x + nb.w / 2 - tw / 2, y: nb.y, w: tw, h: nb.h }, 6, 'rgba(250,246,240,.95)');
    text(nm.textContent, nb.x + nb.w / 2, nb.y + nb.h / 2 + 0.5, font(600, 12.5), '#2a2833');
  }
  if (opts.tags) {
    const items = allPistaKeys().map(k => [k, pl(k)]);
    let x = M; const y = HEAD + M + Hh + 18;
    for (const [d, l] of items) { ctx.beginPath(); ctx.arc(x + 6, y, 6, 0, Math.PI * 2); ctx.fillStyle = dotCol[d]; ctx.fill(); text(l, x + 17, y, font(500, 12), '#6f6b78', 'left'); ctx.font = font(500, 12); x += 30 + ctx.measureText(l).width; }
  }
  return await new Promise(r => cv.toBlob(r, 'image/png'));
}
async function copyShare() {
  try {
    const blob = await renderPlanImage(shareOpts);
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    toast('Imagen copiada. Pégala en el correo con Ctrl+V.');
  } catch { toast('No he podido copiarla. Usa «Guardar imagen».', 'warn'); }
}
async function downloadShare() {
  const pdf = shareOpts.fmt === 'pdf';
  let blob = await renderPlanImage(shareOpts);
  if (pdf) blob = await imageToPDF(blob);
  const { title } = planTitle();
  const fname = `Mapa de aula - ${title.replace(/[\\/:*?"<>|·]/g, '-').replace(/\s+/g, ' ')}.${pdf ? 'pdf' : 'png'}`;
  if (window.showSaveFilePicker) {
    try {
      const fh = await window.showSaveFilePicker({ suggestedName: fname, types: [pdf ? { description: 'PDF', accept: { 'application/pdf': ['.pdf'] } } : { description: 'Imagen PNG', accept: { 'image/png': ['.png'] } }] });
      const w = await fh.createWritable(); await w.write(blob); await w.close();
      toast(pdf ? 'PDF guardado en tu ordenador.' : 'Imagen guardada en tu ordenador.');
      return;
    } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = fname;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(pdf ? 'PDF guardado en Descargas.' : 'Imagen guardada en Descargas.');
}
function printPlan() {
  const { title, date } = planTitle();
  const ph = $('#printhead'); ph.innerHTML = `<h1>${esc(title)}</h1><p>${date}</p>`;
  const prevTags = document.body.classList.contains('notags');
  document.body.classList.toggle('notags', !shareOpts.tags);
  document.body.classList.toggle('print-nophotos', !shareOpts.photos);
  const room = $('#room'); room.style.transform = '';
  const w = room.offsetWidth, h = room.offsetHeight;
  room.style.zoom = Math.min(1, 1000 / w, 640 / h);
  const restore = () => { room.style.zoom = ''; document.body.classList.toggle('notags', prevTags); document.body.classList.remove('print-nophotos'); fitRoom(); window.removeEventListener('afterprint', restore); };
  window.addEventListener('afterprint', restore);
  const t0 = Date.now();
  try { window.print(); } catch { }
  // si el navegador no abre la ventana de imprimir (pasa en algunas vistas previas), avisamos
  if (Date.now() - t0 < 80) setTimeout(() => { restore(); toast('Este navegador no me deja imprimir aquí. Abre el archivo en Chrome o Edge, o usa «Guardar imagen».', 'warn'); }, 300);
}

/* ---------------- avisos ---------------- */
function toast(text, kind = '', withUndo = false) {
  const t = document.createElement('div');
  t.className = 'toast ' + kind;
  t.innerHTML = `<span>${esc(text)}</span>${withUndo ? '<button>Deshacer</button>' : ''}`;
  if (withUndo) t.querySelector('button').onclick = () => { undo(); t.remove(); };
  $('#toasts').appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, kind === 'warn' ? 4200 : 2600);
}

/* ---------------- eventos ---------------- */
function bindUI() {
  $$('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', ICON[el.dataset.icon]));
  $('#undoBtn').onclick = undo;
  $('#addPhotos').onclick = () => photoState === 'needs-permission' ? reconnectPhotos() : (photos.size ? openPhotosModal() : pickPhotoFolder());
  $('#addOrla').onclick = () => pickOrla();
  $('#privBtn').onclick = openPrivacy;
  $('#autoBtn').onclick = openAuto;
  $('#dsg').addEventListener('click', e => { if (e.target.closest('[data-auto]')) { e.stopPropagation(); openAuto(); } });
  $('#shareBtn').onclick = openShare;
  $('#themeBtn').onclick = openSettings;
  $('#helpBtn').onclick = startTour;
  $('#tip').onclick = e => { if (e.target.closest('#tipNext')) tourStep(tour.i + 1); if (e.target.closest('#tipSkip')) endTour(); if (e.target.closest('#tipBack')) tourStep(tour.i - 1); };
  window.addEventListener('resize', () => tour && placeTip());
  $('#roomTools').onclick = e => {
    if (e.target.closest('#allBack')) allToList();
    if (e.target.closest('#zIn')) setViewZoom(viewZoom * 1.25);
    if (e.target.closest('#zOut')) setViewZoom(viewZoom / 1.25);
    if (e.target.closest('#zFit')) { setViewZoom(1); centerRoom(); }
  };
  bindZoom();
  setupPWA();
  $('#installBtn').onclick = installApp;
  $('#classBtn').onclick = openClasses;
  $('#addStuBtn').onclick = openAddStudents;
  $('#list').addEventListener('click', e => { if (e.target.closest('[data-guide]')) { e.stopPropagation(); return openOrlaGuide(); } if (e.target.closest('[data-sample]')) { e.stopPropagation(); return openSample(); } const b = e.target.closest('[data-add]'); if (!b) return; e.stopPropagation(); ({ orla: pickOrla, photos: pickPhotoFolder, list: openAddStudents })[b.dataset.add](); });
  $('#q').oninput = e => { query = e.target.value; renderList(); paintHues($('#list')); };

  $('#pdfInput').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importOrla(f); };
  $('#dirInput').onchange = async e => {
    clearPhotos();
    const files = [...e.target.files].filter(f => IMG.test(f.name)); e.target.value = '';
    toast(`Preparando ${files.length} fotos…`);
    await addPhotos(files);
    photoState = 'session'; photoDir = null; afterPhotos();
  };

  $('#banner').onclick = e => {
    if (e.target.closest('#startMine')) openWizard(1);
    if (e.target.closest('#tourBtn')) startTour();
    if (e.target.closest('#dlBtn')) installApp();
    if (e.target.closest('#reconnect')) reconnectPhotos();
  };
  $('#arrTabs').onclick = e => {
    if (e.target.closest('#newArrBtn')) return openNewArrangement();
    const t = e.target.closest('[data-arr]');
    if (t && t.dataset.arr !== cls().currentArrangementId) { cls().currentArrangementId = t.dataset.arr; save(); render(); renderDrawer(); }
  };
  $('#arrTabs').ondblclick = e => { const t = e.target.closest('[data-arr]'); if (t) openEditArrangement(t.dataset.arr); };

  // un clic coge al alumno; otro clic en un sitio lo lleva allí · doble clic abre su ficha
  document.addEventListener('click', e => {
    if (brush || e.target.closest('button,input,.modal')) return;
    let seat = e.target.closest('#stage .seat');
    if (picked && !seat) { const at = document.elementFromPoint(e.clientX, e.clientY); seat = at && at.closest('#stage .seat'); }
    if (picked && seat) {
      if (seat.dataset.sid === picked) return unpick();
      const sid = picked; unpick(); place(sid, seat.dataset.seat); return;
    }
    const el = e.target.closest('.seat.filled,.stu');
    if (el) return pick(el.dataset.sid);
    if (picked && e.target.closest('aside.side') && seatOf(arr(), picked)) { const sid = picked; unpick(); place(sid, null); setSideTab('list'); return; }
    if (picked && !e.target.closest('aside.side')) unpick();
  });
  document.addEventListener('dblclick', e => {
    if (brush || e.target.closest('button,input,.modal')) return;
    const el = e.target.closest('.seat.filled,.stu'); if (!el) return;
    unpick(); curStudent = el.dataset.sid; setSideTab('student');
  });

  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); });

  // panel derecho
  [$('#dsg'), $('#swrap'), $('#bopts')].forEach(w => {
  w.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.matches('[data-closedrawer]')) return closeDrawer();
    if (t.matches('.pcolor')) { e.stopPropagation(); return openColorPop(t); }
    if (t.dataset.set) return setLayout({ [t.dataset.set]: /^\d+$/.test(t.dataset.val) ? +t.dataset.val : t.dataset.val });
    if (t.dataset.step) { const L = arr().layout, v = L[t.dataset.step] + +t.dataset.d; if (v >= 1 && v <= 40) setLayout({ [t.dataset.step]: v }); return; }
    if (t.dataset.addx) return addExtraUI(+t.dataset.addx);
    if (t.dataset.stab) return;
    if (t.dataset.shape) { S.settings.shape = t.dataset.shape; commit(); return renderDrawer(); }
    if (t.id === 'openFeedback') return openFeedback();
    if (t.id === 'unrot') { snapshot(); delete arr().layout.rot; return commit(); }
    if (t.id === 'addPista') { snapshot(); S.settings.customPistas = [...customPistas(), { id: uid(), label: 'Nueva pista', color: '#e58fb6' }]; commit(); renderBrushbar(); setTimeout(() => { const ins = $$('.plabel'); const last = ins[ins.length - 1]; last && (last.focus(), last.select()); }, 30); return; }
    if (t.dataset.delpista) { snapshot(); const id = t.dataset.delpista; S.settings.customPistas = customPistas().filter(c => c.id !== id); for (const c of S.classes) for (const st2 of c.students) if (st2.flags) delete st2.flags[id]; commit(); return; }
    if (t.id === 'fitSeats') { const L = arr().layout; return setLayout({ groups: Math.max(1, Math.ceil(cls().students.length / L.groupSize)) }); }
    if (t.dataset.accent) { S.settings.accent = t.dataset.accent; save(); render(); renderDrawer(); return; }
    if (t.dataset.size) { S.settings.size = t.dataset.size; save(); render(); renderDrawer(); return; }
    if (t.dataset.tag !== undefined) { snapshot(); const st = stu(curStudent); st[t.dataset.tag] = st[t.dataset.tag] === t.dataset.val ? '' : t.dataset.val; commit(); return; }
    if (t.dataset.cflag) { snapshot(); const st = stu(curStudent); st.flags = st.flags || {}; if (st.flags[t.dataset.cflag]) delete st.flags[t.dataset.cflag]; else st.flags[t.dataset.cflag] = true; commit(); return; }
    if (t.dataset.flip) { snapshot(); const st = stu(curStudent); st[t.dataset.flip] = !st[t.dataset.flip]; commit(); return; }
    if (t.dataset.unpair) { snapshot(); const c = cls(); c.conflicts = c.conflicts.filter(x => x.id !== t.dataset.unpair); commit(); return; }
    if (t.dataset.reason !== undefined) {
      const other = $('#pairWith').value; if (!other) return;
      snapshot(); cls().conflicts.push({ id: uid(), a: curStudent, b: other, reason: t.dataset.reason }); commit();
      const a = arr(), k1 = seatOf(a, curStudent), k2 = seatOf(a, other);
      toast(k1 && k2 && groupOf(k1) === groupOf(k2) ? 'Ahora mismo comparten mesa' : 'Anotado. Te avisaré si los pones juntos.', k1 && k2 && groupOf(k1) === groupOf(k2) ? 'warn' : '');
      return;
    }
    if (t.id === 'toList') { place(curStudent, null); return setSideTab('list'); }
    if (t.id === 'cropBtn') return openCrop(stu(curStudent));
    if (t.id === 'seatAlone') return seatAlone(curStudent);
    if (t.id === 'swapNames') { const f = $('#firstIn').value, l = $('#lastIn').value; $('#firstIn').value = l; $('#lastIn').value = f; return setNames(l, f); }
    if (t.id === 'rmStu') {
      const s = stu(curStudent);
      confirmBox(`¿Quitar a ${s.name} de la clase?`, 'Se borra también de las distribuciones y del historial. Puedes deshacerlo justo después.', 'Quitar', () => {
        snapshot(); const c = cls();
        c.students = c.students.filter(x => x.id !== s.id);
        c.conflicts = c.conflicts.filter(x => x.a !== s.id && x.b !== s.id);
        c.arrangements.forEach(o => { const k = seatOf(o, s.id); if (k) delete o.seats[k]; });
        curStudent = null; commit(); setSideTab('list'); toast(`${s.name} ya no está en la clase`, '', true);
      });
    }
  });
  w.addEventListener('change', e => {
    if (e.target.id === 'zoom') { S.settings.zoom = +e.target.value; save(); }
    if (e.target.matches('.plabel')) { const k = e.target.dataset.k, v = e.target.value.trim(); if (v) { snapshot(); if (k.startsWith('c_')) customPistas().find(c => 'c_' + c.id === k).label = v; else { S.settings.pistas = S.settings.pistas || {}; S.settings.pistas[k] = { ...(S.settings.pistas[k] || {}), label: v }; } save(); render(); } }
    if (e.target.matches('.pcolor')) { const k = e.target.dataset.k, v = e.target.value; if (k.startsWith('c_')) customPistas().find(c => 'c_' + c.id === k).color = v; else { S.settings.pistas = S.settings.pistas || {}; S.settings.pistas[k] = { ...(S.settings.pistas[k] || {}), color: v }; } save(); applyPistaColors(); }
    if (e.target.id === 'teacherView') { S.settings.teacherView = e.target.checked; save(); render(); renderDrawer(); }
    if (e.target.id === 'showTags') { S.settings.showTags = e.target.checked; save(); render(); renderDrawer(); }
    if (e.target.id === 'distrae') { snapshot(); stu(curStudent).distrae = e.target.checked; commit(); }
    if (e.target.id === 'pairWith') $('#reasons').hidden = !e.target.value;
    if (e.target.id === 'firstIn' || e.target.id === 'lastIn') setNames($('#firstIn').value, $('#lastIn').value);
  });
  w.addEventListener('input', e => { if (e.target.matches('.pcolor')) document.documentElement.style.setProperty('--c-' + e.target.dataset.k, e.target.value); if (e.target.id === 'zoom') { document.documentElement.style.setProperty('--zoom', e.target.value); $('#zoomv').textContent = Math.round(e.target.value * 100) + '%'; } });
  w.addEventListener('toggle', e => { const d = e.target.closest?.('[data-sec]'); if (d) openSec[d.dataset.sec] = d.open; }, true);
  w.addEventListener('keydown', e => { if ((e.target.id === 'firstIn' || e.target.id === 'lastIn') && e.key === 'Enter') e.target.blur(); });
  });
  document.addEventListener('click', e => { const b = e.target.closest('[data-stab]'); if (b) setSideTab(b.dataset.stab); });

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.target.matches('input,textarea')) { e.preventDefault(); undo(); }
    if (e.key === 'Escape') { if (tour) endTour(); else if (!$('#modal').hidden) closeModal(); else if (picked) unpick(); else if (brush) setBrush(null); }
  });
  bindDnD();
  bindExtras();
  bindRoomDecor();
  bindBrush();
  new ResizeObserver(() => fitRoom()).observe($('#stage'));
}

function setNames(first, last) {
  const st = stu(curStudent); if (!st) return;
  first = first.trim().replace(/\s+/g, ' '); last = last.trim().replace(/\s+/g, ' ');
  if (!first && !last) return;
  const name = [first, last].filter(Boolean).join(' ');
  if (st.first === first && st.last === last && st.name === name) return;
  snapshot();
  if (!st.photo && photos.has(nameKey(st.name))) st.photo = photos.get(nameKey(st.name)).base; // no pierde la foto
  st.first = first; st.last = last; st.name = name;
  save(); render(); // sin repintar la ficha, para no perder el cursor
  const a = $('#swrap .profile2 .avatar'); if (a) { a.dataset.hue = hueOf(name); paintHues($('#swrap')); }
}
function setLayout(patch) {
  const a = arr(), old = a.layout, nl = { ...old, ...patch };
  if (patch.orientation && patch.orientation !== old.orientation) {
    // vertical: aula alargada (más filas); horizontal: aula ancha (filas largas)
    const n = old.groups, o = patch.orientation, rowsT = Math.max(1, o === 'horizontal' ? Math.floor(Math.sqrt(n / 1.5)) : o === 'square' ? Math.round(Math.sqrt(n)) : Math.round(Math.sqrt(n * 1.4)));
    nl.cols = Math.max(1, Math.min(n, Math.ceil(n / rowsT)));
  }
  if (patch.groupSize && patch.groupSize !== old.groupSize) {
    const seated = old.groups * old.groupSize;
    nl.groups = Math.max(1, Math.ceil(Math.max(seated, cls().students.length) / patch.groupSize));
    nl.cols = Math.min(nl.cols, nl.groups);
  }
  snapshot();
  if (['groups', 'cols', 'groupSize', 'orientation'].some(k => patch[k] !== undefined && patch[k] !== old[k])) delete nl.rows; // se recoloca la cuadrícula
  let overflow = 0;
  if (nl.groupSize !== old.groupSize) {
    const placed = seatIds(old).map(k => a.seats[k]).filter(Boolean), ids = seatIds(nl);
    // las mesas sueltas conservan a sus alumnos
    const keepX = Object.fromEntries(Object.entries(a.seats).filter(([k]) => typeof groupOf(k) === 'string'));
    const gridIds = ids.filter(k => typeof groupOf(k) === 'number'); const xs = new Set(Object.values(keepX));
    a.seats = { ...keepX }; placed.filter(x => !xs.has(x)).forEach((s, i) => { if (i < gridIds.length) a.seats[gridIds[i]] = s; else overflow++; });
  } else if (nl.groups < old.groups) {
    for (const k of Object.keys(a.seats)) if (typeof groupOf(k) === 'number' && groupOf(k) >= nl.groups) { delete a.seats[k]; overflow++; }
  }
  a.layout = nl;
  commit();
  if (overflow) toast(`${overflow} alumno${overflow > 1 ? 's vuelven' : ' vuelve'} a la lista por falta de sitio`, 'warn', true);
}

/* ---------------- arranque ---------------- */
async function boot() {
  try { await DB.open(); S = await DB.get('state'); } catch { toast('Este navegador no permite guardar. Los cambios se perderán al cerrar.', 'warn'); }
  if (!S) { S = demoState(); save(); }
  // la clase de ejemplo se renueva si es de una versión anterior (otros alumnos de muestra)
  { const i = S.classes.findIndex(c => c.demo); if (i >= 0 && S.classes[i].students[0]?.name !== DEMO_NAMES[0]) { const fresh = demoState().classes.find(c => c.demo); if (S.currentClassId === S.classes[i].id) S.currentClassId = fresh.id; S.classes[i] = fresh; save(); } }
  try { navigator.storage?.persist?.(); } catch { }
  bindUI();
  await loadOrlaPhotos();
  render();
  if (cls().demo && !S.settings.tourDone) setTimeout(() => { if (cls().demo && !S.settings.tourDone && !tour) startTour(); }, 700);
  try {
    const h = await DB.get('photoDir');
    if (h) {
      photoDir = h;
      const p = await h.queryPermission({ mode: 'read' });
      if (p === 'granted') { await readDir(h); photoState = 'loaded'; render(); }
      else { photoState = 'needs-permission'; render(); }
    }
  } catch { }
}
boot();
