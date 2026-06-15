# Discussion Forum — Full Stack Application

**PS-22 | Team DBEDBD-S02-19 | 25CS1302E DSEDBD Hackathon**

A university-grade full-stack discussion forum built as a polyglot microservice application:

| Service | Stack | Port |
|---------|-------|------|
| Frontend | React + Vite | 5173 |
| API Gateway | FastAPI | 8000 |
| SQL Service | Spring Boot + PostgreSQL | 8081 |
| NoSQL Service | Node.js + Express + MongoDB | 8082 |

---

## Features

- User registration and login with signed, server-verified JWTs
- Spring Security filter chain enforces RBAC at the API layer (not just the frontend)
- Admin portal (create categories, view all users/posts/logs) and user portal (manage own posts)
- Category and post CRUD with view tracking
- Nested comment threads with create, edit, delete and threaded replies
- Activity log viewer
- Semantic discussion search using `Xenova/all-MiniLM-L6-v2` with cosine similarity ranking
- FastAPI aggregates Spring Boot post details and Node.js comment trees in a single response
- Docker Compose deployment across all 6 containers

---

## Run with Docker (recommended)

```bash
git clone <your-repo-url>
cd Discussion-Forum1
docker compose up --build
```

Open:

- **Frontend**: http://localhost:5173
- **Gateway API docs**: http://localhost:8000/docs
- **Spring Boot**: http://localhost:8081
- **Node.js**: http://localhost:8082/health

### Seed users (after `docker compose up`)

| Username | Password | Role |
|----------|----------|------|
| `ada`   | `password` | ADMIN |
| `grace` | `password` | USER |

---

## Local Development

### 1 — Spring Boot (SQL service)

```bash
cd backend-springboot
./mvnw spring-boot:run
# or: mvn spring-boot:run
```

Requires PostgreSQL running at `localhost:5432/forumdb` with user/password `forum`.

### 2 — Node.js (NoSQL service)

```bash
cd node-service
npm install
npm run dev
```

Requires MongoDB at `mongodb://localhost:27017/forumdb`.

### 3 — FastAPI (Gateway)

```bash
cd fastapi-gateway
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 4 — Frontend

```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0
```

---

## Render Deployment

The application is deployed on Render at:

- **Frontend**: https://discussion-forum-frontend.onrender.com
- **Gateway**: https://discussion-forum-gateway.onrender.com
- **Spring Boot**: https://discussion-forum-spring.onrender.com
- **Node.js**: https://discussion-forum-node.onrender.com

### Deploying to Render

1. Push this repository to GitHub.
2. In Render dashboard, create a new **Web Service** for each service.
3. Set environment variables per the table in `docs/deployment.md`.
4. Render auto-deploys on every push to `main`.

For databases, use **Render PostgreSQL** and **MongoDB Atlas** (free tier) and set the connection URIs as environment variables.

---

## Running Tests

```bash
# Spring Boot unit tests
cd backend-springboot && mvn test

# Node.js service tests
cd node-service && npm test

# FastAPI gateway tests
cd fastapi-gateway
pip install -r requirements.txt
pytest

# Frontend lint
cd frontend && npm run lint
```

---

## Project Structure

```
backend-springboot/        Spring Boot SQL service (Users, Posts, Categories)
  └── src/main/java/.../
      ├── config/          SecurityConfig — Spring Security + CORS
      ├── filter/          JwtAuthFilter — verifies JWT on every protected request
      ├── controller/      REST controllers
      ├── service/         Business logic
      ├── entity/          JPA entities
      ├── dto/             Request/response records
      ├── repository/      Spring Data JPA repositories
      └── exception/       Global exception handler

node-service/              Express + MongoDB service (Comments, Logs, Search)
  └── src/
      ├── routes/          comments, logs, search/embeddings
      ├── models/          Mongoose schemas
      ├── services/        commentTree, embeddingService, mongo
      └── middleware/      errorHandler

fastapi-gateway/           FastAPI routing + aggregation gateway
  └── app/main.py          All routes; forwards JWT headers to Spring Boot

frontend/                  React + Vite SPA
  └── src/
      ├── api/client.js    Axios client with JWT interceptor
      ├── pages/           9 pages + 404
      └── components/      CommentThread (edit/delete/reply), Toast, ConfirmDialog

docs/                      Architecture, DB design, normalization, API, deployment
sample-data/               PostgreSQL and MongoDB seed scripts
postman/                   Postman collection
```

---

## Architecture

```
Browser → FastAPI Gateway :8000
             ├─→ Spring Boot :8081 → PostgreSQL
             └─→ Node.js    :8082 → MongoDB
                                  → Sentence Transformers (embeddings)
```

See [docs/architecture.md](docs/architecture.md) for the full Mermaid diagram.

---

## Security Notes

- JWTs are signed with HMAC-SHA256 and verified server-side in `JwtAuthFilter`.
- Spring Security enforces role-based access: `ROLE_ADMIN` for write operations on users/categories; authentication required for post mutations.
- The FastAPI gateway forwards the `Authorization` header to Spring Boot for all protected routes.
- BCrypt is used for password hashing (cost factor 10).

---

## Documentation

- [Architecture](docs/architecture.md)
- [Database Design](docs/database.md)
- [Normalization](docs/normalization.md)
- [SQL vs NoSQL Justification](docs/sql-vs-nosql.md)
- [API Documentation](docs/api.md)
- [Deployment Guide](docs/deployment.md)
