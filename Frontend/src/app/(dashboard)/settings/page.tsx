import React from "react";
import SettingsView from "@/features/settings/views/settings-view";

export const metadata = {
  title: "Settings - Suites Management System",
  description: "Customize your user profile details, notification schedules, and account security credentials",
};

export default function SettingsPage() {
  return <SettingsView />;
}
