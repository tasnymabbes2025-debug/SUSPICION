/* ml.c - algorithmes d'intelligence artificielle réels (pas de simulation factice) :
   réseau de neurones + rétropropagation, k-means, k-NN, descente de gradient,
   régression polynomiale, Q-learning, NLP, modèle de langage à bigrammes, équité. */

#include <math.h>
#include <string.h>
#include <stdio.h>
#include <stdlib.h>
#include <ctype.h>
#include "ml.h"

#define PI_F 3.14159265f

/* ====================================================================
   ALEATOIRE
   ==================================================================== */
float ml_rnd(unsigned *s)
{
    if (*s == 0) *s = 2463534242u;
    unsigned x = *s;
    x ^= x << 13; x ^= x >> 17; x ^= x << 5;
    *s = x;
    return (float)(x & 0xFFFFFF) / 16777216.0f;
}

float ml_gauss(unsigned *s)
{
    float u = ml_rnd(s), v = ml_rnd(s);
    if (u < 1e-7f) u = 1e-7f;
    return sqrtf(-2.0f * logf(u)) * cosf(2.0f * PI_F * v);
}

/* ====================================================================
   JEUX DE DONNEES
   ==================================================================== */
const char *ml_nom_donnees(int t)
{
    static const char *n[NB_DS] = { "XOR", "Cercles", "Spirale", "Deux groupes" };
    return (t >= 0 && t < NB_DS) ? n[t] : "?";
}

void ml_donnees_generer(Donnees *d, int type, int n, float bruit, unsigned seed)
{
    unsigned s = seed ? seed : 1u;
    if (n > ML_NMAX) n = ML_NMAX;
    d->n = n;
    for (int i = 0; i < n; i++) {
        float x = 0, y = 0; int c = i % 2;
        switch (type) {
        case DS_XOR: {
            float a, b;
            do { a = ml_rnd(&s) * 2 - 1; b = ml_rnd(&s) * 2 - 1; } while (fabsf(a) < 0.08f || fabsf(b) < 0.08f);
            x = a + ml_gauss(&s) * bruit * 0.25f; y = b + ml_gauss(&s) * bruit * 0.25f;
            c = ((a > 0) != (b > 0)); break; }
        case DS_CERCLES: {
            float ang = ml_rnd(&s) * 2 * PI_F;
            float r = c ? 0.68f + ml_rnd(&s) * 0.27f : ml_rnd(&s) * 0.42f;
            x = r * cosf(ang) + ml_gauss(&s) * bruit * 0.15f;
            y = r * sinf(ang) + ml_gauss(&s) * bruit * 0.15f; break; }
        case DS_SPIRALE: {
            float t = 0.08f + ml_rnd(&s) * 0.92f;
            float ang = t * 3.2f * PI_F + (c ? PI_F : 0.0f);
            x = t * 0.95f * cosf(ang) + ml_gauss(&s) * bruit * 0.1f;
            y = t * 0.95f * sinf(ang) + ml_gauss(&s) * bruit * 0.1f; break; }
        default: {
            float cx = c ? 0.45f : -0.45f, cy = c ? 0.4f : -0.4f;
            x = cx + ml_gauss(&s) * (0.2f + bruit * 0.15f);
            y = cy + ml_gauss(&s) * (0.2f + bruit * 0.15f); break; }
        }
        if (x > 1.0f) x = 1.0f;
        if (x < -1.0f) x = -1.0f;
        if (y > 1.0f) y = 1.0f;
        if (y < -1.0f) y = -1.0f;
        d->x[i][0] = x; d->x[i][1] = y; d->y[i] = c;
    }
}

/* ====================================================================
   RESEAU DE NEURONES
   ==================================================================== */
const char *ml_nom_activation(int a)
{
    static const char *n[NB_ACT] = { "Sigmoïde", "Tanh", "ReLU" };
    return (a >= 0 && a < NB_ACT) ? n[a] : "?";
}

static float sigmoide(float z)
{
    if (z > 30) z = 30;
    if (z < -30) z = -30;
    return 1.0f / (1.0f + expf(-z));
}

float ml_activer(int act, float z)
{
    switch (act) {
    case ACT_TANH: return tanhf(z);
    case ACT_RELU: return z > 0 ? z : 0.0f;
    default:       return sigmoide(z);
    }
}

float ml_derivee(int act, float z, float a)
{
    switch (act) {
    case ACT_TANH: return 1.0f - a * a;
    case ACT_RELU: return z > 0 ? 1.0f : 0.0f;
    default:       return a * (1.0f - a);
    }
}

int ml_features(int m, float x, float y, float *o)
{
    int n = 0;
    if (m & FEAT_X)    o[n++] = x;
    if (m & FEAT_Y)    o[n++] = y;
    if (m & FEAT_X2)   o[n++] = x * x;
    if (m & FEAT_Y2)   o[n++] = y * y;
    if (m & FEAT_XY)   o[n++] = x * y;
    if (m & FEAT_SINX) o[n++] = sinf(PI_F * x);
    if (m & FEAT_SINY) o[n++] = sinf(PI_F * y);
    return n;
}

void ml_reseau_init(Reseau *r, int feat, int nb_cachees, const int *tailles, int act, unsigned seed)
{
    float tmp[ML_MAXN];
    memset(r, 0, sizeof *r);
    if (nb_cachees < 0) nb_cachees = 0;
    if (nb_cachees > ML_MAXL - 2) nb_cachees = ML_MAXL - 2;
    r->rng = seed ? seed : 7u;
    r->act = act;
    r->feat = feat ? feat : (FEAT_X | FEAT_Y);
    r->nl = nb_cachees + 2;
    r->n[0] = ml_features(r->feat, 0, 0, tmp);
    for (int i = 0; i < nb_cachees; i++) {
        int t = tailles[i];
        r->n[i + 1] = t < 1 ? 1 : (t > 8 ? 8 : t);
    }
    r->n[r->nl - 1] = 1;
    for (int l = 1; l < r->nl; l++) {
        float k = sqrtf((act == ACT_RELU ? 2.0f : 1.0f) / (float)r->n[l - 1]);
        for (int j = 0; j < r->n[l]; j++) {
            for (int i = 0; i < r->n[l - 1]; i++) r->w[l][j][i] = ml_gauss(&r->rng) * k;
            r->b[l][j] = (act == ACT_RELU && l < r->nl - 1) ? 0.05f : 0.0f;
        }
    }
}

static float avant(Reseau *r, const float *x)
{
    int L = r->nl;
    for (int i = 0; i < r->n[0]; i++) r->a[0][i] = x[i];
    for (int l = 1; l < L; l++) {
        for (int j = 0; j < r->n[l]; j++) {
            float s = r->b[l][j];
            for (int i = 0; i < r->n[l - 1]; i++) s += r->w[l][j][i] * r->a[l - 1][i];
            r->z[l][j] = s;
            r->a[l][j] = (l == L - 1) ? sigmoide(s) : ml_activer(r->act, s);
        }
    }
    return r->a[L - 1][0];
}

float ml_reseau_predire(Reseau *r, float x, float y)
{
    float f[ML_MAXN];
    ml_features(r->feat, x, y, f);
    return avant(r, f);
}

static float bce(float p, int y)
{
    if (p < 1e-6f) p = 1e-6f;
    if (p > 1 - 1e-6f) p = 1 - 1e-6f;
    return y ? -logf(p) : -logf(1.0f - p);
}

float ml_reseau_epoque(Reseau *r, const Donnees *d, float lr)
{
    int ordre[ML_NMAX], L = r->nl;
    float f[ML_MAXN], perte = 0;
    if (d->n <= 0) return 0;
    for (int i = 0; i < d->n; i++) ordre[i] = i;
    for (int i = d->n - 1; i > 0; i--) {
        int j = (int)(ml_rnd(&r->rng) * (float)(i + 1));
        if (j > i) j = i;
        int t = ordre[i]; ordre[i] = ordre[j]; ordre[j] = t;
    }
    for (int k = 0; k < d->n; k++) {
        int idx = ordre[k], y = d->y[idx];
        ml_features(r->feat, d->x[idx][0], d->x[idx][1], f);
        float p = avant(r, f);
        perte += bce(p, y);
        r->d[L - 1][0] = p - (float)y;                         /* sigmoïde + entropie croisée */
        for (int l = L - 2; l >= 1; l--)
            for (int i = 0; i < r->n[l]; i++) {
                float s = 0;
                for (int j = 0; j < r->n[l + 1]; j++) s += r->w[l + 1][j][i] * r->d[l + 1][j];
                r->d[l][i] = s * ml_derivee(r->act, r->z[l][i], r->a[l][i]);
            }
        for (int l = 1; l < L; l++)
            for (int j = 0; j < r->n[l]; j++) {
                for (int i = 0; i < r->n[l - 1]; i++) r->w[l][j][i] -= lr * r->d[l][j] * r->a[l - 1][i];
                r->b[l][j] -= lr * r->d[l][j];
            }
    }
    r->epoques++;
    return perte / (float)d->n;
}

float ml_reseau_evaluer(Reseau *r, const Donnees *d, float *precision)
{
    float perte = 0; int ok = 0;
    for (int i = 0; i < d->n; i++) {
        float p = ml_reseau_predire(r, d->x[i][0], d->x[i][1]);
        perte += bce(p, d->y[i]);
        if ((p >= 0.5f) == (d->y[i] == 1)) ok++;
    }
    if (precision) *precision = d->n ? (float)ok / (float)d->n : 0.0f;
    return d->n ? perte / (float)d->n : 0.0f;
}

int ml_reseau_nb_neurones(const Reseau *r)
{
    int s = 0;
    for (int l = 1; l < r->nl - 1; l++) s += r->n[l];
    return s;
}

/* ====================================================================
   K-MEANS / K-NN
   ==================================================================== */
void ml_kmeans_init(KMeans *km, int k, unsigned seed)
{
    unsigned s = seed ? seed : 3u;
    if (k < 1) k = 1;
    if (k > 6) k = 6;
    km->k = k; km->iter = 0; km->inertie = 0;
    for (int i = 0; i < km->n; i++) km->aff[i] = -1;
    for (int c = 0; c < k; c++) {
        int idx = km->n ? (int)(ml_rnd(&s) * (float)km->n) % km->n : 0;
        km->c[c][0] = km->n ? km->x[idx][0] : 0;
        km->c[c][1] = km->n ? km->x[idx][1] : 0;
    }
}

int ml_kmeans_pas(KMeans *km)
{
    int change = 0;
    float sx[6] = {0}, sy[6] = {0}; int cnt[6] = {0};
    km->inertie = 0;
    for (int i = 0; i < km->n; i++) {
        int best = 0; float bd = 1e30f;
        for (int c = 0; c < km->k; c++) {
            float dx = km->x[i][0] - km->c[c][0], dy = km->x[i][1] - km->c[c][1];
            float dd = dx * dx + dy * dy;
            if (dd < bd) { bd = dd; best = c; }
        }
        if (km->aff[i] != best) { km->aff[i] = best; change++; }
        km->inertie += bd;
        sx[best] += km->x[i][0]; sy[best] += km->x[i][1]; cnt[best]++;
    }
    for (int c = 0; c < km->k; c++)
        if (cnt[c] > 0) { km->c[c][0] = sx[c] / (float)cnt[c]; km->c[c][1] = sy[c] / (float)cnt[c]; }
    km->iter++;
    return change;
}

int ml_knn(const Donnees *d, float x, float y, int k, float *proba1)
{
    char used[ML_NMAX] = {0};
    int uns = 0, tot = 0;
    if (k > d->n) k = d->n;
    for (int t = 0; t < k; t++) {
        int best = -1; float bd = 1e30f;
        for (int i = 0; i < d->n; i++) {
            if (used[i]) continue;
            float dx = d->x[i][0] - x, dy = d->x[i][1] - y, dd = dx * dx + dy * dy;
            if (dd < bd) { bd = dd; best = i; }
        }
        if (best < 0) break;
        used[best] = 1; tot++; uns += d->y[best];
    }
    float p = tot ? (float)uns / (float)tot : 0.5f;
    if (proba1) *proba1 = p;
    return p >= 0.5f;
}

/* ====================================================================
   REGRESSION
   ==================================================================== */
void ml_regression_pas(const float *x, const float *y, int n, float *w, float *b, float lr)
{
    float gw = 0, gb = 0;
    if (n <= 0) return;
    for (int i = 0; i < n; i++) {
        float e = *w * x[i] + *b - y[i];
        gw += e * x[i]; gb += e;
    }
    *w -= lr * 2.0f * gw / (float)n;
    *b -= lr * 2.0f * gb / (float)n;
}

float ml_regression_mse(const float *x, const float *y, int n, float w, float b)
{
    float s = 0;
    for (int i = 0; i < n; i++) { float e = w * x[i] + b - y[i]; s += e * e; }
    return n ? s / (float)n : 0.0f;
}

int ml_poly_ajuster(const float *x, const float *y, int n, int degre, double *coef)
{
    double A[14][15];
    int m = degre + 1;
    if (degre < 0 || degre > 12 || n < 1) return 0;
    for (int i = 0; i < m; i++) for (int j = 0; j <= m; j++) A[i][j] = 0;
    for (int k = 0; k < n; k++) {
        double p[27]; p[0] = 1;
        for (int e = 1; e <= 2 * degre; e++) p[e] = p[e - 1] * (double)x[k];
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < m; j++) A[i][j] += p[i + j];
            A[i][m] += p[i] * (double)y[k];
        }
    }
    for (int i = 0; i < m; i++) A[i][i] += 1e-9;
    for (int c = 0; c < m; c++) {
        int piv = c;
        for (int r = c + 1; r < m; r++) if (fabs(A[r][c]) > fabs(A[piv][c])) piv = r;
        if (fabs(A[piv][c]) < 1e-14) return 0;
        if (piv != c) for (int j = 0; j <= m; j++) { double t = A[c][j]; A[c][j] = A[piv][j]; A[piv][j] = t; }
        for (int r = 0; r < m; r++) {
            if (r == c) continue;
            double f = A[r][c] / A[c][c];
            for (int j = c; j <= m; j++) A[r][j] -= f * A[c][j];
        }
    }
    for (int i = 0; i < m; i++) coef[i] = A[i][m] / A[i][i];
    return 1;
}

double ml_poly_eval(const double *coef, int degre, double x)
{
    double s = 0;
    for (int i = degre; i >= 0; i--) s = s * x + coef[i];
    return s;
}

/* ====================================================================
   Q-LEARNING : le "manoir" est une grille ; l'agent doit atteindre la bibliothèque
   ==================================================================== */
static const char *CARTE_GRILLE[GH] = {
    "...#...B",
    ".#.#.T#.",
    ".#....#.",
    ".###T...",
    ".....##.",
    "S..T...."
};

void ml_grille_reset_q(Grille *g)
{
    memset(g->q, 0, sizeof g->q);
    g->ax = g->dep_x; g->ay = g->dep_y;
    g->episodes = 0; g->pas_ep = 0; g->succes = 0; g->recompense_ep = 0;
}

void ml_grille_init(Grille *g, unsigned seed)
{
    memset(g, 0, sizeof *g);
    for (int y = 0; y < GH; y++)
        for (int x = 0; x < GW; x++) {
            char c = CARTE_GRILLE[y][x];
            g->mur[y][x]   = (c == '#');
            g->piege[y][x] = (c == 'T');
            if (c == 'B') { g->but_x = x; g->but_y = y; }
            if (c == 'S') { g->dep_x = x; g->dep_y = y; }
        }
    g->eps = 0.3f; g->alpha = 0.5f; g->gamma = 0.9f;
    g->rng = seed ? seed : 11u;
    ml_grille_reset_q(g);
}

int ml_grille_politique(const Grille *g, int x, int y)
{
    int best = 0;
    for (int a = 1; a < 4; a++) if (g->q[y][x][a] > g->q[y][x][best]) best = a;
    return best;
}

int ml_grille_pas(Grille *g)
{
    static const int DX[4] = {0, 0, -1, 1}, DY[4] = {-1, 1, 0, 0};
    int a;
    if (ml_rnd(&g->rng) < g->eps) a = (int)(ml_rnd(&g->rng) * 4.0f) & 3;
    else {
        /* départage aléatoire des égalités */
        float m = g->q[g->ay][g->ax][0];
        for (int k = 1; k < 4; k++) if (g->q[g->ay][g->ax][k] > m) m = g->q[g->ay][g->ax][k];
        int cand[4], nc = 0;
        for (int k = 0; k < 4; k++) if (g->q[g->ay][g->ax][k] >= m - 1e-6f) cand[nc++] = k;
        a = cand[(int)(ml_rnd(&g->rng) * (float)nc) % nc];
    }
    int nx = g->ax + DX[a], ny = g->ay + DY[a];
    float rec = -0.1f; int fin = 0;
    if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || g->mur[ny][nx]) { nx = g->ax; ny = g->ay; rec = -0.5f; }
    else if (nx == g->but_x && ny == g->but_y) { rec = 10.0f; fin = 1; }
    else if (g->piege[ny][nx])                 { rec = -10.0f; fin = 2; }

    float futur = 0;
    if (!fin) {
        futur = g->q[ny][nx][0];
        for (int k = 1; k < 4; k++) if (g->q[ny][nx][k] > futur) futur = g->q[ny][nx][k];
    }
    float *q = &g->q[g->ay][g->ax][a];
    *q += g->alpha * (rec + g->gamma * futur - *q);

    g->ax = nx; g->ay = ny; g->pas_ep++; g->recompense_ep += rec;
    if (!fin && g->pas_ep >= 80) fin = 3;
    if (fin) {
        g->episodes++;
        if (fin == 1) g->succes++;
        g->ax = g->dep_x; g->ay = g->dep_y; g->pas_ep = 0; g->recompense_ep = 0;
    }
    return fin;
}

int ml_grille_chemin(const Grille *g, int *xs, int *ys, int max)
{
    static const int DX[4] = {0, 0, -1, 1}, DY[4] = {-1, 1, 0, 0};
    int x = g->dep_x, y = g->dep_y, n = 0;
    while (n < max) {
        xs[n] = x; ys[n] = y; n++;
        if (x == g->but_x && y == g->but_y) return n;
        int a = ml_grille_politique(g, x, y);
        int nx = x + DX[a], ny = y + DY[a];
        if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || g->mur[ny][nx] || g->piege[ny][nx]) return 0;
        x = nx; y = ny;
        for (int i = 0; i < n; i++) if (xs[i] == x && ys[i] == y) return 0;   /* boucle */
    }
    return 0;
}

/* ====================================================================
   NLP
   ==================================================================== */
void ml_nlp_normaliser(const char *in, char *out, size_t n)
{
    size_t o = 0; int espace = 1;
    const unsigned char *p = (const unsigned char *)in;
    if (n == 0) return;
    while (*p && o + 3 < n) {
        char c = 0; const char *multi = NULL;
        if (*p < 0x80) {
            c = (char)tolower(*p); p++;
        } else if (*p == 0xC3 && p[1]) {
            unsigned char b = p[1]; p += 2;
            if ((b >= 0xA0 && b <= 0xA5) || (b >= 0x80 && b <= 0x85)) c = 'a';
            else if (b == 0xA7 || b == 0x87) c = 'c';
            else if ((b >= 0xA8 && b <= 0xAB) || (b >= 0x88 && b <= 0x8B)) c = 'e';
            else if ((b >= 0xAC && b <= 0xAF) || (b >= 0x8C && b <= 0x8F)) c = 'i';
            else if (b == 0xB1 || b == 0x91) c = 'n';
            else if ((b >= 0xB2 && b <= 0xB6) || (b >= 0x92 && b <= 0x96)) c = 'o';
            else if ((b >= 0xB9 && b <= 0xBC) || (b >= 0x99 && b <= 0x9C)) c = 'u';
            else c = ' ';
        } else if (*p == 0xC5 && (p[1] == 0x93 || p[1] == 0x92)) {
            multi = "oe"; p += 2;
        } else {
            p++; while (*p && (*p & 0xC0) == 0x80) p++;
            c = ' ';
        }
        if (multi) { out[o++] = multi[0]; out[o++] = multi[1]; espace = 0; continue; }
        if (!isalnum((unsigned char)c)) c = ' ';
        if (c == ' ') { if (espace) continue; espace = 1; }
        else espace = 0;
        out[o++] = c;
    }
    while (o > 0 && out[o - 1] == ' ') o--;
    out[o] = '\0';
}

int ml_nlp_vide(const char *j)
{
    static const char *V[] = {
        "le","la","les","un","une","des","de","du","et","ou","a","au","aux","en","dans","sur",
        "est","es","suis","sont","ce","cet","cette","ces","je","tu","il","elle","on","nous",
        "vous","ils","elles","me","te","se","ma","mon","mes","ta","ton","tes","sa","son","ses",
        "que","qui","quoi","qu","ne","pas","pour","par","avec","plus","mais","donc","or","ni",
        "car","y","l","d","j","m","t","s","c","n", NULL };
    for (int i = 0; V[i]; i++) if (strcmp(j, V[i]) == 0) return 1;
    return 0;
}

int ml_nlp_jetons(const char *in, char jetons[][24], int max)
{
    char norm[512]; int nb = 0;
    ml_nlp_normaliser(in, norm, sizeof norm);
    char *p = norm;
    while (*p && nb < max) {
        while (*p == ' ') p++;
        if (!*p) break;
        int l = 0;
        while (p[l] && p[l] != ' ') l++;
        int c = l < 23 ? l : 23;
        memcpy(jetons[nb], p, (size_t)c); jetons[nb][c] = '\0'; nb++;
        p += l;
    }
    return nb;
}

int ml_distance_edition(const char *a, const char *b)
{
    int la = (int)strlen(a), lb = (int)strlen(b);
    int d[26][26];
    if (la > 24) la = 24;
    if (lb > 24) lb = 24;
    for (int i = 0; i <= la; i++) d[i][0] = i;
    for (int j = 0; j <= lb; j++) d[0][j] = j;
    for (int i = 1; i <= la; i++)
        for (int j = 1; j <= lb; j++) {
            int c = a[i - 1] == b[j - 1] ? 0 : 1;
            int m = d[i - 1][j] + 1;
            if (d[i][j - 1] + 1 < m) m = d[i][j - 1] + 1;
            if (d[i - 1][j - 1] + c < m) m = d[i - 1][j - 1] + c;
            d[i][j] = m;
        }
    return d[la][lb];
}

/* ====================================================================
   MINI MODELE DE LANGAGE (bigrammes)
   ==================================================================== */
static int lm_id(ModeleLangue *m, const char *w, int creer)
{
    for (int i = 0; i < m->nm; i++) if (strcmp(m->mots[i], w) == 0) return i;
    if (!creer || m->nm >= LM_MAXMOTS) return -1;
    snprintf(m->mots[m->nm], 24, "%s", w);
    return m->nm++;
}

static int lm_id_const(const ModeleLangue *m, const char *w)
{
    for (int i = 0; i < m->nm; i++) if (strcmp(m->mots[i], w) == 0) return i;
    return -1;
}

static int lm_est_ponct(const char *w) { return w[0] && !w[1] && strchr(".,;:!?", w[0]) != NULL; }

void ml_lm_entrainer(ModeleLangue *m, const char *corpus)
{
    memset(m, 0, sizeof *m);
    int prev = -1;
    const char *p = corpus;
    while (*p) {
        while (*p == ' ' || *p == '\n' || *p == '\t') p++;
        if (!*p) break;
        char w[24]; int l = 0;
        while (*p && *p != ' ' && *p != '\n' && *p != '\t') { if (l < 23) w[l++] = *p; p++; }
        w[l] = '\0';
        /* sépare la ponctuation finale */
        char fin = 0;
        if (l > 1 && strchr(".,;:!?", w[l - 1])) { fin = w[l - 1]; w[--l] = '\0'; }
        const char *suite[2] = { w, NULL };
        char pc[2] = { fin, 0 };
        if (fin) suite[1] = pc;
        for (int k = 0; k < 2 && suite[k]; k++) {
            int id = lm_id(m, suite[k], 1);
            if (id < 0) continue;
            if (prev >= 0) {
                int found = 0;
                for (int e = 0; e < m->nb; e++)
                    if (m->de[e] == prev && m->vers[e] == id) { m->cpt[e]++; found = 1; break; }
                if (!found && m->nb < LM_MAXBIG) { m->de[m->nb] = prev; m->vers[m->nb] = id; m->cpt[m->nb] = 1; m->nb++; }
            }
            prev = id;
        }
    }
}

typedef struct { int id; float p; } Cand;
static int cmp_cand(const void *a, const void *b)
{
    float d = ((const Cand *)b)->p - ((const Cand *)a)->p;
    return d > 0 ? 1 : (d < 0 ? -1 : 0);
}

static int lm_candidats(const ModeleLangue *m, int w, float t, Cand *c, int max)
{
    int n = 0; float somme = 0;
    if (t < 0.05f) t = 0.05f;
    for (int e = 0; e < m->nb && n < max; e++)
        if (m->de[e] == w) {
            c[n].id = m->vers[e];
            c[n].p = powf((float)m->cpt[e], 1.0f / t);     /* = softmax(log(compte) / T) */
            somme += c[n].p; n++;
        }
    for (int i = 0; i < n; i++) c[i].p /= somme;
    qsort(c, (size_t)n, sizeof c[0], cmp_cand);
    return n;
}

int ml_lm_suivants(const ModeleLangue *m, const char *mot, float t, int max, const char **mots, float *probs)
{
    Cand c[64];
    int w = lm_id_const(m, mot);
    if (w < 0) return 0;
    int n = lm_candidats(m, w, t, c, 64);
    if (n > max) n = max;
    for (int i = 0; i < n; i++) { mots[i] = m->mots[c[i].id]; probs[i] = c[i].p; }
    return n;
}

int ml_lm_generer(const ModeleLangue *m, const char *debut, int nb_mots, float t, unsigned *rng, char *out, size_t n)
{
    size_t o = 0; int w;
    if (n < 4) return 0;
    out[0] = '\0';
    w = lm_id_const(m, debut);
    if (w < 0) w = lm_id_const(m, "Richard");
    if (w < 0) return 0;
    o += (size_t)snprintf(out + o, n - o, "%s", m->mots[w]);
    for (int i = 0; i < nb_mots && o + 30 < n; i++) {
        Cand c[64];
        int nc = lm_candidats(m, w, t, c, 64);
        if (nc == 0) { w = lm_id_const(m, "."); if (w < 0) break; nc = lm_candidats(m, w, t, c, 64); if (nc == 0) break; }
        float r = ml_rnd(rng), acc = 0; int pick = c[0].id;
        for (int k = 0; k < nc; k++) { acc += c[k].p; if (r <= acc) { pick = c[k].id; break; } }
        const char *mot = m->mots[pick];
        o += (size_t)snprintf(out + o, n - o, lm_est_ponct(mot) ? "%s" : " %s", mot);
        w = pick;
    }
    return 1;
}

/* ====================================================================
   EQUITE / BIAIS
   ==================================================================== */
void ml_equite_generer(Candidat *c, unsigned seed)
{
    unsigned s = seed ? seed : 5u;
    for (int i = 0; i < EQ_N; i++) {
        float comp = ml_gauss(&s);
        c[i].groupe  = i % 2;
        c[i].qualifie = comp > 0.1f;
        /* le test de sélection est biaisé contre le groupe 1 (données historiques biaisées) */
        c[i].score = comp + 0.35f * ml_gauss(&s) - (c[i].groupe ? 0.6f : 0.0f);
    }
}

void ml_equite_evaluer(const Candidat *c, int n, const float seuil[2], Equite *e)
{
    int tot[2] = {0}, acc[2] = {0}, qual[2] = {0}, tp[2] = {0}, ok = 0;
    for (int i = 0; i < n; i++) {
        int g = c[i].groupe, adm = c[i].score >= seuil[g];
        tot[g]++; acc[g] += adm;
        if (c[i].qualifie) { qual[g]++; tp[g] += adm; }
        if (adm == c[i].qualifie) ok++;
    }
    for (int g = 0; g < 2; g++) {
        e->accept[g] = tot[g] ? (float)acc[g] / (float)tot[g] : 0;
        e->tpr[g]    = qual[g] ? (float)tp[g] / (float)qual[g] : 0;
    }
    e->precision    = n ? (float)ok / (float)n : 0;
    e->ecart_parite = fabsf(e->accept[0] - e->accept[1]);
    e->ecart_tpr    = fabsf(e->tpr[0] - e->tpr[1]);
}
