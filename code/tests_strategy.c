#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "strategy_game.h"
#include "minimax.h"

static int tests_run;
static int tests_failed;

#define CHECK(condition) do { \
    tests_run++; \
    if (!(condition)) { \
        tests_failed++; \
        fprintf(stderr, "[FAIL] %s:%d: %s\n", __FILE__, __LINE__, #condition); \
    } \
} while (0)

static StrategyAction action(StrategyActionKind kind, int id)
{
    StrategyAction a;
    a.kind = kind;
    a.id = id;
    return a;
}

static void test_initialization_and_actions(void)
{
    StrategyState s;
    StrategyAction actions[STRATEGY_MAX_ACTIONS];
    strategy_init(&s, -10, 5, 900, 120);
    CHECK(s.player_score == 0);
    CHECK(s.mnemosyne_score == 5);
    CHECK(s.seconds_remaining == STRATEGY_INITIAL_SECONDS);
    CHECK(s.investigation_progress == 100);
    CHECK(s.turn == STRATEGY_TURN_MNEMOSYNE);
    CHECK(s.pending_trap == -1);
    CHECK(strategy_legal_actions(&s, actions, STRATEGY_MAX_ACTIONS) == TRAP_COUNT);
    CHECK(actions[0].kind == STRATEGY_ACTION_TRAP && actions[0].id == TRAP_FALSE_LEAD);
}

static void test_trap_and_responses(void)
{
    StrategyState s, next, after;
    StrategyAction actions[STRATEGY_MAX_ACTIONS];
    strategy_init(&s, 10, 0, 600, 20);
    CHECK(strategy_apply(&s, action(STRATEGY_ACTION_TRAP, TRAP_FALSE_LEAD), &next));
    CHECK(next.turn == STRATEGY_TURN_DETECTIVE);
    CHECK(next.pending_trap == TRAP_FALSE_LEAD);
    CHECK((next.used_traps_mask & 1u) != 0u);
    CHECK(strategy_legal_actions(&next, actions, STRATEGY_MAX_ACTIONS) == 2);
    CHECK(actions[0].id == RESPONSE_VERIFY);
    CHECK(strategy_apply(&next, action(STRATEGY_ACTION_RESPONSE, RESPONSE_VERIFY), &after));
    CHECK(after.player_score == 30);
    CHECK(after.mnemosyne_score == 0); /* floor at zero */
    CHECK(after.detected_traps == 1);
    CHECK(after.investigation_progress == 23);
    CHECK(after.seconds_remaining == 575);
    CHECK(after.rounds_completed == 1);
    CHECK(after.turn == STRATEGY_TURN_MNEMOSYNE);
    CHECK(after.pending_trap == -1);
    CHECK(!strategy_apply(&after, action(STRATEGY_ACTION_TRAP, TRAP_FALSE_LEAD), &s));
}

static void test_penalties_and_terminal_time(void)
{
    StrategyState s, next;
    StrategyAction legal[STRATEGY_MAX_ACTIONS];
    strategy_init(&s, 5, 0, 20, 50);
    CHECK(strategy_apply(&s, action(STRATEGY_ACTION_TRAP, TRAP_RIDDLE), &next));
    CHECK(strategy_apply(&next, action(STRATEGY_ACTION_RESPONSE, RESPONSE_FAIL), &s));
    CHECK(s.player_score == 5);
    CHECK(s.mnemosyne_score == 5);
    CHECK(s.failed_challenges == 1);
    CHECK(s.seconds_remaining == 0);
    CHECK(strategy_is_terminal(&s));
    CHECK(strategy_utility(&s) == 1000);
    CHECK(strategy_legal_actions(&s, legal, STRATEGY_MAX_ACTIONS) == 0);
}

static void test_minimax_matches_alpha_beta(void)
{
    StrategyState s;
    StrategyAction plain_action, pruned_action;
    int plain_value = 0, pruned_value = 0;
    MinimaxStats plain_stats, pruned_stats;
    strategy_init(&s, 10, 5, 420, 25);

    CHECK(minimax_choose_action(&s, 6, 0, &plain_action, &plain_value, &plain_stats));
    CHECK(minimax_choose_action(&s, 6, 1, &pruned_action, &pruned_value, &pruned_stats));
    CHECK(plain_value == pruned_value);
    CHECK(plain_action.kind == pruned_action.kind && plain_action.id == pruned_action.id);
    CHECK(plain_action.kind == STRATEGY_ACTION_TRAP);
    CHECK(plain_action.id >= 0 && plain_action.id < TRAP_COUNT);
    CHECK(pruned_stats.nodes_visited <= plain_stats.nodes_visited);
    CHECK(pruned_stats.cutoffs > 0);
    printf("    Benchmark depth 6: Minimax=%llu nodes, Alpha-Beta=%llu nodes, cutoffs=%llu\n",
           (unsigned long long)plain_stats.nodes_visited,
           (unsigned long long)pruned_stats.nodes_visited,
           (unsigned long long)pruned_stats.cutoffs);
}

static void test_minimax_alpha_beta_equivalence_matrix(void)
{
    for (int sample = 0; sample < 24; ++sample) {
        StrategyState state;
        StrategyAction plain_action, pruned_action;
        int plain_value = 0, pruned_value = 0;
        MinimaxStats plain_stats, pruned_stats;
        strategy_init(&state, sample * 3, sample * 2,
                      STRATEGY_INITIAL_SECONDS - sample * 11,
                      (sample * 7) % 101);

        /* Reach different legal public states without introducing randomness. */
        for (int round = 0; round < sample % 3; ++round) {
            int trap = (sample + round) % TRAP_COUNT;
            StrategyState player_turn, next;
            StrategyResponse response;
            switch ((StrategyTrap)trap) {
            case TRAP_FALSE_LEAD: response = RESPONSE_VERIFY; break;
            case TRAP_DISTRACTION: response = RESPONSE_IGNORE; break;
            case TRAP_RIDDLE: response = RESPONSE_SOLVE; break;
            default: response = RESPONSE_COMPARE; break;
            }
            CHECK(strategy_apply(&state, action(STRATEGY_ACTION_TRAP, trap), &player_turn));
            CHECK(strategy_apply(&player_turn, action(STRATEGY_ACTION_RESPONSE, response), &next));
            state = next;
        }

        CHECK(minimax_choose_action(&state, 6, 0, &plain_action,
                                    &plain_value, &plain_stats));
        CHECK(minimax_choose_action(&state, 6, 1, &pruned_action,
                                    &pruned_value, &pruned_stats));
        CHECK(plain_value == pruned_value);
        CHECK(plain_action.kind == pruned_action.kind &&
              plain_action.id == pruned_action.id);
        CHECK(pruned_stats.nodes_visited <= plain_stats.nodes_visited);
    }
}

static void test_search_does_not_need_private_case_data(void)
{
    /* StrategyState deliberately has no Game pointer/coupable/real-alibi member. */
    StrategyState s;
    StrategyAction best;
    int value;
    MinimaxStats stats;
    strategy_init(&s, 0, 0, 600, 0);
    CHECK(minimax_choose_action(&s, 6, 1, &best, &value, &stats));
    CHECK(best.kind == STRATEGY_ACTION_TRAP);
    CHECK(strategy_trap_name((StrategyTrap)best.id) != NULL);
}

int main(void)
{
    test_initialization_and_actions();
    test_trap_and_responses();
    test_penalties_and_terminal_time();
    test_minimax_matches_alpha_beta();
    test_minimax_alpha_beta_equivalence_matrix();
    test_search_does_not_need_private_case_data();

    printf("Strategy AI tests: %d checks, %d failures\n",
           tests_run, tests_failed);
    return tests_failed == 0 ? EXIT_SUCCESS : EXIT_FAILURE;
}
