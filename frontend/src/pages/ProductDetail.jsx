import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getProduct, getRelated } from "../api/products";
import { useCart } from "../context/CartContext";
import ProductGrid from "../components/product/ProductGrid";
import "./ProductDetail.css";

export default function ProductDetail() {
  const { slug } = useParams();
  const { add } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getProduct(slug)
      .then(r => {
        setProduct(r.data);
        return getRelated(r.data.id);
      })
      .then(r => setRelated(r.data))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAdd = async () => {
    await add(product.id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return <div className="spinner-center">Loading…</div>;
  if (!product) return <div className="spinner-center">Product not found.</div>;

  return (
    <div>
      <div className="product-detail">
        <img
          src={product.image_url || "https://via.placeholder.com/500x380?text=No+Image"}
          alt={product.name}
          className="product-detail-img"
        />
        <div className="product-detail-info">
          {product.category && (
            <Link to={`/category/${product.category.slug}`} className="product-cat-link">
              {product.category.name}
            </Link>
          )}
          <h1>{product.name}</h1>
          <p className="product-detail-price">${Number(product.price).toFixed(2)}</p>
          <p className="product-detail-desc">{product.description}</p>
          {product.tags?.length > 0 && (
            <div className="product-tags">
              {product.tags.map(t => <span key={t} className="tag">{t}</span>)}
            </div>
          )}
          <p className="stock-info">{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</p>
          <div className="add-row">
            <input
              type="number" min={1} max={product.stock}
              value={qty} onChange={e => setQty(Number(e.target.value))}
              className="qty-input"
            />
            <button
              className="btn btn-primary"
              onClick={handleAdd}
              disabled={product.stock === 0}
            >
              {added ? "Added!" : "Add to cart"}
            </button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section style={{ marginTop: "3rem" }}>
          <h2>You might also like</h2>
          <div style={{ marginTop: "1rem" }}>
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </div>
  );
}
