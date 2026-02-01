-- Default data for fitness tracker
-- User: user_38ZyGop1SWDefkdUsEUR6yqjIge

-- Insert default user
INSERT INTO users (id, email, first_name, last_name, image_url, created_at, updated_at, deleted_at)
VALUES (
  'user_38ZyGop1SWDefkdUsEUR6yqjIge',
  NULL,
  NULL,
  NULL,
  NULL,
  datetime('now'),
  datetime('now'),
  NULL
);

-- Insert categories
INSERT INTO categories (id, owner_user_id, name, created_at, updated_at, deleted_at)
VALUES
  (
    'cat_round_shoulder_001',
    'user_38ZyGop1SWDefkdUsEUR6yqjIge',
    'Round Shoulder',
    datetime('now'),
    datetime('now'),
    NULL
  ),
  (
    'cat_ankle_mobility_001',
    'user_38ZyGop1SWDefkdUsEUR6yqjIge',
    'Ankle Mobility',
    datetime('now'),
    datetime('now'),
    NULL
  );

-- Insert resources
INSERT INTO resources (
  id,
  owner_user_id,
  category_id,
  title,
  url,
  status,
  target_resource_completion_count,
  expiration_days,
  created_at,
  updated_at,
  deleted_at
)
VALUES
  (
    'res_round_shoulder_001',
    'user_38ZyGop1SWDefkdUsEUR6yqjIge',
    'cat_round_shoulder_001',
    'Round Shoulder Exercise',
    'https://www.youtube.com/shorts/ss5hkHZKmuM',
    'ongoing',
    3,
    NULL,
    '2026-01-25T00:00:00.000Z',
    datetime('now'),
    NULL
  ),
  (
    'res_ankle_mobility_001',
    'user_38ZyGop1SWDefkdUsEUR6yqjIge',
    'cat_ankle_mobility_001',
    'Ankle Mobility Exercise',
    'https://youtube.com/shorts/Kvkg4mm0J9o',
    'ongoing',
    3,
    NULL,
    '2026-01-25T00:00:00.000Z',
    datetime('now'),
    NULL
  );
