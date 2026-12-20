import { Suspense } from "react";
import { listCategories, listProducts } from "@/lib/db";
import ShopClient from "@/components/ShopClient";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const [products, categories] = await Promise.all([
    listProducts(),
    listCategories(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-concrete flex items-center justify-center text-xs uppercase tracking-[0.2em]">
          Loading Catalogue...
        </div>
      }
    >
      <ShopClient initialProducts={products} categories={categories} />
    </Suspense>
  );
}
