#ifndef CODEX_H
#define CODEX_H

/* codex.h - contenu pédagogique : fiches (A-D), quiz corrigés, scénarios de décision. */

typedef enum {
    LAB_NEURONE = 0, LAB_RESEAU, LAB_REGRESSION, LAB_SURAPP, LAB_CLUSTER,
    LAB_RL, LAB_NLP, LAB_LM, LAB_BIAIS, LAB_ARBRE, NB_LABS
} IdLabo;

#define NB_CATEGORIES_CODEX 4
extern const char *CODEX_CATEGORIES[NB_CATEGORIES_CODEX];      /* titres */
extern const char *CODEX_CAT_COURT[NB_CATEGORIES_CODEX];

typedef struct {
    int         cat;        /* 0..3 = sections A..D */
    const char *titre;
    const char *accroche;   /* une phrase */
    const char *texte;
    const char *retenir;    /* l'idée à retenir */
    int         labo;       /* IdLabo associé, ou -1 */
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

extern const char *LABO_NOMS[NB_LABS];
extern const char *LABO_DESC[NB_LABS];

#endif
