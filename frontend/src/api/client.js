import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
});

// Attach JWT to every request if a session exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("forumToken");
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

export async function getCategories() {
  const { data } = await api.get("/api/categories");
  return data;
}

export async function register(payload) {
  const { data } = await api.post("/api/auth/register", payload);
  return data;
}

export async function login(payload) {
  const { data } = await api.post("/api/auth/login", payload);
  return data;
}

export async function getPosts() {
  const { data } = await api.get("/api/posts");
  return data;
}

export async function getUsers() {
  const { data } = await api.get("/api/users");
  return data;
}

export async function createCategory(payload) {
  const { data } = await api.post("/api/categories", payload);
  return data;
}

export async function getPostDetails(id) {
  const { data } = await api.get(`/api/posts/${id}`);
  return data;
}

export async function createPost(payload) {
  const { data } = await api.post("/api/posts", payload);
  return data;
}

export async function updatePost(id, payload) {
  const { data } = await api.put(`/api/posts/${id}`, payload);
  return data;
}

export async function deletePost(id) {
  await api.delete(`/api/posts/${id}`);
}

export async function createComment(payload) {
  const { data } = await api.post("/api/comments", payload);
  return data;
}

export async function updateComment(id, content) {
  const { data } = await api.patch(`/api/comments/${id}`, { content });
  return data;
}

export async function deleteComment(id) {
  await api.delete(`/api/comments/${id}`);
}

export async function semanticSearch(query) {
  const { data } = await api.post("/api/search", { query });
  return data;
}

export async function getLogs() {
  const { data } = await api.get("/api/logs");
  return data;
}

export function currentUser() {
  const stored = localStorage.getItem("forumUser");
  return stored ? JSON.parse(stored) : { id: 1, username: "ada" };
}

export function authenticatedUser() {
  const stored = localStorage.getItem("forumUser");
  return stored ? JSON.parse(stored) : null;
}

export function saveSession(result) {
  localStorage.setItem("forumUser", JSON.stringify(result.user));
  localStorage.setItem("forumToken", result.token);
  window.dispatchEvent(new Event("auth-changed"));
}

export function clearSession() {
  localStorage.removeItem("forumUser");
  localStorage.removeItem("forumToken");
  window.dispatchEvent(new Event("auth-changed"));
}
