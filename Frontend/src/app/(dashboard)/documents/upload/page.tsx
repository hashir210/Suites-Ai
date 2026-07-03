import React from "react";
import Link from "next/link";
import { ArrowLeft, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PageContainer from "@/components/layout/page-container";

export const metadata = {
  title: "Upload Document - Suites Management System",
  description: "Secure upload portal for contracts, briefs, and legal filings",
};

export default function UploadDocumentPage() {
  return (
    <PageContainer
      title="Upload Legal Document"
      description="Upload contracts, briefs, or evidence files to register them in your workspaces."
    >
      <div className="max-w-xl">
        <Link
          href="/documents"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-200 transition-colors mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Documents Library
        </Link>

        <form className="space-y-6">
          <div className="border-2 border-dashed border-slate-800 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center bg-slate-900/10">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-200">Drag and drop file here</p>
              <p className="text-xs text-slate-500 mt-1">Supports PDF, DOCX, TXT, or images up to 50MB</p>
            </div>
            <span className="text-slate-650 text-xs">or</span>
            <Button
              type="button"
              variant="outline"
              className="border-slate-800 text-slate-305 hover:bg-slate-900 rounded-xl text-xs font-semibold px-4 py-2 h-auto"
            >
              Select File
            </Button>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Linked Case</label>
            <Input
              type="text"
              placeholder="e.g. CASE-101"
              className="bg-slate-900 border-slate-800 focus:border-teal-500 text-white rounded-xl focus-visible:ring-0"
            />
          </div>

          <Button type="submit" className="bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-[0_0_15px_rgba(20,184,166,0.15)]">
            <UploadCloud className="w-3.5 h-3.5" />
            Upload Document
          </Button>
        </form>
      </div>
    </PageContainer>
  );
}
