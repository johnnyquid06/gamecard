// Partie entre amis : un code pour se retrouver, puis une liaison directe entre navigateurs (WebRTC, par PeerJS).
// Celui qui crée la partie garde l'arbitre (arbitre.js) chez lui ; les autres lui envoient leurs coups.
// Le service public de PeerJS ne sert qu'à se trouver. Tout ce qui arrive du réseau est vérifié avant d'être utilisé.
const Salon = (() => {
  const $ = (id) => document.getElementById(id);
  const MAX = 4, PREFIXE = "yugihess-v1-", CLE_NOM = "duel-pseudo";
  const MOTS = ["KEBAB", "GOUDA", "TONGS", "SLIP", "BIDET", "RACLETTE", "PASTIS", "MERGUEZ", "POULPE", "CORNICHON", "TRACTEUR", "MOUFLE", "BROCOLI", "CAMPING", "PATATE", "FONDUE"];
  // En millisecondes. silence : sans nouvelles pendant ce temps, un joueur est considéré comme parti.
  const DELAIS = { joindre: 20000, battement: 5000, silence: 45000 };
  const MODES = { ...Decks.FORMATS, ...Decks.TIRAGES };
  const QUITTE = "Le créateur de la partie n'est plus là. C'est lui qui arbitre : sans lui, tout s'arrête.";

  // role : null, "hote" ou "invite". joueurs (chez l'hôte) : { nom, avatar, lien, vu, deck, siege }, le premier est l'hôte, sans lien.
  // affiche : ce que tout le monde voit du salon { code, noms, avatars, mode, places, enJeu }.
  let pair = null, role = null, joueurs = [], lien = null, vuHote = 0, arbitre = null, affiche = null, essai = 0, coeur = null;

  const nettoyer = (t) => String(t || "").replace(/[^\p{L}\p{N} '-]/gu, "").trim().slice(0, 12).trim() || "Anonyme";
  const nettoyerCode = (t) => { const [, mot = "", n = ""] = String(t || "").toUpperCase().match(/([A-Z]+)[^A-Z0-9]*(\d+)/) || []; return mot && `${mot}-${n}`; };
  const monNom = () => nettoyer($("pseudo").value);
  const avatars = (l) => (Array.isArray(l) ? l.slice(0, MAX).map(Ecran.avatar.valide) : []);
  const dire = (t) => { $("etatSalon").textContent = t; };
  // Deux joueurs avec des règles ou des cartes différentes ne se comprendraient pas.
  const version = [...document.scripts].map((s) => (s.getAttribute("src") || "").match(/^(regles|briques|cartes|arbitre|salon)\.js\?v=(\w+)/)).filter(Boolean).map((m) => m[2]).join("");

  // Un message est du JSON sans aucun signe de balise : les textes reçus finissent à l'écran.
  const envoyer = (l, m) => { try { if (l && l.open) l.send(JSON.stringify(m)); } catch (err) { console.warn("Envoi :", err); } };
  function recu(brut) {
    if (typeof brut !== "string" || brut.length > 300000) return null;
    try {
      const m = JSON.parse(brut, (k, v) => { if (/[<>&"]/.test(k) || (typeof v === "string" && /[<>&"]/.test(v))) throw new Error("Texte refusé"); return v; });
      return m && typeof m === "object" ? m : null;
    } catch { return null; }
  }
  const monDeck = () => { const d = Ecran.decks().decks.find((x) => x.id === $("deckSalon").value); return d ? d.cartes : {}; };
  // Un deck reçu : seules les cartes connues comptent, puis mêmes règles que dans l'atelier.
  function deckValide(cartes, format) {
    const d = Object.fromEntries(Object.entries(cartes && typeof cartes === "object" ? cartes : {}).filter(([id, n]) => Decks.JOUABLES.includes(id) && Number.isInteger(n) && n > 0 && n <= 2));
    const complet = Decks.completer(d, format);
    return Decks.problemes(complet, format).length ? Decks.completer({}, format) : complet;
  }

  // Ferme tout. Chez l'hôte, la partie s'arrête pour tout le monde.
  function fermer(texte = "") {
    essai++;
    clearInterval(coeur);
    joueurs.forEach((j) => envoyer(j.lien, { t: "adieu" }));
    envoyer(lien, { t: "adieu" });
    if (arbitre) arbitre.fermer();
    const p = pair;
    pair = lien = arbitre = affiche = role = null; joueurs = [];
    // Laisse partir le dernier message.
    if (p) setTimeout(() => p.destroy(), 300);
    montrer(); dire(texte);
  }

  function montrer() {
    const a = affiche, hote = role === "hote";
    $("entree").hidden = !!a; $("attente").hidden = !a;
    if (!a) return;
    $("codeSalon").textContent = a.code;
    $("presents").innerHTML = Array.from({ length: Math.max(a.places, a.noms.length) }, (_, i) => `<li class="${a.noms[i] ? "" : "bot"}"><b>${i + 1}</b>${a.avatars[i] ? `<img src="${Ecran.avatar.image(a.avatars[i])}" width="48" height="48" alt="">` : ""}${a.noms[i] ? Ecran.sur(a.noms[i]) + (i ? "" : " <small>(crée la partie)</small>") : "Bot"}</li>`).join("");
    $("placesSalon").hidden = !hote;
    document.querySelectorAll("[data-places]").forEach((b) => { b.setAttribute("aria-pressed", +b.dataset.places === a.places); b.disabled = +b.dataset.places < a.noms.length; });
    document.querySelectorAll("[data-mode]").forEach((b) => { b.setAttribute("aria-pressed", b.dataset.mode === a.mode); b.disabled = !hote; });
    // Le deck choisi reste choisi tant que le format ne change pas.
    const format = Decks.FORMATS[a.mode] && a.mode, garde = $("deckSalon").value, l = Ecran.decks().decks.filter((d) => d.format === format), joue = l.find((d) => d.id === garde) || l.find((d) => d === Ecran.deckJoue()) || l[0];
    $("champDeckSalon").hidden = !format;
    $("deckSalon").innerHTML = l.map((d) => `<option value="${Ecran.sur(d.id)}" ${d === joue ? "selected" : ""}>${Ecran.sur(d.nom)}</option>`).join("") + `<option value="">Au hasard</option>`;
    $("lancerSalon").hidden = !hote; $("lancerSalon").disabled = a.enJeu;
    dire(a.enJeu ? "Une partie est en cours." : hote ? (a.noms.length < 2 ? "Donne le code à tes potes." : "Tout le monde est là ? Lance.") : "Le créateur lance la partie quand il veut.");
  }
  // L'hôte tient la liste à jour chez tout le monde.
  function publier() {
    affiche.noms = joueurs.map((j) => j.nom);
    affiche.avatars = joueurs.map((j) => j.avatar);
    affiche.places = Math.max(affiche.places, affiche.noms.length);
    affiche.enJeu = !!arbitre;
    joueurs.forEach((j) => envoyer(j.lien, { t: "salon", salon: affiche }));
    montrer();
  }

  const ERREURS = { "peer-unavailable": "Aucune partie avec ce code.", "browser-incompatible": "Ce navigateur ne sait pas se relier aux autres.", network: "Pas de réseau, ou service de mise en relation injoignable.", "server-error": "Service de mise en relation injoignable. Réessaie dans un moment." };
  const verifierPeer = () => { if (typeof Peer !== "undefined") return true; dire("Le fichier de liaison n'est pas chargé. Recharge la page."); return false; };
  // Le service de mise en relation peut couper : les liaisons déjà faites tiennent, on s'y réinscrit pour les suivants.
  const rester = (p) => p.on("disconnected", () => setTimeout(() => { if (pair === p && !p.destroyed && p.disconnected) p.reconnect(); }, 3000));

  // --- L'hôte ---
  function creer(reste = 4) {
    if (!verifierPeer()) return;
    fermer("Création de la partie...");
    const n = essai, code = MOTS[Math.floor(Math.random() * MOTS.length)] + "-" + (100 + Math.floor(Math.random() * 900)), p = (pair = new Peer(PREFIXE + code));
    p.on("open", () => {
      if (n !== essai || role) return;
      role = "hote";
      joueurs = [{ nom: monNom(), avatar: Ecran.avatar.mien(), lien: null }];
      affiche = { code, noms: [], avatars: [], mode: "normal", places: 2, enJeu: false };
      publier(); battre();
    });
    p.on("connection", accueillir);
    p.on("error", (err) => {
      if (n !== essai) return;
      console.warn("Liaison :", err.type, err);
      if (err.type === "unavailable-id" && !role && reste) return creer(reste - 1);
      // Une fois le salon ouvert, une erreur ne touche qu'un arrivant.
      if (!role) fermer(ERREURS[err.type] || "Impossible de créer la partie.");
    });
    rester(p);
  }
  function accueillir(l) {
    l.on("data", (brut) => {
      const m = recu(brut), j = joueurs.find((x) => x.lien === l);
      if (!m || role !== "hote") return;
      if (!j) {
        if (m.t !== "salut") return;
        const refus = m.version !== version ? "Vous n'avez pas la même version du jeu. Rechargez la page tous les deux." : arbitre ? "La partie a déjà commencé. Réessaie à la fin." : joueurs.length >= MAX && "La partie est complète.";
        if (refus) { envoyer(l, { t: "non", texte: refus }); return void setTimeout(() => l.close(), 500); }
        let nom = nettoyer(m.nom);
        for (let i = 2; joueurs.some((x) => x.nom === nom); i++) nom = nettoyer(m.nom).slice(0, 10) + " " + i;
        joueurs.push({ nom, avatar: Ecran.avatar.valide(m.avatar), lien: l, vu: Date.now(), deck: m.deck });
        return publier();
      }
      j.vu = Date.now();
      if (m.t === "deck") j.deck = m.deck;
      if (m.t === "avatar") { j.avatar = Ecran.avatar.valide(m.avatar); publier(); }
      if (m.t === "adieu") perdre(j);
      if (!arbitre || j.siege === undefined) return;
      if (m.t === "coup") arbitre.proposer(j.siege, m.pas, m.action);
      if (m.t === "vu") arbitre.vu(j.siege, m.pas);
      if (m.t === "forfait") { const s = j.siege; delete j.siege; arbitre.abandonner(s); }
    });
    l.on("close", () => { const j = joueurs.find((x) => x.lien === l); if (j) perdre(j); });
  }
  function perdre(j) {
    if (!joueurs.includes(j)) return;
    joueurs = joueurs.filter((x) => x !== j);
    try { j.lien.close(); } catch {}
    if (arbitre && j.siege !== undefined) arbitre.remplacer(j.siege);
    if (role === "hote") publier();
  }
  function lancer() {
    if (role !== "hote" || arbitre) return;
    const { mode, places } = affiche, nb = Math.max(2, places), tirage = Decks.TIRAGES[mode], a = Ecran.decks();
    joueurs[0].deck = monDeck();
    const decks = tirage ? Array.from({ length: nb }, () => Decks.tirer(mode)) : [...joueurs.map((j) => deckValide(j.deck, mode)), ...Decks.pourBots(a.bots === "decks" ? a.decks : [], mode, nb - joueurs.length)];
    const etat = Regles.nouvellePartie(Math.floor(Math.random() * 2 ** 31), Math.floor(Math.random() * nb), nb, decks.map(Decks.liste), [], tirage ? (tirage.budget ? "normal" : "libre") : mode);
    const noms = [...joueurs.map((j) => j.nom), ...Array.from({ length: nb - joueurs.length }, (_, i) => "Bot " + (i + 1))];
    joueurs.forEach((j, i) => (j.siege = i));
    const ici = arbitre = Arbitre.creer({
      etat, humains: joueurs.map((_, i) => i),
      envoyer: (s, m) => { const j = joueurs.find((x) => x.siege === s); if (!j) return; if (j.lien) envoyer(j.lien, m); else { const c = JSON.parse(JSON.stringify(m)); setTimeout(() => { if (ici === arbitre || !["refus", "chrono"].includes(c.t)) traiter(c); }, 0); } },
      fini: () => { if (arbitre !== ici) return; arbitre = null; joueurs.forEach((j) => delete j.siege); if (role === "hote") publier(); },
    });
    publier();
    joueurs.forEach((j, i) => { const m = { t: "depart", siege: i, noms, avatars: joueurs.map((x) => x.avatar), etat: Regles.vuePour(etat, i) }; if (j.lien) envoyer(j.lien, m); else traiter(m); });
    if (arbitre === ici) ici.demarrer();
  }

  // --- L'invité ---
  function rejoindre() {
    if (!verifierPeer()) return;
    const code = nettoyerCode($("codeSaisi").value);
    if (!code) return dire("Un code ressemble à KEBAB-421.");
    fermer("Connexion...");
    const n = essai, p = (pair = new Peer());
    const trop = setTimeout(() => { if (n === essai && !affiche) fermer("Connexion impossible. Un de vos deux réseaux bloque peut-être la liaison directe : essayez un autre wifi, ou le partage de connexion."); }, DELAIS.joindre);
    p.on("open", () => {
      if (n !== essai || lien) return;
      const l = (lien = p.connect(PREFIXE + code, { reliable: true }));
      l.on("open", () => { if (lien === l) envoyer(l, { t: "salut", nom: monNom(), avatar: Ecran.avatar.mien(), version, deck: monDeck() }); });
      l.on("data", (brut) => {
        const m = recu(brut);
        if (!m || lien !== l) return;
        vuHote = Date.now();
        if (m.t === "non") { clearTimeout(trop); return fermer(String(m.texte)); }
        if (m.t === "adieu") return perdu();
        if (m.t === "salon") {
          const s = m.salon;
          if (!s || !Array.isArray(s.noms) || !MODES[s.mode]) return;
          const premier = !affiche, change = premier || affiche.mode !== s.mode;
          clearTimeout(trop);
          role = "invite"; affiche = { code, noms: s.noms.slice(0, MAX).map(nettoyer), avatars: avatars(s.avatars), mode: s.mode, places: Math.min(MAX, +s.places || 2), enJeu: !!s.enJeu };
          montrer();
          if (premier) battre();
          if (change) envoyer(l, { t: "deck", deck: monDeck() });
          return;
        }
        traiter(m);
      });
      l.on("close", () => { if (lien === l) perdu(); });
    });
    p.on("error", (err) => {
      if (n !== essai) return;
      console.warn("Liaison :", err.type, err);
      if (!affiche) { clearTimeout(trop); fermer(ERREURS[err.type] || "Connexion impossible."); }
    });
    rester(p);
  }
  function perdu() {
    fermer("La liaison avec le créateur est coupée.");
    Ecran.reseau.coupure("Partie coupée", QUITTE);
  }

  // Messages de partie, les mêmes pour l'hôte et pour ses invités.
  function traiter(m) {
    const E = Ecran.reseau;
    if (m.t === "depart") E.debut({
      siege: m.siege, noms: m.noms.map(nettoyer), avatars: avatars(m.avatars), etat: m.etat,
      envoyer: (pas, action) => dit({ t: "coup", pas, action }), vu: (pas) => dit({ t: "vu", pas }), partir: () => dit({ t: "forfait" }),
    });
    if (m.t === "coup") E.coup(m);
    if (m.t === "chrono") E.chrono(m);
    if (m.t === "refus") E.refus(m.pas);
    if (m.t === "remplace") E.remplace(m.j);
    if (m.t === "arret") E.coupure("Partie arrêtée", "Il ne reste plus que des bots. On les laisse entre eux.");
  }
  function dit(m) {
    if (role === "invite") return envoyer(lien, m);
    if (!arbitre || joueurs[0].siege === undefined) return;
    if (m.t === "coup") arbitre.proposer(0, m.pas, m.action);
    if (m.t === "vu") arbitre.vu(0, m.pas);
    if (m.t === "forfait") { delete joueurs[0].siege; arbitre.abandonner(0); }
  }

  // Un signe de vie régulier : une liaison morte ne prévient pas toujours.
  function battre() {
    clearInterval(coeur);
    vuHote = Date.now();
    let avant = Date.now();
    coeur = setInterval(() => {
      const t = Date.now(), endormi = t - avant > DELAIS.battement * 3;
      avant = t;
      // Cet appareil sort de veille : les autres n'y sont pour rien.
      if (endormi) { vuHote = t; joueurs.forEach((j) => (j.vu = t)); }
      if (role === "invite") { envoyer(lien, { t: "ping" }); if (t - vuHote > DELAIS.silence) perdu(); return; }
      joueurs.filter((j) => j.lien).forEach((j) => { envoyer(j.lien, { t: "ping" }); if (t - j.vu > DELAIS.silence) perdre(j); });
    }, DELAIS.battement);
  }

  function ouvrir(code) {
    try { if (!$("pseudo").value) $("pseudo").value = localStorage.getItem(CLE_NOM) || ""; } catch {}
    if (code) $("codeSaisi").value = code;
    montrer();
    if (!$("salon").open) $("salon").showModal();
  }
  // Fermer la fenêtre garde le salon ouvert ; « Quitter » le ferme.
  const garderNom = () => { try { localStorage.setItem(CLE_NOM, $("pseudo").value.trim()); } catch {} };
  $("modesSalon").innerHTML = Object.entries(MODES).map(([k, f]) => `<button type="button" data-mode="${k}">${f.nom}</button>`).join("");
  $("creerSalon").addEventListener("click", () => { garderNom(); creer(); });
  $("rejoindre").addEventListener("submit", (ev) => { ev.preventDefault(); garderNom(); rejoindre(); });
  $("quitterSalon").addEventListener("click", () => { Ecran.reseau.quitter(); fermer(); });
  $("lancerSalon").addEventListener("click", lancer);
  $("attente").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-mode],[data-places]");
    if (!b || role !== "hote") return;
    if (b.dataset.mode) affiche.mode = b.dataset.mode;
    if (b.dataset.places) affiche.places = +b.dataset.places;
    publier();
  });
  $("deckSalon").addEventListener("change", () => { if (role === "invite") envoyer(lien, { t: "deck", deck: monDeck() }); });
  // Changer de tête dans le salon se voit tout de suite chez les autres.
  document.addEventListener("avatar", () => {
    if (role === "invite") envoyer(lien, { t: "avatar", avatar: Ecran.avatar.mien() });
    if (role === "hote") { joueurs[0].avatar = Ecran.avatar.mien(); publier(); }
  });
  $("lienSalon").addEventListener("click", async () => {
    const url = location.href.split("#")[0] + "#" + affiche.code;
    try { await navigator.clipboard.writeText(url); dire("Lien copié. Colle-le à tes potes."); } catch { dire(url); }
  });
  // Une page quittée peut rester en mémoire sans rien dire : elle prévient, et repart de zéro si on y revient.
  let parti = false;
  addEventListener("pagehide", () => { if (!role) return; parti = true; envoyer(lien, { t: "adieu" }); joueurs.forEach((j) => envoyer(j.lien, { t: "adieu" })); });
  addEventListener("pageshow", (ev) => { if (ev.persisted && parti) location.reload(); });
  // L'hôte qui ferme sa page arrête la partie des autres.
  addEventListener("beforeunload", (ev) => { if (arbitre) ev.preventDefault(); });
  // Un lien d'invitation ouvre directement le salon, code rempli.
  const invitation = () => { const c = nettoyerCode(decodeURIComponent(location.hash.slice(1))); if (c && !role) { history.replaceState(null, "", location.pathname + location.search); ouvrir(c); } };
  addEventListener("hashchange", invitation);
  invitation();

  return { ouvrir };
})();
