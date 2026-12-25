#ifndef PROFIL_H
#define PROFIL_H

#include "structures.h"

/* Progression persistante du joueur : habilitation, défis, documents lus, quiz...
   Fichier texte clé=valeur (lisible et robuste) ; la partie en cours est sauvegardée
   en binaire versionné (magic + version + taille + somme de contrôle FNV-1a + validation). */

#define PARTIE_SAVE_VERSION 2u

enum {
    DEFI_PIEGE_EVITE = 0,
    DEFI_ENIGME,
    DEFI_CONTRADICTION,
    DEFI_VICTOIRE_COMPET,
    DEFI_EXPERT_CHAINAGE,
    DEFI_CHIFFREMENT,
    NB_DEFIS
};
#define XP_DEFI      25
#define XP_CHIFFRE   20
#define XP_DOC       2
#define XP_SCENARIO  10
#define XP_QUIZ_PT   3
#define NB_SCENARIOS_MAX 8

typedef struct {
    int      xp;
    unsigned defis;               /* bitmask NB_DEFIS */
    unsigned docs_lus;            /* bitmask documents lus */
    unsigned chiffres;            /* bitmask documents déchiffrés */
    int      quiz_best[4];        /* meilleur score (bonnes réponses) par section */
    unsigned scenarios;           /* bitmask scénarios faits */
    int      scen_pts[NB_SCENARIOS_MAX];
    int      parties_jouees, parties_gagnees;
    unsigned victoires_diff;      /* bitmask : difficultés déjà gagnées */
    unsigned fins_vues;           /* bitmask : épilogues vus (un par coupable) */
    int      son;                 /* 1 = sons actifs */
} Profil;

void profil_init(Profil *p);
int  profil_niveau(const Profil *p);                 /* 0..5 */
int  profil_niveau_xp(int xp);
int  profil_gagner(Profil *p, int xp);               /* retourne 1 si un niveau est gagné */
int  profil_valider_defi(Profil *p, int defi);       /* retourne l'XP gagnée (0 si déjà fait) */
int  profil_lire_doc(Profil *p, int doc);            /* XP gagnée */
int  profil_valider_chiffre(Profil *p, int doc);     /* XP gagnée */
int  profil_enregistrer_quiz(Profil *p, int section, int bonnes);  /* XP gagnée */
int  profil_enregistrer_scenario(Profil *p, int sc, int points);   /* XP gagnée */
int  profil_fin_partie(Profil *p, int difficulte, int victoire, int coupable); /* XP gagnée */

int  profil_sauver(const Profil *p, const char *chemin);
int  profil_charger(Profil *p, const char *chemin);  /* 1 = chargé, 0 = absent / illisible (init par défaut) */
int  profil_preparer_dossier_utilisateur(char *out, size_t max_len, const char *app_dir);

int  partie_sauver(const Game *g, const char *chemin);
int  partie_charger(Game *g, const char *chemin);

#endif
