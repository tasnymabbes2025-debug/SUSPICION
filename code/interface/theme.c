/* theme.c - kit graphique de SUSPICION (Raylib) */

#include <math.h>
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include "theme.h"

#define NB_TAILLES 17
static const int TAILLES[NB_TAILLES] = {12,14,16,18,20,22,24,26,28,32,36,40,48,56,72,96,120};

static const char *FICHIERS[NB_FONTS] = {
    "CinzelDecorative-Bold.ttf", "Cinzel.ttf", "Rajdhani-SemiBold.ttf", "Rajdhani-Medium.ttf",
    "CrimsonPro.ttf", "ShareTechMono.ttf", "Orbitron.ttf"
};
static const float ESPACEMENT[NB_FONTS] = { 0.08f, 0.05f, 0.03f, 0.02f, 0.0f, 0.0f, 0.07f };

static Font  g_fonts[NB_FONTS][NB_TAILLES];
static char  g_charge[NB_FONTS][NB_TAILLES];
static float g_t = 0, g_dt = 0.016f, g_verrou = 0;
static int   g_bloque = 0;
static Texture2D g_glow, g_vignette, g_parch;

/* ====================================================================
   OUTILS
   ==================================================================== */
float temps(void)    { return g_t; }
float dt_frame(void) { return g_dt; }
void  theme_verrou(float s) { if (s > g_verrou) g_verrou = s; }
void  theme_bloquer(int oui) { g_bloque = oui; }
int   survol(Rectangle r) { return !g_bloque && CheckCollisionPointRec(GetMousePosition(), r); }
int   clic(void) { return g_verrou <= 0 && IsMouseButtonReleased(MOUSE_BUTTON_LEFT); }

static Color mix(Color a, Color b, float t)
{
    if (t < 0) t = 0;
    if (t > 1) t = 1;
    return (Color){ (unsigned char)(a.r + (b.r - a.r) * t), (unsigned char)(a.g + (b.g - a.g) * t),
                    (unsigned char)(a.b + (b.b - a.b) * t), (unsigned char)(a.a + (b.a - a.a) * t) };
}

static int chemin_asset(char *out, size_t n, const char *rel)
{
    const char *app = GetApplicationDirectory();
    const char *bases[] = { app, "", "../", "code/" };
    for (int i = 0; i < 4; i++) {
        snprintf(out, n, "%sassets/fonts/%s", bases[i], rel);
        if (FileExists(out)) return 1;
    }
    return 0;
}

/* ====================================================================
   POLICES
   ==================================================================== */
static int *codepoints(int *n)
{
    static int cp[400]; static int nb = 0;
    if (!nb) {
        for (int c = 32; c <= 126; c++) cp[nb++] = c;
        for (int c = 160; c <= 255; c++) cp[nb++] = c;
        int extra[] = {0x152,0x153,0x2013,0x2014,0x2018,0x2019,0x201C,0x201D,0x2022,0x2026,0x20AC,0x2192,0x2190,0x2265,0x2264,0x2212};
        for (unsigned i = 0; i < sizeof extra / sizeof extra[0]; i++) cp[nb++] = extra[i];
    }
    *n = nb;
    return cp;
}

Font fonte(int fam, int taille)
{
    int best = 0;
    if (fam < 0 || fam >= NB_FONTS) fam = F_UI;
    for (int i = 0; i < NB_TAILLES; i++)
        if (abs(TAILLES[i] - taille) < abs(TAILLES[best] - taille)) best = i;
    if (!g_charge[fam][best]) {
        char p[512]; int n;
        int *cp = codepoints(&n);
        if (chemin_asset(p, sizeof p, FICHIERS[fam])) {
            g_fonts[fam][best] = LoadFontEx(p, TAILLES[best], cp, n);
            if (g_fonts[fam][best].texture.id > 0) SetTextureFilter(g_fonts[fam][best].texture, TEXTURE_FILTER_BILINEAR);
            else g_fonts[fam][best] = GetFontDefault();
        } else g_fonts[fam][best] = GetFontDefault();
        g_charge[fam][best] = 1;
    }
    return g_fonts[fam][best];
}

static float esp(int fam, int taille) { return (float)taille * ESPACEMENT[fam]; }

void txt(int fam, int taille, const char *s, float x, float y, Color c)
{
    DrawTextEx(fonte(fam, taille), s, (Vector2){floorf(x), floorf(y)}, (float)taille, esp(fam, taille), c);
}

float txt_w(int fam, int taille, const char *s)
{
    return MeasureTextEx(fonte(fam, taille), s, (float)taille, esp(fam, taille)).x;
}

void txt_c(int fam, int taille, const char *s, float cx, float y, Color c)
{
    txt(fam, taille, s, cx - txt_w(fam, taille, s) / 2.0f, y, c);
}

void txt_d(int fam, int taille, const char *s, float xd, float y, Color c)
{
    txt(fam, taille, s, xd - txt_w(fam, taille, s), y, c);
}

void txt_lueur(int fam, int taille, const char *s, float cx, float y, Color c, Color halo)
{
    float w = txt_w(fam, taille, s);
    lueur(cx, y + taille * 0.55f, w * 0.62f + 20, halo, 0.30f);
    txt_c(fam, taille, s, cx + 2, y + 3, (Color){0, 0, 0, 170});
    txt_c(fam, taille, s, cx, y, c);
}

int utf8_len(const char *s)
{
    int n = 0;
    for (; *s; s++) if (((unsigned char)*s & 0xC0) != 0x80) n++;
    return n;
}

static float para_core(int fam, int taille, const char *s, float x, float y, float w, Color c,
                       float inter, int maxc, int dessiner)
{
    Font f = fonte(fam, taille);
    float sp = esp(fam, taille), lh = taille * inter;
    float wsp = MeasureTextEx(f, " ", (float)taille, sp).x + 0.5f;
    char ligne[512]; int ln = 0; float lw = 0, cy = y; int nl = 0, vus = 0;
    const char *p = s;
    #define VIDER_LIGNE() do { \
        ligne[ln] = '\0'; \
        if (dessiner && (maxc < 0 || vus < maxc)) { \
            if (maxc >= 0 && vus + utf8_len(ligne) > maxc) { \
                int k = maxc - vus, b = 0; \
                while (ligne[b] && k > 0) { b++; while (((unsigned char)ligne[b] & 0xC0) == 0x80) b++; k--; } \
                ligne[b] = '\0'; } \
            DrawTextEx(f, ligne, (Vector2){floorf(x), floorf(cy)}, (float)taille, sp, c); } \
        vus += utf8_len(ligne); cy += lh; nl++; ln = 0; lw = 0; ligne[0] = '\0'; } while (0)
    while (*p) {
        if (*p == '\n') { VIDER_LIGNE(); p++; continue; }
        if (*p == ' ') { p++; continue; }
        char mot[128]; int m = 0;
        while (*p && *p != ' ' && *p != '\n' && m < 127) mot[m++] = *p++;
        mot[m] = '\0';
        float mw = MeasureTextEx(f, mot, (float)taille, sp).x;
        if (ln > 0 && lw + wsp + mw > w) VIDER_LIGNE();
        if (ln > 0) { ligne[ln++] = ' '; lw += wsp; }
        if (ln + m < (int)sizeof ligne - 1) { memcpy(ligne + ln, mot, (size_t)m); ln += m; lw += mw; }
    }
    if (ln > 0) VIDER_LIGNE();
    #undef VIDER_LIGNE
    return (float)nl * lh;
}

float para(int fam, int taille, const char *s, float x, float y, float w, Color c, float inter, int maxc)
{
    return para_core(fam, taille, s, x, y, w, c, inter, maxc, 1);
}
float para_h(int fam, int taille, const char *s, float w, float inter)
{
    return para_core(fam, taille, s, 0, 0, w, WHITE, inter, -1, 0);
}

/* ====================================================================
   LUEURS, FONDS
   ==================================================================== */
void lueur_debut(void) { BeginBlendMode(BLEND_ADDITIVE); }
void lueur_fin(void)   { EndBlendMode(); }

static void lueur_brut(float x, float y, float r, Color c, float a)
{
    DrawTexturePro(g_glow, (Rectangle){0, 0, 128, 128}, (Rectangle){x - r, y - r, 2 * r, 2 * r},
                   (Vector2){0, 0}, 0, Fade(c, a));
}

void lueur(float x, float y, float r, Color c, float a)
{
    BeginBlendMode(BLEND_ADDITIVE);
    lueur_brut(x, y, r, c, a);
    EndBlendMode();
}

void vignette(float force)
{
    DrawTexturePro(g_vignette, (Rectangle){0, 0, 256, 256}, (Rectangle){0, 0, LARGEUR, HAUTEUR},
                   (Vector2){0, 0}, 0, Fade(WHITE, force));
}

typedef struct { float x, y, vx, vy, ph, r; } Mote;
#define NB_MOTES 70
#define NB_NOEUDS 30
static Mote g_motes[NB_MOTES], g_noeuds[NB_NOEUDS];
static int g_fond_init = 0;

static float frand(void) { return (float)(rand() & 0xFFFF) / 65535.0f; }

static void fond_init(void)
{
    for (int i = 0; i < NB_MOTES; i++)
        g_motes[i] = (Mote){ frand() * LARGEUR, frand() * HAUTEUR, (frand() - 0.5f) * 6, -3 - frand() * 9, frand() * 6.28f, 1 + frand() * 2.2f };
    for (int i = 0; i < NB_NOEUDS; i++)
        g_noeuds[i] = (Mote){ frand() * LARGEUR, frand() * HAUTEUR, (frand() - 0.5f) * 14, (frand() - 0.5f) * 14, frand() * 6.28f, 2 + frand() * 3 };
    g_fond_init = 1;
}

void fond_ecran(int style)
{
    float t = g_t;
    if (!g_fond_init) fond_init();
    Color haut = C_NUIT, bas = C_VIDE;
    if (style == FOND_NEURAL)   { haut = (Color){14, 10, 34, 255}; bas = (Color){4, 4, 12, 255}; }
    if (style == FOND_ARCHIVES) { haut = (Color){8, 14, 26, 255};  bas = (Color){3, 5, 10, 255}; }
    if (style == FOND_SOMBRE)   { haut = (Color){14, 12, 22, 255}; bas = (Color){4, 4, 8, 255}; }
    DrawRectangleGradientV(0, 0, LARGEUR, HAUTEUR, haut, bas);

    lueur_debut();
    Color a = style == FOND_NEURAL ? C_VIOLET_VIF : (style == FOND_ARCHIVES ? C_NEON : C_VIOLET);
    lueur_brut(180 + 40 * sinf(t * 0.2f), 120, 520, a, 0.16f);
    lueur_brut(1100 + 50 * cosf(t * 0.17f), 640, 560, style == FOND_ARCHIVES ? C_VIOLET : C_OR_SOMBRE, 0.12f);

    if (style == FOND_NEURAL || style == FOND_ARCHIVES) {
        /* réseau de connexions en arrière-plan */
        for (int i = 0; i < NB_NOEUDS; i++) {
            Mote *n = &g_noeuds[i];
            n->x += n->vx * g_dt; n->y += n->vy * g_dt;
            if (n->x < 0 || n->x > LARGEUR) n->vx = -n->vx;
            if (n->y < 0 || n->y > HAUTEUR) n->vy = -n->vy;
        }
        EndBlendMode();
        Color lc = style == FOND_NEURAL ? C_NEON2 : C_NEON;
        for (int i = 0; i < NB_NOEUDS; i++)
            for (int j = i + 1; j < NB_NOEUDS; j++) {
                float dx = g_noeuds[i].x - g_noeuds[j].x, dy = g_noeuds[i].y - g_noeuds[j].y;
                float d = sqrtf(dx * dx + dy * dy);
                if (d < 230) {
                    float al = (1.0f - d / 230.0f) * 0.22f;
                    DrawLineEx((Vector2){g_noeuds[i].x, g_noeuds[i].y}, (Vector2){g_noeuds[j].x, g_noeuds[j].y}, 1, Fade(lc, al));
                    float ph = fmodf(t * 0.35f + (float)(i * 7 + j * 3) * 0.13f, 1.0f);
                    if (ph < 0.2f) DrawCircleV((Vector2){g_noeuds[i].x + (g_noeuds[j].x - g_noeuds[i].x) * ph * 5,
                                                         g_noeuds[i].y + (g_noeuds[j].y - g_noeuds[i].y) * ph * 5}, 2, Fade(lc, al * 3.5f));
                }
            }
        BeginBlendMode(BLEND_ADDITIVE);
        for (int i = 0; i < NB_NOEUDS; i++)
            lueur_brut(g_noeuds[i].x, g_noeuds[i].y, 12 + 4 * sinf(t + g_noeuds[i].ph), lc, 0.5f);
    }
    /* poussières lumineuses */
    for (int i = 0; i < NB_MOTES; i++) {
        Mote *m = &g_motes[i];
        m->x += (m->vx + 3 * sinf(t * 0.5f + m->ph)) * g_dt; m->y += m->vy * g_dt;
        if (m->y < -10) { m->y = HAUTEUR + 10; m->x = frand() * LARGEUR; }
        if (m->x < -10) m->x = LARGEUR + 10;
        if (m->x > LARGEUR + 10) m->x = -10;
        float tw = 0.35f + 0.35f * sinf(t * 1.6f + m->ph);
        lueur_brut(m->x, m->y, m->r * 5, style == FOND_MANOIR ? C_OR : C_NEON2, 0.07f + 0.1f * tw);
    }
    lueur_fin();

    if (style == FOND_ARCHIVES)   /* lignes de balayage */
        for (int y = 0; y < HAUTEUR; y += 4) DrawLine(0, y, LARGEUR, y, (Color){0, 0, 0, 38});
    vignette(0.95f);
}

/* ====================================================================
   PANNEAUX
   ==================================================================== */
static void ornement_coin(float x, float y, int sx, int sy, Color c)
{
    float k = 15;
    DrawLineEx((Vector2){x, y}, (Vector2){x + sx * k, y}, 2, c);
    DrawLineEx((Vector2){x, y}, (Vector2){x, y + sy * k}, 2, c);
    DrawPoly((Vector2){x + sx * 3.5f, y + sy * 3.5f}, 4, 3.2f, 45, c);
    DrawCircleV((Vector2){x + sx * (k + 4), y}, 1.6f, c);
    DrawCircleV((Vector2){x, y + sy * (k + 4)}, 1.6f, c);
}

void cadre_or(Rectangle r, Color fond, Color bord, float lu)
{
    DrawRectangle((int)r.x + 3, (int)r.y + 8, (int)r.width, (int)r.height, (Color){0, 0, 0, 90});
    DrawRectangle((int)r.x + 5, (int)r.y + 6, (int)r.width, (int)r.height, (Color){0, 0, 0, 80});
    Color bas = mix(fond, C_VIDE, 0.7f);
    DrawRectangleGradientV((int)r.x, (int)r.y, (int)r.width, (int)r.height, fond, bas);
    if (lu > 0.01f) {
        lueur(r.x + r.width / 2, r.y + r.height / 2, fmaxf(r.width, r.height) * 0.75f, bord, 0.20f * lu);
        DrawRectangleLinesEx((Rectangle){r.x - 3, r.y - 3, r.width + 6, r.height + 6}, 3, Fade(bord, 0.20f * lu));
    }
    DrawRectangleLinesEx(r, 2, bord);
    DrawRectangleLinesEx((Rectangle){r.x + 5, r.y + 5, r.width - 10, r.height - 10}, 1, Fade(bord, 0.42f));
    Color o = mix(bord, WHITE, 0.45f);
    ornement_coin(r.x + 8, r.y + 8, 1, 1, o);
    ornement_coin(r.x + r.width - 8, r.y + 8, -1, 1, o);
    ornement_coin(r.x + 8, r.y + r.height - 8, 1, -1, o);
    ornement_coin(r.x + r.width - 8, r.y + r.height - 8, -1, -1, o);
}

void panneau_hud(Rectangle r, Color ac, const char *titre)
{
    float c = 12;
    Vector2 p[9] = { {r.x + c, r.y}, {r.x + r.width, r.y}, {r.x + r.width, r.y + r.height - c},
                     {r.x + r.width - c, r.y + r.height}, {r.x, r.y + r.height}, {r.x, r.y + c}, {r.x + c, r.y} };
    DrawRectangleGradientV((int)r.x, (int)r.y, (int)r.width, (int)r.height, (Color){12, 14, 34, 232}, (Color){8, 6, 20, 238});
    DrawRectangleGradientH((int)r.x, (int)r.y, (int)r.width, (int)r.height, Fade(ac, 0.07f), Fade(C_VIOLET, 0.10f));
    for (int y = (int)r.y + 3; y < (int)(r.y + r.height); y += 5)
        DrawLine((int)r.x + 1, y, (int)(r.x + r.width) - 1, y, (Color){255, 255, 255, 5});
    for (int i = 0; i < 6; i++) DrawLineEx(p[i], p[i + 1], 1.5f, Fade(ac, 0.85f));
    DrawLineEx((Vector2){r.x + 6, r.y + 6}, (Vector2){r.x + 24, r.y + 6}, 2, ac);
    DrawLineEx((Vector2){r.x + r.width - 6, r.y + r.height - 6}, (Vector2){r.x + r.width - 24, r.y + r.height - 6}, 2, ac);
    if (titre && titre[0]) {
        float w = txt_w(F_HUD, 14, titre) + 24;
        DrawRectangle((int)r.x + 18, (int)r.y - 11, (int)w, 22, (Color){8, 8, 22, 255});
        DrawRectangleLines((int)r.x + 18, (int)r.y - 11, (int)w, 22, Fade(ac, 0.8f));
        txt(F_HUD, 14, titre, r.x + 30, r.y - 7, ac);
    }
}

static void generer_parchemin(void)
{
    Image n = GenImagePerlinNoise(256, 256, 40, 20, 4.0f);
    Color *px = LoadImageColors(n);
    Color *out = (Color *)MemAlloc(256 * 256 * (int)sizeof(Color));
    Color c1 = {166, 134, 92, 255}, c2 = {226, 204, 164, 255};
    unsigned s = 1234;
    for (int i = 0; i < 256 * 256; i++) {
        s = s * 1664525u + 1013904223u;
        float g = px[i].r / 255.0f, grain = ((s >> 24) / 255.0f - 0.5f) * 0.10f;
        Color c = mix(c1, c2, g * 0.9f + 0.1f + grain);
        /* taches */
        float x = (float)(i % 256) / 256.0f, y = (float)(i / 256) / 256.0f;
        float tache = expf(-((x - 0.7f) * (x - 0.7f) + (y - 0.3f) * (y - 0.3f)) * 28.0f) * 0.20f;
        out[i] = mix(c, (Color){110, 76, 40, 255}, tache);
    }
    Image img = { out, 256, 256, 1, PIXELFORMAT_UNCOMPRESSED_R8G8B8A8 };
    g_parch = LoadTextureFromImage(img);
    SetTextureFilter(g_parch, TEXTURE_FILTER_BILINEAR);
    MemFree(out); UnloadImageColors(px); UnloadImage(n);
}

void parchemin(Rectangle r)
{
    DrawRectangle((int)r.x + 4, (int)r.y + 8, (int)r.width, (int)r.height, (Color){0, 0, 0, 120});
    DrawTexturePro(g_parch, (Rectangle){0, 0, 256, 256}, r, (Vector2){0, 0}, 0, WHITE);
    float b = 34;
    Color o = {70, 40, 18, 150}, z = {70, 40, 18, 0};
    DrawRectangleGradientV((int)r.x, (int)r.y, (int)r.width, (int)b, o, z);
    DrawRectangleGradientV((int)r.x, (int)(r.y + r.height - b), (int)r.width, (int)b, z, o);
    DrawRectangleGradientH((int)r.x, (int)r.y, (int)b, (int)r.height, o, z);
    DrawRectangleGradientH((int)(r.x + r.width - b), (int)r.y, (int)b, (int)r.height, z, o);
    DrawRectangleLinesEx(r, 2, (Color){84, 56, 30, 255});
    DrawRectangleLinesEx((Rectangle){r.x + 6, r.y + 6, r.width - 12, r.height - 12}, 1, (Color){84, 56, 30, 110});
}

void separateur(float x, float y, float w, Color c)
{
    float cx = x + w / 2;
    DrawLineEx((Vector2){x, y}, (Vector2){cx - 14, y}, 1, Fade(c, 0.7f));
    DrawLineEx((Vector2){cx + 14, y}, (Vector2){x + w, y}, 1, Fade(c, 0.7f));
    DrawPoly((Vector2){cx, y}, 4, 5, 45, c);
    DrawCircleV((Vector2){cx - 10, y}, 1.5f, c); DrawCircleV((Vector2){cx + 10, y}, 1.5f, c);
}

void titre_ecran(const char *t)
{
    float w = fmaxf(420, txt_w(F_TITRE, 34, t) + 120);
    Rectangle r = { (LARGEUR - w) / 2, 14, w, 58 };
    cadre_or(r, (Color){18, 14, 28, 255}, C_OR, 0.5f + 0.2f * sinf(g_t * 1.5f));
    txt_c(F_TITRE, 34, t, LARGEUR / 2.0f + 1, 24, (Color){0, 0, 0, 160});
    txt_c(F_TITRE, 34, t, LARGEUR / 2.0f, 23, C_OR_CLAIR);
    DrawLineEx((Vector2){r.x - 70, 43}, (Vector2){r.x - 8, 43}, 1, Fade(C_OR, 0.6f));
    DrawLineEx((Vector2){r.x + r.width + 8, 43}, (Vector2){r.x + r.width + 70, 43}, 1, Fade(C_OR, 0.6f));
    DrawPoly((Vector2){r.x - 76, 43}, 4, 4, 45, C_OR); DrawPoly((Vector2){r.x + r.width + 76, 43}, 4, 4, 45, C_OR);
}

/* ====================================================================
   WIDGETS
   ==================================================================== */
static float g_anim[512]; static char g_prev[512];
static int idx_rect(Rectangle r) { return (((int)r.x * 31 + (int)r.y * 17 + (int)r.width * 7 + (int)r.height * 3) & 511); }

float hov_anim(Rectangle r, int actif)
{
    int i = idx_rect(r);
    int on = actif && survol(r);
    g_anim[i] += (on ? 1.0f : -1.0f) * g_dt * 9.0f;
    if (g_anim[i] < 0) g_anim[i] = 0;
    if (g_anim[i] > 1) g_anim[i] = 1;
    if (on && !g_prev[i]) son(SND_SURVOL);
    g_prev[i] = (char)on;
    return g_anim[i];
}

int bouton_s(Rectangle r, const char *label, int actif, int style)
{
    float h = hov_anim(r, actif);
    int over = actif && survol(r);
    int press = over && IsMouseButtonDown(MOUSE_BUTTON_LEFT);
    Color ac = style == STYLE_NEON ? C_NEON : (style == STYLE_DANGER ? C_ROUGE : C_OR);
    Color fond = style == STYLE_NEON ? (Color){14, 22, 44, 255} : (style == STYLE_DANGER ? (Color){40, 12, 18, 255} : (Color){26, 20, 30, 255});
    Color fond_h = style == STYLE_NEON ? (Color){24, 54, 84, 255} : (style == STYLE_DANGER ? (Color){84, 20, 30, 255} : (Color){74, 48, 18, 255});
    Rectangle rr = r; if (press) { rr.y += 1; }
    if (!actif) { ac = (Color){70, 66, 80, 255}; fond = (Color){18, 17, 24, 255}; fond_h = fond; }
    cadre_or(rr, mix(fond, fond_h, h), mix(ac, mix(ac, WHITE, 0.35f), h), h);
    DrawLineEx((Vector2){rr.x + 14, rr.y + 5}, (Vector2){rr.x + rr.width - 14, rr.y + 5}, 1, Fade(ac, 0.2f + 0.5f * h));
    int taille = 22;
    while (txt_w(F_UI, taille, label) > r.width - 26 && taille > 12) taille--;
    Color tc = !actif ? C_GRIS : mix(C_TEXTE, WHITE, h);
    txt_c(F_UI, taille, label, rr.x + rr.width / 2, rr.y + rr.height / 2 - taille * 0.62f, tc);
    if (over && clic()) { son(SND_CLIC); return 1; }
    return 0;
}

int bouton_c(Rectangle r, const char *label, int on, int style)
{
    float h = hov_anim(r, 1);
    Color ac = on ? C_OR_CLAIR : (style == STYLE_DANGER ? C_ROUGE : (style == STYLE_OR ? C_OR : C_NEON));
    Color fond = on ? (Color){72, 48, 16, 255} : (Color){12, 18, 38, 255};
    DrawRectangleRec(r, on ? fond : mix(fond, (Color){34, 64, 96, 255}, h));
    if (h > 0.01f || on) lueur(r.x + r.width / 2, r.y + r.height / 2, r.width * 0.7f, ac, 0.10f + 0.12f * h);
    DrawRectangleLinesEx(r, 1.5f, mix(Fade(ac, 0.65f), ac, h));
    int taille = 19;
    while (txt_w(F_UI, taille, label) > r.width - 10 && taille > 11) taille--;
    txt_c(F_UI, taille, label, r.x + r.width / 2, r.y + r.height / 2 - taille * 0.6f, on ? C_OR_CLAIR : mix(C_TEXTE, WHITE, h));
    if (survol(r) && clic()) { son(SND_CLIC); return 1; }
    return 0;
}

int carte_cliquable(Rectangle r)
{
    if (survol(r) && clic()) { son(SND_CLIC); return 1; }
    return 0;
}

int curseur(Rectangle r, float *v, float mn, float mx, const char *etiquette, const char *fmt, Color c)
{
    char buf[48]; int ch = 0;
    snprintf(buf, sizeof buf, fmt, (double)*v);
    if (etiquette) txt(F_UI, 18, etiquette, r.x, r.y - 22, C_TEXTE_DOUX);
    txt_d(F_UI, 19, buf, r.x + r.width, r.y - 23, c);
    Rectangle piste = { r.x, r.y + r.height / 2 - 3, r.width, 6 };
    DrawRectangleRounded(piste, 1, 4, (Color){36, 36, 56, 255});
    float t = (*v - mn) / (mx - mn);
    DrawRectangleRounded((Rectangle){piste.x, piste.y, piste.width * t, 6}, 1, 4, Fade(c, 0.85f));
    Rectangle zone = { r.x - 8, r.y - 4, r.width + 16, r.height + 8 };
    int over = survol(zone);
    static const float *actif = NULL;
    if (over && IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) actif = v;
    if (!IsMouseButtonDown(MOUSE_BUTTON_LEFT)) { if (actif == v) actif = NULL; }
    if (actif == v) {
        float m = (GetMousePosition().x - r.x) / r.width;
        if (m < 0) m = 0;
        if (m > 1) m = 1;
        float nv = mn + m * (mx - mn);
        if (nv != *v) { *v = nv; ch = 1; }
    }
    float px = r.x + r.width * ((*v - mn) / (mx - mn));
    lueur(px, r.y + r.height / 2, 16, c, over || actif == v ? 0.7f : 0.35f);
    DrawCircleV((Vector2){px, r.y + r.height / 2}, 8, C_TEXTE);
    DrawCircleLines((int)px, (int)(r.y + r.height / 2), 8, c);
    return ch;
}

int onglets(Rectangle r, const char **labels, int n, int sel, int style)
{
    float w = r.width / (float)n; int res = sel;
    Color ac = style == STYLE_NEON ? C_NEON : C_OR;
    for (int i = 0; i < n; i++) {
        Rectangle t = { r.x + w * (float)i, r.y, w - 4, r.height };
        float h = hov_anim(t, 1);
        int on = (i == sel);
        DrawRectangleGradientV((int)t.x, (int)t.y, (int)t.width, (int)t.height,
                               on ? Fade(ac, 0.30f) : Fade(C_ANTH, 0.6f + 0.2f * h), on ? Fade(ac, 0.08f) : Fade(C_VIDE, 0.8f));
        DrawLineEx((Vector2){t.x, t.y + t.height}, (Vector2){t.x + t.width, t.y + t.height}, on ? 3 : 1, on ? ac : Fade(ac, 0.3f));
        int taille = 19;
        while (txt_w(F_UI, taille, labels[i]) > t.width - 10 && taille > 12) taille--;
        txt_c(F_UI, taille, labels[i], t.x + t.width / 2, t.y + t.height / 2 - taille * 0.6f, on ? C_TEXTE : mix(C_TEXTE_DOUX, C_TEXTE, h));
        if (survol(t) && clic()) { res = i; son(SND_CLIC); }
    }
    return res;
}

int interrupteur(Rectangle r, const char *label, int *v)
{
    Rectangle bt = { r.x, r.y, 46, 24 };
    float h = hov_anim(r, 1);
    DrawRectangleRounded(bt, 1, 8, *v ? Fade(C_NEON, 0.35f) : (Color){36, 36, 50, 255});
    DrawRectangleRoundedLines(bt, 1, 8, *v ? C_NEON : C_GRIS);
    DrawCircleV((Vector2){bt.x + (*v ? 34.0f : 12.0f), bt.y + 12}, 8, *v ? C_NEON : C_GRIS);
    txt(F_UI, 19, label, r.x + 58, r.y + 1, mix(C_TEXTE_DOUX, C_TEXTE, h));
    if (survol(r) && clic()) { *v = !*v; son(SND_CLIC); return 1; }
    return 0;
}

void barre(Rectangle r, float v, Color c)
{
    if (v < 0) v = 0;
    if (v > 1) v = 1;
    DrawRectangleRec(r, (Color){24, 24, 36, 255});
    DrawRectangleGradientH((int)r.x, (int)r.y, (int)(r.width * v), (int)r.height, Fade(c, 0.55f), c);
    DrawRectangleLinesEx(r, 1, Fade(c, 0.5f));
}

float defilement(Rectangle z, float *off, float hc)
{
    float max = hc - z.height;
    if (max < 0) max = 0;
    if (survol(z)) *off -= GetMouseWheelMove() * 46.0f;
    if (*off < 0) *off = 0;
    if (*off > max) *off = max;
    if (max > 0) {
        Rectangle rail = { z.x + z.width + 6, z.y, 5, z.height };
        DrawRectangleRounded(rail, 1, 4, (Color){36, 36, 52, 255});
        float th = fmaxf(30, z.height * z.height / hc);
        float ty = z.y + (z.height - th) * (*off / max);
        DrawRectangleRounded((Rectangle){rail.x, ty, 5, th}, 1, 4, C_OR);
    }
    return max;
}

/* ---------- saisie de texte ---------- */
int saisie_maj(Saisie *s)
{
    int c, entree = 0;
    while ((c = GetCharPressed()) > 0) {
        int taille; const char *u = CodepointToUTF8(c, &taille);
        if (c >= 32 && s->n + taille < (int)sizeof s->t - 1) { memcpy(s->t + s->n, u, (size_t)taille); s->n += taille; s->t[s->n] = '\0'; son(SND_FRAPPE); }
    }
    int supp = IsKeyPressed(KEY_BACKSPACE);
    if (IsKeyDown(KEY_BACKSPACE)) { s->rep += g_dt; if (s->rep > 0.45f) { supp = 1; s->rep = 0.40f; } } else s->rep = 0;
    if (supp && s->n > 0) {
        do { s->n--; } while (s->n > 0 && ((unsigned char)s->t[s->n] & 0xC0) == 0x80);
        s->t[s->n] = '\0';
    }
    if ((IsKeyDown(KEY_LEFT_CONTROL) || IsKeyDown(KEY_RIGHT_CONTROL)) && IsKeyPressed(KEY_V)) {
        const char *cb = GetClipboardText();
        if (cb) for (; *cb && s->n < (int)sizeof s->t - 2; cb++) if ((unsigned char)*cb >= 32) s->t[s->n++] = *cb;
        s->t[s->n] = '\0';
    }
    if (IsKeyPressed(KEY_ENTER) || IsKeyPressed(KEY_KP_ENTER)) entree = 1;
    return entree;
}

void saisie_dessin(Rectangle r, const Saisie *s, const char *invite, int actif)
{
    DrawRectangleRec(r, (Color){6, 8, 20, 255});
    DrawRectangleLinesEx(r, 1, actif ? C_NEON : C_GRIS);
    if (actif) lueur(r.x + r.width / 2, r.y + r.height / 2, r.width * 0.6f, C_NEON, 0.06f);
    float w = 0;
    if (s->n == 0) txt(F_MONO, 20, invite, r.x + 32, r.y + r.height / 2 - 11, C_GRIS);
    else {
        BeginScissorMode((int)r.x + 4, (int)r.y, (int)r.width - 8, (int)r.height);
        w = txt_w(F_MONO, 20, s->t);
        float dx = w > r.width - 30 ? r.width - 30 - w : 0;
        txt(F_MONO, 20, s->t, r.x + 12 + dx, r.y + r.height / 2 - 11, C_TEXTE);
        w += dx;
        EndScissorMode();
    }
    if (actif && fmodf(g_t, 1.0f) < 0.55f) DrawRectangle((int)(r.x + 14 + w), (int)(r.y + r.height / 2 - 11), 10, 22, C_NEON);
}

/* ====================================================================
   TOASTS
   ==================================================================== */
static char g_toast[160]; static float g_toast_t = 0; static Color g_toast_c;
void toast(const char *m, Color c) { snprintf(g_toast, sizeof g_toast, "%s", m); g_toast_t = 3.4f; g_toast_c = c; }
void toast_dessin(void)
{
    if (g_toast_t <= 0) return;
    g_toast_t -= g_dt;
    float a = g_toast_t < 0.4f ? g_toast_t / 0.4f : 1.0f;
    float entree = 3.4f - g_toast_t < 0.25f ? (3.4f - g_toast_t) / 0.25f : 1.0f;
    float w = txt_w(F_UI, 22, g_toast) + 56;
    Rectangle r = { (LARGEUR - w) / 2, 590 - 14 * (1 - entree), w, 42 };
    DrawRectangleRec(r, Fade((Color){8, 8, 20, 255}, 0.94f * a));
    DrawRectangleLinesEx(r, 2, Fade(g_toast_c, a));
    lueur(r.x + r.width / 2, r.y + 21, w * 0.6f, g_toast_c, 0.12f * a);
    txt_c(F_UI, 22, g_toast, r.x + w / 2, r.y + 9, Fade(C_TEXTE, a));
}

/* ====================================================================
   SONS (synthétisés : aucun fichier audio nécessaire)
   ==================================================================== */
static Sound g_sons[NB_SONS]; static Sound g_drone; static int g_audio = 0, g_son_on = 1;

static Sound fabriquer(const float *freq, int nf, float f_fin, float dur, float vol, int bruit, int seq)
{
    int sr = 22050, n = (int)(dur * (float)sr);
    short *d = (short *)MemAlloc((unsigned)n * sizeof(short));
    unsigned s = 99;
    for (int i = 0; i < n; i++) {
        float t = (float)i / (float)sr, u = t / dur, v = 0;
        float env = (u < 0.04f ? u / 0.04f : 1.0f) * expf(-3.5f * u);
        if (bruit) { s = s * 1664525u + 1013904223u; v = ((float)(s >> 16) / 32768.0f - 1.0f) * 0.7f; }
        else for (int k = 0; k < nf; k++) {
            float f = freq[k] + (f_fin - freq[0]) * u * (k == 0);
            float t0 = seq ? (float)k * dur / (float)nf : 0;
            if (t < t0) continue;
            v += sinf(6.2831853f * f * (t - t0)) / (float)nf * (seq ? 1.6f : 1.0f);
        }
        d[i] = (short)(v * env * vol * 30000.0f);
    }
    Wave w = { (unsigned)n, (unsigned)sr, 16, 1, d };
    Sound snd = LoadSoundFromWave(w);
    MemFree(d);
    return snd;
}

static void sons_init(void)
{
    InitAudioDevice();
    if (!IsAudioDeviceReady()) return;
    g_audio = 1;
    float clic[1] = {880}, surv[1] = {1500}, ok[3] = {523, 659, 784}, err[1] = {140}, niv[4] = {523, 659, 784, 1046}, fr[1] = {0};
    g_sons[SND_CLIC]   = fabriquer(clic, 1, 600, 0.07f, 0.35f, 0, 0);
    g_sons[SND_SURVOL] = fabriquer(surv, 1, 1500, 0.025f, 0.10f, 0, 0);
    g_sons[SND_OK]     = fabriquer(ok, 3, 784, 0.40f, 0.40f, 0, 1);
    g_sons[SND_ERREUR] = fabriquer(err, 1, 90, 0.22f, 0.50f, 0, 0);
    g_sons[SND_NIVEAU] = fabriquer(niv, 4, 1046, 0.80f, 0.40f, 0, 1);
    g_sons[SND_FRAPPE] = fabriquer(fr, 1, 0, 0.012f, 0.12f, 1, 0);
    /* nappe d'ambiance : boucle de 4 s (fréquences multiples de 0,25 Hz => raccord sans clic) */
    int sr = 22050, n = 4 * sr;
    short *d = (short *)MemAlloc((unsigned)n * sizeof(short));
    for (int i = 0; i < n; i++) {
        float t = (float)i / (float)sr;
        float v = 0.5f * sinf(6.2831853f * 55.0f * t) + 0.3f * sinf(6.2831853f * 82.5f * t) + 0.2f * sinf(6.2831853f * 110.25f * t);
        v *= 0.75f + 0.25f * sinf(6.2831853f * 0.25f * t);
        d[i] = (short)(v * 3200.0f);
    }
    Wave w = { (unsigned)n, (unsigned)sr, 16, 1, d };
    g_drone = LoadSoundFromWave(w);
    MemFree(d);
    SetSoundVolume(g_drone, 0.5f);
}

void son(int id) { if (g_audio && g_son_on && id >= 0 && id < NB_SONS) PlaySound(g_sons[id]); }
void son_actif(int oui) { g_son_on = oui; if (!oui && g_audio) StopSound(g_drone); }
void ambiance_maj(void) { if (g_audio && g_son_on && !IsSoundPlaying(g_drone)) PlaySound(g_drone); }

/* ====================================================================
   CYCLE DE VIE
   ==================================================================== */
void theme_init(void)
{
    Image g = GenImageGradientRadial(128, 128, 0.0f, WHITE, BLANK);
    g_glow = LoadTextureFromImage(g); UnloadImage(g);
    SetTextureFilter(g_glow, TEXTURE_FILTER_BILINEAR);
    Image v = GenImageGradientRadial(256, 256, 0.45f, BLANK, (Color){0, 0, 0, 235});
    g_vignette = LoadTextureFromImage(v); UnloadImage(v);
    SetTextureFilter(g_vignette, TEXTURE_FILTER_BILINEAR);
    generer_parchemin();
    sons_init();
    for (int f = 0; f < NB_FONTS; f++) { fonte(f, 22); }
}

void theme_frame(float dt)
{
    g_dt = dt > 0.1f ? 0.1f : dt;
    g_t += g_dt;
    if (g_verrou > 0) g_verrou -= g_dt;
}

void theme_fin(void)
{
    for (int f = 0; f < NB_FONTS; f++)
        for (int i = 0; i < NB_TAILLES; i++)
            if (g_charge[f][i] && g_fonts[f][i].texture.id != GetFontDefault().texture.id) UnloadFont(g_fonts[f][i]);
    UnloadTexture(g_glow); UnloadTexture(g_vignette); UnloadTexture(g_parch);
    if (g_audio) {
        for (int i = 0; i < NB_SONS; i++) UnloadSound(g_sons[i]);
        UnloadSound(g_drone); CloseAudioDevice();
    }
}
