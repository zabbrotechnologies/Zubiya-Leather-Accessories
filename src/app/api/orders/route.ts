import { NextResponse } from "next/server";
import { OrderPayload } from "@/types/store";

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

    return NextResponse.json(
      {
        orderId,
        status: "CONFIRMED",
        createdAt: new Date().toISOString(),
        total: body.total ?? 0,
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
