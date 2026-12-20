import { Router } from 'express';
import { authenticate, authorizeAdmin } from '../../middleware/auth.middleware.js';
import {
  getOverview,
  getStudents,
  getStudentDetail,
  updateStudentStatus,
  createTaskAndAssign,
  createAnnouncement,
  getAnalytics,
  getActivityLogs
} from './admin.controller.js';

const router = Router();

// Enforce admin authentication & authorization for all /admin routes
router.use(authenticate, authorizeAdmin);

router.get('/overview', getOverview);
router.get('/students', getStudents);
router.get('/students/:id', getStudentDetail);
router.patch('/students/:id/status', updateStudentStatus);
router.post('/tasks/assign', createTaskAndAssign);
router.post('/announcements', createAnnouncement);
router.get('/analytics', getAnalytics);
router.get('/activity-logs', getActivityLogs);

export { router };
