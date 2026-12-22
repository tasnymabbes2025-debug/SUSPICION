#ifndef CRYPTO_H
#define CRYPTO_H

#include <stddef.h>

/* Chiffrements classiques utilisés pour les messages cryptés des archives.
   Seules les lettres A-Z / a-z sont transformées ; le reste est conservé. */

void crypto_cesar(const char *in, int decalage, char *out, size_t n);   /* decalage < 0 : déchiffre */
void crypto_vigenere(const char *in, const char *cle, int sens, char *out, size_t n); /* sens +1 / -1 */
void crypto_rail_chiffrer(const char *in, int rails, char *out, size_t n);
void crypto_rail_dechiffrer(const char *in, int rails, char *out, size_t n);

/* Indice de coïncidence approximatif (texte lisible ~0.074 en français) :
   sert d'outil d'aide dans l'interface. Retourne x1000. */
int  crypto_indice_coincidence(const char *s);

#endif
