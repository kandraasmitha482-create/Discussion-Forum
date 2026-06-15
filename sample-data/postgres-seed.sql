CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'USER',
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'USER';

CREATE TABLE IF NOT EXISTS categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  slug VARCHAR(140) NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE IF NOT EXISTS posts (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  content TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  user_id BIGINT NOT NULL REFERENCES users(id),
  category_id BIGINT NOT NULL REFERENCES categories(id),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

INSERT INTO categories (id, name, slug, description) VALUES
  (1, 'Cloud Computing', 'cloud-computing', 'Infrastructure, distributed systems, and cloud-native platforms'),
  (2, 'Databases', 'databases', 'Relational and NoSQL database design and optimization'),
  (3, 'Campus Life', 'campus-life', 'University experiences, study groups, and events')
ON CONFLICT (id) DO NOTHING;

INSERT INTO users (id, username, email, password_hash, role, created_at) VALUES
  (1, 'ada', 'ada@example.edu', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN', NOW()),
  (2, 'grace', 'grace@example.edu', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'USER', NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO posts (id, title, content, views, user_id, category_id, created_at) VALUES
  (1, 'Threads about cloud computing', 'How should students compare containers, serverless platforms, and virtual machines for class projects?', 12, 1, 1, NOW()),
  (2, 'Discussions on database optimization', 'What indexing and query planning techniques matter most for a high-traffic forum?', 8, 2, 2, NOW())
ON CONFLICT (id) DO NOTHING;

SELECT setval('categories_id_seq', 3, true);
SELECT setval('users_id_seq', 2, true);
SELECT setval('posts_id_seq', 2, true);
