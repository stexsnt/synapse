# Synapse — comprendre l'IA en SNT

Site statique d'entraînement pour la Seconde, adapté du livret « L'intelligence artificielle en SNT » :
leçons courtes, questions, classements, manipulations interactives et exercices Python corrigés
automatiquement (Python réel dans le navigateur, grâce à Pyodide). Aucun serveur, aucun compte,
aucune donnée transmise. Le moteur est celui du site Mue (stexsnt/python-lycee).

Les évaluations du livret et leurs corrigés ne sont volontairement pas publiés sur le site.

## Synapse 2027 (dossier `2027/`), la version mise en avant

Le Conseil supérieur des programmes a publié le 11 décembre 2026 un projet de programme pour l'enseignement d'intelligence artificielle et informatique,
qui doit succéder à SNT en seconde, organisé en cinq questions autour du parcours des données. Le dossier `2027/` en est l'adaptation, à l'adresse
https://stexsnt.github.io/synapse/2027/. Depuis le 23 décembre 2026, le portail et les autres sites renvoient vers elle.

- L'ancienne version (SNT), à la racine du dépôt, reste en ligne sans évolution ; son pied de page renvoie vers la version 2027, qui ne pointe plus vers elle.
- « À programmer sur Mue » : onze chapitres renvoient, dans leur bilan, au parcours IA & Informatique de Mue (`SUR_MUE` dans `2027/js/contenu.js`).
  Le numéro d'étape compte à partir de 0 : à revoir si une étape est insérée au milieu d'un chapitre de Mue.
- `2027/prof.html` : espace professeur propre à cette version. Les codes des élèves commencent par `SYN2` (réglage `prefixe` de
  `SYNAPSE_CONF`), ceux de l'ancienne version par `SYN1` : chaque espace ne lit que les siens et garde ses classes à part.
  `2027/js/preparer.js` y construit le tableau « Préparer une séance » à partir du contenu.
- `2027/documents/guide-prise-en-main.pdf` : guide de prise en main, sans aucun corrigé, produit par `gen27.js` comme le guide complet.
- 20 chapitres, 241 étapes, un problème par chapitre (étape `probleme` : tableaux vérifiés, puis texte à rédiger).
- Question 3 rédigée (chapitres 3.1 à 3.4) : règles écrites et paramètres ajustés, arbre de décision,
  neurone (somme pondérée et seuil), tableau d'erreurs et biais.
- Question 4 rédigée (chapitres 4.1 à 4.4) : génération jeton par jeton et modèle bigramme, fournisseur,
  déployeur et instructions cachées, fiabilité et crédibilité, usage réfléchi et déclaration d'usage, images générées et hypertrucages.
  Le chapitre 4.4 est un prolongement : le projet de programme cite la notion d'hypertrucage, sans capacité attendue. Ses règles de droit datent de décembre 2026.
- Question 1 rédigée (chapitres 1.1 à 1.4) : bits, octets, codage exact ou approché d'un texte, d'une image et d'un son,
  compression ; fichiers, formats et métadonnées ; tables, filtres et tris ; traces numériques, cookies, RGPD et droits.
  Pas de Python dans cette question : la programmation commence à la question 2.
- Question 2 rédigée (chapitres 2.1 à 2.4) : algorithmes et Python (variables, conditions, boucles, nombre d'opérations),
  deux règles de recommandation et bulles de filtre, modèles économiques et économie de l'attention (audit de son fil),
  modération, moteurs de recherche et résultats sponsorisés.
- Question 5 rédigée (chapitres 5.1 à 5.4) : infrastructures, paquets, copies et cycle de vie d'une donnée ; stockage,
  droit applicable et souveraineté (RGPD, CLOUD Act, SecNumCloud) ; cybersécurité (3-2-1, chiffrement, mots de passe,
  double authentification, hameçonnage) ; empreinte du numérique (chiffres ADEME-Arcep 2022, obsolescence, effet rebond,
  efficacité et sobriété).
- Les cinq questions sont rédigées.
- `2027/documents/livret-eleve.pdf` : livret de l'élève de cette version (sans réponses), lié depuis l'accueil 2027.
  Le guide de l'enseignant, avec toutes les réponses, et les évaluations ne sont pas publiés.
- `2027/js/contenu.js` et `2027/js/lexique.js` contiennent le contenu ; le moteur (`js/app.js`, `js/moteur.js`,
  `js/bilan.js`, `css/style.css`) est celui du site principal, réglé par la constante `SYNAPSE_CONF`.
- La progression est enregistrée sous une clé distincte (`synapse.2027`) : elle ne se mélange pas à celle du site principal.
- Vocabulaire imposé par le projet : un système d'IA traite des données et produit des sorties ; on ne dit pas qu'il
  « apprend » ou « comprend », mais que ses paramètres sont ajustés.
- Termes du programme (16 décembre 2026) : « descripteur » pour une colonne de table (Q1), « caractéristiques »
  pour les exemples d'un système d'IA (Q3), traces « déduites », « tableau croisé des erreurs », « taux de réussite »,
  « date de coupure », « modèle de langue », « instructions cachées », « contexte ». La conversion binaire-décimal
  reste une activité, non exigible. Le site, le livret et le guide nomment l'enseignement « intelligence artificielle
  et informatique », qui doit succéder à SNT.
- Livret et guide 2027 : produits hors du dépôt par `gen27.js` à partir de deux modèles (`livret-src.tex`,
  `guide-src.tex`, marqueurs `@@NOM@@`) et de `synapse-preambule.tex`. Le guide contient les réponses : ni lui ni
  les modèles ne sont publiés. Après une modification du contenu, relancer `node gen27.js /chemin/vers/synapse`,
  compiler `livret-eleve-2027.tex` (LuaLaTeX) et remplacer `2027/documents/livret-eleve.pdf`.
- Nouveaux outils, disponibles pour les deux versions : widget `arbre` (arbre de décision à un ou deux niveaux, avec
  données de test), widget `seuil` (seuil de décision et tableau d'erreurs), étape `neurone` (deux poids et un seuil
  pour classer des exemples à deux caractéristiques), widget `bigramme` (modèle bigramme sur un ou plusieurs corpus,
  avec les fréquences des mots suivants), widget `codage` (codes ASCII et octets d'un texte saisi), widget
  `numerisation` (échantillonnage et quantification d'un son), widget `table` (filtres et tris sur une table),
  widget `reco` (deux règles de recommandation sur des goûts que l'élève coche),
  widget `mdp` (combinaisons d'un mot de passe et temps pour toutes les essayer),
  seuil réglable dans les ateliers (`seuilVar`).
- Vérification : `cd tests && node verifier.js ../2027` (lancée aussi par la publication automatique).

## Lexique et fiches de révision

`js/lexique.js` contient les termes du cours (terme, définition, chapitre). La page Lexique les affiche avec
une recherche et les propose en fiches recto verso, avec une répétition espacée à cinq boîtes. Les fiches
d'un chapitre s'ouvrent dès qu'une étape y est validée. Ajouter une ligne au fichier crée un terme et sa fiche.

## État

Les quatre parties sont complètes : 14 chapitres, 241 étapes. Les évaluations du livret
et leurs corrigés ne sont pas publiés.

## Mise en ligne sur GitHub Pages

Déposer le contenu de ce dossier à la racine d'un dépôt public, puis, dans Settings > Pages,
choisir « Deploy from a branch », branche `main`, dossier `/ (root)`.

## Modifier le contenu

Tout le contenu est dans `js/contenu.js` ; le format de chaque type d'étape est décrit en tête de
fichier. Une nouvelle étape s'ajoute à la fin, ou au milieu avec `numero: n` (règle décrite en tête de `js/contenu.js`). Avant de publier :

    cd tests && npm install pyodide && node verifier.js

## Suivi de classe

Dans sa page Profil, l'élève génère un « code pour mon professeur ». La page `prof.html`
(lien « Espace professeur ») range les codes collés par classe (un onglet par classe, comparaison, progrès, export CSV).

## Confort d'usage

- `js/confort.js` (identique sur Mue, Synapse, Périple et Sésame) : message plus clair pendant le chargement de Python,
  bouton « Réessayer » en cas d'échec, et rappel de sauvegarde quand huit étapes ont été validées depuis la dernière sauvegarde.
- `manifest.webmanifest` et `icones/` : le site peut être installé sur l'écran d'accueil d'un téléphone ou d'une tablette.
- Toutes les polices sont dans `polices/` : le site n'appelle aucun service externe.
- Le pied de page renvoie vers le portail https://stexsnt.github.io/ et les trois autres sites.
- `js/prof-plus.js` et `js/qrcode.min.js` (espace professeur) : QR code du lien de classe, à projeter, et impression du tableau de classe.
- Sur téléphone, le profil propose « Envoyer mon code » par le menu de partage.
- Python (Pyodide) est chargé en priorité depuis `https://stexsnt.github.io/pyodide/`, copie partagée par les quatre sites et rangée dans un cache commun : un élève ne le télécharge qu'une fois. Le dossier `pyodide/` du dépôt reste la copie de secours.
- Chaque étape a un numéro stable (voir `numeros` dans `js/bilan.js`) : on peut insérer une étape au milieu d'un chapitre sans décaler la progression des élèves ni les codes déjà reçus par le professeur.
- Python ne démarre que lorsqu'une page affiche un éditeur de code ou lance une exécution (`Moteur.preparer` dans `js/moteur.js`) : les leçons et les questions s'ouvrent sans lui. Le service worker continue de le mettre en cache en arrière-plan pour le mode hors connexion.
- `documents/livret-eleve.pdf` : le livret de l'élève, lié depuis l'accueil et le pied de page. Il ne contient aucun corrigé. Le guide de l'enseignant, qui contient les réponses, n'est volontairement pas publié. Remplacer ce fichier quand le livret est mis à jour.

## Publication automatique

Le site en ligne est servi depuis la branche `gh-pages`. À chaque envoi sur `main`, `.github/workflows/publier.yml` lance
`tests/verifier.js`, puis recopie `main` sur `gh-pages`. Si une vérification échoue, rien n'est publié : le détail
se lit dans l'onglet « Actions » du dépôt. Une modification faite sur GitHub avec l'icône crayon est donc publiée toute seule.
- `documents/guide-prise-en-main.pdf` : guide de prise en main pour l'enseignant, lié depuis l'espace professeur et le pied de page. Il est tiré du guide complet, dont on retire le contenu intégral et tous les corrigés ; le guide complet ne doit pas être publié.
- `apercu.png` : image affichée quand on partage l'adresse du site (balises `og:` de `index.html`). À refaire si l'accueil change beaucoup.
- Contact affiché en pied de page et dans le guide de prise en main : jean-marc.kraeber@ac-poitiers.fr.
