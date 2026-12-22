import { useState } from 'react';
import { X } from 'lucide-react';
import { SUSPECT_PORTRAITS } from '../assets.ts';
import type { PublicSuspect, SuspectId, SuspectMetrics } from '../types.ts';

interface AccuseModalProps {
  suspects: PublicSuspect[];
  metrics: Record<SuspectId, SuspectMetrics>;
  defaultSuspectId: SuspectId;
  submitting: boolean;
  onCancel: () => void;
  onConfirm: (suspectId: SuspectId, reasoning: string) => void;
}

export function AccuseModal({
  suspects,
  metrics,
  defaultSuspectId,
  submitting,
  onCancel,
  onConfirm,
}: AccuseModalProps) {
  const [chosenId, setChosenId] = useState<SuspectId>(defaultSuspectId);
  const [reasoning, setReasoning] = useState('');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="accuse-heading"
    >
      <div className="w-full max-w-4xl bg-[#111317] border border-[#2A2E38] rounded-md p-6 md:p-8 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-mono-data text-[#991B1B] mb-1">
              Final Verdict · Irreversible
            </p>
            <h2 id="accuse-heading" className="font-display text-2xl text-[#F2EDE2] tracking-wide">
              Name the Murderer
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="p-2 text-[#8C867A] hover:text-[#EDE8DC] rounded transition-colors cursor-pointer"
            aria-label="Close accusation dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm text-[#A6A093] mb-6 leading-relaxed">
          Sign the arrest order for the person responsible for Mr. Black’s murder at Montclair Manor. Once submitted, the case closes and the true record opens.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          {suspects.map((s) => {
            const selected = chosenId === s.id;
            const m = metrics[s.id];
            const portrait = SUSPECT_PORTRAITS[s.id];
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setChosenId(s.id)}
                className={`text-left rounded border overflow-hidden transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#DC2626] bg-[#1C1214]'
                    : 'border-[#2A2E38] bg-[#15181F] hover:border-[#4A4F5E]'
                }`}
              >
                <div className="relative aspect-[3/4] w-full bg-[#0A0B0D] flex items-center justify-center">
                  {portrait ? (
                    <img
                      src={portrait}
                      alt={s.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <span className="font-display text-3xl text-[#8C867A] tracking-widest">
                      {s.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111317] via-transparent to-transparent" />
                </div>
                <div className="p-2.5">
                  <div className="font-display text-sm text-[#EDE8DC] truncate">{s.name}</div>
                  <div className="text-[11px] text-[#8C867A] truncate mb-1.5">{s.role}</div>
                  <div className="text-[11px] font-mono-data text-[#A6A093]">
                    Suspicion {m.suspicion}%
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <label className="block mb-6">
          <span className="block text-xs font-mono-data text-[#A6A093] mb-2">
            Closing Deduction Note (Optional)
          </span>
          <textarea
            value={reasoning}
            onChange={(e) => setReasoning(e.target.value)}
            maxLength={500}
            rows={2}
            placeholder="Summarize the contradiction that broke their alibi..."
            className="w-full bg-[#0A0B0D] border border-[#2A2E38] focus:border-[#991B1B] rounded px-3 py-2.5 text-sm text-[#EDE8DC] placeholder:text-[#5F5B53] focus:outline-none resize-none"
          />
        </label>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="px-4 py-2 text-sm text-[#B8B2A6] hover:text-[#EDE8DC] border border-[#2A2E38] rounded transition-colors cursor-pointer whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(chosenId, reasoning)}
            disabled={submitting}
            className="px-5 py-2 text-sm font-medium text-[#F5F1E8] bg-[#991B1B] hover:bg-[#B91C1C] disabled:opacity-50 rounded transition-colors cursor-pointer whitespace-nowrap"
          >
            {submitting ? 'Sealing Verdict...' : 'Confirm Accusation'}
          </button>
        </div>
      </div>
    </div>
  );
}
