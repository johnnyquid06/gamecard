// Lot attirail : ceux qui vendent, portent ou ramassent l'équipement, et deux équipements.
module.exports = ({ masque, dans, ell, poly, courbe, rect, tube, union, inter, moins, miroir }) => ({
  // Elle déborde du comptoir. Le tromblon est emballé, c'est pour offrir.
  armurier(d) {
    // Une montagne en blouse à fleurs, penchée vers nous.
    d.forme(courbe([[9, 50], [9, 34], [15, 24], [28, 20], [42, 21], [50, 28], [50, 50]]), 2, { omb: 3, lum: 1 });
    for (const [x, y] of [[13, 30], [42, 28], [38, 42], [44, 36]]) d.tampon(x, y, [" 3 ", "313", " 3 "]);
    // Chignon et cheveux tirés.
    d.forme(ell(33, 2, 6, 5), 1, { omb: 1, lum: 1 });
    d.forme(courbe([[18, 18], [18, 8], [25, 3], [33, 2], [41, 4], [47, 9], [47, 19], [42, 23], [22, 23]]), 1, { omb: 1, lum: 1 });
    d.forme(courbe([[21, 14], [24, 8], [33, 9], [42, 8], [45, 14], [44, 22], [39, 28], [32, 29], [25, 27], [21, 21]]), 3, { omb: 2 });
    d.oeil(27, 13, 4, 4, 26, 13, 1); d.oeil(38, 13, 4, 4, 37, 13, 1);
    d.forme(ell(32, 17, 2, 1.8), 2, { omb: 0 });
    d.forme(courbe([[22, 19], [32, 21], [44, 18], [41, 25], [33, 28], [25, 25]]), 0, { omb: 0 });
    d.tampon(25, 21, ["33 33 33 33 33 3", "33 33 33 33 33", " 3 33 33 33 3"]);
    // Comptoir pour enfants de trois ans.
    d.forme(rect(3, 41, 20, 9), 1, { omb: 0, lum: 1 }); d.forme(rect(0, 38, 26, 4), 3, { omb: 1 }); d.ecrire(5, 42, "ABC", 3);
    // Le tromblon : crosse à droite, pavillon grand ouvert vers nous.
    d.forme(poly([[31, 37], [37, 36], [48, 42], [48, 50], [42, 50], [34, 43]]), 1, { omb: 1, lum: 1 });
    d.forme(poly([[13, 22], [36, 34], [33, 42], [9, 31]]), 1, { omb: 2, lum: 1 }); d.trait([[14, 25], [33, 35]], 3);
    d.forme(poly([[13, 9], [18, 25], [12, 33], [-2, 31]]), 1, { omb: 1, lum: 1 });
    d.forme(ell(6, 19, 11, 5.5, -58), 3, { omb: 0 }); d.plat(ell(6, 19, 8.2, 3, -58), 0);
    // Gros noeud cadeau.
    d.forme(poly([[21, 32], [17, 40], [20, 40], [21, 43], [25, 34]]), 3, { omb: 0 }); d.forme(poly([[23, 32], [27, 45], [29, 42], [33, 43], [26, 32]]), 3, { omb: 0 });
    d.forme(courbe([[23, 32], [15, 31], [11, 35], [13, 40], [20, 38]]), 3, { omb: 1 }); d.forme(courbe([[23, 32], [19, 26], [22, 23], [28, 25], [29, 31]]), 3, { omb: 1 });
    d.forme(ell(23, 32, 2.6), 2, { omb: 1 });
    // La main sur la poignée.
    d.forme(tube([[47, 35, 4], [43, 41, 3.6]]), 2, { omb: 1 }); d.forme(ell(38, 41, 4.4), 3, { omb: 1 }); for (const k of [0, 3]) d.trait([[35, 39 + k], [39, 40 + k]]);
  },
  // Retourné sur son sac, façon tortue.
  portemanteau(d) {
    // Sac, poche, sangles, tapis roulé.
    d.forme(courbe([[5, 27], [12, 23], [24, 21], [38, 21], [46, 27], [47, 39], [40, 47], [11, 47], [4, 39]]), 1, { omb: 4, lum: 2 });
    d.forme(rect(22, 34, 15, 11), 2, { omb: 1, lum: 1 }); d.forme(rect(21, 32, 17, 5), 2, { omb: 0, lum: 1 }); d.forme(rect(28, 35, 4, 4), 3, { omb: 0 });
    d.plat(rect(40, 24, 4, 22), 0); d.plat(rect(41, 24, 2, 22), 3); d.forme(rect(39, 35, 6, 4), 3, { omb: 0 });
    // Jambes courtes, semelles au ciel.
    d.forme(tube([[34, 20, 3.2], [33, 12, 2.8]]), 3, { omb: 1 }); d.forme(tube([[42, 21, 3.2], [43, 13, 2.8]]), 3, { omb: 1 });
    d.forme(courbe([[29, 11], [26, 5], [28, 1], [37, 1], [37, 6], [36, 11]]), 1, { omb: 1, lum: 1 }); d.forme(courbe([[40, 13], [39, 6], [41, 3], [48, 4], [48, 9], [47, 13]]), 1, { omb: 1, lum: 1 });
    d.trait([[28, 2], [36, 2]], 3); d.trait([[41, 4], [47, 5]], 3);
    d.forme(courbe([[19, 27], [21, 19], [30, 15], [41, 18], [45, 25], [38, 29], [27, 30]]), 2, { omb: 2, lum: 2 });
    d.trait([[32, 17], [32, 28]]); for (const y of [20, 24]) d.pt(34, y, 3);
    d.forme(tube([[24, 21, 2.8], [24, 11, 2.4]]), 2, { omb: 1 }); d.forme(ell(24, 7, 3.4), 3, { omb: 1 });
    d.forme(tube([[5, 22, 2.6], [3, 10, 2.2]]), 2, { omb: 1 }); d.forme(ell(4, 6, 3.4), 3, { omb: 1 });
    // Tête à l'envers, bonnet qui pend.
    d.forme(courbe([[4, 32], [4, 27], [21, 27], [21, 32], [17, 39], [12, 42], [8, 39]]), 1, { omb: 2, lum: 1 }); d.forme(ell(12, 43, 4), 3, { omb: 2 });
    d.forme(courbe([[4, 18], [7, 11], [13, 9], [19, 12], [22, 19], [21, 28], [13, 30], [4, 28]]), 3, { omb: 2 });
    d.forme(rect(2, 28, 21, 5), 3, { omb: 1 }); for (const x of [6, 10, 14, 18]) d.trait([[x, 29], [x, 31]], 1);
    d.oeil(8, 24, 3.5, 3.5, 8, 24, .5); d.oeil(17, 24, 3.5, 3.5, 16, 24, .5);
    d.forme(ell(12, 19, 2.6, 2.4), 2, { omb: 0 });
    d.plat(ell(13, 14, 4.4, 2.4), 0); d.trait([[10, 15], [15, 15]], 3); d.trait([[12, 12], [14, 12]], 1);
  },
  // Contrôle qualité : on voit bien au travers.
  recycleur(d) {
    d.forme(courbe([[-1, 50], [2, 42], [14, 38], [34, 38], [45, 42], [48, 50]]), 1, { omb: 2, lum: 1 });
    d.forme(courbe([[9, 25], [38, 25], [38, 38], [32, 45], [24, 47], [15, 45], [9, 38]]), 3, { omb: 3 });
    d.forme(rect(18, 41, 12, 4), 0, { omb: 0 }); d.tampon(19, 42, ["33 33 33", " 3  3"]);
    // Casque : pointe, bombe, visière.
    d.forme(poly([[24, -4], [27, 9], [21, 9]]), 3, { omb: 1 }); d.forme(ell(24, 8, 5, 2.5), 3, { omb: 1 });
    d.forme(courbe([[5, 28], [5, 18], [11, 11], [24, 8], [37, 11], [43, 18], [43, 28], [24, 27]]), 2, { omb: 4, lum: 1 });
    d.forme(courbe([[1, 32], [6, 27], [24, 25], [42, 27], [47, 32], [36, 32], [24, 31], [11, 32]]), 1, { omb: 0 }); d.pli([[5, 30], [24, 28], [43, 30]], 3);
    // Le trou d'obus, et l'oeil qui en sort.
    d.forme(poly([[11, 17], [16, 15], [17, 10], [22, 12], [27, 9], [30, 13], [36, 12], [35, 17], [38, 21], [33, 23], [32, 27], [25, 25], [18, 27], [17, 23], [12, 22]]), 0, { omb: 0 });
    d.forme(ell(25, 18, 7.5, 7.5), 3, { omb: 2 }); d.forme(ell(25, 18, 3.6), 1, { omb: 0 }); d.plat(ell(25, 18, 1.8), 0); d.plat(rect(23, 16, 2, 2), 3);
    d.pli([[18, 17], [20, 18]], 1); d.pli([[31, 21], [29, 20]], 1); d.pli([[23, 24], [24, 22]], 1);
    // Nez, moustache en guidon.
    d.forme(ell(24, 33, 4.5, 3.6), 2, { omb: 1, lum: 1 });
    const m = courbe([[24, 36], [17, 34], [11, 38], [6, 38], [3, 33], [1, 39], [7, 43], [15, 43], [24, 40]]);
    d.forme(m, 1, { omb: 0, lum: 1 }); d.forme(miroir(m), 1, { omb: 0, lum: 1 });
    // Pouces et doigts sur les bords.
    for (const f of [x => x, x => 47 - x]) for (const y of [16, 20, 24]) d.forme(tube([[f(0), y + 1, 2], [f(6), y, 1.8]]), 3, { omb: 1 });
  },
  // Signez ici. Et là. Et autour.
  vendeur(d) {
    d.forme(courbe([[27, 50], [29, 36], [36, 31], [45, 32], [50, 38], [50, 50]]), 1, { omb: 3, lum: 1 });
    d.forme(poly([[34, 32], [42, 32], [39, 44]]), 3, { omb: 0 }); d.forme(poly([[37, 33], [40, 33], [41, 42], [38, 45], [36, 41]]), 0, { omb: 0 });
    // Le cou.
    d.forme(tube([[38, 33, 3.6], [44, 25, 3.6], [43, 15, 3.6], [36, 10, 3.6], [30, 10, 3.6]]), 3, { omb: 2 });
    for (const [a, b] of [[[41, 24], [46, 26]], [[41, 20], [46, 20]], [[40, 16], [45, 13]]]) d.trait([a, b], 1);
    d.forme(courbe([[35, 32], [44, 30], [44, 34], [36, 35]]), 3, { omb: 0 });
    // Tête de profil, tout en dents.
    d.forme(courbe([[34, 3], [36, 11], [32, 19], [24, 22], [13, 21], [10, 15], [13, 10], [16, 3], [25, -1]]), 3, { omb: 3 });
    d.forme(courbe([[14, 5], [19, -2], [30, -2], [37, 3], [38, 13], [33, 10], [30, 4], [21, 3]]), 1, { omb: 0, lum: 1 });
    d.oeil(21, 7, 4, 4, 19, 6, .5); d.trait([[17, 2], [25, 4]]);
    d.forme(courbe([[16, 10], [9, 10], [5, 13], [11, 15], [17, 13]]), 2, { omb: 1 });
    d.forme(courbe([[7, 14], [18, 14], [31, 10], [30, 18], [20, 24], [8, 23]]), 3, { omb: 0 });
    d.pli([[8, 19], [18, 19], [30, 14]]); for (const x of [11, 15, 19, 23, 27]) d.trait([[x, x > 20 ? 13 : 15], [x, x > 24 ? 19 : 22]]);
    // Le client, emballé.
    d.forme(courbe([[5, 50], [4, 36], [9, 32], [18, 32], [23, 37], [22, 50]]), 1, { omb: 1 });
    d.forme(courbe([[6, 27], [8, 24], [14, 23], [20, 25], [21, 32], [18, 37], [9, 37], [6, 33]]), 2, { omb: 2, lum: 1 });
    d.oeil(10, 29, 3, 3, 10, 27, .5); d.oeil(17, 29, 3, 3, 17, 27, .5); d.forme(ell(13, 34, 2.4, 1.6), 0, { omb: 0 });
    for (const y of [37, 43]) { d.forme(poly([[1, y], [26, y + 2], [26, y + 7], [1, y + 5]]), 3, { omb: 0 }); for (const x of [4, 11, 18]) { d.trait([[x, y + 2.3], [x + 4, y + 2.7]], 1); d.trait([[x, y + 4], [x + 3, y + 4.3]], 1); } }
    d.forme(tube([[43, 38, 3.4], [36, 45, 3.2], [29, 42, 2.6]]), 1, { omb: 1, lum: 1 }); d.forme(ell(27, 42, 3.4), 3, { omb: 1 });
    // Le stylo, pointé sur le client.
    d.forme(tube([[41, 37, 3], [37, 31, 2.8]]), 1, { omb: 1, lum: 1 });
    d.forme(poly([[28, 26], [23, 29], [28, 31]]), 3, { omb: 0 }); d.forme(rect(27, 26, 12, 6), 2, { omb: 1, lum: 1 }); d.trait([[29, 28], [33, 28]], 3);
    d.forme(ell(36, 29, 3.6, 4), 3, { omb: 1 }); for (const y of [28, 30]) d.trait([[33, y], [36, y]]);
  },
  // Rendu dans l'état. La dent n'est pas comprise.
  casque(d) {
    d.forme(courbe([[4, 10], [11, 3], [22, 0], [33, 3], [40, 10], [42, 28], [38, 40], [23, 47], [8, 40], [2, 28]]), 2, { omb: 5, lum: 3 });
    // Nervure et visière.
    d.forme(poly([[20, 1], [25, 1], [25, 46], [20, 46]]), 3, { omb: 1 });
    d.forme(poly([[1, 13], [22, 16], [44, 13], [44, 26], [22, 29], [1, 26]]), 1, { omb: 1, lum: 1 });
    d.plat(poly([[4, 18], [41, 18], [41, 23], [22, 24], [4, 23]]), 0);
    for (const [x, y] of [[22, 5], [22, 11], [22, 33], [22, 41]]) d.tampon(x, y, ["00", "00"]);
    for (const [x, y] of [[8, 31], [12, 32], [16, 33], [9, 35], [13, 36], [17, 37], [14, 40]]) d.tampon(x, y, ["00", "00"]);
    // Bosse et fêlure.
    d.forme(courbe([[7, 8], [12, 5], [17, 8], [14, 12], [8, 12]]), 1, { omb: 0 }); d.pli([[9, 11], [13, 11], [15, 9]], 3);
    d.trait([[33, 3], [30, 7], [35, 9], [32, 13]]); d.trait([[32, 7], [36, 8]], 3);
    // La dent, racines en l'air.
    d.forme(courbe([[8, 12], [10, 13], [12, 18], [15, 18], [16, 13], [19, 11], [20, 18], [20, 25], [17, 28], [13, 26], [9, 28], [6, 25], [6, 17]]), 3, { omb: 1 });
    d.trait([[9, 23], [9, 20]], 3);
    // L'étiquette de consigne, au bout de sa ficelle.
    d.forme(poly([[23, 35], [28, 30], [47, 30], [47, 47], [23, 47]]), 3, { omb: 0 });
    d.plat(rect(43, 32, 2, 2), 0); d.pli([[44, 32], [46, 27], [42, 21]], 3);
    const g = (x, y, l) => l.forEach((r, j) => [...r].forEach((c, i) => { if (c === "#") d.pt(x + i, y + j, 0); }));
    g(27, 36, ["######", "##....", "##....", "#####.", "....##", "....##", "....##", "#####."]);
    g(35, 36, ["..#####", ".##....", "#####..", ".##....", "#####..", ".##....", ".##....", "..#####"]);
  },
  // Pointure unique, cuir pleine fleur, tête-bêche dans le papier de soie.
  doublons(d) {
    // Couvercle relevé derrière, boîte vue de dessus.
    d.forme(poly([[4, 0], [43, 0], [46, 9], [1, 9]]), 1, { omb: 0, lum: 1 }); d.forme(rect(18, 1, 11, 7), 3, { omb: 0 }); d.ecrire(20, 2, "XL");
    d.forme(rect(0, 8, 48, 40), 1, { omb: 0, lum: 1 }); d.forme(rect(2, 10, 44, 37), 3, { omb: 0 });
    // Papier de soie froissé.
    for (const p of [[[4, 12], [10, 13], [15, 12]], [[43, 12], [40, 14], [44, 17]], [[43, 25], [41, 28], [44, 31]], [[3, 29], [6, 31], [4, 34]], [[4, 41], [7, 43], [5, 45]], [[34, 44], [39, 43], [44, 45]]]) d.pli(p, 2);
    const main = union(rect(9, 15, 16, 4), rect(5, 18, 20, 4), rect(4, 21, 20, 4), rect(8, 24, 16, 4), poly([[20, 15], [30, 14], [36, 17], [36, 26], [30, 28], [20, 27]]), tube([[31, 18, 2.6], [27, 13.5, 2.4]]));
    for (const f of [m => m, a => masque((x, y) => dans(a, 47 - x, 57 - y))]) {
      d.forme(f(main), 2, { omb: 1, lum: 1 });
      d.plat(f(union(rect(9, 18, 12, 1), rect(5, 21, 15, 1), rect(8, 24, 13, 1))), 0);          // entre les doigts
      d.plat(f(union(rect(24, 18, 1, 8), rect(28, 24, 5, 1))), 1);                                 // coutures
      d.forme(f(rect(35, 15, 8, 14)), 1, { omb: 0, lum: 1 }); d.plat(f(rect(38, 17, 1, 10)), 3);
    }
  },
});
