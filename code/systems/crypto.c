/* crypto.c - chiffrements classiques (César, Vigenère, clôture/rail fence) */

#include <string.h>
#include <ctype.h>
#include "crypto.h"

static char decaler(char c, int d)
{
    if (c >= 'A' && c <= 'Z') return (char)('A' + ((c - 'A' + d) % 26 + 26) % 26);
    if (c >= 'a' && c <= 'z') return (char)('a' + ((c - 'a' + d) % 26 + 26) % 26);
    return c;
}

void crypto_cesar(const char *in, int decalage, char *out, size_t n)
{
    size_t i = 0;
    if (n == 0) return;
    for (; in[i] && i + 1 < n; i++) out[i] = decaler(in[i], decalage);
    out[i] = '\0';
}

void crypto_vigenere(const char *in, const char *cle, int sens, char *out, size_t n)
{
    size_t i = 0, k = 0, lc = cle ? strlen(cle) : 0;
    if (n == 0) return;
    for (; in[i] && i + 1 < n; i++) {
        char c = in[i];
        if (isalpha((unsigned char)c) && lc > 0) {
            int d = toupper((unsigned char)cle[k % lc]) - 'A';
            if (d < 0 || d > 25) d = 0;
            out[i] = decaler(c, sens * d);
            k++;
        } else out[i] = c;
    }
    out[i] = '\0';
}

/* Rail fence : on parcourt le texte en zigzag sur `rails` lignes. */
static void rail_indices(size_t len, int rails, int *ordre)
{
    int pos = 0;
    for (int r = 0; r < rails; r++) {
        int pas = 2 * (rails - 1);
        for (size_t i = (size_t)r; i < len; i += (size_t)pas) {
            ordre[pos++] = (int)i;
            int bas = (int)i + pas - 2 * r;
            if (r > 0 && r < rails - 1 && (size_t)bas < len) ordre[pos++] = bas;
        }
    }
}

void crypto_rail_chiffrer(const char *in, int rails, char *out, size_t n)
{
    size_t len = strlen(in);
    int ordre[512];
    if (n == 0) return;
    if (rails < 2 || len >= 512 || len + 1 > n) { strncpy(out, in, n - 1); out[n - 1] = 0; return; }
    rail_indices(len, rails, ordre);
    for (size_t i = 0; i < len; i++) out[i] = in[ordre[i]];
    out[len] = '\0';
}

void crypto_rail_dechiffrer(const char *in, int rails, char *out, size_t n)
{
    size_t len = strlen(in);
    int ordre[512];
    if (n == 0) return;
    if (rails < 2 || len >= 512 || len + 1 > n) { strncpy(out, in, n - 1); out[n - 1] = 0; return; }
    rail_indices(len, rails, ordre);
    for (size_t i = 0; i < len; i++) out[ordre[i]] = in[i];
    out[len] = '\0';
}

int crypto_indice_coincidence(const char *s)
{
    int f[26] = {0}, total = 0;
    for (; *s; s++)
        if (isalpha((unsigned char)*s)) { f[toupper((unsigned char)*s) - 'A']++; total++; }
    if (total < 2) return 0;
    long somme = 0;
    for (int i = 0; i < 26; i++) somme += (long)f[i] * (f[i] - 1);
    return (int)(1000L * somme / ((long)total * (total - 1)));
}
