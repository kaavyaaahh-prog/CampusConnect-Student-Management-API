import { Router } from 'express';
import multer from 'multer';
import { getHealth } from '../controllers/healthController.ts';
import {
  createStudentController,
  deleteStudentController,
  exportStudentsCsvController,
  getStudentByIdController,
  getStudentsController,
  importStudentsCsvController,
  updateStudentController,
} from '../controllers/studentController.ts';
import {
  getAnalyticsOverviewController,
  getDepartmentAnalyticsController,
  getRegistrationTrendsController,
  getReportsSummaryController,
} from '../controllers/analyticsController.ts';
import { getActivityLogsController } from '../controllers/activityController.ts';
import {
  clearNotificationsController,
  getNotificationsController,
  markAllNotificationsReadController,
  markNotificationReadController,
} from '../controllers/notificationController.ts';
import {
  notificationIdParamValidator,
  studentBodyValidators,
  studentIdParamValidator,
} from '../middleware/validators.ts';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
  },
});

// Health & Database status
router.get('/health', getHealth);

// Student CSV routes (must precede /students/:id)
router.get('/students/export', exportStudentsCsvController);
router.post('/students/import', upload.single('file'), importStudentsCsvController);

// Student CRUD routes
router.get('/students', getStudentsController);
router.get('/students/:id', studentIdParamValidator, getStudentByIdController);
router.post('/students', studentBodyValidators, createStudentController);
router.put('/students/:id', studentIdParamValidator, studentBodyValidators, updateStudentController);
router.delete('/students/:id', studentIdParamValidator, deleteStudentController);

// Analytics & Reports routes
router.get('/analytics/overview', getAnalyticsOverviewController);
router.get('/analytics/departments', getDepartmentAnalyticsController);
router.get('/analytics/registrations', getRegistrationTrendsController);
router.get('/reports/summary', getReportsSummaryController);

// Activity logs
router.get('/activity-logs', getActivityLogsController);

// Notifications
router.get('/notifications', getNotificationsController);
router.put('/notifications/read-all', markAllNotificationsReadController);
router.put('/notifications/:id/read', notificationIdParamValidator, markNotificationReadController);
router.delete('/notifications', clearNotificationsController);

export default router;
