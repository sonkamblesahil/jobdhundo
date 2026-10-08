import crypto from "crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "jobcode_admin_session";
const SECRET_KEY = process.env.ADMIN_SECRET_KEY || "jobcode-super-secret-admin-session-salt-2026";

export function getAdminCredentials() {
  return {
    username: process.env.ADMIN_USERNAME || "sahilsonkamble17",
    password: process.env.ADMIN_PASSWORD || "sahilsonkamble170803",
  };
}

export function createSessionToken(username: string): string {
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const payload = `${username}:${expiresAt}`;
  const hmac = crypto.createHmac("sha256", SECRET_KEY).update(payload).digest("hex");
  return Buffer.from(`${payload}:${hmac}`).toString("base64url");
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const [username, expiresAtStr, receivedHmac] = decoded.split(":");
    if (!username || !expiresAtStr || !receivedHmac) return false;

    const expiresAt = parseInt(expiresAtStr, 10);
    if (isNaN(expiresAt) || Date.now() > expiresAt) return false;

    const expectedPayload = `${username}:${expiresAtStr}`;
    const expectedHmac = crypto.createHmac("sha256", SECRET_KEY).update(expectedPayload).digest("hex");

    return crypto.timingSafeEqual(Buffer.from(receivedHmac), Buffer.from(expectedHmac));
  } catch {
    return false;
  }
}

export async function isServerAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function isRequestAdminAuthenticated(req: NextRequest | Request): boolean {
  if ("cookies" in req && typeof req.cookies?.get === "function") {
    const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
    return verifySessionToken(token);
  }
  // Try parsing from headers
  const cookieHeader = req.headers.get("cookie");
  if (!cookieHeader) return false;
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${ADMIN_COOKIE_NAME}=([^;]+)`));
  return verifySessionToken(match ? match[1] : null);
}
