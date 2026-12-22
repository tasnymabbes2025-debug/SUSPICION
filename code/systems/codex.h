#ifndef CODEX_H
#define CODEX_H

/* codex.h - contenu pédagogique : fiches (A-D) alignées sur le cours
   Fondements de l'IA (Agents, Représentation, Minimax/Alpha-Bêta, Systèmes experts),
   quiz corrigés et scénarios de décision. */

typedef enum {
    VUE_STRATEGIE = 0,
    VUE_ARBRE,
    VUE_ANALYSE,
    VUE_MNEMO,
    NB_VUES_IA
} IdVueIA;

#define NB_CATEGORIES_CODEX 4
extern const char *CODEX_CATEGORIES[NB_CATEGORIES_CODEX];      /* titres */
extern const char *CODEX_CAT_COURT[NB_CATEGORIES_CODEX];

typedef struct {
    int         cat;        /* 0..3 = sections A..D */
    const char *titre;
    const char *accroche;   /* une phrase */
    const char *texte;
    const char *retenir;    /* l'idée à retenir */
    int         vue;        /* IdVueIA associée, ou -1 */
} Fiche;
extern const Fiche CODEX_FICHES[];
extern const int   CODEX_NB_FICHES;

typedef struct {
    int         cat;
    const char *question;
    const char *choix[4];
    int         bonne;
    const char *explication;
} QuizQuestion;
extern const QuizQuestion QUIZ_QUESTIONS[];
extern const int          QUIZ_NB;

typedef struct { const char *texte, *consequence; int points; } ChoixScenario;
typedef struct {
    const char *titre, *domaine, *contexte, *avis_ia;
    int         confiance;     /* % annoncé par l'IA */
    ChoixScenario choix[3];
} Scenario;
extern const Scenario SCENARIOS[];
extern const int      SCENARIOS_NB;

extern const char *VUE_IA_NOMS[NB_VUES_IA];
extern const char *VUE_IA_DESC[NB_VUES_IA];

#endif
