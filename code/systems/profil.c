/* profil.c - progression, habilitation (XP) et sauvegardes */

#include <stdio.h>
#include <string.h>
#include "profil.h"
#include "lore.h"

#define MAGIE_PARTIE 0x53555350u   /* "SUSP" */

void profil_init(Profil *p)
{
    memset(p, 0, sizeof *p);
    p->son = 1;
}

int profil_niveau_xp(int xp)
{
    int n = 0;
    for (int i = 1; i < NB_NIVEAUX; i++) if (xp >= LORE_SEUILS_XP[i]) n = i;
    return n;
}

int profil_niveau(const Profil *p) { return profil_niveau_xp(p->xp); }

int profil_gagner(Profil *p, int xp)
{
    int avant = profil_niveau(p);
    if (xp > 0) p->xp += xp;
    return profil_niveau(p) > avant;
}

int profil_valider_defi(Profil *p, int d)
{
    if (d < 0 || d >= NB_DEFIS || (p->defis & (1u << d))) return 0;
    p->defis |= 1u << d;
    profil_gagner(p, XP_DEFI);
    return XP_DEFI;
}

int profil_lire_doc(Profil *p, int d)
{
    if (d < 0 || d >= 32 || (p->docs_lus & (1u << d))) return 0;
    p->docs_lus |= 1u << d;
    profil_gagner(p, XP_DOC);
    return XP_DOC;
}

int profil_valider_chiffre(Profil *p, int d)
{
    if (d < 0 || d >= 32 || (p->chiffres & (1u << d))) return 0;
    p->chiffres |= 1u << d;
    profil_gagner(p, XP_CHIFFRE);
    return XP_CHIFFRE;
}

int profil_enregistrer_quiz(Profil *p, int s, int bonnes)
{
    if (s < 0 || s > 3 || bonnes <= p->quiz_best[s]) return 0;
    int gain = (bonnes - p->quiz_best[s]) * XP_QUIZ_PT;
    p->quiz_best[s] = bonnes;
    profil_gagner(p, gain);
    return gain;
}

int profil_enregistrer_scenario(Profil *p, int sc, int points)
{
    if (sc < 0 || sc >= NB_SCENARIOS_MAX) return 0;
    int gain = 0;
    if (!(p->scenarios & (1u << sc))) { p->scenarios |= 1u << sc; gain = XP_SCENARIO; }
    if (points > p->scen_pts[sc]) p->scen_pts[sc] = points;
    profil_gagner(p, gain);
    return gain;
}

int profil_fin_partie(Profil *p, int diff, int victoire, int coupable)
{
    int gain = 0;
    p->parties_jouees++;
    if (victoire) {
        p->parties_gagnees++;
        if (!(p->victoires_diff & (1u << diff))) { p->victoires_diff |= 1u << diff; gain = 50 + 20 * diff; }
        else gain = 8;
    } else gain = 10;
    if (coupable >= 0 && coupable < 5) p->fins_vues |= 1u << coupable;
    profil_gagner(p, gain);
    return gain;
}

/* ---------- fichiers ---------- */
int profil_sauver(const Profil *p, const char *chemin)
{
    FILE *f = fopen(chemin, "w");
    if (!f) return 0;
    fprintf(f, "version=1\nxp=%d\ndefis=%u\ndocs=%u\nchiffres=%u\nscenarios=%u\n", p->xp, p->defis,
            p->docs_lus, p->chiffres, p->scenarios);
    fprintf(f, "quiz=%d,%d,%d,%d\n", p->quiz_best[0], p->quiz_best[1], p->quiz_best[2], p->quiz_best[3]);
    fprintf(f, "scen_pts=");
    for (int i = 0; i < NB_SCENARIOS_MAX; i++) fprintf(f, "%d%s", p->scen_pts[i], i + 1 < NB_SCENARIOS_MAX ? "," : "\n");
    fprintf(f, "parties=%d,%d\nvictoires=%u\nfins=%u\nson=%d\n", p->parties_jouees, p->parties_gagnees,
            p->victoires_diff, p->fins_vues, p->son);
    return fclose(f) == 0;
}

int profil_charger(Profil *p, const char *chemin)
{
    char ligne[256];
    FILE *f = fopen(chemin, "r");
    profil_init(p);
    if (!f) return 0;
    while (fgets(ligne, sizeof ligne, f)) {
        char *eq = strchr(ligne, '=');
        if (!eq) continue;
        *eq = '\0';
        const char *k = ligne, *v = eq + 1;
        if      (!strcmp(k, "xp"))        sscanf(v, "%d", &p->xp);
        else if (!strcmp(k, "defis"))     sscanf(v, "%u", &p->defis);
        else if (!strcmp(k, "docs"))      sscanf(v, "%u", &p->docs_lus);
        else if (!strcmp(k, "chiffres"))  sscanf(v, "%u", &p->chiffres);
        else if (!strcmp(k, "scenarios")) sscanf(v, "%u", &p->scenarios);
        else if (!strcmp(k, "quiz"))      sscanf(v, "%d,%d,%d,%d", &p->quiz_best[0], &p->quiz_best[1], &p->quiz_best[2], &p->quiz_best[3]);
        else if (!strcmp(k, "scen_pts"))  sscanf(v, "%d,%d,%d,%d,%d,%d,%d,%d", &p->scen_pts[0], &p->scen_pts[1], &p->scen_pts[2],
                                                 &p->scen_pts[3], &p->scen_pts[4], &p->scen_pts[5], &p->scen_pts[6], &p->scen_pts[7]);
        else if (!strcmp(k, "parties"))   sscanf(v, "%d,%d", &p->parties_jouees, &p->parties_gagnees);
        else if (!strcmp(k, "victoires")) sscanf(v, "%u", &p->victoires_diff);
        else if (!strcmp(k, "fins"))      sscanf(v, "%u", &p->fins_vues);
        else if (!strcmp(k, "son"))       sscanf(v, "%d", &p->son);
    }
    fclose(f);
    if (p->xp < 0) p->xp = 0;
    return 1;
}

int partie_sauver(const Game *g, const char *chemin)
{
    FILE *f = fopen(chemin, "wb");
    unsigned magie = MAGIE_PARTIE, taille = (unsigned)sizeof *g;
    if (!f) return 0;
    int ok = fwrite(&magie, sizeof magie, 1, f) == 1 && fwrite(&taille, sizeof taille, 1, f) == 1 &&
             fwrite(g, sizeof *g, 1, f) == 1;
    return fclose(f) == 0 && ok;
}

int partie_charger(Game *g, const char *chemin)
{
    FILE *f = fopen(chemin, "rb");
    unsigned magie = 0, taille = 0;
    Game tmp;
    if (!f) return 0;
    int ok = fread(&magie, sizeof magie, 1, f) == 1 && fread(&taille, sizeof taille, 1, f) == 1 &&
             magie == MAGIE_PARTIE && taille == (unsigned)sizeof tmp && fread(&tmp, sizeof tmp, 1, f) == 1;
    fclose(f);
    if (!ok || tmp.coupable_id < 0 || tmp.coupable_id >= NB_SUSPECTS || tmp.etat != PARTIE_EN_COURS) return 0;
    *g = tmp;
    return 1;
}
