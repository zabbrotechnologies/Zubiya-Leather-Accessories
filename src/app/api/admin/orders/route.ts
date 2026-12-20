import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { listOrders, StoredOrder, updateOrderStatus } from "@/lib/db";

const VALID_STATUSES: StoredOrder["status"][] = [
  "PENDING",
  "CRAFTING",
  "SHIPPED",
  "DELIVERED",
];

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await listOrders();
  return NextResponse.json({ orders });
}

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      orderId?: string;
      status?: StoredOrder["status"];
    };
    if (!body.orderId || !body.status || !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: "Valid orderId and status are required." },
        { status: 400 }
      );
    }

    const updated = await updateOrderStatus(body.orderId, body.status);
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, orderId: body.orderId, status: body.status });
  } catch {
    return NextResponse.json(
      { error: "Failed to update order status." },
      { status: 400 }
    );
  }
}
