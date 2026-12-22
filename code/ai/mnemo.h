#ifndef MNEMO_H
#define MNEMO_H

/* mnemo.h - MNÉMOSYNE, l'IA fictive du manoir.
   Moteur de dialogue honnête : normalisation, jetons, comparaison avec des mots-clés d'intentions
   (distance d'édition pour les fautes de frappe), puis réponse dépendant de l'habilitation du joueur.
   Les réponses « enquête » s'appuient sur le vrai moteur d'inférence du jeu. */

#include <stddef.h>
#include "structures.h"
#include "profil.h"

#define MN_MAX_JETONS 16
#define MN_MAX_SCORES 6

typedef struct {
    char   jeton[24];
    int    mot_vide;
} MnJeton;

typedef struct {
    MnJeton jetons[MN_MAX_JETONS];
    int     nj;
    int     top_id[MN_MAX_SCORES];        /* intentions les mieux classées */
    float   top_score[MN_MAX_SCORES];
    int     nb_top;
    int     gagnante;                     /* -1 si aucune */
    int     palier;                       /* 0..2 : niveau de détail de la réponse */
} MnTrace;

int         mnemo_nb_intentions(void);
const char *mnemo_id_intention(int i);

/* Analyse seulement (sans répondre) : sert au laboratoire « Comprendre une phrase ». */
void mnemo_comprendre(const char *question, MnTrace *t);

/* Réponse complète. g peut être NULL (menu / archives). */
void mnemo_repondre(const char *question, const Profil *p, Game *g, char *out, size_t n, MnTrace *t);

#endif
