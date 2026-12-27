import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { getPool } from '../config/database.ts';
import { AppError } from '../middleware/errorHandler.ts';
import { PHONE_REGEX } from '../middleware/validators.ts';
import { parseCsv } from '../utils/csv.ts';
import { createNotification, recordActivity } from './activityService.ts';

export interface StudentRecord extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  department: string;
  year: number;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface StudentInput {
  name: string;
  email: string;
  department: string;
  year: number;
  phone: string;
}

export interface StudentQueryOptions {
  search?: string;
  department?: string;
  year?: string | number;
  sortBy?: string;
  sortOrder?: string;
  page?: number;
  limit?: number;
  dateFrom?: string;
  dateTo?: string;
}

const ALLOWED_SORT_COLUMNS: Record<string, string> = {
  id: 'id',
  name: 'name',
  email: 'email',
  department: 'department',
  year: 'year',
  created_at: 'created_at',
  updated_at: 'updated_at',
};

function buildStudentFilters(options: StudentQueryOptions) {
  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (options.search && options.search.trim()) {
    const term = `%${options.search.trim()}%`;
    conditions.push(
      '(CAST(id AS CHAR) LIKE ? OR name LIKE ? OR email LIKE ? OR department LIKE ? OR CAST(year AS CHAR) LIKE ?)'
    );
    params.push(term, term, term, term, term);
  }

  if (options.department && options.department.trim() && options.department !== 'ALL') {
    conditions.push('department = ?');
    params.push(options.department.trim());
  }

  if (options.year !== undefined && options.year !== '' && options.year !== 'ALL') {
    const yearNum = Number(options.year);
    if (Number.isInteger(yearNum) && yearNum >= 1 && yearNum <= 6) {
      conditions.push('year = ?');
      params.push(yearNum);
    }
  }

  if (options.dateFrom && /^\d{4}-\d{2}-\d{2}$/.test(options.dateFrom)) {
    conditions.push('created_at >= ?');
    params.push(`${options.dateFrom} 00:00:00`);
  }

  if (options.dateTo && /^\d{4}-\d{2}-\d{2}$/.test(options.dateTo)) {
    conditions.push('created_at < DATE_ADD(?, INTERVAL 1 DAY)');
    params.push(options.dateTo);
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
}

export async function listStudents(options: StudentQueryOptions) {
  const pool = getPool();
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(options.limit) || 10));
  const offset = (page - 1) * limit;

  const sortColumn = ALLOWED_SORT_COLUMNS[options.sortBy || 'created_at'] || 'created_at';
  const sortDirection = String(options.sortOrder || 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const { whereClause, params } = buildStudentFilters(options);

  const [countRows] = await pool.query<Array<RowDataPacket & { total: number }>>(
    `SELECT COUNT(*) AS total FROM students ${whereClause}`,
    params
  );
  const total = Number(countRows[0]?.total || 0);

  const [rows] = await pool.query<StudentRecord[]>(
    `SELECT id, name, email, department, year, phone, created_at, updated_at
     FROM students
     ${whereClause}
     ORDER BY ${sortColumn} ${sortDirection}, id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const [deptRows] = await pool.query<Array<RowDataPacket & { department: string }>>(
    'SELECT DISTINCT department FROM students ORDER BY department ASC'
  );

  return {
    items: rows,
    departments: deptRows.map((d) => d.department),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function listAllStudentsForExport(options: StudentQueryOptions): Promise<StudentRecord[]> {
  const pool = getPool();
  const { whereClause, params } = buildStudentFilters(options);
  const sortColumn = ALLOWED_SORT_COLUMNS[options.sortBy || 'id'] || 'id';
  const sortDirection = String(options.sortOrder || 'asc').toLowerCase() === 'desc' ? 'DESC' : 'ASC';

  const [rows] = await pool.query<StudentRecord[]>(
    `SELECT id, name, email, department, year, phone, created_at, updated_at
     FROM students
     ${whereClause}
     ORDER BY ${sortColumn} ${sortDirection}`,
    params
  );
  return rows;
}

export async function getStudentById(id: number): Promise<StudentRecord> {
  const pool = getPool();
  const [rows] = await pool.query<StudentRecord[]>(
    'SELECT id, name, email, department, year, phone, created_at, updated_at FROM students WHERE id = ?',
    [id]
  );
  if (!rows[0]) {
    throw new AppError(`Student with ID ${id} was not found.`, 404, 'STUDENT_NOT_FOUND');
  }
  return rows[0];
}

export async function createStudent(input: StudentInput): Promise<StudentRecord> {
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.execute<ResultSetHeader>(
      'INSERT INTO students (name, email, department, year, phone) VALUES (?, ?, ?, ?, ?)',
      [input.name.trim(), input.email.trim().toLowerCase(), input.department.trim(), input.year, input.phone.trim()]
    );

    const insertedId = result.insertId;
    await recordActivity(
      'STUDENT_CREATED',
      `Registered student ${input.name.trim()} (${input.department.trim()}, Year ${input.year}).`,
      insertedId,
      conn
    );
    await createNotification(
      'Student Registered',
      `${input.name.trim()} was added to ${input.department.trim()} (Year ${input.year}).`,
      conn
    );

    await conn.commit();
    return getStudentById(insertedId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function updateStudent(id: number, input: StudentInput): Promise<StudentRecord> {
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [existingRows] = await conn.query<StudentRecord[]>(
      'SELECT id, name FROM students WHERE id = ?',
      [id]
    );
    if (!existingRows[0]) {
      throw new AppError(`Student with ID ${id} was not found.`, 404, 'STUDENT_NOT_FOUND');
    }

    await conn.execute<ResultSetHeader>(
      'UPDATE students SET name = ?, email = ?, department = ?, year = ?, phone = ? WHERE id = ?',
      [input.name.trim(), input.email.trim().toLowerCase(), input.department.trim(), input.year, input.phone.trim(), id]
    );

    await recordActivity(
      'STUDENT_UPDATED',
      `Updated student #${id} (${input.name.trim()}, ${input.department.trim()}, Year ${input.year}).`,
      id,
      conn
    );
    await createNotification(
      'Student Updated',
      `Information for ${input.name.trim()} (ID #${id}) was updated.`,
      conn
    );

    await conn.commit();
    return getStudentById(id);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function deleteStudent(id: number): Promise<{ id: number; name: string }> {
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [existingRows] = await conn.query<StudentRecord[]>(
      'SELECT id, name, department FROM students WHERE id = ?',
      [id]
    );
    if (!existingRows[0]) {
      throw new AppError(`Student with ID ${id} was not found.`, 404, 'STUDENT_NOT_FOUND');
    }
    const student = existingRows[0];

    await conn.execute<ResultSetHeader>('DELETE FROM students WHERE id = ?', [id]);

    // Log with student_id = null since record is removed (FK ON DELETE SET NULL)
    await recordActivity(
      'STUDENT_DELETED',
      `Deleted student #${id} (${student.name}, ${student.department}).`,
      null,
      conn
    );
    await createNotification(
      'Student Deleted',
      `${student.name} (ID #${id}) was removed from the student directory.`,
      conn
    );

    await conn.commit();
    return { id: student.id, name: student.name };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function getAnalyticsOverview() {
  const pool = getPool();

  const [totalsRows] = await pool.query<
    Array<
      RowDataPacket & {
        totalStudents: number;
        totalDepartments: number;
        totalAcademicYears: number;
        recentRegistrations: number;
      }
    >
  >(
    `SELECT
       COUNT(*) AS totalStudents,
       COUNT(DISTINCT department) AS totalDepartments,
       COUNT(DISTINCT year) AS totalAcademicYears,
       SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) AS recentRegistrations
     FROM students`
  );

  const [yearRows] = await pool.query<Array<RowDataPacket & { year: number; count: number }>>(
    `SELECT year, COUNT(*) AS count
     FROM students
     GROUP BY year
     ORDER BY year ASC`
  );

  const [recentStudents] = await pool.query<StudentRecord[]>(
    `SELECT id, name, email, department, year, phone, created_at, updated_at
     FROM students
     ORDER BY created_at DESC, id DESC
     LIMIT 6`
  );

  const [recentActivities] = await pool.query<Array<RowDataPacket>>(
    `SELECT al.id, al.action, al.student_id, s.name AS student_name, al.description, al.created_at
     FROM activity_logs al
     LEFT JOIN students s ON s.id = al.student_id
     ORDER BY al.created_at DESC, al.id DESC
     LIMIT 8`
  );

  const totals = totalsRows[0] || {
    totalStudents: 0,
    totalDepartments: 0,
    totalAcademicYears: 0,
    recentRegistrations: 0,
  };

  return {
    totalStudents: Number(totals.totalStudents || 0),
    totalDepartments: Number(totals.totalDepartments || 0),
    totalAcademicYears: Number(totals.totalAcademicYears || 0),
    recentRegistrations: Number(totals.recentRegistrations || 0),
    yearDistribution: yearRows.map((row) => ({
      year: `Year ${row.year}`,
      yearNum: Number(row.year),
      count: Number(row.count),
    })),
    recentStudents,
    recentActivities,
  };
}

export async function getDepartmentAnalytics() {
  const pool = getPool();
  const [rows] = await pool.query<
    Array<RowDataPacket & { department: string; count: number; avgYear: number }>
  >(
    `SELECT department, COUNT(*) AS count, ROUND(AVG(year), 1) AS avgYear
     FROM students
     GROUP BY department
     ORDER BY count DESC, department ASC`
  );
  return rows.map((row) => ({
    department: row.department,
    count: Number(row.count),
    avgYear: Number(row.avgYear || 0),
  }));
}

export async function getRegistrationTrends() {
  const pool = getPool();
  const [rows] = await pool.query<
    Array<RowDataPacket & { monthKey: string; count: number }>
  >(
    `SELECT DATE_FORMAT(created_at, '%Y-%m') AS monthKey, COUNT(*) AS count
     FROM students
     WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 11 MONTH)
     GROUP BY monthKey
     ORDER BY monthKey ASC`
  );

  const monthMap = new Map<string, number>();
  for (const row of rows) {
    monthMap.set(row.monthKey, Number(row.count));
  }

  const timeline: Array<{ month: string; key: string; registrations: number; cumulative: number }> = [];
  const now = new Date();
  let running = 0;

  for (let i = 11; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    const count = monthMap.get(key) || 0;
    running += count;
    timeline.push({ month: label, key, registrations: count, cumulative: running });
  }

  return timeline;
}

export interface CsvImportRowError {
  row: number;
  email?: string;
  reason: string;
}

const REQUIRED_CSV_COLUMNS = ['name', 'email', 'department', 'year', 'phone'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function importStudentsFromCsv(csvContent: string) {
  const parsed = parseCsv(csvContent);
  if (parsed.length < 2) {
    throw new AppError(
      'CSV file must include a header row and at least one student record.',
      400,
      'INVALID_CSV'
    );
  }

  const headerRow = parsed[0].map((col) => col.trim().toLowerCase());
  const missingColumns = REQUIRED_CSV_COLUMNS.filter((col) => !headerRow.includes(col));
  if (missingColumns.length > 0) {
    throw new AppError(
      `Missing required CSV columns: ${missingColumns.join(', ')}.`,
      400,
      'MISSING_CSV_COLUMNS',
      { missingColumns }
    );
  }

  const dataRows = parsed.slice(1);
  if (dataRows.length > 2000) {
    throw new AppError('CSV import is limited to 2,000 rows per upload.', 400, 'CSV_ROW_LIMIT');
  }

  const colIdx = Object.fromEntries(
    REQUIRED_CSV_COLUMNS.map((col) => [col, headerRow.indexOf(col)])
  ) as Record<string, number>;

  const pool = getPool();
  const [existingRows] = await pool.query<Array<RowDataPacket & { email: string }>>(
    'SELECT LOWER(email) AS email FROM students'
  );
  const knownEmails = new Set(existingRows.map((row) => String(row.email).toLowerCase()));

  const errors: CsvImportRowError[] = [];
  const validRows: StudentInput[] = [];

  dataRows.forEach((cells, index) => {
    const rowNumber = index + 2; // 1-indexed including header
    const name = (cells[colIdx.name] || '').trim();
    const email = (cells[colIdx.email] || '').trim().toLowerCase();
    const department = (cells[colIdx.department] || '').trim();
    const yearRaw = (cells[colIdx.year] || '').trim();
    const phone = (cells[colIdx.phone] || '').trim();
    const year = Number(yearRaw);

    if (!name || name.length < 2 || name.length > 120) {
      errors.push({ row: rowNumber, email, reason: 'Name must be between 2 and 120 characters.' });
      return;
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      errors.push({ row: rowNumber, email, reason: 'Invalid email format.' });
      return;
    }
    if (knownEmails.has(email)) {
      errors.push({ row: rowNumber, email, reason: 'Duplicate email address (already exists or repeated in CSV).' });
      return;
    }
    if (!department || department.length < 2 || department.length > 100) {
      errors.push({ row: rowNumber, email, reason: 'Department must be between 2 and 100 characters.' });
      return;
    }
    if (!Number.isInteger(year) || year < 1 || year > 6) {
      errors.push({ row: rowNumber, email, reason: 'Year must be an integer between 1 and 6.' });
      return;
    }
    if (!phone || !PHONE_REGEX.test(phone)) {
      errors.push({ row: rowNumber, email, reason: 'Invalid phone number format.' });
      return;
    }

    knownEmails.add(email);
    validRows.push({ name, email, department, year, phone });
  });

  let insertedCount = 0;
  if (validRows.length > 0) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      for (const row of validRows) {
        await conn.execute<ResultSetHeader>(
          'INSERT INTO students (name, email, department, year, phone) VALUES (?, ?, ?, ?, ?)',
          [row.name, row.email, row.department, row.year, row.phone]
        );
        insertedCount += 1;
      }

      await recordActivity(
        'CSV_IMPORT',
        `Imported ${insertedCount} student record${insertedCount === 1 ? '' : 's'} via CSV (${errors.length} failed).`,
        null,
        conn
      );
      await createNotification(
        'CSV Import Completed',
        `Imported ${insertedCount} valid rows; ${errors.length} row${errors.length === 1 ? '' : 's'} skipped due to validation or duplicate emails.`,
        conn
      );

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  return {
    totalRows: dataRows.length,
    successCount: insertedCount,
    failedCount: errors.length,
    errors,
  };
}
