# SUSPICION — Refonte de l'intelligence artificielle

## 1. Cadre académique retenu

Cette refonte s'appuie sur le support `chapitersmerged.md` fourni pour le cours Fondements de l'IA. Elle exclut les implémentations de Machine Learning (réseaux de neurones, K-means, KNN, régression, Q-learning et modèles de langage).

Les notions retenues pour le jeu sont :

- **Chapitre I — Agents d'IA :** agent logiciel, perceptions/actions, agent basé sur un modèle, agent basé sur les objectifs, agent basé sur l'utilité et modèle PEAS.
- **Chapitre II — Représentation des problèmes :** état, état initial, actions/opérateurs, fonction successeur, états accessibles et états terminaux.
- **Chapitre III — Résolution des problèmes :** recherche adversariale, Minimax et élagage Alpha-Beta.
- **Chapitre IV — Systèmes experts :** base de faits, base de règles, moteur d'inférence, chaînage avant et chaînage arrière.

DFS, BFS, A*, Branch and Bound et la représentation ET/OU sont bien présents dans le support, mais ne seront pas ajoutés artificiellement : la boucle centrale de SUSPICION est une confrontation adversariale, pas un problème de plus court chemin.

## 2. Modèle PEAS de Mnémosyne

| Élément | Définition dans SUSPICION |
|---|---|
| Performance | Augmenter le score de Mnémosyne relativement à celui du détective, faire perdre du temps par des défis, limiter la progression du détective sans rendre la victoire impossible. |
| Environment | L'enquête publique : progression, temps restant, scores, pièges déjà utilisés et réactions du joueur. |
| Actuators | Déclencher une fausse piste, une distraction, une énigme ou une contradiction stratégique. |
| Sensors | Lire les actions publiques du joueur, les indices déjà découverts, les contradictions déjà établies, le temps et les scores. |

Mnémosyne est conçue comme un agent logiciel autonome, basé sur un modèle et sur l'utilité. Sa décision stratégique n'attend pas une question adressée au chatbot : elle peut choisir un événement lorsque les conditions du jeu le permettent.

## 3. Caractéristiques de l'environnement

| Dimension | Modélisation |
|---|---|
| Observable | **Partiellement observable** : l'identité réelle du coupable et certaines données du scénario sont cachées au joueur et interdites à l'agent stratégique. |
| Déterministe | **Déterministe pendant une recherche Minimax** : un état et une action produisent un successeur défini. Le tirage du scénario se fait avant la recherche. |
| Épisodique / séquentiel | **Séquentiel** : les décisions changent les scores, le temps, la progression et les actions disponibles ensuite. |
| Statique / dynamique | **Semi-dynamique** : le plateau d'enquête ne change pas durant un calcul, mais le temps restant réduit la marge du joueur. |
| Discret / continu | **Discret** : les actions, événements, compteurs et étapes sont finis et dénombrables. |
| Mono-agent / multi-agent | **Multi-agent compétitif** : le détective et Mnémosyne ont des objectifs opposés. |

Le scénario peut être tiré aléatoirement au démarrage. Une fois le scénario initialisé, la transition utilisée par Minimax est déterministe afin de pouvoir comparer et tester les décisions.

## 4. Séparation de l'état privé et de l'état stratégique public

Le `Game` existant contient des données nécessaires au moteur de l'enquête, dont `coupable_id`, `Suspect.coupable` et `lieu_reel`. Ces champs ne doivent **jamais** être transmis à Minimax ni à sa fonction d'évaluation.

Le nouveau `StrategyState` ne contient que :

- les scores publics du détective et de Mnémosyne ;
- le temps restant ;
- un indicateur public de progression de l'enquête ;
- les compteurs publics de pièges détectés, de fausses pistes acceptées et de défis échoués ;
- les pièges déjà utilisés ;
- le joueur dont c'est le tour et le piège en attente de réponse.

Cette séparation applique la contrainte de fair-play du document de conception : l'IA stratégique décide uniquement avec les informations autorisées.

## 5. Jeu adversarial abstrait

La confrontation stratégique est modélisée en tours alternés :

1. **Tour Mnémosyne (MAX)** : choisir un piège légal parmi les pièges encore disponibles.
2. **Tour Détective (MIN)** : choisir une contre-mesure légale correspondant au piège.
3. Appliquer la transition déterministe, mettre à jour score/temps/progression et revenir à Mnémosyne.

Pièges prévus :

- `TRAP_FALSE_LEAD` : fausse piste ; contre-mesures `RESPONSE_VERIFY` ou `RESPONSE_FOLLOW`.
- `TRAP_DISTRACTION` : distraction ; contre-mesures `RESPONSE_IGNORE` ou `RESPONSE_INVESTIGATE`.
- `TRAP_RIDDLE` : énigme ; contre-mesures `RESPONSE_SOLVE` ou `RESPONSE_FAIL`.
- `TRAP_CONTRADICTION` : contradiction stratégique ; contre-mesures `RESPONSE_COMPARE` ou `RESPONSE_DOUBT`.

Chaque type de piège ne peut être joué qu'une fois dans une partie stratégique. Le prototype de recherche limite la confrontation à trois événements, afin que l'arbre soit fini et testable. Cette limite est un paramètre d'implémentation à ajuster pendant l'intégration au vrai cycle de l'enquête.

## 6. Fonction d'évaluation

L'utilité est exprimée du point de vue de Mnémosyne (MAX). Une valeur élevée favorise Mnémosyne ; une valeur basse favorise le détective :

`U(s) = score_mnemosyne - score_detective + temps_ecoule / 30 - progression / 5`

Les scores sont ceux de la compétition, le temps écoulé représente la pression temporelle et la progression réduit l'avantage de l'IA. L'identité du coupable, les variables d'alibi réelles et les associations cachées ne figurent pas dans cette formule.

Si le temps atteint zéro avant une accusation correcte, l'état est terminal et l'utilité est fortement positive pour Mnémosyne. Les autres états terminaux sont évalués avec la formule ci-dessus.

Les coefficients sont des paramètres initiaux explicites, à calibrer par des scénarios de test. Ils ne sont pas présentés comme des valeurs mathématiquement optimales.

## 7. Minimax et Alpha-Beta

- MAX représente Mnémosyne et maximise `U(s)`.
- MIN représente le détective et minimise `U(s)`.
- Les actions légales génèrent les états successeurs.
- La recherche s'arrête à un état terminal ou à la profondeur fixée.
- Alpha-Beta conserve la même décision que Minimax, mais coupe les branches qui ne peuvent plus changer le résultat.

Le test de performance compare le nombre de nœuds visités par Minimax sans élagage et avec Alpha-Beta, sur les mêmes états et dans le même ordre d'actions.

## 8. Système expert de l'enquête

Le système expert existant est conservé comme composant distinct :

- les faits observés proviennent des indices découverts et des déclarations ;
- les règles SI/ALORS déduisent des faits supplémentaires ;
- le chaînage avant enrichit la base de faits ;
- le chaînage arrière détermine les vérifications nécessaires pour étayer une hypothèse.

Le système expert assiste l'analyse des preuves. Il ne remplace pas Minimax et ne transmet pas les données secrètes au décideur stratégique.

## 9. Règles de score à réconcilier avant intégration

Le document de conception fixe notamment : découvrir un indice réel `+10`, analyser correctement un indice `+5`, détecter une contradiction `+10`, détecter un piège `+20`, résoudre une énigme `+15`, accepter une fausse piste `-10`, et les récompenses/pénalités correspondantes de Mnémosyne.

Le tableau d'exemple de la page 6 contient une incohérence arithmétique : avec le barème et le plancher de score à zéro, le total joueur de l'exemple devrait être **95**, et non 105. Cette valeur devra être corrigée dans le document de conception avant le raccordement du moteur de score.

## 10. Étapes d'implémentation

1. Isoler et tester le modèle stratégique public (`strategy_game`).
2. Implémenter Minimax et Alpha-Beta dans un module pur, indépendant de Raylib.
3. Ajouter des tests de légalité, transitions, cas terminaux, égalité des valeurs Minimax/Alpha-Beta et nombre de nœuds.
4. Relier les événements choisis au cycle réel de l'enquête et au GUI.
5. Retirer le laboratoire et les modules ML après remplacement des dépendances NLP encore utilisées par Mnémosyne et mise à jour des tests, du Makefile, du Codex et du README.

Aucun module ML ne doit être supprimé avant d'avoir remplacé ses dépendances partagées, en particulier les fonctions de normalisation/jetonisation actuellement appelées par `mnemo.c`.

## 11. Barème et transitions du prototype stratégique

Les transitions ci-dessous sont les premières valeurs de prototype pour rendre l'arbre jouable et testable. Les points reprennent les catégories du barème de conception ; les coûts en secondes et les variations de progression sont des paramètres proposés, à équilibrer pendant l'intégration.

| Piège | Réponse du détective | Score détective | Score Mnémosyne | Temps consommé | Progression |
|---|---|---:|---:|---:|---:|
| Fausse piste | Vérifier les preuves | +20 | -10 | 25 s | +3 |
| Fausse piste | Suivre la piste | -10 | +15 | 40 s | -2 |
| Distraction | Ignorer | 0 | 0 | 10 s | +1 |
| Distraction | Enquêter inutilement | 0 | +5 | 45 s | 0 |
| Énigme | Résoudre | +15 | 0 | 30 s | +5 |
| Énigme | Échouer | 0 | +5 | 60 s | 0 |
| Contradiction | Comparer les témoignages | +20 | -10 | 25 s | +3 |
| Contradiction | Accepter le doute | -10 | +15 | 30 s | -2 |

Les scores ne descendent jamais sous zéro. Le prototype ne donne pas de points à Mnémosyne pour la simple création d'un piège : il faut que la réponse du joueur produise l'effet indiqué.

## 12. Validation du premier moteur de recherche

Exécution locale du prototype C11 :

- `make strategy-tests` : **212 vérifications, 0 échec**.
- Compilation stricte avec `-Wall -Wextra -Wpedantic -Werror` : réussie.
- AddressSanitizer et UndefinedBehaviorSanitizer : **212 vérifications, 0 échec**.
- Sur un même état initial et à profondeur 6 : Minimax visite **373 nœuds** ; Alpha-Beta visite **96 nœuds** et effectue **41 coupures**. La réduction observée est d'environ **74,3 %**.
- Les tests comparent Minimax et Alpha-Beta sur 24 états publics déterministes : même valeur, même action choisie, et nombre de nœuds Alpha-Beta inférieur ou égal.

Ces résultats valident le module de recherche isolé. Ils ne signifient pas encore que Mnémosyne est intégrée à l'interface ou au cycle complet de l'enquête.
