export type SuspectId = 'adam' | 'sarah' | 'youssef' | 'lina' | 'daniel';

export type RoomId = 'library' | 'kitchen' | 'bedroom' | 'garden' | 'living_room';

export type ClueCategory =
  | 'fingerprints'
  | 'threatening_letter'
  | 'suspicious_glass'
  | 'broken_watch'
  | 'footprints'
  | 'unknown_key'
  | 'torn_photograph'
  | 'secret_document';

export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

export type ScoreActor = 'player' | 'mnemosyne';

export type MnemosynePersonality = 'OBSERVER' | 'MANIPULATOR' | 'COMPETITOR' | 'NEMESIS';
export type MnemosyneEventKind = 'trap' | 'false_lead' | 'challenge';

export interface PublicMnemosyneEvent {
  id: string;
  kind: MnemosyneEventKind;
  personality: MnemosynePersonality;
  title: string;
  prompt: string;
  detectionHint: string;
  options: Array<{ id: string; label: string }>;
}

export interface MnemosyneEventOutcome {
  eventId: string;
  kind: MnemosyneEventKind;
  succeeded: boolean;
  message: string;
  timePenaltySeconds: number;
  scoreEvents: ScoreEventItem[];
}

export interface MnemosynePublicState {
  personality: MnemosynePersonality;
  activeEvent: PublicMnemosyneEvent | null;
  eventsResolved: number;
  trapsCount: number;
  falseLeadsCount: number;
  challengesCount: number;
}

export interface ScoreEventItem {
  eventId: string;
  actor: ScoreActor;
  code: string;
  label: string;
  requestedDelta: number;
  appliedDelta: number;
  resultingScore: number;
  timestampMs: number;
}

export interface ScoreState {
  playerScore: number;
  mnemosyneScore: number;
  leader: 'player' | 'mnemosyne' | 'tie';
  history: ScoreEventItem[];
  recentEvents: ScoreEventItem[];
}

export interface TimerState {
  durationMs: number;
  elapsedMs: number;
  remainingMs: number;
  paused: boolean;
  expired: boolean;
  formattedRemaining: string;
  formattedElapsed: string;
  serverNowMs: number;
}

export interface VictoryConditions {
  correctCulprit: boolean;
  beforeTimeout: boolean;
  higherScore: boolean;
}

export interface PublicSuspect {
  id: SuspectId;
  name: string;
  role: string;
  age: number;
  wardNote: string;
  publicAlibi: string;
  suggestedPrompts: string[];
}

export interface EvidenceItem {
  id: string;
  code: string;
  category: ClueCategory;
  title: string;
  roomId: RoomId;
  room: string;
  description: string;
  isHidden?: boolean;
  analyzed?: boolean;
}

export interface SuspectMetrics {
  suspicion: number;
  stress: number;
  demeanor: string;
  questionsAsked: number;
}

export interface TranscriptEntry {
  id: string;
  speaker: 'detective' | 'suspect';
  text: string;
  presentedEvidenceTitle?: string;
  demeanor?: string;
  clueUnlockedTitle?: string;
  timestampLabel: string;
}

export interface PublicCaseSummary {
  id: string;
  caseNumber: string;
  title: string;
  location: string;
  year: number;
  summary: string;
}

export interface PublicCase {
  id: string;
  caseNumber: string;
  title: string;
  location: string;
  year: number;
  briefing: string;
  victimName: string;
  incidentTime: string;
  maxTurns: number;
  rooms: Array<{ id: RoomId; label: string }>;
  suspects: PublicSuspect[];
}

export interface GameSessionSnapshot {
  sessionId: string;
  caseData: PublicCase;
  turnsUsed: number;
  maxTurns: number;
  currentTimeLabel: string;
  dread: number;
  evidence: EvidenceItem[];
  analyzedClueIds: string[];
  totalCluesCount: number;
  metrics: Record<SuspectId, SuspectMetrics>;
  transcripts: Record<SuspectId, TranscriptEntry[]>;
  timer: TimerState;
  scoring: ScoreState;
  mnemosyne: MnemosynePublicState;
  resolved: boolean;
  timedOut: boolean;
}

/**
 * Strictly blinded state projection intended for Mnémosyne's strategic layer.
 * Contains zero hidden solution fields, culprit identity, undiscovered clues, or clue-to-culprit links.
 */
export interface MnemosyneObservationView {
  sessionId: string;
  caseId: string;
  turnsUsed: number;
  maxTurns: number;
  remainingMs: number;
  expired: boolean;
  playerScore: number;
  mnemosyneScore: number;
  dread: number;
  discoveredClueIds: string[];
  discoveredClueCategories: ClueCategory[];
  discoveredRooms: RoomId[];
  suspectStats: Record<
    SuspectId,
    {
      stress: number;
      suspicion: number;
      questionsAsked: number;
    }
  >;
  resolved: boolean;
}

export interface ForensicAnalysis {
  summary: string;
  inconsistencies: string[];
  recommendedLead: string;
}

export interface AccusationResult {
  won: boolean;
  winner: 'player' | 'mnemosyne';
  timedOut: boolean;
  accusedId: SuspectId | null;
  culpritId: SuspectId;
  culpritName: string;
  verdictTitle: string;
  epilogue: string;
  motive: string;
  fatalContradiction: string;
  trueChronology: string;
  score: number;
  playerScore: number;
  mnemosyneScore: number;
  totalTimeUsed: string;
  victoryConditions: VictoryConditions;
  cluesFound: number;
  totalClues: number;
}
