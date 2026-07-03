"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Mail, Lock, User, Check, X } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/auth-context";

// --- Password policy (mirrors backend) ---
const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { label: "One lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { label: "One digit", test: (v: string) => /\d/.test(v) },
  {
    label: "One special character",
    test: (v: string) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(v),
  },
];

function getStrength(password: string) {
  const passed = PASSWORD_RULES.filter((r) => r.test(password)).length;
  if (passed <= 1) return { level: 0, label: "Too weak", color: "bg-red-500" };
  if (passed <= 2) return { level: 1, label: "Weak", color: "bg-orange-500" };
  if (passed <= 3) return { level: 2, label: "Fair", color: "bg-yellow-500" };
  if (passed <= 4) return { level: 3, label: "Good", color: "bg-teal-400" };
  return { level: 4, label: "Strong", color: "bg-teal-600" };
}

// Only CLIENT and LAWYER are self-registerable
const SELF_REGISTER_ROLES = [
  { id: "lawyer", label: "Lawyer" },
  { id: "client", label: "Client" },
];

export default function RegisterView() {
  const router = useRouter();
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("client");
  const [isLoading, setIsLoading] = useState(false);
  const [showRules, setShowRules] = useState(false);

  const strength = useMemo(() => getStrength(password), [password]);
  const allRulesPassed = PASSWORD_RULES.every((r) => r.test(password));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password || !confirmPassword) {
      toast.error("Please fill in all fields.");
      return;
    }

    if (!allRulesPassed) {
      toast.error("Password does not meet the security requirements.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      await register(fullName, email, password, role);
    } catch (err) {
      // Handled in context
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Create Account
        </h1>
        <p className="text-sm text-slate-500">
          Sign up to manage your legal cases and documents
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Full Name Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Full Name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type="text"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="pl-10 bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 rounded-xl placeholder:text-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
              disabled={isLoading}
              minLength={2}
              maxLength={100}
            />
          </div>
        </div>

        {/* Email Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 rounded-xl placeholder:text-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Role Selection — only CLIENT and LAWYER */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Your Role
          </label>
          <div className="grid grid-cols-2 gap-2">
            {SELF_REGISTER_ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRole(r.id)}
                className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all ${
                  role === r.id
                    ? "bg-teal-50 border-teal-500 text-teal-700 shadow-sm"
                    : "bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-800"
                }`}
                disabled={isLoading}
              >
                {r.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-400">
            Need an Admin or Judge account? Contact your system administrator.
          </p>
        </div>

        {/* Password Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setShowRules(true)}
              className="pl-10 bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 rounded-xl placeholder:text-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
              disabled={isLoading}
            />
          </div>

          {/* Password Strength Indicator */}
          {password.length > 0 && (
            <div className="space-y-2 pt-1">
              {/* Strength Bar */}
              <div className="flex items-center gap-2">
                <div className="flex-1 flex gap-1">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                        i <= strength.level
                          ? strength.color
                          : "bg-slate-200"
                      }`}
                    />
                  ))}
                </div>
                <span
                  className={`text-[11px] font-semibold min-w-[60px] text-right ${
                    strength.level <= 1
                      ? "text-red-500"
                      : strength.level <= 2
                      ? "text-yellow-600"
                      : "text-teal-600"
                  }`}
                >
                  {strength.label}
                </span>
              </div>

              {/* Requirements Checklist */}
              {showRules && (
                <div className="space-y-1">
                  {PASSWORD_RULES.map((rule, idx) => {
                    const passed = rule.test(password);
                    return (
                      <div
                        key={idx}
                        className={`flex items-center gap-1.5 text-[11px] transition-colors ${
                          passed ? "text-teal-600" : "text-slate-400"
                        }`}
                      >
                        {passed ? (
                          <Check className="w-3 h-3 shrink-0" />
                        ) : (
                          <X className="w-3 h-3 shrink-0" />
                        )}
                        <span>{rule.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Confirm Password Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Confirm Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="pl-10 bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 rounded-xl placeholder:text-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
              disabled={isLoading}
            />
          </div>
          {confirmPassword.length > 0 && password !== confirmPassword && (
            <p className="text-[11px] text-red-500 flex items-center gap-1">
              <X className="w-3 h-3" /> Passwords do not match
            </p>
          )}
          {confirmPassword.length > 0 && password === confirmPassword && (
            <p className="text-[11px] text-teal-600 flex items-center gap-1">
              <Check className="w-3 h-3" /> Passwords match
            </p>
          )}
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-6 rounded-xl transition-all shadow-md shadow-teal-600/10 active:scale-[0.98]"
          disabled={isLoading || !allRulesPassed || password !== confirmPassword}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-white" />
              Registering...
            </>
          ) : (
            "Create Account"
          )}
        </Button>
      </form>

      <div className="text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-teal-600 hover:text-teal-750 font-semibold transition-colors"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}
