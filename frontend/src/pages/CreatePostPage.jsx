import { Send } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPost, currentUser, getCategories } from "../api/client.js";

export default function CreatePostPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ title: "", content: "", categoryId: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    getCategories().then((items) => {
      setCategories(items);
      setForm((current) => ({ ...current, categoryId: items[0]?.id || "" }));
    });
  }, []);

  async function submit(event) {
    event.preventDefault();
    try {
      const post = await createPost({
        title: form.title,
        content: form.content,
        userId: currentUser().id,
        categoryId: Number(form.categoryId)
      });
      navigate(`/posts/${post.id}`);
    } catch (err) {
      setError(err.response?.data?.detail?.message || err.message);
    }
  }

  return (
    <section>
      <header className="page-header">
        <h1>Create Post</h1>
      </header>
      <form className="form-panel" onSubmit={submit}>
        {error && <div className="status error">{error}</div>}
        <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
        <label>Category
          <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label>Content<textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required /></label>
        <button className="primary-button"><Send size={16} /> Publish</button>
      </form>
    </section>
  );
}
