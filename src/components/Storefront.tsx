"use client";

import { useState, useEffect, useCallback } from "react";
import { products } from "@/data/products";
import { CartItem, FilterCategory, Product } from "@/types/store";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import CategoryGrid from "@/components/CategoryGrid";
import ProductShowcase from "@/components/ProductShowcase";
import HeritageSection from "@/components/HeritageSection";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import ProductModal from "@/components/ProductModal";
import CheckoutModal from "@/components/CheckoutModal";

const CART_STORAGE_KEY = "zubiya_cart_v1";

export default function Storefront() {
  const [activeCategory, setActiveCategory] = useState<FilterCategory>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSwatches, setSelectedSwatches] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    products.forEach((p) => {
      initial[p.id] = 0;
    });
    return initial;
  });
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // Ignore invalid localStorage state
    } finally {
      setCartHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!cartHydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart, cartHydrated]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleSelectCategory = (cat: FilterCategory) => {
    setActiveCategory(cat);
    const el = document.getElementById("featured");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectSwatch = (productId: string, idx: number) => {
    setSelectedSwatches((prev) => ({ ...prev, [productId]: idx }));
  };

  const handleAddToCart = (product: Product, monogram?: string) => {
    const swatchIdx = selectedSwatches[product.id] ?? 0;
    const swatch = product.swatches[swatchIdx] ?? product.swatches[0];
    const cleanMonogram = monogram?.trim().toUpperCase() || undefined;
    const key = `${product.id}-${swatch.name}-${cleanMonogram ?? "PLAIN"}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + 1 } : item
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
          qty: 1,
          monogram: cleanMonogram,
        },
      ];
    });

    showToast(
      cleanMonogram ? `${product.name} (${cleanMonogram}) added` : `${product.name} added`
    );
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        cartCount={totalCartCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setCartOpen(true)}
        onSelectCategory={handleSelectCategory}
      />

      <main className="flex-1">
        <Hero
          featuredProduct={products[0]}
          onInspectFeatured={(p) => setInspectedProduct(p)}
        />
        <CategoryGrid onSelectCategory={handleSelectCategory} />
        <ProductShowcase
          products={products}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          selectedSwatches={selectedSwatches}
          onSelectCategory={handleSelectCategory}
          onSelectSwatch={handleSelectSwatch}
          onAddToCart={(p) => handleAddToCart(p)}
          onInspectProduct={(p) => setInspectedProduct(p)}
        />
        <HeritageSection />
      </main>

      <Footer onSelectCategory={handleSelectCategory} onShowToast={showToast} />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <ProductModal
        product={inspectedProduct}
        selectedSwatchIndex={
          inspectedProduct ? (selectedSwatches[inspectedProduct.id] ?? 0) : 0
        }
        onSelectSwatch={handleSelectSwatch}
        onClose={() => setInspectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        items={cart}
        onClose={() => setCheckoutOpen(false)}
        onOrderSuccess={(orderId) => {
          setCart([]);
          showToast(`Order ${orderId} confirmed`);
        }}
      />

      {/* Sharp Toast Notification */}
      <div
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-obsidian text-white border border-white/20 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] flex items-center gap-3 transition-all duration-200 shadow-2xl ${
          toastMessage ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <span className="w-2 h-2 bg-cognac" />
        <span>{toastMessage ?? ""}</span>
      </div>
    </div>
  );
}
