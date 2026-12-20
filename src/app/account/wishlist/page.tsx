import { listProducts } from "@/lib/db";
import WishlistClient from "@/components/WishlistClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Saved Wishlist | ZUBIYA Leather Accessories",
};

export default async function WishlistPage() {
  const products = await listProducts();
  return <WishlistClient allProducts={products} />;
}
