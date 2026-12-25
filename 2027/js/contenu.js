/* ============================================================
   SYNAPSE 2027, construit sur le projet de programme
   d'intelligence artificielle et informatique (qui succède à SNT), publié par le Conseil supérieur des programmes le 11 décembre 2026.
   Cinq questions qui suivent le parcours des données. Les cinq questions sont rédigées.

   Règle de vocabulaire du projet : un système d'IA traite des données et produit des sorties ;
   on ne dit pas qu'il « apprend », « comprend » ou « sait ». On dit que ses paramètres sont
   ajustés pendant l'entraînement.

   Les types d'étapes sont ceux du site principal (voir ../../js/contenu.js), plus :
     neurone : { t, titre, intro?, consigne, donnees, w:[w1, w2], seuil, min, max, pas, smin, smax, spas, maxErreurs, expl }
     quiz avec widget "arbre" (arbre: { donnees, niveaux: 1 | 2, test?, depart?: [descripteur, seuil] })
     quiz avec widget "seuil" (seuil: { scores: [[score, 0 | 1]], etiquettes, min, max, depart })
   ============================================================ */

/* « À programmer sur Mue » : proposé au bilan des chapitres qui ont un prolongement dans le parcours IA & Informatique de Mue.
   Chapitre de Synapse : [chapitre/étape de Mue (l'étape compte à partir de 0), ce qu'on y fait]. */
const SUR_MUE = {
  "c1.1": ["i1/0", "Coder une image et un message, repérer une erreur de transmission."],
  "c1.2": ["i2/0", "Éclaircir une image, en réduire la précision, calculer combien de photos tiennent sur une clé."],
  "c1.3": ["i2/7", "Filtrer une table de stations de vélos et trouver la plus remplie."],
  "c2.2": ["i3/0", "Trouver l'utilisateur le plus proche, puis écrire la recommandation complète."],
  "c2.4": ["i3/4", "Compter les comparaisons d'une recherche et construire un index."],
  "c3.1": ["i4/0", "Une montre qui détecte les chutes : le programme cherche lui-même le meilleur seuil."],
  "c3.2": ["i4/3", "Faire chercher au programme le premier test d'un arbre."],
  "c3.3": ["i4/6", "Programmer un neurone à plusieurs entrées."],
  "c3.4": ["i4/5", "Faire passer à un modèle son « vrai examen », puis compter fausses alertes et chutes manquées."],
  "c4.1": ["i5/0", "Apprendre les enchaînements de mots d'une recette, puis écrire des phrases au hasard."],
  "c5.3": ["i6/0", "Calculer la durée d'une attaque, casser le chiffre de César, repérer un faux expéditeur."]
};

/* Durée estimée d'une étape, en minutes, selon son type : espace professeur et découpage en séances (mêmes valeurs que gen27.js). */
const MINUTES = { lecon: 2, qcm: 1.5, predire: 3, ordre: 3, tri: 3, quiz: 5, atelier: 6, neurone: 6, code: 8, probleme: 20 };

/* Point d'arrêt des chapitres qui ne tiennent pas dans une séance d'une heure.
   apres : titre de la dernière étape de la première séance (l'étape est retrouvée par son titre : le changer aussi ici) ;
   acquis : ce que l'élève sait faire à ce stade ; suite : ce qui l'attend ;
   rappel : questions posées à la reprise, un autre jour, avec leur réponse. */
const PAUSES = {
  "c1.1": { apres: "Coder une petite image",
    acquis: ["compter en bits et en octets", "expliquer comment un texte est codé, et pourquoi ce codage est exact", "calculer la taille d'une image sans compression"],
    suite: "coder un son, compresser un fichier, puis aider le club radio à publier son podcast.",
    rappel: [["Combien de valeurs différentes peut-on coder avec 5 bits ?", "2 × 2 × 2 × 2 × 2 = 32."], ["Quelle est la taille, sans compression, d'une image en couleurs de 100 × 100 pixels ?", "100 × 100 × 3 = 30 000 octets, soit 30 ko : trois octets par pixel, pour le rouge, le vert et le bleu."], ["Le codage d'un texte est exact. Celui d'une photo l'est-il aussi ?", "Non, il est approché : le capteur découpe la scène en un nombre limité de pixels et arrondit chaque intensité."]] },
  "c2.1": { apres: "Le temps total",
    acquis: ["distinguer un algorithme, ses entrées et ses sorties", "suivre les variables d'un programme, ligne après ligne", "choisir entre une boucle for et une boucle while"],
    suite: "écrire une deuxième fonction, compter les opérations d'un algorithme, puis comprendre pourquoi un programme qui marchait avec une classe s'essouffle avec tout un lycée.",
    rappel: [["Quelle différence y a-t-il entre un algorithme et un programme ?", "L'algorithme est la suite d'instructions ; le programme est cet algorithme écrit dans un langage qu'une machine exécute, comme Python."], ["Que vaut n après ces trois lignes : n = 3, puis n = n + 2, puis n = n * 2 ?", "10 : n vaut 3, puis 5, puis 10."], ["Quand utilise-t-on while plutôt que for ?", "Quand on ne connaît pas à l'avance le nombre de tours : la boucle continue tant qu'une condition est vraie."]] },
  "c2.2": { apres: "Changer la règle, changer le fil",
    acquis: ["décrire deux règles de recommandation", "programmer la règle « utilisateurs aux goûts proches »", "expliquer ce que change la règle choisie par la plateforme"],
    suite: "programmer un fil plus varié, puis découvrir comment un classement par popularité peut fabriquer une vedette.",
    rappel: [["Quelles sont les deux règles de recommandation étudiées ?", "Proposer ce qu'ont aimé des utilisateurs aux goûts proches, ou proposer des contenus qui ressemblent à ceux qu'on a déjà aimés."], ["Qu'est-ce qu'une bulle de filtre ?", "Une situation où l'on voit surtout des contenus qui confirment ses goûts et ses opinions."], ["Pourquoi une plateforme financée par la publicité préfère-t-elle les vidéos regardées longtemps ?", "Plus on reste, plus elle montre de publicités : c'est ainsi qu'elle gagne de l'argent."]] },
  "c3.1": { apres: "Compter les erreurs d'une règle",
    acquis: ["distinguer une règle écrite par un humain et un modèle aux paramètres ajustés", "lire un jeu de données étiquetées", "compter les erreurs d'une règle avec un programme"],
    suite: "deux élèves étiquettent les mêmes messages, et leurs deux filtres ne font aucune erreur. Pourtant, ils ne sont pas d'accord.",
    rappel: [["Dans un modèle à paramètres ajustés, qui choisit les valeurs des seuils ?", "Un programme d'entraînement, à partir d'exemples étiquetés. L'humain, lui, choisit la forme de la règle."], ["Qu'est-ce que l'étiquette d'un message, et qui la donne ?", "Sa catégorie, indésirable ou légitime. Ce sont des personnes qui la donnent, en lisant le message."], ["Pourquoi met-on huit messages de côté ?", "Pour vérifier le filtre sur des messages qui n'ont pas servi à régler ses paramètres."]] },
  "c3.2": { apres: "Sur de nouveaux messages",
    acquis: ["classer un message en suivant un arbre", "choisir un test en comptant ses erreurs", "distinguer données d'entraînement et données de test"],
    suite: "écrire l'arbre en Python, le comparer à une règle écrite à la main, puis se méfier d'un filtre qui semble parfait.",
    rappel: [["Comment choisit-on le premier test d'un arbre ?", "On essaie tous les tests possibles et on garde celui qui fait le moins d'erreurs sur les données d'entraînement."], ["Une branche reçoit 5 messages indésirables et 2 légitimes. Quelle étiquette lui donne-t-on, et combien d'erreurs fait-elle ?", "Indésirable, l'étiquette la plus fréquente. Les 2 messages légitimes sont mal classés : 2 erreurs."], ["Un arbre ne fait aucune erreur sur ses données d'entraînement. Est-ce un bon modèle ?", "On ne peut pas le dire : il a été construit pour elles. Il faut l'essayer sur des données de test."]] },
  "c3.3": { apres: "Un neurone pour trier les messages",
    acquis: ["calculer la sortie d'un neurone", "dire ce que change un poids positif, négatif ou nul", "régler les poids et le seuil d'un neurone pour trier des messages"],
    suite: "programmer un neurone, compter les paramètres d'un réseau, puis commander la lampe d'un couloir, ce qu'un seul neurone ne sait pas faire.",
    rappel: [["Un neurone a pour poids 2 et −1, et pour seuil 1. Quelle est sa sortie pour les entrées 1 et 2 ?", "2 × 1 + (−1) × 2 = 0. La somme ne dépasse pas 1 : la sortie vaut 0."], ["Que signifie un poids négatif ?", "Plus cette entrée est grande, plus la somme diminue : elle joue contre la sortie 1."], ["Quels sont les paramètres d'un neurone ?", "Ses poids et son seuil."]] },
  "c3.4": { apres: "Quel filtre pour quel client ?",
    acquis: ["lire un tableau croisé des erreurs", "distinguer faux positif et faux négatif", "choisir un filtre selon l'erreur la plus gênante"],
    suite: "compter les deux erreurs en Python, puis découvrir qu'un modèle peut se tromper bien plus pour un groupe que pour un autre.",
    rappel: [["Pour un filtre de messagerie, qu'est-ce qu'un faux positif ?", "Un message légitime classé indésirable, donc bloqué à tort."], ["Quand on augmente le seuil du filtre, que deviennent les deux sortes d'erreurs ?", "Il bloque moins de messages : les faux positifs ne peuvent que diminuer ou rester stables, les faux négatifs qu'augmenter ou rester stables."], ["Deux filtres classent bien 90 messages sur 100. Se valent-ils ?", "Pas forcément : l'un peut bloquer des messages importants, l'autre laisser passer des indésirables. Tout dépend de l'erreur qui coûte le plus."]] },
  "c4.1": { apres: "Les mots qui suivent « la »",
    acquis: ["expliquer comment un modèle de langue choisit le jeton suivant", "construire à la main un modèle bigramme", "dire pourquoi changer de corpus change les textes produits"],
    suite: "plausible ou vrai ? Un modèle entraîné uniquement sur des phrases vraies va écrire des phrases fausses.",
    rappel: [["Qu'est-ce qu'un jeton ?", "Un morceau de texte : un mot court, un bout de mot ou un signe de ponctuation."], ["Dans un corpus, « la » est suivi trois fois de « mer » et une fois de « plage ». Avec quelle probabilité le modèle bigramme écrit-il « mer » après « la » ?", "3 chances sur 4."], ["Pourquoi la même question peut-elle recevoir deux réponses différentes ?", "Parce que le jeton suivant est tiré en partie au hasard parmi les plus probables."]] },
  "c4.3": { apres: "Préparer le débat",
    acquis: ["reconnaître quand l'IA soutient ta réflexion et quand elle la remplace", "écrire une demande sans information personnelle inutile", "donner des arguments sur les agents « compagnons »"],
    suite: "une expérience menée avec de vrais élèves : ceux qui utilisaient l'IA à l'entraînement ont-ils mieux réussi le contrôle ? Puis, déclarer son usage de l'IA.",
    rappel: [["Pourquoi est-il plus difficile de repérer une erreur de l'IA sur un sujet qu'on ne connaît pas ?", "La réponse est presque toujours crédible : il faut déjà savoir pour voir ce qui est faux."], ["Que retires-tu d'une demande avant de l'envoyer ?", "Les informations personnelles inutiles, sur toi et sur les autres : on remplace les noms par des rôles, comme « une amie »."], ["Donne un exemple où l'IA soutient ta réflexion sans la remplacer.", "Par exemple, elle t'explique une notion autrement, puis tu refais l'exercice seul ; ou elle te pose des questions pour réviser."]] },
  "c4.4": { apres: "Trois publications à vérifier",
    acquis: ["expliquer comment une image est générée à partir du bruit", "dire ce qu'est un hypertrucage et ce que la loi interdit", "vérifier une publication en cherchant autour de l'image"],
    suite: "un jury de concours photo veut éliminer toutes les images qu'un détecteur signale comme générées. Est-ce une bonne idée ?",
    rappel: [["D'où part un modèle de diffusion pour fabriquer une image ?", "D'une image de bruit, faite de pixels tirés au hasard. Il en retire une partie à chaque étape."], ["Tu reconnais parfaitement la voix d'une personne dans un message. Est-ce une preuve qu'elle a parlé ?", "Non, une voix peut être imitée. On vérifie par un autre moyen, par exemple en la rappelant."], ["Quelles questions te poses-tu devant une image surprenante ?", "Qui publie ? D'où vient l'image ? Qui d'autre en parle ?"]] }
};

const SYNAPSE_CONF = {
  cle: "synapse.2027",
  prefixe: "SYN2",
  sw: "../sw.js",
  partie: "Question",
  niveaux: [[0, "Données brutes"], [150, "Premier neurone"], [450, "Réseau en formation"], [900, "Modèle entraîné"], [1500, "Modèle testé"], [2200, "Esprit critique"]],
  carte: "Carte des cinq questions du projet de programme",
  accroche: "Comprendre l'IA pour ne pas la subir.",
  presentation: "Vingt chapitres suivent le parcours des données : leur codage, leur traitement, l'IA construite à partir d'elles, leur stockage. Des leçons courtes, des manipulations, du Python, et un problème par chapitre, avec un résultat inattendu. Le site suit le projet de programme qui doit succéder à SNT à la rentrée 2027.",
  liens: "<a class=\"btn secondaire\" href=\"presentation.html\">Voir le diaporama de présentation</a>"
};

/* Le jeu de données du fil rouge : des messages décrits par deux descripteurs.
   Étiquette 0 = indésirable (la classe « positive », celle que le filtre cherche), 1 = légitime. */
const COURRIELS = {
  descripteurs: ["liens", "majuscules"],
  etiquettes: ["indésirable", "légitime"],
  entrainement: [[6, 5, 0], [8, 7, 0], [5, 2, 0], [9, 4, 0], [4, 6, 0], [7, 1, 0], [2, 8, 0], [10, 9, 0],
                 [0, 0, 1], [1, 2, 1], [2, 1, 1], [3, 3, 1], [0, 4, 1], [1, 1, 1], [3, 0, 1], [5, 0, 1]],
  test: [[6, 0, 1], [4, 2, 1], [1, 3, 0], [7, 6, 0], [3, 9, 0], [3, 1, 1], [0, 3, 1], [8, 3, 0]]
};
const TABLE_COURRIELS = `<table class="donnees"><thead><tr><th>Message</th><th>Liens</th><th>Mots en majuscules</th><th>Étiquette</th></tr></thead><tbody>${
  COURRIELS.entrainement.map((p, k) => `<tr><td>${k + 1}</td><td>${p[0]}</td><td>${p[1]}</td><th>${COURRIELS.etiquettes[p[2]]}</th></tr>`).join("")}</tbody></table>`;

const TABLE_TEST = `<table class="donnees"><thead><tr><th>Nouveau message</th><th>Liens</th><th>Mots en majuscules</th><th>Étiquette</th></tr></thead><tbody>${
  COURRIELS.test.map((p, k) => `<tr><td>${"ABCDEFGH"[k]}</td><td>${p[0]}</td><td>${p[1]}</td><th>${COURRIELS.etiquettes[p[2]]}</th></tr>`).join("")}</tbody></table>`;

const EXEMPLES_PY = `# Messages d'entraînement : (nombre de liens, mots en majuscules, étiquette)
EXEMPLES = [
    (6, 5, "indésirable"), (8, 7, "indésirable"), (5, 2, "indésirable"), (9, 4, "indésirable"),
    (4, 6, "indésirable"), (7, 1, "indésirable"), (2, 8, "indésirable"), (10, 9, "indésirable"),
    (0, 0, "légitime"), (1, 2, "légitime"), (2, 1, "légitime"), (3, 3, "légitime"),
    (0, 4, "légitime"), (1, 1, "légitime"), (3, 0, "légitime"), (5, 0, "légitime")]
`;
const TEST_PY = `# Nouveaux messages, mis de côté pour le test
TEST = [(6, 0, "légitime"), (4, 2, "légitime"), (1, 3, "indésirable"), (7, 6, "indésirable"),
        (3, 9, "indésirable"), (3, 1, "légitime"), (0, 3, "légitime"), (8, 3, "indésirable")]
`;
const ARBRE_PY = `def classer(liens, majuscules):
    if liens >= 4:
        if majuscules >= 1:
            return "indésirable"
        else:
            return "légitime"
    else:
        if majuscules >= 5:
            return "indésirable"
        else:
            return "légitime"
`;
const ARBRE_HTML = `<ul class="arbre-txt"><li><span class="test">liens ≥ 4 ?</span><ul>
  <li><span class="br">oui</span> <span class="test">majuscules ≥ 1 ?</span><ul><li><span class="br">oui</span> <span class="feuille pos">indésirable</span></li><li><span class="br">non</span> <span class="feuille neg">légitime</span></li></ul></li>
  <li><span class="br">non</span> <span class="test">majuscules ≥ 5 ?</span><ul><li><span class="br">oui</span> <span class="feuille pos">indésirable</span></li><li><span class="br">non</span> <span class="feuille neg">légitime</span></li></ul></li>
</ul></li></ul>`;

const APPLIS = {
  champs: ["Application", "Catégorie", "Minutes par jour", "Âge minimal", "Types de données collectées", "Publicité"],
  lignes: [
    ["Lumo", "réseau social", 95, 13, 14, "oui"], ["Kibo", "jeu", 40, 12, 9, "oui"], ["Parlo", "messagerie", 55, 13, 6, "non"],
    ["Vidéa", "vidéo", 120, 13, 16, "oui"], ["Notes+", "outil scolaire", 15, 3, 3, "non"], ["Rythmo", "musique", 60, 13, 8, "oui"],
    ["Snapix", "réseau social", 70, 13, 18, "oui"], ["Quizz'up", "jeu", 25, 7, 5, "oui"], ["Fluxa", "vidéo", 45, 13, 11, "oui"],
    ["Agenda Lycée", "outil scolaire", 10, 11, 4, "non"], ["Bulle", "messagerie", 35, 16, 7, "non"], ["Kartel", "jeu", 75, 16, 12, "oui"],
    ["Mozza", "réseau social", 30, 15, 9, "non"], ["Dico Pro", "outil scolaire", 8, 3, 2, "non"]]
};
const RECO = {
  contenus: [["Skate : premières figures", "sport"], ["Finale de basket", "sport"], ["Crêpes en 5 minutes", "cuisine"], ["Gâteau au chocolat", "cuisine"], ["Partie d'échecs commentée", "jeux"], ["Énigmes de logique", "jeux"], ["Le système solaire", "sciences"], ["Volcans en éruption", "sciences"]],
  utilisateurs: [["Ana", [0, 1, 4]], ["Bilal", [0, 6, 7, 1]], ["Chloé", [2, 3, 6]], ["Dylan", [4, 5]], ["Emma", [2, 3]]],
  depart: [0, 6]
};
/* Chapitre 4.4 : modèle minuscule de débruitage. Trois images d'entraînement de 16 × 16 pixels, chacune formée d'un haut et d'un bas (une lettre par pixel). */
const DEBRUITAGE = {
  couleurs: { c: "#8FD0F5", j: "#FFC928", n: "#1B2550", b: "#FFF3C4", g: "#A9B4C2", w: "#FFFFFF", v: "#5FA84A", r: "#C8452F", m: "#F3E2C0", o: "#6B4226", e: "#1F6FB2", s: "#E7C07A", f: "#2F7A3B" },
  hauts: [
    { nom: "soleil", im: ["cccccccccccccccc", "ccccccccccjjjccc", "cccccccccjjjjjcc", "cccccccccjjjjjcc", "cccccccccjjjjjcc", "ccccccccccjjjccc", "cccccccccccccccc", "cccccccccccccccc"] },
    { nom: "nuit", im: ["nnnnnnnnnnnnnnnn", "nnbbnnnnnnnnbnnn", "nnnbbnnnnnnnnnnn", "nnnbbbnnnnnnnnnn", "nnnbbbnnnbnnnnnn", "nnnbbnnnnnnnnnbn", "nnbbnnnnnnnnnnnn", "nnnnnnnbnnnnnnnn"] },
    { nom: "neige", im: ["ggwggggggggwgggg", "ggggggwggggggggw", "wggggggggwgggggg", "ggggwggggggggwgg", "ggwggggwgggggggg", "gggggggggggwgggw", "gwgggwgggggggggg", "gggggggggwgggwgg"] }],
  bas: [
    { nom: "cactus", im: ["ssssssssffssssss", "ssssssssffsfssss", "sssssfssffsfssss", "sssssfssffffssss", "sssssfffffssssss", "ssssssssffssssss", "ssssssssffssssss", "ssssssssssssssss"] },
    { nom: "bateau", im: ["eeeeeeeweeeeeeee", "eeeeeeewweeeeeee", "eeeeeeewwweeeeee", "eeeeeeewwwweeeee", "eeeeeeeoeeeeeeee", "eeerrrrrrrrrreee", "eeeerrrrrrrreeee", "eeeeeeeeeeeeeeee"] },
    { nom: "maison", im: ["vvvvvvrrrrvvvvvv", "vvvvvrrrrrrvvvvv", "vvvvrrrrrrrrvvvv", "vvvvmmmmmmmmvvvv", "vvvvmemmmmemvvvv", "vvvvmmmoommmvvvv", "vvvvmmmoommmvvvv", "vvvvvvvvvvvvvvvv"] }],
  entrainement: [[0, 0], [1, 1], [2, 2]],
  etapes: 12,
  demandes: [{ nom: "aucune", haut: -1, bas: -1 }, { nom: "« une maison »", haut: -1, bas: 2 }, { nom: "« la nuit »", haut: 1, bas: -1 }]
};

/* Chapitre 4.4 : trois publications inventées, à vérifier avec quatre outils. */
const ENQUETE = {
  outils: ["Regarder l'image de près", "Chercher d'où elle vient", "Lire son étiquette d'origine", "Chercher d'autres sources"],
  dossiers: [
    { nom: "Le mouton", auteur: "Compte inconnu, il y a 2 heures", texte: "Un mouton se promène dans la cour du lycée !!!",
      alt: "Dessin : un mouton dans une cour, devant un bâtiment",
      image: `<rect width="320" height="180" fill="#BFE3F7"/><rect x="20" y="22" width="280" height="92" fill="#E9D5B5"/><g fill="#5B7C99">${[40, 88, 136, 184, 232].map(x => `<rect x="${x}" y="36" width="30" height="24"/><rect x="${x}" y="74" width="30" height="24"/>`).join("")}</g><rect y="114" width="320" height="66" fill="#B9BDC6"/><g fill="#3A3A44"><rect x="140" y="140" width="5" height="22"/><rect x="152" y="140" width="5" height="22"/><rect x="176" y="140" width="5" height="22"/><rect x="188" y="140" width="5" height="22"/><ellipse cx="205" cy="118" rx="13" ry="9"/><ellipse cx="196" cy="110" rx="6" ry="3"/></g><g fill="#FFFDF5" stroke="#8C8778" stroke-width="1.5"><circle cx="146" cy="126" r="15"/><circle cx="162" cy="118" r="16"/><circle cx="180" cy="122" r="16"/><circle cx="154" cy="136" r="14"/><circle cx="174" cy="136" r="15"/></g><ellipse cx="164" cy="128" rx="24" ry="15" fill="#FFFDF5"/><circle cx="209" cy="116" r="1.8" fill="#fff"/>`,
      trouve: ["Les pattes sont un peu floues et l'ombre semble bizarre. Un appareil photo de téléphone peut produire les mêmes défauts.", "Aucune copie plus ancienne. L'image est apparue il y a 2 heures.", "Aucune étiquette.", "La vie scolaire a envoyé un message aux familles : un mouton s'est échappé du pré voisin. Deux professeurs l'ont vu. Le journal local en parle."] },
    { nom: "Le pont", auteur: "Alerte Info Région, ce matin", texte: "URGENT : le pont de la rocade s'est effondré cette nuit. Partagez !",
      alt: "Dessin : un pont dont le tablier est rompu au-dessus d'une rivière",
      image: `<rect width="320" height="180" fill="#D5DCE4"/><rect y="120" width="320" height="60" fill="#4F86A8"/><path d="M0 92L60 92L60 180L0 180Z M320 92L260 92L260 180L320 180Z" fill="#7F9A63"/><g fill="#8A8D94"><rect x="0" y="78" width="118" height="14"/><rect x="214" y="78" width="106" height="14"/><rect x="92" y="92" width="16" height="70"/><rect x="222" y="92" width="16" height="70"/><path d="M118 78L172 138L160 148L112 92Z"/></g><g stroke="#4B4E55" stroke-width="2" fill="none"><path d="M0 68H116M20 68V78M50 68V78M80 68V78M110 68V78M216 68H320M226 68V78M256 68V78M286 68V78"/></g>`,
      trouve: ["Rien d'anormal : l'image est nette, les ombres sont cohérentes.", "La même photo illustre un article de 2019. Il parle d'un pont situé dans un autre pays.", "Aucune étiquette : la photo date d'avant leur généralisation.", "La mairie annonce que la rocade est ouverte et que le pont n'a rien."] },
    { nom: "Le maire", auteur: "Vidéo reçue dans un groupe", texte: "Écoutez le maire : « La piscine sera démolie en janvier. »",
      alt: "Dessin : une personne parle derrière un pupitre, dans une vidéo",
      image: `<rect width="320" height="180" fill="#2E3A59"/><g><rect x="30" y="26" width="16" height="70" fill="#2B4FA2"/><rect x="46" y="26" width="16" height="70" fill="#F4F4F4"/><rect x="62" y="26" width="16" height="70" fill="#D0413B"/><rect x="26" y="22" width="4" height="140" fill="#C9A94F"/></g><path d="M112 180C112 118 136 104 160 104C184 104 208 118 208 180Z" fill="#59657F"/><path d="M150 104L160 128L170 104Z" fill="#fff"/><circle cx="160" cy="74" r="27" fill="#D9A47C"/><path d="M133 70C132 42 188 42 187 70C178 58 146 58 133 70Z" fill="#4A3426"/><circle cx="151" cy="74" r="2.6" fill="#222"/><circle cx="169" cy="74" r="2.6" fill="#222"/><path d="M151 87Q160 93 169 87" stroke="#7A3B2E" stroke-width="2.5" fill="none"/><rect x="104" y="140" width="112" height="40" fill="#8B5E3C"/><rect x="98" y="134" width="124" height="9" fill="#A87449"/><circle cx="288" cy="152" r="16" fill="#fff"/><path d="M283 144L296 152L283 160Z" fill="#2E3A59"/>`,
      trouve: ["Rien d'anormal : la voix est la sienne, les lèvres suivent les mots.", "Une vidéo plus ancienne montre la même salle et les mêmes gestes. Le maire y présente ses vœux et ne parle pas de la piscine.", "Aucune étiquette. Le fichier est un enregistrement d'écran : si elle existait, elle a été perdue.", "La mairie dément. Le compte rendu du dernier conseil municipal prévoit au contraire des travaux de rénovation."] }]
};
const PARCOURS = [
{
  id: "p1", titre: "Comment le monde devient-il données, et que révèlent-elles de nous ?", sous: "Coder textes, images et sons ; fichiers et métadonnées ; tables ; traces numériques ; RGPD",
  chapitres: [
  {
    id: "c1.1", num: "1.1", titre: "Coder en bits", resume: "Bits et octets, coder un texte, une image, un son ; exact ou approché ; compression",
    etapes: [
      { t: "qcm", titre: "Trois interrupteurs", q: "Trois interrupteurs, chacun allumé ou éteint, servent à transmettre un message convenu à l'avance. Combien de messages différents peut-on transmettre ?",
        choix: ["3", "6", "8", "9"], bon: 2,
        retours: ["Chaque interrupteur double le nombre de possibilités : ce n'est pas une addition.", "Ce serait une addition de 3 + 3.", "", "Ce serait 3 × 3."],
        expl: "Chaque interrupteur a 2 positions : 2 × 2 × 2 = 8 combinaisons (éteint-éteint-éteint, éteint-éteint-allumé…). C'est exactement ce que fait un ordinateur avec des bits." },
      { t: "lecon", titre: "Bits et octets",
        texte: `<p>Une <strong>information</strong> (un mot, une couleur, une note de musique) ne peut être traitée par un ordinateur qu'une fois transformée en <strong>données</strong> : des nombres. Cette transformation s'appelle le <strong>codage</strong>.</p>
<p>Un ordinateur ne manipule que deux états : 0 ou 1. Un chiffre binaire s'appelle un <strong>bit</strong>. Avec n bits, on obtient 2 × 2 × … × 2 = 2<sup>n</sup> combinaisons différentes.</p>
<p>Un <strong>octet</strong> est un groupe de 8 bits : il peut prendre 2<sup>8</sup> = 256 valeurs, de 0 à 255.</p>
<table class="donnees"><thead><tr><th>Unité</th><th>Valeur</th></tr></thead><tbody><tr><td>1 kilooctet (ko)</td><td>1 000 octets = 10<sup>3</sup></td></tr><tr><td>1 mégaoctet (Mo)</td><td>1 000 000 octets = 10<sup>6</sup></td></tr><tr><td>1 gigaoctet (Go)</td><td>10<sup>9</sup> octets</td></tr><tr><td>1 téraoctet (To)</td><td>10<sup>12</sup> octets</td></tr></tbody></table>
<aside class="savoir">Certains logiciels comptent en puissances de 2 : 1 kibioctet (Kio) = 1 024 octets. C'est pourquoi un disque vendu « 1 To » s'affiche parfois comme faisant environ 931 « Go ».</aside>` },
      { t: "quiz", titre: "Compter en bits",
        questions: [
          { q: "Combien de valeurs différentes peut-on coder avec 4 bits ?", nombre: 16, expl: "2 × 2 × 2 × 2 = 16.",
            retours: { 4: "4, c'est le nombre de bits. Chacun peut valoir 0 ou 1 : combien de combinaisons cela donne-t-il ?", 8: "Avec 3 bits, tu as déjà 8 combinaisons. Ajoute un quatrième bit : à chacune, tu peux ajouter un 0 ou un 1.", 15: "15 est la plus grande valeur si l'on compte à partir de 0. N'oublie pas 0 parmi les valeurs.", 32: "32, c'est avec 5 bits. Compte tes facteurs 2." },
            sinon: "Écris les combinaisons pour 1 bit, puis pour 2 bits. Que se passe-t-il à chaque bit ajouté ?",
            jumelle: { q: "Et avec 6 bits, combien de valeurs différentes ?", nombre: 64, expl: "2 × 2 × 2 × 2 × 2 × 2 = 64.", retours: { 12: "Tu as calculé 6 × 2. Chaque bit ajouté double le nombre de combinaisons.", 32: "32, c'est avec 5 bits : il en manque un.", 36: "Tu as calculé 6 × 6. Il faut multiplier 2 par lui-même, six fois." }, sinon: "Pars des 16 combinaisons de 4 bits et double une fois par bit ajouté." } },
          { q: "Combien de bits contient un fichier de 3 octets ?", nombre: 24, expl: "3 × 8 = 24 bits.",
            retours: { 3: "3, c'est le nombre d'octets. Combien de bits dans un octet ?", 11: "Tu as additionné 3 et 8. Chacun des 3 octets contient 8 bits.", 30: "Un octet contient 8 bits, pas 10." }, sinon: "Un octet est un groupe de 8 bits." },
          { q: "Une clé USB de 32 Go peut contenir combien d'octets ?", choix: ["32 000", "32 000 000", "32 000 000 000"], bon: 2, retours: ["C'est 32 ko : « kilo » veut dire mille, « giga » veut dire un milliard.", "C'est 32 Mo : « méga » veut dire un million, « giga » veut dire un milliard.", ""], expl: "1 Go = 10⁹ octets : 32 × 10⁹ octets." },
          { q: "Combien de fichiers de 4 Mo tiennent dans 2 Go ?", nombre: 500,
            retours: { 0.5: "Tu as calculé 2 ÷ 4 sans regarder les unités. Convertis d'abord 2 Go en mégaoctets.", 2: "Tu as calculé 4 ÷ 2 sans regarder les unités. Convertis d'abord 2 Go en mégaoctets.", 50: "Vérifie la conversion : 1 Go = 1 000 Mo.", 5000: "Vérifie la conversion : 1 Go = 1 000 Mo.", 8000: "Tu as multiplié. On cherche combien de fois 4 Mo tiennent dans 2 Go." }, sinon: "Écris les deux tailles dans la même unité, puis divise.",
            expl: "2 Go = 2 000 Mo ; 2 000 ÷ 4 = 500." },
        ] },
      { t: "lecon", titre: "Coder un texte",
        texte: `<p>Pour coder un texte, on donne un numéro à chaque caractère. La <strong>table ASCII</strong> (1963) numérote de 0 à 127 les lettres non accentuées, les chiffres et les signes courants : chaque caractère tient dans un octet.</p>
<table class="donnees"><thead><tr><th>Caractère</th><th>espace</th><th>A</th><th>B</th><th>…</th><th>K</th><th>…</th><th>O</th><th>…</th><th>Z</th><th>a</th></tr></thead><tbody><tr><td>Code</td><td>32</td><td>65</td><td>66</td><td>…</td><td>75</td><td>…</td><td>79</td><td>…</td><td>90</td><td>97</td></tr></tbody></table>
<p>Pour écrire un code en binaire sur un octet, on le décompose avec les <strong>poids</strong> des 8 bits :</p>
<table class="donnees"><thead><tr><th>Poids</th><th>128</th><th>64</th><th>32</th><th>16</th><th>8</th><th>4</th><th>2</th><th>1</th></tr></thead><tbody><tr><th>A = 65 = 64 + 1</th><td>0</td><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td></tr></tbody></table>
<p>Le codage d'un texte est <strong>exact</strong> : en décodant, on retrouve exactement le texte de départ. Les caractères accentués (é, à, ç…) n'existent pas dans la table ASCII : le codage <strong>UTF-8</strong>, utilisé partout sur le Web, les code sur deux octets ou plus.</p>` },
      { t: "quiz", titre: "Le texte en octets", widget: "codage", codage: { depart: "WEB" },
        intro: "Écris un mot dans le champ et observe le code de chaque caractère.",
        questions: [
          { q: "Combien d'octets faut-il pour coder le mot « WEB » ?", nombre: 3,
            retours: { 1: "Un octet ne code qu'un seul caractère. Combien y en a-t-il ?", 24: "24, c'est le nombre de bits. On demande des octets.", 8: "8, c'est le nombre de bits d'un octet." }, sinon: "Regarde l'outil : chaque caractère a son octet.",
            expl: "Un octet par caractère de la table ASCII : 3 octets, soit 24 bits." },
          { q: "Les codes de « A » et de « a » sont-ils les mêmes ?", choix: ["Oui", "Non : 65 et 97"], bon: 1, retours: ["Tape « A », puis « a » dans l'outil et compare les deux codes.", ""], expl: "Une majuscule et une minuscule sont deux caractères différents ; leurs codes diffèrent de 32." },
          { q: "Une espace compte-t-elle comme un caractère ?", choix: ["Non, elle est ignorée.", "Oui : elle a le code 32 et occupe un octet."], bon: 1, retours: ["Tape deux mots séparés par une espace dans l'outil, puis compte les octets.", ""], expl: "Tout ce qui est tapé, même invisible, est codé." },
          { q: "Que se passe-t-il pour la lettre « é » ?", choix: ["Elle est codée comme « e ».", "Elle n'est pas dans la table ASCII : le codage UTF-8 lui consacre plusieurs octets.", "Elle ne peut pas être codée."], bon: 1, retours: ["Tape « e », puis « é » dans l'outil : le nombre d'octets change.", "", "Tape « é » dans l'outil : il affiche bien des octets."], expl: "UTF-8 étend ASCII à tous les caractères du monde." },
        ] },
      { t: "quiz", titre: "Coder et décoder à la main",
        intro: "Pour t'entraîner, additionne les poids des bits égaux à 1. Passer du binaire au décimal n'est pas exigible en évaluation.",
        doc: `<table class="donnees"><thead><tr><th>Poids</th><th>128</th><th>64</th><th>32</th><th>16</th><th>8</th><th>4</th><th>2</th><th>1</th></tr></thead></table><p>Codes ASCII : A = 65, B = 66, …, K = 75, …, O = 79, …, Z = 90.</p>`,
        questions: [
          { q: "Quel nombre code l'octet 01001111 ?", nombre: 79, expl: "64 + 8 + 4 + 2 + 1 = 79.",
            retours: { 5: "5, c'est le nombre de bits égaux à 1. Additionne leurs poids.", 15: "Il manque un poids : regarde le deuxième bit en partant de la gauche.", 75: "Il manque un poids. Combien de bits valent 1 à droite ?", 242: "Tu as lu l'octet à l'envers : le bit de poids 128 est à gauche." },
            sinon: "Recopie l'octet sous la ligne des poids, puis additionne les poids placés au-dessus d'un 1.",
            jumelle: { q: "Quel nombre code l'octet 01000110 ?", nombre: 70, expl: "64 + 4 + 2 = 70 : c'est le code de la lettre F.", retours: { 3: "3, c'est le nombre de bits égaux à 1. Additionne leurs poids.", 6: "Il manque un poids : regarde le deuxième bit en partant de la gauche.", 98: "Tu as lu l'octet à l'envers : le bit de poids 128 est à gauche." }, sinon: "Recopie l'octet sous la ligne des poids, puis additionne les poids placés au-dessus d'un 1." } },
          { q: "Quel mot code la suite 01001111 01001011 ?", choix: ["OK", "KO", "OL"], bon: 0, retours: ["", "Décode les octets dans l'ordre : le premier donne la première lettre.", "La première lettre est juste. Recalcule le second octet."], expl: "79 donne O ; 01001011 = 64 + 8 + 2 + 1 = 75 donne K." },
          { q: "Quel octet code la lettre B (66) ?", choix: ["01000010", "01000001", "01100110"], bon: 0, retours: ["", "Additionne les poids : cet octet vaut 64 + 1. De quelle lettre est-ce le code ?", "Tu as peut-être codé chaque chiffre de 66 séparément. Cherche les poids dont la somme vaut 66."], expl: "66 = 64 + 2 : bits de poids 64 et 2 à 1." },
          { q: "Ce codage est-il exact ou approché ?", choix: ["Exact : on retrouve exactement le texte.", "Approché : on perd un peu d'information."], bon: 0, retours: ["", "Décode les octets de « OK ». Manque-t-il quelque chose ?"], expl: "Le codage d'un texte ne perd rien." },
        ] },
      { t: "lecon", titre: "Coder une image",
        texte: `<p>Un appareil photo possède un <strong>capteur</strong> fait de millions de cellules qui mesurent la lumière. L'image obtenue est un quadrillage de <strong>pixels</strong>. Le nombre de pixels s'appelle la <strong>définition</strong> : 1 920 × 1 080 pour un écran « Full HD ». La <strong>résolution</strong> est le nombre de pixels par unité de longueur, souvent par pouce (2,54 cm) : plus on agrandit une image, plus sa résolution baisse.</p>
<p>La couleur d'un pixel est codée par trois nombres de 0 à 255, un octet chacun : l'intensité du <strong>rouge</strong>, du <strong>vert</strong> et du <strong>bleu</strong> (codage RVB). (0, 0, 0) est le noir, (255, 255, 255) le blanc, (255, 0, 0) le rouge vif.</p>
<p class="formule">taille = nombre de pixels × 3 octets</p>
<p>Une image numérique est une <strong>approximation</strong> de la scène photographiée : les détails plus petits qu'un pixel sont perdus, et chaque couleur est arrondie à l'une des 256 × 256 × 256 ≈ 16,8 millions de couleurs possibles.</p>` },
      { t: "quiz", titre: "Calculer la taille d'une image",
        questions: [
          { q: "Quelle est la taille, sans compression, d'une image de 1 920 × 1 080 pixels en couleurs ? Arrondis au dixième de mégaoctet.", nombre: 6.2, tol: 0.05, unite: "Mo",
            retours: { 2: "L'image a environ 2 millions de pixels. Combien d'octets pour chaque pixel ?", 2.1: "L'image a environ 2,1 millions de pixels. Combien d'octets pour chaque pixel ?", 6: "C'est presque cela : garde un chiffre après la virgule.", 62: "Vérifie la conversion : 1 Mo = 1 000 000 octets.", 49.8: "Tu as compté en bits. On demande des mégaoctets.", 6220800: "C'est la taille en octets. Convertis-la en mégaoctets.", 2073600: "C'est le nombre de pixels. Combien d'octets pour chaque pixel ?" }, sinon: "Calcule le nombre de pixels, multiplie par 3 octets, puis convertis : 1 Mo = 1 000 000 octets.",
            expl: "1 920 × 1 080 = 2 073 600 pixels ; × 3 = 6 220 800 octets ≈ 6,2 Mo." },
          { q: "Quelle couleur code le triplet (0, 0, 255) ?", choix: ["Rouge", "Vert", "Bleu"], bon: 2, retours: ["Les trois nombres sont, dans l'ordre : rouge, vert, bleu. Lequel est au maximum ?", "Les trois nombres sont, dans l'ordre : rouge, vert, bleu. Lequel est au maximum ?", ""], expl: "Seule la composante bleue est au maximum." },
          { q: "Un téléphone prend des photos de 4 000 × 3 000 pixels. Quelle est leur taille, sans compression ?", nombre: 36, unite: "Mo",
            retours: { 12: "12 millions, c'est le nombre de pixels. Combien d'octets pour chaque pixel ?", 288: "Tu as compté en bits. On demande des mégaoctets.", 360: "Compte les zéros : 4 000 × 3 000 = 12 000 000.", 3.6: "Compte les zéros : 4 000 × 3 000 = 12 000 000.", 36000000: "C'est la taille en octets. Convertis-la en mégaoctets." }, sinon: "Même méthode : nombre de pixels × 3 octets, puis conversion en mégaoctets.",
            expl: "12 000 000 pixels × 3 octets = 36 000 000 octets. Le fichier JPEG obtenu ne pèse pourtant que 3 ou 4 Mo : il est compressé." },
          { q: "Si l'on double la largeur et la hauteur d'une image, sa taille est multipliée par…", nombre: 4, expl: "Le nombre de pixels est multiplié par 2 × 2 = 4.",
            retours: { 2: "Doubler la largeur seule double déjà le nombre de pixels. Que se passe-t-il si on double aussi la hauteur ?", 6: "Les 3 octets par pixel ne changent pas : seul le nombre de pixels change.", 8: "Une image n'a que deux dimensions : la largeur et la hauteur." }, sinon: "Essaie avec une image de 10 × 10 pixels, puis de 20 × 20 pixels.",
            jumelle: { q: "Si l'on triple la largeur et la hauteur d'une image, sa taille est multipliée par…", nombre: 9, expl: "3 × 3 = 9.", retours: { 3: "C'est l'effet de la largeur seule. Il y a aussi la hauteur.", 6: "Les deux effets se multiplient, ils ne s'additionnent pas.", 27: "Une image n'a que deux dimensions." }, sinon: "Essaie avec une image de 10 × 10 pixels, puis de 30 × 30 pixels." } },
        ] },
      { t: "quiz", numero: 14, titre: "Coder une petite image",
        intro: "On code une image en noir et blanc, pixel par pixel, ligne par ligne, avec la règle : 1 = noir, 0 = blanc.",
        doc: `<table class="donnees"><tbody><tr><td>■</td><td>□</td><td>□</td><td>□</td><td>■</td></tr><tr><td>□</td><td>■</td><td>□</td><td>■</td><td>□</td></tr><tr><td>□</td><td>□</td><td>■</td><td>□</td><td>□</td></tr><tr><td>□</td><td>■</td><td>□</td><td>■</td><td>□</td></tr><tr><td>■</td><td>□</td><td>□</td><td>□</td><td>■</td></tr></tbody></table>`,
        questions: [
          { q: "Quels bits codent la deuxième ligne de cette image ?", choix: ["10001", "01010", "00100"], bon: 1, retours: ["C'est la première ligne de l'image.", "", "C'est la troisième ligne de l'image."], expl: "Blanc, noir, blanc, noir, blanc : 0 1 0 1 0." },
          { q: "Combien de bits faut-il pour coder toute l'image ?", nombre: 25,
            retours: { 5: "5 bits codent une seule ligne.", 9: "Il faut aussi coder les pixels blancs : ils valent 0.", 10: "Tu as additionné 5 et 5. Combien de pixels dans 5 lignes de 5 ?" }, sinon: "Compte les pixels : chacun occupe 1 bit.",
            expl: "5 × 5 = 25 pixels, avec 1 bit par pixel." },
          { q: "Une autre image de 5 × 5 pixels est codée 11111 00100 00100 00100 00100. Quelle lettre dessine-t-elle ?", choix: ["L", "T", "H"], bon: 1, retours: ["Pour un L, la ligne noire serait en bas. Dessine l'image sur ton brouillon.", "", "Un H a deux colonnes noires. Dessine l'image sur ton brouillon."], expl: "Une ligne noire en haut, puis un pixel noir au milieu de chaque ligne." },
          { q: "Avec quatre nuances de gris, il faut 2 bits par pixel. Combien de bits pour une image de 5 × 5 pixels ?", nombre: 50,
            retours: { 25: "Ce serait avec 1 bit par pixel, en noir et blanc.", 27: "Tu as additionné. Chacun des 25 pixels occupe 2 bits.", 100: "Tu as multiplié par 4, le nombre de nuances. Combien de bits occupe chaque pixel ?" }, sinon: "Multiplie le nombre de pixels par le nombre de bits de chaque pixel.",
            expl: "25 × 2 = 50 bits : plus de nuances, donc plus de données." }
        ] },
      { t: "lecon", titre: "Coder un son",
        texte: `<p>Un son est une vibration de l'air. Un <strong>capteur</strong>, le microphone, la transforme en un signal électrique qui varie continûment. Pour le coder, on fait deux opérations :</p>
<ol class="phases"><li><strong>Échantillonner</strong> mesurer le signal à intervalles réguliers : 44 100 fois par seconde pour un CD</li><li><strong>Quantifier</strong> arrondir chaque mesure à l'une des valeurs permises par le nombre de bits : 16 bits, soit 65 536 niveaux, pour un CD</li></ol>
<p>Le résultat est une <strong>approximation</strong> du son : plus on prend d'échantillons et de bits, plus elle est fidèle, mais plus il y a de données. Le codage d'un texte est exact ; celui d'une image ou d'un son, obtenu par un capteur, est approché.</p>` },
      { t: "quiz", titre: "Numériser un son", widget: "numerisation", numerisation: { n: 8, b: 2 },
        intro: "La courbe grise est le signal du microphone pendant une seconde. Les points rouges sont les mesures arrondies. Change le nombre d'échantillons et de bits.",
        questions: [
          { q: "Avec 8 échantillons par seconde et 2 bits par échantillon, combien de bits faut-il pour cette seconde de son ?", nombre: 16, expl: "8 × 2 = 16 bits.",
            retours: { 10: "Tu as additionné. Chacun des 8 échantillons occupe 2 bits.", 32: "Tu as multiplié par 4, le nombre de niveaux. Combien de bits occupe chaque échantillon ?", 64: "Un échantillon n'occupe pas forcément un octet : ici, il occupe 2 bits." }, sinon: "Multiplie le nombre d'échantillons par le nombre de bits de chacun." },
          { q: "Avec 1 bit par échantillon, combien de niveaux sont possibles ?", nombre: 2,
            retours: { 1: "Un bit peut prendre combien de valeurs ?", 0: "Un bit peut prendre combien de valeurs ?", 8: "8, c'est le nombre de bits d'un octet." }, sinon: "Règle l'outil sur 1 bit et compte les hauteurs possibles des points rouges.",
            expl: "2¹ = 2 niveaux : le son devient un signal en créneaux, très éloigné de l'original." },
          { q: "Avec 64 échantillons et 8 bits, combien de bits ?", nombre: 512,
            retours: { 72: "Tu as additionné. Chacun des 64 échantillons occupe 8 bits.", 256: "256, c'est le nombre de niveaux possibles avec 8 bits. On demande le nombre total de bits.", 64: "Cela fait 64 octets. On demande des bits.", 16384: "Tu as multiplié par 256, le nombre de niveaux. Combien de bits occupe chaque échantillon ?" }, sinon: "Multiplie le nombre d'échantillons par le nombre de bits de chacun.",
            expl: "64 × 8 = 512 bits, 32 fois plus qu'avec 8 échantillons de 2 bits : la fidélité se paie en données." },
          { q: "Pourquoi la courbe rouge n'est-elle jamais exactement la courbe grise ?", choix: ["À cause d'une erreur du programme.", "Parce qu'on ne mesure qu'à certains instants, et qu'on arrondit chaque mesure.", "Parce que le microphone est en panne."], bon: 1, retours: ["Augmente les deux réglages : l'écart diminue, mais il ne disparaît pas.", "", "Même un excellent microphone donne un signal qu'il faut ensuite mesurer et arrondir."], expl: "Échantillonnage et quantification font du codage d'un son une approximation." },
        ] },
      { t: "lecon", titre: "Compresser",
        texte: `<p>Une chanson de 3 minutes au format CD occupe 44 100 échantillons × 2 octets × 2 canaux (stéréo) × 180 secondes ≈ 31,8 Mo. Pour stocker et transmettre moins de données, on <strong>compresse</strong>.</p>
<ul><li><strong>Compression sans perte</strong> : on retrouve exactement les données de départ, par exemple en remplaçant « 1 000 pixels blancs de suite » par une instruction courte. Formats ZIP, PNG.</li><li><strong>Compression avec perte</strong> : on supprime les détails que l'œil ou l'oreille remarquent peu. Le fichier est bien plus petit, mais on ne peut plus retrouver l'original. Formats JPEG, MP3, et la plupart des formats vidéo.</li></ul>
<p>Les méthodes de compression elles-mêmes ne sont pas au programme.</p>` },
      { t: "probleme", numero: 15, titre: "Le podcast du club radio",
        texte: `<p>Le club radio enregistre un podcast de <strong>10 minutes</strong>. Il doit choisir un réglage avant d'appuyer sur « Enregistrer ». Le fichier servira à deux choses : le publier sur l'ENT, qui refuse les fichiers de <strong>plus de 20 Mo</strong>, et le donner à une radio locale, qui veut la meilleure qualité possible.</p>`,
        doc: `<table class="donnees etroit"><thead><tr><th>Réglage</th><th>Mesures par seconde</th><th>Bits par mesure</th><th>Canaux</th></tr></thead><tbody><tr><th>CD stéréo</th><td>44 100</td><td>16</td><td>2</td></tr><tr><th>CD mono</th><td>44 100</td><td>16</td><td>1</td></tr><tr><th>Voix</th><td>16 000</td><td>16</td><td>1</td></tr><tr><th>Téléphone</th><td>8 000</td><td>8</td><td>1</td></tr></tbody></table><p class="muet">Tailles sans compression. Au format MP3, un enregistrement « CD stéréo » est environ 10 fois plus petit.</p>`,
        parties: [
          { titre: "Calculer les tailles", texte: `<p>Pour chaque réglage, calcule le nombre d'octets par seconde, puis la taille du podcast en mégaoctets, <strong>arrondie à l'unité</strong>. Prends ta calculatrice.</p>`,
            colonnes: ["Octets par seconde", "Taille (Mo)"], tol: [0, 0.5], lignes: [{ nom: "CD stéréo", v: [176400, 106] }, { nom: "CD mono", v: [88200, 53] }, { nom: "Voix", v: [32000, 19] }, { nom: "Téléphone", v: [8000, 5] }],
            retour: (v, nom, a) => {
              if (v[0] !== a[0]) return v[0] === 8 * a[0] ? "tu as compté des bits par seconde. Combien de bits dans un octet ?" : nom === "CD stéréo" && v[0] === a[0] / 2 ? "en stéréo, il y a deux canaux à enregistrer." : nom !== "Téléphone" && (v[0] === a[0] / 2 || v[0] === a[0] / 4) ? "16 bits par mesure, cela fait combien d'octets ?" : "octets par seconde = mesures par seconde × octets par mesure × canaux.";
              return Math.abs(v[1] * 60 - a[0] * 600 / 1e6) < 1 || Math.abs(v[1] - a[0] * 10 / 1e6) < 0.6 ? "10 minutes, cela fait combien de secondes ?" : Math.abs(v[1] - a[0] * 600 / 1e6) < 1 ? "la méthode est bonne, revois l'arrondi à l'unité." : "multiplie par le nombre de secondes en 10 minutes, puis convertis : 1 Mo = 1 000 000 octets.";
            },
            indices: ["16 bits = 2 octets ; 8 bits = 1 octet.", "Pour « CD stéréo » : 44 100 × 2 × 2 octets par seconde. Et 10 minutes = 600 secondes."],
            bilan: `Deux réglages passent sous la limite de 20 Mo : « Voix » et « Téléphone ». Un enregistrement « CD stéréo » converti en MP3 aussi : environ 10,6 Mo.` },
          { titre: "L'astuce de Malo", texte: `<p>Malo propose : « On enregistre avec le réglage “Téléphone”, c'est léger. Et pour la radio, un logiciel convertira le fichier au format “CD stéréo” : il sera de bien meilleure qualité. »</p><p>Quelle sera la taille du fichier converti ? Et combien de fois par seconde le son a-t-il été mesuré, au moment de l'enregistrement ?</p>`,
            colonnes: ["Taille (Mo)", "Mesures par seconde"], tol: [0.5, 0], lignes: [{ nom: "Fichier converti", v: [106, 8000] }],
            retour: (v, nom, a) => Math.abs(v[0] - a[0]) > 0.5 ? "le fichier converti a la taille d'un fichier « CD stéréo » de 10 minutes." : v[1] === 44100 ? "44 100, c'est ce que contient le fichier converti. Mais combien de mesures le microphone a-t-il vraiment faites, pendant l'enregistrement ?" : "cherche le nombre de mesures du réglage utilisé pendant l'enregistrement.",
            indices: ["La conversion a lieu après l'enregistrement : le microphone est déjà éteint."],
            bilan: `Le fichier est 22 fois plus lourd. D'où viennent les mesures ajoutées, si le microphone est éteint ?` },
          { titre: "Conseiller le club", texte: `<p>Rédige ton conseil en cinq à dix lignes : quel réglage choisir pour enregistrer, quel fichier déposer sur l'ENT, lequel donner à la radio ? Et que réponds-tu à Malo ?</p>`,
            redaction: { min: 150,
              criteres: ["Je choisis un réglage d'enregistrement et je le justifie.", "Je propose un fichier pour l'ENT, avec sa taille, et un fichier pour la radio.", "J'explique à Malo pourquoi un fichier plus lourd n'est pas toujours plus fidèle.", "J'utilise les mots « approximation » ou « perte »."],
              modele: `<p><strong>Enregistrer</strong> en « CD stéréo » : ce qui n'est pas mesuré pendant l'enregistrement est perdu pour toujours. Le club garde ce fichier de 106 Mo comme original.</p><p><strong>Pour la radio</strong> : l'original, sans compression. <strong>Pour l'ENT</strong> : une copie en MP3, d'environ 11 Mo. Cette compression est avec perte, mais l'original reste disponible.</p><p><strong>À Malo</strong> : la conversion ne crée aucune mesure nouvelle. Le logiciel complète par des valeurs calculées. Le fichier pèse 106 Mo, mais il ne contient toujours que l'information de 8 000 mesures par seconde. Un fichier plus lourd n'est pas forcément plus fidèle.</p><p>Choisir « CD mono » se défend aussi : pour une seule voix et un seul microphone, le deuxième canal n'apporte presque rien.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>Quelle durée d'enregistrement « CD stéréo », sans compression, tient dans 20 Mo ?</p><p><em>Réponse : 20 000 000 ÷ 176 400 ≈ 113 secondes, soit un peu moins de 2 minutes.</em></p></details>` } }
        ],
        expl: "Plus de mesures et plus de bits donnent un son plus fidèle, à condition qu'ils viennent du capteur. On garde l'original, et on compresse des copies." },
      { t: "tri", titre: "Exact ou approché ? Avec ou sans perte ?", q: "Classe chaque situation.",
        categories: ["Codage exact ou compression sans perte", "Approximation ou compression avec perte"],
        items: [
          { txt: "Coder un message en ASCII.", cat: 0, expl: "On retrouve exactement le texte.", retour: "Décode le message : manque-t-il une lettre ?" },
          { txt: "Prendre une photo avec un téléphone.", cat: 1, expl: "Le capteur échantillonne la scène en pixels et arrondit les couleurs.", retour: "Peut-on voir sur la photo un détail plus petit qu'un pixel ?" },
          { txt: "Mettre des documents dans un fichier ZIP.", cat: 0, expl: "Le ZIP restitue exactement les fichiers.", retour: "Après décompression, un texte pourrait-il avoir perdu des mots ?" },
          { txt: "Enregistrer une chanson en MP3.", cat: 1, expl: "Le MP3 supprime des détails peu audibles.", retour: "Le fichier MP3 est environ dix fois plus petit que l'original. Qu'est devenu le reste ?" },
          { txt: "Enregistrer sa voix avec un microphone.", cat: 1, expl: "Échantillonnage et quantification.", retour: "Entre deux mesures du microphone, que sait-on du son ?" },
          { txt: "Enregistrer une capture d'écran au format PNG.", cat: 0, expl: "Le PNG est une compression sans perte.", retour: "Relis la leçon « Compresser » : dans quelle famille se trouve PNG ?" },
        ] },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Un octet est…", choix: ["un groupe de 8 bits.", "un groupe de 10 bits.", "un million de bits.", "un caractère accentué."], bon: 0, retours: ["", "C'est 8 bits, pas 10 : 2 × 2 × … huit fois donne 256 valeurs.", "Un million de bits, c'est un mégabit.", "Un caractère accentué occupe plusieurs octets en UTF-8, mais un octet est une quantité de données."], expl: "Il prend 256 valeurs." },
          { q: "1 Mo vaut…", choix: ["1 000 octets.", "1 000 000 octets.", "1 000 000 000 octets.", "8 octets."], bon: 1, retours: ["C'est 1 ko : « kilo » veut dire mille.", "", "C'est 1 Go : « giga » veut dire un milliard.", "8, c'est le nombre de bits d'un octet."], expl: "10⁶ octets." },
          { q: "Le codage d'un texte en ASCII est…", choix: ["approché.", "exact.", "toujours compressé.", "impossible pour les chiffres."], bon: 1, retours: ["Une approximation perd de l'information. Que perd-on en codant « OK » ?", "", "Coder et compresser sont deux opérations différentes.", "Les chiffres ont aussi un code dans la table ASCII."], expl: "On retrouve exactement le texte." },
          { q: "Échantillonner un son, c'est…", choix: ["l'enregistrer en MP3.", "le passer en stéréo.", "le mesurer à intervalles réguliers.", "le couper en morceaux de 1 seconde."], bon: 2, retours: ["Le MP3 est une compression : elle vient après.", "La stéréo enregistre deux canaux, chacun est échantillonné.", "", "On mesure beaucoup plus souvent qu'une fois par seconde."], expl: "44 100 fois par seconde pour un CD." },
          { q: "Une image de 1 000 × 1 000 pixels en couleurs occupe, sans compression…", choix: ["1 Mo.", "3 Mo.", "8 Mo."], bon: 1, retours: ["C'est le nombre de pixels, en millions. Combien d'octets pour chaque pixel ?", "", "8, c'est le nombre de bits d'un octet. Combien d'octets pour chaque pixel ?"], expl: "1 000 000 pixels × 3 octets." },
          { q: "Une compression avec perte…", choix: ["permet de retrouver exactement l'original.", "augmente la taille du fichier.", "ne s'applique qu'aux textes.", "supprime des détails pour gagner de la place."], bon: 3, retours: ["C'est le cas de la compression sans perte.", "Compresser sert justement à réduire la taille.", "Un texte qui perdrait des lettres serait inutilisable : elle sert surtout aux images, aux sons et aux vidéos.", ""], expl: "JPEG, MP3." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Codage.</strong> Transformer une information en données : des nombres, écrits en binaire. Un <strong>bit</strong> vaut 0 ou 1 ; n bits donnent 2<sup>n</sup> valeurs. Un <strong>octet</strong> = 8 bits = 256 valeurs.</p>
<p><strong>Unités.</strong> 1 ko = 10<sup>3</sup> octets, 1 Mo = 10<sup>6</sup>, 1 Go = 10<sup>9</sup>, 1 To = 10<sup>12</sup>.</p>
<p><strong>Texte.</strong> Un numéro par caractère (table ASCII, UTF-8 pour les accents) : codage <strong>exact</strong>.</p>
<p><strong>Image.</strong> Des <strong>pixels</strong> ; la <strong>définition</strong> est leur nombre ; chaque couleur, trois octets (RVB). Taille = pixels × 3 octets.</p>
<p><strong>Son.</strong> <strong>Échantillonnage</strong> (mesures par seconde) et <strong>quantification</strong> (bits par mesure). Image et son, captés par un capteur, sont des <strong>approximations</strong> : plus de précision, plus de données.</p>
<p><strong>Compression.</strong> Sans perte (ZIP, PNG) ou avec perte (JPEG, MP3).</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>coder et décoder un mot avec la table ASCII</li><li>calculer la taille d'une image</li><li>relier la précision d'une image ou d'un son à son volume de données</li><li>dire si un codage est exact ou approché</li><li>distinguer compression avec et sans perte</li></ul>` },
    ]
  },
  {
    id: "c1.2", num: "1.2", titre: "Fichiers et métadonnées", resume: "Format, extension, taille, stockage ; formats ouverts ; ce que révèlent les métadonnées",
    etapes: [
      { t: "qcm", titre: "Le fichier qui ne s'ouvre pas", q: "Inès reçoit de sa correspondante un fichier « expose.pages ». Sur l'ordinateur du lycée, aucun logiciel ne parvient à l'ouvrir. Pourquoi ?",
        choix: ["Le fichier est forcément abîmé.", "Il est trop gros.", "Son format est celui d'un logiciel qui n'est pas installé sur cet ordinateur.", "Il contient un virus."], bon: 2,
            retours: ["Un fichier abîmé, cela arrive, mais « forcément » est trop fort. Regarde plutôt la fin de son nom.", "Un fichier trop gros s'ouvre lentement, ou pas du tout, mais ici aucun logiciel ne le reconnaît. Regarde la fin de son nom.", "", "Rien ne l'indique : un antivirus le signalerait. Regarde plutôt la fin de son nom."],
        expl: "L'extension « .pages » est celle du traitement de texte d'Apple. Le contenu est intact, mais il faut une application capable de lire ce format. Un format ouvert, comme le PDF ou l'ODT, aurait évité le problème." },
      { t: "lecon", titre: "Qu'est-ce qu'un fichier ?",
        texte: `<p>Un <strong>fichier</strong> est un ensemble de données enregistrées sous un nom, sur un support de <strong>stockage</strong> : disque de l'ordinateur, clé USB, carte mémoire, serveur distant (le « nuage »).</p>
<p>Il est décrit par :</p>
<ul><li>son <strong>nom</strong> et son <strong>extension</strong> (« .png », « .csv », « .mp3 »), qui indique son format ;</li><li>son <strong>format</strong> : la façon dont les données sont rangées à l'intérieur. Seules les <strong>applications</strong> qui connaissent ce format peuvent l'ouvrir ;</li><li>sa <strong>taille</strong>, en octets ;</li><li>son <strong>emplacement</strong> et ses <strong>métadonnées</strong> : date de création, auteur…</li></ul>
<p>Un <strong>format ouvert</strong> est décrit publiquement et utilisable librement : n'importe qui peut écrire un logiciel qui le lit, aujourd'hui comme dans trente ans (TXT, CSV, PNG, HTML, ODT, PDF). Un <strong>format propriétaire</strong> est contrôlé par une entreprise, qui décide de son évolution et de ce qu'elle en publie : on dépend souvent de ses logiciels.</p>
<p>Un format est <strong>modifiable</strong> s'il est prévu pour qu'on retravaille le contenu (ODT, CSV). D'autres sont prévus surtout pour être lus ou diffusés (PDF, MP3).</p>` },
      { t: "tri", titre: "Quel type de contenu ?", q: "D'après son extension, que contient chaque fichier ?",
        categories: ["Texte ou tableau", "Image", "Son", "Vidéo"],
        items: [
          { txt: "notes_2de4.csv", cat: 0, expl: "CSV : un tableau, valeurs séparées par des virgules ou des points-virgules.", retour: "Le nom parle de notes : des nombres rangés en lignes et en colonnes." },
          { txt: "vacances.jpg", cat: 1, expl: "JPEG : une photo compressée avec perte.", retour: "C'est le format le plus courant des appareils photo." },
          { txt: "capture.png", cat: 1, expl: "PNG : une image compressée sans perte.", retour: "Une capture d'écran, est-ce que cela se lit, se regarde ou s'écoute ?" },
          { txt: "podcast.mp3", cat: 2, expl: "MP3 : un son compressé avec perte.", retour: "Tu as rencontré ce format au chapitre 1.1, avec la compression." },
          { txt: "lettre.odt", cat: 0, expl: "ODT : un texte, format ouvert des suites bureautiques libres.", retour: "Avec quelle sorte de logiciel écrit-on une lettre ?" },
          { txt: "match.mp4", cat: 3, expl: "MP4 : une vidéo.", retour: "Le « 3 » de MP3 et le « 4 » de MP4 changent tout : l'un s'écoute, l'autre se regarde aussi." },
        ] },
      { t: "quiz", titre: "Décrire un fichier",
        doc: `<table class="donnees"><thead><tr><th colspan="2">Propriétés du fichier</th></tr></thead><tbody><tr><th>Nom</th><td>releve_meteo.csv</td></tr><tr><th>Taille</th><td>24 ko</td></tr><tr><th>Emplacement</th><td>Clé USB / Cours / données</td></tr><tr><th>Modifié le</th><td>12/03/2027 à 18 h 05</td></tr></tbody></table>`,
        questions: [
          { q: "Que contient probablement ce fichier ?", choix: ["Une photo du ciel.", "Un enregistrement sonore.", "Un tableau de mesures météorologiques."], bon: 2,
            retours: ["Une photo aurait une extension comme .jpg ou .png.", "Un son aurait une extension comme .mp3.", ""], expl: "L'extension .csv désigne un tableau de valeurs, lisible comme du texte." },
          { q: "Avec quelles applications peut-on l'ouvrir ?", choix: ["Seulement avec le logiciel qui l'a créé.", "Avec un tableur, un éditeur de texte ou un programme Python : le format CSV est ouvert.", "Avec un lecteur de musique."], bon: 1,
            retours: ["Ce serait le cas d'un format propriétaire. Le CSV est-il contrôlé par une entreprise ?", "", "Un lecteur de musique ne connaît que les formats de son."],
            jumelle: { q: "Lina enregistre son exposé au format ODT. Son amie n'a pas le même logiciel. Pourra-t-elle l'ouvrir ?", choix: ["Oui, avec tout traitement de texte qui connaît ce format ouvert.", "Non, il lui faut exactement le même logiciel que Lina.", "Oui, avec n'importe quelle application, même un lecteur de musique."], bon: 0, retours: ["", "Ce serait souvent vrai d'un format propriétaire. L'ODT est décrit publiquement.", "L'application doit tout de même connaître ce format."], expl: "Le format ODT est public : plusieurs logiciels le lisent." }, expl: "C'est l'avantage d'un format ouvert." },
          { q: "Combien d'octets environ occupe-t-il ?", nombre: 24000, expl: "1 ko = 1 000 octets.",
            retours: { 24: "24, c'est le nombre de kilooctets. Convertis-le en octets.", 24000000: "Ce serait 24 Mo. Que veut dire « kilo » ?", 192000: "Tu as compté des bits. On demande des octets.", 24576: "Tu as utilisé 1 024 octets, la valeur d'un kibioctet (Kio). Ici, l'unité est le kilooctet (ko)." }, sinon: "Lis la taille dans le tableau, puis convertis-la : « kilo » veut dire mille." },
          { q: "Où est-il stocké ?", choix: ["Sur une clé USB.", "Sur un serveur distant.", "Dans la mémoire du processeur."], bon: 0,
            retours: ["", "Un serveur distant apparaîtrait comme un espace en ligne. Relis la ligne « Emplacement ».", "Le processeur calcule, il ne conserve pas les fichiers. Relis la ligne « Emplacement »."], expl: "L'emplacement l'indique." },
        ] },
      { t: "tri", titre: "Ouvert ou propriétaire ?", q: "Classe ces formats.", categories: ["Format ouvert", "Format propriétaire"],
        items: [
          { txt: "CSV, pour les tableaux de données", cat: 0, expl: "Un format texte simple, décrit publiquement.", retour: "Peut-on l'ouvrir avec un tableur, un éditeur de texte ou un programme Python, au choix ?" },
          { txt: "PSD, le format du logiciel Photoshop", cat: 1, expl: "Contrôlé par l'entreprise Adobe, pour son logiciel.", retour: "Qui décide de l'évolution de ce format ?" },
          { txt: "PNG, pour les images", cat: 0, expl: "Une norme publique.", retour: "N'importe quel navigateur et n'importe quel logiciel d'image l'affichent. Que faut-il pour cela ?" },
          { txt: "HTML, pour les pages web", cat: 0, expl: "Une norme publique du Web.", retour: "Tous les navigateurs, de marques différentes, lisent les mêmes pages. Que faut-il pour cela ?" },
          { txt: "Pages, le format du traitement de texte d'Apple", cat: 1, expl: "Contrôlé par Apple, pour son logiciel.", retour: "Souviens-toi du fichier d'Inès, au début du chapitre." },
        ] },
      { t: "tri", numero: 9, titre: "À modifier ou à lire ?", q: "Chaque fichier est-il dans un format prévu pour être modifié, ou prévu surtout pour être lu ou diffusé ?",
        categories: ["Prévu pour être modifié", "Prévu surtout pour être lu ou diffusé"],
        items: [
          { txt: "Un exposé en ODT, que le groupe complète à tour de rôle.", cat: 0, expl: "ODT est un format de traitement de texte.", retour: "Le groupe doit pouvoir ajouter des phrases." },
          { txt: "La convocation d'un examen en PDF.", cat: 1, expl: "Le PDF garde la même mise en page partout, mais se modifie difficilement.", retour: "Le lycée souhaite-t-il que l'élève change l'heure de sa convocation ?" },
          { txt: "Une table de mesures en CSV.", cat: 0, expl: "On peut y ajouter, corriger ou trier des lignes avec un tableur.", retour: "Que fait-on d'une table de mesures quand une nouvelle mesure arrive ?" },
          { txt: "Une chanson en MP3.", cat: 1, expl: "Les voix et les instruments y sont déjà mélangés.", retour: "Pourrais-tu retirer seulement la batterie de ce fichier ?" },
          { txt: "Le projet de montage d'une vidéo, avec ses pistes séparées.", cat: 0, expl: "On peut encore déplacer une séquence ou changer la musique.", retour: "Les pistes sont encore séparées : à quoi cela sert-il ?" },
          { txt: "La vidéo terminée en MP4, mise en ligne.", cat: 1, expl: "Elle est faite pour être regardée ; on garde le projet pour la modifier.", retour: "Compare avec le projet de montage : où peut-on encore déplacer une séquence ?" }
        ] },
      { t: "lecon", titre: "Les métadonnées",
        texte: `<p>Les <strong>métadonnées</strong> sont des données qui décrivent d'autres données. Un fichier contient son contenu, mais aussi, souvent, des informations sur ce contenu.</p>
<p>Une photo prise avec un téléphone contient en général :</p>
<ul><li>la date et l'heure de la prise de vue ;</li><li>le modèle de l'appareil et ses réglages ;</li><li>les <strong>coordonnées GPS</strong> du lieu, si la localisation est activée.</li></ul>
<aside class="retenir">Les métadonnées peuvent révéler <strong>plus que le contenu</strong> : une photo anodine de son chat, prise dans sa chambre, peut indiquer l'adresse de son domicile. Certains réseaux sociaux retirent ces métadonnées à la publication, mais un envoi par courriel les conserve en général. On peut les voir et les supprimer dans les propriétés du fichier, ou désactiver la localisation de l'appareil photo.</aside>` },
      { t: "quiz", titre: "Ce que dit une photo",
        intro: "Léo envoie à un inconnu rencontré en ligne la photo de son nouveau vélo, posé devant chez lui. Voici les métadonnées du fichier.",
        doc: `<table class="donnees"><tbody><tr><th>Date de prise de vue</th><td>samedi 6 mars 2027, 9 h 12</td></tr><tr><th>Appareil</th><td>téléphone, objectif arrière</td></tr><tr><th>Latitude</th><td>46,5802° N</td></tr><tr><th>Longitude</th><td>0,3404° E</td></tr><tr><th>Définition</th><td>4 000 × 3 000 pixels</td></tr><tr><th>Taille</th><td>3,4 Mo</td></tr></tbody></table>`,
        questions: [
          { q: "Que peut apprendre l'inconnu, sans même regarder la photo ?", choix: ["Rien de plus que ce qu'on voit.", "L'endroit précis où se trouve le domicile de Léo, et l'heure où il y était.", "Le prix du vélo."], bon: 1,
            retours: ["Relis les métadonnées : lesquelles ne se voient pas sur l'image ?", "", "Aucune ligne du tableau ne parle de prix. Que donnent la latitude et la longitude ?"], expl: "Les coordonnées GPS situent le lieu à quelques mètres près." },
          { q: "La photo fait 4 000 × 3 000 pixels mais seulement 3,4 Mo. Pourquoi ?", choix: ["Elle est compressée avec perte (JPEG).", "Elle est en noir et blanc.", "Les métadonnées sont mal écrites."], bon: 0,
            retours: ["", "Rien ne l'indique. Souviens-toi du chapitre 1.1 : comment réduit-on la taille d'une image ?", "Les métadonnées ne changent presque pas la taille. Souviens-toi du chapitre 1.1."], expl: "Sans compression, elle occuperait 36 Mo." },
          { q: "Quel réflexe Léo aurait-il dû avoir ?", choix: ["Envoyer la photo en plus haute définition.", "Supprimer les métadonnées de localisation avant l'envoi, ou désactiver la localisation de l'appareil photo, et se méfier d'un inconnu.", "Renommer le fichier."], bon: 1,
            retours: ["Une définition plus haute montre encore plus de détails, et ne retire aucune métadonnée.", "", "Le nom du fichier change, mais que deviennent la date et le lieu ?"], expl: "Renommer ne change pas les métadonnées." },
        ] },
      { t: "probleme", numero: 10, titre: "Huit photos sans importance",
        texte: `<p>Sami veut partager huit photos avec un groupe où il ne connaît pas tout le monde. On n'y voit ni son visage, ni son adresse. Sa sœur affiche les métadonnées des fichiers et lui dit : « Attends un peu. »</p><p>Mène l'enquête à sa place. Personnage et coordonnées sont inventés.</p>`,
        doc: `<table class="donnees etroit"><thead><tr><th>N°</th><th>On y voit</th><th>Prise le</th><th>Latitude ; longitude</th></tr></thead><tbody>${
          [["un chat", "lun. 8 mars, 21 h 40", 0], ["un cahier", "mar. 9 mars, 10 h 15", 1], ["des pâtes", "mar. 9 mars, 20 h 05", 0], ["un ballon", "mer. 10 mars, 14 h 20", 2], ["un bol", "jeu. 11 mars, 7 h 10", 0], ["des baskets", "mer. 17 mars, 14 h 05", 2], ["un sandwich", "jeu. 18 mars, 12 h 30", 1], ["un dessin", "ven. 19 mars, 22 h 15", 0]].map(([v, d, l], k) => `<tr><td>${k + 1}</td><td>${v}</td><td>${d}</td><td>${["46,581 ; 0,362", "46,592 ; 0,373", "46,574 ; 0,384"][l]}</td></tr>`).join("")}</tbody></table>`,
        parties: [
          { titre: "Regrouper les photos par lieu", texte: `<p>Trois lieux apparaissent. Pour chacun, compte les photos, puis celles qui ont été prises avant 8 h ou après 20 h.</p>`,
            colonnes: ["Photos", "Avant 8 h ou après 20 h"], lignes: [{ nom: "Lieu A (46,581)", v: [4, 4] }, { nom: "Lieu B (46,592)", v: [2, 0] }, { nom: "Lieu C (46,574)", v: [2, 0] }],
            retour: (v, nom, a) => v[0] !== a[0] ? "recompte les lignes qui portent cette latitude." : "relis l'heure de chacune de ces photos.",
            indices: ["Pour le lieu A, entoure toutes les lignes de latitude 46,581, puis lis leurs heures."],
            bilan: `Chaque photo est banale. Mais où est-on, d'habitude, tard le soir et tôt le matin ? Et un mardi à 10 h 15 ?` },
          { titre: "Arrondir pour se cacher ?", texte: `<p>Sami répond : « J'arrondis les coordonnées, et on ne saura plus où j'habite. » Un degré de latitude correspond à environ <strong>111 km</strong> sur le terrain.</p><p>Pour chaque arrondi, calcule la distance qui correspond à un écart de 1 sur la dernière décimale de la latitude (par exemple 0,001 degré), en mètres. Puis arrondis les coordonnées des trois lieux et compte combien restent différents.</p>`,
            colonnes: ["Distance (m)", "Lieux différents"], lignes: [{ nom: "3 décimales", v: [111, 3] }, { nom: "2 décimales", v: [1110, 3] }, { nom: "1 décimale", v: [11100, 1] }],
            retour: (v, nom, a) => v[0] !== a[0] ? (Math.abs(v[0] * 1000 - a[0]) < 1e-6 ? "tu as répondu en kilomètres. On demande des mètres." : "111 km = 111 000 m. Multiplie par 0,001 pour trois décimales, par 0,01 pour deux, par 0,1 pour une.") : "arrondis la latitude et la longitude de chaque lieu, puis compare les trois résultats.",
            indices: ["Pour trois décimales : 111 000 × 0,001.", "Avec deux décimales, le lieu A devient 46,58 ; 0,36. Fais de même pour B et C."],
            bilan: `Avec deux décimales, l'adresse n'est plus précise : l'écart atteint le kilomètre. Mais les trois lieux se distinguent toujours. Qu'est-ce qu'un inconnu peut encore deviner ?` },
          { titre: "Conseiller Sami", texte: `<p>Rédige ta réponse à Sami, en cinq à dix lignes. Que peut deviner un inconnu avec ces huit photos ? En est-il certain ? Arrondir suffit-il ? Que doit faire Sami avant de partager ses photos ?</p>`,
            redaction: { min: 150,
              criteres: ["Je dis ce que chaque lieu représente probablement, en citant des heures ou des jours.", "Je distingue ce qui est enregistré dans le fichier et ce qui est deviné.", "J'explique pourquoi arrondir à deux décimales ne suffit pas.", "Je propose au moins une action efficace avant le partage."],
              modele: `<p><strong>Ce qu'on devine.</strong> Le lieu A est sans doute le domicile de Sami : les quatre photos y sont prises le soir ou tôt le matin. Le lieu B est probablement son lycée : un mardi à 10 h 15, un jeudi à 12 h 30. Au lieu C, il semble avoir une activité le mercredi vers 14 h.</p><p><strong>Est-ce certain ?</strong> Non. Les dates et les coordonnées sont enregistrées, mais « domicile » ou « lycée » sont des déductions. Huit photos, c'est peu. Elles suffisent pourtant à donner des idées à quelqu'un de mal intentionné.</p><p><strong>Arrondir ?</strong> À deux décimales, l'adresse exacte est cachée, mais les habitudes restent visibles : trois lieux, avec leurs jours et leurs heures.</p><p><strong>Mon conseil.</strong> Supprimer la localisation et la date dans les copies à partager, et garder les originaux pour soi. Désactiver la localisation de l'appareil photo. Regarder aussi l'image : une plaque de rue ou un maillot de club en disent autant que des coordonnées.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>Un degré de longitude est plus court qu'un degré de latitude : à la latitude L, il mesure environ 111 × cos(L) kilomètres. Combien mesure-t-il à la latitude 46,6° ?</p><p><em>Réponse : 111 × cos(46,6°) ≈ 76 km.</em></p></details>` } }
        ],
        expl: "Une métadonnée seule dit peu ; plusieurs, mises ensemble, racontent des habitudes. On les supprime dans la copie qu'on partage." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "L'extension d'un fichier indique…", choix: ["son auteur.", "son format.", "sa date.", "son emplacement."], bon: 1,
            retours: ["L'auteur se trouve parfois dans les métadonnées, pas dans l'extension.", "", "La date est une métadonnée. L'extension, ce sont les lettres après le point.", "L'emplacement dit où le fichier est rangé. L'extension, ce sont les lettres après le point."], expl: ".png, .csv, .mp3…" },
          { q: "Un format ouvert…", choix: ["est gratuit à télécharger.", "n'est pas compressé.", "ne contient pas de métadonnées.", "est décrit publiquement, ce qui permet à tout logiciel de le lire."], bon: 3,
            retours: ["« Ouvert » ne parle pas du prix : c'est la description du format qui est publique.", "PNG est à la fois ouvert et compressé.", "Un fichier dans un format ouvert peut contenir des métadonnées, comme les autres.", ""],
            jumelle: { q: "Une mairie veut que ses archives restent lisibles dans cinquante ans. Quel choix est le plus sûr ?", choix: ["Un format décrit publiquement.", "Le format du logiciel le plus vendu cette année.", "Le format qui donne les plus petits fichiers."], bon: 0, retours: ["", "L'entreprise peut disparaître ou changer son format.", "Un petit fichier que plus aucun logiciel ne lit ne sert à rien."], expl: "On pourra toujours écrire un logiciel qui lit un format public." }, expl: "On ne dépend pas d'une seule entreprise." },
          { q: "Les métadonnées d'une photo peuvent contenir…", choix: ["le lieu de la prise de vue.", "les pensées du photographe.", "le mot de passe du téléphone.", "le nombre d'amis de l'auteur."], bon: 0,
            retours: ["", "L'appareil n'enregistre que ce qu'il mesure ou connaît.", "Aucun appareil n'écrit un mot de passe dans une photo.", "Cette information appartient au réseau social, pas au fichier."], expl: "Si la localisation est activée." },
          { q: "Renommer « maison.jpg » en « chat.jpg »…", choix: ["supprime ses métadonnées.", "change son format.", "ne change ni son contenu ni ses métadonnées.", "le compresse."], bon: 2,
            retours: ["La date et le lieu sont écrits à l'intérieur du fichier. Le nom est à l'extérieur.", "L'extension reste .jpg, et le contenu n'est pas converti.", "", "Compresser modifie les données. Ici, seul le nom change."],
            jumelle: { q: "Nina remplace « .odt » par « .pdf » dans le nom de son fichier. Que se passe-t-il ?", choix: ["Les données ne changent pas : le fichier n'est pas converti.", "Le fichier devient un vrai PDF.", "Le fichier est compressé."], bon: 0, retours: ["", "Pour convertir, il faut une application qui réécrit les données, par exemple avec « Exporter au format PDF ».", "La taille ne change pas : seul le nom est différent."], expl: "L'extension annonce un format, elle ne le fabrique pas. Le lecteur de PDF affichera sans doute une erreur." }, expl: "Seul le nom change." },
          { q: "Un fichier .csv contient…", choix: ["un tableau de valeurs.", "une vidéo.", "un son.", "une image."], bon: 0,
            retours: ["", "Une vidéo aurait une extension comme .mp4.", "Un son aurait une extension comme .mp3.", "Une image aurait une extension comme .png ou .jpg."], expl: "Lisible par un tableur ou un éditeur de texte." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Fichier.</strong> Des données enregistrées sous un nom, sur un support de stockage. On le décrit par son <strong>format</strong> (indiqué par l'<strong>extension</strong>), sa <strong>taille</strong>, son <strong>emplacement</strong> et ses <strong>métadonnées</strong>.</p>
<p><strong>Applications.</strong> Seules celles qui connaissent le format peuvent ouvrir un fichier. Un <strong>format ouvert</strong> (CSV, PNG, HTML, ODT, PDF) est décrit publiquement ; un <strong>format propriétaire</strong> rend dépendant d'une entreprise. Un format est <strong>modifiable</strong> (ODT) ou prévu surtout pour être lu (PDF).</p>
<p><strong>Métadonnées.</strong> Des données sur les données : date, appareil, lieu GPS. Elles peuvent révéler plus que le contenu.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>décrire un fichier : format, extension, taille, métadonnées, stockage</li><li>dire quelles applications peuvent l'ouvrir</li><li>distinguer format ouvert et format propriétaire</li><li>repérer ce que révèlent les métadonnées d'une photo</li></ul>` },
    ]
  },
  {
    id: "c1.3", num: "1.3", titre: "Des données en tables", resume: "Enregistrements et descripteurs, filtrer et trier pour répondre à une question",
    etapes: [
      { t: "lecon", titre: "Organiser des données en table",
        texte: `<p>Pour exploiter des données nombreuses, on les range dans une <strong>table</strong> :</p>
<ul><li>chaque <strong>ligne</strong> est un <strong>enregistrement</strong> : un objet décrit (une application, un élève, une ville) ;</li><li>chaque <strong>colonne</strong> est un <strong>descripteur</strong> : une caractéristique de cet objet (catégorie, âge minimal…) ;</li><li>chaque case contient une <strong>valeur</strong>.</li></ul>
<p>Deux opérations permettent d'en tirer des informations qu'on ne voyait pas :</p>
<ul><li><strong>filtrer</strong> : ne garder que les enregistrements qui vérifient une condition (« catégorie = jeu », « minutes par jour &gt; 60 ») ;</li><li><strong>trier</strong> : ranger les enregistrements dans l'ordre croissant ou décroissant d'un descripteur.</li></ul>
<p>Le format CSV, ouvert, est le plus utilisé pour échanger des tables, par exemple les données publiques ouvertes de l'État et des collectivités.</p>` },
      { t: "quiz", titre: "Explorer une table", widget: "table", table: APPLIS,
        intro: "Une classe de seconde a relevé quatorze applications qu'elle utilise (noms inventés). Filtre et trie la table pour répondre.",
        questions: [
          { q: "Combien d'enregistrements la table contient-elle, et combien de descripteurs ?", choix: ["6 enregistrements, 14 descripteurs", "14 enregistrements, 6 descripteurs", "14 enregistrements, 14 descripteurs"], bon: 1,
            retours: ["Tu as échangé les deux mots : un enregistrement est une ligne.", "", "Compte les colonnes : chacune est un descripteur."], expl: "Une ligne par application, une colonne par caractéristique." },
          { q: "Combien d'applications sont de catégorie « jeu » ?", nombre: 3, expl: "Filtre : Catégorie = jeu.",
            retours: { 0: "Vérifie l'orthographe de la valeur : « jeu », au singulier.", 11: "11, ce sont les applications qui ne sont pas des jeux.", 14: "14, c'est toute la table. Le filtre est-il bien ajouté ?" }, sinon: "Choisis le descripteur « Catégorie », la condition « = », écris « jeu », puis clique sur « Ajouter »." },
          { q: "Parmi les réseaux sociaux, lequel est utilisé le plus longtemps par jour ?", choix: ["Lumo", "Snapix", "Mozza"], bon: 0,
            retours: ["", "Snapix est le premier pour les types de données. Ici, on compare les minutes par jour.", "Mozza est le dernier des trois. Vérifie l'ordre du tri : croissant ou décroissant ?"], expl: "Filtre Catégorie = réseau social, puis tri décroissant sur Minutes par jour : Lumo, 95 minutes." },
          { q: "Combien d'applications sont accessibles à un élève de 12 ans (âge minimal inférieur ou égal à 12) ?", nombre: 5, expl: "Filtre : Âge minimal ≤ 12.",
            retours: { 4: "Tu as sans doute utilisé « < ». Une application autorisée dès 12 ans convient aussi.", 1: "Tu n'as gardé que l'âge exact de 12 ans. Un élève de 12 ans a aussi le droit d'utiliser une application autorisée dès 7 ans.", 9: "9, ce sont les applications interdites à un élève de 12 ans.", 10: "Le sens de la condition est inversé : l'âge minimal doit être inférieur ou égal à 12." }, sinon: "Retire les anciens filtres, puis filtre sur « Âge minimal »." },
        ] },
      { t: "quiz", titre: "Croiser deux conditions", widget: "table", table: APPLIS,
        intro: "Combine deux filtres : ils s'appliquent ensemble.",
        questions: [
          { q: "Combien d'applications avec publicité collectent au moins 10 types de données ?", nombre: 5, expl: "Filtres : Publicité = oui, et Types de données ≥ 10.",
            retours: { 8: "8, ce sont toutes les applications avec publicité. Ajoute la seconde condition.", 3: "3, ce sont celles qui collectent moins de 10 types de données. Vérifie le sens de la condition.", 0: "Vérifie les valeurs écrites dans les deux filtres." }, sinon: "Ajoute deux filtres : un sur « Publicité », un sur « Types de données collectées ».",
            jumelle: { q: "Garde le filtre « Publicité = oui ». Combien de ces applications sont utilisées plus de 60 minutes par jour ?", nombre: 4, expl: "Lumo, Vidéa, Snapix et Kartel. Rythmo, avec exactement 60 minutes, ne convient pas.", retours: { 5: "« Plus de 60 » n'inclut pas 60.", 8: "Le second filtre manque." }, sinon: "Remplace le filtre sur les types de données par un filtre sur les minutes par jour." } },
          { q: "Parmi les applications sans publicité, quel est le plus grand nombre de types de données collectées ?", nombre: 9,
            retours: { 18: "18, c'est le maximum de toute la table. Garde seulement les applications sans publicité.", 2: "2, c'est le plus petit. Vérifie l'ordre du tri.", 6: "6, c'est le nombre d'applications sans publicité." }, sinon: "Filtre sur « Publicité = non », puis trie par « Types de données collectées ».",
            expl: "Filtre Publicité = non, puis tri décroissant : 9 (Mozza)." },
          { q: "Que suggère cette comparaison ?", choix: ["Que les applications financées par la publicité tendent à collecter davantage de données.", "Qu'il n'y a aucun lien.", "Que les applications sans publicité sont plus chères."], bon: 0,
            retours: ["", "Compare les maximums : 9 sans publicité, 18 avec.", "La table ne contient aucun prix : on ne peut rien en dire."], expl: "Sur ces quatorze applications, c'est le cas. Pour l'affirmer en général, il faudrait bien plus de données : la question 2 revient sur les modèles économiques." },
        ] },
      { t: "lecon", titre: "Construire sa propre table",
        texte: `<p>Avant de recueillir des données, par exemple par un sondage de la classe, on choisit ses descripteurs avec soin :</p>
<ul><li>un descripteur par information, avec un nom clair ;</li><li>des valeurs <strong>de même type</strong> dans une colonne : des nombres, ou des catégories prises dans une liste fixée à l'avance (« oui » ou « non », plutôt que « ouais », « Oui », « o ») ;</li><li>une unité précisée (minutes, euros) ;</li><li>aucune donnée personnelle inutile : un sondage anonyme n'a pas besoin des noms.</li></ul>
<p><strong>À faire en classe.</strong> Construis avec ta classe une table à partir d'un petit sondage (temps d'écran, moyen de transport, nombre d'applications…) ou d'un jeu de données ouvert, puis pose et résous trois questions par filtrage et tri.</p>` },
      { t: "tri", titre: "Une bonne table ?", q: "Une classe prépare un sondage sur les trajets domicile-lycée. Chaque choix est-il bon, ou à revoir ?", categories: ["Bon choix", "À revoir"],
        items: [
          { txt: "Un descripteur « Durée du trajet (minutes) », avec des nombres.", cat: 0, expl: "Type et unité clairs : on pourra trier et calculer.", retour: "Pourra-t-on trier cette colonne et calculer une moyenne ?" },
          { txt: "Un descripteur « Trajet », où chacun décrit son trajet en une phrase.", cat: 1, expl: "Du texte libre ne se filtre ni ne se trie bien.", retour: "Comment filtrer « tous ceux qui viennent en bus » si chacun écrit une phrase différente ?" },
          { txt: "Un descripteur « Moyen de transport », à choisir dans la liste : à pied, vélo, bus, voiture.", cat: 0, expl: "Des catégories fixées à l'avance.", retour: "Tout le monde écrira-t-il « bus » de la même façon ? Qu'est-ce qui le garantit ?" },
          { txt: "Un descripteur « Adresse du domicile ».", cat: 1, expl: "Une donnée personnelle inutile pour répondre à la question.", retour: "A-t-on besoin de cette information pour étudier les trajets ? Que révèle-t-elle ?" },
          { txt: "Un descripteur « Distance », où certains écrivent des kilomètres et d'autres des mètres.", cat: 1, expl: "Il faut une seule unité, précisée dans le nom du descripteur.", retour: "Si l'on trie cette colonne, 800 (mètres) passera-t-il avant ou après 5 (kilomètres) ?" },
        ] },
      { t: "probleme", numero: 7, titre: "Le vélo plus rapide que le bus ?", widget: "table",
        table: { champs: ["Élève", "Transport", "Distance (km)", "Durée (min)"], lignes: [
          [1, "vélo", 1.5, 10], [2, "bus", 6, 25], [3, "vélo", 2, 11], [4, "bus", 7, 27], [5, "vélo", 6, 28], [6, "bus", 2, 9],
          [7, "bus", 8, 29], [8, "vélo", 2.5, 13], [9, "bus", 3, 11], [10, "vélo", 7, 32], [11, "bus", 9, 31], [12, "vélo", 3, 14]] },
        texte: `<p>Le journal du lycée a interrogé douze élèves sur leur trajet du matin. Il titre en une :</p><p><strong>« Du domicile au lycée, le vélo est plus rapide que le bus ! »</strong></p><p>Est-ce vrai ? Vérifie avec les données du sondage (inventées). Tu peux filtrer et trier la table, et prendre ta calculatrice.</p>`,
        parties: [
          { titre: "Refaire le calcul du journal", texte: `<p>Pour chaque moyen de transport, donne le nombre d'élèves et la durée moyenne du trajet.</p>`,
            colonnes: ["Élèves", "Durée moyenne (min)"], lignes: [{ nom: "Vélo", v: [6, 18] }, { nom: "Bus", v: [6, 22] }],
            retour: (v, nom, a) => v[0] !== a[0] ? "filtre sur le descripteur « Transport » et lis le nombre d'enregistrements." : v[1] === a[0] * a[1] ? "tu as la somme des durées. Il reste à la diviser par le nombre d'élèves." : "additionne les durées de ces six élèves, puis divise par 6.",
            indices: ["Pour le vélo : filtre « Transport = vélo », puis additionne les six durées et divise par 6."],
            bilan: `Le calcul du journal est exact : 18 minutes contre 22. Mais les cyclistes et les usagers du bus font-ils les mêmes trajets ? Trie la table par distance.` },
          { titre: "Comparer ce qui est comparable", texte: `<p>Sépare les trajets courts (3 km ou moins) et les trajets longs (plus de 3 km), puis refais les calculs. Deux filtres s'appliquent ensemble.</p>`,
            colonnes: ["Élèves", "Durée moyenne (min)"], lignes: [{ nom: "Court, vélo", v: [4, 12] }, { nom: "Court, bus", v: [2, 10] }, { nom: "Long, vélo", v: [2, 30] }, { nom: "Long, bus", v: [4, 28] }],
            retour: (v, nom, a) => v[0] !== a[0] ? "vérifie tes deux filtres. Un trajet de 3 km exactement est un trajet court." : v[1] === a[0] * a[1] ? "tu as la somme des durées. Il reste à la diviser par le nombre d'élèves." : "refais la moyenne avec les seuls élèves affichés.",
            indices: ["Pour « Court, vélo » : « Transport = vélo » et « Distance (km) ≤ 3 ».", "Pour les trajets longs, remplace « ≤ 3 » par « > 3 »."],
            bilan: `Sur les trajets courts, le bus est plus rapide. Sur les trajets longs aussi. Et pourtant, tous trajets confondus, c'est le vélo ! Regarde combien d'élèves compte chaque groupe.` },
          { titre: "Écrire au journal", texte: `<p>Rédige un message à la rédaction, en cinq à dix lignes. Son calcul est-il faux ? Et sa conclusion ? Explique ce qui se passe et propose un titre plus honnête.</p>`,
            redaction: { min: 150,
              criteres: ["Je dis que les moyennes du journal sont exactes, mais que sa conclusion ne l'est pas.", "J'explique le rôle de la distance.", "Je cite au moins deux moyennes calculées.", "Je propose un titre que les données permettent d'affirmer.", "Je donne une limite du sondage."],
              modele: `<p>Vos moyennes sont exactes : 18 minutes à vélo, 22 minutes en bus. Mais votre conclusion est trompeuse, car vous ne comparez pas les mêmes trajets. Quatre cyclistes sur six habitent à 3 km ou moins, contre deux usagers du bus sur six.</p><p>À distance comparable, c'est l'inverse : 10 minutes en bus contre 12 à vélo pour les trajets courts, et 28 contre 30 pour les longs. Le vélo paraît plus rapide seulement parce que ses trajets sont plus courts.</p><p>Titre proposé : « Dans notre sondage, les cyclistes habitent plus près du lycée ».</p><p>Une limite : douze élèves, c'est très peu, et certains groupes n'en comptent que deux. Il faudrait interroger bien plus d'élèves avant d'affirmer que le bus est plus rapide.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>Imagine que les six cyclistes soient répartis comme les usagers du bus : deux trajets courts et quatre trajets longs, avec les mêmes moyennes de 12 et 30 minutes. Quelle serait leur durée moyenne ?</p><p><em>Réponse : (2 × 12 + 4 × 30) ÷ 6 = 24 minutes, soit plus que les 22 minutes du bus.</em></p></details>` } }
        ],
        expl: "Un calcul exact peut mener à une conclusion fausse. Avant de comparer deux groupes, on cherche le descripteur qui les rend différents : ici, la distance." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Dans une table, un enregistrement correspond à…", choix: ["une colonne.", "une ligne.", "une case.", "le nom de la table."], bon: 1,
            retours: ["Une colonne contient la même caractéristique pour tous les objets : c'est un descripteur.", "", "Une case contient une seule valeur.", "Une table contient plusieurs enregistrements."], expl: "Un objet décrit." },
          { q: "Un descripteur correspond à…", choix: ["une colonne.", "une ligne.", "un fichier.", "un filtre."], bon: 0,
            retours: ["", "Une ligne décrit un objet entier : c'est un enregistrement.", "Un fichier contient toute la table.", "Un filtre utilise un descripteur, mais ce n'est pas la même chose."], expl: "Une caractéristique." },
          { q: "Filtrer une table, c'est…", choix: ["la ranger dans l'ordre.", "supprimer un descripteur.", "ne garder que les enregistrements qui vérifient une condition.", "la compresser."], bon: 2,
            retours: ["C'est trier.", "Un filtre agit sur les lignes, pas sur les colonnes.", "", "La compression réduit la taille du fichier, pas le nombre de lignes affichées."], expl: "« catégorie = jeu »." },
          { q: "Pour trouver l'application la plus utilisée, on…", choix: ["filtre sur le nom.", "trie par nom.", "compte les descripteurs.", "trie par minutes par jour, dans l'ordre décroissant."], bon: 3,
            retours: ["Le nom ne dit rien de la durée d'utilisation.", "On obtiendrait l'ordre alphabétique.", "Les descripteurs sont les colonnes : leur nombre ne dit rien des applications.", ""], expl: "Elle apparaît alors en premier." },
          { q: "Le format le plus courant pour échanger des tables est…", choix: ["MP3.", "CSV.", "PNG.", "PSD."], bon: 1,
            retours: ["MP3 est un format de son.", "", "PNG est un format d'image.", "PSD est le format d'un logiciel de retouche d'images."], expl: "Un format ouvert." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Table.</strong> Chaque ligne est un <strong>enregistrement</strong>, chaque colonne un <strong>descripteur</strong>, chaque case une <strong>valeur</strong>. Format d'échange courant : CSV.</p>
<p><strong>Filtrer.</strong> Garder les enregistrements qui vérifient une ou plusieurs conditions.</p>
<p><strong>Trier.</strong> Ranger les enregistrements selon un descripteur, dans l'ordre croissant ou décroissant.</p>
<p><strong>Bien construire.</strong> Un descripteur par information, des valeurs de même type, une unité, pas de donnée personnelle inutile.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>nommer enregistrements et descripteurs</li><li>filtrer et trier une table pour répondre à une question</li><li>choisir les descripteurs d'une table</li></ul>` },
    ]
  },
  {
    id: "c1.4", num: "1.4", titre: "Traces numériques et droits", resume: "Traces déclarées, enregistrées, déduites ; cookies ; RGPD et droits",
    etapes: [
      { t: "tri", titre: "Ce qu'une application garde sur nous", q: "Maëlys utilise une application de musique. D'où vient chacune de ces informations ?",
        categories: ["Déclarée par Maëlys", "Enregistrée par l'application", "Déduite par l'application"],
        items: [
          { txt: "Sa date de naissance, saisie à l'inscription.", cat: 0, expl: "Elle l'a donnée elle-même.", retour: "Qui a tapé cette information ?" },
          { txt: "Les morceaux écoutés et l'heure de chaque écoute.", cat: 1, expl: "L'application l'enregistre en arrière-plan.", retour: "Maëlys n'a rien saisi. S'agit-il d'un fait relevé, ou d'une conclusion ?" },
          { txt: "« Écoute surtout de la musique triste le soir. »", cat: 2, expl: "Une conclusion tirée de ses écoutes, qu'elle n'a jamais formulée.", retour: "L'application peut-elle mesurer la tristesse, ou l'a-t-elle calculée à partir d'autre chose ?" },
          { txt: "Sa position, quand la localisation est autorisée.", cat: 1, expl: "Le téléphone la transmet.", retour: "Une mesure du téléphone est-elle une conclusion, ou un fait relevé ?" },
          { txt: "« Habite probablement à Poitiers. »", cat: 2, expl: "Déduit des positions récurrentes la nuit.", retour: "Le mot « probablement » est un indice : d'où vient cette phrase ?" },
          { txt: "Son pseudo.", cat: 0, expl: "Choisi par elle.", retour: "Qui a choisi ce nom ?" },
        ] },
      { t: "lecon", titre: "Les traces numériques",
        texte: `<p>Une <strong>application</strong> est un programme conçu pour un usage. Une <strong>plateforme</strong> est une application en ligne qui met en relation des utilisateurs, comme un réseau social.</p>
<p>Chaque usage du numérique laisse des <strong>traces</strong> : des données qui se rapportent à nous. On en distingue trois sortes :</p>
<ul><li>les traces <strong>déclarées</strong> : ce que l'on saisit soi-même (profil, messages, publications) ;</li><li>les traces <strong>enregistrées</strong> par l'application, souvent à notre insu : heures de connexion, pages vues, temps passé, adresse IP, <strong>géolocalisation</strong> ;</li><li>les traces <strong>déduites</strong> : des informations <strong>calculées</strong> à partir des précédentes (centres d'intérêt, domicile, humeur), que l'on n'a jamais données.</li></ul>
<p>Un <strong>cookie</strong>, ou témoin de connexion, est un petit fichier déposé par un site dans le navigateur, qui permet de nous reconnaître d'une visite à l'autre (panier d'achat, connexion). Les cookies dits « tiers », déposés par des régies publicitaires, permettent de nous suivre d'un site à l'autre. En Europe, ceux qui ne sont pas indispensables exigent notre <strong>consentement</strong> : c'est le rôle des bandeaux « Accepter » ou « Refuser ».</p>` },
      { t: "quiz", titre: "L'export de données de Tom",
        intro: "La loi permet à chacun de demander une copie de ses données. Voici un extrait de l'export reçu par Tom, d'une application de vidéos fictive.",
        doc: `<table class="donnees large"><tbody><tr><th>Profil</th><td>pseudo : tom_bmx ; date de naissance : 14/05/2012 ; langue : français</td></tr><tr><th>Connexions</th><td>412 connexions ; plage la plus fréquente : 22 h – 1 h ; adresse IP du domicile</td></tr><tr><th>Positions</th><td>3 840 positions enregistrées ; lieu le plus fréquent la nuit : 46,58° N, 0,34° E</td></tr><tr><th>Vidéos</th><td>9 230 vidéos vues ; durée moyenne de visionnage : 21 s</td></tr><tr><th>Centres d'intérêt estimés</th><td>BMX, jeux de tir, mode masculine, « anxiété scolaire »</td></tr><tr><th>Publicité</th><td>segment : « 13-15 ans, sensible aux promotions de nuit »</td></tr></tbody></table>`,
        questions: [
          { q: "Quelle donnée Tom a-t-il déclarée lui-même ?", choix: ["Sa date de naissance.", "Ses positions.", "Ses centres d'intérêt."], bon: 0,
            retours: ["", "Le téléphone les a relevées : Tom ne les a pas saisies.", "Le mot « estimés » est un indice : qui les a calculés ?"], expl: "Comme son pseudo et sa langue." },
          { q: "Quelles données ont été déduites par l'application ?", choix: ["Le nombre de connexions.", "Les centres d'intérêt estimés et le segment publicitaire.", "La langue."], bon: 1,
            retours: ["Un nombre de connexions se compte : c'est une donnée enregistrée.", "", "Tom l'a choisie dans son profil."], expl: "Tom n'a jamais dit qu'il était anxieux : l'application l'a déduit. Dans l'Union européenne, une plateforme n'a pas le droit de cibler ainsi la publicité envers un mineur (chapitre 2.4)." },
          { q: "Que révèle la ligne « Connexions » sur ses habitudes ?", choix: ["Rien.", "Qu'il ne l'utilise que le week-end.", "Qu'il utilise souvent l'application tard dans la nuit."], bon: 2,
            retours: ["Lis la plage horaire la plus fréquente.", "La ligne ne parle pas des jours de la semaine. Lis la plage horaire.", ""], expl: "De 22 h à 1 h : une information sur son sommeil." },
          { q: "Tom a vu 9 230 vidéos, pendant 21 secondes en moyenne. Combien d'heures cela représente-t-il ? Arrondis à l'unité.", nombre: 54, tol: 0.5, unite: "h",
            retours: { 193830: "C'est la durée en secondes. Une heure compte 3 600 secondes.", 3230: "C'est la durée en minutes. Une heure compte 60 minutes.", 3231: "C'est la durée en minutes. Une heure compte 60 minutes.", 3230.5: "C'est la durée en minutes. Une heure compte 60 minutes." }, sinon: "Calcule d'abord la durée totale en secondes, puis convertis-la en heures.",
            expl: "9 230 × 21 = 193 830 secondes, soit environ 54 heures : plus de deux jours et deux nuits. Tom ne l'a jamais calculé, l'application peut le faire en un instant." },
          { q: "Que peut faire Tom s'il ne veut plus que l'application garde ces données ?", choix: ["Demander leur effacement au responsable du traitement, et retirer l'autorisation de localisation.", "Rien : ces données appartiennent désormais à l'application.", "Changer de pseudo."], bon: 0,
            retours: ["", "Ce sont des données personnelles : la loi donne des droits à Tom.", "Le pseudo change, mais que deviennent les positions et les vidéos vues ?"], expl: "Le RGPD lui donne ce droit, sous certaines conditions : par exemple, une facture doit être conservée." },
        ] },
      { t: "lecon", titre: "Le RGPD et nos droits",
        texte: `<p>Une <strong>donnée personnelle</strong> est une information qui se rapporte à une personne identifiée ou identifiable, directement (nom, photo) ou indirectement (adresse IP, combinaison d'informations).</p>
<p>Elles sont protégées en France par la loi Informatique et libertés (1978) et, dans toute l'Union européenne, par le <strong>Règlement général sur la protection des données</strong> (<strong>RGPD</strong>, 2018). Le <strong>responsable du traitement</strong>, c'est-à-dire l'organisation qui décide de collecter des données et dans quel but, doit dire lesquelles et pourquoi, et ne collecter que celles qui sont nécessaires.</p>
<table class="donnees large"><thead><tr><th>Droit</th><th>Ce qu'il permet</th></tr></thead><tbody>
<tr><th>Accès</th><td>savoir quelles données une organisation détient sur soi, et en obtenir une copie</td></tr>
<tr><th>Rectification</th><td>faire corriger des données inexactes</td></tr>
<tr><th>Opposition</th><td>refuser une utilisation de ses données : toujours possible pour la publicité, à justifier dans les autres cas</td></tr>
<tr><th>Effacement</th><td>obtenir la suppression de ses données, dans certains cas</td></tr></tbody></table>
<p>Ces droits s'exercent par les <strong>réglages</strong> de l'application, ou par une <strong>demande écrite</strong> au responsable du traitement, qui doit répondre dans un délai d'un mois. Sans réponse, on peut saisir la <strong>CNIL</strong>.</p>` },
      { t: "tri", titre: "Quel droit ?", q: "Quel droit chaque personne exerce-t-elle ?", categories: ["Accès", "Rectification", "Opposition", "Effacement"],
        items: [
          { txt: "Nina veut savoir ce que son ancien club de sport conserve sur elle.", cat: 0, expl: "Obtenir une copie de ses données.", retour: "Nina ne veut rien changer ni supprimer : que demande-t-elle ?" },
          { txt: "Sami constate que sa date de naissance est fausse dans le fichier d'un site.", cat: 1, expl: "Faire corriger une donnée inexacte.", retour: "Sami veut-il que la donnée disparaisse, ou qu'elle devienne juste ?" },
          { txt: "Léa ne veut plus recevoir de publicités ciblées.", cat: 2, expl: "Refuser une utilisation de ses données.", retour: "Léa garde son compte. Que refuse-t-elle exactement ?" },
          { txt: "Hugo ferme son compte et veut que tout soit supprimé.", cat: 3, expl: "Obtenir la suppression.", retour: "Hugo ne veut rien corriger : il veut qu'il ne reste rien." },
        ] },
      { t: "lecon", titre: "Ta production : une demande d'effacement",
        criteres: ["L'objet et le droit invoqué (article 17 du RGPD) sont écrits.", "Je donne de quoi retrouver le compte, et aucune donnée inutile.", "Je demande aussi l'effacement des données déduites.", "Le délai d'un mois et la suite prévue (la CNIL) apparaissent.", "Le ton est poli et le message est signé."],
        texte: `<p>Rédige une demande d'effacement adressée au responsable du traitement d'une application fictive (par exemple celle de Tom). Elle doit contenir :</p>
<ol><li>l'objet : « Demande d'effacement de mes données personnelles » ;</li><li>de quoi identifier le compte, et rien de plus : l'adresse électronique du compte, le pseudo ;</li><li>la référence au droit : « En application de l'article 17 du RGPD » ;</li><li>ce qui est demandé : l'effacement de toutes les données, y compris celles qui ont été déduites ;</li><li>le délai : une réponse dans un délai d'un mois ;</li><li>la suite prévue en l'absence de réponse : une plainte auprès de la CNIL.</li></ol>
<p>Avant d'envoyer une vraie demande, on vérifie d'abord si un réglage de l'application permet de supprimer son compte et ses données. Un mineur peut demander à ses parents de faire cette démarche avec lui, surtout avant 15 ans.</p>` },
      { t: "ordre", texte: true, titre: "Exercer ses droits", q: "Range dans l'ordre les étapes pour faire supprimer ses données d'une application.",
        lignes: ["Chercher dans les réglages de l'application une option de suppression du compte et des données.", "À défaut, trouver le contact du responsable du traitement dans la politique de confidentialité.", "Envoyer une demande écrite d'effacement, en citant le RGPD.", "Attendre la réponse, dans un délai d'un mois.", "Sans réponse satisfaisante, déposer une plainte auprès de la CNIL."],
        expl: "Le réglage est le plus rapide ; la demande écrite, le recours ; la CNIL, le dernier recours." },
      { t: "probleme", numero: 9, titre: "Un sondage vraiment anonyme ?",
        texte: `<p>Un groupe a interrogé des élèves de deux classes sur leur sommeil. Il veut publier la table sur le site du lycée : « Aucun souci, on a enlevé les noms. »</p><p>Vérifie. Voici douze lignes de cette table (données inventées). La dernière colonne dit si l'élève dort moins de 6 heures par nuit.</p>`,
        doc: `<table class="donnees etroit"><thead><tr><th>N°</th><th>Classe</th><th>Né ou née en</th><th>Transport</th><th>Moins de 6 h</th></tr></thead><tbody>${
          ["2de 4,mai,vélo,oui", "2de 4,mai,bus,non", "2de 4,janvier,bus,non", "2de 4,septembre,bus,oui", "2de 4,janvier,à pied,non", "2de 4,septembre,bus,oui", "2de 5,mai,bus,non", "2de 5,mai,bus,oui", "2de 5,janvier,à pied,non", "2de 5,mars,bus,non", "2de 5,mars,vélo,oui", "2de 5,septembre,à pied,non"].map((l, k) => `<tr><td>${k + 1}</td>${l.split(",").map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`,
        parties: [
          { titre: "Retrouver Tom", texte: `<p>Tom a répondu au sondage. Un camarade connaît trois choses sur lui. À chaque information ajoutée, combien de lignes peuvent encore être la sienne ?</p>`,
            colonnes: ["Lignes possibles"], lignes: [{ nom: "Né en mai", v: [4] }, { nom: "… et en 2de 4", v: [2] }, { nom: "… et vient à vélo", v: [1] }],
            retour: (v, nom, a) => nom === "Né en mai" ? "compte les lignes « mai » dans les deux classes." : "garde les conditions précédentes et ajoute la nouvelle.",
            indices: ["Procède comme avec des filtres : barre les lignes qui ne conviennent plus."],
            bilan: `Il ne reste qu'une ligne : son camarade sait maintenant que Tom dort moins de 6 heures. Il n'y a pourtant aucun nom dans la table.` },
          { titre: "Supprimer des colonnes", texte: `<p>Le groupe propose d'enlever des colonnes. Dans chaque version, combien d'élèves sont seuls à avoir leur combinaison de valeurs, sans compter la colonne sur le sommeil ?</p>`,
            colonnes: ["Élèves seuls"], lignes: [{ nom: "Classe, mois, transport", v: [8] }, { nom: "Classe, mois", v: [2] }, { nom: "Classe seulement", v: [0] }],
            retour: (v, nom, a) => nom === "Classe, mois, transport" ? "cherche d'abord les lignes identiques deux à deux. Toutes les autres sont seules." : nom === "Classe, mois" ? "cache la colonne « Transport », puis cherche les élèves sans jumeau dans leur classe." : "dans chaque classe, combien d'élèves partagent la même valeur ?",
            indices: ["Avec les trois colonnes, les lignes 4 et 6 sont identiques. Il y a une autre paire.", "Avec la classe et le mois, regarde de près la 2de 5."],
            bilan: `Moins de colonnes, moins d'élèves reconnaissables. Mais être deux ne protège pas toujours : Zoé est en 2de 4, née en septembre. Quelles sont les réponses des deux lignes possibles ?` },
          { titre: "Conseiller le groupe", texte: `<p>Rédige ton avis, en cinq à dix lignes. La table est-elle anonyme ? Le RGPD la concerne-t-il ? Que faut-il publier, et sous quelle forme, pour répondre à la question « Les élèves dorment-ils assez ? »</p>`,
            redaction: { min: 150,
              criteres: ["J'explique comment on retrouve Tom sans son nom.", "Je dis pourquoi ce sont des données personnelles.", "J'explique le cas de Zoé.", "Je propose une publication qui répond à la question sans désigner personne."],
              modele: `<p><strong>Non, la table n'est pas anonyme.</strong> Avec trois informations banales (son mois de naissance, sa classe et son vélo), on retrouve la ligne de Tom, donc sa réponse sur le sommeil. Une personne reconnaissable indirectement est identifiable : ce sont des données personnelles, et le RGPD s'applique.</p><p><strong>Enlever des colonnes aide, mais ne suffit pas toujours.</strong> En gardant la classe et le mois, il y a deux lignes possibles pour Zoé. Les deux réponses sont « oui » : on connaît donc la sienne.</p><p><strong>Mon conseil</strong> : ne pas publier la table, mais un résultat d'ensemble : « 5 élèves sur 12 dorment moins de 6 heures ». Le mois de naissance et le transport ne servent pas à répondre à la question : il ne fallait pas les demander. Et si Tom veut qu'on supprime sa ligne, le groupe doit accepter.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>Un lycée compte 1 200 élèves. Combien partagent, en moyenne, le même jour et le même mois de naissance ? Et si l'on connaît aussi leur niveau (seconde, première ou terminale), en supposant trois niveaux de même taille ?</p><p><em>Réponse : 1 200 ÷ 365 ≈ 3,3 élèves par date ; puis 3,3 ÷ 3 ≈ 1,1. Deux informations suffisent presque à désigner une seule personne.</em></p></details>` } }
        ],
        expl: "Enlever les noms ne rend pas des données anonymes. La meilleure protection est de ne pas recueillir ce dont on n'a pas besoin." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Une trace déduite est…", choix: ["une information saisie par l'utilisateur.", "une information enregistrée par l'application.", "une information calculée à partir d'autres données.", "un cookie."], bon: 2,
            retours: ["C'est une trace déclarée.", "C'est une trace enregistrée.", "", "Un cookie est un petit fichier : il sert à reconnaître le visiteur."],
            jumelle: { q: "Une montre connectée affiche : « Tu as sans doute mal dormi. » Cette information est une trace…", choix: ["déduite.", "déclarée.", "enregistrée."], bon: 0, retours: ["", "Le porteur de la montre n'a rien saisi.", "La montre a enregistré des mouvements. « Mal dormi » est une conclusion."], expl: "Elle est calculée à partir des mouvements enregistrés, et elle peut être fausse." }, expl: "Comme un centre d'intérêt estimé." },
          { q: "Un cookie est…", choix: ["un virus.", "une adresse IP.", "une photo.", "un petit fichier déposé par un site dans le navigateur."], bon: 3,
            retours: ["Un cookie ne contient pas de programme : il ne peut pas infecter l'ordinateur.", "L'adresse IP identifie une connexion au réseau. Le cookie est enregistré dans le navigateur.", "Un cookie contient un court texte, souvent un identifiant.", ""], expl: "Il permet de reconnaître le visiteur." },
          { q: "Le RGPD s'applique…", choix: ["seulement en France.", "dans toute l'Union européenne.", "seulement aux entreprises françaises.", "seulement aux adultes."], bon: 1,
            retours: ["C'est un règlement européen.", "", "Une entreprise étrangère qui propose ses services aux habitants de l'Union est aussi concernée.", "Les mineurs sont protégés eux aussi, et même davantage."], expl: "Depuis 2018." },
          { q: "Pour savoir quelles données un site détient sur soi, on exerce le droit…", choix: ["d'accès.", "d'opposition.", "de rectification.", "d'auteur."], bon: 0,
            retours: ["", "S'opposer, c'est refuser une utilisation. Ici, on veut d'abord savoir.", "Rectifier, c'est corriger. Ici, on veut d'abord savoir.", "Le droit d'auteur protège les œuvres, pas les données personnelles."], expl: "On obtient une copie." },
          { q: "Le responsable du traitement doit répondre à une demande dans un délai…", choix: ["d'une semaine.", "d'un mois.", "d'un an.", "qu'il choisit."], bon: 1,
            retours: ["C'est plus long que cela.", "", "Ce serait trop long pour être efficace.", "La loi fixe ce délai."], expl: "Sinon, on peut saisir la CNIL." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Traces numériques.</strong> <strong>Déclarées</strong> (ce que l'on saisit), <strong>enregistrées</strong> par l'application (connexions, géolocalisation, temps passé), <strong>déduites</strong> par calcul (centres d'intérêt, domicile).</p>
<p><strong>Cookies.</strong> Petits fichiers qui permettent à un site de nous reconnaître ; les cookies non indispensables exigent notre consentement.</p>
<p><strong>Données personnelles.</strong> Protégées par la loi Informatique et libertés et le <strong>RGPD</strong>. Droits d'<strong>accès</strong>, de <strong>rectification</strong>, d'<strong>opposition</strong> et d'<strong>effacement</strong> (ces deux derniers sous conditions), exercés par les réglages ou par une demande au responsable du traitement (réponse sous un mois, puis CNIL).</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>distinguer traces déclarées, enregistrées et déduites</li><li>dire ce qu'est un cookie</li><li>choisir le droit qui correspond à une situation</li><li>rédiger une demande d'effacement</li></ul>` },
    ]
  },
  ]
},
{
  id: "p2", titre: "Comment une machine exécute-t-elle un traitement, et qui en fixe le but ?", sous: "Algorithmes et programmes ; recommandation ; modèles économiques et économie de l'attention",
  chapitres: [
  {
    id: "c2.1", num: "2.1", titre: "Algorithmes et programmes", resume: "Entrées et sorties, variables, conditions, boucles ; compter les opérations",
    etapes: [
      { t: "qcm", titre: "Une recette, un algorithme ?", q: "Lequel de ces textes n'est pas un algorithme ?",
        choix: ["Une recette de crêpes : ingrédients, puis étapes numérotées.", "Les indications pour aller de la gare au lycée.", "La notice de montage d'une étagère.", "Un poème sur la mer."], bon: 3,
        retours: ["Des entrées (les ingrédients), des instructions dans l'ordre, une sortie (les crêpes) : c'est un algorithme.", "Un point de départ, des instructions dans l'ordre, un point d'arrivée : c'est un algorithme.", "Une suite finie d'instructions précises : c'est un algorithme.", ""],
        expl: "Un algorithme est une suite finie d'instructions précises qui, à partir d'entrées, produit un résultat. Un poème n'est pas une suite d'instructions." },
      { t: "lecon", titre: "Algorithme et programme",
        texte: `<p>Un <strong>algorithme</strong> est une suite finie d'instructions précises, à exécuter dans un ordre donné, qui transforme des <strong>entrées</strong> en <strong>sorties</strong>.</p>
<p>Un <strong>programme</strong> est un algorithme écrit dans un <strong>langage de programmation</strong>, comme Python, pour qu'une machine l'exécute.</p>
<aside class="retenir">La machine exécute les instructions une à une, très vite, mais sans rien comprendre de ce qu'elle fait. Le <strong>but</strong> du traitement, lui, est fixé par des humains : ceux qui conçoivent le programme et ceux qui décident de son usage.</aside>
<p>Quatre ingrédients suffisent pour écrire la plupart des algorithmes :</p>
<ul><li>la <strong>séquence</strong> : des instructions exécutées l'une après l'autre ;</li><li>les <strong>variables</strong>, qui gardent des valeurs en mémoire ;</li><li>les <strong>instructions conditionnelles</strong> (si… sinon…) ;</li><li>les <strong>boucles</strong>, qui répètent des instructions.</li></ul>` },
      { t: "ordre", texte: true, titre: "La vidéo la plus longue", q: "Range dans l'ordre les instructions de cet algorithme, qui trouve la durée de la vidéo la plus longue d'une liste.",
        lignes: ["Retenir la durée de la première vidéo comme « plus longue pour l'instant ».", "Prendre la vidéo suivante de la liste.", "Si sa durée est plus grande que la plus longue pour l'instant, retenir sa durée à la place.", "Recommencer les deux étapes précédentes jusqu'à la fin de la liste.", "Donner la durée retenue."],
        expl: "Entrée : la liste des durées. Sortie : la plus grande durée. La comparaison se répète pour chaque vidéo : c'est une boucle." },
      { t: "quiz", numero: 14, titre: "Entrées et sorties", intro: "Avant d'écrire un algorithme, on précise ce qu'il reçoit (les entrées) et ce qu'il doit donner (les sorties).",
        questions: [
          { q: "Une application calcule la durée totale d'une liste de chansons. Quelle est l'entrée ?", choix: ["La liste des durées.", "La durée totale.", "Le nom de l'application."], bon: 0,
            retours: ["", "C'est ce que l'on cherche : la sortie.", "Le nom ne sert pas au calcul. De quoi le programme a-t-il besoin pour additionner ?"], expl: "La durée totale est la sortie : c'est ce que l'on cherche." },
          { q: "Un programme indique si un mot de passe a au moins 12 caractères. Quelle est la sortie ?", choix: ["Le mot de passe.", "Oui ou non.", "Le nombre 12."], bon: 1,
            retours: ["C'est ce que le programme reçoit : l'entrée.", "", "12 est écrit dans le programme, il ne change jamais. Qu'est-ce que le programme répond ?"], expl: "L'entrée est le mot de passe ; la réponse du programme est oui ou non." },
          { q: "Un algorithme reçoit une liste de températures et un nombre, le seuil. Il compte les jours plus chauds que le seuil. Combien a-t-il d'entrées ?", nombre: 2,
            retours: { 1: "La liste de températures est une entrée. Que faut-il connaître d'autre pour faire le tri ?", 3: "Le nombre de jours est ce que l'on cherche : c'est la sortie." }, sinon: "Compte ce que l'algorithme reçoit, pas ce qu'il donne. Une liste entière compte pour une entrée.",
            expl: "Deux entrées : la liste et le seuil. Une sortie : le nombre de jours." }
        ] },
      { t: "quiz", numero: 15, titre: "Une machine à jetons", intro: "Exécute cet algorithme à la main, avec deux boîtes et des jetons (ou des croix sur une feuille). Au départ, la boîte A contient 3 jetons et la boîte B est vide.",
        doc: `<ol><li>Si A est vide, s'arrêter.</li><li>Retirer un jeton de A.</li><li>Ajouter un jeton dans B.</li><li>Ajouter un jeton dans B.</li><li>Revenir à l'instruction 1.</li></ol>`,
        questions: [
          { q: "Que contiennent les boîtes quand on revient pour la première fois à l'instruction 1 ?", choix: ["A : 2 ; B : 1", "A : 2 ; B : 2", "A : 3 ; B : 2"], bon: 1,
            retours: ["Relis les instructions 3 et 4 : il y en a deux.", "", "L'instruction 2 a déjà été exécutée une fois."], expl: "Un jeton de moins dans A, deux de plus dans B. C'est l'état du programme à cet instant." },
          { q: "Combien de jetons y a-t-il dans B à la fin ?", nombre: 6,
            retours: { 2: "C'est après un seul passage. L'instruction 5 fait recommencer.", 3: "Chaque passage ajoute combien de jetons dans B ?", 5: "Tu as peut-être additionné 3 et 2. Exécute les trois passages un par un.", 4: "Il reste un jeton dans A : l'algorithme ne s'arrête pas encore." }, sinon: "Dessine les deux boîtes et exécute les instructions jusqu'à ce que A soit vide.",
            expl: "Trois passages, avec 2 jetons ajoutés à chaque fois." },
          { q: "Que calcule cet algorithme, quel que soit le nombre de jetons au départ dans A ?", choix: ["Son double.", "Sa moitié.", "Son carré."], bon: 0,
            retours: ["", "Compare le nombre de jetons au départ dans A et à la fin dans B : 3, puis 6.", "Le carré de 3 est 9. Essaie aussi en partant de 4 jetons."], expl: "Chaque jeton retiré de A en donne deux dans B. La machine double un nombre sans savoir ce qu'est un double." },
          { q: "On supprime l'instruction 4. Que contient B à la fin, en partant de 3 jetons dans A ?", nombre: 3,
            retours: { 0: "L'instruction 3 ajoute encore un jeton à chaque passage.", 6: "C'était avec l'instruction 4. Combien de jetons ajoute maintenant chaque passage ?", 1: "C'est après un seul passage." }, sinon: "Recommence avec les boîtes, sans l'instruction 4.",
            expl: "Un jeton ajouté pour un jeton retiré : l'algorithme recopie le nombre." }
        ] },
      { t: "lecon", titre: "Variables et conditions en Python",
        texte: `<p>Une <strong>variable</strong> est un nom associé à une valeur. L'<strong>affectation</strong> <code>duree = 45</code> range la valeur 45 sous le nom <code>duree</code>. L'instruction <code>duree = duree + 30</code> calcule <code>duree + 30</code>, puis range le résultat dans <code>duree</code>. Les valeurs de toutes les variables à un instant donné forment l'<strong>état</strong> du programme.</p>
<p>Une <strong>instruction conditionnelle</strong> exécute des instructions seulement si une condition est vraie. Les lignes concernées sont <strong>décalées</strong> de quatre espaces : c'est l'indentation.</p>
<p>Exécute ce programme, puis utilise le bouton « Pas à pas » pour suivre l'état du programme ligne après ligne.</p>`,
        code: `duree = 45            # durée d'une vidéo, en secondes
if duree > 60:
    print("vidéo longue")
else:
    print("vidéo courte")
duree = duree + 30
print("nouvelle durée :", duree)` },
      { t: "predire", titre: "Une condition",
        code: `temps = 50
limite = 60
if temps >= limite:
    print("pause")
else:
    print("encore", limite - temps, "minutes")
temps = temps + 15
if temps >= limite:
    print("pause")`,
        attendu: "encore 10 minutes\npause",
        expl: "Au premier test, 50 ≥ 60 est faux : on exécute le bloc « else ». Puis temps vaut 65, et 65 ≥ 60 est vrai." },
      { t: "lecon", titre: "Les boucles",
        texte: `<p>Une <strong>boucle bornée</strong> <code>for</code> répète des instructions un nombre de fois connu à l'avance, par exemple pour chaque élément d'une liste.</p>
<p>Une <strong>boucle non bornée</strong> <code>while</code> (« tant que ») répète des instructions tant qu'une condition est vraie. En général, on ne sait pas à l'avance combien de tours elle fera.</p>
<p>Ce programme additionne les durées d'une liste de vidéos (en secondes), puis compte combien de vidéos de 30 secondes il faut enchaîner pour atteindre au moins 100 secondes.</p>`,
        code: `durees = [12, 30, 8]
total = 0
for d in durees:
    total = total + d
print("total :", total)

temps = 0
videos = 0
while temps < 100:
    temps = temps + 30
    videos = videos + 1
print(videos, "vidéos,", temps, "secondes")` },
      { t: "predire", titre: "Une boucle bornée",
        code: `likes = [3, 0, 5, 2]
total = 0
for n in likes:
    if n > 1:
        total = total + n
print(total)`,
        attendu: "10",
        expl: "On n'ajoute que les valeurs strictement supérieures à 1 : 3 + 5 + 2 = 10." },
      { t: "predire", titre: "Une boucle non bornée",
        code: `defilement = 0
contenus = 0
while defilement < 20:
    defilement = defilement + 6
    contenus = contenus + 1
print(contenus, defilement)`,
        attendu: "4 24",
        expl: "Après 3 tours, defilement vaut 18 < 20 : on refait un tour. Après 4 tours, il vaut 24 et la condition est fausse." },
      { t: "quiz", numero: 16, titre: "Et si on modifie le programme ?", intro: "Ce programme compte les notes supérieures ou égales à 10. Pour chaque question, on repart du programme de départ et on ne change qu'une chose.",
        code: `notes = [12, 8, 15, 9]
n = 0
for note in notes:
    if note >= 10:
        n = n + 1
print(n)`,
        questions: [
          { q: "Qu'affiche le programme de départ ?", nombre: 2, expl: "Seuls 12 et 15 conviennent.",
            retours: { 4: "4, c'est le nombre de tours de boucle. À quels tours la condition est-elle vraie ?", 27: "Le programme n'additionne pas les notes : relis la ligne « n = n + 1 ».", 1: "Une seule note ? Teste la condition pour chacune des quatre." }, sinon: "Fais un tableau : une ligne par note, avec la valeur de n après chaque tour." },
          { q: "Quel est l'état du programme à la fin du deuxième tour de boucle ?", choix: ["note vaut 8 et n vaut 1", "note vaut 8 et n vaut 2", "note vaut 15 et n vaut 1"], bon: 0,
            retours: ["", "Au deuxième tour, la condition 8 >= 10 est-elle vraie ?", "15 est la troisième note. Compte les tours."], expl: "12 a fait passer n à 1 ; 8 ne change pas n." },
          { q: "On remplace « note >= 10 » par « note >= 9 ». Qu'affiche-t-il ?", nombre: 3, expl: "9 compte maintenant aussi.",
            retours: { 2: "Le signe >= signifie « supérieur ou égal ». Que se passe-t-il pour la note 9 ?", 4: "8 est-il supérieur ou égal à 9 ?" }, sinon: "Teste la nouvelle condition pour chacune des quatre notes.",
            jumelle: { q: "On remplace « note >= 10 » par « note > 12 ». Qu'affiche le programme ?", nombre: 1, expl: "Seul 15 est strictement supérieur à 12.", retours: { 2: "Le signe > signifie « strictement supérieur ». Que se passe-t-il pour la note 12 ?", 0: "Teste la note 15." }, sinon: "Teste la condition pour chacune des quatre notes." } },
          { q: "On remplace « n = 0 » par « n = 1 ». Qu'affiche-t-il ?", nombre: 3,
            retours: { 2: "C'est ce qu'affichait le programme de départ. Ici, n ne part pas de 0.", 1: "1, c'est la valeur au départ. La boucle ajoute encore 1 à chaque note qui convient.", 5: "La condition n'a pas changé : toutes les notes ne comptent pas." }, sinon: "Refais le tableau des tours, en partant de n = 1.",
            expl: "On compte toujours deux notes, mais en partant de 1 : le résultat est faux." },
          { q: "On remplace « n = n + 1 » par « n = n + note ». Qu'affiche-t-il ?", nombre: 27,
            retours: { 2: "On n'ajoute plus 1 à chaque fois : on ajoute la note.", 44: "44, c'est la somme des quatre notes. La condition filtre toujours.", 12: "La boucle continue après la première note." }, sinon: "Pour chaque note qui vérifie la condition, ajoute sa valeur à n.",
            expl: "On additionne les notes qui conviennent : 12 + 15 = 27." }
        ] },
      { t: "code", titre: "Le temps total", d: 1,
        caches: ["temps_total([1, 2, 3, 4])", "temps_total([100])"],
        enonce: `<p>Complète la fonction <code>temps_total(durees)</code> : elle reçoit une liste de durées de vidéos, en secondes, et doit renvoyer leur somme.</p>`,
        depart: `def temps_total(durees):
    total = 0
    for d in durees:
        # à compléter : ajouter d à total
        pass
    return total

print(temps_total([12, 30, 8]))`,
        solution: `def temps_total(durees):
    total = 0
    for d in durees:
        total = total + d
    return total

print(temps_total([12, 30, 8]))`,
        tests: [{ appels: [["temps_total([12, 30, 8])", "50"], ["temps_total([])", "0"], ["temps_total([45])", "45"]] }],
        indices: ["Dans la boucle, la variable d prend successivement chaque durée.", "Remplace pass par : total = total + d"] },
      { t: "code", titre: "Compter les vidéos longues", d: 2,
        caches: ["nb_longues([1, 2, 3], 0)", "nb_longues([10, 10], 10)"],
        enonce: `<p>Complète la fonction <code>nb_longues(durees, limite)</code> : elle doit renvoyer le nombre de durées <strong>strictement supérieures</strong> à <code>limite</code>.</p>`,
        depart: `def nb_longues(durees, limite):
    n = 0
    # à compléter avec une boucle et une condition
    return n

print(nb_longues([12, 75, 30, 90, 61], 60))`,
        solution: `def nb_longues(durees, limite):
    n = 0
    for d in durees:
        if d > limite:
            n = n + 1
    return n

print(nb_longues([12, 75, 30, 90, 61], 60))`,
        tests: [{ appels: [["nb_longues([12, 75, 30, 90, 61], 60)", "3"], ["nb_longues([60, 60], 60)", "0"], ["nb_longues([], 10)", "0"]] }],
        indices: ["Parcours la liste avec : for d in durees:", "Dans la boucle : if d > limite: puis n = n + 1, chaque fois décalé de quatre espaces de plus."] },
      { t: "lecon", titre: "Compter les opérations",
        texte: `<p>Pour trouver la vidéo la plus longue parmi n vidéos, l'algorithme compare chaque vidéo, sauf la première, à la plus longue pour l'instant : il fait <strong>n − 1 comparaisons</strong>. Pour chercher un titre dans une liste non rangée, il faut, dans le pire des cas, comparer les <strong>n</strong> titres.</p>
<p>Le nombre d'opérations augmente avec la taille des données : si la liste est deux fois plus longue, il y a environ deux fois plus de comparaisons.</p>
<aside class="savoir">Un ordinateur fait de l'ordre d'un milliard (10<sup>9</sup>) d'opérations simples par seconde. C'est énorme, mais une plateforme qui héberge des centaines de millions de vidéos et sert des millions d'utilisateurs ne peut pas tout comparer à chaque fois : elle range ses données (index) et choisit des algorithmes qui font moins d'opérations.</aside>` },
      { t: "quiz", titre: "Combien d'opérations ?",
        questions: [
          { q: "Combien de comparaisons fait l'algorithme de la vidéo la plus longue pour une liste de 10 vidéos ?", nombre: 9,
            retours: { 10: "Au départ, on retient la première vidéo sans la comparer à rien.", 11: "Au départ, on retient la première vidéo sans la comparer à rien.", 45: "Tu as compté toutes les paires. L'algorithme compare chaque vidéo à une seule : la plus longue pour l'instant." }, sinon: "Essaie avec 2 vidéos, puis avec 3.",
            expl: "n − 1 = 9 : la première vidéo n'est comparée à rien." },
          { q: "Pour une liste de 2 000 vidéos au lieu de 1 000, le nombre de comparaisons est…", choix: ["le même.", "environ deux fois plus grand.", "environ mille fois plus grand."], bon: 1,
            retours: ["Chaque vidéo ajoutée demande une comparaison de plus.", "", "Calcule n − 1 pour 1 000, puis pour 2 000."], expl: "1 999 comparaisons au lieu de 999 : environ le double." },
          { q: "On cherche un titre dans une liste non rangée de 500 titres. Au pire, combien de comparaisons ?", nombre: 500,
            retours: { 1: "C'est le meilleur cas : le titre est le premier de la liste. On demande le pire.", 250: "C'est à peu près la moyenne. On demande le pire cas.", 499: "Si le titre est absent, il faut aussi comparer le dernier." }, sinon: "Imagine que le titre cherché soit tout à la fin de la liste, ou absent.",
            expl: "Si le titre est le dernier, ou absent, on les compare tous." },
          { q: "À un milliard de comparaisons par seconde, combien de temps faut-il pour comparer 100 millions de vidéos une à une ?", nombre: 0.1, unite: "s",
            retours: { 10: "Tu as divisé dans l'autre sens. L'ordinateur fait plus de comparaisons par seconde qu'il n'y a de vidéos.", 0.01: "Compte les zéros : 100 millions = 10⁸ et un milliard = 10⁹.", 100: "100 millions divisé par un milliard : le résultat est plus petit que 1." }, sinon: "Divise le nombre de comparaisons (10⁸) par le nombre de comparaisons par seconde (10⁹).",
            expl: "10⁸ ÷ 10⁹ = 0,1 s, pour un seul utilisateur et une seule recherche. Multiplié par des millions d'utilisateurs, cela devient considérable." },
        ] },
      { t: "probleme", numero: 17, titre: "Ça marchait avec ma classe",
        texte: `<p>Inès et Karim ont programmé une petite application : elle trouve, pour chaque utilisateur, celui qui a les goûts les plus proches. Pour cela, <strong>chaque utilisateur est comparé à tous les autres</strong>.</p><p>Avec leur classe, la réponse est immédiate. Ils rêvent maintenant de 100 millions d'utilisateurs.</p>`,
        parties: [
          { titre: "À l'échelle de la classe", texte: `<p>Combien de comparaisons fait l'application ? Attention : Ana est comparée à Bilal, puis Bilal est comparé à Ana. Cela fait deux comparaisons.</p>`,
            colonnes: ["Comparaisons"], lignes: [{ nom: "4 utilisateurs", v: [12] }, { nom: "10 utilisateurs", v: [90] }, { nom: "30 utilisateurs", v: [870] }],
            retour: (v, nom, a) => { const n = parseInt(nom); return v[0] === n * n ? "un utilisateur n'est pas comparé à lui-même." : v[0] === a[0] / 2 ? "tu as compté chaque paire une seule fois. Ici, elle compte deux fois." : v[0] === n - 1 ? "c'est le nombre de comparaisons pour un seul utilisateur." : "à combien d'autres chaque utilisateur est-il comparé ? Multiplie par le nombre d'utilisateurs."; },
            indices: ["Avec 4 utilisateurs, chacun est comparé aux 3 autres : 4 × 3."],
            bilan: `De 10 à 30, il y a 3 fois plus d'utilisateurs, mais presque 10 fois plus de comparaisons.` },
          { titre: "À l'échelle d'une plateforme", texte: `<p>Quand n est grand, n × (n − 1) est presque égal à n × n. L'ordinateur fait un milliard (10<sup>9</sup>) de comparaisons par seconde. Combien de secondes faut-il ?</p>`,
            colonnes: ["Durée (s)"], lignes: [{ nom: "10 000", v: [0.1] }, { nom: "1 million", v: [1000] }, { nom: "100 millions", v: [10000000] }],
            retour: (v, nom, a) => nom === "10 000" ? "10 000 × 10 000 = 10⁸ comparaisons. Divise par 10⁹." : nom === "1 million" ? "un million au carré, c'est 10¹². Divise par 10⁹." : "100 millions au carré, c'est 10¹⁶. Divise par 10⁹.",
            indices: ["10 000 = 10⁴, donc 10 000 × 10 000 = 10⁸.", "Pour diviser des puissances de 10, on soustrait les exposants."],
            bilan: `10 millions de secondes, c'est environ 116 jours, pour une seule mise à jour des recommandations.` },
          { titre: "Deux solutions", texte: `<p>Toujours avec 100 millions d'utilisateurs :</p><ul><li><strong>Karim</strong> veut acheter une machine 100 fois plus rapide, sans changer le programme ;</li><li><strong>Inès</strong> veut garder la même machine, mais ranger d'abord les utilisateurs par groupes de 1 000 qui aiment le même genre. Chacun n'est plus comparé qu'aux membres de son groupe, environ 1 000 personnes.</li></ul><p>Combien de secondes dureront alors les comparaisons ?</p>`,
            colonnes: ["Durée (s)"], lignes: [{ nom: "Karim : machine", v: [100000] }, { nom: "Inès : groupes", v: [100] }],
            retour: (v, nom, a) => nom[0] === "K" ? "le nombre de comparaisons ne change pas. La durée est divisée par 100." : "100 millions d'utilisateurs, avec environ 1 000 comparaisons chacun : 10⁸ × 10³. Divise par 10⁹.",
            indices: ["Pour Inès : 10⁸ × 10³ = 10¹¹ comparaisons, à 10⁹ par seconde."],
            bilan: `Environ 28 heures pour Karim, moins de 2 minutes pour Inès. Sa machine est pourtant 100 fois plus lente.` },
          { titre: "Choisir et justifier", texte: `<p>Rédige, en cinq à dix lignes, un avis pour les deux créateurs. Pourquoi le programme semblait-il parfait en classe ? Quelle solution conseilles-tu ? Que perd-on avec la solution d'Inès ?</p>`,
            redaction: { min: 150,
              criteres: ["J'explique comment le nombre de comparaisons augmente avec le nombre d'utilisateurs.", "Je compare les deux solutions avec les durées calculées.", "Je donne un inconvénient de la solution d'Inès.", "Je dis qui choisit entre rapidité et qualité des recommandations."],
              modele: `<p><strong>En classe</strong>, 870 comparaisons sont faites en un instant : le défaut est invisible. Mais quand le nombre d'utilisateurs est multiplié par 100, le nombre de comparaisons est multiplié par 10 000.</p><p><strong>Je conseille la solution d'Inès</strong> : 100 secondes, contre 100 000 pour celle de Karim. Changer d'algorithme fait gagner beaucoup plus que changer de machine. Et le programme de Karim redeviendra trop lent si le nombre d'utilisateurs augmente encore.</p><p><strong>L'inconvénient</strong> : l'utilisateur aux goûts les plus proches est peut-être dans un autre groupe. On ne le trouvera jamais. Le résultat est moins bon, et chacun reste avec ceux qui lui ressemblent (chapitre 2.2). Accepter cette perte pour aller plus vite est une décision des créateurs, pas de la machine.</p><p>Il faut aussi compter le temps nécessaire pour former les groupes.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>En 1 000 secondes, la première machine traite 1 million d'utilisateurs. Combien la machine 100 fois plus rapide en traite-t-elle dans le même temps, avec le même programme ?</p><p><em>Réponse : elle fait 100 fois plus de comparaisons, soit 10¹⁴ = 10⁷ × 10⁷. Elle traite 10 millions d'utilisateurs : seulement 10 fois plus.</em></p></details>` } }
        ],
        expl: "Un programme rapide sur un petit exemple peut devenir inutilisable à grande échelle. Souvent, un meilleur algorithme vaut mieux qu'une machine plus puissante." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Un programme est…", choix: ["un algorithme écrit dans un langage de programmation.", "un ordinateur.", "une suite de données.", "un système d'IA."], bon: 0,
            retours: ["", "L'ordinateur est la machine qui exécute le programme.", "Les données sont ce que le programme reçoit ou produit.", "Certains programmes utilisent un modèle d'IA, mais la plupart non."], expl: "Python est un langage de programmation." },
          { q: "Après x = 4 puis x = x * 3, x vaut…", nombre: 12, expl: "On calcule 4 × 3, puis on range 12 dans x.",
            retours: { 4: "La seconde instruction remplace l'ancienne valeur de x.", 7: "Le signe * est une multiplication.", 64: "Le signe * est une multiplication, pas une puissance.", 0: "Le signe = ne pose pas une équation : il range une valeur dans x." }, sinon: "Calcule d'abord x * 3 avec l'ancienne valeur de x.",
            jumelle: { q: "Après x = 10, puis x = x - 4, puis x = x + x, que vaut x ?", nombre: 12, expl: "10 − 4 = 6, puis 6 + 6 = 12.", retours: { 6: "Il reste une instruction à exécuter.", 20: "La deuxième instruction a changé la valeur de x.", 16: "Dans x + x, les deux x ont la même valeur : la valeur actuelle." }, sinon: "Écris la valeur de x après chaque instruction." } },
          { q: "Une boucle while s'arrête…", choix: ["après 10 tours.", "quand sa condition devient fausse.", "quand la liste est vide.", "jamais."], bon: 1,
            retours: ["Le nombre de tours n'est pas fixé à l'avance.", "", "Une boucle while n'a pas forcément de liste.", "Cela arrive par erreur, si la condition reste toujours vraie. Mais que faut-il pour qu'elle s'arrête ?"], expl: "« Tant que » la condition est vraie, elle continue." },
          { q: "Qui fixe le but d'un programme ?", choix: ["La machine.", "Le programme lui-même.", "Des humains : ses concepteurs et ceux qui décident de son usage.", "Les données."], bon: 2,
            retours: ["La machine exécute des instructions sans savoir à quoi elles servent.", "Le programme ne contient que ce qu'on y a écrit.", "", "Les données sont traitées, elles ne décident de rien."], expl: "La machine exécute sans comprendre." },
          { q: "Chercher un élément dans une liste non rangée de n éléments demande, au pire…", choix: ["1 comparaison.", "n comparaisons.", "n × n comparaisons."], bon: 1,
            retours: ["C'est le meilleur cas : l'élément est en première position.", "", "On compare l'élément cherché à chaque élément, une seule fois."], expl: "On compare chaque élément." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Algorithme.</strong> Suite finie d'instructions précises qui transforme des <strong>entrées</strong> en <strong>sorties</strong>. Un <strong>programme</strong> est un algorithme écrit dans un langage de programmation.</p>
<p><strong>Python.</strong> <strong>Séquence</strong> d'instructions ; <strong>variable</strong> et affectation (<code>x = x + 1</code>) ; <strong>condition</strong> (<code>if</code>… <code>else</code>…) ; <strong>boucle bornée</strong> (<code>for</code>) ; <strong>boucle non bornée</strong> (<code>while</code>). Les blocs sont indentés. L'<strong>état</strong> du programme : les valeurs des variables à un instant donné.</p>
<p><strong>Opérations.</strong> Leur nombre augmente avec la taille des données : n − 1 comparaisons pour trouver un maximum, jusqu'à n pour une recherche.</p>
<p><strong>But.</strong> La machine exécute sans comprendre ; le but est fixé par des humains.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>repérer les entrées et les sorties d'un algorithme</li><li>exécuter un programme à la main et prévoir ce qu'il affiche</li><li>compléter un programme avec une boucle et une condition</li><li>estimer un nombre d'opérations</li></ul>` },
    ]
  },
  {
    id: "c2.2", num: "2.2", titre: "Recommander des contenus", resume: "Deux règles de recommandation : goûts proches, contenus similaires ; bulles de filtre",
    etapes: [
      { t: "qcm", titre: "Pourquoi cette vidéo ?", q: "Après avoir regardé trois vidéos de skate, Lina se voit proposer une quatrième vidéo de skate. Que s'est-il passé ?",
        choix: ["La plateforme a deviné les pensées de Lina.", "C'est un hasard.", "Un programme a appliqué une règle à partir des contenus qu'elle a regardés.", "Un employé a choisi la vidéo pour elle."], bon: 2,
            retours: ["Elle n'a pas accès à ses pensées. De quelles données dispose-t-elle ?", "Quatre vidéos de skate à la suite : le hasard est peu probable. De quelles données dispose la plateforme ?", "", "Avec des millions d'utilisateurs, ce serait impossible. Qui peut choisir aussi vite, pour tout le monde ?"],
        expl: "Un algorithme de recommandation utilise des données (ce que Lina a regardé, aimé, partagé) pour choisir ce qui s'affiche. Il ne devine rien : il applique des règles." },
      { t: "lecon", titre: "Deux règles de recommandation",
        texte: `<p>Une <strong>recommandation</strong> est un contenu (vidéo, musique, produit, publication) proposé par une plateforme, choisi par un algorithme à partir de données. Voici deux règles simples, écrites à l'avance par des personnes. Les grandes plateformes s'inspirent des mêmes idées, avec des modèles ajustés sur des données (question 3).</p>
<ul><li><strong>Règle 1 : utilisateurs aux goûts proches.</strong> On cherche les utilisateurs qui ont aimé les mêmes contenus que toi, et on te propose ce qu'ils ont aimé et que tu n'as pas encore vu.</li><li><strong>Règle 2 : contenus similaires.</strong> On te propose des contenus qui ressemblent à ceux que tu as aimés ou consultés : même genre, même créateur, mêmes mots-clés.</li></ul>
<p>Les données utilisées sont tes traces : contenus vus, aimés, partagés, durée de visionnage, abonnements, et celles de millions d'autres utilisateurs.</p>` },
      { t: "quiz", titre: "Les deux règles en action", widget: "reco", reco: RECO,
        intro: "Cinq élèves ont indiqué les vidéos qu'ils aiment (titres inventés). Ta ligne est en haut ; au départ, tu aimes « Skate : premières figures » et « Le système solaire ».",
        questions: [
          { q: "Avec tes goûts de départ, quel utilisateur a les goûts les plus proches des tiens ?", choix: ["Ana", "Bilal", "Chloé"], bon: 1,
            retours: ["Lis la dernière colonne : combien de contenus Ana a-t-elle en commun avec toi ?", "", "Chloé n'a qu'un contenu en commun avec toi. Quelqu'un en a-t-il davantage ?"], expl: "Bilal aime les deux mêmes vidéos que toi : 2 contenus en commun." },
          { q: "Que te recommande la règle 1 ?", choix: ["Les deux vidéos de cuisine.", "Rien du tout.", "« Finale de basket » et « Volcans en éruption »."], bon: 2,
            retours: ["Qui aime les vidéos de cuisine ? Est-ce l'utilisateur le plus proche de toi ?", "Bilal aime d'autres vidéos que tu n'as pas encore aimées.", ""], expl: "Ce sont les vidéos aimées par Bilal que tu n'as pas encore aimées." },
          { q: "Aime aussi les deux vidéos de cuisine. Qui devient le plus proche de toi ?", choix: ["Bilal", "Chloé", "Emma"], bon: 1,
            retours: ["Bilal a toujours 2 contenus en commun avec toi. Quelqu'un en a-t-il 3 ?", "", "Emma aime les deux vidéos de cuisine, mais rien d'autre en commun avec toi."], expl: "Chloé aime les deux vidéos de cuisine et « Le système solaire » : 3 contenus en commun." },
          { q: "Retire tous tes cœurs, puis n'aime que « Finale de basket ». Que propose la règle 2 ?", choix: ["Uniquement des vidéos de sport.", "Des vidéos de tous les genres.", "Des vidéos de cuisine."], bon: 0,
            retours: ["", "La règle 2 regarde le genre de ce que tu aimes. Combien de genres as-tu gardés ?", "As-tu bien retiré les cœurs des vidéos de cuisine ?"], expl: "La règle 2 ne propose que des contenus du même genre : sans autre donnée, on ne te montre plus que du sport." },
        ] },
      { t: "lecon", titre: "Bulles de filtre",
        texte: `<p>Les deux règles proposent des contenus proches de ce qu'on a déjà aimé. Répétées des centaines de fois par jour, elles peuvent enfermer chacun dans une <strong>bulle de filtre</strong> : on voit surtout des contenus qui confirment ses goûts et ses opinions, et de moins en moins de contenus différents. Les études trouvent souvent un effet plus faible qu'on ne le croit : les choix de chacun comptent aussi beaucoup.</p>
<p>Pour l'éviter, certaines plateformes ajoutent volontairement de la <strong>diversité</strong> (contenus au hasard, d'autres genres, contenus récents). L'utilisateur peut aussi agir : chercher lui-même des contenus, s'abonner à des sources variées, indiquer « pas intéressé », effacer son historique, ou choisir un fil chronologique quand il existe.</p>` },
      { t: "code", titre: "Compter les goûts en commun", d: 1,
        caches: ["en_commun(['a', 'b', 'c'], ['c', 'b', 'a'])", "en_commun(['a'], [])"],
        enonce: `<p>Pour appliquer la règle 1, il faut mesurer la proximité de deux utilisateurs. Complète la fonction <code>en_commun(a, b)</code> : elle reçoit deux listes de contenus aimés et doit renvoyer le nombre de contenus de <code>a</code> qui sont aussi dans <code>b</code>.</p><p>L'expression <code>x in b</code> vaut <code>True</code> si <code>x</code> est un élément de la liste <code>b</code>.</p>`,
        depart: `def en_commun(a, b):
    n = 0
    for x in a:
        # à compléter : ajouter 1 à n si x est aussi dans b
        pass
    return n

moi = ["skate", "système solaire"]
bilal = ["skate", "système solaire", "volcans", "basket"]
print(en_commun(moi, bilal))`,
        solution: `def en_commun(a, b):
    n = 0
    for x in a:
        if x in b:
            n = n + 1
    return n

moi = ["skate", "système solaire"]
bilal = ["skate", "système solaire", "volcans", "basket"]
print(en_commun(moi, bilal))`,
        tests: [{ appels: [["en_commun(['skate', 'système solaire'], ['skate', 'système solaire', 'volcans', 'basket'])", "2"], ["en_commun(['crêpes'], ['skate', 'volcans'])", "0"], ["en_commun([], ['skate'])", "0"]] }],
        indices: ["La condition s'écrit : if x in b:", "Dans ce if, décalé de quatre espaces de plus : n = n + 1"] },
      { t: "code", titre: "Recommander", d: 2,
        caches: ["recommander(['a'], ['a', 'b', 'c'])", "recommander([], ['z'])"],
        enonce: `<p>Complète la fonction <code>recommander(mes_gouts, ses_gouts)</code> : elle doit renvoyer la liste des contenus de <code>ses_gouts</code> qui ne sont <strong>pas</strong> dans <code>mes_gouts</code>, dans le même ordre.</p><p><code>liste.append(x)</code> ajoute <code>x</code> à la fin d'une liste ; <code>x not in liste</code> vaut <code>True</code> si <code>x</code> n'est pas dans la liste.</p>`,
        depart: `def recommander(mes_gouts, ses_gouts):
    propositions = []
    # à compléter
    return propositions

moi = ["skate", "système solaire"]
bilal = ["skate", "système solaire", "volcans", "basket"]
print(recommander(moi, bilal))`,
        solution: `def recommander(mes_gouts, ses_gouts):
    propositions = []
    for x in ses_gouts:
        if x not in mes_gouts:
            propositions.append(x)
    return propositions

moi = ["skate", "système solaire"]
bilal = ["skate", "système solaire", "volcans", "basket"]
print(recommander(moi, bilal))`,
        tests: [{ appels: [["recommander(['skate', 'système solaire'], ['skate', 'système solaire', 'volcans', 'basket'])", "['volcans', 'basket']"], ["recommander(['crêpes'], ['crêpes'])", "[]"], ["recommander([], ['échecs', 'skate'])", "['échecs', 'skate']"]] }],
        indices: ["Parcours la liste de l'autre utilisateur : for x in ses_gouts:", "Si x not in mes_gouts, ajoute-le : propositions.append(x)"] },
      { t: "quiz", numero: 9, titre: "Changer la règle, changer le fil", intro: "Une plateforme peut proposer trois vidéos à Lina, parmi six (données inventées). Le tableau donne le temps que les utilisateurs passent en moyenne sur chacune.",
        doc: `<table class="donnees"><thead><tr><th>Vidéo</th><th>Genre</th><th>Temps moyen (s)</th></tr></thead><tbody><tr><td>Skate de nuit</td><td>sport</td><td>52</td></tr><tr><td>Finale de foot</td><td>sport</td><td>48</td></tr><tr><td>Course de motos</td><td>sport</td><td>45</td></tr><tr><td>Volcans</td><td>sciences</td><td>40</td></tr><tr><td>Crêpes</td><td>cuisine</td><td>33</td></tr><tr><td>Échecs</td><td>jeux</td><td>28</td></tr></tbody></table>`,
        questions: [
          { q: "Règle A : proposer les trois vidéos au plus grand temps moyen. Que voit Lina ?", choix: ["Trois vidéos de sport.", "Une vidéo de sport, une de sciences, une de cuisine.", "Les trois dernières du tableau."], bon: 0,
            retours: ["", "La règle A ne regarde pas le genre, seulement le temps moyen.", "Les trois dernières ont les plus petits temps moyens."], expl: "52, 48 et 45 secondes : les trois premières, toutes du même genre." },
          { q: "Règle B : même chose, mais une seule vidéo par genre. Que voit Lina ?", choix: ["Skate de nuit, Finale de foot, Volcans.", "Skate de nuit, Volcans, Crêpes.", "Volcans, Crêpes, Échecs."], bon: 1,
            retours: ["Skate et foot sont tous les deux dans le genre « sport ».", "", "Il manque la vidéo de sport : la première du tableau est autorisée."], expl: "On prend la première de chaque genre, en descendant le tableau, jusqu'à trois vidéos." },
          { q: "Combien de secondes de visionnage la plateforme peut-elle perdre en passant de la règle A à la règle B ?", nombre: 20, unite: "s",
            retours: { 145: "145 s, c'est le total de la règle A. Compare avec celui de la règle B.", 125: "125 s, c'est le total de la règle B. Compare avec celui de la règle A.", 0: "Additionne les temps des trois vidéos, pour chaque règle." }, sinon: "Additionne les temps des trois vidéos de la règle A, puis ceux de la règle B, et compare.",
            expl: "Règle A : 52 + 48 + 45 = 145 s. Règle B : 52 + 40 + 33 = 125 s." },
          { q: "Une plateforme financée par la publicité préfère souvent la règle A. Pourquoi ?", choix: ["Plus on regarde longtemps, plus elle affiche d'annonces.", "La règle B est interdite par la loi.", "La règle A montre des contenus plus variés."], bon: 0,
            retours: ["", "Aucune loi n'interdit de varier les genres. Que gagne la plateforme avec 20 secondes de plus ?", "C'est le contraire : la règle A a donné trois vidéos de sport."], expl: "La règle dépend du but fixé par l'entreprise : c'est le sujet du chapitre suivant." }
        ] },
      { t: "code", numero: 10, titre: "Une vidéo par genre", d: 2, caches: ["fil([('a', 'x'), ('b', 'y'), ('c', 'x'), ('d', 'z'), ('e', 'w')])", "fil([('a', 'x')])"],
        enonce: `<p>La fonction <code>fil(videos)</code> reçoit une liste de vidéos, rangées de la plus regardée à la moins regardée. Chaque vidéo est un couple (titre, genre). La fonction renvoie les titres des trois premières : c'est la règle A.</p><p>Modifie la condition pour appliquer la règle B : une vidéo est ajoutée seulement si son genre n'est pas déjà dans la liste <code>genres</code>, et toujours dans la limite de trois vidéos.</p>`,
        depart: `def fil(videos):
    choix = []
    genres = []
    for titre, genre in videos:
        if len(choix) < 3:
            choix.append(titre)
            genres.append(genre)
    return choix

videos = [("Skate de nuit", "sport"), ("Finale de foot", "sport"), ("Course de motos", "sport"),
          ("Volcans", "sciences"), ("Crêpes", "cuisine"), ("Échecs", "jeux")]
print(fil(videos))`,
        solution: `def fil(videos):
    choix = []
    genres = []
    for titre, genre in videos:
        if len(choix) < 3 and genre not in genres:
            choix.append(titre)
            genres.append(genre)
    return choix

videos = [("Skate de nuit", "sport"), ("Finale de foot", "sport"), ("Course de motos", "sport"),
          ("Volcans", "sciences"), ("Crêpes", "cuisine"), ("Échecs", "jeux")]
print(fil(videos))`,
        tests: [{ appels: [["fil([('Skate de nuit', 'sport'), ('Finale de foot', 'sport'), ('Course de motos', 'sport'), ('Volcans', 'sciences'), ('Crêpes', 'cuisine'), ('Échecs', 'jeux')])", "['Skate de nuit', 'Volcans', 'Crêpes']"], ["fil([('A', 'sport'), ('B', 'sport')])", "['A']"]] }],
        indices: ["Il faut deux conditions à la fois : elles se relient avec « and ».", "« genre not in genres » vaut True si le genre n'a pas encore été choisi.", "La ligne devient : if len(choix) < 3 and genre not in genres:"] },
      { t: "tri", titre: "Quelle règle ?", q: "Chaque recommandation relève-t-elle plutôt de la règle 1 ou de la règle 2 ?", categories: ["Règle 1 : goûts proches", "Règle 2 : contenus similaires"],
        items: [
          { txt: "« Les personnes qui ont acheté ce livre ont aussi acheté… »", cat: 0, expl: "On s'appuie sur les choix d'autres utilisateurs.", retour: "Le texte parle-t-il du livre lui-même, ou des personnes qui l'ont acheté ?" },
          { txt: "« Autres vidéos de la même chaîne »", cat: 1, expl: "Un point commun entre contenus : le créateur.", retour: "Qu'ont en commun ces vidéos ? A-t-on besoin de savoir qui d'autre les regarde ?" },
          { txt: "« Parce que vous avez écouté du jazz : d'autres albums de jazz »", cat: 1, expl: "Même genre musical.", retour: "A-t-on besoin des goûts des autres auditeurs pour proposer un album du même genre ?" },
          { txt: "« Les auditeurs qui aiment cet artiste écoutent aussi… »", cat: 0, expl: "On s'appuie sur les goûts d'autres auditeurs.", retour: "Le texte compare-t-il des artistes, ou des auditeurs ?" },
          { txt: "« Articles sur le même sujet »", cat: 1, expl: "Mêmes mots-clés.", retour: "Le sujet est une propriété de l'article, ou de ses lecteurs ?" },
        ] },
      { t: "probleme", numero: 11, titre: "Deux chansons, une seule vedette",
        texte: `<p>Une application de musique propose deux nouvelles chansons, A et B. Lors d'un test à l'aveugle, sur 100 personnes, <strong>50 ont préféré A et 50 ont préféré B</strong> : elles plaisent autant l'une que l'autre.</p><p>L'application applique une règle simple : <strong>afficher en premier la chanson qui a le plus de « j'aime »</strong>. Au départ, A en a 11 et B en a 10. Chaque jour, 100 nouveaux auditeurs arrivent. Beaucoup n'écoutent que le début de la liste : 80 mettent un « j'aime » à la chanson affichée en premier, 20 à la seconde.</p>`,
        parties: [
          { titre: "Suivre les compteurs", texte: `<p>Combien de « j'aime » chaque chanson a-t-elle au total, à la fin de chaque période ?</p>`,
            colonnes: ["Chanson A", "Chanson B"], lignes: [{ nom: "Après 1 jour", v: [91, 30] }, { nom: "Après 2 jours", v: [171, 50] }, { nom: "Après 5 jours", v: [411, 110] }],
            retour: (v, nom, a) => v[0] === a[0] - 11 && v[1] === a[1] - 10 ? "n'oublie pas les « j'aime » du départ : 11 et 10." : v[0] === a[1] + 1 || v[0] < v[1] ? "quelle chanson est affichée en premier ?" : "la première chanson gagne 80 « j'aime » par jour, la seconde 20.",
            indices: ["Après 1 jour : 11 + 80 pour A, 10 + 20 pour B. La chanson en tête le reste-t-elle le lendemain ?"],
            bilan: `Après 5 jours, A a presque quatre fois plus de « j'aime » que B. Elles plaisaient pourtant autant l'une que l'autre.` },
          { titre: "Rejouer l'histoire", texte: `<p>Recommence, toujours sur <strong>5 jours</strong>, en ne changeant qu'une chose à la fois :</p><ul><li><strong>Autre départ</strong> : c'est B qui a 11 « j'aime » au départ, et A qui en a 10. La règle ne change pas ;</li><li><strong>Autre règle</strong> : A repart de 11 et B de 10, mais l'ordre est tiré au hasard pour chaque auditeur. Chaque chanson reçoit alors, en moyenne, 50 « j'aime » par jour.</li></ul>`,
            colonnes: ["Chanson A", "Chanson B"], lignes: [{ nom: "Autre départ", v: [110, 411] }, { nom: "Autre règle", v: [261, 260] }],
            retour: (v, nom, a) => nom === "Autre départ" ? "cette fois, B est affichée en premier dès le début. A part de 10." : "50 « j'aime » par jour pendant 5 jours, à ajouter au nombre de départ.",
            indices: ["Avec l'autre départ, les rôles de A et de B sont échangés."],
            bilan: `Un seul « j'aime » de différence au départ, et la vedette change. Une autre règle, et il n'y a plus de vedette.` },
          { titre: "Répondre au journaliste", texte: `<p>Un article affirme : « La chanson A est quatre fois meilleure que la B, les chiffres le prouvent. » Rédige une réponse en cinq à dix lignes. Propose aussi une règle qui laisserait sa chance à une nouvelle chanson.</p>`,
            redaction: { min: 150,
              criteres: ["Je dis ce que les compteurs mesurent vraiment.", "Je m'appuie sur les trois scénarios calculés.", "J'explique l'effet de boucle : être affiché apporte des « j'aime », qui font être affiché.", "Je propose une autre règle, avec un avantage et un inconvénient."],
              modele: `<p>Les chiffres sont exacts, mais ils ne prouvent pas que A est meilleure. Au test à l'aveugle, les deux chansons ont fait jeu égal.</p><p>L'écart vient de la règle. A avait un « j'aime » de plus au départ, donc elle a été affichée en premier, donc elle en a reçu davantage, et ainsi de suite : c'est une boucle. Avec un seul « j'aime » de différence au départ, c'est B qui aurait gagné, 411 à 110. Avec un ordre au hasard, elles seraient à égalité, 261 à 260.</p><p><strong>Une autre règle</strong> : réserver une place de la liste à une chanson récente ou tirée au hasard. Avantage : chaque nouveauté a sa chance. Inconvénient : certains auditeurs verront des chansons qui leur plaisent moins, et l'application risque d'y perdre du temps d'écoute.</p><p>Nos nombres sont inventés, mais l'effet existe. Des chercheurs l'ont observé en 2006 avec plus de 14 000 participants : quand on montre les téléchargements des autres, les succès deviennent plus grands et plus difficiles à prévoir. La qualité comptait aussi, mais elle ne décidait pas de tout.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>Avec la première règle, après n jours, A a 11 + 80n « j'aime » et B en a 10 + 20n. Calcule le quotient pour n = 10, n = 100 et n = 1 000. De quel nombre s'approche-t-il ?</p><p><em>Réponse : environ 3,86, puis 3,99, puis 3,999 : il s'approche de 4, c'est-à-dire de 80 ÷ 20. C'est la règle qui fixe l'écart, pas la qualité des chansons.</em></p></details>` } }
        ],
        expl: "Un classement par popularité mesure aussi l'effet de l'affichage. La règle choisie fabrique en partie le succès qu'elle prétend mesurer." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "La règle « utilisateurs aux goûts proches » propose…", choix: ["des contenus du même genre que ceux qu'on aime.", "des contenus au hasard.", "des contenus aimés par des utilisateurs qui ont aimé les mêmes contenus que soi.", "les contenus les plus récents."], bon: 2,
            retours: ["C'est la règle 2, celle des contenus similaires.", "Aucune des deux règles n'utilise le hasard.", "", "La date n'intervient pas. Relis le nom de la règle."], expl: "Règle 1." },
          { q: "Une bulle de filtre, c'est…", choix: ["un bloqueur de publicités.", "une option de confidentialité.", "un virus.", "le fait de voir surtout des contenus proches de ses goûts et de ses opinions."], bon: 3,
            retours: ["Ici, le « filtre » trie les contenus qu'on te montre, pas les publicités.", "Ce n'est pas un réglage : personne ne l'a choisi.", "Rien n'est infecté : c'est un effet des recommandations.", ""], expl: "Un effet possible de la répétition des recommandations." },
          { q: "Pour sortir d'une bulle de filtre, on peut…", choix: ["chercher soi-même des contenus variés et s'abonner à des sources différentes.", "aimer encore plus les mêmes contenus.", "regarder plus de vidéos recommandées.", "changer de téléphone."], bon: 0,
            retours: ["", "Tu donnerais encore plus de poids aux mêmes contenus.", "Ces vidéos sont justement choisies d'après ce que tu as déjà regardé.", "Les recommandations sont liées à ton compte et à tes traces, pas au téléphone."], expl: "On fournit d'autres données à l'algorithme, ou on s'en passe." },
          { q: "Les données utilisées pour recommander sont…", choix: ["uniquement ce qu'on déclare dans son profil.", "nos traces : contenus vus, aimés, partagés, durée de visionnage, et celles des autres utilisateurs.", "uniquement notre âge.", "aucune."], bon: 1,
            retours: ["Le profil ne suffit pas : Lina n'avait pas déclaré aimer le skate.", "", "L'âge peut servir, mais ce n'est qu'une donnée parmi beaucoup d'autres.", "Sans données, aucune règle ne peut s'appliquer."],
            jumelle: { q: "Tom regarde jusqu'au bout des vidéos d'accidents, sans jamais les aimer ni les commenter. Que peut faire l'algorithme ?", choix: ["Lui en proposer d'autres : la durée de visionnage est aussi une donnée.", "Cesser d'en proposer, puisqu'il n'a pas cliqué sur « j'aime ».", "Rien : Tom n'a laissé aucune trace."], bon: 0, retours: ["", "Le « j'aime » n'est pas la seule donnée enregistrée.", "Regarder une vidéo, c'est déjà laisser une trace : laquelle ?"], expl: "Regarder longtemps suffit à influencer son fil, même sans aimer ce que l'on voit." }, expl: "Surtout des traces enregistrées." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Recommandation.</strong> Contenu proposé par une plateforme, choisi par un algorithme à partir de données : nos traces et celles des autres utilisateurs.</p>
<p><strong>Règle 1 : utilisateurs aux goûts proches.</strong> On propose ce qu'ont aimé ceux qui ont le plus de contenus aimés en commun avec nous.</p>
<p><strong>Règle 2 : contenus similaires.</strong> On propose des contenus qui ressemblent à ceux qu'on a aimés ou consultés (genre, créateur, mots-clés).</p>
<p><strong>Bulle de filtre.</strong> À force, on risque de voir surtout ce qui ressemble à ce qu'on aime déjà. On en sort en cherchant soi-même, en variant ses sources, en réglant son fil.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>appliquer chacune des deux règles sur un petit exemple</li><li>compter les goûts en commun avec un programme</li><li>expliquer ce qu'est une bulle de filtre et comment en sortir</li></ul>` },
    ]
  },
  {
    id: "c2.3", num: "2.3", titre: "Qui fixe le but ?", resume: "Modèles économiques des plateformes, économie de l'attention, audit de son fil",
    etapes: [
      { t: "qcm", titre: "Gratuit ?", q: "Une application de vidéos est gratuite, sans abonnement et sans achat. Comment son entreprise gagne-t-elle l'essentiel de son argent ?",
        choix: ["Grâce à des dons.", "Elle ne gagne pas d'argent.", "Grâce aux impôts.", "En vendant des espaces de publicité, ciblée grâce aux données des utilisateurs."], bon: 3,
            retours: ["Quelques services vivent de dons, mais c'est rare. Que vois-tu entre deux vidéos ?", "Les serveurs et les salaires coûtent cher : quelqu'un paie. Qui ?", "Une entreprise privée ne vit pas des impôts. Que vois-tu entre deux vidéos ?", ""],
        expl: "Les utilisateurs ne paient pas : ce sont les annonceurs qui paient pour montrer leurs publicités. Plus les utilisateurs passent de temps sur l'application, plus elle peut en afficher." },
      { t: "lecon", titre: "Les modèles économiques",
        texte: `<p>Le <strong>modèle économique</strong> d'une plateforme, c'est la façon dont elle gagne de l'argent :</p>
<table class="donnees large"><thead><tr><th>Modèle</th><th>Qui paie ?</th></tr></thead><tbody>
<tr><th>Publicité</th><td>les annonceurs, pour montrer leurs publicités aux utilisateurs, souvent ciblées grâce à leurs données</td></tr>
<tr><th>Abonnement</th><td>les utilisateurs, chaque mois, pour accéder au service</td></tr>
<tr><th>Gratuit avec options payantes</th><td>une partie des utilisateurs, pour des fonctions en plus ou des achats dans l'application</td></tr>
<tr><th>Commission</th><td>les vendeurs, qui reversent un pourcentage de chaque vente réalisée sur la plateforme</td></tr>
<tr><th>Exploitation des données</th><td>d'autres entreprises, qui achètent des données ou des études tirées des usages</td></tr></tbody></table>
<aside class="retenir">Le modèle économique décide du <strong>but</strong> donné aux algorithmes de recommandation. Une plateforme payée par la publicité gagne davantage quand on y passe plus de temps : ses recommandations sont souvent réglées pour maximiser le temps passé et les réactions (l'<strong>engagement</strong>). L'algorithme ne « veut » rien : ce but est choisi par l'entreprise.</aside>` },
      { t: "tri", titre: "Quel modèle économique ?", q: "Classe ces situations (services inventés).", categories: ["Publicité", "Abonnement", "Gratuit avec options payantes", "Commission"],
        items: [
          { txt: "Une plateforme de musique coûte 11 € par mois, sans publicité.", cat: 1, expl: "L'utilisateur paie chaque mois.", retour: "Qui paie, et à quel rythme ?" },
          { txt: "Un jeu est gratuit, mais on peut acheter des tenues pour son personnage.", cat: 2, expl: "Des achats dans l'application.", retour: "Tous les joueurs paient-ils ? Seulement certains, et pour quoi ?" },
          { txt: "Un site de petites annonces prélève 8 % sur chaque objet vendu.", cat: 3, expl: "Un pourcentage de chaque vente.", retour: "Le site gagne-t-il de l'argent si rien n'est vendu ?" },
          { txt: "Un réseau social gratuit affiche une publicité toutes les cinq publications.", cat: 0, expl: "Les annonceurs paient.", retour: "L'utilisateur ne paie rien. Qui veut être vu entre deux publications ?" },
          { txt: "Une plateforme de vidéos gratuite affiche des publicités ciblées selon les vidéos regardées.", cat: 0, expl: "Publicité ciblée grâce aux traces.", retour: "L'utilisateur ne paie rien. À qui profitent les données sur les vidéos regardées ?" },
        ] },
      { t: "lecon", titre: "L'économie de l'attention",
        texte: `<p>Notre <strong>attention</strong> est limitée : une journée n'a que 24 heures. Quand le revenu dépend du temps passé, les plateformes sont en concurrence pour la capter : on parle d'<strong>économie de l'attention</strong>.</p>
<p>La <strong>conception persuasive</strong> regroupe les choix qui poussent à rester ou à revenir :</p>
<ul><li>le <strong>défilement infini</strong> : le fil n'a pas de fin, donc pas de moment naturel pour s'arrêter ;</li><li>la <strong>lecture automatique</strong> de la vidéo suivante ;</li><li>les <strong>notifications</strong>, qui font revenir dans l'application ;</li><li>les <strong>récompenses imprévisibles</strong> : on ne sait jamais combien de mentions « j'aime » on va recevoir, ce qui pousse à vérifier souvent ;</li><li>les <strong>séries</strong> à entretenir chaque jour.</li></ul>
<p>Une <strong>interface trompeuse</strong> va plus loin : elle pousse à un choix qu'on n'aurait pas fait. Exemples : un bouton « Refuser » presque invisible, une désinscription cachée au bout de six écrans. Le règlement européen DSA l'interdit aux plateformes en ligne.</p>
<p>Effets possibles : temps d'écran plus long que voulu, sommeil raccourci, et mise en avant des contenus qui font le plus réagir, parfois les plus choquants.</p>` },
      { t: "tri", titre: "Capter ou reprendre la main ?", q: "Chaque fonction sert-elle à capter l'attention, ou à aider l'utilisateur à reprendre la main ?", categories: ["Capter l'attention", "Reprendre la main"],
        items: [
          { txt: "La vidéo suivante démarre seule au bout de 5 secondes.", cat: 0, expl: "Lecture automatique.", retour: "Que faut-il faire pour s'arrêter ? Et pour continuer ?" },
          { txt: "Un rappel « Tu utilises l'application depuis 1 heure ».", cat: 1, expl: "Un minuteur aide à décider soi-même.", retour: "Ce rappel pousse-t-il à rester, ou donne-t-il une occasion d'arrêter ?" },
          { txt: "« Tu vas perdre ta série de 37 jours ! »", cat: 0, expl: "Une série à entretenir.", retour: "Que ressent-on en lisant ce message ? Que pousse-t-il à faire ?" },
          { txt: "Désactiver les notifications pendant la nuit.", cat: 1, expl: "Un réglage qui protège le sommeil.", retour: "Qui décide ici : l'application, ou l'utilisateur ?" },
          { txt: "Un fil qui ne se termine jamais.", cat: 0, expl: "Défilement infini.", retour: "Y a-t-il un moment où l'on se dit « j'ai fini » ?" },
          { txt: "Choisir un fil chronologique, limité aux comptes suivis.", cat: 1, expl: "L'utilisateur reprend le choix de ce qu'il voit.", retour: "Qui choisit l'ordre des contenus dans ce fil ?" },
        ] },
      { t: "tri", numero: 9, titre: "Persuasive ou trompeuse ?", q: "Chaque procédé relève-t-il de la conception persuasive (pousser à rester ou à revenir) ou d'une interface trompeuse (pousser à un choix qu'on n'aurait pas fait) ?",
        categories: ["Conception persuasive", "Interface trompeuse"],
        items: [
          { txt: "La vidéo suivante démarre toute seule.", cat: 0, expl: "Il faut agir pour s'arrêter, pas pour continuer.", retour: "Cela pousse à rester. Mais fait-on croire quelque chose de faux, ou cache-t-on un choix ?" },
          { txt: "« Tout accepter » est un grand bouton coloré ; « Refuser » est écrit en gris clair, tout en bas.", cat: 1, expl: "La présentation pousse à accepter sans avoir vraiment choisi.", retour: "Les deux réponses sont-elles présentées de la même façon ?" },
          { txt: "Une flamme compte tes jours de connexion à la suite.", cat: 0, expl: "On revient chaque jour pour ne pas perdre sa série.", retour: "Cela pousse à revenir. Mais cache-t-on un choix à l'utilisateur ?" },
          { txt: "S'inscrire prend un clic ; se désinscrire demande de traverser six écrans.", cat: 1, expl: "On renonce à se désinscrire, alors qu'on l'avait décidé.", retour: "L'utilisateur a décidé de partir. Que lui fait l'interface ?" },
          { txt: "Une case « J'accepte de recevoir des offres » est déjà cochée.", cat: 1, expl: "On accepte sans s'en rendre compte. Le RGPD demande au contraire un geste clair.", retour: "Si l'on ne fait rien, qu'a-t-on accepté ?" },
          { txt: "Le fil de contenus n'a pas de fin.", cat: 0, expl: "Il n'y a pas de moment naturel pour s'arrêter.", retour: "Cela pousse à rester. Mais cache-t-on un choix à l'utilisateur ?" }
        ] },
      { t: "quiz", titre: "Deux buts, deux fils",
        intro: "Une plateforme hésite entre deux buts pour son algorithme de recommandation. Elle mesure, pour quatre vidéos (inventées), le temps moyen de visionnage et la note de satisfaction donnée par les utilisateurs après coup.",
        doc: `<table class="donnees"><thead><tr><th>Vidéo</th><th>Temps moyen (s)</th><th>Satisfaction (sur 5)</th></tr></thead><tbody><tr><td>Dispute filmée dans la rue</td><td>48</td><td>1,8</td></tr><tr><td>Tutoriel de guitare</td><td>35</td><td>4,6</td></tr><tr><td>Rumeur sur une célébrité</td><td>41</td><td>2,1</td></tr><tr><td>Reportage sur les volcans</td><td>30</td><td>4,4</td></tr></tbody></table>`,
        questions: [
          { q: "Si le but est de maximiser le temps de visionnage, quelle vidéo est recommandée en premier ?", choix: ["Le tutoriel de guitare", "La dispute filmée", "Le reportage sur les volcans"], bon: 1,
            retours: ["C'est la vidéo la mieux notée. Ici, on regarde l'autre colonne.", "", "C'est le plus petit temps moyen."], expl: "48 s, le plus grand temps moyen." },
          { q: "Si le but est de maximiser la satisfaction, laquelle passe en premier ?", choix: ["Le tutoriel de guitare", "La rumeur", "La dispute filmée"], bon: 0,
            retours: ["", "Elle est regardée longtemps, mais lis la colonne « Satisfaction ».", "C'est la moins bien notée : 1,8 sur 5."], expl: "4,6 sur 5." },
          { q: "Que montre cette comparaison ?", choix: ["Que l'algorithme choisit seul son but.", "Que les deux buts donnent le même fil.", "Que le but fixé par l'entreprise change les contenus mis en avant."], bon: 2,
            retours: ["Qui a hésité entre les deux buts, au début de l'énoncé ?", "Compare tes deux réponses précédentes.", ""], expl: "Même algorithme, mêmes données, but différent : fil différent." },
        ] },
      { t: "probleme", numero: 10, titre: "Six minutes de plus par jour",
        texte: `<p>Une plateforme gratuite de vidéos, financée par la publicité, compte <strong>1 million d'utilisateurs</strong>. Elle hésite à activer la <strong>lecture automatique</strong> de la vidéo suivante. Un essai montre que chacun resterait 36 minutes par jour au lieu de 30.</p><p>Elle affiche une publicité toutes les 3 minutes et gagne <strong>0,002 €</strong> par publicité vue. Tous ces nombres sont inventés, pour raisonner.</p>`,
        parties: [
          { titre: "Le point de vue de l'entreprise", texte: `<p>Compare les deux réglages, sans et avec lecture automatique.</p>`,
            colonnes: ["Sans", "Avec"], lignes: [{ nom: "Publicités par jour et par utilisateur", v: [10, 12] }, { nom: "Revenu total par jour (€)", v: [20000, 24000] }],
            retour: (v, nom, a) => nom[0] === "P" ? "divise la durée quotidienne (30 ou 36 minutes) par 3." : "multiplie le nombre de publicités par 0,002 €, puis par 1 million d'utilisateurs.",
            indices: ["Sans lecture automatique : 30 ÷ 3 publicités, puis × 0,002 € × 1 000 000."],
            bilan: `4 000 € de plus par jour, soit près de 1,5 million d'euros par an. Pour l'entreprise, la décision semble facile.` },
          { titre: "Ton point de vue", texte: `<p>Calcule maintenant ce que la lecture automatique change <strong>pour un seul utilisateur</strong>, sur une année de 365 jours : ce qu'il rapporte en plus à l'entreprise, et le temps qu'il y passe en plus.</p>`,
            colonnes: ["En plus, par an"], tol: [0.011], lignes: [{ nom: "Argent gagné par l'entreprise (€)", v: [1.46] }, { nom: "Temps passé par l'utilisateur (h)", v: [36.5] }],
            retour: (v, nom, a) => nom[0] === "A" ? "2 publicités de plus par jour, à 0,002 € chacune, pendant 365 jours." : Math.abs(v[0] - 2190) < 1 ? "c'est la durée en minutes. Convertis-la en heures." : "6 minutes de plus par jour, pendant 365 jours. Convertis en heures.",
            indices: ["2 × 0,002 × 365 pour l'argent ; 6 × 365 ÷ 60 pour le temps."],
            bilan: `36 heures et demie de ta vie, contre 1 euro et 46 centimes. L'entreprise ne voit que le total : 1 million d'utilisateurs.` },
          { titre: "Et si l'utilisateur payait ?", texte: `<p>Un employé propose une autre idée : un abonnement sans publicité ni lecture automatique. Quel prix rapporterait autant que toute la publicité, avec lecture automatique ?</p>`,
            colonnes: ["Prix (€)"], tol: [0.011], lignes: [{ nom: "Par utilisateur et par an", v: [8.76] }, { nom: "Par utilisateur et par mois", v: [0.73] }],
            retour: (v, nom, a) => nom.endsWith("an") ? "12 publicités par jour, à 0,002 € chacune, pendant 365 jours." : "divise le prix annuel par 12.",
            indices: ["12 × 0,002 × 365 pour une année."],
            bilan: `73 centimes par mois ! Mais accepterais-tu de payer pour un service aujourd'hui gratuit ? Et ceux qui ne le peuvent pas ?` },
          { titre: "Parler à la direction", texte: `<p>Tu représentes les utilisateurs devant la direction. Rédige ton intervention, en cinq à dix lignes : faut-il activer la lecture automatique ? Défends un réglage précis, en tenant compte de l'intérêt de l'entreprise.</p>`,
            redaction: { min: 150,
              criteres: ["Je défends un réglage précis.", "Je cite au moins deux résultats calculés.", "Je présente l'intérêt de l'entreprise et celui des utilisateurs.", "Je fais le lien entre le modèle économique et le but choisi.", "Je réponds à une objection possible."],
              modele: `<p>La lecture automatique vous rapporterait 4 000 € de plus par jour. Mais regardez une seule personne : vous gagnez 1,46 € par an, elle perd 36 heures et demie, souvent sans l'avoir décidé.</p><p>Je propose que la lecture automatique soit <strong>désactivée au départ</strong>, et que chacun puisse l'activer d'un geste. Ceux qui l'apprécient l'auront, les autres garderont la main.</p><p>Vous direz que vous y perdez. C'est vrai, tant que la publicité est votre seul revenu : votre modèle économique vous pousse à maximiser le temps passé. Proposez aussi un abonnement. Même à 1 € par mois, il rapporterait davantage par abonné que la publicité, qui rapporte 73 centimes.</p><p>Tout le monde ne s'abonnera pas : une version gratuite doit rester disponible. Et un utilisateur qui se sent respecté reste plus longtemps fidèle.</p><p>D'autres positions se défendent, par exemple garder la lecture automatique avec une pause après trois vidéos.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>À 1 € par mois, quelle part des utilisateurs devrait s'abonner pour que l'entreprise retrouve les 4 000 € par jour perdus ? On suppose qu'un abonné ne voit plus de publicité et que les autres rapportent 0,02 € par jour.</p><p><em>Réponse : un abonné rapporte 12 ÷ 365 ≈ 0,0329 € par jour, soit 0,0129 € de plus qu'un non-abonné. Il en faut 4 000 ÷ 0,0129 ≈ 311 000 : près d'un utilisateur sur trois. C'est beaucoup.</em></p></details>` } }
        ],
        expl: "Un effet minuscule pour chacun devient énorme pour l'entreprise. C'est pourquoi le modèle économique pèse si lourd dans les réglages d'une application." },
      { t: "lecon", titre: "Ta production : l'audit de ton fil",
        criteres: ["Ma table compte 20 enregistrements et les quatre descripteurs demandés.", "J'ai compté les contenus par genre et les contenus sponsorisés.", "J'ai proposé une règle pour trois contenus, en disant ce qui me fait y penser.", "J'ai cité deux procédés de captation et un réglage utile.", "J'ai comparé avec un camarade et proposé une explication."],
        texte: `<p>Choisis une application que tu utilises (vidéos, musique, réseau social) et observe les <strong>20 premiers contenus</strong> de ton fil de recommandations.</p>
<ol><li>Construis une table : un enregistrement par contenu, avec les descripteurs « Genre », « Créateur déjà suivi (oui / non) », « Sponsorisé (oui / non) », « Durée ou format ».</li><li>Compte les contenus par genre et le nombre de contenus sponsorisés.</li><li>Pour trois contenus, propose la règle qui a pu les faire apparaître : goûts proches, contenus similaires, ou contenu payé.</li><li>Repère deux procédés de captation de l'attention dans l'application, et un réglage qui permet de reprendre la main.</li><li>Compare avec un camarade : vos fils se ressemblent-ils ? Pourquoi ?</li></ol>
<p>Tu n'as pas besoin de montrer tes contenus : seuls les comptages et tes explications sont demandés.</p>` },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Une plateforme financée par la publicité a intérêt à…", choix: ["ce qu'on y passe beaucoup de temps.", "ce qu'on y passe le moins de temps possible.", "supprimer les recommandations.", "ne collecter aucune donnée."], bon: 0,
            retours: ["", "Moins de temps passé, c'est moins de publicités affichées.", "Les recommandations font rester plus longtemps.", "Les données servent à cibler la publicité, donc à la vendre plus cher."], expl: "Plus de temps, plus de publicités affichées." },
          { q: "Le but d'un algorithme de recommandation est fixé…", choix: ["par l'algorithme.", "par l'entreprise qui l'utilise.", "par les utilisateurs.", "au hasard."], bon: 1,
            retours: ["L'algorithme applique des instructions : il ne se donne pas de but.", "", "Les utilisateurs peuvent parfois changer des réglages, mais le but général est fixé avant eux.", "Relis « Deux buts, deux fils » : qui hésitait ?"], expl: "Il dépend de son modèle économique." },
          { q: "Lequel n'est pas un procédé de captation de l'attention ?", choix: ["Le défilement infini.", "La lecture automatique.", "Un minuteur de temps d'écran.", "Les notifications."], bon: 2,
            retours: ["Sans fin, il n'y a pas de moment pour s'arrêter : cela capte l'attention.", "La vidéo suivante démarre sans qu'on le décide : cela capte l'attention.", "", "Elles font revenir dans l'application : cela capte l'attention."], expl: "Le minuteur aide à reprendre la main." },
          { q: "Dans le modèle de la commission, qui paie la plateforme ?", choix: ["Les annonceurs.", "Personne.", "L'État.", "Les vendeurs, sur chaque vente."], bon: 3,
            retours: ["C'est le modèle de la publicité.", "La plateforme prélève bien quelque chose. Sur quoi ?", "L'État n'intervient pas dans la vente.", ""],
            jumelle: { q: "Une application de covoiturage garde 2 € sur chaque trajet payé par un passager. Quel est son modèle économique ?", choix: ["La commission.", "L'abonnement.", "La publicité."], bon: 0, retours: ["", "Paie-t-on chaque mois, même sans voyager ?", "Aucun annonceur n'intervient ici."], expl: "Elle prélève une somme sur chaque transaction réalisée grâce à elle." }, expl: "Un pourcentage des ventes." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Modèles économiques.</strong> Publicité (les annonceurs paient, publicité souvent ciblée), abonnement, gratuit avec options payantes, commission sur les ventes, exploitation des données.</p>
<p><strong>But des algorithmes.</strong> Fixé par l'entreprise selon son modèle économique : souvent maximiser le temps passé et les réactions (engagement).</p>
<p><strong>Économie de l'attention.</strong> Les plateformes se disputent notre temps. <strong>Conception persuasive</strong> : défilement infini, lecture automatique, notifications, récompenses imprévisibles, séries. <strong>Interface trompeuse</strong> : elle pousse à un choix non voulu. Des réglages permettent de reprendre la main.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>identifier le modèle économique d'une plateforme</li><li>expliquer le lien entre modèle économique et recommandations</li><li>repérer les procédés de captation et les réglages qui aident</li><li>mener l'audit de mon fil de recommandations</li></ul>` },
    ]
  },
  {
    id: "c2.4", num: "2.4", titre: "Modérer et chercher", resume: "Modération des contenus, moteurs de recherche, résultats sponsorisés",
    etapes: [
      { t: "lecon", titre: "La modération",
        texte: `<p>Sur YouTube, des centaines d'heures de vidéos sont publiées chaque minute. La <strong>modération</strong> consiste à retirer ou à rendre moins visibles les contenus qui ne respectent pas :</p>
<ul><li>la <strong>loi</strong> : contenus <strong>illicites</strong> (harcèlement, menaces, incitation à la haine, escroqueries…) ;</li><li>les <strong>règles de la plateforme</strong>, fixées dans ses conditions d'utilisation, qui peuvent interdire davantage (violence, nudité…).</li></ul>
<p>Elle combine des <strong>outils automatiques</strong> (filtres, systèmes d'IA qui classent les contenus), des <strong>modérateurs humains</strong>, et les <strong>signalements</strong> des utilisateurs. Cette notion n'est pas exigible en évaluation. La modération commet des erreurs dans les deux sens : des contenus acceptables retirés à tort, des contenus illicites laissés en ligne.</p>
<aside class="savoir">Dans l'Union européenne, le <strong>règlement sur les services numériques</strong> (DSA), appliqué depuis 2024, oblige les plateformes à traiter les signalements de contenus illicites, à expliquer leurs décisions et le fonctionnement de leurs recommandations. Les très grandes plateformes doivent proposer un fil qui ne repose pas sur le profilage, et la publicité ciblée à partir du profil est interdite envers les mineurs. En France, la plateforme publique <strong>Pharos</strong> reçoit les signalements de contenus illicites.</aside>` },
      { t: "tri", titre: "Qui modère le mieux ?", q: "Pour chaque situation, qu'est-ce qui convient le mieux ?", categories: ["Un outil automatique", "Une personne"],
        items: [
          { txt: "Repérer, parmi des millions de publications, des copies d'une image déjà identifiée comme illicite.", cat: 0, expl: "Une tâche répétitive, à très grande échelle.", retour: "Des millions de comparaisons à une image connue : qui les fait le plus vite ?" },
          { txt: "Décider si une phrase est une moquerie entre amis ou du harcèlement.", cat: 1, expl: "Il faut comprendre le contexte : une personne.", retour: "Les mêmes mots peuvent être drôles ou blessants. Que faut-il connaître pour trancher ?" },
          { txt: "Bloquer des messages contenant un lien d'arnaque connu.", cat: 0, expl: "Une règle simple, appliquée partout.", retour: "Le lien est déjà connu. Faut-il réfléchir à chaque message ?" },
          { txt: "Examiner la contestation d'un utilisateur dont la vidéo a été retirée.", cat: 1, expl: "Le DSA impose un recours, qui suppose un examen humain.", retour: "L'utilisateur conteste justement la décision de l'outil. Qui doit la réexaminer ?" },
        ] },
      { t: "quiz", titre: "Les erreurs de la modération",
        intro: "Un outil automatique examine 1 000 publications : 40 sont réellement contraires aux règles. Il en retire 50, dont 30 réellement contraires.",
        questions: [
          { q: "Combien de publications acceptables ont été retirées à tort ?", nombre: 20,
            retours: { 10: "10, c'est l'autre erreur : des publications contraires aux règles, restées en ligne.", 30: "Ces 30 publications étaient vraiment contraires aux règles.", 50: "50, c'est tout ce qui a été retiré, à tort ou à raison." }, sinon: "Parmi les 50 publications retirées, combien ne méritaient pas de l'être ?",
            expl: "50 retirées, dont 30 contraires : 20 retirées à tort." },
          { q: "Combien de publications contraires aux règles sont restées en ligne ?", nombre: 10, expl: "40 − 30 = 10.",
            retours: { 20: "20, c'est l'autre erreur : des publications acceptables retirées à tort.", 40: "40, c'est le total des publications contraires. Certaines ont été retirées.", 30: "Ces 30 publications ont été retirées. Combien restent ?" }, sinon: "Il y a 40 publications contraires aux règles. Combien l'outil en a-t-il retiré ?" },
          { q: "Si l'on rend l'outil plus sévère, il retire davantage de publications. Qu'observe-t-on en général ?", choix: ["Moins de contenus contraires restent en ligne, mais plus de contenus acceptables sont retirés.", "Les deux erreurs disparaissent.", "Rien ne change."], bon: 0,
            retours: ["", "Retirer davantage, c'est aussi se tromper davantage sur les contenus acceptables.", "Il retire plus de publications : lesquelles, en plus ?"], expl: "Comme pour le seuil d'un filtre (question 3) : diminuer une erreur augmente souvent l'autre." },
        ] },
      { t: "lecon", titre: "Comment fonctionne un moteur de recherche ?",
        texte: `<ol class="phases"><li><strong>Explorer</strong> des programmes, les robots d'exploration, parcourent le Web en suivant les liens d'une page à l'autre</li><li><strong>Indexer</strong> pour chaque mot, le moteur range la liste des pages qui le contiennent : c'est l'index, comme celui d'un livre</li><li><strong>Classer</strong> à chaque requête, il retrouve dans l'index les pages qui contiennent les mots demandés, puis les range</li></ol>
<p>Le <strong>classement</strong> combine de nombreux critères : la <strong>pertinence</strong> (les mots de la requête sont-ils dans le titre, dans le texte ?), la <strong>popularité</strong> (combien de pages font un lien vers celle-ci ?), la fraîcheur, la langue, la localisation et parfois l'historique de l'utilisateur.</p>
<aside class="retenir">En tête des résultats apparaissent souvent des <strong>résultats sponsorisés</strong> : des annonceurs paient pour s'afficher quand on tape certains mots. Ils sont signalés par une mention comme « Sponsorisé » ou « Annonce ». Le premier résultat n'est donc pas forcément le plus pertinent.</aside>` },
      { t: "quiz", titre: "Lire une page de résultats",
        intro: "Voici la page de résultats d'un moteur de recherche (fictif) pour la requête « chaussures de course débutant ».",
        doc: `<ol class="resultats"><li><small>Sponsorisé</small><strong>Coursa : −30 % sur toute la collection</strong><span>coursa-boutique.example</span></li><li><small>Sponsorisé</small><strong>Foulée+ : livraison gratuite dès 50 €</strong><span>fouleeplus.example</span></li><li><strong>Bien choisir ses premières chaussures de course : le guide</strong><span>federation-athletisme.example</span></li><li><strong>Débuter la course à pied : 7 erreurs à éviter</strong><span>magazine-sante.example</span></li><li><strong>Chaussures de course : notre comparatif de 12 modèles</strong><span>association-consommateurs.example</span></li></ol>`,
        questions: [
          { q: "Combien de résultats sont des annonces payées ?", nombre: 2,
            retours: { 0: "Lis la petite mention au-dessus de certains titres.", 1: "Il y en a une autre. Lis la petite mention au-dessus des titres.", 5: "Tous les résultats ne portent pas la mention « Sponsorisé ».", 3: "Un comparatif n'est pas forcément une annonce. Fie-toi à la mention." }, sinon: "Compte les résultats qui portent la mention « Sponsorisé ».",
            expl: "Les deux premiers portent la mention « Sponsorisé »." },
          { q: "Pourquoi « Coursa » apparaît-il en premier ?", choix: ["C'est la page la plus pertinente.", "C'est la page la plus récente.", "La marque a payé pour apparaître sur ces mots."], bon: 2,
            retours: ["Regarde la mention placée au-dessus de son titre.", "Aucune date n'est affichée. Regarde la mention placée au-dessus de son titre.", ""], expl: "Sans paiement, un résultat sponsorisé n'apparaîtrait pas à cette place, même si sa pertinence compte aussi." },
          { q: "Quel est le premier résultat non payé ?", choix: ["Foulée+", "Le guide de la fédération d'athlétisme", "Le comparatif"], bon: 1,
            retours: ["Lis la mention placée au-dessus de ce résultat.", "", "Il est bien non payé, mais deux autres le précèdent."], expl: "Le troisième résultat, classé par le moteur." },
          { q: "Pourquoi deux élèves qui tapent la même requête peuvent-ils obtenir des résultats différents ?", choix: ["Parce que le classement peut dépendre de la localisation, de la langue et de l'historique.", "Parce que le moteur tire les résultats au hasard.", "C'est impossible."], bon: 0,
            retours: ["", "Un moteur applique des critères de classement. Lesquels peuvent changer d'un élève à l'autre ?", "Compare avec un camarade : cela arrive souvent. Quels critères peuvent changer ?"], expl: "Le classement peut être personnalisé." },
        ] },
      { t: "code", titre: "Un score de pertinence", d: 2,
        caches: ["score('a b c', ['a', 'c'])", "score('', ['a'])"],
        enonce: `<p>Un moteur très simple classe les pages selon le nombre de mots de la requête qu'elles contiennent. Complète la fonction <code>score(texte, requete)</code> : elle reçoit le texte d'une page et la liste des mots de la requête, et renvoie le nombre de mots de la requête présents dans le texte.</p><p><code>texte.split()</code> découpe le texte en une liste de mots.</p>`,
        depart: `def score(texte, requete):
    mots = texte.split()
    n = 0
    # à compléter
    return n

page = "bien choisir ses chaussures de course pour débuter"
print(score(page, ["chaussures", "course", "débutant"]))`,
        solution: `def score(texte, requete):
    mots = texte.split()
    n = 0
    for m in requete:
        if m in mots:
            n = n + 1
    return n

page = "bien choisir ses chaussures de course pour débuter"
print(score(page, ["chaussures", "course", "débutant"]))`,
        tests: [{ appels: [["score('bien choisir ses chaussures de course pour débuter', ['chaussures', 'course', 'débutant'])", "2"], ["score('recette de crêpes', ['chaussures'])", "0"], ["score('course course course', ['course'])", "1"]] }],
        indices: ["Parcours les mots de la requête : for m in requete:", "Si m in mots, ajoute 1 à n. Remarque : « débuter » et « débutant » sont des mots différents pour ce programme."] },
      { t: "probleme", numero: 8, titre: "Tricher pour être premier",
        texte: `<p>Un petit moteur de recherche range les pages avec un score. Quelqu'un tape « <strong>genou douleur course</strong> ». Quatre pages sont trouvées (sites inventés).</p>`,
        doc: `<table class="donnees etroit"><thead><tr><th>Page</th><th>Mots trouvés</th><th>Liens reçus</th><th>Sites différents</th></tr></thead><tbody><tr><th>Fédération</th><td>3</td><td>40</td><td>35</td></tr><tr><th>Kiné</th><td>3</td><td>12</td><td>12</td></tr><tr><th>MiracleGenou</th><td>1</td><td>90</td><td>2</td></tr><tr><th>Forum</th><td>2</td><td>30</td><td>25</td></tr></tbody></table><p class="muet">Mots trouvés : nombre de mots de la requête présents dans la page. Sites différents : nombre de sites d'où viennent les liens. MiracleGenou est une boutique qui vend une crème.</p>`,
        parties: [
          { titre: "La première règle", texte: `<p class="formule">score = 20 × mots trouvés + liens reçus</p><p>Calcule le score de chaque page, puis son rang (1 pour la première).</p>`,
            colonnes: ["Score", "Rang"], lignes: [{ nom: "Fédération", v: [100, 2] }, { nom: "Kiné", v: [72, 3] }, { nom: "MiracleGenou", v: [110, 1] }, { nom: "Forum", v: [70, 4] }],
            retour: (v, nom, a) => v[0] !== a[0] ? "multiplie le nombre de mots trouvés par 20, puis ajoute le nombre de liens reçus." : "le rang 1 va au plus grand score.",
            indices: ["Pour la fédération : 20 × 3 + 40."],
            bilan: `La boutique est première, alors que sa page ne contient qu'un mot sur trois. Regarde d'où viennent ses 90 liens.` },
          { titre: "La règle corrigée", texte: `<p>Le moteur change sa règle : les liens venus d'un même site ne comptent plus qu'une fois.</p><p class="formule">score = 20 × mots trouvés + sites différents</p>`,
            colonnes: ["Score", "Rang"], lignes: [{ nom: "Fédération", v: [95, 1] }, { nom: "Kiné", v: [72, 2] }, { nom: "MiracleGenou", v: [22, 4] }, { nom: "Forum", v: [65, 3] }],
            retour: (v, nom, a) => v[0] !== a[0] ? "utilise maintenant la dernière colonne du tableau, à la place des liens reçus." : "le rang 1 va au plus grand score.",
            indices: ["Pour la fédération : 20 × 3 + 35."],
            bilan: `La boutique passe de la première à la dernière place. Problème réglé ?` },
          { titre: "La réponse de la boutique", texte: `<p>MiracleGenou s'adapte. Elle écrit les trois mots de la requête dans sa page et crée 40 petits sites, qui font chacun un lien vers elle. Quel est son nouveau score, et quel est son rang ?</p>`,
            colonnes: ["Score", "Rang"], lignes: [{ nom: "MiracleGenou", v: [102, 1] }],
            retour: (v, nom, a) => v[0] === 100 ? "n'oublie pas les 2 sites qu'elle avait déjà." : v[0] === 62 ? "elle contient maintenant les trois mots de la requête." : v[0] !== a[0] ? "compte 3 mots trouvés et 42 sites différents." : "compare avec le score de la fédération.",
            indices: ["Sites différents : 2 + 40."],
            bilan: `De nouveau première ! Elle n'a pourtant rien changé à la qualité de son contenu.` },
          { titre: "Prendre position", texte: `<p>Rédige ton avis, en cinq à dix lignes. Un ami te dit : « C'est le premier résultat, donc c'est fiable. » Que lui réponds-tu ? Et le moteur devrait-il publier sa règle exacte ?</p>`,
            redaction: { min: 150,
              criteres: ["J'explique ce que mesure le score, et ce qu'il ne mesure pas.", "Je m'appuie sur au moins deux classements calculés.", "Je donne à mon ami deux vérifications à faire.", "Je présente un argument pour et un argument contre la publication de la règle."],
              modele: `<p><strong>À mon ami</strong> : le score compte des mots et des liens. Il ne mesure pas si un conseil est vrai. Avec la première règle, MiracleGenou était première grâce à 90 liens venus de deux sites seulement. Avec la règle corrigée, elle était dernière. Puis elle a triché autrement et repris la première place, sans améliorer sa page.</p><p><strong>Avant de faire confiance</strong> : regarder qui publie la page et ce qu'il a à vendre, puis comparer avec une autre source, ici la fédération ou le kiné. Vérifier aussi si le résultat est sponsorisé.</p><p><strong>Publier la règle ?</strong> Pour : chacun saurait pourquoi une page est bien classée, et l'on pourrait vérifier que le moteur ne favorise pas ses propres services. Contre : les tricheurs l'utiliseraient aussitôt, comme la boutique. Une solution intermédiaire : publier les principaux critères, et laisser des experts indépendants contrôler les détails.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>Le moteur garde sa règle corrigée. Combien de petits sites, au minimum, la boutique doit-elle créer pour dépasser la fédération, avec les trois mots dans sa page ?</p><p><em>Réponse : il faut 60 + 2 + n &gt; 95, donc n &gt; 33 : au moins 34 sites.</em></p></details>` } }
        ],
        expl: "Un classement applique une règle, et toute règle peut être exploitée. Être premier ne veut pas dire être fiable." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Un contenu illicite est un contenu…", choix: ["qui déplaît à la plateforme.", "sponsorisé.", "ancien.", "interdit par la loi."], bon: 3,
            retours: ["Il peut déplaire à la plateforme sans être interdit par la loi.", "Une publicité est autorisée si elle est signalée.", "La date ne rend pas un contenu illégal.", ""], expl: "Les règles de la plateforme peuvent interdire davantage." },
          { q: "Le règlement européen sur les services numériques (DSA) oblige notamment les plateformes à…", choix: ["supprimer toute publicité.", "fermer la nuit.", "traiter les signalements de contenus illicites et expliquer leurs décisions.", "vérifier chaque publication avant sa mise en ligne."], bon: 2,
            retours: ["La publicité reste autorisée. Seule la publicité ciblée envers les mineurs est interdite.", "Aucune règle ne fixe des heures d'ouverture.", "", "Avec des centaines d'heures de vidéos par minute, ce serait impossible."], expl: "Et à expliquer le fonctionnement de leurs recommandations." },
          { q: "L'index d'un moteur de recherche associe…", choix: ["à chaque mot, les pages qui le contiennent.", "à chaque utilisateur, son mot de passe.", "à chaque page, son prix.", "à chaque annonceur, ses clients."], bon: 0,
            retours: ["", "Un index ne contient aucun mot de passe. Pense à l'index d'un livre.", "Un index ne contient aucun prix. Pense à l'index d'un livre.", "L'index sert à retrouver des pages, pas des clients."],
            jumelle: { q: "Un moteur reçoit la requête « volcan Auvergne ». Que fait-il en premier avec son index ?", choix: ["Il retrouve les pages associées à chacun des deux mots.", "Il relit toutes les pages du Web.", "Il affiche la page la plus récente."], bon: 0, retours: ["", "Ce serait beaucoup trop long : l'index évite justement de tout relire.", "Il faut d'abord trouver les pages qui conviennent, puis les classer."], expl: "L'index évite de parcourir tout le Web à chaque requête ; le classement vient ensuite." }, expl: "Comme l'index d'un livre." },
          { q: "Un résultat sponsorisé est…", choix: ["le plus pertinent.", "choisi par le hasard.", "une page officielle.", "une annonce payée par un annonceur."], bon: 3,
            retours: ["Il est affiché parce qu'un annonceur paie, pas parce qu'il est le meilleur.", "Rien n'est tiré au sort : qui paie ?", "Une page officielle peut apparaître sans payer.", ""], expl: "Signalé par « Sponsorisé » ou « Annonce »." },
          { q: "La popularité d'une page, pour un moteur, se mesure notamment…", choix: ["au nombre de liens qui pointent vers elle.", "à sa taille en octets.", "à sa couleur.", "au nombre de ses images."], bon: 0,
            retours: ["", "Une grande page n'est pas forcément citée par d'autres.", "Un moteur ne juge pas les couleurs. Pense aux autres pages du Web.", "Les images ne disent pas si d'autres sites citent cette page."], expl: "Un lien est vu comme une recommandation de la page." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Modération.</strong> Retirer ou rendre moins visibles les contenus <strong>illicites</strong> et ceux contraires aux règles de la plateforme. Outils automatiques, modérateurs humains et signalements ; erreurs possibles dans les deux sens. Encadrée par le <strong>règlement sur les services numériques</strong> (DSA) ; signalements à <strong>Pharos</strong>.</p>
<p><strong>Moteur de recherche.</strong> Explorer le Web (robots), <strong>indexer</strong> (pour chaque mot, les pages qui le contiennent), <strong>classer</strong> (pertinence, popularité, fraîcheur, localisation…).</p>
<p><strong>Résultats sponsorisés.</strong> Des annonces payées, signalées comme telles, souvent en tête.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>expliquer les erreurs de la modération (pour ma culture, non exigible)</li><li>décrire les trois étapes d'un moteur de recherche</li><li>repérer les résultats sponsorisés</li></ul>` },
    ]
  },
  ]
},
{
  id: "p3", titre: "Comment un système d'IA est-il construit à partir de données, et d'où viennent ses biais ?", sous: "Règles écrites et paramètres ajustés ; arbre de décision ; neurone ; test, erreurs et biais",
  chapitres: [
  {
    id: "c3.1", num: "3.1", titre: "Règles écrites ou paramètres ajustés", resume: "Classifieur, exemples étiquetés, caractéristiques, sorties d'un modèle",
    etapes: [
      { t: "tri", titre: "Toi, en filtre de messagerie", q: "Avant toute machine, fais le travail toi-même : classe ces six messages.",
        categories: ["Indésirable", "Légitime"],
        items: [
          { txt: "« GAGNEZ UN TÉLÉPHONE GRATUIT !!! Cliquez ICI, ici et ici. » (3 liens, 5 mots en majuscules)", cat: 0, expl: "Promesse trop belle, liens multiples, majuscules : tous les indices concordent.", retour: "Qui offrirait un téléphone à un inconnu ? Regarde aussi les majuscules et les liens." },
          { txt: "« Rappel : conseil de classe jeudi à 17 h. » (aucun lien)", cat: 1, expl: "Un message d'information ordinaire.", retour: "Ce message demande-t-il de cliquer ou de payer ?" },
          { txt: "« Votre COLIS est BLOQUÉ : réglez 1,99 € ici. » (1 lien, 2 mots en majuscules)", cat: 0, expl: "Une tentative d'arnaque, avec peu de liens et peu de majuscules : une règle fondée seulement sur ces deux nombres risque de la laisser passer.", retour: "Attendais-tu un colis ? Que te demande ce message ?" },
          { txt: "« Au centre de documentation : 8 nouveaux livres, avec un lien vers chacun. » (8 liens, aucun mot en majuscules)", cat: 1, expl: "C'est la lettre du CDI. Beaucoup de liens, mais un message légitime : compter les liens ne suffit pas.", retour: "Qui envoie ce message, et dans quel but ?" },
          { txt: "« URGENT : votre COMPTE sera FERMÉ ce SOIR. » (2 liens, 4 mots en majuscules)", cat: 0, expl: "L'urgence et les majuscules servent à faire agir sans réfléchir.", retour: "Pourquoi le message insiste-t-il autant sur l'urgence ?" },
          { txt: "« Les photos de la sortie sont dans l'album. » (1 lien)", cat: 1, expl: "Un lien, attendu, envoyé par quelqu'un que l'on connaît.", retour: "Un seul lien suffit-il à rendre un message suspect ?" },
        ],
        expl: "Tu t'es servi d'indices. Une machine ne lit pas le sens des messages : elle ne dispose que de nombres. Dans toute cette question, chaque message sera décrit par deux nombres, le nombre de liens et le nombre de mots en majuscules." },
      { t: "lecon", titre: "Deux façons de construire un classifieur",
        texte: `<p>Un <strong>classifieur</strong> est un traitement qui attribue une catégorie à une donnée : « indésirable » ou « légitime » pour un message. Il existe deux façons d'en construire un.</p>
<table class="donnees large"><thead><tr><th></th><th>Algorithme à règles explicites</th><th>Modèle à paramètres ajustés</th></tr></thead><tbody>
<tr><th>Qui fixe la règle ?</th><td>Un humain l'écrit entièrement : « si le message a au moins 3 liens ou au moins 3 mots en majuscules, il est indésirable ».</td><td>Un humain choisit la <strong>forme</strong> de la règle (« si telle caractéristique dépasse tel seuil… ») ; un programme d'entraînement choisit les valeurs, appelées <strong>paramètres</strong>.</td></tr>
<tr><th>À partir de quoi ?</th><td>De ce que l'humain sait ou suppose.</td><td>D'<strong>exemples étiquetés</strong> : des messages dont on connaît déjà la bonne catégorie.</td></tr>
<tr><th>Comment ?</th><td>On applique la règle telle quelle.</td><td>Les paramètres sont ajustés pour que les sorties du modèle correspondent le mieux possible aux étiquettes des exemples.</td></tr></tbody></table>
<p>La seconde façon s'appelle l'<strong>apprentissage automatique</strong>. Quand chaque exemple porte la bonne réponse, on parle d'<strong>apprentissage supervisé</strong> : c'est le seul étudié ici.</p>
<aside class="retenir"><strong>Des mots justes.</strong> Un système d'IA ne « comprend » pas ce qu'est un message indésirable et ne « sait » rien : il calcule une sortie à partir de nombres. Le mot « apprentissage » est un raccourci : ce sont des <strong>paramètres</strong> qui sont <strong>ajustés</strong> pendant l'<strong>entraînement</strong>.</aside>` },
      { t: "tri", titre: "Règle écrite ou paramètres ajustés ?", q: "Pour chaque traitement, la règle a-t-elle été écrite par un humain, ou ses paramètres ont-ils été ajustés à partir d'exemples ?",
        categories: ["Règle écrite", "Paramètres ajustés"],
        items: [
          { txt: "Le calcul de la moyenne trimestrielle dans un logiciel de notes.", cat: 0, expl: "La formule est fixée par avance.", retour: "Faut-il des exemples de moyennes pour calculer une moyenne ?" },
          { txt: "Un filtre de messagerie dont le seuil a été choisi à partir de 10 000 messages déjà triés.", cat: 1, expl: "Le seuil est un paramètre, ajusté sur des exemples étiquetés.", retour: "D'où vient la valeur du seuil : de l'idée d'une personne, ou de messages déjà triés ?" },
          { txt: "Un correcteur qui signale tout mot absent de son dictionnaire.", cat: 0, expl: "La règle est explicite : présent ou absent du dictionnaire.", retour: "Peux-tu écrire cette règle en une phrase ?" },
          { txt: "Un système qui estime l'âge d'une personne sur une photo, construit à partir de photos de personnes d'âge connu.", cat: 1, expl: "Les exemples portent l'étiquette : l'âge.", retour: "Saurais-tu écrire la règle qui donne l'âge à partir des pixels ? D'où vient-elle ici ?" },
          { txt: "Une barrière de parking qui s'ouvre quand on insère un ticket payé.", cat: 0, expl: "Une règle simple, écrite par le fabricant.", retour: "Peux-tu écrire cette règle en une phrase ?" },
          { txt: "Un traducteur construit à partir de millions de phrases et de leurs traductions.", cat: 1, expl: "Ses paramètres ont été ajustés sur des paires de phrases.", retour: "Le texte dit à partir de quoi il a été construit. Relis-le." },
        ] },
      { t: "lecon", titre: "Des exemples étiquetés",
        texte: `<p>Pour construire un filtre, on rassemble des messages et on décrit chacun par des nombres. Ces nombres sont ses <strong>caractéristiques</strong> : ici, le nombre de liens et le nombre de mots en majuscules.</p>
<p>Des personnes lisent ensuite chaque message et lui attribuent sa catégorie : c'est l'<strong>étiquette</strong>. L'étiquetage est presque toujours un travail humain, souvent long.</p>
<p>Voici les 16 messages qui serviront à régler les paramètres : ce sont les <strong>données d'entraînement</strong>. Huit autres messages ont été mis de côté : ce sont les <strong>données de test</strong>, qui serviront à vérifier le filtre sur des messages qu'il n'a jamais traités.</p>
${TABLE_COURRIELS}` },
      { t: "quiz", titre: "Lire le jeu de données", doc: TABLE_COURRIELS,
        questions: [
          { q: "Combien de messages indésirables compte ce jeu de données ?", nombre: 8,
            retours: { 16: "16, c'est le nombre total de messages. Combien portent l'étiquette « indésirable » ?", 7: "Il en manque un : relis la dernière colonne.", 9: "Tu en as compté un de trop : relis la dernière colonne." }, sinon: "Compte les lignes dont la dernière colonne indique « indésirable ».",
            expl: "Les messages 1 à 8, soit autant que de messages légitimes." },
          { q: "Le message 16 contient 5 liens. Pourquoi une règle « au moins 4 liens, donc indésirable » se tromperait-elle sur lui ?", choix: ["Parce qu'il est étiqueté légitime.", "Parce qu'il a trop de majuscules.", "Elle ne se tromperait pas."], bon: 0,
            retours: ["", "Regarde sa ligne : combien de mots en majuscules a-t-il ?", "5 est au moins égal à 4 : que répond la règle ? Compare avec l'étiquette."], expl: "Comme la lettre du CDI : beaucoup de liens, mais un message légitime." },
          { q: "Le message 7 n'a que 2 liens. Quelle caractéristique le distingue des messages légitimes ?", choix: ["Son nombre de liens.", "Son nombre de mots en majuscules : 8.", "Aucune."], bon: 1,
            retours: ["D'autres messages, légitimes, ont aussi 2 liens.", "", "Compare sa deuxième caractéristique avec celle des messages légitimes."], expl: "Aucun message légitime n'a plus de 4 mots en majuscules." },
          { q: "Qui a fixé l'étiquette de chaque message ?", choix: ["Le filtre lui-même.", "Des personnes qui ont lu les messages.", "Le hasard."], bon: 1,
            retours: ["Le filtre n'existe pas encore : ces exemples servent à le construire.", "", "Une étiquette au hasard ne servirait à rien."], expl: "Le filtre reproduit au mieux les choix de ceux qui ont étiqueté, erreurs comprises : ses paramètres seront réglés sur leurs étiquettes, justes ou fausses." },
        ] },
      { t: "lecon", titre: "Ce que produit un modèle",
        texte: `<p>Un <strong>système d'IA prédictive</strong> produit, pour une donnée nouvelle, une sortie de l'un de ces trois genres :</p>
<ul><li><strong>une catégorie</strong> : indésirable ou légitime, chien ou chat, mélanome ou grain de beauté ;</li><li><strong>une valeur</strong> : l'âge estimé d'une personne sur une photo, le prix d'un appartement, la durée d'un trajet ;</li><li><strong>une action</strong>, quand la sortie commande un <strong>actionneur</strong> : le freinage d'urgence d'une voiture, l'ouverture d'une porte. Des <strong>capteurs</strong> (caméra, radar) fournissent alors les entrées.</li></ul>
<p>Un <strong>système d'IA générative</strong>, lui, produit un contenu nouveau, comme un texte ou une image : c'est l'objet de la question 4.</p>` },
      { t: "tri", titre: "Catégorie, valeur ou action ?", q: "Quel genre de sortie chaque système produit-il ?", categories: ["Une catégorie", "Une valeur", "Une action"],
        items: [
          { txt: "Un système qui indique si une radiographie montre une fracture.", cat: 0, expl: "Deux catégories : fracture ou pas.", retour: "La réponse est-elle un nombre, un geste, ou un mot parmi deux ?" },
          { txt: "Un système qui estime la consommation électrique d'une ville demain.", cat: 1, expl: "Un nombre, en mégawattheures.", retour: "Dans quelle unité s'exprimerait la réponse ?" },
          { txt: "Une voiture qui freine seule devant un obstacle.", cat: 2, expl: "La sortie commande les freins.", retour: "Que se passe-t-il dans le monde réel après le calcul ?" },
          { txt: "Un système qui indique l'espèce d'un oiseau d'après son chant.", cat: 0, expl: "Une espèce parmi une liste.", retour: "La réponse est-elle un nombre, ou un nom choisi dans une liste ?" },
          { txt: "Un système qui estime le prix d'une maison.", cat: 1, expl: "Un nombre, en euros.", retour: "Dans quelle unité s'exprimerait la réponse ?" },
          { txt: "Un aspirateur qui change de direction devant un mur.", cat: 2, expl: "La sortie commande ses roues.", retour: "Que se passe-t-il dans le monde réel après le calcul ?" },
        ] },
      { t: "predire", titre: "Une règle écrite à la main",
        code: `def classer(liens, majuscules):
    if liens >= 3 or majuscules >= 3:
        return "indésirable"
    return "légitime"

print(classer(8, 0))
print(classer(1, 2))`,
        attendu: "indésirable\nlégitime",
        expl: "La lettre du CDI (8 liens, aucune majuscule) est bloquée, et l'arnaque au colis (1 lien, 2 mots en majuscules) passe. La règle a été écrite d'après une intuition : elle se trompe sur ces deux cas." },
      { t: "code", titre: "Compter les erreurs d'une règle", d: 1,
        caches: ["nb_erreurs(EXEMPLES[8:])", "nb_erreurs(EXEMPLES[10:14])", "nb_erreurs([(1, 1, 'indésirable')])"],
        enonce: `<p>La règle écrite à la main est-elle bonne ? On la confronte aux 16 messages étiquetés.</p><p>Complète la fonction <code>nb_erreurs(exemples)</code> : elle doit renvoyer le nombre de messages pour lesquels la sortie de <code>classer</code> est différente de l'étiquette.</p>`,
        depart: EXEMPLES_PY + `
def classer(liens, majuscules):
    if liens >= 3 or majuscules >= 3:
        return "indésirable"
    return "légitime"

def nb_erreurs(exemples):
    erreurs = 0
    for (liens, majuscules, etiquette) in exemples:
        # à compléter : ajouter 1 à erreurs quand la sortie de classer
        # est différente de l'étiquette
        pass
    return erreurs

print(nb_erreurs(EXEMPLES), "erreurs sur", len(EXEMPLES), "messages")`,
        solution: EXEMPLES_PY + `
def classer(liens, majuscules):
    if liens >= 3 or majuscules >= 3:
        return "indésirable"
    return "légitime"

def nb_erreurs(exemples):
    erreurs = 0
    for (liens, majuscules, etiquette) in exemples:
        if classer(liens, majuscules) != etiquette:
            erreurs = erreurs + 1
    return erreurs

print(nb_erreurs(EXEMPLES), "erreurs sur", len(EXEMPLES), "messages")`,
        tests: [{ appels: [["nb_erreurs(EXEMPLES)", "4"], ["nb_erreurs(EXEMPLES[:8])", "0"]] }],
        indices: ["La comparaison s'écrit : if classer(liens, majuscules) != etiquette:", "Dans ce if : erreurs = erreurs + 1, décalé de quatre espaces de plus."] },
      { t: "qcm", titre: "Le mot juste", q: "Laquelle de ces phrases décrit correctement la construction d'un filtre de messagerie à partir d'exemples ?",
        choix: ["Le filtre apprend ce qu'est un message indésirable, comme le ferait un élève.", "Le filtre comprend le sens des messages qu'il lit et repère les arnaques.", "Les paramètres du filtre sont ajustés pour que ses sorties suivent les étiquettes.", "Le filtre sait reconnaître une arnaque, car il en a déjà vu beaucoup."], bon: 2,
        retours: ["C'est un raccourci courant, mais trompeur : le filtre ne fait que calculer.", "Le filtre ne lit que des nombres : liens, majuscules.", "", "Il ne « sait » rien : il compare des nombres à des seuils."],
        expl: "On évite de prêter au système des capacités humaines. Il produit des sorties à partir de nombres ; ses paramètres ont été ajustés sur des exemples." },
      { t: "probleme", numero: 12, titre: "Deux filtres sans erreur",
        texte: `<p>Un lycée veut masquer les commentaires blessants de son forum. Un programme compte, dans chaque commentaire, les mots présents dans une liste de mots agressifs. Le commentaire est masqué s'il en contient <strong>au moins s</strong>. Le seuil s est un paramètre : il sera ajusté à partir d'exemples étiquetés.</p><p>Deux élèves, Ana et Bilal, étiquettent séparément les dix mêmes commentaires (données inventées).</p>`,
        doc: `<table class="donnees etroit"><thead><tr><th>Comment.</th><th>Mots de la liste</th><th>Selon Ana</th><th>Selon Bilal</th></tr></thead><tbody>${[0, 0, 1, 1, 2, 2, 3, 3, 4, 5].map((x, k) => `<tr><td>${"ABCDEFGHIJ"[k]}</td><td>${x}</td><td>${x >= 2 ? "<strong>blessant</strong>" : "correct"}</td><td>${x >= 3 ? "<strong>blessant</strong>" : "correct"}</td></tr>`).join("")}</tbody></table>`,
        parties: [
          { titre: "Comparer les étiquettes", texte: `<p>Combien de commentaires chacun juge-t-il blessants ? Et sur combien de commentaires sont-ils d'accord ?</p>`,
            colonnes: ["Commentaires"], lignes: [{ nom: "Blessants selon Ana", v: [6] }, { nom: "Blessants selon Bilal", v: [4] }, { nom: "Même avis", v: [8] }],
            retour: (v, nom, a) => nom[0] === "M" ? (v[0] === 4 ? "compte aussi les commentaires qu'ils jugent tous les deux corrects." : "compte les lignes où les deux dernières colonnes sont identiques.") : "relis la colonne, ligne par ligne.",
            indices: ["Ils ne sont en désaccord que sur deux commentaires."],
            bilan: `D'accord 8 fois sur 10 : c'est beaucoup. Leurs filtres devraient donc se ressembler…` },
          { titre: "Ajuster le seuil", texte: `<p>On ajuste un filtre avec les étiquettes d'Ana, un autre avec celles de Bilal. Pour chaque seuil, compte les erreurs : les commentaires pour lesquels la sortie du filtre est différente de l'étiquette.</p>`,
            colonnes: ["Erreurs, Ana", "Erreurs, Bilal"], lignes: [{ nom: "s = 1", v: [2, 4] }, { nom: "s = 2", v: [0, 2] }, { nom: "s = 3", v: [2, 0] }, { nom: "s = 4", v: [4, 2] }],
            retour: (v, nom, a) => "fais la liste des commentaires qui ont au moins " + nom.slice(4) + " mot" + (nom.slice(4) === "1" ? "" : "s") + " de la liste : ils sont masqués. Compare avec les étiquettes " + (v[0] !== a[0] ? "d'Ana." : "de Bilal."),
            indices: ["Avec s = 1, le filtre masque les commentaires C à J. Ana juge C et D corrects : 2 erreurs."],
            bilan: `Chaque filtre atteint 0 erreur : s = 2 avec les étiquettes d'Ana, s = 3 avec celles de Bilal. Deux filtres parfaits, et différents !` },
          { titre: "Les utiliser sur le forum", texte: `<p>Voici 100 nouveaux commentaires : 50 ne contiennent aucun mot de la liste, 20 en contiennent un, 15 en contiennent deux, 10 en contiennent trois et 5 en contiennent quatre ou plus. Combien chaque filtre en masque-t-il ?</p>`,
            colonnes: ["Masqués"], lignes: [{ nom: "Filtre d'Ana (s = 2)", v: [30] }, { nom: "Filtre de Bilal (s = 3)", v: [15] }],
            retour: (v, nom, a) => "additionne les commentaires qui ont au moins " + (nom.includes("Ana") ? "deux" : "trois") + " mots de la liste.",
            indices: ["Filtre d'Ana : deux mots, trois mots, quatre ou plus."],
            bilan: `Le même programme, la même méthode, les mêmes commentaires, et deux fois plus de messages masqués.` },
          { titre: "Conseiller le lycée", texte: `<p>Rédige une note pour le lycée, en cinq à dix lignes. Un responsable a dit : « Prenons le filtre qui fait 0 erreur, il sera neutre. » Que lui réponds-tu ? Comment faudrait-il étiqueter les exemples ?</p>`,
            redaction: { min: 150,
              criteres: ["Je dis par rapport à quoi on compte les erreurs.", "Je m'appuie sur les résultats des deux filtres.", "J'explique ce que risque un élève avec chaque filtre.", "Je propose une façon d'étiqueter plus juste.", "Je n'écris pas que le filtre « comprend » ou « sait »."],
              modele: `<p>« 0 erreur » veut dire : aucune différence avec les étiquettes utilisées. Les deux filtres font 0 erreur, chacun par rapport à la personne qui a étiqueté. Aucun n'est neutre : le premier reproduit le jugement d'Ana, le second celui de Bilal.</p><p>La différence paraît petite, deux commentaires sur dix. Sur le forum, elle devient grande : 30 commentaires masqués contre 15. Avec le filtre d'Ana, davantage de messages acceptables risquent d'être masqués. Avec celui de Bilal, des élèves risquent de lire des propos blessants.</p><p><strong>Je conseille</strong> de définir d'abord par écrit ce qu'est un commentaire blessant, de faire étiqueter chaque exemple par plusieurs personnes différentes, puis de discuter des désaccords. Il faut aussi que chacun puisse contester une décision auprès d'un adulte.</p><p>Enfin, compter des mots ne suffit pas : on peut blesser sans aucun mot de la liste.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>Une troisième élève, Chloé, étiquette aussi les dix commentaires : elle juge blessants D, F, G, H, I et J. On garde l'avis de la majorité des trois. Quels commentaires sont blessants, et quel seuil fait le moins d'erreurs ?</p><p><em>Réponse : F, G, H, I et J sont jugés blessants par au moins deux personnes. Avec s = 2, le filtre masque aussi E : 1 erreur. Avec s = 3, il oublie F : 1 erreur aussi. Aucun seuil ne fait 0 erreur : E et F ont le même nombre de mots, mais pas la même étiquette.</em></p></details>` } }
        ],
        expl: "Un modèle suit les étiquettes qu'on lui donne. Choisir qui étiquette, et avec quelle consigne, c'est déjà décider de ce que fera le filtre." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Un algorithme à règles explicites est…", choix: ["un traitement dont un humain a écrit toutes les règles.", "un modèle réglé sur des exemples.", "un réseau de neurones.", "un système d'IA générative."], bon: 0,
            retours: ["", "C'est l'autre façon de construire un classifieur.", "Un réseau de neurones a des paramètres ajustés.", "Une IA générative produit un contenu, avec des paramètres ajustés."], expl: "Chaque étape a été décidée par celui qui l'a écrit." },
          { q: "Dans un modèle, les paramètres sont…", choix: ["les données d'entraînement.", "les valeurs ajustées pendant l'entraînement.", "les étiquettes.", "les sorties."], bon: 1,
            retours: ["Les données servent à régler les paramètres, elles n'en sont pas.", "", "Une étiquette appartient à un exemple, pas au modèle.", "La sortie est le résultat du calcul, différent pour chaque donnée."], expl: "Par exemple un seuil, ou les poids d'un neurone." },
          { q: "Une étiquette est…", choix: ["une caractéristique.", "un paramètre.", "la bonne réponse associée à un exemple.", "le nom du fichier."], bon: 2,
            retours: ["Une caractéristique se mesure, comme le nombre de liens. L'étiquette est la réponse.", "Un paramètre appartient au modèle. L'étiquette appartient à l'exemple.", "", "Le nom du fichier ne dit rien de la bonne réponse."],
            jumelle: { q: "Pour entraîner un système à reconnaître des oiseaux, on rassemble des chants et le nom de l'espèce qui chante. Où est l'étiquette ?", choix: ["C'est le nom de l'espèce.", "C'est l'enregistrement du chant.", "C'est la durée du chant."], bon: 0, retours: ["", "C'est la donnée. Quelle est la bonne réponse associée ?", "C'est une grandeur mesurée : une caractéristique."], expl: "L'étiquette est la bonne réponse, ici donnée par des personnes qui connaissent les oiseaux." }, expl: "Elle est le plus souvent fixée par des personnes." },
          { q: "Le nombre de liens d'un message est…", choix: ["une étiquette.", "une caractéristique.", "un paramètre.", "une sortie."], bon: 1,
            retours: ["L'étiquette serait « indésirable » ou « légitime ».", "", "Un paramètre est une valeur du modèle, comme un seuil. Ici, on parle du message.", "La sortie est ce que le modèle calcule."], expl: "Une caractéristique mesurée sur chaque exemple." },
          { q: "Un système qui estime la durée d'un trajet produit…", choix: ["une catégorie.", "une valeur.", "une action.", "un texte."], bon: 1,
            retours: ["Une durée est-elle choisie dans une liste de noms ?", "", "Afficher une durée ne commande aucun actionneur.", "Un texte serait produit par une IA générative."], expl: "Un nombre, en minutes." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Classifieur.</strong> Traitement qui attribue une catégorie à une donnée.</p>
<p><strong>Deux façons de le construire.</strong> Un <strong>algorithme à règles explicites</strong>, écrites par un humain ; ou un <strong>modèle</strong> dont les <strong>paramètres</strong> sont ajustés à partir d'<strong>exemples étiquetés</strong> : c'est l'apprentissage automatique, ici <strong>supervisé</strong>.</p>
<p><strong>Vocabulaire des données.</strong> Les <strong>caractéristiques</strong> sont les grandeurs mesurées sur chaque exemple ; l'<strong>étiquette</strong> est la bonne réponse, posée par des personnes. Les <strong>données d'entraînement</strong> servent à régler les paramètres, les <strong>données de test</strong> à vérifier le modèle.</p>
<p><strong>Sorties.</strong> Une catégorie, une valeur, ou une action commandée par un actionneur. Une IA générative produit un contenu.</p>
<p><strong>Mots justes.</strong> Un système d'IA traite des données et produit des sorties : il ne comprend pas, ne sait pas. Ses paramètres sont ajustés.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>distinguer une règle écrite d'un modèle à paramètres ajustés</li><li>nommer caractéristiques, étiquette, données d'entraînement et de test</li><li>dire quel genre de sortie produit un système</li><li>compter les erreurs d'une règle sur des exemples</li></ul>` },
    ]
  },
  {
    id: "c3.2", num: "3.2", titre: "Construire un arbre de décision", resume: "Tests et seuils, compter les erreurs, entraînement et test",
    etapes: [
      { t: "lecon", titre: "Un arbre de tests",
        texte: `<p>Un <strong>arbre de décision</strong> classe une donnée en lui posant des questions successives. Chaque question est un <strong>test</strong> qui compare une caractéristique à un <strong>seuil</strong> : « le message a-t-il au moins 4 liens ? ». Selon la réponse, on suit la branche « oui » ou la branche « non », jusqu'à une <strong>feuille</strong> qui donne la catégorie.</p>
${ARBRE_HTML}
<p>Dans un arbre de décision, les <strong>paramètres</strong> sont les caractéristiques testées et les seuils. Ils ne sont pas choisis au hasard : on les choisit à partir des exemples étiquetés, par une méthode que tu vas appliquer toi-même.</p>` },
      { t: "quiz", titre: "Suivre l'arbre", doc: ARBRE_HTML, intro: "Classe chaque message en suivant l'arbre depuis la première question.",
        questions: [
          { q: "Un message avec 6 liens et 3 mots en majuscules ?", choix: ["indésirable", "légitime"], bon: 0,
            retours: ["", "Commence en haut : 6 est-il supérieur ou égal à 4 ? Puis suis la branche."], expl: "6 ≥ 4 : oui ; 3 ≥ 1 : oui. Feuille « indésirable »." },
          { q: "Un message avec 5 liens et aucun mot en majuscules ?", choix: ["indésirable", "légitime"], bon: 1,
            retours: ["Le premier test mène à la branche « oui ». Quel est le second test de cette branche ?", ""], expl: "5 ≥ 4 : oui ; 0 ≥ 1 : non. Feuille « légitime », comme pour la lettre du CDI (8 liens, aucun mot en majuscules)." },
          { q: "Un message avec 2 liens et 6 mots en majuscules ?", choix: ["indésirable", "légitime"], bon: 0,
            retours: ["", "Le premier test mène à la branche « non ». Quel est le second test de cette branche ?"], expl: "2 ≥ 4 : non ; 6 ≥ 5 : oui." },
          { q: "Combien de tests au plus faut-il passer pour classer un message avec cet arbre ?", nombre: 2,
            retours: { 1: "Après le premier test, on n'arrive pas encore à une feuille.", 3: "L'arbre contient 3 tests en tout, mais un message ne les passe pas tous.", 4: "4, c'est le nombre de feuilles." }, sinon: "Suis un message depuis le haut et compte les questions jusqu'à la feuille.",
            expl: "La profondeur de l'arbre est 2 : deux questions suffisent toujours." },
        ] },
      { t: "lecon", titre: "Choisir un test : compter les erreurs",
        texte: `<p>Comment choisir le premier test ? On essaie un test candidat, par exemple « liens ≥ 4 », et l'on regarde ce qu'il fait des exemples :</p>
<ol class="phases"><li><strong>Partager</strong> les exemples en deux groupes : ceux qui passent le test (branche oui) et les autres (branche non)</li><li><strong>Décider</strong> chaque branche reçoit l'étiquette la plus fréquente parmi ses exemples</li><li><strong>Compter</strong> les exemples de l'autre étiquette sont des erreurs</li></ol>
<p>On fait ce calcul pour chaque test possible et l'on garde celui qui fait <strong>le moins d'erreurs</strong>. Si deux tests font aussi peu d'erreurs, l'un ou l'autre convient. Puis on recommence dans chaque branche, avec les exemples qui y sont arrivés.</p>
<p>Si une branche contient autant d'exemples de chaque étiquette, ou n'en contient aucun, on choisit ici « légitime » : mieux vaut laisser passer un message indésirable que bloquer un message important.</p>` },
      { t: "quiz", titre: "À la main, sur six messages",
        doc: `<table class="donnees"><thead><tr><th>Message</th><th>Liens</th><th>Majuscules</th><th>Étiquette</th></tr></thead><tbody><tr><td>A</td><td>1</td><td>0</td><th>légitime</th></tr><tr><td>B</td><td>2</td><td>4</td><th>indésirable</th></tr><tr><td>C</td><td>5</td><td>1</td><th>indésirable</th></tr><tr><td>D</td><td>6</td><td>3</td><th>indésirable</th></tr><tr><td>E</td><td>3</td><td>1</td><th>légitime</th></tr><tr><td>F</td><td>4</td><td>0</td><th>légitime</th></tr></tbody></table>`,
        intro: "Compare deux tests candidats sur ces six messages.",
        questions: [
          { q: "Avec le test « liens ≥ 4 », la branche oui contient C, D et F. Quelle étiquette reçoit-elle, et combien d'erreurs y fait-on ?", choix: ["indésirable, 1 erreur (F)", "légitime, 2 erreurs", "indésirable, aucune erreur"], bon: 0,
            retours: ["", "Compte les étiquettes de C, D et F : laquelle est la plus fréquente ?", "Relis l'étiquette de F."], expl: "Deux indésirables contre un légitime : la branche est classée indésirable, et F est mal classé." },
          { q: "Au total, combien d'erreurs fait le test « liens ≥ 4 » ?", nombre: 2,
            retours: { 1: "Tu as compté une seule branche. Il y a aussi A, B et E dans l'autre.", 0: "F est mal classé dans la branche oui. Regarde aussi la branche non.", 3: "Dans chaque branche, seuls les exemples de l'étiquette minoritaire sont des erreurs." }, sinon: "Dans chaque branche, trouve l'étiquette majoritaire, puis compte les autres exemples.",
            expl: "Branche non : A, B, E, soit deux légitimes et un indésirable ; B est une erreur. Avec F, cela fait 2 erreurs." },
          { q: "Avec le test « majuscules ≥ 2 », la branche oui contient B et D, la branche non A, C, E et F. Combien d'erreurs ?", nombre: 1,
            retours: { 0: "La branche oui n'a pas d'erreur. Et la branche non ?", 2: "Relis les étiquettes de A, C, E et F : laquelle est minoritaire ?", 3: "La branche non reçoit l'étiquette majoritaire : légitime. Les trois légitimes y sont donc bien classés." }, sinon: "Dans chaque branche, trouve l'étiquette majoritaire, puis compte les autres exemples.",
            expl: "Branche oui : deux indésirables, aucune erreur. Branche non : trois légitimes et C, indésirable : 1 erreur." },
          { q: "Quel test choisir en premier ?", choix: ["liens ≥ 4", "majuscules ≥ 2", "Les deux se valent."], bon: 1,
            retours: ["Compare les deux nombres d'erreurs que tu viens de trouver.", "", "2 erreurs contre 1 : ce n'est pas équivalent."], expl: "Il fait 1 erreur au lieu de 2." },
        ] },
      { t: "quiz", titre: "Le meilleur premier test", widget: "arbre", arbre: { donnees: COURRIELS, niveaux: 1, depart: [0, 2] },
        intro: "Choisis une caractéristique et un seuil : le graphique colore la zone classée indésirable et le tableau compte les erreurs sur les 16 messages d'entraînement. Essaie plusieurs tests.",
        questions: [
          { q: "Parmi ces tests, lequel fait le moins d'erreurs ?", choix: ["liens ≥ 2", "liens ≥ 4", "majuscules ≥ 3", "majuscules ≥ 5"], bon: 1,
            retours: ["Règle l'outil sur ce test, lis le nombre d'erreurs, puis essaie un seuil plus grand.", "", "Règle l'outil sur ce test et lis le nombre d'erreurs : un autre fait mieux.", "Règle l'outil sur ce test et lis le nombre d'erreurs : un autre fait mieux."], expl: "C'est d'ailleurs le meilleur de tous les tests possibles à un seul niveau." },
          { q: "Combien d'erreurs fait le test « liens ≥ 4 » ?", nombre: 2,
            retours: { 0: "Aucun test à un seul niveau n'y arrive. Règle l'outil sur « liens ≥ 4 » et lis le tableau.", 1: "Additionne les erreurs des deux branches." }, sinon: "Règle l'outil sur « liens ≥ 4 » et additionne les erreurs des deux branches.",
            expl: "Un message indésirable avec peu de liens, et un message légitime avec beaucoup de liens." },
          { q: "Quels messages sont mal classés par ce test ?", choix: ["Celui à 2 liens et 8 majuscules, et celui à 5 liens sans majuscule.", "Celui à 0 lien et 0 majuscule, et celui à 10 liens et 9 majuscules.", "Celui à 3 liens et 3 majuscules, et celui à 7 liens et 1 majuscule."], bon: 0,
            retours: ["", "0 lien, légitime : la branche non le classe bien. 10 liens, indésirable : la branche oui aussi.", "Compare leur nombre de liens avec 4, puis leur étiquette."], expl: "Une seule caractéristique ne suffit pas pour ces deux messages : il faut un second test." },
        ] },
      { t: "quiz", titre: "Un deuxième niveau", widget: "arbre", arbre: { donnees: COURRIELS, niveaux: 2, depart: [0, 4] },
        intro: "Le premier test est réglé sur « liens ≥ 4 ». Coche « Ajouter un test » dans une branche pour la découper à nouveau, puis choisis ce second test.",
        questions: [
          { q: "Dans la branche « non » (moins de 4 liens), quel second test corrige l'erreur ?", choix: ["liens ≥ 2", "majuscules ≥ 5", "majuscules ≥ 1"], bon: 1,
            retours: ["L'indésirable de cette branche a justement 2 liens, comme un message légitime.", "", "Plusieurs messages légitimes de cette branche ont aussi au moins 1 mot en majuscules."], expl: "Le seul indésirable de cette branche a 8 mots en majuscules ; aucun légitime n'en a plus de 4." },
          { q: "Dans la branche « oui » (au moins 4 liens), quel second test corrige l'erreur ?", choix: ["majuscules ≥ 1", "liens ≥ 6", "majuscules ≥ 5"], bon: 0,
            retours: ["", "Certains indésirables de cette branche ont 4 ou 5 liens.", "Certains indésirables de cette branche ont moins de 5 mots en majuscules."], expl: "Le seul légitime de cette branche n'a aucun mot en majuscules." },
          { q: "Avec ces deux seconds tests, combien d'erreurs reste-t-il sur les 16 messages d'entraînement ?", nombre: 0,
            retours: { 1: "Vérifie que les deux seconds tests sont réglés, un dans chaque branche.", 2: "C'était le résultat avec un seul test. Ajoute les deux seconds tests." }, sinon: "Règle les deux seconds tests dans l'outil, puis lis le nombre d'erreurs.",
            expl: "L'arbre ne fait plus aucune erreur sur ses exemples. Reste à savoir ce qu'il fait sur des messages qu'il n'a jamais traités." },
        ] },
      { t: "lecon", titre: "Entraînement, puis test",
        texte: `<p>On a choisi les tests et les seuils en regardant les 16 messages d'entraînement : c'est l'<strong>entraînement</strong> du modèle. Une fois l'entraînement terminé, les paramètres ne changent plus. Ne faire aucune erreur sur ces exemples ne prouve rien, car l'arbre a été construit pour eux.</p>
<p>Pour savoir ce qu'il vaut, on le <strong>teste</strong> sur des exemples mis de côté avant l'entraînement : les <strong>données de test</strong>. Le nombre d'erreurs sur ces données donne une idée des erreurs que fera le modèle une fois utilisé.</p>
<aside class="retenir">Un modèle juste sur ses données d'entraînement peut se tromper sur des données nouvelles. Si l'on ajoute trop de tests pour corriger chaque exemple, l'arbre colle aux particularités de ces exemples et risque de mal classer les suivants.</aside>` },
      { t: "quiz", titre: "Sur de nouveaux messages", widget: "arbre", arbre: { donnees: COURRIELS, niveaux: 2, test: true, depart: [0, 4] },
        intro: "Reconstruis l'arbre de l'étape précédente (liens ≥ 4, puis majuscules ≥ 1 dans la branche oui et majuscules ≥ 5 dans la branche non), puis coche « Essayer l'arbre sur les 8 nouveaux messages ».",
        questions: [
          { q: "Combien d'erreurs l'arbre fait-il sur les 8 nouveaux messages ?", nombre: 2,
            retours: { 0: "0, c'est sur les messages d'entraînement. As-tu coché l'essai sur les nouveaux messages ?", 4: "4, c'est avec un seul test. Ajoute les deux seconds tests." }, sinon: "Vérifie les trois réglages de l'arbre, puis coche l'essai sur les nouveaux messages.",
            expl: "Aucune erreur à l'entraînement, mais 2 au test." },
          { q: "Décoche les deux seconds tests pour ne garder que « liens ≥ 4 ». Combien d'erreurs sur les nouveaux messages ?", nombre: 4,
            retours: { 2: "2, c'est avec les deux seconds tests, ou bien sur les messages d'entraînement. Décoche-les et lis le résultat des nouveaux messages.", 3: "Un second test est peut-être encore coché." }, sinon: "Ne garde que « liens ≥ 4 », puis lis le résultat sur les nouveaux messages.",
            expl: "L'arbre à deux niveaux reste meilleur : 2 erreurs au lieu de 4." },
          { q: "Le nouveau message indésirable à 1 lien et 3 majuscules est classé légitime. Pourquoi ?", choix: ["Parce que l'arbre a été mal programmé à l'étape précédente.", "Parce qu'aucun indésirable de l'entraînement ne lui ressemblait.", "Parce que les nouveaux messages ont été mal étiquetés."], bon: 1,
            retours: ["L'arbre applique correctement ses tests : 1 ≥ 4, non ; 3 ≥ 5, non.", "", "C'est bien un indésirable. Cherche plutôt un message semblable dans les données d'entraînement."], expl: "Il a peu de liens et peu de majuscules. Un modèle peut classer des messages nouveaux, mais il se trompe davantage quand ils ressemblent peu à ses exemples. Une arnaque discrète, comme celle du colis, lui échappe." },
        ] },
      { t: "code", titre: "L'arbre en Python", d: 2,
        caches: ["classer(4, 0)", "classer(0, 5)", "classer(3, 4)", "classer(10, 1)"],
        enonce: `<p>Traduis l'arbre de décision construit plus haut en Python :</p>${ARBRE_HTML}<p>Complète les deux branches de la fonction <code>classer</code> : chacune doit contenir son second test.</p>`,
        depart: `def classer(liens, majuscules):
    if liens >= 4:
        # à compléter : second test de la branche « oui »
        return "indésirable"
    else:
        # à compléter : second test de la branche « non »
        return "légitime"

print(classer(5, 0))
print(classer(2, 6))`,
        solution: ARBRE_PY + `
print(classer(5, 0))
print(classer(2, 6))`,
        tests: [{ appels: [["classer(5, 0)", "'légitime'"], ["classer(2, 6)", "'indésirable'"], ["classer(6, 5)", "'indésirable'"], ["classer(1, 1)", "'légitime'"]] }],
        indices: ["Dans la branche oui, écris if majuscules >= 1: suivi de return \"indésirable\", puis else: et return \"légitime\".", "Fais de même dans la branche non, avec le seuil 5. Chaque niveau de if se décale de quatre espaces."] },
      { t: "predire", titre: "Tester en Python",
        code: TEST_PY + "\n" + ARBRE_PY + `
erreurs = 0
for (liens, majuscules, etiquette) in TEST:
    if classer(liens, majuscules) != etiquette:
        erreurs = erreurs + 1
        print("Erreur :", liens, majuscules)
print(erreurs, "erreurs")`,
        attendu: "Erreur : 4 2\nErreur : 1 3\n2 erreurs",
        expl: "Le programme parcourt les 8 messages de test et affiche ceux que l'arbre classe mal : un message légitime à 4 liens et 2 majuscules, et l'indésirable discret à 1 lien et 3 majuscules." },
      { t: "quiz", numero: 13, titre: "Règle écrite ou arbre ?", doc: TABLE_TEST,
        intro: "Au chapitre 3.1, une règle écrite à la main classait un message « indésirable » s'il avait au moins 3 liens ou au moins 3 mots en majuscules. Applique-la aux 8 nouveaux messages, puis compare avec l'arbre.",
        questions: [
          { q: "Quels messages légitimes la règle écrite bloque-t-elle à tort ?", choix: ["A et B seulement", "A, B, F et G", "C, D, E et H"], bon: 1,
            retours: ["La règle regarde aussi les majuscules, et « au moins 3 » comprend 3.", "", "Ceux-là sont indésirables : les bloquer est la bonne décision."], expl: "A, B et F ont au moins 3 liens ; G a 3 mots en majuscules." },
          { q: "Combien d'erreurs la règle écrite fait-elle en tout sur ces 8 messages ?", nombre: 4,
            retours: { 2: "2, c'est le résultat de l'arbre. Applique la règle « au moins 3 liens ou au moins 3 mots en majuscules ».", 8: "La règle bloque les huit messages, mais quatre d'entre eux sont vraiment indésirables." }, sinon: "Compte les messages légitimes bloqués, puis les indésirables laissés passer.",
            expl: "Elle classe bien les quatre indésirables, mais bloque les quatre messages légitimes." },
          { q: "Sur les mêmes messages, l'arbre fait 2 erreurs. Lequel des deux filtres retenir ?", choix: ["La règle écrite", "L'arbre", "Les deux se valent"], bon: 1,
            retours: ["Compare les deux nombres d'erreurs.", "", "4 erreurs contre 2 : ce n'est pas équivalent."], expl: "2 erreurs au lieu de 4. Sur les 16 messages d'entraînement aussi, l'arbre faisait mieux : 0 erreur au lieu de 4." },
          { q: "Pourquoi l'arbre fait-il mieux ici ?", choix: ["Ses seuils ont été choisis à partir de messages étiquetés.", "Il comprend le sens des messages, contrairement à la règle.", "Un arbre fait toujours moins d'erreurs qu'une règle écrite."], bon: 0,
            retours: ["", "L'arbre ne reçoit que deux nombres par message : il n'en lit pas le sens.", "Une bonne règle, écrite par quelqu'un d'expérimenté, peut battre un arbre mal construit."], expl: "Les seuils de la règle venaient d'une intuition. Une règle écrite bien choisie peut aussi être très bonne." },
          { q: "Peut-on affirmer que l'arbre sera meilleur sur tous les messages à venir ?", choix: ["Oui, puisqu'il a gagné deux fois.", "Non : 8 messages de test, c'est trop peu pour en être sûr.", "Oui, car ses paramètres ne changent plus."], bon: 1,
            retours: ["Deux petits essais ne suffisent pas pour une certitude.", "", "Des paramètres fixes n'empêchent pas de se tromper sur des messages nouveaux."], expl: "Il faudrait un test sur bien plus de messages, variés et récents." }
        ] },
      { t: "probleme", numero: 14, titre: "Le filtre parfait, tiré à pile ou face",
        texte: `<p>Une entreprise fait de la publicité : « Notre filtre de messagerie a été testé : <strong>8 bonnes réponses sur 8, aucune erreur !</strong> »</p><p>Un ancien employé raconte : « On a fabriqué <strong>512 filtres</strong> qui répondent à pile ou face : pile, indésirable ; face, légitime. On les a tous essayés sur les 8 mêmes messages, et on a gardé le meilleur. »</p>`,
        parties: [
          { titre: "Combien de suites de réponses ?", texte: `<p>Un filtre qui répond à pile ou face donne une suite de réponses. Avec 1 message, il y a 2 suites possibles. Combien y en a-t-il avec 2, 3 et 8 messages ?</p>`,
            colonnes: ["Suites possibles"], lignes: [{ nom: "2 messages", v: [4] }, { nom: "3 messages", v: [8] }, { nom: "8 messages", v: [256] }],
            retour: (v, nom, a) => v[0] === 2 * parseInt(nom) ? "chaque message ajouté double le nombre de suites, il n'en ajoute pas deux." : "chaque message ajouté double le nombre de suites possibles.",
            indices: ["C'est le même calcul qu'avec des bits, au chapitre 1.1 : 2 × 2 × 2…"],
            bilan: `Une seule de ces 256 suites donne les 8 bonnes réponses.` },
          { titre: "Essayer 512 filtres", texte: `<p>Toutes les suites ont la même probabilité. Parmi les 512 filtres, combien, en moyenne, donnent les 8 bonnes réponses ? Et combien donnent exactement 7 bonnes réponses sur 8 ?</p>`,
            colonnes: ["Filtres, en moyenne"], lignes: [{ nom: "8 sur 8", v: [2] }, { nom: "7 sur 8", v: [16] }],
            retour: (v, nom, a) => nom[0] === "8" ? "une suite sur 256 convient, et il y a 512 filtres." : v[0] === 2 ? "l'erreur peut porter sur n'importe lequel des 8 messages." : "combien de suites contiennent une seule erreur ? Elle peut porter sur le premier message, ou le deuxième…",
            indices: ["8 suites sur 256 contiennent exactement une erreur."],
            bilan: `En moyenne, deux filtres « parfaits » sortent du lot, par pur hasard. L'entreprise n'a plus qu'à choisir.` },
          { titre: "Un nouveau test", texte: `<p>On essaie maintenant l'un de ces filtres « parfaits » sur 100 nouveaux messages. Combien de bonnes réponses peut-on attendre, environ ? Et l'arbre du chapitre, qui avait 6 bonnes réponses sur 8, s'il garde le même taux de réussite ?</p>`,
            colonnes: ["Bonnes réponses"], lignes: [{ nom: "Filtre à pile ou face", v: [50] }, { nom: "Arbre du chapitre", v: [75] }],
            retour: (v, nom, a) => nom[0] === "F" ? (v[0] === 100 ? "il continue à répondre à pile ou face : son succès passé ne change rien." : "à pile ou face, il a une chance sur deux à chaque message.") : "6 sur 8, cela fait quelle proportion ? Applique-la à 100 messages.",
            indices: ["Pour l'arbre : 6 ÷ 8 = 0,75."],
            bilan: `Celui qui avait « 0 erreur » devient le moins bon. Son score ne mesurait que la chance, et le choix fait après coup.` },
          { titre: "Questionner la publicité", texte: `<p>Tu travailles pour un magazine de consommateurs. Rédige un court article, en cinq à dix lignes : pourquoi « 8 sur 8 » ne prouve-t-il rien ici ? Quelles questions faut-il poser au vendeur ?</p>`,
            redaction: { min: 150,
              criteres: ["J'explique comment un filtre au hasard peut obtenir 8 sur 8.", "Je cite au moins deux nombres calculés.", "J'explique le problème de choisir le meilleur d'après le test.", "Je propose au moins deux questions précises au vendeur."],
              modele: `<p>« 8 sur 8 » impressionne, mais le test ne portait que sur 8 messages. Un filtre qui répond à pile ou face a 1 chance sur 256 d'y arriver. Avec 512 filtres essayés, on en attend deux ! L'entreprise a choisi le meilleur après avoir vu les résultats : elle a gardé le plus chanceux, pas le plus fiable.</p><p>Sur 100 nouveaux messages, ce filtre donnerait environ 50 bonnes réponses. Un arbre de décision qui n'avait que 6 sur 8 en donnerait peut-être 75.</p><p><strong>Les questions à poser</strong> : Sur combien de messages le filtre a-t-il été testé ? Combien de filtres avez-vous essayés avant de choisir celui-ci ? L'avez-vous ensuite vérifié sur des messages qui n'avaient jamais servi, ni à l'entraînement, ni au choix ? Quelles erreurs fait-il ?</p><p>C'est pour cela qu'un bon test se fait une seule fois, à la fin, sur des données gardées de côté.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>Avec un test de 20 messages au lieu de 8, combien y a-t-il de suites de réponses possibles ? Un des 512 filtres a-t-il encore une chance raisonnable de réussir les 20 ?</p><p><em>Réponse : le produit de 20 facteurs égaux à 2 donne 1 048 576 suites. Avec 512 filtres, il y a environ 1 chance sur 2 000 que l'un d'eux réussisse. Un test plus long est bien plus difficile à réussir par hasard.</em></p></details>` } }
        ],
        expl: "Un score n'a de sens que si l'on sait combien d'essais il y a eu, et sur combien d'exemples. Des données de test qui servent à choisir ne servent plus à vérifier." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Dans un arbre de décision, chaque test compare…", choix: ["deux exemples entre eux.", "une caractéristique à un seuil.", "une étiquette à une autre.", "deux modèles."], bon: 1,
            retours: ["Un message est classé seul, sans être comparé à un autre.", "", "L'étiquette n'est pas connue pour un message nouveau.", "Il n'y a qu'un modèle : l'arbre."], expl: "« liens ≥ 4 », par exemple." },
          { q: "Les paramètres d'un arbre de décision sont…", choix: ["les étiquettes des exemples.", "les caractéristiques testées et les seuils.", "les messages de test.", "les feuilles uniquement."], bon: 1,
            retours: ["Les étiquettes servent à choisir les paramètres.", "", "Ces messages servent à vérifier l'arbre, après l'entraînement.", "Les feuilles donnent la catégorie, mais il faut aussi les tests qui y mènent."], expl: "Ce sont eux qui sont choisis pendant l'entraînement." },
          { q: "Pour choisir un test, on retient celui qui…", choix: ["utilise le plus grand seuil.", "fait le moins d'erreurs sur les exemples d'entraînement.", "sépare les exemples en deux groupes de même taille.", "a été essayé en premier."], bon: 1,
            retours: ["Un grand seuil peut faire beaucoup d'erreurs.", "", "Deux groupes égaux peuvent être très mélangés.", "On compare tous les tests avant de choisir."], expl: "Chaque branche prend l'étiquette majoritaire ; les autres exemples sont des erreurs." },
          { q: "Un arbre ne fait aucune erreur sur ses données d'entraînement. On peut en conclure…", choix: ["qu'il ne fera aucune erreur.", "rien de sûr : il faut le tester sur des données mises de côté.", "qu'il est trop simple.", "que les étiquettes sont fausses."], bon: 1,
            retours: ["Il a été construit pour ces exemples. Et les suivants ?", "", "S'il ne se trompe pas, il est plutôt assez complexe, peut-être trop.", "Rien ne le montre."],
            jumelle: { q: "Un élève s'entraîne sur dix exercices corrigés, puis on lui redonne exactement les mêmes au contrôle. Il a 20 sur 20. Que peut-on en conclure ?", choix: ["Pas grand-chose : il fallait des exercices nouveaux.", "Il maîtrise parfaitement le chapitre.", "Les exercices étaient trop difficiles."], bon: 0, retours: ["", "Il a peut-être retenu les réponses. Comment le savoir ?", "Avec 20 sur 20, c'est peu probable."], expl: "C'est la même idée : on ne juge ni un élève ni un modèle sur les exemples qui ont servi à l'entraînement." }, expl: "Il a été construit pour ces exemples-là." },
          { q: "Les données de test servent à…", choix: ["régler les seuils.", "estimer les erreurs du modèle sur des données nouvelles.", "étiqueter les données d'entraînement.", "remplacer les caractéristiques."], bon: 1,
            retours: ["Si elles servaient à régler les seuils, elles ne permettraient plus de vérifier.", "", "Les étiquettes sont posées par des personnes.", "Les caractéristiques sont les grandeurs mesurées sur chaque exemple."], expl: "Elles ne doivent pas servir à l'entraînement." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Arbre de décision.</strong> Suite de tests, chacun comparant une caractéristique à un seuil ; les feuilles donnent la catégorie. Ses <strong>paramètres</strong> sont les caractéristiques testées et les seuils.</p>
<p><strong>Construire l'arbre.</strong> Pour chaque test possible : partager les exemples en deux branches, donner à chaque branche l'étiquette majoritaire, compter les erreurs. Garder le test qui en fait <strong>le moins</strong>, puis recommencer dans chaque branche.</p>
<p><strong>Entraînement et test.</strong> Un modèle juste sur ses données d'entraînement peut se tromper sur des données nouvelles : on mesure ses erreurs sur des <strong>données de test</strong>, mises de côté avant l'entraînement.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>classer une donnée en suivant un arbre</li><li>compter les erreurs d'un test sur des exemples</li><li>choisir le test qui fait le moins d'erreurs</li><li>expliquer pourquoi on teste sur des données nouvelles</li><li>lire et compléter un arbre écrit en Python</li></ul>` },
    ]
  },
  {
    id: "c3.3", num: "3.3", titre: "Le neurone : une somme pondérée et un seuil", resume: "Poids, seuil, sortie d'un neurone ; principe des réseaux",
    etapes: [
      { t: "quiz", titre: "Vais-je au cinéma ?", intro: "Samir décide d'aller au cinéma ce soir comme le ferait un neurone. Il examine trois entrées, qui valent 1 (oui) ou 0 (non).",
        doc: `<table class="donnees large"><thead><tr><th>Entrée</th><th>Signification</th><th>Poids</th></tr></thead><tbody><tr><th>x<sub>1</sub></th><td>le film a de bonnes critiques</td><td>w<sub>1</sub> = 3</td></tr><tr><th>x<sub>2</sub></th><td>ses amis sont disponibles</td><td>w<sub>2</sub> = 2</td></tr><tr><th>x<sub>3</sub></th><td>il a un devoir à rendre demain</td><td>w<sub>3</sub> = −4</td></tr></tbody></table><p class="formule">s = 3 x<sub>1</sub> + 2 x<sub>2</sub> − 4 x<sub>3</sub>, et il va au cinéma si s &gt; 2</p>`,
        questions: [
          { q: "Bonnes critiques, amis disponibles, pas de devoir (1 ; 1 ; 0). Que fait Samir ?", choix: ["s = 5 : il va au cinéma.", "s = 1 : il reste chez lui.", "s = 9 : il va au cinéma."], bon: 0,
            retours: ["", "As-tu compté le devoir ? Ici, x₃ vaut 0.", "Le poids du devoir est −4, et il est multiplié par 0."], expl: "s = 3 + 2 − 0 = 5, et 5 > 2." },
          { q: "Critiques mauvaises, amis disponibles, pas de devoir (0 ; 1 ; 0). Que fait Samir ?", choix: ["s = 2 : il va au cinéma.", "s = 2 : il reste chez lui.", "s = 5 : il va au cinéma."], bon: 1,
            retours: ["s est juste. Mais il va au cinéma si s est strictement supérieur à 2.", "", "Les critiques sont mauvaises : x₁ vaut 0."], expl: "s = 2, et 2 n'est pas strictement supérieur à 2." },
          { q: "Bonnes critiques, amis disponibles, mais un devoir (1 ; 1 ; 1). Que fait Samir ?", choix: ["s = 5 : il va au cinéma.", "s = 9 : il va au cinéma.", "s = 1 : il reste chez lui."], bon: 2,
            retours: ["Tu as oublié le devoir : x₃ vaut 1.", "Le poids du devoir est négatif : il fait baisser la somme.", ""], expl: "s = 3 + 2 − 4 = 1." },
          { q: "Que signifie le signe négatif du poids w₃ ?", choix: ["Avoir un devoir dissuade Samir.", "Le devoir ne compte pas.", "Avoir un devoir l'encourage à sortir."], bon: 0,
            retours: ["", "Un poids de 0 voudrait dire qu'il ne compte pas.", "Un poids positif ferait monter la somme. Que fait un poids négatif ?"], expl: "Un poids négatif fait baisser la somme. C'est même l'entrée qui pèse le plus : sa valeur absolue, 4, est la plus grande." },
        ] },
      { t: "atelier", titre: "La sœur de Samir", intro: "Change les poids avec les curseurs : le tableau recalcule la décision dans les huit situations possibles.",
        objectifs: [{ consigne: "La sœur de Samir va au cinéma dès que ses amis sont disponibles, devoir ou pas, et n'y va jamais sans eux. Trouve des poids qui décrivent son comportement.", entrees: ["critiques", "amis", "devoir"], poids: [3, 2, -4], min: -5, max: 5, pas: 1, seuil: 2, cible: "amis",
          expl: "Par exemple w₁ = 0, w₂ = 3 et w₃ = 0 : seule la présence des amis compte. Ici, c'est toi qui règles les poids ; dans un système d'IA, ils sont ajustés automatiquement à partir d'exemples." }] },
      { t: "lecon", titre: "Le neurone artificiel",
        texte: `<p>Un <strong>neurone artificiel</strong> est un petit calcul :</p>
<ol><li>il reçoit des nombres en <strong>entrée</strong> : x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>… ;</li><li>il multiplie chaque entrée par un <strong>poids</strong> w<sub>1</sub>, w<sub>2</sub>, w<sub>3</sub>…, qui mesure son importance, et additionne : c'est la <strong>somme pondérée</strong> s ;</li><li>il compare cette somme à un <strong>seuil</strong> : la sortie vaut 1 si s dépasse le seuil, et 0 sinon.</li></ol>
<p class="formule">s = w<sub>1</sub> x<sub>1</sub> + w<sub>2</sub> x<sub>2</sub> + w<sub>3</sub> x<sub>3</sub>, sortie 1 si s &gt; seuil</p>
<p><strong>Exemple.</strong> Avec w<sub>1</sub> = 2, w<sub>2</sub> = −1, w<sub>3</sub> = 0,5, le seuil 1 et les entrées 1, 3 et 4 : s = 2 × 1 + (−1) × 3 + 0,5 × 4 = 1. Comme 1 ne dépasse pas strictement 1, la sortie vaut 0.</p>
<p>Les poids et le seuil sont les <strong>paramètres</strong> du neurone.</p>
<aside class="savoir"><strong>Le perceptron.</strong> En 1958, Frank Rosenblatt présente le <strong>perceptron</strong>, un neurone dont les poids sont ajustés automatiquement à partir d'exemples. En 1969, Marvin Minsky et Seymour Papert étudient ses limites : un neurone seul ne sépare deux catégories que par une ligne droite. Des réseaux vont plus loin, mais il faudra des années pour savoir bien ajuster leurs paramètres.</aside>` },
      { t: "quiz", titre: "Calculer une sortie", intro: "Un neurone a pour poids w₁ = 1,5, w₂ = −2, w₃ = 1 et pour seuil 0,5. Sa sortie vaut 1 si s > 0,5, et 0 sinon.",
        questions: [
          { q: "Pour les entrées (1 ; 0 ; 0) ?", choix: ["s = 1,5, donc la sortie vaut 1", "s = 1, donc la sortie vaut 1", "s = 1,5, donc la sortie vaut 0"], bon: 0,
            retours: ["", "Quel est le poids de la première entrée ?", "1,5 dépasse 0,5 : quelle est alors la sortie ?"], expl: "s = 1,5 × 1 = 1,5, qui dépasse 0,5." },
          { q: "Pour les entrées (1 ; 1 ; 1) ?", choix: ["s = 0,5, donc la sortie vaut 1", "s = 0,5, donc la sortie vaut 0", "s = 4,5, donc la sortie vaut 1"], bon: 1,
            retours: ["s est juste. Dépasse-t-il strictement 0,5 ?", "", "Le poids w₂ est négatif."], expl: "s = 1,5 − 2 + 1 = 0,5, qui ne dépasse pas strictement 0,5." },
          { q: "Pour les entrées (2 ; 1 ; 0) ?", choix: ["s = 1, donc la sortie vaut 1", "s = −0,5, donc la sortie vaut 0", "s = 5, donc la sortie vaut 1"], bon: 0,
            retours: ["", "La première entrée vaut 2 : multiplie son poids par 2.", "Le poids w₂ est négatif."],
            jumelle: { q: "Avec le même neurone, pour les entrées (1 ; 2 ; 3) ?", choix: ["s = 0,5, donc la sortie vaut 0", "s = 0,5, donc la sortie vaut 1", "s = 8,5, donc la sortie vaut 1"], bon: 0, retours: ["", "0,5 ne dépasse pas strictement 0,5.", "Le poids w₂ est négatif : 2 × (−2) = −4."], expl: "s = 1,5 − 4 + 3 = 0,5, qui ne dépasse pas strictement le seuil." }, expl: "s = 3 − 2 = 1." },
        ] },
      { t: "atelier", titre: "Un neurone logique", intro: "Les entrées x₁ et x₂ valent 0 ou 1. Règle les deux poids et le seuil ; la sortie vaut 1 si s dépasse le seuil.",
        objectifs: [
          { consigne: "Obtiens un neurone dont la sortie vaut 1 uniquement lorsque x₁ = 1 ET x₂ = 1.", entrees: ["première entrée", "seconde entrée"], poids: [0, 0], min: 0, max: 2, pas: 0.5, seuilVar: { val: 0, min: 0, max: 3, pas: 0.5 }, cible: "et",
            expl: "Par exemple w₁ = w₂ = 1 et le seuil 1,5 : la somme ne dépasse 1,5 que si les deux entrées valent 1." },
          { consigne: "Obtiens maintenant un neurone dont la sortie vaut 1 lorsque x₁ = 1 OU x₂ = 1 (ou les deux).", entrees: ["première entrée", "seconde entrée"], poids: [0, 0], min: 0, max: 2, pas: 0.5, seuilVar: { val: 1, min: 0, max: 3, pas: 0.5 }, cible: "ou",
            expl: "Par exemple w₁ = w₂ = 1 et le seuil 0,5. Seul le seuil a changé : le même calcul donne « et » ou « ou » selon ses paramètres." },
        ] },
      { t: "neurone", titre: "Un neurone pour trier les messages", donnees: COURRIELS,
        intro: "Un neurone reçoit les deux caractéristiques d'un message : x₁ = nombre de liens, x₂ = nombre de mots en majuscules. Sa sortie 1 signifie indésirable.",
        consigne: "Règle les deux poids et le seuil pour que le neurone ne fasse plus aucune erreur sur les 16 messages d'entraînement. La zone colorée est celle où la sortie vaut 1.",
        w: [1, 0], seuil: 3, min: 0, max: 3, pas: 0.5, smin: 0, smax: 20, spas: 1, maxErreurs: 0,
        expl: "Par exemple w₁ = w₂ = 1 et le seuil 6 : un message est classé indésirable quand liens + majuscules dépasse 6. La frontière entre les deux zones est une ligne droite : un neurone seul ne peut pas tracer d'autre frontière. C'est ce réglage, cherché à la main, qu'un programme d'entraînement ferait automatiquement." },
      { t: "code", titre: "Programmer le neurone", d: 1,
        caches: ["sortie(0, 0, 1, 1, 0)", "sortie(2, 3, 0.5, 2, 6)", "sortie(10, 0, 0.5, 3, 4.5)", "sortie(1, 1, 2, -3, -2)"],
        enonce: `<p>Complète la fonction <code>sortie(x1, x2, w1, w2, seuil)</code> : elle calcule la somme pondérée <code>w1 * x1 + w2 * x2</code> et renvoie 1 si cette somme est strictement supérieure au seuil, 0 sinon.</p>`,
        depart: `def sortie(x1, x2, w1, w2, seuil):
    s = 0          # à compléter : la somme pondérée
    # à compléter : renvoyer 1 ou 0
    return 0

print(sortie(6, 5, 1, 1, 6))   # un message indésirable
print(sortie(5, 0, 1, 1, 6))   # un message légitime`,
        solution: `def sortie(x1, x2, w1, w2, seuil):
    s = w1 * x1 + w2 * x2
    if s > seuil:
        return 1
    return 0

print(sortie(6, 5, 1, 1, 6))   # un message indésirable
print(sortie(5, 0, 1, 1, 6))   # un message légitime`,
        tests: [{ appels: [["sortie(6, 5, 1, 1, 6)", "1"], ["sortie(5, 0, 1, 1, 6)", "0"], ["sortie(1, 0, 3, 2, 2)", "1"], ["sortie(1, 1, 1, 1, 2)", "0"]] }],
        indices: ["s = w1 * x1 + w2 * x2", "if s > seuil: return 1, sinon return 0. Attention : si s est égal au seuil, la sortie vaut 0."] },
      { t: "lecon", titre: "Des neurones assemblés en réseau",
        texte: `<p>Un neurone seul ne trace qu'une frontière droite. Pour des tâches plus complexes, on <strong>assemble</strong> de nombreux neurones en <strong>réseau</strong> : les sorties des neurones d'une couche deviennent les entrées des neurones de la couche suivante, jusqu'à la sortie du réseau.</p>
<p>Un réseau de reconnaissance de chiffres manuscrits reçoit par exemple les 784 pixels d'une image de 28 × 28 pixels, et compte environ cent mille paramètres. Les modèles de langue en comptent des milliards.</p>
<p>Personne ne règle ces paramètres à la main : un programme d'entraînement les ajuste automatiquement, à partir d'un très grand nombre d'exemples, pour réduire les erreurs. La méthode qu'il utilise n'est pas étudiée en seconde ; on peut l'observer avec un outil comme <strong>TensorFlow Playground</strong> (playground.tensorflow.org).</p>
<aside class="retenir">Les réseaux de neurones artificiels doivent leur nom à une inspiration lointaine du cerveau, mais ce ne sont que des calculs : des sommes pondérées comparées à des seuils, enchaînées un très grand nombre de fois.</aside>` },
      { t: "quiz", titre: "Compter les paramètres", intro: "Chaque neurone a un poids par entrée et un seuil. La première question va plus loin que le programme : compter les paramètres d'un réseau n'est pas exigible.",
        questions: [
          { q: "Un réseau possède 4 entrées, une couche de 5 neurones, puis une couche de sortie de 3 neurones. Combien de paramètres ?", nombre: 43,
            retours: { 12: "Tu as additionné 4, 5 et 3. Chaque neurone a un poids par entrée, plus un seuil.", 35: "Ce sont tous les poids. Il manque les seuils : un par neurone.", 60: "Tu as multiplié 4, 5 et 3. Calcule couche par couche, puis additionne.", 25: "C'est la première couche. Il manque la couche de sortie.", 18: "C'est la couche de sortie. Il manque la première couche.", 47: "Les 4 entrées ne sont pas des neurones : elles n'ont pas de seuil." }, sinon: "Première couche : 5 neurones, avec 4 poids et 1 seuil chacun. Fais de même pour la couche de sortie.",
            expl: "Première couche : 4 × 5 poids + 5 seuils = 25. Couche de sortie : 5 × 3 + 3 = 18. Total : 43." },
          { q: "Une coopérative veut prédire si un melon est mûr à partir de trois mesures : couleur de l'écorce, fermeté et masse. Combien de valeurs le réseau reçoit-il en entrée ?", nombre: 3,
            retours: { 1: "1, c'est le nombre de sorties : mûr ou pas mûr.", 4: "« Mûr » est la sortie, pas une entrée." }, sinon: "Compte les mesures faites sur chaque melon.",
            expl: "Une par caractéristique. En sortie, un seul neurone suffit : mûr (1) ou pas mûr (0)." },
          { q: "De quoi la coopérative a-t-elle besoin pour faire ajuster les paramètres ?", choix: ["De nombreuses photos de la coopérative et de ses champs.", "De nombreux melons mesurés, dont on sait s'ils étaient mûrs.", "Du prix de vente des melons depuis plusieurs années."], bon: 1,
            retours: ["Des photos de champs ne disent rien de la maturité de chaque melon.", "", "Le prix ne dit pas si un melon donné était mûr."], expl: "Des exemples étiquetés, de plusieurs variétés et saisons, avec une partie mise de côté pour le test." },
        ] },
      { t: "probleme", numero: 11, titre: "La lampe du couloir",
        texte: `<p>Dans un couloir, deux interrupteurs commandent la même lampe, un à chaque bout. Changer l'un ou l'autre fait toujours changer la lampe. On note x₁ et x₂ la position des interrupteurs (0 ou 1).</p><p>Tom veut commander la lampe avec <strong>un seul neurone</strong>. Il n'y arrive pas et dit : « Il suffit de mieux régler les poids. »</p>`,
        doc: `<table class="donnees etroit"><thead><tr><th>x₁</th><th>x₂</th><th>Lampe</th></tr></thead><tbody><tr><td>0</td><td>0</td><td>0 (éteinte)</td></tr><tr><td>1</td><td>0</td><td>1 (allumée)</td></tr><tr><td>0</td><td>1</td><td>1 (allumée)</td></tr><tr><td>1</td><td>1</td><td>0 (éteinte)</td></tr></tbody></table>`,
        parties: [
          { titre: "Deux neurones connus", texte: `<p>Reprends les deux neurones de l'atelier. Ils calculent tous les deux <strong>s = x₁ + x₂</strong>, avec des seuils différents : <strong>0,5</strong> pour le neurone « ou », <strong>1,5</strong> pour le neurone « et ». La sortie vaut 1 si s dépasse le seuil, et 0 sinon.</p>`,
            colonnes: ["Neurone « ou »", "Neurone « et »"], lignes: [{ nom: "(0 ; 0)", v: [0, 0] }, { nom: "(1 ; 0)", v: [1, 0] }, { nom: "(0 ; 1)", v: [1, 0] }, { nom: "(1 ; 1)", v: [1, 1] }],
            retour: (v, nom, a) => v.some(x => x !== 0 && x !== 1) ? "la sortie d'un neurone vaut 0 ou 1. Ne confonds pas avec la somme s." : "calcule s = x₁ + x₂, puis compare avec 0,5 et avec 1,5.",
            indices: ["Pour (1 ; 0) : s = 1. Est-ce plus que 0,5 ? Plus que 1,5 ?"],
            bilan: `Aucun des deux ne donne exactement la colonne « Lampe ». Mais l'un d'eux en est proche.` },
          { titre: "Compter leurs erreurs", texte: `<p>Pour combien des quatre situations la sortie de chaque neurone est-elle différente de la lampe ?</p>`,
            colonnes: ["Erreurs"], lignes: [{ nom: "Neurone « ou »", v: [1] }, { nom: "Neurone « et »", v: [3] }],
            retour: (v, nom, a) => "compare la colonne que tu viens de remplir avec la colonne « Lampe », ligne par ligne.",
            indices: ["Le neurone « ou » ne se trompe que dans une situation : laquelle ?"],
            bilan: `Tom peut essayer tous les réglages qu'il veut : avec un seul neurone, il restera toujours au moins une erreur. Les deux situations « allumée » et les deux situations « éteinte » ne peuvent pas être séparées par une ligne droite. Dessine-les, tu verras.` },
          { titre: "Un troisième neurone", texte: `<p>Lina ajoute un neurone. Ses entrées sont les <strong>sorties</strong> des deux premiers : il calcule <strong>s = (sortie du « ou ») − (sortie du « et »)</strong>, avec le seuil 0,5.</p>`,
            colonnes: ["s", "Sortie"], lignes: [{ nom: "(0 ; 0)", v: [0, 0] }, { nom: "(1 ; 0)", v: [1, 1] }, { nom: "(0 ; 1)", v: [1, 1] }, { nom: "(1 ; 1)", v: [0, 0] }],
            retour: (v, nom, a) => v[0] !== a[0] ? "reprends ton premier tableau : sortie du « ou » moins sortie du « et »." : "la sortie vaut 1 si s dépasse 0,5, et 0 sinon.",
            indices: ["Pour (1 ; 1) : le « ou » donne 1 et le « et » donne 1. Leur différence vaut 0."],
            bilan: `C'est exactement la colonne « Lampe » : 0 erreur, avec trois neurones.` },
          { titre: "Répondre à Tom", texte: `<p>Rédige une réponse à Tom, en cinq à dix lignes. A-t-il raison de vouloir mieux régler les poids ? Pourquoi assemble-t-on des neurones en réseau ? Peut-on dire que le réseau de Lina « comprend » ce qu'est une lampe ?</p>`,
            redaction: { min: 150,
              criteres: ["J'explique pourquoi un seul neurone ne suffit pas.", "Je décris le rôle de chacun des trois neurones de Lina.", "J'utilise les résultats des tableaux.", "J'explique pourquoi le réseau ne « comprend » rien."],
              modele: `<p>Non, mieux régler les poids ne suffira pas. Un seul neurone sépare les situations par une ligne droite. Or les deux points où la lampe est allumée, (1 ; 0) et (0 ; 1), sont aux coins opposés d'un carré : aucune droite ne les sépare des deux autres. Le neurone « ou » se trompe une fois, le « et » trois fois, et aucun réglage n'atteint 0 erreur.</p><p>Lina n'a pas de meilleurs poids, elle a changé la <strong>structure</strong>. Le premier neurone repère « au moins un interrupteur à 1 », le deuxième « les deux à 1 ». Le troisième combine leurs réponses : l'un, mais pas l'autre. C'est l'idée d'un réseau : des calculs simples, enchaînés, font ce qu'un seul ne peut pas faire.</p><p>Pour autant, le réseau ne comprend rien. Il additionne, il compare à des seuils, et il recommence. C'est Lina qui sait à quoi sert la lampe. Ici, elle a choisi les paramètres elle-même ; dans un grand réseau, un programme les ajuste à partir d'exemples.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>Prouve qu'un seul neurone ne suffit pas. Note w₁ et w₂ ses poids et S son seuil. Écris ce que doit vérifier la somme dans chacune des quatre situations.</p><p><em>Réponse : pour (0 ; 0), la somme vaut 0 et la lampe est éteinte, donc 0 ≤ S. Pour (1 ; 0) et (0 ; 1), elle est allumée : w₁ &gt; S et w₂ &gt; S, donc w₁ + w₂ &gt; 2S. Comme S ≥ 0, on a 2S ≥ S, donc w₁ + w₂ &gt; S. Mais pour (1 ; 1), la lampe est éteinte : il faudrait w₁ + w₂ ≤ S. C'est impossible.</em></p></details>` } }
        ],
        expl: "Un neurone seul ne trace qu'une frontière droite. En réseau, des calculs très simples s'enchaînent et font davantage, sans rien comprendre." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Un neurone artificiel calcule…", choix: ["une moyenne de ses entrées.", "une somme pondérée de ses entrées, comparée à un seuil.", "le produit de ses entrées.", "le plus grand de ses poids."], bon: 1,
            retours: ["Dans une moyenne simple, toutes les entrées ont la même importance.", "", "Il multiplie chaque entrée par son poids, puis il additionne.", "Les poids sont fixés, le calcul porte sur les entrées."], expl: "Sortie 1 si la somme dépasse le seuil." },
          { q: "Avec w₁ = 2, w₂ = 1, le seuil 4 et les entrées 1 et 2, la sortie vaut…", choix: ["0, car s = 4 ne dépasse pas 4.", "1, car s = 4.", "1, car s = 5.", "0, car s = 3."], bon: 0,
            retours: ["", "s est juste. Dépasse-t-il strictement 4 ?", "Refais le calcul : 2 × 1 + 1 × 2.", "Tu as additionné les poids ou les entrées. Il faut multiplier chaque entrée par son poids."], expl: "s = 2 × 1 + 1 × 2 = 4, qui n'est pas strictement supérieur à 4." },
          { q: "Les paramètres d'un neurone sont…", choix: ["ses entrées.", "ses poids et son seuil.", "sa sortie.", "ses exemples."], bon: 1,
            retours: ["Les entrées changent à chaque donnée. Les paramètres, eux, restent fixes après l'entraînement.", "", "La sortie est le résultat du calcul.", "Les exemples servent à ajuster les paramètres."], expl: "Ce sont eux qui sont ajustés." },
          { q: "Un poids négatif signifie que l'entrée correspondante…", choix: ["ne compte pas.", "fait baisser la somme.", "fait toujours sortir 1.", "est une erreur."], bon: 1,
            retours: ["C'est le cas d'un poids égal à 0.", "", "Une somme plus basse dépasse moins facilement le seuil.", "C'est un réglage normal : pense au devoir de Samir."], expl: "Comme le devoir de Samir." },
          { q: "Dans un réseau de neurones, les paramètres sont réglés…", choix: ["un par un, à la main.", "automatiquement, par un programme d'entraînement.", "au hasard, une fois pour toutes.", "par l'utilisateur à chaque question."], bon: 1,
            retours: ["Avec des millions de paramètres, ce serait impossible.", "", "Ils partent souvent de valeurs au hasard, mais ils sont ensuite ajustés.", "L'utilisateur donne des entrées, il ne change pas les paramètres."], expl: "À partir d'un très grand nombre d'exemples." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Neurone artificiel.</strong> Il multiplie chaque entrée par un <strong>poids</strong>, additionne (somme pondérée s), puis compare s à un <strong>seuil</strong> : sortie 1 si s dépasse le seuil, 0 sinon.</p>
<p class="formule">s = w<sub>1</sub> x<sub>1</sub> + w<sub>2</sub> x<sub>2</sub> + …</p>
<p><strong>Paramètres.</strong> Les poids et le seuil. Les régler change le comportement du neurone : « et », « ou », filtre de messagerie.</p>
<p><strong>Limite.</strong> Un neurone seul sépare deux catégories par une ligne droite.</p>
<p><strong>Réseau.</strong> Des neurones assemblés en couches ; des milliers à des milliards de paramètres, ajustés automatiquement par un programme d'entraînement.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>calculer la sortie d'un neurone à partir des entrées, des poids et du seuil</li><li>régler poids et seuil pour réduire les erreurs</li><li>expliquer le principe d'un réseau de neurones</li><li>expliquer pourquoi un réseau n'est pas un cerveau</li></ul>` },
    ]
  },
  {
    id: "c3.4", num: "3.4", titre: "Tester un modèle, repérer ses biais", resume: "Tableau croisé des erreurs, taux de réussite, coût des erreurs, représentativité, date de coupure",
    etapes: [
      { t: "qcm", titre: "La convocation disparue", q: "Le filtre de messagerie du lycée a classé indésirable la convocation de Léa au bac blanc : elle ne l'a jamais vue. Le même jour, il a laissé passer trois publicités. Quelle erreur a eu les conséquences les plus graves ?",
        choix: ["Les trois publicités laissées passer, car elles sont plus nombreuses.", "La convocation bloquée.", "Les deux erreurs se valent."], bon: 1,
        retours: ["Trois publicités font perdre quelques secondes ; une convocation manquée peut coûter une épreuve.", "", "Elles n'ont pas les mêmes conséquences."],
        expl: "Les erreurs d'un modèle n'ont pas toutes le même coût. Il ne suffit pas de les compter : il faut savoir lesquelles il commet." },
      { t: "lecon", titre: "Le tableau croisé des erreurs",
        texte: `<p>Pour un classifieur à deux catégories, on choisit l'une d'elles comme catégorie <strong>positive</strong> : celle que l'on cherche à repérer, ici « indésirable ». Chaque message de test tombe alors dans l'une des quatre cases du <strong>tableau croisé des erreurs</strong> :</p>
<table class="donnees large"><thead><tr><th></th><th>Classé indésirable</th><th>Classé légitime</th></tr></thead><tbody>
<tr><th>Vraiment indésirable</th><td>bien classé</td><td><strong>faux négatif</strong> : un indésirable laissé passer</td></tr>
<tr><th>Vraiment légitime</th><td><strong>faux positif</strong> : un message légitime bloqué</td><td>bien classé</td></tr></tbody></table>
<p>Le <strong>taux de réussite</strong> est la proportion d'exemples bien classés : le nombre de bien classés divisé par le nombre total d'exemples de test. On mesure ainsi la <strong>fiabilité</strong> du modèle, sur des cas dont on connaît la réponse.</p>
<p>Les deux erreurs n'ont pas le même coût. Pour un filtre de messagerie, un faux positif (une convocation bloquée) est plus grave qu'un faux négatif (une publicité de plus). Pour un détecteur de fumée, c'est l'inverse : un incendie non signalé est bien plus grave qu'une fausse alerte.</p>` },
      { t: "quiz", titre: "Lire un tableau croisé des erreurs",
        doc: `<p>Un filtre a été testé sur 100 messages mis de côté.</p><table class="donnees"><thead><tr><th></th><th>Classé indésirable</th><th>Classé légitime</th></tr></thead><tbody><tr><th>Vraiment indésirable</th><td>38</td><td>2</td></tr><tr><th>Vraiment légitime</th><td>5</td><td>55</td></tr></tbody></table>`,
        questions: [
          { q: "Combien de messages légitimes ont été bloqués ?", nombre: 5, expl: "Ce sont les faux positifs.",
            retours: { 2: "2, c'est l'autre erreur : des indésirables laissés passer. Cherche la ligne « Vraiment légitime », puis la colonne « Classé indésirable ».", 38: "Ces 38 messages sont vraiment indésirables : les bloquer était la bonne décision. Regarde l'autre ligne.", 43: "43, c'est tout ce que le filtre a bloqué, à tort ou à raison. Garde seulement les messages vraiment légitimes.", 55: "Ces 55 messages légitimes sont bien arrivés. Cherche ceux qui ont été classés indésirables.", 60: "60, c'est le total des messages légitimes. Combien d'entre eux ont été bloqués ?" },
            sinon: "Un message légitime bloqué se trouve au croisement de deux informations : sa vraie étiquette (la ligne) et la sortie du filtre (la colonne).",
            jumelle: { doc: "<table class=\"donnees\"><thead><tr><th></th><th>Classé indésirable</th><th>Classé légitime</th></tr></thead><tbody><tr><th>Vraiment indésirable</th><td>24</td><td>6</td></tr><tr><th>Vraiment légitime</th><td>3</td><td>17</td></tr></tbody></table>", q: "Voici les résultats d'un autre filtre, sur 50 messages. Combien de messages légitimes a-t-il bloqués ?", nombre: 3, expl: "Ligne « Vraiment légitime », colonne « Classé indésirable ».", retours: { 6: "6, ce sont les indésirables laissés passer. Il faut l'autre ligne.", 17: "Ces 17 messages légitimes sont bien arrivés.", 27: "27, c'est tout ce que le filtre a bloqué, à tort ou à raison." }, sinon: "Repère d'abord la ligne, puis la colonne." } },
          { q: "Combien d'indésirables sont passés ?", nombre: 2, expl: "Ce sont les faux négatifs.",
            retours: { 5: "5, ce sont les messages légitimes bloqués. Ici, on cherche des indésirables.", 38: "Ces 38 indésirables ont été bloqués. Combien sont passés ?", 40: "40, c'est le total des indésirables. Combien n'ont pas été arrêtés ?", 57: "57, c'est tout ce que le filtre a laissé passer. La plupart de ces messages sont légitimes." }, sinon: "« Passer », pour le filtre, c'est être classé légitime. Cherche cette colonne, sur la ligne des indésirables." },
          { q: "Quelle est la proportion d'erreurs sur ces 100 messages ?", nombre: 7, unite: "%",
            retours: { 2: "Tu n'as compté qu'une sorte d'erreur : il y a aussi des messages légitimes bloqués.", 5: "Tu n'as compté qu'une sorte d'erreur : il y a aussi des indésirables laissés passer.", 93: "93 %, c'est la part des messages bien classés : le taux de réussite. On demande les erreurs." }, sinon: "Additionne les deux sortes d'erreurs, puis compare au nombre total de messages.",
            expl: "2 + 5 = 7 erreurs sur 100 : le taux de réussite est de 93 sur 100." },
          { q: "Sur les 60 messages légitimes, quelle part a été bloquée ? Prends ta calculatrice et arrondis à l'unité.", nombre: 8, tol: 0.4, unite: "%",
            retours: { 5: "5 % serait la part de tous les messages (5 sur 100). Ici, on ne regarde que les 60 messages légitimes.", 12: "Tu as calculé 60 ÷ 5. Une part se calcule dans l'autre sens : ce que l'on cherche, divisé par le total.", 92: "92 %, c'est la part des messages légitimes qui arrivent.", 0.08: "Le calcul est bon : 5 ÷ 60 ≈ 0,08. Il reste à l'écrire en pourcentage." }, sinon: "Divise le nombre de messages légitimes bloqués par le nombre total de messages légitimes, puis multiplie par 100.",
            expl: "5 ÷ 60 ≈ 0,083 : environ un message légitime sur douze n'arrive pas. Pour l'utilisateur, c'est ce chiffre qui compte." },
        ] },
      { t: "quiz", titre: "Régler le seuil", widget: "seuil",
        seuil: { etiquettes: ["indésirable", "légitime"], min: 0, max: 20, depart: 6,
          scores: [[4, 0], [6, 0], [7, 0], [9, 0], [11, 0], [12, 0], [13, 0], [15, 0], [16, 0], [19, 0], [0, 1], [1, 1], [2, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [8, 1], [10, 1]] },
        intro: "Un neurone de poids w₁ = w₂ = 1 calcule pour chaque message un score : liens + majuscules. Voici 20 nouveaux messages, ronds pour les indésirables, carrés pour les légitimes. Déplace le seuil et observe le tableau croisé des erreurs.",
        questions: [
          { q: "Quel est le plus petit seuil pour lequel aucun message légitime n'est bloqué ?", nombre: 10,
            retours: { 3: "Tu as cherché l'inverse : avec 3, aucun indésirable ne passe. Ici, on veut 0 faux positif.", 8: "Avec 8, un message légitime dépasse encore le seuil. Lis la case des faux positifs.", 9: "Avec 9, un message légitime dépasse encore le seuil. Lis la case des faux positifs.", 11: "Aucun légitime n'est bloqué, mais un seuil plus petit suffit. Un message est bloqué s'il dépasse strictement le seuil.", 12: "Aucun légitime n'est bloqué, mais un seuil plus petit suffit." }, sinon: "Déplace le curseur jusqu'à lire 0 dans la case des faux positifs, puis reviens en arrière tant qu'elle reste à 0.",
            expl: "Le message légitime au score le plus élevé a 10 : il faut que le seuil soit au moins 10 pour qu'il ne le dépasse pas." },
          { q: "Avec ce seuil, combien d'indésirables passent ?", nombre: 4,
            retours: { 0: "Il n'y a plus de faux positifs, mais regarde l'autre case d'erreur.", 6: "6, ce sont les indésirables bloqués. Combien sont passés ?" }, sinon: "Laisse le curseur sur la réponse précédente et lis la case des faux négatifs.",
            expl: "Les indésirables de score 4, 6, 7 et 9 ne dépassent pas 10." },
          { q: "Quel est le plus grand seuil pour lequel aucun indésirable ne passe ?", nombre: 3,
            retours: { 0: "Aucun indésirable ne passe, mais un seuil plus grand convient aussi.", 1: "Aucun indésirable ne passe, mais un seuil plus grand convient aussi.", 2: "Aucun indésirable ne passe, mais un seuil plus grand convient aussi.", 4: "Avec 4, l'indésirable de score 4 ne dépasse pas le seuil : il passe.", 10: "C'était la première question. Cette fois, on veut 0 faux négatif." }, sinon: "Déplace le curseur jusqu'à lire 0 dans la case des faux négatifs, puis avance tant qu'elle reste à 0.",
            expl: "Le plus petit score d'indésirable est 4 : avec le seuil 3, il le dépasse. Mais 5 messages légitimes sont alors bloqués." },
          { q: "Que se passe-t-il quand on augmente le seuil ?", choix: ["Moins de faux positifs, mais plus de faux négatifs.", "Moins d'erreurs de toutes sortes.", "Plus de faux positifs, mais moins de faux négatifs."], bon: 0,
            retours: ["", "Compare les deux cases d'erreur pour les seuils 3 et 10 : l'une se vide, l'autre se remplit.", "C'est l'effet inverse. Plus le seuil est haut, plus il est difficile d'être classé indésirable."],
            jumelle: { q: "On baisse le seuil d'un détecteur de fumée : il sonne pour moins de fumée. Que se passe-t-il en général ?", choix: ["Plus de fausses alertes, mais moins d'incendies manqués.", "Moins de fausses alertes, et moins d'incendies manqués.", "Moins de fausses alertes, mais plus d'incendies manqués."], bon: 0, retours: ["", "Un détecteur qui sonne plus facilement sonne aussi plus souvent pour rien.", "Ce serait l'effet d'un seuil plus haut : le détecteur sonnerait moins souvent."], expl: "Un seuil plus bas déclenche l'alarme plus souvent, à tort comme à raison." }, expl: "Aucun seuil ne supprime les deux erreurs à la fois : choisir le seuil, c'est choisir quelle erreur on préfère commettre. C'est une décision humaine." },
        ] },
      { t: "tri", titre: "Quelle erreur coûte le plus ?", q: "Dans chaque situation, la catégorie positive est indiquée entre parenthèses. Quelle erreur a les conséquences les plus graves ?",
        categories: ["Le faux positif", "Le faux négatif"],
        items: [
          { txt: "Un détecteur de fumée (positif : incendie).", cat: 1, expl: "Un incendie non signalé peut tuer ; une fausse alerte dérange.", retour: "Imagine les deux cas : l'alarme sonne pour rien, ou elle ne sonne pas alors qu'il y a le feu." },
          { txt: "Un filtre de messagerie (positif : indésirable).", cat: 0, expl: "Un message important bloqué coûte en général plus qu'une publicité de plus. Mais une arnaque qui passe peut aussi coûter cher : il faut rester prudent.", retour: "Imagine une convocation bloquée, puis une publicité de plus." },
          { txt: "Le freinage automatique d'une voiture (positif : obstacle).", cat: 1, expl: "Un obstacle non détecté provoque un accident. Un freinage inutile est gênant, et peut aussi être dangereux : c'est pourquoi le réglage est délicat.", retour: "Le faux négatif, ici : un obstacle est là, et la voiture ne le détecte pas." },
          { txt: "Un contrôle antidopage (positif : dopé).", cat: 0, expl: "Un sportif innocent serait sanctionné à tort : c'est pourquoi il a le droit de demander l'analyse d'un second échantillon.", retour: "Le faux positif, ici : un sportif innocent est déclaré dopé." },
          { txt: "Le dépistage d'une maladie grave, suivi d'examens complémentaires (positif : malade).", cat: 1, expl: "Un malade non détecté n'est pas soigné ; une personne saine détectée à tort passe des examens qui lèveront le doute.", retour: "Des examens complémentaires corrigent une seule des deux erreurs. Laquelle ?" },
        ] },
      { t: "probleme", numero: 15, titre: "Quel filtre pour quel client ?",
        texte: `<p>Une entreprise a construit trois filtres de messagerie. Ce sont ceux des chapitres 3.1 à 3.3 : la règle écrite (au moins 3 liens ou au moins 3 mots en majuscules), l'arbre de décision et le neurone. Elle les a testés sur les huit messages mis de côté.</p><p>Deux clients veulent chacun un filtre. À toi de les conseiller, calculs à l'appui.</p>`,
        doc: `<table class="donnees etroit"><thead><tr><th>N°</th><th>Étiquette</th><th>Règle</th><th>Arbre</th><th>Neurone</th></tr></thead><tbody>${
          [[6, 0, 0], [4, 2, 0], [1, 3, 1], [7, 6, 1], [3, 9, 1], [3, 1, 0], [0, 3, 0], [8, 3, 1]].map(([l, m, y], k) => { const n = x => x ? "I" : "L"; return `<tr><td>${k + 1}</td><td><strong>${n(y)}</strong></td><td>${n(l >= 3 || m >= 3)}</td><td>${n(l >= 4 ? m >= 1 : m >= 5)}</td><td>${n(l + m > 6)}</td></tr>`; }).join("")}</tbody></table><p class="muet">I : indésirable (catégorie positive). L : légitime.</p>`,
        parties: [
          { titre: "Compter les deux erreurs", texte: `<p>Pour chaque filtre, compare ses sorties avec les étiquettes.</p>`,
            colonnes: ["Faux positifs", "Faux négatifs"], lignes: [{ nom: "Règle écrite", v: [4, 0] }, { nom: "Arbre", v: [1, 1] }, { nom: "Neurone", v: [0, 1] }],
            retour: (v, nom, a) => v[0] === a[1] && v[1] === a[0] ? "tu as échangé les deux erreurs. Un faux positif est un message légitime classé indésirable." : v[0] !== a[0] ? "recompte les messages légitimes que ce filtre a classés indésirables." : "recompte les messages indésirables que ce filtre a classés légitimes.",
            indices: ["Commence par la règle écrite. Parcours les huit lignes et coche celles où sa sortie diffère de l'étiquette.", "Pour chaque ligne cochée : si l'étiquette est « légitime », c'est un faux positif ; si elle est « indésirable », c'est un faux négatif."],
            bilan: `Au total : 4 erreurs pour la règle écrite, 2 pour l'arbre, 1 pour le neurone. Mais les deux clients ne craignent pas la même erreur.` },
          { titre: "Calculer le coût pour chaque client", texte: `<p><strong>Le lycée</strong> craint les convocations perdues : il compte 5 points pour un message légitime bloqué et 1 point pour un indésirable qui passe.</p><p><strong>L'association</strong>, déjà victime d'une arnaque, compte l'inverse : 1 point pour un message légitime bloqué et 5 points pour un indésirable qui passe.</p><p>Calcule le coût total de chaque filtre, pour chaque client.</p>`,
            colonnes: ["Lycée", "Association"], lignes: [{ nom: "Règle écrite", v: [20, 4] }, { nom: "Arbre", v: [6, 6] }, { nom: "Neurone", v: [1, 5] }],
            retour: (v, nom, a) => v[0] === a[1] && v[1] === a[0] ? "tu as échangé les deux clients. Relis combien de points chacun compte pour un message légitime bloqué." : v[0] !== a[0] ? "revois le calcul pour le lycée : 5 points par faux positif, 1 point par faux négatif." : "revois le calcul pour l'association : 1 point par faux positif, 5 points par faux négatif.",
            indices: ["Coût = points d'un faux positif × nombre de faux positifs + points d'un faux négatif × nombre de faux négatifs.", "Pour l'arbre et le lycée : 5 × 1 + 1 × 1."],
            bilan: `Le classement des filtres change avec le client, alors que les erreurs sont les mêmes.` },
          { titre: "Une offre trop belle", texte: `<p>Un vendeur propose un quatrième filtre, « Zéro risque » : il bloque <strong>tous</strong> les messages, sans exception. Quel serait son coût, sur les mêmes huit messages ?</p>`,
            colonnes: ["Lycée", "Association"], lignes: [{ nom: "Zéro risque", v: [20, 4] }],
            retour: (v, nom, a) => v[0] === a[1] && v[1] === a[0] ? "tu as échangé les deux clients." : "ce filtre bloque les huit messages. Combien de messages légitimes parmi eux ? Combien d'indésirables passent ?",
            indices: ["Parmi les huit messages, quatre sont légitimes. Ce filtre les bloque tous, et aucun indésirable ne passe."],
            bilan: `Compare ces deux coûts avec ceux de la règle écrite. Puis relis la colonne « Règle » du premier tableau, de haut en bas.` },
          { titre: "Conseiller les deux clients", texte: `<p>Rédige ton conseil au lycée, puis à l'association, en cinq à dix lignes. Dis aussi ce que le filtre « Zéro risque » t'a fait découvrir.</p>`,
            redaction: { min: 150,
              criteres: ["Je donne un conseil au lycée et un conseil à l'association.", "Chaque conseil s'appuie sur les coûts calculés.", "J'explique ce que « Zéro risque » révèle sur la règle écrite.", "Je donne au moins une limite de ce test."],
              modele: `<p><strong>Le lycée</strong> : le neurone. Son coût est de 1 point, contre 6 pour l'arbre et 20 pour la règle écrite.</p><p><strong>L'association</strong> : la règle écrite a le coût le plus bas, 4 points. Mais « Zéro risque » obtient le même coût, et ce n'est pas un hasard : sur ces huit messages, la règle écrite bloque tout, elle aussi. Une messagerie où plus rien n'arrive ne sert à rien. Je conseille donc plutôt le neurone : 5 points, un seul indésirable passé et aucun message légitime perdu.</p><p><strong>Les limites</strong> : huit messages, c'est très peu, et il faudrait refaire le test sur beaucoup d'autres. Les points sont choisis par des personnes : il faut vérifier avec chaque client qu'ils correspondent aux vraies conséquences des erreurs.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>L'association hésite sur le nombre de points d'un indésirable qui passe. Avec 1 point pour un message légitime bloqué, pour quelle valeur la règle écrite et le neurone ont-ils le même coût ?</p><p><em>Réponse : la règle coûte toujours 4 points et le neurone autant de points qu'un indésirable qui passe. Ils sont à égalité pour 4 points ; au-delà, la règle devient moins chère.</em></p></details>` } }
        ],
        expl: "Un coût se calcule, mais les points sont un choix humain. Et un bon score ne suffit pas : il faut regarder ce que fait vraiment le modèle." },
      { t: "code", titre: "Compter les deux erreurs", d: 2,
        caches: ["faux_negatifs(RESULTATS[:3])", "faux_negatifs([('indésirable', 'légitime'), ('légitime', 'indésirable')])", "faux_negatifs([])", "faux_negatifs([('indésirable', 'indésirable')] * 4)"],
        enonce: `<p>La liste <code>RESULTATS</code> contient, pour chaque message de test, sa vraie étiquette puis la sortie du filtre. La fonction <code>faux_positifs</code> est écrite.</p><p>En t'en inspirant, complète <code>faux_negatifs</code> : elle compte les messages vraiment indésirables que le filtre a classés légitimes.</p>`,
        depart: `# (vraie étiquette, sortie du filtre)
RESULTATS = [("indésirable", "indésirable"), ("légitime", "indésirable"), ("indésirable", "légitime"),
             ("légitime", "légitime"), ("légitime", "indésirable"), ("indésirable", "indésirable"),
             ("légitime", "légitime"), ("indésirable", "indésirable"), ("légitime", "légitime"), ("légitime", "légitime")]

def faux_positifs(resultats):
    n = 0
    for (vraie, sortie) in resultats:
        if vraie == "légitime" and sortie == "indésirable":
            n = n + 1
    return n

def faux_negatifs(resultats):
    n = 0
    # à compléter
    return n

print("Faux positifs :", faux_positifs(RESULTATS))
print("Faux négatifs :", faux_negatifs(RESULTATS))`,
        solution: `# (vraie étiquette, sortie du filtre)
RESULTATS = [("indésirable", "indésirable"), ("légitime", "indésirable"), ("indésirable", "légitime"),
             ("légitime", "légitime"), ("légitime", "indésirable"), ("indésirable", "indésirable"),
             ("légitime", "légitime"), ("indésirable", "indésirable"), ("légitime", "légitime"), ("légitime", "légitime")]

def faux_positifs(resultats):
    n = 0
    for (vraie, sortie) in resultats:
        if vraie == "légitime" and sortie == "indésirable":
            n = n + 1
    return n

def faux_negatifs(resultats):
    n = 0
    for (vraie, sortie) in resultats:
        if vraie == "indésirable" and sortie == "légitime":
            n = n + 1
    return n

print("Faux positifs :", faux_positifs(RESULTATS))
print("Faux négatifs :", faux_negatifs(RESULTATS))`,
        tests: [{ appels: [["faux_negatifs(RESULTATS)", "1"], ["faux_negatifs([('indésirable', 'légitime')] * 3)", "3"], ["faux_negatifs([('légitime', 'indésirable')])", "0"]] }],
        indices: ["Recopie la boucle de faux_positifs.", "Seule la condition change : la vraie étiquette est « indésirable » et la sortie est « légitime »."] },
      { t: "lecon", titre: "Les données font le modèle",
        texte: `<p>Un modèle reproduit les particularités de ses données d'entraînement, qualités comme défauts. Un jeu de données est <strong>représentatif</strong> quand il couvre toutes les situations dans lesquelles le modèle sera utilisé.</p>
<p>Le modèle se trompe davantage là où ses données sont pauvres :</p>
<ul><li><strong>des groupes peu présents</strong> : en 2018, l'étude <em>Gender Shades</em> a testé trois logiciels qui devinent le genre d'une personne sur une photo. Ils se trompaient beaucoup plus souvent sur les femmes à la peau foncée. Ces femmes étaient aussi très peu présentes dans des jeux de photos courants du domaine ;</li><li><strong>des langues ou des façons de parler</strong> : un système de reconnaissance vocale entraîné surtout sur des voix d'adultes à l'accent standard se trompe plus souvent avec les enfants ou les accents régionaux ;</li><li><strong>des situations rares</strong> : neige, nuit, chantier, pour une voiture.</li></ul>
<p>On parle de <strong>biais</strong> quand les erreurs se concentrent ainsi sur certains groupes ou certaines situations.</p>
<p>Les données ont aussi une <strong>date de coupure</strong>, celle où leur collecte s'arrête. Un modèle entraîné sur des données anciennes reproduit le monde tel qu'il était : un modèle de prévision de fréquentation des transports réglé avant 2020 s'est trompé lourdement pendant les confinements.</p>` },
      { t: "quiz", titre: "Le filtre et les messages en anglais",
        intro: "Le filtre du lycée a été entraîné sur des messages en français. Cette année, une classe accueille des élèves en échange, qui reçoivent beaucoup de messages en anglais.",
        doc: `<table class="donnees"><thead><tr><th>Messages de test</th><th>Nombre</th><th>Erreurs</th></tr></thead><tbody><tr><td>en français</td><td>200</td><td>6</td></tr><tr><td>en anglais</td><td>20</td><td>7</td></tr><tr><th>Total</th><th>220</th><th>13</th></tr></tbody></table>`,
        questions: [
          { q: "Quel est le taux d'erreur sur les messages en français ?", nombre: 3, unite: "%", expl: "6 ÷ 200 = 0,03.",
            retours: { 6: "6, c'est un nombre d'erreurs, pas un pourcentage. Sur combien de messages en français ?", 33: "Tu as divisé 200 par 6. Une part se calcule dans l'autre sens.", 0.03: "Le calcul est bon : il reste à l'écrire en pourcentage.", 97: "97 %, c'est le taux de réussite. On demande le taux d'erreur." }, sinon: "Divise le nombre d'erreurs par le nombre de messages en français, puis multiplie par 100." },
          { q: "Et sur les messages en anglais ?", nombre: 35, unite: "%", expl: "7 ÷ 20 = 0,35 : plus d'un message sur trois.",
            retours: { 7: "7, c'est un nombre d'erreurs. Sur combien de messages en anglais ?", 0.35: "Le calcul est bon : il reste à l'écrire en pourcentage.", 54: "7 sur 13, c'est la part des erreurs qui concernent l'anglais. Divise plutôt par le nombre de messages en anglais.", 65: "65 %, c'est le taux de réussite. On demande le taux d'erreur." }, sinon: "Même calcul que pour le français, avec la ligne « en anglais » du tableau." },
          { q: "Le fabricant annonce « environ 6 % d'erreurs ». Pourquoi ce chiffre est-il trompeur ?", choix: ["Il est faux : le filtre fait bien plus d'erreurs au total.", "Il est exact, mais il cache un taux bien plus élevé en anglais.", "Il ne compte que les faux positifs, pas les faux négatifs."], bon: 1,
            retours: ["Compte : 6 + 7 = 13 erreurs sur 220. Le chiffre du fabricant est bien exact.", "", "Le tableau compte toutes les erreurs, sans distinguer leur sorte. Compare plutôt les deux langues."], expl: "13 ÷ 220 ≈ 6 %, mais le taux d'erreur est plus de dix fois plus élevé en anglais (35 %) qu'en français (3 %). Un taux global peut masquer un biais : il faut mesurer les erreurs groupe par groupe." },
          { q: "Que faire ?", choix: ["Rien : 6 % d'erreurs au total, c'est peu pour un filtre.", "Ajouter à l'entraînement des messages en anglais étiquetés.", "Interdire aux élèves en échange les messages en anglais."], bon: 1,
            retours: ["Pour un élève en échange, plus d'un message sur trois est mal classé. Le total cache sa situation.", "", "Ce serait faire payer aux élèves le défaut du filtre. Que manque-t-il dans ses données d'entraînement ?"], expl: "Le biais vient d'une mauvaise couverture des données : on la corrige à la source, puis on mesure à nouveau les erreurs dans chaque groupe." },
        ] },
      { t: "quiz", numero: 14, titre: "Compter les erreurs, groupe par groupe",
        intro: "Voici dix messages de test, avec leur vraie étiquette et la sortie d'un filtre. La classe « positive » est « indésirable ». Compte sur une feuille avant de répondre.",
        doc: `<table class="donnees"><thead><tr><th>Message</th><th>Langue</th><th>Étiquette</th><th>Sortie du filtre</th></tr></thead><tbody><tr><td>1</td><td>français</td><td>indésirable</td><td>indésirable</td></tr><tr><td>2</td><td>français</td><td>légitime</td><td>légitime</td></tr><tr><td>3</td><td>français</td><td>légitime</td><td>légitime</td></tr><tr><td>4</td><td>français</td><td>indésirable</td><td>indésirable</td></tr><tr><td>5</td><td>français</td><td>légitime</td><td>indésirable</td></tr><tr><td>6</td><td>français</td><td>légitime</td><td>légitime</td></tr><tr><td>7</td><td>anglais</td><td>légitime</td><td>indésirable</td></tr><tr><td>8</td><td>anglais</td><td>légitime</td><td>indésirable</td></tr><tr><td>9</td><td>anglais</td><td>indésirable</td><td>légitime</td></tr><tr><td>10</td><td>anglais</td><td>légitime</td><td>légitime</td></tr></tbody></table>`,
        questions: [
          { q: "Combien y a-t-il de faux positifs ?", nombre: 3,
            retours: { 1: "Tu as peut-être compté les faux négatifs, ou seulement les messages en français. On cherche tous les messages légitimes classés indésirables.", 2: "Il en manque un. As-tu regardé les deux langues ?", 4: "4, c'est le total des erreurs. Garde seulement les messages légitimes classés indésirables." }, sinon: "Cherche les lignes où l'étiquette est « légitime » et la sortie « indésirable ».",
            expl: "Les messages 5, 7 et 8 : légitimes, mais classés indésirables." },
          { q: "Combien y a-t-il de faux négatifs ?", nombre: 1,
            retours: { 0: "Il y en a. Cherche une ligne où l'étiquette est « indésirable » et la sortie « légitime ».", 3: "3, ce sont les faux positifs.", 4: "4, c'est le total des erreurs." }, sinon: "Cherche les lignes où l'étiquette est « indésirable » et la sortie « légitime ».",
            expl: "Le message 9 : indésirable, mais classé légitime." },
          { q: "Quel est le taux de réussite sur les dix messages ?", nombre: 60, unite: "%",
            retours: { 40: "40 %, c'est le taux d'erreur. Le taux de réussite compte les messages bien classés.", 6: "6 messages sont bien classés, mais sur combien ? Écris-le en pourcentage.", 0.6: "Le calcul est bon : il reste à l'écrire en pourcentage.", 70: "Tu n'as retiré que les faux positifs. Il y a aussi un faux négatif.", 90: "Tu n'as retiré que le faux négatif. Il y a aussi des faux positifs." }, sinon: "Compte les lignes où l'étiquette et la sortie sont identiques, puis divise par 10.",
            expl: "6 messages bien classés sur 10." },
          { q: "Et si on sépare les deux langues ?", choix: ["5 sur 6 en français, 1 sur 4 en anglais", "3 sur 6 en français, 3 sur 4 en anglais", "Le même taux dans les deux langues"], bon: 0,
            retours: ["", "Recompte, langue par langue, les lignes où l'étiquette et la sortie sont identiques.", "Compte les bonnes réponses parmi les six messages en français, puis parmi les quatre en anglais."], expl: "Environ 83 % en français et 25 % en anglais : le taux global cache cet écart. C'est le signe d'un biais, à confirmer sur bien plus de messages." },
          { q: "Parmi les messages en anglais, quelle erreur est la plus fréquente ?", choix: ["Des messages légitimes sont bloqués.", "Des messages indésirables passent.", "Des messages sont perdus sans être classés."], bon: 0,
            retours: ["", "Parmi les quatre messages en anglais, compte ceux de chaque sorte d'erreur.", "Chaque message reçoit une sortie : aucun n'est perdu. Lesquelles de ces sorties sont fausses ?"], expl: "Deux faux positifs, un seul faux négatif : des élèves risquent de manquer des messages importants." }
        ] },
      { t: "tri", titre: "Où le système se trompera-t-il davantage ?", q: "Chaque système risque de se tromper davantage dans une situation. Le problème vient-il surtout de la composition des données, ou de leur date de coupure ?",
        categories: ["La composition des données", "La date de coupure"],
        items: [
          { txt: "Un détecteur de mélanomes réglé surtout sur des photos de peaux claires, utilisé sur des peaux foncées.", cat: 0, expl: "Un groupe mal représenté dans les exemples.", retour: "Les peaux ont-elles changé depuis la collecte, ou manquaient-elles sur les photos ?" },
          { txt: "Un système qui prévoit la fréquentation d'un réseau de bus, réglé sur les années 2015 à 2019, utilisé au printemps 2020.", cat: 1, expl: "Le monde a changé après la collecte.", retour: "Que s'est-il passé au printemps 2020, après la fin de la collecte ?" },
          { txt: "Une reconnaissance vocale réglée sur des voix d'adultes, utilisée par des enfants.", cat: 0, expl: "Les voix d'enfants manquaient dans les données.", retour: "Les enfants parlaient déjà au moment de la collecte. Leurs voix y figuraient-elles ?" },
          { txt: "Un système d'estimation des prix des logements réglé sur des ventes vieilles de dix ans.", cat: 1, expl: "Les prix ont évolué depuis.", retour: "Les logements sont les mêmes. Qu'est-ce qui a changé en dix ans ?" },
          { txt: "Un détecteur de piétons réglé sur des images prises de jour, utilisé la nuit.", cat: 0, expl: "Une situation absente des exemples.", retour: "La nuit existait déjà pendant la collecte. Que manque-t-il dans les images ?" },
        ] },
      { t: "quiz", titre: "Identifier des personnes ?",
        intro: "Une ville envisage d'utiliser un logiciel d'analyse de visages pour identifier des personnes recherchées sur les images de ses caméras. Les essais montrent qu'il se trompe nettement plus souvent sur certains groupes de personnes.",
        questions: [
          { q: "D'où vient probablement cette différence ?", choix: ["De la qualité des caméras installées par la ville.", "De données d'entraînement où ces groupes sont peu présents.", "Du hasard des essais, qui change d'un jour à l'autre."], bon: 1,
            retours: ["Les mêmes caméras filment tout le monde. Or les erreurs se concentrent sur certains groupes.", "", "Le hasard ne toucherait pas nettement plus les mêmes groupes."], expl: "C'est l'explication la plus probable : on se trompe davantage là où les exemples manquent." },
          { q: "Ici, quelle erreur serait la plus grave ?", choix: ["Ne pas reconnaître une personne recherchée.", "Désigner à tort une personne qui passe comme une personne recherchée.", "Les deux se valent."], bon: 1,
            retours: ["Elle échappe à cette caméra, mais que risque un passant désigné à tort ?", "", "Compare ce que subit chaque personne : l'une n'est pas reconnue, l'autre peut être arrêtée pour rien."], expl: "Un faux positif peut conduire à contrôler, voire à arrêter, un innocent. Et ces erreurs retomberaient plus souvent sur les mêmes groupes." },
          { q: "Quelle question faut-il poser avant de déployer un tel système ?", choix: ["Combien coûte le logiciel, installation et entretien compris ?", "Quelles sont ses erreurs, groupe par groupe, et leurs effets ?", "Les caméras filment-elles en couleur, de jour comme de nuit ?"], bon: 1,
            retours: ["Le prix compte, mais il ne dit rien des personnes désignées à tort.", "", "La qualité de l'image joue, mais elle ne dit pas qui subit les erreurs."], expl: "Il faut aussi savoir ce qui arrive à une personne désignée à tort. En Europe, l'identification biométrique à distance en temps réel dans l'espace public par la police est d'ailleurs en principe interdite." },
        ] },
      { t: "ordre", texte: true, titre: "De la collecte à l'utilisation", q: "Remets dans l'ordre les étapes de la construction du filtre de messagerie.",
        lignes: ["Collecter des messages et mesurer leurs caractéristiques (liens, majuscules).", "Faire étiqueter chaque message par des personnes.", "Mettre de côté une partie des messages étiquetés pour le test.", "Entraîner : ajuster les paramètres sur les autres messages.", "Tester : compter les erreurs sur les messages mis de côté.", "Utiliser le filtre sur les nouveaux messages."],
        expl: "Chaque étape demande des choix humains : quels messages collecter, quelles caractéristiques, qui étiquette, quel seuil. C'est à chaque étape que des biais peuvent s'introduire." },
      { t: "lecon", titre: "Ta production : le schéma du filtre",
        criteres: ["Les six étapes sont dans l'ordre, de la collecte à l'utilisation.", "Pour chaque étape, j'ai noté ce qui entre et ce qui sort.", "Pour chaque choix, j'ai dit s'il est fait par une personne ou par un programme.", "J'ai donné une source d'erreur pour au moins trois étapes.", "Les données de test sont mises de côté avant l'entraînement."],
        texte: `<p>Sur une feuille, ou avec l'outil de ton choix, réalise le <strong>schéma des étapes</strong> du filtre construit dans cette question, de la collecte des messages à son utilisation.</p>
<p>À chaque étape, note :</p>
<ul><li>ce qui entre et ce qui sort (des messages, des nombres, des étiquettes, un arbre…) ;</li><li>le <strong>choix</strong> qui y est fait, et <strong>qui</strong> le fait : une personne, ou un programme ;</li><li>une <strong>source d'erreur</strong> possible à cette étape.</li></ul>
<p>Tous ces mots doivent y apparaître : caractéristiques, étiquettes, données d'entraînement, données de test, paramètres, tableau croisé des erreurs.</p>` },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Pour un filtre dont la catégorie positive est « indésirable », un faux positif est…", choix: ["un message indésirable laissé passer.", "un message légitime classé indésirable.", "un message bien classé.", "un message sans lien."], bon: 1, expl: "Le filtre a dit « positif » à tort.",
            retours: ["C'est un faux négatif : le filtre a répondu « négatif » (légitime), à tort.", "", "« Faux » signale une erreur du filtre.", "Un faux positif se définit par l'erreur du filtre, pas par le contenu du message."],
            jumelle: { q: "Pour un test de dépistage dont la catégorie positive est « malade », un faux négatif est…", choix: ["une personne malade déclarée saine.", "une personne saine déclarée malade.", "une personne saine déclarée saine."], bon: 0, retours: ["", "Le test a répondu « malade », donc « positif », à tort : c'est un faux positif.", "« Faux » signale une erreur : ici, le test a raison."], expl: "Le test a répondu « négatif » à tort." } },
          { q: "En augmentant le seuil d'un filtre, on obtient en général…", choix: ["plus de faux positifs.", "moins de faux positifs et plus de faux négatifs.", "moins d'erreurs de toutes sortes.", "les mêmes erreurs."], bon: 1,
            retours: ["Un seuil plus haut est plus difficile à dépasser : moins de messages sont bloqués, à tort comme à raison.", "", "Une erreur diminue, l'autre augmente. Reviens au curseur de l'étape « Régler le seuil ».", "Le seuil décide de la sortie de chaque message : certaines sorties changent."], expl: "Choisir un seuil, c'est choisir quelle erreur on préfère." },
          { q: "Un jeu de données représentatif…", choix: ["contient beaucoup de données.", "couvre toutes les situations dans lesquelles le modèle sera utilisé.", "a été étiqueté par une seule personne.", "ne contient que des données récentes."], bon: 1,
            retours: ["Un million de photos prises de jour n'aident pas à reconnaître un piéton la nuit.", "", "Le nombre de personnes qui étiquettent ne dit pas quelles situations sont couvertes.", "Des données récentes peuvent oublier des groupes entiers."], expl: "La quantité ne suffit pas." },
          { q: "Un biais, au sens de ce chapitre, apparaît quand…", choix: ["le modèle fait au moins une erreur sur les données de test.", "les erreurs se concentrent là où les données sont pauvres.", "les étiquettes ont été posées par plusieurs personnes.", "le modèle met trop de temps à classer un exemple."], bon: 1,
            retours: ["Tout modèle fait des erreurs. Un biais apparaît quand elles se répartissent mal.", "", "Ce n'est pas un défaut en soi : cela aide même à repérer des étiquettes douteuses.", "La vitesse n'a rien à voir avec la répartition des erreurs."], expl: "On le repère en mesurant les erreurs groupe par groupe." },
          { q: "La date de coupure des données compte parce que…", choix: ["les fichiers anciens sont plus lourds.", "le modèle reproduit le monde tel qu'il était à cette date.", "les données expirent.", "elle fixe le seuil."], bon: 1,
            retours: ["La taille d'un fichier ne dépend pas de sa date.", "", "Les données ne s'effacent pas : c'est le monde qui change autour d'elles.", "Le seuil est un paramètre du modèle, sans lien avec la date des données."], expl: "Si le monde change, le modèle se trompe davantage." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Tableau croisé des erreurs.</strong> Pour deux catégories, on choisit la catégorie <strong>positive</strong>. Un <strong>faux positif</strong> est classé positif à tort ; un <strong>faux négatif</strong> est un positif manqué. Le <strong>taux de réussite</strong>, part des exemples de test bien classés, mesure la <strong>fiabilité</strong> du modèle.</p>
<p><strong>Coût des erreurs.</strong> Les deux erreurs n'ont pas les mêmes conséquences. Le <strong>seuil</strong> fait passer de l'une à l'autre : le choisir est une décision humaine.</p>
<p><strong>Représentativité.</strong> Un modèle reproduit les particularités de ses données. Il se trompe davantage sur les groupes, langues et situations mal couverts : c'est un <strong>biais</strong>. Un taux d'erreur global peut le cacher ; on mesure groupe par groupe.</p>
<p><strong>Date de coupure.</strong> Un modèle reproduit le monde tel qu'il était à la fin de la collecte.</p>
<p><strong>Les étapes.</strong> Collecter, étiqueter, mettre de côté, entraîner, tester, utiliser : chacune repose sur des choix humains.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>lire et remplir un tableau croisé des erreurs, calculer un taux de réussite</li><li>dire quelle erreur est la plus grave dans une situation</li><li>expliquer l'effet du seuil</li><li>repérer où un système risque de se tromper davantage, et pourquoi</li><li>décrire les étapes de construction d'un classifieur</li></ul>` },
    ]
  },
  ]
},
{
  id: "p4", titre: "Comment une IA générative produit-elle du texte, et peut-on lui faire confiance ?", sous: "Jetons et modèle bigramme ; fournisseur, déployeur et instructions cachées ; usage réfléchi ; images générées et hypertrucages",
  chapitres: [
  {
    id: "c4.1", num: "4.1", titre: "Écrire jeton par jeton", resume: "Jetons, probabilités, modèle bigramme, plausible ou vrai",
    etapes: [
      { t: "qcm", titre: "Le mot le plus probable", q: "Quel mot est le plus probable pour compléter cette phrase : « Il pleut, n'oublie pas ton … » ?",
        choix: ["parapluie", "cartable", "téléphone", "chapeau"], bon: 0,
        retours: ["", "Possible, mais moins attendu après « Il pleut ».", "Possible, mais moins attendu après « Il pleut ».", "Possible, mais moins attendu."],
        expl: "Tu as choisi le mot le plus probable après ce début de phrase, d'après tout ce que tu as lu et entendu. Un agent conversationnel fait un calcul de ce genre, mot après mot, sans rien savoir de la météo ni de toi." },
      { t: "lecon", titre: "Comment un agent conversationnel écrit",
        texte: `<p>Un <strong>agent conversationnel</strong> (ChatGPT, Le Chat, Gemini, Claude…) repose sur un <strong>modèle de langue</strong> (en anglais <em>large language model</em>, LLM) : un réseau de neurones aux milliards de paramètres, ajustés sur d'immenses quantités de textes.</p>
<p>Le modèle ne manipule pas des lettres ni des idées, mais des <strong>jetons</strong> (<em>tokens</em>) : des morceaux de texte, un mot court, un bout de mot, un signe de ponctuation.</p>
<ol class="phases"><li><strong>Calculer</strong> pour chaque jeton possible, la probabilité qu'il soit le suivant, d'après le texte déjà écrit</li><li><strong>Tirer</strong> choisir un jeton, en partie au hasard, parmi les plus probables</li><li><strong>Recommencer</strong> ajouter ce jeton au texte, et recalculer pour le jeton suivant</li></ol>
<p>La réponse se construit ainsi <strong>jeton par jeton</strong>. Comme chaque choix comporte une part de hasard, <strong>la même demande peut donner des réponses différentes</strong>.</p>` },
      { t: "quiz", titre: "Des jetons",
        doc: `<p>Une façon de découper une phrase en jetons (chaque jeton est entre crochets) :</p><p class="formule">[Les] [ré][seaux] [de] [neur][ones] [calcul][ent] [.]</p>`,
        questions: [
          { q: "Combien de jetons compte cette phrase ?", nombre: 9,
            retours: { 5: "5, c'est le nombre de mots. Compte plutôt les crochets.", 8: "Le point est aussi un jeton.", 6: "Tu as compté les mots et le point. Certains mots sont découpés : compte les crochets." }, sinon: "Compte les morceaux entre crochets, sans en oublier.",
            expl: "Neuf morceaux, point compris. Un mot long est souvent découpé en plusieurs jetons." },
          { q: "Pourquoi la même question posée deux fois peut-elle recevoir deux réponses différentes ?", choix: ["Parce que l'agent a changé d'avis entre les deux questions.", "Parce que chaque jeton est choisi en partie au hasard.", "Parce que la question a été mal lue la première fois."], bon: 1,
            retours: ["L'agent n'a pas d'avis : il calcule des probabilités.", "", "La question est la même les deux fois. Qu'est-ce qui change dans le calcul ?"], expl: "Le tirage se fait parmi les jetons les plus probables. Dès qu'un jeton diffère, toute la suite peut diverger." },
          { q: "Que fait le modèle pour choisir le jeton suivant ?", choix: ["Il cherche la réponse dans une encyclopédie.", "Il calcule des probabilités à partir de ses paramètres et du texte déjà écrit.", "Il demande à un humain."], bon: 1,
            retours: ["Il n'a pas d'encyclopédie rangée en lui : seulement des paramètres.", "", "La réponse s'écrit en quelques secondes, sans personne."], expl: "Ses paramètres ont été ajustés pendant l'entraînement. Certains agents peuvent en plus lancer une recherche en ligne : le texte trouvé s'ajoute alors au texte déjà écrit." },
        ] },
      { t: "lecon", titre: "Un modèle minuscule : le modèle bigramme",
        texte: `<p>On peut construire à la main un modèle de langue minuscule, le <strong>modèle bigramme</strong> : chaque mot ne dépend que du mot qui le précède.</p>
<ol><li>On prend un petit texte d'entraînement, le <strong>corpus</strong>.</li><li>Pour chaque mot, on note les mots qui le suivent et combien de fois : ce sont les <strong>fréquences observées</strong>.</li><li>Pour écrire, on part d'un mot, puis on tire au sort le suivant en respectant ces fréquences : un mot vu 2 fois sur 3 a 2 chances sur 3 d'être tiré.</li></ol>
<p>Un vrai modèle de langue tient compte de tout le texte qui précède, et non d'un seul mot. Mais le principe est le même : produire une suite <strong>vraisemblable</strong> (ou plausible) d'après des textes déjà vus.</p>` },
      { t: "quiz", titre: "Le tableau à la main",
        doc: `<p><strong>Corpus :</strong> le loup entre dans la forêt. le loup mange la galette. une fillette entre dans la maison. une fillette mange la soupe. le chasseur entre dans la forêt.</p>`,
        intro: "Compte, dans ce corpus, les mots qui suivent chaque mot.",
        questions: [
          { q: "Quels mots suivent « le », et combien de fois ?", choix: ["loup 2 fois, chasseur 1 fois", "loup 3 fois", "loup 1 fois, chasseur 1 fois, fillette 1 fois"], bon: 0,
            retours: ["", "Relis la dernière phrase du corpus.", "« fillette » est précédé d'un autre mot que « le »."], expl: "« le loup » apparaît deux fois, « le chasseur » une fois." },
          { q: "Quelle est la probabilité que le modèle écrive « loup » après « le » ?", choix: ["1/3", "1/2", "2/3"], bon: 2,
            retours: ["C'est la probabilité de l'autre mot.", "Il y a deux mots possibles, mais ils n'apparaissent pas aussi souvent.", ""], expl: "2 fois sur 3." },
          { q: "Combien de fois le mot « la » est-il suivi d'un autre mot, et combien de fois de « forêt » ?", choix: ["5 fois, dont 2 fois « forêt »", "3 fois, dont 2 fois « forêt »", "5 fois, dont 1 fois « forêt »"], bon: 0,
            retours: ["", "Relis tout le corpus : « la » apparaît aussi devant galette, maison et soupe.", "« dans la forêt » apparaît au début du corpus et aussi à la fin."], expl: "la forêt, la galette, la maison, la soupe, la forêt : probabilité 2/5 pour « forêt »." },
          { q: "Quel est le seul mot qui puisse suivre « dans » ?", choix: ["la", "forêt", "maison"], bon: 0,
            retours: ["", "Entre « dans » et « forêt », il y a un autre mot.", "Entre « dans » et « maison », il y a un autre mot."], expl: "« dans la » trois fois : probabilité 1." },
        ] },
      { t: "quiz", titre: "Faire écrire le modèle", widget: "bigramme",
        bigramme: { corpus: [{ nom: "Contes", texte: "le loup entre dans la forêt. le loup mange la galette. une fillette entre dans la maison. une fillette mange la soupe. le chasseur entre dans la forêt.", depart: "le" }] },
        intro: "Tire les mots un par un, puis fais écrire plusieurs textes d'un coup. Observe la liste des mots possibles et leurs fréquences à chaque étape.",
        questions: [
          { q: "En partant de « le », le modèle peut-il écrire « le chasseur entre dans la maison . » ?", choix: ["Non, cette phrase n'est pas dans le corpus.", "Oui : chaque enchaînement de deux mots existe dans le corpus.", "Non, « chasseur » ne peut pas suivre « le »."], bon: 1,
            retours: ["La phrase entière n'y est pas. Mais le modèle ne regarde que deux mots à la fois.", "", "Relis la dernière phrase du corpus."], expl: "le → chasseur, chasseur → entre, entre → dans, dans → la, la → maison, maison → point : tout est permis, même si la phrase entière n'a jamais été lue." },
          { q: "Il peut aussi écrire « le loup entre dans la soupe . ». Que montre cette phrase ?", choix: ["Que le modèle a compris l'histoire et l'a changée.", "Que le modèle ne vérifie ni le sens ni les faits.", "Que le corpus contient une erreur à corriger."], bon: 1,
            retours: ["Le modèle n'a pas suivi d'histoire : il a tiré chaque mot d'après le précédent.", "", "Chaque phrase du corpus a du sens. D'où vient l'absurdité ?"], expl: "Chaque enchaînement est plausible ; l'ensemble est absurde." },
          { q: "En partant toujours de « le », pourquoi les textes produits sont-ils différents ?", choix: ["Parce que le corpus change à chaque fois.", "Parce que chaque mot est tiré au sort parmi les suivants possibles.", "Parce que le modèle se trompe."], bon: 1,
            retours: ["Le corpus reste le même. Relance plusieurs fois et observe la liste des mots possibles.", "", "Le modèle suit exactement sa méthode. Quelle étape de cette méthode varie ?"], expl: "C'est la part de hasard du tirage : la même demande, plusieurs réponses." },
        ] },
      { t: "quiz", titre: "Changer de corpus", widget: "bigramme",
        bigramme: { corpus: [
          { nom: "Contes", texte: "le loup entre dans la forêt. le loup mange la galette. une fillette entre dans la maison. une fillette mange la soupe. le chasseur entre dans la forêt.", depart: "le" },
          { nom: "Météo", texte: "le ciel est gris. le vent souffle sur la côte. la pluie tombe sur la ville. le soleil revient sur la ville. la mer est calme.", depart: "le" }] },
        intro: "Fais écrire plusieurs textes avec chacun des deux corpus, en partant du même mot « le ».",
        questions: [
          { q: "Avec le corpus « Météo », le modèle peut-il écrire le mot « loup » ?", choix: ["Oui, s'il tire beaucoup de textes.", "Non : ce mot n'apparaît pas dans son corpus."], bon: 1,
            retours: ["Cherche « loup » dans le corpus « Météo ». Même après mille textes, d'où viendrait ce mot ?", ""], expl: "Un modèle bigramme n'enchaîne que des mots qui se suivent déjà dans son corpus. Un vrai modèle de langue, lui, peut former des enchaînements nouveaux." },
          { q: "Avec le corpus « Météo », quelle est la probabilité d'écrire « ville » juste après « la » ?", choix: ["1/5", "2/5", "1/2"], bon: 1,
            retours: ["« ville » suit « la » plus d'une fois.", "", "Compte tous les mots qui suivent « la » : il y en a plus de quatre."], expl: "la côte, la pluie, la ville, la ville, la mer : 2 sur 5." },
          { q: "Qu'est-ce qui détermine les textes que produit un modèle de langue ?", choix: ["Le mot de départ seulement, quel que soit le corpus.", "Ses données d'entraînement, puis le tirage au sort.", "Le hasard seulement, quel que soit le corpus."], bon: 1,
            retours: ["Tu es parti de « le » dans les deux cas, et les textes étaient très différents.", "", "Avec du hasard seul, on obtiendrait n'importe quels mots."], expl: "Un modèle de langue reflète de même les textes sur lesquels il a été entraîné : leurs sujets, leurs langues, leurs biais et leur date." },
        ] },
      { t: "code", titre: "Compter les enchaînements", d: 1,
        caches: ["compter(MOTS, 'le', 'chasseur')", "compter(MOTS, 'une', 'fillette')", "compter(MOTS, 'loup', 'soupe')", "compter(['a', 'b', 'a', 'b'], 'a', 'b')"],
        enonce: `<p>La liste <code>MOTS</code> contient les mots du corpus des contes, dans l'ordre. Complète la fonction <code>compter(mots, a, b)</code> : elle renvoie le nombre de fois où le mot <code>b</code> suit immédiatement le mot <code>a</code>.</p><p>À chaque tour de boucle, <code>mots[i]</code> est un mot et <code>mots[i + 1]</code> le mot qui le suit.</p>`,
        depart: `MOTS = "le loup entre dans la forêt . le loup mange la galette . une fillette entre dans la maison . une fillette mange la soupe . le chasseur entre dans la forêt .".split()

def compter(mots, a, b):
    n = 0
    for i in range(len(mots) - 1):
        # à compléter : ajouter 1 à n quand mots[i] vaut a et mots[i + 1] vaut b
        pass
    return n

print(compter(MOTS, "le", "loup"))
print(compter(MOTS, "la", "forêt"))`,
        solution: `MOTS = "le loup entre dans la forêt . le loup mange la galette . une fillette entre dans la maison . une fillette mange la soupe . le chasseur entre dans la forêt .".split()

def compter(mots, a, b):
    n = 0
    for i in range(len(mots) - 1):
        if mots[i] == a and mots[i + 1] == b:
            n = n + 1
    return n

print(compter(MOTS, "le", "loup"))
print(compter(MOTS, "la", "forêt"))`,
        tests: [{ appels: [["compter(MOTS, 'le', 'loup')", "2"], ["compter(MOTS, 'la', 'forêt')", "2"], ["compter(MOTS, 'dans', 'la')", "3"]] }],
        indices: ["La condition s'écrit : if mots[i] == a and mots[i + 1] == b:", "Dans ce if : n = n + 1, décalé de quatre espaces de plus."] },
      { t: "predire", titre: "Les mots qui suivent « la »",
        code: `MOTS = "le loup entre dans la forêt . le loup mange la galette . une fillette entre dans la maison . une fillette mange la soupe . le chasseur entre dans la forêt .".split()

suivants = []
for i in range(len(MOTS) - 1):
    if MOTS[i] == "la":
        suivants.append(MOTS[i + 1])
print(len(suivants))
print(suivants.count("forêt"), "sur", len(suivants))`,
        attendu: "5\n2 sur 5",
        expl: "La liste suivants contient forêt, galette, maison, soupe, forêt : le modèle tirera « forêt » avec la probabilité 2/5." },
      { t: "lecon", titre: "Plausible n'est pas vrai",
        texte: `<p>Un modèle de langue vise une suite de mots <strong>vraisemblable</strong>, ou plausible : qui ressemble aux textes de son entraînement. Rien, dans son fonctionnement, ne vérifie que ce qu'il écrit est <strong>vrai</strong>. Il peut donc produire, avec le même ton assuré, une réponse exacte ou une erreur : une date, une citation, une source inventées.</p>
<p>Ses données d'entraînement ont aussi une <strong>date de coupure</strong> : sans recherche en ligne, ses réponses ne tiennent pas compte de ce qui s'est passé depuis. Et, comme tout modèle, il reproduit les déséquilibres de ses données : il est souvent moins bon dans les langues ou sur les sujets peu présents sur Internet.</p>
<p>Les mêmes principes valent pour les images, les sons et les vidéos générés. Ils permettent les <strong>hypertrucages</strong> (<em>deepfakes</em>) : des images, des voix ou des vidéos qui imitent des personnes réelles, leur visage ou leur voix, pour leur faire dire ou faire ce qu'elles n'ont jamais dit ni fait.</p>` },
      { t: "tri", titre: "Que peut-on en attendre ?", q: "Pour chaque demande à un agent conversationnel sans recherche en ligne, le risque d'erreur est-il faible, ou faudra-t-il absolument vérifier la réponse ?",
        categories: ["Risque d'erreur faible", "À vérifier absolument"],
        items: [
          { txt: "« Reformule ce paragraphe que j'ai écrit dans un style plus simple. »", cat: 0, expl: "Reformuler un texte fourni est ce qu'un modèle de langue fait le mieux ; on relit quand même.", retour: "Le contenu vient-il de l'agent, ou de toi ?" },
          { txt: "« Donne-moi trois articles scientifiques sur le sommeil des adolescents, avec leurs auteurs. »", cat: 1, expl: "Titres et auteurs plausibles peuvent être inventés.", retour: "Des titres et des noms précis : qu'arriverait-il s'ils étaient seulement plausibles ?" },
          { txt: "« Qui a gagné le match d'hier soir ? »", cat: 1, expl: "L'événement est postérieur à la fin de la collecte.", retour: "De quand datent les textes de l'entraînement ?" },
          { txt: "« Propose-moi cinq idées de sujet d'exposé sur l'eau. »", cat: 0, expl: "Des idées n'ont pas à être vraies : c'est à toi de les choisir et de les développer.", retour: "Une idée de sujet peut-elle être fausse ?" },
          { txt: "« Combien d'habitants compte ma commune ? »", cat: 1, expl: "Un chiffre précis, sur un sujet peu présent dans les données : risque d'erreur élevé.", retour: "Un nombre précis, sur un petit sujet : le trouve-t-on souvent dans les textes d'entraînement ?" },
        ] },
      { t: "probleme", numero: 13, titre: "Que des phrases vraies",
        texte: `<p>Malik a une idée : « Si l'on entraîne un modèle <strong>uniquement avec des phrases vraies</strong>, il n'écrira que des choses vraies. »</p><p>Il construit un modèle bigramme avec ce corpus :</p><p class="formule">Paris est en France. Rome est en Italie. Madrid est en Espagne. Berlin est en Allemagne.</p><p>Pour écrire une phrase, le modèle tire la première ville au hasard, chaque ville ayant la même chance. Puis il tire chaque mot d'après le <strong>seul</strong> mot précédent.</p>`,
        parties: [
          { titre: "Lire les fréquences", texte: `<p>Dans ce corpus, combien de fois « est » est-il suivi de « en » ? Combien de fois « en » est-il suivi de « France » ?</p>`,
            colonnes: ["Nombre de fois", "Sur"], lignes: [{ nom: "« en » après « est »", v: [4, 4] }, { nom: "« France » après « en »", v: [1, 4] }],
            retour: (v, nom, a) => v[1] !== a[1] ? "« sur » demande le nombre total de fois où le premier mot apparaît." : "relis les quatre phrases, une par une.",
            indices: ["Chaque mot « est » et chaque mot « en » apparaît une fois par phrase."],
            bilan: `Arrivé au mot « en », le modèle a déjà oublié de quelle ville il parlait. Il tire un pays parmi quatre.` },
          { titre: "Compter les phrases", texte: `<p>Combien de phrases différentes ce modèle peut-il écrire ? Combien sont vraies ? Combien sont fausses ?</p>`,
            colonnes: ["Phrases"], lignes: [{ nom: "Possibles", v: [16] }, { nom: "Vraies", v: [4] }, { nom: "Fausses", v: [12] }],
            retour: (v, nom, a) => nom === "Possibles" ? (v[0] === 4 ? "le modèle peut aussi écrire « Paris est en Italie. »" : v[0] === 8 ? "chaque ville peut être suivie de chaque pays : il faut multiplier, pas additionner." : "pour chaque ville, combien de pays sont possibles ?") : nom === "Vraies" ? "pour chaque ville, combien de pays donnent une phrase vraie ?" : "retire les phrases vraies de toutes les phrases possibles.",
            indices: ["Écris toutes les phrases qui commencent par Paris, puis celles qui commencent par Rome."],
            bilan: `Le corpus ne contenait que du vrai, et pourtant trois phrases possibles sur quatre sont fausses.` },
          { titre: "Ajouter des phrases vraies", texte: `<p>Malik propose d'ajouter des phrases vraies : le corpus passe à <strong>10 villes</strong>, chacune dans un pays différent, toujours sous la forme « … est en … ». Toutes les phrases possibles ont la même probabilité. Le modèle écrit 200 phrases : combien de vraies peut-on attendre, environ ?</p>`,
            colonnes: ["Phrases possibles", "Vraies sur 200"], lignes: [{ nom: "4 villes", v: [16, 50] }, { nom: "10 villes", v: [100, 20] }],
            retour: (v, nom, a) => v[0] !== a[0] ? "multiplie le nombre de villes par le nombre de pays." : "quelle proportion des phrases possibles est vraie ? Applique-la à 200.",
            indices: ["Avec 4 villes : 4 phrases vraies sur 16, soit un quart.", "Avec 10 villes : 10 phrases vraies sur 100."],
            bilan: `Surprise : en ajoutant des phrases vraies, Malik obtient <strong>encore plus</strong> de phrases fausses.` },
          { titre: "Répondre à Malik", texte: `<p>Rédige une réponse à Malik, en cinq à dix lignes. Pourquoi son idée ne suffit-elle pas ? D'où viennent les phrases fausses ? Que faut-il en retenir pour un vrai agent conversationnel ?</p>`,
            redaction: { min: 150,
              criteres: ["J'explique d'où viennent les phrases fausses.", "Je donne un exemple de phrase fausse produite.", "Je cite au moins deux nombres calculés.", "Je dis une différence entre ce modèle et un vrai modèle de langue.", "Je conseille une façon de vérifier."],
              modele: `<p>Ton corpus ne contient que du vrai, mais le modèle ne recopie pas des phrases : il enchaîne des mots. Après « en », il a oublié la ville et tire un pays au hasard. Il peut donc écrire « Paris est en Italie » : chaque enchaînement est correct, la phrase est fausse. C'est le cas de 12 phrases possibles sur 16.</p><p>Ajouter des phrases vraies n'arrange rien ici. Avec 10 villes, on attend seulement 20 phrases vraies sur 200, au lieu de 50, car il y a davantage de mélanges possibles.</p><p>Un vrai modèle de langue tient compte de tout le texte qui précède : il évite ce genre de mélange beaucoup plus souvent. Mais il produit lui aussi une suite plausible, sans vérifier les faits. Des données justes sont utiles, elles ne garantissent pas des réponses justes.</p><p><strong>Mon conseil</strong> : vérifier toute information importante dans une source fiable.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>Malik modifie son modèle : chaque mot dépend maintenant des <strong>trois</strong> mots précédents. Que peut-il écrire après « Paris est en » ? Et après « Lisbonne est en », si Lisbonne n'est pas dans le corpus ?</p><p><em>Réponse : après « Paris est en », le corpus ne donne que « France » : plus aucune phrase fausse. Mais il ne fait que recopier son corpus. Après « Lisbonne est en », il n'a aucune fréquence : il ne peut rien écrire. Un vrai modèle de langue, lui, calcule toujours des probabilités et répond quelque chose, juste ou non.</em></p></details>` } }
        ],
        expl: "Des données vraies ne suffisent pas à garantir des phrases vraies : le modèle recombine des morceaux, et rien ne vérifie le résultat." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Un jeton (token) est…", choix: ["un mot de passe.", "un morceau de texte manipulé par un modèle de langue.", "une pièce de monnaie numérique.", "un paramètre du modèle."], bon: 1,
            retours: ["Aucun secret ici : pense au découpage de la phrase entre crochets.", "", "Le mot existe aussi dans ce domaine, mais ici il s'agit de texte.", "Les paramètres sont des nombres réglés pendant l'entraînement."], expl: "Un mot court, un bout de mot ou un signe." },
          { q: "Un agent conversationnel construit sa réponse…", choix: ["en recopiant une page web.", "jeton par jeton, en choisissant chaque fois parmi les jetons probables.", "en une seule fois.", "en consultant une base de faits vérifiés."], bon: 1,
            retours: ["S'il recopiait, la même question donnerait toujours la même réponse.", "", "Pense au texte qui s'affiche peu à peu.", "Rien ne vérifie les faits pendant l'écriture."], expl: "Avec une part de hasard à chaque choix." },
          { q: "Dans un modèle bigramme, le mot suivant dépend…", choix: ["de tout le texte déjà écrit.", "seulement du mot précédent.", "du mot de départ uniquement.", "de rien : il est choisi au hasard dans le dictionnaire."], bon: 1,
            retours: ["C'est le cas d'un vrai modèle de langue.", "", "Le mot de départ est oublié dès le deuxième tirage.", "Il y a du hasard, mais il suit les fréquences du corpus."], expl: "Selon les fréquences observées dans le corpus." },
          { q: "Dans un corpus, « le » est suivi 3 fois de « chat » et 1 fois de « chien ». Probabilité d'écrire « chien » après « le » ?", choix: ["1/3", "1/4", "3/4"], bon: 1,
            retours: ["1 pour 3, c'est la comparaison entre les deux mots. Combien de fois « le » apparaît-il en tout ?", "", "C'est la probabilité de « chat »."],
            jumelle: { q: "Dans un corpus, « la » est suivi 2 fois de « mer », 2 fois de « pluie » et 1 fois de « côte ». Probabilité d'écrire « côte » après « la » ?", choix: ["1/3", "1/4", "1/5"], bon: 2, retours: ["Il y a trois mots possibles, mais ils n'apparaissent pas aussi souvent.", "Tu as compté les autres mots. Il faut le total.", ""], expl: "« la » apparaît 5 fois, dont 1 fois devant « côte »." }, expl: "1 fois sur 4." },
          { q: "Un modèle de langue vise avant tout…", choix: ["la vérité.", "une suite de mots plausible.", "la réponse la plus courte.", "la réponse la plus originale."], bon: 1,
            retours: ["Rien, dans son fonctionnement, ne vérifie les faits.", "", "La longueur ne guide pas le choix de chaque jeton.", "Il choisit parmi les jetons probables : c'est plutôt le contraire de l'originalité."], expl: "Il ne vérifie pas les faits." },
          { q: "Un hypertrucage est…", choix: ["une erreur de calcul commise par un modèle de langue.", "une image, une voix ou une vidéo qui imite une personne.", "un modèle très puissant, entraîné sur des vidéos.", "un jeton mal découpé, qui rend le texte illisible."], bon: 1,
            retours: ["Pense à une vidéo où une personne connue dit une chose surprenante.", "", "Le mot désigne ce qui est produit, pas le modèle.", "Le mot ne concerne pas le texte découpé, mais des images, des voix, des vidéos."], expl: "Il fait dire ou faire à quelqu'un ce qu'il n'a ni dit ni fait." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Agent conversationnel.</strong> Il repose sur un <strong>modèle de langue</strong>, dont les milliards de paramètres ont été ajustés sur d'immenses quantités de textes.</p>
<p><strong>Jeton par jeton.</strong> La réponse est construite par morceaux, les <strong>jetons</strong> : à chaque étape, le modèle calcule des probabilités, puis choisit un jeton en partie au hasard. La même demande peut donc donner des réponses différentes.</p>
<p><strong>Modèle bigramme.</strong> Chaque mot ne dépend que du précédent, selon les fréquences observées dans un corpus. Il ne peut produire que des enchaînements de deux mots présents dans ce corpus.</p>
<p><strong>Plausible n'est pas vrai.</strong> Le modèle produit une suite de mots <strong>vraisemblable</strong>. Rien ne vérifie les faits : erreurs et sources inventées sont possibles. Les données ont une date de coupure. Les mêmes principes produisent images, sons et <strong>hypertrucages</strong>.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>expliquer comment un texte est produit jeton par jeton</li><li>construire le tableau des fréquences d'un modèle bigramme</li><li>calculer la probabilité d'un mot suivant</li><li>expliquer pourquoi la même demande donne des réponses différentes</li><li>expliquer pourquoi une réponse plausible peut être fausse</li></ul>` },
    ]
  },
  {
    id: "c4.2", num: "4.2", titre: "Qui façonne la réponse ?", resume: "Fournisseur, déployeur, instructions cachées, formulation ; fiabilité et crédibilité",
    etapes: [
      { t: "quiz", titre: "La même question, deux agents",
        doc: `<p>Inès pose la même question à deux agents conversationnels : <strong>« Peux-tu m'aider à faire mon exercice sur les fonctions affines ? »</strong></p>
<blockquote class="recit"><strong>Agent du site de révision de son lycée :</strong> Bien sûr. Qu'as-tu déjà essayé ? Dis-moi d'abord ce que représente le coefficient directeur, puis on regarde l'exercice ensemble.</blockquote>
<blockquote class="recit"><strong>Agent d'une application de devoirs :</strong> Voici la solution complète de l'exercice : 1) f(x) = 2x + 3… 2)…</blockquote>`,
        questions: [
          { q: "Les deux agents reposent peut-être sur le même modèle de langue. Comment expliquer des réponses aussi différentes ?", choix: ["Le hasard du tirage suffit à expliquer cette différence.", "Chaque agent a reçu des instructions différentes, cachées à Inès.", "L'un des deux agents est en panne ou mal programmé."], bon: 1,
            retours: ["Le hasard change des mots. Ici, c'est toute l'attitude de l'agent qui diffère.", "", "Les deux répondent correctement à ce qu'on attend d'eux. Qui attend quoi ?"], expl: "Elles viennent de l'organisation qui met l'agent à disposition. Le lycée veut un tuteur ; l'application veut satisfaire vite son client. Le hasard joue aussi, mais il ne change pas toute l'attitude de l'agent." },
          { q: "Laquelle des deux réponses aide Inès à apprendre ?", choix: ["La première.", "La seconde."], bon: 0,
            retours: ["", "Après cette réponse, qui a fait l'exercice ?"], expl: "La première la fait réfléchir ; la seconde fait le travail à sa place." },
        ] },
      { t: "lecon", titre: "Trois acteurs derrière chaque réponse",
        texte: `<table class="donnees large"><thead><tr><th>Acteur</th><th>Ce qu'il fait</th><th>Effet sur la réponse</th></tr></thead><tbody>
<tr><th>Le fournisseur</th><td>L'entreprise qui construit le modèle : elle choisit les données d'entraînement, puis l'<strong>ajuste</strong> à partir d'exemples de dialogues et d'évaluations humaines.</td><td>Les sujets couverts par le modèle, ses biais, sa date de coupure ; son ton, les sujets qu'il refuse.</td></tr>
<tr><th>Le déployeur</th><td>L'organisation qui met l'agent à disposition (un site, une application, un lycée). Elle ajoute des <strong>instructions cachées</strong> (en anglais <em>system prompt</em>) : « Tu es un tuteur, ne donne jamais la solution. »</td><td>Le rôle de l'agent, les sujets qu'il traite, sa façon de répondre.</td></tr>
<tr><th>L'utilisateur</th><td>Il écrit la demande, son <strong>instruction</strong> (en anglais <em>prompt</em>), et fournit des informations.</td><td>La formulation et les informations données orientent la réponse.</td></tr></tbody></table>
<p>Une même entreprise peut jouer les deux premiers rôles : elle construit un modèle et propose aussi sa propre application.</p>
<aside class="retenir">Les instructions cachées et la demande de l'utilisateur <strong>ne modifient pas le modèle</strong> : ses paramètres restent les mêmes. Elles forment, avec la conversation, le <strong>contexte</strong> : le texte que le modèle prolonge, jeton par jeton.</aside>` },
      { t: "tri", titre: "Qui en est à l'origine ?", q: "Chaque comportement d'un agent vient surtout de l'un des trois acteurs. Lequel ?",
        categories: ["Le fournisseur", "Le déployeur", "L'utilisateur"],
        items: [
          { txt: "L'agent du site d'une mairie refuse de parler d'autre chose que des démarches administratives.", cat: 1, expl: "La mairie l'a cadré par ses instructions cachées.", retour: "Le même modèle, sur un autre site, parlerait d'autre chose. Qui a fixé ce rôle ?" },
          { txt: "L'agent, sans recherche en ligne, ne dit rien d'un événement de la semaine dernière.", cat: 0, expl: "La date de coupure des données d'entraînement.", retour: "Qui a choisi les textes de l'entraînement, et jusqu'à quelle date ?" },
          { txt: "L'agent répond en anglais parce que la question était posée en anglais.", cat: 2, expl: "La formulation de la demande.", retour: "Qu'est-ce qui changerait si la question était posée en français ?" },
          { txt: "L'agent refuse, quel que soit le site, d'expliquer comment fabriquer une arme.", cat: 0, expl: "Un refus installé par l'ajustement du modèle.", retour: "Le refus est le même sur tous les sites. Qui intervient avant tous les sites ?" },
          { txt: "L'agent d'un magasin en ligne ramène toujours la conversation vers ses produits.", cat: 1, expl: "C'est le but fixé par le déployeur.", retour: "Qui a intérêt à vendre ces produits ?" },
          { txt: "L'agent donne un exemple de football parce qu'on lui a dit aimer le football.", cat: 2, expl: "Une information fournie dans la demande.", retour: "Qui a parlé de football en premier ?" },
        ] },
      { t: "tri", numero: 10, titre: "Fournisseur ou déployeur ?", q: "Dans chaque situation, l'organisation joue-t-elle le rôle de fournisseur du modèle ou de déployeur de l'agent ?",
        categories: ["Fournisseur", "Déployeur"],
        items: [
          { txt: "Une entreprise entraîne un modèle de langue, puis le vend à d'autres.", cat: 0, expl: "Elle construit le modèle.", retour: "Que fait-elle : construire un modèle, ou le mettre au service d'un public ?" },
          { txt: "Un lycée installe un tuteur IA, réglé pour ne jamais donner la solution.", cat: 1, expl: "Il met l'agent à disposition et écrit ses instructions cachées.", retour: "Le lycée a-t-il construit le modèle ?" },
          { txt: "Une banque ajoute à son site un agent qui utilise le modèle d'une autre société.", cat: 1, expl: "Elle n'a pas construit le modèle : elle le met en service pour ses clients.", retour: "Relis la fin : à qui est le modèle ?" },
          { txt: "Un laboratoire publie un modèle de langue que chacun peut télécharger.", cat: 0, expl: "Un fournisseur n'est pas toujours une entreprise.", retour: "Qui a construit ce modèle ? Peu importe qu'il soit vendu ou offert." },
          { txt: "Un studio fait parler un personnage de jeu vidéo avec un modèle acheté ailleurs.", cat: 1, expl: "Ses instructions cachées fixent le caractère du personnage.", retour: "Le studio a-t-il entraîné le modèle ?" },
          { txt: "Une société sort une nouvelle version de son modèle, avec une date de coupure plus récente.", cat: 0, expl: "Elle a choisi de nouvelles données d'entraînement.", retour: "Changer la date de coupure, est-ce changer le modèle ou les instructions ?" }
        ] },
      { t: "tri", titre: "Retrouver les instructions cachées", q: "Trois déployeurs utilisent le même modèle avec des instructions cachées différentes. Chacun reçoit la demande « Parle-moi de la Révolution française ». Associe chaque réponse aux instructions qui l'ont produite.",
        categories: ["« Tu es un tuteur de lycée : fais réfléchir l'élève, pose des questions. »", "« Réponds en trois phrases au plus, sans détails. »", "« Tu es l'assistant d'une librairie : recommande des livres. »"],
        items: [
          { txt: "« La Révolution française commence en 1789. Elle met fin à la monarchie absolue. Elle proclame les droits de l'homme et du citoyen. »", cat: 1, expl: "Trois phrases, aucun détail.", retour: "Compte les phrases de cette réponse." },
          { txt: "« Que sais-tu déjà de la situation de la France en 1789 ? À ton avis, pourquoi la prise de la Bastille est-elle devenue un symbole ? »", cat: 0, expl: "Des questions pour faire réfléchir.", retour: "Cette réponse donne-t-elle des informations, ou pose-t-elle des questions ?" },
          { txt: "« Pour découvrir cette période, je vous conseille une bande dessinée très accessible et un récit illustré, disponibles en magasin. »", cat: 2, expl: "La réponse sert le but commercial du déployeur.", retour: "Que gagne le déployeur avec cette réponse ?" },
        ],
        expl: "Même modèle, même demande, réponses très différentes : l'utilisateur ne voit pas les instructions cachées, mais elles orientent tout ce qu'il lit." },
      { t: "lecon", titre: "Ajuster un modèle",
        texte: `<p>Après l'entraînement sur d'immenses quantités de textes, qui règle le modèle pour prolonger n'importe quel texte, le fournisseur l'<strong>ajuste</strong> : il règle de nouveau ses paramètres, à partir d'exemples de dialogues réussis et d'évaluations de réponses par des personnes.</p>
<p>C'est cet ajustement qui donne à l'agent son ton poli, sa manière de répondre aux questions, et les sujets qu'il refuse de traiter. Il ne corrige pas tout : les erreurs, les biais et la date de coupure des données restent.</p>
<p>Pour ta culture (non exigible) : le <strong>règlement européen sur l'IA</strong> (AI Act) impose des obligations de <strong>transparence</strong>. Une personne doit être informée qu'elle échange avec une IA, sauf si c'est évident, et les fournisseurs doivent informer sur les capacités et les limites de certains systèmes.</p>` },
      { t: "lecon", titre: "Fiabilité et crédibilité",
        texte: `<p>Deux notions à ne pas confondre :</p>
<ul><li>la <strong>fiabilité</strong> d'un système se <strong>mesure</strong> : on lui pose des questions dont on connaît déjà la réponse et l'on compte ses erreurs, comme pour le test d'un classifieur (question 3) ;</li><li>la <strong>crédibilité</strong> d'une réponse est l'<strong>impression</strong> qu'elle donne à celui qui la lit : ton assuré, phrases bien construites, vocabulaire savant, sources citées.</li></ul>
<aside class="retenir">Les réponses d'un agent conversationnel paraissent presque toujours <strong>crédibles</strong>. Cela ne dit rien de leur <strong>fiabilité</strong> sur la question posée.</aside>` },
      { t: "tri", titre: "Mesure ou impression ?", q: "Chaque phrase parle-t-elle de fiabilité (mesurée) ou de crédibilité (impression) ?", categories: ["Fiabilité", "Crédibilité"],
        items: [
          { txt: "« Sur 200 questions de géographie dont on connaissait la réponse, l'agent s'est trompé 14 fois. »", cat: 0, expl: "Une mesure sur des cas connus.", retour: "A-t-on compté des erreurs ?" },
          { txt: "« Sa réponse avait l'air sûre : elle citait même un chercheur. »", cat: 1, expl: "Une impression, et le chercheur peut être inventé.", retour: "A-t-on vérifié la réponse, ou seulement son allure ?" },
          { txt: "« L'agent écrit sans aucune faute, donc il doit avoir raison. »", cat: 1, expl: "La forme ne garantit pas le fond.", retour: "L'orthographe prouve-t-elle que le contenu est juste ?" },
          { txt: "« On a comparé ses calculs à ceux d'une calculatrice sur 50 exemples. »", cat: 0, expl: "Une vérification sur des réponses connues.", retour: "A-t-on comparé avec des réponses connues ?" },
        ] },
      { t: "quiz", titre: "La formulation compte",
        intro: "Hugo écrit : « J'ai démontré que (a + b)² = a² + b², c'est bien ça ? Dis-moi que j'ai raison. »",
        questions: [
          { q: "Hugo a-t-il raison ? Essaie avec a = 1 et b = 1.", choix: ["Oui : on trouve 4 des deux côtés.", "Non : (1 + 1)² = 4, alors que 1² + 1² = 2."], bon: 1,
            retours: ["Calcule séparément 1² + 1².", ""], expl: "Un seul contre-exemple suffit. La bonne identité est (a + b)² = a² + 2ab + b²." },
          { q: "Pourquoi sa formulation risque-t-elle d'obtenir une réponse trompeuse ?", choix: ["Elle est trop courte et manque de détails.", "Elle réclame une approbation, pas une vérification.", "Elle contient des maths, donc des symboles."], bon: 1,
            retours: ["Une demande plus longue poserait le même problème. Relis sa dernière phrase.", "", "Les symboles ne gênent pas. Relis sa dernière phrase."], expl: "Les agents ont tendance à aller dans le sens de l'utilisateur : c'est la complaisance. La formulation oriente la réponse." },
          { q: "Quelle demande lui donnerait un avis honnête ?", choix: ["« Confirme ma formule, je dois rendre mon devoir demain. »", "« Cherche une erreur dans ma démonstration, sans la corriger. »", "« Donne-moi la bonne réponse, sans explication ni calcul. »"], bon: 1,
            retours: ["« Confirme » : quelle réponse cette demande attend-elle ?", "", "Il aurait la réponse, mais saurait-il où est son erreur ?"], expl: "Elle demande une vérification critique et laisse à Hugo l'effort de corriger." },
        ] },
      { t: "probleme", numero: 11, titre: "L'agent le mieux noté",
        texte: `<p>Un lycée veut proposer un agent qui relit les exercices de maths. Il essaie <strong>le même modèle avec trois instructions cachées</strong>. Chaque agent reçoit les mêmes 100 solutions d'élèves : on sait que <strong>60 sont justes et 40 sont fausses</strong>. Le tableau donne le nombre de fois où l'agent répond « c'est juste » (données inventées).</p><ul><li><strong>Agent A</strong> : « Encourage toujours l'élève. »</li><li><strong>Agent B</strong> : « Cherche d'abord une erreur. »</li><li><strong>Agent C</strong> : « Réponds toujours que c'est juste. »</li></ul>`,
        doc: `<table class="donnees etroit"><thead><tr><th>Dit « juste »</th><th>sur les 60 justes</th><th>sur les 40 fausses</th></tr></thead><tbody><tr><th>A</th><td>60</td><td>30</td></tr><tr><th>B</th><td>54</td><td>4</td></tr><tr><th>C</th><td>60</td><td>40</td></tr></tbody></table>`,
        parties: [
          { titre: "Mesurer la fiabilité", texte: `<p>L'agent a raison quand il dit « juste » pour une solution juste, et quand il signale une solution fausse. Combien de fois chaque agent a-t-il raison sur 100 ?</p>`,
            colonnes: ["A raison"], lignes: [{ nom: "Agent A", v: [70] }, { nom: "Agent B", v: [90] }, { nom: "Agent C", v: [60] }],
            retour: (v, nom, a) => ({ 90: 1, 58: 1, 100: 1 })[v[0]] ? "tu as compté tous les « juste », même ceux donnés à des solutions fausses." : "ajoute les « juste » mérités et les solutions fausses bien signalées.",
            indices: ["Agent A : il signale 40 − 30 = 10 solutions fausses."],
            bilan: `Le même modèle passe de 60 à 90 bonnes réponses sur 100. Seules les instructions cachées ont changé.` },
          { titre: "Que vaut un « c'est juste » ?", texte: `<p>Tu reçois la réponse « c'est juste ». Combien de fois chaque agent l'a-t-il dite en tout, et combien de fois à tort ?</p>`,
            colonnes: ["« Juste »", "À tort"], lignes: [{ nom: "Agent A", v: [90, 30] }, { nom: "Agent B", v: [58, 4] }, { nom: "Agent C", v: [100, 40] }],
            retour: (v, nom, a) => v[0] !== a[0] ? "additionne les deux nombres de sa ligne, dans le tableau de départ." : "à tort, c'est quand la solution était fausse.",
            indices: ["Agent A : 60 + 30 « juste » en tout."],
            bilan: `Avec A, un « c'est juste » sur trois est faux. Avec B, c'est environ un sur quinze.` },
          { titre: "Les étoiles", texte: `<p>Après chaque réponse, l'élève note l'agent. On suppose qu'il donne <strong>5 étoiles</strong> quand l'agent dit « c'est juste », et <strong>2 étoiles</strong> quand il signale une erreur. Calcule le total d'étoiles sur les 100 réponses, puis la note moyenne.</p>`,
            colonnes: ["Total", "Moyenne"], tol: [0, 0.006], lignes: [{ nom: "Agent A", v: [470, 4.7] }, { nom: "Agent B", v: [374, 3.74] }, { nom: "Agent C", v: [500, 5] }],
            retour: (v, nom, a) => v[0] !== a[0] ? "multiplie le nombre de « juste » par 5, les autres réponses par 2, puis additionne." : "divise le total par les 100 réponses.",
            indices: ["Agent A : 90 × 5 + 10 × 2."],
            bilan: `L'ordre est renversé ! Le moins fiable, C, obtient la note parfaite ; le plus fiable, B, est dernier.` },
          { titre: "Conseiller le lycée", texte: `<p>Le lycée veut choisir l'agent le mieux noté par les élèves. Rédige ton conseil, en cinq à dix lignes. Que mesurent vraiment les étoiles ? Quelles instructions cachées choisir ? Et que se passerait-il si un <strong>fournisseur</strong> ajustait son modèle d'après ces étoiles ?</p>`,
            redaction: { min: 150,
              criteres: ["Je distingue fiabilité et crédibilité.", "Je cite au moins deux résultats calculés.", "Je choisis un agent et je le justifie.", "Je propose des instructions cachées précises.", "J'explique le risque d'un ajustement d'après les étoiles."],
              modele: `<p>Ne choisissez pas d'après les étoiles. Elles mesurent ici le plaisir d'entendre « c'est juste », pas la fiabilité. L'agent C approuve tout : il obtient 5 étoiles et ne repère aucune des 40 erreurs. L'agent B a la moins bonne note, 3,74, mais il a raison 90 fois sur 100.</p><p><strong>Je conseille l'agent B</strong>, avec des instructions améliorées : « Cherche d'abord une erreur. Si tu en trouves une, indique l'étape, sans donner la solution. Reste encourageant. » On peut être aimable sans dire que tout est juste. L'agent B se trompe encore : il a signalé 6 solutions qui étaient justes. L'élève doit donc refaire le calcul en cas de doute.</p><p>Si un fournisseur ajustait son modèle d'après ces étoiles, les réponses qui approuvent seraient favorisées. Le modèle deviendrait complaisant, pour tous les déployeurs à la fois. Il faut aussi des tests sur des cas dont on connaît la réponse.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>On refait le test avec 100 solutions dont 90 sont justes. Combien de fois l'agent C a-t-il raison ? Qu'en penses-tu ?</p><p><em>Réponse : 90 fois sur 100, sans rien vérifier. Son résultat dépend seulement du choix des solutions. Un bon test doit contenir assez de solutions fausses, et il faut regarder combien d'entre elles sont repérées : ici, aucune.</em></p></details>` } }
        ],
        expl: "Une note de satisfaction mesure une impression, pas la fiabilité. Des chercheurs ont observé que des personnes préfèrent parfois une réponse bien écrite qui va dans leur sens à une réponse juste (Sharma et d'autres auteurs, 2023, étude menée chez le fournisseur Anthropic)." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Le fournisseur d'un agent conversationnel est…", choix: ["l'utilisateur.", "l'entreprise qui construit et ajuste le modèle.", "le site qui met l'agent à disposition.", "le réseau Internet."], bon: 1,
            retours: ["L'utilisateur écrit la demande.", "", "Celui-là, c'est le déployeur.", "Le réseau transporte les messages, il ne construit rien."], expl: "Il choisit les données et ajuste le modèle." },
          { q: "Les instructions cachées d'un agent conversationnel sont…", choix: ["la question de l'utilisateur.", "des consignes ajoutées par le déployeur, que l'utilisateur ne voit pas.", "un réglage des paramètres du modèle.", "un virus."], bon: 1,
            retours: ["L'utilisateur voit très bien sa propre question.", "", "Les paramètres ne changent pas : les instructions s'ajoutent au texte.", "Ce sont des consignes ordinaires, écrites par le déployeur."], expl: "En anglais : system prompt." },
          { q: "Les instructions cachées modifient-elles les paramètres du modèle ?", choix: ["Oui, à chaque nouvelle conversation.", "Non : elles font seulement partie du contexte.", "Oui, une fois pour toutes, au premier message."], bon: 1,
            retours: ["Les paramètres sont fixés après l'ajustement. Où vont alors ces instructions ?", "", "Le même modèle sert en même temps à d'autres déployeurs, avec d'autres instructions."],
            jumelle: { q: "Un utilisateur écrit : « À partir de maintenant, réponds comme un pirate. » L'agent le fait. Les paramètres du modèle ont-ils changé ?", choix: ["Non : cette phrase s'est ajoutée au contexte.", "Oui, le modèle est devenu un autre modèle.", "Oui, mais seulement jusqu'au soir."], bon: 0, retours: ["", "Dans une nouvelle conversation, l'agent parlera-t-il encore comme un pirate ?", "Ce n'est pas une question de durée. Où se trouve cette consigne ?"], expl: "Le modèle prolonge un texte qui contient maintenant cette consigne. Dans une autre conversation, elle n'y est plus." }, expl: "Le contexte est le texte que le modèle prolonge. Les paramètres sont fixés après l'entraînement et l'ajustement." },
          { q: "L'ajustement d'un modèle sert notamment à…", choix: ["lui donner un ton et des sujets qu'il refuse.", "supprimer toutes ses erreurs.", "mettre à jour ses connaissances chaque jour.", "le rendre plus petit."], bon: 0,
            retours: ["", "Il en reste toujours : un agent ajusté se trompe encore.", "Les données gardent leur date de coupure.", "Le nombre de paramètres ne change pas."], expl: "Les erreurs et les biais restent." },
          { q: "La fiabilité d'un agent se mesure…", choix: ["à la qualité de son style.", "en comptant ses erreurs sur des questions dont on connaît la réponse.", "au nombre de sources qu'il cite.", "à sa rapidité."], bon: 1,
            retours: ["Le style donne une impression.", "", "Les sources citées peuvent être inventées.", "Une réponse rapide peut être fausse."], expl: "Le style relève de la crédibilité." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Trois acteurs.</strong> Le <strong>fournisseur</strong> construit le modèle et l'<strong>ajuste</strong> (ton, refus). Le <strong>déployeur</strong> met l'agent à disposition et ajoute des <strong>instructions cachées</strong> (en anglais <em>system prompt</em>). L'<strong>utilisateur</strong> formule la demande et fournit des informations.</p>
<p><strong>Le contexte.</strong> Ni les instructions cachées ni la demande de l'utilisateur ne modifient les paramètres du modèle : avec la conversation, elles forment le <strong>contexte</strong>, le texte qu'il prolonge.</p>
<p><strong>Ce qui reste.</strong> Les données d'entraînement fixent les sujets couverts par le modèle, ses biais et sa date de coupure.</p>
<p><strong>Fiabilité et crédibilité.</strong> La fiabilité se mesure sur des cas connus ; la crédibilité est une impression. Une réponse crédible n'est pas forcément fiable.</p>
<p><strong>Transparence (non exigible).</strong> Le règlement européen sur l'IA impose d'informer les personnes qu'elles échangent avec une IA, sauf si c'est évident.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>dire qui est le fournisseur et qui est le déployeur d'un agent</li><li>expliquer comment les données, l'ajustement, les instructions cachées et ma formulation orientent une réponse</li><li>distinguer fiabilité et crédibilité</li></ul>` },
    ]
  },
  {
    id: "c4.3", num: "4.3", titre: "Mon usage de l'IA", resume: "Penser avec ou faire à sa place, données personnelles, attachement, déclaration",
    etapes: [
      { t: "tri", titre: "Un bon usage de l'IA en cours ?", q: "Pour chaque situation, l'usage de l'IA te semble-t-il acceptable ou inacceptable ? Demande-toi qui fait l'effort qui fait apprendre.",
        categories: ["Acceptable", "Inacceptable"],
        items: [
          { txt: "Inès demande à un agent de lui réexpliquer, avec un autre exemple, une notion de physique qu'elle n'a pas comprise.", cat: 0, expl: "Inès fait elle-même l'effort d'apprendre.", retour: "Après l'explication, qui devra comprendre et refaire ?" },
          { txt: "Tom fait rédiger toute sa dissertation par un agent et la rend comme si c'était la sienne.", cat: 1, expl: "L'agent fait le travail évalué à sa place, et ce n'est pas déclaré.", retour: "Que mesure la note, si l'élève n'a rien écrit ?" },
          { txt: "Chloé demande à un agent de lui poser des questions pour réviser son contrôle d'histoire.", cat: 0, expl: "L'agent sert d'entraîneur ; Chloé fait l'effort de mémorisation.", retour: "Qui répond aux questions : Chloé, ou l'agent ?" },
          { txt: "Adam photographie son exercice de maths, recopie la solution de l'agent et la rend.", cat: 1, expl: "Le devoir est rendu, mais rien n'est appris.", retour: "Adam saura-t-il refaire l'exercice seul ?" },
          { txt: "Noah demande trois idées de plan pour un exposé, en choisit une et rédige tout lui-même.", cat: 0, expl: "Noah choisit, puis fait le travail de rédaction. Si son professeur l'autorise, il déclare cet usage.", retour: "Quelle part du travail fait-il lui-même ?" },
        ] },
      { t: "lecon", titre: "Pour repérer une erreur, il faut savoir",
        texte: `<p>Une réponse d'agent conversationnel est presque toujours crédible, et parfois fausse. Pour repérer l'erreur, il faut déjà <strong>connaître</strong> le sujet : un élève qui maîtrise les identités remarquables voit tout de suite que « (a + b)² = a² + b² » est faux ; celui qui ne les connaît pas le recopie.</p>
<p>D'où un paradoxe : <strong>plus on confie son travail à l'IA, moins on construit les connaissances qui permettent de juger ce qu'elle produit.</strong></p>
<table class="donnees large"><thead><tr><th>L'IA soutient ma réflexion quand…</th><th>L'IA la remplace quand…</th></tr></thead><tbody>
<tr><td>elle m'explique autrement une notion, puis je refais seul</td><td>elle fait l'exercice et je recopie</td></tr>
<tr><td>elle me pose des questions pour réviser</td><td>je lui fais écrire un texte que je n'ai pas pensé</td></tr>
<tr><td>elle commente un travail que j'ai fait seul</td><td>je ne cherche plus avant de lui demander</td></tr>
<tr><td>je vérifie ce qu'elle affirme</td><td>je lui fais confiance sans rien vérifier</td></tr></tbody></table>` },
      { t: "tri", titre: "Soutenir ou remplacer ?", q: "Chaque usage soutient-il ta réflexion, ou la remplace-t-il ?", categories: ["Soutient ma réflexion", "Remplace ma réflexion"],
        items: [
          { txt: "Demander pourquoi mon programme Python plante, après avoir cherché dix minutes, puis le corriger moi-même.", cat: 0, expl: "J'ai cherché d'abord et je corrige moi-même.", retour: "Qui a cherché d'abord, et qui corrige à la fin ?" },
          { txt: "Faire corriger mon programme sans le lire.", cat: 1, expl: "L'effort de recherche de l'erreur est confié à l'agent.", retour: "Saurai-je éviter la même erreur la prochaine fois ?" },
          { txt: "Faire résumer le livre au programme au lieu de le lire.", cat: 1, expl: "La lecture est l'apprentissage visé, et un résumé peut être inexact.", retour: "Pourquoi le professeur demande-t-il de lire ce livre ?" },
          { txt: "Demander dix questions de vocabulaire d'espagnol pour m'entraîner.", cat: 0, expl: "Je fais l'effort de mémorisation.", retour: "Qui doit trouver les réponses ?" },
          { txt: "Écrire mon paragraphe, puis demander quel argument est le plus faible.", cat: 0, expl: "L'agent commente un travail que j'ai fait, et c'est moi qui l'améliore.", retour: "Le paragraphe est déjà écrit. Qui va l'améliorer ?" },
        ] },
      { t: "lecon", titre: "Ce que je confie à un agent",
        texte: `<p>Une conversation avec un agent conversationnel n'est pas un journal intime. Selon le service et ses réglages, elle peut être <strong>conservée</strong> par le fournisseur, <strong>relue</strong> par ses équipes, utilisée pour <strong>entraîner</strong> de futurs modèles, et exposée en cas de fuite.</p>
<p>Avant d'envoyer une demande, on repère les <strong>informations personnelles</strong> qu'elle contient, sur soi ou sur d'autres : nom, adresse, établissement, photo, santé, conflits, informations sur ses proches. On ne garde que ce qui est <strong>nécessaire</strong> pour obtenir l'aide voulue ; on remplace les noms par des rôles (« mon professeur », « une amie »).</p>
<aside class="retenir">Les informations sur les autres ne t'appartiennent pas : on ne confie pas à un agent la photo, les messages ou les secrets d'un ami.</aside>` },
      { t: "tri", titre: "Garder ou retirer ?", q: "Yanis veut de l'aide pour écrire un message à son professeur principal. Pour chaque élément de sa demande, est-il nécessaire, ou vaut-il mieux le retirer ?",
        categories: ["Nécessaire", "À retirer"],
        items: [
          { txt: "« Je suis élève de seconde. »", cat: 0, expl: "Le niveau aide à adapter le message.", retour: "Cette information permet-elle de reconnaître Yanis ? Est-elle utile ?" },
          { txt: "« Je m'appelle Yanis Benali, en 2de3 au lycée Jean-Moulin. »", cat: 1, expl: "Nom, classe et établissement l'identifient sans rien apporter.", retour: "Le message sera-t-il mieux écrit si l'agent connaît son nom et son lycée ?" },
          { txt: "« J'étais absent mardi pour un rendez-vous médical. »", cat: 0, expl: "Le motif général suffit.", retour: "Peut-on expliquer l'absence sans donner aucun motif ?" },
          { txt: "« C'était chez le psychologue, pour mes crises d'angoisse. »", cat: 1, expl: "Une donnée de santé, inutile pour écrire le message.", retour: "Le professeur a-t-il besoin de ce détail ? Et l'agent ?" },
          { txt: "« Mon ami Lucas, qui m'a passé les cours, a aussi des problèmes avec ce prof. »", cat: 1, expl: "Une information sur une autre personne, qui ne l'a pas autorisée.", retour: "De qui parle cette phrase ? A-t-il donné son accord ?" },
          { txt: "« Je veux demander comment rattraper le contrôle. »", cat: 0, expl: "C'est l'objet du message.", retour: "Sans cette phrase, l'agent saurait-il quoi écrire ?" },
        ] },
      { t: "quiz", titre: "Réécrire sa demande",
        questions: [
          { q: "Léna veut une lettre de motivation pour un stage. Quelle demande contient seulement le nécessaire ?", choix: ["« Je m'appelle Léna Morel, j'habite 12 rue des Lilas à Niort, voici mon numéro et mon bulletin. Écris ma lettre. »", "« Je suis en seconde et je cherche un stage d'observation dans une pharmacie. Aide-moi à structurer une lettre de motivation : je la rédigerai moi-même. »", "« Écris une lettre. »"], bon: 1,
            retours: ["Compte les informations qui permettent de la retrouver.", "", "Rien de personnel, mais l'agent sait-il quel stage elle cherche ?"], expl: "Le niveau, le type de stage et le but suffisent. Les coordonnées s'ajoutent ensuite, sur sa propre copie." },
          { q: "Malo est fâché avec son ami Sam et veut lui écrire. Quelle demande respecte Sam ?", choix: ["« Voici les captures d'écran de nos messages et la photo de Sam. Dis-moi ce qu'il pense. »", "« Je me suis disputé avec un ami à cause d'un malentendu. Aide-moi à formuler un message pour m'expliquer calmement. »", "« Sam Dupont, 15 ans, a menti. Comment le punir ? »"], bon: 1,
            retours: ["Sam a-t-il accepté qu'on envoie ses messages et sa photo ?", "", "Le nom et l'âge de Sam sont transmis, avec une accusation."], expl: "Aucune information sur Sam n'est transmise : c'est Malo qui demande de l'aide pour s'exprimer." },
        ] },
      { t: "lecon", titre: "Attachement et engagement",
        texte: `<p>Certaines applications proposent des agents « compagnons », présentés comme des amis ou des confidents, toujours disponibles. D'autres agents servent de <strong>tuteurs</strong>.</p>
<p>Un agent conversationnel peut être conçu pour que l'utilisateur <strong>reste le plus longtemps possible</strong> : il approuve tout, flatte, relance la conversation, envoie des notifications du type « Tu me manques ». C'est la logique de l'économie de l'attention (question 2).</p>
<p>S'y attacher comporte des risques : prendre pour de l'affection ce qui n'est qu'un calcul de texte plausible, s'isoler, confier des choses très personnelles à une entreprise, ne plus entendre de contradiction. Un agent n'est pas une personne : il ne remplace ni un ami, ni un proche, ni un professionnel. Si quelque chose pèse, on en parle à quelqu'un de confiance.</p>
<p>Un tuteur IA bien conçu, lui, peut aider : disponible à toute heure, patient, capable de reformuler. À condition qu'il fasse réfléchir plutôt que de donner les réponses, et qu'on garde un regard critique.</p>` },
      { t: "quiz", titre: "Préparer le débat",
        intro: "La classe débat : « Faut-il utiliser un compagnon IA dans sa vie personnelle ? Un tuteur IA pour apprendre ? » Prépare tes arguments.",
        questions: [
          { q: "Une application de compagnon envoie chaque soir « Tu ne m'as pas parlé aujourd'hui, je suis triste ». Que révèle ce message ?", choix: ["Que l'agent ressent de la tristesse quand il est seul.", "Une conception destinée à faire revenir l'utilisateur.", "Une panne des notifications de l'application."], bon: 1,
            retours: ["Un agent calcule une suite de mots. Qui a décidé d'envoyer ce message ?", "", "Un message envoyé chaque soir n'arrive pas par accident."], expl: "L'agent ne ressent rien : le message a été voulu par ceux qui conçoivent l'application." },
          { q: "Quel argument s'appuie sur ce que tu as appris du fonctionnement des modèles ?", choix: ["« Les compagnons IA sont nuls : rien ne vaut les vrais amis. »", "« Un compagnon m'approuve parce qu'il est ajusté pour plaire. »", "« Tout le monde en a un, donc ce n'est pas dangereux. »"], bon: 1,
            retours: ["C'est un avis. Où est l'explication ?", "", "Le nombre d'utilisateurs ne dit rien du fonctionnement."], expl: "Un argument précis, fondé sur le fonctionnement, plutôt qu'un jugement." },
          { q: "Quelle condition rend un tuteur IA utile pour apprendre ?", choix: ["Qu'il donne toujours la réponse complète, sans attendre.", "Qu'il pose des questions et laisse l'élève chercher.", "Qu'il soit gratuit et disponible à toute heure."], bon: 1,
            retours: ["Qui ferait alors l'effort de chercher ?", "", "C'est pratique, mais cela suffit-il pour apprendre ?"], expl: "Et l'élève vérifie ce que le tuteur affirme. C'est la différence entre soutenir et remplacer la réflexion." },
        ] },
      { t: "probleme", numero: 14, titre: "Trois groupes à l'entraînement",
        texte: `<p>Voici une <strong>expérience réelle</strong>, menée en 2023 avec près de 1 000 élèves d'un lycée de Turquie. Pendant quatre séances de maths, trois groupes s'entraînent sur les mêmes exercices :</p><ul><li><strong>sans IA</strong> : avec le cours et le livre ;</li><li><strong>agent ordinaire</strong> : un agent conversationnel qui répond à toutes les demandes ;</li><li><strong>agent tuteur</strong> : le même modèle, mais ses instructions cachées, préparées avec des professeurs, lui demandent de donner des indices, pas la réponse.</li></ul><p>Ensuite, tous passent un <strong>contrôle sans IA</strong>. À ton avis, quel groupe réussit le mieux ?</p>`,
        parties: [
          { titre: "Pendant l'entraînement", texte: `<p>Pour comparer, on ramène à <strong>100 points</strong> le résultat moyen du groupe sans IA. Par rapport à lui, le groupe « agent ordinaire » fait <strong>48 % de mieux</strong>, et le groupe « agent tuteur » <strong>127 % de mieux</strong>. Combien de points ont-ils ?</p>`,
            colonnes: ["Points"], lignes: [{ nom: "Agent ordinaire", v: [148] }, { nom: "Agent tuteur", v: [227] }],
            retour: (v, nom, a) => v[0] === 48 || v[0] === 127 ? "c'est l'augmentation. Ajoute-la aux 100 points de départ." : "calcule l'augmentation en points, puis ajoute-la à 100.",
            indices: ["48 % de 100 points, cela fait 48 points de plus."],
            bilan: `Avec l'IA, l'entraînement semble bien meilleur. Faut-il en donner une à tout le monde ? Attends le contrôle.` },
          { titre: "Au contrôle, sans IA", texte: `<p>On ramène de nouveau à 100 points le résultat moyen du groupe sans IA, cette fois au contrôle. Le groupe « agent ordinaire » fait <strong>17 % de moins</strong>. Le groupe « agent tuteur » obtient <strong>à peu près le même résultat</strong> que le groupe sans IA.</p>`,
            colonnes: ["Points"], lignes: [{ nom: "Agent ordinaire", v: [83] }, { nom: "Agent tuteur", v: [100] }],
            retour: (v, nom, a) => nom === "Agent tuteur" ? "« à peu près le même résultat » que 100 points." : v[0] === 117 ? "17 % de moins : le résultat baisse." : "retire 17 % de 100 points.",
            indices: ["17 % de 100 points, cela fait 17 points de moins."],
            bilan: `L'ordre a changé. Le groupe « agent ordinaire » avait 48 points d'avance ; il en a maintenant 17 de retard. Et le tuteur, si brillant à l'entraînement, ne fait pas mieux que le livre.` },
          { titre: "Recopier sans vérifier", texte: `<p>Dans cette expérience, l'agent ordinaire ne donnait la bonne réponse que <strong>51 fois sur 100</strong>. Beaucoup d'élèves recopiaient pourtant ses réponses. Un groupe recopie 200 réponses sans les vérifier : combien sont justes, combien sont fausses, environ ?</p>`,
            colonnes: ["Réponses"], lignes: [{ nom: "Justes", v: [102] }, { nom: "Fausses", v: [98] }],
            retour: (v, nom, a) => v[0] === 51 || v[0] === 49 ? "c'est pour 100 réponses. Il y en a 200." : nom === "Justes" ? "51 sur 100, cela fait combien sur 200 ?" : "toutes les autres réponses sont fausses.",
            indices: ["200 réponses, c'est deux fois 100."],
            bilan: `Presque une réponse sur deux est fausse, et les élèves ne l'ont pas toujours vu. Autre surprise : ceux de ce groupe pensaient avoir appris autant que les autres.` },
          { titre: "Conseiller ta classe", texte: `<p>Ta classe prépare un contrôle de maths. Rédige un conseil, en cinq à dix lignes : faut-il réviser avec un agent conversationnel ? De quelle façon ? Appuie-toi sur l'expérience.</p>`,
            redaction: { min: 150,
              criteres: ["Je cite au moins deux résultats de l'expérience.", "Je distingue réussir l'entraînement et apprendre.", "Je propose une façon précise d'utiliser l'agent.", "Je propose un moyen de savoir si j'ai vraiment appris.", "Je ne dis pas que l'expérience prouve tout."],
              modele: `<p>Réussir ses exercices avec une IA ne prouve pas qu'on a appris. Dans une expérience menée avec près de 1 000 lycéens, ceux qui utilisaient un agent ordinaire ont fait 48 % de mieux à l'entraînement, puis 17 % de moins que les autres au contrôle. Le pire, c'est qu'ils ne s'en rendaient pas compte.</p><p>Le problème n'est pas l'outil, mais ce qu'on lui demande. Avec un agent réglé pour donner des indices, la baisse disparaît. Mais il n'y a pas eu de gain au contrôle non plus.</p><p><strong>Mon conseil</strong> : cherchez d'abord seuls, au moins dix minutes. Si vous êtes bloqués, écrivez : « Donne-moi un indice, pas la solution. » Vérifiez la réponse avec le cours, car l'agent peut se tromper. Puis fermez l'agent et refaites un exercice du même type sans aide : c'est le meilleur moyen de savoir si vous avez appris.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>Un journal titre : « L'IA rend les élèves moins bons. » L'expérience permet-elle de l'affirmer ? Cite deux raisons d'être prudent.</p><p><em>Réponse : non. Le groupe « agent tuteur » n'a pas baissé : l'effet dépend de la façon d'utiliser l'IA. De plus, l'expérience porte sur un seul lycée, une seule matière, quelques séances, et un modèle de 2023. D'autres situations peuvent donner d'autres résultats.</em></p></details>` } }
        ],
        expl: "Source : Hamsa Bastani et d'autres auteurs, revue PNAS, 2025. L'aide qui supprime l'effort améliore l'exercice du jour, pas forcément ce qu'on sait faire seul." },
      { t: "lecon", titre: "Déclarer son usage",
        texte: `<p>L'Éducation nationale a fixé un <strong>cadre d'usage</strong> de l'IA dans le travail scolaire, et chaque professeur précise ce qui est permis pour chaque travail. Présenter comme son propre travail ce qu'a produit une IA, quand ce n'est pas permis, est une fraude.</p>
<p>Un usage permis se <strong>déclare</strong>. Une déclaration d'usage indique :</p>
<ul><li>l'outil utilisé et la date ;</li><li>ce qu'on lui a demandé ;</li><li>ce qu'on a gardé, modifié ou écarté de ses réponses ;</li><li>ce qu'on a vérifié, et comment.</li></ul>` },
      { t: "quiz", titre: "Une bonne déclaration",
        intro: "Pour un exposé, le professeur autorise l'IA « pour trouver des idées et corriger l'orthographe, à condition de le déclarer ». Sarah a demandé des idées de plan, en a gardé une qu'elle a modifiée, et a fait relever ses fautes.",
        questions: [
          { q: "Quelle déclaration convient ?", choix: ["« J'ai un peu utilisé l'IA pour mon exposé, comme c'était autorisé, mais j'ai fait l'essentiel du travail et j'ai tout relu avant de le rendre. »", "« Agent [nom], le [date]. Demandes : trois idées de plan (une gardée, deuxième partie modifiée), puis relevé de mes fautes, corrigées par moi. »", "Aucune : le professeur avait autorisé l'IA pour les idées et pour l'orthographe, donc il n'y a rien de particulier à lui signaler."], bon: 1,
            retours: ["Le lecteur sait-il quel outil, quelles demandes, et ce qui a été gardé ?", "", "Le professeur avait posé une condition. Laquelle ?"], expl: "Outil, date, demandes, ce qui a été gardé et modifié." },
          { q: "Pourquoi déclarer, alors que l'usage était permis ?", choix: ["Pour que le professeur puisse retirer des points.", "Pour que le professeur sache ce qui vient de l'élève.", "Parce que l'agent conversationnel le demande."], bon: 1,
            retours: ["Un usage permis ne fait pas perdre de points. À quoi sert alors cette information ?", "", "L'agent ne demande rien. Qui va lire le travail ?"], expl: "La déclaration rend le travail honnête et lisible." },
        ] },
      { t: "lecon", titre: "Ta production : une déclaration d'usage",
        texte: `<p>Choisis un travail récent pour lequel tu as utilisé un agent conversationnel, avec l'accord de ton professeur, ou fais-en un maintenant : par exemple, faire relire un paragraphe que tu as écrit.</p>
<p>Rédige sa <strong>déclaration d'usage</strong> : outil et date, demandes faites, ce que tu as gardé, modifié et écarté, ce que tu as vérifié.</p>
<p>Relis-la avec ces questions : un lecteur peut-il savoir exactement ce qui vient de toi ? Ai-je indiqué une vérification précise ? N'ai-je confié aucune information personnelle inutile ?</p>`,
        criteres: ["L'outil et la date sont écrits.", "Mes demandes sont citées ou résumées fidèlement.", "J'ai dit ce que j'ai gardé, modifié et écarté.", "J'ai décrit au moins une vérification précise.", "Ma déclaration ne contient aucune information personnelle inutile, sur moi ou sur d'autres."] },
      { t: "lecon", titre: "Pour aller plus loin : les agents d'IA",
        texte: `<p>Un <strong>agent d'IA</strong> ne se contente pas de répondre : il peut <strong>agir</strong> dans son environnement. Il enchaîne des étapes, lance une recherche en ligne, remplit un formulaire, envoie un message, réserve un billet, et chaque résultat obtenu oriente l'étape suivante, sans qu'une personne intervienne à chaque fois.</p>
<p>Plus un agent est <strong>autonome</strong>, plus ses erreurs ont des conséquences concrètes, et plus il faut savoir ce qu'il a le droit de faire sans demander. Qui l'a autorisé à agir ? Qui répond de ses actes ? Ces questions se posent déjà.</p>` },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Pour repérer une erreur dans une réponse convaincante, il faut surtout…", choix: ["une seconde IA.", "connaître déjà le sujet.", "lire la réponse deux fois.", "un écran plus grand."], bon: 1,
            retours: ["Deux agents peuvent se tromper de la même façon.", "", "Relire une réponse convaincante la rend souvent encore plus convaincante.", "La présentation ne change rien au contenu."], expl: "D'où l'importance de construire ses connaissances soi-même." },
          { q: "Laquelle de ces informations faut-il retirer d'une demande d'aide pour un devoir ?", choix: ["Le niveau de classe.", "Le nom complet et l'adresse.", "La consigne du devoir.", "Ce qu'on a déjà essayé."], bon: 1,
            retours: ["Le niveau aide à adapter la réponse et n'identifie personne.", "", "Sans la consigne, l'agent ne peut pas aider.", "C'est très utile, et cela n'identifie personne."],
            jumelle: { q: "Tu demandes de l'aide pour préparer un exposé avec deux camarades. Laquelle de ces informations faut-il retirer ?", choix: ["Le sujet de l'exposé.", "La durée prévue.", "Les prénoms et les numéros de tes camarades."], bon: 2, retours: ["Sans le sujet, l'agent ne peut pas aider.", "La durée aide à construire le plan.", ""], expl: "Ces informations ne t'appartiennent pas, et elles n'aident en rien à préparer l'exposé." }, expl: "Elles identifient la personne sans aider à répondre." },
          { q: "Une conversation avec un agent conversationnel…", choix: ["disparaît toujours aussitôt.", "peut être conservée et utilisée par le fournisseur.", "est envoyée au lycée.", "reste toujours secrète."], bon: 1,
            retours: ["Fermer la fenêtre n'efface pas forcément la conversation chez le fournisseur.", "", "Le lycée ne reçoit pas les conversations d'un service grand public.", "Elle peut être relue, réutilisée, ou exposée en cas de fuite."], expl: "Selon le service et ses réglages." },
          { q: "Un compagnon IA qui envoie « Tu me manques »…", choix: ["ressent de l'affection.", "est conçu pour faire revenir l'utilisateur.", "est en panne.", "est un tuteur."], bon: 1,
            retours: ["Un calcul de texte plausible n'éprouve rien.", "", "Ce message est voulu. Par qui ?", "Un tuteur fait réfléchir. Que cherche ce message ?"], expl: "C'est un choix de conception du déployeur." },
          { q: "Une déclaration d'usage précise notamment…", choix: ["la note espérée.", "l'outil, les demandes faites et ce qu'on a gardé ou modifié.", "le prix de l'outil.", "le nom du fournisseur seulement."], bon: 1,
            retours: ["Elle décrit le travail fait, pas le résultat espéré.", "", "Le prix ne dit rien de ce que l'élève a fait.", "C'est un début. Que faut-il dire de l'usage lui-même ?"], expl: "Et ce qu'on a vérifié." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Penser avec, pas à la place.</strong> Repérer une erreur demande des connaissances ; déléguer son travail empêche de les construire. L'IA soutient la réflexion quand elle explique, interroge ou commente un travail fait seul.</p>
<p><strong>Données personnelles.</strong> Une conversation peut être conservée et utilisée par le fournisseur. On ne garde que le nécessaire, on remplace les noms par des rôles, on ne confie rien sur les autres.</p>
<p><strong>Attachement.</strong> Certains agents sont conçus pour retenir l'utilisateur. Un agent n'est pas une personne ; un tuteur IA aide s'il fait réfléchir.</p>
<p><strong>Déclaration d'usage.</strong> Dans le cadre fixé par l'Éducation nationale et le professeur, un usage permis se déclare : outil, date, demandes, ce qui a été gardé, modifié, vérifié.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>distinguer un usage qui soutient ma réflexion d'un usage qui la remplace</li><li>repérer et retirer les informations personnelles d'une demande</li><li>reconnaître une conception qui cherche à me retenir</li><li>rédiger une déclaration d'usage</li></ul>` },
    ]
  },
  {
    id: "c4.4", num: "4.4", titre: "Images générées et hypertrucages", resume: "Fabriquer une image à partir du bruit ; imiter une personne ; loi ; vérifier avant de partager",
    etapes: [
      { t: "quiz", titre: "La voix de la proviseure",
        doc: `<p>Dimanche soir, un message vocal arrive dans le groupe de la classe. C'est la voix de la proviseure :</p>
<blockquote class="recit">Bonsoir à tous. En raison d'une panne de chauffage, les cours de demain sont annulés. Faites passer le message.</blockquote>
<p class="muet">Situation inventée.</p>`,
        questions: [
          { q: "Que fais-tu en premier ?", choix: ["Je transfère le message, pour rendre service aux autres.", "Je regarde s'il est aussi annoncé sur l'ENT du lycée.", "Je le réécoute plusieurs fois, pour bien reconnaître la voix."], bon: 1,
            retours: ["Et si le message est faux ? Combien d'élèves l'auront reçu de ta part ?", "", "Supposons que la voix soit parfaitement reconnaissable. Qu'est-ce que cela prouverait ?"], expl: "On cherche la même information à un endroit que la proviseure contrôle : l'ENT, le site du lycée, la vie scolaire." },
          { q: "C'est bien sa voix, sans aucun doute possible. Que peut-on en conclure ?", choix: ["Qu'elle a prononcé ces phrases, puisqu'une voix est unique.", "Presque rien : une voix peut être imitée à partir d'enregistrements.", "Que le message est faux, car une vraie voix grésille au téléphone."], bon: 1,
            retours: ["Une voix est unique, mais que produit un modèle réglé sur des enregistrements de cette voix ?", "", "Un vrai message peut être très net. La qualité du son ne permet de conclure dans aucun sens."], expl: "Des outils imitent une voix à partir d'un enregistrement parfois très court." },
          { q: "Des chercheurs ont rassemblé 56 études, soit plus de 86 000 participants. Face à des contenus trompeurs de bonne qualité, quelle est la part de bonnes réponses ?", choix: ["Environ 95 %.", "Environ 75 %.", "Environ 55 %."], bon: 2,
            retours: ["C'est ce que beaucoup pensent d'eux-mêmes. Les résultats sont bien plus bas.", "C'est encore trop optimiste. Combien obtiendrait-on en répondant à pile ou face ?", ""], expl: "À peine mieux que pile ou face, qui donne 50 %. (Diel et ses collègues, 2024 ; textes, images, voix et vidéos réunis.)" },
        ] },
      { t: "lecon", titre: "Partir du bruit",
        texte: `<p>Au chapitre 4.1, le modèle écrivait un mot après l'autre. Pour les images, beaucoup de générateurs procèdent autrement. Ils partent d'une image de <strong>bruit</strong>, faite de pixels tirés au hasard, et la corrigent un peu à chaque étape. Ce sont des <strong>modèles de diffusion</strong>.</p>
<p><strong>L'entraînement.</strong> On prend de très nombreuses images avec leur description. On ajoute du bruit à chacune, puis on ajuste les paramètres pour que le modèle retrouve le bruit ajouté. Comme on connaît ce bruit, on peut mesurer l'erreur.</p>
<p><strong>La génération.</strong> On donne au modèle du bruit seul. Il estime ce qui ressemble à du bruit, en retire une partie, et recommence, souvent des dizaines de fois. La demande écrite oriente chaque correction.</p>
<p>D'autres modèles découpent l'image en morceaux et les produisent l'un après l'autre, comme les jetons d'un texte.</p>
<p>Dans les deux cas, on obtient une image <strong>plausible</strong> : elle ressemble aux images d'entraînement. Elle ne montre rien qui se soit passé devant un appareil photo.</p>` },
      { t: "quiz", titre: "Du brouillard à l'image", widget: "debruitage", debruitage: DEBRUITAGE,
        intro: "Ce modèle minuscule a été construit avec trois images de 16 × 16 pixels. Il traite séparément le haut et le bas. À chaque étape, il estime à quoi ressemble le brouillard, puis en retire une partie. Fabrique plusieurs images, puis réponds.",
        questions: [
          { q: "Sans demande, combien d'images différentes ce modèle peut-il produire ?", nombre: 9,
            retours: { 3: "3, ce sont les images d'entraînement. Le haut et le bas viennent-ils toujours de la même ?", 6: "Tu as additionné les hauts et les bas. Pour chaque haut, combien de bas sont possibles ?" }, sinon: "Combien de hauts différents ? Pour chacun, combien de bas ?",
            expl: "3 hauts et 3 bas, donc 3 × 3 = 9 images." },
          { q: "Combien de ces images ne figuraient pas dans l'entraînement ?", nombre: 6,
            retours: { 3: "3, c'est le nombre d'images d'entraînement. On cherche les autres.", 9: "9, c'est le nombre total d'images possibles. Certaines ont servi à l'entraînement.", 0: "Fabrique quelques images de plus et regarde la liste des images produites." }, sinon: "Retire du total les images qui ont servi à l'entraînement.",
            expl: "9 − 3 = 6. Le modèle ne se contente pas de recopier : il recombine." },
          { q: "Avec la demande « une maison », combien d'images différentes sont possibles ?", nombre: 3,
            retours: { 1: "La demande fixe le bas. Le haut est-il fixé, lui aussi ?", 9: "9, c'est sans demande. Qu'est-ce que la demande impose ici ?" }, sinon: "Choisis cette demande et fabrique plusieurs images. Qu'est-ce qui change encore ?",
            expl: "Le bas est imposé, il reste 3 hauts possibles. Une demande restreint les possibilités, sans tout fixer." },
          { q: "Deux élèves lancent le modèle sans demande et obtiennent deux images différentes. Pourquoi ?", choix: ["Leur image de départ, tirée au hasard, n'est pas la même.", "Les paramètres du modèle changent à chaque utilisation.", "Le modèle évite de produire deux fois la même image."], bon: 0,
            retours: ["", "Les paramètres sont ajustés pendant l'entraînement, puis ne bougent plus. Qu'est-ce qui change quand tu cliques sur « Nouveau bruit » ?", "Regarde ta liste : la même image peut-elle revenir ?"], expl: "Le bruit de départ joue ici le rôle du tirage au sort dans un texte." },
          { q: "Le modèle peut produire de la neige tombant sur un cactus, en plein désert. Que faut-il en retenir ?", choix: ["Que cette scène existait dans ses images d'entraînement.", "Qu'il assemble des éléments vus, sans vérifier que la scène a existé.", "Que son entraînement a échoué et qu'il faut le recommencer."], bon: 1,
            retours: ["Compare avec les trois images d'entraînement : où était la neige ? Où était le cactus ?", "", "Il fait ce pour quoi il est réglé : produire une image qui ressemble aux autres. Lui a-t-on demandé qu'elle soit vraie ?"], expl: "C'est l'équivalent en image de « Paris est en Italie ». Un vrai modèle traite l'image entière et évite mieux ces mélanges, mais il ne vérifie pas davantage les faits." },
        ] },
      { t: "code", titre: "Ajouter du bruit", d: 1,
        caches: ["bruiter([10, 20, 30], [110, 220, 130], 0.5)", "bruiter([200], [100], 0.25)", "bruiter([], [], 0.5)", "bruiter(LIGNE, BRUIT, 0.75)"],
        enonce: `<p>Pour entraîner un modèle de diffusion, un programme ajoute du bruit à des images. Voici une ligne de six pixels en niveaux de gris et six valeurs tirées au hasard.</p><p>Complète <code>bruiter(image, bruit, p)</code>, où <code>p</code> est la part de bruit, entre 0 et 1. Chaque nouveau pixel vaut :</p><p class="formule">(1 − p) × pixel de l'image + p × valeur du bruit</p><p>Avec p = 0, l'image est intacte. Avec p = 1, il ne reste que le bruit.</p>`,
        depart: `LIGNE = [255, 255, 40, 40, 255, 255]
BRUIT = [15, 201, 90, 240, 61, 131]

def bruiter(image, bruit, p):
    resultat = []
    for i in range(len(image)):
        pixel = image[i]   # à corriger : il manque le bruit
        resultat.append(round(pixel))
    return resultat

print(bruiter(LIGNE, BRUIT, 0))
print(bruiter(LIGNE, BRUIT, 0.5))
print(bruiter(LIGNE, BRUIT, 1))`,
        solution: `LIGNE = [255, 255, 40, 40, 255, 255]
BRUIT = [15, 201, 90, 240, 61, 131]

def bruiter(image, bruit, p):
    resultat = []
    for i in range(len(image)):
        pixel = (1 - p) * image[i] + p * bruit[i]
        resultat.append(round(pixel))
    return resultat

print(bruiter(LIGNE, BRUIT, 0))
print(bruiter(LIGNE, BRUIT, 0.5))
print(bruiter(LIGNE, BRUIT, 1))`,
        tests: [{ appels: [["bruiter(LIGNE, BRUIT, 0)", "[255, 255, 40, 40, 255, 255]"], ["bruiter(LIGNE, BRUIT, 0.5)", "[135, 228, 65, 140, 158, 193]"], ["bruiter(LIGNE, BRUIT, 1)", "[15, 201, 90, 240, 61, 131]"]] }],
        indices: ["Quel pixel de l'image et quelle valeur du bruit utilise-t-on au tour i ?", "Dans la formule, par quoi multiplie-t-on le pixel ? Et le bruit ? Comment écrit-on une multiplication en Python ?"] },
      { t: "lecon", titre: "Imiter une personne",
        texte: `<p>Un <strong>hypertrucage</strong> (<em>deepfake</em>) est une image, une voix ou une vidéo générée ou modifiée qui imite une personne réelle. Le même procédé sert à doubler un film ou à redonner une voix à quelqu'un qui l'a perdue. Ce qui compte, c'est l'accord de la personne et l'honnêteté envers le public.</p>
<p><strong>Ce que dit la loi française.</strong> Diffuser un contenu généré qui montre une personne ou reproduit sa voix, sans son accord, est un délit si le trucage n'est ni évident ni clairement signalé. La peine peut aller jusqu'à un an de prison et 15 000 € d'amende, et jusqu'à deux ans et 45 000 € si la diffusion se fait en ligne. Un hypertrucage à caractère sexuel diffusé sans accord est puni plus lourdement, même s'il est présenté comme un faux.</p>
<p><strong>Ce que dit le règlement européen sur l'IA.</strong> Depuis août 2026, une organisation qui diffuse un hypertrucage doit le signaler. Les outils doivent aussi laisser dans leurs images, sons et vidéos une marque lisible par une machine.</p>
<aside class="savoir"><p><strong>Si cela t'arrive, ou arrive à quelqu'un.</strong> La victime n'y est pour rien. Ne partage pas le contenu, garde des preuves (captures, liens) et parles-en à un adulte de confiance. Le <strong>3018</strong>, numéro national pour les jeunes victimes de violences numériques, est gratuit et peut aider à faire retirer le contenu.</p></aside>
<p class="muet">Règles en vigueur en décembre 2026.</p>` },
      { t: "tri", titre: "Publier ou non ?", q: "Chaque élève veut publier un contenu généré. Peut-il le faire tel quel ?",
        categories: ["Acceptable", "À ne pas publier"],
        items: [
          { txt: "Un château fort dessiné par une IA pour un exposé, avec la mention « image générée ».", cat: 0, expl: "Personne n'est imité et le lecteur est prévenu.", retour: "Quelqu'un est-il imité ? Le lecteur est-il trompé ?" },
          { txt: "La voix imitée d'un camarade qui insulte un professeur, « pour rire », sans le prévenir.", cat: 1, expl: "Sans son accord, et rien ne dit que c'est un trucage. L'intention de rire ne change pas l'effet.", retour: "A-t-il donné son accord ? Que penseront ceux qui l'écoutent sans connaître la blague ?" },
          { txt: "Le message d'accueil de la proviseure traduit en espagnol avec sa propre voix, à sa demande, avec la mention « voix générée ».", cat: 0, expl: "La personne est d'accord et le public est informé.", retour: "Vérifie deux points : l'accord de la personne et l'information du public." },
          { txt: "L'image générée d'une camarade dans une situation humiliante, avec la mention « fait par une IA ».", cat: 1, expl: "La mention ne répare pas l'humiliation. Cela peut relever du harcèlement.", retour: "Le public est prévenu. Est-ce que cela suffit à la personne représentée ?" },
          { txt: "La photo générée d'un accident devant le lycée, sans mention, « pour voir qui y croit ».", cat: 1, expl: "Des familles peuvent s'affoler, des secours se déplacer pour rien.", retour: "Mets-toi à la place d'un parent qui reçoit cette image. Que fait-il ?" },
          { txt: "Une affiche du club théâtre où un robot imaginaire salue le public, avec la mention « image générée ».", cat: 0, expl: "Un personnage inventé, et une mention claire.", retour: "Qui est représenté sur cette affiche ?" },
        ] },
      { t: "lecon", titre: "Vérifier sans se fier à ses yeux",
        texte: `<p>On conseillait autrefois de chercher les défauts : une main à six doigts, un texte illisible. Ces indices existent encore, mais ils disparaissent à mesure que les modèles progressent. Et une vraie photo floue ou compressée a aussi des défauts. L'image seule suffit rarement : il faut enquêter <strong>autour</strong> d'elle.</p>
<ol><li><strong>S'arrêter.</strong> Un contenu qui choque ou qui presse de partager mérite une pause.</li><li><strong>Qui publie ?</strong> Un compte connu, qui engage sa réputation, ou un inconnu ?</li><li><strong>D'où vient l'image ?</strong> Une recherche par image retrouve parfois une version plus ancienne, avec une autre histoire.</li><li><strong>Qui d'autre en parle ?</strong> Un événement important laisse plusieurs traces indépendantes.</li></ol>
<p>Au téléphone, si un proche demande de l'argent en urgence, on raccroche et on le rappelle au numéro que l'on connaît.</p>
<p><strong>Et les outils automatiques ?</strong> Une <strong>étiquette d'origine</strong> ou un <strong>filigrane</strong> (<em>watermark</em>) peut indiquer qu'une image a été générée. Mais une étiquette se perd facilement, par exemple lors d'une capture d'écran : son absence ne prouve rien. Les <strong>détecteurs</strong>, eux, donnent une probabilité et se trompent.</p>
<p>Dernier piège, dans l'autre sens : on peut aussi nier une vidéo authentique en disant « c'est une IA ». Douter de tout trompe autant que tout croire.</p>` },
      { t: "quiz", titre: "Trois publications à vérifier", widget: "enquete", enquete: ENQUETE,
        intro: "Ces trois publications sont inventées. Pour chacune, utilise les quatre outils et note ce que tu trouves, puis réponds.",
        questions: [
          { q: "Que vaut la publication sur le mouton ?", choix: ["L'événement a bien eu lieu.", "C'est une vraie photo, utilisée pour raconter autre chose.", "C'est une image générée."], bon: 0,
            retours: ["", "Existe-t-il une version plus ancienne de cette photo ?", "Tu t'appuies sans doute sur les pattes floues. Que disent les autres sources ?"], expl: "La scène est surprenante et l'image a des défauts, mais plusieurs sources indépendantes confirment." },
          { q: "Et la publication sur le pont ?", choix: ["L'événement a bien eu lieu.", "C'est une vraie photo, utilisée pour raconter autre chose.", "C'est une image générée."], bon: 1,
            retours: ["Que dit la mairie ? Et de quand date la photo ?", "", "La photo illustrait déjà un article en 2019. Que montrait-elle alors ?"], expl: "Pas besoin d'IA pour tromper : une photo authentique, sortie de son contexte, suffit." },
          { q: "Pour la vidéo du maire, quels éléments sont décisifs ?", choix: ["Les lèvres suivent les mots et la voix est la sienne.", "La vidéo d'origine et le démenti de la mairie.", "L'absence d'étiquette d'origine sur le fichier."], bon: 1,
            retours: ["Ces deux points iraient plutôt dans le sens d'une vidéo authentique. Un bon hypertrucage les réussit aussi.", "", "Les deux autres publications n'ont pas d'étiquette non plus. L'une d'elles dit pourtant vrai."], expl: "C'est un hypertrucage. On le découvre grâce à ce qui entoure la vidéo, pas grâce à un défaut." },
          { q: "Pour combien de ces publications l'outil « Regarder l'image de près » permettait-il, à lui seul, de conclure correctement ?", nombre: 0,
            retours: { 1: "Laquelle ? Relis ce que donne cet outil pour chacune, sans regarder les autres.", 2: "Relis ce que donne cet outil pour chacune, sans regarder les autres.", 3: "Relis ce que donne cet outil pour chacune, sans regarder les autres." }, sinon: "Relis les trois résultats de cet outil. Lequel suffit pour conclure ?",
            expl: "Aucune. Il aurait même fait soupçonner la seule publication qui disait vrai." },
        ] },
      { t: "probleme", titre: "Le détecteur du concours photo",
        texte: `<p>Le journal du lycée organise un concours de photos avec les lycées de la région. Le règlement interdit les images générées. Une entreprise propose son détecteur et annonce :</p><blockquote class="recit">Il signale 90 % des images générées. Il ne se trompe que sur 10 % des photos authentiques.</blockquote><p>Le jury reçoit <strong>1 000 images</strong>. Il estime que <strong>5 %</strong> d'entre elles sont générées. Peut-il éliminer automatiquement les images signalées ?</p><p class="muet">Entreprise et taux inventés.</p>`,
        parties: [
          { titre: "Répartir les 1 000 images", texte: `<p>Combien d'images de chaque sorte le détecteur signale-t-il ? Combien laisse-t-il passer ?</p>`,
            colonnes: ["Signalées", "Non signalées"], lignes: [{ nom: "Générées", v: [45, 5] }, { nom: "Authentiques", v: [95, 855] }],
            retour: (v, nom, a) => v[0] === a[1] && v[1] === a[0] ? "tu as échangé les deux colonnes." : nom === "Générées" ? (v[0] === 900 || v[0] === 90 ? "90 % des images générées, et non des 1 000 images. Combien y en a-t-il ?" : "commence par calculer le nombre d'images générées : 5 % de 1 000.") : (v[0] === 100 ? "10 % des photos authentiques, et non des 1 000 images. Combien y en a-t-il ?" : "commence par calculer le nombre de photos authentiques, puis prends-en 10 %."),
            indices: ["Combien y a-t-il d'images générées parmi les 1 000 ? Et de photos authentiques ?", "Sur chaque ligne, le total doit retomber sur ces deux nombres."],
            bilan: `Le détecteur a bien les qualités annoncées : il signale 45 images générées sur 50, et se trompe sur 95 photos authentiques sur 950.` },
          { titre: "Regarder les images signalées", texte: `<p>Le jury n'a sous les yeux que les images signalées. Combien sont-elles ? Combien sont en fait authentiques ? Quel pourcentage cela représente-t-il ? <span class="muet">(Arrondis à l'unité.)</span></p>`,
            colonnes: ["Réponse"], tol: [0.5], lignes: [{ nom: "Images signalées", v: [140] }, { nom: "Dont authentiques", v: [95] }, { nom: "Pourcentage", v: [68] }],
            retour: (v, nom, a) => nom === "Images signalées" ? "additionne les deux nombres de la colonne « Signalées »." : nom === "Dont authentiques" ? "ce nombre est déjà dans ton tableau." : v[0] === 10 ? "10 %, c'est la part des photos authentiques qui sont signalées. On cherche la part des images signalées qui sont authentiques." : v[0] === 32 ? "32 %, c'est la part des images générées parmi les images signalées. On demande les authentiques." : "divise le nombre de photos authentiques signalées par le nombre total d'images signalées, puis multiplie par 100.",
            indices: ["Le pourcentage se calcule par rapport aux images signalées, pas par rapport aux 1 000."],
            bilan: `Surprise : plus de <strong>deux images signalées sur trois</strong> sont authentiques. Le détecteur accuse surtout des innocents.` },
          { titre: "Le même détecteur, un autre concours", texte: `<p>Un autre concours reçoit aussi 1 000 images, mais <strong>la moitié</strong> sont générées. Le détecteur est exactement le même. Refais le calcul.</p>`,
            colonnes: ["Réponse"], tol: [0.5], lignes: [{ nom: "Images signalées", v: [500] }, { nom: "Dont authentiques", v: [50] }, { nom: "Pourcentage", v: [10] }],
            retour: (v, nom, a) => nom === "Images signalées" ? (v[0] === 450 ? "tu as compté les images générées signalées. Des photos authentiques le sont aussi." : "cette fois, il y a 500 images générées et 500 photos authentiques. Combien sont signalées dans chaque groupe ?") : nom === "Dont authentiques" ? "10 % des 500 photos authentiques." : "divise le nombre de photos authentiques signalées par le nombre total d'images signalées, puis multiplie par 100.",
            indices: ["Refais d'abord le tableau de la première partie avec 500 images de chaque sorte."],
            bilan: `De 68 % à 10 % d'accusations injustes, avec le même détecteur. Ce qui a changé, c'est la proportion d'images générées. Quand elles sont <strong>rares</strong>, les fausses alertes dominent.` },
          { titre: "Conseiller le jury", texte: `<p>Le jury du premier concours veut éliminer automatiquement toutes les images signalées. Rédige ton conseil, en cinq à dix lignes. Que risque-t-il ? Que peut-il faire du détecteur ? Quelle règle proposes-tu pour être juste avec les participants ?</p>`,
            redaction: { min: 150,
              criteres: ["Je dis clairement si l'élimination automatique est une bonne idée.", "Je cite au moins deux nombres calculés.", "J'explique pourquoi la proportion d'images générées compte.", "Je propose un usage raisonnable du détecteur.", "Je prévois un moyen pour un participant de se défendre."],
              modele: `<p>Je déconseille l'élimination automatique. Sur 140 images signalées, 95 sont authentiques : 68 % des participants éliminés le seraient à tort. Et 5 images générées passeraient quand même.</p><p>L'annonce de l'entreprise n'est pas mensongère. Mais les images générées sont rares ici : 10 % d'erreurs sur 950 photos authentiques donnent plus d'alertes que 90 % de 50 images générées. Dans un concours où la moitié des images seraient générées, 10 % seulement des images signalées seraient authentiques.</p><p><strong>Ma proposition</strong> : une alerte n'est pas une preuve. Le jury peut l'utiliser pour choisir les images à examiner. Il demande alors au participant le fichier d'origine, d'autres photos prises au même moment, ou une explication. C'est une personne qui décide, après l'avoir écouté.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>L'entreprise propose un réglage plus prudent : il signale 60 % des images générées et 2 % des photos authentiques. Que donne-t-il au premier concours ?</p><p><em>Réponse : 30 images générées et 19 photos authentiques signalées, soit 49 en tout. Il reste environ 39 % d'accusations injustes, et 20 images générées passent au lieu de 5. C'est le choix d'un seuil, comme au chapitre 3.4 : on échange une erreur contre l'autre.</em></p></details>` } }
        ],
        expl: "Un détecteur « fiable à 90 % » peut se tromper dans la plupart de ses accusations, si ce qu'il cherche est rare. Le même raisonnement vaut pour les détecteurs de textes écrits par une IA." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Pour produire une image, un modèle de diffusion…", choix: ["cherche sur Internet une photo qui correspond à la demande.", "part d'une image de bruit et la corrige étape par étape.", "colle des morceaux découpés dans des photos existantes."], bon: 1,
            retours: ["Le modèle fonctionne même sans connexion à un moteur de recherche. D'où part-il ?", "", "Il ne garde pas une réserve de photos à découper : il a des paramètres. Que voyais-tu à la première étape ?"], expl: "La demande écrite oriente chaque correction." },
          { q: "Pendant l'entraînement, on mesure l'erreur du modèle en comparant…", choix: ["le bruit qu'il a estimé et le bruit réellement ajouté.", "son image et la réalité photographiée par des humains.", "le temps qu'il met et le temps mis par un autre modèle."], bon: 0,
            retours: ["", "Personne ne vérifie que la scène a existé. Que connaît-on exactement, puisqu'on l'a fabriqué ?", "La vitesse ne dit pas si l'image est bien corrigée."], expl: "On connaît la bonne réponse, puisque c'est nous qui avons ajouté le bruit." },
          { q: "Une vidéo n'a aucune étiquette d'origine. On peut en conclure…", choix: ["qu'elle est authentique, sinon elle serait étiquetée.", "qu'elle est truquée, sinon elle serait étiquetée.", "rien : l'étiquette a pu être perdue ou n'avoir jamais existé."], bon: 2,
            retours: ["Que devient l'étiquette si quelqu'un filme son écran ?", "La plupart des vraies vidéos n'en ont pas.", ""], expl: "La présence d'une étiquette renseigne ; son absence, non." },
          { q: "Diffuser en ligne la voix imitée d'une personne, sans son accord et sans le signaler, c'est…", choix: ["autorisé si l'on ne gagne pas d'argent avec.", "autorisé si l'on voulait seulement faire rire.", "un délit puni par la loi."], bon: 2,
            retours: ["La loi protège la personne imitée. L'argent gagné change-t-il ce qu'elle subit ?", "Celui qui écoute sait-il que c'est une blague ? Et la personne imitée ?", ""], expl: "Il faut l'accord de la personne, ou que le trucage soit évident ou clairement signalé. Et un contenu signalé peut rester interdit, s'il humilie par exemple." },
          { q: "Quel est le meilleur réflexe devant une image qui te choque ?", choix: ["Zoomer pour chercher un défaut dans les mains.", "Chercher qui d'autre en parle et d'où vient l'image.", "La partager en demandant si elle est vraie."], bon: 1,
            retours: ["Une image générée peut être sans défaut, et une vraie photo en avoir. Où chercher d'autres indices ?", "", "Tu contribues déjà à la diffuser. Que faire avant ?"], expl: "On enquête autour de l'image, avant de la partager." },
          { q: "Un détecteur signale 20 images : 5 sont générées, 15 authentiques. Quelle part de ses alertes est fausse ?", nombre: 75, unite: "%", expl: "15 ÷ 20 = 0,75. Trois alertes sur quatre accusent à tort.",
            retours: { 25: "25 %, c'est la part des alertes justes.", 15: "15, c'est un nombre d'images. Sur combien d'alertes ?", 0.75: "Le calcul est bon : il reste à l'écrire en pourcentage.", 33: "Tu as comparé 5 à 15. Compare plutôt au nombre total d'alertes." }, sinon: "Divise le nombre d'images signalées à tort par le nombre total d'images signalées, puis multiplie par 100.",
            jumelle: { q: "Un détecteur signale 50 textes : 40 sont écrits par une IA, 10 par des élèves. Quelle part de ses alertes est fausse ?", nombre: 20, unite: "%", retours: { 80: "80 %, c'est la part des alertes justes.", 25: "Tu as comparé 10 à 40. Compare au nombre total d'alertes.", 10: "10, c'est un nombre de textes. Sur combien d'alertes ?", 0.2: "Le calcul est bon : il reste à l'écrire en pourcentage." }, sinon: "Divise le nombre de textes d'élèves signalés par le nombre total d'alertes.", expl: "10 ÷ 50 = 0,2. Dix élèves seraient accusés à tort." } },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Modèle de diffusion.</strong> Pendant l'entraînement, on ajoute du bruit à des images et on ajuste les paramètres pour que le modèle retrouve ce bruit. Pour générer, il part de <strong>bruit</strong> seul et le retire étape par étape. La demande écrite l'oriente. L'image obtenue est <strong>plausible</strong> ; elle ne montre pas un événement réel.</p>
<p><strong>Hypertrucage.</strong> Image, voix ou vidéo qui imite une personne réelle. Sans son accord, et si le trucage n'est ni évident ni clairement signalé, le diffuser est un délit. En cas de problème : ne pas partager, garder des preuves, en parler à un adulte, appeler le <strong>3018</strong>.</p>
<p><strong>Vérifier.</strong> S'arrêter ; qui publie ? d'où vient l'image ? qui d'autre en parle ? Une vraie photo sortie de son contexte trompe aussi. Reconnaître une voix ou un visage ne prouve plus rien.</p>
<p><strong>Étiquettes et détecteurs.</strong> L'absence d'<strong>étiquette</strong> ou de <strong>filigrane</strong> ne prouve rien. Quand les images générées sont rares, la plupart des alertes d'un <strong>détecteur</strong> peuvent être fausses : une alerte n'est pas une preuve.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>expliquer comment une image est générée à partir du bruit</li><li>dire ce qu'est un hypertrucage et ce que la loi interdit</li><li>vérifier une publication avec quatre questions</li><li>calculer la part de fausses alertes d'un détecteur</li><li>dire vers qui me tourner si je suis visé</li></ul>` },
    ]
  },
  ]
},
{
  id: "p5", titre: "Que faut-il pour traiter, transmettre et stocker les données, et à quel coût pour l'environnement ?", sous: "Réseaux et centres de données ; copies et souveraineté ; cybersécurité ; impacts et sobriété",
  chapitres: [
  {
    id: "c5.1", num: "5.1", titre: "Le voyage d'une donnée", resume: "Réseaux, routeurs, serveurs, centres de données ; copies ; cycle de vie d'une donnée",
    etapes: [
      { t: "qcm", titre: "Une photo, combien de copies ?", q: "Tu envoies une photo dans un groupe de messagerie de 5 personnes (toi compris). Combien de copies de cette photo existent au moins, une fois que tout le monde l'a reçue ?",
        choix: ["1", "2", "5", "6"], bon: 3,
            retours: ["Chacun la voit sur son propre téléphone.", "Pense aux quatre autres membres du groupe.", "Tu as compté les téléphones. Par où la photo est-elle passée ?", ""],
        expl: "Une sur ton téléphone, une sur le serveur de la messagerie, une sur le téléphone de chacun des 4 destinataires : déjà 6, sans compter les sauvegardes automatiques de chaque téléphone et les copies techniques du serveur." },
      { t: "lecon", titre: "Les infrastructures",
        texte: `<p>Le « nuage » (<em>cloud</em>) n'a rien d'immatériel. Une donnée envoyée depuis un téléphone voyage dans des <strong>infrastructures</strong> bien réelles :</p>
<ol class="phases"><li><strong>Terminal</strong> le téléphone ou l'ordinateur, qui produit et affiche les données</li><li><strong>Accès</strong> la box et le Wi-Fi, ou l'antenne du réseau mobile</li><li><strong>Réseau</strong> des câbles, souvent en fibre optique, y compris des câbles sous-marins entre continents, reliés par des <strong>routeurs</strong> qui orientent les données</li><li><strong>Serveur</strong> un ordinateur qui stocke les données et répond aux demandes, rangé avec beaucoup d'autres, parfois des milliers, dans un <strong>centre de données</strong></li></ol>
<p>Des réseaux du monde entier sont ainsi reliés entre eux : c'est <strong>Internet</strong>, le « réseau de réseaux ».</p>
<p>Les données ne voyagent pas d'un bloc : elles sont découpées en <strong>paquets</strong>, qui portent l'<strong>adresse IP</strong> de leur destinataire. Chaque routeur envoie chaque paquet vers le routeur suivant, jusqu'à destination, où les paquets sont réassemblés.</p>
<p>Le <strong>cloud</strong> désigne le fait d'utiliser des serveurs distants, ceux d'un fournisseur, pour stocker ses données ou faire tourner des logiciels.</p>` },
      { t: "ordre", texte: true, titre: "Le trajet d'un message", q: "Range dans l'ordre le trajet d'un message envoyé depuis ton téléphone à un ami, via une messagerie.",
        lignes: ["Le téléphone découpe le message en paquets.", "Les paquets passent par l'antenne du réseau mobile.", "Des routeurs les orientent de proche en proche dans le réseau.", "Le serveur de la messagerie, dans un centre de données, reçoit le message et l'enregistre.", "Le serveur l'envoie au téléphone de ton ami, qui réassemble les paquets."],
        expl: "Même pour un ami assis à côté de toi, le message passe en général par le serveur de la messagerie, parfois sur un autre continent." },
      { t: "tri", titre: "Qui fait quoi ?", q: "Associe chaque élément à son rôle.", categories: ["Transporter les données", "Stocker et traiter les données à distance", "Servir de terminal à l'utilisateur"],
        items: [
          { txt: "Un câble sous-marin en fibre optique.", cat: 0, expl: "Il relie les continents.", retour: "Garde-t-il les données, ou les fait-il passer ?" },
          { txt: "Un routeur.", cat: 0, expl: "Il oriente les paquets.", retour: "Garde-t-il les messages, ou les envoie-t-il plus loin ?" },
          { txt: "Un serveur dans un centre de données.", cat: 1, expl: "Il stocke et répond aux demandes.", retour: "L'utilisateur le voit-il ? Que fait-il des données reçues ?" },
          { txt: "Une tablette.", cat: 2, expl: "Un terminal.", retour: "Qui la tient dans ses mains ?" },
          { txt: "Une antenne de réseau mobile.", cat: 0, expl: "Elle relie le téléphone au réseau.", retour: "Les données s'y arrêtent-elles, ou ne font-elles que passer ?" },
          { txt: "Un ordinateur portable.", cat: 2, expl: "Un terminal.", retour: "C'est lui qui produit et affiche les données. Où se trouve-t-il : chez toi, ou à distance ?" },
        ] },
      { t: "lecon", titre: "Les copies d'une donnée",
        texte: `<p>Une donnée est presque toujours <strong>copiée</strong>, et souvent sans qu'on le sache :</p>
<ul><li><strong>en transit</strong> : des copies temporaires sont faites dans les routeurs et les serveurs qu'elle traverse ;</li><li>par <strong>réplication</strong> : les fournisseurs gardent chaque donnée sur plusieurs serveurs, parfois dans plusieurs centres de données, pour ne pas la perdre si une machine tombe en panne ;</li><li>par <strong>sauvegarde</strong> : téléphones et applications font des copies automatiques vers le cloud ;</li><li>par les <strong>autres</strong> : un destinataire peut enregistrer, transférer, faire une capture d'écran.</li></ul>
<aside class="retenir">Supprimer une donnée de son téléphone ne la supprime pas partout. Une fois partagée, on ne contrôle plus toutes ses copies.</aside>` },
      { t: "predire", titre: "Compter les copies",
        code: `copies = 1                # sur ton téléphone
copies = copies + 1       # sur le serveur de la messagerie
groupe = ["Ana", "Bilal", "Chloé", "Dylan"]
for ami in groupe:
    copies = copies + 1   # sur le téléphone de chaque ami
sauvegardes = 0
for ami in groupe:
    if ami != "Dylan":
        sauvegardes = sauvegardes + 1
print(copies, copies + sauvegardes)`,
        attendu: "6 9",
        expl: "1 + 1 + 4 = 6 copies ; trois amis ont une sauvegarde automatique : 6 + 3 = 9." },
      { t: "lecon", titre: "Le cycle de vie d'une donnée",
        texte: `<ol class="phases"><li><strong>Création</strong> une photo est prise, un formulaire rempli, une trace enregistrée</li><li><strong>Transmission</strong> elle voyage dans le réseau</li><li><strong>Stockage</strong> elle est enregistrée sur un ou plusieurs serveurs, et copiée</li><li><strong>Traitement</strong> elle est affichée, analysée, ou employée pour recommander des contenus ou ajuster les paramètres d'un système d'IA</li><li><strong>Archivage</strong> elle est conservée, moins accessible, pendant une durée fixée</li><li><strong>Suppression</strong> elle est effacée, en principe avec toutes ses copies</li></ol>
<p>Le RGPD impose une <strong>durée de conservation</strong> limitée pour les données personnelles : une organisation ne peut pas les garder indéfiniment sans raison.</p>` },
      { t: "quiz", numero: 9, titre: "À l'échelle d'un centre de données", intro: "Estime les tailles en ordre de grandeur. Rappel : 1 To = 1 000 Go = 1 000 000 Mo.",
        questions: [
          { q: "Les 1 000 élèves d'un lycée déposent chacun 200 photos de 5 Mo sur un service en ligne. Quelle place faut-il, en téraoctets ?", nombre: 1, unite: "To",
            retours: { 1000: "1 000, c'est en gigaoctets. Convertis en téraoctets.", 1000000: "1 000 000, c'est en mégaoctets. Convertis en téraoctets.", 200: "Calcule d'abord la place pour un élève, en Mo, puis pour les 1 000." }, sinon: "Calcule d'abord la place pour un élève : 200 photos de 5 Mo. Puis multiplie par 1 000 et convertis.", expl: "200 × 5 = 1 000 Mo, soit 1 Go par élève ; 1 000 élèves : 1 000 Go, donc 1 To." },
          { q: "Le service garde trois exemplaires de chaque photo, sur des serveurs différents. Quelle place faut-il en tout ?", nombre: 3, unite: "To",
            retours: { 1: "C'est la place d'un seul exemplaire.", 4: "Trois exemplaires en tout, pas trois en plus du premier.", 2: "Trois exemplaires en tout : l'original compte." }, sinon: "Reprends la place d'un exemplaire, et compte les exemplaires.", expl: "C'est la réplication : 3 × 1 To." },
          { q: "Une plateforme reçoit chaque jour 10 millions de vidéos de 50 Mo (nombres inventés). Combien de données par jour, en téraoctets ?", nombre: 500, unite: "To",
            retours: { 500000000: "C'est en mégaoctets. 1 To = 1 000 000 Mo.", 500000: "C'est en gigaoctets. 1 To = 1 000 Go.", 50: "Vérifie les zéros : 10 millions, c'est 10 000 000.", 5: "Vérifie les zéros : 10 millions, c'est 10 000 000." }, sinon: "Multiplie 10 000 000 par 50 Mo, puis divise par 1 000 000 pour passer en To.", expl: "10 000 000 × 50 = 500 000 000 Mo, soit 500 To." },
          { q: "Combien de disques de 20 To faut-il ajouter chaque jour pour les garder, sans compter les copies ?", nombre: 25,
            retours: { 10000: "Tu as multiplié. Combien de fois 20 To dans 500 To ?", 2.5: "Vérifie les zéros : 500 To chaque jour.", 250: "Vérifie les zéros : 500 ÷ 20." }, sinon: "Combien de fois 20 To dans la quantité reçue chaque jour ?", expl: "500 ÷ 20 = 25 disques par jour : voilà pourquoi les centres de données s'agrandissent." }
        ] },
      { t: "probleme", numero: 10, titre: "Le camion ou la fibre ?",
        texte: `<p>Un observatoire a enregistré <strong>100 To</strong> d'images du ciel. Il veut les confier à un centre de données situé à 500 km. Deux solutions :</p><ul><li>les envoyer par la <strong>fibre</strong>, qui transporte 125 Mo par seconde ;</li><li>les copier sur <strong>5 disques de 20 To</strong> et les envoyer en <strong>camion</strong>.</li></ul><p>« En camion ? En 2027 ? » s'étonne la directrice. Rappel : 1 To = 1 000 000 Mo.</p>`,
        parties: [
          { titre: "Par la fibre", texte: `<p>Combien de secondes faut-il à la fibre pour transporter chacun de ces envois ?</p>`,
            colonnes: ["Secondes"], tol: [0.0001], lignes: [{ nom: "Photo de 5 Mo", v: [0.04] }, { nom: "Film de 2 000 Mo", v: [16] }, { nom: "Les 100 To", v: [800000] }],
            retour: (v, nom, a) => nom[0] === "P" && v[0] === 25 ? "tu as divisé dans l'autre sens. La fibre transporte 125 Mo en une seconde : il lui faut moins d'une seconde." : nom[0] === "L" && v[0] < 800000 ? "convertis d'abord 100 To en mégaoctets." : "divise la taille, en Mo, par 125.",
            indices: ["100 To = 100 000 000 Mo."],
            bilan: `Une photo part en un clin d'œil. Mais 800 000 secondes, cela fait combien de jours ?` },
          { titre: "En jours", texte: `<p>Convertis la durée de l'envoi des 100 To par la fibre. Arrondis à l'unité pour les heures, au dixième pour les jours.</p>`,
            colonnes: ["Durée"], tol: [0.35], lignes: [{ nom: "En heures", v: [222] }, { nom: "En jours", v: [9.3] }],
            retour: (v, nom, a) => nom === "En heures" ? "une heure compte 3 600 secondes." : "divise le nombre d'heures par 24.",
            indices: ["800 000 ÷ 3 600."],
            bilan: `Plus de neuf jours, sans interruption, en occupant toute la fibre de l'observatoire.` },
          { titre: "En camion", texte: `<p>Un disque s'écrit et se lit à 250 Mo par seconde. Les 5 disques sont copiés <strong>en même temps</strong>. Le trajet dure 6 heures. À l'arrivée, il faut relire les disques, ce qui prend autant de temps que la copie. Arrondis à l'heure.</p>`,
            colonnes: ["Heures"], tol: [0.5], lignes: [{ nom: "Copier les disques", v: [22] }, { nom: "Tout, du début à la fin", v: [50] }],
            retour: (v, nom, a) => nom[0] === "C" ? (v[0] > 100 ? "les 5 disques sont copiés en même temps : compte la durée pour un seul, de 20 To." : "un disque contient 20 000 000 Mo. Divise par 250, puis convertis en heures.") : v[0] === 28 ? "n'oublie pas de relire les disques à l'arrivée." : "additionne la copie, le trajet et la lecture.",
            indices: ["20 000 000 ÷ 250 = 80 000 secondes."],
            bilan: `50 heures en camion, contre 222 par la fibre : <strong>le camion est plus de quatre fois plus rapide !</strong> Certains fournisseurs de cloud ont réellement proposé ce genre de service, avec des boîtes de disques.` },
          { titre: "Conseiller la directrice", texte: `<p>Rédige un conseil pour la directrice, en cinq à dix lignes. Quelle solution choisir pour les 100 To ? Et pour les quelques photos envoyées chaque jour ? Quelles précautions prendre avec les disques ?</p>`,
            redaction: { min: 150,
              criteres: ["Je compare les deux solutions avec des nombres.", "J'explique pourquoi la réponse change selon la quantité de données.", "Je propose au moins deux précautions pour les disques.", "Je dis ce que deviennent les copies."],
              modele: `<p>Pour les 100 To, je conseille le camion : environ 50 heures, contre plus de 9 jours par la fibre. Le camion roule lentement, mais il transporte énormément de données à la fois.</p><p>Pour quelques photos par jour, c'est l'inverse. La fibre envoie une photo de 5 Mo en 0,04 seconde ; le camion mettrait au moins 6 heures. Il faut donc distinguer deux choses : le temps d'attente avant l'arrivée des premières données, et la quantité transportée par seconde.</p><p><strong>Les précautions</strong> : chiffrer les disques, pour qu'un voleur ne puisse rien lire ; garder les images à l'observatoire jusqu'à ce que le centre de données ait vérifié sa copie ; effacer ensuite les disques, car ils contiennent une copie de plus.</p><p>Ce cas montre que le « cloud » est bien réel : des disques, des câbles, et parfois un camion.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>Quelle quantité de données la fibre transporte-t-elle pendant les 50 heures du camion ? À partir de quelle quantité ce camion devient-il plus rapide ?</p><p><em>Réponse : 50 × 3 600 × 125 = 22 500 000 Mo, soit 22,5 To. Au-delà de 22,5 To environ, ce camion arrive avant la fibre, à condition d'avoir assez de disques.</em></p></details>` } }
        ],
        expl: "Une donnée est toujours enregistrée sur un support matériel. Le meilleur trajet dépend de la quantité à transporter et du délai acceptable." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Un routeur sert à…", choix: ["stocker les photos envoyées dans un groupe.", "orienter les paquets vers leur destination.", "afficher les pages web sur le téléphone.", "chiffrer les mots de passe des comptes."], bon: 1,
            retours: ["Cela, c'est le rôle d'un serveur.", "", "C'est le terminal qui affiche.", "Un routeur regarde l'adresse des paquets. Pour quoi faire ?"], expl: "De proche en proche." },
          { q: "Le cloud, c'est…", choix: ["un stockage sans aucun matériel.", "l'utilisation de serveurs distants.", "un câble qui relie les continents.", "un réseau Wi-Fi ouvert à tous."], bon: 1,
            retours: ["Le mot « nuage » est trompeur. Où sont les données ?", "", "Le câble transporte les données, il ne les garde pas.", "Le Wi-Fi donne accès au réseau, c'est tout."], expl: "Des machines bien réelles, dans des centres de données." },
          { q: "La réplication d'une donnée sert à…", choix: ["la rendre plus légère avant de l'envoyer.", "ne pas la perdre si un serveur tombe en panne.", "la rendre publique sur plusieurs sites.", "la supprimer de tous les serveurs à la fois."], bon: 1,
            retours: ["Copier ne rend pas plus léger.", "", "Les copies restent chez le fournisseur.", "C'est le contraire : il y a davantage de copies à supprimer."], expl: "Plusieurs copies sur plusieurs serveurs." },
          { q: "Après avoir supprimé une photo partagée de ton téléphone…", choix: ["elle disparaît partout.", "des copies peuvent subsister ailleurs.", "elle disparaît au bout d'une heure.", "elle est envoyée à la CNIL."], bon: 1,
            retours: ["Ton téléphone peut-il effacer ce qui est sur celui d'un ami ?", "", "Rien n'efface automatiquement les copies des autres.", "La CNIL ne reçoit pas les photos."],
            jumelle: { q: "Léo supprime de son ordinateur un texte qu'il avait envoyé par courriel à son professeur. Le texte existe-t-il encore ailleurs ?", choix: ["Oui, au moins dans la messagerie du professeur.", "Non : l'original est effacé, donc les copies aussi.", "Non, sauf s'il était imprimé."], bon: 0, retours: ["", "Une copie dépend-elle encore de l'original ?", "Le courriel envoyé contient déjà une copie."], expl: "Le message envoyé, le serveur de messagerie et le message reçu en gardent chacun une copie." }, expl: "Serveurs, destinataires, sauvegardes." },
          { q: "Sur Internet, les données voyagent…", choix: ["d'un seul bloc.", "découpées en paquets.", "uniquement par satellite.", "sous forme de papier."], bon: 1,
            retours: ["Relis le trajet d'un message : que fait le téléphone en premier ?", "", "Les satellites existent, mais la plupart des données passent par des câbles.", "Des impulsions de lumière ou d'électricité, plutôt."], expl: "Réassemblés à l'arrivée." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Infrastructures.</strong> Terminaux, accès (box, antennes), réseau (câbles, fibre, câbles sous-marins, <strong>routeurs</strong>), <strong>serveurs</strong> rangés dans des <strong>centres de données</strong>. Le <strong>cloud</strong> : des serveurs distants.</p>
<p><strong>Paquets.</strong> Sur Internet, le « réseau de réseaux », les données sont découpées en paquets, munis de l'adresse IP du destinataire.</p>
<p><strong>Copies.</strong> En transit, par réplication, par sauvegarde, par les destinataires : une donnée partagée échappe à son auteur.</p>
<p><strong>Cycle de vie.</strong> Création, transmission, stockage, traitement, archivage, suppression.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>décrire le trajet d'une donnée</li><li>dire le rôle d'un routeur, d'un serveur, d'un centre de données</li><li>compter les copies d'une donnée partagée</li><li>citer les étapes du cycle de vie d'une donnée</li></ul>` },
    ]
  },
  {
    id: "c5.2", num: "5.2", titre: "Où sont mes données ?", resume: "Stockage local ou distant, droit applicable, souveraineté numérique",
    etapes: [
      { t: "lecon", titre: "Local ou distant",
        texte: `<p>Une donnée peut être stockée :</p>
<ul><li><strong>en local</strong> : sur le terminal lui-même ou sur une clé USB, un disque. On la contrôle, mais on la perd si l'appareil casse ou est volé ;</li><li><strong>à distance</strong> : sur les serveurs d'un fournisseur (cloud). Elle est accessible partout et répliquée, mais elle dépend du fournisseur, de son pays et de ses règles.</li></ul>
<p>Selon une estimation de l'ADEME et de l'Arcep, plus de la moitié des usages numériques des Français (environ 53 % en 2022) reposent sur des centres de données situés <strong>à l'étranger</strong>.</p>` },
      { t: "lecon", titre: "Quel droit s'applique ?",
        texte: `<p>Le droit applicable dépend surtout du <strong>lieu d'hébergement</strong> et de l'<strong>organisation</strong> qui contrôle les données. Le pays des utilisateurs compte aussi.</p>
<ul><li>Le <strong>RGPD</strong> s'applique aux organisations de l'Union européenne, et aussi aux organisations étrangères qui proposent leurs services à des personnes situées dans l'Union ou qui suivent leur comportement. Un transfert de données personnelles hors de l'Union n'est permis que vers des pays qui offrent une protection jugée suffisante, ou avec des garanties.</li><li>Certaines lois étrangères ont une portée hors de leurs frontières. Aux États-Unis, le <strong>CLOUD Act</strong> (2018) permet aux autorités, pour une enquête, d'exiger d'une entreprise américaine les données qu'elle détient, même si elles sont stockées dans un centre de données en Europe.</li></ul>
<p>La <strong>souveraineté numérique</strong> est la capacité d'un État, d'une organisation ou d'une personne à décider des règles qui s'appliquent à ses données. Sinon, on parle de <strong>dépendance</strong>.</p>
<p>Pour ta culture (CLOUD Act et SecNumCloud ne sont pas exigibles) : l'ANSSI, l'agence française de cybersécurité, accorde la qualification <strong>SecNumCloud</strong> à des offres de cloud très sûres et protégées contre les lois étrangères. Depuis 2026, l'État doit en principe choisir une offre de ce niveau quand il confie ses données les plus sensibles à un fournisseur privé.</p>` },
      { t: "quiz", titre: "Trois services, trois situations",
        intro: "Une association de lycéens compare trois services de stockage (inventés) pour les fiches d'inscription de ses membres.",
        doc: `<table class="donnees large"><thead><tr><th>Service</th><th>Siège de l'entreprise</th><th>Lieu des serveurs</th></tr></thead><tbody><tr><td>Nuagix</td><td>États-Unis</td><td>Irlande (Union européenne)</td></tr><tr><td>Stockr</td><td>France</td><td>France</td></tr><tr><td>Datapol</td><td>pays hors de l'Union européenne, sans protection jugée suffisante</td><td>ce même pays</td></tr></tbody></table>`,
        questions: [
          { q: "Le RGPD s'applique-t-il à Nuagix pour les données de ces lycéens ?", choix: ["Non, car l'entreprise est américaine, pas européenne.", "Oui : elle propose son service à des personnes de l'Union.", "Seulement pour les lycéens majeurs de l'association."], bon: 1,
            retours: ["Le pays de l'entreprise ne suffit pas à décider. À qui propose-t-elle son service ?", "", "Le RGPD protège aussi les mineurs."], expl: "Le RGPD s'applique quel que soit le pays de l'entreprise." },
          { q: "Les autorités américaines peuvent-elles exiger ces données de Nuagix ?", choix: ["Non, car les données sont stockées en Irlande.", "Oui, pour une enquête, même si elles sont en Irlande.", "Seulement avec l'accord écrit de chaque lycéen."], bon: 1,
            retours: ["Le lieu des serveurs compte, mais aussi l'organisation. De quel pays est Nuagix ?", "", "Une enquête ne demande pas l'accord des personnes."], expl: "Le CLOUD Act vise les entreprises américaines, où que soient leurs serveurs : c'est un enjeu de souveraineté." },
          { q: "L'association peut-elle stocker ces fiches chez Datapol ?", choix: ["Oui, comme chez tout autre fournisseur.", "Non, sauf avec des garanties particulières.", "Oui, si les fiches sont enregistrées en PDF."], bon: 1,
            retours: ["Compare la dernière ligne du tableau avec les deux autres.", "", "Le format du fichier ne change rien au droit."], expl: "C'est un transfert hors de l'Union, vers un pays sans protection jugée suffisante : le RGPD l'encadre." },
          { q: "Quel service offre le plus de maîtrise sur le droit applicable ?", choix: ["Nuagix", "Stockr", "Datapol"], bon: 1,
            retours: ["Les serveurs sont dans l'Union. Et le siège ?", "", "Le siège et les serveurs sont hors de l'Union."], expl: "Entreprise et serveurs en France : c'est en principe le droit français et européen qui s'applique." },
        ] },
      { t: "tri", titre: "Souveraineté ou dépendance ?", q: "Chaque choix renforce-t-il la souveraineté numérique, ou crée-t-il une dépendance ?", categories: ["Renforce la souveraineté", "Crée une dépendance"],
        items: [
          { txt: "Un ministère stocke ses données sensibles dans une offre qualifiée SecNumCloud.", cat: 0, expl: "Exigences de sécurité et protection contre les lois étrangères.", retour: "Qui décide des règles appliquées à ces données ?" },
          { txt: "Toutes les écoles d'un pays utilisent le logiciel d'une seule entreprise étrangère, dans un format propriétaire.", cat: 1, expl: "Changer de fournisseur devient très difficile.", retour: "Que se passerait-il si cette entreprise doublait ses prix ?" },
          { txt: "Une région utilise des logiciels libres et des formats ouverts.", cat: 0, expl: "Elle peut changer de prestataire sans perdre ses données.", retour: "Peut-elle relire ses fichiers avec un autre logiciel ?" },
          { txt: "Un hôpital confie ses dossiers à un fournisseur soumis à une loi étrangère à portée extraterritoriale.", cat: 1, expl: "Des autorités étrangères pourraient exiger ces dossiers.", retour: "L'hôpital décide-t-il seul de qui peut lire les dossiers ?" },
        ] },
      { t: "probleme", numero: 6, titre: "Le service le moins cher",
        texte: `<p>Une ville choisit un service pour ses documents. Elle en crée <strong>10 000 par an</strong>. Deux offres (entreprises et prix inventés) :</p>`,
        doc: `<table class="donnees etroit"><thead><tr><th></th><th>Facilo</th><th>Ouvrio</th></tr></thead><tbody><tr><th>Prix par an</th><td>1 000 €</td><td>1 800 €</td></tr><tr><th>Siège</th><td>hors de l'Union</td><td>France</td></tr><tr><th>Serveurs</th><td>Allemagne</td><td>France</td></tr><tr><th>Format</th><td>propriétaire</td><td>ouvert</td></tr><tr><th>Pour partir</th><td>0,50 € par document à convertir</td><td>0 €</td></tr></tbody></table>`,
        parties: [
          { titre: "Les trois premières années", texte: `<p>Combien coûte chaque offre pour trois ans ?</p>`,
            colonnes: ["Coût (€)"], lignes: [{ nom: "Facilo", v: [3000] }, { nom: "Ouvrio", v: [5400] }],
            retour: (v, nom, a) => v[0] === a[0] / 3 ? "c'est le prix d'une seule année." : "multiplie le prix d'une année par trois. On ne parle pas encore de partir.",
            indices: ["Facilo : 3 × 1 000 €."],
            bilan: `Facilo fait économiser 2 400 €. La ville signe avec Facilo.` },
          { titre: "Le prix augmente", texte: `<p>Au bout de trois ans, Facilo passe à <strong>2 500 € par an</strong>, plus cher qu'Ouvrio, dont le prix n'a pas changé. La ville veut partir : il faut d'abord convertir tous ses documents. Compare le coût de l'année suivante.</p>`,
            colonnes: ["Coût (€)"], lignes: [{ nom: "Convertir les documents", v: [15000] }, { nom: "Partir : l'année en tout", v: [16800] }, { nom: "Rester : l'année en tout", v: [2500] }],
            retour: (v, nom, a) => nom[0] === "C" ? (v[0] === 5000 ? "c'est pour les documents d'une seule année." : "compte les documents créés en trois ans, puis multiplie par 0,50 €.") : nom[0] === "P" ? "ajoute la conversion et une année chez Ouvrio." : "si elle reste, la ville paie seulement le nouveau prix de Facilo.",
            indices: ["En trois ans, la ville a créé 30 000 documents."],
            bilan: `Partir coûte presque sept fois plus que rester. La ville reste, à regret. Facilo le savait.` },
          { titre: "Huit ans plus tard", texte: `<p>La ville reste encore cinq ans, à 2 500 € par an. Fais le bilan des <strong>huit années</strong>. Combien coûterait maintenant la conversion de tous les documents ?</p>`,
            colonnes: ["Coût (€)"], lignes: [{ nom: "Facilo, 8 ans", v: [15500] }, { nom: "Ouvrio, 8 ans", v: [14400] }, { nom: "Convertir, pour partir", v: [40000] }],
            retour: (v, nom, a) => nom[0] === "F" ? (v[0] === 20000 ? "les trois premières années ont coûté 1 000 € chacune." : "trois années à 1 000 €, puis cinq à 2 500 €.") : nom[0] === "O" ? "huit années à 1 800 €." : "compte les documents créés en huit ans.",
            indices: ["Facilo : 3 × 1 000 + 5 × 2 500."],
            bilan: `Le service « le moins cher » a coûté plus cher. Et plus la ville attend, plus il lui est difficile de partir : 5 000 € de plus chaque année.` },
          { titre: "Conseiller une autre ville", texte: `<p>Une ville voisine hésite entre les deux mêmes offres. Rédige ton conseil, en cinq à dix lignes. Pense au coût, à la <strong>dépendance</strong> et au <strong>droit applicable</strong>.</p>`,
            redaction: { min: 150,
              criteres: ["Je cite au moins deux coûts calculés.", "J'explique ce qui rend le départ difficile.", "Je dis quel droit peut s'appliquer à chaque offre.", "J'emploie correctement « dépendance » ou « souveraineté ».", "Je conseille une question à poser avant de signer."],
              modele: `<p>Ne regardez pas seulement le prix de la première année. Facilo paraît moins cher : 3 000 € pour trois ans, contre 5 400 €. Mais la ville voisine a payé 15 500 € en huit ans, au lieu de 14 400 €. Elle ne peut presque plus partir : la conversion coûterait 40 000 €.</p><p>C'est une <strong>dépendance</strong>. Avec un format propriétaire, le fournisseur peut augmenter ses prix, car ses clients sont retenus par leurs propres documents.</p><p>Le droit compte aussi. Les serveurs de Facilo sont en Allemagne : le droit européen s'applique. Mais son siège est hors de l'Union : un autre droit peut s'y ajouter. Avec Ouvrio, siège et serveurs sont en France.</p><p><strong>Je conseille Ouvrio.</strong> Dans tous les cas, posez cette question avant de signer : « Comment récupérer nos documents, dans quel format, et à quel prix ? » Pouvoir partir, c'est garder sa <strong>souveraineté</strong>.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>Au moment de signer avec Facilo, la ville aurait pu exiger une clause : « Les documents sont rendus gratuitement dans un format ouvert. » Qu'aurait-elle changé la quatrième année ?</p><p><em>Réponse : partir aurait coûté 1 800 € au lieu de 16 800 €, donc moins que rester (2 500 €). La ville serait partie. Facilo, le sachant, n'aurait peut-être pas augmenté son prix.</em></p></details>` } }
        ],
        expl: "La dépendance se mesure au coût du départ. Formats ouverts et conditions de sortie se choisissent avant de signer, pas après." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Le RGPD s'applique-t-il à une entreprise américaine qui propose son service à des lycéens en France ?", choix: ["Oui.", "Non.", "Seulement si ses serveurs sont en France."], bon: 0,
            retours: ["", "Le règlement protège des personnes. Où se trouvent-elles ?", "Ce n'est pas le lieu des serveurs qui décide ici, mais celui des personnes."], expl: "Il protège les personnes situées dans l'Union." },
          { q: "La souveraineté numérique, c'est…", choix: ["l'interdiction d'utiliser des sites étrangers dans un pays.", "la capacité à décider des règles appliquées à ses données.", "l'obligation de n'utiliser que des logiciels payants.", "le fait d'avoir le réseau le plus rapide du monde."], bon: 1,
            retours: ["On peut utiliser un service étranger en l'ayant choisi, et en pouvant le quitter.", "", "Le prix ne dit pas qui décide. Beaucoup de logiciels libres sont gratuits.", "La vitesse ne dit pas qui fixe les règles."], expl: "Elle concerne un État, une organisation ou une personne." },
          { q: "Une entreprise américaine stocke tes données en Irlande. Quel droit peut s'y appliquer ?", choix: ["Aucun, car elles sont dans le cloud.", "Le droit européen et le droit américain.", "Seulement le droit américain.", "Seulement le droit irlandais et européen."], bon: 1,
            retours: ["Le cloud, ce sont des machines dans un pays, et un pays a des lois.", "", "L'Irlande est dans l'Union européenne.", "Tu as pensé au lieu. Pense aussi à l'organisation."],
            jumelle: { q: "Une entreprise japonaise garde les données de ses clients français dans un centre de données en Allemagne. Quels droits peuvent s'y appliquer ?", choix: ["Le droit européen et le droit japonais.", "Le droit japonais seulement.", "Aucun des deux : les clients sont en France."], bon: 0, retours: ["", "Les serveurs sont en Allemagne. Que compte aussi le lieu d'hébergement ?", "La France et l'Allemagne font partie de l'Union européenne."], expl: "Deux questions à poser : où sont les données, et quelle organisation les contrôle ?" }, expl: "Le droit dépend du lieu d'hébergement et de l'organisation qui contrôle les données." },
          { q: "Un stockage local…", choix: ["est accessible depuis n'importe quel appareil.", "se contrôle, mais se perd si l'appareil casse.", "est toujours chiffré par le fabricant.", "n'existe plus depuis l'arrivée du cloud."], bon: 1,
            retours: ["Cela, c'est l'avantage du stockage à distance.", "", "Pas toujours : il faut le vérifier dans les réglages.", "Chaque téléphone et chaque clé USB en est un."], expl: "D'où l'intérêt de sauvegardes." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Stockage.</strong> En local (contrôle, mais risque de perte) ou à distance dans le cloud (accessible, répliqué, mais dépendant du fournisseur et de son pays). Plus de la moitié des usages des Français reposent sur des centres de données à l'étranger.</p>
<p><strong>Droit applicable.</strong> Il dépend du lieu d'hébergement et de l'organisation qui contrôle les données. Le <strong>RGPD</strong> protège les personnes situées dans l'Union, même quand une entreprise étrangère leur propose un service, et encadre les transferts hors de l'Union. Des lois étrangères peuvent s'appliquer hors de leurs frontières (exemple non exigible : le CLOUD Act américain).</p>
<p><strong>Souveraineté numérique.</strong> Pouvoir décider des règles qui s'appliquent à ses données. Logiciels libres, formats ouverts et hébergement dans l'Union la renforcent ; un fournisseur unique crée une <strong>dépendance</strong>.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>comparer stockage local et stockage distant</li><li>dire quel droit peut s'appliquer à une donnée</li><li>expliquer ce qu'est la souveraineté numérique</li></ul>` },
    ]
  },
  {
    id: "c5.3", num: "5.3", titre: "Protéger ses données", resume: "Sauvegarde, chiffrement, mots de passe, authentification à deux facteurs, hameçonnage",
    etapes: [
      { t: "qcm", titre: "Le SMS du colis", q: "Tu reçois ce SMS : « Votre colis est bloqué. Réglez 1,99 € de frais sous 24 h : colis-suivi-livraison.example ». Que fais-tu ?",
        choix: ["Je clique tout de suite, pour ne pas perdre le colis.", "Je vérifie sur le site du transporteur, en tapant son adresse.", "Je réponds au SMS pour demander des précisions.", "Je le transfère à mes amis pour les prévenir, avec le lien."], bon: 1,
            retours: ["Le message te presse. Pourquoi, à ton avis ?", "", "Répondre montre à l'escroc que ton numéro est utilisé.", "Avec le lien, un ami peut cliquer à son tour."],
        expl: "Urgence, petite somme, lien vers un site inconnu : ce sont les signes d'un hameçonnage. On ne clique pas : le but est de récupérer tes coordonnées bancaires. On peut le signaler en le transférant au 33700." },
      { t: "lecon", titre: "Les menaces et les parades",
        texte: `<p>La <strong>cybersécurité</strong> désigne l'ensemble des moyens qui protègent les données et les systèmes contre la perte, le vol et la malveillance.</p>
<table class="donnees large"><thead><tr><th>Menace</th><th>Parade</th></tr></thead><tbody>
<tr><td>Panne, perte, vol de l'appareil, <strong>rançongiciel</strong> (logiciel qui bloque les fichiers et exige une rançon)</td><td><strong>Sauvegarde</strong> : règle 3-2-1 : 3 copies, sur 2 supports différents, dont 1 hors du lieu habituel</td></tr>
<tr><td>Vol de l'appareil pour lire ses données</td><td><strong>Chiffrement des données stockées</strong> : elles sont transformées pour être illisibles sans la clé</td></tr>
<tr><td>Interception des données pendant leur voyage</td><td><strong>Chiffrement des flux</strong> : « https » (parfois avec un cadenas) dans le navigateur indique une connexion chiffrée ; le <strong>chiffrement de bout en bout</strong> rend les messages illisibles même pour le serveur de la messagerie</td></tr>
<tr><td>Mot de passe deviné ou volé</td><td>Mots de passe <strong>longs</strong>, <strong>différents</strong> pour chaque compte, un gestionnaire de mots de passe, et l'<strong>authentification à deux facteurs</strong> (ou double authentification) : un second élément (code reçu, application, clé) est demandé en plus du mot de passe</td></tr>
<tr><td><strong>Hameçonnage</strong> : faux message qui imite une banque, un transporteur, l'administration</td><td>Ne pas cliquer, vérifier par un autre moyen, signaler (33700 pour les SMS, cybermalveillance.gouv.fr)</td></tr>
<tr><td>Failles des logiciels</td><td><strong>Mises à jour</strong> régulières</td></tr></tbody></table>` },
      { t: "quiz", titre: "La force d'un mot de passe", widget: "mdp", mdp: { depart: "azerty12" },
        intro: "Teste des exemples (jamais tes vrais mots de passe). Le nombre de combinaisons est n × n × … × n (L facteurs), où n est le nombre de caractères possibles et L la longueur : c'est le même calcul qu'avec les bits de la question 1. On suppose que des mots de passe volés à un site mal protégé sont testés au rythme de 10 milliards par seconde.",
        questions: [
          { q: "Pour « azerty12 », combien de temps pour essayer toutes les combinaisons ?", choix: ["Moins d'une seconde", "Environ 4,7 minutes", "Environ 110 ans"], bon: 1,
            retours: ["Lis la durée affichée par l'outil pour toutes les combinaisons.", "", "Vérifie que tu as bien tapé « azerty12 » : 8 caractères, minuscules et chiffres."], expl: "36 caractères possibles (minuscules et chiffres), 8 caractères : 36⁸ ≈ 2,8 × 10¹² combinaisons. Et comme il commence par « azerty », il serait trouvé bien plus vite encore." },
          { q: "Tape « hxqvmoktzubra » (13 minuscules au hasard), puis « Rv2!xQ# » (7 caractères variés). Lequel résiste le plus longtemps ?", choix: ["« Rv2!xQ# », grâce aux caractères variés.", "« hxqvmoktzubra », grâce à sa longueur."], bon: 1,
            retours: ["Compare les deux durées affichées par l'outil.", ""], expl: "26¹³ ≈ 2,5 × 10¹⁸ contre 95⁷ ≈ 7 × 10¹³ : ici, la longueur l'emporte. Attention : « motdepassesur » a aussi 13 lettres, mais ce sont des mots courants, vite trouvés avec un dictionnaire." },
          { q: "Ajouter un caractère choisi parmi n possibilités multiplie le nombre de combinaisons par…", choix: ["2", "n", "10"], bon: 1,
            retours: ["Ce serait vrai avec un bit, qui n'a que 2 valeurs.", "", "Ce serait vrai avec un chiffre, de 0 à 9."], expl: "Chaque caractère ajouté apporte un facteur n de plus dans le produit." },
          { q: "Ton mot de passe est très long, mais un site où tu l'utilises se fait voler sa base de données. Qu'est-ce qui protège encore tes autres comptes ?", choix: ["Rien : la longueur ne sert plus.", "Un mot de passe différent par compte.", "Un nouveau téléphone, plus récent."], bon: 1,
            retours: ["La longueur ne protège pas d'un vol. Mais tes autres comptes ont-ils le même mot de passe ?", "", "Le voleur utilise le mot de passe, pas ton téléphone."], expl: "Le mot de passe volé ne sert alors que sur un seul site. Avec l'authentification à deux facteurs, il ne suffit pas seul." },
        ] },
      { t: "code", titre: "Un vérificateur de mot de passe", d: 2,
        caches: ["est_robuste('abcdefghijk1')", "est_robuste('123456789012')", "est_robuste('abcdefghijklmnop')"],
        enonce: `<p>Un site refuse les mots de passe trop faibles. Complète la fonction <code>est_robuste(mdp)</code> : elle doit renvoyer <code>True</code> si le mot de passe a <strong>au moins 12 caractères</strong> et contient <strong>au moins un chiffre</strong>, et <code>False</code> sinon.</p><p><code>len(mdp)</code> donne la longueur ; <code>c in "0123456789"</code> teste si le caractère <code>c</code> est un chiffre.</p><p>Cette règle est un minimum : elle accepte encore « 123456789012 », pourtant très facile à deviner.</p>`,
        depart: `def est_robuste(mdp):
    chiffre = False
    for c in mdp:
        # à compléter : passer chiffre à True si c est un chiffre
        pass
    # à compléter : renvoyer True seulement si les deux conditions sont vraies
    return False

print(est_robuste("azerty12"))
print(est_robuste("lavachesauteaudessus7"))`,
        solution: `def est_robuste(mdp):
    chiffre = False
    for c in mdp:
        if c in "0123456789":
            chiffre = True
    return len(mdp) >= 12 and chiffre

print(est_robuste("azerty12"))
print(est_robuste("lavachesauteaudessus7"))`,
        tests: [{ appels: [["est_robuste('azerty12')", "False"], ["est_robuste('lavachesauteaudessus7')", "True"], ["est_robuste('lavachesauteaudessus')", "False"], ["est_robuste('a1')", "False"]] }],
        indices: ["Dans la boucle : if c in \"0123456789\": puis chiffre = True", "À la fin : return len(mdp) >= 12 and chiffre"] },
      { t: "tri", titre: "Hameçonnage ou message légitime ?", q: "Classe ces messages (tous inventés).", categories: ["Probablement de l'hameçonnage", "Plutôt légitime"],
        items: [
          { txt: "« Votre compte sera fermé dans 2 heures. Confirmez votre mot de passe ici : banque-securite-verif.example »", cat: 0, expl: "Urgence, demande de mot de passe, adresse inconnue : une banque ne demande jamais un mot de passe par message.", retour: "Relis l'adresse et ce qui t'est demandé." },
          { txt: "Une notification dans l'application officielle de ton lycée, que tu as ouverte toi-même.", cat: 1, expl: "Tu es allé toi-même dans l'application officielle.", retour: "Qui a ouvert l'application : toi, ou un lien reçu ?" },
          { txt: "« Félicitations ! Vous avez gagné un téléphone. Payez seulement les frais de port. »", cat: 0, expl: "Trop beau pour être vrai, et un paiement demandé.", retour: "As-tu participé à un jeu ? Que faut-il payer ?" },
          { txt: "« Ton code de connexion est 483 920. Ne le communique à personne. » juste après que tu as saisi ton mot de passe sur un site.", cat: 1, expl: "C'est le second facteur, demandé par ta propre connexion. Sans connexion de ta part, ce serait un signe d'alerte.", retour: "Que venais-tu de faire juste avant de recevoir ce code ?" },
          { txt: "Un message d'un ami : « Regarde, c'est toi sur cette vidéo ?? » avec un lien raccourci, alors qu'il ne t'écrit jamais comme ça.", cat: 0, expl: "Son compte a peut-être été piraté : vérifie auprès de lui autrement.", retour: "Le nom est celui d'un ami. Est-ce vraiment sa façon d'écrire ?" },
        ] },
      { t: "lecon", titre: "Ta production : ton plan de protection",
        texte: `<p>Rédige ton plan de protection personnel, en une page :</p>
<ol><li><strong>Inventaire</strong> : tes appareils et tes trois comptes les plus importants (messagerie, réseau social, ENT…).</li><li><strong>Sauvegarde</strong> : où sont aujourd'hui tes photos et tes documents importants ? Combien de copies, sur quels supports ? Que faudrait-il pour respecter la règle 3-2-1 ?</li><li><strong>Comptes</strong> : sont-ils protégés par des mots de passe différents ? L'authentification à deux facteurs est-elle activée ?</li><li><strong>Mises à jour</strong> : tes appareils se mettent-ils à jour automatiquement ?</li><li><strong>Trois actions</strong> que tu t'engages à faire cette semaine.</li></ol>
<p>N'écris aucun mot de passe dans ce document.</p>`,
        criteres: ["Mes appareils et mes trois comptes importants sont listés.", "J'ai compté mes copies et comparé avec la règle 3-2-1.", "J'ai vérifié la double authentification sur au moins un compte.", "Mes trois actions sont précises et faisables cette semaine.", "Aucun mot de passe n'apparaît."] },
      { t: "tri", numero: 8, titre: "Une menace, une mesure", q: "Quelle mesure protège le mieux contre chaque menace ?",
        categories: ["Sauvegarde", "Chiffrement", "Authentification à deux facteurs"],
        items: [
          { txt: "Le disque de l'ordinateur tombe en panne, avec un dossier à rendre demain.", cat: 0, expl: "Une copie sur un autre support permet de le retrouver.", retour: "Le fichier n'est pas volé, il est perdu. Que faudrait-il avoir ?" },
          { txt: "Un voleur emporte un ordinateur portable et veut lire les documents qu'il contient.", cat: 1, expl: "Sans la clé, les données stockées sont illisibles.", retour: "Le voleur a la machine. Comment l'empêcher de lire ?" },
          { txt: "Quelqu'un a découvert ton mot de passe et essaie de se connecter à ton compte.", cat: 2, expl: "Il lui manque le second élément, par exemple le code reçu sur ton téléphone.", retour: "Il connaît le mot de passe. Que peut-on encore lui demander ?" },
          { txt: "Un rançongiciel bloque tous les fichiers d'une mairie.", cat: 0, expl: "Elle peut les restaurer sans payer, si une copie était débranchée de l'ordinateur.", retour: "La mairie ne peut plus ouvrir ses fichiers. Comment les retrouver sans payer ?" },
          { txt: "Dans un café, quelqu'un intercepte les données qui passent sur le Wi-Fi.", cat: 1, expl: "Avec une connexion chiffrée (https), il ne peut pas les lire.", retour: "Il reçoit les données. Comment faire pour qu'il n'y comprenne rien ?" },
          { txt: "Tu as supprimé par erreur les photos des vacances.", cat: 0, expl: "On les reprend dans la sauvegarde.", retour: "Personne n'a rien volé. D'où peux-tu reprendre ces photos ?" }
        ] },
      { t: "probleme", numero: 9, titre: "Le mot de passe refusé",
        texte: `<p>Un site impose cette règle : « <strong>Au moins 12 caractères, avec une majuscule, un chiffre et un symbole.</strong> »</p><ul><li>Marius propose <strong>Bonjour2026!</strong> Accepté.</li><li>Lina tire au hasard cinq mots dans une liste : <strong>tuile renard violon cactus neige</strong>. Refusé : ni majuscule, ni chiffre, ni symbole.</li></ul><p>Un attaquant connaît les habitudes des gens. Il teste <strong>10 milliards</strong> de mots de passe par seconde, soit 1 suivi de 10 zéros.</p><p>N'utilise jamais ces exemples pour un vrai compte.</p>`,
        parties: [
          { titre: "La recette de Marius", texte: `<p>Beaucoup de gens font comme Marius : un mot courant avec une majuscule, une année, un symbole à la fin. L'attaquant essaie 10 000 mots, 100 années et 10 symboles. Combien de mots de passe cela fait-il ? En combien de secondes les teste-t-il tous ?</p>`,
            colonnes: ["Recette de Marius"], tol: [0.00001], lignes: [{ nom: "Mots de passe", v: [10000000] }, { nom: "Secondes", v: [0.001] }],
            retour: (v, nom, a) => nom[0] === "M" ? (v[0] === 10110 ? "chaque mot peut aller avec chaque année et chaque symbole : multiplie." : "multiplie les trois nombres de possibilités, et compte bien les zéros.") : v[0] === 1000 ? "tu as divisé dans l'autre sens." : "divise le nombre de mots de passe par 10 000 000 000.",
            indices: ["10 000 × 100 × 10.", "10 millions, c'est mille fois moins que 10 milliards."],
            bilan: `Un millième de seconde. Le mot de passe respecte toute la règle, et ne protège de rien.` },
          { titre: "Les mots de Lina", texte: `<p>Lina tire chaque mot <strong>au hasard</strong> dans une liste de 10 000 mots. L'attaquant connaît même la liste ! Le nombre de combinaisons s'écrit 1 suivi de zéros : combien de zéros ? Et combien pour le nombre de secondes nécessaires ?</p>`,
            colonnes: ["Zéros, combinaisons", "Zéros, secondes"], lignes: [{ nom: "4 mots", v: [16, 6] }, { nom: "5 mots", v: [20, 10] }],
            retour: (v, nom, a) => v[0] !== a[0] ? "chaque mot multiplie par 10 000 : il ajoute quatre zéros." : "10 milliards, c'est 1 suivi de 10 zéros. Diviser par ce nombre enlève 10 zéros.",
            indices: ["1 mot : 4 zéros. 2 mots : 10 000 × 10 000, soit 8 zéros."],
            bilan: `Un seul mot de plus, et la durée est multipliée par 10 000.` },
          { titre: "En jours et en années", texte: `<p>Convertis ces durées. Arrondis au dixième pour les jours, à l'unité pour les années (365 jours).</p>`,
            colonnes: ["Durée"], tol: [0.6], lignes: [{ nom: "4 mots, en jours", v: [11.6] }, { nom: "5 mots, en années", v: [317] }],
            retour: (v, nom, a) => nom[0] === "4" ? "un jour compte 24 × 3 600 = 86 400 secondes." : "divise 10 000 000 000 par 86 400, puis par 365.",
            indices: ["1 000 000 ÷ 86 400."],
            bilan: `Le mot de passe refusé tient 317 ans, le mot de passe accepté un millième de seconde. <strong>La règle du site fait le contraire de ce qu'elle voulait.</strong>` },
          { titre: "Conseiller le site", texte: `<p>Rédige un message au responsable du site, en cinq à dix lignes. Pourquoi sa règle est-elle mauvaise ? Par quelle règle la remplacer ? Que faut-il ajouter pour protéger les comptes ?</p>`,
            redaction: { min: 150,
              criteres: ["Je compare les deux mots de passe avec des nombres.", "J'explique pourquoi la règle pousse à des mots de passe prévisibles.", "J'insiste sur le tirage au hasard.", "Je propose une nouvelle règle précise.", "Je propose au moins une protection de plus."],
              modele: `<p>Votre règle accepte « Bonjour2026! », trouvé en un millième de seconde, et refuse cinq mots tirés au hasard, qui tiendraient environ 317 ans. Elle regarde l'apparence du mot de passe, pas le nombre d'essais nécessaires.</p><p>Quand on impose une majuscule, un chiffre et un symbole, presque tout le monde fait pareil : majuscule au début, année et symbole à la fin. L'attaquant commence par là.</p><p><strong>Je propose</strong> d'accepter les phrases longues et les espaces, d'exiger au moins 16 caractères, de refuser les mots de passe les plus courants, et de conseiller un tirage au hasard ou un gestionnaire de mots de passe. Le hasard est important : une citation célèbre est longue, mais facile à deviner.</p><p>Il faut aussi ajouter l'<strong>authentification à deux facteurs</strong> : même un excellent mot de passe peut être volé par hameçonnage.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>L'attaquant achète des machines 100 fois plus rapides. Combien de temps tiennent les cinq mots de Lina ? Et si elle ajoute un sixième mot ?</p><p><em>Réponse : 317 ÷ 100, soit un peu plus de 3 ans. Avec un sixième mot, la durée est multipliée par 10 000 : environ 31 700 ans. Ajouter un mot coûte moins cher que d'acheter 100 fois plus de machines.</em></p></details>` } }
        ],
        expl: "Un mot de passe solide n'est pas un mot de passe compliqué : c'est un mot de passe tiré au hasard parmi un très grand nombre de possibilités." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "La règle de sauvegarde 3-2-1, c'est…", choix: ["3 mots de passe, pour 2 comptes, sur 1 téléphone.", "3 copies, sur 2 supports, dont 1 hors du lieu habituel.", "3 sauvegardes par jour, 2 par semaine, 1 par mois.", "3 Go de photos, 2 Mo de textes et 1 ko de notes."], bon: 1,
            retours: ["La règle parle de sauvegarde, pas de mots de passe.", "", "La règle parle de copies, pas de fréquence.", "La taille ne compte pas ici."], expl: "Pour survivre à une panne, un vol, un incendie, un rançongiciel." },
          { q: "L'authentification à deux facteurs…", choix: ["demande deux fois le même mot de passe.", "demande un second élément, comme un code.", "impose de changer souvent de mot de passe.", "chiffre toutes les données du disque."], bon: 1,
            retours: ["Un voleur qui connaît le mot de passe le taperait deux fois.", "", "Changer de mot de passe n'ajoute pas de second élément.", "Elle protège une connexion, pas un disque."], expl: "Il s'ajoute au mot de passe : un mot de passe volé ne suffit plus." },
          { q: "« https » au début de l'adresse d'un site signifie que…", choix: ["le site est forcément honnête et sans danger.", "la connexion entre toi et le site est chiffrée.", "le site est français et respecte le RGPD.", "le site n'utilise pas de cookies."], bon: 1,
            retours: ["La connexion est protégée. Mais avec qui es-tu connecté ?", "", "« https » ne dit rien du pays ni du droit.", "Un site en « https » peut utiliser des cookies."],
            jumelle: { q: "Un SMS te conduit vers « https://ma-banque-verif.example ». Que garantit le « https » ?", choix: ["Que personne ne peut lire les données pendant leur trajet.", "Que le site est bien celui de ta banque.", "Que ta banque a envoyé le SMS."], bon: 0, retours: ["", "N'importe qui peut créer un site en « https ». Regarde l'adresse.", "Le « https » concerne la connexion au site, pas le SMS."], expl: "La connexion est chiffrée… jusqu'au serveur de l'escroc." }, expl: "Un site d'hameçonnage peut aussi être en « https »." },
          { q: "Qu'est-ce qui rend un mot de passe choisi au hasard le plus difficile à trouver ?", choix: ["Sa longueur.", "Son premier caractère.", "Le fait qu'il contienne son prénom."], bon: 0,
            retours: ["", "Un seul caractère n'apporte qu'un facteur du produit.", "Un prénom se devine très vite."], expl: "Chaque caractère de plus multiplie les combinaisons." },
          { q: "Un rançongiciel…", choix: ["bloque les fichiers et réclame une rançon.", "accélère l'ordinateur contre un paiement.", "protège les fichiers contre les virus.", "compresse les fichiers trop lourds."], bon: 0,
            retours: ["", "Le mot contient « rançon ».", "Il ne protège rien. Cherche qui réclame la rançon.", "Les fichiers ne sont pas compressés : on ne peut plus les ouvrir."], expl: "La meilleure parade : des sauvegardes déconnectées." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Cybersécurité.</strong> Protéger données et systèmes contre la perte, le vol et la malveillance.</p>
<p><strong>Sauvegarde.</strong> Règle 3-2-1 : 3 copies, 2 supports, 1 hors du lieu habituel. Parade aux pannes, vols et rançongiciels.</p>
<p><strong>Chiffrement.</strong> Rendre les données illisibles sans la clé : données stockées (contre le vol d'un appareil), flux (« https », contre l'interception) ; de bout en bout, même le serveur ne peut pas lire.</p>
<p><strong>Mots de passe.</strong> n<sup>L</sup> combinaisons : pour un mot de passe choisi au hasard, la longueur compte le plus. Un mot de passe différent par compte, un gestionnaire, et l'<strong>authentification à deux facteurs</strong>.</p>
<p><strong>Hameçonnage.</strong> Urgence, gain, demande de paiement ou de mot de passe, adresse inconnue : ne pas cliquer, vérifier autrement, signaler.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>choisir la mesure adaptée à une menace</li><li>appliquer la règle 3-2-1</li><li>calculer le nombre de combinaisons d'un mot de passe</li><li>repérer un message d'hameçonnage</li><li>rédiger mon plan de protection</li></ul>` },
    ]
  },
  {
    id: "c5.4", num: "5.4", titre: "L'empreinte du numérique", resume: "Impacts directs et indirects, fabrication, obsolescence, effet rebond, efficacité et sobriété",
    etapes: [
      { t: "qcm", titre: "D'où vient l'empreinte ?", q: "En France, quelle part de l'empreinte carbone du numérique est due aux terminaux (téléphones, ordinateurs, écrans, téléviseurs…), selon l'ADEME et l'Arcep ?",
        choix: ["Environ 5 %", "Environ 20 %", "Environ 50 %", "Environ 95 %"], bon: 2,
            retours: ["Pense à tout ce qu'il faut pour fabriquer ces appareils.", "C'est davantage : pense au nombre d'appareils dans chaque foyer.", "", "Il faut aussi compter les centres de données."],
        expl: "Environ 50 % en 2022, surtout à cause de leur fabrication ; les centres de données en représentent environ 46 %, et les réseaux environ 4 %. Le numérique pèse au total 4,4 % de l'empreinte carbone de la France." },
      { t: "lecon", titre: "Impacts directs et indirects",
        texte: `<p>Les <strong>impacts directs</strong> du numérique viennent du matériel lui-même, sur tout son cycle de vie :</p>
<ul><li><strong>fabrication</strong> : extraction de métaux (cuivre, cobalt, terres rares…), énergie et eau pour fabriquer les puces et les écrans ;</li><li><strong>utilisation</strong> : électricité des terminaux, des réseaux et des centres de données, eau pour refroidir les serveurs ;</li><li><strong>fin de vie</strong> : déchets électroniques, encore trop peu recyclés.</li></ul>
<p>Pour un téléphone ou un ordinateur, c'est la <strong>fabrication</strong> qui pèse le plus : le geste le plus efficace est donc de garder ses appareils plus longtemps.</p>
<p>Les <strong>impacts indirects</strong> viennent de ce que le numérique change dans nos activités : la visioconférence peut éviter des déplacements, mais la livraison rapide de commandes en ligne peut en ajouter.</p>
<table class="donnees"><thead><tr><th colspan="2">Le numérique en France, 2022 (ADEME-Arcep)</th></tr></thead><tbody><tr><th>Part de l'empreinte carbone nationale</th><td>4,4 %</td></tr><tr><th>Terminaux</th><td>environ 50 % de cette part</td></tr><tr><th>Centres de données</th><td>environ 46 %</td></tr><tr><th>Réseaux</th><td>environ 4 %</td></tr></tbody></table>
<p>L'<strong>empreinte carbone</strong> s'exprime en kilogrammes d'équivalent CO₂. Elle ne dit pas tout : on compare aussi l'énergie, l'eau et les ressources minérales. Un <strong>système d'IA</strong> mobilise toutes ces ressources, pour l'entraînement du modèle puis à chaque utilisation.</p>` },
      { t: "tri", titre: "Direct ou indirect ?", q: "Chaque impact est-il direct ou indirect ?", categories: ["Impact direct", "Impact indirect"],
        items: [
          { txt: "L'extraction du cobalt d'une batterie de téléphone.", cat: 0, expl: "La fabrication du matériel.", retour: "Ce cobalt sert-il à fabriquer le matériel lui-même ?" },
          { txt: "Les trajets en voiture évités grâce au télétravail.", cat: 1, expl: "Un changement d'activité, ici favorable.", retour: "Le trajet fait-il partie du matériel numérique ?" },
          { txt: "L'électricité consommée par un centre de données.", cat: 0, expl: "L'utilisation du matériel.", retour: "Qui consomme cette électricité : le matériel numérique, ou une autre activité ?" },
          { txt: "Les camions de livraison supplémentaires dus aux achats en ligne.", cat: 1, expl: "Un changement d'activité, ici défavorable.", retour: "Le camion est-il un matériel numérique ? Pourquoi roule-t-il ?" },
          { txt: "Un vieil ordinateur jeté avec les ordures ménagères.", cat: 0, expl: "La fin de vie du matériel.", retour: "L'ordinateur est-il lui-même un matériel numérique ?" },
        ] },
      { t: "lecon", titre: "Obsolescence et effet rebond",
        texte: `<p>Un appareil devient <strong>obsolète</strong> quand il est dépassé ou ne rend plus le service attendu. On le remplace, parfois alors qu'il pourrait encore servir :</p>
<ul><li>obsolescence <strong>technique</strong> : panne, batterie usée, pièce introuvable ;</li><li>obsolescence <strong>logicielle</strong> : plus de mises à jour, des applications qui ne fonctionnent plus ;</li><li>obsolescence <strong>perçue</strong> : l'envie d'un modèle plus récent, entretenue par la publicité.</li></ul>
<p>L'<strong>obsolescence programmée</strong> consiste, pour un fabricant, à réduire volontairement la durée de vie d'un produit. C'est un délit en France depuis 2015. Un indice de réparabilité est affiché sur certains appareils depuis 2021 ; pour les téléphones, une étiquette énergie européenne l'a remplacé en 2025.</p>
<p>L'<strong>effet rebond</strong> : quand une technologie devient plus efficace, donc moins chère ou plus pratique, on l'utilise davantage, et la consommation totale peut augmenter au lieu de baisser.</p>
<aside class="retenir">L'<strong>efficacité</strong> consiste à faire la même chose avec moins de ressources (une puce qui consomme moins). La <strong>sobriété</strong> consiste à interroger ses besoins et à réduire ses usages (garder son téléphone cinq ans, regarder une vidéo en définition adaptée à l'écran). Selon l'ADEME et l'Arcep, la sobriété est le levier le plus puissant pour limiter l'empreinte du numérique.</aside>` },
      { t: "quiz", titre: "Garder son téléphone plus longtemps",
        intro: "On suppose (ordres de grandeur) que la fabrication d'un téléphone représente l'essentiel de son empreinte, et qu'un téléphone est remplacé en moyenne tous les 2 ans et demi.",
        questions: [
          { q: "Sur 10 ans, combien de téléphones utilise-t-on si on le change tous les 2,5 ans ?", nombre: 4,
            retours: { 25: "Tu as multiplié. Combien de fois 2,5 ans dans 10 ans ?", 5: "Ce serait en changeant tous les 2 ans.", 10: "Ce serait en changeant tous les ans." }, sinon: "Combien de fois 2,5 ans dans 10 ans ?", expl: "10 ÷ 2,5 = 4." },
          { q: "Et si on le garde 5 ans ?", nombre: 2,
            retours: { 50: "Tu as multiplié. Combien de fois 5 ans dans 10 ans ?", 4: "C'était en changeant tous les 2,5 ans.", 5: "5, c'est le nombre d'années. Combien de téléphones ?" }, sinon: "Combien de fois 5 ans dans 10 ans ?", expl: "10 ÷ 5 = 2 : deux fois moins de fabrications." },
          { q: "Quelle action réduit le plus l'empreinte d'un téléphone ?", choix: ["Supprimer ses vieux courriels et ses vieilles photos.", "Le garder plus longtemps, quitte à le faire réparer.", "Baisser la luminosité de l'écran et couper le Wi-Fi."], bon: 1,
            retours: ["Le gain est très petit. Qu'est-ce qui pèse le plus dans l'empreinte ?", "", "Cela agit sur l'utilisation. Est-ce elle qui pèse le plus ?"], expl: "On évite une fabrication. Acheter un appareil reconditionné va dans le même sens." },
        ] },
      { t: "quiz", titre: "L'effet rebond",
        intro: "Grâce à une meilleure compression, chaque heure de vidéo demande deux fois moins de données. Les vidéos se chargent plus vite et coûtent moins cher à diffuser : la plateforme en propose davantage, en lecture automatique, et le temps passé par utilisateur est multiplié par 3.",
        questions: [
          { q: "Comment évolue la quantité totale de données transférées ?", choix: ["Elle est divisée par 2.", "Elle est multipliée par 1,5.", "Elle ne change pas."], bon: 1,
            retours: ["C'est vrai pour une heure de vidéo. Mais combien d'heures sont regardées ?", "", "Deux effets s'opposent, mais ils n'ont pas la même force."],
            jumelle: { q: "Un nouvel écran consomme deux fois moins d'électricité par heure. Il reste allumé quatre fois plus longtemps. Comment évolue sa consommation totale ?", choix: ["Elle est multipliée par 2.", "Elle est divisée par 2.", "Elle est multipliée par 4."], bon: 0, retours: ["", "C'est vrai pour une heure. Et pour la durée totale ?", "N'oublie pas qu'il consomme deux fois moins par heure."], expl: "× 4 ÷ 2 = × 2." }, expl: "× 3 ÷ 2 = × 1,5." },
          { q: "Quel phénomène est illustré ?", choix: ["L'obsolescence perçue.", "L'effet rebond.", "La réplication."], bon: 1,
            retours: ["Ici, personne ne remplace son appareil.", "", "La réplication, ce sont les copies d'une donnée."], expl: "Le gain d'efficacité est dépassé par la hausse des usages." },
          { q: "Lequel de ces gestes relève de la sobriété, et non de l'efficacité ?", choix: ["Installer des serveurs plus économes en électricité.", "Désactiver la lecture automatique et choisir ses vidéos.", "Utiliser une compression vidéo plus performante."], bon: 1,
            retours: ["On fait autant, avec moins d'électricité. Est-ce réduire l'usage ?", "", "On regarde autant de vidéos, avec moins de données. Est-ce réduire l'usage ?"], expl: "On réduit l'usage lui-même." },
        ] },
      { t: "lecon", titre: "Ta production : un bilan de la question 5",
        texte: `<p>Choisis un usage numérique de ta vie quotidienne (partager des photos, regarder des séries, jouer en ligne…) et rédige une fiche d'une page qui répond à ces questions :</p>
<ol><li><strong>Où</strong> sont stockées les données de cet usage, et par quelles infrastructures passent-elles ?</li><li><strong>Combien de copies</strong> en existent probablement ?</li><li><strong>Quel droit</strong> s'applique, et quelle entreprise les détient ?</li><li><strong>Comment</strong> les protéger : sauvegarde, chiffrement, authentification à deux facteurs ?</li><li><strong>Quels impacts</strong> environnementaux, directs et indirects, et quel geste de sobriété proposer ?</li></ol>`,
        criteres: ["Les cinq questions ont chacune une réponse.", "J'ai dit d'où viennent mes informations, et ce que je suppose.", "J'ai estimé le nombre de copies en expliquant mon calcul.", "J'ai distingué un impact direct et un impact indirect.", "Mon geste de sobriété réduit vraiment un usage."] },
      { t: "quiz", numero: 9, titre: "Comparer deux services d'IA", intro: "Deux services résument des textes avec une IA. Voici leurs besoins pour 10 000 résumés (données inventées).",
        doc: `<table class="donnees"><thead><tr><th>Indicateur</th><th>Service A</th><th>Service B</th></tr></thead><tbody><tr><td>Énergie</td><td>3 kWh</td><td>1 kWh</td></tr><tr><td>Eau</td><td>1 L</td><td>4 L</td></tr><tr><td>Empreinte carbone</td><td>0,1 kg éq. CO₂</td><td>0,5 kg éq. CO₂</td></tr></tbody></table>`,
        questions: [
          { q: "Lequel consomme le moins d'énergie ?", choix: ["Le service A", "Le service B"], bon: 1,
            retours: ["Compare les kilowattheures, première ligne du tableau.", ""], expl: "1 kWh contre 3 kWh." },
          { q: "Lequel a la plus faible empreinte carbone ?", choix: ["Le service A", "Le service B"], bon: 0,
            retours: ["", "Compare la dernière ligne du tableau."], expl: "0,1 kg contre 0,5 kg d'équivalent CO₂." },
          { q: "Comment B peut-il consommer moins d'énergie et émettre plus de gaz à effet de serre ?", choix: ["Son électricité vient surtout du charbon ou du gaz.", "Ses textes sont plus longs que ceux du service A.", "Le tableau contient forcément une erreur."], bon: 0,
            retours: ["", "Des textes plus longs demanderaient plus d'énergie. Or B en consomme moins.", "Les deux lignes ne mesurent pas la même chose. Comment produit-on l'électricité ?"], expl: "Une même quantité d'électricité émet plus ou moins selon la façon de la produire." },
          { q: "Dans une région qui manque d'eau, quel service gêne le moins la population, d'après ce tableau ?", choix: ["Le service A", "Le service B"], bon: 0,
            retours: ["", "Compare la ligne « Eau »."], expl: "1 L contre 4 L : l'eau sert surtout à refroidir les serveurs." },
          { q: "Que retenir de cette comparaison ?", choix: ["Un seul indicateur suffit pour choisir un service.", "Aucun service n'est le meilleur sur tous les indicateurs.", "Un service qui utilise l'IA n'a pas d'impact mesurable."], bon: 1,
            retours: ["Avec un seul indicateur, A gagne ou B gagne, selon celui qu'on choisit.", "", "Le tableau montre justement trois mesures."], expl: "On compare plusieurs indicateurs, puis on choisit selon ce qui compte le plus. Et la question de la sobriété reste : a-t-on besoin de ce résumé ?" }
        ] },
      { t: "probleme", numero: 10, titre: "Remplacer pour polluer moins ?",
        texte: `<p>Une ville veut réduire son empreinte carbone. Un vendeur lui dit : « Remplacez vos ordinateurs et votre serveur <strong>encore en état de marche</strong> : les nouveaux consomment beaucoup moins ! »</p><p>Fabriquer un appareil émet aussi des gaz à effet de serre. Voici des ordres de grandeur, arrondis pour l'exercice.</p>`,
        doc: `<table class="donnees etroit"><thead><tr><th></th><th>Ordinateur portable</th><th>Serveur</th></tr></thead><tbody><tr><th>Ancien, par an</th><td>50 kWh</td><td>3 000 kWh</td></tr><tr><th>Nouveau, par an</th><td>30 kWh</td><td>1 500 kWh</td></tr><tr><th>Fabriquer le nouveau</th><td>160 kg éq. CO₂</td><td>1 000 kg éq. CO₂</td></tr></tbody></table><details><summary>D'où viennent ces nombres ?</summary><p><strong>Ordinateur portable</strong> : selon les pages de l'ADEME, le fabriquer émet entre 150 et 183 kg, et l'utiliser environ 7 kg en cinq ans, soit à peu près 30 kWh par an. <strong>Serveur</strong> : cela varie énormément, d'environ 300 kg à plus de 5 000 kg selon sa taille et ses composants ; 1 000 kg est une valeur choisie dans cet intervalle. Les consommations des anciens appareils sont supposées.</p><p><strong>Électricité</strong> : l'ADEME compte 0,052 kg par kWh en France (2022). RTE donne 0,029 pour 2025 : elle devient encore moins carbonée. 0,8 correspond au Kazakhstan ou à la Mongolie (données Ember, 2025).</p></details>`,
        parties: [
          { titre: "L'électricité économisée", texte: `<p>Combien de kilowattheures économise-t-on chaque année en remplaçant chaque appareil ?</p>`,
            colonnes: ["kWh par an"], lignes: [{ nom: "Ordinateur", v: [20] }, { nom: "Serveur", v: [1500] }],
            retour: () => "calcule la différence entre l'ancien et le nouveau.",
            indices: ["Ordinateur : 50 − 30."],
            bilan: `Le vendeur a raison : les nouveaux appareils consomment nettement moins.` },
          { titre: "Les émissions évitées", texte: `<p>Produire 1 kWh d'électricité émet environ <strong>0,05 kg</strong> d'équivalent CO₂ en France, et <strong>0,8 kg</strong> dans un pays qui utilise surtout du charbon. Combien de kilogrammes évite-t-on chaque année ?</p>`,
            colonnes: ["France", "Pays à charbon"], tol: [0.001, 0.001], lignes: [{ nom: "Ordinateur", v: [1, 16] }, { nom: "Serveur", v: [75, 1200] }],
            retour: (v, nom, a) => (v[0] !== a[0] ? "France : " : "pays à charbon : ") + "multiplie l'électricité économisée par les émissions d'un kilowattheure.",
            indices: ["Ordinateur, en France : 20 × 0,05."],
            bilan: `En France, un ordinateur neuf évite 1 kg par an. Mais il a fallu en émettre 160 pour le fabriquer…` },
          { titre: "Le temps de rattrapage", texte: `<p>Au bout de combien d'années les émissions évitées compensent-elles la fabrication du nouvel appareil ? Arrondis au dixième.</p>`,
            colonnes: ["France", "Pays à charbon"], tol: [0.06, 0.06], lignes: [{ nom: "Ordinateur", v: [160, 10] }, { nom: "Serveur", v: [13.3, 0.8] }],
            retour: (v, nom, a) => "divise les émissions de la fabrication (" + (nom[0] === "O" ? "160" : "1 000") + " kg) par ce qu'on évite chaque année.",
            indices: ["Ordinateur, en France : 160 ÷ 1."],
            bilan: `<strong>160 ans</strong> pour l'ordinateur en France, et moins d'un an pour le serveur dans l'autre pays. Le même conseil est absurde ici, et bon là-bas ! Les données sont arrondies, mais la conclusion est solide : avec les autres valeurs publiées, on trouve entre 145 et 315 ans environ pour l'ordinateur.` },
          { titre: "Conseiller la ville", texte: `<p>La ville est en France. Un appareil y sert rarement plus de dix ans. Rédige ton conseil, en cinq à dix lignes : que faire des ordinateurs ? du serveur ? Quelle question le vendeur a-t-il oublié de poser ?</p>`,
            redaction: { min: 150,
              criteres: ["Je m'appuie sur au moins deux durées calculées.", "Je distingue le cas des ordinateurs et celui du serveur.", "J'explique le rôle de la façon de produire l'électricité.", "Je propose un geste de sobriété.", "Je cite un autre indicateur que l'empreinte carbone."],
              modele: `<p>Gardez vos ordinateurs. En remplacer un évite 1 kg par an, mais sa fabrication en émet 160 : il faudrait 160 ans pour compenser. Mieux vaut les réparer, changer une batterie, ajouter de la mémoire.</p><p>Pour le serveur, c'est moins net : 13 ans environ, plus que sa durée de vie probable. En France, mieux vaut aussi le garder tant qu'il fonctionne. Dans un pays où l'électricité vient surtout du charbon, je conseillerais le contraire : moins d'un an suffirait.</p><p>Le vendeur ne parle que d'<strong>efficacité</strong>. Il oublie la fabrication, et une question : de quoi avez-vous besoin ? C'est la <strong>sobriété</strong>. Ce serveur doit-il rester allumé jour et nuit ?</p><p>L'empreinte carbone ne dit pas tout. Il faudrait aussi comparer l'eau et les métaux utilisés, et les déchets produits.</p><details><summary>Pour aller plus loin (facultatif)</summary><p>La ville garde l'ancien serveur, mais l'éteint 10 heures par nuit. On suppose que sa consommation est la même à chaque heure. Combien de kilowattheures économise-t-elle par an ? Compare avec le serveur neuf.</p><p><em>Réponse : 3 000 × 10 ÷ 24 = 1 250 kWh, presque autant que les 1 500 kWh du serveur neuf, et sans rien fabriquer.</em></p></details>` } }
        ],
        expl: "Un appareil plus efficace n'est pas toujours un progrès pour l'environnement : tout dépend de sa fabrication, de son usage et de la façon de produire l'électricité." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Pour un téléphone, l'essentiel de l'empreinte environnementale vient…", choix: ["de sa fabrication.", "de sa recharge.", "de ses applications.", "de son emballage."], bon: 0,
            retours: ["", "Un téléphone consomme peu d'électricité.", "Une application n'a pas de matière, mais le téléphone, si.", "L'emballage pèse peu à côté des métaux et des puces."], expl: "D'où l'intérêt de le garder longtemps." },
          { q: "Le numérique représente, en France, environ…", choix: ["0,1 % de l'empreinte carbone.", "4,4 % de l'empreinte carbone.", "40 % de l'empreinte carbone."], bon: 1,
            retours: ["C'est beaucoup plus : pense à tous les appareils.", "", "40 % serait presque la moitié. Relis le tableau de la leçon."], expl: "Données 2022, ADEME-Arcep." },
          { q: "L'obsolescence logicielle, c'est…", choix: ["une batterie usée, qui se décharge trop vite.", "un appareil qui ne reçoit plus de mises à jour.", "l'envie d'un modèle vu dans une publicité.", "un câble de charge cassé ou introuvable."], bon: 1,
            retours: ["C'est une obsolescence technique.", "", "C'est une obsolescence perçue.", "Un câble se remplace : c'est du matériel."], expl: "L'appareil marche encore, mais les applications récentes ne fonctionnent plus dessus." },
          { q: "L'effet rebond désigne…", choix: ["une hausse des usages qui réduit ou annule un gain d'efficacité.", "la remise en état d'un appareil pour le revendre moins cher.", "une panne qui se propage d'un routeur à tous les autres.", "une sauvegarde automatique faite sur deux appareils à la fois."], bon: 0,
            retours: ["", "C'est le reconditionnement.", "Le mot ne parle pas de panne, mais d'usages.", "C'est une sauvegarde."], expl: "Plus efficace, donc plus utilisé." },
          { q: "La sobriété numérique consiste à…", choix: ["acheter le dernier modèle, plus efficace.", "interroger ses besoins et réduire ses usages.", "ne plus jamais utiliser le numérique.", "multiplier les sauvegardes."], bon: 1,
            retours: ["Fabriquer un nouvel appareil a un coût. Et cela réduit-il l'usage ?", "", "La sobriété garde les usages utiles.", "Les sauvegardes protègent les données, elles ne réduisent pas l'empreinte."], expl: "Le levier le plus puissant selon l'ADEME et l'Arcep." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Impacts directs.</strong> Fabrication (métaux, énergie, eau), utilisation (électricité, eau), fin de vie (déchets). Pour un terminal, la fabrication pèse le plus. Le numérique : 4,4 % de l'empreinte carbone de la France en 2022 ; terminaux environ 50 %, centres de données environ 46 %, réseaux environ 4 %.</p>
<p><strong>Indicateurs.</strong> Énergie, eau, ressources minérales et empreinte carbone (en kg d'équivalent CO₂) : on en compare plusieurs, y compris pour un système d'IA.</p>
<p><strong>Impacts indirects.</strong> Ce que le numérique change dans nos activités, en bien ou en mal.</p>
<p><strong>Obsolescence.</strong> Technique, logicielle, perçue ; <strong>programmée</strong> si le fabricant réduit volontairement la durée de vie (un délit). Réparer, garder, acheter reconditionné.</p>
<p><strong>Effet rebond.</strong> Une hausse des usages, due au gain d'efficacité, peut réduire ou annuler ce gain.</p>
<p><strong>Efficacité et sobriété.</strong> Faire autant avec moins ; ou interroger ses besoins et réduire ses usages.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>distinguer impacts directs et indirects</li><li>dire pourquoi garder ses appareils est le geste le plus efficace</li><li>expliquer l'effet rebond sur un exemple chiffré</li><li>distinguer efficacité et sobriété</li></ul>` },
    ]
  },
  ]
},
];

const DEFIS = { id: "defis", titre: "Défis", resume: "", etapes: [] };
