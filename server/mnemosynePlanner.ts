import type { MnemosyneObservationView, MnemosynePersonality } from '../src/types.ts';
import type { PlayerBehaviorProfile } from './mnemosyneMemory.ts';

export type StrategicAction =
  | 'WAIT_OBSERVE'
  | 'PLANT_FALSE_LEAD'
  | 'DEPLOY_TRAP'
  | 'TRIGGER_CHALLENGE';

export interface PlannerResult {
  action: StrategicAction;
  personality: MnemosynePersonality;
  score: number;
  nodesEvaluated: number;
  usedFallback: boolean;
  slipRateUsed: number;
}

interface SimState {
  playerScore: number;
  aiScore: number;
  remainingMs: number;
  trapsLeft: number;
  falseLeadsLeft: number;
  challengesLeft: number;
  deceptionMomentum: number;
}

const MAX_DEPTH = 3;
const MAX_NODES = 240;

export const MAX_EVENTS_PER_SESSION = Object.freeze({
  traps: 2,
  falseLeads: 2,
  challenges: 2,
});

export function selectPersonality(
  obs: MnemosyneObservationView,
  profile: PlayerBehaviorProfile
): MnemosynePersonality {
  if (obs.remainingMs <= 180_000 || obs.turnsUsed >= 8 || obs.dread >= 65) {
    return 'NEMESIS';
  }
  if (profile.totalActions <= 1 && obs.remainingMs > 420_000) {
    return 'OBSERVER';
  }
  if (obs.discoveredClueIds.length >= 6 || obs.playerScore >= obs.mnemosyneScore + 15) {
    return 'MANIPULATOR';
  }
  return 'COMPETITOR';
}

function getPersonalityBonus(
  action: StrategicAction,
  personality: MnemosynePersonality,
  profile: PlayerBehaviorProfile,
  state: SimState,
  isRoot: boolean
): number {
  const trapsUsed = MAX_EVENTS_PER_SESSION.traps - state.trapsLeft;
  const falseLeadsUsed = MAX_EVENTS_PER_SESSION.falseLeads - state.falseLeadsLeft;
  const challengesUsed = MAX_EVENTS_PER_SESSION.challenges - state.challengesLeft;

  // Apply tactical rotation ONLY at the root decision so deeper lookahead stays unbiased
  const usedPenalty = isRoot
    ? action === 'DEPLOY_TRAP'
      ? trapsUsed * 24
      : action === 'PLANT_FALSE_LEAD'
      ? falseLeadsUsed * 24
      : action === 'TRIGGER_CHALLENGE'
      ? challengesUsed * 24
      : 0
    : 0;

  const remainingEvents = state.trapsLeft + state.falseLeadsLeft + state.challengesLeft;
  const idlePenalty = remainingEvents > 0 ? 12 : 0;

  // Public pace signal: fast players (< 12s between actions) invite stronger clock pressure
  const fastPlayerBonus =
    profile.totalActions >= 2 && profile.avgActionIntervalMs < 12_000 ? 4 : 0;

  let base = 0;
  switch (personality) {
    case 'OBSERVER':
      // Cautious early-game profiler: probes with challenges first, avoids risky traps
      if (action === 'TRIGGER_CHALLENGE') base = 26;
      else if (action === 'PLANT_FALSE_LEAD') base = 10;
      else if (action === 'DEPLOY_TRAP') base = 4;
      else base = 8;
      break;
    case 'COMPETITOR':
      // Balanced mid-game rival: contests points via challenges, follows with traps/leads
      if (action === 'TRIGGER_CHALLENGE') base = 28 + fastPlayerBonus;
      else if (action === 'DEPLOY_TRAP') base = 22;
      else if (action === 'PLANT_FALSE_LEAD') base = 10;
      else base = -idlePenalty;
      break;
    case 'MANIPULATOR':
      // Deception-first strategist when player leads or uncovers many clues
      if (action === 'PLANT_FALSE_LEAD') base = profile.preferredMethod === 'forensics' ? 28 : 24;
      else if (action === 'DEPLOY_TRAP') base = 20;
      else if (action === 'TRIGGER_CHALLENGE') base = 10;
      else base = -idlePenalty;
      break;
    case 'NEMESIS':
      // High-risk endgame hunter: ambushes with traps first to drain the clock
      if (action === 'DEPLOY_TRAP') base = 42 + fastPlayerBonus;
      else if (action === 'TRIGGER_CHALLENGE') base = 26 + fastPlayerBonus;
      else if (action === 'PLANT_FALSE_LEAD') base = 8;
      else base = -idlePenalty - 6;
      break;
  }

  return base - usedPenalty;
}

function getLegalAiActions(state: SimState, allowDeception: boolean): StrategicAction[] {
  const actions: StrategicAction[] = ['WAIT_OBSERVE'];
  if (!allowDeception) return actions;
  if (state.falseLeadsLeft > 0) actions.push('PLANT_FALSE_LEAD');
  if (state.trapsLeft > 0) actions.push('DEPLOY_TRAP');
  if (state.challengesLeft > 0) actions.push('TRIGGER_CHALLENGE');
  return actions;
}

/**
 * Smooth continuous heuristic evaluation with zero cliff discontinuities around 180,000ms.
 * Operates exclusively on blinded simulated score, time, and personality traits.
 */
function evaluateHeuristic(
  state: SimState,
  personality: MnemosynePersonality,
  profile: PlayerBehaviorProfile
): number {
  const scoreDiff = state.aiScore - state.playerScore;
  const clampedRemaining = Math.max(0, Math.min(600_000, state.remainingMs));
  const elapsedFraction = (600_000 - clampedRemaining) / 600_000;

  // Smooth quadratic urgency ramp: 1.00 at 10:00 -> ~1.17 at 3:00 -> 1.35 at 0:00
  const urgency = 1.0 + 0.35 * elapsedFraction * elapsedFraction;
  // Smooth linear time-pressure weight: 1.6 at 10:00 -> 3.2 at 0:00
  const timeWeight = 1.6 + 1.6 * elapsedFraction;
  const timePressureGain = ((600_000 - clampedRemaining) / 10_000) * timeWeight;

  const trapSkillPenalty =
    profile.trapsEncountered > 0
      ? (profile.trapsDiscovered / profile.trapsEncountered) * 6
      : 0;
  const personalityWeight =
    personality === 'NEMESIS'
      ? 1.25
      : personality === 'MANIPULATOR'
      ? 1.15
      : personality === 'OBSERVER'
      ? 0.9
      : 1.05;

  return (
    scoreDiff * 1.4 * urgency +
    timePressureGain +
    state.deceptionMomentum * personalityWeight -
    trapSkillPenalty
  );
}

function applyPlayerReply(
  base: SimState,
  action: StrategicAction,
  outcome: 'player_counters' | 'player_slips'
): SimState {
  const next: SimState = { ...base };
  if (action === 'WAIT_OBSERVE') {
    if (outcome === 'player_counters') {
      next.playerScore += 5;
      next.remainingMs = Math.max(0, next.remainingMs - 10_000);
    } else {
      next.remainingMs = Math.max(0, next.remainingMs - 15_000);
    }
    return next;
  }

  if (action === 'PLANT_FALSE_LEAD') {
    if (outcome === 'player_counters') {
      next.aiScore = Math.max(0, next.aiScore - 10);
      next.deceptionMomentum -= 2;
    } else {
      next.playerScore = Math.max(0, next.playerScore - 10);
      next.aiScore += 15;
      next.deceptionMomentum += 5;
    }
    return next;
  }

  if (action === 'DEPLOY_TRAP') {
    if (outcome === 'player_counters') {
      next.playerScore += 20;
      next.aiScore = Math.max(0, next.aiScore - 10);
      next.deceptionMomentum -= 4;
    } else {
      next.aiScore += 15;
      next.remainingMs = Math.max(0, next.remainingMs - 10_000);
      next.deceptionMomentum += 6;
    }
    return next;
  }

  // TRIGGER_CHALLENGE
  if (outcome === 'player_counters') {
    next.playerScore += 15;
    next.deceptionMomentum -= 1;
  } else {
    next.aiScore += 5;
    next.remainingMs = Math.max(0, next.remainingMs - 15_000);
    next.deceptionMomentum += 4;
  }
  return next;
}

export function estimateSlipRate(profile: PlayerBehaviorProfile): number {
  const playerExposureCount =
    profile.trapsDiscovered + profile.falseLeadsExposed + profile.challengesSolved;
  const playerSlipCount =
    profile.trapsTriggered + profile.falseLeadsAccepted + profile.challengesFailed;
  const observedSlipRate =
    playerExposureCount + playerSlipCount > 0
      ? (playerSlipCount + 1) / (playerExposureCount + playerSlipCount + 2)
      : 0.5;
  return Math.max(0.25, Math.min(0.75, observedSlipRate));
}

/**
 * Bounded depth-3 Expectimax strategic planner operating exclusively on
 * Mnémosyne's blinded observation view and opponent behavior profile.
 *
 * Unlike ordinary MIN-node Alpha-Beta, weighted expectation (chance) nodes
 * cannot be soundly pruned with a single-branch cutoff. Here we evaluate
 * exact expectations and only skip strictly zero-weight branches (slipRate 0 or 1).
 */
export function planMnemosyneAction(params: {
  obs: MnemosyneObservationView;
  profile: PlayerBehaviorProfile;
  eventCounts: { traps: number; falseLeads: number; challenges: number };
  allowDeception: boolean;
  /** Optional override (clamped [0, 1]) for deterministic testing */
  slipRateOverride?: number;
  /** Force explicit evaluation of zero-weight branches (used in correctness comparison tests) */
  disableZeroWeightPruning?: boolean;
  /** Optional explicit personality override for controlled differentiation tests */
  personalityOverride?: MnemosynePersonality;
}): PlannerResult {
  const { obs, profile, eventCounts, allowDeception } = params;
  const personality = params.personalityOverride ?? selectPersonality(obs, profile);

  const rawSlipRate =
    typeof params.slipRateOverride === 'number' && Number.isFinite(params.slipRateOverride)
      ? Math.max(0, Math.min(1, params.slipRateOverride))
      : estimateSlipRate(profile);

  if (obs.resolved || obs.expired || !allowDeception) {
    return {
      action: 'WAIT_OBSERVE',
      personality,
      score: 0,
      nodesEvaluated: 1,
      usedFallback: false,
      slipRateUsed: rawSlipRate,
    };
  }

  const rootState: SimState = {
    playerScore: obs.playerScore,
    aiScore: obs.mnemosyneScore,
    remainingMs: obs.remainingMs,
    trapsLeft: Math.max(0, MAX_EVENTS_PER_SESSION.traps - eventCounts.traps),
    falseLeadsLeft: Math.max(0, MAX_EVENTS_PER_SESSION.falseLeads - eventCounts.falseLeads),
    challengesLeft: Math.max(0, MAX_EVENTS_PER_SESSION.challenges - eventCounts.challenges),
    deceptionMomentum: 0,
  };

  const legalRoot = getLegalAiActions(rootState, allowDeception);
  if (legalRoot.length <= 1) {
    return {
      action: 'WAIT_OBSERVE',
      personality,
      score: 0,
      nodesEvaluated: 1,
      usedFallback: false,
      slipRateUsed: rawSlipRate,
    };
  }

  let nodesEvaluated = 0;
  let hitBudget = false;
  const skipZeroWeight = !params.disableZeroWeightPruning;

  function expectimax(
    state: SimState,
    depth: number,
    maximizingAi: boolean,
    pendingAction: StrategicAction | null
  ): number {
    nodesEvaluated += 1;
    if (nodesEvaluated >= MAX_NODES) {
      hitBudget = true;
      return evaluateHeuristic(state, personality, profile);
    }
    if (depth === 0 || state.remainingMs <= 0) {
      return evaluateHeuristic(state, personality, profile);
    }

    if (maximizingAi) {
      let best = -Infinity;
      const actions = getLegalAiActions(state, true);
      for (const action of actions) {
        const next: SimState = { ...state };
        if (action === 'PLANT_FALSE_LEAD') next.falseLeadsLeft -= 1;
        if (action === 'DEPLOY_TRAP') next.trapsLeft -= 1;
        if (action === 'TRIGGER_CHALLENGE') next.challengesLeft -= 1;

        const val =
          expectimax(next, depth - 1, false, action) +
          getPersonalityBonus(action, personality, profile, state, false) * 0.35;

        if (val > best) best = val;
      }
      return best;
    }

    // Exact chance / weighted expectation node (no unsound MIN-node alpha-beta cutoffs)
    const chosen = pendingAction ?? 'WAIT_OBSERVE';
    const counterWeight = 1 - rawSlipRate;
    const slipWeight = rawSlipRate;

    let counterVal = 0;
    if (!skipZeroWeight || counterWeight > 0) {
      const counterState = applyPlayerReply(state, chosen, 'player_counters');
      counterVal = expectimax(counterState, depth - 1, true, null);
    }

    let slipVal = 0;
    if (!skipZeroWeight || slipWeight > 0) {
      const slipState = applyPlayerReply(state, chosen, 'player_slips');
      slipVal = expectimax(slipState, depth - 1, true, null);
    }

    return counterWeight * counterVal + slipWeight * slipVal;
  }

  let bestAction: StrategicAction = legalRoot[0];
  let bestScore = -Infinity;

  try {
    for (const action of legalRoot) {
      const next: SimState = { ...rootState };
      if (action === 'PLANT_FALSE_LEAD') next.falseLeadsLeft -= 1;
      if (action === 'DEPLOY_TRAP') next.trapsLeft -= 1;
      if (action === 'TRIGGER_CHALLENGE') next.challengesLeft -= 1;

      const value =
        expectimax(next, MAX_DEPTH - 1, false, action) +
        getPersonalityBonus(action, personality, profile, rootState, true);

      if (value > bestScore) {
        bestScore = value;
        bestAction = action;
      }
    }

    return {
      action: bestAction,
      personality,
      score: Number(bestScore.toFixed(2)),
      nodesEvaluated,
      usedFallback: hitBudget,
      slipRateUsed: rawSlipRate,
    };
  } catch {
    return {
      action: 'WAIT_OBSERVE',
      personality,
      score: 0,
      nodesEvaluated,
      usedFallback: true,
      slipRateUsed: rawSlipRate,
    };
  }
}
