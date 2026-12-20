"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Edit3,
  UploadCloud,
  Package,
  ShoppingBag,
  Users,
  ExternalLink,
  X,
  Tag,
} from "lucide-react";
import { Product } from "@/types/store";
import { StoredOrder, StoredSubscriber, StoredUser } from "@/lib/db";
import { formatPrice } from "@/data/products";
import { useCart } from "@/context/CartContext";

interface AdminDashboardProps {
  initialProducts: Product[];
  initialOrders: StoredOrder[];
  initialSubscribers: StoredSubscriber[];
  initialUsers: StoredUser[];
  initialCategories: string[];
  adminEmail: string;
  dbConnected: boolean;
  storageConnected: boolean;
}

const ORDER_STATUSES: StoredOrder["status"][] = [
  "PENDING",
  "CRAFTING",
  "SHIPPED",
  "DELIVERED",
];

const SIZE_OPTIONS = ["6", "7", "8", "9", "10", "11", "12", "13"];

const COLOR_HEX_MAP: Record<string, string> = {
  obsidian: "#0A0A0A",
  black: "#0A0A0A",
  cognac: "#8B5A2B",
  "cognac brown": "#8B5A2B",
  espresso: "#3D2314",
  saddle: "#A46434",
  tan: "#C68B59",
  brown: "#5C381E",
};

function resolveHex(colorName: string): string {
  return COLOR_HEX_MAP[colorName.trim().toLowerCase()] || "#1C1410";
}

export default function AdminDashboard({
  initialProducts,
  initialOrders,
  initialSubscribers,
  initialUsers,
  initialCategories,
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
  const [categories, setCategories] = useState<string[]>(initialCategories);
  const [users] = useState<StoredUser[]>(initialUsers);
  const [subscribers] = useState<StoredSubscriber[]>(initialSubscribers);

  // Category input
  const [newCategoryName, setNewCategoryName] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);

  // Product Modal State (Image 4 & Image 5)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>(
    initialCategories[0] || "WALLETS"
  );
  const [material, setMaterial] = useState("Full-Grain Leather");
  const [dimensions, setDimensions] = useState("");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [colorsText, setColorsText] = useState("Cognac Brown, Black, Tan");
  const [imageUrls, setImageUrls] = useState<string[]>([""]);
  const [badge, setBadge] = useState("");
  const [featured, setFeatured] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSku("");
    setDescription("");
    setCategory(categories[0] || "WALLETS");
    setMaterial("Full-Grain Leather");
    setDimensions("");
    setPrice("");
    setOriginalPrice("");
    setSelectedSizes([]);
    setColorsText("Cognac Brown, Black, Tan");
    setImageUrls([""]);
    setBadge("");
    setFeatured(false);
  };

  const openAddModal = () => {
    resetForm();
    setModalOpen(true);
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setSku(p.sku);
    setDescription(p.description);
    setCategory(p.category);
    setMaterial(p.material);
    setDimensions(p.dimensions);
    setPrice(String(p.price));
    setOriginalPrice(p.originalPrice ? String(p.originalPrice) : "");
    setSelectedSizes(Array.isArray(p.sizes) ? p.sizes : []);
    setColorsText(
      p.swatches.map((s) => s.name).join(", ") || "Obsidian"
    );
    const urls =
      Array.isArray(p.images) && p.images.length > 0
        ? p.images
        : p.swatches.map((s) => s.img).filter(Boolean);
    setImageUrls(urls.length > 0 ? urls : [""]);
    setBadge(p.badge || "");
    setFeatured(Boolean(p.featured));
    setModalOpen(true);
  };

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(fileList)) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (res.ok && data.url) {
          uploadedUrls.push(data.url);
        }
      }
      if (uploadedUrls.length > 0) {
        setImageUrls((prev) => {
          const nonEmpty = prev.filter((u) => u.trim() !== "");
          return [...nonEmpty, ...uploadedUrls];
        });
        showToast(
          `${uploadedUrls.length} image(s) uploaded to Neon Object Storage`
        );
      } else {
        showToast("Image upload failed");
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
      const cleanUrls = imageUrls.map((u) => u.trim()).filter(Boolean);
      const fallbackImg = `https://placehold.co/600x700/121212/FFFFFF?text=${encodeURIComponent(
        name.trim().toUpperCase()
      )}`;
      const finalImages = cleanUrls.length > 0 ? cleanUrls : [fallbackImg];

      const colorList = colorsText
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);
      const finalColors = colorList.length > 0 ? colorList : ["Obsidian"];

      const swatches = finalColors.map((colorName, idx) => ({
        name: colorName,
        hex: resolveHex(colorName),
        img: finalImages[idx % finalImages.length],
      }));

      const payload = {
        id: editingId || undefined,
        name: name.trim(),
        sku: sku.trim() || undefined,
        category,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : null,
        material: material.trim() || "Full-Grain Leather",
        dimensions: dimensions.trim() || "Standard Atelier Spec",
        description:
          description.trim() ||
          "Handcrafted full-grain vegetable-tanned leather essential.",
        badge: badge.trim() || null,
        featured,
        sizes: selectedSizes,
        images: finalImages,
        swatches,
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
          : `${saved.name} added & synced`
      );
      setModalOpen(false);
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
      showToast(`${title} removed from storefront`);
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim() || savingCategory) return;
    setSavingCategory(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName.trim() }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.categories)) {
        setCategories(data.categories);
        setNewCategoryName("");
        showToast(`Category "${data.category}" added`);
      } else {
        showToast(data.error || "Failed to add category");
      }
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (catName: string) => {
    const res = await fetch(
      `/api/admin/categories?name=${encodeURIComponent(catName)}`,
      { method: "DELETE" }
    );
    const data = await res.json();
    if (res.ok && Array.isArray(data.categories)) {
      setCategories(data.categories);
      showToast(`Category "${catName}" deleted`);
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
              Registered Users
            </p>
            <p className="font-display text-2xl sm:text-3xl font-bold mt-1">
              {users.length}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs + Add Product CTA */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-obsidian/15 pb-6">
          <div className="flex flex-wrap gap-2">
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

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 bg-obsidian text-white rounded-full px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] hover:bg-cognac transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add New Product
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-8">
        {activeTab === "PRODUCTS" && (
          <>
            {/* Category Management Bar (Image 3 requirement) */}
            <div className="bg-white border border-obsidian/15 p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-cognac" />
                  <h2 className="font-display text-lg font-bold uppercase">
                    Categories ({categories.length})
                  </h2>
                </div>

                <form
                  onSubmit={handleAddCategory}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New category (e.g. Slippers)"
                    className="border border-obsidian/25 px-3.5 py-2 text-xs text-obsidian focus:outline-none focus:border-obsidian w-56"
                  />
                  <button
                    type="submit"
                    disabled={savingCategory}
                    className="bg-obsidian text-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] hover:bg-cognac transition-colors disabled:opacity-50"
                  >
                    + Add Category
                  </button>
                </form>
              </div>

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <div
                    key={cat}
                    className="inline-flex items-center gap-2 border border-obsidian/20 bg-concrete px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]"
                  >
                    <span>{cat}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat)}
                      aria-label={`Delete category ${cat}`}
                      className="text-obsidian/50 hover:text-red-600 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Products Table */}
            <div className="bg-white border border-obsidian/20 overflow-x-auto">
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
                            className="w-12 h-14 object-cover border border-obsidian/15 bg-concrete flex-shrink-0"
                          />
                          <div>
                            <Link
                              href={`/products/${p.id}`}
                              className="font-display font-bold hover:text-cognac"
                            >
                              {p.name}
                            </Link>
                            <p className="text-[10px] tracking-[0.12em] text-obsidian/55">
                              {p.sku}
                              {p.badge ? ` • ${p.badge}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-[10px] font-bold uppercase tracking-[0.18em]">
                        {p.category}
                      </td>
                      <td className="p-4 font-display font-bold whitespace-nowrap">
                        {formatPrice(p.price)}
                        {p.originalPrice ? (
                          <span className="ml-2 text-[11px] font-normal line-through text-obsidian/45">
                            {formatPrice(p.originalPrice)}
                          </span>
                        ) : null}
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
          </>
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
                      <td className="p-4 font-display font-bold">{o.orderId}</td>
                      <td className="p-4">
                        <p className="font-semibold">{o.customerName}</p>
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
                    <th className="p-4">Wishlist</th>
                    <th className="p-4">Last Sign-In</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-obsidian/10 text-xs">
                  {users.map((u) => (
                    <tr key={u.email}>
                      <td className="p-4">
                        <p className="font-semibold">{u.name}</p>
                        <p className="text-[10px] text-obsidian/60">{u.email}</p>
                      </td>
                      <td className="p-4 text-[10px] font-bold uppercase tracking-[0.16em]">
                        {u.role}
                      </td>
                      <td className="p-4 text-[10px] font-bold uppercase tracking-[0.16em] text-cognac">
                        {u.provider}
                      </td>
                      <td className="p-4 text-xs font-semibold">
                        {Array.isArray(u.wishlist) ? u.wishlist.length : 0} saved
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

      {/* Add / Edit Product Modal (Image 4 & Image 5 layout, normal-case typing) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/60">
          <div className="bg-white w-full max-w-2xl max-h-[92vh] overflow-y-auto border border-obsidian/20 shadow-2xl">
            <div className="flex items-center justify-between px-6 py-5 border-b border-obsidian/15 sticky top-0 bg-white z-10">
              <h2 className="font-display text-2xl font-semibold text-obsidian">
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 text-obsidian/70 hover:text-obsidian transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-5">
              {/* Product Name */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/70">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Monolith Weekender 45L"
                  className="w-full border border-obsidian/20 px-3.5 py-2.5 text-sm text-obsidian focus:outline-none focus:border-obsidian"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/70">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the hide, craftsmanship, and hardware..."
                  className="w-full border border-obsidian/20 px-3.5 py-2.5 text-sm text-obsidian focus:outline-none focus:border-obsidian"
                />
              </div>

              {/* Category & Material */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/70">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-obsidian/20 bg-white px-3.5 py-2.5 text-sm text-obsidian focus:outline-none focus:border-obsidian"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/70">
                    Material
                  </label>
                  <input
                    type="text"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    placeholder="Full-Grain Leather"
                    className="w-full border border-obsidian/20 px-3.5 py-2.5 text-sm text-obsidian focus:outline-none focus:border-obsidian"
                  />
                </div>
              </div>

              {/* Price & Original Price */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/70">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="2950"
                    className="w-full border border-obsidian/20 px-3.5 py-2.5 text-sm text-obsidian focus:outline-none focus:border-obsidian"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/70">
                    Original (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="Optional"
                    className="w-full border border-obsidian/20 px-3.5 py-2.5 text-sm text-obsidian focus:outline-none focus:border-obsidian"
                  />
                </div>
              </div>

              {/* SKU & Dimensions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/70">
                    SKU (Optional)
                  </label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="Auto-generated if blank"
                    className="w-full border border-obsidian/20 px-3.5 py-2.5 text-sm text-obsidian focus:outline-none focus:border-obsidian"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/70">
                    Dimensions
                  </label>
                  <input
                    type="text"
                    value={dimensions}
                    onChange={(e) => setDimensions(e.target.value)}
                    placeholder="e.g. 54 × 28 × 30 cm"
                    className="w-full border border-obsidian/20 px-3.5 py-2.5 text-sm text-obsidian focus:outline-none focus:border-obsidian"
                  />
                </div>
              </div>

              {/* Sizes */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/70">
                    Sizes (Optional)
                  </label>
                  <span className="text-[11px] text-obsidian/55">
                    Select applicable sizes
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {SIZE_OPTIONS.map((sz) => {
                    const active = selectedSizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleSize(sz)}
                        className={`w-10 h-9 text-xs font-bold border transition-colors ${
                          active
                            ? "bg-obsidian text-white border-obsidian"
                            : "bg-white text-obsidian border-obsidian/25 hover:border-obsidian"
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Colors */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/70">
                  Colors (Comma-Separated)
                </label>
                <input
                  type="text"
                  value={colorsText}
                  onChange={(e) => setColorsText(e.target.value)}
                  placeholder="Cognac Brown, Black, Tan"
                  className="w-full border border-obsidian/20 px-3.5 py-2.5 text-sm text-obsidian focus:outline-none focus:border-obsidian"
                />
              </div>

              {/* Product Images Upload & URLs (Image 5) */}
              <div className="space-y-3">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/70">
                  Product Images (Upload from Computer / Local Storage or Enter Image URL)
                </label>

                <label className="flex items-center justify-center gap-4 border border-dashed border-obsidian/30 rounded-2xl py-6 px-4 cursor-pointer hover:border-obsidian hover:bg-concrete/50 transition-colors">
                  <UploadCloud className="w-6 h-6 text-cognac flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-obsidian">
                      {uploading
                        ? "Uploading to Neon Object Storage..."
                        : "Click here to upload image files from your computer / phone"}
                    </p>
                    <p className="text-xs text-obsidian/55">
                      PNG, JPG, WEBP supported (Multiple files allowed)
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-obsidian/80">
                    Or enter Image Web URLs:
                  </p>
                  {imageUrls.map((url, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={url}
                        onChange={(e) => {
                          const copy = [...imageUrls];
                          copy[idx] = e.target.value;
                          setImageUrls(copy);
                        }}
                        placeholder="https://..."
                        className="flex-1 border border-obsidian/20 px-3.5 py-2.5 text-sm text-obsidian focus:outline-none focus:border-obsidian"
                      />
                      {imageUrls.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setImageUrls((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="p-2 text-obsidian/50 hover:text-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setImageUrls((prev) => [...prev, ""])}
                    className="text-xs font-semibold text-cognac hover:underline"
                  >
                    + Add Image URL Line
                  </button>
                </div>
              </div>

              {/* Badge & Featured Collection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/70">
                    Badge (Optional)
                  </label>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    placeholder="Best Seller, New Arrival..."
                    className="w-full border border-obsidian/20 px-3.5 py-2.5 text-sm text-obsidian focus:outline-none focus:border-obsidian"
                  />
                </div>

                <label className="flex items-center gap-2.5 py-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="w-4 h-4 accent-obsidian"
                  />
                  <span className="text-sm font-medium text-obsidian">
                    Featured Collection
                  </span>
                </label>
              </div>

              {/* Bottom Pill Buttons */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-obsidian/15">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="border border-obsidian rounded-full py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-obsidian hover:bg-concrete transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-obsidian text-white rounded-full py-3.5 text-xs font-bold uppercase tracking-[0.18em] hover:bg-cognac transition-colors shadow-md disabled:opacity-50"
                >
                  {saving
                    ? "SAVING..."
                    : editingId
                      ? "SAVE CHANGES"
                      : "ADD PRODUCT"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
