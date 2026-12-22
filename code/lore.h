#ifndef LORE_H
#define LORE_H

/* lore.h - univers narratif : briefing, chronologie, archives classifiées,
   dossiers des personnages, épilogues. Les textes sont en UTF-8. */

#define NB_NIVEAUX 6        /* habilitations 0..5 */

typedef enum { CHIFFRE_AUCUN = 0, CHIFFRE_CESAR, CHIFFRE_RAIL, CHIFFRE_VIGENERE } TypeChiffre;

typedef struct {
    const char *id;
    const char *titre;
    const char *type;        /* Rapport, Journal, Courriel... */
    const char *date;
    const char *auteur;
    int         niveau;      /* habilitation requise */
    int         chiffre;     /* TypeChiffre : le texte doit être déchiffré */
    int         parametre;   /* César : décalage ; Rail : nb de rails */
    const char *cle;         /* Vigenère */
    const char *indice;      /* aide affichée pour le déchiffrement */
    const char *texte;       /* clair (déchiffré dynamiquement à l'affichage si chiffré) */
} Document;

typedef struct { const char *date, *titre, *texte; int niveau; } Evenement;

typedef struct {
    const char *nom, *role;
    const char *publique, *confidentiel, *secret;      /* révélés aux niveaux 0, 2, 4 */
} Dossier;

typedef struct { const char *titre, *texte; int scene; } PageBriefing;

extern const Document     LORE_DOCS[];
extern const int          LORE_NB_DOCS;
extern const Evenement    LORE_CHRONO[];
extern const int          LORE_NB_CHRONO;
extern const Dossier      LORE_DOSSIERS[];       /* 0..4 = suspects, 5 = Richard, 6 = Mnémosyne */
extern const int          LORE_NB_DOSSIERS;
extern const PageBriefing LORE_BRIEFING[];
extern const int          LORE_NB_BRIEFING;
extern const char        *LORE_EPILOGUES[5];     /* un par coupable */
extern const char        *LORE_EPILOGUE_TITRES[5];
extern const char        *LORE_NIVEAUX[NB_NIVEAUX];
extern const int          LORE_SEUILS_XP[NB_NIVEAUX];

/* Concatène tous les textes d'archives : corpus d'entraînement du mini modèle de langage. */
const char *lore_corpus(void);

#endif
