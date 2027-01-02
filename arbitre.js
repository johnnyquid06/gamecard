// Arbitre d'une partie à plusieurs humains : il garde le vrai état, vérifie les coups, joue les bots et tient le chrono.
// Ni affichage ni réseau ici : il parle à chaque siège par envoyer(siège, message), et ne lui dit que ce qu'il a le droit de voir.
// Messages : { t: "coup", pas, n, action, etat, evenements } | { t: "chrono", pas, j, ms } | { t: "remplace", j } | { t: "refus", pas } | { t: "arret" }
const Arbitre = (() => {
  const R = typeof Regles !== "undefined" ? Regles : require("./regles.js");
  const B = typeof Bot !== "undefined" ? Bot : require("./bot.js");
  // En millisecondes. rendu : temps laissé à un écran pour montrer le coup précédent, avant que le chrono parte quand même.
  // absent : tour d'un joueur qui a laissé filer son tour précédent.
  const DELAIS = { reponse: 15000, tour: 60000, absent: 15000, rendu: 20000, bot: 250 };
  const CLES = ["type", "index", "uid", "cible", "mode", "cachee", "speciale", "carte"];
  const propre = (a) => Object.fromEntries(CLES.filter((k) => a && a[k] !== undefined).map((k) => [k, a[k]]));

  // humains : les sièges tenus par des joueurs. fini : appelé une fois, quand il n'y a plus rien à arbitrer.
  function creer({ etat, humains, envoyer, fini = () => {}, delais = {}, niveau = 2 }) {
    const D = { ...DELAIS, ...delais };
    let e = etat, pas = 0, minuteur = null, clos = false;
    const sieges = etat.joueurs.map((_, j) => ({ humain: humains.includes(j), vu: -1, absent: false }));
    const aTous = (f) => sieges.forEach((s, j) => { if (s.humain) envoyer(j, f(j)); });
    const apres = (ms, f) => { clearTimeout(minuteur); minuteur = setTimeout(f, ms); };
    const delai = (j) => (e.attente === j ? D.reponse : sieges[j].absent ? D.absent : D.tour);
    const tousVus = () => sieges.every((s) => !s.humain || s.vu >= pas);

    function fermer() {
      if (clos) return;
      clos = true; clearTimeout(minuteur); fini();
    }
    function suite() {
      clearTimeout(minuteur);
      if (clos) return;
      if (e.gagnant !== null) return fermer();
      if (!sieges.some((s, j) => s.humain && !e.joueurs[j].elimine)) { aTous(() => ({ t: "arret" })); return fermer(); }
      const qui = R.aQui(e), s = sieges[qui];
      if (!s.humain) apres(tousVus() ? D.bot : D.rendu, () => jouer(qui, B.choisir(R.vuePour(e, qui), qui, niveau)));
      else {
        apres(delai(qui) + (s.vu >= pas ? 0 : D.rendu), () => {
          if (e.attente === null) s.absent = true;
          jouer(qui, { type: e.attente === qui ? "passer" : "fin" });
        });
        // Tout le monde voit qui est attendu, et combien de temps il lui reste.
        if (s.vu >= pas) aTous(() => ({ t: "chrono", pas, j: qui, ms: delai(qui) }));
      }
    }
    function diffuser(n, action, r) {
      const avant = e;
      e = r.etat; pas++;
      aTous((j) => ({ t: "coup", pas, n, action: action.cachee && j !== n ? { ...action, carte: undefined } : action, etat: R.vuePour(e, j), evenements: R.evenementsPour(avant, r.evenements, j) }));
      suite();
    }
    const jouer = (n, action) => diffuser(n, action, R.appliquer(e, n, action));

    return {
      // Un joueur propose un coup. numero : le dernier coup qu'il a vu ; un coup en retard est ignoré.
      proposer(j, numero, action) {
        if (clos || !sieges[j].humain || numero !== pas || R.aQui(e) !== j) return;
        const a = propre(action);
        let r;
        try { r = R.appliquer(e, j, a); } catch { return envoyer(j, { t: "refus", pas }); }
        sieges[j].absent = false;
        diffuser(j, a, r);
      },
      // L'écran d'un joueur a fini de montrer un coup : son chrono, ou le bot, peut partir.
      vu(j, numero) {
        const s = sieges[j], tous = tousVus();
        if (clos || numero !== pas || s.vu >= pas) return;
        s.vu = pas;
        const qui = R.aQui(e);
        if (qui === j || (!sieges[qui].humain && !tous && tousVus())) suite();
      },
      // Parti ou coupé : un bot prend la place, la partie continue.
      remplacer(j) {
        if (clos || !sieges[j].humain) return;
        sieges[j].humain = false;
        if (!e.joueurs[j].elimine) aTous(() => ({ t: "remplace", j }));
        suite();
      },
      // Forfait : à deux, l'autre gagne. À plus, un bot termine la partie à sa place.
      abandonner(j) {
        if (clos || !sieges[j].humain) return;
        if (e.joueurs.length > 2) return this.remplacer(j);
        sieges[j].humain = false;
        diffuser(j, { type: "forfait" }, R.abandonner(e, j));
      },
      demarrer: suite, fermer, estClos: () => clos, etat: () => e,
    };
  }
  return { DELAIS, creer };
})();
if (typeof module !== "undefined") module.exports = Arbitre;
