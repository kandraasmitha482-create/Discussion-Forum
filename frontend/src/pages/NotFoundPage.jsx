import { Link } from "react-router-dom";
import { Home, AlertCircle } from "lucide-react";

export default function NotFoundPage() {
  return (
    <section>
      <div className="empty-state" style={{ paddingTop: "80px" }}>
        <AlertCircle size={48} style={{ margin: "0 auto 16px", display: "block", color: "var(--border-2)" }} />
        <h1 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "8px", color: "var(--text)" }}>
          Page Not Found
        </h1>
        <p>The page you're looking for doesn't exist or has been moved.</p>
        <Link
          to="/"
          className="primary-button"
          style={{ display: "inline-flex", marginTop: "20px" }}
        >
          <Home size={16} /> Back to Home
        </Link>
      </div>
    </section>
  );
}
