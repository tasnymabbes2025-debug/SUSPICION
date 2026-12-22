import { useCallback, useEffect, useRef, useState } from 'react';
import { FileSearch, Microscope, Send, X } from 'lucide-react';
import { EVIDENCE_DESK_IMAGE, SUSPECT_PORTRAITS } from './assets.ts';
import { horrorAudio } from './audio.ts';
import { AccuseModal } from './components/AccuseModal.tsx';
import { ConfirmLeaveModal } from './components/ConfirmLeaveModal.tsx';
import { GameHud } from './components/GameHud.tsx';
import { GameOverScreen } from './components/GameOverScreen.tsx';
import { MnemosyneEventPanel } from './components/MnemosyneEventPanel.tsx';
import { ScoreHistoryDrawer } from './components/ScoreHistoryDrawer.tsx';
import { TitleScreen } from './components/TitleScreen.tsx';
import type {
  AccusationResult,
  ForensicAnalysis,
  GamePhase,
  GameSessionSnapshot,
  MnemosyneEventOutcome,
  PublicCaseSummary,
  ScoreEventItem,
  SuspectId,
} from './types.ts';

const ACTIVE_SESSION_STORAGE_KEY = 'suspicion_active_session_id';

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [cases, setCases] = useState<PublicCaseSummary[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState('montclair-manor');
  const [session, setSession] = useState<GameSessionSnapshot | null>(null);
  const [activeSuspectId, setActiveSuspectId] = useState<SuspectId>('adam');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(null);
  const [clueNotes, setClueNotes] = useState<Record<string, string>>({});
  const [analyzingClueId, setAnalyzingClueId] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [loadingCases, setLoadingCases] = useState(true);
  const [starting, setStarting] = useState(false);
  const [sending, setSending] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [accusing, setAccusing] = useState(false);
  const [showAccuseModal, setShowAccuseModal] = useState(false);
  const [showScoreHistory, setShowScoreHistory] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [analysis, setAnalysis] = useState<ForensicAnalysis | null>(null);
  const [result, setResult] = useState<AccusationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [clueToast, setClueToast] = useState<string | null>(null);
  const [scoreToast, setScoreToast] = useState<ScoreEventItem | null>(null);
  const [respondingMnemosyne, setRespondingMnemosyne] = useState(false);
  const [mnemosyneOutcome, setMnemosyneOutcome] = useState<MnemosyneEventOutcome | null>(null);
  const [muted, setMuted] = useState(true);
  const [portraitFailed, setPortraitFailed] = useState<Record<string, boolean>>({});
  const [displayRemainingMs, setDisplayRemainingMs] = useState<number>(600_000);

  const timerAnchorRef = useRef<{ remainingMs: number; localNowMs: number }>({
    remainingMs: 600_000,
    localNowMs: Date.now(),
  });
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const expiringCheckRef = useRef(false);
  const activeSessionIdRef = useRef<string | null>(null);
  const sessionGenerationRef = useRef<number>(0);
  const hasActiveEventRef = useRef<boolean>(false);
  const syncAbortRef = useRef<AbortController | null>(null);
  const tickAbortRef = useRef<AbortController | null>(null);

  const cancelPendingPolls = useCallback(() => {
    syncAbortRef.current?.abort();
    syncAbortRef.current = null;
    tickAbortRef.current?.abort();
    tickAbortRef.current = null;
  }, []);

  const applyServerSnapshot = useCallback((snap: GameSessionSnapshot) => {
    activeSessionIdRef.current = snap.sessionId;
    hasActiveEventRef.current = Boolean(snap.mnemosyne?.activeEvent);
    setSession(snap);
    timerAnchorRef.current = {
      remainingMs: snap.timer.remainingMs,
      localNowMs: Date.now(),
    };
    setDisplayRemainingMs(snap.timer.remainingMs);
  }, []);

  const showScoreEvent = useCallback((event: ScoreEventItem | null | undefined) => {
    if (event) setScoreToast(event);
  }, []);

  const syncSessionState = useCallback(
    async (sessionId: string, restorePhase = false) => {
      const capturedGen = sessionGenerationRef.current;
      syncAbortRef.current?.abort();
      const controller = new AbortController();
      syncAbortRef.current = controller;

      try {
        const res = await fetch(`/api/game/state/${encodeURIComponent(sessionId)}`, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return false;
        if (
          capturedGen !== sessionGenerationRef.current ||
          (!restorePhase && activeSessionIdRef.current !== sessionId)
        ) {
          return false;
        }
        if (!res.ok) {
          if (res.status === 404) {
            window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
          }
          return false;
        }
        const data = await res.json();
        if (
          controller.signal.aborted ||
          capturedGen !== sessionGenerationRef.current ||
          (!restorePhase && activeSessionIdRef.current !== sessionId)
        ) {
          return false;
        }
        const snap = data.session as GameSessionSnapshot;
        if (!snap || snap.sessionId !== sessionId) return false;
        applyServerSnapshot(snap);

        if (data.result) {
          const finalRes = data.result as AccusationResult;
          sessionGenerationRef.current += 1;
          cancelPendingPolls();
          setResult(finalRes);
          setShowAccuseModal(false);
          setShowScoreHistory(false);
          setShowLeaveModal(false);
          setPhase('GAME_OVER');
          window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
        } else if (restorePhase) {
          setPhase('PLAYING');
        }
        return true;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return false;
        return false;
      } finally {
        if (syncAbortRef.current === controller) {
          syncAbortRef.current = null;
        }
      }
    },
    [applyServerSnapshot, cancelPendingPolls]
  );

  useEffect(() => {
    return () => {
      cancelPendingPolls();
    };
  }, [cancelPendingPolls]);

  // Load case summary & restore any active session on refresh so timer never resets
  useEffect(() => {
    let active = true;
    fetch('/api/cases')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data.cases) ? (data.cases as PublicCaseSummary[]) : [];
        setCases(list);
        if (list.length > 0) setSelectedCaseId(list[0].id);
      })
      .catch(() => {
        if (active) setError('Unable to load case files from the server.');
      })
      .finally(() => {
        if (active) setLoadingCases(false);
      });

    const savedSessionId = window.localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
    if (savedSessionId) {
      syncSessionState(savedSessionId, true);
    }

    return () => {
      active = false;
    };
  }, [syncSessionState]);

  const activeSessionId = session?.sessionId ?? null;
  const sessionResolved = Boolean(session?.resolved);

  // Smooth local countdown anchored to authoritative server snapshot + stable periodic sync
  useEffect(() => {
    if (phase !== 'PLAYING' || !activeSessionId || sessionResolved) return;

    const tick = () => {
      const anchor = timerAnchorRef.current;
      const elapsedSinceSync = Math.max(0, Date.now() - anchor.localNowMs);
      const nextRemaining = Math.max(0, anchor.remainingMs - elapsedSinceSync);
      setDisplayRemainingMs(nextRemaining);

      if (nextRemaining <= 0 && !expiringCheckRef.current) {
        expiringCheckRef.current = true;
        syncSessionState(activeSessionId, false).finally(() => {
          expiringCheckRef.current = false;
        });
      }
    };

    tick();
    const displayInterval = window.setInterval(tick, 1000);
    const syncInterval = window.setInterval(() => {
      syncSessionState(activeSessionId, false);
    }, 15_000);

    return () => {
      window.clearInterval(displayInterval);
      window.clearInterval(syncInterval);
      syncAbortRef.current?.abort();
      syncAbortRef.current = null;
    };
  }, [phase, activeSessionId, sessionResolved, syncSessionState]);

  useEffect(() => {
    if (phase === 'PLAYING') {
      transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [session?.transcripts, activeSuspectId, phase]);

  useEffect(() => {
    if (!clueToast) return;
    const timer = window.setTimeout(() => setClueToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [clueToast]);

  useEffect(() => {
    if (!scoreToast) return;
    const timer = window.setTimeout(() => setScoreToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [scoreToast]);

  useEffect(() => {
    if (!mnemosyneOutcome) return;
    const timer = window.setTimeout(() => setMnemosyneOutcome(null), 6000);
    return () => window.clearTimeout(timer);
  }, [mnemosyneOutcome]);

  // Stable autonomous Mnémosyne check interval (does not reset on every snapshot update)
  useEffect(() => {
    if (phase !== 'PLAYING' || !activeSessionId || sessionResolved) {
      return;
    }

    const interval = window.setInterval(async () => {
      if (hasActiveEventRef.current) return;
      const capturedGen = sessionGenerationRef.current;
      tickAbortRef.current?.abort();
      const controller = new AbortController();
      tickAbortRef.current = controller;

      try {
        const res = await fetch('/api/game/mnemosyne/tick', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: activeSessionId }),
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (!res.ok) return;
        const data = await res.json();
        if (
          controller.signal.aborted ||
          capturedGen !== sessionGenerationRef.current ||
          activeSessionIdRef.current !== activeSessionId
        ) {
          return;
        }
        const snap = data.session as GameSessionSnapshot | undefined;
        if (snap && snap.sessionId === activeSessionId) {
          applyServerSnapshot(snap);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // Silent retry on next cycle
      } finally {
        if (tickAbortRef.current === controller) {
          tickAbortRef.current = null;
        }
      }
    }, 25_000);

    return () => {
      window.clearInterval(interval);
      tickAbortRef.current?.abort();
      tickAbortRef.current = null;
    };
  }, [phase, activeSessionId, sessionResolved, applyServerSnapshot]);

  const handleToggleMute = () => {
    const nextMuted = horrorAudio.toggleMute();
    setMuted(nextMuted);
  };

  const handleExpiredPayload = (data: {
    expired?: boolean;
    session?: GameSessionSnapshot;
    result?: AccusationResult;
  }) => {
    if (data.expired && data.session && data.result) {
      sessionGenerationRef.current += 1;
      cancelPendingPolls();
      applyServerSnapshot(data.session);
      setResult(data.result);
      setShowAccuseModal(false);
      setShowScoreHistory(false);
      setShowLeaveModal(false);
      setPhase('GAME_OVER');
      window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
      horrorAudio.playVerdict(false);
      return true;
    }
    return false;
  };

  const handleStartCase = async (caseIdToStart?: string) => {
    sessionGenerationRef.current += 1;
    cancelPendingPolls();
    activeSessionIdRef.current = null;
    hasActiveEventRef.current = false;
    setStarting(true);
    setError(null);
    setAnalysis(null);
    setResult(null);
    setClueNotes({});
    setSelectedEvidenceId(null);
    setQuestion('');
    setClueToast(null);
    setScoreToast(null);
    setMnemosyneOutcome(null);
    setRespondingMnemosyne(false);
    setAnalyzingClueId(null);
    setSending(false);
    setAnalyzing(false);
    setShowAccuseModal(false);
    setShowScoreHistory(false);
    setShowLeaveModal(false);

    try {
      const targetId = caseIdToStart || selectedCaseId;
      const res = await fetch('/api/game/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ caseId: targetId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not start investigation.');

      const snap = data.session as GameSessionSnapshot;
      window.localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, snap.sessionId);
      applyServerSnapshot(snap);
      setActiveSuspectId('adam');
      setPhase('PLAYING');
      horrorAudio.playTypeClick();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start case.');
    } finally {
      setStarting(false);
    }
  };

  const handleAnalyzeClue = async (clueId: string) => {
    if (!session || analyzingClueId) return;
    const targetSessionId = session.sessionId;
    const capturedGen = sessionGenerationRef.current;
    const isCurrentSession = () =>
      capturedGen === sessionGenerationRef.current &&
      activeSessionIdRef.current === targetSessionId;

    setAnalyzingClueId(clueId);
    setError(null);
    horrorAudio.playTypeClick();

    try {
      const res = await fetch('/api/game/clue/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: targetSessionId,
          clueId,
        }),
      });
      if (!isCurrentSession()) return;
      const data = await res.json();
      if (!isCurrentSession()) return;
      if (handleExpiredPayload(data)) return;
      if (!res.ok) throw new Error(data.error || 'Unable to analyze clue.');

      const updated = data.session as GameSessionSnapshot | undefined;
      if (!updated || updated.sessionId !== targetSessionId) return;
      applyServerSnapshot(updated);
      if (data.forensicNote) {
        setClueNotes((prev) => ({ ...prev, [clueId]: String(data.forensicNote) }));
      }
      if (data.scoreEvent) {
        showScoreEvent(data.scoreEvent as ScoreEventItem);
        horrorAudio.playClueUnlocked();
      }
    } catch (err) {
      if (isCurrentSession()) {
        setError(err instanceof Error ? err.message : 'Unable to analyze clue.');
      }
    } finally {
      if (isCurrentSession()) {
        setAnalyzingClueId(null);
      }
    }
  };

  const handleAsk = async (overrideText?: string) => {
    if (!session || sending) return;
    const text = (overrideText ?? question).trim();
    if (!text) return;

    if (session.turnsUsed >= session.maxTurns) {
      setShowAccuseModal(true);
      return;
    }

    const targetSessionId = session.sessionId;
    const capturedGen = sessionGenerationRef.current;
    const isCurrentSession = () =>
      capturedGen === sessionGenerationRef.current &&
      activeSessionIdRef.current === targetSessionId;

    setSending(true);
    setError(null);
    horrorAudio.playTypeClick();

    try {
      const res = await fetch('/api/game/interrogate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: targetSessionId,
          suspectId: activeSuspectId,
          message: text,
          evidenceId: selectedEvidenceId || undefined,
        }),
      });
      if (!isCurrentSession()) return;
      const data = await res.json();
      if (!isCurrentSession()) return;
      if (handleExpiredPayload(data)) return;
      if (!res.ok) throw new Error(data.error || 'Interrogation failed.');

      const updated = data.session as GameSessionSnapshot | undefined;
      if (!updated || updated.sessionId !== targetSessionId) return;
      applyServerSnapshot(updated);
      setQuestion('');
      setSelectedEvidenceId(null);

      if (Array.isArray(data.scoreEvents) && data.scoreEvents.length > 0) {
        showScoreEvent(data.scoreEvents[data.scoreEvents.length - 1] as ScoreEventItem);
      }

      if (data.unlockedClue?.title) {
        setClueToast(`New clue recorded: ${data.unlockedClue.title}`);
        horrorAudio.playClueUnlocked();
      } else if (updated.dread >= 40) {
        horrorAudio.playHeartbeat((updated.dread - 30) / 70);
      }
    } catch (err) {
      if (isCurrentSession()) {
        setError(err instanceof Error ? err.message : 'Interrogation failed.');
      }
    } finally {
      if (isCurrentSession()) {
        setSending(false);
      }
    }
  };

  const handleAnalyze = async () => {
    if (!session || analyzing) return;
    const targetSessionId = session.sessionId;
    const capturedGen = sessionGenerationRef.current;
    const isCurrentSession = () =>
      capturedGen === sessionGenerationRef.current &&
      activeSessionIdRef.current === targetSessionId;

    setAnalyzing(true);
    setError(null);
    horrorAudio.playTypeClick();

    try {
      const res = await fetch('/api/game/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: targetSessionId }),
      });
      if (!isCurrentSession()) return;
      const data = await res.json();
      if (!isCurrentSession()) return;
      if (handleExpiredPayload(data)) return;
      if (!res.ok) throw new Error(data.error || 'Unable to analyze transcripts.');

      const updated = data.session as GameSessionSnapshot | undefined;
      if (updated && updated.sessionId !== targetSessionId) return;
      setAnalysis(data.analysis as ForensicAnalysis);
      if (updated) applyServerSnapshot(updated);
      if (Array.isArray(data.scoreEvents) && data.scoreEvents.length > 0) {
        showScoreEvent(data.scoreEvents[data.scoreEvents.length - 1] as ScoreEventItem);
      }
    } catch (err) {
      if (isCurrentSession()) {
        setError(err instanceof Error ? err.message : 'Unable to analyze transcripts.');
      }
    } finally {
      if (isCurrentSession()) {
        setAnalyzing(false);
      }
    }
  };

  const handleConfirmAccusation = async (suspectId: SuspectId, reasoning: string) => {
    if (!session || accusing) return;
    const targetSessionId = session.sessionId;
    const capturedGen = sessionGenerationRef.current;
    cancelPendingPolls();
    setAccusing(true);
    setError(null);

    try {
      const res = await fetch('/api/game/accuse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: targetSessionId,
          suspectId,
          reasoning,
        }),
      });
      const data = await res.json();
      if (capturedGen !== sessionGenerationRef.current || activeSessionIdRef.current !== targetSessionId) {
        return;
      }
      if (handleExpiredPayload(data)) return;
      if (!res.ok) throw new Error(data.error || 'Unable to submit accusation.');

      sessionGenerationRef.current += 1;
      cancelPendingPolls();
      const accResult = data.result as AccusationResult;
      setResult(accResult);
      applyServerSnapshot(data.session as GameSessionSnapshot);
      setShowAccuseModal(false);
      setShowScoreHistory(false);
      setShowLeaveModal(false);
      setPhase('GAME_OVER');
      window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
      horrorAudio.playVerdict(accResult.won);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit accusation.');
    } finally {
      setAccusing(false);
    }
  };

  const handleRespondMnemosyne = async (eventId: string, optionId: string) => {
    if (!session || respondingMnemosyne) return;
    const targetSessionId = session.sessionId;
    const capturedGen = sessionGenerationRef.current;
    cancelPendingPolls();
    setRespondingMnemosyne(true);
    setError(null);
    horrorAudio.playTypeClick();

    try {
      const res = await fetch('/api/game/mnemosyne/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: targetSessionId,
          eventId,
          optionId,
        }),
      });
      const data = await res.json();
      if (capturedGen !== sessionGenerationRef.current || activeSessionIdRef.current !== targetSessionId) {
        return;
      }
      if (handleExpiredPayload(data)) return;
      if (!res.ok) throw new Error(data.error || 'Unable to submit response.');

      applyServerSnapshot(data.session as GameSessionSnapshot);
      const outcome = data.outcome as MnemosyneEventOutcome | undefined;
      if (outcome) {
        setMnemosyneOutcome(outcome);
        if (outcome.scoreEvents.length > 0) {
          showScoreEvent(outcome.scoreEvents[outcome.scoreEvents.length - 1]);
        }
        if (outcome.succeeded) {
          horrorAudio.playClueUnlocked();
        } else {
          horrorAudio.playHeartbeat(0.7);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit response.');
    } finally {
      setRespondingMnemosyne(false);
    }
  };

  if (phase === 'TITLE_MENU') {
    return (
      <TitleScreen
        cases={cases}
        selectedCaseId={selectedCaseId}
        onSelectCase={setSelectedCaseId}
        onStart={() => handleStartCase()}
        starting={starting || loadingCases}
        muted={muted}
        onToggleMute={handleToggleMute}
        error={error}
      />
    );
  }

  if (phase === 'GAME_OVER' && result && session) {
    return (
      <GameOverScreen
        caseTitle={session.caseData.title}
        result={result}
        scoreHistory={session.scoring.history}
        onPlayAgain={() => handleStartCase(session.caseData.id)}
        onReturnTitle={() => {
          sessionGenerationRef.current += 1;
          cancelPendingPolls();
          activeSessionIdRef.current = null;
          hasActiveEventRef.current = false;
          window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
          setPhase('TITLE_MENU');
          setSession(null);
          setResult(null);
          setAnalysis(null);
          setClueNotes({});
          setMnemosyneOutcome(null);
          setShowScoreHistory(false);
          setShowLeaveModal(false);
          setError(null);
        }}
      />
    );
  }

  if (!session) return null;

  const activeSuspect = session.caseData.suspects.find((s) => s.id === activeSuspectId)!;
  const activeMetrics = session.metrics[activeSuspectId];
  const activeTranscript = session.transcripts[activeSuspectId];
  const selectedEvidence = session.evidence.find((e) => e.id === selectedEvidenceId) || null;
  const turnsRemaining = Math.max(0, session.maxTurns - session.turnsUsed);
  const totalQuestionsAsked = session.caseData.suspects.reduce(
    (sum, s) => sum + session.metrics[s.id].questionsAsked,
    0
  );
  const hiddenFoundCount = session.evidence.filter((e) => e.isHidden).length;

  return (
    <div className="min-h-screen lg:h-screen w-full bg-[#0A0B0D] text-[#D8D2C5] flex flex-col lg:overflow-hidden relative">
      {/* Subtle ambient vignette */}
      <div className="fixed inset-0 vignette-overlay pointer-events-none z-0" />

      {/* Permanent Server-Synchronized HUD */}
      <GameHud
        remainingMs={displayRemainingMs}
        scoring={session.scoring}
        mnemosynePersonality={session.mnemosyne.personality}
        cluesDiscovered={session.evidence.length}
        totalClues={session.totalCluesCount}
        turnsRemaining={turnsRemaining}
        dread={session.dread}
        muted={muted}
        activeToast={scoreToast}
        onToggleScoreHistory={() => setShowScoreHistory((prev) => !prev)}
        onToggleMute={handleToggleMute}
        onAccuse={() => setShowAccuseModal(true)}
        onReturnTitle={() => {
          if (!session.resolved) {
            setShowLeaveModal(true);
          } else {
            setShowScoreHistory(false);
            setPhase('TITLE_MENU');
            setError(null);
          }
        }}
      />

      {/* Main 3-Column Investigation Workspace */}
      <main className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 lg:min-h-0">
        {/* Left Column: Suspect Roster */}
        <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-[#2A2E38] bg-[#0D0F13]/80 p-4 flex flex-col gap-3 lg:overflow-y-auto">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xs tracking-[0.14em] text-[#A6A093]">
              Suspects
            </h2>
            <span className="text-xs font-mono-data text-[#757065]">
              {session.caseData.location}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-1 gap-2.5">
            {session.caseData.suspects.map((s) => {
              const active = s.id === activeSuspectId;
              const m = session.metrics[s.id];
              const portrait = SUSPECT_PORTRAITS[s.id];
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setActiveSuspectId(s.id);
                    horrorAudio.playTypeClick();
                  }}
                  className={`text-left flex flex-col lg:flex-row items-stretch rounded border overflow-hidden transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#171920] border-[#991B1B]'
                      : 'bg-[#111317] border-[#2A2E38] hover:border-[#4A4F5E]'
                  }`}
                >
                  <div className="relative h-20 lg:h-auto lg:w-20 shrink-0 bg-[#0A0B0D] flex items-center justify-center">
                    {portrait && !portraitFailed[s.id] ? (
                      <img
                        src={portrait}
                        alt={s.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setPortraitFailed((prev) => ({ ...prev, [s.id]: true }))
                        }
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center font-display text-base text-[#8C867A] tracking-wider">
                        {s.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="p-3 flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="font-display text-xs lg:text-sm text-[#EDE8DC] truncate">
                        {s.name}
                      </div>
                      <div className="hidden lg:block text-xs text-[#8C867A] truncate mb-2">
                        {s.role}
                      </div>
                    </div>
                    <div className="space-y-1.5 mt-2 lg:mt-0">
                      <div className="flex items-center justify-between text-[11px] font-mono-data text-[#8C867A]">
                        <span>{m.demeanor}</span>
                        <span>{m.stress}%</span>
                      </div>
                      <div className="h-1 w-full bg-[#20242D] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#991B1B] transition-all duration-300"
                          style={{ width: `${m.stress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-auto pt-4 border-t border-[#2A2E38] hidden lg:block">
            <p className="text-xs font-mono-data text-[#757065] mb-1">Incident Briefing</p>
            <p className="text-xs text-[#9C968A] leading-relaxed">
              {session.caseData.briefing}
            </p>
          </div>
        </aside>

        {/* Center Column: Active Interrogation Room */}
        <section className="lg:col-span-6 flex flex-col lg:min-h-0 bg-[#0A0B0D]">
          {/* Active Suspect Banner */}
          <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#2A2E38] px-5 py-4 bg-[#111317] shrink-0">
            <div className="flex items-center gap-4 min-w-0">
              <div className="h-14 w-14 rounded overflow-hidden border border-[#2A2E38] shrink-0 bg-[#0A0B0D] flex items-center justify-center">
                {SUSPECT_PORTRAITS[activeSuspect.id] && !portraitFailed[activeSuspect.id] ? (
                  <img
                    src={SUSPECT_PORTRAITS[activeSuspect.id]}
                    alt={activeSuspect.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <span className="font-display text-base text-[#8C867A] tracking-wider">
                    {activeSuspect.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-lg text-[#F2EDE2] tracking-wide truncate">
                  {activeSuspect.name}
                </h1>
                <p className="text-xs text-[#8C867A] truncate">
                  {activeSuspect.role} · Age {activeSuspect.age} · {activeMetrics.demeanor}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 text-xs font-mono-data shrink-0">
              <div>
                <span className="text-[#757065] block">Stress</span>
                <span className="text-[#D8D2C5]">{activeMetrics.stress}/100</span>
              </div>
              <div>
                <span className="text-[#757065] block">Suspicion</span>
                <span className="text-[#DC2626]">{activeMetrics.suspicion}/100</span>
              </div>
            </div>
          </div>

          {/* Inline Error or Clue Toast */}
          {error && (
            <div className="mx-5 mt-3 border border-[#7F1D1D] bg-[#1D0D0F] px-4 py-2.5 rounded text-xs text-[#FCA5A5] flex items-start justify-between gap-3 shrink-0">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-[#FCA5A5]/70 hover:text-white cursor-pointer"
                aria-label="Dismiss error"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {clueToast && (
            <div className="mx-5 mt-3 border border-[#92400E] bg-[#1E150A] px-4 py-2.5 rounded text-xs font-mono-data text-[#FCD34D] shrink-0">
              {clueToast}
            </div>
          )}

          {session.mnemosyne.activeEvent && (
            <MnemosyneEventPanel
              event={session.mnemosyne.activeEvent}
              submitting={respondingMnemosyne}
              onRespond={handleRespondMnemosyne}
            />
          )}

          {mnemosyneOutcome && !session.mnemosyne.activeEvent && (
            <div
              className={`mx-5 mt-3 border px-4 py-2.5 rounded text-xs flex items-start justify-between gap-3 shrink-0 ${
                mnemosyneOutcome.succeeded
                  ? 'border-[#92400E] bg-[#1A150B] text-[#FCD34D]'
                  : 'border-[#7F1D1D] bg-[#1C0D0F] text-[#FCA5A5]'
              }`}
            >
              <span>
                {mnemosyneOutcome.message}
                {mnemosyneOutcome.timePenaltySeconds > 0
                  ? ` (-${mnemosyneOutcome.timePenaltySeconds}s)`
                  : ''}
              </span>
              <button
                type="button"
                onClick={() => setMnemosyneOutcome(null)}
                className="opacity-70 hover:opacity-100 cursor-pointer shrink-0"
                aria-label="Dismiss outcome"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Scrollable Transcript */}
          <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
            <div className="pb-5 border-b border-[#2A2E38]/70">
              <p className="text-xs font-mono-data text-[#757065] mb-1.5">
                Initial Statement · {session.caseData.incidentTime}
              </p>
              <p className="text-sm text-[#B8B2A6] leading-relaxed italic">
                {activeSuspect.publicAlibi}
              </p>
              <p className="text-xs text-[#8C867A] mt-2">{activeSuspect.wardNote}</p>
            </div>

            {activeTranscript.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-[#8C867A] mb-2">
                  The room is quiet save for rain against the barred window.
                </p>
                <p className="text-xs font-mono-data text-[#625E56]">
                  Ask a question below or select an exhibit to lay on the table.
                </p>
              </div>
            ) : (
              activeTranscript.map((entry) => {
                const isDetective = entry.speaker === 'detective';
                return (
                  <div
                    key={entry.id}
                    className={`pb-5 border-b border-[#2A2E38]/40 last:border-b-0 ${
                      isDetective ? 'pl-8 md:pl-14 text-right' : 'pr-4 md:pr-10'
                    }`}
                  >
                    <div
                      className={`text-xs font-mono-data text-[#757065] mb-1.5 flex items-center gap-2 ${
                        isDetective ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <span>{isDetective ? 'Detective' : activeSuspect.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.timestampLabel}</span>
                      {entry.demeanor && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#A6A093]">{entry.demeanor}</span>
                        </>
                      )}
                    </div>

                    {entry.presentedEvidenceTitle && (
                      <p className="text-xs font-mono-data text-[#D97706] mb-1">
                        Presented exhibit: {entry.presentedEvidenceTitle}
                      </p>
                    )}

                    <p
                      className={`text-[15px] leading-relaxed ${
                        isDetective ? 'text-[#A6A093]' : 'text-[#EDE8DC]'
                      }`}
                    >
                      {entry.text}
                    </p>

                    {entry.clueUnlockedTitle && (
                      <p className="mt-2 text-xs font-mono-data text-[#FCD34D]">
                        Clue recorded to board: {entry.clueUnlockedTitle}
                      </p>
                    )}
                  </div>
                );
              })
            )}

            {sending && (
              <div className="pr-10">
                <p className="text-xs font-mono-data text-[#757065] mb-1">
                  {activeSuspect.name}
                </p>
                <p className="text-sm text-[#8C867A] italic">
                  Pauses beneath the flickering lamp...
                </p>
              </div>
            )}

            <div ref={transcriptEndRef} />
          </div>

          {/* Interrogation Input Dock */}
          <div className="border-t border-[#2A2E38] bg-[#0D0F13] p-4 shrink-0 space-y-3">
            <div className="flex flex-wrap gap-2">
              {activeSuspect.suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={sending || turnsRemaining === 0}
                  onClick={() => handleAsk(prompt)}
                  className="text-xs px-3 py-1.5 rounded border border-[#2A2E38] bg-[#13161C] text-[#B8B2A6] hover:text-[#EDE8DC] hover:border-[#4A4F5E] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {selectedEvidence && (
              <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-[#1E150A] border border-[#92400E]/80 rounded text-xs font-mono-data text-[#FCD34D]">
                <span className="truncate">
                  Presenting {selectedEvidence.code}: {selectedEvidence.title}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedEvidenceId(null)}
                  className="hover:text-white cursor-pointer shrink-0"
                  aria-label="Remove presented evidence"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAsk();
              }}
              className="flex items-center gap-2.5"
            >
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                disabled={sending || turnsRemaining === 0}
                maxLength={400}
                placeholder={
                  turnsRemaining === 0
                    ? 'All questions used. Make your accusation.'
                    : `Question ${activeSuspect.name}...`
                }
                className="flex-1 min-w-0 bg-[#0A0B0D] border border-[#2A2E38] focus:border-[#991B1B] rounded px-3.5 py-2.5 text-sm text-[#EDE8DC] placeholder:text-[#5F5B53] focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={sending || turnsRemaining === 0 || !question.trim()}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#991B1B] hover:bg-[#B91C1C] disabled:opacity-45 text-[#F5F1E8] text-sm font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Ask</span>
              </button>
            </form>
          </div>
        </section>

        {/* Right Column: Evidence Board & AI Forensic Analysis */}
        <aside className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-[#2A2E38] bg-[#0D0F13]/85 flex flex-col lg:overflow-y-auto">
          <div className="relative h-28 shrink-0 bg-[#0A0B0D] overflow-hidden border-b border-[#2A2E38]">
            <img
              src={EVIDENCE_DESK_IMAGE}
              alt="Detective desk holding tarnished key and cracked audio reel"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F13] via-[#0D0F13]/40 to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 flex items-baseline justify-between">
              <h2 className="font-display text-xs tracking-[0.14em] text-[#EDE8DC]">
                Evidence Board
              </h2>
              <span className="text-xs font-mono-data text-[#D97706]">
                {hiddenFoundCount}/4 hidden clues
              </span>
            </div>
          </div>

          <div className="p-4 space-y-3 flex-1">
            <p className="text-xs text-[#8C867A]">
              Select an exhibit to confront a suspect, or examine it for +5 pts (-10s).
            </p>

            <div className="space-y-2.5">
              {session.evidence.map((ev) => {
                const selected = ev.id === selectedEvidenceId;
                const analyzed = Boolean(ev.analyzed || session.analyzedClueIds.includes(ev.id));
                const note = clueNotes[ev.id];
                return (
                  <div
                    key={ev.id}
                    className={`rounded border transition-colors ${
                      selected
                        ? 'bg-[#1E150A] border-[#D97706]'
                        : ev.isHidden
                        ? 'bg-[#15130E] border-[#78350F]/80'
                        : 'bg-[#111317] border-[#2A2E38]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedEvidenceId(selected ? null : ev.id)}
                      className="w-full text-left p-3 cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono-data mb-1">
                        <span className={ev.isHidden ? 'text-[#FCD34D]' : 'text-[#8C867A]'}>
                          {ev.code} · {ev.room}
                        </span>
                        <span className="text-[#FCD34D]">
                          {selected ? 'Selected' : analyzed ? 'Analyzed' : ''}
                        </span>
                      </div>
                      <div className="font-display text-xs text-[#EDE8DC] mb-1">
                        {ev.title}
                      </div>
                      <p className="text-xs text-[#9C968A] leading-relaxed">
                        {ev.description}
                      </p>
                    </button>

                    <div className="px-3 pb-3 pt-1 flex items-center justify-between gap-2 border-t border-[#2A2E38]/50">
                      <button
                        type="button"
                        onClick={() => handleAnalyzeClue(ev.id)}
                        disabled={analyzingClueId === ev.id}
                        className="inline-flex items-center gap-1.5 text-[11px] font-mono-data text-[#C8C2B4] hover:text-[#F59E0B] disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        <Microscope className="h-3.5 w-3.5" />
                        <span>
                          {analyzingClueId === ev.id
                            ? 'Examining...'
                            : analyzed
                            ? 'View Forensic Note'
                            : 'Analyze Clue (+5)'}
                        </span>
                      </button>
                    </div>

                    {note && (
                      <div className="px-3 pb-3 text-[11px] text-[#D8D2C5] leading-relaxed italic">
                        {note}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* AI Forensic Analysis */}
            <div className="pt-4 mt-4 border-t border-[#2A2E38] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xs tracking-[0.12em] text-[#EDE8DC]">
                  Case Analysis
                </h3>
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={analyzing || totalQuestionsAsked === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#2A2E38] bg-[#14171E] hover:border-[#4A4F5E] text-[#D8D2C5] disabled:opacity-40 rounded transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FileSearch className="h-3.5 w-3.5" />
                  <span>{analyzing ? 'Reviewing...' : 'Analyze Transcripts'}</span>
                </button>
              </div>

              {analysis ? (
                <div className="space-y-3 text-xs border border-[#2A2E38] bg-[#111317] p-3.5 rounded">
                  <p className="text-[#D8D2C5] leading-relaxed">{analysis.summary}</p>
                  <div className="space-y-1.5 pt-2 border-t border-[#2A2E38]">
                    <span className="font-mono-data text-[#8C867A] block">
                      Noted Inconsistencies
                    </span>
                    <ul className="space-y-1.5 text-[#A6A093] list-disc pl-4">
                      {analysis.inconsistencies.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2 border-t border-[#2A2E38]">
                    <span className="font-mono-data text-[#D97706] block mb-0.5">
                      Next Lead
                    </span>
                    <p className="text-[#C8C2B4] leading-relaxed">
                      {analysis.recommendedLead}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#757065] leading-relaxed">
                  After questioning suspects, review transcripts for contradictions (+10 pts, -20s).
                </p>
              )}
            </div>
          </div>
        </aside>
      </main>

      {showAccuseModal && (
        <AccuseModal
          suspects={session.caseData.suspects}
          metrics={session.metrics}
          defaultSuspectId={activeSuspectId}
          submitting={accusing}
          onCancel={() => setShowAccuseModal(false)}
          onConfirm={handleConfirmAccusation}
        />
      )}

      {showScoreHistory && (
        <ScoreHistoryDrawer
          history={session.scoring.history}
          playerScore={session.scoring.playerScore}
          mnemosyneScore={session.scoring.mnemosyneScore}
          onClose={() => setShowScoreHistory(false)}
        />
      )}

      {showLeaveModal && (
        <ConfirmLeaveModal
          onCancel={() => setShowLeaveModal(false)}
          onConfirm={() => {
            setShowLeaveModal(false);
            setShowScoreHistory(false);
            cancelPendingPolls();
            setPhase('TITLE_MENU');
            setError(null);
          }}
        />
      )}
    </div>
  );
}
