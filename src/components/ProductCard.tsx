"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Product } from "@/types/store";
import { formatPrice } from "@/data/products";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const [activeIdx, setActiveIdx] = useState(0);
  const activeSwatch = product.swatches[activeIdx] ?? product.swatches[0];
  const saved = isWishlisted(product.id);

  return (
    <article className="product-card bg-white border border-obsidian/15 flex flex-col group hover:border-obsidian transition-colors duration-200">
      <div className="relative overflow-hidden bg-concrete border-b border-obsidian/10 h-[330px]">
        <Link
          href={`/products/${product.id}`}
          className="w-full h-full block"
          aria-label={`View ${product.name}`}
        >
          <img
            src={activeSwatch.img}
            alt={product.name}
            className="product-img w-full h-full object-cover transition-transform duration-500"
          />
        </Link>
        <span className="absolute top-3 left-3 bg-white border border-obsidian/15 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.2em] pointer-events-none">
          {product.category}
        </span>
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
            className={`p-1.5 border transition-colors ${
              saved
                ? "bg-cognac text-white border-cognac"
                : "bg-white/90 text-obsidian border-obsidian/15 hover:border-obsidian"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
          </button>
          <span className="text-[9px] font-semibold tracking-[0.15em] text-white/90 bg-obsidian/80 px-2 py-1 pointer-events-none">
            {product.sku}
          </span>
        </div>
        <button
          onClick={() => addToCart(product, activeIdx)}
          className="absolute bottom-0 inset-x-0 bg-obsidian text-white py-3 text-[10px] font-bold uppercase tracking-[0.22em] translate-y-full group-hover:translate-y-0 transition-transform duration-200 hover:bg-cognac"
        >
          + Quick Add
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/products/${product.id}`}
              className="font-display text-base font-bold uppercase tracking-tight leading-snug hover:text-cognac transition-colors"
            >
              {product.name}
            </Link>
            <span className="font-display text-sm font-bold text-obsidian whitespace-nowrap">
              {formatPrice(product.price)}
            </span>
          </div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-obsidian/55 mt-1">
            {activeSwatch.name}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-obsidian/10">
          <div className="flex items-center gap-2">
            {product.swatches.map((s, idx) => (
              <button
                key={s.name}
                onClick={() => setActiveIdx(idx)}
                title={s.name}
                aria-label={`Color ${s.name}`}
                className={`w-4 h-4 border transition-all ${
                  idx === activeIdx
                    ? "border-obsidian ring-1 ring-offset-2 ring-obsidian"
                    : "border-obsidian/25 hover:border-obsidian"
                }`}
                style={{ backgroundColor: s.hex }}
              />
            ))}
          </div>
          <button
            onClick={() => addToCart(product, activeIdx)}
            className="text-[10px] font-bold uppercase tracking-[0.18em] text-obsidian border-b border-obsidian hover:text-cognac hover:border-cognac transition-colors"
          >
            Add to Bag
          </button>
        </div>
      </div>
    </article>
  );
}
