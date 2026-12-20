"use client";

import { useState, useRef, useEffect } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { FilterCategory } from "@/types/store";

interface HeaderProps {
  cartCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenCart: () => void;
  onSelectCategory: (cat: FilterCategory) => void;
}

export default function Header({
  cartCount,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onSelectCategory,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const handleFilterNav = (cat: FilterCategory) => {
    onSelectCategory(cat);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* 1) Announcement Bar */}
      <div className="bg-obsidian text-white text-[10px] sm:text-[11px] font-medium tracking-[0.24em] uppercase text-center py-2.5 px-4 border-b border-white/10">
        Complimentary Express Shipping Across India on Orders Above ₹4,999 — Lifetime Stitch Guarantee
      </div>

      {/* Sticky Monolithic Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-obsidian/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex items-center justify-between h-[72px]">
            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-obsidian hover:text-cognac transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Brand Wordmark */}
            <a href="#" className="flex flex-col items-center lg:items-start leading-none">
              <span className="font-display text-2xl sm:text-[26px] font-bold tracking-[0.2em] text-obsidian">
                ZUBIYA
              </span>
              <span className="text-[8px] sm:text-[9px] tracking-[0.36em] uppercase text-cognac font-semibold mt-1">
                Leather Accessories
              </span>
            </a>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-8 text-[11px] font-semibold tracking-[0.18em] uppercase text-obsidian">
              <a
                href="#featured"
                onClick={() => handleFilterNav("ALL")}
                className="hover:text-cognac transition-colors py-2"
              >
                Shop
              </a>
              <a href="#categories" className="hover:text-cognac transition-colors py-2">
                Collections
              </a>
              <button
                onClick={() => handleFilterNav("BAGS")}
                className="hover:text-cognac transition-colors py-2 uppercase"
              >
                Bags
              </button>
              <button
                onClick={() => handleFilterNav("WALLETS")}
                className="hover:text-cognac transition-colors py-2 uppercase"
              >
                Wallets
              </button>
              <button
                onClick={() => handleFilterNav("BELTS")}
                className="hover:text-cognac transition-colors py-2 uppercase"
              >
                Belts
              </button>
              <a href="#heritage" className="hover:text-cognac transition-colors py-2">
                Heritage
              </a>
            </nav>

            {/* Utility Actions */}
            <div className="flex items-center space-x-2 sm:space-x-4">
              <button
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label="Search"
                className="p-2 text-obsidian hover:text-cognac transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>
              <button
                onClick={onOpenCart}
                aria-label="Open Cart"
                className="flex items-center gap-2 border border-obsidian px-3 sm:px-4 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase hover:bg-obsidian hover:text-white transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">Bag</span>
                <span className="bg-cognac text-white text-[10px] font-bold px-1.5 py-0.5 leading-none min-w-[20px] text-center">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Search Overlay */}
        {searchOpen && (
          <div className="border-t border-obsidian/15 bg-concrete px-4 sm:px-8 py-4">
            <div className="max-w-[1440px] mx-auto flex items-center gap-4">
              <Search className="w-4 h-4 text-obsidian/60 flex-shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="SEARCH WALLETS, BAGS, BELTS, TRAVEL GOODS..."
                className="w-full bg-transparent text-xs tracking-[0.14em] uppercase text-obsidian placeholder-obsidian/45 focus:outline-none"
              />
              <button
                onClick={() => {
                  setSearchOpen(false);
                  onSearchChange("");
                }}
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-obsidian hover:text-cognac whitespace-nowrap"
              >
                Close [X]
              </button>
            </div>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-obsidian/15 px-6 py-6 space-y-4">
            <button
              onClick={() => handleFilterNav("ALL")}
              className="block w-full text-left text-xs font-semibold tracking-[0.2em] uppercase text-obsidian hover:text-cognac border-b border-borderline pb-3"
            >
              Shop All
            </button>
            <a
              href="#categories"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-xs font-semibold tracking-[0.2em] uppercase text-obsidian hover:text-cognac border-b border-borderline pb-3"
            >
              Collections
            </a>
            <button
              onClick={() => handleFilterNav("BAGS")}
              className="block w-full text-left text-xs font-semibold tracking-[0.2em] uppercase text-obsidian hover:text-cognac border-b border-borderline pb-3"
            >
              Bags
            </button>
            <button
              onClick={() => handleFilterNav("WALLETS")}
              className="block w-full text-left text-xs font-semibold tracking-[0.2em] uppercase text-obsidian hover:text-cognac border-b border-borderline pb-3"
            >
              Wallets
            </button>
            <button
              onClick={() => handleFilterNav("BELTS")}
              className="block w-full text-left text-xs font-semibold tracking-[0.2em] uppercase text-obsidian hover:text-cognac border-b border-borderline pb-3"
            >
              Belts
            </button>
            <a
              href="#heritage"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-xs font-semibold tracking-[0.2em] uppercase text-obsidian hover:text-cognac"
            >
              Heritage
            </a>
          </div>
        )}
      </header>
    </>
  );
}
