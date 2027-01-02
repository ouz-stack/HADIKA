import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Administration",
    template: "%s | Admin HADIKA",
  },
  robots: { index: false, follow: false },
};

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { admin } = await requireAdminPage();

  return (
    <AdminShell adminName={admin.full_name} adminEmail={admin.email}>
      {children}
    </AdminShell>
  );
}
