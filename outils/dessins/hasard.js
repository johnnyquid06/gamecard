// Lot hasard : les cartes de la roue.
module.exports = ({ masque, dans, ell, poly, courbe, rect, tube, union, inter, moins, miroir }) => ({
  // Les jeux sont faits, la pension aussi.
  croupier(d) {
    d.forme(rect(-1, 13, 50, 37), 1, { omb: 0 }); d.trait([[0, 14], [47, 14]], 3); d.trait([[0, 15], [47, 15]], 2);
    d.trait([[13, 26], [13, 47]], 2); d.trait([[0, 35], [13, 35]], 2); d.trait([[0, 44], [13, 44]], 2); 
    d.ecrire(3, 28, "64", 3); d.ecrire(3, 37, "67", 3);
    d.forme(courbe([[-2, 25], [0, 13], [8, 10], [22, 10], [29, 14], [27, 22], [15, 25]]), 3, { omb: 2 });
    d.forme(poly([[4, 11], [8, 11], [13, 24], [2, 25]]), 0, { omb: 0 }); d.forme(poly([[21, 11], [24, 12], [25, 23], [16, 24]]), 0, { omb: 0 });
    d.forme(courbe([[6, 2], [14, -3], [22, 2], [23, 10], [18, 17], [11, 17], [5, 10]]), 2, { omb: 2, lum: 2 });
    d.plat(rect(5, 4, 2, 6), 0); d.plat(rect(22, 4, 2, 6), 0); d.oeil(11, 8, 2, 2, 11, 9, .5); d.oeil(18, 8, 2, 2, 18, 9, .5); d.trait([[8, 5], [13, 6]]); d.trait([[16, 6], [21, 5]]);
    d.forme(ell(14, 11, 1.5, 2), 2, { omb: 0 }); d.trait([[11, 14], [18, 14]]);
    d.tampon(8, 16, ["000       000", "02200   00220", "0222200022220", "0222203022220", "0222200022220", "02200   00220", "000       000"]);
    // Râteau derrière la prise.
    d.tige([[43, 20], [43, 41]]);
    d.forme(tube([[22, 33, 3], [17, 37, 2.6]]), 2, { omb: 1 }); d.forme(tube([[34, 33, 3], [38, 37, 2.6]]), 2, { omb: 1 });
    for (const y of [39, 36, 33]) { d.forme(rect(20, y - 1, 16, 5), 3, { omb: 0 }); for (const x of [22, 27, 32]) d.plat(rect(x, y, 2, 3), 1); }
    d.forme(ell(19, 37, 3), 3, { omb: 0 }); d.forme(ell(37, 37, 3), 3, { omb: 0 }); d.trait([[19, 36], [22, 36]]); d.trait([[34, 36], [37, 36]]);
    d.forme(tube([[26, 15, 4], [36, 9, 3.8], [43, 15, 3]]), 3, { omb: 2 }); d.pli([[33, 7], [36, 10]], 1); d.forme(rect(39, 15, 8, 3), 0, { omb: 0 }); d.forme(ell(43, 20, 3.4), 2, { omb: 1 }); d.trait([[42, 20], [46, 20]]);
    d.tampon(20, 15, ["     000000     ", "    03333320    ", "    03333220    ", "  000000000000  ", " 03333333333320 ", "0333333333333320", "0332222222222320", "0320000220000220", "0000330000330000", "0320030220030220", "0020000220000200", " 02222002222210 ", " 02220000222210 ", "  022033022210  ", "   0220022210   ", "    00000000    "]);
    d.forme(rect(15, 41, 33, 6), 2, { omb: 0, lum: 1 }); for (let x = 19; x < 47; x += 4) d.trait([[x, 43], [x, 46]]);
  },
  // Il s'est refait. Un tonneau.
  parieur(d) {
    for (const [a, b, c] of [[18, 17, 13], [28, 29, 34]]) { d.forme(tube([[a, 35, 1.9], [b, 40, 2.2], [a, 45, 1.5]]), 3, { omb: 0 }); d.forme(ell(c, 46, 5, 1.8), 3, { omb: 0 }); }
    d.forme(tube([[31, 18, 2.4], [40, 18, 2.2], [40, 9, 2]]), 3, { omb: 1 });
    d.forme(poly([[34, 1], [38, 2], [41, -1], [47, 1], [46, 8], [38, 9], [33, 6]]), 3, { omb: 0 }); d.trait([[37, 4], [43, 2]], 1); d.trait([[37, 6], [43, 5]], 1); d.forme(ell(40, 10, 3), 3, { omb: 1 }); d.trait([[39, 10], [42, 10]]);
    d.forme(tube([[14, 19, 3], [31, 19, 3]]), 3, { omb: 1 });
    d.forme(courbe([[15, 4], [22, 1], [29, 4], [30, 11], [27, 15], [22, 17], [16, 15], [14, 10]]), 3, { omb: 2 });
    d.forme(courbe([[13, 8], [11, 4], [16, -1], [20, 1], [26, -2], [32, 3], [31, 9], [28, 4], [18, 4]]), 1, { omb: 0 });
    d.oeil(18, 7, 3.2, 3.2, 19, 7, .5); d.oeil(26, 7, 3.2, 3.2, 26, 7, .5); d.forme(ell(22, 10, 2, 1.8), 2, { omb: 0 });
    d.tampon(16, 12, ["0000000000000", "0330330330330", " 00000000000 "]);
    // Le tonneau : douves claires, cercles sombres, bord vu d'en haut.
    d.forme(poly([[12, 20], [34, 20], [38, 26], [39, 30], [37, 35], [34, 40], [12, 40], [9, 35], [7, 30], [8, 26]]), 2, { omb: 3, lum: 2 });
    for (const [x, k] of [[16, -2], [21, -1], [26, 1], [31, 2]]) d.pli([[x, 21], [x + k, 30], [x, 39]]);
    for (const [y, a, b] of [[23, 10, 36], [34, 9, 37]]) { d.plat(rect(a, y, b - a + 1, 4), 0); d.plat(rect(a + 1, y + 1, b - a - 1, 2), 3); d.trait([[a + 14, y + 2], [b - 1, y + 2]], 1); }
    d.forme(rect(11, 18, 25, 4), 3, { omb: 1 });
    for (const f of [x => x, x => 46 - x]) { d.plat(tube([[f(16), 16, 1.9], [f(14), 20, 1.9]]), 0); d.plat(tube([[f(16), 16, .8], [f(14), 20, .8]]), 1); }
    d.forme(tube([[13, 19, 2.4], [4, 24, 2.2], [8, 31, 2]]), 3, { omb: 1 }); d.forme(ell(10, 31, 3), 3, { omb: 1 }); d.trait([[10, 30], [13, 30]]); d.trait([[10, 32], [13, 32]]);
  },
  // Deux intérimaires dans le même trèfle.
  mascotte(d) {
    for (const f of [m => m, miroir]) { d.forme(f(tube([[18, 38, 3], [18, 44, 3]])), 1, { omb: 0 }); d.forme(f(ell(15, 45, 6, 2.6)), 3, { omb: 0 }); }
    // Quatre coeurs séparés, la pointe au centre, la marque claire du trèfle sur chacun.
    const haut = moins(union(ell(7.5, 13, 7.5, 7), ell(14.5, 7, 7, 7), poly([[5, 17], [19, 5], [23, 22]])), poly([[2, 1], [5, 1], [9, 8], [2, 6]]));
    const bas = moins(union(ell(7.5, 29, 7.5, 6.5), ell(14.5, 35, 7, 6.5), poly([[5, 25], [19, 37], [23, 20]])), poly([[2, 41], [5, 41], [9, 34], [2, 36]]));
    for (const f of [m => m, miroir]) { d.forme(f(bas), 2, { omb: 2, lum: 1 }); d.forme(f(haut), 2, { omb: 2, lum: 1 }); }
    for (const m of [x => x, x => 47 - x]) for (const k of [0, 1]) { d.trait([[m(3), 14 + k], [m(10), 11 + k], [m(14), 3 + k]], 3); d.trait([[m(3), 28 - k], [m(10), 31 - k], [m(14), 39 - k]], 3); }
    d.forme(ell(23.5, 21, 13.5, 15), 3, { omb: 2 });
    d.oeil(18, 12, 4, 4.4, 19, 13, 1.6); d.oeil(29, 12, 4, 4.4, 28, 13, 1.6);
    d.forme(courbe([[11, 17], [17, 19], [23.5, 20], [30, 19], [36, 17], [34, 26], [29, 32], [18, 32], [13, 26]]), 0, { omb: 0 });
    for (const [x, y] of [[16, 23], [21, 24], [26, 28], [31, 27]]) { d.plat(ell(x, y, 2, 2), 3); d.plat(rect(x, y, 1, 2), 0); }
    for (const [x, y] of [[12, 17], [16, 18], [20, 19], [24, 19], [28, 19], [32, 18], [36, 17]]) { d.trait([[x, y - 1], [x, y]], 1); d.pt(x, y + 1, 2); }
  },
  // Vingt ans de maison, un tour gratuit.
  roulette(d) {
    d.forme(poly([[18, 30], [29, 30], [41, 48], [6, 48]]), 1, { omb: 0, lum: 1 });
    d.forme(ell(23.5, 22, 22), 1, { omb: 0 });
    const R = ell(23.5, 22, 19), P = (r, a) => [23.5 + r * Math.cos(a * Math.PI / 4), 22 + r * Math.sin(a * Math.PI / 4)];
    d.forme(ell(23.5, 22, 19.5), 2, { omb: 0 });
    for (let a = 0; a < 8; a++) d.trait([[23.5, 22], P(18.5, a + .5)]);
    for (let a = 0; a < 16; a++) { const [x, y] = P(20.7, a / 2); d.plat(rect(Math.round(x - .5), Math.round(y - .5), 2, 2), 3); }
    const crane = (x, y) => d.tampon(x, y, [" 33333 ", "3333333", "3003003", "3333333", " 33333 ", " 30303 "]);
    for (const [x, y] of [[5, 19], [36, 19], [9, 8], [32, 8], [9, 31], [32, 31]]) crane(x, y);
    // Le cadre, ficelé comme un rôti : semelles en haut, crâne et cravate en bas.
    d.plat(tube([[23.5, 5, 6], [23.5, 25, 9]]), 0);
    for (const f of [m => m, miroir]) { d.forme(f(tube([[21, 15, 2.6], [20, 7, 2.4]])), 1, { omb: 0 }); d.forme(f(courbe([[21, 3], [22, 7], [18, 8], [14, 5], [15, 2]])), 3, { omb: 0 }); }
    d.forme(courbe([[18, 13], [29, 13], [32, 23], [30, 29], [17, 29], [15, 23]]), 1, { omb: 0, lum: 1 }); d.plat(poly([[20, 28], [27, 28], [23.5, 20]]), 3);
    for (const y of [15, 19, 24]) { d.plat(inter(rect(13, y - 1, 21, 3), tube([[23.5, 13, 7], [23.5, 25, 9]])), 0); d.trait([[17, y], [30, y]], 3); }
    d.tampon(16, 28, [
      "   0000000000   ", "  033333333320  ", " 03300000033320 ", " 03033333303320 ", " 03000000003320 ", "0033333333333200", "0333332233333320", "0333332233333320", "0330003300033320", "0303330033303320", "0303030030303320", "0330003300033320", " 03333333333320 ", " 00000000000000 ", "  000000000000  ", "   0 00 00 0    "]);
    d.forme(poly([[28, 27], [33, 27], [37, 39], [35, 45], [31, 40]]), 1, { omb: 0 }); for (const [x, y] of [[31, 31], [32, 35], [33, 39]]) d.trait([[x, y], [x + 2, y - 1]], 3);
    d.forme(poly([[20, -1], [27, -1], [23.5, 4]]), 3, { omb: 0 });
  },
  // Trois dentiers alignés : Mamie rapporte.
  jackpot(d) {
    // Les cartes sortent par où Mamie est entrée.
    for (const [x, y, a, t] of [[13, 10, -4, 0], [22, 7, 0, 1], [31, 10, 4, 0], [40, 6, 7, 1]]) { const c = poly([[x - 4 + a / 2, y - 6 - a / 3], [x + 4 + a / 2, y - 6 + a / 3], [x + 4 - a / 2, y + 6 + a / 3], [x - 4 - a / 2, y + 6 - a / 3]]); d.forme(c, 3, { omb: 0 }); d.tampon(x - 1, y - 3, t ? [" 1 ", "111", " 1 "] : ["0 0", "000", " 0 "]); }
    d.forme(tube([[1, 9, 2.6], [11, 2, 2.6]]), 2, { omb: 1, lum: 1 }); d.forme(ell(3, 3, 2.4), 3, { omb: 0 });
    d.forme(tube([[37, 33, 2], [43, 32, 2], [44, 23, 1.5]]), 1, { omb: 0, lum: 1 }); d.forme(ell(43.5, 20, 3.4), 3, { omb: 2 });
    d.forme(courbe([[12, 41], [30, 41], [33, 47], [9, 47]]), 1, { omb: 0, lum: 1 });
    d.forme(courbe([[10, 18], [21, 17], [32, 18], [39, 24], [38, 34], [31, 43], [21, 45], [11, 43], [4, 34], [3, 24]]), 2, { omb: 3, lum: 2 });
    d.forme(rect(8, 15, 27, 4), 1, { omb: 0, lum: 1 });
    d.forme(rect(3, 21, 37, 14), 3, { omb: 0 });
    for (const x of [5, 16, 27]) { d.plat(rect(x, 23, 11, 10), 0); d.plat(rect(x + 10, 22, 1, 12), 3); d.tampon(x, 23, ["  222222  ", " 22222222 ", " 23303322 ".replace("3303322", "3303302"), " 3303303  ", "          ", "          ", " 3303303  ", " 23303302 ", " 22222222 ", "  222222  "]); }
    d.plat(rect(14, 36, 15, 7), 0); d.ecrire(16, 37, "RIP", 3);
  },
  // La cote baisse, le client aussi.
  bookmaker(d) {
    d.tige([[6, 3], [6, 43]]); d.tige([[1, 3], [11, 3]]);
    d.forme(tube([[1, 45, 1.2], [6, 42, 1.4], [12, 45, 1.2]]), 1, { omb: 0 }); for (const x of [2, 11]) d.forme(ell(x, 46, 1.8), 1, { omb: 0 });
    d.forme(rect(12, 5, 36, 36), 2, { omb: 1, lum: 1 }); d.forme(rect(15, 8, 30, 29), 0, { omb: 0 });
    for (const [x, y] of [[13, 6], [46, 6], [13, 39], [46, 39]]) d.pt(x, y, 0);
    d.ecrire(17, 10, "VIF", 2); d.ecrire(36, 10, "99", 2); d.ecrire(17, 17, "MORT", 3); d.ecrire(40, 17, "1", 3); d.trait([[17, 23], [42, 23]], 1);
    d.trait([[16, 31], [19, 31], [21, 26], [23, 35], [26, 26], [28, 33], [30, 31], [44, 31]], 3); d.trait([[30, 32], [44, 32]], 3);
    // Craie et éponge sur le rebord.
    d.forme(rect(11, 40, 37, 4), 1, { omb: 0, lum: 1 }); d.forme(rect(18, 38, 9, 3), 3, { omb: 0 }); d.forme(rect(34, 36, 10, 5), 1, { omb: 0 }); d.trait([[35, 37], [42, 37]], 3);
    d.forme(courbe([[1, 6], [11, 6], [12, 17], [8, 21], [4, 21], [0, 17]]), 3, { omb: 0 }); d.plat(rect(2, 12, 9, 6), 1); d.plat(rect(5, 8, 3, 1), 1);
  },
});
