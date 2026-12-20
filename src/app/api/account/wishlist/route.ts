import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getUserWishlist, setUserWishlist } from "@/lib/db";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ wishlist: [] });
  }
  const wishlist = await getUserWishlist(session.email);
  return NextResponse.json({ wishlist });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      productId?: string;
      wishlist?: string[];
    };

    if (Array.isArray(body.wishlist)) {
      const updated = await setUserWishlist(session.email, body.wishlist);
      return NextResponse.json({ wishlist: updated });
    }

    if (body.productId) {
      const current = await getUserWishlist(session.email);
      const exists = current.includes(body.productId);
      const next = exists
        ? current.filter((id) => id !== body.productId)
        : [...current, body.productId];
      const updated = await setUserWishlist(session.email, next);
      return NextResponse.json({ wishlist: updated, saved: !exists });
    }

    return NextResponse.json(
      { error: "Provide productId or wishlist array." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to update wishlist." },
      { status: 400 }
    );
  }
}
