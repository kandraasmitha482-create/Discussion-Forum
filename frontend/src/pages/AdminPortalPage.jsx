import { Navigate } from "react-router-dom";
import { LogOut, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { authenticatedUser, clearSession, createCategory, getCategories, getLogs, getPosts, getUsers } from "../api/client.js";
import { Loading } from "../components/Status.jsx";

export default function AdminPortalPage() {
  const user = authenticatedUser();
  const [data, setData] = useState({ users: [], categories: [], posts: [], logs: [] });
  const [category, setCategory] = useState({ name: "", slug: "", description: "" });
  const [loading, setLoading] = useState(true);

  async function loadDashboard() {
    const [users, categories, posts, logs] = await Promise.all([getUsers(), getCategories(), getPosts(), getLogs()]);
    setData({ users, categories, posts, logs });
    setLoading(false);
  }

  useEffect(() => {
    const loadInitialDashboard = async () => {
      const [users, categories, posts, logs] = await Promise.all([getUsers(), getCategories(), getPosts(), getLogs()]);
      setData({ users, categories, posts, logs });
      setLoading(false);
    };
    loadInitialDashboard();
  }, []);

  async function submitCategory(event) {
    event.preventDefault();
    await createCategory(category);
    setCategory({ name: "", slug: "", description: "" });
    loadDashboard();
  }

  if (!user) return <Navigate to="/auth" replace />;
  if (user.role !== "ADMIN") return <Navigate to="/portal" replace />;
  if (loading) return <Loading />;

  return (
    <section>
      <header className="page-header">
        <div>
          <h1>Admin Portal</h1>
          <p className="muted">Signed in as {user.username} ({user.role})</p>
        </div>
        <button className="secondary-button" onClick={clearSession}><LogOut size={16} /> Logout</button>
      </header>
      <div className="metric-grid">
        <article className="metric-card"><strong>{data.users.length}</strong><span>Users</span></article>
        <article className="metric-card"><strong>{data.posts.length}</strong><span>Posts</span></article>
        <article className="metric-card"><strong>{data.categories.length}</strong><span>Categories</span></article>
        <article className="metric-card"><strong>{data.logs.length}</strong><span>Logs</span></article>
      </div>
      <div className="admin-grid">
        <section className="form-panel">
          <h2>Users</h2>
          {data.users.map((item) => (
            <div className="table-row" key={item.id}>
              <span>{item.username}</span>
              <strong>{item.role}</strong>
            </div>
          ))}
        </section>
        <form className="form-panel" onSubmit={submitCategory}>
          <h2>Create Category</h2>
          <label>Name<input value={category.name} onChange={(e) => setCategory({ ...category, name: e.target.value })} required /></label>
          <label>Slug<input value={category.slug} onChange={(e) => setCategory({ ...category, slug: e.target.value })} required /></label>
          <label>Description<textarea value={category.description} onChange={(e) => setCategory({ ...category, description: e.target.value })} /></label>
          <button className="primary-button"><Plus size={16} /> Add Category</button>
        </form>
      </div>
    </section>
  );
}
