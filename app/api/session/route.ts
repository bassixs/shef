import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "shef-session";
const FALLBACK_PASSWORD = "shef2026";

async function sessionToken(password: string) {
  const bytes = new TextEncoder().encode(`shef-report:${password}:2026`);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function configuredPassword() {
  return process.env.DASHBOARD_PASSWORD || FALLBACK_PASSWORD;
}

export async function GET(request: NextRequest) {
  const expected = await sessionToken(configuredPassword());
  const authenticated = request.cookies.get(COOKIE_NAME)?.value === expected;
  return NextResponse.json({ authenticated });
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { password?: string } | null;
  const password = configuredPassword();
  if (!body?.password || body.password !== password) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(COOKIE_NAME, await sessionToken(password), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(COOKIE_NAME, "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}
