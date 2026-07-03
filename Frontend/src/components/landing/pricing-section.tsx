"use client";

import { motion } from "framer-motion";
import { Check, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { fadeUp, staggerContainer, viewportSettings } from "@/lib/animations";

const stats = [
  { value: "24%", label: "Efficiency Boost" },
  { value: "180K", label: "Documents Processed" },
  { value: "10+", label: "Months of Runway" },
];

const plans = [
  {
    name: "Starter",
    price: "$29",
    period: "/month",
    description: "Perfect for solo practitioners and small teams getting started.",
    features: [
      "Up to 50 active cases",
      "AI document summaries",
      "Basic case tracking",
      "5GB secure storage",
      "Email support",
    ],
    highlighted: false,
  },
  {
    name: "Professional",
    price: "$79",
    period: "/month",
    description: "For growing firms that need advanced features and collaboration.",
    features: [
      "Unlimited active cases",
      "Advanced AI analysis & risk flags",
      "Full hearing management",
      "50GB secure storage",
      "Analytics dashboard",
      "Priority support & API access",
    ],
    highlighted: true,
  },
];

export default function PricingSection() {
  return (
    <section id="pricing" className="py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportSettings}
          className="text-center mb-12"
        >
          <motion.span
            variants={fadeUp}
            className="text-xs font-semibold uppercase tracking-widest text-teal-600"
          >
            Pricing
          </motion.span>
          <motion.h2
            variants={fadeUp}
            className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
          >
            Trusted by innovative firms
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mt-4 text-lg text-slate-500 max-w-lg mx-auto"
          >
            Hundreds of firms of all sizes have made big improvements with us.
          </motion.p>
        </motion.div>

        {/* Stats Row */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportSettings}
          className="flex flex-wrap justify-center gap-12 lg:gap-20 mb-16"
        >
          {stats.map((stat) => (
            <motion.div key={stat.label} variants={fadeUp} className="text-center">
              <p className="text-4xl lg:text-5xl font-bold text-slate-900">
                {stat.value}
              </p>
              <p className="mt-2 text-sm text-slate-500 font-medium">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Plan label */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={viewportSettings}
          className="text-center text-xs font-semibold uppercase tracking-widest text-slate-400 mb-8"
        >
          Choose Plan:
        </motion.p>

        {/* Plan Cards */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportSettings}
          className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto"
        >
          {plans.map((plan) => (
            <motion.div
              key={plan.name}
              variants={fadeUp}
              whileHover={{ y: -8, transition: { duration: 0.3 } }}
            >
              <Card
                className={`rounded-2xl h-full overflow-hidden ${
                  plan.highlighted
                    ? "bg-gradient-to-br from-teal-600 via-teal-600 to-teal-700 text-white border-0 shadow-2xl shadow-teal-600/20"
                    : "bg-white border-slate-200 hover:border-slate-300"
                } transition-all duration-500`}
              >
                <CardContent className="p-8 flex flex-col h-full">
                  <h3
                    className={`text-2xl font-bold ${
                      plan.highlighted ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {plan.name}
                  </h3>
                  <p
                    className={`mt-2 text-sm ${
                      plan.highlighted ? "text-teal-100" : "text-slate-500"
                    }`}
                  >
                    {plan.description}
                  </p>

                  <div className="mt-6 flex items-baseline gap-1">
                    <span
                      className={`text-4xl font-bold ${
                        plan.highlighted ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {plan.price}
                    </span>
                    <span
                      className={`text-sm ${
                        plan.highlighted ? "text-teal-200" : "text-slate-400"
                      }`}
                    >
                      {plan.period}
                    </span>
                  </div>

                  <ul className="mt-8 space-y-3 flex-1">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <div
                          className={`mt-0.5 h-5 w-5 rounded-full flex items-center justify-center shrink-0 ${
                            plan.highlighted ? "bg-white/20" : "bg-teal-50"
                          }`}
                        >
                          <Check
                            className={`h-3 w-3 ${
                              plan.highlighted ? "text-white" : "text-teal-600"
                            }`}
                          />
                        </div>
                        <span
                          className={`text-sm ${
                            plan.highlighted ? "text-teal-50" : "text-slate-600"
                          }`}
                        >
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    className={`mt-8 w-full rounded-xl py-5 font-medium transition-all duration-300 ${
                      plan.highlighted
                        ? "bg-white text-teal-700 hover:bg-teal-50 shadow-lg shadow-white/10"
                        : "bg-slate-900 text-white hover:bg-slate-800"
                    }`}
                  >
                    Get Started
                    <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
