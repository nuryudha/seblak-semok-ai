import { ReactNode, createContext, useContext, useEffect, useState } from 'react';

export interface CartTopping {
  id: number;
  name: string;
  price: number;
}

export interface CartItem {
  cartKey: string;   // "${id}-${spiceLevel}-${sortedToppingIds}" — used for merge
  id: number;        // menu item ID
  name: string;
  price: number;     // menu item base price (excluding toppings)
  image: string;
  qty: number;
  spiceLevel: number;
  toppings: CartTopping[];
}

export type AddItemInput = Omit<CartItem, 'cartKey' | 'qty'>;

function buildCartKey(id: number, spiceLevel: number, toppings: CartTopping[]): string {
  const toppingIds = [...toppings].map(t => t.id).sort().join(',');
  return `${id}-${spiceLevel}-${toppingIds}`;
}

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: AddItemInput) => void;
  removeItem: (cartKey: string) => void;
  updateQty: (cartKey: string, qty: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  total: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('cart_items');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });
  const [isOpen, setIsOpen] = useState(false);

  const addItem = (input: AddItemInput) => {
    const cartKey = buildCartKey(input.id, input.spiceLevel, input.toppings);
    setItems(prev => {
      const existing = prev.find(i => i.cartKey === cartKey);
      if (existing) {
        return prev.map(i => i.cartKey === cartKey ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...input, cartKey, qty: 1 }];
    });
    setIsOpen(true);
  };

  const removeItem = (cartKey: string) => {
    setItems(prev => prev.filter(i => i.cartKey !== cartKey));
  };

  const updateQty = (cartKey: string, qty: number) => {
    if (qty <= 0) {
      removeItem(cartKey);
      return;
    }
    setItems(prev => prev.map(i => i.cartKey === cartKey ? { ...i, qty } : i));
  };

  const clearCart = () => {
    setItems([]);
    localStorage.removeItem('cart_items');
  };
  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  // Total includes per-item toppings
  const total = items.reduce((sum, i) => {
    const toppingsTotal = i.toppings.reduce((t, top) => t + top.price, 0);
    return sum + (i.price + toppingsTotal) * i.qty;
  }, 0);

  const itemCount = items.reduce((sum, i) => sum + i.qty, 0);

  // Sync to localStorage whenever items change
  useEffect(() => {
    localStorage.setItem('cart_items', JSON.stringify(items));
  }, [items]);

  return (
    <CartContext.Provider value={{
      items, isOpen,
      addItem, removeItem, updateQty, clearCart,
      openCart, closeCart,
      total, itemCount,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
