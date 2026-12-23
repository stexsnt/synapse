"use strict";
/* Espace professeur 2027 : tableau de préparation, construit à partir de contenu.js (il reste donc à jour tout seul). */
(function () {
  const z = document.getElementById("preparer"); if (!z) return;
  // Durée estimée d'une étape, en minutes : mêmes valeurs que le guide de l'enseignant (gen27.js).
  const MIN = { lecon: 2, qcm: 1.5, predire: 3, ordre: 3, tri: 3, quiz: 5, atelier: 6, neurone: 6, code: 8, probleme: 20 };
  const lien = (c, i, txt) => i < 0 ? "—" : `<a href="index.html#/c/${c.id}/${i}">${h(txt)}</a>`;
  let total = 0;
  z.innerHTML = PARCOURS.map((p, k) => `<h3>Question ${k + 1}. ${h(p.titre)}</h3>
  <div class="defile" tabindex="0" role="region" aria-label="Chapitres de la question ${k + 1}"><table class="etapes preparer">
    <thead><tr><th scope="col">Chapitre</th><th scope="col">Durée</th><th scope="col">Problème</th><th scope="col">Python</th><th scope="col">Production</th></tr></thead>
    <tbody>${p.chapitres.map(c => {
      const min = Math.round(c.etapes.reduce((a, e) => a + MIN[e.t], 0) / 5) * 5; total += min;
      const pb = c.etapes.findIndex(e => e.t === "probleme"), pr = c.etapes.findIndex(e => /^Ta production/.test(e.titre || "")), py = c.etapes.filter(e => e.t === "code").length;
      return `<tr><th scope="row">${lien(c, 0, c.num + " " + c.titre)}<span class="sous">${h(c.resume)}</span></th><td>${min} min</td><td>${lien(c, pb, pb < 0 ? "" : c.etapes[pb].titre)}</td><td>${py ? pluriel(py, "exercice") : "—"}</td><td>${lien(c, pr, pr < 0 ? "" : c.etapes[pr].titre.replace(/^Ta production : /, ""))}</td></tr>`;
    }).join("")}</tbody></table></div>`).join("") + `<p class="muet">En tout : environ ${Math.round(total / 60)} heures de travail individuel.</p>`;
})();
