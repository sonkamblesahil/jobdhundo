import { NextResponse } from "next/server";
import { getAllJobs, createJob } from "../../../lib/jobs-store";
import { isRequestAdminAuthenticated } from "../../../lib/auth";

export async function GET(request: Request) {
  try {
    const jobs = await getAllJobs();
    const isAdmin = isRequestAdminAuthenticated(request);
    
    // Non-admin public visitors only see Published jobs
    const filtered = isAdmin ? jobs : jobs.filter((j) => j.status === "Published");
    return NextResponse.json({ jobs: filtered });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message || "Could not load jobs." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isRequestAdminAuthenticated(request)) {
    return NextResponse.json({ error: "Unauthorized. Admin session required." }, { status: 401 });
  }

  try {
    const payload = await request.json();
    const { title, company, category, location } = payload;
    if (!title?.trim() || !company?.trim() || !category?.trim() || !location?.trim()) {
      return NextResponse.json({ error: "Title, company, category, and location are required." }, { status: 400 });
    }

    const created = await createJob(payload);
    return NextResponse.json({ job: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message || "Could not create job." }, { status: 500 });
  }
}
