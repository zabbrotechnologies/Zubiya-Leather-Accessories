import { products } from "@/data/products";
import Hero from "@/components/Hero";
import CategoryGrid from "@/components/CategoryGrid";
import ProductShowcase from "@/components/ProductShowcase";
import HeritageSection from "@/components/HeritageSection";

export default function HomePage() {
  return (
    <>
      <Hero featuredProduct={products[0]} />
      <CategoryGrid />
      <ProductShowcase products={products} />
      <HeritageSection />
    </>
  );
}
