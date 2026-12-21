import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import {
  getUserByEmail,
  saveUserAddresses,
  StoredAddress,
} from "@/lib/db";
import { INDIA_STATES_AND_UTS } from "@/data/indiaStates";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<StoredAddress>;
    if (
      !body.fullName?.trim() ||
      !body.phone?.trim() ||
      !body.address?.trim() ||
      !body.city?.trim() ||
      !body.state?.trim() ||
      !body.pincode?.trim()
    ) {
      return NextResponse.json(
        { error: "All address fields are required." },
        { status: 400 }
      );
    }

    if (
      !INDIA_STATES_AND_UTS.includes(
        body.state.trim() as (typeof INDIA_STATES_AND_UTS)[number]
      )
    ) {
      return NextResponse.json(
        { error: "Please select a valid Indian State or UT." },
        { status: 400 }
      );
    }

    const user = await getUserByEmail(session.email);
    const existing = Array.isArray(user?.addresses) ? user.addresses : [];
    const newAddr: StoredAddress = {
      id: `addr-${Date.now().toString(36)}`,
      label: body.label?.trim() || "Home",
      fullName: body.fullName.trim(),
      phone: body.phone.trim(),
      address: body.address.trim(),
      city: body.city.trim(),
      state: body.state.trim(),
      pincode: body.pincode.trim(),
    };

    const updated = await saveUserAddresses(session.email, [
      newAddr,
      ...existing,
    ]);
    return NextResponse.json({ addresses: updated }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to save address." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing address id" }, { status: 400 });
  }

  const user = await getUserByEmail(session.email);
  const existing = Array.isArray(user?.addresses) ? user.addresses : [];
  const updated = await saveUserAddresses(
    session.email,
    existing.filter((a) => a.id !== id)
  );
  return NextResponse.json({ addresses: updated });
}
