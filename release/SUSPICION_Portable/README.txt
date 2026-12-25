======================================================================
                 SUSPICION : THE AI DETECTIVE
              Version Portable Windows x64 (C11 + Raylib)
======================================================================

1. LANCEMENT RAPIDE
-------------------
1. Extrayez l'integralite du dossier "SUSPICION_Portable" depuis l'archive ZIP.
2. Ouvrez le dossier "SUSPICION_Portable".
3. Double-cliquez directement sur "SUSPICION.exe".

Aucune installation prealable (ni MSYS2, ni GCC, ni Make, ni Raylib)
n'est requise : toutes les dependances et ressources sont incluses.

En cas de besoin (ou pour consulter un eventuel code d'erreur au demarrage),
vous pouvez egalement utiliser le lanceur de secours "Lancer_SUSPICION.bat".


2. CONTENU DU DOSSIER PORTABLE
------------------------------
- SUSPICION.exe          : Application graphique (C11 + Raylib, x64)
- libraylib.dll          : Bibliotheque graphique/audio Raylib
- glfw3.dll              : Bibliotheque de fenetrage GLFW3
- assets\fonts\          : Polices de caracteres (licences OFL incluses)
- Lancer_SUSPICION.bat   : Lanceur de secours optionnel
- README.txt             : Ce fichier d'instructions


3. SAUVEGARDES ET PROGRESSION
-----------------------------
Vos donnees de progression et de partie en cours sont enregistrees dans
votre dossier utilisateur Windows (aucun droit administrateur requis, meme
si le dossier du jeu est en lecture seule) :

  %APPDATA%\SUSPICION\suspicion_profil.txt
  %APPDATA%\SUSPICION\suspicion_partie.sav


4. RACCOURCIS CLAVIER
---------------------
- Echap   : Pause / Retour
- F11     : Plein ecran / Fenetre
- M       : Activer / couper le son
- Entree  : Valider (terminal MNEMOSYNE / enigme)
- Espace  : Page suivante du dossier
- Molette : Faire defiler les textes longs


5. PREREQUIS SYSTEME
--------------------
- Windows 10 ou Windows 11 (64 bits)
- Carte graphique compatible OpenGL (pilotes graphiques a jour)
