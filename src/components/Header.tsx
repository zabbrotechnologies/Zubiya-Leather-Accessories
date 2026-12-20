"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag, X } from "lucide-react";

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/collections/all" },
  { label: "Bags", href: "/collections/bags" },
  { label: "Wallets", href: "/collections/wallets" },
  { label: "Belts", href: "/collections/belts" },
  { label: "Heritage", href: "/heritage" },
];

export default function Header({ cartCount, onOpenCart }: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (q) {
      router.push(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/shop");
    }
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
            <Link href="/" className="flex flex-col items-center lg:items-start leading-none">
              <span className="font-display text-2xl sm:text-[26px] font-bold tracking-[0.2em] text-obsidian">
                ZUBIYA
              </span>
              <span className="text-[8px] sm:text-[9px] tracking-[0.36em] uppercase text-cognac font-semibold mt-1">
                Leather Accessories
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-8 text-[11px] font-semibold tracking-[0.18em] uppercase text-obsidian">
              {NAV_LINKS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`hover:text-cognac transition-colors py-2 ${
                      isActive ? "text-cognac border-b border-cognac" : ""
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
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
          <form
            onSubmit={handleSearchSubmit}
            className="border-t border-obsidian/15 bg-concrete px-4 sm:px-8 py-4"
          >
            <div className="max-w-[1440px] mx-auto flex items-center gap-4">
              <Search className="w-4 h-4 text-obsidian/60 flex-shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="SEARCH WALLETS, BAGS, BELTS, TRAVEL GOODS (PRESS ENTER)..."
                className="w-full bg-transparent text-xs tracking-[0.14em] uppercase text-obsidian placeholder-obsidian/45 focus:outline-none"
              />
              <button
                type="submit"
                className="text-[11px] font-bold uppercase tracking-[0.18em] text-cognac hover:text-obsidian whitespace-nowrap"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                }}
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-obsidian hover:text-cognac whitespace-nowrap"
              >
                Close [X]
              </button>
            </div>
          </form>
        )}

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-obsidian/15 px-6 py-6 space-y-4">
            {NAV_LINKS.map((item, idx) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block text-xs font-semibold tracking-[0.2em] uppercase text-obsidian hover:text-cognac ${
                  idx < NAV_LINKS.length - 1 ? "border-b border-borderline pb-3" : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </header>
    </>
  );
}
