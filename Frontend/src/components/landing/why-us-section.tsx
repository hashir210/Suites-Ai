"use client";

import { motion } from "framer-motion";
import { ArrowLeftRight, Shield } from "lucide-react";
import {
  fadeUp,
  scaleIn,
  staggerContainer,
  viewportSettings,
} from "@/lib/animations";

export default function WhyUsSection() {
  return (
    <section id="why-us" className="py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportSettings}
          className="text-center mb-16"
        >
          <motion.span
            variants={fadeUp}
            className="text-xs font-semibold uppercase tracking-widest text-teal-600"
          >
            Why Us
          </motion.span>
          <motion.h2
            variants={fadeUp}
            className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
          >
            Why they prefer Suites
          </motion.h2>
        </motion.div>

        {/* Bento Grid */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportSettings}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {/* Big stat card */}
          <motion.div
            variants={scaleIn}
            className="bg-slate-50 rounded-2xl p-8 lg:p-10 border border-slate-100 hover:border-slate-200 transition-all duration-500 group"
          >
            <span className="text-6xl lg:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-teal-600 to-teal-400">
              5k+
            </span>
            <p className="mt-4 text-lg font-semibold text-slate-900">
              Cases Managed
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Law firms across 30+ countries trust Suites for their case management needs.
            </p>
          </motion.div>

          {/* Instant Access Card */}
          <motion.div
            variants={scaleIn}
            className="bg-slate-50 rounded-2xl p-8 lg:p-10 border border-slate-100 hover:border-slate-200 transition-all duration-500 flex flex-col justify-between"
          >
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                Instant Access to Documents
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Retrieve any document at any time from our secure cloud storage.
              </p>
            </div>
            <div className="mt-8 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-teal-600 flex items-center justify-center shadow-lg shadow-teal-600/20">
                <ArrowLeftRight className="h-5 w-5 text-white" />
              </div>
              <div className="h-px flex-1 bg-slate-200" />
              <div className="h-12 w-12 rounded-xl bg-slate-800 flex items-center justify-center shadow-lg shadow-slate-800/20">
                <Shield className="h-5 w-5 text-white" />
              </div>
            </div>
          </motion.div>

          {/* Analytics Card */}
          <motion.div
            variants={scaleIn}
            className="bg-slate-50 rounded-2xl p-8 lg:p-10 border border-slate-100 hover:border-slate-200 transition-all duration-500 md:col-span-2 lg:col-span-1"
          >
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                99.9% Uptime
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Enterprise-grade reliability with redundant backups and 24/7 monitoring.
              </p>
            </div>

            {/* Mock Chart */}
            <div className="mt-8 bg-white rounded-xl p-4 border border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-slate-500">Summary</p>
                <p className="text-xs text-slate-400">6 Months ↓</p>
              </div>
              <p className="text-2xl font-bold text-slate-900 mb-4">$1,876,580</p>
              <svg
                className="w-full h-16"
                viewBox="0 0 300 60"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="chartGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#14B8A6" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,55 Q30,50 60,45 T120,35 T180,25 T240,15 T300,5"
                  fill="none"
                  stroke="#14B8A6"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M0,55 Q30,50 60,45 T120,35 T180,25 T240,15 T300,5 L300,60 L0,60 Z"
                  fill="url(#chartGrad)"
                />
              </svg>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
