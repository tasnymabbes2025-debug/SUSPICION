#ifndef ML_H
#define ML_H

/* ml.h - algorithmes d'IA réels utilisés par le Laboratoire.
   Aucune dépendance graphique : tout est testable en console.
   Les générateurs aléatoires sont internes (xorshift) pour ne pas perturber rand(). */

#include <stddef.h>

#define ML_NMAX     400
#define ML_MAXL     5     /* couches totales (entrée + cachées + sortie) */
#define ML_MAXN     10    /* neurones max par couche */

/* ---------- aléatoire ---------- */
float ml_rnd(unsigned *s);            /* [0,1[ */
float ml_gauss(unsigned *s);          /* N(0,1) */

/* ---------- jeux de données 2D ---------- */
typedef enum { DS_XOR = 0, DS_CERCLES, DS_SPIRALE, DS_BLOBS, NB_DS } TypeDonnees;
typedef struct {
    int   n;
    float x[ML_NMAX][2];
    int   y[ML_NMAX];       /* 0 ou 1 */
} Donnees;

const char *ml_nom_donnees(int t);
void ml_donnees_generer(Donnees *d, int type, int n, float bruit, unsigned seed);

/* ---------- réseau de neurones (perceptron multicouche) ---------- */
typedef enum { ACT_SIGMOIDE = 0, ACT_TANH, ACT_RELU, NB_ACT } Activation;
const char *ml_nom_activation(int a);
float ml_activer(int act, float z);
float ml_derivee(int act, float z, float a);

#define FEAT_X    1
#define FEAT_Y    2
#define FEAT_X2   4
#define FEAT_Y2   8
#define FEAT_XY   16
#define FEAT_SINX 32
#define FEAT_SINY 64
int ml_features(int masque, float x, float y, float *out);   /* retourne le nombre */

typedef struct {
    int   nl;                       /* nombre de couches */
    int   n[ML_MAXL];
    int   act;
    int   feat;
    float w[ML_MAXL][ML_MAXN][ML_MAXN];
    float b[ML_MAXL][ML_MAXN];
    float a[ML_MAXL][ML_MAXN];
    float z[ML_MAXL][ML_MAXN];
    float d[ML_MAXL][ML_MAXN];
    unsigned rng;
    int   epoques;
} Reseau;

/* nb_cachees couches cachées (0..3) de tailles tailles[] (1..8). */
void  ml_reseau_init(Reseau *r, int feat, int nb_cachees, const int *tailles, int act, unsigned seed);
float ml_reseau_predire(Reseau *r, float x, float y);              /* probabilité de la classe 1 */
float ml_reseau_epoque(Reseau *r, const Donnees *d, float lr);     /* 1 passe SGD ; retourne la perte */
float ml_reseau_evaluer(Reseau *r, const Donnees *d, float *precision);
int   ml_reseau_nb_neurones(const Reseau *r);                      /* neurones cachés */

/* ---------- k-means / k-NN ---------- */
typedef struct {
    int   n;
    float x[ML_NMAX][2];
    int   k;
    float c[6][2];
    int   aff[ML_NMAX];
    int   iter;
    float inertie;
} KMeans;
void  ml_kmeans_init(KMeans *km, int k, unsigned seed);   /* choisit k centres parmi les points */
int   ml_kmeans_pas(KMeans *km);                          /* retourne le nb de points ayant changé de cluster */

int   ml_knn(const Donnees *d, float x, float y, int k, float *proba1);

/* ---------- régression & surapprentissage ---------- */
void  ml_regression_pas(const float *x, const float *y, int n, float *w, float *b, float lr);
float ml_regression_mse(const float *x, const float *y, int n, float w, float b);
int   ml_poly_ajuster(const float *x, const float *y, int n, int degre, double *coef);  /* 1 = ok */
double ml_poly_eval(const double *coef, int degre, double x);

/* ---------- apprentissage par renforcement (Q-learning) ---------- */
#define GW 8
#define GH 6
typedef struct {
    int   mur[GH][GW];
    int   piege[GH][GW];
    int   but_x, but_y, dep_x, dep_y;
    float q[GH][GW][4];             /* haut, bas, gauche, droite */
    int   ax, ay;
    int   episodes, pas_ep, succes;
    float recompense_ep;
    float eps, alpha, gamma;
    unsigned rng;
} Grille;
void  ml_grille_init(Grille *g, unsigned seed);
void  ml_grille_reset_q(Grille *g);
/* Un pas d'apprentissage. Retourne 0 = continue, 1 = but atteint, 2 = piège, 3 = temps écoulé. */
int   ml_grille_pas(Grille *g);
int   ml_grille_politique(const Grille *g, int x, int y);   /* meilleure action */
int   ml_grille_chemin(const Grille *g, int *xs, int *ys, int max);  /* chemin glouton ; retourne sa longueur (0 si échec) */

/* ---------- NLP ---------- */
void  ml_nlp_normaliser(const char *in, char *out, size_t n);
int   ml_nlp_jetons(const char *in, char jetons[][24], int max);   /* normalise + découpe */
int   ml_nlp_vide(const char *jeton);                               /* mot vide ? */
int   ml_distance_edition(const char *a, const char *b);

/* ---------- mini modèle de langage (bigrammes) ---------- */
#define LM_MAXMOTS 2400
#define LM_MAXBIG  14000
typedef struct {
    char  mots[LM_MAXMOTS][24];
    int   nm;
    int   de[LM_MAXBIG], vers[LM_MAXBIG], cpt[LM_MAXBIG];
    int   nb;
} ModeleLangue;
void  ml_lm_entrainer(ModeleLangue *m, const char *corpus);
/* Distribution des mots suivants (triée), à température t. Retourne le nombre (<= max). */
int   ml_lm_suivants(const ModeleLangue *m, const char *mot, float t, int max, const char **mots, float *probs);
int   ml_lm_generer(const ModeleLangue *m, const char *debut, int nb_mots, float t, unsigned *rng, char *out, size_t n);

/* ---------- équité / biais ---------- */
#define EQ_N 300
typedef struct { int groupe; float score; int qualifie; } Candidat;
typedef struct {
    float accept[2];       /* taux d'acceptation par groupe */
    float tpr[2];          /* taux de vrais positifs par groupe */
    float precision;       /* exactitude globale */
    float ecart_parite;    /* |accept0 - accept1| */
    float ecart_tpr;       /* |tpr0 - tpr1| */
} Equite;
void  ml_equite_generer(Candidat *c, unsigned seed);
void  ml_equite_evaluer(const Candidat *c, int n, const float seuil[2], Equite *e);

#endif
