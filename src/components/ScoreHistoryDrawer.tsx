import { X } from 'lucide-react';
import type { ScoreEventItem } from '../types.ts';

interface ScoreHistoryListProps {
  history: ScoreEventItem[];
  maxHeightClass?: string;
}

export function ScoreHistoryList({
  history,
  maxHeightClass = 'max-h-72',
}: ScoreHistoryListProps) {
  if (history.length === 0) {
    return (
      <p className="text-xs font-mono-data text-[#757065] py-3">
        No scoring events recorded yet.
      </p>
    );
  }

  return (
    <ul className={`divide-y divide-[#2A2E38]/60 overflow-y-auto pr-1 ${maxHeightClass}`}>
      {history.map((item) => {
        const isPlayer = item.actor === 'player';
        const deltaText =
          item.appliedDelta > 0
            ? `+${item.appliedDelta}`
            : String(item.appliedDelta);
        return (
          <li
            key={item.eventId}
            className="py-2 flex items-center justify-between gap-3 text-xs"
          >
            <div className="min-w-0">
              <span
                className={`font-mono-data text-[11px] block ${
                  isPlayer ? 'text-[#F59E0B]' : 'text-[#DC2626]'
                }`}
              >
                {isPlayer ? 'You' : 'Mnémosyne'} · Total {item.resultingScore}
              </span>
              <span className="text-[#C8C2B4] truncate block">{item.label}</span>
            </div>
            <span
              className={`font-mono-data font-medium shrink-0 ${
                item.appliedDelta > 0
                  ? isPlayer
                    ? 'text-[#FCD34D]'
                    : 'text-[#FCA5A5]'
                  : item.appliedDelta < 0
                  ? isPlayer
                    ? 'text-[#FCA5A5]'
                    : 'text-[#FCD34D]'
                  : 'text-[#8C867A]'
              }`}
            >
              {deltaText} pts
            </span>
          </li>
        );
      })}
    </ul>
  );
}

interface ScoreHistoryDrawerProps {
  history: ScoreEventItem[];
  playerScore: number;
  mnemosyneScore: number;
  onClose: () => void;
}

export function ScoreHistoryDrawer({
  history,
  playerScore,
  mnemosyneScore,
  onClose,
}: ScoreHistoryDrawerProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-end bg-black/60 backdrop-blur-[1px] p-4 pt-16"
      role="dialog"
      aria-modal="true"
      aria-labelledby="score-history-heading"
    >
      <div className="w-full max-w-sm bg-[#111317] border border-[#2A2E38] rounded-md shadow-2xl p-4 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-mono-data text-[#8C867A]">
              Authoritative Ledger
            </p>
            <h2
              id="score-history-heading"
              className="font-display text-base text-[#F2EDE2] tracking-wide"
            >
              Score Breakdown
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#8C867A] hover:text-[#EDE8DC] rounded transition-colors cursor-pointer"
            aria-label="Close score breakdown"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 p-3 bg-[#0A0B0D] border border-[#2A2E38] rounded text-xs font-mono-data">
          <div>
            <span className="text-[#8C867A] block">You</span>
            <span className="text-lg text-[#F59E0B] font-medium">{playerScore}</span>
          </div>
          <div>
            <span className="text-[#8C867A] block">Mnémosyne</span>
            <span className="text-lg text-[#DC2626] font-medium">{mnemosyneScore}</span>
          </div>
        </div>

        <ScoreHistoryList history={[...history].reverse()} maxHeightClass="max-h-80" />
      </div>
    </div>
  );
}
