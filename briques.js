// Les briques : tout ce qu'une carte peut combiner. Une nouvelle carte faite de ces briques s'écrit
// dans cartes.js, sans code ; son texte est généré ici. Une nouvelle brique s'ajoute ici, une seule fois.
const Briques = (() => {
  const s = (n) => (n > 1 ? "s" : "");

  const autres = (e, n) => e.joueurs.map((_, j) => j).filter((j) => j !== n && !e.joueurs[j].elimine);

  // Conditions pour jouer une carte. test(etat, joueur, valeur)
  const CONDITIONS = {
    seul: { texte: () => "si un adversaire a une unité et toi aucune", test: (e, n) => !e.joueurs[n].plateau.length && autres(e, n).some((j) => e.joueurs[j].plateau.length) },
    perte: { texte: () => "si tu as perdu une unité depuis ton dernier tour", test: (e, n) => e.joueurs[n].pertes > 0 },
    unitesMin: { texte: (v) => `si tu as au moins ${v} unité${s(v)}`, test: (e, n, v) => e.joueurs[n].plateau.length >= v },
    magieJouee: { texte: () => "si tu as joué une magie ce tour", test: (e, n) => e.joueurs[n].magieJouee },
    magieActive: { texte: () => "si une de tes magies est active", test: (e, n) => e.joueurs[n].magies.some((m) => m.visible && !m.porteur) },
    derniere: { texte: () => "si tu as 1 carte en main ou moins et aucune unité", test: (e, n) => !e.joueurs[n].plateau.length && e.joueurs[n].main.length <= 1 },
    pvMax: { texte: (v) => `si ton héros a ${v} PV ou moins`, test: (e, n, v) => e.joueurs[n].pv <= v },
  };

  // Ce qui se compte : pour multiplier un effet (par) ou renforcer une unité (bonusPar). compter(etat, joueur, unite)
  const COMPTES = {
    unites: { texte: "unité sur son terrain", compter: (e, n) => e.joueurs[n].plateau.length },
    main: { texte: "carte dans sa main", compter: (e, n) => e.joueurs[n].main.length },
    allies: { texte: "autre unité sur ton terrain", compter: (e, n) => e.joueurs[n].plateau.length - 1 },
    // La vue du bot peut contenir des cartes inconnues : elles ne comptent pas.
    portes: { texte: "équipement qu'elle porte", compter: (e, n, cartes, u) => e.joueurs.reduce((t, j) => t + j.magies.filter((m) => m.porteur === u.uid).length, 0) },
    magiesMortes: { texte: "magie dans ton cimetière", compter: (e, n, cartes) => e.joueurs[n].cimetiere.filter((id) => cartes[id] && cartes[id].type === "magie").length },
    cimetiere: { texte: "unité dans ton cimetière", compter: (e, n, cartes) => e.joueurs[n].cimetiere.filter((id) => cartes[id] && TYPES[cartes[id].type].unite).length },
  };

  // Propriétés simples, avec leur texte.
  const MOTS = {
    percant: () => "Perçant : la différence blesse aussi en défense.",
    direct: () => "Peut attaquer un héros même s'il a des unités.",
    double: () => "Attaque 2 fois par tour.",
    rapide: () => "Attaque dès le tour où elle arrive.",
    sansDegats: () => "N'inflige aucun dégât aux héros.",
    intuable: () => "Ne peut pas être détruite au combat.",
    garde: () => "Visible, elle empêche d'attaquer tes autres unités.",
    bouclier: () => "Survit à sa première destruction.",
    vif: () => "Visible, elle te permet de jouer tes magies depuis la main pendant le tour adverse.",
    // Diviseurs tirés au sort à chaque attaque lancée ou reçue ; un diviseur répété sort plus souvent.
    loterie: (v) => `Quand elle attaque, ou est attaquée en position d'attaque : son attaque est divisée au hasard par ${[...new Set(v)].map((x) => `${x} (${Math.round(100 * v.filter((y) => y === x).length / v.length)} %)`).join(", ").replace(/, ([^,]*)$/, " ou $1")}.`,
    prixAttaque: (v) => `Paie ${v} PV pour attaquer.`,
    prix: (v) => `Paie ${v} PV.`,
    taxe: (v) => `Tout joueur qui joue une magie perd ${v} PV.`,
    loyer: (v) => `Loyer : ${v} PV au début de ton tour, sinon elle est détruite.`,
    armure: (v) => `Chaque perte de PV de ton héros est réduite de ${v}.`,
    treve: () => "Personne ne peut attaquer.",
  };

  // Quand l'effet se produit. "arrivee" : la carte est jouée face visible. "flip" : une unité cachée est retournée.
  // Une unité cachée n'a pas d'effet de début de tour. "pouvoir" : activé par le joueur, une fois par tour et par unité visible, pendant son tour.
  const DECLENCHEURS = { arrivee: "Arrivée", flip: "Flip", flipAttaque: "Flip par une attaque", debut: "Début de ton tour", mort: "Mort", tue: "Détruit une unité au combat", terme: "Au terme", pouvoir: "Pouvoir", roue: "À chaque roue que tu fais tourner", magie: "À chaque magie que tu joues", equipement: "À chaque équipement que tu joues", retourne: "À chaque flip d'une de tes unités" };
  // Ceux-là réagissent à ce que fait leur joueur. Valables aussi pour une magie qui reste.
  const REACTIONS = ["roue", "magie", "equipement", "retourne"];

  // Évènements adverses auxquels une magie à condition (repondA) peut répondre.
  const REPONSES = { attaque: "Quand un adversaire attaque", invocation: "Quand un adversaire invoque", magie: "Quand un adversaire joue une magie", action: "Quand un adversaire agit pendant son tour" };

  // Sur qui. Cibles choisies par le joueur : "ennemi" (unité adverse), "allie" (sa propre unité visible), "magie" (magie adverse).
  // trouver(etat, joueur, source, evenement) rend une liste de { j, cible }.
  const unites = (e, j) => e.joueurs[j].plateau.map((u) => ({ j, cible: u.uid }));
  const choisie = (e, n, x) => (x.cible ? [{ cible: x.cible }] : []);
  const CIBLES = {
    ennemi: { texte: "une unité adverse", choix: true, trouver: choisie, liste: (e, n) => autres(e, n).flatMap((j) => e.joueurs[j].plateau.map((u) => u.uid)) },
    ennemiCache: { texte: "une unité adverse cachée", choix: true, trouver: choisie, liste: (e, n) => autres(e, n).flatMap((j) => e.joueurs[j].plateau.filter((u) => u.cachee).map((u) => u.uid)) },
    allie: { texte: "une de tes unités visibles", choix: true, trouver: choisie, liste: (e, n) => e.joueurs[n].plateau.filter((u) => !u.cachee).map((u) => u.uid) },
    magie: { texte: "une magie ou un équipement adverse", choix: true, trouver: choisie, liste: (e, n) => autres(e, n).flatMap((j) => e.joueurs[j].magies.map((m) => m.uid)) },
    // Pour les cartes à cout "niveauCible" : unité visible, prix payable sans tomber à 0 PV, et une place libre.
    ennemiPayable: { texte: "une unité adverse visible", choix: true, trouver: choisie, liste: (e, n, max) => (e.joueurs[n].plateau.length >= max ? [] : autres(e, n).flatMap((j) => e.joueurs[j].plateau.filter((u) => !u.cachee && u.niveau < e.joueurs[n].pv).map((u) => u.uid))) },
    ennemiVisible: { texte: "une unité adverse visible", choix: true, trouver: choisie, liste: (e, n) => autres(e, n).flatMap((j) => e.joueurs[j].plateau.filter((u) => !u.cachee).map((u) => u.uid)) },
    sacrifice: { texte: "une de tes unités", choix: true, trouver: choisie, liste: (e, n) => e.joueurs[n].plateau.map((u) => u.uid) },
    adversaire: { texte: "un adversaire", choix: true, trouver: (e, n, x) => [{ j: +x.cible.slice(1), cible: "heros" }], liste: (e, n) => autres(e, n).map((j) => "h" + j) },
    attaquant: { texte: "l'unité qui attaque", trouver: (e, n, x, ev) => (ev ? [{ cible: ev.uid }] : []) },
    moi: { texte: "ton héros", trouver: (e, n) => [{ j: n, cible: "heros" }] },
    adversaires: { texte: "chaque adversaire", trouver: (e, n) => autres(e, n).map((j) => ({ j, cible: "heros" })) },
    tous: { texte: "chaque joueur", trouver: (e, n) => [n, ...autres(e, n)].map((j) => ({ j, cible: "heros" })) },
    toutesVisibles: { texte: "toutes les unités visibles, les tiennes aussi", trouver: (e, n) => [n, ...autres(e, n)].flatMap((j) => e.joueurs[j].plateau.filter((u) => !u.cachee).map((u) => ({ j, cible: u.uid }))) },
    faibles: { texte: "toutes les unités visibles à 3 d'attaque ou moins, les tiennes aussi", trouver: (e, n) => [n, ...autres(e, n)].flatMap((j) => e.joueurs[j].plateau.filter((u) => !u.cachee && u.atk <= 3).map((u) => ({ j, cible: u.uid }))) },
    toutesMagies: { texte: "toutes les magies et tous les équipements, les tiens aussi", trouver: (e, n) => [n, ...autres(e, n)].flatMap((j) => e.joueurs[j].magies.map((m) => ({ j, cible: m.uid }))) },
    unitesAdverses: { texte: "toutes les unités adverses", trouver: (e, n) => autres(e, n).flatMap((j) => unites(e, j)) },
    toutesUnites: { texte: "toutes les unités, les tiennes aussi", trouver: (e, n) => [n, ...autres(e, n)].flatMap((j) => unites(e, j)) },
    magiesAdverses: { texte: "toutes les magies adverses", trouver: (e, n) => autres(e, n).flatMap((j) => e.joueurs[j].magies.filter((m) => !m.porteur).map((m) => ({ j, cible: m.uid }))) },
    mesUnites: { texte: "tes unités", trouver: (e, n) => unites(e, n) },
    plusForte: {
      texte: "la plus forte unité adverse visible",
      trouver: (e, n) => {
        const l = autres(e, n).flatMap((j) => e.joueurs[j].plateau.filter((u) => !u.cachee && !u.mort)).sort((a, b) => b.atk - a.atk);
        return l.length ? [{ cible: l[0].uid }] : [];
      },
    },
    soi: { texte: "cette unité", trouver: (e, n, x) => (x.uid ? [{ j: n, cible: x.uid }] : []) },
    autresAllies: { texte: "tes autres unités", trouver: (e, n, x) => unites(e, n).filter((c) => c.cible !== x.uid) },
    evenement: { texte: "cette unité", trouver: (e, n, x, ev) => (ev && ev.uid ? [{ cible: ev.uid }] : []) },
  };

  // Carte à choisir dans une pile. liste rend des "joueur:carte", modes les positions permises.
  const visibles = [{ mode: "atk" }, { mode: "def" }];
  const CHOIX = {
    cimetiere: { modes: visibles, liste: (e) => [...new Set(e.joueurs.flatMap((j, k) => j.cimetiere.map((id) => k + ":" + id)))] },
    // Une Fouille ne reprend pas une Fouille : deux exemplaires se rejoueraient sans fin.
    tonCimetiere: { modes: [{}], toutes: true, liste: (e, n) => [...new Set(e.joueurs[n].cimetiere)].filter((id) => id !== "fouille").map((id) => n + ":" + id) },
    // deckTrie : le contenu de sa propre pioche, sans son ordre, dans la vue d'un joueur.
    deck: { modes: [...visibles, ...visibles.map((m) => ({ ...m, cachee: true }))], liste: (e, n) => [...new Set(e.joueurs[n].deckTrie || e.joueurs[n].deck)].filter((id) => id !== "?").sort().map((id) => n + ":" + id) },
  };

  // Ce qui se passe. faire(outils, {j, cible}, n) ; les outils viennent du moteur.
  const signe = (n) => (n > 0 ? "+" : "") + n;
  const duTour = (f) => (f.tour ? " jusqu'à la fin du tour" : "");
  const sujet = (c, moi, eux) => (c === "moi" ? moi : `${CIBLES[c].texte} ${eux}`);
  const METEO = { double: "jusqu'à la fin du tour, les dégâts aux héros sont doublés", inverse: "jusqu'à la fin du tour, les dégâts aux héros les soignent et les soins les blessent" };
  const EFFETS = {
    degats: { texte: (n, c, f) => `${CIBLES[c].texte} perd ${n} PV${f.par ? ` par ${COMPTES[f.par].texte}` : ""}`, faire: (o, c, n) => o.blesser(c, n) },
    soin: { texte: (n, c) => `${CIBLES[c].texte} récupère ${n} PV`, faire: (o, c, n) => o.soigner(c, n) },
    detruire: { texte: (n, c) => `détruit ${CIBLES[c].texte}`, faire: (o, c) => o.detruire(c) },
    attaque: { texte: (n, c, f) => c === "soi" ? `elle ${n > 0 ? "gagne" : "perd"} ${Math.abs(n)} attaque${f.tour ? " ce tour" : ""}` : `${signe(n)} attaque pour ${CIBLES[c].texte}${duTour(f)}`, faire: (o, c, n, f) => o.modifier(c, "atk", n, f.tour) },
    defense: { texte: (n, c, f) => `${signe(n)} défense pour ${CIBLES[c].texte}${duTour(f)}`, faire: (o, c, n, f) => o.modifier(c, "def", n, f.tour) },
    pioche: { texte: (n, c) => (c === "moi" ? "pioche" : `${CIBLES[c].texte} pioche`) + ` ${n} carte${s(n)}`, faire: (o, c, n) => o.piocher(c, n) },
    normales: { texte: (n) => `${n} invocation${s(n)} normale${s(n)} de plus ce tour`, faire: (o, c, n) => o.normales(c, n) },
    controle: { texte: (n, c) => `prends le contrôle d'${CIBLES[c].texte}`, faire: (o, c) => o.controler(c) },
    echangeMains: { texte: (n, c) => `échange ta main avec celle d'${CIBLES[c].texte}`, faire: (o, c) => o.echanger(c, ["main"]) },
    echangeDecks: { texte: (n, c) => `échange ta pioche avec celle d'${CIBLES[c].texte}`, faire: (o, c) => o.echanger(c, ["deck", "deckTrie"]) },
    ressuscite: { texte: () => "invoque en spéciale une unité de n'importe quel cimetière", global: true, faire: (o) => o.invoquer(true) },
    appelle: { texte: () => "invoque une unité de ta pioche", global: true, faire: (o) => o.invoquer(false) },
    finTour: { texte: () => "l'action en cours est annulée et son tour s'arrête immédiatement", global: true, faire: (o) => { o.annuler(); o.finirTour(); } },
    renvoie: { texte: () => "pas de combat, l'attaque frappe directement les PV de l'attaquant", global: true, faire: (o) => o.renvoyer() },
    moitie: { texte: (n, c) => `divise par 2 l'attaque et la défense de ${CIBLES[c].texte}`, faire: (o, c) => o.fixer(c, (x) => Math.ceil(x / 2)) },
    fixe: { texte: (n, c) => `l'attaque et la défense de base passent à ${n} pour ${CIBLES[c].texte}`, faire: (o, c, n) => o.fixer(c, () => n) },
    epuise: { texte: (n, c) => `plus aucune attaque ce tour pour ${CIBLES[c].texte}`, faire: (o, c) => o.epuiser(c) },
    revele: { texte: (n, c) => `révèle ${CIBLES[c].texte}, sans effet flip`, faire: (o, c) => o.reveler(c) },
    enAttaque: { texte: (n, c) => `${CIBLES[c].texte} passent en attaque`, faire: (o, c) => o.enAttaque(c) },
    enMain: { texte: (n, c) => `${CIBLES[c].texte} revient en main`, faire: (o, c) => o.enMain(c) },
    emprunte: { texte: (n, c) => `prends le contrôle d'${CIBLES[c].texte} jusqu'à la fin du tour`, faire: (o, c) => o.controler(c, true) },
    defausse: { texte: (n, c) => sujet(c, "défausse", "défausse") + (n ? ` ${n} carte${s(n)}, en commençant par la plus ancienne` : c === "moi" ? " ta main" : " sa main"), faire: (o, c, n) => o.defausser(c, n) },
    pille: { texte: (n, c) => `prends ${n > 1 ? `les ${n} premières cartes` : "la première carte"} de la pioche de ${CIBLES[c].texte}`, faire: (o, c, n) => o.piller(c, n) },
    // genre : "magie" ou "equipement".
    cherche: { texte: (n, c, f) => `prends en main ${f.genre === "magie" ? "la prochaine magie" : "le prochain équipement"} de ta pioche`, global: true, faire: (o, f) => o.trouverPioche(f.genre) },
    recupere: { texte: (n, c, f) => `reprends en main ${f.genre === "magie" ? "la dernière magie" : "le dernier équipement"} de ton cimetière`, global: true, faire: (o, f) => o.recuperer(f.genre) },
    // Remet une unité face cachée, en défense : son flip pourra resservir. Sans effet sur une unité déjà cachée.
    recache: { texte: (n, c) => `recache ${CIBLES[c].texte}, en défense`, faire: (o, c) => o.recacher(c) },
    repeche: { texte: () => "reprends la dernière carte de ton cimetière", faire: (o, c) => o.reprendre(c.j) },
    recycle: { texte: () => "ton cimetière retourne dans ta pioche, mélangée", faire: (o, c) => o.recycler(c) },
    gagne: { texte: () => "gagne la partie", faire: (o, c) => o.gagner(c) },
    jeton: { texte: (n, c, f) => `crée ${n} ${f.nom}${s(n)} (${f.atk}/${f.def}) en défense`, global: true, faire: (o, f) => o.creer(f) },
    revient: { texte: () => "revient dans la main de son propriétaire", global: true, faire: (o) => o.revenir() },
    fouille: { texte: () => "reprends en main une carte de ton cimetière, sauf une Fouille", global: true, faire: (o) => o.fouiller() },
    moyenne: { texte: () => "les PV de chaque héros passent à la moyenne de tous, arrondie au-dessus", global: true, faire: (o) => o.moyenne() },
    meteo: { texte: (n, c, f) => METEO[f.sorte], global: true, faire: (o, f) => o.meteo(f.sorte) },
    devie: { texte: () => "elle frappe la plus forte autre unité de l'attaquant, sinon elle est annulée", global: true, faire: (o) => o.devier() },
    finBattle: { texte: () => "le tour de l'attaquant s'arrête", global: true, faire: (o) => o.finirTour() },
    // Le hasard : le moteur tire une case, l'écran la montre sur une roue. cases : [{ p (chance en %), effets }], total 100. Pas de cible à choisir.
    roue: { texte: (n, c, f) => `fais tourner la roue (${f.cases.map((k) => `${k.p}\u00a0%\u00a0: ${texteCase(k)}`).join(" ; ")})`, global: true, faire: (o, f) => o.tourner(f) },
    annule: { texte: () => "c'est annulé", global: true, faire: (o) => o.annuler() },
  };

  const texteCase = (k) => k.effets.map((f) => EFFETS[f.fait].texte(f.n, f.cible || "moi", f)).join(" et ");

  const COUTS = { niveauCible: "Paie le niveau de la cible en PV.", sacrifice: "Sacrifie une de tes unités.", normale: "Utilise ton invocation normale du tour." };
  const phrase = (t) => t[0].toUpperCase() + t.slice(1) + ".";
  // Bonus permanents d'une magie qui reste (aura) ou d'un Équipement (bonus) : { atk, def }.
  const stats = (b) => [b.atk && `${signe(b.atk)} attaque`, b.def && `${signe(b.def)} défense`].filter(Boolean).join(" et ");
  const jetons = () => (typeof CARTES !== "undefined" ? CARTES : require("./cartes.js"));
  function texte(c) {
    const r = [];
    Object.entries(MOTS).forEach(([k, t]) => { if (c[k]) r.push(t(c[k])); });
    if (c.retour) r.push("Fin du tour : revient en main s'il a attaqué.");
    if (c.survie) r.push("Depuis ta main, si ton héros tombe à 0 PV : il revient à 1 PV.");
    if (c.duree) r.push(`Reste ${c.duree} tour${s(c.duree)}.`);
    else if (c.reste && !c.loyer) r.push("Reste jusqu'à destruction.");
    Object.entries(c.conditions || {}).forEach(([k, v]) => r.push(c.type === "speciale" ? `${c.exclusive ? "Seulement en spéciale," : "Spéciale"} ${CONDITIONS[k].texte(v)}.` : `Jouable ${CONDITIONS[k].texte(v)}.`));
    if (c.cout) r.push(COUTS[c.cout]);
    if (c.aura) r.push(phrase(`${stats(c.aura)} pour ${CIBLES[c.aura.cible].texte}`));
    if (c.bonus) r.push(phrase(`${stats(c.bonus)} pour ${CIBLES.allie.texte}`));
    if (c.bonus && c.bonus.percant) r.push("Elle devient Perçante : la différence blesse aussi en défense.");
    if (c.bonus && c.bonus.double) r.push("Elle attaque 2 fois par tour.");
    if (c.bonus && c.bonus.revient) r.push("Revient en main si son porteur quitte la table.");
    if (c.bonus && c.bonus.protege) r.push("Si elle devait être détruite, cette carte l'est à sa place.");
    if (c.bonusSi) r.push(phrase(`${stats(c.bonusSi)} ${CONDITIONS[c.bonusSi.condition].texte()}`));
    if (c.bonusPar) r.push(phrase(`${stats(c.bonusPar)} par ${COMPTES[c.bonusPar.quoi].texte}`));
    (c.effets || []).forEach((f, i, l) => {
      let t = EFFETS[f.fait].texte(f.n, f.cible || "moi", f.carte ? { ...f, ...jetons()[f.carte] } : f);
      // Deux effets de suite sur la même cible choisie.
      if (i && f.cible === l[i - 1].cible && (CIBLES[f.cible] || {}).choix) t = t.replace(CIBLES[f.cible].texte, "il");
      if (f.quand === "pouvoir") r.push(`Pouvoir${c.prixPouvoir ? ` (${c.prixPouvoir} PV)` : ""} : ${t}.`);
      else if (c.repondA) r.push(`${c.deLaMain ? "Depuis ta main ou posée, q" : "Q"}${REPONSES[c.repondA].slice(1)} : ${t}.`);
      else if (TYPES[c.type].unite || f.quand) r.push(`${DECLENCHEURS[f.quand || "arrivee"]} : ${t}.`);
      else r.push(phrase(t));
    });
    return r.join(" ");
  }
  // Le texte de son seul pouvoir, ou "".
  const pouvoir = (c) => { const l = (c.effets || []).filter((f) => f.quand === "pouvoir"); return l.length ? texte({ type: c.type, prixPouvoir: c.prixPouvoir, effets: l }) : ""; };

  // Une unité a-t-elle un effet, au-delà de sa condition d'invocation ? Et peut-il encore agir ?
  // Déjà passé : l'arrivée, le flip d'une unité visible, le bouclier brisé.
  const aEffet = (c) => !!texte({ ...c, conditions: undefined });
  function effetActif(c, u) {
    const dure = ["aura", "bonusSi", "bonusPar", "duree", "retour", ...Object.keys(MOTS).filter((k) => k !== "rapide" && k !== "bouclier")];
    return dure.some((k) => c[k]) || !!(c.bouclier && !u.brise) || (c.effets || []).some((f) => (f.quand || "arrivee").startsWith("flip") ? u.cachee : (f.quand || "arrivee") !== "arrivee");
  }

  // Deux types hors unités : la magie et l'équipement. Ce qu'une magie a de particulier est une propriété :
  // repondA (seulement en réponse), deLaMain (aussi depuis la main), survie (agit seule depuis la main), reste (reste active).
  const TYPES = {
    normale: { nom: "Normale", unite: true }, speciale: { nom: "Spéciale", unite: true },
    magie: { nom: "Magie" }, equipement: { nom: "Équipement" },
  };
  // La carte reste-t-elle sur la table, face visible, une fois jouée ?
  const reste = (c) => c.type === "equipement" || !!c.reste;
  const PROPRIETES = [...Object.keys(MOTS), "jeton", "bonusSi", "bonusPar", "nom", "type", "niveau", "points", "atk", "def", "duree", "conditions", "exclusive", "retour", "survie", "reste", "choix", "cout", "prixPouvoir", "repondA", "deLaMain", "effets", "aura", "bonus"];
  // Liste les erreurs d'écriture d'une carte ([] si tout va bien).
  function verifier(c) {
    const p = [], t = TYPES[c.type];
    if (!t) return [`type inconnu : ${c.type}`];
    Object.keys(c).forEach((k) => PROPRIETES.includes(k) || p.push(`propriété inconnue : ${k}`));
    if (t.unite && !(c.atk >= 0 && c.def >= 0 && c.niveau >= 1 && c.niveau <= 8)) p.push("une unité a besoin de atk, def et niveau (1 à 8)");
    if (!t.unite && !c.jeton && !(c.points >= 1 && c.points <= 8)) p.push("une magie a besoin de points (1 à 8)");
    if (c.type === "speciale" && !c.conditions) p.push("une spéciale a besoin d'une condition");
    if (c.prixPouvoir && !(c.prixPouvoir >= 1 && (c.effets || []).some((f) => f.quand === "pouvoir"))) p.push("prixPouvoir va avec un effet pouvoir");
    if (c.loterie && !(t.unite && Array.isArray(c.loterie) && c.loterie.length && c.loterie.every((x) => x >= 1))) p.push("loterie va avec une unité et une liste de diviseurs");
    if (c.exclusive && c.type !== "speciale") p.push("exclusive va avec le type speciale");
    if (c.cout && !COUTS[c.cout]) p.push(`coût inconnu : ${c.cout}`);
    if ((c.cout === "niveauCible") !== (c.effets || []).some((f) => f.cible === "ennemiPayable")) p.push("le coût niveauCible va avec la cible ennemiPayable");
    if (c.choix && !CHOIX[c.choix]) p.push(`choix inconnu : ${c.choix}`);
    if (!!c.choix !== (c.effets || []).some((f) => ["ressuscite", "appelle", "fouille"].includes(f.fait))) p.push("choix va avec ressuscite, appelle ou fouille");
    ["survie", "repondA", "reste"].forEach((k) => c[k] && c.type !== "magie" && p.push(`${k} va avec le type magie`));
    if (c.repondA && !REPONSES[c.repondA]) p.push(`évènement inconnu : ${c.repondA}`);
    if (c.deLaMain && !c.repondA) p.push("deLaMain va avec repondA");
    if ((c.loyer || (c.duree && !t.unite)) && !c.reste) p.push("loyer et duree demandent reste");
    if ((c.type === "equipement") !== !!c.bonus) p.push("bonus va avec le type equipement");
    if (c.aura && !(t.unite ? ["autresAllies"] : c.reste ? ["mesUnites", "unitesAdverses"] : []).includes(c.aura.cible)) p.push("aura : magie qui reste avec mesUnites ou unitesAdverses, ou unité avec autresAllies");
    if (c.bonusSi && !(t.unite && CONDITIONS[c.bonusSi.condition])) p.push("bonusSi va avec une unité et une condition connue");
    if (c.bonusPar && !(t.unite && COMPTES[c.bonusPar.quoi])) p.push("bonusPar va avec une unité et un compte connu");
    Object.keys(c.conditions || {}).forEach((k) => CONDITIONS[k] || p.push(`condition inconnue : ${k}`));
    (c.effets || []).forEach((f) => {
      if (!EFFETS[f.fait]) p.push(`effet inconnu : ${f.fait}`);
      if (f.quand && !(DECLENCHEURS[f.quand] && (t.unite || (reste(c) && ["debut", ...REACTIONS].includes(f.quand)) || (c.duree && f.quand === "terme")))) p.push(`déclencheur impossible : ${f.quand}`);
      if (f.fait === "roue" && !(Array.isArray(f.cases) && f.cases.length > 1 && f.cases.reduce((t, k) => t + k.p, 0) === 100 && f.quand !== "roue" && f.cases.every((k) => k.p > 0 && k.effets.every((g) => EFFETS[g.fait] && !["roue", "ressuscite", "appelle", "fouille", "jeton"].includes(g.fait) && !(g.cible && (!CIBLES[g.cible] || CIBLES[g.cible].choix)))))) p.push("roue : au moins deux cases, total 100 %, sans cible à choisir ni autre roue");
      if (f.cible && !CIBLES[f.cible]) p.push(`cible inconnue : ${f.cible}`);
      else if (f.cible && CIBLES[f.cible].choix && ((f.quand && !["arrivee", "pouvoir"].includes(f.quand)) || c.repondA)) p.push("une cible choisie demande le déclencheur arrivee ou pouvoir");
    });
    return p;
  }
  // La cible que le joueur doit choisir en jouant la carte (ou en activant son pouvoir), ou null.
  function cibleChoisie(c, quand = "arrivee") {
    if (quand === "arrivee" && c.type === "equipement") return CIBLES.allie;
    if (quand === "arrivee" && c.cout === "sacrifice") return CIBLES.sacrifice;
    const f = (c.effets || []).find((x) => (x.quand || "arrivee") === quand && x.cible && CIBLES[x.cible].choix);
    return f ? CIBLES[f.cible] : null;
  }

  return { TYPES, reste, COMPTES, MOTS, CONDITIONS, DECLENCHEURS, REPONSES, CIBLES, CHOIX, EFFETS, texte, texteCase, pouvoir, aEffet, effetActif, verifier, cibleChoisie };
})();
if (typeof module !== "undefined") module.exports = Briques;
