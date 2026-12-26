/**
 * Shared Smart Focus synchronization service for LIFORA Web.
 * - Uses `VITE_API_BASE_URL` (`/api/v1/focus/*`) when configured and authenticated.
 * - Persists sessions, preferences, and pending offline sync queue safely per user.
 * - Deduplicates sessions using `clientSessionId`.
 */

const SESSIONS_KEY_PREFIX = 'lifora_smart_focus_sessions_';
const PREFS_KEY_PREFIX = 'lifora_smart_focus_prefs_';
const QUEUE_KEY_PREFIX = 'lifora_smart_focus_queue_';

export const DEFAULT_FOCUS_PREFS = {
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

export const FOCUS_MODES = {
  NORMAL: {
    id: 'NORMAL',
    label: 'Normal Study Mode',
    durationMinutes: 25,
    breakIntervalMinutes: 25,
    description: 'Balanced study pacing with gentle break and focus reminders.',
  },
  DEEP: {
    id: 'DEEP',
    label: 'Deep Focus Mode',
    durationMinutes: 50,
    breakIntervalMinutes: 50,
    description: 'Extended uninterrupted work with active tab-switch and inactivity alerts.',
  },
  EXAM: {
    id: 'EXAM',
    label: 'Exam Preparation Mode',
    durationMinutes: 90,
    breakIntervalMinutes: 45,
    description: 'Simulated exam stamina block with mid-session break cues and strict tracking.',
  },
};

function getApiBase() {
  const raw = (import.meta.env?.VITE_API_BASE_URL || '').trim();
  return raw.replace(/\/+$/, '');
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_) {}
}

export function loadLocalSessions(userId) {
  if (!userId) return [];
  return readJson(`${SESSIONS_KEY_PREFIX}${userId}`, []);
}

export function saveLocalSessions(userId, sessions) {
  if (!userId) return;
  writeJson(`${SESSIONS_KEY_PREFIX}${userId}`, sessions);
}

export function loadLocalPreferences(userId) {
  if (!userId) return { ...DEFAULT_FOCUS_PREFS };
  return { ...DEFAULT_FOCUS_PREFS, ...readJson(`${PREFS_KEY_PREFIX}${userId}`, {}) };
}

export function saveLocalPreferences(userId, prefs) {
  if (!userId) return;
  writeJson(`${PREFS_KEY_PREFIX}${userId}`, prefs);
}

export function upsertLocalSession(userId, session) {
  const current = loadLocalSessions(userId);
  const idx = current.findIndex((s) => s.clientSessionId === session.clientSessionId);
  const next = idx >= 0
    ? current.map((s, i) => (i === idx ? { ...s, ...session } : s))
    : [session, ...current];
  saveLocalSessions(userId, next);
  return next;
}

export function queueOfflineSession(userId, session) {
  if (!userId) return;
  const key = `${QUEUE_KEY_PREFIX}${userId}`;
  const queue = readJson(key, []);
  const exists = queue.some((s) => s.clientSessionId === session.clientSessionId);
  const next = exists
    ? queue.map((s) => (s.clientSessionId === session.clientSessionId ? { ...s, ...session } : s))
    : [...queue, session];
  writeJson(key, next);
}

export function getOfflineQueueCount(userId) {
  if (!userId) return 0;
  return readJson(`${QUEUE_KEY_PREFIX}${userId}`, []).length;
}

export async function syncWithBackend(userId, token) {
  const apiBase = getApiBase();
  if (!apiBase || !token || !userId || !navigator.onLine) {
    return { synced: false, offline: !navigator.onLine, reason: !apiBase ? 'NO_API_BASE' : 'UNAVAILABLE' };
  }

  const queueKey = `${QUEUE_KEY_PREFIX}${userId}`;
  const queue = readJson(queueKey, []);
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  try {
    if (queue.length > 0) {
      const res = await fetch(`${apiBase}/api/v1/focus/sessions/sync`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ sessions: queue }),
      });
      if (res.ok) {
        writeJson(queueKey, []);
      }
    }

    const listRes = await fetch(`${apiBase}/api/v1/focus/sessions`, { headers });
    if (listRes.ok) {
      const payload = await listRes.json().catch(() => ({}));
      const remoteSessions = payload?.data?.sessions || [];
      const mergedMap = new Map();
      loadLocalSessions(userId).forEach((s) => mergedMap.set(s.clientSessionId, s));
      remoteSessions.forEach((s) => mergedMap.set(s.clientSessionId || s.id, s));
      const merged = Array.from(mergedMap.values()).sort(
        (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
      );
      saveLocalSessions(userId, merged);
      return { synced: true, sessions: merged };
    }
  } catch (_) {
    return { synced: false, offline: true, reason: 'NETWORK_ERROR' };
  }
  return { synced: false, reason: 'HTTP_ERROR' };
}

export async function pushPreferencesToBackend(userId, token, prefs) {
  saveLocalPreferences(userId, prefs);
  const apiBase = getApiBase();
  if (!apiBase || !token || !navigator.onLine) return { synced: false };
  try {
    const res = await fetch(`${apiBase}/api/v1/focus/preferences`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(prefs),
    });
    return { synced: res.ok };
  } catch (_) {
    return { synced: false };
  }
}

export function buildFocusReport(sessions = []) {
  const completed = sessions.filter((s) => s.status === 'COMPLETED' || s.status === 'ENDED' || s.completed);
  const totalMinutes = completed.reduce((sum, s) => sum + Number(s.actualMinutes || 0), 0);
  const totalTabSwitches = sessions.reduce((sum, s) => sum + Number(s.tabSwitchCount || 0), 0);
  const totalInactivity = sessions.reduce((sum, s) => sum + Number(s.inactivityCount || 0), 0);
  return {
    totalSessions: sessions.length,
    completedSessions: completed.length,
    totalMinutes,
    totalHours: Math.round((totalMinutes / 60) * 10) / 10,
    totalTabSwitches,
    totalInactivity,
    byMode: {
      NORMAL: sessions.filter((s) => s.mode === 'NORMAL').length,
      DEEP: sessions.filter((s) => s.mode === 'DEEP').length,
      EXAM: sessions.filter((s) => s.mode === 'EXAM').length,
    },
  };
}
