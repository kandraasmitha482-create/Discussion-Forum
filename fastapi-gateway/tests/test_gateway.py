import respx
from fastapi.testclient import TestClient
from httpx import Response

from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@respx.mock
def test_post_details_aggregates_sql_post_and_comment_tree():
    respx.get("http://localhost:8081/api/posts/1").mock(
        return_value=Response(200, json={"id": 1, "title": "Cloud", "content": "Discuss cloud"})
    )
    respx.get("http://localhost:8082/comments/1").mock(
        return_value=Response(200, json=[{"id": "c1", "content": "Great thread", "replies": []}])
    )

    response = client.get("/api/posts/1")

    assert response.status_code == 200
    assert response.json()["post"]["id"] == 1
    assert response.json()["comments"][0]["content"] == "Great thread"


@respx.mock
def test_categories_returns_list():
    respx.get("http://localhost:8081/api/categories").mock(
        return_value=Response(200, json=[{"id": 1, "name": "General", "slug": "general"}])
    )
    response = client.get("/api/categories")
    assert response.status_code == 200
    assert response.json()[0]["name"] == "General"


@respx.mock
def test_create_post_triggers_embedding_and_log():
    respx.post("http://localhost:8081/api/posts").mock(
        return_value=Response(201, json={
            "id": 5, "title": "Test", "content": "Hello", "userId": 1, "username": "ada"
        })
    )
    respx.post("http://localhost:8082/embeddings").mock(return_value=Response(201, json={}))
    respx.post("http://localhost:8082/logs").mock(return_value=Response(201, json={}))

    response = client.post(
        "/api/posts",
        json={"title": "Test", "content": "Hello", "userId": 1, "categoryId": 1},
        headers={"Authorization": "Bearer testtoken"},
    )
    assert response.status_code == 201
    assert response.json()["id"] == 5


@respx.mock
def test_patch_comment_forwarded_to_node():
    respx.patch("http://localhost:8082/comments/abc123").mock(
        return_value=Response(200, json={"_id": "abc123", "content": "Updated"})
    )
    response = client.patch("/api/comments/abc123", json={"content": "Updated"})
    assert response.status_code == 200
    assert response.json()["content"] == "Updated"


@respx.mock
def test_search_returns_ranked_results():
    respx.post("http://localhost:8082/search").mock(
        return_value=Response(200, json=[{"post_id": 1, "text": "Cloud computing", "score": 0.91}])
    )
    response = client.post("/api/search", json={"query": "cloud"})
    assert response.status_code == 200
    assert response.json()[0]["score"] == 0.91


def test_unknown_route_returns_404():
    response = client.get("/api/nonexistent/route")
    assert response.status_code == 404
