/* tests.c - harnais de tests console (T01..T12 + 2 bonus)
   Compiler avec les modules SANS main.c :
   gcc -Wall -Wextra -std=c11 tests.c game.c evidence.c interrogation.c ai.c investigation.c -o tests
   Les tests ne dependent pas d'un resultat precis de rand() (portables). */

#include <stdio.h>
#include <string.h>
#include <math.h>
#include "text_utils.h"
#include "crypto.h"
#include "profil.h"
#include "lore.h"
#include "codex.h"
#include "mnemo.h"
#include "structures.h"
#include "game.h"
#include "evidence.h"
#include "interrogation.h"
#include "ai.h"
#include "investigation.h"

static int echecs = 0;
static int total  = 0;

#define CHECK(cond) do { total++; if (!(cond)) { echecs++; \
    printf("    ECHEC ligne %d : %s\n", __LINE__, #cond); } } while (0)

static void titre(const char *t) { printf("[%s]\n", t); }

/* ---------- utilitaires ---------- */
static void tout_decouvrir(Game *g)
{
    for (int i = 0; i < NB_INDICES_PARTIE; i++) g->indices[i].decouvert = 1;
}

static int trouver_indice_type(const Game *g, TypeIndice t)
{
    for (int i = 0; i < NB_INDICES_PARTIE; i++)
        if (g->indices[i].type == t) return i;
    return -1;
}

/* ================= T01 : lancement ================= */
static void t01(void)
{
    titre("T01 Lancement / parametres de difficulte");
    Game g;
    init_game(&g, EASY, 1);
    CHECK(g.params.max_questions == 20 && g.params.max_accusations == 3 &&
          g.params.seuil_pression == 2 && g.params.aide_ia == AIDE_FORTE &&
          g.params.score_visible == 1);
    init_game(&g, MEDIUM, 1);
    CHECK(g.params.max_questions == 14 && g.params.max_accusations == 2 &&
          g.params.seuil_pression == 3 && g.params.aide_ia == AIDE_MOYENNE &&
          g.params.score_visible == 1);
    init_game(&g, HARD, 1);
    CHECK(g.params.max_questions == 10 && g.params.max_accusations == 1 &&
          g.params.seuil_pression == 4 && g.params.aide_ia == AIDE_FAIBLE &&
          g.params.score_visible == 0);
    CHECK(g.etat == PARTIE_EN_COURS);
}

/* ================= T02 : debut de partie ================= */
static void t02(void)
{
    titre("T02 Debut de partie (scenario, coupable, 8 indices, compteurs a 0)");
    int vu[NB_SCENARIOS] = {0};
    for (unsigned graine = 1; graine <= 150; graine++) {
        for (int d = EASY; d <= HARD; d++) {
            Game g;
            init_game(&g, (Difficulte)d, graine);
            vu[g.scenario] = 1;

            int nb_coup = 0, nb_incr = 0, nb_innoc = 0, cats = 0;
            for (int s = 0; s < NB_SUSPECTS; s++) {
                nb_coup += g.suspects[s].coupable;
                CHECK(g.suspects[s].score_suspicion == 0);
                CHECK(g.suspects[s].pression == 0);
                CHECK(g.alibi_declare[s] == AUCUN);
            }
            CHECK(nb_coup == 1);
            CHECK(g.suspects[g.coupable_id].coupable == 1);
            CHECK(g.lieu_reel[g.coupable_id] == BIBLIOTHEQUE);

            for (int i = 0; i < NB_INDICES_PARTIE; i++) {
                const Evidence *e = &g.indices[i];
                CHECK(e->decouvert == 0);
                cats |= 1 << e->categorie;
                if (e->type == INDICE_INCRIMINANT) {
                    nb_incr++;
                    CHECK(e->suspect_associe == g.coupable_id);
                } else {
                    CHECK(e->suspect_associe != g.coupable_id);
                }
                if (e->type == INDICE_INNOCENTANT) nb_innoc++;
            }
            CHECK(cats == 0xFF);                       /* 1 indice de chaque categorie */
            CHECK(nb_innoc >= 1);                      /* au moins une preuve d'innocence */
            CHECK(nb_incr == (d == EASY ? 5 : d == MEDIUM ? 4 : 3));
            CHECK(g.questions_posees == 0);
            CHECK(g.questions_restantes == g.params.max_questions);
            CHECK(g.base.nb == 0);
        }
    }
    int tous = 1;
    for (int s = 0; s < NB_SCENARIOS; s++) if (!vu[s]) tous = 0;
    CHECK(tous);                                       /* S1..S5 tous possibles */
}

/* ================= T03 : selection de piece ================= */
static void t03(void)
{
    titre("T03 Selection de piece");
    Game g;
    init_game(&g, EASY, 7);
    Piece p = g.indices[0].piece;
    int attendus = 0;
    for (int i = 0; i < NB_INDICES_PARTIE; i++) if (g.indices[i].piece == p) attendus++;
    int n = visiter_piece(&g, p);
    CHECK(g.piece_courante == p);
    CHECK(n == attendus);                              /* Easy : apparition automatique */
    CHECK(g.indices[0].decouvert == 1);

    init_game(&g, MEDIUM, 7);
    n = visiter_piece(&g, g.indices[0].piece);
    CHECK(n == 0);                                     /* Medium : rien d'automatique */
    CHECK(nb_indices_decouverts(&g) == 0);
}

/* ================= T04 : decouverte d'indice ================= */
static void t04(void)
{
    titre("T04 Decouverte d'indice (une seule fois, piece, prerequis)");
    Game g;
    init_game(&g, MEDIUM, 3);
    Evidence *e = &g.indices[0];
    CHECK(collecter_indice(&g, 99) == -1);
    visiter_piece(&g, (Piece)((e->piece + 1) % NB_PIECES));
    CHECK(collecter_indice(&g, 0) == -2);              /* mauvaise piece */
    visiter_piece(&g, e->piece);
    CHECK(collecter_indice(&g, 0) == 0);
    CHECK(e->decouvert == 1);
    CHECK(collecter_indice(&g, 0) == -3);              /* pas deux fois */

    init_game(&g, HARD, 3);
    CHECK(g.indices[1].prerequis == 0);
    visiter_piece(&g, g.indices[1].piece);
    CHECK(collecter_indice(&g, 1) == -4);              /* prerequis manquant */
    g.indices[0].decouvert = 1;
    CHECK(collecter_indice(&g, 1) == 0);
}

/* ================= T05 : interrogatoire ================= */
static void t05(void)
{
    titre("T05 Interrogatoire (quota, cle (suspect,question), pression)");
    Game g; char rep[512];
    init_game(&g, MEDIUM, 5);
    CHECK(interroger(&g, 0, Q_LIEU, rep, sizeof rep) == 0);
    CHECK(g.questions_restantes == 13);
    CHECK(g.questions_posees == 1);
    CHECK(g.suspects[0].pression == 1);
    CHECK(g.historique[0][Q_LIEU] == 1);
    CHECK(strlen(rep) > 0);

    CHECK(interroger(&g, 0, Q_LIEU, rep, sizeof rep) == -3);   /* meme (s,q) */
    CHECK(g.questions_restantes == 13);                        /* ne compte pas */
    CHECK(g.suspects[0].pression == 1);

    CHECK(interroger(&g, 0, Q_RELATION, rep, sizeof rep) == 0); /* autre question */
    CHECK(interroger(&g, 1, Q_LIEU, rep, sizeof rep) == 0);     /* autre suspect */
    CHECK(g.questions_restantes == 11);

    init_game(&g, HARD, 5);                                     /* quota 10 */
    int ok = 0;
    for (int s = 0; s < NB_SUSPECTS; s++)
        for (int q = 0; q < NB_QUESTIONS; q++)
            if (interroger(&g, s, q, rep, sizeof rep) == 0) ok++;
    CHECK(ok == 10);
    CHECK(g.questions_restantes == 0);
    CHECK(interroger(&g, 4, 4, rep, sizeof rep) == -2 ||
          g.historique[4][4] == 1);                             /* bloque ou deja pose */
}

/* ================= T05b : arbre de decision ================= */
static void t05b(void)
{
    titre("T05b Arbre de decision (personnalite, culpabilite, pression)");
    Game g;
    init_game(&g, MEDIUM, 11);
    int c = g.coupable_id;

    g.suspects[c].pression = 0;
    CHECK(ai_decider_declaration(&g, c, Q_EMPREINTES) == DECL_MENSONGE);
    g.suspects[c].pression = ai_seuil_effectif(&g, c, Q_EMPREINTES);
    CHECK(ai_decider_declaration(&g, c, Q_EMPREINTES) == DECL_AVEU);   /* craque */

    /* un suspect honnete, sans mobile cache ni faux alibi : dit la verite */
    int h = -1;
    for (int s = 0; s < NB_SUSPECTS; s++)
        if (!g.suspects[s].coupable && g.suspects[s].personnalite != MENTEUR &&
            !g.suspects[s].faux_alibi) { h = s; break; }
    CHECK(h >= 0);
    if (h >= 0) {
        g.suspects[h].pression = 0;
        CHECK(ai_decider_declaration(&g, h, Q_EMPREINTES) == DECL_VERITE);
    }

    /* seuil selon la personnalite */
    init_game(&g, MEDIUM, 11);
    CHECK(ai_seuil_effectif(&g, 0, Q_LIEU) == g.params.seuil_pression - 1);  /* Adam nerveux */
    CHECK(ai_seuil_effectif(&g, 4, Q_LIEU) == g.params.seuil_pression + 1);  /* Daniel intelligent */
}

/* ================= T06 : presentation de preuve ================= */
static void t06(void)
{
    titre("T06 Presentation de preuve");
    Game g; char rep[512];
    init_game(&g, MEDIUM, 21);
    CHECK(presenter_preuve(&g, 0, 0, rep, sizeof rep) == -4);   /* pas decouvert */
    g.indices[0].decouvert = 1;
    int avant = g.questions_restantes;
    CHECK(presenter_preuve(&g, 0, 0, rep, sizeof rep) == 0);
    CHECK(g.questions_restantes == avant - 1);
    CHECK(g.suspects[0].pression == 1);
    CHECK(presenter_preuve(&g, 0, 0, rep, sizeof rep) == -3);   /* deja presentee */

    /* un menteur confronte a un indice incriminant craque */
    init_game(&g, MEDIUM, 21);
    int c = g.coupable_id;
    int i = trouver_indice_type(&g, INDICE_INCRIMINANT);
    int q = ai_question_liee(g.indices[i].categorie);
    CHECK(interroger(&g, c, q, rep, sizeof rep) == 0);
    CHECK(g.declaration[c][q] == DECL_MENSONGE);
    g.indices[i].decouvert = 1;
    CHECK(presenter_preuve(&g, c, i, rep, sizeof rep) == 0);
    CHECK(g.declaration[c][q] == DECL_AVEU);
}

/* ================= T07 : detection de contradiction ================= */
static void t07(void)
{
    titre("T07 Detection de contradiction (chainage avant)");
    Game g; Analyse a; char rep[512];
    init_game(&g, MEDIUM, 31);
    int c = g.coupable_id;

    CHECK(interroger(&g, c, Q_LIEU, rep, sizeof rep) == 0);
    CHECK(g.declaration[c][Q_LIEU] == DECL_MENSONGE);
    CHECK(g.alibi_declare[c] != g.lieu_reel[c]);

    investigation_analyser(&g, &a);
    CHECK(!ai_fait_existe(&g.base, FAIT_FAUX_ALIBI, c, ARG_QUELCONQUE));  /* pas encore d'indice */

    tout_decouvrir(&g);
    investigation_analyser(&g, &a);
    CHECK(ai_fait_existe(&g.base, FAIT_FAUX_ALIBI, c, ARG_QUELCONQUE));
    CHECK(ai_fait_existe(&g.base, FAIT_CONTRADICTION_ALIBI, c, ARG_QUELCONQUE));
    int grave = 0;
    for (int k = 0; k < a.nb_contradictions; k++)
        if (a.contradictions[k].suspect == c && a.contradictions[k].grave) grave = 1;
    CHECK(grave);
    /* aucun innocent n'est accuse d'une contradiction importante */
    for (int k = 0; k < a.nb_contradictions; k++)
        if (a.contradictions[k].grave) CHECK(a.contradictions[k].suspect == c);
}

/* ================= T08 : calcul des scores ================= */
static void t08(void)
{
    titre("T08 Calcul des scores (bornes [0,100])");
    CHECK(borner_score(150) == 100);
    CHECK(borner_score(-30) == 0);
    CHECK(borner_score(57)  == 57);

    Game g; Analyse a; char rep[512];
    init_game(&g, MEDIUM, 31);
    int c = g.coupable_id;
    investigation_analyser(&g, &a);
    for (int s = 0; s < NB_SUSPECTS; s++) CHECK(a.scores[s] == 0);   /* debut : tout a 0 */

    interroger(&g, c, Q_LIEU, rep, sizeof rep);
    tout_decouvrir(&g);
    investigation_analyser(&g, &a);
    for (int s = 0; s < NB_SUSPECTS; s++)
        CHECK(a.scores[s] >= 0 && a.scores[s] <= 100);
    CHECK(a.scores[c] >= PTS_FAUX_ALIBI + PTS_CONTRADICTION);        /* au moins 50 */
    CHECK(g.suspects[c].score_suspicion == a.scores[c]);

    /* preuve d'innocence : -50 */
    int i = trouver_indice_type(&g, INDICE_INNOCENTANT);
    int s = g.indices[i].suspect_associe;
    CHECK(ai_fait_existe(&g.base, FAIT_INNOCENCE, s, ARG_QUELCONQUE));
    CHECK(a.scores[s] == 0);                                         /* clamp a 0 */
}

/* ================= T09 : classement ================= */
static void t09(void)
{
    titre("T09 Classement des suspects");
    Game g; Analyse a; char rep[512];
    init_game(&g, EASY, 41);
    int c = g.coupable_id;
    interroger(&g, c, Q_LIEU, rep, sizeof rep);
    tout_decouvrir(&g);
    investigation_analyser(&g, &a);

    int vu[NB_SUSPECTS] = {0};
    for (int r = 0; r < NB_SUSPECTS; r++) vu[a.rang[r]]++;
    for (int s = 0; s < NB_SUSPECTS; s++) CHECK(vu[s] == 1);         /* permutation */
    for (int r = 0; r + 1 < NB_SUSPECTS; r++)
        CHECK(a.scores[a.rang[r]] >= a.scores[a.rang[r + 1]]);        /* decroissant */
    CHECK(a.rang[0] == c);                                            /* le coupable en tete */
    CHECK(strstr(a.conclusion, g.suspects[c].nom) != NULL);
}

/* ================= T10 : accusation juste & condition de score ================= */
static void t10(void)
{
    titre("T10 Accusation juste (victoire si score > MNEMOSYNE, sinon defaite)");
    Game g;
    init_game(&g, EASY, 51);
    g.player_score = 0;
    g.mnemosyne_score = 0;
    CHECK(accuser(&g, g.coupable_id) == 0);                          /* egalite = defaite au score */
    CHECK(g.etat == PARTIE_DEFAITE && g.score_defeat == 1);

    init_game(&g, EASY, 51);
    g.player_score = 20;
    g.mnemosyne_score = 25;
    CHECK(accuser(&g, g.coupable_id) == 0);                          /* inferieur = defaite au score */
    CHECK(g.etat == PARTIE_DEFAITE && g.score_defeat == 1);

    init_game(&g, EASY, 51);
    g.player_score = 30;
    g.mnemosyne_score = 10;
    CHECK(accuser(&g, g.coupable_id) == 1);                          /* strictement superieur + temps > 0 */
    CHECK(g.etat == PARTIE_VICTOIRE);
    CHECK(accuser(&g, 0) == -1);                                     /* partie terminee */
}

/* ================= T11 : accusation fausse ================= */
static void t11(void)
{
    titre("T11 Accusation fausse");
    Game g;
    init_game(&g, MEDIUM, 61);
    int faux = (g.coupable_id + 1) % NB_SUSPECTS;
    CHECK(accuser(&g, faux) == 0);
    CHECK(g.accusations_restantes == 1);
    CHECK(g.etat == PARTIE_EN_COURS);
    CHECK(accuser(&g, faux) == 0);
    CHECK(g.accusations_restantes == 0);
    CHECK(g.etat == PARTIE_DEFAITE);

    init_game(&g, HARD, 61);                                          /* 1 seule tentative */
    CHECK(accuser(&g, (g.coupable_id + 2) % NB_SUSPECTS) == 0);
    CHECK(g.etat == PARTIE_DEFAITE);
    CHECK(accuser(&g, 99) == -1);
}

/* ================= T12 : recommencer ================= */
static void t12(void)
{
    titre("T12 Recommencer (reinitialisation complete)");
    Game g, h; char rep[512];
    init_game(&g, MEDIUM, 71);
    interroger(&g, 0, Q_LIEU, rep, sizeof rep);
    tout_decouvrir(&g);
    Analyse a; investigation_analyser(&g, &a);
    g.player_score = 20;
    g.mnemosyne_score = 0;
    accuser(&g, g.coupable_id);
    CHECK(g.etat == PARTIE_VICTOIRE);

    init_game(&g, HARD, 72);                                          /* nouvelle partie */
    CHECK(g.etat == PARTIE_EN_COURS);
    CHECK(g.questions_posees == 0);
    CHECK(g.base.nb == 0);
    CHECK(nb_indices_decouverts(&g) == 0);
    int propre = 1;
    for (int s = 0; s < NB_SUSPECTS; s++) {
        if (g.suspects[s].pression != 0 || g.suspects[s].score_suspicion != 0) propre = 0;
        for (int q = 0; q < NB_QUESTIONS; q++)
            if (g.historique[s][q] || g.declaration[s][q]) propre = 0;
    }
    CHECK(propre);

    init_game(&g, MEDIUM, 99);                                        /* meme graine = meme partie */
    init_game(&h, MEDIUM, 99);
    CHECK(g.scenario == h.scenario);
    for (int i = 0; i < NB_INDICES_PARTIE; i++)
        CHECK(strcmp(g.indices[i].description, h.indices[i].description) == 0);
}

/* ================= T13 : chainage arriere (bonus) ================= */
static void t13(void)
{
    titre("T13 Chainage arriere");
    Game g; Analyse a; char rep[512]; Verification v[MAX_VERIFS];
    init_game(&g, EASY, 81);
    int c = g.coupable_id;
    investigation_analyser(&g, &a);
    int avant = ai_chainage_arriere(&g, c, v, MAX_VERIFS);
    CHECK(avant >= 3);                                  /* mobile, presence, alibi a etablir */

    interroger(&g, c, Q_LIEU, rep, sizeof rep);
    interroger(&g, c, Q_RELATION, rep, sizeof rep);
    tout_decouvrir(&g);
    investigation_analyser(&g, &a);
    int apres = ai_chainage_arriere(&g, c, v, MAX_VERIFS);
    CHECK(apres < avant);                               /* les sous-buts se referment */
}

/* ================= T14 : suggestions (bonus) ================= */
static void t14(void)
{
    titre("T14 Suggestion de questions (tri decroissant, pas de doublon)");
    Game g; Analyse a; char rep[512];
    init_game(&g, EASY, 91);
    interroger(&g, 2, Q_LIEU, rep, sizeof rep);
    investigation_analyser(&g, &a);
    CHECK(a.nb_suggestions == 5);                       /* aide forte */
    for (int i = 0; i + 1 < a.nb_suggestions; i++)
        CHECK(a.suggestions[i].score >= a.suggestions[i + 1].score);
    for (int i = 0; i < a.nb_suggestions; i++)
        if (!a.suggestions[i].est_preuve)
            CHECK(!(a.suggestions[i].suspect == 2 && a.suggestions[i].arg == Q_LIEU));
    init_game(&g, HARD, 91);
    investigation_analyser(&g, &a);
    CHECK(a.nb_suggestions == 1);                       /* aide faible */
}

/* ================= T18 : traitement deterministe du texte ================= */
static void t18(void)
{
    titre("T18 Utilitaires texte deterministes : normalisation, jetons, mots vides, Levenshtein");
    char norm[128], tok[16][24];
    text_normaliser("  Où étiez-vous, à l'heure du crime ?!  ", norm, sizeof norm);
    CHECK(strcmp(norm, "ou etiez vous a l heure du crime") == 0);
    text_normaliser("ÉCOLE Œuvre ça", norm, sizeof norm);
    CHECK(strcmp(norm, "ecole oeuvre ca") == 0);
    CHECK(text_tokenize("Qui est le coupable ?", tok, 16) == 4);
    CHECK(text_is_stopword("le") && !text_is_stopword("coupable"));
    CHECK(text_edit_distance("coupable", "coupabel") == 2);
    CHECK(text_edit_distance("indice", "indice") == 0);
    CHECK(text_edit_distance("", "abc") == 3);
}

/* ================= T20 : chiffrements ================= */
static void t20(void)
{
    titre("T20 Chiffrements (Cesar, rail fence, Vigenere)");
    char a[200], b[200];
    const char *clair = "RENDEZ-VOUS A LA BIBLIOTHEQUE, MINUIT. Ne dites rien.";
    for (int d = -30; d <= 30; d += 7) {
        crypto_cesar(clair, d, a, sizeof a);
        crypto_cesar(a, -d, b, sizeof b);
        CHECK(strcmp(b, clair) == 0);
    }
    crypto_cesar("ABC xyz", 3, a, sizeof a);
    CHECK(strcmp(a, "DEF abc") == 0);
    for (int r = 2; r <= 6; r++) {
        crypto_rail_chiffrer(clair, r, a, sizeof a);
        crypto_rail_dechiffrer(a, r, b, sizeof b);
        CHECK(strcmp(b, clair) == 0);
        CHECK(strlen(a) == strlen(clair));
    }
    crypto_rail_chiffrer("WEAREDISCOVEREDFLEEATONCE", 3, a, sizeof a);
    CHECK(strcmp(a, "WECRLTEERDSOEEFEAOCAIVDEN") == 0);   /* exemple classique */
    crypto_vigenere("ATTAQUEZ A L AUBE", "LION", 1, a, sizeof a);
    crypto_vigenere(a, "LION", -1, b, sizeof b);
    CHECK(strcmp(b, "ATTAQUEZ A L AUBE") == 0);
    crypto_vigenere("ATTACKATDAWN", "LEMON", 1, a, sizeof a);
    CHECK(strcmp(a, "LXFOPVEFRNHR") == 0);                /* exemple classique */
    CHECK(crypto_indice_coincidence("EEEEEEEEEE") > 900);
    CHECK(crypto_indice_coincidence("ABCDEFGHIJKLMNOPQRSTUVWXYZ") < 10);
}

/* ================= T21 : profil, habilitation, sauvegardes ================= */
static void t21(void)
{
    titre("T21 Profil : XP, niveaux, defis uniques, sauvegardes");
    Profil p, q;
    profil_init(&p);
    CHECK(profil_niveau(&p) == 0);
    CHECK(profil_valider_defi(&p, DEFI_PIEGE_EVITE) == XP_DEFI);
    CHECK(profil_valider_defi(&p, DEFI_PIEGE_EVITE) == 0);            /* une seule fois */
    CHECK(profil_niveau(&p) == 0 && p.xp == XP_DEFI);
    CHECK(profil_gagner(&p, 10) == 1 && profil_niveau(&p) == 1);   /* 35 >= 30 */
    CHECK(profil_niveau_xp(99) == 1 && profil_niveau_xp(100) == 2 && profil_niveau_xp(9999) == 5);
    CHECK(profil_enregistrer_quiz(&p, 1, 5) == 5 * XP_QUIZ_PT);
    CHECK(profil_enregistrer_quiz(&p, 1, 4) == 0);            /* pas d'XP si pas de progrès */
    CHECK(profil_enregistrer_quiz(&p, 1, 6) == XP_QUIZ_PT);
    CHECK(profil_lire_doc(&p, 3) == XP_DOC && profil_lire_doc(&p, 3) == 0);
    CHECK(profil_valider_chiffre(&p, 3) == XP_CHIFFRE && profil_valider_chiffre(&p, 3) == 0);
    CHECK(profil_enregistrer_scenario(&p, 2, 1) == XP_SCENARIO);
    CHECK(profil_enregistrer_scenario(&p, 2, 2) == 0 && p.scen_pts[2] == 2);
    int g1 = profil_fin_partie(&p, 0, 1, 3), g2 = profil_fin_partie(&p, 0, 1, 3);
    CHECK(g1 > g2);                                           /* 1re victoire mieux payée */
    CHECK(p.parties_jouees == 2 && p.parties_gagnees == 2 && (p.fins_vues & (1u << 3)));

    CHECK(profil_sauver(&p, "/tmp/suspicion_test_profil.txt") == 1);
    CHECK(profil_charger(&q, "/tmp/suspicion_test_profil.txt") == 1);
    CHECK(q.xp == p.xp && q.defis == p.defis && q.docs_lus == p.docs_lus && q.chiffres == p.chiffres);
    CHECK(q.quiz_best[1] == 6 && q.scen_pts[2] == 2 && q.fins_vues == p.fins_vues && q.son == p.son);
    CHECK(profil_charger(&q, "/tmp/inexistant_suspicion.txt") == 0 && q.xp == 0);

    Game g, h;
    init_game(&g, MEDIUM, 77);
    char rep[512];
    interroger(&g, 1, Q_LIEU, rep, sizeof rep);
    CHECK(partie_sauver(&g, "/tmp/suspicion_test_partie.sav") == 1);
    CHECK(partie_charger(&h, "/tmp/suspicion_test_partie.sav") == 1);
    CHECK(h.coupable_id == g.coupable_id && h.questions_restantes == g.questions_restantes);
    CHECK(strcmp(h.indices[0].description, g.indices[0].description) == 0);
    FILE *f = fopen("/tmp/suspicion_test_partie.sav", "wb");
    fputs("corrompu", f); fclose(f);
    CHECK(partie_charger(&h, "/tmp/suspicion_test_partie.sav") == 0);   /* fichier corrompu refusé */
}

/* ================= T22 : univers (lore) : cohérence des données ================= */
static void t22(void)
{
    titre("T22 Lore : documents, chiffres, epilogues, corpus");
    CHECK(LORE_NB_DOCS >= 18 && LORE_NB_CHRONO >= 12 && LORE_NB_DOSSIERS == 7 && LORE_NB_BRIEFING == 6);
    int par_niveau[NB_NIVEAUX] = {0}, chiffres = 0;
    for (int i = 0; i < LORE_NB_DOCS; i++) {
        const Document *d = &LORE_DOCS[i];
        CHECK(d->niveau >= 0 && d->niveau < NB_NIVEAUX);
        CHECK(strlen(d->texte) > 60 && strlen(d->texte) < 700);
        par_niveau[d->niveau]++;
        if (d->chiffre) {
            chiffres++;
            char c[800], u[800];
            if (d->chiffre == CHIFFRE_CESAR) { crypto_cesar(d->texte, d->parametre, c, sizeof c); crypto_cesar(c, -d->parametre, u, sizeof u); }
            else if (d->chiffre == CHIFFRE_RAIL) { crypto_rail_chiffrer(d->texte, d->parametre, c, sizeof c); crypto_rail_dechiffrer(c, d->parametre, u, sizeof u); }
            else { crypto_vigenere(d->texte, d->cle, 1, c, sizeof c); crypto_vigenere(c, d->cle, -1, u, sizeof u); }
            CHECK(strcmp(u, d->texte) == 0);
            CHECK(strcmp(c, d->texte) != 0);
            CHECK(d->indice != NULL);
        }
    }
    CHECK(chiffres == 3);
    for (int n = 0; n < NB_NIVEAUX; n++) CHECK(par_niveau[n] >= 1);   /* chaque habilitation débloque du contenu */
    for (int i = 1; i < NB_NIVEAUX; i++) CHECK(LORE_SEUILS_XP[i] > LORE_SEUILS_XP[i - 1]);
    for (int i = 0; i < 5; i++) CHECK(strlen(LORE_EPILOGUES[i]) > 200 && strlen(LORE_EPILOGUE_TITRES[i]) > 5);
    /* aucun document public ne désigne un coupable */
    for (int i = 0; i < LORE_NB_DOCS; i++) {
        CHECK(strstr(LORE_DOCS[i].texte, "coupable est") == NULL);
        CHECK(strstr(LORE_DOCS[i].texte, "a tué") == NULL);
    }
    /* contenu pédagogique aligné sur le cours I-IV */
    CHECK(CODEX_NB_FICHES == 32 && QUIZ_NB == 32 && SCENARIOS_NB == 6);
    int parc[4] = {0}, parq[4] = {0};
    for (int i = 0; i < CODEX_NB_FICHES; i++) {
        CHECK(CODEX_FICHES[i].cat >= 0 && CODEX_FICHES[i].cat < 4);
        CHECK(CODEX_FICHES[i].vue >= -1 && CODEX_FICHES[i].vue < NB_VUES_IA);
        CHECK(strlen(CODEX_FICHES[i].texte) > 150);
        parc[CODEX_FICHES[i].cat]++;
    }
    for (int k = 0; k < 4; k++) CHECK(parc[k] == 8);
    for (int i = 0; i < QUIZ_NB; i++) {
        CHECK(QUIZ_QUESTIONS[i].bonne >= 0 && QUIZ_QUESTIONS[i].bonne < 4);
        for (int k = 0; k < 4; k++) CHECK(QUIZ_QUESTIONS[i].choix[k] != NULL && strlen(QUIZ_QUESTIONS[i].choix[k]) > 0);
        CHECK(strlen(QUIZ_QUESTIONS[i].explication) > 20);
        parq[QUIZ_QUESTIONS[i].cat]++;
    }
    for (int k = 0; k < 4; k++) CHECK(parq[k] == 8);
    for (int i = 0; i < SCENARIOS_NB; i++) {
        int meilleur = 0;
        for (int k = 0; k < 3; k++) { CHECK(strlen(SCENARIOS[i].choix[k].consequence) > 40); if (SCENARIOS[i].choix[k].points == 2) meilleur++; }
        CHECK(meilleur == 1);
    }
}

/* ================= T23 : MNÉMOSYNE (dialogue, habilitation, honnêteté) ================= */
static void t23(void)
{
    titre("T23 Mnemosyne : intentions, fautes de frappe, paliers, regles du jeu");
    Profil p; MnTrace t; char out[700];
    profil_init(&p);
    mnemo_repondre("Bonjour !", &p, NULL, out, sizeof out, &t);
    CHECK(t.gagnante >= 0 && strcmp(mnemo_id_intention(t.gagnante), "salut") == 0);
    mnemo_repondre("Qui est le coupable ?", &p, NULL, out, sizeof out, &t);
    CHECK(strcmp(mnemo_id_intention(t.gagnante), "coupable") == 0);
    CHECK(strstr(out, "ne désigne pas") != NULL);
    mnemo_repondre("qui es-tu ?", &p, NULL, out, sizeof out, &t);               /* phrase en mots vides */
    CHECK(t.gagnante >= 0 && strcmp(mnemo_id_intention(t.gagnante), "identite") == 0);
    mnemo_repondre("c'est quoi le protocle sphynx", &p, NULL, out, sizeof out, &t);   /* fautes de frappe */
    CHECK(t.gagnante >= 0 && strcmp(mnemo_id_intention(t.gagnante), "sphinx") == 0);
    mnemo_repondre("blabla zzzz", &p, NULL, out, sizeof out, &t);
    CHECK(t.gagnante == -1 && strstr(out, "aide") != NULL);
    mnemo_repondre("", &p, NULL, out, sizeof out, &t);
    CHECK(t.gagnante == -1 && t.nj == 0);

    /* les réponses se précisent avec l'habilitation */
    char bas[700], haut[700];
    mnemo_repondre("Parle-moi du protocole Sphinx", &p, NULL, bas, sizeof bas, &t);
    int pal0 = t.palier;
    p.xp = 600;
    mnemo_repondre("Parle-moi du protocole Sphinx", &p, NULL, haut, sizeof haut, &t);
    CHECK(pal0 == 0 && t.palier == 2 && strcmp(bas, haut) != 0 && strstr(haut, "coffre") != NULL);

    /* réponses d'enquête : elles respectent les règles de difficulté */
    Game g;
    profil_init(&p);
    mnemo_repondre("analyse des suspects", &p, NULL, out, sizeof out, &t);
    CHECK(strstr(out, "Aucune enquête") != NULL);
    init_game(&g, HARD, 5);
    mnemo_repondre("analyse des suspects", &p, &g, out, sizeof out, &t);
    CHECK(strstr(out, "masqués") != NULL);                                      /* Hard : scores cachés */
    init_game(&g, EASY, 5);
    for (int i = 0; i < NB_INDICES_PARTIE; i++) g.indices[i].decouvert = 1;
    mnemo_repondre("analyse des suspects", &p, &g, out, sizeof out, &t);
    CHECK(strstr(out, g.suspects[g.coupable_id].nom) != NULL && strstr(out, "%") != NULL);
    mnemo_repondre("donne-moi un conseil", &p, &g, out, sizeof out, &t);
    CHECK(strstr(out, "suggestion") != NULL);
    /* le coupable n'est dévoilé qu'une fois la partie terminée */
    mnemo_repondre("qui est le coupable ?", &p, &g, out, sizeof out, &t);
    CHECK(strstr(out, g.suspects[g.coupable_id].nom) == NULL);
    g.etat = PARTIE_DEFAITE;
    mnemo_repondre("qui est le coupable ?", &p, &g, out, sizeof out, &t);
    CHECK(strstr(out, g.suspects[g.coupable_id].nom) != NULL);

    /* intégrité de la table d'intentions */
    for (int i = 0; i < mnemo_nb_intentions(); i++) CHECK(strlen(mnemo_id_intention(i)) > 0);
    CHECK(mnemo_nb_intentions() >= 30);
}

int main(void)
{
    printf("=== TESTS SUSPICION - THE AI DETECTIVE ===\n\n");
    t01(); t02(); t03(); t04(); t05(); t05b(); t06();
    t07(); t08(); t09(); t10(); t11(); t12(); t13(); t14();
    t18(); t20(); t21(); t22(); t23();
    printf("\n%d verifications, %d echec(s).\n", total, echecs);
    printf(echecs == 0 ? "TOUS LES TESTS PASSENT.\n" : "CERTAINS TESTS ECHOUENT.\n");
    return echecs == 0 ? 0 : 1;
}
