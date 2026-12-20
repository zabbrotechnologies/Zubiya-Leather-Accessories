"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Edit3,
  Upload,
  Package,
  ShoppingBag,
  Users,
  ExternalLink,
  Check,
} from "lucide-react";
import { Product, ProductCategory } from "@/types/store";
import { StoredOrder, StoredSubscriber, StoredUser } from "@/lib/db";
import { formatPrice } from "@/data/products";
import { useCart } from "@/context/CartContext";

interface AdminDashboardProps {
  initialProducts: Product[];
  initialOrders: StoredOrder[];
  initialSubscribers: StoredSubscriber[];
  initialUsers: StoredUser[];
  adminEmail: string;
  dbConnected: boolean;
  storageConnected: boolean;
}

const CATEGORIES: ProductCategory[] = [
  "WALLETS",
  "BAGS",
  "BELTS",
  "ACCESSORIES",
];

const ORDER_STATUSES: StoredOrder["status"][] = [
  "PENDING",
  "CRAFTING",
  "SHIPPED",
  "DELIVERED",
];

export default function AdminDashboard({
  initialProducts,
  initialOrders,
  initialSubscribers,
  initialUsers,
  adminEmail,
  dbConnected,
  storageConnected,
}: AdminDashboardProps) {
  const { showToast } = useCart();
  const [activeTab, setActiveTab] = useState<
    "PRODUCTS" | "ORDERS" | "USERS" | "SUBSCRIBERS"
  >("PRODUCTS");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<StoredOrder[]>(initialOrders);
  const [users] = useState<StoredUser[]>(initialUsers);
  const [subscribers] = useState<StoredSubscriber[]>(initialSubscribers);

  // Product Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState<ProductCategory>("WALLETS");
  const [price, setPrice] = useState("");
  const [material, setMaterial] = useState("Full-Grain Vegetable-Tanned Hide");
  const [dimensions, setDimensions] = useState("");
  const [description, setDescription] = useState("");
  const [swatchName, setSwatchName] = useState("Obsidian");
  const [swatchHex, setSwatchHex] = useState("#0A0A0A");
  const [swatchImg, setSwatchImg] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSku("");
    setCategory("WALLETS");
    setPrice("");
    setMaterial("Full-Grain Vegetable-Tanned Hide");
    setDimensions("");
    setDescription("");
    setSwatchName("Obsidian");
    setSwatchHex("#0A0A0A");
    setSwatchImg("");
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setSku(p.sku);
    setCategory(p.category);
    setPrice(String(p.price));
    setMaterial(p.material);
    setDimensions(p.dimensions);
    setDescription(p.description);
    const first = p.swatches[0];
    setSwatchName(first?.name || "Obsidian");
    setSwatchHex(first?.hex || "#0A0A0A");
    setSwatchImg(first?.img || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setSwatchImg(data.url);
        showToast(
          data.storage === "neon-object-storage"
            ? "Uploaded to Neon Object Storage"
            : "Image attached"
        );
      } else {
        showToast(data.error || "Upload failed");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);

    try {
      const payload = {
        id: editingId || undefined,
        name,
        sku,
        category,
        price: Number(price),
        material,
        dimensions: dimensions || "Standard Atelier Spec",
        description:
          description ||
          "Handcrafted full-grain vegetable-tanned leather essential.",
        swatches: [
          {
            name: swatchName || "Obsidian",
            hex: swatchHex || "#0A0A0A",
            img:
              swatchImg ||
              `https://placehold.co/600x700/121212/FFFFFF?text=${encodeURIComponent(
                name.toUpperCase()
              )}`,
          },
        ],
      };

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save product");
        return;
      }

      const saved = data.product as Product;
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        return exists
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [...prev, saved];
      });
      showToast(
        editingId
          ? `${saved.name} updated & synced`
          : `${saved.name} published to storefront`
      );
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string, title: string) => {
    const res = await fetch(
      `/api/admin/products?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      if (editingId === id) resetForm();
      showToast(`${title} removed from storefront`);
    }
  };

  const handleOrderStatusChange = async (
    orderId: string,
    status: StoredOrder["status"]
  ) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, status } : o))
      );
      showToast(`Order ${orderId} → ${status}`);
    }
  };

  return (
    <div className="bg-concrete min-h-[82vh] border-b border-obsidian/15">
      {/* Dark Admin Header */}
      <div className="bg-obsidian text-white border-b border-white/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-cognac mb-2">
              Zubiya Atelier Control — {adminEmail}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight">
              Admin Console
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase tracking-[0.18em]">
            <span
              className={`px-3 py-1.5 border ${
                dbConnected
                  ? "border-emerald-500/50 text-emerald-300"
                  : "border-amber-400/50 text-amber-300"
              }`}
            >
              Postgres: {dbConnected ? "Connected" : "Local Fallback"}
            </span>
            <span
              className={`px-3 py-1.5 border ${
                storageConnected
                  ? "border-emerald-500/50 text-emerald-300"
                  : "border-amber-400/50 text-amber-300"
              }`}
            >
              Object Storage: {storageConnected ? "Connected" : "Inline Fallback"}
            </span>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 bg-white text-obsidian px-4 py-2 hover:bg-cognac hover:text-white transition-colors"
            >
              View Live Store
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="bg-white border-b border-obsidian/15">
        <div className="max-w-[1440px] mx-auto grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-obsidian/15">
          <div className="p-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian/55">
              Total Revenue
            </p>
            <p className="font-display text-2xl sm:text-3xl font-bold mt-1">
              {formatPrice(totalRevenue)}
            </p>
          </div>
          <div className="p-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian/55">
              Live Catalogue SKUs
            </p>
            <p className="font-display text-2xl sm:text-3xl font-bold mt-1">
              {products.length}
            </p>
          </div>
          <div className="p-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian/55">
              Customer Orders
            </p>
            <p className="font-display text-2xl sm:text-3xl font-bold mt-1">
              {orders.length}
            </p>
          </div>
          <div className="p-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian/55">
              Dispatch Subscribers
            </p>
            <p className="font-display text-2xl sm:text-3xl font-bold mt-1">
              {subscribers.length}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8">
        <div className="flex flex-wrap gap-2 border-b border-obsidian/15 pb-6">
          <button
            onClick={() => setActiveTab("PRODUCTS")}
            className={`inline-flex items-center gap-2 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.18em] border transition-colors ${
              activeTab === "PRODUCTS"
                ? "bg-obsidian text-white border-obsidian"
                : "bg-white text-obsidian border-obsidian/25 hover:border-obsidian"
            }`}
          >
            <Package className="w-4 h-4" />
            Products ({products.length})
          </button>
          <button
            onClick={() => setActiveTab("ORDERS")}
            className={`inline-flex items-center gap-2 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.18em] border transition-colors ${
              activeTab === "ORDERS"
                ? "bg-obsidian text-white border-obsidian"
                : "bg-white text-obsidian border-obsidian/25 hover:border-obsidian"
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab("USERS")}
            className={`inline-flex items-center gap-2 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.18em] border transition-colors ${
              activeTab === "USERS"
                ? "bg-obsidian text-white border-obsidian"
                : "bg-white text-obsidian border-obsidian/25 hover:border-obsidian"
            }`}
          >
            <Users className="w-4 h-4" />
            Users ({users.length})
          </button>
          <button
            onClick={() => setActiveTab("SUBSCRIBERS")}
            className={`inline-flex items-center gap-2 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.18em] border transition-colors ${
              activeTab === "SUBSCRIBERS"
                ? "bg-obsidian text-white border-obsidian"
                : "bg-white text-obsidian border-obsidian/25 hover:border-obsidian"
            }`}
          >
            <Users className="w-4 h-4" />
            Subscribers ({subscribers.length})
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8">
        {activeTab === "PRODUCTS" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Create / Edit Form */}
            <form
              onSubmit={handleSaveProduct}
              className="lg:col-span-5 bg-white border border-obsidian p-6 space-y-4 h-fit"
            >
              <div className="flex items-center justify-between border-b border-obsidian/15 pb-4">
                <h2 className="font-display text-xl font-bold uppercase">
                  {editingId ? "Edit Product" : "Add New Product"}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-[10px] font-bold uppercase tracking-[0.18em] text-cognac hover:text-obsidian"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="PRODUCT NAME (E.G. MONOLITH SLING)"
                className="w-full border border-obsidian/30 px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-obsidian"
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="SKU (E.G. ZB-BG-09)"
                  className="border border-obsidian/30 px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-obsidian"
                />
                <input
                  type="number"
                  required
                  min={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="PRICE IN ₹"
                  className="border border-obsidian/30 px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-obsidian"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as ProductCategory)
                  }
                  className="border border-obsidian/30 bg-white px-3.5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] focus:outline-none focus:border-obsidian"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="DIMENSIONS (CM)"
                  className="border border-obsidian/30 px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-obsidian"
                />
              </div>

              <input
                type="text"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="MATERIAL SPEC"
                className="w-full border border-obsidian/30 px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-obsidian"
              />

              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="ARCHITECTURAL DESCRIPTION..."
                className="w-full border border-obsidian/30 px-3.5 py-2.5 text-xs tracking-[0.06em] focus:outline-none focus:border-obsidian"
              />

              <div className="pt-2 border-t border-obsidian/15 space-y-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian/60">
                  Primary Swatch &amp; Image
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={swatchName}
                    onChange={(e) => setSwatchName(e.target.value)}
                    placeholder="COLOR NAME"
                    className="border border-obsidian/30 px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-obsidian"
                  />
                  <input
                    type="text"
                    value={swatchHex}
                    onChange={(e) => setSwatchHex(e.target.value)}
                    placeholder="#0A0A0A"
                    className="border border-obsidian/30 px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-obsidian"
                  />
                </div>
                <input
                  type="text"
                  value={swatchImg}
                  onChange={(e) => setSwatchImg(e.target.value)}
                  placeholder="IMAGE URL (OR UPLOAD BELOW)"
                  className="w-full border border-obsidian/30 px-3.5 py-2.5 text-xs focus:outline-none focus:border-obsidian"
                />
                <label className="flex items-center justify-center gap-2 border border-dashed border-obsidian/40 py-3 text-[10px] font-bold uppercase tracking-[0.18em] cursor-pointer hover:border-obsidian hover:bg-concrete transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? "Uploading..." : "Upload Product Image"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-obsidian text-white py-3.5 text-xs font-bold uppercase tracking-[0.22em] hover:bg-cognac transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {editingId ? (
                  <>
                    <Check className="w-4 h-4" />
                    {saving ? "Saving..." : "Save & Sync to Store"}
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    {saving ? "Publishing..." : "Publish to Store"}
                  </>
                )}
              </button>
            </form>

            {/* Live Products Table */}
            <div className="lg:col-span-7 bg-white border border-obsidian/20 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-obsidian/15 bg-concrete text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian/70">
                    <th className="p-4">Object</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Price</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-obsidian/10 text-xs">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-concrete/50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.swatches[0]?.img}
                            alt={p.name}
                            className="w-11 h-12 object-cover border border-obsidian/15 bg-concrete flex-shrink-0"
                          />
                          <div>
                            <Link
                              href={`/products/${p.id}`}
                              className="font-display font-bold uppercase hover:text-cognac"
                            >
                              {p.name}
                            </Link>
                            <p className="text-[10px] uppercase tracking-[0.15em] text-obsidian/55">
                              {p.sku}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-[10px] font-bold uppercase tracking-[0.18em]">
                        {p.category}
                      </td>
                      <td className="p-4 font-display font-bold whitespace-nowrap">
                        {formatPrice(p.price)}
                      </td>
                      <td className="p-4 text-right whitespace-nowrap space-x-2">
                        <button
                          onClick={() => startEdit(p)}
                          aria-label={`Edit ${p.name}`}
                          className="p-2 border border-obsidian/25 hover:border-obsidian hover:text-cognac transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id, p.name)}
                          aria-label={`Delete ${p.name}`}
                          className="p-2 border border-obsidian/25 hover:border-red-600 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "ORDERS" && (
          <div className="bg-white border border-obsidian/20 overflow-x-auto">
            {orders.length === 0 ? (
              <div className="p-16 text-center space-y-2">
                <p className="font-display text-xl font-bold uppercase">
                  No Orders Yet
                </p>
                <p className="text-xs uppercase tracking-[0.15em] text-obsidian/60">
                  Orders placed from the checkout page will appear here in real time.
                </p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-obsidian/15 bg-concrete text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian/70">
                    <th className="p-4">Order ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-obsidian/10 text-xs">
                  {orders.map((o) => (
                    <tr key={o.orderId}>
                      <td className="p-4 font-display font-bold">
                        {o.orderId}
                      </td>
                      <td className="p-4">
                        <p className="font-semibold uppercase">
                          {o.customerName}
                        </p>
                        <p className="text-[10px] text-obsidian/60">
                          {o.email} • {o.city}
                        </p>
                      </td>
                      <td className="p-4 text-[10px] font-bold uppercase tracking-[0.16em]">
                        {o.paymentMethod}
                      </td>
                      <td className="p-4 font-display font-bold">
                        {formatPrice(o.total)}
                      </td>
                      <td className="p-4">
                        <select
                          value={o.status}
                          onChange={(e) =>
                            handleOrderStatusChange(
                              o.orderId,
                              e.target.value as StoredOrder["status"]
                            )
                          }
                          className="border border-obsidian/30 bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em]"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === "USERS" && (
          <div className="bg-white border border-obsidian/20 overflow-x-auto">
            {users.length === 0 ? (
              <p className="text-xs uppercase tracking-[0.16em] text-obsidian/60 py-12 text-center">
                No registered users yet. Users appear here after signing in.
              </p>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-obsidian/15 bg-concrete text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian/70">
                    <th className="p-4">User</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Provider</th>
                    <th className="p-4">Last Sign-In</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-obsidian/10 text-xs">
                  {users.map((u) => (
                    <tr key={u.email}>
                      <td className="p-4">
                        <p className="font-semibold uppercase">{u.name}</p>
                        <p className="text-[10px] text-obsidian/60">{u.email}</p>
                      </td>
                      <td className="p-4 text-[10px] font-bold uppercase tracking-[0.16em]">
                        {u.role}
                      </td>
                      <td className="p-4 text-[10px] font-bold uppercase tracking-[0.16em] text-cognac">
                        {u.provider}
                      </td>
                      <td className="p-4 text-[10px] uppercase tracking-[0.14em] text-obsidian/60">
                        {new Date(u.lastLoginAt).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === "SUBSCRIBERS" && (
          <div className="bg-white border border-obsidian/20 p-6">
            {subscribers.length === 0 ? (
              <p className="text-xs uppercase tracking-[0.16em] text-obsidian/60 py-8 text-center">
                No Dispatch subscribers yet.
              </p>
            ) : (
              <ul className="divide-y divide-obsidian/10 text-xs">
                {subscribers.map((s) => (
                  <li
                    key={s.email}
                    className="py-3 flex items-center justify-between"
                  >
                    <span className="font-semibold">{s.email}</span>
                    <span className="text-[10px] uppercase tracking-[0.16em] text-obsidian/55">
                      {new Date(s.subscribedAt).toLocaleDateString("en-IN")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
