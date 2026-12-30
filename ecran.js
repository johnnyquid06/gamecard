// Affichage et saisie. Aucune règle ici : tout passe par Regles.actionsPossibles et Regles.appliquer.
{
  const $ = (id) => document.getElementById(id);
  const MOI = 0, CLE = "duel-cartes-v6", ANCIENNES = ["duel-cartes-v5", "duel-cartes-v4", "duel-cartes-v3", "duel-cartes-v2", "duel-cartes-v1"];
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Toute attente s'écourte en touchant l'écran.
  let sauter = null, reprendre = null;
  const attendre = async (ms) => {
    await new Promise((r) => { const m = setTimeout(r, ms); sauter = () => { clearTimeout(m); r(); }; });
    // Le jeu attend tant que le joueur lit une carte ou le journal, hésite à abandonner, ou se trouve au menu.
    for (;;) {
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
    await new Promise((r) => (valider = r));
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
  const RYTHME = { reponse: 60, bot: 200, message: 650, carte: 750, magie: 1100, maillon: 650, revelation: 850, action: 150, finTour: 450 };
  // choix : { src, opt?, cible?, carte? }, rempli étape par étape. src : "m3" carte en main, "u5" unité, "p7" magie posée.
  // chaine : les maillons à montrer. passeTour : numéro du tour pendant lequel le joueur ne veut plus répondre.
  let e, choix = null, occupe = false, partie = 0, bilan = { v: 0, d: 0 }, compte = false, chaine = [], passeTour = null, journal = [], change = 0;

  // Les decks du joueur. Incomplet, un deck est complété au hasard ; injouable, il est remplacé par un deck au hasard.
  // joue : le deck choisi pour jouer. edite : celui ouvert dans l'atelier. bots : "decks" (ceux prêtés) ou "hasard".
  const CLE_DECKS = "duel-decks-v2", ANCIENS_DECKS = "duel-decks-v1";
  let atelier = { joue: "base-attaque", edite: null, bots: "decks", nb: 2, decks: Decks.modeles() }, filtre = "tout", groupe = "type", enCours = false, lance = false;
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
    const decks = a.decks.filter((d) => d && d.id && Decks.FORMATS[d.format]).map((d) => ({ id: String(d.id), nom: nettoyerNom(d.nom), format: d.format, bots: !!d.bots, cartes: propre(d.cartes) }));
    if (decks.length) atelier = { joue: a.joue, edite: null, bots: a.bots === "hasard" ? "hasard" : "decks", nb: [2, 3, 4].includes(a.nb) ? a.nb : 2, decks };
  };
  const deckJoue = () => atelier.decks.find((d) => d.id === atelier.joue) || atelier.decks[0];
  const deckEdite = () => atelier.decks.find((d) => d.id === atelier.edite);
  const garderDecks = () => { try { localStorage.setItem(CLE_DECKS, JSON.stringify(atelier)); } catch {} };
  const nouveau = (nb) => {
    const { format, cartes } = deckJoue(), d = Decks.completer(cartes, format), mien = Decks.problemes(d, format).length ? Decks.completer({}, format) : d;
    return Regles.nouvellePartie(Math.floor(Math.random() * 2 ** 31), Math.floor(Math.random() * nb), nb,
      [mien, ...Decks.pourBots(atelier.bots === "decks" ? atelier.decks : [], format, nb - 1)].map(Decks.liste));
  };
  const etatPage = () => ({ version: 6, e, bilan, compte, journal, atelier });
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etatPage())); } catch {} }
  const possibles = () => (occupe ? [] : Regles.actionsPossibles(e, MOI));
  const dire = (t) => { $("info").innerHTML = `<span>${lier(t)}</span>`; $("info").classList.toggle("long", t.length > 125); };
  // Chaque nom de carte d'un texte devient un bouton qui montre la carte. « touche Stop » parle du bouton, pas de la carte.
  const IDS = Object.fromEntries(Object.entries(CARTES).map(([id, c]) => [c.nom, id]));
  const NOMS = new RegExp(`(?<![\\p{L}])(?<!touche )(${Object.keys(IDS).sort((a, b) => b.length - a.length).join("|")})(?![\\p{L}])`, "gu");
  const lier = (t) => t.replace(NOMS, (nom) => `<button type="button" class="nom" data-voir="${IDS[nom]}">${nom}</button>`);
  const noter = (j, t) => { if (t) { journal.push({ tour: e.tour, j, t }); journal = journal.slice(-80); } };
  const fini = () => e.gagnant !== null || e.joueurs[MOI].elimine;
  const nomJoueur = (j) => (j === MOI ? "Toi" : e.joueurs.length === 2 ? "Bot" : "Bot " + j);
  const leJoueur = (j) => (e.joueurs.length === 2 ? "Le bot" : nomJoueur(j));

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
    return { jouer: "Jouer", poser: "Poser face cachée", activer: "Activer", attaquer: "Attaquer" }[a.type];
  }

  const unite = (c) => Briques.TYPES[c.type].unite;
  const detail = (c) => Briques.texte(c) || "Sans effet.";
  // Le même texte, vu depuis le joueur j : « tes unités » d'un bot devient « ses unités ».
  const detailDe = (j, c) => (j === MOI ? detail(c) : detail(c).replace(/\btes\b/g, "ses").replace(/\bton\b/g, "son").replace(/\bta\b/g, "sa").replace(/\bte permet\b/g, "lui permet").replace("si tu as", "s'il a").replace("Si tu as", "S'il a").replace("et toi aucune", "et lui aucune"));
  // Nom d'une cible tel que le joueur a le droit de le connaître.
  function nomCible(c, etat = e) {
    if (typeof c === "string") return +c.slice(1) === MOI ? "ton héros" : e.joueurs.length === 2 ? "le héros du bot" : "le héros de " + nomJoueur(+c.slice(1));
    const v = Regles.vuePour(etat, MOI), u = Regles.chercher(v, c), m = Regles.chercher(v, c, "magies"), r = u || m;
    if (!r) return "une carte disparue";
    const de = r.j === MOI ? " (toi)" : e.joueurs.length === 2 ? " (bot)" : ` (${nomJoueur(r.j)})`;
    return (r.u.carte === "?" ? (u ? "une unité cachée" : "une magie posée") : CARTES[r.u.carte].nom) + de;
  }
  const nomUnite = (uid) => nomCible(uid).replace(/ \(.*\)$/, "");
  // Famille d'une carte : "monstre" ou "sort". Elle décide de la couleur et de la forme partout à l'écran.
  const famille = (c) => (unite(c) ? "monstre" : "sort");
  const nomType = (c) => ({ normale: "Unité", speciale: "Unité spéciale", magie: "Magie" }[c.type] || "Magie " + Briques.TYPES[c.type].nom.toLowerCase());
  $("dessins").innerHTML = Object.entries(ICONES).map(([k, d]) => `<symbol id="i-${k}" viewBox="0 0 512 512">${d}</symbol>`).join("");
  const dessin = (k, dos) => `<svg class="dessin" aria-hidden="true"><use href="#i-${ICONES[k] ? k : dos}"/></svg>`;
  const image = (c) => dessin(Object.keys(CARTES).find((k) => CARTES[k] === c), unite(c) ? "dosUnite" : "dosMagie");
  const statsHtml = (atk, def, milieu = "") => `<span class="a">${dessin("atk")}${atk}</span>${milieu}<span class="v">${dessin("def")}${def}</span>`;
  // Vague magique sur le terrain : dorée si l'effet de l'unité peut encore agir, grise s'il est passé.
  const vague = (c, u) => (Briques.aEffet(c) ? `<svg class="effet ${Briques.effetActif(c, u) ? "" : "passe"}" aria-hidden="true"><use href="#i-vague"/></svg>` : "");
  const carteHtml = (c, j = MOI) => `<span class="haut">${c.nom}</span><span class="art">${image(c)}</span><span class="sorte"><span class="genre ${c.type}">${nomType(c)}</span>${c.niveau ? `Niv. ${c.niveau}` : ""}</span><p${detail(c).length > 70 ? ` class="long"` : ""}>${detailDe(j, c)}</p>` +
    (unite(c) ? `<span class="stats">${statsHtml(c.atk, c.def)}</span>` : "");

  function barreHtml(vue, n, viser, enJeu) {
    const j = vue.joueurs[n], pv = Math.max(0, j.pv);
    const magies = j.magies.map((m) => {
      const c = CARTES[m.carte], src = "p" + m.uid;
      const cl = ["pose", !c && "dos", m.visible && "visible", choix && choix.src === src ? "choisie" : viser.has(src) ? "cible" : n === MOI && !choix && actionsDe(src).length ? "active" : ""].filter(Boolean).join(" ");
      return `<button type="button" class="${cl}" data-k="${src}" aria-label="${c ? c.nom + (m.visible ? ", active" : ", posée") + (m.reste ? `, ${m.reste} tour${m.reste > 1 ? "s" : ""}` : "") : "Magie posée"}">${c ? image(c) + `<span>${c.nom}${m.reste ? ` (${m.reste})` : ""}</span>` : dessin("dosMagie")}</button>`;
    }).join("");
    const infos = (j.elimine ? "Éliminé" : `Main ${j.main.length}, pioche ${j.deck.length}`) +
      `<button type="button" class="tombe" data-c="${n}">Cimetière ${j.cimetiere.length}</button>`;
    return `<button type="button" class="heros ${viser.has("h" + n) ? "cible" : enJeu.has("h" + n) ? "evenement" : ""} ${j.pv <= 5 ? "danger" : ""}" data-k="h${n}" aria-label="${nomJoueur(n)}, ${pv} PV">${nomJoueur(n)} <b>${pv}</b> PV</button><span class="poses">${magies}</span><span class="stock">${infos}</span>`;
  }

  // Résultat d'une attaque, calculé avec ce que le joueur a le droit de voir.
  function prevoir(a) {
    const b = typeof a.cible === "string" ? null : Regles.chercher(e, a.cible);
    if (b && b.u.cachee && b.j !== MOI) return "Inconnu";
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
      const etat = [u.cachee && "Cachée", c && c.bouclier && !u.brise && "Bouclier", u.mode === "def" ? "Défense" : "Attaque", u.reste && `${u.reste} tour${u.reste > 1 ? "s" : ""}`].filter(Boolean).join(", ");
      const porte = equipements.filter((m) => m.porteur === u.uid).map((m) => CARTES[m.carte].nom).join(", ");
      return `<button type="button" class="${cl}" data-k="${src}" aria-label="${c ? c.nom : "Unité inconnue"}, ${etat}${c ? `, attaque ${u.atk}, défense ${u.def}, ${!Briques.aEffet(c) ? "sans effet" : Briques.effetActif(c, u) ? "effet actif" : "effet passé"}` : ""}${porte ? `, équipée : ${porte}` : ""}"><strong>${c ? c.nom : "Cachée"}</strong>${c ? image(c) : dessin("dosUnite")}${prevision.has(src) ? `<em class="prevoir">${prevision.get(src)}</em>` : ""}<small>${c ? etat.replace(/^Attaque(, )?/, "") : u.mode === "def" ? "Défense" : "Attaque"}${porte ? `<span class="portee">${porte}</span>` : ""}</small><span class="stats">${c ? statsHtml(u.atk, u.def, vague(c, u)) : ""}</span></button>`;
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
    $("adversaires").innerHTML = e.joueurs.map((j, n) => (n === MOI ? "" :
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
    bouton.textContent = e.actif !== MOI ? `Tour ${e.joueurs.length === 2 ? "du bot" : "de " + nomJoueur(e.actif)}` : vers === "battle" ? "Battle" : "Stop";
    bouton.disabled = !pos.some((a) => a.type === vers);
    document.querySelector("#commandes [data-forfait]").disabled = fini();
    bouton.classList.toggle("pret", !bouton.disabled && rien);
    [...$("phases").children].forEach((x, i) => x.classList.toggle("ici", i === (e.phase === "battle" ? 2 : 1)));
    if (focus) { const el = document.querySelector(`[data-k="${focus}"]`); if (el) el.focus({ preventScroll: true }); }
  }

  // Passer en Battle servirait-il à quelque chose ?
  const peutAttaquer = () => Regles.actionsPossibles(Regles.appliquer(e, MOI, { type: "battle" }).etat, MOI).some((a) => a.type === "attaquer");

  // Écran de chaîne : les maillons dans l'ordre où ils ont été joués, et leur sort pendant la résolution.
  const VERBES = { attaque: "attaque avec", invocation: "invoque", magie: "joue" }, VERBES_TOI = { attaque: "attaques avec", invocation: "invoques", magie: "joues" };
  const ajouterMaillon = (x, etat) => {
    const c = CARTES[x.maillon.carte], m = x.maillon;
    if (x.i === 0) chaine = [];
    chaine.push({
      j: m.j, t: m.t, c, sort: "",
      titre: `${m.j === MOI ? "Tu " + VERBES_TOI[m.t] : leJoueur(m.j) + " " + VERBES[m.t]} ${c.nom}${m.cible !== undefined ? ", cible : " + nomCible(m.cible, m.t === "invocation" ? etat : e) : ""}${m.choisie ? ", choix : " + (m.cachee && m.j !== MOI ? "une unité cachée" : nomChoix(m.choisie)) : ""}`,
      texte: m.t === "attaque" ? "" : (unite(c) ? `Attaque ${c.atk}, défense ${c.def}. ` : "") + detailDe(m.j, c),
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
  }

  // L'effet d'une réponse, sans rappeler l'évènement qui vient d'arriver.
  const effetSeul = (c) => detail(c).replace(/Quand un adversaire[^:]*: (.)/, (_, x) => x.toUpperCase());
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
    if (!calme) $("vitrine").firstChild.animate([{ transform: "scale(.7) rotateY(80deg)", opacity: 0 }, { transform: "scale(1.25)", opacity: 1 }], { duration: 200, easing: "ease-out" });
    await (aLire ? lire : attendre)(ms);
    $("vitrine").classList.remove("vu");
  }

  const rects = () => new Map([...document.querySelectorAll("#jeu [data-k]")].map((el) => [el.dataset.k, el.getBoundingClientRect()]));
  const poser = (el, r) => { Object.assign(el.style, { left: r.x + "px", top: r.y + "px", width: r.width + "px", height: r.height + "px" }); $("effets").append(el); return el; };
  // Chaque élément glisse de son ancienne place vers la nouvelle ; une carte jouée part de la main ou du héros adverse.
  function animer(avant, evenements, depart) {
    if (calme) return;
    const glisser = (el, de, duree) => {
      const r = el.getBoundingClientRect(), x = de.x + de.width / 2 - r.x - r.width / 2, y = de.y + de.height / 2 - r.y - r.height / 2;
      if (Math.abs(x) + Math.abs(y) > 2) el.animate([{ transform: `translate(${x}px,${y}px) scale(${Math.min(1, de.width / r.width)})` }, { transform: "none" }], { duration: duree, easing: "cubic-bezier(.2,.8,.3,1)" });
    };
    document.querySelectorAll("#jeu [data-k^=u],#jeu [data-k^=p]").forEach((el) => {
      const de = avant.get(el.dataset.k), j = Regles.chercher(e, +el.dataset.k.slice(1), el.dataset.k[0] === "u" ? "plateau" : "magies").j;
      glisser(el, de || (j === MOI && depart) || document.querySelector(`[data-k=h${j}]`).getBoundingClientRect(), de ? 200 : 320);
    });
    const main = $("main").children, n = Math.min(main.length, evenements.filter((x) => x.t === "pioche" && x.j === MOI).length);
    for (let i = main.length - n; i < main.length; i++) main[i].animate([{ transform: "translateY(-50px) rotate(6deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, delay: 90 * (i - main.length + n), fill: "backwards", easing: "ease-out" });
    evenements.forEach((x) => {
      if (x.t === "flip" || x.t === "revele") { const el = element(x.j, x.uid); if (el) el.animate([{ transform: "rotateY(90deg)" }, { transform: "none" }], { duration: 260 }); }
      if (x.t === "degats" || x.t === "soin") { const el = element(x.j, "heros"); if (el) el.animate(x.t === "soin" ? [{ background: "#2fae8f" }, {}] : [{ transform: "none", background: "#c9341f" }, { transform: "translateX(-7px)" }, { transform: "translateX(7px)" }, { transform: "translateX(-4px)" }, { transform: "none" }], { duration: 360 }); }
    });
    if (evenements.some((x) => x.t === "degats" && x.n >= 4)) $("jeu").animate([{ transform: "none" }, { transform: "translate(5px,-4px)" }, { transform: "translate(-5px,3px)" }, { transform: "none" }], { duration: 220 });
  }
  // Les unités détruites se brisent à l'endroit où elles étaient.
  const briser = (l) => l.forEach(({ el, r }) => {
    poser(el, r).animate([{ transform: "none", filter: "brightness(2.2)" }, { transform: "scale(1.08)", filter: "brightness(1)", offset: 0.3 }, { transform: "scale(.3) rotate(14deg)", opacity: 0 }], { duration: 420, easing: "ease-in", fill: "forwards" });
    setTimeout(() => el.remove(), 420);
  });
  // Éclat jaune sur une unité qui vient d'arriver en invocation spéciale, une fois posée.
  function eclairer(avant) {
    if (calme) return;
    document.querySelectorAll("#jeu .unite").forEach((el) => {
      if (avant.has(el.dataset.k) || (CARTES[(Regles.chercher(e, +el.dataset.k.slice(1)) || { u: {} }).u.carte] || {}).jeton) return;
      const halo = document.createElement("div");
      halo.className = "halo";
      poser(halo, el.getBoundingClientRect()).animate([{ opacity: 0, transform: "scale(.9)" }, { opacity: 1, transform: "scale(1.04)", offset: 0.25 }, { opacity: 1, transform: "scale(1.06)", offset: 0.55 }, { opacity: 0, transform: "scale(1.45)" }], { duration: 950, delay: 260, fill: "both", easing: "ease-out" }).finished.then(() => halo.remove());
    });
  }
  function annoncerTour(j) {
    if (calme || fini()) return;
    const b = document.createElement("div");
    b.className = "tour" + (j === MOI ? " moi" : "");
    b.textContent = j === MOI ? "À toi" : nomJoueur(j);
    $("effets").append(b);
    b.animate([{ transform: "translateX(-60%)", opacity: 0 }, { transform: "none", opacity: 1, offset: 0.25 }, { transform: "none", opacity: 1, offset: 0.7 }, { transform: "translateX(60%)", opacity: 0 }], { duration: 700, fill: "forwards" });
    setTimeout(() => b.remove(), 700);
  }

  // Applique une action, puis montre ses effets.
  async function jouer(n, action) {
    const jeton = partie, { etat, evenements } = Regles.appliquer(e, n, action);
    const un = (t) => evenements.find((x) => x.t === t);
    // dit : la dernière phrase, à relire avec le résultat si aucune fenêtre ne l'a déjà montrée.
    let dit = "";
    const conter = (t) => { dit = t; dire(t); noter(n, t); };
    const enMain = n === MOI && action.index !== undefined && document.querySelector(`[data-k=m${action.index}]`), depart = enMain && enMain.getBoundingClientRect();
    occupe = true;
    choix = null;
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
      else if (action.type === "position") conter(`${qui} change la position : ${nomUnite(action.uid)}.`);
      if (c || action.type === "battle") dit = "";
      if (c && unite(c)) await montrer(n, c, RYTHME.carte, agitA(c, "arrivee"), action.speciale);
      if (jeton !== partie) return;
    } else {
      const joue = un("jouer");
      if (joue) noter(n, `Tu ${action.type === "repondre" ? "réponds avec" : unite(CARTES[joue.carte]) ? "invoques" : "joues"} ${CARTES[joue.carte].nom}.`);
      else if (un("cachee")) noter(n, "Tu poses une unité cachée.");
      else if (un("pose")) noter(n, "Tu poses une magie.");
    }
    let annule = null;
    for (const suite of suites) {
      suite.filter((x) => x.t === "empile").forEach((x) => ajouterMaillon(x, etat));
      const visible = chaine.some((m) => m.t === "magie") && (chaine.length > 1 || chaine[0].j !== MOI), sorts = suite.filter((x) => x.t === "resout");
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
    if (assaut) conter(`${nomUnite(assaut.uid)} attaque ${nomCible(assaut.cible === "heros" ? "h" + assaut.k : assaut.cible)}.`);
    for (const f of evenements.filter((x) => x.t === "flip")) {
      if (f.j !== MOI) { dire(`Révélée : ${CARTES[f.carte].nom}. ${detailDe(f.j, CARTES[f.carte])}`); await montrer(f.j, CARTES[f.carte], RYTHME.revelation, agitA(CARTES[f.carte], "flip", ...(assaut && assaut.cible === f.uid ? ["flipAttaque"] : []))); }
      if (jeton !== partie) return;
      if ((CARTES[f.carte].effets || []).some((x) => x.quand === "flip" || (x.quand === "flipAttaque" && assaut && assaut.cible === f.uid))) texte.push(`Flip de ${CARTES[f.carte].nom}.`);
    }
    if (assaut) {
      const a = element(assaut.j, assaut.uid), b = element(assaut.k, assaut.cible);
      if (!calme && a && b) {
        const p = a.getBoundingClientRect(), q = b.getBoundingClientRect();
        a.style.zIndex = 2; a.style.position = "relative";
        const x = q.x + q.width / 2 - p.x - p.width / 2, y = q.y + q.height / 2 - p.y - p.height / 2;
        a.animate([{ transform: "none" }, { transform: `translate(${x * 0.8}px,${y * 0.8}px)` }, { transform: "none" }], { duration: 440, easing: "ease-in" });
        await attendre(220);
      } else await attendre(300);
      if (jeton !== partie) return;
    }
    // Position relevée avant le rendu : une unité détruite disparaît du plateau.
    const bulles = evenements.map((x) => {
      const el = x.t === "mort" ? element(x.j, x.uid) : x.n && x.cible !== undefined ? element(x.j, x.cible) : null;
      return el && { r: el.getBoundingClientRect(), mort: x.t === "mort", t: x.t === "mort" ? "Cimetière" : (x.t === "degats" ? "-" + x.n : x.n > 0 ? "+" + x.n : "" + x.n), bien: x.t === "soin" || (x.t === "bonus" && x.n > 0) };
    }).filter(Boolean);
    const avant = rects(), brises = calme ? [] : evenements.filter((x) => x.t === "mort").map((x) => { const el = element(x.j, x.uid); return el && { el: el.cloneNode(true), r: el.getBoundingClientRect() }; }).filter(Boolean);
    brises.forEach(({ el }) => { delete el.dataset.k; });
    const noms = (t) => evenements.filter((x) => x.t === t).map((x) => CARTES[x.carte].nom);
    e = etat;
    if (fini() && !compte) { compte = true; bilan[e.gagnant === MOI ? "v" : "d"]++; }
    dessiner();
    // Avant l'animation : pendant qu'elle glisse, la carte n'est pas encore à sa place.
    if (action.speciale || un("invoque")) eclairer(avant);
    animer(avant, evenements, depart);
    briser(brises);
    const tour = evenements.filter((x) => x.t === "tour").pop();
    if (tour) annoncerTour(tour.j);
    bulles.forEach(({ r, t, bien, mort }) => {
      const b = document.createElement("b");
      b.textContent = t;
      b.className = mort ? "mort" : bien ? "bien" : "";
      b.style.left = r.x + r.width / 2 + "px"; b.style.top = r.y + r.height / 2 + "px";
      $("effets").append(b);
      if (!calme) b.animate([{ transform: "scale(.5)" }, { transform: "scale(1.1)", offset: 0.2 }, { transform: "none", opacity: 1, offset: 0.7 }, { transform: "translateY(-20px)", opacity: 0 }], { duration: 1150, fill: "forwards" });
      setTimeout(() => b.remove(), 1150);
    });
    const morts = noms("mort"), magies = noms("magiePerdue"), perdue = evenements.find((x) => x.t === "perdue" && x.j === MOI);
    evenements.filter((x) => x.t === "controle").forEach((x) => texte.push(`${x.j === MOI ? "Tu prends" : leJoueur(x.j) + " prend"} le contrôle de ${CARTES[x.carte].nom}.`));
    evenements.forEach((x) => {
      if (x.t === "survie") texte.push(`${x.j === MOI ? "Tu reviens" : leJoueur(x.j) + " revient"} à 1 PV grâce à ${CARTES[x.carte].nom}.`);
      if (x.t === "retour") texte.push(`${CARTES[x.carte].nom} revient en main.`);
      if (x.t === "sauve") texte.push(`${CARTES[x.carte].nom} échappe à la destruction.`);
      if (x.t === "jeton") texte.push(`${CARTES[x.carte].nom} arrive en jeu.`);
      if (x.t === "revele") texte.push(`Révélée : ${CARTES[x.carte].nom}.`);
      if (x.t === "defausse") texte.push(`${x.j === MOI ? "Tu défausses" : leJoueur(x.j) + " défausse"} ${x.n} carte${x.n > 1 ? "s" : ""}.`);
      if (x.t === "stop") texte.push(`${x.j === MOI ? "Ton tour" : "Son tour"} s'arrête.`);
      if (x.t === "echange") texte.push(`${x.zone === "main" ? "Mains" : "Pioches"} échangées : ${nomJoueur(x.j)} et ${nomJoueur(x.avec)}.`);
      if (x.t === "invoque") texte.push(`${CARTES[x.carte].nom} arrive en jeu.`);
    });
    if (annule) texte.push(annule.t === "attaque" ? "Attaque annulée." : "Magie annulée.");
    if (morts.length) texte.push(`Détruit : ${morts.join(", ")}.`);
    if (magies.length) texte.push(`Magie perdue : ${magies.join(", ")}.`);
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

  function suite(message, passe) {
    if (fini()) {
      occupe = false; dessiner();
      const g = e.gagnant === MOI, reste = e.joueurs.filter((j) => !j.elimine).length;
      dire(g ? "Victoire." : "Défaite.");
      $("titreFin").textContent = g ? "Victoire" : "Défaite";
      $("bilan").textContent = `${e.joueurs.length > 2 && !g ? `Tu finis ${reste + 1}e sur ${e.joueurs.length}. ` : ""}Partie finie au tour ${Math.ceil(e.tour / e.joueurs.length)}. Bilan : ${bilan.v} victoire${bilan.v > 1 ? "s" : ""}, ${bilan.d} défaite${bilan.d > 1 ? "s" : ""}.`;
      if (!$("resultat").open) $("resultat").showModal();
      return;
    }
    const qui = Regles.aQui(e), jeton = partie;
    if (qui !== MOI) {
      const repond = e.attente !== null;
      occupe = true; dessiner(); dire(message || (repond ? "" : `${leJoueur(qui)} réfléchit.`));
      (message && !repond ? (passe ? attendre : lire)(RYTHME.message) : attendre(repond ? RYTHME.reponse : RYTHME.bot)).then(() => { if (jeton === partie) jouer(qui, Bot.choisir(Regles.vuePour(e, qui), qui)); });
      return;
    }
    if (e.attente === MOI) {
      if (passeTour === e.tour) return void jouer(MOI, { type: "passer" });
      occupe = false; dessiner(); dire("À toi de répondre, ou de laisser passer.");
      return demanderReponse();
    }
    // Plus aucune attaque : le tour se termine seul.
    if (e.phase === "battle" && !Regles.actionsPossibles(e, MOI).some((a) => a.type === "attaquer")) {
      occupe = true; dessiner(); dire(message || "Plus d'attaque possible.");
      (message && !passe ? lire : attendre)(message ? RYTHME.message : RYTHME.finTour).then(() => { if (jeton === partie) jouer(MOI, { type: "fin" }); });
      return;
    }
    occupe = false; dessiner();
    const pret = $("avance").classList.contains("pret");
    const aide = e.phase === "battle" ? "Choisis une unité, puis sa cible." : !pret ? "Joue tes cartes entourées de jaune." : $("avance").dataset.vers === "battle" ? "Passe en Battle pour attaquer." : e.tour === 1 ? "Pas de Battle au premier tour : touche Stop." : "Plus rien à jouer : touche Stop.";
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

  const RAISONS = { tour: "pas maintenant.", phase: "seulement en Strat.", plein: "ton plateau est plein.", normale: "déjà 1 invocation normale ce tour.", condition: "condition non remplie.", speciale: "condition non remplie, et déjà 1 invocation normale ce tour.", cible: "aucune cible possible.", prix: "pas assez de PV pour payer.", reponse: "à poser, ou à jouer en réponse.", zone: "déjà 3 magies sur ta table.", survie: "elle agit seule, garde-la en main." };
  function toucher(k) {
    if (fini()) return;
    // Hors de son tour, le joueur peut toujours relire ses propres cartes face cachée.
    if (occupe) {
      const r = "up".includes(k[0]) && Regles.chercher(e, +k.slice(1), k[0] === "p" ? "magies" : "plateau");
      if (r && r.j === MOI && (r.u.cachee || (k[0] === "p" && !r.u.visible))) voir(r.u.carte);
      return;
    }
    // Pendant une réponse, toucher la table désigne la cible, ou montre une carte connue.
    if (e.attente === MOI) {
      const but = cibles().find((a) => k === cleCible(a.cible));
      if (but) return decider(but.cible);
      const r = k[0] === "m" ? { u: { carte: e.joueurs[MOI].main[+k.slice(1)] } } : k[0] !== "h" && Regles.chercher(Regles.vuePour(e, MOI), +k.slice(1), k[0] === "p" ? "magies" : "plateau");
      if (r && CARTES[r.u.carte]) voir(r.u.carte);
      return;
    }
    const n = +k.slice(1), vise = cibles().find((a) => k === cleCible(a.cible));
    if (vise) return decider(vise.cible);
    if (k[0] === "h") return;
    if (k[0] !== "m") {
      const r = Regles.chercher(Regles.vuePour(e, MOI), n, k[0] === "p" ? "magies" : "plateau");
      if (r.j !== MOI || r.u.visible) return dire(r.u.carte === "?" ? (k[0] === "p" ? "Magie posée : inconnue tant qu'elle n'est pas jouée." : "Unité cachée : attaque-la pour la révéler.") : `${CARTES[r.u.carte].nom}. ${detail(CARTES[r.u.carte])}`);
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

  function voir(id) {
    const c = CARTES[id];
    $("ficheCarte").innerHTML = `<div class="carte ${famille(c)}">${carteHtml(c)}</div>${REPLIQUES[id] ? `<p class="replique">« ${REPLIQUES[id]} »</p>` : ""}`;
    if (!$("fiche").open) $("fiche").showModal();
  }
  document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-voir]"); if (b) voir(b.dataset.voir); });
  // Toucher à côté de la carte la ferme.
  $("fiche").addEventListener("click", (ev) => { if (ev.target === $("fiche")) $("fiche").close(); });

  function ouvrirRegles() { $("regles").showModal(); $("regles").scrollTop = 0; }

  function recommencer(nb) {
    partie++; choix = null; occupe = false; compte = false; chaine = []; passeTour = null; journal = [];
    finirLecture();
    $("chaine").hidden = true;
    $("vitrine").classList.remove("vu");
    ["resultat", "regles", "cimetiere", "cartes", "journal", "atelier", "decks", "forfait", "fiche"].forEach((d) => $(d).open && $(d).close());
    e = nouveau(nb); enCours = lance = true; cacherAccueil(); $("main").scrollLeft = 0; sauver(); suite("");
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
  document.addEventListener("pointerdown", (ev) => { if (occupe && sauter && !ev.target.closest("[data-voir],#plateau0 .cachee,#barre0 .pose:not(.visible)")) sauter(); });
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
  $("rejouer").addEventListener("click", () => recommencer(e.joueurs.length));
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
  const TYPES = Object.keys(Briques.TYPES).sort((a, b) => !!Briques.TYPES[b].unite - !!Briques.TYPES[a].unite || (a === "survie") - (b === "survie"));
  const GROUPES = {
    type: { cles: TYPES, cle: (id) => CARTES[id].type, titre: (k) => ({ normale: "Unités normales", speciale: "Unités spéciales", magie: "Magies simples", reponse: "Réponses", continue: "Magies continues", equipement: "Équipements", survie: "Passives" }[k]) },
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
  $("regleDeck").textContent = "Deck : " + Object.values(Decks.FORMATS).map((f) => `${f.nom}, ${f.min} à ${f.max} cartes, ${f.copies} exemplaires maximum${f.budget ? `, budget de ${f.budget} points` : ", sans budget"}`).join(". ") + ". Une unité coûte son niveau, une magie de 1 à 8 points.";
  // trier : refait aussi la liste visible. Sans lui, une carte retirée reste à l'écran, pour pouvoir la remettre.
  function montrerAtelier(trier) {
    const { format, cartes: d } = deckEdite(), f = Decks.FORMATS[format], b = Decks.bilan(d), p = Decks.problemes(d, format), trouvees = trier && new Set(Decks.chercher($("recherche").value));
    const jauge = (nom, v, max, trop) => `<div class="jauge ${v > trop ? "trop" : ""}"><span>${nom} <b>${v}</b> / ${max}</span><i style="width:${Math.min(100, (100 * v) / trop)}%"></i></div>`;
    $("compte").innerHTML = jauge("Cartes", b.cartes, `${f.min} à ${f.max}`, f.max) + (f.budget ? jauge("Points", b.cout, f.budget, f.budget) : "") +
      `<p>${b.unites} unité${b.unites > 1 ? "s" : ""}, ${b.magies} magie${b.magies > 1 ? "s" : ""}, ${f.copies} exemplaires max. <b class="${p.length ? "" : "pret"}">${p.join(", ") || "Prêt à jouer"}.</b></p>`;
    LIGNES.forEach((l) => {
      const n = d[l.id] || 0;
      l.n.textContent = n;
      l.el.classList.toggle("pris", n > 0);
      l.moins.disabled = !n;
      l.plus.disabled = n >= f.copies || b.cartes >= f.max;
      l.cout.textContent = Decks.estUnite(l.id) ? `Niv. ${Decks.cout(l.id)}` : `${Decks.cout(l.id)} pt${Decks.cout(l.id) > 1 ? "s" : ""}`;
      if (trier) l.el.hidden = !(trouvees.has(l.id) && { tout: true, unites: Decks.estUnite(l.id), magies: !Decks.estUnite(l.id), deck: n > 0 }[filtre]);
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
  // volet : "commencer" (écran titre), "menu" ou "preparer".
  function ouvrirAccueil(volet = "commencer") {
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
    const d = deckJoue(), manque = Decks.problemes(d.cartes, d.format), prets = atelier.decks.some((x) => x.bots && x.format === d.format && !Decks.problemes(x.cartes, x.format).length);
    $("choixDeck").innerHTML = atelier.decks.map((x) => `<option value="${sur(x.id)}" ${x === d ? "selected" : ""}>${sur(x.nom)} (${Decks.FORMATS[x.format].nom})</option>`).join("");
    $("choixBots").value = atelier.bots;
    document.querySelectorAll("[data-adv]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.adv === atelier.nb - 1));
    $("avis").textContent = [manque.length && (Decks.bilan(d.cartes).cartes < Decks.FORMATS[d.format].min ? "Ton deck est incomplet : il sera complété au hasard." : `Ton deck n'est pas jouable (${manque.join(", ")}) : il sera remplacé par un deck au hasard.`),
      atelier.bots === "decks" && !prets && `Aucun deck prêté aux bots en ${Decks.FORMATS[d.format].nom} : ils joueront au hasard.`].filter(Boolean).join(" ");
  }
  $("commencer").addEventListener("click", () => ouvrirAccueil("menu"));
  $("accueil").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-menu],[data-adv]");
    if (!b) { if (!$("commencer").hidden) ouvrirAccueil("menu"); return; }
    if (b.dataset.adv) { atelier.nb = +b.dataset.adv + 1; garderDecks(); return montrerPreparer(); }
    ({
      continuer: () => { cacherAccueil(); if (!lance) { lance = true; suite(""); } },
      jeu: () => ouvrirAccueil("preparer"), retour: () => ouvrirAccueil("menu"),
      decks: () => { montrerDecks(); $("decks").showModal(); }, regles: ouvrirRegles,
    })[b.dataset.menu]();
  });
  $("choixDeck").addEventListener("change", () => { atelier.joue = $("choixDeck").value; garderDecks(); montrerPreparer(); });
  $("choixBots").addEventListener("change", () => { atelier.bots = $("choixBots").value; garderDecks(); montrerPreparer(); });
  $("preparer").addEventListener("submit", (ev) => { ev.preventDefault(); recommencer(atelier.nb); });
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
    partie++; choix = null; chaine = []; finirLecture(); $("chaine").hidden = true; $("vitrine").classList.remove("vu");
    if ($("cartes").open) $("cartes").close();
    noter(MOI, "Tu abandonnes.");
    e = Regles.abandonner(e, MOI).etat;
    if (!compte) { compte = true; bilan.d++; }
    sauver(); suite("");
  });

  // Après un rechargement, la chaîne en attente se relit dans l'état.
  function reprendreChaine() { e.pile.forEach((maillon, i) => ajouterMaillon({ i, maillon }, e)); }

  function demarrer(d) {
    const lire = (cle) => { try { return JSON.parse(localStorage.getItem(cle)); } catch { return null; } };
    chargerDecks((d && d.atelier) || lire(CLE_DECKS) || lire(ANCIENS_DECKS));
    const s = d && d.version === 6 ? d : lire(CLE);
    if (s && s.version === 6 && s.e) { e = s.e; bilan = s.bilan; compte = s.compte; journal = s.journal || []; enCours = true; reprendreChaine(); dessiner(); return ouvrirAccueil(); }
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
