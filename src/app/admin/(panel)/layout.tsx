import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminPage } from "@/lib/auth";
import { getCommentStatusCounts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await requireAdminPage();
  const counts = getCommentStatusCounts();

  return (
    <AdminShell admin={admin} pendingComments={counts.pending}>
      {children}
    </AdminShell>
  );
}
