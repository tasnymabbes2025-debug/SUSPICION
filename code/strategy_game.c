#include "strategy_game.h"

#include <stddef.h>
#include <string.h>

#define TRAP_BIT(t) (1u << (unsigned)(t))
#define ALL_TRAPS_MASK ((1u << (unsigned)TRAP_COUNT) - 1u)

static int clamp_int(int value, int low, int high)
{
    if (value < low) return low;
    if (value > high) return high;
    return value;
}

static int score_add(int current, int delta)
{
    /* The design rules specify that scores cannot become negative. */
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
    case RESPONSE_VERIFY: /* Detect and verify a false lead. */
        next_state->player_score = score_add(next_state->player_score, 20);
        next_state->mnemosyne_score = score_add(next_state->mnemosyne_score, -10);
        next_state->detected_traps++;
        change_progress(next_state, 3);
        consume_time(next_state, 25);
        break;
    case RESPONSE_FOLLOW: /* The detective accepts the false lead. */
        next_state->player_score = score_add(next_state->player_score, -10);
        next_state->mnemosyne_score = score_add(next_state->mnemosyne_score, 15);
        next_state->accepted_false_leads++;
        change_progress(next_state, -2);
        consume_time(next_state, 40);
        break;
    case RESPONSE_IGNORE: /* Correctly ignores a distraction. */
        change_progress(next_state, 1);
        consume_time(next_state, 10);
        break;
    case RESPONSE_INVESTIGATE: /* Wastes time on the distraction. */
        next_state->mnemosyne_score = score_add(next_state->mnemosyne_score, 5);
        next_state->failed_challenges++;
        consume_time(next_state, 45);
        break;
    case RESPONSE_SOLVE:
        next_state->player_score = score_add(next_state->player_score, 15);
        change_progress(next_state, 5);
        consume_time(next_state, 30);
        break;
    case RESPONSE_FAIL:
        next_state->mnemosyne_score = score_add(next_state->mnemosyne_score, 5);
        next_state->failed_challenges++;
        consume_time(next_state, 60);
        break;
    case RESPONSE_COMPARE: /* Detect the strategic contradiction. */
        next_state->player_score = score_add(next_state->player_score, 20);
        next_state->mnemosyne_score = score_add(next_state->mnemosyne_score, -10);
        next_state->detected_traps++;
        change_progress(next_state, 3);
        consume_time(next_state, 25);
        break;
    case RESPONSE_DOUBT: /* Accept the doubt introduced by Mnemosyne. */
        next_state->player_score = score_add(next_state->player_score, -10);
        next_state->mnemosyne_score = score_add(next_state->mnemosyne_score, 15);
        next_state->accepted_false_leads++;
        change_progress(next_state, -2);
        consume_time(next_state, 30);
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
    int elapsed;
    int utility;
    if (!state) return 0;
    if (state->seconds_remaining <= 0) return 1000;

    elapsed = STRATEGY_INITIAL_SECONDS - state->seconds_remaining;
    utility = state->mnemosyne_score - state->player_score;
    utility += elapsed / 30;
    utility -= state->investigation_progress / 5;
    return utility;
}

const char *strategy_trap_name(StrategyTrap trap)
{
    static const char *const names[TRAP_COUNT] = {
        "False lead", "Distraction", "Riddle", "Strategic contradiction"
    };
    return (trap >= 0 && trap < TRAP_COUNT) ? names[trap] : "Unknown trap";
}

const char *strategy_response_name(StrategyResponse response)
{
    static const char *const names[] = {
        "Verify evidence", "Follow false lead", "Ignore distraction",
        "Investigate distraction", "Solve riddle", "Fail riddle",
        "Compare testimonies", "Accept doubt"
    };
    return (response >= RESPONSE_VERIFY && response <= RESPONSE_DOUBT)
           ? names[response] : "Unknown response";
}
