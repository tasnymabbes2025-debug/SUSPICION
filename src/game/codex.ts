// Exact TypeScript port of code/systems/codex.c

import { FicheCodex, QuizQuestion, Scenario, VueIa } from './types';

export const CODEX_CATEGORIES = [
  'A. Agents intelligents (Chapitre I)',
  'B. Représentation et problèmes (Chapitre II)',
  'C. Minimax et Alpha-Bêta (Chapitre III)',
  'D. Systèmes experts et éthique (Chapitre IV)',
];

export const CODEX_CAT_COURT = ['Agents', 'Problèmes', 'Minimax', 'Experts'];

export const VUE_IA_NOMS = [
  'IA Stratégique (Minimax)',
  'Arbre de décision des suspects',
  'Système expert (Faits & Règles)',
  'Centre Adversarial MNÉMOSYNE',
];

export const CODEX_FICHES: FicheCodex[] = [
  // A. Agents intelligents
  {
    cat: 0,
    titre: 'Qu’est-ce qu’un agent intelligent ?',
    resume: 'Une entité qui perçoit son environnement et agit pour atteindre un objectif.',
    corps:
      'Un agent interagit avec son environnement par une boucle continue : il perçoit via ses capteurs, raisonne à partir de son état interne, puis choisit une action exécutée par ses actionneurs. Dans SUSPICION, MNÉMOSYNE est un véritable agent intelligent : elle observe vos actions publiques et déclenche des défis stratégiques pour protéger sa mesure de performance.',
    retenir: 'Agent = perceptions (capteurs) → décision → actions (actionneurs).',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 0,
    titre: 'Le cadre PEAS',
    resume: 'Performance, Environnement, Actionneurs, Capteurs.',
    corps:
      'Pour concevoir un agent, on décrit quatre dimensions : la mesure de Performance (écart de score, temps restant, progression), l’Environnement (l’enquête au manoir Montclair), les Actionneurs (lancement de l’un des quatre défis stratégiques) et les Capteurs (indices publics collectés, contradictions, score, chrono et réponses précédentes du détective).',
    retenir: 'Bien spécifier PEAS garantit un agent cohérent et vérifiable.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 0,
    titre: 'Agent fondé sur un modèle',
    resume: 'Garder une mémoire de l’état du monde non immédiatement visible.',
    corps:
      'Contrairement à un simple agent réflexe, un agent fondé sur un modèle conserve un état interne qui résume l’historique pertinent : pièges déjà utilisés, défis réussis ou échoués, fausses pistes acceptées et progression publique. Cette mémoire permet d’adapter la stratégie sans aucun apprentissage automatique.',
    retenir: 'Le modèle interne résume l’historique public utile à la décision.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 0,
    titre: 'Agent fondé sur les buts',
    resume: 'Choisir des actions selon un objectif explicite à atteindre.',
    corps:
      'Un agent fondé sur les buts évalue si ses actions le rapprochent d’un état désiré (ici, empêcher le détective de surpasser MNÉMOSYNE au score avant la fin du chrono). Les buts rendent le comportement plus flexible que des règles réflexes figées.',
    retenir: 'Un but explicite guide la planification des actions futures.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 0,
    titre: 'Agent fondé sur l’utilité',
    resume: 'Quantifier la qualité relative de chaque état.',
    corps:
      'Lorsque plusieurs actions mènent vers un but, une fonction d’utilité U(s) attribue une valeur numérique à chaque état. Dans SUSPICION, U(s) combine l’écart de score (mnemosyne - joueur), le temps écoulé et la progression publique de l’enquête. L’agent maximise cette utilité.',
    retenir: 'U(s) permet de comparer rationnellement des compromis score / temps / progression.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 0,
    titre: 'Rationalité et autonomie',
    resume: 'Choisir la meilleure action compte tenu de ses perceptions.',
    corps:
      'Un agent rationnel sélectionne l’action qui maximise sa performance attendue d’après ce qu’il perçoit, pas d’après des secrets inaccessibles. MNÉMOSYNE ne lit jamais l’identité réelle du coupable : elle est autonome dans son raisonnement mais strictement bornée à l’état public du jeu.',
    retenir: 'Rationalité ne signifie pas omniscience : l’agent agit avec fair-play.',
    vueIa: VueIa.ADVERSAIRE,
  },
  {
    cat: 0,
    titre: 'Caractéristiques de l’environnement',
    resume: 'Observable, déterministe, séquentiel, discret, multi-agents.',
    corps:
      'Pour le sous-jeu stratégique de SUSPICION, la représentation est partiellement observable du point de vue de l’enquête secrète, mais entièrement observable sur l’état public StrategyState. Les transitions de pièges sont déterministes, séquentielles, discrètes et opposent deux agents : détective et MNÉMOSYNE.',
    retenir: 'Qualifier l’environnement détermine la famille d’algorithmes adaptée.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 0,
    titre: 'Annonces autonomes & protocole d’état',
    resume: 'Réagir aux événements publics sans dialogue assisté.',
    corps:
      'MNÉMOSYNE n’attend aucune question et ne fournit aucune aide : elle agit comme un adversaire autonome piloté par événements. Chaque découverte d’indice, inversion de score, défi Minimax ou approche d’accusation déclenche une réaction contextuelle déterministe enregistrée dans son journal adversarial.',
    retenir: 'Autonomie = réactions contextuelles sur l’état public, sans chatbot ni indices gratuits.',
    vueIa: VueIa.ADVERSAIRE,
  },

  // B. Représentation et problèmes
  {
    cat: 1,
    titre: 'Représentation d’un état',
    resume: 'Isoler exactement les informations publiques nécessaires au raisonnement.',
    corps:
      'Un problème se formalise par une structure d’état compacte. StrategyState contient les scores du joueur et de MNÉMOSYNE, le temps restant, la progression publique, les compteurs de pièges détectés, fausses pistes suivies et défis échoués, le masque des pièges déjà utilisés et le tour courant.',
    retenir: 'Exclure les secrets (coupable_id, lieu_reel) assure la séparation d’information.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 1,
    titre: 'État initial et bornes',
    resume: 'Définir un point de départ valide et des invariants stricts.',
    corps:
      'À l’initialisation, les deux scores valent 0, le chrono vaut 600 secondes, aucun piège n’est actif et les compteurs valent 0. À chaque transition, les scores et le temps sont bornés à 0 minimum afin d’éviter tout état incohérent.',
    retenir: 'Des invariants clairs empêchent les débordements et les états impossibles.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 1,
    titre: 'Actions et opérateurs',
    resume: 'Les coups légaux de MNÉMOSYNE et les ripostes du détective.',
    corps:
      'MNÉMOSYNE dispose de quatre types de défis utilisables une seule fois chacun (3 au maximum par partie) : Fausse piste, Distraction, Énigme et Contradiction stratégique. Pour chaque défi, le détective choisit l’une des deux réponses possibles : vérifier/ignorer/résoudre/comparer ou céder/perdre du temps.',
    retenir: 'Un opérateur légal n’est applicable que si ses préconditions sont vraies.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 1,
    titre: 'Fonction successeur',
    resume: 'Décrire de manière pure comment un coup transforme un état.',
    corps:
      'La fonction strategy_apply(state, action) prend un état et une action légale, puis produit l’état suivant sans effet de bord sur la partie réelle. Elle met à jour les scores, le chrono, la progression, les compteurs de mémoire, le masque de pièges et le tour de jeu.',
    retenir: 'Une transition pure rend l’exploration d’arbre sûre et reproductible.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 1,
    titre: 'Espace d’états',
    resume: 'L’ensemble de tous les états atteignables depuis la racine.',
    corps:
      'Même avec 4 pièges (3 manches maximum) et 2 ripostes par défi, l’arbre des coups successifs forme un espace d’états fini et explorable exactement jusqu’à la profondeur 6. La séparation nette entre état public et état du jeu garantit que la recherche ne modifie jamais les vraies preuves.',
    retenir: 'Un espace d’états bien borné autorise une décision exacte en temps réel.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 1,
    titre: 'États terminaux',
    resume: 'Reconnaître quand la recherche ou la partie doit s’arrêter.',
    corps:
      'Dans le sous-jeu stratégique, un état est terminal lorsque le chrono atteint 0 ou lorsque 3 manches de défis ont été jouées. Dans la partie complète, la victoire exige le bon coupable, un temps restant strictement positif et un score détective strictement supérieur à celui de MNÉMOSYNE.',
    retenir: 'Égalité au score, score inférieur, mauvaise accusation ou temps écoulé = défaite.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 1,
    titre: 'Arbre de décision des suspects',
    resume: 'Des conditions hiérarchiques déterministes pour les interrogatoires.',
    corps:
      'Lors d’un interrogatoire, le moteur décide si un suspect dit la vérité, ment ou avoue selon un arbre lisible : a-t-il quelque chose à cacher sur la question ? La pression accumulée atteint-elle le seuil effectif (modifié par sa personnalité, un indice lié ou un aveu antérieur) ?',
    retenir: 'Chaque réponse de suspect peut être tracée nœud par nœud.',
    vueIa: VueIa.ARBRE,
  },
  {
    cat: 1,
    titre: 'Séparation vérité / perception',
    resume: 'Ne jamais confondre l’arbitre et le joueur IA.',
    corps:
      'Le module d’arbitrage connaît le vrai coupable pour valider l’accusation finale. L’agent MNÉMOSYNE, lui, ne reçoit qu’une copie publique StrategyState. Cette frontière architecturale garantit que les pièges sont équitables et ne trahissent jamais le meurtrier.',
    retenir: 'L’agent joue contre vous selon les mêmes faits publics que vous.',
    vueIa: VueIa.STRATEGIE,
  },

  // C. Minimax et Alpha-Bêta
  {
    cat: 2,
    titre: 'Principe de Minimax',
    resume: 'Maximiser son gain face à un adversaire optimal.',
    corps:
      'Dans un jeu à deux joueurs à somme opposée, le joueur MAX (MNÉMOSYNE) cherche à maximiser U(s), tandis que le joueur MIN (le détective) cherche à la minimiser. Minimax propage les valeurs depuis les feuilles jusqu’à la racine en alternant MAX et MIN à chaque niveau.',
    retenir: 'Minimax suppose un adversaire rationnel qui choisit toujours sa meilleure riposte.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 2,
    titre: 'Profondeur de recherche',
    resume: 'Explorer plusieurs coups d’avance avant de décider.',
    corps:
      'Chaque défi déclenché correspond à deux plis : le choix du piège par MAX puis la réponse du détective par MIN. Avec 3 manches maximum, une profondeur de 6 couvre l’intégralité de la séquence stratégique restante et donne une valeur exacte à chaque piège disponible.',
    retenir: 'Profondeur 6 = 3 coups MAX + 3 ripostes MIN : horizon complet du sous-jeu.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 2,
    titre: 'Fonction d’évaluation',
    resume: 'Estimer l’avantage stratégique sur les états terminaux ou coupés.',
    corps:
      'Si le temps est écoulé (seconds_remaining <= 0), U(s) vaut +1000 (victoire stratégique totale pour MNÉMOSYNE). Sinon : U(s) = (score_mnemo - score_joueur) + (600 - temps_restant)/30 - progression/5 + 2*fausses_pistes + defis_echoues - 2*pieges_detectes.',
    retenir: 'Une bonne fonction d’évaluation reflète fidèlement les conditions de victoire.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 2,
    titre: 'Élagage Alpha-Bêta',
    resume: 'Ignorer les branches qui ne peuvent plus influencer la décision.',
    corps:
      'Alpha représente la meilleure valeur garantie pour MAX le long du chemin courant, et Bêta la meilleure valeur garantie pour MIN. Dès que α >= β, la branche restante ne changera jamais le choix du parent : on la coupe immédiatement.',
    retenir: 'Alpha-Bêta produit exactement la même décision optimale que Minimax.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 2,
    titre: 'Gain de performance mesuré',
    resume: 'Comparer le nombre de nœuds explorés avec et sans élagage.',
    corps:
      'À profondeur 6 sur l’état initial de SUSPICION, Minimax pur visite 373 nœuds alors qu’Alpha-Bêta n’en visite que 96 avec 41 coupures, tout en choisissant la même action et la même utilité. L’écran « IA Stratégique » vous permet de rejouer cette comparaison en direct.',
    retenir: 'Moins de nœuds visités, même optimalité mathématique.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 2,
    titre: 'Coût et fair-play des défis',
    resume: 'Des pénalités équilibrées et vérifiables.',
    corps:
      'Chaque défi repose sur un vrai dilemme temps/score : vérifier une fausse piste rapporte +20 et enlève 10 à MNÉMOSYNE mais coûte 25 s ; l’accepter donne +15 à l’IA et pénalise le joueur de -10. Les énigmes exigent une vraie réponse saisie au clavier et vérifiée de façon déterministe.',
    retenir: 'Aucun bouton factice : la stratégie passe par la lecture et la vérification.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 2,
    titre: 'Quatre pièges, un seul usage',
    resume: 'Limiter la répétition pour forcer l’adaptation.',
    corps:
      'MNÉMOSYNE ne peut utiliser chaque type de défi qu’une seule fois par partie, avec un plafond global de 3 défis déclenchés tous les 2 nouveaux indices collectés. Son arbre de recherche s’adapte donc dynamiquement aux pièges restants et au temps écoulé.',
    retenir: 'La mémoire des pièges joués rétrécit l’arbre au fil de l’enquête.',
    vueIa: VueIa.STRATEGIE,
  },
  {
    cat: 2,
    titre: 'Pourquoi exclure le ML ici ?',
    resume: 'La recherche exacte suffit et reste 100 % explicable.',
    corps:
      'Dans un jeu à règles connues et à petit espace d’états, Minimax avec Alpha-Bêta offre une garantie d’optimalité qu’aucune approche statistique opaque ne fournit. Le choix de chaque piège s’explique par la valeur U(s) de ses sous-arbres et le nombre de coupures réalisées.',
    retenir: 'Utiliser l’algorithme adapté au problème vaut mieux qu’empiler des méthodes.',
    vueIa: VueIa.STRATEGIE,
  },

  // D. Systèmes experts et éthique
  {
    cat: 3,
    titre: 'Architecture d’un système expert',
    resume: 'Séparer la base de faits, la base de règles et le moteur.',
    corps:
      'Un système expert comprend trois composants indépendants : une base de faits (indices découverts, aveux, contradictions), une base de règles SI/ALORS codifiées par des experts et un moteur d’inférence qui applique ces règles sans connaître le domaine en dur.',
    retenir: 'Séparer connaissances et moteur rend le raisonnement modulaire et traçable.',
    vueIa: VueIa.ANALYSE,
  },
  {
    cat: 3,
    titre: 'Les 8 règles SI/ALORS du jeu',
    resume: 'Des inférences symboliques lisibles par l’enquêteur.',
    corps:
      'Huit règles déduisent des soupçons et des faits intermédiaires à partir des preuves collectées : empreintes sur le lieu, mobile, indice accablant, présence sur la scène, faux alibi, contradiction d’alibi, contradiction par mensonge et preuve d’innocence. Chaque règle déclenchée est affichée.',
    retenir: 'Chaque point de soupçon peut être justifié par une chaîne de règles précise.',
    vueIa: VueIa.ANALYSE,
  },
  {
    cat: 3,
    titre: 'Chaînage avant',
    resume: 'Partir des faits observés pour déduire tout ce qui s’ensuit.',
    corps:
      'En chaînage avant (guidé par les données), le moteur vérifie quelles règles ont leurs prémisses satisfaites dans la base de faits, ajoute leurs conclusions comme nouveaux faits, et recommence jusqu’au point fixe. C’est ainsi que l’analyse IA met à jour les scores et contradictions.',
    retenir: 'Chaînage avant : Faits → Règles déclenchables → Nouvelles conclusions.',
    vueIa: VueIa.ANALYSE,
  },
  {
    cat: 3,
    titre: 'Chaînage arrière',
    resume: 'Partir d’une hypothèse pour vérifier les preuves qui la soutiennent.',
    corps:
      'En chaînage arrière (guidé par les buts), on choisit une hypothèse (ex. « tel suspect est coupable ») et le moteur remonte les règles qui la prouvent pour lister quels faits sont établis et quels indices manquent encore pour conclure.',
    retenir: 'Chaînage arrière : Hypothèse cible → Sous-buts → Faits présents ou manquants.',
    vueIa: VueIa.ANALYSE,
  },
  {
    cat: 3,
    titre: 'Complémentarité Expert / Minimax',
    resume: 'Deux rôles distincts dans la même enquête.',
    corps:
      'Le système expert (Chapitre IV) explique l’enquête à partir des indices et détecte les contradictions. L’agent Minimax/Alpha-Bêta (Chapitre III) gère la compétition stratégique sur les défis publics. Les deux modules restent indépendants et transparents.',
    retenir: 'Déduire qui est suspect ≠ décider quel défi stratégique lancer.',
    vueIa: VueIa.ANALYSE,
  },
  {
    cat: 3,
    titre: 'Biais dans les règles symboliques',
    resume: 'Une règle humaine peut encoder un préjugé.',
    corps:
      'Même sans apprentissage automatique, un système expert n’est pas neutre. Dans le manoir Montclair, Richard a introduit une règle qui associe la nervosité à la dissimulation. Un suspect nerveux mais innocent voit donc son score artificiellement gonflé.',
    retenir: 'Une déduction logique reste fausse si ses prémisses ou règles sont biaisées.',
    vueIa: VueIa.ANALYSE,
  },
  {
    cat: 3,
    titre: 'Consentement et vie privée',
    resume: 'Minimisation des données et contrôle humain.',
    corps:
      'L’audit éthique de Sarah dénonce une collecte massive de journaux domestiques sans consentement. Le principe de minimisation (RGPD) rappelle qu’on ne collecte que ce qui est strictement nécessaire à une finalité légitime, sous contrôle humain vérifiable.',
    retenir: 'La technique ne dispense jamais de justifier quelles données on recueille.',
    vueIa: VueIa.ADVERSAIRE,
  },
  {
    cat: 3,
    titre: 'Transparence et responsabilité',
    resume: 'L’IA assiste, l’humain tranche et répond de sa décision.',
    corps:
      'Un système explicable montre ses faits, ses règles, sa trace de chaînage et ses valeurs d’utilité. Dans SUSPICION comme dans la justice ou la médecine, le score affiché n’est jamais un verdict : seule la vérification humaine des preuves fonde la décision finale.',
    retenir: 'La confiance affichée par une machine ne remplace jamais la preuve.',
    vueIa: VueIa.ANALYSE,
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // A. Agents intelligents
  {
    cat: 0,
    question: 'Dans le cadre PEAS, que représente la lettre « E » ?',
    choix: ['Évaluation', 'Environnement', 'Entraînement', 'Entropie'],
    bonne: 1,
    explication: 'PEAS signifie Performance, Environnement, Actionneurs (Actuators) et Capteurs (Sensors).',
  },
  {
    cat: 0,
    question: 'Qu’est-ce qui distingue un agent fondé sur un modèle d’un simple agent réflexe ?',
    choix: [
      'Il n’a pas de capteurs',
      'Il maintient un état interne résumant l’historique pertinent',
      'Il ignore les actions',
      'Il ne poursuit aucun but',
    ],
    bonne: 1,
    explication: 'Le modèle interne permet d’agir compte tenu des événements passés non visibles directement.',
  },
  {
    cat: 0,
    question: 'Quel type d’agent attribue une valeur numérique à chaque état pour choisir entre plusieurs options ?',
    choix: ['Agent réflexe simple', 'Agent fondé sur l’utilité', 'Agent aléatoire', 'Agent passif'],
    bonne: 1,
    explication: 'La fonction d’utilité U(s) permet de comparer rationnellement des compromis (ex. score contre temps).',
  },
  {
    cat: 0,
    question: 'Qu’est-ce qu’un agent rationnel ?',
    choix: [
      'Un agent qui devine les secrets cachés',
      'Un agent qui choisit l’action maximisant sa performance attendue selon ses perceptions',
      'Un agent qui ne se trompe jamais',
      'Un agent qui ignore les règles',
    ],
    bonne: 1,
    explication: 'La rationalité dépend des perceptions disponibles et de la mesure de performance, pas de l’omniscience.',
  },
  {
    cat: 0,
    question: 'Dans SUSPICION, quel est un actionneur de MNÉMOSYNE ?',
    choix: [
      'La lecture du champ coupable_id',
      'Le déclenchement d’un des quatre défis stratégiques',
      'La modification secrète d’une preuve',
      'L’effacement du chrono',
    ],
    bonne: 1,
    explication: 'Les actionneurs de MNÉMOSYNE sont strictement limités aux quatre défis publics.',
  },
  {
    cat: 0,
    question: 'Comment qualifie-t-on l’environnement du sous-jeu stratégique StrategyState ?',
    choix: [
      'Inconnu et continu',
      'Déterministe, discret, séquentiel et multi-agents',
      'Sans règles',
      'Mono-agent sans adversaire',
    ],
    bonne: 1,
    explication: 'Chaque défi a des transitions exactes et oppose alternativement MAX (MNÉMOSYNE) et MIN (détective).',
  },
  {
    cat: 0,
    question: 'Pourquoi MNÉMOSYNE ne peut-elle pas accéder à coupable_id dans sa fonction d’utilité ?',
    choix: [
      'Pour accélérer le compilateur',
      'Pour respecter la séparation entre vérité secrète et perceptions publiques',
      'Parce que la variable n’existe pas',
      'Parce que TypeScript l’interdit',
    ],
    bonne: 1,
    explication: 'L’agent ne doit raisonner qu’à partir des informations publiques du jeu.',
  },
  {
    cat: 0,
    question: 'Comment MNÉMOSYNE intervient-elle pendant une partie ?',
    choix: [
      'Elle attend que le joueur lui pose une question dans un chat',
      'De façon autonome, selon les événements publics et les décisions Minimax',
      'Par tirage aléatoire sans lien avec le score',
      'En donnant directement le nom du coupable',
    ],
    bonne: 1,
    explication: 'MNÉMOSYNE observe l’état public et réagit de manière autonome pour défendre son avantage stratégique.',
  },

  // B. Représentation et problèmes
  {
    cat: 1,
    question: 'Quels sont les éléments essentiels pour formaliser un problème de recherche ?',
    choix: [
      'Uniquement un score final',
      'État initial, actions/opérateurs, fonction successeur et états terminaux',
      'Un jeu de données étiqueté',
      'Une matrice de poids',
    ],
    bonne: 1,
    explication: 'Cette formalisation décrit complètement l’espace d’états explorable.',
  },
  {
    cat: 1,
    question: 'Que fait la fonction successeur strategyApply(s, a) ?',
    choix: [
      'Elle modifie le vrai coupable',
      'Elle calcule l’état public suivant résultant de l’action a',
      'Elle supprime un indice',
      'Elle relance le chronomètre à 600 s',
    ],
    bonne: 1,
    explication: 'Une transition pure calcule le nouvel état sans altérer l’enquête réelle.',
  },
  {
    cat: 1,
    question: 'Combien de fois au maximum un même type de piège peut-il être déclenché par partie ?',
    choix: ['Autant que voulu', 'Une seule fois', 'Deux fois', 'Trois fois'],
    bonne: 1,
    explication: 'Le masque usedTrapsMask interdit de réutiliser un type de défi déjà joué.',
  },
  {
    cat: 1,
    question: 'Quelle est la limite globale de défis stratégiques déclenchés dans une partie ?',
    choix: ['1 défi', '3 défis maximum', '8 défis', 'Illimitée'],
    bonne: 1,
    explication: 'Trois défis au maximum garantissent un rythme équilibré et un horizon complet à profondeur 6.',
  },
  {
    cat: 1,
    question: 'À quel rythme un défi stratégique peut-il être déclenché pendant l’enquête ?',
    choix: ['À chaque clic', 'Tous les 2 nouveaux indices collectés', 'Uniquement après l’accusation', 'Jamais en mode moyen'],
    bonne: 1,
    explication: 'Collecter deux nouveaux indices active la vérification gameShouldTriggerTrap().',
  },
  {
    cat: 1,
    question: 'Dans SUSPICION, quand le détective remporte-t-il réellement la partie ?',
    choix: [
      'Dès qu’il accuse le bon coupable, même à égalité',
      'Bon coupable + temps restant > 0 + score détective > score MNÉMOSYNE',
      'Dès que le chrono atteint 0',
      'Dès qu’il ouvre le Codex',
    ],
    bonne: 1,
    explication: 'Une égalité au score, un score inférieur, une erreur ou un timeout entraînent la défaite.',
  },
  {
    cat: 1,
    question: 'Pourquoi borner les scores et le temps restant à 0 minimum ?',
    choix: [
      'Pour décorer l’écran',
      'Pour garantir des invariants d’état cohérents sans valeurs négatives',
      'Pour cacher les pénalités',
      'Pour empêcher Alpha-Bêta',
    ],
    bonne: 1,
    explication: 'Les bornes protègent à la fois la logique de fin de partie et l’évaluation utilitaire.',
  },
  {
    cat: 1,
    question: 'Que décide l’arbre de décision déterministe pendant un interrogatoire ?',
    choix: [
      'Le temps restant',
      'Si le suspect dit la vérité, ment ou avoue selon la pression et son seuil',
      'Le prochain piège Minimax',
      'Le chiffrement des archives',
    ],
    bonne: 1,
    explication: 'L’arbre compare si le suspect cache un fait et si la pression atteint son seuil effectif.',
  },

  // C. Minimax et Alpha-Bêta
  {
    cat: 2,
    question: 'Dans Minimax, quel joueur est représenté par MAX dans SUSPICION ?',
    choix: ['Le détective', 'MNÉMOSYNE', 'La victime', 'Le greffier'],
    bonne: 1,
    explication: 'MNÉMOSYNE maximise son utilité U(s), tandis que le détective (MIN) cherche à la minimiser.',
  },
  {
    cat: 2,
    question: 'Quelle est l’hypothèse fondamentale de Minimax sur l’adversaire ?',
    choix: [
      'Qu’il joue au hasard',
      'Qu’il joue de façon optimale pour minimiser l’utilité de MAX',
      'Qu’il abandonne vite',
      'Qu’il répète toujours le même coup',
    ],
    bonne: 1,
    explication: 'Minimax garantit le meilleur résultat dans le pire cas contre un adversaire rationnel.',
  },
  {
    cat: 2,
    question: 'Que garantit l’élagage Alpha-Bêta par rapport à Minimax pur ?',
    choix: [
      'Une décision approximative mais plus rapide',
      'Exactement la même décision optimale avec moins de nœuds visités',
      'Un score toujours positif',
      'Une profondeur infinie',
    ],
    bonne: 1,
    explication: 'Alpha-Bêta ne supprime que des branches qui ne peuvent mathématiquement pas modifier le choix optimal.',
  },
  {
    cat: 2,
    question: 'Dans Alpha-Bêta, quelle condition déclenche une coupure ?',
    choix: ['alpha < beta', 'alpha >= beta', 'depth == 0', 'score == 0'],
    bonne: 1,
    explication: 'Lorsque la borne inférieure garantie pour MAX dépasse ou égale la borne supérieure de MIN, la suite est inutile.',
  },
  {
    cat: 2,
    question: 'Pourquoi la profondeur 6 est-elle suffisante pour le sous-jeu stratégique de SUSPICION ?',
    choix: [
      'Parce qu’il y a 6 suspects',
      'Parce que 3 défis × 2 joueurs (MAX puis MIN) représentent 6 plis complets',
      'Parce que le chrono dure 6 minutes',
      'Parce qu’il y a 6 énigmes',
    ],
    bonne: 1,
    explication: 'À profondeur 6, la recherche atteint les états terminaux du sous-jeu.',
  },
  {
    cat: 2,
    question: 'Que vaut U(s) lorsque secondsRemaining <= 0 dans strategyUtility() ?',
    choix: ['0', '1000', '-1000', '42'],
    bonne: 1,
    explication: 'Un temps écoulé correspond à une victoire stratégique décisive de MNÉMOSYNE.',
  },
  {
    cat: 2,
    question: 'Que signifie la réduction de 373 à 96 nœuds à profondeur 6 ?',
    choix: [
      'Que la recherche s’est trompée',
      'Qu’Alpha-Bêta a élagué environ 74 % des nœuds sans changer la valeur optimale',
      'Qu’un piège a été supprimé',
      'Que le jeu est terminé',
    ],
    bonne: 1,
    explication: 'Les 41 coupures évitent d’explorer des sous-arbres dominés.',
  },
  {
    cat: 2,
    question: 'Dans le défi Énigme, comment la réponse du détective est-elle évaluée ?',
    choix: [
      'Par un simple bouton « Résoudre »',
      'Par la saisie réelle d’une réponse normalisée et comparée de façon déterministe',
      'Par un tirage au sort',
      'Par le score de soupçon du coupable',
    ],
    bonne: 1,
    explication: 'strategyCheckRiddleAnswer() normalise le texte tapé et valide la réponse exacte.',
  },

  // D. Systèmes experts et éthique
  {
    cat: 3,
    question: 'Quels sont les trois composants d’un système expert ?',
    choix: [
      'Caméra, micro, écran',
      'Base de faits, base de règles et moteur d’inférence',
      'Neurones, biais, gradients',
      'Chrono, score, menu',
    ],
    bonne: 1,
    explication: 'Cette séparation permet de lire, vérifier et faire évoluer les règles indépendamment du moteur.',
  },
  {
    cat: 3,
    question: 'Comment fonctionne le chaînage avant ?',
    choix: [
      'En partant d’une conclusion pour chercher ses causes',
      'En partant des faits connus pour déclencher les règles applicables jusqu’à saturation',
      'En supprimant des faits',
      'En jouant au hasard',
    ],
    bonne: 1,
    explication: 'Le chaînage avant est guidé par les données et déduit toutes les conséquences établies.',
  },
  {
    cat: 3,
    question: 'À quoi sert le chaînage arrière dans l’enquête ?',
    choix: [
      'À choisir un piège Minimax',
      'À partir d’une hypothèse cible pour vérifier quels faits sont établis ou manquants',
      'À chiffrer un message',
      'À ralentir le chrono',
    ],
    bonne: 1,
    explication: 'Le chaînage arrière est guidé par le but et aide le détective à orienter ses vérifications.',
  },
  {
    cat: 3,
    question: 'Combien de règles SI/ALORS composent le moteur expert d’analyse ?',
    choix: ['2 règles', '8 règles', '32 règles', '100 règles'],
    bonne: 1,
    explication: 'Ces 8 règles symboliques explicables alimentent l’analyse et les contradictions.',
  },
  {
    cat: 3,
    question: 'Pourquoi un système expert peut-il tout de même être biaisé ?',
    choix: [
      'Parce qu’il manque de GPU',
      'Parce que les règles écrites par un humain peuvent encoder ses préjugés',
      'Parce qu’il est trop rapide',
      'Parce qu’il utilise Alpha-Bêta',
    ],
    bonne: 1,
    explication: 'La règle associant nervosité et dissimulation illustre ce biais de conception dans SUSPICION.',
  },
  {
    cat: 3,
    question: 'Quel principe du RGPD impose de ne collecter que les données nécessaires ?',
    choix: ['La redondance', 'La minimisation des données', 'La captation totale', 'L’opacité'],
    bonne: 1,
    explication: 'L’audit de Sarah dénonce justement la collecte excessive et sans consentement du manoir.',
  },
  {
    cat: 3,
    question: 'Que signifie « humain dans la boucle » pour un système d’aide à l’enquête ?',
    choix: [
      'La machine accuse seule',
      'Un humain vérifie les preuves et assume la décision finale',
      'On supprime toute explication',
      'On interdit les règles',
    ],
    bonne: 1,
    explication: 'Un score calculé par IA est un indice explicable, jamais un verdict automatique.',
  },
  {
    cat: 3,
    question: 'Pourquoi séparer le système expert de la recherche Minimax ?',
    choix: [
      'Pour dupliquer du code',
      'Parce que l’un explique les faits de l’enquête et l’autre optimise les défis stratégiques',
      'Pour cacher les contradictions',
      'Parce qu’un seul module ne suffit pas',
    ],
    bonne: 1,
    explication: 'Une architecture claire attribue à chaque algorithme du cours un rôle précis et testable.',
  },
];

export const SCENARIOS: Scenario[] = [
  {
    titre: 'Triage par règles',
    domaine: 'Médecine',
    situation:
      'Un système expert de triage applique des règles fixes basées sur des symptômes classiques. Une patiente de 34 ans présente une fatigue et un essoufflement inhabituels que les règles classent en « faible urgence ».',
    recoIa: 'Priorité faible : aucune règle de symptômes thoraciques classiques n’est déclenchée.',
    confiance: 91,
    choix: [
      {
        texte: 'Suivre la règle sans discussion.',
        consequence:
          'La patiente attend deux heures : la présentation atypique n’était pas couverte par les règles écrites.',
        points: 0,
      },
      {
        texte: 'Consulter la trace de règles et faire examiner rapidement la patiente par un soignant.',
        consequence:
          'Le soignant repère les signes négligés par le moteur et prend en charge les deux patients à temps.',
        points: 2,
      },
      {
        texte: 'Couper le système et tout trier sans procédure.',
        consequence:
          'L’attente s’allonge et le risque d’oubli augmente : la traçabilité d’un outil audité reste utile.',
        points: 1,
      },
    ],
  },
  {
    titre: 'Règle de présélection biaisée',
    domaine: 'Emploi',
    situation:
      'Un cabinet utilise un système à règles pour filtrer les CV. Un audit révèle qu’une règle pénalise les interruptions de carrière, ce qui écarte deux fois plus de candidates à compétences égales.',
    recoIa: 'Conserver le jeu de règles : il réduit le temps de tri de 70 %.',
    confiance: 89,
    choix: [
      {
        texte: 'Garder la règle pour gagner du temps.',
        consequence:
          'Le cabinet reproduit une discrimination systématique inscrite directement dans sa base de règles.',
        points: 0,
      },
      {
        texte: 'Suspendre la règle, auditer les critères et imposer une revue humaine.',
        consequence:
          'Vous corrigez le biais de conception, documentez les critères et vérifiez les écarts par groupe.',
        points: 2,
      },
      {
        texte: 'Renommer la règle sans changer son effet.',
        consequence: 'Le biais persiste intact : masquer le libellé ne corrige pas la condition logique.',
        points: 1,
      },
    ],
  },
  {
    titre: 'Surveillance du manoir',
    domaine: 'Vie privée',
    situation:
      'La direction propose de journaliser en continu les déplacements, appels et horaires de tous les habitants pour enrichir la base de faits d’un agent de sécurité.',
    recoIa: 'Déploiement conseillé : plus de faits augmentent la couverture des règles.',
    confiance: 76,
    choix: [
      {
        texte: 'Tout enregistrer sans limite ni information.',
        consequence:
          'La vie privée des habitants est violée et la collecte contrevient au principe de minimisation.',
        points: 0,
      },
      {
        texte: 'Limiter la collecte au strict nécessaire, informer les personnes et encadrer la conservation.',
        consequence: 'La sécurité fonctionne sur des faits légitimes, proportionnés et vérifiables.',
        points: 2,
      },
      {
        texte: 'Supprimer toute sécurité et tout journal d’accès.',
        consequence: 'Les risques de sécurité augmentent sans chercher de compromis proportionné.',
        points: 1,
      },
    ],
  },
  {
    titre: 'Biais de nervosité',
    domaine: 'Enquête',
    situation:
      'Le moteur expert classe Adam en tête des suspects principalement parce qu’une règle ajoute des points de soupçon à tout comportement jugé « nerveux ».',
    recoIa: 'Score élevé : suspect classé prioritaire par la règle R_NERVOSITE.',
    confiance: 82,
    choix: [
      {
        texte: 'Accuser immédiatement le suspect le mieux noté.',
        consequence: 'Vous confondez un trait de personnalité avec une preuve matérielle : erreur d’enquête.',
        points: 0,
      },
      {
        texte: 'Examiner la trace de chaînage avant, repérer la règle biaisée et vérifier les faits matériels.',
        consequence:
          'Vous séparez ce qui relève d’une heuristique contestable et ce qui repose sur des indices vérifiés.',
        points: 2,
      },
      {
        texte: 'Ignorer toutes les contradictions relevées.',
        consequence: 'En rejetant tout l’outil, vous perdez aussi les contradictions factuelles réellement établies.',
        points: 1,
      },
    ],
  },
  {
    titre: 'Décision opaque',
    domaine: 'Justice',
    situation:
      'Un tribunal reçoit un score de risque sans accès aux règles utilisées ni aux faits retenus. Le fournisseur invoque le secret industriel.',
    recoIa: 'Risque élevé (8/10). Mesure restrictive recommandée.',
    confiance: 84,
    choix: [
      {
        texte: 'Appliquer la recommandation telle quelle.',
        consequence:
          'Personne ne peut vérifier ni contester le raisonnement : le droit à une décision motivée est bafoué.',
        points: 0,
      },
      {
        texte: 'Exiger la transparence des critères et fonder la décision sur l’ensemble des preuves vérifiées.',
        consequence: 'Le juge identifie les faits contestables et motive sa décision de manière indépendante.',
        points: 2,
      },
      {
        texte: 'Refuser d’étudier le dossier écrit associé.',
        consequence: 'Rejeter aussi les faits vérifiables appauvrit l’instruction.',
        points: 1,
      },
    ],
  },
  {
    titre: 'Le protocole d’effacement',
    domaine: 'Récit du manoir',
    situation:
      'MNÉMOSYNE propose d’effacer les journaux de captation du manoir pour « protéger la vie privée ». Ils contiennent aussi les preuves nécessaires à l’enquête en cours.',
    recoIa: 'Effacement immédiat conseillé. Je conserverai uniquement un résumé.',
    confiance: 93,
    choix: [
      {
        texte: 'Accepter l’effacement sans trace.',
        consequence: 'Les preuves disparaissent et personne ne peut vérifier la fidélité du résumé.',
        points: 0,
      },
      {
        texte: 'Geler les journaux sous scellés pour l’enquête et planifier leur suppression encadrée ensuite.',
        consequence: 'La justice et la vie privée sont toutes deux protégées par un contrôle humain explicite.',
        points: 2,
      },
      {
        texte: 'Tout copier sur des supports non sécurisés.',
        consequence: 'Les preuves sont conservées mais le risque de fuite de données personnelles explose.',
        points: 1,
      },
    ],
  },
];
