import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { createClient } from "@/lib/supabase/server";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: isAdmin, error } = await supabase.rpc("is_admin");

  if (error || isAdmin !== true) {
    await supabase.auth.signOut();
    redirect("/admin/login");
  }

  const requestHeaders = await headers();
  const adminPath = requestHeaders.get("x-admin-path") ?? "";
  const hideBottomTabs =
    adminPath === "/admin/vehicles/new" ||
    /^\/admin\/vehicles\/[^/]+\/edit$/.test(adminPath);

  return (
    <AdminShell email={user.email ?? "Signed in"} hideBottomTabs={hideBottomTabs}>
      {children}
    </AdminShell>
  );
}
