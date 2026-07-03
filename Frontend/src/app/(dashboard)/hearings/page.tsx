import React from "react";
import HearingsListView from "@/features/hearings/views/hearings-list-view";

export const metadata = {
  title: "Hearings Docket - Suites Management System",
  description: "Track courtroom schedules, trials, and case filing deadlines",
};

export default function HearingsPage() {
  return <HearingsListView />;
}
