import { History, Volume2, VolumeX } from 'lucide-react';
import type { MnemosynePersonality, ScoreEventItem, ScoreState } from '../types.ts';

interface GameHudProps {
  remainingMs: number;
  scoring: ScoreState;
  mnemosynePersonality?: MnemosynePersonality;
  cluesDiscovered: number;
  totalClues: number;
  turnsRemaining: number;
  dread: number;
  muted: boolean;
  activeToast: ScoreEventItem | null;
  onToggleScoreHistory?: () => void;
  onToggleMute: () => void;
  onAccuse: () => void;
  onReturnTitle: () => void;
}

function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

const PERSONALITY_LABELS: Record<MnemosynePersonality, string> = {
  OBSERVER: 'Observer',
  MANIPULATOR: 'Manipulator',
  COMPETITOR: 'Competitor',
  NEMESIS: 'Nemesis',
};

export function GameHud({
  remainingMs,
  scoring,
  mnemosynePersonality = 'OBSERVER',
  cluesDiscovered,
  totalClues,
  turnsRemaining,
  dread,
  muted,
  activeToast,
  onToggleScoreHistory,
  onToggleMute,
  onAccuse,
  onReturnTitle,
}: GameHudProps) {
  const isCritical = remainingMs <= 60_000;
  const isLowTime = remainingMs <= 120_000;
  const personalityLabel = PERSONALITY_LABELS[mnemosynePersonality];
  const leaderLabel =
    scoring.leader === 'player'
      ? 'Leader: You'
      : scoring.leader === 'mnemosyne'
      ? 'Leader: Mnémosyne'
      : 'Score: Tied';

  return (
    <header className="relative z-20 border-b border-[#2A2E38] bg-[#0D0F13]/95 shrink-0">
      <div className="flex items-center justify-between gap-4 px-4 md:px-6 py-2.5">
        {/* Left: Wordmark */}
        <button
          type="button"
          onClick={onReturnTitle}
          className="font-display text-base md:text-lg font-semibold tracking-[0.16em] text-[#EDE8DC] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          SUSPICION
        </button>

        {/* Center: Live Authoritative Timer, Dual Score, Leader & Progress */}
        <div className="hidden md:flex items-center gap-5 text-xs font-mono-data min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[#757065]">Time</span>
            <span
              className={`text-sm font-medium ${
                isCritical
                  ? 'text-[#EF4444]'
                  : isLowTime
                  ? 'text-[#F59E0B]'
                  : 'text-[#F2EDE2]'
              }`}
            >
              {formatClock(remainingMs)}
            </span>
            {isLowTime && (
              <span className={isCritical ? 'text-[#EF4444]' : 'text-[#F59E0B]'}>
                {isCritical ? 'Critical' : 'Low time'}
              </span>
            )}
          </div>

          <span className="text-[#2A2E38]" aria-hidden="true">|</span>

          <div className="flex items-center gap-4 shrink-0">
            <span className="text-[#E7DFCE]">
              You <span className="text-[#F59E0B] font-medium">{scoring.playerScore}</span>
            </span>
            <span className="text-[#8C867A]">vs</span>
            <span className="text-[#E7DFCE]">
              Mnémosyne ({personalityLabel}){' '}
              <span className="text-[#DC2626] font-medium">{scoring.mnemosyneScore}</span>
            </span>
            <span
              className={
                scoring.leader === 'player'
                  ? 'text-[#F59E0B]'
                  : scoring.leader === 'mnemosyne'
                  ? 'text-[#DC2626]'
                  : 'text-[#8C867A]'
              }
            >
              {leaderLabel}
            </span>
          </div>

          <span className="text-[#2A2E38]" aria-hidden="true">|</span>

          <div className="flex items-center gap-3 text-[#A6A093] truncate">
            <span>Clues {cluesDiscovered}/{totalClues}</span>
            <span aria-hidden="true">·</span>
            <span>{turnsRemaining} q left</span>
            <span aria-hidden="true">·</span>
            <span className={dread >= 65 ? 'text-[#DC2626]' : 'text-[#A6A093]'}>
              Dread {dread}%
            </span>
          </div>
        </div>

        {/* Right: Score Log, Audio & Accuse */}
        <div className="flex items-center gap-2 shrink-0">
          {onToggleScoreHistory && (
            <button
              type="button"
              onClick={onToggleScoreHistory}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-mono-data text-[#A6A093] hover:text-[#EDE8DC] border border-[#2A2E38] rounded hover:border-[#4A4F5E] transition-colors whitespace-nowrap cursor-pointer"
              aria-label="Open score breakdown"
            >
              <History className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Score Log</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center justify-center p-2 text-[#A6A093] hover:text-[#EDE8DC] border border-[#2A2E38] rounded hover:border-[#4A4F5E] transition-colors cursor-pointer"
            aria-label={muted ? 'Unmute ambient audio' : 'Mute ambient audio'}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onAccuse}
            className="px-4 py-2 text-xs font-medium text-[#F5F1E8] bg-[#991B1B] hover:bg-[#B91C1C] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Make Accusation
          </button>
        </div>
      </div>

      {/* Compact Mobile HUD Strip */}
      <div className="md:hidden flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-t border-[#2A2E38] bg-[#0A0B0D] text-[11px] font-mono-data">
        <span className={isCritical ? 'text-[#EF4444]' : isLowTime ? 'text-[#F59E0B]' : 'text-[#EDE8DC]'}>
          {formatClock(remainingMs)}{isLowTime ? ' · Low' : ''}
        </span>
        <span className="text-[#E7DFCE]">
          You <span className="text-[#F59E0B]">{scoring.playerScore}</span> · AI ({personalityLabel}){' '}
          <span className="text-[#DC2626]">{scoring.mnemosyneScore}</span>
        </span>
        <span className="text-[#A6A093]">
          {cluesDiscovered}/{totalClues} clues
        </span>
      </div>

      {/* Live Score Event Notification Bar */}
      {activeToast && (
        <div
          className={`px-4 md:px-6 py-1.5 border-t text-xs font-mono-data flex items-center justify-between gap-3 ${
            activeToast.actor === 'player'
              ? 'bg-[#1A150B] border-[#78350F] text-[#FCD34D]'
              : 'bg-[#1C0D0F] border-[#7F1D1D] text-[#FCA5A5]'
          }`}
        >
          <span>
            {activeToast.actor === 'player' ? 'You' : 'Mnémosyne'} · {activeToast.label}
          </span>
          <span className="font-medium">
            {activeToast.appliedDelta >= 0 ? `+${activeToast.appliedDelta}` : activeToast.appliedDelta} pts
          </span>
        </div>
      )}
    </header>
  );
}
