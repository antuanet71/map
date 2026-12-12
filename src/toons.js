/* ---------------- retratos ilustrados de la clase de ejemplo ----------------
   Dibujos originales hechos con SVG: trazo oscuro grueso, colores planos y caras sonrientes.
   Solo se usan en la clase de ejemplo; tus alumnos llevan sus propias fotos. */
const TOON_INK = '#2b2522';
const TOON_SKIN = ['#f6d3b8', '#eec1a0', '#e0a77f', '#c98a5e', '#a86b45', '#7d4e32'];
const TOON_HAIR = { negro: '#2e2622', castano: '#6b4227', claro: '#a8703d', rubio: '#e2b552', pelirrojo: '#c4532b', cobrizo: '#8e3d22' };
const TOON_BG = ['#ffe7b3', '#d9f0e3', '#dde8fb', '#f6dcef', '#e9e1fb', '#fde0cf', '#d8f1f3', '#eef3c8'];
// [piel, pelo, color pelo, camiseta, ojos, extra] · uno por alumno de la clase de ejemplo
const TOON_CAST = [
  [0, 'coletas', 'castano', '#e85d75', 'cerrados', 'lazo'],      // Lucía
  [1, 'despeinado', 'claro', '#3d8bd9', 'cerrados', ''],         // Hugo
  [2, 'melena', 'negro', '#f2a93b', 'abiertos', 'diadema'],      // Martina
  [0, 'raya', 'rubio', '#4caf7a', 'cerrados', 'pecas'],          // Mateo
  [3, 'rizos', 'negro', '#9b6ad6', 'cerrados', ''],              // Sofía
  [1, 'corto', 'pelirrojo', '#f07c3c', 'abiertos', 'pecas'],     // Leo
  [0, 'largo', 'pelirrojo', '#2fb5a8', 'cerrados', 'gafas'],     // Valeria
  [4, 'rapado', 'negro', '#e8c33a', 'cerrados', ''],             // Daniel
  [1, 'cola', 'rubio', '#5b7be0', 'abiertos', ''],               // Paula
  [2, 'despeinado', 'castano', '#d9534f', 'cerrados', 'gorra'],  // Álvaro
  [5, 'rizos', 'negro', '#f2a93b', 'cerrados', 'diadema'],       // Julia
  [0, 'raya', 'castano', '#7a64d8', 'abiertos', 'gafas'],        // Manuel
  [1, 'melena', 'rubio', '#3fb37f', 'cerrados', ''],             // Emma
  [3, 'corto', 'negro', '#3d8bd9', 'cerrados', ''],              // Pablo
  [0, 'cola', 'cobrizo', '#e85d9e', 'cerrados', 'pecas'],        // Carla
  [2, 'rizos', 'castano', '#f07c3c', 'abiertos', ''],            // Adrián
  [1, 'coletas', 'negro', '#45b0d9', 'cerrados', ''],            // Alba
  [4, 'despeinado', 'negro', '#8bc34a', 'cerrados', 'gafas'],    // Diego
  [0, 'largo', 'rubio', '#b06ad6', 'abiertos', 'lazo'],          // Noa
  [2, 'raya', 'negro', '#f2a93b', 'cerrados', ''],               // Marcos
  [3, 'melena', 'castano', '#e8c33a', 'cerrados', 'gafas'],      // Irene
  [1, 'rapado', 'claro', '#d9534f', 'abiertos', ''],             // Bruno
  [5, 'cola', 'negro', '#2fb5a8', 'cerrados', ''],               // Lola
  [0, 'corto', 'rubio', '#5b7be0', 'cerrados', 'gorra']          // Iker
];
function toonSVG(i) {
  const [sk, hair, hc, shirt, eyes, extra] = TOON_CAST[i % TOON_CAST.length];
  const skin = TOON_SKIN[sk], H = TOON_HAIR[hc], bg = TOON_BG[i % TOON_BG.length];
  const st = `stroke="${TOON_INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const back = {
    melena: `<path d="M50 104 C46 60 70 46 100 46 C130 46 154 60 150 104 L152 140 Q100 150 48 140 Z" fill="${H}" ${st}/>`,
    largo: `<path d="M50 100 C46 58 70 46 100 46 C130 46 154 58 150 100 L156 176 Q100 186 44 176 Z" fill="${H}" ${st}/>`,
    cola: `<path d="M138 74 C170 80 172 128 154 150 C150 128 150 104 136 92 Z" fill="${H}" ${st}/>`,
    coletas: `<circle cx="46" cy="96" r="17" fill="${H}" ${st}/><circle cx="154" cy="96" r="17" fill="${H}" ${st}/>`
  }[hair] || '';
  const front = {
    despeinado: `<path d="M54 102 C48 62 70 48 96 50 L104 40 L108 51 L120 44 L120 55 C140 58 152 76 146 102 C138 82 124 74 108 74 C96 86 74 84 62 80 C58 88 56 94 54 102 Z" fill="${H}" ${st}/>`,
    corto: `<path d="M56 98 C52 62 74 50 100 50 C126 50 148 62 144 98 C140 84 132 76 120 74 C108 80 90 80 78 74 C66 78 60 86 56 98 Z" fill="${H}" ${st}/>`,
    raya: `<path d="M56 100 C50 60 76 48 102 50 C130 52 150 66 144 100 C140 86 136 78 128 74 C110 74 92 70 84 62 C76 74 64 82 56 100 Z" fill="${H}" ${st}/>`,
    rapado: `<path d="M58 92 C58 62 78 54 100 54 C122 54 142 62 142 92 C130 76 116 72 100 72 C84 72 70 76 58 92 Z" fill="${H}" ${st}/>`,
    rizos: [[64, 76], [76, 60], [94, 52], [112, 52], [128, 60], [140, 76], [146, 94], [54, 94]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${H}" ${st}/>`).join('') + `<path d="M58 92 C66 78 80 72 100 72 C120 72 134 78 142 92 C136 70 120 62 100 62 C80 62 64 70 58 92 Z" fill="${H}"/>`,
    melena: `<path d="M54 100 C50 62 72 50 100 50 C128 50 150 62 146 100 C138 86 130 80 122 78 L118 70 L108 78 L100 68 L92 78 L82 70 L78 78 C68 82 60 90 54 100 Z" fill="${H}" ${st}/>`,
    largo: `<path d="M54 100 C50 62 72 50 100 50 C128 50 150 62 146 100 C134 84 116 72 100 66 C86 74 68 84 54 100 Z" fill="${H}" ${st}/>`,
    cola: `<path d="M56 98 C52 62 74 50 100 50 C126 50 148 62 144 98 C134 82 116 72 96 70 C80 74 66 84 56 98 Z" fill="${H}" ${st}/>`,
    coletas: `<path d="M56 98 C52 62 74 50 100 50 C126 50 148 62 144 98 C136 84 124 76 100 72 C82 74 64 84 56 98 Z" fill="${H}" ${st}/>`
  }[hair] || '';
  const eye = eyes === 'abiertos'
    ? `<ellipse cx="82" cy="98" rx="5.5" ry="7" fill="${TOON_INK}"/><ellipse cx="118" cy="98" rx="5.5" ry="7" fill="${TOON_INK}"/><circle cx="84" cy="95" r="2" fill="#fff"/><circle cx="120" cy="95" r="2" fill="#fff"/>`
    : `<path d="M73 100 Q82 89 91 100" fill="none" ${st}/><path d="M109 100 Q118 89 127 100" fill="none" ${st}/>`;
  const mouth = `<path d="M80 116 Q100 120 120 116 Q118 140 100 141 Q82 140 80 116 Z" fill="#5a2324" ${st}/>`
    + `<path d="M83 118 Q100 121 117 118 L116 124 Q100 127 84 124 Z" fill="#fff"/>`
    + `<path d="M90 135 Q100 128 110 135 Q100 140 90 135 Z" fill="#ef8a8f"/>`;
  const extras = {
    gafas: `<circle cx="82" cy="99" r="13" fill="rgba(255,255,255,.25)" ${st}/><circle cx="118" cy="99" r="13" fill="rgba(255,255,255,.25)" ${st}/><path d="M95 98 Q100 94 105 98" fill="none" ${st}/>`,
    pecas: [[72, 112], [78, 116], [70, 118], [122, 112], [128, 116], [130, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#b9714c"/>`).join(''),
    lazo: `<path d="M118 56 L104 46 L104 66 Z M118 56 L132 46 L132 66 Z" fill="#ff6f91" ${st}/><circle cx="118" cy="56" r="5" fill="#ff6f91" ${st}/>`,
    diadema: `<path d="M58 80 Q100 44 142 80" fill="none" stroke="${TOON_INK}" stroke-width="12" stroke-linecap="round"/><path d="M58 80 Q100 44 142 80" fill="none" stroke="#ffcf4d" stroke-width="6" stroke-linecap="round"/>`,
    gorra: `<path d="M54 84 C54 52 76 42 100 42 C124 42 146 52 146 84 Z" fill="${shirt}" ${st}/><path d="M100 84 L162 84 Q166 94 150 96 L100 94 Z" fill="${shirt}" ${st}/><circle cx="100" cy="43" r="4" fill="${TOON_INK}"/>`
  };
  const pre = extra === 'pecas' || extra === 'gafas' ? '' : (extras[extra] || '');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="22 30 156 156"><rect x="0" y="0" width="200" height="200" fill="${bg}"/>`
    + back
    + `<path d="M28 204 C30 172 54 158 78 156 L122 156 C146 158 170 172 172 204 Z" fill="${shirt}" ${st}/>`
    + `<path d="M84 156 Q100 172 116 156" fill="none" ${st}/>`
    + `<rect x="88" y="132" width="24" height="26" rx="6" fill="${skin}" ${st}/>`
    + `<ellipse cx="56" cy="104" rx="9" ry="11" fill="${skin}" ${st}/><ellipse cx="144" cy="104" rx="9" ry="11" fill="${skin}" ${st}/>`
    + `<ellipse cx="100" cy="100" rx="45" ry="47" fill="${skin}" ${st}/>`
    + front
    + (extra === 'gorra' ? extras.gorra : '')
    + `<ellipse cx="70" cy="116" rx="8" ry="5" fill="#ff8f8f" opacity=".45"/><ellipse cx="130" cy="116" rx="8" ry="5" fill="#ff8f8f" opacity=".45"/>`
    + eye + `<path d="M97 108 Q100 112 104 108" fill="none" stroke="${TOON_INK}" stroke-width="3.5" stroke-linecap="round"/>` + mouth
    + (extra === 'pecas' || extra === 'gafas' ? extras[extra] : (extra === 'gorra' ? '' : pre))
    + `</svg>`;
}
const toonCache = new Map();
function toonPhoto(i) {
  if (!toonCache.has(i)) toonCache.set(i, { url: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(toonSVG(i)) });
  return toonCache.get(i);
}
