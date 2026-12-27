import { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck, RefreshCw, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DbNotice } from '../components/DbNotice';
import { useHealth } from '../context/HealthContext';
import { useToast } from '../context/ToastContext';
import {
  clearNotifications,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/api';
import type { NotificationItem } from '../types';
import { formatDateTime } from '../utils/format';

export function NotificationsPage() {
  const { showToast } = useToast();
  const { refreshUnreadCount } = useHealth();

  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clearOpen, setClearOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchNotifications(100);
      setItems(res.items);
      setUnreadCount(res.unreadCount);
    } catch (err) {
      setItems([]);
      setError(err instanceof Error ? err.message : 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (id: number) => {
    try {
      await markNotificationRead(id);
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, is_read: true } : item)));
      setUnreadCount((c) => Math.max(0, c - 1));
      await refreshUnreadCount();
    } catch (err) {
      showToast('error', 'Action failed', err instanceof Error ? err.message : 'Could not update notification.');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setItems((prev) => prev.map((item) => ({ ...item, is_read: true })));
      setUnreadCount(0);
      await refreshUnreadCount();
      showToast('success', 'All caught up', 'All notifications marked as read.');
    } catch (err) {
      showToast('error', 'Action failed', err instanceof Error ? err.message : 'Could not update notifications.');
    }
  };

  const handleClearAll = async () => {
    setClearing(true);
    try {
      await clearNotifications();
      setItems([]);
      setUnreadCount(0);
      setClearOpen(false);
      await refreshUnreadCount();
      showToast('success', 'Notifications cleared', 'All notifications removed from MySQL.');
    } catch (err) {
      showToast('error', 'Clear failed', err instanceof Error ? err.message : 'Could not clear notifications.');
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm tabular-nums" style={{ color: 'var(--text-muted)' }}>
          {error ? 'Notification feed requires an active MySQL connection.' : `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadNotifications}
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
          <button
            type="button"
            disabled={unreadCount === 0}
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium disabled:opacity-40"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </button>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => setClearOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium disabled:opacity-40"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--status-danger)',
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear all
          </button>
        </div>
      </div>

      {error ? (
        <DbNotice message={error} onRetry={loadNotifications} />
      ) : (
        <div
          className="overflow-hidden rounded-xl border"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {loading ? (
            <div className="space-y-3 p-5">
              <div className="cc-skeleton h-16 rounded-lg" />
              <div className="cc-skeleton h-16 rounded-lg" />
              <div className="cc-skeleton h-16 rounded-lg" />
            </div>
          ) : items.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Bell className="mx-auto h-8 w-8" style={{ color: 'var(--text-subtle)' }} />
              <p className="font-heading mt-3 text-base font-semibold">No notifications</p>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                Alerts are generated automatically when students are registered, updated, deleted, or imported.
              </p>
            </div>
          ) : (
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: item.is_read ? 'transparent' : 'var(--accent-muted)',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold" style={{ color: 'var(--text-main)' }}>
                        {item.title}
                      </h3>
                      <span className="text-xs" style={{ color: 'var(--text-subtle)' }}>
                        · {item.is_read ? 'Read' : 'Unread'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                      {item.message}
                    </p>
                    <p className="mt-1.5 text-xs tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                      {formatDateTime(item.created_at)}
                    </p>
                  </div>
                  {!item.is_read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(item.id)}
                      className="rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
                      style={{
                        backgroundColor: 'var(--bg-card)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-main)',
                      }}
                    >
                      Mark read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={clearOpen}
        title="Clear All Notifications"
        description="Delete all notification records permanently from MySQL?"
        confirmLabel="Clear All"
        busy={clearing}
        onConfirm={handleClearAll}
        onCancel={() => setClearOpen(false)}
      />
    </div>
  );
}
