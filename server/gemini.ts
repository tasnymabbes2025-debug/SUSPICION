import { GoogleGenAI } from '@google/genai';
import type { CaseRecord, GeneratedClueRecord } from './caseGenerator.ts';
import type {
  AccusationResult,
  EvidenceItem,
  ForensicAnalysis,
  SuspectId,
  TranscriptEntry,
} from '../src/types.ts';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim().length === 0) {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Open Settings > Secrets to attach your API key and begin live suspect interrogations.'
    ) as Error & { status?: number };
    err.status = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export const DEFAULT_GEMINI_TIMEOUT_MS = 28_000;

export function getGeminiTimeoutMs(): number {
  const raw = Number(process.env.GEMINI_REQUEST_TIMEOUT_MS);
  if (Number.isFinite(raw) && raw >= 100 && raw <= 120_000) {
    return Math.floor(raw);
  }
  return DEFAULT_GEMINI_TIMEOUT_MS;
}

function createTimeoutError(timeoutMs: number): Error & { status: number } {
  const err = new Error(
    `Gemini request timed out after ${Math.round(timeoutMs / 100) / 10}s. Please try again.`
  ) as Error & { status: number };
  err.status = 504;
  return err;
}

async function withTimeout<T>(fn: () => Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      fn(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(createTimeoutError(timeoutMs)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

async function runWithRetry<T>(fn: () => Promise<T>, timeoutMs: number = getGeminiTimeoutMs()): Promise<T> {
  try {
    return await withTimeout(fn, timeoutMs);
  } catch (err) {
    const status = (err as { status?: number })?.status;
    if (status === 504) {
      throw err;
    }
    const msg = err instanceof Error ? err.message : String(err);
    const isTransient =
      msg.includes('500') ||
      msg.includes('503') ||
      msg.includes('DEADLINE_EXCEEDED') ||
      msg.includes('fetch failed') ||
      msg.includes('ETIMEDOUT');
    if (!isTransient) throw err;
    await new Promise((r) => setTimeout(r, 450));
    return await withTimeout(fn, timeoutMs);
  }
}

export function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const explicitStatus = (err as { status?: number })?.status;
  if (explicitStatus === 504 || raw.toLowerCase().includes('timed out')) {
    return {
      status: 504,
      message: raw.includes('timed out')
        ? raw
        : 'The interrogation line timed out. Please try again.',
    };
  }
  if (explicitStatus === 503 && raw.includes('GEMINI_API_KEY')) {
    return { status: 503, message: raw };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('400')) {
    return {
      status: 400,
      message: 'The configured API key was rejected. Please verify it in Settings > Secrets.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Permission denied by Gemini API. Please check your API key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'API quota reached. Wait a moment or check your billing-enabled API key in Settings > Secrets.',
    };
  }
  return {
    status: 502,
    message: `Interrogation line failed: ${raw}`,
  };
}

export interface InterrogationAIResponse {
  reply: string;
  demeanor: string;
  stressDelta: number;
  suspicionDelta: number;
  dreadDelta: number;
  shouldUnlockClue: boolean;
}

export async function generateSuspectReply(params: {
  caseRecord: CaseRecord;
  suspectId: SuspectId;
  question: string;
  presentedEvidence?: EvidenceItem;
  knownEvidence: EvidenceItem[];
  transcript: TranscriptEntry[];
  currentStress: number;
  currentSuspicion: number;
  dread: number;
  turnsUsed: number;
  hiddenClueAvailable: GeneratedClueRecord | null;
}): Promise<InterrogationAIResponse> {
  const ai = getClient();
  const { caseRecord, suspectId, question, presentedEvidence, knownEvidence, transcript, hiddenClueAvailable } = params;
  const publicSuspect = caseRecord.suspects.find((s) => s.id === suspectId)!;
  const secret = caseRecord.suspectSecrets[suspectId];

  const historyText = transcript
    .slice(-8)
    .map((t) => {
      const label = t.speaker === 'detective' ? 'DETECTIVE' : publicSuspect.name.toUpperCase();
      const ev = t.presentedEvidenceTitle ? ` [Presented: ${t.presentedEvidenceTitle}]` : '';
      return `${label}${ev}: ${t.text}`;
    })
    .join('\n');

  const publicAlibiSummary = caseRecord.suspects
    .map((s) => `- ${s.name} (${s.role}): ${s.publicAlibi}`)
    .join('\n');

  const systemInstruction = `You are ${publicSuspect.name} (${publicSuspect.role}, age ${publicSuspect.age}) being interrogated at night inside ${caseRecord.location} (${caseRecord.year}) regarding the murder of ${caseRecord.victimName} at ${caseRecord.incidentTime}.

CASE BRIEFING: ${caseRecord.briefing}
EXACT INCIDENT TIME: ${caseRecord.incidentTime}
BROKEN WATCH STOPPED TIME (public Bedroom evidence): ${caseRecord.solution.watchStoppedTime}
PUBLIC ALIBIS OF ALL FIVE SUSPECTS (known household statements; do not invent contradictory whereabouts for others):
${publicAlibiSummary}

YOUR RELATIONSHIP TO MR. BLACK: ${secret.relationshipToVictim}
YOUR PUBLIC ALIBI: ${secret.publicAlibi}
YOUR ACTUAL WHEREABOUTS: ${secret.actualWhereabouts}
YOUR PERSONALITY: ${secret.personality}
YOUR SPEECH STYLE: ${secret.speechStyle}
YOUR PRIVATE TRUTH (remain strictly consistent; never confess outright unless cornered by strong authentic clues): ${secret.hiddenTruth}

ATMOSPHERIC RULES:
- Stay strictly in first-person character. Keep replies vivid, eerie, grounded in 1984 noir horror, and concise (2 to 4 crisp sentences maximum).
- Remain 100% consistent with your whereabouts, your public alibi, the exact incident time (${caseRecord.incidentTime}), the broken watch timestamp (${caseRecord.solution.watchStoppedTime}), and the public alibis stated by the other houseguests. Do not invent new murders, new suspects, private secrets you do not know, or who the murderer is.
- Never break character, never say you are an AI, and never mention internal clue codes or game mechanics.
- Adjust stressDelta (-5 to 22), suspicionDelta (-5 to 20), and dreadDelta (2 to 12).
- Set shouldUnlockClue to true ONLY if the detective pressed on or presented something connected to: ${hiddenClueAvailable ? `${hiddenClueAvailable.title} (${hiddenClueAvailable.room})` : 'none available'}.`;

  const userPrompt = `CURRENT STATE:
- Turn ${params.turnsUsed + 1} of ${caseRecord.maxTurns}
- Current stress: ${params.currentStress}/100
- Current suspicion: ${params.currentSuspicion}/100
- Room dread level: ${params.dread}/100
- Can unlock hidden clue right now: ${hiddenClueAvailable ? 'YES' : 'NO'}
- Evidence already discovered: ${knownEvidence.map((e) => `${e.code} ${e.title} (${e.room})`).join('; ')}

RECENT TRANSCRIPT:
${historyText || '(No prior questions yet.)'}

NEW INTERROGATION TURN:
${presentedEvidence ? `Detective places "${presentedEvidence.title}" (${presentedEvidence.code} from ${presentedEvidence.room}: ${presentedEvidence.description}) onto the table and asks:` : 'Detective asks:'}
"${question}"`;

  const interaction = await runWithRetry(() =>
    ai.interactions.create({
      model: 'gemini-helium',
      input: userPrompt,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: {
              type: 'string',
              description: 'First-person in-character spoken reply (2 to 4 crisp sentences, no markdown).',
            },
            demeanor: {
              type: 'string',
              description: 'One or two word physical state, e.g. Guarded, Shaken, Cold, Defiant, Tense, Watchful.',
            },
            stressDelta: {
              type: 'integer',
              description: 'Change to suspect stress between -5 and 22.',
            },
            suspicionDelta: {
              type: 'integer',
              description: 'Change to suspect suspicion between -5 and 20.',
            },
            dreadDelta: {
              type: 'integer',
              description: 'Change to room dread between 2 and 12.',
            },
            shouldUnlockClue: {
              type: 'boolean',
              description: 'True only if the question or presented evidence exposed the available hidden clue.',
            },
          },
          required: ['reply', 'demeanor', 'stressDelta', 'suspicionDelta', 'dreadDelta', 'shouldUnlockClue'],
        },
      },
    })
  );

  const raw = interaction.output_text?.trim();
  if (!raw) throw new Error('Empty response received from Gemini.');
  const parsed = JSON.parse(raw) as Partial<InterrogationAIResponse>;
  return {
    reply: String(parsed.reply || 'Silence hangs beneath the Montclair chandelier.'),
    demeanor: String(parsed.demeanor || 'Guarded').slice(0, 24),
    stressDelta: Math.max(-5, Math.min(22, Number(parsed.stressDelta ?? 6))),
    suspicionDelta: Math.max(-5, Math.min(20, Number(parsed.suspicionDelta ?? 4))),
    dreadDelta: Math.max(2, Math.min(12, Number(parsed.dreadDelta ?? 5))),
    shouldUnlockClue: Boolean(parsed.shouldUnlockClue),
  };
}

export async function generateForensicAnalysis(params: {
  caseRecord: CaseRecord;
  knownEvidence: EvidenceItem[];
  transcripts: Record<SuspectId, TranscriptEntry[]>;
  turnsUsed: number;
}): Promise<ForensicAnalysis> {
  const ai = getClient();
  const { caseRecord, knownEvidence, transcripts } = params;

  const formattedTranscripts = caseRecord.suspects
    .map((s) => {
      const entries = transcripts[s.id];
      if (!entries.length) return `### ${s.name} (${s.role}): Not yet interrogated.`;
      const lines = entries
        .map((t) => `  - ${t.speaker === 'detective' ? 'Q' : 'A'}${t.presentedEvidenceTitle ? ` [${t.presentedEvidenceTitle}]` : ''}: ${t.text}`)
        .join('\n');
      return `### ${s.name} (${s.role}):\n${lines}`;
    })
    .join('\n\n');

  const systemInstruction = `You are a sharp, atmospheric 1984 forensic archivist summarizing interrogation transcripts for a detective inside Montclair Manor.
Do NOT reveal the murderer directly. Synthesize ONLY observable contradictions, evasions, and evidence alignments visible in the detective's collected statements and discovered clues.`;

  const userPrompt = `CASE: ${caseRecord.title} — ${caseRecord.briefing}
DISCOVERED EVIDENCE:
${knownEvidence.map((e) => `- ${e.code} ${e.title} (${e.room}): ${e.description}`).join('\n')}

TRANSCRIPTS (${params.turnsUsed}/${caseRecord.maxTurns} turns used):
${formattedTranscripts}`;

  const interaction = await runWithRetry(() =>
    ai.interactions.create({
      model: 'gemini-helium',
      input: userPrompt,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: {
              type: 'string',
              description: '2-sentence crisp assessment of the current investigation status.',
            },
            inconsistencies: {
              type: 'array',
              items: { type: 'string' },
              description: '2 to 3 specific contradictions or evasions spotted across transcripts and evidence.',
            },
            recommendedLead: {
              type: 'string',
              description: 'One concrete next question or evidence confrontation to try.',
            },
          },
          required: ['summary', 'inconsistencies', 'recommendedLead'],
        },
      },
    })
  );

  const raw = interaction.output_text?.trim();
  if (!raw) throw new Error('Empty analysis response received from Gemini.');
  return JSON.parse(raw) as ForensicAnalysis;
}

export async function generateAccusationEpilogue(params: {
  caseRecord: CaseRecord;
  accusedId: SuspectId;
  reasoning: string;
  cluesFound: number;
  totalClues: number;
  turnsUsed: number;
}): Promise<Pick<AccusationResult, 'verdictTitle' | 'epilogue'>> {
  const ai = getClient();
  const { caseRecord, accusedId, reasoning, cluesFound, totalClues } = params;
  const accused = caseRecord.suspects.find((s) => s.id === accusedId)!;
  const culprit = caseRecord.suspects.find((s) => s.id === caseRecord.solution.culpritId)!;
  const won = accusedId === caseRecord.solution.culpritId;

  const systemInstruction = `You write terse, unforgettable 1984 horror-noir case endings set at Montclair Manor. Keep the epilogue to 3 to 4 atmospheric sentences.`;

  const userPrompt = `CASE: ${caseRecord.title}
VICTIM: ${caseRecord.victimName}
PLAYER ACCUSED: ${accused.name} (${accused.role})
ACTUAL MURDERER: ${culprit.name} (${culprit.role})
RESULT: ${won ? 'CORRECT ACCUSATION — Case Solved' : 'WRONG ACCUSATION — True Murderer Escaped'}
DETECTIVE'S REASONING: "${reasoning || 'No closing statement recorded.'}"
CLUES UNCOVERED: ${cluesFound} of ${totalClues}
TRUE CHRONOLOGY: ${caseRecord.solution.trueChronology}`;

  const interaction = await runWithRetry(() =>
    ai.interactions.create({
      model: 'gemini-helium',
      input: userPrompt,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            verdictTitle: {
              type: 'string',
              description: 'Short dramatic title (3 to 5 words), e.g. Truth Behind Montclair Gates or Wrong Name Signed.',
            },
            epilogue: {
              type: 'string',
              description: 'Atmospheric 3 to 4 sentence horror-noir ending referencing the detective’s accusation.',
            },
          },
          required: ['verdictTitle', 'epilogue'],
        },
      },
    })
  );

  const raw = interaction.output_text?.trim();
  if (!raw) throw new Error('Empty epilogue response received from Gemini.');
  const parsed = JSON.parse(raw) as { verdictTitle: string; epilogue: string };
  return {
    verdictTitle: parsed.verdictTitle || (won ? 'Justice at Montclair Manor' : 'The Manor Goes Quiet'),
    epilogue: parsed.epilogue || caseRecord.solution.trueChronology,
  };
}
