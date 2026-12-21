"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowLeft, MapPin } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { StoredAddress } from "@/lib/db";
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  formatPrice,
} from "@/data/products";
import {
  INDIA_STATES_AND_UTS,
  validateOrderInput,
} from "@/data/indiaStates";

interface CheckoutUserDefaults {
  name: string;
  email: string;
  phone: string;
  addresses: StoredAddress[];
}

export default function CheckoutClient({
  initialUser,
}: {
  initialUser: CheckoutUserDefaults | null;
}) {
  const { items, subtotal, clearCart, showToast } = useCart();

  const savedAddresses = initialUser?.addresses ?? [];
  const defaultAddr = savedAddresses[0] ?? null;

  const [selectedAddrId, setSelectedAddrId] = useState<string>(
    defaultAddr?.id ?? ""
  );
  const [customerName, setCustomerName] = useState(
    defaultAddr?.fullName || initialUser?.name || ""
  );
  const [email, setEmail] = useState(initialUser?.email || "");
  const [phone, setPhone] = useState(
    defaultAddr?.phone || initialUser?.phone || ""
  );
  const [address, setAddress] = useState(defaultAddr?.address || "");
  const [city, setCity] = useState(defaultAddr?.city || "");
  const [stateName, setStateName] = useState(defaultAddr?.state || "");
  const [pincode, setPincode] = useState(defaultAddr?.pincode || "");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CARD" | "COD">(
    "UPI"
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  const applySavedAddress = (addr: StoredAddress) => {
    setSelectedAddrId(addr.id);
    setCustomerName(addr.fullName || initialUser?.name || "");
    setPhone(addr.phone || initialUser?.phone || "");
    setAddress(addr.address);
    setCity(addr.city);
    setStateName(addr.state);
    setPincode(addr.pincode);
    setError("");
  };

  const shipping =
    subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = subtotal + shipping;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || items.length === 0) return;

    const validationError = validateOrderInput({
      customerName,
      email,
      phone,
      address,
      city,
      state: stateName,
      pincode,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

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
        setError(data.error || "Unable to place order.");
        return;
      }
      setConfirmedOrderId(data.orderId);
      clearCart();
      showToast(`Order ${data.orderId} confirmed`);
    } catch {
      setError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-concrete min-h-[75vh] border-b border-obsidian/15 py-12 sm:py-16">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-obsidian/15">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-cognac mb-1">
              Zubiya Atelier
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight">
              Checkout
            </h1>
          </div>
          <Link
            href="/collections/all"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] hover:text-cognac transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Continue Shopping
          </Link>
        </div>

        {confirmedOrderId ? (
          <div className="bg-white border border-obsidian p-10 sm:p-16 text-center space-y-6">
            <div className="w-16 h-16 mx-auto border border-obsidian flex items-center justify-center text-cognac">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-cognac">
                Order Reference: {confirmedOrderId}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase">
                Thank You, {customerName || "Patron"}
              </h2>
              <p className="text-xs sm:text-sm text-obsidian/70 max-w-md mx-auto leading-relaxed">
                Your small-batch Zubiya order has been logged for atelier
                dispatch in Bengaluru. A confirmation has been prepared for{" "}
                {email}.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/account?tab=orders"
                className="inline-block border border-obsidian px-8 py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-obsidian hover:text-white transition-colors"
              >
                View My Orders
              </Link>
              <Link
                href="/collections/all"
                className="inline-block bg-obsidian text-white px-8 py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-cognac transition-colors"
              >
                Return to Catalogue
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white border border-obsidian/15 p-16 text-center space-y-5">
            <h2 className="font-display text-2xl font-bold uppercase">
              Your Shopping Bag is Empty
            </h2>
            <p className="text-xs uppercase tracking-[0.16em] text-obsidian/60">
              Select leather accessories from our catalogue before checking out.
            </p>
            <Link
              href="/collections/all"
              className="inline-block bg-obsidian text-white px-8 py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-cognac transition-colors"
            >
              Browse Catalogue
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-obsidian grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-5 border-b lg:border-b-0 lg:border-r border-obsidian/15">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-obsidian/60">
                  01 / Delivery Address
                </p>
                {initialUser && (
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cognac">
                    Auto-filled from {initialUser.email}
                  </span>
                )}
              </div>

              {/* Saved Addresses Quick-Select */}
              {savedAddresses.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-obsidian/55">
                    Saved Addresses
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {savedAddresses.map((addr) => {
                      const active = addr.id === selectedAddrId;
                      return (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => applySavedAddress(addr)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-semibold border transition-colors ${
                            active
                              ? "border-obsidian bg-obsidian text-white"
                              : "border-obsidian/25 bg-concrete/50 text-obsidian hover:border-obsidian"
                          }`}
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          <span>
                            {addr.label} — {addr.city} ({addr.pincode})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name"
                  className="border border-obsidian/30 px-4 py-3 text-xs tracking-[0.04em] focus:outline-none focus:border-obsidian"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="border border-obsidian/30 px-4 py-3 text-xs tracking-[0.04em] focus:outline-none focus:border-obsidian"
                />
              </div>

              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number (+91)"
                className="w-full border border-obsidian/30 px-4 py-3 text-xs tracking-[0.04em] focus:outline-none focus:border-obsidian"
              />

              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street Address / Apartment"
                className="w-full border border-obsidian/30 px-4 py-3 text-xs tracking-[0.04em] focus:outline-none focus:border-obsidian"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="border border-obsidian/30 px-4 py-3 text-xs tracking-[0.04em] focus:outline-none focus:border-obsidian"
                />
                <select
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  aria-label="State or Union Territory"
                  className="border border-obsidian/30 bg-white px-4 py-3 text-xs tracking-[0.04em] focus:outline-none focus:border-obsidian"
                >
                  <option value="">Select State / UT</option>
                  {INDIA_STATES_AND_UTS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  maxLength={6}
                  pattern="[1-9][0-9]{5}"
                  value={pincode}
                  onChange={(e) =>
                    setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="Pincode (6 digits)"
                  className="border border-obsidian/30 px-4 py-3 text-xs tracking-[0.04em] focus:outline-none focus:border-obsidian"
                />
              </div>

              <div className="pt-4 space-y-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-obsidian/60">
                  02 / Payment Method
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {(["UPI", "CARD", "COD"] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-3 text-[11px] font-bold uppercase tracking-[0.18em] border transition-colors ${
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
                <p className="text-xs font-semibold text-red-700 tracking-[0.04em]">
                  {error}
                </p>
              )}
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 bg-concrete flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-obsidian/60">
                  Order Summary
                </p>
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-start justify-between gap-3 text-xs border-b border-obsidian/10 pb-3"
                    >
                      <div>
                        <p className="font-display font-bold uppercase">
                          {item.name}
                        </p>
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
                <div className="flex justify-between items-center pt-3 border-t border-obsidian/15">
                  <span className="text-xs font-bold uppercase tracking-[0.18em]">
                    Total
                  </span>
                  <span className="font-display text-2xl font-bold">
                    {formatPrice(total)}
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-obsidian text-white py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-cognac transition-colors disabled:opacity-40"
                >
                  {submitting
                    ? "Processing..."
                    : `Place Order — ${formatPrice(total)}`}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
