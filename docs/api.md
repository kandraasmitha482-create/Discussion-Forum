# API Documentation

All frontend requests go through the gateway at `http://localhost:8000`.

## Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`

Login returns a signed JWT and a user object with `ADMIN` or `USER` role.

## Users

- `GET /api/users`
- `GET /api/users/{id}`
- `POST /api/users`
- `PUT /api/users/{id}`
- `DELETE /api/users/{id}`

## Categories

- `GET /api/categories`
- `POST /api/categories`

## Posts

- `GET /api/posts`
- `GET /api/posts/{id}` returns post details with comments.
- `POST /api/posts`
- `PUT /api/posts/{id}`
- `DELETE /api/posts/{id}`

## Comments

- `POST /api/comments`
- `GET /api/comments/{postId}`

## Logs

- `POST /api/logs`
- `GET /api/logs`

## Search

- `POST /api/search`

Request:

```json
{ "query": "Threads about cloud computing" }
```

Response:

```json
[
  { "post_id": 1, "text": "Cloud computing...", "score": 0.82 }
]
```
