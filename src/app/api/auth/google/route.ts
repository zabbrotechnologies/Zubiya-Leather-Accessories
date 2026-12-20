import { NextRequest, NextResponse } from "next/server";
import { getGoogleOAuthConfig } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const nextPath = request.nextUrl.searchParams.get("next") || "/";
  const { clientId, redirectUri } = getGoogleOAuthConfig(origin);

  if (!clientId) {
    return NextResponse.redirect(
      new URL("/signin?error=google_not_configured", origin)
    );
  }

  const state = Buffer.from(JSON.stringify({ next: nextPath }), "utf8").toString(
    "base64url"
  );

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("access_type", "online");
  authUrl.searchParams.set("prompt", "select_account");
  authUrl.searchParams.set("state", state);

  return NextResponse.redirect(authUrl);
}
