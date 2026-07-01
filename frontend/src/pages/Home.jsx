import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories, getRecommendations, getPersonalizedRecs } from "../api/products";
import ProductGrid from "../components/product/ProductGrid";
import { useAuth } from "../context/AuthContext";
import "./Home.css";

export default function Home() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [recs, setRecs] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(true);

  useEffect(() => {
    getCategories().then(r => setCategories(r.data));
  }, []);

  useEffect(() => {
    setLoadingRecs(true);
    const fn = user ? getPersonalizedRecs : getRecommendations;
    fn()
      .then(r => setRecs(r.data))
      .finally(() => setLoadingRecs(false));
  }, [user]);

  return (
    <div>
      <div className="hero-banner">
        <h1>Welcome to ghadiShop</h1>
        <p>Discover curated products just for you</p>
        <Link to="/category/electronics" className="btn btn-primary">Shop now</Link>
      </div>

      <section className="categories-row">
        <h2>Browse Categories</h2>
        <div className="category-chips">
          {categories.map(cat => (
            <Link key={cat.id} to={`/category/${cat.slug}`} className="category-chip">
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="section-title">
          {user ? "Recommended for you" : "Popular products"}
        </h2>
        <ProductGrid products={recs} loading={loadingRecs} />
      </section>
    </div>
  );
}
