/* scr_labo.c - le Laboratoire d'IA : 10 expériences interactives branchées sur ml.c
   et sur les vraies fonctions d'IA du jeu (ai.c). */

#include <math.h>
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include "ui.h"

/* ====================================================================
   OUTILS COMMUNS
   ==================================================================== */
static const Color PAL[6] = {
    {90, 225, 255, 255}, {255, 160, 60, 255}, {200, 110, 255, 255}, {110, 230, 130, 255}, {255, 100, 120, 255}, {240, 220, 90, 255}
};

static float cx_(Rectangle r, float x) { return r.x + (x + 1.0f) * 0.5f * r.width; }
static float cy_(Rectangle r, float y) { return r.y + (1.0f - (y + 1.0f) * 0.5f) * r.height; }
static float ix_(Rectangle r, float px) { return (px - r.x) / r.width * 2.0f - 1.0f; }
static float iy_(Rectangle r, float py) { return 1.0f - (py - r.y) / r.height * 2.0f; }

static void toile(Rectangle r, const char *titre)
{
    panneau_hud((Rectangle){r.x - 8, r.y - 8, r.width + 16, r.height + 16}, C_NEON, titre);
    for (int i = 1; i < 4; i++) {
        DrawLineEx((Vector2){r.x + r.width * (float)i / 4, r.y + 4}, (Vector2){r.x + r.width * (float)i / 4, r.y + r.height - 4}, 1, (Color){255, 255, 255, 10});
        DrawLineEx((Vector2){r.x + 4, r.y + r.height * (float)i / 4}, (Vector2){r.x + r.width - 4, r.y + r.height * (float)i / 4}, 1, (Color){255, 255, 255, 10});
    }
}

static int pbtn(Rectangle r, const char *l, int on)         /* petit bouton à bascule */
{
    return bouton_c(r, l, on, STYLE_NEON);
}

static Color cmap(float v)       /* v dans [0,1] : orange -> sombre -> cyan */
{
    if (v < 0) v = 0;
    if (v > 1) v = 1;
    Color a = {205, 108, 40, 255}, m = {14, 16, 34, 255}, b = {36, 140, 190, 255};
    Color c1 = v < 0.5f ? a : m, c2 = v < 0.5f ? m : b;
    float t = v < 0.5f ? v * 2 : (v - 0.5f) * 2;
    return (Color){ (unsigned char)(c1.r + (c2.r - c1.r) * t), (unsigned char)(c1.g + (c2.g - c1.g) * t), (unsigned char)(c1.b + (c2.b - c1.b) * t), 255 };
}

static void defi_valide(int d, const char *nom)
{
    int gain = profil_valider_defi(&ui.profil, d);
    if (gain) { char b[120]; snprintf(b, sizeof b, "Défi relevé : %s", nom); ui_xp(gain, b); }
}

static void courbe(Rectangle r, const float *v, int n, Color c, const char *titre, float vmax)
{
    DrawRectangleRec(r, (Color){6, 8, 20, 255}); DrawRectangleLinesEx(r, 1, Fade(c, 0.5f));
    txt(F_HUD, 11, titre, r.x + 8, r.y + 5, c);
    if (n < 2) return;
    if (vmax <= 0) { for (int i = 0; i < n; i++) if (v[i] > vmax) vmax = v[i]; if (vmax <= 0) vmax = 1; }
    for (int i = 1; i < n; i++) {
        float y0 = v[i - 1] / vmax, y1 = v[i] / vmax; if (y0 > 1) y0 = 1; if (y1 > 1) y1 = 1;
        DrawLineEx((Vector2){r.x + (float)(i - 1) / (float)(n - 1) * r.width, r.y + r.height - 6 - y0 * (r.height - 24)},
                   (Vector2){r.x + (float)i / (float)(n - 1) * r.width, r.y + r.height - 6 - y1 * (r.height - 24)}, 2, c);
    }
}

/* ====================================================================
   1. LE NEURONE
   ==================================================================== */
static struct { int init, act, ds, pas; float w1, w2, b; } N;

static float neurone_sortie(float x, float y)
{
    float z = N.w1 * x + N.w2 * y + N.b;
    float a = ml_activer(N.act, z);
    if (N.act == ACT_TANH) return (a + 1) * 0.5f;
    if (N.act == ACT_RELU) return a > 1 ? 1 : a;
    return a;
}

static void lab_neurone(void)
{
    if (!N.init) { N.w1 = 1.5f; N.w2 = -1.0f; N.b = 0.2f; N.init = 1; }
    static const char *DS[3] = {"ET", "OU", "XOR"};
    static const float PT[4][2] = {{-0.6f, -0.6f}, {0.6f, -0.6f}, {-0.6f, 0.6f}, {0.6f, 0.6f}};
    int lab[4];
    for (int i = 0; i < 4; i++) {
        int a = PT[i][0] > 0, b = PT[i][1] > 0;
        lab[i] = N.ds == 0 ? (a && b) : (N.ds == 1 ? (a || b) : (a != b));
    }
    Rectangle C = { 40, 100, 520, 520 };
    toile(C, "PLAN DES ENTRÉES (x, y)");
    for (int i = 0; i < 26; i++) for (int j = 0; j < 26; j++) {
        float x = -1 + (float)i / 13.0f + 1.0f / 26, y = 1 - (float)j / 13.0f - 1.0f / 26;
        DrawRectangle((int)(C.x + (float)i * C.width / 26), (int)(C.y + (float)j * C.height / 26), (int)(C.width / 26) + 1, (int)(C.height / 26) + 1, Fade(cmap(neurone_sortie(x, y)), 0.6f));
    }
    int ok = 0;
    for (int i = 0; i < 4; i++) {
        int pred = neurone_sortie(PT[i][0], PT[i][1]) >= 0.5f;
        ok += pred == lab[i];
        float px = cx_(C, PT[i][0]), py = cy_(C, PT[i][1]);
        lueur(px, py, 30, lab[i] ? C_NEON : C_ORANGE, 0.5f);
        DrawCircle((int)px, (int)py, 15, lab[i] ? C_NEON : C_ORANGE);
        DrawCircleLines((int)px, (int)py, 16, pred == lab[i] ? C_VERT : C_ROUGE);
        txt_c(F_HUD, 14, lab[i] ? "1" : "0", px, py - 8, C_VIDE);
    }
    Rectangle P = { 590, 100, 650, 520 };
    panneau_hud(P, C_NEON, "RÉGLAGES");
    char b[160];
    snprintf(b, sizeof b, "sortie = %s( %.2f·x %+.2f·y %+.2f )", ml_nom_activation(N.act), (double)N.w1, (double)N.w2, (double)N.b);
    txt(F_MONO, 21, b, P.x + 24, P.y + 24, C_OR_CLAIR);
    curseur((Rectangle){P.x + 24, P.y + 92, 300, 18}, &N.w1, -3, 3, "Poids w1", "%.2f", C_NEON);
    curseur((Rectangle){P.x + 24, P.y + 148, 300, 18}, &N.w2, -3, 3, "Poids w2", "%.2f", C_NEON);
    curseur((Rectangle){P.x + 24, P.y + 204, 300, 18}, &N.b, -3, 3, "Biais b", "%.2f", C_NEON2);
    txt(F_UI, 18, "Fonction d’activation", P.x + 24, P.y + 236, C_TEXTE_DOUX);
    for (int i = 0; i < 3; i++) if (pbtn((Rectangle){P.x + 24 + (float)i * 106, P.y + 262, 100, 36}, ml_nom_activation(i), N.act == i)) N.act = i;
    txt(F_UI, 18, "Problème à résoudre", P.x + 24, P.y + 312, C_TEXTE_DOUX);
    for (int i = 0; i < 3; i++) if (pbtn((Rectangle){P.x + 24 + (float)i * 106, P.y + 338, 100, 36}, DS[i], N.ds == i)) { N.ds = i; N.pas = 0; }
    if (bouton_s((Rectangle){P.x + 24, P.y + 396, 150, 40}, "1 pas", 1, STYLE_NEON) || bouton_s((Rectangle){P.x + 184, P.y + 396, 160, 40}, "Entraîner x50", 1, STYLE_NEON)) {
        int reps = survol((Rectangle){P.x + 184, P.y + 396, 160, 40}) ? 50 : 1;
        for (int r = 0; r < reps; r++)
            for (int i = 0; i < 4; i++) {
                float z = N.w1 * PT[i][0] + N.w2 * PT[i][1] + N.b, a = ml_activer(N.act, z);
                float t = (float)lab[i]; if (N.act == ACT_TANH) t = t * 2 - 1;
                float dz = (a - t) * ml_derivee(N.act, z, a) * 0.3f;
                N.w1 -= dz * PT[i][0]; N.w2 -= dz * PT[i][1]; N.b -= dz;
            }
        N.pas += reps;
    }
    if (bouton_s((Rectangle){P.x + 354, P.y + 396, 120, 40}, "Hasard", 1, STYLE_NEON)) { N.w1 = (float)(rand() % 600 - 300) / 100; N.w2 = (float)(rand() % 600 - 300) / 100; N.b = (float)(rand() % 600 - 300) / 100; N.pas = 0; }
    /* courbe de l'activation */
    Rectangle ca = { P.x + 360, P.y + 76, 270, 150 };
    DrawRectangleRec(ca, (Color){6, 8, 20, 255}); DrawRectangleLinesEx(ca, 1, C_GRIS);
    for (int i = 1; i < 120; i++) {
        float z0 = -4 + 8.0f * (float)(i - 1) / 119, z1 = -4 + 8.0f * (float)i / 119;
        float a0 = ml_activer(N.act, z0), a1 = ml_activer(N.act, z1);
        float y0 = ca.y + ca.height / 2 - a0 * 30, y1 = ca.y + ca.height / 2 - a1 * 30;
        if (y0 < ca.y + 2 || y1 < ca.y + 2 || y0 > ca.y + ca.height - 2 || y1 > ca.y + ca.height - 2) continue;
        DrawLineEx((Vector2){ca.x + (z0 + 4) / 8 * ca.width, y0}, (Vector2){ca.x + (z1 + 4) / 8 * ca.width, y1}, 2, C_OR_CLAIR);
    }
    txt(F_HUD, 11, "FORME DE L’ACTIVATION", ca.x + 6, ca.y + 4, C_OR);
    snprintf(b, sizeof b, "%d / 4 points bien classés", ok);
    txt(F_TITRE, 22, b, P.x + 24, P.y + 452, ok == 4 ? C_VERT : C_ORANGE);
    const char *msg = ok == 4 ? "Un neurone suffit : la frontière est une droite." :
        (N.ds == 2 && N.pas >= 100) ? "Aucune droite ne sépare le XOR. Il faut une couche cachée (ou une caractéristique x·y)." :
        "Réglez les poids à la main ou entraînez : le neurone déplace sa droite pour réduire l’erreur.";
    para(F_UI_M, 17, msg, P.x + 24, P.y + 482, P.width - 48, ok == 4 ? C_VERT : C_TEXTE_DOUX, 1.15f, -1);
}

/* ====================================================================
   2. RÉSEAU DE NEURONES (playground)
   ==================================================================== */
#define HM 34
static struct {
    int init, ds, feat, nh, tail[3], act, marche, np, heat_t;
    float bruit, lr, acc_tr, acc_te, perte, hx, hy; int hover;
    Donnees tr, te; Reseau net; float courbe[260]; float heat[HM * HM];
    unsigned graine;
} M;

static void reseau_refaire(int nouvelles_donnees)
{
    if (nouvelles_donnees || !M.init) {
        M.graine += 17;
        ml_donnees_generer(&M.tr, M.ds, 200, M.bruit, 1000 + M.graine);
        ml_donnees_generer(&M.te, M.ds, 200, M.bruit, 9000 + M.graine);
    }
    ml_reseau_init(&M.net, M.feat, M.nh, M.tail, M.act, 31 + M.graine);
    M.np = 0; M.perte = 1; M.acc_tr = M.acc_te = 0.5f; M.heat_t = 0;
}

static const char *FEATN[7] = {"x", "y", "x^2", "y^2", "x·y", "sin x", "sin y"};

static void lab_reseau(void)
{
    if (!M.init) { M.ds = DS_CERCLES; M.feat = FEAT_X | FEAT_Y; M.nh = 1; M.tail[0] = 4; M.tail[1] = 4; M.tail[2] = 3; M.act = ACT_TANH; M.bruit = 0.2f; M.lr = 0.08f; reseau_refaire(1); M.init = 1; }
    char b[160];
    /* entraînement */
    if (M.marche) {
        for (int k = 0; k < 4; k++) M.perte = ml_reseau_epoque(&M.net, &M.tr, M.lr);
        if (M.net.epoques % 4 == 0) {
            if (M.np == 260) { memmove(M.courbe, M.courbe + 1, sizeof(float) * 259); M.np--; }
            M.courbe[M.np++] = M.perte;
        }
        ml_reseau_evaluer(&M.net, &M.tr, &M.acc_tr);
        ml_reseau_evaluer(&M.net, &M.te, &M.acc_te);
        int nn = ml_reseau_nb_neurones(&M.net);
        if (M.net.epoques >= 20 && M.ds == DS_XOR && M.nh == 0 && M.acc_te >= 0.95f) defi_valide(DEFI_XOR, "XOR sans couche cachée");
        if (M.net.epoques >= 50 && M.ds == DS_CERCLES && nn <= 4 && M.acc_te >= 0.95f) defi_valide(DEFI_CERCLES, "cercles à 95 %");
        if (M.net.epoques >= 100 && M.ds == DS_SPIRALE && nn <= 8 && M.acc_te >= 0.90f) defi_valide(DEFI_SPIRALE, "spirale à 90 %");
    }
    /* carte de décision */
    Rectangle C = { 40, 100, 400, 400 };
    if (M.heat_t++ % 3 == 0 || M.marche)
        for (int j = 0; j < HM; j++) for (int i = 0; i < HM; i++)
            M.heat[j * HM + i] = ml_reseau_predire(&M.net, -1 + (2.0f * (float)i + 1) / HM, 1 - (2.0f * (float)j + 1) / HM);
    toile(C, "FRONTIÈRE DE DÉCISION");
    for (int j = 0; j < HM; j++) for (int i = 0; i < HM; i++)
        DrawRectangle((int)(C.x + (float)i * C.width / HM), (int)(C.y + (float)j * C.height / HM), (int)(C.width / HM) + 1, (int)(C.height / HM) + 1, Fade(cmap(M.heat[j * HM + i]), 0.6f));
    for (int i = 0; i < M.tr.n; i++) {
        float px = cx_(C, M.tr.x[i][0]), py = cy_(C, M.tr.x[i][1]);
        DrawCircle((int)px, (int)py, 6, (Color){0, 0, 0, 200});
        DrawCircle((int)px, (int)py, 4.5f, M.tr.y[i] ? C_NEON : C_ORANGE);
    }
    M.hover = survol(C);
    if (M.hover) {
        Vector2 m = GetMousePosition(); M.hx = ix_(C, m.x); M.hy = iy_(C, m.y);
        ml_reseau_predire(&M.net, M.hx, M.hy);
        DrawCircleLines((int)m.x, (int)m.y, 8, C_OR_CLAIR);
    }
    /* diagramme du réseau : visualisation des couches */
    Rectangle D = { 460, 100, 780, 228 };
    panneau_hud(D, C_NEON2, M.hover ? "COUCHES : ACTIVATIONS DU POINT SURVOLÉ" : "ARCHITECTURE (survolez la carte pour voir les activations)");
    Reseau *r = &M.net;
    float px[ML_MAXL][ML_MAXN], py[ML_MAXL][ML_MAXN];
    for (int l = 0; l < r->nl; l++)
        for (int i = 0; i < r->n[l]; i++) {
            px[l][i] = D.x + 60 + (float)l * (D.width - 120) / (float)(r->nl - 1);
            py[l][i] = D.y + 28 + (D.height - 70) * ((float)i + 0.5f) / (float)r->n[l];
        }
    for (int l = 1; l < r->nl; l++)
        for (int j = 0; j < r->n[l]; j++) for (int i = 0; i < r->n[l - 1]; i++) {
            float w = r->w[l][j][i], a = fminf(1.0f, fabsf(w) * 0.5f);
            DrawLineEx((Vector2){px[l - 1][i], py[l - 1][i]}, (Vector2){px[l][j], py[l][j]}, 0.5f + a * 3, Fade(w > 0 ? C_NEON : C_ORANGE, 0.12f + 0.6f * a));
        }
    int fi = 0;
    for (int l = 0; l < r->nl; l++)
        for (int i = 0; i < r->n[l]; i++) {
            float v = M.hover ? r->a[l][i] : 0.0f;
            if (M.act == ACT_TANH && l > 0 && l < r->nl - 1) v = (v + 1) * 0.5f;
            if (l == 0 || M.act == ACT_RELU) v = fminf(1.0f, fabsf(v));
            DrawCircle((int)px[l][i], (int)py[l][i], 11, cmap(M.hover ? v : 0.5f));
            DrawCircleLines((int)px[l][i], (int)py[l][i], 11, C_TEXTE);
            if (l == 0) {   /* nom de la caractéristique */
                while (fi < 7 && !(r->feat & (1 << fi))) fi++;
                if (fi < 7) { txt_d(F_UI_M, 14, FEATN[fi], px[l][i] - 16, py[l][i] - 8, C_TEXTE_DOUX); fi++; }
            }
        }
    for (int l = 0; l < r->nl; l++) {
        const char *nm = l == 0 ? "entrée" : (l == r->nl - 1 ? "sortie" : "cachée");
        txt_c(F_UI_M, 15, nm, px[l][0], D.y + D.height - 30, C_TEXTE_DOUX);
    }
    if (M.hover) { snprintf(b, sizeof b, "P(classe 1) = %.2f", (double)r->a[r->nl - 1][0]); txt_d(F_UI, 17, b, D.x + D.width - 14, D.y + D.height - 26, C_NEON); }

    /* contrôles */
    float y = 340;
    for (int i = 0; i < 4; i++) if (pbtn((Rectangle){460 + (float)i * 114, y, 108, 32}, ml_nom_donnees(i), M.ds == i)) { M.ds = i; reseau_refaire(1); }
    y += 40;
    for (int i = 0; i < 7; i++) {
        if (pbtn((Rectangle){460 + (float)i * 66, y, 62, 30}, FEATN[i], (M.feat >> i) & 1)) {
            int nf = M.feat ^ (1 << i);
            if (nf != 0) { M.feat = nf; reseau_refaire(0); }
        }
    }
    y += 40;
    txt(F_UI, 17, "Couches cachées", 460, y + 4, C_TEXTE_DOUX);
    if (pbtn((Rectangle){590, y, 30, 30}, "-", 0) && M.nh > 0) { M.nh--; reseau_refaire(0); }
    snprintf(b, sizeof b, "%d", M.nh); txt_c(F_UI, 21, b, 640, y + 5, C_TEXTE);
    if (pbtn((Rectangle){660, y, 30, 30}, "+", 0) && M.nh < 3) { M.nh++; reseau_refaire(0); }
    for (int k = 0; k < M.nh; k++) {
        float x = 720 + (float)k * 118;
        if (pbtn((Rectangle){x, y, 28, 30}, "-", 0) && M.tail[k] > 1) { M.tail[k]--; reseau_refaire(0); }
        snprintf(b, sizeof b, "%d", M.tail[k]); txt_c(F_UI, 20, b, x + 50, y + 6, C_TEXTE);
        if (pbtn((Rectangle){x + 72, y, 28, 30}, "+", 0) && M.tail[k] < 8) { M.tail[k]++; reseau_refaire(0); }
    }
    y += 40;
    for (int i = 0; i < 3; i++) if (pbtn((Rectangle){460 + (float)i * 106, y, 100, 30}, ml_nom_activation(i), M.act == i)) { M.act = i; reseau_refaire(0); }
    curseur((Rectangle){800, y + 20, 130, 14}, &M.lr, 0.005f, 0.3f, "Taux d’apprentissage", "%.3f", C_OR);
    y += 54;
    float bruit0 = M.bruit;
    curseur((Rectangle){460, y + 4, 200, 18}, &M.bruit, 0, 1, "Bruit des données", "%.2f", C_NEON2);
    if (fabsf(M.bruit - bruit0) > 0.001f && !IsMouseButtonDown(MOUSE_BUTTON_LEFT)) reseau_refaire(1);
    if (bouton_s((Rectangle){690, y - 8, 130, 38}, "Nouvelles données", 1, STYLE_NEON)) reseau_refaire(1);
    y += 42;
    if (bouton_s((Rectangle){460, y, 150, 44}, M.marche ? "Pause" : "Entraîner", 1, M.marche ? STYLE_DANGER : STYLE_OR)) M.marche = !M.marche;
    if (bouton_s((Rectangle){620, y, 90, 44}, "Pas", 1, STYLE_NEON)) { M.perte = ml_reseau_epoque(&M.net, &M.tr, M.lr); ml_reseau_evaluer(&M.net, &M.tr, &M.acc_tr); ml_reseau_evaluer(&M.net, &M.te, &M.acc_te); }
    if (bouton_s((Rectangle){720, y, 130, 44}, "Réinitialiser", 1, STYLE_NEON)) { M.marche = 0; reseau_refaire(0); }
    /* statistiques et courbe */
    courbe((Rectangle){950, 340, 290, 150}, M.courbe, M.np, C_OR, "PERTE (entropie croisée)", 0.8f);
    snprintf(b, sizeof b, "Époque %d", r->epoques); txt(F_UI, 18, b, 950, 502, C_TEXTE);
    snprintf(b, sizeof b, "Précision train : %.0f %%", (double)M.acc_tr * 100); txt(F_UI, 19, b, 950, 528, C_TEXTE);
    snprintf(b, sizeof b, "Précision test : %.0f %%", (double)M.acc_te * 100); txt(F_UI, 19, b, 950, 554, M.acc_te > 0.9f ? C_VERT : C_ORANGE);
    snprintf(b, sizeof b, "Neurones cachés : %d", ml_reseau_nb_neurones(r)); txt(F_UI, 19, b, 950, 580, C_TEXTE_DOUX);
    /* défis */
    Rectangle dr = { 40, 516, 400, 124 };
    panneau_hud(dr, C_OR, "DÉFIS");
    static const char *DT[3] = {"XOR à 95 % sans couche cachée (indice : x·y)", "Cercles à 95 % avec 4 neurones cachés max", "Spirale à 90 % avec 8 neurones cachés max"};
    static const int DI[3] = {DEFI_XOR, DEFI_CERCLES, DEFI_SPIRALE};
    for (int i = 0; i < 3; i++) {
        int ok = (ui.profil.defis >> DI[i]) & 1;
        DrawCircle((int)dr.x + 24, (int)dr.y + 30 + i * 30, 7, ok ? C_VERT : (Color){40, 40, 56, 255});
        txt(F_UI_M, 16, DT[i], dr.x + 40, dr.y + 21 + (float)i * 30, ok ? C_VERT : C_TEXTE);
    }
}

/* ====================================================================
   3. RÉGRESSION ET DESCENTE DE GRADIENT
   ==================================================================== */
static struct { int init, n, auto_; float x[80], y[80], w, b, lr, hist[220]; int nh; unsigned s; } G;

static void reg_points(void)
{
    G.n = 14; G.s += 5;
    unsigned s = 77 + G.s;
    for (int i = 0; i < G.n; i++) { G.x[i] = ml_rnd(&s) * 1.8f - 0.9f; G.y[i] = 0.6f * G.x[i] - 0.1f + ml_gauss(&s) * 0.15f; }
    G.w = -0.8f; G.b = 0.6f; G.nh = 0;
}

static void lab_regression(void)
{
    if (!G.init) { G.lr = 0.15f; reg_points(); G.init = 1; }
    Rectangle C = { 40, 100, 560, 500 };
    toile(C, "CLIQUEZ POUR AJOUTER DES POINTS · CLIC DROIT POUR EN RETIRER");
    if (survol(C) && IsMouseButtonReleased(MOUSE_BUTTON_LEFT) && G.n < 80) { Vector2 m = GetMousePosition(); G.x[G.n] = ix_(C, m.x); G.y[G.n] = iy_(C, m.y); G.n++; }
    if (survol(C) && IsMouseButtonReleased(MOUSE_BUTTON_RIGHT) && G.n > 0) {
        Vector2 m = GetMousePosition(); int bi = 0; float bd = 1e9f;
        for (int i = 0; i < G.n; i++) { float dx = cx_(C, G.x[i]) - m.x, dy = cy_(C, G.y[i]) - m.y; if (dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; bi = i; } }
        if (bd < 900) { G.x[bi] = G.x[G.n - 1]; G.y[bi] = G.y[G.n - 1]; G.n--; }
    }
    if (G.auto_ && G.n > 0) {
        for (int k = 0; k < 2; k++) ml_regression_pas(G.x, G.y, G.n, &G.w, &G.b, G.lr);
        if (G.nh < 220) G.hist[G.nh++] = ml_regression_mse(G.x, G.y, G.n, G.w, G.b);
    }
    float mse = ml_regression_mse(G.x, G.y, G.n, G.w, G.b);
    /* solution exacte (moindres carrés) en pointillé */
    float mx = 0, my = 0, sxy = 0, sxx = 0;
    for (int i = 0; i < G.n; i++) { mx += G.x[i]; my += G.y[i]; }
    if (G.n > 1) {
        mx /= (float)G.n; my /= (float)G.n;
        for (int i = 0; i < G.n; i++) { sxy += (G.x[i] - mx) * (G.y[i] - my); sxx += (G.x[i] - mx) * (G.x[i] - mx); }
        if (sxx > 1e-6f) {
            float wo = sxy / sxx, bo = my - wo * mx;
            for (int k = 0; k < 40; k += 2) DrawLineEx((Vector2){cx_(C, -1 + (float)k / 20), cy_(C, wo * (-1 + (float)k / 20) + bo)}, (Vector2){cx_(C, -1 + (float)(k + 1) / 20), cy_(C, wo * (-1 + (float)(k + 1) / 20) + bo)}, 1.5f, Fade(C_VERT, 0.6f));
        }
    }
    for (int i = 0; i < G.n; i++) {
        float yp = G.w * G.x[i] + G.b;
        DrawLineEx((Vector2){cx_(C, G.x[i]), cy_(C, G.y[i])}, (Vector2){cx_(C, G.x[i]), cy_(C, yp)}, 1, Fade(C_ROUGE, 0.55f));
        DrawCircle((int)cx_(C, G.x[i]), (int)cy_(C, G.y[i]), 5, C_OR_CLAIR);
    }
    lueur(C.x + C.width / 2, cy_(C, G.b), 1, C_NEON, 0);
    DrawLineEx((Vector2){cx_(C, -1), cy_(C, -G.w + G.b)}, (Vector2){cx_(C, 1), cy_(C, G.w + G.b)}, 3, C_NEON);
    Rectangle P = { 630, 100, 610, 500 };
    panneau_hud(P, C_NEON, "DESCENTE DE GRADIENT");
    char b[100];
    snprintf(b, sizeof b, "y = %.3f·x %+.3f", (double)G.w, (double)G.b); txt(F_MONO, 24, b, P.x + 24, P.y + 24, C_NEON);
    snprintf(b, sizeof b, "Erreur quadratique moyenne : %.4f", (double)mse); txt(F_UI, 21, b, P.x + 24, P.y + 62, C_OR_CLAIR);
    curseur((Rectangle){P.x + 24, P.y + 124, 300, 18}, &G.lr, 0.01f, 1.2f, "Taux d’apprentissage (taille des pas)", "%.2f", C_OR);
    if (bouton_s((Rectangle){P.x + 24, P.y + 166, 120, 44}, "1 pas", G.n > 0, STYLE_NEON)) { ml_regression_pas(G.x, G.y, G.n, &G.w, &G.b, G.lr); if (G.nh < 220) G.hist[G.nh++] = ml_regression_mse(G.x, G.y, G.n, G.w, G.b); }
    if (bouton_s((Rectangle){P.x + 154, P.y + 166, 140, 44}, G.auto_ ? "Pause" : "Automatique", 1, G.auto_ ? STYLE_DANGER : STYLE_OR)) G.auto_ = !G.auto_;
    if (bouton_s((Rectangle){P.x + 304, P.y + 166, 130, 44}, "Reset droite", 1, STYLE_NEON)) { G.w = -0.8f; G.b = 0.6f; G.nh = 0; }
    if (bouton_s((Rectangle){P.x + 444, P.y + 166, 140, 44}, "Autres points", 1, STYLE_NEON)) reg_points();
    courbe((Rectangle){P.x + 24, P.y + 236, 560, 130}, G.hist, G.nh, C_OR, "ERREUR AU FIL DES PAS", 0);
    para(F_UI_M, 18, "En cyan : la droite de la machine. En rouge : les erreurs (résidus). En vert pointillé : la solution exacte des moindres carrés. Essayez un taux trop grand (> 1) : la droite diverge ; trop petit : elle avance à peine. Ajoutez un point aberrant : la droite se laisse attirer.", P.x + 24, P.y + 384, P.width - 48, C_TEXTE_DOUX, 1.22f, -1);
}

/* ====================================================================
   4. SURAPPRENTISSAGE
   ==================================================================== */
static struct { int init, deg, meilleur; float xt[14], yt[14], xe[60], ye[60], etr[13], ete[13]; unsigned s; char msg[200]; } S;

static float f_vraie(float x) { return 0.7f * sinf(2.6f * x); }

static void surapp_refaire(void)
{
    S.s += 11; unsigned s = 400 + S.s;
    for (int i = 0; i < 14; i++) { S.xt[i] = -0.95f + 1.9f * ((float)i + ml_rnd(&s) * 0.8f) / 14.0f; S.yt[i] = f_vraie(S.xt[i]) + ml_gauss(&s) * 0.17f; }
    for (int i = 0; i < 60; i++) { S.xe[i] = ml_rnd(&s) * 1.9f - 0.95f; S.ye[i] = f_vraie(S.xe[i]) + ml_gauss(&s) * 0.17f; }
    float mn = 1e9f; S.meilleur = 1;
    for (int d = 1; d <= 12; d++) {
        double c[13]; double a = 0, e = 0;
        if (!ml_poly_ajuster(S.xt, S.yt, 14, d, c)) { S.etr[d] = S.ete[d] = 9; continue; }
        for (int i = 0; i < 14; i++) { double r = ml_poly_eval(c, d, S.xt[i]) - S.yt[i]; a += r * r; }
        for (int i = 0; i < 60; i++) { double r = ml_poly_eval(c, d, S.xe[i]) - S.ye[i]; e += r * r; }
        S.etr[d] = (float)(a / 14); S.ete[d] = (float)(e / 60);
        if (S.ete[d] < mn) { mn = S.ete[d]; S.meilleur = d; }
    }
    S.msg[0] = '\0';
}

static void lab_surapp(void)
{
    if (!S.init) { S.deg = 1; surapp_refaire(); S.init = 1; }
    Rectangle C = { 40, 100, 600, 420 };
    toile(C, "DONNÉES BRUITÉES ET POLYNÔME AJUSTÉ");
    for (int i = 0; i < 60; i++) DrawCircle((int)cx_(C, S.xe[i] / 1.0f), (int)(C.y + C.height / 2 - S.ye[i] * C.height * 0.35f), 3, Fade(C_NEON2, 0.6f));
    double c[13];
    if (ml_poly_ajuster(S.xt, S.yt, 14, S.deg, c)) {
        Vector2 prev = {0, 0}; int have = 0;
        for (int i = 0; i <= 160; i++) {
            float x = -0.95f + 1.9f * (float)i / 160;
            float y = (float)ml_poly_eval(c, S.deg, x);
            float py = C.y + C.height / 2 - y * C.height * 0.35f;
            if (py < C.y + 4 || py > C.y + C.height - 4) { have = 0; continue; }
            Vector2 p = { cx_(C, x), py };
            if (have) DrawLineEx(prev, p, 3, C_OR_CLAIR);
            prev = p; have = 1;
        }
    }
    for (int i = 0; i < 40; i++) {   /* vraie fonction en pointillés */
        float x0 = -0.95f + 1.9f * (float)i / 40, x1 = -0.95f + 1.9f * (float)(i + 1) / 40;
        if (i % 2) continue;
        DrawLineEx((Vector2){cx_(C, x0), C.y + C.height / 2 - f_vraie(x0) * C.height * 0.35f}, (Vector2){cx_(C, x1), C.y + C.height / 2 - f_vraie(x1) * C.height * 0.35f}, 1.5f, Fade(C_VERT, 0.7f));
    }
    for (int i = 0; i < 14; i++) { DrawCircle((int)cx_(C, S.xt[i]), (int)(C.y + C.height / 2 - S.yt[i] * C.height * 0.35f), 6, C_NEON); DrawCircleLines((int)cx_(C, S.xt[i]), (int)(C.y + C.height / 2 - S.yt[i] * C.height * 0.35f), 7, C_TEXTE); }
    txt(F_UI_M, 15, "cyan : points d’entraînement  ·  violet : points de test  ·  vert pointillé : la vérité", C.x + 12, C.y + C.height - 24, C_TEXTE_DOUX);

    Rectangle P = { 660, 100, 580, 420 };
    panneau_hud(P, C_NEON, "COMPLEXITÉ DU MODÈLE");
    char b[120];
    float dv = (float)S.deg;
    if (curseur((Rectangle){P.x + 24, P.y + 54, 380, 18}, &dv, 1, 12, "Degré du polynôme", "%.0f", C_OR)) S.deg = (int)(dv + 0.5f);
    snprintf(b, sizeof b, "Erreur d’entraînement : %.4f", (double)S.etr[S.deg]); txt(F_UI, 20, b, P.x + 24, P.y + 96, C_NEON);
    snprintf(b, sizeof b, "Erreur sur le test : %.4f", (double)S.ete[S.deg]); txt(F_UI, 20, b, P.x + 24, P.y + 124, C_NEON2);
    const char *diag = S.deg <= 2 ? "Sous-apprentissage : trop simple, il rate la forme." : (S.deg <= 5 ? "Zone raisonnable : il suit la forme sans suivre le bruit." : "Sur-apprentissage : il colle au bruit, l’erreur de test explose.");
    para(F_UI, 19, diag, P.x + 24, P.y + 156, P.width - 48, C_OR_CLAIR, 1.2f, -1);
    /* graphique erreurs vs degré */
    Rectangle g = { P.x + 24, P.y + 206, P.width - 48, 140 };
    DrawRectangleRec(g, (Color){6, 8, 20, 255}); DrawRectangleLinesEx(g, 1, C_GRIS);
    for (int d = 1; d <= 12; d++) {
        float x = g.x + 12 + (float)(d - 1) * (g.width - 24) / 11;
        float h1 = fminf(1.0f, S.etr[d] / 0.25f), h2 = fminf(1.0f, S.ete[d] / 0.25f);
        DrawRectangle((int)x - 9, (int)(g.y + g.height - 18 - h1 * (g.height - 30)), 8, (int)(h1 * (g.height - 30)), C_NEON);
        DrawRectangle((int)x, (int)(g.y + g.height - 18 - h2 * (g.height - 30)), 8, (int)(h2 * (g.height - 30)), C_NEON2);
        char t[16]; snprintf(t, sizeof t, "%d", d); txt_c(F_UI_M, 14, t, x, g.y + g.height - 16, d == S.deg ? C_OR_CLAIR : C_GRIS);
    }
    txt(F_HUD, 10, "ENTRAÎNEMENT / TEST", g.x + 8, g.y + 4, C_TEXTE_DOUX);
    if (bouton_s((Rectangle){P.x + 24, P.y + 362, 200, 44}, "Valider ce degré", 1, STYLE_OR)) {
        if (S.ete[S.deg] <= S.ete[S.meilleur] * 1.18f) { snprintf(S.msg, sizeof S.msg, "Excellent : degré %d, c’est le bon compromis.", S.deg); defi_valide(DEFI_SURAPP, "bon degré de polynôme"); son(SND_OK); }
        else { snprintf(S.msg, sizeof S.msg, S.deg < S.meilleur ? "Pas encore : le modèle est trop simple, l’erreur de test est élevée." : "Pas tout à fait : il sur-apprend, regardez l’erreur de test."); son(SND_ERREUR); }
    }
    if (bouton_s((Rectangle){P.x + 234, P.y + 362, 200, 44}, "Nouvelles données", 1, STYLE_NEON)) surapp_refaire();
    para(F_UI_M, 17, S.msg[0] ? S.msg : "Défi : trouvez le degré qui donne la plus faible erreur de TEST (pas d’entraînement), puis validez.", 40, 536, 1200, S.msg[0] ? C_OR_CLAIR : C_TEXTE_DOUX, 1.2f, -1);
}

/* ====================================================================
   5. CLUSTERS ET VOISINS (k-means / k-NN)
   ==================================================================== */
static struct { int init, mode, auto_, ds, kn, heat_ok, hdirty; unsigned s; float bruit; KMeans km; Donnees d; float heat[30 * 30]; } K;

static void cluster_points(void)
{
    K.s += 3; unsigned s = 55 + K.s;
    static const float CX[3][2] = {{-0.55f, -0.4f}, {0.5f, -0.5f}, {0.05f, 0.55f}};
    K.km.n = 120;
    for (int i = 0; i < K.km.n; i++) {
        K.km.x[i][0] = CX[i % 3][0] + ml_gauss(&s) * 0.16f; K.km.x[i][1] = CX[i % 3][1] + ml_gauss(&s) * 0.16f;
    }
    ml_kmeans_init(&K.km, K.km.k < 2 ? 3 : K.km.k, 9 + K.s);
}

static void lab_cluster(void)
{
    if (!K.init) { K.km.k = 3; K.kn = 5; K.ds = DS_BLOBS; K.bruit = 0.3f; cluster_points(); ml_donnees_generer(&K.d, K.ds, 120, K.bruit, 5); K.init = 1; K.hdirty = 1; }
    const char *tabs[2] = {"k-means (sans étiquettes)", "k-NN (avec étiquettes)"};
    K.mode = onglets((Rectangle){40, 92, 600, 36}, tabs, 2, K.mode, STYLE_NEON);
    Rectangle C = { 40, 140, 540, 470 };
    char b[120];
    if (K.mode == 0) {
        toile(C, "CLIQUEZ POUR AJOUTER UN POINT");
        if (survol(C) && IsMouseButtonReleased(MOUSE_BUTTON_LEFT) && K.km.n < ML_NMAX) { Vector2 m = GetMousePosition(); K.km.x[K.km.n][0] = ix_(C, m.x); K.km.x[K.km.n][1] = iy_(C, m.y); K.km.aff[K.km.n] = -1; K.km.n++; }
        static float t = 0; t += dt_frame();
        int ch = -1;
        if (K.auto_ && t > 0.45f) { t = 0; ch = ml_kmeans_pas(&K.km); if (ch == 0) K.auto_ = 0; }
        for (int i = 0; i < K.km.n; i++) {
            Color c = K.km.aff[i] >= 0 ? PAL[K.km.aff[i] % 6] : C_GRIS;
            DrawCircle((int)cx_(C, K.km.x[i][0]), (int)cy_(C, K.km.x[i][1]), 5, c);
            if (K.km.aff[i] >= 0) DrawLineEx((Vector2){cx_(C, K.km.x[i][0]), cy_(C, K.km.x[i][1])}, (Vector2){cx_(C, K.km.c[K.km.aff[i]][0]), cy_(C, K.km.c[K.km.aff[i]][1])}, 1, Fade(c, 0.18f));
        }
        for (int c = 0; c < K.km.k; c++) {
            float x = cx_(C, K.km.c[c][0]), y = cy_(C, K.km.c[c][1]);
            lueur(x, y, 34, PAL[c], 0.6f);
            DrawLineEx((Vector2){x - 11, y - 11}, (Vector2){x + 11, y + 11}, 4, C_TEXTE); DrawLineEx((Vector2){x - 11, y + 11}, (Vector2){x + 11, y - 11}, 4, C_TEXTE);
        }
        Rectangle P = { 610, 140, 630, 470 };
        panneau_hud(P, C_NEON, "k-MEANS");
        float kv = (float)K.km.k;
        if (curseur((Rectangle){P.x + 24, P.y + 62, 300, 18}, &kv, 2, 5, "Nombre de groupes k", "%.0f", C_OR)) { K.km.k = (int)(kv + 0.5f); ml_kmeans_init(&K.km, K.km.k, 9 + K.s); }
        if (bouton_s((Rectangle){P.x + 24, P.y + 102, 130, 42}, "Initialiser", 1, STYLE_NEON)) { K.s++; ml_kmeans_init(&K.km, K.km.k, 9 + K.s * 7); }
        if (bouton_s((Rectangle){P.x + 164, P.y + 102, 100, 42}, "1 pas", 1, STYLE_NEON)) ml_kmeans_pas(&K.km);
        if (bouton_s((Rectangle){P.x + 274, P.y + 102, 150, 42}, K.auto_ ? "Pause" : "Automatique", 1, K.auto_ ? STYLE_DANGER : STYLE_OR)) K.auto_ = !K.auto_;
        if (bouton_s((Rectangle){P.x + 434, P.y + 102, 170, 42}, "Nouveaux points", 1, STYLE_NEON)) cluster_points();
        snprintf(b, sizeof b, "Itérations : %d    Inertie : %.2f", K.km.iter, (double)K.km.inertie); txt(F_UI, 21, b, P.x + 24, P.y + 166, C_OR_CLAIR);
        para(F_UI_M, 19, "À chaque pas : 1) chaque point rejoint le centre le plus proche ; 2) chaque centre se déplace au milieu de son groupe. L’inertie (somme des distances au carré) ne peut que baisser. Relancez « Initialiser » avec k = 3 : selon le hasard de départ, l’algorithme peut tomber sur un groupement différent et moins bon : c’est un minimum local.", P.x + 24, P.y + 206, P.width - 48, C_TEXTE_DOUX, 1.25f, -1);
    } else {
        toile(C, "CLIC GAUCHE : AJOUTER CYAN · CLIC DROIT : ORANGE");
        if (K.hdirty) { for (int j = 0; j < 30; j++) for (int i = 0; i < 30; i++) { float p; ml_knn(&K.d, -1 + (2.0f * (float)i + 1) / 30, 1 - (2.0f * (float)j + 1) / 30, K.kn, &p); K.heat[j * 30 + i] = p; } K.hdirty = 0; }
        for (int j = 0; j < 30; j++) for (int i = 0; i < 30; i++)
            DrawRectangle((int)(C.x + (float)i * C.width / 30), (int)(C.y + (float)j * C.height / 30), (int)(C.width / 30) + 1, (int)(C.height / 30) + 1, Fade(cmap(K.heat[j * 30 + i]), 0.6f));
        if (survol(C) && K.d.n < ML_NMAX && (IsMouseButtonReleased(MOUSE_BUTTON_LEFT) || IsMouseButtonReleased(MOUSE_BUTTON_RIGHT))) {
            Vector2 m = GetMousePosition(); K.d.x[K.d.n][0] = ix_(C, m.x); K.d.x[K.d.n][1] = iy_(C, m.y); K.d.y[K.d.n] = IsMouseButtonReleased(MOUSE_BUTTON_LEFT); K.d.n++; K.hdirty = 1;
        }
        for (int i = 0; i < K.d.n; i++) { DrawCircle((int)cx_(C, K.d.x[i][0]), (int)cy_(C, K.d.x[i][1]), 5, K.d.y[i] ? C_NEON : C_ORANGE); DrawCircleLines((int)cx_(C, K.d.x[i][0]), (int)cy_(C, K.d.x[i][1]), 6, C_TEXTE); }
        float prob = -1;
        if (survol(C)) {
            Vector2 m = GetMousePosition(); float hx = ix_(C, m.x), hy = iy_(C, m.y);
            ml_knn(&K.d, hx, hy, K.kn, &prob);
            char used[ML_NMAX] = {0};
            for (int t = 0; t < K.kn && t < K.d.n; t++) {   /* voisins les plus proches */
                int bi = -1; float bd = 1e9f;
                for (int i = 0; i < K.d.n; i++) { if (used[i]) continue; float dx = K.d.x[i][0] - hx, dy = K.d.x[i][1] - hy, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; bi = i; } }
                if (bi < 0) break;
                used[bi] = 1;
                DrawLineEx(m, (Vector2){cx_(C, K.d.x[bi][0]), cy_(C, K.d.x[bi][1])}, 1.5f, Fade(C_OR_CLAIR, 0.8f));
            }
            DrawCircleLines((int)m.x, (int)m.y, 9, C_OR_CLAIR);
        }
        Rectangle P = { 610, 140, 630, 470 };
        panneau_hud(P, C_NEON, "k PLUS PROCHES VOISINS");
        float kv = (float)K.kn;
        if (curseur((Rectangle){P.x + 24, P.y + 62, 300, 18}, &kv, 1, 15, "Nombre de voisins k", "%.0f", C_OR)) { K.kn = (int)(kv + 0.5f); K.hdirty = 1; }
        txt(F_UI, 18, "Jeu de données", P.x + 24, P.y + 98, C_TEXTE_DOUX);
        static const int DSL[3] = {DS_BLOBS, DS_CERCLES, DS_XOR};
        for (int i = 0; i < 3; i++) if (pbtn((Rectangle){P.x + 24 + (float)i * 130, P.y + 124, 124, 34}, ml_nom_donnees(DSL[i]), K.ds == DSL[i])) { K.ds = DSL[i]; ml_donnees_generer(&K.d, K.ds, 120, K.bruit, 5 + K.s++); K.hdirty = 1; }
        if (prob >= 0) { snprintf(b, sizeof b, "Sous le curseur : %.0f %% de voisins cyan : classe %s", (double)prob * 100, prob >= 0.5f ? "cyan" : "orange"); txt(F_UI, 20, b, P.x + 24, P.y + 176, C_OR_CLAIR); }
        else txt(F_UI_M, 19, "Survolez la carte pour voir les k voisins consultés.", P.x + 24, P.y + 176, C_TEXTE_DOUX);
        para(F_UI_M, 19, "k-NN ne s’entraîne pas : il mémorise les exemples et, pour un nouveau point, vote avec ses k voisins. Avec k = 1 la frontière suit chaque point (sur-apprentissage, sensible au bruit) ; avec un k grand elle devient lisse, parfois trop. Ajoutez des points aberrants et observez.", P.x + 24, P.y + 224, P.width - 48, C_TEXTE_DOUX, 1.25f, -1);
    }
}

/* ====================================================================
   6. APPRENTISSAGE PAR RENFORCEMENT
   ==================================================================== */
static struct { int init, marche, politique, chemin, vit, hist[50], nh; Grille g; float ax, ay; } R;

static void lab_rl(void)
{
    if (!R.init) { ml_grille_init(&R.g, 21); R.vit = 6; R.politique = 1; R.ax = (float)R.g.dep_x; R.ay = (float)R.g.dep_y; R.init = 1; }
    Grille *g = &R.g;
    if (R.marche) for (int k = 0; k < R.vit; k++) {
        int f = ml_grille_pas(g);
        if (f) { R.hist[R.nh % 50] = (f == 1); R.nh++; }
    }
    if (g->episodes >= 100 && g->episodes % 20 == 0) {
        int xs[64], ys[64]; Grille t = *g; t.eps = 0;
        int n = ml_grille_chemin(&t, xs, ys, 64);
        if (n > 0 && n <= 16) defi_valide(DEFI_RL, "chemin sûr et court");
    }
    Rectangle C = { 40, 100, 560, 420 };
    toile(C, "LE MANOIR : DE L’ENTRÉE À LA BIBLIOTHÈQUE");
    float cs = 70;
    float gmax = 0.01f;
    for (int y = 0; y < GH; y++) for (int x = 0; x < GW; x++) for (int a = 0; a < 4; a++) if (fabsf(g->q[y][x][a]) > gmax) gmax = fabsf(g->q[y][x][a]);
    static const float DX[4] = {0, 0, -1, 1}, DY[4] = {-1, 1, 0, 0};
    for (int y = 0; y < GH; y++) for (int x = 0; x < GW; x++) {
        Rectangle c = { C.x + (float)x * cs, C.y + (float)y * cs, cs - 2, cs - 2 };
        if (g->mur[y][x]) { DrawRectangleRec(c, (Color){54, 44, 60, 255}); DrawRectangleLinesEx(c, 1, (Color){90, 70, 100, 255}); continue; }
        float best = g->q[y][x][ml_grille_politique(g, x, y)];
        Color base = best > 0 ? Fade(C_VERT, 0.45f * fminf(1.0f, best / gmax)) : Fade(C_ROUGE, 0.45f * fminf(1.0f, -best / gmax));
        DrawRectangleRec(c, (Color){12, 14, 30, 255}); DrawRectangleRec(c, base); DrawRectangleLinesEx(c, 1, (Color){40, 50, 80, 255});
        if (g->piege[y][x]) { DrawRectangleRec(c, Fade(C_ROUGE, 0.35f)); txt_c(F_HUD, 24, "!", c.x + cs / 2 - 1, c.y + 18, C_ROUGE); }
        if (x == g->but_x && y == g->but_y) { DrawRectangleRec(c, Fade(C_OR, 0.3f)); art_icone_piece(0, (Rectangle){c.x + 12, c.y + 10, 44, 44}, C_OR_CLAIR); }
        if (x == g->dep_x && y == g->dep_y) txt_c(F_UI, 14, "DÉPART", c.x + cs / 2, c.y + 24, C_NEON);
        if (R.politique && !g->piege[y][x] && !(x == g->but_x && y == g->but_y) && best != 0) {
            int a = ml_grille_politique(g, x, y);
            float px = c.x + cs / 2, py = c.y + cs / 2;
            DrawLineEx((Vector2){px - DX[a] * 16, py - DY[a] * 16}, (Vector2){px + DX[a] * 16, py + DY[a] * 16}, 3, C_NEON);
            tri((Vector2){px + DX[a] * 22, py + DY[a] * 22}, (Vector2){px + DX[a] * 10 - DY[a] * 9, py + DY[a] * 10 + DX[a] * 9}, (Vector2){px + DX[a] * 10 + DY[a] * 9, py + DY[a] * 10 - DX[a] * 9}, C_NEON);
        }
    }
    if (R.chemin) {
        int xs[64], ys[64]; Grille t = *g; t.eps = 0; int n = ml_grille_chemin(&t, xs, ys, 64);
        for (int i = 1; i < n; i++) DrawLineEx((Vector2){C.x + (float)xs[i - 1] * cs + cs / 2, C.y + (float)ys[i - 1] * cs + cs / 2}, (Vector2){C.x + (float)xs[i] * cs + cs / 2, C.y + (float)ys[i] * cs + cs / 2}, 5, Fade(C_OR_CLAIR, 0.8f));
    }
    R.ax += ((float)g->ax - R.ax) * fminf(1.0f, dt_frame() * 14); R.ay += ((float)g->ay - R.ay) * fminf(1.0f, dt_frame() * 14);
    lueur(C.x + R.ax * cs + cs / 2, C.y + R.ay * cs + cs / 2, 40, C_NEON2, 0.7f);
    DrawCircle((int)(C.x + R.ax * cs + cs / 2), (int)(C.y + R.ay * cs + cs / 2), 13, C_NEON2);
    DrawCircleLines((int)(C.x + R.ax * cs + cs / 2), (int)(C.y + R.ay * cs + cs / 2), 14, C_TEXTE);

    Rectangle P = { 630, 100, 610, 420 };
    panneau_hud(P, C_NEON, "PARAMÈTRES DE L’AGENT");
    curseur((Rectangle){P.x + 24, P.y + 54, 260, 18}, &g->eps, 0, 1, "Exploration (epsilon)", "%.2f", C_ORANGE);
    curseur((Rectangle){P.x + 326, P.y + 54, 260, 18}, &g->alpha, 0.05f, 1, "Apprentissage (alpha)", "%.2f", C_NEON);
    curseur((Rectangle){P.x + 24, P.y + 116, 260, 18}, &g->gamma, 0.1f, 0.99f, "Importance du futur (gamma)", "%.2f", C_NEON2);
    float v = (float)R.vit; if (curseur((Rectangle){P.x + 326, P.y + 116, 260, 18}, &v, 1, 60, "Vitesse (pas par image)", "%.0f", C_OR)) R.vit = (int)(v + 0.5f);
    if (bouton_s((Rectangle){P.x + 24, P.y + 150, 150, 44}, R.marche ? "Pause" : "Apprendre", 1, R.marche ? STYLE_DANGER : STYLE_OR)) R.marche = !R.marche;
    if (bouton_s((Rectangle){P.x + 184, P.y + 150, 130, 44}, "1 épisode", 1, STYLE_NEON)) { int guard = 0, f; do { f = ml_grille_pas(g); guard++; } while (!f && guard < 200); R.hist[R.nh % 50] = (f == 1); R.nh++; }
    if (bouton_s((Rectangle){P.x + 324, P.y + 150, 130, 44}, "Tout oublier", 1, STYLE_NEON)) { ml_grille_reset_q(g); R.nh = 0; R.marche = 0; }
    if (pbtn((Rectangle){P.x + 24, P.y + 204, 180, 36}, "Flèches (politique)", R.politique)) R.politique = !R.politique;
    if (pbtn((Rectangle){P.x + 214, P.y + 204, 200, 36}, "Chemin glouton", R.chemin)) R.chemin = !R.chemin;
    char b[120];
    int rec = R.nh < 50 ? R.nh : 50, ok = 0; for (int i = 0; i < rec; i++) ok += R.hist[i];
    snprintf(b, sizeof b, "Épisodes : %d    Réussites : %d    Récent : %d %%", g->episodes, g->succes, rec ? ok * 100 / rec : 0); txt(F_UI, 20, b, P.x + 24, P.y + 256, C_OR_CLAIR);
    para(F_UI_M, 18, "Récompenses : +10 au but, -10 dans un piège (alarme), -0,1 par pas, -0,5 en cognant un mur. L’agent met à jour Q(état, action) devient Q + alpha·(récompense + gamma·max Q(suivant) - Q). Observez comment la valeur se propage depuis le but vers le départ. Avec epsilon = 0 il n’explore plus : il peut se contenter d’un mauvais chemin.", P.x + 24, P.y + 292, P.width - 48, C_TEXTE_DOUX, 1.22f, -1);
    int done = (ui.profil.defis >> DEFI_RL) & 1;
    txt(F_UI_M, 17, done ? "Défi relevé : chemin sûr et court trouvé." : "Défi : après 100 épisodes, l’agent doit suivre un chemin sûr de 16 cases au plus.", 40, 536, done ? C_VERT : C_TEXTE_DOUX);
}

/* ====================================================================
   7. COMPRENDRE UNE PHRASE (NLP)
   ==================================================================== */
static Saisie g_nlp; static int g_nlp_init;

static void lab_nlp(void)
{
    if (!g_nlp_init) { snprintf(g_nlp.t, sizeof g_nlp.t, "Parle-moi du protocle Sphynx"); g_nlp.n = (int)strlen(g_nlp.t); g_nlp_init = 1; }
    saisie_maj(&g_nlp);
    saisie_dessin((Rectangle){40, 100, 830, 50}, &g_nlp, "Écrivez une phrase (fautes de frappe permises)…", 1);
    MnTrace t; mnemo_comprendre(g_nlp.t, &t);
    char norm[300]; ml_nlp_normaliser(g_nlp.t, norm, sizeof norm);
    Rectangle A = { 40, 170, 830, 140 };
    panneau_hud(A, C_NEON2, "ÉTAPES 1 ET 2 : NORMALISATION");
    txt(F_UI_M, 16, "texte brut :", A.x + 20, A.y + 24, C_TEXTE_DOUX);
    txt(F_MONO, 19, g_nlp.t, A.x + 150, A.y + 22, C_TEXTE);
    txt(F_UI_M, 16, "normalisé :", A.x + 20, A.y + 60, C_TEXTE_DOUX);
    txt(F_MONO, 19, norm[0] ? norm : "(vide)", A.x + 150, A.y + 58, C_NEON);
    txt(F_UI_M, 15, "minuscules, accents retirés, ponctuation et apostrophes remplacées par des espaces", A.x + 20, A.y + 98, C_GRIS);
    Rectangle B = { 40, 326, 830, 100 };
    panneau_hud(B, C_NEON2, "ÉTAPE 3 : JETONS (les mots vides sont ignorés)");
    float x = B.x + 20, y = B.y + 26;
    for (int i = 0; i < t.nj; i++) {
        float w = txt_w(F_MONO, 18, t.jetons[i].jeton) + 16;
        if (x + w > B.x + B.width - 16) { x = B.x + 20; y += 32; }
        DrawRectangleRounded((Rectangle){x, y, w, 28}, 0.3f, 4, t.jetons[i].mot_vide ? (Color){30, 30, 44, 255} : Fade(C_NEON2, 0.35f));
        txt(F_MONO, 18, t.jetons[i].jeton, x + 8, y + 4, t.jetons[i].mot_vide ? C_GRIS : C_TEXTE);
        x += w + 8;
    }
    Rectangle Cc = { 40, 442, 830, 178 };
    panneau_hud(Cc, C_NEON, "ÉTAPE 4 : SCORE DE CHAQUE INTENTION");
    for (int i = 0; i < t.nb_top && i < 5; i++) {
        int gagn = i == 0 && t.gagnante >= 0;
        txt(F_MONO, 17, mnemo_id_intention(t.top_id[i]), Cc.x + 20, Cc.y + 24 + (float)i * 28, gagn ? C_NEON : C_TEXTE_DOUX);
        barre((Rectangle){Cc.x + 200, Cc.y + 27 + (float)i * 28, 400, 14}, t.top_score[i] / 2.0f, gagn ? C_NEON : C_GRIS);
        char b[24]; snprintf(b, sizeof b, "%.2f", (double)t.top_score[i]); txt(F_MONO, 16, b, Cc.x + 612, Cc.y + 24 + (float)i * 28, C_TEXTE_DOUX);
    }
    DrawLineEx((Vector2){Cc.x + 200 + 400 * 0.375f, Cc.y + 20}, (Vector2){Cc.x + 200 + 400 * 0.375f, Cc.y + 24 + 140}, 1, C_ORANGE);
    txt(F_HUD, 10, "SEUIL 0,75", Cc.x + 200 + 400 * 0.375f + 4, Cc.y + 150, C_ORANGE);
    if (t.nb_top == 0) txt(F_UI_M, 18, "Aucun mot-clé reconnu.", Cc.x + 20, Cc.y + 30, C_GRIS);

    Rectangle P = { 890, 100, 350, 520 };
    panneau_hud(P, C_OR, "À ESSAYER");
    static const char *EX[] = {"Qui est le coupable ?", "bonjour", "parle moi du protocle sphynx", "qui es-tu ?", "donne-moi un conseil", "blabla zzz", "Que sais-tu de Daniel Vasseur ?", "c'est quoi un réseau de neurones"};
    for (int i = 0; i < 8; i++) {
        if (bouton_s((Rectangle){P.x + 14, P.y + 22 + (float)i * 46, P.width - 28, 40}, EX[i], 1, STYLE_NEON)) { snprintf(g_nlp.t, sizeof g_nlp.t, "%s", EX[i]); g_nlp.n = (int)strlen(g_nlp.t); }
    }
    para(F_UI_M, 16, "Mnémosyne n’est pas un LLM : elle compare vos mots à des mots-clés d’intentions, tolère 1 ou 2 fautes grâce à la distance d’édition, et avoue quand elle ne comprend pas.", P.x + 14, P.y + 396, P.width - 28, C_TEXTE_DOUX, 1.2f, -1);
}

/* ====================================================================
   8. GÉNÉRATION DE TEXTE (modèle à bigrammes)
   ==================================================================== */
static struct { int init; ModeleLangue lm; float temp; char texte[420]; char dernier[24]; unsigned rng; } L;

static void lm_ajouter(const char *mot)
{
    int n = (int)strlen(L.texte);
    if (n + (int)strlen(mot) + 2 >= (int)sizeof L.texte) { L.texte[0] = '\0'; n = 0; }
    int ponct = mot[0] && !mot[1] && strchr(".,;:!?", mot[0]);
    snprintf(L.texte + n, sizeof L.texte - (size_t)n, ponct || n == 0 ? "%s" : " %s", mot);
    snprintf(L.dernier, sizeof L.dernier, "%s", mot);
}

static void lab_lm(void)
{
    if (!L.init) { ml_lm_entrainer(&L.lm, lore_corpus()); L.temp = 1.0f; L.rng = 1234; L.init = 1; lm_ajouter("Richard"); }
    char b[160];
    Rectangle T = { 40, 100, 760, 150 };
    panneau_hud(T, C_NEON2, "TEXTE EN COURS (construit mot après mot)");
    para(F_LECTURE, 26, L.texte, T.x + 20, T.y + 26, T.width - 40, C_TEXTE, 1.3f, -1);
    Rectangle D = { 40, 266, 760, 354 };
    panneau_hud(D, C_NEON, "MOTS SUIVANTS POSSIBLES (cliquez pour choisir)");
    const char *mots[8]; float pr[8];
    int n = ml_lm_suivants(&L.lm, L.dernier, L.temp, 8, mots, pr);
    for (int i = 0; i < n; i++) {
        Rectangle r = { D.x + 20, D.y + 24 + (float)i * 40, D.width - 40, 34 };
        float h = hov_anim(r, 1);
        DrawRectangleRec(r, Fade(C_NEON, 0.05f + 0.12f * h));
        DrawRectangleRec((Rectangle){r.x, r.y, (r.width) * pr[i], r.height}, Fade(C_NEON, 0.30f));
        txt(F_MONO, 20, mots[i], r.x + 10, r.y + 5, C_TEXTE);
        snprintf(b, sizeof b, "%.0f %%", (double)pr[i] * 100); txt_d(F_UI, 19, b, r.x + r.width - 10, r.y + 8, C_OR_CLAIR);
        if (survol(r) && clic()) lm_ajouter(mots[i]);
    }
    if (n == 0) txt(F_UI_M, 20, "Aucune suite connue pour ce mot : cliquez « Échantillonner » ou changez de départ.", D.x + 20, D.y + 40, C_GRIS);
    Rectangle P = { 830, 100, 410, 520 };
    panneau_hud(P, C_OR, "COMMANDES");
    curseur((Rectangle){P.x + 24, P.y + 60, 360, 18}, &L.temp, 0.1f, 3.0f, "Température", "%.2f", C_OR);
    if (bouton_s((Rectangle){P.x + 24, P.y + 98, 170, 42}, "Échantillonner", n > 0, STYLE_NEON)) {
        float r = ml_rnd(&L.rng), acc = 0; int pick = 0;
        for (int i = 0; i < n; i++) { acc += pr[i]; if (r <= acc) { pick = i; break; } }
        lm_ajouter(mots[pick]);
    }
    if (bouton_s((Rectangle){P.x + 204, P.y + 98, 180, 42}, "Générer 20 mots", 1, STYLE_OR)) {
        char out[400]; char dep[24]; snprintf(dep, sizeof dep, "%s", L.dernier);
        if (ml_lm_generer(&L.lm, dep, 20, L.temp, &L.rng, out, sizeof out)) snprintf(L.texte, sizeof L.texte, "%s", out);
        const char *e = strrchr(out, ' '); snprintf(L.dernier, sizeof L.dernier, "%.20s", e ? e + 1 : out);
    }
    txt(F_UI, 18, "Mot de départ", P.x + 24, P.y + 158, C_TEXTE_DOUX);
    static const char *DEP[] = {"Richard", "Mnémosyne", "Le", "Sarah", "Je", "Elle"};
    for (int i = 0; i < 6; i++)
        if (pbtn((Rectangle){P.x + 24 + (float)(i % 3) * 124, P.y + 184 + (float)(i / 3) * 42, 118, 36}, DEP[i], 0)) { L.texte[0] = '\0'; lm_ajouter(DEP[i]); }
    snprintf(b, sizeof b, "Vocabulaire : %d mots · %d transitions", L.lm.nm, L.lm.nb); txt(F_UI_M, 17, b, P.x + 24, P.y + 282, C_NEON);
    para(F_UI_M, 17, "Ce modèle n’a lu que les archives du manoir. Il estime, pour chaque mot, la probabilité du suivant (comptage de bigrammes), puis la température déforme cette distribution : basse, il choisit presque toujours le plus probable ; haute, il ose le rare, au risque d’écrire n’importe quoi. Un grand modèle de langage fait la même chose avec des milliards de paramètres et un contexte bien plus long.", P.x + 24, P.y + 314, P.width - 48, C_TEXTE_DOUX, 1.22f, -1);
}

/* ====================================================================
   9. BIAIS ET ÉQUITÉ
   ==================================================================== */
static struct { int init, lie; Candidat c[EQ_N]; float seuil[2]; } E;

static void lab_biais(void)
{
    if (!E.init) { ml_equite_generer(E.c, 4); E.seuil[0] = E.seuil[1] = 0.1f; E.init = 1; }
    Equite q; ml_equite_evaluer(E.c, EQ_N, E.seuil, &q);
    char b[120];
    for (int g = 0; g < 2; g++) {
        Rectangle C = { 40 + (float)g * 310, 100, 296, 300 };
        panneau_hud(C, g ? C_ORANGE : C_NEON, g ? "GROUPE B" : "GROUPE A");
        float sx = C.x + 20 + (E.seuil[g] + 2.5f) / 5.0f * (C.width - 40);
        DrawRectangle((int)sx, (int)C.y + 16, (int)(C.x + C.width - 12 - sx), (int)C.height - 32, Fade(C_VERT, 0.07f));
        DrawLineEx((Vector2){sx, C.y + 14}, (Vector2){sx, C.y + C.height - 14}, 2, C_OR_CLAIR);
        int k = 0;
        for (int i = 0; i < EQ_N; i++) {
            if (E.c[i].groupe != g) continue;
            float x = C.x + 20 + (E.c[i].score + 2.5f) / 5.0f * (C.width - 40);
            float y = C.y + 24 + (float)((k * 37) % 250);
            if (x < C.x + 8) x = C.x + 8;
            if (x > C.x + C.width - 8) x = C.x + C.width - 8;
            Color col = E.c[i].qualifie ? C_VERT : C_GRIS;
            if (E.c[i].score >= E.seuil[g]) DrawCircle((int)x, (int)y, 4.5f, col); else DrawCircleLines((int)x, (int)y, 4.5f, col);
            k++;
        }
        txt(F_UI_M, 13, "admis = plein · refusé = creux", C.x + 10, C.y + C.height - 22, C_GRIS);
    }
    txt(F_UI_M, 16, "vert = réellement qualifié · gris = non qualifié", 40, 408, C_TEXTE_DOUX);
    Rectangle P = { 670, 100, 570, 520 };
    panneau_hud(P, C_OR, "SEUILS DE DÉCISION DU MODÈLE");
    float a0 = E.seuil[0];
    curseur((Rectangle){P.x + 24, P.y + 58, 330, 18}, &E.seuil[0], -1.5f, 2.0f, "Seuil du groupe A", "%.2f", C_NEON);
    curseur((Rectangle){P.x + 24, P.y + 114, 330, 18}, &E.seuil[1], -1.5f, 2.0f, "Seuil du groupe B", "%.2f", C_ORANGE);
    if (E.lie) { if (E.seuil[0] != a0) E.seuil[1] = E.seuil[0]; else E.seuil[0] = E.seuil[1]; }
    if (interrupteur((Rectangle){P.x + 24, P.y + 146, 300, 26}, "Même seuil pour tous", &E.lie)) E.seuil[1] = E.seuil[0];
    float y = P.y + 196;
    struct { const char *l; float a, b2; } M[] = { {"Taux d’admission", q.accept[0], q.accept[1]}, {"Vrais positifs (qualifiés admis)", q.tpr[0], q.tpr[1]} };
    for (int i = 0; i < 2; i++) {
        txt(F_UI, 18, M[i].l, P.x + 24, y, C_TEXTE_DOUX);
        barre((Rectangle){P.x + 24, y + 26, 240, 12}, M[i].a, C_NEON); barre((Rectangle){P.x + 24, y + 42, 240, 12}, M[i].b2, C_ORANGE);
        snprintf(b, sizeof b, "A %.0f %%   B %.0f %%", (double)M[i].a * 100, (double)M[i].b2 * 100); txt(F_UI, 17, b, P.x + 280, y + 30, C_TEXTE);
        y += 70;
    }
    snprintf(b, sizeof b, "Écart de vrais positifs : %.0f points", (double)q.ecart_tpr * 100); txt(F_UI, 21, b, P.x + 24, y + 4, q.ecart_tpr <= 0.05f ? C_VERT : C_ORANGE);
    snprintf(b, sizeof b, "Précision globale : %.0f %%", (double)q.precision * 100); txt(F_UI, 21, b, P.x + 24, y + 34, q.precision >= 0.78f ? C_VERT : C_ORANGE);
    if (q.ecart_tpr <= 0.05f && q.precision >= 0.78f) defi_valide(DEFI_BIAIS, "modèle plus équitable");
    int ok = (ui.profil.defis >> DEFI_BIAIS) & 1;
    para(F_UI_M, 18, ok ? "Défi relevé : vous avez équilibré le modèle sans sacrifier la précision." : "Défi : amenez l’écart de vrais positifs sous 5 points tout en gardant au moins 78 % de précision. Indice : le test de sélection pénalise le groupe B (données historiques biaisées).", P.x + 24, y + 72, P.width - 48, ok ? C_VERT : C_TEXTE_DOUX, 1.22f, -1);
    para(F_UI_M, 18, "Aucun seuil unique ne suffit ici : les deux groupes ont les mêmes compétences, mais le score observé est décalé pour le groupe B (le test de sélection hérite de données historiques biaisées). Corriger demande de mesurer l’équité par groupe, pas seulement la précision moyenne.", 40, 452, 610, C_TEXTE_DOUX, 1.25f, -1);
}

/* ====================================================================
   10. L'ARBRE DE DÉCISION DE MNÉMOSYNE (vrai code de ai.c)
   ==================================================================== */
static struct { int init, s, q, lie, aveu; float pression; Game demo; char rep[480]; int cle; } T;

static void noeud(Rectangle r, const char *t, int actif, Color c)
{
    DrawRectangleRounded(r, 0.2f, 6, actif ? Fade(c, 0.28f) : (Color){14, 16, 32, 255});
    DrawRectangleRoundedLines(r, 0.2f, 6, actif ? c : (Color){60, 62, 84, 255});
    if (actif) lueur(r.x + r.width / 2, r.y + r.height / 2, r.width * 0.7f, c, 0.18f);
    para(F_UI_M, 18, t, r.x + 10, r.y + 8, r.width - 20, actif ? C_TEXTE : C_GRIS, 1.15f, -1);
}

static void lab_arbre(void)
{
    if (!T.init) { init_game(&T.demo, MEDIUM, 42); T.s = 0; T.q = 0; T.pression = 1; T.init = 1; T.cle = -1; }
    Game *g = &T.demo;
    Rectangle P = { 40, 100, 400, 520 };
    panneau_hud(P, C_OR, "DOSSIER D’ENTRAÎNEMENT (fictif)");
    txt(F_UI, 17, "Suspect", P.x + 20, P.y + 22, C_TEXTE_DOUX);
    for (int i = 0; i < NB_SUSPECTS; i++) if (pbtn((Rectangle){P.x + 20 + (float)i * 74, P.y + 46, 70, 34}, g->suspects[i].nom, T.s == i)) T.s = i;
    txt(F_UI, 17, "Question posée", P.x + 20, P.y + 94, C_TEXTE_DOUX);
    for (int i = 0; i < NB_QUESTIONS; i++) if (pbtn((Rectangle){P.x + 20, P.y + 118 + (float)i * 38, P.width - 40, 34}, texte_question(g, i), T.q == i)) T.q = i;
    curseur((Rectangle){P.x + 20, P.y + 346, 240, 18}, &T.pression, 0, 6, "Pression accumulée", "%.0f", C_ORANGE);
    T.pression = floorf(T.pression + 0.5f);
    interrupteur((Rectangle){P.x + 20, P.y + 380, 340, 26}, "Indice lié déjà découvert", &T.lie);
    interrupteur((Rectangle){P.x + 20, P.y + 414, 340, 26}, "A déjà avoué sur une autre question", &T.aveu);
    para(F_UI_M, 15, "Ce dossier est une partie fictive : le coupable y est tiré à part, sans lien avec votre enquête.", P.x + 20, P.y + 452, P.width - 40, C_GRIS, 1.15f, -1);

    /* applique les réglages à la copie de travail */
    g->suspects[T.s].pression = (int)T.pression;
    for (int k = 0; k < NB_QUESTIONS; k++) g->declaration[T.s][k] = DECL_AUCUNE;
    if (T.aveu) g->declaration[T.s][(T.q + 1) % NB_QUESTIONS] = DECL_AVEU;
    int cat = 0; for (int c = 0; c < 8; c++) if (ai_question_liee(c) == T.q) { cat = c; break; }
    g->indices[0].categorie = cat; g->indices[0].suspect_associe = T.s; g->indices[0].decouvert = T.lie;
    int cle = T.s * 1000 + T.q * 100 + (int)T.pression * 10 + T.lie * 2 + T.aveu;
    if (cle != T.cle) { Game tmp = *g; ai_repondre(&tmp, T.s, T.q, T.rep, sizeof T.rep); T.cle = cle; }
    int cache = ai_cache_quelque_chose(g, T.s, T.q), seuil = ai_seuil_effectif(g, T.s, T.q);
    Declaration d = ai_decider_declaration(g, T.s, T.q);

    Rectangle F = { 460, 100, 780, 520 };
    panneau_hud(F, C_NEON, "FLUX DE DÉCISION (calculé par le vrai code de ai.c)");
    char b[200];
    Rectangle n1 = { F.x + 250, F.y + 28, 280, 56 };
    noeud(n1, "Le suspect a-t-il quelque chose à cacher sur cette question ?", 1, C_NEON);
    snprintf(b, sizeof b, "%s", cache ? "OUI" : "NON"); txt_c(F_UI, 21, b, n1.x + n1.width / 2, n1.y + n1.height + 6, cache ? C_ORANGE : C_VERT);
    DrawLineEx((Vector2){n1.x + 60, n1.y + n1.height}, (Vector2){F.x + 150, F.y + 130}, 2, cache ? Fade(C_GRIS, 0.5f) : C_VERT);
    DrawLineEx((Vector2){n1.x + 220, n1.y + n1.height}, (Vector2){F.x + 600, F.y + 130}, 2, cache ? C_ORANGE : Fade(C_GRIS, 0.5f));
    Rectangle nv = { F.x + 30, F.y + 130, 240, 70 };
    noeud(nv, "Il dit la vérité (et admet son mobile s’il en a un).", !cache, C_VERT);
    Rectangle n2 = { F.x + 480, F.y + 130, 270, 84 };
    snprintf(b, sizeof b, "Pression (%d) ≥ seuil (%d) ?", (int)T.pression, seuil); noeud(n2, b, cache, C_ORANGE);
    int craque = (int)T.pression >= seuil;
    DrawLineEx((Vector2){n2.x + 50, n2.y + n2.height}, (Vector2){F.x + 440, F.y + 260}, 2, cache && craque ? C_ROUGE : Fade(C_GRIS, 0.5f));
    DrawLineEx((Vector2){n2.x + 220, n2.y + n2.height}, (Vector2){F.x + 640, F.y + 260}, 2, cache && !craque ? C_ROUGE : Fade(C_GRIS, 0.5f));
    noeud((Rectangle){F.x + 320, F.y + 260, 200, 56}, "OUI : il avoue.", cache && craque, C_ROUGE);
    noeud((Rectangle){F.x + 550, F.y + 260, 200, 56}, "NON : il ment.", cache && !craque, C_ROUGE);
    int base = g->params.seuil_pression, pers = g->suspects[T.s].personnalite;
    snprintf(b, sizeof b, "Seuil effectif = base %d  %s  %s  %s  = %d", base, pers == NERVEUX ? "- 1 (nerveux)" : (pers == INTELLIGENT ? "+ 1 (intelligent)" : "+ 0 (personnalité)"), T.lie ? "- 1 (indice lié)" : "+ 0", T.aveu ? "- 1 (aveu antérieur)" : "+ 0", seuil);
    txt(F_UI_M, 17, b, F.x + 24, F.y + 340, C_TEXTE_DOUX);
    static const char *DN[] = {"?", "VÉRITÉ", "MENSONGE", "AVEU"};
    snprintf(b, sizeof b, "Déclaration retenue : %s", DN[d & 3]); txt(F_TITRE, 24, b, F.x + 24, F.y + 372, d == DECL_VERITE ? C_VERT : (d == DECL_AVEU ? C_ORANGE : C_ROUGE));
    DrawRectangle((int)F.x + 20, (int)F.y + 412, (int)F.width - 40, 96, (Color){6, 8, 20, 255});
    txt(F_HUD, 10, "RÉPONSE GÉNÉRÉE", F.x + 28, F.y + 416, C_NEON);
    para(F_LECTURE, 22, T.rep, F.x + 28, F.y + 434, F.width - 56, C_TEXTE, 1.2f, -1);
}

/* ====================================================================
   HUB ET DISPATCH
   ==================================================================== */
static void mini_icone(int i, Rectangle r)
{
    float cx = r.x + r.width / 2, cy = r.y + r.height / 2, t = temps();
    switch (i) {
    case LAB_NEURONE: DrawCircle((int)cx, (int)cy, 14, C_NEON); for (int k = 0; k < 3; k++) DrawLineEx((Vector2){cx - 46, cy - 24 + (float)k * 24}, (Vector2){cx - 14, cy}, 2, Fade(C_NEON, 0.7f)); DrawLineEx((Vector2){cx + 14, cy}, (Vector2){cx + 46, cy}, 2, C_OR); break;
    case LAB_RESEAU: for (int l = 0; l < 3; l++) for (int k = 0; k < 3; k++) { DrawCircle((int)(cx - 40 + (float)l * 40), (int)(cy - 26 + (float)k * 26), 6, l == 1 ? C_NEON2 : C_NEON); if (l) for (int m = 0; m < 3; m++) DrawLineEx((Vector2){cx - 80 + (float)l * 40, cy - 26 + (float)m * 26}, (Vector2){cx - 40 + (float)l * 40, cy - 26 + (float)k * 26}, 1, Fade(C_NEON, 0.35f)); } break;
    case LAB_REGRESSION: for (int k = 0; k < 7; k++) DrawCircle((int)(cx - 50 + (float)k * 16), (int)(cy + 26 - (float)k * 8 + (float)((k * 7) % 5) * 3 - 6), 3, C_OR_CLAIR); DrawLineEx((Vector2){cx - 54, cy + 30}, (Vector2){cx + 54, cy - 28}, 3, C_NEON); break;
    case LAB_SURAPP: for (int k = 0; k < 60; k++) { float x = -50 + (float)k * 1.7f; DrawCircle((int)(cx + x), (int)(cy + 20 * sinf(x * 0.12f) + (k % 2) * 3), 1, C_OR_CLAIR); } break;
    case LAB_CLUSTER: for (int c = 0; c < 3; c++) for (int k = 0; k < 6; k++) DrawCircle((int)(cx - 34 + (float)c * 34 + 10 * cosf((float)k * 1.1f)), (int)(cy - 14 + (float)(c % 2) * 28 + 10 * sinf((float)k * 1.1f)), 3, PAL[c]); break;
    case LAB_RL: for (int k = 0; k < 4; k++) DrawRectangle((int)(cx - 44 + (float)k * 24), (int)(cy - 12), 20, 20, k == 3 ? C_OR : (Color){30, 40, 70, 255}); DrawCircle((int)(cx - 34 + 24 * fmodf(t, 4.0f)), (int)cy - 2, 7, C_NEON2); break;
    case LAB_NLP: txt_c(F_MONO, 16, "qui|est|le", cx, cy - 22, C_NEON2); txt_c(F_MONO, 16, "coupable", cx, cy, C_NEON); DrawRectangle((int)cx - 40, (int)cy + 26, 80, 6, C_OR); break;
    case LAB_LM: txt_c(F_MONO, 15, "le chat ...", cx, cy - 16, C_TEXTE); for (int k = 0; k < 3; k++) DrawRectangle((int)cx - 40, (int)cy + 8 + k * 10, 80 - k * 24, 6, Fade(C_NEON, 0.8f - (float)k * 0.2f)); break;
    case LAB_BIAIS: DrawRectangle((int)cx - 40, (int)cy - 4, 30, 30, C_NEON); DrawRectangle((int)cx + 10, (int)cy + 12, 30, 14, C_ORANGE); DrawLineEx((Vector2){cx - 50, cy + 28}, (Vector2){cx + 50, cy + 28}, 2, C_TEXTE); break;
    default: DrawRectangleLines((int)cx - 30, (int)cy - 28, 60, 20, C_NEON); DrawLineEx((Vector2){cx, cy - 8}, (Vector2){cx - 30, cy + 10}, 2, C_OR); DrawLineEx((Vector2){cx, cy - 8}, (Vector2){cx + 30, cy + 10}, 2, C_OR); DrawRectangleLines((int)cx - 50, (int)cy + 10, 40, 18, C_VERT); DrawRectangleLines((int)cx + 10, (int)cy + 10, 40, 18, C_ROUGE); break;
    }
}

static int labo_defis(int i)    /* nombre de défis relevés liés à un labo */
{
    const Profil *p = &ui.profil; int n = 0;
    if (i == LAB_RESEAU)  n = ((p->defis >> DEFI_XOR) & 1) + ((p->defis >> DEFI_CERCLES) & 1) + ((p->defis >> DEFI_SPIRALE) & 1);
    if (i == LAB_SURAPP)  n = (p->defis >> DEFI_SURAPP) & 1;
    if (i == LAB_RL)      n = (p->defis >> DEFI_RL) & 1;
    if (i == LAB_BIAIS)   n = (p->defis >> DEFI_BIAIS) & 1;
    return n;
}

void ecran_labo(void)
{
    fond_ecran(FOND_NEURAL);
    titre_ecran("Laboratoire de l’IA");
    para(F_UI_M, 19, "Dix expériences interactives. Chaque algorithme est réel : c’est le même code qui fait vivre l’IA du jeu.", 60, 84, 1000, C_TEXTE_DOUX, 1.2f, -1);
    for (int i = 0; i < NB_LABS; i++) {
        Rectangle r = { 40 + (float)(i % 5) * 240, 120 + (float)(i / 5) * 250, 228, 236 };
        float h = hov_anim(r, 1);
        panneau_hud(r, i == LAB_ARBRE ? C_OR : C_NEON, NULL);
        lueur(r.x + r.width / 2, r.y + 70, 130, C_NEON, 0.10f + 0.12f * h);
        mini_icone(i, (Rectangle){r.x + 24, r.y + 18, r.width - 48, 100});
        int taille = 21; while (txt_w(F_TITRE, taille, LABO_NOMS[i]) > r.width - 20 && taille > 12) taille--;
        txt_c(F_TITRE, taille, LABO_NOMS[i], r.x + r.width / 2, r.y + 124, C_TEXTE);
        para(F_UI_M, 16, LABO_DESC[i], r.x + 14, r.y + 152, r.width - 28, C_TEXTE_DOUX, 1.15f, -1);
        int nd = labo_defis(i);
        if (nd) { char b[32]; snprintf(b, sizeof b, "défi%s relevé%s : %d", nd > 1 ? "s" : "", nd > 1 ? "s" : "", nd); txt_c(F_UI, 13, b, r.x + r.width / 2, r.y + r.height - 20, C_VERT); }
        if (survol(r) && clic()) { ui.labo = i; son(SND_CLIC); aller(E_LABO_DETAIL); }
    }
    bouton_retour(E_MENU);
    if (bouton_s((Rectangle){1040, 652, 200, 48}, "Défis & Quiz", 1, STYLE_NEON)) aller(E_DEFIS);
}

void ecran_labo_detail(void)
{
    fond_ecran(FOND_NEURAL);
    int l = ui.labo < 0 || ui.labo >= NB_LABS ? 0 : ui.labo;
    titre_ecran(LABO_NOMS[l]);
    switch (l) {
    case LAB_NEURONE: lab_neurone(); break;
    case LAB_RESEAU: lab_reseau(); break;
    case LAB_REGRESSION: lab_regression(); break;
    case LAB_SURAPP: lab_surapp(); break;
    case LAB_CLUSTER: lab_cluster(); break;
    case LAB_RL: lab_rl(); break;
    case LAB_NLP: lab_nlp(); break;
    case LAB_LM: lab_lm(); break;
    case LAB_BIAIS: lab_biais(); break;
    default: lab_arbre(); break;
    }
    bouton_retour(E_LABO);
    if (bouton_s((Rectangle){196, 652, 260, 48}, "Fiche du Codex liée", 1, STYLE_NEON)) carte_fiche_codex(l);
}

/* Prépare un laboratoire pour les captures automatiques (mode QA) : lance les apprentissages. */
void labo_qa_demarrer(int lab)
{
    if (lab == LAB_RESEAU) { M.marche = 1; }
    if (lab == LAB_REGRESSION) { G.auto_ = 1; }
    if (lab == LAB_CLUSTER) { K.auto_ = 1; K.mode = 0; }
    if (lab == LAB_RL) { R.marche = 1; R.vit = 40; R.chemin = 1; }
    if (lab == LAB_SURAPP) { S.deg = 9; }
}
