// Moteur de règles, de 2 à 4 joueurs. Aucun affichage ici : le même fichier pourra tourner sur un serveur.
// L'état est du JSON pur. Tout changement passe par appliquer(etat, joueur, action).
// Tour : pioche (automatique), strat, battle, stop.
// Strat  : {type:"jouer", index, mode?, cachee?, speciale?, cible?} | {type:"poser", index} | {type:"activer", uid, cible?}
//          {type:"position", uid} | {type:"pouvoir", uid, cible?} | {type:"battle"} | {type:"fin"}
// Battle : {type:"attaquer", uid, cible} | {type:"pouvoir", uid, cible?} | {type:"fin"}
// En réponse : {type:"repondre", uid (magie posée) ou index (main, pendant son tour), cible?} | {type:"passer"}
// Une magie qui fait choisir une carte (cimetière, pioche) ajoute carte: "joueur:carte" et mode, cachee?.
// mode : "atk" ou "def". cible : "h0" à "h3" pour un héros, ou le uid d'une unité ou d'une magie.
// Chaîne : chaque évènement s'empile, les autres joueurs peuvent répondre au dernier dans l'ordre du tour,
// puis tout se résout en partant de la fin.
const Regles = (() => {
  const C = typeof CARTES !== "undefined" ? CARTES : require("./cartes.js");
  const B = typeof Briques !== "undefined" ? Briques : require("./briques.js");
  const REGLAGES = { pv: 15, pvSecond: 4, pvSecondLibre: 6, cartesSecond: 0, mainDepart: 4, mainMax: 8, plateauMax: 5, magiesMax: 3, deckUnites: 20, deckMagies: 20 };
  const copie = (x) => JSON.parse(JSON.stringify(x));
  const type = (id) => B.TYPES[C[id].type];
  // Les équipements sont rangés avec les magies, reconnus par leur porteur, mais ne prennent pas de place.
  const placeMagie = (j) => j.magies.filter((m) => !m.porteur).length < REGLAGES.magiesMax;

  // Suite de nombres entre 0 et 1, entièrement déterminée par la graine : rend [nombre, graine suivante].
  function tirage(graine) {
    const g = (graine + 0x6d2b79f5) >>> 0;
    let t = Math.imul(g ^ (g >>> 15), g | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return [((t ^ (t >>> 14)) >>> 0) / 4294967296, g];
  }

  // Tire un numéro dans une liste de poids. Sans graine (la vue d'un joueur), le tirage est inconnu : celui du milieu,
  // ou celui que le bot veut examiner (sort, entre 0 et 1).
  function tirer(e, poids) {
    let x = typeof e.sort === "number" ? e.sort : 0.5;
    if (e.hasard !== undefined) [x, e.hasard] = tirage(e.hasard);
    x *= poids.reduce((t, p) => t + p, 0);
    const k = poids.findIndex((p) => (x -= p) < 0);
    return k < 0 ? poids.length - 1 : k;
  }

  function melanger(liste, graine) {
    let g = graine >>> 0;
    const alea = () => { const [x, suite] = tirage(g); g = suite; return x; };
    const r = [...liste];
    for (let i = r.length - 1; i > 0; i--) {
      const k = Math.floor(alea() * (i + 1));
      [r[i], r[k]] = [r[k], r[i]];
    }
    return r;
  }

  // listes : le deck de chaque joueur (liste d'identifiants) ; sans liste, un tirage au hasard parmi toutes les cartes.
  // pvs : PV de départ de chaque joueur, quand ils ne sont pas ordinaires (série de combats).
  // format : en No limit ("libre"), le second d'un duel reçoit pvSecondLibre.
  function nouvellePartie(graine, premier = 0, nb = 2, listes = [], pvs = [], format = "normal") {
    const e = { version: 6, hasard: (graine ^ 0x5bd1e995) >>> 0, meteo: null, actif: premier, phase: "strat", tour: 0, gagnant: null, attente: null, aDemander: [], pile: [], aInvoquer: [], finForcee: false, prochainUid: 1, joueurs: [] };
    for (let n = 0; n < nb; n++) {
      const second = nb === 2 && n !== premier;
      const cartes = melanger(Object.keys(C).filter((id) => !C[id].jeton), graine + n * 7919 + 13);
      const deck = melanger(listes[n] || [...cartes.filter((id) => type(id).unite).slice(0, REGLAGES.deckUnites), ...cartes.filter((id) => !type(id).unite).slice(0, REGLAGES.deckMagies)], graine + n * 7919);
      e.joueurs.push({
        pv: REGLAGES.pv + (second ? (format === "libre" ? REGLAGES.pvSecondLibre : REGLAGES.pvSecond) : 0), fatigue: 0, normales: 0, magieJouee: false, pertes: 0, elimine: false,
        main: deck.splice(0, REGLAGES.mainDepart + (second ? REGLAGES.cartesSecond : 0)), plateau: [], magies: [], cimetiere: [], deck,
      });
    }
    pvs.forEach((pv, n) => { if (pv) e.joueurs[n].pv += pv - REGLAGES.pv; });
    // Le premier joueur n'a pas de Battle au tour 1. Une compensation pour le second se règle dans REGLAGES.
    debutTour(e, []);
    return e;
  }

  // Les autres joueurs encore en jeu, dans l'ordre du tour.
  const autres = (e, n) => e.joueurs.map((_, i) => (n + 1 + i) % e.joueurs.length).filter((j) => j !== n && !e.joueurs[j].elimine);

  function debutTour(e, ev) {
    const n = e.actif, j = e.joueurs[n];
    e.tour++;
    e.phase = "strat";
    e.finForcee = false;
    j.normales = 1;
    j.magieJouee = false;
    j.plateau.forEach((u) => { u.prete = true; u.bouge = false; u.attaques = 0; u.pouvoir = false; });
    e.meteo = null;
    ev.push({ t: "tour", j: n });
    piocher(e, n, 1, ev);
    // Loyers : payés si le héros y survit, sinon la magie est détruite.
    j.magies.filter((m) => m.visible && C[m.carte].loyer).forEach((m) => {
      const prix = C[m.carte].loyer;
      if (j.pv <= prix) return retirerMagie(e, { j: n, u: m }, ev);
      ev.push({ t: "loyer", j: n, carte: m.carte });
      blesser(e, n, prix, ev, true);
    });
    [...j.plateau.filter((u) => !u.cachee), ...j.magies.filter((m) => m.visible)].forEach((x) => declencher(e, { j: n, uid: x.uid }, x.carte, "debut", null, ev));
    nettoyer(e, ev);
  }

  // Phase Stop : durées, retours en main, puis tour suivant.
  function finirTour(e, ev) {
    const n = e.actif, moi = e.joueurs[n];
    moi.plateau.forEach((u) => { if (u.reste && --u.reste === 0) u.mort = true; });
    moi.magies.filter((m) => m.visible && m.reste && --m.reste === 0).forEach((m) => { declencher(e, { j: n, uid: m.uid }, m.carte, "terme", null, ev); retirerMagie(e, { j: n, u: m }, ev); });
    e.joueurs.forEach((j) => j.plateau.forEach((u) => { delete u.tmp; }));
    nettoyer(e, ev);
    moi.plateau.filter((u) => u.aAttaque && (C[u.carte] || {}).retour).forEach((u) => {
      const p = u.proprio ?? n, j = e.joueurs[p];
      moi.plateau = moi.plateau.filter((x) => x !== u);
      if (j.elimine || C[u.carte].jeton) return;
      const place = j.main.length < REGLAGES.mainMax;
      (place ? j.main : j.cimetiere).push(u.carte);
      ev.push({ t: place ? "retour" : "perdue", j: p, uid: u.uid, carte: u.carte });
    });
    moi.plateau.forEach((u) => { u.aAttaque = false; });
    // Les unités empruntées rentrent chez elles, ou au cimetière s'il n'y a plus de place.
    e.joueurs.forEach((j, k) => j.plateau.filter((u) => u.rendre !== undefined).forEach((u) => {
      const chez = e.joueurs[u.rendre];
      j.plateau = j.plateau.filter((x) => x !== u);
      if (chez.elimine || chez.plateau.length >= REGLAGES.plateauMax) return enterrer(e, u, k);
      if (u.proprio === u.rendre) delete u.proprio;
      delete u.rendre;
      chez.plateau.push(u);
    }));
    nettoyer(e, ev);
    moi.pertes = 0;
    if (e.gagnant === null) tourSuivant(e, ev);
  }

  function tourSuivant(e, ev) {
    do {
      e.actif = autres(e, e.actif)[0];
      debutTour(e, ev);
    } while (e.gagnant === null && e.joueurs[e.actif].elimine);
  }

  function piocher(e, n, combien, ev) {
    const j = e.joueurs[n];
    for (let i = 0; i < combien && !j.elimine; i++) {
      if (!j.deck.length) {
        j.fatigue++;
        ev.push({ t: "fatigue", j: n, n: j.fatigue });
        blesser(e, n, j.fatigue, ev, true);
        continue;
      }
      const carte = j.deck.shift();
      if (j.main.length >= REGLAGES.mainMax) { j.cimetiere.push(carte); ev.push({ t: "perdue", j: n, carte }); }
      else { j.main.push(carte); ev.push({ t: "pioche", j: n }); }
    }
  }

  // brut : prix payé ou fatigue, que rien ne modifie.
  function blesser(e, n, degats, ev, brut) {
    const j = e.joueurs[n];
    if (degats > 0 && !brut) {
      if (e.meteo === "inverse") return soigner(e, n, degats, ev, true);
      if (e.meteo === "double") degats *= 2;
      degats -= j.magies.reduce((t, m) => t + ((m.visible && C[m.carte].armure) || 0), 0);
    }
    if (degats <= 0 || j.elimine) return;
    j.pv -= degats;
    ev.push({ t: "degats", j: n, cible: "heros", n: degats });
    if (j.pv > 0) return;
    const secours = j.main.findIndex((id) => C[id] && C[id].survie);
    if (secours >= 0) {
      const carte = j.main.splice(secours, 1)[0];
      j.cimetiere.push(carte);
      j.pv = 1;
      ev.push({ t: "survie", j: n, carte });
      return;
    }
    eliminer(e, n, ev);
  }

  function eliminer(e, n, ev) {
    const j = e.joueurs[n];
    [...j.plateau, ...j.magies].forEach((x) => enterrer(e, x, n));
    Object.assign(j, { elimine: true, main: [], plateau: [], magies: [] });
    ev.push({ t: "elimine", j: n });
    const restants = e.joueurs.map((_, k) => k).filter((k) => !e.joueurs[k].elimine);
    if (restants.length === 1) e.gagnant = restants[0];
  }

  function soigner(e, n, soin, ev, brut) {
    if (e.meteo === "inverse" && !brut) return blesser(e, n, soin, ev, true);
    const j = e.joueurs[n];
    if (j.elimine) return;
    j.pv += soin;   // sans plafond : un soin peut dépasser les PV de départ
    ev.push({ t: "soin", j: n, cible: "heros", n: soin });
  }

  // Détruit une unité, sauf si quelque chose la protège.
  function tuer(e, u, ev, combat) {
    const c = C[u.carte] || {};
    if (u.mort || (combat && c.intuable)) return;
    if (c.bouclier && !u.brise) { u.brise = true; ev.push({ t: "sauve", carte: u.carte }); return; }
    for (let j = 0; j < e.joueurs.length; j++) {
      const m = e.joueurs[j].magies.find((x) => x.visible && x.porteur === u.uid && C[x.carte].bonus.protege);
      if (m) { ev.push({ t: "sauve", carte: u.carte }); return retirerMagie(e, { j, u: m }, ev); }
    }
    u.mort = true;
  }

  // Une carte va au cimetière de son propriétaire d'origine, même si un autre joueur la contrôlait.
  const enterrer = (e, x, n) => { if (!(C[x.carte] || {}).jeton) e.joueurs[x.proprio ?? n].cimetiere.push(x.carte); };
  const versMain = (e, p, carte, ev, uid) => {
    const j = e.joueurs[p], place = j.main.length < REGLAGES.mainMax;
    (place ? j.main : j.cimetiere).push(carte);
    ev.push({ t: place ? "retour" : "perdue", j: p, uid, carte });
  };

  // Retrouve une unité ou une magie, et son propriétaire.
  function chercher(e, uid, zone = "plateau") {
    for (let j = 0; j < e.joueurs.length; j++) {
      const u = e.joueurs[j][zone].find((x) => x.uid === uid);
      if (u) return { j, u };
    }
    return null;
  }

  // atk et def se déduisent des valeurs de base (atk0, def0), des auras et des équipements.
  function recalculer(e) {
    e.joueurs.forEach((j, n) => j.plateau.forEach((u) => {
      if (u.atk0 === null) return;
      const b = [];
      e.joueurs.forEach((k, m) => k.magies.filter((x) => x.visible).forEach((x) => {
        const c = C[x.carte];
        if (c.aura && (c.aura.cible === "mesUnites") === (m === n)) b.push(c.aura);
        if (c.bonus && x.porteur === u.uid) b.push(c.bonus);
      }));
      const c = C[u.carte] || {};
      j.plateau.forEach((x) => { const a = !x.cachee && x !== u && (C[x.carte] || {}).aura; if (a) b.push(a); });
      if (c.bonusSi && B.CONDITIONS[c.bonusSi.condition].test(e, n)) b.push(c.bonusSi);
      if (c.bonusPar) { const k = B.COMPTES[c.bonusPar.quoi].compter(e, n, C, u); b.push({ atk: (c.bonusPar.atk || 0) * k, def: (c.bonusPar.def || 0) * k }); }
      if (u.tmp) b.push(u.tmp);
      ["atk", "def"].forEach((s) => { u[s] = Math.max(0, b.reduce((t, x) => t + (x[s] || 0), u[s + "0"])); });
    }));
  }

  // Exécute les effets d'une carte pour un déclencheur. x : { j, uid?, cible? } ; dessous : évènement auquel on répond.
  function declencher(e, x, carte, quand, dessous, ev) {
    const outils = {
      blesser: (c, n) => blesser(e, c.j, n, ev),
      soigner: (c, n) => soigner(e, c.j, n, ev),
      detruire: (c) => {
        const u = chercher(e, c.cible), m = chercher(e, c.cible, "magies");
        if (u) tuer(e, u.u, ev);
        if (m) retirerMagie(e, m, ev);
      },
      modifier: (c, stat, n, tour) => {
        const r = chercher(e, c.cible);
        if (r) {
          if (tour) (r.u.tmp = r.u.tmp || { atk: 0, def: 0 })[stat] += n;
          else r.u[stat + "0"] += n;
          ev.push({ t: "bonus", j: r.j, cible: c.cible, n }); }
      },
      piocher: (c, n) => piocher(e, c.j, n, ev),
      normales: (c, n) => { e.joueurs[c.j].normales += n; },
      fixer: (c, f) => { const r = chercher(e, c.cible); if (r) { r.u.atk0 = f(r.u.atk0); r.u.def0 = f(r.u.def0); } },
      epuiser: (c) => { const r = chercher(e, c.cible); if (r) r.u.prete = false; },
      reveler: (c) => { const r = chercher(e, c.cible); if (r && r.u.cachee) { r.u.cachee = false; ev.push({ t: "revele", j: r.j, uid: r.u.uid, carte: r.u.carte }); } },
      enAttaque: (c) => { const r = chercher(e, c.cible); if (r) r.u.mode = "atk"; },
      enMain: (c) => {
        const r = chercher(e, c.cible);
        if (!r) return;
        e.joueurs[r.j].plateau = e.joueurs[r.j].plateau.filter((u) => u !== r.u);
        const p = r.u.proprio ?? r.j;
        if (!(C[r.u.carte] || {}).jeton && !e.joueurs[p].elimine) versMain(e, p, r.u.carte, ev, r.u.uid);
      },
      // Sans nombre : toute la main.
      defausser: (c, n) => {
        const j = e.joueurs[c.j], l = j.main.splice(0, n || j.main.length);
        j.cimetiere.push(...l);
        if (l.length) ev.push({ t: "defausse", j: c.j, n: l.length });
      },
      piller: (c, n) => {
        for (const carte of e.joueurs[c.j].deck.splice(0, n)) {
          const moi = e.joueurs[x.j], place = moi.main.length < REGLAGES.mainMax;
          (place ? moi.main : moi.cimetiere).push(carte);
          ev.push(place ? { t: "pioche", j: x.j } : { t: "perdue", j: x.j, carte });
        }
      },
      reprendre: (p) => { const carte = e.joueurs[p].cimetiere.pop(); if (carte) versMain(e, p, carte, ev); },
      revenir: () => { const p = x.proprio ?? x.j, l = e.joueurs[p].cimetiere, i = l.lastIndexOf(carte); if (i >= 0 && !e.joueurs[p].elimine) { l.splice(i, 1); versMain(e, p, carte, ev); } },
      fouiller: () => { const [p, id] = x.choisie.split(":"), l = e.joueurs[p].cimetiere, i = l.indexOf(id); if (i >= 0) { l.splice(i, 1); versMain(e, x.j, id, ev); } },
      recuperer: (genre) => { const l = e.joueurs[x.j].cimetiere, i = l.findLastIndex((id) => C[id] && C[id].type === genre); if (i >= 0) versMain(e, x.j, l.splice(i, 1)[0], ev); },
      trouverPioche: (genre) => {
        const j = e.joueurs[x.j], bon = (id) => C[id] && C[id].type === genre, i = j.deck.findIndex(bon), trouvee = i >= 0 ? j.deck[i] : (j.deckTrie || []).find(bon);
        if (!trouvee) return;
        // Dans sa propre vue, le joueur sait ce que contient sa pioche, pas où.
        j.deck.splice(i >= 0 ? i : 0, 1);
        if (j.deckTrie) j.deckTrie.splice(j.deckTrie.indexOf(trouvee), 1);
        const place = j.main.length < REGLAGES.mainMax;
        (place ? j.main : j.cimetiere).push(trouvee);
        ev.push(place ? { t: "pioche", j: x.j } : { t: "perdue", j: x.j, carte: trouvee });
      },
      recacher: (c) => { const r = chercher(e, c.cible); if (r && !r.u.cachee && !r.u.mort) { r.u.cachee = true; r.u.mode = "def"; ev.push({ t: "recache", j: r.j, uid: r.u.uid }); } },
      recycler: (c) => {
        const j = e.joueurs[c.j];
        // Dans la vue d'un joueur, l'ordre après mélange reste inconnu.
        const vue = j.deckTrie || j.deck.includes("?");
        let graine = e.tour * 7919 + e.prochainUid;
        if (!vue && e.hasard !== undefined) { graine = e.hasard; e.hasard = tirage(e.hasard)[1]; }
        j.deck = vue ? [...j.deck, ...j.cimetiere].map(() => "?") : melanger([...j.deck, ...j.cimetiere], graine);
        if (j.deckTrie) j.deckTrie = [...j.deckTrie, ...j.cimetiere].sort();
        j.cimetiere = [];
      },
      creer: (f) => {
        const c = C[f.carte], j = e.joueurs[x.j];
        for (let i = 0; i < f.n && j.plateau.length < REGLAGES.plateauMax; i++) {
          j.plateau.push({ uid: e.prochainUid++, carte: f.carte, atk0: c.atk, def0: c.def, atk: c.atk, def: c.def, niveau: c.niveau, mode: "def", cachee: false, prete: false, bouge: true });
          ev.push({ t: "jeton", j: x.j, carte: f.carte });
        }
      },
      moyenne: () => {
        const l = e.joueurs.filter((j) => !j.elimine), m = Math.ceil(l.reduce((t, j) => t + j.pv, 0) / l.length);
        e.joueurs.forEach((j, k) => { if (!j.elimine && j.pv !== m) { ev.push({ t: m > j.pv ? "soin" : "degats", j: k, cible: "heros", n: Math.abs(m - j.pv) }); j.pv = m; } });
      },
      meteo: (sorte) => { e.meteo = sorte; },
      gagner: (c) => { if (!e.joueurs[c.j].elimine) e.gagnant = c.j; },
      devier: () => {
        if (!dessous) return;
        const a = chercher(e, dessous.uid), l = a ? e.joueurs[a.j].plateau.filter((u) => u !== a.u && !u.mort).sort((p, q) => q.atk - p.atk) : [];
        if (l.length) Object.assign(dessous, { cible: l[0].uid, devie: true });
        else dessous.annule = true;
      },
      controler: (c, emprunt) => {
        const r = chercher(e, c.cible), moi = e.joueurs[x.j];
        if (!r || r.j === x.j || moi.plateau.length >= REGLAGES.plateauMax) return;
        e.joueurs[r.j].plateau = e.joueurs[r.j].plateau.filter((u) => u !== r.u);
        r.u.proprio = r.u.proprio ?? r.j;
        r.u.prete = true;
        r.u.attaques = 0;
        r.u.pouvoir = false;
        if (emprunt) r.u.rendre = r.u.rendre ?? r.j;
        else delete r.u.rendre;
        moi.plateau.push(r.u);
        ev.push({ t: "controle", j: x.j, de: r.j, uid: r.u.uid, carte: r.u.carte });
      },
      echanger: (c, zones) => {
        const a = e.joueurs[x.j], b = e.joueurs[c.j];
        if (b.elimine) return;
        zones.forEach((z) => { [a[z], b[z]] = [b[z], a[z]]; });
        ev.push({ t: "echange", j: x.j, avec: c.j, zone: zones[0] });
      },
      // L'invocation a lieu une fois la chaîne finie, pour qu'on puisse y répondre.
      invoquer: (speciale) => { e.aInvoquer.push({ j: x.j, carte: x.choisie, mode: x.mode, cachee: x.cachee, speciale }); },
      finirTour: () => { e.finForcee = true; if (dessous && dessous.t === "attaque") dessous.annule = true; },
      renvoyer: () => { if (dessous) dessous.renvoi = true; },
      annuler: () => { if (dessous) dessous.annule = true; },
      tourner: (f) => {
        const k = tirer(e, f.cases.map((c) => c.p));
        ev.push({ t: "roue", j: x.j, uid: x.uid, carte, effet: C[carte].effets.indexOf(f), tire: k });
        f.cases[k].effets.forEach(executer);
        signaler(e, x.j, "roue", ev);
      },
    };
    const executer = (f) => {
      if (e.gagnant !== null) return;
      const effet = B.EFFETS[f.fait];
      if (effet.global) effet.faire(outils, f);
      else B.CIBLES[f.cible || "moi"].trouver(e, x.j, x, dessous).forEach((c) => effet.faire(outils, c, f.par ? f.n * B.COMPTES[f.par].compter(e, c.j, C) : f.n, f));
    };
    // Une carte inconnue ("?") n'a pas d'effet : utile au bot, qui ne voit pas tout.
    ((C[carte] || {}).effets || []).filter((f) => (f.quand || "arrivee") === quand).forEach(executer);
    recalculer(e);
  }

  // Le joueur n vient de faire quelque chose : ses cartes visibles qui y réagissent agissent.
  function signaler(e, n, quoi, ev) {
    const j = e.joueurs[n];
    if (j.elimine) return;
    [...j.plateau.filter((u) => !u.cachee && !u.mort), ...j.magies.filter((m) => m.visible)].forEach((x) => {
      if (!((C[x.carte] || {}).effets || []).some((f) => f.quand === quoi)) return;
      ev.push({ t: "reagit", j: n, uid: x.uid, carte: x.carte, quand: quoi });
      declencher(e, { j: n, uid: x.uid }, x.carte, quoi, null, ev);
    });
  }

  function retirerMagie(e, { j, u }, ev) {
    e.joueurs[j].magies = e.joueurs[j].magies.filter((m) => m !== u);
    enterrer(e, u, j);
    ev.push({ t: "magiePerdue", j, uid: u.uid, carte: u.carte });
  }

  // Retire les unités détruites et leurs équipements, puis déclenche les effets de mort, jusqu'à ce que plus rien ne meure.
  function nettoyer(e, ev) {
    for (;;) {
      const morts = e.joueurs.flatMap((j, n) => j.plateau.filter((u) => u.mort).map((u) => { enterrer(e, u, n); return { j: n, uid: u.uid, carte: u.carte, proprio: u.proprio }; }));
      e.joueurs.forEach((j) => { j.plateau = j.plateau.filter((u) => !u.mort); });
      e.joueurs.forEach((j, n) => j.magies.filter((m) => m.porteur && !chercher(e, m.porteur)).forEach((u) => {
        if (!C[u.carte].bonus.revient || j.elimine) return retirerMagie(e, { j: n, u }, ev);
        j.magies = j.magies.filter((m) => m !== u);
        versMain(e, u.proprio ?? n, u.carte, ev, u.uid);
      }));
      recalculer(e);
      if (!morts.length) return;
      morts.forEach((m) => { e.joueurs[m.j].pertes++; ev.push({ t: "mort", ...m }); });
      morts.forEach((m) => declencher(e, m, m.carte, "mort", null, ev));
    }
  }

  const aQui = (e) => (e.attente !== null ? e.attente : e.actif);
  const ciblesDe = (e, n, c, quand) => { const t = B.cibleChoisie(c, quand); return t && t.liste(e, n, REGLAGES.plateauMax); };
  const conditions = (e, n, c) => Object.entries(c.conditions || {}).every(([k, v]) => B.CONDITIONS[k].test(e, n, v));
  const repond = (e, n, c, x) => (c.repondA === "action" ? e.actif !== n && x.j === e.actif : c.repondA === x.t);
  // Les deux façons d'invoquer une unité.
  const enSpeciale = (e, n, c) => c.type === "speciale" && conditions(e, n, c);
  const enNormale = (e, n, c) => !c.exclusive && e.joueurs[n].normales > 0 && (c.type === "speciale" || conditions(e, n, c));

  // Unités qu'une magie peut aller chercher ; en invocation normale, pas les exclusives.
  const choixDe = (e, n, c) => B.CHOIX[c.choix].liste(e, n).filter((x) => { const id = x.split(":")[1]; return C[id] && B.CHOIX[c.choix].toutes || C[id] && type(id).unite && !(c.cout === "normale" && C[id].exclusive); });

  // Raison pour laquelle une carte n'est pas jouable (hors pose d'une magie), ou null. lieu : "main" ou "magies".
  function blocage(e, n, id, lieu = "main") {
    const c = C[id], moi = e.joueurs[n];
    // Depuis la main : pendant son tour, avec une carte faite pour ça (deLaMain), ou avec une unité qui le permet (vif).
    // Un équipement ne se joue que pendant son tour.
    const libre = e.actif === n || (c && c.deLaMain) || moi.plateau.some((u) => !u.cachee && (C[u.carte] || {}).vif);
    if (!c) return "inconnue";
    const unite = type(id).unite;
    if (e.attente === n) {
      // Une magie avec repondA demande son évènement ; les autres magies posées répondent à tout évènement du tour adverse.
      const sommet = e.pile[e.pile.length - 1];
      if (unite || c.type === "equipement" || (c.repondA ? !repond(e, n, c, sommet) || (lieu === "main" && !libre) : e.actif === n || (lieu === "main" && !libre))) return "evenement";
    } else {
      if (e.attente !== null || e.actif !== n) return "tour";
      if (e.phase !== "strat") return "phase";
      if (c.repondA) return "reponse";
    }
    if (c.survie) return "survie";
    if (!unite) {
      if (!conditions(e, n, c)) return "condition";
      if (c.prix && moi.pv <= c.prix) return "prix";
      const l = ciblesDe(e, n, c);
      if ((l && !l.length) || (c.choix && !choixDe(e, n, c).length)) return "cible";
      if (c.cout === "normale" && moi.normales <= 0) return "normale";
      if (c.cout === "normale" && moi.plateau.length >= REGLAGES.plateauMax) return "plein";
      return c.reste && lieu === "main" && !placeMagie(moi) ? "zone" : null;
    }
    if (moi.plateau.length >= REGLAGES.plateauMax) return "plein";
    if (enSpeciale(e, n, c) || enNormale(e, n, c)) return null;
    return c.exclusive || (c.type === "normale" && moi.normales > 0) ? "condition" : c.type === "speciale" ? "speciale" : "normale";
  }

  // Pouvoirs activables : une action par unité, ou par cible. Sans cible possible, ou sans les PV pour payer, le pouvoir n'est pas proposé.
  const pouvoirs = (e, n) => e.joueurs[n].plateau.filter((u) => !u.cachee && !u.pouvoir).flatMap((u) => {
    const c = C[u.carte] || {};
    if (!(c.effets || []).some((f) => f.quand === "pouvoir" && (f.fait !== "recupere" || e.joueurs[n].cimetiere.some((id) => C[id] && C[id].type === f.genre))) || e.joueurs[n].pv <= (c.prixPouvoir || 0)) return [];
    const l = ciblesDe(e, n, c, "pouvoir"), a = { type: "pouvoir", uid: u.uid };
    return l ? l.map((cible) => ({ ...a, cible })) : [a];
  });

  // Deux attaques par tour : par sa carte, ou par un équipement qu'elle porte, quel que soit son propriétaire.
  const enDouble = (e, u) => !!(C[u.carte] || {}).double || e.joueurs.some((j) => j.magies.some((m) => m.porteur === u.uid && C[m.carte].bonus.double));

  function actionsPossibles(e, n) {
    if (e.gagnant !== null || aQui(e) !== n) return [];
    const moi = e.joueurs[n], r = [];
    // Une copie de l'action par cible quand la carte en demande une.
    const viser = (c, a) => {
      const l = ciblesDe(e, n, c), r = l && l.length ? l.map((cible) => ({ ...a, cible })) : [a];
      if (!c.choix) return r;
      return r.flatMap((x) => choixDe(e, n, c).flatMap((carte) => B.CHOIX[c.choix].modes.map((m) => ({ ...x, carte, ...m }))));
    };
    const posees = moi.magies.filter((m) => !m.visible && !blocage(e, n, m.carte, "magies"));
    if (e.attente === n) {
      posees.forEach((m) => r.push(...viser(C[m.carte], { type: "repondre", uid: m.uid })));
      moi.main.forEach((id, index) => { if (!blocage(e, n, id)) r.push(...viser(C[id], { type: "repondre", index })); });
      r.push({ type: "passer" });
      return r;
    }
    if (e.phase === "strat") {
      moi.main.forEach((id, index) => {
        const c = C[id];
        if (!c) return;
        const libre = !blocage(e, n, id);
        if (type(id).unite) {
          if (!libre) return;
          if (enSpeciale(e, n, c)) ["atk", "def"].forEach((mode) => r.push(...viser(c, { type: "jouer", index, mode, speciale: true })));
          if (!enNormale(e, n, c)) return;
          ["atk", "def"].forEach((mode) => r.push(...viser(c, { type: "jouer", index, mode })));
          ["atk", "def"].forEach((mode) => r.push({ type: "jouer", index, mode, cachee: true }));
        } else {
          if (libre) r.push(...viser(c, { type: "jouer", index }));
          if (c.type === "magie" && placeMagie(moi) && !c.survie) r.push({ type: "poser", index });
        }
      });
      posees.forEach((m) => r.push(...viser(C[m.carte], { type: "activer", uid: m.uid })));
      moi.plateau.filter((u) => !u.bouge).forEach((u) => r.push({ type: "position", uid: u.uid }));
      if (e.tour > 1) r.push({ type: "battle" });
    } else {
      // Un héros n'est attaquable que s'il n'a plus d'unité.
      // Une unité Garde visible est la seule cible possible parmi les unités de son joueur.
      const ciblesDe = (c) => autres(e, n).flatMap((j) => {
        const l = e.joueurs[j].plateau, gardes = l.filter((u) => !u.cachee && (C[u.carte] || {}).garde);
        return [...(gardes.length ? gardes : l).map((u) => u.uid), ...((!l.length || c.direct) && !c.sansDegats ? ["h" + j] : [])];
      });
      const treve = e.joueurs.some((j) => j.magies.some((m) => m.visible && C[m.carte].treve));
      if (!treve) moi.plateau.filter((u) => u.prete && u.mode === "atk" && u.atk > 0 && !(u.attaques && !enDouble(e, u))).forEach((u) => {
        const c = C[u.carte] || {};
        if (!(c.prixAttaque >= moi.pv)) ciblesDe(c).forEach((cible) => r.push({ type: "attaquer", uid: u.uid, cible }));
      });
    }
    r.push(...pouvoirs(e, n), { type: "fin" });
    return r;
  }

  // Ajoute un maillon à la chaîne, puis donne la parole aux autres joueurs.
  function empiler(e, x, ev) {
    e.pile.push(x);
    ev.push({ t: "empile", i: e.pile.length - 1, maillon: { ...x } });
    e.aDemander = autres(e, x.j);
    demander(e, ev);
  }

  // Passe au prochain joueur capable de répondre ; s'il n'y en a plus, la chaîne se résout.
  function demander(e, ev) {
    while (e.aDemander.length) {
      e.attente = e.aDemander.shift();
      if (actionsPossibles(e, e.attente).length > 1) return;
    }
    resoudre(e, ev);
  }

  function resoudre(e, ev) {
    e.attente = null;
    while (e.pile.length && e.gagnant === null) {
      const x = e.pile.pop();
      if (e.joueurs[x.j].elimine) continue;
      ev.push({ t: "resout", i: e.pile.length, annule: !!x.annule });
      if (!x.annule) {
        if (x.t === "attaque") {
          const i = ev.length;
          resoudreAttaque(e, x, ev);
          ev.slice(i).filter((y) => y.t === "loterie").forEach((y) => signaler(e, y.j, "roue", ev));
        }
        else declencher(e, x, x.carte, x.t === "pouvoir" ? "pouvoir" : "arrivee", e.pile[e.pile.length - 1], ev);
      }
      if (["magie", "equipement"].includes(x.t) && (x.annule || !B.reste(C[x.carte]) || !installer(e, x))) enterrer(e, x, x.j);
      if (!x.annule && ["magie", "equipement"].includes(x.t)) signaler(e, x.j, x.t, ev);
      // Le flip de l'attaquant a lieu après le combat, même si l'attaque est annulée.
      if (x.flip) { declencher(e, x, x.carte, "flip", null, ev); signaler(e, x.j, "retourne", ev); }
      nettoyer(e, ev);
    }
    e.pile = [];
    // Invocations demandées par une magie : chacune ouvre sa propre chaîne.
    while (e.aInvoquer.length && e.gagnant === null) {
      const x = e.aInvoquer.shift(), [de, id] = x.carte.split(":");
      if (!C[id]) continue;
      const zone = x.speciale ? "cimetiere" : "deck", p = e.joueurs[de];
      if (e.joueurs[x.j].elimine || e.joueurs[x.j].plateau.length >= REGLAGES.plateauMax) continue;
      const i = p[zone].includes(id) ? p[zone].indexOf(id) : p[zone].indexOf("?");
      if (i < 0) continue;
      p[zone].splice(i, 1);
      if (zone === "deck" && p.deckTrie) p.deckTrie.splice(p.deckTrie.indexOf(id), 1);
      if (!x.cachee) ev.push({ t: "invoque", j: x.j, carte: id });
      return invoquer(e, x.j, id, { ...x, cible: cibleAuto(e, x, C[id]), proprio: +de }, ev);
    }
  }

  // Une unité invoquée par une magie vise d'elle-même la plus forte cible visible.
  function cibleAuto(e, x, c) {
    const l = x.cachee ? null : ciblesDe(e, x.j, c);
    return l && l.map((uid) => chercher(e, uid)).filter((r) => r && !r.u.cachee).sort((p, q) => q.u.atk - p.u.atk).map((r) => r.u.uid)[0];
  }

  // Met une unité en jeu. Une unité cachée ne dit pas son nom, n'a pas d'effet d'arrivée et ne permet pas de réponse.
  function invoquer(e, n, id, { mode, cachee, speciale, cible, proprio }, ev) {
    const c = C[id];
    const u = { uid: e.prochainUid++, carte: id, atk0: c.atk, def0: c.def, atk: c.atk, def: c.def, niveau: c.niveau, mode, cachee: !!cachee, prete: !!speciale || (!!c.rapide && !cachee), bouge: true };
    if (c.duree) u.reste = c.duree;
    if (proprio !== undefined && proprio !== n) u.proprio = proprio;
    e.joueurs[n].plateau.push(u);
    recalculer(e);
    if (u.cachee) ev.push({ t: "cachee", j: n, mode });
    else empiler(e, { t: "invocation", j: n, carte: id, uid: u.uid, cible }, ev);
  }

  // Une magie qui reste ou un équipement prend place, face visible. Un équipement sans porteur est perdu.
  function installer(e, x) {
    const c = C[x.carte];
    if (e.joueurs[x.j].elimine || (c.bonus && !chercher(e, x.cible))) return false;
    const m = { uid: x.uid, carte: x.carte, visible: true };
    if (c.bonus) m.porteur = x.cible;
    if (c.duree) m.reste = c.duree;
    e.joueurs[x.j].magies.push(m);
    return true;
  }

  function retourner(u, n, ev) {
    if (!u.cachee) return false;
    u.cachee = false;
    ev.push({ t: "flip", j: n, uid: u.uid, carte: u.carte });
    return true;
  }

  // Attaque d'une unité pour ce combat.
  function forceDe(e, u, j, ev) {
    const l = (C[u.carte] || {}).loterie;
    if (!l) return u.atk;
    // Un bot prudent suppose le pire pour celui qui attaque.
    const k = e.sort === "pire" ? l.indexOf(j === e.actif ? Math.max(...l) : Math.min(...l)) : tirer(e, l.map(() => 1));
    const n = Math.ceil(u.atk / l[k]);
    ev.push({ t: "loterie", j, uid: u.uid, carte: u.carte, par: l[k], atk: u.atk, force: n });
    return n;
  }

  // Attaque contre attaque : le plus faible est détruit, son joueur perd la différence ; égalité : les deux sont détruits.
  // Attaque contre défense : la défense tient si elle est égale ou supérieure, et l'attaquant perd la différence.
  function resoudreAttaque(e, x, ev) {
    const n = x.j, a = chercher(e, x.uid), heros = typeof x.cible === "string", b = heros ? null : chercher(e, x.cible);
    if (!a || (!heros && !b)) return;
    const u = a.u, k = heros ? +x.cible.slice(1) : b.j;
    // L'attaque tombe si une des deux unités a changé de camp.
    if (e.joueurs[k].elimine || a.j !== n || (k === n && !x.devie)) return;
    // Les dégâts viennent de l'unité « de », qui peut n'en infliger aucun aux héros.
    const frapper = (de, qui, degats) => { if (!(C[de.carte] || {}).sansDegats) blesser(e, qui, degats, ev); };
    // Miroir : pas de combat, la cible n'est ni touchée ni révélée. Toute l'attaque va au héros de l'attaquant.
    if (x.renvoi) {
      ev.push({ t: "attaque", j: n, uid: x.uid, k: n, cible: "heros", renvoi: true });
      return frapper(u, n, forceDe(e, u, n, ev));
    }
    const flip = b && retourner(b.u, k, ev);
    ev.push({ t: "attaque", j: n, uid: x.uid, k, cible: heros ? "heros" : x.cible });
    if (heros) return frapper(u, k, forceDe(e, u, n, ev));
    const d = b.u, percant = (C[u.carte] || {}).percant || e.joueurs.some((j) => j.magies.some((m) => m.visible && m.porteur === u.uid && C[m.carte].bonus.percant));
    // Valeurs relevées avant les destructions, qui peuvent retirer un équipement.
    const ua = forceDe(e, u, n, ev), da = d.mode === "atk" ? forceDe(e, d, k, ev) : 0, dd = d.def;
    if (d.mode === "atk") {
      if (ua >= da) tuer(e, d, ev, true);
      if (ua <= da) tuer(e, u, ev, true);
      if (ua > da) frapper(u, k, ua - da);
      else frapper(d, n, da - ua);
    } else if (ua > dd) {
      tuer(e, d, ev, true);
      if (percant) frapper(u, k, ua - dd);
    } else frapper(d, n, dd - ua);
    if (d.mort && !u.mort) declencher(e, { j: n, uid: u.uid }, u.carte, "tue", null, ev);
    if (u.mort && !d.mort) declencher(e, { j: k, uid: d.uid }, d.carte, "tue", null, ev);
    if (flip) { ["flip", "flipAttaque"].forEach((q) => declencher(e, { j: k, uid: d.uid }, d.carte, q, { j: n, uid: x.uid }, ev)); signaler(e, k, "retourne", ev); }
  }

  const memeAction = (a, b) => ["type", "index", "uid", "cible", "mode", "cachee", "speciale", "carte"].every((k) => a[k] === b[k]);

  // Rend { etat, evenements } sans modifier l'état reçu. Refuse toute action illégale.
  function appliquer(etat, n, action) {
    if (!actionsPossibles(etat, n).some((a) => memeAction(a, action))) throw new Error("Action illégale");
    const e = copie(etat), ev = [], moi = e.joueurs[n];
    e.aInvoquer = e.aInvoquer || [];
    const deLaMain = () => moi.main.splice(action.index, 1)[0];
    const jouerMagie = () => {
      // Un équipement s'empile sous son propre nom : ni Contresort ni Taxe magique ne le touchent.
      const m = action.index !== undefined ? { uid: e.prochainUid++, carte: deLaMain() } : moi.magies.splice(moi.magies.findIndex((x) => x.uid === action.uid), 1)[0];
      ev.push({ t: "jouer", j: n, carte: m.carte });
      // Le coût se paie en jouant la carte, même si elle est ensuite annulée.
      if (C[m.carte].cout === "niveauCible") blesser(e, n, chercher(e, action.cible).u.niveau, ev, true);
      if (C[m.carte].prix) blesser(e, n, C[m.carte].prix, ev, true);
      if (C[m.carte].cout === "normale") moi.normales--;
      if (C[m.carte].cout === "sacrifice") { chercher(e, action.cible).u.mort = true; nettoyer(e, ev); }
      const t = C[m.carte].type;
      if (t === "magie" && e.actif === n) moi.magieJouee = true;
      const taxe = t === "equipement" ? 0 : e.joueurs.reduce((t, j) => t + j.magies.reduce((s, x) => s + ((x.visible && C[x.carte].taxe) || 0), 0), 0);
      if (taxe) blesser(e, n, taxe, ev);
      empiler(e, { t, j: n, carte: m.carte, uid: m.uid, cible: action.cible, choisie: action.carte, mode: action.mode, cachee: action.cachee }, ev);
    };
    if (action.type === "jouer" && type(moi.main[action.index]).unite) {
      const id = deLaMain();
      if (!action.speciale) moi.normales--;
      if (!action.cachee) ev.push({ t: "jouer", j: n, carte: id });
      invoquer(e, n, id, action, ev);
    } else if (["jouer", "activer", "repondre"].includes(action.type)) jouerMagie();
    else if (action.type === "poser") {
      moi.magies.push({ uid: e.prochainUid++, carte: deLaMain(), visible: false });
      ev.push({ t: "pose", j: n });
    } else if (action.type === "position") {
      const { u } = chercher(e, action.uid);
      u.bouge = true;
      u.mode = u.mode === "atk" ? "def" : "atk";
      if (retourner(u, n, ev)) { declencher(e, { j: n, uid: u.uid }, u.carte, "flip", null, ev); signaler(e, n, "retourne", ev); nettoyer(e, ev); }
    } else if (action.type === "pouvoir") {
      const { u } = chercher(e, action.uid);
      u.pouvoir = true;
      if (C[u.carte].prixPouvoir) blesser(e, n, C[u.carte].prixPouvoir, ev, true);
      empiler(e, { t: "pouvoir", j: n, carte: u.carte, uid: u.uid, cible: action.cible }, ev);
    } else if (action.type === "passer") demander(e, ev);
    else if (action.type === "battle") e.phase = "battle";
    else if (action.type === "attaquer") {
      const { u } = chercher(e, action.uid);
      const c = C[u.carte] || {};
      u.attaques = (u.attaques || 0) + 1;
      u.prete = enDouble(e, u) && u.attaques < 2;
      u.aAttaque = true;
      if (c.prixAttaque) blesser(e, n, c.prixAttaque, ev, true);
      const flip = retourner(u, n, ev);
      empiler(e, { t: "attaque", j: n, carte: u.carte, uid: u.uid, cible: action.cible, flip }, ev);
    } else {
      finirTour(e, ev);
      return { etat: e, evenements: ev };
    }
    if (e.finForcee && e.gagnant === null && e.attente === null && !e.joueurs[e.actif].elimine) { ev.push({ t: "stop", j: e.actif }); finirTour(e, ev); }
    // Le joueur actif s'est fait éliminer pendant son propre tour.
    if (e.gagnant === null && e.attente === null && e.joueurs[e.actif].elimine) tourSuivant(e, ev);
    return { etat: e, evenements: ev };
  }

  // Forfait : possible à tout moment, même pendant une réponse ou le tour d'un autre. Aucune carte ne peut l'empêcher.
  // À plus de deux, l'écran s'arrête là pour ce joueur ; une chaîne en attente n'est pas reprise.
  function abandonner(etat, n) {
    const e = copie(etat), ev = [];
    if (e.gagnant === null && !e.joueurs[n].elimine) eliminer(e, n, ev);
    return { etat: e, evenements: ev };
  }

  // Ce qu'un joueur a le droit de voir : mains, decks, magies posées et unités cachées des autres sont masqués.
  function vuePour(etat, n) {
    const e = copie(etat);
    e.joueurs.forEach((j, k) => {
      // Une vue déjà masquée peut repasser ici : le contenu connu de la pioche est gardé.
      if (k === n && !j.deck.includes("?")) j.deckTrie = [...j.deck].sort();
      j.deck = j.deck.map(() => "?");
      if (k === n) return;
      j.main = j.main.map(() => "?");
      j.magies = j.magies.map((m) => (m.visible ? m : { uid: m.uid, carte: "?", visible: false }));
      j.plateau = j.plateau.map((u) => (u.cachee ? { uid: u.uid, carte: "?", mode: u.mode, cachee: true, atk: null, def: null, atk0: null, def0: null } : u));
    });
    // Personne ne peut deviner les prochains tirages.
    delete e.hasard;
    // Le choix d'une invocation cachée reste secret.
    e.pile.forEach((x) => { if (x.cachee && x.j !== n) x.choisie = "?:?"; });
    (e.aInvoquer || []).forEach((x) => { if (x.cachee && x.j !== n) x.carte = "?:?"; });
    return e;
  }

  // Les évènements d'un coup, tels que le joueur n a le droit de les voir. avant : l'état d'avant ce coup.
  function evenementsPour(avant, evenements, n) {
    const cachees = new Set(avant.joueurs.flatMap((j) => j.plateau.filter((u) => u.cachee).map((u) => u.uid)));
    return copie(evenements).map((x) => {
      if (["flip", "revele"].includes(x.t)) cachees.delete(x.uid);
      if (x.t === "recache") cachees.add(x.uid);
      // Une unité cachée qui change de mains garde son secret, sauf pour celui qui la reçoit et celui qui la perd.
      if (["retour", "controle"].includes(x.t) && cachees.has(x.uid) && ![x.j, x.de].includes(n)) x.carte = "?";
      if (x.t === "empile" && x.maillon.cachee && x.maillon.j !== n) x.maillon.choisie = "?:?";
      return x;
    });
  }

  return { REGLAGES, nouvellePartie, actionsPossibles, appliquer, abandonner, vuePour, evenementsPour, blocage, aQui, autres, chercher };
})();
if (typeof module !== "undefined") module.exports = Regles;
