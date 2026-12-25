#ifndef STRATEGY_GAME_H
#define STRATEGY_GAME_H

/* Strategic sub-game used by Mnemosyne's adversarial decision engine.
   This public state intentionally excludes the hidden culprit and real alibis. */

enum {
    STRATEGY_INITIAL_SECONDS = 600,
    STRATEGY_MAX_ROUNDS = 3,
    STRATEGY_CLUES_PER_TRAP = 2,
    STRATEGY_MAX_ACTIONS = 4,

    /* Centralized competitive scoring rules (shared by game logic & Minimax) */
    SCORE_CLUE_DISCOVERED = 10,
    SCORE_CLUE_ANALYZED = 5,
    SCORE_CONTRADICTION_DETECTED = 10,
    SCORE_TRAP_DETECTED = 20,
    SCORE_RIDDLE_SOLVED = 15,
    SCORE_FALSE_LEAD_PENALTY = -10,

    SCORE_MNEMO_TRAP_COUNTERED = -10,
    SCORE_MNEMO_FALSE_LEAD = 15,
    SCORE_MNEMO_CHALLENGE_FAIL = 5,

    /* Time costs of each trap response (seconds) */
    TIME_COST_VERIFY_FALSE_LEAD = 25,
    TIME_COST_FOLLOW_FALSE_LEAD = 40,
    TIME_COST_IGNORE_DISTRACTION = 10,
    TIME_COST_INVESTIGATE_DISTRACTION = 45,
    TIME_COST_SOLVE_RIDDLE = 30,
    TIME_COST_FAIL_RIDDLE = 60,
    TIME_COST_COMPARE_CONTRADICTION = 25,
    TIME_COST_DOUBT_CONTRADICTION = 30
};

typedef enum {
    STRATEGY_TURN_MNEMOSYNE = 0,
    STRATEGY_TURN_DETECTIVE = 1
} StrategyTurn;

typedef enum {
    TRAP_FALSE_LEAD = 0,
    TRAP_DISTRACTION,
    TRAP_RIDDLE,
    TRAP_CONTRADICTION,
    TRAP_COUNT
} StrategyTrap;

typedef enum {
    RESPONSE_VERIFY = 0,
    RESPONSE_FOLLOW,
    RESPONSE_IGNORE,
    RESPONSE_INVESTIGATE,
    RESPONSE_SOLVE,
    RESPONSE_FAIL,
    RESPONSE_COMPARE,
    RESPONSE_DOUBT
} StrategyResponse;

typedef enum {
    STRATEGY_ACTION_TRAP = 0,
    STRATEGY_ACTION_RESPONSE
} StrategyActionKind;

typedef struct {
    StrategyActionKind kind;
    int id;
} StrategyAction;

typedef struct {
    int player_score;
    int mnemosyne_score;
    int seconds_remaining;
    int investigation_progress; /* public progress in [0, 100] */
    int detected_traps;
    int accepted_false_leads;
    int failed_challenges;
    int rounds_completed;
    unsigned int used_traps_mask;
    int pending_trap; /* StrategyTrap, or -1 when no trap is pending */
    StrategyTurn turn;
} StrategyState;

typedef struct {
    const char *titre;
    const char *question;
    const char *indice;
    const char *reponses[4]; /* réponses normalisées acceptées (NULL-terminated) */
    const char *explication;
} StrategyRiddle;

/* Initializes a public strategic state. Scores and progress are clamped. */
void strategy_init(StrategyState *state, int player_score, int mnemosyne_score,
                   int seconds_remaining, int investigation_progress);

/* Returns nonzero when the strategic sub-game has reached a terminal state. */
int strategy_is_terminal(const StrategyState *state);

/* Writes up to max legal actions and returns the number written. */
int strategy_legal_actions(const StrategyState *state, StrategyAction out[], int max);

/* Applies one legal action to a new state. Returns 1 on success, 0 otherwise. */
int strategy_apply(const StrategyState *state, StrategyAction action,
                   StrategyState *next_state);

/* Utility from Mnemosyne's point of view: positive favours Mnemosyne. */
int strategy_utility(const StrategyState *state);

/* Public French labels and prompts (never leak secret culprit or alibi). */
const char *strategy_trap_name(StrategyTrap trap);
const char *strategy_response_name(StrategyResponse response);
const char *strategy_trap_prompt(StrategyTrap trap);
const char *strategy_trap_choice_label(StrategyTrap trap, int choice_index);
StrategyResponse strategy_trap_response_for_choice(StrategyTrap trap, int choice_index);

/* Real deterministic riddles graded with text_normaliser() from text_utils.h. */
int strategy_riddle_count(void);
const StrategyRiddle *strategy_get_riddle(int id);
int strategy_check_riddle_answer(int riddle_id, const char *typed_answer);

#endif /* STRATEGY_GAME_H */
