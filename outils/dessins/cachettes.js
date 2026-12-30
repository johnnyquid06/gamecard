// Lot cachettes : cinq unités et une magie autour des cartes posées face cachée.
module.exports = ({ masque, dans, ell, poly, courbe, rect, tube, union, inter, moins, miroir }) => ({
  // Une bouche avec un peu de tête autour. Le micro n'a aucune chance.
  podcasteur(d) {
    d.forme(courbe([[-2, 50], [-1, 41], [6, 37], [18, 38], [25, 43], [27, 50]]), 1, { omb: 3, lum: 1 });
    // Fond de gorge, puis les deux mâchoires.
    d.forme(courbe([[6, 14], [22, 8], [36, 10], [32, 30], [28, 42], [10, 38]]), 0, { omb: 0 });
    d.forme(courbe([[11, 27], [18, 30], [27, 33], [33, 36], [27, 39], [14, 36]]), 1, { omb: 0, lum: 2 });
    d.forme(courbe([[2, 22], [10, 24], [13, 32], [22, 38], [32, 37], [35, 41], [28, 46], [14, 45], [4, 38], [0, 30]]), 2, { omb: 3 });
    d.forme(courbe([[1, 27], [0, 13], [7, 4], [19, 0], [31, 1], [39, 5], [41, 10], [37, 13], [25, 12], [16, 16], [12, 25], [8, 31]]), 2, { omb: 3, lum: 2 });
    for (const [x, y] of [[18, 14], [22, 12], [26, 11], [30, 11], [34, 12]]) d.forme(rect(x, y, 5, 6), 3, { omb: 0 });
    for (const [x, y] of [[17, 32], [21, 34], [25, 34], [29, 33]]) d.forme(rect(x, y, 5, 5), 3, { omb: 0 });
    d.forme(ell(40, 6, 3.5, 3), 2, { omb: 1 });
    d.oeil(29, 3, 3.5, 3, 30, 3, .5);
    // Casque : arceau et coquille.
    d.forme(tube([[8, 17, 1.6], [9, 8, 1.6], [16, 1, 1.6], [19, -3, 1.6]]), 1, { omb: 0 });
    d.forme(ell(8, 20, 5, 7), 1, { omb: 2, lum: 2 }); d.forme(ell(8, 20, 2, 3.5), 0, { omb: 0 });
    // Micro : grille, bague, manche, pied.
    d.tige([[43, 32], [43, 48]]);
    d.forme(poly([[33, 21], [46, 27], [47, 35], [41, 35], [30, 29]]), 1, { omb: 2, lum: 1 });
    const g = ell(27, 23, 8.5, 8.5); d.forme(g, 3, { omb: 3 });
    for (let k = -30; k < 60; k += 4) { d.plat(inter(ell(27, 23, 7.5), masque((x, y) => x + y === k + 24)), 1); d.plat(inter(ell(27, 23, 7.5), masque((x, y) => x - y === k)), 1); }
    d.forme(poly([[34, 18], [37, 20], [32, 31], [29, 30]]), 2, { omb: 0 });
    d.forme(rect(35, 45, 14, 4), 1, { omb: 0, lum: 1 });
  },
  // Vu par la photocopieuse : tout ce qui touche la vitre est plat et clair.
  plagiaire(d) {
    d.forme(rect(0, 0, 48, 48), 2, { omb: 2, lum: 1 }); d.forme(rect(3, 3, 42, 37), 0, { omb: 0 });
    d.forme(courbe([[13, 17], [18, 10], [30, 10], [36, 17], [39, 26], [35, 36], [24, 39], [13, 36], [9, 26]]), 2, { omb: 2 });
    // Lauriers : deux branches de feuilles, ouvertes au milieu.
    for (const f of [m => m, miroir]) for (const [r, t, sens, angles] of [[13.5, 1, 1, [62, 40, 18]], [17.5, 3, -1, [74, 53, 32, 12]]]) for (const a of angles) {
      const q = a * Math.PI / 180; d.forme(f(ell(23 - r * Math.sin(q), 24 - r * Math.cos(q), 3.8, 2, -a + sens * 28)), t, { omb: 0, lum: t === 1 ? 1 : 0 });
    }
    d.oeil(17, 20, 4, 3.6, 18, 20, .5); d.oeil(31, 19, 4, 3.6, 29, 19, .5);
    // Joues, nez, lèvres étalés.
    d.forme(ell(33, 27, 5.5, 5), 3, { omb: 0 }); d.forme(ell(14, 27, 5, 5), 3, { omb: 0 });
    d.forme(courbe([[24, 19], [28, 23], [31, 27], [24, 30], [17, 27], [20, 23]]), 3, { omb: 0 }); d.plat(rect(20, 26, 2, 2), 0); d.plat(rect(26, 26, 2, 2), 0);
    d.forme(ell(24, 34, 7, 3.5), 3, { omb: 0 }); d.plat(rect(19, 34, 11, 1), 0); d.plat(rect(21, 33, 7, 1), 1);
    for (const f of [x => x, x => 47 - x]) {
      for (const p of [[[7, 36, 2], [3, 27, 2]], [[9, 35, 2], [8, 24, 2]], [[11, 35, 2], [13, 25, 2]], [[12, 38, 2], [18, 33, 2]]]) d.forme(tube(p.map(([x, y, r]) => [f(x), y, r])), 3, { omb: 0 });
      d.forme(ell(f(9), 38, 5.5, 5), 3, { omb: 0 }); d.plat(ell(f(9), 36, 3.5, 3), 3); d.pli([[f(6), 38], [f(9), 39], [f(12), 37]], 1);
    }
    // Tableau de bord : x 2, bouton vert, voyants.
    d.forme(rect(0, 40, 48, 8), 2, { omb: 1, lum: 1 }); d.forme(rect(3, 42, 14, 4), 0, { omb: 0 }); d.plat(rect(5, 43, 10, 2), 3);
    for (const x of [22, 27, 32]) d.plat(rect(x, 43, 3, 2), 0); d.forme(ell(41, 43.5, 3, 2), 3, { omb: 0 });
  },
  // Sept mandats, une seule tête.
  archimage(d) {
    d.forme(tube([[8, 33, 1], [8, 47, 1]]), 3, { omb: 0 });
    d.forme(courbe([[17, 40], [30, 40], [35, 48], [12, 48]]), 1, { omb: 0, lum: 1 });
    d.forme(tube([[18, 42, 2.2], [10, 41, 2]]), 1, { omb: 0 }); d.forme(ell(9, 41, 2), 3, { omb: 0 });
    d.forme(tube([[30, 42, 2.2], [37, 39, 2]]), 1, { omb: 0 }); d.forme(ell(38, 38, 2), 3, { omb: 0 });
    d.forme(ell(24, 37, 7, 5), 2, { omb: 1 });
    d.forme(courbe([[17, 38], [24, 40], [31, 38], [29, 44], [24, 48], [19, 44]]), 3, { omb: 1 });
    d.forme(ell(24, 38, 2, 2), 2, { omb: 0 }); d.plat(rect(20, 36, 2, 2), 0); d.plat(rect(27, 36, 2, 2), 0);
    // Six chapeaux dont on voit le bord et la base, un septième entier.
    [[24, 34, 1], [22, 30, 2], [25, 26, 1], [28, 22, 2], [25, 18, 1], [21, 14, 2]].forEach(([x, y, t]) => {
      d.plat(rect(x - 13, y - 1, 27, 3), 0); d.plat(rect(x - 7, y - 3, 15, 3), 0);
      d.plat(rect(x - 12, y, 25, 1), 3); d.plat(rect(x - 6, y - 2, 13, 2), t); d.plat(rect(x - 5, y - 2, 2, 2), t + 1);
    });
    d.forme(courbe([[17, 10], [20, 3], [24, -1], [33, 1], [36, 6], [30, 4], [31, 10]]), 1, { omb: 1, lum: 1 });
    d.plat(rect(11, 9, 27, 3), 0); d.plat(rect(12, 10, 25, 1), 3); d.tampon(23, 4, [" 3 ", "333", " 3 "]);
  },
  // Le tapis, la trappe, le client satisfait.
  cacheur(d) {
    d.forme(rect(0, 25, 48, 23), 2, { omb: 0 }); for (const y of [30, 45]) d.trait([[1, y], [46, y]], 1);
    d.forme(courbe([[20, 32], [22, 19], [30, 16], [42, 16], [48, 24], [48, 40], [26, 40]]), 1, { omb: 3, lum: 1 });
    d.forme(poly([[29, 16], [40, 16], [35, 31]]), 3, { omb: 0 }); d.forme(poly([[33, 18], [36, 18], [37, 25], [35, 29], [33, 25]]), 0, { omb: 0 });
    d.forme(courbe([[23, 3], [30, -1], [41, 0], [46, 7], [43, 16], [34, 20], [25, 16]]), 3, { omb: 2 });
    // Raie sur le côté.
    d.forme(courbe([[22, 6], [22, 0], [32, -4], [45, -1], [48, 9], [45, 9], [43, 3], [36, 3], [30, 0], [26, 3]]), 1, { omb: 0, lum: 1 });
    d.forme(ell(29, 7, 3), 3, { omb: 0 }); d.plat(rect(28, 7, 2, 2), 0); d.forme(ell(38, 7, 3), 3, { omb: 0 }); d.plat(rect(37, 7, 2, 2), 0);
    d.forme(courbe([[25, 11], [33, 13], [43, 10], [41, 16], [34, 19], [28, 17]]), 0, { omb: 0 }); d.plat(poly([[27, 13], [33, 14], [41, 12], [39, 15], [34, 16], [29, 15]]), 3); for (const x of [30, 34, 38]) d.trait([[x, 12], [x, 16]], 1);
    // Trappe : cadre clair, trou noir, le client.
    d.forme(poly([[2, 26], [34, 26], [34, 42], [0, 42]]), 1, { omb: 0 }); d.forme(poly([[4, 28], [34, 28], [34, 40], [3, 40]]), 0, { omb: 0 });
    d.oeil(9, 33, 4, 4, 9, 32, .5); d.oeil(19, 33, 4, 4, 19, 32, .5);
    // Tapis à losanges, coin relevé par la main.
    d.forme(courbe([[24, 28], [30, 26], [48, 31], [50, 48], [31, 49], [30, 38]]), 3, { omb: 0 });
    d.forme(courbe([[24, 27], [30, 30], [34, 38], [34, 49], [28, 49], [28, 38]]), 1, { omb: 0, lum: 1 });
    for (const y of [36, 44]) { d.forme(poly([[37, y], [41, y - 3], [45, y], [41, y + 3]]), 1, { omb: 0 }); d.pt(41, y, 3); }
    d.trait([[36, 31], [46, 33]], 1);
    d.tampon(8, 38, ["   00 00    ", " 0033033000 ", "033033033033", "033033033033", "033033033033", "033033033033", "022022022022", " 00 00 00 00"].map(l => l + (/^0/.test(l) ? "0" : "")));
    d.forme(tube([[25, 20, 3.6], [19, 23, 3], [22, 27, 2.6]]), 1, { omb: 1, lum: 1 }); d.forme(ell(25, 28, 3.2), 3, { omb: 1 }); d.trait([[24, 27], [27, 27]]); d.trait([[24, 29], [27, 29]]);
  },
  // Pendu au cintre, il attend la sortie du dressing.
  voyeur(d) {
    d.forme(rect(0, 0, 48, 48), 1, { omb: 0 }); d.forme(rect(3, 2, 42, 43), 0, { omb: 0 });
    // Manteaux voisins.
    d.forme(courbe([[2, 10], [7, 8], [12, 12], [14, 28], [13, 43], [2, 43]]), 2, { omb: 3 }); d.trait([[7, 9], [7, 42]]); d.trait([[6, 4], [6, 8]], 3);
    d.forme(courbe([[40, 12], [44, 8], [48, 10], [48, 43], [39, 43], [38, 28]]), 2, { omb: 0 }); d.trait([[43, 4], [43, 8]], 3); for (const y of [16, 23, 30]) d.plat(rect(43, y, 2, 2), 0);
    d.plat(rect(3, 3, 42, 2), 2); d.plat(rect(3, 5, 42, 1), 1);
    // Lui : le cintre est resté dans la veste.
    d.forme(tube([[26, 35, 2.6], [25, 41, 2.2]]), 2, { omb: 1 }); d.forme(tube([[32, 35, 2.6], [34, 41, 2.2]]), 2, { omb: 1 });
    d.forme(courbe([[24, 41], [28, 43], [20, 44]]), 3, { omb: 0 }); d.forme(poly([[32, 41], [36, 41], [39, 44], [32, 44]]), 3, { omb: 0 });
    d.forme(courbe([[15, 17], [27, 12], [39, 17], [38, 26], [35, 38], [21, 38]]), 1, { omb: 2, lum: 1 });
    d.tige([[15, 17], [27, 9], [39, 17]]); d.tige([[27, 9], [27, 7], [30, 5], [30, 2], [27, 1], [25, 3]]);
    d.forme(courbe([[20, 17], [27, 14], [36, 17], [36, 25], [29, 29], [21, 26]]), 3, { omb: 2 });
    d.forme(courbe([[20, 19], [21, 15], [28, 13], [35, 15], [36, 20], [31, 17], [25, 17]]), 1, { omb: 0, lum: 1 });
    d.oeil(32, 21, 3, 3, 31, 21, .5); d.trait([[23, 21], [27, 22]]); d.trait([[23, 23], [27, 22]]); d.trait([[29, 26], [33, 25]]);
    // Téléobjectif, en raccourci vers nous.
    const [X, Y] = [14, 34]; d.forme(ell(X, Y, 12.5), 3, { omb: 3 }); d.forme(ell(X, Y, 10), 0, { omb: 0 }); d.plat(ell(X, Y, 8), 1); d.plat(ell(X + 1, Y + 1, 5), 0);
    d.plat(ell(X - 4, Y - 4, 2.5, 2), 3); d.plat(rect(X + 4, Y + 4, 2, 2), 2);
    d.forme(tube([[38, 22, 2.8], [38, 31, 2.6], [30, 33, 2.4]]), 1, { omb: 0, lum: 1 }); d.forme(ell(28, 33, 3.2), 3, { omb: 1 }); d.trait([[26, 33], [28, 33]]);
  },
  // Personne. Juste un yucca, et quatre pointures.
  rideau(d) {
    d.forme(rect(0, 0, 48, 48), 3, { omb: 0 }); d.forme(rect(0, 29, 48, 19), 2, { omb: 0 });
    // Lance.
    d.tige([[41, 33], [41, 10]], 2); d.forme(poly([[41, 0], [45, 7], [41, 13], [37, 7]]), 2, { omb: 1 });
    // Chaussures : le talon est derrière le pot, le reste a oublié de se cacher.
    const pied = (f, y, t) => {
      d.forme(poly([[24, y - 8], [15, y - 8], [14, y - 4], [8, y - 3], [4, y - 1], [3, y + 2], [24, y + 2]].map(([a, b]) => [f(a), b])), t, { omb: 0 });
      d.trait([[f(4), y + 1], [f(23), y + 1]], t === 3 ? 1 : 3); if (t === 3) for (const a of [11, 13]) d.trait([[f(a), y - 3], [f(a + 1), y - 1]], 0);
      else d.trait([[f(7), y - 1], [f(11), y - 2]], 3);
    };
    pied(x => x + 1, 36, 1); pied(x => 46 - x, 36, 3); pied(x => x - 2, 45, 3); pied(x => 49 - x, 45, 1);
    d.forme(poly([[17, 31], [30, 31], [28, 47], [19, 47]]), 2, { omb: 3, lum: 1 }); d.forme(rect(16, 28, 16, 4), 2, { omb: 0, lum: 1 });
    d.forme(tube([[24, 28, 1.2], [23, 22, 1.2], [24, 14, 1.2]]), 2, { omb: 0 });
    for (const [x, y, k] of [[8, 21, 2], [38, 22, 2], [4, 12, 2], [37, 12, 2], [10, 2, 2], [33, 2, 2], [21, 0, 2]]) {
      const l = Math.hypot(x - 24, y - 15), u = -(y - 15) / l * k, v = (x - 24) / l * k, a = (x + 24) / 2, b = (y + 15) / 2 - (y > 12 ? 3 : 0);
      d.forme(poly([[23, 15], [a + u, b + v], [x, y], [a - u, b - v], [25, 15]]), 1, { omb: 0 });
    }
  },
});
