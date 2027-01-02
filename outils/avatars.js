// Dessine les avatars des joueurs, avec les outils et le style des cartes, et écrit avatars.js.
//   node outils/avatars.js                     écrit avatars.js
//   node outils/avatars.js --planche a.html    écrit en plus une planche d'aperçu
// Un avatar se lit en 48 px et en 24 px : une tête énorme, un seul accessoire. Ni personne réelle, ni marque : des célébrités types.
const fs = require("fs"), path = require("path"), { T, toile, OUTILS } = require("./dessiner.js");
const { ell, poly, courbe, rect, tube, union, inter, moins, miroir } = OUTILS;

// Épaules de face, qui sortent du cadre.
const epaules = (d, t, haut = 37, o = { omb: 3, lum: 1 }) => d.forme(courbe([[1, 52], [3, haut + 5], [14, haut], [33, haut], [44, haut + 5], [46, 52]]), t, o);
const deux = (d, m, t, o) => { d.forme(m, t, o); d.forme(miroir(m), t, o); };
const traits2 = (d, pts, t = 0) => { d.trait(pts, t); d.trait(pts.map(([x, y]) => [47 - x, y]), t); };
// Dents : bande claire, séparations tous les « pas » pixels.
const dents = (d, x, y, l, h, pas = 3) => { d.forme(rect(x, y, l, h), 3, { omb: 0 }); for (let k = x + pas; k < x + l - 1; k += pas) d.trait([[k, y], [k, y + h - 1]]); };

const AVATARS = {
  // Écharpe, sourire de campagne, bracelet au poignet.
  president: ["Président en sursis", (d) => {
    epaules(d, 1, 37);
    d.forme(poly([[17, 37], [30, 37], [24, 48]]), 3, { omb: 0 });
    d.forme(poly([[5, 39], [11, 37], [34, 48], [22, 48]]), 3, { omb: 0 }); d.plat(poly([[8, 39], [10, 38], [32, 48], [28, 48]]), 1);
    deux(d, ell(8, 20, 3, 5), 2, { omb: 1 });
    d.forme(courbe([[10, 9], [24, 4], [37, 9], [39, 21], [37, 33], [24, 40], [10, 33], [8, 21]]), 2, { omb: 3, lum: 1 });
    d.forme(courbe([[8, 16], [8, 6], [18, 0], [33, 0], [41, 8], [39, 16], [35, 9], [24, 10], [15, 7], [12, 11]]), 3, { omb: 2 });
    d.pli([[14, 6], [24, 4], [34, 5]], 1);
    d.oeil(16, 18, 4, 3, 17, 18, .5); d.oeil(31, 18, 4, 3, 29, 18, .5);
    d.plat(rect(12, 15, 9, 2), 1); d.plat(rect(27, 15, 9, 2), 1); traits2(d, [[12, 17], [20, 17]]);
    d.forme(courbe([[24, 17], [28, 25], [24, 27], [20, 25]]), 2, { omb: 1, lum: 1 });
    d.forme(courbe([[13, 29], [24, 30], [35, 27], [32, 35], [24, 37], [16, 35]]), 3, { omb: 0 }); d.trait([[14, 32], [33, 32]]); for (const x of [18, 22, 26, 30]) d.trait([[x, 30], [x, 35]]);
    d.forme(tube([[43, 48, 4], [42, 36, 4]]), 2, { omb: 1 }); d.forme(ell(42, 31, 4.5), 2, { omb: 1 }); d.trait([[39, 31], [44, 31]]);
    d.forme(rect(37, 38, 11, 5), 0, { omb: 0 }); d.plat(rect(41, 39, 3, 3), 3); d.plat(rect(42, 40, 1, 1), 1);
  }],
  // Cinquante ans de tournée, aucun souvenir.
  rockeur: ["Rockeur fossile", (d) => {
    epaules(d, 0, 39, { omb: 0 }); d.trait([[16, 40], [22, 47]], 3); d.trait([[31, 40], [25, 47]], 3);
    d.forme(courbe([[2, 40], [0, 20], [8, 4], [24, -1], [39, 4], [47, 20], [45, 40], [38, 44], [9, 44]]), 1, { omb: 3, lum: 2 });
    for (const x of [3, 6]) traits2(d, [[x, 38], [x, 22], [x + 5, 10]]);
    d.forme(courbe([[12, 12], [24, 8], [35, 12], [37, 24], [33, 36], [24, 43], [14, 36], [10, 24]]), 3, { omb: 3 });
    d.plat(rect(9, 11, 30, 5), 2); d.trait([[9, 10], [38, 10]]); d.trait([[9, 16], [38, 16]]); for (const x of [13, 20, 27, 34]) d.pt(x, 13, 0);
    deux(d, courbe([[11, 18], [21, 19], [21, 25], [15, 27], [11, 24]]), 0, { omb: 0 });
    for (const x of [14, 30]) { d.plat(rect(x, 21, 3, 3), 3); d.pt(x + 1, 22, 0); }
    d.forme(courbe([[24, 20], [27, 28], [24, 30], [21, 28]]), 3, { omb: 1 });
    traits2(d, [[14, 28], [17, 32], [16, 36]], 2); traits2(d, [[12, 27], [13, 32]], 2); d.trait([[20, 18], [27, 18]], 1);
    d.forme(courbe([[17, 32], [24, 31], [31, 32], [30, 36], [24, 37], [18, 36]]), 0, { omb: 0 });
    d.forme(courbe([[22, 34], [28, 33], [31, 39], [29, 46], [24, 46], [22, 40]]), 1, { omb: 1, lum: 1 }); d.trait([[26, 36], [27, 43]]);
    d.tampon(19, 32, ["33 3"]);
  }],
  // Illuminé de l'intérieur, et au sous-sol aussi.
  gourou: ["Gourou déductible", (d) => {
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; d.forme(tube([[24 + 15 * Math.cos(a), 18 + 15 * Math.sin(a), 2], [24 + 24 * Math.cos(a), 18 + 24 * Math.sin(a), 1]]), 2, { omb: 0 }); }
    d.forme(ell(24, 18, 18, 18), 3, { omb: 0 });
    epaules(d, 3, 38);
    d.forme(courbe([[12, 6], [24, 1], [35, 6], [37, 20], [34, 30], [24, 34], [13, 30], [10, 20]]), 2, { omb: 3, lum: 2 });
    d.forme(courbe([[10, 20], [14, 25], [24, 23], [33, 25], [37, 20], [38, 34], [31, 44], [24, 49], [16, 44], [9, 34]]), 1, { omb: 3, lum: 1 });
    for (const x of [16, 21, 27, 32]) d.pli([[x, 34], [x + 1, 39], [x, 43]]);
    d.oeil(17, 15, 5, 5, 19, 16, .5); d.oeil(30, 15, 5, 5, 28, 16, .5);
    traits2(d, [[11, 8], [17, 7], [21, 9]]); 
    d.forme(ell(24, 7, 2, 2), 1, { omb: 0 });
    d.forme(ell(24, 21, 3, 3), 2, { omb: 1, lum: 1 });
    d.forme(courbe([[16, 27], [24, 28], [32, 27], [29, 33], [24, 34], [18, 33]]), 3, { omb: 0 }); d.trait([[18, 30], [30, 30]]); d.trait([[24, 28], [24, 33]]);
    d.forme(ell(24, 44, 4, 4), 3, { omb: 0 }); d.tampon(22, 42, [" 00", "00 ", "0  ", "00 ", " 00"]);
  }],
  // Parti en orbite pour ne plus croiser ses salariés.
  milliardaire: ["Milliardaire en orbite", (d) => {
    epaules(d, 3, 39); d.forme(rect(5, 42, 9, 6), 1, { omb: 0 }); d.forme(rect(33, 42, 9, 6), 2, { omb: 0 });
    d.forme(ell(24, 21, 22, 21), 3, { omb: 2 }); d.forme(ell(24, 21, 18.5, 17.5), 1, { omb: 0 });
    d.forme(courbe([[13, 12], [24, 5], [34, 12], [35, 24], [31, 33], [24, 36], [16, 33], [12, 24]]), 3, { omb: 3 });
    d.tampon(20, 5, ["0  0  0", " 0 0 0 ", "  000  "]);
    d.oeil(18, 17, 5, 5, 20, 18, .5); d.oeil(30, 17, 4, 4, 30, 15, .5);
    d.trait([[13, 11], [21, 10]]); d.trait([[27, 12], [33, 9]]);
    d.forme(ell(25, 23, 2.5, 2), 2, { omb: 0 });
    d.forme(courbe([[15, 25], [24, 27], [33, 24], [31, 31], [24, 34], [17, 31]]), 0, { omb: 0 }); d.tampon(18, 27, ["33 33 33 33", "3  33 33  3"]); d.plat(ell(25, 32, 3, 1), 1);
    for (const k of [0, 1, 2]) d.trait([[8 + k, 20 - k * 2], [14 + k * 2, 8 - k]], k === 1 ? 1 : 3);
    d.forme(rect(13, 38, 22, 5), 2, { omb: 1 }); d.forme(rect(20, 42, 8, 6), 0, { omb: 0 }); d.plat(rect(22, 44, 2, 2), 1); d.plat(rect(25, 44, 2, 2), 3);
  }],
  // Le visage n'a plus bougé depuis trois mariages.
  diva: ["Diva trop tirée", (d) => {
    d.forme(courbe([[6, 30], [2, 16], [10, 3], [24, -2], [37, 3], [45, 16], [41, 30]]), 1, { omb: 2, lum: 2 });
    d.forme(ell(24, 2, 11, 7), 1, { omb: 2, lum: 2 }); d.pli([[16, 3], [24, -1], [31, 3]]);
    deux(d, courbe([[-2, 48], [1, 38], [9, 34], [17, 39], [21, 48]]), 3, { omb: 3 }); for (const [x, y] of [[5, 40], [9, 44], [13, 41], [4, 46]]) traits2(d, [[x, y], [x + 1, y + 2]], 1);
    d.forme(tube([[24, 48, 5], [24, 36, 4]]), 2, { omb: 2 });
    d.forme(courbe([[11, 11], [24, 8], [36, 11], [37, 21], [31, 33], [24, 37], [16, 33], [10, 21]]), 3, { omb: 2 });
    for (const y of [16, 20, 24]) traits2(d, [[10, y], [13, y + 1]], 1);
    deux(d, courbe([[11, 15], [20, 18], [20, 22], [14, 22]]), 0, { omb: 0 }); d.plat(rect(15, 18, 3, 3), 3); d.plat(rect(30, 18, 3, 3), 3); d.pt(16, 19, 0); d.pt(31, 19, 0);
    traits2(d, [[10, 10], [14, 9], [20, 13]]); traits2(d, [[9, 13], [12, 16]]); 
    d.tampon(23, 23, ["0 0"]);
    d.forme(courbe([[14, 27], [20, 25], [24, 27], [28, 25], [33, 27], [30, 33], [24, 35], [17, 33]]), 1, { omb: 0, lum: 2 }); d.trait([[14, 29], [24, 30], [33, 29]]);
    deux(d, union(ell(7, 29, 2.5), ell(7, 34, 3.2)), 3, { omb: 0 });
    d.forme(courbe([[17, 40], [24, 43], [31, 40], [30, 44], [24, 47], [18, 44]]), 2, { omb: 0 });
  }],
  // Trois étoiles, quatre grammes.
  chef: ["Chef trois grammes", (d) => {
    epaules(d, 3, 38); for (const y of [42, 46]) { d.pt(19, y, 0); d.pt(28, y, 0); }
    deux(d, ell(8, 25, 3, 4), 2, { omb: 1 });
    d.forme(courbe([[10, 15], [37, 15], [40, 27], [36, 37], [24, 42], [11, 37], [7, 27]]), 2, { omb: 3 });
    d.forme(courbe([[9, 12], [3, 8], [6, 0], [16, 0], [24, -3], [32, 0], [42, 0], [44, 8], [38, 12]]), 3, { omb: 3 }); d.forme(rect(9, 10, 30, 6), 3, { omb: 1 });
    for (const x of [14, 23, 32]) d.tampon(x - 1, 11, [" 1 ", "111", "1 1"]);
    d.oeil(16, 21, 4, 4, 18, 21, .5); d.oeil(31, 21, 4, 4, 29, 22, .5);
    for (const k of [0, 1]) traits2(d, [[10, 16 + k], [20, 20 + k]]);
    d.forme(ell(24, 26, 4.5, 4), 1, { omb: 0, lum: 2 }); d.pt(22, 25, 3);
    d.forme(courbe([[12, 31], [24, 29], [35, 31], [33, 39], [24, 41], [14, 39]]), 0, { omb: 0 }); d.tampon(15, 31, ["3 33 33 33 33 33 3", "  3  33  3  33 3"]); d.plat(ell(24, 38, 6, 2), 1);
    d.forme(courbe([[24, 29], [18, 27], [9, 29], [6, 25], [7, 32], [17, 32]]), 0, { omb: 0 }); d.forme(courbe([[24, 29], [30, 27], [38, 29], [41, 25], [40, 32], [30, 32]]), 0, { omb: 0 });
    d.forme(courbe([[38, 33], [46, 33], [47, 48], [37, 48]]), 1, { omb: 1, lum: 1 }); d.forme(rect(40, 26, 5, 8), 1, { omb: 0 }); d.forme(rect(38, 38, 9, 6), 3, { omb: 0 }); d.ecrire(39, 39, "3G");
  }],
  // Cheveux sculptés, larmes de crocodile, valise prête.
  footeux: ["Footeux en fuite", (d) => {
    epaules(d, 1, 38); for (const x of [8, 15, 31, 38]) d.plat(rect(x, 40, 3, 8), 3); d.forme(poly([[17, 37], [30, 37], [24, 45]]), 2, { omb: 0 }); 
    d.forme(tube([[24, 41, 6], [24, 34, 5]]), 2, { omb: 1 });
    deux(d, ell(9, 23, 2.5, 4), 2, { omb: 1 }); d.pt(8, 27, 3); d.pt(39, 27, 3);
    d.forme(courbe([[11, 12], [36, 12], [38, 24], [35, 34], [24, 40], [12, 34], [9, 24]]), 2, { omb: 3, lum: 1 });
    d.plat(inter(courbe([[11, 12], [36, 12], [38, 24], [35, 34], [24, 40], [12, 34], [9, 24]]), union(rect(10, 13, 2, 8), rect(36, 13, 2, 8))), 1);
    d.forme(courbe([[10, 15], [10, 7], [20, 4], [30, -2], [43, 0], [39, 6], [37, 15], [29, 11], [17, 11]]), 3, { omb: 2 }); d.pli([[14, 9], [24, 6], [35, 2]], 1); d.pli([[21, 10], [29, 7], [36, 5]], 1);
    d.oeil(17, 21, 4, 4, 19, 20, .5); d.oeil(30, 21, 4, 4, 32, 20, .5);
    d.trait([[12, 16], [20, 14]]); d.trait([[35, 16], [27, 14]]); d.trait([[13, 17], [20, 15]]); d.trait([[34, 17], [27, 15]]);
    d.forme(courbe([[24, 20], [27, 27], [20, 27]]), 2, { omb: 1 });
    d.forme(courbe([[16, 34], [20, 30], [24, 31], [28, 30], [32, 34], [24, 36]]), 0, { omb: 0 }); d.tampon(20, 32, ["33 33 33"]);
    d.tampon(12, 25, [" 0 ", "030", "030", "333", "030"]); d.tampon(33, 25, [" 0 ", "030", "030", "333", "030"]);
    d.forme(ell(40, 41, 7), 3, { omb: 1 }); d.forme(poly([[38, 38], [42, 38], [43, 42], [40, 44], [37, 42]]), 0, { omb: 0 }); for (const l of [[[38, 38], [36, 35]], [[42, 38], [44, 35]], [[43, 42], [46, 43]], [[40, 44], [40, 47]], [[37, 42], [34, 43]]]) d.trait(l);
  }],
  // Code promo valable jusqu'au procès.
  influenceuse: ["Influenceuse ruinée", (d) => {
    d.forme(courbe([[4, 48], [3, 20], [11, 4], [24, 0], [37, 4], [44, 20], [43, 48]]), 3, { omb: 3 }); for (const x of [6, 9]) traits2(d, [[x, 44], [x, 22], [x + 4, 10]], 2);
    d.forme(tube([[24, 48, 9], [24, 36, 4]]), 2, { omb: 2 });
    d.forme(courbe([[12, 11], [24, 6], [35, 11], [37, 22], [31, 34], [24, 38], [16, 34], [10, 22]]), 2, { omb: 2, lum: 1 });
    d.forme(courbe([[11, 16], [14, 6], [24, 4], [33, 6], [36, 16], [28, 9], [24, 7], [19, 9]]), 3, { omb: 0 });
    d.oeil(17, 19, 5, 5, 18, 19, 1.6); d.oeil(30, 19, 5, 5, 31, 19, 1.6); d.pt(17, 18, 3); d.pt(30, 18, 3);
    traits2(d, [[10, 15], [13, 17]]); traits2(d, [[13, 12], [15, 15]]); traits2(d, [[18, 11], [18, 14]]);
    traits2(d, [[14, 24], [14, 30], [15, 34]]); traits2(d, [[18, 24], [18, 28]]);
    d.tampon(23, 24, ["0 0"]);
    d.forme(courbe([[14, 31], [19, 27], [24, 29], [29, 27], [33, 31], [29, 36], [24, 37], [18, 36]]), 1, { omb: 0, lum: 2 }); d.trait([[16, 32], [24, 31], [31, 32]]);
    d.forme(poly([[33, 27], [46, 25], [47, 46], [35, 48]]), 0, { omb: 0 }); d.plat(rect(36, 29, 9, 14), 1); d.tampon(37, 32, ["33 33", "33333", "33333", " 333 ", "  3  "]); d.ecrire(38, 38, "0", 3);
    d.forme(tube([[32, 40, 2], [38, 42, 2]]), 2, { omb: 0 }); d.forme(tube([[32, 45, 2], [38, 47, 2]]), 2, { omb: 0 });
  }],
  // Dieu sauve le gin.
  reine: ["Reine au gin", (d) => {
    epaules(d, 1, 39); for (const x of [14, 18, 22, 26, 30]) d.forme(ell(x + 1, 42 + (x > 16 && x < 30 ? 2 : 0), 2), 3, { omb: 0 });
    d.forme(courbe([[4, 30], [2, 20], [10, 10], [24, 8], [37, 10], [45, 20], [43, 30], [36, 34], [11, 34]]), 3, { omb: 3 }); for (const [x, y] of [[6, 20], [7, 27], [11, 16]]) { d.forme(ell(x, y, 3), 3, { omb: 1 }); d.forme(ell(47 - x, y, 3), 3, { omb: 1 }); }
    d.forme(courbe([[13, 15], [24, 12], [34, 15], [36, 25], [33, 36], [24, 40], [14, 36], [11, 25]]), 3, { omb: 3 });
    d.forme(poly([[10, 15], [7, 2], [15, 8], [18, 0], [24, 7], [29, 0], [32, 8], [40, 2], [37, 15], [24, 12]]), 2, { omb: 2, lum: 1 }); d.forme(ell(24, 9, 2), 1, { omb: 0 }); for (const x of [7, 18, 29, 40]) d.forme(ell(x, 2, 1.6), 3, { omb: 0 });
    d.oeil(18, 22, 4, 3.5, 20, 23, .5); d.oeil(30, 22, 4, 3.5, 30, 23, .5); d.plat(rect(14, 18, 9, 4), 2); d.plat(rect(26, 18, 9, 3), 2); d.trait([[14, 22], [22, 22]]); d.trait([[26, 21], [34, 21]]);
    d.forme(courbe([[24, 22], [28, 28], [20, 28]]), 1, { omb: 0, lum: 1 });
    d.plat(ell(15, 29, 2.5, 2), 2); d.plat(ell(33, 29, 2.5, 2), 2);
    d.forme(courbe([[18, 33], [24, 31], [31, 32], [28, 36], [21, 36]]), 1, { omb: 0 }); d.trait([[18, 34], [31, 33]]); traits2(d, [[16, 32], [15, 36]], 1);
    d.forme(poly([[35, 30], [47, 30], [41, 39]]), 3, { omb: 0 }); d.plat(poly([[38, 33], [44, 33], [41, 37]]), 2); d.tige([[41, 38], [41, 46]]); d.forme(ell(38, 30, 2), 1, { omb: 0 }); d.trait([[38, 30], [44, 24]]);
    d.forme(tube([[36, 44, 2.4], [43, 42, 2.4]]), 3, { omb: 1 });
  }],
  // Casquette trop grande, pays trop petit.
  dictateur: ["Dictateur en solde", (d) => {
    epaules(d, 2, 37); deux(d, poly([[1, 41], [13, 37], [14, 41], [2, 46]]), 3, { omb: 0 });
    for (const x of [30, 35, 40]) { d.plat(rect(x - 1, 42, 3, 2), 1); d.forme(ell(x, 46, 2), 3, { omb: 0 }); } d.trait([[24, 40], [24, 48]]);
    deux(d, ell(9, 25, 2.5, 4), 2, { omb: 1 });
    d.forme(courbe([[11, 16], [36, 16], [39, 28], [36, 38], [24, 42], [11, 38], [8, 28]]), 2, { omb: 3 });
    d.forme(courbe([[2, 8], [8, 1], [24, -3], [39, 1], [45, 8], [38, 14], [9, 14]]), 1, { omb: 2, lum: 1 }); d.forme(rect(8, 12, 32, 4), 3, { omb: 0 }); d.forme(courbe([[7, 17], [24, 15], [40, 17], [34, 21], [24, 19], [13, 21]]), 0, { omb: 0 });
    d.forme(poly([[24, 0], [26, 4], [30, 4], [27, 7], [28, 11], [24, 9], [19, 11], [20, 7], [17, 4], [22, 4]]), 3, { omb: 0 });
    deux(d, courbe([[10, 21], [22, 21], [22, 27], [16, 29], [11, 27]]), 0, { omb: 0 }); d.trait([[20, 22], [27, 22]]); d.trait([[13, 26], [16, 23]], 3); d.trait([[28, 26], [31, 23]], 3);
    d.forme(courbe([[24, 24], [28, 31], [20, 31]]), 2, { omb: 1, lum: 1 });
    d.forme(courbe([[13, 35], [18, 31], [24, 32], [29, 31], [34, 35], [28, 35], [19, 35]]), 0, { omb: 0 }); d.trait([[18, 38], [29, 38]]); d.trait([[18, 38], [16, 39]]); d.trait([[29, 38], [31, 39]]);
    d.trait([[36, 3], [39, 7]]); d.forme(rect(32, 6, 16, 9), 3, { omb: 0 }); d.ecrire(34, 8, "-9%", 1);
  }],
  // Tout l'argent est dans les dents, et les dents sont louées.
  rappeur: ["Rappeur à découvert", (d) => {
    epaules(d, 3, 38);
    d.forme(courbe([[6, 24], [7, 8], [24, 1], [40, 8], [41, 24], [38, 30], [9, 30]]), 1, { omb: 2, lum: 2 });
    d.forme(courbe([[11, 15], [36, 15], [38, 27], [35, 36], [24, 41], [12, 36], [9, 27]]), 2, { omb: 3 });
    d.forme(courbe([[7, 18], [7, 8], [16, 1], [31, 1], [40, 8], [40, 18]]), 1, { omb: 2, lum: 2 }); d.forme(rect(6, 11, 36, 9), 3, { omb: 0 }); d.ecrire(16, 13, "-50€");
    deux(d, rect(10, 21, 13, 7), 0, { omb: 0 }); d.trait([[22, 23], [26, 23]]); for (const x of [12, 27]) { d.trait([[x, 26], [x + 3, 23]], 3); d.trait([[x + 3, 26], [x + 6, 23]], 2); }
    d.forme(courbe([[24, 25], [28, 30], [24, 32], [20, 30]]), 2, { omb: 1, lum: 1 });
    d.forme(courbe([[14, 32], [24, 33], [34, 31], [32, 37], [24, 39], [16, 37]]), 3, { omb: 0 }); d.trait([[15, 35], [33, 35]]); for (const x of [18, 21, 24, 27, 30]) d.trait([[x, 33], [x, 38]]); d.plat(rect(22, 33, 2, 2), 1); d.plat(rect(28, 36, 2, 2), 1);
    for (const [x, y] of [[9, 39], [11, 42], [14, 44], [18, 46], [38, 39], [36, 42], [33, 44], [29, 46]]) d.forme(ell(x, y, 2.3), 2, { omb: 0, lum: 1 });
    d.forme(ell(24, 46, 5.5), 2, { omb: 1, lum: 1 }); d.ecrire(22, 43, "€");
    d.tampon(33, 29, [" 0", "030", "030", " 0"]);
  }],
  // Il trouve ça affreux. Oui, ça aussi.
  couturier: ["Couturier acide", (d) => {
    d.forme(courbe([[3, 52], [6, 40], [16, 35], [31, 35], [41, 40], [44, 52]]), 0, { omb: 0 });
    deux(d, courbe([[11, 10], [8, 18], [10, 28], [15, 28], [16, 12]]), 0, { omb: 0 });
    d.forme(courbe([[14, 9], [25, 5], [35, 9], [36, 22], [31, 32], [22, 38], [15, 32], [12, 20]]), 2, { omb: 3 });
    d.forme(courbe([[9, 12], [4, 7], [12, 0], [28, -3], [44, 1], [47, 8], [40, 13], [24, 10]]), 1, { omb: 2, lum: 2 }); d.forme(rect(24, -1, 3, 4), 1, { omb: 0 }); d.trait([[10, 12], [24, 10], [39, 13]]);
    d.oeil(17, 19, 3.5, 3, 15, 20, .5); d.plat(rect(13, 16, 8, 3), 1); d.trait([[13, 19], [20, 19]]); d.trait([[13, 15], [20, 12]]);
    d.forme(ell(29, 19, 6), 0, { omb: 0 }); d.forme(ell(29, 19, 4.5), 3, { omb: 0 }); d.plat(rect(27, 19, 2, 2), 0); d.plat(rect(25, 15, 8, 3), 2); d.trait([[25, 18], [33, 18]]); d.trait([[24, 11], [32, 9]]); d.pli([[34, 22], [37, 30], [35, 38]], 3);
    d.forme(courbe([[22, 17], [19, 26], [15, 28], [22, 30], [25, 27]]), 2, { omb: 1, lum: 1 });
    d.trait([[17, 34], [21, 32], [27, 33]]); d.trait([[27, 33], [28, 35]]); d.plat(rect(18, 33, 6, 1), 1);
    d.forme(poly([[8, 33], [15, 31], [24, 41], [33, 31], [41, 33], [37, 46], [11, 46]]), 3, { omb: 2 }); d.trait([[24, 41], [24, 47]]); d.forme(poly([[19, 42], [24, 44], [29, 42], [30, 48], [24, 46], [18, 48]]), 1, { omb: 0 });
    // L'éventail, pour l'odeur des autres.
    d.forme(courbe([[-2, 28], [5, 22], [13, 28], [17, 36], [8, 48], [-2, 48]]), 1, { omb: 0, lum: 1 }); for (const [x, y] of [[1, 26], [7, 25], [12, 29], [15, 35]]) d.trait([[4, 46], [x, y]]); 
  }],
  // Il sourit depuis 1987. Personne n'ose débrancher.
  animateur: ["Animateur en plastoc", (d) => {
    epaules(d, 1, 39); d.forme(poly([[16, 39], [31, 39], [24, 48]]), 3, { omb: 0 }); d.forme(poly([[17, 41], [24, 44], [30, 41], [30, 47], [24, 45], [17, 47]]), 0, { omb: 0 });
    d.forme(courbe([[10, 10], [37, 10], [40, 20], [38, 34], [24, 42], [9, 34], [7, 20]]), 2, { omb: 3, lum: 2 });
    d.forme(courbe([[7, 17], [4, 7], [14, 0], [28, -2], [41, 3], [43, 12], [40, 17], [36, 10], [20, 11], [11, 9]]), 1, { omb: 2, lum: 2 }); d.pli([[10, 6], [22, 3], [37, 7]]);
    d.oeil(16, 17, 4, 3, 16, 17, .5); d.oeil(31, 17, 4, 3, 31, 17, .5); d.trait([[11, 12], [20, 12]]); d.trait([[27, 12], [36, 12]]);
    d.forme(courbe([[24, 16], [26, 22], [21, 22]]), 2, { omb: 0, lum: 1 });
    d.forme(courbe([[6, 23], [16, 26], [24, 26], [31, 26], [41, 23], [39, 35], [31, 40], [16, 40], [8, 35]]), 3, { omb: 0 }); d.trait([[8, 32], [39, 32]]); for (const x of [12, 16, 20, 24, 28, 32, 36]) d.trait([[x, 26], [x, 38]]);
    d.tampon(10, 27, [" 3 ", "333", " 3 "]);
    d.tampon(37, 15, ["   0   ", "  030  ", " 03330 ", "0333330", " 03330 ", "  030  ", "   0   "]);
    d.forme(tube([[40, 48, 2.5], [40, 42, 2.5]]), 0, { omb: 0 }); d.forme(ell(40, 39, 4.5), 1, { omb: 0, lum: 1 }); d.trait([[36, 39], [44, 39]]);
  }],
  // Dernier duel gagné contre une porte automatique.
  cowboy: ["Cow-boy périmé", (d) => {
    epaules(d, 2, 39); 
    d.forme(courbe([[12, 14], [35, 14], [38, 25], [34, 37], [24, 43], [13, 37], [9, 25]]), 3, { omb: 3 });
    d.forme(courbe([[8, 37], [24, 41], [39, 37], [36, 47], [24, 51], [11, 47]]), 1, { omb: 1, lum: 1 }); for (const [x, y] of [[15, 43], [22, 45], [29, 44], [34, 41]]) d.plat(rect(x, y, 2, 2), 3);
    d.forme(courbe([[12, 12], [13, 1], [19, -1], [24, 2], [29, -1], [34, 1], [36, 12]]), 1, { omb: 2, lum: 1 }); d.plat(rect(12, 9, 24, 3), 0);
    d.forme(courbe([[-3, 6], [5, 12], [24, 11], [42, 12], [50, 6], [46, 16], [36, 18], [24, 16], [11, 18], [1, 16]]), 1, { omb: 1, lum: 1 });
    d.forme(ell(24, 7, 3), 3, { omb: 0 }); 
    d.oeil(17, 23, 4, 3, 19, 23, .5); d.trait([[12, 20], [21, 22]]); d.trait([[12, 19], [21, 21]]);
    d.forme(courbe([[26, 20], [35, 19], [36, 25], [31, 28], [27, 26]]), 0, { omb: 0 }); d.trait([[34, 19], [38, 17]]); d.trait([[26, 20], [21, 17]]);
    d.forme(courbe([[24, 22], [28, 29], [24, 31], [20, 29]]), 2, { omb: 1, lum: 1 });
    d.forme(courbe([[24, 31], [15, 30], [8, 36], [7, 42], [13, 39], [24, 36], [34, 39], [40, 42], [39, 36], [32, 30]]), 2, { omb: 2, lum: 1 }); d.pli([[12, 37], [17, 33], [22, 33]]); d.pli([[35, 37], [30, 33], [25, 33]]);
    d.forme(courbe([[20, 36], [24, 35], [28, 36], [24, 39]]), 0, { omb: 0 }); d.pt(23, 37, 3);
    d.tige([[28, 37], [43, 33]], 2); d.tampon(42, 29, [" 0  ", "030 ", "0330", "0130", " 00 "]);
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
  // L'affaire suivante est déjà payée.
  juge: ["Juge remboursé", (d) => {
    epaules(d, 1, 38);
    const perruque = courbe([[11, 8], [4, 14], [1, 26], [2, 42], [10, 45], [15, 40], [13, 26]]);
    d.forme(courbe([[7, 18], [9, 4], [24, -2], [38, 4], [40, 18], [24, 14]]), 3, { omb: 1 });
    d.forme(courbe([[12, 12], [35, 12], [38, 24], [35, 36], [24, 42], [12, 36], [9, 24]]), 2, { omb: 3 });
    d.forme(courbe([[10, 15], [10, 4], [24, 0], [37, 4], [37, 15], [30, 11], [17, 11]]), 3, { omb: 1 }); d.trait([[24, 1], [24, 10]], 1);
    deux(d, perruque, 3, { omb: 2 }); for (const y of [16, 23, 30, 37]) { d.pli([[3, y], [7, y + 3], [13, y + 1]]); d.pli([[44, y], [40, y + 3], [34, y + 1]]); }
    d.oeil(18, 20, 3.5, 3, 20, 21, .5); d.oeil(29, 20, 3.5, 3, 31, 21, .5); d.plat(rect(14, 16, 8, 3), 1); d.plat(rect(26, 16, 8, 3), 1); d.trait([[14, 19], [21, 19]]); d.trait([[26, 19], [33, 19]]); d.trait([[15, 15], [21, 17]]); d.trait([[32, 15], [26, 17]]);
    d.forme(courbe([[24, 19], [28, 28], [24, 30], [20, 28]]), 1, { omb: 0, lum: 2 });
    d.forme(courbe([[16, 32], [24, 34], [32, 31], [29, 37], [19, 37]]), 3, { omb: 0 }); d.trait([[17, 34], [31, 34]]); d.trait([[24, 33], [24, 37]]);
    // Un billet qui dépasse de la perruque, un autre du rabat.
    d.forme(poly([[28, 1], [42, -2], [45, 6], [31, 10]]), 2, { omb: 0 }); d.ecrire(35, 2, "€", 3);
    d.forme(poly([[18, 41], [30, 41], [33, 48], [15, 48]]), 3, { omb: 0 }); d.ecrire(22, 43, "€", 1);
  }],
  // Ceinture mondiale, garde alternée.
  catcheur: ["Catcheur dépressif", (d) => {
    d.forme(courbe([[-4, 52], [-2, 36], [10, 30], [37, 30], [49, 36], [51, 52]]), 2, { omb: 4, lum: 1 }); d.trait([[24, 42], [24, 48]]); d.pli([[10, 44], [17, 47], [23, 45]]); d.pli([[37, 44], [30, 47], [25, 45]]);
    d.forme(courbe([[11, 6], [24, 0], [36, 6], [39, 20], [36, 33], [24, 40], [11, 33], [8, 20]]), 1, { omb: 3, lum: 2 });
    d.forme(poly([[24, 1], [28, 12], [24, 17], [19, 12]]), 3, { omb: 0 });
    deux(d, courbe([[9, 20], [13, 11], [20, 15], [22, 21], [17, 26], [11, 25]]), 3, { omb: 0 });
    d.oeil(16, 20, 3.6, 3.6, 17, 21, .5); d.oeil(31, 20, 3.6, 3.6, 29, 21, .5); traits2(d, [[12, 19], [19, 16]]); traits2(d, [[12, 18], [19, 15]]);
    d.forme(courbe([[14, 31], [24, 26], [33, 31], [31, 36], [24, 38], [16, 36]]), 3, { omb: 0 }); d.forme(courbe([[17, 34], [24, 30], [30, 34], [28, 35], [24, 33], [19, 35]]), 0, { omb: 0 });
    d.tampon(13, 25, [" 0 ", "030", "0330", "0330", " 00"]); d.tampon(31, 25, ["  0", " 030", "0330", "0330", " 00"]); d.tampon(9, 33, [" 0", "030", "030", " 0"]);
    d.trait([[24, 24], [24, 25]]); 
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
  // La confiture, c'est la couverture.
  mamie: ["Mamie cartel", (d) => {
    epaules(d, 1, 39); deux(d, courbe([[0, 48], [3, 40], [14, 37], [22, 45], [20, 50]]), 3, { omb: 2 }); for (const [x, y] of [[6, 42], [11, 41], [9, 46], [15, 44]]) traits2(d, [[x, y], [x + 1, y]], 1);
    d.forme(ell(24, 3, 8, 6), 3, { omb: 2 });
    d.forme(courbe([[7, 24], [6, 12], [15, 5], [32, 5], [41, 12], [40, 24]]), 3, { omb: 2 }); d.pli([[10, 15], [16, 9], [23, 7]], 1); d.pli([[37, 15], [31, 9], [25, 7]], 1);
    d.forme(courbe([[11, 15], [24, 11], [36, 15], [39, 27], [34, 37], [24, 42], [13, 37], [8, 27]]), 2, { omb: 3 });
    deux(d, courbe([[8, 18], [22, 18], [22, 26], [15, 28], [9, 25]]), 0, { omb: 0 }); d.trait([[20, 20], [27, 20]]); d.trait([[12, 25], [16, 20]], 3); d.trait([[28, 25], [32, 20]], 3); d.trait([[14, 25], [18, 20]], 1); d.trait([[30, 25], [34, 20]], 1);
    d.forme(courbe([[24, 22], [28, 29], [24, 31], [20, 29]]), 2, { omb: 1, lum: 1 }); d.tampon(29, 30, ["00"]);
    traits2(d, [[14, 30], [17, 33], [16, 37]], 1); d.trait([[21, 15], [26, 15]], 1);
    d.forme(courbe([[17, 34], [24, 33], [31, 33], [30, 38], [20, 38]]), 0, { omb: 0 }); d.plat(rect(20, 35, 2, 2), 3);
    d.forme(tube([[26, 36, 2.2], [41, 33, 2.2]]), 1, { omb: 1, lum: 1 }); d.forme(ell(42, 33, 2.2), 3, { omb: 0 }); d.plat(rect(33, 33, 2, 5), 2); d.pli([[43, 29], [45, 25], [42, 21], [45, 16]], 3);
    deux(d, ell(8, 31, 2), 3, { omb: 0 });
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
