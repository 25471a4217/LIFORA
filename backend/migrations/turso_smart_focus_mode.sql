-- ============================================================================
-- LIFORA Smart Focus Mode – Turso (libSQL / SQLite) Migration
-- Safe, idempotent migration for the 6 shared tables used by Web & Android.
-- Check existing `users.id` type/column before applying foreign keys.
-- ============================================================================

PRAGMA foreign_keys = ON;

-- 1. focus_sessions (shared across Web & Android with client_session_id deduplication)
CREATE TABLE IF NOT EXISTS focus_sessions (
  id TEXT PRIMARY KEY,
  client_session_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL,
  topic TEXT NOT NULL,
  subject TEXT,
  mode TEXT NOT NULL DEFAULT 'NORMAL' CHECK (mode IN ('NORMAL', 'DEEP', 'EXAM')),
  platform TEXT NOT NULL DEFAULT 'WEB' CHECK (platform IN ('WEB', 'ANDROID')),
  device_id TEXT,
  planned_minutes INTEGER NOT NULL DEFAULT 25,
  actual_minutes INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAUSED', 'COMPLETED', 'ENDED')),
  tab_switch_count INTEGER NOT NULL DEFAULT 0,
  inactivity_count INTEGER NOT NULL DEFAULT 0,
  break_reminders_shown INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  synced_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_focus_sessions_user_id ON focus_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_focus_sessions_started_at ON focus_sessions(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_focus_sessions_status ON focus_sessions(user_id, status);

-- 2. focus_preferences (one row per student, synced between Web & Android)
CREATE TABLE IF NOT EXISTS focus_preferences (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE,
  default_mode TEXT NOT NULL DEFAULT 'NORMAL' CHECK (default_mode IN ('NORMAL', 'DEEP', 'EXAM')),
  default_duration_minutes INTEGER NOT NULL DEFAULT 25,
  break_interval_minutes INTEGER NOT NULL DEFAULT 25,
  break_duration_minutes INTEGER NOT NULL DEFAULT 5,
  inactivity_threshold_seconds INTEGER NOT NULL DEFAULT 120,
  enable_tab_switch_detection INTEGER NOT NULL DEFAULT 1,
  enable_inactivity_detection INTEGER NOT NULL DEFAULT 1,
  enable_break_reminders INTEGER NOT NULL DEFAULT 1,
  enable_dnd_on_android INTEGER NOT NULL DEFAULT 0,
  allow_emergency_calls INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. focus_activity_logs (transparent, student-visible session event log)
CREATE TABLE IF NOT EXISTS focus_activity_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  session_id TEXT,
  platform TEXT NOT NULL DEFAULT 'WEB' CHECK (platform IN ('WEB', 'ANDROID')),
  event_type TEXT NOT NULL, -- SESSION_STARTED | PAUSED | RESUMED | TAB_SWITCH | INACTIVITY | BREAK_REMINDER | COMPLETED | ENDED
  details TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (session_id) REFERENCES focus_sessions(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_focus_activity_logs_user_id ON focus_activity_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_focus_activity_logs_session_id ON focus_activity_logs(session_id);

-- 4. allowed_contacts (user-configured important contacts for Android DND preference)
CREATE TABLE IF NOT EXISTS allowed_contacts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  relationship TEXT,
  allow_calls INTEGER NOT NULL DEFAULT 1,
  allow_repeat_callers INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_allowed_contacts_user_id ON allowed_contacts(user_id);

-- 5. device_registrations (Android/Web device registration for sync & reminders)
CREATE TABLE IF NOT EXISTS device_registrations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('WEB', 'ANDROID')),
  device_name TEXT,
  app_version TEXT,
  push_token TEXT,
  last_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(user_id, device_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_device_registrations_user_id ON device_registrations(user_id);

-- 6. focus_notifications (reminder and session notification history)
CREATE TABLE IF NOT EXISTS focus_notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  session_id TEXT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'focus_reminders',
  delivered_at TEXT NOT NULL DEFAULT (datetime('now')),
  read_at TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (session_id) REFERENCES focus_sessions(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_focus_notifications_user_id ON focus_notifications(user_id, delivered_at DESC);
