// Lot pouvoirs : pouvoirs à activer et cartes de la roue.
module.exports = ({ masque, dans, ell, poly, courbe, rect, tube, union, inter, moins, miroir }) => ({
  // Une brique en moins, et tout l'immeuble qui se penche pour regarder.
  saboteur(d) {
    d.forme(poly([[17, -2], [50, -2], [50, 50], [35, 50]]), 2, { omb: 0, lum: 1 });
    // Assises penchées, joints francs.
    const bord = y => 17.7 + y * .345;
    for (let r = 0; r < 8; r++) {
      const y = r * 7 - 1;
      d.trait([[bord(y), y], [48, y]], 0);
      for (let k = r % 2 ? 6 : 12; k < 34; k += 12) d.trait([[bord(y) + k, y], [bord(y + 7) + k, y + 7]], 0);
    }
    for (const [x, y] of [[25, 8], [42, 14], [30, 22], [44, 43]]) d.plat(rect(x, y, 4, 3), 1);
    const f = [[39, 36], [36, 31], [41, 25], [36, 19], [42, 12], [36, 6], [40, -1]];
    d.plat(tube(f.map(([x, y], i) => [x, y, i < 3 ? 1.5 : 1])), 0);
    d.plat(poly([[31, 35], [44, 35], [45, 41], [33, 41]]), 0);
    // Jambes ridicules, ventre considérable.
    for (const x of [6, 14]) { d.forme(rect(x, 36, 5, 9), 2, { omb: 1 }); d.forme(courbe([[x - 1, 43], [x + 4, 42], [x + 8, 45], [x + 8, 47], [x - 1, 47]]), 3, { omb: 1 }); }
    d.forme(courbe([[4, 22], [13, 19], [20, 24], [24, 31], [19, 38], [8, 39], [1, 34], [1, 27]]), 3, { omb: 3 });
    d.forme(courbe([[2, 29], [9, 28], [23, 32], [19, 38], [8, 39], [1, 35]]), 1, { omb: 2, lum: 1 }); d.trait([[8, 21], [10, 29]], 1); d.trait([[9, 21], [11, 29]], 0);
    d.forme(courbe([[5, 9], [14, 7], [18, 11], [23, 15], [18, 17], [18, 21], [11, 23], [4, 20]]), 2, { omb: 2, lum: 1 });
    d.forme(courbe([[2, 11], [4, 3], [11, 0], [18, 4], [19, 9], [24, 11], [12, 11]]), 3, { omb: 2 }); d.trait([[3, 10], [22, 10]]);
    d.oeil(15, 13, 2.4, 2, 16, 13, .5); d.forme(ell(7, 16, 2, 2.5), 2, { omb: 1 });
    d.forme(courbe([[11, 21], [13, 17], [20, 16], [22, 20], [17, 21]]), 0, { omb: 0 }); d.pli([[13, 19], [17, 18], [20, 18]], 1); d.forme(ell(20.5, 14, 2.6, 2.4), 2, { omb: 1, lum: 1 });
    d.forme(poly([[25, 34], [36, 34], [36, 40], [25, 40]]), 3, { omb: 1 });
    d.forme(tube([[10, 26, 3.4], [15, 33, 3], [23, 37, 2.6]]), 2, { omb: 1, lum: 1 }); d.forme(ell(26, 37, 3), 2, { omb: 1 }); d.trait([[26, 36], [29, 36]]); d.trait([[26, 38], [29, 38]]);
  },
  // Il n'a rien vu, mais c'est lui, là, avec le doigt.
  indic(d) {
    d.forme(rect(-1, 26, 50, 23), 1, { omb: 0 }); d.trait([[0, 27], [48, 27]], 2);
    d.forme(ell(17, 39, 18, 8), 3, { omb: 0 }); d.forme(ell(17, 39, 15.5, 6), 0, { omb: 0 });
    const trou = union(rect(0, 0, 48, 39), ell(17, 39, 15, 5.6));
    d.forme(inter(courbe([[3, 50], [4, 36], [10, 32], [23, 32], [29, 36], [31, 50]]), trou), 2, { omb: 2, lum: 1 });
    d.forme(courbe([[6, 14], [16, 11], [26, 14], [26, 24], [22, 32], [16, 36], [9, 32], [5, 24]]), 3, { omb: 3 });
    d.oeil(10, 20, 4, 4, 8, 20, .5); d.oeil(21, 20, 4, 4, 19, 20, .5); d.plat(rect(6, 15, 8, 3), 2); d.plat(rect(17, 15, 8, 3), 2); d.trait([[6, 18], [14, 18]]); d.trait([[17, 18], [25, 18]]);
    d.forme(courbe([[15, 20], [19, 25], [17, 28], [12, 27]]), 2, { omb: 1 });
    d.tampon(10, 30, [" 000000000", "03 33 330 ", " 0000000  "]);
    // La plaque, encore vissée au crâne.
    d.forme(union(ell(16, 10, 17, 6), rect(-1, 7, 34, 3)), 1, { omb: 0 }); d.forme(ell(16, 7, 17, 6), 2, { omb: 0, lum: 1 });
    for (const [x, y, l] of [[9, 3, 15], [4, 6, 9], [19, 6, 9], [9, 9, 15]]) d.plat(rect(x, y, l, 2), 0);
    // Le doigt sort du cadre, lui aussi.
    d.forme(tube([[23, 42, 4], [27, 43, 4.4], [30, 39, 4]]), 2, { omb: 1, lum: 1 });
    d.forme(tube([[29, 34, 4.4], [37, 26, 4.2], [42, 17, 4]]), 3, { omb: 2 });
    d.forme(courbe([[40, 12], [45, 11], [47, 16], [44, 20], [41, 18]]), 2, { omb: 0, lum: 1 }); d.pli([[34, 24], [37, 25], [39, 28]], 1); d.pli([[33, 26], [36, 27], [37, 30]], 1);
    d.forme(courbe([[25, 32], [30, 29], [36, 32], [37, 40], [32, 44], [25, 41]]), 3, { omb: 2 });
    for (const y of [35, 38, 41]) d.trait([[31, y], [36, y]]); d.forme(tube([[26, 34, 2.4], [32, 36, 2.4]]), 3, { omb: 1 });
  },
  // Il croit en vous. Surtout en vos poings.
  entremetteur(d) {
    d.forme(courbe([[-2, 50], [-1, 28], [5, 18], [16, 15], [30, 15], [41, 18], [47, 28], [48, 50]]), 1, { omb: 0, lum: 1 });
    for (const [x, y] of [[4, 34], [10, 42], [3, 43], [16, 37], [17, 45], [8, 37]]) d.tampon(x, y, ["0 0", " 0 "]);
    // Le col : une seule bête, à poils longs.
    d.forme(poly([[2, 21], [9, 15], [29, 15], [37, 18], [39, 22], [35, 23], [34, 27], [30, 26], [27, 31], [24, 29], [21, 34], [18, 31], [14, 34], [13, 29], [8, 31], [8, 27], [3, 28], [5, 24], [1, 25]]), 3, { omb: 2 });
    for (const [x, y] of [[7, 22], [12, 26], [17, 28], [10, 19], [22, 26], [30, 20], [27, 24]]) d.tampon(x, y, ["1 ", " 1", "1 "]);
    d.forme(courbe([[10, 5], [18, 2], [26, 5], [27, 14], [23, 21], [18, 23], [12, 21], [9, 14]]), 2, { omb: 3, lum: 1 });
    d.trait([[11, 11], [26, 11]]); d.forme(ell(13, 12, 3, 2.4), 0, { omb: 0 }); d.forme(ell(23, 12, 3, 2.4), 0, { omb: 0 }); d.trait([[12, 12], [13, 11]], 3); d.trait([[22, 12], [23, 11]], 3);
    d.forme(ell(18, 14, 1.6, 2.2), 2, { omb: 0 }); d.tampon(12, 17, ["0          0", " 0000000000 ", " 0330333330 ", "  00000000  "]);
    d.forme(courbe([[2, 7], [10, 5], [11, -1], [26, -1], [27, 5], [35, 6], [26, 9], [10, 9]]), 1, { omb: 0, lum: 1 }); d.trait([[11, 4], [26, 4]], 3); d.trait([[11, 5], [26, 5]], 3);
    d.forme(courbe([[25, 5], [30, -1], [40, 0], [36, 5], [28, 7]]), 3, { omb: 0 }); d.trait([[28, 5], [36, 2]], 1);
    // Le poulain : casque, larmes, gants plus gros que lui.
    d.forme(courbe([[27, 34], [38, 34], [38, 50], [27, 50]]), 3, { omb: 1 }); d.forme(rect(26, 45, 14, 5), 2, { omb: 0 });
    d.forme(tube([[41, 21, 4.6], [44, 30, 4], [43, 38, 4]]), 1, { omb: 1, lum: 1 });
    d.forme(courbe([[25, 24], [32, 19], [39, 22], [41, 29], [37, 35], [29, 35], [25, 31]]), 3, { omb: 1 });
    d.forme(courbe([[24, 25], [28, 19], [34, 17], [40, 20], [42, 26], [33, 23]]), 2, { omb: 1 });
    d.trait([[27, 26], [31, 25]]); d.trait([[35, 25], [39, 26]]); d.trait([[28, 27], [31, 27]]); d.trait([[35, 27], [38, 27]]);
    d.plat(rect(29, 28, 2, 5), 2); d.plat(rect(36, 28, 2, 5), 2); d.tampon(29, 30, ["  0000 ", " 000000", " 0    0"]);
    d.trait([[29, 28], [29, 33]], 1); d.trait([[37, 28], [37, 33]], 1);
    d.forme(ell(42, 38, 5, 2.6), 3, { omb: 1 }); d.forme(courbe([[33, 37], [38, 35], [42, 38], [40, 42], [34, 42]]), 2, { omb: 1, lum: 1 }); d.trait([[33, 39], [38, 39]]); d.pt(35, 37, 3); 
    d.forme(ell(25, 41, 5.4, 5), 2, { omb: 2, lum: 2 }); d.trait([[27, 38], [28, 41]]); d.forme(ell(39, 46, 5, 4), 2, { omb: 2, lum: 2 });
  },
});
