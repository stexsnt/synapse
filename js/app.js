"use strict";
/* Synapse — interface, progression et ludification (moteur repris du site Mue). Le contenu est dans contenu.js. */

/* Réglages propres à une version du site. La version pilote du programme 2027 (dossier 2027/) les redéfinit
   dans son contenu.js, avec la constante SYNAPSE_CONF ; le site principal garde ces valeurs. */
const CONF = Object.assign({
  cle: "synapse.v1", partie: "Partie", carte: "Carte des quatorze chapitres",
  accroche: "Comprendre l'IA pour ne pas la subir.",
  presentation: "Quatorze chapitres pour savoir comment une IA apprend, s'en servir avec discernement et en mesurer les limites. Des leçons courtes, des manipulations et du Python, directement dans le navigateur."
}, typeof SYNAPSE_CONF !== "undefined" ? SYNAPSE_CONF : {});
const CLE = CONF.cle;
const XP_BASE = { lecon: 5, qcm: 10, predire: 10, ordre: 15, tri: 15, quiz: 20, atelier: 25, neurone: 25, probleme: 40 };
const NOMS_ETAPES = { lecon: "Leçon", qcm: "Question", predire: "Prédiction", ordre: "Remise en ordre", code: "Exercice de code", tri: "Classement", quiz: "Questions", atelier: "Atelier", neurone: "Réglage d'un neurone", probleme: "Problème" };
const dispo = c => c.etapes.length > 0;
const TOUS = [...PARCOURS.flatMap(p => p.chapitres), DEFIS];
const BAC_DEPART = `# Bac à sable : écris ce que tu veux, rien n'est noté.\nprenom = input("Ton prénom ? ")\nfor i in range(3):\n    print("Bonjour", prenom, "!" * (i + 1))\n`;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const aujourdhui = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/* ---------- État enregistré dans le navigateur ---------- */
function etatVide() {
  return { pseudo: "", xp: 0, faits: {}, codes: {}, serie: { n: 0, jour: "" }, badges: {}, bac: { code: BAC_DEPART, runs: 0 }, theme: "", compteurs: { sansIndice: 0, tenace: 0 }, defiJour: "", fiches: {}, fichesJour: { j: "", xp: 0 } };
}
function charger() {
  try { return Object.assign(etatVide(), JSON.parse(localStorage.getItem(CLE) || "{}")); } catch (e) { return etatVide(); }
}
function sauver() { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { /* stockage indisponible : la progression reste en mémoire */ } }
let S = charger();

/* ---------- Outils de progression ---------- */
const chapParId = id => TOUS.find(c => c.id === id);
const idEtape = (c, i) => c.id + "." + numEtape(c, i);   // numEtape : voir bilan.js
const xpEtape = (c, e) => c.id === "defis" ? 50 : e.t === "code" ? 10 + 10 * (e.d || 1) : XP_BASE[e.t];
const avancement = c => { const f = c.etapes.filter((e, i) => S.faits[idEtape(c, i)]).length; return { n: c.etapes.length, f, fini: c.etapes.length > 0 && f === c.etapes.length }; };
const premierAFaire = c => { const i = c.etapes.findIndex((e, k) => !S.faits[idEtape(c, k)]); return i < 0 ? 0 : i; };
const etoilesChap = c => c.etapes.reduce((a, e, i) => { if (e.t === "lecon") return a; a.max += 3; a.n += (S.faits[idEtape(c, i)] || { e: 0 }).e; return a; }, { n: 0, max: 0 });
const defiDuJour = () => Math.floor(new Date(aujourdhui()).getTime() / 864e5) % DEFIS.etapes.length;
function prochainChapitre() {
  for (const p of PARCOURS) for (const c of p.chapitres) if (dispo(c) && !avancement(c).fini) return c;
  return null;
}

const parcoursFini = id => PARCOURS.find(p => p.id === id).chapitres.every(c => avancement(c).fini);  // faux tant qu'un chapitre manque
const BADGES = [
  { id: "premier", nom: "Premier programme", desc: "Réussir un exercice de code", si: () => TOUS.some(c => c.etapes.some((e, i) => e.t === "code" && S.faits[idEtape(c, i)])) },
  { id: "chapitre", nom: "Premier neurone", desc: "Terminer un chapitre", si: () => PARCOURS.some(p => p.chapitres.some(c => avancement(c).fini)) },
  { id: "parfait", nom: "Sans une erreur", desc: "Obtenir toutes les étoiles d'un chapitre", si: () => PARCOURS.some(p => p.chapitres.some(c => { const s = etoilesChap(c); return avancement(c).fini && s.n === s.max; })) },
  { id: "filet", nom: "Sans filet", desc: "Réussir 5 exercices de code sans indice", si: () => S.compteurs.sansIndice >= 5 },
  { id: "tenace", nom: "Tenace", desc: "Réussir un exercice après 5 essais ratés", si: () => S.compteurs.tenace >= 1 },
  { id: "serie3", nom: "Trois jours de suite", desc: "Travailler 3 jours d'affilée", si: () => S.serie.n >= 3 },
  { id: "serie7", nom: "Semaine complète", desc: "Travailler 7 jours d'affilée", si: () => S.serie.n >= 7 },
  { id: "bac", nom: "Explorateur", desc: "Lancer 10 programmes dans le bac à sable", si: () => S.bac.runs >= 10 },
  ...PARCOURS.map((p, k) => ({ id: p.id, nom: `${CONF.partie} ${k + 1} terminée`, desc: p.titre, si: () => parcoursFini(p.id) })),
];

/* Enregistre une réussite, renvoie les points gagnés. */
function reussir(c, i, etoiles) {
  const id = idEtape(c, i), e = c.etapes[i], deja = S.faits[id];
  const jour = aujourdhui(), hier = aujourdhui(new Date(Date.now() - 864e5));
  let gain = 0, double = false, etat = "nouveau";
  if (!deja) {
    gain = Math.round(xpEtape(c, e) * (etoiles === 3 ? 1 : etoiles === 2 ? 0.8 : 0.5));
    if (c.id === "defis" && defiDuJour() === i && S.defiJour !== jour) { gain *= 2; double = true; S.defiJour = jour; }
    S.faits[id] = { e: etoiles, j: jour };
  } else if (etoiles > deja.e) {
    // Les étoiles ne s'améliorent qu'un autre jour : refaire tout de suite, c'est recopier, pas retenir.
    if (deja.j === jour) etat = "attendre"; else { S.faits[id] = { e: etoiles, j: jour }; etat = "ameliore"; }
  } else etat = "inchange";
  const avant = niveau(S.xp);
  S.xp += gain;
  if (S.serie.jour !== jour) { S.serie.n = S.serie.jour === hier ? S.serie.n + 1 : 1; S.serie.jour = jour; }
  const apres = niveau(S.xp);
  if (apres.i > avant.i) toast(`Niveau atteint : ${apres.nom}`, "niveau");
  verifierBadges();
  sauver(); majEntete();
  if (etat === "nouveau" && typeof chapitreAvance === "function") chapitreAvance(c);   // version 2027 : l'image du chapitre se précise
  return { gain, double, etat, total: S.faits[id].e };
}
function verifierBadges() {
  BADGES.forEach(b => { if (!S.badges[b.id] && b.si()) { S.badges[b.id] = aujourdhui(); toast(`Badge obtenu : ${b.nom}`, "badge"); } });
}

/* ---------- Petits composants ---------- */
function toast(msg, type = "") {
  const t = document.createElement("div"); t.className = "toast " + type; t.textContent = msg;
  $("#toasts").appendChild(t); setTimeout(() => t.remove(), 4200);
}
function confettis() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const z = document.createElement("div"); z.className = "confettis"; z.setAttribute("aria-hidden", "true");
  const couleurs = ["var(--ecaille)", "var(--soleil)", "var(--corail)", "var(--ciel)"];
  for (let k = 0; k < 44; k++) {
    const p = document.createElement("i");
    p.style.cssText = `left:${Math.random() * 100}%;background:${couleurs[k % 4]};animation-delay:${Math.random() * 0.5}s;animation-duration:${1.6 + Math.random() * 1.4}s;transform:rotate(${Math.random() * 360}deg)`;
    z.appendChild(p);
  }
  document.body.appendChild(z); setTimeout(() => z.remove(), 3600);
}
const etoilesHtml = (n, max = 3) => `<span class="etoiles" aria-label="${n} étoile${n > 1 ? "s" : ""} sur ${max}">${"★".repeat(n)}<span class="vide">${"★".repeat(max - n)}</span></span>`;

const RE_PY = /(#.*)|((?:\b[fFrRbB]{1,2})?(?:"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|\b(def|return|if|elif|else|for|while|in|import|from|as|and|or|not|True|False|None|break|continue|pass|lambda|is)\b|\b(print|input|int|float|str|bool|len|range|list|abs|round|min|max|sum|sorted|randint|random|sqrt|ord|chr)\b|(\b\d+(?:\.\d+)?\b)/g;
function colorer(code) {
  let out = "", fin = 0, m; RE_PY.lastIndex = 0;
  while ((m = RE_PY.exec(code))) {
    out += h(code.slice(fin, m.index)) + `<span class="t-${m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : m[4] ? "b" : "n"}">${h(m[0])}</span>`;
    fin = RE_PY.lastIndex;
  }
  return out + h(code.slice(fin));
}
const blocCode = code => `<pre class="code">${colorer(code)}</pre>`;

/* Éditeur léger : textarea transparent posé sur une couche colorée. */
function editeur(code, opts = {}) {
  Moteur.preparer();   // un éditeur s'affiche : Python sera prêt quand l'élève lancera son programme
  const el = document.createElement("div"); el.className = "ed";
  el.innerHTML = `<div class="ed-num" aria-hidden="true"></div><div class="ed-zone"><pre class="ed-hl" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="${h(opts.label || "Éditeur de code Python")}"></textarea></div>`;
  const ta = $("textarea", el), hl = $(".ed-hl", el), num = $(".ed-num", el);
  const maj = (silence) => {
    const v = ta.value, n = v.split("\n").length;
    hl.innerHTML = colorer(v) + "\n";
    num.textContent = Array.from({ length: n }, (_, k) => k + 1).join("\n");
    ta.rows = Math.max(n, opts.min || 5);
    if (!silence && opts.onChange) opts.onChange(v);
  };
  const inserer = t => { ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, "end"); maj(); };
  ta.addEventListener("input", () => maj());
  ta.addEventListener("scroll", () => { hl.scrollLeft = ta.scrollLeft; });
  ta.addEventListener("keydown", ev => {
    const a = ta.selectionStart, b = ta.selectionEnd, v = ta.value;
    const debut = v.lastIndexOf("\n", a - 1) + 1, avant = v.slice(debut, a);
    if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") { ev.preventDefault(); opts.onRun && opts.onRun(); }
    else if (ev.key === "Tab" && !ev.shiftKey) { ev.preventDefault(); inserer("    "); }
    else if (ev.key === "Enter") {
      ev.preventDefault();
      const indent = avant.match(/^ */)[0] + (/:\s*(#.*)?$/.test(avant) ? "    " : "");
      inserer("\n" + indent);
    } else if (ev.key === "Backspace" && a === b && avant.length >= 4 && /^ +$/.test(avant) && avant.length % 4 === 0) {
      ev.preventDefault(); ta.setRangeText("", a - 4, a, "end"); maj();
    }
  });
  ta.value = code; maj(true);
  return { el, valeur: () => ta.value, fixer: v => { ta.value = v; maj(); }, focus: () => ta.focus() };
}

/* ---------- Exécution et messages d'erreur ---------- */
const AIDE = {
  SyntaxError: "Python ne comprend pas cette ligne. Vérifie les parenthèses, les guillemets, et les deux-points à la fin des lignes if, else, for, while et def.",
  IndentationError: "Problème d'indentation. Les instructions d'un bloc (après une ligne finissant par deux-points) doivent être décalées de 4 espaces, toutes de la même façon.",
  TabError: "Le décalage mélange tabulations et espaces. Utilise uniquement des espaces.",
  NameError: "Ce nom n'existe pas. Soit il y a une faute de frappe, soit la variable est utilisée avant d'avoir reçu une valeur. Un texte doit être entre guillemets.",
  TypeError: "L'opération mélange des types incompatibles, par exemple un texte et un nombre. Pense à int(...) ou float(...) pour convertir, et vérifie le nombre d'arguments des fonctions.",
  ValueError: "La valeur ne convient pas. Souvent, c'est int(...) ou float(...) appliqué à un texte qui n'est pas un nombre.",
  ZeroDivisionError: "Division par zéro. Vérifie la valeur du diviseur au moment du calcul.",
  IndexError: "Indice hors de la liste. Pour une liste de longueur n, les indices vont de 0 à n − 1.",
  KeyError: "Cette clé n'existe pas dans le dictionnaire.",
  AttributeError: "Cet objet ne possède pas cette méthode. Vérifie son nom et le type de la variable.",
  RecursionError: "La fonction s'appelle elle-même sans jamais s'arrêter. Il manque un cas de base, ou l'appel ne s'en rapproche pas.",
  ModuleNotFoundError: "Ce module n'est pas disponible ici. Les modules math et random le sont.",
  ImportError: "Ce nom n'existe pas dans le module. Vérifie l'orthographe.",
  UnboundLocalError: "Dans une fonction, cette variable est utilisée avant d'avoir reçu une valeur.",
  Temps: "Le programme a été arrêté car il tournait depuis trop longtemps. C'est sans doute une boucle infinie : dans une boucle while, quelque chose doit finir par rendre la condition fausse.",
  TropDeSortie: "Le programme affiche beaucoup trop de lignes : il a été arrêté. Vérifie tes boucles.",
  Chargement: "Python n'a pas pu se charger. Vérifie la connexion à Internet puis recharge la page.",
};
const NOM_ERR = { Temps: "Temps dépassé", TropDeSortie: "Affichage trop long", Chargement: "Python indisponible" };
function blocErreur(er) {
  return `<div class="err"><strong>${er.ligne ? `Ligne ${er.ligne}, ` : ""}${h(NOM_ERR[er.type] || er.type)}</strong><p>${AIDE[er.type] || "Python a rencontré une erreur pendant l'exécution."}</p>${er.msg ? `<code>${h(er.msg)}</code>` : ""}</div>`;
}
function afficherRes(cons, res) {
  const rien = !res.sortie && !res.erreur && res.besoin == null;
  cons.innerHTML = (res.sortie ? `<pre>${h(res.sortie)}</pre>` : "") +
    (rien ? `<p class="muet">Le programme s'est terminé sans rien afficher. Utilise print(...) pour voir un résultat.</p>` : "") +
    (res.erreur ? blocErreur(res.erreur) : "");
}
function attendrePython(cons) {
  if (Moteur.etat() !== "pret") cons.innerHTML = `<p class="muet charge">Python se prépare. Au premier lancement, cela prend quelques secondes…</p>`;
}
function demanderEntree(cons) {
  return new Promise(ok => {
    const f = document.createElement("form"); f.className = "saisie";
    f.innerHTML = `<input type="text" aria-label="Valeur à saisir" autocomplete="off" autocapitalize="off"><button class="btn petit">Valider</button>`;
    f.addEventListener("submit", ev => { ev.preventDefault(); ok($("input", f).value); });
    cons.appendChild(f); $("input", f).focus();
  });
}
/* input() sans bloquer la page : on relance le programme avec les valeurs déjà saisies. */
async function executerInteractif(code, cons) {
  const entrees = [], graine = Math.floor(Math.random() * 1e9);
  for (;;) {
    attendrePython(cons);
    const res = await Moteur.executer({ code, entrees, graine, test: false });
    if (!cons.isConnected) return res;
    afficherRes(cons, res);
    if (res.besoin == null) return res;
    entrees.push(await demanderEntree(cons));
  }
}

/* Pas à pas : le programme est exécuté une fois en enregistrant l'état avant chaque ligne,
   puis l'élève parcourt cet enregistrement en avant et en arrière. */
async function pasAPas(code, cons) {
  const entrees = [], graine = Math.floor(Math.random() * 1e9); let res;
  for (;;) {
    attendrePython(cons);
    res = await Moteur.executer({ code, entrees, graine, test: false, trace: true });
    if (!cons.isConnected) return;
    if (res.besoin == null) break;
    afficherRes(cons, res); entrees.push(await demanderEntree(cons));
  }
  if (!res.pas || !res.pas.length) return afficherRes(cons, res);
  const lignes = code.replace(/\s+$/, "").split("\n"), dernier = res.pas[res.pas.length - 1];
  const etapes = [...res.pas, { fin: true, g: res.fin || dernier.g, loc: res.erreur ? dernier.loc : null, n: res.sortie.length }];
  let k = 0;
  cons.innerHTML = `<div class="pap"><p class="pap-titre" aria-live="polite"></p>
    <div class="pap-cmd"><button class="btn petit secondaire" data-d="-1">Précédent</button><button class="btn petit" data-d="1">Suivant</button><input type="range" min="0" max="${etapes.length - 1}" value="0" aria-label="Étape du pas à pas"><span class="pap-n muet"></span></div>
    <div class="pap-corps"><div class="pap-code"></div><div class="pap-etat"></div></div></div>`;
  const table = (vars, avant) => vars.length ? `<table>${vars.map(([n, v]) => { const a = avant && avant.find(x => x[0] === n); return `<tr class="${!avant || (a && a[1] === v) ? "" : "change"}"><th scope="row">${h(n)}</th><td>${h(v)}${avant && !(a && a[1] === v) ? `<span class="sr"> (vient de changer)</span>` : ""}</td></tr>`; }).join("")}</table>` : `<p class="muet">Aucune variable pour l'instant.</p>`;
  const maj = () => {
    const e = etapes[k], p = k ? etapes[k - 1] : null;
    $(".pap-titre", cons).textContent = e.fin ? (res.erreur ? "Le programme s'arrête sur une erreur." : res.tronque ? "Le pas à pas s'arrête ici : 400 étapes au maximum." : "Programme terminé.")
      : e.renvoie !== undefined ? `Ligne ${e.ligne} : la fonction ${e.loc.nom} renvoie ${e.renvoie}.` : `Python va exécuter la ligne ${e.ligne}.`;
    $(".pap-n", cons).textContent = `${k + 1} / ${etapes.length}`;
    $("input[type=range]", cons).value = k;
    $('[data-d="-1"]', cons).disabled = k === 0; $('[data-d="1"]', cons).disabled = k === etapes.length - 1;
    $(".pap-code", cons).innerHTML = lignes.map((l, i) => `<div class="${!e.fin && e.ligne === i + 1 ? "va" : p && p.ligne === i + 1 ? "vient" : ""}"><span class="fleche" aria-hidden="true">${!e.fin && e.ligne === i + 1 ? "▶" : ""}</span><span class="num">${i + 1}</span><code>${colorer(l) || " "}</code></div>`).join("");
    const actif = $(".pap-code .va", cons); if (actif && actif.scrollIntoView) actif.scrollIntoView({ block: "nearest", inline: "nearest" });
    const sortie = res.sortie.slice(0, e.n);
    $(".pap-etat", cons).innerHTML = `<p class="pap-sous">Variables</p>${table(e.g, p && p.g)}` +
      (e.loc ? `<p class="pap-sous">Dans la fonction ${h(e.loc.nom)}</p>${table(e.loc.vars, p && p.loc && p.loc.nom === e.loc.nom ? p.loc.vars : null)}` : "") +
      `<p class="pap-sous">Affichage</p>${sortie ? `<pre>${h(sortie)}</pre>` : `<p class="muet">Rien pour l'instant.</p>`}` + (e.fin && res.erreur ? blocErreur(res.erreur) : "");
  };
  cons.onclick = ev => { const b = ev.target.closest("[data-d]"); if (b && cons.contains(b)) { k = Math.max(0, Math.min(etapes.length - 1, k + +b.dataset.d)); maj(); } };
  $("input[type=range]", cons).oninput = ev => { k = +ev.target.value; maj(); };
  maj();
}

const VIDE = { sortie: "", erreur: null, besoin: null, appels: [] };
async function verifier(e, code, cons) {
  // 1. Structure : mots et opérateurs exigés ou interdits, variables réellement calculées.
  const regles = { requis: e.requis || [], interdit: e.interdit || [], depend: e.depend || {} };
  if (regles.requis.length || regles.interdit.length || Object.keys(regles.depend).length) {
    attendrePython(cons);
    const st = await Moteur.executer({ code, regles });
    if (st.erreur) return { ok: false, lignes: [{ ok: false, txt: "La vérification n'a pas pu se faire.", plus: blocErreur(st.erreur) }] };
    const pb = [...st.manque.map(m => `Ton programme doit utiliser <code>${h(m)}</code>.`),
      ...st.interdit.map(m => `Dans cet exercice, <code>${h(m)}</code> n'est pas autorisé.`),
      ...st.depend.map(([v, noms]) => `La variable <code>${h(v)}</code> doit être calculée à partir de ${noms.map(x => `<code>${h(x)}</code>`).join(" et ")}, pas écrite directement.`)];
    if (pb.length) return { ok: false, lignes: pb.map(txt => ({ ok: false, txt })) };
  }
  const lignes = []; let ok = true;
  for (const t of e.tests) {
    attendrePython(cons);
    const r = await Moteur.executer({ code, entrees: t.entrees || [], test: true, appels: (t.appels || []).map(a => [a[0], a[1]]) });
    const avec = t.entrees && t.entrees.length ? `Avec ${t.entrees.length > 1 ? "les saisies" : "la saisie"} ${t.entrees.map(x => `<code>${h(x)}</code>`).join(", ")} : ` : "";
    if (r.erreur) { ok = false; lignes.push({ ok: false, txt: avec + "le programme s'arrête sur une erreur.", plus: blocErreur(r.erreur) }); break; }
    if (r.besoin != null) { ok = false; lignes.push({ ok: false, txt: avec + "le programme demande plus de saisies que prévu par l'énoncé." }); continue; }
    if (t.sortie !== undefined) {
      const bon = memesSorties(r.sortie, t.sortie); ok = ok && bon;
      lignes.push({ ok: bon, txt: avec + (bon ? "affichage correct." : "l'affichage ne correspond pas."),
        plus: bon ? "" : `<div class="compare"><div><span>Attendu</span><pre>${h(t.sortie)}</pre></div><div><span>Obtenu</span><pre>${h(normaliser(r.sortie)) || "(rien)"}</pre></div></div>` });
    }
    r.appels.forEach((a, k) => {
      const [expr, , libelle] = t.appels[k]; ok = ok && a.ok;
      if (libelle) lignes.push({ ok: a.ok, txt: h(libelle) + (a.erreur ? " : erreur pendant le test." : ""), plus: a.erreur ? blocErreur(a.erreur) : "" });
      else if (a.erreur) lignes.push({ ok: false, txt: `<code>${h(expr)}</code> provoque une erreur.`, plus: blocErreur(a.erreur) });
      else lignes.push({ ok: a.ok, txt: `<code>${h(expr)}</code> doit valoir <code>${h(a.attendu)}</code>` + (a.ok ? "" : `, mais vaut <code>${h(a.obtenu)}</code>${a.obtenu === "None" ? " (as-tu oublié return ?)" : ""}`) });
    });
  }
  // 3. Tests supplémentaires : d'autres valeurs que celles de l'énoncé, comparées à la solution de référence.
  if (ok && e.caches && e.caches.length) {
    const lancer = o => Moteur.executer(Object.assign({ entrees: [], test: true }, o));
    let echec = null;
    if (Array.isArray(e.caches[0])) {
      for (const entrees of e.caches) {
        const ref = await lancer({ code: e.solution, entrees }), r = await lancer({ code, entrees });
        if (r.erreur || r.besoin != null || !memesSorties(r.sortie, ref.sortie)) {
          echec = { txt: `Les exemples de l'énoncé passent, mais pas avec ${entrees.length > 1 ? "les saisies" : "la saisie"} ${entrees.map(x => `<code>${h(x)}</code>`).join(", ")}.`,
            plus: r.erreur ? blocErreur(r.erreur) : `<div class="compare"><div><span>Ton programme affiche</span><pre>${h(normaliser(r.sortie)) || "(rien)"}</pre></div></div>` };
          break;
        }
      }
    } else {
      const ref = await lancer({ code: e.solution, appels: e.caches.map(x => [x, "None"]) });
      const r = ref.erreur ? VIDE : await lancer({ code, appels: e.caches.map((x, k) => [x, ref.appels[k].obtenu]) });
      const k = r.erreur ? 0 : r.appels.findIndex(a => !a.ok);
      if (r.erreur) echec = { txt: "Les exemples de l'énoncé passent, mais un test supplémentaire provoque une erreur.", plus: blocErreur(r.erreur) };
      else if (k >= 0) echec = { txt: `Les exemples de l'énoncé passent, mais <code>${h(e.caches[k])}</code> ne donne pas le bon résultat` + (r.appels[k].erreur ? "." : ` : ta fonction renvoie <code>${h(r.appels[k].obtenu)}</code>.`), plus: r.appels[k].erreur ? blocErreur(r.appels[k].erreur) : "" };
    }
    if (echec) { ok = false; lignes.push(Object.assign({ ok: false }, echec)); }
    else lignes.push({ ok: true, txt: "Tests supplémentaires avec d'autres valeurs : réussis." });
  }
  return { ok, lignes };
}
const listeTests = lignes => `<ul class="resultats">${lignes.map(l => `<li class="${l.ok ? "ok" : "ko"}"><span class="marque" aria-hidden="true">${l.ok ? "✓" : "✗"}</span><div><span class="sr">${l.ok ? "Réussi : " : "Raté : "}</span>${l.txt}${l.plus || ""}</div></li>`).join("")}</ul>`;

/* ---------- En-tête ---------- */
function majEntete() {
  const nv = niveau(S.xp), pc = nv.max ? Math.round(100 * (S.xp - nv.min) / (nv.max - nv.min)) : 100;
  $("#stat-niveau").textContent = nv.nom;
  $("#stat-xp").textContent = S.xp + " XP";
  $("#jauge-xp").style.width = pc + "%";
  const lienLex = $('nav.principal a[data-onglet="lexique"]'), nbDues = fichesDues().length;
  if (lienLex) { lienLex.dataset.nb = nbDues || ""; lienLex.setAttribute("aria-label", nbDues ? `Lexique, ${nbDues} fiche${nbDues > 1 ? "s" : ""} à réviser` : "Lexique"); }
  $("#stat-serie").textContent = S.serie.jour === aujourdhui() || S.serie.jour === aujourdhui(new Date(Date.now() - 864e5)) ? S.serie.n : 0;
}
function appliquerTheme() {
  const sombre = S.theme ? S.theme === "sombre" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = sombre ? "sombre" : "clair";
  $("#btn-theme").setAttribute("aria-pressed", sombre);
}

/* ---------- Vues ---------- */
const app = () => $("#app");

/* Carte du parcours : un réseau de neurones dont chaque neurone est un chapitre. */
function reseau() {
  const W = 400, DY = 82, Y0 = 44;
  const pos = PARCOURS.map((p, r) => p.chapitres.map((c, j) => ({ c, x: W / 2 + (j - (p.chapitres.length - 1) / 2) * 88, y: Y0 + r * DY, r })));
  let liens = "";
  for (let r = 0; r + 1 < pos.length; r++) for (const a of pos[r]) for (const b of pos[r + 1])
    liens += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="${avancement(a.c).fini && avancement(b.c).fini ? "allume" : ""}"/>`;
  const noeuds = pos.flat().map(n => {
    const a = avancement(n.c), etat = !dispo(n.c) ? "avenir" : a.fini ? "fait" : a.f ? "encours" : "";
    const corps = `<circle cx="${n.x}" cy="${n.y}" r="21" class="p${n.r + 1} ${etat}"/><text x="${n.x}" y="${n.y + 6}" class="${etat}">${n.c.num}</text>`;
    return dispo(n.c) ? `<a href="#/c/${n.c.id}/${premierAFaire(n.c)}" aria-label="Chapitre ${n.c.num}, ${h(n.c.titre)}, ${a.f} étapes sur ${a.n}">${corps}</a>` : `<g aria-label="Chapitre ${n.c.num}, ${h(n.c.titre)}, bientôt disponible">${corps}</g>`;
  }).join("");
  return `<svg class="reseau" viewBox="0 0 ${W} ${Y0 * 2 + DY * (pos.length - 1)}" role="group" aria-label="${h(CONF.carte)}">${liens}${noeuds}</svg>`;
}

function vueAccueil() {
  if (typeof VUES !== "undefined") return VUES.accueil();        // version 2027 : voir 2027/js/vues.js
  const suite = prochainChapitre(), commence = Object.keys(S.faits).length > 0;
  const lien = suite ? `#/c/${suite.id}/${premierAFaire(suite)}` : "#/profil";
  app().innerHTML = `
  <section class="hero">
    <div class="hero-texte">
      <h1>${h(CONF.accroche)}</h1>
      <p>${h(CONF.presentation)}</p>${CONF.bandeau ? `<p class="bandeau-pilote">${CONF.bandeau}</p>` : ""}
      <a class="btn gros" href="${lien}">${!suite ? "Voir mon profil" : commence ? `Reprendre le chapitre ${suite.num}` : "Commencer le premier chapitre"}</a>${CONF.liens ? `<p class="hero-liens">${CONF.liens}</p>` : ""}
    </div>
    <div class="hero-reseau">${reseau()}<p class="muet">Chaque neurone est un chapitre. Il s'allume quand le chapitre est terminé.</p></div>
  </section>
  ${PARCOURS.map((p, k) => `<section class="partie p${k + 1}" aria-labelledby="t-${p.id}">
    <header><p class="partie-num">${h(CONF.partie)} ${k + 1}</p><h2 id="t-${p.id}">${h(p.titre)}</h2><p>${h(p.sous)}.</p></header>
    <ol class="chapitres">${p.chapitres.map(c => {
      const a = avancement(c), s = etoilesChap(c);
      const txt = `<span class="num" aria-hidden="true">${c.num}</span><span class="txt"><strong>${h(c.titre)}</strong><span>${dispo(c) ? h(c.resume) : "Bientôt disponible"}</span>${dispo(c) ? `<span class="etat">${a.f > 0 ? `${a.f} / ${a.n} étapes ${etoilesHtml(s.n ? Math.max(1, Math.round(3 * s.n / s.max)) : 0)}` : `${a.n} étapes`}${pauseDe(c) ? ", en deux séances" : ""}</span>` : ""}</span>`;
      return dispo(c) ? `<li class="${a.fini ? "fait" : ""}"><a href="#/c/${c.id}/${premierAFaire(c)}">${txt}</a></li>` : `<li class="avenir"><div>${txt}</div></li>`;
    }).join("")}</ol>
  </section>`).join("")}`;
}
function dessinerSerpents() { /* sans objet sur ce site : la carte est un SVG fixe */ }

/* Point d'arrêt d'un chapitre long (PAUSES, dans contenu.js de la version 2027) : rang de la dernière étape de la première séance. */
function pauseDe(c) {
  const p = typeof PAUSES !== "undefined" && PAUSES[c.id]; if (!p) return null;
  const i = c.etapes.findIndex(e => (e.titre || e.q) === p.apres); return i < 0 ? null : Object.assign({ i }, p);
}
let repriseVue = "";                      // chapitre dont le rappel a déjà été montré pendant cette visite
const filChapitre = c => typeof VUES !== "undefined" ? VUES.chapitre(c, -1) : `<div class="fil"><a href="#/" class="retour">Parcours</a><span class="fil-titre">Chapitre ${c.num} : <strong>${h(c.titre)}</strong></span></div>`;
function vuePause(c) {
  const p = pauseDe(c), n = c.etapes.length, reste = c.etapes.slice(0, p.i + 1).filter((e, k) => !S.faits[idEtape(c, k)]).length;
  const f = S.faits[idEtape(c, p.i)], autreJour = f && f.j < aujourdhui() && !S.faits[idEtape(c, p.i + 1)], liste = l => `<ul class="acquis">${l.map(x => `<li>${h(x)}</li>`).join("")}</ul>`;
  repriseVue = c.id;
  const questions = `<div class="rappel-q">${p.rappel.map(([q, r]) => `<details><summary>${h(q)}</summary><p>${h(r)}</p></details>`).join("")}</div>`;
  app().innerHTML = `${filChapitre(c)}
  <article class="etape point-arret">
    ${autreJour ? `<h1>Avant de reprendre</h1><p class="prose">Réponds de mémoire à ces trois questions, puis touche-les pour vérifier. Deux minutes suffisent.</p>${questions}
      <p class="prose"><strong>Au programme :</strong> ${h(p.suite)}</p>`
    : `<h1>${reste ? "Fin de la première séance" : "Tu peux t'arrêter ici"}</h1>
      <p class="prose">${reste ? `Ce chapitre se fait en deux séances. Il te reste ${reste} étape${reste > 1 ? "s" : ""} avant ce point d'arrêt.` : "Ce chapitre se fait en deux séances. La première est terminée."}</p>
      <h2>${reste ? "À la fin de cette séance, tu sauras…" : "Tu sais maintenant…"}</h2>${liste(p.acquis)}
      <h2>La prochaine fois</h2><p class="prose">${h(p.suite.charAt(0).toUpperCase() + p.suite.slice(1))}</p>
      <p class="muet">Sur un ordinateur du lycée, pense à sauvegarder ta progression depuis ton <a href="#/profil">profil</a>.</p>`}
    <div class="actions fin">${reste && !autreJour ? `<a class="btn" href="#/c/${c.id}/${premierAFaire(c)}">Terminer la première séance</a>` : `<a class="btn${autreJour ? "" : " secondaire"}" href="#/c/${c.id}/${p.i + 1}">${autreJour ? "Reprendre le chapitre" : "Continuer quand même"}</a>`}<a class="btn secondaire" href="#/">Retour au parcours</a></div>
  </article>
  <nav class="etape-nav" aria-label="Navigation entre les étapes"><a href="#/c/${c.id}/${p.i}">Étape précédente</a><a href="#/c/${c.id}/${p.i + 1}">Séance 2, étape ${p.i + 2} sur ${n}</a></nav>`;
}
function vueChapitre(c, brut) {
  const parc = PARCOURS.find(p => p.chapitres.includes(c));
  if (!parc || !dispo(c)) { location.hash = "#/"; return; }
  if (brut === "fin") return vueFin(c, parc);
  const pz = pauseDe(c); if (brut === "pause" && pz) return vuePause(c);
  const i = Math.max(0, Math.min(c.etapes.length - 1, parseInt(brut, 10) || 0)), e = c.etapes[i];
  /* Reprise un autre jour, au début de la seconde séance : trois questions de rappel d'abord. */
  if (pz && i === pz.i + 1 && repriseVue !== c.id && !S.faits[idEtape(c, i)] && S.faits[idEtape(c, pz.i)] && S.faits[idEtape(c, pz.i)].j < aujourdhui()) { location.replace(`#/c/${c.id}/pause`); return; }
  app().innerHTML = `
  ${typeof VUES !== "undefined" ? VUES.chapitre(c, i) : `  <div class="fil">
    <a href="#/" class="retour">Parcours</a>
    <span class="fil-titre">Chapitre ${c.num} : <strong>${h(c.titre)}</strong></span>
    <ol class="pas" aria-label="Étapes du chapitre">${c.etapes.map((x, k) => `<li><a href="#/c/${c.id}/${k}" class="${S.faits[idEtape(c, k)] ? "fait" : ""} ${x.t === "lecon" ? "lecon" : ""}" ${k === i ? 'aria-current="step"' : ""} title="${NOMS_ETAPES[x.t]}${x.titre ? " : " + h(x.titre) : ""}"><span class="sr">Étape ${k + 1}, ${NOMS_ETAPES[x.t]}</span></a></li>${pz && k === pz.i ? `<li class="coupe"><a href="#/c/${c.id}/pause" title="Point d'arrêt : fin de la première séance"><span class="sr">Point d'arrêt, fin de la première séance</span></a></li>` : ""}`).join("")}</ol>
  </div>`}
  <article class="etape etape-${e.t}${e.synthese ? " synthese" : ""}"></article>
  <nav class="etape-nav" aria-label="Navigation entre les étapes">
    ${i > 0 ? `<a href="#/c/${c.id}/${i - 1}">Étape précédente</a>` : "<span></span>"}
    <a href="#/c/${c.id}/${i + 1 < c.etapes.length ? i + 1 : "fin"}">${i + 1 < c.etapes.length ? "Passer à la suite" : "Bilan du chapitre"}</a>
  </nav>`;
  ({ lecon: etapeLecon, qcm: etapeQcm, predire: etapePredire, ordre: etapeOrdre, code: etapeCode, tri: etapeTri, quiz: etapeQuiz, atelier: etapeAtelier, neurone: etapeNeurone, probleme: etapeProbleme })[e.t]($(".etape"), c, i, e);
  if (typeof VUES !== "undefined") VUES.poser(e);
}

const suivant = (c, i) => { const p = pauseDe(c); return `#/c/${c.id}/${p && p.i === i && !S.faits[idEtape(c, i + 1)] ? "pause" : i + 1 < c.etapes.length ? i + 1 : "fin"}`; };
function bandeauSucces(z, c, i, etoiles, expl) {
  const { gain, double, etat, total } = reussir(c, i, etoiles);
  const b = document.createElement("div"); b.className = "succes"; b.setAttribute("role", "status");
  const suite = { ameliore: `<span class="gain">Étoiles améliorées</span>`, inchange: `<span class="muet">Déjà validé auparavant</span>`,
    attendre: `<p>Tes étoiles ne changent pas aujourd'hui : refaire tout de suite, c'est recopier. Reviens un autre jour et réussis sans aide pour en gagner.</p>` }[etat];
  b.innerHTML = `<div><strong>Réussi ${etoilesHtml(total)}</strong>${gain ? `<span class="gain">+${gain} XP${double ? " (défi du jour, points doublés)" : ""}</span>` : suite}${expl ? `<p>${h(expl)}</p>` : ""}</div><a class="btn" href="${suivant(c, i)}">${c.id === "defis" ? "Retour aux défis" : "Continuer"}</a>`;
  ($(".cote-rep", z) || z).appendChild(b); $("a", b).focus({ preventScroll: true }); b.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function etapeLecon(z, c, i, e) {
  z.innerHTML = `<h1>${h(e.titre)}</h1><div class="prose">${e.texte}</div>${e.criteres ? grilleCriteres(e.criteres) : ""}${e.code ? `<div class="essai"><p class="essai-titre">À toi d'essayer</p><div class="ed-hote"></div><div class="actions"><button class="btn secondaire" id="run">Exécuter</button><button class="btn secondaire" id="pap">Pas à pas</button></div><div class="cons"></div></div>` : ""}<div class="actions fin"><button class="btn" id="compris">${S.faits[idEtape(c, i)] ? "Continuer" : e.criteres ? "Ma production est prête" : "J'ai compris, continuer"}</button></div>`;
  if (e.criteres && !S.faits[idEtape(c, i)]) suivreCriteres(z, $("#compris", z));
  if (e.code) {
    const ed = editeur(e.code, { min: 3, onRun: () => go() }), cons = $(".cons", z);
    $(".ed-hote", z).appendChild(ed.el);
    const go = () => { cons.onclick = null; return executerInteractif(ed.valeur(), cons); };
    $("#run", z).onclick = go;
    $("#pap", z).onclick = () => pasAPas(ed.valeur(), cons);
  }
  $("#compris", z).onclick = () => { const { gain } = reussir(c, i, 3); if (gain) { toast(`+${gain} XP`); if (avancement(c).fini) confettis(); } location.hash = suivant(c, i); };
}

function etapeQcm(z, c, i, e) {
  let essais = 0, fini = false; const bons = e.bons || [e.bon];
  z.innerHTML = `<h1>${h(e.titre || e.q)}</h1>${e.titre ? `<p class="prose question">${h(e.q)}</p>` : ""}${e.doc || ""}${e.code ? blocCode(e.code) : ""}<div class="choix">${ordreChoix(e.choix).map(k => `<button data-k="${k}">${h(e.choix[k])}</button>`).join("")}</div><div class="retour-qcm" aria-live="polite"></div>`;
  $$(".choix button", z).forEach(b => b.onclick = () => {
    if (fini) return; essais++;
    const k = +b.dataset.k;
    if (bons.includes(k)) {
      fini = true; b.classList.add("bon"); $$(".choix button", z).forEach(x => x.disabled = x !== b);
      $(".retour-qcm", z).textContent = "";
      bandeauSucces(z, c, i, Math.max(1, 4 - essais), e.expl);
    } else { b.classList.add("faux"); b.disabled = true; $(".retour-qcm", z).textContent = (e.retours && e.retours[k]) || "Ce n'est pas ça. Relis l'énoncé et réessaie."; }
  });
}

function etapePredire(z, c, i, e) {
  let essais = 0, vu = false, fini = false;
  z.innerHTML = `<h1>Qu'affiche ce programme ?</h1><p class="prose">Exécute-le dans ta tête, ligne après ligne, puis écris exactement ce qui s'affichera.</p>${blocCode(e.code)}
  <label for="rep">Ta prédiction (une ligne par affichage)</label><textarea id="rep" class="reponse" rows="${Math.max(2, e.attendu.split("\n").length)}" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
  <div class="actions"><button class="btn" id="ok">Vérifier</button><button class="btn lien" id="voir" hidden>Exécuter le programme pour voir</button></div><div class="cons" aria-live="polite" hidden></div><div class="retour-qcm" aria-live="polite"></div>`;
  $("#ok", z).onclick = () => {
    if (fini) return; essais++;
    if (memesSorties($("#rep", z).value, e.attendu)) { fini = true; $(".retour-qcm", z).textContent = ""; bandeauSucces(z, c, i, vu ? 1 : essais === 1 ? 3 : 2, e.expl); }
    else { $(".retour-qcm", z).textContent = "Pas tout à fait. Note la valeur de chaque variable après chaque ligne."; if (essais >= 2) $("#voir", z).hidden = false; }
  };
  $("#voir", z).onclick = async () => { vu = true; const cons = $(".cons", z); cons.hidden = false; await executerInteractif(e.code, cons); };
}

/* Ordre d'affichage des choix d'une question, mélangé à chaque fois : la place ne doit pas donner la réponse.
   On garde l'ordre écrit pour les nombres rangés et les réponses en oui ou non ; « les deux », « aucun », « autant »… restent à la fin. */
function ordreChoix(choix) {
  const ids = choix.map((x, k) => k), nb = choix.map(x => { const m = String(x).replace(/(\d)[\s\u00a0\u202f](?=\d{3})/g, "$1").replace(",", ".").match(/^\D{0,12}(-?\d+(?:\.\d+)?)/); return m ? +m[1] : NaN; });
  const range = nb.every(x => !isNaN(x)) && (nb.every((x, k) => !k || x > nb[k - 1]) || nb.every((x, k) => !k || x < nb[k - 1]));
  if (range || (choix.length === 2 && choix.every(x => /^(oui|non|vrai|faux)\b/i.test(x)))) return ids;
  const fin = ids.filter(k => /^(les deux|les trois|aucune?\b|autant|toutes?\b|tous\b|ni l|on ne peut pas|impossible|pareil|la même)/i.test(choix[k])), t = ids.filter(k => !fin.includes(k));
  for (let k = t.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [t[k], t[j]] = [t[j], t[k]]; }
  return [...t, ...fin];
}
function melanger(lignes) {
  let g = lignes.join("").length * 7919 + 13; const alea = () => (g = (g * 1103515245 + 12345) % 2147483648) / 2147483648;
  const t = lignes.map((x, k) => k);
  for (let k = t.length - 1; k > 0; k--) { const j = Math.floor(alea() * (k + 1)); [t[k], t[j]] = [t[j], t[k]]; }
  if (t.every((x, k) => x === k)) t.reverse();
  return t.map(k => lignes[k]);
}
function etapeOrdre(z, c, i, e) {
  let ordre = melanger(e.lignes), essais = 0, fini = false;
  z.innerHTML = `<h1>${h(e.titre || "Remets les lignes dans l'ordre")}</h1><p class="prose question">${h(e.q)}</p><ol class="lignes${e.texte ? " phrases" : ""}"></ol><div class="actions"><button class="btn" id="ok">Vérifier</button></div><div class="cons" aria-live="polite" hidden></div><div class="retour-qcm" aria-live="polite"></div>`;
  const liste = $(".lignes", z);
  const dessiner = (focus) => {
    liste.innerHTML = ordre.map((l, k) => `<li>${e.texte ? `<p>${h(l)}</p>` : `<pre class="code">${colorer(l)}</pre>`}<span class="fleches"><button data-d="-1" data-k="${k}" aria-label="Monter la ligne ${k + 1}" ${k === 0 ? "disabled" : ""}>↑</button><button data-d="1" data-k="${k}" aria-label="Descendre la ligne ${k + 1}" ${k === ordre.length - 1 ? "disabled" : ""}>↓</button></span></li>`).join("");
    if (focus) { const b = $(`button[data-k="${focus[0]}"][data-d="${focus[1]}"]`, liste); (b && !b.disabled ? b : $(`button[data-k="${focus[0]}"]:not(:disabled)`, liste)).focus(); }
  };
  liste.onclick = ev => {
    const b = ev.target.closest("button"); if (!b || fini) return;
    const k = +b.dataset.k, j = k + +b.dataset.d; [ordre[k], ordre[j]] = [ordre[j], ordre[k]]; dessiner([j, b.dataset.d]);
  };
  dessiner();
  $("#ok", z).onclick = async () => {
    if (fini) return; essais++;
    if (e.texte) {
      const places = ordre.filter((l, k) => l === e.lignes[k]).length;
      if (places === ordre.length) { fini = true; $(".retour-qcm", z).textContent = ""; bandeauSucces(z, c, i, essais === 1 ? 3 : essais === 2 ? 2 : 1, e.expl); }
      else $(".retour-qcm", z).textContent = `${places} élément${places > 1 ? "s sont" : " est"} à la bonne place sur ${ordre.length}. Continue.`;
      return;
    }
    const cons = $(".cons", z); cons.hidden = false; attendrePython(cons);
    const r = await Moteur.executer({ code: ordre.join("\n"), entrees: [], test: true });
    afficherRes(cons, r);
    if (!r.erreur && memesSorties(r.sortie, e.attendu)) { fini = true; $(".retour-qcm", z).textContent = ""; bandeauSucces(z, c, i, essais === 1 ? 3 : 2, e.expl); }
    else $(".retour-qcm", z).textContent = r.erreur ? "Dans cet ordre, le programme provoque une erreur. Regarde bien l'indentation : elle indique quelles lignes vont ensemble." : `Le programme s'exécute, mais il devrait afficher ${e.attendu}.`;
  };
}

/* Classement : ranger chaque élément dans une catégorie. */
function etapeTri(z, c, i, e) {
  let essais = 0, fini = false; const rep = e.items.map(() => null), juste = e.items.map(() => false);
  const ordre = melanger(e.items.map((x, k) => String(k) + "|" + x.txt)).map(s => parseInt(s, 10));
  z.innerHTML = `<h1>${h(e.titre)}</h1><p class="prose question">${h(e.q)}</p>${e.doc || ""}<ol class="tri">${ordre.map(k => `<li data-k="${k}"><p class="tri-txt">${h(e.items[k].txt)}</p><div class="tri-choix" role="group" aria-label="Catégorie">${e.categories.map((cat, j) => `<button data-j="${j}" aria-pressed="false">${h(cat)}</button>`).join("")}</div><p class="tri-expl" hidden></p></li>`).join("")}</ol><div class="actions"><button class="btn" id="ok">Vérifier</button></div><div class="retour-qcm" aria-live="polite"></div>`;
  $(".tri", z).onclick = ev => {
    const b = ev.target.closest(".tri-choix button"); if (!b || fini) return;
    const li = b.closest("li"), k = +li.dataset.k; if (juste[k]) return;
    rep[k] = +b.dataset.j; li.classList.remove("faux");
    $$("button", li).forEach(x => x.setAttribute("aria-pressed", x === b));
    $(".tri-expl", li).hidden = true;
  };
  $("#ok", z).onclick = () => {
    if (fini) return;
    const vides = rep.filter(r => r === null).length;
    if (vides) { $(".retour-qcm", z).textContent = `Il reste ${vides} élément${vides > 1 ? "s" : ""} à classer.`; return; }
    essais++; let fautes = 0;
    $$(".tri li", z).forEach(li => {
      const k = +li.dataset.k, it = e.items[k], x = $(".tri-expl", li);
      if (rep[k] === it.cat) { juste[k] = true; li.classList.add("juste"); li.classList.remove("faux"); $$("button", li).forEach(b => b.disabled = true); x.hidden = false; x.textContent = it.expl || ""; }
      else { fautes++; li.classList.add("faux"); x.hidden = false; x.textContent = it.retour || "À revoir."; }
    });
    if (!fautes) { fini = true; $(".retour-qcm", z).textContent = ""; bandeauSucces(z, c, i, essais === 1 ? 3 : essais === 2 ? 2 : 1, e.expl); }
    else $(".retour-qcm", z).textContent = `${fautes} réponse${fautes > 1 ? "s" : ""} à revoir. Les autres sont justes : lis leur explication.`;
  };
}

const montrer = x => x.scrollIntoView({ block: "nearest", behavior: "smooth" });
/* Réponse à écrire : q.nombre (valeur attendue), q.tol (tolérance), q.unite, q.retours { valeur fausse: message }, q.sinon. */
const lireNombre = t => { const x = String(t).replace(/[\s\u00a0\u202f%]/g, "").replace(",", "."); return x === "" ? NaN : Number(x); };
const ecrireNombre = q => String(q.nombre).replace(".", ",") + (q.unite ? " " + q.unite : "");
const champNombre = q => `<div class="nombre"><input id="nb" type="text" inputmode="decimal" autocomplete="off" aria-labelledby="quiz-q" size="6">${q.unite ? `<span>${h(q.unite)}</span>` : ""}<button class="btn petit" id="nb-ok">Vérifier</button><button class="btn lien" id="nb-voir" hidden>Voir la réponse</button></div>`;
const retourNombre = (q, v) => { const k = Object.keys(q.retours || {}).find(x => Math.abs(+x - v) < 1e-9); return k !== undefined ? q.retours[k] : q.sinon || "Ce n'est pas ça. Relis la question et réessaie."; };

/* Critères de réussite d'une production ou d'un texte : l'élève relit son travail, le site ne le note pas. */
const grilleCriteres = l => `<fieldset class="criteres"><legend>Relis ton travail</legend>${l.map((x, k) => `<label><input type="checkbox" data-crit="${k}"> <span>${h(x)}</span></label>`).join("")}<p class="muet">Le site ne note pas ce travail : montre-le à ton professeur.</p></fieldset>`;
function suivreCriteres(z, bouton) {
  const cases = $$("[data-crit]", z), maj = () => { bouton.disabled = !cases.every(x => x.checked); };
  cases.forEach(x => x.onchange = maj); maj();
}

/* Problème en plusieurs parties : tableaux de nombres à calculer, puis conseil à rédiger.
   parties : { titre, texte, colonnes, tol: [tolérance par colonne], lignes: [{ nom, v: [...] }], retour(v, ligne, attendu), indices, bilan } ou { titre, texte, redaction: { min, criteres, modele } }. */
function etapeProbleme(z, c, i, e) {
  const cle = idEtape(c, i) + ".texte"; let fautes = 0, aides = 0;
  z.innerHTML = `<h1>${h(e.titre)}</h1><div class="prose">${e.texte}</div>${e.doc || ""}${e.widget === "table" ? `<div class="widget"></div>` : ""}<div class="parties-pb"></div>`;
  if (e.widget === "table") widgetTable($(".widget", z), e);
  const hote = $(".parties-pb", z);
  const ouvrir = n => {
    const p = e.parties[n], d = document.createElement("section"); d.className = "partie-pb"; hote.appendChild(d);
    d.innerHTML = `<h2>${n + 1}. ${h(p.titre)}</h2><div class="prose">${p.texte}</div>`;
    if (p.redaction) return rediger(d, p.redaction);
    d.insertAdjacentHTML("beforeend", `<table class="donnees saisie-pb"><thead><tr><td></td>${p.colonnes.map(x => `<th>${h(x)}</th>`).join("")}</tr></thead><tbody>${p.lignes.map((l, a) => `<tr><th>${h(l.nom)}</th>${l.v.map((x, b) => `<td><input type="text" inputmode="decimal" autocomplete="off" size="${Math.max(3, ...p.lignes.map(y => String(y.v[b]).length))}" data-a="${a}" data-b="${b}" aria-label="${h(l.nom)}, ${h(p.colonnes[b])}"></td>`).join("")}</tr>`).join("")}</tbody></table>
      <div class="actions"><button class="btn" data-r="ok">Vérifier</button>${p.indices && p.indices.length ? `<button class="btn lien" data-r="aide">Un indice</button>` : ""}<button class="btn lien" data-r="voir" hidden>Voir les réponses</button></div><div class="indices" aria-live="polite"></div><div class="retour-qcm" aria-live="polite"></div>`);
    const ch = $$("input", d), ret = $(".retour-qcm", d); let essais = 0, ni = 0, fini = false;
    const fermer = () => {
      fini = true; ret.textContent = ""; ch.forEach(x => { x.disabled = true; x.classList.remove("faux"); x.classList.add("juste"); }); $(".actions", d).remove();
      if (p.bilan) d.insertAdjacentHTML("beforeend", `<div class="quiz-expl" role="status"><p>${p.bilan}</p></div>`);
      ouvrir(n + 1);
    };
    $('[data-r="ok"]', d).onclick = () => {
      if (fini) return;
      const v = ch.map(x => lireNombre(x.value));
      if (v.some(isNaN)) { ret.textContent = "Remplis toutes les cases avec des nombres."; return; }
      const L = p.colonnes.length; let premier = -1;
      ch.forEach((x, k) => { const ok = Math.abs(v[k] - p.lignes[+x.dataset.a].v[+x.dataset.b]) <= ((p.tol || [])[+x.dataset.b] || 1e-9); x.classList.toggle("faux", !ok); if (!ok && premier < 0) premier = +x.dataset.a; });
      if (premier < 0) return fermer();
      essais++; fautes++; const l = p.lignes[premier];
      ret.textContent = l.nom + " : " + ((p.retour && p.retour(v.slice(premier * L, premier * L + L), l.nom, l.v)) || "au moins un nombre est faux. Recompte."); montrer(ret);
      if (essais >= 3) $('[data-r="voir"]', d).hidden = false;
    };
    if ($('[data-r="aide"]', d)) $('[data-r="aide"]', d).onclick = ev => { aides++; $(".indices", d).insertAdjacentHTML("beforeend", `<div class="indice">${h(p.indices[ni++])}</div>`); if (ni >= p.indices.length) ev.target.hidden = true; };
    $('[data-r="voir"]', d).onclick = () => { fautes += 3; ch.forEach(x => { x.value = p.lignes[+x.dataset.a].v[+x.dataset.b]; }); fermer(); };
    if (n) d.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  const rediger = (d, o) => {
    d.insertAdjacentHTML("beforeend", `<label for="pb-txt">Ta réponse</label><textarea id="pb-txt" class="reponse redaction" rows="8"></textarea><div class="actions"><button class="btn" id="pb-cmp">Comparer avec une réponse possible</button></div><p class="muet" id="pb-min"></p><div id="pb-suite"></div>`);
    const t = $("#pb-txt", d), b = $("#pb-cmp", d); t.value = S.codes[cle] || "";
    const maj = () => { const n = t.value.trim().length; b.disabled = n < o.min; $("#pb-min", d).textContent = n < o.min ? "Rédige d'abord ta réponse : quelques phrases, avec tes calculs." : ""; };
    t.oninput = () => { S.codes[cle] = t.value; sauver(); maj(); }; maj();
    b.onclick = () => {
      b.parentNode.remove();
      $("#pb-suite", d).innerHTML = `<div class="modele prose"><h3>Une réponse possible</h3>${o.modele}</div><p>D'autres réponses sont justes si elles sont bien justifiées. Complète la tienne ci-dessus, puis coche.</p>${grilleCriteres(o.criteres)}<div class="actions"><button class="btn" id="pb-fin">J'ai terminé</button></div>`;
      suivreCriteres(d, $("#pb-fin", d));
      $("#pb-fin", d).onclick = ev => { ev.target.parentNode.remove(); bandeauSucces(z, c, i, fautes + aides === 0 ? 3 : fautes + aides <= 2 ? 2 : 1, e.expl); };
    };
    d.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  ouvrir(0);
}

/* Série de questions, éventuellement accompagnée d'une manipulation interactive. */
function etapeQuiz(z, c, i, e) {
  let n = 0, erreurs = 0, jumelle = null; const N = e.questions.length;
  z.innerHTML = `<h1>${h(e.titre)}</h1>${e.intro ? `<p class="prose question">${h(e.intro)}</p>` : ""}${e.doc || ""}${e.code ? blocCode(e.code) : ""}${e.widget ? `<div class="widget"></div>` : ""}<div class="quiz-q"></div>`;
  const widget = e.widget ? ({ knn: widgetKnn, pixels: widgetPixels, perceptron: widgetPerceptron, generateur: widgetGenerateur, arbre: widgetArbre, seuil: widgetSeuil, bigramme: widgetBigramme, codage: widgetCodage, numerisation: widgetNumerisation, table: widgetTable, reco: widgetReco, mdp: widgetMdp, debruitage: widgetDebruitage, enquete: widgetEnquete })[e.widget]($(".widget", z), e) : null;
  const zq = $(".quiz-q", z);
  const poser = () => {
    const q = jumelle || e.questions[n]; let rate = false, fait = false, essais = 0;
    zq.innerHTML = `<p class="quiz-n">${jumelle ? "Pour vérifier : une question du même type" : `Question ${n + 1} sur ${N}`}</p>${q.doc || ""}<p class="quiz-txt" id="quiz-q">${h(q.q)}</p>${q.nombre !== undefined ? champNombre(q) : `<div class="choix">${ordreChoix(q.choix).map(k => `<button data-k="${k}">${h(q.choix[k])}</button>`).join("")}</div>`}<div class="retour-qcm" aria-live="polite"></div>`;
    const rater = () => { if (!rate) { rate = true; if (!jumelle) erreurs++; } };
    const reussi = vue => {
      fait = true; $(".retour-qcm", zq).textContent = "";
      const encore = !jumelle && rate && q.jumelle, dernier = n + 1 >= N && !encore;
      if (!dernier) {
        zq.insertAdjacentHTML("beforeend", `<div class="quiz-expl" role="status"><p><strong>${vue ? "Réponse :" : "Exact."}</strong> ${vue ? h(ecrireNombre(q)) + ". " : ""}${h(q.expl || "")}</p><button class="btn" id="suite">${encore ? "Réessayer sur un autre cas" : "Question suivante"}</button></div>`);
        $("#suite", zq).onclick = () => { if (encore) jumelle = q.jumelle; else { jumelle = null; n++; } poser(); $(".quiz-n", zq).scrollIntoView({ block: "nearest" }); };
        $("#suite", zq).focus({ preventScroll: true });
      } else { bandeauSucces(zq, c, i, erreurs === 0 ? 3 : erreurs <= Math.ceil(N / 4) ? 2 : 1, (vue ? "Réponse : " + ecrireNombre(q) + ". " : "") + (q.expl || "")); if (widget) widget.reveler(); }
    };
    if (q.nombre !== undefined) {
      const ch = $("#nb", zq), ret = $(".retour-qcm", zq);
      const verifier = () => {
        if (fait) return; const v = lireNombre(ch.value);
        if (isNaN(v)) { ret.textContent = "Écris un nombre."; return; }
        if (Math.abs(v - q.nombre) <= (q.tol || 1e-9)) { ch.disabled = true; $("#nb-ok", zq).disabled = true; $("#nb-voir", zq).hidden = true; ch.classList.add("juste"); reussi(false); return; }
        rater(); essais++; ret.textContent = retourNombre(q, v); montrer(ret); if (essais >= 3) $("#nb-voir", zq).hidden = false; ch.select();
      };
      $("#nb-ok", zq).onclick = verifier; ch.onkeydown = ev => { if (ev.key === "Enter") { ev.preventDefault(); verifier(); } };
      $("#nb-voir", zq).onclick = () => { ch.value = String(q.nombre).replace(".", ","); ch.disabled = true; $("#nb-ok", zq).disabled = true; $("#nb-voir", zq).hidden = true; reussi(true); };
      return;
    }
    $$(".choix button", zq).forEach(b => b.onclick = () => {
      if (fait) return; const k = +b.dataset.k;
      if (k === q.bon) { b.classList.add("bon"); $$(".choix button", zq).forEach(x => x.disabled = x !== b); reussi(false); }
      else { rater(); b.classList.add("faux"); b.disabled = true; $(".retour-qcm", zq).textContent = (q.retours && q.retours[k]) || "Ce n'est pas ça. Réessaie."; montrer($(".retour-qcm", zq)); }
    });
  };
  poser();
}

/* Manipulation : les k plus proches voisins sur les douze insectes du cours. */
function widgetKnn(z) {
  const BASE = [[4.5, 5.0, 1], [5.0, 6.0, 1], [3.5, 4.5, 1], [4.0, 5.5, 1], [5.5, 5.0, 1], [3.0, 4.0, 1], [3.0, 1.0, 0], [4.0, 1.5, 0], [5.0, 1.2, 0], [3.5, 0.8, 0], [4.5, 2.0, 0], [2.5, 1.5, 0]];
  const W = 340, H = 330, ML = 34, MB = 30, MT = 10, MR = 8, XM = 6.5, YM = 6.8;
  const X = x => ML + x / XM * (W - ML - MR), Y = y => H - MB - y / YM * (H - MT - MB);
  const fr = (v, d = 1) => v.toFixed(d).replace(".", ",");
  let P = [4.0, 4.0], k = 1, atyp = false, glisse = false, verdict = false;  // le verdict n'est affiché qu'une fois les questions réussies
  z.innerHTML = `<div class="knn">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Repère : longueur du corps en abscisse, longueur des antennes en ordonnée"></svg>
    <div class="knn-cmd">
      <p class="knn-legende"><span class="l-saut">sauterelle</span><span class="l-criq">criquet</span><span class="l-inc">insecte inconnu</span></p>
      <div class="knn-ligne"><label for="knn-x">Corps (cm)</label><input id="knn-x" type="number" min="0" max="6.5" step="0.1" inputmode="decimal"><label for="knn-y">Antennes (cm)</label><input id="knn-y" type="number" min="0" max="6.5" step="0.1" inputmode="decimal"></div>
      <div class="knn-ligne" role="group" aria-label="Positions à essayer"><button data-p="4,4">N1</button><button data-p="4.8,1.8">N2</button><button data-p="3,2.8">N3</button><button data-p="3.2,2.4">(3,2 ; 2,4)</button></div>
      <div class="knn-ligne" role="group" aria-label="Nombre de voisins k"><span>k =</span>${[1, 3, 5, 7].map(v => `<button data-kv="${v}" aria-pressed="${v === 1}">${v}</button>`).join("")}</div>
      <label class="knn-coche"><input type="checkbox" id="knn-atyp"> Ajouter une sauterelle à l'antenne cassée en (3,0 ; 2,6)</label>
      <p class="knn-res" aria-live="polite"></p>
    </div></div>`;
  const svg = $("svg", z);
  const dessiner = () => {
    const pts = atyp ? [...BASE, [3.0, 2.6, 1, true]] : BASE;
    const tri = pts.map(p => ({ p, d: Math.hypot(p[0] - P[0], p[1] - P[1]) })).sort((a, b) => a.d - b.d), vois = tri.slice(0, k);
    const ns = vois.filter(v => v.p[2] === 1).length, classe = ns > k / 2 ? "sauterelle" : "criquet";
    let s = "";
    for (let g = 0; g <= 6; g++) s += `<line class="grille" x1="${X(g)}" y1="${Y(0)}" x2="${X(g)}" y2="${Y(YM)}"/><line class="grille" x1="${X(0)}" y1="${Y(g)}" x2="${X(XM)}" y2="${Y(g)}"/>` + (g ? `<text class="gradu" x="${X(g)}" y="${Y(0) + 14}" text-anchor="middle">${g}</text><text class="gradu" x="${X(0) - 7}" y="${Y(g) + 4}" text-anchor="end">${g}</text>` : "");
    s += `<line class="axe" x1="${X(0)}" y1="${Y(0)}" x2="${X(XM)}" y2="${Y(0)}"/><line class="axe" x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(YM)}"/><text class="gradu" x="${X(XM)}" y="${H - 3}" text-anchor="end">corps (cm)</text><text class="gradu" x="${X(0) + 5}" y="${MT + 8}">antennes (cm)</text>`;
    s += vois.map(v => `<line class="lien" x1="${X(P[0])}" y1="${Y(P[1])}" x2="${X(v.p[0])}" y2="${Y(v.p[1])}"/>`).join("");
    s += pts.map(p => p[2] ? `<circle class="saut${p[3] ? " atyp" : ""}" cx="${X(p[0])}" cy="${Y(p[1])}" r="6"/>` : `<rect class="criq" x="${X(p[0]) - 5.5}" y="${Y(p[1]) - 5.5}" width="11" height="11"/>`).join("");
    const etoile = Array.from({ length: 10 }, (_, j) => { const a = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? 5 : 11; return `${X(P[0]) + r * Math.cos(a)},${Y(P[1]) + r * Math.sin(a)}`; }).join(" ");
    s += `<circle class="prise" cx="${X(P[0])}" cy="${Y(P[1])}" r="20"/><polygon class="inconnu" points="${etoile}"/>`;
    svg.innerHTML = s;
    $("#knn-x", z).value = P[0].toFixed(1); $("#knn-y", z).value = P[1].toFixed(1);
    $(".knn-res", z).innerHTML = `Insecte en (${fr(P[0])} ; ${fr(P[1])}), k = ${k}.<br>Distance${k > 1 ? "s" : ""} au${k > 1 ? "x" : ""} ${k > 1 ? k + " plus proches voisins" : "plus proche voisin"} : ${vois.map(v => fr(v.d, 2)).join(" ; ")}.<br>` +
      (verdict ? `${ns} sauterelle${ns > 1 ? "s" : ""} et ${k - ns} criquet${k - ns > 1 ? "s" : ""} : l'insecte est classé <strong>${classe}</strong>.` : `<span class="muet">Repère sur le graphique à quels insectes mènent les traits, puis fais voter ces voisins.</span>`);
  };
  const borner = (v, m) => Math.round(Math.max(0, Math.min(m, v)) * 10) / 10;
  const viser = ev => { const r = svg.getBoundingClientRect(), sx = (ev.clientX - r.left) * W / r.width, sy = (ev.clientY - r.top) * H / r.height; P = [borner((sx - ML) / (W - ML - MR) * XM, XM), borner((H - MB - sy) / (H - MT - MB) * YM, 6.5)]; dessiner(); };
  svg.addEventListener("pointerdown", ev => { glisse = true; svg.setPointerCapture(ev.pointerId); viser(ev); ev.preventDefault(); });
  svg.addEventListener("pointermove", ev => { if (glisse) viser(ev); });
  svg.addEventListener("pointerup", () => { glisse = false; });
  svg.addEventListener("pointercancel", () => { glisse = false; });
  $(".knn-cmd", z).addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.p) P = b.dataset.p.split(",").map(Number);
    if (b.dataset.kv) { k = +b.dataset.kv; $$("[data-kv]", z).forEach(x => x.setAttribute("aria-pressed", x === b)); }
    dessiner();
  });
  const saisie = () => { const x = parseFloat($("#knn-x", z).value), y = parseFloat($("#knn-y", z).value); if (!isNaN(x) && !isNaN(y)) { P = [borner(x, XM), borner(y, 6.5)]; dessiner(); } };
  $("#knn-x", z).addEventListener("change", saisie); $("#knn-y", z).addEventListener("change", saisie);
  $("#knn-atyp", z).addEventListener("change", ev => { atyp = ev.target.checked; dessiner(); });
  dessiner();
  return { reveler: () => { verdict = true; dessiner(); } };
}

function etapeCode(z, c, i, e) {
  const id = idEtape(c, i); let essais = 0, indices = 0, sol = false, occupe = false, revu = false;
  // Exercice déjà validé sans toutes ses étoiles : un autre jour, on repart du code de départ.
  const deja0 = S.faits[id], ancien = S.codes[id], aRefaire = deja0 && deja0.e < 3, repart = aRefaire && deja0.j !== aujourdhui();
  z.innerHTML = `<div class="duo">
    <div class="enonce"><h1>${h(e.titre)}</h1><p class="difficulte">Difficulté ${"●".repeat(e.d || 1)}<span class="vide">${"●".repeat(3 - (e.d || 1))}</span><span class="sr"> ${e.d || 1} sur 3</span></p><div class="prose">${e.enonce}</div>${!aRefaire ? "" : `<div class="indice refaire"><strong>Déjà validé ${etoilesHtml(deja0.e)}</strong> ${repart ? `Pour gagner des étoiles, réécris ton programme de mémoire, sans indice, et réussis du premier coup.${ancien !== undefined ? ` <button class="btn lien" id="ancien">Revoir mon dernier programme</button>` : ""}` : "Tu pourras améliorer tes étoiles un autre jour, en réécrivant ton programme de mémoire."}</div>`}<div class="indices" aria-live="polite"></div></div>
    <div class="atelier">
      <div class="ed-hote"></div>
      <div class="actions"><button class="btn" id="verif">Vérifier</button><button class="btn secondaire" id="run">Exécuter</button><button class="btn secondaire" id="pap">Pas à pas</button><button class="btn lien" id="indice">${e.indices && e.indices.length ? "Un indice" : ""}</button><button class="btn lien" id="raz">Recommencer</button><button class="btn lien" id="sol" hidden>Voir une solution</button></div>
      <div class="cons"><p class="muet">Exécuter lance ton programme librement. Pas à pas le déroule ligne par ligne en montrant les variables. Vérifier le soumet aux tests.</p></div>
      <div class="tests" aria-live="polite"></div>
    </div></div>`;
  const cons = $(".cons", z), tests = $(".tests", z);
  const ed = editeur(S.codes[id] !== undefined && !repart ? S.codes[id] : e.depart, { min: 8, onChange: v => { S.codes[id] = v; sauver(); }, onRun: () => $("#run", z).click() });
  $(".ed-hote", z).appendChild(ed.el);
  if (!e.indices || !e.indices.length) $("#indice", z).hidden = true;
  $("#run", z).onclick = async () => { tests.innerHTML = ""; cons.onclick = null; await executerInteractif(ed.valeur(), cons); };
  $("#pap", z).onclick = async () => { tests.innerHTML = ""; await pasAPas(ed.valeur(), cons); };
  $("#indice", z).onclick = () => {
    if (indices >= e.indices.length) return;
    $(".indices", z).insertAdjacentHTML("beforeend", `<p class="indice"><strong>Indice ${indices + 1}.</strong> ${h(e.indices[indices])}</p>`); indices++;
    if (indices >= e.indices.length) $("#indice", z).hidden = true; else $("#indice", z).textContent = "Un autre indice";
  };
  $("#raz", z).onclick = () => { ed.fixer(e.depart); ed.focus(); };
  if ($("#ancien", z)) $("#ancien", z).onclick = ev => { revu = true; ed.fixer(ancien); ev.currentTarget.outerHTML = " Ton programme est rechargé : cette fois-ci, les étoiles ne changeront pas."; };
  $("#sol", z).onclick = () => { sol = true; $(".indices", z).insertAdjacentHTML("beforeend", `<div class="indice"><strong>Une solution possible.</strong> Lis-la, comprends-la, puis réécris-la sans la copier.${blocCode(e.solution)}</div>`); $("#sol", z).hidden = true; };
  $("#verif", z).onclick = async () => {
    if (occupe) return; occupe = true; essais++;
    tests.innerHTML = ""; cons.innerHTML = `<p class="muet charge">Vérification en cours…</p>`;
    const r = await verifier(e, ed.valeur(), cons); occupe = false;
    if (!z.isConnected) return;
    cons.innerHTML = ""; tests.innerHTML = listeTests(r.lignes);
    if (r.ok) {
      if (!S.faits[id]) { if (!indices && !sol) S.compteurs.sansIndice++; if (essais >= 6) S.compteurs.tenace++; }
      const dejaFini = S.faits[id];
      bandeauSucces(tests, c, i, revu ? 0 : sol ? 1 : essais === 1 && !indices ? 3 : 2);
      if (!dejaFini && PARCOURS.some(p => p.chapitres.includes(c)) && avancement(c).fini) confettis();
    } else {
      tests.insertAdjacentHTML("afterbegin", `<p class="echec-titre">Pas encore. ${essais >= 3 ? "Un indice peut débloquer la situation." : "Lis le détail ci-dessous, corrige, puis vérifie à nouveau."}</p>`);
      if (essais >= 3 && !sol) $("#sol", z).hidden = false;
    }
  };
}

/* Manipulation : une image n'est qu'un tableau de nombres (chapitre 2). */
const IMAGE_CHAT = [[0,1,0,0,0,0,0,0,1,0],[0,1,1,0,0,0,0,1,1,0],[0,1,1,1,1,1,1,1,1,0],[0,1,1,1,1,1,1,1,1,0],[0,1,0,0,1,1,0,0,1,0],[0,1,1,1,1,1,1,1,1,0],[0,1,1,1,0,0,1,1,1,0],[0,0,1,1,1,1,1,1,0,0],[0,0,0,1,1,1,1,0,0,0],[0,0,0,0,0,0,0,0,0,0]];
function widgetPixels(z) {
  const etat = IMAGE_CHAT.map(l => l.map(() => 0));
  z.innerHTML = `<div class="pixels"><div class="pixels-grille" role="group" aria-label="Grille de 10 lignes et 10 colonnes">${IMAGE_CHAT.map((l, r) => l.map((v, c) => `<button data-r="${r}" data-c="${c}" aria-pressed="false" aria-label="Ligne ${r + 1}, colonne ${c + 1}, valeur ${v}">${v}</button>`).join("")).join("")}</div>
    <div class="pixels-cmd"><p class="pixels-res" aria-live="polite"></p><button class="btn secondaire petit" id="px-tout">Colorier toutes les cases à 1</button> <button class="btn lien" id="px-raz">Tout effacer</button></div></div>`;
  const maj = () => {
    let bons = 0, torts = 0;
    $$(".pixels-grille button", z).forEach(b => { const r = +b.dataset.r, c = +b.dataset.c; b.setAttribute("aria-pressed", !!etat[r][c]); if (etat[r][c]) { if (IMAGE_CHAT[r][c]) bons++; else torts++; } });
    $(".pixels-res", z).textContent = `${bons + torts} case${bons + torts > 1 ? "s" : ""} coloriée${bons + torts > 1 ? "s" : ""}` + (torts ? `, dont ${torts} qui contien${torts > 1 ? "nent" : "t"} un 0.` : ".");
  };
  $(".pixels-grille", z).onclick = ev => { const b = ev.target.closest("button"); if (!b) return; etat[+b.dataset.r][+b.dataset.c] ^= 1; maj(); };
  $("#px-tout", z).onclick = () => { IMAGE_CHAT.forEach((l, r) => l.forEach((v, c) => { etat[r][c] = v; })); maj(); };
  $("#px-raz", z).onclick = () => { etat.forEach(l => l.fill(0)); maj(); };
  maj();
  return { reveler() {} };
}

/* Manipulation : construire une phrase en tirant au sort le mot suivant (chapitre 5). */
function widgetGenerateur(z) {
  const PHRASES = ["le chat dort sur le canapé .", "le chien dort dans le jardin .", "le chat mange dans la cuisine .", "le chien joue sur la terrasse ."];
  const mots = PHRASES.join(" ").split(" ");
  const suivants = m => mots.slice(0, -1).map((x, k) => x === m ? mots[k + 1] : null).filter(x => x !== null);
  let phrase, tire, histo = [];
  z.innerHTML = `<div class="gen"><p class="gen-titre">Texte d'entraînement</p><p class="gen-texte">${PHRASES.map(h).join(" ")}</p>
    <p class="gen-titre">Phrase en construction</p><p class="gen-phrase" aria-live="polite"></p>
    <p class="gen-titre gen-t2"></p><ul class="gen-suivants"></ul>
    <div class="actions"><button class="btn petit" id="gen-tirer">Tirer au sort le mot suivant</button><button class="btn lien" id="gen-raz">Nouvelle phrase</button></div>
    <ol class="gen-histo" aria-label="Phrases déjà obtenues"></ol></div>`;
  const maj = () => {
    const dernier = phrase[phrase.length - 1], fini = dernier === ".", liste = fini ? [] : suivants(dernier);
    $(".gen-phrase", z).innerHTML = phrase.map((m, k) => k === phrase.length - 1 ? `<strong>${h(m)}</strong>` : h(m)).join(" ");
    $(".gen-t2", z).textContent = fini ? "Le point termine la phrase." : `Mots qui suivent « ${dernier} » dans le texte (${liste.length})`;
    $(".gen-suivants", z).innerHTML = liste.map(m => `<li>${h(m)}</li>`).join("");
    $("#gen-tirer", z).disabled = fini;
    $(".gen-histo", z).innerHTML = histo.map(p => `<li>${h(p)} <span class="muet">${PHRASES.includes(p) ? "(figure dans le texte d'entraînement)" : "(absente du texte d'entraînement)"}</span></li>`).join("");
  };
  const raz = () => { phrase = ["le"]; maj(); };
  $("#gen-tirer", z).onclick = () => {
    const liste = suivants(phrase[phrase.length - 1]); phrase.push(liste[Math.floor(Math.random() * liste.length)]);
    if (phrase[phrase.length - 1] === ".") { histo.unshift(phrase.join(" ")); histo = histo.slice(0, 5); }
    maj();
  };
  $("#gen-raz", z).onclick = raz;
  raz();
  return { reveler() {} };
}

/* Manipulation : un neurone apprend à séparer sauterelles et criquets (chapitre 4). */
function widgetPerceptron(z) {
  const D = [[4.5, 5.0, 1], [5.0, 6.0, 1], [3.5, 4.5, 1], [4.0, 5.5, 1], [5.5, 5.0, 1], [3.0, 4.0, 1], [3.0, 1.0, 0], [4.0, 1.5, 0], [5.0, 1.2, 0], [3.5, 0.8, 0], [4.5, 2.0, 0], [2.5, 1.5, 0]];
  const W = 340, H = 330, ML = 34, MB = 30, MT = 10, MR = 8, XM = 6.5, YM = 6.8;
  const X = x => ML + x / XM * (W - ML - MR), Y = y => H - MB - y / YM * (H - MT - MB);
  const fr = v => String(Math.round(v * 100) / 100).replace(".", ",");
  let w1, w2, b, ep, journal;
  z.innerHTML = `<div class="knn"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Les douze insectes et la frontière tracée par le neurone"></svg>
    <div class="knn-cmd"><p class="knn-legende"><span class="l-saut">sauterelle (sortie 1)</span><span class="l-criq">criquet (sortie 0)</span></p>
    <div class="knn-ligne"><button class="btn petit" id="pc-ep">Époque suivante</button><button class="btn lien" id="pc-raz">Recommencer</button></div>
    <ol class="pc-journal" aria-live="polite"></ol></div></div>`;
  const svg = $("svg", z);
  const dessiner = () => {
    let s = "";
    for (let g = 0; g <= 6; g++) s += `<line class="grille" x1="${X(g)}" y1="${Y(0)}" x2="${X(g)}" y2="${Y(YM)}"/><line class="grille" x1="${X(0)}" y1="${Y(g)}" x2="${X(XM)}" y2="${Y(g)}"/>` + (g ? `<text class="gradu" x="${X(g)}" y="${Y(0) + 14}" text-anchor="middle">${g}</text><text class="gradu" x="${X(0) - 7}" y="${Y(g) + 4}" text-anchor="end">${g}</text>` : "");
    s += `<line class="axe" x1="${X(0)}" y1="${Y(0)}" x2="${X(XM)}" y2="${Y(0)}"/><line class="axe" x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(YM)}"/><text class="gradu" x="${X(XM)}" y="${H - 3}" text-anchor="end">corps (cm)</text><text class="gradu" x="${X(0) + 5}" y="${MT + 8}">antennes (cm)</text>`;
    if (w2 !== 0) { const f = x => (-w1 * x - b) / w2; s += `<clipPath id="pc-clip"><rect x="${X(0)}" y="${Y(YM)}" width="${X(XM) - X(0)}" height="${Y(0) - Y(YM)}"/></clipPath><line class="frontiere" clip-path="url(#pc-clip)" x1="${X(0)}" y1="${Y(f(0))}" x2="${X(XM)}" y2="${Y(f(XM))}"/>`; }
    s += D.map(p => p[2] ? `<circle class="saut" cx="${X(p[0])}" cy="${Y(p[1])}" r="6"/>` : `<rect class="criq" x="${X(p[0]) - 5.5}" y="${Y(p[1]) - 5.5}" width="11" height="11"/>`).join("");
    svg.innerHTML = s;
    $(".pc-journal", z).innerHTML = journal.length ? journal.map(l => `<li>${l}</li>`).join("") : `<li class="muet">Au départ : w1 = 0, w2 = 0, b = 0. Aucune frontière n'est encore tracée.</li>`;
  };
  const raz = () => { w1 = 0; w2 = 0; b = 0; ep = 0; journal = []; dessiner(); };
  $("#pc-ep", z).onclick = () => {
    let erreurs = 0; ep++;
    for (const [x1, x2, cible] of D) { const e = cible - (w1 * x1 + w2 * x2 + b > 0 ? 1 : 0); if (e !== 0) { erreurs++; w1 += 0.1 * e * x1; w2 += 0.1 * e * x2; b += 0.1 * e; } }
    journal.push(`Époque ${ep} : ${erreurs} erreur${erreurs > 1 ? "s" : ""}. w1 = ${fr(w1)}, w2 = ${fr(w2)}, b = ${fr(b)}`); if (journal.length > 6) journal.shift();
    dessiner();
  };
  $("#pc-raz", z).onclick = raz;
  raz();
  return { reveler() {} };
}

/* Atelier : régler soi-même les poids d'un neurone pour obtenir un comportement donné. */
const CIBLES = { amis: x => x[1], et: x => x[0] && x[1], ou: x => x[0] || x[1] };
function etapeAtelier(z, c, i, e) {
  let n = 0, rates = 0;
  z.innerHTML = `<h1>${h(e.titre)}</h1>${e.intro ? `<p class="prose question">${h(e.intro)}</p>` : ""}<div class="atelier-z"></div>`;
  const za = $(".atelier-z", z), fr = v => String(Math.round(v * 100) / 100).replace(".", ",").replace("-", "−");
  const poser = () => {
    const o = e.objectifs[n], N = o.entrees.length, w = o.poids.slice(); let b = o.biais ? o.biais.val : 0; let seuil = o.seuilVar ? o.seuilVar.val : o.seuil || 0;
    const cas = Array.from({ length: 1 << N }, (_, k) => o.entrees.map((_, j) => (k >> (N - 1 - j)) & 1)).reverse();
    const curseur = (id, lib, val, mn, mx, pas) => `<div class="neu-ligne"><label for="${id}">${lib}</label><input type="range" id="${id}" min="${mn}" max="${mx}" step="${pas}" value="${val}"><output for="${id}">${fr(val)}</output></div>`;
    za.innerHTML = `${e.objectifs.length > 1 ? `<p class="quiz-n">Objectif ${n + 1} sur ${e.objectifs.length}</p>` : ""}<p class="quiz-txt">${h(o.consigne)}</p>
      <div class="neurone"><div class="neu-cmd">${o.entrees.map((nom, j) => curseur("neu-w" + j, `Poids w<sub>${j + 1}</sub> (${h(nom)})`, w[j], o.min, o.max, o.pas)).join("")}${o.seuilVar ? curseur("neu-s", "Seuil", seuil, o.seuilVar.min, o.seuilVar.max, o.seuilVar.pas) : ""}${o.biais ? curseur("neu-b", "Biais b", b, o.biais.min, o.biais.max, o.biais.pas) : ""}
        <p class="neu-regle">s = ${o.entrees.map((_, j) => `w<sub>${j + 1}</sub> x<sub>${j + 1}</sub>`).join(" + ")}${o.biais ? " + b" : ""}, et la sortie vaut 1 si s &gt; <span class="neu-seuil">${fr(seuil)}</span>.</p></div>
        <table class="donnees neu-table"><thead><tr>${o.entrees.map((nom, j) => `<th>x<sub>${j + 1}</sub><span>${h(nom)}</span></th>`).join("")}<th>Somme s</th><th>Sortie</th></tr></thead><tbody></tbody></table></div>
      <div class="actions"><button class="btn" id="ok">Vérifier</button></div><div class="retour-qcm" aria-live="polite"></div>`;
    const calc = x => { const s = x.reduce((a, v, j) => a + v * w[j], b); return { s, y: s > seuil ? 1 : 0 }; };
    const table = (fautes) => { $("tbody", za).innerHTML = cas.map((x, k) => { const r = calc(x); return `<tr class="${fautes && fautes.includes(k) ? "faux" : ""}">${x.map(v => `<td>${v}</td>`).join("")}<td>${fr(r.s)}</td><td><strong>${r.y}</strong>${fautes && fautes.includes(k) ? ` <span class="sr">(ne convient pas)</span>` : ""}</td></tr>`; }).join(""); };
    za.oninput = ev => { const t = ev.target; if (t.type !== "range") return; if (t.id === "neu-b") b = +t.value; else if (t.id === "neu-s") { seuil = +t.value; $(".neu-seuil", za).textContent = fr(seuil); } else w[+t.id.slice(5)] = +t.value; t.nextElementSibling.textContent = fr(+t.value); $(".retour-qcm", za).textContent = ""; table(); };
    $("#ok", za).onclick = () => {
      const fautes = cas.map((x, k) => calc(x).y === (CIBLES[o.cible](x) ? 1 : 0) ? -1 : k).filter(k => k >= 0);
      if (fautes.length) { rates++; table(fautes); $(".retour-qcm", za).textContent = `${fautes.length} ligne${fautes.length > 1 ? "s ne correspondent" : " ne correspond"} pas au comportement voulu : ${fautes.length > 1 ? "elles sont signalées" : "elle est signalée"} dans le tableau.`; return; }
      $$("input", za).forEach(x => x.disabled = true); $("#ok", za).disabled = true; $(".retour-qcm", za).textContent = "";
      if (n + 1 < e.objectifs.length) {
        za.insertAdjacentHTML("beforeend", `<div class="quiz-expl" role="status"><p><strong>Objectif atteint.</strong> ${h(o.expl || "")}</p><button class="btn" id="suite">Objectif suivant</button></div>`);
        $("#suite", za).onclick = () => { n++; poser(); }; $("#suite", za).focus({ preventScroll: true });
      } else bandeauSucces(za, c, i, rates === 0 ? 3 : rates <= 2 ? 2 : 1, o.expl);
    };
    table();
  };
  poser();
}

/* ---------- Outils du programme 2027 : arbre de décision, seuil et tableau d'erreurs, neurone à deux descripteurs ----------
   Données communes (définies dans contenu.js) : { descripteurs: [nom, nom], unites: [..], etiquettes: [positive, negative],
   entrainement: [[x, y, 0 | 1], …], test: [[x, y, 0 | 1], …] }, où 0 désigne l'étiquette « positive » (ici, indésirable). */
const fr1 = v => String(Math.round(v * 100) / 100).replace(".", ",");
function repere(D, opts = {}) {
  const W = 340, H = 330, ML = 34, MB = 30, MT = 10, MR = 10, M = opts.max || 10;
  const X = x => ML + x / M * (W - ML - MR), Y = y => H - MB - y / M * (H - MT - MB);
  let s = "";
  for (let g = 0; g <= M; g++) s += `<line class="grille" x1="${X(g)}" y1="${Y(0)}" x2="${X(g)}" y2="${Y(M)}"/><line class="grille" x1="${X(0)}" y1="${Y(g)}" x2="${X(M)}" y2="${Y(g)}"/>` + (g % 2 === 0 ? `<text class="gradu" x="${X(g)}" y="${Y(0) + 14}" text-anchor="middle">${g}</text><text class="gradu" x="${X(0) - 6}" y="${Y(g) + 4}" text-anchor="end">${g}</text>` : "");
  s += `<line class="axe" x1="${X(0)}" y1="${Y(0)}" x2="${X(M)}" y2="${Y(0)}"/><line class="axe" x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(M)}"/>`;
  const points = (pts, test, fautes = []) => pts.map((p, k) => {
    const cls = `${p[2] === 0 ? "pos" : "neg"}${test ? " test" : ""}${fautes.includes(k) ? " faute" : ""}`;
    return p[2] === 0 ? `<circle class="${cls}" cx="${X(p[0])}" cy="${Y(p[1])}" r="6"/>` : `<rect class="${cls}" x="${X(p[0]) - 5.5}" y="${Y(p[1]) - 5.5}" width="11" height="11"/>`;
  }).join("");
  return { W, H, X, Y, M, fond: s, points, axes: `<text class="gradu" x="${X(M)}" y="${H - 3}" text-anchor="end">${h(D.descripteurs[0])}</text><text class="gradu" x="${X(0) + 4}" y="${Y(M) + 4}">${h(D.descripteurs[1])}</text>` };
}
const legendeDonnees = (D, test) => `<p class="knn-legende"><span class="l-pos">${h(D.etiquettes[0])}</span><span class="l-neg">${h(D.etiquettes[1])}</span>${test ? `<span class="l-test">nouveau message (test)</span>` : ""}</p>`;

/* Arbre de décision à un ou deux niveaux. Chaque feuille prend l'étiquette majoritaire de ses exemples
   (en cas d'égalité ou de feuille vide : l'étiquette « négative », ici légitime). */
function widgetArbre(z, e) {
  const o = e.arbre, D = o.donnees, R = repere(D), Nd = D.descripteurs;
  const t = { d: o.depart ? o.depart[0] : 0, s: o.depart ? o.depart[1] : 5 }, sous = { non: null, oui: null };
  let voirTest = false;
  const choixTest = (id, v) => `<select id="${id}-d" aria-label="Caractéristique testée">${Nd.map((n, k) => `<option value="${k}" ${v.d === k ? "selected" : ""}>${h(n)}</option>`).join("")}</select><span>≥</span><select id="${id}-s" aria-label="Seuil">${Array.from({ length: R.M }, (_, k) => k + 1).map(k => `<option ${v.s === k ? "selected" : ""}>${k}</option>`).join("")}</select>`;
  z.innerHTML = `<div class="knn arbre">
    <svg viewBox="0 0 ${R.W} ${R.H}" role="img" aria-label="Repère : ${h(Nd[0])} en abscisse, ${h(Nd[1])} en ordonnée, avec les exemples et les zones de décision"></svg>
    <div class="knn-cmd">
      ${legendeDonnees(D, o.test)}
      <div class="knn-ligne"><strong>Premier test :</strong>${choixTest("t0", t)}</div>
      ${o.niveaux > 1 ? ["non", "oui"].map(b => `<div class="knn-ligne sous"><label class="knn-coche"><input type="checkbox" id="c-${b}"> Ajouter un test dans la branche « ${b} »</label><span class="sous-test" id="z-${b}" hidden>${choixTest("t-" + b, { d: 0, s: 2 })}</span></div>`).join("") : ""}
      ${o.test ? `<label class="knn-coche"><input type="checkbox" id="c-test"> Essayer l'arbre sur les ${D.test.length} nouveaux messages</label>` : ""}
      <div class="arbre-res" aria-live="polite"></div>
    </div></div>`;
  const lire = id => ({ d: +$(`#${id}-d`, z).value, s: +$(`#${id}-s`, z).value });
  const feuilles = () => {   // liste des feuilles : { chemin, filtre }
    const f = [], vrai = p => p[t.d] >= t.s;
    ["non", "oui"].forEach(b => {
      const base = b === "oui" ? vrai : p => !vrai(p), nomB = `${Nd[t.d]} ${b === "oui" ? "≥" : "<"} ${t.s}`;
      const st = sous[b];
      if (!st) f.push({ chemin: nomB, garde: base });
      else ["non", "oui"].forEach(b2 => f.push({ chemin: `${nomB}, puis ${Nd[st.d]} ${b2 === "oui" ? "≥" : "<"} ${st.s}`, garde: p => base(p) && (b2 === "oui" ? p[st.d] >= st.s : p[st.d] < st.s) }));
    });
    return f.map(x => { const ex = D.entrainement.filter(x.garde), np = ex.filter(p => p[2] === 0).length, nn = ex.length - np; return { ...x, np, nn, dec: np > nn ? 0 : 1 }; });
  };
  const decider = (F, p) => F.find(x => x.garde(p)).dec;
  const dessiner = () => {
    const F = feuilles(), err = F.reduce((a, x) => a + (x.dec === 0 ? x.nn : x.np), 0);
    // zones : une case autour de chaque point entier, de la couleur de sa feuille ; les bords tombent sur les traits de frontière
    let zones = "";
    for (let a = 0; a <= R.M; a++) for (let b = 0; b <= R.M; b++) if (decider(F, [a, b]) === 0) { const x0 = Math.max(0, a - .5), x1 = Math.min(R.M, a + .5), y0 = Math.max(0, b - .5), y1 = Math.min(R.M, b + .5); zones += `<rect class="zone-pos" x="${R.X(x0)}" y="${R.Y(y1)}" width="${R.X(x1) - R.X(x0)}" height="${R.Y(y0) - R.Y(y1)}"/>`; }
    const ligne = (st, lim) => st.d === 0 ? `<line class="frontiere" x1="${R.X(st.s - .5)}" y1="${R.Y(lim ? lim[2] : 0)}" x2="${R.X(st.s - .5)}" y2="${R.Y(lim ? lim[3] : R.M)}"/>` : `<line class="frontiere" x1="${R.X(lim ? lim[0] : 0)}" y1="${R.Y(st.s - .5)}" x2="${R.X(lim ? lim[1] : R.M)}" y2="${R.Y(st.s - .5)}"/>`;
    const zoneB = b => { const c = t.s - .5; return t.d === 0 ? (b === "oui" ? [c, R.M, 0, R.M] : [0, c, 0, R.M]) : (b === "oui" ? [0, R.M, c, R.M] : [0, R.M, 0, c]); };
    let traits = ligne(t); ["non", "oui"].forEach(b => { if (sous[b]) traits += ligne(sous[b], zoneB(b)); });
    let fautesTest = [], errT = 0, fp = 0, fn = 0;
    if (voirTest) D.test.forEach((p, k) => { const d = decider(F, p); if (d !== p[2]) { fautesTest.push(k); errT++; if (d === 0) fp++; else fn++; } });
    $("svg", z).innerHTML = zones + R.fond + traits + R.axes + R.points(D.entrainement, false) + (voirTest ? R.points(D.test, true, fautesTest) : "");
    const court = (m, fin) => `<span class="mot-long">${h(m + fin)}</span><abbr class="mot-court" title="${h(m + fin)}">${h(m.slice(0, 5))}.</abbr>`;
    $(".arbre-res", z).innerHTML = `<div class="defile"><table class="donnees arbre-t"><thead><tr><th>Branche</th><th>${court(D.etiquettes[0], "s")}</th><th>${court(D.etiquettes[1], "s")}</th><th>Décision</th><th>Erreurs</th></tr></thead><tbody>${F.map(x => `<tr><td>${h(x.chemin)}</td><td>${x.np}</td><td>${x.nn}</td><td>${court(D.etiquettes[x.dec], "")}</td><td>${x.dec === 0 ? x.nn : x.np}</td></tr>`).join("")}</tbody></table></div>
      <p><strong>${err} erreur${err > 1 ? "s" : ""}</strong> sur les ${D.entrainement.length} exemples d'entraînement.${voirTest ? `<br><strong>${errT} erreur${errT > 1 ? "s" : ""}</strong> sur les ${D.test.length} nouveaux messages (entourés en rouge s'ils sont mal classés).` : ""}</p>`;
  };
  z.addEventListener("change", ev => {
    const id = ev.target.id;
    if (id.startsWith("t0")) Object.assign(t, lire("t0"));
    else if (id.startsWith("t-")) { const b = id.split("-")[1]; sous[b] = lire("t-" + b); }
    else if (id.startsWith("c-") && id !== "c-test") { const b = id.slice(2); $(`#z-${b}`, z).hidden = !ev.target.checked; sous[b] = ev.target.checked ? lire("t-" + b) : null; }
    else if (id === "c-test") voirTest = ev.target.checked;
    dessiner();
  });
  dessiner();
  return { reveler: () => {} };
}

/* Seuil de décision et tableau d'erreurs : chaque message a un score ; il est classé « positif » si son score dépasse le seuil. */
function widgetSeuil(z, e) {
  const o = e.seuil, L = o.etiquettes; let s = o.depart;
  z.innerHTML = `<div class="seuil-w">
    <div class="neu-ligne"><label for="sw">Seuil</label><input type="range" id="sw" min="${o.min}" max="${o.max}" step="1" value="${s}"><output for="sw">${s}</output></div>
    <p class="muet">Un message est classé ${h(L[0])} si son score est strictement supérieur au seuil.</p>
    <div class="seuil-axe" aria-hidden="true"></div>
    <div class="seuil-res" aria-live="polite"></div></div>`;
  const dessiner = () => {
    const pos = o.scores.filter(x => x[1] === 0), neg = o.scores.filter(x => x[1] === 1);
    const vp = pos.filter(x => x[0] > s).length, fn = pos.length - vp, fp = neg.filter(x => x[0] > s).length, vn = neg.length - fp;
    const pc = v => (100 * (v - o.min) / (o.max - o.min));
    $(".seuil-axe", z).innerHTML = `<span class="seuil-trait" style="left:${pc(s + .5)}%"></span>` + o.scores.map((x, k) => { const meme = o.scores.slice(0, k).filter(y => y[0] === x[0]).length; return `<i class="${x[1] === 0 ? "pos" : "neg"}${(x[1] === 0) !== (x[0] > s) ? " faute" : ""}" style="left:${pc(x[0])}%;bottom:${.3 + meme * 1.05}rem"></i>`; }).join("") + `<span class="seuil-min">${o.min}</span><span class="seuil-max">${o.max}</span>`;
    $(".seuil-res", z).innerHTML = `<table class="donnees matrice"><thead><tr><th></th><th>Classé ${h(L[0])}</th><th>Classé ${h(L[1])}</th></tr></thead><tbody>
      <tr><th>Vraiment ${h(L[0])}</th><td>${vp}</td><td class="err">${fn}<span>faux négatif${fn > 1 ? "s" : ""}</span></td></tr>
      <tr><th>Vraiment ${h(L[1])}</th><td class="err">${fp}<span>faux positif${fp > 1 ? "s" : ""}</span></td><td>${vn}</td></tr></tbody></table>
      <p>${fp + fn} erreur${fp + fn > 1 ? "s" : ""} sur ${o.scores.length} messages.</p>`;
  };
  $("#sw", z).oninput = ev => { s = +ev.target.value; ev.target.nextElementSibling.textContent = s; dessiner(); };
  dessiner();
  return { reveler: () => {} };
}

/* Modèle bigramme : chaque mot est tiré au sort parmi ceux qui ont suivi le mot précédent dans le corpus,
   avec les fréquences observées. Plusieurs corpus au choix (e.bigramme.corpus : [{ nom, texte }]). */
function widgetBigramme(z, e) {
  const o = e.bigramme, mots = t => t.toLowerCase().replace(/\./g, " .").split(/\s+/).filter(Boolean);
  let ic = 0, phrase = [], histo = [];
  const table = () => { const m = mots(o.corpus[ic].texte), T = {}; m.slice(0, -1).forEach((x, k) => { if (x === ".") return; (T[x] = T[x] || {})[m[k + 1]] = (T[x][m[k + 1]] || 0) + 1; }); return T; };
  const debuts = () => { const m = mots(o.corpus[ic].texte); return [...new Set([m[0], ...m.filter((x, k) => k > 0 && m[k - 1] === ".")])]; };
  z.innerHTML = `<div class="gen bigramme">
    ${o.corpus.length > 1 ? `<div class="knn-ligne" role="group" aria-label="Corpus d'entraînement">${o.corpus.map((c, k) => `<button data-c="${k}" aria-pressed="${k === 0}">${h(c.nom)}</button>`).join("")}</div>` : ""}
    <p class="gen-titre">Corpus d'entraînement</p><p class="gen-texte"></p>
    <p class="gen-titre">Texte produit</p><p class="gen-phrase" aria-live="polite"></p>
    <p class="gen-titre gen-t2"></p><ul class="gen-suivants big-suivants"></ul>
    <div class="actions"><button class="btn petit" id="gen-tirer">Tirer au sort le mot suivant</button><button class="btn petit secondaire" id="gen-tout">Écrire jusqu'au point</button><button class="btn lien" id="gen-raz">Nouveau texte</button></div>
    <p class="gen-titre">Textes déjà produits</p><ol class="gen-histo" aria-label="Textes déjà produits"></ol></div>`;
  const maj = () => {
    const T = table(), dernier = phrase[phrase.length - 1], fini = dernier === "." || !T[dernier], suiv = fini ? {} : T[dernier], n = Object.values(suiv).reduce((a, v) => a + v, 0);
    $(".gen-texte", z).textContent = o.corpus[ic].texte;
    $(".gen-phrase", z).innerHTML = phrase.map((m, k) => k === phrase.length - 1 ? `<strong>${h(m)}</strong>` : h(m)).join(" ");
    $(".gen-t2", z).textContent = fini ? "Le texte est terminé." : `Mots qui suivent « ${dernier} » dans le corpus, avec leur fréquence`;
    $(".gen-suivants", z).innerHTML = Object.entries(suiv).map(([m, v]) => `<li><strong>${h(m)}</strong> <span class="muet">${v} sur ${n}</span></li>`).join("");
    $("#gen-tirer", z).disabled = $("#gen-tout", z).disabled = fini;
    $(".gen-histo", z).innerHTML = histo.map(p => `<li>${h(p.t)} <span class="muet">(${h(p.c)}, ${p.dans ? "phrase présente dans le corpus" : "phrase absente du corpus"})</span></li>`).join("");
  };
  const tirer = () => {
    const T = table(), suiv = T[phrase[phrase.length - 1]]; if (!suiv) return;
    let r = Math.random() * Object.values(suiv).reduce((a, v) => a + v, 0);
    for (const [m, v] of Object.entries(suiv)) { r -= v; if (r < 0) { phrase.push(m); break; } }
    const fin = phrase[phrase.length - 1] === "." || phrase.length > 25;
    if (fin) { const t = phrase.join(" "); histo.unshift({ t, c: o.corpus[ic].nom, dans: o.corpus[ic].texte.toLowerCase().includes(t.replace(/ \./g, ".")) }); histo = histo.slice(0, 6); }
    return !fin;
  };
  const raz = () => { phrase = [o.corpus[ic].depart || debuts()[0]]; maj(); };
  $("#gen-tirer", z).onclick = () => { tirer(); maj(); };
  $("#gen-tout", z).onclick = () => { let k = 0; while (tirer() && k++ < 30); maj(); };
  $("#gen-raz", z).onclick = raz;
  z.addEventListener("click", ev => { const b = ev.target.closest("[data-c]"); if (!b) return; ic = +b.dataset.c; $$("[data-c]", z).forEach(x => x.setAttribute("aria-pressed", x === b)); raz(); });
  raz();
  return { reveler() {} };
}

/* Codage d'un texte : chaque caractère, son code et ses 8 bits (table ASCII). */
function widgetCodage(z, e) {
  const o = e.codage || {};
  z.innerHTML = `<div class="gen codage"><label for="cod-t">Texte à coder</label><input id="cod-t" type="text" maxlength="12" value="${h(o.depart || "SNT")}" autocomplete="off" spellcheck="false">
    <table class="donnees cod-t"><thead><tr><th>Caractère</th><th>Code</th><th>Octet (8 bits)</th></tr></thead><tbody></tbody></table><p class="cod-res" aria-live="polite"></p></div>`;
  const maj = () => {
    const t = $("#cod-t", z).value, c = [...t];
    $("tbody", z).innerHTML = c.map(x => { const n = x.codePointAt(0); return n < 128 ? `<tr><td>${x === " " ? "espace" : h(x)}</td><td>${n}</td><td class="mono">${n.toString(2).padStart(8, "0")}</td></tr>` : `<tr><td>${h(x)}</td><td colspan="2">hors de la table ASCII : ${new TextEncoder().encode(x).length} octets dans le codage UTF-8</td></tr>`; }).join("");
    const n = c.length, oct = new TextEncoder().encode(t).length;   // les caractères hors ASCII prennent plusieurs octets
    $(".cod-res", z).textContent = n ? `${n} caractère${n > 1 ? "s" : ""} : ${oct} octet${oct > 1 ? "s" : ""}, soit ${8 * oct} bits.` : "";
  };
  $("#cod-t", z).addEventListener("input", maj); maj();
  return { reveler() {} };
}

/* Numérisation d'un son : échantillonnage (mesures par seconde) et quantification (bits par mesure). */
function widgetNumerisation(z, e) {
  const o = e.numerisation || {}, N = [4, 8, 16, 32, 64], B = [1, 2, 3, 4, 8];
  let n = o.n || 8, b = o.b || 2;
  const W = 640, H = 280, M = 26, f = t => .62 * Math.sin(2 * Math.PI * t) + .3 * Math.sin(6 * Math.PI * t + .6);
  const X = t => M + t * (W - 2 * M), Y = v => H / 2 - v * (H / 2 - M);
  const choix = (id, lib, liste, v) => `<div class="knn-ligne" role="group" aria-label="${lib}"><span>${lib} :</span>${liste.map(x => `<button data-${id}="${x}" aria-pressed="${x === v}">${x}</button>`).join("")}</div>`;
  z.innerHTML = `<div class="gen numerisation"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Signal sonore d'une seconde, échantillonné et quantifié"></svg>
    ${choix("n", "Échantillons par seconde", N, n)}${choix("b", "Bits par échantillon", B, b)}<p class="cod-res" aria-live="polite"></p></div>`;
  const maj = () => {
    const niv = 2 ** b, q = v => { const k = Math.min(niv - 1, Math.max(0, Math.round((v + 1) / 2 * (niv - 1)))); return k / (niv - 1) * 2 - 1; };
    let s = `<line class="axe" x1="${M}" y1="${H / 2}" x2="${W - M}" y2="${H / 2}"/>`;
    for (let k = 0; k < niv && niv <= 16; k++) { const v = k / (niv - 1) * 2 - 1; s += `<line class="niveau" x1="${M}" y1="${Y(v)}" x2="${W - M}" y2="${Y(v)}"/>`; }
    let d = ""; for (let i = 0; i <= 200; i++) { const t = i / 200; d += `${i ? "L" : "M"}${X(t).toFixed(1)},${Y(f(t)).toFixed(1)}`; }
    s += `<path class="original" d="${d}"/>`;
    let esc = "", pts = "";
    for (let i = 0; i < n; i++) { const t = i / n, v = q(f(t)); esc += `${i ? "L" : "M"}${X(t).toFixed(1)},${Y(v).toFixed(1)}L${X((i + 1) / n).toFixed(1)},${Y(v).toFixed(1)}`; pts += `<circle class="ech" cx="${X(t)}" cy="${Y(v)}" r="4.5"/>`; }
    s += `<path class="numerique" d="${esc}"/>${pts}`;
    $("svg", z).innerHTML = s;
    $(".cod-res", z).innerHTML = `${n} échantillons × ${b} bit${b > 1 ? "s" : ""} = <strong>${n * b} bits</strong> pour une seconde de son. Chaque mesure est arrondie à l'un des ${niv} niveaux possibles.`;
  };
  z.addEventListener("click", ev => { const t = ev.target.closest("button"); if (!t) return; if (t.dataset.n) { n = +t.dataset.n; $$("[data-n]", z).forEach(x => x.setAttribute("aria-pressed", x === t)); } if (t.dataset.b) { b = +t.dataset.b; $$("[data-b]", z).forEach(x => x.setAttribute("aria-pressed", x === t)); } maj(); });
  maj();
  return { reveler() {} };
}

/* Table de données : filtrer (une ou deux conditions) et trier. e.table = { champs, lignes } ; un champ est numérique si toutes ses valeurs sont des nombres. */
function widgetTable(z, e) {
  const o = e.table, C = o.champs, num = C.map((_, j) => o.lignes.every(l => typeof l[j] === "number"));
  const ops = j => num[j] ? ["=", "≠", ">", "≥", "<", "≤"] : ["=", "≠", "contient"];
  let filtres = [], tri = null;
  z.innerHTML = `<div class="gen table-w"><div class="tw-cmd">
      <div class="knn-ligne"><strong>Filtrer :</strong><select id="tw-c" aria-label="Descripteur">${C.map((c, j) => `<option value="${j}">${h(c)}</option>`).join("")}</select><select id="tw-o" aria-label="Condition"></select><input id="tw-v" type="text" aria-label="Valeur" autocomplete="off"><button id="tw-plus">Ajouter</button></div>
      <div class="knn-ligne"><strong>Trier par :</strong><select id="tw-t" aria-label="Descripteur de tri"><option value="">aucun tri</option>${C.map((c, j) => `<option value="${j}">${h(c)}</option>`).join("")}</select><select id="tw-s" aria-label="Ordre"><option value="1">croissant</option><option value="-1">décroissant</option></select></div>
      <ul class="tw-filtres"></ul></div>
    <p class="cod-res" aria-live="polite"></p><div class="defile"><table class="donnees large tw-table"><thead><tr>${C.map(c => `<th>${h(c)}</th>`).join("")}</tr></thead><tbody></tbody></table></div></div>`;
  const majOps = () => { const j = +$("#tw-c", z).value; $("#tw-o", z).innerHTML = ops(j).map(x => `<option>${x}</option>`).join(""); $("#tw-v", z).inputMode = num[j] ? "decimal" : "text"; };
  const garde = (l, f) => { const a = l[f.c], v = f.v; if (num[f.c]) { const x = parseFloat(String(v).replace(",", ".")); return { "=": a === x, "≠": a !== x, ">": a > x, "≥": a >= x, "<": a < x, "≤": a <= x }[f.o]; } const A = String(a).toLowerCase(), V = String(v).toLowerCase().trim(); return f.o === "contient" ? A.includes(V) : f.o === "=" ? A === V : A !== V; };
  const maj = () => {
    let L = o.lignes.filter(l => filtres.every(f => garde(l, f)));
    if (tri) L = [...L].sort((a, b) => (a[tri.c] < b[tri.c] ? -1 : a[tri.c] > b[tri.c] ? 1 : 0) * tri.s);
    $("tbody", z).innerHTML = L.map(l => `<tr>${l.map(v => `<td>${h(String(v).replace(".", ","))}</td>`).join("")}</tr>`).join("");
    $(".tw-filtres", z).innerHTML = filtres.map((f, k) => `<li>${h(C[f.c])} ${h(f.o)} ${h(f.v)} <button data-suppr="${k}" aria-label="Retirer ce filtre">×</button></li>`).join("");
    $(".cod-res", z).textContent = `${L.length} enregistrement${L.length > 1 ? "s" : ""} sur ${o.lignes.length}${filtres.length ? " correspondent aux filtres" : ""}.`;
  };
  $("#tw-c", z).onchange = majOps;
  $("#tw-plus", z).onclick = () => { const v = $("#tw-v", z).value.trim(); if (!v) return $("#tw-v", z).focus(); if (filtres.length >= 3) filtres.shift(); filtres.push({ c: +$("#tw-c", z).value, o: $("#tw-o", z).value, v }); $("#tw-v", z).value = ""; maj(); };
  $("#tw-v", z).addEventListener("keydown", ev => { if (ev.key === "Enter") $("#tw-plus", z).click(); });
  $("#tw-t", z).onchange = $("#tw-s", z).onchange = () => { const c = $("#tw-t", z).value; tri = c === "" ? null : { c: +c, s: +$("#tw-s", z).value }; maj(); };
  z.addEventListener("click", ev => { const b = ev.target.closest("[data-suppr]"); if (b) { filtres.splice(+b.dataset.suppr, 1); maj(); } });
  majOps(); maj();
  return { reveler() {} };
}

/* Widget « reco » : deux règles de recommandation.
   e.reco = { contenus: [[nom, genre], ...], utilisateurs: [[nom, [indices aimés]], ...], depart: [indices aimés par l'élève] }
   Règle 1 (goûts proches) : contenus aimés par l'utilisateur ou les utilisateurs qui ont le plus de contenus aimés en commun.
   Règle 2 (contenus similaires) : contenus non aimés dont le genre est celui d'au moins un contenu aimé. */
function widgetReco(z, e) {
  const o = e.reco, C = o.contenus, U = o.utilisateurs, moi = new Set(o.depart || []);
  z.innerHTML = `<div class="gen reco"><p class="reco-aide">Clique sur les cœurs de ta ligne pour indiquer ce que tu aimes.</p>
    <div class="defile"><table class="donnees reco-t"><thead><tr><th>Utilisateur</th>${C.map(c => `<th><span>${h(c[0])}</span><small>${h(c[1])}</small></th>`).join("")}<th>En commun avec toi</th></tr></thead><tbody></tbody></table></div>
    <div class="reco-regles"><div class="reco-r"><h3>Règle 1 : utilisateurs aux goûts proches</h3><div id="reco-1" aria-live="polite"></div></div><div class="reco-r"><h3>Règle 2 : contenus similaires</h3><div id="reco-2" aria-live="polite"></div></div></div></div>`;
  const maj = () => {
    const com = U.map(u => u[1].filter(k => moi.has(k)).length), max = Math.max(...com);
    const proches = moi.size && max > 0 ? U.filter((_, j) => com[j] === max) : [];
    $("tbody", z).innerHTML = `<tr class="moi"><th scope="row">Toi</th>${C.map((c, k) => `<td><button class="coeur" data-c="${k}" aria-pressed="${moi.has(k)}" aria-label="${moi.has(k) ? "Retirer" : "Aimer"} : ${h(c[0])}">${moi.has(k) ? "♥" : "♡"}</button></td>`).join("")}<td>—</td></tr>` +
      U.map((u, j) => `<tr class="${proches.includes(u) ? "proche" : ""}"><th scope="row">${h(u[0])}</th>${C.map((_, k) => `<td>${u[1].includes(k) ? `<span class="aime${moi.has(k) ? " commun" : ""}">♥</span>` : ""}</td>`).join("")}<td>${com[j]}</td></tr>`).join("");
    const liste = ks => ks.length ? `<ul>${ks.map(k => `<li>${h(C[k][0])} <small>(${h(C[k][1])})</small></li>`).join("")}</ul>` : `<p class="muet">Aucune recommandation.</p>`;
    if (!moi.size) { $("#reco-1", z).innerHTML = $("#reco-2", z).innerHTML = `<p class="muet">Aime au moins un contenu.</p>`; return; }
    const r1 = [...new Set(proches.flatMap(u => u[1]))].filter(k => !moi.has(k)).sort((a, b) => a - b);
    const genres = new Set([...moi].map(k => C[k][1]));
    const r2 = C.map((c, k) => k).filter(k => !moi.has(k) && genres.has(C[k][1]));
    $("#reco-1", z).innerHTML = (proches.length ? `<p>Goûts les plus proches : <strong>${proches.map(u => h(u[0])).join(", ")}</strong> (${max} contenu${max > 1 ? "s" : ""} en commun).</p>` : `<p>Personne n'a de contenu en commun avec toi.</p>`) + liste(r1);
    $("#reco-2", z).innerHTML = `<p>Genre${genres.size > 1 ? "s" : ""} que tu aimes : <strong>${[...genres].map(h).join(", ")}</strong>.</p>` + liste(r2);
  };
  z.addEventListener("click", ev => { const b = ev.target.closest("[data-c]"); if (!b) return; const k = +b.dataset.c; moi.has(k) ? moi.delete(k) : moi.add(k); maj(); $(`[data-c="${k}"]`, z).focus(); });
  maj();
  return { reveler() {} };
}

/* Widget « mdp » : nombre de combinaisons d'un mot de passe choisi au hasard et temps pour toutes les essayer.
   e.mdp = { depart: "texte", essais: 1e10 } (essais par seconde). */
function widgetMdp(z, e) {
  const o = e.mdp || {}, V = o.essais || 1e10;
  const COURANTS = ["123456", "123456789", "azerty", "password", "motdepasse", "qwerty", "soleil", "bonjour", "doudou", "loulou", "marseille", "chouchou", "000000", "111111", "azertyuiop"];
  z.innerHTML = `<div class="gen mdp"><label for="mdp-t"><strong>Exemple de mot de passe :</strong></label> <input id="mdp-t" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" value="${h(o.depart || "")}">
    <p class="muet">N'écris jamais ici un vrai mot de passe.</p><div class="mdp-res" aria-live="polite"></div></div>`;
  const sci = x => { if (x < 1e6) return Math.round(x).toLocaleString("fr-FR"); let k = Math.floor(Math.log10(x)), mm = Math.round(x / 10 ** k * 10) / 10; if (mm === 10) { k++; mm = 1; } return mm === 1 ? `10<sup>${k}</sup>` : `${fr1(mm)} × 10<sup>${k}</sup>`; };
  const duree = s => { if (s < 1) return "moins d'une seconde"; const U = [["seconde", 1], ["minute", 60], ["heure", 3600], ["jour", 86400], ["an", 31557600]]; let [n, d] = U[0]; for (const u of U) if (s >= u[1]) [n, d] = u; const q = s / d; if (n === "an" && q >= 1e6) return `${sci(q)} ans`; const r = q < 10 ? Math.round(q * 10) / 10 : Math.round(q); return `environ ${fr1(r).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} ${n}${r >= 2 && n !== "an" ? "s" : r >= 2 ? "s" : ""}`; };
  const maj = () => {
    const t = $("#mdp-t", z).value, L = [...t].length;
    const fam = [[/[a-z]/, 26, "minuscules"], [/[A-Z]/, 26, "majuscules"], [/[0-9]/, 10, "chiffres"], [/[^a-zA-Z0-9]/, 33, "autres caractères"]].filter(f => f[0].test(t));
    const N = fam.reduce((a, f) => a + f[1], 0);
    if (!L) { $(".mdp-res", z).innerHTML = `<p>Tape un exemple.</p>`; return; }
    const C = N ** L, S = C / V;
    $(".mdp-res", z).innerHTML = `<table class="donnees"><tbody><tr><th>Longueur</th><td>${L} caractère${L > 1 ? "s" : ""}</td></tr><tr><th>Caractères possibles</th><td>${N} (${fam.map(f => `${f[2]} : ${f[1]}`).join(", ")})</td></tr><tr><th>Combinaisons</th><td>${N}<sup>${L}</sup> ≈ ${sci(C)}</td></tr><tr><th>Temps pour tout essayer</th><td><strong>${duree(S)}</strong></td></tr></tbody></table>
      <p class="mdp-note">À ${sci(V)} essais par seconde : c'est possible avec une carte graphique, si un site mal protégé s'est fait voler ses mots de passe. Un site bien protégé ralentit énormément ces essais. ${COURANTS.includes(t.toLowerCase()) ? `<strong>Attention :</strong> ce mot de passe figure dans toutes les listes de mots de passe courants : il est trouvé instantanément, sans tout essayer.` : "Ce calcul suppose des caractères choisis au hasard : un mot du dictionnaire, un prénom ou une date sont trouvés bien plus vite."}</p>`;
  };
  $("#mdp-t", z).addEventListener("input", maj); maj();
  return { reveler() {} };
}

/* Modèle de débruitage minuscule : le haut et le bas de l'image sont traités séparément. À chaque étape, chaque moitié
   est comparée aux images d'entraînement ; leur moyenne, pondérée par la vraisemblance, donne l'image estimée, et l'on retire une part du bruit. */
function widgetDebruitage(z, e) {
  const o = e.debruitage, L = 16, S0 = 14, S1 = .06;
  const rvb = c => [1, 3, 5].map(k => parseInt(o.couleurs[c].slice(k, k + 2), 16) / 255);
  const M = [o.hauts, o.bas].map(l => l.map(x => x.im.flatMap(r => [...r].flatMap(rvb))));
  const moy = M.map(l => l[0].map((_, k) => l.reduce((a, v) => a + v[k], 0) / l.length));
  const sigma = k => k >= o.etapes ? 0 : S0 * Math.pow(S1 / S0, Math.pow(k / (o.etapes - 1), .65));
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  let k = 0, d = 0, X = [], P = [], histo = [], nb = 0;
  z.innerHTML = `<div class="gen debruit">
    <p class="gen-titre">Les trois images d'entraînement</p><div class="deb-vignettes">${o.entrainement.map(([a, b]) => `<figure><canvas width="${L}" height="${L}" role="img" aria-label="Image d'entraînement : ${h(o.hauts[a].nom)} et ${h(o.bas[b].nom)}"></canvas><figcaption>${h(o.hauts[a].nom)}, ${h(o.bas[b].nom)}</figcaption></figure>`).join("")}</div>
    <div class="knn-ligne" role="group" aria-label="Demande"><span>Demande :</span>${o.demandes.map((x, j) => `<button data-d="${j}" aria-pressed="${j === 0}">${h(x.nom)}</button>`).join("")}</div>
    <div class="deb-corps"><canvas class="deb-image" width="${L}" height="${L}" role="img"></canvas>
      <div><p class="gen-titre deb-etape" aria-live="polite"></p><p class="muet deb-aide">À quoi ressemble cette image, d'après le modèle ?</p><div class="deb-parts"></div></div></div>
    <div class="actions"><button class="btn petit" id="deb-un">Étape suivante</button><button class="btn petit secondaire" id="deb-tout">Aller jusqu'au bout</button><button class="btn lien" id="deb-raz">Nouveau bruit</button></div>
    <p class="gen-titre">Images produites</p><ol class="gen-histo" aria-label="Images produites" reversed></ol></div>`;
  const peindre = (c, moities) => { const g = c.getContext("2d"), im = g.createImageData(L, L); let p = 0; moities.forEach(m => { for (let i = 0; i < m.length; i += 3) { for (let j = 0; j < 3; j++) im.data[p++] = 255 * Math.max(0, Math.min(1, m[i + j])); im.data[p++] = 255; } }); g.putImageData(im, 0, 0); };
  $$(".deb-vignettes canvas", z).forEach((c, j) => peindre(c, [M[0][o.entrainement[j][0]], M[1][o.entrainement[j][1]]]));
  const poids = (x, l, s, impose) => { if (impose >= 0) return l.map((_, j) => j === impose ? 1 : 0); const q = l.map(m => -m.reduce((a, v, i) => a + (x[i] - v) ** 2, 0) / (2 * s * s)), mx = Math.max(...q), w = q.map(v => Math.exp(v - mx)), t = w.reduce((a, v) => a + v, 0); return w.map(v => v / t); };
  const estimer = () => { const x = o.demandes[d], s = sigma(Math.min(k, o.etapes - 1)); P = [poids(X[0], M[0], s, x.haut), poids(X[1], M[1], s, x.bas)]; };
  const noms = () => [o.hauts, o.bas].map((l, a) => P[a].indexOf(Math.max(...P[a])));
  const maj = () => {
    const s = sigma(k), f = Math.sqrt(1 + (s / .3) ** 2), fini = k >= o.etapes, [a, b] = noms(), c = $(".deb-image", z);
    peindre(c, X.map(m => m.map(v => .5 + (v - .5) / f)));
    c.setAttribute("aria-label", fini ? `Image produite : ${o.hauts[a].nom} et ${o.bas[b].nom}` : k ? "Image encore bruitée" : "Image de bruit : pixels au hasard");
    $(".deb-etape", z).textContent = k ? fini ? "Image terminée" : `Étape ${k} sur ${o.etapes}` : "Départ : du bruit seul";
    $(".deb-parts", z).innerHTML = [["En haut", o.hauts], ["En bas", o.bas]].map(([t, l], m) => `<p class="deb-t">${t}</p><ul>${l.map((x, j) => { const v = Math.round(100 * P[m][j]); return `<li><span>${h(x.nom)}</span><span class="deb-barre"><i style="width:${v}%"></i></span><span class="deb-v">${v} %</span></li>`; }).join("")}</ul>`).join("");
    $("#deb-un", z).disabled = $("#deb-tout", z).disabled = fini;
    $(".gen-histo", z).start = nb; $(".gen-histo", z).innerHTML = histo.map(x => `<li>${h(x)}</li>`).join("");
  };
  const avancer = () => {
    if (k >= o.etapes) return false;
    const s = sigma(k), s2 = sigma(k + 1); estimer();
    X = X.map((x, m) => { const D = x.map((_, i) => M[m].reduce((a, v, j) => a + P[m][j] * v[i], 0)); return x.map((v, i) => D[i] + s2 / s * (v - D[i])); });
    k++; estimer();
    if (k === o.etapes) { const [a, b] = noms(), vu = o.entrainement.some(t => t[0] === a && t[1] === b); nb++; histo.unshift(`${o.hauts[a].nom}, ${o.bas[b].nom} (${vu ? "image d'entraînement" : "absente de l'entraînement"})`); histo = histo.slice(0, 8); }
    return k < o.etapes;
  };
  const raz = () => { k = 0; X = moy.map(m => m.map(v => v + S0 * gauss())); estimer(); maj(); };
  $("#deb-un", z).onclick = () => { avancer(); maj(); };
  $("#deb-tout", z).onclick = () => { while (avancer()); maj(); };
  $("#deb-raz", z).onclick = raz;
  $$("[data-d]", z).forEach(b => b.onclick = () => { d = +b.dataset.d; $$("[data-d]", z).forEach(x => x.setAttribute("aria-pressed", x === b)); raz(); });
  raz();
  return { reveler() {} };
}

/* Enquête : des publications, et des outils de vérification dont les résultats s'accumulent. */
function widgetEnquete(z, e) {
  const o = e.enquete, vus = o.dossiers.map(() => new Set()); let n = 0;
  z.innerHTML = `<div class="gen enquete"><div class="knn-ligne" role="group" aria-label="Publication">${o.dossiers.map((x, k) => `<button data-n="${k}" aria-pressed="${k === 0}">${k + 1}. ${h(x.nom)}</button>`).join("")}</div>
    <div class="enq-pub"></div><div class="knn-ligne" role="group" aria-label="Outils">${o.outils.map((x, k) => `<button data-o="${k}">${h(x)}</button>`).join("")}</div><dl class="enq-res" aria-live="polite"></dl></div>`;
  const maj = () => {
    const x = o.dossiers[n];
    $(".enq-pub", z).innerHTML = `<p class="enq-aut">${h(x.auteur)}</p><p class="enq-txt">${h(x.texte)}</p><svg viewBox="0 0 320 180" role="img" aria-label="${h(x.alt)}">${x.image}</svg>`;
    $(".enq-res", z).innerHTML = o.outils.map((t, k) => vus[n].has(k) ? `<dt>${h(t)}</dt><dd>${h(x.trouve[k])}</dd>` : "").join("") || `<dd class="muet">Choisis un outil.</dd>`;
    $$("[data-n]", z).forEach((b, k) => b.setAttribute("aria-pressed", k === n)); $$("[data-o]", z).forEach((b, k) => b.setAttribute("aria-pressed", vus[n].has(k)));
  };
  z.addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; if (b.dataset.n) n = +b.dataset.n; if (b.dataset.o) vus[n].add(+b.dataset.o); maj(); });
  maj();
  return { reveler() {} };
}

/* Étape « neurone » : régler deux poids et un seuil pour classer des exemples à deux descripteurs. */
function etapeNeurone(z, c, i, e) {
  const D = e.donnees, R = repere(D), w = e.w.slice(); let seuil = e.seuil, rates = 0, fini = false;
  const curseur = (id, lib, val, mn, mx, pas) => `<div class="neu-ligne"><label for="${id}">${lib}</label><input type="range" id="${id}" min="${mn}" max="${mx}" step="${pas}" value="${val}"><output for="${id}">${fr1(val)}</output></div>`;
  z.innerHTML = `<h1>${h(e.titre)}</h1>${e.intro ? `<p class="prose question">${h(e.intro)}</p>` : ""}<p class="quiz-txt">${h(e.consigne)}</p>
    <div class="knn neurone2d"><svg viewBox="0 0 ${R.W} ${R.H}" role="img" aria-label="Repère : ${h(D.descripteurs[0])} en abscisse, ${h(D.descripteurs[1])} en ordonnée ; la zone colorée correspond à la sortie 1"></svg>
    <div class="knn-cmd">${legendeDonnees(D, false)}
      ${curseur("n-w0", `Poids w<sub>1</sub> (${h(D.descripteurs[0])})`, w[0], e.min, e.max, e.pas)}${curseur("n-w1", `Poids w<sub>2</sub> (${h(D.descripteurs[1])})`, w[1], e.min, e.max, e.pas)}${curseur("n-s", "Seuil", seuil, e.smin, e.smax, e.spas)}
      <p class="neu-regle">s = w<sub>1</sub> × ${h(D.descripteurs[0])} + w<sub>2</sub> × ${h(D.descripteurs[1])} ; sortie 1 (${h(D.etiquettes[0])}) si s &gt; seuil, sortie 0 (${h(D.etiquettes[1])}) sinon.</p>
      <div class="knn-res" aria-live="polite"></div></div></div>
    <div class="actions"><button class="btn" id="ok">Valider ce réglage</button></div><div class="retour-qcm" aria-live="polite"></div>`;
  const somme = p => w[0] * p[0] + w[1] * p[1];
  const dessiner = () => {
    const fautes = D.entrainement.map((p, k) => ((somme(p) > seuil ? 0 : 1) !== p[2] ? k : -1)).filter(k => k >= 0);
    let zones = "";
    const coins = [[0, 0], [R.M, 0], [R.M, R.M], [0, R.M]], ecart = p => somme(p) - seuil, poly = [];   // le carré, coupé par la droite s = seuil
    coins.forEach((p, k) => { const q = coins[(k + 1) % 4], a = ecart(p), b = ecart(q); if (a > 0) poly.push(p); if ((a > 0) !== (b > 0)) poly.push([0, 1].map(j => p[j] + a / (a - b) * (q[j] - p[j]))); });
    if (poly.length > 2) zones = `<polygon class="zone-pos" points="${poly.map(p => `${R.X(p[0])},${R.Y(p[1])}`).join(" ")}"/>`;
    $("svg", z).innerHTML = zones + R.fond + R.axes + R.points(D.entrainement, false, fautes);
    $(".knn-res", z).innerHTML = `<strong>${fautes.length} erreur${fautes.length > 1 ? "s" : ""}</strong> sur ${D.entrainement.length} exemples.` + (fautes.length ? `<br>Mal classés : ${fautes.slice(0, 4).map(k => { const p = D.entrainement[k]; return `(${p[0]} ; ${p[1]}), s = ${fr1(somme(p))}`; }).join(" ; ")}${fautes.length > 4 ? "…" : ""}` : "");
    return fautes.length;
  };
  z.addEventListener("input", ev => { const t = ev.target; if (t.type !== "range" || fini) return; if (t.id === "n-s") seuil = +t.value; else w[+t.id.slice(3)] = +t.value; t.nextElementSibling.textContent = fr1(+t.value); $(".retour-qcm", z).textContent = ""; dessiner(); });
  $("#ok", z).onclick = () => {
    if (fini) return;
    const n = dessiner();
    if (n > e.maxErreurs) { rates++; $(".retour-qcm", z).textContent = `Encore ${n} erreur${n > 1 ? "s" : ""} : il en faut au plus ${e.maxErreurs}. Les exemples mal classés sont entourés en rouge.`; return; }
    fini = true; $$("input", z).forEach(x => x.disabled = true); $("#ok", z).disabled = true; $(".retour-qcm", z).textContent = "";
    bandeauSucces(z, c, i, rates === 0 ? 3 : rates <= 2 ? 2 : 1, e.expl);
  };
  dessiner();
}

/* Lien vers le prolongement en Python sur Mue (version 2027 : SUR_MUE dans contenu.js). */
function surMue(c) {
  const m = typeof SUR_MUE !== "undefined" && SUR_MUE[c.id];
  return m ? `<aside class="sur-mue"><p class="sur-mue-titre">À programmer sur Mue</p><p>${h(m[1])}</p><p class="muet">Facultatif. À faire si tu connais déjà les fonctions et les boucles en Python.</p>
    <a href="https://stexsnt.github.io/python-lycee/#/c/${m[0]}" target="_blank" rel="noopener">Ouvrir l'exercice sur Mue</a></aside>` : "";
}

function vueFin(c, parc) {
  const a = avancement(c), s = etoilesChap(c);
  const tous = PARCOURS.flatMap(p => p.chapitres).filter(dispo), suite = tous[tous.indexOf(c) + 1];
  app().innerHTML = `${filChapitre(c)}
  <article class="etape bilan">
    ${a.fini ? `<h1>Chapitre terminé : un neurone de plus s'allume.</h1><p class="bilan-etoiles">${s.n} / ${s.max} <span class="etoiles">★</span></p><p class="prose">${s.n === s.max ? "Toutes les étoiles : rien à redire." : "Pour gagner les étoiles manquantes, refais les étapes concernées un autre jour, de mémoire et du premier coup."}</p>`
      : `<h1>Il reste ${a.n - a.f} étape${a.n - a.f > 1 ? "s" : ""} dans ce chapitre.</h1>`}
    <ol class="recap">${c.etapes.map((e, i) => { const f = S.faits[idEtape(c, i)]; return `<li class="${f ? "fait" : ""}"><a href="#/c/${c.id}/${i}">${h(e.titre || NOMS_ETAPES[e.t])}</a>${f ? (e.t === "lecon" ? `<span class="muet">lue</span>` : etoilesHtml(f.e)) : `<span class="muet">à faire</span>`}</li>`; }).join("")}</ol>
    ${surMue(c)}
    <div class="actions fin">${a.fini && suite ? `<a class="btn" href="#/c/${suite.id}/0">Chapitre suivant : ${h(suite.titre)}</a>` : !a.fini ? `<a class="btn" href="#/c/${c.id}/${premierAFaire(c)}">Reprendre le chapitre</a>` : ""}<a class="btn secondaire" href="#/">Retour au parcours</a></div>
  </article>`;
}

function vueBac() {
  app().innerHTML = `<section class="page bac"><h1>Bac à sable</h1><p class="prose">Un espace libre pour tester une idée, vérifier un calcul ou préparer un exercice de maths. Ton programme est conservé d'une visite à l'autre.</p>
  <div class="ed-hote"></div><div class="actions"><button class="btn" id="run">Exécuter</button><button class="btn secondaire" id="pap">Pas à pas</button><button class="btn secondaire" id="dl">Télécharger le fichier .py</button><button class="btn lien" id="vider">Tout effacer</button></div><div class="cons"><p class="muet">Le résultat s'affichera ici. Raccourci : Ctrl + Entrée.</p></div></section>`;
  const cons = $(".cons"), ed = editeur(S.bac.code, { min: 14, onChange: v => { S.bac.code = v; sauver(); }, onRun: () => go() });
  $(".ed-hote").appendChild(ed.el);
  const go = async () => { S.bac.runs++; verifierBadges(); sauver(); await executerInteractif(ed.valeur(), cons); };
  $("#run").onclick = go;
  $("#pap").onclick = () => { S.bac.runs++; verifierBadges(); sauver(); return pasAPas(ed.valeur(), cons); };
  $("#vider").onclick = () => { ed.fixer(""); ed.focus(); };
  $("#dl").onclick = () => telecharger("programme.py", ed.valeur(), "text/x-python");
}
function telecharger(nom, contenu, type) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([contenu], { type })); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function bilanTexte() {
  const nv = niveau(S.xp);
  return [`Bilan Synapse de ${S.pseudo || "(sans pseudo)"} au ${new Date().toLocaleDateString("fr-FR")}`, `Niveau ${nv.nom}, ${S.xp} XP, série de ${S.serie.n} jour(s)`,
    ...PARCOURS.flatMap(p => [`${p.titre}`, ...p.chapitres.filter(dispo).map(c => { const a = avancement(c), s = etoilesChap(c); return `  ${c.titre} : ${a.f}/${a.n} étapes, ${s.n}/${s.max} étoiles`; })]),
  ].join("\n");
}
function vueProfil() {
  const nv = niveau(S.xp), nbExos = Object.keys(S.faits).length, total = TOUS.reduce((a, c) => a + c.etapes.length, 0);
  app().innerHTML = `<section class="page profil"><h1>Profil</h1>
  <div class="profil-haut">
    <div class="mue"><p class="mue-nom">${h(nv.nom)}</p><p>${S.xp} XP${nv.max ? `, prochain niveau à ${nv.max} XP (${h(NIVEAUX[nv.i + 1][1])})` : ", niveau maximal atteint"}</p><div class="jauge grand"><i style="width:${nv.max ? Math.round(100 * (S.xp - nv.min) / (nv.max - nv.min)) : 100}%"></i></div>
    <ol class="mues">${NIVEAUX.map((n, k) => `<li class="${k <= nv.i ? "fait" : ""}">${h(n[1])}</li>`).join("")}</ol></div>
    <dl class="chiffres"><div><dt>Étapes validées</dt><dd>${nbExos} / ${total}</dd></div><div><dt>Jours d'affilée</dt><dd>${S.serie.n}</dd></div><div><dt>Badges</dt><dd>${Object.keys(S.badges).length} / ${BADGES.length}</dd></div></dl>
  </div>
  <h2>Badges</h2>
  <ul class="badges">${BADGES.map(b => `<li class="${S.badges[b.id] ? "obtenu" : ""}"><span class="ecusson" aria-hidden="true"></span><div><strong>${h(b.nom)}</strong><span>${h(b.desc)}</span>${S.badges[b.id] ? "" : `<span class="sr">(pas encore obtenu)</span>`}</div></li>`).join("")}</ul>
  <h2>Mes informations</h2>
  <p class="prose">Ta progression est enregistrée uniquement dans ce navigateur. Rien n'est envoyé sur Internet. Pour changer d'appareil ou la montrer à ton professeur, utilise les boutons ci-dessous.</p>
  <label for="pseudo">Prénom et initiale du nom (nécessaire pour le code destiné au professeur)</label><input id="pseudo" type="text" maxlength="30" value="${h(S.pseudo)}" autocomplete="off">
  <label for="classe">Classe, écrite comme ton professeur l'a indiquée (par exemple 2DE4)</label><input id="classe" type="text" maxlength="12" value="${h(S.classe || "")}" autocomplete="off">
  <div class="actions"><button class="btn" id="codeprof">Code pour mon professeur</button><button class="btn secondaire" id="bilan">Copier mon bilan</button><button class="btn secondaire" id="exp">Sauvegarder ma progression</button><label class="btn secondaire" for="imp">Restaurer une sauvegarde</label><input type="file" id="imp" accept="application/json,.json" class="sr"><button class="btn lien danger" id="raz">Tout effacer</button></div>
  <textarea id="bilan-txt" class="reponse large" rows="8" readonly hidden aria-label="Texte à copier"></textarea></section>`;
  $("#pseudo").oninput = ev => { S.pseudo = ev.target.value.trim(); sauver(); };
  $("#classe").oninput = ev => { S.classe = normClasse(ev.target.value); sauver(); };
  $("#classe").onchange = ev => { ev.target.value = S.classe || ""; };
  $("#codeprof").onclick = async () => {
    if (!S.pseudo) { toast("Indique d'abord ton prénom dans le champ ci-dessus.", "erreur"); return $("#pseudo").focus(); }
    const t = $("#bilan-txt"); t.hidden = false; t.value = `${S.pseudo} : ${coderBilan(S, aujourdhui())}`;
    try { await navigator.clipboard.writeText(t.value); toast("Code copié : colle-le dans ton message au professeur"); } catch (e) { t.select(); }
  };
  $("#bilan").onclick = async () => { const t = $("#bilan-txt"); t.hidden = false; t.value = bilanTexte(); try { await navigator.clipboard.writeText(t.value); toast("Bilan copié"); } catch (e) { t.select(); } };
  $("#exp").onclick = () => telecharger(`synapse-${S.pseudo || "progression"}.json`, JSON.stringify(S), "application/json");
  $("#imp").onchange = async ev => {
    try { const d = JSON.parse(await ev.target.files[0].text()); if (typeof d.xp !== "number" || !d.faits) throw 0; S = Object.assign(etatVide(), d); sauver(); majEntete(); appliquerTheme(); vueProfil(); toast("Progression restaurée"); }
    catch (e) { toast("Ce fichier n'est pas une sauvegarde Synapse valide.", "erreur"); }
  };
  $("#raz").onclick = ev => {
    const b = ev.currentTarget;
    if (b.dataset.sur) { S = etatVide(); sauver(); majEntete(); vueProfil(); toast("Progression effacée"); }
    else { b.dataset.sur = 1; b.textContent = "Confirmer l'effacement définitif"; }
  };
}

/* ---------- Routage ---------- */
/* ---------- Lexique et fiches de révision ----------
   Répétition espacée à cinq boîtes : une fiche sue monte d'une boîte et revient plus tard, une fiche ratée repart de zéro.
   Les fiches d'un chapitre s'ouvrent dès que l'élève y a validé une étape. */
const DELAIS = [0, 1, 3, 7, 14], XP_FICHE = 2, XP_FICHES_JOUR = 20, TAILLE_SEANCE = 12;
const sansAccent = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const chapOuvert = n => { const c = TOUS.find(x => x.num === n); return !!c && c.etapes.some((e, i) => S.faits[idEtape(c, i)]); };
const fichesOuvertes = () => LEXIQUE.filter(f => chapOuvert(f.c));
const fichesDues = () => fichesOuvertes().filter(f => { const r = S.fiches[f.t]; return !r || r.j <= aujourdhui(); });
const jourCourt = j => j.slice(8, 10) + "/" + j.slice(5, 7);
let seance = null;

function vueLexique() {
  const ouvertes = fichesOuvertes(), dues = fichesDues().length, acquises = ouvertes.filter(f => (S.fiches[f.t] || {}).b >= 3).length;
  const prochaine = ouvertes.map(f => (S.fiches[f.t] || {}).j).filter(j => j && j > aujourdhui()).sort()[0];
  const revision = !ouvertes.length ? `<p>Les fiches de révision s'ouvrent chapitre par chapitre : valide une première étape dans un chapitre pour débloquer ses fiches.</p><a class="btn" href="#/">Aller au parcours</a>`
    : dues ? `<p><strong>${dues} fiche${dues > 1 ? "s" : ""} à réviser</strong> aujourd'hui. ${acquises} acquise${acquises > 1 ? "s" : ""} sur ${ouvertes.length} débloquées.</p><a class="btn" href="#/fiches">Réviser mes fiches</a>`
    : `<p><strong>Tout est à jour.</strong> ${acquises} fiche${acquises > 1 ? "s" : ""} acquise${acquises > 1 ? "s" : ""} sur ${ouvertes.length} débloquées${prochaine ? `. Prochaine révision le ${jourCourt(prochaine)}` : ""}.</p><a class="btn secondaire" href="#/fiches/libre">M'entraîner quand même</a>`;
  app().innerHTML = `<section class="page lexique"><h1>Lexique</h1>
  <div class="revision">${revision}</div>
  <div class="actions lex-filtres">
    <label class="sr" for="cherche">Chercher un terme</label><input id="cherche" type="search" placeholder="Chercher un terme ou un mot" autocomplete="off">
    <label class="sr" for="lex-chap">Chapitre</label><select id="lex-chap"><option value="">Tous les chapitres</option>${TOUS.filter(c => c.num).map(c => `<option value="${c.num}">Chapitre ${c.num} : ${h(c.titre)}</option>`).join("")}</select>
  </div>
  <p id="lex-nb" class="muet" aria-live="polite"></p>
  <dl id="lex-liste" class="termes"></dl></section>`;
  const tries = [...LEXIQUE].sort((a, b) => a.t.localeCompare(b.t, "fr"));
  const lister = () => {
    const q = sansAccent($("#cherche").value.trim()), ch = +$("#lex-chap").value;
    const l = tries.filter(f => (!ch || f.c === ch) && (!q || sansAccent(f.t + " " + f.d).includes(q)));
    $("#lex-nb").textContent = l.length === LEXIQUE.length ? `${l.length} termes` : `${l.length} terme${l.length > 1 ? "s" : ""} sur ${LEXIQUE.length}`;
    $("#lex-liste").innerHTML = l.map(f => `<div><dt>${h(f.t)}</dt><dd>${h(f.d)} <a href="#/c/c${f.c}">Chapitre ${f.c}</a></dd></div>`).join("") || `<p class="muet">Aucun terme ne correspond.</p>`;
  };
  $("#cherche").oninput = lister; $("#lex-chap").onchange = lister; lister();
}

function vueFiches(libre) {
  const ouvertes = fichesOuvertes();
  let file;
  if (libre) file = ouvertes.map(f => [Math.random(), f]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  else file = fichesDues().sort((a, b) => ((S.fiches[a.t] || {}).j || "9") < ((S.fiches[b.t] || {}).j || "9") ? -1 : 1);
  if (!file.length) { location.hash = "#/lexique"; return; }
  seance = { file: file.slice(0, TAILLE_SEANCE), i: 0, vues: 0, sues: 0, gain: 0, libre, reprises: new Set() };
  carteFiche();
}
function carteFiche() {
  const s = seance, f = s.file[s.i];
  if (!f) return finSeance();
  const boite = (S.fiches[f.t] || { b: 0 }).b, inverse = s.libre ? s.i % 2 === 1 : boite >= 2;
  app().innerHTML = `<section class="page fiches"><h1>Fiches de révision</h1>
  <p class="muet">Fiche ${s.i + 1} sur ${s.file.length}${s.libre ? ", entraînement libre" : ""}</p>
  <div class="jauge grand"><i style="width:${Math.round(100 * s.i / s.file.length)}%"></i></div>
  <article class="fiche" aria-live="polite">
    <p class="fiche-consigne">${inverse ? "Quel terme correspond à cette définition ?" : "Que signifie ce terme ?"}</p>
    <p class="${inverse ? "fiche-def" : "fiche-terme"}">${h(inverse ? f.d : f.t)}</p>
    <div class="fiche-verso" hidden><p class="fiche-consigne">Réponse</p><p class="${inverse ? "fiche-terme" : "fiche-def"}">${h(inverse ? f.t : f.d)}</p><p class="muet">Chapitre ${f.c}</p></div>
  </article>
  <div class="actions" id="fiche-actions"><button class="btn" id="retourner">Retourner la fiche</button></div>
  <p class="muet" id="fiche-aide">Réponds dans ta tête avant de retourner la fiche : c'est l'effort de rappel qui fait retenir.</p>
  <p><a href="#/lexique">Arrêter et revenir au lexique</a></p></section>`;
  $("#retourner").onclick = () => {
    $(".fiche-verso").hidden = false; $(".fiche").classList.add("retournee"); $("#fiche-aide").textContent = "Sois honnête : une fiche ratée revient simplement plus tôt.";
    $("#fiche-actions").innerHTML = `<button class="btn secondaire" id="rate">Je ne savais pas</button><button class="btn" id="su">Je savais</button>`;
    $("#su").onclick = () => repondreFiche(true); $("#rate").onclick = () => repondreFiche(false); $("#su").focus();
  };
  $("#retourner").focus({ preventScroll: true });
}
function repondreFiche(su) {
  const s = seance, f = s.file[s.i], jour = aujourdhui(), reprise = s.reprises.has(f.t);
  if (!reprise) { s.vues++; if (su) s.sues++; }
  if (!s.libre) {
    const b = su ? (reprise ? 1 : Math.min(DELAIS.length - 1, ((S.fiches[f.t] || { b: 0 }).b || 0) + 1)) : 0;
    S.fiches[f.t] = { b, j: aujourdhui(new Date(Date.now() + DELAIS[b] * 864e5)) };
    if (su && !reprise) {
      if (S.fichesJour.j !== jour) S.fichesJour = { j: jour, xp: 0 };
      const gain = Math.min(XP_FICHE, XP_FICHES_JOUR - S.fichesJour.xp);
      if (gain > 0) { const avant = niveau(S.xp); S.xp += gain; S.fichesJour.xp += gain; s.gain += gain; const apres = niveau(S.xp); if (apres.i > avant.i) toast(`Niveau atteint : ${apres.nom}`, "niveau"); }
    }
    const hier = aujourdhui(new Date(Date.now() - 864e5));
    if (S.serie.jour !== jour) { S.serie.n = S.serie.jour === hier ? S.serie.n + 1 : 1; S.serie.jour = jour; }
    verifierBadges(); sauver(); majEntete();
  }
  if (!su && !reprise) { s.reprises.add(f.t); s.file.push(f); }   // une fiche ratée repasse une fois en fin de séance
  s.i++; carteFiche();
}
function finSeance() {
  const s = seance, restent = fichesDues().length;
  const prochaine = fichesOuvertes().map(f => (S.fiches[f.t] || {}).j).filter(j => j && j > aujourdhui()).sort()[0];
  app().innerHTML = `<section class="page fiches"><h1>Séance terminée</h1>
  <div class="succes"><div><strong>${s.sues} / ${s.vues}</strong><span class="gain">${s.libre ? "entraînement libre" : s.gain ? `+${s.gain} XP` : "plafond d'XP du jour atteint"}</span>
  <p>Tu savais ${s.sues} fiche${s.sues > 1 ? "s" : ""} sur ${s.vues}. ${s.libre ? "L'entraînement libre ne change pas le calendrier de tes fiches." : restent ? `Il reste ${restent} fiche${restent > 1 ? "s" : ""} à voir aujourd'hui.` : prochaine ? `Prochaine révision le ${jourCourt(prochaine)}.` : ""}</p></div></div>
  <div class="actions">${!s.libre && restent ? `<a class="btn" href="#/fiches" id="encore">Continuer</a>` : ""}<a class="btn secondaire" href="#/lexique">Retour au lexique</a><a class="btn secondaire" href="#/">Retour au parcours</a></div></section>`;
  seance = null;
  const e = $("#encore"); if (e) e.onclick = ev => { ev.preventDefault(); vueFiches(false); };
}

function route() {
  const m = location.hash.replace(/^#\/?/, "").split("/");
  $$("nav.principal a").forEach(a => a.removeAttribute("aria-current"));
  const onglet = m[0] === "c" ? "" : m[0] === "fiches" ? "lexique" : m[0];
  const actif = $(`nav.principal a[data-onglet="${onglet}"]`); if (actif) actif.setAttribute("aria-current", "page");
  if (m[0] === "c" && chapParId(m[1])) vueChapitre(chapParId(m[1]), m[2]);
  else if (m[0] === "bac") vueBac();
  else if (m[0] === "profil") vueProfil();
  else if (m[0] === "lexique") vueLexique();
  else if (m[0] === "fiches") vueFiches(m[1] === "libre");
  else vueAccueil();
  window.scrollTo(0, 0);
  $$("#app table").forEach(x => { if (x.scrollWidth > x.clientWidth + 1) x.tabIndex = 0; });   // un tableau qui défile doit être accessible au clavier
  const t = $("#app h1"); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); }
}

window.addEventListener("hashchange", route);
window.addEventListener("resize", () => requestAnimationFrame(dessinerSerpents));
document.addEventListener("DOMContentLoaded", () => {
  appliquerTheme(); majEntete();
  const clLien = normClasse(new URLSearchParams(location.search).get("classe"));   // lien donné par le professeur
  if (clLien) { if (!S.classe) { S.classe = clLien; sauver(); setTimeout(() => toast(`Classe enregistrée dans ton profil : ${clLien}`), 600); } history.replaceState(null, "", location.pathname + location.hash); }
  $("#btn-theme").onclick = () => { S.theme = document.documentElement.dataset.theme === "sombre" ? "clair" : "sombre"; sauver(); appliquerTheme(); };
  const afficherEtat = e => { const p = $("#etat-python"); p.dataset.etat = e; p.textContent = { repos: "Python se chargera au premier exercice de code", chargement: "Python se prépare…", pret: "Python est prêt", echec: "Python indisponible" }[e]; };
  Moteur.surEtat(afficherEtat); afficherEtat(Moteur.etat());   // Python démarre à la demande : voir Moteur.preparer
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register(CONF.sw || "sw.js").catch(() => {});
  // Typographie : espaces insécables devant « ? ! : ; » et dans les grands nombres, sauf dans le code.
  const insecables = n => {
    if (n.nodeType === 3) {
      if (!n.parentElement || n.parentElement.closest("code, pre, textarea, script, style, svg")) return;
      const t = n.data.replace(/ (?=[?!:;»%])/g, "\u00a0").replace(/« /g, "«\u00a0").replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0").replace(/(\p{L})'(?=\p{L})/gu, typeof VUES !== "undefined" ? "$1\u2019" : "$&");
      if (t !== n.data) n.data = t;
    } else if (n.nodeType === 1) n.childNodes.forEach(insecables);
  };
  new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(insecables))).observe($("#app"), { childList: true, subtree: true });
  route();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(dessinerSerpents);
});
