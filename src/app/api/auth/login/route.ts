import { NextResponse } from "next/server";
import {
  hashPassword,
  isAdminEmail,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { getUserByEmail, upsertUser } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      mode?: "signin" | "signup";
      email?: string;
      password?: string;
      name?: string;
    };

    const mode = body.mode === "signup" ? "signup" : "signin";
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
    const expectedAdminPassword = process.env.ADMIN_PASSWORD || "zubiya@12345";

    if (mode === "signup") {
      if (isAdmin) {
        return NextResponse.json(
          { error: "Admin account already exists. Please sign in." },
          { status: 400 }
        );
      }

      const existing = await getUserByEmail(email);
      if (existing) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please sign in." },
          { status: 409 }
        );
      }

      const passwordHash = hashPassword(password);
      const created = await upsertUser({
        id: `usr-${Date.now().toString(36)}`,
        email,
        name,
        role: "customer",
        provider: "credentials",
        passwordHash,
      });

      const sessionUser = {
        id: created.id,
        email: created.email,
        name: created.name,
        role: created.role,
        provider: created.provider,
      };
      const token = signSessionToken(sessionUser);
      const response = NextResponse.json({ user: sessionUser }, { status: 201 });
      response.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return response;
    }

    // Sign In
    if (isAdmin) {
      if (password !== expectedAdminPassword) {
        return NextResponse.json(
          { error: "Invalid administrator password." },
          { status: 401 }
        );
      }
      const adminUser = {
        id: email,
        email,
        name: name === email.split("@")[0] ? "Zubiya Admin" : name,
        role: "admin" as const,
        provider: "credentials" as const,
      };
      await upsertUser(adminUser);
      const token = signSessionToken(adminUser);
      const response = NextResponse.json({ user: adminUser }, { status: 200 });
      response.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return response;
    }

    const existing = await getUserByEmail(email);
    if (existing?.passwordHash && !verifyPassword(password, existing.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const customerUser = {
      id: existing?.id || `usr-${Date.now().toString(36)}`,
      email,
      name: existing?.name || name,
      role: "customer" as const,
      provider: "credentials" as const,
    };

    await upsertUser({
      ...customerUser,
      passwordHash: existing?.passwordHash ?? hashPassword(password),
    });

    const token = signSessionToken(customerUser);
    const response = NextResponse.json({ user: customerUser }, { status: 200 });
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
