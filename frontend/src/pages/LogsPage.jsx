import { useEffect, useState } from "react";
import { getLogs } from "../api/client.js";
import { ErrorMessage, Loading } from "../components/Status.jsx";

export default function LogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getLogs().then(setLogs).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <section>
      <header className="page-header"><h1>Activity Logs</h1></header>
      <div className="log-list">
        {logs.map((log) => (
          <article className="log-row" key={log._id}>
            <strong>{log.action}</strong>
            <span>{log.username}</span>
            <p>{log.details}</p>
            <time>{new Date(log.timestamp).toLocaleString()}</time>
          </article>
        ))}
      </div>
    </section>
  );
}
