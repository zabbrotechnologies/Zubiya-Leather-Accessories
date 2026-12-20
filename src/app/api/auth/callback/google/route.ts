import { NextRequest, NextResponse } from "next/server";
import {
  getGoogleOAuthConfig,
  isAdminEmail,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { upsertUser } from "@/lib/db";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const code = request.nextUrl.searchParams.get("code");
  const errorParam = request.nextUrl.searchParams.get("error");
  const stateParam = request.nextUrl.searchParams.get("state");

  if (errorParam || !code) {
    return NextResponse.redirect(
      new URL(`/signin?error=${encodeURIComponent(errorParam || "oauth_denied")}`, origin)
    );
  }

  let nextPath = "/";
  if (stateParam) {
    try {
      const parsed = JSON.parse(
        Buffer.from(stateParam, "base64url").toString("utf8")
      ) as { next?: string };
      if (parsed.next && parsed.next.startsWith("/")) {
        nextPath = parsed.next;
      }
    } catch {
      // Ignore malformed state
    }
  }

  const { clientId, clientSecret, redirectUri } = getGoogleOAuthConfig(origin);
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/signin?error=google_not_configured", origin)
    );
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      error?: string;
    };

    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(
        new URL("/signin?error=token_exchange_failed", origin)
      );
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const profile = (await userRes.json()) as {
      id?: string;
      email?: string;
      name?: string;
      picture?: string;
    };

    if (!userRes.ok || !profile.email) {
      return NextResponse.redirect(
        new URL("/signin?error=userinfo_failed", origin)
      );
    }

    const role = isAdminEmail(profile.email) ? "admin" : "customer";
    const userRecord = {
      id: profile.id || profile.email,
      email: profile.email,
      name: profile.name || profile.email.split("@")[0],
      role: role as "admin" | "customer",
      provider: "google" as const,
      avatar: profile.picture,
    };
    await upsertUser(userRecord);
    const sessionToken = signSessionToken(userRecord);

    const destination =
      nextPath === "/" && role === "admin" ? "/admin" : nextPath;

    const response = NextResponse.redirect(new URL(destination, origin));
    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.redirect(
      new URL("/signin?error=oauth_exception", origin)
    );
  }
}
