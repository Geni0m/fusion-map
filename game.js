(() => {
  const CLE = "fusion-map-v1", CLE_ESSAIS = "fusion-map-essais-v1";
  const recettes = new Map();
  const cle = (a, b) => [a, b].sort().join("+");
  for (const [a, b, r] of RECETTES) recettes.set(cle(a, b), r);

  const parElement = {}; // élément -> résultats possibles avec lui
  for (const id in ELEMENTS) parElement[id] = new Set();
  for (const [a, b, r] of RECETTES) { parElement[a].add(r); parElement[b].add(r); }

  const TOTAL = Object.keys(ELEMENTS).length;
  let decouverts = charger();
  let essais = chargerEssais(); // paires déjà tentées, réussies ou non
  let choixA = null, choixB = null, filtre = null, indice = null;

  const $ = (id) => document.getElementById(id);
  const grille = $("grille"), message = $("message"), resultat = $("resultat");

  function charger() {
    try {
      const data = JSON.parse(localStorage.getItem(CLE));
      if (Array.isArray(data)) return data.filter((id) => ELEMENTS[id]);
    } catch (e) { /* sauvegarde illisible : on repart de zéro */ }
    return [...DEPART];
  }
  function chargerEssais() {
    try {
      const data = JSON.parse(localStorage.getItem(CLE_ESSAIS));
      if (Array.isArray(data)) return new Set(data);
    } catch (e) { /* idem */ }
    return new Set();
  }
  function sauver() {
    localStorage.setItem(CLE, JSON.stringify(decouverts));
    localStorage.setItem(CLE_ESSAIS, JSON.stringify([...essais]));
  }

  // --- Calques : image fournie (DECOR.images) ou dessin SVG ---
  const monde = $("monde");
  const zones = { vallee: monde.querySelector(".zone") };
  const calquesImages = {};
  const parallaxe = []; // [élément DOM, profondeur]
  // Zones supplémentaires : leur fond vient de ZONES (decor.js)
  for (const [z, { nom, fond }] of Object.entries(ZONES)) {
    if (zones[z]) continue;
    const div = document.createElement("div");
    div.className = "zone";
    div.dataset.zone = z;
    div.innerHTML = `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${nom}">${fond}</svg>
      <div class="calques-images"></div><div class="voile"><b>?</b>${nom} : à découvrir</div>`;
    monde.appendChild(div);
    zones[z] = div;
  }

  // Éléments sans dessin : un emoji posé à l'emplacement prévu par PLACEMENT
  const SVG = "http://www.w3.org/2000/svg";
  const idCalque = (id) => ELEMENTS[id].layer || `emoji-${id}`;
  for (const [z, rangees] of Object.entries(PLACEMENT)) {
    const svg = zones[z].querySelector("svg");
    for (const { x, y, t, ids } of rangees) {
      const plan = document.createElementNS(SVG, "g");
      const liste = ids.split(" ");
      liste.forEach((id, i) => {
        const cx = x ?? ((i + 0.5) * 800) / liste.length;
        const cy = x == null ? y + (i % 2 ? 8 : -8) : y;
        plan.insertAdjacentHTML("beforeend", `<g id="${idCalque(id)}" class="layer">
          <circle class="halo" cx="${cx}" cy="${cy}" r="12"/>
          <text x="${cx}" y="${cy}" font-size="${t}">${ELEMENTS[id].emoji}</text></g>`);
      });
      svg.appendChild(plan);
      parallaxe.push([plan, 0.2 + (0.8 * y) / 450]);
    }
  }

  function creerImage(src, profondeur, toujours, zone = "vallee") {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.className = "layer img-layer" + (toujours ? " on" : "");
    img.style.zIndex = Math.round(profondeur * 100);
    zones[zone].querySelector(".calques-images").appendChild(img);
    parallaxe.push([img, profondeur]);
    return img;
  }
  if (DECOR.fond) creerImage(DECOR.fond, 0, true);
  for (const [id, src] of Object.entries(DECOR.images || {})) {
    if (ELEMENTS[id]) calquesImages[id] = creerImage(src, DECOR.profondeur[id] ?? 0.5, false, ELEMENTS[id].zone);
  }
  for (const [id, e] of Object.entries(ELEMENTS)) {
    const g = document.getElementById(idCalque(id));
    if (!g) continue;
    if (calquesImages[id]) g.remove();
    else if (e.layer) parallaxe.push([g, DECOR.profondeur[id] ?? 0.5]);
  }

  function montrerCalque(id, animer) {
    const calque = calquesImages[id] || document.getElementById(idCalque(id));
    if (!calque) return;
    zones[ELEMENTS[id].zone].classList.add("ouverte");
    calque.classList.add("on");
    if (animer) {
      allerVers(calque, ELEMENTS[id].zone);
      calque.classList.remove("flash");
      void calque.getBoundingClientRect();
      calque.classList.add("flash");
    }
  }

  // Fait défiler le monde pour centrer un calque (ou une zone entière)
  function allerVers(calque, zone) {
    const vue = monde.getBoundingClientRect();
    let cible = zones[zone].getBoundingClientRect();
    if (calque && calque.tagName !== "IMG") {
      const r = calque.getBoundingClientRect();
      if (r.width < vue.width) cible = r;
    }
    const doux = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    monde.scrollBy({ left: cible.left + cible.width / 2 - vue.left - vue.width / 2, behavior: doux ? "smooth" : "auto" });
  }

  function carte(id) {
    const e = ELEMENTS[id];
    return `<span class="emoji">${e.emoji}</span><span>${e.nom}</span>`;
  }

  const simplifier = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/gi, "oe").toLowerCase();

  function afficherGrille(nouveau) {
    const connus = new Set(decouverts);
    const texte = simplifier($("recherche").value.trim());
    const tries = decouverts
      .filter((id) => (!filtre || ELEMENTS[id].zone === filtre) && simplifier(ELEMENTS[id].nom).includes(texte))
      .sort((a, b) => ELEMENTS[a].nom.localeCompare(ELEMENTS[b].nom, "fr"));
    grille.innerHTML = "";
    for (const id of tries) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "el" + (id === nouveau ? " recent" : "");
      b.dataset.id = id;
      const fini = [...parElement[id]].every((r) => connus.has(r));
      b.innerHTML = carte(id) + (fini ? '<span class="fini" title="Plus rien à découvrir avec cet élément">✓</span>' : "");
      b.addEventListener("click", () => choisir(id));
      grille.appendChild(b);
    }
    if (!tries.length) grille.textContent = "Aucun élément ici pour l'instant.";
    marquerEssais();

    $("compteur").textContent = `${decouverts.length} / ${TOTAL}`;
    $("compteur-combos").textContent = `${[...essais].filter((c) => recettes.has(c)).length} / ${recettes.size} combinaisons`;
    afficherZones();
  }

  // Grise les éléments déjà essayés avec celui qui attend dans le creuset
  function marquerEssais() {
    const seul = choixA && !choixB ? choixA : choixB && !choixA ? choixB : null;
    for (const b of grille.children) {
      b.classList.toggle("choisi", b.dataset.id === seul);
      b.classList.toggle("essaye", !!seul && essais.has(cle(seul, b.dataset.id)));
    }
  }

  function afficherZones() {
    const nav = $("zones");
    if (!nav.children.length) {
      for (const z of [null, ...Object.keys(ZONES)]) {
        const b = document.createElement("button");
        b.type = "button";
        b.dataset.zone = z || "";
        b.addEventListener("click", () => {
          filtre = z;
          if (z) allerVers(null, z);
          afficherGrille();
        });
        nav.appendChild(b);
      }
    }
    for (const b of nav.children) {
      const z = b.dataset.zone;
      const total = Object.values(ELEMENTS).filter((e) => e.zone === z).length;
      const trouves = decouverts.filter((id) => ELEMENTS[id].zone === z).length;
      b.textContent = z ? `${ZONES[z].emoji} ${ZONES[z].nom} ${trouves}/${total}` : "Tout";
      b.setAttribute("aria-pressed", String((filtre || "") === z));
    }
  }

  function majSlots() {
    for (const [slot, id] of [[$("slot-a"), choixA], [$("slot-b"), choixB]]) {
      slot.innerHTML = id ? carte(id) : "?";
      slot.classList.toggle("rempli", !!id);
    }
  }

  let attente;
  function choisir(id) {
    if (!choixA) choixA = id;
    else if (!choixB) choixB = id;
    else { choixA = id; choixB = null; }
    resultat.innerHTML = "…";
    resultat.classList.remove("nouveau");
    majSlots();
    marquerEssais();
    if (choixA && choixB) { clearTimeout(attente); attente = setTimeout(fusionner, 250); };
  }

  function fusionner() {
    if (!choixA || !choixB) return; // un emplacement a été vidé entre-temps
    const paire = cle(choixA, choixB);
    const r = recettes.get(paire);
    const dejaEssaye = essais.has(paire);
    essais.add(paire);
    sauver();
    if (!r) {
      message.textContent = "Rien ne se passe…";
      document.querySelector(".creuset").classList.remove("secoue");
      void resultat.offsetWidth;
      document.querySelector(".creuset").classList.add("secoue");
      resultat.innerHTML = "✖";
    } else if (decouverts.includes(r)) {
      resultat.innerHTML = carte(r);
      message.textContent = dejaEssaye
        ? `Tu connais déjà cette combinaison : ${ELEMENTS[r].nom}.`
        : `Nouvelle combinaison pour ${ELEMENTS[r].emoji} ${ELEMENTS[r].nom} !`;
      afficherGrille();
    } else {
      decouverts.push(r);
      sauver();
      resultat.innerHTML = carte(r);
      resultat.classList.add("nouveau");
      message.textContent = `Nouveau : ${ELEMENTS[r].emoji} ${ELEMENTS[r].nom} !`;
      montrerCalque(r, true);
      annoncer(r);
      afficherGrille(r);
      if (decouverts.length === TOTAL) {
        message.textContent = "🎉 Bravo, tu as tout découvert ! Le monde est complet.";
      }
    }
    choixA = choixB = null;
    marquerEssais();
    setTimeout(majSlots, 600);
  }

  let minuterie;
  function annoncer(id) {
    const a = $("annonce");
    a.textContent = `${ELEMENTS[id].emoji} ${ELEMENTS[id].nom}` + ` · ${ZONES[ELEMENTS[id].zone].nom}`;
    a.classList.add("visible");
    clearTimeout(minuterie);
    minuterie = setTimeout(() => a.classList.remove("visible"), 2200);
  }

  $("slot-a").addEventListener("click", () => { choixA = null; majSlots(); marquerEssais(); });
  $("slot-b").addEventListener("click", () => { choixB = null; majSlots(); marquerEssais(); });

  $("btn-indice").addEventListener("click", () => {
    const possibles = RECETTES.filter(([a, b, r]) => decouverts.includes(a) && decouverts.includes(b) && !decouverts.includes(r));
    if (!possibles.length) { message.textContent = "Aucun indice : tu as tout trouvé !"; return; }
    // Premier appui : un ingrédient. Second appui : la combinaison complète.
    const nomme = (id) => `${ELEMENTS[id].emoji} ${ELEMENTS[id].nom}`;
    if (indice && possibles.includes(indice)) {
      message.textContent = `💡 Essaie ${nomme(indice[0])} + ${nomme(indice[1])}.`;
      return;
    }
    indice = possibles[Math.floor(Math.random() * possibles.length)];
    message.textContent = `💡 Essaie quelque chose avec ${nomme(indice[0])}… (rappuie pour la réponse)`;
  });
  $("recherche").addEventListener("input", () => afficherGrille());

  $("btn-reset").addEventListener("click", () => {
    if (!confirm("Effacer ta progression et recommencer ?")) return;
    clearTimeout(attente);
    decouverts = [...DEPART];
    essais = new Set();
    filtre = indice = null;
    $("recherche").value = "";
    sauver();
    document.querySelectorAll(".zone.ouverte").forEach((z) => z.classList.remove("ouverte"));
    document.querySelectorAll(".layer.on").forEach((l) => l.classList.remove("on"));
    decouverts.forEach((id) => montrerCalque(id, false));
    allerVers(null, "vallee");
    choixA = choixB = null;
    majSlots();
    afficherGrille();
    message.textContent = "Nouveau monde. Choisis deux éléments pour les fusionner.";
  });

  // --- Parallaxe ---
  const scene = $("scene");
  const bougeable = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cibleX = 0, cibleY = 0, x = 0, y = 0, enCours = false;
  function viser(nx, ny) {
    cibleX = nx; cibleY = ny;
    if (bougeable && !enCours) { enCours = true; requestAnimationFrame(bouger); }
  }
  function bouger() {
    x += (cibleX - x) * 0.08;
    y += (cibleY - y) * 0.08;
    const echelle = scene.getBoundingClientRect().width / 800; // px écran par unité SVG
    for (const [el, p] of parallaxe) {
      const dx = -x * DECOR.amplitude * p, dy = -y * DECOR.amplitude * p * 0.5;
      el.style.translate = el.tagName === "IMG" ? `${dx * echelle}px ${dy * echelle}px` : `${dx}px ${dy}px`;
    }
    enCours = Math.abs(cibleX - x) + Math.abs(cibleY - y) > 0.002; // au repos, on n'anime plus
    if (enCours) requestAnimationFrame(bouger);
  }
  document.querySelector(".decor").addEventListener("pointermove", (ev) => {
    const r = ev.currentTarget.getBoundingClientRect();
    viser(((ev.clientX - r.left) / r.width) * 2 - 1, ((ev.clientY - r.top) / r.height) * 2 - 1);
  });
  document.querySelector(".decor").addEventListener("pointerleave", () => viser(0, 0));
  window.addEventListener("deviceorientation", (ev) => {
    if (ev.gamma == null) return;
    viser(Math.max(-1, Math.min(1, ev.gamma / 25)), Math.max(-1, Math.min(1, (ev.beta - 45) / 25)));
  });
  // iPhone : l'accès à l'inclinaison doit être demandé après un geste de l'utilisateur
  if (typeof DeviceOrientationEvent !== "undefined" && DeviceOrientationEvent.requestPermission) {
    document.addEventListener("click", () => DeviceOrientationEvent.requestPermission().catch(() => {}), { once: true });
  }

  decouverts.forEach((id) => montrerCalque(id, false));
  afficherGrille();
  majSlots();
})();
