# Dessiner un lot de cartes

But : des sprites originaux dans l'esprit Game Boy de première génération, grotesques et très contrastés. Alex a validé et adoré les 12 premiers (dans `outils/dessiner.js`) : même niveau, même trait, même rendu. Il veut en plus des corps plus difformes et des poses plus variées.

## Fichiers
- Un lot = un fichier `outils/dessins/<lot>.js` : `module.exports = ({ ell, poly, tube }) => ({ idCarte(d) { ... } })`. Outils disponibles : `OUTILS` et `toile()` dans `outils/dessiner.js`. `d.ecrire` : majuscules sans accent, chiffres, `% ! ? - €`.
- N'écrire que dans le fichier de son lot. Toujours lancer avec `--lot <lot>` : `sprites.js` n'est pas modifié, il sera produit à la fin.
- Aperçu : `node outils/dessiner.js --lot <lot> --planche <fichier.html>`, puis `--gros id1,id2` pour agrandir.

## Style
- Le dessin colle au nom actuel de la carte (`cartes.js`), à sa réplique (`repliques.js`) et si possible à son effet. L'image joue le sérieux, le nom fait la blague.
- Le sujet remplit le cadre et se reconnaît à 48 px. Une idée forte, un seul accessoire net plutôt que cinq petits.
- Au plus un tiers de bustes de face. Alterner profil, corps entier, plongée, gros plan, action, personnage écrasé par le cadre. Varier têtes, âges, corpulences, genres.
- Déformer : tête énorme, jambes ridicules, bras trop longs, dents, yeux exorbités.
- Magies : objet ou scène, pas de personnage en buste. Trouver l'image avant de dessiner, éviter deux cartes qui se ressemblent.
- Ni personne réelle, ni marque, ni personnage existant. Pas de nudité ni de sexe : le trash passe par la situation. Pas de moquerie sur une origine ou une religion réelle.

## Méthode
- Travailler par groupes de 6 à 8 cartes, regarder la planche (Edge ou Chrome sans fenêtre, `--headless=new --screenshot`, puis Read), corriger en 2 ou 3 passes. Une carte qu'on ne reconnaît pas sans lire son nom est à refaire.
