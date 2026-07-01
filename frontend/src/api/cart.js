import client from "./client";

export const getCart = () => client.get("/cart");
export const addToCart = (product_id, quantity = 1) => client.post("/cart", { product_id, quantity });
export const updateCartItem = (item_id, quantity) => client.patch(`/cart/${item_id}`, { quantity });
export const removeCartItem = (item_id) => client.delete(`/cart/${item_id}`);
