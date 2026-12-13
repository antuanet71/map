/* ---------------- Orla en imagen (JPG, PNG…) ----------------
   Busca los retratos de una orla escaneada o exportada como imagen: manchas «llenas» (fotos) del mismo tamaño,
   colocadas en filas. Los logotipos, rótulos y textos se descartan porque son trazos finos o de otro tamaño.
   Todo ocurre en este navegador: la imagen no sale del ordenador. */
async function detectPortraits(bmp) {
  const W0 = bmp.width, H0 = bmp.height, k = Math.min(1, 700 / Math.max(W0, H0));
  const W = Math.round(W0 * k), H = Math.round(H0 * k);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0, W, H);
  const px = g.getImageData(0, 0, W, H).data;
  // color de fondo: el más común en el borde
  const cnt = new Map();
  const q = i => ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4);
  for (let x = 0; x < W; x += 2) for (const y of [0, H - 1]) { const c = q((y * W + x) * 4); cnt.set(c, (cnt.get(c) || 0) + 1); }
  for (let y = 0; y < H; y += 2) for (const x of [0, W - 1]) { const c = q((y * W + x) * 4); cnt.set(c, (cnt.get(c) || 0) + 1); }
  const bgq = [...cnt.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const bg = [((bgq >> 8) & 15) * 16 + 8, ((bgq >> 4) & 15) * 16 + 8, (bgq & 15) * 16 + 8];
  const fg = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) { const o = i * 4; if (Math.abs(px[o] - bg[0]) + Math.abs(px[o + 1] - bg[1]) + Math.abs(px[o + 2] - bg[2]) > 36) fg[i] = 1; }
  // componentes conexas
  const lab = new Int32Array(W * H), comps = []; let n = 0;
  const stack = [];
  for (let i = 0; i < W * H; i++) {
    if (!fg[i] || lab[i]) continue;
    n++; let x0 = W, y0 = H, x1 = 0, y1 = 0, area = 0; stack.push(i); lab[i] = n;
    while (stack.length) {
      const j = stack.pop(), x = j % W, y = (j / W) | 0; area++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const nb of [j - 1, j + 1, j - W, j + W]) if (nb >= 0 && nb < W * H && fg[nb] && !lab[nb] && Math.abs((nb % W) - x) <= 1) { lab[nb] = n; stack.push(nb); }
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    comps.push({ x0, y0, x1, y1, w, h, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, fill: area / (w * h) });
  }
  // retratos claros: grandes, casi cuadrados y llenos
  const minS = Math.max(W, H) * 0.035;
  const good = comps.filter(c => c.w > minS && c.h > minS && c.w / c.h > 0.6 && c.w / c.h < 1.5 && c.fill > 0.55);
  if (good.length < 2) return [];
  const sides = good.map(c => Math.max(c.w, c.h)).sort((a, b) => a - b), med = sides[sides.length >> 1];
  const core = good.filter(c => Math.max(c.w, c.h) > med * 0.8 && Math.max(c.w, c.h) < med * 1.25);
  const circle = core.filter(c => c.fill < 0.88).length > core.length / 2;
  // filas: centros a la misma altura
  const rows = [];
  for (const c of core.sort((a, b) => a.cy - b.cy)) { const r = rows.find(r => Math.abs(r.cy - c.cy) < med * 0.4); if (r) { r.items.push(c); r.cy = r.items.reduce((s, x) => s + x.cy, 0) / r.items.length; } else rows.push({ cy: c.cy, items: [c] }); }
  // huecos: retratos con fondo blanco que no se ven enteros → se deducen por el paso entre columnas
  const out = [];
  for (const r of rows) {
    const xs = r.items.map(c => c.cx).sort((a, b) => a - b);
    const steps = xs.slice(1).map((x, i) => x - xs[i]).filter(d => d > med * 0.9).sort((a, b) => a - b);
    const step = steps.length ? steps[0] : med * 1.2;
    const loose = comps.filter(c => Math.abs(c.cy - r.cy) < med * 0.6 && c.w > med * 0.25 && c.h > med * 0.25 && c.h < med * 1.3 && c.w < med * 1.3);
    const all = [...new Set([...r.items, ...loose])].map(c => c.cx).sort((a, b) => a - b);
    const first = Math.min(...all), last = Math.max(...all);
    const slots = [];
    for (let x = xs[0]; x >= first - step * 0.45; x -= step) slots.unshift(x);
    for (let x = xs[0] + step; x <= last + step * 0.45; x += step) slots.push(x);
    const hits = slots.map(sx => r.items.find(c => Math.abs(c.cx - sx) < step * 0.35));
    slots.forEach((sx, i) => {
      const hit = hits[i];
      let cx = sx;
      if (!hit) { // hueco: mejor entre los vecinos detectados que acumulando el paso
        const L = hits[i - 1], R = hits[i + 1];
        if (L && R) cx = (L.cx + R.cx) / 2; else if (L) cx = L.cx + step; else if (R) cx = R.cx - step;
      } else cx = hit.cx;
      const cy = hit ? hit.cy : r.cy;
      out.push({ x: (cx - med / 2) / k, y: (cy - med / 2) / k, s: med / k, guessed: !hit });
    });
  }
  out.circle = circle;
  return out;
}
/* recorta cada retrato en cuadrado; si son círculos, rellena las esquinas con el color del borde de la foto */
async function cropPortraits(bmp, boxes) {
  const res = [];
  for (const b of boxes) {
    const S = 360, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high';
    const inset = boxes.circle ? b.s * 0.07 : 0, s = b.s - inset * 2;
    g.fillStyle = '#eceae6'; g.fillRect(0, 0, S, S);
    g.drawImage(bmp, b.x + inset, b.y + inset, s, s, 0, 0, S, S);
    res.push(await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.92)));
  }
  return res;
}
