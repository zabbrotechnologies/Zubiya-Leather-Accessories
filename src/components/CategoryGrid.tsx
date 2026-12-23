import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/data/products";

export default function CategoryGrid() {
  return (
    <section id="categories" className="border-b border-obsidian/15 bg-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-10 gap-3 sm:gap-4">
          <div>
            <p className="text-[10px] font-bold tracking-[0.28em] uppercase text-cognac mb-2">
              01 / Index
            </p>
            <h2 className="font-display text-2xl sm:text-5xl font-bold uppercase tracking-[-0.02em]">
              Shop by Category
            </h2>
          </div>
          <p className="text-xs uppercase tracking-[0.15em] text-obsidian/60 max-w-xs sm:text-right">
            Modular silhouettes built for structured daily carry.
          </p>
        </div>

        {/* Tight-gutter 4-column modular grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-obsidian/20 border border-obsidian/20">
          {categories.map((cat) => (
            <Link
              key={cat.title}
              href={`/collections/${cat.filter.toLowerCase()}`}
              className="category-tile group relative h-[180px] sm:h-[340px] overflow-hidden bg-obsidian text-left block"
            >
              <img
                src={cat.img}
                alt={cat.title}
                loading="lazy"
                decoding="async"
                className="cat-img w-full h-full object-cover opacity-80 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3.5 sm:p-6 flex items-end justify-between gap-2">
                <div>
                  <span className="text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.24em] uppercase text-cognac font-semibold block mb-0.5 sm:mb-1">
                    {cat.countLabel}
                  </span>
                  <h3 className="font-display text-base sm:text-2xl font-bold uppercase tracking-wide text-white">
                    {cat.title}
                  </h3>
                </div>
                <span className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 bg-white text-obsidian flex items-center justify-center group-hover:bg-cognac group-hover:text-white transition-colors">
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
