import React from "react";
import CasesListView from "@/features/cases/views/cases-list-view";

export const metadata = {
  title: "Cases Portfolio - Suites Management System",
  description: "Manage legal lawsuit records, briefs, and client allocations",
};

export default function CasesPage() {
  return <CasesListView />;
}
