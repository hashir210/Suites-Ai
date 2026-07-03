import React from "react";
import AdminView from "@/features/admin/views/admin-view";

export const metadata = {
  title: "Admin Console - Suites Management System",
  description: "Administrative tools for staff registration, server oversight, and system security audits",
};

export default function AdminPage() {
  return <AdminView />;
}
