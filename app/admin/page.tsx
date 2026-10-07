import { redirect } from "next/navigation";
import { isServerAdminAuthenticated } from "../../lib/auth";
import AdminDashboard from "../components/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isServerAdminAuthenticated();
  if (!authenticated) {
    redirect("/admin/login");
  }

  return <AdminDashboard />;
}
