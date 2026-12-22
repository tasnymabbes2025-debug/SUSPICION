import { SUSPECT_PORTRAITS } from '../assets.ts';
import { ScoreHistoryList } from './ScoreHistoryDrawer.tsx';
import type { AccusationResult, ScoreEventItem } from '../types.ts';

interface GameOverScreenProps {
  caseTitle: string;
  result: AccusationResult;
  scoreHistory?: ScoreEventItem[];
  onPlayAgain: () => void;
  onReturnTitle: () => void;
}

export function GameOverScreen({
  caseTitle,
  result,
  scoreHistory = [],
  onPlayAgain,
  onReturnTitle,
}: GameOverScreenProps) {
  const { victoryConditions } = result;

  return (
    <div className="min-h-screen w-full bg-[#0A0B0D] text-[#D8D2C5] flex flex-col items-center justify-center px-6 py-12 relative">
      <div className="fixed inset-0 vignette-overlay pointer-events-none" />
      <div className="fixed inset-0 film-grain opacity-30 pointer-events-none" />

      <div className="relative z-10 w-full max-w-4xl border border-[#2A2E38] bg-[#111317] rounded-md overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          {/* Portrait Reveal */}
          <div className="md:col-span-5 relative min-h-[280px] bg-[#0A0B0D] flex items-center justify-center">
            {SUSPECT_PORTRAITS[result.culpritId] ? (
              <img
                src={SUSPECT_PORTRAITS[result.culpritId]}
                alt={result.culpritName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <span className="font-display text-6xl tracking-[0.2em] text-[#5F5B53]">
                {result.culpritName.slice(0, 2).toUpperCase()}
              </span>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#111317] via-[#111317]/30 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5">
              <p className="text-xs font-mono-data text-[#A6A093] mb-1">
                True Murderer
              </p>
              <p className="font-display text-2xl text-[#F2EDE2] tracking-wide">
                {result.culpritName}
              </p>
            </div>
          </div>

          {/* Verdict & Debrief */}
          <div className="md:col-span-7 p-6 md:p-9 flex flex-col justify-between">
            <div>
              <p
                className={`text-xs font-mono-data mb-2 ${
                  result.won ? 'text-[#F59E0B]' : 'text-[#DC2626]'
                }`}
              >
                {result.won ? 'Winner: Detective' : 'Winner: Mnémosyne'} · {caseTitle} · Time used {result.totalTimeUsed}
              </p>
              <h1 className="font-display text-2xl md:text-3xl text-[#F2EDE2] tracking-wide mb-4">
                {result.verdictTitle}
              </h1>

              {/* Dual Score Summary */}
              <div className="grid grid-cols-2 gap-3 mb-5 py-3 px-4 bg-[#0A0B0D] border border-[#2A2E38] rounded text-xs font-mono-data">
                <div>
                  <span className="text-[#8C867A] block mb-0.5">Your Final Score</span>
                  <span className="text-xl text-[#F59E0B] font-medium">{result.playerScore}</span>
                </div>
                <div>
                  <span className="text-[#8C867A] block mb-0.5">Mnémosyne Final Score</span>
                  <span className="text-xl text-[#DC2626] font-medium">{result.mnemosyneScore}</span>
                </div>
              </div>

              {/* Strict 3-Condition Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-6 text-xs font-mono-data">
                <div className="p-2.5 border border-[#2A2E38] bg-[#15181F] rounded">
                  <span className="block text-[#8C867A] mb-1">1. Right Murderer</span>
                  <span className={victoryConditions.correctCulprit ? 'text-[#F59E0B]' : 'text-[#DC2626]'}>
                    {victoryConditions.correctCulprit ? 'Passed' : 'Failed'}
                  </span>
                </div>
                <div className="p-2.5 border border-[#2A2E38] bg-[#15181F] rounded">
                  <span className="block text-[#8C867A] mb-1">2. Before 00:00</span>
                  <span className={victoryConditions.beforeTimeout ? 'text-[#F59E0B]' : 'text-[#DC2626]'}>
                    {victoryConditions.beforeTimeout ? 'Passed' : 'Expired'}
                  </span>
                </div>
                <div className="p-2.5 border border-[#2A2E38] bg-[#15181F] rounded">
                  <span className="block text-[#8C867A] mb-1">3. Score &gt; AI</span>
                  <span className={victoryConditions.higherScore ? 'text-[#F59E0B]' : 'text-[#DC2626]'}>
                    {victoryConditions.higherScore ? 'Passed' : 'Failed'}
                  </span>
                </div>
              </div>

              <p className="text-base text-[#D8D2C5] leading-relaxed italic mb-6">
                “{result.epilogue}”
              </p>

              <div className="space-y-4 pt-5 border-t border-[#2A2E38] text-sm">
                <div>
                  <span className="block text-xs font-mono-data text-[#8C867A] mb-1">
                    Fatal Contradiction
                  </span>
                  <p className="text-[#C8C2B4] leading-relaxed">{result.fatalContradiction}</p>
                </div>
                <div>
                  <span className="block text-xs font-mono-data text-[#8C867A] mb-1">
                    Motive
                  </span>
                  <p className="text-[#B8B2A6] leading-relaxed">{result.motive}</p>
                </div>
                <div>
                  <span className="block text-xs font-mono-data text-[#8C867A] mb-1">
                    True Sequence of Events
                  </span>
                  <p className="text-[#A6A093] leading-relaxed">{result.trueChronology}</p>
                </div>
                <div className="pt-4 border-t border-[#2A2E38]">
                  <span className="block text-xs font-mono-data text-[#8C867A] mb-2">
                    Scoring Breakdown ({scoreHistory.length} events)
                  </span>
                  <div className="bg-[#0A0B0D] border border-[#2A2E38] rounded px-3 py-1">
                    <ScoreHistoryList history={scoreHistory} maxHeightClass="max-h-48" />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-[#2A2E38] flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs font-mono-data text-[#8C867A]">
                Hidden clues uncovered: {result.cluesFound} / {result.totalClues}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onReturnTitle}
                  className="px-4 py-2 text-sm text-[#C8C2B4] hover:text-[#EDE8DC] border border-[#2A2E38] rounded transition-colors cursor-pointer whitespace-nowrap"
                >
                  Main Menu
                </button>
                <button
                  type="button"
                  onClick={onPlayAgain}
                  className="px-5 py-2 text-sm font-medium text-[#F5F1E8] bg-[#991B1B] hover:bg-[#B91C1C] rounded transition-colors cursor-pointer whitespace-nowrap"
                >
                  Play Again
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
