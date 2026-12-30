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

  // naif : ne pense pas à ce que l'adversaire fera ensuite (niveau 1).
  function note(e, n, naif) {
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
    if (naif) return s;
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

  // La valeur moyenne d'une action selon f(situation). S'il y a un tirage, il examine chaque résultat, pondéré par ses chances : il ne connaît jamais le vrai.
  function esperer(vue, n, action, f) {
    const { etat, evenements } = R.appliquer(vue, n, action), x = evenements.find((y) => y.t === "roue" || y.t === "loterie");
    if (!x) return f(etat);
    const poids = x.t === "roue" ? C[x.carte].effets[x.effet].cases.map((k) => k.p) : C[x.carte].loterie.map(() => 1), total = poids.reduce((t, p) => t + p, 0);
    let avant = 0;
    return somme(poids, (p) => {
      const s = R.appliquer({ ...vue, sort: (avant + p / 2) / total }, n, action).etat;
      avant += p;
      delete s.sort;
      return (p / total) * f(s);
    });
  }

  const passives = ["fin", "battle", "passer"];
  function noteAvecSuite(vue, n, etat) {
    let max = note(etat, n);
    if (vue.phase === "strat" && vue.attente === null && etat.attente === null && etat.actif === n) for (const b of elaguer(R.actionsPossibles(etat, n))) {
      if (!passives.includes(b.type)) max = Math.max(max, esperer(etat, n, b, (s) => note(s, n)) - 0.01);
    }
    return max;
  }

  // Une attaque après l'autre, cherche à éliminer un adversaire pendant ce Battle, avec les tirages les plus défavorables.
  // Rend la première attaque à lancer, ou null. budget : nombre de situations à essayer.
  const vivants = (e, n) => R.autres(e, n).length;
  function assautFatal(e, n, budget = { reste: 150 }) {
    const l = R.actionsPossibles(e, n).filter((x) => x.type === "attaquer").sort((x, y) => (typeof y.cible === "string") - (typeof x.cible === "string"));
    for (const x of l) {
      if (budget.reste-- <= 0) return null;
      const s = R.appliquer(e, n, x).etat;
      if (s.joueurs[n].elimine) continue;
      if (s.gagnant === n || vivants(s, n) < vivants(e, n) || (s.actif === n && s.attente === null && s.phase === "battle" && assautFatal(s, n, budget))) return x;
    }
    return null;
  }
  // En Strat : passer en Battle, au besoin après avoir remis ses unités en attaque. Rend la première action, ou null.
  function coupFatal(vue, n) {
    if (vue.attente !== null || vue.actif !== n || vue.tour <= 1) return null;
    const e = { ...vue, sort: "pire" }, moi = e.joueurs[n];
    const fois = (u) => ((C[u.carte] || {}).double || moi.magies.some((m) => m.porteur === u.uid && C[m.carte].bonus.double) ? 2 : 1);
    if (somme(moi.plateau.filter((u) => u.prete), (u) => sure(u) * fois(u)) < Math.min(...R.autres(e, n).map((j) => e.joueurs[j].pv)) && !e.meteo) return null;
    if (e.phase === "battle") return assautFatal(e, n);
    const tenter = (s) => R.actionsPossibles(s, n).some((x) => x.type === "battle") && assautFatal(R.appliquer(s, n, { type: "battle" }).etat, n);
    if (tenter(e)) return { type: "battle" };
    const debout = moi.plateau.filter((u) => u.mode === "def" && u.prete && !u.bouge && !u.cachee && u.atk > 0).map((u) => ({ type: "position", uid: u.uid }));
    return debout.length && tenter(debout.reduce((s, x) => R.appliquer(s, n, x).etat, e)) ? debout[0] : null;
  }

  // Niveau 3 : la note d'une situation une fois ses meilleures attaques faites, et plusieurs actions d'avance.
  function noteApresBattle(e, n) {
    if (e.gagnant !== null || e.attente !== null || e.actif !== n || (e.phase === "strat" && e.tour <= 1)) return note(e, n);
    let s = e.phase === "strat" ? R.appliquer(e, n, { type: "battle" }).etat : e, max = note(s, n);
    for (let i = 0; i < 6 && s.gagnant === null && s.actif === n && s.attente === null; i++) {
      let mieux = null;
      for (const x of R.actionsPossibles(s, n)) if (x.type === "attaquer") { const t = R.appliquer(s, n, x).etat, v = note(t, n); if (v > max) { max = v; mieux = t; } }
      if (!mieux) break;
      s = mieux;
    }
    return max >= 1e6 ? max : 0.5 * max + 0.5 * noteApresRiposte(s, n);
  }
  // Puis le tour du suivant : il attaque avec ce qui est sur la table, au plus gênant.
  function noteApresRiposte(e, n) {
    let s = R.appliquer(e, n, { type: "fin" }).etat;
    const q = s.actif, passer = (t) => { while (t.gagnant === null && t.attente !== null) t = R.appliquer(t, t.attente, { type: "passer" }).etat; return t; };
    if (s.gagnant !== null || q === n || s.attente !== null || !R.actionsPossibles(s, q).some((x) => x.type === "battle")) return note(s, n);
    s = R.appliquer(s, q, { type: "battle" }).etat;
    let min = note(s, n);
    for (let i = 0; i < 6 && s.gagnant === null && s.actif === q; i++) {
      let pire = null;
      for (const x of R.actionsPossibles(s, q)) if (x.type === "attaquer") { const t = passer(R.appliquer(s, q, x).etat), v = note(t, n); if (v < min) { min = v; pire = t; } }
      if (!pire) break;
      s = pire;
    }
    return min;
  }
  function noteProfonde(e, n, profondeur) {
    let max = noteApresBattle(e, n);
    if (!profondeur || e.phase !== "strat" || e.attente !== null || e.actif !== n || e.gagnant !== null) return max;
    const suites = elaguer(R.actionsPossibles(e, n)).filter((x) => !passives.includes(x.type)).map((x) => { const s = R.appliquer(e, n, x).etat; return [note(s, n), s]; }).sort((p, q) => q[0] - p[0]).slice(0, 4);
    for (const [, s] of suites) max = Math.max(max, noteProfonde(s, n, profondeur - 1) - 0.01);
    return max;
  }

  // niveau : 1 joue l'action qui paraît la meilleure sur le moment, sans penser à la suite, 2 regarde aussi la suivante et ne rate pas une victoire à portée d'attaque,
  // 3 prévoit plusieurs actions et ses attaques. Tous ne voient que ce que le joueur n a le droit de voir.
  function choisir(vueBrute, n, niveau = 2) {
    const vue = JSON.parse(JSON.stringify(vueBrute));
    vue.joueurs.forEach((j) => j.plateau.forEach((u) => { if (u.carte === "?") Object.assign(u, SUPPOSE, { atk0: SUPPOSE.atk, def0: SUPPOSE.def }); }));
    const actions = elaguer(R.actionsPossibles(vue, n));
    // Les attaques directes suffisent-elles à éliminer quelqu'un ?
    for (const j of R.autres(vue, n)) {
      const directes = actions.filter((x) => x.type === "attaquer" && x.cible === "h" + j);
      if (directes.length && !vue.meteo && !vue.joueurs[j].magies.some((m) => m.visible && C[m.carte].armure) && somme(directes, (x) => sure(R.chercher(vue, x.uid).u)) >= vue.joueurs[j].pv) return directes[0];
    }
    if (niveau > 1) { const x = coupFatal(vue, n); if (x) return x; }
    const profond = niveau > 2 && vue.attente === null && vue.phase === "strat";
    if (profond) for (const x of actions) {
      if (passives.includes(x.type) || x.type === "position" || x.type === "poser") continue;
      const r = R.appliquer(vue, n, x);
      if (!r.evenements.some((y) => y.t === "roue") && coupFatal(r.etat, n)) return x;
    }
    const passe = actions.find((x) => x.type === "passer");
    let mieux = passe || { type: "fin" };
    if (actions.some((x) => x.type === "battle") && vue.joueurs[n].plateau.some((u) => u.prete && u.mode === "atk")) mieux = { type: "battle" };
    let max = (passe ? note(R.appliquer(vue, n, passe).etat, n, niveau === 1) : profond ? noteApresBattle(vue, n) : note(vue, n, niveau === 1)) + 0.01;
    for (const x of actions) {
      if (passives.includes(x.type)) continue;
      // Il garde Ta gueule pour une attaque ou une magie, qu'elle soit posée ou en main.
      const sommet = vue.pile[vue.pile.length - 1];
      if (x.type === "repondre" && C[x.uid ? R.chercher(vue, x.uid, "magies").u.carte : vue.joueurs[n].main[x.index]].effets?.[0].fait === "finTour" && ["invocation", "pouvoir"].includes(sommet.t)) continue;
      const s = esperer(vue, n, x, (t) => (profond ? noteProfonde(t, n, 1) : niveau > 1 ? noteAvecSuite(vue, n, t) : note(t, n, true))) - (niveau > 1 ? 0 : x.type === "repondre" ? 4 : x.type === "position" ? 2 : 0);
      if (s > max) { max = s; mieux = x; }
    }
    return mieux;
  }
  return { choisir };
})();
if (typeof module !== "undefined") module.exports = Bot;
