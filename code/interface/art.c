/* art.c - illustrations 100 % procédurales (aucune image externe) :
   portraits des suspects, scènes du briefing, icônes d'indices et de pièces, manoir, détective. */

#include <math.h>
#include <stdio.h>
#include "theme.h"

static void ell(float x, float y, float rx, float ry, Color c) { DrawEllipse((int)x, (int)y, rx, ry, c); }
static Color teinte(Color c, float k) /* k<1 assombrit, k>1 éclaircit */
{
    float v = k > 1 ? 255.0f : 0.0f, t = k > 1 ? k - 1 : 1 - k;
    return (Color){ (unsigned char)(c.r + (v - c.r) * t), (unsigned char)(c.g + (v - c.g) * t),
                    (unsigned char)(c.b + (v - c.b) * t), c.a };
}

/* ====================================================================
   PORTRAITS  (0 Adam, 1 Sarah, 2 Youssef, 3 Lina, 4 Daniel)
   ==================================================================== */
typedef struct { Color peau, cheveux, veste, chemise; int longs, lunettes, barbe, ronde; } Look;
static const Look LOOKS[5] = {
    {{222,180,150,255}, { 30, 24, 24,255}, { 52, 54, 68,255}, {200,200,210,255}, 0, 0, 0, 0},
    {{232,196,170,255}, { 82, 50, 34,255}, { 38, 74, 84,255}, {225,220,215,255}, 1, 1, 0, 1},
    {{190,140,106,255}, { 24, 18, 16,255}, { 30, 30, 40,255}, {120,120,140,255}, 0, 0, 1, 0},
    {{214,170,140,255}, {104, 62, 42,255}, { 46, 50, 98,255}, {220,200,190,255}, 1, 0, 0, 0},
    {{224,190,164,255}, {176,176,184,255}, { 34, 44, 74,255}, {235,235,240,255}, 0, 1, 0, 0},
};

void art_portrait(Rectangle r, int s, float stress, int sel)
{
    if (s < 0 || s > 4) s = 0;
    const Look *L = &LOOKS[s];
    float t = temps();
    float w = r.width, h = r.height;
    float cx = r.x + w / 2, respir = sinf(t * 1.6f + (float)s) * 1.4f;
    float cy = r.y + h * 0.42f + respir;
    float rx = w * 0.19f, ry = w * 0.235f;

    BeginScissorMode((int)r.x, (int)r.y, (int)r.width, (int)r.height);
    DrawRectangleGradientV((int)r.x, (int)r.y, (int)w, (int)h, (Color){26, 22, 48, 255}, (Color){8, 8, 16, 255});
    lueur(cx, cy - ry * 0.2f, w * 0.75f, (Color){120, 90, 220, 255}, 0.28f);
    lueur(cx - w * 0.3f, r.y + h * 0.2f, w * 0.5f, C_OR, 0.10f);

    /* cheveux longs (arrière) */
    if (L->longs) {
        ell(cx, cy + ry * 0.15f, rx * 1.28f, ry * 1.32f, teinte(L->cheveux, 0.8f));
        DrawRectangle((int)(cx - rx * 1.28f), (int)(cy + ry * 0.1f), (int)(rx * 2.56f), (int)(ry * 1.25f), teinte(L->cheveux, 0.8f));
    }
    /* épaules + veste */
    ell(cx, r.y + h * 1.0f + respir, w * 0.47f, h * 0.30f, L->veste);
    ell(cx - w * 0.08f, r.y + h * 0.93f, w * 0.30f, h * 0.20f, teinte(L->veste, 1.12f));
    /* chemise / col */
    tri((Vector2){cx - rx * 0.75f, cy + ry * 1.05f}, (Vector2){cx, r.y + h * 0.93f}, (Vector2){cx + rx * 0.75f, cy + ry * 1.05f}, L->chemise);
    tri((Vector2){cx - rx * 0.9f, cy + ry * 1.0f}, (Vector2){cx - rx * 0.1f, r.y + h * 0.97f}, (Vector2){cx - rx * 0.1f, cy + ry * 1.15f}, teinte(L->veste, 0.85f));
    tri((Vector2){cx + rx * 0.9f, cy + ry * 1.0f}, (Vector2){cx + rx * 0.1f, cy + ry * 1.15f}, (Vector2){cx + rx * 0.1f, r.y + h * 0.97f}, teinte(L->veste, 0.85f));
    /* cou */
    DrawRectangle((int)(cx - rx * 0.42f), (int)(cy + ry * 0.7f), (int)(rx * 0.84f), (int)(ry * 0.55f), teinte(L->peau, 0.82f));
    /* tête */
    ell(cx, cy, rx, ry, L->peau);
    ell(cx - rx * 0.15f, cy - ry * 0.05f, rx * 0.78f, ry * 0.85f, teinte(L->peau, 1.06f));
    /* oreilles */
    ell(cx - rx * 0.98f, cy + ry * 0.05f, rx * 0.13f, ry * 0.2f, teinte(L->peau, 0.9f));
    ell(cx + rx * 0.98f, cy + ry * 0.05f, rx * 0.13f, ry * 0.2f, teinte(L->peau, 0.9f));
    /* cheveux (calotte) puis front qui dessine la racine */
    float haut = L->longs ? 0.58f : 0.62f;
    ell(cx, cy - ry * 0.58f, rx * 1.06f, ry * haut, L->cheveux);
    ell(cx, cy + ry * 0.10f, rx * 0.90f, ry * 0.80f, L->peau);
    ell(cx - rx * 0.12f, cy + ry * 0.05f, rx * 0.74f, ry * 0.74f, teinte(L->peau, 1.06f));
    if (s == 0) { /* mèche rabattue */
        tri((Vector2){cx - rx * 0.9f, cy - ry * 0.42f}, (Vector2){cx + rx * 0.75f, cy - ry * 0.66f}, (Vector2){cx - rx * 0.05f, cy - ry * 0.30f}, L->cheveux);
    }
    if (s == 4) { /* tempes grises */
        ell(cx - rx * 0.92f, cy - ry * 0.1f, rx * 0.12f, ry * 0.3f, L->cheveux);
        ell(cx + rx * 0.92f, cy - ry * 0.1f, rx * 0.12f, ry * 0.3f, L->cheveux);
    }
    if (s == 2) { for (int i = 0; i < 7; i++) DrawCircleV((Vector2){cx - rx * 0.85f + rx * 0.28f * (float)i, cy - ry * 0.88f + 3.0f * sinf((float)i * 2.0f)}, rx * 0.17f, L->cheveux); }
    /* yeux */
    float blink = fmodf(t + (float)s * 1.3f, 4.2f) < 0.12f ? 0.15f : 1.0f;
    float ey = cy - ry * 0.02f, ex = rx * 0.40f;
    for (int k = -1; k <= 1; k += 2) {
        float x = cx + (float)k * ex;
        ell(x, ey, rx * 0.17f, ry * 0.085f * blink, (Color){240, 238, 232, 255});
        float dx = sinf(t * 0.6f + (float)s) * rx * 0.03f;
        ell(x + dx, ey, rx * 0.075f, ry * 0.075f * blink, (Color){34, 26, 22, 255});
        float incl = stress * ry * 0.06f;
        DrawLineEx((Vector2){x - (float)k * rx * 0.2f, ey - ry * 0.17f - (float)k * -incl * 0.0f}, (Vector2){x + (float)k * rx * 0.2f, ey - ry * 0.17f - incl}, 2.2f, teinte(L->cheveux, 1.0f));
    }
    /* nez, bouche */
    DrawLineEx((Vector2){cx, ey + ry * 0.05f}, (Vector2){cx - rx * 0.07f, cy + ry * 0.33f}, 1.6f, teinte(L->peau, 0.76f));
    float bm = stress * ry * 0.03f, my = cy + ry * 0.52f;
    DrawLineEx((Vector2){cx - rx * 0.22f, my + bm}, (Vector2){cx + rx * 0.22f, my + bm * 0.3f}, 2.2f, teinte(L->peau, 0.55f));
    /* barbe */
    if (L->barbe) {
        ell(cx, cy + ry * 0.62f, rx * 0.88f, ry * 0.42f, teinte(L->cheveux, 1.0f));
        ell(cx, cy + ry * 0.38f, rx * 0.46f, ry * 0.16f, L->peau);
        DrawLineEx((Vector2){cx - rx * 0.22f, my - ry * 0.02f}, (Vector2){cx + rx * 0.22f, my - ry * 0.02f + bm * 0.3f}, 2.2f, (Color){90, 50, 46, 255});
    }
    /* lunettes */
    if (L->lunettes) {
        Color mc = (Color){30, 26, 30, 255};
        if (L->ronde) {
            DrawRing((Vector2){cx - ex, ey}, rx * 0.25f, rx * 0.285f, 0, 360, 24, mc);
            DrawRing((Vector2){cx + ex, ey}, rx * 0.25f, rx * 0.285f, 0, 360, 24, mc);
        } else {
            DrawRectangleLinesEx((Rectangle){cx - ex - rx * 0.27f, ey - ry * 0.11f, rx * 0.54f, ry * 0.22f}, 2.2f, mc);
            DrawRectangleLinesEx((Rectangle){cx + ex - rx * 0.27f, ey - ry * 0.11f, rx * 0.54f, ry * 0.22f}, 2.2f, mc);
        }
        DrawLineEx((Vector2){cx - ex + rx * 0.27f, ey}, (Vector2){cx + ex - rx * 0.27f, ey}, 2, mc);
    }
    if (stress > 0.55f)   /* goutte de sueur */
        tri((Vector2){cx + rx * 0.7f, cy - ry * 0.45f + fmodf(t * 8, 12.0f)}, (Vector2){cx + rx * 0.64f, cy - ry * 0.35f + fmodf(t * 8, 12.0f)},
                     (Vector2){cx + rx * 0.76f, cy - ry * 0.35f + fmodf(t * 8, 12.0f)}, (Color){150, 210, 240, 190});
    vignette(0.0f);
    DrawRectangleGradientV((int)r.x, (int)(r.y + h * 0.7f), (int)w, (int)(h * 0.3f), (Color){0, 0, 0, 0}, (Color){0, 0, 0, 160});
    EndScissorMode();

    if (sel) {
        lueur(r.x + w / 2, r.y + h / 2, fmaxf(w, h) * 0.85f, C_OR, 0.30f + 0.12f * sinf(t * 3));
        DrawRectangleLinesEx(r, 3, C_OR_CLAIR);
    } else DrawRectangleLinesEx(r, 2, (Color){120, 90, 40, 255});
    DrawRectangleLinesEx((Rectangle){r.x + 4, r.y + 4, w - 8, h - 8}, 1, Fade(C_OR, 0.35f));
}

/* ====================================================================
   MANOIR, DÉTECTIVE
   ==================================================================== */
void art_manoir(float x, float y, float k, float t)
{
    Color mur = {30, 27, 38, 255}, toit = {21, 19, 28, 255};
    /* corps central */
    DrawRectangle((int)(x + 120 * k), (int)(y + 70 * k), (int)(240 * k), (int)(190 * k), mur);
    tri((Vector2){x + 100 * k, y + 72 * k}, (Vector2){x + 240 * k, y - 10 * k}, (Vector2){x + 380 * k, y + 72 * k}, toit);
    DrawRectangle((int)(x + 20 * k), (int)(y + 120 * k), (int)(110 * k), (int)(140 * k), teinte(mur, 0.9f));
    DrawRectangle((int)(x + 350 * k), (int)(y + 110 * k), (int)(120 * k), (int)(150 * k), teinte(mur, 0.9f));
    tri((Vector2){x + 10 * k, y + 122 * k}, (Vector2){x + 75 * k, y + 80 * k}, (Vector2){x + 140 * k, y + 122 * k}, toit);
    tri((Vector2){x + 340 * k, y + 112 * k}, (Vector2){x + 410 * k, y + 70 * k}, (Vector2){x + 480 * k, y + 112 * k}, toit);
    DrawRectangle((int)(x + 150 * k), (int)(y + 10 * k), (int)(18 * k), (int)(50 * k), toit);
    DrawRectangle((int)(x + 320 * k), (int)(y + 20 * k), (int)(18 * k), (int)(40 * k), toit);
    /* fenêtres */
    float wx[] = {150, 200, 250, 300, 40, 90, 372, 420};
    float wy[] = {100, 100, 100, 100, 150, 150, 140, 140};
    for (int i = 0; i < 8; i++) {
        for (int r = 0; r < 2; r++) {
            float fx = x + wx[i] * k, fy = y + (wy[i] + (float)r * 60) * k;
            float on = 0.5f + 0.5f * sinf(t * (0.4f + 0.13f * (float)i) + (float)(i * r * 2));
            int allume = ((i * 3 + r * 5) % 4) != 0;
            Color c = allume ? (Color){(unsigned char)(200 + 40 * on), (unsigned char)(130 + 40 * on), 50, 255} : (Color){22, 24, 40, 255};
            DrawRectangle((int)fx, (int)fy, (int)(22 * k), (int)(34 * k), c);
            if (allume) lueur(fx + 11 * k, fy + 17 * k, 34 * k, C_ORANGE, 0.14f);
            DrawRectangle((int)(fx + 10 * k), (int)fy, (int)fmaxf(1, 2 * k), (int)(34 * k), mur);
        }
    }
    /* porte */
    DrawRectangle((int)(x + 218 * k), (int)(y + 190 * k), (int)(44 * k), (int)(70 * k), (Color){6, 6, 12, 255});
    DrawCircle((int)(x + 240 * k), (int)(y + 190 * k), 22 * k, (Color){6, 6, 12, 255});
}

void art_detective(float x, float y, float k)
{
    float t = temps();
    Color mant = {10, 10, 16, 255};
    /* lumière de contour */
    lueur(x + 40 * k, y + 120 * k, 220 * k, C_VIOLET_VIF, 0.14f);
    ell(x, y + 330 * k, 105 * k, 200 * k, mant);
    tri((Vector2){x - 125 * k, y + 520 * k}, (Vector2){x + 125 * k, y + 520 * k}, (Vector2){x, y + 150 * k}, mant);
    ell(x, y + 140 * k, 48 * k, 62 * k, mant);
    /* chapeau */
    ell(x, y + 70 * k, 120 * k, 20 * k, (Color){14, 14, 22, 255});
    DrawRectangle((int)(x - 58 * k), (int)(y + 0 * k), (int)(116 * k), (int)(72 * k), (Color){14, 14, 22, 255});
    ell(x, y + 2 * k, 58 * k, 14 * k, (Color){20, 20, 30, 255});
    DrawRectangle((int)(x - 58 * k), (int)(y + 44 * k), (int)(116 * k), (int)(9 * k), (Color){60, 30, 80, 255});
    /* reflet sur la silhouette */
    DrawLineEx((Vector2){x + 120 * k, y + 200 * k}, (Vector2){x + 150 * k, y + 480 * k}, 2, Fade(C_VIOLET_VIF, 0.35f + 0.1f * sinf(t)));
    DrawLineEx((Vector2){x + 60 * k, y + 90 * k}, (Vector2){x + 116 * k, y + 70 * k}, 2, Fade(C_VIOLET_VIF, 0.5f));
}

/* ====================================================================
   SCÈNES DU BRIEFING
   ==================================================================== */
static void scene_baie_serveurs(Rectangle r, float t)
{
    DrawRectangleGradientV((int)r.x, (int)r.y, (int)r.width, (int)r.height, (Color){6, 10, 24, 255}, (Color){2, 2, 8, 255});
    for (int i = 0; i < 6; i++) {
        float x = r.x + 20 + (float)i * (r.width - 40) / 6.0f, w = (r.width - 40) / 6.0f - 12;
        DrawRectangle((int)x, (int)(r.y + 24), (int)w, (int)(r.height - 48), (Color){14, 18, 34, 255});
        DrawRectangleLines((int)x, (int)(r.y + 24), (int)w, (int)(r.height - 48), (Color){40, 70, 110, 255});
        for (int j = 0; j < 12; j++) {
            float y = r.y + 34 + (float)j * (r.height - 70) / 12.0f;
            DrawRectangle((int)(x + 6), (int)y, (int)(w - 12), 5, (Color){24, 30, 50, 255});
            int on = ((int)(t * 3 + (float)(i * 5 + j * 3)) % 7) < 3;
            DrawCircle((int)(x + w - 12), (int)(y + 2), 2, on ? C_NEON : (Color){20, 60, 70, 255});
            if (on) lueur(x + w - 12, y + 2, 10, C_NEON, 0.35f);
        }
    }
    lueur(r.x + r.width / 2, r.y + r.height / 2, r.width * 0.6f, C_VIOLET_VIF, 0.16f);
}

void art_scene(int sc, Rectangle r)
{
    float t = temps();
    BeginScissorMode((int)r.x, (int)r.y, (int)r.width, (int)r.height);
    switch (sc) {
    case 0: { /* la bibliothèque, la scène du crime */
        DrawRectangleGradientV((int)r.x, (int)r.y, (int)r.width, (int)r.height, (Color){34, 22, 18, 255}, (Color){10, 6, 6, 255});
        for (int i = 0; i < 5; i++) {   /* étagères */
            float x = r.x + 10 + (float)i * r.width / 5.0f;
            DrawRectangle((int)x, (int)r.y + 6, (int)(r.width / 5.0f - 14), (int)(r.height * 0.5f), (Color){22, 12, 8, 255});
            for (int j = 0; j < 4; j++) for (int b = 0; b < 8; b++)
                DrawRectangle((int)(x + 4 + (float)b * 9), (int)(r.y + 12 + (float)j * 26 + (float)((b * 7 + i) % 5)), 6, (int)(20 - (b * 3 + j) % 6),
                              (Color){(unsigned char)(70 + (b * 29 + j * 13) % 90), (unsigned char)(30 + (b * 17) % 40), (unsigned char)(24 + (i * 20) % 40), 255});
        }
        ell(r.x + r.width * 0.5f, r.y + r.height * 0.82f, r.width * 0.45f, r.height * 0.16f, (Color){92, 24, 30, 255});
        ell(r.x + r.width * 0.5f, r.y + r.height * 0.82f, r.width * 0.38f, r.height * 0.11f, (Color){120, 40, 40, 255});
        /* corps sous un drap */
        ell(r.x + r.width * 0.46f, r.y + r.height * 0.80f, r.width * 0.26f, r.height * 0.09f, (Color){228, 226, 220, 255});
        ell(r.x + r.width * 0.30f, r.y + r.height * 0.78f, r.width * 0.06f, r.height * 0.07f, (Color){240, 238, 232, 255});
        DrawCircle((int)(r.x + r.width * 0.52f), (int)(r.y + r.height * 0.80f), 6, (Color){150, 20, 26, 255});
        /* verre renversé */
        tri((Vector2){r.x + r.width * 0.80f, r.y + r.height * 0.88f}, (Vector2){r.x + r.width * 0.88f, r.y + r.height * 0.88f}, (Vector2){r.x + r.width * 0.84f, r.y + r.height * 0.80f}, Fade(WHITE, 0.55f));
        ell(r.x + r.width * 0.86f, r.y + r.height * 0.92f, 16, 5, (Color){140, 20, 30, 220});
        /* lampe */
        lueur(r.x + r.width * 0.88f, r.y + r.height * 0.28f, 150, C_ORANGE, 0.28f + 0.05f * sinf(t * 6));
        DrawRectangle((int)(r.x + r.width * 0.875f), (int)(r.y + r.height * 0.28f), 6, 50, (Color){30, 20, 14, 255});
        break; }
    case 1: { /* le manoir sous la lune */
        DrawRectangleGradientV((int)r.x, (int)r.y, (int)r.width, (int)r.height, (Color){18, 22, 50, 255}, (Color){6, 6, 14, 255});
        DrawCircle((int)(r.x + r.width * 0.82f), (int)(r.y + 50), 26, (Color){230, 230, 214, 255});
        lueur(r.x + r.width * 0.82f, r.y + 50, 130, (Color){180, 190, 255, 255}, 0.35f);
        float k = r.width / 560.0f;
        art_manoir(r.x + r.width * 0.5f - 240 * k, r.y + r.height - 270 * k, k, t);
        DrawRectangle((int)r.x, (int)(r.y + r.height - 20), (int)r.width, 20, (Color){4, 4, 8, 255});
        break; }
    case 2: { /* Richard : buste à la lampe */
        DrawRectangleGradientV((int)r.x, (int)r.y, (int)r.width, (int)r.height, (Color){30, 20, 16, 255}, (Color){8, 6, 8, 255});
        lueur(r.x + r.width * 0.25f, r.y + r.height * 0.3f, 190, C_ORANGE, 0.3f);
        float cx = r.x + r.width * 0.62f, cy = r.y + r.height * 0.42f;
        ell(cx, r.y + r.height * 1.02f, r.width * 0.34f, r.height * 0.34f, (Color){26, 28, 40, 255});
        ell(cx, cy, r.width * 0.12f, r.height * 0.21f, (Color){200, 160, 130, 255});
        ell(cx, cy - r.height * 0.14f, r.width * 0.125f, r.height * 0.11f, (Color){180, 180, 186, 255});
        ell(cx, cy - r.height * 0.05f, r.width * 0.10f, r.height * 0.15f, (Color){206, 166, 136, 255});
        DrawRectangle((int)(r.x + 12), (int)(r.y + r.height * 0.82f), (int)(r.width * 0.44f), 10, (Color){60, 40, 28, 255});
        for (int i = 0; i < 3; i++) DrawRectangle((int)(r.x + 26 + (float)i * 6), (int)(r.y + r.height * 0.76f - (float)i * 2), 70, 8, (Color){210, 196, 160, 255});
        break; }
    case 3: scene_baie_serveurs(r, t); break;
    case 4: { /* cinq silhouettes */
        DrawRectangleGradientV((int)r.x, (int)r.y, (int)r.width, (int)r.height, (Color){22, 16, 40, 255}, (Color){6, 6, 12, 255});
        float pw = r.width / 5.0f;
        for (int i = 0; i < 5; i++) {
            Rectangle p = { r.x + (float)i * pw + 5, r.y + 10, pw - 10, r.height - 20 };
            EndScissorMode();
            art_portrait(p, i, 0, 0);
            BeginScissorMode((int)r.x, (int)r.y, (int)r.width, (int)r.height);
        }
        break; }
    default: { /* terminal MNÉMOSYNE */
        DrawRectangleGradientV((int)r.x, (int)r.y, (int)r.width, (int)r.height, (Color){4, 12, 20, 255}, (Color){2, 4, 10, 255});
        for (int y = (int)r.y; y < (int)(r.y + r.height); y += 4) DrawLine((int)r.x, y, (int)(r.x + r.width), y, (Color){0, 0, 0, 60});
        txt(F_MONO, 20, "> MNÉMOSYNE v3.0", r.x + 18, r.y + 18, C_NEON);
        txt(F_MONO, 18, "> module d'analyse restreint : ACTIF", r.x + 18, r.y + 46, C_NEON);
        txt(F_MONO, 18, "> protocole SPHINX : [VERROUILLÉ]", r.x + 18, r.y + 72, (Color){255, 120, 140, 255});
        txt(F_MONO, 18, "> habilitation requise : 5", r.x + 18, r.y + 98, C_NEON);
        if (fmodf(t, 1.0f) < 0.55f) DrawRectangle((int)(r.x + 18), (int)(r.y + 128), 12, 20, C_NEON);
        lueur(r.x + r.width * 0.75f, r.y + r.height * 0.6f, 150, C_NEON, 0.12f);
        break; }
    }
    vignette(0.0f);
    DrawRectangleGradientH((int)r.x, (int)r.y, 30, (int)r.height, (Color){0, 0, 0, 120}, (Color){0, 0, 0, 0});
    DrawRectangleGradientH((int)(r.x + r.width - 30), (int)r.y, 30, (int)r.height, (Color){0, 0, 0, 0}, (Color){0, 0, 0, 120});
    EndScissorMode();
    DrawRectangleLinesEx(r, 3, (Color){220, 205, 170, 255});
}

/* ====================================================================
   ICÔNES
   ==================================================================== */
void art_icone_indice(int cat, Rectangle r, Color c)
{
    float cx = r.x + r.width / 2, cy = r.y + r.height / 2, u = fminf(r.width, r.height) / 2.0f;
    switch (cat) {
    case 0: /* empreinte */
        for (int i = 1; i <= 5; i++) {
            float rr = u * 0.18f * (float)i;
            DrawRing((Vector2){cx, cy + u * 0.05f}, rr, rr + 2.4f, 200.0f + (float)i * 6, 340.0f - (float)i * 4 + (i % 2 ? 0 : 20), 20, c);
            DrawRing((Vector2){cx, cy + u * 0.05f}, rr, rr + 2.4f, 20.0f + (float)i * 4, 160.0f - (float)i * 6, 20, c);
        }
        DrawLineEx((Vector2){cx, cy + u * 0.1f}, (Vector2){cx, cy + u * 0.8f}, 2.4f, c);
        break;
    case 1: /* lettre */
        DrawRectangleLinesEx((Rectangle){cx - u * 0.8f, cy - u * 0.5f, u * 1.6f, u * 1.0f}, 2.4f, c);
        DrawLineEx((Vector2){cx - u * 0.8f, cy - u * 0.5f}, (Vector2){cx, cy + u * 0.1f}, 2.4f, c);
        DrawLineEx((Vector2){cx + u * 0.8f, cy - u * 0.5f}, (Vector2){cx, cy + u * 0.1f}, 2.4f, c);
        break;
    case 2: /* couteau */
        tri((Vector2){cx - u * 0.1f, cy + u * 0.05f}, (Vector2){cx + u * 0.85f, cy - u * 0.85f}, (Vector2){cx + u * 0.2f, cy + u * 0.15f}, c);
        DrawLineEx((Vector2){cx - u * 0.1f, cy + u * 0.1f}, (Vector2){cx - u * 0.75f, cy + u * 0.75f}, 7, teinte(c, 0.6f));
        DrawLineEx((Vector2){cx - u * 0.25f, cy - u * 0.08f}, (Vector2){cx + u * 0.18f, cy + u * 0.33f}, 3, c);
        break;
    case 3: /* témoin : œil */
        for (int i = -1; i <= 1; i += 2) DrawLineEx((Vector2){cx - u * 0.9f, cy}, (Vector2){cx, cy + (float)i * u * 0.55f}, 2.4f, c);
        for (int i = -1; i <= 1; i += 2) DrawLineEx((Vector2){cx + u * 0.9f, cy}, (Vector2){cx, cy + (float)i * u * 0.55f}, 2.4f, c);
        DrawCircleLines((int)cx, (int)cy, u * 0.28f, c); DrawCircle((int)cx, (int)cy, u * 0.12f, c);
        break;
    case 4: /* bijou */
        DrawRing((Vector2){cx, cy + u * 0.2f}, u * 0.5f, u * 0.64f, 0, 360, 28, c);
        tri((Vector2){cx - u * 0.3f, cy - u * 0.28f}, (Vector2){cx, cy - u * 0.8f}, (Vector2){cx + u * 0.3f, cy - u * 0.28f}, c);
        break;
    case 5: /* photo */
        DrawRectangleLinesEx((Rectangle){cx - u * 0.75f, cy - u * 0.8f, u * 1.5f, u * 1.6f}, 2.4f, c);
        DrawCircle((int)cx, (int)(cy - u * 0.2f), u * 0.25f, c);
        ell(cx, cy + u * 0.6f, u * 0.45f, u * 0.3f, c);
        break;
    case 6: /* téléphone */
        DrawRectangleRoundedLines((Rectangle){cx - u * 0.42f, cy - u * 0.85f, u * 0.84f, u * 1.7f}, 0.25f, 6, c);
        DrawRectangle((int)(cx - u * 0.32f), (int)(cy - u * 0.65f), (int)(u * 0.64f), (int)(u * 1.15f), Fade(c, 0.35f));
        DrawCircle((int)cx, (int)(cy + u * 0.68f), u * 0.07f, c);
        break;
    default: /* robe */
        tri((Vector2){cx - u * 0.2f, cy - u * 0.85f}, (Vector2){cx - u * 0.75f, cy + u * 0.85f}, (Vector2){cx + u * 0.75f, cy + u * 0.85f}, c);
        tri((Vector2){cx - u * 0.2f, cy - u * 0.85f}, (Vector2){cx + u * 0.75f, cy + u * 0.85f}, (Vector2){cx + u * 0.2f, cy - u * 0.85f}, c);
        DrawRectangle((int)(cx - u * 0.3f), (int)(cy - u * 0.2f), (int)(u * 0.6f), 4, teinte(c, 0.5f));
        break;
    }
}

void art_icone_piece(int piece, Rectangle r, Color c)
{
    float cx = r.x + r.width / 2, cy = r.y + r.height / 2, u = fminf(r.width, r.height) / 2.0f;
    switch (piece) {
    case 0: /* bibliothèque : livres */
        for (int i = 0; i < 5; i++) {
            float h = u * (1.0f + 0.14f * (float)((i * 3) % 4));
            DrawRectangle((int)(cx - u * 0.9f + (float)i * u * 0.36f), (int)(cy + u * 0.8f - h), (int)(u * 0.3f), (int)h, i % 2 ? c : teinte(c, 0.7f));
        }
        DrawRectangle((int)(cx - u), (int)(cy + u * 0.8f), (int)(u * 2), 4, c);
        break;
    case 1: /* cuisine : marmite */
        DrawRectangleRounded((Rectangle){cx - u * 0.7f, cy - u * 0.2f, u * 1.4f, u * 0.9f}, 0.3f, 6, c);
        DrawRectangle((int)(cx - u * 0.8f), (int)(cy - u * 0.32f), (int)(u * 1.6f), 6, teinte(c, 0.7f));
        DrawRing((Vector2){cx - u * 0.82f, cy + u * 0.1f}, u * 0.1f, u * 0.18f, 0, 360, 12, c);
        DrawRing((Vector2){cx + u * 0.82f, cy + u * 0.1f}, u * 0.1f, u * 0.18f, 0, 360, 12, c);
        break;
    case 2: /* chambre : lit */
        DrawRectangle((int)(cx - u), (int)(cy + u * 0.1f), (int)(u * 2), (int)(u * 0.5f), c);
        DrawRectangle((int)(cx - u), (int)(cy - u * 0.5f), 6, (int)(u * 1.1f), teinte(c, 0.7f));
        DrawRectangleRounded((Rectangle){cx - u * 0.9f, cy - u * 0.15f, u * 0.6f, u * 0.28f}, 0.5f, 6, teinte(c, 1.3f));
        DrawRectangle((int)(cx + u * 0.95f), (int)(cy - u * 0.1f), 6, (int)(u * 0.7f), teinte(c, 0.7f));
        break;
    case 3: /* jardin : arbre */
        DrawRectangle((int)(cx - 4), (int)(cy + u * 0.1f), 8, (int)(u * 0.7f), teinte(c, 0.6f));
        DrawCircle((int)cx, (int)(cy - u * 0.25f), u * 0.6f, c);
        DrawCircle((int)(cx - u * 0.4f), (int)(cy + u * 0.05f), u * 0.4f, teinte(c, 0.85f));
        DrawCircle((int)(cx + u * 0.4f), (int)(cy + u * 0.05f), u * 0.4f, teinte(c, 0.85f));
        break;
    default: /* salon : canapé */
        DrawRectangleRounded((Rectangle){cx - u * 0.9f, cy - u * 0.45f, u * 1.8f, u * 0.7f}, 0.3f, 6, teinte(c, 0.8f));
        DrawRectangleRounded((Rectangle){cx - u * 1.0f, cy - u * 0.05f, u * 2.0f, u * 0.6f}, 0.3f, 6, c);
        DrawRectangle((int)(cx - u * 0.8f), (int)(cy + u * 0.55f), 5, (int)(u * 0.25f), teinte(c, 0.6f));
        DrawRectangle((int)(cx + u * 0.8f), (int)(cy + u * 0.55f), 5, (int)(u * 0.25f), teinte(c, 0.6f));
        break;
    }
}
