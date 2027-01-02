// Dessine les illustrations des cartes en 48 x 48, 4 teintes, et écrit sprites.js.
//   node outils/dessiner.js                      vérifie puis écrit sprites.js
//   node outils/dessiner.js --planche a.html     écrit en plus une planche d'aperçu
//   node outils/dessiner.js --lot humains --planche a.html   un seul lot de outils/dessins/, sans toucher à sprites.js
//   node outils/dessiner.js --planche a.html --gros dragon,char   planche agrandie de quelques cartes
//
// Règles de style, appliquées par le code pour que toutes les cartes se ressemblent :
// - lumière en haut à gauche : l'ombre mange le bord bas droit de chaque forme, avec un damier à la limite
// - trait noir de 1 px autour de chaque forme, doublé à 2 px sur le pourtour du sujet
// - teintes : 0 noir, 1 ombre, 2 couleur, 3 lumière
// Une carte = des formes empilées de l'arrière vers l'avant, puis des retouches au pixel (tampon).
const fs = require("fs"), path = require("path"), { dos } = require("./pyramide.js");
const T = 48;

// ---- Masques : tableaux de T x T, 1 = dans la forme ----
const masque = f => { const m = new Uint8Array(T * T); for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) m[y * T + x] = f(x, y) ? 1 : 0; return m; };
const dans = (m, x, y) => x >= 0 && y >= 0 && x < T && y < T && m[y * T + x] === 1;
const ell = (cx, cy, rx, ry = rx, deg = 0) => {
  const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
  return masque((x, y) => { const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s; return (u / (rx + .3)) ** 2 + (v / (ry + .3)) ** 2 <= 1; });
};
const surSegment = (x, y, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)) : 0;
  return [Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy), t];
};
const poly = pts => masque((x, y) => {
  let d = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (surSegment(x, y, pts[i], pts[j])[0] < .45) return true;
    if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d;
  }
  return d;
});
const lisser = (p, ferme) => {
  const r = [], n = p.length, g = i => ferme ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (ferme ? n : n - 1); i++) for (let k = 0; k < 8; k++) {
    const t = k / 8, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    r.push(b.map((_, q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)));
  }
  if (!ferme) r.push(p[n - 1]);
  return r;
};
const courbe = pts => poly(lisser(pts, true));               // contour fermé et souple
const rect = (x, y, l, h) => masque((a, b) => a >= x && b >= y && a < x + l && b < y + h);
const tube = pts => {                                        // membre souple : points [x, y, rayon]
  const p = lisser(pts, false);
  return masque((x, y) => p.some((a, i) => { const b = p[i + 1]; if (!b) return false; const [d, t] = surSegment(x, y, a, b); return d <= a[2] + (b[2] - a[2]) * t + .35; }));
};
const union = (...ms) => masque((x, y) => ms.some(m => dans(m, x, y)));
const inter = (a, b) => masque((x, y) => dans(a, x, y) && dans(b, x, y));
const moins = (a, b) => masque((x, y) => dans(a, x, y) && !dans(b, x, y));
const miroir = m => masque((x, y) => dans(m, T - 1 - x, y));

// ---- Toile ----
function toile() {
  const g = new Int8Array(T * T).fill(-1);
  const pt = (x, y, t) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < T && y < T) g[y * T + x] = t; };
  const sortie = (m, x, y, s) => { for (let k = 1; k < 30; k++) if (!dans(m, Math.round(x + s * k * .7), Math.round(y + s * k * .7))) return k; return 30; };
  const o = {
    pt,
    // t teinte, omb largeur de l'ombre, lum largeur du reflet, trait contour noir
    forme(m, t = 2, { omb = 4, lum = 0, trait = true } = {}) {
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (dans(m, x, y)) {
        const bord = !(dans(m, x - 1, y) && dans(m, x + 1, y) && dans(m, x, y - 1) && dans(m, x, y + 1));
        let c = t;
        if (trait && bord) c = 0;
        else {
          const bas = sortie(m, x, y, 1), haut = sortie(m, x, y, -1), damier = (x + y) % 2 === 0;
          if (omb && (bas <= omb || (bas <= omb + 1 && damier))) c = Math.max(0, t - 1);
          else if (lum && (haut <= lum || (haut <= lum + 1 && damier))) c = Math.min(3, t + 1);
        }
        g[y * T + x] = c;
      }
      return m;
    },
    plat(m, t) { return o.forme(m, t, { omb: 0, trait: false }); },
    trame(m, t) { for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (dans(m, x, y) && (x + y) % 2 === 0) g[y * T + x] = t; },
    trait(pts, t = 0) {
      for (let i = 0; i + 1 < pts.length; i++) {
        const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.ceil(Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]))));
        for (let k = 0; k <= n; k++) pt(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, t);
      }
    },
    tige(pts, t = 3) { o.plat(tube(pts.map(([x, y]) => [x, y, 1.2])), 0); o.trait(pts, t); },   // barre fine de 1 px, bordée de noir
    pli(pts, t = 0) { o.trait(lisser(pts, false), t); },     // ride, couture, cordon
    // Retouche au pixel : "0" à "3" posent une teinte, "." efface, espace laisse
    tampon(x, y, lignes) { lignes.forEach((l, j) => [...l].forEach((c, i) => { if (c !== " ") pt(x + i, y + j, c === "." ? -1 : +c); })); },
    oeil(cx, cy, rx, ry, px, py, pr = 1) { o.forme(ell(cx, cy, rx, ry), 3, { omb: 0 }); o.plat(pr < 1 ? rect(px, py, 2, 2) : ell(px, py, pr), 0); if (pr >= 2) pt(px - 1, py - 1, 3); },
    ecrire(x, y, mot, t = 0) { [...mot].forEach((l, i) => LETTRES[l].forEach((r, j) => [...r].forEach((c, k) => { if (c === "#") pt(x + i * 4 + k, y + j, t); }))); },
    finir() {
      const f = g.slice();
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (g[y * T + x] < 0)
        for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) if (a >= 0 && b >= 0 && a < T && b < T && g[b * T + a] >= 0) f[y * T + x] = 0;
      return Array.from({ length: T }, (_, y) => Array.from(f.slice(y * T, y * T + T), c => c < 0 ? "." : c).join(""));
    },
  };
  return o;
}
const LETTRES = {
  "0": ["###","#.#","#.#","#.#","###"],
  "1": [".#.","##.",".#.",".#.","###"],
  "2": ["##.","..#",".#.","#..","###"],
  "3": ["##.","..#",".#.","..#","##."],
  "4": ["#.#","#.#","###","..#","..#"],
  "5": ["###","#..","##.","..#","##."],
  "6": [".##","#..","###","#.#","###"],
  "7": ["###","..#",".#.",".#.",".#."],
  "8": ["###","#.#","###","#.#","###"],
  "9": ["###","#.#","###","..#","##."],
  "A": [".#.","#.#","###","#.#","#.#"],
  "B": ["##.","#.#","##.","#.#","##."],
  "C": [".##","#..","#..","#..",".##"],
  "D": ["##.","#.#","#.#","#.#","##."],
  "E": ["###","#..","##.","#..","###"],
  "F": ["###","#..","##.","#..","#.."],
  "G": [".##","#..","#.#","#.#",".##"],
  "H": ["#.#","#.#","###","#.#","#.#"],
  "I": ["###",".#.",".#.",".#.","###"],
  "J": ["..#","..#","..#","#.#",".#."],
  "K": ["#.#","#.#","##.","#.#","#.#"],
  "L": ["#..","#..","#..","#..","###"],
  "M": ["#.#","###","###","#.#","#.#"],
  "N": ["##.","#.#","#.#","#.#","#.#"],
  "O": ["###","#.#","#.#","#.#","###"],
  "P": ["##.","#.#","##.","#..","#.."],
  "Q": [".#.","#.#","#.#","###",".##"],
  "R": ["##.","#.#","##.","#.#","#.#"],
  "S": [".##","#..",".#.","..#","##."],
  "T": ["###",".#.",".#.",".#.",".#."],
  "U": ["#.#","#.#","#.#","#.#","###"],
  "V": ["#.#","#.#","#.#","#.#",".#."],
  "W": ["#.#","#.#","###","###","#.#"],
  "X": ["#.#","#.#",".#.","#.#","#.#"],
  "Y": ["#.#","#.#",".#.",".#.",".#."],
  "Z": ["###","..#",".#.","#..","###"],
  "%": ["#.#","..#",".#.","#..","#.#"],
  "!": [".#.",".#.",".#.","...",".#."],
  "?": ["##.","..#",".#.","...",".#."],
  "-": ["...","...","###","...","..."],
  "€": [".###","###.",".#..","###.",".###"],
  " ": ["...","...","...","...","..."],
};

// ---- Les cartes : clé = id de cartes.js ----
const DESSINS = {
  // Un gros dragon assis sur son magot, mallette sous le bras.
  dragon(d) {
    d.forme(poly([[30, 26], [33, 9], [40, 3], [46, 2], [44, 9], [46, 16], [42, 18], [43, 26], [37, 24], [34, 31]]), 1, { omb: 0 });
    d.trait([[34, 9], [45, 3]]); d.trait([[34, 10], [44, 17]]); d.trait([[33, 11], [41, 25]]);
    d.forme(tube([[33, 41, 5], [41, 43, 3.5], [45, 38, 2], [42, 33, 1]]), 2, { omb: 2 });
    d.forme(poly([[38, 34], [40, 27], [46, 33]]), 1, { omb: 0 });
    d.forme(ell(27, 34, 12, 12), 2, { omb: 5 });
    d.forme(tube([[28, 27, 6], [28, 19, 5], [25, 12, 5]]), 2, { omb: 3 });
    d.forme(courbe([[20, 27], [26, 22], [30, 30], [29, 42], [20, 44], [16, 36]]), 3, { omb: 2 });
    for (const y of [29, 33, 37, 41]) d.pli([[19, y], [24, y + 1], [28, y]], 1);
    d.forme(poly([[26, 8], [28, 4], [35, 1], [32, 6], [31, 12]]), 3, { omb: 0 });
    d.forme(courbe([[9, 17], [6, 20], [12, 24], [24, 22], [28, 15], [18, 15]]), 2, { omb: 3 });
    d.forme(courbe([[30, 9], [26, 4], [20, 4], [14, 8], [7, 7], [2, 10], [3, 16], [12, 17], [22, 18], [29, 15]]), 2, { omb: 3, lum: 2 });
    d.tampon(5, 17, ["030030030030030", "030 030 030 030", " 0   0   0   0 "]);
    d.oeil(20, 9, 4, 4, 18, 9, .5);
    d.plat(rect(17, 5, 7, 3), 1); d.trait([[16, 7], [24, 9]]); d.trait([[16, 6], [24, 8]]);
    d.tampon(4, 10, ["00", " 0"]);
    d.forme(ell(17, 43, 7, 3.5), 2, { omb: 1 }); d.forme(ell(35, 43, 7, 3.5), 2, { omb: 1 });
    for (const x of [10, 14, 18, 29, 33, 37]) d.tampon(x, 43, [" 0 ", "030", "030"]);
    d.forme(poly([[3, 23], [10, 21], [12, 29], [5, 30]]), 3, { omb: 0 }); d.forme(poly([[9, 22], [16, 23], [15, 30], [8, 29]]), 3, { omb: 0 });
    d.trait([[11, 25], [13, 25]], 1); d.trait([[10, 27], [13, 27]], 1); d.trait([[6, 25], [7, 25]], 1);
    d.forme(rect(2, 28, 17, 12), 1, { omb: 0 });
    d.trait([[3, 29], [17, 29]], 2); d.trait([[3, 33], [17, 33]]); d.tampon(6, 32, ["000", "030", "000"]);
    d.forme(tube([[30, 26, 3.5], [24, 32, 3], [17, 34, 3]]), 2, { omb: 2 });
    d.tampon(12, 32, ["0000", "3330", "0000", "3330", "0000", "3330", "0000"]);
  },
  // Rideau baissé, deux yeux dans le noir, des doigts qui tiennent bon.
  rempart(d) {
    d.forme(rect(5, 8, 38, 38), 2, { omb: 2 });
    d.forme(poly([[2, 9], [6, 2], [41, 2], [45, 9]]), 1, { omb: 0, lum: 2 });
    d.forme(rect(8, 11, 32, 21), 0, { omb: 0 });
    d.plat(rect(9, 11, 30, 9), 3); for (const y of [15, 19]) { d.plat(rect(9, y - 1, 30, 1), 2); d.plat(rect(9, y, 30, 1), 1); }
    d.oeil(17, 26, 5, 4, 18, 26, 1.2); d.oeil(30, 26, 5, 4, 29, 26, 1.2);
    for (const k of [0, 1, 2]) { d.trait([[11, 20 + k], [22, 23 + k]]); d.trait([[36, 20 + k], [25, 23 + k]]); }
    for (const x of [9, 30]) d.tampon(x - 1, 17, [" 00 00 00 ", "0330330330", "0330330330", "0220220220", " 00 00 00 "]);
    d.forme(rect(12, 3, 23, 12), 3, { omb: 0 }); d.ecrire(14, 8, "FERME"); d.pt(32, 5, 0); d.pt(31, 6, 0);
    d.forme(rect(1, 31, 46, 5), 3, { omb: 1 });
    d.trait([[6, 40], [41, 40]]); for (const [x, y] of [[14, 36], [28, 36], [8, 41], [21, 41], [35, 41]]) d.trait([[x, y], [x, y + 4]]);
  },
  // Survêtement, sifflet, pupilles en tête d'épingle.
  capitaine(d) {
    d.forme(courbe([[3, 48], [6, 38], [16, 34], [32, 34], [42, 38], [45, 48], [24, 52]]), 1, { omb: 3, lum: 1 });
    for (const x of [6, 9]) { d.pli([[x, 47], [x + 1, 41], [x + 5, 36]], 3); d.pli([[47 - x, 47], [46 - x, 41], [42 - x, 36]], 3); }
    d.forme(ell(9, 21, 3, 5), 2, { omb: 1 }); d.forme(ell(39, 21, 3, 5), 2, { omb: 1 });
    d.forme(courbe([[11, 10], [36, 10], [38, 22], [37, 33], [30, 39], [18, 39], [11, 33], [10, 22]]), 2, { omb: 3 });
    d.forme(courbe([[10, 11], [12, 3], [24, 1], [36, 3], [38, 11], [24, 10]]), 1, { omb: 0, lum: 2 });
    d.forme(courbe([[7, 12], [24, 8], [41, 12], [38, 14], [24, 12], [10, 14]]), 0, { omb: 0 });
    d.oeil(17, 18, 5, 5, 18, 18, .5); d.oeil(31, 18, 6, 6, 30, 19, .5);
    d.tampon(13, 16, ["1", " 1", "1"]); d.tampon(34, 14, [" 1", "1", " 1"]); d.tampon(33, 21, ["1", " 1"]); 
    d.forme(ell(24, 24, 5, 3.5), 2, { omb: 1, lum: 1 });
    d.tampon(19, 25, [" 000 000 ", " 333 333 ", "3333 3333", " 33   3  ", "     3   "]);
    d.forme(courbe([[13, 31], [24, 30], [36, 31], [34, 36], [24, 38], [14, 36]]), 3, { omb: 0 });
    d.trait([[13, 34], [35, 34]]); for (const x of [17, 21, 25, 29, 33]) d.trait([[x, 31], [x, 37]]);
    d.forme(rect(24, 40, 11, 4), 3, { omb: 0 }); d.forme(ell(22, 43, 4, 4), 3, { omb: 1 }); d.plat(rect(21, 42, 3, 3), 0);
  },
  // Le gant d'abord, le médecin ensuite.
  guerisseur(d) {
    d.forme(courbe([[14, 48], [18, 35], [27, 31], [38, 32], [46, 38], [47, 48], [30, 52]]), 3, { omb: 4 });
    d.forme(poly([[27, 32], [36, 32], [32, 42]]), 1, { omb: 0 });
    d.trait([[27, 32], [31, 43], [31, 47]]);
    d.forme(ell(43, 19, 2.5, 4), 3, { omb: 1 });
    d.forme(courbe([[22, 8], [31, 4], [41, 8], [42, 20], [39, 30], [32, 34], [25, 30], [22, 20]]), 3, { omb: 3 });
    d.forme(courbe([[36, 10], [42, 8], [45, 14], [42, 18], [40, 13]]), 1, { omb: 0 });
    d.plat(poly([[21, 9], [31, 7], [42, 10], [42, 11], [31, 9], [21, 11]]), 0);
    d.forme(ell(29, 6, 5, 5), 2, { omb: 0, lum: 3 }); d.plat(ell(29, 6, 1.2), 0);
    d.forme(ell(27, 18, 4, 4), 3, { omb: 0 }); d.forme(ell(37, 18, 4, 4), 3, { omb: 0 });
    d.plat(rect(24, 15, 7, 2), 2); d.plat(rect(34, 15, 7, 2), 2);
    d.trait([[23, 17], [31, 17]]); d.trait([[33, 17], [41, 17]]); d.plat(rect(25, 18, 2, 2), 0); d.plat(rect(35, 18, 2, 2), 0);
    d.forme(ell(31, 23, 2.5, 3), 2, { omb: 0 });
    d.forme(courbe([[24, 27], [31, 25], [39, 27], [36, 29], [31, 28], [27, 29]]), 0, { omb: 0 }); d.pli([[29, 31], [33, 31], [36, 29]]);
    d.forme(tube([[12, 48, 7], [12, 42, 7]]), 2, { omb: 2 });
    d.forme(tube([[11, 28, 3.4], [10, 14, 3.4], [10, 5, 3]]), 3, { omb: 2 });
    d.forme(courbe([[4, 26], [12, 23], [20, 26], [21, 35], [16, 41], [7, 41], [3, 34]]), 3, { omb: 3 });
    d.plat(rect(9, 22, 4, 5), 3);
    for (const [x, y] of [[16, 26], [18, 30], [18, 34]]) d.forme(ell(x, y, 4, 2.4), 3, { omb: 1 });
    d.forme(tube([[5, 34, 2.5], [10, 34, 2.5], [14, 31, 2.2]]), 3, { omb: 0 });
    d.forme(rect(3, 40, 18, 4), 3, { omb: 0 });
    d.trait([[8, 12], [11, 12]], 2); d.trait([[8, 19], [12, 19]], 2);
  },
  // Bicorne, médaille à même la peau, slip réglementaire.
  stratege(d) {
    d.tige([[41, 30], [45, 46]]); d.trait([[42, 30], [45, 42]]);
    d.forme(tube([[19, 39, 3], [17, 43, 2]]), 3, { omb: 1 }); d.forme(tube([[29, 39, 3], [31, 43, 2]]), 3, { omb: 1 });
    d.forme(courbe([[19, 42], [20, 47], [8, 47], [9, 44], [14, 42]]), 1, { omb: 0 }); d.forme(courbe([[29, 42], [34, 42], [39, 44], [40, 47], [28, 47]]), 1, { omb: 0 });
    d.forme(tube([[34, 25, 3], [40, 28, 2.5]]), 3, { omb: 1 });
    d.forme(courbe([[14, 23], [24, 20], [34, 23], [37, 30], [33, 38], [24, 40], [15, 38], [11, 30]]), 3, { omb: 4 });
    d.forme(courbe([[13, 35], [24, 38], [35, 35], [34, 39], [28, 43], [24, 44], [20, 43], [14, 39]]), 3, { omb: 1 });
    d.trait([[14, 38], [24, 40], [34, 38]], 1); d.trait([[24, 41], [24, 43]]);
    d.tampon(20, 27, ["0  0  0", " 0  0 ", "  00  "]); d.tampon(25, 34, ["0", "0"]);
    d.forme(tube([[12, 25, 3], [8, 31, 2.5], [18, 35, 2.5]]), 3, { omb: 1 });
    d.forme(courbe([[6, 23], [11, 19], [17, 22], [15, 26], [8, 26]]), 2, { omb: 1 }); d.forme(courbe([[31, 22], [37, 19], [42, 23], [40, 26], [33, 26]]), 2, { omb: 1 });
    for (const x of [7, 10, 13, 34, 37, 40]) d.trait([[x, 25], [x, 28]]);
    d.tampon(29, 27, ["01210", "01210", " 000 ", "03330", "03330", " 000 "]);
    d.forme(courbe([[14, 8], [33, 8], [34, 17], [30, 25], [18, 25], [13, 17]]), 3, { omb: 2 });
    d.plat(rect(17, 9, 14, 13), 3);
    d.tampon(16, 12, ["00000    00000", " 0000    0000 ", " 0300    0030 "]);
    d.forme(courbe([[24, 12], [27, 18], [24, 20], [21, 18]]), 2, { omb: 0 });
    d.tampon(15, 18, ["00             00", " 00  00   00  00 ", " 000000000000000 ", "  00000   00000  "]);
    d.trait([[23, 23], [26, 23]]);
    d.forme(courbe([[4, 11], [11, 7], [17, 1], [31, 1], [37, 7], [44, 11], [36, 12], [24, 9], [12, 12]]), 1, { omb: 1, lum: 1 });
    d.forme(ell(24, 5, 3), 3, { omb: 0 }); d.plat(rect(23, 4, 3, 3), 1);
  },
  // Un vautour en costume perché sur le déambulateur.
  devoreur(d) {
    d.forme(courbe([[18, 16], [28, 10], [38, 13], [44, 22], [47, 34], [38, 31], [28, 33], [19, 29]]), 1, { omb: 2, lum: 2 });
    for (const [x, y] of [[44, 32], [39, 30], [34, 31]]) d.pli([[x, y], [x - 2, 25], [x - 6, 19]]);
    d.forme(courbe([[17, 17], [25, 15], [26, 26], [22, 32], [17, 27]]), 3, { omb: 0 });
    d.forme(poly([[19, 19], [22, 19], [23, 27], [21, 30], [18, 27]]), 1, { omb: 0 });
    d.forme(tube([[29, 14, 4], [24, 16, 3.5], [19, 13, 3], [19, 8, 3]]), 3, { omb: 1 });
    d.forme(courbe([[16, 19], [21, 14], [30, 8], [38, 11], [35, 17], [25, 21]]), 3, { omb: 1 });
    for (const [x, y] of [[21, 17], [25, 15], [29, 13], [33, 12]]) d.trait([[x, y], [x + 1, y + 4]], 2);
    d.forme(ell(20, 8, 6.5, 6), 3, { omb: 2 });
    d.forme(courbe([[15, 5], [8, 5], [2, 10], [4, 18], [7, 14], [15, 13]]), 2, { omb: 2, lum: 1 }); d.pli([[14, 11], [9, 10], [6, 12]]);
    d.oeil(19, 8, 4, 4, 17, 8, .5); d.plat(rect(16, 5, 7, 2), 1); d.trait([[14, 6], [23, 7]]);
    d.trait([[23, 10], [25, 14], [24, 21]]);
    d.forme(rect(14, -2, 13, 5), 1, { omb: 0 }); d.trait([[15, 1], [25, 1]], 3); d.plat(rect(10, 2, 20, 2), 0);
    // Déambulateur : pieds arrière, cadre avant, poignées, balles de tennis aux quatre bouts.
    d.tige([[7, 29], [3, 43]]); d.tige([[41, 29], [45, 43]]);
    d.tige([[12, 45], [14, 32], [34, 32], [36, 45]]); d.tige([[13, 38], [35, 38]]);
    d.forme(tube([[7, 29, 1.8], [14, 31, 1.8]]), 1, { omb: 0 }); d.forme(tube([[34, 31, 1.8], [41, 29, 1.8]]), 1, { omb: 0 });
    for (const [x, y] of [[3, 43], [45, 43], [12, 45], [36, 45]]) { d.forme(ell(x, y, 2.4), 2, { omb: 1 }); d.pt(x - 1, y - 1, 3); }
    for (const x of [16, 25]) d.tampon(x, 29, [" 00000 ", "0202020", "0202020", "0202020", "0303030", " 0 0 0 "]);
  },
  // Quatre roues motrices, deux cents mètres de trajet.
  char(d) {
    d.forme(rect(2, 33, 12, 14), 0, { omb: 0 }); d.forme(rect(34, 33, 12, 14), 0, { omb: 0 });
    for (const x of [4, 7, 10, 36, 39, 42]) for (const y of [43, 45]) d.trait([[x, y], [x + 1, y]], 1);
    d.forme(poly([[12, 1], [35, 1], [40, 18], [7, 18]]), 2, { omb: 2, lum: 2 });
    d.forme(poly([[14, 4], [33, 4], [37, 17], [10, 17]]), 1, { omb: 0 });
    d.trait([[15, 5], [12, 15]], 2); d.trait([[17, 5], [14, 15]], 2);
    d.plat(ell(27, 9, 6.5, 5), 0); d.plat(ell(33, 13, 1.5, 3), 0);
    d.forme(ell(27, 12, 5, 5), 3, { omb: 0 }); d.plat(courbe([[21, 9], [26, 5], [32, 7], [33, 10], [28, 8]]), 0);
    d.tampon(22, 10, ["00000000000", " 0300 0300 ", " 0000 0000 ", "  00   00  ", "    222    ", "    000    "]);
    d.forme(rect(1, 13, 6, 6), 2, { omb: 0 }); d.forme(rect(41, 13, 6, 6), 2, { omb: 0 });
    d.forme(courbe([[4, 19], [12, 16], [35, 16], [43, 19], [46, 27], [45, 38], [2, 38], [1, 27]]), 2, { omb: 3, lum: 2 });
    d.trait([[15, 18], [13, 23]]); d.trait([[32, 18], [34, 23]]);
    const phare = poly([[2, 21], [15, 26], [13, 31], [4, 30]]);
    d.forme(phare, 3, { omb: 0 }); d.forme(miroir(phare), 3, { omb: 0 });
    d.plat(ell(10, 27, 1.2), 0); d.plat(ell(37, 27, 1.2), 0); d.trait([[2, 20], [15, 25]]); d.trait([[45, 20], [32, 25]]);
    d.forme(courbe([[15, 26], [32, 26], [35, 36], [24, 37], [12, 36]]), 0, { omb: 0 });
    for (const x of [15, 19, 23, 27, 31]) d.tampon(x - 1, 27, ["333", "333", "030", "000", "030", "333", "333", "333"]);
    // La peluche de quelqu'un, sous le pare-chocs.
    d.forme(ell(18, 43, 2.5), 2, { omb: 0 }); d.forme(ell(29, 43, 2.5), 2, { omb: 0 }); d.forme(ell(23.5, 45, 7, 4), 2, { omb: 0 });
    d.forme(rect(1, 36, 46, 5), 3, { omb: 1 }); d.forme(rect(18, 36, 12, 5), 3, { omb: 0 }); d.trait([[20, 38], [27, 38]]);
    d.tampon(19, 42, ["          ", " 00  00  ", "   33   ", "  3003  "]);
  },
  // Deux kilos de haine.
  fauve(d) {
    d.forme(tube([[33, 39, 2], [41, 37, 1.5], [44, 30, 1]]), 2, { omb: 0 });
    d.forme(tube([[33, 40, 4], [35, 45, 1.5]]), 2, { omb: 1 }); d.forme(rect(30, 44, 7, 3), 3, { omb: 0 });
    d.forme(courbe([[17, 32], [31, 32], [34, 39], [30, 43], [18, 43], [14, 39]]), 2, { omb: 2 });
    for (const x of [18, 28]) { d.forme(tube([[x, 38, 2], [x, 45, 1.5]]), 2, { omb: 0 }); d.plat(rect(x - 1, 36, 3, 2), 2); d.forme(rect(x - 4, 44, 6, 3), 3, { omb: 0 }); }
    d.plat(poly([[21, 41], [23, 39], [25, 41], [25, 46], [21, 46]]), 0);
    const o = courbe([[15, 14], [9, 3], [2, 1], [1, 9], [5, 18], [12, 22]]), i = courbe([[12, 14], [8, 6], [4, 4], [4, 9], [7, 15], [11, 18]]);
    for (const f of [x => x, miroir]) { d.forme(f(o), 2, { omb: 1 }); d.forme(f(i), 1, { omb: 0 }); }
    d.forme(courbe([[10, 13], [17, 6], [30, 6], [37, 13], [38, 22], [33, 30], [24, 33], [14, 30], [9, 22]]), 2, { omb: 3, lum: 2 });
    d.oeil(15, 17, 6, 6, 13, 18, 2); d.oeil(32, 17, 6, 6, 34, 18, 2);
    for (const k of [0, 1]) { d.trait([[9, 10 + k], [20, 13 + k]]); d.trait([[38, 10 + k], [27, 13 + k]]); }
    d.forme(courbe([[18, 22], [24, 19], [29, 22], [34, 28], [30, 34], [17, 34], [13, 28]]), 3, { omb: 0 });
    d.forme(courbe([[15, 28], [24, 25], [32, 28], [30, 33], [24, 34], [17, 33]]), 0, { omb: 0 });
    d.tampon(17, 27, ["  3 33 33 33 3 ", "3 3 33 33 33 3 3", "3 3  3  3  3 3", "3              3".slice(0, 14), "   3 3 3 3 3", "  33 3 3 3 33"]);
    d.forme(courbe([[20, 20], [24, 19], [28, 20], [24, 24]]), 0, { omb: 0 }); d.tampon(21, 20, ["33"]);
    d.trait([[23, 9], [23, 13]], 1); d.trait([[25, 8], [25, 12]], 1);
    d.tampon(12, 32, ["030", "030", "030", " 0 ", "030", " 0 "]);
  },
  // Le vrai, avec les cartes qui y passent.
  trounoir(d) {
    const X = 24, Y = 24, bras = (l, r0) => masque((x, y) => {
      const dx = x - X, dy = y - Y, r = Math.hypot(dx, dy);
      return r < r0 && Math.cos(2 * Math.atan2(dy, dx) - r * .2) > l + Math.max(0, r - 14) * .1;
    });
    d.forme(union(bras(-.35, 24), ell(X, Y, 16)), 1, { omb: 0 });
    d.plat(moins(bras(.3, 21), ell(X, Y, 15)), 2);
    d.plat(ell(X, Y, 14), 3); d.plat(moins(ell(X, Y, 14), ell(X - 2, Y - 2, 14)), 2); d.plat(ell(X, Y, 11.5), 0);
    // Une carte arrive, une autre est déjà avalée à moitié.
    d.forme(poly([[1, 6], [12, 0], [20, 14], [9, 20]]), 3, { omb: 0 }); d.forme(poly([[6, 8], [11, 5], [15, 12], [10, 15]]), 1, { omb: 0 });
    d.forme(poly([[46, 33], [38, 47], [26, 41], [25, 36], [23, 31], [19, 26], [26, 28], [32, 29], [36, 28]]), 3, { omb: 0 }); d.forme(poly([[39, 34], [36, 41], [30, 38], [29, 33], [34, 32]]), 1, { omb: 0 });
  },
  // Emballage soigné, contenu vivant.
  cadeau(d) {
    d.forme(rect(7, 25, 34, 21), 2, { omb: 4 });
    d.forme(rect(20, 29, 8, 17), 3, { omb: 1 });
    d.forme(rect(7, 20, 34, 12), 0, { omb: 0 });
    d.tampon(22, 28, ["3 3 3", "3 3 3"]);
    d.forme(poly([[3, 16], [42, 10], [44, 18], [5, 24]]), 2, { omb: 2, lum: 1 });
    d.forme(poly([[19, 13], [27, 12], [28, 21], [20, 22]]), 3, { omb: 0 });
    d.forme(courbe([[23, 12], [15, 2], [6, 2], [6, 10], [14, 14]]), 3, { omb: 2 }); d.forme(courbe([[23, 12], [31, 1], [40, 1], [41, 9], [32, 13]]), 3, { omb: 2 });
    d.forme(courbe([[18, 11], [12, 6], [9, 6], [11, 10]]), 1, { omb: 0 }); d.forme(courbe([[28, 10], [34, 5], [37, 5], [35, 9]]), 1, { omb: 0 });
    d.tampon(17, 4, ["  00000000  ", " 0333333330 ", "033333333330", "030003300030", "030003300030", "033330033330", " 0333333330 ", "  03030303  ", "  03030303  ", "   000000   "]);
    const coule = pts => { const m = tube(pts); d.forme(m, 1, { omb: 0 }); };
    coule([[11, 31, 2], [11, 37, 2], [11, 40, 3]]); d.trait([[10, 40], [10, 41]], 3);
    coule([[36, 31, 2], [36, 33, 2], [36, 35, 3]]); d.trait([[35, 35], [35, 36]], 3);
    d.plat(rect(8, 28, 32, 3), 0); d.plat(rect(10, 30, 3, 3), 1); d.plat(rect(35, 30, 3, 3), 1);
    d.oeil(15, 27, 4, 3, 16, 26, .5); d.oeil(32, 27, 4, 3, 30, 26, .5);
  },
  // Deux mains coupées, prises au mot.
  mains(d) {
    const main = f => {
      d.forme(f(rect(9, 36, 6, 9)), 3, { omb: 0 }); d.forme(f(union(ell(9, 44, 2), ell(14, 44, 2))), 3, { omb: 0 });
      for (const t of [[[7, 24, 2.4], [3, 13, 2]], [[10, 22, 2.4], [9, 5, 2]], [[14, 22, 2.4], [15, 3, 2]], [[17, 24, 2.4], [21, 8, 2]]]) d.forme(f(tube(t)), 3, { omb: 1 });
      d.forme(f(courbe([[4, 23], [12, 20], [19, 23], [18, 32], [17, 40], [7, 40], [5, 32]])), 3, { omb: 2 });
      d.forme(f(inter(courbe([[4, 23], [12, 20], [19, 23], [18, 32], [17, 40], [7, 40], [5, 32]]), rect(0, 37, 24, 5))), 1, { omb: 0 });
      d.forme(f(tube([[14, 32, 2.6], [19, 28, 2.4], [22, 22, 2]])), 3, { omb: 1 });
      d.plat(f(rect(11, 31, 5, 4)), 3);
      d.plat(f(union(rect(7, 26, 7, 1), rect(6, 29, 5, 1), rect(11, 30, 1, 3))), 2);
    };
    main(m => m);
    main(m => masque((x, y) => dans(m, 47 - x, 47 - y)));
  },
  // La hure, la pomme, le plat du dimanche.
  festin(d) {
    d.forme(ell(24, 41, 22, 5.5), 3, { omb: 2 }); d.forme(ell(24, 39, 18, 4), 2, { omb: 0 });
    for (const x of [7, 12, 35, 40]) d.forme(ell(x, 38, 4, 3), 1, { omb: 0, lum: 1 });
    const o = courbe([[14, 9], [8, 2], [2, 2], [2, 10], [7, 17], [12, 17]]);
    d.forme(o, 2, { omb: 2 }); d.forme(miroir(o), 2, { omb: 2 });
    d.forme(courbe([[12, 9], [24, 4], [35, 9], [39, 21], [37, 34], [24, 40], [10, 34], [8, 21]]), 2, { omb: 3, lum: 2 });
    d.plat(ell(24, 34, 9, 6), 0);
    d.forme(courbe([[14, 20], [24, 16], [33, 20], [34, 26], [24, 29], [13, 26]]), 3, { omb: 2 });
    d.plat(ell(20, 23, 1.5, 2.2), 0); d.plat(ell(28, 23, 1.5, 2.2), 0);
    d.oeil(14, 15, 4, 3, 15, 15, .5); d.oeil(33, 15, 4, 3, 31, 15, .5);
    d.forme(courbe([[4, 17], [6, 23], [6, 33], [2, 33], [1, 24]]), 3, { omb: 1 }); d.forme(rect(2, 32, 4, 11), 1, { omb: 0 });
    d.forme(rect(42, 28, 4, 15), 1, { omb: 0 }); d.tampon(40, 18, ["00000000", "03030300", "03030300", "03030300", "03030300", "03333300", "03333300", "00333000", " 003000 ", " 003000 ", "  0300  "]);
    for (const [a, b] of [[10, 19], [37, 28]]) { d.trait([[a, 12], [b, 13]]); d.trait([[a, 13], [b, 14]]); }
    d.forme(courbe([[24, 31], [29, 30], [34, 33], [34, 39], [30, 45], [24, 45], [18, 45], [14, 39], [14, 33], [19, 30]]), 1, { omb: 0, lum: 1 });
    d.trait([[22, 31], [24, 32], [26, 31]]); d.tampon(17, 34, [" 333", "333", "33", "3"]);
    d.plat(tube([[24, 33, .8], [23, 28, .8]]), 0); d.forme(courbe([[24, 30], [27, 26], [34, 25], [31, 30]]), 1, { omb: 0 }); d.trait([[27, 28], [31, 27]], 3);
  },
};

// Les autres cartes sont rangées par lot dans outils/dessins/*.js : module.exports = outils => ({ id(d) { ... } })
const OUTILS = { T, masque, dans, ell, poly, lisser, courbe, rect, tube, union, inter, moins, miroir };
const LOT = (i => i < 0 ? null : process.argv[i + 1])(process.argv.indexOf("--lot"));
if (LOT) for (const id in DESSINS) delete DESSINS[id];
for (const f of fs.readdirSync(path.join(__dirname, "dessins")).filter(f => f.endsWith(".js")).sort()) {
  if (LOT && f !== LOT + ".js") continue;
  for (const [id, dessin] of Object.entries(require("./dessins/" + f)(OUTILS))) {
    if (DESSINS[id]) throw Error("Carte dessinée deux fois : " + id);
    DESSINS[id] = dessin;
  }
}

// ---- Vérification, écriture, planche ----
function produire() {
  const cartes = require("../cartes.js"), sprites = {};
  for (const id in DESSINS) {
    if (!cartes[id]) throw Error("Carte inconnue : " + id);
    const d = toile(); DESSINS[id](d); const s = d.finir();
    if (s.length !== T || s.some(l => !/^[.0-3]{48}$/.test(l))) throw Error("Format invalide : " + id);
    sprites[id] = s;
  }
  return sprites;
}
function planche(sprites, fichier, gros) {
  const cartes = require("../cartes.js");
  const PAL = { unite: ["#1a0f0c", "#a8321e", "#f08a3c", "#fff0cc"], magie: ["#140c22", "#5b2a9c", "#b98af0", "#fff0e0"] };
  const svg = (id, px) => {
    const p = cartes[id].niveau ? PAL.unite : PAL.magie;
    return `<svg width="${px}" height="${px}" viewBox="0 0 48 48" shape-rendering="crispEdges">` + sprites[id].map((l, y) => [...l.matchAll(/([0-3])\1*/g)].map(m => `<rect x="${m.index}" y="${y}" width="${m[0].length}" height="1" fill="${p[+m[1]]}"/>`).join("")).join("") + "</svg>";
  };
  const ids = gros || Object.keys(sprites), px = gros ? 480 : 240;
  fs.writeFileSync(fichier, `<!doctype html><meta charset="utf-8"><style>body{margin:12px;background:#d8c8a0;font:600 15px sans-serif;color:#1a0f0c}div{display:grid;grid-template-columns:repeat(${gros ? 2 : 4},max-content);gap:12px}p{margin:4px 0 0}nav{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}</style><nav>`
    + ids.map(id => svg(id, 48)).join("") + "</nav><div>" + ids.map(id => `<section>${svg(id, px)}<p>${cartes[id].nom}</p></section>`).join("") + "</div>");
}
if (require.main === module) {
  const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
  const sprites = produire(), tout = { ...sprites, dosUnite: dos(), dosMagie: dos() };
  if (!LOT) fs.writeFileSync(path.join(__dirname, "..", "sprites.js"),
    `// Illustrations originales des cartes, en pixels. Fichier produit par outils/dessiner.js : modifier le dessin là-bas.
// Format : id de cartes.js -> 48 chaînes de 48 caractères. "." transparent, "0" teinte la plus sombre à "3" la plus claire.
const SPRITES = {
${Object.keys(tout).map(id => `  ${id}: [\n${tout[id].map(l => `    "${l}",`).join("\n")}\n  ],`).join("\n")}
};
if (typeof module !== "undefined") module.exports = SPRITES;
`);
  if (arg("--planche")) planche(sprites, arg("--planche"), arg("--gros") && arg("--gros").split(","));
  console.log(Object.keys(sprites).length + (LOT ? " dessins vérifiés, sprites.js inchangé" : " dessins écrits dans sprites.js"));
}
module.exports = { T, toile, OUTILS };
