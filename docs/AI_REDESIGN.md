# SUSPICION — Refonte de l'intelligence artificielle

## 1. Cadre académique et périmètre final

Cette refonte implémente et intègre dans **SUSPICION** uniquement les notions du cours **Fondements de l'IA** :

- **Chapitre I — Agents d'IA :** agent logiciel, perceptions/actions, capteurs/actionneurs, agent basé sur un modèle, agent basé sur les objectifs, agent basé sur l'utilité et modèle PEAS.
- **Chapitre II — Représentation des problèmes :** état, état initial, actions/opérateurs, fonction successeur, espace d'états et états terminaux.
- **Chapitre III — Résolution des problèmes :** recherche adversariale **Minimax** et **élagage Alpha-Beta**.
- **Chapitre IV — Systèmes experts :** base de faits, base de règles (8 règles SI/ALORS), moteur d'inférence, chaînage avant et chaînage arrière.

Tout le Machine Learning a été **supprimé** du code actif, du Makefile, des tests, du Codex, de l'histoire et de la documentation (`ml.c`, `ml.h`, `scr_labo.c`, anciennes expériences ML, anciens défis ML et captures `08_laboratoire.jpg` à `11_labo_arbre_decision.jpg`). Les utilitaires déterministes de traitement de texte nécessaires au dialogue par mots-clés et à la correction des énigmes ont été isolés dans `code/systems/text_utils.c/.h`.

Aucun algorithme de recherche de chemin (DFS, BFS, A*, Branch and Bound) n'a été ajouté artificiellement.

## 2. Modèle PEAS de MNÉMOSYNE

| Élément | Implémentation dans SUSPICION |
|---|---|
| **Performance** | Maximiser `score_mnemosyne - score_detective`, augmenter la pression temporelle et ralentir la progression sans rendre la victoire impossible. |
| **Environment** | État public de l'enquête : scores, temps restant, progression publique, compteurs de défis et pièges déjà consommés. |
| **Actuators** | Déclencher l'un des quatre défis stratégiques (`TRAP_FALSE_LEAD`, `TRAP_DISTRACTION`, `TRAP_RIDDLE`, `TRAP_CONTRADICTION`), chacun au plus une fois par partie. |
| **Sensors** | Lire uniquement `StrategyState` (indices découverts, contradictions publiques, erreurs, pièges détectés, temps restant et scores). |

## 3. Caractéristiques de l'environnement

| Dimension | Modélisation |
|---|---|
| Observable | **Partiellement observable** : l'identité du coupable et les données secrètes restent cachées au joueur et interdites à Minimax. |
| Déterministe | **Déterministe pendant la recherche** : un état et une action produisent un successeur unique. |
| Épisodique / séquentiel | **Séquentiel** : chaque défi modifie les scores, le temps, la progression et les pièges restants. |
| Statique / dynamique | **Semi-dynamique** : l'arbre est figé pendant le calcul, mais le chronomètre de 600 s réduit la marge du joueur. |
| Discret / continu | **Discret** : actions, tours, compteurs et états sont finis. |
| Multi-agent | **Multi-agent compétitif** : Détective (MIN) contre MNÉMOSYNE (MAX). |

## 4. Séparation stricte entre état privé et état public

La structure `Game` conserve la vérité du scénario (`coupable_id`, `Suspect.coupable`, `lieu_reel`) uniquement pour arbitrer l'enquête et l'accusation finale.

La fonction `game_sync_strategy()` ne copie que des données **publiques** dans `StrategyState` :

- `player_score`, `mnemosyne_score` ;
- `seconds_remaining` ;
- `investigation_progress` (calculée par `game_public_progress()` à partir des seuls indices découverts, contradictions détectées et interrogatoires effectués) ;
- `detected_traps`, `accepted_false_leads`, `failed_challenges` ;
- `used_traps_mask`, `pending_trap`, `rounds_completed`, `turn`.

Ni `minimax_choose_action()` ni `strategy_utility()` ne reçoivent de pointeur vers `Game` et ne peuvent donc jamais accéder aux champs privés.

## 5. Jeu adversarial, défis et énigmes

Alternance des tours :

1. **MNÉMOSYNE (MAX)** sélectionne un piège légal non encore utilisé (max 3 défis par partie, déclenchés tous les **2 nouveaux indices** découverts).
2. **Détective (MIN)** choisit une contre-mesure légale. Pour `TRAP_RIDDLE`, le joueur saisit réellement une réponse texte évaluée de manière déterministe par `strategy_check_riddle_answer()` (normalisation UTF-8 + préservation des opérateurs `<`, `>`, `<=`, `>=`, `=`, `≤`, `≥`).

Pour `TRAP_FALSE_LEAD` et `TRAP_CONTRADICTION`, l'interface graphique (`code/screens/scr_strategie.c`) affiche également jusqu'à **3 indices publics déjà découverts** (`nom` et `nom_piece(piece)` uniquement). Elle ne lit jamais `coupable_id`, `Suspect.coupable`, `lieu_reel`, les indices non découverts ni les catégories internes de déclarations (`DECL_VERITE` / `DECL_MENSONGE` / `DECL_AVEU`). Limite assumée : les témoignages publics ne stockant pas de texte verbatim vérifiable par contradiction stratégique, aucun dialogue fictif n'est inventé.

| Piège | Réponse du détective | Score détective | Score MNÉMOSYNE | Temps | Progression (arbre abstrait) |
|---|---|---:|---:|---:|---:|
| Fausse piste | Vérifier les preuves | +20 | -10 | 25 s | +3 |
| Fausse piste | Suivre la piste | -10 | +15 | 40 s | -2 |
| Distraction | Ignorer | 0 | 0 | 10 s | +1 |
| Distraction | Enquêter inutilement | 0 | +5 | 45 s | 0 |
| Énigme logique | Résoudre (réponse juste) | +15 | 0 | 30 s | +5 |
| Énigme logique | Échouer (réponse fausse / passer) | 0 | +5 | 60 s | 0 |
| Contradiction | Comparer les témoignages | +20 | -10 | 25 s | +3 |
| Contradiction | Accepter le doute | -10 | +15 | 30 s | -2 |

Les scores sont bornés à **0** minimum (`SCORE_*` et `TIME_COST_*` centralisés dans `code/ai/strategy_game.h`).

## 6. Barème complet et réconciliation arithmétique

- Découvrir un indice réel : **+10** (une fois par indice, `evidence.c`).
- Analyser un indice en interrogatoire : **+5** (une fois par indice, `game_mark_clue_analyzed()`).
- Détecter une contradiction : **+10** (une fois par paire `(type, suspect)`, `game_score_new_contradiction()`).
- Déjouer une fausse piste ou contradiction stratégique : **+20** Détective, **-10** MNÉMOSYNE.
- Résoudre une énigme : **+15** Détective.
- Accepter une fausse piste ou un doute : **-10** Détective, **+15** MNÉMOSYNE.
- Enquêter sur une distraction ou échouer une énigme : **+5** MNÉMOSYNE.

Dans l'ancien tableau d'exemple (qui totalisait par erreur 105), la somme réelle avec le barème et le plancher à 0 est bien **95** : toutes les constantes de score sont désormais centralisées dans `strategy_game.h` et vérifiées par `tests_strategy.c`.

## 7. Fonction d'utilité et Minimax / Alpha-Beta

Exprimée du point de vue de MNÉMOSYNE (MAX), cette fonction d'évaluation est **strictement déterministe** (ce n'est **pas** du Machine Learning, aucun apprentissage ni entraînement statistique) :

```
U(s) = score_mnemosyne
     - score_detective
     + elapsed_time / 30
     - investigation_progress / 5
     + 2 * accepted_false_leads
     + failed_challenges
     - 2 * detected_traps
```

Signification de chaque terme (tous issus exclusivement de `StrategyState`, sans champ secret) :

- `score_mnemosyne - score_detective` : écart de score compétitif courant en faveur de MNÉMOSYNE.
- `elapsed_time / 30` : pression temporelle (`max(0, STRATEGY_INITIAL_SECONDS - seconds_remaining) / 30`).
- `- investigation_progress / 5` : pénalité lorsque la progression publique du détective avance.
- `+ 2 * accepted_false_leads` : signal comportemental public récompensant les fausses pistes ou doutes acceptés par le détective.
- `+ failed_challenges` : signal comportemental public reflétant les défis échoués ou distractions suivies.
- `- 2 * detected_traps` : signal comportemental public pénalisant MNÉMOSYNE lorsque le détective déjoue ses pièges.

Sécurité et cas limites :

- Si `state == NULL`, `strategy_utility()` retourne `0`.
- Si `seconds_remaining <= 0`, l'état est terminal et vaut `1000` (victoire par temps écoulé pour MNÉMOSYNE).
- Les calculs intermédiaires sont effectués en `long long` et saturés dans `[INT_MIN + 1, INT_MAX - 1]` afin d'éviter tout débordement d'entier et toute collision avec les sentinelles `INT_MIN`/`INT_MAX` de `minimax.c`.
- Profondeur par défaut : `MINIMAX_DEFAULT_DEPTH = 6`.
- `minimax_choose_action()` supporte l'exécution sans élagage (`use_alpha_beta = 0`) et avec Alpha-Beta (`use_alpha_beta = 1`) et retourne les statistiques exactes (`nodes_visited`, `leaves_evaluated`, `cutoffs`).

## 8. Système expert conservé et séparé

`ai.c` et `investigation.c` demeurent indépendants de Minimax :

- base de faits construite à partir des indices et déclarations découverts ;
- 8 règles SI/ALORS (la règle **R5** lit uniquement le champ public `Evidence.lieu_atteste` renseigné lors de la génération du scénario, et jamais `Game.lieu_reel[]`) ;
- chaînage avant (`lister_contradictions`, mise à jour des faits) ;
- chaînage arrière (détermination des vérifications manquantes pour une hypothèse) ;
- arbre de décision de suspicion (`vue_arbre_suspects` dans `scr_strategie.c`).

## 9. Condition de victoire et chronomètre

- Compte à rebours initial : **600 s** (`STRATEGY_INITIAL_SECONDS`), jamais négatif.
- En mode graphique, `game_tick_timer()` s'écoule en continu (en pause uniquement sur `ui.pause`, figé sur les états terminaux).
- `accuser()` n'accorde la victoire (`1`) que si :
  1. `suspect_id == coupable_id`,
  2. `seconds_remaining > 0`,
  3. `player_score > mnemosyne_score` (strictement supérieur).
- Une égalité ou un score inférieur avec le bon coupable déclenche une défaite par score (`score_defeat = 1`).
- Un temps écoulé déclenche `timeout_defeat = 1`.
- L'épuisement des accusations erronées déclenche `wrong_accusation_defeat = 1`.

## 10. Résultats de validation vérifiés

Validation exécutée localement (GCC 12.2.0, Linux, sans Raylib) :

- `make -C code console` : compilation réussie (0 avertissement, 0 erreur).
- `make -C code tests` : **22 305 vérifications, 0 échec** (inclut `T24` non-fuite de `lieu_reel` dans R5 et `T25` robustesse des sauvegardes v2).
- `make -C code strategy-tests` : **386 vérifications, 0 échec** (inclut `test_utility_behavioral_signals` et `test_easy_visit_challenge_counter`).
- Compilation stricte `-std=c11 -Wall -Wextra -Wpedantic -Werror -O2` sur `console`, `tests` et `strategy_tests` : **0 avertissement, 0 erreur**.
- AddressSanitizer + UndefinedBehaviorSanitizer (`-fsanitize=address,undefined`) sur `tests` (22 305 vérifications) et `strategy_tests` (386 vérifications) : **0 erreur, 0 échec**.
- Benchmark sur l'état initial de test à profondeur **6** :
  - Minimax pur : **373 nœuds** visités ;
  - Alpha-Beta : **96 nœuds** visités, **41 coupures** (~**74,3 %** de réduction) ;
  - Vérification d'équivalence (même action et même valeur) sur **24 états publics déterministes**.
- Test fonctionnel console (entrée standard simulée) : collecte d'indices, déclenchement automatique des défis Alpha-Beta (prof. 6), contre-mesures, mise à jour du chronomètre et des scores, inspection comparative Minimax / Alpha-Beta.
- `.gitignore` mis à jour pour ignorer `strategy_tests` (le dépôt `.git` n'étant pas présent dans cet environnement, `git rm --cached` n'a pas pu être exécuté ici).
- **Limite d'environnement :** Raylib n'étant pas installé dans ce conteneur, la compilation et l'exécution de la cible graphique (`make gui` : `interface.c`, `scr_enquete.c`, `scr_strategie.c`, `scr_codex.c`, `scr_lore.c`, `theme.c`, `art.c`) **n'ont pas pu être testées**.
