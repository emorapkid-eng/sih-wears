import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useProducts } from "./products-context";
import type { Product } from "./shop";

export type CartLine = { id: string; qty: number; size?: string };

export type CartItem = {
  product: Product;
  qty: number;
  size?: string;
  lineKey: string;
};

/** Unique key for a cart line, incorporating size when present. */
export const lineKey = (l: CartLine) => (l.size ? `${l.id}||${l.size}` : l.id);

type CartCtx = {
  lines: CartLine[];
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (id: string, qty?: number, size?: string) => void;
  setQty: (key: string, qty: number) => void;
  setSize: (key: string, newSize: string) => void;
  remove: (key: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "sih-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const products = useProducts();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines]);

  const add = useCallback((id: string, qty = 1, size?: string) => {
    setLines((prev) => {
      // Find product to determine default size if it's a hoodie
      const prod = products.find((p) => p.id === id);
      const effectiveSize = size || (prod?.category === "hoodies" ? "M" : undefined);
      const key = effectiveSize ? `${id}||${effectiveSize}` : id;
      const found = prev.find((l) => (l.size ? `${l.id}||${l.size}` : l.id) === key);
      if (found) {
        return prev.map((l) =>
          (l.size ? `${l.id}||${l.size}` : l.id) === key ? { ...l, qty: l.qty + qty } : l,
        );
      }
      return [...prev, { id, qty, size: effectiveSize }];
    });
    setOpen(true);
  }, [products]);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => (l.size ? `${l.id}||${l.size}` : l.id) !== key && l.id !== key)
        : prev.map((l) => {
            const lKey = l.size ? `${l.id}||${l.size}` : l.id;
            return lKey === key || (l.id === key && !l.size) ? { ...l, qty } : l;
          }),
    );
  }, []);

  const setSize = useCallback((lineKey: string, newSize: string) => {
    setLines((prev) => {
      const idx = prev.findIndex((l) => (l.size ? `${l.id}||${l.size}` : l.id) === lineKey);
      if (idx === -1) return prev;
      const targetItem = prev[idx];
      const newTargetKey = `${targetItem.id}||${newSize}`;

      const existingIdx = prev.findIndex((l) => (l.size ? `${l.id}||${l.size}` : l.id) === newTargetKey);
      if (existingIdx !== -1 && existingIdx !== idx) {
        return prev
          .map((l, i) => (i === existingIdx ? { ...l, qty: l.qty + targetItem.qty } : l))
          .filter((_, i) => i !== idx);
      }
      return prev.map((l, i) => (i === idx ? { ...l, size: newSize } : l));
    });
  }, []);

  const remove = useCallback((key: string) => {
    setLines((prev) =>
      prev.filter((l) => (l.size ? `${l.id}||${l.size}` : l.id) !== key && l.id !== key),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const items = useMemo(
    () =>
      lines
        .map((l) => {
          const product = products.find((p) => p.id === l.id);
          const effectiveSize = l.size || (product?.category === "hoodies" ? "M" : undefined);
          const lKey = effectiveSize ? `${l.id}||${effectiveSize}` : l.id;
          return product ? { product, qty: l.qty, size: effectiveSize, lineKey: lKey } : null;
        })
        .filter(Boolean) as CartItem[],
    [lines, products],
  );

  const value: CartCtx = {
    lines,
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    subtotal: items.reduce((s, i) => s + i.qty * i.product.price, 0),
    add,
    setQty,
    setSize,
    remove,
    clear,
    open,
    setOpen,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
