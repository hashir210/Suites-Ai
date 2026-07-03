import React from "react";
import ForgotPasswordView from "@/features/auth/views/forgot-password-view";

export const metadata = {
  title: "Forgot Password - Suites Management System",
  description: "Recover access to your Suites account",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordView />;
}
