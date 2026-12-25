#ifndef UI_H
#define UI_H

/* ui.h - état partagé et écrans de l'interface Raylib. */

#include "theme.h"
#include "structures.h"
#include "game.h"
#include "evidence.h"
#include "interrogation.h"
#include "investigation.h"
#include "ai.h"
#include "profil.h"
#include "lore.h"
#include "codex.h"
#include "mnemo.h"
#include "text_utils.h"
#include "crypto.h"

typedef enum {
    E_MENU = 0, E_INSTRUCTIONS, E_HISTOIRE, E_DIFFICULTE,
    E_CARTE, E_INDICES, E_SUSPECTS, E_INTERRO, E_ANALYSE, E_ACCUSATION, E_RESULTAT,
    E_ARCHIVES, E_MNEMO, E_CODEX, E_DEFIS, E_QUIZ, E_SCENARIOS,
    E_STRATEGIE, E_DEFI_STRAT, E_EXPLORER,
    NB_ECRANS
} Ecran;

typedef struct {
    int     ecran;
    int     quitter;
    /* partie */
    Game    jeu;
    int     partie_active;
    Profil  profil;
    int     diff;                 /* difficulté choisie */
    int     piece_ouverte;        /* -1 = aucune */
    int     indice_sel;
    int     suspect_sel;
    /* interrogatoire */
    char    reponse[480];
    float   rep_t;
    int     reponse_pour;         /* suspect qui répond */
    /* analyse IA (mise en cache) */
    Analyse an;
    int     an_stamp;
    int     an_tab;
    /* résultat */
    int     xp_partie, ia_top, fin_enregistree, depuis_partie;
    /* briefing */
    int     page, depuis_menu;
    float   page_t;
    /* archives / mnémosyne */
    int     arch_tab, arch_doc;
    /* codex / défis / IA stratégique */
    int     codex_cat, codex_fiche;
    int     strat_tab;            /* 0 = Minimax/Alpha-Bêta, 1 = Arbre de décision suspects */
    int     strat_depth;          /* 2..6 (défaut 6) */
    int     defi_retour;          /* écran vers lequel revenir après un défi stratégique */
    int     defi_resolu;          /* 1 = affiche le retour/feedback avant fermeture */
    int     pause;
    int     niveau_vu;
    int     plein_ecran_demande;
} Ui;
extern Ui ui;

/* navigation et progression */
const char *ui_chemin_profil(void);
const char *ui_chemin_partie(void);
void aller(int ecran);
void ui_xp(int gain, const char *raison);
void ui_sauver(void);
void ui_demarrer_partie(void);
int  ui_partie_en_cours(void);
void ui_verifier_defi_strat(int ecran_retour);
void bouton_retour(int cible);
void barre_navigation(void);
void badge_habilitation(float x, float y);

/* écrans */
void ecran_menu(void);
void ecran_instructions(void);
void ecran_histoire(void);
void ecran_difficulte(void);
void ecran_resultat(void);
void ecran_carte(void);
void ecran_indices(void);
void ecran_suspects(void);
void ecran_interrogatoire(void);
void ecran_analyse(void);
void ecran_accusation(void);
void ecran_archives(void);
void ecran_mnemo(void);
void ecran_codex(void);
void ecran_defis(void);
void ecran_quiz(void);
void ecran_scenarios(void);
void ecran_strategie(void);
void ecran_defi_strat(void);
void ecran_explorer(void);

/* utilitaires d'affichage partagés */
void interro_reset(void);
void analyse_maj(void);                          /* recalcule ui.an si l'état du jeu a changé */
Color couleur_suspicion(int score);
const char *nom_personnalite(int p);
void carte_fiche_codex(int vue);

#endif
