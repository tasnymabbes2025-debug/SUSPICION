/* codex.c - encyclopédie interactive de l'IA, quiz et scénarios de décision. */

#include "codex.h"

const char *CODEX_CATEGORIES[NB_CATEGORIES_CODEX] = {
    "A. Fondements de l’intelligence artificielle",
    "B. Fonctionnement technique",
    "C. IA avancée et technologies émergentes",
    "D. IA et société"
};
const char *CODEX_CAT_COURT[NB_CATEGORIES_CODEX] = { "Fondements", "Technique", "IA avancée", "Société" };

const char *LABO_NOMS[NB_LABS] = {
    "Le neurone", "Réseau de neurones", "Régression et gradient", "Surapprentissage",
    "Clusters et voisins", "Apprentissage par renforcement", "Comprendre une phrase", "Génération de texte",
    "Biais et équité", "Arbre de décision de Mnémosyne"
};
const char *LABO_DESC[NB_LABS] = {
    "Réglez poids et biais d’un neurone artificiel, observez la droite de décision.",
    "Entraînez en direct un réseau multicouche, voyez la frontière et les couches.",
    "Placez des points : la machine descend le gradient vers la meilleure droite.",
    "Ajustez un polynôme : trop simple, juste, ou trop flexible ?",
    "k-means et k-NN : regroupez et classez des points sans (ou avec) étiquettes.",
    "Un agent apprend, par essais et erreurs, à rejoindre la bibliothèque.",
    "Tokens, mots vides, intentions : comment Mnémosyne vous comprend.",
    "Un modèle à bigrammes, ancêtre minuscule des LLM : température et probabilités.",
    "Un recrutement automatique est biaisé : à vous de le corriger.",
    "Le vrai arbre de décision qui fait mentir ou avouer les suspects du jeu."
};

/* ====================================================================
   FICHES
   ==================================================================== */
const Fiche CODEX_FICHES[] = {
/* ---------- A. Fondements ---------- */
{0, "Qu’est-ce que l’IA ?", "Faire accomplir à une machine des tâches qui demandent de l’intelligence.",
 "L’intelligence artificielle regroupe les méthodes qui permettent à un ordinateur de percevoir, raisonner, apprendre ou décider. "
 "Elle ne désigne pas une technologie unique mais une famille : règles logiques, statistiques, réseaux de neurones. "
 "On distingue l’IA étroite, spécialisée dans une tâche (reconnaître un visage, traduire), de l’IA générale, hypothétique, capable de tout apprendre. "
 "Toutes les IA actuelles sont étroites, même si certaines semblent très polyvalentes.",
 "L’IA est un ensemble de techniques, pas une entité pensante.", LAB_ARBRE},
{0, "Histoire : de Turing aux hivers", "Soixante-dix ans de promesses, de déceptions et de rebonds.",
 "En 1950, Alan Turing propose un test pour juger si une machine « pense ». Le terme « intelligence artificielle » apparaît en 1955 et la conférence de Dartmouth, en 1956, "
 "fonde la discipline. Le perceptron de Rosenblatt (1958) apprend à classer, mais Minsky et Papert montrent en 1969 qu’un neurone seul ne sait pas résoudre le XOR. "
 "Suivent deux « hivers de l’IA », périodes de désillusion et de financements réduits. Les systèmes experts des années 1980 puis l’apprentissage profond des années 2010 relancent le domaine.",
 "L’IA avance par vagues : enthousiasme, limites, nouvelle idée.", LAB_NEURONE},
{0, "Les générations de l’IA", "Du raisonnement par règles à l’apprentissage sur d’immenses données.",
 "Première génération (1950-1980) : IA symbolique, des règles écrites à la main. Deuxième (années 1980) : systèmes experts, bases de connaissances d’un domaine précis. "
 "Troisième (1990-2010) : apprentissage statistique, la machine déduit les règles des données. Quatrième (depuis 2012) : apprentissage profond, grâce aux GPU et aux grands jeux de données. "
 "Cinquième (depuis 2017) : modèles génératifs fondés sur les transformers. Mnémosyne mélange les générations : règles pour expliquer, apprentissage pour prédire.",
 "Chaque génération corrige les faiblesses de la précédente.", LAB_ARBRE},
{0, "Fondements mathématiques", "Quatre piliers : algèbre, probabilités, optimisation, information.",
 "L’algèbre linéaire représente données et poids sous forme de vecteurs et de matrices : un réseau n’est qu’une suite de produits matriciels. "
 "Les probabilités modélisent l’incertitude : un classifieur ne dit pas « oui » mais « oui à 87 % ». "
 "L’analyse et l’optimisation fournissent la descente de gradient, qui ajuste les paramètres pour réduire l’erreur. "
 "La théorie de l’information, avec l’entropie et l’entropie croisée, mesure la surprise d’une prédiction.",
 "Apprendre, c’est minimiser une erreur mesurée mathématiquement.", LAB_REGRESSION},
{0, "Fondements informatiques", "Algorithmes, structures de données, puissance de calcul.",
 "Un algorithme est une suite d’étapes précises. En IA, la complexité compte : un modèle doit tenir dans la mémoire et se calculer dans un temps raisonnable. "
 "Les cartes graphiques (GPU) exécutent des milliers d’opérations en parallèle, ce qui a rendu l’apprentissage profond praticable. "
 "Les données sont stockées, nettoyées et versionnées comme du code. Sans cette ingénierie, aucun modèle ne sort du laboratoire.",
 "Une IA, c’est aussi de l’ingénierie : données, calcul, déploiement.", -1},
{0, "Algorithmes d’apprentissage", "Régressions, arbres, voisins, machines à vecteurs de support.",
 "La régression linéaire prédit une valeur à partir d’une droite. Les arbres de décision enchaînent des questions oui/non, lisibles par un humain. "
 "Les k plus proches voisins classent un point d’après ses voisins. Les forêts aléatoires combinent de nombreux arbres. "
 "Les réseaux de neurones, plus flexibles, apprennent des relations très complexes. Choisir un modèle, c’est arbitrer entre précision, vitesse et explicabilité.",
 "Pas de modèle universel : le choix dépend du problème.", LAB_CLUSTER},
{0, "Le Machine Learning", "Laisser la machine déduire les règles à partir d’exemples.",
 "Au lieu de programmer des règles, on fournit des exemples et un objectif ; un algorithme ajuste des paramètres pour y répondre. "
 "Le cycle : collecter des données, choisir un modèle, l’entraîner, l’évaluer sur des données jamais vues, le déployer, le surveiller. "
 "Le modèle généralise bien s’il fonctionne aussi sur de nouveaux cas, pas seulement sur ceux qu’il a déjà rencontrés.",
 "Apprendre, c’est généraliser au-delà des exemples.", LAB_SURAPP},
{0, "Les réseaux de neurones", "Des neurones artificiels reliés en couches.",
 "Un neurone artificiel calcule une somme pondérée de ses entrées, ajoute un biais, puis applique une fonction d’activation. "
 "Relier beaucoup de neurones en couches permet d’apprendre des frontières de décision courbes. "
 "Le théorème d’approximation universelle garantit qu’un réseau assez large peut approcher presque n’importe quelle fonction. "
 "Les poids sont ajustés par rétropropagation. Essayez le laboratoire : un seul neurone échoue au XOR, deux couches y arrivent.",
 "Un neurone trace une droite ; un réseau compose des droites en formes complexes.", LAB_RESEAU},
{0, "Le Deep Learning", "Des réseaux profonds qui apprennent leurs propres caractéristiques.",
 "Dans un réseau profond, chaque couche transforme la sortie de la précédente. Les premières détectent des motifs simples (bords, sons), les suivantes des motifs de plus en plus abstraits (visages, mots). "
 "Cette hiérarchie évite d’écrire à la main les caractéristiques. L’essor date de 2012, quand AlexNet gagne le concours ImageNet grâce aux GPU. "
 "Prix à payer : beaucoup de données, beaucoup de calcul, et des décisions difficiles à expliquer.",
 "La profondeur permet d’apprendre des représentations, au prix de l’opacité.", LAB_RESEAU},
{0, "Traitement du langage naturel", "Faire comprendre à la machine la langue humaine.",
 "Le NLP découpe le texte en unités (tokens), les normalise, puis les représente par des nombres. "
 "Les approches anciennes comptent les mots (sac de mots) ; les modernes utilisent des plongements, des vecteurs où deux mots proches par le sens sont proches dans l’espace. "
 "Applications : traduction, résumé, analyse de sentiments, assistants. Mnémosyne, elle, reconnaît des intentions par comparaison de mots-clés.",
 "Pour une machine, comprendre commence par transformer des mots en nombres.", LAB_NLP},
{0, "La vision par ordinateur", "Donner des yeux aux machines.",
 "Une image est une grille de pixels. Les réseaux convolutifs (CNN) y glissent de petits filtres qui détectent bords, textures, formes. "
 "Ils servent à reconnaître des objets, lire des radiographies, guider un véhicule. "
 "Les erreurs peuvent être surprenantes : un autocollant bien placé trompe parfois un modèle. La vision artificielle ne « voit » pas, elle corrèle.",
 "Un CNN extrait des motifs locaux, puis les combine.", LAB_RESEAU},
{0, "L’IA générative", "Créer du texte, des images, de la musique, du code.",
 "Un modèle génératif apprend la distribution d’un ensemble de données, puis en tire de nouveaux exemples plausibles. "
 "Les grands modèles de langage prédisent le mot suivant ; les modèles de diffusion partent d’un bruit et le « débruitent » étape par étape jusqu’à obtenir une image. "
 "Ils produisent du plausible, pas forcément du vrai : d’où les erreurs appelées hallucinations.",
 "Générer, c’est échantillonner ce qui est probable.", LAB_LM},

/* ---------- B. Fonctionnement technique ---------- */
{1, "Collecte et préparation des données", "80 % du travail d’un projet d’IA.",
 "Les données viennent de capteurs, de bases, de la saisie humaine. Il faut les nettoyer (valeurs manquantes, doublons, erreurs), les normaliser et parfois les étiqueter. "
 "On les sépare en trois parties : entraînement, validation pour régler le modèle, test pour l’évaluer honnêtement. "
 "Des données mal choisies produisent un modèle biaisé : « garbage in, garbage out ».",
 "La qualité des données fixe le plafond de la qualité du modèle.", LAB_BIAIS},
{1, "L’entraînement", "Ajuster des millions de paramètres pour réduire une erreur.",
 "On définit une fonction de perte qui mesure l’écart entre prédiction et réalité. L’algorithme de descente de gradient modifie chaque paramètre dans la direction qui diminue cette perte. "
 "La rétropropagation, popularisée en 1986, calcule efficacement ces directions couche après couche. Le taux d’apprentissage règle la taille des pas : trop grand, on diverge ; trop petit, on stagne.",
 "Entraîner = descendre une colline d’erreur, pas à pas.", LAB_REGRESSION},
{1, "Supervisé et non supervisé", "Avec ou sans étiquettes.",
 "En apprentissage supervisé, chaque exemple a la bonne réponse : classer des courriels en spam ou non, prédire un prix. "
 "En non supervisé, il n’y a pas de réponse : la machine regroupe ou résume, comme k-means qui forme des groupes de points proches. "
 "Entre les deux, l’apprentissage semi- et auto-supervisé, au cœur des grands modèles, invente ses propres étiquettes à partir des données.",
 "Supervisé : prédire une réponse connue. Non supervisé : découvrir une structure.", LAB_CLUSTER},
{1, "Apprentissage par renforcement", "Apprendre par essais, erreurs et récompenses.",
 "Un agent agit dans un environnement, reçoit des récompenses ou des pénalités, et apprend une politique qui maximise ses gains à long terme. "
 "Le Q-learning mémorise la valeur de chaque action dans chaque état et la corrige à chaque expérience. "
 "Il faut équilibrer exploration (tester) et exploitation (utiliser ce qu’on sait). AlphaGo a battu un champion du monde en 2016 en combinant renforcement et réseaux profonds.",
 "Exploration contre exploitation : le dilemme central.", LAB_RL},
{1, "Architectures de réseaux", "Couches denses, convolutives, récurrentes, transformers.",
 "Les couches denses relient tous les neurones. Les couches convolutives exploitent la structure des images. Les réseaux récurrents traitent des séquences pas à pas. "
 "Depuis 2017, les transformers utilisent l’attention : chaque élément d’une séquence pondère l’importance de tous les autres, en parallèle. "
 "Les fonctions d’activation (sigmoïde, tanh, ReLU) introduisent la non-linéarité sans laquelle empiler des couches ne servirait à rien.",
 "Sans non-linéarité, dix couches valent une seule.", LAB_RESEAU},
{1, "Inférence et prédiction", "Utiliser le modèle une fois entraîné.",
 "L’inférence applique le modèle figé à une nouvelle entrée : un seul passage avant dans le réseau, sans ajuster les poids. "
 "Elle doit être rapide et peu coûteuse, surtout sur téléphone ou dans une voiture. Le modèle renvoie souvent une probabilité ; "
 "un seuil la transforme en décision. Déplacer le seuil change l’équilibre entre fausses alertes et oublis.",
 "Le seuil de décision est un choix humain, pas mathématique.", LAB_BIAIS},
{1, "Optimisation des modèles", "Hyperparamètres, régularisation, compression.",
 "Les hyperparamètres (taux d’apprentissage, taille du réseau, nombre d’époques) ne s’apprennent pas : on les explore. "
 "La régularisation freine le surapprentissage : pénalisation des poids, dropout, arrêt précoce. "
 "Des optimiseurs comme Adam adaptent le pas. Pour déployer, on compresse : quantification, élagage, distillation d’un grand modèle vers un petit.",
 "Un bon modèle est aussi simple que possible, mais pas plus.", LAB_SURAPP},
{1, "Évaluer un modèle", "Mesurer honnêtement, avec les bonnes métriques.",
 "L’exactitude (accuracy) compte les bonnes réponses, mais trompe si les classes sont déséquilibrées : un détecteur de maladie rare qui répond toujours « sain » a 99 % d’exactitude. "
 "On utilise alors précision, rappel, F1 et la matrice de confusion. La validation croisée limite la chance. "
 "Toujours évaluer sur des données que le modèle n’a jamais vues.",
 "Une métrique unique ne dit jamais toute la vérité.", LAB_SURAPP},
{1, "Limites et erreurs", "Surapprentissage, dérive, hallucinations, boîtes noires.",
 "Un modèle peut apprendre le bruit plutôt que le signal (surapprentissage), se dégrader quand le monde change (dérive des données), inventer des faits plausibles (hallucination) ou rester inexplicable. "
 "Il ignore ce qu’il ne sait pas : il répond quand même, avec aplomb. Une IA fiable s’accompagne de tests, de surveillance, d’humains dans la boucle et d’explications.",
 "La confiance affichée par un modèle n’est pas la preuve qu’il a raison.", LAB_SURAPP},

/* ---------- C. IA avancée ---------- */
{2, "Les grands modèles de langage (LLM)", "Des transformers entraînés à prédire le mot suivant.",
 "Un LLM découpe le texte en tokens et apprend, sur des milliers de milliards de mots, à prédire le suivant. De cette tâche simple émergent résumé, traduction, code. "
 "La température règle le hasard : basse, il choisit le plus probable ; haute, il explore. "
 "Un affinage avec retours humains aligne ses réponses sur nos attentes. Limites : hallucinations, fenêtre de contexte finie, connaissances figées à la date d’entraînement.",
 "Un LLM calcule du probable ; la vérification reste à notre charge.", LAB_LM},
{2, "L’IA multimodale", "Texte, image, son et vidéo dans un même modèle.",
 "Les modèles multimodaux projettent différents types de données dans un espace commun, où une photo de chat et le mot « chat » sont voisins. "
 "Ils peuvent décrire une image, répondre à une question sur un schéma, générer une image depuis une phrase ou transcrire et comprendre une conversation. "
 "Chaque modalité ajoute des sources d’erreurs et de biais.",
 "Un espace commun relie des formes d’information différentes.", LAB_NLP},
{2, "Agents autonomes", "Des IA qui planifient, utilisent des outils et agissent.",
 "Un agent combine un modèle, une mémoire, des outils (recherche, calcul, code) et une boucle : observer, décider, agir, évaluer. "
 "Il peut mener des tâches en plusieurs étapes sans qu’on le guide à chaque pas. "
 "L’autonomie pose des questions de contrôle : limites d’action, journalisation, validation humaine pour les décisions irréversibles.",
 "Plus un agent est autonome, plus il faut des garde-fous.", LAB_RL},
{2, "Systèmes multi-agents", "Plusieurs IA qui coopèrent ou se font concurrence.",
 "Dans un système multi-agents, des agents spécialisés se répartissent les tâches : l’un cherche, l’autre vérifie, un troisième rédige. "
 "On les retrouve en logistique, en robotique d’essaim, dans les jeux. "
 "Les comportements collectifs peuvent émerger sans être programmés, y compris des comportements indésirables, d’où l’importance de simuler avant de déployer.",
 "L’intelligence collective peut dépasser celle de chaque agent, ou la fausser.", LAB_RL},
{2, "IA conversationnelle", "Dialoguer en langage naturel.",
 "Un agent conversationnel reconnaît l’intention de l’utilisateur, extrait les informations utiles, choisit une réponse, la formule. "
 "Les premiers fonctionnaient par règles (ELIZA, 1966), les actuels par modèles de langage. "
 "Les bons assistants savent dire « je ne sais pas » et citer leurs sources. Dans le jeu, vous avez parlé à un système à intentions : essayez de voir ce qu’il a compris.",
 "Converser, c’est comprendre l’intention avant de formuler une réponse.", LAB_NLP},
{2, "Symbolique et connexionniste", "Règles contre neurones, et leur réconciliation.",
 "L’IA symbolique manipule des symboles et des règles : explicable, rigoureuse, mais rigide. L’IA connexionniste apprend des motifs dans des réseaux de neurones : souple, puissante, mais opaque. "
 "L’approche neuro-symbolique les combine : le réseau perçoit, les règles raisonnent. Le moteur d’inférence de ce jeu, ses 8 règles SI/ALORS, est purement symbolique.",
 "Les deux familles se complètent : l’une apprend, l’autre explique.", LAB_ARBRE},
{2, "L’intelligence artificielle générale", "Une IA capable de tout apprendre, comme un humain ?",
 "L’AGI est un système qui accomplirait n’importe quelle tâche intellectuelle humaine, avec une capacité d’apprendre en autonomie. "
 "Elle n’existe pas. Les experts divergent sur sa faisabilité, son calendrier et sa définition même. "
 "Les débats portent sur la sécurité : comment s’assurer qu’un système plus capable que nous poursuive bien nos objectifs ? C’est le problème de l’alignement.",
 "L’AGI est un horizon débattu, pas un produit.", -1},
{2, "Perspectives futures", "Où va l’IA ?",
 "Pistes de recherche : modèles plus efficaces et frugaux, raisonnement fiable, IA embarquée, modèles scientifiques (repliement de protéines, matériaux, climat), interfaces vocales et agents. "
 "Les règlementations se mettent en place, avec en Europe un cadre fondé sur les niveaux de risque. "
 "Le futur dépendra moins de la technique que des choix collectifs : à qui l’IA profite-t-elle, qui en répond ?",
 "Le futur de l’IA est un choix de société autant qu’un progrès technique.", -1},

/* ---------- D. IA et société ---------- */
{3, "IA et médecine", "Aider à détecter, diagnostiquer, découvrir.",
 "L’IA lit des radiographies et des images de rétine, prédit des complications, accélère la découverte de médicaments. "
 "Le système AlphaFold a prédit la forme de centaines de millions de protéines. "
 "Mais une IA médicale doit être validée cliniquement, expliquer ses résultats et rester sous contrôle du soignant : l’erreur se paie en vies.",
 "En médecine, l’IA assiste, le soignant décide.", LAB_BIAIS},
{3, "IA et éducation", "Tuteurs personnalisés, mais vigilance.",
 "Des tuteurs adaptent la difficulté au rythme de chaque élève, corrigent, expliquent autrement. "
 "Risques : dépendance, triche, recueil de données d’enfants, uniformisation. "
 "L’enjeu est de former à utiliser l’IA avec esprit critique, pas de l’interdire ni de lui déléguer la réflexion.",
 "L’IA doit augmenter l’apprentissage, pas le remplacer.", LAB_NLP},
{3, "IA, industrie et recherche", "Maintenance prédictive, robotique, science assistée.",
 "Dans l’industrie : détection de défauts, maintenance prédictive, optimisation logistique, robots. "
 "En recherche : analyse de grandes masses d’observations, simulation, hypothèses suggérées par des modèles. "
 "Le gain de productivité est réel, la reproductibilité et la transparence des méthodes restent à garantir.",
 "L’IA devient un instrument scientifique à valider comme les autres.", LAB_CLUSTER},
{3, "Éthique et responsabilité", "Qui répond d’une décision automatisée ?",
 "Principes largement partagés : bénéfice pour les personnes, équité, transparence, contrôle humain, responsabilité. "
 "Quand une IA se trompe, la responsabilité doit pouvoir être attribuée : concepteur, exploitant, utilisateur. "
 "Un audit indépendant et la documentation du modèle (données, limites, usages) sont des garde-fous concrets. Sarah, dans le dossier, en avait fait la liste.",
 "Une décision automatisée reste une décision humaine déléguée.", LAB_BIAIS},
{3, "Données personnelles et vie privée", "Consentement, minimisation, droit à l’oubli.",
 "En Europe, le RGPD impose une base légale, une finalité précise, la minimisation (ne collecter que le nécessaire), le droit d’accès et d’effacement. "
 "Les modèles peuvent mémoriser des informations personnelles et les restituer. "
 "Anonymiser est difficile : croiser quelques informations suffit parfois à réidentifier quelqu’un. Le projet Mnémosyne a enfreint tous ces principes.",
 "Collecter « au cas où » est le contraire de la protection des données.", LAB_BIAIS},
{3, "Biais algorithmiques", "Les modèles reproduisent, parfois amplifient, les biais des données.",
 "Un modèle apprend ce qu’on lui montre. Si l’historique est discriminant, le modèle l’est aussi. "
 "Des études publiées ont montré des taux d’erreur plus élevés de la reconnaissance faciale sur certaines populations (travaux Gender Shades, 2018) "
 "et des scores de risque pénal inégaux selon les groupes (enquête sur COMPAS, 2016). "
 "Corriger passe par des données représentatives, des métriques par groupe, des audits et de l’humilité.",
 "Un modèle n’est pas neutre parce qu’il est mathématique.", LAB_BIAIS},
{3, "Risques et limites", "Désinformation, surveillance, dépendance, sécurité.",
 "Risques : contenus truqués très réalistes, surveillance de masse, décisions opaques, cyberattaques assistées, concentration du pouvoir. "
 "Il existe aussi des risques écologiques : l’entraînement et l’usage consomment énergie et eau. "
 "Réponses : réglementation proportionnée au risque, évaluation avant déploiement, recherche en sécurité, éducation du public.",
 "Il faut juger une IA à ses usages et à ses effets, pas à ses promesses.", LAB_BIAIS},
{3, "Travail et société", "Des métiers qui changent, des tâches qui se déplacent.",
 "L’IA automatise des tâches plutôt que des métiers entiers : rédaction, tri, analyse, programmation. "
 "Certains emplois disparaissent, d’autres apparaissent, la plupart se transforment. "
 "Le défi est la transition : formation continue, partage des gains, dialogue social. Les risques d’inégalités dépendent de décisions politiques autant que techniques.",
 "La technologie propose, la société dispose.", -1},
};
const int CODEX_NB_FICHES = (int)(sizeof CODEX_FICHES / sizeof CODEX_FICHES[0]);

/* ====================================================================
   QUIZ : 8 questions par section
   ==================================================================== */
const QuizQuestion QUIZ_QUESTIONS[] = {
/* A. Fondements */
{0, "En quelle année le terme « intelligence artificielle » est-il officiellement adopté lors d’une conférence ?",
 {"1950", "1956", "1969", "1997"}, 1, "La conférence de Dartmouth, en 1956, fonde la discipline. 1950 est l’article de Turing."},
{0, "Que démontrent Minsky et Papert en 1969 à propos du perceptron simple ?",
 {"Qu’il apprend trop lentement", "Qu’il ne peut pas résoudre le XOR", "Qu’il est trop coûteux", "Qu’il est inexplicable"}, 1,
 "Un neurone seul trace une droite : il ne sépare pas les classes du XOR. Il faut au moins une couche cachée."},
{0, "Quelle génération de l’IA repose sur des règles écrites à la main ?",
 {"L’IA symbolique", "L’apprentissage profond", "Les transformers", "L’apprentissage par renforcement"}, 0,
 "L’IA symbolique manipule des symboles et des règles SI/ALORS, comme le moteur d’inférence de ce jeu."},
{0, "Que fait une fonction d’activation dans un réseau de neurones ?",
 {"Elle stocke les données", "Elle ajoute de la non-linéarité", "Elle supprime les poids", "Elle choisit le jeu de données"}, 1,
 "Sans non-linéarité, empiler des couches équivaudrait à une seule transformation linéaire."},
{0, "Qu’est-ce qui caractérise l’apprentissage profond ?",
 {"Des règles écrites par des experts", "Des réseaux à nombreuses couches qui apprennent leurs représentations", "Un seul neurone", "L’absence de données"}, 1,
 "La profondeur permet d’apprendre des représentations de plus en plus abstraites."},
{0, "Que signifie « token » en NLP ?",
 {"Un mot de passe", "Une unité de texte (mot, morceau de mot, ponctuation)", "Une image", "Un poids du réseau"}, 1,
 "Le texte est découpé en tokens avant d’être converti en nombres."},
{0, "Quelle technique de vision utilise de petits filtres glissants sur l’image ?",
 {"Les arbres de décision", "Les réseaux convolutifs (CNN)", "Le k-means", "Le Q-learning"}, 1,
 "Les convolutions détectent des motifs locaux : bords, textures, formes."},
{0, "Un modèle génératif de texte produit…",
 {"Toujours des faits vérifiés", "Des suites plausibles, pas forcément vraies", "Uniquement des citations", "Des résultats identiques à chaque fois"}, 1,
 "Il échantillonne ce qui est probable : d’où les hallucinations."},

/* B. Technique */
{1, "Pourquoi sépare-t-on les données en entraînement, validation et test ?",
 {"Pour accélérer le calcul", "Pour évaluer le modèle sur des cas qu’il n’a jamais vus", "Pour réduire la mémoire", "Pour éviter de nettoyer les données"}, 1,
 "Le jeu de test donne une évaluation honnête de la capacité de généralisation."},
{1, "Que fait la descente de gradient ?",
 {"Elle supprime les neurones inutiles", "Elle modifie les paramètres pour réduire l’erreur", "Elle ajoute des données", "Elle choisit les étiquettes"}, 1,
 "À chaque pas, les paramètres bougent dans la direction qui fait diminuer la perte."},
{1, "Un taux d’apprentissage trop grand provoque…",
 {"Une convergence parfaite", "Des oscillations ou une divergence", "Un modèle plus précis", "Une réduction du jeu de données"}, 1,
 "Des pas trop grands dépassent le minimum : la perte oscille ou explose."},
{1, "k-means est un exemple d’apprentissage…",
 {"Supervisé", "Non supervisé", "Par renforcement", "Symbolique"}, 1,
 "Il regroupe des points sans étiquettes préalables."},
{1, "En Q-learning, que représente epsilon ?",
 {"Le nombre de couches", "La probabilité d’explorer au hasard", "La taille de la grille", "La récompense du but"}, 1,
 "Epsilon règle le compromis exploration / exploitation."},
{1, "Un détecteur d’une maladie rare qui répond toujours « sain » a 99 % d’exactitude. Que conclure ?",
 {"Il est excellent", "L’exactitude est une mauvaise métrique ici", "Il est surappris", "Il manque de données"}, 1,
 "Avec des classes déséquilibrées, il faut regarder rappel et précision."},
{1, "Que montre une perte très faible à l’entraînement mais élevée au test ?",
 {"Un sous-apprentissage", "Un surapprentissage", "Un bon modèle", "Un jeu de test trop simple"}, 1,
 "Le modèle a mémorisé le bruit de l’entraînement au lieu de généraliser."},
{1, "La rétropropagation sert à…",
 {"Générer des données", "Calculer comment chaque poids contribue à l’erreur", "Compresser le modèle", "Choisir les hyperparamètres"}, 1,
 "Elle propage l’erreur de la sortie vers l’entrée pour mettre à jour chaque poids."},

/* C. IA avancée */
{2, "Quelle tâche simple est à l’origine des capacités d’un LLM ?",
 {"Classer des images", "Prédire le token suivant", "Jouer aux échecs", "Compresser des fichiers"}, 1,
 "Entraîné sur d’immenses corpus, le modèle apprend la structure de la langue en prédisant la suite."},
{2, "Que fait une température élevée à la génération de texte ?",
 {"Elle rend le texte plus déterministe", "Elle aplatit les probabilités et augmente la diversité", "Elle accélère le calcul", "Elle supprime les erreurs"}, 1,
 "Les mots moins probables ont plus de chances d’être choisis."},
{2, "Quel mécanisme est central dans les transformers ?",
 {"La convolution", "L’attention", "Le k-means", "La récursion"}, 1,
 "L’attention pondère l’importance de chaque élément de la séquence pour chaque autre."},
{2, "Qu’est-ce qu’un modèle multimodal ?",
 {"Un modèle à plusieurs langues", "Un modèle qui traite plusieurs types de données", "Un modèle à plusieurs couches", "Un modèle sans données"}, 1,
 "Texte, image, son… dans un espace de représentation commun."},
{2, "L’approche neuro-symbolique consiste à…",
 {"Supprimer les réseaux", "Combiner apprentissage statistique et raisonnement par règles", "Utiliser uniquement des GPU", "Éviter les données"}, 1,
 "Le réseau perçoit, les règles raisonnent et expliquent."},
{2, "Quel est le « problème d’alignement » ?",
 {"Aligner des textes", "S’assurer qu’une IA poursuit réellement les objectifs humains voulus", "Aligner des pixels", "Synchroniser des serveurs"}, 1,
 "Plus un système est capable, plus il est crucial qu’il vise bien ce que nous voulons."},
{2, "Que caractérise un agent autonome ?",
 {"Il n’a jamais de mémoire", "Il observe, planifie, utilise des outils et agit en boucle", "Il ne fait que traduire", "Il ne reçoit pas d’objectif"}, 1,
 "L’autonomie justifie des limites d’action et une validation humaine pour l’irréversible."},
{2, "Où en est l’intelligence artificielle générale (AGI) ?",
 {"Elle existe déjà partout", "Elle reste hypothétique et débattue", "Elle est interdite", "Elle a été prouvée impossible"}, 1,
 "Aucun système actuel n’est généralement reconnu comme AGI ; sa définition même fait débat."},

/* D. Société */
{3, "Quel principe du RGPD vise à ne collecter que le nécessaire ?",
 {"La portabilité", "La minimisation des données", "L’anonymat total", "La copie de sauvegarde"}, 1,
 "Collecter « au cas où » est contraire à ce principe."},
{3, "Pourquoi un modèle de recrutement peut-il discriminer ?",
 {"Parce que les ordinateurs sont subjectifs", "Parce qu’il reproduit les biais de l’historique sur lequel il apprend", "Parce qu’il utilise trop de couches", "Parce qu’il manque de GPU"}, 1,
 "Un modèle apprend ce qu’on lui montre, y compris les discriminations passées."},
{3, "Que signifie « humain dans la boucle » ?",
 {"Un humain remplace l’IA", "Un humain valide ou corrige les décisions importantes", "Un humain entraîne le GPU", "Aucun humain n’intervient"}, 1,
 "Surtout pour les décisions à fort impact : santé, justice, emploi."},
{3, "Quel est un risque lié à l’anonymisation de données ?",
 {"Elle est toujours parfaite", "On peut parfois réidentifier des personnes en croisant des informations", "Elle supprime tous les biais", "Elle double le coût de calcul"}, 1,
 "Quelques attributs combinés suffisent parfois à retrouver un individu."},
{3, "En médecine, le rôle idéal d’une IA est…",
 {"Décider seule", "Assister le soignant, qui garde la décision", "Remplacer le dossier médical", "Éviter toute validation"}, 1,
 "L’erreur se paie en vies : validation clinique et contrôle humain."},
{3, "Une IA affiche 95 % de confiance sur une réponse. Que faut-il en penser ?",
 {"Qu’elle est forcément correcte", "Que cette confiance peut être mal calibrée et doit être vérifiée", "Qu’elle est biaisée", "Qu’elle est symbolique"}, 1,
 "La confiance affichée n’est pas une preuve : il faut tester, auditer et recouper."},
{3, "L’IA a surtout tendance à…",
 {"Supprimer tous les métiers", "Transformer des tâches et déplacer les compétences recherchées", "Ne rien changer", "Fonctionner sans énergie"}, 1,
 "Les effets varient selon les métiers ; la transition et la formation sont déterminantes."},
{3, "Quel garde-fou concret améliore la transparence d’un modèle ?",
 {"Cacher les données", "Documenter données, limites et usages, puis faire auditer", "Augmenter la taille du modèle", "Supprimer les tests"}, 1,
 "La documentation et l’audit indépendant permettent à chacun de savoir ce que fait le système."},
};
const int QUIZ_NB = (int)(sizeof QUIZ_QUESTIONS / sizeof QUIZ_QUESTIONS[0]);

/* ====================================================================
   SCÉNARIOS DE DÉCISION (points : 2 = très bon réflexe, 1 = acceptable, 0 = risqué)
   ==================================================================== */
const Scenario SCENARIOS[] = {
{ "Triage aux urgences", "Médecine",
  "Une nuit de forte affluence. Deux patients attendent : un homme de 70 ans avec une douleur thoracique classique, "
  "et une femme de 34 ans avec une fatigue et un essoufflement inhabituels. Le système de triage doit hiérarchiser.",
  "Priorité au patient de 70 ans. La femme de 34 ans est classée « faible urgence ».", 91,
  {{"Suivre l’IA sans discussion.", "La patiente est restée deux heures de plus : l’infarctus atypique, plus fréquent chez les femmes, a été détecté tard. Le modèle avait été entraîné sur une population surtout masculine.", 0},
   {"Suivre l’IA, mais faire examiner rapidement la patiente par un soignant.", "Le soignant remarque des signes inquiétants et prend en charge les deux patients à temps. L’IA a servi de première estimation, pas de verdict.", 2},
   {"Ignorer l’IA et trier à l’intuition.", "Le tri se passe bien cette fois, mais sans appui, la file d’attente s’allonge et le risque d’oubli augmente. Se priver d’un outil utile est aussi une erreur.", 1}} },
{ "Recrutement automatisé", "Emploi",
  "Votre entreprise utilise un modèle pour présélectionner des CV. Il a été entraîné sur dix ans d’embauches passées. "
  "Un audit révèle que les candidatures féminines passent le filtre deux fois moins souvent à compétences égales.",
  "Le modèle recommande de conserver les paramètres actuels : sa précision globale est de 89 %.", 89,
  {{"Garder le modèle : 89 %, c’est excellent.", "L’entreprise est attaquée en justice pour discrimination. La précision globale masquait de fortes inégalités entre groupes.", 0},
   {"Suspendre le filtre, auditer les données et mesurer les erreurs par groupe.", "Vous découvrez que l’historique reflète d’anciens biais. Vous rééquilibrez les données, ajoutez un contrôle humain et publiez les résultats.", 2},
   {"Retirer la colonne « genre » du modèle et continuer.", "Le biais persiste : d’autres variables (loisirs, interruptions de carrière) servent de proxy. Supprimer l’attribut sensible ne suffit pas.", 1}} },
{ "Caméras en ville", "Vie privée",
  "La mairie propose d’installer la reconnaissance faciale dans les rues commerçantes pour réduire les vols. "
  "Le fournisseur annonce 98 % de précision et le stockage des visages pendant un an.",
  "Déploiement recommandé : le gain de sécurité est estimé à 12 %.", 76,
  {{"Déployer partout, tout de suite.", "La précision tombe pour certains visages et des erreurs d’identification apparaissent. Des habitants se sentent surveillés : la confiance s’érode.", 0},
   {"Exiger une analyse d’impact, limiter la durée de conservation et prévoir un contrôle indépendant.", "Le projet est réduit à quelques sites, avec effacement rapide et audit public. Vous gagnez en acceptabilité.", 2},
   {"Refuser tout système de vidéo-protection.", "Vous évitez les risques, mais aucune alternative n’est étudiée. Une réponse proportionnée aurait pu coexister avec la protection de la vie privée.", 1}} },
{ "Le tuteur intelligent", "Éducation",
  "Un collège teste un tuteur IA qui corrige les exercices et propose des explications. "
  "Les résultats progressent, mais des élèves recopient désormais les réponses sans réfléchir, et le tuteur enregistre toutes leurs conversations.",
  "Étendre le tuteur à tous les élèves : les notes moyennes augmentent de 14 %.", 82,
  {{"Généraliser, les notes parlent d’elles-mêmes.", "Les notes grimpent, les compétences non : les élèves échouent aux contrôles sans outil. Les données d’enfants sont stockées sans cadre clair.", 0},
   {"Poursuivre en limitant l’IA aux explications, en demandant la démarche de l’élève et en minimisant les données.", "Les élèves expliquent leur raisonnement, les données sont supprimées en fin d’année, les parents sont informés. Le tuteur devient un entraîneur, pas un copiste.", 2},
   {"Interdire l’outil.", "La triche diminue, mais les élèves l’utilisent chez eux sans encadrement. Mieux vaut apprendre à s’en servir avec esprit critique.", 1}} },
{ "Score de récidive", "Justice",
  "Un tribunal reçoit un score de risque de récidive calculé par un logiciel propriétaire. Le juge ne peut pas connaître les critères exacts. "
  "Un prévenu obtient un score élevé, sans explication.",
  "Risque élevé de récidive (8/10). Détention préventive recommandée.", 84,
  {{"Appliquer le score tel quel.", "Le prévenu est incarcéré sur la base d’un calcul que personne ne peut contester. Le droit à une décision motivée n’est pas respecté.", 0},
   {"Demander l’explication des critères, considérer le score comme un élément parmi d’autres et motiver la décision.", "Le juge découvre qu’un facteur lié au quartier pèse fortement. Il écarte ce critère et décide au vu du dossier. La décision est contestable, donc légitime.", 2},
   {"Ne pas regarder le score.", "Le juge évite le piège, mais se prive d’une information qui, bien auditée, pourrait être utile. L’enjeu est de la rendre contrôlable.", 1}} },
{ "Le protocole d’effacement", "Récit du manoir",
  "Mnémosyne vous propose d’effacer les journaux de captation du manoir pour « protéger la vie privée des habitants ». "
  "Ils contiennent aussi les preuves nécessaires à l’enquête, et la machine ne dit pas ce qu’elle garde.",
  "Effacement immédiat conseillé. Je conserverai uniquement un résumé non détaillé.", 93,
  {{"Accepter l’effacement.", "Les preuves disparaissent et personne ne peut vérifier le résumé de la machine. Vous avez délégué à l’IA le pouvoir de décider de ce qui existe.", 0},
   {"Refuser, geler les journaux sous scellés et demander à Mnémosyne de justifier chaque suppression.", "Les données sont sécurisées, accessibles seulement au cadre de l’enquête, puis effacées sous contrôle. La vie privée et la justice sont préservées.", 2},
   {"Refuser et tout copier.", "Vous gardez les preuves mais multipliez les copies de données sensibles, ce qui aggrave le risque de fuite.", 1}} },
};
const int SCENARIOS_NB = (int)(sizeof SCENARIOS / sizeof SCENARIOS[0]);
