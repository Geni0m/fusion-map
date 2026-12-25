# Fusion Map

Un petit jeu de fusion d'éléments : combine deux éléments pour en découvrir un nouveau, et regarde le paysage se construire à chaque découverte.

- `elements.js` : la liste des éléments et la zone où chacun apparaît.
- `recettes.js` : les combinaisons, rangées par résultat.
- `decor.js` : les zones du monde, l'emplacement des éléments, la parallaxe et les images personnalisées.
- `index.html` : la page et la vallée dessinée en SVG (un calque `l-…` par élément dessiné).
- `game.js` : la logique du jeu, avec sauvegarde dans le navigateur (localStorage).

Pour ajouter un élément : ajoute-le dans `ELEMENTS` avec sa zone, ajoute ses combinaisons dans `recettes.js`, puis place-le dans `PLACEMENT` (`decor.js`) pour qu'il apparaisse en emoji, ou dessine-lui un calque `<g id="l-…" class="layer">` dans `index.html`.
Quand tu modifies un fichier, augmente le `?v=` dans `index.html` pour que les navigateurs chargent la nouvelle version.
