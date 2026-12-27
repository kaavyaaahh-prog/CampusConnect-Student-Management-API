import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Building2,
  Calendar,
  Database,
  RefreshCw,
  Server,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DbNotice } from '../components/DbNotice';
import { CardGridSkeleton } from '../components/Skeletons';
import { useHealth } from '../context/HealthContext';
import { useSettings } from '../context/SettingsContext';
import {
  fetchAnalyticsOverview,
  fetchDepartmentAnalytics,
  fetchRegistrationTrends,
} from '../services/api';
import type { AnalyticsOverview, DepartmentStat, RegistrationTrendPoint } from '../types';
import { formatActionLabel, formatDate, formatRelativeTime } from '../utils/format';

export function OverviewPage() {
  const { health, refreshHealth } = useHealth();
  const { preferences } = useSettings();

  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [departments, setDepartments] = useState<DepartmentStat[]>([]);
  const [trends, setTrends] = useState<RegistrationTrendPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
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
      setOverview(null);
      setDepartments([]);
      setTrends([]);
      setError(err instanceof Error ? err.message : 'Unable to fetch analytics overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleRefreshAll = async () => {
    await refreshHealth();
    await loadData();
  };

  const statCards = [
    {
      label: 'Total Students',
      value: overview ? overview.totalStudents.toLocaleString() : '—',
      icon: Users,
      note: 'Stored in MySQL students table',
    },
    {
      label: 'Total Departments',
      value: overview ? overview.totalDepartments.toLocaleString() : '—',
      icon: Building2,
      note: 'Distinct active departments',
    },
    {
      label: 'Academic Years',
      value: overview ? overview.totalAcademicYears.toLocaleString() : '—',
      icon: Calendar,
      note: 'Years represented in records',
    },
    {
      label: 'Recent Registrations',
      value: overview ? overview.recentRegistrations.toLocaleString() : '—',
      icon: UserPlus,
      note: 'Joined in the last 30 days',
    },
    {
      label: 'Database Status',
      value: health === null ? 'Checking' : health.database.connected ? 'Connected' : 'Disconnected',
      icon: Database,
      valueColor: health?.database.connected ? 'var(--status-success)' : 'var(--status-warning)',
      note: health?.database.database || 'campusconnect_db',
    },
    {
      label: 'API Health',
      value: health?.api.status === 'online' ? 'Online' : 'Offline',
      icon: Server,
      valueColor: health?.api.status === 'online' ? 'var(--status-success)' : 'var(--status-danger)',
      note:
        health?.database.latencyMs !== null && health?.database.latencyMs !== undefined
          ? `DB ping ${health.database.latencyMs} ms`
          : 'Express REST API',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Live operational metrics pulled directly from your Express API and MySQL database.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefreshAll}
            className="inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors hover:bg-[var(--bg-elevated)] whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
            to="/dashboard/students/add"
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-opacity hover:opacity-90 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--button-text)',
            }}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Add Student
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      {loading && !overview ? (
        <CardGridSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="cc-surface cc-surface-hover rounded-2xl p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    {card.label}
                  </span>
                  <Icon className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                </div>
                <p
                  className="font-heading mt-3 text-3xl font-extrabold tabular-nums"
                  style={{ color: card.valueColor || 'var(--text-main)' }}
                >
                  {card.value}
                </p>
                <p className="mt-1.5 text-xs" style={{ color: 'var(--text-subtle)' }}>
                  {card.note}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {error && <DbNotice message={error} onRetry={handleRefreshAll} />}

      {!error && overview && (
        <>
          {/* Charts Row */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div
              className="rounded-xl border p-5 lg:col-span-7"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-heading text-base font-semibold">Department Distribution</h2>
                <Link
                  to="/dashboard/analytics"
                  className="text-xs font-medium hover:underline"
                  style={{ color: 'var(--accent-secondary)' }}
                >
                  Full analytics
                </Link>
              </div>
              {departments.length === 0 ? (
                <div className="flex h-64 items-center justify-center text-sm" style={{ color: 'var(--text-subtle)' }}>
                  Add students to view department distribution.
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={departments} margin={{ top: 8, right: 8, left: -16, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                      <XAxis
                        dataKey="department"
                        tick={{ fill: 'var(--text-subtle)', fontSize: 11 }}
                        axisLine={{ stroke: 'var(--border-subtle)' }}
                        tickLine={false}
                        interval={0}
                        angle={-18}
                        textAnchor="end"
                        height={48}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: 'var(--text-subtle)', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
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
                      <Bar dataKey="count" name="Students" fill="var(--accent-primary)" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div
              className="rounded-xl border p-5 lg:col-span-5"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <h2 className="font-heading mb-4 text-base font-semibold">Academic Year Distribution</h2>
              {overview.yearDistribution.length === 0 ? (
                <div className="flex h-64 items-center justify-center text-sm" style={{ color: 'var(--text-subtle)' }}>
                  No academic year data yet.
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={overview.yearDistribution} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                      <XAxis
                        dataKey="year"
                        tick={{ fill: 'var(--text-subtle)', fontSize: 11 }}
                        axisLine={{ stroke: 'var(--border-subtle)' }}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: 'var(--text-subtle)', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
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
                      <Bar dataKey="count" name="Students" fill="var(--accent-secondary)" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Monthly Trend */}
          <div
            className="rounded-xl border p-5"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <h2 className="font-heading mb-4 text-base font-semibold">
              Monthly Registration Trends (Last 12 Months)
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trends} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="overviewRegFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: 'var(--text-subtle)', fontSize: 11 }}
                    axisLine={{ stroke: 'var(--border-subtle)' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: 'var(--text-subtle)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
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
                    dataKey="registrations"
                    name="New Registrations"
                    stroke="var(--accent-primary)"
                    strokeWidth={2}
                    fill="url(#overviewRegFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bottom Split: Recent Students + Recent Activity */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div
              className={`rounded-xl border p-5 ${
                preferences.showActivityOnOverview ? 'lg:col-span-7' : 'lg:col-span-12'
              }`}
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-heading text-base font-semibold">Recent Student Registrations</h2>
                <Link
                  to="/dashboard/students"
                  className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                  style={{ color: 'var(--accent-secondary)' }}
                >
                  View directory
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {overview.recentStudents.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    No student records found yet.
                  </p>
                  <Link
                    to="/dashboard/students/add"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    Register your first student
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead style={{ color: 'var(--text-subtle)' }}>
                      <tr className="border-b text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                        <th className="pb-2.5 pr-3 font-medium">Name</th>
                        <th className="pb-2.5 pr-3 font-medium">Department</th>
                        <th className="pb-2.5 pr-3 font-medium">Year</th>
                        <th className="pb-2.5 text-right font-medium">Registered</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                      {overview.recentStudents.map((s) => (
                        <tr key={s.id} style={{ borderColor: 'var(--border-subtle)' }}>
                          <td className="py-2.5 pr-3">
                            <Link
                              to={`/dashboard/students/${s.id}`}
                              className="font-medium hover:underline"
                              style={{ color: 'var(--text-main)' }}
                            >
                              {s.name}
                            </Link>
                          </td>
                          <td className="py-2.5 pr-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                            {s.department}
                          </td>
                          <td className="py-2.5 pr-3 text-xs tabular-nums" style={{ color: 'var(--accent-secondary)' }}>
                            Year {s.year}
                          </td>
                          <td className="py-2.5 text-right text-xs tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                            {formatDate(s.created_at, preferences.dateFormat)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {preferences.showActivityOnOverview && (
              <div
                className="rounded-xl border p-5 lg:col-span-5"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-heading text-base font-semibold">Recent Activity</h2>
                  <Link
                    to="/dashboard/activity"
                    className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                    style={{ color: 'var(--accent-secondary)' }}
                  >
                    View all
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                {overview.recentActivities.length === 0 ? (
                  <p className="py-10 text-center text-sm" style={{ color: 'var(--text-subtle)' }}>
                    Activity entries appear after operations succeed.
                  </p>
                ) : (
                  <ul className="space-y-3.5">
                    {overview.recentActivities.map((act) => (
                      <li key={act.id} className="flex items-start gap-3">
                        <Activity className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold" style={{ color: 'var(--text-main)' }}>
                              {formatActionLabel(act.action)}
                            </span>
                            <span className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                              {formatRelativeTime(act.created_at)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                            {act.description}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
