"use client";

import { Suspense, useState, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";
  const oauthError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(
    oauthError ? `OAuth sign-in error: ${oauthError.replace(/_/g, " ")}` : ""
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }

      const dest =
        nextPath === "/" && data.user?.role === "admin" ? "/admin" : nextPath;
      window.location.href = dest;
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-concrete min-h-[78vh] flex items-center justify-center px-4 py-16 border-b border-obsidian/15">
      <div className="w-full max-w-md bg-white border border-obsidian p-8 sm:p-10 space-y-7">
        <div className="space-y-2 border-b border-obsidian/15 pb-6">
          <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.26em] text-cognac">
            <Lock className="w-3.5 h-3.5" />
            Zubiya Account &amp; Atelier Access
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight">
            Sign In
          </h1>
          <p className="text-xs text-obsidian/65 leading-relaxed">
            Sign in with Google or your email to manage orders, or access the
            Atelier Admin Console.
          </p>
        </div>

        {/* Google OAuth Button */}
        <a
          href={`/api/auth/google?next=${encodeURIComponent(nextPath)}`}
          className="w-full flex items-center justify-center gap-3 border border-obsidian bg-white text-obsidian py-3.5 px-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-obsidian hover:text-white transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
            />
          </svg>
          Continue with Google
        </a>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-obsidian/15 w-full" />
          <span className="bg-white px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-obsidian/45">
            OR
          </span>
          <div className="border-t border-obsidian/15 w-full" />
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="NAME (OPTIONAL)"
            className="w-full border border-obsidian/30 px-4 py-3 text-xs uppercase tracking-[0.12em] focus:outline-none focus:border-obsidian"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="EMAIL ADDRESS"
            className="w-full border border-obsidian/30 px-4 py-3 text-xs uppercase tracking-[0.12em] focus:outline-none focus:border-obsidian"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="PASSWORD"
            className="w-full border border-obsidian/30 px-4 py-3 text-xs uppercase tracking-[0.12em] focus:outline-none focus:border-obsidian"
          />

          {error && (
            <p className="text-xs font-semibold text-red-700 uppercase tracking-[0.1em]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-obsidian text-white py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-cognac transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {submitting ? "Signing In..." : "Sign In"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-obsidian/15 flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-obsidian/60">
          <Link href="/" className="hover:text-obsidian">
            ← Return to Store
          </Link>
          <button
            type="button"
            onClick={() => router.push("/shop")}
            className="hover:text-obsidian uppercase"
          >
            Browse Objects
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-concrete flex items-center justify-center text-xs uppercase tracking-[0.2em]">
          Loading Sign In...
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}
