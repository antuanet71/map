/* ---------------- Orla de Educamos (PDF) ----------------
   Lector mínimo de PDF hecho a mano: todo ocurre en este navegador, el PDF no sale nunca del ordenador.
   Saca las fotos (JPEG incrustados), el texto que hay justo debajo de cada foto ("1.Apellidos, Nombre (GRUPO)")
   y la cabecera (Clase, Materia, Curso). */
const MAX_PDF = 60 * 1024 * 1024, MAX_INFLATE = 40 * 1024 * 1024; // límites ante PDFs malformados o «bombas» de compresión
async function inflatePDF(bytes) {
  const tryWith = async fmt => {
    const ds = new DecompressionStream(fmt);
    const w = ds.writable.getWriter(); w.write(bytes).catch(() => { }); w.close().catch(() => { });
    const r = ds.readable.getReader(), parts = []; let n = 0;
    try { for (; ;) { const { done, value } = await r.read(); if (done) break; parts.push(value); n += value.length; if (n > MAX_INFLATE) { r.cancel().catch(() => { }); throw new Error('PDF demasiado grande'); } } }
    catch (e) { if (!n) throw e; } // datos con basura al final: nos quedamos con lo leído
    const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
  };
  try { return await tryWith('deflate'); } catch { return await tryWith('deflate-raw'); }
}
function bytesToBin(u8) { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return s; }

async function parseOrlaPDF(u8, opts = {}) {
  if (u8.length > MAX_PDF) throw new Error('PDF demasiado grande');
  const bin = bytesToBin(u8);
  if (!bin.startsWith('%PDF')) throw new Error('No es un PDF');
  // objetos
  const objs = new Map();
  const re = /(\d+)\s+(\d+)\s+obj\b/g; let m;
  while ((m = re.exec(bin))) {
    const start = m.index + m[0].length;
    let end = bin.indexOf('endobj', start); if (end < 0) end = bin.length;
    objs.set(+m[1], { start, end });
  }
  const body = id => { const o = objs.get(id); return o ? (o.str ?? bin.slice(o.start, o.end)) : ''; };
  const dictOf = id => { const b = body(id); const i = b.indexOf('stream'); return i >= 0 ? b.slice(0, i) : b; };
  const ref = (d, key) => { const r = new RegExp('/' + key + '\\s+(\\d+)\\s+\\d+\\s+R').exec(d); return r ? +r[1] : null; };
  const num = (d, key) => {
    const r = new RegExp('/' + key + '\\s+(\\d+)(\\s+\\d+\\s+R)?').exec(d); if (!r) return null;
    return r[2] ? +(/^\s*(\d+)/.exec(body(+r[1])) || [])[1] : +r[1];
  };
  const rawStream = id => {
    const o = objs.get(id); if (!o || o.str !== undefined) return null;
    const b = bin.slice(o.start, o.end); const i = b.search(/stream\r?\n/); if (i < 0) return null;
    const s0 = o.start + i + (b[i + 6] === '\r' ? 8 : 7);
    const len = num(b.slice(0, i), 'Length');
    let s1 = len && bin.slice(s0 + len, s0 + len + 12).match(/^\s*endstream/) ? s0 + len : bin.lastIndexOf('endstream', o.end);
    while (s1 > s0 && (bin[s1 - 1] === '\n' || bin[s1 - 1] === '\r') && !len) s1--;
    return u8.subarray(s0, s1);
  };
  // filtros en cadena: ASCII85 / ASCIIHex (envoltorios de texto) y Flate
  const a85 = u => {
    const t = bytesToBin(u).replace(/^\s*<~/, '').replace(/~>[\s\S]*$/, '').replace(/\s+/g, ''); const out = [];
    for (let i = 0; i < t.length;) {
      if (t[i] === 'z') { out.push(0, 0, 0, 0); i++; continue; }
      const g = t.slice(i, i + 5); i += 5; const n = g.length; if (n < 2) break;
      let v = 0; for (let k = 0; k < 5; k++) v = v * 85 + ((k < n ? g.charCodeAt(k) : 117) - 33);
      const b4 = [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]; out.push(...b4.slice(0, n - 1));
    }
    return new Uint8Array(out);
  };
  const ahx = u => { const h = bytesToBin(u).replace(/>[\s\S]*$/, '').replace(/[^0-9a-f]/gi, ''); const out = new Uint8Array(h.length >> 1); for (let i = 0; i < out.length; i++) out[i] = parseInt(h.substr(i * 2, 2), 16); return out; };
  const filtersOf = d => { const m = /\/Filter\s*(\[[^\]]*\]|\/\w+)/.exec(d); return m ? [...m[1].matchAll(/\/(\w+)/g)].map(x => x[1]) : []; };
  const unwrap = async (d, raw, upto) => {   // aplica los filtros hasta llegar a «upto» (p. ej. DCTDecode: el JPEG)
    let u = raw;
    for (const f of filtersOf(d)) {
      if (f === upto) break;
      if (f === 'ASCII85Decode' || f === 'A85') u = a85(u);
      else if (f === 'ASCIIHexDecode' || f === 'AHx') u = ahx(u);
      else if (f === 'FlateDecode' || f === 'Fl') u = await inflatePDF(u);
      else break;
    }
    return u;
  };
  const stream = async id => {
    const d = dictOf(id), raw = rawStream(id); if (!raw) return '';
    try { return bytesToBin(await unwrap(d, raw)); } catch { return ''; }
  };
  const imageBytes = async id => { const raw = rawStream(id); if (!raw) return null; const d = dictOf(id); return filtersOf(d)[0] === 'DCTDecode' ? raw : unwrap(d, raw, 'DCTDecode'); };
  // dict inline o referencia: devuelve el texto del diccionario de /Key
  const subDict = (d, key) => {
    const r = new RegExp('/' + key + '\\s*(<<|\\d+\\s+\\d+\\s+R)').exec(d); if (!r) return '';
    if (r[1] !== '<<') return dictOf(parseInt(r[1], 10));
    let i = r.index + r[0].length, depth = 1; const st = i;
    while (i < d.length && depth) { if (d.startsWith('<<', i)) { depth++; i += 2; } else if (d.startsWith('>>', i)) { depth--; i += 2; } else i++; }
    return d.slice(st, i - 2);
  };
  const entries = d => { const out = {}; const r = /\/([^\s/<>\[\]()]+)\s+(\d+)\s+\d+\s+R/g; let x; while ((x = r.exec(d))) out[x[1]] = +x[2]; return out; };

  for (const id of [...objs.keys()]) {
    const d = dictOf(id); if (!/\/Type\s*\/ObjStm/.test(d)) continue;
    try {
      const data = await stream(id), n = num(d, 'N') || 0, first = num(d, 'First') || 0;
      const nums = data.slice(0, first).trim().split(/\s+/).map(Number);
      for (let k = 0; k < n; k++) {
        const on = nums[2 * k], off = nums[2 * k + 1], next = k + 1 < n ? nums[2 * k + 3] : data.length - first;
        if (!objs.has(on)) objs.set(on, { str: data.slice(first + off, first + next) });
      }
    } catch { }
  }

  // tablas de caracteres (ToUnicode)
  const fontCache = new Map();
  const hexToStr = h => { let s = ''; for (let i = 0; i + 3 < h.length + 0; i += 4) s += String.fromCharCode(parseInt(h.substr(i, 4), 16)); if (h.length === 2) s = String.fromCharCode(parseInt(h, 16)); return s; };
  async function loadFont(id) {
    if (fontCache.has(id)) return fontCache.get(id);
    const d = dictOf(id), tu = ref(d, 'ToUnicode'), f = { map: new Map(), bytes: /Identity-H|Type0/.test(d) ? 2 : 1, base: (/\/BaseFont\s*\/([^\s/<>\[\]]+)/.exec(d) || [])[1] || '', sub: (/\/Subtype\s*\/(\w+)/.exec(d) || [])[1] || '', enc: (/\/Encoding\s*\/([\w-]+)/.exec(d) || [])[1] || '', tu: !!tu };
    if (tu) {
      const cm = await stream(tu);
      const cs = /begincodespacerange\s*<([0-9a-fA-F]+)>/.exec(cm); if (cs) f.bytes = cs[1].length / 2;
      for (const blk of cm.match(/beginbfchar([\s\S]*?)endbfchar/g) || [])
        for (const x of blk.matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]*)>/g)) f.map.set(parseInt(x[1], 16), hexToStr(x[2]));
      for (const blk of cm.match(/beginbfrange([\s\S]*?)endbfrange/g) || [])
        for (const x of blk.matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(<([0-9a-fA-F]+)>|\[([^\]]*)\])/g)) {
          const a = parseInt(x[1], 16), b = parseInt(x[2], 16);
          if (x[4] !== undefined) { const base = parseInt(x[4], 16); for (let c = a; c <= b && c - a < 65536; c++) f.map.set(c, String.fromCharCode(base + c - a)); }
          else { const arr = [...x[5].matchAll(/<([0-9a-fA-F]*)>/g)]; arr.forEach((y, k) => f.map.set(a + k, hexToStr(y[1]))); }
        }
    }
    fontCache.set(id, f); return f;
  }
  const WIN = { 128: '€', 145: '‘', 146: '’', 147: '“', 148: '”', 150: '–', 151: '—' };
  const decode = (font, bytes) => {
    let s = '';
    if (font && font.map.size) {
      for (let i = 0; i + font.bytes <= bytes.length; i += font.bytes) {
        let c = 0; for (let k = 0; k < font.bytes; k++) c = c * 256 + bytes.charCodeAt(i + k);
        s += font.map.get(c) ?? '';
      }
    } else for (const ch of bytes) { const c = ch.charCodeAt(0); s += WIN[c] || ch; }
    return s;
  };

  const mul = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]];
  const pt = (x, y, M) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  // páginas
  const pages = [...objs.keys()].filter(id => /\/Type\s*\/Page\b(?!s)/.test(dictOf(id))).sort((a, b) => a - b);
  const result = { students: [], header: [] };
  for (const pid of pages) {
    const pd = dictOf(pid);
    let res = subDict(pd, 'Resources');
    if (!res) { const par = ref(pd, 'Parent'); if (par) res = subDict(dictOf(par), 'Resources'); }
    let contentIds = [];
    const ca = /\/Contents\s*\[([^\]]*)\]/.exec(pd);
    if (ca) contentIds = [...ca[1].matchAll(/(\d+)\s+\d+\s+R/g)].map(x => +x[1]); else { const c = ref(pd, 'Contents'); if (c) contentIds = [c]; }
    let content = ''; for (const c of contentIds) content += (await stream(c)) + '\n';

    // intérprete de contenido (solo lo necesario); los formularios (Form XObjects) se recorren por dentro
    const runs = [], imgs = [];
    const fontsFor = async r => { const out = {}; for (const [k, id] of Object.entries(entries(subDict(r, 'Font')))) out[k] = await loadFont(id); return out; };
    const interp = async (content, res, ctm0, depth, clip0 = null, clipId0 = 0) => {
    const fontObjs = await fontsFor(res), xobj = entries(subDict(res, 'XObject'));
    let fsize = 0, ctm = ctm0, clip = clip0, clipId = clipId0, path = null, font = null, tm = [1, 0, 0, 1, 0, 0], tlm = tm, lead = 0;
    const stack = [];
    const addPt = (x, y) => {
      if (typeof x !== 'number' || typeof y !== 'number') return;
      const [px, py] = pt(x, y, ctm);
      if (!path) path = { x0: px, y0: py, x1: px, y1: py };
      else { path.x0 = Math.min(path.x0, px); path.y0 = Math.min(path.y0, py); path.x1 = Math.max(path.x1, px); path.y1 = Math.max(path.y1, py); }
    };
    const tok = /\s*(?:(\/[^\s/<>\[\]()%{}]*)|(\((?:\\[\s\S]|[^\\)])*\))|(<<|>>)|(<[0-9a-fA-F\s]*>)|(\[|\])|([-+]?\d*\.?\d+)|([A-Za-z'"*0-9]+)|(%[^\n]*)|([\s\S]))/y;
    // las cadenas (…) pueden llevar paréntesis anidados: se tratan aparte
    let i = 0; const L = content.length; let operands = [], arrStack = null;
    const readLiteral = () => {
      let depth = 1, out = ''; i++;
      while (i < L && depth) {
        const ch = content[i];
        if (ch === '\\') {
          const n = content[i + 1];
          const esc = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', '(': '(', ')': ')', '\\': '\\' };
          if (n in esc) { out += esc[n]; i += 2; }
          else if (/[0-7]/.test(n)) { const o = /^[0-7]{1,3}/.exec(content.slice(i + 1, i + 4))[0]; out += String.fromCharCode(parseInt(o, 8)); i += 1 + o.length; }
          else i += 2;
        } else { if (ch === '(') depth++; if (ch === ')') { depth--; if (!depth) { i++; break; } } out += ch; i++; }
      }
      return { s: out };
    };
    while (i < L) {
      const ch = content[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '%') { while (i < L && content[i] !== '\n') i++; continue; }
      let v;
      if (ch === '(') v = readLiteral();
      else if (ch === '<' && content[i + 1] !== '<') { const e = content.indexOf('>', i); const h = content.slice(i + 1, e).replace(/\s/g, ''); i = e + 1; let s = ''; for (let k = 0; k < h.length; k += 2) s += String.fromCharCode(parseInt((h.substr(k, 2) + '0').slice(0, 2), 16)); v = { s }; }
      else if (ch === '[') { arrStack = []; i++; continue; }
      else if (ch === ']') { v = { a: arrStack }; arrStack = null; i++; }
      else if (ch === '/') { tok.lastIndex = i; const x = tok.exec(content); i = tok.lastIndex; v = { n: x[1].slice(1) }; }
      else if (/[-+.\d]/.test(ch)) { const x = /^[-+]?\d*\.?\d+/.exec(content.slice(i, i + 32)); if (!x) { i++; continue; } i += x[0].length; v = +x[0]; }
      else if (ch === '<' || ch === '>') { i += 2; continue; } // diccionarios inline: se ignoran
      else {
        const x = /^[A-Za-z'"*0-9]+/.exec(content.slice(i, i + 16)); if (!x) { i++; continue; } i += x[0].length;
        const op = x[0], a = operands; operands = [];
        if (op === 'BI') { const e = content.indexOf('EI', i); i = e < 0 ? L : e + 2; continue; }
        switch (op) {
          case 'q': stack.push({ ctm, clip, clipId }); break;
          case 'Q': { const s = stack.pop(); if (s) ({ ctm, clip, clipId } = s); break; }
          case 'cm': ctm = mul(a.slice(-6), ctm); break;
          // trazados: solo interesa su caja, para saber qué parte de cada foto se ve (recortes rectangulares o circulares)
          case 're': { const [x0, y0, w, h] = a.slice(-4); addPt(x0, y0); addPt(x0 + w, y0 + h); break; }
          case 'm': case 'l': addPt(a[a.length - 2], a[a.length - 1]); break;
          case 'c': for (let k = 0; k + 1 < a.length && k < 6; k += 2) addPt(a[k], a[k + 1]); break;
          case 'v': case 'y': for (let k = 0; k + 1 < a.length && k < 4; k += 2) addPt(a[k], a[k + 1]); break;
          case 'W': case 'W*': if (path) {
            clip = clip ? { x0: Math.max(clip.x0, path.x0), y0: Math.max(clip.y0, path.y0), x1: Math.min(clip.x1, path.x1), y1: Math.min(clip.y1, path.y1) } : { ...path };
            clipId = ++clipCounter;
          } break;
          case 'n': case 'f': case 'F': case 'f*': case 'S': case 's': case 'B': case 'B*': case 'b': case 'b*': path = null; break;
          case 'BT': tm = tlm = [1, 0, 0, 1, 0, 0]; break;
          case 'Tf': font = fontObjs[a[a.length - 2]?.n] || null; fsize = a[a.length - 1]; break;
          case 'TL': lead = a[0]; break;
          case 'Td': tlm = mul([1, 0, 0, 1, a[0], a[1]], tlm); tm = tlm; break;
          case 'TD': lead = -a[1]; tlm = mul([1, 0, 0, 1, a[0], a[1]], tlm); tm = tlm; break;
          case 'Tm': tlm = tm = a.slice(-6); break;
          case 'T*': tlm = mul([1, 0, 0, 1, 0, -lead], tlm); tm = tlm; break;
          case "'": case '"': case 'Tj': case 'TJ': {
            if (op === "'" || op === '"') { tlm = mul([1, 0, 0, 1, 0, -lead], tlm); tm = tlm; }
            const last = a[a.length - 1];
            let s = '';
            if (last && last.a) for (const el of last.a) { if (el && el.s !== undefined) s += decode(font, el.s); else if (typeof el === 'number' && el < -250) s += ' '; }
            else if (last && last.s !== undefined) s = decode(font, last.s);
            const M = mul(tm, ctm), [x, y] = [M[4], M[5]];
            if (s) runs.push({ s, x, y, clip, clipId, rot: Math.abs(M[1]) > Math.abs(M[0]), font: font ? font.base : '', size: +(fsize * Math.hypot(M[0], M[1])).toFixed(2) });
            break;
          }
          case 'Do': {
            const name = a[a.length - 1]?.n, id = xobj[name]; if (!id) break;
            const d = dictOf(id);
            if (/\/Subtype\s*\/Form/.test(d) && depth < 6) {
              const mm = /\/Matrix\s*\[([^\]]*)\]/.exec(d), M = mm ? mm[1].trim().split(/\s+/).map(Number) : [1, 0, 0, 1, 0, 0];
              await interp(await stream(id), subDict(d, 'Resources') || res, mul(M, ctm), depth + 1, clip, clipId);
              break;
            }
            if (!/\/Subtype\s*\/Image/.test(d)) break;
            const p0 = pt(0, 0, ctm), p1 = pt(1, 1, ctm);
            const im = { id, d, x0: Math.min(p0[0], p1[0]), y0: Math.min(p0[1], p1[1]), x1: Math.max(p0[0], p1[0]), y1: Math.max(p0[1], p1[1]) };
            // la foto puede estar recortada (círculo, marco…): nos quedamos con la parte que se ve
            if (clip) {
              const v = { x0: Math.max(im.x0, clip.x0), y0: Math.max(im.y0, clip.y0), x1: Math.min(im.x1, clip.x1), y1: Math.min(im.y1, clip.y1) };
              const W = im.x1 - im.x0, H = im.y1 - im.y0;
              if (v.x1 - v.x0 <= 2 || v.y1 - v.y0 <= 2) break;   // fuera del recorte: no se ve
              if (v.x1 - v.x0 < W * 0.97 || v.y1 - v.y0 < H * 0.97) {
                im.crop = { x: (v.x0 - im.x0) / W, y: (im.y1 - v.y1) / H, w: (v.x1 - v.x0) / W, h: (v.y1 - v.y0) / H };
                Object.assign(im, v);
              }
            }
            imgs.push(im);
            break;
          }
        }
        continue;
      }
      if (arrStack) arrStack.push(v); else operands.push(v);
    }

    if (opts.trace && depth === 0) {
      const mb = /\/MediaBox\s*\[([^\]]*)\]/.exec(pd) || /\/MediaBox\s*\[([^\]]*)\]/.exec(dictOf(ref(pd, 'Parent') || 0)) || [];
      const r2 = v => Math.round(v * 10) / 10;
      (result.trace = result.trace || []).push({
        mediaBox: (mb[1] || '').trim().split(/\s+/).map(Number),
        fonts: Object.values(fontObjs).map(f => ({ base: f.base, sub: f.sub, enc: f.enc, toUnicode: f.tu, bytes: f.bytes })),
        images: imgs.map(im => ({ x0: r2(im.x0), y0: r2(im.y0), x1: r2(im.x1), y1: r2(im.y1), w: num(im.d, 'Width'), h: num(im.d, 'Height'), filter: (/\/Filter\s*\/?\[?\s*\/(\w+)/.exec(im.d) || [])[1] || '', smask: /\/SMask/.test(im.d), bpc: num(im.d, 'BitsPerComponent') })),
        text: runs.map(r => ({ s: r.s, x: r2(r.x), y: r2(r.y), font: r.font, size: r.size, rot: r.rot, clip: r.clip ? [r2(r.clip.x0), r2(r.clip.y0), r2(r.clip.x1), r2(r.clip.y1)] : null }))
      });
    }
    };
    await interp(content, res, [1, 0, 0, 1, 0, 0], 0);

    // agrupa el texto por recorte (cada bloque de nombre tiene el suyo) y lo ordena por líneas
    const blocks = new Map();
    for (const r of runs) { if (r.rot) continue; const k = r.clipId || ('y' + Math.round(r.y)); if (!blocks.has(k)) blocks.set(k, { clip: r.clip, runs: [] }); blocks.get(k).runs.push(r); }
    const blockList = [...blocks.values()].map(b => {
      const lines = [];
      for (const r of [...b.runs].sort((p, q) => q.y - p.y || p.x - q.x)) {
        const ln = lines.find(l => Math.abs(l.y - r.y) < 2.5); if (ln) ln.r.push(r); else lines.push({ y: r.y, r: [r] });
      }
      const text = lines.map(l => l.r.sort((p, q) => p.x - q.x).map(r => r.s).join('').trim());
      const xs = b.runs.map(r => r.x), ys = b.runs.map(r => r.y);
      const box = b.clip || { x0: Math.min(...xs), x1: Math.max(...xs) + 40, y0: Math.min(...ys), y1: Math.max(...ys) + 8 };
      return { lines: text.filter(Boolean), box, used: false };
    });

    // cada foto con el bloque de texto que tiene justo debajo
    const before = result.students.length;
    const photosOnPage = imgs.filter(im => /DCTDecode/.test(im.d) && (im.y1 - im.y0) > (im.x1 - im.x0) * 0.9);
    for (const im of photosOnPage.sort((a, b) => b.y1 - a.y1 || a.x0 - b.x0)) {
      const cx = (im.x0 + im.x1) / 2, h = im.y1 - im.y0;
      let best = null, bd = Infinity;
      for (const b of blockList) {
        if (b.used) continue;
        const bx = (b.box.x0 + b.box.x1) / 2, gap = im.y0 - b.box.y1;
        if (Math.abs(bx - cx) > (im.x1 - im.x0) * 0.75 || gap < -h * 0.25 || gap > h * 0.6) continue;
        const d = Math.abs(gap) + Math.abs(bx - cx);
        if (d < bd) { bd = d; best = b; }
      }
      if (!best) continue;
      best.used = true;
      const raw = await imageBytes(im.id); if (!raw) continue;
      let txt = '';
      for (const l of best.lines) txt += (txt && !/-$/.test(txt) ? ' ' : '') + l;
      txt = txt.replace(/\s+,/g, ',').replace(/\s+/g, ' ').trim();
      const mm = /^\s*(\d+)\s*[.,:)\-]?\s*(.*?)\s*(?:\(([^()]*)\))?\s*$/.exec(txt) || [];
      const name = (mm[2] || txt).replace(/,\s*$/, '').trim();
      if (!name) continue;
      result.students.push({ num: mm[1] ? +mm[1] : null, name, group: (mm[3] || '').trim(), jpeg: raw.slice(), crop: im.crop });
    }
    const photosAll = photosOnPage;
    const viaBlocks = result.students.length - before;
    if (viaBlocks < photosAll.length * 0.6 || !photosAll.length) {
      // otras plataformas: el nombre es el texto que hay justo debajo (o encima) de cada foto, en su columna
      result.students.length = before;
      const used = new Set();
      const textNear = (im, below) => {
        const w = im.x1 - im.x0, h = im.y1 - im.y0;
        const cx = (im.x0 + im.x1) / 2;
        // cada trozo de texto va con la foto cuya columna le queda más cerca (los nombres pueden ser más anchos que la foto)
        const mid = r => r.x + r.s.length * r.size * 0.26;
        const c = runs.filter(r => !r.rot && !used.has(r) && Math.abs(mid(r) - cx) < w * 1.2
          && !photosAll.some(o => o !== im && Math.abs((o.y0 + o.y1) / 2 - (im.y0 + im.y1) / 2) < h * 0.5 && Math.abs(mid(r) - (o.x0 + o.x1) / 2) < Math.abs(mid(r) - cx))
          && (below ? r.y < im.y0 && r.y > im.y0 - h * 0.55 : r.y > im.y1 && r.y < im.y1 + h * 0.3));
        const lines = [];
        for (const r of c.sort((p, q) => q.y - p.y || p.x - q.x)) { const ln = lines.find(l => Math.abs(l.y - r.y) < 2.5); if (ln) ln.r.push(r); else lines.push({ y: r.y, r: [r] }); }
        return { runs: c, text: lines.map(l => l.r.sort((p, q) => p.x - q.x).map(r => r.s).join('')).join(' ') };
      };
      for (const im of photosAll.sort((a, b) => Math.abs(b.y1 - a.y1) > (a.y1 - a.y0) * 0.3 ? b.y1 - a.y1 : a.x0 - b.x0)) {
        let t = textNear(im, true); if (!t.text.trim()) t = textNear(im, false);
        if (!t.text.trim()) continue;
        t.runs.forEach(r => used.add(r));
        const raw = await imageBytes(im.id); if (!raw) continue;
        const txt = t.text.replace(/\s+,/g, ',').replace(/\s+/g, ' ').trim();
        const mm = /^\s*(?:N\s*[º°o]\.?|N\.?\s*º|Núm\.?|#)?\s*(\d+)\s*[.,:)\-ºª]?\s*(.*?)\s*(?:\(([^()]*)\))?\s*$/i.exec(txt) || [];
        const name = (mm[2] || txt).replace(/,\s*$/, '').replace(/\.$/, '').trim();
        if (name) result.students.push({ num: mm[1] ? +mm[1] : null, name, group: (mm[3] || '').trim(), jpeg: raw.slice(), crop: im.crop });
      }
      if (!photosAll.length) {
        const isNum = r => /^\s*(?:N\s*[º°o]\.?|N\.?\s*º|Núm\.?)\s*\d+\s*$/i.test(r.s);
        const labels = runs.filter(r => !r.rot && isNum(r));
        const mid = r => r.x + r.s.length * r.size * 0.26;
        for (const lb of labels.sort((a, b) => Math.abs(b.y - a.y) > 4 ? b.y - a.y : a.x - b.x)) {
          const cx = mid(lb);
          const c = runs.filter(r => !r.rot && !used.has(r) && !isNum(r) && r.y < lb.y && r.y > lb.y - lb.size * 4.5
            && !labels.some(o => o !== lb && Math.abs(o.y - lb.y) < 4 && Math.abs(mid(r) - mid(o)) < Math.abs(mid(r) - cx)));
          if (!c.length) continue;
          c.forEach(r => used.add(r)); used.add(lb);
          const ls = [];
          for (const r of c.sort((p, q) => q.y - p.y || p.x - q.x)) { const ln = ls.find(l => Math.abs(l.y - r.y) < 2.5); if (ln) ln.r.push(r); else ls.push({ y: r.y, r: [r] }); }
          const txt = ls.map(l => l.r.sort((p, q) => p.x - q.x).map(r => r.s).join('')).join(' ').replace(/\s+,/g, ',').replace(/\s+/g, ' ').trim();
          const n = +(/\d+/.exec(lb.s) || [])[0];
          if (txt) result.students.push({ num: Number.isFinite(n) ? n : null, name: txt.replace(/,\s*$/, ''), group: '', jpeg: null });
        }
      }
      const lines = [];
      for (const r of runs.filter(r => !r.rot && !used.has(r)).sort((p, q) => q.y - p.y || p.x - q.x)) { const end = r.x + r.s.length * r.size * 0.48; const ln = lines.find(l => Math.abs(l.y - r.y) < 2.5 && r.x - l.x1 < r.size * 1.6 && r.x > l.x1 - 40); if (ln) { ln.r.push(r); ln.x1 = end; } else lines.push({ y: r.y, x1: end, r: [r] }); }
      result.header.push(...lines.map(l => l.r.map(r => r.s).join('').replace(/\s+/g, ' ').trim()).filter(Boolean));
    } else for (const b of blockList) if (!b.used) result.header.push(...b.lines);
  }
  const hv = key => { for (const l of result.header) { const x = new RegExp('^\\s*' + key + '\\s*:\\s*(.+)$', 'i').exec(l); if (x) return x[1].trim(); } return ''; };
  result.clase = hv('Clase') || hv('Curso y grupo') || hv('Grupo'); result.materia = hv('Materia'); result.curso = hv('Curso escolar') || hv('Curso');
  // otras orlas sin «Clase:» → la línea de cabecera que parezca un curso (3ºA ESO, 5º Primaria…)
  if (!result.clase) result.clase = result.header.find(l => /(\d\s*[ºª°]|\bESO\b|Bachiller|Primaria|Infantil|\bFP\b|\bcurso\b)/i.test(l) && l.length < 40) || '';
  if (opts.trace) {
    result.info = { version: bin.slice(5, 8), pages: pages.length, objects: objs.size };
    for (const k of ['Producer', 'Creator']) { const x = new RegExp('/' + k + '\\s*\\(([^)]{0,80})').exec(bin); if (x) result.info[k.toLowerCase()] = x[1]; }
  }
  const tidy = n => /\p{Ll}/u.test(n) ? n : n.toLowerCase().replace(/(^|[\s,\-'(])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())
    .replace(/(\s)(De|Del|La|Las|Los|Y|E|Da|Do|Dos|Van|Von)(?=\s)/g, (m, a, b) => a + b.toLowerCase());
  for (const st of result.students) st.name = tidy(st.name);
  result.students.sort((a, b) => (a.num ?? 1e9) - (b.num ?? 1e9));
  return result;
}
let clipCounter = 0;
