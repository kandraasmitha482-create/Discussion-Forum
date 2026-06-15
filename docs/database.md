# Database Diagram

```mermaid
erDiagram
  USERS ||--o{ POSTS : writes
  CATEGORIES ||--o{ POSTS : contains
  USERS {
    bigint id PK
    varchar username UK
    varchar email UK
    varchar password_hash
    varchar role
    timestamp created_at
  }
  CATEGORIES {
    bigint id PK
    varchar name UK
    varchar slug UK
    text description
  }
  POSTS {
    bigint id PK
    varchar title
    text content
    int views
    bigint user_id FK
    bigint category_id FK
    timestamp created_at
  }
```

## MongoDB Collections

```json
{
  "comments": {
    "_id": "ObjectId",
    "post_id": 1,
    "user_id": 1,
    "username": "ada",
    "content": "Comment text",
    "parent_id": null,
    "created_at": "ISODate"
  },
  "discussion_embeddings": {
    "_id": "ObjectId",
    "post_id": 1,
    "text": "Cloud computing discussion",
    "embedding": [0.01, -0.02]
  },
  "activity_logs": {
    "_id": "ObjectId",
    "user_id": 1,
    "username": "ada",
    "action": "CREATE_POST",
    "details": "Created a post",
    "timestamp": "ISODate"
  }
}
```
