import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, User, Database } from 'lucide-react';
import { fetchStudents } from '../services/api';
import type { Student } from '../types';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={idx}
            className="rounded px-0.5 font-semibold"
            style={{
              backgroundColor: 'var(--accent-muted)',
              color: 'var(--accent-secondary)',
            }}
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  );
}

const QUICK_PAGES = [
  { label: 'Overview', path: '/dashboard' },
  { label: 'Students Directory', path: '/dashboard/students' },
  { label: 'Add Student', path: '/dashboard/students/add' },
  { label: 'Analytics', path: '/dashboard/analytics' },
  { label: 'API Explorer', path: '/dashboard/api-explorer' },
  { label: 'Database Status', path: '/dashboard/database' },
  { label: 'Theme Gallery (12 Themes)', path: '/dashboard/themes' },
  { label: 'Reports', path: '/dashboard/reports' },
  { label: 'Settings', path: '/dashboard/settings' },
];

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
      setResults([]);
      setDbError(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setDbError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setDbError(null);

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetchStudents({ search: trimmed, limit: 8 });
        if (!cancelled) {
          setResults(res.items);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setResults([]);
          setDbError(err instanceof Error ? err.message : 'Unable to search student records.');
          setLoading(false);
        }
      }
    }, 240);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, open]);

  if (!open) return null;

  const matchingPages = query.trim()
    ? QUICK_PAGES.filter((p) => p.label.toLowerCase().includes(query.trim().toLowerCase()))
    : QUICK_PAGES.slice(0, 5);

  const handleNavigate = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-main)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-3 border-b px-4 py-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search students by name, ID, email, department, or year..."
            className="w-full bg-transparent text-sm outline-none placeholder:opacity-60"
            style={{ color: 'var(--text-main)' }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-md p-1 transition-opacity hover:opacity-100"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd
            className="font-mono-code hidden rounded border px-1.5 py-0.5 text-[11px] sm:inline-block"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-subtle)',
            }}
          >
            Esc
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {query.trim() && (
            <div className="mb-4">
              <div
                className="px-2 pb-2 text-xs font-medium"
                style={{ color: 'var(--text-subtle)' }}
              >
                Student Records
              </div>
              {loading && (
                <div className="space-y-2 px-2">
                  <div className="cc-skeleton h-11 rounded-lg" />
                  <div className="cc-skeleton h-11 rounded-lg" />
                </div>
              )}
              {!loading && dbError && (
                <div
                  className="flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-xs"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'rgba(245, 158, 11, 0.3)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <Database className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--status-warning)' }} />
                  <span>{dbError}</span>
                </div>
              )}
              {!loading && !dbError && results.length === 0 && (
                <p className="px-2 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>
                  No students matched &ldquo;{query.trim()}&rdquo;.
                </p>
              )}
              {!loading && !dbError && results.length > 0 && (
                <div className="space-y-1">
                  {results.map((student) => (
                    <button
                      key={student.id}
                      type="button"
                      onClick={() => handleNavigate(`/dashboard/students/${student.id}`)}
                      className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors"
                      style={{ color: 'var(--text-main)' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--bg-elevated)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <User className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            <HighlightMatch text={student.name} query={query} />{' '}
                            <span
                              className="font-mono-code text-xs font-normal tabular-nums"
                              style={{ color: 'var(--text-subtle)' }}
                            >
                              #{student.id}
                            </span>
                          </p>
                          <p className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                            <HighlightMatch text={student.email} query={query} /> ·{' '}
                            <HighlightMatch text={student.department} query={query} /> · Year {student.year}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0" style={{ color: 'var(--text-subtle)' }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {matchingPages.length > 0 && (
            <div>
              <div
                className="px-2 pb-2 text-xs font-medium"
                style={{ color: 'var(--text-subtle)' }}
              >
                Quick Navigation
              </div>
              <div className="space-y-1">
                {matchingPages.map((page) => (
                  <button
                    key={page.path}
                    type="button"
                    onClick={() => handleNavigate(page.path)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors"
                    style={{ color: 'var(--text-main)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--bg-elevated)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <span>{page.label}</span>
                    <ArrowRight className="h-3.5 w-3.5" style={{ color: 'var(--text-subtle)' }} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
