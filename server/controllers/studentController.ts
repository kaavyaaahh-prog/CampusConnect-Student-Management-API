import type { Request, Response, NextFunction } from 'express';
import {
  createStudent,
  deleteStudent,
  getStudentById,
  importStudentsFromCsv,
  listAllStudentsForExport,
  listStudents,
  updateStudent,
} from '../services/studentService.ts';
import { listActivityLogs, recordActivity } from '../services/activityService.ts';
import { toCsv } from '../utils/csv.ts';
import { AppError } from '../middleware/errorHandler.ts';

export async function getStudentsController(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await listStudents({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      department: typeof req.query.department === 'string' ? req.query.department : undefined,
      year: typeof req.query.year === 'string' ? req.query.year : undefined,
      sortBy: typeof req.query.sortBy === 'string' ? req.query.sortBy : undefined,
      sortOrder: typeof req.query.sortOrder === 'string' ? req.query.sortOrder : undefined,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 10,
      dateFrom: typeof req.query.dateFrom === 'string' ? req.query.dateFrom : undefined,
      dateTo: typeof req.query.dateTo === 'string' ? req.query.dateTo : undefined,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function getStudentByIdController(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const student = await getStudentById(id);
    const activity = await listActivityLogs({ studentId: id, limit: 25 });
    res.status(200).json({
      success: true,
      data: {
        student,
        activities: activity.items,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function createStudentController(req: Request, res: Response, next: NextFunction) {
  try {
    const student = await createStudent({
      name: String(req.body.name),
      email: String(req.body.email),
      department: String(req.body.department),
      year: Number(req.body.year),
      phone: String(req.body.phone),
    });
    res.status(201).json({
      success: true,
      message: 'Student registered successfully.',
      data: student,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateStudentController(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const student = await updateStudent(id, {
      name: String(req.body.name),
      email: String(req.body.email),
      department: String(req.body.department),
      year: Number(req.body.year),
      phone: String(req.body.phone),
    });
    res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: student,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteStudentController(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const deleted = await deleteStudent(id);
    res.status(200).json({
      success: true,
      message: `Student ${deleted.name} deleted successfully.`,
      data: deleted,
    });
  } catch (err) {
    next(err);
  }
}

export async function importStudentsCsvController(req: Request, res: Response, next: NextFunction) {
  try {
    let csvText = '';
    if (req.file && req.file.buffer) {
      const lowerName = (req.file.originalname || '').toLowerCase();
      if (lowerName && !lowerName.endsWith('.csv')) {
        throw new AppError('Only .csv files are supported for import.', 400, 'INVALID_FILE_TYPE');
      }
      csvText = req.file.buffer.toString('utf8');
    } else if (typeof req.body?.csv === 'string' && req.body.csv.trim()) {
      csvText = req.body.csv;
    } else {
      throw new AppError('Please upload a CSV file in the "file" field or send "csv" text.', 400, 'FILE_REQUIRED');
    }

    const report = await importStudentsFromCsv(csvText);
    res.status(200).json({
      success: true,
      message: `Import finished: ${report.successCount} succeeded, ${report.failedCount} failed.`,
      data: report,
    });
  } catch (err) {
    next(err);
  }
}

export async function exportStudentsCsvController(req: Request, res: Response, next: NextFunction) {
  try {
    const students = await listAllStudentsForExport({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      department: typeof req.query.department === 'string' ? req.query.department : undefined,
      year: typeof req.query.year === 'string' ? req.query.year : undefined,
      sortBy: typeof req.query.sortBy === 'string' ? req.query.sortBy : undefined,
      sortOrder: typeof req.query.sortOrder === 'string' ? req.query.sortOrder : undefined,
      dateFrom: typeof req.query.dateFrom === 'string' ? req.query.dateFrom : undefined,
      dateTo: typeof req.query.dateTo === 'string' ? req.query.dateTo : undefined,
    });

    const csv = toCsv(
      ['id', 'name', 'email', 'department', 'year', 'phone', 'created_at', 'updated_at'],
      students.map((s) => [s.id, s.name, s.email, s.department, s.year, s.phone, s.created_at, s.updated_at])
    );

    const stamp = new Date().toISOString().slice(0, 10);
    const deptPart =
      typeof req.query.department === 'string' && req.query.department !== 'ALL' && req.query.department.trim()
        ? `-${req.query.department.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
        : '';
    const filename = `campusconnect-students${deptPart}-${stamp}.csv`;

    try {
      await recordActivity(
        'CSV_EXPORT',
        `Exported ${students.length} student record${students.length === 1 ? '' : 's'} to ${filename}.`
      );
    } catch {
      // Do not fail download if logging fails
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
}
