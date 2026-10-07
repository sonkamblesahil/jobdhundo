import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, createSessionToken, getAdminCredentials } from "../../../../../lib/auth";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();
    const config = getAdminCredentials();

    if (!username || !password) {
      return NextResponse.json({ error: "Username and password are required." }, { status: 400 });
    }

    if (username.trim() !== config.username || password !== config.password) {
      return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
    }

    const token = createSessionToken(config.username);
    const response = NextResponse.json({ success: true, username: config.username });

    response.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return response;
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message || "Login failed." }, { status: 500 });
  }
}
