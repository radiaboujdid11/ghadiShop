import client from "./client";

export const adminGetProducts = () => client.get("/admin/products");
export const adminCreateProduct = (data) => client.post("/admin/products", data);
export const adminUpdateProduct = (id, data) => client.patch(`/admin/products/${id}`, data);
export const adminDeleteProduct = (id) => client.delete(`/admin/products/${id}`);

export const adminGetCategories = () => client.get("/admin/categories");
export const adminCreateCategory = (data) => client.post("/admin/categories", data);
export const adminDeleteCategory = (id) => client.delete(`/admin/categories/${id}`);
