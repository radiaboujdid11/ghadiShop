import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProducts, getCategories } from "../api/products";
import ProductGrid from "../components/product/ProductGrid";
import "./CategoryPage.css";

export default function CategoryPage() {
  const { slug } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("popular");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    getCategories().then(r => {
      const cat = r.data.find(c => c.slug === slug);
      setCategory(cat || { name: slug });
    });
  }, [slug]);

  useEffect(() => {
    setLoading(true);
    const params = { sort };
    if (category?.id) params.category_id = category.id;
    if (search) params.search = search;
    if (minPrice) params.min_price = minPrice;
    if (maxPrice) params.max_price = maxPrice;

    getProducts(params)
      .then(r => setProducts(r.data))
      .finally(() => setLoading(false));
  }, [category, search, sort, minPrice, maxPrice]);

  return (
    <div>
      <div className="category-header">
        <h1>{category?.name || "Products"}</h1>
      </div>

      <div className="filters">
        <input
          className="search-input"
          placeholder="Search…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="popular">Most popular</option>
          <option value="newest">Newest</option>
          <option value="price_asc">Price ↑</option>
          <option value="price_desc">Price ↓</option>
        </select>
        <input type="number" placeholder="Min $" value={minPrice} onChange={e => setMinPrice(e.target.value)} style={{ width: 90 }} />
        <input type="number" placeholder="Max $" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} style={{ width: 90 }} />
      </div>

      <ProductGrid products={products} loading={loading} />
    </div>
  );
}
