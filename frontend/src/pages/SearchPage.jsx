import { Search, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { semanticSearch } from "../api/client.js";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (!query.trim()) return;
    setError("");
    setLoading(true);
    setSearched(true);
    try {
      setResults(await semanticSearch(query));
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Search failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <header className="page-header"><h1>Semantic Search</h1></header>
      <form className="search-bar" onSubmit={submit}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search discussions by meaning…"
        />
        <button title="Search" disabled={loading}>
          <Search size={18} /> {loading ? "Searching…" : "Search"}
        </button>
      </form>

      {error && <div className="status error">{error}</div>}

      {searched && results.length === 0 && !loading && !error && (
        <div className="empty-state">
          <Search size={32} style={{ margin: "0 auto 8px", display: "block", color: "var(--border-2)" }} />
          <p>No results found. Try different keywords.</p>
        </div>
      )}

      <div className="post-list">
        {results.map((result) => (
          <Link className="post-row" key={result.post_id} to={`/posts/${result.post_id}`}>
            <div>
              <h2>Post #{result.post_id}</h2>
              <p>{result.text}</p>
            </div>
            <div className="post-row-actions">
              <div className="views" style={{ color: "var(--brand)", fontWeight: 600 }}>
                {Math.round(result.score * 100)}% match
              </div>
              <ExternalLink size={14} style={{ color: "var(--text-3)" }} />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
