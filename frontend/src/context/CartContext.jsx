import { createContext, useContext, useEffect, useState } from "react";
import { getCart, addToCart, updateCartItem, removeCartItem } from "../api/cart";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], total: 0 });

  const refresh = async () => {
    if (!user) { setCart({ items: [], total: 0 }); return; }
    const res = await getCart();
    setCart(res.data);
  };

  useEffect(() => { refresh(); }, [user]);

  const add = async (product_id, quantity = 1) => {
    const res = await addToCart(product_id, quantity);
    setCart(res.data);
  };

  const update = async (item_id, quantity) => {
    const res = await updateCartItem(item_id, quantity);
    setCart(res.data);
  };

  const remove = async (item_id) => {
    const res = await removeCartItem(item_id);
    setCart(res.data);
  };

  const count = cart.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, count, add, update, remove, refresh }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
