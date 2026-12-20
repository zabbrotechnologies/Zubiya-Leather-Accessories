"use client";

import { Suspense, useState, FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

function SignInForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";
  const oauthError = searchParams.get("error");

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
        body: JSON.stringify({ mode, email, password, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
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
    <div className="bg-white min-h-[82vh] flex items-center justify-center px-4 py-16 border-b border-obsidian/15">
      <div className="w-full max-w-[440px] space-y-6">
        {/* Header matching Image 2 */}
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-obsidian">
            {mode === "signin" ? "Welcome Back" : "Create Account"}
          </h1>
          <p className="text-sm text-obsidian/65">
            {mode === "signin"
              ? "Sign in to your account"
              : "Create your Zubiya Leather Accessories account"}
          </p>
        </div>

        {/* Google OAuth Button */}
        <a
          href={`/api/auth/google?next=${encodeURIComponent(nextPath)}`}
          className="w-full flex items-center justify-between border border-obsidian/20 rounded-lg bg-white text-obsidian py-3 px-4 text-sm font-medium hover:border-obsidian transition-colors"
        >
          <span className="flex items-center gap-3">
            <span className="w-6 h-6 rounded-full bg-obsidian text-white flex items-center justify-center text-xs font-bold">
              G
            </span>
            <span>Continue with Google</span>
          </span>
          <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
        </a>

        {/* OR Divider */}
        <div className="relative flex items-center justify-center">
          <div className="border-t border-obsidian/15 w-full" />
          <span className="bg-white px-4 text-[11px] font-medium uppercase tracking-[0.18em] text-obsidian/45">
            OR
          </span>
          <div className="border-t border-obsidian/15 w-full" />
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div className="space-y-1.5">
              <label
                htmlFor="auth-name"
                className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/75"
              >
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full border border-obsidian/20 rounded-xl px-4 py-3 text-sm text-obsidian placeholder-obsidian/40 focus:outline-none focus:border-obsidian"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="auth-email"
              className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/75"
            >
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full border border-obsidian/20 rounded-xl px-4 py-3 text-sm text-obsidian placeholder-obsidian/40 focus:outline-none focus:border-obsidian"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="auth-password"
              className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian/75"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full border border-obsidian/20 rounded-xl px-4 py-3 pr-11 text-sm text-obsidian placeholder-obsidian/40 focus:outline-none focus:border-obsidian"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-obsidian/55 hover:text-obsidian transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-obsidian text-white rounded-full py-3.5 text-xs font-bold uppercase tracking-[0.18em] hover:bg-cognac transition-colors shadow-md disabled:opacity-50"
          >
            {submitting
              ? mode === "signin"
                ? "Signing In..."
                : "Creating Account..."
              : mode === "signin"
                ? "SIGN IN"
                : "CREATE ACCOUNT"}
          </button>
        </form>

        {/* Toggle Sign In / Sign Up */}
        <p className="text-center text-xs text-obsidian/65">
          {mode === "signin" ? (
            <>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError("");
                }}
                className="font-semibold text-obsidian underline underline-offset-4 hover:text-cognac"
              >
                Create one
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError("");
                }}
                className="font-semibold text-obsidian underline underline-offset-4 hover:text-cognac"
              >
                Sign in
              </button>
            </>
          )}
        </p>

        <div className="pt-2 text-center">
          <Link
            href="/"
            className="text-[11px] uppercase tracking-[0.16em] text-obsidian/50 hover:text-obsidian"
          >
            ← Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-white flex items-center justify-center text-xs uppercase tracking-[0.2em]">
          Loading Sign In...
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}
