// Composition de deck : formats, coûts, vérification et decks des bots. Aucun affichage ici.
// Un deck est un objet { carte: nombre d'exemplaires }.
const Decks = (() => {
  const C = typeof CARTES !== "undefined" ? CARTES : require("./cartes.js");
  const B = typeof Briques !== "undefined" ? Briques : require("./briques.js");
  // Tout le réglage des formats est ici. Sans budget : seuls le nombre de cartes et les exemplaires comptent.
  const FORMATS = {
    normal: { nom: "Normal", min: 30, max: 40, copies: 2, budget: 120 },
    libre: { nom: "No limit", min: 30, max: 40, copies: 2 },
  };
  // Mode aléatoire : tout le monde reçoit un deck tiré au sort, avec les mêmes bornes. doubles : chance qu'une carte tirée vienne en deux exemplaires.
  // Sans budget, le tirage est pur : chaque exemplaire de chaque carte a la même chance.
  const TIRAGES = {
    equilibre: { nom: "Équilibré", min: 35, max: 40, copies: 2, plancher: 140, budget: 150, unites: 0.57, doubles: 0.8 },
    full: { nom: "Full", min: 40, max: 40, copies: 2 },
  };
  const JOUABLES = Object.keys(C).filter((id) => !C[id].jeton);
  const estUnite = (id) => C[id].niveau !== undefined;
  const cout = (id) => C[id].niveau ?? C[id].points;
  const liste = (deck) => Object.entries(deck).flatMap(([id, n]) => Array(n).fill(id));
  function bilan(deck) {
    const l = liste(deck), unites = l.filter(estUnite).length, equipements = l.filter((id) => C[id].type === "equipement").length;
    return { cartes: l.length, unites, equipements, magies: l.length - unites - equipements, cout: l.reduce((t, id) => t + cout(id), 0) };
  }
  // Ce qui empêche de jouer ce deck ([] s'il est prêt).
  function problemes(deck, format) {
    const f = FORMATS[format], b = bilan(deck), p = [];
    if (b.cartes < f.min) p.push(`Encore ${f.min - b.cartes} carte${f.min - b.cartes > 1 ? "s" : ""} à ajouter`);
    if (b.cartes > f.max) p.push(`${b.cartes - f.max} carte${b.cartes - f.max > 1 ? "s" : ""} en trop`);
    if (f.budget && b.cout > f.budget) p.push(`${b.cout - f.budget} point${b.cout - f.budget > 1 ? "s" : ""} en trop`);
    if (Object.entries(deck).some(([id, n]) => !JOUABLES.includes(id) || !Number.isInteger(n) || n < 1 || n > f.copies)) p.push(`${f.copies} exemplaires maximum par carte`);
    return p;
  }
  // Complète un deck jusqu'au minimum du format, au hasard, avec un peu plus d'unités que de magies.
  // Dans un format à budget, garde de quoi finir puis dépense presque tout. alea : fonction rendant un nombre entre 0 et 1.
  function completer(depart, format, alea = Math.random) {
    const f = FORMATS[format], deck = { ...depart };
    const place = (id) => (deck[id] || 0) < f.copies;
    const ajouter = (id, n = 1) => { deck[id] = (deck[id] || 0) + n; if (!deck[id]) delete deck[id]; };
    const auHasard = (l) => l[Math.floor(alea() * l.length)];
    // Sans budget, les cartes chères sortent plus souvent : rien n'oblige à s'en priver.
    const tirer = (l) => {
      if (f.budget) return auHasard(l);
      let r = alea() * l.reduce((t, id) => t + cout(id) ** 2, 0);
      return l.find((id) => (r -= cout(id) ** 2) < 0) || l[0];
    };
    for (let b = bilan(deck); b.cartes < f.min; b = bilan(deck)) {
      const veutUnite = b.unites < f.min * 0.57, l = JOUABLES.filter((id) => place(id) && estUnite(id) === veutUnite);
      // Une carte sur deux double une carte déjà choisie, pour donner un style au deck.
      const doubles = l.filter((id) => deck[id]);
      ajouter(tirer(doubles.length && alea() < 0.4 ? doubles : l));
    }
    if (!f.budget) return deck;
    // Échanges, hors cartes choisies par le joueur, jusqu'à tenir juste sous le budget.
    for (let i = 0; i < 4000; i++) {
      const c = bilan(deck).cout;
      if (c <= f.budget && c >= f.budget - 2) break;
      const sortantes = Object.keys(deck).filter((id) => deck[id] > (depart[id] || 0));
      if (!sortantes.length) break;
      const a = auHasard(sortantes), l = JOUABLES.filter((id) => id !== a && place(id) && estUnite(id) === estUnite(a) && (c > f.budget ? cout(id) < cout(a) : cout(id) > cout(a) && c - cout(a) + cout(id) <= f.budget));
      if (l.length) { ajouter(a, -1); ajouter(auHasard(l)); }
    }
    return deck;
  }

  // Un deck entier au hasard, pour le mode aléatoire.
  function tirer(mode, alea = Math.random) {
    const f = TIRAGES[mode], hasard = (l) => l[Math.floor(alea() * l.length)], deck = {};
    const nb = f.min + Math.floor(alea() * (f.max - f.min + 1));
    if (!f.budget) {
      const sac = JOUABLES.flatMap((id) => Array(f.copies).fill(id));
      for (let i = 0; i < nb; i++) { const [id] = sac.splice(Math.floor(alea() * sac.length), 1); deck[id] = (deck[id] || 0) + 1; }
      return deck;
    }
    const unites = Math.round(nb * f.unites);
    [[true, unites], [false, nb - unites]].forEach(([genre, reste]) => {
      while (reste) { const id = hasard(JOUABLES.filter((x) => !deck[x] && estUnite(x) === genre)); deck[id] = reste > 1 && alea() < f.doubles ? 2 : 1; reste -= deck[id]; }
    });
    // Une carte, avec son double, en remplace une autre du même genre jusqu'à entrer dans les bornes de points.
    for (let c = bilan(deck).cout; c < f.plancher || c > f.budget; c = bilan(deck).cout) {
      const a = hasard(Object.keys(deck)), n = deck[a];
      const l = JOUABLES.filter((x) => { const apres = c + n * (cout(x) - cout(a)); return !deck[x] && estUnite(x) === estUnite(a) && (c > f.budget ? apres < c && apres >= f.plancher : apres > c && apres <= f.budget); });
      if (l.length) { delete deck[a]; deck[hasard(l)] = n; }
    }
    return deck;
  }

  // Les decks de base, un par style de jeu. Format Normal.
  const MODELES = [
    { id: "base-attaque", nom: "Charge à la con", cartes: { fonceur: 2, faufileur: 2, doublelame: 2, cavalier: 2, duelliste: 2, bouffon: 2, increvable: 2, vengeur: 1, spectre: 1, recruteur: 1, epee: 2, lunette: 2, sang: 2, addition: 2, trait: 2, banniere: 1, etude: 1, foudre: 1 } },
    { id: "base-defense", nom: "Revenez demain", cartes: { argile: 2, archer: 2, bandit: 2, tisseuse: 1, guerisseur: 2, eclaireur: 2, char: 1, increvable: 1, rival: 1, dragon: 1, miroir: 2, embuscade: 1, trait: 2, deviation: 1, frayeur: 2, foudre: 1, trounoir: 1, sang: 1, veteran: 1, chasseur: 1, addition: 1, faufileur: 1 } },
    { id: "base-horde", nom: "Secte et fils", cartes: { meneur: 2, meute: 2, capitaine: 2, dresseur: 2, gardien: 2, recruteur: 2, cavalier: 2, eclaireur: 1, sauveur: 1, banniere: 2, sang: 2, trait: 2, renforts: 1, ambiance: 1, resurrection: 1, etude: 1, bourrasque: 1, vengeur: 1, carabine: 1, epee: 1 } },
    { id: "base-flip", nom: "Coucou, c'est l'huissier", cartes: { archer: 2, bandit: 2, eclaireur: 2, artificier: 1, archiviste: 2, devaluateur: 1, cacheur: 2, voyeur: 2, argile: 2, rempart: 1, char: 1, rideau: 2, trait: 2, esquive: 1, miroir: 1, frayeur: 2, sang: 2, etude: 1, deviation: 1, rival: 1, increvable: 1, dragon: 1 } },
    { id: "base-magie", nom: "Abracadabra mon cul", cartes: { podcasteur: 2, plagiaire: 2, archimage: 2, duelliste: 2, tyran: 1, mage: 1, eclaireur: 2, argile: 2, rempart: 1, recruteur: 2, trait: 2, etude: 2, braquage: 2, addition: 2, projecteurs: 1, menage: 1, sang: 2, foudre: 1, brute: 1 } },
    { id: "base-equipement", nom: "Mourir bien équipé", cartes: { armurier: 2, portemanteau: 2, recycleur: 2, vendeur: 2, faufileur: 2, dragonnet: 2, increvable: 1, entremetteur: 2, cavalier: 2, eclaireur: 1, recruteur: 1, epee: 2, grigri: 2, lunette: 2, carabine: 2, casque: 2, doublons: 2, trait: 2, sang: 2 } },
    { id: "base-hasard", nom: "On mange ou on joue", cartes: { croupier: 2, parieur: 2, mascotte: 2, vibecoder: 2, fonceur: 2, argile: 2, eclaireur: 2, recruteur: 1, increvable: 2, roulette: 2, jackpot: 2, bookmaker: 2, epee: 1, sang: 2, trait: 2, grigri: 1, etude: 1, esquive: 1, rival: 1 } },
    { id: "base-cimetiere", nom: "Morts mais motivés", cartes: { devoreur: 2, chiffonnier: 2, erudit: 2, revenante: 2, vengeur: 2, artificier: 2, eclaireur: 2, recruteur: 1, bandit: 2, sauveur: 1, gifleur: 1, resurrection: 2, fouille: 1, trounoir: 1, donne: 1, trait: 2, menage: 1, sang: 2, table: 1, saboteur: 2, frayeur: 1 } },
  ];
  // Empreintes des versions passées des decks de base : un deck enregistré resté tel quel prend la nouvelle version, un deck retouché ne change pas.
  // En changeant un deck de base, ajouter ici l'empreinte de l'ancien.
  const ANCIENS = {"base-attaque": ["16rpp0c"], "base-defense": ["la2st5", "4zejkc", "dn35qk"], "base-horde": ["55tqob"], "base-flip": ["1mq518y"], "base-magie": ["16gykey"], "base-equipement": ["3glgab"], "base-hasard": ["9ht6my"], "base-cimetiere": ["nl5xv"]};
  const empreinte = (cartes) => { let h = 5381; for (const x of Object.entries(cartes).map(([id, n]) => id + n).sort().join()) h = (Math.imul(h, 33) ^ x.charCodeAt(0)) >>> 0; return h.toString(36); };
  const rafraichir = (deck) => { const m = MODELES.find((x) => x.id === deck.id); return m && ANCIENS[m.id].includes(empreinte(deck.cartes)) ? { ...deck, cartes: { ...m.cartes } } : deck; };
  const modeles = () => MODELES.map((m) => ({ id: m.id, nom: m.nom, format: "normal", bots: true, cartes: { ...m.cartes } }));
  // Un deck par bot, parmi ceux que le joueur leur prête, dans son format et prêts à jouer. Sans deck prêté : au hasard.
  function pourBots(decks, format, nb, alea = Math.random) {
    const l = decks.filter((d) => d.bots && d.format === format && !problemes(d.cartes, format).length).map((d) => [alea(), d.cartes]).sort((a, b) => a[0] - b[0]);
    return Array.from({ length: nb }, (_, i) => (l.length ? l[i % l.length][1] : completer({}, format, alea)));
  }

  // Recherche. Un mot-clé trouve les cartes qui font la chose, pas celles dont le texte contient le mot par hasard.
  // Les cases d'une roue comptent comme des effets de la carte.
  const effets = (c, test) => (c.effets || []).flatMap((f) => [f, ...(f.cases || []).flatMap((k) => k.effets)]).some(test);
  const fait = (...l) => (c) => effets(c, (f) => l.includes(f.fait));
  const bonus = (c, signe) => effets(c, (f) => ["attaque", "defense"].includes(f.fait) && f.n * signe > 0) || (c.aura && ((c.aura.atk || 0) * signe > 0 || (c.aura.def || 0) * signe > 0));
  const contreAutrui = (f) => ["adversaire", "adversaires"].includes(f.cible);
  const MOTSCLES = {
    pioche: { mots: ["pioche", "piocher"], test: (c) => effets(c, (f) => f.fait === "pille" || (f.fait === "pioche" && !contreAutrui(f))) },
    soin: { mots: ["soin", "soigner", "guerir", "recupere"], test: (c) => effets(c, (f) => f.fait === "soin" && !contreAutrui(f)) },
    "dégâts": { mots: ["degats", "blesser", "bruler"], test: (c) => effets(c, (f) => f.fait === "degats" && ["adversaires", "tous"].includes(f.cible)) },
    destruction: { mots: ["destruction", "detruire", "detruit", "tuer"], test: fait("detruire") },
    "contrôle": { mots: ["controle", "controler", "voler", "vol"], test: fait("controle", "emprunte") },
    invocation: { mots: ["invocation", "invoquer", "invoque"], test: fait("normales", "ressuscite", "appelle", "jeton") },
    pouvoir: { mots: ["pouvoir", "activer"], test: (c) => effets(c, (f) => f.quand === "pouvoir") },
    flip: { mots: ["flip"], test: (c) => effets(c, (f) => (f.quand || "").startsWith("flip") || f.quand === "retourne" || f.fait === "recache") },
    "équipement": { mots: ["equipement", "equiper"], test: (c) => c.type === "equipement" || (c.bonusPar || {}).quoi === "portes" || effets(c, (f) => f.genre === "equipement" || f.quand === "equipement") },
    "cimetière": { mots: ["cimetiere", "ressusciter"], test: (c) => fait("ressuscite", "repeche", "recycle", "fouille", "revient", "recupere")(c) || ["cimetiere", "magiesMortes"].includes((c.bonusPar || {}).quoi) },
    "défausse": { mots: ["defausse", "defausser"], test: fait("defausse") },
    protection: { mots: ["protection", "proteger", "protege"], test: (c) => c.garde || c.bouclier || c.intuable || c.armure || c.treve || (c.bonus && c.bonus.protege) || (c.repondA === "attaque" && fait("annule", "devie", "renvoie", "meteo")(c)) },
    annuler: { mots: ["annuler", "annule", "stopper"], test: fait("annule", "finTour", "finBattle") },
    renfort: { mots: ["renfort", "renforcer", "bonus"], test: (c) => bonus(c, 1) || c.bonus || c.bonusSi || c.bonusPar },
    affaiblir: { mots: ["affaiblir", "malus"], test: (c) => bonus(c, -1) || fait("moitie", "fixe")(c) },
    "réponse": { mots: ["reponse", "repondre"], test: (c) => c.repondA },
    active: { mots: ["active", "continue"], test: (c) => c.reste },
    antimagie: { mots: ["antimagie"], test: (c) => effets(c, (f) => ["magie", "magiesAdverses", "toutesMagies"].includes(f.cible)) || c.repondA === "magie" || c.taxe },
    direct: { mots: ["direct"], test: (c) => c.direct },
    hasard: { mots: ["hasard", "chance", "roue"], test: (c) => c.loterie || effets(c, (f) => f.fait === "roue" || f.quand === "roue") },
    rapide: { mots: ["rapide"], test: (c) => c.rapide || c.type === "speciale" },
  };
  const simple = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe");
  const racine = (m) => m.replace(/(ent|er|es|e|s)$/, "");
  const textes = Object.fromEntries(Object.keys(C).map((id) => [id, { nom: simple(C[id].nom), texte: simple(B.TYPES[C[id].type].nom + " " + B.texte(C[id])) }]));
  // Rend les cartes qui répondent à tous les mots de la saisie, parmi celles données (par défaut, sans les jetons).
  function chercher(saisie, parmi = JOUABLES) {
    const mots = simple(saisie).split(/[\s,]+/).filter(Boolean).map((m) => ({ m, cles: Object.values(MOTSCLES).filter((k) => m.length > 2 && k.mots.some((x) => x.startsWith(m) || racine(x) === racine(m))) }));
    return parmi.filter((id) => mots.every(({ m, cles }) => textes[id].nom.includes(m) || (cles.length ? cles.some((k) => k.test(C[id])) : textes[id].texte.includes(m))));
  }
  return { FORMATS, TIRAGES, tirer, JOUABLES, MOTSCLES, estUnite, cout, liste, bilan, problemes, completer, modeles, empreinte, rafraichir, pourBots, chercher };
})();
if (typeof module !== "undefined") module.exports = Decks;
