(() => {
  const CLE = "fusion-map-v1";
  const recettes = new Map();
  const cle = (a, b) => [a, b].sort().join("+");
  for (const [a, b, r] of RECETTES) recettes.set(cle(a, b), r);

  let decouverts = charger();
  let choixA = null, choixB = null;

  const $ = (id) => document.getElementById(id);
  const grille = $("grille"), message = $("message"), resultat = $("resultat");

  function charger() {
    try {
      const data = JSON.parse(localStorage.getItem(CLE));
      if (Array.isArray(data)) return data.filter((id) => ELEMENTS[id]);
    } catch (e) { /* sauvegarde illisible : on repart de zéro */ }
    return [...DEPART];
  }
  function sauver() { localStorage.setItem(CLE, JSON.stringify(decouverts)); }

  // --- Calques : image fournie (DECOR.images) ou dessin SVG ---
  const zoneImages = $("calques-images");
  const calquesImages = {};
  const parallaxe = []; // [élément DOM, profondeur]

  function creerImage(src, profondeur, toujours) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.className = "layer img-layer" + (toujours ? " on" : "");
    img.style.zIndex = Math.round(profondeur * 100);
    zoneImages.appendChild(img);
    parallaxe.push([img, profondeur]);
    return img;
  }
  if (DECOR.fond) creerImage(DECOR.fond, 0, true);
  for (const [id, src] of Object.entries(DECOR.images || {})) {
    if (ELEMENTS[id]) calquesImages[id] = creerImage(src, DECOR.profondeur[id] ?? 0.5);
  }
  for (const [id, e] of Object.entries(ELEMENTS)) {
    const g = e.layer && document.getElementById(e.layer);
    if (!g) continue;
    if (calquesImages[id]) g.remove();
    else parallaxe.push([g, DECOR.profondeur[id] ?? 0.5]);
  }

  function montrerCalque(id, animer) {
    const calque = calquesImages[id] || (ELEMENTS[id].layer && document.getElementById(ELEMENTS[id].layer));
    if (!calque) return;
    calque.classList.add("on");
    if (animer) {
      calque.classList.remove("flash");
      void calque.getBoundingClientRect();
      calque.classList.add("flash");
    }
  }

  function carte(id) {
    const e = ELEMENTS[id];
    return `<span class="emoji">${e.emoji}</span><span>${e.nom}</span>`;
  }

  function afficherGrille(nouveau) {
    grille.innerHTML = "";
    const tries = [...decouverts].sort((a, b) => ELEMENTS[a].nom.localeCompare(ELEMENTS[b].nom, "fr"));
    for (const id of tries) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "el" + (id === nouveau ? " recent" : "");
      b.innerHTML = carte(id);
      b.addEventListener("click", () => choisir(id));
      grille.appendChild(b);
    }
    $("compteur").textContent = `${decouverts.length} / ${Object.keys(ELEMENTS).length}`;
  }

  function majSlots() {
    for (const [slot, id] of [[$("slot-a"), choixA], [$("slot-b"), choixB]]) {
      slot.innerHTML = id ? carte(id) : "?";
      slot.classList.toggle("rempli", !!id);
    }
  }

  function choisir(id) {
    if (!choixA) choixA = id;
    else if (!choixB) choixB = id;
    else { choixA = id; choixB = null; }
    resultat.innerHTML = "…";
    resultat.classList.remove("nouveau");
    majSlots();
    if (choixA && choixB) setTimeout(fusionner, 250);
  }

  function fusionner() {
    const r = recettes.get(cle(choixA, choixB));
    if (!r) {
      message.textContent = "Rien ne se passe…";
      document.querySelector(".creuset").classList.remove("secoue");
      void resultat.offsetWidth;
      document.querySelector(".creuset").classList.add("secoue");
      resultat.innerHTML = "✖";
    } else if (decouverts.includes(r)) {
      resultat.innerHTML = carte(r);
      message.textContent = `Déjà découvert : ${ELEMENTS[r].nom}.`;
    } else {
      decouverts.push(r);
      sauver();
      resultat.innerHTML = carte(r);
      resultat.classList.add("nouveau");
      message.textContent = `Nouveau : ${ELEMENTS[r].emoji} ${ELEMENTS[r].nom} !`;
      montrerCalque(r, true);
      annoncer(r);
      afficherGrille(r);
      if (decouverts.length === Object.keys(ELEMENTS).length) {
        message.textContent = "🎉 Bravo, tu as tout découvert ! Le monde est complet.";
      }
    }
    choixA = choixB = null;
    setTimeout(majSlots, 600);
  }

  let minuterie;
  function annoncer(id) {
    const a = $("annonce");
    a.textContent = `${ELEMENTS[id].emoji} ${ELEMENTS[id].nom}` + (ELEMENTS[id].layer ? " apparaît !" : " découvert !");
    a.classList.add("visible");
    clearTimeout(minuterie);
    minuterie = setTimeout(() => a.classList.remove("visible"), 2200);
  }

  $("slot-a").addEventListener("click", () => { choixA = null; majSlots(); });
  $("slot-b").addEventListener("click", () => { choixB = null; majSlots(); });

  $("btn-indice").addEventListener("click", () => {
    const possibles = RECETTES.filter(([a, b, r]) => decouverts.includes(a) && decouverts.includes(b) && !decouverts.includes(r));
    if (!possibles.length) { message.textContent = "Aucun indice : tu as tout trouvé !"; return; }
    const [a] = possibles[Math.floor(Math.random() * possibles.length)];
    message.textContent = `💡 Essaie quelque chose avec ${ELEMENTS[a].emoji} ${ELEMENTS[a].nom}…`;
  });

  $("btn-reset").addEventListener("click", () => {
    if (!confirm("Effacer ta progression et recommencer ?")) return;
    decouverts = [...DEPART];
    sauver();
    document.querySelectorAll(".layer.on").forEach((l) => l.classList.remove("on"));
    decouverts.forEach((id) => montrerCalque(id, false));
    choixA = choixB = null;
    majSlots();
    afficherGrille();
    message.textContent = "Nouveau monde. Choisis deux éléments pour les fusionner.";
  });

  // --- Parallaxe ---
  const scene = $("scene");
  let cibleX = 0, cibleY = 0, x = 0, y = 0;
  function bouger() {
    x += (cibleX - x) * 0.08;
    y += (cibleY - y) * 0.08;
    const echelle = scene.getBoundingClientRect().width / 800; // px écran par unité SVG
    for (const [el, p] of parallaxe) {
      const dx = -x * DECOR.amplitude * p, dy = -y * DECOR.amplitude * p * 0.5;
      el.style.translate = el.tagName === "IMG" ? `${dx * echelle}px ${dy * echelle}px` : `${dx}px ${dy}px`;
    }
    requestAnimationFrame(bouger);
  }
  document.querySelector(".decor").addEventListener("pointermove", (ev) => {
    const r = ev.currentTarget.getBoundingClientRect();
    cibleX = ((ev.clientX - r.left) / r.width) * 2 - 1;
    cibleY = ((ev.clientY - r.top) / r.height) * 2 - 1;
  });
  document.querySelector(".decor").addEventListener("pointerleave", () => { cibleX = cibleY = 0; });
  window.addEventListener("deviceorientation", (ev) => {
    if (ev.gamma == null) return;
    cibleX = Math.max(-1, Math.min(1, ev.gamma / 25));
    cibleY = Math.max(-1, Math.min(1, (ev.beta - 45) / 25));
  });
  // iPhone : l'accès à l'inclinaison doit être demandé après un geste de l'utilisateur
  if (typeof DeviceOrientationEvent !== "undefined" && DeviceOrientationEvent.requestPermission) {
    document.addEventListener("click", () => DeviceOrientationEvent.requestPermission().catch(() => {}), { once: true });
  }
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(bouger);

  decouverts.forEach((id) => montrerCalque(id, false));
  afficherGrille();
  majSlots();
})();
