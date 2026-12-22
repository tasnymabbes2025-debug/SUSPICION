# SUSPICION — The AI Detective (v2)

Enquête policière dans le manoir Montclair : un meurtre, cinq suspects, un seul coupable, tiré au sort à chaque partie.
La v2 conserve le jeu d'origine (moteur d'enquête, règles SI/ALORS, chaînage avant/arrière, arbre de décision) et le
place au centre d'un univers construit autour de **l'intelligence artificielle** : une IA fictive, **MNÉMOSYNE**, un
laboratoire d'expériences réelles, un codex, des quiz, des archives classifiées.

Le projet est écrit **entièrement en C (C11)** avec Raylib pour l'interface. Aucun autre langage.

| | | |
|---|---|---|
| ![menu](docs/apercu/01_menu.jpg) | ![carte](docs/apercu/02_carte.jpg) | ![interrogatoire](docs/apercu/03_interrogatoire.jpg) |
| ![analyse](docs/apercu/04_analyse_ia_explicable.jpg) | ![archives](docs/apercu/05_archives_dechiffrement.jpg) | ![mnemosyne](docs/apercu/06_mnemosyne.jpg) |
| ![codex](docs/apercu/07_codex.jpg) | ![labo](docs/apercu/08_laboratoire.jpg) | ![reseau](docs/apercu/09_labo_reseau_neurones.jpg) |

## Ce qui est nouveau

**Identité visuelle** (référence : la maquette fournie) : noir profond, bleu nuit, violet sombre, or victorien, avec une
couche « néon » pour tout ce qui touche à l'IA. Polices libres (OFL) avec accents : Cinzel / Cinzel Decorative (titres),
Rajdhani (interface), Crimson Pro (lecture), Share Tech Mono (terminal), Orbitron (étiquettes HUD). Portraits, scènes,
icônes, parchemin et fonds animés sont **générés par code** : aucune image externe. Transitions en fondu, boutons animés,
sons synthétisés, fenêtre redimensionnable (proportions 16:9 conservées, souris recalée), plein écran avec F11.

**Enquête** : carte du manoir, inventaire, profils avec dossiers à 3 niveaux de confidentialité, interrogatoire avec
tension visible, écran **Analyse IA explicable** (scores, contradictions, les 8 règles et leur nombre de déclenchements,
chaînage arrière, base de faits, conseils cliquables), accusation avec confirmation, bilan qui confronte le verdict de l'IA
à la vérité. La partie en cours est **réellement sauvegardée** (« Continuer » fonctionne après redémarrage).

**Histoire** : dossier illustré en 6 pages, chronologie de 14 événements, 18 documents classifiés dont 3 messages chiffrés
(César, clôture, Vigenère) à déchiffrer pour de vrai, 7 dossiers de personnages, 5 épilogues (un par coupable) qui ne
s'ouvrent qu'après une partie. Aucun document ne désigne un coupable : tous les suspects ont un mobile lié au Projet.

**Intelligence artificielle** (section centrale)
- **Codex** : 37 fiches en 4 sections (fondements, technique, IA avancée, société), chacune liée à une expérience.
- **Laboratoire**, 10 expériences branchées sur de vrais algorithmes (`ml.c`) :
  neurone, réseau de neurones multicouche (rétropropagation, caractéristiques, activations, visualisation des couches),
  régression et descente de gradient, surapprentissage, k-means / k-NN, Q-learning, compréhension de phrase (NLP),
  génération de texte (bigrammes, température), biais et équité, arbre de décision de Mnémosyne (le vrai code de `ai.c`).
- **6 défis** validés automatiquement, **32 questions de quiz** corrigées, **6 scénarios de décision** (médecine, emploi,
  vie privée, éducation, justice, récit).
- **Mnémosyne** : dialogue écrit (30+ intentions, tolérance aux fautes de frappe), avec un panneau qui montre comment elle
  vous a compris. Elle n'est **pas** un grand modèle de langage : elle compare vos mots à des mots-clés, et ses réponses
  dépendent de votre **habilitation** (6 niveaux, gagnés par l'enquête, les labos, les quiz, les chiffrements).

## Compiler et lancer

Prérequis : `gcc` (C11), `make`, et Raylib 5.x pour la version graphique.

```
make tests      # 18 755 vérifications (logique, IA, lore, profil), sans dépendance graphique
make console    # version texte
make gui        # version graphique -> ./suspicion
```

- **Linux** : installer Raylib (paquet de la distribution ou depuis https://github.com/raysan5/raylib), puis `make gui`.
- **Windows (MSYS2/MinGW)** : `pacman -S mingw-w64-x86_64-raylib`, puis `make gui`. Non testé dans cet environnement.
- **Le dossier `assets/fonts/` doit rester à côté de l'exécutable** (ou du dossier de lancement). Sans lui le jeu
  démarre avec la police par défaut de Raylib, sans accents.

Sauvegardes : `suspicion_profil.txt` (progression, texte lisible) et `suspicion_partie.sav` (partie en cours).
Raccourcis : Échap (pause / retour), F11 (plein écran), M (son), Entrée (envoyer à Mnémosyne), Espace (page suivante).

## Organisation du code

| Fichiers | Rôle |
|---|---|
| `game.c evidence.c interrogation.c ai.c investigation.c` | moteur d'origine (conservé, textes en UTF-8) |
| `ml.c` | réseau de neurones, k-means, k-NN, régression, Q-learning, NLP, bigrammes, équité |
| `crypto.c` | César, clôture, Vigenère, indice de coïncidence |
| `profil.c` | habilitation, défis, sauvegardes |
| `lore.c codex.c` | contenu narratif et pédagogique (données) |
| `mnemo.c` | dialogue de Mnémosyne |
| `theme.c art.c` | kit graphique, polices, sons, illustrations procédurales |
| `interface.c scr_*.c` | boucle principale et écrans |
| `tests.c` | tests automatiques (T01 à T23) |

Mode QA : `SUSPICION_SHOTS=dossier ./suspicion` génère des captures de tous les écrans, sans toucher aux sauvegardes.

## Limites connues

- Les écrans ont été vérifiés par captures automatiques et par des essais réels à la souris et au clavier sous Xvfb,
  pas sur une machine Windows ni sur un vrai GPU.
- Mnémosyne est un système à règles : elle comprend un vocabulaire précis, pas le langage libre.
- La version console garde ses textes d'origine, plus simples.
- Les chiffres du quiz et les contenus du Codex sont rédigés pour l'initiation ; ils ne remplacent pas un cours.
