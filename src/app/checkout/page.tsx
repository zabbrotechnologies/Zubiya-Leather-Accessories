import { getServerSession } from "@/lib/auth";
import { getUserByEmail } from "@/lib/db";
import CheckoutClient from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout | ZUBIYA Leather Accessories",
};

export default async function CheckoutPage() {
  const session = await getServerSession();
  const dbUser = session ? await getUserByEmail(session.email) : null;

  const initialUser = session
    ? {
        name: dbUser?.name || session.name,
        email: session.email,
        phone: dbUser?.phone || "",
        addresses: Array.isArray(dbUser?.addresses) ? dbUser.addresses : [],
      }
    : null;

  return <CheckoutClient initialUser={initialUser} />;
}
