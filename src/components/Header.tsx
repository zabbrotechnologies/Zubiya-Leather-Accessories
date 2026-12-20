"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Menu,
  Search,
  ShoppingBag,
  X,
  User,
  Shield,
  ChevronDown,
} from "lucide-react";

export interface HeaderUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "customer";
  provider: "google" | "credentials";
  avatar?: string;
}

interface HeaderProps {
  cartCount: number;
  wishlistCount: number;
  user: HeaderUser | null;
  categories: string[];
  onOpenCart: () => void;
  onLogout: () => void;
}

export default function Header({
  cartCount,
  wishlistCount,
  user,
  categories,
  onOpenCart,
  onLogout,
}: HeaderProps) {
  const navLinks = [
    { label: "Collections", href: "/collections/all" },
    ...categories
      .filter((c) => c.toUpperCase() !== "ACCESSORIES")
      .slice(0, 4)
      .map((cat) => ({
        label: cat,
        href: `/collections/${cat.toLowerCase()}`,
      })),
    { label: "Heritage", href: "/heritage" },
  ];
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    setProfileOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (q) {
      router.push(`/collections/all?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/collections/all");
    }
  };

  return (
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
            {navLinks.map((item) => {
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
          <div className="flex items-center space-x-2 sm:space-x-3">
            <button
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search"
              className="p-2 text-obsidian hover:text-cognac transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            {user ? (
              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  aria-label="User Profile Menu"
                  aria-expanded={profileOpen}
                  className="inline-flex items-center gap-2 border border-obsidian/25 bg-concrete/60 hover:border-obsidian px-2.5 sm:px-3 py-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-obsidian transition-colors"
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-5 h-5 rounded-full object-cover"
                    />
                  ) : (
                    <span className="w-5 h-5 rounded-full bg-obsidian text-white flex items-center justify-center text-[10px] font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="hidden sm:inline max-w-[96px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-obsidian/60" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-obsidian/15 shadow-xl rounded-xl py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-obsidian/10">
                      <p className="text-xs font-bold text-obsidian">
                        My Account
                      </p>
                      <p className="text-[11px] text-obsidian/55 truncate mt-0.5">
                        {user.email}
                      </p>
                    </div>

                    <div className="py-1.5">
                      {user.role === "admin" && (
                        <Link
                          href="/admin"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-cognac hover:bg-concrete transition-colors"
                        >
                          <Shield className="w-3.5 h-3.5" />
                          Admin Console
                        </Link>
                      )}
                      <Link
                        href="/account/orders"
                        onClick={() => setProfileOpen(false)}
                        className="block px-4 py-2 text-xs text-obsidian/85 hover:bg-concrete hover:text-obsidian transition-colors"
                      >
                        My Orders
                      </Link>
                      <Link
                        href="/account/wishlist"
                        onClick={() => setProfileOpen(false)}
                        className="block px-4 py-2 text-xs text-obsidian/85 hover:bg-concrete hover:text-obsidian transition-colors"
                      >
                        Saved Wishlist ({wishlistCount})
                      </Link>
                    </div>

                    <div className="border-t border-obsidian/10 pt-1.5 mt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          onLogout();
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/signin"
                className="hidden sm:inline-flex items-center gap-1.5 border border-obsidian/25 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-obsidian hover:border-obsidian hover:text-cognac transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                Sign In
              </Link>
            )}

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
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-xs font-semibold tracking-[0.2em] uppercase text-obsidian hover:text-cognac border-b border-borderline pb-3"
            >
              {item.label}
            </Link>
          ))}
          {!user && (
            <Link
              href="/signin"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-xs font-bold tracking-[0.2em] uppercase text-cognac"
            >
              Sign In
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
