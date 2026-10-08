import { NextResponse } from "next/server";
import { getMongoDiagnostics } from "../../../../lib/mongodb";
import { isRequestAdminAuthenticated } from "../../../../lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isRequestAdminAuthenticated(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const diag = await getMongoDiagnostics();
  return NextResponse.json(diag);
}

export async function POST(request: Request) {
  if (!isRequestAdminAuthenticated(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const diag = await getMongoDiagnostics();
  return NextResponse.json(diag);
}
