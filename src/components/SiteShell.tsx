"use client";

import { ReactNode, useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { CartProvider, useCart } from "@/context/CartContext";
import Header, { HeaderUser } from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

function ShellInner({
  children,
  categories,
}: {
  children: ReactNode;
  categories: string[];
}) {
  const router = useRouter();
  const {
    items,
    wishlist,
    totalCount,
    cartOpen,
    setCartOpen,
    updateQty,
    removeItem,
    toastMessage,
    showToast,
  } = useCart();
  const [user, setUser] = useState<HeaderUser | null>(null);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user: HeaderUser | null };
        setUser(data.user ?? null);
      }
    } catch {
      // Ignore network errors
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    showToast("Signed out");
    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        cartCount={totalCount}
        wishlistCount={wishlist.length}
        user={user}
        categories={categories}
        onOpenCart={() => setCartOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1">{children}</main>

      <Footer />

      <CartDrawer
        isOpen={cartOpen}
        items={items}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateQty}
        onRemoveItem={removeItem}
        onProceedToCheckout={() => {
          setCartOpen(false);
          router.push("/checkout");
        }}
      />

      {/* Sharp Toast Notification */}
      <div
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-obsidian text-white border border-white/20 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] flex items-center gap-3 transition-all duration-200 shadow-2xl ${
          toastMessage
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <span className="w-2 h-2 bg-cognac" />
        <span>{toastMessage ?? ""}</span>
      </div>
    </div>
  );
}

export default function SiteShell({
  children,
  categories = ["WALLETS", "BAGS", "BELTS", "ACCESSORIES"],
}: {
  children: ReactNode;
  categories?: string[];
}) {
  return (
    <CartProvider>
      <ShellInner categories={categories}>{children}</ShellInner>
    </CartProvider>
  );
}
