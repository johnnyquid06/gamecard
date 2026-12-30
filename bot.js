// Bot simple : il essaie chaque action, et la suivante, puis garde celle qui donne la meilleure situation.
// Il ne reçoit que vuePour(etat, n), donc il ne triche pas.
const Bot = (() => {
  const C = typeof CARTES !== "undefined" ? CARTES : require("./cartes.js");
  const R = typeof Regles !== "undefined" ? Regles : require("./regles.js");
  const SUPPOSE = { atk: 3, def: 4 }; // ce qu'il imagine d'une unité cachée
  const somme = (l, f) => l.reduce((s, x) => s + f(x), 0);
  const a = (u, quand) => ((C[u.carte] || {}).effets || []).some((f) => f.quand === quand);

  // Attaque sur laquelle compter : le tirage le plus faible d'une loterie.
  const sure = (u) => { const l = (C[u.carte] || {}).loterie; return l ? Math.ceil(u.atk / Math.max(...l)) : u.atk; };

  function valeur(u) {
    let v = 1 + u.atk * 0.8 + u.def * 0.35;
    const c = C[u.carte] || {};
    if (u.cachee && a(u, "flipAttaque")) v += 2;
    if (c.direct || c.double || c.intuable || c.garde || c.vif || c.aura) v += 1.5;
    if (c.bouclier && !u.brise) v += 2;
    if (!u.cachee && ["repeche", "jeton"].some((f) => (c.effets || []).some((x) => x.quand === "debut" && x.fait === f))) v += 3;
    // Une unité empruntée repart à la fin du tour.
    if (u.rendre !== undefined) v *= 0.4;
    if (u.reste) v *= 0.4 + 0.15 * u.reste;
    if (u.cachee && a(u, "flip")) v += 3;
    if (!u.cachee && a(u, "debut") && C[u.carte].effets.some((f) => f.fait === "soin")) v += 1.5;
    return v;
  }

  function note(e, n) {
    if (e.gagnant !== null) return e.gagnant === n ? 1e6 : -1e6;
    const moi = e.joueurs[n];
    if (moi.elimine) return -1e6;
    const adv = R.autres(e, n).map((j) => e.joueurs[j]), ennemis = adv.flatMap((j) => j.plateau);
    // À plusieurs, chaque adversaire pèse un peu moins ; en éliminer un vaut cher.
    const poids = 1 / Math.sqrt(e.joueurs.length - 1);
    const force = Math.max(0, ...ennemis.map((u) => u.atk));
    let s = somme(moi.plateau, valeur) + moi.main.length * 1.5 + moi.magies.length * 1.7 + moi.pv * 0.35;
    s -= poids * somme(adv, (j) => 10 + somme(j.plateau, valeur) * 1.15 + j.main.length * 1.5 + j.magies.length * 1.7 + j.pv * 0.5);
    const terme = (j) => somme(j.magies.filter((m) => m.visible && C[m.carte] && (C[m.carte].effets || []).some((f) => f.fait === "gagne")), (m) => 8 + 6 * (3 - m.reste));
    s += terme(moi) - somme(adv, terme);
    // Une trêve active ne vaut que ce qu'elle empêche.
    const paix = (j) => j.magies.filter((m) => m.visible && C[m.carte] && C[m.carte].treve).length;
    if (paix(moi) || adv.some(paix)) s += 0.35 * (somme(ennemis, (u) => u.atk) - somme(moi.plateau, (u) => u.atk)) - 1.7 * paix(moi) + 1.7 * poids * somme(adv, paix);
    if (moi.pv < 6) s -= (6 - moi.pv) * 1.2;
    // Risque au prochain tour adverse
    for (const u of moi.plateau) {
      if (u.mode === "atk" && u.atk < force) s -= valeur(u) * 0.45 + (force - u.atk) * 0.35;
      if (u.mode === "def" && u.def < force) s -= valeur(u) * (u.cachee ? 0.15 : 0.4);
      if (u.mode === "atk") s += u.atk * 0.2;
      // Ce que l'unité pourrait attaquer ce tour
      if (e.phase === "strat" && e.actif === n && e.tour > 1 && u.mode === "atk" && u.prete) {
        if (adv.some((j) => !j.plateau.length)) s += u.atk * 0.45;
        else if (ennemis.some((d) => u.atk > (d.mode === "atk" ? d.atk : d.def))) s += 2;
      }
    }
    // Attaques que l'adversaire peut encore lancer ce tour.
    if (e.actif !== n && e.phase === "strat" && e.tour > 1) s -= 0.3 * somme(e.joueurs[e.actif].plateau.filter((u) => u.prete && u.mode === "atk"), (u) => u.atk);
    if (!moi.plateau.length) {
      const direct = somme(ennemis, (u) => u.atk);
      s -= 1.5 + direct * 0.3 * poids + (direct >= moi.pv ? 15 * poids : 0);
    }
    return s;
  }

  // Quand une magie fait choisir une carte, il ne regarde que les trois plus fortes.
  function elaguer(actions) {
    const force = (x) => { const c = C[x.split(":")[1]]; return c.atk === undefined ? 4 : c.atk + c.def * 0.4; };
    const top = new Set([...new Set(actions.filter((x) => x.carte).map((x) => x.carte))].sort((p, q) => force(q) - force(p)).slice(0, 3));
    return actions.filter((x) => !x.carte || top.has(x.carte));
  }

  const passives = ["fin", "battle", "passer"];
  function noteAvecSuite(vue, n, action) {
    const { etat } = R.appliquer(vue, n, action);
    let max = note(etat, n);
    if (vue.phase === "strat" && vue.attente === null && etat.attente === null && etat.actif === n) for (const b of elaguer(R.actionsPossibles(etat, n))) {
      if (!passives.includes(b.type)) max = Math.max(max, note(R.appliquer(etat, n, b).etat, n) - 0.01);
    }
    return max;
  }

  function choisir(vueBrute, n) {
    const vue = JSON.parse(JSON.stringify(vueBrute));
    vue.joueurs.forEach((j) => j.plateau.forEach((u) => { if (u.carte === "?") Object.assign(u, SUPPOSE, { atk0: SUPPOSE.atk, def0: SUPPOSE.def }); }));
    const actions = elaguer(R.actionsPossibles(vue, n));
    // Les attaques directes suffisent-elles à éliminer quelqu'un ?
    for (const j of R.autres(vue, n)) {
      const directes = actions.filter((x) => x.type === "attaquer" && x.cible === "h" + j);
      if (directes.length && !vue.meteo && !vue.joueurs[j].magies.some((m) => m.visible && C[m.carte].armure) && somme(directes, (x) => sure(R.chercher(vue, x.uid).u)) >= vue.joueurs[j].pv) return directes[0];
    }
    const passe = actions.find((x) => x.type === "passer");
    let mieux = passe || { type: "fin" };
    if (actions.some((x) => x.type === "battle") && vue.joueurs[n].plateau.some((u) => u.prete && u.mode === "atk")) mieux = { type: "battle" };
    let max = (passe ? note(R.appliquer(vue, n, passe).etat, n) : note(vue, n)) + 0.01;
    for (const x of actions) {
      if (passives.includes(x.type)) continue;
      // Il garde Ta gueule pour une attaque ou une magie, qu'elle soit posée ou en main.
      if (x.type === "repondre" && C[x.uid ? R.chercher(vue, x.uid, "magies").u.carte : vue.joueurs[n].main[x.index]].effets?.[0].fait === "finTour" && vue.pile[vue.pile.length - 1].t === "invocation") continue;
      const s = noteAvecSuite(vue, n, x);
      if (s > max) { max = s; mieux = x; }
    }
    return mieux;
  }
  return { choisir };
})();
if (typeof module !== "undefined") module.exports = Bot;
