"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Play, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  fadeUp,
  staggerContainer,
  fadeIn,
  slideInRight,
  fastStaggerContainer,
} from "@/lib/animations";

const trustLogos = [
  "Baker McKenzie",
  "DLA Piper",
  "Clifford Chance",
  "Latham & Watkins",
];

export default function HeroSection() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [demoOpen, setDemoOpen] = useState(false);
  const [demoName, setDemoName] = useState("");
  const [demoEmail, setDemoEmail] = useState("");
  const [demoMessage, setDemoMessage] = useState("");
  const [isDemoSubmitting, setIsDemoSubmitting] = useState(false);

  const handleGetStarted = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email.");
      return;
    }
    setIsSubmitting(true);
    try {
      await apiRequest("/notifications/public/demo-request", {
        method: "POST",
        body: JSON.stringify({ email, source: "GET_STARTED" }),
        skipAuth: true,
      });
      toast.success("Thank you! We will reach out to you shortly.");
      setEmail("");
    } catch (err: any) {
      toast.error(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBookDemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoName || !demoEmail) {
      toast.error("Name and email are required.");
      return;
    }
    setIsDemoSubmitting(true);
    try {
      await apiRequest("/notifications/public/demo-request", {
        method: "POST",
        body: JSON.stringify({
          email: demoEmail,
          full_name: demoName,
          message: demoMessage,
          source: "BOOK_DEMO",
        }),
        skipAuth: true,
      });
      toast.success("Demo requested successfully! We'll contact you soon.");
      setDemoName("");
      setDemoEmail("");
      setDemoMessage("");
      setDemoOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsDemoSubmitting(false);
    }
  };

  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-teal-50/80 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-slate-50 to-transparent rounded-full blur-3xl" />
        {/* Subtle diagonal lines like Finpay */}
        <svg
          className="absolute top-1/4 right-0 w-[500px] h-[500px] opacity-[0.03]"
          viewBox="0 0 500 500"
        >
          <line x1="0" y1="0" x2="500" y2="500" stroke="currentColor" strokeWidth="1" />
          <line x1="100" y1="0" x2="500" y2="400" stroke="currentColor" strokeWidth="1" />
          <line x1="200" y1="0" x2="500" y2="300" stroke="currentColor" strokeWidth="1" />
          <line x1="0" y1="100" x2="400" y2="500" stroke="currentColor" strokeWidth="1" />
          <line x1="0" y1="200" x2="300" y2="500" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left Content */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="max-w-xl"
          >


            <motion.h1
              variants={fadeUp}
              className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.1] tracking-tight text-slate-900"
            >
              Manage Legal
              <br />
              Cases Smarter
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-teal-500">
                with AI.
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-6 text-lg text-slate-500 leading-relaxed max-w-md"
            >
              Streamline your legal workflow with AI-powered document analysis,
              case tracking, hearing scheduling, and secure document management.
            </motion.p>

            {/* CTA Row */}
            <motion.div
              variants={fadeUp}
              className="mt-8"
            >
              <form onSubmit={handleGetStarted} className="flex flex-col sm:flex-row gap-3">
                <div className="flex flex-1 max-w-sm items-center gap-2 p-1.5 rounded-full border border-slate-200 bg-white shadow-sm">
                  <Input
                    type="email"
                    required
                    placeholder="Your business email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="border-0 shadow-none focus-visible:ring-0 bg-transparent pl-4 text-sm placeholder:text-slate-400 text-slate-800"
                    disabled={isSubmitting}
                  />
                  <Button type="submit" disabled={isSubmitting} className="rounded-full bg-teal-600 hover:bg-teal-700 text-white px-6 shadow-md shadow-teal-600/20 hover:shadow-teal-600/30 transition-all duration-300 shrink-0">
                    {isSubmitting ? <Loader2 className="animate-spin h-4 w-4" /> : <>Get Started <ArrowRight className="ml-2 h-4 w-4" /></>}
                  </Button>
                </div>
              </form>
            </motion.div>

            <motion.div variants={fadeUp} className="mt-4">
              <Button
                variant="ghost"
                onClick={() => setDemoOpen(true)}
                className="text-slate-600 hover:text-slate-900 text-sm font-medium gap-2 px-0"
              >
                <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center">
                  <Play className="h-3.5 w-3.5 text-slate-700 fill-slate-700" />
                </div>
                Book a Demo
              </Button>
            </motion.div>

            {/* Trust Bar */}
            <motion.div
              variants={fadeUp}
              className="mt-12 pt-8 border-t border-slate-100"
            >
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-4">
                Trusted by leading firms
              </p>
              <motion.div
                variants={fastStaggerContainer}
                initial="hidden"
                animate="visible"
                className="flex items-center gap-8 flex-wrap"
              >
                {trustLogos.map((name) => (
                  <motion.span
                    key={name}
                    variants={fadeUp}
                    className="text-base font-bold text-slate-300 tracking-tight hover:text-slate-400 transition-colors duration-300 cursor-default"
                  >
                    {name}
                  </motion.span>
                ))}
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Right — Dashboard Preview */}
          <motion.div
            variants={slideInRight}
            initial="hidden"
            animate="visible"
            className="relative hidden lg:block"
          >
            {/* Main Card */}
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-2xl shadow-slate-200/60 border border-slate-100 p-6 max-w-sm mx-auto">
                <div className="flex items-center gap-3 mb-5">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center shadow-md shadow-teal-500/20">
                    <span className="text-white font-bold text-sm">S</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Smith & Associates
                    </p>
                    <p className="text-xs text-slate-400">
                      smith@lawfirm.com
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 mb-4">
                  <p className="text-xs text-slate-400 font-medium">
                    Active Cases
                  </p>
                  <p className="text-3xl font-bold text-slate-900 mt-1">
                    1,247
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Updated May 2026
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-teal-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-teal-50 flex items-center justify-center">
                        <div className="h-2 w-2 rounded-full bg-teal-500" />
                      </div>
                      <span className="text-sm font-medium text-slate-700">
                        AI Analysis
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-teal-600 bg-teal-50 px-2.5 py-1 rounded-full">
                      Active
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-slate-50 flex items-center justify-center">
                        <div className="h-2 w-2 rounded-full bg-slate-400" />
                      </div>
                      <span className="text-sm font-medium text-slate-700">
                        Document Storage
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-full">
                      Secure
                    </span>
                  </div>
                </div>
              </div>

              {/* Floating mini card — top right */}
              <motion.div
                initial={{ opacity: 0, y: 20, rotate: 3 }}
                animate={{ opacity: 1, y: 0, rotate: 3 }}
                transition={{ delay: 0.8, duration: 0.6 }}
                className="absolute -top-4 -right-4 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-4 shadow-xl shadow-slate-900/20 w-48"
              >
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                  Case Status
                </p>
                <p className="text-lg font-bold text-white mt-1">234 ****</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-teal-400 font-bold">
                    SUITES
                  </span>
                  <div className="flex gap-0.5">
                    <div className="h-3 w-3 rounded-full border-2 border-slate-400" />
                    <div className="h-3 w-3 rounded-full border-2 border-slate-400 -ml-1" />
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
      {/* Book a Demo Dialog */}
      <Dialog open={demoOpen} onOpenChange={setDemoOpen}>
        <DialogContent className="sm:max-w-[420px] bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-800 dark:text-slate-200 rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white">
              Book a Personalized Demo
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs">
              See how Suites can streamline your law firm or chamber's legal workflows.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleBookDemoSubmit} className="space-y-4 my-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Full Name *
              </label>
              <Input
                type="text"
                required
                placeholder="Jane Doe"
                value={demoName}
                onChange={(e) => setDemoName(e.target.value)}
                className="bg-slate-50 border-slate-205 focus:border-teal-500 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-400 focus-visible:ring-0"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Email Address *
              </label>
              <Input
                type="email"
                required
                placeholder="jane@lawfirm.com"
                value={demoEmail}
                onChange={(e) => setDemoEmail(e.target.value)}
                className="bg-slate-50 border-slate-205 focus:border-teal-500 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-400 focus-visible:ring-0"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Message / Notes (Optional)
              </label>
              <textarea
                placeholder="Let us know what practice areas or tools you are most interested in..."
                value={demoMessage}
                onChange={(e) => setDemoMessage(e.target.value)}
                rows={3}
                className="w-full bg-slate-50 border border-slate-205 focus:border-teal-500 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-white rounded-xl p-3 text-xs outline-none focus-visible:ring-0 text-slate-800"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDemoOpen(false)}
                className="border-slate-200 dark:border-zinc-900 text-slate-550 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-900 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isDemoSubmitting}
                className="bg-gradient-to-r from-teal-500 to-teal-600 text-white font-bold rounded-xl shadow-md hover:opacity-90"
              >
                {isDemoSubmitting ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
                Request Demo
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
