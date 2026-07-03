"use client";

import { motion } from "framer-motion";
import {
  FolderPlus,
  Upload,
  BrainCircuit,
  CalendarCheck,
} from "lucide-react";
import { fadeUp, staggerContainer, viewportSettings } from "@/lib/animations";

const steps = [
  {
    number: "1",
    icon: FolderPlus,
    title: "Create Case",
    description:
      "Sign up to Suites and set up your first case from the dashboard with a few clicks.",
  },
  {
    number: "2",
    icon: Upload,
    title: "Upload Documents",
    description:
      "Drag and drop your legal documents — contracts, briefs, evidence files — into the secure vault.",
  },
  {
    number: "3",
    icon: BrainCircuit,
    title: "AI Analysis",
    description:
      "Our AI processes your documents instantly, generating summaries, key points, and risk flags.",
  },
  {
    number: "4",
    icon: CalendarCheck,
    title: "Schedule Hearings",
    description:
      "Set hearing dates, send calendar invites, and track deadlines all from one place.",
  },
];

export default function WorkflowSection() {
  return (
    <section
      id="workflow"
      className="py-24 lg:py-32 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden"
    >
      {/* Background accent */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-teal-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-teal-400/5 rounded-full blur-3xl" />

      <div className="mx-auto max-w-7xl px-6 lg:px-8 relative z-10">
        {/* Header */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportSettings}
          className="max-w-xl mb-16"
        >
          <motion.span
            variants={fadeUp}
            className="text-xs font-semibold uppercase tracking-widest text-teal-400"
          >
            How It Works
          </motion.span>
          <motion.h2
            variants={fadeUp}
            className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight"
          >
            From case creation to
            <br />
            courtroom-ready in minutes.
          </motion.h2>
        </motion.div>

        {/* Step Cards */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportSettings}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {steps.map((step) => (
            <motion.div
              key={step.number}
              variants={fadeUp}
              whileHover={{ y: -6, transition: { duration: 0.3 } }}
              className="relative bg-slate-800/50 backdrop-blur-sm rounded-2xl p-7 border border-slate-700/50 hover:border-teal-500/30 transition-colors duration-500 group"
            >
              {/* Faded Number */}
              <span className="text-7xl font-bold text-slate-700/30 absolute top-4 right-5 select-none group-hover:text-teal-500/20 transition-colors duration-500">
                {step.number}
              </span>

              <div className="relative z-10">
                <div className="h-12 w-12 rounded-xl bg-slate-700/50 group-hover:bg-teal-500/10 flex items-center justify-center mb-6 transition-colors duration-500 border border-slate-600/30 group-hover:border-teal-500/20">
                  <step.icon className="h-5 w-5 text-slate-400 group-hover:text-teal-400 transition-colors duration-500" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
