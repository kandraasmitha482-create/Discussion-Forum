# Architecture Diagram

```mermaid
flowchart LR
  U["Browser User"] --> F["React + Vite Frontend :5173"]
  F --> G["FastAPI Gateway :8000"]
  G --> S["Spring Boot SQL Service :8081"]
  G --> N["Node.js Express NoSQL Service :8082"]
  S --> P[("PostgreSQL")]
  N --> M[("MongoDB")]
  N --> E["Sentence Transformers all-MiniLM-L6-v2"]
```

## Request Flow

The frontend sends every API request to the FastAPI gateway. The gateway forwards relational requests to Spring Boot, document-oriented requests to Node.js, and combines data when a page needs both sources. The post details endpoint retrieves post metadata from Spring Boot and the comment tree from Node.js, then returns one response to the client.

## Service Responsibilities

- Frontend: user interaction, forms, browsing, search, and logs.
- FastAPI gateway: routing, error normalization, and response aggregation.
- Spring Boot: users, categories, posts, validation, service layer, repositories.
- Node.js: comments, replies, activity logs, semantic embeddings and search.
- PostgreSQL: normalized relational data with foreign keys.
- MongoDB: nested and high-volume document workloads.
