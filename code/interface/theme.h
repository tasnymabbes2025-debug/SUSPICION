#ifndef THEME_H
#define THEME_H

/* theme.h - identité visuelle de SUSPICION : palette, polices, cadres, boutons animés,
   fonds, sons et petits widgets (curseur, onglets, saisie, défilement). Dépend de Raylib. */

#include "raylib.h"

#define LARGEUR 1280
#define HAUTEUR 720

/* ---------- palette : noir profond, anthracite, violet sombre, bleu nuit, touches lumineuses ---------- */
#define C_VIDE        ((Color){  5,   5,  10, 255})
#define C_NUIT        ((Color){ 10,  13,  30, 255})
#define C_NUIT2       ((Color){ 18,  20,  44, 255})
#define C_ANTH        ((Color){ 30,  30,  40, 255})
#define C_VIOLET      ((Color){ 62,  34, 104, 255})
#define C_VIOLET_VIF  ((Color){150, 100, 240, 255})
#define C_OR          ((Color){214, 160,  60, 255})
#define C_OR_CLAIR    ((Color){255, 214, 120, 255})
#define C_OR_SOMBRE   ((Color){110,  82,  40, 255})
#define C_NEON        ((Color){ 90, 225, 255, 255})
#define C_NEON2       ((Color){200, 110, 255, 255})
#define C_TEXTE       ((Color){234, 228, 216, 255})
#define C_TEXTE_DOUX  ((Color){160, 156, 172, 255})
#define C_GRIS        ((Color){110, 106, 120, 255})
#define C_ENCRE       ((Color){ 52,  34,  22, 255})
#define C_ROUGE       ((Color){206,  54,  64, 255})
#define C_VERT        ((Color){ 80, 205, 120, 255})
#define C_ORANGE      ((Color){240, 160,  40, 255})

typedef enum { F_LOGO = 0, F_TITRE, F_UI, F_UI_M, F_LECTURE, F_MONO, F_HUD, NB_FONTS } FamilleFonte;
typedef enum { FOND_MANOIR = 0, FOND_NEURAL, FOND_ARCHIVES, FOND_SOMBRE } StyleFond;
typedef enum { STYLE_OR = 0, STYLE_NEON, STYLE_DANGER } StyleBouton;
typedef enum { SND_CLIC = 0, SND_SURVOL, SND_OK, SND_ERREUR, SND_NIVEAU, SND_FRAPPE, NB_SONS } IdSon;

/* ---------- cycle de vie ---------- */
void  theme_init(void);
void  theme_fin(void);
void  theme_frame(float dt);             /* à appeler une fois par image */
float temps(void);                       /* secondes depuis le lancement */
float dt_frame(void);
void  theme_verrou(float secondes);      /* ignore les clics un court instant (changement d'écran) */
void  theme_bloquer(int oui);            /* un calque modal capte les clics */
int   clic(void);                        /* clic gauche relâché, non verrouillé */
int   survol(Rectangle r);

/* ---------- texte ---------- */
Font  fonte(int fam, int taille);
void  txt(int fam, int taille, const char *s, float x, float y, Color c);
void  txt_c(int fam, int taille, const char *s, float cx, float y, Color c);
void  txt_d(int fam, int taille, const char *s, float xd, float y, Color c);     /* aligné à droite */
float txt_w(int fam, int taille, const char *s);
void  txt_lueur(int fam, int taille, const char *s, float cx, float y, Color c, Color halo);  /* centré + halo */
/* paragraphe avec retour à la ligne ; maxc >= 0 : nombre de caractères visibles (machine à écrire).
   Retourne la hauteur occupée. */
float para(int fam, int taille, const char *s, float x, float y, float w, Color c, float interligne, int maxc);
float para_h(int fam, int taille, const char *s, float w, float interligne);
int   utf8_len(const char *s);

/* ---------- ambiance ---------- */
void  fond_ecran(int style);
void  lueur(float x, float y, float rayon, Color c, float alpha);
void  lueur_debut(void);
void  lueur_fin(void);
void  vignette(float force);

/* ---------- panneaux ---------- */
void  cadre_or(Rectangle r, Color fond, Color bord, float lueur_anim);
void  panneau_hud(Rectangle r, Color accent, const char *titre);
void  parchemin(Rectangle r);
void  titre_ecran(const char *t);
void  separateur(float x, float y, float w, Color c);

/* ---------- widgets ---------- */
float hov_anim(Rectangle r, int actif);                    /* 0..1 animé */
int   bouton_s(Rectangle r, const char *label, int actif, int style);
int   bouton_c(Rectangle r, const char *label, int on, int style);   /* compact, sans ornements */
/* triangle dessiné quel que soit le sens des sommets (Raylib exige l'ordre anti-horaire) */
static inline void tri(Vector2 a, Vector2 b, Vector2 c, Color col) { DrawTriangle(a, b, c, col); DrawTriangle(a, c, b, col); }
static inline int bouton(Rectangle r, const char *l, int a) { return bouton_s(r, l, a, STYLE_OR); }
int   carte_cliquable(Rectangle r);                        /* zone cliquable générique : retourne 1 au clic */
int   curseur(Rectangle r, float *v, float mn, float mx, const char *etiquette, const char *fmt, Color c);
int   onglets(Rectangle r, const char **labels, int n, int sel, int style);
int   interrupteur(Rectangle r, const char *label, int *v);
void  barre(Rectangle r, float v, Color c);                /* v dans [0,1] */
float defilement(Rectangle zone, float *off, float hauteur_contenu);   /* retourne le maximum */

typedef struct { char t[220]; int n; float rep; } Saisie;
int   saisie_maj(Saisie *s);                               /* 1 si Entrée */
void  saisie_dessin(Rectangle r, const Saisie *s, const char *invite, int actif);

/* ---------- messages et sons ---------- */
void  toast(const char *msg, Color c);
void  toast_dessin(void);
void  son(int id);
void  son_actif(int oui);
void  ambiance_maj(void);

/* ---------- illustrations procédurales (art.c) ---------- */
void  art_portrait(Rectangle r, int suspect, float stress, int cadre_selection);
void  art_scene(int scene, Rectangle r);
void  art_icone_indice(int cat, Rectangle r, Color c);
void  art_icone_piece(int piece, Rectangle r, Color c);
void  art_manoir(float x, float y, float echelle, float t);
void  art_detective(float x, float y, float echelle);

#endif
