import { Eye, Scale } from 'lucide-react';
import type { PublicMnemosyneEvent } from '../types.ts';

interface MnemosyneEventPanelProps {
  event: PublicMnemosyneEvent;
  submitting: boolean;
  onRespond: (eventId: string, optionId: string) => void;
}

const PERSONALITY_LABELS: Record<PublicMnemosyneEvent['personality'], string> = {
  OBSERVER: 'Observer',
  MANIPULATOR: 'Manipulator',
  COMPETITOR: 'Competitor',
  NEMESIS: 'Nemesis',
};

const KIND_LABELS: Record<PublicMnemosyneEvent['kind'], string> = {
  trap: 'Unverified Notice',
  false_lead: 'Unverified Notice',
  challenge: 'Verification Check',
};

export function MnemosyneEventPanel({
  event,
  submitting,
  onRespond,
}: MnemosyneEventPanelProps) {
  const Icon = event.kind === 'challenge' ? Scale : Eye;

  const isChallenge = event.kind === 'challenge';

  return (
    <div
      className={`mx-5 mt-3 rounded border p-4 space-y-3 shrink-0 ${
        isChallenge
          ? 'bg-[#15130E] border-[#92400E]'
          : 'bg-[#190E10] border-[#7F1D1D]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <Icon
            className={`h-4 w-4 mt-0.5 shrink-0 ${
              isChallenge ? 'text-[#F59E0B]' : 'text-[#EF4444]'
            }`}
          />
          <div className="min-w-0">
            <p className="text-[11px] font-mono-data text-[#A6A093]">
              Mnémosyne · {PERSONALITY_LABELS[event.personality]} · {KIND_LABELS[event.kind]}
            </p>
            <h3 className="font-display text-sm text-[#F2EDE2] tracking-wide mt-0.5">
              {event.title}
            </h3>
          </div>
        </div>
      </div>

      <p className="text-xs text-[#D8D2C5] leading-relaxed">{event.prompt}</p>
      <p className="text-[11px] font-mono-data text-[#9C968A] leading-relaxed">
        Note: {event.detectionHint}
      </p>

      <div className="flex flex-col sm:flex-row flex-wrap gap-2 pt-1">
        {event.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            disabled={submitting}
            onClick={() => onRespond(event.id, opt.id)}
            className="text-left text-xs px-3.5 py-2 rounded border border-[#3A3530] bg-[#0D0F13] text-[#EDE8DC] hover:border-[#D97706] hover:bg-[#1B1712] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
