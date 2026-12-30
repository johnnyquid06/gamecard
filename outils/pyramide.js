// La pyramide du fonsdé, emblème du jeu, 48 x 48. Sert au logo, à l'onglet, à l'écran de fin (outils/logo.js) et au dos des cartes (outils/dessiner.js).
// pyramide(ferme) rend 48 lignes : . vide, # noir, o crème, y or, a orange, r brique, g vert foncé, v vert clair, s fumée. ferme = l'oeil a lâché.
const T = 48;
function pyramide(ferme) {
  const g = Array.from({ length: T }, () => Array(T).fill("."));
  const px = (x, y, c) => { if (x >= 0 && y >= 0 && x < T && y < T) g[y][x] = c; };
  // Une forme : contour noir d'un pixel, puis la couleur donnée par teinte(x, y).
  const forme = (f, teinte) => {
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (!f(x, y) && (f(x - 1, y) || f(x + 1, y) || f(x, y - 1) || f(x, y + 1))) px(x, y, "#");
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (f(x, y)) px(x, y, teinte(x, y));
  };
  const tampon = (x0, y0, l) => l.forEach((t, y) => [...t].forEach((c, x) => { if (c !== " ") px(x0 + x, y0 + y, c); }));
  const C = 21.5, demi = (y) => 20 - (y - 8) * .56;

  // Anneau, puis le corps, pointe en bas.
  forme((x, y) => { const d = Math.hypot(x - C, y - 4); return d < 4 && d > 1.6; }, (x, y) => (x + y < 25 ? "o" : "a"));
  forme((x, y) => y >= 8 && y <= 43 && Math.abs(x - C) <= demi(y), (x, y) => {
    const d = x - C, b = demi(y);
    if (y === 8 || d < 1.6 - b) return "o";
    return d > b - 4 || (d > b - 6 && (x + y) % 2) ? "a" : "y";
  });

  // L'oeil : paupière lourde, blanc injecté de sang, cerne.
  const oeil = ferme ? [
    "      ##########      ",
    "   ###aaaaaaaaaa###   ",
    " ##aaaaaaaaaaaaaaaa## ",
    "#aaaaaaaaaaaaaaaaaaaa#",
    "#aaaaaaaaaaaaaaaaaaaa#",
    "##aaaaaaaaaaaaaaaaaa##",
    " ####aaaaaaaaaaaa#### ",
    "  # ############## #  ",
    "    #  ########  #    ",
    "      #   ##   #      ",
    "    rr          rr    ",
    "      rrrrrrrrrr      ",
  ] : [
    "      ##########      ",
    "   ###aaaaaaaaaa###   ",
    " ##aaaaaaaaaaaaaaaa## ",
    "#aaaaaaaaaaaaaaaaaaaa#",
    "######################",
    "#rroorr########roorro#",
    " #oorroo######oorroo# ",
    "  ##oorr#####orroo##  ",
    "    ##oorr##rroo##    ",
    "      ##########      ",
    "    rr          rr    ",
    "      rrrrrrrrrr      ",
  ];
  tampon(11, 11, oeil);

  // Le sourire et le joint, qui sort à droite.
  tampon(16, 27, ["#", "##", " ###", "   #####"]);
  const a = [24, 30], b = [40, 27];
  forme((x, y) => {
    const t = (x - a[0]) / (b[0] - a[0]), e = 1 + t * .9;
    return t >= 0 && t <= 1 && Math.abs(y - (a[1] + (b[1] - a[1]) * t)) <= e;
  }, (x) => (x > 38 ? "r" : x > 36 ? "a" : x < 28 ? "a" : "o"));

  // La fumée monte à droite.
  tampon(39, 8, [
    "    ss  ",
    "   s  s ",
    "      s ",
    "     ss ",
    "    ss  ",
    "   ss   ",
    "   ss   ",
    "    ss  ",
    "     ss ",
    "     ss ",
    "    ss  ",
    "   ss   ",
    "   s    ",
    "  ss    ",
    "  s     ",
  ]);

  // La feuille, en bas à gauche : moitié gauche et nervure, l'autre moitié en miroir.
  const feuille = [
    ".......v", "......vv", "......vv", ".v....vv", ".vv...vv", "..vv..vv", "..vvv.vv", "...vv.vv",
    "v...vv.v", "vvv..vvv", ".vvvvvvv", "...vvvvv", ".....vvv", "..vvvv.v", ".vvv...v", ".......v",
  ];
  forme((x, y) => { const l = feuille[y - 30]; return !!l && x >= 0 && x < 15 && l[x < 8 ? x : 14 - x] === "v"; }, (x) => (x < 8 ? "v" : "g"));
  return g.map((l) => l.join(""));
}
// En quatre teintes, pour le dos des cartes.
const TEINTE = { ".": ".", "#": "0", r: "1", g: "1", a: "1", y: "2", v: "2", o: "3", s: "3" };
module.exports = { pyramide, dos: () => pyramide(false).map((l) => [...l].map((c) => TEINTE[c]).join("")) };
