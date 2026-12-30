// La collection : toutes les cartes en grand, une par une, avec recherche et filtres. Ouverte depuis le menu.
// L'aspect des cartes vient de ecran.js (Ecran), la recherche de decks.js. Aucune règle ici.
const Collection = (() => {
  const $ = (id) => document.getElementById(id);
  const { grande, image, famille, calme } = Ecran;
  // Toutes les cartes, jetons compris.
  const TOUTES = Object.keys(CARTES);
  const carte = (id) => CARTES[id], unite = Decks.estUnite;
  const quand = (debut) => (id) => unite(id) && (carte(id).effets || []).some((f) => (f.quand || "arrivee").startsWith(debut));

  // Un groupe par ligne de filtres. Dans un groupe, les choix s'ajoutent ; d'un groupe à l'autre, ils se cumulent.
  // Un nouveau mot-clé de decks.js apparaît tout seul dans « Mot-clé ».
  const AILLEURS = ["pouvoir", "flip", "réponse", "active"];
  const majuscule = (t) => t[0].toUpperCase() + t.slice(1);
  const GROUPES = [
    { nom: "Famille", choix: { "Unités": unite, Magies: (id) => carte(id).type === "magie", "Équipements": (id) => carte(id).type === "equipement", Jetons: (id) => !!carte(id).jeton } },
    { nom: "Effet des unités", choix: { "Avec effet": (id) => unite(id) && Briques.aEffet(carte(id)), "Sans effet": (id) => unite(id) && !Briques.aEffet(carte(id)) } },
    { nom: "Invocation", choix: { Normale: (id) => carte(id).type === "normale", "Spéciale": (id) => carte(id).type === "speciale" } },
    { nom: "Déclencheur", choix: { "Arrivée": quand("arrivee"), Flip: quand("flip"), "Début du tour": quand("debut"), Pouvoir: quand("pouvoir"), Mort: quand("mort"), "Combat gagné": quand("tue") } },
    { nom: "Magies", choix: { "En réponse": (id) => !!carte(id).repondA, "Reste active": (id) => !!carte(id).reste } },
    { nom: "Niveau ou points", choix: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [" " + n, (id) => Decks.cout(id) === n])) },
    { nom: "Mot-clé", choix: Object.fromEntries(Object.entries(Decks.MOTSCLES).filter(([k]) => !AILLEURS.includes(k)).map(([k, m]) => [majuscule(k), (id) => !!m.test(carte(id))])) },
  ];
  const nom = (a, b) => carte(a).nom.localeCompare(carte(b).nom, "fr");
  // Les magies n'ont ni attaque ni défense : elles passent après les unités.
  const parStat = (s) => (a, b) => (carte(b)[s] ?? -1) - (carte(a)[s] ?? -1) || nom(a, b);
  const TRIS = {
    niveau: { nom: "Par niveau", ordre: (a, b) => unite(b) - unite(a) || Decks.cout(a) - Decks.cout(b) || nom(a, b) },
    nom: { nom: "Par nom", ordre: nom },
    atk: { nom: "Par attaque", ordre: parStat("atk") },
    def: { nom: "Par défense", ordre: parStat("def") },
  };
  const STATS = { atk: "Attaque", def: "Défense" };
  const max = (s) => Math.max(...TOUTES.map((id) => carte(id)[s] ?? 0));

  const choisis = GROUPES.map(() => new Set());
  const bornes = {};
  const relacher = () => { choisis.forEach((s) => s.clear()); Object.keys(STATS).forEach((s) => (bornes[s] = [0, max(s)])); };
  const borne = (s) => bornes[s][0] > 0 || bornes[s][1] < max(s);
  relacher();
  let liste = [], ici = null;

  $("triCollection").innerHTML = Object.entries(TRIS).map(([k, t]) => `<option value="${k}">${t.nom}</option>`).join("");
  $("groupesTamis").innerHTML = GROUPES.map((g, i) => `<fieldset><legend>${g.nom}</legend><div class="choix puces">${Object.keys(g.choix).map((k) => `<button type="button" data-groupe="${i}" data-choix="${k}">${k.trim()}</button>`).join("")}</div></fieldset>`).join("") +
    Object.entries(STATS).map(([s, n]) => {
      const menu = (i, mot) => `<select data-stat="${s}" data-bout="${i}" aria-label="${n} ${mot}">${Array.from({ length: max(s) + 1 }, (_, v) => `<option>${v}</option>`).join("")}</select>`;
      return `<fieldset><legend>${n}</legend><div class="bornes">de ${menu(0, "minimum")} à ${menu(1, "maximum")}</div></fieldset>`;
    }).join("");
  const VIGNETTES = Object.fromEntries(TOUTES.map((id) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "vignette " + famille(carte(id)); b.dataset.id = id; b.title = carte(id).nom;
    b.setAttribute("aria-label", carte(id).nom);
    b.innerHTML = image(carte(id));
    return [id, b];
  }));

  // La carte passe-t-elle les filtres ? sauf : numéro d'un groupe à ignorer.
  const passe = (id, sauf) => GROUPES.every((g, i) => i === sauf || !choisis[i].size || [...choisis[i]].some((k) => g.choix[k](id))) &&
    Object.keys(STATS).every((s) => !borne(s) || (unite(id) && carte(id)[s] >= bornes[s][0] && carte(id)[s] <= bornes[s][1]));

  // premiere : revient au début de la liste. Sinon la carte affichée reste, si elle passe encore les filtres.
  function filtrer(premiere) {
    const trouvees = Decks.chercher($("chercheCollection").value, TOUTES);
    liste = trouvees.filter((id) => passe(id)).sort(TRIS[$("triCollection").value].ordre);
    // Un choix qui ne donnerait aucune carte est pâli.
    document.querySelectorAll("#tamis [data-choix]").forEach((b) => {
      const i = +b.dataset.groupe, k = b.dataset.choix;
      b.setAttribute("aria-pressed", choisis[i].has(k));
      b.classList.toggle("rien", !trouvees.some((id) => GROUPES[i].choix[k](id) && passe(id, i)));
    });
    document.querySelectorAll("#tamis [data-stat]").forEach((x) => (x.value = bornes[x.dataset.stat][x.dataset.bout]));
    const n = choisis.reduce((t, s) => t + s.size, 0) + Object.keys(STATS).filter(borne).length;
    $("ouvrirTamis").textContent = n ? `Filtres (${n})` : "Filtres";
    $("effacerTamis").disabled = !n;
    $("voirTamis").textContent = liste.length ? `Voir ${liste.length} carte${liste.length > 1 ? "s" : ""}` : "Aucune carte";
    $("planche").replaceChildren(...liste.map((id) => VIGNETTES[id]));
    montrer(!premiere && liste.includes(ici) ? ici : liste[0]);
  }

  // sens : 1 si la carte arrive de la droite, -1 de la gauche, 0 sans mouvement.
  function montrer(id, sens = 0) {
    const change = id !== ici;
    ici = id ?? null;
    $("precedente").disabled = $("suivante").disabled = liste.length < 2;
    $("numero").textContent = id ? `${liste.indexOf(id) + 1} / ${liste.length}` : "";
    if (!id) { $("grande").innerHTML = `<p>Aucune carte ne correspond.</p><div class="boutons"><button type="button" class="fort" data-tout>Tout afficher</button></div>`; return; }
    if (change || !$("grande").querySelector(".carte")) {
      $("grande").innerHTML = grande(id);
      $("scene").scrollTop = 0;
      if (sens && !calme) $("grande").animate([{ transform: `translateX(${sens * 60}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 140, easing: "ease-out" });
    }
    Object.entries(VIGNETTES).forEach(([k, b]) => (k === id ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
    const v = VIGNETTES[id], p = $("planche");
    if (p.contains(document.activeElement)) v.focus({ preventScroll: true });
    p.scrollTo({ left: v.offsetLeft - (p.clientWidth - v.offsetWidth) / 2, top: v.offsetTop - (p.clientHeight - v.offsetHeight) / 2, behavior: sens && !calme ? "smooth" : "auto" });
  }
  // La liste boucle : après la dernière carte, la première.
  const avancer = (pas) => { if (liste.length > 1) montrer(liste[(liste.indexOf(ici) + pas + liste.length) % liste.length], pas); };
  // Sur petit écran, les filtres prennent la place de la carte.
  function tamis(ouvert) {
    $("collection").classList.toggle("tamise", ouvert);
    $("ouvrirTamis").setAttribute("aria-expanded", ouvert);
    if (!ouvert && ici) montrer(ici);
  }

  $("collection").addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.id === "precedente") avancer(-1);
    if (b.id === "suivante") avancer(1);
    if (b.id === "ouvrirTamis") tamis(!$("collection").classList.contains("tamise"));
    if (b.id === "voirTamis") tamis(false);
    if (b.dataset.id) montrer(b.dataset.id, Math.sign(liste.indexOf(b.dataset.id) - liste.indexOf(ici)));
    if (b.dataset.choix) { const s = choisis[b.dataset.groupe], k = b.dataset.choix; if (!s.delete(k)) s.add(k); filtrer(); }
    if (b.id === "effacerTamis") { relacher(); filtrer(); }
    if ("tout" in b.dataset) { relacher(); $("chercheCollection").value = ""; filtrer(); $("suivante").focus(); }
  });
  $("tamis").addEventListener("change", (ev) => {
    const { stat, bout } = ev.target.dataset;
    if (!stat) return;
    const v = +ev.target.value, l = bornes[stat];
    l[bout] = v;
    // Un minimum au-dessus du maximum le pousse, et inversement.
    if (l[0] > l[1]) l[1 - bout] = v;
    filtrer();
  });
  $("chercheCollection").addEventListener("input", () => { tamis(false); filtrer(true); });
  $("triCollection").addEventListener("change", () => { tamis(false); filtrer(true); });
  $("collection").addEventListener("keydown", (ev) => {
    const pas = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
    if (ev.key === "Enter" && ev.target === $("chercheCollection")) return ev.target.blur();
    if (!pas || ev.target.closest("input,select")) return;
    ev.preventDefault(); avancer(pas);
  });
  // Glisser le doigt sur la carte passe à la suivante.
  let doigt = null;
  $("scene").addEventListener("touchstart", (ev) => { doigt = ev.touches.length === 1 ? ev.touches[0] : null; }, { passive: true });
  $("scene").addEventListener("touchend", (ev) => {
    if (!doigt) return;
    const x = ev.changedTouches[0].clientX - doigt.clientX, y = ev.changedTouches[0].clientY - doigt.clientY;
    doigt = null;
    if (Math.abs(x) > 40 && Math.abs(x) > 1.5 * Math.abs(y)) avancer(x < 0 ? 1 : -1);
  }, { passive: true });

  // Les filtres et la carte affichée restent d'une ouverture à l'autre.
  function ouvrir() {
    $("collection").showModal();
    tamis(false); filtrer();
    $("suivante").focus({ preventScroll: true });
  }
  return { ouvrir };
})();
