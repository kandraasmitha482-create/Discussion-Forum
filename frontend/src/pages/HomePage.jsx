import { Link } from "react-router-dom";
import { Eye, MessageSquarePlus } from "lucide-react";
import { useEffect, useState } from "react";
import { getPosts } from "../api/client.js";
import { ErrorMessage, Loading } from "../components/Status.jsx";

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getPosts().then(setPosts).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <section>
      <header className="page-header">
        <h1>Discussions</h1>
        <Link className="primary-link" to="/create">
          <MessageSquarePlus size={15} /> New Post
        </Link>
      </header>
      {posts.length === 0 && (
        <div className="empty-state">
          <MessageSquarePlus size={36} style={{ margin: "0 auto 8px", display: "block", color: "var(--border-2)" }} />
          <p>No discussions yet. Start the first one!</p>
        </div>
      )}
      <div className="post-list">
        {posts.map((post) => (
          <Link className="post-row" key={post.id} to={`/posts/${post.id}`}>
            <div>
              <h2>{post.title}</h2>
              <p>{post.content}</p>
              <div className="post-meta">
                <span className="tag">{post.categoryName}</span>
                <span className="muted">by {post.username}</span>
              </div>
            </div>
            <div className="post-row-actions">
              <div className="views"><Eye size={14} /> {post.views ?? 0}</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
