import { useState } from 'react';
import { ORDER_ITEMS } from '@root/data/checkout';

export function useCart() {
  const [items, setItems] = useState(ORDER_ITEMS);

  const updateQuantity = (id: string, delta: number) => {
    setItems((prevItems) => 
      prevItems.map((item) => {
        if (item.id === id) {
          const newQuantity = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const checkoutAmount = (subtotal + 15 - 15).toString(); // Adjusting for delivery/promo

  return { subtotal, checkoutAmount, items, updateQuantity };
}
