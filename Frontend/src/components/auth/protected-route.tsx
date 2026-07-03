"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth-context";
import { Loader2, ShieldAlert } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

/**
 * Auth guard wrapper for protected pages.
 *
 * - Redirects unauthenticated users to /login
 * - Shows a loading spinner while auth state is being determined
 * - Optionally restricts access to specific roles
 */
export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  // Safely trigger redirect inside useEffect to avoid render-phase router transitions
  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  // Still determining auth state → show loading
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-black">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-[3px] border-slate-200 dark:border-zinc-800" />
            <div className="absolute inset-0 w-12 h-12 rounded-full border-[3px] border-teal-500 border-t-transparent animate-spin" />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium animate-pulse">
            Verifying session…
          </p>
        </div>
      </div>
    );
  }

  // Not authenticated → show redirect screen
  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-black">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-teal-500" />
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Redirecting to sign in…
          </p>
        </div>
      </div>
    );
  }

  // Role check (if allowedRoles is specified)
  if (allowedRoles && user) {
    const userRole = user.role.toUpperCase();
    const allowed = allowedRoles.map((r) => r.toUpperCase());
    if (!allowed.includes(userRole)) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-black">
          <div className="flex flex-col items-center gap-4 text-center max-w-sm">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-500/10 text-red-500">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Access Denied
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              You don&apos;t have permission to access this page. Contact your
              administrator if you believe this is an error.
            </p>
            <button
              onClick={() => router.push("/dashboard")}
              className="mt-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
}
