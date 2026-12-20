import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { listOrders, listProducts, listSubscribers, getPool } from "@/lib/db";
import { isObjectStorageConfigured } from "@/lib/storage";
import AdminDashboard from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Console | ZUBIYA Leather Accessories",
};

export default async function AdminPage() {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    redirect("/signin?next=/admin");
  }

  const [products, orders, subscribers] = await Promise.all([
    listProducts(),
    listOrders(),
    listSubscribers(),
  ]);

  return (
    <AdminDashboard
      initialProducts={products}
      initialOrders={orders}
      initialSubscribers={subscribers}
      adminEmail={session.email}
      dbConnected={Boolean(getPool())}
      storageConnected={isObjectStorageConfigured()}
    />
  );
}
