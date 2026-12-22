#include "minimax.h"

#include <limits.h>
#include <stddef.h>

static void stats_reset(MinimaxStats *stats)
{
    if (stats) {
        stats->nodes_visited = 0;
        stats->leaves_evaluated = 0;
        stats->cutoffs = 0;
    }
}

static int search_node(const StrategyState *state, int depth,
                       int alpha, int beta, int alpha_beta,
                       MinimaxStats *stats)
{
    StrategyAction actions[STRATEGY_MAX_ACTIONS];
    int count;

    if (stats) stats->nodes_visited++;
    if (depth <= 0 || strategy_is_terminal(state)) {
        if (stats) stats->leaves_evaluated++;
        return strategy_utility(state);
    }

    count = strategy_legal_actions(state, actions, STRATEGY_MAX_ACTIONS);
    if (count <= 0) {
        if (stats) stats->leaves_evaluated++;
        return strategy_utility(state);
    }

    if (state->turn == STRATEGY_TURN_MNEMOSYNE) {
        int value = INT_MIN;
        for (int i = 0; i < count; ++i) {
            StrategyState child;
            int child_value;
            if (!strategy_apply(state, actions[i], &child)) continue;
            child_value = search_node(&child, depth - 1, alpha, beta,
                                      alpha_beta, stats);
            if (child_value > value) value = child_value;
            if (alpha_beta && value > alpha) alpha = value;
            if (alpha_beta && beta <= alpha) {
                if (stats) stats->cutoffs++;
                break;
            }
        }
        return value == INT_MIN ? strategy_utility(state) : value;
    }

    {
        int value = INT_MAX;
        for (int i = 0; i < count; ++i) {
            StrategyState child;
            int child_value;
            if (!strategy_apply(state, actions[i], &child)) continue;
            child_value = search_node(&child, depth - 1, alpha, beta,
                                      alpha_beta, stats);
            if (child_value < value) value = child_value;
            if (alpha_beta && value < beta) beta = value;
            if (alpha_beta && beta <= alpha) {
                if (stats) stats->cutoffs++;
                break;
            }
        }
        return value == INT_MAX ? strategy_utility(state) : value;
    }
}

int minimax_choose_action(const StrategyState *state, int depth, int alpha_beta,
                          StrategyAction *best_action, int *best_value,
                          MinimaxStats *stats)
{
    StrategyAction actions[STRATEGY_MAX_ACTIONS];
    int count;
    int value = INT_MIN;
    int alpha = INT_MIN;
    const int beta_initial = INT_MAX;

    stats_reset(stats);
    if (!state || !best_action || depth <= 0 || strategy_is_terminal(state) ||
        state->turn != STRATEGY_TURN_MNEMOSYNE)
        return 0;

    count = strategy_legal_actions(state, actions, STRATEGY_MAX_ACTIONS);
    if (count <= 0) return 0;

    /* Count the root state, then evaluate each legal AI action. */
    if (stats) stats->nodes_visited++;
    for (int i = 0; i < count; ++i) {
        StrategyState child;
        int child_value;
        if (!strategy_apply(state, actions[i], &child)) continue;
        child_value = search_node(&child, depth - 1, alpha, beta_initial,
                                  alpha_beta, stats);
        if (child_value > value) {
            value = child_value;
            *best_action = actions[i];
        }
        if (alpha_beta && value > alpha) alpha = value;
        if (alpha_beta && beta_initial <= alpha) {
            if (stats) stats->cutoffs++;
            break;
        }
    }

    if (value == INT_MIN) return 0;
    if (best_value) *best_value = value;
    return 1;
}

int minimax_evaluate_state(const StrategyState *state, int depth, int alpha_beta,
                           MinimaxStats *stats)
{
    stats_reset(stats);
    if (!state) return 0;
    if (depth < 0) depth = 0;
    return search_node(state, depth, INT_MIN, INT_MAX, alpha_beta, stats);
}
