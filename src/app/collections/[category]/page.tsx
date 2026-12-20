import Link from "next/link";
import { notFound } from "next/navigation";
import { listCategories, listProducts } from "@/lib/db";
import { FilterCategory } from "@/types/store";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

const CATEGORY_COPY: Record<
  string,
  { title: string; subtitle: string; filter: FilterCategory }
> = {
  all: {
    title: "All Collections",
    subtitle: "Complete Series 04 index of full-grain vegetable-tanned objects.",
    filter: "ALL",
  },
  wallets: {
    title: "Wallets & Sleeves",
    subtitle: "Skived architectural bifolds and minimalist card carriers.",
    filter: "WALLETS",
  },
  bags: {
    title: "Bags & Totes",
    subtitle: "Structured cabin weekenders and self-standing daily totes.",
    filter: "BAGS",
  },
  belts: {
    title: "Bridle Belts",
    subtitle: "Single-piece 4.0mm harness straps with CNC-milled solid brass.",
    filter: "BELTS",
  },
  accessories: {
    title: "Travel Goods",
    subtitle: "Passport folios, cast brass key fobs, and structured carry.",
    filter: "ACCESSORIES",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const key = category.toLowerCase();
  const info = CATEGORY_COPY[key];
  return {
    title: `${info ? info.title : category.toUpperCase()} | ZUBIYA Leather Accessories`,
    description: info?.subtitle || "Curated Zubiya Leather Accessories collection.",
  };
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { category } = await params;
  const { q } = await searchParams;
  const key = category.toLowerCase();
  const [allProducts, dbCategories] = await Promise.all([
    listProducts(),
    listCategories(),
  ]);

  const validSlugs = ["all", ...dbCategories.map((c) => c.toLowerCase())];
  const matchedSlug = validSlugs.find(
    (s) => s === key || s === key.replace(/s$/, "") || `${s}s` === key
  );
  if (!matchedSlug) {
    notFound();
  }

  const info = CATEGORY_COPY[matchedSlug] || {
    title: matchedSlug.toUpperCase(),
    subtitle: `Curated ${matchedSlug.toLowerCase()} from the Zubiya atelier.`,
    filter: matchedSlug.toUpperCase(),
  };

  const query = q?.trim().toLowerCase() ?? "";
  const items = allProducts.filter((p) => {
    const pCat = p.category.toUpperCase();
    const targetCat = info.filter.toUpperCase();
    const matchCat =
      targetCat === "ALL" ||
      pCat === targetCat ||
      pCat === targetCat.replace(/S$/, "") ||
      `${pCat}S` === targetCat;
    const matchQuery =
      !query ||
      p.name.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      p.sku.toLowerCase().includes(query);
    return matchCat && matchQuery;
  });

  return (
    <div className="bg-concrete min-h-[70vh] border-b border-obsidian/15">
      {/* Dark Collection Header */}
      <div className="bg-obsidian text-white border-b border-white/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 sm:py-20 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-cognac mb-2">
              Collection Index / {items.length}{" "}
              {items.length === 1 ? "Object" : "Objects"}
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-[-0.02em]">
              {info.title}
            </h1>
            <p className="text-sm text-white/70 mt-3 max-w-xl font-light">
              {info.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {validSlugs.map((cat) => {
              const active = cat === matchedSlug;
              return (
                <Link
                  key={cat}
                  href={`/collections/${cat}`}
                  className={`px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] border transition-colors ${
                    active
                      ? "bg-white text-obsidian border-white"
                      : "border-white/25 text-white hover:border-white"
                  }`}
                >
                  {cat}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
