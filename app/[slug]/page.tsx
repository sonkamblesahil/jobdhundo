import { redirect } from "next/navigation";

export default async function LegacyJobSlug({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/jobs/${slug}`);
}
