-- LIFORA Personalized Topic-Based Learning Library Migration (Turso / libSQL / SQLite)
-- Run after turso_learning_library.sql. Reuses existing users and learning_categories tables.

CREATE TABLE IF NOT EXISTS student_selected_topics (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  category_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES learning_categories(id) ON DELETE CASCADE,
  UNIQUE(user_id, category_id)
);

-- Many-to-many topic assignment for videos & books so admins can map one resource
-- to multiple topics while querying strictly with SELECT DISTINCT (no duplicates).
CREATE TABLE IF NOT EXISTS learning_resource_topics (
  id TEXT PRIMARY KEY,
  resource_type TEXT NOT NULL CHECK(resource_type IN ('video', 'book')),
  resource_id TEXT NOT NULL,
  category_id TEXT NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (category_id) REFERENCES learning_categories(id) ON DELETE CASCADE,
  UNIQUE(resource_type, resource_id, category_id)
);

CREATE INDEX IF NOT EXISTS idx_selected_topics_user ON student_selected_topics(user_id);
CREATE INDEX IF NOT EXISTS idx_resource_topics_cat ON learning_resource_topics(category_id);
