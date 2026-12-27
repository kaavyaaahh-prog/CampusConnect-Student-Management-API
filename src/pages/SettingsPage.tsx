import { RotateCcw } from 'lucide-react';
import { useSettings, type TableDensity } from '../context/SettingsContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import type { DateFormatOption } from '../utils/format';

export function SettingsPage() {
  const { themeId, themes, setThemeById, resetTheme } = useTheme();
  const { preferences, updatePreferences, resetPreferences } = useSettings();
  const { showToast } = useToast();

  const handleResetAll = () => {
    resetPreferences();
    resetTheme();
    showToast('info', 'Preferences reset', 'All workspace settings restored to defaults.');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Customize your workspace appearance and defaults. Preferences are persisted in browser localStorage.
        </p>
        <button
          type="button"
          onClick={handleResetAll}
          className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-main)',
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset All Preferences
        </button>
      </div>

      {/* Appearance */}
      <section
        className="rounded-xl border p-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <h2 className="font-heading text-base font-semibold">Appearance</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pref-theme" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Active Dark Theme
            </label>
            <select
              id="pref-theme"
              value={themeId}
              onChange={(e) => setThemeById(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-main)',
              }}
            >
              {themes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pref-density" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Table Density
            </label>
            <select
              id="pref-density"
              value={preferences.tableDensity}
              onChange={(e) => updatePreferences({ tableDensity: e.target.value as TableDensity })}
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-main)',
              }}
            >
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
          </div>
        </div>
      </section>

      {/* Data Display */}
      <section
        className="rounded-xl border p-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <h2 className="font-heading text-base font-semibold">Directory &amp; Formatting</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="pref-date" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Date Format
            </label>
            <select
              id="pref-date"
              value={preferences.dateFormat}
              onChange={(e) => updatePreferences({ dateFormat: e.target.value as DateFormatOption })}
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-main)',
              }}
            >
              <option value="MMM D, YYYY">Dec 27, 2026</option>
              <option value="YYYY-MM-DD">2026-12-27</option>
              <option value="DD/MM/YYYY">27/12/2026</option>
              <option value="MM/DD/YYYY">12/27/2026</option>
            </select>
          </div>

          <div>
            <label htmlFor="pref-view" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Default Students View
            </label>
            <select
              id="pref-view"
              value={preferences.defaultStudentsView}
              onChange={(e) =>
                updatePreferences({ defaultStudentsView: e.target.value as 'table' | 'cards' })
              }
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-main)',
              }}
            >
              <option value="table">Table View</option>
              <option value="cards">Card Grid</option>
            </select>
          </div>

          <div>
            <label htmlFor="pref-pagesize" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Rows Per Page
            </label>
            <select
              id="pref-pagesize"
              value={String(preferences.studentsPageSize)}
              onChange={(e) => updatePreferences({ studentsPageSize: Number(e.target.value) })}
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-main)',
              }}
            >
              <option value="5">5 rows</option>
              <option value="10">10 rows</option>
              <option value="20">20 rows</option>
              <option value="50">50 rows</option>
            </select>
          </div>
        </div>
      </section>

      {/* Layout & Notifications */}
      <section
        className="rounded-xl border p-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <h2 className="font-heading text-base font-semibold">Layout &amp; Notifications</h2>
        <div className="mt-4 divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
          {[
            {
              label: 'Collapsed sidebar by default',
              desc: 'Start desktop dashboard navigation in compact icon-only mode.',
              checked: preferences.sidebarCollapsed,
              onToggle: (val: boolean) => updatePreferences({ sidebarCollapsed: val }),
            },
            {
              label: 'Show activity timeline on Overview',
              desc: 'Display recent MySQL activity logs alongside student registrations.',
              checked: preferences.showActivityOnOverview,
              onToggle: (val: boolean) => updatePreferences({ showActivityOnOverview: val }),
            },
            {
              label: 'Enable notification badges',
              desc: 'Display unread notification counts in the header and sidebar.',
              checked: preferences.notificationsEnabled,
              onToggle: (val: boolean) => updatePreferences({ notificationsEnabled: val }),
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-4 py-3.5"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>
                  {item.desc}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={item.checked}
                onClick={() => item.onToggle(!item.checked)}
                className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors"
                style={{
                  backgroundColor: item.checked ? 'var(--accent-primary)' : 'var(--bg-input)',
                  border: `1px solid ${item.checked ? 'var(--accent-primary)' : 'var(--border-strong)'}`,
                }}
              >
                <span
                  className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                  style={{
                    transform: item.checked ? 'translateX(22px)' : 'translateX(3px)',
                  }}
                />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
