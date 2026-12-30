"use strict";
/* L'image de Synapse : un martin-pêcheur (dessin original, calculé par un programme) découpé en vingt morceaux, un par chapitre.
   Tant qu'un chapitre n'est pas terminé, son morceau est brouillé à la façon de sa question :
     1 données : grands pixels ; 2 algorithmes : pixels triés par luminosité ; 3 IA prédictive : rectangles d'un arbre de décision ;
     4 IA générative : bruit ; 5 réseaux : paquets perdus ou arrivés dans le désordre.
   Plus l'élève avance (p va de 0 à 1), plus le morceau est net. */
const Dessin = (() => {
  const L = 2400, H = 1120, CO = 5, LI = 4, l = L / CO, ht = H / LI;
  let source = null, pret = null;
  const charger = () => pret || (pret = new Promise((ok, non) => {
    const im = new Image(); im.onload = () => { source = im; ok(im); }; im.onerror = non;
    im.src = window.IMAGE_SYNAPSE || "img/martin-pecheur.webp";
  }));
  const hasard = g => () => { g = (g * 16807) % 2147483647; return g / 2147483647; };
  const toile = (a, b) => { const c = document.createElement("canvas"); c.width = Math.max(1, a); c.height = Math.max(1, b); return c; };
  const entre = (a, b, t) => a + (b - a) * t;
  /* réduit la zone (sx, sy, sw, sh) à n colonnes */
  function petite(z, n) {
    const m = Math.max(1, Math.round(n * z.sh / z.sw)), c = toile(n, m), x = c.getContext("2d", { willReadFrequently: true });
    x.imageSmoothingQuality = "high"; x.drawImage(source, z.sx, z.sy, z.sw, z.sh, 0, 0, n, m); return [c, x, n, m];
  }
  const poser = (x, c, d) => { x.imageSmoothingEnabled = false; x.drawImage(c, d.x, d.y, d.l, d.h); x.imageSmoothingEnabled = true; };
  const MANIERES = [
    (x, z, d, p) => poser(x, petite(z, Math.round(entre(22, 170, p * p) * z.ech))[0], d),
    (x, z, d, p, g) => {
      const [c, y, n, m] = petite(z, Math.round(entre(110, 320, p) * z.ech)), im = y.getImageData(0, 0, n, m), D = im.data, R = hasard(g);
      const long = Math.max(2, Math.round(m * .34 * (1 - p)));
      for (let a = 0; a < n; a++) for (let b = -Math.floor(R() * long * .5); b < m; b += long) {
        const deb = Math.max(0, b), fin = Math.min(m, b + long), pile = [];
        for (let i = deb; i < fin; i++) { const k = 4 * (i * n + a); pile.push([D[k] * .3 + D[k + 1] * .59 + D[k + 2] * .11, D[k], D[k + 1], D[k + 2]]); }
        pile.sort((u, v) => v[0] - u[0]).forEach((q, i) => { const k = 4 * ((deb + i) * n + a); D[k] = q[1]; D[k + 1] = q[2]; D[k + 2] = q[3]; });
      }
      y.putImageData(im, 0, 0); poser(x, c, d);
    },
    (x, z, d, p) => {
      const [, y, n, m] = petite(z, 128), D = y.getImageData(0, 0, n, m).data;
      const feuille = (a, b, w, k) => {
        let s = [0, 0, 0], c = [0, 0, 0], t = 0;
        for (let i = b; i < b + k; i++) for (let j = a; j < a + w; j++) { const q = 4 * (i * n + j); for (let e = 0; e < 3; e++) { s[e] += D[q + e]; c[e] += D[q + e] ** 2; } t++; }
        const v = c.reduce((r, q, e) => r + q - s[e] ** 2 / t, 0);
        return { a, b, w, k, v: w < 3 && k < 3 ? 0 : v, coul: `rgb(${s.map(q => Math.round(q / t)).join()})` };
      };
      const T = [feuille(0, 0, n, m)], but = Math.round(entre(150, 1500, p * p) * z.ech * z.ech);
      while (T.length < but) {
        let i = 0; for (let j = 1; j < T.length; j++) if (T[j].v > T[i].v) i = j;
        const f = T[i]; if (f.v <= 0) break;
        const u = f.w >= f.k ? [[f.a, f.b, f.w >> 1, f.k], [f.a + (f.w >> 1), f.b, f.w - (f.w >> 1), f.k]] : [[f.a, f.b, f.w, f.k >> 1], [f.a, f.b + (f.k >> 1), f.w, f.k - (f.k >> 1)]];
        T.splice(i, 1, ...u.map(q => feuille(...q)));
      }
      const ex = d.l / n, ey = d.h / m; x.lineWidth = Math.max(.6, d.l / 420); x.strokeStyle = `rgba(255,255,255,${.5 * (1 - p * .7)})`;
      T.forEach(f => { x.fillStyle = f.coul; x.fillRect(d.x + f.a * ex, d.y + f.b * ey, f.w * ex + 1, f.k * ey + 1); });
      T.forEach(f => x.strokeRect(d.x + f.a * ex, d.y + f.b * ey, f.w * ex, f.k * ey));
    },
    (x, z, d, p, g) => {
      const [c, y, n, m] = petite(z, Math.round(entre(120, 300, p) * z.ech)), im = y.getImageData(0, 0, n, m), D = im.data, R = hasard(g), a = entre(.68, 1, Math.pow(p, .8));
      for (let k = 0; k < D.length; k += 4) for (let e = 0; e < 3; e++) D[k + e] = D[k + e] * a + 255 * (1 - a) * (R() + R()) * .72;
      y.putImageData(im, 0, 0); poser(x, c, d);
    },
    (x, z, d, p, g) => {
      const n = Math.round(12 * z.ech), m = Math.max(1, Math.round(n * z.sh / z.sw)), R = hasard(g), w = d.l / n, k = d.h / m;
      x.fillStyle = "#0A2238"; x.fillRect(d.x, d.y, d.l, d.h);
      for (let b = 0; b < m; b++) for (let a = 0; a < n; a++) {
        const r = R(), aa = R(), bb = R(); let u = a, v = b;
        if (r < (1 - p) * .16) { x.strokeStyle = "rgba(255,255,255,.28)"; x.lineWidth = Math.max(.6, d.l / 420); x.strokeRect(d.x + a * w + w * .12, d.y + b * k + k * .12, w * .76, k * .76); continue; }
        if (r < (1 - p) * .34) { u = Math.min(n - 1, Math.max(0, a + Math.round((aa - .5) * 5))); v = Math.min(m - 1, Math.max(0, b + Math.round((bb - .5) * 4))); }
        const j = (1 - p) * Math.max(1, w * .045);
        x.drawImage(source, z.sx + u * z.sw / n, z.sy + v * z.sh / m, z.sw / n, z.sh / m, d.x + a * w + j / 2, d.y + b * k + j / 2, w - j + (p === 1 ? 1 : 0), k - j + (p === 1 ? 1 : 0));
      }
    }
  ];
  function zone(x, z, d, q, p, g) {
    x.save(); x.beginPath(); x.rect(d.x, d.y, d.l, d.h); x.clip();
    if (p >= 1) x.drawImage(source, z.sx, z.sy, z.sw, z.sh, d.x, d.y, d.l, d.h);
    else MANIERES[q](x, z, d, Math.max(0, p), g);
    x.restore();
  }
  /* le morceau du chapitre (question q de 0 à 4, rang r de 0 à 3), dans le rectangle d */
  const morceau = (x, q, r, d, p) => zone(x, { sx: q * l, sy: r * ht, sw: l, sh: ht, ech: 1 }, d, q, p, 17 + q * 31 + r * 7);
  /* une bande large de l'image, centrée sur le morceau : en-tête d'un chapitre */
  function bande(x, q, r, d, p) {
    const sw = Math.min(L, 1080), sh = sw * d.h / d.l, sx = Math.max(0, Math.min(L - sw, (q + .5) * l - sw / 2)), sy = Math.max(0, Math.min(H - sh, (r + .5) * ht - sh / 2));
    zone(x, { sx, sy, sw, sh, ech: 1.7 }, d, q, p, 17 + q * 31 + r * 7);
  }
  function taille(c, r) { const e = Math.min(2, window.devicePixelRatio || 1), b = c.getBoundingClientRect(); c.width = Math.round(b.width * e); c.height = Math.round((r ? b.width * r : b.height) * e); return c.getContext("2d"); }
  return { charger, morceau, bande, taille, CO, LI, rapport: H / L };
})();
