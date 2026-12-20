"use client";

import { ShoppingBag, X } from "lucide-react";
import { CartItem } from "@/types/store";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "@/data/products";

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onProceedToCheckout: () => void;
}

export default function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-obsidian/60 z-50 transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />
      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 border-l border-obsidian transform transition-transform duration-300 ease-out flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-obsidian bg-concrete">
          <div>
            <h3 className="font-display text-xl font-bold uppercase tracking-wider text-obsidian">
              Shopping Bag
            </h3>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cognac mt-0.5">
              {totalQty} {totalQty === 1 ? "Item" : "Items"}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Cart"
            className="p-2 border border-obsidian/20 hover:bg-obsidian hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="px-6 py-3 border-b border-obsidian/15 bg-white">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-obsidian/80 mb-2">
            {remainingForFreeShipping === 0
              ? "Complimentary Express Shipping Unlocked"
              : `Add ${formatPrice(remainingForFreeShipping)} more for complimentary express shipping`}
          </p>
          <div className="w-full h-1 bg-concrete overflow-hidden">
            <div
              className="h-full bg-cognac transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-3">
              <div className="w-14 h-14 border border-obsidian/20 flex items-center justify-center text-obsidian/40">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="font-display text-lg font-bold uppercase">Your Bag is Empty</p>
              <p className="text-[11px] uppercase tracking-[0.14em] text-obsidian/55 max-w-[220px]">
                Select leather goods to begin your order.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="flex gap-4 pb-5 border-b border-obsidian/15">
                <img
                  src={item.img}
                  alt={item.name}
                  className="w-20 h-24 object-cover bg-concrete border border-obsidian/10 flex-shrink-0"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-display text-sm font-bold uppercase">{item.name}</h4>
                      <button
                        onClick={() => onRemoveItem(item.key)}
                        aria-label="Remove"
                        className="text-obsidian/40 hover:text-cognac transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-obsidian/55 mt-0.5">
                      {item.color}
                      {item.monogram ? ` • Monogram: ${item.monogram}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-obsidian">
                      <button
                        onClick={() => onUpdateQty(item.key, -1)}
                        className="px-2.5 py-1 text-xs font-bold hover:bg-obsidian hover:text-white transition-colors"
                      >
                        -
                      </button>
                      <span className="px-3 py-1 text-xs font-semibold">{item.qty}</span>
                      <button
                        onClick={() => onUpdateQty(item.key, 1)}
                        className="px-2.5 py-1 text-xs font-bold hover:bg-obsidian hover:text-white transition-colors"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-display text-sm font-bold">
                      {formatPrice(item.price * item.qty)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        <div className="border-t border-obsidian bg-concrete px-6 py-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.18em]">Subtotal</span>
            <span className="font-display text-2xl font-bold text-obsidian">
              {formatPrice(subtotal)}
            </span>
          </div>
          <p className="text-[10px] uppercase tracking-[0.14em] text-obsidian/60">
            Shipping &amp; monogramming calculated at checkout.
          </p>
          <button
            onClick={onProceedToCheckout}
            disabled={items.length === 0}
            className="w-full bg-obsidian text-white py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-cognac transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Checkout Now
          </button>
        </div>
      </aside>
    </>
  );
}
