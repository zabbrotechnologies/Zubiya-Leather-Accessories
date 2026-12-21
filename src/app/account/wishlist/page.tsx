import { getServerSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { listProducts } from "@/lib/db";
import WishlistClient from "@/components/WishlistClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Saved Wishlist | ZUBIYA Leather Accessories",
};

export default async function WishlistPage() {
  const session = await getServerSession();
  if (session) {
    redirect("/account?tab=wishlist");
  }
  const products = await listProducts();
  return <WishlistClient allProducts={products} />;
}
