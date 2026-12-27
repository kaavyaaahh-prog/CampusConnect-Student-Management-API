import type {
  ActivityLog,
  AnalyticsOverview,
  ApiResponse,
  CsvImportReport,
  DepartmentStat,
  HealthResponse,
  NotificationsResponse,
  Pagination,
  RegistrationTrendPoint,
  ReportSummary,
  Student,
  StudentPayload,
  StudentsListResponse,
} from '../types';

const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
export const API_BASE_URL = RAW_BASE ? `${RAW_BASE}/api` : '/api';

export class ApiClientError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiClientError(
      'Unable to reach the backend API server. Verify the server is running.',
      0,
      'NETWORK_ERROR'
    );
  }

  let payload: unknown = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  } else {
    payload = await response.text();
  }

  if (!response.ok) {
    const body = payload as { error?: string; message?: string; code?: string; details?: unknown } | null;
    throw new ApiClientError(
      body?.error || body?.message || `Request failed with status ${response.status}.`,
      response.status,
      body?.code,
      body?.details
    );
  }

  return payload as T;
}

function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      qs.set(key, String(value));
    }
  }
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export async function fetchHealth(): Promise<HealthResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      cache: 'no-store',
    });
    const data = (await response.json()) as HealthResponse;
    return data;
  } catch {
    const now = new Date().toISOString();
    return {
      success: false,
      api: {
        status: 'unreachable',
        timestamp: now,
        uptimeSeconds: 0,
        environment: 'unknown',
      },
      database: {
        connected: false,
        configured: false,
        database: 'campusconnect_db',
        host: 'Unreachable',
        port: 3306,
        latencyMs: null,
        lastSuccessfulCheck: null,
        lastCheckedAt: now,
        serverVersion: null,
        ssl: false,
        connectionLimit: 10,
        tables: {
          students: false,
          activity_logs: false,
          notifications: false,
        },
        error: 'Unable to reach the Express backend API server.',
      },
    };
  }
}

export async function fetchStudents(params: {
  search?: string;
  department?: string;
  year?: string;
  sortBy?: string;
  sortOrder?: string;
  page?: number;
  limit?: number;
  dateFrom?: string;
  dateTo?: string;
}): Promise<StudentsListResponse> {
  const res = await request<ApiResponse<StudentsListResponse>>(
    `/students${buildQuery(params)}`
  );
  return res.data;
}

export async function fetchStudentById(
  id: number
): Promise<{ student: Student; activities: ActivityLog[] }> {
  const res = await request<ApiResponse<{ student: Student; activities: ActivityLog[] }>>(
    `/students/${id}`
  );
  return res.data;
}

export async function createStudent(payload: StudentPayload): Promise<Student> {
  const res = await request<ApiResponse<Student>>('/students', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateStudent(id: number, payload: StudentPayload): Promise<Student> {
  const res = await request<ApiResponse<Student>>(`/students/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteStudent(id: number): Promise<{ id: number; name: string }> {
  const res = await request<ApiResponse<{ id: number; name: string }>>(`/students/${id}`, {
    method: 'DELETE',
  });
  return res.data;
}

export async function importStudentsCsvFile(file: File): Promise<CsvImportReport> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await request<ApiResponse<CsvImportReport>>('/students/import', {
    method: 'POST',
    body: formData,
  });
  return res.data;
}

export function getExportCsvUrl(params: {
  search?: string;
  department?: string;
  year?: string;
  dateFrom?: string;
  dateTo?: string;
}): string {
  return `${API_BASE_URL}/students/export${buildQuery(params)}`;
}

export async function downloadStudentsCsv(params: {
  search?: string;
  department?: string;
  year?: string;
  dateFrom?: string;
  dateTo?: string;
}): Promise<void> {
  const url = getExportCsvUrl(params);
  const response = await fetch(url);
  if (!response.ok) {
    let msg = `Export failed with status ${response.status}.`;
    try {
      const json = (await response.json()) as { error?: string };
      if (json?.error) msg = json.error;
    } catch {
      // ignore non-json error
    }
    throw new ApiClientError(msg, response.status);
  }
  const blob = await response.blob();
  const disposition = response.headers.get('content-disposition') || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const filename = match?.[1] || `campusconnect-students-${new Date().toISOString().slice(0, 10)}.csv`;

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}

export async function fetchAnalyticsOverview(): Promise<AnalyticsOverview> {
  const res = await request<ApiResponse<AnalyticsOverview>>('/analytics/overview');
  return res.data;
}

export async function fetchDepartmentAnalytics(): Promise<DepartmentStat[]> {
  const res = await request<ApiResponse<DepartmentStat[]>>('/analytics/departments');
  return res.data;
}

export async function fetchRegistrationTrends(): Promise<RegistrationTrendPoint[]> {
  const res = await request<ApiResponse<RegistrationTrendPoint[]>>('/analytics/registrations');
  return res.data;
}

export async function fetchReportsSummary(params: {
  department?: string;
  year?: string;
  dateFrom?: string;
  dateTo?: string;
}): Promise<ReportSummary> {
  const res = await request<ApiResponse<ReportSummary>>(
    `/reports/summary${buildQuery(params)}`
  );
  return res.data;
}

export async function fetchActivityLogs(params: {
  page?: number;
  limit?: number;
  action?: string;
}): Promise<{ items: ActivityLog[]; pagination: Pagination }> {
  const res = await request<ApiResponse<{ items: ActivityLog[]; pagination: Pagination }>>(
    `/activity-logs${buildQuery(params)}`
  );
  return res.data;
}

export async function fetchNotifications(limit = 50): Promise<NotificationsResponse> {
  const res = await request<ApiResponse<NotificationsResponse>>(
    `/notifications${buildQuery({ limit })}`
  );
  return res.data;
}

export async function markNotificationRead(id: number): Promise<void> {
  await request<ApiResponse<null>>(`/notifications/${id}/read`, { method: 'PUT' });
}

export async function markAllNotificationsRead(): Promise<void> {
  await request<ApiResponse<{ updatedCount: number }>>('/notifications/read-all', {
    method: 'PUT',
  });
}

export async function clearNotifications(): Promise<void> {
  await request<ApiResponse<{ deletedCount: number }>>('/notifications', {
    method: 'DELETE',
  });
}

export async function executeExplorerRequest(options: {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  body?: string;
}): Promise<{
  status: number;
  statusText: string;
  durationMs: number;
  bodyText: string;
  isJson: boolean;
  ok: boolean;
  headers: Record<string, string>;
}> {
  const normalizedPath = options.path.startsWith('/') ? options.path : `/${options.path}`;
  const url = `${RAW_BASE}${normalizedPath}`;
  const start = performance.now();

  try {
    const fetchInit: RequestInit = {
      method: options.method,
      headers:
        options.method === 'POST' || options.method === 'PUT'
          ? { 'Content-Type': 'application/json' }
          : undefined,
      body:
        (options.method === 'POST' || options.method === 'PUT') && options.body?.trim()
          ? options.body
          : undefined,
    };
    const res = await fetch(url, fetchInit);
    const durationMs = Math.round(performance.now() - start);
    const contentType = res.headers.get('content-type') || '';
    const rawText = await res.text();
    let formatted = rawText;
    let isJson = false;

    if (contentType.includes('application/json')) {
      try {
        formatted = JSON.stringify(JSON.parse(rawText), null, 2);
        isJson = true;
      } catch {
        formatted = rawText;
      }
    }

    const headers: Record<string, string> = {};
    res.headers.forEach((value, key) => {
      headers[key] = value;
    });

    return {
      status: res.status,
      statusText: res.statusText || (res.ok ? 'OK' : 'Error'),
      durationMs,
      bodyText: formatted,
      isJson,
      ok: res.ok,
      headers,
    };
  } catch (err) {
    const durationMs = Math.round(performance.now() - start);
    return {
      status: 0,
      statusText: 'Network Error',
      durationMs,
      bodyText: JSON.stringify(
        {
          success: false,
          error: err instanceof Error ? err.message : 'Network error reaching backend API.',
        },
        null,
        2
      ),
      isJson: true,
      ok: false,
      headers: {},
    };
  }
}
