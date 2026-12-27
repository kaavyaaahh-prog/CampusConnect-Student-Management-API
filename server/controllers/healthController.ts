import type { Request, Response } from 'express';
import { checkDatabaseHealth, getDbConfigSummary } from '../config/database.ts';

export async function getHealth(_req: Request, res: Response): Promise<void> {
  const dbStatus = await checkDatabaseHealth();
  const config = getDbConfigSummary();
  const httpStatus = dbStatus.connected ? 200 : 503;

  res.status(httpStatus).json({
    success: dbStatus.connected,
    api: {
      status: 'online',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      environment: process.env.NODE_ENV || 'development',
    },
    database: {
      ...dbStatus,
      ssl: config.ssl,
      connectionLimit: config.connectionLimit,
    },
  });
}
