export interface Student {
  id: number;
  name: string;
  email: string;
  department: string;
  year: number;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface StudentPayload {
  name: string;
  email: string;
  department: string;
  year: number;
  phone: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface StudentsListResponse {
  items: Student[];
  departments: string[];
  pagination: Pagination;
}

export interface ActivityLog {
  id: number;
  action: 'STUDENT_CREATED' | 'STUDENT_UPDATED' | 'STUDENT_DELETED' | 'CSV_IMPORT' | 'CSV_EXPORT' | 'SYSTEM_EVENT';
  student_id: number | null;
  student_name: string | null;
  description: string;
  created_at: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface NotificationsResponse {
  items: NotificationItem[];
  unreadCount: number;
}

export interface AnalyticsOverview {
  totalStudents: number;
  totalDepartments: number;
  totalAcademicYears: number;
  recentRegistrations: number;
  yearDistribution: Array<{ year: string; yearNum: number; count: number }>;
  recentStudents: Student[];
  recentActivities: ActivityLog[];
}

export interface DepartmentStat {
  department: string;
  count: number;
  avgYear: number;
}

export interface RegistrationTrendPoint {
  month: string;
  key: string;
  registrations: number;
  cumulative: number;
}

export interface HealthResponse {
  success: boolean;
  api: {
    status: string;
    timestamp: string;
    uptimeSeconds: number;
    environment: string;
  };
  database: {
    connected: boolean;
    configured: boolean;
    database: string;
    host: string;
    port: number;
    latencyMs: number | null;
    lastSuccessfulCheck: string | null;
    lastCheckedAt: string;
    serverVersion: string | null;
    ssl: boolean;
    connectionLimit: number;
    tables: {
      students: boolean;
      activity_logs: boolean;
      notifications: boolean;
    };
    error: string | null;
  };
}

export interface CsvImportReport {
  totalRows: number;
  successCount: number;
  failedCount: number;
  errors: Array<{
    row: number;
    email?: string;
    reason: string;
  }>;
}

export interface ReportSummary {
  generatedAt: string;
  totalStudents: number;
  byDepartment: Array<{ department: string; count: number; percentage: number }>;
  byYear: Array<{ year: number; label: string; count: number; percentage: number }>;
  byMonth: Array<{ month: string; count: number }>;
  students: Student[];
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  error?: string;
  code?: string;
  details?: unknown;
  data: T;
}

export const DEPARTMENTS = [
  'Computer Science',
  'Data Science',
  'Information Technology',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Biotechnology',
  'Business Administration',
  'Mathematics',
  'Physics',
];
