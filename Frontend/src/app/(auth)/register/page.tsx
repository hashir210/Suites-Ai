import React from "react";
import RegisterView from "@/features/auth/views/register-view";

export const metadata = {
  title: "Create Account - Suites Management System",
  description: "Create your account to start managing legal cases",
};

export default function RegisterPage() {
  return <RegisterView />;
}
