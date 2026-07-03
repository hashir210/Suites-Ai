import React from "react";
import Link from "next/link";
import { ArrowLeft, Brain, Shield, Award } from "lucide-react";

export const metadata = {
  title: "About Us - Suites Legal AI",
  description: "Learn more about the vision behind Suites AI-powered legal case management systems",
};

export default function AboutPage() {
  const cards = [
    {
      title: "Secure by Design",
      desc: "All client documents are scanned and encrypted using state of the art AES-256 protocols.",
      icon: Shield,
    },
    {
      title: "Algorithmic Insights",
      desc: "Our machine learning frameworks extract contract clauses and highlight risk contradictions.",
      icon: Brain,
    },
    {
      title: "Workflow Excellence",
      desc: "Streamlining lawsuit dockets, case briefs, and schedule calendars for modern law firms.",
      icon: Award,
    },
  ];

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center py-16 px-4 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-teal-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-4xl w-full text-center space-y-12 relative z-10">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Empowering Attorneys with Artificial Intelligence
          </h1>
          <p className="text-slate-400 text-sm max-w-lg mx-auto">
            Suites was built to solve administrative bottlenecks in lawsuit management, allowing legal counsel to focus on litigation strategy.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {cards.map((card, idx) => (
            <div
              key={idx}
              className="p-6 border border-slate-800 bg-slate-900/20 backdrop-blur-sm rounded-2xl text-left space-y-4 hover:border-slate-700 transition-all"
            >
              <div className="p-2.5 w-fit rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
                <card.icon className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-white">{card.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
