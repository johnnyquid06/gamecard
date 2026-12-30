// Dessine le logo en pixels et écrit logo.svg (accueil) et icone.svg (onglet) : node outils/logo.js
// Parodie : dessin original, ne pas reprendre le vrai logo ni ses images.
const fs = require("fs"), path = require("path");
const L = 186, H = 94;
const NOIR = "#181010", CREME = "#f8f0d8", OR = "#f8c020", ORANGE = "#f09040", BRIQUE = "#a83018", GRIS = "#585048", CIEL = "#40c8f8";

// Lettres dans une case de 10 de haut : [largeur, points du contour].
const LETTRES = {
  Y: [10, [[-.8, -.4], [3.2, 0], [5, 4], [6.8, 0], [11, -1], [6.6, 6.2], [6.6, 10], [3.4, 11.2], [3.4, 6.2]]],
  U: [10, [[-.5, -.6], [3, 0], [3, 6.6], [4, 7.5], [6, 7.5], [7, 6.6], [7, 0], [10.5, -.8], [10, 7.5], [7.5, 10], [2.5, 10], [0, 7.5]]],
  G: [10, [[10.6, -.8], [9.6, 2.8], [4, 2.8], [3, 4], [3, 6.5], [4, 7.4], [7, 7.4], [7, 6.5], [4.8, 6.5], [5.4, 4.4], [10, 4.4], [10, 10], [2.5, 10], [0, 7.5], [0, 2.5], [2.5, 0]]],
  I: [3.2, [[-.6, -.6], [3.2, 0], [3.2, 10], [0, 11.2]]],
  "-": [4, [[.2, 4], [4.4, 3.6], [3.8, 6.2], [-.4, 6.6]]],
  H: [10, [[-.6, -.6], [3, 0], [3, 3.7], [7, 3.7], [7, 0], [10.6, -1], [10, 10], [7, 11.2], [7, 6.3], [3, 6.3], [3, 10], [0, 11.2]]],
  E: [9, [[-.6, -.4], [9.8, -.9], [8.6, 2.6], [3, 2.6], [3, 3.8], [7.6, 3.6], [6.8, 6.2], [3, 6.2], [3, 7.4], [9.6, 7.2], [8.6, 10.5], [0, 10]]],
  S: [10, [[10.8, -.9], [9.2, 2.7], [3.7, 2.7], [3.2, 3.2], [3.7, 3.8], [8, 3.8], [10, 5.6], [10, 8], [8, 10], [-1, 11], [.4, 7.3], [6.3, 7.3], [6.8, 6.8], [6.3, 6.2], [2, 6.2], [0, 4.4], [0, 2], [2, 0]]],
};
const dedans = (pts, x, y) => {
  let d = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d;
  }
  return d;
};
const toile = (l, h) => ({ l, h, p: Array(l * h).fill(null) });
const poser = (t, x, y, c) => { if (x >= 0 && y >= 0 && x < t.l && y < t.h) t.p[y * t.l + x] = c; };

function ecrire(t, texte, x0, y0, e) {
  const penche = .22, corps = new Set();
  let cx = x0;
  for (const c of texte) {
    const [large, pts] = LETTRES[c];
    const px = pts.map(([x, y]) => [cx + x * e + (10 - y) * e * penche, y0 + y * e]);
    for (let y = 0; y < t.h; y++) for (let x = 0; x < t.l; x++) if (dedans(px, x + .5, y + .5)) corps.add(y * t.l + x);
    cx += (large + 1.5) * e;
  }
  const autour = (r, dx, dy, c) => {
    for (const k of corps) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++)
      if (Math.abs(i) + Math.abs(j) <= r + 1) poser(t, k % t.l + i + dx, Math.floor(k / t.l) + j + dy, c);
  };
  autour(4, 0, 1, CREME); autour(2, 0, 1, NOIR); autour(2, 0, 0, NOIR);
  for (const k of corps) {
    const x = k % t.l, y = Math.floor(k / t.l), v = (y - y0) / (10 * e) + ((x + y) % 2 ? .07 : -.07);
    const haut = !corps.has(k - t.l), bas = !corps.has(k + t.l);
    poser(t, x, y, haut ? CREME : bas ? BRIQUE : v < .42 ? OR : v < .76 ? ORANGE : BRIQUE);
  }
}

// Pyramide à l'envers et son oeil qui n'a pas dormi depuis mardi. 32 x 32.
function pyramide(t, x0, y0) {
  const demi = y => 15 - Math.max(0, y - 5) * .6;
  for (let y = 2; y < 31; y++) for (let x = 0; x < 32; x++) {
    const d = Math.abs(x - 15.5);
    if (d > demi(y)) continue;
    const bord = d > demi(y) - 2 || y < 4 || y > 28;
    poser(t, x0 + x, y0 + y, bord ? NOIR : y === 4 || x - 15.5 < 3 - demi(y) ? CREME : x - 15.5 > demi(y) - 4 ? ORANGE : OR);
  }
  // . rien, # noir, o blanc, r brique, g cerne, b larme
  const oeil = [
    "..############..",
    ".##rrrrrrrrrr##.",
    "##rrrrrrrrrrrr##",
    "################",
    ".#ooor####rooo#.",
    "..#ooo####ooo#..",
    "...##########...",
    "...g........gb..",
    "....gggggggg.bb.",
    "......gggg...bb.",
  ];
  const c = { "#": NOIR, o: CREME, r: BRIQUE, g: GRIS, b: CIEL };
  oeil.forEach((l, y) => [...l].forEach((k, x) => { if (c[k]) poser(t, x0 + 8 + x, y0 + 7 + y, c[k]); }));
}

function svg(t, fichier, titre) {
  const traces = {};
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.l;) {
    const c = t.p[y * t.l + x]; let n = 1;
    while (x + n < t.l && t.p[y * t.l + x + n] === c) n++;
    if (c) traces[c] = (traces[c] || "") + `M${x} ${y}h${n}v1h-${n}z`;
    x += n;
  }
  fs.writeFileSync(path.join(__dirname, "..", fichier), `<svg xmlns="http://www.w3.org/2000/svg" width="${t.l}" height="${t.h}" viewBox="0 0 ${t.l} ${t.h}" shape-rendering="crispEdges"><title>${titre}</title>${Object.entries(traces).map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join("")}</svg>\n`);
}

const logo = toile(L, H);
pyramide(logo, 140, 2);
ecrire(logo, "YU-GI-", 10, 7, 2.4);
ecrire(logo, "HESS", 7, 43, 3.7);
svg(logo, "logo.svg", "Yu-Gi-Hess");
const icone = toile(32, 32);
pyramide(icone, 0, 0);
svg(icone, "icone.svg", "Yu-Gi-Hess");
