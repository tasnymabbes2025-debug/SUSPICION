/* scr_strategie.c - agent adversarial MNÉMOSYNE :
   1) ecran_defi_strat : résolution interactive des 4 défis (incluant saisie réelle d'énigme)
   2) ecran_strategie  : inspecteur Minimax / Alpha-Bêta (état public) + arbre de décision ai.c */

#include <math.h>
#include <stdio.h>
#include <string.h>
#include "ui.h"

static Saisie g_riddle_saisie;

static int pbtn(Rectangle r, const char *label, int actif)
{
    return bouton_s(r, label, 1, actif ? STYLE_NEON : STYLE_OR);
}

/* ====================================================================
   ÉCRAN DE DÉFI STRATÉGIQUE (déclenché par Minimax / Alpha-Bêta)
   ==================================================================== */
void ui_verifier_defi_strat(int ecran_retour)
{
    if (!game_should_trigger_trap(&ui.jeu)) return;
    StrategyAction chosen;
    int val = 0;
    MinimaxStats stats;
    if (game_trigger_trap(&ui.jeu, &chosen, &val, &stats)) {
        ui.defi_retour = ecran_retour;
        ui.defi_resolu = 0;
        g_riddle_saisie.t[0] = '\0';
        g_riddle_saisie.n = 0;
        toast(TextFormat("Alerte MNÉMOSYNE : %s !", strategy_trap_name((StrategyTrap)chosen.id)), C_NEON2);
        son(SND_ERREUR);
        aller(E_DEFI_STRAT);
    }
}

static void appliquer_reponse_defi(StrategyResponse resp)
{
    char fb[MAX_TEXTE];
    if (!game_resolve_trap(&ui.jeu, resp, fb, sizeof fb)) return;
    ui.defi_resolu = 1;
    ui.an_stamp = -1;

    if (resp == RESPONSE_VERIFY || resp == RESPONSE_COMPARE) {
        ui_xp(profil_valider_defi(&ui.profil, DEFI_PIEGE_EVITE), "piège déjoué");
    } else if (resp == RESPONSE_SOLVE) {
        ui_xp(profil_valider_defi(&ui.profil, DEFI_ENIGME), "énigme résolue");
    }
    if (resp == RESPONSE_VERIFY || resp == RESPONSE_COMPARE || resp == RESPONSE_SOLVE || resp == RESPONSE_IGNORE)
        son(SND_OK);
    else
        son(SND_ERREUR);
    if (ui.jeu.etat != PARTIE_EN_COURS) {
        ui.xp_partie = profil_fin_partie(&ui.profil, (int)ui.jeu.difficulte, 0, ui.jeu.coupable_id);
        aller(E_RESULTAT);
    }
}

void ecran_defi_strat(void)
{
    fond_ecran(FOND_NEURAL);
    titre_ecran("Défi de MNÉMOSYNE");
    Game *g = &ui.jeu;
    int trap_id = ui.defi_resolu ? g->last_minimax_action.id : g->strategy.pending_trap;
    if (trap_id < 0 || trap_id >= TRAP_COUNT) {
        aller(ui.defi_retour >= 0 ? ui.defi_retour : E_CARTE);
        return;
    }
    StrategyTrap trap = (StrategyTrap)trap_id;

    /* bandeau de transparence algorithmique (strictement public) */
    Rectangle band = { 60, 96, 1160, 68 };
    panneau_hud(band, C_NEON2, "DÉCISION ALPHA-BÊTA (ÉTAT PUBLIC UNIQUEMENT)");
    char b[240];
    snprintf(b, sizeof b,
             "Défi %d / %d : %s   ·   Utilité U = %d   ·   Nœuds : %llu (vs %llu sans élagage)   ·   Coupures : %llu",
             g->defis_strat_declenches, STRATEGY_MAX_ROUNDS, strategy_trap_name(trap),
             g->last_minimax_value,
             (unsigned long long)g->last_minimax_stats.nodes_visited,
             (unsigned long long)g->last_plain_stats.nodes_visited,
             (unsigned long long)g->last_minimax_stats.cutoffs);
    txt(F_MONO, 17, b, band.x + 20, band.y + 28, C_NEON);

    Rectangle card = { 120, 178, 1040, 496 };
    panneau_hud(card, C_OR, strategy_trap_name(trap));
    float y = card.y + 28;
    y += para(F_LECTURE, 24, strategy_trap_prompt(trap), card.x + 36, y, card.width - 72, C_TEXTE, 1.28f, -1) + 14;

    if (ui.defi_resolu) {
        Rectangle fr = { card.x + 36, y, card.width - 72, 130 };
        DrawRectangleRec(fr, Fade(C_NEON, 0.12f));
        DrawRectangleLinesEx(fr, 1, C_NEON);
        txt(F_HUD, 12, "RÉSULTAT", fr.x + 16, fr.y + 10, C_NEON);
        para(F_UI, 22, g->last_trap_feedback, fr.x + 16, fr.y + 34, fr.width - 32, C_TEXTE, 1.28f, -1);
        if (trap == TRAP_RIDDLE) {
            const StrategyRiddle *r = strategy_get_riddle(g->pending_riddle_id);
            if (r) para(F_UI_M, 18, r->explication, fr.x + 16, fr.y + 82, fr.width - 32, C_OR_CLAIR, 1.2f, -1);
        }
        snprintf(b, sizeof b, "Score Détective : %d   ·   MNÉMOSYNE : %d   ·   Chrono : %02d:%02d",
                 g->player_score, g->mnemosyne_score, g->seconds_remaining / 60, g->seconds_remaining % 60);
        txt_c(F_UI, 22, b, card.x + card.width / 2, card.y + 360, C_OR_CLAIR);
        if (bouton_s((Rectangle){card.x + card.width / 2 - 140, card.y + 408, 280, 50}, "Reprendre l’enquête", 1, STYLE_OR)) {
            ui.defi_resolu = 0;
            aller(ui.defi_retour >= 0 ? ui.defi_retour : E_CARTE);
        }
        return;
    }

    /* Contexte strictement public pour Fausse piste et Contradiction stratégique :
       affiche uniquement jusqu'à 3 indices déjà découverts (nom + pièce).
       N'expose jamais le coupable, les alibis cachés, les indices non découverts
       ni la catégorie interne des déclarations. */
    if (trap == TRAP_FALSE_LEAD || trap == TRAP_CONTRADICTION) {
        int ids[3];
        int nb_ctx = 0;
        for (int i = 0; i < NB_INDICES_PARTIE && nb_ctx < 3; i++) {
            if (g->indices[i].decouvert) ids[nb_ctx++] = i;
        }
        Rectangle ctx = { card.x + 36, y, card.width - 72, 108 };
        DrawRectangleRec(ctx, Fade(C_OR, 0.08f));
        DrawRectangleLinesEx(ctx, 1, C_OR_SOMBRE);
        txt(F_HUD, 12,
            trap == TRAP_FALSE_LEAD
                ? "INDICES PUBLICS DÉCOUVERTS À CONFRONTER"
                : "INDICES PUBLICS DÉCOUVERTS (VÉRIFICATION FACTUELLE)",
            ctx.x + 16, ctx.y + 10, C_OR_CLAIR);
        if (nb_ctx == 0) {
            txt(F_UI_M, 18, "Aucun indice public découvert pour le moment.", ctx.x + 16, ctx.y + 44, C_GRIS);
        } else {
            float cy = ctx.y + 34;
            for (int k = 0; k < nb_ctx; k++) {
                const Evidence *ev = &g->indices[ids[k]];
                char line[160];
                snprintf(line, sizeof line, "• %s  —  %s", ev->nom, nom_piece(ev->piece));
                txt(F_UI, 19, line, ctx.x + 20, cy, C_TEXTE);
                cy += 23;
            }
        }
        y = ctx.y + ctx.height + 18;
    }

    if (trap == TRAP_RIDDLE) {
        const StrategyRiddle *r = strategy_get_riddle(g->pending_riddle_id);
        if (r) {
            txt(F_TITRE, 22, r->titre, card.x + 36, y, C_OR_CLAIR); y += 34;
            y += para(F_UI, 22, r->question, card.x + 36, y, card.width - 72, C_NEON, 1.25f, -1) + 8;
            para(F_UI_M, 18, TextFormat("Indice : %s", r->indice), card.x + 36, y, card.width - 72, C_TEXTE_DOUX, 1.2f, -1);
            y += 38;
            saisie_dessin((Rectangle){card.x + 36, y, card.width - 72, 48}, &g_riddle_saisie, "Tapez votre réponse exacte…", 1);
            int entree = saisie_maj(&g_riddle_saisie);
            y += 66;
            if ((bouton_s((Rectangle){card.x + 36, y, 470, 50}, "Valider ma réponse (-30s si juste, +15)", g_riddle_saisie.n > 0, STYLE_OR) || entree) && g_riddle_saisie.n > 0) {
                int ok = strategy_check_riddle_answer(g->pending_riddle_id, g_riddle_saisie.t);
                appliquer_reponse_defi(ok ? RESPONSE_SOLVE : RESPONSE_FAIL);
            }
            if (bouton_s((Rectangle){card.x + 534, y, 470, 50}, "Passer l’énigme (-60s, IA +5)", 1, STYLE_DANGER)) {
                appliquer_reponse_defi(RESPONSE_FAIL);
            }
        }
    } else {
        y += 6;
        if (bouton_s((Rectangle){card.x + 36, y, card.width - 72, 56}, strategy_trap_choice_label(trap, 0), 1, STYLE_OR)) {
            appliquer_reponse_defi(strategy_trap_response_for_choice(trap, 0));
        }
        y += 72;
        if (bouton_s((Rectangle){card.x + 36, y, card.width - 72, 56}, strategy_trap_choice_label(trap, 1), 1, STYLE_DANGER)) {
            appliquer_reponse_defi(strategy_trap_response_for_choice(trap, 1));
        }
    }
}

/* ====================================================================
   ARBRE DE DÉCISION DES SUSPECTS (préservé depuis l'ancien lab_arbre(), vrai code ai.c)
   ==================================================================== */
static struct { int init, s, q, lie, aveu; float pression; Game demo; char rep[480]; int cle; } T;

static void noeud(Rectangle r, const char *t, int actif, Color c)
{
    DrawRectangleRounded(r, 0.2f, 6, actif ? Fade(c, 0.28f) : (Color){14, 16, 32, 255});
    DrawRectangleRoundedLines(r, 0.2f, 6, actif ? c : (Color){60, 62, 84, 255});
    if (actif) lueur(r.x + r.width / 2, r.y + r.height / 2, r.width * 0.7f, c, 0.18f);
    para(F_UI_M, 18, t, r.x + 10, r.y + 8, r.width - 20, actif ? C_TEXTE : C_GRIS, 1.15f, -1);
}

static void vue_arbre_suspects(void)
{
    if (!T.init) { init_game(&T.demo, MEDIUM, 42); T.s = 0; T.q = 0; T.pression = 1; T.init = 1; T.cle = -1; }
    Game *g = &T.demo;
    Rectangle P = { 40, 146, 400, 484 };
    panneau_hud(P, C_OR, "DOSSIER D’ENTRAÎNEMENT (fictif)");
    txt(F_UI, 17, "Suspect", P.x + 20, P.y + 20, C_TEXTE_DOUX);
    for (int i = 0; i < NB_SUSPECTS; i++)
        if (pbtn((Rectangle){P.x + 20 + (float)i * 74, P.y + 44, 70, 34}, g->suspects[i].nom, T.s == i)) T.s = i;
    txt(F_UI, 17, "Question posée", P.x + 20, P.y + 92, C_TEXTE_DOUX);
    for (int i = 0; i < NB_QUESTIONS; i++)
        if (pbtn((Rectangle){P.x + 20, P.y + 116 + (float)i * 36, P.width - 40, 32}, texte_question(g, i), T.q == i)) T.q = i;
    curseur((Rectangle){P.x + 20, P.y + 328, 240, 18}, &T.pression, 0, 6, "Pression accumulée", "%.0f", C_ORANGE);
    T.pression = floorf(T.pression + 0.5f);
    interrupteur((Rectangle){P.x + 20, P.y + 362, 340, 26}, "Indice lié déjà découvert", &T.lie);
    interrupteur((Rectangle){P.x + 20, P.y + 394, 340, 26}, "A déjà avoué sur une autre question", &T.aveu);
    para(F_UI_M, 15, "Partie fictive isolée : aucun lien avec le coupable secret de votre enquête.", P.x + 20, P.y + 430, P.width - 40, C_GRIS, 1.15f, -1);

    g->suspects[T.s].pression = (int)T.pression;
    for (int k = 0; k < NB_QUESTIONS; k++) g->declaration[T.s][k] = DECL_AUCUNE;
    if (T.aveu) g->declaration[T.s][(T.q + 1) % NB_QUESTIONS] = DECL_AVEU;
    int cat = 0; for (int c = 0; c < 8; c++) if (ai_question_liee(c) == T.q) { cat = c; break; }
    g->indices[0].categorie = cat; g->indices[0].suspect_associe = T.s; g->indices[0].decouvert = T.lie;
    int cle = T.s * 1000 + T.q * 100 + (int)T.pression * 10 + T.lie * 2 + T.aveu;
    if (cle != T.cle) { Game tmp = *g; ai_repondre(&tmp, T.s, T.q, T.rep, sizeof T.rep); T.cle = cle; }
    int cache = ai_cache_quelque_chose(g, T.s, T.q), seuil = ai_seuil_effectif(g, T.s, T.q);
    Declaration d = ai_decider_declaration(g, T.s, T.q);

    Rectangle F = { 460, 146, 780, 484 };
    panneau_hud(F, C_NEON, "FLUX DE DÉCISION (calculé par le vrai code de ai.c)");
    char b[200];
    Rectangle n1 = { F.x + 250, F.y + 24, 280, 54 };
    noeud(n1, "Le suspect a-t-il quelque chose à cacher ?", 1, C_NEON);
    snprintf(b, sizeof b, "%s", cache ? "OUI" : "NON"); txt_c(F_UI, 21, b, n1.x + n1.width / 2, n1.y + n1.height + 4, cache ? C_ORANGE : C_VERT);
    DrawLineEx((Vector2){n1.x + 60, n1.y + n1.height}, (Vector2){F.x + 150, F.y + 120}, 2, cache ? Fade(C_GRIS, 0.5f) : C_VERT);
    DrawLineEx((Vector2){n1.x + 220, n1.y + n1.height}, (Vector2){F.x + 600, F.y + 120}, 2, cache ? C_ORANGE : Fade(C_GRIS, 0.5f));
    Rectangle nv = { F.x + 30, F.y + 120, 240, 68 };
    noeud(nv, "Il dit la vérité (et admet son mobile s’il en a un).", !cache, C_VERT);
    Rectangle n2 = { F.x + 480, F.y + 120, 270, 80 };
    snprintf(b, sizeof b, "Pression (%d) >= seuil (%d) ?", (int)T.pression, seuil); noeud(n2, b, cache, C_ORANGE);
    int craque = (int)T.pression >= seuil;
    DrawLineEx((Vector2){n2.x + 50, n2.y + n2.height}, (Vector2){F.x + 440, F.y + 244}, 2, cache && craque ? C_ROUGE : Fade(C_GRIS, 0.5f));
    DrawLineEx((Vector2){n2.x + 220, n2.y + n2.height}, (Vector2){F.x + 640, F.y + 244}, 2, cache && !craque ? C_ROUGE : Fade(C_GRIS, 0.5f));
    noeud((Rectangle){F.x + 320, F.y + 244, 200, 52}, "OUI : il avoue.", cache && craque, C_ROUGE);
    noeud((Rectangle){F.x + 550, F.y + 244, 200, 52}, "NON : il ment.", cache && !craque, C_ROUGE);
    int base = g->params.seuil_pression, pers = g->suspects[T.s].personnalite;
    snprintf(b, sizeof b, "Seuil = base %d  %s  %s  %s  = %d", base,
             pers == NERVEUX ? "- 1 (nerveux)" : (pers == INTELLIGENT ? "+ 1 (intelligent)" : "+ 0 (pers.)"),
             T.lie ? "- 1 (indice)" : "+ 0", T.aveu ? "- 1 (aveu)" : "+ 0", seuil);
    txt(F_UI_M, 17, b, F.x + 24, F.y + 314, C_TEXTE_DOUX);
    static const char *DN[] = {"?", "VÉRITÉ", "MENSONGE", "AVEU"};
    snprintf(b, sizeof b, "Déclaration retenue : %s", DN[d & 3]);
    txt(F_TITRE, 23, b, F.x + 24, F.y + 344, d == DECL_VERITE ? C_VERT : (d == DECL_AVEU ? C_ORANGE : C_ROUGE));
    DrawRectangle((int)F.x + 20, (int)F.y + 382, (int)F.width - 40, 88, (Color){6, 8, 20, 255});
    txt(F_HUD, 10, "RÉPONSE GÉNÉRÉE", F.x + 28, F.y + 386, C_NEON);
    para(F_LECTURE, 21, T.rep, F.x + 28, F.y + 404, F.width - 56, C_TEXTE, 1.2f, -1);
}

/* ====================================================================
   INSPECTEUR MINIMAX & ALPHA-BÊTA
   ==================================================================== */
static void vue_minimax(void)
{
    StrategyState pub;
    if (ui_partie_en_cours()) {
        game_sync_strategy(&ui.jeu);
        pub = ui.jeu.strategy;
    } else {
        strategy_init(&pub, 0, 0, STRATEGY_INITIAL_SECONDS, 0);
    }
    if (ui.strat_depth < 2 || ui.strat_depth > 6) ui.strat_depth = MINIMAX_DEFAULT_DEPTH;

    Rectangle L = { 40, 146, 440, 484 };
    panneau_hud(L, C_NEON, "ÉTAT PUBLIC DE L’AGENT (SANS SECRETS)");
    float y = L.y + 26;
    char b[200];
    snprintf(b, sizeof b, "Score Détective        : %d", pub.player_score); txt(F_MONO, 19, b, L.x + 22, y, C_TEXTE); y += 28;
    snprintf(b, sizeof b, "Score MNÉMOSYNE        : %d", pub.mnemosyne_score); txt(F_MONO, 19, b, L.x + 22, y, C_NEON2); y += 28;
    snprintf(b, sizeof b, "Temps restant          : %d s", pub.seconds_remaining); txt(F_MONO, 19, b, L.x + 22, y, C_OR_CLAIR); y += 28;
    snprintf(b, sizeof b, "Progression publique   : %d %%", pub.investigation_progress); txt(F_MONO, 19, b, L.x + 22, y, C_TEXTE); y += 28;
    snprintf(b, sizeof b, "Pièges détectés        : %d", pub.detected_traps); txt(F_MONO, 19, b, L.x + 22, y, C_VERT); y += 28;
    snprintf(b, sizeof b, "Fausses pistes suivies : %d", pub.accepted_false_leads); txt(F_MONO, 19, b, L.x + 22, y, C_ORANGE); y += 28;
    snprintf(b, sizeof b, "Défis échoués          : %d", pub.failed_challenges); txt(F_MONO, 19, b, L.x + 22, y, C_ROUGE); y += 28;
    snprintf(b, sizeof b, "Manches jouées         : %d / %d", pub.rounds_completed, STRATEGY_MAX_ROUNDS); txt(F_MONO, 19, b, L.x + 22, y, C_TEXTE); y += 34;

    separateur(L.x + 22, y, L.width - 44, C_NEON); y += 16;
    snprintf(b, sizeof b, "Utilité courante U(s) = %d", strategy_utility(&pub));
    txt(F_TITRE, 22, b, L.x + 22, y, C_NEON); y += 36;
    para(F_UI_M, 17, "Champs privés exclus de StrategyState :\ncoupable_id, Suspect.coupable, lieu_reel.", L.x + 22, y, L.width - 44, C_TEXTE_DOUX, 1.25f, -1); y += 54;

    float dval = (float)ui.strat_depth;
    if (curseur((Rectangle){L.x + 22, y + 18, 360, 18}, &dval, 2, 6, "Profondeur de recherche Minimax", "%.0f", C_NEON))
        ui.strat_depth = (int)(dval + 0.5f);
    y += 52;
    para(F_UI_M, 15, "Source : " "partie en cours (copie publique)." , L.x + 22, y, L.width - 44, C_GRIS, 1.2f, -1);

    Rectangle R = { 500, 146, 740, 484 };
    panneau_hud(R, C_NEON2, "COMPARAISON MINIMAX PUR vs ALPHA-BÊTA");
    StrategyAction best_mm, best_ab;
    int val_mm = 0, val_ab = 0;
    MinimaxStats st_mm, st_ab;
    int ok = !strategy_is_terminal(&pub) && pub.turn == STRATEGY_TURN_MNEMOSYNE &&
             minimax_choose_action(&pub, ui.strat_depth, 0, &best_mm, &val_mm, &st_mm) &&
             minimax_choose_action(&pub, ui.strat_depth, 1, &best_ab, &val_ab, &st_ab);
    if (!ok) {
        para(F_LECTURE, 24, "Le sous-jeu stratégique est actuellement terminé (3 manches jouées ou temps écoulé).", R.x + 30, R.y + 60, R.width - 60, C_TEXTE_DOUX, 1.3f, -1);
        return;
    }

    /* deux colonnes */
    Rectangle c1 = { R.x + 26, R.y + 32, 330, 196 };
    Rectangle c2 = { R.x + 384, R.y + 32, 330, 196 };
    panneau_hud(c1, C_ORANGE, "MINIMAX PUR");
    panneau_hud(c2, C_NEON, "ALPHA-BÊTA");
    txt(F_UI, 20, strategy_trap_name((StrategyTrap)best_mm.id), c1.x + 18, c1.y + 30, C_OR_CLAIR);
    snprintf(b, sizeof b, "Valeur U : %d", val_mm); txt(F_MONO, 19, b, c1.x + 18, c1.y + 64, C_TEXTE);
    snprintf(b, sizeof b, "Nœuds    : %llu", (unsigned long long)st_mm.nodes_visited); txt(F_MONO, 19, b, c1.x + 18, c1.y + 96, C_TEXTE);
    snprintf(b, sizeof b, "Feuilles : %llu", (unsigned long long)st_mm.leaves_evaluated); txt(F_MONO, 19, b, c1.x + 18, c1.y + 128, C_TEXTE);
    txt(F_MONO, 19, "Coupures : 0", c1.x + 18, c1.y + 160, C_GRIS);

    txt(F_UI, 20, strategy_trap_name((StrategyTrap)best_ab.id), c2.x + 18, c2.y + 30, C_NEON);
    snprintf(b, sizeof b, "Valeur U : %d", val_ab); txt(F_MONO, 19, b, c2.x + 18, c2.y + 64, C_TEXTE);
    snprintf(b, sizeof b, "Nœuds    : %llu", (unsigned long long)st_ab.nodes_visited); txt(F_MONO, 19, b, c2.x + 18, c2.y + 96, C_VERT);
    snprintf(b, sizeof b, "Feuilles : %llu", (unsigned long long)st_ab.leaves_evaluated); txt(F_MONO, 19, b, c2.x + 18, c2.y + 128, C_TEXTE);
    snprintf(b, sizeof b, "Coupures : %llu", (unsigned long long)st_ab.cutoffs); txt(F_MONO, 19, b, c2.x + 18, c2.y + 160, C_NEON);

    double red = st_mm.nodes_visited > 0
        ? 100.0 * (double)(st_mm.nodes_visited - st_ab.nodes_visited) / (double)st_mm.nodes_visited : 0.0;
    float ry = R.y + 252;
    snprintf(b, sizeof b, "Réduction de nœuds par Alpha-Bêta : %.1f %%  (même décision optimale : %s)",
             red, (val_mm == val_ab && best_mm.id == best_ab.id) ? "OUI" : "NON");
    txt(F_UI, 20, b, R.x + 26, ry, C_VERT); ry += 32;
    barre((Rectangle){R.x + 26, ry, R.width - 52, 18},
          st_mm.nodes_visited > 0 ? (float)st_ab.nodes_visited / (float)st_mm.nodes_visited : 0.0f, C_NEON);
    ry += 34;

    /* liste des 4 pièges et leur disponibilité */
    txt(F_HUD, 12, "ACTIONS LÉGALES (MAX 1 USAGE PAR TYPE, 3 MANCHES MAX)", R.x + 26, ry, C_OR); ry += 22;
    for (int t = 0; t < TRAP_COUNT; t++) {
        int used = (pub.used_traps_mask & (1u << (unsigned)t)) != 0u;
        int picked = !used && best_ab.id == t;
        Rectangle tr = { R.x + 26 + (float)(t % 2) * 350, ry + (float)(t / 2) * 58, 336, 48 };
        DrawRectangleRec(tr, picked ? Fade(C_NEON, 0.22f) : (used ? (Color){26, 24, 34, 255} : Fade(C_OR, 0.08f)));
        DrawRectangleLinesEx(tr, 1, picked ? C_NEON : (used ? C_GRIS : C_OR_SOMBRE));
        txt(F_UI, 19, strategy_trap_name((StrategyTrap)t), tr.x + 14, tr.y + 12, used ? C_GRIS : (picked ? C_NEON : C_TEXTE));
        txt_d(F_HUD, 11, used ? "UTILISÉ" : (picked ? "CHOIX OPTIMAL" : "DISPONIBLE"), tr.x + tr.width - 12, tr.y + 18, used ? C_GRIS : (picked ? C_NEON : C_OR));
    }
}

void ecran_strategie(void)
{
    fond_ecran(FOND_NEURAL);
    titre_ecran("IA Stratégique");
    const char *tabs[] = { "Minimax & Alpha-Bêta", "Arbre de décision (ai.c)" };
    ui.strat_tab = onglets((Rectangle){40, 88, 760, 40}, tabs, 2, ui.strat_tab, STYLE_NEON);
    if (ui.strat_tab == 0) vue_minimax();
    else vue_arbre_suspects();
    bouton_retour(ui_partie_en_cours() ? E_CARTE : E_MENU);
}
