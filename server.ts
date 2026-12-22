import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getCanonicalCaseSummary } from './server/cases.ts';
import { toPublicEvidence } from './server/caseGenerator.ts';
import { evaluateVictory } from './server/scoring.ts';
import { ACTION_TIME_COSTS_MS } from './server/timer.ts';
import {
  createSession,
  enforceExpiration,
  getDiscoveredClues,
  getSession,
  getTimeLabel,
  isValidSuspectId,
  toMnemosyneObservationView,
  toPublicSnapshot,
} from './server/gameState.ts';
import {
  maybeDispatchMnemosyneEvent,
  resolveMnemosyneEvent,
  toPublicMnemosyneEvent,
} from './server/mnemosyne.ts';
import {
  formatApiError,
  generateAccusationEpilogue,
  generateForensicAnalysis,
  generateSuspectReply,
} from './server/gemini.ts';
import type { AccusationResult, TranscriptEntry } from './src/types.ts';

const app = express();
app.use(express.json({ limit: '1mb' }));

// Per-session in-flight lock for async AI routes (prevents overlapping mutations without blocking other sessions)
const activeRequestsBySession = new Set<string>();

function tryDispatchAutonomousEvent(session: NonNullable<ReturnType<typeof getSession>>): void {
  if (session.resolved || session.timer.isExpired() || session.activeMnemosyneEvent) return;
  try {
    const decision = maybeDispatchMnemosyneEvent({
      obs: toMnemosyneObservationView(session),
      memory: session.mnemosyneMemory,
      hasActiveEvent: Boolean(session.activeMnemosyneEvent),
    });
    session.mnemosynePersonality = decision.personality;
    if (decision.event) {
      session.activeMnemosyneEvent = decision.event;
    }
  } catch {
    // Safe fallback: never corrupt session state if autonomous planning fails
  }
}

app.get('/api/cases', (_req, res) => {
  res.json({ cases: getCanonicalCaseSummary() });
});

app.post('/api/game/start', (_req, res) => {
  const session = createSession();
  res.json({ session: toPublicSnapshot(session) });
});

app.get('/api/game/state/:sessionId', (req, res) => {
  const sessionId = typeof req.params?.sessionId === 'string' ? req.params.sessionId : '';
  const session = getSession(sessionId);
  if (!session) {
    res.status(404).json({ error: 'Case session not found or expired.' });
    return;
  }

  enforceExpiration(session);
  res.json({
    session: toPublicSnapshot(session),
    result: session.resolved ? session.finalResult : null,
  });
});

app.post('/api/game/clue/analyze', (req, res) => {
  const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : '';
  const clueId = typeof req.body?.clueId === 'string' ? req.body.clueId : '';

  const session = getSession(sessionId);
  if (!session) {
    res.status(404).json({ error: 'Case session expired. Start a new investigation.' });
    return;
  }
  if (enforceExpiration(session)) {
    res.status(400).json({
      error: 'Time expired before the clue could be analyzed.',
      expired: true,
      session: toPublicSnapshot(session),
      result: session.finalResult,
    });
    return;
  }
  if (session.resolved) {
    res.status(400).json({ error: 'This case has already been closed.' });
    return;
  }

  const clue = getDiscoveredClues(session).find((c) => c.id === clueId);
  if (!clue) {
    res.status(404).json({ error: 'Clue not yet discovered in this investigation.' });
    return;
  }

  const alreadyAnalyzed = session.analyzedClueIds.includes(clue.id);
  let scoreEvent = null;

  if (!alreadyAnalyzed) {
    session.timer.applyTimeCost(ACTION_TIME_COSTS_MS.analyzeClue);
    if (enforceExpiration(session)) {
      res.status(400).json({
        error: 'Time expired during forensic examination.',
        expired: true,
        session: toPublicSnapshot(session),
        result: session.finalResult,
      });
      return;
    }

    session.analyzedClueIds.push(clue.id);
    const applied = session.scoring.apply('ANALYZE_CLUE_CORRECT', `clue-analyze:${clue.id}`);
    scoreEvent = applied.event ?? null;
    session.mnemosyneMemory.recordPlayerAction('analyze_clue');
    tryDispatchAutonomousEvent(session);
  }

  // Return ONLY safe descriptive clue metadata — never expose evidentialRole, linkedSuspectId, or isAuthenticSolutionLink
  res.json({
    clueId: clue.id,
    alreadyAnalyzed,
    forensicNote: clue.forensicNote,
    scoreEvent,
    session: toPublicSnapshot(session),
  });
});

app.post('/api/game/interrogate', async (req, res) => {
  const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : '';
  const suspectId = typeof req.body?.suspectId === 'string' ? req.body.suspectId : '';
  const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  const evidenceId = typeof req.body?.evidenceId === 'string' ? req.body.evidenceId : '';

  const session = getSession(sessionId);
  if (!session) {
    res.status(404).json({ error: 'Case session expired. Start a new investigation.' });
    return;
  }
  if (enforceExpiration(session)) {
    res.status(400).json({
      error: 'The 10:00 timer has expired.',
      expired: true,
      session: toPublicSnapshot(session),
      result: session.finalResult,
    });
    return;
  }
  if (session.resolved) {
    res.status(400).json({ error: 'This case has already been closed.' });
    return;
  }
  if (!isValidSuspectId(suspectId)) {
    res.status(400).json({ error: 'Invalid suspect identifier.' });
    return;
  }
  if (session.turnsUsed >= session.caseRecord.maxTurns) {
    res.status(400).json({ error: 'All questions have been used. Submit your accusation now.' });
    return;
  }
  if (!rawMessage || rawMessage.length > 400) {
    res.status(400).json({ error: 'Ask a clear question between 1 and 400 characters.' });
    return;
  }
  if (activeRequestsBySession.has(session.id)) {
    res.status(409).json({ error: 'An interrogation or analysis is already in progress for this session.' });
    return;
  }

  activeRequestsBySession.add(session.id);
  try {
    const discoveredClues = getDiscoveredClues(session);
    const presentedEvidence = evidenceId
      ? discoveredClues.find((e) => e.id === evidenceId)
      : undefined;

    const secret = session.caseRecord.suspectSecrets[suspectId];
    const hiddenClue = secret.unlocksEvidenceCategory
      ? session.caseRecord.clues.find(
          (c) =>
            c.category === secret.unlocksEvidenceCategory &&
            c.isHidden &&
            !session.discoveredClueIds.includes(c.id)
        ) ?? null
      : null;

    const anyRemainingHidden =
      hiddenClue ??
      session.caseRecord.clues.find(
        (c) => c.isHidden && !session.discoveredClueIds.includes(c.id)
      ) ??
      null;

    const lowerMessage = rawMessage.toLowerCase();
    const keywordHit =
      presentedEvidence?.category === secret.breakingEvidenceCategory ||
      secret.breakingKeywords.some((kw) => lowerMessage.includes(kw.toLowerCase())) ||
      (anyRemainingHidden
        ? lowerMessage.includes(anyRemainingHidden.room.toLowerCase()) ||
          lowerMessage.includes(anyRemainingHidden.title.toLowerCase())
        : false);

    const aiReply = await generateSuspectReply({
      caseRecord: session.caseRecord,
      suspectId,
      question: rawMessage,
      presentedEvidence: presentedEvidence ? toPublicEvidence(presentedEvidence) : undefined,
      knownEvidence: discoveredClues.map(toPublicEvidence),
      transcript: session.transcripts[suspectId],
      currentStress: session.metrics[suspectId].stress,
      currentSuspicion: session.metrics[suspectId].suspicion,
      dread: session.dread,
      turnsUsed: session.turnsUsed,
      hiddenClueAvailable: anyRemainingHidden,
    });

    // Re-check session state after async Gemini call before mutating state
    if (session.resolved) {
      res.status(400).json({ error: 'This case has already been closed.' });
      return;
    }
    if (enforceExpiration(session)) {
      res.status(400).json({
        error: 'Time ran out during the interrogation.',
        expired: true,
        session: toPublicSnapshot(session),
        result: session.finalResult,
      });
      return;
    }
    if (session.turnsUsed >= session.caseRecord.maxTurns) {
      res.status(400).json({ error: 'All questions have been used. Submit your accusation now.' });
      return;
    }

    session.timer.applyTimeCost(ACTION_TIME_COSTS_MS.interrogate);
    if (enforceExpiration(session)) {
      res.status(400).json({
        error: 'Time ran out during the interrogation.',
        expired: true,
        session: toPublicSnapshot(session),
        result: session.finalResult,
      });
      return;
    }

    const timestampLabel = getTimeLabel(session.turnsUsed);

    let unlockedClue = null;
    const scoreEvents = [];
    if (anyRemainingHidden && !session.discoveredClueIds.includes(anyRemainingHidden.id) && (aiReply.shouldUnlockClue || keywordHit)) {
      session.discoveredClueIds.push(anyRemainingHidden.id);
      unlockedClue = toPublicEvidence(anyRemainingHidden);
      const clueScore = session.scoring.apply(
        'DISCOVER_GENUINE_CLUE',
        `clue-discover:${anyRemainingHidden.id}`
      );
      if (clueScore.event) scoreEvents.push(clueScore.event);
    }

    const detectiveEntry: TranscriptEntry = {
      id: crypto.randomUUID(),
      speaker: 'detective',
      text: rawMessage,
      presentedEvidenceTitle: presentedEvidence?.title,
      timestampLabel,
    };

    const suspectEntry: TranscriptEntry = {
      id: crypto.randomUUID(),
      speaker: 'suspect',
      text: aiReply.reply,
      demeanor: aiReply.demeanor,
      clueUnlockedTitle: unlockedClue?.title,
      timestampLabel,
    };

    session.transcripts[suspectId].push(detectiveEntry, suspectEntry);
    session.turnsUsed += 1;
    session.dread = Math.max(0, Math.min(100, session.dread + aiReply.dreadDelta));

    const metric = session.metrics[suspectId];
    metric.stress = Math.max(0, Math.min(100, metric.stress + aiReply.stressDelta));
    metric.suspicion = Math.max(0, Math.min(100, metric.suspicion + aiReply.suspicionDelta));
    metric.demeanor = aiReply.demeanor;
    metric.questionsAsked += 1;

    session.mnemosyneMemory.recordPlayerAction('interrogate', Date.now(), suspectId);
    tryDispatchAutonomousEvent(session);

    res.json({
      reply: aiReply.reply,
      demeanor: aiReply.demeanor,
      unlockedClue,
      scoreEvents,
      session: toPublicSnapshot(session),
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  } finally {
    activeRequestsBySession.delete(session.id);
  }
});

app.post('/api/game/analyze', async (req, res) => {
  const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : '';
  const session = getSession(sessionId);
  if (!session) {
    res.status(404).json({ error: 'Case session expired. Start a new investigation.' });
    return;
  }
  if (enforceExpiration(session)) {
    res.status(400).json({
      error: 'The 10:00 timer has expired.',
      expired: true,
      session: toPublicSnapshot(session),
      result: session.finalResult,
    });
    return;
  }
  if (session.resolved) {
    res.status(400).json({ error: 'This case has already been closed.' });
    return;
  }

  const totalQuestions =
    session.transcripts.adam.length +
    session.transcripts.sarah.length +
    session.transcripts.youssef.length +
    session.transcripts.lina.length +
    session.transcripts.daniel.length;
  if (totalQuestions === 0) {
    res.status(400).json({ error: 'Interrogate at least one suspect before requesting analysis.' });
    return;
  }
  if (activeRequestsBySession.has(session.id)) {
    res.status(409).json({ error: 'An interrogation or analysis is already in progress for this session.' });
    return;
  }

  activeRequestsBySession.add(session.id);
  try {
    const analysis = await generateForensicAnalysis({
      caseRecord: session.caseRecord,
      knownEvidence: getDiscoveredClues(session).map(toPublicEvidence),
      transcripts: session.transcripts,
      turnsUsed: session.turnsUsed,
    });

    // Re-check session state after async Gemini call before mutating state
    if (session.resolved) {
      res.status(400).json({ error: 'This case has already been closed.' });
      return;
    }
    if (enforceExpiration(session)) {
      res.status(400).json({
        error: 'Time expired during transcript analysis.',
        expired: true,
        session: toPublicSnapshot(session),
        result: session.finalResult,
      });
      return;
    }

    session.timer.applyTimeCost(ACTION_TIME_COSTS_MS.analyzeTranscripts);
    if (enforceExpiration(session)) {
      res.status(400).json({
        error: 'Time expired during transcript analysis.',
        expired: true,
        session: toPublicSnapshot(session),
        result: session.finalResult,
      });
      return;
    }

    const scoreEvents = [];
    if (Array.isArray(analysis.inconsistencies)) {
      for (const item of analysis.inconsistencies) {
        if (typeof item !== 'string') continue;
        const applied = session.scoring.applyContradiction(item);
        if (applied.event) scoreEvents.push(applied.event);
      }
    }

    session.mnemosyneMemory.recordPlayerAction('analyze_transcripts');
    tryDispatchAutonomousEvent(session);

    res.json({
      analysis,
      scoreEvents,
      session: toPublicSnapshot(session),
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  } finally {
    activeRequestsBySession.delete(session.id);
  }
});

app.post('/api/game/mnemosyne/tick', (req, res) => {
  const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : '';
  const session = getSession(sessionId);
  if (!session) {
    res.status(404).json({ error: 'Case session not found or expired.' });
    return;
  }
  if (enforceExpiration(session)) {
    res.status(400).json({
      error: 'The 10:00 timer has expired.',
      expired: true,
      session: toPublicSnapshot(session),
      result: session.finalResult,
    });
    return;
  }
  if (session.resolved) {
    res.status(400).json({ error: 'This case has already been closed.' });
    return;
  }

  tryDispatchAutonomousEvent(session);
  res.json({
    event: toPublicMnemosyneEvent(session.activeMnemosyneEvent),
    session: toPublicSnapshot(session),
  });
});

app.post('/api/game/mnemosyne/respond', (req, res) => {
  const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : '';
  const eventId = typeof req.body?.eventId === 'string' ? req.body.eventId : '';
  const optionId = typeof req.body?.optionId === 'string' ? req.body.optionId : '';

  const session = getSession(sessionId);
  if (!session) {
    res.status(404).json({ error: 'Case session not found or expired.' });
    return;
  }
  if (enforceExpiration(session)) {
    res.status(400).json({
      error: 'The 10:00 timer has expired.',
      expired: true,
      session: toPublicSnapshot(session),
      result: session.finalResult,
    });
    return;
  }
  if (session.resolved) {
    res.status(400).json({ error: 'This case has already been closed.' });
    return;
  }
  if (!eventId || !optionId) {
    res.status(400).json({ error: 'Event ID and response option are required.' });
    return;
  }
  if (!session.activeMnemosyneEvent || session.activeMnemosyneEvent.id !== eventId) {
    res.status(400).json({ error: 'No matching active Mnémosyne event found.' });
    return;
  }

  const activeEvent = session.activeMnemosyneEvent;
  const resolved = resolveMnemosyneEvent({
    event: activeEvent,
    optionId,
    memory: session.mnemosyneMemory,
    scoring: session.scoring,
    timer: session.timer,
  });

  if ('error' in resolved) {
    res.status(resolved.status).json({ error: resolved.error });
    return;
  }

  session.activeMnemosyneEvent = null;
  session.mnemosyneEventsResolved += 1;

  const expiredByPenalty = enforceExpiration(session);
  if (expiredByPenalty) {
    res.status(400).json({
      error: 'Time expired due to the penalty.',
      expired: true,
      outcome: resolved.outcome,
      session: toPublicSnapshot(session),
      result: session.finalResult,
    });
    return;
  }

  res.json({
    outcome: resolved.outcome,
    session: toPublicSnapshot(session),
  });
});

app.post('/api/game/accuse', async (req, res) => {
  try {
    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : '';
    const suspectId = typeof req.body?.suspectId === 'string' ? req.body.suspectId : '';
    const reasoning = typeof req.body?.reasoning === 'string' ? req.body.reasoning.trim().slice(0, 500) : '';

    const session = getSession(sessionId);
    if (!session) {
      res.status(404).json({ error: 'Case session expired. Start a new investigation.' });
      return;
    }
    if (session.resolved) {
      res.status(400).json({ error: 'This case has already been closed.' });
      return;
    }
    if (enforceExpiration(session)) {
      res.status(400).json({
        error: 'Time ran out before the accusation could be recorded.',
        expired: true,
        session: toPublicSnapshot(session),
        result: session.finalResult,
      });
      return;
    }
    if (!isValidSuspectId(suspectId)) {
      res.status(400).json({ error: 'Invalid suspect selected.' });
      return;
    }

    const beforeTimeout = !session.timer.isExpired();
    session.timer.stop();

    const culpritId = session.caseRecord.solution.culpritId;
    const culprit = session.caseRecord.suspects.find((s) => s.id === culpritId)!;
    const correctCulprit = suspectId === culpritId;

    // Apply authoritative dual scoring for final accusation
    if (correctCulprit && beforeTimeout) {
      session.scoring.apply('CORRECT_FINAL_ACCUSATION', `final-accusation:${session.id}`);
      session.scoring.apply('CULPRIT_DISCOVERED', `culprit-discovered:${session.id}`);
    } else if (!correctCulprit) {
      session.scoring.apply('INCORRECT_ACCUSATION', `final-accusation:${session.id}`);
      session.scoring.apply('CAUSE_INCORRECT_ACCUSATION', `cause-incorrect-accusation:${session.id}`);
    }

    const victory = evaluateVictory({
      correctCulprit,
      beforeTimeout,
      playerScore: session.scoring.getPlayerScore(),
      mnemosyneScore: session.scoring.getMnemosyneScore(),
    });

    const cluesFound = getDiscoveredClues(session).filter((e) => e.isHidden).length;
    const totalClues = session.caseRecord.clues.filter((e) => e.isHidden).length;
    const timerSnap = session.timer.snapshot();

    const verdictTitle = victory.won
      ? 'Truth Behind Montclair Gates'
      : correctCulprit && !victory.conditions.higherScore
      ? 'Outscored Before Dawn'
      : 'The Manor Goes Quiet';

    // Synchronously commit the authoritative finalResult BEFORE awaiting Gemini epilogue
    // so GET /api/game/state/:sessionId can never observe resolved: true with result: null
    const authoritativeResult: AccusationResult = {
      won: victory.won,
      winner: victory.winner,
      timedOut: !beforeTimeout,
      accusedId: suspectId,
      culpritId,
      culpritName: culprit.name,
      verdictTitle,
      epilogue: session.caseRecord.solution.trueChronology,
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

    session.resolved = true;
    session.activeMnemosyneEvent = null;
    session.finalResult = authoritativeResult;

    try {
      const aiEnding = await generateAccusationEpilogue({
        caseRecord: session.caseRecord,
        accusedId: suspectId,
        reasoning,
        cluesFound,
        totalClues,
        turnsUsed: session.turnsUsed,
      });
      // Only enrich narrative text; never alter verdict, winner, scores, or victory conditions
      session.finalResult = {
        ...authoritativeResult,
        verdictTitle: aiEnding.verdictTitle || authoritativeResult.verdictTitle,
        epilogue: aiEnding.epilogue || authoritativeResult.epilogue,
      };
    } catch {
      // Authoritative finalResult is already committed and complete
    }

    res.json({ result: session.finalResult, session: toPublicSnapshot(session) });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');
const port = Number(process.env.PORT || 3000);

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);
  if (isProd) {
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`SUSPICION server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SUSPICION server:', err);
  process.exit(1);
});
