import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Product } from "./products";
import type { LiveProductInfo } from "./catalog";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  volume: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  addItem: (p: Product, qty?: number) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, qty: number) => void;
  clear: () => void;
  /** Aligne prix, noms et volumes sur la base ; retourne les changements à signaler. */
  syncWithLive: (live: Map<string, LiveProductInfo>) => CartSyncReport;
  total: number;
  count: number;
}

export interface CartSyncReport {
  priceChanged: { name: string; before: number; after: number }[];
  unavailable: string[];
}

const CartContext = createContext<CartContextValue | null>(null);
/** À part et stable : une carte parfum ne se redessine pas à chaque changement du panier. */
const AddItemContext = createContext<CartContextValue["addItem"] | null>(null);
const STORAGE_KEY = "alkareem_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const addItem = useCallback((p: Product, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === p.id);
      if (existing) {
        return prev.map((i) => (i.productId === p.id ? { ...i, quantity: i.quantity + qty } : i));
      }
      return [
        ...prev,
        {
          productId: p.id,
          name: p.name,
          price: p.price,
          image: p.image,
          volume: p.volume ?? "",
          quantity: qty,
        },
      ];
    });
  }, []);

  const removeItem = (productId: string) =>
    setItems((prev) => prev.filter((i) => i.productId !== productId));

  const updateQty = (productId: string, qty: number) =>
    setItems((prev) =>
      prev
        .map((i) => (i.productId === productId ? { ...i, quantity: Math.max(1, qty) } : i))
        .filter((i) => i.quantity > 0),
    );

  const clear = () => setItems([]);

  const syncWithLive = (live: Map<string, LiveProductInfo>): CartSyncReport => {
    const report: CartSyncReport = { priceChanged: [], unavailable: [] };
    const next = items.map((i) => {
      const l = live.get(i.productId);
      if (!l || !l.inStock) {
        report.unavailable.push(i.name);
        return i;
      }
      if (l.price !== i.price)
        report.priceChanged.push({ name: l.name, before: i.price, after: l.price });
      return { ...i, name: l.name, volume: l.volume ?? "", price: l.price };
    });
    setItems(next);
    return report;
  };
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQty, clear, syncWithLive, total, count }}
    >
      <AddItemContext.Provider value={addItem}>{children}</AddItemContext.Provider>
    </CartContext.Provider>
  );
}

export function useAddItem() {
  const addItem = useContext(AddItemContext);
  if (!addItem) throw new Error("useAddItem must be inside CartProvider");
  return addItem;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
}
