import crypto from 'node:crypto';
import { MnemosyneMemory } from './mnemosyneMemory.ts';
import { planMnemosyneAction } from './mnemosynePlanner.ts';
import type { ScoreManager } from './scoring.ts';
import type { GameTimer } from './timer.ts';
import type {
  MnemosyneEventKind,
  MnemosyneEventOutcome,
  MnemosyneObservationView,
  MnemosynePersonality,
  PublicMnemosyneEvent,
  ScoreEventItem,
} from '../src/types.ts';

export interface InternalMnemosyneEvent {
  readonly id: string;
  readonly templateId: string;
  readonly kind: MnemosyneEventKind;
  readonly personality: MnemosynePersonality;
  readonly title: string;
  readonly prompt: string;
  readonly detectionHint: string;
  readonly options: ReadonlyArray<{ id: string; label: string }>;
  /** Server-only answer key: stripped before sending to client */
  readonly correctOptionId: string;
  readonly successMessage: string;
  readonly failMessage: string;
  readonly timePenaltyOnFailMs: number;
  readonly createdAtMs: number;
}

interface EventTemplate {
  id: string;
  kind: MnemosyneEventKind;
  title: string;
  prompt: string;
  detectionHint: string;
  options: Array<{ id: string; label: string }>;
  correctOptionId: string;
  successMessage: string;
  failMessage: string;
  timePenaltyOnFailMs: number;
}

/**
 * Curated canonical Montclair Manor traps, false leads, and logical challenges.
 * Every template is 100% blind to the hidden murderer and never alters authentic evidence.
 */
const TRAP_TEMPLATES: readonly EventTemplate[] = Object.freeze([
  {
    id: 'trap-locked-clock',
    kind: 'trap',
    title: 'The Second Clock Rumor',
    prompt:
      'A folded note slips beneath the parlor door claiming the Bedroom watch stopped a full hour before the storm—urging you to discard all earlier alibis immediately.',
    detectionHint:
      'Compare the ink and provenance against your verified exhibits before revising established timelines.',
    options: [
      { id: 'accept', label: 'Set aside earlier alibis and follow the new timestamp' },
      { id: 'expose', label: 'Dismiss the note and rely on the recorded Bedroom watch' },
    ],
    correctOptionId: 'expose',
    successMessage: 'Good call. The note was forged—the real Bedroom watch remains intact on your board.',
    failMessage: 'You stepped into a trap and burned precious time chasing a forged timeline.',
    timePenaltyOnFailMs: 10_000,
  },
  {
    id: 'trap-witness-swap',
    kind: 'trap',
    title: 'Whispered Testimony Swap',
    prompt:
      'An unsigned suggestion proposes combining two suspects’ hallway statements into one dossier entry to save a question.',
    detectionHint:
      'Witness accounts must remain individually attributed so timeline discrepancies can be checked accurately.',
    options: [
      { id: 'merge', label: 'Combine the two accounts into a single timeline entry' },
      { id: 'expose', label: 'Keep each witness account separate and unaltered' },
    ],
    correctOptionId: 'expose',
    successMessage: 'Good call. Every witness statement remains cleanly separated.',
    failMessage: 'You fell for a trap, scrambling your lead and losing 10 seconds.',
    timePenaltyOnFailMs: 10_000,
  },
]);

const FALSE_LEAD_TEMPLATES: readonly EventTemplate[] = Object.freeze([
  {
    id: 'lead-phantom-intruder',
    kind: 'false_lead',
    title: 'Unverified Gate Report',
    prompt:
      'An unattributed report claims an outside burglar vaulted the north hedge—arguing that no manor occupant could be responsible.',
    detectionHint:
      'Verify whether any documented exhibit places an outsider inside Montclair Manor during the locked midnight storm.',
    options: [
      { id: 'accept', label: 'Prioritize tracing an outside intruder past the north hedge' },
      { id: 'expose', label: 'Keep the inquiry focused on the five manor occupants' },
    ],
    correctOptionId: 'expose',
    successMessage: 'False lead rejected. The investigation stays focused inside Montclair Manor.',
    failMessage: 'You pursued a false lead, handing Mnémosyne the momentum.',
    timePenaltyOnFailMs: 0,
  },
  {
    id: 'lead-kitchen-clean',
    kind: 'false_lead',
    title: 'Claim of a Spotless Kitchen',
    prompt:
      'A pencilled memo insists the Kitchen was completely locked and scrubbed spotless before dinner, making anything inside irrelevant.',
    detectionHint:
      'Cross-check your Evidence Board before dismissing any room from the case record.',
    options: [
      { id: 'accept', label: 'Exclude the Kitchen from further examination' },
      { id: 'expose', label: 'Retain the Kitchen exhibit in the active investigation' },
    ],
    correctOptionId: 'expose',
    successMessage: 'False lead rejected. The Kitchen exhibit remains intact.',
    failMessage: 'You followed a false lead while Mnémosyne gained ground.',
    timePenaltyOnFailMs: 0,
  },
]);

const CHALLENGE_TEMPLATES: readonly EventTemplate[] = Object.freeze([
  {
    id: 'challenge-room-mapping',
    kind: 'challenge',
    title: 'Forensic Cross-Check',
    prompt:
      'Mnémosyne freezes the ledger for one sharp deduction check: Which Montclair Manor room contains BOTH the footprints and the unknown key?',
    detectionHint:
      'Recall the canonical five-room layout of Montclair Manor—only outdoor terrain keeps mud tracks and dropped gate hardware.',
    options: [
      { id: 'library', label: 'Library' },
      { id: 'garden', label: 'Garden' },
      { id: 'living_room', label: 'Living Room' },
    ],
    correctOptionId: 'garden',
    successMessage: 'Challenge solved. Both the Footprints and Unknown Key belong to the Garden.',
    failMessage: 'Incorrect deduction. Mnémosyne claims +5 points and 15 seconds slip away.',
    timePenaltyOnFailMs: 15_000,
  },
  {
    id: 'challenge-living-room-pair',
    kind: 'challenge',
    title: 'Archive Verification',
    prompt:
      'Before the storm surges again, verify the pairing: Which two physical clues originate inside the Living Room?',
    detectionHint:
      'Separate the Library desk items from the parlor archive pieces found near the hearth and rug.',
    options: [
      { id: 'pair_lib', label: 'Fingerprints and Threatening Letter' },
      { id: 'pair_lr', label: 'Torn Photograph and Secret Document' },
      { id: 'pair_kb', label: 'Suspicious Glass and Broken Watch' },
    ],
    correctOptionId: 'pair_lr',
    successMessage: 'Challenge solved. You confirmed the Living Room evidence pairing.',
    failMessage: 'Wrong pairing. Mnémosyne takes +5 points and you lose 15 seconds.',
    timePenaltyOnFailMs: 15_000,
  },
]);

const EVENT_COOLDOWN_MS = 22_000;
const MIN_ACTIONS_BETWEEN_EVENTS = 1;

export function toPublicMnemosyneEvent(event: InternalMnemosyneEvent | null): PublicMnemosyneEvent | null {
  if (!event) return null;
  return {
    id: event.id,
    kind: event.kind,
    personality: event.personality,
    title: event.title,
    prompt: event.prompt,
    detectionHint: event.detectionHint,
    options: event.options.map((o) => ({ id: o.id, label: o.label })),
  };
}

function pickUnusedTemplate(
  kind: MnemosyneEventKind,
  memory: MnemosyneMemory
): EventTemplate | null {
  const pool =
    kind === 'trap'
      ? TRAP_TEMPLATES
      : kind === 'false_lead'
      ? FALSE_LEAD_TEMPLATES
      : CHALLENGE_TEMPLATES;
  const unused = pool.filter((tpl) => !memory.hasUsedTemplate(tpl.id));
  return unused.length > 0 ? unused[0] : null;
}

/**
 * Autonomous decision step operating EXCLUSIVELY on the blinded MnemosyneObservationView.
 * Never reads or accepts CaseRecord, culpritId, solution, or undiscovered clues.
 */
export function maybeDispatchMnemosyneEvent(params: {
  obs: MnemosyneObservationView;
  memory: MnemosyneMemory;
  hasActiveEvent: boolean;
  nowMs?: number;
  ignoreCooldownForTest?: boolean;
}): { event: InternalMnemosyneEvent | null; personality: MnemosynePersonality; plannerScore: number } {
  const nowMs = params.nowMs ?? Date.now();
  const profile = params.memory.getProfile();
  const counts = params.memory.getCounts();

  const cooldownElapsed =
    params.ignoreCooldownForTest ||
    params.memory.getLastEventTimestampMs() === 0 ||
    nowMs - params.memory.getLastEventTimestampMs() >= EVENT_COOLDOWN_MS;
  const enoughActions =
    params.ignoreCooldownForTest ||
    params.memory.getActionsSinceLastEvent() >= MIN_ACTIONS_BETWEEN_EVENTS;

  const allowDeception =
    !params.hasActiveEvent &&
    !params.obs.resolved &&
    !params.obs.expired &&
    cooldownElapsed &&
    enoughActions;

  const plan = planMnemosyneAction({
    obs: params.obs,
    profile,
    eventCounts: counts,
    allowDeception,
  });

  if (plan.action === 'WAIT_OBSERVE') {
    return { event: null, personality: plan.personality, plannerScore: plan.score };
  }

  const kind: MnemosyneEventKind =
    plan.action === 'DEPLOY_TRAP'
      ? 'trap'
      : plan.action === 'PLANT_FALSE_LEAD'
      ? 'false_lead'
      : 'challenge';

  const template = pickUnusedTemplate(kind, params.memory);
  if (!template) {
    return { event: null, personality: plan.personality, plannerScore: plan.score };
  }

  const event: InternalMnemosyneEvent = Object.freeze({
    id: `mne-${crypto.randomUUID()}`,
    templateId: template.id,
    kind: template.kind,
    personality: plan.personality,
    title: template.title,
    prompt: template.prompt,
    detectionHint: template.detectionHint,
    options: Object.freeze(template.options.map((o) => Object.freeze({ ...o }))),
    correctOptionId: template.correctOptionId,
    successMessage: template.successMessage,
    failMessage: template.failMessage,
    timePenaltyOnFailMs: template.timePenaltyOnFailMs,
    createdAtMs: nowMs,
  });

  params.memory.recordEventDispatched({
    eventId: event.id,
    templateId: template.id,
    kind: event.kind,
    actionName: plan.action,
    personality: plan.personality,
    plannerScore: plan.score,
    nodesEvaluated: plan.nodesEvaluated,
    nowMs,
  });

  return { event, personality: plan.personality, plannerScore: plan.score };
}

/**
 * Authoritatively resolves a player's response to an active Mnémosyne event
 * using the centralized ScoreManager and GameTimer.
 */
export function resolveMnemosyneEvent(params: {
  event: InternalMnemosyneEvent;
  optionId: string;
  memory: MnemosyneMemory;
  scoring: ScoreManager;
  timer: GameTimer;
  nowMs?: number;
}): { outcome: MnemosyneEventOutcome; scoreEvents: ScoreEventItem[] } | { error: string; status: number } {
  const { event, optionId, memory, scoring, timer } = params;
  const nowMs = params.nowMs ?? Date.now();

  const validOption = event.options.some((o) => o.id === optionId);
  if (!validOption) {
    return { error: 'Invalid response option selected.', status: 400 };
  }
  if (!memory.markEventResolved(event.id)) {
    return { error: 'This event has already been resolved.', status: 400 };
  }

  const succeeded = optionId === event.correctOptionId;
  const scoreEvents: ScoreEventItem[] = [];

  if (event.kind === 'trap') {
    if (succeeded) {
      const p = scoring.apply('DISCOVER_AI_TRAP', `trap-discover:${event.id}`, nowMs);
      const m = scoring.apply('TRAP_DISCOVERED', `trap-exposed-ai:${event.id}`, nowMs);
      if (p.event) scoreEvents.push(p.event);
      if (m.event) scoreEvents.push(m.event);
      memory.recordPlayerAction('trap_discovered', nowMs);
    } else {
      const m = scoring.apply('TRAP_PLAYER', `trap-success-ai:${event.id}`, nowMs);
      if (m.event) scoreEvents.push(m.event);
      if (event.timePenaltyOnFailMs > 0) {
        timer.applyTimeCost(event.timePenaltyOnFailMs, nowMs);
      }
      memory.recordPlayerAction('trap_triggered', nowMs);
    }
  } else if (event.kind === 'false_lead') {
    if (succeeded) {
      const m = scoring.apply('FALSE_LEAD_EXPOSED', `false-lead-exposed:${event.id}`, nowMs);
      if (m.event) scoreEvents.push(m.event);
      memory.recordPlayerAction('false_lead_exposed', nowMs);
    } else {
      const p = scoring.apply('ACCEPT_FALSE_LEAD', `false-lead-accept-p:${event.id}`, nowMs);
      const m = scoring.apply('MISLEAD_PLAYER', `false-lead-mislead-ai:${event.id}`, nowMs);
      if (p.event) scoreEvents.push(p.event);
      if (m.event) scoreEvents.push(m.event);
      memory.recordPlayerAction('false_lead_accepted', nowMs);
    }
  } else {
    // challenge
    if (succeeded) {
      const p = scoring.apply('SOLVE_CHALLENGE', `challenge-solve:${event.id}`, nowMs);
      if (p.event) scoreEvents.push(p.event);
      memory.recordPlayerAction('challenge_solved', nowMs);
    } else {
      const m = scoring.apply('FAILED_CHALLENGE_TIME_LOSS', `challenge-fail-ai:${event.id}`, nowMs);
      if (m.event) scoreEvents.push(m.event);
      if (event.timePenaltyOnFailMs > 0) {
        timer.applyTimeCost(event.timePenaltyOnFailMs, nowMs);
      }
      memory.recordPlayerAction('challenge_failed', nowMs);
    }
  }

  return {
    outcome: {
      eventId: event.id,
      kind: event.kind,
      succeeded,
      message: succeeded ? event.successMessage : event.failMessage,
      timePenaltySeconds: succeeded ? 0 : Math.floor(event.timePenaltyOnFailMs / 1000),
      scoreEvents,
    },
    scoreEvents,
  };
}
