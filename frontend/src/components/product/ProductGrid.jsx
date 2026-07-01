import ProductCard from "./ProductCard";
import "./ProductGrid.css";

export default function ProductGrid({ products, loading }) {
  if (loading) return <div className="grid-loading">Loading products…</div>;
  if (!products?.length) return <div className="grid-empty">No products found.</div>;
  return (
    <div className="product-grid">
      {products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
