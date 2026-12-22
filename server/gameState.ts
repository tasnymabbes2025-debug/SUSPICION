import crypto from 'node:crypto';
import { CANONICAL_SUSPECT_IDS } from './cases.ts';
import {
  generateValidatedCase,
  toPublicCase,
  toPublicEvidence,
  type CaseRecord,
} from './caseGenerator.ts';
import { evaluateVictory, ScoreManager } from './scoring.ts';
import { GAME_DURATION_MS, GameTimer } from './timer.ts';
import { MnemosyneMemory } from './mnemosyneMemory.ts';
import { toPublicMnemosyneEvent, type InternalMnemosyneEvent } from './mnemosyne.ts';
import type {
  AccusationResult,
  GameSessionSnapshot,
  MnemosyneObservationView,
  MnemosynePersonality,
  SuspectId,
  SuspectMetrics,
  TranscriptEntry,
} from '../src/types.ts';

export interface ServerSession {
  readonly id: string;
  readonly caseRecord: CaseRecord;
  readonly timer: GameTimer;
  readonly scoring: ScoreManager;
  readonly mnemosyneMemory: MnemosyneMemory;
  mnemosynePersonality: MnemosynePersonality;
  activeMnemosyneEvent: InternalMnemosyneEvent | null;
  mnemosyneEventsResolved: number;
  turnsUsed: number;
  dread: number;
  discoveredClueIds: string[];
  analyzedClueIds: string[];
  metrics: Record<SuspectId, SuspectMetrics>;
  transcripts: Record<SuspectId, TranscriptEntry[]>;
  resolved: boolean;
  timedOut: boolean;
  finalResult: AccusationResult | null;
}

export const MAX_SESSIONS = 100;
const sessions = new Map<string, ServerSession>();

export function evictOldestSessionIfNeeded(
  maxSessions: number = MAX_SESSIONS,
  nowMs: number = Date.now()
): string | null {
  if (sessions.size <= maxSessions) return null;

  // Prefer evicting oldest resolved or wall-clock-expired session first
  for (const [key, candidate] of sessions.entries()) {
    if (candidate.resolved || candidate.timer.isExpired(nowMs)) {
      sessions.delete(key);
      return key;
    }
  }

  // Fallback: only if every stored session is still active
  const oldestKey = sessions.keys().next().value ?? null;
  if (oldestKey) sessions.delete(oldestKey);
  return oldestKey;
}

export function getTimeLabel(turnsUsed: number): string {
  const totalMinutes = turnsUsed * 30;
  const hour24 = Math.floor(totalMinutes / 60) % 24;
  const mins = totalMinutes % 60;
  const displayHour = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  return `${displayHour}:${mins === 0 ? '00' : String(mins).padStart(2, '0')} ${suffix}`;
}

export function createSession(options?: {
  seed?: string;
  forcedCulpritId?: SuspectId;
  durationMs?: number;
  nowMs?: number;
}): ServerSession {
  const caseRecord = generateValidatedCase({
    seed: options?.seed,
    forcedCulpritId: options?.forcedCulpritId,
  });

  const initialClueIds = caseRecord.clues
    .filter((c) => !c.isHidden)
    .map((c) => c.id);

  const metrics: Record<SuspectId, SuspectMetrics> = {
    adam: { suspicion: 20, stress: 16, demeanor: 'Composed', questionsAsked: 0 },
    sarah: { suspicion: 18, stress: 18, demeanor: 'Clinical', questionsAsked: 0 },
    youssef: { suspicion: 20, stress: 24, demeanor: 'Guarded', questionsAsked: 0 },
    lina: { suspicion: 18, stress: 14, demeanor: 'Watchful', questionsAsked: 0 },
    daniel: { suspicion: 22, stress: 28, demeanor: 'Restless', questionsAsked: 0 },
  };

  const transcripts: Record<SuspectId, TranscriptEntry[]> = {
    adam: [],
    sarah: [],
    youssef: [],
    lina: [],
    daniel: [],
  };

  const session: ServerSession = {
    id: crypto.randomUUID(),
    caseRecord,
    timer: new GameTimer(options?.durationMs ?? GAME_DURATION_MS, options?.nowMs ?? Date.now()),
    scoring: new ScoreManager(),
    mnemosyneMemory: new MnemosyneMemory(),
    mnemosynePersonality: 'OBSERVER',
    activeMnemosyneEvent: null,
    mnemosyneEventsResolved: 0,
    turnsUsed: 0,
    dread: 14,
    discoveredClueIds: initialClueIds,
    analyzedClueIds: [],
    metrics,
    transcripts,
    resolved: false,
    timedOut: false,
    finalResult: null,
  };

  sessions.set(session.id, session);
  evictOldestSessionIfNeeded(MAX_SESSIONS, options?.nowMs ?? Date.now());

  return session;
}

export function getSession(sessionId: string): ServerSession | undefined {
  return sessions.get(sessionId);
}

export function getDiscoveredClues(session: ServerSession) {
  const allowed = new Set(session.discoveredClueIds);
  return session.caseRecord.clues.filter((c) => allowed.has(c.id));
}

export function isValidSuspectId(id: string): id is SuspectId {
  return CANONICAL_SUSPECT_IDS.includes(id as SuspectId);
}

/**
 * Checks authoritative timer expiration and automatically resolves the game
 * as a Mnémosyne timeout defeat if the 10:00 limit has elapsed.
 */
export function enforceExpiration(session: ServerSession, nowMs: number = Date.now()): boolean {
  if (session.resolved) return session.timedOut;
  if (!session.timer.isExpired(nowMs)) return false;

  session.timer.stop(nowMs);
  session.timedOut = true;
  session.resolved = true;
  session.activeMnemosyneEvent = null;

  const culpritId = session.caseRecord.solution.culpritId;
  const culprit = session.caseRecord.suspects.find((s) => s.id === culpritId)!;
  const cluesFound = getDiscoveredClues(session).filter((e) => e.isHidden).length;
  const totalClues = session.caseRecord.clues.filter((e) => e.isHidden).length;

  const victory = evaluateVictory({
    correctCulprit: false,
    beforeTimeout: false,
    playerScore: session.scoring.getPlayerScore(),
    mnemosyneScore: session.scoring.getMnemosyneScore(),
  });

  const timerSnap = session.timer.snapshot(nowMs);
  session.finalResult = {
    won: victory.won,
    winner: victory.winner,
    timedOut: true,
    accusedId: null,
    culpritId,
    culpritName: culprit.name,
    verdictTitle: 'Time Ran Out at Montclair',
    epilogue:
      'The ten-minute window closed before an arrest warrant was signed. Dawn cracked across the storm-wet courtyard as the manor doors unlatched—and the murderer walked out beside the others while Mnémosyne claimed the case.',
    motive: session.caseRecord.solution.motive,
    fatalContradiction: session.caseRecord.solution.fatalContradiction,
    trueChronology: session.caseRecord.solution.trueChronology,
    score: victory.playerScore,
    playerScore: victory.playerScore,
    mnemosyneScore: victory.mnemosyneScore,
    totalTimeUsed: timerSnap.formattedElapsed,
    victoryConditions: victory.conditions,
    cluesFound,
    totalClues,
  };

  return true;
}

/**
 * Safe client snapshot — never exposes culpritId, hidden motives,
 * trueChronology, suspect secrets, undiscovered clues, or clue-to-culprit mappings.
 */
export function toPublicSnapshot(session: ServerSession, nowMs: number = Date.now()): GameSessionSnapshot {
  const analyzedSet = new Set(session.analyzedClueIds);
  const eventCounts = session.mnemosyneMemory.getCounts();
  return {
    sessionId: session.id,
    caseData: toPublicCase(session.caseRecord),
    turnsUsed: session.turnsUsed,
    maxTurns: session.caseRecord.maxTurns,
    currentTimeLabel: getTimeLabel(session.turnsUsed),
    dread: session.dread,
    evidence: getDiscoveredClues(session).map((c) => ({
      ...toPublicEvidence(c),
      analyzed: analyzedSet.has(c.id),
    })),
    analyzedClueIds: [...session.analyzedClueIds],
    totalCluesCount: session.caseRecord.clues.length,
    metrics: session.metrics,
    transcripts: session.transcripts,
    timer: session.timer.snapshot(nowMs),
    scoring: session.scoring.snapshot(),
    mnemosyne: {
      personality: session.mnemosynePersonality,
      activeEvent: toPublicMnemosyneEvent(session.activeMnemosyneEvent),
      eventsResolved: session.mnemosyneEventsResolved,
      trapsCount: eventCounts.traps,
      falseLeadsCount: eventCounts.falseLeads,
      challengesCount: eventCounts.challenges,
    },
    resolved: session.resolved,
    timedOut: session.timedOut,
  };
}

/**
 * Strictly blinded strategic view for Mnémosyne (Phase 3 ready).
 * Excludes culpritId, solution, trueChronology, suspectSecrets, undiscovered clues, and clue links.
 */
export function toMnemosyneObservationView(session: ServerSession, nowMs: number = Date.now()): MnemosyneObservationView {
  const discovered = getDiscoveredClues(session);
  const discoveredRooms = Array.from(new Set(discovered.map((c) => c.roomId)));
  const timerSnap = session.timer.snapshot(nowMs);

  return Object.freeze({
    sessionId: session.id,
    caseId: session.caseRecord.id,
    turnsUsed: session.turnsUsed,
    maxTurns: session.caseRecord.maxTurns,
    remainingMs: timerSnap.remainingMs,
    expired: timerSnap.expired,
    playerScore: session.scoring.getPlayerScore(),
    mnemosyneScore: session.scoring.getMnemosyneScore(),
    dread: session.dread,
    discoveredClueIds: Object.freeze(discovered.map((c) => c.id)) as unknown as string[],
    discoveredClueCategories: Object.freeze(discovered.map((c) => c.category)) as unknown as MnemosyneObservationView['discoveredClueCategories'],
    discoveredRooms: Object.freeze(discoveredRooms) as unknown as MnemosyneObservationView['discoveredRooms'],
    suspectStats: Object.freeze({
      adam: Object.freeze({
        stress: session.metrics.adam.stress,
        suspicion: session.metrics.adam.suspicion,
        questionsAsked: session.metrics.adam.questionsAsked,
      }),
      sarah: Object.freeze({
        stress: session.metrics.sarah.stress,
        suspicion: session.metrics.sarah.suspicion,
        questionsAsked: session.metrics.sarah.questionsAsked,
      }),
      youssef: Object.freeze({
        stress: session.metrics.youssef.stress,
        suspicion: session.metrics.youssef.suspicion,
        questionsAsked: session.metrics.youssef.questionsAsked,
      }),
      lina: Object.freeze({
        stress: session.metrics.lina.stress,
        suspicion: session.metrics.lina.suspicion,
        questionsAsked: session.metrics.lina.questionsAsked,
      }),
      daniel: Object.freeze({
        stress: session.metrics.daniel.stress,
        suspicion: session.metrics.daniel.suspicion,
        questionsAsked: session.metrics.daniel.questionsAsked,
      }),
    }),
    resolved: session.resolved,
  });
}
