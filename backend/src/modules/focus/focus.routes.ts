import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { validateBody } from '../../middleware/validation.middleware.js';
import {
  createSessionSchema,
  deviceRegistrationSchema,
  preferencesSchema,
  syncBatchSchema,
  updateSessionSchema,
} from './focus.schema.js';
import {
  createFocusSession,
  getFocusReport,
  getPreferences,
  listFocusSessions,
  listReminderHistory,
  registerDevice,
  savePreferences,
  syncOfflineSessions,
  updateFocusSession,
} from './focus.controller.js';

const router = Router();

router.use(authenticate);

router.get('/sessions', listFocusSessions);
router.post('/sessions', validateBody(createSessionSchema), createFocusSession);
router.patch('/sessions/:id', validateBody(updateSessionSchema), updateFocusSession);
router.post('/sessions/sync', validateBody(syncBatchSchema), syncOfflineSessions);

router.get('/report', getFocusReport);
router.get('/preferences', getPreferences);
router.put('/preferences', validateBody(preferencesSchema), savePreferences);

router.post('/devices/register', validateBody(deviceRegistrationSchema), registerDevice);
router.get('/reminders', listReminderHistory);

export { router };
