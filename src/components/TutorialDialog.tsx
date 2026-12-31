import { useEffect, useRef } from 'react';
import { X, HelpCircle, CheckCircle2, MessageCircle } from 'lucide-react';

interface TutorialDialogProps {
  open: boolean;
  onClose: () => void;
  supportUrl: string;
}

export function TutorialDialog({ open, onClose, supportUrl }: TutorialDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="tutorial-title"
      className="m-auto w-[min(370px,92vw)] rounded-2xl border border-[#83202b] bg-[#160608] p-5 text-[#fff5f3] shadow-[0_24px_64px_rgba(0,0,0,0.85)] backdrop:bg-black/80"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#af101d] bg-gradient-to-br from-[#750710] to-[#270004] text-[#ffa3a8]">
            <HelpCircle className="h-4 w-4" />
          </span>
          <div>
            <h2 id="tutorial-title" className="text-sm font-bold tracking-wide text-white">
              Sureshot Panel Guide
            </h2>
            <p className="text-[11px] text-[#ad8788]">Instant auto-unlocked workflow</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close tutorial"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#ceb9b9] transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <ol className="mt-4 space-y-3 text-xs leading-relaxed text-[#ceb9b9]">
        <li className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#ad101e] bg-[#2e0609] font-mono-tabular text-[10px] font-bold text-[#ff949a]">
            1
          </span>
          <span>
            <strong className="font-semibold text-white">Choose Mode:</strong> Select{' '}
            <span className="text-[#ff949a]">Number (0–9)</span> or{' '}
            <span className="text-[#ff949a]">Big / Small</span> directly from the dashboard. Access is already unlocked—no UID needed.
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#ad101e] bg-[#2e0609] font-mono-tabular text-[10px] font-bold text-[#ff949a]">
            2
          </span>
          <span>
            <strong className="font-semibold text-white">Enter 3-Digit Period:</strong> Type the last 3 digits of your active round (e.g. <span className="font-mono-tabular text-white">336</span>) on the keypad.
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#ad101e] bg-[#2e0609] font-mono-tabular text-[10px] font-bold text-[#ff949a]">
            3
          </span>
          <span>
            <strong className="font-semibold text-white">Lock &amp; Track Pattern:</strong> Tap{' '}
            <span className="text-[#ff949a]">✓</span> to lock the period prediction and record it in your Last 6 Pattern strip.
          </span>
        </li>
      </ol>

      <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#155737] bg-[#0a2618]/60 px-3 py-2.5 text-[11px] text-[#61efb4]">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>Auto-verified panel active — instant predictions enabled.</span>
      </div>

      <div className="mt-5 flex items-center gap-2.5">
        <a
          href={supportUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#4d1218] bg-[#240709] px-3 py-2 text-xs font-bold text-[#ffa6ad] transition-colors hover:border-[#af101d] hover:text-white"
        >
          <MessageCircle className="h-4 w-4" />
          Admin Support
        </a>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] flex-1 rounded-xl bg-gradient-to-b from-[#ff424d] via-[#fa0017] to-[#b4000a] px-4 py-2 text-xs font-bold text-white shadow-[0_6px_20px_rgba(250,0,23,0.35)] transition-transform active:scale-[0.98]"
        >
          Got It
        </button>
      </div>
    </dialog>
  );
}
