/* scr_lore.c - narration : dossier illustré, archives classifiées (avec puzzles de
   déchiffrement), terminal de dialogue avec MNÉMOSYNE. */

#include <math.h>
#include <stdio.h>
#include <string.h>
#include "ui.h"

static void cadenas(float x, float y, float s, Color c)
{
    DrawRectangleRounded((Rectangle){x - 16 * s, y, 32 * s, 24 * s}, 0.2f, 4, c);
    DrawRing((Vector2){x, y}, 9 * s, 12 * s, 180, 360, 14, c);
}

/* ====================================================================
   HISTOIRE (briefing)
   ==================================================================== */
void ecran_histoire(void)
{
    fond_ecran(FOND_MANOIR);
    titre_ecran("L’Histoire");
    const PageBriefing *p = &LORE_BRIEFING[ui.page];
    int derniere = ui.page == LORE_NB_BRIEFING - 1;
    Rectangle parch = { 70, 92, 1140, 500 };
    parchemin(parch);
    /* photo scotchée */
    Rectangle ph = { 112, 134, 400, 330 };
    DrawRectangleRec((Rectangle){ph.x - 12, ph.y - 12, ph.width + 24, ph.height + 24}, (Color){236, 228, 208, 255});
    art_scene(p->scene, ph);
    DrawRectangle((int)ph.x - 22, (int)ph.y - 10, 60, 18, Fade((Color){220, 205, 150, 255}, 0.8f));
    char b[64]; snprintf(b, sizeof b, "Pièce %d / %d", ui.page + 1, LORE_NB_BRIEFING);
    txt_c(F_LECTURE, 20, b, ph.x + ph.width / 2, ph.y + ph.height + 22, (Color){100, 70, 44, 255});

    txt(F_TITRE, 34, p->titre, 556, 128, C_ENCRE);
    DrawLineEx((Vector2){556, 176}, (Vector2){1170, 176}, 1.5f, Fade(C_ENCRE, 0.6f));
    ui.page_t += dt_frame() * 62.0f;
    int total = utf8_len(p->texte);
    if (survol(parch) && clic() && (int)ui.page_t < total) ui.page_t = (float)total;
    para(F_LECTURE, 28, p->texte, 556, 196, 614, C_ENCRE, 1.3f, (int)ui.page_t);

    /* navigation */
    int fini = (int)ui.page_t >= total;
    if (bouton((Rectangle){330, 606, 170, 46}, "Précédent", ui.page > 0)) { ui.page--; ui.page_t = 0; }
    for (int i = 0; i < LORE_NB_BRIEFING; i++) {
        Rectangle d = { 560 + (float)i * 28, 622, 14, 14 };
        DrawCircleV((Vector2){d.x + 7, d.y + 7}, i == ui.page ? 6.0f : 4.0f, i == ui.page ? C_OR_CLAIR : C_OR_SOMBRE);
        if (survol((Rectangle){d.x - 6, d.y - 6, 26, 26}) && clic()) { ui.page = i; ui.page_t = 0; }
    }
    int space = IsKeyPressed(KEY_SPACE) || IsKeyPressed(KEY_RIGHT) || IsKeyPressed(KEY_ENTER);
    if (!derniere) {
        if (bouton((Rectangle){780, 606, 170, 46}, "Suivant", 1) || (space && fini)) { ui.page++; ui.page_t = 0; }
        else if (space && !fini) ui.page_t = (float)total;
    } else {
        if (bouton_s((Rectangle){720, 606, 290, 46}, ui.depuis_menu ? "Retour au menu" : "Commencer l’enquête", 1, STYLE_OR) || (space && fini))
            aller(ui.depuis_menu ? E_MENU : E_CARTE);
    }
    if (IsKeyPressed(KEY_LEFT) && ui.page > 0) { ui.page--; ui.page_t = 0; }
    if (ui.depuis_menu) bouton_retour(E_MENU);
    else if (bouton((Rectangle){24, 652, 160, 48}, "Passer", 1)) aller(E_CARTE);
}

/* ====================================================================
   ARCHIVES
   ==================================================================== */
static char  g_chiffre[700];
static int   g_doc_chiffre = -1;
static int   g_param = 0;                 /* décalage ou nombre de rails choisi */
static Saisie g_cle;

static void preparer_chiffre(int d)
{
    const Document *D = &LORE_DOCS[d];
    g_doc_chiffre = d; g_cle.t[0] = '\0'; g_cle.n = 0;
    g_param = D->chiffre == CHIFFRE_RAIL ? 2 : 0;
    if (D->chiffre == CHIFFRE_CESAR) crypto_cesar(D->texte, D->parametre, g_chiffre, sizeof g_chiffre);
    else if (D->chiffre == CHIFFRE_RAIL) crypto_rail_chiffrer(D->texte, D->parametre, g_chiffre, sizeof g_chiffre);
    else crypto_vigenere(D->texte, D->cle, 1, g_chiffre, sizeof g_chiffre);
}

static void puzzle(int d, Rectangle z)
{
    const Document *D = &LORE_DOCS[d];
    if (g_doc_chiffre != d) preparer_chiffre(d);
    char essai[700];
    txt(F_HUD, 13, "MESSAGE CHIFFRÉ INTERCEPTÉ", z.x, z.y, C_NEON2);
    Rectangle bc = { z.x, z.y + 22, z.width, 92 };
    DrawRectangleRec(bc, (Color){6, 8, 20, 255}); DrawRectangleLinesEx(bc, 1, C_NEON2);
    para(F_MONO, 19, g_chiffre, bc.x + 12, bc.y + 8, bc.width - 24, C_NEON2, 1.2f, -1);

    float y = bc.y + bc.height + 14;
    if (D->chiffre == CHIFFRE_CESAR) {
        float v = (float)g_param;
        if (curseur((Rectangle){z.x, y + 18, 360, 18}, &v, 0, 25, "Décalage appliqué pour déchiffrer", "%.0f", C_NEON)) g_param = (int)(v + 0.5f);
        crypto_cesar(g_chiffre, -g_param, essai, sizeof essai);
    } else if (D->chiffre == CHIFFRE_RAIL) {
        float v = (float)g_param;
        if (curseur((Rectangle){z.x, y + 18, 360, 18}, &v, 2, 8, "Nombre de rails", "%.0f", C_NEON)) g_param = (int)(v + 0.5f);
        crypto_rail_dechiffrer(g_chiffre, g_param, essai, sizeof essai);
    } else {
        txt(F_UI, 18, "Clé de déchiffrement (lettres)", z.x, y - 2, C_TEXTE_DOUX);
        saisie_maj(&g_cle);
        saisie_dessin((Rectangle){z.x, y + 24, 360, 40}, &g_cle, "ex. un nom de code…", 1);
        crypto_vigenere(g_chiffre, g_cle.t, -1, essai, sizeof essai);
    }
    y += 66;
    txt(F_HUD, 13, "RÉSULTAT DU DÉCHIFFREMENT", z.x, y, C_NEON);
    Rectangle br = { z.x, y + 20, z.width, 80 };
    DrawRectangleRec(br, (Color){6, 8, 20, 255}); DrawRectangleLinesEx(br, 1, C_NEON);
    para(F_MONO, 19, essai, br.x + 12, br.y + 8, br.width - 24, C_TEXTE, 1.2f, -1);
    int ic = crypto_indice_coincidence(essai);
    char b[140];
    snprintf(b, sizeof b, "Indice de coïncidence : %.3f  (français : environ 0,075 ; hasard : environ 0,038)", (double)ic / 1000.0);
    float yh = br.y + br.height + 6;
    if (D->chiffre == CHIFFRE_VIGENERE) { txt(F_UI_M, 16, b, z.x, yh, ic > 60 ? C_VERT : C_TEXTE_DOUX); yh += 22; }
    para(F_UI_M, 16, D->indice, z.x, yh, z.width, C_OR, 1.15f, -1);
    if (strcmp(essai, D->texte) == 0) {
        int gain = profil_valider_chiffre(&ui.profil, d);
        int gd = profil_valider_defi(&ui.profil, DEFI_CHIFFREMENT);
        ui_xp(gain + gd, "message déchiffré");
        if (!gain && !gd) son(SND_OK);
        g_doc_chiffre = -1;
    }
}

static int doc_dechiffre(int d) { return LORE_DOCS[d].chiffre == CHIFFRE_AUCUN || (ui.profil.chiffres & (1u << d)); }

void ecran_archives(void)
{
    fond_ecran(FOND_ARCHIVES);
    titre_ecran("Archives Classifiées");
    int niv = profil_niveau(&ui.profil);
    const char *onglet[] = {"Documents", "Chronologie", "Personnes", "Dossiers clos"};
    ui.arch_tab = onglets((Rectangle){40, 88, 760, 40}, onglet, 4, ui.arch_tab, STYLE_NEON);
    static float scroll_l = 0, scroll_c = 0, scroll_t = 0;
    static int pers = 0;
    Rectangle gauche = { 40, 142, 400, 490 }, droite = { 460, 142, 780, 490 };

    if (ui.arch_tab == 0) {
        panneau_hud(gauche, C_NEON, "INDEX");
        Rectangle zl = { gauche.x + 8, gauche.y + 14, gauche.width - 24, gauche.height - 24 };
        BeginScissorMode((int)zl.x, (int)zl.y, (int)zl.width, (int)zl.height);
        for (int i = 0; i < LORE_NB_DOCS; i++) {
            const Document *D = &LORE_DOCS[i];
            Rectangle r = { zl.x, zl.y + (float)i * 58 - scroll_l, zl.width, 54 };
            int lock = D->niveau > niv, sel = ui.arch_doc == i;
            float h = hov_anim(r, !lock);
            DrawRectangleRec(r, sel ? Fade(C_NEON, 0.18f) : Fade(C_NEON, 0.06f * h));
            DrawLine((int)r.x, (int)(r.y + r.height + 2), (int)(r.x + r.width), (int)(r.y + r.height + 2), Fade(C_NEON, 0.15f));
            txt(F_HUD, 12, D->id, r.x + 8, r.y + 6, lock ? C_GRIS : C_NEON);
            if (lock) { DrawRectangle((int)r.x + 8, (int)r.y + 27, 190, 12, Fade(C_GRIS, 0.55f)); cadenas(r.x + r.width - 24, r.y + 14, 0.7f, C_GRIS); }
            else {
                int taille = 19; while (txt_w(F_UI_M, taille, D->titre) > r.width - 50 && taille > 12) taille--;
                txt(F_UI_M, taille, D->titre, r.x + 8, r.y + 22, C_TEXTE);
                if (!doc_dechiffre(i)) txt_d(F_HUD, 11, "CRYPTÉ", r.x + r.width - 8, r.y + 8, C_NEON2);
                else if (ui.profil.docs_lus & (1u << i)) txt_d(F_HUD, 11, "LU", r.x + r.width - 8, r.y + 8, C_GRIS);
            }
            if (survol(r) && clic() && !lock) { ui.arch_doc = i; g_doc_chiffre = -1; son(SND_CLIC); }
            else if (survol(r) && clic() && lock) { ui.arch_doc = i; son(SND_ERREUR); }
        }
        EndScissorMode();
        defilement(zl, &scroll_l, (float)LORE_NB_DOCS * 58);
        panneau_hud(droite, C_NEON, "LECTURE");
        Rectangle z = { droite.x + 26, droite.y + 28, droite.width - 52, droite.height - 50 };
        if (ui.arch_doc < 0) {
            para(F_UI_M, 22, "Sélectionnez un document. Plus votre habilitation est élevée, plus les archives s’ouvrent. Certains messages sont chiffrés : à vous de les déchiffrer.", z.x, z.y + 10, z.width, C_TEXTE_DOUX, 1.3f, -1);
        } else {
            const Document *D = &LORE_DOCS[ui.arch_doc];
            if (D->niveau > niv) {
                cadenas(z.x + z.width / 2, z.y + 70, 3.0f, C_GRIS);
                char b[96]; snprintf(b, sizeof b, "Habilitation %d requise : %s", D->niveau, LORE_NIVEAUX[D->niveau]);
                txt_c(F_TITRE, 26, b, z.x + z.width / 2, z.y + 150, C_OR);
                para(F_UI_M, 20, "Gagnez des fragments en menant des enquêtes, en relevant les défis stratégiques, en réussissant des quiz et des scénarios, ou en déchiffrant des messages.", z.x + 40, z.y + 200, z.width - 80, C_TEXTE_DOUX, 1.3f, -1);
            } else {
                txt(F_TITRE, 28, D->titre, z.x, z.y, C_OR_CLAIR);
                char b[200]; snprintf(b, sizeof b, "%s  ·  %s  ·  %s", D->type, D->date, D->auteur);
                txt(F_UI_M, 17, b, z.x, z.y + 38, C_NEON);
                separateur(z.x, z.y + 68, z.width, C_NEON);
                if (!doc_dechiffre(ui.arch_doc)) puzzle(ui.arch_doc, (Rectangle){z.x, z.y + 84, z.width, z.height - 90});
                else {
                    BeginScissorMode((int)z.x, (int)z.y + 80, (int)z.width, (int)z.height - 80);
                    float h = para(F_LECTURE, 25, D->texte, z.x, z.y + 84 - scroll_t, z.width - 10, C_TEXTE, 1.32f, -1);
                    EndScissorMode();
                    defilement((Rectangle){z.x, z.y + 80, z.width, z.height - 80}, &scroll_t, h + 10);
                    ui_xp(profil_lire_doc(&ui.profil, ui.arch_doc), "document consulté");
                }
            }
        }
    } else if (ui.arch_tab == 1) {
        Rectangle z = { 100, 150, 1080, 480 };
        BeginScissorMode((int)z.x, (int)z.y, (int)z.width, (int)z.height);
        float y = 0;
        for (int i = 0; i < LORE_NB_CHRONO; i++) {
            const Evenement *e = &LORE_CHRONO[i];
            int lock = e->niveau > niv;
            float h = lock ? 60 : para_h(F_UI_M, 20, e->texte, 800, 1.25f) + 54;
            Rectangle r = { z.x + 160, z.y + y - scroll_c, 900, h };
            DrawLineEx((Vector2){z.x + 120, r.y - 8}, (Vector2){z.x + 120, r.y + h + 8}, 2, Fade(C_NEON, 0.35f));
            DrawCircleV((Vector2){z.x + 120, r.y + 18}, 7, lock ? C_GRIS : C_NEON);
            lueur(z.x + 120, r.y + 18, 22, C_NEON, lock ? 0.0f : 0.5f);
            txt_d(F_HUD, 17, e->date, z.x + 100, r.y + 8, lock ? C_GRIS : C_OR_CLAIR);
            if (lock) { char b[64]; snprintf(b, sizeof b, "Événement classifié : habilitation %d", e->niveau); txt(F_UI, 20, b, r.x, r.y + 8, C_GRIS); }
            else {
                txt(F_TITRE, 22, e->titre, r.x, r.y + 4, C_TEXTE);
                para(F_UI_M, 20, e->texte, r.x, r.y + 38, 800, C_TEXTE_DOUX, 1.25f, -1);
            }
            y += h + 14;
        }
        EndScissorMode();
        defilement(z, &scroll_c, y);
    } else if (ui.arch_tab == 2) {
        panneau_hud(gauche, C_NEON, "PERSONNES");
        for (int i = 0; i < LORE_NB_DOSSIERS; i++) {
            Rectangle r = { gauche.x + 14, gauche.y + 18 + (float)i * 64, gauche.width - 28, 58 };
            float h = hov_anim(r, 1);
            DrawRectangleRec(r, pers == i ? Fade(C_NEON, 0.18f) : Fade(C_NEON, 0.06f * h));
            txt(F_UI, 21, LORE_DOSSIERS[i].nom, r.x + 12, r.y + 6, C_TEXTE);
            txt(F_UI_M, 16, LORE_DOSSIERS[i].role, r.x + 12, r.y + 32, C_TEXTE_DOUX);
            if (survol(r) && clic()) { pers = i; son(SND_CLIC); }
        }
        panneau_hud(droite, C_NEON, "DOSSIER");
        const Dossier *D = &LORE_DOSSIERS[pers];
        Rectangle pr = { droite.x + 24, droite.y + 28, 150, 190 };
        if (pers < 5) art_portrait(pr, pers, 0, 0);
        else if (pers == 5) art_scene(2, pr);
        else {   /* Mnémosyne : orbe */
            DrawRectangleRec(pr, (Color){6, 8, 20, 255});
            float t = temps();
            for (int k = 0; k < 4; k++) DrawCircleLines((int)(pr.x + 75), (int)(pr.y + 95), 20.0f + (float)k * 14 + 3 * sinf(t * 2 + (float)k), Fade(C_NEON, 0.7f - (float)k * 0.14f));
            lueur(pr.x + 75, pr.y + 95, 90, C_NEON2, 0.5f);
            DrawRectangleLinesEx(pr, 2, C_NEON);
        }
        txt(F_TITRE, 30, D->nom, droite.x + 196, droite.y + 30, C_OR_CLAIR);
        txt(F_UI_M, 19, D->role, droite.x + 196, droite.y + 68, C_NEON);
        const char *t3[3] = { D->publique, D->confidentiel, D->secret };
        const int req[3] = { 0, 2, 4 };
        const char *et[3] = { "PUBLIC", "CONFIDENTIEL (hab. 2)", "SECRET (hab. 4)" };
        float yy = droite.y + 104;
        BeginScissorMode((int)droite.x + 190, (int)yy, (int)droite.width - 210, 360);
        for (int k = 0; k < 3; k++) {
            txt(F_HUD, 12, et[k], droite.x + 196, yy, niv >= req[k] ? C_NEON : C_GRIS);
            if (niv >= req[k]) yy += 20 + para(F_UI_M, 18, t3[k], droite.x + 196, yy + 20, droite.width - 230, C_TEXTE, 1.22f, -1) + 8;
            else { DrawRectangle((int)droite.x + 196, (int)yy + 26, 300, 12, Fade(C_GRIS, 0.5f)); txt(F_UI_M, 16, "[accès refusé]", droite.x + 510, yy + 21, C_GRIS); yy += 52; }
        }
        EndScissorMode();
    } else {
        Rectangle z = { 80, 150, 1120, 480 };
        int vues = 0;
        for (int i = 0; i < 5; i++) vues += (ui.profil.fins_vues >> i) & 1;
        char b[96]; snprintf(b, sizeof b, "Dossiers clos : %d / 5", vues);
        txt(F_UI, 22, b, z.x, z.y - 2, C_TEXTE);
        for (int i = 0; i < 5; i++) {
            int ouvert = (ui.profil.fins_vues >> i) & 1;
            Rectangle r = { z.x + (float)i * 224, z.y + 34, 210, 130 };
            DrawRectangleRec(r, ouvert ? Fade(C_OR, 0.15f) : Fade(C_ANTH, 0.6f));
            DrawRectangleLinesEx(r, 1, ouvert ? C_OR : C_GRIS);
            if (ouvert) { art_portrait((Rectangle){r.x + 8, r.y + 8, 62, 82}, i, 0, 0); txt(F_UI, 18, LORE_DOSSIERS[i].nom, r.x + 78, r.y + 12, C_OR_CLAIR); txt(F_UI_M, 15, LORE_EPILOGUE_TITRES[i], r.x + 78, r.y + 40, C_TEXTE_DOUX); }
            else { cadenas(r.x + 105, r.y + 40, 1.4f, C_GRIS); txt_c(F_UI_M, 16, "Dossier verrouillé", r.x + 105, r.y + 94, C_GRIS); }
            if (survol(r) && clic() && ouvert) { pers = i; son(SND_CLIC); }
        }
        Rectangle t = { z.x, z.y + 184, z.width, 270 };
        panneau_hud(t, C_OR, "LE COFFRE DE SPHINX");
        if ((ui.profil.fins_vues >> (pers < 5 ? pers : 0)) & 1 && pers < 5) {
            txt(F_TITRE, 26, LORE_EPILOGUE_TITRES[pers], t.x + 24, t.y + 22, C_OR_CLAIR);
            para(F_LECTURE, 25, LORE_EPILOGUES[pers], t.x + 24, t.y + 66, t.width - 48, C_TEXTE, 1.3f, -1);
        } else {
            para(F_UI_M, 22, vues ? "Choisissez un dossier clos ci-dessus." : "Terminez une enquête pour ouvrir le coffre du protocole Sphinx : l’épilogue correspond au coupable de votre partie. Il y a cinq dossiers, un par suspect, et un seul coupable à chaque partie : rejouez pour les découvrir tous.",
                 t.x + 24, t.y + 40, t.width - 48, C_TEXTE_DOUX, 1.3f, -1);
        }
    }
    if (ui_partie_en_cours()) { /* la barre de navigation est affichée par la boucle principale */ }
    else bouton_retour(E_MENU);
    if (!ui_partie_en_cours() && bouton_s((Rectangle){1040, 652, 200, 48}, "Parler à Mnémosyne", 1, STYLE_NEON)) aller(E_MNEMO);
}

/* ====================================================================
   TERMINAL MNÉMOSYNE
   ==================================================================== */
#define MN_MSGS 40
static struct { int qui; char t[720]; } g_msgs[MN_MSGS];
static int   g_nmsg = 0;
static float g_tw = 0, g_scroll = 0;
static Saisie g_saisie;
static MnTrace g_trace;
static int   g_trace_ok = 0, g_init = 0;

static void ajouter(int qui, const char *t)
{
    if (g_nmsg == MN_MSGS) { memmove(&g_msgs[0], &g_msgs[1], sizeof g_msgs[0] * (MN_MSGS - 1)); g_nmsg--; }
    g_msgs[g_nmsg].qui = qui; snprintf(g_msgs[g_nmsg].t, sizeof g_msgs[g_nmsg].t, "%s", t);
    g_nmsg++; g_scroll = 0;
    if (qui == 1) g_tw = 0;
}

static void envoyer(const char *q)
{
    char rep[720];
    if (!q[0]) return;
    ajouter(0, q);
    mnemo_repondre(q, &ui.profil, ui.partie_active ? &ui.jeu : NULL, rep, sizeof rep, &g_trace);
    g_trace_ok = 1;
    ajouter(1, rep);
    son(SND_OK);
}

void ecran_mnemo(void)
{
    fond_ecran(FOND_NEURAL);
    titre_ecran("MNÉMOSYNE");
    if (!g_init) {
        char b[200]; int n = profil_niveau(&ui.profil);
        snprintf(b, sizeof b, "Connexion établie. Habilitation %d : %s. Je suis MNÉMOSYNE. Tapez « aide » pour connaître mes capacités.", n, LORE_NIVEAUX[n]);
        ajouter(1, b); g_init = 1;
    }
    Rectangle ch = { 40, 100, 800, 514 };
    panneau_hud(ch, C_NEON, "TERMINAL SÉCURISÉ");
    Rectangle zone = { ch.x + 18, ch.y + 20, ch.width - 36, 394 };
    BeginScissorMode((int)zone.x, (int)zone.y, (int)zone.width, (int)zone.height);
    float y = zone.y + zone.height + g_scroll;
    for (int i = g_nmsg - 1; i >= 0; i--) {
        float w = zone.width - 70;
        const char *t = g_msgs[i].t;
        int maxc = -1;
        if (i == g_nmsg - 1 && g_msgs[i].qui == 1) { g_tw += dt_frame() * 90.0f; maxc = (int)g_tw; }
        float h = para_h(F_MONO, 19, t, w, 1.25f) + 30;
        y -= h + 10;
        if (y + h > zone.y && y < zone.y + zone.height) {
            if (g_msgs[i].qui == 0) {
                txt(F_HUD, 11, "VOUS", zone.x, y, C_NEON2);
                para(F_MONO, 19, t, zone.x + 60, y + 14, w, C_TEXTE, 1.25f, -1);
            } else {
                txt(F_HUD, 11, "MNÉMOSYNE", zone.x, y, C_NEON);
                para(F_MONO, 19, t, zone.x + 60, y + 14, w, (Color){190, 240, 255, 255}, 1.25f, maxc);
            }
        }
    }
    EndScissorMode();
    float tot = 0;
    for (int i = 0; i < g_nmsg; i++) tot += para_h(F_MONO, 19, g_msgs[i].t, zone.width - 70, 1.25f) + 40;
    if (survol(zone)) { g_scroll += GetMouseWheelMove() * 46.0f; if (g_scroll < 0) g_scroll = 0; if (g_scroll > fmaxf(0, tot - zone.height)) g_scroll = fmaxf(0, tot - zone.height); }

    saisie_dessin((Rectangle){ch.x + 18, ch.y + 430, 620, 52}, &g_saisie, "Posez votre question à Mnémosyne…", 1);
    int entree = saisie_maj(&g_saisie);
    if ((bouton_s((Rectangle){ch.x + 650, ch.y + 430, 132, 52}, "Envoyer", g_saisie.n > 0, STYLE_NEON) || entree) && g_saisie.n > 0) {
        envoyer(g_saisie.t); g_saisie.t[0] = '\0'; g_saisie.n = 0;
    }

    /* panneau de compréhension : l'IA montre comment elle vous a compris */
    Rectangle co = { 860, 100, 380, 514 };
    panneau_hud(co, C_NEON2, "COMMENT JE VOUS COMPRENDS");
    float cy = co.y + 22;
    if (!g_trace_ok) para(F_UI_M, 18, "Posez une question : je vous montrerai comment ma compréhension fonctionne (jetons, mots vides, scores d’intention).", co.x + 18, cy, co.width - 36, C_TEXTE_DOUX, 1.25f, -1);
    else {
        txt(F_HUD, 11, "1 · JETONS", co.x + 18, cy, C_NEON2); cy += 18;
        float x = co.x + 18;
        for (int i = 0; i < g_trace.nj; i++) {
            float w = txt_w(F_MONO, 16, g_trace.jetons[i].jeton) + 14;
            if (x + w > co.x + co.width - 14) { x = co.x + 18; cy += 28; }
            DrawRectangleRounded((Rectangle){x, cy, w, 24}, 0.3f, 4, g_trace.jetons[i].mot_vide ? (Color){30, 30, 44, 255} : Fade(C_NEON2, 0.3f));
            txt(F_MONO, 16, g_trace.jetons[i].jeton, x + 7, cy + 2, g_trace.jetons[i].mot_vide ? C_GRIS : C_TEXTE);
            x += w + 6;
        }
        cy += 38;
        txt(F_HUD, 11, "2 · SCORES D’INTENTION", co.x + 18, cy, C_NEON2); cy += 20;
        for (int i = 0; i < g_trace.nb_top && i < 5; i++) {
            txt(F_MONO, 15, mnemo_id_intention(g_trace.top_id[i]), co.x + 18, cy, i == 0 && g_trace.gagnante >= 0 ? C_NEON : C_TEXTE_DOUX);
            barre((Rectangle){co.x + 150, cy + 3, 160, 12}, g_trace.top_score[i] / 2.0f, i == 0 && g_trace.gagnante >= 0 ? C_NEON : C_GRIS);
            char b[16]; snprintf(b, sizeof b, "%.2f", (double)g_trace.top_score[i]); txt_d(F_MONO, 14, b, co.x + co.width - 14, cy + 1, C_TEXTE_DOUX);
            cy += 24;
        }
        cy += 6;
        char b[120];
        if (g_trace.gagnante >= 0) snprintf(b, sizeof b, "3 · Intention retenue : « %s » (seuil 0,75). Palier de réponse : %d / 2, selon votre habilitation.", mnemo_id_intention(g_trace.gagnante), g_trace.palier);
        else snprintf(b, sizeof b, "3 · Aucune intention au-dessus du seuil de 0,75 : je préfère l’avouer que d’inventer.");
        para(F_UI_M, 16, b, co.x + 18, cy, co.width - 36, C_TEXTE, 1.2f, -1);
    }
    /* raccourcis */
    const char *rac[] = {"conseil", "analyse", "contradictions", "qui es-tu ?", "protocole Sphinx", "habilitation"};
    for (int i = 0; i < 6; i++) {
        Rectangle r = { co.x + 18 + (float)(i % 2) * 176, co.y + co.height - 142 + (float)(i / 2) * 44, 168, 38 };
        if (bouton_s(r, rac[i], 1, STYLE_NEON)) envoyer(rac[i]);
    }
    if (!ui_partie_en_cours()) bouton_retour(E_MENU);
}
