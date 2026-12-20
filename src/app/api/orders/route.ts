import { NextResponse } from "next/server";
import { createOrder, listOrders } from "@/lib/db";
import { getServerSession } from "@/lib/auth";
import { OrderPayload } from "@/types/store";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await listOrders();
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<OrderPayload>;

    if (
      !body.customerName ||
      !body.email ||
      !body.phone ||
      !body.address ||
      !body.city ||
      !body.pincode ||
      !Array.isArray(body.items) ||
      body.items.length === 0
    ) {
      return NextResponse.json(
        { error: "Missing required shipping or item details." },
        { status: 400 }
      );
    }

    const orderId = `ZUB-${Date.now().toString(36).toUpperCase()}`;
    const order = await createOrder({
      orderId,
      customerName: body.customerName,
      email: body.email,
      phone: body.phone,
      address: body.address,
      city: body.city,
      state: body.state || "",
      pincode: body.pincode,
      paymentMethod: body.paymentMethod || "UPI",
      items: body.items,
      subtotal: Number(body.subtotal ?? 0),
      shipping: Number(body.shipping ?? 0),
      total: Number(body.total ?? 0),
      status: "PENDING",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        orderId: order.orderId,
        status: order.status,
        createdAt: order.createdAt,
        total: order.total,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid order request payload." },
      { status: 400 }
    );
  }
}
