-- Migration: Create default template tables for new user initialization
-- These tables store the template data that gets copied to new users

-- Default Categories table (template for new users)
CREATE TABLE IF NOT EXISTS default_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Default Resources table (template for new users)
CREATE TABLE IF NOT EXISTS default_resources (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES default_categories(id),
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  status TEXT NOT NULL,
  target_resource_completion_count INTEGER NOT NULL,
  expiration_days INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS default_resources_category_idx
  ON default_resources(category_id);

-- Insert default template categories
INSERT INTO default_categories (id, name, created_at, updated_at)
VALUES
  (
    'default_cat_round_shoulder',
    'Round Shoulder',
    datetime('now'),
    datetime('now')
  ),
  (
    'default_cat_ankle_mobility',
    'Ankle Mobility',
    datetime('now'),
    datetime('now')
  );

-- Insert default template resources
INSERT INTO default_resources (
  id,
  category_id,
  title,
  url,
  status,
  target_resource_completion_count,
  expiration_days,
  created_at,
  updated_at
)
VALUES
  (
    'default_res_round_shoulder',
    'default_cat_round_shoulder',
    'Round Shoulder Exercise',
    'https://www.youtube.com/shorts/ss5hkHZKmuM',
    'ongoing',
    3,
    NULL,
    datetime('now'),
    datetime('now')
  ),
  (
    'default_res_ankle_mobility',
    'default_cat_ankle_mobility',
    'Ankle Mobility Exercise',
    'https://youtube.com/shorts/Kvkg4mm0J9o',
    'ongoing',
    3,
    NULL,
    datetime('now'),
    datetime('now')
  );
