"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { Product } from "@/types/store";
import { formatPrice } from "@/data/products";

interface HeroSlide {
  badge: string;
  titleTop: string;
  titleAccent: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  image: string;
  releaseTag: string;
  releaseName: string;
  releasePrice?: number;
}

interface HeroProps {
  featuredProduct: Product;
}

export default function Hero({ featuredProduct }: HeroProps) {
  const slides: HeroSlide[] = [
    {
      badge: "Zubiya Leather Accessories • Tamil Nadu",
      titleTop: "Crafted",
      titleAccent: "To Endure",
      subtitle:
        "Architectural leather essentials engineered from vegetable-tanned full-grain hides. Uncompromising geometry, hand-finished edges, and lifetime durability.",
      ctaLabel: "Explore Collections",
      ctaHref: "/collections/all",
      secondaryLabel: "Material Spec",
      secondaryHref: "/heritage",
      image:
        featuredProduct.swatches[0]?.img ||
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80",
      releaseTag: "Featured Release",
      releaseName: featuredProduct.name,
      releasePrice: featuredProduct.price,
    },
    {
      badge: "Series 04 • Full-Grain Carry",
      titleTop: "Raw Hide.",
      titleAccent: "Sharp Form.",
      subtitle:
        "Cabin weekenders, structured totes, and precision-skived wallets cut from dense 2.2mm bridle bend with solid cast brass hardware.",
      ctaLabel: "Shop Bags & Totes",
      ctaHref: "/collections/bags",
      secondaryLabel: "View Wallets",
      secondaryHref: "/collections/wallets",
      image:
        "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=80",
      releaseTag: "Atelier Carry",
      releaseName: "Full-Grain Travel & Daily Goods",
    },
    {
      badge: "Hand-Finished • Bridle & Footwear",
      titleTop: "Built For",
      titleAccent: "Every Step",
      subtitle:
        "From single-piece 4.0mm bridle belts to handcrafted leather footwear and slippers—engineered for daily patina and lasting structure.",
      ctaLabel: "Shop Belts",
      ctaHref: "/collections/belt",
      secondaryLabel: "Our Heritage",
      secondaryHref: "/heritage",
      image:
        "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1200&q=80",
      releaseTag: "Small Batch Run",
      releaseName: "Waxed Linen & Solid Brass",
    },
  ];

  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(nextSlide, 5500);
    return () => clearInterval(timer);
  }, [paused, nextSlide]);

  const slide = slides[current];

  return (
    <>
      {/* Animated Monolithic Hero Carousel */}
      <section
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative hero-surface mono-grid text-white overflow-hidden border-b border-obsidian"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[76vh] items-center gap-10 py-14 lg:py-0">
            {/* Left Animated Typography Block */}
            <div className="lg:col-span-7 space-y-7 z-10">
              <div className="inline-flex items-center gap-3 border border-white/25 px-3.5 py-1.5 bg-obsidian/50 backdrop-blur-sm">
                <span className="w-2 h-2 bg-cognac animate-pulse" />
                <span className="text-[10px] tracking-[0.26em] uppercase font-medium text-white/90 inline-flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-cognac" />
                  {slide.badge}
                </span>
              </div>

              <h1
                key={`title-${current}`}
                className="font-display text-5xl sm:text-7xl xl:text-[84px] font-bold uppercase tracking-[-0.03em] leading-[0.95] transition-all duration-500"
              >
                {slide.titleTop}
                <br />
                <span className="text-cognac">{slide.titleAccent}</span>
              </h1>

              <p className="text-sm sm:text-base text-white/75 max-w-lg leading-relaxed font-light border-l-2 border-cognac pl-4 min-h-[60px]">
                {slide.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href={slide.ctaHref}
                  className="inline-flex items-center gap-3 bg-white text-obsidian px-8 py-4 text-xs font-bold tracking-[0.22em] uppercase hover:bg-cognac hover:text-white transition-colors duration-200"
                >
                  {slide.ctaLabel}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href={slide.secondaryHref}
                  className="inline-flex items-center gap-2 border border-white/40 text-white px-7 py-4 text-xs font-semibold tracking-[0.22em] uppercase hover:bg-white hover:text-obsidian transition-colors duration-200"
                >
                  {slide.secondaryLabel}
                </Link>
              </div>

              {/* Carousel Controls & Slide Indicators */}
              <div className="flex items-center gap-4 pt-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous slide"
                    className="w-9 h-9 border border-white/25 flex items-center justify-center hover:bg-white hover:text-obsidian transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next slide"
                    className="w-9 h-9 border border-white/25 flex items-center justify-center hover:bg-white hover:text-obsidian transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2 flex-1 max-w-[200px]">
                  {slides.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrent(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className="h-1 flex-1 bg-white/20 overflow-hidden relative"
                    >
                      {idx === current && (
                        <span
                          key={`prog-${current}-${paused}`}
                          className={`block h-full bg-cognac ${
                            paused ? "w-full" : "hero-progress-bar"
                          }`}
                        />
                      )}
                      {idx < current && (
                        <span className="block h-full w-full bg-white/60" />
                      )}
                    </button>
                  ))}
                </div>

                <span className="text-[10px] font-bold tracking-[0.2em] text-white/60">
                  0{current + 1} / 0{slides.length}
                </span>
              </div>
            </div>

            {/* Right Animated Visual Carousel Card */}
            <div className="lg:col-span-5 relative h-full py-4 lg:py-12">
              <Link
                href={
                  current === 0
                    ? `/products/${featuredProduct.id}`
                    : slide.ctaHref
                }
                className="relative border border-white/20 bg-obsidian/60 p-3 block text-left group hover:border-cognac transition-colors overflow-hidden"
              >
                <div className="relative h-[360px] sm:h-[480px] overflow-hidden bg-obsidian">
                  <img
                    key={`img-${current}`}
                    src={slide.image}
                    alt={slide.releaseName}
                    className="hero-ken-burns w-full h-full object-cover grayscale-[10%] contrast-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent" />
                </div>

                <div className="absolute bottom-3 left-3 right-3 bg-obsidian/90 backdrop-blur-sm border-t border-white/15 p-4 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] tracking-[0.22em] uppercase text-cognac font-semibold">
                      {slide.releaseTag}
                    </p>
                    <p className="font-display text-base sm:text-lg font-semibold uppercase tracking-wide">
                      {slide.releaseName}
                    </p>
                  </div>
                  {slide.releasePrice ? (
                    <span className="font-display text-base font-bold text-white">
                      {formatPrice(slide.releasePrice)}
                    </span>
                  ) : (
                    <ArrowRight className="w-4 h-4 text-cognac group-hover:translate-x-1 transition-transform" />
                  )}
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
