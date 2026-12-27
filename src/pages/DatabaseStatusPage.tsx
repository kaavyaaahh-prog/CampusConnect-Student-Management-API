import { CheckCircle2, Database, RefreshCw, Server, XCircle } from 'lucide-react';
import { useHealth } from '../context/HealthContext';
import { formatDateTime } from '../utils/format';

export function DatabaseStatusPage() {
  const { health, checking, refreshHealth } = useHealth();

  const db = health?.database;
  const api = health?.api;

  const tableRows = [
    { name: 'students', present: Boolean(db?.tables.students), desc: 'Primary student records table' },
    { name: 'activity_logs', present: Boolean(db?.tables.activity_logs), desc: 'Auditable operations log with FK' },
    { name: 'notifications', present: Boolean(db?.tables.notifications), desc: 'Persistent notification queue' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Real-time diagnostic check powered by <code className="font-mono-code">GET /api/health</code>. Never reports connected when MySQL is unreachable.
        </p>
        <button
          type="button"
          onClick={() => void refreshHealth()}
          disabled={checking}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-opacity hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--button-text)',
          }}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
          {checking ? 'Checking...' : 'Run Health Check'}
        </button>
      </div>

      {/* Primary Status Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div
          className="rounded-xl border p-6"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Database className="h-5 w-5" style={{ color: 'var(--accent-primary)' }} />
              <h2 className="font-heading text-base font-semibold">MySQL Database</h2>
            </div>
            {db?.connected ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--status-success)' }}>
                <CheckCircle2 className="h-4 w-4" />
                Connected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--status-danger)' }}>
                <XCircle className="h-4 w-4" />
                Disconnected
              </span>
            )}
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-4 text-xs">
            <div>
              <dt style={{ color: 'var(--text-subtle)' }}>Database Name</dt>
              <dd className="font-mono-code mt-1 font-medium">{db?.database || 'campusconnect_db'}</dd>
            </div>
            <div>
              <dt style={{ color: 'var(--text-subtle)' }}>Host / Port</dt>
              <dd className="font-mono-code mt-1 font-medium tabular-nums">
                {db?.host || 'Not configured'}:{db?.port || 3306}
              </dd>
            </div>
            <div>
              <dt style={{ color: 'var(--text-subtle)' }}>Ping Latency</dt>
              <dd className="font-mono-code mt-1 font-medium tabular-nums">
                {db?.latencyMs !== null && db?.latencyMs !== undefined ? `${db.latencyMs} ms` : '—'}
              </dd>
            </div>
            <div>
              <dt style={{ color: 'var(--text-subtle)' }}>MySQL Version</dt>
              <dd className="font-mono-code mt-1 font-medium">{db?.serverVersion || '—'}</dd>
            </div>
            <div>
              <dt style={{ color: 'var(--text-subtle)' }}>TLS / SSL</dt>
              <dd className="mt-1 font-medium">{db?.ssl ? 'Enabled' : 'Disabled'}</dd>
            </div>
            <div>
              <dt style={{ color: 'var(--text-subtle)' }}>Last Successful Check</dt>
              <dd className="mt-1 font-medium tabular-nums">
                {db?.lastSuccessfulCheck ? formatDateTime(db.lastSuccessfulCheck) : 'Never'}
              </dd>
            </div>
          </dl>
        </div>

        <div
          className="rounded-xl border p-6"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Server className="h-5 w-5" style={{ color: 'var(--accent-secondary)' }} />
              <h2 className="font-heading text-base font-semibold">Express Backend API</h2>
            </div>
            {api?.status === 'online' ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--status-success)' }}>
                <CheckCircle2 className="h-4 w-4" />
                Online
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--status-danger)' }}>
                <XCircle className="h-4 w-4" />
                Unreachable
              </span>
            )}
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-4 text-xs">
            <div>
              <dt style={{ color: 'var(--text-subtle)' }}>Environment</dt>
              <dd className="font-mono-code mt-1 font-medium">{api?.environment || 'unknown'}</dd>
            </div>
            <div>
              <dt style={{ color: 'var(--text-subtle)' }}>Uptime</dt>
              <dd className="font-mono-code mt-1 font-medium tabular-nums">
                {api ? `${api.uptimeSeconds}s` : '—'}
              </dd>
            </div>
            <div>
              <dt style={{ color: 'var(--text-subtle)' }}>Last Check</dt>
              <dd className="mt-1 font-medium tabular-nums">
                {db?.lastCheckedAt ? formatDateTime(db.lastCheckedAt) : '—'}
              </dd>
            </div>
            <div>
              <dt style={{ color: 'var(--text-subtle)' }}>Pool Limit</dt>
              <dd className="font-mono-code mt-1 font-medium tabular-nums">
                {db?.connectionLimit ?? 10} connections
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Diagnostic Error */}
      {db?.error && (
        <div
          className="rounded-xl border p-5"
          style={{
            backgroundColor: 'rgba(245, 158, 11, 0.08)',
            borderColor: 'rgba(245, 158, 11, 0.35)',
          }}
        >
          <h3 className="font-heading text-sm font-semibold" style={{ color: 'var(--status-warning)' }}>
            Connection Diagnostics
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-main)' }}>
            {db.error}
          </p>
        </div>
      )}

      {/* Schema Tables Verification */}
      <div
        className="rounded-xl border p-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <h3 className="font-heading text-base font-semibold">Required Schema Tables</h3>
        <div className="mt-4 divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
          {tableRows.map((row) => (
            <div key={row.name} className="flex items-center justify-between gap-4 py-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <div>
                <code className="font-mono-code text-sm font-medium">{row.name}</code>
                <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>
                  {row.desc}
                </p>
              </div>
              <span
                className="text-xs font-medium"
                style={{
                  color: db?.connected
                    ? row.present
                      ? 'var(--status-success)'
                      : 'var(--status-warning)'
                    : 'var(--text-subtle)',
                }}
              >
                {db?.connected ? (row.present ? 'Present' : 'Missing') : 'Unchecked'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Local Setup Reference */}
      <div
        className="rounded-xl border p-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <h3 className="font-heading text-base font-semibold">Connect Your MySQL 8 Database</h3>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
          1. Import the schema into your local or hosted MySQL 8 instance:
        </p>
        <pre
          className="font-mono-code mt-2 overflow-x-auto rounded-lg border p-3.5 text-xs"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--accent-secondary)',
          }}
        >
          mysql -u root -p &lt; database/schema.sql
        </pre>
        <p className="mt-4 text-sm" style={{ color: 'var(--text-muted)' }}>
          2. Configure your backend <code className="font-mono-code">.env</code> file (see <code className="font-mono-code">.env.example</code>):
        </p>
        <pre
          className="font-mono-code mt-2 overflow-x-auto rounded-lg border p-3.5 text-xs leading-relaxed"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-main)',
          }}
        >
{`DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=campusconnect_db
DB_SSL=false`}
        </pre>
      </div>
    </div>
  );
}
