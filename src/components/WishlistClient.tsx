"use client";

import Link from "next/link";
import { Product } from "@/types/store";
import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/ProductCard";

export default function WishlistClient({
  allProducts,
}: {
  allProducts: Product[];
}) {
  const { wishlist } = useCart();
  const savedProducts = allProducts.filter((p) => wishlist.includes(p.id));

  return (
    <div className="bg-concrete min-h-[72vh] border-b border-obsidian/15 py-12 sm:py-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-obsidian/15 pb-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-cognac mb-1">
              My Account
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight">
              Saved Wishlist ({savedProducts.length})
            </h1>
          </div>
          <Link
            href="/collections/all"
            className="text-xs font-bold uppercase tracking-[0.18em] border-b border-obsidian hover:text-cognac hover:border-cognac transition-colors"
          >
            Browse Objects →
          </Link>
        </div>

        {savedProducts.length === 0 ? (
          <div className="bg-white border border-obsidian/15 p-14 text-center space-y-4">
            <h2 className="font-display text-2xl font-bold uppercase">
              Your Wishlist is Empty
            </h2>
            <p className="text-xs uppercase tracking-[0.15em] text-obsidian/60">
              Tap the heart icon on any object to save it here.
            </p>
            <Link
              href="/collections/all"
              className="inline-block bg-obsidian text-white px-8 py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-cognac transition-colors"
            >
              Explore Series 04
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
