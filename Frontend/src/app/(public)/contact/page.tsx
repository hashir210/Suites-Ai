import React from "react";
import Link from "next/link";
import { ArrowLeft, Mail, Phone, MapPin } from "lucide-react";

export const metadata = {
  title: "Contact Us - Suites Legal AI",
  description: "Get in touch with the Suites legal tech product support team",
};

export default function ContactPage() {
  const contacts = [
    {
      title: "Email Support",
      val: "support@suiteslegal.com",
      desc: "For general inquiries, account assistance, or sales requests.",
      icon: Mail,
    },
    {
      title: "Direct Phone",
      val: "+1 (555) 019-2834",
      desc: "Available Monday - Friday, 9:00 AM - 5:00 PM EST.",
      icon: Phone,
    },
    {
      title: "Global Headquarters",
      val: "One Redwood Way, California, USA",
      desc: "Suite 400, Redwood City, CA 94065.",
      icon: MapPin,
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
            Get in Touch with our Team
          </h1>
          <p className="text-slate-400 text-sm max-w-lg mx-auto">
            We are here to assist with workspace setup, API integration support, and custom enterprise deployments.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {contacts.map((card, idx) => (
            <div
              key={idx}
              className="p-6 border border-slate-800 bg-slate-900/20 backdrop-blur-sm rounded-2xl text-left space-y-4 hover:border-teal-500/20 transition-all"
            >
              <div className="p-2.5 w-fit rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
                <card.icon className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-white">{card.title}</h3>
                <p className="text-xs text-teal-400 font-semibold">{card.val}</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
