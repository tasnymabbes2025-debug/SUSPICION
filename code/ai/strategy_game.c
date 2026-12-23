#include "strategy_game.h"
#include "text_utils.h"

#include <limits.h>
#include <stddef.h>
#include <string.h>

#define TRAP_BIT(t) (1u << (unsigned)(t))
#define ALL_TRAPS_MASK ((1u << (unsigned)TRAP_COUNT) - 1u)

static const StrategyRiddle RIDDLES[] = {
    {
        "Protocole de recherche",
        "Dans l’élagage Alpha-Bêta, quelle condition mathématique entre alpha (a) et beta (b) déclenche une coupure immédiate ? (ex: alpha>=beta)",
        "La borne garantie pour MAX dépasse ou égale la borne de MIN.",
        { "alpha>=beta", "alpha >= beta", "beta<=alpha", "a>=b" },
        "Lorsque α ≥ β, aucun coup restant dans ce sous-arbre ne peut améliorer le choix du parent."
    },
    {
        "Raisonnement symbolique",
        "Comment appelle-t-on le raisonnement d’un système expert qui part des faits connus pour déduire de nouvelles conclusions ?",
        "Deux mots : chaînage … (guidé par les données).",
        { "chainage avant", "le chainage avant", "avant", NULL },
        "Le chaînage avant part de la base de faits et déclenche les règles SI/ALORS jusqu’au point fixe."
    },
    {
        "Architecture d’agent",
        "Dans le modèle PEAS, quel mot désigne les éléments par lesquels un agent perçoit son environnement ?",
        "En français (un mot, au pluriel ou singulier).",
        { "capteurs", "capteur", "sensors", "sensor" },
        "PEAS : Performance, Environnement, Actionneurs et Capteurs."
    },
    {
        "Raisonnement par buts",
        "Quel mode d’inférence part d’une hypothèse cible pour vérifier quels faits manquent dans la base ?",
        "Deux mots : chaînage … (guidé par les buts).",
        { "chainage arriere", "le chainage arriere", "arriere", NULL },
        "Le chaînage arrière remonte des conclusions vers les prémisses requises."
    }
};
static const int RIDDLE_COUNT = (int)(sizeof RIDDLES / sizeof RIDDLES[0]);

static int clamp_int(int value, int low, int high)
{
    if (value < low) return low;
    if (value > high) return high;
    return value;
}

static int score_add(int current, int delta)
{
    /* Scores cannot become negative. */
    return clamp_int(current + delta, 0, 1000000);
}

void strategy_init(StrategyState *state, int player_score, int mnemosyne_score,
                   int seconds_remaining, int investigation_progress)
{
    if (!state) return;
    memset(state, 0, sizeof *state);
    state->player_score = clamp_int(player_score, 0, 1000000);
    state->mnemosyne_score = clamp_int(mnemosyne_score, 0, 1000000);
    state->seconds_remaining = clamp_int(seconds_remaining, 0, STRATEGY_INITIAL_SECONDS);
    state->investigation_progress = clamp_int(investigation_progress, 0, 100);
    state->pending_trap = -1;
    state->turn = STRATEGY_TURN_MNEMOSYNE;
}

int strategy_is_terminal(const StrategyState *state)
{
    if (!state) return 1;
    return state->seconds_remaining <= 0 ||
           state->rounds_completed >= STRATEGY_MAX_ROUNDS ||
           state->used_traps_mask == ALL_TRAPS_MASK;
}

int strategy_legal_actions(const StrategyState *state, StrategyAction out[], int max)
{
    int count = 0;
    if (!state || !out || max <= 0 || strategy_is_terminal(state)) return 0;

    if (state->turn == STRATEGY_TURN_MNEMOSYNE) {
        for (int trap = 0; trap < TRAP_COUNT && count < max; ++trap) {
            if ((state->used_traps_mask & TRAP_BIT(trap)) == 0u) {
                out[count].kind = STRATEGY_ACTION_TRAP;
                out[count].id = trap;
                ++count;
            }
        }
    } else if (state->turn == STRATEGY_TURN_DETECTIVE &&
               state->pending_trap >= 0 && state->pending_trap < TRAP_COUNT) {
        static const StrategyResponse responses[TRAP_COUNT][2] = {
            { RESPONSE_VERIFY,  RESPONSE_FOLLOW },
            { RESPONSE_IGNORE,  RESPONSE_INVESTIGATE },
            { RESPONSE_SOLVE,   RESPONSE_FAIL },
            { RESPONSE_COMPARE, RESPONSE_DOUBT }
        };
        for (int i = 0; i < 2 && count < max; ++i) {
            out[count].kind = STRATEGY_ACTION_RESPONSE;
            out[count].id = (int)responses[state->pending_trap][i];
            ++count;
        }
    }
    return count;
}

static int action_is_legal(const StrategyState *state, StrategyAction action)
{
    StrategyAction legal[STRATEGY_MAX_ACTIONS];
    int count = strategy_legal_actions(state, legal, STRATEGY_MAX_ACTIONS);
    for (int i = 0; i < count; ++i)
        if (legal[i].kind == action.kind && legal[i].id == action.id) return 1;
    return 0;
}

static void consume_time(StrategyState *state, int seconds)
{
    state->seconds_remaining -= seconds;
    if (state->seconds_remaining < 0) state->seconds_remaining = 0;
}

static void change_progress(StrategyState *state, int delta)
{
    state->investigation_progress = clamp_int(state->investigation_progress + delta, 0, 100);
}

int strategy_apply(const StrategyState *state, StrategyAction action,
                   StrategyState *next_state)
{
    if (!state || !next_state || !action_is_legal(state, action)) return 0;
    *next_state = *state;

    if (action.kind == STRATEGY_ACTION_TRAP) {
        next_state->used_traps_mask |= TRAP_BIT(action.id);
        next_state->pending_trap = action.id;
        next_state->turn = STRATEGY_TURN_DETECTIVE;
        return 1;
    }

    switch ((StrategyResponse)action.id) {
    case RESPONSE_VERIFY:
        next_state->player_score = score_add(next_state->player_score, SCORE_TRAP_DETECTED);
        next_state->mnemosyne_score = score_add(next_state->mnemosyne_score, SCORE_MNEMO_TRAP_COUNTERED);
        next_state->detected_traps++;
        change_progress(next_state, 3);
        consume_time(next_state, TIME_COST_VERIFY_FALSE_LEAD);
        break;
    case RESPONSE_FOLLOW:
        next_state->player_score = score_add(next_state->player_score, SCORE_FALSE_LEAD_PENALTY);
        next_state->mnemosyne_score = score_add(next_state->mnemosyne_score, SCORE_MNEMO_FALSE_LEAD);
        next_state->accepted_false_leads++;
        change_progress(next_state, -2);
        consume_time(next_state, TIME_COST_FOLLOW_FALSE_LEAD);
        break;
    case RESPONSE_IGNORE:
        change_progress(next_state, 1);
        consume_time(next_state, TIME_COST_IGNORE_DISTRACTION);
        break;
    case RESPONSE_INVESTIGATE:
        next_state->mnemosyne_score = score_add(next_state->mnemosyne_score, SCORE_MNEMO_CHALLENGE_FAIL);
        next_state->failed_challenges++;
        consume_time(next_state, TIME_COST_INVESTIGATE_DISTRACTION);
        break;
    case RESPONSE_SOLVE:
        next_state->player_score = score_add(next_state->player_score, SCORE_RIDDLE_SOLVED);
        change_progress(next_state, 5);
        consume_time(next_state, TIME_COST_SOLVE_RIDDLE);
        break;
    case RESPONSE_FAIL:
        next_state->mnemosyne_score = score_add(next_state->mnemosyne_score, SCORE_MNEMO_CHALLENGE_FAIL);
        next_state->failed_challenges++;
        consume_time(next_state, TIME_COST_FAIL_RIDDLE);
        break;
    case RESPONSE_COMPARE:
        next_state->player_score = score_add(next_state->player_score, SCORE_TRAP_DETECTED);
        next_state->mnemosyne_score = score_add(next_state->mnemosyne_score, SCORE_MNEMO_TRAP_COUNTERED);
        next_state->detected_traps++;
        change_progress(next_state, 3);
        consume_time(next_state, TIME_COST_COMPARE_CONTRADICTION);
        break;
    case RESPONSE_DOUBT:
        next_state->player_score = score_add(next_state->player_score, SCORE_FALSE_LEAD_PENALTY);
        next_state->mnemosyne_score = score_add(next_state->mnemosyne_score, SCORE_MNEMO_FALSE_LEAD);
        next_state->accepted_false_leads++;
        change_progress(next_state, -2);
        consume_time(next_state, TIME_COST_DOUBT_CONTRADICTION);
        break;
    default:
        return 0;
    }

    next_state->pending_trap = -1;
    next_state->turn = STRATEGY_TURN_MNEMOSYNE;
    next_state->rounds_completed++;
    return 1;
}

int strategy_utility(const StrategyState *state)
{
    long long elapsed;
    long long utility;
    if (!state) return 0;
    if (state->seconds_remaining <= 0) return 1000;

    elapsed = (long long)STRATEGY_INITIAL_SECONDS - (long long)state->seconds_remaining;
    if (elapsed < 0) elapsed = 0;

    utility = (long long)state->mnemosyne_score
            - (long long)state->player_score
            + elapsed / 30LL
            - (long long)state->investigation_progress / 5LL
            + 2LL * (long long)state->accepted_false_leads
            + (long long)state->failed_challenges
            - 2LL * (long long)state->detected_traps;

    if (utility > (long long)INT_MAX - 1LL) return INT_MAX - 1;
    if (utility < (long long)INT_MIN + 1LL) return INT_MIN + 1;
    return (int)utility;
}

const char *strategy_trap_name(StrategyTrap trap)
{
    static const char *const names[TRAP_COUNT] = {
        "Fausse piste", "Distraction", "Énigme logique", "Contradiction stratégique"
    };
    return (trap >= 0 && trap < TRAP_COUNT) ? names[trap] : "Défi inconnu";
}

const char *strategy_response_name(StrategyResponse response)
{
    static const char *const names[] = {
        "Vérifier les preuves", "Suivre la fausse piste", "Ignorer la distraction",
        "Enquêter sur la distraction", "Énigme résolue", "Énigme échouée",
        "Comparer les témoignages", "Accepter le doute"
    };
    return (response >= RESPONSE_VERIFY && response <= RESPONSE_DOUBT)
           ? names[response] : "Réponse inconnue";
}

const char *strategy_trap_prompt(StrategyTrap trap)
{
    switch (trap) {
    case TRAP_FALSE_LEAD:
        return "MNÉMOSYNE signale une trace suspecte dans le couloir nord, non corroborée par vos indices matériels. Elle vous incite à réorienter immédiatement votre enquête.";
    case TRAP_DISTRACTION:
        return "Une alerte secondaire retentit dans les cuisines : une horloge vient de s’arrêter. Aucun lien établi avec le crime de la bibliothèque, mais la vérifier consommera du temps.";
    case TRAP_RIDDLE:
        return "MNÉMOSYNE verrouille temporairement son dossier d’analyse derrière une énigme sur ses propres principes algorithmiques. Saisissez votre réponse exacte pour la déjouer.";
    case TRAP_CONTRADICTION:
        return "MNÉMOSYNE juxtapose deux déclarations d’horaires publiques et suggère que vos propres notes comportent une incohérence. Vérifiez les faits avant de céder au doute.";
    default:
        return "Défi stratégique actif.";
    }
}

const char *strategy_trap_choice_label(StrategyTrap trap, int choice_index)
{
    if (choice_index < 0 || choice_index > 1) return "?";
    switch (trap) {
    case TRAP_FALSE_LEAD:
        return choice_index == 0
            ? "Vérifier les preuves matérielles (-25s, +20 / IA -10)"
            : "Suivre cette piste sans vérifier (-40s, -10 / IA +15)";
    case TRAP_DISTRACTION:
        return choice_index == 0
            ? "Ignorer la distraction et rester concentré (-10s, +1% prog.)"
            : "Inspecter la cuisine par précaution (-45s, IA +5)";
    case TRAP_RIDDLE:
        return choice_index == 0
            ? "Valider la réponse saisie (-30s si juste, +15 / sinon -60s, IA +5)"
            : "Passer l’énigme (-60s, IA +5)";
    case TRAP_CONTRADICTION:
        return choice_index == 0
            ? "Comparer les déclarations publiques (-25s, +20 / IA -10)"
            : "Douter de vos notes et reculer (-30s, -10 / IA +15)";
    default:
        return "?";
    }
}

StrategyResponse strategy_trap_response_for_choice(StrategyTrap trap, int choice_index)
{
    static const StrategyResponse map[TRAP_COUNT][2] = {
        { RESPONSE_VERIFY,  RESPONSE_FOLLOW },
        { RESPONSE_IGNORE,  RESPONSE_INVESTIGATE },
        { RESPONSE_SOLVE,   RESPONSE_FAIL },
        { RESPONSE_COMPARE, RESPONSE_DOUBT }
    };
    if (trap < 0 || trap >= TRAP_COUNT) return RESPONSE_FAIL;
    return map[trap][choice_index == 0 ? 0 : 1];
}

int strategy_riddle_count(void)
{
    return RIDDLE_COUNT;
}

const StrategyRiddle *strategy_get_riddle(int id)
{
    if (id < 0 || id >= RIDDLE_COUNT) return NULL;
    return &RIDDLES[id];
}

static void compact_spaces_and_trim(const char *src, char *dst, size_t max_len)
{
    size_t o = 0;
    int prev_space = 1;
    for (size_t i = 0; src[i] != '\0' && o + 1 < max_len; ++i) {
        char c = src[i];
        if (c == ' ' || c == '\t' || c == '\r' || c == '\n') {
            if (!prev_space) {
                dst[o++] = ' ';
                prev_space = 1;
            }
        } else {
            dst[o++] = c;
            prev_space = 0;
        }
    }
    if (o > 0 && dst[o - 1] == ' ') o--;
    dst[o] = '\0';
}

static void encode_operators(const char *src, char *dst, size_t max_len)
{
    size_t i = 0, o = 0;
    while (src[i] != '\0' && o + 8 < max_len) {
        const unsigned char *u = (const unsigned char *)&src[i];
        const char *tok = NULL;
        size_t adv = 1;
        if (src[i] == '>' && src[i + 1] == '=') { tok = " opge "; adv = 2; }
        else if (src[i] == '<' && src[i + 1] == '=') { tok = " ople "; adv = 2; }
        else if (u[0] == 0xE2 && u[1] == 0x89 && u[2] == 0xA5) { tok = " opge "; adv = 3; }
        else if (u[0] == 0xE2 && u[1] == 0x89 && u[2] == 0xA4) { tok = " ople "; adv = 3; }
        else if (src[i] == '>') { tok = " opgt "; }
        else if (src[i] == '<') { tok = " oplt "; }
        else if (src[i] == '=') { tok = " opeq "; }
        if (tok) {
            for (size_t k = 0; tok[k] != '\0' && o + 1 < max_len; ++k)
                dst[o++] = tok[k];
            i += adv;
        } else {
            dst[o++] = src[i++];
        }
    }
    dst[o] = '\0';
}

static void normalize_riddle_text(const char *src, char *clean, size_t clean_len,
                                  char *no_space, size_t ns_len)
{
    char encoded[256], norm[256];
    size_t ns = 0;
    encode_operators(src, encoded, sizeof encoded);
    text_normaliser(encoded, norm, sizeof norm);
    compact_spaces_and_trim(norm, clean, clean_len);
    for (size_t i = 0; clean[i] != '\0' && ns + 1 < ns_len; ++i) {
        if (clean[i] != ' ') no_space[ns++] = clean[i];
    }
    no_space[ns] = '\0';
}

int strategy_check_riddle_answer(int riddle_id, const char *typed_answer)
{
    const StrategyRiddle *r = strategy_get_riddle(riddle_id);
    char clean[256], no_space[256];
    if (!r || !typed_answer) return 0;

    normalize_riddle_text(typed_answer, clean, sizeof clean, no_space, sizeof no_space);
    if (clean[0] == '\0') return 0;

    for (int i = 0; i < 4; ++i) {
        char ref_clean[256], ref_ns[256];
        if (!r->reponses[i]) continue;
        normalize_riddle_text(r->reponses[i], ref_clean, sizeof ref_clean, ref_ns, sizeof ref_ns);
        if (strcmp(clean, ref_clean) == 0 || strcmp(no_space, ref_ns) == 0)
            return 1;
    }
    return 0;
}
