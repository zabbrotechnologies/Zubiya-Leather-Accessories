"use client";

import { useState, FormEvent } from "react";
import { FilterCategory } from "@/types/store";

interface FooterProps {
  onSelectCategory: (cat: FilterCategory) => void;
  onShowToast: (msg: string) => void;
}

export default function Footer({ onSelectCategory, onShowToast }: FooterProps) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setSubscribed(true);
        setEmail("");
        onShowToast("Subscribed to Zubiya Dispatch");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-white text-obsidian pt-16 pb-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-16 border-b border-obsidian/15">
          {/* Newsletter */}
          <div className="lg:col-span-5 space-y-4">
            <p className="text-[10px] font-bold tracking-[0.28em] uppercase text-cognac">
              Dispatch
            </p>
            <h3 className="font-display text-2xl font-bold uppercase tracking-tight">
              Join the Small-Batch List
            </h3>
            <p className="text-xs text-obsidian/70 max-w-sm leading-relaxed">
              Priority access to limited numbered leather drops, atelier notes, and complimentary
              monogramming windows.
            </p>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-0 pt-2 max-w-md border border-obsidian"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ENTER EMAIL ADDRESS"
                className="flex-1 px-4 py-3 text-[11px] tracking-[0.14em] uppercase bg-white text-obsidian placeholder-obsidian/40 focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-obsidian text-white px-6 py-3 text-[11px] font-bold tracking-[0.2em] uppercase hover:bg-cognac transition-colors disabled:opacity-50"
              >
                {submitting ? "Sending..." : "Subscribe"}
              </button>
            </form>
            {subscribed && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-cognac">
                Subscribed to Zubiya Dispatch.
              </p>
            )}
          </div>

          {/* Navigation Columns */}
          <div className="lg:col-span-2 lg:col-start-7 space-y-3">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.24em] text-obsidian/50 mb-4">
              Collection
            </h4>
            <ul className="space-y-2.5 text-xs font-medium uppercase tracking-[0.12em]">
              <li>
                <button
                  onClick={() => onSelectCategory("WALLETS")}
                  className="hover:text-cognac transition-colors uppercase"
                >
                  Wallets
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory("BAGS")}
                  className="hover:text-cognac transition-colors uppercase"
                >
                  Tote Bags
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory("BELTS")}
                  className="hover:text-cognac transition-colors uppercase"
                >
                  Belts
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory("ACCESSORIES")}
                  className="hover:text-cognac transition-colors uppercase"
                >
                  Travel Goods
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.24em] text-obsidian/50 mb-4">
              Atelier
            </h4>
            <ul className="space-y-2.5 text-xs font-medium uppercase tracking-[0.12em]">
              <li>
                <a href="#heritage" className="hover:text-cognac transition-colors">
                  Heritage
                </a>
              </li>
              <li>
                <a href="#heritage" className="hover:text-cognac transition-colors">
                  Leather Care
                </a>
              </li>
              <li>
                <a href="#heritage" className="hover:text-cognac transition-colors">
                  Warranty
                </a>
              </li>
              <li>
                <a href="mailto:atelier@zubiya.in" className="hover:text-cognac transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.24em] text-obsidian/50 mb-4">
              Policies
            </h4>
            <ul className="space-y-2.5 text-xs font-medium uppercase tracking-[0.12em]">
              <li>
                <a href="#featured" className="hover:text-cognac transition-colors">
                  Shipping
                </a>
              </li>
              <li>
                <a href="#featured" className="hover:text-cognac transition-colors">
                  Returns
                </a>
              </li>
              <li>
                <a href="#featured" className="hover:text-cognac transition-colors">
                  Privacy
                </a>
              </li>
              <li>
                <a href="#featured" className="hover:text-cognac transition-colors">
                  Terms
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Oversized Monolithic Wordmark */}
        <div className="py-10 border-b border-obsidian/15 overflow-hidden select-none">
          <p className="font-display font-bold uppercase tracking-[0.14em] text-obsidian text-center leading-none text-[18vw] lg:text-[160px] xl:text-[190px]">
            ZUBIYA
          </p>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[10px] font-medium uppercase tracking-[0.2em] text-obsidian/60 gap-3">
          <p>&copy; 2026 Zubiya Leather Accessories. All Rights Reserved.</p>
          <p>Bengaluru, India — Built to Endure</p>
        </div>
      </div>
    </footer>
  );
}
