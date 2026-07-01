import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminGetCategories, adminCreateCategory, adminDeleteCategory } from "../../api/admin";
import "./Admin.css";

export default function AdminCategories() {
  const [cats, setCats] = useState([]);
  const [form, setForm] = useState({ name: "", slug: "", description: "" });
  const [error, setError] = useState("");

  const load = () => adminGetCategories().then(r => setCats(r.data));
  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault(); setError("");
    try { await adminCreateCategory(form); setForm({ name: "", slug: "", description: "" }); load(); }
    catch (e) { setError(e.response?.data?.detail || "Failed"); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    await adminDeleteCategory(id); load();
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h1>Categories</h1>
        <Link to="/admin/products" className="btn btn-outline">← Products</Link>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", alignItems: "start" }}>
        <div>
          <h2 style={{ marginBottom: "1rem" }}>Add category</h2>
          <form onSubmit={handleCreate} className="card">
            <div className="form-group"><label>Name *</label><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
            <div className="form-group"><label>Slug *</label><input required value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} /></div>
            <div className="form-group"><label>Description</label><input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
            {error && <p className="error-msg">{error}</p>}
            <button type="submit" className="btn btn-primary">Create</button>
          </form>
        </div>

        <div>
          <h2 style={{ marginBottom: "1rem" }}>Existing</h2>
          <div className="admin-table">
            <table>
              <thead><tr><th>Name</th><th>Slug</th><th></th></tr></thead>
              <tbody>
                {cats.map(c => (
                  <tr key={c.id}>
                    <td>{c.name}</td><td>{c.slug}</td>
                    <td><button className="table-action danger" onClick={() => handleDelete(c.id, c.name)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
