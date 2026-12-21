import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { updateUserProfile } from "@/lib/db";

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { name?: string; phone?: string };
    const name = body.name?.trim() ?? "";
    if (name.length < 2) {
      return NextResponse.json(
        { error: "Name must be at least 2 characters." },
        { status: 400 }
      );
    }

    await updateUserProfile(session.email, {
      name,
      phone: body.phone?.trim(),
    });

    return NextResponse.json({ ok: true, name, phone: body.phone?.trim() || "" });
  } catch {
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 400 }
    );
  }
}
