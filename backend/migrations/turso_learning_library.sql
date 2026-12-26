-- LIFORA Learning Library Migration (Turso / libSQL / SQLite compatible)
-- Idempotent schema using authenticated user_id scoping and unique constraints.

CREATE TABLE IF NOT EXISTS learning_categories (
  id TEXT PRIMARY KEY,
  display_order INTEGER NOT NULL DEFAULT 0,
  name TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '📚',
  category_group TEXT NOT NULL DEFAULT 'Technology', -- 'Technology' | 'Career Skills'
  level TEXT NOT NULL DEFAULT 'Intermediate',        -- 'Beginner' | 'Intermediate' | 'Advanced'
  description TEXT NOT NULL DEFAULT '',
  skills_json TEXT NOT NULL DEFAULT '[]',
  is_featured INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS learning_videos (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'video',                -- 'video' | 'playlist' | 'live' | 'channel'
  level TEXT NOT NULL DEFAULT 'Intermediate',
  duration_minutes INTEGER,                          -- NULL when not reliably known
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (category_id) REFERENCES learning_categories(id) ON DELETE CASCADE,
  UNIQUE(category_id, url)
);

CREATE TABLE IF NOT EXISTS learning_books (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category_group TEXT NOT NULL DEFAULT 'Technology',
  level TEXT NOT NULL DEFAULT 'Intermediate',
  publisher_url TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(category, title, author)
);

CREATE TABLE IF NOT EXISTS student_saved_resources (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  resource_type TEXT NOT NULL,                       -- 'category' | 'video' | 'book'
  resource_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(user_id, resource_type, resource_id)
);

CREATE TABLE IF NOT EXISTS student_learning_progress (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  resource_type TEXT NOT NULL,                       -- 'video' | 'book'
  resource_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress',        -- 'in_progress' | 'reading' | 'completed'
  tracked_seconds INTEGER NOT NULL DEFAULT 0,
  last_accessed_at TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at TEXT,
  UNIQUE(user_id, resource_type, resource_id)
);

CREATE INDEX IF NOT EXISTS idx_learning_videos_cat ON learning_videos(category_id);
CREATE INDEX IF NOT EXISTS idx_saved_resources_user ON student_saved_resources(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_progress_user ON student_learning_progress(user_id);
