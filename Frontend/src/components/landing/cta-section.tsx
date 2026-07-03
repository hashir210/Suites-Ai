"use client";

import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fadeUp, scaleIn, staggerContainer, viewportSettings } from "@/lib/animations";

export default function CTASection() {
  return (
    <section className="py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          variants={scaleIn}
          initial="hidden"
          whileInView="visible"
          viewport={viewportSettings}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-8 py-16 sm:px-16 sm:py-20 lg:px-20"
        >
          {/* Background accents */}
          <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-teal-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/2 w-[200px] h-[200px] bg-teal-400/5 rounded-full blur-3xl" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={viewportSettings}
              className="max-w-lg"
            >
              <motion.span
                variants={fadeUp}
                className="text-xs font-semibold uppercase tracking-widest text-teal-400"
              >
                Try It Now
              </motion.span>
              <motion.h2
                variants={fadeUp}
                className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight"
              >
                Ready to transform your legal practice?
              </motion.h2>
              <motion.p
                variants={fadeUp}
                className="mt-4 text-base text-slate-400 leading-relaxed"
              >
                Streamline case management with AI-powered document analysis,
                smart scheduling, and powerful integrations.
              </motion.p>
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={viewportSettings}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Button className="bg-teal-600 hover:bg-teal-700 text-white rounded-full px-8 py-6 text-sm font-medium shadow-xl shadow-teal-600/20 hover:shadow-teal-600/30 transition-all duration-300">
                Get Started Now
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white rounded-full px-8 py-6 text-sm font-medium transition-all duration-300"
              >
                Learn More
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
