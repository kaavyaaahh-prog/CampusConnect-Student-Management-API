import type { Request, Response, NextFunction } from 'express';
import { listActivityLogs } from '../services/activityService.ts';

export async function getActivityLogsController(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await listActivityLogs({
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 25,
      action: typeof req.query.action === 'string' ? req.query.action : undefined,
      studentId: req.query.studentId ? Number(req.query.studentId) : undefined,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}
