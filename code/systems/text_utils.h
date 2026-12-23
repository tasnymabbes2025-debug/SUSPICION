#ifndef TEXT_UTILS_H
#define TEXT_UTILS_H

/* text_utils.h - utilitaires deterministes de traitement de texte
   (normalisation UTF-8, decoupage en jetons, mots vides, distance d'edition).
   Aucun algorithme de Machine Learning. */

#include <stddef.h>

/* Normalise une chaine UTF-8 : minuscules, accents retires, ligature oe,
   ponctuation remplacee par des espaces simples. */
void text_normaliser(const char *in, char *out, size_t n);

/* Retourne 1 si le jeton normalise est un mot vide francais courant. */
int text_is_stopword(const char *jeton);

/* Decoupe une chaine en au plus `max` jetons normalises (max 23 octets chacun).
   Retourne le nombre de jetons ecrits. */
int text_tokenize(const char *in, char jetons[][24], int max);

/* Distance d'edition de Levenshtein entre deux chaines ASCII normalisees
   (tronquees a 24 caracteres). */
int text_edit_distance(const char *a, const char *b);

#endif /* TEXT_UTILS_H */
