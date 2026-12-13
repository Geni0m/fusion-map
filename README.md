# Fusion Map

Un petit jeu de fusion d'éléments : combine deux éléments pour en découvrir un nouveau, et regarde le paysage se construire à chaque découverte.

- `elements.js` : la liste des éléments et des recettes (facile à enrichir).
- `index.html` : le décor en SVG, un calque `l-…` par élément visible.
- `game.js` : la logique du jeu, avec sauvegarde dans le navigateur (localStorage).

Pour ajouter un élément : ajoute-le dans `ELEMENTS`, ajoute sa recette dans `RECETTES`, et, s'il doit apparaître dans le décor, ajoute un `<g id="l-…" class="layer">` dans le SVG.
