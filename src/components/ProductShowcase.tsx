"use client";

import { FilterCategory, Product } from "@/types/store";
import { formatPrice } from "@/data/products";

const FILTER_TABS: FilterCategory[] = ["ALL", "WALLETS", "BAGS", "BELTS", "ACCESSORIES"];

interface ProductShowcaseProps {
  products: Product[];
  activeCategory: FilterCategory;
  searchQuery: string;
  selectedSwatches: Record<string, number>;
  onSelectCategory: (cat: FilterCategory) => void;
  onSelectSwatch: (productId: string, index: number) => void;
  onAddToCart: (product: Product) => void;
  onInspectProduct: (product: Product) => void;
}

export default function ProductShowcase({
  products,
  activeCategory,
  searchQuery,
  selectedSwatches,
  onSelectCategory,
  onSelectSwatch,
  onAddToCart,
  onInspectProduct,
}: ProductShowcaseProps) {
  const filtered = products.filter((p) => {
    const matchCat = activeCategory === "ALL" || p.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <section id="featured" className="bg-concrete py-16 sm:py-24 border-b border-obsidian/15">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Header + Sharp Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 border-b border-obsidian/15 pb-8">
          <div>
            <p className="text-[10px] font-bold tracking-[0.28em] uppercase text-cognac mb-2">
              02 / Catalogue
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.02em]">
              Featured Objects
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTER_TABS.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => onSelectCategory(cat)}
                  className={`px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] border transition-colors ${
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
        </div>

        {/* Studio Product Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-obsidian/15 py-16 text-center">
            <p className="font-display text-2xl font-bold uppercase mb-2">No Products Found</p>
            <p className="text-xs uppercase tracking-[0.15em] text-obsidian/60">
              Adjust your filter or search query.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filtered.map((product) => {
              const activeIdx = selectedSwatches[product.id] ?? 0;
              const activeSwatch = product.swatches[activeIdx] ?? product.swatches[0];

              return (
                <article
                  key={product.id}
                  className="product-card bg-white border border-obsidian/15 flex flex-col group hover:border-obsidian transition-colors duration-200"
                >
                  <div className="relative overflow-hidden bg-concrete border-b border-obsidian/10 h-[330px]">
                    <button
                      type="button"
                      onClick={() => onInspectProduct(product)}
                      className="w-full h-full block text-left"
                      aria-label={`Inspect ${product.name}`}
                    >
                      <img
                        src={activeSwatch.img}
                        alt={product.name}
                        className="product-img w-full h-full object-cover transition-transform duration-500"
                      />
                    </button>
                    <span className="absolute top-3 left-3 bg-white border border-obsidian/15 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.2em] pointer-events-none">
                      {product.category}
                    </span>
                    <span className="absolute top-3 right-3 text-[9px] font-semibold tracking-[0.15em] text-white/90 bg-obsidian/80 px-2 py-1 pointer-events-none">
                      {product.sku}
                    </span>
                    {/* Hover Quick Add Bar */}
                    <button
                      onClick={() => onAddToCart(product)}
                      className="absolute bottom-0 inset-x-0 bg-obsidian text-white py-3 text-[10px] font-bold uppercase tracking-[0.22em] translate-y-full group-hover:translate-y-0 transition-transform duration-200 hover:bg-cognac"
                    >
                      + Quick Add
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onInspectProduct(product)}
                          className="font-display text-base font-bold uppercase tracking-tight leading-snug text-left hover:text-cognac transition-colors"
                        >
                          {product.name}
                        </button>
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
                            onClick={() => onSelectSwatch(product.id, idx)}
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
                        onClick={() => onAddToCart(product)}
                        className="text-[10px] font-bold uppercase tracking-[0.18em] text-obsidian border-b border-obsidian hover:text-cognac hover:border-cognac transition-colors"
                      >
                        Add to Bag
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
