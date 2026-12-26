import { z } from 'zod';

export const focusModeEnum = z.enum(['NORMAL', 'DEEP', 'EXAM']);
export const platformEnum = z.enum(['WEB', 'ANDROID']);
export const sessionStatusEnum = z.enum(['ACTIVE', 'PAUSED', 'COMPLETED', 'ENDED']);

export const createSessionSchema = z.object({
  clientSessionId: z.string().min(4).max(120),
  topic: z.string().min(1).max(200),
  subject: z.string().max(120).optional(),
  mode: focusModeEnum.default('NORMAL'),
  platform: platformEnum.default('WEB'),
  deviceId: z.string().max(120).optional(),
  plannedMinutes: z.number().int().min(1).max(480).default(25),
  startedAt: z.string().datetime().optional(),
  notes: z.string().max(1000).optional(),
});

export const updateSessionSchema = z.object({
  status: sessionStatusEnum.optional(),
  actualMinutes: z.number().int().min(0).max(600).optional(),
  tabSwitchCount: z.number().int().min(0).max(10000).optional(),
  inactivityCount: z.number().int().min(0).max(10000).optional(),
  breakRemindersShown: z.number().int().min(0).max(1000).optional(),
  notes: z.string().max(1000).optional(),
  endedAt: z.string().datetime().optional(),
  eventType: z.string().max(60).optional(),
  eventDetails: z.string().max(300).optional(),
});

export const preferencesSchema = z.object({
  defaultMode: focusModeEnum.default('NORMAL'),
  defaultDurationMinutes: z.number().int().min(5).max(240).default(25),
  breakIntervalMinutes: z.number().int().min(5).max(120).default(25),
  breakDurationMinutes: z.number().int().min(1).max(60).default(5),
  inactivityThresholdSeconds: z.number().int().min(30).max(1800).default(120),
  enableTabSwitchDetection: z.boolean().default(true),
  enableInactivityDetection: z.boolean().default(true),
  enableBreakReminders: z.boolean().default(true),
  enableDndOnAndroid: z.boolean().default(false),
  allowEmergencyCalls: z.boolean().default(true),
});

export const deviceRegistrationSchema = z.object({
  deviceId: z.string().min(3).max(120),
  platform: platformEnum,
  deviceName: z.string().max(120).optional(),
  appVersion: z.string().max(40).optional(),
  pushToken: z.string().max(500).optional(),
});

export const allowedContactSchema = z.object({
  contactName: z.string().min(1).max(120),
  phoneNumber: z.string().min(3).max(40),
  relationship: z.string().max(60).optional(),
  allowCalls: z.boolean().default(true),
  allowRepeatCallers: z.boolean().default(true),
});

export const syncBatchSchema = z.object({
  sessions: z.array(
    createSessionSchema.extend({
      status: sessionStatusEnum.default('COMPLETED'),
      actualMinutes: z.number().int().min(0).max(600).default(0),
      tabSwitchCount: z.number().int().min(0).default(0),
      inactivityCount: z.number().int().min(0).default(0),
      breakRemindersShown: z.number().int().min(0).default(0),
      endedAt: z.string().datetime().optional(),
    })
  ).max(50),
});
