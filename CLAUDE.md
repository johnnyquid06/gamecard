# Yu-Gi-Hess

Jeu de cartes type TCG allégé, jouable dans le navigateur contre des bots ou entre amis. JavaScript sans compilation, une seule dépendance (`peerjs.js`) : ouvrir `index.html` suffit.

## Travailler avec l'auteur
- Réponses en français, minimalistes. Proposer un autre point de vue plutôt que valider. Ni tiret cadratin ni emoji.
- Débutant : faire le maximum soi-même, dire quoi faire ensuite. Petites itérations.

## Équipe
Alex est le directeur général. L'agent `directeur-production` compose l'équipe (`.claude/agents/`) en toute autonomie. Lui confier les demandes larges ; les petites vont directement à l'agent concerné.

## Nouvelle carte
Suivre le skill `carte` (`/carte <idée>`) : règle, noms et dessins proposés, choix d'Alex, puis tout est fait. Pas d'équilibrage à ce moment-là.

## Fichiers
- `briques.js` : briques des effets et texte généré des cartes
- `cartes.js` : cartes, données seules
- `decks.js` : composition de deck, decks de base, recherche par mot-clé (`MOTSCLES`)
- `regles.js` : moteur, sans affichage (à garder ainsi : le mode entre amis en dépend)
- `bot.js` : adversaires, trois niveaux (partie libre : 2)
- `ecran.js`, `style.css`, `index.html` : affichage. Rythme : constante `RYTHME` dans `ecran.js`
- `collection.js` : page Collection, cartes en grand avec recherche et filtres (`GROUPES`)
- `sprites.js` : dessins des cartes en pixels, 48 x 48, 4 teintes (clé = id). Fichier produit : ne pas le modifier à la main
- `outils/dessiner.js`, `outils/dessins/` : source des dessins. `node outils/dessiner.js` réécrit `sprites.js`. Style : `outils/dessins/CONSIGNES.md`
- `avatars.js` : les 9 avatars des joueurs, produit par `node outils/avatars.js` (dessins dedans). Ne pas le modifier à la main. Choix gardé sous la clé `duel-avatar-v1`
- `logo.svg`, `icone.svg`, `icone-ko.svg` : logo, icône d'onglet et de victoire, icône de défaite, produits par `node outils/logo.js`. Ne pas les modifier à la main
- `outils/pyramide.js` : la pyramide du fonsdé, emblème du jeu et dos des cartes. Après modification : `node outils/logo.js` puis `node outils/dessiner.js`
- `serie.js` : la série de cinq combats contre des PNJ (adversaires, PV, niveau de bot, decks) et sa progression, gardée dans le navigateur (clé `duel-serie-v1`)
- `arbitre.js` : partie entre amis, chez celui qui la crée : vrai état, vérification des coups, bots, chronos (`DELAIS`). Sans affichage ni réseau
- `salon.js` : code, liaison directe (PeerJS), liste des joueurs. L'écran s'y branche par `Ecran.reseau`
- `peerjs.js` : bibliothèque PeerJS 1.5.5, licence MIT. Ne pas la modifier
- `roue.js` : la roue du hasard à l'écran. Elle montre le tirage du moteur, elle ne décide de rien
- `animations.js` : animations d'attaque et d'effet, une par carte (clé = id), réglages en haut du fichier
- `musique.js` : musiques, partition et synthèse sans fichier audio. `menu` sur l'accueil (intro solennelle une fois par visite, puis boucle), `calme` en combat (Égypte de pacotille), rien sur l'écran de résultat. Nouveau morceau : l'ajouter à `PARTITIONS`, et le choisir dans `voulu`. Deux sons au choix sur l'accueil (clé `duel-son-v1`) : doux façon Nintendo DS, par défaut, ou 8-bit. Écran « Appuie pour allumer » avant le titre : sans ce geste, les navigateurs bloquent le son. Muet d'office dans un navigateur piloté (tests). Bouton muet sur l'accueil et en duel (clé `duel-muet-v1`). Mélodies originales, ne reprendre aucun air existant
- `icones.js` : image de secours d'une carte sans dessin (clé = id de `cartes.js`). Icônes game-icons.net, CC BY 3.0, crédit obligatoire
- `repliques.js` : la phrase de chaque personnage, sous la carte agrandie (clé = id)
- `nouvelles-cartes.md` : liste des 62 cartes ajoutées
- `a-equilibrer.md` : cartes à valeur provisoire, pour les sessions d'équilibrage

## Test
Avant chaque envoi, si un `.js` ou `style.css` a changé : `node outils/version.js` (sinon les navigateurs mélangent anciens et nouveaux fichiers ; le test le vérifie).

Après tout changement de règle ou de carte : `node tests/simuler.js 400`

Après tout changement de règle, de `bot.js` ou d'`arbitre.js` : `node tests/reseau.js` (parties entre amis simulées, rien ne doit fuiter ni bloquer)

## Règles décidées
- Pas d'énergie ni de sacrifice. Phases : pioche, strat, battle, stop. Héros à 15 PV ; à 2 joueurs, le second commence à 19 (21 en No limit, hors série).
- Soins (magies et effets) sans plafond : un héros peut dépasser ses PV de départ.
- 1 invocation normale par tour, qui n'attaque pas le tour où elle arrive. Spéciales sans limite, attaquent tout de suite.
- Hors unités, deux types seulement : magie et équipement. Aucun sous-type : les conditions sont écrites sur la carte.
- Magie : depuis la main pendant son tour, ou posée face cachée puis jouée pendant le tour adverse, en réponse à une action, avant son effet. 3 au maximum sur sa table.
- Magie jouable depuis la main au tour adverse : rare, très chère en points ou très situationnelle. Ta gueule (`deLaMain`, 8 points) ne change pas d'effet.
- Magie qui reste (`reste`) : jusqu'à destruction, pour une `duree`, ou contre un `loyer` en PV au début de son tour.
- Équipement : depuis la main, pendant son tour, sur une de ses unités visibles. Sans limite, jamais posé, ne prend pas de place. Ce n'est pas une magie ; Rouille et Table renversée le détruisent.
- Pouvoir : effet d'unité que le joueur active quand il veut pendant son tour (Strat ou Battle), une fois par tour et par unité. Unité visible, elle peut attaquer quand même ; un coût éventuel est écrit sur la carte (`prixPouvoir`). L'adversaire peut répondre.
- Unités faibles : gros atout. Fortes : peu d'atout ou une contrepartie.
- Unité sur le terrain : façon carte Yu-Gi-Oh de l'anime. Rectangle debout en attaque, couché en entier en défense (texte de côté assumé), sans nom ni logo : dessin, attaque en rouge à gauche, défense en noir à droite. Largeur prévue pour 5 cartes couchées. Couleur du cadre : état de l'effet.
- Exclus : shifumi, invocation rituelle, types de monstre.
- Hasard en cours de partie : réservé à l'archétype hasard (effet `roue`, et `loterie` de Vibecoder). Le moteur tire, chances écrites sur la carte, et l'écran montre une roue dont les quartiers ont la taille des chances. Le bot ne connaît jamais le résultat d'avance.
- Série : 5 combats (contre 1, 2, 1, 2 puis 3 adversaires, plus durs à partir du troisième), chacun pour soi, sans scénario. Défaite : on recommence le combat, pas la série. Toutes les cartes sont disponibles dès le début : rien à débloquer.
- Entre potes : 2 à 4 joueurs par code, sans serveur à nous, bots pour compléter. Le créateur arbitre : s'il ferme, la partie s'arrête. Un joueur parti est remplacé par un bot, sans retour possible pour l'instant. Chrono : 60 s par action, 15 s pour répondre. Hors bilan. Chaque joueur ne reçoit que ce qu'il a le droit de voir (`vuePour`, `evenementsPour`).
- Joueur attendu : sablier rouge à côté de son nom dès qu'on joue à plusieurs, avec ses secondes entre potes (message `chrono` de l'arbitre). À 15 secondes de la fin de son tour, il se fait engueuler par la voix de son navigateur (`RALE` dans `musique.js`), muet avec la musique.
- Carte connue du joueur : en grand au survol, sur le côté, ou au toucher, même hors de son tour. Les équipements portés par l'unité sont résumés dessous. Pas de survol pour une carte en main dont le texte est déjà affiché.
- Avatars : parodies de personnalités publiques (nom déformé, dessin original, rien de sexuel, jamais un particulier) et types inventés. Cette exception ne vaut pas pour les cartes. Les bots gardent leur portrait de robot.
- Mode aléatoire (`TIRAGES` dans `decks.js`) : même tirage pour le joueur et les bots, nouveau deck à chaque partie. Équilibré : 35 à 40 cartes, 140 à 150 points, doubles favorisés. Full : 40 cartes au hasard pur, second à 21 PV. 2 exemplaires max dans les deux.
- Decks de 30 à 40 cartes, 2 exemplaires max. Normal : budget de 120 points. No limit : sans budget.
- Titre : Yu-Gi-Hess, parodie assumée. Logo original, ne rien copier du vrai.
- Noms de cartes sans personne réelle ni marque. Jeu privé entre amis adultes : humour trash assumé.
- Noms : 22 caractères maximum, aucun mot de plus de 11 lettres (affichage mobile).
