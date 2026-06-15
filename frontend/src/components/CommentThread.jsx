import { useState } from "react";
import { CornerDownRight, Send, Trash2, Pencil, Check, X } from "lucide-react";
import { createComment, deleteComment, updateComment } from "../api/client.js";
import { showToast } from "./Toast.jsx";

export default function CommentThread({ postId, comments, onRefresh, currentUser }) {
  return (
    <div className="thread">
      {comments.length === 0 && (
        <p className="muted" style={{ padding: "12px 0" }}>No comments yet. Be the first!</p>
      )}
      {comments.map((comment) => (
        <CommentNode
          key={comment.id || comment._id}
          postId={postId}
          comment={comment}
          onRefresh={onRefresh}
          currentUser={currentUser}
        />
      ))}
    </div>
  );
}

function CommentNode({ postId, comment, onRefresh, currentUser }) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);

  const isOwner = currentUser && (
    currentUser.username === comment.username ||
    currentUser.role === "ADMIN"
  );

  async function submitReply(e) {
    e.preventDefault();
    if (!replyContent.trim()) return;
    try {
      await createComment({
        post_id: Number(postId),
        user_id: currentUser?.id ?? 1,
        username: currentUser?.username ?? "student",
        content: replyContent,
        parent_id: comment.id || comment._id,
      });
      setReplyContent("");
      setReplyOpen(false);
      onRefresh();
      showToast("Reply added", "success");
    } catch {
      showToast("Failed to add reply", "error");
    }
  }

  async function saveEdit() {
    if (!editContent.trim()) return;
    try {
      await updateComment(comment.id || comment._id, editContent);
      setEditing(false);
      onRefresh();
      showToast("Comment updated", "success");
    } catch {
      showToast("Failed to update comment", "error");
    }
  }

  async function handleDelete() {
    try {
      await deleteComment(comment.id || comment._id);
      onRefresh();
      showToast("Comment deleted", "success");
    } catch {
      showToast("Failed to delete comment", "error");
    }
  }

  return (
    <article className="comment">
      <div className="comment-meta">
        <strong>{comment.username || "student"}</strong>
      </div>

      {editing ? (
        <div className="edit-form" style={{ marginBottom: "8px" }}>
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            style={{ minHeight: "72px" }}
            autoFocus
          />
          <div className="edit-form-actions">
            <button className="icon-btn" onClick={() => setEditing(false)} title="Cancel">
              <X size={14} /> Cancel
            </button>
            <button className="primary-button" style={{ height: "30px", fontSize: "0.8rem" }} onClick={saveEdit}>
              <Check size={14} /> Save
            </button>
          </div>
        </div>
      ) : (
        <p>{comment.content}</p>
      )}

      <div className="comment-footer">
        {currentUser && !editing && (
          <button className="icon-btn reply" onClick={() => setReplyOpen((v) => !v)}>
            <CornerDownRight size={13} /> Reply
          </button>
        )}
        {isOwner && !editing && (
          <>
            <button className="icon-btn edit" onClick={() => { setEditing(true); setEditContent(comment.content); }} title="Edit comment">
              <Pencil size={13} /> Edit
            </button>
            <button className="icon-btn delete" onClick={handleDelete} title="Delete comment">
              <Trash2 size={13} /> Delete
            </button>
          </>
        )}
      </div>

      {replyOpen && (
        <form className="reply-form" onSubmit={submitReply}>
          <input
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            placeholder="Write a reply…"
            autoFocus
          />
          <button type="submit" title="Send reply"><Send size={14} /></button>
        </form>
      )}

      {comment.replies?.length > 0 && (
        <div className="replies">
          {comment.replies.map((reply) => (
            <CommentNode
              key={reply.id || reply._id}
              postId={postId}
              comment={reply}
              onRefresh={onRefresh}
              currentUser={currentUser}
            />
          ))}
        </div>
      )}
    </article>
  );
}
