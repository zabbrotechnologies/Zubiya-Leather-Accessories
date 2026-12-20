export default function HeritageSection() {
  return (
    <section id="heritage" className="bg-obsidian text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
        {/* Left Dark Editorial Block */}
        <div className="lg:col-span-6 p-8 sm:p-14 lg:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/15 gap-10">
          <div className="space-y-6">
            <p className="text-[10px] font-bold tracking-[0.28em] uppercase text-cognac">
              03 / Craftsmanship
            </p>
            <h2 className="font-display text-4xl sm:text-5xl xl:text-6xl font-bold uppercase leading-[0.98] tracking-[-0.02em]">
              Raw Hide.
              <br />
              Sharp Form.
              <br />
              <span className="text-cognac">Zero Compromise.</span>
            </h2>
            <p className="text-sm sm:text-base text-white/70 leading-relaxed max-w-lg font-light">
              Every Zubiya piece is cut from the densest bend of full-grain vegetable-tanned
              leather. No synthetic fillers, no painted edges—only burnished beeswax finishes and
              two-needle saddle stitching designed to age with authority.
            </p>
          </div>

          {/* Bold Stat Callouts */}
          <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/15">
            <div>
              <p className="font-display text-3xl sm:text-4xl font-bold text-white">100%</p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/60 mt-1">
                Full-Grain
              </p>
            </div>
            <div>
              <p className="font-display text-3xl sm:text-4xl font-bold text-cognac">100%</p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/60 mt-1">
                Hand-Cut
              </p>
            </div>
            <div>
              <p className="font-display text-3xl sm:text-4xl font-bold text-white">50</p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/60 mt-1">
                Small Batch
              </p>
            </div>
          </div>
        </div>

        {/* Right High-Contrast Visual Block */}
        <div className="lg:col-span-6 grid grid-rows-2">
          <div className="relative h-[260px] sm:h-[300px] overflow-hidden border-b border-white/15">
            <img
              src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80"
              alt="Full-Grain Leather"
              className="w-full h-full object-cover opacity-85"
            />
            <div className="absolute bottom-4 left-4 bg-obsidian/90 border border-white/20 px-4 py-2 text-[10px] uppercase tracking-[0.22em]">
              Spec 01 — Thickness 2.2mm Bridle Hide
            </div>
          </div>
          <div className="relative h-[260px] sm:h-[300px] overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1000&q=80"
              alt="Hand Saddle Stitching"
              className="w-full h-full object-cover opacity-85"
            />
            <div className="absolute bottom-4 left-4 bg-obsidian/90 border border-white/20 px-4 py-2 text-[10px] uppercase tracking-[0.22em]">
              Spec 02 — Waxed Irish Linen Thread
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
