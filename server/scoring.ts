export type ScoreActor = 'player' | 'mnemosyne';

export type PlayerScoreRule =
  | 'DISCOVER_GENUINE_CLUE'
  | 'ANALYZE_CLUE_CORRECT'
  | 'DETECT_CONTRADICTION'
  | 'DISCOVER_AI_TRAP'
  | 'SOLVE_CHALLENGE'
  | 'CORRECT_FINAL_ACCUSATION'
  | 'ACCEPT_FALSE_LEAD'
  | 'INCORRECT_ACCUSATION';

export type MnemosyneScoreRule =
  | 'MISLEAD_PLAYER'
  | 'TRAP_PLAYER'
  | 'FAILED_CHALLENGE_TIME_LOSS'
  | 'CAUSE_INCORRECT_ACCUSATION'
  | 'TRAP_DISCOVERED'
  | 'FALSE_LEAD_EXPOSED'
  | 'CULPRIT_DISCOVERED';

export type ScoreRuleCode = PlayerScoreRule | MnemosyneScoreRule;

export interface ScoreRuleDefinition {
  actor: ScoreActor;
  points: number;
  label: string;
}

export const SCORE_RULES: Readonly<Record<ScoreRuleCode, ScoreRuleDefinition>> = Object.freeze({
  // Player scoring rules
  DISCOVER_GENUINE_CLUE: { actor: 'player', points: 10, label: 'Genuine clue discovered' },
  ANALYZE_CLUE_CORRECT: { actor: 'player', points: 5, label: 'Clue analyzed accurately' },
  DETECT_CONTRADICTION: { actor: 'player', points: 10, label: 'Contradiction detected' },
  DISCOVER_AI_TRAP: { actor: 'player', points: 20, label: 'AI trap discovered' },
  SOLVE_CHALLENGE: { actor: 'player', points: 15, label: 'Challenge solved' },
  CORRECT_FINAL_ACCUSATION: { actor: 'player', points: 50, label: 'Correct final accusation' },
  ACCEPT_FALSE_LEAD: { actor: 'player', points: -10, label: 'Accepted a false lead' },
  INCORRECT_ACCUSATION: { actor: 'player', points: -20, label: 'Incorrect accusation' },

  // Mnémosyne scoring rules
  MISLEAD_PLAYER: { actor: 'mnemosyne', points: 15, label: 'Player misled' },
  TRAP_PLAYER: { actor: 'mnemosyne', points: 15, label: 'Player trapped' },
  FAILED_CHALLENGE_TIME_LOSS: { actor: 'mnemosyne', points: 5, label: 'Challenge time loss' },
  CAUSE_INCORRECT_ACCUSATION: { actor: 'mnemosyne', points: 20, label: 'Caused incorrect accusation' },
  TRAP_DISCOVERED: { actor: 'mnemosyne', points: -10, label: 'Trap exposed' },
  FALSE_LEAD_EXPOSED: { actor: 'mnemosyne', points: -10, label: 'False lead exposed' },
  CULPRIT_DISCOVERED: { actor: 'mnemosyne', points: -30, label: 'Real culprit discovered' },
});

export interface ScoreEventRecord {
  eventId: string;
  actor: ScoreActor;
  code: ScoreRuleCode;
  label: string;
  requestedDelta: number;
  appliedDelta: number;
  resultingScore: number;
  timestampMs: number;
}

export interface ScoreApplyResult {
  applied: boolean;
  duplicate: boolean;
  event?: ScoreEventRecord;
}

export interface ScoreSnapshot {
  playerScore: number;
  mnemosyneScore: number;
  leader: 'player' | 'mnemosyne' | 'tie';
  history: ScoreEventRecord[];
  recentEvents: ScoreEventRecord[];
}

export interface VictoryEvaluation {
  won: boolean;
  winner: 'player' | 'mnemosyne';
  conditions: {
    correctCulprit: boolean;
    beforeTimeout: boolean;
    higherScore: boolean;
  };
  playerScore: number;
  mnemosyneScore: number;
}

const CONTRADICTION_STOPWORDS = new Set([
  'a', 'about', 'actually', 'after', 'all', 'also', 'an', 'and', 'another', 'any',
  'appeared', 'are', 'around', 'as', 'at', 'be', 'been', 'before', 'being', 'between',
  'both', 'but', 'by', 'claimed', 'claims', 'could', 'denied', 'denies', 'did', 'does',
  'during', 'even', 'for', 'found', 'from', 'had', 'has', 'have', 'he', 'her', 'him',
  'his', 'however', 'in', 'insisted', 'insists', 'into', 'is', 'it', 'its', 'just',
  'made', 'may', 'more', 'most', 'never', 'not', 'of', 'on', 'only', 'or', 'other',
  'our', 'out', 'over', 'room', 'said', 'same', 'says', 'seemed', 'she', 'should',
  'since', 'so', 'some', 'stated', 'states', 'stayed', 'still', 'such', 'testified',
  'than', 'that', 'the', 'their', 'them', 'then', 'there', 'these', 'they', 'this',
  'those', 'through', 'to', 'told', 'too', 'under', 'until', 'very', 'was', 'were',
  'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'will', 'with', 'would',
  'yet', 'you', 'your',
]);

const CONTRADICTION_SYNONYMS: Readonly<Record<string, string>> = Object.freeze({
  whereabouts: 'alibi',
  alibis: 'alibi',
  prints: 'fingerprint',
  print: 'fingerprint',
  fingerprints: 'fingerprint',
  smudge: 'fingerprint',
  smudges: 'fingerprint',
  footprints: 'footprint',
  tracks: 'footprint',
  bootprints: 'footprint',
  shoes: 'shoe',
  timepiece: 'watch',
  pocketwatch: 'watch',
  photo: 'photograph',
  picture: 'photograph',
  photos: 'photograph',
  note: 'letter',
  letters: 'letter',
  notes: 'letter',
  poison: 'sedative',
  drug: 'sedative',
  drugged: 'sedative',
  tonic: 'sedative',
  lied: 'lie',
  lying: 'lie',
  false: 'lie',
  contradicts: 'lie',
  contradiction: 'lie',
  inconsistent: 'lie',
  inconsistency: 'lie',
  desk: 'desk',
  entered: 'enter',
  entering: 'enter',
  left: 'leave',
  leaving: 'leave',
});

export function normalizeContradictionTokens(text: string): string[] {
  const cleaned = text
    .toLowerCase()
    .replace(/['’]s\b/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return [];
  const tokenSet = new Set<string>();
  for (const raw of cleaned.split(' ')) {
    if (!raw || raw.length < 2) continue;
    const mapped = CONTRADICTION_SYNONYMS[raw] ?? raw;
    if (CONTRADICTION_STOPWORDS.has(mapped)) continue;
    tokenSet.add(mapped);
  }
  return Array.from(tokenSet).sort();
}

export function getContradictionFingerprint(text: string): string {
  const tokens = normalizeContradictionTokens(text);
  if (tokens.length === 0) return '';
  return `contradiction:${tokens.join('-')}`;
}

function tokenJaccardSimilarity(a: readonly string[], b: readonly string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export class ScoreManager {
  private playerScore = 0;
  private mnemosyneScore = 0;
  private readonly appliedEventIds = new Set<string>();
  private readonly contradictionTokenSets: string[][] = [];
  private readonly history: ScoreEventRecord[] = [];

  public apply(code: ScoreRuleCode, eventId: string, nowMs: number = Date.now()): ScoreApplyResult {
    const cleanId = eventId.trim();
    if (!cleanId) {
      throw new Error('Score event requires a non-empty unique eventId.');
    }
    if (this.appliedEventIds.has(cleanId)) {
      return { applied: false, duplicate: true };
    }

    const rule = SCORE_RULES[code];
    const current = rule.actor === 'player' ? this.playerScore : this.mnemosyneScore;
    const next = Math.max(0, current + rule.points);
    const appliedDelta = next - current;

    if (rule.actor === 'player') {
      this.playerScore = next;
    } else {
      this.mnemosyneScore = next;
    }

    this.appliedEventIds.add(cleanId);

    const event: ScoreEventRecord = {
      eventId: cleanId,
      actor: rule.actor,
      code,
      label: rule.label,
      requestedDelta: rule.points,
      appliedDelta,
      resultingScore: next,
      timestampMs: nowMs,
    };
    this.history.push(event);

    return { applied: true, duplicate: false, event };
  }

  /**
   * Deduplicates contradictions using normalized semantic fingerprints and
   * Jaccard token overlap (>= 0.65) so equivalent phrasings only score once.
   */
  public applyContradiction(text: string, nowMs: number = Date.now()): ScoreApplyResult {
    const tokens = normalizeContradictionTokens(text);
    if (tokens.length < 3) {
      return { applied: false, duplicate: false };
    }

    const fingerprint = getContradictionFingerprint(text);
    if (this.appliedEventIds.has(fingerprint)) {
      return { applied: false, duplicate: true };
    }

    const isEquivalent = this.contradictionTokenSets.some(
      (existing) => tokenJaccardSimilarity(existing, tokens) >= 0.65
    );
    if (isEquivalent) {
      return { applied: false, duplicate: true };
    }

    const res = this.apply('DETECT_CONTRADICTION', fingerprint, nowMs);
    if (res.applied) {
      this.contradictionTokenSets.push(tokens);
    }
    return res;
  }

  public getPlayerScore(): number {
    return this.playerScore;
  }

  public getMnemosyneScore(): number {
    return this.mnemosyneScore;
  }

  public hasEvent(eventId: string): boolean {
    return this.appliedEventIds.has(eventId);
  }

  public getLeader(): 'player' | 'mnemosyne' | 'tie' {
    if (this.playerScore > this.mnemosyneScore) return 'player';
    if (this.mnemosyneScore > this.playerScore) return 'mnemosyne';
    return 'tie';
  }

  public snapshot(): ScoreSnapshot {
    return {
      playerScore: this.playerScore,
      mnemosyneScore: this.mnemosyneScore,
      leader: this.getLeader(),
      history: this.history.map((e) => ({ ...e })),
      recentEvents: this.history.slice(-4).map((e) => ({ ...e })),
    };
  }
}

export function evaluateVictory(params: {
  correctCulprit: boolean;
  beforeTimeout: boolean;
  playerScore: number;
  mnemosyneScore: number;
}): VictoryEvaluation {
  const higherScore = params.playerScore > params.mnemosyneScore;
  const won = params.correctCulprit && params.beforeTimeout && higherScore;
  return {
    won,
    winner: won ? 'player' : 'mnemosyne',
    conditions: {
      correctCulprit: params.correctCulprit,
      beforeTimeout: params.beforeTimeout,
      higherScore,
    },
    playerScore: params.playerScore,
    mnemosyneScore: params.mnemosyneScore,
  };
}
