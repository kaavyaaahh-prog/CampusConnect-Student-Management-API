import { useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: ['Ctrl / Cmd', 'K'], description: 'Open global search' },
  { keys: ['Ctrl / Cmd', 'Shift', 'N'], description: 'Open Add Student form' },
  { keys: ['G', 'O'], description: 'Go to Dashboard Overview' },
  { keys: ['G', 'S'], description: 'Go to Students Directory' },
  { keys: ['G', 'A'], description: 'Go to Analytics' },
  { keys: ['G', 'E'], description: 'Go to API Explorer' },
  { keys: ['G', 'D'], description: 'Go to Database Status' },
  { keys: ['G', 'T'], description: 'Go to Theme Gallery' },
  { keys: ['?'], description: 'Open keyboard shortcuts help' },
  { keys: ['Esc'], description: 'Close open modal or dialog' },
];

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border p-6 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-main)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2.5">
            <Keyboard className="h-5 w-5" style={{ color: 'var(--accent-primary)' }} />
            <h2 id="shortcuts-modal-title" className="font-heading text-lg font-semibold">
              Keyboard Shortcuts
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 transition-opacity hover:opacity-80"
            style={{ color: 'var(--text-muted)' }}
            aria-label="Close shortcuts panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
          {SHORTCUTS.map((item) => (
            <div
              key={item.description}
              className="flex items-center justify-between gap-4 py-2.5"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {item.description}
              </span>
              <span className="flex items-center gap-1 shrink-0">
                {item.keys.map((key) => (
                  <kbd
                    key={key}
                    className="font-mono-code rounded border px-2 py-0.5 text-[11px]"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-main)',
                    }}
                  >
                    {key}
                  </kbd>
                ))}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs" style={{ color: 'var(--text-subtle)' }}>
          Navigation shortcuts are paused automatically while typing inside form fields.
        </p>
      </div>
    </div>
  );
}
