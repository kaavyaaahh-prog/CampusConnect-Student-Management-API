import type { Request, Response, NextFunction } from 'express';
import { MulterError } from 'multer';
import { sanitizeDbErrorMessage } from '../config/database.ts';

export class AppError extends Error {
  statusCode: number;
  code: string;
  details?: unknown;

  constructor(message: string, statusCode = 500, code = 'INTERNAL_ERROR', details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: 'API endpoint not found.',
    code: 'NOT_FOUND',
  });
}

export function errorHandler(
  err: Error & { statusCode?: number; status?: number; code?: string; type?: string; details?: unknown },
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err.type === 'entity.parse.failed') {
    res.status(400).json({
      success: false,
      error: 'Invalid JSON request body.',
      code: 'INVALID_JSON',
    });
    return;
  }

  if (err instanceof MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'CSV file exceeds the 5 MB upload limit.'
        : 'File upload error. Please upload a valid CSV file.';
    res.status(400).json({
      success: false,
      error: message,
      code: err.code,
    });
    return;
  }

  if (err.code === 'ER_DUP_ENTRY') {
    res.status(409).json({
      success: false,
      error: 'A student with this email address already exists.',
      code: 'DUPLICATE_EMAIL',
    });
    return;
  }

  const dbConnectionCodes = new Set([
    'ECONNREFUSED',
    'ENOTFOUND',
    'ETIMEDOUT',
    'ER_ACCESS_DENIED_ERROR',
    'ER_BAD_DB_ERROR',
    'PROTOCOL_CONNECTION_LOST',
    'DB_NOT_CONFIGURED',
  ]);

  if (err.code && dbConnectionCodes.has(err.code)) {
    res.status(503).json({
      success: false,
      error: sanitizeDbErrorMessage(err),
      code: 'DB_UNAVAILABLE',
    });
    return;
  }

  if (err.code === 'ER_NO_SUCH_TABLE') {
    res.status(503).json({
      success: false,
      error: 'Required database tables are missing. Run database/schema.sql on your MySQL database.',
      code: 'SCHEMA_MISSING',
    });
    return;
  }

  const statusCode = err.statusCode && err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 500;
  if (statusCode >= 500) {
    console.error('[API Error]', err.code || '', err.message);
  }

  res.status(statusCode).json({
    success: false,
    error: statusCode >= 500 ? err.message || 'An unexpected server error occurred.' : err.message,
    code: err.code || 'SERVER_ERROR',
    ...(err.details ? { details: err.details } : {}),
  });
}
