import React from "react";
import Link from "next/link";
import { ArrowLeft, Calendar as CalendarIcon } from "lucide-react";
import PageContainer from "@/components/layout/page-container";

export const metadata = {
  title: "Hearings Calendar - Suites Management System",
  description: "View legal docket schedule logs and timelines",
};

export default function HearingsCalendarPage() {
  return (
    <PageContainer
      title="Hearings Docket Calendar"
      description="View full litigation docket schedules, conferences, and filing dead dockets."
    >
      <div className="space-y-6">
        <Link
          href="/hearings"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Hearings Docket
        </Link>

        <div className="p-8 border border-slate-800 bg-slate-900/20 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center gap-3 text-center min-h-[300px]">
          <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-200">Interactive Calendar View</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Use this workspace tab to drill down into scheduled dates, sync with Outlook/Google, and schedule client calls.
            </p>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
