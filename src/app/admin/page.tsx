import { cookies } from "next/headers";
import { AdminLogin } from "./AdminLogin";
import { AdminDashboard } from "./AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = cookies().get("pf_admin")?.value === "ok";
  if (!authed) return <AdminLogin />;
  return <AdminDashboard />;
}
