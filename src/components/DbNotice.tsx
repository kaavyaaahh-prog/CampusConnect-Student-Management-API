import { Database, RefreshCw, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useHealth } from '../context/HealthContext';

interface DbNoticeProps {
  message?: string;
  compact?: boolean;
  onRetry?: () => void;
}

export function DbNotice({ message, compact = false, onRetry }: DbNoticeProps) {
  const { health, checking, refreshHealth } = useHealth();

  const handleRetry = async () => {
    await refreshHealth();
    onRetry?.();
  };

  const displayError =
    message ||
    health?.database.error ||
    'MySQL connection is not configured or unreachable. Configure DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, and DB_NAME in your environment to enable live records.';

  if (compact) {
    return (
      <div
        className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'rgba(245, 158, 11, 0.35)',
        }}
      >
        <div className="flex items-start gap-3">
          <Database className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--status-warning)' }} />
          <div className="min-w-0">
            <p className="text-sm font-medium" style={{ color: 'var(--text-main)' }}>
              MySQL database disconnected
            </p>
            <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {displayError}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRetry}
            disabled={checking}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-main)',
            }}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
            Retry
          </button>
          <Link
            to="/dashboard/database"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--button-text)',
            }}
          >
            Setup Guide
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl border p-8 text-center"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div
        className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border"
        style={{
          backgroundColor: 'rgba(245, 158, 11, 0.1)',
          borderColor: 'rgba(245, 158, 11, 0.3)',
          color: 'var(--status-warning)',
        }}
      >
        <Database className="h-5 w-5" />
      </div>
      <h3 className="font-heading text-lg font-semibold" style={{ color: 'var(--text-main)' }}>
        MySQL Database Not Connected
      </h3>
      <p
        className="mx-auto mt-2 max-w-xl text-sm leading-relaxed"
        style={{ color: 'var(--text-muted)' }}
      >
        {displayError}
      </p>
      <p
        className="font-mono-code mx-auto mt-3 max-w-xl rounded-lg border px-3 py-2 text-xs"
        style={{
          backgroundColor: 'var(--bg-input)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--accent-secondary)',
        }}
      >
        mysql -u root -p &lt; database/schema.sql
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleRetry}
          disabled={checking}
          className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-main)',
          }}
        >
          <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
          {checking ? 'Checking Connection...' : 'Retry Connection'}
        </button>
        <Link
          to="/dashboard/database"
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-opacity hover:opacity-90"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--button-text)',
          }}
        >
          View Database Status
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
