import client from "./client";

export const getOrders = () => client.get("/orders");
export const getOrder = (id) => client.get(`/orders/${id}`);
export const createPaymentIntent = () => client.post("/checkout/create-payment-intent");
