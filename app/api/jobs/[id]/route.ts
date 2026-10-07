import { NextResponse } from "next/server";
import { updateJob, deleteJob, getJobById } from "../../../../lib/jobs-store";
import { isRequestAdminAuthenticated } from "../../../../lib/auth";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const job = await getJobById(id);
    if (!job) return NextResponse.json({ error: "Job not found." }, { status: 404 });
    return NextResponse.json({ job });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message || "Could not fetch job." }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isRequestAdminAuthenticated(request)) {
    return NextResponse.json({ error: "Unauthorized. Admin session required." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const updates = await request.json();
    const updated = await updateJob(id, updates);
    if (!updated) {
      return NextResponse.json({ error: "Job not found or could not be updated." }, { status: 404 });
    }
    return NextResponse.json({ job: updated });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message || "Could not update job." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isRequestAdminAuthenticated(request)) {
    return NextResponse.json({ error: "Unauthorized. Admin session required." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const success = await deleteJob(id);
    if (!success) {
      return NextResponse.json({ error: "Job not found or could not be deleted." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message || "Could not delete job." }, { status: 500 });
  }
}
