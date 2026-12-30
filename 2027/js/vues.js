"use strict";
/* Synapse 2027 : accueil et en-tête de chapitre, autour de l'image découpée (image.js).
   Chargé avant app.js, qui appelle ces vues si elles existent ; elles utilisent les fonctions d'app.js. */
const MANIERE = ["en grands pixels", "aux pixels triés", "découpé par un arbre", "caché dans le bruit", "envoyé en paquets"];
const MANIERE_OU = ["c1.1", "c2.1", "c3.2", "c4.4", "c5.1"];
const dureeEtapes = l => l.reduce((a, e) => a + MINUTES[e.t], 0), arrondi5 = m => Math.round(m / 5) * 5;
const questionDe = c => PARCOURS.findIndex(p => p.chapitres.includes(c));
const part = c => { const a = avancement(c); return a.n ? a.f / a.n : 0; };
const phraseEtat = a => a.fini ? "Chapitre terminé : ton morceau d'image est net." : a.f ? `${a.f} étape${a.f > 1 ? "s" : ""} sur ${a.n} : l'image se précise.` : "Valide une étape, et l'image commence à se préciser.";
/* un mot composé d'une question (« devient-il ») ne se coupe pas en fin de ligne */
const titreEntier = t => h(t).replace(/\S*-\S+/g, m => `<span class="ns">${m}</span>`);
let peinture = 0;                                   // numéro de la vue en cours : une image en retard ne repeint pas la suivante

let ouverture = true;                               // l'image se montre nette une fois, à l'arrivée sur l'accueil

const VUES = {
  accueil() {
    const suite = prochainChapitre(), commence = Object.keys(S.faits).length > 0, moi = ++peinture;
    const lien = suite ? `#/c/${suite.id}/${premierAFaire(suite)}` : "#/profil";
    const finis = PARCOURS.flatMap(p => p.chapitres).filter(c => avancement(c).fini).length;
    delete document.documentElement.dataset.q;
    app().innerHTML = `
    <section class="hero une">
      <div class="une-texte">
        <h1>${h(CONF.accroche)}</h1>
        <div><p>${h(CONF.presentation)}</p>
          <div class="actions"><a class="btn gros" href="${lien}">${!suite ? "Voir mon profil" : commence ? `Reprendre le chapitre ${suite.num}` : "Commencer le premier chapitre"}</a><a class="btn lien" href="presentation.html">Diaporama de présentation</a></div></div>
      </div>
      <div class="mosaique">
        <canvas role="img" aria-label="Un martin-pêcheur prend son envol au-dessus d'une rivière. L'image est découpée en vingt morceaux, un par chapitre ; ${finis} ${finis > 1 ? "sont nets" : "est net"}."></canvas>
        <ol>${Array.from({ length: 20 }, (_, n) => { const q = n % 5, r = Math.floor(n / 5), c = PARCOURS[q].chapitres[r], a = avancement(c);
          return `<li><a href="#/c/${c.id}/${premierAFaire(c)}" class="q${q + 1}${a.fini ? " fait" : ""}" data-q="${q}" data-r="${r}" aria-label="Chapitre ${c.num}, ${h(c.titre)}, ${a.f} étapes sur ${a.n}"><b>${c.num}</b><span>${h(c.titre)}</span></a></li>`; }).join("")}</ol>
      </div>
      <p class="une-legende">${finis ? `<strong>${finis} morceau${finis > 1 ? "x" : ""} net${finis > 1 ? "s" : ""} sur 20.</strong>` : "<strong>Vingt chapitres, vingt morceaux d'image.</strong>"} Chaque étape validée rend le sien plus net. Le site suit le projet de programme qui doit succéder à SNT à la rentrée 2027.</p>
    </section>
    <section class="questions" aria-label="Les cinq questions du programme">${PARCOURS.map((p, k) => `
      <section class="q${k + 1}" aria-labelledby="t-${p.id}">
        <p class="maniere">Question ${k + 1}</p>
        <h2 id="t-${p.id}">${titreEntier(p.titre)}</h2>
        <ol class="chapitres">${p.chapitres.map((c, r) => { const a = avancement(c);
          return `<li class="${a.fini ? "fait" : ""}"><a href="#/c/${c.id}/${premierAFaire(c)}"><canvas data-q="${k}" data-r="${r}" aria-hidden="true"></canvas><span class="txt"><strong>${c.num} ${h(c.titre)}</strong><span class="resume">${h(c.resume)}</span><span class="etat">${a.f ? `${a.f} étape${a.f > 1 ? "s" : ""} sur ${a.n}` : `${arrondi5(dureeEtapes(c.etapes))} min${pauseDe(c) ? ", en deux séances" : ""}`}</span>${a.f ? `<span class="jauge"><i style="width:${100 * part(c)}%"></i></span>` : ""}</span></a></li>`; }).join("")}</ol>
        <p class="pourquoi">Morceaux ${MANIERE[k]} : <a href="#/c/${MANIERE_OU[k]}/0">tu sauras pourquoi au chapitre ${chapParId(MANIERE_OU[k]).num}</a>.</p>
      </section>`).join("")}</section>`;
    Dessin.charger().then(() => { if (moi === peinture) VUES.mosaique(); });
  },
  mosaique() {
    const c = $(".mosaique canvas"); if (!c) return;
    const x = Dessin.taille(c), W = c.width, H = c.height, j = Math.max(2, Math.round(W / 640));
    const rect = (q, r) => { const a = Math.round(q * W / 5), b = Math.round(r * H / 4); return { x: a + (q ? j / 2 : 0), y: b + (r ? j / 2 : 0), l: Math.round((q + 1) * W / 5) - a - (q ? j / 2 : 0) - (q < 4 ? j / 2 : 0), h: Math.round((r + 1) * H / 4) - b - (r ? j / 2 : 0) - (r < 3 ? j / 2 : 0) }; };
    const peindre = (q, r, p) => Dessin.morceau(x, q, r, rect(q, r), p), calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    $$(".mosaique a").forEach(a => {
      const q = +a.dataset.q, r = +a.dataset.r, base = part(PARCOURS[q].chapitres[r]); let t = 0, but = 0, id = 0, dernier = 0;
      peindre(q, r, base); if (base >= 1) return;
      /* au survol, le morceau se précise puis se brouille de nouveau */
      const pas = now => { const d = Math.min(60, now - (dernier || now)); dernier = now; t = but > t ? Math.min(but, t + d / 650) : Math.max(but, t - d / 900); if (!a.isConnected) return; peindre(q, r, base + (1 - base) * t); id = t === but ? 0 : requestAnimationFrame(pas); };
      const vers = v => { but = v; dernier = 0; if (calme) { t = v; peindre(q, r, base + (1 - base) * t); } else if (!id) id = requestAnimationFrame(pas); };
      a.onpointerenter = e => e.pointerType === "mouse" && vers(1); a.onpointerleave = e => e.pointerType === "mouse" && vers(0);
      a.onfocus = () => a.matches(":focus-visible") && vers(1); a.onblur = () => vers(0);
    });
    if (ouverture && !calme) {
      const T = $$(".mosaique a").map(a => ({ q: +a.dataset.q, r: +a.dataset.r })).map(o => Object.assign(o, { b: part(PARCOURS[o.q].chapitres[o.r]) })).filter(o => o.b < 1), moi = peinture;
      T.forEach(o => peindre(o.q, o.r, 1)); let t0 = 0;
      const pas = now => {
        if (!c.isConnected || moi !== peinture) return; t0 = t0 || now;
        const t = now - t0 - 900; let reste = false;
        T.forEach(o => { const u = Math.max(0, Math.min(1, (t - o.q * 260 - o.r * 70) / 700)); if (o.u === 1) return; if (u > 0) { peindre(o.q, o.r, o.b + (1 - o.b) * Math.pow(1 - u, 2)); o.u = u; } if (u < 1) reste = true; });
        if (reste) requestAnimationFrame(pas);
      };
      requestAnimationFrame(pas);
    }
    ouverture = false;
    $$(".chapitres canvas").forEach(k => { if (!k.offsetWidth) return; const y = Dessin.taille(k), q = +k.dataset.q, r = +k.dataset.r; Dessin.morceau(y, q, r, { x: 0, y: 0, l: k.width, h: k.height }, part(PARCOURS[q].chapitres[r])); });
  },
  /* en-tête commun à toutes les pages d'un chapitre ; i : étape affichée, ou -1 */
  chapitre(c, i) {
    const q = questionDe(c), r = PARCOURS[q].chapitres.indexOf(c), a = avancement(c), pz = pauseDe(c), moi = ++peinture, e = c.etapes[i];
    document.documentElement.dataset.q = q + 1;
    Dessin.charger().then(() => { if (moi === peinture) VUES.bandeau(); });
    return `<header class="chap" data-c="${c.id}">
      <div class="chap-texte"><a href="#/" class="retour">Les vingt chapitres</a>
        <p class="chap-titre"><b>${c.num}</b> ${h(c.titre)}</p>
        <p class="chap-etat">${phraseEtat(a)}</p></div>
      <div class="chap-image"><canvas aria-hidden="true"></canvas></div>
      <ol class="pas" aria-label="Étapes du chapitre">${c.etapes.map((x, k) => `<li style="flex-grow:${MINUTES[x.t]}" class="p-${x.t}${S.faits[idEtape(c, k)] ? " fait" : ""}"><a href="#/c/${c.id}/${k}" ${k === i ? 'aria-current="step"' : ""} title="Étape ${k + 1}, ${NOMS_ETAPES[x.t].toLowerCase()}${x.titre ? " : " + h(x.titre) : ""}"><span class="sr">Étape ${k + 1}, ${NOMS_ETAPES[x.t]}</span></a></li>${pz && k === pz.i ? `<li class="coupe"><a href="#/c/${c.id}/pause" title="Point d'arrêt : fin de la première séance"><span class="sr">Point d'arrêt, fin de la première séance</span></a></li>` : ""}`).join("")}</ol>
    </header>${e ? `<p class="etape-type"><b>${NOMS_ETAPES[e.t]}</b> étape ${i + 1} sur ${c.etapes.length}, environ ${String(Math.ceil(MINUTES[e.t]))} min</p>` : ""}`;
  },
  /* exercice : l'énoncé d'un côté, la réponse sur l'aplat de la question ; les manipulations larges gardent toute la largeur */
  poser(e) {
    const z = $(".etape"), type = $(".etape-type"); if (!z || $(".widget", z)) return;
    const debut = { qcm: ".choix", quiz: ".quiz-q", predire: "label", tri: ".tri", ordre: "h1 ~ :not(.prose):not(pre)" }[e.t], n = debut && $(":scope > " + debut, z); if (!n) return;
    const g = document.createElement("div"), d = document.createElement("div"); g.className = "enonce"; d.className = "cote-rep";
    if (type) g.append(type);
    let x = z.firstChild; while (x && x !== n) { const y = x.nextSibling; g.append(x); x = y; }
    while (z.firstChild) d.append(z.firstChild);
    /* des réponses courtes se présentent en grand, côte à côte */
    if (e.t === "qcm" && e.choix.every(t => t.length < 12)) d.classList.add("court");
    z.append(g, d); z.classList.add("deux");
  },
  bandeau() {
    const t = $(".chap"); if (!t) return; const c = chapParId(t.dataset.c), q = questionDe(c), k = $(".chap-image canvas", t), x = Dessin.taille(k);
    Dessin.bande(x, q, PARCOURS[q].chapitres.indexOf(c), { x: 0, y: 0, l: k.width, h: k.height }, part(c));
  }
};
/* une étape vient d'être validée : l'image et la barre se mettent à jour sans recharger la page */
function chapitreAvance(c) {
  const t = $(".chap"); if (!t) return; const a = avancement(c);
  $(".chap-etat", t).textContent = phraseEtat(a);
  $$(".pas li:not(.coupe)", t).forEach((l, k) => l.classList.toggle("fait", !!S.faits[idEtape(c, k)]));
  Dessin.charger().then(VUES.bandeau);
}
let largeurVue = innerWidth;
window.addEventListener("resize", () => { if (innerWidth === largeurVue) return; largeurVue = innerWidth; clearTimeout(VUES.t); VUES.t = setTimeout(() => Dessin.charger().then(() => { VUES.mosaique(); VUES.bandeau(); }), 150); });
