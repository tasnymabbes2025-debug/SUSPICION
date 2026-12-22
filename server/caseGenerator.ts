import crypto from 'node:crypto';
import {
  CANONICAL_CLUES,
  CANONICAL_ROOMS,
  CANONICAL_SUSPECT_IDS,
  SUSPECT_PROFILES,
} from './cases.ts';
import type {
  ClueCategory,
  EvidenceItem,
  PublicCase,
  PublicSuspect,
  RoomId,
  SuspectId,
} from '../src/types.ts';

export type ClueProofCategory = 'motive' | 'physical' | 'timeline' | 'access';
export type ClueEvidentialRole = 'incriminating' | 'alibi' | 'red_herring';

export interface GeneratedClueRecord extends EvidenceItem {
  evidentialRole: ClueEvidentialRole;
  linkedSuspectId: SuspectId | null;
  proofCategory: ClueProofCategory | null;
  isAuthenticSolutionLink: boolean;
  forensicNote: string;
}

export interface GeneratedSuspectSecret {
  id: SuspectId;
  isCulprit: boolean;
  personality: string;
  speechStyle: string;
  relationshipToVictim: string;
  publicAlibi: string;
  actualWhereabouts: string;
  privateSecret: string;
  possibleMotive: string;
  hiddenTruth: string;
  breakingKeywords: string[];
  breakingEvidenceCategory: ClueCategory;
  unlocksEvidenceCategory: ClueCategory | null;
}

export interface CaseSolutionRecord {
  culpritId: SuspectId;
  motive: string;
  method: string;
  incidentTime: string;
  watchStoppedTime: string;
  fatalContradiction: string;
  trueChronology: string;
  primaryClueCategories: ClueCategory[];
  alibiClueCategories: ClueCategory[];
  redHerringClueCategories: ClueCategory[];
}

export interface CaseRecord {
  id: string;
  seed: string;
  caseNumber: string;
  title: string;
  location: string;
  year: number;
  victimName: string;
  incidentTime: string;
  briefing: string;
  maxTurns: number;
  rooms: ReadonlyArray<{ id: RoomId; label: string }>;
  suspects: readonly PublicSuspect[];
  clues: readonly GeneratedClueRecord[];
  suspectSecrets: Readonly<Record<SuspectId, GeneratedSuspectSecret>>;
  solution: Readonly<CaseSolutionRecord>;
  isFallback: boolean;
}

export interface CaseValidationResult {
  valid: boolean;
  errors: string[];
  culpritProofCount: number;
  culpritProofCategories: ClueProofCategory[];
  maxInnocentDirectLinks: number;
}

interface TimeWindow {
  incidentTime: string;
  watchStoppedTime: string;
  alibiWindow: string;
  letterDateLabel: string;
}

interface MethodTemplate {
  id: string;
  summary: string;
  glassDetail: string;
  watchCause: string;
  keyPurpose: string;
}

const TIME_WINDOWS: readonly TimeWindow[] = Object.freeze([
  {
    incidentTime: '11:42 PM',
    watchStoppedTime: '11:42 PM',
    alibiWindow: '11:30 PM and 11:50 PM',
    letterDateLabel: 'dated tonight at 9:15 PM',
  },
  {
    incidentTime: '11:54 PM',
    watchStoppedTime: '11:54 PM',
    alibiWindow: '11:40 PM and 12:05 AM',
    letterDateLabel: 'slipped under the door before dusk',
  },
  {
    incidentTime: '12:08 AM',
    watchStoppedTime: '12:08 AM',
    alibiWindow: '11:55 PM and 12:18 AM',
    letterDateLabel: 'marked "FINAL WARNING — MIDNIGHT"',
  },
  {
    incidentTime: '12:19 AM',
    watchStoppedTime: '12:19 AM',
    alibiWindow: '12:05 AM and 12:28 AM',
    letterDateLabel: 'hastily folded inside a crimson envelope',
  },
]);

const METHOD_TEMPLATES: readonly MethodTemplate[] = Object.freeze([
  {
    id: 'sedated-glass',
    summary: 'laced Mr. Black’s late-night glass in the Kitchen before confronting him in the Bedroom',
    glassDetail: 'bitter cloudy residue and a faint mineral ring around the rim',
    watchCause: 'shattered against the bedside lamp base when Mr. Black collapsed',
    keyPurpose: 'unlocks the narrow service passage connecting the Garden hedge to the Bedroom landing',
  },
  {
    id: 'confrontation-bedroom',
    summary: 'entered from the Garden using a concealed key and struck Mr. Black down inside the Bedroom after tampering with his evening drink',
    glassDetail: 'traces of dissolved bitter tonic mixed hastily with dark tea',
    watchCause: 'cracked hard on the parquet floor during the struggle beside the wardrobe',
    keyPurpose: 'opens the rear Garden door bolted from inside before the storm peaked',
  },
  {
    id: 'library-lure',
    summary: 'lured Mr. Black out of the Library with an ultimatum, drugged his drink from the Kitchen, and silenced him in the Bedroom before dawn',
    glassDetail: 'half-emptied glass smudged lightly with an oily wipe mark and pungent bitter sediment',
    watchCause: 'snapped its crown and froze hands precisely when Mr. Black dropped against the doorframe',
    keyPurpose: 'fits the hidden iron latch leading from the Garden wall past the shuttered terrace',
  },
]);

/**
 * Tracks the last two selected culprits across consecutive newly generated games
 * when `avoidRecent: true` so back-to-back sessions vary more naturally.
 * Never mutates or leaks data into any active case session.
 */
const RECENT_CULPRITS: SuspectId[] = [];
const RECENT_SIGNATURES = new Set<string>();

function createRng(seed: string): () => number {
  const hash = crypto.createHash('sha256').update(seed).digest();
  let state = hash.readUInt32BE(0) || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickOne<T>(items: readonly T[], rng: () => number): T {
  const index = Math.floor(rng() * items.length);
  return items[Math.max(0, Math.min(items.length - 1, index))];
}

function pickDifferent<T>(items: readonly T[], rng: () => number, exclude: readonly T[]): T {
  const filtered = items.filter((item) => !exclude.includes(item));
  const pool = filtered.length > 0 ? filtered : items;
  return pickOne(pool, rng);
}

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value as Record<string, unknown>)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
  }
  return value;
}

function buildCaseCandidate(options: {
  seed: string;
  forcedCulpritId?: SuspectId;
  avoidRecent?: boolean;
  isFallback?: boolean;
}): CaseRecord {
  const rng = createRng(options.seed);
  const avoidRecent = options.avoidRecent ?? false;

  const culpritId: SuspectId = options.forcedCulpritId
    ? options.forcedCulpritId
    : avoidRecent
    ? pickDifferent(CANONICAL_SUSPECT_IDS, rng, RECENT_CULPRITS.slice(-2))
    : pickOne(CANONICAL_SUSPECT_IDS, rng);

  const culpritProfile = SUSPECT_PROFILES[culpritId];
  const innocents = CANONICAL_SUSPECT_IDS.filter((id) => id !== culpritId);
  const shuffledInnocents = shuffle(innocents, rng);

  const timeWindow = pickOne(TIME_WINDOWS, rng);
  const method = pickOne(METHOD_TEMPLATES, rng);
  const culpritMotive = pickOne(culpritProfile.motiveArchetypes, rng);
  const culpritSecret = pickOne(culpritProfile.secretArchetypes, rng);

  // Assign evidential roles across all 8 canonical clues:
  // - 4 incriminating clues exclusively linked to the culprit across all 4 proof categories (physical, motive, timeline, access)
  // - 2 alibi/corroborating clues clearing innocent suspects
  // - 2 red-herring clues tied to innocent suspects' real (non-murder) secrets
  const incriminatingCategories: ClueCategory[] = [
    'fingerprints',
    'threatening_letter',
    'broken_watch',
    'footprints',
  ];
  const extraCulpritToggle = rng() > 0.5;
  const alibiSuspectA = shuffledInnocents[0];
  const alibiSuspectB = shuffledInnocents[1];
  const redHerringSuspectA = shuffledInnocents[2];
  const redHerringSuspectB = shuffledInnocents[3];

  const photoClueTargetsCulprit = extraCulpritToggle;

  const clueDescriptions: Record<ClueCategory, Omit<GeneratedClueRecord, 'id' | 'code' | 'category' | 'title' | 'roomId' | 'room' | 'isHidden'>> = {
    fingerprints: {
      evidentialRole: 'incriminating',
      linkedSuspectId: culpritId,
      proofCategory: 'physical',
      isAuthenticSolutionLink: true,
      description: `Clear ridge smudges lifted from the Library desk brass latch match ${culpritProfile.name}’s right index print and carry traces of ${culpritProfile.personalHabit}.`,
      forensicNote: `Physical contact inside the Library immediately before ${timeWindow.incidentTime} links ${culpritProfile.name} to the scene.`,
    },
    threatening_letter: {
      evidentialRole: 'incriminating',
      linkedSuspectId: culpritId,
      proofCategory: 'motive',
      isAuthenticSolutionLink: true,
      description: `An unsigned warning ${timeWindow.letterDateLabel} discovered under the Library blotter demands Mr. Black stay silent because "${culpritMotive}"`,
      forensicNote: `Handwriting pressure and phrasing echo ${culpritProfile.name}’s personal threat motive.`,
    },
    suspicious_glass: {
      evidentialRole: 'alibi',
      linkedSuspectId: alibiSuspectA,
      proofCategory: null,
      isAuthenticSolutionLink: false,
      description: `A crystal glass beside the Kitchen sink holds ${method.glassDetail}. A clean towel note logged by ${SUSPECT_PROFILES[alibiSuspectA].name} shows they left it untouched after 11:10 PM, before the sedative was stirred in.`,
      forensicNote: `Corroborates ${SUSPECT_PROFILES[alibiSuspectA].name}’s earlier departure from the Kitchen while confirming foul play preparation.`,
    },
    broken_watch: {
      evidentialRole: 'incriminating',
      linkedSuspectId: culpritId,
      proofCategory: 'timeline',
      isAuthenticSolutionLink: true,
      description: `Mr. Black’s gold pocket watch ${method.watchCause}, freezing its hands squarely at ${timeWindow.watchStoppedTime}—the exact window ${culpritProfile.name} insists they were alone elsewhere.`,
      forensicNote: `Directly breaks ${culpritProfile.name}’s timeline claim for ${timeWindow.alibiWindow}.`,
    },
    footprints: {
      evidentialRole: 'incriminating',
      linkedSuspectId: culpritId,
      proofCategory: 'access',
      isAuthenticSolutionLink: true,
      description: `Wet mud tracks crossing from the Garden hedge toward the terrace steps show a ${culpritProfile.shoeDetail}, heading away from the manor right after ${timeWindow.watchStoppedTime}.`,
      forensicNote: `Distinct tread geometry links ${culpritProfile.name} directly to the concealed exit route.`,
    },
    unknown_key: {
      evidentialRole: 'alibi',
      linkedSuspectId: alibiSuspectB,
      proofCategory: null,
      isAuthenticSolutionLink: false,
      description: `An unlabelled iron key dropped near the Garden drain ${method.keyPurpose}. Grease marks match the locksmith tag kept by ${SUSPECT_PROFILES[alibiSuspectB].name}, proving they discovered the door already unlocked later.`,
      forensicNote: `Establishes how the killer moved unseen while partially clearing ${SUSPECT_PROFILES[alibiSuspectB].name}.`,
    },
    torn_photograph: {
      evidentialRole: photoClueTargetsCulprit ? 'incriminating' : 'red_herring',
      linkedSuspectId: photoClueTargetsCulprit ? culpritId : redHerringSuspectA,
      proofCategory: photoClueTargetsCulprit ? 'motive' : null,
      isAuthenticSolutionLink: photoClueTargetsCulprit,
      description: photoClueTargetsCulprit
        ? `A photograph torn across the Living Room hearth captures Mr. Black confronting ${culpritProfile.name} with the disputed file behind his desk.`
        : `A photograph torn in half by the Living Room fender shows ${SUSPECT_PROFILES[redHerringSuspectA].name} arguing with Mr. Black last spring over a private matter unrelated to tonight’s murder.`,
      forensicNote: photoClueTargetsCulprit
        ? `Visual proof of recent hostility reinforcing ${culpritProfile.name}’s motive.`
        : `Explains ${SUSPECT_PROFILES[redHerringSuspectA].name}’s evasiveness without tying them to the Bedroom killing.`,
    },
    secret_document: {
      evidentialRole: 'red_herring',
      linkedSuspectId: redHerringSuspectB,
      proofCategory: null,
      isAuthenticSolutionLink: false,
      description: `A folded sheet tucked beneath the Living Room rug reveals that ${SUSPECT_PROFILES[redHerringSuspectB].name} ${pickOne(SUSPECT_PROFILES[redHerringSuspectB].secretArchetypes, rng)}—a shameful secret Mr. Black kept locked away, yet dated three weeks before the murder.`,
      forensicNote: `Provides a genuine private secret for ${SUSPECT_PROFILES[redHerringSuspectB].name}, distinct from tonight’s fatal timeline.`,
    },
  };

  const clues: GeneratedClueRecord[] = CANONICAL_CLUES.map((tpl) => {
    const spec = clueDescriptions[tpl.category];
    return {
      id: `clue-${tpl.category}`,
      code: tpl.code,
      category: tpl.category,
      title: tpl.title,
      roomId: tpl.roomId,
      room: tpl.room,
      isHidden: tpl.isHiddenByDefault,
      ...spec,
    };
  });

  const suspects: PublicSuspect[] = CANONICAL_SUSPECT_IDS.map((id) => {
    const profile = SUSPECT_PROFILES[id];
    const isCulprit = id === culpritId;
    const publicAlibi = isCulprit
      ? `Insists they stayed completely away from the Library and Bedroom between ${timeWindow.alibiWindow}.`
      : pickOne(profile.innocentAlibis, rng);

    const prompts = [
      `Where were you between ${timeWindow.alibiWindow}?`,
      `What was your true business with Mr. Black tonight?`,
      isCulprit
        ? `Why would your trail appear outside the Library or Garden?`
        : `Did you notice anyone near the Bedroom or Kitchen before ${timeWindow.incidentTime}?`,
    ];

    return {
      id: profile.id,
      name: profile.name,
      role: profile.role,
      age: profile.age,
      wardNote: profile.wardNote,
      publicAlibi,
      suggestedPrompts: prompts,
    };
  });

  const suspectSecrets = {} as Record<SuspectId, GeneratedSuspectSecret>;
  const hiddenCategories: ClueCategory[] = ['footprints', 'unknown_key', 'torn_photograph', 'secret_document'];
  let hiddenIdx = 0;

  for (const id of CANONICAL_SUSPECT_IDS) {
    const profile = SUSPECT_PROFILES[id];
    const isCulprit = id === culpritId;
    const alibi = suspects.find((s) => s.id === id)!.publicAlibi;
    const unlocksCategory: ClueCategory | null = isCulprit
      ? 'footprints'
      : hiddenCategories[hiddenIdx++ % hiddenCategories.length] === 'footprints'
      ? 'unknown_key'
      : hiddenCategories[(hiddenIdx - 1) % hiddenCategories.length];

    const secretText = isCulprit ? culpritSecret : pickOne(profile.secretArchetypes, rng);
    const motiveText = isCulprit ? culpritMotive : pickOne(profile.motiveArchetypes, rng);

    suspectSecrets[id] = {
      id,
      isCulprit,
      personality: profile.personality,
      speechStyle: profile.speechStyle,
      relationshipToVictim: profile.relationshipToVictim,
      publicAlibi: alibi,
      actualWhereabouts: isCulprit
        ? `Moved through the Library, Kitchen, Bedroom, and Garden around ${timeWindow.incidentTime}, staging the scene before returning inside.`
        : `Remained near their stated post during ${timeWindow.alibiWindow}, hearing only muffled movement near the Bedroom and Garden.`,
      privateSecret: secretText,
      possibleMotive: motiveText,
      hiddenTruth: isCulprit
        ? `You ARE the murderer of Mr. Black. You ${method.summary}. Your motive: ${culpritMotive} Never confess directly unless confronted with overwhelming authentic evidence from the Library, Bedroom, or Garden.`
        : `You are INNOCENT of murdering Mr. Black. However, you are hiding a personal secret (${secretText}), which makes you sound nervous when questioned closely.`,
      breakingKeywords: isCulprit
        ? ['watch', 'fingerprint', 'letter', 'footprint', 'mud', 'library', 'garden', timeWindow.watchStoppedTime.toLowerCase()]
        : ['glass', 'key', 'photograph', 'document', 'bedroom', 'kitchen', 'storm', 'alibi'],
      breakingEvidenceCategory: isCulprit ? 'fingerprints' : id === alibiSuspectA ? 'suspicious_glass' : id === alibiSuspectB ? 'unknown_key' : 'torn_photograph',
      unlocksEvidenceCategory: unlocksCategory,
    };
  }

  const fatalContradiction = `${culpritProfile.name} insisted they stayed away from the Library and Bedroom between ${timeWindow.alibiWindow}, yet their fingerprints on the Library latch, the threatening letter, Mr. Black’s watch frozen at ${timeWindow.watchStoppedTime}, and ${culpritProfile.shoeDetail} footprints in the Garden place them squarely at the crime scene.`;

  const trueChronology = `Before ${timeWindow.incidentTime}, ${culpritProfile.name} ${method.summary}. Driven by desperation—${culpritMotive}—they left the threatening letter in the Library, exited through the Garden leaving wet ${culpritProfile.shoeDetail} tracks, and tried to hide behind their alibi when the watch froze at ${timeWindow.watchStoppedTime}.`;

  const signature = `${culpritId}|${timeWindow.incidentTime}|${method.id}|${photoClueTargetsCulprit ? 1 : 0}`;
  const caseId = `montclair-${options.seed.slice(0, 8)}`;

  const caseRecord: CaseRecord = {
    id: caseId,
    seed: options.seed,
    caseNumber: `Dossier ${signature.slice(0, 1).toUpperCase()}-${options.seed.slice(0, 4).toUpperCase()}`,
    title: 'Murder at Montclair Manor',
    location: 'Montclair Manor',
    year: 1984,
    victimName: 'Mr. Black',
    incidentTime: timeWindow.incidentTime,
    briefing: `During a violent storm at Montclair Manor, Mr. Black was found dead inside the Bedroom with his pocket watch frozen at ${timeWindow.watchStoppedTime}. Five people remain trapped behind the locked gates—Adam, Sarah, Youssef, Lina, and Daniel—alongside five rooms and eight physical clues that point toward one concealed murderer.`,
    maxTurns: 12,
    rooms: CANONICAL_ROOMS,
    suspects,
    clues,
    suspectSecrets,
    solution: {
      culpritId,
      motive: culpritMotive,
      method: method.summary,
      incidentTime: timeWindow.incidentTime,
      watchStoppedTime: timeWindow.watchStoppedTime,
      fatalContradiction,
      trueChronology,
      primaryClueCategories: clues
        .filter((c) => c.evidentialRole === 'incriminating' && c.linkedSuspectId === culpritId)
        .map((c) => c.category),
      alibiClueCategories: clues
        .filter((c) => c.evidentialRole === 'alibi')
        .map((c) => c.category),
      redHerringClueCategories: clues
        .filter((c) => c.evidentialRole === 'red_herring')
        .map((c) => c.category),
    },
    isFallback: Boolean(options.isFallback),
  };

  if (avoidRecent && !options.isFallback) {
    RECENT_CULPRITS.push(culpritId);
    if (RECENT_CULPRITS.length > 5) RECENT_CULPRITS.shift();
    RECENT_SIGNATURES.add(signature);
    if (RECENT_SIGNATURES.size > 40) RECENT_SIGNATURES.clear();
  }

  return deepFreeze(caseRecord);
}

export function validateCase(caseRecord: CaseRecord): CaseValidationResult {
  const errors: string[] = [];

  if (!CANONICAL_SUSPECT_IDS.includes(caseRecord.solution.culpritId)) {
    errors.push(`Invalid culpritId: ${caseRecord.solution.culpritId}`);
  }

  const culpritFlags = CANONICAL_SUSPECT_IDS.filter(
    (id) => caseRecord.suspectSecrets[id]?.isCulprit === true
  );
  if (culpritFlags.length !== 1 || culpritFlags[0] !== caseRecord.solution.culpritId) {
    errors.push(`Expected exactly 1 murderer matching solution, found ${culpritFlags.length}`);
  }

  if (caseRecord.suspects.length !== 5) {
    errors.push(`Expected 5 canonical suspects, found ${caseRecord.suspects.length}`);
  }
  const suspectIds = new Set(caseRecord.suspects.map((s) => s.id));
  for (const id of CANONICAL_SUSPECT_IDS) {
    if (!suspectIds.has(id)) errors.push(`Missing canonical suspect: ${id}`);
  }

  if (caseRecord.rooms.length !== 5) {
    errors.push(`Expected 5 canonical rooms, found ${caseRecord.rooms.length}`);
  }

  if (caseRecord.clues.length !== 8) {
    errors.push(`Expected 8 canonical clues, found ${caseRecord.clues.length}`);
  }

  const clueIds = new Set(caseRecord.clues.map((c) => c.id));
  if (clueIds.size !== 8) {
    errors.push('Duplicate clue IDs detected');
  }

  for (const tpl of CANONICAL_CLUES) {
    const match = caseRecord.clues.find((c) => c.category === tpl.category);
    if (!match) {
      errors.push(`Missing canonical clue category: ${tpl.category}`);
    } else if (match.roomId !== tpl.roomId) {
      errors.push(`Clue ${tpl.category} assigned to wrong room: ${match.roomId}`);
    }
  }

  const culpritClues = caseRecord.clues.filter(
    (c) =>
      c.evidentialRole === 'incriminating' &&
      c.isAuthenticSolutionLink &&
      c.linkedSuspectId === caseRecord.solution.culpritId
  );
  const culpritCategories = Array.from(
    new Set(culpritClues.map((c) => c.proofCategory).filter((p): p is ClueProofCategory => Boolean(p)))
  );

  if (culpritClues.length < 3) {
    errors.push(`Insufficient incriminating clues for culprit (${culpritClues.length} < 3)`);
  }
  if (culpritCategories.length < 2) {
    errors.push(`Insufficient distinct proof categories (${culpritCategories.length} < 2)`);
  }

  // Ensure no innocent suspect carries an equivalent or stronger incriminating proof chain
  let maxInnocentDirectLinks = 0;
  for (const id of CANONICAL_SUSPECT_IDS) {
    if (id === caseRecord.solution.culpritId) continue;
    const directLinks = caseRecord.clues.filter(
      (c) => c.evidentialRole === 'incriminating' && c.linkedSuspectId === id
    ).length;
    if (directLinks > maxInnocentDirectLinks) {
      maxInnocentDirectLinks = directLinks;
    }
    if (directLinks >= culpritClues.length) {
      errors.push(`Innocent suspect ${id} has ambiguous proof links (${directLinks} >= ${culpritClues.length})`);
    }
  }

  if (caseRecord.solution.watchStoppedTime !== caseRecord.solution.incidentTime) {
    errors.push('Broken watch timestamp does not match incidentTime');
  }

  if (caseRecord.victimName !== 'Mr. Black') {
    errors.push(`Expected canonical victim Mr. Black, found ${caseRecord.victimName}`);
  }

  if (caseRecord.location !== 'Montclair Manor') {
    errors.push(`Expected canonical location Montclair Manor, found ${caseRecord.location}`);
  }

  return {
    valid: errors.length === 0,
    errors,
    culpritProofCount: culpritClues.length,
    culpritProofCategories: culpritCategories,
    maxInnocentDirectLinks,
  };
}

export function generateDeterministicFallbackCase(
  seed = 'montclair-fallback-0001',
  forcedCulpritId: SuspectId = 'adam'
): CaseRecord {
  return buildCaseCandidate({
    seed,
    forcedCulpritId,
    avoidRecent: false,
    isFallback: true,
  });
}

export function generateValidatedCase(options?: {
  seed?: string;
  forcedCulpritId?: SuspectId;
  avoidRecent?: boolean;
}): CaseRecord {
  const maxAttempts = 10;
  const avoidRecent = options?.avoidRecent ?? !options?.seed;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const seed =
      options?.seed && attempt === 0
        ? options.seed
        : crypto.randomBytes(12).toString('hex');
    const candidate = buildCaseCandidate({
      seed,
      forcedCulpritId: options?.forcedCulpritId,
      avoidRecent,
    });
    const validation = validateCase(candidate);
    if (validation.valid) {
      return candidate;
    }
  }

  return generateDeterministicFallbackCase(
    options?.seed || 'montclair-fallback-safe',
    options?.forcedCulpritId || 'adam'
  );
}

export function toPublicCase(record: CaseRecord): PublicCase {
  return {
    id: record.id,
    caseNumber: record.caseNumber,
    title: record.title,
    location: record.location,
    year: record.year,
    briefing: record.briefing,
    victimName: record.victimName,
    incidentTime: record.incidentTime,
    maxTurns: record.maxTurns,
    rooms: record.rooms.map((r) => ({ id: r.id, label: r.label })),
    suspects: record.suspects.map((s) => ({
      ...s,
      suggestedPrompts: [...s.suggestedPrompts],
    })),
  };
}

export function toPublicEvidence(clue: GeneratedClueRecord): EvidenceItem {
  return {
    id: clue.id,
    code: clue.code,
    category: clue.category,
    title: clue.title,
    roomId: clue.roomId,
    room: clue.room,
    description: clue.description,
    isHidden: clue.isHidden,
  };
}
