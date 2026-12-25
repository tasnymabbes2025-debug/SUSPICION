# SUSPICION — The AI Detective

Enquête policière dans le manoir Montclair : le meurtre de **Richard Montclair**, cinq suspects (**Adam**, **Sarah**, **Youssef**, **Lina**, **Daniel**), un seul coupable tiré au sort à chaque partie.

Le jeu est écrit **entièrement en C (C11)** avec Raylib pour l'interface graphique et une version console autonome. Il repose exclusivement sur les concepts du cours **Fondements de l'IA** (aucun algorithme de Machine Learning) :

- **Chapitre I — Agents d'IA** : **MNÉMOSYNE**, agent logiciel autonome fondé sur un modèle et sur l'utilité (capteurs publics, mémoire stratégique, actionneurs, modèle PEAS).
- **Chapitre II — Représentation des problèmes** : état stratégique public (`StrategyState`), état initial, actions légales, fonction de transition déterministe, espace d'états et états terminaux.
- **Chapitre III — Résolution des problèmes** : recherche adversariale **Minimax** et **élagage Alpha-Beta** (profondeur 6 par défaut), intégrés directement au cycle de la partie.
- **Chapitre IV — Systèmes experts** : base de faits, 8 règles **SI/ALORS**, moteur d'inférence en **chaînage avant** et **chaînage arrière** (`code/ai/ai.c` et `code/investigation/investigation.c`), strictement séparé de Minimax.


## Aperçu

| | | |
|---|---|---|
| ![menu](docs/apercu/01_menu.jpg) | ![explorer](docs/apercu/13_explorer.jpg) | ![carte](docs/apercu/02_carte.jpg) |
| ![interrogatoire](docs/apercu/03_interrogatoire.jpg) | ![analyse](docs/apercu/04_analyse_ia_explicable.jpg) | ![archives](docs/apercu/05_archives_dechiffrement.jpg) |
| ![mnemosyne](docs/apercu/06_mnemosyne.jpg) | ![codex](docs/apercu/07_codex.jpg) | ![resultat](docs/apercu/12_resultat.jpg) |

## Navigation et écrans principaux

### Menu principal

Le menu principal (`ecran_menu()` dans `code/interface/interface.c`) a été simplifié afin de ne présenter que **trois actions principales** au premier niveau :

1. **Nouvelle Enquête** : ouvre la sélection de difficulté puis le lancement de la partie.
2. **Continuer** : affiché **uniquement** lorsqu'une partie est déjà active ou qu'une sauvegarde (`suspicion_partie.sav`) existe (aucun bouton désactivé n'est affiché en l'absence de partie).
3. **Explorer** : ouvre l'écran secondaire `E_EXPLORER`, qui regroupe l'ensemble des contenus hors partie.

Le menu conserve également le bouton **Quitter**, l'interrupteur **Son**, le badge d'**Habilitation**, le logo et les animations d'ambiance du manoir.

### Écran Explorer (`E_EXPLORER`)

Implémenté dans `code/screens/scr_explorer.c`, l'écran **Explorer** rassemble cinq cartes de navigation et un bouton **Retour au menu** (ainsi que le retour via la touche `Échap`) :

1. **Dossier Montclair** (`E_HISTOIRE`) : présentation du meurtre de Richard Montclair, de la chronologie et des personnages.
2. **Instructions** (`E_INSTRUCTIONS`) : règles du jeu, déroulement de l'enquête, fonctionnement de l'IA, progression et raccourcis.
3. **Codex de l'IA** (`E_CODEX`) : 32 fiches pédagogiques alignées sur les chapitres I à IV de *Fondements de l'IA*, avec liens vers les vues IA correspondantes.
4. **Défis, Quiz & Scénarios** (`E_DEFIS`) : 32 questions de quiz, 6 scénarios de décision, suivi des 6 défis du profil et accès à **IA Stratégique**.
5. **Archives & Mnémosyne** (`E_ARCHIVES`) : 18 documents classifiés (dont 3 messages chiffrés à déchiffrer), dossiers de personnages, épilogues et accès au terminal de **MNÉMOSYNE**.

Le module **IA Stratégique** (`E_STRATEGIE`, Minimax / Alpha-Beta et arbre de décision des suspects) n'a pas été supprimé : il reste accessible depuis la carte **Défis, Quiz & Scénarios**, les liens pertinents du **Codex de l'IA**, la barre de navigation en cours de partie et l'écran de bilan final.

## Fonctionnement compétitif

- **Chronomètre** : **600 secondes** (10 minutes). Il défile en continu dans l'interface graphique (en pause uniquement sur l'écran de pause), s'arrête sur un écran terminal, reste borné à `>= 0` et entraîne une défaite immédiate à `0`.
- **Confrontation stratégique** : tous les **2 nouveaux indices découverts** (`STRATEGY_CLUES_PER_TRAP`), MNÉMOSYNE déclenche un défi sélectionné par **Alpha-Beta** (profondeur 6) à partir du seul état public `StrategyState` (jamais `coupable_id`, `Suspect.coupable` ni `lieu_reel`). Le compteur `clues_since_event` est décrémenté de `STRATEGY_CLUES_PER_TRAP` (plancher à `0`) au lieu d'être remis à zéro, afin de préserver les indices excédentaires découverts lors d'une même visite (notamment en difficulté Easy). Maximum **3 défis par partie**, chaque type de piège utilisé au plus une fois (`Fausse piste`, `Distraction`, `Énigme logique`, `Contradiction stratégique`). Pour les fausses pistes et contradictions stratégiques, l'écran graphique affiche jusqu'à 3 indices publics déjà découverts (nom et pièce uniquement, sans vérité cachée ni catégorie de déclaration).
- **Fonction d'utilité déterministe** (aucun Machine Learning) :
  ```text
  U(s) = score_mnemosyne - score_detective
       + temps_ecoule / 30 - progression / 5
       + 2 * fausses_pistes_acceptees + defis_echoues - 2 * pieges_detectes
  ```
  Retourne `0` si l'état est nul, `1000` si le temps restant est `<= 0`, avec calculs intermédiaires en `long long` saturés dans `[INT_MIN + 1, INT_MAX - 1]`.
- **Barème centralisé** (`code/ai/strategy_game.h`) :
  - Indice découvert : **+10** Détective (une seule fois par indice).
  - Indice analysé (présenté en interrogatoire) : **+5** Détective (une seule fois par indice).
  - Contradiction détectée : **+10** Détective (une seule fois par paire type/suspect).
  - Piège déjoué (fausse piste ou contradiction) : **+20** Détective, **-10** MNÉMOSYNE.
  - Énigme résolue (réponse saisie vérifiée de façon déterministe via `text_utils`) : **+15** Détective.
  - Fausse piste ou doute accepté : **-10** Détective, **+15** MNÉMOSYNE.
  - Distraction suivie ou énigme échouée : **+5** MNÉMOSYNE.
  - Tous les scores ont un plancher à **0**.
- **Condition de victoire** : accuser le vrai coupable **ET** conserver `temps > 0` **ET** obtenir `score_detective > score_mnemosyne` (égalité, score inférieur, temps écoulé ou accusations erronées épuisées = défaite).

## Fonctionnalités du jeu

- **Enquête** : carte du manoir (**5 pièces**, **8 indices**), interrogatoires avec jauge de pression et présentation de preuves, accusation avec confirmation et bilan comparatif.
- **Analyse IA explicable (système expert)** : distincte de Minimax, elle maintient une base de faits, applique 8 règles **SI/ALORS**, exécute le **chaînage avant** et le **chaînage arrière**, détecte les contradictions et propose des vérifications hiérarchisées. La règle **R5** raisonne exclusivement à partir du champ public `Evidence.lieu_atteste` (jamais `g->lieu_reel[]`).
- **IA Stratégique (Minimax & Alpha-Beta)** : inspecteur de l'état public `StrategyState`, comparaison entre Minimax pur et Alpha-Beta (profondeur 2 à 6, nœuds visités, feuilles évaluées, coupures) et arbre de décision des suspects issu de `ai.c`.
- **Mnémosyne (dialogue)** : système déterministe par mots-clés, jetons, mots vides et distance d'édition (`code/systems/text_utils.c`), 30+ intentions, paliers d'habilitation et explication du traitement. Aucun modèle de langage ni apprentissage automatique.
- **Histoire, archives, Codex et progression** : dossier illustré, chronologie de 14 événements, 18 documents classifiés dont 3 messages chiffrés (César, clôture, Vigenère), 7 dossiers de personnages, 5 épilogues, 32 fiches de Codex, 32 questions de quiz, 6 scénarios de décision et 6 défis de profil.

## Compilation et exécution

### Prérequis

- **GCC** compatible **C11** et **GNU Make**.
- **Raylib 5.x** pour la version graphique (`make gui` / `make run-gui`).
- Plateformes supportées par `code/Makefile` : **Windows (MSYS2 UCRT64)** et **Linux**. Sous Windows, les exécutables produits portent l'extension `.exe` (ex. `suspicion_console.exe`, `suspicion.exe`, `suspicion_tests.exe`, `strategy_tests.exe`).

Le `Makefile` racine délègue toutes les cibles vers `code/Makefile`. Les exécutables et fichiers objets sont générés dans `code/` et `code/build/`.

```bash
make                 # Cible par défaut (compile la version console)
make clean           # Supprime code/build/ et les exécutables générés
make console         # Compile la version texte -> code/suspicion_console(.exe)
make run             # Compile et lance la version console
make tests           # Compile et exécute la suite principale -> code/suspicion_tests(.exe)
make strategy-tests  # Compile et exécute la suite stratégique -> code/strategy_tests(.exe)
make gui             # Compile la version graphique Raylib -> code/suspicion(.exe)
make run-gui         # Compile et lance la version graphique Raylib
make debug           # Compile en mode debug (-g -O0) -> code/debug(.exe)
make release         # Compile en mode release (-O2 -DNDEBUG) -> code/release(.exe)
```

Sur Linux, installer Raylib (paquet de la distribution ou depuis https://github.com/raysan5/raylib) avant `make gui`. Les polices OFL et leurs licences se trouvent dans `code/assets/fonts/` ; `theme.c` les recherche automatiquement depuis le dossier de l'exécutable, `code/` ou la racine du dépôt.

## Architecture du dépôt

```text
SUSPICION/
├── Makefile                    # Délègue toutes les cibles vers code/Makefile
├── README.md
├── code/
│   ├── .gitignore
│   ├── Makefile                # Compilation modulaire (-Icore -Iai -Iinvestigation -Iinterface -Isystems)
│   ├── main.c                  # Point d'entrée console et graphique (-DUSE_GUI)
│   ├── core/                   # Moteur de jeu principal
│   │   └── game.c/.h, structures.h, evidence.c/.h, interrogation.c/.h
│   ├── ai/                     # IA adversariale, Minimax/Alpha-Beta, système expert et dialogue
│   │   └── ai.c/.h, minimax.c/.h, strategy_game.c/.h, mnemo.c/.h
│   ├── investigation/          # Pipeline d'analyse d'enquête et scores de suspicion
│   │   └── investigation.c/.h
│   ├── interface/              # Boucle Raylib, thème graphique, polices et art procédural
│   │   └── interface.c/.h, ui.h, theme.c/.h, art.c
│   ├── screens/                # Écrans graphiques dédiés
│   │   └── scr_enquete.c, scr_lore.c, scr_codex.c, scr_strategie.c, scr_explorer.c
│   ├── systems/                # Systèmes transversaux (profil, lore, codex, crypto, texte)
│   │   └── profil.c/.h, lore.c/.h, codex.c/.h, crypto.c/.h, text_utils.c/.h
│   ├── tests/                  # Suites de tests automatisés
│   │   └── tests.c, tests_strategy.c
│   └── assets/fonts/           # Polices OFL et licences (LICENCES.txt, OFL-*.txt, *.ttf)
└── docs/
    ├── AI_REDESIGN.md          # Conception académique détaillée
    └── apercu/                 # Captures d'écran de l'application (9 fichiers .jpg)
```

| Module | Rôle |
|---|---|
| `core/` | État de partie (`structures.h`), chronomètre, barème anti-abus, indices, interrogatoires |
| `ai/` | Système expert (`ai.c/.h`), `StrategyState` et utilité (`strategy_game.c/.h`), Minimax/Alpha-Beta (`minimax.c/.h`), dialogue déterministe de Mnémosyne (`mnemo.c/.h`) |
| `investigation/` | Chaînage avant, contradictions, classement des suspects et suggestions d'enquête |
| `interface/` | Boucle principale Raylib, navigation, menu principal, thème HUD, polices, sons et illustrations procédurales |
| `screens/` | Écrans Enquête, Lore/Archives, Codex/Quiz/Scénarios, IA Stratégique / Défis et **Explorer** (`scr_explorer.c`) |
| `systems/` | Habilitation et sauvegardes (`profil`), données narratives (`lore`), 32 fiches/quiz (`codex`), chiffrements (`crypto`), traitement de texte déterministe (`text_utils`) |
| `tests/` | Suites de tests unitaires et d'intégration (`tests.c`, `tests_strategy.c`) |

Sauvegardes locales : `suspicion_profil.txt` (progression, `version=1` vérifiée au chargement) et `suspicion_partie.sav` (partie en cours, format binaire **version 2** : magic `SUSP`, `version`, `payload_size`, somme de contrôle **FNV-1a 32 bits**, vérification d'absence d'octets excédentaires et validation complète des champs avant affectation ; les anciennes sauvegardes v1 non versionnées sont refusées sans écrasement). Les tests écrivent uniquement dans le dossier temporaire système (`TMPDIR`/`TEMP`/`TMP`, ou `/tmp`) et nettoient leurs fichiers automatiquement.
Raccourcis graphiques : `Échap` (pause / retour, désactivé pendant un défi stratégique actif), `F11` (plein écran), `M` (son), `Entrée` (valider), `Espace` (page suivante).

## Validation et résultats de tests

Résultats enregistrés pour la logique C11, la version console et les suites de tests automatisées :

- **Suite principale (`make tests`)** : **22 305 vérifications**, **0 échec** (inclut `T24` non-fuite de `lieu_reel` dans R5 et `T25` robustesse du format de sauvegarde versionné).
- **Suite stratégique (`make strategy-tests`)** : **386 vérifications**, **0 échec** (inclut le compteur de défis en difficulté Easy pour 2, 3, 4, 5 et 8 indices en une visite).
- **Compilation stricte C11** (`-std=c11 -Wall -Wextra -Wpedantic -Werror -O2`) et **AddressSanitizer / UndefinedBehaviorSanitizer** : **0 avertissement, 0 erreur**.
- **Benchmark à profondeur 6** (état initial de test) :
  - **Minimax pur** : **373 nœuds** visités ;
  - **Alpha-Beta** : **96 nœuds** visités et **41 coupures** (~74,3 % de réduction), décisions identiques vérifiées sur 24 états publics déterministes.

### Statut de validation graphique (GUI)

- **Environnement de validation automatisé (Linux, sans Raylib)** : Raylib n'étant pas installé dans cet environnement, la cible `make gui` n'a pas pu être liée ni exécutée (la compilation s'arrête à `raylib.h: No such file or directory`).
- **Environnement Windows (MSYS2 UCRT64)** : Raylib y a déjà été installé pour lancer l'application graphique localement. Toutefois, après la simplification du menu principal et l'ajout de `code/screens/scr_explorer.c`, la compilation et la vérification visuelle de la dernière version de l'interface graphique restent à confirmer dans cet environnement.

## Cadre académique et documentation complémentaire

Ce projet est réalisé en **C11** dans le cadre du cours **Fondements de l'IA**. Il couvre : agents d'IA et modèle PEAS, représentation de problèmes, **Minimax**, **élagage Alpha-Beta**, systèmes experts, **chaînage avant** et **chaînage arrière**. **Aucun algorithme de Machine Learning** (réseaux de neurones, k-means, k-NN, régression, Q-learning, apprentissage par renforcement ou modèle de langage) n'est utilisé.

Voir [docs/AI_REDESIGN.md](docs/AI_REDESIGN.md) pour la conception détaillée de l'agent MNÉMOSYNE, du sous-jeu stratégique, de la fonction d'utilité et de la séparation état public / état privé. Les anciens modules ML (`ml.c`, `ml.h`), l'ancien laboratoire (`scr_labo.c`) et les captures associées ont été supprimés.
