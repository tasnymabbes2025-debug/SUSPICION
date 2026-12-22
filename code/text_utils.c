/* text_utils.c - utilitaires deterministes de traitement de texte
   (normalisation UTF-8, mots vides, jetonisation, distance d'edition)
   utilises par le dialogue par mots-cles de Mnemosyne et la
   verification des reponses d'enigmes. */

#include <ctype.h>
#include <string.h>
#include "text_utils.h"

void text_normaliser(const char *in, char *out, size_t n)
{
    size_t o = 0;
    int espace = 1;
    const unsigned char *p = (const unsigned char *)in;
    if (!out || n == 0) return;
    if (!in) { out[0] = '\0'; return; }

    while (*p && o + 3 < n) {
        char c = 0;
        const char *multi = NULL;
        if (*p < 0x80) {
            c = (char)tolower(*p);
            p++;
        } else if (*p == 0xC3 && p[1]) {
            unsigned char b = p[1];
            p += 2;
            if ((b >= 0xA0 && b <= 0xA5) || (b >= 0x80 && b <= 0x85)) c = 'a';
            else if (b == 0xA7 || b == 0x87) c = 'c';
            else if ((b >= 0xA8 && b <= 0xAB) || (b >= 0x88 && b <= 0x8B)) c = 'e';
            else if ((b >= 0xAC && b <= 0xAF) || (b >= 0x8C && b <= 0x8F)) c = 'i';
            else if (b == 0xB1 || b == 0x91) c = 'n';
            else if ((b >= 0xB2 && b <= 0xB6) || (b >= 0x92 && b <= 0x96)) c = 'o';
            else if ((b >= 0xB9 && b <= 0xBC) || (b >= 0x99 && b <= 0x9C)) c = 'u';
            else c = ' ';
        } else if (*p == 0xC5 && (p[1] == 0x93 || p[1] == 0x92)) {
            multi = "oe";
            p += 2;
        } else {
            p++;
            while (*p && (*p & 0xC0) == 0x80) p++;
            c = ' ';
        }
        if (multi) {
            out[o++] = multi[0];
            out[o++] = multi[1];
            espace = 0;
            continue;
        }
        if (!isalnum((unsigned char)c)) c = ' ';
        if (c == ' ') {
            if (espace) continue;
            espace = 1;
        } else {
            espace = 0;
        }
        out[o++] = c;
    }
    while (o > 0 && out[o - 1] == ' ') o--;
    out[o] = '\0';
}

int text_is_stopword(const char *jeton)
{
    static const char *const V[] = {
        "le","la","les","un","une","des","de","du","et","ou","a","au","aux","en","dans","sur",
        "est","es","suis","sont","ce","cet","cette","ces","je","tu","il","elle","on","nous",
        "vous","ils","elles","me","te","se","ma","mon","mes","ta","ton","tes","sa","son","ses",
        "que","qui","quoi","qu","ne","pas","pour","par","avec","plus","mais","donc","or","ni",
        "car","y","l","d","j","m","t","s","c","n", NULL
    };
    if (!jeton) return 0;
    for (int i = 0; V[i]; i++) {
        if (strcmp(jeton, V[i]) == 0) return 1;
    }
    return 0;
}

int text_tokenize(const char *in, char jetons[][24], int max)
{
    char norm[512];
    int nb = 0;
    if (!in || !jetons || max <= 0) return 0;
    text_normaliser(in, norm, sizeof norm);
    char *p = norm;
    while (*p && nb < max) {
        while (*p == ' ') p++;
        if (!*p) break;
        int l = 0;
        while (p[l] && p[l] != ' ') l++;
        int c = l < 23 ? l : 23;
        memcpy(jetons[nb], p, (size_t)c);
        jetons[nb][c] = '\0';
        nb++;
        p += l;
    }
    return nb;
}

int text_edit_distance(const char *a, const char *b)
{
    int la, lb;
    int d[26][26];
    if (!a || !b) return 0;
    la = (int)strlen(a);
    lb = (int)strlen(b);
    if (la > 24) la = 24;
    if (lb > 24) lb = 24;
    for (int i = 0; i <= la; i++) d[i][0] = i;
    for (int j = 0; j <= lb; j++) d[0][j] = j;
    for (int i = 1; i <= la; i++) {
        for (int j = 1; j <= lb; j++) {
            int c = a[i - 1] == b[j - 1] ? 0 : 1;
            int m = d[i - 1][j] + 1;
            if (d[i][j - 1] + 1 < m) m = d[i][j - 1] + 1;
            if (d[i - 1][j - 1] + c < m) m = d[i - 1][j - 1] + c;
            d[i][j] = m;
        }
    }
    return d[la][lb];
}
