import { useEffect, useState } from "react";
import { getCategories } from "../api/client.js";
import { ErrorMessage, Loading } from "../components/Status.jsx";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getCategories().then(setCategories).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <section>
      <header className="page-header">
        <h1>Categories</h1>
      </header>
      <div className="category-grid">
        {categories.map((category) => (
          <article className="category-card" key={category.id}>
            <h2>{category.name}</h2>
            <span>/{category.slug}</span>
            <p>{category.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
