"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  fadeUp,
  slideInLeft,
  slideInRight,
  staggerContainer,
  viewportSettings,
} from "@/lib/animations";

const testimonials = [
  {
    quote:
      "Suites has transformed how our firm handles case management. The AI summaries alone save us 15+ hours per week on document review.",
    name: "Sarah Mitchell",
    title: "Managing Partner, Mitchell & Associates",
    rating: 5,
    animation: slideInLeft,
  },
  {
    quote:
      "The hearing scheduling and calendar sync features are game-changers. We never miss a deadline anymore, and our clients love the transparency.",
    name: "James Rodriguez",
    title: "Senior Attorney, Rodriguez Law Group",
    rating: 5,
    animation: slideInRight,
  },
  {
    quote:
      "Moving from spreadsheets to Suites was the best decision we made this year. The analytics dashboard gives us insights we never had before.",
    name: "Emily Chen",
    title: "Legal Operations Manager, Chen & Partners",
    rating: 5,
    animation: slideInLeft,
  },
];

export default function TestimonialsSection() {
  return (
    <section className="py-24 lg:py-32 bg-slate-50/50">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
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
            Testimonials
          </motion.span>
          <motion.h2
            variants={fadeUp}
            className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
          >
            What legal professionals say
          </motion.h2>
        </motion.div>

        {/* Testimonial Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <motion.div
              key={item.name}
              variants={item.animation}
              initial="hidden"
              whileInView="visible"
              viewport={viewportSettings}
            >
              <Card className="bg-white border-slate-100 hover:border-slate-200 hover:shadow-lg transition-all duration-500 rounded-2xl h-full">
                <CardContent className="p-7 flex flex-col h-full">
                  {/* Stars */}
                  <div className="flex items-center gap-1 mb-5">
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed flex-1">
                    &ldquo;{item.quote}&rdquo;
                  </p>

                  {/* Author */}
                  <div className="mt-6 pt-5 border-t border-slate-100 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-md shadow-teal-500/20">
                      <span className="text-sm font-bold text-white">
                        {item.name.split(" ").map((n) => n[0]).join("")}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-400">{item.title}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
