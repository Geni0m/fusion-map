// Réglages du décor.
//
// PROFONDEUR : de 0 (très loin, ne bouge pas) à 1 (tout près, bouge beaucoup).
// Chaque calque est décalé selon la position de la souris ou l'inclinaison du téléphone.
//
// IMAGES : pour remplacer un dessin par ta propre image, mets un PNG à fond transparent
// dans le dossier images/, de la même taille que l'image de fond (format 16:9 conseillé,
// par exemple 1600 x 900), avec l'objet déjà placé au bon endroit. Puis indique son chemin
// ci-dessous. Un élément sans image garde son dessin SVG.
// Les images passent devant les dessins. Si tu indiques un fond, il cache tous les dessins :
// dans ce cas, fournis une image pour chaque élément que tu veux voir.

const DECOR = {
  amplitude: 14,          // décalage maximal en pixels (sur une scène de 800 px de large)
  fond: null,             // ex. "images/fond.png" : image toujours visible derrière tout

  // élément -> profondeur
  profondeur: {
    air: 0, etoile: 0.04, feu: 0.08, arcenciel: 0.15, nuage: 0.2, pluie: 0.22, orage: 0.24,
    oiseau: 0.3, montagne: 0.3, neige: 0.3, lave: 0.35, vapeur: 0.4, terre: 0.5, plante: 0.5,
    chateau: 0.5, champ: 0.6, moulin: 0.6, eau: 0.6, sable: 0.7, lac: 0.7, poisson: 0.7,
    bateau: 0.72, riviere: 0.7, foret: 0.7, pont: 0.8, arbre: 0.8, animal: 0.8,
    boue: 0.9, pierre: 0.9, vie: 0.9, maison: 0.9, village: 0.9, bois: 0.9, humain: 1,
  },

  // élément -> image (laisser vide pour garder le dessin)
  images: {
    // riviere: "images/riviere.png",
    // volcan : lave: "images/volcan.png",
  },
};
