import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminGetProducts, adminDeleteProduct } from "../../api/admin";
import "./Admin.css";

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminGetProducts().then(r => setProducts(r.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"?`)) return;
    await adminDeleteProduct(id);
    load();
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h1>Products</h1>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <Link to="/admin/categories" className="btn btn-outline">Categories</Link>
          <Link to="/admin/products/new" className="btn btn-primary">+ New product</Link>
        </div>
      </div>
      {loading && <div className="spinner-center">Loading…</div>}
      <div className="admin-table">
        <table>
          <thead>
            <tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Active</th><th></th></tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td><Link to={`/product/${p.slug}`}>{p.name}</Link></td>
                <td>{p.category?.name || "—"}</td>
                <td>${Number(p.price).toFixed(2)}</td>
                <td>{p.stock}</td>
                <td>{p.is_active ? "✓" : "✗"}</td>
                <td>
                  <Link to={`/admin/products/${p.id}/edit`} className="table-action">Edit</Link>
                  <button className="table-action danger" onClick={() => handleDelete(p.id, p.name)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
