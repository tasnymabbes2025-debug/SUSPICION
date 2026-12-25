/* main.c - point d'entree.
   Par defaut : version CONSOLE (prototypage, tests et partie competitive complete).
   Avec -DUSE_GUI (et interface.c + Raylib) : version graphique. */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#ifdef _WIN32
#include <windows.h>
#endif
#include "structures.h"
#include "game.h"
#include "evidence.h"
#include "interrogation.h"
#include "investigation.h"

#ifdef USE_GUI
#include "interface.h"

int main(void)
{
    int rc = interface_lancer();
#ifdef _WIN32
    if (rc != 0) {
        MessageBoxA(NULL,
                    "Impossible d'initialiser l'interface graphique (OpenGL requis).",
                    "SUSPICION - Erreur de demarrage",
                    MB_OK | MB_ICONERROR);
    }
#endif
    return rc;
}

#else  /* ================= VERSION CONSOLE ================= */

static int lire_entier(const char *invite, int min, int max)
{
    char buf[64];
    int v;
    for (;;) {
        printf("%s", invite);
        if (!fgets(buf, sizeof buf, stdin)) exit(0);
        if (sscanf(buf, "%d", &v) == 1 && v >= min && v <= max) return v;
        printf("Choix invalide (%d a %d).\n", min, max);
    }
}

static void lire_ligne(const char *invite, char *out, size_t max_len)
{
    printf("%s", invite);
    if (!fgets(out, (int)max_len, stdin)) exit(0);
    size_t l = strlen(out);
    while (l > 0 && (out[l - 1] == '\n' || out[l - 1] == '\r')) out[--l] = '\0';
}

static void afficher_statut(const Game *g)
{
    int mm = g->seconds_remaining / 60;
    int ss = g->seconds_remaining % 60;
    printf("\n------------------------------------------------------------\n");
    printf(" Difficulte : %s | Piece : %s | Chrono : %02d:%02d\n",
           nom_difficulte(g->difficulte), nom_piece(g->piece_courante), mm, ss);
    printf(" Score Detective : %d | Score MNEMOSYNE : %d | Progression : %d%%\n",
           g->player_score, g->mnemosyne_score, game_public_progress(g));
    printf(" Questions : %d | Accusations : %d | Indices : %d/%d | Defis IA : %d/%d\n",
           g->questions_restantes, g->accusations_restantes,
           nb_indices_decouverts(g), NB_INDICES_PARTIE,
           g->defis_strat_declenches, STRATEGY_MAX_ROUNDS);
    printf("------------------------------------------------------------\n");
}

static void afficher_suspects(const Game *g)
{
    for (int i = 0; i < NB_SUSPECTS; i++)
        printf("  %d. %-8s (%s) - pression : %d\n", i + 1,
               g->suspects[i].nom, g->suspects[i].role, g->suspects[i].pression);
}

static void gerer_defi_strategique(Game *g)
{
    StrategyAction chosen;
    int val = 0;
    MinimaxStats stats;
    char feedback[MAX_TEXTE];

    if (!game_should_trigger_trap(g)) return;
    if (!game_trigger_trap(g, &chosen, &val, &stats)) return;

    StrategyTrap trap = (StrategyTrap)chosen.id;
    printf("\n============================================================\n");
    printf(" [ALERTE MNEMOSYNE - DEFI %d/%d] %s\n",
           g->defis_strat_declenches, STRATEGY_MAX_ROUNDS, strategy_trap_name(trap));
    printf(" Alpha-Beta (prof. %d) : utilite U=%d | noeuds=%llu | feuilles=%llu | coupures=%llu\n",
           MINIMAX_DEFAULT_DEPTH, val,
           (unsigned long long)stats.nodes_visited,
           (unsigned long long)stats.leaves_evaluated,
           (unsigned long long)stats.cutoffs);
    printf("------------------------------------------------------------\n");
    printf(" %s\n\n", strategy_trap_prompt(trap));

    StrategyResponse resp;
    if (trap == TRAP_RIDDLE) {
        const StrategyRiddle *r = strategy_get_riddle(g->pending_riddle_id);
        char reponse[160];
        if (!r) {
            resp = RESPONSE_FAIL;
        } else {
            printf(" Enigme [%s] : %s\n", r->titre, r->question);
            printf(" Indice : %s\n", r->indice);
            lire_ligne(" Votre reponse (entree vide pour passer) : ", reponse, sizeof reponse);
            if (reponse[0] == '\0') {
                resp = RESPONSE_FAIL;
            } else if (strategy_check_riddle_answer(g->pending_riddle_id, reponse)) {
                printf(" >> Bonne reponse ! %s\n", r->explication);
                resp = RESPONSE_SOLVE;
            } else {
                printf(" >> Reponse incorrecte. %s\n", r->explication);
                resp = RESPONSE_FAIL;
            }
        }
    } else {
        printf("  1. %s\n", strategy_trap_choice_label(trap, 0));
        printf("  2. %s\n", strategy_trap_choice_label(trap, 1));
        int choix = lire_entier(" Votre riposte (1-2) : ", 1, 2);
        resp = strategy_trap_response_for_choice(trap, choix - 1);
    }

    if (game_resolve_trap(g, resp, feedback, sizeof feedback)) {
        printf("\n >> %s\n", feedback);
    }
    printf("============================================================\n");
}

static void menu_explorer(Game *g)
{
    for (int i = 0; i < NB_PIECES; i++)
        printf("  %d. %s\n", i + 1, nom_piece((Piece)i));
    int c = lire_entier("Piece (0 = retour) : ", 0, NB_PIECES);
    if (c == 0) return;

    int auto_n = visiter_piece(g, (Piece)(c - 1));
    printf("\nVous entrez dans : %s\n", nom_piece(g->piece_courante));
    game_consume_seconds(g, 10);

    if (g->difficulte == EASY) {
        if (auto_n > 0) {
            printf("%d indice(s) ajoute(s) a l'inventaire (+%d pts).\n",
                   auto_n, auto_n * SCORE_CLUE_DISCOVERED);
            while (game_should_trigger_trap(g)) {
                int before = g->defis_strat_declenches;
                gerer_defi_strategique(g);
                if (g->defis_strat_declenches <= before ||
                    g->strategy.pending_trap >= 0)
                    break;
            }
        } else {
            printf("Rien de nouveau ici.\n");
        }
        return;
    }

    for (;;) {
        if (g->etat != PARTIE_EN_COURS) return;
        int ids[NB_INDICES_PARTIE];
        int n = 0;
        for (int i = 0; i < NB_INDICES_PARTIE; i++)
            if (indice_disponible(g, i)) ids[n++] = i;

        if (n == 0) { printf("Rien (de plus) a examiner ici.\n"); return; }

        printf("Objets a examiner :\n");
        for (int j = 0; j < n; j++)
            printf("  %d. %s\n", j + 1, g->indices[ids[j]].nom);

        int r = lire_entier("Collecter (0 = sortir) : ", 0, n);
        if (r == 0) return;
        if (collecter_indice(g, ids[r - 1]) == 0) {
            printf("Indice collecte (+%d pts) : %s\n  %s\n",
                   SCORE_CLUE_DISCOVERED,
                   g->indices[ids[r - 1]].nom, g->indices[ids[r - 1]].description);
            gerer_defi_strategique(g);
        }
    }
}

static void menu_interroger(Game *g)
{
    char rep[512];

    if (g->questions_restantes <= 0) {
        printf("Plus de questions disponibles : interrogatoires bloques.\n");
        return;
    }
    afficher_suspects(g);
    int s = lire_entier("Suspect (0 = retour) : ", 0, NB_SUSPECTS);
    if (s == 0) return;
    s--;

    for (int q = 0; q < NB_QUESTIONS; q++)
        printf("  %d. %s%s\n", q + 1, texte_question(g, q),
               g->historique[s][q] ? "  [deja posee]" : "");
    printf("  %d. Presenter une preuve\n", NB_QUESTIONS + 1);

    int c = lire_entier("Choix (0 = retour) : ", 0, NB_QUESTIONS + 1);
    if (c == 0) return;

    int code;
    if (c <= NB_QUESTIONS) {
        code = interroger(g, s, c - 1, rep, sizeof rep);
    } else {
        if (nb_indices_decouverts(g) == 0) {
            printf("Vous n'avez aucun indice a presenter.\n");
            return;
        }
        consulter_indices(g);
        int num = lire_entier("Numero de l'indice (0 = retour) : ", 0, NB_INDICES_PARTIE);
        if (num == 0) return;
        code = presenter_preuve(g, s, num - 1, rep, sizeof rep);
    }

    switch (code) {
    case 0:
        game_consume_seconds(g, 15);
        printf("\n%s\n", rep);
        break;
    case -2: printf("Quota de questions epuise.\n");                    break;
    case -3: printf("Deja fait pour ce suspect : ca ne compte pas.\n"); break;
    case -4: printf("Cet indice n'est pas encore decouvert.\n");        break;
    default: printf("Action invalide.\n");                              break;
    }
}

static void afficher_analyse(Game *g)
{
    Analyse a;
    investigation_analyser(g, &a);

    printf("\n========== ANALYSE IA (SYSTEME EXPERT) ==========\n");
    if (g->params.score_visible) {
        printf("Scores de suspicion (classement) :\n");
        for (int r = 0; r < NB_SUSPECTS; r++) {
            int s = a.rang[r];
            printf("  %d. %-8s %3d%%\n", r + 1, g->suspects[s].nom, a.scores[s]);
        }
    } else {
        printf("Scores masques en difficulte Hard.\n");
    }

    printf("\nContradictions detectees :\n");
    if (a.nb_contradictions == 0) printf("  (aucune)\n");
    for (int i = 0; i < a.nb_contradictions; i++)
        printf("  [!] %s\n", a.contradictions[i].texte);

    printf("\nQuestions suggerees :\n");
    if (a.nb_suggestions == 0) printf("  (aucune)\n");
    for (int i = 0; i < a.nb_suggestions; i++)
        printf("  - %s\n", a.suggestions[i].texte);

    if (g->params.score_visible) printf("\nConclusion : %s\n", a.conclusion);

    /* chainage arriere sur le suspect le plus suspect (aide forte/moyenne) */
    if (g->params.aide_ia != AIDE_FAIBLE && a.scores[a.rang[0]] > 0) {
        Verification v[MAX_VERIFS];
        int n = ai_chainage_arriere(g, a.rang[0], v, MAX_VERIFS);
        if (n > 0) {
            printf("\nPour confirmer que %s est coupable (chainage arriere), il faut encore :\n",
                   g->suspects[a.rang[0]].nom);
            for (int i = 0; i < n; i++) printf("  * %s\n", v[i].texte);
        }
    }
}

static void afficher_strategie(Game *g)
{
    StrategyAction best_mm, best_ab;
    int val_mm = 0, val_ab = 0;
    MinimaxStats st_mm, st_ab;
    StrategyState pub;

    game_sync_strategy(g);
    pub = g->strategy;
    printf("\n========== AGENT STRATEGIQUE (ETAT PUBLIC) ==========\n");
    printf(" Score Detective : %d | Score MNEMOSYNE : %d | Temps : %ds | Prog. : %d%%\n",
           pub.player_score, pub.mnemosyne_score, pub.seconds_remaining, pub.investigation_progress);
    printf(" Pieges detectes : %d | Fausses pistes : %d | Echecs : %d | Manches : %d/%d\n",
           pub.detected_traps, pub.accepted_false_leads, pub.failed_challenges,
           pub.rounds_completed, STRATEGY_MAX_ROUNDS);
    printf(" Utilite courante U(s) : %d\n", strategy_utility(&pub));

    if (!strategy_is_terminal(&pub) && pub.turn == STRATEGY_TURN_MNEMOSYNE) {
        if (minimax_choose_action(&pub, MINIMAX_DEFAULT_DEPTH, 0, &best_mm, &val_mm, &st_mm) &&
            minimax_choose_action(&pub, MINIMAX_DEFAULT_DEPTH, 1, &best_ab, &val_ab, &st_ab)) {
            double red = st_mm.nodes_visited > 0
                ? 100.0 * (double)(st_mm.nodes_visited - st_ab.nodes_visited) / (double)st_mm.nodes_visited
                : 0.0;
            printf(" Minimax pur  (prof. %d) : action=%s | U=%d | noeuds=%llu | feuilles=%llu\n",
                   MINIMAX_DEFAULT_DEPTH, strategy_trap_name((StrategyTrap)best_mm.id), val_mm,
                   (unsigned long long)st_mm.nodes_visited, (unsigned long long)st_mm.leaves_evaluated);
            printf(" Alpha-Beta   (prof. %d) : action=%s | U=%d | noeuds=%llu | feuilles=%llu | coupures=%llu (%.1f%% reduction)\n",
                   MINIMAX_DEFAULT_DEPTH, strategy_trap_name((StrategyTrap)best_ab.id), val_ab,
                   (unsigned long long)st_ab.nodes_visited, (unsigned long long)st_ab.leaves_evaluated,
                   (unsigned long long)st_ab.cutoffs, red);
        }
    } else {
        printf(" Sous-jeu strategique termine (plus de manche disponible).\n");
    }
}

static void menu_accuser(Game *g)
{
    afficher_suspects(g);
    int s = lire_entier("Qui accusez-vous ? (0 = retour) : ", 0, NB_SUSPECTS);
    if (s == 0) return;

    int res = accuser(g, s - 1);
    if (res == 0 && g->etat == PARTIE_EN_COURS)
        printf("\nAccusation incorrecte ! Il vous reste %d tentative(s).\n",
               g->accusations_restantes);
}

int main(void)
{
    Game g;
    int quitter = 0;
#ifdef _WIN32
    SetConsoleOutputCP(65001);   /* affichage UTF-8 des accents */
#endif

    printf("=== SUSPICION : THE AI DETECTIVE ===\n\n");
    printf("Richard Montclair a ete retrouve mort dans sa bibliotheque.\n");
    printf("5 suspects : Adam, Sarah, Youssef, Lina, Daniel.\n");
    printf("Objectif : accuser le vrai coupable AVANT la fin des 600s\n");
    printf("avec un score STRICTEMENT superieur a celui de MNEMOSYNE.\n\n");
    printf("Difficulte :\n  1. Easy\n  2. Medium\n  3. Hard\n");
    int d = lire_entier("Choix : ", 1, 3);

    init_game(&g, (Difficulte)(d - 1), 0);

    while (g.etat == PARTIE_EN_COURS && !quitter) {
        afficher_statut(&g);
        printf("1. Explorer\n2. Interroger\n3. Consulter les indices\n"
               "4. Analyse IA (systeme expert)\n5. IA Strategique (Minimax/Alpha-Beta)\n"
               "6. Accuser\n0. Quitter\n");
        int c = lire_entier("> ", 0, 6);

        switch (c) {
        case 1: menu_explorer(&g);     break;
        case 2: menu_interroger(&g);   break;
        case 3: consulter_indices(&g); break;
        case 4: afficher_analyse(&g);  break;
        case 5: afficher_strategie(&g);break;
        case 6: menu_accuser(&g);      break;
        case 0: quitter = 1;           break;
        default:                       break;
        }
    }

    printf("\n=== RESULTAT FINAL ===\n");
    printf("Score Detective : %d | Score MNEMOSYNE : %d | Temps restant : %ds\n",
           g.player_score, g.mnemosyne_score, g.seconds_remaining);
    if (g.etat == PARTIE_VICTOIRE) {
        printf("*** VICTOIRE ! %s est le coupable et vous battez MNEMOSYNE. ***\n",
               g.suspects[g.coupable_id].nom);
    } else if (g.etat == PARTIE_DEFAITE) {
        if (g.timeout_defeat)
            printf("*** DEFAITE (temps ecoule)... Le coupable etait %s. ***\n", g.suspects[g.coupable_id].nom);
        else if (g.score_defeat)
            printf("*** DEFAITE AU SCORE... Bon coupable (%s), mais votre score (%d) ne depasse pas MNEMOSYNE (%d). ***\n",
                   g.suspects[g.coupable_id].nom, g.player_score, g.mnemosyne_score);
        else
            printf("*** DEFAITE (mauvaise accusation)... Le coupable etait %s. ***\n", g.suspects[g.coupable_id].nom);
    } else {
        printf("Au revoir.\n");
    }
    return 0;
}

#endif /* USE_GUI */
