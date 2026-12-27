import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DbNotice } from '../components/DbNotice';
import { CardGridSkeleton } from '../components/Skeletons';
import { useTheme } from '../context/ThemeContext';
import {
  fetchAnalyticsOverview,
  fetchDepartmentAnalytics,
  fetchRegistrationTrends,
} from '../services/api';
import type { AnalyticsOverview, DepartmentStat, RegistrationTrendPoint } from '../types';

export function AnalyticsPage() {
  const { theme } = useTheme();
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [departments, setDepartments] = useState<DepartmentStat[]>([]);
  const [trends, setTrends] = useState<RegistrationTrendPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, dept, tr] = await Promise.all([
        fetchAnalyticsOverview(),
        fetchDepartmentAnalytics(),
        fetchRegistrationTrends(),
      ]);
      setOverview(ov);
      setDepartments(dept);
      setTrends(tr);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load analytics.');
      setOverview(null);
      setDepartments([]);
      setTrends([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const piePalette = [
    theme.accentPrimary,
    theme.accentSecondary,
    theme.accentTertiary,
    '#34D399',
    '#FBBF24',
    '#FB7185',
    '#60A5FA',
    '#F472B6',
  ];

  const topDept = departments[0];
  const avgPerDept =
    overview && overview.totalDepartments > 0
      ? (overview.totalStudents / overview.totalDepartments).toFixed(1)
      : '0';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          All charts are computed live from MySQL aggregation queries and update automatically as records change.
        </p>
        <button
          type="button"
          onClick={loadAnalytics}
          className="inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium hover:bg-[var(--bg-elevated)] whitespace-nowrap"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-main)',
          }}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Charts
        </button>
      </div>

      {loading && !overview ? (
        <CardGridSkeleton count={4} />
      ) : error ? (
        <DbNotice message={error} onRetry={loadAnalytics} />
      ) : overview ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border p-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Students</p>
              <p className="font-heading mt-2 text-2xl font-bold tabular-nums">{overview.totalStudents}</p>
            </div>
            <div className="rounded-xl border p-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Largest Department</p>
              <p className="font-heading mt-2 truncate text-xl font-bold">
                {topDept ? topDept.department : '—'}
              </p>
              {topDept && (
                <p className="mt-1 text-xs tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                  {topDept.count} students
                </p>
              )}
            </div>
            <div className="rounded-xl border p-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Average per Department</p>
              <p className="font-heading mt-2 text-2xl font-bold tabular-nums">{avgPerDept}</p>
            </div>
            <div className="rounded-xl border p-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>30-Day Registrations</p>
              <p className="font-heading mt-2 text-2xl font-bold tabular-nums" style={{ color: 'var(--accent-secondary)' }}>
                {overview.recentRegistrations}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Bar Chart */}
            <div className="rounded-xl border p-5 lg:col-span-7" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <h2 className="font-heading mb-4 text-base font-semibold">Students by Department (Bar Chart)</h2>
              {departments.length === 0 ? (
                <div className="flex h-72 items-center justify-center text-sm" style={{ color: 'var(--text-subtle)' }}>
                  No student records available yet.
                </div>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={departments} margin={{ top: 8, right: 8, left: -16, bottom: 24 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                      <XAxis
                        dataKey="department"
                        tick={{ fill: 'var(--text-subtle)', fontSize: 11 }}
                        axisLine={{ stroke: 'var(--border-subtle)' }}
                        tickLine={false}
                        interval={0}
                        angle={-18}
                        textAnchor="end"
                        height={54}
                      />
                      <YAxis allowDecimals={false} tick={{ fill: 'var(--text-subtle)', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        cursor={{ fill: 'var(--accent-muted)' }}
                        contentStyle={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: 'var(--border-strong)',
                          borderRadius: '8px',
                          color: 'var(--text-main)',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="count" name="Students" fill={theme.accentPrimary} radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Donut Chart */}
            <div className="rounded-xl border p-5 lg:col-span-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <h2 className="font-heading mb-4 text-base font-semibold">Academic Year Share (Donut Chart)</h2>
              {overview.yearDistribution.length === 0 ? (
                <div className="flex h-72 items-center justify-center text-sm" style={{ color: 'var(--text-subtle)' }}>
                  No academic year data available yet.
                </div>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={overview.yearDistribution}
                        dataKey="count"
                        nameKey="year"
                        cx="50%"
                        cy="46%"
                        innerRadius={58}
                        outerRadius={92}
                        paddingAngle={3}
                      >
                        {overview.yearDistribution.map((entry, idx) => (
                          <Cell key={entry.year} fill={piePalette[idx % piePalette.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: 'var(--border-strong)',
                          borderRadius: '8px',
                          color: 'var(--text-main)',
                          fontSize: '12px',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px', color: 'var(--text-muted)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Line Chart */}
            <div className="rounded-xl border p-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <h2 className="font-heading mb-4 text-base font-semibold">Monthly Registrations (Line Chart)</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trends} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: 'var(--text-subtle)', fontSize: 11 }} axisLine={{ stroke: 'var(--border-subtle)' }} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: 'var(--text-subtle)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-strong)',
                        borderRadius: '8px',
                        color: 'var(--text-main)',
                        fontSize: '12px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="registrations"
                      name="Registrations"
                      stroke={theme.accentSecondary}
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: theme.accentSecondary }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Area Chart */}
            <div className="rounded-xl border p-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <h2 className="font-heading mb-4 text-base font-semibold">Cumulative Growth (Area Chart)</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trends} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="cumGrowthFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={theme.accentPrimary} stopOpacity={0.35} />
                        <stop offset="95%" stopColor={theme.accentPrimary} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: 'var(--text-subtle)', fontSize: 11 }} axisLine={{ stroke: 'var(--border-subtle)' }} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: 'var(--text-subtle)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-strong)',
                        borderRadius: '8px',
                        color: 'var(--text-main)',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="cumulative"
                      name="Cumulative Students"
                      stroke={theme.accentPrimary}
                      strokeWidth={2}
                      fill="url(#cumGrowthFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Department Comparison Table */}
          <div className="rounded-xl border p-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
            <h2 className="font-heading mb-4 text-base font-semibold">Department Comparison</h2>
            {departments.length === 0 ? (
              <p className="text-sm" style={{ color: 'var(--text-subtle)' }}>
                Department comparisons populate once student records exist.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-subtle)' }}>
                    <tr>
                      <th className="pb-2.5 font-medium">Department</th>
                      <th className="pb-2.5 text-right font-medium">Students</th>
                      <th className="pb-2.5 text-right font-medium">Share</th>
                      <th className="pb-2.5 text-right font-medium">Avg Academic Year</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                    {departments.map((d) => {
                      const pct = overview.totalStudents
                        ? ((d.count / overview.totalStudents) * 100).toFixed(1)
                        : '0.0';
                      return (
                        <tr key={d.department} style={{ borderColor: 'var(--border-subtle)' }}>
                          <td className="py-2.5 font-medium">{d.department}</td>
                          <td className="py-2.5 text-right tabular-nums">{d.count}</td>
                          <td className="py-2.5 text-right tabular-nums" style={{ color: 'var(--accent-secondary)' }}>
                            {pct}%
                          </td>
                          <td className="py-2.5 text-right tabular-nums" style={{ color: 'var(--text-muted)' }}>
                            Year {d.avgYear}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
