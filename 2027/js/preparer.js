"use strict";
/* Espace professeur 2027 : tableau de préparation, construit à partir de contenu.js (il reste donc à jour tout seul). */
(function () {
  const z = document.getElementById("preparer"); if (!z) return;
  const duree = l => l.reduce((a, e) => a + MINUTES[e.t], 0), arrondi = m => Math.round(m / 5) * 5;
  /* Découpage pour des séances d'une heure, soit 40 à 45 minutes de travail effectif sur le site. */
  const seances = c => {
    const p = PAUSES[c.id], n = c.etapes.length;
    if (!p) return arrondi(duree(c.etapes)) <= 45 ? "1 séance" : `1 séance<span class="sous">auto-évaluation et fiche de synthèse à la maison</span>`;
    const i = c.etapes.findIndex(e => (e.titre || e.q) === p.apres);
    return `<a href="index.html#/c/${c.id}/pause">2 séances</a><span class="sous">étapes 1 à ${i + 1}, ${arrondi(duree(c.etapes.slice(0, i + 1)))} min, puis ${i + 2} à ${n}, ${arrondi(duree(c.etapes.slice(i + 1)))} min</span>`;
  };
  const lien = (c, i, txt) => i < 0 ? "—" : `<a href="index.html#/c/${c.id}/${i}">${h(txt)}</a>`;
  let total = 0;
  z.innerHTML = PARCOURS.map((p, k) => `<h3>Question ${k + 1}. ${h(p.titre)}</h3>
  <div class="defile" tabindex="0" role="region" aria-label="Chapitres de la question ${k + 1}"><table class="etapes preparer">
    <thead><tr><th scope="col">Chapitre</th><th scope="col">Durée</th><th scope="col">Séances d'une heure</th><th scope="col">Problème</th><th scope="col">Python</th><th scope="col">Production</th></tr></thead>
    <tbody>${p.chapitres.map(c => {
      const min = arrondi(duree(c.etapes)); total += min;
      const pb = c.etapes.findIndex(e => e.t === "probleme"), pr = c.etapes.findIndex(e => /^Ta production/.test(e.titre || "")), py = c.etapes.filter(e => e.t === "code").length;
      return `<tr><th scope="row">${lien(c, 0, c.num + " " + c.titre)}<span class="sous">${h(c.resume)}</span></th><td>${min} min</td><td>${seances(c)}</td><td>${lien(c, pb, pb < 0 ? "" : c.etapes[pb].titre)}</td><td>${py ? pluriel(py, "exercice") : "—"}</td><td>${lien(c, pr, pr < 0 ? "" : c.etapes[pr].titre.replace(/^Ta production : /, ""))}</td></tr>`;
    }).join("")}</tbody></table></div>`).join("") + `<p class="muet">En tout : environ ${Math.round(total / 60)} heures de travail individuel.</p>`;
})();
