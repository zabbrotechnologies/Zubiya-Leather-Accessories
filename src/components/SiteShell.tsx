"use client";

import { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CartProvider, useCart } from "@/context/CartContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

function ShellInner({ children }: { children: ReactNode }) {
  const router = useRouter();
  const {
    items,
    totalCount,
    cartOpen,
    setCartOpen,
    updateQty,
    removeItem,
    toastMessage,
  } = useCart();

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        cartCount={totalCount}
        onOpenCart={() => setCartOpen(true)}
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

export default function SiteShell({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <ShellInner>{children}</ShellInner>
    </CartProvider>
  );
}
