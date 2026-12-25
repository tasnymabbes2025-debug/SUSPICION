/* game.c - initialisation de la partie
   Textes en UTF-8 (accents) : la console Windows est basculée en UTF-8 dans main.c. */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#include "game.h"
#include "evidence.h"

static const char *NOMS[NB_SUSPECTS] =
    { "Adam", "Sarah", "Youssef", "Lina", "Daniel" };

static const char *ROLES[NB_SUSPECTS] =
    { "Associé professionnel", "Épouse", "Neveu",
      "Employée du manoir", "Ancien ami" };

static const Personnalite PERSOS[NB_SUSPECTS] =
    { NERVEUX, CALME, MENTEUR, HONNETE, INTELLIGENT };

/* 8 categories = les 8 icones de la maquette */
static const char *NOMS_INDICES[NB_CATEGORIES] = {
    "Empreintes", "Lettre", "Couteau", "Témoin",
    "Bijou", "Photo", "Téléphone", "Robe"
};

/* Variante 0 : pointe vers le COUPABLE (1 x %s = nom) */
static const char *DESC_VRAI[NB_CATEGORIES] = {
    "Des empreintes de %s sont relevées sur le fauteuil, près du corps.",
    "Une lettre de menace, écriture très proche de celle de %s.",
    "Un couteau retrouvé près du corps porte les initiales de %s.",
    "Un témoin affirme avoir vu %s près de la bibliothèque au moment du crime.",
    "Un bijou arraché, retrouvé près du corps, appartient à %s.",
    "Une photo montre %s menacant la victime quelques jours avant.",
    "Un message sur le téléphone de la victime est signé de %s : « Il faut qu’on parle ce soir. »",
    "Un morceau de tissu accroché à la porte de la bibliothèque vient de la robe de %s."
};

/* Variante 1 : AUTRE suspect (%s nom, %s lieu).
   Categories paires -> INNOCENTANT (prouve ou il etait) ; impaires -> NEUTRE. */
static const char *DESC_FAUX[NB_CATEGORIES] = {
    "Des empreintes de %s ont été relevées %s : il y était au moment du crime.",
    "Un brouillon de lettre chez %s : simple jeu d’écriture, sans lien avec le crime.",
    "Un couteau propre, rangé par %s : il se trouvait %s au moment du crime.",
    "Un témoin a croisé %s dans le jardin plus tard, sans lien avec le crime.",
    "Un bijou de %s retrouvé %s : preuve qu’il y était au moment du crime.",
    "Une photo de famille où %s apparaît, sans lien avec le crime.",
    "Le téléphone de %s a borné %s au moment du crime.",
    "Une robe tachée de vin appartient à %s : tache du dîner, sans lien avec le crime."
};

static const char *TEXTES_QUESTIONS[NB_QUESTIONS] = {
    "Où étiez-vous au moment du crime ?",
    "Quelle était votre relation avec la victime ?",
    "Avez-vous entendu un bruit suspect ?",
    "Que savez-vous de la lettre de menace ?",
    "Pourquoi vos empreintes seraient-elles dans la bibliothèque ?"
};

const char *nom_difficulte(Difficulte d)
{
    switch (d) {
    case EASY:   return "Easy";
    case MEDIUM: return "Medium";
    default:     return "Hard";
    }
}

void params_difficulte(Difficulte d, ParamsDifficulte *p)
{
    switch (d) {
    case EASY:
        p->max_questions = 20; p->max_accusations = 3; p->seuil_pression = 2;
        p->aide_ia = AIDE_FORTE;   p->score_visible = 1;
        break;
    case MEDIUM:
        p->max_questions = 14; p->max_accusations = 2; p->seuil_pression = 3;
        p->aide_ia = AIDE_MOYENNE; p->score_visible = 1;
        break;
    default:
        p->max_questions = 10; p->max_accusations = 1; p->seuil_pression = 4;
        p->aide_ia = AIDE_FAIBLE;  p->score_visible = 0;
        break;
    }
}

static void melanger(int *t, int n)           /* Fisher-Yates */
{
    for (int i = n - 1; i > 0; i--) {
        int j = rand() % (i + 1);
        int tmp = t[i]; t[i] = t[j]; t[j] = tmp;
    }
}

static void init_suspects(Game *g)
{
    int c = g->coupable_id;
    for (int i = 0; i < NB_SUSPECTS; i++) {
        Suspect *s = &g->suspects[i];
        s->id = i;
        snprintf(s->nom,  MAX_NOM, "%s", NOMS[i]);
        snprintf(s->role, MAX_NOM, "%s", ROLES[i]);
        s->personnalite    = PERSOS[i];
        s->coupable        = (i == c);
        s->a_un_mobile     = (i == c) || (g->difficulte == HARD)
                             || (((i + g->scenario) % 2) == 0);
        s->faux_alibi      = (i == c) || (i == (c + 1) % NB_SUSPECTS);
        s->pression        = 0;
        s->score_suspicion = 0;
        /* le coupable etait a la bibliotheque, les autres ailleurs */
        g->lieu_reel[i]    = (i == c) ? BIBLIOTHEQUE : 1 + ((i + g->scenario) % 4);
        g->alibi_declare[i] = AUCUN;
    }
}

static void init_questions(Game *g)
{
    for (int q = 0; q < NB_QUESTIONS; q++) {
        g->questions[q].id   = q;
        g->questions[q].type = (TypeQuestion)q;
        snprintf(g->questions[q].texte, MAX_TEXTE, "%s", TEXTES_QUESTIONS[q]);
    }
}

/* Pool de 16 : pool[2k] = vrai (coupable), pool[2k+1] = faux (autre suspect) */
static void construire_pool(const Game *g, Evidence pool[TAILLE_POOL])
{
    int c = g->coupable_id;
    for (int k = 0; k < NB_CATEGORIES; k++) {
        int autre = (c + 1 + k / 2) % NB_SUSPECTS;   /* toujours != c */
        for (int v = 0; v < 2; v++) {
            Evidence *e = &pool[2 * k + v];
            e->id        = 2 * k + v;
            e->categorie = k;
            snprintf(e->nom, MAX_NOM, "%s", NOMS_INDICES[k]);
            e->piece     = (Piece)((k + 2 * v + g->scenario) % NB_PIECES);
            e->decouvert = 0;
            e->prerequis = AUCUN;
            e->lieu_atteste = AUCUN;
            if (v == 0) {
                e->type = INDICE_INCRIMINANT;
                e->suspect_associe = c;
                e->lieu_atteste = BIBLIOTHEQUE;
                snprintf(e->description, MAX_TEXTE, DESC_VRAI[k], NOMS[c]);
            } else {
                e->type = (k % 2 == 0) ? INDICE_INNOCENTANT : INDICE_NEUTRE;
                e->suspect_associe = autre;
                if (e->type == INDICE_INNOCENTANT)
                    e->lieu_atteste = g->lieu_reel[autre];
                snprintf(e->description, MAX_TEXTE, DESC_FAUX[k], NOMS[autre],
                         lieu_phrase((Piece)g->lieu_reel[autre]));
            }
        }
    }
}

/* Tire 8 indices : 1 par categorie ; Easy 5 incriminants / Medium 4 / Hard 3 ;
   au moins 1 innocentant ; Hard : ordre impose (prerequis). */
static void tirer_indices(Game *g)
{
    Evidence pool[TAILLE_POOL];
    int variante[NB_CATEGORIES] = {0};
    int nb_vrais = (g->difficulte == EASY) ? 5 : (g->difficulte == MEDIUM) ? 4 : 3;
    int nb_faux  = NB_CATEGORIES - nb_vrais;

    construire_pool(g, pool);

    variante[2 * (rand() % 4)] = 1;      /* 1 innocentant garanti */
    nb_faux--;
    while (nb_faux > 0) {
        int k = rand() % NB_CATEGORIES;
        if (variante[k] == 0) { variante[k] = 1; nb_faux--; }
    }

    int ordre[NB_INDICES_PARTIE];
    for (int k = 0; k < NB_INDICES_PARTIE; k++) ordre[k] = k;
    melanger(ordre, NB_INDICES_PARTIE);

    for (int i = 0; i < NB_INDICES_PARTIE; i++) {
        int k = ordre[i];
        g->indices[i]    = pool[2 * k + variante[k]];
        g->indices[i].id = i;
    }

    if (g->difficulte == HARD) {
        g->indices[1].prerequis = 0;
        g->indices[3].prerequis = 2;
        g->indices[5].prerequis = 4;
    }
}

void init_game(Game *g, Difficulte d, unsigned int graine)
{
    for (size_t i = 0; i < sizeof *g; i++) ((unsigned char *)g)[i] = 0;

    srand(graine ? graine : (unsigned int)time(NULL));

    g->difficulte = d;
    params_difficulte(d, &g->params);

    g->scenario    = rand() % NB_SCENARIOS;
    g->coupable_id = g->scenario;

    init_suspects(g);
    init_questions(g);
    tirer_indices(g);

    g->piece_courante          = BIBLIOTHEQUE;
    g->questions_posees        = 0;
    g->questions_restantes     = g->params.max_questions;
    g->accusations_restantes   = g->params.max_accusations;
    g->base.nb                 = 0;

    /* Etat competitif et agent strategique public */
    g->player_score            = 0;
    g->mnemosyne_score         = 0;
    g->seconds_remaining       = STRATEGY_INITIAL_SECONDS;
    g->timer_accum             = 0.0f;
    g->clues_since_event       = 0;
    g->analyzed_indices_mask   = 0u;
    g->contradictions_scored   = 0u;
    g->defis_strat_declenches  = 0;
    g->pending_riddle_id       = 0;
    g->last_minimax_value      = 0;
    g->last_trap_response      = -1;
    g->last_trap_feedback[0]   = '\0';
    g->timeout_defeat          = 0;
    g->score_defeat            = 0;
    g->wrong_accusation_defeat = 0;
    strategy_init(&g->strategy, 0, 0, STRATEGY_INITIAL_SECONDS, 0);

    g->etat                    = PARTIE_EN_COURS;
}

int game_public_progress(const Game *g)
{
    int dec = 0, q_tot = 1, p;
    if (!g) return 0;
    dec = nb_indices_decouverts(g);
    q_tot = g->params.max_questions > 0 ? g->params.max_questions : 1;
    p = (dec * 60) / NB_INDICES_PARTIE + (g->questions_posees * 40) / q_tot;
    if (p < 0) p = 0;
    if (p > 100) p = 100;
    return p;
}

/* Separation stricte : lit UNIQUEMENT des champs publics (jamais coupable_id,
   Suspect.coupable ni lieu_reel). */
void game_sync_strategy(Game *g)
{
    if (!g) return;
    g->strategy.player_score = g->player_score < 0 ? 0 : g->player_score;
    g->strategy.mnemosyne_score = g->mnemosyne_score < 0 ? 0 : g->mnemosyne_score;
    if (g->seconds_remaining < 0) g->seconds_remaining = 0;
    if (g->seconds_remaining > STRATEGY_INITIAL_SECONDS)
        g->seconds_remaining = STRATEGY_INITIAL_SECONDS;
    g->strategy.seconds_remaining = g->seconds_remaining;
    g->strategy.investigation_progress = game_public_progress(g);
}

static int apply_timeout_if_needed(Game *g)
{
    if (g->seconds_remaining <= 0) {
        g->seconds_remaining = 0;
        if (g->etat == PARTIE_EN_COURS) {
            g->etat = PARTIE_DEFAITE;
            g->timeout_defeat = 1;
            return 1;
        }
    }
    return 0;
}

int game_tick_timer(Game *g, float dt_seconds, int paused)
{
    if (!g || g->etat != PARTIE_EN_COURS || paused || dt_seconds <= 0.0f) return 0;
    g->timer_accum += dt_seconds;
    if (g->timer_accum >= 1.0f) {
        int secs = (int)g->timer_accum;
        g->timer_accum -= (float)secs;
        return game_consume_seconds(g, secs);
    }
    return 0;
}

int game_consume_seconds(Game *g, int seconds)
{
    if (!g || g->etat != PARTIE_EN_COURS || seconds <= 0) return 0;
    g->seconds_remaining -= seconds;
    if (g->seconds_remaining < 0) g->seconds_remaining = 0;
    g->strategy.seconds_remaining = g->seconds_remaining;
    return apply_timeout_if_needed(g);
}

int game_mark_clue_analyzed(Game *g, int indice_id)
{
    unsigned int bit;
    if (!g || indice_id < 0 || indice_id >= NB_INDICES_PARTIE) return 0;
    if (!g->indices[indice_id].decouvert) return 0;
    bit = 1u << (unsigned)indice_id;
    if (g->analyzed_indices_mask & bit) return 0;
    g->analyzed_indices_mask |= bit;
    g->player_score += SCORE_CLUE_ANALYZED;
    game_sync_strategy(g);
    return SCORE_CLUE_ANALYZED;
}

int game_score_new_contradiction(Game *g, int type_fait, int suspect_id)
{
    int offset;
    unsigned int bit;
    if (!g || suspect_id < 0 || suspect_id >= NB_SUSPECTS) return 0;
    if (type_fait == FAIT_CONTRADICTION_ALIBI) offset = 0;
    else if (type_fait == FAIT_CONTRADICTION_MENSONGE) offset = NB_SUSPECTS;
    else return 0;
    bit = 1u << (unsigned)(offset + suspect_id);
    if (g->contradictions_scored & bit) return 0;
    g->contradictions_scored |= bit;
    g->player_score += SCORE_CONTRADICTION_DETECTED;
    game_sync_strategy(g);
    return SCORE_CONTRADICTION_DETECTED;
}

int game_should_trigger_trap(const Game *g)
{
    if (!g || g->etat != PARTIE_EN_COURS) return 0;
    if (g->seconds_remaining <= 0) return 0;
    if (g->strategy.pending_trap >= 0) return 0;
    if (g->defis_strat_declenches >= STRATEGY_MAX_ROUNDS) return 0;
    if (g->clues_since_event < STRATEGY_CLUES_PER_TRAP) return 0;
    if (strategy_is_terminal(&g->strategy)) return 0;
    return 1;
}

int game_trigger_trap(Game *g, StrategyAction *chosen, int *value, MinimaxStats *stats)
{
    StrategyAction best;
    StrategyAction plain_best;
    StrategyState next;
    int best_val = 0, plain_val = 0;
    MinimaxStats ab_stats, pl_stats;

    if (!g || g->etat != PARTIE_EN_COURS || g->strategy.pending_trap >= 0) return 0;
    if (g->defis_strat_declenches >= STRATEGY_MAX_ROUNDS || g->seconds_remaining <= 0) return 0;

    game_sync_strategy(g);
    if (!minimax_choose_action(&g->strategy, MINIMAX_DEFAULT_DEPTH, 1, &best, &best_val, &ab_stats))
        return 0;

    /* Mesure comparative reelle sans elagage pour l'ecran d'inspection */
    (void)minimax_choose_action(&g->strategy, MINIMAX_DEFAULT_DEPTH, 0, &plain_best, &plain_val, &pl_stats);

    if (!strategy_apply(&g->strategy, best, &next))
        return 0;

    g->strategy = next;
    g->last_minimax_action = best;
    g->last_minimax_value = best_val;
    g->last_minimax_stats = ab_stats;
    g->last_plain_stats = pl_stats;
    g->defis_strat_declenches++;
    g->clues_since_event -= STRATEGY_CLUES_PER_TRAP;
    if (g->clues_since_event < 0) g->clues_since_event = 0;
    g->last_trap_response = -1;
    g->last_trap_feedback[0] = '\0';

    if (best.id == TRAP_RIDDLE && strategy_riddle_count() > 0) {
        g->pending_riddle_id = (g->defis_strat_declenches - 1) % strategy_riddle_count();
    }

    if (chosen) *chosen = best;
    if (value) *value = best_val;
    if (stats) *stats = ab_stats;
    return 1;
}

int game_resolve_trap(Game *g, StrategyResponse response, char *feedback, size_t n)
{
    StrategyAction act;
    StrategyState next;
    int prev_p, prev_m, prev_t;
    int trap;
    char msg[MAX_TEXTE];

    if (!g || g->etat != PARTIE_EN_COURS || g->strategy.pending_trap < 0) return 0;

    trap = g->strategy.pending_trap;
    prev_p = g->player_score;
    prev_m = g->mnemosyne_score;
    prev_t = g->seconds_remaining;

    act.kind = STRATEGY_ACTION_RESPONSE;
    act.id = (int)response;

    if (!strategy_apply(&g->strategy, act, &next)) return 0;

    g->strategy = next;
    g->player_score = next.player_score;
    g->mnemosyne_score = next.mnemosyne_score;
    g->seconds_remaining = next.seconds_remaining;
    g->last_trap_response = (int)response;

    snprintf(msg, sizeof msg,
             "%s — %s (Détective %+d pts, MNÉMOSYNE %+d pts, Temps %+ds).",
             strategy_trap_name((StrategyTrap)trap),
             strategy_response_name(response),
             g->player_score - prev_p,
             g->mnemosyne_score - prev_m,
             g->seconds_remaining - prev_t);
    snprintf(g->last_trap_feedback, sizeof g->last_trap_feedback, "%s", msg);
    if (feedback && n > 0) snprintf(feedback, n, "%s", msg);

    apply_timeout_if_needed(g);
    return 1;
}

int accuser(Game *g, int s)
{
    if (!g || s < 0 || s >= NB_SUSPECTS || g->etat != PARTIE_EN_COURS) return -1;
    if (g->seconds_remaining <= 0) {
        g->seconds_remaining = 0;
        g->etat = PARTIE_DEFAITE;
        g->timeout_defeat = 1;
        return -1;
    }
    if (s == g->coupable_id) {
        if (g->player_score > g->mnemosyne_score) {
            g->etat = PARTIE_VICTOIRE;
            return 1;
        }
        /* Bon coupable accuse mais score insuffisant (egalite ou inferieur) = defaite */
        g->etat = PARTIE_DEFAITE;
        g->score_defeat = 1;
        return 0;
    }
    g->accusations_restantes--;
    if (g->accusations_restantes <= 0) {
        g->etat = PARTIE_DEFAITE;
        g->wrong_accusation_defeat = 1;
    }
    return 0;
}
