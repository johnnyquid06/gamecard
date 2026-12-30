// Lot de magies : une scène ou un objet par carte, jamais un simple pictogramme.
module.exports = ({ masque, dans, ell, poly, courbe, rect, tube, union, inter, moins, miroir }) => {
  // Mot en lettres doubles, à partir de lignes de "#".
  const GRAND = {
    S: ["#####", "##...", "#####", "...##", "...##", "#####"], T: ["######", "######", "..##..", "..##..", "..##..", "..##.."],
    O: ["######", "##..##", "##..##", "##..##", "##..##", "######"], P: ["######", "##..##", "##..##", "######", "##....", "##...."],
  };
  const grand = (d, x, y, l, t) => GRAND[l].forEach((r, j) => [...r].forEach((c, k) => { if (c === "#") { d.pt(x + k, y + j * 2, t); d.pt(x + k, y + j * 2 + 1, t); } }));
  return {
    // Une flèche, un oeil, plus d'adversaire.
    trait(d) {
      d.forme(tube([[1, 34, 1.5], [10, 33, 3], [16, 29, 4]]), 1, { omb: 1 });
      d.forme(ell(23, 25, 17, 17), 3, { omb: 5 });
      for (const v of [[[9, 18], [13, 20], [15, 24]], [[10, 32], [14, 31], [16, 34]], [[20, 40], [21, 36], [19, 33]], [[17, 10], [18, 14], [16, 17]], [[32, 38], [30, 35]]]) d.pli(v, 1);
      d.pli([[13, 20], [17, 19]], 1); d.pli([[21, 36], [25, 35]], 1);
      d.forme(ell(27, 22, 9.5, 9.5), 2, { omb: 3, lum: 1 }); d.plat(ell(27, 22, 5), 0); d.plat(rect(22, 16, 3, 3), 3);
      // La flèche entre par la pupille et ressort en bas à gauche.
      d.forme(tube([[27, 22, 1.6], [42, 7, 1.6]]), 3, { omb: 1 });
      d.forme(poly([[34, 12], [37, 2], [43, 0], [41, 7]]), 1, { omb: 0 }); d.forme(poly([[36, 14], [46, 11], [47, 5], [41, 8]]), 2, { omb: 0 });
      d.trait([[37, 10], [40, 3]]); d.trait([[40, 11], [46, 8]]);
      d.forme(tube([[12, 37, 1.5], [7, 42, 1.5]]), 3, { omb: 0 });
      d.forme(poly([[1, 47], [3, 37], [11, 45]]), 3, { omb: 2 });
      for (const [x, y] of [[26, 28], [30, 26]]) d.trait([[x, y], [x, y + 9]], 1);
      d.forme(ell(26, 40, 2, 3), 1, { omb: 0, lum: 1 });
    },
    // Un cerveau diplômé, cernes comprises.
    etude(d) {
      d.forme(tube([[26, 40, 4], [27, 46, 3]]), 1, { omb: 1, lum: 1 });
      d.forme(union(ell(9, 29, 8, 8), ell(12, 21, 8, 7), ell(24, 18, 10, 7), ell(36, 21, 8, 7), ell(39, 30, 8, 8), ell(14, 36, 8, 6), ell(25, 37, 8, 6), ell(35, 37, 7, 6), rect(12, 20, 24, 18)), 2, { omb: 3, lum: 2 });
      for (const p of [[[3, 25], [7, 26], [8, 22], [5, 20]], [[2, 32], [6, 34], [9, 32]], [[45, 26], [41, 27], [40, 23], [43, 21]], [[46, 33], [42, 35], [39, 33]], [[24, 20], [23, 23], [25, 26], [24, 31]], [[9, 40], [11, 37], [16, 38], [18, 41]], [[19, 35], [21, 38], [25, 36], [28, 39], [31, 36]], [[40, 40], [37, 38], [34, 41]], [[13, 20], [16, 22], [20, 20]], [[28, 20], [32, 22], [36, 20]]]) d.pli(p);
      d.oeil(15, 28, 6, 5, 17, 29, .5); d.oeil(33, 28, 6, 5, 31, 29, .5);
      d.plat(rect(10, 24, 11, 3), 1); d.plat(rect(28, 24, 11, 3), 1); d.trait([[9, 27], [21, 27]]); d.trait([[27, 27], [39, 27]]);
      d.pli([[11, 34], [15, 35], [19, 34]], 1); d.pli([[29, 34], [33, 35], [37, 34]], 1);
      d.forme(poly([[12, 10], [36, 10], [35, 17], [24, 20], [13, 17]]), 1, { omb: 0 });
      d.forme(poly([[1, 8], [24, 0], [47, 8], [24, 16]]), 1, { omb: 2, lum: 2 });
      d.trait([[24, 8], [42, 11], [42, 19]], 3); d.forme(poly([[41, 18], [43, 18], [46, 28], [39, 28]]), 3, { omb: 1 });
    },
    // Dans un verre d'eau, évidemment.
    tempete(d) {
      // Le paquebot n'avait pas prévu ça.
      d.forme(poly([[21, 8], [27, 6], [29, 13], [23, 15]]), 1, { omb: 0 }); d.forme(poly([[29, 5], [35, 3], [37, 10], [31, 12]]), 1, { omb: 0 });
      d.trait([[22, 10], [27, 8]], 3); d.trait([[30, 7], [35, 5]], 3);
      d.forme(poly([[17, 14], [39, 6], [42, 14], [20, 22]]), 3, { omb: 0 }); for (const x of [22, 27, 32, 37]) d.plat(rect(x, 17 - Math.round((x - 20) * .36), 2, 2), 0);
      d.forme(poly([[10, 20], [47, 7], [43, 21], [36, 30], [18, 32]]), 2, { omb: 3, lum: 1 }); d.trait([[12, 21], [45, 10]], 3); for (const [x, y] of [[25, 20], [31, 18], [37, 16]]) d.plat(rect(x, y, 2, 2), 0);
      const verre = poly([[4, 20], [43, 20], [38, 47], [9, 47]]);
      d.plat(inter(courbe([[2, 21], [7, 17], [12, 24], [18, 28], [24, 22], [30, 21], [34, 27], [40, 24], [46, 20], [42, 50], [5, 50]]), verre), 1);
      for (const [y, t] of [[0, 0], [1, 3], [2, 2]]) d.pli([[5, 20 + y], [8, 19 + y], [13, 24 + y], [18, 28 + y], [24, 23 + y], [29, 22 + y], [34, 27 + y], [42, 22 + y]], t);
      for (const [x, y] of [[13, 34], [25, 31], [20, 40], [30, 38]]) d.pli([[x - 4, y + 2], [x, y], [x + 4, y + 2], [x + 6, y]], 2);
      d.trait([[3, 14], [9, 46], [38, 46], [44, 14]]); d.trait([[2, 14], [8, 47], [39, 47], [45, 14]]);
      d.trait([[4, 16], [9, 44]], 3); d.trait([[43, 16], [38, 44]], 3); d.trait([[10, 45], [37, 45]], 3); d.trait([[10, 44], [37, 44]], 2);
      d.trait([[33, 32], [32, 41]], 3); d.trait([[34, 32], [33, 41]], 3);
      d.forme(poly([[5, 0], [14, 0], [10, 6], [15, 6], [6, 17], [8, 9], [3, 9]]), 3, { omb: 0 });
    },
    // Une enveloppe, une photo, un tarif.
    chantage(d) {
      d.forme(poly([[2, 24], [46, 24], [46, 47], [2, 47]]), 1, { omb: 0 });
      d.forme(poly([[5, 2], [39, 0], [42, 33], [8, 36]]), 3, { omb: 1 });
      d.forme(poly([[8, 5], [36, 3], [38, 28], [10, 29]]), 1, { omb: 0 });
      // Soirée d'entreprise : bouée canard, cravate sur le front, bandeau noir pour l'anonymat.
      d.forme(courbe([[12, 30], [14, 25], [23, 23], [33, 25], [35, 30]]), 3, { omb: 0 });
      d.forme(courbe([[14, 12], [17, 6], [24, 4], [31, 6], [33, 13], [32, 22], [24, 27], [16, 23]]), 3, { omb: 2 });
      d.trait([[15, 8], [32, 8]], 1); d.trait([[15, 9], [32, 9]], 1); d.forme(poly([[30, 8], [35, 10], [37, 19], [33, 21], [31, 13]]), 2, { omb: 0 });
      d.plat(rect(11, 11, 25, 5), 0);
      d.forme(ell(24, 18, 2.6, 2.2), 2, { omb: 0 });
      d.forme(courbe([[18, 21], [24, 22], [30, 20], [28, 25], [22, 26]]), 0, { omb: 0 }); d.trait([[20, 22], [28, 22]], 3); d.plat(rect(23, 24, 4, 3), 2);
      d.tampon(16, 18, ["1 1", "111", " 1 "]);
      d.forme(poly([[2, 26], [24, 38], [46, 26], [46, 47], [2, 47]]), 2, { omb: 2, lum: 1 }); d.trait([[3, 46], [17, 35]]); d.trait([[45, 46], [31, 35]]);
      // Lettres découpées dans quatre journaux différents.
      const l = [["P", 3, 34, 3, 0], ["A", 13, 37, 0, 3], ["Y", 24, 34, 1, 3], ["E", 34, 37, 3, 0]];
      const G = { P: ["#####", "##.##", "#####", "##...", "##..."], A: ["#####", "##.##", "#####", "##.##", "##.##"], Y: ["##.##", "##.##", "#####", ".###.", ".###."], E: ["#####", "##...", "####.", "##...", "#####"] };
      for (const [c, x, y, f, t] of l) { d.forme(rect(x, y, 11, 10), f, { omb: 0 }); d.tampon(x + 3, y + 2, G[c].map(r => r.replace(/#/g, t).replace(/\./g, " "))); }
    },
    // Il rend les coups.
    miroir(d) {
      d.forme(rect(13, 41, 7, 6), 1, { omb: 0, lum: 1 }); d.forme(rect(38, 41, 7, 6), 1, { omb: 0, lum: 1 });
      d.forme(rect(9, 0, 39, 44), 1, { omb: 1, lum: 2 }); d.forme(rect(14, 5, 29, 34), 2, { omb: 0 });
      for (const [x, y] of [[11, 2], [44, 2], [44, 40]]) d.plat(rect(x, y, 2, 2), 3);
      d.plat(inter(rect(15, 6, 27, 32), masque((x, y) => (x + y > 25 && x + y < 32) || (x + y > 34 && x + y < 37) || (x + y > 68 && x + y < 74))), 3);
      // Un seul trou, à grandes pointes.
      d.plat(poly([[17, 13], [24, 15], [29, 8], [32, 15], [40, 14], [36, 21], [40, 29], [32, 29], [29, 36], [16, 34]]), 0);
      d.forme(tube([[30, 21, 5], [19, 30, 7]]), 3, { omb: 3 }); d.forme(poly([[28, 13], [37, 23], [32, 28], [22, 18]]), 1, { omb: 1, lum: 1 });
      d.forme(courbe([[2, 28], [8, 23], [19, 23], [25, 28], [26, 38], [22, 46], [8, 46], [2, 41]]), 3, { omb: 3 });
      for (const x of [4, 10, 16, 22]) d.forme(tube([[x, 29, 3], [x, 35, 3]]), 3, { omb: 1 });
      d.forme(tube([[24, 38, 3.2], [16, 42, 3.2], [8, 41, 3]]), 3, { omb: 1 }); d.plat(rect(6, 39, 3, 2), 2);
      d.forme(poly([[1, 9], [6, 13], [2, 18]]), 3, { omb: 0 }); d.forme(poly([[28, 41], [34, 40], [32, 47]]), 3, { omb: 0 });
    },
    // Il ne reste que les chaussures.
    foudre(d) {
      d.forme(courbe([[4, 41], [12, 37], [24, 36], [37, 37], [45, 42], [40, 46], [24, 47], [8, 46]]), 1, { omb: 0 }); d.plat(ell(24, 41, 13, 3), 0);
      d.forme(poly([[19, 0], [40, 0], [31, 13], [40, 13], [25, 28], [32, 28], [19, 43], [21, 32], [12, 32], [19, 19], [10, 19]]), 3, { omb: 3 });
      const s = courbe([[4, 33], [10, 33], [11, 39], [17, 41], [17, 45], [3, 45]]);
      for (const f of [m => m, miroir]) {
        d.forme(f(s), 1, { omb: 0, lum: 2 }); d.plat(f(rect(4, 44, 13, 1)), 3); d.plat(f(ell(7, 34, 2.4, .7)), 0); d.trait(f === miroir ? [[36, 38], [34, 40]] : [[11, 38], [13, 40]], 3);
      }
      for (const x of [6, 41]) { d.pli([[x, 30], [x - 2, 26], [x + 2, 22], [x, 17], [x + 1, 14]], 0); d.pli([[x + 1, 30], [x - 1, 26], [x + 3, 22], [x + 1, 17]], 2); }
    },
    // Le nuage souffle, les cartes adverses s'envolent.
    bourrasque(d) {
      // Rubans posés sans noir entre eux : le contour final suffit à les détacher.
      const ruban = p => d.plat(tube(p.map(([x, y]) => [x, y, 1.2])), 3);
      ruban([[20, 25], [14, 21], [8, 23], [3, 20], [0, 21]]); ruban([[20, 28], [13, 30], [8, 28], [3, 31], [0, 30]]); ruban([[21, 31], [15, 35], [10, 33], [5, 36], [0, 35]]);
      d.forme(union(ell(21, 11, 6, 6), ell(29, 6, 6, 6), ell(39, 7, 6, 6), ell(43, 17, 4, 5), ell(43, 28, 4, 5), ell(41, 38, 6, 5), ell(31, 41, 5, 5), ell(22, 38, 5, 5), ell(31, 22, 13, 17)), 3, { omb: 2 });
      d.pli([[27, 5], [30, 3], [33, 6]], 2); d.pli([[38, 4], [41, 5], [42, 9]], 2); d.pli([[28, 41], [31, 43], [34, 41]], 2);
      d.forme(ell(38, 28, 5.5, 7), 2, { omb: 2, lum: 2 }); d.forme(ell(18, 22, 4, 4.5), 2, { omb: 1, lum: 1 });
      d.oeil(23, 14, 3.5, 4, 21, 15, .5); d.oeil(34, 14, 4, 4, 31, 15, .5);
      for (const k of [0, 1, 2]) { d.trait([[18, 8 + k], [26, 11 + k]]); d.trait([[29, 11 + k], [39, 7 + k]]); }
      d.forme(ell(25, 27, 6.5, 7.5), 1, { omb: 0, lum: 1 }); d.plat(ell(24, 27, 4, 5), 0);
      const carte = (p, c) => { d.forme(poly(p), 3, { omb: 0 }); d.plat(poly(c), 1); };
      carte([[3, 1], [13, 4], [9, 15], [0, 11]], [[7, 5], [9, 8], [6, 11], [4, 8]]);
      carte([[2, 41], [12, 39], [14, 45], [4, 47]], [[7, 41], [10, 43], [8, 45], [5, 43]]);
    },
    // Un jeu impeccable contre un jeu qui a vécu.
    decks(d) {
      const pile = (x, y, sale) => {
        const p = (...a) => poly(a.map(([u, v]) => [x + u, y + v]));
        d.forme(p([0, 6], [17, 0], [26, 17], [26, 24], [9, 30], [0, 13]), 3, { omb: 0 });
        for (const k of [2, 4]) d.trait([[x, y + 6 + k], [x + 9, y + 23 + k], [x + 26, y + 17 + k]], k === 2 ? 1 : 2);
        d.forme(p([0, 6], [17, 0], [26, 17], [9, 23]), sale ? 2 : 1, { omb: 0, lum: sale ? 0 : 1 });
        if (!sale) { d.forme(p([5, 8], [15, 4], [21, 15], [11, 19]), 3, { omb: 0 }); d.forme(p([10, 9], [14, 8], [16, 14], [12, 15]), 1, { omb: 0 }); }
        else {
          // Bout de scotch, rond de café, coin mâché.
          d.trait([[x + 1, y + 7], [x + 10, y + 24]], 1);
          d.plat(ell(x + 10, y + 8, 5.5, 4.5), 0); d.plat(ell(x + 10, y + 8, 3.5, 2.6), 2);
          d.forme(p([14, 15], [21, 7], [24, 11], [17, 19]), 3, { omb: 0 }); d.trait([[x + 17, y + 14], [x + 20, y + 11]], 2);
          d.plat(poly([[x + 22, y + 21], [x + 27, y + 16], [x + 27, y + 25]]), -1);
        }
      };
      const tourne = m => masque((x, y) => dans(m, 47 - x, 47 - y));
      const f = union(tube([[29, 4, 2], [37, 5, 2], [41, 11, 2]]), poly([[35, 11], [47, 11], [41, 19]]));
      d.forme(f, 3, { omb: 0 }); d.forme(tourne(f), 3, { omb: 0 });
      pile(0, 0, false); pile(21, 18, true);
    },
    // Pouce levé, malgré tout.
    resurrection(d) {
      d.forme(courbe([[20, 44], [20, 12], [24, 3], [33, 1], [42, 4], [46, 13], [46, 44]]), 2, { omb: 3, lum: 2 });
      d.ecrire(28, 9, "RIP"); d.trait([[27, 17], [39, 17]], 1); d.pli([[42, 5], [39, 9], [42, 13], [40, 19]]); d.trait([[29, 20], [37, 20]], 1);
      // Deux os, une main, de la bonne volonté.
      d.forme(tube([[11, 44, 2], [12, 33, 1.8]]), 3, { omb: 0 }); d.forme(tube([[18, 44, 2], [18, 33, 1.8]]), 3, { omb: 0 });
      d.forme(courbe([[7, 22], [14, 19], [22, 21], [23, 30], [19, 35], [10, 35], [6, 30]]), 3, { omb: 1 });
      d.forme(tube([[10, 23, 2.4], [9, 16, 2]]), 3, { omb: 0 }); d.forme(tube([[9, 14, 2.4], [8, 6, 2.4]]), 3, { omb: 0 });
      for (const y of [21, 25, 29, 33]) { d.forme(tube([[15, y, 2], [24, y, 2]]), 3, { omb: 0 }); d.forme(ell(24, y, 2.4, 2), 3, { omb: 0 }); }
      d.forme(courbe([[1, 47], [4, 41], [11, 38], [17, 40], [24, 38], [34, 41], [44, 40], [47, 47]]), 1, { omb: 0, lum: 1 });
      for (const [x, y] of [[8, 43], [16, 44], [27, 43], [36, 45]]) d.tampon(x, y, ["22", " 0"]);
      d.forme(ell(3, 36, 2), 1, { omb: 0 }); d.forme(ell(2, 27, 1.5), 1, { omb: 0 });
    },
    // Le combiné décroche tout seul, et il hurle.
    appel(d) {
      d.pli([[42, 14], [46, 22], [42, 27], [46, 33], [42, 38], [38, 42]]);
      d.forme(courbe([[14, 19], [33, 19], [39, 30], [45, 42], [42, 47], [5, 47], [2, 42], [8, 30]]), 1, { omb: 2, lum: 2 });
      d.forme(ell(23.5, 33, 13, 12), 3, { omb: 2 });
      for (let k = 0; k < 10; k++) { const a = k * .6283 - 1.57; d.plat(ell(23.5 + 10 * Math.cos(a), 33 + 9 * Math.sin(a), 1), 0); }
      d.forme(ell(23.5, 33, 7, 6.5), 0, { omb: 0 });
      d.tampon(18, 27, ["  33033033  ", "  33033033  ", "  3  33  3  "]); d.tampon(18, 36, ["  3  33  3  ", "  33033033  "]); d.plat(ell(24, 34, 3, 1.6), 1);
      const c = union(tube([[8, 12, 3.5], [16, 6, 3.5], [32, 4, 3.5], [41, 8, 3.5]]), poly([[2, 10], [13, 12], [12, 20], [1, 18]]), poly([[36, 7], [47, 7], [47, 16], [36, 15]]));
      d.forme(c, 1, { omb: 1, lum: 2 }); d.trait([[2, 15], [12, 17]], 0); d.trait([[36, 12], [46, 13]], 0);
      d.trait([[16, 14], [18, 17]]); d.trait([[23, 11], [23, 16]]); d.trait([[31, 13], [29, 17]]);
    },
    // Ressuscité en trente secondes, tiède au milieu.
    revive(d) {
      d.forme(rect(5, 42, 7, 5), 0, { omb: 0 }); d.forme(rect(36, 42, 7, 5), 0, { omb: 0 });
      d.forme(rect(1, 8, 46, 36), 3, { omb: 3 }); d.forme(rect(4, 12, 30, 28), 0, { omb: 0 });
      d.plat(rect(6, 14, 26, 24), 1); d.trame(rect(6, 14, 26, 24), 0); d.plat(ell(19, 26, 12, 11), 2);
      d.forme(ell(19, 37, 12, 2), 3, { omb: 0 });
      d.forme(courbe([[10, 24], [12, 16], [19, 13], [26, 16], [28, 24], [25, 30], [24, 36], [14, 36], [13, 30]]), 3, { omb: 2 });
      d.plat(ell(15, 24, 3, 3.2), 0); d.plat(ell(23, 24, 3, 3.2), 0); d.plat(rect(15, 24, 2, 2), 3); d.plat(rect(22, 24, 2, 2), 3);
      d.tampon(18, 28, [" 0 ", "0 0"]); d.trait([[14, 32], [24, 32]]); for (const x of [16, 19, 22]) d.trait([[x, 31], [x, 35]]);
      d.forme(rect(35, 12, 11, 9), 0, { omb: 0 }); d.ecrire(37, 14, "1", 3); d.trait([[41, 15], [44, 15]], 2); d.trait([[41, 17], [44, 17]], 2);
      for (const y of [24, 28, 32]) for (const x of [37, 41]) d.plat(rect(x, y, 3, 2), 1);
      d.forme(rect(36, 36, 9, 5), 1, { omb: 0, lum: 1 });
      for (const x of [10, 20, 30]) { d.pli([[x, 6], [x - 2, 4], [x + 2, 2], [x, 0]]); }
    },
    // Ta gueule : un énorme doigt d'honneur vu de dos. Doigts repliés : on ne voit que leurs bosses, jamais leurs ongles.
    stop(d) {
      const net = { omb: 0 };
      // Manche et bouton de manchette.
      d.forme(rect(15, 40, 20, 5), 3, { omb: 2 });
      d.forme(poly([[13, 43], [36, 43], [39, 48], [10, 48]]), 1, { omb: 2, lum: 1 }); d.pt(32, 46, 3); d.pt(33, 46, 3);
      // Une seule silhouette : quatre bosses, le majeur, le dos de la main qui se resserre vers le poignet.
      d.forme(union(tube([[8, 25, 3.9], [11, 32, 4]]), tube([[15.5, 20, 4.2], [17, 30, 4]]), tube([[33, 20, 4.3], [32, 30, 4]]), tube([[41, 24, 4], [38, 32, 4]]),
        rect(20, 5, 9, 25), ell(24, 5, 4.6, 4.6), poly([[7, 28], [42, 28], [41, 34], [36, 42], [14, 42], [8, 34]])), 3, { omb: 4 });
      // Plis entre les doigts.
      d.trait([[12, 24], [14, 32]]); d.trait([[20, 16], [20, 31]]); d.trait([[28, 16], [28, 31]]); d.trait([[37, 23], [35, 32]]);
      // Le bas des phalanges repliées.
      d.pli([[8, 31], [11, 33], [13, 32]]); d.pli([[15, 30], [17, 32], [19, 31]]); d.pli([[30, 31], [32, 32], [34, 31]]); d.pli([[36, 32], [38, 33], [40, 31]]);
      // L'ongle du majeur, rongé et sale, puis ses deux articulations.
      d.forme(poly([[22, 3], [26, 3], [26, 8], [22, 8]]), 2, net); d.pt(23, 4, 1); d.pt(24, 4, 1); d.pt(25, 4, 1);
      for (const y of [13, 22]) { d.trait([[22, y], [26, y]]); d.trait([[23, y + 2], [25, y + 2]], 1); }
      // Poils et veines.
      for (const [x, y] of [[9, 24], [17, 20], [33, 20], [40, 24], [24, 17], [25, 26], [17, 35], [21, 37], [27, 35], [33, 36]]) d.trait([[x, y], [x - 1, y + 2]]);
      d.pli([[24, 41], [23, 38], [25, 34]], 2);
    },
    // Le boulet passe, le ventre s'efface.
    esquive(d) {
      d.forme(tube([[22, 34, 4], [16, 39, 3], [17, 45, 2.5]]), 1, { omb: 1, lum: 1 }); d.forme(tube([[27, 35, 4], [31, 40, 3], [28, 45, 2.5]]), 1, { omb: 1, lum: 1 });
      d.forme(rect(10, 43, 12, 5), 0, { omb: 0 }); d.forme(rect(23, 43, 12, 5), 0, { omb: 0 }); d.trait([[11, 46], [20, 46]], 3); d.trait([[24, 46], [33, 46]], 3);
      // Le dos fait le tour du problème.
      d.forme(tube([[34, 17, 3], [43, 13, 2.4], [45, 5, 2.4]]), 3, { omb: 1 }); d.forme(ell(45, 4, 2.8), 3, { omb: 0 });
      d.forme(tube([[25, 36, 5], [36, 34, 5], [42, 27, 4.5], [39, 19, 5], [30, 17, 4]]), 2, { omb: 3, lum: 2 }); d.trait([[20, 33], [27, 40]]);
      for (const [y, a] of [[20, 0], [25, 0], [30, 1]]) d.tige([[a, y], [12, y]], 2);
      d.forme(ell(21, 25, 9, 8), 1, { omb: 3, lum: 2 }); d.plat(ell(18, 21, 2, 1.5), 3);
      d.forme(ell(26, 8, 9, 8), 3, { omb: 3 }); d.forme(ell(34, 9, 2, 2.6), 3, { omb: 0 });
      d.oeil(19, 6, 4, 4.5, 19, 6, .5); d.oeil(27, 6, 4, 4.5, 26, 6, .5); d.forme(ell(22, 11, 2.6, 2), 2, { omb: 0 }); d.forme(ell(25, 14, 2.4, 1.6), 0, { omb: 0 });
      d.trait([[24, 0], [21, -1]]); d.pli([[29, 0], [34, 1], [36, 5]]);
    },
    // Un buisson armé d'une poêle.
    embuscade(d) {
      d.forme(tube([[36, 30, 2], [37, 16, 2]]), 1, { omb: 0, lum: 1 });
      d.forme(ell(37, 9, 9, 9), 1, { omb: 2 }); d.forme(ell(37, 9, 6, 6), 0, { omb: 0 }); d.pli([[33, 10], [33, 6], [37, 4]], 2);
      d.forme(union(ell(10, 33, 9, 8), ell(14, 22, 9, 8), ell(25, 19, 9, 8), ell(36, 31, 9, 8), ell(9, 41, 8, 6), ell(38, 40, 8, 7), ell(24, 40, 14, 7), rect(10, 22, 26, 20)), 2, { omb: 3, lum: 2 });
      for (const [x, y] of [[12, 17], [21, 14], [6, 31], [14, 41], [24, 43], [37, 40], [40, 32], [7, 40], [31, 40], [29, 18]]) { d.tampon(x, y, ["1 1", "111", " 1 "]); }
      d.plat(courbe([[8, 30], [12, 24], [22, 23], [31, 25], [35, 31], [30, 37], [20, 38], [11, 36]]), 0);
      d.oeil(16, 29, 4.5, 4, 18, 29, .5); d.oeil(27, 29, 4.5, 4, 28, 29, .5);
      for (const k of [0, 1]) { d.trait([[11, 25 + k], [20, 28 + k]]); d.trait([[32, 25 + k], [23, 28 + k]]); }
      d.tampon(15, 35, ["3333333333333", "3 3 3 3 3 3 3"]);
      for (const y of [23, 27]) d.forme(tube([[33, y, 1.8], [39, y, 1.8]]), 3, { omb: 0 });
    },
    // Le lapin refuse de coopérer.
    contresort(d) {
      d.forme(courbe([[17, 16], [10, 9], [9, 1], [15, 1], [20, 8], [22, 15]]), 3, { omb: 1 }); d.forme(courbe([[26, 15], [29, 6], [36, 0], [40, 3], [37, 10], [32, 17]]), 3, { omb: 1 });
      d.trait([[13, 4], [17, 12]], 2); d.trait([[14, 4], [18, 12]], 2); d.trait([[36, 4], [30, 13]], 2); d.trait([[35, 4], [30, 12]], 2);
      d.forme(rect(9, 34, 29, 14), 1, { omb: 3, lum: 1 }); 
      d.forme(courbe([[12, 22], [16, 14], [24, 12], [32, 14], [36, 22], [36, 34], [11, 34]]), 3, { omb: 2 });
      d.oeil(18, 19, 4.5, 4.5, 19, 20, .5); d.oeil(30, 19, 4.5, 4.5, 28, 20, .5);
      for (const k of [0, 1]) { d.trait([[13, 13 + k], [22, 17 + k]]); d.trait([[35, 13 + k], [26, 17 + k]]); }
      d.plat(ell(24, 23, 2, 1), 1);
      d.forme(courbe([[15, 25], [24, 24], [33, 25], [32, 34], [16, 34]]), 0, { omb: 0 });
      // La baguette, en deux parties.
      d.forme(tube([[2, 22, 2], [18, 31, 2]]), 1, { omb: 0, lum: 1 }); d.forme(tube([[30, 31, 2], [45, 20, 2]]), 1, { omb: 0, lum: 1 });
      d.forme(tube([[1, 21, 2], [5, 24, 2]]), 3, { omb: 0 }); d.forme(tube([[42, 22, 2], [46, 19, 2]]), 3, { omb: 0 });
      d.forme(rect(18, 25, 6, 8), 3, { omb: 0 }); d.forme(rect(24, 25, 6, 8), 3, { omb: 0 });
      d.forme(rect(3, 34, 41, 4), 1, { omb: 0, lum: 1 }); d.plat(rect(10, 40, 27, 3), 3); d.plat(rect(31, 40, 6, 3), 2);
      for (const [x, y] of [[4, 13], [42, 11]]) d.tampon(x - 2, y - 2, ["  0  ", " 030 ", "03330", " 030 ", "  0  "]);
    },
    // Le coq, emblème de ceux qui chantent les pieds dans la boue.
    banniere(d) {
      d.forme(poly([[21, 5], [20, 2], [24, 0], [27, 2], [26, 5]]), 3, { omb: 0 });
      d.forme(rect(3, 4, 42, 4), 1, { omb: 1, lum: 1 }); d.forme(ell(3, 6, 2.5, 3), 3, { omb: 0 }); d.forme(ell(44, 6, 2.5, 3), 3, { omb: 0 });
      d.forme(poly([[5, 7], [42, 7], [43, 40], [37, 47], [30, 41], [24, 47], [17, 41], [10, 47], [4, 40]]), 1, { omb: 2, lum: 1 });
      d.forme(union(ell(21, 14, 3.5, 4), ell(27, 12, 3.5, 4), ell(33, 15, 3.5, 4), rect(20, 14, 14, 6)), 2, { omb: 1 });
      d.forme(poly([[20, 19], [35, 18], [37, 28], [40, 39], [35, 37], [32, 42], [28, 38], [23, 42], [21, 37], [16, 39], [20, 30]]), 3, { omb: 3 });
      d.forme(ell(27, 22, 9, 7.5), 3, { omb: 2 });
      d.forme(poly([[21, 19], [7, 16], [10, 22], [20, 25]]), 2, { omb: 1 }); d.forme(poly([[20, 27], [10, 32], [22, 32]]), 2, { omb: 0 }); d.plat(poly([[20, 25], [12, 24], [13, 28], [20, 28]]), 0); d.trait([[14, 27], [19, 27]], 3);
      d.forme(ell(23, 34, 2.5, 3.5), 2, { omb: 1 });
      d.oeil(26, 20, 4, 4, 24, 20, .5); for (const k of [0, 1]) d.trait([[21, 15 + k], [31, 18 + k]]);
      for (const [x, y] of [[29, 31], [33, 29], [32, 35]]) d.pli([[x, y], [x + 1, y + 2], [x + 3, y + 1]], 2);
    },
    // Trône fortifié. Le siège peut durer.
    siege(d) {
      const c = [[7, 1], [14, 1], [14, 6], [19, 6], [19, 1], [28, 1], [28, 6], [33, 6], [33, 1], [40, 1], [40, 22], [7, 22]];
      d.forme(poly(c), 2, { omb: 3, lum: 1 });
      for (const [x, y] of [[8, 9], [16, 14], [26, 10], [33, 15], [9, 17]]) d.trait([[x, y], [x + 5, y]], 1);
      d.forme(rect(12, 9, 4, 7), 0, { omb: 0 }); d.forme(rect(31, 9, 4, 7), 0, { omb: 0 });
      // Un canon sort de la cuvette.
      d.forme(courbe([[14, 34], [33, 34], [31, 41], [35, 47], [12, 47], [16, 41]]), 3, { omb: 3 });
      d.forme(courbe([[3, 27], [44, 27], [41, 36], [33, 41], [14, 41], [6, 36]]), 3, { omb: 3 });
      d.forme(ell(23.5, 26, 21, 7), 3, { omb: 1 }); d.forme(ell(23.5, 26, 15, 4.5), 0, { omb: 0 });
      d.forme(tube([[23, 28, 6], [23, 21, 6]]), 1, { omb: 2, lum: 2 }); d.plat(rect(14, 29, 19, 2), 0);
      d.forme(ell(23, 18, 8, 7), 1, { omb: 1, lum: 1 }); d.forme(ell(23, 18, 5, 4.5), 0, { omb: 0 });
      d.pli([[27, 13], [30, 9], [29, 6]], 3); d.tampon(27, 3, ["3 0 3", " 030 ", "03330", " 030 ", "3 0 3"]);
      d.plat(poly([[11, 28], [15, 31], [32, 31], [36, 28], [38, 30], [30, 32], [17, 32], [9, 30]]), 3);
    },
    // Personne n'a demandé son avis au rocher.
    epee(d) {
      d.forme(courbe([[3, 46], [2, 34], [7, 25], [18, 22], [31, 22], [41, 26], [46, 35], [44, 46], [24, 48]]), 2, { omb: 4, lum: 2 });
      d.forme(poly([[19, 9], [28, 9], [28, 27], [19, 27]]), 3, { omb: 0 }); d.plat(rect(24, 10, 4, 17), 2); d.trait([[24, 10], [24, 26]], 1);
      d.trait([[16, 27], [19, 25], [22, 28], [25, 26], [28, 28], [32, 25]]); d.pli([[31, 26], [35, 29], [34, 32]]); d.pli([[17, 27], [13, 28]]);
      d.forme(tube([[11, 9, 2.4], [36, 9, 2.4]]), 1, { omb: 0, lum: 1 }); d.forme(ell(10, 9, 3), 1, { omb: 0, lum: 1 }); d.forme(ell(37, 9, 3), 1, { omb: 0, lum: 1 });
      d.forme(rect(21, 1, 6, 7), 2, { omb: 0 }); d.trait([[22, 4], [25, 3]]); d.trait([[22, 6], [25, 5]]); d.forme(ell(23.5, 2, 3.5, 2), 3, { omb: 0 });
      d.oeil(14, 34, 5, 4, 18, 32, .5); d.oeil(34, 34, 5, 4, 29, 32, .5);
      d.plat(rect(9, 29, 11, 3), 1); d.plat(rect(29, 29, 11, 3), 1); d.trait([[9, 32], [20, 31]]); d.trait([[28, 31], [39, 32]]);
      d.forme(courbe([[20, 36], [24, 31], [28, 36], [24, 39]]), 2, { omb: 1, lum: 1 }); d.pli([[14, 44], [19, 41], [24, 42], [29, 41], [35, 44]]); d.pli([[15, 45], [24, 43], [34, 45]]);
    },
    // Sécurité maximale, entretien minimal.
    rouille(d) {
      d.forme(moins(union(tube([[11, 26, 4], [11, 13, 4], [18, 5, 4], [29, 5, 4], [36, 13, 4]]), rect(0, 0, 0, 0)), poly([[36, 14], [30, 18], [34, 15], [40, 20], [43, 13]])), 3, { omb: 2 });
      const corps = moins(rect(4, 22, 40, 24), union(ell(44, 25, 6, 5), ell(3, 42, 5, 5), ell(39, 46, 5, 4), ell(5, 23, 2)));
      d.forme(corps, 2, { omb: 3, lum: 2 });
      const taches = union(ell(11, 34, 6, 5), ell(33, 27, 6, 3), ell(37, 37, 4, 5), ell(17, 43, 5, 3));
      d.plat(inter(taches, moins(corps, rect(0, 45, 48, 3))), 1); d.trame(inter(union(ell(16, 33, 4, 5), ell(28, 26, 4, 3), ell(33, 42, 5, 3)), corps), 1);
      for (const [x, y, r] of [[11, 34, 3], [37, 36, 2.4], [16, 43, 1.4], [33, 27, 1.4]]) d.plat(ell(x, y, r, r), 0);
      d.forme(ell(24, 32, 4.5, 4.5), 0, { omb: 0 }); d.plat(poly([[23, 34], [25, 34], [28, 43], [20, 43]]), 0); d.plat(ell(24, 31, 1.5), 3);
      for (const [x, y, h] of [[8, 38, 5], [32, 30, 6], [41, 31, 4]]) { d.trait([[x, y], [x, y + h]], 1); }
      for (const [x, y] of [[43, 20], [46, 15], [39, 23], [45, 44], [1, 46]]) d.tampon(x, y, ["11", "1"]);
    },
    // Ceci est un prélèvement.
    braquage(d) {
      d.forme(courbe([[34, 22], [43, 24], [47, 32], [48, 50], [34, 50], [32, 34]]), 1, { omb: 1, lum: 1 });
      d.forme(courbe([[15, 23], [15, 9], [22, 1], [36, 1], [44, 9], [45, 22], [39, 30], [20, 30]]), 1, { omb: 3, lum: 2 });
      d.pli([[21, 6], [29, 3], [38, 6]]);
      for (const x of [23, 36]) { d.forme(ell(x, 14, 6, 5), 2, { omb: 0 }); d.oeil(x - 1, 14, 4, 3.5, x - 3, 14, .5); }
      for (const k of [0, 1, 2]) { d.trait([[16, 7 + k], [28, 11 + k]]); d.trait([[43, 7 + k], [31, 11 + k]]); }
      // Arme de poing, de profil, plus grosse que la tête.
      d.forme(poly([[20, 30], [32, 30], [36, 47], [24, 47]]), 1, { omb: 0, lum: 1 });
      d.forme(moins(ell(18, 35, 6, 5), ell(18, 35, 3.4, 2.4)), 3, { omb: 0 }); d.trait([[19, 33], [18, 37]]);
      d.forme(poly([[0, 21], [33, 21], [36, 24], [36, 32], [18, 32], [16, 35], [3, 35], [3, 31], [0, 31]]), 3, { omb: 2 });
      d.forme(rect(1, 18, 4, 4), 3, { omb: 0 }); d.forme(rect(29, 18, 5, 4), 3, { omb: 0 });
      d.trait([[1, 30], [35, 30]]); d.plat(rect(0, 24, 3, 4), 0); d.plat(rect(14, 24, 7, 2), 0); for (const x of [27, 30, 33]) d.trait([[x, 23], [x, 28]]);
      for (const [x, y] of [[24, 36], [25, 40], [26, 44]]) d.forme(tube([[x, y, 2.4], [x + 13, y, 2.6]]), 3, { omb: 1 });
      d.forme(tube([[41, 36, 3], [42, 46, 4]]), 1, { omb: 0, lum: 1 });
    },
    // Le total ne tient pas sur la table.
    addition(d) {
      d.forme(poly([[2, 9], [5, 7], [8, 9], [11, 6], [14, 8], [17, 5], [20, 7], [23, 4], [28, 39], [6, 42]]), 3, { omb: 0 });
      d.forme(courbe([[5, 38], [28, 34], [40, 36], [45, 41], [41, 46], [20, 47], [4, 45]]), 3, { omb: 2 }); d.pli([[8, 42], [24, 41], [36, 40], [40, 42], [36, 43]], 0);
      for (const [x, y, n] of [[6, 13, 7], [7, 17, 9], [7, 21, 6]]) { d.trait([[x, y], [x + n, y - 1]]); d.trait([[x + 13, y - 2], [x + 15, y - 2]]); }
      d.forme(poly([[4, 26], [29, 23], [31, 34], [6, 37]]), 1, { omb: 0 }); d.ecrire(7, 29, "999", 3); d.tampon(19, 29, ["  33", " 3  ", "333 ", " 3  ", "  33"]);
      // Salière tenue la tête en bas.
      const q = (u, v) => [30 - v * .7 + u * .7, 17 + v * .7 + u * .7], s = p => poly(p.map(([u, v]) => q(u, v)));
      d.forme(s([[-6, -1], [6, -1], [9, -18], [-9, -18]]), 3, { omb: 0 }); d.plat(s([[-4.5, -2], [4.5, -2], [5.5, -9], [-5.5, -9]]), 2); d.trait([q(-6, -3), q(-7, -15)], 2);
      d.forme(s([[-9, -16], [9, -16], [9, -20], [-9, -20]]), 1, { omb: 0 });
      d.forme(s([[-8, 1], [-8, -2], [8, -2], [8, 1], [5, 5], [0, 6.5], [-5, 5]]), 1, { omb: 1, lum: 1 }); for (const [u, v] of [[-4, 2], [0, 3], [4, 2], [-2, 0], [2, 0]]) { const [x, y] = q(u, v); d.pt(x, y, 3); }
      for (const [x, y] of [[27, 25], [35, 28], [33, 32], [38, 32], [27, 31], [29, 28]]) d.tampon(x - 1, y - 1, [" 0 ", "030", " 0 "]);
    },
    // Tout tenait, sauf la valise.
    tropplein(d) {
      const carte = (x, y, a, t) => {
        const c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + u * c - v * s, y + u * s + v * c];
        d.forme(poly([q(-6, -9), q(6, -9), q(6, 9), q(-6, 9)]), 3, { omb: 0 }); d.plat(poly([q(0, -6), q(3, -1), q(0, 4), q(-3, -1)]), t);
      };
      d.forme(poly([[8, 5], [40, 1], [44, 17], [10, 21]]), 1, { omb: 0 });
      carte(9, 19, -.8, 1); carte(39, 18, .8, 1); carte(16, 12, -.35, 2); carte(33, 11, .4, 2); carte(24, 10, .02, 1);
      // Une chaussette et un reste de poisson pour caler.
      d.forme(tube([[12, 28, 3], [6, 30, 3], [4, 36, 3], [7, 40, 3]]), 2, { omb: 1 });
      d.forme(courbe([[7, 27], [15, 20], [24, 22], [32, 19], [41, 27], [40, 32], [8, 32]]), 2, { omb: 1, lum: 2 }); d.pli([[14, 27], [20, 24], [24, 27]]); d.pli([[29, 27], [33, 23], [38, 26]]);
      d.forme(courbe([[6, 29], [24, 27], [42, 29], [45, 36], [43, 46], [24, 47], [5, 46], [3, 36]]), 1, { omb: 3, lum: 2 });
      for (const x of [11, 33]) { d.forme(rect(x, 28, 5, 19), 2, { omb: 1 }); d.forme(rect(x - 1, 33, 7, 5), 3, { omb: 0 }); }
      d.forme(tube([[19, 34, 1.5], [20, 39, 1.5], [28, 39, 1.5], [29, 34, 1.5]]), 3, { omb: 0 });
      for (const x of [5, 40]) d.forme(rect(x - 1, 42, 5, 5), 3, { omb: 0 });
      for (const p of [[[1, 24], [4, 26]], [[46, 23], [43, 26]], [[2, 7], [5, 9]], [[46, 6], [43, 8]]]) d.trait(p);
    },
    // Le coeur a pris la salle de sport au sérieux.
    sang(d) {
      for (const f of [m => m, miroir]) {
        d.forme(f(tube([[14, 30, 3.5], [5, 29, 4], [4, 18, 3]])), 2, { omb: 2, lum: 1 }); d.forme(f(ell(7, 27, 5, 4)), 2, { omb: 2, lum: 1 });
        d.forme(f(ell(5, 13, 4.5, 4.5)), 3, { omb: 1 });
      }
      for (const [a, b] of [[2, 6], [40, 44]]) for (const y of [12, 14]) d.trait([[a, y], [b, y]]);
      d.forme(tube([[19, 15, 3], [17, 6, 3], [12, 2, 2.5]]), 1, { omb: 1, lum: 1 }); d.forme(tube([[26, 14, 3.5], [27, 5, 3.5], [35, 3, 3]]), 3, { omb: 2 }); d.plat(ell(36, 3, 1.3, 2), 0); d.plat(ell(12, 2, 1.4), 0);
      d.forme(courbe([[23, 14], [33, 11], [40, 19], [38, 31], [29, 42], [22, 47], [14, 39], [8, 28], [9, 17], [15, 12]]), 1, { omb: 4, lum: 2 });
      for (const v of [[[34, 14], [36, 21], [33, 27]], [[12, 32], [16, 37], [17, 41]], [[30, 40], [29, 36], [33, 32]], [[13, 15], [14, 19]]]) d.pli(v, 2);
      d.oeil(17, 23, 5, 5, 18, 24, .5); d.oeil(30, 23, 5, 5, 28, 24, .5);
      for (const k of [0, 1, 2]) { d.trait([[10, 15 + k], [22, 20 + k]]); d.trait([[37, 15 + k], [25, 20 + k]]); }
      d.forme(courbe([[15, 31], [24, 30], [33, 31], [30, 38], [18, 38]]), 3, { omb: 0 }); d.trait([[16, 34], [32, 34]]); for (const x of [19, 23, 27, 30]) d.trait([[x, 31], [x, 37]]);
    },
    // Il n'a pas porté chance au lapin.
    grigri(d) {
      d.forme(moins(ell(37, 7, 9, 7), ell(37, 7, 6, 4)), 3, { omb: 0 });
      // Longue, étroite, touffue : une patte arrière.
      d.forme(poly([[26, 12], [36, 21], [33, 25], [35, 28], [30, 29], [30, 33], [26, 33], [25, 37], [20, 38], [17, 43], [6, 44], [4, 34], [9, 31], [9, 27], [14, 27], [13, 22], [19, 22], [19, 17], [24, 17]]), 3, { omb: 3 });
      for (const [x, y] of [[5, 34], [15, 43]]) d.forme(ell(x, y, 3.6, 3.6, -45), 3, { omb: 1 });
      d.forme(ell(8, 41, 5, 4, -45), 3, { omb: 1 });
      d.plat(poly([[9, 32], [13, 30], [19, 36], [16, 39], [12, 38], [9, 35]]), 3);
      for (const [x, y] of [[1, 37], [3, 45], [12, 47]]) d.trait([[x, y], [x + 1, y - 1]]);
      for (const [x, y] of [[25, 21], [20, 26], [26, 27], [15, 31], [21, 32]]) { d.trait([[x, y], [x - 2, y + 3]], 2); d.pt(x + 1, y + 1, 2); }
      d.forme(poly([[26, 8], [40, 20], [36, 25], [22, 13]]), 1, { omb: 1, lum: 1 }); d.trait([[26, 12], [36, 21]], 3);
      for (const [x, y] of [[8, 14], [39, 37]]) d.tampon(x - 3, y - 3, ["   0   ", "  030  ", " 03330 ", "0333330", " 03330 ", "  030  ", "   0   "]);
    },
    // Un canard, trois cents mètres, pas de vent.
    lunette(d) {
      d.forme(rect(19, 0, 10, 6), 1, { omb: 0, lum: 1 }); d.forme(rect(42, 19, 6, 10), 1, { omb: 0, lum: 1 }); for (const k of [22, 25]) { d.trait([[k, 1], [k, 4]]); d.trait([[43, k], [46, k]]); }
      d.forme(ell(23, 25, 22, 22), 0, { omb: 0 }); d.plat(moins(ell(23, 25, 21, 21), ell(23, 25, 19.5, 19.5)), 1); d.plat(ell(23, 25, 18, 18), 3);
      const vue = ell(23, 25, 17.5, 17.5);
      d.forme(courbe([[13, 32], [18, 28], [28, 30], [35, 28], [39, 23], [39, 32], [34, 39], [16, 39], [11, 36]]), 2, { omb: 3, lum: 1 });
      d.pli([[23, 33], [27, 36], [33, 35], [35, 32]]);
      d.forme(ell(22, 20, 9, 9), 2, { omb: 3, lum: 2 }); d.pli([[21, 11], [22, 8], [25, 8]]); d.pli([[23, 11], [25, 10], [27, 10]]);
      d.forme(courbe([[15, 22], [10, 23], [6, 21], [7, 26], [12, 27], [17, 27], [20, 24]]), 1, { omb: 0 }); d.trait([[8, 24], [16, 25]], 0);
      d.oeil(17, 17, 4, 4.5, 16, 18, .5); d.oeil(26, 17, 4, 4.5, 25, 18, .5);
      d.plat(inter(vue, rect(0, 37, 48, 12)), 1); d.pli([[9, 37], [14, 36], [20, 38], [26, 36], [32, 38], [38, 36]], 3); d.pli([[15, 40], [21, 39], [27, 41], [32, 40]], 2);
      for (const m of [rect(22, 7, 1, 5), rect(22, 30, 1, 13), rect(5, 29, 8, 1), rect(31, 24, 10, 1)]) d.plat(m, 0);
      d.plat(rect(5, 29, 8, 1), 3);
      for (const x of [34, 38]) d.trait([[x, 22], [x, 26]]); for (const y of [34, 40]) d.trait([[20, y], [24, y]]);
    },
  };
};
