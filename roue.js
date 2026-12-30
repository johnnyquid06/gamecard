// La roue du hasard, en pixels. Elle ne décide de rien : le moteur a déjà tiré le résultat, elle le montre.
// Chaque quartier a la taille exacte de sa chance. Rythme : constante RYTHME dans ecran.js.
const Roue = (() => {
  const COTE = 104, C = COTE / 2, RAYON = 47, TOURS = 5;
  // Une couleur par quartier, dans l'ordre de la carte : [pleine, trame].
  const COULEURS = [["#f8c020", "#e0a010"], ["#5c2ca8", "#7038c0"], ["#c83820", "#a83018"], ["#287038", "#388848"], ["#2058b0", "#3070c8"], ["#b0a490", "#988c78"]];
  const $ = (id) => document.getElementById(id);
  let boucle = 0;

  // tour : rotation de la roue, de 0 à 1. pique : recul de l'aiguille, en pixels.
  function dessiner(cases, tour, pique, gagnant) {
    const ctx = $("disque").getContext("2d"), im = ctx.createImageData(COTE, COTE), bouts = [];
    cases.reduce((t, c, i) => (bouts[i] = t + c.p / 100), 0);
    const mettre = (x, y, h) => { const i = (y * COTE + x) * 4; im.data.set([parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), 255], i); };
    for (let y = 0; y < COTE; y++) for (let x = 0; x < COTE; x++) {
      const dx = x + 0.5 - C, dy = y + 0.5 - C - 3, d = Math.hypot(dx, dy);
      if (d > RAYON) continue;
      // Angle 0 en haut, dans le sens des aiguilles d'une montre.
      const a = (((Math.atan2(dx, -dy) / (2 * Math.PI) - tour) % 1) + 1) % 1;
      const k = Math.max(0, bouts.findIndex((b) => a < b)), avant = k ? bouts[k - 1] : 0;
      const bord = Math.min(a - avant, bouts[k] - a) * 2 * Math.PI * d < 0.8;
      const clou = d > 41 && d < 45 && Math.abs(((a * 24) % 1) - 0.5) < 0.16;
      let c = d > RAYON - 1.6 ? "#181010" : d > 40 ? (clou ? "#f8f0d8" : "#585048") : d > 38.6 || bord ? "#181010" : COULEURS[k % 6][(x + y) % 4 ? 0 : 1];
      if (gagnant !== undefined && k !== gagnant && d <= 38.6 && (x + y) % 2) c = "#181010";
      if (d < 9) c = d > 7.4 ? "#181010" : d > 5 ? "#b0a490" : "#f8f0d8";
      mettre(x, y, c);
    }
    // L'aiguille, fixe, en haut.
    for (let j = 0; j < 13; j++) { const l = Math.max(0, 6 - Math.floor(j / 2)); for (let i = -l; i <= l; i++) mettre(C + i, 2 + j - pique, Math.abs(i) === l || !j ? "#181010" : "#40c8f8"); }
    ctx.putImageData(im, 0, 0);
  }

  // cases : [{ p (chance en %), texte }] ; tire : le numéro déjà tiré. Rend finir(), qui arrête la roue sur le résultat.
  function lancer({ titre, cases, tire, duree, calme }) {
    cancelAnimationFrame(boucle);
    $("titreRoue").textContent = titre;
    $("chances").innerHTML = cases.map((c, i) => `<li><i style="background:${COULEURS[i % 6][0]}"></i><b>${c.p} %</b><span>${c.texte}</span></li>`).join("");
    $("roue").hidden = false;
    const avant = cases.slice(0, tire).reduce((t, c) => t + c.p, 0) / 100;
    // L'endroit exact dans le quartier n'a aucun effet : il évite seulement de toujours s'arrêter au même point.
    const but = TOURS + 1 - (avant + (cases[tire].p / 100) * (0.2 + 0.6 * Math.random())), debut = performance.now();
    const image = (t) => {
      const u = Math.min(1, (t - debut) / duree), tour = but * (1 - (1 - Math.max(0, u)) ** 3);
      dessiner(cases, tour, u < 1 && (tour * 24) % 1 < 0.35 ? 2 : 0);
      if (u < 1) boucle = requestAnimationFrame(image);
    };
    if (calme) dessiner(cases, but, 0); else image(debut);
    return () => {
      cancelAnimationFrame(boucle);
      dessiner(cases, but, 0, tire);
      [...$("chances").children].forEach((li, i) => li.classList.toggle("sorti", i === tire));
      $("sortie").textContent = cases[tire].texte;
    };
  }
  function fermer() { cancelAnimationFrame(boucle); $("roue").hidden = true; $("sortie").textContent = ""; }
  return { lancer, fermer };
})();
