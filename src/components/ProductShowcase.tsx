"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FilterCategory, Product } from "@/types/store";
import ProductCard from "@/components/ProductCard";

interface ProductShowcaseProps {
  products: Product[];
  categories?: string[];
}

export default function ProductShowcase({
  products,
  categories = ["WALLETS", "BAGS", "BELTS", "ACCESSORIES"],
}: ProductShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<FilterCategory>("ALL");
  const filterTabs: FilterCategory[] = ["ALL", ...categories];

  const filtered =
    activeCategory === "ALL"
      ? products
      : products.filter((p) => p.category === activeCategory);

  return (
    <section id="featured" className="bg-concrete py-10 sm:py-24 border-b border-obsidian/15">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Header + Sharp Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-8 mb-6 sm:mb-12 border-b border-obsidian/15 pb-5 sm:pb-8">
          <div>
            <p className="text-[10px] font-bold tracking-[0.28em] uppercase text-cognac mb-2">
              02 / Catalogue
            </p>
            <h2 className="font-display text-2xl sm:text-5xl font-bold uppercase tracking-[-0.02em]">
              Featured Objects
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
            {filterTabs.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`shrink-0 px-3.5 py-2 sm:px-5 sm:py-2.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] sm:tracking-[0.18em] border transition-colors ${
                    isActive
                      ? "border-obsidian bg-obsidian text-white"
                      : "border-obsidian/25 bg-white text-obsidian hover:border-obsidian"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
            <Link
              href="/collections/all"
              className="shrink-0 inline-flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-cognac hover:text-obsidian transition-colors"
            >
              Full Catalogue
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Studio Product Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
