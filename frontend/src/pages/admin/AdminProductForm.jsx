import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { adminGetProducts, adminCreateProduct, adminUpdateProduct } from "../../api/admin";
import { getCategories } from "../../api/products";
import "./Admin.css";

const EMPTY = { name: "", slug: "", description: "", price: "", category_id: "", tags: "", stock: 0, image_url: "", is_active: true };

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(EMPTY);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getCategories().then(r => setCategories(r.data));
    if (isEdit) {
      adminGetProducts().then(r => {
        const p = r.data.find(x => x.id === parseInt(id));
        if (p) setForm({ ...p, tags: (p.tags || []).join(", "), category_id: p.category_id || "" });
      });
    }
  }, [id]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSaving(true);
    try {
      const data = {
        ...form,
        price: parseFloat(form.price),
        stock: parseInt(form.stock),
        category_id: form.category_id ? parseInt(form.category_id) : null,
        tags: form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
      };
      isEdit ? await adminUpdateProduct(id, data) : await adminCreateProduct(data);
      navigate("/admin/products");
    } catch (e) {
      setError(e.response?.data?.detail || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <h1>{isEdit ? "Edit product" : "New product"}</h1>
      <form onSubmit={handleSubmit} style={{ marginTop: "1.5rem" }}>
        <div className="form-group"><label>Name *</label><input required value={form.name} onChange={e => set("name", e.target.value)} /></div>
        <div className="form-group"><label>Slug *</label><input required value={form.slug} onChange={e => set("slug", e.target.value)} /></div>
        <div className="form-group"><label>Description</label><textarea rows={3} value={form.description} onChange={e => set("description", e.target.value)} /></div>
        <div className="form-group"><label>Price *</label><input type="number" step="0.01" required value={form.price} onChange={e => set("price", e.target.value)} /></div>
        <div className="form-group">
          <label>Category</label>
          <select value={form.category_id} onChange={e => set("category_id", e.target.value)}>
            <option value="">— None —</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="form-group"><label>Tags (comma separated)</label><input value={form.tags} onChange={e => set("tags", e.target.value)} placeholder="electronics, wireless, audio" /></div>
        <div className="form-group"><label>Stock</label><input type="number" value={form.stock} onChange={e => set("stock", e.target.value)} /></div>
        <div className="form-group"><label>Image URL</label><input value={form.image_url} onChange={e => set("image_url", e.target.value)} /></div>
        <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "1rem" }}>
          <input type="checkbox" checked={form.is_active} onChange={e => set("is_active", e.target.checked)} />
          Active (visible in store)
        </label>
        {error && <p className="error-msg">{error}</p>}
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
          <button type="button" className="btn btn-outline" onClick={() => navigate("/admin/products")}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
