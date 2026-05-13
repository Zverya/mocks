-- Comments table. One row per comment. Strongly consistent reads on D1.
CREATE TABLE IF NOT EXISTS comments (
  id         TEXT PRIMARY KEY,
  thread_id  TEXT NOT NULL,
  author     TEXT NOT NULL,
  text       TEXT NOT NULL,
  ts         INTEGER NOT NULL,
  done       INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_comments_thread ON comments(thread_id);
CREATE INDEX IF NOT EXISTS idx_comments_ts ON comments(ts);
