// node tests/reseau.js [parties] : parties en réseau sans réseau. Des joueurs simulés ne connaissent que ce que l'arbitre leur envoie.
// Vérifie que leur vue suffit pour jouer, qu'elle ne trahit rien, et que départs, forfaits et chronos ne bloquent jamais une partie.
const assert = require("node:assert/strict"), R = require("../regles.js"), B = require("../bot.js"), K = require("../decks.js"), A = require("../arbitre.js"), C = require("../cartes.js");
const N = +process.argv[2] || 120, bilan = { coups: 0, refus: 0, remplaces: 0, expires: 0, chronos: 0, arrets: 0, max: 0 };

function verifierVue(e, n) {
  assert.equal(e.hasard, undefined);
  e.joueurs.forEach((j, k) => {
    assert(j.deck.every((x) => x === "?"));
    if (k === n) return;
    assert(!j.deckTrie && j.main.every((x) => x === "?"));
    assert(j.magies.every((m) => m.visible || m.carte === "?") && j.plateau.every((u) => !u.cachee || (u.carte === "?" && u.atk === null)));
  });
  e.pile.forEach((x) => assert(!x.cachee || x.j === n || x.choisie === "?:?"));
}

const partie = (g) => new Promise((fin, rate) => {
  const nb = 2 + (g % 3), humains = Array.from({ length: 2 + (g % (nb - 1)) }, (_, i) => i), format = ["normal", "equilibre", "full"][g % 3];
  const etat = R.nouvellePartie(g * 7919 + 3, g % nb, nb, Array.from({ length: nb }, () => K.liste(K.TIRAGES[format] ? K.tirer(format) : K.completer({}, format))), [], format === "full" ? "libre" : "normal");
  const vues = [], pas = Array(nb).fill(0), partis = new Set(), dort = g % 5 === 0 ? 1 : -1;
  const garde = setTimeout(() => rate(new Error(`partie ${g} bloquée au tour ${arbitre.etat().tour}`)), 50000);
  const reagir = (j) => setTimeout(() => {
    if (partis.has(j) || arbitre.estClos()) return;
    const e = vues[j], n = pas[j];
    arbitre.vu(j, n);
    if (e.gagnant !== null || R.aQui(e) !== j || j === dort) return;
    // De temps en temps, quelqu'un s'en va, ou envoie n'importe quoi.
    if (g % 4 === 1 && e.tour > 4 && j === humains.length - 1) { partis.add(j); bilan.remplaces++; return g % 8 === 1 ? arbitre.abandonner(j) : arbitre.remplacer(j); }
    if (g % 7 === 0 && e.tour % 3 === 0) { arbitre.proposer(j, n, { type: "attaquer", uid: 9999, cible: "h0" }); arbitre.proposer(j, n - 1, { type: "fin" }); arbitre.proposer(j, n, null); }
    assert.deepEqual(R.vuePour(e, j), e, "une vue repassée ne change pas");
    arbitre.proposer(j, n, JSON.parse(JSON.stringify(B.choisir(e, j, 2))));
  }, 0);
  const recevoir = (j, brut) => {
    const m = JSON.parse(JSON.stringify(brut));
    if (m.t === "refus") { bilan.refus++; return; }
    if (m.t === "arret") bilan.arrets++;
    // Le chrono annoncé concerne le joueur attendu, au coup en cours.
    if (m.t === "chrono") { bilan.chronos++; assert(m.pas === pas[j] && m.j === R.aQui(vues[j]) && m.ms > 0); }
    if (m.t !== "coup") return;
    assert.equal(m.pas, pas[j] + 1);
    verifierVue(m.etat, j);
    if (m.action.cachee && m.n !== j) assert.equal(m.action.carte, undefined);
    m.evenements.forEach((x) => assert(!x.carte || C[x.carte] || x.carte === "?"));
    if (j === dort && m.n === j) bilan.expires++;
    bilan.coups++; bilan.max = Math.max(bilan.max, JSON.stringify(m).length);
    pas[j] = m.pas; vues[j] = m.etat;
    reagir(j);
  };
  const arbitre = A.creer({ etat, humains, envoyer: (j, m) => { try { recevoir(j, m); } catch (err) { rate(err); } }, delais: { reponse: dort < 0 ? 40000 : 5, tour: dort < 0 ? 40000 : 5, absent: 2, rendu: dort < 0 ? 40000 : 5, bot: 0 }, fini: () => { clearTimeout(garde); fin(); } });
  humains.forEach((j) => { vues[j] = R.vuePour(etat, j); reagir(j); });
  arbitre.demarrer();
});

// Une unité cachée renvoyée en main garde son secret, sauf pour son propriétaire ; révélée juste avant, elle est publique.
{
  const avant = { joueurs: [{ plateau: [{ uid: 5, cachee: true }] }, { plateau: [] }] }, ev = [{ t: "retour", j: 0, uid: 5, carte: "trait" }];
  assert.equal(R.evenementsPour(avant, ev, 1)[0].carte, "?");
  assert.equal(R.evenementsPour(avant, ev, 0)[0].carte, "trait");
  assert.equal(R.evenementsPour(avant, [{ t: "flip", j: 0, uid: 5, carte: "trait" }, ...ev], 1)[1].carte, "trait");
}
Promise.all(Array.from({ length: N }, (_, g) => partie(g))).then(() => { assert(bilan.refus && bilan.remplaces && bilan.expires && bilan.chronos); console.log(`${N} parties en réseau OK.`, bilan); process.exit(0); }, (err) => { console.error(err); process.exit(1); });
