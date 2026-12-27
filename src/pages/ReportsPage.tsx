import { useCallback, useEffect, useState } from 'react';
import { Download, Printer, RefreshCw } from 'lucide-react';
import { DbNotice } from '../components/DbNotice';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { downloadStudentsCsv, fetchReportsSummary } from '../services/api';
import { DEPARTMENTS, type ReportSummary } from '../types';
import { formatDate, formatDateTime } from '../utils/format';

type ReportTab = 'directory' | 'department' | 'year' | 'registration';

export function ReportsPage() {
  const { preferences } = useSettings();
  const { showToast } = useToast();

  const [tab, setTab] = useState<ReportTab>('directory');
  const [department, setDepartment] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [report, setReport] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchReportsSummary({
        department: department !== 'ALL' ? department : undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      });
      setReport(data);
    } catch (err) {
      setReport(null);
      setError(err instanceof Error ? err.message : 'Unable to generate report.');
    } finally {
      setLoading(false);
    }
  }, [department, dateFrom, dateTo]);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      await downloadStudentsCsv({
        department: department !== 'ALL' ? department : undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      });
      showToast('success', 'Report exported', 'Filtered report CSV downloaded.');
    } catch (err) {
      showToast('error', 'Export failed', err instanceof Error ? err.message : 'Unable to export CSV.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Generate live student directory, department, academic year, and registration reports from MySQL.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadReport}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            disabled={!report}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium disabled:opacity-40"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={exporting || !report}
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium disabled:opacity-50"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--button-text)',
            }}
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div
        className="no-print grid grid-cols-1 gap-3 rounded-xl border p-4 md:grid-cols-12"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="md:col-span-4">
          <label className="mb-1 block text-[11px]" style={{ color: 'var(--text-subtle)' }}>
            Department
          </label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
          >
            <option value="ALL">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-4">
          <label className="mb-1 block text-[11px]" style={{ color: 'var(--text-subtle)' }}>
            Registered From
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
          />
        </div>
        <div className="md:col-span-4">
          <label className="mb-1 block text-[11px]" style={{ color: 'var(--text-subtle)' }}>
            Registered To
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
          />
        </div>
      </div>

      {/* Report Tabs */}
      <div className="no-print flex flex-wrap gap-1.5 rounded-xl border p-1.5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
        {[
          { id: 'directory', label: 'Student Directory' },
          { id: 'department', label: 'Department Summary' },
          { id: 'year', label: 'Academic Year Summary' },
          { id: 'registration', label: 'Registration Report' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as ReportTab)}
            className="rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap"
            style={{
              backgroundColor: tab === item.id ? 'var(--accent-muted)' : 'transparent',
              color: tab === item.id ? 'var(--accent-primary)' : 'var(--text-muted)',
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error ? (
        <DbNotice message={error} onRetry={loadReport} />
      ) : loading ? (
        <div className="cc-skeleton h-72 rounded-xl" />
      ) : report ? (
        <div
          className="rounded-xl border p-6"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
            <div>
              <h2 className="font-heading text-lg font-semibold">
                {tab === 'directory' && 'Student Directory Report'}
                {tab === 'department' && 'Department Summary Report'}
                {tab === 'year' && 'Academic Year Summary Report'}
                {tab === 'registration' && 'Monthly Registration Report'}
              </h2>
              <p className="mt-0.5 text-xs tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                Generated {formatDateTime(report.generatedAt)} · {report.totalStudents} matching student{report.totalStudents === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          {tab === 'directory' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-subtle)' }}>
                  <tr>
                    <th className="pb-2.5 pr-3 font-medium">ID</th>
                    <th className="pb-2.5 pr-3 font-medium">Name</th>
                    <th className="pb-2.5 pr-3 font-medium">Email</th>
                    <th className="pb-2.5 pr-3 font-medium">Department</th>
                    <th className="pb-2.5 pr-3 font-medium">Year</th>
                    <th className="pb-2.5 text-right font-medium">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {report.students.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-sm" style={{ color: 'var(--text-subtle)' }}>
                        No records match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    report.students.map((s) => (
                      <tr key={s.id} style={{ borderColor: 'var(--border-subtle)' }}>
                        <td className="font-mono-code py-2.5 pr-3 text-xs tabular-nums" style={{ color: 'var(--text-subtle)' }}>#{s.id}</td>
                        <td className="py-2.5 pr-3 font-medium">{s.name}</td>
                        <td className="py-2.5 pr-3 text-xs" style={{ color: 'var(--text-muted)' }}>{s.email}</td>
                        <td className="py-2.5 pr-3 text-xs" style={{ color: 'var(--text-muted)' }}>{s.department}</td>
                        <td className="py-2.5 pr-3 text-xs tabular-nums">Year {s.year}</td>
                        <td className="py-2.5 text-right text-xs tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                          {formatDate(s.created_at, preferences.dateFormat)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'department' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-subtle)' }}>
                  <tr>
                    <th className="pb-2.5 font-medium">Department</th>
                    <th className="pb-2.5 text-right font-medium">Student Count</th>
                    <th className="pb-2.5 text-right font-medium">Share (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {report.byDepartment.map((row) => (
                    <tr key={row.department} style={{ borderColor: 'var(--border-subtle)' }}>
                      <td className="py-2.5 font-medium">{row.department}</td>
                      <td className="py-2.5 text-right tabular-nums">{row.count}</td>
                      <td className="py-2.5 text-right tabular-nums" style={{ color: 'var(--accent-secondary)' }}>{row.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'year' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-subtle)' }}>
                  <tr>
                    <th className="pb-2.5 font-medium">Academic Year</th>
                    <th className="pb-2.5 text-right font-medium">Student Count</th>
                    <th className="pb-2.5 text-right font-medium">Share (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {report.byYear.map((row) => (
                    <tr key={row.year} style={{ borderColor: 'var(--border-subtle)' }}>
                      <td className="py-2.5 font-medium">{row.label}</td>
                      <td className="py-2.5 text-right tabular-nums">{row.count}</td>
                      <td className="py-2.5 text-right tabular-nums" style={{ color: 'var(--accent-secondary)' }}>{row.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'registration' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-subtle)' }}>
                  <tr>
                    <th className="pb-2.5 font-medium">Month</th>
                    <th className="pb-2.5 text-right font-medium">Registrations</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {report.byMonth.map((row) => (
                    <tr key={row.month} style={{ borderColor: 'var(--border-subtle)' }}>
                      <td className="font-mono-code py-2.5">{row.month}</td>
                      <td className="py-2.5 text-right tabular-nums">{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
