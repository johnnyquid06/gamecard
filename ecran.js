// Affichage et saisie. Aucune règle ici : tout passe par Regles.actionsPossibles et Regles.appliquer.
{
  const $ = (id) => document.getElementById(id);
  // MOI : le siège du joueur. Toujours 0, sauf chez celui qui rejoint la partie d'un autre.
  let MOI = 0;
  const CLE = "duel-cartes-v6", ANCIENNES = ["duel-cartes-v5", "duel-cartes-v4", "duel-cartes-v3", "duel-cartes-v2", "duel-cartes-v1"];
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Partie en réseau, ou null. L'arbitre (arbitre.js) décide : l'écran lui propose des coups et montre ceux qu'il reçoit.
  // noms, avatars, envoyer, vu, partir : donnés par le salon. echeance : { pas, j, ms, fin }, le chrono du joueur attendu, annoncé par l'arbitre. file : coups reçus, pas encore montrés. pas : dernier coup montré.
  // libre : l'écran a tout montré et attend. propose : numéro du coup déjà proposé. annonce : résultat déjà affiché.
  let reseau = null, garde = null;
  // Toute attente s'écourte en touchant l'écran.
  let sauter = null, reprendre = null;
  const attendre = async (ms) => {
    await new Promise((r) => { const m = setTimeout(r, ms); sauter = () => { clearTimeout(m); r(); }; });
    // Le jeu attend tant que le joueur lit une carte ou le journal, hésite à abandonner, ou se trouve au menu.
    // Avec d'autres humains, rien ne s'arrête : ils attendent.
    for (; !reseau;) {
      const d = document.querySelector("#fiche[open],#journal[open],#forfait[open]");
      if (d) await new Promise((r) => d.addEventListener("close", r, { once: true }));
      else if (!$("accueil").hidden) await new Promise((r) => (reprendre = r));
      else return;
    }
  };
  // Avance rapide : les fenêtres passent seules. Sinon, chacune attend « Suivant ». Le réglage est gardé d'une partie à l'autre.
  const CLE_RAPIDE = "duel-rapide";
  let rapide = false, valider = null;
  try { rapide = localStorage.getItem(CLE_RAPIDE) === "1"; } catch {}
  const lire = async (ms) => {
    if (rapide) return attendre(ms);
    $("lecture").hidden = false;
    document.body.classList.add("lecture");
    $("suivant").focus({ preventScroll: true });
    await new Promise((r) => { valider = r; if (reseau) setTimeout(() => { if (valider === r) finirLecture(); }, RYTHME.lectureReseau); });
    await attendre(0);
  };
  function finirLecture() {
    $("lecture").hidden = true;
    document.body.classList.remove("lecture");
    const v = valider; valider = null;
    if (v) v();
  }
  function reglerRapide(oui) {
    rapide = oui;
    $("rapide").setAttribute("aria-pressed", oui);
    try { localStorage.setItem(CLE_RAPIDE, oui ? "1" : "0"); } catch {}
    if (oui) finirLecture();
  }
  // Durées en millisecondes : tout le rythme du jeu se règle ici.
  const RYTHME = { lectureReseau: 4500, reponse: 60, bot: 200, message: 650, carte: 750, magie: 1100, maillon: 650, revelation: 850, action: 150, roue: 2300, roueRapide: 900, roueFin: 1300, finTour: 450,
    // lettre : par caractère écrit, sans jamais dépasser frappe pour un message. animation : multiplie la durée des animations d'attaque et d'effet.
    lettre: 11, frappe: 650, animation: 1, animationRapide: 0.6, chute: 760 };
  // choix : { src, opt?, cible?, carte? }, rempli étape par étape. src : "m3" carte en main, "u5" unité, "p7" magie posée.
  // chaine : les maillons à montrer. passeTour : numéro du tour pendant lequel le joueur ne veut plus répondre.
  let e, choix = null, occupe = false, partie = 0, bilan = { v: 0, d: 0 }, compte = false, chaine = [], passeTour = null, journal = [], change = 0;

  // Les decks du joueur. Incomplet, un deck est complété au hasard ; injouable, il est remplacé par un deck au hasard.
  // joue : le deck choisi pour jouer. edite : celui ouvert dans l'atelier. bots : "decks" (ceux prêtés) ou "hasard".
  const CLE_DECKS = "duel-decks-v2", ANCIENS_DECKS = "duel-decks-v1";
  let atelier = { connus: Decks.modeles().map((m) => m.id), joue: "base-attaque", edite: null, bots: "decks", nb: 2, tirage: "equilibre", decks: Decks.modeles() }, filtre = "tout", groupe = "type", enCours = false, lance = false;
  const nettoyerNom = (t) => String(t || "").trim().slice(0, 24) || "Deck sans nom";
  const sur = (t) => t.replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[x]));
  const nouvelId = () => "d" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  const chargerDecks = (a) => {
    if (!a || !a.decks) return;
    const propre = (d) => Object.fromEntries(Object.entries(d || {}).filter(([id, n]) => Decks.JOUABLES.includes(id) && n > 0));
    if (!Array.isArray(a.decks)) {
      // Ancienne version : un seul deck par format, repris sous un nom.
      const repris = Object.keys(Decks.FORMATS).filter((f) => Object.keys(propre(a.decks[f])).length).map((f) => ({ id: "ancien-" + f, nom: "Mon deck " + Decks.FORMATS[f].nom, format: f, bots: false, cartes: propre(a.decks[f]) }));
      atelier.decks.unshift(...repris);
      const joue = repris.find((d) => d.format === a.format);
      if (joue) atelier.joue = joue.id;
      return;
    }
    const decks = a.decks.filter((d) => d && d.id && Decks.FORMATS[d.format]).map((d) => ({ id: String(d.id), nom: nettoyerNom(d.nom), format: d.format, bots: !!d.bots, cartes: propre(d.cartes) })).map(Decks.rafraichir);
    // Les decks de base ajoutés depuis la dernière visite arrivent à la suite, une seule fois : un deck supprimé ne revient pas.
    const connus = Array.isArray(a.connus) ? a.connus : ["base-attaque", "base-defense", "base-horde"];
    if (decks.length) decks.push(...Decks.modeles().filter((m) => !connus.includes(m.id) && !decks.some((d) => d.id === m.id)));
    if (decks.length) atelier = { connus: Decks.modeles().map((m) => m.id), joue: a.joue, edite: null, bots: a.bots === "hasard" ? "hasard" : "decks", nb: [2, 3, 4].includes(a.nb) ? a.nb : 2, tirage: Decks.TIRAGES[a.tirage] ? a.tirage : "equilibre", decks };
  };
  const deckJoue = () => atelier.decks.find((d) => d.id === atelier.joue) || atelier.decks[0];
  const deckEdite = () => atelier.decks.find((d) => d.id === atelier.edite);
  const garderDecks = () => { try { localStorage.setItem(CLE_DECKS, JSON.stringify(atelier)); } catch {} };
  // La série : defi est le numéro du combat en cours, ou null en partie libre ; gagnes, le nombre de combats gagnés.
  const CLE_SERIE = "duel-serie-v1";
  let defi = null, gagnes = 0, vientDeGagner = false;
  // tirage : le mode aléatoire de la partie en cours (clé de Decks.TIRAGES), ou null.
  let tirage = null;
  const garderSerie = () => { try { localStorage.setItem(CLE_SERIE, JSON.stringify({ gagnes })); } catch {} };
  const pnj = (j) => (reseau || defi === null || j === MOI ? null : Serie.COMBATS[defi].adversaires[j - 1]);
  const nouveau = (nb) => {
    // Mode aléatoire : le même tirage pour tout le monde. Sans budget, le second d'un duel a les PV du No limit.
    if (tirage) return Regles.nouvellePartie(Math.floor(Math.random() * 2 ** 31), Math.floor(Math.random() * nb), nb, Array.from({ length: nb }, () => Decks.liste(Decks.tirer(tirage))), [], Decks.TIRAGES[tirage].budget ? "normal" : "libre");
    const { format, cartes } = deckJoue(), d = Decks.completer(cartes, format), mien = Decks.problemes(d, format).length ? Decks.completer({}, format) : d;
    const l = defi === null ? null : Serie.COMBATS[defi].adversaires;
    return Regles.nouvellePartie(Math.floor(Math.random() * 2 ** 31), Math.floor(Math.random() * nb), nb,
      l ? [mien, ...l.map((x) => x.cartes)].map(Decks.liste) : [mien, ...Decks.pourBots(atelier.bots === "decks" ? atelier.decks : [], format, nb - 1)].map(Decks.liste), l ? [0, ...l.map((x) => x.pv)] : [], l ? "normal" : format);
  };
  const etatPage = () => ({ version: 6, e, bilan, compte, journal, atelier, defi, gagnes, tirage });
  function sauver(etat = e) { if (reseau) return; try { localStorage.setItem(CLE, JSON.stringify({ ...etatPage(), e: etat })); } catch {} }
  // Texte écrit lettre par lettre. Il est entier dans la page dès le début, pour les lecteurs d'écran et la mise en page :
  // seul l'affichage de la fin est retardé. Un navigateur trop ancien montre tout d'un coup.
  const voile = !calme && window.Highlight && CSS.highlights ? new Highlight() : null, frappes = new Map();
  if (voile) CSS.highlights.set("attente", voile);
  function toutEcrire() { frappes.forEach((stop) => stop()); }
  function ecrire(el) {
    if (frappes.has(el)) frappes.get(el)();
    if (!voile || rapide || !el) return;
    const noeuds = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) noeuds.push(w.currentNode);
    const total = noeuds.reduce((t, x) => t + x.length, 0), fin = noeuds[noeuds.length - 1];
    if (!total) return;
    const cache = new Range(), debut = performance.now(), lettre = Math.min(RYTHME.lettre, RYTHME.frappe / total);
    cache.setStart(noeuds[0], 0); cache.setEnd(fin, fin.length);
    voile.add(cache); el.classList.add("frappe");
    const stop = () => { clearInterval(m); voile.delete(cache); el.classList.remove("frappe"); frappes.delete(el); };
    const m = setInterval(() => {
      let n = Math.floor((performance.now() - debut) / lettre);
      if (n >= total || !fin.isConnected) return stop();
      const x = noeuds.find((y) => (n < y.length ? true : ((n -= y.length), false)));
      cache.setStart(x, n);
    }, 33);
    frappes.set(el, stop);
  }
  const possibles = () => (occupe ? [] : Regles.actionsPossibles(e, MOI));
  const dire = (t) => {
    if ($("info").dataset.texte === t) return;
    $("info").dataset.texte = t;
    $("info").innerHTML = `<span>${lier(t)}</span>`; $("info").classList.toggle("long", t.length > 125);
    ecrire($("info"));
  };
  // Chaque nom de carte d'un texte devient un bouton qui montre la carte. « touche Stop » parle du bouton, pas de la carte.
  const IDS = Object.fromEntries(Object.entries(CARTES).map(([id, c]) => [c.nom, id]));
  const NOMS = new RegExp(`(?<![\\p{L}])(?<!touche )(${Object.keys(IDS).sort((a, b) => b.length - a.length).join("|")})(?![\\p{L}])`, "gu");
  const lier = (t) => t.replace(NOMS, (nom) => `<button type="button" class="nom" data-voir="${IDS[nom]}">${nom}</button>`);
  const noter = (j, t) => { if (t) { journal.push({ tour: e.tour, j, t }); journal = journal.slice(-80); } };
  const fini = () => e.gagnant !== null || e.joueurs[MOI].elimine;
  // Un seul bot, sans nom : « le bot ». Sinon chacun a le sien.
  const seulBot = () => e.joueurs.length === 2 && defi === null && !reseau;
  const nomJoueur = (j) => (j === MOI ? "Toi" : reseau ? reseau.noms[j] : pnj(j) ? pnj(j).nom : seulBot() ? "Bot" : "Bot " + j);
  const leJoueur = (j) => (seulBot() ? "Le bot" : nomJoueur(j));

  // Actions liées à un élément touché, puis regroupées en options (sans la cible).
  const source = (a) => (a.index !== undefined ? "m" + a.index : a.type === "activer" || a.type === "repondre" ? "p" + a.uid : a.uid !== undefined ? "u" + a.uid : "");
  const option = (a) => (a.carte ? a.type : [a.type, a.mode, a.cachee, a.speciale].join());
  const position = (a) => [a.mode, a.cachee].join();
  // Quand l'invocation spéciale est possible, la normale visible ne sert à rien : l'écran ne la propose pas.
  const actionsDe = (src) => {
    const l = possibles().filter((a) => source(a) === src), spe = l.some((a) => a.speciale);
    return spe ? l.filter((a) => a.type !== "jouer" || a.speciale || a.cachee) : l;
  };
  // Actions encore possibles pour le choix en cours, et ce qu'il reste à décider : "opt", "cible", "carte", "mode" ou null.
  function suivant() {
    if (!choix) return { l: [], etape: null };
    let l = actionsDe(choix.src);
    if (!choix.opt) {
      if (new Set(l.map(option)).size > 1 || !["attaquer", "repondre"].includes(l[0].type)) return { l, etape: "opt" };
      choix.opt = option(l[0]);
    }
    l = l.filter((a) => option(a) === choix.opt && (choix.cible === undefined || a.cible === choix.cible) && (choix.carte === undefined || a.carte === choix.carte));
    return { l, etape: choix.cible === undefined && l[0].cible !== undefined ? "cible" : choix.carte === undefined && l[0].carte ? "carte" : l.length > 1 ? "mode" : null };
  }
  const cibles = () => { const { l, etape } = suivant(); return etape === "cible" ? l : []; };
  const nomDe = (id) => (CARTES[id] ? CARTES[id].nom : "Une unité cachée");
  const nomChoix = (x) => { const [j, id] = x.split(":"); return CARTES[id].nom + (+j === MOI ? "" : ` (${nomJoueur(+j)})`); };
  const POSITIONS = { "atk,": "Attaque", "def,": "Défense", "atk,true": "Attaque cachée", "def,true": "Défense cachée" };
  // L'élément de l'écran qui correspond à une cible.
  const cleCible = (c) => (typeof c === "string" ? c : Regles.chercher(e, c, "magies") ? "p" + c : "u" + c);
  function libelle(a) {
    if (a.type === "jouer" && a.mode && !a.carte) return (a.speciale ? "Spéciale " : "") + (a.mode === "atk" ? (a.speciale ? "attaque" : "Attaque") : a.speciale ? "défense" : "Défense") + (a.cachee ? " cachée" : "");
    if (a.type === "position") {
      const { u } = Regles.chercher(e, a.uid);
      return (u.cachee ? "Révéler en " : "Passer en ") + (u.mode === "atk" ? "défense" : "attaque");
    }
    return { pouvoir: "Pouvoir", jouer: "Jouer", poser: "Poser face cachée", activer: "Activer", attaquer: "Attaquer" }[a.type];
  }

  const unite = (c) => Briques.TYPES[c.type].unite;
  const detail = (c) => Briques.texte(c) || "Sans effet.";
  // Le même texte, vu depuis le joueur j : « tes unités » d'un bot devient « ses unités ».
  const detailDe = (j, c, texte = detail(c)) => (j === MOI ? texte : texte.replace(/\btes\b/g, "ses").replace(/\bton\b/g, "son").replace(/\bta\b/g, "sa").replace(/\bte permet\b/g, "lui permet").replace("si tu as", "s'il a").replace("Si tu as", "S'il a").replace("que tu fais", "qu'il fait").replace("que tu joues", "qu'il joue").replace("et toi aucune", "et lui aucune"));
  // Nom d'une cible tel que le joueur a le droit de le connaître.
  function nomCible(c, etat = e) {
    if (typeof c === "string") return +c.slice(1) === MOI ? "ton héros" : seulBot() ? "le héros du bot" : "le héros de " + nomJoueur(+c.slice(1));
    const v = Regles.vuePour(etat, MOI), u = Regles.chercher(v, c), m = Regles.chercher(v, c, "magies"), r = u || m;
    if (!r) return "une carte disparue";
    const de = r.j === MOI ? " (toi)" : seulBot() ? " (bot)" : ` (${nomJoueur(r.j)})`;
    return (r.u.carte === "?" ? (u ? "une unité cachée" : "une magie posée") : CARTES[r.u.carte].nom) + de;
  }
  const nomUnite = (uid) => nomCible(uid).replace(/ \(.*\)$/, "");
  // Famille d'une carte : "monstre", "sort", ou "sort equip" pour un équipement (une magie aux teintes changées). Elle décide de la couleur et de la forme partout à l'écran.
  const famille = (c) => (unite(c) ? "monstre" : c.type === "equipement" ? "sort equip" : "sort");
  const nomType = (c) => ({ normale: "Unité", speciale: "Unité spéciale", magie: "Magie", equipement: "Équipement" }[c.type]);
  // Illustrations en pixels, 48 x 48, quatre teintes : 0 la plus sombre, 3 la plus claire, VIDE transparent.
  // Le dessin vient de sprites.js ; sinon l'icône d'icones.js est pixelisée ici. Chaque rendu est gardé en cache.
  const COTE = 48, VIDE = 4, TEINTES = { monstre: ["#200808", "#a83018", "#f09040", "#f8f0d8"], sort: ["#140828", "#5c2ca8", "#b898f0", "#f8f0f8"], "sort equip": ["#082018", "#186050", "#70c8a0", "#f0f8f0"], heros: ["#181010", "#585048", "#b0a490", "#f8f0d8"] };
  const grilles = new Map(), rendus = new Map();
  const lireGrille = (l) => Uint8Array.from(l.join(""), (x) => (x >= "0" && x <= "3" ? +x : VIDE));
  function pixeliser(svg) {
    const n = COTE * COTE, k = 4, t = document.createElement("canvas"), g = (t.width = t.height = COTE * k, t.getContext("2d", { willReadFrequently: true }));
    g.translate(2 * k, 2 * k); g.scale((44 * k) / 512, (44 * k) / 512);
    for (const m of svg.matchAll(/ d="([^"]+)"/g)) g.fill(new Path2D(m[1]));
    const d = g.getImageData(0, 0, COTE * k, COTE * k).data, plein = new Uint8Array(n), r = new Uint8Array(n).fill(VIDE);
    for (let y = 0; y < COTE; y++) for (let x = 0; x < COTE; x++) {
      let s = 0;
      for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) s += d[((y * k + j) * COTE * k + x * k + i) * 4 + 3];
      plein[y * COTE + x] = s > 255 * k * k * 0.42 ? 1 : 0;
    }
    const est = (x, y) => x >= 0 && y >= 0 && x < COTE && y < COTE && plein[y * COTE + x];
    // Le dehors se remplit depuis les bords ; les creux qui restent à l'intérieur deviennent des traits noirs.
    const dehors = new Uint8Array(n), file = [];
    const voir = (x, y) => { const i = y * COTE + x; if (x >= 0 && y >= 0 && x < COTE && y < COTE && !plein[i] && !dehors[i]) { dehors[i] = 1; file.push([x, y]); } };
    for (let i = 0; i < COTE; i++) { voir(i, 0); voir(i, COTE - 1); voir(0, i); voir(COTE - 1, i); }
    while (file.length) { const [x, y] = file.pop(); voir(x + 1, y); voir(x - 1, y); voir(x, y + 1); voir(x, y - 1); }
    for (let y = 0; y < COTE; y++) for (let x = 0; x < COTE; x++) {
      const i = y * COTE + x;
      if (!plein[i]) { if (!dehors[i] || est(x - 1, y) || est(x + 1, y) || est(x, y - 1) || est(x, y + 1)) r[i] = 0; continue; }
      // Lumière en haut à gauche, ombre en bas à droite, trame entre les deux.
      const ombre = !est(x + 1, y + 1) || !est(x + 2, y + 2), mi = !est(x + 4, y + 4) || y > 30, trame = (x + y) % 2;
      r[i] = ombre ? 1 : mi ? (trame && y > 36 ? 1 : 2) : !est(x - 2, y - 2) || (trame && y < 16) ? 3 : 2;
    }
    return r;
  }
  function grille(cle) {
    if (!grilles.has(cle)) {
      const l = cle.startsWith("avatar:") ? AVATARS[cle.slice(7)].dessin : typeof SPRITES !== "undefined" && SPRITES[cle], bon = Array.isArray(l) && l.length === COTE && l.every((x) => x.length === COTE);
      let g = new Uint8Array(COTE * COTE).fill(VIDE);
      try { g = bon ? lireGrille(l) : pixeliser(ICONES[cle] || ICONES[unite(CARTES[cle] || { type: "normale" }) ? "dosUnite" : "dosMagie"]); } catch (err) { console.warn("Dessin :", cle, err); }
      grilles.set(cle, g);
    }
    return grilles.get(cle);
  }
  function peindre(g, cote, teintes) {
    const t = document.createElement("canvas"), c = (t.width = t.height = cote, t.getContext("2d")), im = c.createImageData(cote, cote);
    const rvb = teintes.map((x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)));
    g.forEach((v, i) => { if (v !== VIDE) im.data.set([...rvb[v], 255], i * 4); });
    c.putImageData(im, 0, 0);
    return t;
  }
  // Version 24 x 24 pour les petites places : dans chaque carré de 4 pixels, la teinte la plus présente.
  const reduire = (g) => Uint8Array.from({ length: 576 }, (_, i) => {
    const x = (i % 24) * 2, y = Math.floor(i / 24) * 2, n = [0, 0, 0, 0, 0];
    [0, 1, COTE, COTE + 1].forEach((d) => n[g[y * COTE + x + d]]++);
    return n.indexOf(Math.max(...n));
  });
  function rendu(cle, fam, petit) {
    const k = cle + fam + (petit ? "p" : "");
    if (!rendus.has(k)) { const t = peindre(petit ? reduire(grille(cle)) : grille(cle), petit ? 24 : COTE, TEINTES[fam]); rendus.set(k, { t, url: t.toDataURL() }); }
    return rendus.get(k);
  }
  const portraits = HEROS.map((h) => peindre(lireGrille(h.map((l) => l + [...l].reverse().join(""))), 24, TEINTES.heros).toDataURL());
  // L'avatar du joueur, tiré au sort à la première visite. Les bots gardent leur portrait.
  const CLE_AVATAR = "duel-avatar-v1", avatarValide = (id) => (typeof id === "string" && Object.hasOwn(AVATARS, id) ? id : null), imageAvatar = (id, petit) => rendu("avatar:" + id, "monstre", petit).url;
  let monAvatar = null;
  try { monAvatar = avatarValide(localStorage.getItem(CLE_AVATAR)); } catch {}
  function choisirAvatar(id) {
    monAvatar = id;
    try { localStorage.setItem(CLE_AVATAR, id); } catch {}
    document.querySelectorAll("[data-avatars] img").forEach((x) => (x.src = imageAvatar(id)));
    document.querySelectorAll("[data-avatar]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.avatar === id));
  }
  $("choixAvatar").innerHTML = Object.entries(AVATARS).map(([id, a]) => `<button type="button" data-avatar="${id}"><img src="${imageAvatar(id)}" width="96" height="96" alt="">${a.nom}</button>`).join("");
  choisirAvatar(monAvatar || Object.keys(AVATARS)[Math.floor(Math.random() * Object.keys(AVATARS).length)]);
  const portrait = (j) => {
    const a = reseau ? reseau.avatars[j] : j === MOI && monAvatar, petit = e.joueurs.length > 2 && j !== MOI && innerWidth < 900 && devicePixelRatio < 2;
    return `<img class="portrait" src="${a ? imageAvatar(a, petit) : pnj(j) ? rendu(pnj(j).portrait, "monstre", devicePixelRatio < 2).url : portraits[j]}" alt="" draggable="false">`;
  };
  // Petits signes de l'interface, dans la couleur du texte.
  const SIGNES = {
    atk: ["......###", ".....####", "....####.", "...####..", "#.####...", ".####....", ".###.....", "##.##....", "##...#..."],
    sablier: ["#########", ".#.....#.", ".#######.", "..#####..", "...###...", "..#.#.#..", ".#..#..#.", ".#.###.#.", "#########"],
    def: ["#########", "#...#####", "#...#####", "#...#####", "#########", "#####...#", ".####..#.", "..###.#..", "...###..."],
  };
  $("dessins").innerHTML = Object.entries(SIGNES).map(([k, l]) => `<symbol id="i-${k}" viewBox="0 0 9 9"><path fill="currentColor" shape-rendering="crispEdges" d="${l.map((x, y) => [...x].map((c, i) => (c === "#" ? `M${i} ${y}h1v1h-1z` : "")).join("")).join("")}"/></symbol>`).join("");
  const signe = (k) => `<svg class="signe" aria-hidden="true"><use href="#i-${k}"/></svg>`;
  const dos = (fam, petit) => `<img class="dessin" src="${rendu(fam === "monstre" ? "dosUnite" : "dosMagie", fam, petit).url}" alt="" draggable="false">`;
  const idDe = (c) => Object.keys(CARTES).find((k) => CARTES[k] === c);
  // Un écran fin montre le dessin entier même en petit : la version réduite ne sert qu'aux écrans ordinaires.
  const image = (c, petit) => `<img class="dessin" src="${rendu(idDe(c), famille(c), petit && devicePixelRatio < 2).url}" alt="" draggable="false">`;
  const statsHtml = (atk, def) => `<span class="a">${signe("atk")}${atk}</span><span class="v">${signe("def")}${def}</span>`;
  const carteHtml = (c, j = MOI) => `<span class="haut">${c.nom}</span><span class="art">${image(c)}</span><span class="sorte"><span class="genre ${c.type}">${nomType(c)}</span>${c.niveau ? `Niv. ${c.niveau}` : ""}</span><p${detail(c).length > 70 ? ` class="long"` : ""}>${detailDe(j, c)}</p>` +
    (unite(c) ? `<span class="stats">${statsHtml(c.atk, c.def)}</span>` : "");

  // Dès qu'on joue à plusieurs, un sablier tourne à côté du joueur attendu. En réseau, avec les secondes qui lui restent.
  // Le décalage reprend la rotation où elle en était : la barre est refaite à chaque coup.
  const sablier = (n) => ((reseau ? !reseau.parti : e.joueurs.length > 2) && e.gagnant === null && Regles.aQui(e) === n
    ? `<span class="sablier" role="img" aria-label="On attend ${n === MOI ? "ton action" : nomJoueur(n)}"><svg style="animation-delay:-${Math.round(performance.now()) % 2400}ms"><use href="#i-sablier"/></svg><b>${secondes() ?? ""}</b></span>` : "");

  function barreHtml(vue, n, viser, enJeu) {
    const j = vue.joueurs[n], pv = Math.max(0, j.pv);
    const magies = j.magies.map((m) => {
      const c = CARTES[m.carte], src = "p" + m.uid;
      const cl = ["pose", !c && "dos", m.visible && "visible", m.porteur && "equip", choix && choix.src === src ? "choisie" : viser.has(src) ? "cible" : n === MOI && !choix && actionsDe(src).length ? "active" : ""].filter(Boolean).join(" ");
      return `<button type="button" class="${cl}" data-k="${src}" aria-label="${c ? c.nom + (m.porteur ? ", équipement" : m.visible ? ", active" : ", posée") + (m.reste ? `, ${m.reste} tour${m.reste > 1 ? "s" : ""}` : "") : "Magie posée"}">${c ? image(c, true) + `<span>${c.nom}${m.reste ? ` (${m.reste})` : ""}</span>` : dos("sort", true)}</button>`;
    }).join("");
    const infos = (j.elimine ? "Éliminé" : `Main ${j.main.length}, pioche ${j.deck.length}`) +
      `<button type="button" class="tombe" data-c="${n}">Cimetière ${j.cimetiere.length}</button>`;
    return `<button type="button" class="heros ${viser.has("h" + n) ? "cible" : enJeu.has("h" + n) ? "evenement" : ""} ${j.pv <= 5 ? "danger" : ""}" data-k="h${n}" aria-label="${nomJoueur(n)}, ${pv} PV">${portrait(n)}${nomJoueur(n)} <b>${pv}</b> PV</button>${sablier(n)}<span class="poses">${magies}</span><span class="stock">${infos}</span>`;
  }

  // Résultat d'une attaque, calculé avec ce que le joueur a le droit de voir.
  function prevoir(a) {
    const b = typeof a.cible === "string" ? null : Regles.chercher(e, a.cible);
    if (b && b.u.cachee && b.j !== MOI) return "Inconnu";
    if ([Regles.chercher(e, a.uid), b && b.u.mode === "atk" && b].some((r) => r && CARTES[r.u.carte].loterie)) return "Au hasard";
    const { evenements: ev } = Regles.appliquer(Regles.vuePour(e, MOI), MOI, a);
    const mort = (uid) => ev.some((x) => x.t === "mort" && x.uid === uid), perte = (f) => ev.filter((x) => x.t === "degats" && f(x.j)).reduce((t, x) => t + x.n, 0);
    const lui = perte((j) => j !== MOI), moi = perte((j) => j === MOI);
    return [b && mort(a.cible) && (mort(a.uid) ? "Les 2 détruites" : "Détruite"), !(b && mort(a.cible)) && mort(a.uid) && "Tu la perds", lui && `Lui -${lui} PV`, moi && `Toi -${moi} PV`].filter(Boolean).join(", ") || "Aucun effet";
  }

  function plateauHtml(vue, n, pos, viser, enJeu, prevision) {
    const equipements = vue.joueurs.flatMap((j) => j.magies).filter((m) => m.porteur);
    return vue.joueurs[n].plateau.map((u) => {
      const c = CARTES[u.carte], src = "u" + u.uid, agit = n === MOI && !choix && pos.some((a) => source(a) === src && a.type !== "position");
      const cl = ["unite", u.mode, u.cachee && "cachee",
        choix && choix.src === src ? "choisie" : viser.has(src) ? "cible" : enJeu.has(src) ? "evenement" : agit ? "active" : "",
        n === MOI && e.actif === MOI && e.phase === "battle" && u.mode === "atk" && !u.prete && !u.cachee && "fatiguee"].filter(Boolean).join(" ");
      const etat = [u.cachee && "Cachée", agit && pos.some((a) => a.type === "pouvoir" && a.uid === u.uid) && "Pouvoir", c && c.bouclier && !u.brise && "Bouclier", u.mode === "def" ? "Défense" : "Attaque", u.reste && `${u.reste} tour${u.reste > 1 ? "s" : ""}`].filter(Boolean).join(", ");
      // Écrit sur la carte : seulement ce que son sens et ses couleurs ne disent pas déjà.
      const note = c ? etat.split(", ").filter((x) => !["Attaque", "Défense", "Cachée"].includes(x)).join(", ") : "";
      const portes = equipements.filter((m) => m.porteur === u.uid).map((m) => CARTES[m.carte].nom), porte = portes.join(", ");
      return `<button type="button" class="${cl}" data-k="${src}" aria-label="${c ? c.nom : "Unité inconnue"}, ${etat}${c ? `, attaque ${u.atk}, défense ${u.def}, ${!Briques.aEffet(c) ? "sans effet" : Briques.effetActif(c, u) ? "effet actif" : "effet passé"}` : ""}${porte ? `, équipée : ${porte}` : ""}"><span class="carton ${!c ? "inconnu" : !Briques.aEffet(c) ? "" : Briques.effetActif(c, u) ? "agit" : "passe"}"><span class="cadre">${c ? image(c) : dos("monstre")}${note || porte ? `<small>${porte ? `<span class="portee">${portes.length > 1 ? portes.length + " équip." : porte}</span>` : ""}${note}</small>` : ""}</span>${c ? `<span class="stats"><span class="a">${u.atk}</span><span class="v">${u.def}</span></span>` : ""}</span>${prevision.has(src) ? `<em class="prevoir">${prevision.get(src)}</em>` : ""}</button>`;
    }).join("");
  }

  function dessiner() {
    const focus = document.activeElement && document.activeElement.dataset.k;
    const defile = $("main").scrollLeft;
    // L'écran n'affiche que ce que le joueur a le droit de voir.
    const vue = Regles.vuePour(e, MOI), pos = possibles(), viser = new Set(cibles().map((a) => cleCible(a.cible)));
    const sommet = e.attente === MOI ? e.pile[e.pile.length - 1] : null;
    const enJeu = new Set(sommet ? ["u" + sommet.uid, sommet.cible !== undefined && cleCible(sommet.cible)] : []);
    const vises = cibles(), prevision = new Map(vises.length && vises[0].type === "attaquer" ? vises.map((a) => [cleCible(a.cible), prevoir(a)]) : []);
    $("jeu").classList.toggle("multi", e.joueurs.length > 2);
    // Les adversaires, dans l'ordre du tour à partir du joueur.
    $("adversaires").innerHTML = e.joueurs.map((_, i) => (MOI + i) % e.joueurs.length).slice(1).map((n) => [e.joueurs[n], n]).map(([j, n]) => (
      `<section class="adv ${e.actif === n ? "joue" : ""} ${j.elimine ? "elimine" : ""}" aria-label="${nomJoueur(n)}"><div class="barre">${barreHtml(vue, n, viser, enJeu)}</div><div class="plateau">${plateauHtml(vue, n, pos, viser, enJeu, prevision)}</div></section>`)).join("");
    $("barre0").classList.toggle("joue", e.actif === MOI);
    $("barre0").innerHTML = barreHtml(vue, MOI, viser, enJeu);
    $("plateau0").innerHTML = plateauHtml(vue, MOI, pos, viser, enJeu, prevision);
    const agit = (src) => pos.some((a) => source(a) === src);
    $("main").innerHTML = e.joueurs[MOI].main.map((id, i) => {
      const c = CARTES[id], src = "m" + i;
      const cl = choix && choix.src === src ? "choisie" : agit(src) ? (choix ? "" : "active") : "chere";
      return `<button type="button" class="carte ${famille(c)} ${cl}" data-k="${src}" aria-label="${c.nom}, ${nomType(c)}. ${detail(c)}">${carteHtml(c)}</button>`;
    }).join("");
    $("main").scrollLeft = defile;

    // Options du choix en cours, à la place des phases
    const options = new Map(), { l, etape } = e.attente === null ? suivant() : { l: [] };
    if (etape === "opt") l.forEach((a) => options.has(option(a)) || options.set(option(a), libelle(a)));
    if (etape === "mode") l.forEach((a) => options.set(position(a), POSITIONS[position(a)]));
    // Invocation basique en gris, le reste en jaune.
    const basiques = new Set(l.filter((a) => a.type === "jouer" && a.mode && !a.carte && !a.speciale).map(option));
    const enChoix = !!choix && e.attente === null;
    $("options").innerHTML = [...options].map(([o, t]) => `<button type="button" data-o="${o}" class="${basiques.has(o) ? "basique" : ""}">${t}</button>`).join("") + `<button type="button" id="annuler" aria-label="Annuler">${options.size ? "×" : "Annuler"}</button>`;
    $("options").hidden = !enChoix;
    $("commandes").hidden = enChoix;

    // Un seul bouton : il mène à la phase utile suivante.
    const rien = !pos.some((a) => source(a) && a.type !== "position" && a.type !== "poser");
    const vers = pos.some((a) => a.type === "battle") && peutAttaquer() ? "battle" : "fin", bouton = $("avance");
    if (bouton.dataset.vers !== vers) change = Date.now();
    bouton.dataset.vers = vers;
    bouton.textContent = e.actif !== MOI ? defi !== null ? "Son tour" : `Tour ${seulBot() ? "du bot" : "de " + nomJoueur(e.actif)}` : vers === "battle" ? "Battle" : "Stop";
    bouton.disabled = !pos.some((a) => a.type === vers);
    document.querySelector("#commandes [data-forfait]").disabled = fini();
    bouton.classList.toggle("pret", !bouton.disabled && rien);
    [...$("phases").children].forEach((x, i) => x.classList.toggle("ici", i === (e.phase === "battle" ? 2 : 1)));
    if (focus) { const el = document.querySelector(`[data-k="${focus}"]`); if (el) el.focus({ preventScroll: true }); }
  }

  // Passer en Battle servirait-il à quelque chose ?
  const peutAttaquer = () => Regles.actionsPossibles(Regles.appliquer(e, MOI, { type: "battle" }).etat, MOI).some((a) => a.type === "attaquer");

  // Écran de chaîne : les maillons dans l'ordre où ils ont été joués, et leur sort pendant la résolution.
  const VERBES = { pouvoir: "utilise le pouvoir de", attaque: "attaque avec", invocation: "invoque", magie: "joue", equipement: "joue" }, VERBES_TOI = { pouvoir: "utilises le pouvoir de", attaque: "attaques avec", invocation: "invoques", magie: "joues", equipement: "joues" };
  const ajouterMaillon = (x, etat) => {
    const c = CARTES[x.maillon.carte], m = x.maillon;
    if (x.i === 0) chaine = [];
    chaine.push({
      j: m.j, t: m.t, c, sort: "",
      titre: `${m.j === MOI ? "Tu " + VERBES_TOI[m.t] : leJoueur(m.j) + " " + VERBES[m.t]} ${c.nom}${m.cible !== undefined ? ", cible : " + nomCible(m.cible, m.t === "invocation" ? etat : e) : ""}${m.choisie ? ", choix : " + (m.cachee && m.j !== MOI ? "une unité cachée" : nomChoix(m.choisie)) : ""}`,
      texte: m.t === "attaque" ? "" : m.t === "pouvoir" ? detailDe(m.j, c, Briques.pouvoir(c)) : (unite(c) ? `Attaque ${c.atk}, défense ${c.def}. ` : "") + detailDe(m.j, c),
    });
  };
  function montrerChaine(encours, bas) {
    $("chaine").innerHTML = `<ol>` + chaine.map((m, i) =>
      `<li class="${m.j === MOI ? "moi" : ""} ${i === encours ? "encours" : ""} ${m.sort}"><b>${i + 1}</b><button type="button" class="vignette ${famille(m.c)}" data-voir="${IDS[m.c.nom]}" aria-label="Voir ${m.c.nom}">${image(m.c)}</button><div><p>${lier(m.titre)}</p>${m.texte ? `<small>${lier(m.texte)}</small>` : ""}</div><em>${{ annule: "Annulé", fait: "Résolu", "": "" }[m.sort]}</em></li>`).join("") + `</ol>${bas ? `<div class="reponses">${bas}</div>` : ""}`;
    // Le bandeau prend la place de la main et des boutons : la table reste visible au-dessus.
    $("chaine").style.minHeight = $("dock").offsetHeight + "px";
    $("chaine").hidden = false;
    const li = $("chaine").querySelectorAll("li")[encours < 0 ? chaine.length - 1 : encours];
    if (li) li.scrollIntoView({ block: "nearest" });
    const m = chaine[encours < 0 ? chaine.length - 1 : encours];
    if (li && m && !m.ecrit) { m.ecrit = true; ecrire(li.querySelector("div")); }
  }

  // L'effet d'une réponse, sans rappeler l'évènement qui vient d'arriver.
  const effetSeul = (c) => detail(c).replace(/(Depuis ta main ou posée, q|Q)uand un adversaire[^:]*: (.)/, (_, q, x) => x.toUpperCase());
  // Demande au joueur s'il répond. choix.src retient la magie quand il reste sa cible à désigner.
  function demanderReponse() {
    chaine.forEach((m) => (m.vu = true));
    const pos = possibles().filter((a) => a.type === "repondre"), srcs = [...new Set(pos.map(source))];
    const bouton = (attr, t, fort) => `<button type="button" ${attr} class="${fort ? "fort" : ""}">${t}</button>`;
    const { l, etape } = suivant(), titre = choix && nomSource(choix.src).nom;
    const etapes = {
      cible: () => ["choisis la cible.", l.map((a) => a.cible), (x) => nomCible(x)],
      carte: () => ["choisis la carte.", l.map((a) => a.carte), nomChoix],
      mode: () => ["choisis la position.", l.map(position), (x) => POSITIONS[x]],
    };
    let bas;
    if (choix) {
      const [t, valeurs, nom] = etapes[etape]();
      bas = `<p class="question">${titre} : ${t}</p><div class="boutons">${[...new Set(valeurs)].map((x) => bouton(`data-rv="${x}"`, nom(x), true)).join("")}${bouton("data-r-retour", "Retour")}</div>`;
    } else bas = `<div class="boutons">${srcs.map((x) => bouton(`data-r="${x}"`, `${nomSource(x).nom}<small>${effetSeul(nomSource(x))}</small>`, true)).join("")}</div><div class="boutons passer">${bouton("data-r-passer", "Laisser passer")}${bouton("data-r-tour", "Plus rien ce tour")}${bouton("data-forfait", "Forfait")}</div>`;
    montrerChaine(chaine.length - 1, bas);
  }

  const element = (n, cible) => document.querySelector(`[data-k="${cible === "heros" ? "h" + n : "u" + cible}"]`);
  // Une carte ne demande une lecture que si l'un de ses effets se produit maintenant ; sinon elle passe seule.
  const agitA = (c, ...quand) => (c.effets || []).some((f) => quand.includes(f.quand || "arrivee"));
  async function montrer(j, c, ms, aLire, speciale) {
    $("vitrine").innerHTML = `<div class="carte ${famille(c)} ${speciale ? "eclatante" : ""}">${carteHtml(c, j)}</div>`;
    $("vitrine").classList.add("vu");
    if (!calme) $("vitrine").firstChild.animate([{ transform: "scale(.7) rotateY(80deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 200, easing: "ease-out" });
    await (aLire ? lire : attendre)(ms);
    $("vitrine").classList.remove("vu");
  }

  const rects = () => new Map([...document.querySelectorAll("#jeu [data-k]")].map((el) => [el.dataset.k, Object.assign(el.getBoundingClientRect(), { couchee: el.matches(".def") })]));
  const poser = (el, r) => { Object.assign(el.style, { left: r.x + "px", top: r.y + "px", width: r.width + "px", height: r.height + "px" }); if (el.matches(".unite")) el.style.setProperty("--c", r.height + "px"); $("effets").append(el); return el; };
  // Chaque élément glisse de son ancienne place vers la nouvelle ; une carte jouée part de la main ou du héros adverse.
  function animer(avant, evenements, depart) {
    if (calme) return;
    const glisser = (el, de, duree, tourne) => {
      const r = el.getBoundingClientRect(), x = de.x + de.width / 2 - r.x - r.width / 2, y = de.y + de.height / 2 - r.y - r.height / 2;
      if (Math.abs(x) + Math.abs(y) > 2) el.animate([{ transform: `translate(${x}px,${y}px) scale(${Math.min(1, de.width / r.width)})` }, { transform: "none" }], { duration: duree, easing: "cubic-bezier(.2,.8,.3,1)" });
      // Changement de position, ou unité posée en défense depuis la main : la carte pivote d'un quart de tour.
      const couchee = el.matches(".def");
      if (tourne && !!de.couchee !== couchee) el.firstElementChild.animate([{ rotate: couchee ? "0deg" : "90deg" }, { rotate: couchee ? "90deg" : "0deg" }], { duration: 320, easing: "ease-in-out" });
    };
    document.querySelectorAll("#jeu [data-k^=u],#jeu [data-k^=p]").forEach((el) => {
      const de = avant.get(el.dataset.k), j = Regles.chercher(e, +el.dataset.k.slice(1), el.dataset.k[0] === "u" ? "plateau" : "magies").j;
      glisser(el, de || (j === MOI && depart) || document.querySelector(`[data-k=h${j}]`).getBoundingClientRect(), de ? 200 : 320, el.matches(".unite") && (de || (j === MOI && depart)));
    });
    const main = $("main").children, n = Math.min(main.length, evenements.filter((x) => x.t === "pioche" && x.j === MOI).length);
    for (let i = main.length - n; i < main.length; i++) main[i].animate([{ transform: "translateY(-50px) rotate(6deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, delay: 90 * (i - main.length + n), fill: "backwards", easing: "ease-out" });
    evenements.forEach((x) => {
      if (["flip", "revele", "recache"].includes(x.t)) { const el = element(x.j, x.uid); if (el) el.animate([{ transform: "rotateY(90deg)" }, { transform: "none" }], { duration: 260, easing: "steps(5)" }); }
      if (x.t === "degats" && x.n) clignoter(element(x.j, "heros"));
      if (x.t === "soin" && x.n) { const el = element(x.j, "heros"); if (el) el.animate([{ transform: "none" }, { transform: "translateY(-8px)" }, { transform: "none" }], { duration: 300, easing: "steps(4)" }); }
      if (x.t === "attaque" && x.cible !== "heros" && !evenements.some((y) => y.t === "mort" && y.uid === x.cible)) clignoter(element(x.k, x.cible));
    });
    const choc = Math.max(0, ...evenements.filter((x) => x.t === "degats").map((x) => x.n));
    if (choc) trembler(Math.min(10, 3 + choc));
  }
  // Coup reçu : deux clignotements, jamais plus, pour rester sous 3 flashs par seconde.
  const CLIGNOTE = [1, 0, 1, 0, 1].map((opacity) => ({ opacity, easing: "steps(1)" }));
  const clignoter = (el) => { if (el && !calme) el.animate(CLIGNOTE, { duration: 640 }); };
  const trembler = (n) => $("jeu").animate([0, n, -n, n * 0.7, -n * 0.7, n * 0.3, 0].map((y, i) => ({ transform: y ? `translate(${i % 2 ? n / 3 : -n / 3}px,${y}px)` : "none", easing: "steps(1)" })), { duration: 340 });
  // Une unité détruite clignote, puis glisse vers le bas et disparaît derrière le bord de sa place.
  const briser = (l) => l.forEach(({ el, r }) => {
    const f = document.createElement("div");
    f.className = "chute";
    el.style.cssText = `width:${r.width}px;height:${r.height}px;margin:0`;
    f.append(el); poser(f, r);
    el.animate([{ opacity: 1, offset: 0, easing: "steps(1)" }, { opacity: 0, offset: 0.14, easing: "steps(1)" }, { opacity: 1, offset: 0.28, easing: "steps(1)" }, { opacity: 0, offset: 0.42, easing: "steps(1)" }, { opacity: 1, transform: "none", offset: 0.5, easing: "steps(8)" }, { transform: "translateY(102%)", offset: 1 }], { duration: RYTHME.chute, fill: "forwards" });
    setTimeout(() => f.remove(), RYTHME.chute);
  });

  // Mise en scène des attaques et des effets : quelle carte agit, d'où, et sur quoi. Les dessins sont dans animations.js.
  const place = (k) => { const el = k && document.querySelector(`#jeu [data-k="${k}"]`); return el ? el.getBoundingClientRect() : null; };
  const quands = (id) => ((CARTES[id] || {}).effets || []).map((f) => f.quand || "arrivee");
  // Ce que vise une carte : clés d'écran ("h1", "u12", "p7"). x : { j, uid, cible } ; dessous : l'évènement auquel elle répond.
  function vises(id, x, quand, dessous, etat = e) {
    const c = CARTES[id], l = [], cle = (t) => (t.cible === "heros" ? "h" + t.j : cleCible(t.cible)), trouver = (cible) => Briques.CIBLES[cible].trouver(etat, x.j, x, dessous).forEach((t) => t.cible !== undefined && l.push(cle(t)));
    (c.effets || []).filter((f) => quand.includes(f.quand || "arrivee")).forEach((f) => {
      if (!Briques.EFFETS[f.fait].global) trouver(f.cible || "moi");
      else if (dessous) l.push(place("u" + dessous.uid) ? "u" + dessous.uid : "h" + dessous.j);
    });
    if (c.repondA && dessous && !l.length) l.push("h" + dessous.j);
    if (c.aura && !unite(c)) trouver(c.aura.cible);
    if (c.bonus && x.cible !== undefined) l.push(cleCible(x.cible));
    // Son propre héros ne compte que si rien d'autre n'est visé.
    const autres = [...new Set(l)].filter((k) => k !== "h" + x.j && place(k));
    return autres.length ? autres : ["h" + x.j];
  }
  function scenesDe(evenements, assaut) {
    const pile = [...e.pile], r = [];
    evenements.forEach((x) => {
      if (x.t === "empile") { pile.length = x.i; pile[x.i] = x.maillon; }
      if (x.t === "resout" && !x.annule) {
        const m = pile[x.i];
        if (!m || m.t === "attaque" || (m.t === "invocation" && !quands(m.carte).includes("arrivee"))) return;
        r.push({ id: m.carte, j: m.j, effet: ["invocation", "pouvoir"].includes(m.t), de: ["u" + m.uid, "p" + m.uid], vers: vises(m.carte, m, [m.t === "pouvoir" ? "pouvoir" : "arrivee"], pile[x.i - 1]) });
      }
      if (x.t === "flip" && quands(x.carte).some((q) => q.startsWith("flip"))) {
        const vu = !!assaut && assaut.cible === x.uid;
        if (vu || quands(x.carte).includes("flip")) r.push({ id: x.carte, j: x.j, effet: true, flip: true, de: ["u" + x.uid], vers: vises(x.carte, x, vu ? ["flip", "flipAttaque"] : ["flip"], vu ? { uid: assaut.uid, j: assaut.j } : null) });
      }
    });
    return r;
  }
  function animerCarte(s, depart) {
    if (calme) return { impact: 0 };
    const c = CARTES[s.id], de = s.de.map(place).find(Boolean) || (s.j === MOI && depart) || place("h" + s.j);
    return Animations.lancer(s.id, {
      de, vers: s.vers.map(place).filter(Boolean), effet: s.effet, unite: unite(c), vitesse: rapide ? RYTHME.animationRapide : RYTHME.animation,
      sprite: rendu(s.id, famille(c)).t, jeu: $("jeu"), cartes: [...document.querySelectorAll("#jeu .unite" + (s.id === "table" ? ",#jeu .pose" + (s.j === MOI ? ",#main .carte" : "") : ""))],
    });
  }
  // Joue une scène jusqu'au moment où la cible est touchée. Rend vrai si l'animation a déjà fait disparaître les cartes.
  async function jouerScene(s, depart) {
    const r = animerCarte(s, depart), debut = performance.now();
    if (!r.impact) return false;
    await attendre(r.impact);
    if (performance.now() - debut < r.impact - 60) Animations.arreter();
    return !!r.avale;
  }
  // Effets sans attente, une fois la table à jour : début de tour, mort, unité détruite au combat, retour à 1 PV.
  function scenesApres(evenements, assaut) {
    if (calme) return;
    const l = [], tour = evenements.filter((x) => x.t === "tour").pop();
    const ajouter = (id, x, quand, de) => l.push({ id, j: x.j, effet: true, de, vers: vises(id, x, [quand], null) });
    evenements.forEach((x) => {
      if (x.t === "mort" && quands(x.carte).includes("mort")) ajouter(x.carte, x, "mort", []);
      if (x.t === "reagit") ajouter(x.carte, x, x.quand, ["u" + x.uid, "p" + x.uid]);
      if (x.t === "survie") l.push({ id: x.carte, j: x.j, effet: true, de: [], vers: ["h" + x.j] });
    });
    if (assaut && assaut.cible !== "heros") [[assaut.uid, assaut.cible], [assaut.cible, assaut.uid]].forEach(([vif, mort]) => {
      const r = Regles.chercher(e, vif);
      if (r && evenements.some((x) => x.t === "mort" && x.uid === mort) && quands(r.u.carte).includes("tue")) ajouter(r.u.carte, { j: r.j, uid: vif }, "tue", ["u" + vif]);
    });
    if (tour) { const j = e.joueurs[tour.j]; [...j.plateau.filter((u) => !u.cachee), ...j.magies.filter((m) => m.visible)].filter((x) => quands(x.carte).includes("debut")).forEach((x) => ajouter(x.carte, { j: tour.j, uid: x.uid }, "debut", ["u" + x.uid, "p" + x.uid])); }
    l.slice(0, 3).forEach((s) => animerCarte(s));
  }
  // Éclat jaune sur une unité qui vient d'arriver en invocation spéciale, une fois posée.
  function eclairer(avant) {
    if (calme) return;
    document.querySelectorAll("#jeu .unite").forEach((el) => {
      if (avant.has(el.dataset.k) || (CARTES[(Regles.chercher(e, +el.dataset.k.slice(1)) || { u: {} }).u.carte] || {}).jeton) return;
      const halo = document.createElement("div");
      halo.className = "halo";
      poser(halo, el.firstElementChild.getBoundingClientRect()).animate([{ opacity: 0, transform: "scale(.9)" }, { opacity: 1, transform: "scale(1.04)", offset: 0.25 }, { opacity: 1, transform: "scale(1.06)", offset: 0.55 }, { opacity: 0, transform: "scale(1.45)" }], { duration: 950, delay: 260, fill: "both", easing: "steps(12)" }).finished.then(() => halo.remove());
    });
  }
  // Les quartiers de la roue pour un tirage : chances et textes viennent de la carte.
  function quartiers(x) {
    if (x.t === "roue") return { tire: x.tire, cases: CARTES[x.carte].effets[x.effet].cases.map((k) => ({ p: k.p, texte: detailDe(x.j, CARTES[x.carte], Briques.texteCase(k)) })) };
    const l = CARTES[x.carte].loterie, par = [...new Set(l)];
    return { tire: par.indexOf(x.par), cases: par.map((d) => ({ p: Math.round((100 * l.filter((y) => y === d).length) / l.length), texte: `se bat avec ${Math.ceil(x.atk / d)} d'attaque` })) };
  }
  function annoncerTour(j) { if (!fini()) bandeau(j === MOI ? "À toi" : nomJoueur(j), j === MOI); }
  function bandeau(mot, moi) {
    if (calme) return;
    const b = document.createElement("div");
    b.className = "tour" + (moi ? " moi" : "");
    b.textContent = mot;
    $("effets").append(b);
    b.animate([{ transform: "translateX(-60%)", opacity: 0 }, { transform: "none", opacity: 1, offset: 0.25 }, { transform: "none", opacity: 1, offset: 0.7 }, { transform: "translateX(60%)", opacity: 0 }], { duration: 700, fill: "forwards", easing: "steps(14)" });
    setTimeout(() => b.remove(), 700);
  }

  // Applique une action, puis montre ses effets.
  // recu : en réseau, le coup tel que l'arbitre l'a joué. Sans lui, le coup du joueur part chez l'arbitre.
  async function jouer(n, action, recu) {
    if (reseau && !recu) return proposer(action);
    const jeton = partie, r = recu || Regles.appliquer(e, n, action), etat = r.etat, evenements = recu ? r.evenements : Regles.evenementsPour(e, r.evenements, MOI);
    const un = (t) => evenements.find((x) => x.t === t);
    // dit : la dernière phrase, à relire avec le résultat si aucune fenêtre ne l'a déjà montrée.
    let dit = "";
    const conter = (t) => { dit = t; dire(t); noter(n, t); };
    const enMain = n === MOI && action.index !== undefined && document.querySelector(`[data-k=m${action.index}]`), depart = enMain && enMain.getBoundingClientRect();
    occupe = true;
    choix = null;
    // Un tirage est gardé avant d'être montré : recharger la page ne permet pas d'y échapper.
    if (un("roue") || un("loterie")) sauver(etat);
    $("chaine").hidden = true;
    const assaut = un("attaque"), texte = [];
    // Une magie peut provoquer une invocation, qui ouvre une deuxième chaîne : on les montre l'une après l'autre.
    const suites = [[]];
    evenements.forEach((x) => { if (x.t === "empile" && x.i === 0 && suites[0].length) suites.push([]); if (["empile", "resout", "invoque"].includes(x.t)) suites[suites.length - 1].push(x); });
    if (n !== MOI) {
      const qui = leJoueur(n), joue = un("jouer"), c = joue && CARTES[joue.carte];
      if (c) conter(`${qui} ${action.type === "repondre" ? "répond avec" : unite(c) ? "invoque" : "joue"} ${c.nom}${action.mode && unite(c) ? (action.mode === "atk" ? " en attaque" : " en défense") : ""}. ${detailDe(n, c)}`);
      else if (un("cachee")) conter(`${qui} pose une unité cachée en ${action.mode === "atk" ? "attaque" : "défense"}.`);
      else if (un("pose")) conter(`${qui} pose une magie.`);
      else if (action.type === "battle") conter(`${qui} passe en Battle.`);
      else if (action.type === "pouvoir") { const id = un("empile").maillon.carte; conter(`${qui} utilise le pouvoir de ${CARTES[id].nom}. ${detailDe(n, CARTES[id], Briques.pouvoir(CARTES[id]))}`); dit = ""; }
      else if (action.type === "position") conter(`${qui} change la position : ${nomUnite(action.uid)}.`);
      if (c || action.type === "battle") dit = "";
      if (c && unite(c)) await montrer(n, c, RYTHME.carte, agitA(c, "arrivee"), action.speciale);
      if (jeton !== partie) return;
    } else {
      const joue = un("jouer");
      if (joue) noter(n, `Tu ${action.type === "repondre" ? "réponds avec" : unite(CARTES[joue.carte]) ? "invoques" : "joues"} ${CARTES[joue.carte].nom}.`);
      else if (un("cachee")) noter(n, "Tu poses une unité cachée.");
      else if (un("pose")) noter(n, "Tu poses une magie.");
      else if (action.type === "pouvoir") noter(n, `Tu utilises le pouvoir de ${CARTES[un("empile").maillon.carte].nom}.`);
    }
    let annule = null;
    for (const suite of suites) {
      suite.filter((x) => x.t === "empile").forEach((x) => ajouterMaillon(x, etat));
      const visible = chaine.some((m) => ["magie", "equipement", "pouvoir"].includes(m.t)) && (chaine.length > 1 || chaine[0].j !== MOI), sorts = suite.filter((x) => x.t === "resout");
      sorts.forEach((x) => { if (x.annule && x.i === 0) annule = chaine[0]; });
      // Résolution de la chaîne, maillon par maillon, en partant du dernier.
      if (sorts.length && visible) {
        montrerChaine(-1);
        // Seule une magie adverse pas encore vue demande une lecture.
        const nouvelle = chaine.some((m) => m.j !== MOI && !m.vu), ms = chaine.length > 1 ? RYTHME.maillon : RYTHME.magie;
        chaine.forEach((m) => (m.vu = true));
        await (nouvelle ? lire(ms) : attendre(ms));
        for (const x of sorts) {
          if (jeton !== partie) return;
          chaine[x.i].sort = x.annule ? "annule" : "fait";
          montrerChaine(x.i);
          if (chaine.length > 1) await attendre(RYTHME.maillon);
        }
        $("chaine").hidden = true;
        if (jeton !== partie) return;
      }
      for (const x of suite.filter((y) => y.t === "invoque" && y.j !== MOI)) {
        await montrer(x.j, CARTES[x.carte], RYTHME.carte, agitA(CARTES[x.carte], "arrivee"), true);
        if (jeton !== partie) return;
      }
    }
    if (assaut) conter(assaut.renvoi ? `L'attaque se retourne contre ${assaut.k === MOI ? "toi" : nomJoueur(assaut.k)} : ${nomUnite(assaut.uid)}.` : `${nomUnite(assaut.uid)} attaque ${nomCible(assaut.cible === "heros" ? "h" + assaut.k : assaut.cible)}.`);
    for (const f of evenements.filter((x) => x.t === "flip")) {
      if (f.j !== MOI) { dire(`Révélée : ${CARTES[f.carte].nom}. ${detailDe(f.j, CARTES[f.carte])}`); await montrer(f.j, CARTES[f.carte], RYTHME.revelation, agitA(CARTES[f.carte], "flip", ...(assaut && assaut.cible === f.uid ? ["flipAttaque"] : []))); }
      if (jeton !== partie) return;
      if ((CARTES[f.carte].effets || []).some((x) => x.quand === "flip" || (x.quand === "flipAttaque" && assaut && assaut.cible === f.uid))) texte.push(`Flip de ${CARTES[f.carte].nom}.`);
    }
    // D'abord les magies et les arrivées, puis l'attaque, puis les flips qu'elle provoque.
    const scenes = scenesDe(evenements, assaut);
    let avale = false;
    if (scenes.length && enMain && !calme) enMain.style.visibility = "hidden";
    for (const s of scenes.filter((x) => !x.flip)) { avale = (await jouerScene(s, depart)) || avale; if (jeton !== partie) return; }
    // Le résultat d'un tirage se découvre sur la roue, juste avant ses effets ou le choc.
    for (const x of evenements.filter((y) => y.t === "loterie" || y.t === "roue")) {
      const { cases, tire } = quartiers(x);
      texte.push(x.t === "loterie" ? `${CARTES[x.carte].nom} se bat avec ${x.force} d'attaque (divisée par ${x.par}).` : `Roue, ${cases[tire].p} % de chances : ${cases[tire].texte}.`);
      const finir = Roue.lancer({ titre: `${CARTES[x.carte].nom} (${x.j === MOI ? "toi" : nomJoueur(x.j)})`, cases, tire, calme, duree: rapide ? RYTHME.roueRapide : RYTHME.roue });
      if (!calme) await attendre(rapide ? RYTHME.roueRapide : RYTHME.roue);
      if (jeton === partie) { finir(); await attendre(RYTHME.roueFin); }
      if (jeton !== partie) return;
      Roue.fermer();
    }
    if (assaut) {
      const a = element(assaut.j, assaut.uid), b = element(assaut.k, assaut.cible), r = Regles.chercher(e, assaut.uid);
      if (!calme && a && b && r) {
        const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), x = q.x + q.width / 2 - p.x - p.width / 2, y = q.y + q.height / 2 - p.y - p.height / 2;
        const { impact, contact } = animerCarte({ id: r.u.carte, j: assaut.j, de: ["u" + assaut.uid], vers: [b.dataset.k] }), k = contact ? 0.7 : -0.06;
        a.style.zIndex = 2;
        // Au contact, l'unité bondit sur sa cible ; à distance, elle recule sous l'effort.
        a.animate([{ transform: "none" }, { transform: `translate(${x * k}px,${y * k}px)` }, { transform: "none" }], { duration: Math.max(300, impact * (contact ? 2 : 1)), easing: contact ? "ease-in" : "steps(6)" });
        await attendre(impact || 220);
      } else await attendre(300);
      if (jeton !== partie) return;
    }
    for (const s of scenes.filter((x) => x.flip)) { avale = (await jouerScene(s)) || avale; if (jeton !== partie) return; }
    // Position relevée avant le rendu : une unité détruite disparaît du plateau.
    const bulles = evenements.map((x) => {
      const el = x.t === "mort" ? !avale && element(x.j, x.uid) : x.n && x.cible !== undefined ? element(x.j, x.cible) : null;
      return el && { r: el.getBoundingClientRect(), mort: x.t === "mort", t: x.t === "mort" ? "Cimetière" : (x.t === "degats" ? "-" + x.n : x.n > 0 ? "+" + x.n : "" + x.n), bien: x.t === "soin" || (x.t === "bonus" && x.n > 0) };
    }).filter(Boolean);
    const avant = rects(), brises = calme || avale ? [] : evenements.filter((x) => x.t === "mort").map((x) => { const el = element(x.j, x.uid); return el && { el: el.cloneNode(true), r: el.getBoundingClientRect() }; }).filter(Boolean);
    brises.forEach(({ el }) => { delete el.dataset.k; el.classList.remove("cible", "active", "choisie", "evenement"); el.querySelectorAll(".prevoir").forEach((x) => x.remove()); });
    const noms = (t) => evenements.filter((x) => x.t === t).map((x) => CARTES[x.carte].nom);
    const recachees = evenements.filter((x) => x.t === "recache").map((x) => nomUnite(x.uid));
    e = etat;
    if (fini() && !compte) compter();
    dessiner();
    // Avant l'animation : pendant qu'elle glisse, la carte n'est pas encore à sa place.
    if (action.speciale || un("invoque")) eclairer(avant);
    animer(avant, evenements, depart);
    briser(brises);
    scenesApres(evenements, assaut);
    const tour = evenements.filter((x) => x.t === "tour").pop();
    if (tour) annoncerTour(tour.j);
    bulles.forEach(({ r, t, bien, mort }) => {
      const b = document.createElement("b");
      b.textContent = t;
      b.className = mort ? "mort" : bien ? "bien" : "";
      b.style.left = r.x + r.width / 2 + "px"; b.style.top = r.y + r.height / 2 + "px";
      $("effets").append(b);
      if (!calme) b.animate([{ transform: "scale(.5)" }, { transform: "scale(1.1)", offset: 0.2 }, { transform: "none", opacity: 1, offset: 0.7 }, { transform: "translateY(-20px)", opacity: 0 }], { duration: 1150, fill: "forwards", easing: "steps(16)" });
      setTimeout(() => b.remove(), 1150);
    });
    const morts = noms("mort"), magies = noms("magiePerdue"), perdue = evenements.find((x) => x.t === "perdue" && x.j === MOI);
    evenements.filter((x) => x.t === "controle").forEach((x) => texte.push(`${x.j === MOI ? "Tu prends" : leJoueur(x.j) + " prend"} le contrôle de ${nomDe(x.carte).replace(/^Une/, "une")}.`));
    evenements.forEach((x) => {
      if (x.t === "survie") texte.push(`${x.j === MOI ? "Tu reviens" : leJoueur(x.j) + " revient"} à 1 PV grâce à ${CARTES[x.carte].nom}.`);
      if (x.t === "loyer") texte.push(`Loyer payé : ${CARTES[x.carte].nom}.`);
      if (x.t === "retour") texte.push(`${nomDe(x.carte)} revient en main.`);
      if (x.t === "sauve") texte.push(`${CARTES[x.carte].nom} échappe à la destruction.`);
      if (x.t === "jeton") texte.push(`${CARTES[x.carte].nom} arrive en jeu.`);
      if (x.t === "revele") texte.push(`Révélée : ${CARTES[x.carte].nom}.`);
      if (x.t === "defausse") texte.push(`${x.j === MOI ? "Tu défausses" : leJoueur(x.j) + " défausse"} ${x.n} carte${x.n > 1 ? "s" : ""}.`);
      if (x.t === "reagit") texte.push(`${CARTES[x.carte].nom} réagit.`);
      if (x.t === "stop") texte.push(`${x.j === MOI ? "Ton tour" : "Son tour"} s'arrête.`);
      if (x.t === "echange") texte.push(`${x.zone === "main" ? "Mains" : "Pioches"} échangées : ${nomJoueur(x.j)} et ${nomJoueur(x.avec)}.`);
      if (x.t === "invoque") texte.push(`${CARTES[x.carte].nom} arrive en jeu.`);
    });
    if (annule) texte.push(annule.t === "attaque" ? "Attaque annulée." : annule.t === "pouvoir" ? "Pouvoir annulé." : annule.t === "equipement" ? "Équipement annulé." : "Magie annulée.");
    if (recachees.length) texte.push(`Face cachée : ${recachees.join(", ")}.`);
    if (morts.length) texte.push(`Détruit : ${morts.join(", ")}.`);
    if (magies.length) texte.push(`Perdu : ${magies.join(", ")}.`);
    if (evenements.some((x) => x.t === "fatigue" && x.j === MOI)) texte.push("Ton deck est vide.");
    // Gains et pertes de PV. Ils passent seuls : la bulle et la barre les montrent déjà.
    const autres = texte.length;
    if (e.meteo === "inverse" && evenements.some((x) => ["soin", "degats"].includes(x.t) && x.n)) texte.push(`${CARTES.envers.nom} : les dégâts soignent, les soins blessent.`);
    e.joueurs.forEach((_, k) => {
      const g = evenements.filter((x) => x.t === "soin" && x.j === k).reduce((s, x) => s + x.n, 0);
      if (g) texte.push(k === MOI ? `Tu récupères ${g} PV.` : `${leJoueur(k)} récupère ${g} PV.`);
      const p = evenements.filter((x) => x.t === "degats" && x.j === k).reduce((s, x) => s + x.n, 0);
      if (p) texte.push(k === MOI ? `Tu perds ${p} PV.` : `${leJoueur(k)} perd ${p} PV.`);
    });
    if (e.joueurs.length > 2) evenements.filter((x) => x.t === "elimine").forEach((x) => texte.push(`${nomJoueur(x.j)} est éliminé.`));
    if (perdue) texte.push(`Main pleine : ${CARTES[perdue.carte].nom} est perdue.`);
    if (assaut && !texte.length) texte.push("La défense tient : aucune perte.");
    noter(n, texte.join(" "));
    sauver();
    await attendre(RYTHME.action);
    const relire = !rapide && dit && (assaut ? assaut.j : n) !== MOI;
    // Combat, pose cachée, position, PV : l'animation suffit, le message passe seul.
    if (jeton === partie) suite([relire && dit, ...texte].filter(Boolean).join(" "), !!assaut || !autres);
  }

  // Une partie finie compte une seule fois, au bilan et dans la série.
  function compter() {
    compte = true;
    // Le bilan et la série ne comptent que les parties contre les bots.
    if (reseau) return;
    const v = e.gagnant === MOI;
    bilan[v ? "v" : "d"]++;
    if (defi === null) return;
    const avant = gagnes;
    gagnes = Serie.apres(gagnes, defi, v);
    vientDeGagner = gagnes > avant;
    garderSerie();
  }

  // Une partie en réseau : proposer un coup, montrer ceux qui arrivent, l'un après l'autre.
  function proposer(action) {
    if (!reseau.libre || reseau.propose === reseau.pas || Regles.aQui(e) !== MOI) return;
    reseau.propose = reseau.pas;
    choix = null; occupe = true; $("chaine").hidden = true; dessiner(); chrono();
    reseau.envoyer(reseau.pas, action);
  }
  function montrerCoup() {
    const r = reseau.file.shift();
    reseau.libre = false; reseau.pas = r.pas; chrono();
    choix = null;
    if ($("cartes").open) $("cartes").close();
    jouer(r.n, r.action, r);
  }
  function suite(message, passe) {
    if (!reseau || reseau.parti) return conclure(message, passe);
    const jeton = partie, avancer = () => {
      if (jeton !== partie) return;
      if (reseau.file.length) return montrerCoup();
      reseau.libre = true;
      reseau.vu(reseau.pas);
      conclure(message, passe);
      chrono();
    };
    // Le temps de lire le coup d'un autre, sauf si cet écran a déjà pris du retard.
    if (!message || e.gagnant !== null || (Regles.aQui(e) === MOI && !reseau.file.length)) return avancer();
    occupe = true; dessiner(); dire(message);
    (passe || reseau.file.length > 2 ? attendre : lire)(RYTHME.message).then(avancer);
  }
  // Compte à rebours du joueur attendu, visible de tous. Il ne fait qu'afficher : c'est l'arbitre qui passe ou finit le tour.
  // Rien tant que son écran montre encore le coup précédent : son temps n'a pas commencé.
  function secondes() {
    const t = reseau && reseau.echeance;
    return t && t.pas === reseau.pas && t.j === Regles.aQui(e) ? Math.max(0, Math.ceil((t.fin - Date.now()) / 1000)) : null;
  }
  const RALER = 15;
  function chrono() {
    const s = reseau && !reseau.parti && e.gagnant === null ? secondes() : null, b = document.querySelector(".sablier b");
    if (b && b.textContent !== String(s ?? "")) b.textContent = s ?? "";
    if (b) b.parentElement.classList.toggle("presse", s !== null && s <= 5);
    // Son tour traîne : un seul rappel à l'ordre, à lui seul. Les délais de 15 secondes ou moins n'en ont pas.
    const t = reseau && reseau.echeance;
    if (s !== null && s > 0 && s <= RALER && t.ms > RALER * 1000 && !t.rale && t.j === MOI && reseau.libre && reseau.propose !== reseau.pas) { t.rale = true; Musique.raler(); }
    // Sur téléphone, la fenêtre de réponse cache la barre du joueur : son temps passe alors sur le côté.
    const cache = b && !$("chaine").hidden && $("chaine").getBoundingClientRect().top < b.getBoundingClientRect().bottom;
    $("chrono").hidden = !cache || s === null || Regles.aQui(e) !== MOI || !reseau.libre || reseau.propose === reseau.pas;
    $("chrono").textContent = s ?? ""; $("chrono").classList.toggle("presse", s !== null && s <= 5);
  }
  setInterval(() => { if (reseau) chrono(); }, 250);
  function resultatReseau() {
    chrono();
    const g = e.gagnant === MOI, nb = e.joueurs.length, rang = e.joueurs.filter((j) => !j.elimine).length + 1;
    if (!g && !reseau.rang) reseau.rang = rang;
    $("pyramide").src = g ? "icone.svg" : "icone-ko.svg";
    $("titreFin").textContent = g ? "Victoire" : reseau.annonce ? "Partie finie" : "Défaite";
    $("bilan").textContent = [reseau.parti ? "Tu abandonnes." + (nb > 2 ? " Un bot finit à ta place." : "") : !g && nb > 2 && `Tu finis ${reseau.rang}e sur ${nb}.`, e.gagnant !== null && !g && !reseau.parti && `${nomJoueur(e.gagnant)} gagne.`, e.gagnant === null && !reseau.parti && "Ferme cette fenêtre pour regarder la suite."].filter(Boolean).join(" ") || `Partie finie au tour ${Math.ceil(e.tour / nb)}.`;
    $("rejouer").textContent = "Salon";
    reseau.annonce = true;
    dire(g ? "Victoire." : "Défaite.");
    if (!$("resultat").open) $("resultat").showModal();
  }

  function conclure(message, passe) {
    if (reseau && fini()) {
      occupe = true; dessiner();
      if (e.gagnant !== null || !reseau.annonce) return resultatReseau();
      return dire([message, `${leJoueur(Regles.aQui(e))} réfléchit.`].filter(Boolean).join(" "));
    }
    if (fini()) {
      occupe = false; dessiner();
      const g = e.gagnant === MOI, reste = e.joueurs.filter((j) => !j.elimine).length;
      dire(g ? "Victoire." : "Défaite.");
      $("pyramide").src = g ? "icone.svg" : "icone-ko.svg";
      $("titreFin").textContent = g ? "Victoire" : "Défaite";
      $("bilan").textContent = `${e.joueurs.length > 2 && !g ? `Tu finis ${reste + 1}e sur ${e.joueurs.length}. ` : ""}Partie finie au tour ${Math.ceil(e.tour / e.joueurs.length)}. Bilan : ${bilan.v} victoire${bilan.v > 1 ? "s" : ""}, ${bilan.d} défaite${bilan.d > 1 ? "s" : ""}.`;
      if (tirage) $("bilan").textContent = `Aléatoire ${Decks.TIRAGES[tirage].nom}. ` + $("bilan").textContent;
      const total = Serie.COMBATS.length, fin = defi === total - 1 && g;
      if (defi !== null) $("titreFin").textContent = fin ? "Série gagnée" : g ? "Combat gagné" : "Défaite";
      if (defi !== null) $("bilan").textContent = `Combat ${defi + 1} sur ${total}, ${Serie.COMBATS[defi].nom}. ` + (fin ? "Tu les as tous battus. Ils demandent une revanche, et un remboursement." : g ? "Le suivant t'attend." : "Ta progression est gardée : tu recommences ce combat, pas la série.");
      $("rejouer").textContent = defi === null ? "Rejouer" : fin ? "Voir la série" : g ? "Combat suivant" : "Réessayer";
      if (!$("resultat").open) $("resultat").showModal();
      return;
    }
    const qui = Regles.aQui(e), jeton = partie;
    if (qui !== MOI) {
      const repond = e.attente !== null;
      if (reseau) { occupe = true; dessiner(); return dire([message, `${leJoueur(qui)} réfléchit.`].filter(Boolean).join(" ")); }
      occupe = true; dessiner(); dire(message || (repond ? "" : `${leJoueur(qui)} réfléchit.`));
      (message && !repond ? (passe ? attendre : lire)(RYTHME.message) : attendre(repond ? RYTHME.reponse : RYTHME.bot)).then(() => { if (jeton === partie) jouer(qui, Bot.choisir(Regles.vuePour(e, qui), qui, pnj(qui) ? pnj(qui).niveau : 2)); });
      return;
    }
    if (e.attente === MOI) {
      if (passeTour === e.tour) return void jouer(MOI, { type: "passer" });
      occupe = false; dessiner(); dire("À toi de répondre, ou de laisser passer.");
      return demanderReponse();
    }
    // Plus aucune attaque ni aucun pouvoir : le tour se termine seul.
    if (e.phase === "battle" && !Regles.actionsPossibles(e, MOI).some((a) => ["attaquer", "pouvoir"].includes(a.type))) {
      occupe = true; dessiner(); dire(message || "Plus d'attaque possible.");
      (message && !passe ? lire : attendre)(message ? RYTHME.message : RYTHME.finTour).then(() => { if (jeton === partie) jouer(MOI, { type: "fin" }); });
      return;
    }
    occupe = false; dessiner();
    const pret = $("avance").classList.contains("pret");
    const aide = e.phase === "battle" ? (possibles().some((a) => a.type === "attaquer") ? "Choisis une unité, puis sa cible." : "Plus d'attaque. Utilise un pouvoir, ou touche Stop.") : !pret ? "Joue tes cartes entourées de jaune." : $("avance").dataset.vers === "battle" ? "Passe en Battle pour attaquer." : e.tour === 1 ? "Pas de Battle au premier tour : touche Stop." : "Plus rien à jouer : touche Stop.";
    dire([message, message && !pret ? "" : aide].filter(Boolean).join(" "));
  }

  function choisir(c, texte) { choix = c; dessiner(); dire(texte); }
  const nomSource = (src) => {
    const n = +src.slice(1);
    return CARTES[src[0] === "m" ? e.joueurs[MOI].main[n] : Regles.chercher(e, n, src[0] === "p" ? "magies" : "plateau").u.carte];
  };

  // Passe à l'étape suivante du choix, ou joue l'action quand tout est décidé.
  const CONSIGNES = { cible: "Choisis la cible, entourée en bleu.", carte: "Choisis une carte.", mode: "Choisis sa position." };
  function avancer() {
    const { l, etape } = suivant();
    if ($("cartes").open) $("cartes").close();
    if (!etape) return jouer(MOI, l[0]);
    dessiner();
    if (e.attente === MOI) return demanderReponse();
    if (etape !== "opt") dire(CONSIGNES[etape]);
    if (etape !== "carte") return;
    $("choixCartes").innerHTML = [...new Set(l.map((a) => a.carte))].map((x) => `<button type="button" class="carte ${famille(CARTES[x.split(":")[1]])}" data-carte="${x}">${carteHtml(CARTES[x.split(":")[1]])}</button>`).join("");
    $("cartes").showModal();
    $("cartes").scrollTop = 0;
  }
  // Une valeur choisie complète l'étape en cours.
  function decider(v) {
    const { l, etape } = suivant();
    if (etape === "mode") return jouer(MOI, l.find((a) => position(a) === v));
    choix[etape] = etape === "cible" ? l.map((a) => a.cible).find((c) => String(c) === String(v)) : v;
    avancer();
  }

  const RAISONS = { tour: "pas maintenant.", phase: "seulement en Strat.", plein: "ton plateau est plein.", normale: "déjà 1 invocation normale ce tour.", condition: "condition non remplie.", speciale: "condition non remplie, et déjà 1 invocation normale ce tour.", cible: "aucune cible possible.", prix: "pas assez de PV pour payer.", reponse: "seulement en réponse, pose-la d'abord.", zone: "déjà 3 magies sur ta table.", survie: "elle agit seule, garde-la en main." };
  // La carte derrière une clé d'écran, si le joueur a le droit de la connaître.
  function carteDe(k) {
    if (k[0] === "h") return null;
    const r = k[0] === "m" ? { u: { carte: e.joueurs[MOI].main[+k.slice(1)] } } : Regles.chercher(Regles.vuePour(e, MOI), +k.slice(1), k[0] === "p" ? "magies" : "plateau");
    return r && CARTES[r.u.carte] ? r.u.carte : null;
  }
  function toucher(k) {
    // Hors de son tour, le joueur peut toujours lire toutes les cartes qu'il connaît.
    const connue = carteDe(k);
    if (occupe || fini()) { if (connue) voir(connue, k); return; }
    // Pendant une réponse, toucher la table désigne la cible, ou montre une carte connue.
    if (e.attente === MOI) {
      const but = cibles().find((a) => k === cleCible(a.cible));
      if (but) return decider(but.cible);
      if (connue) voir(connue, k);
      return;
    }
    const n = +k.slice(1), vise = cibles().find((a) => k === cleCible(a.cible));
    if (vise) return decider(vise.cible);
    if (k[0] === "h") return;
    if (k[0] !== "m") {
      const r = Regles.chercher(Regles.vuePour(e, MOI), n, k[0] === "p" ? "magies" : "plateau");
      if (r.j !== MOI || r.u.visible) return connue ? voir(connue, k) : dire(k[0] === "p" ? "Magie posée : inconnue tant qu'elle n'est pas jouée." : "Unité cachée : attaque-la pour la révéler.");
    }
    if (choix && choix.src === k) return choisir(null, "Choix annulé.");
    const c = nomSource(k), l = actionsDe(k);
    if (!l.length) {
      const raison = k[0] === "u" ? "ne peut rien faire maintenant." : RAISONS[Regles.blocage(e, MOI, k[0] === "m" ? e.joueurs[MOI].main[n] : c && Regles.chercher(e, n, "magies").u.carte, k[0] === "m" ? "main" : "magies")] || "pas maintenant.";
      return choisir(null, `${c.nom} : ${raison} ${detail(c)}`);
    }
    choix = { src: k };
    dire(`${c.nom}. ${detail(c)}`);
    avancer();
  }

  $("chaine").addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b || b.dataset.voir) return;
    if (occupe || e.attente !== MOI) return;
    if ("rPasser" in b.dataset) return jouer(MOI, { type: "passer" });
    if ("rTour" in b.dataset) { passeTour = e.tour; return jouer(MOI, { type: "passer" }); }
    if ("forfait" in b.dataset) return;
    if ("rRetour" in b.dataset) { choix = null; return demanderReponse(); }
    if (b.dataset.rv) return decider(b.dataset.rv);
    choix = { src: b.dataset.r };
    avancer();
  });

  // Carte en grand, avec sa réplique. Sert aussi à la collection.
  const grande = (id) => `<div class="carte ${famille(CARTES[id])}">${carteHtml(CARTES[id])}</div>${REPLIQUES[id] ? `<p class="replique">«\u00a0${REPLIQUES[id]}\u00a0»</p>` : ""}`;
  window.Ecran = { avatar: { mien: () => monAvatar, valide: avatarValide, image: imageAvatar }, grande, image, famille, calme, sur, deckJoue: () => deckJoue(), decks: () => atelier };
  // Ce que porte une unité : pour chaque équipement, son dessin, son nom et son effet en bref. Vide pour toute autre carte.
  function equipements(k) {
    if (!k || k[0] !== "u") return "";
    const l = e.joueurs.flatMap((x, j) => x.magies.filter((m) => m.porteur === +k.slice(1)).map((m) => [m.carte, j]));
    return l.length ? `<ul class="equipee" aria-label="Équipements">${l.map(([id, j]) => `<li><span class="vignette sort equip">${image(CARTES[id])}</span><div><b>${CARTES[id].nom}</b>${detailDe(j, CARTES[id]).replace(" pour une de " + (j === MOI ? "tes" : "ses") + " unités visibles", "")}</div></li>`).join("")}</ul>` : "";
  }
  function voir(id, k) {
    survoler(null);
    $("ficheCarte").innerHTML = grande(id) + equipements(k);
    if (!$("fiche").open) $("fiche").showModal();
  }
  document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-voir]"); if (b) voir(b.dataset.voir); });
  // À la souris, survoler une carte connue la montre en grand sur le côté, à tout moment et sans rien bloquer.
  // À droite, pour laisser voir les noms, les PV et le sablier, sauf si elle cacherait la carte survolée.
  const aVoir = (el) => { const b = el.closest && el.closest("#jeu [data-k],[data-voir]"), id = b && (b.dataset.voir || carteDe(b.dataset.k)); return id ? { id, b } : null; };
  function survoler(x) {
    const a = $("apercu");
    if (!a.showPopover) return;
    if (!x) { if (a.matches(":popover-open")) a.hidePopover(); return; }
    // Les équipements prennent la place de la réplique, pour que tout tienne en hauteur.
    const porte = equipements(x.b.dataset.k), cle = x.id + porte;
    if (a.cle !== cle) { a.innerHTML = grande(x.id) + porte; a.cle = cle; }
    a.classList.toggle("gauche", x.b.getBoundingClientRect().right > innerWidth - 290);
    if (!a.matches(":popover-open")) a.showPopover();
  }
  // Une carte en main dont le texte est déjà affiché se lit sur place.
  const lisible = ({ b }) => b.matches("#main .carte") && b.querySelector("p").offsetParent !== null;
  document.addEventListener("pointerover", (ev) => {
    if (ev.pointerType !== "mouse") return;
    const x = innerWidth >= 700 ? aVoir(ev.target) : null;
    survoler(x && !lisible(x) ? x : null);
  });
  document.documentElement.addEventListener("pointerleave", () => survoler(null));

  // Choix de l'avatar, depuis l'accueil ou le salon.
  document.addEventListener("click", (ev) => { if (ev.target.closest("[data-avatars]")) $("avatars").showModal(); });
  $("choixAvatar").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-avatar]");
    if (!b) return;
    choisirAvatar(b.dataset.avatar); dessiner(); $("avatars").close();
    document.dispatchEvent(new Event("avatar"));
  });
  // Toucher à côté de la carte la ferme.
  $("fiche").addEventListener("click", (ev) => { if (ev.target === $("fiche")) $("fiche").close(); });

  function ouvrirRegles() { $("regles").showModal(); $("regles").scrollTop = 0; }

  // Arrête tout ce qui se joue à l'écran : la partie change de numéro.
  function arreter() {
    partie++; choix = null; occupe = false; chaine = []; passeTour = null;
    finirLecture(); $("chrono").hidden = true; survoler(null); Animations.arreter(); Roue.fermer();
    $("chaine").hidden = true;
    $("vitrine").classList.remove("vu");
  }

  // Ce que le salon demande à l'écran (salon.js). La partie contre les bots est mise de côté, puis reprise.
  const Reseau = {
    debut({ siege, noms, avatars, etat, envoyer, vu, partir }) {
      if (!reseau) garde = { e, journal, defi, tirage, compte, enCours };
      arreter();
      document.querySelectorAll("dialog[open]").forEach((d) => d.close());
      reseau = { noms, avatars, envoyer, vu, partir, file: [], pas: 0, libre: false, propose: -1, echeance: null, annonce: false, parti: false };
      MOI = siege; defi = null; tirage = null; compte = false; journal = []; e = etat;
      enCours = lance = true; cacherAccueil(); $("main").scrollLeft = 0;
      dessiner(); annoncerTour(e.actif); suite("");
    },
    coup(r) {
      if (!reseau || reseau.parti) return;
      reseau.file.push(r);
      if (reseau.libre) montrerCoup();
    },
    chrono({ pas, j, ms }) { if (reseau) { reseau.echeance = { pas, j, ms, fin: Date.now() + ms }; chrono(); } },
    refus(pas) { if (reseau && reseau.libre && reseau.pas === pas) { reseau.propose = -1; suite(""); } },
    remplace(j) {
      if (!reseau || reseau.parti) return;
      const nom = reseau.noms[j];
      reseau.noms[j] = "Bot " + nom; reseau.avatars[j] = null;
      noter(j, `${nom} n'est plus là : un bot joue à sa place.`);
      if (!reseau.libre) return;
      dessiner();
      // Une réponse ou un choix en cours n'est pas touché.
      if (e.attente === MOI && !choix) demanderReponse();
      dire(`${nom} n'est plus là : un bot joue à sa place.`);
    },
    // La partie ne peut pas continuer : plus de liaison, ou plus que des bots.
    coupure(titre, texte) {
      if (!reseau || reseau.parti || e.gagnant !== null) return;
      arreter(); reseau.parti = true; occupe = true; dessiner();
      document.querySelectorAll("dialog[open]").forEach((d) => d.close());
      $("pyramide").src = "icone-ko.svg"; $("titreFin").textContent = titre; $("bilan").textContent = texte; $("rejouer").textContent = "Salon";
      $("resultat").showModal();
    },
    actif: () => !!reseau,
    quitter,
  };
  // Revient à la partie contre les bots laissée de côté. Quitter une partie en cours vaut forfait.
  function quitter() {
    if (!reseau) return;
    const r = reseau;
    arreter(); reseau = null; MOI = 0; lance = false;
    ({ e, journal, defi, tirage, compte, enCours } = garde); garde = null;
    reprendreChaine(); dessiner();
    if (!r.parti) { r.parti = true; r.partir(); }
  }

  // combat : numéro d'un combat de la série, ou null. mode : tirage du mode aléatoire, ou null.
  function recommencer(nb, combat = null, mode = null) {
    quitter(); arreter();
    defi = combat; tirage = mode; compte = false; journal = [];
    ["resultat", "regles", "cimetiere", "cartes", "journal", "atelier", "decks", "serie", "forfait", "fiche"].forEach((d) => $(d).open && $(d).close());
    e = nouveau(nb); enCours = lance = true; cacherAccueil(); $("main").scrollLeft = 0; sauver();
    occupe = true; dessiner(); dire("");
    suite("");
  }

  $("jeu").addEventListener("click", (ev) => {
    const c = ev.target.closest("[data-c]");
    if (c) return ouvrirCimetiere(+c.dataset.c);
    const o = ev.target.closest("[data-o]"), b = ev.target.closest("[data-k]");
    if (ev.target.closest("#annuler")) return annuler();
    if (o && choix && !occupe) decider(o.dataset.o);
    else if (b) toucher(b.dataset.k);
  });
  $("avance").addEventListener("click", () => {
    const type = $("avance").dataset.vers;
    // Le bouton vient de changer : un double appui ne doit pas finir le tour.
    if (Date.now() - change > 350 && possibles().some((a) => a.type === type)) jouer(MOI, { type });
  });
  document.addEventListener("pointerdown", toutEcrire);
  document.addEventListener("pointerdown", (ev) => { if (occupe && sauter && !aVoir(ev.target)) sauter(); });
  const annuler = () => { if (choix && !occupe && e.attente === null) { choix = null; suite(""); } };
  addEventListener("keydown", (ev) => { if (ev.key === "Escape" && $("accueil").hidden && !document.querySelector("dialog[open]")) annuler(); });
  $("histo").addEventListener("click", () => {
    let tour = null;
    $("recit").innerHTML = [...journal].reverse().map((x) => {
      const titre = x.tour === tour ? "" : `<h2>Tour ${Math.ceil(x.tour / e.joueurs.length)}</h2>`;
      tour = x.tour;
      return titre + `<p class="${x.j === MOI ? "moi" : ""}">${lier(x.t)}</p>`;
    }).join("") || "<p>Rien pour l'instant.</p>";
    $("journal").showModal();
    $("journal").scrollTop = 0;
  });
  document.querySelectorAll("[data-fermer]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));
  $("choixCartes").addEventListener("click", (ev) => { const b = ev.target.closest("[data-carte]"); if (b && choix && !occupe) decider(b.dataset.carte); });
  // Fermer la fenêtre sans choisir abandonne la carte.
  $("cartes").addEventListener("close", () => { if (suivant().etape === "carte" && e.attente === null) annuler(); });
  // Cimetière d'un joueur, la carte la plus récente en premier.
  function ouvrirCimetiere(n) {
    const l = e.joueurs[n].cimetiere;
    $("titreCimetiere").textContent = n === MOI ? "Ton cimetière" : `Cimetière : ${nomJoueur(n)}`;
    $("defunts").innerHTML = l.length ? [...l].reverse().map((id) => `<div class="carte ${famille(CARTES[id])}">${carteHtml(CARTES[id])}</div>`).join("") : "<p>Aucune carte.</p>";
    $("cimetiere").showModal();
    $("cimetiere").scrollTop = 0;
  }
  $("rejouer").addEventListener("click", () => {
    if (reseau) { ouvrirAccueil("menu"); return Salon.ouvrir(); }
    if (defi !== null && e.gagnant === MOI) { ouvrirAccueil("menu"); return ouvrirSerie(); }
    recommencer(e.joueurs.length, defi, tirage);
  });

  // L'écran de la série : le chemin des cinq combats, les vaincus barrés, le prochain en avant.
  function ouvrirSerie() {
    const l = Serie.COMBATS, fini = gagnes >= l.length;
    $("etapes").innerHTML = l.map((c, i) => {
      const etat = i < gagnes ? "battu" : i === gagnes ? "ici" : "loin", ad = c.adversaires;
      return `<li class="${etat} ${vientDeGagner && i === gagnes - 1 ? "neuf" : ""}" ${etat === "ici" ? 'aria-current="step"' : ""}><b class="rangCombat">${i + 1}</b><span class="tetes">${ad.map((x) => `<img src="${rendu(x.portrait, "monstre").url}" width="48" height="48" alt="${x.nom}" title="${x.nom}">`).join("")}</span><span class="contre"><b>${c.nom}</b><small>1 contre ${ad.length}${c.dur ? ", plus dur" : ""}</small></span><em>${{ battu: "KO", ici: "VS", loin: "" }[etat]}</em></li>`;
    }).join("");
    vientDeGagner = false;
    $("defiSerie").innerHTML = fini ? "<p>Les cinq combats sont gagnés. La machine n'a plus rien à dire.</p>" : l[gagnes].adversaires.map((x) => `<p><b>${x.nom}</b> (${x.style}, ${x.pv} PV) : «\u00a0${x.replique}\u00a0»</p>`).join("");
    $("deckSerie").innerHTML = optionsDecks();
    $("combattre").hidden = fini;
    $("combattre").textContent = `Combat ${gagnes + 1}`;
    $("effacerSerie").hidden = !gagnes;
    $("effacerSerie").textContent = "Tout refaire"; delete $("effacerSerie").dataset.sur;
    if (!$("serie").open) $("serie").showModal();
    const ici = $("etapes").querySelector(".ici");
    if (ici) ici.scrollIntoView({ block: "nearest" });
    if (!fini) $("combattre").focus({ preventScroll: true });
  }
  const optionsDecks = () => atelier.decks.map((x) => `<option value="${sur(x.id)}" ${x === deckJoue() ? "selected" : ""}>${sur(x.nom)} (${Decks.FORMATS[x.format].nom})</option>`).join("");
  $("deckSerie").addEventListener("change", () => { atelier.joue = $("deckSerie").value; garderDecks(); });
  $("combattre").addEventListener("click", () => recommencer(Serie.COMBATS[gagnes].adversaires.length + 1, gagnes));
  // Deux appuis pour effacer sa progression.
  $("effacerSerie").addEventListener("click", () => {
    const b = $("effacerSerie");
    if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = "Sûr ?"; return; }
    // Un combat de la série en cours s'arrête avec elle.
    if (defi !== null && defi > 0) { partie++; enCours = false; finirLecture(); Animations.arreter(); Roue.fermer(); $("chaine").hidden = true; }
    gagnes = 0; garderSerie(); ouvrirAccueil("menu"); ouvrirSerie();
  });
  $("nbCartes").textContent = Decks.JOUABLES.length;
  $("liste").innerHTML = Object.values(CARTES).filter((c) => !c.jeton).map((c) => `<div><span class="vignette ${famille(c)}">${image(c)}</span><span><b>${c.nom}</b><span class="genre ${c.type}">${nomType(c)}</span></span><span>${unite(c) ? `Niveau ${c.niveau}, attaque ${c.atk}, défense ${c.def}. ` : ""}${detail(c)}</span></div>`).join("");

  // Atelier : une ligne par carte, créée une fois ; seuls les nombres changent ensuite, pour ne pas perdre le défilement.
  const RAYON = [...Decks.JOUABLES].sort((a, b) => Decks.estUnite(b) - Decks.estUnite(a) || Decks.cout(a) - Decks.cout(b) || CARTES[a].nom.localeCompare(CARTES[b].nom, "fr"));
  $("rayon").innerHTML = RAYON.map((id) => {
    const c = CARTES[id];
    return `<div class="ligne" data-id="${id}"><span class="vignette ${famille(c)}">${image(c)}</span><div><b>${c.nom}</b> <span class="cout"></span>${unite(c) ? `<span class="stats">${statsHtml(c.atk, c.def)}</span>` : ""}<p>${c.type === "normale" || c.type === "magie" ? "" : nomType(c) + ". "}${detail(c)}</p></div>
      <div class="doser"><button type="button" data-pas="-1" aria-label="Retirer ${c.nom}">−</button><output></output><button type="button" data-pas="1" aria-label="Ajouter ${c.nom}">+</button></div></div>`;
  }).join("") + `<p id="vide">Aucune carte ici.</p>`;
  const LIGNES = [...document.querySelectorAll("#rayon .ligne")].map((el) => ({ el, id: el.dataset.id, n: el.querySelector("output"), moins: el.querySelector("[data-pas='-1']"), plus: el.querySelector("[data-pas='1']"), cout: el.querySelector(".cout") }));
  // Regroupement : par type (puis niveau), ou par niveau (puis type). Les lignes sont déplacées, jamais recréées.
  const TYPES = Object.keys(Briques.TYPES);
  const GROUPES = {
    type: { cles: TYPES, cle: (id) => CARTES[id].type, titre: (k) => ({ normale: "Unités normales", speciale: "Unités spéciales", magie: "Magies", equipement: "Équipements" }[k]) },
    niveau: { cles: [1, 2, 3, 4, 5, 6, 7, 8], cle: Decks.cout, titre: (k) => `Niveau ${k} <small>(ou ${k} point${k > 1 ? "s" : ""})</small>` },
  };
  let titres = [];
  function regrouper() {
    const g = GROUPES[groupe];
    titres.forEach((t) => t.el.remove());
    titres = g.cles.map((k) => {
      const el = document.createElement("h2"), lignes = LIGNES.filter((l) => g.cle(l.id) === k);
      el.className = "groupe";
      el.innerHTML = `<span>${g.titre(k)}</span><b></b>`;
      $("vide").before(el, ...lignes.map((l) => l.el));
      return { el, lignes, n: el.querySelector("b") };
    });
    $("groupe").value = groupe;
  }
  $("motscles").innerHTML = Object.keys(Decks.MOTSCLES).map((m) => `<option value="${m}">`).join("");
  $("formats").innerHTML = Object.entries(Decks.FORMATS).map(([k, f]) => `<button type="button" data-format="${k}">${f.nom}</button>`).join("");
  $("regleDeck").textContent = "Deck : " + Object.values(Decks.FORMATS).map((f) => `${f.nom}, ${f.min} à ${f.max} cartes, ${f.copies} exemplaires maximum${f.budget ? `, budget de ${f.budget} points` : ", sans budget"}`).join(". ") + ". Une unité coûte son niveau, une magie ou un équipement de 1 à 8 points.";
  // trier : refait aussi la liste visible. Sans lui, une carte retirée reste à l'écran, pour pouvoir la remettre.
  function montrerAtelier(trier) {
    const { format, cartes: d } = deckEdite(), f = Decks.FORMATS[format], b = Decks.bilan(d), p = Decks.problemes(d, format), trouvees = trier && new Set(Decks.chercher($("recherche").value));
    const jauge = (nom, v, max, trop) => `<div class="jauge ${v > trop ? "trop" : ""}"><span>${nom} <b>${v}</b> / ${max}</span><i style="width:${Math.min(100, (100 * v) / trop)}%"></i></div>`;
    $("compte").innerHTML = jauge("Cartes", b.cartes, `${f.min} à ${f.max}`, f.max) + (f.budget ? jauge("Points", b.cout, f.budget, f.budget) : "") +
      `<p>${b.unites} unité${b.unites > 1 ? "s" : ""}, ${b.magies} magie${b.magies > 1 ? "s" : ""}, ${b.equipements} équipement${b.equipements > 1 ? "s" : ""}, ${f.copies} exemplaires max. <b class="${p.length ? "" : "pret"}">${p.join(", ") || "Prêt à jouer"}.</b></p>`;
    LIGNES.forEach((l) => {
      const n = d[l.id] || 0;
      l.n.textContent = n;
      l.el.classList.toggle("pris", n > 0);
      l.moins.disabled = !n;
      l.plus.disabled = n >= f.copies || b.cartes >= f.max;
      l.cout.textContent = Decks.estUnite(l.id) ? `Niv. ${Decks.cout(l.id)}` : `${Decks.cout(l.id)} pt${Decks.cout(l.id) > 1 ? "s" : ""}`;
      if (trier) l.el.hidden = !(trouvees.has(l.id) && { tout: true, unites: Decks.estUnite(l.id), magies: CARTES[l.id].type === "magie", equipements: CARTES[l.id].type === "equipement", deck: n > 0 }[filtre]);
    });
    titres.forEach((t) => {
      const n = t.lignes.reduce((s, l) => s + (d[l.id] || 0), 0);
      t.n.textContent = n ? `${n} dans le deck` : "";
      if (trier) t.el.hidden = t.lignes.every((l) => l.el.hidden);
    });
    if (trier) $("vide").hidden = LIGNES.some((l) => !l.el.hidden);
    document.querySelectorAll("[data-format]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.format === format));
    document.querySelectorAll("[data-filtre]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.filtre === filtre));
    $("vider").disabled = !b.cartes;
    $("completer").hidden = b.cartes >= f.min;
    $("lancer").hidden = p.length > 0;
    garderDecks();
  }
  $("atelier").addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.format) { deckEdite().format = b.dataset.format; montrerAtelier(true); }
    if (b.dataset.filtre) { filtre = b.dataset.filtre; montrerAtelier(true); $("rayon").scrollTop = 0; }
    if (b.dataset.pas) {
      const id = b.closest(".ligne").dataset.id, d = deckEdite().cartes;
      d[id] = (d[id] || 0) + +b.dataset.pas;
      if (d[id] <= 0) delete d[id];
      montrerAtelier();
    }
    if (b.id === "vider") { deckEdite().cartes = {}; montrerAtelier(true); }
    if (b.id === "completer") { const x = deckEdite(); x.cartes = Decks.completer(x.cartes, x.format); filtre = "deck"; $("recherche").value = ""; montrerAtelier(true); $("rayon").scrollTop = 0; }
  });
  $("recherche").addEventListener("input", () => { montrerAtelier(true); $("rayon").scrollTop = 0; });
  $("groupe").addEventListener("change", () => { groupe = $("groupe").value; regrouper(); montrerAtelier(true); $("rayon").scrollTop = 0; });
  $("nomDeck").addEventListener("input", () => { deckEdite().nom = nettoyerNom($("nomDeck").value); garderDecks(); });
  $("nomDeck").addEventListener("keydown", (ev) => { if (ev.key === "Enter") $("nomDeck").blur(); });
  $("jouerDeck").addEventListener("click", () => {
    atelier.joue = atelier.edite; garderDecks();
    $("atelier").close(); $("decks").close();
    ouvrirAccueil("preparer");
  });

  // Liste des decks : modifier, prêter aux bots, copier, supprimer.
  function montrerDecks() {
    $("rangs").innerHTML = atelier.decks.map((d) => {
      const b = Decks.bilan(d.cartes), f = Decks.FORMATS[d.format], p = Decks.problemes(d.cartes, d.format), nom = sur(d.nom);
      return `<div class="rang" data-deck="${sur(d.id)}"><button type="button" data-faire="editer"><b>${nom}</b><small>${f.nom}, ${b.cartes} carte${b.cartes > 1 ? "s" : ""}${f.budget ? `, ${b.cout} points` : ""}. ${p.join(", ") || "Prêt à jouer"}.</small></button>
        <div><label><input type="checkbox" ${d.bots ? "checked" : ""} aria-label="Prêter ${nom} aux bots"> Bots</label><button type="button" data-faire="copier" aria-label="Copier ${nom}">Copier</button><button type="button" data-faire="supprimer" aria-label="Supprimer ${nom}" ${atelier.decks.length < 2 ? "disabled" : ""}>Supprimer</button></div></div>`;
    }).join("");
    $("remettre").hidden = Decks.modeles().every((m) => atelier.decks.some((d) => d.id === m.id));
    garderDecks();
  }
  function editer(id) {
    atelier.edite = id; filtre = Object.keys(deckEdite().cartes).length ? "deck" : "tout";
    $("nomDeck").value = deckEdite().nom; $("recherche").value = "";
    montrerAtelier(true);
    $("atelier").showModal();
    $("rayon").scrollTop = 0;
  }
  const ajouterDeck = (d) => { const x = { bots: false, format: "normal", cartes: {}, ...d, id: nouvelId() }; atelier.decks.push(x); return x; };
  $("rangs").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-faire]"), id = b && b.closest("[data-deck]").dataset.deck, d = b && atelier.decks.find((x) => x.id === id);
    if (!b) return;
    if (b.dataset.faire === "editer") return editer(id);
    if (b.dataset.faire === "copier") ajouterDeck({ ...d, nom: nettoyerNom(d.nom.slice(0, 16) + " (copie)"), cartes: { ...d.cartes }, bots: false });
    // Deux appuis pour supprimer.
    if (b.dataset.faire === "supprimer") {
      if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = "Sûr ?"; return; }
      atelier.decks = atelier.decks.filter((x) => x !== d);
    }
    montrerDecks();
  });
  $("rangs").addEventListener("change", (ev) => { const d = atelier.decks.find((x) => x.id === ev.target.closest("[data-deck]").dataset.deck); d.bots = ev.target.checked; garderDecks(); });
  $("nouveauDeck").addEventListener("click", () => editer(ajouterDeck({ nom: "Nouveau deck" }).id));
  $("remettre").addEventListener("click", () => { atelier.decks.push(...Decks.modeles().filter((m) => !atelier.decks.some((d) => d.id === m.id))); montrerDecks(); });
  $("atelier").addEventListener("close", montrerDecks);
  regrouper();

  // Accueil : titre, cartes qui défilent, puis menu. Tant qu'il est affiché, la partie est en pause.
  let affichee = null;
  function defiler() {
    const l = Object.keys(REPLIQUES).filter((k) => k !== affichee && !CARTES[k].jeton), id = l[Math.floor(Math.random() * l.length)], c = CARTES[id], sortante = $("defile").lastElementChild, el = document.createElement("div");
    affichee = id;
    el.className = "carte " + famille(c);
    el.innerHTML = `<span class="haut">${c.nom}</span><span class="art">${image(c)}</span><span class="stats">${statsHtml(c.atk, c.def)}</span>`;
    $("dicton").textContent = `« ${REPLIQUES[id]} »`;
    if (sortante && !calme) sortante.animate([{ transform: "none" }, { transform: "translateX(-110vw) rotate(-8deg)" }], { duration: 450, easing: "ease-in", fill: "forwards" }).finished.then(() => sortante.remove());
    else if (sortante) sortante.remove();
    $("defile").append(el);
    if (!calme) el.animate([{ transform: "translateX(110vw) rotate(8deg)" }, { transform: "none" }], { duration: 550, delay: sortante ? 250 : 0, fill: "backwards", easing: "cubic-bezier(.2,.8,.3,1)" });
  }
  setInterval(() => { if (!$("accueil").hidden && !document.hidden && !document.querySelector("dialog[open]")) defiler(); }, calme ? 8000 : 4000);
  // volet : "commencer" (écran titre), "menu" ou "preparer". alea : préparer une partie du mode aléatoire.
  let alea = false;
  $("choixTirage").innerHTML = Object.entries(Decks.TIRAGES).map(([k, f]) => `<button type="button" data-tirage="${k}">${f.nom}</button>`).join("");
  function ouvrirAccueil(volet = "commencer", hasard = false) {
    alea = hasard;
    if (reseau && (fini() || reseau.parti)) quitter();
    ["resultat", "regles"].forEach((x) => $(x).open && $(x).close());
    if (!affichee) defiler();
    ["commencer", "menu", "preparer"].forEach((x) => ($(x).hidden = x !== volet));
    $("accueil").classList.toggle("titre-seul", volet === "commencer");
    document.querySelector("[data-menu=continuer]").hidden = !enCours || fini();
    $("accueil").hidden = false; $("jeu").inert = $("chaine").inert = $("lecture").inert = true;
    if (volet === "preparer") montrerPreparer();
    const b = volet === "commencer" ? $("commencer") : volet === "menu" ? $("menu").querySelector("button:not([hidden])") : $("preparer").querySelector("[type=submit]");
    b.focus({ preventScroll: true });
  }
  function cacherAccueil() {
    $("accueil").hidden = true; $("jeu").inert = $("chaine").inert = $("lecture").inert = false;
    const r = reprendre; reprendre = null;
    if (r) r();
  }
  function montrerPreparer() {
    $("choixDeck").parentElement.hidden = $("choixBots").parentElement.hidden = alea;
    $("champTirage").hidden = !alea;
    const d = deckJoue(), manque = Decks.problemes(d.cartes, d.format), prets = atelier.decks.some((x) => x.bots && x.format === d.format && !Decks.problemes(x.cartes, x.format).length);
    $("choixDeck").innerHTML = optionsDecks();
    $("choixBots").value = atelier.bots;
    document.querySelectorAll("[data-adv]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.adv === atelier.nb - 1));
    document.querySelectorAll("[data-tirage]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tirage === atelier.tirage));
    if (alea) {
      const f = Decks.TIRAGES[atelier.tirage];
      $("avis").textContent = f.budget ? `Decks tirés au sort : ${f.min} à ${f.max} cartes, ${f.plancher} à ${f.budget} points, beaucoup de doubles. Pareil pour les bots.` : `Decks tirés au sort : ${f.max} cartes, sans compter les points. Pareil pour les bots, et tant pis pour toi.`;
      return;
    }
    $("avis").textContent = [manque.length && (Decks.bilan(d.cartes).cartes < Decks.FORMATS[d.format].min ? "Ton deck est incomplet : il sera complété au hasard." : `Ton deck n'est pas jouable (${manque.join(", ")}) : il sera remplacé par un deck au hasard.`),
      atelier.bots === "decks" && !prets && `Aucun deck prêté aux bots en ${Decks.FORMATS[d.format].nom} : ils joueront au hasard.`].filter(Boolean).join(" ");
  }
  $("commencer").addEventListener("click", () => ouvrirAccueil("menu"));
  $("accueil").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-menu],[data-adv],[data-tirage]");
    if (!b) { if (!$("commencer").hidden) ouvrirAccueil("menu"); return; }
    if (b.dataset.adv) { atelier.nb = +b.dataset.adv + 1; garderDecks(); return montrerPreparer(); }
    if (b.dataset.tirage) { atelier.tirage = b.dataset.tirage; garderDecks(); return montrerPreparer(); }
    ({
      continuer: () => { cacherAccueil(); if (!lance) { lance = true; suite(""); } },
      jeu: () => ouvrirAccueil("preparer"), salon: () => Salon.ouvrir(), aleatoire: () => ouvrirAccueil("preparer", true), serie: ouvrirSerie, retour: () => ouvrirAccueil("menu"),
      decks: () => { montrerDecks(); $("decks").showModal(); }, collection: () => Collection.ouvrir(), regles: ouvrirRegles,
    })[b.dataset.menu]();
  });
  $("choixDeck").addEventListener("change", () => { atelier.joue = $("choixDeck").value; garderDecks(); montrerPreparer(); });
  $("choixBots").addEventListener("change", () => { atelier.bots = $("choixBots").value; garderDecks(); montrerPreparer(); });
  $("preparer").addEventListener("submit", (ev) => { ev.preventDefault(); recommencer(atelier.nb, null, alea ? atelier.tirage : null); });
  // Flèches haut et bas dans le menu, comme sur console. Échap revient en arrière.
  $("accueil").addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && $("commencer").hidden) return ouvrirAccueil($("menu").hidden ? "menu" : "commencer");
    const pas = { ArrowDown: 1, ArrowUp: -1 }[ev.key], l = [...$("menu").querySelectorAll("button:not([hidden])")];
    if (!pas || $("menu").hidden) return;
    ev.preventDefault();
    l[(l.indexOf(document.activeElement) + pas + l.length) % l.length].focus();
  });

  $("suivant").addEventListener("click", finirLecture);
  $("passerTout").addEventListener("click", () => reglerRapide(true));
  $("rapide").addEventListener("click", () => reglerRapide(!rapide));
  reglerRapide(rapide);

  // Menu et forfait, accessibles pendant la partie et pendant une réponse.
  document.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-accueil]")) ouvrirAccueil("menu");
    if (ev.target.closest("[data-forfait]") && !fini() && !$("forfait").open) $("forfait").showModal();
  });
  $("abandonner").addEventListener("click", () => {
    $("forfait").close();
    if (fini()) return;
    // Tout ce qui était en cours s'arrête : la partie change de numéro.
    arreter();
    if ($("cartes").open) $("cartes").close();
    if (reseau) { reseau.parti = true; reseau.partir(); }
    noter(MOI, "Tu abandonnes.");
    e = Regles.abandonner(e, MOI).etat;
    if (!compte) compter();
    sauver(); suite("");
  });

  Ecran.reseau = Reseau;

  // Après un rechargement, la chaîne en attente se relit dans l'état.
  function reprendreChaine() { e.pile.forEach((maillon, i) => ajouterMaillon({ i, maillon }, e)); }

  function demarrer(d) {
    const lire = (cle) => { try { return JSON.parse(localStorage.getItem(cle)); } catch { return null; } };
    gagnes = Serie.lire(d && "gagnes" in d ? d : lire(CLE_SERIE));
    chargerDecks((d && d.atelier) || lire(CLE_DECKS) || lire(ANCIENS_DECKS));
    const s = d && d.version === 6 ? d : lire(CLE);
    if (s && s.version === 6 && s.e) { e = s.e; bilan = s.bilan; compte = s.compte; journal = s.journal || []; defi = Serie.COMBATS[s.defi] ? s.defi : null; tirage = Decks.TIRAGES[s.tirage] ? s.tirage : null; enCours = defi === null || defi <= gagnes; if (fini() && !compte) { compter(); sauver(); } reprendreChaine(); dessiner(); return ouvrirAccueil(); }
    // Anciennes règles : la partie ne se convertit pas, le bilan est gardé.
    const vieux = [d, ...ANCIENNES.map(lire)].find((x) => x && x.bilan);
    if (vieux) bilan = vieux.bilan;
    // Une table toute prête derrière l'accueil ; la vraie partie se crée en la lançant.
    e = nouveau(2);
    dessiner(); ouvrirAccueil();
  }
  const chaud = window.claude && window.claude.hot;
  if (chaud && chaud.snapshot) chaud.snapshot(etatPage);
  if (chaud && chaud.ready) chaud.ready(demarrer); else demarrer(chaud && chaud.data);
}
