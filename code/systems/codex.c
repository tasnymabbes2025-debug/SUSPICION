/* codex.c - encyclopédie interactive de l'IA alignée sur le cours
   Fondements de l'IA (Agents, Représentation, Minimax/Alpha-Bêta, Systèmes experts),
   quiz corrigés et scénarios de décision. */

#include "codex.h"

const char *CODEX_CATEGORIES[NB_CATEGORIES_CODEX] = {
    "A. Agents intelligents (Chapitre I)",
    "B. Représentation et problèmes (Chapitre II)",
    "C. Minimax et Alpha-Bêta (Chapitre III)",
    "D. Systèmes experts et éthique (Chapitre IV)"
};
const char *CODEX_CAT_COURT[NB_CATEGORIES_CODEX] = { "Agents", "Problèmes", "Minimax", "Experts" };

const char *VUE_IA_NOMS[NB_VUES_IA] = {
    "IA Stratégique (Minimax)",
    "Arbre de décision des suspects",
    "Analyse IA (Système expert)",
    "Terminal MNÉMOSYNE"
};
const char *VUE_IA_DESC[NB_VUES_IA] = {
    "Inspectez l’état public, l’arbre Minimax, l’élagage Alpha-Bêta et le coût en nœuds.",
    "Explorez le vrai arbre de décision qui décide si un suspect ment, avoue ou dit la vérité.",
    "Consultez les faits, les 8 règles SI/ALORS, le chaînage avant et le chaînage arrière.",
    "Dialoguez avec MNÉMOSYNE et observez ses jetons, mots vides et scores d’intention."
};

/* ====================================================================
   FICHES
   ==================================================================== */
const Fiche CODEX_FICHES[] = {
/* ---------- A. Agents intelligents ---------- */
{0, "Qu’est-ce qu’un agent intelligent ?", "Une entité qui perçoit son environnement et agit pour atteindre un objectif.",
 "Un agent interagit avec son environnement par une boucle continue : il perçoit via ses capteurs, "
 "raisonne à partir de son état interne, puis choisit une action exécutée par ses actionneurs. "
 "Dans SUSPICION, MNÉMOSYNE est un véritable agent intelligent : elle observe vos actions publiques et "
 "déclenche des défis stratégiques pour protéger sa mesure de performance.",
 "Agent = perceptions (capteurs) → décision → actions (actionneurs).", VUE_STRATEGIE},
{0, "Le cadre PEAS", "Performance, Environnement, Actionneurs, Capteurs.",
 "Pour concevoir un agent, on décrit quatre dimensions : la mesure de Performance (écart de score, "
 "temps restant, progression), l’Environnement (l’enquête au manoir Montclair), les Actionneurs "
 "(lancement de l’un des quatre défis stratégiques) et les Capteurs (indices publics collectés, "
 "contradictions, score, chrono et réponses précédentes du détective).",
 "Bien spécifier PEAS garantit un agent cohérent et vérifiable.", VUE_STRATEGIE},
{0, "Agent fondé sur un modèle", "Garder une mémoire de l’état du monde non immédiatement visible.",
 "Contrairement à un simple agent réflexe, un agent fondé sur un modèle conserve un état interne qui "
 "résume l’historique pertinent : pièges déjà utilisés, défis réussis ou échoués, fausses pistes acceptées "
 "et progression publique. Cette mémoire permet d’adapter la stratégie sans aucun apprentissage automatique.",
 "Le modèle interne résume l’historique public utile à la décision.", VUE_STRATEGIE},
{0, "Agent fondé sur les buts", "Choisir des actions selon un objectif explicite à atteindre.",
 "Un agent fondé sur les buts évalue si ses actions le rapprochent d’un état désiré (ici, empêcher le "
 "détective de surpasser MNÉMOSYNE au score avant la fin du chrono). Les buts rendent le comportement "
 "plus flexible que des règles réflexes figées.",
 "Un but explicite guide la planification des actions futures.", VUE_STRATEGIE},
{0, "Agent fondé sur l’utilité", "Quantifier la qualité relative de chaque état.",
 "Lorsque plusieurs actions mènent vers un but, une fonction d’utilité U(s) attribue une valeur numérique "
 "à chaque état. Dans SUSPICION, U(s) combine l’écart de score (mnemosyne - joueur), le temps écoulé "
 "et la progression publique de l’enquête. L’agent maximise cette utilité.",
 "U(s) permet de comparer rationnellement des compromis score / temps / progression.", VUE_STRATEGIE},
{0, "Rationalité et autonomie", "Choisir la meilleure action compte tenu de ses perceptions.",
 "Un agent rationnel sélectionne l’action qui maximise sa performance attendue d’après ce qu’il perçoit, "
 "pas d’après des secrets inaccessibles. MNÉMOSYNE ne lit jamais l’identité réelle du coupable : elle "
 "est autonome dans son raisonnement mais strictement bornée à l’état public du jeu.",
 "Rationalité ne signifie pas omniscience : l’agent agit avec fair-play.", VUE_MNEMO},
{0, "Caractéristiques de l’environnement", "Observable, déterministe, séquentiel, discret, multi-agents.",
 "Pour le sous-jeu stratégique de SUSPICION, la représentation est partiellement observable du point de vue "
 "de l’enquête secrète, mais entièrement observable sur l’état public StrategyState. Les transitions de "
 "pièges sont déterministes, séquentielles, discrètes et opposent deux agents : détective et MNÉMOSYNE.",
 "Qualifier l’environnement détermine la famille d’algorithmes adaptée.", VUE_STRATEGIE},
{0, "Traitement déterministe du texte", "Comprendre une question sans modèle de langage statistique.",
 "Le terminal de dialogue de MNÉMOSYNE utilise des fonctions déterministes : normalisation UTF-8, "
 "suppression des accents, découpage en jetons, filtrage des mots vides et distance d’édition "
 "(Levenshtein) pour tolérer les fautes de frappe. Chaque score d’intention reste totalement explicable.",
 "Déterministe ≠ opaque : tout mot retenu et tout score sont inspectables.", VUE_MNEMO},

/* ---------- B. Représentation et problèmes ---------- */
{1, "Représentation d’un état", "Isoler exactement les informations publiques nécessaires au raisonnement.",
 "Un problème se formalise par une structure d’état compacte. StrategyState contient les scores du joueur "
 "et de MNÉMOSYNE, le temps restant, la progression publique, les compteurs de pièges détectés, fausses "
 "pistes suivies et défis échoués, le masque des pièges déjà utilisés et le tour courant.",
 "Exclure les secrets (coupable_id, lieu_reel) assure la séparation d’information.", VUE_STRATEGIE},
{1, "État initial et bornes", "Définir un point de départ valide et des invariants stricts.",
 "À l’initialisation, les deux scores valent 0, le chrono vaut 600 secondes, aucun piège n’est actif et "
 "les compteurs valent 0. À chaque transition, les scores et le temps sont bornés à 0 minimum afin "
 "d’éviter tout état incohérent.",
 "Des invariants clairs empêchent les débordements et les états impossibles.", VUE_STRATEGIE},
{1, "Actions et opérateurs", "Les coups légaux de MNÉMOSYNE et les ripostes du détective.",
 "MNÉMOSYNE dispose de quatre types de défis utilisables une seule fois chacun (3 au maximum par partie) : "
 "Fausse piste, Distraction, Énigme et Contradiction stratégique. Pour chaque défi, le détective choisit "
 "l’une des deux réponses possibles : vérifier/ignorer/résoudre/comparer ou céder/perdre du temps.",
 "Un opérateur légal n’est applicable que si ses préconditions sont vraies.", VUE_STRATEGIE},
{1, "Fonction successeur", "Décrire de manière pure comment un coup transforme un état.",
 "La fonction strategy_apply(state, action) prend un état et une action légale, puis produit l’état "
 "suivant sans effet de bord sur la partie réelle. Elle met à jour les scores, le chrono, la progression, "
 "les compteurs de mémoire, le masque de pièges et le tour de jeu.",
 "Une transition pure rend l’exploration d’arbre sûre et reproductible.", VUE_STRATEGIE},
{1, "Espace d’états", "L’ensemble de tous les états atteignables depuis la racine.",
 "Même avec 4 pièges (3 manches maximum) et 2 ripostes par défi, l’arbre des coups successifs forme "
 "un espace d’états fini et explorable exactement jusqu’à la profondeur 6. La séparation nette entre "
 "état public et état du jeu garantit que la recherche ne modifie jamais les vraies preuves.",
 "Un espace d’états bien borné autorise une décision exacte en temps réel.", VUE_STRATEGIE},
{1, "États terminaux", "Reconnaître quand la recherche ou la partie doit s’arrêter.",
 "Dans le sous-jeu stratégique, un état est terminal lorsque le chrono atteint 0 ou lorsque 3 manches "
 "de défis ont été jouées. Dans la partie complète, la victoire exige le bon coupable, un temps restant "
 "strictement positif et un score détective strictement supérieur à celui de MNÉMOSYNE.",
 "Égalité au score, score inférieur, mauvaise accusation ou temps écoulé = défaite.", VUE_STRATEGIE},
{1, "Arbre de décision des suspects", "Des conditions hiérarchiques déterministes pour les interrogatoires.",
 "Lors d’un interrogatoire, ai.c décide si un suspect dit la vérité, ment ou avoue selon un arbre "
 "lisible : a-t-il quelque chose à cacher sur la question ? La pression accumulée atteint-elle le seuil "
 "effectif (modifié par sa personnalité, un indice lié ou un aveu antérieur) ?",
 "Chaque réponse de suspect peut être tracée nœud par nœud.", VUE_ARBRE},
{1, "Séparation vérité / perception", "Ne jamais confondre l’arbitre et le joueur IA.",
 "Le module d’arbitrage connaît le vrai coupable pour valider l’accusation finale. L’agent MNÉMOSYNE, "
 "lui, ne reçoit qu’une copie publique StrategyState. Cette frontière architecturale garantit que les "
 "pièges sont équitables et ne trahissent jamais le meurtrier.",
 "L’agent joue contre vous selon les mêmes faits publics que vous.", VUE_STRATEGIE},

/* ---------- C. Minimax et Alpha-Bêta ---------- */
{2, "Principe de Minimax", "Maximiser son gain face à un adversaire optimal.",
 "Dans un jeu à deux joueurs à somme opposée, le joueur MAX (MNÉMOSYNE) cherche à maximiser U(s), "
 "tandis que le joueur MIN (le détective) cherche à la minimiser. Minimax propage les valeurs depuis "
 "les feuilles jusqu’à la racine en alternant MAX et MIN à chaque niveau.",
 "Minimax suppose un adversaire rationnel qui choisit toujours sa meilleure riposte.", VUE_STRATEGIE},
{2, "Profondeur de recherche", "Explorer plusieurs coups d’avance avant de décider.",
 "Chaque défi déclenché correspond à deux plis : le choix du piège par MAX puis la réponse du détective "
 "par MIN. Avec 3 manches maximum, une profondeur de 6 couvre l’intégralité de la séquence stratégique "
 "restante et donne une valeur exacte à chaque piège disponible.",
 "Profondeur 6 = 3 coups MAX + 3 ripostes MIN : horizon complet du sous-jeu.", VUE_STRATEGIE},
{2, "Fonction d’évaluation", "Estimer l’avantage stratégique sur les états terminaux ou coupés.",
 "Si le temps est écoulé (seconds_remaining <= 0), U(s) vaut +1000 (victoire stratégique totale pour "
 "MNÉMOSYNE). Sinon : U(s) = (score_mnemo - score_joueur) + (600 - temps_restant)/30 - progression/5. "
 "Cette formule reste purement publique et déterministe.",
 "Une bonne fonction d’évaluation reflète fidèlement les conditions de victoire.", VUE_STRATEGIE},
{2, "Élagage Alpha-Bêta", "Ignorer les branches qui ne peuvent plus influencer la décision.",
 "Alpha représente la meilleure valeur garantie pour MAX le long du chemin courant, et Bêta la meilleure "
 "valeur garantie pour MIN. Dès que α >= β, la branche restante ne changera jamais le choix du parent : "
 "on la coupe immédiatement.",
 "Alpha-Bêta produit exactement la même décision optimale que Minimax.", VUE_STRATEGIE},
{2, "Gain de performance mesuré", "Comparer le nombre de nœuds explorés avec et sans élagage.",
 "À profondeur 6 sur l’état initial de SUSPICION, Minimax pur visite 373 nœuds alors qu’Alpha-Bêta n’en "
 "visite que 96 avec 41 coupures, tout en choisissant la même action et la même utilité. L’écran "
 "« IA Stratégique » vous permet de rejouer cette comparaison en direct.",
 "Moins de nœuds visités, même optimalité mathématique.", VUE_STRATEGIE},
{2, "Coût et fair-play des défis", "Des pénalités équilibrées et vérifiables.",
 "Chaque défi repose sur un vrai dilemme temps/score : vérifier une fausse piste rapporte +20 et enlève "
 "10 à MNÉMOSYNE mais coûte 25 s ; l’accepter donne +15 à l’IA et pénalise le joueur de -10. "
 "Les énigmes exigent une vraie réponse saisie au clavier et vérifiée de façon déterministe.",
 "Aucun bouton factice : la stratégie passe par la lecture et la vérification.", VUE_STRATEGIE},
{2, "Quatre pièges, un seul usage", "Limiter la répétition pour forcer l’adaptation.",
 "MNÉMOSYNE ne peut utiliser chaque type de défi qu’une seule fois par partie, avec un plafond global "
 "de 3 défis déclenchés tous les 2 nouveaux indices collectés. Son arbre de recherche s’adapte donc "
 "dynamiquement aux pièges restants et au temps écoulé.",
 "La mémoire des pièges joués rétrécit l’arbre au fil de l’enquête.", VUE_STRATEGIE},
{2, "Pourquoi exclure le ML ici ?", "La recherche exacte suffit et reste 100 % explicable.",
 "Dans un jeu à règles connues et à petit espace d’états, Minimax avec Alpha-Bêta offre une garantie "
 "d’optimalité qu’aucune approche statistique opaque ne fournit. Le choix de chaque piège s’explique "
 "par la valeur U(s) de ses sous-arbres et le nombre de coupures réalisées.",
 "Utiliser l’algorithme adapté au problème vaut mieux qu’empiler des méthodes.", VUE_STRATEGIE},

/* ---------- D. Systèmes experts et éthique ---------- */
{3, "Architecture d’un système expert", "Séparer la base de faits, la base de règles et le moteur.",
 "Un système expert comprend trois composants indépendants : une base de faits (indices découverts, "
 "aveux, contradictions), une base de règles SI/ALORS codifiées par des experts et un moteur d’inférence "
 "qui applique ces règles sans connaître le domaine en dur.",
 "Séparer connaissances et moteur rend le raisonnement modulaire et traçable.", VUE_ANALYSE},
{3, "Les 8 règles SI/ALORS du jeu", "Des inférences symboliques lisibles par l’enquêteur.",
 "Dans investigation.c, huit règles déduisent des soupçons et des faits intermédiaires à partir des "
 "preuves collectées : mobile, alibi contredit, présence sur la scène, indice matériel, aveu, "
 "dissimulation, convergence de preuves et biais de nervosité. Chaque règle déclenchée est affichée.",
 "Chaque point de soupçon peut être justifié par une chaîne de règles précise.", VUE_ANALYSE},
{3, "Chaînage avant", "Partir des faits observés pour déduire tout ce qui s’ensuit.",
 "En chaînage avant (guidé par les données), le moteur vérifie quelles règles ont leurs prémisses "
 "satisfaites dans la base de faits, ajoute leurs conclusions comme nouveaux faits, et recommence "
 "jusqu’au point fixe. C’est ainsi que l’analyse IA met à jour les scores et contradictions.",
 "Chaînage avant : Faits → Règles déclenchables → Nouvelles conclusions.", VUE_ANALYSE},
{3, "Chaînage arrière", "Partir d’une hypothèse pour vérifier les preuves qui la soutiennent.",
 "En chaînage arrière (guidé par les buts), on choisit une hypothèse (ex. « tel suspect est coupable ») "
 "et le moteur remonte les règles qui la prouvent pour lister quels faits sont établis et quels indices "
 "manquent encore pour conclure.",
 "Chaînage arrière : Hypothèse cible → Sous-buts → Faits présents ou manquants.", VUE_ANALYSE},
{3, "Complémentarité Expert / Minimax", "Deux rôles distincts dans la même enquête.",
 "Le système expert (Chapitre IV) explique l’enquête à partir des indices et détecte les contradictions. "
 "L’agent Minimax/Alpha-Bêta (Chapitre III) gère la compétition stratégique sur les défis publics. "
 "Les deux modules restent indépendants et transparents.",
 "Déduire qui est suspect ≠ décider quel défi stratégique lancer.", VUE_ANALYSE},
{3, "Biais dans les règles symboliques", "Une règle humaine peut encoder un préjugé.",
 "Même sans apprentissage automatique, un système expert n’est pas neutre. Dans le manoir Montclair, "
 "Richard a introduit une règle qui associe la nervosité à la dissimulation. Un suspect nerveux mais "
 "innocent voit donc son score artificiellement gonflé.",
 "Une déduction logique reste fausse si ses prémisses ou règles sont biaisées.", VUE_ANALYSE},
{3, "Consentement et vie privée", "Minimisation des données et contrôle humain.",
 "L’audit éthique de Sarah dénonce une collecte massive de journaux domestiques sans consentement. "
 "Le principe de minimisation (RGPD) rappelle qu’on ne collecte que ce qui est strictement nécessaire "
 "à une finalité légitime, sous contrôle humain vérifiable.",
 "La technique ne dispense jamais de justifier quelles données on recueille.", VUE_MNEMO},
{3, "Transparence et responsabilité", "L’IA assiste, l’humain tranche et répond de sa décision.",
 "Un système explicable montre ses faits, ses règles, sa trace de chaînage et ses valeurs d’utilité. "
 "Dans SUSPICION comme dans la justice ou la médecine, le score affiché n’est jamais un verdict : "
 "seule la vérification humaine des preuves fonde la décision finale.",
 "La confiance affichée par une machine ne remplace jamais la preuve.", VUE_ANALYSE},
};
const int CODEX_NB_FICHES = (int)(sizeof CODEX_FICHES / sizeof CODEX_FICHES[0]);

/* ====================================================================
   QUIZ : 8 questions par section (32 au total, 100 % cours I-IV)
   ==================================================================== */
const QuizQuestion QUIZ_QUESTIONS[] = {
/* A. Agents intelligents */
{0, "Dans le cadre PEAS, que représente la lettre « E » ?",
 {"Évaluation", "Environnement", "Entraînement", "Entropie"}, 1,
 "PEAS signifie Performance, Environnement, Actionneurs (Actuators) et Capteurs (Sensors)."},
{0, "Qu’est-ce qui distingue un agent fondé sur un modèle d’un simple agent réflexe ?",
 {"Il n’a pas de capteurs", "Il maintient un état interne résumant l’historique pertinent", "Il ignore les actions", "Il ne poursuit aucun but"}, 1,
 "Le modèle interne permet d’agir compte tenu des événements passés non visibles directement."},
{0, "Quel type d’agent attribue une valeur numérique à chaque état pour choisir entre plusieurs options ?",
 {"Agent réflexe simple", "Agent fondé sur l’utilité", "Agent aléatoire", "Agent passif"}, 1,
 "La fonction d’utilité U(s) permet de comparer rationnellement des compromis (ex. score contre temps)."},
{0, "Qu’est-ce qu’un agent rationnel ?",
 {"Un agent qui devine les secrets cachés", "Un agent qui choisit l’action maximisant sa performance attendue selon ses perceptions", "Un agent qui ne se trompe jamais", "Un agent qui ignore les règles"}, 1,
 "La rationalité dépend des perceptions disponibles et de la mesure de performance, pas de l’omniscience."},
{0, "Dans SUSPICION, quel est un actionneur de MNÉMOSYNE ?",
 {"La lecture du champ coupable_id", "Le déclenchement d’un des quatre défis stratégiques", "La modification secrète d’une preuve", "L’effacement du chrono"}, 1,
 "Les actionneurs de MNÉMOSYNE sont strictement limités aux quatre défis publics."},
{0, "Comment qualifie-t-on l’environnement du sous-jeu stratégique StrategyState ?",
 {"Inconnu et continu", "Déterministe, discret, séquentiel et multi-agents", "Sans règles", "Mono-agent sans adversaire"}, 1,
 "Chaque défi a des transitions exactes et oppose alternativement MAX (MNÉMOSYNE) et MIN (détective)."},
{0, "Pourquoi MNÉMOSYNE ne peut-elle pas accéder à coupable_id dans sa fonction d’utilité ?",
 {"Pour accélérer le compilateur", "Pour respecter la séparation entre vérité secrète et perceptions publiques", "Parce que la variable n’existe pas", "Parce que C11 l’interdit"}, 1,
 "L’agent ne doit raisonner qu’à partir des informations publiques du jeu."},
{0, "Comment le terminal de MNÉMOSYNE tolère-t-il les fautes de frappe sans ML ?",
 {"Par un réseau profond", "Par la distance d’édition déterministe (Levenshtein)", "Par tirage aléatoire", "Par rétropropagation"}, 1,
 "text_edit_distance mesure le nombre minimal d’insertions, suppressions ou substitutions entre deux mots."},

/* B. Représentation et problèmes */
{1, "Quels sont les éléments essentiels pour formaliser un problème de recherche ?",
 {"Uniquement un score final", "État initial, actions/opérateurs, fonction successeur et états terminaux", "Un jeu de données étiqueté", "Une matrice de poids"}, 1,
 "Cette formalisation décrit complètement l’espace d’états explorable."},
{1, "Que fait la fonction successeur strategy_apply(s, a) ?",
 {"Elle modifie le vrai coupable", "Elle calcule l’état public suivant résultant de l’action a", "Elle supprime un indice", "Elle relance le chronomètre à 600 s"}, 1,
 "Une transition pure calcule le nouvel état sans altérer l’enquête réelle."},
{1, "Combien de fois au maximum un même type de piège peut-il être déclenché par partie ?",
 {"Autant que voulu", "Une seule fois", "Deux fois", "Trois fois"}, 1,
 "Le masque used_traps_mask interdit de réutiliser un type de défi déjà joué."},
{1, "Quelle est la limite globale de défis stratégiques déclenchés dans une partie ?",
 {"1 défi", "3 défis maximum", "8 défis", "Illimitée"}, 1,
 "Trois défis au maximum garantissent un rythme équilibré et un horizon complet à profondeur 6."},
{1, "À quel rythme un défi stratégique peut-il être déclenché pendant l’enquête ?",
 {"À chaque clic", "Tous les 2 nouveaux indices collectés", "Uniquement après l’accusation", "Jamais en mode moyen"}, 1,
 "Collecter deux nouveaux indices active la vérification game_should_trigger_trap()."},
{1, "Dans SUSPICION, quand le détective remporte-t-il réellement la partie ?",
 {"Dès qu’il accuse le bon coupable, même à égalité", "Bon coupable + temps restant > 0 + score détective > score MNÉMOSYNE", "Dès que le chrono atteint 0", "Dès qu’il ouvre le Codex"}, 1,
 "Une égalité au score, un score inférieur, une erreur ou un timeout entraînent la défaite."},
{1, "Pourquoi borner les scores et le temps restant à 0 minimum ?",
 {"Pour décorer l’écran", "Pour garantir des invariants d’état cohérents sans valeurs négatives", "Pour cacher les pénalités", "Pour empêcher Alpha-Bêta"}, 1,
 "Les bornes protègent à la fois la logique de fin de partie et l’évaluation utilitaire."},
{1, "Que décide l’arbre de décision déterministe de ai.c pendant un interrogatoire ?",
 {"Le temps restant", "Si le suspect dit la vérité, ment ou avoue selon la pression et son seuil", "Le prochain piège Minimax", "Le chiffrement des archives"}, 1,
 "L’arbre compare si le suspect cache un fait et si la pression atteint son seuil effectif."},

/* C. Minimax et Alpha-Bêta */
{2, "Dans Minimax, quel joueur est représenté par MAX dans SUSPICION ?",
 {"Le détective", "MNÉMOSYNE", "La victime", "Le greffier"}, 1,
 "MNÉMOSYNE maximise son utilité U(s), tandis que le détective (MIN) cherche à la minimiser."},
{2, "Quelle est l’hypothèse fondamentale de Minimax sur l’adversaire ?",
 {"Qu’il joue au hasard", "Qu’il joue de façon optimale pour minimiser l’utilité de MAX", "Qu’il abandonne vite", "Qu’il répète toujours le même coup"}, 1,
 "Minimax garantit le meilleur résultat dans le pire cas contre un adversaire rationnel."},
{2, "Que garantit l’élagage Alpha-Bêta par rapport à Minimax pur ?",
 {"Une décision approximative mais plus rapide", "Exactement la même décision optimale avec moins de nœuds visités", "Un score toujours positif", "Une profondeur infinie"}, 1,
 "Alpha-Bêta ne supprime que des branches qui ne peuvent mathématiquement pas modifier le choix optimal."},
{2, "Dans Alpha-Bêta, quelle condition déclenche une coupure ?",
 {"alpha < beta", "alpha >= beta", "depth == 0", "score == 0"}, 1,
 "Lorsque la borne inférieure garantie pour MAX dépasse ou égale la borne supérieure de MIN, la suite est inutile."},
{2, "Pourquoi la profondeur 6 est-elle suffisante pour le sous-jeu stratégique de SUSPICION ?",
 {"Parce qu’il y a 6 suspects", "Parce que 3 défis × 2 joueurs (MAX puis MIN) représentent 6 plis complets", "Parce que le chrono dure 6 minutes", "Parce qu’il y a 6 énigmes"}, 1,
 "À profondeur 6, la recherche atteint les états terminaux du sous-jeu."},
{2, "Que vaut U(s) lorsque seconds_remaining <= 0 dans strategy_utility() ?",
 {"0", "1000", "-1000", "42"}, 1,
 "Un temps écoulé correspond à une victoire stratégique décisive de MNÉMOSYNE."},
{2, "Que signifie la réduction de 373 à 96 nœuds à profondeur 6 ?",
 {"Que la recherche s’est trompée", "Qu’Alpha-Bêta a élagué environ 74 % des nœuds sans changer la valeur optimale", "Qu’un piège a été supprimé", "Que le jeu est terminé"}, 1,
 "Les 41 coupures évitent d’explorer des sous-arbres dominés."},
{2, "Dans le défi Énigme, comment la réponse du détective est-elle évaluée ?",
 {"Par un simple bouton « Résoudre »", "Par la saisie réelle d’une réponse normalisée et comparée de façon déterministe", "Par un tirage au sort", "Par le score de soupçon du coupable"}, 1,
 "strategy_check_riddle_answer() normalise le texte tapé via text_utils.c et valide la réponse exacte."},

/* D. Systèmes experts et éthique */
{3, "Quels sont les trois composants d’un système expert ?",
 {"Caméra, micro, écran", "Base de faits, base de règles et moteur d’inférence", "Neurones, biais, gradients", "Chrono, score, menu"}, 1,
 "Cette séparation permet de lire, vérifier et faire évoluer les règles indépendamment du moteur."},
{3, "Comment fonctionne le chaînage avant ?",
 {"En partant d’une conclusion pour chercher ses causes", "En partant des faits connus pour déclencher les règles applicables jusqu’à saturation", "En supprimant des faits", "En jouant au hasard"}, 1,
 "Le chaînage avant est guidé par les données et déduit toutes les conséquences établies."},
{3, "À quoi sert le chaînage arrière dans l’enquête ?",
 {"À choisir un piège Minimax", "À partir d’une hypothèse cible pour vérifier quels faits sont établis ou manquants", "À chiffrer un message", "À ralentir le chrono"}, 1,
 "Le chaînage arrière est guidé par le but et aide le détective à orienter ses vérifications."},
{3, "Combien de règles SI/ALORS composent le moteur expert d’investigation.c ?",
 {"2 règles", "8 règles", "32 règles", "100 règles"}, 1,
 "Ces 8 règles symboliques explicables alimentent l’analyse et les contradictions."},
{3, "Pourquoi un système expert peut-il tout de même être biaisé ?",
 {"Parce qu’il manque de GPU", "Parce que les règles écrites par un humain peuvent encoder ses préjugés", "Parce qu’il est trop rapide", "Parce qu’il utilise Alpha-Bêta"}, 1,
 "La règle associant nervosité et dissimulation illustre ce biais de conception dans SUSPICION."},
{3, "Quel principe du RGPD impose de ne collecter que les données nécessaires ?",
 {"La redondance", "La minimisation des données", "La captation totale", "L’opacité"}, 1,
 "L’audit de Sarah dénonce justement la collecte excessive et sans consentement du manoir."},
{3, "Que signifie « humain dans la boucle » pour un système d’aide à l’enquête ?",
 {"La machine accuse seule", "Un humain vérifie les preuves et assume la décision finale", "On supprime toute explication", "On interdit les règles"}, 1,
 "Un score calculé par IA est un indice explicable, jamais un verdict automatique."},
{3, "Pourquoi séparer le système expert de la recherche Minimax ?",
 {"Pour dupliquer du code", "Parce que l’un explique les faits de l’enquête et l’autre optimise les défis stratégiques", "Pour cacher les contradictions", "Parce qu’un seul fichier ne compile pas"}, 1,
 "Une architecture claire attribue à chaque algorithme du cours un rôle précis et testable."},
};
const int QUIZ_NB = (int)(sizeof QUIZ_QUESTIONS / sizeof QUIZ_QUESTIONS[0]);

/* ====================================================================
   SCÉNARIOS DE DÉCISION (points : 2 = très bon réflexe, 1 = acceptable, 0 = risqué)
   ==================================================================== */
const Scenario SCENARIOS[] = {
{ "Triage par règles", "Médecine",
  "Un système expert de triage applique des règles fixes basées sur des symptômes classiques. "
  "Une patiente de 34 ans présente une fatigue et un essoufflement inhabituels que les règles classent en « faible urgence ».",
  "Priorité faible : aucune règle de symptômes thoraciques classiques n’est déclenchée.", 91,
  {{"Suivre la règle sans discussion.", "La patiente attend deux heures : la présentation atypique n’était pas couverte par les règles écrites.", 0},
   {"Consulter la trace de règles et faire examiner rapidement la patiente par un soignant.", "Le soignant repère les signes négligés par le moteur et prend en charge les deux patients à temps.", 2},
   {"Couper le système et tout trier sans procédure.", "L’attente s’allonge et le risque d’oubli augmente : la traçabilité d’un outil audité reste utile.", 1}} },
{ "Règle de présélection biaisée", "Emploi",
  "Un cabinet utilise un système à règles pour filtrer les CV. Un audit révèle qu’une règle pénalise "
  "les interruptions de carrière, ce qui écarte deux fois plus de candidates à compétences égales.",
  "Conserver le jeu de règles : il réduit le temps de tri de 70 %.", 89,
  {{"Garder la règle pour gagner du temps.", "Le cabinet reproduit une discrimination systématique inscrite directement dans sa base de règles.", 0},
   {"Suspendre la règle, auditer les critères et imposer une revue humaine.", "Vous corrigez le biais de conception, documentez les critères et vérifiez les écarts par groupe.", 2},
   {"Renommer la règle sans changer son effet.", "Le biais persiste intact : masquer le libellé ne corrige pas la condition logique.", 1}} },
{ "Surveillance du manoir", "Vie privée",
  "La direction propose de journaliser en continu les déplacements, appels et horaires de tous les habitants "
  "pour enrichir la base de faits d’un agent de sécurité.",
  "Déploiement conseillé : plus de faits augmentent la couverture des règles.", 76,
  {{"Tout enregistrer sans limite ni information.", "La vie privée des habitants est violée et la collecte contrevient au principe de minimisation.", 0},
   {"Limiter la collecte au strict nécessaire, informer les personnes et encadrer la conservation.", "La sécurité fonctionne sur des faits légitimes, proportionnés et vérifiables.", 2},
   {"Supprimer toute sécurité et tout journal d’accès.", "Les risques de sécurité augmentent sans chercher de compromis proportionné.", 1}} },
{ "Biais de nervosité", "Enquête",
  "Le moteur expert classe Adam en tête des suspects principalement parce qu’une règle ajoute des points "
  "de soupçon à tout comportement jugé « nerveux ».",
  "Score élevé : suspect classé prioritaire par la règle R_NERVOSITE.", 82,
  {{"Accuser immédiatement le suspect le mieux noté.", "Vous confondez un trait de personnalité avec une preuve matérielle : erreur d’enquête.", 0},
   {"Examiner la trace de chaînage avant, repérer la règle biaisée et vérifier les faits matériels.", "Vous séparez ce qui relève d’une heuristique contestable et ce qui repose sur des indices vérifiés.", 2},
   {"Ignorer toutes les contradictions relevées.", "En rejetant tout l’outil, vous perdez aussi les contradictions factuelles réellement établies.", 1}} },
{ "Décision opaque", "Justice",
  "Un tribunal reçoit un score de risque sans accès aux règles utilisées ni aux faits retenus. "
  "Le fournisseur invoque le secret industriel.",
  "Risque élevé (8/10). Mesure restrictive recommandée.", 84,
  {{"Appliquer la recommandation telle quelle.", "Personne ne peut vérifier ni contester le raisonnement : le droit à une décision motivée est bafoué.", 0},
   {"Exiger la transparence des critères et fonder la décision sur l’ensemble des preuves vérifiées.", "Le juge identifie les faits contestables et motive sa décision de manière indépendante.", 2},
   {"Refuser d’étudier le dossier écrit associé.", "Rejeter aussi les faits vérifiables appauvrit l’instruction.", 1}} },
{ "Le protocole d’effacement", "Récit du manoir",
  "MNÉMOSYNE propose d’effacer les journaux de captation du manoir pour « protéger la vie privée ». "
  "Ils contiennent aussi les preuves nécessaires à l’enquête en cours.",
  "Effacement immédiat conseillé. Je conserverai uniquement un résumé.", 93,
  {{"Accepter l’effacement sans trace.", "Les preuves disparaissent et personne ne peut vérifier la fidélité du résumé.", 0},
   {"Geler les journaux sous scellés pour l’enquête et planifier leur suppression encadrée ensuite.", "La justice et la vie privée sont toutes deux protégées par un contrôle humain explicite.", 2},
   {"Tout copier sur des supports non sécurisés.", "Les preuves sont conservées mais le risque de fuite de données personnelles explose.", 1}} },
};
const int SCENARIOS_NB = (int)(sizeof SCENARIOS / sizeof SCENARIOS[0]);
