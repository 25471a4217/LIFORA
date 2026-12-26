import { Request, Response } from 'express';
import { prisma } from '../../config/database.js';

/**
 * NOTE: The existing repository runs Prisma/PostgreSQL.
 * Every endpoint is strictly authenticated via `authenticate` middleware
 * and scoped to `req.user.id`. Duplicate offline/retried sessions are
 * prevented by `clientSessionId` (or encoded in notes when using the legacy
 * FocusSession table without schema migration).
 */

function parseMetaFromNotes(notes?: string | null) {
  if (!notes) return {};
  const match = notes.match(/^__LIFORA_META__:(\{[\s\S]*?\})\n?/);
  if (!match) return {};
  try {
    return JSON.parse(match[1]);
  } catch {
    return {};
  }
}

function encodeNotesWithMeta(meta: Record<string, unknown>, plainNotes?: string) {
  const cleanNotes = (plainNotes || '').replace(/^__LIFORA_META__:\{[\s\S]*?\}\n?/, '').trim();
  return `__LIFORA_META__:${JSON.stringify(meta)}${cleanNotes ? `\n${cleanNotes}` : ''}`;
}

function formatSessionRow(row: {
  id: string;
  userId: string;
  topic: string;
  durationMinutes: number;
  completed: boolean;
  notes: string | null;
  startedAt: Date;
  endedAt: Date | null;
  createdAt: Date;
}) {
  const meta = parseMetaFromNotes(row.notes) as Record<string, unknown>;
  const userNotes = (row.notes || '').replace(/^__LIFORA_META__:\{[\s\S]*?\}\n?/, '').trim();
  return {
    id: row.id,
    userId: row.userId,
    clientSessionId: (meta.clientSessionId as string) || row.id,
    topic: row.topic,
    subject: (meta.subject as string) || 'General',
    mode: (meta.mode as string) || 'NORMAL',
    platform: (meta.platform as string) || 'WEB',
    status: (meta.status as string) || (row.completed ? 'COMPLETED' : 'ACTIVE'),
    plannedMinutes: (meta.plannedMinutes as number) || row.durationMinutes,
    actualMinutes: row.durationMinutes,
    tabSwitchCount: (meta.tabSwitchCount as number) || 0,
    inactivityCount: (meta.inactivityCount as number) || 0,
    breakRemindersShown: (meta.breakRemindersShown as number) || 0,
    completed: row.completed,
    notes: userNotes || null,
    startedAt: row.startedAt,
    endedAt: row.endedAt,
    createdAt: row.createdAt,
  };
}

export async function createFocusSession(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } });
  }
  const { clientSessionId, topic, subject, mode, platform, deviceId, plannedMinutes, startedAt, notes } = req.body;

  // Deduplicate by clientSessionId for the current user
  const existingRows = await prisma.focusSession.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  const duplicate = existingRows.find((r) => {
    const meta = parseMetaFromNotes(r.notes) as Record<string, unknown>;
    return meta.clientSessionId === clientSessionId;
  });
  if (duplicate) {
    return res.json({ success: true, data: { session: formatSessionRow(duplicate), deduplicated: true }, message: 'Session already synced' });
  }

  const encodedNotes = encodeNotesWithMeta(
    {
      clientSessionId,
      subject: subject || 'General',
      mode: mode || 'NORMAL',
      platform: platform || 'WEB',
      deviceId: deviceId || null,
      plannedMinutes: plannedMinutes || 25,
      status: 'ACTIVE',
      tabSwitchCount: 0,
      inactivityCount: 0,
      breakRemindersShown: 0,
    },
    notes
  );

  const created = await prisma.focusSession.create({
    data: {
      userId: req.user.id,
      topic,
      durationMinutes: plannedMinutes || 25,
      completed: false,
      notes: encodedNotes,
      startedAt: startedAt ? new Date(startedAt) : new Date(),
    },
  });

  return res.status(201).json({ success: true, data: { session: formatSessionRow(created) }, message: 'Focus session created' });
}

export async function updateFocusSession(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } });
  }
  const { id } = req.params;
  const existing = await prisma.focusSession.findUnique({ where: { id } });
  if (!existing || existing.userId !== req.user.id) {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Focus session not found' } });
  }

  const prevMeta = parseMetaFromNotes(existing.notes) as Record<string, unknown>;
  const { status, actualMinutes, tabSwitchCount, inactivityCount, breakRemindersShown, notes, endedAt } = req.body;
  const nextStatus = status || (prevMeta.status as string) || 'ACTIVE';
  const nextCompleted = nextStatus === 'COMPLETED' || nextStatus === 'ENDED';

  const nextNotes = encodeNotesWithMeta(
    {
      ...prevMeta,
      status: nextStatus,
      tabSwitchCount: tabSwitchCount ?? prevMeta.tabSwitchCount ?? 0,
      inactivityCount: inactivityCount ?? prevMeta.inactivityCount ?? 0,
      breakRemindersShown: breakRemindersShown ?? prevMeta.breakRemindersShown ?? 0,
    },
    notes ?? existing.notes ?? ''
  );

  const updated = await prisma.focusSession.update({
    where: { id },
    data: {
      durationMinutes: actualMinutes ?? existing.durationMinutes,
      completed: nextCompleted,
      notes: nextNotes,
      endedAt: endedAt ? new Date(endedAt) : nextCompleted ? new Date() : existing.endedAt,
    },
  });

  return res.json({ success: true, data: { session: formatSessionRow(updated) }, message: 'Focus session updated' });
}

export async function listFocusSessions(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } });
  }
  const rows = await prisma.focusSession.findMany({
    where: { userId: req.user.id },
    orderBy: { startedAt: 'desc' },
    take: 50,
  });
  return res.json({ success: true, data: { sessions: rows.map(formatSessionRow) }, message: 'Success' });
}

export async function getFocusReport(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } });
  }
  const rows = await prisma.focusSession.findMany({
    where: { userId: req.user.id },
    orderBy: { startedAt: 'desc' },
  });
  const sessions = rows.map(formatSessionRow);
  const completedSessions = sessions.filter((s) => s.completed);
  const totalMinutes = completedSessions.reduce((sum, s) => sum + (s.actualMinutes || 0), 0);
  const totalTabSwitches = sessions.reduce((sum, s) => sum + (s.tabSwitchCount || 0), 0);
  const totalInactivity = sessions.reduce((sum, s) => sum + (s.inactivityCount || 0), 0);

  return res.json({
    success: true,
    data: {
      totalSessions: sessions.length,
      completedSessions: completedSessions.length,
      totalMinutes,
      totalHours: Math.round((totalMinutes / 60) * 10) / 10,
      totalTabSwitches,
      totalInactivity,
      byMode: {
        NORMAL: sessions.filter((s) => s.mode === 'NORMAL').length,
        DEEP: sessions.filter((s) => s.mode === 'DEEP').length,
        EXAM: sessions.filter((s) => s.mode === 'EXAM').length,
      },
    },
    message: 'Success',
  });
}

export async function syncOfflineSessions(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } });
  }
  const incoming = Array.isArray(req.body.sessions) ? req.body.sessions : [];
  const existingRows = await prisma.focusSession.findMany({
    where: { userId: req.user.id },
    take: 200,
  });
  const existingClientIds = new Set(
    existingRows.map((r) => (parseMetaFromNotes(r.notes) as Record<string, unknown>).clientSessionId).filter(Boolean)
  );

  const synced: ReturnType<typeof formatSessionRow>[] = [];
  for (const item of incoming) {
    if (existingClientIds.has(item.clientSessionId)) continue;
    const encodedNotes = encodeNotesWithMeta(
      {
        clientSessionId: item.clientSessionId,
        subject: item.subject || 'General',
        mode: item.mode || 'NORMAL',
        platform: item.platform || 'ANDROID',
        deviceId: item.deviceId || null,
        plannedMinutes: item.plannedMinutes || 25,
        status: item.status || 'COMPLETED',
        tabSwitchCount: item.tabSwitchCount || 0,
        inactivityCount: item.inactivityCount || 0,
        breakRemindersShown: item.breakRemindersShown || 0,
      },
      item.notes
    );
    const created = await prisma.focusSession.create({
      data: {
        userId: req.user.id,
        topic: item.topic,
        durationMinutes: item.actualMinutes || item.plannedMinutes || 25,
        completed: item.status === 'COMPLETED' || item.status === 'ENDED',
        notes: encodedNotes,
        startedAt: item.startedAt ? new Date(item.startedAt) : new Date(),
        endedAt: item.endedAt ? new Date(item.endedAt) : new Date(),
      },
    });
    synced.push(formatSessionRow(created));
    existingClientIds.add(item.clientSessionId);
  }

  return res.json({ success: true, data: { syncedCount: synced.length, sessions: synced }, message: 'Offline sessions synced' });
}

export async function getPreferences(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } });
  }
  const latest = await prisma.activityLog.findFirst({
    where: { adminId: req.user.id, action: 'FOCUS_PREFERENCES' },
    orderBy: { timestamp: 'desc' },
  });
  let prefs = {
    defaultMode: 'NORMAL',
    defaultDurationMinutes: 25,
    breakIntervalMinutes: 25,
    breakDurationMinutes: 5,
    inactivityThresholdSeconds: 120,
    enableTabSwitchDetection: true,
    enableInactivityDetection: true,
    enableBreakReminders: true,
    enableDndOnAndroid: false,
    allowEmergencyCalls: true,
  };
  if (latest?.details) {
    try {
      prefs = { ...prefs, ...JSON.parse(latest.details) };
    } catch {
      // ignore malformed record
    }
  }
  return res.json({ success: true, data: { preferences: prefs }, message: 'Success' });
}

export async function savePreferences(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } });
  }
  await prisma.activityLog.create({
    data: {
      adminId: req.user.id,
      adminName: req.user.name,
      action: 'FOCUS_PREFERENCES',
      targetName: 'Smart Focus Preferences',
      details: JSON.stringify(req.body),
    },
  });
  return res.json({ success: true, data: { preferences: req.body }, message: 'Preferences saved' });
}

export async function registerDevice(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } });
  }
  await prisma.activityLog.create({
    data: {
      adminId: req.user.id,
      adminName: req.user.name,
      action: 'DEVICE_REGISTERED',
      targetName: req.body.deviceName || req.body.deviceId,
      details: JSON.stringify(req.body),
    },
  });
  return res.status(201).json({ success: true, data: { device: req.body }, message: 'Device registered' });
}

export async function listReminderHistory(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } });
  }
  const notifs = await prisma.notification.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });
  return res.json({ success: true, data: { reminders: notifs }, message: 'Success' });
}
