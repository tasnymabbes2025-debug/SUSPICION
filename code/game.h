#ifndef GAME_H
#define GAME_H

#include <stddef.h>
#include "structures.h"

/* Parametres selon la difficulte (20/3/2, 14/2/3, 10/1/4). */
void params_difficulte(Difficulte d, ParamsDifficulte *p);

/* Initialise toute la partie : scenario aleatoire S1..S5, 5 suspects,
   questions, pool de 16 indices -> 8 tires avec contraintes, scores = 0,
   pression = 0, questions posees = 0, chrono = 600s, etat strategique public.
   graine = 0 -> basee sur l'heure ; graine > 0 -> reproductible (tests). */
void init_game(Game *g, Difficulte d, unsigned int graine);

const char *nom_difficulte(Difficulte d);

/* Progression publique [0, 100] (sans aucune donnee secrete). */
int game_public_progress(const Game *g);

/* Synchronise uniquement les informations publiques vers g->strategy.
   Ne lit JAMAIS coupable_id, Suspect.coupable ni lieu_reel. */
void game_sync_strategy(Game *g);

/* Chronometre competitif : 600s, pause uniquement si paused != 0, borne >= 0.
   Retourne 1 si le temps vient d'expirer (defaite par timeout). */
int game_tick_timer(Game *g, float dt_seconds, int paused);
int game_consume_seconds(Game *g, int seconds);

/* Attribution centralisee des points sans doublon (anti-farming). */
int game_mark_clue_analyzed(Game *g, int indice_id);
int game_score_new_contradiction(Game *g, int type_fait, int suspect_id);

/* Declenchement et resolution des defis strategiques de MNEMOSYNE. */
int game_should_trigger_trap(const Game *g);
int game_trigger_trap(Game *g, StrategyAction *chosen, int *value, MinimaxStats *stats);
int game_resolve_trap(Game *g, StrategyResponse response, char *feedback, size_t n);

/* accuser(s) : transition finale hors Minimax.
   Retourne :
     1  = victoire (bon coupable ET temps > 0 ET player_score > mnemosyne_score)
     0  = mauvaise accusation OU defaite au score (voir g->score_defeat)
    -1  = invalide / partie deja terminee / temps ecoule. */
int accuser(Game *g, int s);

#endif /* GAME_H */
