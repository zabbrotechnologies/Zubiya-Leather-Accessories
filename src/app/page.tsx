import { listCategories, listProducts } from "@/lib/db";
import Hero from "@/components/Hero";
import CategoryGrid from "@/components/CategoryGrid";
import ProductShowcase from "@/components/ProductShowcase";
import HeritageSection from "@/components/HeritageSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    listProducts(),
    listCategories(),
  ]);

  return (
    <>
      {products[0] && <Hero featuredProduct={products[0]} />}
      <CategoryGrid />
      <ProductShowcase products={products} categories={categories} />
      <HeritageSection />
    </>
  );
}
