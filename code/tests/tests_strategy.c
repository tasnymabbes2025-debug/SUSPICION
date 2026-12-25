#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "strategy_game.h"
#include "minimax.h"
#include "game.h"
#include "evidence.h"
#include "interrogation.h"
#include "investigation.h"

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

static void test_all_four_traps_and_responses(void)
{
    StrategyState s, next, after;
    StrategyAction actions[STRATEGY_MAX_ACTIONS];

    /* 1. Fausse piste : Verify & Follow */
    strategy_init(&s, 10, 0, 600, 20);
    CHECK(strategy_apply(&s, action(STRATEGY_ACTION_TRAP, TRAP_FALSE_LEAD), &next));
    CHECK(next.turn == STRATEGY_TURN_DETECTIVE && next.pending_trap == TRAP_FALSE_LEAD);
    CHECK(strategy_legal_actions(&next, actions, STRATEGY_MAX_ACTIONS) == 2);
    CHECK(actions[0].id == RESPONSE_VERIFY && actions[1].id == RESPONSE_FOLLOW);
    CHECK(strategy_apply(&next, action(STRATEGY_ACTION_RESPONSE, RESPONSE_VERIFY), &after));
    CHECK(after.player_score == 30 && after.mnemosyne_score == 0);
    CHECK(after.detected_traps == 1 && after.investigation_progress == 23);
    CHECK(after.seconds_remaining == 575 && after.rounds_completed == 1);
    CHECK(!strategy_apply(&after, action(STRATEGY_ACTION_TRAP, TRAP_FALSE_LEAD), &s));

    CHECK(strategy_apply(&next, action(STRATEGY_ACTION_RESPONSE, RESPONSE_FOLLOW), &after));
    CHECK(after.player_score == 0 && after.mnemosyne_score == 15);
    CHECK(after.accepted_false_leads == 1 && after.investigation_progress == 18);
    CHECK(after.seconds_remaining == 560);

    /* 2. Distraction : Ignore & Investigate */
    strategy_init(&s, 10, 5, 500, 40);
    CHECK(strategy_apply(&s, action(STRATEGY_ACTION_TRAP, TRAP_DISTRACTION), &next));
    CHECK(strategy_apply(&next, action(STRATEGY_ACTION_RESPONSE, RESPONSE_IGNORE), &after));
    CHECK(after.player_score == 10 && after.mnemosyne_score == 5);
    CHECK(after.investigation_progress == 41 && after.seconds_remaining == 490);
    CHECK(strategy_apply(&next, action(STRATEGY_ACTION_RESPONSE, RESPONSE_INVESTIGATE), &after));
    CHECK(after.mnemosyne_score == 10 && after.failed_challenges == 1);
    CHECK(after.seconds_remaining == 455);

    /* 3. Enigme : Solve & Fail */
    strategy_init(&s, 10, 5, 500, 40);
    CHECK(strategy_apply(&s, action(STRATEGY_ACTION_TRAP, TRAP_RIDDLE), &next));
    CHECK(strategy_apply(&next, action(STRATEGY_ACTION_RESPONSE, RESPONSE_SOLVE), &after));
    CHECK(after.player_score == 25 && after.mnemosyne_score == 5);
    CHECK(after.investigation_progress == 45 && after.seconds_remaining == 470);
    CHECK(strategy_apply(&next, action(STRATEGY_ACTION_RESPONSE, RESPONSE_FAIL), &after));
    CHECK(after.mnemosyne_score == 10 && after.failed_challenges == 1);
    CHECK(after.seconds_remaining == 440);

    /* 4. Contradiction strategique : Compare & Doubt */
    strategy_init(&s, 10, 12, 500, 40);
    CHECK(strategy_apply(&s, action(STRATEGY_ACTION_TRAP, TRAP_CONTRADICTION), &next));
    CHECK(strategy_apply(&next, action(STRATEGY_ACTION_RESPONSE, RESPONSE_COMPARE), &after));
    CHECK(after.player_score == 30 && after.mnemosyne_score == 2);
    CHECK(after.detected_traps == 1 && after.investigation_progress == 43 && after.seconds_remaining == 475);
    CHECK(strategy_apply(&next, action(STRATEGY_ACTION_RESPONSE, RESPONSE_DOUBT), &after));
    CHECK(after.player_score == 0 && after.mnemosyne_score == 27);
    CHECK(after.accepted_false_leads == 1 && after.investigation_progress == 38 && after.seconds_remaining == 470);
}

static void test_illegal_actions_and_terminal_time(void)
{
    StrategyState s, next;
    StrategyAction legal[STRATEGY_MAX_ACTIONS];
    strategy_init(&s, 5, 0, 20, 50);
    /* Detective cannot respond before a trap is issued */
    CHECK(!strategy_apply(&s, action(STRATEGY_ACTION_RESPONSE, RESPONSE_VERIFY), &next));
    CHECK(strategy_apply(&s, action(STRATEGY_ACTION_TRAP, TRAP_RIDDLE), &next));
    /* Mnemosyne cannot stack a second trap while one is pending */
    CHECK(!strategy_apply(&next, action(STRATEGY_ACTION_TRAP, TRAP_DISTRACTION), &s));
    /* Wrong response type rejected */
    CHECK(!strategy_apply(&next, action(STRATEGY_ACTION_RESPONSE, RESPONSE_VERIFY), &s));
    CHECK(strategy_apply(&next, action(STRATEGY_ACTION_RESPONSE, RESPONSE_FAIL), &s));
    CHECK(s.player_score == 5);
    CHECK(s.mnemosyne_score == 5);
    CHECK(s.failed_challenges == 1);
    CHECK(s.seconds_remaining == 0);
    CHECK(strategy_is_terminal(&s));
    CHECK(strategy_utility(&s) == 1000);
    CHECK(strategy_legal_actions(&s, legal, STRATEGY_MAX_ACTIONS) == 0);
}

static void test_riddles_grading(void)
{
    CHECK(strategy_riddle_count() >= 4);
    CHECK(strategy_check_riddle_answer(0, "alpha >= beta") == 1);
    CHECK(strategy_check_riddle_answer(0, "ALPHA>=BETA") == 1);
    CHECK(strategy_check_riddle_answer(0, "alpha < beta") == 0);
    CHECK(strategy_check_riddle_answer(0, "") == 0);
    CHECK(strategy_check_riddle_answer(1, "Chaînage avant") == 1);
    CHECK(strategy_check_riddle_answer(1, "chainage arriere") == 0);
    CHECK(strategy_check_riddle_answer(2, "Capteurs") == 1);
    CHECK(strategy_check_riddle_answer(3, "chaînage arrière") == 1);
    CHECK(strategy_check_riddle_answer(99, "capteurs") == 0);
}

static void test_minimax_matches_alpha_beta(void)
{
    StrategyState s;
    StrategyAction plain_action, pruned_action;
    int plain_value = 0, pruned_value = 0;
    MinimaxStats plain_stats, pruned_stats;
    strategy_init(&s, 10, 5, 420, 25);

    CHECK(minimax_choose_action(&s, MINIMAX_DEFAULT_DEPTH, 0, &plain_action, &plain_value, &plain_stats));
    CHECK(minimax_choose_action(&s, MINIMAX_DEFAULT_DEPTH, 1, &pruned_action, &pruned_value, &pruned_stats));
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

        CHECK(minimax_choose_action(&state, MINIMAX_DEFAULT_DEPTH, 0, &plain_action,
                                    &plain_value, &plain_stats));
        CHECK(minimax_choose_action(&state, MINIMAX_DEFAULT_DEPTH, 1, &pruned_action,
                                    &pruned_value, &pruned_stats));
        CHECK(plain_value == pruned_value);
        CHECK(plain_action.kind == pruned_action.kind &&
              plain_action.id == pruned_action.id);
        CHECK(pruned_stats.nodes_visited <= plain_stats.nodes_visited);
    }
}

static void test_public_state_separation_from_hidden_truth(void)
{
    /* Verify two games with identical public state but different hidden culprits/alibis
       produce IDENTICAL StrategyState, Minimax action, utility, and node counts. */
    Game g1, g2;
    StrategyAction a1, a2;
    int v1 = 0, v2 = 0;
    MinimaxStats st1, st2;

    init_game(&g1, MEDIUM, 101);
    init_game(&g2, MEDIUM, 101);
    /* Alter ONLY secret fields in g2 */
    g2.coupable_id = (g1.coupable_id + 2) % NB_SUSPECTS;
    for (int s = 0; s < NB_SUSPECTS; s++) {
        g2.suspects[s].coupable = (s == g2.coupable_id);
        g2.lieu_reel[s] = (g1.lieu_reel[s] + 1) % NB_PIECES;
    }
    game_sync_strategy(&g1);
    game_sync_strategy(&g2);

    CHECK(memcmp(&g1.strategy, &g2.strategy, sizeof(StrategyState)) == 0);
    CHECK(minimax_choose_action(&g1.strategy, MINIMAX_DEFAULT_DEPTH, 1, &a1, &v1, &st1));
    CHECK(minimax_choose_action(&g2.strategy, MINIMAX_DEFAULT_DEPTH, 1, &a2, &v2, &st2));
    CHECK(a1.kind == a2.kind && a1.id == a2.id);
    CHECK(v1 == v2);
    CHECK(st1.nodes_visited == st2.nodes_visited && st1.cutoffs == st2.cutoffs);
}

static void test_real_game_integration_triggers_and_scoring(void)
{
    Game g;
    StrategyAction chosen;
    int val = 0;
    MinimaxStats stats;
    char fb[MAX_TEXTE];
    int collected = 0;
    int rounds = 0;
    unsigned int used_seen = 0u;
    int real_culprit_before;

    init_game(&g, MEDIUM, 42);
    real_culprit_before = g.coupable_id;
    CHECK(g.player_score == 0 && g.mnemosyne_score == 0);
    CHECK(g.seconds_remaining == STRATEGY_INITIAL_SECONDS);
    CHECK(!game_should_trigger_trap(&g));

    /* Collect all 8 clues across rooms and verify trigger every 2 clues, max 3 traps,
       no repeated trap type, and true culprit/clues untouched. */
    for (int p = 0; p < NB_PIECES; p++) {
        visiter_piece(&g, (Piece)p);
        for (int i = 0; i < NB_INDICES_PARTIE; i++) {
            if (indice_disponible(&g, i) && collecter_indice(&g, i) == 0) {
                collected++;
                CHECK(g.player_score >= collected * SCORE_CLUE_DISCOVERED);
                if (collected % 2 == 1 && rounds < STRATEGY_MAX_ROUNDS) {
                    CHECK(!game_should_trigger_trap(&g));
                }
                if (game_should_trigger_trap(&g)) {
                    int prev_p = g.player_score;
                    CHECK(game_trigger_trap(&g, &chosen, &val, &stats));
                    CHECK((used_seen & (1u << (unsigned)chosen.id)) == 0u);
                    used_seen |= (1u << (unsigned)chosen.id);
                    rounds++;
                    CHECK(g.defis_strat_declenches == rounds);
                    CHECK(g.coupable_id == real_culprit_before);
                    /* Respond optimally */
                    StrategyResponse r = strategy_trap_response_for_choice((StrategyTrap)chosen.id, 0);
                    CHECK(game_resolve_trap(&g, r, fb, sizeof fb));
                    CHECK(strlen(fb) > 0);
                    CHECK(g.player_score >= prev_p);
                }
            }
        }
    }
    CHECK(collected == NB_INDICES_PARTIE);
    CHECK(rounds == STRATEGY_MAX_ROUNDS);
    CHECK(!game_should_trigger_trap(&g)); /* capped at 3 */
    CHECK(g.coupable_id == real_culprit_before);

    /* Ensure presenting same clue twice cannot farm points */
    char rep[512];
    int score_before = g.player_score;
    CHECK(presenter_preuve(&g, 0, 0, rep, sizeof rep) == 0);
    CHECK(g.player_score == score_before + SCORE_CLUE_ANALYZED);
    int score_after_first = g.player_score;
    CHECK(presenter_preuve(&g, 1, 0, rep, sizeof rep) == 0);
    CHECK(g.player_score == score_after_first); /* already analyzed once */

    /* Calling investigation_analyser twice must not double-score contradictions */
    Analyse a;
    interroger(&g, g.coupable_id, Q_LIEU, rep, sizeof rep);
    investigation_analyser(&g, &a);
    int sc1 = g.player_score;
    investigation_analyser(&g, &a);
    CHECK(g.player_score == sc1);
}

static void test_timer_pause_and_accusation_outcomes(void)
{
    Game g;
    init_game(&g, EASY, 77);
    /* Paused timer must not decrement */
    CHECK(game_tick_timer(&g, 10.0f, 1) == 0);
    CHECK(g.seconds_remaining == STRATEGY_INITIAL_SECONDS);
    /* Running timer decrements smoothly */
    CHECK(game_tick_timer(&g, 2.5f, 0) == 0);
    CHECK(g.seconds_remaining == STRATEGY_INITIAL_SECONDS - 2);
    CHECK(game_tick_timer(&g, 0.7f, 0) == 0);
    CHECK(g.seconds_remaining == STRATEGY_INITIAL_SECONDS - 3);
    /* Timeout defeat clamps to 0 */
    CHECK(game_consume_seconds(&g, 9999) == 1);
    CHECK(g.seconds_remaining == 0);
    CHECK(g.etat == PARTIE_DEFAITE && g.timeout_defeat == 1);
    CHECK(accuser(&g, g.coupable_id) == -1);

    /* Tie score = defeat */
    init_game(&g, EASY, 77);
    g.player_score = 40;
    g.mnemosyne_score = 40;
    CHECK(accuser(&g, g.coupable_id) == 0);
    CHECK(g.etat == PARTIE_DEFAITE && g.score_defeat == 1);

    /* Lower score = defeat */
    init_game(&g, EASY, 77);
    g.player_score = 35;
    g.mnemosyne_score = 40;
    CHECK(accuser(&g, g.coupable_id) == 0);
    CHECK(g.etat == PARTIE_DEFAITE && g.score_defeat == 1);

    /* Strictly higher score + time > 0 + right culprit = victory */
    init_game(&g, EASY, 77);
    g.player_score = 45;
    g.mnemosyne_score = 40;
    CHECK(accuser(&g, g.coupable_id) == 1);
    CHECK(g.etat == PARTIE_VICTOIRE);

    /* Wrong accusation defeat */
    init_game(&g, HARD, 77);
    g.player_score = 100;
    g.mnemosyne_score = 0;
    CHECK(accuser(&g, (g.coupable_id + 1) % NB_SUSPECTS) == 0);
    CHECK(g.etat == PARTIE_DEFAITE && g.wrong_accusation_defeat == 1);
}

static void test_utility_behavioral_signals(void)
{
    StrategyState s;
    int baseline;

    /* Null pointer & timeout guards preserved */
    CHECK(strategy_utility(NULL) == 0);
    strategy_init(&s, 20, 10, 0, 50);
    CHECK(strategy_utility(&s) == 1000);

    /* 1. Baseline utility: mnemo(20) - player(30) + elapsed(120)/30 - progress(25)/5 = -10 + 4 - 5 = -11 */
    strategy_init(&s, 30, 20, STRATEGY_INITIAL_SECONDS - 120, 25);
    baseline = strategy_utility(&s);
    CHECK(baseline == -11);

    /* 2. Accepted false leads increase Mnemosyne's utility (+2 each) */
    s.accepted_false_leads = 1;
    CHECK(strategy_utility(&s) == baseline + 2);
    s.accepted_false_leads = 3;
    CHECK(strategy_utility(&s) == baseline + 6);

    /* 3. Failed challenges increase Mnemosyne's utility (+1 each) */
    strategy_init(&s, 30, 20, STRATEGY_INITIAL_SECONDS - 120, 25);
    s.failed_challenges = 1;
    CHECK(strategy_utility(&s) == baseline + 1);
    s.failed_challenges = 4;
    CHECK(strategy_utility(&s) == baseline + 4);

    /* 4. Detected traps decrease Mnemosyne's utility (-2 each) */
    strategy_init(&s, 30, 20, STRATEGY_INITIAL_SECONDS - 120, 25);
    s.detected_traps = 1;
    CHECK(strategy_utility(&s) == baseline - 2);
    s.detected_traps = 3;
    CHECK(strategy_utility(&s) == baseline - 6);

    /* 5. Combined behavioral signals: -11 + 2*(2) + 3 - 2*(1) = -6 */
    strategy_init(&s, 30, 20, STRATEGY_INITIAL_SECONDS - 120, 25);
    s.accepted_false_leads = 2;
    s.failed_challenges = 3;
    s.detected_traps = 1;
    CHECK(strategy_utility(&s) == -6);

    /* Safe saturation against extreme integer values */
    strategy_init(&s, 0, INT_MAX, STRATEGY_INITIAL_SECONDS, 0);
    s.accepted_false_leads = INT_MAX;
    CHECK(strategy_utility(&s) == INT_MAX - 1);
    strategy_init(&s, INT_MAX, 0, STRATEGY_INITIAL_SECONDS, 0);
    s.detected_traps = INT_MAX;
    CHECK(strategy_utility(&s) == INT_MIN + 1);
}

static int drain_traps(Game *g, int max_iter)
{
    int triggered = 0;
    for (int iter = 0; iter < max_iter && game_should_trigger_trap(g); ++iter) {
        StrategyAction chosen;
        int val = 0;
        MinimaxStats stats;
        char fb[MAX_TEXTE];
        CHECK(game_trigger_trap(g, &chosen, &val, &stats));
        /* Cannot stack another trap while pending */
        CHECK(!game_should_trigger_trap(g));
        CHECK(!game_trigger_trap(g, &chosen, &val, &stats));
        StrategyResponse r = strategy_trap_response_for_choice((StrategyTrap)chosen.id, 0);
        CHECK(game_resolve_trap(g, r, fb, sizeof fb));
        triggered++;
    }
    return triggered;
}

static void setup_easy_room_clues(Game *g, Piece target, int count)
{
    for (int i = 0; i < NB_INDICES_PARTIE; i++) {
        g->indices[i].piece = (i < count) ? target : (Piece)((target + 1) % NB_PIECES);
        g->indices[i].decouvert = 0;
        g->indices[i].prerequis = AUCUN;
    }
}

static void test_easy_visit_challenge_counter(void)
{
    Game g;

    /* 1. Exactement 2 indices : 1 defi, reste 0 */
    init_game(&g, EASY, 123);
    setup_easy_room_clues(&g, SALON, 2);
    CHECK(visiter_piece(&g, SALON) == 2);
    CHECK(g.clues_since_event == 2);
    CHECK(drain_traps(&g, 5) == 1);
    CHECK(g.defis_strat_declenches == 1 && g.clues_since_event == 0);
    /* Visite repetee de la meme piece : aucun nouvel indice, aucun nouveau defi */
    CHECK(visiter_piece(&g, SALON) == 0);
    CHECK(g.clues_since_event == 0 && !game_should_trigger_trap(&g));

    /* 2. Exactement 3 indices en une visite : 1 defi, reste 1 ; l'indice suivant declenche le 2e defi */
    init_game(&g, EASY, 124);
    setup_easy_room_clues(&g, SALON, 3);
    CHECK(visiter_piece(&g, SALON) == 3);
    CHECK(g.clues_since_event == 3);
    CHECK(drain_traps(&g, 5) == 1);
    CHECK(g.defis_strat_declenches == 1 && g.clues_since_event == 1);
    CHECK(!game_should_trigger_trap(&g));
    /* Deplacer un seul indice non decouvert dans CUISINE et visiter */
    g.indices[3].piece = CUISINE;
    for (int i = 4; i < NB_INDICES_PARTIE; i++) g.indices[i].piece = JARDIN;
    CHECK(visiter_piece(&g, CUISINE) == 1);
    CHECK(g.clues_since_event == 2);
    CHECK(drain_traps(&g, 5) == 1);
    CHECK(g.defis_strat_declenches == 2 && g.clues_since_event == 0);

    /* 3. Exactement 4 indices en une visite : 2 defis, reste 0 */
    init_game(&g, EASY, 125);
    setup_easy_room_clues(&g, CHAMBRE, 4);
    CHECK(visiter_piece(&g, CHAMBRE) == 4);
    CHECK(drain_traps(&g, 5) == 2);
    CHECK(g.defis_strat_declenches == 2 && g.clues_since_event == 0);

    /* 4. Exactement 5 indices en une visite : 2 defis, reste 1 */
    init_game(&g, EASY, 126);
    setup_easy_room_clues(&g, CHAMBRE, 5);
    CHECK(visiter_piece(&g, CHAMBRE) == 5);
    CHECK(drain_traps(&g, 5) == 2);
    CHECK(g.defis_strat_declenches == 2 && g.clues_since_event == 1);

    /* 5. Plus de 4 indices (8 en une visite) : plafonne proprement a STRATEGY_MAX_ROUNDS (3) */
    init_game(&g, EASY, 127);
    setup_easy_room_clues(&g, BIBLIOTHEQUE, 8);
    CHECK(visiter_piece(&g, BIBLIOTHEQUE) == 8);
    CHECK(drain_traps(&g, 10) == STRATEGY_MAX_ROUNDS);
    CHECK(g.defis_strat_declenches == STRATEGY_MAX_ROUNDS);
    CHECK(!game_should_trigger_trap(&g));
    CHECK(g.clues_since_event == 8 - 2 * STRATEGY_MAX_ROUNDS);
}

int main(void)
{
    test_initialization_and_actions();
    test_all_four_traps_and_responses();
    test_illegal_actions_and_terminal_time();
    test_riddles_grading();
    test_utility_behavioral_signals();
    test_minimax_matches_alpha_beta();
    test_minimax_alpha_beta_equivalence_matrix();
    test_public_state_separation_from_hidden_truth();
    test_real_game_integration_triggers_and_scoring();
    test_easy_visit_challenge_counter();
    test_timer_pause_and_accusation_outcomes();

    printf("Strategy AI tests: %d checks, %d failures\n",
           tests_run, tests_failed);
    return tests_failed == 0 ? EXIT_SUCCESS : EXIT_FAILURE;
}
