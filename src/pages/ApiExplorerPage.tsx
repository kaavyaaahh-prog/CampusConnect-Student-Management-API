import { useState } from 'react';
import { Play, Copy, Check } from 'lucide-react';
import { executeExplorerRequest } from '../services/api';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface EndpointPreset {
  id: string;
  method: HttpMethod;
  path: string;
  description: string;
  sampleBody?: string;
}

const ENDPOINT_PRESETS: EndpointPreset[] = [
  {
    id: 'health',
    method: 'GET',
    path: '/api/health',
    description: 'Check Express server health and live MySQL connection state.',
  },
  {
    id: 'list-students',
    method: 'GET',
    path: '/api/students?page=1&limit=10',
    description: 'Retrieve paginated student list with optional search and filters.',
  },
  {
    id: 'get-student',
    method: 'GET',
    path: '/api/students/1',
    description: 'Retrieve a single student record and related activity logs.',
  },
  {
    id: 'create-student',
    method: 'POST',
    path: '/api/students',
    description: 'Register a new student in MySQL.',
    sampleBody: JSON.stringify(
      {
        name: 'Aarav Mehta',
        email: 'aarav.mehta@campus.edu',
        department: 'Computer Science',
        year: 3,
        phone: '+1-555-0101',
      },
      null,
      2
    ),
  },
  {
    id: 'update-student',
    method: 'PUT',
    path: '/api/students/1',
    description: 'Update an existing student record by ID.',
    sampleBody: JSON.stringify(
      {
        name: 'Aarav Mehta',
        email: 'aarav.mehta@campus.edu',
        department: 'Data Science',
        year: 4,
        phone: '+1-555-0199',
      },
      null,
      2
    ),
  },
  {
    id: 'delete-student',
    method: 'DELETE',
    path: '/api/students/1',
    description: 'Delete a student record by ID from MySQL.',
  },
  {
    id: 'analytics-overview',
    method: 'GET',
    path: '/api/analytics/overview',
    description: 'Fetch totals, academic year breakdown, recent students, and activity.',
  },
  {
    id: 'analytics-depts',
    method: 'GET',
    path: '/api/analytics/departments',
    description: 'Fetch department-wise student counts and average academic year.',
  },
  {
    id: 'analytics-reg',
    method: 'GET',
    path: '/api/analytics/registrations',
    description: 'Fetch 12-month monthly and cumulative registration trends.',
  },
  {
    id: 'activity-logs',
    method: 'GET',
    path: '/api/activity-logs?page=1&limit=20',
    description: 'Retrieve recent MySQL activity logs.',
  },
  {
    id: 'notifications',
    method: 'GET',
    path: '/api/notifications',
    description: 'Retrieve notifications and unread count.',
  },
  {
    id: 'read-notif',
    method: 'PUT',
    path: '/api/notifications/1/read',
    description: 'Mark a notification as read.',
  },
  {
    id: 'csv-export',
    method: 'GET',
    path: '/api/students/export',
    description: 'Export all student records as CSV.',
  },
];

function methodColor(method: HttpMethod): string {
  switch (method) {
    case 'GET':
      return '#34D399';
    case 'POST':
      return '#A78BFA';
    case 'PUT':
      return '#FBBF24';
    case 'DELETE':
      return '#FB7185';
  }
}

export function ApiExplorerPage() {
  const [selectedId, setSelectedId] = useState(ENDPOINT_PRESETS[0].id);
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [path, setPath] = useState('/api/health');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [response, setResponse] = useState<{
    status: number;
    statusText: string;
    durationMs: number;
    bodyText: string;
    ok: boolean;
    headers: Record<string, string>;
  } | null>(null);

  const selectPreset = (preset: EndpointPreset) => {
    setSelectedId(preset.id);
    setMethod(preset.method);
    setPath(preset.path);
    setBody(preset.sampleBody || '');
    setResponse(null);
  };

  const handleSend = async () => {
    setSending(true);
    const result = await executeExplorerRequest({ method, path, body });
    setResponse(result);
    setSending(false);
  };

  const handleCopy = async () => {
    if (!response) return;
    try {
      await navigator.clipboard.writeText(response.bodyText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-5">
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
        Send live HTTP requests directly to the Express backend API. Responses, status codes, and latency reflect actual server execution.
      </p>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Preset List */}
        <div
          className="rounded-xl border p-3 lg:col-span-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <p className="px-2 pb-2 text-xs font-semibold" style={{ color: 'var(--text-subtle)' }}>
            Available Endpoints
          </p>
          <div className="max-h-[600px] space-y-1 overflow-y-auto">
            {ENDPOINT_PRESETS.map((ep) => {
              const active = selectedId === ep.id;
              return (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => selectPreset(ep)}
                  className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-muted)' : 'transparent',
                  }}
                >
                  <span
                    className="font-mono-code mt-0.5 w-14 shrink-0 text-[11px] font-bold"
                    style={{ color: methodColor(ep.method) }}
                  >
                    {ep.method}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className="font-mono-code truncate text-xs font-medium"
                      style={{ color: 'var(--text-main)' }}
                    >
                      {ep.path}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                      {ep.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Request / Response Panel */}
        <div className="space-y-5 lg:col-span-8">
          <div
            className="rounded-xl border p-5"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex flex-col gap-3 sm:flex-row">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as HttpMethod)}
                className="font-mono-code rounded-lg border px-3 py-2.5 text-sm font-semibold outline-none sm:w-28"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: methodColor(method),
                }}
                aria-label="HTTP Method"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
              <input
                type="text"
                value={path}
                onChange={(e) => setPath(e.target.value)}
                className="font-mono-code flex-1 rounded-lg border px-3.5 py-2.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-main)',
                }}
                placeholder="/api/students"
              />
              <button
                type="button"
                disabled={sending}
                onClick={handleSend}
                className="inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--button-text)',
                }}
              >
                <Play className="h-4 w-4" />
                {sending ? 'Sending...' : 'Send Request'}
              </button>
            </div>

            {(method === 'POST' || method === 'PUT') && (
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  JSON Request Body
                </label>
                <textarea
                  rows={8}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="font-mono-code w-full rounded-lg border p-3 text-xs leading-relaxed outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-main)',
                  }}
                />
              </div>
            )}
          </div>

          {/* Response Viewer */}
          <div
            className="rounded-xl border p-5"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-semibold" style={{ color: 'var(--text-main)' }}>
                  Response
                </span>
                {response && (
                  <>
                    <span
                      className="font-mono-code font-semibold tabular-nums"
                      style={{
                        color: response.ok
                          ? 'var(--status-success)'
                          : response.status === 0 || response.status >= 500
                          ? 'var(--status-danger)'
                          : 'var(--status-warning)',
                      }}
                    >
                      {response.status} {response.statusText}
                    </span>
                    <span className="font-mono-code tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                      {response.durationMs} ms
                    </span>
                  </>
                )}
              </div>
              {response && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy JSON'}
                </button>
              )}
            </div>

            {!response ? (
              <div
                className="flex h-64 items-center justify-center rounded-lg border border-dashed text-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-subtle)',
                }}
              >
                Click &ldquo;Send Request&rdquo; to execute a live backend call.
              </div>
            ) : (
              <pre
                className="font-mono-code max-h-96 overflow-auto rounded-lg border p-4 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-main)',
                }}
              >
                {response.bodyText || '(Empty response body)'}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
