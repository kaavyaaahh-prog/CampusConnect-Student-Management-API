import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { DbNotice } from '../components/DbNotice';
import { TableSkeleton } from '../components/Skeletons';
import { fetchActivityLogs } from '../services/api';
import type { ActivityLog, Pagination } from '../types';
import { formatActionLabel, formatDateTime } from '../utils/format';

const ACTION_FILTERS = [
  { value: 'ALL', label: 'All Actions' },
  { value: 'STUDENT_CREATED', label: 'Student Registered' },
  { value: 'STUDENT_UPDATED', label: 'Student Updated' },
  { value: 'STUDENT_DELETED', label: 'Student Deleted' },
  { value: 'CSV_IMPORT', label: 'CSV Import' },
  { value: 'CSV_EXPORT', label: 'CSV Export' },
];

export function ActivityLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [actionFilter, setActionFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchActivityLogs({
        page,
        limit: 20,
        action: actionFilter !== 'ALL' ? actionFilter : undefined,
      });
      setLogs(res.items);
      setPagination(res.pagination);
    } catch (err) {
      setLogs([]);
      setError(err instanceof Error ? err.message : 'Unable to fetch activity logs.');
    } finally {
      setLoading(false);
    }
  }, [page, actionFilter]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Audit history recorded in the MySQL <code className="font-mono-code">activity_logs</code> table after each operation succeeds.
        </p>
        <div className="flex items-center gap-2.5">
          <select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border px-3 py-2 text-xs outline-none"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
            aria-label="Filter by activity type"
          >
            {ACTION_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={loadLogs}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {error ? (
        <DbNotice message={error} onRetry={loadLogs} />
      ) : (
        <div
          className="overflow-hidden rounded-xl border"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {loading ? (
            <TableSkeleton rows={6} />
          ) : logs.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Activity className="mx-auto h-8 w-8" style={{ color: 'var(--text-subtle)' }} />
              <p className="font-heading mt-3 text-base font-semibold">No activity logs recorded</p>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                Events appear here after students are added, edited, deleted, or imported via CSV.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead
                  className="border-b text-xs"
                  style={{
                    backgroundColor: 'var(--bg-sidebar)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-subtle)',
                  }}
                >
                  <tr>
                    <th className="px-4 py-3 font-medium">Action</th>
                    <th className="px-4 py-3 font-medium">Description</th>
                    <th className="px-4 py-3 font-medium">Student Ref</th>
                    <th className="px-4 py-3 text-right font-medium">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {logs.map((log) => (
                    <tr key={log.id} style={{ borderColor: 'var(--border-subtle)' }}>
                      <td className="px-4 py-3 text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--accent-secondary)' }}>
                        {formatActionLabel(log.action)}
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-main)' }}>
                        {log.description}
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap">
                        {log.student_id ? (
                          <Link
                            to={`/dashboard/students/${log.student_id}`}
                            className="font-mono-code hover:underline"
                            style={{ color: 'var(--accent-primary)' }}
                          >
                            #{log.student_id} {log.student_name ? `(${log.student_name})` : ''}
                          </Link>
                        ) : (
                          <span style={{ color: 'var(--text-subtle)' }}>—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-xs tabular-nums whitespace-nowrap" style={{ color: 'var(--text-subtle)' }}>
                        {formatDateTime(log.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && logs.length > 0 && (
            <div
              className="flex items-center justify-between border-t px-4 py-3 text-xs"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              <span className="tabular-nums">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} entries)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-medium disabled:opacity-40"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-medium disabled:opacity-40"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
