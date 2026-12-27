import { Check, RotateCcw } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

export function ThemeGalleryPage() {
  const { themeId, themes, setThemeById, resetTheme } = useTheme();
  const { showToast } = useToast();

  const handleSelect = (id: string, name: string) => {
    setThemeById(id);
    showToast('info', 'Theme applied', `${name} is now active across CampusConnect.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          12 curated dark themes persisted automatically in your browser. Every theme coordinates backgrounds, sidebar, cards, buttons, tables, forms, charts, borders, and typography.
        </p>
        <button
          type="button"
          onClick={() => {
            resetTheme();
            showToast('info', 'Theme reset', 'Restored default Obsidian Violet theme.');
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors hover:bg-[var(--bg-elevated)] whitespace-nowrap"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-main)',
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset to Obsidian Violet
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {themes.map((item) => {
          const isActive = item.id === themeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id, item.name)}
              className="group flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-150 hover:-translate-y-0.5"
              style={{
                backgroundColor: item.bgCard,
                borderColor: isActive ? item.accentPrimary : item.borderSubtle,
                boxShadow: isActive ? `0 0 0 1px ${item.accentPrimary}, 0 12px 30px -12px ${item.glowSoft}` : 'none',
              }}
            >
              {/* Coordinated Theme Preview */}
              <div
                className="flex h-32 w-full overflow-hidden border-b p-3"
                style={{
                  backgroundColor: item.bgMain,
                  borderColor: item.borderSubtle,
                }}
              >
                <div
                  className="mr-2.5 flex w-11 shrink-0 flex-col gap-1.5 rounded-lg border p-2"
                  style={{
                    backgroundColor: item.bgSidebar,
                    borderColor: item.borderSubtle,
                  }}
                >
                  <div className="h-2 rounded-sm" style={{ backgroundColor: item.accentPrimary }} />
                  <div className="h-1.5 rounded-sm opacity-45" style={{ backgroundColor: item.textMuted }} />
                  <div className="h-1.5 rounded-sm opacity-30" style={{ backgroundColor: item.textMuted }} />
                  <div className="h-1.5 rounded-sm opacity-30" style={{ backgroundColor: item.textMuted }} />
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="h-2.5 w-16 rounded-sm" style={{ backgroundColor: item.textMain, opacity: 0.9 }} />
                    <div className="h-4 w-10 rounded-md" style={{ backgroundColor: item.accentPrimary }} />
                  </div>
                  <div
                    className="grid flex-1 grid-cols-3 items-end gap-1.5 rounded-lg border p-2"
                    style={{ backgroundColor: item.bgCard, borderColor: item.borderSubtle }}
                  >
                    <div className="h-7 rounded-t-sm" style={{ backgroundColor: item.accentPrimary }} />
                    <div className="h-11 rounded-t-sm" style={{ backgroundColor: item.accentSecondary }} />
                    <div className="h-9 rounded-t-sm" style={{ backgroundColor: item.accentTertiary }} />
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading text-sm font-bold" style={{ color: item.textMain }}>
                    {item.name}
                  </h3>
                  {isActive && (
                    <span
                      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: item.accentPrimary,
                        color: item.buttonText,
                      }}
                    >
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <p className="mt-1 flex-1 text-xs leading-relaxed" style={{ color: item.textMuted }}>
                  {item.description}
                </p>
                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {[item.bgMain, item.bgCard, item.accentPrimary, item.accentSecondary, item.accentTertiary].map(
                      (swatch, idx) => (
                        <span
                          key={`${item.id}-${idx}`}
                          className="h-4 w-4 rounded-full border"
                          style={{ backgroundColor: swatch, borderColor: item.borderStrong }}
                          title={swatch}
                        />
                      )
                    )}
                  </div>
                  <span className="font-mono-code text-[10px]" style={{ color: item.textSubtle }}>
                    {item.accentPrimary}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
