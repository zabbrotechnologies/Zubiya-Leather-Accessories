import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import "./globals.css";
import SiteShell from "@/components/SiteShell";
import { listCategories } from "@/lib/db";

export const metadata: Metadata = {
  title: "ZUBIYA | Leather Accessories",
  description:
    "Architectural leather essentials engineered from vegetable-tanned full-grain hides. Handcrafted in Bengaluru, India.",
};

const getCachedCategories = unstable_cache(
  async () => listCategories(),
  ["navbar-categories"],
  { revalidate: 60, tags: ["categories"] }
);

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categories = await getCachedCategories();

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-obsidian selection:text-white">
        <SiteShell categories={categories}>{children}</SiteShell>
      </body>
    </html>
  );
}
