import React from "react";
import CaseDetailsView from "@/features/cases/views/case-details-view";

interface CaseDetailsPageProps {
  params: Promise<{
    caseId: string;
  }>;
}

export const metadata = {
  title: "Case Details - Suites Management System",
  description: "Detailed legal information, timeline, and document overview",
};

export default async function CaseDetailsPage({ params }: CaseDetailsPageProps) {
  const resolvedParams = await params;
  return <CaseDetailsView caseId={resolvedParams.caseId} />;
}
