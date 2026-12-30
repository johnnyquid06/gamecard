// La série : cinq combats à la suite contre des personnages. Données et progression seules, aucun affichage.
// Un combat = la liste des adversaires, chacun pour soi. pv : PV de départ (le second d'un duel reçoit son bonus en plus).
// niveau : voir Bot.choisir (1 à 3). portrait : la carte dont le dessin sert de portrait. cartes : hors budget pour les combats durs.
const Serie = (() => {
  const D = typeof Decks !== "undefined" ? Decks : require("./decks.js");
  const base = (id) => D.modeles().find((m) => m.id === id).cartes;
  // Le même deck en plus fort : des cartes en moins, d'autres en plus.
  const renforcer = (id, sans, avec) => { const d = { ...base(id), ...avec }; sans.forEach((x) => delete d[x]); return d; };
  const PNJ = {
    dede:    { nom: "Dédé la Foule", portrait: "meute", replique: "On est venus à quarante, mais on n'a qu'une voiture.", style: "horde", cartes: base("base-horde") },
    mamie:   { nom: "Mamie Volets", portrait: "eclaireur", replique: "Entrez, mon petit. Ne soulevez aucun drap, ils se vexent.", style: "flip", cartes: base("base-flip") },
    colonel: { nom: "Colonel Boulon", portrait: "gardien", replique: "J'ai une épée pour chaque main. Il me manque juste des mains.", style: "équipement", cartes: base("base-equipement") },
    maitre:  { nom: "Maître Pschitt", portrait: "mage", replique: "Ma baguette est en panne, je vous insulterai en latin.", style: "magie", cartes: renforcer("base-magie", ["siege", "averse", "recruteur", "tempete", "festin"], { foudre: 2, stop: 1, contresort: 2, dragon: 1, mage: 2, idole: 1 }) },
    lady:    { nom: "Lady Tapis", portrait: "comete", replique: "J'ai misé votre chaise. Levez-vous doucement.", style: "hasard", cartes: renforcer("base-hasard", ["revenante", "surchauffe", "eclaireur", "rempart"], { idole: 2, dragon: 2, foudre: 1, rival: 1, etude: 2, chantage: 1 }) },
    veuve:   { nom: "Veuve Humus", portrait: "revenante", replique: "Mes six maris sont au jardin. Le septième creuse.", style: "cimetière", cartes: renforcer("base-cimetiere", ["recruteur", "saboteur", "gifleur", "table"], { dragon: 2, foudre: 1, chantage: 1, rival: 1, etude: 1 }) },
  };
  const dedeFort = { ...PNJ.dede, replique: "J'ai rappelé tout le monde. Ils sont vexés.", cartes: renforcer("base-horde", ["revenante", "eclaireur", "casting", "grigri", "renforts"], { idole: 2, foudre: 2, dragon: 1, etude: 2, chantage: 1 }) };
  const COMBATS = [
    { nom: "Mise en jambes", adversaires: [{ ...PNJ.dede, pv: 15, niveau: 1 }] },
    { nom: "Deux pour un", adversaires: [{ ...PNJ.mamie, pv: 15, niveau: 1 }, { ...PNJ.colonel, pv: 15, niveau: 1 }] },
    { nom: "Ça se corse", dur: true, adversaires: [{ ...PNJ.maitre, pv: 20, niveau: 3 }] },
    { nom: "Couple maudit", dur: true, adversaires: [{ ...PNJ.lady, pv: 20, niveau: 3 }, { ...PNJ.veuve, pv: 20, niveau: 3 }] },
    { nom: "Le dernier carré", dur: true, adversaires: [{ ...dedeFort, pv: 22, niveau: 3 }, { ...PNJ.maitre, replique: "J'ai retrouvé la notice. Elle est en latin.", pv: 22, niveau: 3 }, { ...PNJ.veuve, replique: "Il me restait une place, près du compost.", pv: 22, niveau: 3 }] },
  ];
  // La progression est le nombre de combats gagnés à la suite. Une défaite ne l'enlève pas : on recommence le même combat.
  const lire = (x) => (x && Number.isInteger(x.gagnes) ? Math.max(0, Math.min(COMBATS.length, x.gagnes)) : 0);
  const apres = (gagnes, combat, victoire) => (victoire && combat === gagnes ? gagnes + 1 : gagnes);
  return { COMBATS, lire, apres };
})();
if (typeof module !== "undefined") module.exports = Serie;
