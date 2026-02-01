-- Initial schema for fitness tracker
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT,
  first_name TEXT,
  last_name TEXT,
  image_url TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE INDEX IF NOT EXISTS categories_owner_user_id_idx
  ON categories(owner_user_id);

CREATE TABLE IF NOT EXISTS resources (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL REFERENCES users(id),
  category_id TEXT NOT NULL REFERENCES categories(id),
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  status TEXT NOT NULL,
  target_resource_completion_count INTEGER,
  expiration_days INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE INDEX IF NOT EXISTS resources_owner_category_idx
  ON resources(owner_user_id, category_id);

CREATE TABLE IF NOT EXISTS resource_completions (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL REFERENCES users(id),
  resource_id TEXT NOT NULL REFERENCES resources(id),
  date TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE INDEX IF NOT EXISTS resource_completions_owner_date_idx
  ON resource_completions(owner_user_id, date);

CREATE INDEX IF NOT EXISTS resource_completions_owner_resource_date_idx
  ON resource_completions(owner_user_id, resource_id, date);

CREATE UNIQUE INDEX IF NOT EXISTS resource_completions_unique_active
  ON resource_completions(owner_user_id, resource_id, date)
  WHERE deleted_at IS NULL;
