---
name: carte
description: Crée une nouvelle carte de Yu-Gi-Hess à partir d'une idée d'Alex, de la règle au dessin. À utiliser dès qu'il propose ou décrit une carte à ajouter, même en vrac et sans nommer le skill.
argument-hint: l'idée de la carte, en vrac
---
# Nouvelle carte

Deux temps : proposer, puis tout faire. Un seul arrêt entre les deux, pour le choix d'Alex.
Pas d'équilibrage ici : ni mesure, ni débat sur la force. Cela se règle dans des sessions à part.

## 1. Proposer (aucun fichier modifié)

Lire `cartes.js`, `briques.js` et `repliques.js`, puis répondre en un seul message court.

**La règle.** Traduire l'idée dans les règles décidées (`CLAUDE.md`) et les briques existantes.
- Donner le type, les chiffres et le texte tel qu'il sera affiché : l'obtenir avec `Briques.texte(carte)`, pas de mémoire.
- Dire en une ligne ce qui a changé par rapport à l'idée, et pourquoi. Si une règle décidée l'interdit (dés, sacrifice, type de monstre...), proposer la version la plus proche.
- Si une carte existante fait déjà presque pareil, la nommer.
- Brique manquante : le dire et décrire la règle exacte à ajouter. Trancher soi-même les cas ambigus (unité cachée, partie à 4, durée) et l'annoncer. Ne poser une question que si la réponse change la carte.
- Niveau ou points : repris de la carte la plus proche, sans commentaire.

**Trois noms**, vraiment différents, et le préféré. Suivre les règles de `.claude/agents/scenariste.md`. Compter : 22 caractères maximum, aucun mot de plus de 11 lettres. Unité : nom de personnage, avec une réplique de 80 caractères maximum par nom. Magie ou équipement : nom d'objet ou d'évènement, qui évoque l'effet ; pas de réplique.

**Trois idées de dessin**, une ligne chacune : sujet, pose ou cadrage, accessoire. Suivre `outils/dessins/CONSIGNES.md`. Elles doivent marcher avec le nom préféré ; signaler celle qui dépend d'un autre nom. Éviter ce qui ressemble à une carte déjà dessinée.

Finir en demandant le choix, par exemple « 2B », ou « go » pour prendre les préférés. Puis s'arrêter.
Si Alex a déjà donné le nom, le dessin ou dit de tout faire seul, ne pas redemander.

## 2. Faire

Choisir un `id` court, sans accent, inutilisé. Il ne changera plus : les decks enregistrés s'en servent.

1. `cartes.js` : une ligne, avant les jetons.
2. Brique nouvelle seulement : `briques.js` (avec son texte, et `PROPRIETES` pour une propriété), `regles.js` pour le moteur, `bot.js` si le bot doit savoir s'en servir, `MOTSCLES` dans `decks.js` si elle se cherche. Ajouter un test ciblé dans `tests/simuler.js`.
3. `repliques.js` : la réplique, pour une unité.
4. `animations.js` : une ligne dans `ANIM_CARTES`, plus une dans `ANIM_EFFETS` si l'effet d'une unité ne ressemble pas à son attaque. Prendre une animation de base et une forme existantes ; une nouvelle forme si aucune ne colle.
5. `outils/dessins/nouvelles.js` : le dessin (voir plus bas).
6. `tests/simuler.js` : augmenter le nombre de cartes (`PIOCHABLES.length`), et les listes de recherche si le test le demande.
7. `a-equilibrer.md` : une ligne avec la carte et sa valeur provisoire.

### Le dessin
- Relire `CONSIGNES.md`, et deux ou trois dessins proches dans `outils/dessiner.js` ou `outils/dessins/` pour garder le même trait.
- Aperçu, dans le dossier temporaire de la session : `node outils/dessiner.js --lot nouvelles --planche <a.html> --gros <id>`, puis capture avec Edge ou Chrome (`--headless=new --screenshot=<a.png> --window-size=1000,700 <a.html>`), puis Read de l'image. Supprimer l'ancienne capture avant, et attendre que la nouvelle existe : le navigateur rend la main trop tôt.
- Regarder aussi la version à 48 px en haut de la planche. Deux ou trois passes de correction. Sujet méconnaissable sans le nom : recommencer.
- Quand c'est bon : `node outils/dessiner.js` (sans `--lot`) pour écrire `sprites.js`. Ne jamais modifier `sprites.js` à la main.

### Vérifier et envoyer
1. `node outils/version.js`, puis `node tests/simuler.js 400`. Le test refuse une carte sans dessin, sans animation, sans réplique ou au nom trop long. Ses pourcentages de victoire ne sont pas à commenter.
2. Relire `git diff --stat` : hors `sprites.js` et `index.html`, seuls les fichiers ci-dessus changent.
3. Commit et push sur `main`, message en français : `Ajoute la carte <nom>`.

Rendre : le nom, le texte final, ce qui a été ajouté comme brique, et où la voir (page Collection). Trois ou quatre lignes.
