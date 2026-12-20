"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Layers, Ruler, ShieldCheck, Truck } from "lucide-react";
import { Product } from "@/types/store";
import { formatPrice } from "@/data/products";
import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/ProductCard";

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export default function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const { addToCart, setCartOpen } = useCart();
  const [selectedSwatchIdx, setSelectedSwatchIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [monogram, setMonogram] = useState("");

  const activeSwatch = product.swatches[selectedSwatchIdx] ?? product.swatches[0];

  const handleAdd = () => {
    addToCart(product, selectedSwatchIdx, monogram.trim() || undefined, qty);
    setCartOpen(true);
  };

  return (
    <div className="bg-white">
      {/* Breadcrumb Bar */}
      <div className="bg-concrete border-b border-obsidian/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-4 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em]">
          <div className="flex items-center gap-2 text-obsidian/60">
            <Link href="/" className="hover:text-obsidian">
              Home
            </Link>
            <span>/</span>
            <Link
              href={`/collections/${product.category.toLowerCase()}`}
              className="hover:text-obsidian"
            >
              {product.category}
            </Link>
            <span>/</span>
            <span className="text-obsidian">{product.name}</span>
          </div>
          <Link
            href="/collections/all"
            className="inline-flex items-center gap-1.5 text-obsidian hover:text-cognac transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Collections
          </Link>
        </div>
      </div>

      {/* Main Product Layout */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16 border-b border-obsidian/15">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left Studio Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative bg-concrete border border-obsidian/15 overflow-hidden">
              <img
                src={activeSwatch.img}
                alt={`${product.name} — ${activeSwatch.name}`}
                className="w-full h-[460px] sm:h-[620px] object-cover"
              />
              <span className="absolute top-4 left-4 bg-white border border-obsidian/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em]">
                {product.category}
              </span>
              <span className="absolute top-4 right-4 bg-obsidian text-white px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em]">
                {product.sku}
              </span>
            </div>

            {/* Swatch Thumbnails */}
            {product.swatches.length > 1 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {product.swatches.map((s, idx) => (
                  <button
                    key={s.name}
                    onClick={() => setSelectedSwatchIdx(idx)}
                    className={`border p-1.5 bg-concrete text-left transition-colors ${
                      idx === selectedSwatchIdx
                        ? "border-obsidian"
                        : "border-obsidian/15 hover:border-obsidian/50"
                    }`}
                  >
                    <img
                      src={s.img}
                      alt={s.name}
                      className="w-full h-24 object-cover mb-1.5"
                    />
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] truncate">
                      {s.name}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Specification & Purchase Column */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-cognac mb-2">
                  Series 04 / Small Batch
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.02em] leading-[1.02]">
                  {product.name}
                </h1>
                <p className="font-display text-2xl sm:text-3xl font-bold text-obsidian mt-4">
                  {formatPrice(product.price)}
                </p>
              </div>

              <p className="text-sm text-obsidian/75 leading-relaxed border-l-2 border-cognac pl-4">
                {product.description}
              </p>

              {/* Finish / Swatches */}
              <div className="space-y-3 pt-4 border-t border-obsidian/15">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian/60">
                  Hide Finish:{" "}
                  <span className="text-obsidian">{activeSwatch.name}</span>
                </p>
                <div className="flex items-center gap-3">
                  {product.swatches.map((s, idx) => (
                    <button
                      key={s.name}
                      onClick={() => setSelectedSwatchIdx(idx)}
                      title={s.name}
                      aria-label={`Select ${s.name}`}
                      className={`w-7 h-7 border transition-all ${
                        idx === selectedSwatchIdx
                          ? "border-obsidian ring-1 ring-offset-2 ring-obsidian"
                          : "border-obsidian/25 hover:border-obsidian"
                      }`}
                      style={{ backgroundColor: s.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Monogramming */}
              <div className="space-y-2 pt-4 border-t border-obsidian/15">
                <label
                  htmlFor="detail-monogram"
                  className="block text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian/70"
                >
                  Complimentary Blind-Deboss Monogram (Up to 3 Letters)
                </label>
                <input
                  id="detail-monogram"
                  type="text"
                  maxLength={3}
                  value={monogram}
                  onChange={(e) =>
                    setMonogram(
                      e.target.value.toUpperCase().replace(/[^A-Z]/g, "")
                    )
                  }
                  placeholder="E.G. ZB (OPTIONAL)"
                  className="w-full border border-obsidian/30 px-4 py-3 text-xs font-bold uppercase tracking-[0.24em] focus:outline-none focus:border-obsidian"
                />
              </div>

              {/* Quantity & Add to Bag */}
              <div className="flex items-stretch gap-3 pt-2">
                <div className="inline-flex items-center border border-obsidian">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-4 py-3 text-sm font-bold hover:bg-obsidian hover:text-white transition-colors"
                  >
                    -
                  </button>
                  <span className="px-5 py-3 text-xs font-bold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="px-4 py-3 text-sm font-bold hover:bg-obsidian hover:text-white transition-colors"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 bg-obsidian text-white py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-cognac transition-colors"
                >
                  Add to Bag — {formatPrice(product.price * qty)}
                </button>
              </div>

              {/* Technical Specifications */}
              <div className="bg-concrete border border-obsidian/15 p-5 space-y-3 text-xs text-obsidian/80">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-obsidian/55">
                  Technical Specifications
                </p>
                <div className="flex items-center gap-3">
                  <Layers className="w-4 h-4 text-cognac flex-shrink-0" />
                  <span>{product.material}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Ruler className="w-4 h-4 text-cognac flex-shrink-0" />
                  <span>{product.dimensions}</span>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-4 h-4 text-cognac flex-shrink-0" />
                  <span>Lifetime Stitch &amp; Solid Brass Hardware Guarantee</span>
                </div>
                <div className="flex items-center gap-3">
                  <Truck className="w-4 h-4 text-cognac flex-shrink-0" />
                  <span>
                    Complimentary Express Shipping Across India Above ₹4,999
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Objects */}
      {relatedProducts.length > 0 && (
        <section className="bg-concrete py-16 border-b border-obsidian/15">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-cognac mb-2">
                  Companion Pieces
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-tight">
                  From the Atelier
                </h2>
              </div>
              <Link
                href="/collections/all"
                className="text-[11px] font-bold uppercase tracking-[0.18em] border-b border-obsidian hover:text-cognac hover:border-cognac transition-colors"
              >
                View All
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
