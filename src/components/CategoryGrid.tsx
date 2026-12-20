"use client";

import { ArrowUpRight } from "lucide-react";
import { categories } from "@/data/products";
import { FilterCategory } from "@/types/store";

interface CategoryGridProps {
  onSelectCategory: (cat: FilterCategory) => void;
}

export default function CategoryGrid({ onSelectCategory }: CategoryGridProps) {
  return (
    <section id="categories" className="border-b border-obsidian/15 bg-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <p className="text-[10px] font-bold tracking-[0.28em] uppercase text-cognac mb-2">
              01 / Index
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.02em]">
              Shop by Category
            </h2>
          </div>
          <p className="text-xs uppercase tracking-[0.15em] text-obsidian/60 max-w-xs sm:text-right">
            Modular silhouettes built for structured daily carry.
          </p>
        </div>

        {/* Tight-gutter 4-column modular grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-obsidian/20 border border-obsidian/20">
          {categories.map((cat) => (
            <button
              key={cat.title}
              onClick={() => onSelectCategory(cat.filter)}
              className="category-tile group relative h-[340px] overflow-hidden bg-obsidian text-left"
            >
              <img
                src={cat.img}
                alt={cat.title}
                className="cat-img w-full h-full object-cover opacity-80 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between">
                <div>
                  <span className="text-[10px] tracking-[0.24em] uppercase text-cognac font-semibold block mb-1">
                    {cat.countLabel}
                  </span>
                  <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                    {cat.title}
                  </h3>
                </div>
                <span className="w-10 h-10 bg-white text-obsidian flex items-center justify-center group-hover:bg-cognac group-hover:text-white transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
