// node tests/simuler.js [parties] [décalage] [réglages JSON] : bot contre bot, vérifie les règles et mesure l'équilibre.
const assert = require("assert");
assert(require("../outils/version.js").aJour(), "Versions périmées dans index.html : lancer node outils/version.js");
{ const M = require("../musique.js"); for (const n of M.NOMS) for (const s of M.STYLES) assert(M.calculer(n, s).voies.every((v) => v.every((x) => Math.abs(x) < 1.2)), `Musique ${n}, ${s} : son saturé ou illisible`); }
const C = require("../cartes.js"), R = require("../regles.js"), B = require("../bot.js"), Br = require("../briques.js"), K = require("../decks.js");
const N = +process.argv[2] || 400, D = +process.argv[3] || 0;
const { joueurs: NB = 2, format, ...RG } = JSON.parse(process.argv[4] || "{}");
const PIOCHABLES = Object.keys(C).filter((id) => !C[id].jeton);
assert.equal(PIOCHABLES.length, 123);
Object.entries(C).forEach(([id, c]) => assert.deepEqual(Br.verifier(c), [], id));
// Une carte est complète : dessin, animation, réplique pour une unité, nom qui tient sur mobile.
{
  const S = require("../sprites.js"), P = require("../repliques.js"), { ANIM_CARTES: A } = require("../animations.js");
  const TOLERES = ["resurrection", "mobilisation"];   // un mot de 12 lettres, d'avant la règle
  Object.entries(C).forEach(([id, c]) => {
    assert(S[id], `${id} : pas de dessin`); assert(A[id], `${id} : pas d'animation`);
    if (Br.TYPES[c.type].unite) assert(P[id] && P[id].length <= 80, `${id} : réplique absente ou trop longue`);
    assert(c.nom.length <= 22 && (TOLERES.includes(id) || c.nom.split(/[\s'’-]+/).every((m) => m.length <= 11)), `${id} : nom trop long`);
  });
}
assert(Br.verifier({ nom: "X", type: "speciale", niveau: 9, atk: 1, def: 1, effets: [{ fait: "vol" }] }).length === 3);

// Vague magique : [carte, cachée, brisé, a un effet, peut encore agir]
[["veteran", 0, 0, false, false], ["sauveur", 0, 0, false, false], ["capitaine", 0, 0, true, false], ["archer", 1, 0, true, true], ["archer", 0, 0, true, false], ["bandit", 1, 0, true, true],
 ["guerisseur", 0, 0, true, true], ["increvable", 0, 0, true, true], ["increvable", 0, 1, true, false], ["fonceur", 0, 0, true, false], ["comete", 0, 0, true, true], ["tyran", 0, 0, true, true], ["erudit", 0, 0, true, true],
].forEach(([id, cachee, brise, a, b]) => assert.deepEqual([Br.aEffet(C[id]), Br.effetActif(C[id], { cachee: !!cachee, brise: !!brise })], [a, b], id));

// Composition de deck : bornes, exemplaires, budget, et decks complétés au hasard.
{
  const d = (n, x = 1) => Object.fromEntries(K.JOUABLES.slice(0, n).map((id) => [id, x]));
  assert.deepEqual(K.JOUABLES, PIOCHABLES);
  assert(K.JOUABLES.every((id) => K.cout(id) >= 1 && K.cout(id) <= 8));
  Object.entries(K.FORMATS).forEach(([nom, f]) => {
    assert(K.problemes({}, nom).length && K.problemes({ ...K.completer({}, nom), dragon: f.copies + 1 }, nom).length && K.problemes({ ...K.completer({}, nom), disciple: 1 }, nom).length);
    for (let i = 0; i < 300; i++) {
      const plein = K.completer({}, nom);
      assert.deepEqual(K.problemes(plein, nom), []);
      assert.deepEqual(K.completer(plein, nom), plein);
      const choisi = { dragon: 2, foudre: 2, spectre: 1 }, fini = K.completer(choisi, nom);
      assert.deepEqual(K.problemes(fini, nom), []);
      assert(Object.entries(choisi).every(([id, n]) => fini[id] >= n));
    }
  });
  assert.equal(K.problemes(d(41), "libre")[0], "1 carte en trop");
  assert.deepEqual(K.problemes(d(40), "libre"), []);
  assert(K.problemes(d(40), "normal")[0].includes("points en trop"));
  const l = K.liste(K.completer({}, "libre")), e = R.nouvellePartie(5, 0, 2, [l]);
  assert.deepEqual([...e.joueurs[0].main, ...e.joueurs[0].deck].sort(), [...l].sort());
}

// Mode aléatoire : bornes de cartes et de points, beaucoup de doubles en équilibré, 40 cartes en full
{
  const mesure = (mode) => {
    const f = K.TIRAGES[mode]; let doubles = 0, cartes = 0;
    for (let i = 0; i < 1000; i++) {
      const d = K.tirer(mode), b = K.bilan(d);
      assert(b.cartes >= f.min && b.cartes <= f.max && Object.entries(d).every(([id, n]) => K.JOUABLES.includes(id) && [1, 2].includes(n)));
      if (f.budget) assert(b.cout >= f.plancher && b.cout <= f.budget);
      cartes += b.cartes; doubles += 2 * Object.values(d).filter((n) => n === 2).length;
    }
    return doubles / cartes;
  };
  assert.deepEqual([K.TIRAGES.equilibre.min, K.TIRAGES.equilibre.max, K.TIRAGES.equilibre.plancher, K.TIRAGES.equilibre.budget, K.TIRAGES.full.min, K.TIRAGES.full.max], [35, 40, 140, 150, 40, 40]);
  assert(mesure("equilibre") > 0.7); assert(mesure("full") < 0.3);
}

// Decks de base, decks prêtés aux bots, recherche par mot-clé
{
  const m = K.modeles(); assert.equal(m.length, 8);
  m.forEach((d) => assert.deepEqual(K.problemes(d.cartes, d.format), [], d.nom));
  // Un deck de base enregistré suit la nouvelle version s'il n'a pas été retouché.
  const vieux = { id: "base-cimetiere", nom: "À moi", bots: false, cartes: { ...m[7].cartes, dragon: 1, saboteur: 1 } };
  assert.deepEqual(K.rafraichir(vieux), { ...vieux, cartes: m[7].cartes });
  [{ ...vieux, id: "d1" }, { ...vieux, cartes: { ...vieux.cartes, dragon: 2 } }, m[7]].forEach((d) => assert.equal(K.rafraichir(d), d));
  const p = K.pourBots(m, "normal", 3); assert.equal(new Set(p.map((x) => JSON.stringify(x))).size, 3);
  assert.deepEqual(K.pourBots([{ ...m[0], bots: false }, m[1]], "normal", 2), [m[1].cartes, m[1].cartes]);
  assert.deepEqual(K.problemes(K.pourBots(m, "libre", 1)[0], "libre"), []);
  const pioche = ["eclaireur", "etude", "archiviste", "chasseur", "erudit", "pillage", "averse", "projecteurs", "donne", "cadeau", "croupier", "jackpot", "vendeur", "rideau"].sort();
  ["pioche", "Piocher", "piochent", "pio"].forEach((t) => assert.deepEqual(K.chercher(t).sort(), pioche, t));
  assert.deepEqual(K.chercher("flip pioche").sort(), ["archiviste", "eclaireur", "rideau"]);
  assert(K.chercher("détruire").includes("foudre") && !K.chercher("détruire").includes("dragonnet"));
  assert.equal(K.chercher("").length, K.JOUABLES.length); assert.equal(K.chercher("zzz").length, 0);
  Object.values(K.MOTSCLES).forEach((k) => assert(k.mots.every((x) => K.chercher(x).length), k.mots[0]));
}

// Série : cinq combats, decks jouables, noms courts, PV de départ, progression
{
  const X = require("../serie.js"), S = require("../sprites.js"); assert.deepEqual(X.COMBATS.map((c) => c.adversaires.length), [1, 2, 1, 2, 3]);
  X.COMBATS.forEach((c, i) => {
    assert.equal(!!c.dur, i > 1);
    c.adversaires.forEach((x) => { assert.deepEqual(K.problemes(x.cartes, "libre"), [], x.nom); assert(x.nom.length <= 14 && x.replique.length <= 80 && S[x.portrait] && [1, 2, 3].includes(x.niveau) && (!c.dur || x.niveau === 3), x.nom); });
    const nb = c.adversaires.length + 1; let e = R.nouvellePartie(i + 9, i % nb, nb, [K.liste(K.modeles()[i].cartes), ...c.adversaires.map((x) => K.liste(x.cartes))], [0, ...c.adversaires.map((x) => x.pv)]);
    e.joueurs.forEach((j, n) => assert.equal(j.pv, (n ? c.adversaires[n - 1].pv : 15) + (nb === 2 && n !== i % nb ? 4 : 0)));
    for (let k = 0; e.gagnant === null; k++) { const n = R.aQui(e); assert(k < 3000); e = R.appliquer(e, n, B.choisir(R.vuePour(e, n), n, n ? c.adversaires[n - 1].niveau : 2)).etat; }
  });
  assert.deepEqual([X.apres(0, 0, true), X.apres(0, 0, false), X.apres(3, 1, true), X.apres(4, 4, true)], [1, 0, 3, 5]);
  assert.deepEqual([X.lire(null), X.lire({ gagnes: 3 }), X.lire({ gagnes: 99 }), X.lire({ gagnes: "x" })], [0, 3, 5, 0]);
}

// Forfait : à tout moment, malgré Revive express et une réponse en attente
{
  const e = R.nouvellePartie(5, 0); e.joueurs[0].main = ["revive"];
  const a = R.abandonner(e, 0).etat; assert.equal(a.gagnant, 1); assert(a.joueurs[0].elimine); assert.equal(e.gagnant, null);
  assert.equal(R.abandonner(e, 1).etat.gagnant, 0);
  assert.equal(R.abandonner({ ...e, attente: 0 }, 0).etat.gagnant, 1);
  const t = R.abandonner(R.nouvellePartie(5, 0, 3), 0).etat; assert.equal(t.gagnant, null); assert(t.joueurs[0].elimine);
}

// Règles ciblées (les héros y ont 20 PV, sauf mention contraire)
{
  const u = (uid, carte, mode = "atk", cachee = false) => ({ uid, carte, atk: C[carte].atk, def: C[carte].def, atk0: C[carte].atk, def0: C[carte].def, niveau: C[carte].niveau, mode, cachee, prete: true, bouge: false });
  const base = (m0, m1, p0 = [], p1 = [], phase = "strat") => {
    const e = R.nouvellePartie(5, 0);
    e.tour = 3; e.phase = phase;
    Object.assign(e.joueurs[0], { main: m0, plateau: p0, pv: 20 });
    Object.assign(e.joueurs[1], { main: [], magies: m1.map((carte, i) => ({ uid: 200 + i, carte, visible: false })), plateau: p1, pv: 20 });
    return e;
  };
  const f = (e, n, a) => R.appliquer(e, n, a).etat;
  const J = (index, o = {}) => ({ type: "jouer", index, ...o }), ATK = { mode: "atk" }, DEF = { mode: "def" };
  const A = (cible, uid = 80) => ({ type: "attaquer", uid, cible }), REP = { type: "repondre", uid: 200 }, PASSE = { type: "passer" }, FIN = { type: "fin" };
  // Le tableau de combat d'Alex : [attaquant, défenseur, mode, attaquant survit, défenseur survit, PV attaquant, PV défenseur]
  [
    ["veteran", "archer", "def", true, false, 20, 20],     // atk > def : pas de perte de PV
    ["veteran", "guerisseur", "def", true, true, 20, 20],  // atk = def : rien
    ["veteran", "rempart", "def", true, true, 18, 20],     // atk < def : différence sur l'attaquant
    ["veteran", "archer", "atk", true, false, 20, 18],     // atk > atk : différence sur l'attaqué
    ["veteran", "vengeur", "atk", false, false, 20, 20],   // atk = atk : les deux meurent
    ["veteran", "colosse", "atk", false, true, 15, 20],    // atk < atk : différence sur l'attaquant
    ["cavalier", "archer", "def", true, false, 20, 18],    // exception : Perçant
  ].forEach(([x, y, mode, sx, sy, px, py]) => {
    const e = f(base([], [], [u(80, x)], [u(90, y, mode)], "battle"), 0, A(90)), [m, d] = e.joueurs;
    assert.deepEqual([m.plateau.length > 0, d.plateau.length > 0, m.pv, d.pv], [sx, sy, px, py], `${x} contre ${y} ${mode}`);
  });
  // Attaque directe seulement sans unité adverse ; une unité en défense n'attaque pas
  assert.equal(f(base([], [], [u(80, "veteran")], [], "battle"), 0, A("h1")).joueurs[1].pv, 15);
  assert.throws(() => f(base([], [], [u(80, "veteran")], [u(90, "archer")], "battle"), 0, A("h1")));
  assert.deepEqual(R.actionsPossibles(base([], [], [u(80, "veteran", "def")], [], "battle"), 0), [FIN]);
  // Invocations
  let e = f(base(["veteran", "rempart"], []), 0, J(0, ATK));
  assert.throws(() => f(e, 0, J(0, ATK)), "une seule normale"); assert.throws(() => f(e, 0, { type: "position", uid: e.joueurs[0].plateau[0].uid }));
  assert.deepEqual(R.actionsPossibles(f(e, 0, { type: "battle" }), 0), [FIN]);
  assert.equal(f(f(base(["recruteur", "veteran"], []), 0, J(0, DEF)), 0, J(0, ATK)).joueurs[0].plateau.length, 2);
  assert.throws(() => f(f(base(["recruteur", "veteran"], []), 0, J(0, { ...DEF, cachee: true })), 0, J(0, ATK)), "pas d'effet d'arrivée caché");
  const SPE = { mode: "atk", speciale: true };
  assert.throws(() => f(base(["cavalier"], []), 0, J(0, SPE))); assert.throws(() => f(base(["sauveur"], []), 0, J(0, SPE)));
  e = base(["sauveur"], [], [], [u(90, "archer")]); assert.throws(() => f(e, 0, J(0, { ...SPE, cachee: true })));
  assert.equal(f(f(f(e, 0, J(0, SPE)), 0, { type: "battle" }), 0, { ...A(90), uid: e.prochainUid }).joueurs[1].plateau.length, 0);
  // Une spéciale peut aussi s'invoquer normalement : elle prend l'invocation du tour et n'attaque pas tout de suite
  e = f(base(["sauveur", "veteran"], []), 0, J(0, { ...DEF, cachee: true })); assert.equal(e.joueurs[0].normales, 0); assert.equal(e.joueurs[0].plateau[0].prete, false); assert.throws(() => f(e, 0, J(0, ATK)));
  // Une exclusive ne s'invoque que sous condition
  e = base(["rescape"], [], [], [u(90, "dragon"), u(91, "archer")]); assert.equal(R.blocage(e, 0, "rescape"), "condition"); assert.throws(() => f(e, 0, J(0, ATK)));
  e.joueurs[0].pv = 6; assert.throws(() => f(e, 0, J(0, ATK))); e = f(e, 0, J(0, SPE)); assert.deepEqual(e.joueurs[1].plateau.map((x) => x.uid), [91]); assert.deepEqual(e.joueurs[1].cimetiere, ["dragon"]); assert.equal(e.joueurs[0].normales, 1);
  // Bandit : seulement si une attaque le retourne
  e = f(base([], [], [u(80, "dragon")], [u(90, "bandit", "def", true)], "battle"), 0, A(90)); assert.equal(e.joueurs[0].plateau.length + e.joueurs[1].plateau.length, 0); assert.deepEqual(e.joueurs[0].cimetiere, ["dragon"]);
  assert.equal(f(base([], [], [u(80, "dragon")], [u(90, "bandit", "def")], "battle"), 0, A(90)).joueurs[0].plateau.length, 1);
  assert.equal(f(base([], [], [u(80, "bandit", "def", true)], [u(90, "dragon")]), 0, { type: "position", uid: 80 }).joueurs[1].plateau.length, 1);
  // Chantage : paie le niveau, prend le contrôle, peut attaquer ; la carte revient au cimetière d'origine
  e = f(base(["chantage"], [], [], [u(90, "dragon")]), 0, J(0, { cible: 90 })); assert.equal(e.joueurs[0].pv, 12); assert.equal(e.joueurs[0].plateau[0].uid, 90); assert.deepEqual(e.joueurs[0].cimetiere, ["chantage"]);
  e = f(f(e, 0, { type: "battle" }), 0, A("h1", 90)); assert.equal(e.joueurs[1].pv, 12); e = f(e, 0, FIN); e.joueurs[1].main = ["trait"]; e = f(e, 1, J(0, { cible: 90 })); assert.deepEqual([...e.joueurs[1].cimetiere].sort(), ["dragon", "trait"]);
  e = base(["chantage"], [], [], [u(90, "dragon"), u(91, "archer", "def", true)]); e.joueurs[0].pv = 8; assert.equal(R.blocage(e, 0, "chantage"), "cible");
  // Chantage annulé : le prix reste payé. Posé, il arrête l'attaque de l'unité prise
  e = f(f(base(["chantage"], ["contresort"], [], [u(90, "archer")]), 0, J(0, { cible: 90 })), 1, REP); assert.equal(e.joueurs[0].pv, 17); assert.equal(e.joueurs[1].plateau.length, 1);
  e = f(f(base([], ["chantage"], [u(80, "archer")], [], "battle"), 0, A("h1")), 1, { ...REP, cible: 80 }); assert.equal(e.joueurs[1].plateau.length, 1); assert.equal(e.joueurs[1].pv, 17);
  // Foudre, Trou noir, Bourrasque
  const table = (id) => { const x = base([id], ["trait", "esquive"], [u(80, "archer")], [u(90, "dragon"), u(91, "argile", "def", true)]); x.joueurs[0].magies = [{ uid: 300, carte: "trait", visible: false }]; x.joueurs[1].magies.push({ uid: 202, carte: "siege", visible: true }); return f(f(x, 0, J(0)), 1, PASSE); };
  const compte = (x) => x.joueurs.map((j) => [j.plateau.length, j.magies.length]);
  assert.deepEqual(compte(table("foudre")), [[1, 1], [0, 3]]); assert.deepEqual(compte(table("trounoir")), [[0, 1], [0, 3]]);
  e = table("bourrasque"); assert.deepEqual(compte(e), [[1, 1], [2, 0]]); assert.equal(e.joueurs[1].cimetiere.length, 3);
  // Miroir : pas de combat, toute l'attaque va aux PV de l'attaquant, et la cible reste intacte et cachée
  e = f(f(base([], ["miroir"], [u(80, "dragon")], [], "battle"), 0, A("h1")), 1, REP); assert.deepEqual(e.joueurs.map((j) => j.pv), [12, 20]);
  e = f(f(base([], ["miroir"], [u(80, "veteran")], [u(90, "archer")], "battle"), 0, A(90)), 1, REP); assert.deepEqual(e.joueurs.map((j) => j.pv), [20 - C.veteran.atk, 20]); assert.deepEqual(e.joueurs.map((j) => j.plateau.length), [1, 1]);
  e = f(f(base([], ["miroir"], [u(80, "archer")], [u(90, "dragon", "def", true)], "battle"), 0, A(90)), 1, REP); assert.deepEqual(e.joueurs.map((j) => j.pv), [20 - C.archer.atk, 20]); assert.deepEqual(e.joueurs.map((j) => j.plateau.length), [1, 1]); assert(e.joueurs[1].plateau[0].cachee);
  // Changement de position
  e = f(base([], [], [u(80, "veteran", "def")]), 0, { type: "position", uid: 80 });
  assert.equal(e.joueurs[0].plateau[0].mode, "atk"); assert.throws(() => f(e, 0, { type: "position", uid: 80 }));
  // Caché : masqué pour l'adversaire, y compris dans les évènements, et pas de réponse possible
  let r = R.appliquer(base(["archer"], ["embuscade"]), 0, J(0, { ...DEF, cachee: true }));
  assert.equal(r.etat.attente, null); assert(!JSON.stringify(r.evenements).includes("archer"));
  assert(!JSON.stringify(R.vuePour(r.etat, 1).joueurs[0]).includes("archer")); assert(JSON.stringify(R.vuePour(r.etat, 0).joueurs[0]).includes("archer"));
  assert(!JSON.stringify(R.vuePour(r.etat, 0).joueurs[1]).includes("embuscade"));
  // Flip : attaquée, l'unité se révèle, le combat a lieu, puis l'effet (l'attaquant est détruit)
  e = f(base([], [], [u(80, "veteran")], [u(90, "archer", "def", true)], "battle"), 0, A(90));
  assert.equal(e.joueurs[0].plateau.length + e.joueurs[1].plateau.length, 0); assert.equal(e.joueurs[0].pv, 20);
  // Flip par changement de position, et en attaquant ; pas de flip si déjà visible
  assert.equal(f(base([], [], [u(80, "eclaireur", "def", true)]), 0, { type: "position", uid: 80 }).joueurs[0].main.length, 2);
  e = f(base([], [], [u(80, "eclaireur", "atk", true)], [], "battle"), 0, A("h1")); assert.equal(e.joueurs[0].main.length, 2); assert.equal(e.joueurs[1].pv, 19);
  assert.equal(f(base([], [], [u(80, "eclaireur", "def")]), 0, { type: "position", uid: 80 }).joueurs[0].main.length, 0);
  // Attaque annulée : le flip de l'attaquant a quand même lieu
  e = f(f(base([], ["esquive"], [u(80, "eclaireur", "atk", true)], [], "battle"), 0, A("h1")), 1, REP); assert.equal(e.joueurs[0].main.length, 2); assert.equal(e.joueurs[1].pv, 20);
  // Pièges : une chaîne se pose d'abord ; un piège se joue ou se pose
  e = f(base(["esquive"], []), 0, { type: "poser", index: 0 }); assert.equal(e.joueurs[0].magies.length, 1);
  e = f(base(["etude", "duelliste"], []), 0, { type: "poser", index: 0 }); assert.throws(() => f(e, 0, J(0, SPE)));
  e = f(e, 0, { type: "activer", uid: e.joueurs[0].magies[0].uid }); assert.equal(e.joueurs[0].main.length, 3); assert.equal(f(e, 0, J(0, SPE)).joueurs[0].plateau.length, 1);
  assert.throws(() => f(base(["trait"], []), 0, J(0)), "Trait sans cible");
  assert.throws(() => f(base(["esquive"], []), 0, J(0)), "une magie à condition ne se joue pas seule");
  // Embuscade, Esquive, chaîne à trois
  e = f(base(["veteran"], ["embuscade"]), 0, J(0, ATK)); assert.equal(R.aQui(e), 1); assert.throws(() => f(e, 0, FIN));
  assert.equal(f(e, 1, REP).joueurs[0].plateau.length, 0); assert.equal(f(e, 1, PASSE).joueurs[0].plateau.length, 1);
  e = base(["trait"], ["contresort"], [], [u(90, "archer")]); e.joueurs[0].magies = [{ uid: 300, carte: "contresort", visible: false }];
  e = f(f(e, 0, J(0, { cible: 90 })), 1, REP); assert.equal(R.aQui(e), 0);
  assert.equal(f(e, 0, PASSE).joueurs[1].plateau.length, 1); assert.equal(f(e, 0, { type: "repondre", uid: 300 }).joueurs[1].plateau.length, 0);
  // Une perte pendant le tour adverse débloque le Vengeur, puis s'efface
  e = base([], [], [u(80, "colosse")], [u(90, "archer")], "battle"); e.joueurs[1].main = ["vengeur"];
  e = f(f(e, 0, A(90)), 0, FIN); e.joueurs[1].normales = 0; assert(!R.blocage(e, 1, "vengeur"));
  e = f(f(e, 1, FIN), 0, FIN); e.joueurs[1].normales = 0; assert.equal(R.blocage(e, 1, "vengeur"), "speciale");
  // Durée, début de tour (visible seulement)
  e = f(base(["colosse"], []), 0, J(0, ATK));
  for (let i = 0; i < 4; i++) { e = f(e, i % 2, FIN); assert.equal(e.joueurs[0].plateau.length, 1); }
  assert.equal(f(e, 0, FIN).joueurs[0].plateau.length, 0);
  [[false, 12], [true, 10]].forEach(([cachee, pv]) => { e = base([], [], [], [u(90, "guerisseur", "def", cachee)]); e.joueurs[1].pv = 10; assert.equal(f(e, 0, FIN).joueurs[1].pv, pv); });
  // Loterie : 9, 3 ou 1 d'attaque, en attaquant ou attaquée en position d'attaque ; jamais en défense. La graine reste secrète.
  {
    const t = { 9: 0, 3: 0, 1: 0 }, avec = (x, g) => { x.hasard = g; return x; };
    for (let g = 0; g < 4000; g++) t[20 - f(avec(base([], [], [u(80, "vibecoder")], [], "battle"), g * 7919), 0, A("h1")).joueurs[1].pv]++;
    assert(Object.keys(t).length === 3 && Math.abs(t[9] - 1000) < 120 && Math.abs(t[3] - 2000) < 150 && Math.abs(t[1] - 1000) < 120, JSON.stringify(t));
    for (let g = 0; g < 40; g++) {
      const r = R.appliquer(avec(base([], [], [u(80, "veteran")], [u(90, "vibecoder")], "battle"), g), 0, A(90)), l = r.evenements.find((x) => x.t === "loterie");
      assert.deepEqual([r.etat.joueurs[0].plateau.length, r.etat.joueurs[1].plateau.length], l.force === 9 ? [0, 1] : [1, 0]); assert.notEqual(r.etat.hasard, g);
      const d = R.appliquer(avec(base([], [], [u(80, "archer")], [u(90, "vibecoder", "def")], "battle"), g), 0, A(90)); assert(!d.evenements.some((x) => x.t === "loterie")); assert.equal(d.etat.joueurs[1].plateau.length, 1);
    }
    e = base(["epee"], [], [u(80, "vibecoder")]); assert.equal(R.vuePour(e, 0).hasard, undefined);
    e = f(f(e, 0, J(0, { cible: 80 })), 0, { type: "battle" }); assert([9, 16, 18].includes(f(e, 0, A("h1")).joueurs[1].pv));
  }
  // Une carte inédite faite de briques existantes marche sans code
  C.essai = { nom: "Essai", type: "normale", niveau: 2, atk: 1, def: 1, effets: [{ quand: "mort", fait: "degats", n: 2, cible: "adversaires" }, { quand: "flip", fait: "defense", n: 3, cible: "autresAllies" }] };
  assert.deepEqual(Br.verifier(C.essai), []);
  e = f(base([], [], [u(80, "veteran")], [u(90, "essai", "def", true), u(91, "archer", "def")], "battle"), 0, A(90));
  assert.equal(e.joueurs[0].pv, 18); assert.equal(e.joueurs[1].plateau[0].def, 5);
  delete C.essai;
  // Magie simple posée : utilisable pendant le tour adverse, pas depuis la main
  e = base(["veteran"], ["trait"]); e.joueurs[1].main = ["trait"]; e = f(e, 0, J(0, ATK));
  assert.deepEqual(R.actionsPossibles(e, 1).map((a) => a.type + (a.uid || "")), ["repondre200", "passer"]);
  assert.equal(f(e, 1, { ...REP, cible: e.joueurs[0].plateau[0].uid }).joueurs[0].plateau.length, 0);
  // Contresort depuis la main pendant son propre tour
  e = base(["trait", "contresort"], ["contresort"], [], [u(90, "archer")]);
  e = f(f(e, 0, J(0, { cible: 90 })), 1, REP); assert.equal(f(e, 0, { type: "repondre", index: 0 }).joueurs[1].plateau.length, 0);
  // Continue : reste, s'applique aux unités présentes et futures, disparaît avec Rouille
  e = f(base(["banniere", "veteran"], [], [u(80, "archer")]), 0, J(0)); assert.equal(e.joueurs[0].plateau[0].atk, 4); assert(e.joueurs[0].magies[0].visible);
  e = f(e, 0, J(0, ATK)); assert.equal(e.joueurs[0].plateau[1].atk, 6);
  e = f(e, 0, FIN); e.joueurs[1].main = ["rouille"]; e = f(e, 1, J(0, { cible: e.joueurs[0].magies[0].uid })); assert.equal(e.joueurs[0].plateau[1].atk, 5); assert.equal(e.joueurs[0].magies.length, 0);
  e = f(base(["siege"], [], [], [u(90, "rempart", "def")]), 0, J(0)); assert.equal(e.joueurs[1].plateau[0].def, 5);
  e = f(f(base(["banniere"], ["contresort"], [u(80, "archer")]), 0, J(0)), 1, REP); assert.equal(e.joueurs[0].magies.length, 0); assert.equal(e.joueurs[0].plateau[0].atk, 3);
  // Équipement : sur sa propre unité visible, part avec elle ; ni posé, ni en réponse
  assert.throws(() => f(base(["epee"], [], [u(80, "archer", "def", true)]), 0, J(0, { cible: 80 })));
  e = f(base(["epee", "trait"], [], [u(80, "archer")], [u(90, "archer")]), 0, J(0, { cible: 80 })); assert.equal(e.joueurs[0].plateau[0].atk, 5); assert.equal(e.joueurs[0].magies.length, 1);
  e = f(e, 0, FIN); e.joueurs[1].main = ["trait"]; e = f(e, 1, J(0, { cible: 80 })); assert.equal(e.joueurs[0].magies.length, 0);
  assert.throws(() => f(base(["epee"], [], [u(80, "archer")]), 0, { type: "poser", index: 0 }));
  e = base(["veteran"], [], [], [u(90, "stratege")]); e.joueurs[1].main = ["epee"]; assert.equal(R.aQui(f(e, 0, J(0, ATK))), 0);
  // Il ne prend pas de place, et n'est pas une magie : ni Contresort, ni Taxe, ni Bourrasque, ni Polémiste. Rouille et Table renversée le détruisent.
  e = base(["epee", "epee", "carabine", "lunette", "duelliste", "banniere"], ["contresort"], [u(80, "archer")]); e.joueurs[1].magies.push({ uid: 290, carte: "taxe", visible: true });
  for (let i = 0; i < 4; i++) { e = f(e, 0, J(0, { cible: 80 })); assert.equal(R.aQui(e), 0); }
  assert.deepEqual([e.joueurs[0].plateau[0].atk, e.joueurs[0].magies.length, e.joueurs[0].pv], [12, 4, 20]); assert.throws(() => f(e, 0, J(0, SPE))); assert.equal(R.blocage(e, 0, "banniere"), null);
  e = f(e, 0, FIN); e.joueurs[1].main = ["bourrasque", "rouille", "table"]; e.joueurs[1].magies = []; e = f(e, 1, J(0)); assert.equal(e.joueurs[0].magies.length, 4);
  e = f(e, 1, J(0, { cible: e.joueurs[0].magies[2].uid })); assert.equal(e.joueurs[0].plateau[0].atk, 8); e = f(e, 1, J(0)); assert.equal(e.joueurs[0].magies.length, 0);
  // Veto annule un équipement : il va au cimetière
  e = f(f(base(["epee"], ["veto"], [u(80, "archer")]), 0, J(0, { cible: 80 })), 1, REP); assert.deepEqual([e.joueurs[0].plateau[0].atk, e.joueurs[0].cimetiere], [3, ["epee"]]);
  // Loyer : payé au début de son tour, la magie est détruite s'il est trop cher
  e = f(base(["banniere"], [], [u(80, "archer")]), 0, J(0)); e = f(f(e, 0, FIN), 1, FIN); assert.deepEqual([e.joueurs[0].pv, e.joueurs[0].magies.length], [19, 1]);
  e.joueurs[0].pv = 1; e = f(f(e, 0, FIN), 1, FIN); assert.deepEqual([e.joueurs[0].pv, e.joueurs[0].magies.length, e.joueurs[0].plateau[0].atk], [1, 0, 3]);
  // À quatre : ordre de réponse, élimination, tour suivant, vainqueur
  e = R.nouvellePartie(5, 0, 4); e.tour = 5; e.phase = "battle"; e.joueurs.forEach((j) => Object.assign(j, { main: [], magies: [] }));
  e.joueurs[0].plateau = [u(80, "colosse"), u(81, "veteran"), u(82, "champion")]; e.joueurs[2].plateau = [u(90, "archer")];
  [2, 3].forEach((j) => { e.joueurs[j].magies = [{ uid: 200 + j, carte: "esquive", visible: false }]; });
  e.joueurs[1].pv = 4; const e4 = e;
  assert.deepEqual([...new Set(R.actionsPossibles(e, 0).map((a) => a.cible))], ["h1", 90, "h3", undefined]);
  e = f(e, 0, A("h1", 81)); assert.equal(R.aQui(e), 2); e = f(e, 2, PASSE); assert.equal(R.aQui(e), 3); e = f(e, 3, PASSE);
  assert(e.joueurs[1].elimine); assert.equal(e.gagnant, null); assert.equal(e.actif, 0); assert.equal(f(e, 0, FIN).actif, 2);
  e = e4; e.joueurs[0].pv = 1; e.joueurs[2].plateau = [u(90, "rempart", "def")]; e.joueurs[2].magies = e.joueurs[3].magies = [];
  e = f(e, 0, A(90, 81)); assert(e.joueurs[0].elimine); assert.equal(e.actif, 1); assert.equal(e.pile.length, 0);
  // Échanges
  e = base(["mains", "dragon"], []); e.joueurs[1].main = ["trait", "etude", "epee"]; e = f(e, 0, J(0, { cible: "h1" })); assert.deepEqual(e.joueurs.map((j) => j.main), [["trait", "etude", "epee"], ["dragon"]]);
  e = base(["decks"], []); e.joueurs[0].deck = ["trait"]; e.joueurs[1].deck = ["dragon", "epee"]; e = f(e, 0, J(0, { cible: "h1" })); assert.deepEqual(e.joueurs.map((j) => j.deck), [["dragon", "epee"], ["trait"]]);
  // Résurrection : sacrifice payé d'avance, unité prête à attaquer, carte rendue à son propriétaire, Embuscade possible
  e = base(["resurrection"], []); e.joueurs[1].cimetiere = ["dragon", "trait"]; assert.equal(R.blocage(e, 0, "resurrection"), "cible");
  e = base(["resurrection"], ["embuscade"], [u(80, "eclaireur")]); e.joueurs[1].cimetiere = ["dragon", "trait"];
  assert(!R.actionsPossibles(e, 0).some((a) => a.carte === "1:trait"));
  e = f(e, 0, J(0, { cible: 80, carte: "1:dragon", mode: "atk" })); assert.equal(R.aQui(e), 1); assert.deepEqual(e.joueurs[0].plateau.map((x) => [x.carte, x.prete]), [["dragon", true]]);
  assert.deepEqual(e.joueurs[0].cimetiere.sort(), ["eclaireur", "resurrection"]); assert(f(e, 1, REP).joueurs[1].cimetiere.includes("dragon")); assert.equal(f(e, 1, PASSE).joueurs[0].plateau.length, 1);
  // Appel lointain : prend l'invocation normale, pas d'attaque ce tour, caché reste secret, pas d'exclusive
  e = base(["appel", "veteran"], ["contresort"]); e.joueurs[0].deck = ["rescape", "dragon", "trait"];
  assert.deepEqual([...new Set(R.actionsPossibles(e, 0).map((a) => a.carte).filter(Boolean))], ["0:dragon"]);
  r = R.appliquer(e, 0, J(0, { carte: "0:dragon", mode: "def", cachee: true })); { const v = R.vuePour(r.etat, 1); assert(!JSON.stringify([v.joueurs[0], v.pile]).includes("dragon")); }
  let e5 = f(r.etat, 1, PASSE); assert.equal(e5.joueurs[0].normales, 0); assert.equal(e5.joueurs[0].plateau[0].cachee, true); assert.equal(e5.joueurs[0].deck.length, 2); assert.throws(() => f(e5, 0, J(0, ATK)));
  e5 = f(r.etat, 1, REP); assert.equal(e5.joueurs[0].plateau.length, 0); assert.equal(e5.joueurs[0].deck.length, 3); assert.equal(e5.joueurs[0].normales, 0);
  // Spectre : seulement en spéciale, revient en main s'il a attaqué
  assert.throws(() => f(base(["spectre"], []), 0, J(0, ATK)));
  e = f(base(["spectre"], [], [u(80, "archer")]), 0, J(0, SPE)); assert.equal(f(e, 0, FIN).joueurs[0].plateau.length, 2);
  e = f(f(f(e, 0, { type: "battle" }), 0, A("h1", e.joueurs[0].plateau[1].uid)), 0, FIN); assert.deepEqual(e.joueurs[0].main, ["spectre"]); assert.equal(e.joueurs[0].plateau.length, 1); assert.equal(e.joueurs[1].pv, 16);
  // Revive express : agit seule depuis la main, une fois
  e = base([], [], [u(80, "dragon"), u(81, "veteran")], [], "battle"); e.joueurs[1].pv = 3; e.joueurs[1].main = ["revive"]; e = f(e, 0, A("h1"));
  assert.equal(e.joueurs[1].pv, 1); assert.deepEqual(e.joueurs[1].cimetiere, ["revive"]); assert.equal(f(e, 0, A("h1", 81)).gagnant, 0);
  assert.equal(R.actionsPossibles(base(["revive"], []), 0).filter((a) => a.index === 0).length, 0);
  // Stop : annule l'attaque et passe au tour suivant ; ne sert pas pendant son propre tour
  e = f(f(base([], ["stop"], [u(80, "dragon")], [], "battle"), 0, A("h1")), 1, REP); assert.equal(e.joueurs[1].pv, 20); assert.equal(e.actif, 1); assert.equal(e.phase, "strat");
  // Ta gueule se joue aussi depuis la main pendant le tour adverse ; une autre Réponse, non.
  e = base([], [], [u(80, "dragon")], [], "battle"); e.joueurs[1].main = ["stop", "miroir"]; e = f(e, 0, A("h1"));
  assert.deepEqual(R.actionsPossibles(e, 1).map((a) => a.type + (a.index ?? "")), ["repondre0", "passer"]);
  e = f(e, 1, { type: "repondre", index: 0 }); assert.deepEqual([e.joueurs[1].pv, e.actif, e.joueurs[1].cimetiere[0]], [20, 1, "stop"]);
  e = base(["veteran"], []); e.joueurs[1].main = ["stop"]; e = f(f(e, 0, J(0, ATK)), 1, { type: "repondre", index: 0 }); assert.deepEqual([e.joueurs[0].plateau.length, e.actif], [1, 1]);
  // Elle annule aussi une magie.
  e = base(["trait"], [], [], [u(90, "archer")]); e.joueurs[1].main = ["stop"]; e = f(f(e, 0, J(0, { cible: 90 })), 1, { type: "repondre", index: 0 }); assert.deepEqual([e.joueurs[1].plateau.length, e.actif], [1, 1]);
  e = f(f(base(["veteran"], ["stop"]), 0, J(0, ATK)), 1, REP); assert.equal(e.joueurs[0].plateau.length, 1); assert.equal(e.actif, 1);
  // ---- Cartes tirées des anciennes cartes ----
  const pv = (x) => x.joueurs.map((j) => j.pv), nb = (x) => x.joueurs.map((j) => j.plateau.length), M = (carte, o = {}) => ({ uid: 300, carte, visible: true, ...o });
  const att = (a, d, m1 = [], o = {}) => { const x = base([], m1, [u(80, a)], d, "battle"); Object.assign(x.joueurs[0], o); return x; };
  // Direct, coût d'attaque, double, sans dégâts, indestructible, garde
  assert.deepEqual(pv(f(att("faufileur", [u(90, "rempart", "def")]), 0, A("h1"))), [20, 18]);
  assert.deepEqual(pv(f(att("bouffon", [u(90, "rempart", "def")]), 0, A("h1"))), [18, 15]);
  assert.deepEqual(R.actionsPossibles(att("bouffon", [], [], { pv: 2 }), 0), [FIN]);
  e = f(f(att("doublelame", []), 0, A("h1")), 0, A("h1")); assert.equal(e.joueurs[1].pv, 14); assert.throws(() => f(e, 0, A("h1")));
  e = f(att("brute", [u(90, "veteran")]), 0, A(90)); assert.deepEqual([pv(e), nb(e)], [[20, 20], [1, 0]]); assert.deepEqual(R.actionsPossibles(att("brute", []), 0), [FIN]);
  e = f(att("veteran", [u(90, "dragonnet")]), 0, A(90)); assert.deepEqual([pv(e), nb(e)], [[20, 16], [1, 1]]);
  assert.throws(() => f(att("veteran", [u(90, "char", "def"), u(91, "archer")]), 0, A(91))); f(att("veteran", [u(90, "char", "def", true), u(91, "archer")]), 0, A(91));
  // Rapide, durée 1
  e = f(f(f(base(["comete"], []), 0, J(0, ATK)), 0, { type: "battle" }), 0, { ...A("h1"), uid: 1 }); assert.equal(e.joueurs[1].pv, 13); assert.deepEqual(nb(f(e, 0, FIN)), [0, 0]);
  e = f(base(["fonceur"], []), 0, J(0, { ...ATK, cachee: true })); assert.equal(e.joueurs[0].plateau[0].prete, false);
  // Bonus calculés
  const force = (x, i = 0) => [x.joueurs[0].plateau[i].atk, x.joueurs[0].plateau[i].def];
  e = f(base(["ambiance"], [], [u(80, "tyran")], [u(90, "archer")]), 0, J(0)); assert.deepEqual(force(e), [7, 7]); assert.equal(e.joueurs[1].plateau[0].atk, 1);
  e = base(["etude"], [], [u(80, "devoreur"), u(81, "meute")]); e.joueurs[0].cimetiere = ["archer", "dragon", "trait"]; e = f(e, 0, J(0)); assert.deepEqual([force(e), force(e, 1)], [[3, 3], [4, 2]]);
  e = f(base(["dresseur"], [], [u(80, "archer")]), 0, J(0, ATK)); assert.deepEqual([force(e), force(e, 1)], [[4, 3], [3, 3]]);
  // Bouclier et Porte-bonheur : une seule fois
  e = base(["trait", "trait"], [], [], [u(90, "increvable")]); e = f(e, 0, J(0, { cible: 90 })); assert.deepEqual(nb(e), [0, 1]); assert.deepEqual(nb(f(e, 0, J(0, { cible: 90 }))), [0, 0]);
  e = base(["trait", "trait"], [], [], [u(90, "archer")]); e.joueurs[1].magies = [M("grigri", { porteur: 90 })]; e = f(e, 0, J(0, { cible: 90 })); assert.deepEqual(nb(e), [0, 1]); assert.deepEqual(e.joueurs[1].cimetiere, ["grigri"]); assert.deepEqual(nb(f(e, 0, J(0, { cible: 90 }))), [0, 0]);
  // Lunette (Perçant), carabine (1 PV par tour)
  e = att("veteran", [u(90, "archer", "def")]); e.joueurs[0].magies = [M("lunette", { porteur: 80 })]; e.joueurs[0].plateau[0].atk = 6; assert.equal(f(e, 0, A(90)).joueurs[1].pv, 16);
  e = base([], [], [u(80, "archer")]); e.joueurs[0].magies = [M("carabine", { porteur: 80 })]; e = f(f(e, 0, FIN), 1, FIN); assert.equal(e.joueurs[0].pv, 19); assert.equal(e.joueurs[0].plateau[0].atk, 7);
  // Flips
  const flip = (id, p1 = [], p0 = []) => f(base([], [], [u(80, id, "def", true), ...p0], p1), 0, { type: "position", uid: 80 });
  e = flip("artificier", [u(90, "dragon"), u(91, "rempart", "def", true)]); assert.deepEqual([pv(e), nb(e)], [[18, 18], [0, 0]]);
  e = flip("devaluateur", [u(90, "veteran"), u(91, "rempart", "def", true)]); assert.deepEqual(e.joueurs[1].plateau.map((x) => [x.atk, x.def]), [[3, 2], [1, 7]]);
  e = base([], [], [u(80, "archiviste", "def", true)]); e.joueurs[0].cimetiere = ["dragon", "trait"]; { const t = e.joueurs[0].deck.length; e = f(e, 0, { type: "position", uid: 80 }); assert.deepEqual([e.joueurs[0].cimetiere.length, e.joueurs[0].deck.length, e.joueurs[0].main.length], [0, t + 1, 1]); }
  e = f(att("veteran", [u(90, "tisseuse", "def", true)]), 0, A(90)); assert.equal(e.actif, 1); assert.equal(flip("tisseuse").actif, 0);
  // Emprunt : rendu à la fin du tour ; le Chantage d'Alex reste définitif
  e = f(base(["charme"], [], [], [u(90, "dragon")]), 0, J(0, { cible: 90 })); assert.deepEqual(nb(e), [1, 0]); e = f(f(f(e, 0, { type: "battle" }), 0, A("h1", 90)), 0, FIN); assert.deepEqual([nb(e), pv(e)], [[0, 1], [20, 12]]); assert.equal(e.joueurs[1].plateau[0].proprio, undefined);
  e = f(base(["idole"], [], [], [u(90, "dragon")]), 0, J(0, { ...ATK, cible: 90 })); assert.deepEqual(nb(e), [2, 0]); assert.deepEqual(nb(f(e, 0, FIN)), [1, 1]);
  f(base(["idole"], []), 0, J(0, ATK));
  // Jetons
  e = f(base(["gardien"], []), 0, J(0, DEF)); assert.deepEqual(e.joueurs[0].plateau.map((x) => x.carte), ["gardien", "fauve", "fauve"]);
  e = f(f(base([], [], [u(80, "meneur", "def")]), 0, FIN), 1, FIN); assert.equal(e.joueurs[0].plateau[1].carte, "disciple"); e.joueurs[0].main = ["trounoir"]; e = f(e, 0, J(0)); assert(!e.joueurs[0].cimetiere.includes("disciple"));
  // Tue, mort, retour
  assert.deepEqual(pv(f(att("rival", [u(90, "archer", "def")]), 0, A(90))), [20, 18]); assert.equal(f(att("chasseur", [u(90, "archer", "def")]), 0, A(90)).joueurs[0].main.length, 1);
  assert.equal(f(att("veteran", [u(90, "erudit", "def")]), 0, A(90)).joueurs[1].main.length, 2);
  e = f(att("veteran", [u(90, "revenante", "def")]), 0, A(90)); assert.deepEqual([e.joueurs[1].main, e.joueurs[1].cimetiere], [["revenante"], []]);
  e = f(base(["gifleur"], [], [], [u(90, "archer")]), 0, J(0, { ...ATK, cible: 90 })); assert.equal(e.joueurs[1].plateau[0].atk, 0);
  e = base([], [], [u(80, "chiffonnier")]); e.joueurs[0].cimetiere = ["trait", "dragon"]; e = f(f(e, 0, FIN), 1, FIN); assert(e.joueurs[0].main.includes("dragon")); assert.deepEqual(e.joueurs[0].cimetiere, ["trait"]);
  // Stratège : une magie de la main pendant le tour adverse
  e = base(["veteran"], [], [], [u(90, "stratege", "def")]); e.joueurs[1].main = ["embuscade"]; e = f(e, 0, J(0, ATK)); assert.equal(R.aQui(e), 1); assert.equal(f(e, 1, { type: "repondre", index: 0 }).joueurs[0].plateau.length, 0);
  // PV : vol, addition, trop-plein, partage
  e = base(["braquage"], []); e.joueurs[0].pv = 10; assert.deepEqual(pv(f(e, 0, J(0))), [12, 18]);
  assert.deepEqual(pv(f(base(["addition"], [], [], [u(90, "archer"), u(91, "argile", "def", true)]), 0, J(0))), [20, 18]);
  e = base(["tropplein", "trait"], []); e.joueurs[1].main = ["trait", "etude", "epee"]; assert.deepEqual(pv(f(e, 0, J(0))), [19, 17]);
  e = base(["partage"], []); e.joueurs[0].pv = 3; e.joueurs[1].pv = 14; assert.deepEqual(pv(f(e, 0, J(0))), [9, 9]);
  // Coup de sang : s'efface en fin de tour
  e = f(base(["sang"], [], [u(80, "archer")]), 0, J(0)); assert.deepEqual(force(e), [6, 5]); assert.deepEqual(force(f(e, 0, FIN)), [3, 2]);
  // Surchauffe et Monde à l'envers : dégâts doublés ou soignants, jusqu'à la fin du tour ; un prix payé n'est pas touché
  e = f(base(["surchauffe"], [], [u(80, "archer")]), 0, J(0)); e = f(f(e, 0, { type: "battle" }), 0, A("h1")); assert.equal(e.joueurs[1].pv, 14); assert.equal(f(e, 0, FIN).meteo, null);
  e = att("veteran", [], ["envers"]); e.joueurs[1].pv = 8; e = f(f(e, 0, A("h1")), 1, REP); assert.equal(e.joueurs[1].pv, 13); assert.equal(f(e, 0, FIN).meteo, null);
  // Rideau de fumée
  e = att("veteran", []); e.joueurs[1].magies = [M("fumee")]; assert.equal(f(e, 0, A("h1")).joueurs[1].pv, 17);
  // PV du second d'un duel, selon le format
  assert.deepEqual([["normal", 2], ["libre", 2], ["libre", 3]].map(([x, n]) => R.nouvellePartie(5, 0, n, [], [], x).joueurs[1].pv), [19, 21, 15]);
  // Mains et pioches
  e = base(["pillage"], []); e.joueurs[0].deck = ["trait"]; e.joueurs[1].deck = ["dragon", "epee"]; e = f(e, 0, J(0)); assert.deepEqual([e.joueurs[0].main, e.joueurs[1].deck], [["dragon", "trait"], ["epee"]]);
  e = base(["mainforcee"], []); e.joueurs[1].main = ["trait", "epee", "dragon"]; e = f(e, 0, J(0, { cible: "h1" })); assert.equal(e.joueurs[1].main.length, 2); assert.equal(e.joueurs[1].cimetiere.length, 3);
  assert.equal(f(base(["donne", "trait", "epee"], []), 0, J(0)).joueurs[0].main.length, 3); assert.deepEqual(pv(f(base(["cadeau"], [], []), 0, J(0))), [20, 23]);
  // Soins sans plafond, même au-dessus des PV de départ
  assert.deepEqual(pv(f(base(["festin"], [], []), 0, J(0))), [25, 20]);
  e = base(["fouille"], []); assert.equal(R.blocage(e, 0, "fouille"), "cible"); e.joueurs[0].cimetiere = ["trait", "dragon"]; e = f(e, 0, J(0, { carte: "0:trait" })); assert.deepEqual([e.joueurs[0].main, [...e.joueurs[0].cimetiere].sort()], [["trait"], ["dragon", "fouille"]]);
  // Une Fouille ne reprend pas une Fouille : deux exemplaires se rejoueraient sans fin.
  e = base(["fouille"], []); e.joueurs[0].cimetiere = ["fouille"]; assert.equal(R.blocage(e, 0, "fouille"), "cible"); assert.throws(() => f(e, 0, J(0, { carte: "0:fouille" })));
  e = base([], []); e.joueurs[0].magies = [M("tirelaine", { reste: 3 })]; e.joueurs[1].main = ["trait", "epee"]; e = f(e, 0, FIN); e = f(e, 1, FIN); assert.equal(e.joueurs[1].cimetiere[0], "trait"); assert.equal(e.joueurs[1].main.length, 2);
  e = base([], []); e.joueurs[0].magies = [M("averse")]; e = f(f(e, 0, FIN), 1, FIN); assert.deepEqual(e.joueurs.map((j) => j.main.length), [2, 2]);
  // Table
  e = table("table"); assert.deepEqual(compte(e), [[0, 0], [0, 0]]); assert.equal(e.joueurs[0].main.length, 0);
  e = f(base(["nivellement"], [], [u(80, "archer")], [u(90, "dragon")]), 0, J(0)); assert.deepEqual([force(e), e.joueurs[1].plateau[0].atk], [[3, 3], 3]);
  e = f(base(["menage"], [], [u(80, "archer")], [u(90, "dragon"), u(91, "argile"), u(92, "eclaireur", "def", true)]), 0, J(0)); assert.deepEqual(nb(e), [0, 2]);
  e = f(base(["projecteurs", "mobilisation"], [], [], [u(90, "eclaireur", "def", true)]), 0, J(0)); assert.equal(e.joueurs[1].plateau[0].cachee, false); assert.equal(e.joueurs[1].main.length, 0); assert.equal(f(e, 0, J(0)).joueurs[1].plateau[0].mode, "atk");
  e = f(base(["casting", "veteran"], [], [u(80, "archer")]), 0, J(0, { cible: 80 })); assert.deepEqual(e.joueurs[0].main, ["veteran", "archer"]); assert.equal(f(f(e, 0, J(0, ATK)), 0, J(0, ATK)).joueurs[0].plateau.length, 2);
  assert.equal(f(base(["renforts"], []), 0, J(0)).joueurs[0].normales, 3);
  // Frayeur, Veto, Déviation, Taxe, Trêve
  e = f(f(base(["veteran"], ["frayeur"], [u(80, "dragon")]), 0, J(0, ATK)), 1, REP); assert.deepEqual(R.actionsPossibles(f(e, 0, { type: "battle" }), 0), [FIN]);
  e = f(f(att("dragon", [], ["veto"]), 0, A("h1")), 1, REP); assert.deepEqual(pv(e), [20, 17]); e = att("dragon", [], ["veto"]); e.joueurs[1].pv = 3; assert.equal(R.aQui(f(e, 0, A("h1"))), 0);
  e = f(f(base(["gardien"], ["veto"]), 0, J(0, DEF)), 1, REP); assert.deepEqual(nb(e), [1, 0]);
  e = att("dragon", [], ["deviation"]); assert.equal(f(f(e, 0, A("h1")), 1, REP).joueurs[1].pv, 20); e.joueurs[0].plateau.push(u(81, "archer")); e = f(f(e, 0, A("h1")), 1, REP); assert.deepEqual([pv(e), nb(e)], [[15, 20], [1, 0]]);
  e = base(["etude"], []); e.joueurs[1].magies = [M("taxe")]; assert.deepEqual(pv(f(e, 0, J(0))), [18, 20]);
  e = f(base(["treve"], [], [u(80, "dragon")], [u(90, "veteran")]), 0, J(0)); assert.deepEqual(R.actionsPossibles(f(e, 0, { type: "battle" }), 0), [FIN]); e = f(e, 0, FIN); assert.deepEqual(R.actionsPossibles(f(e, 1, { type: "battle" }), 1), [FIN]); e = f(f(e, 1, FIN), 0, FIN); assert.equal(e.joueurs[0].magies.length, 0);
  // Dernière carte : trois fins de tour à tenir, puis victoire
  assert.equal(R.blocage(base(["derniere", "trait", "etude"], []), 0, "derniere"), "condition");
  e = f(base(["derniere"], []), 0, J(0)); for (let i = 0; i < 4; i++) { e = f(e, i % 2, FIN); assert.equal(e.gagnant, null); } assert.equal(f(e, 0, FIN).gagnant, 0);
  // Résurrection d'une unité à cible : elle vise seule la plus forte
  e = base(["resurrection"], [], [u(80, "eclaireur")], [u(90, "archer"), u(91, "dragon")]); e.joueurs[0].cimetiere = ["gifleur"]; e = f(e, 0, J(0, { cible: 80, carte: "0:gifleur", mode: "atk" })); assert.equal(e.joueurs[1].plateau[1].atk, 5);
  // Pouvoir activable : une fois par tour, en Strat ou en Battle, unité visible, même arrivée ce tour ; elle attaque quand même
  const P = (uid, o = {}) => ({ type: "pouvoir", uid, ...o });
  e = base([], [], [u(80, "saboteur")], [u(90, "rempart", "def"), u(91, "archer", "def", true)]); assert.throws(() => f(e, 0, P(80, { cible: 91 })), "cible cachée");
  e = f(e, 0, P(80, { cible: 90 })); assert.equal(e.joueurs[1].plateau[0].def, 4); assert.throws(() => f(e, 0, P(80, { cible: 90 })), "une fois par tour");
  assert(R.actionsPossibles(f(e, 0, { type: "battle" }), 0).some((a) => a.type === "attaquer" && a.uid === 80));
  e = f(f(e, 0, FIN), 1, FIN); assert.equal(e.joueurs[1].plateau[0].def, 7); assert.equal(f(f(e, 0, { type: "battle" }), 0, P(80, { cible: 90 })).joueurs[1].plateau[0].def, 4);
  e = base([], [], [u(80, "saboteur", "def", true)], [u(90, "rempart", "def")]); assert(!R.actionsPossibles(e, 0).some((a) => a.type === "pouvoir")); assert(!R.actionsPossibles({ ...e, actif: 1 }, 0).length);
  e = f(base(["entremetteur"], []), 0, J(0, ATK)); assert.equal(f(e, 0, P(e.joueurs[0].plateau[0].uid, { cible: e.joueurs[0].plateau[0].uid })).joueurs[0].plateau[0].atk, 5);
  // On peut y répondre : Veto l'annule, il reste dépensé. Indic révèle sans flip.
  e = f(f(base([], ["veto"], [u(80, "entremetteur")]), 0, P(80, { cible: 80 })), 1, REP); assert.equal(e.joueurs[0].plateau[0].atk, 3); assert.throws(() => f(e, 0, P(80, { cible: 80 })));
  e = f(base([], [], [u(80, "indic")], [u(90, "eclaireur", "def", true)]), 0, P(80, { cible: 90 })); assert.deepEqual([e.joueurs[1].plateau[0].cachee, e.joueurs[1].main.length], [false, 0]); assert(!R.actionsPossibles(e, 0).some((a) => a.type === "pouvoir"));
  // Prix en PV
  C.essai = { nom: "Essai", type: "normale", niveau: 2, atk: 1, def: 1, prixPouvoir: 2, effets: [{ quand: "pouvoir", fait: "pioche", n: 1 }] }; assert.deepEqual(Br.verifier(C.essai), []); assert.equal(Br.texte(C.essai), "Pouvoir (2 PV) : pioche 1 carte.");
  e = base([], [], [u(80, "essai")]); assert.deepEqual([f(e, 0, P(80)).joueurs[0].pv, f(e, 0, P(80)).joueurs[0].main.length], [18, 1]); e.joueurs[0].pv = 2; assert.throws(() => f(e, 0, P(80))); delete C.essai;
  // Le bot ne rate pas une victoire : attaquant direct laissé en défense, ou bloqueur à écarter d'abord
  const joue = (x, niveau) => { for (let i = 0; i < 12 && x.gagnant === null && x.actif === 0; i++) x = f(x, R.aQui(x), B.choisir(R.vuePour(x, R.aQui(x)), R.aQui(x), niveau)); return x.gagnant; };
  [2, 3].forEach((niveau) => {
    e = base([], [], [u(80, "faufileur", "def")], [u(90, "dragon")]); e.joueurs[1].pv = 2; assert.equal(joue(e, niveau), 0, "direct " + niveau);
    e = base([], [], [u(80, "veteran", "def"), u(81, "champion", "def")], [u(90, "archer", "def")]); e.joueurs[1].pv = 5; assert.equal(joue(e, niveau), 0, "bloqueur " + niveau);
  });
  // Roue : chances respectées, tirage secret, mêmes graines mêmes résultats, réactions à chaque roue (loterie comprise)
  {
    const n = {}, lancer = (g) => { const x = base([], [], [u(80, "croupier"), u(81, "mascotte")]); x.hasard = g * 7919; x.joueurs[0].magies = [M("bookmaker")]; return x; };
    for (let g = 0; g < 4000; g++) { const r = R.appliquer(lancer(g), 0, P(80)), k = r.evenements.find((x) => x.t === "roue").tire; n[k] = (n[k] || 0) + 1; if (g < 50) { assert.deepEqual(R.appliquer(lancer(g), 0, P(80)), r); assert.deepEqual([pv(r.etat), r.etat.joueurs[0].main.length, r.etat.joueurs[0].plateau[1].atk], [[[20, 19], 1, 2], [[20, 17], 0, 2], [[17, 19], 0, 2]][k]); } }
    assert(Math.abs(n[0] - 2000) < 150 && Math.abs(n[1] - 1200) < 140 && Math.abs(n[2] - 800) < 120, JSON.stringify(n));
    // Le bot décide pareil quelle que soit la graine : il ne la voit pas.
    [1, 2, 3].forEach((niveau) => assert.equal(new Set([1, 2, 3, 4, 5, 6].map((g) => JSON.stringify(B.choisir(R.vuePour(lancer(g), 0), 0, niveau)))).size, 1));
    e = base([], [], [u(80, "vibecoder"), u(81, "mascotte")], [], "battle"); e = f(e, 0, A("h1")); assert.equal(e.joueurs[0].plateau[1].atk, 2);
    for (let g = 0; g < 30; g++) { e = base(["roulette"], [], [u(80, "archer")], [u(90, "dragon"), u(91, "veteran")]); e.hasard = g * 7919; const r = R.appliquer(e, 0, J(0)); assert.deepEqual(nb(r.etat), [[1, 0], [1, 1], [0, 2]][r.evenements.find((x) => x.t === "roue").tire]); }
    assert.equal(Br.verifier({ nom: "X", type: "magie", points: 1, effets: [{ fait: "roue", cases: [{ p: 50, effets: [] }, { p: 40, effets: [] }] }] }).length, 1);
  }
  // Équipement : va chercher, compte, reprend, pioche ; casque qui revient, baffes qui font attaquer deux fois
  e = base(["armurier"], []); e.joueurs[0].deck = ["trait", "epee", "dragon"]; assert.equal(R.appliquer(R.vuePour(e, 0), 0, J(0, ATK)).etat.joueurs[0].main[0], "epee"); e = f(e, 0, J(0, ATK)); assert.deepEqual([e.joueurs[0].main, e.joueurs[0].deck], [["epee"], ["trait", "dragon"]]);
  e = base(["epee", "casque"], [], [u(80, "portemanteau"), u(81, "vendeur")]); e = f(f(e, 0, J(0, { cible: 80 })), 0, J(0, { cible: 80 })); assert.deepEqual([force(e), e.joueurs[0].main.length], [[8, 7], 2]);
  e = f(e, 0, FIN); e.joueurs[1].main = ["trait"]; e = f(e, 1, J(0, { cible: 80 })); assert(e.joueurs[0].main.includes("casque") && e.joueurs[0].cimetiere.includes("epee")); assert.equal(e.joueurs[0].magies.length, 0);
  e = base([], [], [u(80, "recycleur")]); e.joueurs[0].cimetiere = ["epee", "lunette", "trait"]; e = f(e, 0, P(80)); assert.deepEqual([e.joueurs[0].main, e.joueurs[0].cimetiere], [["lunette"], ["epee", "trait"]]);
  e = base([], [], [u(80, "recycleur")]); e.joueurs[0].cimetiere = ["trait"]; assert(!R.actionsPossibles(e, 0).some((a) => a.type === "pouvoir"));
  e = f(f(base(["doublons"], [], [u(80, "archer")]), 0, J(0, { cible: 80 })), 0, { type: "battle" }); e = f(f(e, 0, A("h1")), 0, A("h1")); assert.equal(e.joueurs[1].pv, 12); assert.throws(() => f(e, 0, A("h1")));
  // Baffes : valables sur une unité empruntée, perdues avec l'équipement
  e = base(["charme"], [], [], [u(90, "archer")]); e.joueurs[1].magies = [M("doublons", { porteur: 90 })]; e = f(f(e, 0, J(0, { cible: 90 })), 0, { type: "battle" }); e = f(f(e, 0, A("h1", 90)), 0, A("h1", 90)); assert.equal(e.joueurs[1].pv, 12);
  e = base([], ["rouille"], [u(80, "archer")], [], "battle"); e.joueurs[0].magies = [M("doublons", { porteur: 80 })]; e = f(f(e, 0, A("h1")), 1, { ...REP, cible: 300 }); assert.deepEqual(R.actionsPossibles(e, 0), [FIN]);
  // Mélange : l'ordre reste inconnu dans la vue du joueur
  e = base([], [], [u(80, "archiviste", "def", true)]); e.joueurs[0].cimetiere = ["dragon", "trait", "epee"]; assert.deepEqual(R.appliquer(R.vuePour(e, 0), 0, { type: "position", uid: 80 }).etat.joueurs[0].main, ["?"]);
  // Magie : chaque magie jouée compte, sauf annulée ; reprise payée 2 PV ; force selon le cimetière
  e = f(base(["etude", "epee"], [], [u(80, "podcasteur"), u(81, "archimage")]), 0, J(0)); assert.deepEqual([pv(e), force(e, 1)], [[20, 19], [4, 5]]); assert.deepEqual(pv(f(e, 0, J(0, { cible: 80 }))), [20, 19]);
  assert.deepEqual(pv(f(f(base(["etude"], ["contresort"], [u(80, "podcasteur")]), 0, J(0)), 1, REP)), [20, 20]);
  e = base([], [], [u(80, "plagiaire")]); e.joueurs[0].cimetiere = ["trait", "etude", "epee"]; e = f(e, 0, P(80)); assert.deepEqual([e.joueurs[0].pv, e.joueurs[0].main], [18, ["etude"]]);
  // Flip : recacher permet de refaire le flip, et redevient secret pour l'adversaire
  e = f(base([], [], [u(80, "cacheur"), u(81, "eclaireur"), u(82, "voyeur")]), 0, P(80, { cible: 81 })); assert.deepEqual([e.joueurs[0].plateau[1].cachee, e.joueurs[0].plateau[1].mode], [true, "def"]); assert(!JSON.stringify(R.vuePour(e, 1).joueurs[0].plateau).includes("eclaireur"));
  e = f(e, 0, { type: "position", uid: 81 }); assert.deepEqual([e.joueurs[0].main.length, pv(e)], [2, [20, 18]]);
  e = f(base(["rideau"], [], [u(80, "archer"), u(81, "bandit", "def", true)]), 0, J(0)); assert(e.joueurs[0].plateau.every((x) => x.cachee && x.mode === "def")); assert.equal(e.joueurs[0].main.length, 1);
  // Unité retournée par une attaque adverse, ou en attaquant
  assert.deepEqual(pv(f(base([], [], [u(80, "archer")], [u(90, "rempart", "def", true), u(91, "voyeur")], "battle"), 0, A(90))), [14, 20]);
  assert.deepEqual(pv(f(base([], [], [u(80, "archer", "atk", true), u(81, "voyeur")], [], "battle"), 0, A("h1"))), [20, 15]);
  // Pas de Battle au premier tour
  assert(!R.actionsPossibles(R.nouvellePartie(5, 0), 0).some((a) => a.type === "battle"));
}

Object.assign(R.REGLAGES, RG);
const r = { places: Array(NB).fill(0), n: N, premier: 0, fatigue: 0, chaines: 0, cachees: 0, tours: [], jouees: {}, gagnees: {} };
for (let g = D; g < D + N; g++) {
  const p = g % NB, vues = Array.from({ length: NB }, () => new Set());
  let e = R.nouvellePartie(g * 104729 + 1, p, NB, format ? vues.map(() => K.liste(K.TIRAGES[format] ? K.tirer(format) : K.completer({}, format))) : [], [], format), actions = 0;
  const CARTES_EN_JEU = e.joueurs.reduce((t, j) => t + j.deck.length + j.main.length, 0);
  while (e.gagnant === null) {
    const n = R.aQui(e), avant = JSON.stringify(e), a = B.choisir(R.vuePour(e, n), n), s = R.appliquer(e, n, a);
    assert.equal(JSON.stringify(e), avant);
    const m = e.joueurs[n], jouee = a.type === "jouer" ? m.main[a.index] : ["activer", "repondre"].includes(a.type) ? (a.uid ? m.magies.find((x) => x.uid === a.uid).carte : m.main[a.index]) : null;
    if (jouee) vues[n].add(jouee);
    if (a.type === "repondre") r.chaines++;
    if (a.cachee) r.cachees++;
    e = s.etat;
    assert.equal(e.pile.length > 0, e.attente !== null);
    e.joueurs.forEach((j) => assert(j.plateau.length <= 5 && j.main.length <= 8 && Number.isInteger(j.pv) && j.plateau.every((x) => x.rendre === undefined || e.phase !== "fin") && j.normales >= 0 && j.magies.filter((m) => !m.porteur).length <= 3 && (!j.elimine || !j.plateau.length) && j.plateau.every((u) => !u.mort && u.atk >= 0)));
    // Aucune carte ne se perd ni ne se duplique
    if (!e.pile.length && !e.joueurs.some((j) => j.elimine)) assert.equal(e.joueurs.reduce((t, j) => t + j.deck.length + j.main.length + j.plateau.filter((u) => !C[u.carte].jeton).length + j.magies.length + j.cimetiere.length, 0), CARTES_EN_JEU);
    assert(++actions < 3000, "partie sans fin");
  }
  r.places[(e.gagnant - p + NB) % NB]++;
  if (e.joueurs.some((j) => j.fatigue)) r.fatigue++;
  r.tours.push(Math.ceil(e.tour / NB));
  vues.forEach((s, n) => s.forEach((c) => { r.jouees[c] = (r.jouees[c] || 0) + 1; if (e.gagnant === n) r.gagnees[c] = (r.gagnees[c] || 0) + 1; }));
}
r.tours.sort((a, b) => a - b);
console.log(`${N} parties OK. Victoires selon l'ordre ${r.places.map((x) => (100 * x / N).toFixed(0)).join("/")} %. Tours : médiane ${r.tours[N >> 1]}, min ${r.tours[0]}, max ${r.tours[N - 1]}. Deck vidé ${(100 * r.fatigue / N).toFixed(1)} %. Par partie : réponses ${(r.chaines / N).toFixed(1)}, unités cachées ${(r.cachees / N).toFixed(1)}`);
console.log(PIOCHABLES.map((c) => [c, 100 * (r.gagnees[c] || 0) / r.jouees[c], r.jouees[c] / N / NB]).sort((a, b) => b[1] - a[1]).map(([c, p, q]) => `${c} ${p.toFixed(0)} (jouée ${(100 * q).toFixed(0)})`).join(", "));
