import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { listOrdersByEmail } from "@/lib/db";
import { formatPrice } from "@/data/products";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Orders | ZUBIYA Leather Accessories",
};

export default async function MyOrdersPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/signin?next=/account/orders");
  }

  const orders = await listOrdersByEmail(session.email);

  return (
    <div className="bg-concrete min-h-[72vh] border-b border-obsidian/15 py-12 sm:py-16">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-obsidian/15 pb-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-cognac mb-1">
              My Account — {session.email}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight">
              My Orders
            </h1>
          </div>
          <Link
            href="/collections/all"
            className="text-xs font-bold uppercase tracking-[0.18em] border-b border-obsidian hover:text-cognac hover:border-cognac transition-colors"
          >
            Browse Objects →
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white border border-obsidian/15 p-14 text-center space-y-4">
            <h2 className="font-display text-2xl font-bold uppercase">
              No Orders Placed Yet
            </h2>
            <p className="text-xs uppercase tracking-[0.15em] text-obsidian/60">
              Orders placed with {session.email} will appear here.
            </p>
            <Link
              href="/collections/all"
              className="inline-block bg-obsidian text-white px-8 py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-cognac transition-colors"
            >
              Explore Series 04
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.orderId}
                className="bg-white border border-obsidian/20 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="font-display text-lg font-bold uppercase">
                    {order.orderId}
                  </p>
                  <p className="text-xs text-obsidian/65">
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    • {order.city} • {order.paymentMethod}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="border border-obsidian/25 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-cognac">
                    {order.status}
                  </span>
                  <span className="font-display text-xl font-bold">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
