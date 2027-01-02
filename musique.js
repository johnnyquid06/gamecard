// Musique de tous les écrans sauf les combats, façon Game Boy : deux voix carrées, une voix d'onde pour la basse, une voix de bruit.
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

  // Adoucit les angles du signal carré (polyBLEP) : sans ça, les aigus sifflent.
  const angle = (p, pas) => p < pas ? 2 * (p / pas) - (p / pas) ** 2 - 1 : p > 1 - pas ? ((p - 1) / pas + 1) ** 2 : 0;
  const carre = (rapport) => (p, pas) => (p < rapport ? 1 : -1) + angle(p, pas) - angle((p - rapport + 1) % 1, pas) - (2 * rapport - 1);
  const onde = (p) => Math.round((1 - 4 * Math.abs(p - 0.5)) * 7) / 7; // triangle en marches, comme la puce d'origine

  function jouer(pcm, depart, pas, notes, o) {
    for (const n of notes) {
      const i0 = Math.round(depart + n.debut * pas), long = Math.round(n.duree * pas * (o.tenue || 1));
      let p = 0;
      for (let i = 0; i < long; i++) {
        const t = i / TAUX;
        // Plusieurs sons : ils défilent très vite, la façon Game Boy de faire un accord avec une seule voix.
        let f = n.sons[Math.floor(t * 50) % n.sons.length];
        if (o.glisse && t < 0.03) f *= 2 ** ((t / 0.03 - 1) / 12); // petit souffle de flûte à l'attaque
        if (t > 0.16) f *= 1 + 0.007 * Math.sin((t - 0.16) * 36);
        const dp = f / TAUX;
        p = (p + dp) % 1;
        const env = Math.min(1, t / 0.004, (long - i) / (0.012 * TAUX)) * (o.chute ? Math.max(0.35, 1 - t * o.chute) : 1);
        pcm[i0 + i] += o.son(p, dp) * o.force * env;
      }
    }
  }
  // g et G : coups sourds. c : claquement.
  function frapper(pcm, depart, pas, motif) {
    let graine = 1;
    [...motif.replace(/\|/g, "")].forEach((x, k) => {
      if (x === ".") return;
      const i0 = Math.round(depart + k * pas), duree = { g: 0.09, G: 0.3, c: 0.045 }[x], long = Math.floor(duree * TAUX);
      let p = 0, b = 0;
      for (let i = 0; i < long; i++) {
        const t = i / long, env = Math.min(1, i / 40) * (1 - t) ** 2;
        if (x === "c") { if (i % 3 === 0) { graine = (graine * 16807) % 2147483647; b = graine & 64 ? 1 : -1; } pcm[i0 + i] += b * 0.09 * env; }
        else { p += (x === "G" ? 105 - 45 * t : 150 - 95 * t) / TAUX; pcm[i0 + i] += Math.sin(2 * Math.PI * p) * 0.34 * env; }
      }
    });
  }

  function calculer() {
    const pasI = TAUX * 15 / INTRO.tempo, pasB = TAUX * 15 / BOUCLE.tempo;
    const mesures = BOUCLE.accords.split(/\s+/).length;
    const chantI = lire(INTRO.chant), secondI = lire(INTRO.second), basseI = lire(INTRO.basse), chantB = lire(BOUCLE.chant);
    const finI = INTRO.rythme.replace(/\|/g, "").length;
    if ([chantI, secondI, basseI].some((v) => v.fin !== finI) || chantB.fin !== mesures * 16) throw new Error("Musique : les voix n'ont pas la même durée");
    const debut = Math.round(finI * pasI), pcm = new Float32Array(debut + Math.round(mesures * 16 * pasB));
    jouer(pcm, 0, pasI, chantI.notes, { son: carre(0.25), force: 0.24, tenue: 0.96 });
    jouer(pcm, 0, pasI, secondI.notes, { son: carre(0.5), force: 0.13, tenue: 0.96 });
    jouer(pcm, 0, pasI, basseI.notes, { son: onde, force: 0.34, tenue: 0.94 });
    frapper(pcm, 0, pasI, INTRO.rythme);
    const { basse, second } = pompe(BOUCLE.accords);
    jouer(pcm, debut, pasB, chantB.notes, { son: carre(0.5), force: 0.2, tenue: 0.8, glisse: true, chute: 1.5 });
    jouer(pcm, debut, pasB, second, { son: carre(0.125), force: 0.15, tenue: 0.8, chute: 4 });
    jouer(pcm, debut, pasB, basse, { son: onde, force: 0.36, tenue: 0.8 });
    frapper(pcm, debut, pasB, BOUCLE.rythmes.map((r) => r.repeat(mesures / 4)).join("").slice(0, mesures * 16));
    return { pcm, taux: TAUX, debut };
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
      tampon = ctx.createBuffer(1, m.pcm.length, m.taux);
      tampon.getChannelData(0).set(m.pcm);
    }
    gain = ctx.createGain(); gain.gain.value = VOLUME; gain.connect(ctx.destination);
    source = ctx.createBufferSource();
    source.buffer = tampon; source.loop = true;
    source.loopStart = morceau.debut / morceau.taux; source.loopEnd = tampon.duration;
    source.connect(gain);
    source.start(0, introJouee ? source.loopStart : 0);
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
  // Rappel à l'ordre du joueur qui traîne : deux bips, puis la voix française de son appareil, s'il en a une. Muet avec la musique.
  const RALE = ["Putain, mais joue !", "Bon, tu joues, ou on commande à manger ?", "Allô ? C'est à toi, bordel !", "Joue, merde ! On vieillit, là.", "Quinze secondes. Même ma grand-mère a déjà joué."];
  function raler() {
    if (muet) return;
    if (ctx && ctx.state === "running") [0, 0.18].forEach((d) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + d;
      o.type = "square"; o.frequency.value = d ? 660 : 880; g.gain.value = 0.08;
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.12);
    });
    const s = window.speechSynthesis, fr = s ? s.getVoices().filter((v) => /^fr/i.test(v.lang)) : [], voix = fr.find((v) => /fr.fr/i.test(v.lang)) || fr[0];
    if (!voix) return;
    const p = new SpeechSynthesisUtterance(RALE[Math.floor(Math.random() * RALE.length)]);
    p.voice = voix; p.lang = voix.lang; p.rate = 1.15; p.pitch = 0.8;
    setTimeout(() => s.speak(p), 350);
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
