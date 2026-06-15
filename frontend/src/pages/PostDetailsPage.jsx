import { MessageCircle, Send, Pencil, Trash2, X, Check } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { authenticatedUser, createComment, deletePost, getPostDetails, updatePost } from "../api/client.js";
import CommentThread from "../components/CommentThread.jsx";
import { ErrorMessage, Loading } from "../components/Status.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { showToast } from "../components/Toast.jsx";

export default function PostDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = authenticatedUser();

  const [details, setDetails] = useState(null);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Edit state
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [saving, setSaving] = useState(false);

  // Delete state
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    getPostDetails(id)
      .then((data) => {
        setDetails(data);
        setEditTitle(data.post.title);
        setEditContent(data.post.content);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => load(), [load]);

  async function submitComment(e) {
    e.preventDefault();
    if (!content.trim()) return;
    await createComment({
      post_id: Number(id),
      user_id: user?.id ?? 1,
      username: user?.username ?? "student",
      content,
      parent_id: null,
    });
    setContent("");
    load();
    showToast("Comment added", "success");
  }

  async function saveEdit() {
    if (!editTitle.trim() || !editContent.trim()) return;
    setSaving(true);
    try {
      await updatePost(id, {
        title: editTitle,
        content: editContent,
        userId: details.post.userId,
        categoryId: details.post.categoryId,
      });
      setEditing(false);
      load();
      showToast("Post updated", "success");
    } catch {
      showToast("Failed to update post", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    try {
      await deletePost(id);
      showToast("Post deleted", "success");
      navigate("/");
    } catch {
      showToast("Failed to delete post", "error");
    }
    setConfirmDelete(false);
  }

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;

  const { post, comments } = details;
  const isOwner = user && (user.id === post.userId || user.role === "ADMIN");

  return (
    <section>
      <article className="post-detail">
        <div className="post-detail-header">
          <div className="post-detail-meta">
            <span className="tag">{post.categoryName}</span>
            <span className="muted">by {post.username}</span>
          </div>
          {isOwner && !editing && (
            <div style={{ display: "flex", gap: 6 }}>
              <button className="icon-btn edit" onClick={() => setEditing(true)} title="Edit post">
                <Pencil size={15} /> Edit
              </button>
              <button className="icon-btn delete" onClick={() => setConfirmDelete(true)} title="Delete post">
                <Trash2 size={15} /> Delete
              </button>
            </div>
          )}
        </div>

        {editing ? (
          <div className="edit-form">
            <label>
              Title
              <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
            </label>
            <label>
              Content
              <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} style={{ minHeight: 120 }} />
            </label>
            <div className="edit-form-actions">
              <button className="secondary-button" onClick={() => setEditing(false)}>
                <X size={15} /> Cancel
              </button>
              <button className="primary-button" onClick={saveEdit} disabled={saving}>
                <Check size={15} /> {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        ) : (
          <>
            <h1>{post.title}</h1>
            <p>{post.content}</p>
          </>
        )}
      </article>

      <section className="comments-panel">
        <h2><MessageCircle size={18} /> Comments</h2>
        {user && (
          <form className="comment-form" onSubmit={submitComment}>
            <input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Add a comment…"
            />
            <button type="submit" title="Post comment"><Send size={15} /></button>
          </form>
        )}
        <CommentThread postId={id} comments={comments} onRefresh={load} currentUser={user} />
      </section>

      {confirmDelete && (
        <ConfirmDialog
          title="Delete this post?"
          message="This will permanently delete the post and all its comments. This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </section>
  );
}
