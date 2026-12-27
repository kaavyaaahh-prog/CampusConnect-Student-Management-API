import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  Database,
  FileText,
  Home,
  Keyboard,
  LayoutDashboard,
  Menu,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Terminal,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { GlobalSearchModal } from '../components/GlobalSearchModal';
import { ShortcutsModal } from '../components/ShortcutsModal';
import { useHealth } from '../context/HealthContext';
import { useSettings } from '../context/SettingsContext';
import { fetchNotifications, markNotificationRead } from '../services/api';
import type { NotificationItem } from '../types';
import { formatRelativeTime } from '../utils/format';

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

const SIDEBAR_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: 'Workspace',
    items: [
      { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
      { label: 'Students', to: '/dashboard/students', icon: Users, end: true },
      { label: 'Add Student', to: '/dashboard/students/add', icon: UserPlus },
      { label: 'Analytics', to: '/dashboard/analytics', icon: BarChart3 },
      { label: 'Reports', to: '/dashboard/reports', icon: FileText },
    ],
  },
  {
    title: 'Developer & System',
    items: [
      { label: 'API Explorer', to: '/dashboard/api-explorer', icon: Terminal },
      { label: 'Database Status', to: '/dashboard/database', icon: Database },
      { label: 'Notifications', to: '/dashboard/notifications', icon: Bell },
      { label: 'Activity Logs', to: '/dashboard/activity', icon: Activity },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { label: 'Theme Gallery', to: '/dashboard/themes', icon: Palette },
      { label: 'Settings', to: '/dashboard/settings', icon: Settings },
    ],
  },
];

function getPageTitle(pathname: string): string {
  if (pathname === '/dashboard') return 'Overview';
  if (pathname === '/dashboard/students/add') return 'Add Student';
  if (pathname.startsWith('/dashboard/students/')) return 'Student Profile';
  if (pathname === '/dashboard/students') return 'Students';
  if (pathname === '/dashboard/analytics') return 'Analytics';
  if (pathname === '/dashboard/api-explorer') return 'API Explorer';
  if (pathname === '/dashboard/database') return 'Database Status';
  if (pathname === '/dashboard/notifications') return 'Notifications';
  if (pathname === '/dashboard/activity') return 'Activity Logs';
  if (pathname === '/dashboard/reports') return 'Reports';
  if (pathname === '/dashboard/themes') return 'Theme Gallery';
  if (pathname === '/dashboard/settings') return 'Settings';
  return 'Dashboard';
}

export function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { preferences, updatePreferences } = useSettings();
  const { health, unreadNotifications, refreshUnreadCount } = useHealth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [recentNotifs, setRecentNotifs] = useState<NotificationItem[]>([]);
  const [notifError, setNotifError] = useState<string | null>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const gChordRef = useRef<number>(0);

  const collapsed = preferences.sidebarCollapsed;
  const pageTitle = getPageTitle(location.pathname);
  const showUnreadBadge = preferences.notificationsEnabled && unreadNotifications > 0;

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!notifOpen) return;
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    window.addEventListener('mousedown', onClick);
    return () => window.removeEventListener('mousedown', onClick);
  }, [notifOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        navigate('/dashboard/students/add');
        return;
      }

      if (e.key === 'Escape') {
        setNotifOpen(false);
        setMobileOpen(false);
        return;
      }

      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen(true);
        return;
      }

      const lower = e.key.toLowerCase();
      const now = Date.now();
      if (lower === 'g') {
        gChordRef.current = now;
        return;
      }
      if (now - gChordRef.current < 1000) {
        gChordRef.current = 0;
        const routeMap: Record<string, string> = {
          o: '/dashboard',
          s: '/dashboard/students',
          a: '/dashboard/analytics',
          e: '/dashboard/api-explorer',
          d: '/dashboard/database',
          t: '/dashboard/themes',
        };
        if (routeMap[lower]) {
          e.preventDefault();
          navigate(routeMap[lower]);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  const handleToggleNotif = async () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next) {
      setNotifError(null);
      try {
        const res = await fetchNotifications(6);
        setRecentNotifs(res.items);
      } catch (err) {
        setRecentNotifs([]);
        setNotifError(err instanceof Error ? err.message : 'Unable to load notifications.');
      }
    }
  };

  const handleQuickRead = async (id: number) => {
    try {
      await markNotificationRead(id);
      setRecentNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      await refreshUnreadCount();
    } catch {
      // handled silently
    }
  };

  const renderNavContent = (isMobileDrawer = false) => (
    <div className="flex h-full flex-col">
      <div
        className={`flex h-16 items-center border-b px-4 ${
          collapsed && !isMobileDrawer ? 'justify-center' : 'justify-between'
        }`}
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <Link to="/" aria-label="CampusConnect home">
          <BrandMark collapsed={collapsed && !isMobileDrawer} size="sm" />
        </Link>
        {isMobileDrawer && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5"
            style={{ color: 'var(--text-muted)' }}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {SIDEBAR_GROUPS.map((group) => (
          <div key={group.title}>
            {(!collapsed || isMobileDrawer) && (
              <p
                className="mb-1.5 px-3 text-[11px] font-medium tracking-wide"
                style={{ color: 'var(--text-subtle)' }}
              >
                {group.title}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    title={collapsed && !isMobileDrawer ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                        collapsed && !isMobileDrawer ? 'justify-center' : ''
                      } ${isActive ? '' : 'hover:bg-[var(--bg-elevated)]'}`
                    }
                    style={({ isActive }) => ({
                      backgroundColor: isActive ? 'var(--accent-muted)' : 'transparent',
                      color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)',
                    })}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {(!collapsed || isMobileDrawer) && (
                      <span className="truncate">{item.label}</span>
                    )}
                    {(!collapsed || isMobileDrawer) &&
                      item.to === '/dashboard/notifications' &&
                      showUnreadBadge && (
                        <span
                          className="font-mono-code ml-auto text-xs font-semibold tabular-nums"
                          style={{ color: 'var(--accent-secondary)' }}
                        >
                          {unreadNotifications}
                        </span>
                      )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}

        <div className="border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <Link
            to="/"
            title={collapsed && !isMobileDrawer ? 'Back to Home' : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-[var(--bg-elevated)] whitespace-nowrap ${
              collapsed && !isMobileDrawer ? 'justify-center' : ''
            }`}
            style={{ color: 'var(--text-muted)' }}
          >
            <Home className="h-4 w-4 shrink-0" />
            {(!collapsed || isMobileDrawer) && <span>Back to Home</span>}
          </Link>
        </div>
      </nav>

      {!isMobileDrawer && (
        <div className="border-t p-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            type="button"
            onClick={() => updatePreferences({ sidebarCollapsed: !collapsed })}
            className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--bg-elevated)]"
            style={{ color: 'var(--text-muted)' }}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div
      className="flex min-h-screen"
      style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}
    >
      {/* Desktop Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 border-r transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[72px]' : 'w-[252px]'
        }`}
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className="relative z-10 h-full w-64 border-r shadow-2xl"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              borderColor: 'var(--border-strong)',
            }}
          >
            {renderNavContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b px-4 backdrop-blur-lg sm:px-6"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-main) 88%, transparent)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border lg:hidden"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-main)',
              }}
              aria-label="Open navigation sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="font-heading truncate text-lg font-bold tracking-tight">
              {pageTitle}
            </h1>
            <Link
              to="/dashboard/database"
              className="font-mono-code hidden items-center gap-1.5 text-[11px] sm:inline-flex whitespace-nowrap shrink-0"
              style={{
                color: health?.database.connected
                  ? 'var(--status-success)'
                  : 'var(--status-warning)',
              }}
            >
              <span>·</span>
              <span>
                {health === null
                  ? 'Checking MySQL'
                  : health.database.connected
                  ? 'MySQL Connected'
                  : 'MySQL Disconnected'}
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs transition-colors hover:bg-[var(--bg-elevated)] whitespace-nowrap"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
              aria-label="Open global search"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Search students...</span>
              <kbd
                className="font-mono-code hidden rounded border px-1 py-0.5 text-[10px] md:inline"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-subtle)',
                }}
              >
                ⌘K
              </kbd>
            </button>

            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={handleToggleNotif}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors hover:bg-[var(--bg-elevated)]"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-main)',
                }}
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {showUnreadBadge && (
                  <span
                    className="font-mono-code absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--button-text)',
                    }}
                  >
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border shadow-2xl"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-strong)',
                  }}
                >
                  <div
                    className="flex items-center justify-between border-b px-4 py-3"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="font-heading text-sm font-bold">Notifications</span>
                    <Link
                      to="/dashboard/notifications"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-medium hover:underline"
                      style={{ color: 'var(--accent-tertiary)' }}
                    >
                      View all
                    </Link>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {notifError ? (
                      <p className="p-4 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                        {notifError}
                      </p>
                    ) : recentNotifs.length === 0 ? (
                      <p className="p-4 text-xs" style={{ color: 'var(--text-muted)' }}>
                        No notifications yet.
                      </p>
                    ) : (
                      <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                        {recentNotifs.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => !n.is_read && handleQuickRead(n.id)}
                            className="block w-full px-4 py-3 text-left transition-colors hover:bg-[var(--bg-elevated)]"
                            style={{ borderColor: 'var(--border-subtle)' }}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="truncate text-xs font-semibold"
                                style={{
                                  color: n.is_read ? 'var(--text-muted)' : 'var(--text-main)',
                                }}
                              >
                                {n.title}
                              </span>
                              <span className="shrink-0 text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                                {formatRelativeTime(n.created_at)}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-2 text-xs" style={{ color: 'var(--text-subtle)' }}>
                              {n.message}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/dashboard/themes"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors hover:bg-[var(--bg-elevated)]"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-main)',
              }}
              aria-label="Open Theme Gallery"
              title="Theme Gallery (12 themes)"
            >
              <Palette className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              className="hidden h-9 w-9 items-center justify-center rounded-lg border transition-colors hover:bg-[var(--bg-elevated)] sm:inline-flex"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-main)',
              }}
              aria-label="Keyboard shortcuts"
              title="Keyboard shortcuts (?)"
            >
              <Keyboard className="h-4 w-4" />
            </button>

            <Link
              to="/dashboard/settings"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors hover:bg-[var(--bg-elevated)]"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-main)',
              }}
              aria-label="Settings"
              title="Settings"
            >
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </header>

        <main
          key={location.pathname}
          className="cc-page-enter mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          <Outlet />
        </main>
      </div>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  );
}
