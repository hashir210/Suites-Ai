"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function ForgotPasswordView() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address.");
      return;
    }

    setIsLoading(true);

    // Simulate link dispatch
    setTimeout(() => {
      setIsLoading(false);
      setIsSent(true);
      toast.success("Recovery link sent! Please check your inbox.");
    }, 1500);
  };

  return (
    <div className="flex flex-col gap-6">
      {!isSent ? (
        <>
          <div className="flex flex-col gap-2 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Forgot Password?
            </h1>
            <p className="text-sm text-slate-500">
              No worries! Enter your email below and we will send you a link to reset your password.
            </p>
          </div>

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
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-6 rounded-xl transition-all shadow-md shadow-teal-600/10 active:scale-[0.98]"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin text-white" />
                  Sending Link...
                </>
              ) : (
                "Send Reset Link"
              )}
            </Button>
          </form>
        </>
      ) : (
        <div className="flex flex-col items-center gap-4 text-center py-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-teal-50 text-teal-600 mb-2">
            <CheckCircle className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Check Your Email
          </h1>
          <p className="text-sm text-slate-500">
            We have sent a password reset link to <strong className="text-slate-800">{email}</strong>.
          </p>
          <p className="text-xs text-slate-400">
            Didn&apos;t receive the email? Check your spam folder or try again.
          </p>
          <Button
            onClick={() => setIsSent(false)}
            variant="outline"
            className="mt-2 border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl"
          >
            Resend Email
          </Button>
        </div>
      )}

      <div className="text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm text-teal-600 hover:text-teal-750 font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
