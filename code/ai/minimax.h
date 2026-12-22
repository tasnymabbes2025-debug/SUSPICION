#ifndef MINIMAX_H
#define MINIMAX_H

#include <stdint.h>
#include "strategy_game.h"

#define MINIMAX_DEFAULT_DEPTH 6

typedef struct {
    uint64_t nodes_visited;
    uint64_t leaves_evaluated;
    uint64_t cutoffs;
} MinimaxStats;

/*
 * Chooses an action for Mnemosyne at an AI-turn state.
 * alpha_beta = 0: plain Minimax; alpha_beta != 0: Minimax with Alpha-Beta pruning.
 * Returns 1 on success, 0 if no legal AI action exists.
 * The returned value is always measured from Mnemosyne's (MAX) point of view.
 */
int minimax_choose_action(const StrategyState *state, int depth, int alpha_beta,
                          StrategyAction *best_action, int *best_value,
                          MinimaxStats *stats);

/* Evaluates any state using the selected search variant. */
int minimax_evaluate_state(const StrategyState *state, int depth, int alpha_beta,
                           MinimaxStats *stats);

#endif /* MINIMAX_H */
