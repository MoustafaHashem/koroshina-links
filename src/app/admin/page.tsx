import { verifyAdminSession } from "@/lib/auth";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await verifyAdminSession();
  return <AdminDashboardClient initialAuthenticated={Boolean(session)} />;
}
