import client from "./client";

export const getProducts = (params) => client.get("/products", { params });
export const getProduct = (slug) => client.get(`/products/${slug}`);
export const getRelated = (id) => client.get(`/products/${id}/related`);
export const getCategories = () => client.get("/categories");
export const getRecommendations = () => client.get("/recommendations/homepage");
export const getPersonalizedRecs = () => client.get("/recommendations/homepage/me");
