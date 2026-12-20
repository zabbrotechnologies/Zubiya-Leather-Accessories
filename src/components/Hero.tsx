import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Product } from "@/types/store";
import { formatPrice } from "@/data/products";

interface HeroProps {
  featuredProduct: Product;
}

export default function Hero({ featuredProduct }: HeroProps) {
  return (
    <>
      {/* 2) Full-Bleed Monolithic Hero Section */}
      <section className="relative hero-surface mono-grid text-white overflow-hidden border-b border-obsidian">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[78vh] items-center gap-10 py-16 lg:py-0">
            {/* Left Typography Block */}
            <div className="lg:col-span-7 space-y-7 z-10">
              <div className="inline-flex items-center gap-3 border border-white/25 px-3.5 py-1.5">
                <span className="w-2 h-2 bg-cognac" />
                <span className="text-[10px] tracking-[0.28em] uppercase font-medium text-white/90">
                  Series 04 / Autumn-Winter
                </span>
              </div>

              <h1 className="font-display text-5xl sm:text-7xl xl:text-[84px] font-bold uppercase tracking-[-0.03em] leading-[0.95]">
                Crafted
                <br />
                <span className="text-white/90">To</span>{" "}
                <span className="text-cognac">Endure</span>
              </h1>

              <p className="text-sm sm:text-base text-white/75 max-w-lg leading-relaxed font-light border-l-2 border-cognac pl-4">
                Architectural leather essentials engineered from vegetable-tanned full-grain hides.
                Uncompromising geometry, hand-finished edges, and lifetime durability.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/collections/all"
                  className="inline-flex items-center gap-3 bg-white text-obsidian px-8 py-4 text-xs font-bold tracking-[0.22em] uppercase hover:bg-cognac hover:text-white transition-colors duration-200"
                >
                  Explore Collection
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/heritage"
                  className="inline-flex items-center gap-2 border border-white/40 text-white px-7 py-4 text-xs font-semibold tracking-[0.22em] uppercase hover:bg-white hover:text-obsidian transition-colors duration-200"
                >
                  Material Spec
                </Link>
              </div>
            </div>

            {/* Right Editorial Showcase Block */}
            <div className="lg:col-span-5 relative hidden lg:block h-full py-12">
              <Link
                href={`/products/${featuredProduct.id}`}
                className="relative border border-white/20 bg-obsidian/60 p-3 block text-left group hover:border-cognac transition-colors"
              >
                <img
                  src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80"
                  alt="Zubiya Leather Series 04"
                  className="w-full h-[500px] object-cover grayscale-[15%] contrast-110 group-hover:opacity-90 transition-opacity"
                />
                <div className="absolute bottom-3 left-3 right-3 bg-obsidian/90 border-t border-white/15 p-4 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] tracking-[0.22em] uppercase text-cognac font-semibold">
                      Featured Release
                    </p>
                    <p className="font-display text-lg font-semibold uppercase tracking-wide">
                      {featuredProduct.name}
                    </p>
                  </div>
                  <span className="font-display text-base font-bold text-white">
                    {formatPrice(featuredProduct.price)}
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Monolithic Marquee / Specification Bar */}
      <div className="bg-concrete border-b border-obsidian/15">
        <div className="max-w-[1440px] mx-auto grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-obsidian/15 text-center">
          <div className="py-5 px-4">
            <p className="font-display text-sm font-bold uppercase tracking-[0.14em]">
              100% Full-Grain
            </p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-obsidian/60 mt-0.5">
              Vegetable-Tanned Hide
            </p>
          </div>
          <div className="py-5 px-4">
            <p className="font-display text-sm font-bold uppercase tracking-[0.14em]">
              Hand Saddle-Stitched
            </p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-obsidian/60 mt-0.5">
              Waxed Linen Cord
            </p>
          </div>
          <div className="py-5 px-4">
            <p className="font-display text-sm font-bold uppercase tracking-[0.14em]">
              Solid Brass Hardware
            </p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-obsidian/60 mt-0.5">
              Zero Plated Alloys
            </p>
          </div>
          <div className="py-5 px-4">
            <p className="font-display text-sm font-bold uppercase tracking-[0.14em]">
              Small Batch Run
            </p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-obsidian/60 mt-0.5">
              Individually Numbered
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
