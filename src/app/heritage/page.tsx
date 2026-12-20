import Link from "next/link";
import HeritageSection from "@/components/HeritageSection";

export const metadata = {
  title: "Heritage & Craftsmanship | ZUBIYA Leather Accessories",
  description:
    "Full-grain vegetable-tanned hides, waxed Irish linen saddle stitching, and lifetime warranty.",
};

export default function HeritagePage() {
  return (
    <div>
      <HeritageSection />

      {/* Leather Care & Lifetime Warranty Specs */}
      <section
        id="care"
        className="bg-white border-b border-obsidian/15 py-16 sm:py-24"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="border border-obsidian/15 p-8 space-y-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-cognac">
              01 / Hide Provenance
            </p>
            <h2 className="font-display text-2xl font-bold uppercase">
              Vegetable-Tanned
            </h2>
            <p className="text-xs sm:text-sm text-obsidian/70 leading-relaxed">
              Slow-tanned over 40 days using natural tree bark extracts. Full-grain
              hides retain their natural fiber density and develop a deep amber patina
              with every year of carry.
            </p>
          </div>

          <div className="border border-obsidian/15 p-8 space-y-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-cognac">
              02 / Leather Care
            </p>
            <h2 className="font-display text-2xl font-bold uppercase">
              Conditioning Ritual
            </h2>
            <p className="text-xs sm:text-sm text-obsidian/70 leading-relaxed">
              Wipe dust with a dry cotton cloth. Apply a thin coat of neutral
              beeswax balm every six months. Avoid prolonged direct heat or soaking
              in water.
            </p>
          </div>

          <div id="warranty" className="border border-obsidian/15 p-8 space-y-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-cognac">
              03 / Guarantee
            </p>
            <h2 className="font-display text-2xl font-bold uppercase">
              Lifetime Stitch
            </h2>
            <p className="text-xs sm:text-sm text-obsidian/70 leading-relaxed">
              Every Zubiya piece is backed by our Bengaluru atelier. If a waxed
              linen seam or solid brass rivet ever fails, we repair or replace it
              free of charge.
            </p>
          </div>
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 mt-12">
          <Link
            href="/collections/all"
            className="inline-block bg-obsidian text-white px-8 py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-cognac transition-colors"
          >
            Explore Series 04 Objects
          </Link>
        </div>
      </section>
    </div>
  );
}
