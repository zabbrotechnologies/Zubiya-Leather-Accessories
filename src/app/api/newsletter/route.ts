import { NextResponse } from "next/server";
import { addSubscriber, listSubscribers } from "@/lib/db";
import { getServerSession } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const subscribers = await listSubscribers();
  return NextResponse.json({ subscribers });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim() ?? "";

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const sub = await addSubscriber(email);

    return NextResponse.json(
      {
        subscribed: true,
        email: sub.email,
        subscribedAt: sub.subscribedAt,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid newsletter request." },
      { status: 400 }
    );
  }
}
