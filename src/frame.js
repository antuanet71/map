/* ---------------- Encuadre automático de caras ----------------
   Sin internet ni modelos: busca los tonos de piel que no son del fondo, estima dónde está la cara
   y recorta un cuadrado con la cara centrada y la cabeza entera. Si hace falta alejar, rellena con el color del fondo. */
const FRAME_OUT = 360;
function analyzeFace(src, W, H) {
  const n = 72, sc = n / Math.max(W, H), w = Math.max(8, Math.round(W * sc)), h = Math.max(8, Math.round(H * sc));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(src, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data, px = (x, y) => { const i = (y * w + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
  // color de fondo: bordes superior y laterales
  const border = [];
  for (let x = 0; x < w; x++) border.push(px(x, 0), px(x, 1));
  for (let y = 0; y < h * .6; y++) border.push(px(0, y), px(1, y), px(w - 1, y), px(w - 2, y));
  const med = k => { const v = border.map(p => p[k]).sort((a, b) => a - b); return v[v.length >> 1]; };
  const bg = [med(0), med(1), med(2)];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  let sx = 0, sy = 0, sxx = 0, syy = 0, cnt = 0;
  const mask = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [r, g, b] = px(x, y);
    const cb = 128 - .168736 * r - .331264 * g + .5 * b, cr = 128 + .5 * r - .418688 * g - .081312 * b;
    if (cb >= 77 && cb <= 130 && cr >= 134 && cr <= 178 && r > 70 && r > g && r > b && r - Math.min(g, b) > 12 && dist([r, g, b], bg) > 38) mask[y * w + x] = 1;
  }
  // nos quedamos con la mancha de piel más grande (la cara), no con manos ni fondos parecidos
  const lab = new Int32Array(w * h).fill(-1); let best = -1, bestN = 0; const sizes = [];
  for (let i = 0; i < w * h; i++) if (mask[i] && lab[i] < 0) {
    const id = sizes.length, st = [i]; lab[i] = id; let k = 0;
    while (st.length) { const j = st.pop(); k++; const x = j % w, y = (j / w) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const jj = yy * w + xx; if (mask[jj] && lab[jj] < 0) { lab[jj] = id; st.push(jj); } } }
    sizes.push(k); if (k > bestN) { bestN = k; best = id; }
  }
  if (bestN < w * h * .03) return { bg, face: null };
  // filas de la mancha: la cara es la parte ancha de arriba; el cuello, la estrecha de abajo
  const rows = [];
  for (let y = 0; y < h; y++) { let a = w, b = -1; for (let x = 0; x < w; x++) if (lab[y * w + x] === best) { if (x < a) a = x; if (x > b) b = x; } rows.push(b >= 0 ? [a, b] : null); }
  const top = rows.findIndex(r => r); let bottom = h - 1; while (!rows[bottom]) bottom--;
  const widths = rows.map(r => r ? r[1] - r[0] + 1 : 0), maxW = Math.max(...widths.slice(top, top + Math.max(3, Math.round((bottom - top) * .7)) + 1));
  // la barbilla: donde la mancha se estrecha bajo la parte más ancha
  const wy = widths.indexOf(maxW, top);
  let chin = bottom;
  for (let y = wy; y <= bottom; y++) if (widths[y] < maxW * .62) { chin = y; break; }
  let fx0 = w, fx1 = 0; for (let y = top; y <= chin; y++) if (rows[y]) { fx0 = Math.min(fx0, rows[y][0]); fx1 = Math.max(fx1, rows[y][1]); }
  for (let y = top; y <= chin; y++) for (let x = 0; x < w; x++) if (lab[y * w + x] === best) { sx += x; sy += y; cnt++; }
  const k = 1 / sc;
  return { bg, face: { cx: (sx / cnt + .5) * k, top: top * k, chin: (chin + 1) * k, w: (fx1 - fx0 + 1) * k } };
}
// bandas blancas en los bordes (las fotos de la orla traen una máscara): se recortan
function trimBands(bmp) {
  const W = bmp.width, H = bmp.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(bmp, 0, 0);
  const d = ctx.getImageData(0, 0, W, H).data;
  const white = (x0, y0, x1, y1) => { let n = 0, t = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * W + x) * 4; t++; if (d[i] > 246 && d[i + 1] > 246 && d[i + 2] > 246) n++; } return n / t > .97; };
  const scan = (len, isWhite) => { let k = 0; while (k < len * .16 && isWhite(k)) k++; if (k === 0) return 0; for (let j = k; j < Math.min(len, k + 4); j++) if (isWhite(j)) return 0; return k; };
  const t = scan(H, y => white(0, y, W, y + 1)), b = scan(H, y => white(0, H - 1 - y, W, H - y)), l = scan(W, x => white(x, 0, x + 1, H)), r = scan(W, x => white(W - 1 - x, 0, W - x, H));
  return { x: l, y: t, w: W - l - r, h: H - t - b, cv };
}
async function frameImage(blobOrFile, opts = {}) {
  const bmp0 = await createImageBitmap(blobOrFile), tb = trimBands(bmp0); bmp0.close?.();
  const bmp = await createImageBitmap(tb.cv, tb.x, tb.y, tb.w, tb.h), W = bmp.width, H = bmp.height;
  // la orla de Educamos ya viene bien encuadrada: solo se quitan las bandas y se usa tal cual
  const { bg, face } = opts.keep ? { bg: [255, 255, 255], face: null } : analyzeFace(bmp, W, H);
  // la cara detectada solo se usa si tiene sentido (si no, el fondo o la ropa se confunden con piel)
  const ok = face && face.w > W * .2 && face.w < W * .72 && face.top > H * .03 && (face.chin - face.top) > H * .18 && (face.chin - face.top) < H * .8 && face.cx > W * .25 && face.cx < W * .75;
  let side, cx, cy;
  if (ok) {
    const fh = Math.max(face.chin - face.top, face.w * 1.05);
    const headTop = face.top - fh * .5;                // pelo
    side = Math.max(face.w / .56, (face.chin - headTop) / .84);  // cara ≈ la mitad del ancho, cabeza entera
    side = Math.min(side, Math.max(W, H) * 1.12);
    cx = face.cx;
    cy = (headTop + face.chin) / 2 + side * .02;       // la cabeza un poco por encima del centro
  } else { side = Math.min(W, H); cx = W / 2; cy = H > W ? side / 2 + (H - side) * .12 : H / 2; }
  const cv = document.createElement('canvas'); cv.width = cv.height = FRAME_OUT;
  const ctx = cv.getContext('2d'); ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = `rgb(${bg[0]},${bg[1]},${bg[2]})`; ctx.fillRect(0, 0, FRAME_OUT, FRAME_OUT);
  const s = FRAME_OUT / side;
  ctx.drawImage(bmp, (side / 2 - cx) * s, (side / 2 - cy) * s, W * s, H * s);
  bmp.close?.();
  return await new Promise(r => cv.toBlob(r, 'image/webp', 0.94));
}
