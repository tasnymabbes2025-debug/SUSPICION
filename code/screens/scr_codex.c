/* scr_codex.c - apprentissage : Codex de l'IA (Chapitres I-IV), hub des défis,
   quiz corrigés et scénarios de décision. */

#include <math.h>
#include <stdio.h>
#include <string.h>
#include "ui.h"

static float local_rnd(unsigned *s)
{
    *s = (*s) * 1664525u + 1013904223u;
    return (float)((*s) >> 8) / 16777216.0f;
}

static void ouvrir_vue_ia(int vue)
{
    if (vue == VUE_STRATEGIE) { ui.strat_tab = 0; aller(E_STRATEGIE); }
    else if (vue == VUE_ARBRE) { ui.strat_tab = 1; aller(E_STRATEGIE); }
    else if (vue == VUE_ANALYSE) {
        if (ui_partie_en_cours()) aller(E_ANALYSE);
        else { ui.strat_tab = 1; aller(E_STRATEGIE); }
    } else if (vue == VUE_MNEMO) aller(E_MNEMO);
}

/* ====================================================================
   CODEX
   ==================================================================== */
void carte_fiche_codex(int vue)
{
    for (int i = 0; i < CODEX_NB_FICHES; i++)
        if (CODEX_FICHES[i].vue == vue) { ui.codex_cat = CODEX_FICHES[i].cat; ui.codex_fiche = i; aller(E_CODEX); return; }
}

void ecran_codex(void)
{
    fond_ecran(FOND_NEURAL);
    titre_ecran("Codex de l’IA");
    static float scroll_l = 0, scroll_t = 0;
    static int fiche_prec = -1;
    ui.codex_cat = ui.codex_cat < 0 ? 0 : ui.codex_cat % NB_CATEGORIES_CODEX;
    int cat_av = ui.codex_cat;
    ui.codex_cat = onglets((Rectangle){40, 88, 1200, 40}, CODEX_CAT_COURT, NB_CATEGORIES_CODEX, ui.codex_cat, STYLE_NEON);
    if (ui.codex_cat != cat_av) { ui.codex_fiche = -1; scroll_l = 0; }

    Rectangle L = { 40, 142, 370, 480 }, R = { 430, 142, 810, 480 };
    panneau_hud(L, C_NEON, CODEX_CATEGORIES[ui.codex_cat]);
    Rectangle zl = { L.x + 10, L.y + 18, L.width - 28, L.height - 30 };
    BeginScissorMode((int)zl.x, (int)zl.y, (int)zl.width, (int)zl.height);
    int n = 0;
    for (int i = 0; i < CODEX_NB_FICHES; i++) {
        if (CODEX_FICHES[i].cat != ui.codex_cat) continue;
        Rectangle r = { zl.x, zl.y + (float)n * 50 - scroll_l, zl.width, 46 };
        float h = hov_anim(r, 1);
        int sel = ui.codex_fiche == i;
        DrawRectangleRec(r, sel ? Fade(C_NEON, 0.2f) : Fade(C_NEON, 0.06f * h));
        if (sel) DrawRectangle((int)r.x, (int)r.y, 3, 46, C_NEON);
        int taille = 20; while (txt_w(F_UI, taille, CODEX_FICHES[i].titre) > r.width - 48 && taille > 13) taille--;
        txt(F_UI, taille, CODEX_FICHES[i].titre, r.x + 14, r.y + 12, sel ? C_TEXTE : C_TEXTE_DOUX);
        if (CODEX_FICHES[i].vue >= 0) DrawPoly((Vector2){r.x + r.width - 14, r.y + 23}, 3, 6, 0, C_NEON2);
        if (survol(r) && clic()) { ui.codex_fiche = i; scroll_t = 0; son(SND_CLIC); }
        n++;
    }
    EndScissorMode();
    defilement(zl, &scroll_l, (float)n * 50);
    if (ui.codex_fiche >= 0 && CODEX_FICHES[ui.codex_fiche].cat != ui.codex_cat) ui.codex_fiche = -1;
    if (fiche_prec != ui.codex_fiche) { scroll_t = 0; fiche_prec = ui.codex_fiche; }

    panneau_hud(R, C_NEON, "FICHE");
    Rectangle z = { R.x + 28, R.y + 24, R.width - 60, R.height - 40 };
    if (ui.codex_fiche < 0) {
        para(F_LECTURE, 27, "Choisissez une fiche du cours Fondements de l’IA. Les fiches marquées d’un triangle violet renvoient directement vers le module interactif correspondant (IA Stratégique, Arbre de décision, Analyse experte ou Terminal).", z.x, z.y + 20, z.width, C_TEXTE_DOUX, 1.3f, -1);
    } else {
        const Fiche *f = &CODEX_FICHES[ui.codex_fiche];
        BeginScissorMode((int)z.x, (int)z.y, (int)z.width, (int)z.height - 54);
        float y = z.y - scroll_t;
        txt(F_TITRE, 30, f->titre, z.x, y, C_OR_CLAIR); y += 48;
        y += para(F_LECTURE, 25, f->accroche, z.x, y, z.width, C_NEON, 1.25f, -1) + 10;
        separateur(z.x, y, z.width, C_NEON); y += 16;
        y += para(F_LECTURE, 24, f->texte, z.x, y, z.width - 6, C_TEXTE, 1.33f, -1) + 16;
        float hr = para_h(F_UI, 21, f->retenir, z.width - 40, 1.25f) + 30;
        DrawRectangleRec((Rectangle){z.x, y, z.width - 6, hr}, Fade(C_OR, 0.12f));
        DrawRectangleLinesEx((Rectangle){z.x, y, z.width - 6, hr}, 1, C_OR);
        txt(F_HUD, 11, "À RETENIR", z.x + 14, y + 7, C_OR);
        para(F_UI, 21, f->retenir, z.x + 14, y + 24, z.width - 40, C_OR_CLAIR, 1.25f, -1);
        y += hr + 10;
        EndScissorMode();
        defilement((Rectangle){z.x, z.y, z.width, z.height - 54}, &scroll_t, y - (z.y - scroll_t));
        if (f->vue >= 0 && bouton_s((Rectangle){z.x, z.y + z.height - 46, z.width - 6, 44}, TextFormat("Ouvrir : %s", VUE_IA_NOMS[f->vue]), 1, STYLE_NEON)) {
            ouvrir_vue_ia(f->vue);
        }
    }
    bouton_retour(E_MENU);
}

/* ====================================================================
   HUB DÉFIS
   ==================================================================== */
void ecran_defis(void)
{
    fond_ecran(FOND_NEURAL);
    titre_ecran("Défis, Quiz & Scénarios");
    const Profil *p = &ui.profil;
    int defis = 0, quiz = 0, scen = 0, chif = 0;
    for (int i = 0; i < NB_DEFIS; i++) defis += (p->defis >> i) & 1;
    for (int i = 0; i < 4; i++) quiz += p->quiz_best[i];
    for (int i = 0; i < SCENARIOS_NB; i++) scen += (p->scenarios >> i) & 1;
    for (int i = 0; i < LORE_NB_DOCS; i++) chif += (p->chiffres >> i) & 1;
    struct { const char *t, *d; int e; char s[64]; } C[3];
    C[0].t = "Quiz du cours IA"; C[0].d = "32 questions corrigées en 4 sections (Agents, Problèmes, Minimax/Alpha-Bêta, Systèmes experts & éthique)."; C[0].e = E_QUIZ;
    snprintf(C[0].s, sizeof C[0].s, "Cumul des meilleurs scores : %d / 32", quiz);
    C[1].t = "Scénarios de décision"; C[1].d = "Un système à règles recommande, vous décidez. Médecine, emploi, vie privée, justice, enquête…"; C[1].e = E_SCENARIOS;
    snprintf(C[1].s, sizeof C[1].s, "Scénarios résolus : %d / %d", scen, SCENARIOS_NB);
    C[2].t = "IA Stratégique"; C[2].d = "Inspectez Minimax, l’élagage Alpha-Bêta (nœuds, feuilles, coupures) et le vrai arbre de décision des suspects."; C[2].e = E_STRATEGIE;
    snprintf(C[2].s, sizeof C[2].s, "Défis d’enquête relevés : %d / %d", defis, NB_DEFIS);
    for (int i = 0; i < 3; i++) {
        Rectangle r = { 60 + (float)i * 394, 110, 370, 360 };
        float h = hov_anim(r, 1);
        panneau_hud(r, i == 2 ? C_NEON2 : C_NEON, NULL);
        lueur(r.x + r.width / 2, r.y + r.height / 2, 220, C_NEON, 0.12f * h);
        float cx = r.x + r.width / 2, cy = r.y + 86;
        if (i == 0) { txt_c(F_LOGO, 80, "?", cx, cy - 46, C_NEON); }
        else if (i == 1) { DrawLineEx((Vector2){cx - 50, cy + 20}, (Vector2){cx, cy - 20}, 3, C_NEON); DrawLineEx((Vector2){cx, cy - 20}, (Vector2){cx + 50, cy + 20}, 3, C_NEON); DrawCircle((int)cx - 50, (int)cy + 20, 10, C_NEON); DrawCircle((int)cx + 50, (int)cy + 20, 10, C_NEON2); DrawCircle((int)cx, (int)cy - 20, 12, C_OR); }
        else { for (int k = 0; k < 3; k++) DrawCircleLines((int)cx, (int)cy, 20.0f + (float)k * 16, Fade(C_NEON2, 0.9f - (float)k * 0.25f)); DrawCircle((int)cx, (int)cy, 8, C_NEON2); }
        txt_c(F_TITRE, 27, C[i].t, cx, r.y + 150, C_TEXTE);
        para(F_UI_M, 20, C[i].d, r.x + 26, r.y + 196, r.width - 52, C_TEXTE_DOUX, 1.25f, -1);
        txt_c(F_UI, 20, C[i].s, cx, r.y + 292, C_OR_CLAIR);
        if (bouton_s((Rectangle){r.x + 50, r.y + 312, r.width - 100, 40}, i == 2 ? "Inspecter Minimax" : "Commencer", 1, STYLE_NEON)) aller(C[i].e);
    }
    static const char *D[NB_DEFIS] = {
        "Vérifier une fausse piste ou comparer une contradiction face à MNÉMOSYNE",
        "Résoudre une énigme stratégique par réponse exacte saisie",
        "Détecter une contradiction via le système expert pendant une enquête",
        "Remporter une enquête compétitive (score > MNÉMOSYNE, temps > 0)",
        "Consulter la trace de chaînage avant/arrière du moteur expert",
        "Déchiffrer un message secret dans les Archives" };
    Rectangle l = { 60, 488, 1158, 138 };
    panneau_hud(l, C_OR, "LISTE DES DÉFIS");
    for (int i = 0; i < NB_DEFIS; i++) {
        float x = l.x + 18 + (float)(i % 2) * 570, y = l.y + 20 + (float)(i / 2) * 36;
        int ok = (p->defis >> i) & 1;
        DrawCircle((int)x + 8, (int)y + 12, 8, ok ? C_VERT : (Color){40, 40, 56, 255});
        if (ok) { DrawLineEx((Vector2){x + 3, y + 12}, (Vector2){x + 7, y + 16}, 2.5f, C_VIDE); DrawLineEx((Vector2){x + 7, y + 16}, (Vector2){x + 14, y + 7}, 2.5f, C_VIDE); }
        int taille = 18; while (txt_w(F_UI_M, taille, D[i]) > 520 && taille > 12) taille--;
        txt(F_UI_M, taille, D[i], x + 26, y + 2, ok ? C_TEXTE : C_TEXTE_DOUX);
    }
    char b[80]; snprintf(b, sizeof b, "Messages déchiffrés : %d / 3", chif); txt_d(F_UI_M, 17, b, l.x + l.width - 16, l.y + l.height - 24, C_NEON2);
    bouton_retour(E_MENU);
}

/* ====================================================================
   QUIZ
   ==================================================================== */
static struct {
    int etat;                 /* 0 choix, 1 question, 2 fin */
    int section;              /* 0..3, 4 = mixte */
    int ordre[8], perm[8][4];
    int q, bonnes, reponse;   /* reponse : -1 pas encore */
    int gain;
} Q;

static void quiz_demarrer(int section)
{
    unsigned s = (unsigned)(GetTime() * 1000.0) + 7u;
    int pool[QUIZ_NB], np = 0;
    for (int i = 0; i < QUIZ_NB; i++) if (section == 4 || QUIZ_QUESTIONS[i].cat == section) pool[np++] = i;
    for (int i = np - 1; i > 0; i--) { int j = (int)(local_rnd(&s) * (float)(i + 1)) % (i + 1); int t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    Q.section = section; Q.q = 0; Q.bonnes = 0; Q.reponse = -1; Q.etat = 1; Q.gain = 0;
    for (int i = 0; i < 8; i++) {
        Q.ordre[i] = pool[i % np];
        int p[4] = {0, 1, 2, 3};
        for (int k = 3; k > 0; k--) { int j = (int)(local_rnd(&s) * (float)(k + 1)) % (k + 1); int t = p[k]; p[k] = p[j]; p[j] = t; }
        memcpy(Q.perm[i], p, sizeof p);
    }
}

void ecran_quiz(void)
{
    fond_ecran(FOND_NEURAL);
    titre_ecran("Quiz de l’IA");
    if (Q.etat == 0) {
        txt_c(F_LECTURE, 28, "Choisissez une section. 8 questions, correction et explication après chaque réponse.", 640, 110, C_TEXTE);
        for (int i = 0; i < 5; i++) {
            Rectangle r = { 120 + (float)(i % 3) * 360, 170 + (float)(i / 3) * 180, 330, 150 };
            panneau_hud(r, i == 4 ? C_NEON2 : C_NEON, NULL);
            float h = hov_anim(r, 1);
            lueur(r.x + r.width / 2, r.y + r.height / 2, 180, C_NEON, 0.12f * h);
            txt_c(F_TITRE, 26, i == 4 ? "Mixte" : CODEX_CAT_COURT[i], r.x + r.width / 2, r.y + 30, C_TEXTE);
            if (i < 4) { char b[64]; snprintf(b, sizeof b, "Meilleur score : %d / 8", ui.profil.quiz_best[i]); txt_c(F_UI, 20, b, r.x + r.width / 2, r.y + 82, C_OR_CLAIR); }
            else txt_c(F_UI_M, 18, "Questions tirées de toutes les sections (sans fragments)", r.x + r.width / 2, r.y + 82, C_TEXTE_DOUX);
            if (survol(r) && clic()) quiz_demarrer(i);
        }
        bouton_retour(E_DEFIS);
        return;
    }
    if (Q.etat == 2) {
        char b[96];
        Rectangle r = { 300, 140, 680, 380 };
        cadre_or(r, (Color){14, 12, 26, 245}, C_OR, 0.6f);
        txt_c(F_TITRE, 34, "Quiz terminé", 640, 170, C_OR_CLAIR);
        snprintf(b, sizeof b, "%d / 8", Q.bonnes);
        txt_lueur(F_LOGO, 80, b, 640, 230, C_NEON, C_NEON);
        const char *m = Q.bonnes >= 7 ? "Excellent : vous maîtrisez les fondements de l’IA du cours." : (Q.bonnes >= 5 ? "Solide. Quelques notions à revoir dans le Codex." : "Un bon début. Le Codex et l’écran IA Stratégique vous attendent.");
        txt_c(F_LECTURE, 25, m, 640, 340, C_TEXTE);
        if (Q.gain > 0) { snprintf(b, sizeof b, "+%d fragments (nouveau meilleur score)", Q.gain); txt_c(F_UI, 22, b, 640, 380, C_OR_CLAIR); }
        if (bouton((Rectangle){340, 450, 190, 50}, "Rejouer", 1)) quiz_demarrer(Q.section);
        if (bouton_s((Rectangle){545, 450, 190, 50}, "Sections", 1, STYLE_NEON)) Q.etat = 0;
        if (bouton((Rectangle){750, 450, 190, 50}, "Menu défis", 1)) { Q.etat = 0; aller(E_DEFIS); }
        return;
    }
    const QuizQuestion *qq = &QUIZ_QUESTIONS[Q.ordre[Q.q]];
    char b[64]; snprintf(b, sizeof b, "Question %d / 8", Q.q + 1);
    txt(F_UI, 17, b, 80, 100, C_NEON);
    barre((Rectangle){80, 124, 1120, 6}, (float)Q.q / 8.0f, C_NEON);
    Rectangle qr = { 80, 146, 1120, 120 };
    panneau_hud(qr, C_NEON, Q.section == 4 ? CODEX_CAT_COURT[qq->cat] : "QUESTION");
    para(F_LECTURE, 29, qq->question, qr.x + 26, qr.y + 22, qr.width - 52, C_TEXTE, 1.3f, -1);
    for (int i = 0; i < 4; i++) {
        int idx = Q.perm[Q.q][i];
        Rectangle r = { 80 + (float)(i % 2) * 566, 288 + (float)(i / 2) * 82, 554, 70 };
        int bonne = idx == qq->bonne;
        int style = STYLE_NEON;
        if (Q.reponse >= 0) style = bonne ? STYLE_OR : (idx == Q.reponse ? STYLE_DANGER : STYLE_NEON);
        if (bouton_s(r, qq->choix[idx], Q.reponse < 0, style) && Q.reponse < 0) {
            Q.reponse = idx;
            if (bonne) { Q.bonnes++; son(SND_OK); } else son(SND_ERREUR);
        }
        if (Q.reponse >= 0 && bonne) { DrawRectangleLinesEx(r, 3, C_VERT); }
    }
    if (Q.reponse >= 0) {
        Rectangle ex = { 80, 466, 1120, 130 };
        int bon = Q.reponse == qq->bonne;
        panneau_hud(ex, bon ? C_VERT : C_ROUGE, bon ? "BONNE RÉPONSE" : "PAS TOUT À FAIT");
        para(F_UI_M, 22, qq->explication, ex.x + 24, ex.y + 24, ex.width - 250, C_TEXTE, 1.3f, -1);
        if (bouton_s((Rectangle){ex.x + ex.width - 200, ex.y + 40, 176, 50}, Q.q == 7 ? "Résultat" : "Suivant", 1, STYLE_NEON)) {
            if (Q.q == 7) {
                Q.etat = 2; Q.gain = 0;
                if (Q.section < 4) { Q.gain = profil_enregistrer_quiz(&ui.profil, Q.section, Q.bonnes); ui_xp(Q.gain, "quiz"); }
            } else { Q.q++; Q.reponse = -1; }
        }
    }
    if (bouton((Rectangle){24, 652, 160, 48}, "Abandonner", 1)) { Q.etat = 0; }
}

/* ====================================================================
   SCÉNARIOS DE DÉCISION
   ==================================================================== */
static int g_sc = -1, g_choix = -1, g_perm[3];

void ecran_scenarios(void)
{
    fond_ecran(FOND_NEURAL);
    titre_ecran("Scénarios de décision");
    Rectangle L = { 40, 98, 340, 520 };
    panneau_hud(L, C_NEON, "DOSSIERS");
    for (int i = 0; i < SCENARIOS_NB; i++) {
        Rectangle r = { L.x + 12, L.y + 20 + (float)i * 82, L.width - 24, 76 };
        float h = hov_anim(r, 1);
        DrawRectangleRec(r, g_sc == i ? Fade(C_NEON, 0.2f) : Fade(C_NEON, 0.06f * h));
        txt(F_HUD, 11, SCENARIOS[i].domaine, r.x + 10, r.y + 6, C_NEON2);
        txt(F_UI, 21, SCENARIOS[i].titre, r.x + 10, r.y + 24, C_TEXTE);
        if ((ui.profil.scenarios >> i) & 1) {
            char b[32]; snprintf(b, sizeof b, "Jugement : %d / 2", ui.profil.scen_pts[i]);
            txt(F_UI_M, 16, b, r.x + 10, r.y + 50, C_VERT);
        } else txt(F_UI_M, 16, "à résoudre", r.x + 10, r.y + 50, C_GRIS);
        if (survol(r) && clic()) {
            g_sc = i; g_choix = -1; son(SND_CLIC);
            unsigned s = (unsigned)(GetTime() * 1000.0) + (unsigned)i * 31u;
            int p[3] = {0, 1, 2};
            for (int k = 2; k > 0; k--) { int j = (int)(local_rnd(&s) * (float)(k + 1)) % (k + 1); int t = p[k]; p[k] = p[j]; p[j] = t; }
            memcpy(g_perm, p, sizeof p);
        }
    }
    Rectangle R = { 400, 98, 840, 520 };
    panneau_hud(R, C_NEON, "SITUATION");
    if (g_sc < 0) {
        para(F_LECTURE, 27, "Dans chaque dossier, un système à règles vous fait une recommandation. À vous de juger : la suivre, la vérifier, ou l’écarter ?", R.x + 30, R.y + 40, R.width - 60, C_TEXTE_DOUX, 1.3f, -1);
    } else {
        const Scenario *S = &SCENARIOS[g_sc];
        txt(F_TITRE, 28, S->titre, R.x + 26, R.y + 20, C_OR_CLAIR);
        float y = R.y + 62;
        y += para(F_LECTURE, 22, S->contexte, R.x + 26, y, R.width - 52, C_TEXTE, 1.28f, -1) + 8;
        Rectangle av = { R.x + 26, y, R.width - 52, 62 };
        DrawRectangleRec(av, Fade(C_NEON, 0.1f)); DrawRectangleLinesEx(av, 1, C_NEON);
        txt(F_HUD, 11, "AVIS DU SYSTÈME", av.x + 10, av.y + 5, C_NEON);
        para(F_UI_M, 18, S->avis_ia, av.x + 10, av.y + 22, av.width - 180, C_TEXTE, 1.15f, -1);
        char b[40]; snprintf(b, sizeof b, "confiance %d %%", S->confiance);
        txt_d(F_UI, 17, b, av.x + av.width - 10, av.y + 8, C_NEON);
        barre((Rectangle){av.x + av.width - 160, av.y + 32, 150, 10}, (float)S->confiance / 100.0f, C_NEON);
        y += 76;
        if (g_choix < 0) {
            for (int i = 0; i < 3; i++) {
                const ChoixScenario *c = &S->choix[g_perm[i]];
                if (bouton_s((Rectangle){R.x + 26, y + (float)i * 54, R.width - 52, 48}, c->texte, 1, STYLE_OR)) {
                    g_choix = g_perm[i];
                    int gain = profil_enregistrer_scenario(&ui.profil, g_sc, c->points);
                    ui_xp(gain, "scénario résolu"); ui_sauver();
                    if (c->points == 2) son(SND_OK); else if (c->points == 0) son(SND_ERREUR);
                }
            }
        } else {
            const ChoixScenario *c = &S->choix[g_choix];
            txt(F_UI, 21, c->texte, R.x + 26, y, C_OR_CLAIR); y += 34;
            para(F_LECTURE, 22, c->consequence, R.x + 26, y, R.width - 52, C_TEXTE, 1.28f, -1);
            snprintf(b, sizeof b, "Jugement : %d / 2", c->points);
            txt(F_TITRE, 24, b, R.x + 26, R.y + R.height - 54, c->points == 2 ? C_VERT : (c->points == 1 ? C_ORANGE : C_ROUGE));
            if (bouton_s((Rectangle){R.x + R.width - 226, R.y + R.height - 62, 200, 46}, "Autre dossier", 1, STYLE_NEON)) g_sc = -1;
        }
    }
    bouton_retour(E_DEFIS);
}
