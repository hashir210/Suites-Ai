"use client";

import { motion } from "framer-motion";
import { FileText, Briefcase, CalendarDays } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { fadeUp, staggerContainer, viewportSettings } from "@/lib/animations";

const features = [
  {
    icon: FileText,
    title: "AI Document Summaries",
    description:
      "Automatically generate concise summaries of legal documents, contracts, and case files using advanced AI analysis.",
  },
  {
    icon: Briefcase,
    title: "Smart Case Tracking",
    description:
      "Track every case from intake to resolution with real-time status updates, deadline alerts, and team collaboration.",
  },
  {
    icon: CalendarDays,
    title: "Hearing Scheduling",
    description:
      "Schedule hearings, manage court dates, and sync calendars seamlessly across your entire legal team.",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="py-24 lg:py-32 bg-slate-50/50">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportSettings}
          className="max-w-2xl"
        >
          <motion.span
            variants={fadeUp}
            className="text-xs font-semibold uppercase tracking-widest text-teal-600"
          >
            Platform Features
          </motion.span>
          <motion.h2
            variants={fadeUp}
            className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight"
          >
            Everything you need to
            <br />
            manage cases efficiently.
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mt-4 text-lg text-slate-500 max-w-lg"
          >
            Design a legal operating system that works for your practice and
            streamlined case management.
          </motion.p>
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportSettings}
          className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature) => (
            <motion.div key={feature.title} variants={fadeUp}>
              <Card className="group border-slate-100 bg-white hover:border-teal-100 hover:shadow-lg hover:shadow-teal-50 transition-all duration-500 h-full rounded-2xl">
                <CardContent className="p-8">
                  <div className="h-14 w-14 rounded-2xl bg-slate-50 group-hover:bg-teal-50 flex items-center justify-center transition-colors duration-500 border border-slate-100 group-hover:border-teal-100">
                    <feature.icon className="h-6 w-6 text-slate-400 group-hover:text-teal-600 transition-colors duration-500" />
                  </div>
                  <h3 className="mt-6 text-lg font-semibold text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
