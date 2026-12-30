// Composition de deck : formats, coûts, vérification et decks des bots. Aucun affichage ici.
// Un deck est un objet { carte: nombre d'exemplaires }.
const Decks = (() => {
  const C = typeof CARTES !== "undefined" ? CARTES : require("./cartes.js");
  // Tout le réglage des formats est ici. Sans budget : seuls le nombre de cartes et les exemplaires comptent.
  const FORMATS = {
    normal: { nom: "Normal", min: 30, max: 40, copies: 2, budget: 120 },
    libre: { nom: "No limit", min: 30, max: 40, copies: 2 },
  };
  const JOUABLES = Object.keys(C).filter((id) => !C[id].jeton);
  const estUnite = (id) => C[id].niveau !== undefined;
  const cout = (id) => C[id].niveau ?? C[id].points;
  const liste = (deck) => Object.entries(deck).flatMap(([id, n]) => Array(n).fill(id));
  function bilan(deck) {
    const l = liste(deck), unites = l.filter(estUnite).length;
    return { cartes: l.length, unites, magies: l.length - unites, cout: l.reduce((t, id) => t + cout(id), 0) };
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
  return { FORMATS, JOUABLES, estUnite, cout, liste, bilan, problemes, completer };
})();
if (typeof module !== "undefined") module.exports = Decks;
