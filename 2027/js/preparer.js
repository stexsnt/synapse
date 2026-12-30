"use strict";
/* Espace professeur 2027 : chaque chapitre est une bande à l'échelle du temps, construite à partir de contenu.js (elle reste donc à jour toute seule). */
(function () {
  const z = document.getElementById("preparer"); if (!z) return;
  const NOMS = { lecon: "leçon", qcm: "question", predire: "prédiction", ordre: "remise en ordre", code: "exercice de code", tri: "classement", quiz: "questions", atelier: "atelier", neurone: "réglage d'un neurone", probleme: "problème" };
  const duree = l => l.reduce((a, e) => a + MINUTES[e.t], 0), arrondi = m => Math.round(m / 5) * 5;
  const famille = t => t === "lecon" || t === "code" || t === "probleme" ? t : "exo";
  const MAX = Math.max(...PARCOURS.flatMap(p => p.chapitres).map(c => duree(c.etapes)));
  const lien = (c, i, txt) => `<a href="index.html#/c/${c.id}/${i}">${txt}</a>`;
  const ns = t => h(t).replace(/\S*-\S+/g, m => `<span class="ns">${m}</span>`);
  let total = 0;
  z.innerHTML = PARCOURS.map((p, k) => `<section class="q${k + 1} question-prof" aria-labelledby="pq${k}">
    <header><p class="maniere">Question ${k + 1}</p><h3 id="pq${k}">${ns(p.titre)}</h3></header>
    <ol>${p.chapitres.map(c => {
      const d = duree(c.etapes), pz = PAUSES[c.id], coupe = pz ? c.etapes.findIndex(e => (e.titre || e.q) === pz.apres) : -1; total += d;
      const pb = c.etapes.findIndex(e => e.t === "probleme"), pr = c.etapes.findIndex(e => /^Ta production/.test(e.titre || ""));
      const d1 = arrondi(duree(c.etapes.slice(0, coupe + 1))), d2 = arrondi(duree(c.etapes.slice(coupe + 1)));
      const seances = coupe >= 0 ? `Deux séances : ${d1} min, puis ${d2} min` : arrondi(d) <= 45 ? `Une séance de ${arrondi(d)} min` : `Une séance de ${arrondi(d)} min, auto-évaluation et synthèse à la maison`;
      return `<li><h4>${lien(c, 0, `${c.num} ${h(c.titre)}`)}</h4>
        <p class="duree">${seances}</p>
        <div class="partition" style="width:${100 * d / MAX}%">${c.etapes.map((e, i) => `<a tabindex="-1" class="${famille(e.t)}" style="flex-grow:${MINUTES[e.t]}" href="index.html#/c/${c.id}/${i}" title="Étape ${i + 1}, ${NOMS[e.t]}${e.titre ? " : " + h(e.titre) : ""}" aria-label="Étape ${i + 1}, ${NOMS[e.t]}">${e.t === "probleme" ? `<span>${h(e.titre)}</span>` : ""}</a>${i === coupe ? `<a tabindex="-1" class="arret" href="index.html#/c/${c.id}/pause" title="Point d'arrêt : fin de la première séance" aria-label="Point d'arrêt"></a>` : ""}`).join("")}</div>
        <p class="acces">${[pb >= 0 ? `Problème : ${lien(c, pb, h(c.etapes[pb].titre))}` : "", coupe >= 0 ? `<a href="index.html#/c/${c.id}/pause">Point d'arrêt et rappel</a>` : "", pr >= 0 ? `Production : ${lien(c, pr, h(c.etapes[pr].titre.replace(/^Ta production : /, "")))}` : ""].filter(Boolean).map(x => `<span>${x}</span>`).join("")}</p></li>`;
    }).join("")}</ol></section>`).join("") + `<p class="muet">En tout, environ ${Math.round(total / 60)} heures de travail individuel. Les durées sont estimées pour un élève qui lit les leçons, problème compris. Les réponses d'un problème n'apparaissent qu'après celles de l'élève.</p>`;
  const k = document.getElementById("image-prof"), peindre = () => Dessin.charger().then(() => { const x = Dessin.taille(k); Dessin.bande(x, 3, 1, { x: 0, y: 0, l: k.width, h: k.height }, 1); });
  peindre(); let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(peindre, 150); });
})();
