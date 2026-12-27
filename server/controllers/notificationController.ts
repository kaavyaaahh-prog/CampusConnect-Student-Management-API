import type { Request, Response, NextFunction } from 'express';
import {
  clearAllNotifications,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/activityService.ts';
import { AppError } from '../middleware/errorHandler.ts';

export async function getNotificationsController(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await listNotifications(req.query.limit ? Number(req.query.limit) : 50);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function markNotificationReadController(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const updated = await markNotificationRead(id);
    if (!updated) {
      throw new AppError(`Notification with ID ${id} was not found.`, 404, 'NOTIFICATION_NOT_FOUND');
    }
    res.status(200).json({ success: true, message: 'Notification marked as read.' });
  } catch (err) {
    next(err);
  }
}

export async function markAllNotificationsReadController(_req: Request, res: Response, next: NextFunction) {
  try {
    const updatedCount = await markAllNotificationsRead();
    res.status(200).json({
      success: true,
      message: `Marked ${updatedCount} notification${updatedCount === 1 ? '' : 's'} as read.`,
      data: { updatedCount },
    });
  } catch (err) {
    next(err);
  }
}

export async function clearNotificationsController(_req: Request, res: Response, next: NextFunction) {
  try {
    const deletedCount = await clearAllNotifications();
    res.status(200).json({
      success: true,
      message: 'All notifications cleared.',
      data: { deletedCount },
    });
  } catch (err) {
    next(err);
  }
}
