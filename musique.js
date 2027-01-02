// Musiques du jeu : une pour l'accueil, une calme pour les combats. Deux sons au choix, pour la même partition :
// « doux », façon Nintendo DS (flûte, cordes, guitare, écho de salle), et « retro », façon Game Boy (voix carrées).
// Mélodies originales. Partition écrite ici, calculée en sons par le navigateur, sans fichier audio.
// Note : "D5/2" = ré octave 5 pendant 2 doubles croches. "R" = silence. Une mesure = 16. "|" ne sert qu'à lire.
const Musique = (() => {
  // Navigateur piloté par un test : tout marche, mais rien ne sort des enceintes.
  const ROBOT = typeof navigator !== "undefined" && (navigator.webdriver === true || /Headless/.test(navigator.userAgent));
  const VOLUME = ROBOT ? 0 : 0.3, TAUX = 32000;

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

  // 3. Combat, calme : Égypte de pacotille. La tête du thème rigolo, ralentie et passée en gamme orientale,
  // et un basson qui commente dans les trous. Forme A A' B, environ 65 secondes.
  const CALME = {
    tempo: 88,
    chant: `D5/4 F#5/1 Eb5/1 D5/2 A4/4 R/4 | A4/2 Bb4/2 A4/2 F#4/2 A4/4 R/4 | G5/4 F#5/1 G5/1 F#5/2 Eb5/4 R/4 | D5/2 Eb5/2 D5/2 C5/2 D5/6 R/2 |
      Bb4/4 D5/1 C5/1 Bb4/2 G4/4 R/4 | F#4/2 G4/2 A4/2 Bb4/2 A4/4 R/4 | C5/2 R/2 Eb5/2 D5/2 C5/2 Bb4/2 A4/2 G4/2 | F#4/2 A4/2 D5/4 R/2 D4/1 R/1 D4/1 R/3 |
      D5/4 F#5/1 Eb5/1 D5/2 A4/4 R/4 | A4/2 Bb4/2 A4/2 F#4/2 A4/4 R/4 | G5/4 F#5/1 G5/1 F#5/2 Eb5/4 R/4 | D5/2 Eb5/2 D5/2 C5/2 D5/6 R/2 |
      Bb4/4 D5/1 C5/1 Bb4/2 G4/4 R/4 | F#4/2 G4/2 A4/2 Bb4/2 A4/4 R/4 | Eb5/2 R/2 G5/1 F#5/1 Eb5/2 D5/2 C5/2 Bb4/2 C#5/2 | D5/6 R/2 A4/1 R/1 G#4/1 R/1 A4/1 R/3 |
      D5/2 G5/6 A5/1 G5/1 F#5/2 G5/4 | Bb5/3 R/1 A5/1 Bb5/1 A5/2 G5/4 D5/2 R/2 | A5/6 Bb5/1 A5/1 G5/2 F#5/2 A5/2 R/2 | F#5/2 G5/2 F#5/2 Eb5/2 D5/4 R/4 |
      Eb5/4 D5/2 C5/2 G4/4 C5/2 R/2 | D5/4 C5/2 Bb4/2 G4/4 Bb4/2 R/2 | G4/2 Bb4/2 Eb5/4 D5/2 C5/2 Bb4/2 R/2 | A4/2 R/2 A4/1 Bb4/1 A4/2 F#4/2 R/2 D4/1 R/3`,
    basson: `R/12 A3/2 F#3/2 | R/12 D3/1 R/1 D3/1 R/1 | R/12 Bb3/2 G3/2 | R/16 | R/12 G3/2 D3/2 | R/12 A3/1 R/1 A3/1 R/1 | R/16 | R/16 |
      R/12 A3/2 F#3/2 | R/12 D3/1 R/1 D3/1 R/1 | R/12 Bb3/2 G3/2 | R/16 | R/12 G3/2 D3/2 | R/12 A3/1 R/1 A3/1 R/1 | R/16 | R/16 |
      R/16 | R/14 D3/1 R/1 | R/14 D3/1 R/1 | R/12 A3/2 F#3/2 | R/14 G3/1 R/1 | R/14 D3/1 R/1 | R/16 | R/16`,
    accords: "D D Eb D Gm D Cm D  D D Eb D Gm D Eb D  Gm Gm D D Cm Gm Eb D",
    rythmes: ["g.....t.g...t...", "g..t..t.g...t.c.", "g.....t.g..tt..."],
  };
  // Basse du premier et du troisième temps, puis notes de l'accord à contretemps.
  const ACCORDS = {
    Dm: ["D3", "A2", "D4 F4 A4"], Gm: ["G2", "D3", "D4 G4 Bb4"], A7: ["A2", "E3", "C#4 E4 G4"],
    E7: ["E3", "B2", "D4 E4 G#4"], F: ["F3", "C3", "C4 F4 A4"], C7: ["C3", "G2", "C4 E4 Bb4"],
    D: ["D3", "A2", "D4 F#4 A4"], Eb: ["Eb3", "Bb2", "Eb4 G4 Bb4"], Cm: ["C3", "G2", "C4 Eb4 G4"],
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

  // Accompagnement posé : basse longue, accord égrené note à note, et nappe tenue derrière.
  function egrener(texte) {
    const basse = [], harpe = [], nappe = [];
    texte.split(/\s+/).forEach((a, i) => {
      const [un, trois, notes] = ACCORDS[a], t = i * 16, [x, y, z] = notes.split(" ").map(hauteur);
      basse.push({ debut: t, duree: 6, sons: [hauteur(un)] }, { debut: t + 8, duree: 4, sons: [hauteur(trois)] });
      [x, y, z, y].forEach((f, k) => harpe.push({ debut: t + [4, 6, 10, 12][k], duree: 3, sons: [f] }));
      nappe.push({ debut: t, duree: 15, sons: [x, z] });
    });
    return { basse, harpe, nappe };
  }

  // Son doux. Instruments : le poids de chaque harmonique fait le timbre. clair : à l'attaque. doux : une fois la note posée.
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
    ney: { clair: forme([1, 0.45, 0.35, 0.12, 0.05]), attaque: 0.04, relache: 0.14, vibrato: 0.007, glisse: 1, souffle: 0.06 },
    basson: { clair: forme([0.7, 1, 0.7, 0.45, 0.25, 0.1]), attaque: 0.02, relache: 0.07, glisse: 1.5 },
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
  // g : grosse caisse feutrée. G : timbale. c : balai. t : bord de darbouka.
  function frapper([G, D], depart, pas, motif) {
    let graine = 1;
    [...motif.replace(/\|/g, "")].forEach((x, k) => {
      if (x === ".") return;
      const i0 = Math.round(depart + k * pas), duree = { g: 0.16, G: 0.9, c: 0.09, t: 0.08 }[x], long = Math.min(G.length - i0, Math.floor(duree * TAUX));
      let p = 0, bas = 0, lisse = 0;
      for (let i = 0; i < long; i++) {
        const t = i / long;
        let y;
        if (x === "c") {
          graine = (graine * 16807) % 2147483647;
          const b = graine / 1073741824 - 1;
          bas += (b - bas) * 0.3; lisse += (b - bas - lisse) * 0.5; // ni grave ni sifflant
          y = lisse * 0.1 * Math.min(1, i / 250) * (1 - t) ** 2;
        } else if (x === "t") {
          p += (380 + 60 * (1 - t) ** 4) / TAUX;
          y = Math.sin(2 * Math.PI * p) * 0.09 * Math.min(1, i / 60) * (1 - t) ** 4;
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

  // Son retro. Adoucit les angles du signal carré (polyBLEP) : sans ça, les aigus sifflent.
  const angle = (p, pas) => p < pas ? 2 * (p / pas) - (p / pas) ** 2 - 1 : p > 1 - pas ? ((p - 1) / pas + 1) ** 2 : 0;
  const carre = (rapport) => (p, pas) => (p < rapport ? 1 : -1) + angle(p, pas) - angle((p - rapport + 1) % 1, pas) - (2 * rapport - 1);
  const onde = (p) => Math.round((1 - 4 * Math.abs(p - 0.5)) * 7) / 7; // triangle en marches, comme la puce d'origine

  // cote : -1 à gauche, 1 à droite.
  function jouerRetro([G, D], depart, pas, notes, o) {
    const fg = o.force * (1 - Math.max(0, o.cote || 0)), fd = o.force * (1 + Math.min(0, o.cote || 0));
    for (const n of notes) {
      const i0 = Math.round(depart + n.debut * pas), long = Math.min(G.length - i0, Math.round(n.duree * pas * (o.tenue || 1)));
      let p = 0;
      for (let i = 0; i < long; i++) {
        const t = i / TAUX;
        // Plusieurs sons : ils défilent très vite, la façon Game Boy de faire un accord avec une seule voix.
        let f = n.sons[Math.floor(t * 50) % n.sons.length];
        if (o.glisse && t < 0.03) f *= 2 ** ((t / 0.03 - 1) / 12); // petit souffle de flûte à l'attaque
        if (t > 0.16) f *= 1 + 0.007 * Math.sin((t - 0.16) * 36);
        const dp = f / TAUX;
        p = (p + dp) % 1;
        const env = Math.min(1, t / 0.008, (long - i) / (0.02 * TAUX)) * (o.chute ? Math.max(0.35, 1 - t * o.chute) : 1);
        const x = o.son(p, dp) * env;
        G[i0 + i] += x * fg; D[i0 + i] += x * fd;
      }
    }
  }
  // g et G : coups sourds. c et t : claquements.
  function frapperRetro([G, D], depart, pas, motif) {
    let graine = 1;
    [...motif.replace(/\|/g, "")].forEach((x, k) => {
      if (x === ".") return;
      const i0 = Math.round(depart + k * pas), duree = { g: 0.09, G: 0.3, c: 0.045, t: 0.03 }[x], long = Math.min(G.length - i0, Math.floor(duree * TAUX));
      let p = 0, b = 0, y;
      for (let i = 0; i < long; i++) {
        const t = i / long, env = Math.min(1, i / 40) * (1 - t) ** 2;
        if (x === "c" || x === "t") { if (i % 3 === 0) { graine = (graine * 16807) % 2147483647; b = graine & 64 ? 1 : -1; } y = b * 0.06 * env; }
        else { p += (x === "G" ? 105 - 45 * t : 150 - 95 * t) / TAUX; y = Math.sin(2 * Math.PI * p) * 0.3 * env; }
        G[i0 + i] += y; D[i0 + i] += y;
      }
    });
  }

  // Le petit haut-parleur de la console : il arrondit les aigus.
  function hautParleur(voies) {
    const k = 1 - Math.exp(-2 * Math.PI * 4500 / TAUX);
    for (const v of voies) for (let i = 0, a = 0, b = 0; i < v.length; i++) { a += (v[i] - a) * k; b += (a - b) * k; v[i] = b; }
  }

  // Chaque piste porte ses notes et la façon de les jouer dans les deux sons. Sans « retro » : absente du son 8-bit.
  const section = (tempo, rythme, pistes) => ({ pas: TAUX * 15 / tempo, rythme, fin: rythme.length, pistes });
  function verifier(...voix) { if (voix.some((v) => v !== voix[0])) throw new Error("Musique : les voix n'ont pas la même durée"); }
  const PARTITIONS = {
    menu() {
      const chantI = lire(INTRO.chant), secondI = lire(INTRO.second), basseI = lire(INTRO.basse), rythmeI = INTRO.rythme.replace(/\|/g, "");
      const chant = lire(BOUCLE.chant), mesures = BOUCLE.accords.split(/\s+/).length, { basse, second } = pompe(BOUCLE.accords);
      const rythme = BOUCLE.rythmes.map((r) => r.repeat(mesures / 4)).join("").slice(0, mesures * 16);
      verifier(chantI.fin, secondI.fin, basseI.fin, rythmeI.length); verifier(chant.fin, mesures * 16, rythme.length);
      const milieu = (n) => n.debut >= mesures * 8 && n.debut < mesures * 12; // la partie B, plus nasillarde en 8-bit
      const flute = { tenue: 0.8, glisse: true, chute: 1.5, force: 0.19, echo: true };
      return {
        intro: section(INTRO.tempo, rythmeI, [
          { notes: chantI.notes, doux: ["cordes", { force: 0.42, cote: -0.15 }], retro: { son: carre(0.25), force: 0.17, tenue: 0.96, echo: true } },
          { notes: secondI.notes, doux: ["cordes", { force: 0.26, cote: 0.35 }], retro: { son: carre(0.5), force: 0.1, tenue: 0.96, cote: 0.3 } },
          { notes: basseI.notes, doux: ["violoncelle", { force: 0.34 }], retro: { son: onde, force: 0.3, tenue: 0.94 } },
        ]),
        boucle: section(BOUCLE.tempo, rythme, [
          { notes: chant.notes, doux: ["flute", { force: 0.34, cote: -0.1, tenue: 0.8 }] },
          { notes: chant.notes.filter((n) => !milieu(n)), retro: { ...flute, son: carre(0.5) } },
          { notes: chant.notes.filter(milieu), retro: { ...flute, son: carre(0.25) } },
          { notes: second, doux: ["guitare", { force: 0.2, cote: 0.3, tenue: 1 }], retro: { son: carre(0.25), force: 0.1, tenue: 0.8, chute: 4, cote: 0.3 } },
          { notes: basse, doux: ["contrebasse", { force: 0.42 }], retro: { son: onde, force: 0.36, tenue: 0.8 } },
        ]),
      };
    },
    calme() {
      const chant = lire(CALME.chant), basson = lire(CALME.basson), { basse, harpe, nappe } = egrener(CALME.accords);
      const mesures = CALME.accords.split(/\s+/).length, rythme = CALME.rythmes.map((r) => r.repeat(mesures / 3)).join("");
      verifier(chant.fin, basson.fin, mesures * 16, rythme.length);
      return {
        boucle: section(CALME.tempo, rythme, [
          { notes: chant.notes, doux: ["ney", { force: 0.24, cote: -0.1, tenue: 0.9 }], retro: { son: carre(0.25), force: 0.11, tenue: 0.9, glisse: true, chute: 0.9, echo: true } },
          { notes: basson.notes, doux: ["basson", { force: 0.2, cote: 0.4, tenue: 0.8 }], retro: { son: carre(0.125), force: 0.1, tenue: 0.8, glisse: true, cote: 0.4 } },
          { notes: harpe, doux: ["guitare", { force: 0.2, cote: 0.25, tenue: 1 }], retro: { son: carre(0.5), force: 0.06, tenue: 0.8, chute: 4, cote: 0.3 } },
          { notes: nappe, doux: ["cordes", { force: 0.07 }] },
          { notes: basse, doux: ["contrebasse", { force: 0.34 }], retro: { son: onde, force: 0.26, tenue: 0.8 } },
        ]),
      };
    },
  };

  // Calcul par étapes : on rend la main entre deux pistes, pour ne pas figer l'écran pendant un duel.
  function* etapes(nom, style) {
    const { intro, boucle } = PARTITIONS[nom]();
    // La première mesure est rejouée à la fin, et la boucle repart après elle : l'écho passe la couture sans coupure.
    const debut = intro ? Math.round(intro.fin * intro.pas) : 0, tour = Math.round(boucle.fin * boucle.pas), reprise = Math.round(16 * boucle.pas);
    const voies = [0, 1].map(() => new Float32Array(debut + tour + reprise));
    for (const [s, d, garde] of [intro && [intro, 0, Infinity], [boucle, debut, Infinity], [boucle, debut + tour, 16]].filter(Boolean)) {
      for (const p of s.pistes) {
        const o = p[style], notes = p.notes.filter((n) => n.debut < garde);
        if (!o) continue;
        if (style === "doux") jouer(voies, d, s.pas, notes, ...o);
        else if (o.echo) {
          // L'écho des jeux Game Boy : la même voix, plus faible, trois doubles croches plus tard et de l'autre côté.
          jouerRetro(voies, d, s.pas, notes, { ...o, cote: -0.15 });
          jouerRetro(voies, d + 3 * s.pas, s.pas, notes, { ...o, force: o.force * 0.24, cote: 0.6 });
        } else jouerRetro(voies, d, s.pas, notes, o);
        yield;
      }
      (style === "doux" ? frapper : frapperRetro)(voies, d, s.pas, s.rythme.slice(0, garde));
      yield;
    }
    (style === "doux" ? salle : hautParleur)(voies);
    return { voies, taux: TAUX, debut, boucle: debut + reprise };
  }
  function calculer(nom = "menu", style = "doux") {
    const g = etapes(nom, style);
    for (;;) { const { done, value } = g.next(); if (done) return value; }
  }
  if (typeof document === "undefined") return { calculer, NOMS: Object.keys(PARTITIONS), STYLES: ["doux", "retro"] };

  const CLE = "duel-muet-v1", CLE_STYLE = "duel-son-v1", $ = (id) => document.getElementById(id);
  // joue : { nom, cle, source, gain, t0, ou }, le morceau en cours. places : où reprendre un morceau de combat interrompu.
  let muet = false, style = "doux", ctx = null, joue = null, introJouee = false;
  const prets = {}, enCalcul = {}, places = {};
  try { muet = localStorage.getItem(CLE) === "1"; if (localStorage.getItem(CLE_STYLE) === "retro") style = "retro"; } catch {}
  // Le morceau qui va avec l'écran, ou null. L'écran de résultat reste silencieux.
  const voulu = () => muet ? null : !$("accueil").hidden ? "menu" : $("resultat").open ? null : "calme";

  async function preparer(nom) {
    const s = style, cle = nom + "/" + s;
    if (prets[cle] || enCalcul[cle]) return;
    enCalcul[cle] = true;
    const g = etapes(nom, s);
    let r;
    while (!(r = g.next()).done) await new Promise((f) => setTimeout(f, 0));
    enCalcul[cle] = false;
    if (s === style) { prets[cle] = r.value; suivre(); }
  }
  function position() {
    const { source: s, t0, ou } = joue, x = ou + Math.max(0, ctx.currentTime - t0), tour = s.loopEnd - s.loopStart;
    return x < s.loopEnd ? x : s.loopStart + (x - s.loopStart) % tour;
  }
  function lancer(nom, ou) {
    const m = prets[nom + "/" + style];
    if (m.voies) {
      m.tampon = ctx.createBuffer(2, m.voies[0].length, m.taux);
      m.voies.forEach((v, c) => m.tampon.getChannelData(c).set(v));
      m.voies = null;
    }
    ou = ou ?? (nom !== "menu" ? places[nom] || 0 : introJouee ? m.debut / m.taux : 0);
    const gain = ctx.createGain(), source = ctx.createBufferSource(), t0 = ctx.currentTime;
    gain.gain.setValueAtTime(ou ? 0 : VOLUME, t0);
    gain.gain.linearRampToValueAtTime(VOLUME, t0 + 0.25);
    gain.connect(ctx.destination);
    source.buffer = m.tampon; source.loop = true;
    source.loopStart = m.boucle / m.taux; source.loopEnd = m.tampon.duration;
    source.connect(gain); source.start(t0, ou);
    joue = { nom, cle: nom + "/" + style, source, gain, t0, ou };
    if (nom === "menu") { introJouee = true; setTimeout(() => preparer("calme"), 1500); }
  }
  function arreter() {
    const t = ctx.currentTime, { nom, source, gain } = joue;
    places[nom] = position();
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(VOLUME, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.3);
    source.stop(t + 0.35);
    joue = null;
  }
  function suivre() {
    if (!ctx) return;
    const nom = voulu(), cle = nom && nom + "/" + style;
    if (joue && joue.cle !== cle) {
      // Changement de son : l'ancien continue jusqu'à ce que le nouveau soit prêt, puis on enchaîne au même endroit.
      if (joue.nom !== nom) arreter();
      else if (prets[cle]) { const ou = position(); arreter(); lancer(nom, ou); }
      else preparer(nom);
    }
    if (nom && !joue) { if (!prets[cle]) preparer(nom); else if (ctx.state === "running") lancer(nom); }
    montrer();
    if (joue) allumer();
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
  // Page cachée, téléphone verrouillé ou onglet fermé : le son se fige tout de suite, et reprend au même endroit.
  const veiller = () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (!muet) ctx.resume().catch(() => {}); };
  document.addEventListener("visibilitychange", veiller);
  addEventListener("pagehide", () => { if (ctx) ctx.suspend().catch(() => {}); });
  addEventListener("pageshow", veiller);
  const guet = new MutationObserver(suivre);
  guet.observe($("accueil"), { attributes: true, attributeFilter: ["hidden"] });
  guet.observe($("resultat"), { attributes: true, attributeFilter: ["open"] });

  // Le bouton montre ce qu'on entend : barré tant que le navigateur bloque le son.
  const boutons = [$("son"), $("sonDuel")], permis = () => !muet && !!ctx && ctx.state === "running";
  function montrer() { for (const b of boutons) { b.setAttribute("aria-pressed", String(permis())); b.title = permis() ? "Couper la musique" : "Mettre la musique"; } }
  // En duel, toucher l'écran accélère les animations : pas ce bouton.
  for (const b of boutons) b.addEventListener("pointerdown", (ev) => ev.stopPropagation());
  for (const b of boutons) b.addEventListener("click", (ev) => {
    ev.stopPropagation(); // sinon l'écran titre prend ce clic pour « commencer »
    muet = permis();
    try { localStorage.setItem(CLE, muet ? "1" : "0"); } catch {}
    reveiller(); suivre();
  });
  // Le choix du son, à côté.
  const choix = $("style");
  const nommer = () => { choix.textContent = style === "doux" ? "Son doux" : "Son 8-bit"; };
  choix.addEventListener("click", (ev) => {
    ev.stopPropagation();
    style = style === "doux" ? "retro" : "doux";
    try { localStorage.setItem(CLE_STYLE, style); } catch {}
    // Un seul son gardé en mémoire : celui qu'on quitte se recalcule si on y revient.
    for (const cle of Object.keys(prets)) if (!cle.endsWith("/" + style)) delete prets[cle];
    nommer(); suivre();
    if (!muet) setTimeout(() => preparer("calme"), 800);
  });
  nommer();
  // Rappel à l'ordre du joueur qui traîne : la voix française de son appareil, ou deux bips s'il n'en a pas. Muet avec la musique.
  const RALE = ["Putain, mais joue !", "Bon, tu joues, ou on commande à manger ?", "Allô ? C'est à toi, bordel !", "Joue, merde ! On vieillit, là.", "Quinze secondes. Même ma grand-mère a déjà joué."];
  function raler() {
    if (muet || ROBOT) return;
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
    setTimeout(() => { preparer("menu"); reveiller(); }, 50); // calculée d'avance, pour démarrer pile au clic
  }
  return { calculer, enCours: () => (joue ? joue.cle : null), volume: VOLUME, raler };
})();
if (typeof module !== "undefined") module.exports = Musique;
