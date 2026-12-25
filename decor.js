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
// Le fond remplace celui de la vallée ; chaque image s'affiche dans la zone de son élément.

const DECOR = {
  amplitude: 14,          // décalage maximal en pixels (sur une scène de 800 px de large)
  fond: null,             // ex. "images/fond.png" : image toujours visible derrière tout

  // élément -> profondeur
  profondeur: {
    air: 0, etoile: 0.04, feu: 0.08, arcenciel: 0.15, nuage: 0.2, pluie: 0.22, orage: 0.24,
    oiseau: 0.3, montagne: 0.3, neige: 0.3, lave: 0.35, vapeur: 0.4, terre: 0.5, plante: 0.5,
    chateau: 0.5, champ: 0.6, moulin: 0.6, eau: 0.6, sable: 0.7, lac: 0.7, poisson: 0.7,
    bateau: 0.72, riviere: 0.7, foret: 0.7, pont: 0.8, arbre: 0.8, animal: 0.8,
    energie: 0.5, metal: 0.6, poussiere: 0.8, outil: 0.95,
    boue: 0.9, pierre: 0.9, vie: 0.9, maison: 0.9, village: 0.9, bois: 0.9, humain: 1,
  },

  // élément -> image (laisser vide pour garder le dessin)
  images: {
    // riviere: "images/riviere.png",
    // volcan : lave: "images/volcan.png",
  },
};

// Les zones du monde, de gauche à droite. Une zone reste voilée tant qu'aucun
// de ses éléments n'est découvert. fond : dessin SVG sur une scène de 800 x 450.
const ZONES = {
  vallee: { nom: "Vallée", emoji: "🏞️" }, // dessinée dans index.html
  cote: { nom: "Côte", emoji: "🌊", fond: `
    <rect x="-40" y="-40" width="880" height="530" fill="#a9dcf7"/>
    <rect x="-40" y="85" width="880" height="405" fill="#2f8fc9"/>
    <path d="M-40 185 Q200 170 400 185 T840 185 V490 H-40Z" fill="#2377ad"/>
    <path d="M-40 298 Q200 276 420 298 T840 286 V490 H-40Z" fill="#f2d59b"/>
    <path d="M-40 298 Q200 276 420 298 T840 286" stroke="#fff" stroke-width="5" fill="none" opacity="0.7"/>` },
  campagne: { nom: "Campagne", emoji: "🚜", fond: `
    <rect x="-40" y="-40" width="880" height="530" fill="#bfe6ff"/>
    <path d="M-40 150 Q120 70 300 140 T620 120 T840 150 V490 H-40Z" fill="#9ccc65"/>
    <path d="M-40 215 Q220 180 420 210 T840 200 V490 H-40Z" fill="#7cb342"/>
    <path d="M-40 300 Q220 280 420 300 T840 290 V490 H-40Z" fill="#a9774a"/>
    <path d="M-40 318 Q220 298 420 318 T840 308 M-40 338 Q220 318 420 338 T840 328 M-40 358 Q220 338 420 358 T840 348" stroke="#8d5f38" stroke-width="4" fill="none"/>
    <path d="M-40 378 Q220 362 420 378 T840 370 V490 H-40Z" fill="#dcb27c"/>` },
  ville: { nom: "Ville", emoji: "🏙️", fond: `
    <rect x="-40" y="-40" width="880" height="530" fill="#ffd9b8"/>
    <path d="M-40 200 V130 H30 V90 H90 V140 H150 V70 H200 V120 H280 V95 H340 V150 H420 V80 H470 V125 H550 V60 H600 V135 H680 V100 H740 V145 H840 V200Z" fill="#d9a994"/>
    <rect x="-40" y="190" width="880" height="300" fill="#a5b68d"/>
    <rect x="-40" y="262" width="880" height="62" fill="#59606e"/>
    <path d="M-40 293 H840" stroke="#ffe08a" stroke-width="4" stroke-dasharray="26 20"/>
    <rect x="-40" y="324" width="880" height="166" fill="#cfd3d8"/>` },
  espace: { nom: "Espace", emoji: "🪐", fond: `
    <rect x="-40" y="-40" width="880" height="530" fill="#12143a"/>
    <ellipse cx="420" cy="170" rx="420" ry="90" fill="#3a2a78" opacity="0.6" transform="rotate(-12 420 170)"/>
    <g fill="#fff"><circle cx="40" cy="120" r="2"/><circle cx="130" cy="30" r="1.5"/><circle cx="215" cy="150" r="2"/><circle cx="330" cy="25" r="1.5"/><circle cx="450" cy="130" r="2"/><circle cx="560" cy="20" r="2"/><circle cx="655" cy="150" r="1.5"/><circle cx="770" cy="40" r="2"/><circle cx="90" cy="270" r="1.5"/><circle cx="380" cy="265" r="2"/><circle cx="700" cy="270" r="1.5"/></g>
    <path d="M-40 350 Q380 290 840 350 V490 H-40Z" fill="#9a9db0"/>
    <g fill="#7f8297"><ellipse cx="120" cy="430" rx="45" ry="9"/><ellipse cx="430" cy="345" rx="34" ry="6"/><ellipse cx="670" cy="435" rx="50" ry="9"/></g>` },
  legendes: { nom: "Légendes", emoji: "🐉", fond: `
    <rect x="-40" y="-40" width="880" height="530" fill="#4b3b7a"/>
    <rect x="-40" y="100" width="880" height="180" fill="#8a5a9e"/>
    <polygon points="-40,230 80,110 170,190 300,90 420,200 560,100 680,190 780,120 840,180 840,300 -40,300" fill="#5b4688"/>
    <path d="M-40 220 Q220 195 420 222 T840 212 V490 H-40Z" fill="#3f7a63"/>
    <path d="M-40 315 Q220 295 420 315 T840 305 V490 H-40Z" fill="#2f5d50"/>
    <path d="M-40 395 Q220 380 420 395 T840 385 V490 H-40Z" fill="#3a3344"/>` },
};

// Emplacement des éléments affichés en emoji, dans leur zone.
// Rangée : y = hauteur du centre, t = taille, ids répartis de gauche à droite sur toute la largeur.
// Pour placer un élément à la main, ajoute x (centre) à une rangée d'un seul élément.
const PLACEMENT = {
  vallee: [
    { x: 300, y: 335, t: 22, ids: "miel" }, { x: 330, y: 318, t: 20, ids: "abeille" },
    { x: 345, y: 352, t: 24, ids: "fleur" }, { x: 420, y: 385, t: 24, ids: "papillon" },
    { x: 225, y: 318, t: 26, ids: "ours" }, { x: 25, y: 372, t: 26, ids: "loup" },
    { x: 210, y: 416, t: 18, ids: "ecureuil" }, { x: 385, y: 352, t: 24, ids: "renard" },
    { x: 355, y: 385, t: 22, ids: "serpent" }, { x: 710, y: 306, t: 20, ids: "hibou" },
    { x: 162, y: 330, t: 18, ids: "araignee" }, { x: 395, y: 418, t: 22, ids: "herisson" },
    { x: 470, y: 400, t: 22, ids: "grenouille" }, { x: 425, y: 432, t: 20, ids: "escargot" },
    { x: 20, y: 408, t: 24, ids: "champignon" }, { x: 20, y: 436, t: 24, ids: "fougere" },
  ],
  cote: [
    { y: 72, t: 60, ids: "tornade glace phare paquebot port ile" },
    { y: 150, t: 48, ids: "pingouin phoque baleine surf pirate dauphin requin" },
    { y: 230, t: 44, ids: "ocean plongeur pieuvre tropical tortue corail peche" },
    { y: 335, t: 48, ids: "crocodile homard palmier vacances" },
    { y: 408, t: 38, ids: "crabe coquillage coco sel" },
  ],
  campagne: [
    { y: 110, t: 58, ids: "grange pomme tournesol raisin mais tracteur" },
    { y: 190, t: 46, ids: "vache cheval mouton cochon fermier chien chat" },
    { y: 262, t: 38, ids: "poule oeuf lapin souris laine vetement" },
    { y: 330, t: 38, ids: "carotte tomate citrouille the cafe sucre" },
    { y: 410, t: 38, ids: "pain lait fromage viande pizza vin gateau chocolat cremeglacee" },
  ],
  ville: [
    { y: 50, t: 44, ids: "avion internet fete amour ampoule musique" },
    { y: 135, t: 62, ids: "ville usine gratteciel hopital ecole musee banque stade" },
    { y: 222, t: 44, ids: "statue fontaine horloge famille bebe medecin petrole charbon" },
    { y: 290, t: 46, ids: "route voiture police pompier velo train roue" },
    { y: 355, t: 38, ids: "brique verre papier livre art cinema" },
    { y: 415, t: 38, ids: "television ordinateur telephone robot argent" },
  ],
  espace: [
    { y: 70, t: 66, ids: "soleil comete galaxie planete lune" },
    { y: 170, t: 54, ids: "supernova satellite trounoir ovni eclipse nuit" },
    { y: 270, t: 52, ids: "fusee temps alien" },
    { y: 385, t: 50, ids: "antenne astronaute telescope chimie aimant" },
  ],
  legendes: [
    { y: 65, t: 54, ids: "ange dragon fee chauvesouris fantome genie" },
    { y: 165, t: 48, ids: "magie voyance magicien licorne elfe arc demon" },
    { y: 260, t: 46, ids: "roi couronne princesse chevalier epee bouclier" },
    { y: 345, t: 44, ids: "vampire zombie tombe ninja dinosaure sirene" },
    { y: 418, t: 38, ids: "grotte squelette fossile or diamant potion" },
  ],
};
