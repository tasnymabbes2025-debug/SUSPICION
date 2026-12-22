# SUSPICION — The AI Detective

Enquête policière dans le manoir Montclair : le meurtre de **Richard Montclair**, cinq suspects (**Adam**, **Sarah**, **Youssef**, **Lina**, **Daniel**), un seul coupable tiré au sort à chaque partie.

Le jeu est écrit **entièrement en C (C11)** avec Raylib pour l'interface graphique et une version console autonome. Il intègre uniquement les concepts du cours **Fondements de l'IA** (aucun algorithme de Machine Learning) :

- **Chapitre I — Agents d'IA** : **MNÉMOSYNE**, agent logiciel autonome basé sur un modèle et sur l'utilité (capteurs publics, mémoire stratégique, actionneurs, modèle PEAS).
- **Chapitre II — Représentation des problèmes** : état stratégique public (`StrategyState`), état initial, actions légales, fonction de transition déterministe, espace d'états et états terminaux.
- **Chapitre III — Résolution des problèmes** : recherche adversariale **Minimax** et **élagage Alpha-Beta** (profondeur 6 par défaut), intégrés directement dans la partie.
- **Chapitre IV — Systèmes experts** : base de faits, 8 règles **SI/ALORS**, moteur d'inférence en **chaînage avant** et **chaînage arrière** (`ai.c` et `investigation.c`), séparé de Minimax.

| | | |
|---|---|---|
| ![menu](docs/apercu/01_menu.jpg) | ![carte](docs/apercu/02_carte.jpg) | ![interrogatoire](docs/apercu/03_interrogatoire.jpg) |
| ![analyse](docs/apercu/04_analyse_ia_explicable.jpg) | ![archives](docs/apercu/05_archives_dechiffrement.jpg) | ![mnemosyne](docs/apercu/06_mnemosyne.jpg) |
| ![codex](docs/apercu/07_codex.jpg) | ![resultat](docs/apercu/12_resultat.jpg) | |

## Fonctionnement compétitif

- **Chronomètre** : **600 secondes** (10 minutes). Il défile en continu dans l'interface graphique (en pause uniquement sur l'écran de pause), s'arrête sur un écran terminal, ne descend jamais sous zéro et déclenche une défaite immédiate à `0`.
- **Confrontation stratégique** : tous les **2 nouveaux indices découverts**, MNÉMOSYNE lance un défi choisi par **Alpha-Beta** (profondeur 6) sur le seul état public `StrategyState` (jamais `coupable_id`, `Suspect.coupable` ni `lieu_reel`). Maximum **3 défis par partie**, chaque type de piège utilisé au plus une fois (`Fausse piste`, `Distraction`, `Énigme logique`, `Contradiction stratégique`). Pour les fausses pistes et contradictions stratégiques, l'écran graphique affiche jusqu'à 3 indices publics déjà découverts (nom et pièce uniquement, sans vérité cachée ni catégorie de déclaration).
- **Fonction d'utilité déterministe** (aucun Machine Learning) : `U(s) = score_mnemosyne - score_detective + temps_ecoule / 30 - progression / 5 + 2 * fausses_pistes_acceptees + defis_echoues - 2 * pieges_detectes` (`0` si état nul, `1000` si temps écoulé, calculs protégés en `long long`).
- **Barème centralisé** (`strategy_game.h`) :
  - Indice découvert : **+10** Détective (une seule fois par indice).
  - Indice analysé (présenté en interrogatoire) : **+5** Détective (une seule fois par indice).
  - Contradiction détectée : **+10** Détective (une seule fois par paire type/suspect).
  - Piège déjoué (fausse piste ou contradiction) : **+20** Détective, **-10** MNÉMOSYNE.
  - Énigme résolue (réponse saisie vérifiée de façon déterministe via `text_utils`) : **+15** Détective.
  - Fausse piste / doute accepté : **-10** Détective, **+15** MNÉMOSYNE.
  - Distraction suivie ou énigme échouée : **+5** MNÉMOSYNE.
  - Tous les scores ont un plancher à **0**.
- **Condition de victoire** : identifier le vrai coupable **ET** conserver `temps > 0` **ET** obtenir `score_detective > score_mnemosyne` (égalité, score inférieur, temps écoulé ou fausses accusations épuisées = défaite).

## Contenu du jeu

- **Enquête** : carte du manoir (5 pièces, 8 indices), interrogatoires avec jauge de pression, écran **Analyse IA explicable** (scores, contradictions, 8 règles SI/ALORS, chaînage avant/arrière, conseils), accusation avec confirmation, écran **IA Stratégique** (état public `StrategyState`, comparaison Minimax pur vs Alpha-Beta profondeur 2 à 6, arbre de décision des suspects).
- **Histoire & archives** : dossier illustré, chronologie de 14 événements, 18 documents classifiés dont 3 messages chiffrés (César, clôture, Vigenère), 7 dossiers de personnages et 5 épilogues (un par coupable).
- **Codex & quiz** : 32 fiches (4 sections × 8) alignées sur les chapitres I à IV de *Fondements de l'IA*, 32 questions de quiz, 6 scénarios de décision, 6 défis de profil.
- **Mnémosyne (dialogue)** : système déterministe à mots-clés et tolérance aux fautes de frappe (`text_utils.c`), 30+ intentions, niveaux d'habilitation, explication du raisonnement. Aucun modèle de langage ni apprentissage automatique.

## Compiler et tester

Prérequis : `gcc` (C11), `make`, et Raylib 5.x pour la version graphique.

```bash
# Depuis la racine du dépôt (via Makefile racine qui délègue à code/Makefile) :
make tests           # Suite principale : 18 656 vérifications (code/tests/tests.c)
make strategy-tests  # Suite stratégique : 320 vérifications (code/tests/tests_strategy.c)
make console         # Version texte interactive -> ./code/suspicion_console
make gui             # Version graphique (nécessite Raylib) -> ./code/suspicion
make debug           # Compilation debug (-g -O0) -> ./code/debug
make release         # Compilation release (-O2 -DNDEBUG) -> ./code/release
```

Sur Linux, installer Raylib (paquet système ou depuis https://github.com/raysan5/raylib) avant `make gui`. Le dossier `code/assets/fonts/` contient les polices OFL et leurs licences ; `theme.c` les recherche automatiquement depuis le dossier de l'exécutable, `code/` ou la racine du dépôt.

## Architecture et organisation du code

```text
SUSPICION/
├── Makefile                    # Délègue toutes les cibles vers code/Makefile
├── README.md
├── code/
│   ├── main.c                  # Point d'entrée console et graphique (-DUSE_GUI)
│   ├── Makefile                # Compilation modulaire (-Icore -Iai -Iinvestigation -Iinterface -Isystems)
│   ├── core/                   # Moteur de jeu principal
│   │   ├── game.c/.h, structures.h, evidence.c/.h, interrogation.c/.h
│   ├── ai/                     # IA adversariale, Minimax/Alpha-Beta, système expert et dialogue
│   │   ├── ai.c/.h, minimax.c/.h, strategy_game.c/.h, mnemo.c/.h
│   ├── investigation/          # Pipeline d'analyse d'enquête et scores de suspicion
│   │   └── investigation.c/.h
│   ├── interface/              # Boucle Raylib, thème graphique, polices et art procédural
│   │   └── interface.c/.h, ui.h, theme.c/.h, art.c
│   ├── screens/                # Écrans graphiques dédiés
│   │   └── scr_enquete.c, scr_lore.c, scr_codex.c, scr_strategie.c
│   ├── systems/                # Systèmes transversaux (profil, lore, codex, crypto, texte)
│   │   └── profil.c/.h, lore.c/.h, codex.c/.h, crypto.c/.h, text_utils.c/.h
│   ├── tests/                  # Suites de tests automatisés
│   │   └── tests.c, tests_strategy.c
│   └── assets/fonts/           # Polices OFL et licences
└── docs/
    ├── AI_REDESIGN.md          # Conception académique détaillée
    └── apercu/                 # Captures d'écran de l'application
```

| Module | Rôle |
|---|---|
| `core/` | État de partie (`structures.h`), chronomètre, barème anti-abus, indices, interrogatoires |
| `ai/` | Système expert (`ai.c/.h`), `StrategyState` et utilité (`strategy_game.c/.h`), Minimax/Alpha-Beta (`minimax.c/.h`), dialogue déterministe de Mnémosyne (`mnemo.c/.h`) |
| `investigation/` | Chaînage avant, contradictions, classement des suspects et suggestions d'enquête |
| `interface/` | Boucle principale Raylib, navigation, thème HUD, polices, sons et illustrations procédurales |
| `screens/` | Écrans Enquête, Lore/Archives, Codex/Quiz/Scénarios et IA Stratégique / Défis |
| `systems/` | Habilitation et sauvegardes (`profil`), données narratives (`lore`), 32 fiches/quiz (`codex`), chiffrements (`crypto`), traitement de texte déterministe (`text_utils`) |
| `tests/` | Tests unitaires et d'intégration (`tests.c` : 18 656 vérifications, `tests_strategy.c` : 320 vérifications) |

Sauvegardes : `suspicion_profil.txt` (progression) et `suspicion_partie.sav` (partie en cours).
Raccourcis graphiques : Échap (pause / retour, bloqué pendant un défi stratégique actif), F11 (plein écran), M (son), Entrée (valider), Espace (page suivante).

## Limites connues

- La compilation et l'exécution de la version graphique (`make gui`) nécessitent Raylib, qui n'était pas installé dans l'environnement de validation actuel : seule la logique C11, la version console et les deux suites de tests ont été compilées et exécutées avec `-Wall -Wextra -Wpedantic -Werror` et AddressSanitizer/UndefinedBehaviorSanitizer.
- Le dialogue de Mnémosyne repose uniquement sur des règles et des mots-clés déterministes.
- Les anciens modules ML (`ml.c`, `ml.h`), le laboratoire ML (`scr_labo.c`) et les captures associées ont été supprimés.
