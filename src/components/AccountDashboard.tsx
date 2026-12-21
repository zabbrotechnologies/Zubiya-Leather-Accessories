"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  LayoutGrid,
  ShoppingCart,
  Heart,
  MapPin,
  User,
  ShoppingBag,
  Truck,
  Trash2,
  Plus,
} from "lucide-react";
import { Product } from "@/types/store";
import { StoredAddress, StoredOrder } from "@/lib/db";
import { formatPrice } from "@/data/products";
import { INDIA_STATES_AND_UTS } from "@/data/indiaStates";
import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/ProductCard";

export type AccountTab =
  | "overview"
  | "orders"
  | "wishlist"
  | "addresses"
  | "profile";

interface AccountDashboardProps {
  user: {
    id: string;
    email: string;
    name: string;
    role: "admin" | "customer";
    provider: "google" | "credentials";
    phone?: string | null;
    addresses?: StoredAddress[];
  };
  orders: StoredOrder[];
  allProducts: Product[];
}

const SIDEBAR_ITEMS: { id: AccountTab; label: string; icon: typeof LayoutGrid }[] = [
  { id: "overview", label: "OVERVIEW", icon: LayoutGrid },
  { id: "orders", label: "MY ORDERS", icon: ShoppingCart },
  { id: "wishlist", label: "WISHLIST", icon: Heart },
  { id: "addresses", label: "ADDRESSES", icon: MapPin },
  { id: "profile", label: "PROFILE", icon: User },
];

export default function AccountDashboard({
  user,
  orders,
  allProducts,
}: AccountDashboardProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { wishlist, showToast } = useCart();

  const tabParam = searchParams.get("tab") as AccountTab | null;
  const [activeTab, setActiveTab] = useState<AccountTab>(
    tabParam && SIDEBAR_ITEMS.some((i) => i.id === tabParam)
      ? tabParam
      : "overview"
  );

  useEffect(() => {
    if (tabParam && SIDEBAR_ITEMS.some((i) => i.id === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  // Profile form state
  const [profileName, setProfileName] = useState(user.name);
  const [profilePhone, setProfilePhone] = useState(user.phone || "");
  const [savingProfile, setSavingProfile] = useState(false);

  // Addresses state
  const [addresses, setAddresses] = useState<StoredAddress[]>(
    Array.isArray(user.addresses) ? user.addresses : []
  );
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrName, setAddrName] = useState(user.name);
  const [addrPhone, setAddrPhone] = useState(user.phone || "");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrPin, setAddrPin] = useState("");
  const [savingAddr, setSavingAddr] = useState(false);

  const firstName = profileName.trim().split(" ")[0] || "Patron";
  const activeOrdersCount = orders.filter(
    (o) => o.status !== "DELIVERED"
  ).length;
  const savedProducts = allProducts.filter((p) => wishlist.includes(p.id));

  const switchTab = (tab: AccountTab) => {
    setActiveTab(tab);
    router.replace(`/account?tab=${tab}`, { scroll: false });
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profileName, phone: profilePhone }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast("Profile updated");
      } else {
        showToast(data.error || "Failed to update profile");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: FormEvent) => {
    e.preventDefault();
    if (savingAddr) return;
    setSavingAddr(true);
    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: addrLabel,
          fullName: addrName,
          phone: addrPhone,
          address: addrStreet,
          city: addrCity,
          state: addrState,
          pincode: addrPin,
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.addresses)) {
        setAddresses(data.addresses);
        setAddrStreet("");
        setAddrCity("");
        setAddrState("");
        setAddrPin("");
        setShowAddrForm(false);
        showToast("Address saved");
      } else {
        showToast(data.error || "Failed to save address");
      }
    } finally {
      setSavingAddr(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(
      `/api/account/addresses?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    const data = await res.json();
    if (res.ok && Array.isArray(data.addresses)) {
      setAddresses(data.addresses);
      showToast("Address removed");
    }
  };

  return (
    <div className="bg-white min-h-[78vh] border-b border-obsidian/15">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left Sidebar (matching MaxyWalk layout) */}
          <aside className="lg:col-span-3 space-y-6 lg:border-r lg:border-obsidian/10 lg:pr-8">
            <div className="space-y-3">
              <div className="w-10 h-10 bg-cognac/10 text-cognac flex items-center justify-center rounded-md">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-obsidian">
                  My Account
                </h2>
                <p className="text-xs text-obsidian/65">{profileName}</p>
              </div>
            </div>

            <nav className="space-y-1.5">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-[11px] font-bold uppercase tracking-[0.16em] rounded-full transition-colors ${
                      isActive
                        ? "bg-obsidian text-white shadow-sm"
                        : "text-obsidian/75 hover:bg-concrete hover:text-obsidian"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right Main Content */}
          <div className="lg:col-span-9">
            {activeTab === "overview" && (
              <div className="space-y-8">
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-obsidian">
                  Welcome back, {firstName}!
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <button
                    type="button"
                    onClick={() => switchTab("orders")}
                    className="border border-obsidian/15 p-6 text-left hover:border-obsidian transition-colors"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-obsidian/60">
                      Total Orders
                    </p>
                    <div className="flex items-center justify-between mt-5">
                      <span className="font-display text-3xl font-bold">
                        {orders.length}
                      </span>
                      <ShoppingBag className="w-5 h-5 text-obsidian/30" />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => switchTab("orders")}
                    className="border border-cognac/60 p-6 text-left hover:border-cognac transition-colors"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-obsidian/60">
                      Active Orders
                    </p>
                    <div className="flex items-center justify-between mt-5">
                      <span className="font-display text-3xl font-bold">
                        {activeOrdersCount}
                      </span>
                      <Truck className="w-5 h-5 text-cognac" />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => switchTab("wishlist")}
                    className="border border-obsidian/15 p-6 text-left hover:border-obsidian transition-colors"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-obsidian/60">
                      Wishlist Items
                    </p>
                    <div className="flex items-center justify-between mt-5">
                      <span className="font-display text-3xl font-bold">
                        {savedProducts.length}
                      </span>
                      <Heart className="w-5 h-5 text-obsidian/30" />
                    </div>
                  </button>
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <div className="space-y-6">
                <h1 className="font-display text-3xl font-bold text-obsidian">
                  My Orders
                </h1>

                {orders.length === 0 ? (
                  <div className="border border-obsidian/15 p-14 text-center space-y-4">
                    <div className="w-10 h-10 mx-auto text-obsidian/25 flex items-center justify-center">
                      <ShoppingBag className="w-7 h-7" />
                    </div>
                    <p className="text-xs text-obsidian/60">
                      You haven&apos;t placed any orders yet.
                    </p>
                    <Link
                      href="/collections/all"
                      className="inline-block bg-obsidian text-white rounded-full px-7 py-3 text-[11px] font-bold uppercase tracking-[0.18em] hover:bg-cognac transition-colors shadow-sm"
                    >
                      BROWSE COLLECTIONS
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order.orderId}
                        className="border border-obsidian/15 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <p className="font-display text-lg font-bold uppercase">
                            {order.orderId}
                          </p>
                          <p className="text-xs text-obsidian/65">
                            {new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}{" "}
                            • {order.city}, {order.state} • {order.paymentMethod}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="border border-obsidian/25 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-cognac">
                            {order.status}
                          </span>
                          <span className="font-display text-xl font-bold">
                            {formatPrice(order.total)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "wishlist" && (
              <div className="space-y-6">
                <h1 className="font-display text-3xl font-bold text-obsidian">
                  Saved Wishlist ({savedProducts.length})
                </h1>

                {savedProducts.length === 0 ? (
                  <div className="border border-obsidian/15 p-14 text-center space-y-4">
                    <div className="w-10 h-10 mx-auto text-obsidian/25 flex items-center justify-center">
                      <Heart className="w-7 h-7" />
                    </div>
                    <p className="text-xs text-obsidian/60">
                      Your wishlist is empty. Tap the heart icon on any object
                      to save it here.
                    </p>
                    <Link
                      href="/collections/all"
                      className="inline-block bg-obsidian text-white rounded-full px-7 py-3 text-[11px] font-bold uppercase tracking-[0.18em] hover:bg-cognac transition-colors shadow-sm"
                    >
                      BROWSE COLLECTIONS
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {savedProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "addresses" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h1 className="font-display text-3xl font-bold text-obsidian">
                    Saved Addresses
                  </h1>
                  <button
                    type="button"
                    onClick={() => setShowAddrForm((p) => !p)}
                    className="inline-flex items-center gap-1.5 bg-obsidian text-white rounded-full px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] hover:bg-cognac transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Address
                  </button>
                </div>

                {showAddrForm && (
                  <form
                    onSubmit={handleAddAddress}
                    className="border border-obsidian/20 p-6 space-y-4 bg-concrete/40"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        value={addrLabel}
                        onChange={(e) => setAddrLabel(e.target.value)}
                        placeholder="Label (Home, Office)"
                        className="border border-obsidian/25 bg-white px-3.5 py-2.5 text-xs focus:outline-none focus:border-obsidian"
                      />
                      <input
                        type="text"
                        required
                        value={addrName}
                        onChange={(e) => setAddrName(e.target.value)}
                        placeholder="Full Name"
                        className="border border-obsidian/25 bg-white px-3.5 py-2.5 text-xs focus:outline-none focus:border-obsidian"
                      />
                      <input
                        type="tel"
                        required
                        value={addrPhone}
                        onChange={(e) => setAddrPhone(e.target.value)}
                        placeholder="Phone (+91)"
                        className="border border-obsidian/25 bg-white px-3.5 py-2.5 text-xs focus:outline-none focus:border-obsidian"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      placeholder="Street Address / Apartment"
                      className="w-full border border-obsidian/25 bg-white px-3.5 py-2.5 text-xs focus:outline-none focus:border-obsidian"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        placeholder="City"
                        className="border border-obsidian/25 bg-white px-3.5 py-2.5 text-xs focus:outline-none focus:border-obsidian"
                      />
                      <select
                        required
                        value={addrState}
                        onChange={(e) => setAddrState(e.target.value)}
                        className="border border-obsidian/25 bg-white px-3.5 py-2.5 text-xs focus:outline-none focus:border-obsidian"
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
                        value={addrPin}
                        onChange={(e) =>
                          setAddrPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                        placeholder="Pincode (6 digits)"
                        className="border border-obsidian/25 bg-white px-3.5 py-2.5 text-xs focus:outline-none focus:border-obsidian"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingAddr}
                      className="bg-obsidian text-white rounded-full px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] hover:bg-cognac transition-colors disabled:opacity-50"
                    >
                      {savingAddr ? "Saving..." : "Save Address"}
                    </button>
                  </form>
                )}

                {addresses.length === 0 ? (
                  <div className="border border-obsidian/15 p-12 text-center text-xs text-obsidian/60">
                    No saved addresses yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="border border-obsidian/20 p-5 flex items-start justify-between gap-4"
                      >
                        <div className="space-y-1 text-xs">
                          <span className="inline-block bg-concrete px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cognac">
                            {addr.label}
                          </span>
                          <p className="font-bold text-sm pt-1">
                            {addr.fullName}
                          </p>
                          <p className="text-obsidian/70">{addr.address}</p>
                          <p className="text-obsidian/70">
                            {addr.city}, {addr.state} — {addr.pincode}
                          </p>
                          <p className="text-obsidian/60">{addr.phone}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr.id)}
                          aria-label="Delete address"
                          className="p-2 text-obsidian/45 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "profile" && (
              <div className="space-y-6 max-w-lg">
                <h1 className="font-display text-3xl font-bold text-obsidian">
                  Profile Details
                </h1>

                <form
                  onSubmit={handleSaveProfile}
                  className="border border-obsidian/15 p-6 space-y-4"
                >
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-obsidian/65">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full border border-obsidian/25 px-3.5 py-2.5 text-sm focus:outline-none focus:border-obsidian"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-obsidian/65">
                      Email Address
                    </label>
                    <input
                      type="email"
                      disabled
                      value={user.email}
                      className="w-full border border-obsidian/15 bg-concrete px-3.5 py-2.5 text-sm text-obsidian/65"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-obsidian/65">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full border border-obsidian/25 px-3.5 py-2.5 text-sm focus:outline-none focus:border-obsidian"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="bg-obsidian text-white rounded-full px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] hover:bg-cognac transition-colors disabled:opacity-50"
                  >
                    {savingProfile ? "Saving..." : "Save Profile"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
