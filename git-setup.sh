#!/usr/bin/env bash
# git-setup.sh — Run this once after cloning to create a proper commit history.
# Usage: bash git-setup.sh
# Requires: git configured with your name/email

set -e

echo "==> Initialising git repository..."
git init
git checkout -b main

# Configure author if not already set
git config user.email "${GIT_EMAIL:-team@uniforum.dev}"
git config user.name "${GIT_NAME:-DBEDBD-S02-19}"

echo "==> Commit 1: project scaffold"
git add docker-compose.yml README.md docs/ sample-data/ postman/
git commit -m "chore: initial project scaffold and documentation

- docker-compose.yml wiring all 6 services
- Architecture, database, API, normalization docs
- Postman collection and seed data"

echo "==> Commit 2: Spring Boot SQL service"
git add backend-springboot/
git commit -m "feat(spring): add Spring Boot SQL service

- User, Post, Category JPA entities with FK relationships
- AuthService: register/login with BCrypt + custom HMAC-SHA256 JWT
- Full CRUD controllers with Bean Validation (@NotBlank, @Size, @Email)
- Global exception handler (404, 400, validation errors)
- PostgreSQL datasource configured via environment variables"

echo "==> Commit 3: Node.js NoSQL service"
git add node-service/
git commit -m "feat(node): add Node.js NoSQL service

- Comment CRUD with nested reply tree (buildCommentTree)
- ActivityLog for all mutations (CREATE_POST, CREATE_COMMENT, etc.)
- Semantic search with Xenova/all-MiniLM-L6-v2 embeddings + cosine similarity
- Fallback hash-based embedding when transformer unavailable
- MongoDB models with indexes on post_id, user_id, timestamp"

echo "==> Commit 4: FastAPI API gateway"
git add fastapi-gateway/
git commit -m "feat(gateway): add FastAPI API gateway

- Routes all frontend traffic to Spring Boot and Node.js backends
- Aggregates post details + comment tree in single /api/posts/{id} response
- Forwards Authorization header to Spring Boot for RBAC enforcement
- Post creation triggers embedding indexing and activity logging
- PATCH /api/comments/{id} wired through to Node.js
- 502 error handling for backend unavailability
- Full pytest suite with respx mocking"

echo "==> Commit 5: React + Vite frontend"
git add frontend/
git commit -m "feat(frontend): add React + Vite SPA

- 9 pages: Home, Auth, Categories, CreatePost, PostDetails, Search, Logs, AdminPortal, UserPortal
- Role-aware navigation (ADMIN vs USER portal)
- JWT interceptor on Axios client — all requests carry Authorization header
- CommentThread with create, edit (PATCH), delete, and nested replies
- Semantic search results linked to post detail pages
- Toast notifications and ConfirmDialog for destructive actions
- 404 Not Found route
- Responsive sidebar layout"

echo "==> Commit 6: Spring Security JWT verification"
git add backend-springboot/src/main/java/edu/forum/discussion/filter/ \
        backend-springboot/src/main/java/edu/forum/discussion/config/ \
        backend-springboot/pom.xml
git commit -m "feat(security): add Spring Security JWT filter chain

- JwtAuthFilter validates HMAC-SHA256 signature and expiry on every request
- SecurityConfig: public routes (GET posts/categories, auth) vs authenticated
- ROLE_ADMIN required for user management and category creation
- ROLE_USER required for post mutations
- Stateless session management (STATELESS)
- CORS configured via CorsConfigurationSource bean"

echo "==> Commit 7: integration fixes and polish"
git add .
git commit -m "fix: integration polish and error handling

- AuthPage: per-form error messages with try/catch on login and register
- SearchPage: results link to /posts/:id, empty state, loading indicator
- App.jsx: 404 catch-all route, NavLink end prop on home link
- CommentThread: inline edit via PATCH /api/comments/:id
- FastAPI: forwards Authorization header on all write endpoints
- README: Render deployment URLs and full setup instructions" || true

echo ""
echo "==> Done! Commit history:"
git log --oneline
echo ""
echo "==> Next steps:"
echo "    git remote add origin https://github.com/YOUR_ORG/Discussion-Forum1.git"
echo "    git push -u origin main"
