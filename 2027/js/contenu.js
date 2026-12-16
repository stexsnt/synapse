/* ============================================================
   SYNAPSE 2027 — VERSION PILOTE, construite sur le projet de programme de SNT
   publié par le Conseil supérieur des programmes le 11 décembre 2026.
   Cinq questions qui suivent le parcours des données. Seule la question 3 est rédigée.

   Règle de vocabulaire du projet : un système d'IA traite des données et produit des sorties ;
   on ne dit pas qu'il « apprend », « comprend » ou « sait ». On dit que ses paramètres sont
   ajustés pendant l'entraînement.

   Les types d'étapes sont ceux du site principal (voir ../../js/contenu.js), plus :
     neurone : { t, titre, intro?, consigne, donnees, w:[w1, w2], seuil, min, max, pas, smin, smax, spas, maxErreurs, expl }
     quiz avec widget "arbre" (arbre: { donnees, niveaux: 1 | 2, test?, depart?: [descripteur, seuil] })
     quiz avec widget "seuil" (seuil: { scores: [[score, 0 | 1]], etiquettes, min, max, depart })
   ============================================================ */

const SYNAPSE_CONF = {
  cle: "synapse.2027",
  partie: "Question",
  carte: "Carte des cinq questions du programme",
  accroche: "Comprendre l'IA pour ne pas la subir.",
  presentation: "Le nouveau programme de SNT suit le parcours des données en cinq questions : comment le monde devient données, comment une machine les traite, comment un système d'IA est construit à partir de données, comment une IA générative produit du texte, et ce que coûtent le stockage et le calcul.",
  bandeau: "<strong>Version pilote.</strong> Elle suit le <em>projet</em> de programme publié le 11 décembre 2026, qui peut encore changer. Seule la question 3 est rédigée. Le site habituel reste en ligne : <a href=\"../\">Synapse</a>."
};

/* Le jeu de données du fil rouge : des messages décrits par deux descripteurs.
   Étiquette 0 = indésirable (la classe « positive », celle que le filtre cherche), 1 = légitime. */
const COURRIELS = {
  descripteurs: ["liens", "majuscules"],
  etiquettes: ["indésirable", "légitime"],
  entrainement: [[6, 5, 0], [8, 7, 0], [5, 2, 0], [9, 4, 0], [4, 6, 0], [7, 1, 0], [2, 8, 0], [10, 9, 0],
                 [0, 0, 1], [1, 2, 1], [2, 1, 1], [3, 3, 1], [0, 4, 1], [1, 1, 1], [3, 0, 1], [5, 0, 1]],
  test: [[6, 0, 1], [4, 2, 1], [1, 3, 0], [7, 6, 0], [3, 9, 0], [2, 2, 1], [0, 1, 1], [8, 3, 0]]
};
const TABLE_COURRIELS = `<table class="donnees"><thead><tr><th>Message</th><th>Liens</th><th>Mots en majuscules</th><th>Étiquette</th></tr></thead><tbody>${
  COURRIELS.entrainement.map((p, k) => `<tr><td>${k + 1}</td><td>${p[0]}</td><td>${p[1]}</td><th>${COURRIELS.etiquettes[p[2]]}</th></tr>`).join("")}</tbody></table>`;

const EXEMPLES_PY = `# Messages d'entraînement : (nombre de liens, mots en majuscules, étiquette)
EXEMPLES = [
    (6, 5, "indésirable"), (8, 7, "indésirable"), (5, 2, "indésirable"), (9, 4, "indésirable"),
    (4, 6, "indésirable"), (7, 1, "indésirable"), (2, 8, "indésirable"), (10, 9, "indésirable"),
    (0, 0, "légitime"), (1, 2, "légitime"), (2, 1, "légitime"), (3, 3, "légitime"),
    (0, 4, "légitime"), (1, 1, "légitime"), (3, 0, "légitime"), (5, 0, "légitime")]
`;
const TEST_PY = `# Nouveaux messages, mis de côté pour le test
TEST = [(6, 0, "légitime"), (4, 2, "légitime"), (1, 3, "indésirable"), (7, 6, "indésirable"),
        (3, 9, "indésirable"), (2, 2, "légitime"), (0, 1, "légitime"), (8, 3, "indésirable")]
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

const PARCOURS = [
{
  id: "p1", titre: "Comment le monde devient-il données, et que révèlent-elles de nous ?", sous: "Coder textes, images et sons ; fichiers et métadonnées ; tables ; traces numériques ; RGPD",
  chapitres: [{ id: "c1", num: "1", titre: "Coder, ranger, tracer", resume: "", etapes: [] }]
},
{
  id: "p2", titre: "Comment une machine exécute-t-elle un traitement, et qui en fixe le but ?", sous: "Algorithmes et programmes ; recommandation ; modèles économiques et économie de l'attention",
  chapitres: [{ id: "c2", num: "2", titre: "Algorithmes et recommandation", resume: "", etapes: [] }]
},
{
  id: "p3", titre: "Comment un système d'IA est-il construit à partir de données, et d'où viennent ses biais ?", sous: "Règles écrites et paramètres ajustés ; arbre de décision ; neurone ; test, erreurs et biais",
  chapitres: [
  {
    id: "c3.1", num: "3.1", titre: "Règles écrites ou paramètres ajustés", resume: "Classifieur, exemples étiquetés, descripteurs, sorties d'un modèle",
    etapes: [
      { t: "tri", titre: "Toi, en filtre de messagerie", q: "Avant toute machine, fais le travail toi-même : classe ces six messages.",
        categories: ["Indésirable", "Légitime"],
        items: [
          { txt: "« GAGNEZ UN TÉLÉPHONE GRATUIT !!! Cliquez ici, ici et ici. » (3 liens, 5 mots en majuscules)", cat: 0, expl: "Promesse trop belle, liens multiples, majuscules : tous les indices concordent." },
          { txt: "« Rappel : conseil de classe jeudi à 17 h. » (aucun lien)", cat: 1, expl: "Un message d'information ordinaire." },
          { txt: "« Votre colis est bloqué : réglez 1,99 € ici. » (1 lien, 2 mots en majuscules)", cat: 0, expl: "Une tentative d'arnaque, avec peu de liens et peu de majuscules : une règle fondée seulement sur ces deux nombres la laisserait passer." },
          { txt: "« Lettre du CDI : 8 nouveaux livres, avec un lien vers chacun. » (8 liens, aucune majuscule)", cat: 1, expl: "Beaucoup de liens, mais un message légitime : compter les liens ne suffit pas." },
          { txt: "« URGENT : votre compte sera FERMÉ ce soir. » (2 liens, 4 mots en majuscules)", cat: 0, expl: "L'urgence et les majuscules servent à faire agir sans réfléchir." },
          { txt: "« Les photos de la sortie sont dans l'album. » (1 lien)", cat: 1, expl: "Un lien, attendu, envoyé par quelqu'un que l'on connaît." },
        ],
        expl: "Tu t'es servi d'indices. Une machine ne lit pas le sens des messages : elle ne dispose que de nombres. Dans toute cette question, chaque message sera décrit par deux nombres, le nombre de liens et le nombre de mots en majuscules." },
      { t: "lecon", titre: "Deux façons de construire un classifieur",
        texte: `<p>Un <strong>classifieur</strong> est un traitement qui attribue une catégorie à une donnée : « indésirable » ou « légitime » pour un message. Il existe deux façons d'en construire un.</p>
<table class="donnees large"><thead><tr><th></th><th>Algorithme à règles explicites</th><th>Modèle à paramètres ajustés</th></tr></thead><tbody>
<tr><th>Qui fixe la règle ?</th><td>Un humain l'écrit entièrement : « si le message a au moins 3 liens ou au moins 3 mots en majuscules, il est indésirable ».</td><td>Un humain choisit la <strong>forme</strong> de la règle (« si tel descripteur dépasse tel seuil… ») ; un programme d'entraînement choisit les valeurs, appelées <strong>paramètres</strong>.</td></tr>
<tr><th>À partir de quoi ?</th><td>De ce que l'humain sait ou suppose.</td><td>D'<strong>exemples étiquetés</strong> : des messages dont on connaît déjà la bonne catégorie.</td></tr>
<tr><th>Comment ?</th><td>On applique la règle telle quelle.</td><td>Les paramètres sont ajustés pour que les sorties du modèle correspondent le mieux possible aux étiquettes des exemples.</td></tr></tbody></table>
<p>La seconde façon s'appelle l'<strong>apprentissage automatique</strong>. Quand chaque exemple porte la bonne réponse, on parle d'<strong>apprentissage supervisé</strong> : c'est le seul étudié ici.</p>
<aside class="retenir"><strong>Des mots justes.</strong> Un système d'IA ne « comprend » pas ce qu'est un message indésirable et ne « sait » rien : il calcule une sortie à partir de nombres. Le mot « apprentissage » est un raccourci : ce sont des <strong>paramètres</strong> qui sont <strong>ajustés</strong> pendant l'<strong>entraînement</strong>.</aside>` },
      { t: "tri", titre: "Règle écrite ou paramètres ajustés ?", q: "Pour chaque traitement, la règle a-t-elle été écrite par un humain, ou ses paramètres ont-ils été ajustés à partir d'exemples ?",
        categories: ["Règle écrite", "Paramètres ajustés"],
        items: [
          { txt: "Le calcul de la moyenne trimestrielle dans un logiciel de notes.", cat: 0, expl: "La formule est fixée par avance." },
          { txt: "Un filtre de messagerie dont le seuil a été choisi à partir de 10 000 messages déjà triés.", cat: 1, expl: "Le seuil est un paramètre, ajusté sur des exemples étiquetés." },
          { txt: "Un correcteur qui signale tout mot absent de son dictionnaire.", cat: 0, expl: "La règle est explicite : présent ou absent du dictionnaire." },
          { txt: "Un système qui estime l'âge d'une personne sur une photo, construit à partir de photos de personnes d'âge connu.", cat: 1, expl: "Les exemples portent l'étiquette : l'âge." },
          { txt: "Une barrière de parking qui s'ouvre quand on insère un ticket payé.", cat: 0, expl: "Une règle simple, écrite par le fabricant." },
          { txt: "Un traducteur construit à partir de millions de phrases et de leurs traductions.", cat: 1, expl: "Ses paramètres ont été ajustés sur des paires de phrases." },
        ] },
      { t: "lecon", titre: "Des exemples étiquetés",
        texte: `<p>Pour construire un filtre, on rassemble des messages et on décrit chacun par des nombres. Ces caractéristiques mesurées s'appellent des <strong>descripteurs</strong> : ici, le nombre de liens et le nombre de mots en majuscules.</p>
<p>Des personnes lisent ensuite chaque message et lui attribuent sa catégorie : c'est l'<strong>étiquette</strong>. L'étiquetage est presque toujours un travail humain, souvent long.</p>
<p>Voici les 16 messages qui serviront à régler les paramètres : ce sont les <strong>données d'entraînement</strong>. Huit autres messages ont été mis de côté : ce sont les <strong>données de test</strong>, qui serviront à vérifier le filtre sur des messages qu'il n'a jamais traités.</p>
${TABLE_COURRIELS}` },
      { t: "quiz", titre: "Lire le jeu de données", doc: TABLE_COURRIELS,
        questions: [
          { q: "Combien de messages indésirables compte ce jeu de données ?", choix: ["6", "8", "10"], bon: 1, expl: "Les messages 1 à 8, soit autant que de messages légitimes." },
          { q: "Le message 16 contient 5 liens. Pourquoi une règle « au moins 4 liens, donc indésirable » se tromperait-elle sur lui ?", choix: ["Parce qu'il est étiqueté légitime.", "Parce qu'il a trop de majuscules.", "Elle ne se tromperait pas."], bon: 0, expl: "Comme la lettre du CDI : beaucoup de liens, mais un message légitime." },
          { q: "Le message 7 n'a que 2 liens. Quel descripteur le distingue des messages légitimes ?", choix: ["Son nombre de liens.", "Son nombre de mots en majuscules : 8.", "Aucun."], bon: 1, expl: "Aucun message légitime n'a plus de 4 mots en majuscules." },
          { q: "Qui a fixé l'étiquette de chaque message ?", choix: ["Le filtre lui-même.", "Des personnes qui ont lu les messages.", "Le hasard."], bon: 1, expl: "Le filtre reproduit au mieux les choix de ceux qui ont étiqueté, erreurs comprises : ses paramètres seront réglés sur leurs étiquettes, justes ou fausses." },
        ] },
      { t: "lecon", titre: "Ce que produit un modèle",
        texte: `<p>Un <strong>système d'IA prédictive</strong> produit, pour une donnée nouvelle, une sortie de l'un de ces trois genres :</p>
<ul><li><strong>une catégorie</strong> : indésirable ou légitime, chien ou chat, mélanome ou grain de beauté ;</li><li><strong>une valeur</strong> : l'âge estimé d'une personne sur une photo, le prix d'un appartement, la durée d'un trajet ;</li><li><strong>une action</strong>, quand la sortie commande un <strong>actionneur</strong> : le freinage d'urgence d'une voiture, l'ouverture d'une porte.</li></ul>
<p>Un <strong>système d'IA générative</strong>, lui, produit un contenu nouveau, comme un texte ou une image : c'est l'objet de la question 4.</p>` },
      { t: "tri", titre: "Catégorie, valeur ou action ?", q: "Quel genre de sortie chaque système produit-il ?", categories: ["Une catégorie", "Une valeur", "Une action"],
        items: [
          { txt: "Un système qui indique si une radiographie montre une fracture.", cat: 0, expl: "Deux catégories : fracture ou pas." },
          { txt: "Un système qui estime la consommation électrique d'une ville demain.", cat: 1, expl: "Un nombre, en mégawattheures." },
          { txt: "Une voiture qui freine seule devant un obstacle.", cat: 2, expl: "La sortie commande les freins." },
          { txt: "Un système qui reconnaît l'espèce d'un oiseau à son chant.", cat: 0, expl: "Une espèce parmi une liste." },
          { txt: "Un système qui estime le prix d'une maison.", cat: 1, expl: "Un nombre, en euros." },
          { txt: "Un aspirateur qui change de direction devant un mur.", cat: 2, expl: "La sortie commande ses roues." },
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
        choix: ["Le filtre apprend ce qu'est un message indésirable.", "Le filtre comprend le sens des messages qu'il lit.", "Les paramètres du filtre sont ajustés pour que ses sorties correspondent aux étiquettes des exemples.", "Le filtre sait reconnaître une arnaque."], bon: 2,
        retours: ["C'est un raccourci courant, mais trompeur : le filtre ne fait que calculer.", "Le filtre ne lit que des nombres : liens, majuscules.", "", "Il ne « sait » rien : il compare des nombres à des seuils."],
        expl: "On évite de prêter au système des capacités humaines. Il produit des sorties à partir de nombres ; ses paramètres ont été ajustés sur des exemples." },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Un algorithme à règles explicites est…", choix: ["un traitement dont un humain a écrit toutes les règles.", "un modèle réglé sur des exemples.", "un réseau de neurones.", "un système d'IA générative."], bon: 0, expl: "Chaque étape a été décidée par celui qui l'a écrit." },
          { q: "Dans un modèle, les paramètres sont…", choix: ["les données d'entraînement.", "les valeurs ajustées pendant l'entraînement.", "les étiquettes.", "les sorties."], bon: 1, expl: "Par exemple un seuil, ou les poids d'un neurone." },
          { q: "Une étiquette est…", choix: ["un descripteur.", "un paramètre.", "la bonne réponse associée à un exemple.", "le nom du fichier."], bon: 2, expl: "Elle est le plus souvent fixée par des personnes." },
          { q: "Le nombre de liens d'un message est…", choix: ["une étiquette.", "un descripteur.", "un paramètre.", "une sortie."], bon: 1, expl: "Une caractéristique mesurée sur chaque exemple." },
          { q: "Un système qui estime la durée d'un trajet produit…", choix: ["une catégorie.", "une valeur.", "une action.", "un texte."], bon: 1, expl: "Un nombre, en minutes." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Classifieur.</strong> Traitement qui attribue une catégorie à une donnée.</p>
<p><strong>Deux façons de le construire.</strong> Un <strong>algorithme à règles explicites</strong>, écrites par un humain ; ou un <strong>modèle</strong> dont les <strong>paramètres</strong> sont ajustés à partir d'<strong>exemples étiquetés</strong> : c'est l'apprentissage automatique, ici <strong>supervisé</strong>.</p>
<p><strong>Vocabulaire des données.</strong> Les <strong>descripteurs</strong> sont les caractéristiques mesurées ; l'<strong>étiquette</strong> est la bonne réponse, posée par des personnes. Les <strong>données d'entraînement</strong> servent à régler les paramètres, les <strong>données de test</strong> à vérifier le modèle.</p>
<p><strong>Sorties.</strong> Une catégorie, une valeur, ou une action commandée par un actionneur. Une IA générative produit un contenu.</p>
<p><strong>Mots justes.</strong> Un système d'IA traite des données et produit des sorties : il ne comprend pas, ne sait pas. Ses paramètres sont ajustés.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>distinguer une règle écrite d'un modèle à paramètres ajustés</li><li>nommer descripteurs, étiquette, données d'entraînement et de test</li><li>dire quel genre de sortie produit un système</li><li>compter les erreurs d'une règle sur des exemples</li></ul>` },
    ]
  },
  {
    id: "c3.2", num: "3.2", titre: "Construire un arbre de décision", resume: "Tests et seuils, compter les erreurs, entraînement et test",
    etapes: [
      { t: "lecon", titre: "Un arbre de tests",
        texte: `<p>Un <strong>arbre de décision</strong> classe une donnée en lui posant des questions successives. Chaque question est un <strong>test</strong> qui compare un descripteur à un <strong>seuil</strong> : « le message a-t-il au moins 4 liens ? ». Selon la réponse, on suit la branche « oui » ou la branche « non », jusqu'à une <strong>feuille</strong> qui donne la catégorie.</p>
${ARBRE_HTML}
<p>Dans un arbre de décision, les <strong>paramètres</strong> sont les descripteurs testés et les seuils. Ils ne sont pas choisis au hasard : on les choisit à partir des exemples étiquetés, par une méthode que tu vas appliquer toi-même.</p>` },
      { t: "quiz", titre: "Suivre l'arbre", doc: ARBRE_HTML, intro: "Classe chaque message en suivant l'arbre depuis la première question.",
        questions: [
          { q: "Un message avec 6 liens et 3 mots en majuscules ?", choix: ["indésirable", "légitime"], bon: 0, expl: "6 ≥ 4 : oui ; 3 ≥ 1 : oui. Feuille « indésirable »." },
          { q: "Un message avec 5 liens et aucun mot en majuscules ?", choix: ["indésirable", "légitime"], bon: 1, expl: "5 ≥ 4 : oui ; 0 ≥ 1 : non. Feuille « légitime » : c'est le cas de la lettre du CDI." },
          { q: "Un message avec 2 liens et 6 mots en majuscules ?", choix: ["indésirable", "légitime"], bon: 0, expl: "2 ≥ 4 : non ; 6 ≥ 5 : oui." },
          { q: "Combien de tests au plus faut-il passer pour classer un message avec cet arbre ?", choix: ["1", "2", "4"], bon: 1, expl: "La profondeur de l'arbre est 2 : deux questions suffisent toujours." },
        ] },
      { t: "lecon", titre: "Choisir un test : compter les erreurs",
        texte: `<p>Comment choisir le premier test ? On essaie un test candidat, par exemple « liens ≥ 4 », et l'on regarde ce qu'il fait des exemples :</p>
<ol class="phases"><li><strong>Partager</strong> les exemples en deux groupes : ceux qui passent le test (branche oui) et les autres (branche non)</li><li><strong>Décider</strong> chaque branche reçoit l'étiquette la plus fréquente parmi ses exemples</li><li><strong>Compter</strong> les exemples de l'autre étiquette sont des erreurs</li></ol>
<p>On fait ce calcul pour chaque test possible et l'on garde celui qui fait <strong>le moins d'erreurs</strong>. Puis on recommence dans chaque branche, avec les exemples qui y sont arrivés.</p>
<p>Si une branche contient autant d'exemples de chaque étiquette, ou n'en contient aucun, on choisit ici « légitime » : mieux vaut laisser passer un message indésirable que bloquer un message important.</p>` },
      { t: "quiz", titre: "À la main, sur six messages",
        doc: `<table class="donnees"><thead><tr><th>Message</th><th>Liens</th><th>Majuscules</th><th>Étiquette</th></tr></thead><tbody><tr><td>A</td><td>1</td><td>0</td><th>légitime</th></tr><tr><td>B</td><td>2</td><td>4</td><th>indésirable</th></tr><tr><td>C</td><td>5</td><td>1</td><th>indésirable</th></tr><tr><td>D</td><td>6</td><td>3</td><th>indésirable</th></tr><tr><td>E</td><td>3</td><td>1</td><th>légitime</th></tr><tr><td>F</td><td>4</td><td>0</td><th>légitime</th></tr></tbody></table>`,
        intro: "Compare deux tests candidats sur ces six messages.",
        questions: [
          { q: "Avec le test « liens ≥ 4 », la branche oui contient C, D et F. Quelle étiquette reçoit-elle, et combien d'erreurs y fait-on ?", choix: ["indésirable, 1 erreur (F)", "légitime, 2 erreurs", "indésirable, aucune erreur"], bon: 0, expl: "Deux indésirables contre un légitime : la branche est classée indésirable, et F est mal classé." },
          { q: "Au total, combien d'erreurs fait le test « liens ≥ 4 » ?", choix: ["1", "2", "3"], bon: 1, expl: "Branche non : A, B, E, soit deux légitimes et un indésirable ; B est une erreur. Avec F, cela fait 2 erreurs." },
          { q: "Avec le test « majuscules ≥ 2 », la branche oui contient B et D, la branche non A, C, E et F. Combien d'erreurs ?", choix: ["0", "1", "2"], bon: 1, expl: "Branche oui : deux indésirables, aucune erreur. Branche non : trois légitimes et C, indésirable : 1 erreur." },
          { q: "Quel test choisir en premier ?", choix: ["liens ≥ 4", "majuscules ≥ 2", "Les deux se valent."], bon: 1, expl: "Il fait 1 erreur au lieu de 2." },
        ] },
      { t: "quiz", titre: "Le meilleur premier test", widget: "arbre", arbre: { donnees: COURRIELS, niveaux: 1, depart: [0, 2] },
        intro: "Choisis un descripteur et un seuil : le graphique colore la zone classée indésirable et le tableau compte les erreurs sur les 16 messages d'entraînement. Essaie plusieurs tests.",
        questions: [
          { q: "Parmi ces tests, lequel fait le moins d'erreurs ?", choix: ["liens ≥ 2", "liens ≥ 4", "majuscules ≥ 3", "majuscules ≥ 5"], bon: 1, expl: "C'est d'ailleurs le meilleur de tous les tests possibles à un seul niveau." },
          { q: "Combien d'erreurs fait le test « liens ≥ 4 » ?", choix: ["0", "2", "4"], bon: 1, expl: "Un message indésirable avec peu de liens, et un message légitime avec beaucoup de liens." },
          { q: "Quels messages sont mal classés par ce test ?", choix: ["Celui à 2 liens et 8 majuscules, et celui à 5 liens sans majuscule.", "Celui à 0 lien et 0 majuscule, et celui à 10 liens et 9 majuscules.", "Celui à 3 liens et 3 majuscules, et celui à 7 liens et 1 majuscule."], bon: 0, expl: "Un seul descripteur ne suffit pas pour ces deux messages : il faut un second test." },
        ] },
      { t: "quiz", titre: "Un deuxième niveau", widget: "arbre", arbre: { donnees: COURRIELS, niveaux: 2, depart: [0, 4] },
        intro: "Le premier test est réglé sur « liens ≥ 4 ». Coche « Ajouter un test » dans une branche pour la découper à nouveau, puis choisis ce second test.",
        questions: [
          { q: "Dans la branche « non » (moins de 4 liens), quel second test corrige l'erreur ?", choix: ["liens ≥ 2", "majuscules ≥ 5", "majuscules ≥ 1"], bon: 1, expl: "Le seul indésirable de cette branche a 8 mots en majuscules ; aucun légitime n'en a plus de 4." },
          { q: "Dans la branche « oui » (au moins 4 liens), quel second test corrige l'erreur ?", choix: ["majuscules ≥ 1", "liens ≥ 6", "majuscules ≥ 5"], bon: 0, expl: "Le seul légitime de cette branche n'a aucun mot en majuscules." },
          { q: "Avec ces deux seconds tests, combien d'erreurs reste-t-il sur les 16 messages d'entraînement ?", choix: ["0", "1", "2"], bon: 0, expl: "L'arbre ne fait plus aucune erreur sur ses exemples. Reste à savoir ce qu'il fait sur des messages qu'il n'a jamais traités." },
        ] },
      { t: "lecon", titre: "Entraînement, puis test",
        texte: `<p>On a choisi les tests et les seuils en regardant les 16 messages d'entraînement : c'est l'<strong>entraînement</strong> du modèle. Ne faire aucune erreur sur ces exemples ne prouve rien, car l'arbre a été construit pour eux.</p>
<p>Pour savoir ce qu'il vaut, on le <strong>teste</strong> sur des exemples mis de côté avant l'entraînement : les <strong>données de test</strong>. Le nombre d'erreurs sur ces données donne une idée des erreurs que fera le modèle une fois utilisé.</p>
<aside class="retenir">Un modèle juste sur ses données d'entraînement peut se tromper sur des données nouvelles. Plus on ajoute de tests pour corriger chaque exemple, plus l'arbre colle aux particularités de ces exemples, et moins il risque de bien classer les suivants.</aside>` },
      { t: "quiz", titre: "Sur de nouveaux messages", widget: "arbre", arbre: { donnees: COURRIELS, niveaux: 2, test: true, depart: [0, 4] },
        intro: "Reconstruis l'arbre de l'étape précédente (liens ≥ 4, puis majuscules ≥ 1 dans la branche oui et majuscules ≥ 5 dans la branche non), puis coche « Essayer l'arbre sur les 8 nouveaux messages ».",
        questions: [
          { q: "Combien d'erreurs l'arbre fait-il sur les 8 nouveaux messages ?", choix: ["0", "2", "5"], bon: 1, expl: "Aucune erreur à l'entraînement, mais 2 au test." },
          { q: "Décoche les deux seconds tests pour ne garder que « liens ≥ 4 ». Combien d'erreurs sur les nouveaux messages ?", choix: ["2", "4", "8"], bon: 1, expl: "L'arbre à deux niveaux reste meilleur : 2 erreurs au lieu de 4." },
          { q: "Le nouveau message indésirable à 1 lien et 3 majuscules est classé légitime. Pourquoi ?", choix: ["Parce que l'arbre est mal programmé.", "Parce qu'aucun exemple d'entraînement indésirable ne lui ressemblait : peu de liens et peu de majuscules.", "Parce que le test a été fait trop vite."], bon: 1, expl: "Un modèle ne peut reproduire que ce que contiennent ses exemples. Une arnaque discrète, comme celle du colis, lui échappe." },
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
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Dans un arbre de décision, chaque test compare…", choix: ["deux exemples entre eux.", "un descripteur à un seuil.", "une étiquette à une autre.", "deux modèles."], bon: 1, expl: "« liens ≥ 4 », par exemple." },
          { q: "Les paramètres d'un arbre de décision sont…", choix: ["les étiquettes des exemples.", "les descripteurs testés et les seuils.", "les messages de test.", "les feuilles uniquement."], bon: 1, expl: "Ce sont eux qui sont choisis pendant l'entraînement." },
          { q: "Pour choisir un test, on retient celui qui…", choix: ["utilise le plus grand seuil.", "fait le moins d'erreurs sur les exemples d'entraînement.", "sépare les exemples en deux groupes de même taille.", "a été essayé en premier."], bon: 1, expl: "Chaque branche prend l'étiquette majoritaire ; les autres exemples sont des erreurs." },
          { q: "Un arbre ne fait aucune erreur sur ses données d'entraînement. On peut en conclure…", choix: ["qu'il ne fera aucune erreur.", "rien de sûr : il faut le tester sur des données mises de côté.", "qu'il est trop simple.", "que les étiquettes sont fausses."], bon: 1, expl: "Il a été construit pour ces exemples-là." },
          { q: "Les données de test servent à…", choix: ["régler les seuils.", "estimer les erreurs du modèle sur des données nouvelles.", "étiqueter les données d'entraînement.", "remplacer les descripteurs."], bon: 1, expl: "Elles ne doivent pas servir à l'entraînement." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Arbre de décision.</strong> Suite de tests, chacun comparant un descripteur à un seuil ; les feuilles donnent la catégorie. Ses <strong>paramètres</strong> sont les descripteurs testés et les seuils.</p>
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
          { q: "Bonnes critiques, amis disponibles, pas de devoir (1 ; 1 ; 0). Que fait Samir ?", choix: ["s = 5 : il va au cinéma.", "s = 1 : il reste chez lui.", "s = 9 : il va au cinéma."], bon: 0, expl: "s = 3 + 2 − 0 = 5, et 5 > 2." },
          { q: "Critiques mauvaises, amis disponibles, pas de devoir (0 ; 1 ; 0). Que fait Samir ?", choix: ["s = 2 : il va au cinéma.", "s = 2 : il reste chez lui.", "s = 5 : il va au cinéma."], bon: 1, expl: "s = 2, et 2 n'est pas strictement supérieur à 2." },
          { q: "Bonnes critiques, amis disponibles, mais un devoir (1 ; 1 ; 1). Que fait Samir ?", choix: ["s = 5 : il va au cinéma.", "s = 9 : il va au cinéma.", "s = 1 : il reste chez lui."], bon: 2, expl: "s = 3 + 2 − 4 = 1." },
          { q: "Que signifie le signe négatif du poids w₃ ?", choix: ["Avoir un devoir dissuade Samir.", "Le devoir ne compte pas.", "Avoir un devoir l'encourage à sortir."], bon: 0, expl: "Un poids négatif fait baisser la somme. C'est même l'entrée qui pèse le plus : sa valeur absolue, 4, est la plus grande." },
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
<aside class="savoir"><strong>Le perceptron.</strong> En 1958, Frank Rosenblatt construit le <strong>perceptron</strong>, une machine dont les poids étaient ajustés automatiquement à partir d'exemples. En 1969, Marvin Minsky et Seymour Papert montrent qu'un neurone seul ne sépare deux catégories que par une ligne droite. La solution viendra plus tard : assembler de nombreux neurones en réseau.</aside>` },
      { t: "quiz", titre: "Calculer une sortie", intro: "Un neurone a pour poids w₁ = 1,5, w₂ = −2, w₃ = 1 et pour seuil 0,5. Sa sortie vaut 1 si s > 0,5, et 0 sinon.",
        questions: [
          { q: "Pour les entrées (1 ; 0 ; 0) ?", choix: ["s = 1,5, donc la sortie vaut 1", "s = 1, donc la sortie vaut 1", "s = 1,5, donc la sortie vaut 0"], bon: 0, expl: "s = 1,5 × 1 = 1,5, qui dépasse 0,5." },
          { q: "Pour les entrées (1 ; 1 ; 1) ?", choix: ["s = 0,5, donc la sortie vaut 1", "s = 0,5, donc la sortie vaut 0", "s = 4,5, donc la sortie vaut 1"], bon: 1, expl: "s = 1,5 − 2 + 1 = 0,5, qui ne dépasse pas strictement 0,5." },
          { q: "Pour les entrées (2 ; 1 ; 0) ?", choix: ["s = 1, donc la sortie vaut 1", "s = −0,5, donc la sortie vaut 0", "s = 5, donc la sortie vaut 1"], bon: 0, expl: "s = 3 − 2 = 1." },
        ] },
      { t: "atelier", titre: "Un neurone logique", intro: "Les entrées x₁ et x₂ valent 0 ou 1. Règle les deux poids et le seuil ; la sortie vaut 1 si s dépasse le seuil.",
        objectifs: [
          { consigne: "Obtiens un neurone dont la sortie vaut 1 uniquement lorsque x₁ = 1 ET x₂ = 1.", entrees: ["première entrée", "seconde entrée"], poids: [0, 0], min: 0, max: 2, pas: 0.5, seuilVar: { val: 0, min: 0, max: 3, pas: 0.5 }, cible: "et",
            expl: "Par exemple w₁ = w₂ = 1 et le seuil 1,5 : la somme ne dépasse 1,5 que si les deux entrées valent 1." },
          { consigne: "Obtiens maintenant un neurone dont la sortie vaut 1 lorsque x₁ = 1 OU x₂ = 1 (ou les deux).", entrees: ["première entrée", "seconde entrée"], poids: [0, 0], min: 0, max: 2, pas: 0.5, seuilVar: { val: 1, min: 0, max: 3, pas: 0.5 }, cible: "ou",
            expl: "Par exemple w₁ = w₂ = 1 et le seuil 0,5. Seul le seuil a changé : le même calcul donne « et » ou « ou » selon ses paramètres." },
        ] },
      { t: "neurone", titre: "Un neurone pour trier les messages", donnees: COURRIELS,
        intro: "Un neurone reçoit les deux descripteurs d'un message : x₁ = nombre de liens, x₂ = nombre de mots en majuscules. Sa sortie 1 signifie indésirable.",
        consigne: "Règle les deux poids et le seuil pour que le neurone ne fasse plus aucune erreur sur les 16 messages d'entraînement. La zone colorée est celle où la sortie vaut 1.",
        w: [1, 0], seuil: 3, min: 0, max: 3, pas: 0.5, smin: 0, smax: 20, spas: 1, maxErreurs: 0,
        expl: "Par exemple w₁ = w₂ = 1 et le seuil 6 : un message est classé indésirable quand liens + majuscules dépasse 6. La frontière entre les deux zones est une ligne droite : c'est tout ce qu'un neurone seul sait tracer. C'est ce réglage, cherché à la main, qu'un programme d'entraînement ferait automatiquement." },
      { t: "code", titre: "Programmer le neurone", d: 1,
        caches: ["sortie(0, 0, 1, 1, 0)", "sortie(2, 3, 0.5, 2, 6)", "sortie(10, 0, 0.5, 3, 4.5)", "sortie(1, 1, 2, -3, -2)"],
        enonce: `<p>Complète la fonction <code>sortie(x1, x2, w1, w2, seuil)</code> : elle calcule la somme pondérée <code>w1 * x1 + w2 * x2</code> et renvoie 1 si cette somme est strictement supérieure au seuil, 0 sinon.</p>`,
        depart: `def sortie(x1, x2, w1, w2, seuil):
    s = 0          # à compléter : la somme pondérée
    # à compléter : renvoyer 1 ou 0
    return 0

print(sortie(6, 5, 1, 1, 6))   # un message indésirable
print(sortie(5, 0, 1, 1, 6))   # la lettre du CDI`,
        solution: `def sortie(x1, x2, w1, w2, seuil):
    s = w1 * x1 + w2 * x2
    if s > seuil:
        return 1
    return 0

print(sortie(6, 5, 1, 1, 6))   # un message indésirable
print(sortie(5, 0, 1, 1, 6))   # la lettre du CDI`,
        tests: [{ appels: [["sortie(6, 5, 1, 1, 6)", "1"], ["sortie(5, 0, 1, 1, 6)", "0"], ["sortie(1, 0, 3, 2, 2)", "1"], ["sortie(1, 1, 1, 1, 2)", "0"]] }],
        indices: ["s = w1 * x1 + w2 * x2", "if s > seuil: return 1, sinon return 0. Attention : si s est égal au seuil, la sortie vaut 0."] },
      { t: "lecon", titre: "Des neurones assemblés en réseau",
        texte: `<p>Un neurone seul ne trace qu'une frontière droite. Pour des tâches plus complexes, on <strong>assemble</strong> de nombreux neurones en <strong>réseau</strong> : les sorties des neurones d'une couche deviennent les entrées des neurones de la couche suivante, jusqu'à la sortie du réseau.</p>
<p>Un réseau de reconnaissance de chiffres manuscrits reçoit par exemple les 784 pixels d'une image de 28 × 28 pixels, et compte environ cent mille paramètres. Les grands modèles de langage en comptent des milliards.</p>
<p>Personne ne règle ces paramètres à la main : un programme d'entraînement les ajuste automatiquement, à partir d'un très grand nombre d'exemples, pour réduire les erreurs. La méthode qu'il utilise n'est pas étudiée en seconde ; on peut l'observer avec un outil comme <strong>TensorFlow Playground</strong> (playground.tensorflow.org).</p>
<aside class="retenir">Les réseaux de neurones artificiels doivent leur nom à une inspiration lointaine du cerveau, mais ce ne sont que des calculs : des sommes pondérées comparées à des seuils, enchaînées un très grand nombre de fois.</aside>` },
      { t: "quiz", titre: "Compter les paramètres", intro: "Chaque neurone a un poids par entrée et un seuil.",
        questions: [
          { q: "Un réseau possède 4 entrées, une couche de 5 neurones, puis une couche de sortie de 3 neurones. Combien de paramètres ?", choix: ["12", "35", "43", "60"], bon: 2, expl: "Première couche : 4 × 5 poids + 5 seuils = 25. Couche de sortie : 5 × 3 + 3 = 18. Total : 43." },
          { q: "Une coopérative veut prédire si un melon est mûr à partir de trois mesures : couleur de l'écorce, fermeté et masse. Combien de valeurs le réseau reçoit-il en entrée ?", choix: ["1", "3", "10"], bon: 1, expl: "Une par descripteur. En sortie, un seul neurone suffit : mûr (1) ou pas mûr (0)." },
          { q: "De quoi la coopérative a-t-elle besoin pour faire ajuster les paramètres ?", choix: ["De photos de la coopérative.", "De nombreux melons variés, mesurés, dont on sait s'ils étaient mûrs.", "Du prix de vente des melons."], bon: 1, expl: "Des exemples étiquetés, de plusieurs variétés et saisons, avec une partie mise de côté pour le test." },
        ] },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Un neurone artificiel calcule…", choix: ["une moyenne de ses entrées.", "une somme pondérée de ses entrées, comparée à un seuil.", "le produit de ses entrées.", "le plus grand de ses poids."], bon: 1, expl: "Sortie 1 si la somme dépasse le seuil." },
          { q: "Avec w₁ = 2, w₂ = 1, le seuil 4 et les entrées 1 et 2, la sortie vaut…", choix: ["0, car s = 4 ne dépasse pas 4.", "1, car s = 4.", "1, car s = 5.", "0, car s = 3."], bon: 0, expl: "s = 2 × 1 + 1 × 2 = 4, qui n'est pas strictement supérieur à 4." },
          { q: "Les paramètres d'un neurone sont…", choix: ["ses entrées.", "ses poids et son seuil.", "sa sortie.", "ses exemples."], bon: 1, expl: "Ce sont eux qui sont ajustés." },
          { q: "Un poids négatif signifie que l'entrée correspondante…", choix: ["ne compte pas.", "fait baisser la somme.", "fait toujours sortir 1.", "est une erreur."], bon: 1, expl: "Comme le devoir de Samir." },
          { q: "Dans un réseau de neurones, les paramètres sont réglés…", choix: ["un par un, à la main.", "automatiquement, par un programme d'entraînement.", "au hasard, une fois pour toutes.", "par l'utilisateur à chaque question."], bon: 1, expl: "À partir d'un très grand nombre d'exemples." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Neurone artificiel.</strong> Il multiplie chaque entrée par un <strong>poids</strong>, additionne (somme pondérée s), puis compare s à un <strong>seuil</strong> : sortie 1 si s dépasse le seuil, 0 sinon.</p>
<p class="formule">s = w<sub>1</sub> x<sub>1</sub> + w<sub>2</sub> x<sub>2</sub> + …</p>
<p><strong>Paramètres.</strong> Les poids et le seuil. Les régler change le comportement du neurone : « et », « ou », filtre de messagerie.</p>
<p><strong>Limite.</strong> Un neurone seul sépare deux catégories par une ligne droite.</p>
<p><strong>Réseau.</strong> Des neurones assemblés en couches ; des milliers à des milliards de paramètres, ajustés automatiquement par un programme d'entraînement.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>calculer la sortie d'un neurone à partir des entrées, des poids et du seuil</li><li>régler poids et seuil pour réduire les erreurs</li><li>compter les paramètres d'un petit réseau</li><li>expliquer pourquoi un réseau n'est pas un cerveau</li></ul>` },
    ]
  },
  {
    id: "c3.4", num: "3.4", titre: "Tester un modèle, repérer ses biais", resume: "Tableau d'erreurs, coût des erreurs, représentativité, date de collecte",
    etapes: [
      { t: "qcm", titre: "La convocation disparue", q: "Le filtre de messagerie du lycée a classé indésirable la convocation de Léa au bac blanc : elle ne l'a jamais vue. Le même jour, il a laissé passer trois publicités. Quelle erreur a eu les conséquences les plus graves ?",
        choix: ["Les trois publicités laissées passer, car elles sont plus nombreuses.", "La convocation bloquée.", "Les deux erreurs se valent."], bon: 1,
        retours: ["Trois publicités font perdre quelques secondes ; une convocation manquée peut coûter une épreuve.", "", "Elles n'ont pas les mêmes conséquences."],
        expl: "Les erreurs d'un modèle n'ont pas toutes le même coût. Il ne suffit pas de les compter : il faut savoir lesquelles il commet." },
      { t: "lecon", titre: "Le tableau d'erreurs",
        texte: `<p>Pour un classifieur à deux catégories, on choisit l'une d'elles comme catégorie <strong>positive</strong> : celle que l'on cherche à repérer, ici « indésirable ». Chaque message de test tombe alors dans l'une des quatre cases du <strong>tableau d'erreurs</strong> :</p>
<table class="donnees large"><thead><tr><th></th><th>Classé indésirable</th><th>Classé légitime</th></tr></thead><tbody>
<tr><th>Vraiment indésirable</th><td>bien classé (vrai positif)</td><td><strong>faux négatif</strong> : un indésirable laissé passer</td></tr>
<tr><th>Vraiment légitime</th><td><strong>faux positif</strong> : un message légitime bloqué</td><td>bien classé (vrai négatif)</td></tr></tbody></table>
<p>Les deux erreurs n'ont pas le même coût. Pour un filtre de messagerie, un faux positif (une convocation bloquée) est plus grave qu'un faux négatif (une publicité de plus). Pour un détecteur de fumée, c'est l'inverse : un incendie non signalé est bien plus grave qu'une fausse alerte.</p>` },
      { t: "quiz", titre: "Lire un tableau d'erreurs",
        doc: `<p>Un filtre a été testé sur 100 messages mis de côté.</p><table class="donnees"><thead><tr><th></th><th>Classé indésirable</th><th>Classé légitime</th></tr></thead><tbody><tr><th>Vraiment indésirable</th><td>38</td><td>2</td></tr><tr><th>Vraiment légitime</th><td>5</td><td>55</td></tr></tbody></table>`,
        questions: [
          { q: "Combien de messages légitimes ont été bloqués ?", choix: ["2", "5", "38"], bon: 1, expl: "Ce sont les faux positifs." },
          { q: "Combien d'indésirables sont passés ?", choix: ["2", "5", "55"], bon: 0, expl: "Ce sont les faux négatifs." },
          { q: "Quelle est la proportion d'erreurs sur ces 100 messages ?", choix: ["2 %", "7 %", "93 %"], bon: 1, expl: "2 + 5 = 7 erreurs sur 100." },
          { q: "Sur les 60 messages légitimes, quelle part a été bloquée ?", choix: ["Environ 5 %", "Environ 8 %", "Environ 92 %"], bon: 1, expl: "5 ÷ 60 ≈ 0,083 : environ un message légitime sur douze n'arrive pas. Pour l'utilisateur, c'est ce chiffre qui compte." },
        ] },
      { t: "quiz", titre: "Régler le seuil", widget: "seuil",
        seuil: { etiquettes: ["indésirable", "légitime"], min: 0, max: 20, depart: 6,
          scores: [[4, 0], [6, 0], [7, 0], [9, 0], [11, 0], [12, 0], [13, 0], [15, 0], [16, 0], [19, 0], [0, 1], [1, 1], [2, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [8, 1], [10, 1]] },
        intro: "Le neurone réglé plus haut calcule pour chaque message un score : liens + majuscules. Voici 20 nouveaux messages, ronds pour les indésirables, carrés pour les légitimes. Déplace le seuil et observe le tableau d'erreurs.",
        questions: [
          { q: "Quel est le plus petit seuil pour lequel aucun message légitime n'est bloqué ?", choix: ["6", "8", "10", "12"], bon: 2, expl: "Le message légitime au score le plus élevé a 10 : il faut que le seuil soit au moins 10 pour qu'il ne le dépasse pas." },
          { q: "Avec ce seuil, combien d'indésirables passent ?", choix: ["0", "2", "4"], bon: 2, expl: "Les indésirables de score 4, 6, 7 et 9 ne dépassent pas 10." },
          { q: "Quel est le plus grand seuil pour lequel aucun indésirable ne passe ?", choix: ["3", "4", "6"], bon: 0, expl: "Le plus petit score d'indésirable est 4 : avec le seuil 3, il le dépasse. Mais 5 messages légitimes sont alors bloqués." },
          { q: "Que se passe-t-il quand on augmente le seuil ?", choix: ["Moins de faux positifs, mais plus de faux négatifs.", "Moins d'erreurs de toutes sortes.", "Plus de faux positifs, mais moins de faux négatifs."], bon: 0, expl: "Aucun seuil ne supprime les deux erreurs à la fois : choisir le seuil, c'est choisir quelle erreur on préfère commettre. C'est une décision humaine." },
        ] },
      { t: "tri", titre: "Quelle erreur coûte le plus ?", q: "Dans chaque situation, la catégorie positive est indiquée entre parenthèses. Quelle erreur a les conséquences les plus graves ?",
        categories: ["Le faux positif", "Le faux négatif"],
        items: [
          { txt: "Un détecteur de fumée (positif : incendie).", cat: 1, expl: "Un incendie non signalé peut tuer ; une fausse alerte dérange." },
          { txt: "Un filtre de messagerie (positif : indésirable).", cat: 0, expl: "Un message important bloqué coûte plus qu'une publicité de plus." },
          { txt: "Le freinage automatique d'une voiture (positif : obstacle).", cat: 1, expl: "Un obstacle non détecté provoque un accident. Un freinage inutile est gênant, et peut aussi être dangereux : c'est pourquoi le réglage est délicat." },
          { txt: "Un contrôle antidopage (positif : dopé).", cat: 0, expl: "Un sportif innocent serait sanctionné à tort : c'est pourquoi un résultat positif est toujours contrôlé par une seconde analyse." },
          { txt: "Le dépistage d'une maladie grave, suivi d'examens complémentaires (positif : malade).", cat: 1, expl: "Un malade non détecté n'est pas soigné ; une personne saine détectée à tort passe des examens qui lèveront le doute." },
        ] },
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
<ul><li><strong>des groupes peu présents</strong> : en 2018, l'étude <em>Gender Shades</em> a montré que plusieurs logiciels commerciaux d'analyse de visages se trompaient beaucoup plus souvent sur les femmes à la peau foncée, peu nombreuses dans leurs données ;</li><li><strong>des langues ou des façons de parler</strong> : un système de reconnaissance vocale entraîné surtout sur des voix d'adultes à l'accent standard comprend moins bien les enfants ou les accents régionaux ;</li><li><strong>des situations rares</strong> : neige, nuit, chantier, pour une voiture.</li></ul>
<p>On parle de <strong>biais</strong> quand les erreurs se concentrent ainsi sur certains groupes ou certaines situations.</p>
<p>Les données ont aussi une <strong>date de fin de collecte</strong>. Un modèle entraîné sur des données anciennes reproduit le monde tel qu'il était : un modèle de prévision de fréquentation des transports réglé avant 2020 s'est trompé lourdement pendant les confinements.</p>` },
      { t: "quiz", titre: "Le filtre et les messages en anglais",
        intro: "Le filtre du lycée a été entraîné sur des messages en français. Cette année, une classe accueille des élèves en échange, qui reçoivent beaucoup de messages en anglais.",
        doc: `<table class="donnees"><thead><tr><th>Messages de test</th><th>Nombre</th><th>Erreurs</th></tr></thead><tbody><tr><td>en français</td><td>200</td><td>6</td></tr><tr><td>en anglais</td><td>20</td><td>7</td></tr><tr><th>Total</th><th>220</th><th>13</th></tr></tbody></table>`,
        questions: [
          { q: "Quel est le taux d'erreur sur les messages en français ?", choix: ["3 %", "6 %", "30 %"], bon: 0, expl: "6 ÷ 200 = 0,03." },
          { q: "Et sur les messages en anglais ?", choix: ["7 %", "20 %", "35 %"], bon: 2, expl: "7 ÷ 20 = 0,35 : plus d'un message sur trois." },
          { q: "Le fabricant annonce « environ 6 % d'erreurs ». Pourquoi ce chiffre est-il trompeur ?", choix: ["Il est faux.", "Il est exact (13 ÷ 220 ≈ 6 %), mais il cache que les élèves en échange subissent dix fois plus d'erreurs.", "Il ne compte que les faux positifs."], bon: 1, expl: "Un taux global peut masquer un biais : il faut mesurer les erreurs groupe par groupe." },
          { q: "Que faire ?", choix: ["Rien : 6 %, c'est peu.", "Ajouter au jeu d'entraînement des messages en anglais étiquetés, puis mesurer à nouveau les erreurs dans chaque groupe.", "Interdire les messages en anglais."], bon: 1, expl: "Le biais vient d'une mauvaise couverture des données : on la corrige à la source." },
        ] },
      { t: "tri", titre: "Où le système se trompera-t-il davantage ?", q: "Chaque système risque de se tromper davantage dans une situation. Le problème vient-il surtout de la composition des données, ou de leur date de collecte ?",
        categories: ["La composition des données", "La date de collecte"],
        items: [
          { txt: "Un détecteur de mélanomes réglé surtout sur des photos de peaux claires, utilisé sur des peaux foncées.", cat: 0, expl: "Un groupe mal représenté dans les exemples." },
          { txt: "Un système qui prévoit la fréquentation d'un réseau de bus, réglé sur les années 2015 à 2019, utilisé au printemps 2020.", cat: 1, expl: "Le monde a changé après la collecte." },
          { txt: "Une reconnaissance vocale réglée sur des voix d'adultes, utilisée par des enfants.", cat: 0, expl: "Les voix d'enfants manquaient dans les données." },
          { txt: "Un système d'estimation des prix des logements réglé sur des ventes vieilles de dix ans.", cat: 1, expl: "Les prix ont évolué depuis." },
          { txt: "Un détecteur de piétons réglé sur des images prises de jour, utilisé la nuit.", cat: 0, expl: "Une situation absente des exemples." },
        ] },
      { t: "quiz", titre: "Identifier des personnes ?",
        intro: "Une ville envisage d'utiliser un logiciel d'analyse de visages pour identifier des personnes recherchées sur les images de ses caméras. Les essais montrent qu'il se trompe nettement plus souvent sur certains groupes de personnes.",
        questions: [
          { q: "D'où vient probablement cette différence ?", choix: ["Des caméras de la ville.", "Des données d'entraînement, où ces groupes étaient peu présents.", "Du hasard."], bon: 1, expl: "Comme dans l'étude Gender Shades." },
          { q: "Ici, quelle erreur serait la plus grave ?", choix: ["Ne pas reconnaître une personne recherchée.", "Désigner à tort une personne qui passe comme une personne recherchée.", "Les deux se valent."], bon: 1, expl: "Un faux positif peut conduire à contrôler, voire à arrêter, un innocent. Et ces erreurs retomberaient plus souvent sur les mêmes groupes." },
          { q: "Quelle question faut-il poser avant de déployer un tel système ?", choix: ["Combien coûte le logiciel ?", "Quelles sont ses erreurs, mesurées groupe par groupe, et que se passe-t-il pour une personne désignée à tort ?", "Les caméras sont-elles en couleur ?"], bon: 1, expl: "En Europe, l'identification biométrique à distance en temps réel dans l'espace public par la police est d'ailleurs en principe interdite." },
        ] },
      { t: "ordre", texte: true, titre: "De la collecte à l'utilisation", q: "Remets dans l'ordre les étapes de la construction du filtre de messagerie.",
        lignes: ["Collecter des messages et mesurer leurs descripteurs (liens, majuscules).", "Faire étiqueter chaque message par des personnes.", "Mettre de côté une partie des messages pour le test.", "Entraîner : ajuster les paramètres sur les autres messages.", "Tester : compter les erreurs sur les messages mis de côté.", "Utiliser le filtre sur les nouveaux messages."],
        expl: "Chaque étape demande des choix humains : quels messages collecter, quels descripteurs, qui étiquette, quel seuil. C'est à chaque étape que des biais peuvent s'introduire." },
      { t: "lecon", titre: "Ta production : le schéma du filtre",
        texte: `<p>Sur une feuille, ou avec l'outil de ton choix, réalise le <strong>schéma des étapes</strong> du filtre construit dans cette question, de la collecte des messages à son utilisation.</p>
<p>À chaque étape, note :</p>
<ul><li>ce qui entre et ce qui sort (des messages, des nombres, des étiquettes, un arbre…) ;</li><li>le <strong>choix</strong> qui y est fait, et <strong>qui</strong> le fait : une personne, ou un programme ;</li><li>une <strong>source d'erreur</strong> possible à cette étape.</li></ul>
<p>Pour vérifier ton schéma : apparaissent-ils tous ? Les descripteurs, les étiquettes, les données d'entraînement et de test, les paramètres, le tableau d'erreurs.</p>` },
      { t: "quiz", titre: "QCM d'auto-évaluation",
        questions: [
          { q: "Pour un filtre dont la catégorie positive est « indésirable », un faux positif est…", choix: ["un message indésirable laissé passer.", "un message légitime classé indésirable.", "un message bien classé.", "un message sans lien."], bon: 1, expl: "Le filtre a dit « positif » à tort." },
          { q: "En augmentant le seuil d'un filtre, on obtient en général…", choix: ["plus de faux positifs.", "moins de faux positifs et plus de faux négatifs.", "moins d'erreurs de toutes sortes.", "les mêmes erreurs."], bon: 1, expl: "Choisir un seuil, c'est choisir quelle erreur on préfère." },
          { q: "Un jeu de données représentatif…", choix: ["contient beaucoup de données.", "couvre toutes les situations dans lesquelles le modèle sera utilisé.", "a été étiqueté par une seule personne.", "ne contient que des données récentes."], bon: 1, expl: "La quantité ne suffit pas." },
          { q: "Un biais, au sens de ce chapitre, apparaît quand…", choix: ["le modèle fait au moins une erreur.", "les erreurs se concentrent sur des groupes ou des situations mal couverts par les données.", "les étiquettes sont en anglais.", "le modèle est trop lent."], bon: 1, expl: "On le repère en mesurant les erreurs groupe par groupe." },
          { q: "La date de fin de collecte des données compte parce que…", choix: ["les fichiers anciens sont plus lourds.", "le modèle reproduit le monde tel qu'il était à cette date.", "les données expirent.", "elle fixe le seuil."], bon: 1, expl: "Si le monde change, le modèle se trompe davantage." },
        ] },
      { t: "lecon", synthese: true, titre: "Fiche synthèse",
        texte: `<p><strong>Tableau d'erreurs.</strong> Pour deux catégories, on choisit la catégorie <strong>positive</strong>. Un <strong>faux positif</strong> est classé positif à tort ; un <strong>faux négatif</strong> est un positif manqué.</p>
<p><strong>Coût des erreurs.</strong> Les deux erreurs n'ont pas les mêmes conséquences. Le <strong>seuil</strong> fait passer de l'une à l'autre : le choisir est une décision humaine.</p>
<p><strong>Représentativité.</strong> Un modèle reproduit les particularités de ses données. Il se trompe davantage sur les groupes, langues et situations mal couverts : c'est un <strong>biais</strong>. Un taux d'erreur global peut le cacher ; on mesure groupe par groupe.</p>
<p><strong>Date de collecte.</strong> Un modèle reproduit le monde tel qu'il était à la fin de la collecte.</p>
<p><strong>Les étapes.</strong> Collecter, étiqueter, mettre de côté, entraîner, tester, utiliser : chacune repose sur des choix humains.</p>
<p><strong>Je sais…</strong></p><ul class="je-sais"><li>lire et remplir un tableau d'erreurs</li><li>dire quelle erreur est la plus grave dans une situation</li><li>expliquer l'effet du seuil</li><li>repérer où un système risque de se tromper davantage, et pourquoi</li><li>décrire les étapes de construction d'un classifieur</li></ul>` },
    ]
  },
  ]
},
{
  id: "p4", titre: "Comment une IA générative produit-elle du texte, et peut-on lui faire confiance ?", sous: "Jetons et modèle bigramme ; fournisseur, déployeur et instructions cachées ; usage réfléchi",
  chapitres: [{ id: "c4", num: "4", titre: "Générer, ajuster, faire confiance", resume: "", etapes: [] }]
},
{
  id: "p5", titre: "Que faut-il pour traiter, transmettre et stocker les données, et à quel coût pour l'environnement ?", sous: "Réseaux et centres de données ; copies et souveraineté ; cybersécurité ; impacts et sobriété",
  chapitres: [{ id: "c5", num: "5", titre: "Infrastructures, sécurité, environnement", resume: "", etapes: [] }]
},
];

const DEFIS = { id: "defis", titre: "Défis", resume: "", etapes: [] };
