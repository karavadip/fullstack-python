-- schema.sql
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  is_done INTEGER NOT NULL DEFAULT 0,   -- 0 = false, 1 = true
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Optional seed data
INSERT INTO todos (title, is_done) VALUES
('Buy milk', 0),
('Finish FastAPI endpoint', 0),
('Walk the dog', 1);
