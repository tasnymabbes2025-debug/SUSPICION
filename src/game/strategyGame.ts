// Adversarial Strategy Subgame, Evaluation Function, Minimax & Alpha-Beta Pruning
// MAX = MNÉMOSYNE (AI adversary), MIN = Human Detective.
// Operates strictly on public StrategyState — zero access to culprit identity or secret room truths.

import {
  MinimaxStats,
  SCORE_FALSE_LEAD_PENALTY,
  SCORE_MNEMO_CHALLENGE_FAIL,
  SCORE_MNEMO_FALSE_LEAD,
  SCORE_MNEMO_TRAP_COUNTERED,
  SCORE_RIDDLE_SOLVED,
  SCORE_TRAP_DETECTED,
  STRATEGY_INITIAL_SECONDS,
  STRATEGY_MAX_ROUNDS,
  StrategyAction,
  StrategyActionKind,
  StrategyResponse,
  StrategyRiddle,
  StrategyState,
  StrategyTrap,
  StrategyTurn,
  StrategyUtilityBreakdown,
  TIME_COST_COMPARE_CONTRADICTION,
  TIME_COST_DOUBT_CONTRADICTION,
  TIME_COST_FAIL_RIDDLE,
  TIME_COST_FOLLOW_FALSE_LEAD,
  TIME_COST_IGNORE_DISTRACTION,
  TIME_COST_INVESTIGATE_DISTRACTION,
  TIME_COST_SOLVE_RIDDLE,
  TIME_COST_VERIFY_FALSE_LEAD,
} from './types';
import { textNormaliser } from './textUtils';

const ALL_TRAPS_MASK = (1 << StrategyTrap.COUNT) - 1;

export const RIDDLES: StrategyRiddle[] = [
  {
    titre: 'Protocole de recherche',
    question:
      'Dans l’élagage Alpha-Bêta, quelle condition mathématique entre alpha et beta déclenche une coupure immédiate ? (ex: a>=b)',
    indice: 'La borne garantie pour MAX dépasse ou égale la borne de MIN.',
    reponses: ['alpha>=beta', 'alpha >= beta', 'beta<=alpha', 'a>=b'],
    explication:
      'Lorsque α ≥ β, aucun coup restant dans ce sous-arbre ne peut améliorer la décision du parent.',
  },
  {
    titre: 'Raisonnement symbolique',
    question:
      'Comment appelle-t-on le raisonnement d’un système expert qui part des faits connus pour déduire de nouvelles conclusions ?',
    indice: 'Deux mots : chaînage … (guidé par les données).',
    reponses: ['chainage avant', 'le chainage avant', 'avant'],
    explication:
      'Le chaînage avant part de la base de faits et déclenche les règles SI/ALORS jusqu’au point fixe.',
  },
  {
    titre: 'Architecture d’agent',
    question:
      'Dans le modèle PEAS, quel mot désigne les éléments par lesquels un agent perçoit son environnement ?',
    indice: 'En français (un mot, singulier ou pluriel).',
    reponses: ['capteurs', 'capteur', 'sensors', 'sensor'],
    explication: 'PEAS : Performance, Environnement, Actionneurs et Capteurs.',
  },
  {
    titre: 'Raisonnement par buts',
    question:
      'Quel mode d’inférence part d’une hypothèse cible pour vérifier quels faits manquent dans la base ?',
    indice: 'Deux mots : chaînage … (guidé par les buts).',
    reponses: ['chainage arriere', 'le chainage arriere', 'arriere'],
    explication: 'Le chaînage arrière remonte des conclusions vers les prémisses requises.',
  },
];

function clampInt(value: number, low: number, high: number): number {
  if (value < low) return low;
  if (value > high) return high;
  return value;
}

function scoreAdd(current: number, delta: number): number {
  return clampInt(current + delta, 0, 1000000);
}

export function strategyInit(
  playerScore: number,
  mnemosyneScore: number,
  secondsRemaining: number,
  investigationProgress: number,
  questionsRemaining = 14,
  accusationsRemaining = 2,
  cluesDiscovered = 0
): StrategyState {
  return {
    playerScore: clampInt(playerScore, 0, 1000000),
    mnemosyneScore: clampInt(mnemosyneScore, 0, 1000000),
    secondsRemaining: clampInt(secondsRemaining, 0, STRATEGY_INITIAL_SECONDS),
    investigationProgress: clampInt(investigationProgress, 0, 100),
    questionsRemaining: clampInt(questionsRemaining, 0, 30),
    accusationsRemaining: clampInt(accusationsRemaining, 0, 5),
    cluesDiscovered: clampInt(cluesDiscovered, 0, 8),
    detectedTraps: 0,
    acceptedFalseLeads: 0,
    failedChallenges: 0,
    roundsCompleted: 0,
    usedTrapsMask: 0,
    pendingTrap: -1,
    turn: StrategyTurn.MNEMOSYNE,
  };
}

export function strategyIsTerminal(state: StrategyState): boolean {
  return (
    state.secondsRemaining <= 0 ||
    state.roundsCompleted >= STRATEGY_MAX_ROUNDS ||
    state.usedTrapsMask === ALL_TRAPS_MASK
  );
}

export function strategyLegalActions(state: StrategyState): StrategyAction[] {
  if (strategyIsTerminal(state)) return [];
  const out: StrategyAction[] = [];

  if (state.turn === StrategyTurn.MNEMOSYNE) {
    for (let trap = 0; trap < StrategyTrap.COUNT; trap++) {
      if ((state.usedTrapsMask & (1 << trap)) === 0) {
        out.push({ kind: StrategyActionKind.TRAP, id: trap });
      }
    }
  } else if (
    state.turn === StrategyTurn.DETECTIVE &&
    state.pendingTrap >= 0 &&
    state.pendingTrap < StrategyTrap.COUNT
  ) {
    const map: Record<number, [StrategyResponse, StrategyResponse]> = {
      [StrategyTrap.FALSE_LEAD]: [StrategyResponse.VERIFY, StrategyResponse.FOLLOW],
      [StrategyTrap.DISTRACTION]: [StrategyResponse.IGNORE, StrategyResponse.INVESTIGATE],
      [StrategyTrap.RIDDLE]: [StrategyResponse.SOLVE, StrategyResponse.FAIL],
      [StrategyTrap.CONTRADICTION]: [StrategyResponse.COMPARE, StrategyResponse.DOUBT],
    };
    const pair = map[state.pendingTrap];
    out.push({ kind: StrategyActionKind.RESPONSE, id: pair[0] });
    out.push({ kind: StrategyActionKind.RESPONSE, id: pair[1] });
  }
  return out;
}

export function strategyApply(state: StrategyState, action: StrategyAction): StrategyState | null {
  const legal = strategyLegalActions(state);
  if (!legal.some((a) => a.kind === action.kind && a.id === action.id)) return null;

  const next: StrategyState = { ...state };

  if (action.kind === StrategyActionKind.TRAP) {
    next.usedTrapsMask |= 1 << action.id;
    next.pendingTrap = action.id;
    next.turn = StrategyTurn.DETECTIVE;
    return next;
  }

  const consumeTime = (secs: number) => {
    next.secondsRemaining = Math.max(0, next.secondsRemaining - secs);
  };
  const changeProgress = (delta: number) => {
    next.investigationProgress = clampInt(next.investigationProgress + delta, 0, 100);
  };

  switch (action.id as StrategyResponse) {
    case StrategyResponse.VERIFY:
      next.playerScore = scoreAdd(next.playerScore, SCORE_TRAP_DETECTED);
      next.mnemosyneScore = scoreAdd(next.mnemosyneScore, SCORE_MNEMO_TRAP_COUNTERED);
      next.detectedTraps++;
      changeProgress(3);
      consumeTime(TIME_COST_VERIFY_FALSE_LEAD);
      break;
    case StrategyResponse.FOLLOW:
      next.playerScore = scoreAdd(next.playerScore, SCORE_FALSE_LEAD_PENALTY);
      next.mnemosyneScore = scoreAdd(next.mnemosyneScore, SCORE_MNEMO_FALSE_LEAD);
      next.acceptedFalseLeads++;
      changeProgress(-2);
      consumeTime(TIME_COST_FOLLOW_FALSE_LEAD);
      break;
    case StrategyResponse.IGNORE:
      changeProgress(1);
      consumeTime(TIME_COST_IGNORE_DISTRACTION);
      break;
    case StrategyResponse.INVESTIGATE:
      next.mnemosyneScore = scoreAdd(next.mnemosyneScore, SCORE_MNEMO_CHALLENGE_FAIL);
      next.failedChallenges++;
      consumeTime(TIME_COST_INVESTIGATE_DISTRACTION);
      break;
    case StrategyResponse.SOLVE:
      next.playerScore = scoreAdd(next.playerScore, SCORE_RIDDLE_SOLVED);
      changeProgress(5);
      consumeTime(TIME_COST_SOLVE_RIDDLE);
      break;
    case StrategyResponse.FAIL:
      next.mnemosyneScore = scoreAdd(next.mnemosyneScore, SCORE_MNEMO_CHALLENGE_FAIL);
      next.failedChallenges++;
      consumeTime(TIME_COST_FAIL_RIDDLE);
      break;
    case StrategyResponse.COMPARE:
      next.playerScore = scoreAdd(next.playerScore, SCORE_TRAP_DETECTED);
      next.mnemosyneScore = scoreAdd(next.mnemosyneScore, SCORE_MNEMO_TRAP_COUNTERED);
      next.detectedTraps++;
      changeProgress(3);
      consumeTime(TIME_COST_COMPARE_CONTRADICTION);
      break;
    case StrategyResponse.DOUBT:
      next.playerScore = scoreAdd(next.playerScore, SCORE_FALSE_LEAD_PENALTY);
      next.mnemosyneScore = scoreAdd(next.mnemosyneScore, SCORE_MNEMO_FALSE_LEAD);
      next.acceptedFalseLeads++;
      changeProgress(-2);
      consumeTime(TIME_COST_DOUBT_CONTRADICTION);
      break;
    default:
      return null;
  }

  next.pendingTrap = -1;
  next.turn = StrategyTurn.MNEMOSYNE;
  next.roundsCompleted++;
  return next;
}

/**
 * Multi-factor evaluation function U(s) from MNÉMOSYNE's perspective (MAX).
 * Higher values favor MNÉMOSYNE; lower values favor the human detective (MIN).
 *
 * Factors:
 * - isTimeout: +1000 when secondsRemaining <= 0 (decisive AI win condition)
 * - scoreDiff: mnemosyneScore - playerScore (mirrors the strict score victory condition)
 * - timePressure: floor((600 - secondsRemaining) / 30) (rewards advancing the 10-minute clock)
 * - progressPenalty: -floor(investigationProgress / 5) (penalizes fast detective progress)
 * - resourcePressure: max(0, 12 - questionsRemaining) + (accusationsRemaining <= 1 ? 4 : 0)
 *   (reflects dwindling legitimate public detective resources)
 * - cluePressure: -cluesDiscovered (more discovered public clues strengthen the detective)
 * - tacticalMemory: 2*acceptedFalseLeads + failedChallenges - 2*detectedTraps
 *   (weights prior challenge outcomes)
 */
export function strategyUtilityBreakdown(state: StrategyState): StrategyUtilityBreakdown {
  if (state.secondsRemaining <= 0) {
    return {
      total: 1000,
      isTimeout: true,
      scoreDiff: state.mnemosyneScore - state.playerScore,
      timePressure: 20,
      progressPenalty: 0,
      resourcePressure: 0,
      cluePressure: 0,
      tacticalMemory: 0,
    };
  }
  const elapsed = Math.max(0, STRATEGY_INITIAL_SECONDS - state.secondsRemaining);
  const scoreDiff = state.mnemosyneScore - state.playerScore;
  const timePressure = Math.trunc(elapsed / 30);
  const progressPenalty = -Math.trunc(state.investigationProgress / 5);
  const resourcePressure =
    Math.max(0, 12 - state.questionsRemaining) + (state.accusationsRemaining <= 1 ? 4 : 0);
  const cluePressure = -state.cluesDiscovered;
  const tacticalMemory =
    2 * state.acceptedFalseLeads + state.failedChallenges - 2 * state.detectedTraps;
  const total =
    scoreDiff + timePressure + progressPenalty + resourcePressure + cluePressure + tacticalMemory;

  return {
    total,
    isTimeout: false,
    scoreDiff,
    timePressure,
    progressPenalty,
    resourcePressure,
    cluePressure,
    tacticalMemory,
  };
}

export function strategyUtility(state: StrategyState): number {
  return strategyUtilityBreakdown(state).total;
}

export function strategyTrapName(trap: StrategyTrap): string {
  const names = ['Fausse piste', 'Distraction', 'Énigme logique', 'Contradiction stratégique'];
  return names[trap] ?? 'Défi inconnu';
}

export function strategyTrapObjective(trap: StrategyTrap): string {
  switch (trap) {
    case StrategyTrap.FALSE_LEAD:
      return 'Évaluer si cette piste est appuyée par vos preuves matérielles sans vous laisser détourner.';
    case StrategyTrap.DISTRACTION:
      return 'Décider si cet incident secondaire justifie d’y consacrer votre temps d’enquête.';
    case StrategyTrap.RIDDLE:
      return 'Résoudre exactement le problème algorithmique pour contrer le blocage.';
    case StrategyTrap.CONTRADICTION:
      return 'Arbitrer face à une prétendue incohérence dans vos notes publiques.';
    default:
      return 'Choisir une réponse stratégique.';
  }
}

export function strategyResponseName(response: StrategyResponse): string {
  const names = [
    'Vérification matérielle',
    'Piste non vérifiée suivie',
    'Distraction ignorée',
    'Incident secondaire inspecté',
    'Énigme résolue',
    'Énigme non résolue',
    'Confrontation des faits',
    'Doute accepté',
  ];
  return names[response] ?? 'Réponse inconnue';
}

export function strategyResponseIsSuccess(response: StrategyResponse): boolean {
  return (
    response === StrategyResponse.VERIFY ||
    response === StrategyResponse.IGNORE ||
    response === StrategyResponse.SOLVE ||
    response === StrategyResponse.COMPARE
  );
}

export function strategyTrapPrompt(trap: StrategyTrap): string {
  switch (trap) {
    case StrategyTrap.FALSE_LEAD:
      return 'MNÉMOSYNE rapporte un mouvement suspect dans le couloir technique menant à l’aile nord, sans corroboration matérielle dans vos indices. Elle suggère d’y concentrer immédiatement vos recherches.';
    case StrategyTrap.DISTRACTION:
      return 'Une alarme secondaire se déclenche dans l’aile des cuisines : la pendule de service vient de s’immobiliser. Aucun rapport établi avec la bibliothèque, mais l’événement attire votre attention.';
    case StrategyTrap.RIDDLE:
      return 'MNÉMOSYNE verrouille temporairement sa manche stratégique derrière une énigme portant sur ses propres mécanismes de décision. Saisissez votre réponse exacte pour lever le verrou.';
    case StrategyTrap.CONTRADICTION:
      return 'MNÉMOSYNE juxtapose deux lectures des éléments publics et insinue que vos notes d’enquête sont incohérentes. Avant d’avancer, vous devez trancher votre posture.';
    default:
      return 'Défi stratégique actif.';
  }
}

// FAIRNESS: Labels NEVER reveal score deltas, time costs, or which choice is optimal!
export function strategyTrapChoiceLabel(trap: StrategyTrap, choiceIndex: 0 | 1): string {
  switch (trap) {
    case StrategyTrap.FALSE_LEAD:
      return choiceIndex === 0
        ? 'Confronter cette piste aux preuves déjà recueillies'
        : 'Réorienter immédiatement l’enquête vers le couloir nord';
    case StrategyTrap.DISTRACTION:
      return choiceIndex === 0
        ? 'Maintenir le cap sur le dossier de la bibliothèque'
        : 'Aller inspecter la pendule dans les cuisines';
    case StrategyTrap.RIDDLE:
      return choiceIndex === 0
        ? 'Soumettre ma réponse'
        : 'Renoncer à cette énigme';
    case StrategyTrap.CONTRADICTION:
      return choiceIndex === 0
        ? 'Recouper les faits publics et les déclarations'
        : 'Écarter temporairement cette piste et revoir mes notes';
    default:
      return '?';
  }
}

export function strategyTrapResponseForChoice(
  trap: StrategyTrap,
  choiceIndex: 0 | 1
): StrategyResponse {
  const map: Record<number, [StrategyResponse, StrategyResponse]> = {
    [StrategyTrap.FALSE_LEAD]: [StrategyResponse.VERIFY, StrategyResponse.FOLLOW],
    [StrategyTrap.DISTRACTION]: [StrategyResponse.IGNORE, StrategyResponse.INVESTIGATE],
    [StrategyTrap.RIDDLE]: [StrategyResponse.SOLVE, StrategyResponse.FAIL],
    [StrategyTrap.CONTRADICTION]: [StrategyResponse.COMPARE, StrategyResponse.DOUBT],
  };
  return map[trap]?.[choiceIndex] ?? StrategyResponse.FAIL;
}

function encodeOperators(src: string): string {
  return src
    .replace(/>=/g, ' opge ')
    .replace(/<=/g, ' ople ')
    .replace(/≥/g, ' opge ')
    .replace(/≤/g, ' ople ')
    .replace(/>/g, ' opgt ')
    .replace(/</g, ' oplt ')
    .replace(/=/g, ' opeq ');
}

function normalizeRiddleText(src: string): { clean: string; noSpace: string } {
  const clean = textNormaliser(encodeOperators(src));
  return { clean, noSpace: clean.replace(/ /g, '') };
}

export function strategyCheckRiddleAnswer(riddleId: number, typedAnswer: string): boolean {
  const r = RIDDLES[riddleId];
  if (!r || !typedAnswer) return false;
  const typed = normalizeRiddleText(typedAnswer);
  if (!typed.clean) return false;
  return r.reponses.some((ref) => {
    const n = normalizeRiddleText(ref);
    return typed.clean === n.clean || typed.noSpace === n.noSpace;
  });
}

// ====================================================================
// MINIMAX & ALPHA-BETA PRUNING
// MAX = MNÉMOSYNE | MIN = Human Detective
// ====================================================================
const INT_MIN = -2147483648;
const INT_MAX = 2147483647;

function searchNode(
  state: StrategyState,
  depth: number,
  alpha: number,
  beta: number,
  alphaBeta: boolean,
  stats: MinimaxStats
): number {
  stats.nodesVisited++;
  if (depth <= 0 || strategyIsTerminal(state)) {
    stats.leavesEvaluated++;
    return strategyUtility(state);
  }

  const actions = strategyLegalActions(state);
  if (actions.length === 0) {
    stats.leavesEvaluated++;
    return strategyUtility(state);
  }

  if (state.turn === StrategyTurn.MNEMOSYNE) {
    let value = INT_MIN;
    let a = alpha;
    for (let i = 0; i < actions.length; i++) {
      const child = strategyApply(state, actions[i]);
      if (!child) continue;
      const childValue = searchNode(child, depth - 1, a, beta, alphaBeta, stats);
      if (childValue > value) value = childValue;
      if (alphaBeta && value > a) a = value;
      if (alphaBeta && beta <= a) {
        stats.cutoffs++;
        break;
      }
    }
    return value === INT_MIN ? strategyUtility(state) : value;
  }

  let value = INT_MAX;
  let b = beta;
  for (let i = 0; i < actions.length; i++) {
    const child = strategyApply(state, actions[i]);
    if (!child) continue;
    const childValue = searchNode(child, depth - 1, alpha, b, alphaBeta, stats);
    if (childValue < value) value = childValue;
    if (alphaBeta && value < b) b = value;
    if (alphaBeta && b <= alpha) {
      stats.cutoffs++;
      break;
    }
  }
  return value === INT_MAX ? strategyUtility(state) : value;
}

export interface MinimaxResult {
  action: StrategyAction;
  value: number;
  stats: MinimaxStats;
}

export function minimaxChooseAction(
  state: StrategyState,
  depth: number,
  alphaBeta: boolean
): MinimaxResult | null {
  const stats: MinimaxStats = { nodesVisited: 0, leavesEvaluated: 0, cutoffs: 0 };
  if (depth <= 0 || strategyIsTerminal(state) || state.turn !== StrategyTurn.MNEMOSYNE) {
    return null;
  }
  const actions = strategyLegalActions(state);
  if (actions.length === 0) return null;

  stats.nodesVisited++;
  let value = INT_MIN;
  let alpha = INT_MIN;
  let bestAction: StrategyAction = actions[0];

  for (let i = 0; i < actions.length; i++) {
    const child = strategyApply(state, actions[i]);
    if (!child) continue;
    const childValue = searchNode(child, depth - 1, alpha, INT_MAX, alphaBeta, stats);
    if (childValue > value) {
      value = childValue;
      bestAction = actions[i];
    }
    if (alphaBeta && value > alpha) alpha = value;
    if (alphaBeta && INT_MAX <= alpha) {
      stats.cutoffs++;
      break;
    }
  }

  if (value === INT_MIN) return null;
  return { action: bestAction, value, stats };
}
