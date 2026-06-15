# Deployment Guide

## Docker Compose Deployment

1. Install Docker Desktop.
2. Run `docker compose up --build`.
3. Wait for PostgreSQL and MongoDB health checks.
4. Open `http://localhost:5173`.

## Environment Variables

| Service | Variable | Default |
| --- | --- | --- |
| Spring Boot | `SPRING_DATASOURCE_URL` | `jdbc:postgresql://postgres:5432/forumdb` |
| Spring Boot | `SPRING_DATASOURCE_USERNAME` | `forum` |
| Spring Boot | `SPRING_DATASOURCE_PASSWORD` | `forum` |
| Node.js | `MONGO_URI` | `mongodb://mongodb:27017/forumdb` |
| FastAPI | `SPRING_SERVICE_URL` | `http://springboot:8081` |
| FastAPI | `NODE_SERVICE_URL` | `http://nodejs:8082` |
| Frontend | `VITE_API_BASE_URL` | `http://localhost:8000` |

## Production Notes

- Put the gateway behind TLS.
- Store secrets in a managed secret store.
- Add JWT signing keys and token validation at the gateway.
- Replace demo passwords and sample seed data.
- Add database backups and observability.
