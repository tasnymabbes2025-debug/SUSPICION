/* profil.c - progression, habilitation (XP) et sauvegardes */

#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#ifdef _WIN32
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#else
#include <errno.h>
#include <sys/stat.h>
#endif
#include "profil.h"
#include "lore.h"

#define MAGIE_PARTIE 0x53555350u   /* "SUSP" */
#define ALL_TRAPS_VALID_MASK ((1u << (unsigned)TRAP_COUNT) - 1u)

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
    FILE *f;
    int version = 1;
    profil_init(p);
    if (!chemin) return 0;
    f = fopen(chemin, "r");
    if (!f) return 0;
    while (fgets(ligne, sizeof ligne, f)) {
        char *eq = strchr(ligne, '=');
        if (!eq) continue;
        *eq = '\0';
        const char *k = ligne, *v = eq + 1;
        if      (!strcmp(k, "version"))   sscanf(v, "%d", &version);
        else if (!strcmp(k, "xp"))        sscanf(v, "%d", &p->xp);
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
    if (version != 1) {
        profil_init(p);
        return 0;
    }
    if (p->xp < 0) p->xp = 0;
    if (p->parties_jouees < 0) p->parties_jouees = 0;
    if (p->parties_gagnees < 0) p->parties_gagnees = 0;
    if (p->parties_gagnees > p->parties_jouees) p->parties_gagnees = p->parties_jouees;
    for (int i = 0; i < 4; i++) if (p->quiz_best[i] < 0) p->quiz_best[i] = 0;
    for (int i = 0; i < NB_SCENARIOS_MAX; i++) if (p->scen_pts[i] < 0) p->scen_pts[i] = 0;
    p->son = p->son ? 1 : 0;
    return 1;
}

static uint32_t fnv1a_32(const void *data, size_t len)
{
    const unsigned char *p = (const unsigned char *)data;
    uint32_t h = 2166136261u;
    for (size_t i = 0; i < len; i++) {
        h ^= (uint32_t)p[i];
        h *= 16777619u;
    }
    return h;
}

static int chaine_terminee(const char *s, size_t max_len)
{
    return memchr(s, '\0', max_len) != NULL;
}

static int partie_valider(const Game *g)
{
    int nb_coupables = 0;
    if (!g) return 0;
    if (g->etat != PARTIE_EN_COURS) return 0;
    if (g->difficulte < EASY || g->difficulte > HARD) return 0;
    if (g->params.max_questions <= 0 || g->params.max_accusations <= 0 ||
        g->params.seuil_pression < 1) return 0;
    if (g->params.aide_ia < AIDE_FAIBLE || g->params.aide_ia > AIDE_FORTE) return 0;
    if (g->params.score_visible != 0 && g->params.score_visible != 1) return 0;
    if (g->scenario < 0 || g->scenario >= NB_SCENARIOS) return 0;
    if (g->coupable_id < 0 || g->coupable_id >= NB_SUSPECTS) return 0;
    if (g->piece_courante < BIBLIOTHEQUE || g->piece_courante > SALON) return 0;
    if (g->questions_posees < 0 || g->questions_restantes < 0 || g->accusations_restantes < 0)
        return 0;

    for (int s = 0; s < NB_SUSPECTS; s++) {
        const Suspect *p = &g->suspects[s];
        if (p->id != s) return 0;
        if (!chaine_terminee(p->nom, sizeof p->nom) || !chaine_terminee(p->role, sizeof p->role))
            return 0;
        if (p->personnalite < NERVEUX || p->personnalite > INTELLIGENT) return 0;
        if ((p->a_un_mobile != 0 && p->a_un_mobile != 1) ||
            (p->faux_alibi != 0 && p->faux_alibi != 1) ||
            (p->coupable != 0 && p->coupable != 1)) return 0;
        if (p->pression < 0 || p->score_suspicion < 0 || p->score_suspicion > 100) return 0;
        if (g->lieu_reel[s] < 0 || g->lieu_reel[s] >= NB_PIECES) return 0;
        if (g->alibi_declare[s] < AUCUN || g->alibi_declare[s] >= NB_PIECES) return 0;
        nb_coupables += p->coupable;
    }
    if (nb_coupables != 1 || g->suspects[g->coupable_id].coupable != 1) return 0;

    for (int q = 0; q < NB_QUESTIONS; q++) {
        if (g->questions[q].id != q) return 0;
        if (g->questions[q].type < Q_LIEU || g->questions[q].type > Q_EMPREINTES) return 0;
        if (!chaine_terminee(g->questions[q].texte, sizeof g->questions[q].texte)) return 0;
    }

    for (int i = 0; i < NB_INDICES_PARTIE; i++) {
        const Evidence *e = &g->indices[i];
        if (e->id != i) return 0;
        if (e->categorie < 0 || e->categorie >= NB_CATEGORIES) return 0;
        if (!chaine_terminee(e->nom, sizeof e->nom) ||
            !chaine_terminee(e->description, sizeof e->description)) return 0;
        if (e->piece < BIBLIOTHEQUE || e->piece > SALON) return 0;
        if (e->type < INDICE_INCRIMINANT || e->type > INDICE_NEUTRE) return 0;
        if (e->suspect_associe < AUCUN || e->suspect_associe >= NB_SUSPECTS) return 0;
        if (e->lieu_atteste < AUCUN || e->lieu_atteste >= NB_PIECES) return 0;
        if (e->decouvert != 0 && e->decouvert != 1) return 0;
        if (e->prerequis < AUCUN || e->prerequis >= NB_INDICES_PARTIE) return 0;
    }

    for (int s = 0; s < NB_SUSPECTS; s++) {
        for (int q = 0; q < NB_QUESTIONS; q++) {
            if (g->historique[s][q] != 0 && g->historique[s][q] != 1) return 0;
            if (g->declaration[s][q] < DECL_AUCUNE || g->declaration[s][q] > DECL_AVEU) return 0;
        }
        for (int i = 0; i < NB_INDICES_PARTIE; i++) {
            if (g->preuves_presentees[s][i] != 0 && g->preuves_presentees[s][i] != 1) return 0;
        }
    }

    if (g->base.nb < 0 || g->base.nb > MAX_FAITS) return 0;
    for (int k = 0; k < g->base.nb; k++) {
        const Fait *f = &g->base.faits[k];
        if (f->type < 0 || f->type >= NB_TYPES_FAITS) return 0;
        if (f->suspect < 0 || f->suspect >= NB_SUSPECTS) return 0;
        if (f->origine != ORIGINE_OBSERVE && f->origine != ORIGINE_DEDUIT) return 0;
        switch (f->type) {
        case FAIT_INDICE_DECOUVERT:
        case FAIT_EMPREINTES_LIEU:
        case FAIT_INDICE_ACCABLANT:
        case FAIT_FAUX_ALIBI:
        case FAIT_CONTRADICTION_ALIBI:
        case FAIT_CONTRADICTION_MENSONGE:
        case FAIT_INNOCENCE:
            if (f->arg < 0 || f->arg >= NB_INDICES_PARTIE) return 0;
            break;
        case FAIT_ALIBI_DECLARE:
            if (f->arg < 0 || f->arg >= NB_PIECES) return 0;
            break;
        case FAIT_DECLARATION:
            if (f->arg < 0 || f->arg >= NB_QUESTIONS) return 0;
            if (f->valeur < DECL_AUCUNE || f->valeur > DECL_AVEU) return 0;
            break;
        default:
            break;
        }
    }

    if (g->player_score < 0 || g->mnemosyne_score < 0) return 0;
    if (g->seconds_remaining < 0 || g->seconds_remaining > STRATEGY_INITIAL_SECONDS) return 0;
    if (g->clues_since_event < 0) return 0;
    if (g->defis_strat_declenches < 0 || g->defis_strat_declenches > STRATEGY_MAX_ROUNDS) return 0;
    if (g->pending_riddle_id < 0 || g->pending_riddle_id >= strategy_riddle_count()) return 0;
    if (!chaine_terminee(g->last_trap_feedback, sizeof g->last_trap_feedback)) return 0;

    if (g->strategy.player_score < 0 || g->strategy.mnemosyne_score < 0) return 0;
    if (g->strategy.seconds_remaining < 0 || g->strategy.seconds_remaining > STRATEGY_INITIAL_SECONDS)
        return 0;
    if (g->strategy.investigation_progress < 0 || g->strategy.investigation_progress > 100)
        return 0;
    if (g->strategy.detected_traps < 0 || g->strategy.accepted_false_leads < 0 ||
        g->strategy.failed_challenges < 0) return 0;
    if (g->strategy.rounds_completed < 0 || g->strategy.rounds_completed > STRATEGY_MAX_ROUNDS)
        return 0;
    if ((g->strategy.used_traps_mask & ~ALL_TRAPS_VALID_MASK) != 0u) return 0;
    if (g->strategy.pending_trap < -1 || g->strategy.pending_trap >= TRAP_COUNT) return 0;
    if (g->strategy.turn != STRATEGY_TURN_MNEMOSYNE &&
        g->strategy.turn != STRATEGY_TURN_DETECTIVE) return 0;

    return 1;
}

static int ecrire_partie_flux(FILE *f, const Game *g)
{
    uint32_t magie = MAGIE_PARTIE;
    uint32_t version = PARTIE_SAVE_VERSION;
    uint32_t taille = (uint32_t)sizeof *g;
    uint32_t somme = fnv1a_32(g, sizeof *g);

    return fwrite(&magie, sizeof magie, 1, f) == 1 &&
           fwrite(&version, sizeof version, 1, f) == 1 &&
           fwrite(&taille, sizeof taille, 1, f) == 1 &&
           fwrite(&somme, sizeof somme, 1, f) == 1 &&
           fwrite(g, sizeof *g, 1, f) == 1;
}

int partie_sauver(const Game *g, const char *chemin)
{
    FILE *f;
    int ok;
    if (!g || !chemin || chemin[0] == '\0') return 0;

#ifndef _WIN32
    char tmp_path[1024];
    size_t len = strlen(chemin);
    if (len + 5 < sizeof tmp_path) {
        snprintf(tmp_path, sizeof tmp_path, "%s.tmp", chemin);
        f = fopen(tmp_path, "wb");
        if (!f) return 0;
        ok = ecrire_partie_flux(f, g);
        if (fclose(f) != 0 || !ok) {
            remove(tmp_path);
            return 0;
        }
        if (rename(tmp_path, chemin) != 0) {
            remove(tmp_path);
            return 0;
        }
        return 1;
    }
#endif

    f = fopen(chemin, "wb");
    if (!f) return 0;
    ok = ecrire_partie_flux(f, g);
    return fclose(f) == 0 && ok;
}

int partie_charger(Game *g, const char *chemin)
{
    FILE *f;
    uint32_t magie = 0, version = 0, taille = 0, somme = 0;
    Game tmp;
    int ok;
    if (!g || !chemin || chemin[0] == '\0') return 0;

    f = fopen(chemin, "rb");
    if (!f) return 0;
    ok = fread(&magie, sizeof magie, 1, f) == 1 &&
         fread(&version, sizeof version, 1, f) == 1 &&
         fread(&taille, sizeof taille, 1, f) == 1 &&
         fread(&somme, sizeof somme, 1, f) == 1 &&
         magie == MAGIE_PARTIE &&
         version == PARTIE_SAVE_VERSION &&
         taille == (uint32_t)sizeof tmp &&
         fread(&tmp, sizeof tmp, 1, f) == 1 &&
         fgetc(f) == EOF;
    fclose(f);

    if (!ok) return 0;
    if (fnv1a_32(&tmp, sizeof tmp) != somme) return 0;
    if (!partie_valider(&tmp)) return 0;
    *g = tmp;
    return 1;
}

static int creer_dossier_simple(const char *dir)
{
    if (!dir || !dir[0]) return 0;
#ifdef _WIN32
    if (!CreateDirectoryA(dir, NULL)) {
        DWORD err = GetLastError();
        if (err != ERROR_ALREADY_EXISTS) return 0;
    }
    DWORD attr = GetFileAttributesA(dir);
    return (attr != INVALID_FILE_ATTRIBUTES) && (attr & FILE_ATTRIBUTE_DIRECTORY) != 0;
#else
    if (mkdir(dir, 0755) != 0 && errno != EEXIST) return 0;
    struct stat st;
    return stat(dir, &st) == 0 && S_ISDIR(st.st_mode);
#endif
}

static int creer_dossier_recursif(const char *dir)
{
    char tmp[1024];
    size_t len;
    if (!dir || !dir[0]) return 0;
    len = strlen(dir);
    if (len >= sizeof tmp) return 0;
    memcpy(tmp, dir, len + 1);
    while (len > 1 && (tmp[len - 1] == '/' || tmp[len - 1] == '\\')) {
        if (len == 3 && tmp[1] == ':') break;
        tmp[--len] = '\0';
    }
    for (size_t i = 1; i < len; i++) {
        if (tmp[i] != '/' && tmp[i] != '\\') continue;
        if (i == 2 && tmp[1] == ':') continue;
        char c = tmp[i];
        tmp[i] = '\0';
        if (tmp[0] != '\0' && !(i == 2 && tmp[1] == ':')) {
            /* Ignore errors on existing drive roots / intermediate dirs unless final check fails */
            creer_dossier_simple(tmp);
        }
        tmp[i] = c;
    }
    return creer_dossier_simple(tmp);
}

static int dossier_est_inscriptible(const char *dir)
{
    char probe[1024];
    FILE *f;
    size_t len;
    if (!dir || !dir[0]) return 0;
    len = strlen(dir);
    if (len + 32 >= sizeof probe) return 0;
    if (strcmp(dir, ".") == 0) {
        snprintf(probe, sizeof probe, ".suspicion_write_test.tmp");
    } else {
        char sep = (dir[len - 1] == '/' || dir[len - 1] == '\\') ? '\0' :
#ifdef _WIN32
                   '\\';
#else
                   '/';
#endif
        if (sep) snprintf(probe, sizeof probe, "%s%c.suspicion_write_test.tmp", dir, sep);
        else     snprintf(probe, sizeof probe, "%s.suspicion_write_test.tmp", dir);
    }
    f = fopen(probe, "wb");
    if (!f) return 0;
    fclose(f);
    remove(probe);
    return 1;
}

static int copier_dossier_sans_slash_fin(char *out, size_t max_len, const char *src)
{
    size_t len;
    if (!out || max_len == 0 || !src || !src[0]) return 0;
    len = strlen(src);
    if (len >= max_len) return 0;
    memcpy(out, src, len + 1);
    while (len > 1 && (out[len - 1] == '/' || out[len - 1] == '\\')) {
        if (len == 3 && out[1] == ':') break;
        out[--len] = '\0';
    }
    return 1;
}

/* Prepare un dossier utilisateur inscriptible (priorite : %APPDATA%/SUSPICION,
   %LOCALAPPDATA%/SUSPICION, etc.) afin de fonctionner sans droits admin. */
int profil_preparer_dossier_utilisateur(char *out, size_t max_len, const char *app_dir)
{
    char cand[1024];
    if (!out || max_len < 2) return 0;

#ifdef _WIN32
    const char *env_vars[] = { "APPDATA", "LOCALAPPDATA", "USERPROFILE", "TEMP" };
    for (unsigned i = 0; i < sizeof env_vars / sizeof env_vars[0]; i++) {
        const char *base = getenv(env_vars[i]);
        if (!base || !base[0]) continue;
        size_t blen = strlen(base);
        char sep = (base[blen - 1] == '/' || base[blen - 1] == '\\') ? '\0' : '\\';
        if (sep) snprintf(cand, sizeof cand, "%s%cSUSPICION", base, sep);
        else     snprintf(cand, sizeof cand, "%sSUSPICION", base);
        if (creer_dossier_recursif(cand) && dossier_est_inscriptible(cand) &&
            strlen(cand) < max_len) {
            snprintf(out, max_len, "%s", cand);
            return 1;
        }
    }
#else
    const char *xdg = getenv("XDG_DATA_HOME");
    if (xdg && xdg[0]) {
        snprintf(cand, sizeof cand, "%s/SUSPICION", xdg);
        if (creer_dossier_recursif(cand) && dossier_est_inscriptible(cand) &&
            strlen(cand) < max_len) {
            snprintf(out, max_len, "%s", cand);
            return 1;
        }
    }
    const char *home = getenv("HOME");
    if (home && home[0]) {
        snprintf(cand, sizeof cand, "%s/.local/share/SUSPICION", home);
        if (creer_dossier_recursif(cand) && dossier_est_inscriptible(cand) &&
            strlen(cand) < max_len) {
            snprintf(out, max_len, "%s", cand);
            return 1;
        }
    }
#endif

    if (copier_dossier_sans_slash_fin(cand, sizeof cand, app_dir) &&
        dossier_est_inscriptible(cand) && strlen(cand) < max_len) {
        snprintf(out, max_len, "%s", cand);
        return 1;
    }

    if (dossier_est_inscriptible(".")) {
        snprintf(out, max_len, ".");
        return 1;
    }

    snprintf(out, max_len, ".");
    return 0;
}
