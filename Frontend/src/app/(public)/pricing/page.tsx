import React from "react";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Pricing Plans - Suites Legal AI",
  description: "Flexible, premium plans for boutique law firms and corporate legal departments",
};

export default function PricingPage() {
  const tiers = [
    {
      name: "Boutique",
      price: "$79",
      desc: "For solo practitioners and small partnerships.",
      features: [
        "Up to 15 active cases",
        "10 GB secure cloud storage",
        "Basic AI contract summaries",
        "Email & Chat support",
      ],
    },
    {
      name: "Professional",
      price: "$149",
      desc: "For growing litigation and corporate legal firms.",
      features: [
        "Unlimited active cases",
        "100 GB secure cloud storage",
        "Deep AI contradiction scans",
        "Dedicated account support",
        "Custom template generation",
      ],
      popular: true,
    },
  ];

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center py-16 px-4 relative">
      {/* Background radial highlight */}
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
            Flexible Plans for Modern Law Firms
          </h1>
          <p className="text-slate-400 text-sm max-w-lg mx-auto">
            Choose a plan that fits your case portfolio size. All plans include secure client access portals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          {tiers.map((tier, idx) => (
            <div
              key={idx}
              className={`p-8 border rounded-2xl bg-slate-900/20 backdrop-blur-sm flex flex-col justify-between text-left transition-all ${
                tier.popular ? "border-teal-500/40 ring-1 ring-teal-500/20 shadow-[0_0_30px_rgba(20,184,166,0.05)]" : "border-slate-800"
              }`}
            >
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold text-white">{tier.name}</h3>
                    {tier.popular && (
                      <span className="text-[10px] bg-teal-500/10 text-teal-400 border border-teal-500/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1 mt-3">
                    <span className="text-3xl font-extrabold text-white">{tier.price}</span>
                    <span className="text-xs text-slate-500 font-medium">/ month</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">{tier.desc}</p>
                </div>

                <ul className="space-y-3 border-t border-slate-900 pt-6">
                  {tier.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex gap-2.5 items-start text-xs text-slate-355">
                      <Check className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button className={`w-full font-bold text-xs h-11 rounded-xl mt-8 ${
                tier.popular
                  ? "bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-slate-950 shadow-[0_0_20px_rgba(20,184,166,0.15)]"
                  : "bg-slate-950 border border-slate-800 text-slate-200 hover:bg-slate-900"
              }`}>
                Start Free Trial
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
