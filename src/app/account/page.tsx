import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import {
  getUserByEmail,
  listOrdersByEmail,
  listProducts,
} from "@/lib/db";
import AccountDashboard from "@/components/AccountDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Account | ZUBIYA Leather Accessories",
};

export default async function AccountPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/signin?next=/account");
  }

  const [dbUser, orders, products] = await Promise.all([
    getUserByEmail(session.email),
    listOrdersByEmail(session.email),
    listProducts(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-white flex items-center justify-center text-xs uppercase tracking-[0.2em]">
          Loading Account...
        </div>
      }
    >
      <AccountDashboard
        user={{
          id: session.id,
          email: session.email,
          name: dbUser?.name || session.name,
          role: session.role,
          provider: session.provider,
          phone: dbUser?.phone,
          addresses: dbUser?.addresses,
        }}
        orders={orders}
        allProducts={products}
      />
    </Suspense>
  );
}
