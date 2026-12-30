// Animations d'attaque et d'effet. D'abord les données (à régler ici), puis le code qui les dessine.
// Une ligne = id de cartes.js : [animation, réglages]. Sans ligne, l'écran prend une animation par défaut.
// Animations de base :
//   coup (choc sur la cible), griffe (entailles), laser, tir (objets lancés), explosion, foudre (tombe du ciel), onde (cris),
//   pluie (objets qui tombent), aura (objets qui montent, ou descendent), tourbillon, tampon (mot ou dessin écrasé sur la cible),
//   charge (le dessin de la carte fonce sur la cible).
// Animations propres à une carte : trounoir, table, envers, projecteurs.
// Réglages : couleur (COULEURS), taille (1 = normal), nombre, forme (FORMES), mot (tampon),
//   retour (tir : de la cible vers la carte), croise (tir : dans les deux sens), sens: -1 (aura : vers le bas).

// L'attaque d'une unité, ou l'effet d'une magie.
const ANIM_CARTES = {
  // Unités
  dragon:      ["laser", { couleur: "feu", taille: 2 }],
  colosse:     ["tampon", { couleur: "or", taille: 2, mot: "49.3" }],
  champion:    ["coup", { couleur: "sang", nombre: 3 }],
  veteran:     ["tir", { couleur: "vert", nombre: 3, taille: 2, forme: "bouteille" }],
  rempart:     ["tampon", { couleur: "gris", taille: 1.5, mot: "FERMÉ" }],
  capitaine:   ["onde", { couleur: "gris", nombre: 6, taille: 1.3 }],
  guerisseur:  ["tir", { couleur: "bleu", taille: 3, forme: "gant" }],
  archer:      ["tir", { couleur: "gris", nombre: 2, taille: 2, forme: "fleche" }],
  bandit:      ["tir", { couleur: "feu", nombre: 8, forme: "balle" }],
  argile:      ["charge", { couleur: "vert" }],
  eclaireur:   ["tir", { couleur: "gris", nombre: 4, taille: 2, forme: "bulle" }],
  recruteur:   ["tir", { couleur: "gris", nombre: 5, forme: "papier" }],
  sauveur:     ["foudre", { couleur: "or", taille: 1.5 }],
  vengeur:     ["griffe", { couleur: "sang", nombre: 4, taille: 1.2 }],
  cavalier:    ["charge", { couleur: "feu" }],
  duelliste:   ["onde", { couleur: "sang", nombre: 5, taille: 1.2 }],
  rescape:     ["tir", { couleur: "vert", nombre: 4, taille: 2, forme: "seringue" }],
  spectre:     ["tir", { couleur: "rose", nombre: 3, taille: 2, forme: "coeur" }],
  faufileur:   ["tir", { couleur: "vert", nombre: 5, taille: 1.5, forme: "billet" }],
  doublelame:  ["griffe", { couleur: "gris", nombre: 2, taille: 1.4 }],
  brute:       ["coup", { couleur: "feu", taille: 2 }],
  dragonnet:   ["laser", { couleur: "or", taille: 0.7 }],
  char:        ["charge", { couleur: "gris", taille: 1.6 }],
  comete:      ["pluie", { couleur: "rose", nombre: 9, taille: 2, forme: "coeur" }],
  fonceur:     ["charge", { couleur: "or", taille: 0.8 }],
  tyran:       ["tampon", { couleur: "sang", taille: 1.4, mot: "INTERDIT" }],
  devoreur:    ["tir", { couleur: "or", nombre: 9, forme: "piece", retour: true }],
  meute:       ["charge", { couleur: "feu", nombre: 4, taille: 0.5 }],
  increvable:  ["tampon", { couleur: "bleu", taille: 1.4, mot: "NON-LIEU" }],
  artificier:  ["explosion", { couleur: "feu", nombre: 3, taille: 1.4 }],
  archiviste:  ["tir", { couleur: "gris", nombre: 4, taille: 2, forme: "os" }],
  tisseuse:    ["tourbillon", { couleur: "gris", nombre: 26 }],
  devaluateur: ["griffe", { couleur: "sang", nombre: 1, taille: 2 }],
  idole:       ["tampon", { couleur: "rose", taille: 1.8, mot: "-20%" }],
  chiffonnier: ["tir", { couleur: "gris", nombre: 2, taille: 3, forme: "crane" }],
  meneur:      ["onde", { couleur: "magie", nombre: 7, taille: 1.4 }],
  gardien:     ["tir", { couleur: "feu", nombre: 12, forme: "balle" }],
  dresseur:    ["griffe", { couleur: "or", nombre: 1, taille: 1.6 }],
  rival:       ["tir", { couleur: "gris", nombre: 3, taille: 2, forme: "balle" }],
  chasseur:    ["tir", { couleur: "feu", nombre: 9, forme: "balle" }],
  erudit:      ["tir", { couleur: "bleu", nombre: 5, taille: 2, forme: "goutte" }],
  gifleur:     ["tir", { couleur: "feu", nombre: 2, taille: 4, forme: "gant" }],
  stratege:    ["tir", { couleur: "gris", taille: 4, forme: "slip" }],
  revenante:   ["tir", { couleur: "rose", nombre: 5, taille: 2, forme: "brise" }],
  mage:        ["tir", { couleur: "magie", nombre: 3, taille: 2, forme: "zzz" }],
  bouffon:     ["coup", { couleur: "rose", nombre: 2, taille: 1.2 }],
  vibecoder:   ["tampon", { couleur: "vert", taille: 2, mot: "BUG" }],
  saboteur:    ["coup", { couleur: "gris", nombre: 2 }],
  indic:       ["tir", { couleur: "gris", nombre: 3, taille: 2, forme: "bulle" }],
  entremetteur: ["coup", { couleur: "rose", taille: 1.3 }],
  croupier:    ["tir", { couleur: "or", nombre: 5, taille: 2, forme: "piece" }],
  parieur:     ["charge", { couleur: "or" }],
  mascotte:    ["tir", { couleur: "vert", nombre: 4, taille: 2, forme: "trefle" }],
  armurier:    ["explosion", { couleur: "feu", taille: 1.4 }],
  portemanteau: ["charge", { couleur: "feu", taille: 1.4 }],
  recycleur:   ["tir", { couleur: "gris", nombre: 5, taille: 2, forme: "balle" }],
  vendeur:     ["tir", { couleur: "or", nombre: 5, taille: 2, forme: "papier" }],
  podcasteur:  ["onde", { couleur: "sang", nombre: 9, taille: 1.6 }],
  plagiaire:   ["tampon", { couleur: "gris", taille: 1.8, mot: "COPIE" }],
  archimage:   ["laser", { couleur: "magie", taille: 1.6 }],
  cacheur:     ["tir", { couleur: "or", nombre: 1, taille: 4, forme: "papier" }],
  voyeur:      ["tir", { couleur: "or", nombre: 3, taille: 2, forme: "viseur" }],
  disciple:    ["tir", { couleur: "or", nombre: 2, taille: 1.5, forme: "piece" }],
  fauve:       ["griffe", { couleur: "sang", nombre: 3, taille: 0.7 }],

  // Magies
  trait:       ["tir", { couleur: "magie", nombre: 5, taille: 2, forme: "fleche" }],
  etude:       ["pluie", { couleur: "bleu", nombre: 6, taille: 2, forme: "papier" }],
  tempete:     ["tourbillon", { couleur: "gris", nombre: 34, taille: 1.2 }],
  chantage:    ["tir", { couleur: "sang", nombre: 1, taille: 4, forme: "papier" }],
  miroir:      ["laser", { couleur: "bleu", taille: 1.2 }],
  foudre:      ["foudre", { couleur: "or", nombre: 2, taille: 1.6 }],
  trounoir:    ["trounoir", { couleur: "magie" }],
  bourrasque:  ["tourbillon", { couleur: "bleu", nombre: 40, taille: 1.3 }],
  mains:       ["tir", { couleur: "magie", nombre: 5, taille: 2, forme: "carte", croise: true }],
  decks:       ["tir", { couleur: "bleu", nombre: 12, taille: 2, forme: "carte", croise: true }],
  resurrection: ["aura", { couleur: "vert", nombre: 7, taille: 2, forme: "crane" }],
  appel:       ["onde", { couleur: "bleu", nombre: 6, taille: 1.4 }],
  revive:      ["aura", { couleur: "rose", nombre: 9, taille: 2, forme: "coeur" }],
  stop:        ["tampon", { couleur: "sang", taille: 3, mot: "TA GUEULE" }],
  esquive:     ["tampon", { couleur: "bleu", taille: 2, mot: "RATÉ" }],
  embuscade:   ["griffe", { couleur: "magie", nombre: 5, taille: 1.4 }],
  contresort:  ["tampon", { couleur: "magie", taille: 2.5, mot: "NON" }],
  banniere:    ["aura", { couleur: "or", nombre: 6, taille: 1.5, forme: "haut" }],
  siege:       ["pluie", { couleur: "gris", nombre: 4, taille: 2.5, forme: "balle" }],
  epee:        ["tampon", { couleur: "gris", taille: 3, forme: "epee" }],
  rouille:     ["aura", { couleur: "feu", nombre: 10, taille: 1.5, forme: "goutte", sens: -1 }],
  braquage:    ["tir", { couleur: "or", nombre: 10, taille: 1.5, forme: "piece", retour: true }],
  festin:      ["pluie", { couleur: "feu", nombre: 7, taille: 2, forme: "viande" }],
  addition:    ["tampon", { couleur: "or", taille: 2.5, mot: "TTC" }],
  tropplein:   ["pluie", { couleur: "magie", nombre: 12, taille: 2, forme: "carte" }],
  sang:        ["aura", { couleur: "sang", nombre: 9, taille: 2, forme: "goutte" }],
  grigri:      ["tampon", { couleur: "vert", taille: 3, forme: "trefle" }],
  lunette:     ["tampon", { couleur: "sang", taille: 3, forme: "viseur" }],
  carabine:    ["tir", { couleur: "feu", nombre: 2, taille: 2, forme: "balle" }],
  pillage:     ["tir", { couleur: "magie", nombre: 5, taille: 2, forme: "carte", retour: true }],
  nivellement: ["tampon", { couleur: "gris", taille: 2, mot: "3/3" }],
  partage:     ["tir", { couleur: "or", nombre: 7, taille: 1.5, forme: "piece", croise: true }],
  surchauffe:  ["aura", { couleur: "feu", nombre: 14, taille: 2, forme: "flamme" }],
  envers:      ["envers", { couleur: "magie" }],
  table:       ["table", { couleur: "magie" }],
  frayeur:     ["tampon", { couleur: "magie", taille: 2.5, mot: "BOUH" }],
  casting:     ["tampon", { couleur: "or", taille: 1.5, mot: "SUIVANT" }],
  averse:      ["pluie", { couleur: "bleu", nombre: 10, taille: 2, forme: "carte" }],
  treve:       ["tampon", { couleur: "bleu", taille: 2, mot: "PAUSE" }],
  projecteurs: ["projecteurs", { couleur: "or" }],
  mobilisation: ["onde", { couleur: "or", nombre: 6 }],
  charme:      ["tir", { couleur: "rose", nombre: 7, taille: 2, forme: "coeur" }],
  derniere:    ["pluie", { couleur: "or", nombre: 14, taille: 2, forme: "etoile" }],
  taxe:        ["tampon", { couleur: "or", taille: 2.5, mot: "TAXE" }],
  tirelaine:   ["tir", { couleur: "magie", nombre: 3, taille: 2, forme: "carte", retour: true }],
  veto:        ["tampon", { couleur: "sang", taille: 3, mot: "VETO" }],
  deviation:   ["tir", { couleur: "or", nombre: 4, taille: 2, forme: "fleche", croise: true }],
  mainforcee:  ["tir", { couleur: "magie", taille: 5, forme: "gant" }],
  donne:       ["tourbillon", { couleur: "magie", nombre: 14, taille: 1.3, forme: "carte" }],
  cadeau:      ["tir", { couleur: "vert", taille: 4, forme: "cadeau" }],
  renforts:    ["aura", { couleur: "or", nombre: 9, taille: 2, forme: "haut" }],
  ambiance:    ["aura", { couleur: "vert", nombre: 5, taille: 2, forme: "nuage", sens: -1 }],
  fouille:     ["tir", { couleur: "gris", nombre: 3, taille: 2, forme: "crane", retour: true }],
  menage:      ["tourbillon", { couleur: "gris", nombre: 44, taille: 1.1 }],
  fumee:       ["aura", { couleur: "gris", nombre: 7, taille: 3, forme: "nuage" }],
  rideau:      ["aura", { couleur: "vert", nombre: 9, taille: 2, forme: "trefle" }],
  casque:      ["tampon", { couleur: "gris", taille: 3, forme: "bouclier" }],
  doublons:    ["tir", { couleur: "feu", nombre: 2, taille: 4, forme: "gant" }],
  roulette:    ["tampon", { couleur: "magie", taille: 2, mot: "VIRÉ" }],
  jackpot:     ["pluie", { couleur: "or", nombre: 12, taille: 2, forme: "piece" }],
  bookmaker:   ["tampon", { couleur: "sang", taille: 1.6, mot: "PARI" }],
};

// L'effet d'une unité (arrivée, flip, mort, début de tour), quand il ne ressemble pas à son attaque.
const ANIM_EFFETS = {
  champion:    ["tir", { couleur: "or", nombre: 2, taille: 1.5, forme: "piece", retour: true }],
  capitaine:   ["aura", { couleur: "gris", nombre: 7, taille: 1.5, forme: "haut" }],
  guerisseur:  ["aura", { couleur: "vert", nombre: 5, taille: 1.5, forme: "croix" }],
  eclaireur:   ["pluie", { couleur: "gris", nombre: 4, taille: 2, forme: "bulle" }],
  recruteur:   ["pluie", { couleur: "gris", nombre: 7, taille: 1.5, forme: "papier" }],
  rescape:     ["explosion", { couleur: "vert", nombre: 3, taille: 1.2 }],
  char:        ["aura", { couleur: "gris", nombre: 5, taille: 2, forme: "nuage" }],
  artificier:  ["explosion", { couleur: "feu", nombre: 4, taille: 2 }],
  archiviste:  ["tir", { couleur: "gris", nombre: 4, taille: 2, forme: "crane", retour: true }],
  tisseuse:    ["tampon", { couleur: "gris", taille: 1.6, mot: "RÉUNION" }],
  devaluateur: ["tampon", { couleur: "sang", taille: 2, mot: "1/2" }],
  idole:       ["tir", { couleur: "rose", nombre: 6, taille: 2, forme: "coeur" }],
  chiffonnier: ["tir", { couleur: "gris", nombre: 1, taille: 3, forme: "crane", retour: true }],
  meneur:      ["aura", { couleur: "or", nombre: 7, taille: 1.5, forme: "piece" }],
  gardien:     ["tampon", { couleur: "gris", taille: 3, forme: "bouclier" }],
  rival:       ["tampon", { couleur: "or", taille: 1.8, mot: "GAGNÉ" }],
  chasseur:    ["pluie", { couleur: "vert", nombre: 4, taille: 2, forme: "carte" }],
  erudit:      ["pluie", { couleur: "or", nombre: 9, taille: 1.5, forme: "piece" }],
  gifleur:     ["tir", { couleur: "feu", nombre: 1, taille: 5, forme: "gant" }],
  saboteur:    ["tampon", { couleur: "gris", taille: 1.6, mot: "FISSURE" }],
  indic:       ["projecteurs", { couleur: "or" }],
  entremetteur: ["aura", { couleur: "rose", nombre: 8, taille: 2, forme: "billet" }],
  croupier:    ["pluie", { couleur: "or", nombre: 8, taille: 2, forme: "piece" }],
  parieur:     ["pluie", { couleur: "or", nombre: 6, taille: 2, forme: "billet" }],
  mascotte:    ["aura", { couleur: "vert", nombre: 7, taille: 2, forme: "trefle" }],
  armurier:    ["pluie", { couleur: "gris", nombre: 5, taille: 2, forme: "epee" }],
  recycleur:   ["tir", { couleur: "gris", nombre: 2, taille: 2, forme: "bouclier", retour: true }],
  plagiaire:   ["pluie", { couleur: "gris", nombre: 8, taille: 2, forme: "papier" }],
  cacheur:     ["aura", { couleur: "gris", nombre: 6, taille: 3, forme: "nuage", sens: -1 }],
  revenante:   ["aura", { couleur: "rose", nombre: 7, taille: 2, forme: "coeur" }],
};

// Quatre teintes par couleur, de la plus sombre à la plus claire.
const COULEURS = {
  feu:   ["#200808", "#b03018", "#f89038", "#f8f0d0"],
  magie: ["#140828", "#6830b8", "#b898f0", "#f8f0f8"],
  or:    ["#201408", "#b07010", "#f8c020", "#f8f8c8"],
  sang:  ["#200008", "#a01020", "#f05048", "#f8e0d0"],
  bleu:  ["#081028", "#2058b0", "#60b8f0", "#f0f8f8"],
  vert:  ["#081808", "#287038", "#78c850", "#f0f8d0"],
  rose:  ["#280818", "#b02870", "#f088b0", "#f8e8f0"],
  gris:  ["#181010", "#585048", "#b0a490", "#f8f0d8"],
};

// Petits dessins des objets lancés : point = vide, 0 à 3 = teinte.
const FORMES = {
  point: ["00", "00"],
  balle: [".000.", "03320", "03210", "02110", ".000."],
  piece: [".0000.", "032220", "032120", "032120", "022210", ".0000."],
  billet: ["000000000", "022222220", "021232120", "022222220", "000000000"],
  papier: ["0000000", "0333330", "0300030", "0333330", "0300330", "0333330", "0000000"],
  carte: ["000000", "033330", "031130", "031130", "032230", "033330", "000000"],
  coeur: [".00.00.", "0220220", "0232220", "0222210", ".02210.", "..010..", "...0..."],
  brise: [".00.00.", "0220.20", "022.220", "0220.10", ".02.10.", "..010..", "...0..."],
  os: [".0...0.", "030.030", "0333330", ".03330.", "0333330", "030.030", ".0...0."],
  crane: [".00000.", "0333330", "0303030", "0330330", ".03330.", ".03030.", ".00000."],
  goutte: ["...0...", "..020..", "..020..", ".02220.", "0232210", "0222110", ".00000."],
  bouteille: [".000.", ".020.", ".020.", "02220", "03320", "03320", "02210", "00000"],
  gant: [".0.0.0..", "0202020.", "0222220.", "02222200", "02222220", "0222220.", ".022210.", ".000000."],
  seringue: ["..0..", "..0..", ".000.", "03230", "03230", "03230", "00000", "..0..", ".000."],
  fleche: ["...0...", "..030..", ".03230.", "0002000", "..020..", "..020..", ".02020.", ".00000."],
  haut: ["...0...", "..030..", ".03230.", "0322210", "0002000", "..020..", "..000.."],
  bulle: [".000000.", "03333330", "03030300", "03333330", ".003000.", "..030...", "..00...."],
  flamme: ["..0....", ".020.0.", ".0220.0", "0222020", "0233220", "0133210", ".00000."],
  etoile: ["...0...", "..030..", "0003000", "0333330", ".03230.", "032.230", "00...00"],
  croix: ["..000..", "..030..", "0003000", "0333330", "0003000", "..030..", "..000.."],
  slip: ["000000000", "033333330", "011111110", "033333330", ".0333330.", "..03330..", "...000..."],
  zzz: ["000000", "033330", "000320", ".0320.", "032000", "033330", "000000"],
  viande: ["..000...", ".01220..", "0122220.", "0122220.", ".012210.", "..00030.", "....0330", ".....00."],
  cadeau: [".00.00.", "0120210", "0000000", "0221220", "0221220", "0111110", "0221220", "0000000"],
  trefle: ["..000..", ".02220.", "0022200", "0220220", "0222220", ".00200.", "..020..", "..000.."],
  viseur: ["..0000..", ".0.22.0.", "0..22..0", "02222220", "02222220", "0..22..0", ".0.22.0.", "..0000.."],
  bouclier: ["000000000", "033303330", "032202210", "032202210", "000000000", "032202210", ".0220210.", "..02010..", "...000..."],
  epee: ["...0...", "..030..", "..030..", "..030..", "..030..", "0003000", "0111110", "0001000", "..010..", "..000.."],
  nuage: ["...000...", ".0033300.", "033333330", "032333220", ".0222220.", "..00000.."],
};
// Lettres des tampons, 5 pixels de haut, 7 avec un accent.
const LETTRES = Object.fromEntries(Object.entries({
  A: ".##. #..# #### #..# #..#", B: "###. #..# ###. #..# ###.", C: ".### #... #... #... .###", D: "###. #..# #..# #..# ###.", E: "#### #... ###. #... ####", F: "#### #... ###. #... #...", G: ".### #... #.## #..# .###",
  H: "#..# #..# #### #..# #..#", I: "# # # # #", J: "..## ...# ...# #..# .##.", K: "#..# #.#. ##.. #.#. #..#", L: "#... #... #... #... ####", M: "#...# ##.## #.#.# #...# #...#", N: "#...# ##..# #.#.# #..## #...#", O: ".##. #..# #..# #..# .##.",
  P: "###. #..# ###. #... #...", Q: ".##. #..# #..# #.#. .#.#", R: "###. #..# ###. #.#. #..#", S: ".### #... .##. ...# ###.", T: "##### ..#.. ..#.. ..#.. ..#..", U: "#..# #..# #..# #..# .##.", V: "#...# #...# .#.#. .#.#. ..#..", W: "#...# #...# #.#.# ##.## #...#",
  X: "#..# #..# .##. #..# #..#", Y: "#...# .#.#. ..#.. ..#.. ..#..", Z: "#### ..#. .#.. #... ####", É: "..#. .#.. #### #... ###. #... ####",
  0: ".##. #..# #..# #..# .##.", 1: ".# ## .# .# .#", 2: "###. ...# .##. #... ####", 3: "###. ...# .##. ...# ###.", 4: "#..# #..# #### ...# ...#", 5: "#### #... ###. ...# ###.", 6: ".##. #... ###. #..# .##.", 7: "#### ...# ..#. .#.. .#..", 8: ".##. #..# .##. #..# .##.", 9: ".##. #..# .### ...# .##.",
  "%": "#..# ...# ..#. .#.. #..#", "/": "..# ..# .#. #.. #..", "-": "... ... ### ... ...", ".": ". . . . #", "!": "# # # . #",
}).map(([k, v]) => [k, v.split(" ")]));
// Ces dessins pointent vers leur cible.
const ORIENTEES = ["fleche", "seringue"];

const Animations = (() => {
  // DUREES : milliseconde. IMPACT : part de la durée au bout de laquelle la cible est touchée ; le jeu reprend à ce moment.
  const DUREES = { trounoir: 1500, table: 900, envers: 1100, projecteurs: 900, tampon: 750, tourbillon: 750, pluie: 750 }, DUREE = 620;
  const IMPACT = { coup: 0.35, griffe: 0.5, laser: 0.55, tir: 0.75, foudre: 0.4, tampon: 0.6, trounoir: 0.92, table: 0.85, envers: 0.9 }, TOUCHE = 0.7;
  const CADENCE = 40, MAX_CIBLES = 6;
  let toile = null, ctx = null, P = 3, actives = [], boucle = 0, dernier = -1, remettre = [];

  // Hasard répétable : le même numéro donne toujours la même valeur, d'une image à l'autre.
  const alea = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 7) * 43758.5453; return x - Math.floor(x); };
  const rect = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const borne = (x) => Math.max(0, Math.min(1, x));
  const entre = (a, b, t) => a + (b - a) * t;
  function forme(nom, x, y, c, ech = 1, envers = false) {
    const f = FORMES[nom] || FORMES.balle, s = Math.max(1, Math.round(ech)), l = f[0].length * s, h = f.length * s;
    x = Math.round(x - l / 2); y = Math.round(y - h / 2);
    f.forEach((ligne, j) => { for (let i = 0; i < ligne.length; i++) if (ligne[i] !== ".") rect(x + i * s, y + (envers ? f.length - 1 - j : j) * s, s, s, c[ligne[i]]); });
  }
  // Un trait épais fait de carrés, avec son contour sombre.
  function trait(x1, y1, x2, y2, l, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / Math.max(1, l / 3)));
    [[l + 4, c[0]], [l + 1, c[1]], [l * 0.7, c[2]], [l * 0.35, c[3]]].forEach(([e, t]) => { for (let i = 0; i <= n; i++) rect(entre(x1, x2, i / n) - e / 2, entre(y1, y2, i / n) - e / 2, e, e, t); });
  }
  // Étoile d'impact, ou boule de feu aux bords irréguliers.
  function eclat(x, y, r, c, pointes = 8, creux = 0.5, vide = 0) {
    r = Math.max(1, r);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
      // creux < 0.7 : des pointes droites, comme un choc. Au-dessus : des bosses rondes, comme une fumée.
      const d = Math.hypot(i, j), g = ((Math.atan2(j, i) / 6.2832 + 0.02) * pointes + 2 * pointes) % 1, bord = r * (creux + (1 - creux) * (creux < 0.7 ? Math.abs(g - 0.5) * 2 : Math.abs(Math.cos(g * Math.PI))));
      if (d > bord || d < bord * vide) continue;
      rect(x + i, y + j, 1, 1, c[d > bord - 1.6 ? 0 : d > bord * 0.72 ? 1 : d > bord * 0.42 ? 2 : 3]);
    }
  }
  const anneau = (x, y, r, l, c) => { const n = Math.max(8, Math.ceil(r * 5)); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; rect(x + Math.cos(a) * r - l / 2, y + Math.sin(a) * r - l / 2, l, l, c); } };

  // Les mots des tampons, en pixels. Une lettre sans dessin perd son accent, ou laisse un vide.
  const mots = new Map();
  function motEnPixels(mot) {
    if (mots.has(mot)) return mots.get(mot);
    const l = [];
    let w = 0;
    for (const x of mot.toUpperCase()) {
      const f = LETTRES[x] || LETTRES[x.normalize("NFD")[0]] || ["..", "..", "..", "..", ".."], haut = 7 - f.length;
      f.forEach((ligne, y) => [...ligne].forEach((p, k) => { if (p === "#") l.push([w + k, y + haut]); }));
      w += f[0].length + 1;
    }
    const y = Math.min(...l.map((p) => p[1])), r = { l, x: 0, w: w - 1, y, h: 7 };
    mots.set(mot, r);
    return r;
  }

  // t : avancement de 0 à 1. a : départ, b : cible (centre x, y et taille w, h). c : teintes. s : taille. n : nombre. o : autres réglages.
  const BASES = {
    coup: ({ t, b, c, s, n }) => {
      for (let i = 0; i < n; i++) {
        const u = t * (n + 1) * 0.8 - i * 0.7;
        if (u < 0 || u > 1.5) continue;
        const d = n > 1 ? b.w * 0.28 : 0;
        eclat(b.x + (alea(i, 1) - 0.5) * 2 * d, b.y + (alea(i, 2) - 0.5) * 2 * d, 15 * s * Math.min(1, 0.45 + u), c, 9, 0.45, Math.max(0, u - 0.7));
      }
    },
    griffe: ({ t, b, c, s, n }) => {
      const l = 17 * s;
      for (let i = 0; i < n; i++) {
        const u = borne(t * 2.4 - i * 0.18), v = borne(t * 2.4 - 1.2), k = (i - (n - 1) / 2) * 8, sens = n === 2 && i ? -1 : 1;
        if (u > v) trait(b.x + (l - 2 * l * v) * sens + (n === 2 ? 0 : k), b.y - l + 2 * l * v, b.x + (l - 2 * l * u) * sens + (n === 2 ? 0 : k), b.y - l + 2 * l * u, 3.4 * Math.max(1, s * 0.8), c);
      }
    },
    laser: ({ t, a, b, c, s, pas }) => {
      const charge = borne(t / 0.3);
      if (t < 0.3) { for (let i = 0; i < 8; i++) { const g = (i / 8) * 6.28 + t * 9, r = 14 * s * (1 - charge) + 3; rect(a.x + Math.cos(g) * r, a.y + Math.sin(g) * r, 2, 2, c[2]); } return eclat(a.x, a.y, 7 * s * charge, c, 6, 0.8); }
      const l = 7 * s * Math.min(1, (t - 0.3) * 9, (1 - t) * 5) + (pas % 2), u = borne((t - 0.3) * 6);
      if (l < 0.6) return;
      trait(a.x, a.y, entre(a.x, b.x, u), entre(a.y, b.y, u), l, c);
      eclat(a.x, a.y, l * 1.1, c, 6, 0.8);
      if (u >= 1) eclat(b.x, b.y, l * 1.6 + (pas % 3), c, 9, 0.6);
    },
    tir: ({ t, a, b, c, s, n, o }) => {
      for (let i = 0; i < n; i++) {
        const inverse = o.croise ? i % 2 : o.retour, p = inverse ? b : a, q = inverse ? a : b;
        const u = n > 1 ? t * 1.75 - (i / (n - 1)) * 0.7 : t * 1.35;
        if (u < 0 || u > 1.15) continue;
        const v = borne(u), d = (alea(i, 3) - 0.5) * Math.min(q.w, 40) * 0.7, x = entre(p.x, q.x + d, v), y = entre(p.y, q.y + d * 0.3, v), courbe = Math.sin(v * Math.PI) * (o.forme === "balle" ? 2 : 12) * (i % 2 ? 1 : -1);
        if (u >= 1) eclat(x, y, 5 * Math.min(s, 2), c, 6, 0.5, 0.4);
        else forme(o.forme || "balle", x + courbe, y, c, s, ORIENTEES.includes(o.forme) && q.y > p.y);
      }
    },
    explosion: ({ t, b, c, s, n }) => {
      for (let i = 0; i < n; i++) {
        const u = borne(t * 1.5 - (i / n) * 0.5), x = b.x + (i ? (alea(i, 4) - 0.5) * 26 * s : 0), y = b.y + (i ? (alea(i, 5) - 0.5) * 22 * s : 0), r = 16 * s * Math.sqrt(u);
        if (u <= 0 || u >= 1) continue;
        eclat(x, y, r, c, 11, 0.78, u > 0.45 ? (u - 0.45) * 1.8 : 0);
        for (let k = 0; k < 7; k++) { const g = alea(i * 9 + k, 6) * 6.28; rect(x + Math.cos(g) * r * 1.5, y + Math.sin(g) * r * 1.5, 2, 2, c[k % 3]); }
      }
    },
    // Le tracé ne change qu'une fois : aucun clignotement rapide.
    foudre: ({ t, b, c, s, n, i: rang }) => {
      for (let i = 0; i < n; i++) {
        const u = t * (1 + 0.35 * (n - 1)) - i * 0.35;
        if (u < 0 || u > 0.8) continue;
        const l = 3.6 * s * Math.min(1, (0.8 - u) * 4), k = 7, bas = borne(u * 6), but = b.x + (i ? (alea(i, rang) - 0.5) * b.w * 0.6 : 0);
        let x = but + (alea(rang, i) - 0.5) * 40, y = -4;
        for (let j = 1; j <= k * bas; j++) { const nx = j === k ? but : but + (alea(i * 7 + j, rang) - 0.5) * Math.min(26 * s, b.y * 0.5) * (1 - j / k + 0.25), ny = (b.y * j) / k; trait(x, y, nx, ny, l, c); x = nx; y = ny; }
        if (bas >= 1) eclat(b.x, b.y, 12 * s * Math.min(1, u * 3), c, 9, 0.45, Math.max(0, u - 0.2));
      }
    },
    onde: ({ t, a, b, c, s, n }) => {
      const g = Math.atan2(b.y - a.y, b.x - a.x), loin = Math.hypot(b.x - a.x, b.y - a.y);
      for (let i = 0; i < n; i++) {
        const u = t * 1.6 - (i / n) * 0.6;
        if (u < 0 || u > 1) continue;
        // Sans distance (effet sur soi) : des cercles. Sinon des arcs qui avancent vers la cible.
        if (loin < 12) { anneau(b.x, b.y, 24 * s * u + 1, 4, c[0]); anneau(b.x, b.y, 24 * s * u + 1, 2, c[2]); continue; }
        const r = loin * u, demi = Math.min(0.7, (16 * s) / Math.max(r, 10)), k = Math.ceil(r * demi * 2) + 3;
        for (const [e, t2] of [[5, c[0]], [3, c[i % 2 ? 2 : 1]], [1, c[3]]]) for (let j = 0; j <= k; j++) { const h = g - demi + (2 * demi * j) / k; rect(a.x + Math.cos(h) * r - e / 2, a.y + Math.sin(h) * r - e / 2, e, e, t2); }
      }
    },
    pluie: ({ t, b, c, s, n, o }) => {
      const l = Math.max(b.w, 34) * 1.1;
      for (let i = 0; i < n; i++) {
        const u = t * 1.8 - alea(i, 8) * 0.8;
        if (u < 0 || u > 1) continue;
        forme(o.forme || "goutte", b.x + ((i + 0.5) / n - 0.5) * l + Math.sin(u * 9 + i) * 2, b.y + entre(-62, 16, u * u), c, s);
      }
    },
    aura: ({ t, b, c, s, n, o }) => {
      const sens = o.sens || 1, l = Math.max(b.w, 30) * 1.05;
      for (let i = 0; i < n; i++) {
        const u = t * 1.6 - alea(i, 9) * 0.6;
        if (u < 0 || u > 1) continue;
        forme(o.forme || "etoile", b.x + ((i + 0.5) / n - 0.5) * l + Math.round(Math.sin(u * 7 + i) * 2), b.y + entre(20, -26, u) * sens, c, s);
      }
    },
    tourbillon: ({ t, b, c, s, n, o }) => {
      const force = Math.min(1, t * 5, (1 - t) * 5), grains = [];
      for (let i = 0; i < n; i++) { const h = i / n, g = t * 22 + i * 2.4, r = (4 + 17 * h) * s * force; grains.push([b.x + Math.cos(g) * r + Math.sin(t * 9) * 3, b.y + 18 * s - 40 * s * h + Math.sin(g) * r * 0.28, i]); }
      grains.sort((p, q) => p[1] - q[1]).forEach(([x, y, i]) => { if (o.forme) return forme(o.forme, x, y, c, 1.6); rect(x - 3, y - 2, 6, 4, c[0]); rect(x - 2, y - 1, 4, 2, c[1 + (i % 3)]); });
    },
    // Un mot ou un dessin tombe de tout près, s'écrase, reste un instant.
    tampon: ({ t, b, c, s, o, large }) => {
      const u = borne(t / 0.3), pose = u >= 1, tasse = pose && t < 0.42 ? 1 : 0;
      if (t > 0.92) return;
      if (!o.mot) return forme(o.forme || "bouclier", b.x, b.y + tasse, c, pose ? s : s + Math.ceil((1 - u) * 5));
      const m = motEnPixels(o.mot), w = m.w - m.x, h = m.h - m.y;
      // Jamais plus large que l'écran.
      const maxi = Math.max(1, Math.floor((large - 10) / (w + 6))), k = Math.min(maxi, Math.max(1, Math.round(pose ? s : s + (1 - u) * 5)));
      const L = (w + 6) * k, H = (h + 6) * k, x = Math.max(2, Math.min(large - L - 2, b.x - L / 2)), y = Math.max(2, b.y - H / 2 + tasse);
      rect(x, y, L, H, c[0]); rect(x + k, y + k, L - 2 * k, H - 2 * k, c[3]); rect(x + 2 * k, y + 2 * k, L - 4 * k, H - 4 * k, c[1]);
      m.l.forEach(([i, j]) => rect(x + (3 + i - m.x) * k, y + (3 + j - m.y) * k, k, k, c[3]));
    },
    charge: ({ t, a, b, c, s, n, sprite }) => {
      for (let i = 0; i < n; i++) {
        const u = t * 1.5 - (n > 1 ? (i / n) * 0.45 : 0);
        if (u < 0 || u > 1.25) continue;
        const dx = b.x - a.x, dy = b.y - a.y, x = a.x + dx * u * u + (n > 1 ? (alea(i, 11) - 0.5) * 30 : 0), y = a.y + dy * u * u, l = Math.round(34 * s);
        for (let k = 1; k < 4; k++) rect(x - (dx * k) / 22 - 6 + k * 3, y - (dy * k) / 22 + k * 3 - 4, 7 - k, 2, c[k]);
        if (sprite) ctx.drawImage(sprite, Math.round(x - l / 2), Math.round(y - l / 2), l, l); else eclat(x, y, 9 * s, c);
        if (u > 0.9) eclat(b.x, b.y, 13 * s * borne((u - 0.85) * 5), c, 9, 0.45, 0.5);
      }
    },
  };

  // Animations propres à une carte. Elles peuvent aussi bouger les cartes de la table (o.cartes).
  const bouger = (el, etapes, duree, o = {}) => { try { el.animate(etapes, { duration: duree, fill: "forwards", ...o }); remettre.push(() => el.getAnimations().forEach((x) => x.cancel())); } catch {} };
  const SPECIALES = {
    trounoir: {
      avale: true, centre: true,
      debut: ({ cartes, duree, milieu }) => cartes.forEach((el, i) => {
        const r = el.getBoundingClientRect(), x = milieu.x - r.x - r.width / 2, y = milieu.y - r.y - r.height / 2;
        el.style.zIndex = 5;
        bouger(el, [{ transform: "none" }, { transform: `translate(${x * 0.1 - y * 0.25}px,${y * 0.1 + x * 0.12}px) rotate(25deg) scale(.95)`, offset: 0.35 }, { transform: `translate(${x * 0.7 - y * 0.2}px,${y * 0.7 + x * 0.1}px) rotate(170deg) scale(.5)`, offset: 0.75 }, { transform: `translate(${x}px,${y}px) rotate(400deg) scale(0)` }], duree * 0.62, { delay: duree * 0.16 + i * 35, easing: "ease-in" });
      }),
      image: ({ t, b, c, haut }) => {
        const r = Math.min(34, haut * 0.13) * Math.min(1, t * 5, (1 - t) * 9);
        if (r < 1) return;
        for (let i = 0; i < 150; i++) { const h = ((i / 150 - t * 1.6) % 1 + 1) % 1, g = i * 0.62 + (1 - h) * 7 + t * 5, d = r * (0.95 + h * 1.9); rect(b.x + Math.cos(g) * d, b.y + Math.sin(g) * d * 0.72, h < 0.4 ? 3 : 2, 2, c[h < 0.25 ? 3 : h < 0.55 ? 2 : 1]); }
        eclat(b.x, b.y, r, [c[2], c[1], c[0], c[0]], 14, 0.93);
        eclat(b.x, b.y, r * 0.74, ["#000", "#000", "#000", "#000"], 1, 1);
      },
    },
    table: {
      avale: true, centre: true,
      debut: ({ cartes, duree }) => cartes.forEach((el, i) => {
        const x = (alea(i, 20) - 0.5) * 260, r = (alea(i, 21) - 0.5) * 700;
        bouger(el, [{ transform: "none", easing: "ease-out" }, { transform: `translate(${x * 0.5}px,-110px) rotate(${r * 0.4}deg)`, offset: 0.38, easing: "ease-in" }, { transform: `translate(${x}px,${innerHeight}px) rotate(${r}deg)` }], duree * 0.86, { delay: duree * 0.1 });
      }),
      image: ({ t, b, c }) => {
        // La table vue de côté, qui fait un tour complet en l'air.
        const g = borne(t * 1.1) * Math.PI * 2, y = b.y - Math.sin(borne(t) * Math.PI) * 26, L = 44;
        const pt = (i, j) => [b.x + i * Math.cos(g) - j * Math.sin(g), y + i * Math.sin(g) + j * Math.cos(g)];
        [[-L, 0, L, 0, 6], [-L + 8, 3, -L + 8, 26, 4], [L - 8, 3, L - 8, 26, 4]].forEach(([i, j, k, l, e]) => trait(...pt(i, j), ...pt(k, l), e, COULEURS.feu));
        eclat(b.x, b.y + 26, 9 * Math.min(1, t * 6), c, 7, 0.5, t);
      },
    },
    envers: {
      centre: true,
      debut: ({ jeu, duree }) => jeu && bouger(jeu, [{ transform: "none" }, { transform: "rotate(180deg)", offset: 0.3 }, { transform: "rotate(180deg)", offset: 0.7 }, { transform: "rotate(360deg)" }], duree, { fill: "none", easing: "ease-in-out" }),
      image: (x) => BASES.tourbillon({ ...x, n: 30, s: 1.6, o: {} }),
    },
    projecteurs: {
      image: ({ t, b, c, i }) => {
        const l = 16 * Math.min(1, t * 4, (1 - t) * 5), x0 = b.x + (i % 2 ? 50 : -50);
        // Faisceau en damier : on voit la carte au travers.
        for (let y = 0; y < b.y + 16; y++) { const u = y / (b.y + 16), m = entre(x0, b.x, u), d = Math.max(1, l * u); for (let x = Math.round(m - d); x <= m + d; x++) if ((x + y) % 2 === 0) rect(x, y, 1, 1, c[2]); rect(m - d - 1, y, 1, 1, c[0]); rect(m + d + 1, y, 1, 1, c[0]); }
        eclat(x0, 3, 8, c, 1, 1);
      },
    },
  };

  function preparer() {
    if (!toile) {
      toile = document.createElement("canvas");
      toile.className = "toile";
      ctx = toile.getContext("2d");
      (document.getElementById("effets") || document.body).append(toile);
    }
    P = innerWidth >= 900 ? 4 : 3;
    const w = Math.ceil(innerWidth / P), h = Math.ceil(innerHeight / P);
    if (toile.width !== w || toile.height !== h) { toile.width = w; toile.height = h; }
    Object.assign(toile.style, { width: w * P + "px", height: h * P + "px" });
    ctx.imageSmoothingEnabled = false;
  }
  function image(maintenant) {
    boucle = 0;
    actives = actives.filter((x) => maintenant < x.fin);
    const pas = Math.floor(maintenant / CADENCE);
    if (pas !== dernier || !actives.length) {
      dernier = pas;
      ctx.clearRect(0, 0, toile.width, toile.height);
      actives.forEach((x) => {
        const t = (maintenant - x.debut) / x.duree;
        if (t < 0) return;
        // Une animation qui échoue disparaît ; la partie continue.
        try { x.scenes.forEach((s) => x.dessiner({ ...s, t, pas, large: toile.width, haut: toile.height })); } catch (err) { x.fin = 0; console.warn("Animation :", err); }
      });
    }
    if (actives.length) boucle = requestAnimationFrame(image);
  }
  // Rend les cartes à leur place : appelé à la fin d'une animation spéciale, ou quand le joueur l'écourte.
  const ranger = () => { remettre.splice(0).forEach((f) => f()); };

  // Le réglage d'une carte, avec un défaut sûr. effet : l'effet de l'unité plutôt que son attaque.
  function reglage(id, effet, unite) {
    const [base, o] = (effet && ANIM_EFFETS[id]) || ANIM_CARTES[id] || [];
    return BASES[base] || SPECIALES[base] ? { base, o: o || {} } : { base: unite && !effet ? "coup" : "explosion", o: { couleur: unite ? "feu" : "magie" } };
  }
  // Lance l'animation d'une carte. de : rectangle de départ ; vers : rectangles visés. Rend { impact, avale, contact } ;
  // impact : millisecondes avant que la cible soit touchée. Ne lève jamais d'erreur.
  function lancer(id, { de, vers = [], effet = false, unite = false, vitesse = 1, sprite = null, cartes = [], jeu = null } = {}) {
    const rien = { impact: 0, avale: false, contact: false };
    try {
      const { base, o } = reglage(id, effet, unite), spe = SPECIALES[base];
      preparer();
      const point = (r) => ({ x: (r.x + r.width / 2) / P, y: (r.y + r.height / 2) / P, w: r.width / P, h: r.height / P });
      const milieu = { x: innerWidth / 2, y: innerHeight * 0.36 };
      let buts = vers.filter((r) => r && r.width).slice(0, MAX_CIBLES).map(point);
      if (spe && spe.centre) buts = [{ x: milieu.x / P, y: milieu.y / P, w: 40, h: 40 }];
      if (!buts.length && de) buts = [point(de)];
      if (!buts.length) return rien;
      const a = de && de.width ? point(de) : buts[0], duree = (DUREES[base] || DUREE) * vitesse, debut = performance.now();
      const n = Math.max(1, Math.min(60, o.nombre || 1)), s = o.taille || 1;
      // Plusieurs cibles : moins d'objets par cible, et des dessins qui ne débordent pas trop sur les voisines.
      const scenes = buts.map((b, i) => ({ a, b, i, n: buts.length > 2 ? Math.max(1, Math.ceil(n * 0.6)) : n, s: buts.length > 1 ? Math.min(s, base === "tampon" ? 1.4 : base === "foudre" ? 1 : s) : s, c: COULEURS[o.couleur] || COULEURS.gris, o, sprite }));
      if (spe && spe.debut) { spe.debut({ cartes, duree, milieu, jeu }); setTimeout(ranger, duree + 250); }
      actives.push({ debut, duree, fin: debut + duree, scenes, dessiner: spe ? spe.image : BASES[base] });
      if (!boucle) boucle = requestAnimationFrame(image);
      return { impact: duree * (IMPACT[base] || TOUCHE), avale: !!(spe && spe.avale), contact: ["coup", "griffe"].includes(base) };
    } catch (err) { console.warn("Animation :", err); return rien; }
  }
  function arreter() { actives = []; ranger(); if (toile) ctx.clearRect(0, 0, toile.width, toile.height); }

  return { lancer, arreter, reglage, BASES: Object.keys(BASES), SPECIALES: Object.keys(SPECIALES) };
})();

// Portraits des héros, 24 x 24. Moitié gauche seulement : l'écran la recopie en miroir. 0 : toi, 1 à 3 : les bots.
const HEROS = [
  // Toi : couronne en carton, peignoir.
  ["............", "...0....0...", "..030..030..", "..0330.0330.", "..033303333.", "..032333233.", "..033333333.", "..000000000.", "..022222222.", ".0233333333.",
   ".0233000333.", ".0233303333.", "00233003333.", "02233333332.", "00233333322.", "..023333000.", "..002333333.", "...00222333.", "..0110000222", ".01111330022", "011111133300", "011111113330", "011011111333", "011011111133"],
  // Grille-pain.
  ["............", "......000000", ".....0222222", ".....0233333", "....00000000", "..0033333333", ".03333333333", ".03300000000", ".03333333333", ".03330003333",
   ".03300300333", ".03300000333", ".03330003333", ".03333333333", ".03333333330", ".03303030303", ".02200000000", ".02222222222", "..0022222222", "....00000000", "..0111111110", ".01111111103", ".01111111100", ".01111111110"],
  // Vieille télé.
  [".0..........", "..0.........", "...0........", "....0.......", ".....0......", "......0.....", ".00000000000", "022222222222", "020000000000", "020111111111",
   "020133311111", "020130311111", "020133311111", "020111111111", "020113333333", "020111000000", "020111111111", "020000000000", "022222222222", ".00000000000", "...022222222", "..0111111111", ".01111111111", ".01111111111"],
  // Machine à café.
  ["............", "..0000000000", ".02222222222", ".02000222222", ".02222222222", ".00000000000", ".03333333333", ".03003333333", ".03000333333", ".03300033333",
   ".03330033333", ".03333333333", ".03333330000", ".03333333011", ".00000000011", "..0..0......", "..0.0.......", "..0..0..0000", "..0.....0333", "..0.....0333", "..0.....0033", ".00000000000", ".01111111111", ".00000000000"],
];
if (typeof module !== "undefined") module.exports = { ANIM_CARTES, ANIM_EFFETS, COULEURS, FORMES, HEROS };
