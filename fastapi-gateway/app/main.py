import os
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

SPRING_SERVICE_URL = os.getenv("SPRING_SERVICE_URL", "http://localhost:8081")
NODE_SERVICE_URL = os.getenv("NODE_SERVICE_URL", "http://localhost:8082")

app = FastAPI(title="Discussion Forum API Gateway", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _auth_header(request: Request) -> dict[str, str]:
    """Forward the Authorization header from the incoming request if present."""
    token = request.headers.get("Authorization")
    if token:
        return {"Authorization": token}
    return {}


async def proxy(
    method: str,
    url: str,
    json: dict[str, Any] | None = None,
    headers: dict[str, str] | None = None,
) -> Any:
    async with httpx.AsyncClient(timeout=20.0) as client:
        try:
            response = await client.request(method, url, json=json, headers=headers or {})
        except httpx.RequestError as exc:
            raise HTTPException(status_code=502, detail=f"Service unavailable: {exc}") from exc
    if response.status_code >= 400:
        detail = (
            response.json()
            if response.headers.get("content-type", "").startswith("application/json")
            else response.text
        )
        raise HTTPException(status_code=response.status_code, detail=detail)
    if response.status_code == 204:
        return None
    return response.json()


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


# ── Auth (public) ─────────────────────────────────────────────────────────────

@app.post("/api/auth/register", status_code=201)
async def register(payload: dict[str, Any]) -> Any:
    return await proxy("POST", f"{SPRING_SERVICE_URL}/api/auth/register", payload)


@app.post("/api/auth/login")
async def login(payload: dict[str, Any]) -> Any:
    return await proxy("POST", f"{SPRING_SERVICE_URL}/api/auth/login", payload)


# ── Users (admin only – JWT forwarded so Spring can enforce ROLE_ADMIN) ───────

@app.get("/api/users")
async def users(request: Request) -> Any:
    return await proxy("GET", f"{SPRING_SERVICE_URL}/api/users", headers=_auth_header(request))


@app.get("/api/users/{user_id}")
async def user_details(user_id: int, request: Request) -> Any:
    return await proxy("GET", f"{SPRING_SERVICE_URL}/api/users/{user_id}", headers=_auth_header(request))


@app.post("/api/users", status_code=201)
async def create_user(payload: dict[str, Any], request: Request) -> Any:
    return await proxy("POST", f"{SPRING_SERVICE_URL}/api/users", payload, headers=_auth_header(request))


@app.put("/api/users/{user_id}")
async def update_user(user_id: int, payload: dict[str, Any], request: Request) -> Any:
    return await proxy("PUT", f"{SPRING_SERVICE_URL}/api/users/{user_id}", payload, headers=_auth_header(request))


@app.delete("/api/users/{user_id}", status_code=204)
async def delete_user(user_id: int, request: Request) -> None:
    await proxy("DELETE", f"{SPRING_SERVICE_URL}/api/users/{user_id}", headers=_auth_header(request))


# ── Categories ────────────────────────────────────────────────────────────────

@app.get("/api/categories")
async def categories() -> Any:
    return await proxy("GET", f"{SPRING_SERVICE_URL}/api/categories")


@app.post("/api/categories", status_code=201)
async def create_category(payload: dict[str, Any], request: Request) -> Any:
    return await proxy("POST", f"{SPRING_SERVICE_URL}/api/categories", payload, headers=_auth_header(request))


# ── Posts ─────────────────────────────────────────────────────────────────────

@app.get("/api/posts")
async def posts() -> Any:
    return await proxy("GET", f"{SPRING_SERVICE_URL}/api/posts")


@app.get("/api/posts/{post_id}")
async def post_details(post_id: int) -> dict[str, Any]:
    post = await proxy("GET", f"{SPRING_SERVICE_URL}/api/posts/{post_id}")
    comments = await proxy("GET", f"{NODE_SERVICE_URL}/comments/{post_id}")
    return {"post": post, "comments": comments}


@app.post("/api/posts", status_code=201)
async def create_post(payload: dict[str, Any], request: Request) -> Any:
    post = await proxy("POST", f"{SPRING_SERVICE_URL}/api/posts", payload, headers=_auth_header(request))
    await proxy("POST", f"{NODE_SERVICE_URL}/embeddings", {
        "post_id": post["id"],
        "title": post["title"],
        "content": post["content"],
    })
    await proxy("POST", f"{NODE_SERVICE_URL}/logs", {
        "user_id": post["userId"],
        "username": post["username"],
        "action": "CREATE_POST",
        "details": f"Created post {post['id']}: {post['title']}",
    })
    return post


@app.put("/api/posts/{post_id}")
async def update_post(post_id: int, payload: dict[str, Any], request: Request) -> Any:
    post = await proxy("PUT", f"{SPRING_SERVICE_URL}/api/posts/{post_id}", payload, headers=_auth_header(request))
    await proxy("POST", f"{NODE_SERVICE_URL}/embeddings", {
        "post_id": post["id"],
        "title": post["title"],
        "content": post["content"],
    })
    await proxy("POST", f"{NODE_SERVICE_URL}/logs", {
        "user_id": post["userId"],
        "username": post["username"],
        "action": "UPDATE_POST",
        "details": f"Updated post {post['id']}: {post['title']}",
    })
    return post


@app.delete("/api/posts/{post_id}", status_code=204)
async def delete_post(post_id: int, request: Request) -> None:
    await proxy("DELETE", f"{SPRING_SERVICE_URL}/api/posts/{post_id}", headers=_auth_header(request))


# ── Comments ──────────────────────────────────────────────────────────────────

@app.post("/api/comments", status_code=201)
async def create_comment(payload: dict[str, Any]) -> Any:
    return await proxy("POST", f"{NODE_SERVICE_URL}/comments", payload)


@app.get("/api/comments/{post_id}")
async def comments(post_id: int) -> Any:
    return await proxy("GET", f"{NODE_SERVICE_URL}/comments/{post_id}")


@app.patch("/api/comments/{comment_id}")
async def update_comment(comment_id: str, payload: dict[str, Any]) -> Any:
    return await proxy("PATCH", f"{NODE_SERVICE_URL}/comments/{comment_id}", payload)


@app.delete("/api/comments/{comment_id}", status_code=204)
async def delete_comment(comment_id: str) -> None:
    await proxy("DELETE", f"{NODE_SERVICE_URL}/comments/{comment_id}")


# ── Search & logs ─────────────────────────────────────────────────────────────

@app.post("/api/search")
async def search(payload: dict[str, Any]) -> Any:
    return await proxy("POST", f"{NODE_SERVICE_URL}/search", payload)


@app.post("/api/logs", status_code=201)
async def create_log(payload: dict[str, Any]) -> Any:
    return await proxy("POST", f"{NODE_SERVICE_URL}/logs", payload)


@app.get("/api/logs")
async def logs() -> Any:
    return await proxy("GET", f"{NODE_SERVICE_URL}/logs")


# ── Catch-all 404 ─────────────────────────────────────────────────────────────

@app.api_route("/api/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
async def fallback(path: str, request: Request) -> Any:
    raise HTTPException(status_code=404, detail=f"Gateway route not found: /api/{path}")
