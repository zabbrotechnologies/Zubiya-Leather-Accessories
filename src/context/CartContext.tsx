"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { CartItem, Product } from "@/types/store";

const CART_STORAGE_KEY = "zubiya_cart_v1";
const WISHLIST_STORAGE_KEY = "zubiya_wishlist_v1";

interface CartContextValue {
  items: CartItem[];
  wishlist: string[];
  totalCount: number;
  subtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (
    product: Product,
    swatchIndex?: number,
    monogram?: string,
    qty?: number
  ) => void;
  updateQty: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  isWishlisted: (productId: string) => boolean;
  showToast: (msg: string) => void;
  toastMessage: string | null;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      }
      const savedWish = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWish) {
        const parsedWish = JSON.parse(savedWish);
        if (Array.isArray(parsedWish)) setWishlist(parsedWish);
      }
    } catch {
      // Ignore invalid localStorage
    } finally {
      setHydrated(true);
    }

    // Sync wishlist from Neon DB when user is signed in
    fetch("/api/account/wishlist", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { wishlist?: string[] } | null) => {
        if (data?.wishlist && data.wishlist.length > 0) {
          setWishlist(data.wishlist);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore quota errors
    }
  }, [items, wishlist, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2500);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const addToCart = useCallback(
    (product: Product, swatchIndex = 0, monogram?: string, qty = 1) => {
      const swatch = product.swatches[swatchIndex] ?? product.swatches[0];
      const cleanMonogram = monogram?.trim().toUpperCase() || undefined;
      const key = `${product.id}-${swatch.name}-${cleanMonogram ?? "PLAIN"}`;

      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, qty: i.qty + qty } : i
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            sku: product.sku,
            name: product.name,
            price: product.price,
            color: swatch.name,
            img: swatch.img,
            qty,
            monogram: cleanMonogram,
          },
        ];
      });

      showToast(
        cleanMonogram
          ? `${product.name} (${cleanMonogram}) added`
          : `${product.name} added`
      );
    },
    [showToast]
  );

  const updateQty = useCallback((key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const toggleWishlist = useCallback(
    (product: Product) => {
      setWishlist((prev) => {
        const exists = prev.includes(product.id);
        const next = exists
          ? prev.filter((id) => id !== product.id)
          : [...prev, product.id];

        showToast(
          exists
            ? `${product.name} removed from wishlist`
            : `${product.name} saved to wishlist`
        );

        fetch("/api/account/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wishlist: next }),
        }).catch(() => {});

        return next;
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const totalCount = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        wishlist,
        totalCount,
        subtotal,
        cartOpen,
        setCartOpen,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
        toggleWishlist,
        isWishlisted,
        showToast,
        toastMessage,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
