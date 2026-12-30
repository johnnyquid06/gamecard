# Duel de cartes

Jeu de cartes type TCG allégé, jouable dans le navigateur contre des bots. JavaScript sans dépendance ni compilation : ouvrir `index.html` suffit.

## Travailler avec l'auteur
- Réponses en français, minimalistes. Proposer un autre point de vue plutôt que valider. Ni tiret cadratin ni emoji.
- Débutant : faire le maximum soi-même, dire quoi faire ensuite. Petites itérations.

## Fichiers
- `briques.js` : briques des effets et texte généré des cartes
- `cartes.js` : cartes, données seules
- `decks.js` : composition de deck
- `regles.js` : moteur, sans affichage (à garder ainsi pour un futur mode en ligne)
- `bot.js` : adversaires
- `ecran.js`, `style.css`, `index.html` : affichage. Rythme : constante `RYTHME` dans `ecran.js`
- `icones.js` : une illustration par carte (clé = id de `cartes.js`). Icônes game-icons.net, CC BY 3.0, crédit obligatoire
- `nouvelles-cartes.md` : liste des 62 cartes ajoutées

## Test
Après tout changement de règle ou de carte : `node tests/simuler.js 400`

## Règles décidées
- Pas d'énergie ni de sacrifice. Phases : pioche, strat, battle, stop. Héros à 15 PV.
- 1 invocation normale par tour, qui n'attaque pas le tour où elle arrive. Spéciales sans limite, attaquent tout de suite.
- Magies et pièges sont un seul type, jouables pendant son tour, ou en réponse si posés face cachée.
- Unités faibles : gros atout. Fortes : peu d'atout ou une contrepartie.
- Exclus : dés, shifumi, invocation rituelle, types de monstre.
- Decks de 30 à 40 cartes, 2 exemplaires max. Normal : budget de 120 points. No limit : sans budget.
- Noms de cartes sans personne réelle ni marque.
