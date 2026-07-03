import React from "react";
import LoginView from "@/features/auth/views/login-view";

export const metadata = {
  title: "Sign In - Suites Management System",
  description: "Sign in to manage your legal cases and documents",
};

export default function LoginPage() {
  return <LoginView />;
}
