"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { products } from "@/data/products";
import { FilterCategory } from "@/types/store";
import ProductCard from "@/components/ProductCard";

const FILTER_TABS: FilterCategory[] = [
  "ALL",
  "WALLETS",
  "BAGS",
  "BELTS",
  "ACCESSORIES",
];

function ShopContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const initialCat =
    (searchParams.get("category")?.toUpperCase() as FilterCategory) || "ALL";

  const [activeCategory, setActiveCategory] = useState<FilterCategory>(
    FILTER_TABS.includes(initialCat) ? initialCat : "ALL"
  );
  const [query, setQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<"FEATURED" | "PRICE_ASC" | "PRICE_DESC">(
    "FEATURED"
  );

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
  }, [searchParams]);

  const filtered = products
    .filter((p) => {
      const matchCat =
        activeCategory === "ALL" || p.category === activeCategory;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchCat && matchQ;
    })
    .sort((a, b) => {
      if (sortBy === "PRICE_ASC") return a.price - b.price;
      if (sortBy === "PRICE_DESC") return b.price - a.price;
      return 0;
    });

  return (
    <div className="bg-concrete min-h-[75vh] border-b border-obsidian/15">
      <div className="bg-white border-b border-obsidian/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-cognac mb-2">
            Catalogue / Series 04
          </p>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-[-0.02em]">
              Shop All Objects
            </h1>
            <p className="text-xs uppercase tracking-[0.16em] text-obsidian/60">
              Showing {filtered.length} of {products.length} Handcrafted Pieces
            </p>
          </div>

          {/* Search, Filter Tabs & Sort */}
          <div className="mt-10 pt-8 border-t border-obsidian/15 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {FILTER_TABS.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] border transition-colors ${
                      isActive
                        ? "border-obsidian bg-obsidian text-white"
                        : "border-obsidian/25 bg-white text-obsidian hover:border-obsidian"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex items-center border border-obsidian/30 bg-concrete px-3 py-2">
                <Search className="w-4 h-4 text-obsidian/50 mr-2 flex-shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="FILTER BY NAME OR SKU..."
                  className="bg-transparent text-[11px] uppercase tracking-[0.14em] focus:outline-none w-52"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as "FEATURED" | "PRICE_ASC" | "PRICE_DESC"
                  )
                }
                aria-label="Sort products"
                className="border border-obsidian/30 bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] focus:outline-none focus:border-obsidian"
              >
                <option value="FEATURED">Sort: Featured</option>
                <option value="PRICE_ASC">Price: Low to High</option>
                <option value="PRICE_DESC">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14">
        {filtered.length === 0 ? (
          <div className="bg-white border border-obsidian/15 py-20 text-center">
            <p className="font-display text-2xl font-bold uppercase mb-2">
              No Objects Found
            </p>
            <p className="text-xs uppercase tracking-[0.15em] text-obsidian/60">
              Try clearing your search or switching categories.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-concrete flex items-center justify-center text-xs uppercase tracking-[0.2em]">
          Loading Catalogue...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
