import React from "react";
import DocumentsListView from "@/features/documents/views/documents-list-view";

export const metadata = {
  title: "Documents Library - Suites Management System",
  description: "Secure legal documents repository and AI-assisted analysis tool",
};

export default function DocumentsPage() {
  return <DocumentsListView />;
}
