"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Mail, Lock, Eye, EyeOff, ShieldAlert, Clock } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/auth-context";

export default function LoginView() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Lockout state
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  // Countdown timer for lockout
  useEffect(() => {
    if (!isLocked || lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          setIsLocked(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isLocked, lockoutSeconds]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields.");
      return;
    }

    if (isLocked) {
      toast.error("Account is temporarily locked. Please wait.");
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      // Check if it's a lockout response (429)
      const msg = err?.message || "";
      if (msg.includes("locked") || msg.includes("Too many")) {
        setIsLocked(true);
        // Extract retry-after from the message or default to 15 min
        const minuteMatch = msg.match(/(\d+)\s*minute/);
        const secondMatch = msg.match(/(\d+)\s*second/);
        if (minuteMatch) {
          setLockoutSeconds(parseInt(minuteMatch[1]) * 60);
        } else if (secondMatch) {
          setLockoutSeconds(parseInt(secondMatch[1]));
        } else {
          setLockoutSeconds(15 * 60);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Sign In
        </h1>
        <p className="text-sm text-slate-500">
          Enter your email and password to access your dashboard
        </p>
      </div>

      {/* Lockout Warning Banner */}
      {isLocked && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-100">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-red-100 text-red-500 shrink-0">
            <ShieldAlert className="w-4.5 h-4.5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-red-800">
              Account Temporarily Locked
            </p>
            <p className="text-xs text-red-600 mt-0.5">
              Too many failed login attempts. Please try again in{" "}
              <span className="font-bold inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatTime(lockoutSeconds)}
              </span>
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
              disabled={isLoading || isLocked}
            />
          </div>
        </div>

        {/* Password Input */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs text-teal-600 hover:text-teal-700 font-medium transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 pr-10 bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 rounded-xl placeholder:text-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
              disabled={isLoading || isLocked}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
              disabled={isLoading || isLocked}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Remember Me */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="remember-me"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 rounded border-slate-350 bg-slate-50 text-teal-600 focus:ring-teal-500/25 focus:ring-2 accent-teal-600 cursor-pointer"
            disabled={isLoading || isLocked}
          />
          <label
            htmlFor="remember-me"
            className="text-sm text-slate-500 select-none cursor-pointer"
          >
            Remember me
          </label>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-6 rounded-xl transition-all shadow-md shadow-teal-600/10 active:scale-[0.98] disabled:opacity-60"
          disabled={isLoading || isLocked}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-white" />
              Signing In...
            </>
          ) : isLocked ? (
            <>
              <Clock className="mr-2 h-4 w-4" />
              Locked — {formatTime(lockoutSeconds)}
            </>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <div className="text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="text-teal-600 hover:text-teal-750 font-semibold transition-colors"
        >
          Create one now
        </Link>
      </div>
    </div>
  );
}
