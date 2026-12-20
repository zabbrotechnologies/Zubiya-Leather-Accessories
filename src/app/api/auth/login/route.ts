import { NextResponse } from "next/server";
import {
  isAdminEmail,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { upsertUser } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      name?: string;
    };

    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";
    const name = body.name?.trim() || email.split("@")[0] || "Patron";

    if (!email || !email.includes("@") || password.length < 4) {
      return NextResponse.json(
        { error: "Enter a valid email and password (min 4 characters)." },
        { status: 400 }
      );
    }

    const isAdmin = isAdminEmail(email);
    const expectedAdminPassword =
      process.env.ADMIN_PASSWORD || "zubiya@12345";

    if (isAdmin && password !== expectedAdminPassword) {
      return NextResponse.json(
        { error: "Invalid administrator password." },
        { status: 401 }
      );
    }

    const user = {
      id: email,
      email,
      name,
      role: (isAdmin ? "admin" : "customer") as "admin" | "customer",
      provider: "credentials" as const,
    };

    await upsertUser(user);
    const token = signSessionToken(user);
    const response = NextResponse.json({ user }, { status: 200 });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid sign-in request." },
      { status: 400 }
    );
  }
}
