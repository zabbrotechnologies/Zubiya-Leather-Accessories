"use client";

import { useState, useEffect } from "react";
import { X, ShieldCheck, Ruler, Layers } from "lucide-react";
import { Product } from "@/types/store";
import { formatPrice } from "@/data/products";

interface ProductModalProps {
  product: Product | null;
  selectedSwatchIndex: number;
  onSelectSwatch: (productId: string, idx: number) => void;
  onClose: () => void;
  onAddToCart: (product: Product, monogram?: string) => void;
}

export default function ProductModal({
  product,
  selectedSwatchIndex,
  onSelectSwatch,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const [monogram, setMonogram] = useState("");

  useEffect(() => {
    setMonogram("");
  }, [product?.id]);

  if (!product) return null;

  const activeSwatch = product.swatches[selectedSwatchIndex] ?? product.swatches[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/70">
      <div className="relative bg-white border border-obsidian w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          aria-label="Close product modal"
          className="absolute top-4 right-4 z-10 p-2 bg-white border border-obsidian/20 hover:bg-obsidian hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Image */}
        <div className="md:col-span-6 bg-concrete border-b md:border-b-0 md:border-r border-obsidian/15">
          <img
            src={activeSwatch.img}
            alt={product.name}
            className="w-full h-full min-h-[340px] max-h-[540px] object-cover"
          />
        </div>

        {/* Details */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-cognac">
                {product.category}
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-obsidian/50">
                {product.sku}
              </span>
            </div>

            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight">
                {product.name}
              </h3>
              <p className="font-display text-xl font-bold text-obsidian mt-2">
                {formatPrice(product.price)}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-obsidian/75 leading-relaxed">
              {product.description}
            </p>

            {/* Swatches */}
            <div className="space-y-2 pt-2 border-t border-obsidian/10">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian/60">
                Finish: <span className="text-obsidian">{activeSwatch.name}</span>
              </p>
              <div className="flex items-center gap-2.5">
                {product.swatches.map((s, idx) => (
                  <button
                    key={s.name}
                    onClick={() => onSelectSwatch(product.id, idx)}
                    title={s.name}
                    aria-label={`Select color ${s.name}`}
                    className={`w-6 h-6 border transition-all ${
                      idx === selectedSwatchIndex
                        ? "border-obsidian ring-1 ring-offset-2 ring-obsidian"
                        : "border-obsidian/25 hover:border-obsidian"
                    }`}
                    style={{ backgroundColor: s.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Optional Monogramming */}
            <div className="space-y-2 pt-2 border-t border-obsidian/10">
              <label
                htmlFor="monogram-input"
                className="block text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian/70"
              >
                Complimentary Blind-Deboss Monogram (Up to 3 Letters)
              </label>
              <input
                id="monogram-input"
                type="text"
                maxLength={3}
                value={monogram}
                onChange={(e) => setMonogram(e.target.value.toUpperCase().replace(/[^A-Z]/g, ""))}
                placeholder="E.G. ZB"
                className="w-full border border-obsidian/30 px-3.5 py-2.5 text-xs font-bold uppercase tracking-[0.24em] focus:outline-none focus:border-obsidian"
              />
            </div>

            {/* Specs */}
            <div className="space-y-2 pt-2 border-t border-obsidian/10 text-[11px] text-obsidian/75">
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-cognac flex-shrink-0" />
                <span>{product.material}</span>
              </div>
              <div className="flex items-center gap-2">
                <Ruler className="w-3.5 h-3.5 text-cognac flex-shrink-0" />
                <span>{product.dimensions}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-cognac flex-shrink-0" />
                <span>Lifetime Stitch &amp; Solid Brass Hardware Guarantee</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              onAddToCart(product, monogram.trim() || undefined);
              onClose();
            }}
            className="w-full bg-obsidian text-white py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-cognac transition-colors"
          >
            Add to Bag — {formatPrice(product.price)}
          </button>
        </div>
      </div>
    </div>
  );
}
