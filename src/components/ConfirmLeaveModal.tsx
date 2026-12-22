interface ConfirmLeaveModalProps {
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmLeaveModal({ onCancel, onConfirm }: ConfirmLeaveModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leave-case-heading"
    >
      <div className="w-full max-w-md bg-[#111317] border border-[#2A2E38] rounded-md p-6 shadow-2xl space-y-4">
        <div>
          <p className="text-xs font-mono-data text-[#F59E0B] mb-1">
            Active Investigation
          </p>
          <h2
            id="leave-case-heading"
            className="font-display text-xl text-[#F2EDE2] tracking-wide"
          >
            Return to Title Menu?
          </h2>
        </div>

        <p className="text-sm text-[#A6A093] leading-relaxed">
          Your 10-minute timer at Montclair Manor keeps running on the server while you step away. Starting a new investigation later will replace this active case.
        </p>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm text-[#C8C2B4] hover:text-[#EDE8DC] border border-[#2A2E38] rounded transition-colors cursor-pointer whitespace-nowrap"
          >
            Stay in Case
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-medium text-[#F5F1E8] bg-[#991B1B] hover:bg-[#B91C1C] rounded transition-colors cursor-pointer whitespace-nowrap"
          >
            Return to Menu
          </button>
        </div>
      </div>
    </div>
  );
}
