import { NextResponse } from "next/server";
import { isRequestAdminAuthenticated, getAdminCredentials } from "../../../../../lib/auth";

export async function GET(request: Request) {
  const authenticated = isRequestAdminAuthenticated(request);
  const credentials = getAdminCredentials();
  return NextResponse.json({
    authenticated,
    username: authenticated ? credentials.username : null,
  });
}
