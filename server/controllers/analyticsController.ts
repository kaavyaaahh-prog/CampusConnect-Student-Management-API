import type { Request, Response, NextFunction } from 'express';
import {
  getAnalyticsOverview,
  getDepartmentAnalytics,
  getRegistrationTrends,
  listAllStudentsForExport,
} from '../services/studentService.ts';

export async function getAnalyticsOverviewController(_req: Request, res: Response, next: NextFunction) {
  try {
    const overview = await getAnalyticsOverview();
    res.status(200).json({ success: true, data: overview });
  } catch (err) {
    next(err);
  }
}

export async function getDepartmentAnalyticsController(_req: Request, res: Response, next: NextFunction) {
  try {
    const departments = await getDepartmentAnalytics();
    res.status(200).json({ success: true, data: departments });
  } catch (err) {
    next(err);
  }
}

export async function getRegistrationTrendsController(_req: Request, res: Response, next: NextFunction) {
  try {
    const trends = await getRegistrationTrends();
    res.status(200).json({ success: true, data: trends });
  } catch (err) {
    next(err);
  }
}

export async function getReportsSummaryController(req: Request, res: Response, next: NextFunction) {
  try {
    const students = await listAllStudentsForExport({
      department: typeof req.query.department === 'string' ? req.query.department : undefined,
      year: typeof req.query.year === 'string' ? req.query.year : undefined,
      dateFrom: typeof req.query.dateFrom === 'string' ? req.query.dateFrom : undefined,
      dateTo: typeof req.query.dateTo === 'string' ? req.query.dateTo : undefined,
      sortBy: 'created_at',
      sortOrder: 'desc',
    });

    const deptCounts = new Map<string, number>();
    const yearCounts = new Map<number, number>();
    const monthlyCounts = new Map<string, number>();

    for (const s of students) {
      deptCounts.set(s.department, (deptCounts.get(s.department) || 0) + 1);
      yearCounts.set(Number(s.year), (yearCounts.get(Number(s.year)) || 0) + 1);
      const monthKey = String(s.created_at).slice(0, 7);
      monthlyCounts.set(monthKey, (monthlyCounts.get(monthKey) || 0) + 1);
    }

    res.status(200).json({
      success: true,
      data: {
        generatedAt: new Date().toISOString(),
        totalStudents: students.length,
        byDepartment: Array.from(deptCounts.entries())
          .map(([department, count]) => ({
            department,
            count,
            percentage: students.length ? Number(((count / students.length) * 100).toFixed(1)) : 0,
          }))
          .sort((a, b) => b.count - a.count),
        byYear: Array.from(yearCounts.entries())
          .map(([year, count]) => ({
            year,
            label: `Year ${year}`,
            count,
            percentage: students.length ? Number(((count / students.length) * 100).toFixed(1)) : 0,
          }))
          .sort((a, b) => a.year - b.year),
        byMonth: Array.from(monthlyCounts.entries())
          .map(([month, count]) => ({ month, count }))
          .sort((a, b) => a.month.localeCompare(b.month)),
        students,
      },
    });
  } catch (err) {
    next(err);
  }
}
