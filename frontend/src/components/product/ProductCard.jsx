import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import "./ProductCard.css";

export default function ProductCard({ product }) {
  const { add } = useCart();

  return (
    <div className="product-card">
      <Link to={`/product/${product.slug}`}>
        <img
          src={product.image_url || "https://via.placeholder.com/300x200?text=No+Image"}
          alt={product.name}
          className="product-card-img"
        />
      </Link>
      <div className="product-card-body">
        {product.category && (
          <span className="product-category">{product.category.name}</span>
        )}
        <Link to={`/product/${product.slug}`} className="product-name">
          {product.name}
        </Link>
        <div className="product-footer">
          <span className="product-price">${Number(product.price).toFixed(2)}</span>
          <button
            className="btn-add"
            onClick={() => add(product.id)}
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? "Out of stock" : "Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
