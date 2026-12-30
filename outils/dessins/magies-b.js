// Lot magies-b : 26 magies. Objets et scènes, jamais de buste de face.
module.exports = ({ masque, dans, ell, poly, courbe, rect, tube, union, inter, moins, miroir }) => {
  const decale = (m, dx, dy) => masque((x, y) => dans(m, x - dx, y - dy));
  const tourne = (cx, cy, a, pts) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]); };
  // Une carte à jouer inclinée, losange au centre
  const carte = (d, cx, cy, l, h, a, t = 1) => {
    d.forme(poly(tourne(cx, cy, a, [[-l / 2, -h / 2], [l / 2, -h / 2], [l / 2, h / 2], [-l / 2, h / 2]])), 3, { omb: 0 });
    d.plat(poly(tourne(cx, cy, a, [[0, -h / 4], [l / 4, 0], [0, h / 4], [-l / 4, 0]])), t);
  };
  const net = { omb: 0 };
  return {
    // Le canon a fait un noeud : elle vise son propriétaire.
    carabine(d) {
      d.forme(tube([[26, 34, 1], [24, 40, 1], [29, 42, 1], [33, 39, 1]]), 3, net); d.trait([[29, 35], [28, 39]]);
      // Canon droit, bout recourbé vers le tireur
      const bout = [[11, 13], [7, 9], [7, 4], [13, 2], [21, 3], [27, 8]];
      d.forme(union(poly([[8, 15], [13, 10], [32, 27], [28, 33]]), tube(bout.map(([x, y]) => [x, y, 3]))), 2, { omb: 1, lum: 1 });
      d.trait([[29, 30], [11, 13]]); d.pli(bout);
      d.forme(ell(29, 7, 3, 3), 3, net); d.forme(ell(25, 11, 3, 3), 3, net); d.plat(ell(29, 7, 1.2), 0); d.plat(ell(25, 11, 1.2), 0);
      // Fût, sparadrap, culasse, crosse
      d.forme(poly([[15, 21], [18, 20], [29, 30], [26, 34]]), 1, { omb: 0, lum: 1 });
      d.forme(poly([[13, 21], [19, 14], [23, 18], [17, 25]]), 3, { omb: 1 });
      d.forme(courbe([[30, 33], [35, 29], [40, 32], [47, 36], [47, 47], [38, 47], [36, 41]]), 1, { omb: 2, lum: 2 });
      d.forme(poly([[45, 34], [47, 35], [47, 47], [37, 47], [38, 44]]), 3, { omb: 1 }); d.pli([[35, 34], [39, 37], [42, 41]]);
      d.forme(poly([[30, 24], [37, 30], [32, 37], [25, 32]]), 3, { omb: 2 }); d.plat(rect(30, 30, 2, 2), 0);
      d.forme(tube([[35, 28, 1.4], [36, 23, 1.4], [40, 22, 1.4]]), 1, net);
      for (const [x, y] of [[35, 11], [39, 15], [43, 19]]) d.plat(rect(x, y, 2, 2), 3);
    },
    // Tout doit partir, même le nain de jardin.
    pillage(d) {
      d.forme(poly([[10, 5], [29, 1], [32, 20], [13, 23]]), 1, net); d.forme(poly([[13, 7], [27, 4], [29, 17], [15, 20]]), 0, net);
      d.trait([[16, 9], [16, 14]], 3); d.trait([[18, 8], [17, 13]], 2);
      d.forme(courbe([[30, 25], [31, 15], [38, 13], [45, 16], [45, 26]]), 3, { omb: 1 });
      d.forme(poly([[31, 14], [40, 0], [45, 15]]), 1, { omb: 1, lum: 2 });
      d.plat(rect(33, 16, 10, 3), 2); d.plat(rect(34, 16, 2, 2), 0); d.plat(rect(40, 16, 2, 2), 0); d.forme(ell(38, 19, 2, 1.5), 2, net);
      d.pli([[34, 22], [38, 21], [42, 22]]);
      d.tige([[1, 15], [7, 17], [14, 38], [43, 38]]);
      d.forme(poly([[7, 21], [46, 22], [41, 36], [13, 36]]), 3, net);
      for (const y of [25, 29, 33]) d.trait([[8, y], [44, y]]);
      for (const x of [12, 17, 22, 27, 32, 37, 42]) d.trait([[x, 21], [25 + (x - 25) * .8, 36]]);
      d.forme(tube([[1, 14, 2], [8, 16, 2]]), 1, net);
      for (const x of [16, 39]) { d.forme(ell(x, 43, 4), 2, { omb: 1 }); d.plat(ell(x, 43, 1), 0); }
      d.tampon(23, 38, ["00000", "03330", " 0330", " 0000"]);
    },
    // Tout le monde à la même hauteur : celle du bitume.
    nivellement(d) {
      d.forme(rect(1, 44, 46, 3), 1, net);
      d.forme(courbe([[24, 41], [42, 41], [45, 43], [42, 46], [24, 46]]), 3, net);
      d.forme(ell(43, 42, 4, 2), 1, net); d.forme(ell(43, 46, 4, 1.6), 1, net);
      d.forme(rect(28, 2, 19, 4), 1, { omb: 1 }); d.tige([[31, 6], [31, 18]]); d.tige([[45, 6], [45, 20]]);
      d.forme(ell(39, 12, 4, 4.5), 3, { omb: 1 }); d.trait([[35, 10], [38, 11]]); d.pt(36, 12, 0); d.trait([[35, 15], [38, 14]]); d.plat(rect(36, 7, 7, 2), 1);
      d.forme(poly([[24, 17], [46, 17], [46, 31], [28, 31]]), 2, { omb: 3, lum: 1 });
      for (const x of [33, 36, 39]) d.trait([[x, 20], [x, 23]]);
      d.forme(tube([[25, 9, 2], [25, 18, 2]]), 1, net); d.forme(ell(22, 4, 5, 3), 3, { omb: 1 });
      d.forme(ell(40, 33, 7), 1, { omb: 2, lum: 1 }); d.forme(ell(40, 33, 2.5), 3, net);
      d.forme(ell(22, 30, 12), 2, { omb: 3, lum: 3 }); d.forme(ell(22, 30, 6), 1, net); d.forme(ell(22, 30, 2.5), 3, net);
      // La tête dépasse encore
      d.forme(courbe([[2, 34], [8, 31], [13, 35], [18, 42], [18, 46], [4, 46], [0, 41]]), 3, { omb: 2 });
      d.plat(courbe([[2, 33], [7, 29], [12, 33], [8, 33], [4, 35]]), 1);
      d.oeil(3, 34, 3.4, 4, 2, 34, .5); d.oeil(10, 35, 3.4, 4, 9, 35, .5);
      d.forme(courbe([[2, 41], [8, 39], [13, 42], [8, 46], [3, 45]]), 0, net); d.trait([[4, 41], [9, 41]], 3); d.forme(ell(6, 44, 2, 1.3), 1, { omb: 0, trait: false });
    },
    // Une moitié chacun, comme promis au divorce.
    partage(d) {
      const gauche = rect(0, 0, 24, 48);
      for (const s of [0, 1]) {
        const p = (m, t, o) => { const c = decale(inter(m, gauche), -5, s); d.forme(s ? miroir(c) : c, t, o); };
        p(ell(12, 6, 5.5), 2, { omb: 1 }); p(ell(12, 6, 2.6), 1, net);
        p(ell(24, 33, 13, 11), 2, { omb: 3, lum: 2 }); p(ell(24, 34, 8, 7), 3, net);
        p(ell(14, 42, 6, 5), 2, { omb: 2 }); p(ell(13, 43, 2.5), 3, net);
        p(tube([[15, 26, 3.5], [9, 33, 3.5]]), 2, { omb: 1 });
        p(ell(24, 14, 14, 11), 2, { omb: 3, lum: 2 }); p(ell(24, 19, 7, 5), 3, net); p(ell(24, 16, 3, 2), 0, net);
        const x = s ? 35 : 12;
        d.plat(ell(x, 13 + s, 2.4), 0); d.pt(x - 1, 12 + s, 3);
        d.trait(s ? [[32, 9], [38, 11]] : [[15, 8], [9, 10]]);
      }
      for (const [x, y] of [[17, 7], [18, 23], [17, 36], [30, 11], [29, 28], [30, 40]]) d.forme(ell(x, y, 2.4), 3, net);
      d.forme(poly([[20, 9], [27, 9], [25, 47], [22, 47]]), 3, net); for (let y = 12; y < 46; y += 3) { d.trait([[20, y], [21, y + 1]]); d.trait([[26, y], [26, y]], 1); }
      d.forme(courbe([[18, 0], [29, 0], [29, 9], [24, 11], [18, 9]]), 1, { omb: 0, lum: 1 }); d.forme(rect(21, 3, 6, 4), 3, net);
    },
    // Le burn-out, en version poêlée.
    surchauffe(d) {
      for (const [x, h] of [[5, 6], [13, 10], [21, 7], [29, 10], [36, 6]]) { d.forme(poly([[x - 4, 47], [x - 4, 43], [x + 1, 47 - h], [x + 4, 43], [x + 3, 47]]), 2, net); d.plat(poly([[x - 1, 47], [x, 43], [x + 1, 47]]), 3); }
      d.forme(tube([[34, 32, 2.5], [46, 25, 2.5]]), 1, { omb: 1, lum: 1 });
      d.forme(courbe([[1, 30], [40, 30], [37, 37], [29, 39], [12, 39], [4, 37]]), 1, { omb: 2, lum: 1 });
      d.plat(ell(20.5, 30, 18, 3.5), 0);
      d.forme(courbe([[5, 28], [4, 19], [9, 13], [17, 9], [27, 10], [35, 16], [37, 25], [33, 31], [20, 33], [9, 32]]), 3, { omb: 3 });
      d.pli([[20, 10], [22, 14], [20, 18]]);
      d.pli([[8, 17], [12, 16], [14, 20], [10, 23]]); d.pli([[13, 13], [17, 14], [17, 18]]);
      d.pli([[26, 12], [26, 16], [30, 16], [32, 20]]); d.pli([[35, 19], [32, 24], [34, 28]]); d.pli([[5, 25], [8, 27], [8, 30]]);
      d.pli([[30, 30], [31, 26]]); d.pli([[15, 32], [19, 30], [24, 31]]);
      d.oeil(15, 23, 4, 5, 16, 24, .5); d.oeil(25, 22, 5, 6, 23, 23, .5);
      d.trait([[29, 19], [27, 21]], 1); d.trait([[12, 26], [14, 25]], 1); d.trait([[24, 27], [26, 25]], 1);
      for (const [x, y] of [[9, 8], [21, 6], [33, 9]]) { d.plat(tube([[x, y, 1.6], [x + 3, y - 3, 1.6], [x, y - 6, 1.4], [x + 2, y - 8, 1.2]]), 0); d.pli([[x, y], [x + 3, y - 3], [x, y - 6], [x + 2, y - 8]], 3); }
    },
    // Belle prise : quatre-vingts kilos, moustache comprise.
    envers(d) {
      d.forme(courbe([[11, 38], [20, 43], [23, 47], [11, 45], [0, 47], [1, 43]]), 1, { omb: 1 });
      d.forme(courbe([[3, 18], [-1, 24], [0, 32], [5, 30]]), 1, net);
      d.forme(courbe([[4, 10], [12, 6], [21, 11], [25, 20], [20, 32], [13, 42], [8, 42], [3, 33], [1, 21]]), 2, { omb: 3, lum: 2 });
      d.forme(courbe([[15, 22], [20, 21], [19, 32], [13, 40], [10, 34]]), 3, net);
      for (const [x, y] of [[4, 29], [7, 32], [5, 35], [9, 37]]) d.pli([[x, y], [x + 1, y + 1], [x + 3, y]], 1);
            // Le sourire du vainqueur
      d.forme(courbe([[7, 17], [14, 20], [25, 17], [28, 20], [25, 26], [16, 29], [9, 25]]), 1, { omb: 0, lum: 1 });
      d.forme(courbe([[10, 20], [16, 22], [25, 20], [22, 25], [16, 26], [11, 23]]), 3, net); for (const x of [14, 18, 22]) d.trait([[x, 21], [x, 25]]);
      d.oeil(15, 13, 4.4, 4.4, 17, 13, .5);
      d.forme(courbe([[2, 9], [5, 2], [16, 2], [19, 9]]), 1, { omb: 0, lum: 2 }); d.forme(tube([[1, 9, 1.4], [10, 7, 1.4], [22, 10, 1.4]]), 1, net);
      // Le pêcheur, pendu par les pieds
      d.forme(poly([[32, 7], [41, 7], [43, 18], [30, 18]]), 1, net); d.trait([[36, 9], [36, 18]]); d.trait([[37, 12], [37, 18]]);
      d.forme(tube([[31, 25, 2], [27, 33, 2], [27, 43, 2]]), 2, net); d.forme(tube([[42, 25, 2], [46, 33, 2], [46, 43, 2]]), 2, net);
      d.forme(ell(27, 44, 2, 2.5), 3, net); d.forme(ell(46, 44, 2, 2.5), 3, net);
      d.forme(courbe([[30, 17], [43, 17], [44, 25], [41, 29], [32, 29], [29, 25]]), 2, { omb: 1, lum: 1 });
      d.trait([[31, 20], [43, 20]], 1); d.trait([[30, 24], [43, 24]], 1);
      d.forme(courbe([[32, 28], [41, 28], [43, 37], [41, 46], [32, 46], [30, 37]]), 3, net);
      d.plat(rect(32, 44, 10, 3), 0); d.tampon(32, 43, ["0 00  00 0"]);
      d.plat(ell(36.5, 32, 3, 1.6), 0); d.plat(rect(35, 31, 4, 1), 3);
      d.plat(rect(35, 35, 4, 3), 2); d.trait([[35, 34], [38, 34]]);
      d.tampon(31, 38, [" 000  000 ", "0333003330", "0303003030", "0333003330", " 000  000 "]);
      d.forme(tube([[14, 35, 2.4], [24, 32, 2.4], [30, 22, 2], [31, 8, 2.2]]), 2, { omb: 1, lum: 1 });
      d.forme(ell(32, 5, 3, 3.4), 0, net); d.forme(ell(41, 5, 3, 3.4), 0, net);
      d.forme(tube([[29, 8, 2.2], [36, 8, 2.2], [42, 8, 2.2]]), 2, net); d.trait([[34, 7], [34, 9]]); d.trait([[38, 7], [38, 9]]);
    },
    // Le repas de famille, à l'heure de la politique.
    table(d) {
      d.forme(tube([[27, 10, 2.6], [45, 4, 2]]), 1, { omb: 1 }); d.forme(tube([[34, 32, 2.6], [46, 28, 2]]), 1, { omb: 1 }); d.forme(tube([[24, 41, 2.6], [44, 45, 2]]), 1, { omb: 1 });
      d.forme(poly([[8, 21], [28, 6], [32, 7], [41, 34], [20, 47], [17, 47]]), 1, net);
      const nappe = poly([[8, 21], [28, 6], [37, 34], [17, 47]]);
      d.forme(nappe, 3, net);
      const dedans = inter(nappe, inter(decale(nappe, 1, 0), decale(nappe, -1, 0))), U = [20, -15], V = [9, 27];
      const k = U[0] * V[1] - U[1] * V[0];
      d.plat(inter(dedans, masque((x, y) => { const a = x - 8, b = y - 21, u = (a * V[1] - b * V[0]) / k, v = (U[0] * b - U[1] * a) / k; return (Math.floor(u * 4) + Math.floor(v * 5)) % 2 === 0; })), 1);
      const vol = (cx, cy, rx, ry, a) => { d.forme(ell(cx, cy, rx, ry, a), 3, { omb: 1 }); d.forme(ell(cx, cy, rx - 3, ry - 2, a), 2, net); };
      vol(9, 9, 8, 6, -35); vol(7, 40, 7, 5, 50);
      d.forme(ell(21, 3, 3, 2), 1, net);
      d.forme(poly([[0, 20], [3, 19], [7, 29], [5, 30]]), 3, net);
    },
    // Le ressort attendait depuis 1987.
    frayeur(d) {
      d.forme(poly([[9, 31], [2, 21], [5, 19], [14, 30]]), 1, net);
      for (let i = 0; i < 4; i++) d.forme(ell(25 + (i % 2), 34 - i * 3, 7, 2.4), i % 2 ? 2 : 3, net);
      d.forme(tube([[20, 28, 2], [8, 26, 2], [6, 17, 2]]), 2, net); d.forme(tube([[31, 28, 2], [42, 26, 2], [43, 17, 2]]), 2, net);
      for (const [x, s] of [[6, 1], [43, -1]]) { for (const [a, b] of [[-4, 8], [0, 6], [4, 8]]) d.forme(tube([[x, 15, 1.6], [x + a * .8, b + 1, 1.2]]), 3, net); d.forme(ell(x, 15, 3), 3, net); }
      d.forme(rect(9, 34, 31, 13), 2, { omb: 3 }); d.forme(rect(7, 31, 35, 5), 1, { omb: 0, lum: 1 });
      d.forme(ell(24, 41, 4), 3, net); d.trait([[23, 40], [24, 39], [25, 40], [24, 41]]); d.pt(24, 43, 0);
      for (const x of [13, 35]) d.forme(poly([[x, 38], [x + 2, 41], [x, 44], [x - 2, 41]]), 1, net);
      d.forme(ell(13, 9, 5), 1, { omb: 1, lum: 1 }); d.forme(ell(36, 9, 5), 1, { omb: 1, lum: 1 });
      d.forme(courbe([[14, 10], [24, 5], [35, 10], [37, 19], [33, 29], [24, 32], [16, 29], [12, 19]]), 3, { omb: 3 });
      d.forme(poly([[18, 8], [26, -3], [31, 8]]), 1, { omb: 1, lum: 1 });
      d.oeil(18, 13, 4, 5, 19, 14, .5); d.oeil(30, 13, 5, 6, 29, 13, .5);
      d.forme(courbe([[14, 21], [24, 20], [35, 21], [32, 28], [24, 31], [17, 28]]), 0, net);
      for (const x of [16, 20, 24, 28, 32]) { d.tampon(x - 1, 21, ["333", "333", " 3 "]); if (x > 16 && x < 32) d.tampon(x - 1, 27, [" 3 ", "333"]); }
      d.forme(ell(24, 18, 3), 2, { omb: 1, lum: 1 });
    },
    // On cherchait un justicier. On a eu Jacqueline.
    casting(d) {
      d.forme(courbe([[18, 17], [10, 20], [1, 16], [3, 26], [0, 37], [10, 38], [20, 34]]), 1, { omb: 2, lum: 2 }); d.pli([[15, 21], [9, 28], [6, 36]]); d.pli([[18, 25], [14, 30], [12, 36]]);
      d.tige([[14, 40], [14, 45]]); d.tige([[21, 40], [21, 45]]);
      for (const x of [14, 21]) d.tampon(x - 3, 45, ["0000000", "0222220", "0000000"]);
      d.forme(courbe([[17, 10], [30, 10], [33, 24], [30, 37], [20, 42], [10, 38], [7, 29], [13, 24]]), 3, { omb: 4 });
      d.forme(courbe([[10, 28], [19, 26], [23, 31], [17, 36], [9, 34]]), 3, { omb: 2 }); d.pli([[13, 31], [16, 33], [19, 32]]);
      for (const [x, y] of [[17, 4], [23, 2.5], [29, 4]]) d.forme(ell(x, y, 3.4, 4), 1, { omb: 0, lum: 1 });
      d.forme(ell(24, 13, 9.5, 9), 3, { omb: 2 });
      d.forme(courbe([[30, 20], [34, 22], [33, 28], [29, 26]]), 1, { omb: 0, lum: 1 });
      d.forme(poly([[30, 9], [46, 14], [31, 17]]), 2, { omb: 1, lum: 1 }); d.forme(poly([[30, 17], [42, 20], [31, 22]]), 2, { omb: 1 });
      d.plat(courbe([[14, 9], [22, 7], [31, 7], [32, 12], [27, 14], [16, 13]]), 0); d.trait([[14, 10], [9, 8]]); d.trait([[14, 11], [10, 13]]); d.trait([[13, 10], [9, 9]]);
      d.oeil(20, 10, 3, 3, 21, 10, .5); d.oeil(28, 10, 3, 3, 28, 10, .5);
      d.forme(rect(24, 33, 23, 14), 0, net); d.plat(rect(25, 35, 21, 11), 1);
      d.forme(poly([[23, 29], [46, 25], [47, 29], [24, 33]]), 3, net);
      for (const x of [27, 33, 39]) d.trait([[x, 31 - (x - 25) * .17], [x + 3, 28 - (x - 25) * .17]]), d.trait([[x + 1, 31 - (x - 25) * .17], [x + 4, 28 - (x - 25) * .17]]);
      for (const x of [27, 40]) { for (const i of [0, 4]) d.plat(rect(x + i, 36, 1, 8), 3); d.trait([[x, 37], [x + 4, 42]], 3); }
      d.plat(rect(33, 36, 6, 8), 3); d.plat(rect(35, 38, 2, 4), 1);
    },
    // Prévoir un parapluie en kevlar.
    averse(d) {
      d.tige([[24, 18], [24, 42], [22, 45], [19, 45], [17, 42]], 3); d.forme(tube([[24, 41, 1.8], [22, 45, 1.8], [18, 45, 1.8], [16, 42, 1.8]]), 1, net);
      const dome = moins(ell(24, 32, 22, 18), union(rect(0, 32, 48, 20), ell(6, 34, 5, 4), ell(18, 34, 6, 4), ell(30, 34, 6, 4), ell(42, 34, 5, 4)));
      d.forme(dome, 2, { omb: 3, lum: 0 });
      for (const x of [12, 24, 36]) d.pli([[24, 14], [24 + (x - 24) * .8, 21], [x, 30]]);
      carte(d, 9, 9, 9, 13, 20); carte(d, 24, 7, 9, 13, -8); carte(d, 41, 10, 9, 13, -25);
      // Celles qui sont passées à travers
      carte(d, 15, 24, 8, 12, 30); d.plat(poly([[9, 27], [17, 30], [15, 33], [8, 30]]), 1); d.trait([[8, 26], [17, 30]]);
      carte(d, 34, 23, 8, 12, -20); d.plat(poly([[33, 28], [41, 25], [41, 29], [34, 31]]), 1); d.trait([[32, 29], [41, 25]]);
      carte(d, 36, 40, 8, 12, 65); carte(d, 7, 41, 8, 12, -30);
    },
    // Rameau devant, couteau derrière.
    treve(d) {
      d.forme(poly([[35, 26], [47, 32], [45, 36], [47, 40], [32, 36]]), 3, { omb: 2 }); d.trait([[36, 30], [44, 34]]);
      d.tige([[19, 40], [18, 45]]); d.tige([[26, 40], [27, 45]]); d.tampon(13, 45, ["0000000", "0222220", "0000000"]); d.tampon(23, 45, ["0000000", "0222220", "0000000"]);
      // Le couteau
      d.forme(poly([[37, 21], [36, 6], [41, 0], [44, 6], [43, 21]]), 3, { omb: 0 }); d.trait([[41, 4], [41, 19]], 2); d.forme(rect(34, 20, 12, 4), 1, net); d.forme(rect(37, 23, 6, 9), 1, { omb: 1, lum: 1 });
      d.forme(courbe([[12, 18], [24, 17], [35, 23], [38, 32], [31, 40], [19, 42], [9, 35], [8, 25]]), 3, { omb: 4 });
      d.forme(ell(17, 13, 10, 10), 3, { omb: 3 }); d.plat(ell(16, 22, 6, 3), 3);
      d.forme(tube([[23, 28, 4.5], [33, 32, 4], [40, 27, 3]]), 3, { omb: 2 }); d.trait([[38, 24], [42, 24]]); d.trait([[37, 27], [43, 27]]); d.trait([[37, 30], [42, 30]]);
      d.pli([[20, 30], [25, 34], [32, 36]]);
      d.forme(poly([[8, 13], [1, 17], [9, 19]]), 2, { omb: 1 }); d.trait([[3, 17], [8, 16]]);
      d.oeil(15, 11, 4.4, 4.4, 17, 10, .5); d.plat(poly([[10, 5], [20, 8], [20, 9], [10, 7]]), 0); d.oeil(7, 12, 2, 3, 7, 11, .5);
      d.tampon(20, 17, ["  0", "00 "]);
      d.tige([[4, 18], [6, 26], [3, 35]], 2);
      for (const [x, y, a] of [[10, 23, -20], [2, 25, 40], [10, 29, -20], [1, 31, 40], [7, 35, 20]]) d.forme(ell(x, y, 4, 2, a), 2, { omb: 1 });
    },
    // Unité adverse révélée. Elle aurait préféré prévenir.
    projecteurs(d) {
      d.forme(rect(1, 1, 46, 46), 0, net);
      d.plat(poly([[13, 18], [23, 8], [46, 14], [46, 46], [6, 46]]), 2);
      // Le projecteur, entier, sur son étrier
      const l = p => poly(tourne(12, 10, 45, p));
      d.trait([[2, 2], [46, 2]], 2); d.trait([[2, 3], [46, 3]], 1); d.trait([[9, 3], [9, 8]], 3); d.trait([[10, 3], [10, 8]], 3);
      d.forme(l([[-8, -4], [-5, -6], [5, -6], [5, 6], [-5, 6], [-8, 4]]), 1, { omb: 1, lum: 2 }); d.trait([[7, 12], [14, 5]], 2);
      d.forme(l([[4, -8], [7, -8], [7, 8], [4, 8]]), 3, net);
      // Le trône
      d.forme(rect(40, 25, 6, 12), 3, { omb: 1 }); d.forme(poly([[27, 37], [45, 37], [41, 42], [41, 46], [32, 46], [32, 42]]), 3, { omb: 2 }); d.forme(rect(26, 35, 20, 3), 3, net);
      // L'occupant
      d.forme(tube([[35, 33, 3], [24, 33, 3], [21, 39, 2.4], [21, 44, 2.4]]), 3, { omb: 0 });
      d.forme(courbe([[16, 40], [26, 40], [27, 46], [15, 46]]), 1, { omb: 0, lum: 1 }); d.trait([[18, 43], [24, 42]]);
      d.forme(courbe([[31, 24], [39, 24], [41, 33], [37, 36], [31, 35]]), 1, { omb: 0, lum: 1 });
      d.forme(courbe([[24, 11], [23, 6], [27, 8], [29, 4], [32, 7], [36, 4], [37, 8], [42, 7], [40, 11], [44, 14], [41, 19], [36, 14]]), 1, net);
      d.forme(courbe([[25, 12], [32, 9], [39, 12], [40, 19], [36, 25], [29, 25], [25, 20]]), 3, net); d.forme(ell(41, 18, 1.8, 2.4), 3, net);
      d.oeil(27, 15, 3, 3.6, 26, 15, .5); d.oeil(34, 15, 3, 3.6, 33, 15, .5);
      d.forme(ell(29, 19, 2.6, 1.8), 3, net); d.plat(ell(31, 22.5, 2, 1), 0);
      // Le journal
      d.forme(poly([[13, 24], [22, 27], [31, 24], [30, 34], [22, 37], [14, 34]]), 3, net); d.trait([[22, 27], [22, 37]]);
      for (const y of [28, 31]) { d.trait([[16, y], [20, y + 1]], 1); d.trait([[24, y + 1], [28, y]], 1); }
      d.forme(tube([[37, 27, 2], [35, 32, 2], [31, 31, 2]]), 1, net); d.forme(ell(30, 30, 2.4, 2), 3, net);
    },
    // L'appel du devoir, pointure 46.
    mobilisation(d) {
      d.forme(tube([[28, 30, 3], [31, 38, 2.6], [27, 43, 2.4]]), 1, net); d.forme(tube([[32, 30, 3], [40, 34, 2.6], [41, 40, 2.4]]), 1, { omb: 0, lum: 1 });
      d.forme(ell(27, 44, 4, 2.6), 0, net); d.forme(ell(42, 41, 4, 2.6), 0, net); d.trait([[40, 40], [43, 40]], 1);
      d.forme(tube([[34, 20, 2.4], [42, 25, 2.2], [45, 20, 2]]), 2, net); d.forme(ell(45, 18, 2.4), 3, net);
      d.forme(tube([[30, 24, 5], [34, 17, 4.5]]), 2, { omb: 1, lum: 1 }); d.trait([[27, 21], [36, 25]]);
      d.forme(ell(29, 27, 6, 5.5), 1, { omb: 0, lum: 2 });
      d.forme(ell(37, 11, 7, 7), 3, { omb: 1 });
      d.forme(courbe([[28, 8], [30, 1], [38, -1], [45, 3], [47, 9], [38, 7]]), 1, { omb: 0, lum: 2 });
      d.oeil(35, 11, 2.8, 3, 34, 11, .5); d.oeil(42, 11, 2.8, 3, 41, 11, .5); d.forme(ell(39, 16, 2.6, 1.8), 0, net);
      const g = m => decale(m, -9, 0), t = (p, c) => d.trait(p.map(([x, y]) => [x - 9, y]), c);
      d.forme(g(poly([[8, 20], [13, 20], [13, 38], [8, 38]])), 1, net);
      d.forme(g(courbe([[8, 18], [15, 17], [17, 9], [20, 5], [26, 6], [27, 20], [27, 41], [18, 42], [15, 38], [8, 38]])), 2, { omb: 3, lum: 2 });
      for (const y of [11, 15]) t([[17, y], [22, y + 1]], 3); for (const x of [12, 15]) t([[x, 19], [x, 24]], 3);
      t([[18, 34], [26, 34]]);
      d.forme(g(poly([[26, 4], [30, 5], [30, 43], [18, 43], [18, 40], [26, 40]])), 0, net); for (let y = 7; y < 42; y += 4) d.plat(rect(19, y, 3, 2), 1);
      d.trait([[24, 16], [27, 13]], 0); d.trait([[23, 13], [24, 9]], 0); d.trait([[24, 36], [25, 38]], 0);
    },
    // Il a mangé, il a fumé, il est disponible.
    charme(d) {
      d.forme(courbe([[2, 0], [24, -3], [45, 0], [46, 20], [41, 36], [32, 46], [16, 46], [7, 36], [1, 20]]), 2, { omb: 4, lum: 2 });
      d.pli([[3, 16], [6, 22], [5, 28]], 1); d.pli([[44, 16], [41, 22], [42, 28]], 1);
      d.forme(courbe([[14, 0], [33, 0], [35, 7], [29, 10], [24, 12], [18, 10], [12, 7]]), 2, { omb: 2, lum: 2 }); d.plat(ell(19, 8, 2, 1.4), 0); d.plat(ell(28, 8, 2, 1.4), 0); d.trait([[18, 10], [17, 12]]); d.trait([[29, 10], [30, 12]]);
      for (const [x, y] of [[12, 37], [16, 40], [20, 43], [25, 42], [29, 44], [33, 40], [36, 37], [22, 39], [31, 37], [17, 44]]) d.pt(x, y, 0);
      d.pli([[24, 40], [23, 43]]);
      d.forme(courbe([[4, 19], [14, 15], [20, 14], [24, 16], [28, 14], [34, 15], [44, 18], [40, 29], [31, 36], [18, 36], [8, 30]]), 1, { omb: 2, lum: 2 });
      d.forme(courbe([[7, 21], [16, 19], [24, 20], [33, 19], [41, 21], [36, 28], [28, 31], [19, 31], [12, 28]]), 3, net);
      d.pli([[9, 25], [24, 26], [39, 25]]); for (const x of [12, 16, 20, 25, 30, 35]) d.trait([[x, 20], [x, 30]]);
      d.plat(rect(17, 20, 3, 5), 2); d.plat(rect(31, 20, 4, 5), 0); d.plat(rect(21, 27, 4, 3), 1); d.plat(rect(17, 21, 1, 2), 3);
      d.plat(poly([[23, 14], [10, 12], [3, 15], [10, 14], [23, 16]]), 0); d.plat(poly([[25, 14], [38, 12], [45, 15], [38, 14], [25, 16]]), 0);
      d.tige([[14, 28], [28, 25], [47, 29]], 2); d.forme(ell(33, 32, 4, 2, 40), 1, { omb: 0, lum: 1 }); d.forme(ell(41, 23, 4, 2, -40), 1, { omb: 0, lum: 1 });
      d.forme(ell(10, 29, 9, 9), 1, { omb: 2, lum: 3 }); d.forme(ell(10, 28, 5, 5), 1, { omb: 1, lum: 2 }); d.pli([[8, 27], [11, 26], [12, 29], [9, 30]]);
      d.pli([[2, 27], [6, 32], [10, 34]]); d.pli([[18, 27], [15, 33], [10, 36]]);
    },
    // Plus rien dans la main, plus rien autour.
    derniere(d) {
      d.forme(poly([[13, 40], [35, 40], [37, 47], [11, 47]]), 1, { omb: 2, lum: 1 }); d.forme(rect(12, 37, 24, 5), 3, { omb: 1 }); d.forme(ell(31, 39, 1.6), 1, net);
      const os = pts => { d.forme(tube(pts.map(([x, y]) => [x, y, 1.6])), 3, net); for (const [x, y] of pts) d.forme(ell(x, y, 2.2), 3, net); };
      d.forme(rect(19, 31, 4, 8), 3, net); d.forme(rect(25, 31, 4, 8), 3, net);
      d.forme(poly(tourne(24, 17, 6, [[-12, -16], [12, -16], [12, 16], [-12, 16]])), 3, { omb: 1 });
      // Pique à tête de mort
      d.plat(poly([[25, 25], [21, 32], [27, 32]]), 1);
      d.plat(union(poly([[26, 4], [16, 18], [35, 19]]), ell(20, 20, 5.5), ell(30, 21, 5.5)), 1);
      d.plat(union(ell(25, 17, 6, 5), rect(22, 20, 7, 6)), 3); d.plat(ell(22, 18, 1.6, 2), 0); d.plat(ell(28, 18, 1.6, 2), 0); d.plat(rect(25, 21, 1, 2), 0); for (const x of [23, 25, 27]) d.trait([[x, 24], [x, 25]]);
      d.tampon(15, 4, [" 0", "00", " 0", " 0", "000"]); d.tampon(32, 26, ["000", " 0", " 0", " 00", " 0"]);
      os([[17, 36], [9, 31], [9, 24], [15, 21]]);
      for (const [x, y] of [[41, 12], [43, 19], [43, 26], [40, 33]]) os([[34, y - 1], [x, y]]);
      d.forme(courbe([[14, 33], [24, 34], [34, 33], [36, 38], [24, 40], [13, 38]]), 3, { omb: 1 }); for (const x of [19, 24, 29]) d.trait([[x, 35], [x, 38]]);
    },
    // Une fiscalité qui sort du chapeau.
    taxe(d) {
      d.forme(poly([[5, 32], [38, 32], [35, 47], [8, 47]]), 1, { omb: 3, lum: 2 }); d.plat(rect(8, 41, 28, 3), 3); d.trait([[8, 40], [36, 40]]); d.trait([[8, 44], [35, 44]]);
      d.forme(ell(21, 32, 20, 4), 1, { omb: 0, lum: 1 }); d.forme(ell(21, 32, 15, 2), 0, net);
      d.forme(tube([[13, 13, 3], [10, 5, 3.4], [8, 1, 2]]), 3, { omb: 1 }); d.trait([[12, 11], [9, 3]], 2); d.trait([[13, 11], [10, 3]], 2);
      d.forme(tube([[21, 13, 3], [24, 5, 3.4], [31, 5, 2]]), 3, { omb: 1 }); d.trait([[21, 11], [24, 5]], 2); d.trait([[22, 11], [25, 5]], 2);
      d.forme(courbe([[10, 24], [23, 24], [28, 32], [5, 32]]), 1, { omb: 1 }); d.forme(poly([[13, 27], [20, 27], [17, 32]]), 3, net);
      d.forme(courbe([[7, 14], [17, 10], [27, 14], [28, 22], [23, 28], [11, 28], [6, 22]]), 3, { omb: 3 });
      d.forme(ell(11, 18, 4.4, 4), 3, net); d.forme(ell(22, 18, 4.4, 4), 3, net); d.trait([[15, 17], [18, 17]]); d.plat(rect(11, 18, 2, 2), 0); d.plat(rect(20, 18, 2, 2), 0); d.plat(rect(7, 14, 8, 3), 0); d.plat(rect(19, 14, 8, 3), 0);
      d.tampon(14, 22, ["00000", " 000 ", "  0  "]); d.forme(rect(14, 25, 6, 5), 3, net); d.trait([[17, 26], [17, 28]]);
      d.forme(poly([[28, 9], [46, 9], [46, 33], [43, 31], [40, 33], [37, 31], [34, 33], [31, 31], [28, 33]]), 3, net);
      d.ecrire(30, 12, "TAXE", 1); d.plat(rect(30, 18, 15, 1), 0); d.ecrire(32, 20, "20%", 0); d.trait([[30, 27], [39, 27]], 2); d.trait([[42, 27], [44, 27]], 2);
      d.forme(ell(29, 27, 4, 3), 3, net); d.trait([[27, 27], [30, 27]]);
    },
    // Main experte, poche confiante.
    tirelaine(d) {
      d.forme(rect(1, 1, 46, 46), 2, { omb: 2, lum: 0 }); d.trait([[4, 2], [4, 45]], 1); d.trait([[6, 2], [6, 45]], 1);
      d.forme(poly([[10, 27], [39, 27], [39, 39], [25, 46], [10, 39]]), 1, { omb: 0 }); d.plat(rect(11, 26, 28, 3), 0);
      // Le portefeuille, billets qui dépassent
      const p = pts => poly(tourne(20, 17, -10, pts));
      d.forme(p([[-8, -12], [7, -12], [7, 0], [-8, 0]]), 3, net); d.trait(tourne(20, 17, -10, [[-5, -10], [3, -10]]), 2);
      d.forme(p([[-11, -8], [10, -8], [10, 9], [-11, 9]]), 0, net); d.plat(p([[-9, -6], [8, -6], [8, 7], [-9, 7]]), 1);
      d.ecrire(13, 17, "€", 3);
      // Rebord et coutures de la poche
      d.forme(poly([[10, 31], [39, 31], [39, 39], [25, 46], [10, 39]]), 1, net);
      for (let x = 13; x < 37; x += 3) d.trait([[x, 33], [x + 1, 33]], 3);
      for (const y of [36, 38]) { d.pt(12, y, 3); d.pt(37, y, 3); } for (let k = 2; k < 12; k += 3) { d.pt(12 + k, 39 + k * .42, 3); d.pt(37 - k, 39 + k * .42, 3); }
      // Quatre doigts devant, pouce dessous
      d.forme(tube([[37, 19, 2.2], [32, 24, 2], [25, 25, 1.7]]), 3, net);
      for (const [y, x, z] of [[5, 21, 9], [9, 19, 13], [13, 20, 17], [17, 23, 21]]) d.forme(tube([[37, y + 1, 2], [29, y + .5, 2], [x, z, 1.5]]), 3, net);
      d.forme(courbe([[35, 3], [43, 4], [45, 12], [43, 21], [36, 21], [34, 12]]), 3, { omb: 2 });
      d.forme(rect(42, 2, 6, 21), 0, net); for (const y of [4, 9, 14, 19]) d.plat(rect(43, y, 4, 2), 3);
    },
    // Motivation de la décision : voir ci-dessous.
    veto(d) {
      d.forme(poly([[1, 29], [44, 25], [47, 44], [4, 47]]), 3, net);
      const L = (x, y, traits) => { for (const t of traits) for (const i of [0, 1, 2]) d.trait(t.map(([a, b]) => [x + a + i, y + b]), 1); };
      const N = [[[0, 0], [0, 12]], [[0, 0], [7, 12]], [[7, 0], [7, 12]]];
      L(6, 32, N); L(20, 30, [[[0, 0], [0, 12]], [[7, 0], [7, 12]], [[0, 0], [7, 0]], [[0, 1], [7, 1]], [[0, 11], [7, 11]], [[0, 12], [7, 12]]]); L(33, 29, N);
      const m = p => poly(tourne(26, 14, 14, p));
      d.forme(m([[-15, 6], [15, 6], [15, 14], [-15, 14]]), 2, { omb: 2, lum: 2 }); d.forme(m([[-16, 13], [16, 13], [16, 16], [-16, 16]]), 0, net);
      d.forme(m([[-3, -4], [3, -4], [5, 7], [-5, 7]]), 1, net);
      // Le poing et sa manchette
      d.forme(tube([[42, 2, 6], [48, -4, 7]]), 1, { omb: 2, lum: 1 }); d.forme(poly([[36, -1], [40, -3], [46, 7], [41, 10]]), 3, net);
      d.forme(courbe([[20, 4], [28, -1], [38, 1], [41, 9], [34, 16], [22, 15]]), 3, { omb: 2 });
      for (const [x, y] of [[21, 5], [20, 9], [21, 13], [23, 17]]) d.forme(tube([[x + 9, y + 1, 2], [x, y, 2]]), 3, net);
      d.forme(tube([[34, 6, 2.4], [28, 1, 2.4], [22, 0, 2]]), 3, net);
      for (const [x, y] of [[3, 23], [6, 26], [43, 21], [45, 23], [1, 26]]) d.pt(x, y, 1);
    },
    // Itinéraire conseillé vers le visage de l'expéditeur.
    deviation(d) {
      d.forme(rect(22, 17, 4, 31), 2, net); d.forme(ell(24, 47, 8, 2), 1, net);
      d.forme(poly([[0, 11], [8, 1], [8, 4], [47, 4], [47, 19], [8, 19], [8, 22]]), 3, { omb: 1 });
      d.trait([[9, 6], [45, 6]], 1); d.trait([[9, 16], [45, 16]], 1); d.ecrire(10, 9, "DEVIATION", 0);
      const f = tube([[46, 26, 2], [30, 26, 2.6], [12, 26, 3], [5, 32, 3.4], [8, 38, 4], [15, 39, 4]]); d.forme(f, 3, { omb: 1 });
      for (const [x, y, r] of [[38, 26, 3], [29, 25, 3], [20, 26, 4], [10, 27, 4], [5, 33, 4], [8, 39, 4]]) d.forme(ell(x, y, r), 3, { omb: 1 });
      d.forme(poly([[12, 30], [18, 29], [23, 35], [15, 36]]), 1, net); d.forme(poly([[12, 47], [18, 47], [23, 42], [15, 41]]), 1, net);
      d.forme(courbe([[14, 34], [28, 32], [38, 33], [46, 39], [38, 45], [28, 45], [14, 43]]), 2, { omb: 3, lum: 2 });
      d.forme(rect(13, 33, 4, 11), 1, net);
      d.oeil(32, 36, 3.4, 3.4, 30, 36, .5); d.oeil(39, 37, 3, 3.4, 37, 37, .5); d.forme(ell(36, 42, 3, 1.4), 0, net); d.trait([[28, 31], [33, 32]]);
    },
    // Consentement éclairé, à raison d'un quart de tour par minute.
    mainforcee(d) {
      carte(d, 7, 8, 9, 12, -25); carte(d, 42, 9, 8, 12, 25);
      d.forme(rect(17, 30, 12, 13), 3, { omb: 1 });
      for (const t of [[[17, 21, 3], [11, 13, 3], [12, 7, 3]], [[21, 20, 3], [19, 9, 3], [19, 3, 3]], [[25, 20, 3], [27, 9, 3], [27, 4, 3]], [[29, 21, 3], [34, 14, 3], [33, 8, 3]]]) d.forme(tube(t), 3, { omb: 1 });
      for (const [x, y] of [[12, 5], [19, 1], [27, 2], [33, 6]]) d.plat(rect(x - 1, y, 3, 2), 2);
      d.forme(courbe([[13, 20], [23, 17], [33, 20], [30, 27], [30, 34], [16, 34], [16, 27]]), 3, { omb: 2 });
      d.pli([[17, 27], [20, 29], [17, 31]], 1); d.pli([[28, 26], [25, 28], [28, 31]], 1); d.pli([[19, 23], [23, 24], [27, 23]], 1);
      d.tige([[30, 32], [46, 32]]); d.forme(rect(38, 28, 5, 9), 2, { omb: 1 }); d.forme(rect(44, 23, 3, 19), 1, net);
      d.forme(poly([[2, 23], [16, 23], [16, 36], [14, 47], [2, 47]]), 1, { omb: 2, lum: 2 }); d.forme(rect(13, 22, 5, 14), 2, net);
      d.forme(poly([[30, 23], [37, 23], [37, 47], [30, 47]]), 1, { omb: 2, lum: 1 }); d.forme(rect(28, 22, 5, 14), 2, net);
      for (const y of [25, 28, 31, 34]) { d.trait([[14, y], [16, y]]); d.trait([[29, y], [31, y]]); }
      d.forme(rect(1, 41, 40, 6), 1, { omb: 1, lum: 1 }); d.plat(ell(7, 44, 1), 0); d.plat(ell(35, 44, 1), 0);
    },
    // Trois cartes neuves, dorées à point.
    donne(d) {
      carte(d, 11, 14, 12, 19, -20); carte(d, 36, 14, 12, 19, 20); carte(d, 24, 11, 13, 21, 0);
      d.pli([[2, 26], [0, 22], [3, 19]]);
      d.forme(courbe([[4, 26], [9, 23], [38, 23], [43, 26], [44, 43], [40, 45], [7, 45], [3, 43]]), 2, { omb: 4, lum: 3 });
      d.forme(rect(9, 24, 30, 4), 0, net); d.trait([[10, 27], [37, 27]], 1);
      d.forme(rect(43, 28, 3, 13), 0, net); d.forme(rect(42, 36, 6, 5), 1, net);
      d.forme(rect(7, 45, 7, 3), 0, net); d.forme(rect(33, 45, 7, 3), 0, net);
      d.oeil(16, 34, 4, 4, 17, 32, .5); d.oeil(30, 34, 4, 4, 29, 32, .5);
      d.plat(rect(18, 40, 12, 3), 0); d.tampon(18, 40, [" 33 33 33 33", " 33 33 33 33"].map(l => l.slice(0, 12)));
      d.trait([[12, 28], [20, 30]]); d.trait([[34, 28], [26, 30]]);
    },
    // Les réservistes de la résidence des Glycines.
    renforts(d) {
      for (const [a, b] of [[4, 18], [15, 21], [32, 26], [43, 29]]) { d.trait([[a, 13], [b, 28]]); }
      d.forme(courbe([[2, 14], [5, 5], [14, 0], [33, 0], [42, 5], [45, 14], [38, 11], [31, 14], [24, 11], [17, 14], [10, 11]]), 2, { omb: 3, lum: 2 });
      d.forme(courbe([[17, 13], [18, 5], [23, 0], [29, 5], [31, 13], [24, 10]]), 3, net);
      d.forme(tube([[20, 39, 1.8], [16, 44, 1.6]]), 3, net); d.forme(tube([[27, 39, 1.8], [32, 43, 1.6]]), 3, net); d.forme(ell(14, 45, 3.4, 1.8), 0, net); d.forme(ell(35, 44, 3.4, 1.8), 0, net); d.trait([[12, 45], [15, 45]], 1); d.trait([[33, 44], [36, 44]], 1);
      d.forme(tube([[29, 32, 2.2], [38, 29, 2.2]]), 1, net);
      d.forme(courbe([[18, 30], [29, 30], [34, 40], [24, 42], [13, 40]]), 1, { omb: 1, lum: 1 }); for (const [x, y] of [[20, 35], [26, 37], [30, 38]]) d.tampon(x - 1, y - 1, [" 3 ", "323", " 3 "]);
      // Rouleau à pâtisserie
      d.forme(poly(tourne(41, 26, 20, [[-1, -12], [1, -12], [1, 11], [-1, 11]])), 1, net); d.forme(poly(tourne(41, 26, 20, [[-3, -9], [3, -9], [3, 6], [-3, 6]])), 3, { omb: 2 }); d.forme(ell(39, 30, 2.6), 3, net);
      d.forme(tube([[18, 32, 2.2], [9, 32, 2.2]]), 1, net); d.trait([[5, 37], [7, 31]]); d.trait([[11, 37], [9, 31]]); d.forme(ell(8, 31, 2.2), 3, net); d.forme(rect(2, 36, 11, 8), 2, { omb: 2 }); d.plat(rect(6, 37, 3, 2), 3);
      for (const [x, y] of [[17, 23], [19, 19], [24, 17], [29, 19], [31, 23]]) d.forme(ell(x, y, 3), 3, { omb: 1 });
      d.forme(ell(24, 25, 7, 6), 3, { omb: 1 }); d.plat(rect(20, 19, 9, 2), 3);
      d.forme(ell(21, 24, 2.6), 3, net); d.forme(ell(28, 24, 2.6), 3, net); d.pt(21, 24, 0); d.pt(28, 24, 0); d.trait([[18, 20], [23, 22]]); d.trait([[31, 20], [26, 22]]);
      d.tampon(21, 28, ["0000000", "0303030", " 00000 "]);
    },
    // Joyeux anniversaire, Didier. On t'a attendu pour rien.
    ambiance(d) {
      const f = [[24, 38], [19, 41], [28, 43], [22, 47]]; for (const k of [-1, 1]) d.pli(f.map(([x, y]) => [x + k, y])); d.pli(f, 3);
      d.forme(poly([[24, 34], [29, 40], [19, 40]]), 1, net);
      d.forme(ell(24, 23, 15, 13.5), 2, { omb: 4, lum: 0 });
      d.plat(ell(13, 17, 1.6, 3.4, 30), 3); d.plat(rect(12, 23, 2, 2), 3);
      d.oeil(19, 23, 4, 4, 19, 25, .5); d.oeil(30, 23, 4, 4, 29, 25, .5);
      for (const k of [0, 1]) { d.trait([[14, 19 + k], [21, 16 + k]]); d.trait([[35, 19 + k], [28, 16 + k]]); }
      d.pli([[18, 33], [20, 31], [24, 30], [28, 31], [30, 33]]); d.trait([[21, 30], [27, 30]]);
      d.forme(poly([[33, 27], [35, 32], [33, 34], [31, 32]]), 3, net);
      // Le chapeau, posé de travers
      d.forme(poly([[20, 9], [32, 0], [37, 13]]), 3, net); d.trait([[25, 7], [28, 10]], 1); d.trait([[26, 6], [30, 10]], 1); d.trait([[30, 4], [34, 11]], 1); d.trait([[30, 3], [35, 11]], 1);
      d.forme(tube([[19, 9, 1.3], [28, 10, 1.3], [38, 14, 1.3]]), 1, net); d.forme(ell(33, 2, 2.4), 1, { omb: 0, lum: 1 });
      for (const [x, y] of [[4, 40], [12, 45], [38, 44], [43, 38]]) { d.plat(rect(x - 1, y - 1, 4, 4), 0); d.plat(rect(x, y, 2, 2), x % 2 ? 3 : 2); }
    },
    // La carrière commence au fond.
    fouille(d) {
      d.forme(tube([[19, 28, 3.4], [15, 18, 3.4], [21, 9, 3]]), 1, { omb: 1, lum: 1 }); d.forme(tube([[28, 28, 3.4], [34, 19, 3.4], [33, 9, 3]]), 1, { omb: 1, lum: 1 });
      d.forme(rect(19, 5, 6, 4), 3, net); d.forme(rect(30, 6, 6, 4), 3, net);
      d.forme(courbe([[18, 6], [25, 7], [26, 2], [20, 0], [12, 1], [12, 4]]), 0, net); d.trait([[14, 2], [21, 2]], 1); d.forme(courbe([[30, 7], [37, 7], [44, 5], [44, 1], [36, 1], [30, 2]]), 0, net); d.trait([[34, 3], [41, 3]], 1);
      d.forme(poly([[5, 24], [42, 24], [38, 47], [9, 47]]), 2, { omb: 4, lum: 2 });
      for (const x of [13, 19, 25, 31]) d.trait([[x, 30], [x + (24 - x) * .15, 44]]);
      for (const x of [14, 20, 26, 32]) d.trait([[x, 30], [x + (24 - x) * .15, 44]], 3);
      d.forme(ell(23.5, 25, 20, 3.4), 2, { omb: 0, lum: 1 }); d.plat(ell(23.5, 25, 16, 1.8), 0);
      d.forme(tube([[19, 27, 3.4], [18, 23, 3.4]]), 1, { omb: 0, trait: false }); d.forme(tube([[28, 27, 3.4], [30, 23, 3.4]]), 1, { omb: 0, trait: false });
      // Arête, et peau de banane sur le rebord
      d.tige([[3, 8], [8, 19]]); for (const k of [0, 1, 2]) d.tige([[2 + k * 2, 13 + k * 2], [7 + k * 1.2, 10 + k * 2.4]]); d.forme(poly([[0, 7], [3, 2], [7, 6], [4, 9]]), 3, net); d.pt(3, 6, 0);
      carte(d, 42, 16, 8, 11, 20);
      d.forme(tube([[7, 24, 1.8], [5, 30, 1.8], [6, 35, 1]]), 3, net); d.forme(tube([[8, 24, 1.8], [11, 29, 1.8], [10, 33, 1]]), 3, net); d.forme(ell(8, 23, 2.4, 1.8), 3, net);
    },
    // Le plan social, sans la partie sociale.
    menage(d) {
      d.forme(tube([[45, 1, 1.7], [31, 22, 1.7]]), 1, { omb: 0, lum: 1 });
      const bonhomme = (x, y, a, t) => {
        const p = pts => tube(tourne(x, y, a, pts).map(q => [...q, 1.2]));
        for (const m of [[[0, 3], [-3, 8]], [[0, 3], [4, 7]], [[0, -1], [-6, -4]], [[0, -1], [6, -3]]]) d.forme(p(m), 3, net);
        d.forme(tube(tourne(x, y, a, [[0, -1], [0, 3]]).map(q => [...q, 2.6])), t, net);
        const [h, k] = tourne(x, y, a, [[0, -6]])[0]; d.forme(ell(h, k, 4), 3, net); d.pt(h - 1, k - 1, 0); d.pt(h + 2, k - 1, 0); d.plat(rect(Math.round(h), Math.round(k) + 1, 2, 2), 0);
      };
      bonhomme(8, 36, -35, 1); bonhomme(18, 13, -20, 2); bonhomme(6, 17, -60, 1);
      d.forme(courbe([[27, 19], [35, 24], [41, 37], [39, 47], [28, 45], [14, 46], [18, 33]]), 2, { omb: 4, lum: 3 });
      for (const [a, b] of [[[27, 26], [18, 44]], [[29, 27], [24, 45]], [[31, 27], [30, 45]], [[33, 27], [36, 45]]]) d.trait([a, b]);
      d.forme(poly([[24, 20], [28, 15], [38, 21], [36, 27]]), 1, { omb: 0, lum: 1 }); d.trait([[26, 20], [35, 25]], 3);
      for (const [x, y, r] of [[8, 46, 3], [14, 44, 3], [43, 45, 3]]) d.forme(ell(x, y, r), 3, { omb: 1 });
    },
    // Lever de rideau sur des troupes parfaitement invisibles.
    fumee(d) {
      d.plat(rect(6, 6, 36, 40), 0);
      const pan = courbe([[1, 5], [17, 5], [16, 17], [10, 27], [7, 31], [10, 38], [12, 46], [1, 46]]);
      for (const f of [m => m, miroir]) d.forme(f(pan), 1, { omb: 2, lum: 1 });
      for (const s of [0, 1]) for (const l of [[[5, 9], [4, 28]], [[9, 9], [6, 28]], [[13, 9], [8, 27]], [[5, 34], [5, 45]], [[7, 34], [9, 45]]]) d.trait(l.map(([x, y]) => [s ? 47 - x : x, y]));
      for (const x of [5, 42]) d.forme(ell(x, 31, 5, 2.4), 3, { omb: 1 });
      // La fumée déborde de la scène
      for (const [x, y, r] of [[24, 14, 5], [17, 20, 5], [31, 19, 6], [24, 23, 8], [14, 29, 6], [34, 29, 6], [24, 32, 9], [8, 41, 6], [40, 41, 6], [17, 39, 7], [31, 39, 7], [24, 43, 6]]) d.forme(ell(x, y, r), 3, { omb: 3 });
      d.plat(union(ell(24, 30, 9, 8), ell(17, 37, 5), ell(31, 37, 5), ell(24, 40, 7, 5), ell(24, 23, 6, 5)), 3);
      d.pli([[13, 27], [16, 25], [18, 28], [16, 30]], 1); d.pli([[30, 20], [33, 18], [35, 21]], 1); d.pli([[15, 41], [18, 38], [21, 41], [19, 43]], 1); d.pli([[30, 42], [33, 39], [36, 42]], 1); d.pli([[21, 17], [24, 14], [26, 17]], 1);
      d.forme(courbe([[15, 30], [24, 27], [33, 30], [33, 34], [24, 36], [15, 34]]), 0, net);
      d.oeil(20, 31, 3, 3, 21, 31, .5); d.oeil(28, 31, 3, 3, 29, 31, .5);
      d.forme(poly([[1, 1], [46, 1], [46, 8], [40, 11], [34, 8], [29, 11], [24, 8], [18, 11], [13, 8], [7, 11], [1, 8]]), 2, { omb: 1, lum: 2 });
    },
  };
};
