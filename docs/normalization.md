# Normalization Documentation

## Initial Unnormalized Schema

```text
discussion_forum_raw(
  username, email, password_hash,
  category_name, category_slug, category_description,
  post_title, post_content, post_views, post_created_at,
  comments[{username, content, replies[]}],
  activity_logs[{action, details, timestamp}]
)
```

The raw form mixes users, categories, posts, comments, replies, and logs in one structure. Repeating groups make updates difficult and cause duplicate user and category values.

## 1NF Conversion

First normal form removes repeating groups and ensures atomic values. Comments, replies, and logs become separate records instead of arrays embedded inside a forum row.

```text
forum_1nf(
  username, email, password_hash,
  category_name, category_slug, category_description,
  post_title, post_content, post_views, post_created_at,
  comment_content, comment_parent_id,
  log_action, log_details, log_timestamp
)
```

Every field is now scalar, but user and category facts still repeat across many post and comment rows.

## 2NF Conversion

Second normal form removes partial dependency. Entities that depend on only one conceptual key are split into their own tables.

```text
users(id, username, email, password_hash, role, created_at)
categories(id, name, slug, description)
posts(id, title, content, views, user_id, category_id, created_at)
comments(_id, post_id, user_id, username, content, parent_id, created_at)
activity_logs(_id, user_id, username, action, details, timestamp)
```

Posts now reference users and categories. Comments and logs reference users but remain document collections because their access patterns are append-heavy and flexible.

## 3NF Conversion

Third normal form removes transitive dependency. Category descriptions depend on category identity, not posts. User emails and password hashes depend on user identity, not comments or logs. Post category and author are represented by foreign keys.

```text
users(id PK, username UNIQUE, email UNIQUE, password_hash, role, created_at)
categories(id PK, name UNIQUE, slug UNIQUE, description)
posts(id PK, title, content, views, user_id FK, category_id FK, created_at)
```

MongoDB documents intentionally denormalize `username` into comments and logs for fast rendering and immutable historical context.

## Final Normalized Schema

The final SQL schema is in 3NF for core relational entities. MongoDB collections support nested replies, activity event history, and vector embeddings without forcing sparse relational structures.
