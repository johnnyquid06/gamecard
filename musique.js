// Musique de tous les écrans sauf les combats, façon Nintendo DS : cordes, flûte, guitare, contrebasse, balais, écho de salle.
// Mélodies originales. Partition écrite ici, calculée en sons par le navigateur, sans fichier audio.
// Note : "D5/2" = ré octave 5 pendant 2 doubles croches. "R" = silence. Une mesure = 16. "|" ne sert qu'à lire.
const Musique = (() => {
  const VOLUME = 0.3, TAUX = 32000;

  // 1. Solennel, environ 9 secondes : joué une fois par visite. Il finit en suspens pour lancer la suite.
  const INTRO = {
    tempo: 106,
    chant: "D4/3 A4/1 D5/8 E5/2 F#5/2 | F5/6 D5/2 Bb4/4 D5/4 | E5/6 G5/2 C6/6 B5/2 | A5/13 R/3",
    second: "A3/4 F#4/8 A4/4 | Bb4/8 F4/8 | C5/8 E5/8 | D5/4 C#5/9 R/3",
    basse: "D3/4 A3/4 D3/4 A2/4 | Bb2/4 F3/4 Bb2/4 F2/4 | C3/4 G3/4 C3/4 G2/4 | A2/4 E3/4 A2/5 R/3",
    rythme: "G.......G...c.c.|G.......G...c.c.|G.......G.c.c.c.|G...cccccccc....",
  };

  // 2. Rigolo, en boucle : flûte sautillante sur une pompe basse et accords. Forme A A' B A'.
  const A = "D5/2 R/2 F5/1 E5/1 D5/2 A4/2 R/2 A4/2 R/2 | D5/2 E5/2 F5/2 G#5/2 A5/4 R/4 | Bb5/2 R/2 A5/1 Bb5/1 A5/2 G5/2 R/2 D5/2 R/2 | F5/2 G5/2 A5/2 F5/2 D5/4 R/4 | C#5/2 R/2 E5/1 D5/1 C#5/2 G5/2 R/2 E5/2 R/2 | F5/2 E5/2 D5/2 C#5/2 D5/4 A4/2 R/2 |";
  const A1 = A + "G#4/2 B4/2 D5/2 F5/2 E5/2 D5/2 B4/2 G#4/2 | A4/2 C#5/2 E5/2 G5/2 A5/2 R/6 |";
  const A2 = A + "G5/2 F5/2 E5/2 C#5/2 A4/2 B4/2 C#5/2 E5/2 | D5/2 R/2 A4/2 R/2 D4/2 R/6 |";
  const B = "C6/4 A5/2 F5/2 C5/2 F5/2 A5/2 C6/2 | Bb5/4 G5/2 E5/2 C5/4 R/4 | Bb5/2 R/2 A5/1 Bb5/1 A5/2 G5/2 R/2 E5/2 R/2 | A5/2 G5/2 F5/2 E5/2 F5/4 R/4 | D5/2 G5/2 Bb5/2 D6/2 D6/2 R/2 Bb5/2 R/2 | D5/2 F5/2 A5/2 D6/2 A5/2 R/2 F5/2 R/2 | G#5/2 R/2 F5/1 E5/1 D5/2 B4/2 D5/2 E5/2 G#5/2 | A5/2 R/2 A5/2 R/2 A5/1 G5/1 F5/1 E5/1 C#5/2 R/2 |";
  const BOUCLE = {
    tempo: 132,
    chant: A1 + A2 + B + A2,
    accords: "Dm Dm Gm Dm A7 Dm E7 A7  Dm Dm Gm Dm A7 Dm A7 Dm  F C7 C7 F Gm Dm E7 A7  Dm Dm Gm Dm A7 Dm A7 Dm",
    rythmes: ["....c.......c...", "g...c...g...c.c.", "g...c.c.g...c.c.", "g...c...g...c.cc"], // un par partie
  };
  // Basse du premier et du troisième temps, puis notes de l'accord à contretemps.
  const ACCORDS = {
    Dm: ["D3", "A2", "D4 F4 A4"], Gm: ["G2", "D3", "D4 G4 Bb4"], A7: ["A2", "E3", "C#4 E4 G4"],
    E7: ["E3", "B2", "D4 E4 G#4"], F: ["F3", "C3", "C4 F4 A4"], C7: ["C3", "G2", "C4 E4 Bb4"],
  };

  const TONS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hauteur = (n) => {
    const m = /^([A-G])([#b]?)(\d)$/.exec(n);
    if (!m) throw new Error("Note illisible : " + n);
    return 440 * 2 ** ((TONS[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (m[3] - 4) - 9) / 12);
  };
  // "D5/2 R/2" devient [{ debut, duree, sons }], en doubles croches.
  function lire(texte) {
    let t = 0; const notes = [];
    for (const mot of texte.split(/[\s|]+/).filter(Boolean)) {
      const [n, d] = mot.split("/");
      if (n !== "R") notes.push({ debut: t, duree: +d, sons: [hauteur(n)] });
      t += +d;
    }
    return { notes, fin: t };
  }
  function pompe(texte) {
    const basse = [], second = [];
    texte.split(/\s+/).forEach((a, i) => {
      const [un, trois, notes] = ACCORDS[a], t = i * 16;
      basse.push({ debut: t, duree: 3, sons: [hauteur(un)] }, { debut: t + 8, duree: 3, sons: [hauteur(trois)] });
      for (const x of [4, 12]) second.push({ debut: t + x, duree: 2, sons: notes.split(" ").map(hauteur) });
    });
    return { basse, second };
  }

  // Instruments : le poids de chaque harmonique fait le timbre. clair : à l'attaque. doux : une fois la note posée.
  const TAILLE = 2048;
  function forme(poids) {
    const t = new Float32Array(TAILLE + 1), total = poids.reduce((x, y) => x + y, 0);
    for (let i = 0; i <= TAILLE; i++) poids.forEach((p, k) => (t[i] += Math.sin(2 * Math.PI * (k + 1) * i / TAILLE) * p / total));
    return t;
  }
  const CORDES = { clair: forme([1, 0.55, 0.38, 0.22, 0.14, 0.08, 0.05]), attaque: 0.07, relache: 0.2, vibrato: 0.004, choeur: 0.0035 };
  const INSTRUMENTS = {
    cordes: CORDES,
    violoncelle: { ...CORDES, clair: forme([1, 0.6, 0.32, 0.16, 0.08]), attaque: 0.05 },
    flute: { clair: forme([1, 0.3, 0.12, 0.04]), attaque: 0.03, relache: 0.09, vibrato: 0.005, glisse: 0.5, souffle: 0.05 },
    guitare: { clair: forme([1, 0.6, 0.4, 0.25, 0.15, 0.08]), doux: forme([1, 0.2, 0.05]), attaque: 0.004, relache: 0.12, chute: 5, egrene: 0.012 },
    contrebasse: { clair: forme([1, 0.7, 0.4, 0.2, 0.08]), doux: forme([1, 0.45, 0.12]), attaque: 0.006, relache: 0.1, chute: 2.5 },
  };

  // cote : -1 à gauche, 1 à droite. tenue : part de la durée écrite réellement tenue.
  function jouer(voies, depart, pas, notes, nom, { force, cote = 0, tenue = 0.95 }) {
    const o = INSTRUMENTS[nom], [G, D] = voies, fg = force * (1 - Math.max(0, cote)), fd = force * (1 + Math.min(0, cote));
    const corps = o.choeur ? [1 - o.choeur, 1 + o.choeur] : [1];
    let graine = 1, vent = 0;
    for (const n of notes) n.sons.forEach((f0, rang) => corps.forEach((ecart) => {
      const i0 = Math.round(depart + n.debut * pas + rang * (o.egrene || 0) * TAUX), tenu = n.duree * pas * tenue / TAUX;
      const long = Math.min(G.length - i0, Math.floor((tenu + o.relache) * TAUX)), part = 1 / corps.length;
      let p = 0, f = f0, chute = 1;
      for (let i = 0; i < long; i++) {
        const t = i / TAUX;
        // Ce qui bouge lentement se recalcule un échantillon sur 32 : deux fois plus rapide, inaudible.
        if (i % 32 === 0) {
          f = f0 * ecart;
          if (o.glisse && t < 0.05) f *= 2 ** (o.glisse * (t / 0.05 - 1) / 12);
          if (o.vibrato && t > 0.18) f *= 1 + o.vibrato * Math.min(1, (t - 0.18) * 4) * Math.sin((t - 0.18) * 33);
          if (o.chute) chute = Math.exp(-t * o.chute);
        }
        p += f / TAUX * TAILLE; if (p >= TAILLE) p -= TAILLE;
        const k = p | 0, r = p - k;
        let x = o.clair[k] + (o.clair[k + 1] - o.clair[k]) * r;
        if (o.doux) { const y = o.doux[k] + (o.doux[k + 1] - o.doux[k]) * r; x = y + (x - y) * chute * chute; }
        if (o.souffle) { graine = (graine * 16807) % 2147483647; vent += ((graine / 1073741824 - 1) - vent) * 0.3; x += vent * o.souffle; }
        const monte = t < o.attaque ? t / o.attaque : 1, baisse = t > tenu ? Math.max(0, 1 - (t - tenu) / o.relache) : 1;
        x *= monte * monte * (3 - 2 * monte) * baisse * baisse * chute * part;
        G[i0 + i] += x * fg; D[i0 + i] += x * fd;
      }
    }));
  }
  // g : grosse caisse feutrée. G : timbale. c : balai.
  function frapper([G, D], depart, pas, motif) {
    let graine = 1;
    [...motif.replace(/\|/g, "")].forEach((x, k) => {
      if (x === ".") return;
      const i0 = Math.round(depart + k * pas), duree = { g: 0.16, G: 0.9, c: 0.09 }[x], long = Math.min(G.length - i0, Math.floor(duree * TAUX));
      let p = 0, bas = 0, lisse = 0;
      for (let i = 0; i < long; i++) {
        const t = i / long;
        let y;
        if (x === "c") {
          graine = (graine * 16807) % 2147483647;
          const b = graine / 1073741824 - 1;
          bas += (b - bas) * 0.3; lisse += (b - bas - lisse) * 0.5; // ni grave ni sifflant
          y = lisse * 0.1 * Math.min(1, i / 250) * (1 - t) ** 2;
        } else {
          p += (x === "G" ? 73 + 12 * (1 - t) ** 8 : 52 + 50 * (1 - t) ** 6) / TAUX;
          y = Math.sin(2 * Math.PI * p) * (x === "G" ? 0.26 : 0.24) * Math.min(1, i / 120) * (1 - t) ** 3;
        }
        G[i0 + i] += y * (x === "c" ? 0.7 : 1); D[i0 + i] += y;
      }
    });
  }
  // Écho de petite salle : des retards qui se répondent, différents à gauche et à droite.
  function salle(voies) {
    voies.forEach((v, c) => {
      const n = v.length, echo = new Float32Array(n);
      for (const ms of c ? [31.3, 38.9, 43.7] : [29.7, 37.1, 45.1]) {
        const long = Math.round(ms * TAUX / 1000), file = new Float32Array(long);
        for (let i = 0, k = 0, bas = 0; i < n; i++) {
          const x = file[k]; echo[i] += x;
          bas += (x - bas) * 0.45; file[k] = v[i] + bas * 0.78;
          if (++k === long) k = 0;
        }
      }
      const long = Math.round((c ? 5.3 : 4.7) * TAUX / 1000), file = new Float32Array(long);
      for (let i = 0, k = 0; i < n; i++) {
        const y = file[k] - 0.6 * echo[i]; file[k] = echo[i] + 0.6 * y; v[i] += y * 0.13;
        if (++k === long) k = 0;
      }
    });
  }

  function calculer() {
    const pasI = TAUX * 15 / INTRO.tempo, pasB = TAUX * 15 / BOUCLE.tempo;
    const mesures = BOUCLE.accords.split(/\s+/).length;
    const chantI = lire(INTRO.chant), secondI = lire(INTRO.second), basseI = lire(INTRO.basse), chantB = lire(BOUCLE.chant);
    const finI = INTRO.rythme.replace(/\|/g, "").length;
    if ([chantI, secondI, basseI].some((v) => v.fin !== finI) || chantB.fin !== mesures * 16) throw new Error("Musique : les voix n'ont pas la même durée");
    // La première mesure est rejouée à la fin, et la boucle repart après elle : l'écho passe la couture sans coupure.
    const debut = Math.round(finI * pasI), tour = Math.round(mesures * 16 * pasB), reprise = Math.round(16 * pasB);
    const voies = [0, 1].map(() => new Float32Array(debut + tour + reprise));
    jouer(voies, 0, pasI, chantI.notes, "cordes", { force: 0.42, cote: -0.15 });
    jouer(voies, 0, pasI, secondI.notes, "cordes", { force: 0.26, cote: 0.35 });
    jouer(voies, 0, pasI, basseI.notes, "violoncelle", { force: 0.34 });
    frapper(voies, 0, pasI, INTRO.rythme);
    const { basse, second } = pompe(BOUCLE.accords);
    const motif = BOUCLE.rythmes.map((r) => r.repeat(mesures / 4)).join("").slice(0, mesures * 16);
    for (const [d, garde] of [[debut, Infinity], [debut + tour, 16]]) {
      const ici = (l) => l.filter((n) => n.debut < garde);
      jouer(voies, d, pasB, ici(chantB.notes), "flute", { force: 0.34, cote: -0.1, tenue: 0.8 });
      jouer(voies, d, pasB, ici(second), "guitare", { force: 0.2, cote: 0.3, tenue: 1 });
      jouer(voies, d, pasB, ici(basse), "contrebasse", { force: 0.42 });
      frapper(voies, d, pasB, motif.slice(0, garde));
    }
    salle(voies);
    return { voies, taux: TAUX, debut, boucle: debut + reprise };
  }
  if (typeof document === "undefined") return { calculer };

  const CLE = "duel-muet-v1", $ = (id) => document.getElementById(id);
  let muet = false, ctx = null, morceau = null, tampon = null, source = null, gain = null, introJouee = false;
  try { muet = localStorage.getItem(CLE) === "1"; } catch {}
  const preparer = () => (morceau = morceau || calculer());
  const voulue = () => !muet && !document.hidden && !$("accueil").hidden;

  function lancer() {
    if (!tampon) {
      const m = preparer();
      tampon = ctx.createBuffer(2, m.voies[0].length, m.taux);
      m.voies.forEach((v, c) => tampon.getChannelData(c).set(v));
    }
    gain = ctx.createGain(); gain.gain.value = VOLUME; gain.connect(ctx.destination);
    source = ctx.createBufferSource();
    source.buffer = tampon; source.loop = true;
    source.loopStart = morceau.boucle / morceau.taux; source.loopEnd = tampon.duration;
    source.connect(gain);
    source.start(0, introJouee ? morceau.debut / morceau.taux : 0);
    introJouee = true;
  }
  function arreter() {
    gain.gain.setValueAtTime(VOLUME, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);
    source.stop(ctx.currentTime + 0.35);
    source = null;
  }
  function suivre() {
    if (!ctx) return;
    if (voulue() && !source) { if (ctx.state === "running") lancer(); } else if (!voulue() && source) arreter();
    montrer();
    if (ctx.state === "running") allumer();
  }
  // Les navigateurs interdisent le son avant un premier geste. D'où l'écran « Appuie pour allumer » :
  // l'écran titre n'apparaît qu'avec sa musique. Il s'efface seul si le son est déjà permis, et ne sert pas en muet.
  function allumer() {
    if ($("allumer").hidden) return;
    $("allumer").hidden = true; $("accueil").inert = false;
    if (!document.querySelector("dialog[open]")) $("commencer").focus({ preventScroll: true });
  }
  function reveiller() {
    const Contexte = window.AudioContext || window.webkitAudioContext;
    if (muet || !Contexte) return;
    if (!ctx) { ctx = new Contexte(); ctx.onstatechange = suivre; }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    suivre();
  }
  for (const g of ["click", "keydown"]) document.addEventListener(g, reveiller, true);
  document.addEventListener("visibilitychange", suivre);
  new MutationObserver(suivre).observe($("accueil"), { attributes: true, attributeFilter: ["hidden"] });

  // Le bouton montre ce qu'on entend : barré tant que le navigateur bloque le son.
  const bouton = $("son");
  function montrer() { bouton.setAttribute("aria-pressed", String(!!source)); bouton.title = source ? "Couper la musique" : "Mettre la musique"; }
  bouton.addEventListener("click", (ev) => {
    ev.stopPropagation(); // sinon l'écran titre prend ce clic pour « commencer »
    muet = !!source;
    try { localStorage.setItem(CLE, muet ? "1" : "0"); } catch {}
    reveiller(); suivre();
  });
  // Rappel à l'ordre du joueur qui traîne : la voix française de son appareil, ou deux bips s'il n'en a pas. Muet avec la musique.
  const RALE = ["Putain, mais joue !", "Bon, tu joues, ou on commande à manger ?", "Allô ? C'est à toi, bordel !", "Joue, merde ! On vieillit, là.", "Quinze secondes. Même ma grand-mère a déjà joué."];
  function raler() {
    if (muet) return;
    const s = window.speechSynthesis, fr = s ? s.getVoices().filter((v) => /^fr/i.test(v.lang)) : [], voix = fr.find((v) => /fr.fr/i.test(v.lang)) || fr[0];
    if (!voix) {
      if (ctx && ctx.state === "running") [0, 0.18].forEach((d) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + d;
        o.type = "square"; o.frequency.value = d ? 660 : 880; g.gain.value = 0.08;
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.12);
      });
      return;
    }
    const p = new SpeechSynthesisUtterance(RALE[Math.floor(Math.random() * RALE.length)]);
    p.voice = voix; p.lang = voix.lang; p.rate = 1.15; p.pitch = 0.8;
    s.speak(p);
  }
  // Certains navigateurs ne chargent leurs voix qu'après une première demande.
  if (window.speechSynthesis) speechSynthesis.getVoices();
  montrer();
  if (!muet && (window.AudioContext || window.webkitAudioContext)) {
    $("allumer").hidden = false; $("accueil").inert = true;
    $("allumer").focus();
    $("allumer").addEventListener("click", allumer);
    setTimeout(() => { preparer(); reveiller(); }, 50); // calculée d'avance, pour démarrer pile au clic
  }
  return { calculer, enCours: () => !!source, raler };
})();
if (typeof module !== "undefined") module.exports = Musique;
