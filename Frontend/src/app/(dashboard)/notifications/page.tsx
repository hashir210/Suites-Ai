import React from "react";
import NotificationsView from "@/features/notifications/views/notifications-view";

export const metadata = {
  title: "Notifications - Suites Management System",
  description: "Review case updates, upcoming trial schedules, and legal AI alerts",
};

export default function NotificationsPage() {
  return <NotificationsView />;
}
