// Lot nouvelles : les cartes ajoutées une par une avec le skill carte.
module.exports = ({ masque, dans, ell, poly, courbe, rect, tube, union, inter, moins, miroir }) => ({
  // La capuche mange le cadre : deux yeux grillés, un sourire de trop, des saucisses sur le clavier.
  vibecoder(d) {
    d.forme(courbe([[24, -2], [37, 0], [44, 11], [46, 26], [48, 42], [-1, 42], [1, 26], [3, 11], [11, 0]]), 1, { omb: 3, lum: 2 });
    d.pli([[7, 9], [4, 18], [4, 29]], 0); d.pli([[42, 10], [43, 19], [42, 28]], 0);
    d.forme(courbe([[24, 4], [34, 6], [39, 14], [36, 25], [24, 30], [12, 25], [9, 14], [14, 6]]), 0, { omb: 0 });
    d.oeil(17, 11, 6, 6, 18, 11, 1); d.oeil(31, 11, 5, 5, 30, 12, 1);
    d.pli([[12, 18], [17, 19], [21, 17]], 1); d.pli([[27, 17], [31, 18], [35, 16]], 1);
    d.plat(courbe([[11, 17], [17, 21], [24, 22], [31, 21], [37, 16], [34, 24], [24, 28], [14, 24]]), 3);
    for (const x of [15, 19, 23, 27, 31, 34]) d.trait([[x, 17], [x, 28]]);
    d.pli([[13, 21], [24, 25], [35, 20]]);
    // Clavier : grosses touches claires, barre d'espace au milieu.
    d.forme(poly([[5, 29], [42, 29], [48, 48], [-1, 48]]), 0, { omb: 0 });
    for (const [y, a] of [[31, 6], [35, 4], [39, 2]]) for (let x = a; x < 46 - a; x += 5) { d.plat(rect(x, y, 4, 3), 3); d.trait([[x, y + 2], [x + 3, y + 2]], 1); }
    for (const [x, l] of [[1, 5], [7, 5], [13, 21], [35, 5], [41, 5]]) { d.plat(rect(x, 43, l, 4), 3); d.trait([[x, 46], [x + l - 1, 46]], 1); }
    // Gros doigts boudinés, ongles compris ; la main droite tape plus haut.
    for (const [f, h] of [[(x) => x, 0], [(x) => 47 - x, -2]]) {
      d.forme(ell(f(6), 31 + h, 10, 4.5), 2, { omb: 0, lum: 1 });
      for (const [x, y] of [[17, 38], [11, 42], [4, 41]]) {
        d.forme(tube([[f(x - 1), 32 + h, 2.8], [f(x), (y + 32) / 2 + h, 3.1], [f(x), y + h, 2.9]]), 2, { omb: 1, lum: 1 });
        d.plat(rect(f(x) - 1, y + h, 3, 2), 3); d.trait([[f(x) - 1, 35 + h], [f(x) + 1, 35 + h]], 1);
      }
    }
  },
});
