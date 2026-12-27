import type { Pool, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { getPool } from '../config/database.ts';

export type ActivityAction =
  | 'STUDENT_CREATED'
  | 'STUDENT_UPDATED'
  | 'STUDENT_DELETED'
  | 'CSV_IMPORT'
  | 'CSV_EXPORT'
  | 'SYSTEM_EVENT';

export interface ActivityLogRow extends RowDataPacket {
  id: number;
  action: ActivityAction;
  student_id: number | null;
  student_name: string | null;
  description: string;
  created_at: string;
}

export interface NotificationRow extends RowDataPacket {
  id: number;
  title: string;
  message: string;
  is_read: number;
  created_at: string;
}

export async function recordActivity(
  action: ActivityAction,
  description: string,
  studentId: number | null = null,
  conn?: Pool | PoolConnection
): Promise<void> {
  const executor = conn ?? getPool();
  await executor.execute<ResultSetHeader>(
    'INSERT INTO activity_logs (action, student_id, description) VALUES (?, ?, ?)',
    [action, studentId, description.slice(0, 500)]
  );
}

export async function createNotification(
  title: string,
  message: string,
  conn?: Pool | PoolConnection
): Promise<void> {
  const executor = conn ?? getPool();
  await executor.execute<ResultSetHeader>(
    'INSERT INTO notifications (title, message, is_read) VALUES (?, ?, 0)',
    [title.slice(0, 140), message.slice(0, 500)]
  );
}

export async function listActivityLogs(options: {
  page?: number;
  limit?: number;
  action?: string;
  studentId?: number;
}) {
  const pool = getPool();
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(options.limit) || 25));
  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (options.action && options.action !== 'ALL') {
    conditions.push('al.action = ?');
    params.push(options.action);
  }
  if (options.studentId) {
    conditions.push('al.student_id = ?');
    params.push(options.studentId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [countRows] = await pool.query<Array<RowDataPacket & { total: number }>>(
    `SELECT COUNT(*) AS total FROM activity_logs al ${whereClause}`,
    params
  );
  const total = Number(countRows[0]?.total || 0);

  const [rows] = await pool.query<ActivityLogRow[]>(
    `SELECT al.id, al.action, al.student_id, s.name AS student_name, al.description, al.created_at
     FROM activity_logs al
     LEFT JOIN students s ON s.id = al.student_id
     ${whereClause}
     ORDER BY al.created_at DESC, al.id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return {
    items: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function listNotifications(limit = 50) {
  const pool = getPool();
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 50));

  const [rows] = await pool.query<NotificationRow[]>(
    `SELECT id, title, message, is_read, created_at
     FROM notifications
     ORDER BY created_at DESC, id DESC
     LIMIT ?`,
    [safeLimit]
  );

  const [unreadRows] = await pool.query<Array<RowDataPacket & { unread: number }>>(
    'SELECT COUNT(*) AS unread FROM notifications WHERE is_read = 0'
  );

  return {
    items: rows.map((row) => ({
      ...row,
      is_read: Boolean(row.is_read),
    })),
    unreadCount: Number(unreadRows[0]?.unread || 0),
  };
}

export async function markNotificationRead(id: number): Promise<boolean> {
  const pool = getPool();
  const [result] = await pool.execute<ResultSetHeader>(
    'UPDATE notifications SET is_read = 1 WHERE id = ?',
    [id]
  );
  return result.affectedRows > 0;
}

export async function markAllNotificationsRead(): Promise<number> {
  const pool = getPool();
  const [result] = await pool.execute<ResultSetHeader>(
    'UPDATE notifications SET is_read = 1 WHERE is_read = 0'
  );
  return result.affectedRows;
}

export async function clearAllNotifications(): Promise<number> {
  const pool = getPool();
  const [result] = await pool.execute<ResultSetHeader>('DELETE FROM notifications');
  return result.affectedRows;
}
