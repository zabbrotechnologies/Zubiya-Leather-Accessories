"use client";

import { useState, FormEvent } from "react";
import { X, CheckCircle2 } from "lucide-react";
import { CartItem } from "@/types/store";
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  formatPrice,
} from "@/data/products";

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onOrderSuccess: (orderId: string) => void;
}

export default function CheckoutModal({
  isOpen,
  items,
  onClose,
  onOrderSuccess,
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CARD" | "COD">("UPI");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : STANDARD_SHIPPING_FEE;
  const total = subtotal + shipping;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || items.length === 0) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          email,
          phone,
          address,
          city,
          state: stateName,
          pincode,
          paymentMethod,
          items,
          subtotal,
          shipping,
          total,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to place order. Please check your details.");
        return;
      }
      setConfirmedOrderId(data.orderId);
      onOrderSuccess(data.orderId);
    } catch {
      setError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setConfirmedOrderId(null);
    setError("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/75">
      <div className="relative bg-white border border-obsidian w-full max-w-3xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 border-b border-obsidian bg-concrete">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-cognac">
              Zubiya Atelier Checkout
            </p>
            <h3 className="font-display text-xl font-bold uppercase tracking-wider text-obsidian">
              {confirmedOrderId ? "Order Confirmed" : "Shipping & Payment"}
            </h3>
          </div>
          <button
            onClick={handleClose}
            aria-label="Close Checkout"
            className="p-2 border border-obsidian/20 hover:bg-obsidian hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmedOrderId ? (
          <div className="p-8 sm:p-12 text-center space-y-6">
            <div className="w-14 h-14 mx-auto border border-obsidian flex items-center justify-center text-cognac">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-cognac">
                Order Reference: {confirmedOrderId}
              </p>
              <h4 className="font-display text-3xl font-bold uppercase tracking-tight">
                Thank You, {customerName || "Patron"}
              </h4>
              <p className="text-xs text-obsidian/70 max-w-md mx-auto leading-relaxed">
                Your small-batch Zubiya order has been logged for atelier dispatch in Bengaluru.
                A confirmation summary has been prepared for {email}.
              </p>
            </div>
            <button
              onClick={handleClose}
              className="bg-obsidian text-white px-8 py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-cognac transition-colors"
            >
              Return to Storefront
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-7 p-6 space-y-4 border-b md:border-b-0 md:border-r border-obsidian/15">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-obsidian/60">
                01 / Delivery Address
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="FULL NAME"
                  className="border border-obsidian/30 px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-obsidian"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="EMAIL ADDRESS"
                  className="border border-obsidian/30 px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-obsidian"
                />
              </div>

              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="PHONE NUMBER (+91)"
                className="w-full border border-obsidian/30 px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-obsidian"
              />

              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="STREET ADDRESS / APARTMENT"
                className="w-full border border-obsidian/30 px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-obsidian"
              />

              <div className="grid grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="CITY"
                  className="border border-obsidian/30 px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-obsidian"
                />
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="STATE"
                  className="border border-obsidian/30 px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-obsidian"
                />
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="PINCODE"
                  className="border border-obsidian/30 px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-obsidian"
                />
              </div>

              <div className="pt-3 space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-obsidian/60">
                  02 / Payment Method
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(["UPI", "CARD", "COD"] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] border transition-colors ${
                        paymentMethod === method
                          ? "border-obsidian bg-obsidian text-white"
                          : "border-obsidian/25 bg-white text-obsidian hover:border-obsidian"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <p className="text-xs font-semibold text-red-700 uppercase tracking-[0.1em]">
                  {error}
                </p>
              )}
            </div>

            <div className="md:col-span-5 p-6 bg-concrete flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-obsidian/60">
                  Order Summary
                </p>
                <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-start justify-between gap-3 text-xs border-b border-obsidian/10 pb-2.5"
                    >
                      <div>
                        <p className="font-display font-bold uppercase">{item.name}</p>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-obsidian/60">
                          {item.color} × {item.qty}
                          {item.monogram ? ` • ${item.monogram}` : ""}
                        </p>
                      </div>
                      <span className="font-display font-bold whitespace-nowrap">
                        {formatPrice(item.price * item.qty)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-obsidian/15">
                <div className="flex justify-between text-xs uppercase tracking-[0.14em]">
                  <span className="text-obsidian/70">Subtotal</span>
                  <span className="font-bold">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs uppercase tracking-[0.14em]">
                  <span className="text-obsidian/70">Express Shipping</span>
                  <span className="font-bold">
                    {shipping === 0 ? "COMPLIMENTARY" : formatPrice(shipping)}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-obsidian/15">
                  <span className="text-xs font-bold uppercase tracking-[0.18em]">Total</span>
                  <span className="font-display text-2xl font-bold">{formatPrice(total)}</span>
                </div>
                <button
                  type="submit"
                  disabled={submitting || items.length === 0}
                  className="w-full bg-obsidian text-white py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-cognac transition-colors disabled:opacity-40"
                >
                  {submitting ? "Processing..." : `Place Order — ${formatPrice(total)}`}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
