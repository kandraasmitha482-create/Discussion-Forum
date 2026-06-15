# SQL vs NoSQL Justification

## Users in SQL

Users require strong uniqueness constraints, predictable identity, and secure authentication workflows. PostgreSQL enforces unique usernames and emails and supports transactional account creation.

## Posts in SQL

Posts have stable relationships to users and categories. Foreign keys ensure every post belongs to a valid author and category, while indexed relational queries support browsing and administration.

## Categories in SQL

Categories are small, structured, and globally unique. Relational constraints prevent duplicate slugs and keep category references consistent.

## Comments in MongoDB

Comments and replies are nested, high-volume, and often read as a tree for one post. MongoDB fits this flexible hierarchy and supports fast document retrieval without join-heavy reply traversal.

## Logs in MongoDB

Activity logs are append-only events. MongoDB handles flexible event details and time-based retrieval without changing SQL schema whenever a new action type appears.

## Embeddings in MongoDB

Embeddings are arrays of floating-point values tied to discussion text. MongoDB stores vector-like documents naturally and keeps semantic search artifacts separate from normalized transactional data.
