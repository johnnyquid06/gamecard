// Dessine les avatars des joueurs, avec les outils et le style des cartes, et écrit avatars.js.
//   node outils/avatars.js                     écrit avatars.js
//   node outils/avatars.js --planche a.html    écrit en plus une planche d'aperçu
// Un avatar se lit en 48 px et en 24 px : une tête énorme, un seul accessoire. Parodies de personnalités publiques et types inventés, ni photo ni marque.
const fs = require("fs"), path = require("path"), { T, toile, OUTILS } = require("./dessiner.js");
const { ell, poly, courbe, rect, tube, union, inter, moins, miroir } = OUTILS;

// Épaules de face, qui sortent du cadre.
const epaules = (d, t, haut = 37, o = { omb: 3, lum: 1 }) => d.forme(courbe([[1, 52], [3, haut + 5], [14, haut], [33, haut], [44, haut + 5], [46, 52]]), t, o);
const deux = (d, m, t, o) => { d.forme(m, t, o); d.forme(miroir(m), t, o); };
const traits2 = (d, pts, t = 0) => { d.trait(pts, t); d.trait(pts.map(([x, y]) => [47 - x, y]), t); };
// Dents : bande claire, séparations tous les « pas » pixels.
const dents = (d, x, y, l, h, pas = 3) => { d.forme(rect(x, y, l, h), 3, { omb: 0 }); for (let k = x + pas; k < x + l - 1; k += pas) d.trait([[k, y], [k, y + h - 1]]); };

const AVATARS = {
  // Costume repassé, lunettes de star. Madame suit, à son rythme.
  macaron: ["Président Macaron", (d) => {
    // Madame, derrière l'épaule.
    d.forme(courbe([[26, 48], [28, 36], [37, 33], [46, 37], [49, 48]]), 3, { omb: 2 });
    d.forme(courbe([[26, 28], [25, 12], [30, 3], [38, 1], [45, 5], [47, 16], [47, 31], [40, 34]]), 3, { omb: 2 }); d.pli([[44, 29], [45, 17], [42, 7]], 2); d.pli([[32, 5], [37, 3], [42, 6]], 2);
    d.forme(courbe([[30, 11], [37, 7], [44, 11], [46, 21], [43, 32], [38, 35], [32, 30]]), 2, { omb: 0 });
    d.trait([[34, 9], [42, 9]], 1); d.trait([[35, 11], [43, 11]], 1);
    d.forme(courbe([[30, 13], [37, 13], [37, 19], [32, 20]]), 0, { omb: 0 }); d.forme(courbe([[40, 13], [47, 13], [46, 19], [41, 19]]), 0, { omb: 0 }); d.trait([[36, 14], [41, 14]]); d.trait([[42, 18], [45, 15]], 3); d.trait([[34, 18], [36, 16]], 3);
    d.trait([[39, 19], [39, 23]], 1); d.trait([[38, 24], [40, 24]]); d.trait([[43, 22], [44, 25]], 1); d.trait([[41, 22], [43, 27]], 1); d.trait([[35, 22], [34, 26]], 1);
    d.trait([[36, 27], [41, 27]]); d.trait([[36, 28], [41, 28]], 1); for (const x of [36, 38, 40]) d.trait([[x, 30], [x, 31]], 1);
    // Lui, devant.
    d.forme(courbe([[-3, 52], [-2, 42], [9, 37], [25, 37], [36, 42], [38, 52]]), 1, { omb: 3, lum: 2 });
    d.forme(poly([[11, 37], [23, 37], [17, 48]]), 3, { omb: 0 }); d.forme(poly([[15, 39], [19, 39], [20, 48], [14, 48]]), 0, { omb: 0 });
    d.trait([[10, 38], [15, 48]]); d.trait([[24, 38], [19, 48]]);
    d.forme(ell(3, 21, 2.5, 4), 2, { omb: 1 });
    d.forme(courbe([[5, 9], [17, 5], [28, 9], [31, 20], [28, 32], [18, 41], [8, 33], [4, 21]]), 3, { omb: 3 });
    d.forme(courbe([[3, 17], [2, 8], [8, 1], [19, -1], [29, 3], [32, 10], [31, 17], [28, 11], [22, 8], [18, 11], [13, 7], [7, 11]]), 1, { omb: 2, lum: 2 }); d.pli([[7, 7], [14, 3], [25, 4]], 2);
    d.forme(courbe([[4, 16], [16, 16], [16, 23], [11, 26], [6, 24]]), 0, { omb: 0 }); d.forme(courbe([[19, 16], [31, 16], [30, 23], [25, 26], [20, 23]]), 0, { omb: 0 }); d.trait([[15, 17], [20, 17]]); d.trait([[15, 18], [20, 18]]);
    for (const x of [7, 22]) { d.trait([[x, 22], [x + 4, 18]], 3); d.trait([[x + 2, 23], [x + 6, 19]], 2); }
    d.forme(courbe([[18, 20], [22, 30], [18, 32], [14, 30]]), 3, { omb: 1 });
    d.trait([[11, 35], [17, 36], [24, 33]]); d.trait([[24, 33], [25, 31]]); d.trait([[15, 38], [20, 38]], 1);
    for (const [x, y] of [[4, 43], [30, 43]]) d.tampon(x - 2, y - 2, ["  3  ", "  3  ", "33333", "  3  ", "  3  "]);
  }],
  // Cherche l'intrus sur son crâne. Il a déjà accusé le voisin.
  pouxtine: ["Poux-tine", (d) => {
    epaules(d, 0, 40, { omb: 0 }); d.forme(poly([[17, 40], [30, 40], [24, 48]]), 3, { omb: 0 }); d.forme(poly([[22, 42], [26, 42], [27, 48], [21, 48]]), 1, { omb: 0 }); traits2(d, [[14, 40], [21, 48]], 2);
    deux(d, courbe([[7, 18], [1, 15], [0, 23], [4, 29], [9, 28]]), 2, { omb: 1 }); traits2(d, [[3, 19], [5, 24]]);
    // Un crâne en ampoule, des joues gonflées.
    d.forme(courbe([[7, 14], [12, 4], [24, 0], [35, 4], [40, 14], [39, 22], [43, 30], [37, 40], [24, 44], [10, 40], [4, 30], [8, 22]]), 3, { omb: 4 });
    deux(d, courbe([[7, 21], [6, 12], [10, 5], [12, 9], [10, 15], [10, 21]]), 1, { omb: 0, lum: 1 });
    // Front en colère.
    d.pli([[15, 11], [24, 13], [32, 11]], 1); 
    deux(d, poly([[9, 15], [22, 21], [21, 23], [9, 19]]), 1, { omb: 0 }); d.trait([[23, 16], [22, 20]]); d.trait([[25, 16], [26, 20]]);
    deux(d, poly([[11, 20], [21, 24], [18, 26], [12, 25]]), 3, { omb: 0 }); d.plat(rect(17, 23, 2, 2), 0); d.plat(rect(29, 23, 2, 2), 0);
    traits2(d, [[11, 28], [15, 29], [19, 27]], 1); traits2(d, [[12, 30], [16, 31]], 1);
    d.forme(courbe([[24, 21], [26, 27], [30, 31], [24, 33], [17, 31], [21, 27]]), 2, { omb: 1, lum: 1 }); d.pt(21, 31, 0); d.pt(26, 31, 0);
    traits2(d, [[16, 32], [13, 36], [14, 39]]);
    d.trait([[18, 37], [21, 36], [26, 36], [29, 37]]); d.trait([[18, 37], [17, 39]]); d.trait([[29, 37], [30, 39]]); d.trait([[21, 39], [26, 39]], 1); d.trait([[21, 35], [26, 35]], 2);
    // Les locataires.
    for (const [x, y] of [[15, 2], [28, 4]]) d.tampon(x, y, ["0 0 0", " 000 ", "00100", " 000 ", "0 0 0"]);
    d.tampon(41, 1, ["0 0 0", " 000 ", "00100", " 000 ", "0 0 0"]); d.trait([[38, 2], [39, 3]], 1); d.trait([[37, 5], [39, 5]], 1);
  }],
  // Il ne joue qu'un air, le sien, et sans instrument.
  trumpet: ["Trumpet", (d) => {
    epaules(d, 1, 38); d.forme(poly([[15, 37], [32, 37], [24, 48]]), 3, { omb: 0 }); d.forme(poly([[20, 42], [28, 42], [30, 50], [18, 50]]), 1, { omb: 0, lum: 1 });
    deux(d, ell(7, 23, 3, 5), 2, { omb: 1 });
    d.forme(courbe([[9, 11], [37, 11], [40, 23], [40, 33], [33, 40], [24, 42], [14, 40], [7, 33], [7, 23]]), 2, { omb: 3 });
    // La choucroute, d'un seul tenant.
    deux(d, courbe([[6, 22], [5, 12], [10, 9], [12, 13], [10, 22]]), 3, { omb: 1 });
    d.forme(courbe([[41, 16], [45, 8], [40, 1], [26, -3], [12, 0], [4, 7], [4, 16], [9, 12], [12, 16], [16, 12], [21, 15], [27, 11], [34, 13], [37, 9]]), 3, { omb: 2 });
    d.pli([[7, 11], [11, 5], [22, 2], [36, 3]], 2); d.pli([[12, 12], [16, 7], [26, 5], [39, 7]], 1); d.pli([[20, 12], [25, 8], [33, 8], [41, 11]], 2);
    // Autour des yeux, la marque des lunettes du solarium.
    deux(d, ell(16, 22, 6, 4), 3, { omb: 0, trait: false }); 
    traits2(d, [[10, 19], [15, 17], [21, 20]], 3); traits2(d, [[10, 18], [15, 16], [21, 19]], 1); traits2(d, [[11, 22], [20, 22]]); d.plat(rect(15, 22, 3, 2), 0); d.plat(rect(30, 22, 3, 2), 0); traits2(d, [[12, 26], [17, 27], [20, 25]], 1);
    d.forme(courbe([[24, 21], [28, 28], [24, 30], [19, 28]]), 2, { omb: 1, lum: 1 });
    traits2(d, [[16, 29], [13, 33], [14, 37]], 1); d.trait([[17, 39], [22, 40]], 1);
    // Bouche en cul de poule.
    d.forme(courbe([[17, 34], [21, 31], [24, 32], [27, 31], [31, 34], [28, 38], [20, 38]]), 3, { omb: 1 }); d.forme(ell(24, 34.5, 3, 2), 0, { omb: 0 });
  }],
  // Premier de la classe, section des petits.
  barella: ["Barella", (d) => {
    epaules(d, 1, 39, { omb: 3, lum: 1 }); d.forme(poly([[15, 38], [32, 38], [24, 48]]), 3, { omb: 0 }); d.forme(poly([[22, 42], [26, 42], [27, 50], [21, 50]]), 0, { omb: 0 });
    deux(d, ell(8, 23, 2.5, 5), 3, { omb: 1 });
    d.forme(courbe([[10, 11], [24, 7], [37, 11], [39, 23], [38, 33], [31, 41], [24, 42], [16, 41], [9, 33], [8, 23]]), 3, { omb: 3 });
    // Raie sur le côté, pas un cheveu dehors.
    d.forme(courbe([[7, 20], [6, 9], [12, 2], [24, -1], [36, 2], [42, 9], [40, 20], [37, 12], [29, 9], [17, 10], [11, 13]]), 1, { omb: 2, lum: 1 });
    d.trait([[15, 10], [17, 3]]); d.pli([[20, 7], [28, 3], [37, 7]], 2); d.pli([[21, 9], [29, 6], [37, 10]], 0);
    traits2(d, [[11, 17], [15, 15], [21, 16]]); traits2(d, [[12, 17], [15, 16], [21, 17]]);
    d.oeil(16, 23, 4.5, 3.6, 16, 22, 1.5); d.oeil(31, 23, 4.5, 3.6, 31, 22, 1.5); d.pt(15, 22, 3); d.pt(30, 22, 3);
    d.trait([[23, 23], [22, 28]], 1); d.trait([[22, 29], [25, 29]]);
    // La tétine.
    d.forme(moins(ell(24, 40, 8.5, 7.5), ell(24, 40, 4, 3.6)), 2, { omb: 0 });
    d.forme(union(ell(18, 34, 6, 4.5), ell(29, 34, 6, 4.5)), 1, { omb: 0, lum: 1 }); d.forme(ell(24, 34, 4, 3.6), 3, { omb: 1 }); d.plat(rect(15, 33, 2, 2), 0); d.plat(rect(31, 33, 2, 2), 0);
    deux(d, ell(11, 29, 1.8, 1.2), 2, { omb: 0, trait: false });
  }],
  // À plat, mais jamais d'accord.
  mechancon: ["Méchancon", (d) => {
    // La poche, au bout de sa potence.
    d.tige([[43, 46], [43, 1], [37, 1]]);
    // Dossier et poignée, puis le bonhomme, puis la grande roue.
    d.forme(rect(5, 25, 24, 17), 1, { omb: 0 }); d.forme(rect(0, 25, 8, 4), 2, { omb: 0 });
    d.forme(courbe([[8, 42], [8, 31], [14, 26], [26, 26], [32, 31], [32, 42]]), 2, { omb: 2 }); d.forme(poly([[15, 27], [25, 27], [21, 34]]), 3, { omb: 0 }); d.forme(poly([[19, 29], [22, 29], [23, 37], [18, 37]]), 0, { omb: 0 });
    d.forme(tube([[22, 41, 3], [34, 40, 3], [36, 45, 2]]), 1, { omb: 0 }); d.forme(rect(33, 44, 9, 3), 3, { omb: 0 });
    d.forme(tube([[29, 31, 2.4], [32, 36, 2.2], [37, 35, 2.2]]), 2, { omb: 0 });
    d.forme(ell(4, 15, 2, 3), 2, { omb: 1 }); d.forme(ell(34, 15, 2, 3), 2, { omb: 1 });
    d.forme(courbe([[7, 6], [19, 2], [31, 6], [34, 15], [32, 24], [26, 30], [19, 31], [11, 29], [6, 24], [4, 15]]), 3, { omb: 2 });
    d.forme(courbe([[3, 13], [2, 6], [8, 0], [19, -2], [30, 0], [36, 7], [35, 13], [31, 8], [22, 5], [12, 6], [7, 9]]), 2, { omb: 1, lum: 1 }); d.pli([[6, 7], [14, 2], [26, 2]], 1);
    d.forme(rect(6, 12, 12, 7), 3, { omb: 0 }); d.forme(rect(21, 12, 12, 7), 3, { omb: 0 }); d.trait([[18, 14], [21, 14]]); d.plat(rect(13, 14, 2, 2), 0); d.plat(rect(24, 14, 2, 2), 0);
    for (const k of [0, 1]) { d.trait([[7, 8 + k], [17, 11 + k]]); d.trait([[32, 8 + k], [22, 11 + k]]); }
    d.forme(courbe([[19, 14], [23, 20], [19, 22], [15, 20]]), 2, { omb: 1, lum: 1 });
    d.forme(courbe([[11, 24], [14, 22], [24, 22], [27, 24], [25, 29], [19, 31], [13, 29]]), 0, { omb: 0 }); d.plat(rect(14, 23, 11, 2), 3); d.plat(ell(19, 29, 3, 1), 1);
    d.forme(courbe([[37, 4], [47, 4], [47, 15], [42, 18], [38, 15]]), 3, { omb: 0 }); d.plat(rect(39, 9, 7, 6), 2); d.trait([[39, 8], [45, 8]], 1);
    d.pli([[42, 18], [46, 24], [39, 29], [37, 34]], 1); d.tampon(35, 33, ["000", "030", "000"]);
    d.forme(ell(13, 38, 9.5), 0, { omb: 0 }); d.plat(ell(13, 38, 8), 3); d.plat(ell(13, 38, 6.4), 1); for (const l of [[[7, 38], [19, 38]], [[13, 32], [13, 44]], [[9, 34], [17, 42]], [[17, 34], [9, 42]]]) d.trait(l, 3); d.forme(ell(13, 38, 1.5), 3, { omb: 0 });
    d.forme(ell(30, 45, 2.4), 3, { omb: 0 });
  }],
  // Parti en orbite pour ne plus croiser ses salariés.
  milliardaire: ["Elon Kusm", (d) => {
    epaules(d, 3, 39); d.forme(rect(5, 42, 9, 6), 1, { omb: 0 }); d.forme(rect(33, 42, 9, 6), 2, { omb: 0 });
    d.forme(ell(24, 21, 22, 21), 3, { omb: 2 }); d.forme(ell(24, 21, 19, 18), 1, { omb: 0 });
    // Mâchoire large, petits yeux, sourire en coin.
    d.forme(courbe([[11, 12], [24, 8], [36, 12], [38, 22], [36, 31], [29, 38], [19, 38], [12, 31], [10, 22]]), 3, { omb: 3 });
    d.forme(courbe([[10, 20], [8, 12], [13, 6], [20, 7], [26, 3], [35, 5], [40, 12], [37, 20], [35, 13], [28, 11], [19, 13], [13, 13]]), 0, { omb: 0 }); d.pli([[14, 9], [20, 10], [28, 6], [34, 8]], 2); d.pli([[17, 11], [24, 10], [31, 9]], 1);
    d.forme(poly([[13, 17], [21, 18], [21, 19], [13, 19]]), 0, { omb: 0 }); d.forme(poly([[34, 15], [26, 17], [26, 18], [34, 17]]), 0, { omb: 0 });
    d.plat(rect(14, 21, 6, 2), 3); d.trait([[13, 20], [20, 20]]); d.plat(rect(17, 21, 2, 2), 0); d.trait([[14, 23], [19, 23]], 1); d.trait([[27, 20], [34, 20]]); d.plat(rect(29, 21, 2, 2), 0); d.trait([[28, 23], [33, 23]], 1);
    d.forme(courbe([[24, 20], [27, 27], [24, 28], [20, 27]]), 3, { omb: 1 });
    d.forme(courbe([[16, 31], [24, 32], [34, 27], [31, 33], [24, 35]]), 3, { omb: 0 }); d.trait([[14, 30], [16, 31]]); d.trait([[34, 27], [35, 25]]); d.trait([[22, 37], [26, 37]], 1);
    for (const k of [0, 1, 2]) d.trait([[7 + k, 19 - k * 2], [12 + k * 2, 8 - k]], k === 1 ? 1 : 3);
    d.forme(rect(13, 39, 22, 4), 2, { omb: 1 }); d.forme(rect(20, 42, 8, 6), 0, { omb: 0 }); d.plat(rect(22, 44, 2, 2), 1); d.plat(rect(25, 44, 2, 2), 3);
  }],
  // Fini les anniversaires. Surtout celui de Kévin.
  clown: ["Clown en burn-out", (d) => {
    deux(d, union(ell(6, 15, 7), ell(4, 24, 6), ell(11, 9, 5)), 1, { omb: 3, lum: 2 });
    epaules(d, 2, 41); deux(d, courbe([[24, 42], [15, 36], [5, 39], [5, 47], [16, 47]]), 3, { omb: 1 }); traits2(d, [[9, 40], [18, 42]], 1); traits2(d, [[9, 45], [18, 44]], 1);
    d.forme(courbe([[12, 9], [24, 4], [35, 9], [38, 22], [34, 35], [24, 40], [13, 35], [9, 22]]), 3, { omb: 3 });
    d.forme(poly([[20, 6], [25, -3], [33, 5], [27, 8]]), 1, { omb: 0, lum: 1 }); d.forme(ell(25, 0, 2), 3, { omb: 0 });
    deux(d, courbe([[12, 18], [16, 10], [20, 18], [16, 25]]), 2, { omb: 0 });
    d.oeil(16, 18, 4, 3.6, 17, 19, .5); d.oeil(31, 18, 4, 3.6, 29, 19, .5); d.plat(rect(13, 15, 7, 3), 2); d.plat(rect(28, 15, 7, 3), 2); traits2(d, [[12, 18], [20, 18]]); traits2(d, [[13, 22], [19, 22]], 1); traits2(d, [[14, 24], [18, 24]], 1);
    d.forme(ell(24, 23, 4.5), 1, { omb: 0, lum: 2 }); d.pt(22, 21, 3); d.pt(23, 21, 3);
    d.forme(courbe([[12, 35], [17, 29], [24, 28], [30, 29], [35, 35], [30, 36], [24, 33], [17, 36]]), 1, { omb: 0 }); d.trait([[16, 33], [24, 31], [31, 33]]);
    d.tige([[31, 32], [41, 36]]); d.forme(ell(42, 36, 1.6), 1, { omb: 0 }); d.pli([[43, 32], [45, 28], [42, 24], [45, 20]], 3);
  }],
  // La formule marche. Le labo, moins.
  genie: ["Génie sous acide", (d) => {
    epaules(d, 3, 39); d.trait([[16, 40], [24, 47], [31, 40]]);
    d.forme(poly([[8, 28], [1, 26], [6, 21], [-1, 15], [7, 13], [3, 4], [12, 7], [15, -1], [21, 5], [27, -2], [31, 5], [40, 0], [39, 9], [47, 10], [42, 17], [48, 22], [41, 24], [44, 31], [36, 30]]), 3, { omb: 2 });
    d.forme(courbe([[12, 13], [24, 9], [35, 13], [37, 25], [33, 36], [24, 41], [14, 36], [10, 25]]), 2, { omb: 3, lum: 1 });
    d.trait([[18, 11], [29, 11]], 1); d.trait([[17, 13], [30, 13]], 1);
    d.forme(rect(8, 18, 32, 4), 1, { omb: 0 }); d.forme(ell(16, 20, 7), 0, { omb: 0 }); d.forme(ell(31, 20, 7), 0, { omb: 0 }); d.forme(ell(16, 20, 5.3), 3, { omb: 0 }); d.forme(ell(31, 20, 5.3), 3, { omb: 0 });
    d.pli([[16, 20], [18, 19], [17, 17], [14, 18], [14, 22], [18, 23], [20, 20]], 1); d.pli([[31, 20], [33, 19], [32, 17], [29, 18], [29, 22], [33, 23], [35, 20]], 1); d.pt(16, 20, 0); d.pt(31, 20, 0);
    d.forme(ell(24, 27, 3, 2.5), 2, { omb: 1, lum: 1 });
    d.forme(courbe([[14, 29], [24, 31], [34, 28], [31, 36], [24, 38], [17, 36]]), 0, { omb: 0 }); d.tampon(17, 31, ["333 333 33 3", "3 3  3  3  "]); d.plat(ell(25, 36, 4, 1.5), 1);
    d.forme(poly([[36, 31], [42, 31], [42, 37], [47, 47], [32, 47], [36, 37]]), 3, { omb: 0 }); d.plat(poly([[36, 41], [42, 41], [45, 46], [34, 46]]), 1); d.pt(38, 43, 3); d.pt(41, 44, 3); d.forme(ell(39, 27, 3, 2.4), 1, { omb: 0, lum: 1 }); d.forme(ell(44, 23, 2), 1, { omb: 0 });
  }],
  // Licenciée en costume, elle a gardé le costume.
  mascotte: ["Mascotte virée", (d) => {
    deux(d, tube([[10, 8, 5], [7, 1, 4]]), 2, { omb: 1 }); deux(d, ell(8, 3, 2, 3), 1, { omb: 0 });
    epaules(d, 2, 41);
    d.forme(courbe([[6, 10], [24, 2], [41, 10], [46, 26], [40, 41], [24, 46], [7, 41], [1, 26]]), 2, { omb: 4, lum: 2 });
    d.oeil(13, 13, 5, 5, 11, 11, 2); d.oeil(34, 13, 5, 5, 37, 15, 2);
    d.forme(courbe([[24, 12], [29, 15], [24, 19], [18, 15]]), 0, { omb: 0 }); d.pt(22, 14, 3);
    // Dans la gueule, la tête de l'employé.
    d.forme(courbe([[7, 24], [15, 20], [24, 21], [32, 20], [40, 24], [38, 37], [24, 43], [9, 37]]), 0, { omb: 0 });
    d.forme(courbe([[15, 25], [24, 22], [32, 25], [33, 33], [29, 41], [24, 43], [18, 41], [14, 33]]), 3, { omb: 2 });
    d.tampon(10, 23, ["333", "333", " 3 "]); d.tampon(35, 23, ["333", "333", " 3 "]);
    d.tampon(17, 29, ["0000  0000", " 030  030 ", " 111  111 "]); d.trait([[17, 27], [20, 28]]); d.trait([[30, 27], [27, 28]]);
    d.plat(rect(23, 31, 2, 4), 2); d.trait([[20, 38], [24, 37], [28, 38]]); for (const [x, y] of [[18, 37], [20, 40], [24, 40], [28, 40], [30, 36]]) d.pt(x, y, 1);
    d.forme(courbe([[33, 42], [39, 39], [47, 41], [47, 49], [33, 49]]), 2, { omb: 1 }); d.forme(rect(35, 32, 7, 10), 3, { omb: 0 }); d.plat(rect(36, 35, 5, 3), 1);
  }],
};

const grilles = () => Object.fromEntries(Object.entries(AVATARS).map(([id, [nom, f]]) => {
  const d = toile(); f(d); const g = d.finir();
  if (g.length !== T || g.some((l) => !/^[.0-3]{48}$/.test(l))) throw Error("Format invalide : " + id);
  return [id, { nom, dessin: g }];
}));
if (require.main === module) {
  const tout = grilles(), i = process.argv.indexOf("--planche");
  fs.writeFileSync(path.join(__dirname, "..", "avatars.js"), `// Avatars des joueurs, en pixels, au format de sprites.js. Fichier produit par outils/avatars.js : modifier le dessin là-bas.
const AVATARS = {
${Object.entries(tout).map(([id, a]) => `  ${id}: { nom: "${a.nom}", dessin: [\n${a.dessin.map((l) => `    "${l}",`).join("\n")}\n  ] },`).join("\n")}
};
if (typeof module !== "undefined") module.exports = AVATARS;
`);
  if (i > 0) {
    const P = ["#200808", "#a83018", "#f09040", "#f8f0d8"], svg = (g, px) => `<svg width="${px}" height="${px}" viewBox="0 0 48 48" shape-rendering="crispEdges">${g.map((l, y) => [...l.matchAll(/([0-3])\1*/g)].map((m) => `<rect x="${m.index}" y="${y}" width="${m[0].length}" height="1" fill="${P[+m[1]]}"/>`).join("")).join("")}</svg>`;
    fs.writeFileSync(process.argv[i + 1], `<!doctype html><meta charset="utf-8"><style>body{margin:12px;background:#f8f0d8;font:600 14px sans-serif}div{display:grid;grid-template-columns:repeat(5,max-content);gap:12px}p{margin:2px 0 0}</style>${Object.values(tout).map((a) => svg(a.dessin, 48)).join(" ")}<div>${Object.values(tout).map((a) => `<section>${svg(a.dessin, 240)}<p>${a.nom}</p></section>`).join("")}</div>`);
  }
  console.log(Object.keys(tout).length + " avatars écrits dans avatars.js");
}
