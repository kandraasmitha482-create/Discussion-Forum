import { Link, Navigate, useNavigate } from "react-router-dom";
import { LogOut, MessageSquarePlus, Pencil, Trash2, Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { authenticatedUser, clearSession, deletePost, getPosts } from "../api/client.js";
import { Loading } from "../components/Status.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { showToast } from "../components/Toast.jsx";

export default function UserPortalPage() {
  const user = authenticatedUser();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  function loadPosts() {
    getPosts()
      .then((items) => setPosts(items.filter((p) => p.userId === user?.id)))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadPosts(); }, [user?.id]);

  async function handleDelete() {
    try {
      await deletePost(deleteTarget.id);
      showToast("Post deleted", "success");
      loadPosts();
    } catch {
      showToast("Failed to delete post", "error");
    }
    setDeleteTarget(null);
  }

  if (!user) return <Navigate to="/auth" replace />;
  if (loading) return <Loading />;

  return (
    <section>
      <header className="page-header">
        <div>
          <h1>My Portal</h1>
          <p className="muted">Signed in as {user.username} ({user.role})</p>
        </div>
        <button className="secondary-button" onClick={clearSession}>
          <LogOut size={15} /> Logout
        </button>
      </header>

      <div className="metric-grid">
        <article className="metric-card">
          <strong>{posts.length}</strong>
          <span>Your posts</span>
        </article>
        <article className="metric-card">
          <strong style={{ fontSize: "1rem" }}>{user.email}</strong>
          <span>Email</span>
        </article>
      </div>

      <header className="section-header">
        <h2>Your Discussions</h2>
        <Link className="primary-link" to="/create">
          <MessageSquarePlus size={15} /> New Post
        </Link>
      </header>

      <div className="post-list">
        {posts.length === 0 && (
          <div className="empty-state">
            <MessageSquarePlus size={32} style={{ margin: "0 auto 8px", display: "block", color: "var(--border-2)" }} />
            <p>No posts yet. Start a discussion!</p>
          </div>
        )}
        {posts.map((post) => (
          <div className="post-row" key={post.id} style={{ cursor: "default" }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2>{post.title}</h2>
              <p>{post.content}</p>
              <div className="post-meta">
                <span className="tag">{post.categoryName}</span>
                <span className="muted views"><Eye size={13} /> {post.views ?? 0}</span>
              </div>
            </div>
            <div className="post-actions-row" style={{ flexShrink: 0, alignSelf: "flex-start" }}>
              <button
                className="icon-btn"
                onClick={() => navigate(`/posts/${post.id}`)}
                title="View post"
              >
                <Eye size={15} />
              </button>
              <button
                className="icon-btn edit"
                onClick={() => navigate(`/posts/${post.id}`, { state: { startEditing: true } })}
                title="Edit post"
              >
                <Pencil size={15} />
              </button>
              <button
                className="icon-btn delete"
                onClick={() => setDeleteTarget(post)}
                title="Delete post"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {deleteTarget && (
        <ConfirmDialog
          title="Delete this post?"
          message={`"${deleteTarget.title}" will be permanently deleted along with all its comments.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </section>
  );
}
